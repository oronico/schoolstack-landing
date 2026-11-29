import { createHash } from 'node:crypto';

const ROLE_FOR_STEP = { 1: 'heading-3', 2: 'heading-2', 3: 'heading-1', 4: 'display' };

const value = (css, name) => {
  const m = new RegExp(`${name.replace(/[-]/g, '\\-')}\\s*:\\s*([^;]+);`).exec(css);
  return m ? m[1].trim() : null;
};

export function suiteHashFault(tokensBuffer, manifest) {
  const hash = createHash('sha256').update(tokensBuffer).digest('hex');
  const want = manifest?.files?.['tokens.css'];
  return hash === want
    ? null
    : `tools/suite-design/tokens.css is not the suite's file (sha256 ${hash.slice(0, 12)}, manifest says ${String(want).slice(0, 12)}); copy it again from SchoolStack Space's shared/suite-design/`;
}

export function suiteScale(tokensCss) {
  const scale = {};
  for (const n of [1, 2, 3, 4]) {
    const role = ROLE_FOR_STEP[n];
    scale[n] = {
      size: value(tokensCss, `--ss-base-font-size-step-${n}`),
      lh: value(tokensCss, `--ss-type-${role}-line-height`),
      ls: value(tokensCss, `--ss-type-${role}-letter-spacing`),
    };
  }
  return scale;
}

export function scaleDrift(css, scale, label) {
  const faults = [];
  for (const n of [1, 2, 3, 4]) {
    const want = scale[n];
    const pairs = [
      [`--step-${n}`, want.size],
      [`--lh-${n}`, want.lh],
      [`--ls-${n}`, want.ls],
    ];
    for (const [name, expected] of pairs) {
      const got = value(css, name);
      if (got !== expected) {
        faults.push(`${label}: ${name} is ${got ?? 'missing'}, the suite's is ${expected}; set it to the suite's value`);
      }
    }
  }
  return faults;
}

const isHeadingSelector = (selector) =>
  selector.split(',').some((part) => {
    const last = part.trim().split(/[\s>+~]+/).pop() ?? '';
    return /^h[1-3](?![\w-])/.test(last);
  });

export function headingFaults(css, label) {
  const faults = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].replace(/\s+/g, ' ').trim();
    const body = m[2];
    if (selector.startsWith('@') || selector.startsWith(':root')) continue;
    const size = /font-size\s*:\s*([^;]+)/.exec(body)?.[1].trim();
    const heading = isHeadingSelector(selector);
    const display = /font-family\s*:\s*var\(--(?:font|f)-display\)/.test(body);
    if (!size || !(heading || display)) continue;
    const step = /^var\(--step-([1-4])\)$/.exec(size)?.[1];
    if (!step) {
      if (heading && !/^var\(--step--?[0-9]\)$/.test(size)) {
        faults.push(`${label}: "${selector}" sets font-size ${size}, off the type scale; use a --step-* size`);
      }
      continue;
    }
    for (const [prop, token] of [['line-height', `--lh-${step}`], ['letter-spacing', `--ls-${step}`]]) {
      const got = new RegExp(`${prop}\\s*:\\s*([^;]+)`).exec(body)?.[1].trim();
      if (got !== `var(${token})`) {
        faults.push(`${label}: "${selector}" is at --step-${step} but its ${prop} is ${got ?? 'unset'}; set ${prop}: var(${token})`);
      }
    }
  }
  return faults;
}
