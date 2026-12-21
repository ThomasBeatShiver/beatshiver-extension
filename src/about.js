// The about page's two facts: which version this is, and whether this browser can measure.
'use strict';

// Site ids (sites.js) as people write them; an id not here is shown as it is.
const NAMES = { youtube: 'YouTube' };

document.getElementById('version').textContent = 'Version ' + ext.runtime.getManifest().version;

(async () => {
  let caps = null;
  try { caps = await ext.runtime.sendMessage({ type: 'caps' }); } catch (e) {}
  const status = document.getElementById('status');
  if (caps && Array.isArray(caps.sources) && caps.sources.length) {
    status.textContent = 'In this browser it can measure tracks on: '
      + caps.sources.map(s => NAMES[s] || s).join(', ') + '.';
  } else if (caps) {
    status.textContent = 'This browser cannot measure tracks (that needs Chrome or Edge); '
      + 'keeping time with what plays on beatshiver.com still works.';
  }
})();
