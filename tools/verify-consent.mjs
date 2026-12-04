#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, serveSite, launchBrowser, sleep } from './lib/harness.mjs';
import { parseHeaders, headersFor } from './lib/netlify.mjs';

const rules = parseHeaders(readFileSync(join(ROOT, '_headers'), 'utf8'));
const site = await serveSite({ headersFor: (path) => headersFor(rules, path) });
const browser = await launchBrowser();

const failures = [];
const fail = (msg) => failures.push(msg);
const check = (ok, msg) => { if (!ok) fail(msg); return ok; };
const outside = [];

browser.on((m) => {
  if (m.method === 'Network.requestWillBeSent') {
    const url = m.params.request.url;
    if (!url.startsWith(site.base) && /^https?:/.test(url)) outside.push(url);
  }
});
for (const domain of ['Page', 'Runtime', 'Network']) await browser.send(`${domain}.enable`);

async function load(path) {
  const err = await browser.navigate(site.base + path);
  if (err) { fail(`${path}: navigation failed: ${err}`); return; }
  await browser.evaluate(`(async () => {
    for (let i = 0; i < 100 && document.readyState !== 'complete'; i++) await new Promise((r) => setTimeout(r, 50));
    await new Promise((r) => setTimeout(r, 100));
    return '0';
  })()`, { awaitPromise: true });
}

const banner = () => browser.evaluate(`JSON.stringify((() => {
  const box = document.getElementById('cookie-consent');
  if (!box) return { present: false, stored: localStorage.getItem('cookie_consent'), gtag: typeof window.gtag };
  const r = box.getBoundingClientRect();
  return {
    present: true,
    state: box.getAttribute('data-state'),
    shown: !box.hidden && r.height > 0,
    buttons: [...box.querySelectorAll('button[data-consent]')].map((b) => b.getAttribute('data-consent') + ':' + b.textContent),
    link: box.querySelector('a') && box.querySelector('a').getAttribute('href'),
    label: box.getAttribute('aria-label'),
    focusInside: box.contains(document.activeElement),
    fits: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight,
    pageScrollsSideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    stored: localStorage.getItem('cookie_consent'),
    gtag: typeof window.gtag,
  };
})())`);

const click = (selector) => browser.evaluate(`JSON.stringify((() => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (el) el.click();
  return !!el;
})())`);

for (const width of [1440, 390]) {
  await browser.send('Emulation.setDeviceMetricsOverride', { width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1, mobile: width === 390 });
  await load('/');
  await browser.evaluate(`JSON.stringify((localStorage.clear(), 0))`);
  await load('/');

  let b = await banner();
  const at = `${width}px`;
  if (check(b.present, `${at} /: no cookie banner for a first visit`)) {
    check(b.state === 'asking' && b.shown, `${at} /: the banner is ${b.state}, shown=${b.shown}; a first visit should be asking`);
    check(b.buttons.join(',') === 'DECLINE:Decline,ACCEPT:Accept', `${at} /: banner buttons are ${b.buttons.join(', ')}`);
    check(b.link === '/privacy#cookies', `${at} /: the banner links to ${b.link}, expected /privacy#cookies`);
    check(b.label === 'Cookie choice', `${at} /: the banner has no "Cookie choice" label`);
    check(b.fits, `${at} /: the banner runs off the screen`);
    check(!b.pageScrollsSideways, `${at} /: the page scrolls sideways with the banner open`);
    check(b.gtag === 'undefined', `${at} /: gtag exists before the visitor chose`);
  }

  check(await click('[data-consent="DECLINE"]'), `${at} /: no Decline button to click`);
  b = await banner();
  check(b.state === 'declined' && !b.shown && b.stored === 'declined', `${at} /: after Decline the banner is ${b.state}, shown=${b.shown}, stored=${b.stored}`);

  await load('/');
  b = await banner();
  check(!b.present && b.stored === 'declined', `${at} /: the banner came back after Decline`);

  await load('/privacy');
  check(await click('[data-consent-open]'), `${at} /privacy: no "Change cookie choice" button`);
  b = await banner();
  check(b.state === 'asking' && b.shown, `${at} /privacy: "Change cookie choice" left the banner ${b.state}, shown=${b.shown}`);
  check(b.focusInside, `${at} /privacy: reopening the banner did not move focus into it`);

  check(await click('[data-consent="ACCEPT"]'), `${at} /privacy: no Accept button to click`);
  b = await banner();
  check(b.state === 'accepted' && !b.shown && b.stored === 'accepted', `${at} /privacy: after Accept the banner is ${b.state}, shown=${b.shown}, stored=${b.stored}`);

  for (const path of ['/about', '/enrollment/']) {
    await load(path);
    b = await banner();
    check(!b.present, `${path}: the banner shows again after Accept`);
    check(b.gtag === 'undefined', `${path}: gtag loaded on a host that is not schoolstack.ai`);
  }
  console.log(`${at}  first visit, decline, remembered, reopen, accept, remembered`);
}

await sleep(500);
await browser.close();
site.close();

check(outside.length === 0, `requests left the local site: ${[...new Set(outside)].join(', ')}`);
console.log(`Requests to other hosts: ${outside.length || 'none'}`);

if (failures.length) {
  console.log(`\n${failures.length} failure(s):`);
  for (const f of failures) console.log('  ! ' + f);
  process.exit(1);
}
console.log('\nAll cookie banner checks passed');
