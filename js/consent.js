(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.SchoolStackConsent = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { api.mount(root, document); });
      } else {
        api.mount(root, document);
      }
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var GA_ID = 'G-NG2BR715FQ';
  var GTM_ID = 'GTM-PNCLBJ6B';
  var TAG_SRC = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
  var STORAGE_KEY = 'cookie_consent';
  var COLLECTING_HOST = 'schoolstack.ai';

  var ON = {
    asking:   { ACCEPT: 'accepted', DECLINE: 'declined', ACCEPTED_ELSEWHERE: 'accepted', DECLINED_ELSEWHERE: 'declined' },
    accepted: { REOPEN: 'asking', DECLINED_ELSEWHERE: 'declined' },
    declined: { REOPEN: 'asking', ACCEPTED_ELSEWHERE: 'accepted' }
  };
  var ELSEWHERE = { accepted: 'ACCEPTED_ELSEWHERE', declined: 'DECLINED_ELSEWHERE' };
  var VIEW = {
    asking:   { banner: true },
    accepted: { banner: false },
    declined: { banner: false }
  };

  function next(state, event) {
    return (ON[state] && ON[state][event]) || null;
  }

  function stateFor(stored) {
    return stored === 'accepted' || stored === 'declined' ? stored : 'asking';
  }

  function collectsOn(hostname) {
    return hostname === COLLECTING_HOST;
  }

  function gaCookieNames(cookieString) {
    return String(cookieString || '').split(';')
      .map(function (part) { return part.split('=')[0].trim(); })
      .filter(function (name) { return /^_ga(_|$)/.test(name); });
  }

  function cookieDomains(hostname) {
    var labels = String(hostname).split('.');
    var domains = [''];
    if (labels.length >= 2) domains.push('.' + labels.slice(-2).join('.'));
    return domains;
  }

  function readChoice(win) {
    try { return win.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function writeChoice(win, value) {
    try { win.localStorage.setItem(STORAGE_KEY, value); } catch (e) { return; }
  }

  function installTag(win, doc) {
    delete win['ga-disable-' + GA_ID];
    if (typeof win.gtag === 'function') return false;
    win.dataLayer = win.dataLayer || [];
    win.gtag = function () { win.dataLayer.push(arguments); };
    win.gtag('js', new Date());
    var script = doc.createElement('script');
    script.async = true;
    script.src = TAG_SRC;
    doc.head.appendChild(script);
    return true;
  }

  function stopTag(win, doc) {
    win['ga-disable-' + GA_ID] = true;
    var names = gaCookieNames(doc.cookie);
    var domains = cookieDomains(win.location.hostname);
    names.forEach(function (name) {
      domains.forEach(function (domain) {
        doc.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
      });
    });
    return names;
  }

  function buildBanner(doc) {
    var box = doc.createElement('section');
    box.id = 'cookie-consent';
    box.className = 'consent';
    box.setAttribute('aria-label', 'Cookie choice');

    var text = doc.createElement('p');
    text.className = 'consent-text';
    text.appendChild(doc.createTextNode(
      'We use Google Analytics cookies to count visits and see which pages help founders. They are set only if you accept. '));
    var link = doc.createElement('a');
    link.href = '/privacy#cookies';
    link.textContent = 'Privacy policy';
    text.appendChild(link);

    var actions = doc.createElement('div');
    actions.className = 'consent-actions';
    [['DECLINE', 'Decline', 'consent-btn'], ['ACCEPT', 'Accept', 'consent-btn consent-accept']].forEach(function (b) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = b[2];
      btn.setAttribute('data-consent', b[0]);
      btn.textContent = b[1];
      actions.appendChild(btn);
    });

    box.appendChild(text);
    box.appendChild(actions);
    doc.body.appendChild(box);
    return box;
  }

  function mount(win, doc) {
    var state = stateFor(readChoice(win));
    var box = null;
    var collects = collectsOn(win.location.hostname);

    function render() {
      if (VIEW[state].banner && !box) box = buildBanner(doc);
      if (!box) return;
      box.setAttribute('data-state', state);
      box.hidden = !VIEW[state].banner;
    }

    function send(event) {
      var to = next(state, event);
      if (!to) return false;
      state = to;
      if (event === 'ACCEPT' || event === 'DECLINE') writeChoice(win, state);
      if (state === 'accepted' && collects) installTag(win, doc);
      if (state === 'declined') stopTag(win, doc);
      render();
      if (event === 'REOPEN') box.querySelector('[data-consent]').focus();
      return true;
    }

    if (state === 'accepted' && collects) installTag(win, doc);
    else win['ga-disable-' + GA_ID] = true;
    render();

    doc.addEventListener('click', function (e) {
      var choice = e.target.closest && e.target.closest('[data-consent]');
      if (choice) { send(choice.getAttribute('data-consent')); return; }
      if (e.target.closest && e.target.closest('[data-consent-open]')) send('REOPEN');
    });

    if (win.addEventListener) {
      win.addEventListener('storage', function (e) {
        if (e.key === STORAGE_KEY && ELSEWHERE[e.newValue]) send(ELSEWHERE[e.newValue]);
      });
    }

    return { state: function () { return state; }, send: send };
  }

  return {
    GA_ID: GA_ID,
    GTM_ID: GTM_ID,
    TAG_SRC: TAG_SRC,
    STORAGE_KEY: STORAGE_KEY,
    ON: ON,
    ELSEWHERE: ELSEWHERE,
    VIEW: VIEW,
    next: next,
    stateFor: stateFor,
    collectsOn: collectsOn,
    gaCookieNames: gaCookieNames,
    cookieDomains: cookieDomains,
    installTag: installTag,
    stopTag: stopTag,
    mount: mount
  };
});
