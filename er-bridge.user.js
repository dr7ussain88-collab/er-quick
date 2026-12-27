// ==UserScript==
// @name         ER Assistant Link
// @namespace    er-quick
// @version      1.1
// @description  Carries the sentence you type in the ER panel to your own ER Assistant page in Claude, and carries the answer back. No patient data.
// @match        https://*.moh.gov.sa/*
// @match        https://claude.ai/*
// @downloadURL  https://raw.githubusercontent.com/dr7ussain88-collab/er-quick/main/er-bridge.user.js
// @updateURL    https://raw.githubusercontent.com/dr7ussain88-collab/er-quick/main/er-bridge.user.js
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addValueChangeListener
// @inject-into  content
// @noframes
// @run-at       document-start
// ==/UserScript==
(() => {
  'use strict';
  const text = v => (typeof v === 'string' ? v : '');
  if (/(^|\.)moh\.gov\.sa$/.test(location.hostname)) {
    // CareWare side: panel -> Claude tab, and answers back to the panel.
    addEventListener('message', e => {
      if (e.source !== window && e.origin !== location.origin) return;
      const d = text(e.data);
      if (!d.startsWith('ERQ:') || d.length >= 5000) return;
      window.postMessage('ERA:{"id":"bridge","v":"1.1"}', location.origin);
      GM_setValue('er_q', d.slice(4));
    });
    GM_addValueChangeListener('er_a', (n, o, v) => window.postMessage('ERA:' + text(v), location.origin));
  } else {
    // Claude side: only talks to the ER Assistant page, which says hello first.
    let page = null, origin = '*';
    addEventListener('message', e => {
      const d = text(e.data);
      if (!d.startsWith('ERB:')) return;
      if (d === 'ERB:hello') { page = e.source; origin = e.origin && e.origin !== 'null' ? e.origin : '*'; page.postMessage('ERB:linked', origin); return; }
      if (d.startsWith('ERB:a:') && d.length < 60000 && page) GM_setValue('er_a', d.slice(6));
    });
    GM_addValueChangeListener('er_q', (n, o, v) => { if (page) page.postMessage('ERB:q:' + text(v), origin); });
  }
})();
