import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './harness.mjs';
import { suiteHashFault, suiteScale, scaleDrift, headingFaults } from './type-scale.mjs';

const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const tokens = read('tools/suite-design/tokens.css');
const manifest = JSON.parse(read('tools/suite-design/manifest.json'));
const scale = suiteScale(tokens);

test('the vendored tokens are the suite file, byte for byte', () => {
  assert.equal(suiteHashFault(readFileSync(join(ROOT, 'tools/suite-design/tokens.css')), manifest), null);
  assert.match(suiteHashFault(Buffer.from(`${tokens} `), manifest), /not the suite's file/);
});

test('the suite scale rises by 1.2 on a phone and 1.25 wide', () => {
  const ends = (n) => scale[n].size.match(/clamp\(([\d.]+)rem, .*, ([\d.]+)rem\)/).slice(1).map(Number);
  for (const n of [2, 3, 4]) {
    assert.ok(Math.abs(ends(n)[0] / ends(n - 1)[0] - 1.2) < 0.001, `step ${n} at 390px`);
    assert.ok(Math.abs(ends(n)[1] / ends(n - 1)[1] - 1.25) < 0.001, `step ${n} at 1440px`);
  }
});

for (const f of ['css/site.css', 'css/enrollment.css']) {
  test(`${f} uses the suite's steps, line heights and spacing`, () => {
    const css = read(f);
    assert.deepEqual(scaleDrift(css, scale, f), []);
    assert.deepEqual(headingFaults(css, f), []);
  });
}

test('a drifted step is named', () => {
  const css = read('css/site.css').replace(/--step-3:[^;]+;/, '--step-3: 1.5rem;');
  assert.match(scaleDrift(css, scale, 'site.css').join('\n'), /--step-3 is 1\.5rem/);
});

test('a heading off the scale, or without its line height, is named', () => {
  assert.match(headingFaults('.x h2 { font-size: 1.375rem; }', 't').join(), /off the type scale/);
  assert.match(
    headingFaults('.x h3 { font-size: var(--step-2); line-height: 1.4; letter-spacing: var(--ls-2); }', 't').join(),
    /line-height is 1\.4; set line-height: var\(--lh-2\)/,
  );
  assert.match(
    headingFaults('.lead { font-family: var(--font-display); font-size: var(--step-1); }', 't').join(),
    /letter-spacing is unset/,
  );
  assert.deepEqual(headingFaults('.phase h3 small { font-size: 0.75rem; }', 't'), []);
  assert.deepEqual(headingFaults('.footer-col h2 { font-size: var(--step--3); }', 't'), []);
});
