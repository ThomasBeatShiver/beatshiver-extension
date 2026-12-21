// ISOLATED world, document_start, the top frame of a measure-on-source site's pages.
//
// **The bar on a tab the extension opened to measure a track** -- the same bar the Android app
// puts over its source view: it says this tab is measuring for beatshiver.com, what to do now
// (play it through; click the toolbar icon to allow it; an ad is on; a stretch to play again,
// which the beatshiver page asks for through `source-say`), and has a button back to the page.
//
// Shown only on a tab the background names as a session's target: on the user's own YouTube
// browsing this asks once, hears nothing, and draws nothing. The bar sits in a closed shadow root
// at the bottom of the window, so the site's own styles cannot reach it and it reaches none of
// theirs; the site's player, ads and page are left as they are.
(function () {
  'use strict';
  if (window !== window.top) return;

  let host = null, label = null, text = null, keep = null;

  function draw(state) {
    if (!state) {
      if (host) { host.remove(); host = null; }
      if (keep) { clearInterval(keep); keep = null; }
      return;
    }
    if (!host) {
      host = document.createElement('beatshiver-source-bar');
      const root = host.attachShadow({ mode: 'closed' });
      const style = document.createElement('style');
      style.textContent = `
        :host { all: initial; }
        .bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 2147483647;
               display: flex; align-items: center; gap: 12px; padding: 8px 14px;
               background: rgb(24, 24, 28); color: rgb(220, 220, 225);
               border-top: 2px solid rgb(194, 24, 91);
               font: 13px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
               box-shadow: 0 -2px 10px rgba(0, 0, 0, .35); }
        .dot { flex: none; width: 10px; height: 10px; border-radius: 50%;
               background: rgb(194, 24, 91); animation: pulse 1.6s ease-in-out infinite; }
        .done .dot { animation: none; }
        @keyframes pulse { 50% { opacity: .35; } }
        .who { flex: none; font-weight: 600; color: #fff; }
        .say { flex: 1; min-width: 0; overflow: hidden; display: -webkit-box;
               -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
        button { flex: none; font: inherit; color: #fff; background: rgb(194, 24, 91);
                 border: 0; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
        button:hover { filter: brightness(1.1); }`;
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.setAttribute('role', 'status');
      const dot = document.createElement('span');
      dot.className = 'dot';
      label = document.createElement('span');
      label.className = 'who';
      text = document.createElement('span');
      text.className = 'say';
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = 'Back to Beatshiver';
      back.addEventListener('click', () => send({ type: 'source-back' }));
      bar.append(dot, label, text, back);
      root.append(style, bar);
      (document.body || document.documentElement).appendChild(host);
      // The site may rebuild what the bar was appended to; put it back if it was dropped. A cheap
      // check every second, only on a tab that has a bar, rather than an observer on the page.
      if (!keep) keep = setInterval(() => {
        if (host && !host.isConnected) (document.body || document.documentElement).appendChild(host);
      }, 1000);
    }
    label.textContent = 'Measuring for ' + (state.site || 'beatshiver.com');
    text.textContent = state.text || '';
    label.parentNode.classList.toggle('done', !!state.done);
    if (!host.isConnected) (document.body || document.documentElement).appendChild(host);
  }

  function send(msg) {
    try {
      const p = ext.runtime.sendMessage(msg);
      return p && p.then ? p.catch(() => null) : Promise.resolve(null);
    } catch (e) { return Promise.resolve(null); }
  }

  ext.runtime.onMessage.addListener(msg => {
    if (msg && msg.type === 'source-bar') draw(msg.bar || null);
  });
  // A tab opened for measuring may load after the background first drew its bar: ask.
  send({ type: 'source-bar-hello' }).then(res => { if (res && res.bar) draw(res.bar); });

})();
