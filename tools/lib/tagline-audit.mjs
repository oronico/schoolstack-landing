export const TAGLINE_AUDIT = `JSON.stringify((() => {
  const faults = [];
  for (const p of document.querySelectorAll('.footer-brand > .footer-text')) {
    for (const node of p.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = new Set([...range.getClientRects()].filter((r) => r.width).map((r) => Math.round(r.top)));
      if (lines.size > 1) faults.push('"' + node.textContent.trim() + '" runs over ' + lines.size + ' lines; each sentence of the footer tagline sits on one');
    }
  }
  return faults;
})())`;
