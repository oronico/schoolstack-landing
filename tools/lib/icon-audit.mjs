export const ICON_SIZES = [16, 20, 24, 32, 48];
export const ALIGN_TOLERANCE = 1.5;

export const ICON_AUDIT = `JSON.stringify((() => {
  const sizes = ${JSON.stringify(ICON_SIZES)};
  const name = (s) => {
    const host = s.closest('a, button, li, p, span, div');
    const text = (host ? host.textContent : '').trim().replace(/\\s+/g, ' ').slice(0, 32);
    return (host ? host.tagName.toLowerCase() + (host.className ? '.' + String(host.className).split(' ')[0] : '') : 'svg') + (text ? ' "' + text + '"' : '');
  };
  const faults = [];
  for (const s of document.querySelectorAll('body svg')) {
    const r = s.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(s).visibility === 'hidden') continue;
    const w = Math.round(r.width * 2) / 2, h = Math.round(r.height * 2) / 2;
    if (Math.abs(w - h) > 0.5) faults.push(name(s) + ' is ' + w + 'x' + h + 'px; an icon is square (give it flex-shrink: 0)');
    else if (!sizes.includes(Math.round(h))) faults.push(name(s) + ' is ' + h + 'px; use ' + sizes.join(', ') + 'px');
    const stroked = s.getAttribute('fill') === 'none' && s.getAttribute('stroke');
    if (stroked) {
      if (s.getAttribute('stroke-width') !== '2') faults.push(name(s) + ' has a ' + s.getAttribute('stroke-width') + 'px stroke; Lucide draws 2px');
      if (s.getAttribute('stroke-linecap') !== 'round' || s.getAttribute('stroke-linejoin') !== 'round') faults.push(name(s) + ' needs round line caps and joins, as Lucide draws');
    }
    const parent = s.parentElement;
    const walker = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() && !s.contains(n) ? 1 : 2) });
    let line = null;
    for (let n = walker.nextNode(); n && !line; n = walker.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(n);
      const box = [...range.getClientRects()].find((q) => q.width > 0 && q.bottom > r.top && q.top < r.bottom);
      if (box && (Math.abs(box.left - r.right) < 40 || Math.abs(r.left - box.right) < 40)) line = box;
    }
    if (line) {
      const off = (r.top + r.bottom) / 2 - (line.top + line.bottom) / 2;
      if (Math.abs(off) >= ${ALIGN_TOLERANCE}) faults.push(name(s) + ' sits ' + Math.abs(off).toFixed(1) + 'px ' + (off > 0 ? 'low' : 'high') + ' against its text');
    }
  }
  return faults;
})())`;
