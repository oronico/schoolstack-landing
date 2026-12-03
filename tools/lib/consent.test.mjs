import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const consent = require('../../js/consent.js');

const STATES = ['asking', 'accepted', 'declined'];
const EVENTS = ['ACCEPT', 'DECLINE', 'REOPEN'];

test('the cookie choice moves only along its transition table', () => {
  const want = {
    asking:   { ACCEPT: 'accepted', DECLINE: 'declined', REOPEN: null },
    accepted: { ACCEPT: null, DECLINE: null, REOPEN: 'asking' },
    declined: { ACCEPT: null, DECLINE: null, REOPEN: 'asking' },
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

test('the Budget property ID is the one the landing site reports to', () => {
  assert.equal(consent.GA_ID, 'G-BYCDHVP29R');
  assert.equal(consent.TAG_SRC, 'https://www.googletagmanager.com/gtag/js?id=G-BYCDHVP29R');
});

test('gaCookieNames finds Google Analytics cookies and nothing else', () => {
  assert.deepEqual(consent.gaCookieNames('_ga=GA1.1.1; theme=dark; _ga_BYCDHVP29R=GS1; _gat=1; galaxy=1'), ['_ga', '_ga_BYCDHVP29R']);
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

test('installTag loads gtag.js once and configures the property', () => {
  const { win, doc, appended } = fakePage();
  win['ga-disable-G-BYCDHVP29R'] = true;
  assert.equal(consent.installTag(win, doc), true);
  assert.equal(win['ga-disable-G-BYCDHVP29R'], undefined);
  assert.equal(appended.length, 1);
  assert.equal(appended[0].tag, 'script');
  assert.equal(appended[0].src, consent.TAG_SRC);
  assert.equal(appended[0].async, true);
  assert.deepEqual(win.dataLayer.map((args) => args[0]), ['js', 'config']);
  assert.equal(win.dataLayer[1][1], 'G-BYCDHVP29R');
  assert.equal(consent.installTag(win, doc), false);
  assert.equal(appended.length, 1);
});

test('stopTag disables the tag and expires every Google Analytics cookie on both domains', () => {
  const writes = [];
  const win = { location: { hostname: 'schoolstack.ai' } };
  const doc = {};
  Object.defineProperty(doc, 'cookie', {
    get: () => '_ga=GA1; theme=dark; _ga_BYCDHVP29R=GS1',
    set: (v) => writes.push(v),
  });
  assert.deepEqual(consent.stopTag(win, doc), ['_ga', '_ga_BYCDHVP29R']);
  assert.equal(win['ga-disable-G-BYCDHVP29R'], true);
  assert.deepEqual(writes, [
    '_ga=; Max-Age=0; path=/',
    '_ga=; Max-Age=0; path=/; domain=.schoolstack.ai',
    '_ga_BYCDHVP29R=; Max-Age=0; path=/',
    '_ga_BYCDHVP29R=; Max-Age=0; path=/; domain=.schoolstack.ai',
  ]);
});
