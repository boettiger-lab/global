/**
 * notice.js — The notice that global is an experimental academic platform for
 * non-commercial use, as a glen plugin listed in layers-input.json.
 *
 * The notice opens over the app on a reader's first visit, and again whenever
 * NOTICE_VERSION changes. A line at the foot of the page stays in view and
 * opens it again. notice.html, linked from the header, gives the full text and
 * every dataset whose terms limit its use. Same pattern as the nature-policy
 * app (SchmidtDSE/nature-policy, app/eudr.js).
 */

const NOTICE_VERSION = '2026-12-19';
const NOTICE_KEY = 'global-notice-accepted';

export const NOTICE_HTML = `
<p><strong>This is an experimental academic research platform.</strong> It is built at UC Berkeley for research and teaching, and it changes as we develop it. Its maps and reports are calculations from global datasets, each with known errors, and its chat answers come from a language model, which can be wrong. Check a number before you rely on it. Nothing here is legal, regulatory or investment advice.</p>
<p><strong>It is for non-commercial use only.</strong> Several of its datasets may be used only for non-commercial purposes, among them the World Database on Protected Areas and OECMs, IUCN Red List range maps, Conservation International carbon and Global Fishing Watch fishing effort. Their terms apply to the maps and to any result drawn from them. The <a href="notice.html" target="_blank" rel="noopener">notice page</a> lists every dataset with such terms.</p>`;

const FOOTER_TEXT = 'Experimental academic platform for non-commercial use.';

const CSS = `
.global-notice { position: fixed; inset: 0; z-index: 10000; background: rgba(0,0,0,0.55);
  display: flex; align-items: center; justify-content: center; padding: 16px; }
.global-notice-box { max-width: 560px; background: var(--glen-surface, #fff); color: var(--glen-text, #222);
  border-radius: 8px; padding: 20px 24px; box-shadow: 0 8px 32px rgba(0,0,0,0.3); font-size: 14px; line-height: 1.45; }
.global-notice-box h2 { margin: 0 0 8px; font-size: 18px; }
.global-notice-box a { color: inherit; }
.global-notice-ok { margin-top: 8px; padding: 8px 16px; border: 0; border-radius: 4px;
  background: var(--glen-primary, #2e6b3a); color: #fff; font-size: 14px; cursor: pointer; }
.global-footer { position: absolute; left: 50%; transform: translateX(-50%); bottom: 4px; z-index: 5;
  max-width: calc(100% - 16px); background: rgba(255,255,255,0.92); color: #333; font-size: 12px;
  padding: 3px 8px; border-radius: 4px; white-space: nowrap; }
.global-footer a { color: inherit; }
`;

function showNotice(doc, { force = false } = {}) {
    if (!force) {
        try { if (localStorage.getItem(NOTICE_KEY) === NOTICE_VERSION) return; } catch { /* private mode */ }
    }
    if (doc.querySelector('.global-notice')) return;
    const wrap = doc.createElement('div');
    wrap.className = 'global-notice';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'global-notice-title');
    wrap.innerHTML = `
      <div class="global-notice-box">
        <h2 id="global-notice-title">Notice</h2>
        ${NOTICE_HTML}
        <button type="button" class="global-notice-ok">I understand</button>
      </div>`;
    doc.body.appendChild(wrap);
    const ok = wrap.querySelector('.global-notice-ok');
    ok.addEventListener('click', () => {
        try { localStorage.setItem(NOTICE_KEY, NOTICE_VERSION); } catch { /* private mode */ }
        wrap.remove();
    });
    ok.focus();
}

function addFooter(doc) {
    const bar = doc.createElement('div');
    bar.className = 'global-footer';
    bar.innerHTML = `${FOOTER_TEXT} <a href="notice.html" class="global-footer-link">Read the notice</a>`;
    bar.querySelector('a').addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        showNotice(doc, { force: true });
    });
    // On the map, so the sidebar never covers it; the page's foot otherwise.
    const map = doc.getElementById('map');
    if (!map) bar.style.position = 'fixed';
    (map || doc.body).appendChild(bar);
}

export default {
    name: 'global-notice',

    setup() {
        const doc = globalThis.document;
        if (!doc) return;
        const style = doc.createElement('style');
        style.textContent = CSS;
        doc.head.appendChild(style);
        addFooter(doc);
        showNotice(doc);
    },
};
