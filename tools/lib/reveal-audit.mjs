export const REVEAL_SCENARIOS = [
  { width: 390, height: 844, reducedMotion: false },
  { width: 390, height: 844, reducedMotion: true },
  { width: 1440, height: 900, reducedMotion: false },
  { width: 1440, height: 2400, reducedMotion: false },
];

const READ = `JSON.stringify((() => {
  const grid = document.querySelector('[data-reveal]');
  if (!grid) return null;
  return {
    state: grid.getAttribute('data-reveal'),
    belowScreen: grid.getBoundingClientRect().top >= innerHeight,
    cards: [...grid.children].map((card) => {
      const r = card.getBoundingClientRect();
      const style = getComputedStyle(card);
      return { onScreen: r.top < innerHeight && r.bottom > 0, opacity: +style.opacity, transform: style.transform };
    }),
  };
})())`;

const SCROLL_TO = `JSON.stringify((document.querySelector('[data-reveal]').scrollIntoView({ block: 'center', behavior: 'instant' }), 0))`;

function settled(card) {
  return card.opacity === 1 && (card.transform === 'none' || card.transform === 'matrix(1, 0, 0, 1, 0, 0)');
}

export async function auditReveal(browser, sleep, { reducedMotion }) {
  const problems = [];
  const before = await browser.evaluate(READ);
  if (!before) return { log: 'no [data-reveal] grid', problems: ['the tool cards carry no data-reveal'] };

  before.cards.forEach((card, i) => {
    if (card.onScreen && card.opacity !== 1) problems.push(`card ${i + 1} is on screen at load but drawn at opacity ${card.opacity}`);
    if (reducedMotion && !settled(card)) problems.push(`card ${i + 1} is hidden or moved at load although the visitor asked for reduced motion`);
  });
  if (!reducedMotion && before.belowScreen && before.state !== 'waiting') {
    problems.push(`the grid starts below the screen but its state is "${before.state}", not "waiting"`);
  }
  if (!before.belowScreen && before.state !== '') {
    problems.push(`the grid starts on screen, so its cards are drawn at once, but its state is "${before.state}"`);
  }

  await browser.evaluate(SCROLL_TO);
  await sleep(1200);
  const after = await browser.evaluate(READ);
  if (before.state === 'waiting' && after.state !== 'shown') problems.push(`scrolled into view, the grid's state is "${after.state}", not "shown"`);
  after.cards.forEach((card, i) => {
    if (!settled(card)) problems.push(`card ${i + 1} is not fully drawn once scrolled into view (opacity ${card.opacity}, transform ${card.transform})`);
  });

  return { log: `load "${before.state || 'unset'}"${before.belowScreen ? ' below the screen' : ' on screen'}, scrolled "${after.state || 'unset'}"`, problems };
}
