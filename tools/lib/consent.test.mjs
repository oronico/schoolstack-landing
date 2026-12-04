import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const consent = require('../../js/consent.js');

const STATES = ['asking', 'accepted', 'declined'];
const EVENTS = ['ACCEPT', 'DECLINE', 'REOPEN', 'ACCEPTED_ELSEWHERE', 'DECLINED_ELSEWHERE'];

test('the cookie choice moves only along its transition table', () => {
  const want = {
    asking:   { ACCEPT: 'accepted', DECLINE: 'declined', REOPEN: null, ACCEPTED_ELSEWHERE: 'accepted', DECLINED_ELSEWHERE: 'declined' },
    accepted: { ACCEPT: null, DECLINE: null, REOPEN: 'asking', ACCEPTED_ELSEWHERE: null, DECLINED_ELSEWHERE: 'declined' },
    declined: { ACCEPT: null, DECLINE: null, REOPEN: 'asking', ACCEPTED_ELSEWHERE: 'accepted', DECLINED_ELSEWHERE: null },
  };
  for (const s of STATES) for (const e of EVENTS) assert.equal(consent.next(s, e), want[s][e], `${s} on ${e}`);
  assert.equal(consent.next('nonsense', 'ACCEPT'), null);
});

test('only the asking state shows the banner', () => {
  assert.deepEqual(STATES.filter((s) => consent.VIEW[s].banner), ['asking']);
});

test('a stored choice is read back, and anything else asks again', () => {
  assert.equal(consent.stateFor('accepted'), 'accepted');
  assert.equal(consent.stateFor('declined'), 'declined');
  for (const v of [null, '', 'yes', 'ACCEPTED']) assert.equal(consent.stateFor(v), 'asking');
});

test('only the production host reports to Google Analytics', () => {
  assert.equal(consent.collectsOn('schoolstack.ai'), true);
  for (const h of ['www.schoolstack.ai', 'localhost', '127.0.0.1', 'deploy-preview-9--schoolstack.netlify.app', 'budget.schoolstack.ai']) {
    assert.equal(consent.collectsOn(h), false, h);
  }
});

test('the site loads the Tag Manager container, and decline still names the Budget property', () => {
  assert.equal(consent.GA_ID, 'G-NG2BR715FQ');
  assert.equal(consent.GTM_ID, 'GTM-PNCLBJ6B');
  assert.equal(consent.TAG_SRC, 'https://www.googletagmanager.com/gtm.js?id=GTM-PNCLBJ6B');
});

test('gaCookieNames finds Google Analytics cookies and nothing else', () => {
  assert.deepEqual(consent.gaCookieNames('_ga=GA1.1.1; theme=dark; _ga_NG2BR715FQ=GS1; _gat=1; galaxy=1'), ['_ga', '_ga_NG2BR715FQ']);
  assert.deepEqual(consent.gaCookieNames(''), []);
  assert.deepEqual(consent.gaCookieNames(undefined), []);
});

test('cookieDomains covers the host and the shared parent domain', () => {
  assert.deepEqual(consent.cookieDomains('schoolstack.ai'), ['', '.schoolstack.ai']);
  assert.deepEqual(consent.cookieDomains('localhost'), ['']);
});

function fakePage() {
  const appended = [];
  const win = { location: { hostname: 'schoolstack.ai' } };
  const doc = {
    head: { appendChild: (el) => appended.push(el) },
    createElement: (tag) => ({ tag }),
  };
  return { win, doc, appended };
}

test('installTag loads the container once and leaves the property to it', () => {
  const { win, doc, appended } = fakePage();
  win['ga-disable-G-NG2BR715FQ'] = true;
  assert.equal(consent.installTag(win, doc), true);
  assert.equal(win['ga-disable-G-NG2BR715FQ'], undefined);
  assert.equal(appended.length, 1);
  assert.equal(appended[0].tag, 'script');
  assert.equal(appended[0].src, consent.TAG_SRC);
  assert.equal(appended[0].async, true);
  assert.deepEqual(win.dataLayer.map((args) => args[0]), ['js']);
  assert.equal(consent.installTag(win, doc), false);
  assert.equal(appended.length, 1);
});

test('stopTag disables the tag and expires every Google Analytics cookie on both domains', () => {
  const writes = [];
  const win = { location: { hostname: 'schoolstack.ai' } };
  const doc = {};
  Object.defineProperty(doc, 'cookie', {
    get: () => '_ga=GA1; theme=dark; _ga_NG2BR715FQ=GS1',
    set: (v) => writes.push(v),
  });
  assert.deepEqual(consent.stopTag(win, doc), ['_ga', '_ga_NG2BR715FQ']);
  assert.equal(win['ga-disable-G-NG2BR715FQ'], true);
  assert.deepEqual(writes, [
    '_ga=; Max-Age=0; path=/',
    '_ga=; Max-Age=0; path=/; domain=.schoolstack.ai',
    '_ga_NG2BR715FQ=; Max-Age=0; path=/',
    '_ga_NG2BR715FQ=; Max-Age=0; path=/; domain=.schoolstack.ai',
  ]);
});

function fakeMountPage(hostname, stored) {
  const listeners = {};
  const writes = [];
  const cookieWrites = [];
  const win = {
    location: { hostname },
    localStorage: { getItem: () => stored, setItem: (k, v) => writes.push([k, v]) },
    addEventListener: (type, fn) => { listeners[type] = fn; },
  };
  const doc = { head: { appendChild: () => {} }, createElement: (tag) => ({ tag }), addEventListener: () => {} };
  Object.defineProperty(doc, 'cookie', { get: () => '_ga=GA1', set: (v) => cookieWrites.push(v) });
  return { win, doc, listeners, writes, cookieWrites };
}

test('a choice made in another tab reaches this one, and a decline there stops the tag here', () => {
  const page = fakeMountPage('schoolstack.ai', 'accepted');
  const ctl = consent.mount(page.win, page.doc);
  assert.equal(typeof page.win.gtag, 'function');
  page.listeners.storage({ key: 'other', newValue: 'declined' });
  assert.equal(ctl.state(), 'accepted');
  page.listeners.storage({ key: 'cookie_consent', newValue: 'declined' });
  assert.equal(ctl.state(), 'declined');
  assert.equal(page.win['ga-disable-G-NG2BR715FQ'], true);
  assert.equal(page.cookieWrites.length, 2);
  assert.deepEqual(page.writes, []);
  page.listeners.storage({ key: 'cookie_consent', newValue: 'accepted' });
  assert.equal(ctl.state(), 'accepted');
  assert.equal(page.win['ga-disable-G-NG2BR715FQ'], undefined);
  page.listeners.storage({ key: 'cookie_consent', newValue: null });
  assert.equal(ctl.state(), 'accepted');
});
