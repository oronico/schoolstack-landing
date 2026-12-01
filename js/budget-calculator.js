(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.SchoolStackBudgetCalculator = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { api.mountAll(document); });
      } else {
        api.mountAll(document);
      }
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULTS = { tuition: 10000, students: 50, facilitiesPct: 15, staffingPct: 60 };

  var LIMITS = {
    tuition: { min: 0, max: 1000000 },
    students: { min: 0, max: 10000 },
    facilitiesPct: { min: 0, max: 40 },
    staffingPct: { min: 0, max: 90 },
  };

  var TIGHT_BELOW_PCT = 15;

  var MESSAGES = {
    over: 'Your facilities and staffing allocations exceed the annual tuition and funding entered, before other operating expenses.',
    tight: 'What remains may be tight. Make sure it covers your other operating expenses and reserves.',
  };

  function parseTuition(raw) {
    return parseAmount(raw, 'Enter tuition or funding per student.', LIMITS.tuition.max, 'per student', '10,000 or 9,500.50');
  }

  function decimalComma(typed) {
    return /,\d{1,2}$/.test(typed.replace(/\s/g, ''));
  }

  function parseCount(raw, what, max) {
    var typed = String(raw == null ? '' : raw).trim();
    var s = typed.replace(/[,\s]/g, '');
    if (s === '') return { value: null, error: 'Enter the number of ' + what + ', or 0.' };
    if (/^-/.test(s)) return { value: null, error: 'Enter 0 or more ' + what + '.' };
    if (decimalComma(typed)) return { value: null, error: 'Use whole numbers only, like 50.' };
    if (/^\d+\.\d{3}$/.test(s)) return { value: null, error: 'Use whole numbers only, like 50.' };
    if (/^\d*\.\d*$/.test(s) && s !== '.') {
      if (Number(s) === Math.floor(Number(s))) s = String(Math.floor(Number(s)));
      else return { value: null, error: 'Enter a whole number of ' + what + '.' };
    }
    if (!/^\d+$/.test(s)) return { value: null, error: 'Use whole numbers only, like 50.' };
    var n = Number(s);
    if (n > max) return { value: null, error: 'Enter up to ' + max.toLocaleString('en-US') + ' ' + what + '.' };
    return { value: n, error: null };
  }

  function parseStudents(raw) { return parseCount(raw, 'students', LIMITS.students.max); }

  var BE_DEFAULTS = { expenses: 600000, perStudent: 10000 };

  var BE_LIMITS = {
    expenses: { min: 0, max: 50000000 },
    perStudent: { min: 1, max: 1000000 },
  };

  function parseAmount(raw, emptyMessage, max, perWhat, example) {
    var numbersOnly = 'Use numbers only, like ' + (example || '600,000 or 9,500.50') + '.';
    var typed = String(raw == null ? '' : raw).trim();
    var s = typed.replace(/[$,\s]/g, '');
    if (s === '') return { value: null, error: emptyMessage };
    if (/^-/.test(s)) return { value: null, error: 'Enter an amount of $0 or more.' };
    if (/\.[^,]*,/.test(typed) || decimalComma(typed)) return { value: null, error: numbersOnly };
    if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s)) return { value: null, error: numbersOnly };
    var n = Number(s);
    if (!isFinite(n)) return { value: null, error: numbersOnly };
    if (n > max) return { value: null, error: 'Enter an amount up to ' + formatUSD(max) + ' ' + perWhat + '.' };
    return { value: Math.round(n * 100) / 100, error: null };
  }

  function parseExpenses(raw) {
    return parseAmount(raw, 'Enter your total yearly expenses, including debt service.',
      BE_LIMITS.expenses.max, 'a year');
  }

  function parsePerStudent(raw) {
    var r = parseAmount(raw, 'Enter tuition or funding per student.',
      BE_LIMITS.perStudent.max, 'per student');
    if (!r.error && r.value < BE_LIMITS.perStudent.min) {
      return { value: null, error: 'Enter at least $1 per student.' };
    }
    return r;
  }

  function breakEven(input) {
    var e = Math.round(Math.max(0, Number(input.expenses) || 0) * 100);
    var p = Math.round(Math.max(0, Number(input.perStudent) || 0) * 100);
    if (p <= 0) return { students: null, expenses: e / 100, perStudent: 0, collected: 0, cushion: 0, exact: false };
    var q = Math.floor(e / p);
    while (q > 0 && q * p > e) q--;
    while (q * p < e) q++;
    var collected = q * p;
    return {
      students: q,
      expenses: e / 100,
      perStudent: p / 100,
      collected: collected / 100,
      cushion: (collected - e) / 100,
      exact: collected === e,
    };
  }

  function wholeDollars(total, facilities, staffing, remaining) {
    var whole = Math.round(total);
    if (remaining < 0) {
      var f = Math.round(facilities), st = Math.round(staffing);
      return [f, st, whole - f - st];
    }
    var exact = [facilities, staffing, remaining];
    var shown = exact.map(Math.floor);
    var short = whole - shown[0] - shown[1] - shown[2];
    exact.map(function (v, i) { return { i: i, frac: v - Math.floor(v) }; })
      .sort(function (a, b) { return b.frac - a.frac || a.i - b.i; })
      .slice(0, Math.max(0, short))
      .forEach(function (x) { shown[x.i] += 1; });
    return shown;
  }

  function shownParts(r) {
    var y = wholeDollars(r.revenue.annual, r.facilities.annual, r.staffing.annual, r.remaining.annual);
    var m = wholeDollars(r.revenue.monthly, r.facilities.monthly, r.staffing.monthly, r.remaining.monthly);
    return {
      facilities: { annual: y[0], monthly: m[0] },
      staffing: { annual: y[1], monthly: m[1] },
      remaining: { annual: y[2], monthly: m[2] },
    };
  }

  function clampPct(v, key) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) n = DEFAULTS[key];
    return Math.min(LIMITS[key].max, Math.max(LIMITS[key].min, n));
  }

  function calculate(input) {
    var tuition = Math.max(0, Number(input.tuition) || 0);
    var students = Math.max(0, Math.floor(Number(input.students) || 0));
    var facilitiesPct = clampPct(input.facilitiesPct, 'facilitiesPct');
    var staffingPct = clampPct(input.staffingPct, 'staffingPct');

    var revenueCents = Math.round(tuition * 100) * students;

    var facilitiesCents = Math.round(revenueCents * facilitiesPct / 100);
    var staffingCents = Math.round(revenueCents * staffingPct / 100);
    var remainingCents = revenueCents - facilitiesCents - staffingCents;
    var allocatedPct = facilitiesPct + staffingPct;
    var remainingPct = 100 - allocatedPct;

    var status = remainingPct < 0 ? 'over' : (remainingPct < TIGHT_BELOW_PCT ? 'tight' : 'ok');

    return {
      tuition: tuition,
      students: students,
      revenue: { annual: revenueCents / 100, monthly: revenueCents / 1200 },
      facilities: { pct: facilitiesPct, annual: facilitiesCents / 100, monthly: facilitiesCents / 1200 },
      staffing: { pct: staffingPct, annual: staffingCents / 100, monthly: staffingCents / 1200 },
      remaining: { pct: remainingPct, annual: remainingCents / 100, monthly: remainingCents / 1200 },
      allocatedPct: allocatedPct,
      status: status,
      message: status === 'ok' ? '' : MESSAGES[status],
      bar: barSegments(facilitiesPct, staffingPct),
    };
  }

  function barSegments(facilitiesPct, staffingPct) {
    var total = facilitiesPct + staffingPct;
    var scale = Math.max(100, total);
    var w = function (p) { return Math.round(p / scale * 10000) / 100; };
    return {
      facilities: w(facilitiesPct),
      staffing: w(staffingPct),
      remaining: w(Math.max(0, 100 - total)),
      deficit: w(Math.max(0, total - 100)),
      revenueMark: w(100),
    };
  }

  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, minimumFractionDigits: 0 });
  var usdCents = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  function formatUSD(n) {
    var r = Math.round(n);
    if (r === 0) return usd.format(0);
    return (r < 0 ? '−' : '') + usd.format(Math.abs(r));
  }

  function formatUSDExact(n) {
    var cents = Math.round(n * 100);
    if (cents % 100 === 0) return formatUSD(cents / 100);
    return (cents < 0 ? '−' : '') + '$' + usdCents.format(Math.abs(cents) / 100);
  }

  function formatTuitionField(n) {
    return n % 1 === 0 ? plain.format(n) : usdCents.format(n);
  }

  function formatPct(n) {
    return (n < 0 ? '−' : '') + Math.abs(n) + '%';
  }

  function setOut(el, name, value) {
    var nodes = el.querySelectorAll('[data-out="' + name + '"]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].textContent !== value) nodes[i].textContent = value;
    }
  }

  function showFieldError(input, errorEl, message) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function mount(el) {
    if (!el || el.__budgetCalc) return null;
    var q = function (name) { return el.querySelector('[data-calc="' + name + '"]'); };
    var parts = {
      tuition: q('tuition'), students: q('students'),
      facilities: q('facilities'), staffing: q('staffing'),
      tuitionError: q('tuition-error'), studentsError: q('students-error'),
      reset: q('reset'), alert: q('alert'), bar: q('bar'), deficitLegend: q('deficit-legend'),
      remainingLegend: q('remaining-legend'), stale: q('stale'),
    };
    if (!parts.tuition || !parts.students || !parts.facilities || !parts.staffing) return null;

    var last = { tuition: DEFAULTS.tuition, students: DEFAULTS.students };

    function setText(name, value) { setOut(el, name, value); }

    function render() {
      var t = parseTuition(parts.tuition.value);
      var s = parseStudents(parts.students.value);
      showFieldError(parts.tuition, parts.tuitionError, t.error);
      showFieldError(parts.students, parts.studentsError, s.error);
      if (!t.error) last.tuition = t.value;
      if (!s.error) last.students = s.value;
      el.toggleAttribute('data-stale', !!(t.error || s.error));
      if (parts.stale) parts.stale.hidden = !(t.error || s.error);

      var r = calculate({
        tuition: last.tuition, students: last.students,
        facilitiesPct: parts.facilities.value, staffingPct: parts.staffing.value,
      });

      setText('revenue', formatUSDExact(r.revenue.annual));
      setText('revenue-monthly', formatUSD(r.revenue.monthly));
      setText('revenue-formula', revenueFormula(r));

      var shown = shownParts(r);
      ['facilities', 'staffing', 'remaining'].forEach(function (k) {
        setText(k + '-pct', formatPct(r[k].pct));
        setText(k + '-annual', formatUSD(shown[k].annual));
        setText(k + '-monthly', formatUSD(shown[k].monthly));
      });
      setText('deficit-pct', formatPct(Math.max(0, r.allocatedPct - 100)));
      setText('deficit-annual', formatUSD(Math.min(0, shown.remaining.annual)));

      parts.facilities.setAttribute('aria-valuetext',
        r.facilities.pct + ' percent, ' + formatUSD(shown.facilities.annual) + ' a year');
      parts.staffing.setAttribute('aria-valuetext',
        r.staffing.pct + ' percent, ' + formatUSD(shown.staffing.annual) + ' a year');
      [parts.facilities, parts.staffing].forEach(function (input) {
        var min = Number(input.min) || 0, max = Number(input.max) || 100;
        input.style.setProperty('--fill', ((Number(input.value) - min) / (max - min) * 100) + '%');
      });

      if (parts.bar) {
        parts.bar.style.setProperty('--w-facilities', r.bar.facilities + '%');
        parts.bar.style.setProperty('--w-staffing', r.bar.staffing + '%');
        parts.bar.style.setProperty('--w-remaining', r.bar.remaining + '%');
        parts.bar.style.setProperty('--w-deficit', r.bar.deficit + '%');
        parts.bar.style.setProperty('--revenue-mark', r.bar.revenueMark + '%');
        parts.bar.setAttribute('aria-label',
          'Facilities ' + r.facilities.pct + '%, staffing ' + r.staffing.pct + '%, '
          + (r.status === 'over'
            ? 'over the tuition and funding entered by ' + (r.allocatedPct - 100) + '%'
            : 'remaining for other expenses and reserves ' + r.remaining.pct + '%') + '.');
      }
      el.setAttribute('data-status', r.status);
      if (parts.deficitLegend) parts.deficitLegend.hidden = r.status !== 'over';
      if (parts.remainingLegend) parts.remainingLegend.hidden = r.status === 'over';

      if (parts.alert && parts.alert.textContent !== r.message) parts.alert.textContent = r.message;
      return r;
    }

    function reset() {
      parts.tuition.value = formatTuitionField(DEFAULTS.tuition);
      parts.students.value = String(DEFAULTS.students);
      parts.facilities.value = String(DEFAULTS.facilitiesPct);
      parts.staffing.value = String(DEFAULTS.staffingPct);
      render();
    }

    ['tuition', 'students', 'facilities', 'staffing'].forEach(function (k) {
      parts[k].addEventListener('input', render);
      parts[k].addEventListener('change', render);
    });
    parts.tuition.addEventListener('blur', function () {
      var t = parseTuition(parts.tuition.value);
      if (!t.error) parts.tuition.value = formatTuitionField(t.value);
    });
    parts.students.addEventListener('blur', function () {
      var r = parseStudents(parts.students.value);
      if (!r.error) parts.students.value = plain.format(r.value);
    });
    if (parts.reset) parts.reset.addEventListener('click', reset);

    el.__budgetCalc = { render: render, reset: reset };
    el.setAttribute('data-ready', '');
    render();
    return el.__budgetCalc;
  }

  function studentsLabel(n) {
    return plain.format(n) + (n === 1 ? ' student' : ' students');
  }

  function breakEvenSentence(r) {
    var who = studentsLabel(r.students);
    if (r.exact) return 'At ' + who + ' you collect ' + formatUSDExact(r.collected) + ', exactly what a year costs.';
    return 'At ' + who + ' you collect ' + formatUSDExact(r.collected) + ', ' + formatUSDExact(r.cushion) + ' above what a year costs.';
  }

  function revenueFormula(r) {
    return formatUSDExact(r.tuition) + ' \u00d7 ' + studentsLabel(r.students);
  }

  function breakEvenFormula(r) {
    return formatUSDExact(r.expenses) + ' ÷ ' + formatUSDExact(r.perStudent) + ' per student'
      + (r.exact ? '' : ', rounded up');
  }

  function mountBreakEven(el) {
    if (!el || el.__breakEven) return null;
    var q = function (name) { return el.querySelector('[data-be="' + name + '"]'); };
    var parts = {
      expenses: q('expenses'), perStudent: q('per-student'),
      expensesError: q('expenses-error'), perStudentError: q('per-student-error'),
      alert: q('alert'), stale: q('stale'),
    };
    if (!parts.expenses || !parts.perStudent) return null;

    var last = { expenses: BE_DEFAULTS.expenses, perStudent: BE_DEFAULTS.perStudent };

    function setText(name, value) { setOut(el, name, value); }

    function render() {
      var e = parseExpenses(parts.expenses.value);
      var p = parsePerStudent(parts.perStudent.value);
      showFieldError(parts.expenses, parts.expensesError, e.error);
      showFieldError(parts.perStudent, parts.perStudentError, p.error);
      if (!e.error) last.expenses = e.value;
      if (!p.error) last.perStudent = p.value;
      el.toggleAttribute('data-stale', !!(e.error || p.error));
      if (parts.stale) parts.stale.hidden = !(e.error || p.error);

      var r = breakEven(last);
      var result = studentsLabel(r.students);
      setText('be-result', result);
      setText('be-formula', breakEvenFormula(r));
      setText('be-sentence', breakEvenSentence(r));

      var announce = result + ' to break even.';
      if (parts.alert && parts.alert.textContent !== announce) parts.alert.textContent = announce;
      return r;
    }

    ['expenses', 'perStudent'].forEach(function (k) {
      parts[k].addEventListener('input', render);
      parts[k].addEventListener('change', render);
    });
    parts.expenses.addEventListener('blur', function () {
      var r = parseExpenses(parts.expenses.value);
      if (!r.error) parts.expenses.value = formatTuitionField(r.value);
    });
    parts.perStudent.addEventListener('blur', function () {
      var r = parsePerStudent(parts.perStudent.value);
      if (!r.error) parts.perStudent.value = formatTuitionField(r.value);
    });

    el.__breakEven = { render: render };
    el.setAttribute('data-ready', '');
    render();
    return el.__breakEven;
  }

  function mountAll(doc) {
    var nodes = doc.querySelectorAll('[data-budget-calculator]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
    var be = doc.querySelectorAll('[data-break-even-calculator]');
    for (var j = 0; j < be.length; j++) mountBreakEven(be[j]);
  }

  return {
    DEFAULTS: DEFAULTS,
    LIMITS: LIMITS,
    TIGHT_BELOW_PCT: TIGHT_BELOW_PCT,
    MESSAGES: MESSAGES,
    parseTuition: parseTuition,
    parseStudents: parseStudents,
    calculate: calculate,
    shownParts: shownParts,
    barSegments: barSegments,
    formatUSD: formatUSD,
    formatUSDExact: formatUSDExact,
    breakEvenFormula: breakEvenFormula,
    revenueFormula: revenueFormula,
    studentsLabel: studentsLabel,
    formatPct: formatPct,
    formatTuitionField: formatTuitionField,
    mount: mount,
    mountAll: mountAll,
    BE_DEFAULTS: BE_DEFAULTS,
    BE_LIMITS: BE_LIMITS,
    parseExpenses: parseExpenses,
    parsePerStudent: parsePerStudent,
    breakEven: breakEven,
    breakEvenSentence: breakEvenSentence,
    mountBreakEven: mountBreakEven,
  };
});
