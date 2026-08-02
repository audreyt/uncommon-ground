// Headless sanity check for the artifact's render script: executes the embedded
// IIFE against a permissive DOM stub on the real DATA, catching ReferenceErrors
// and load-time runtime errors (e.g. an undefined helper) without a browser.
// Usage: node domcheck.js <uncommon-ground.html>
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');

const dataM = html.match(/<script id="ug-data"[^>]*>([\s\S]*?)<\/script>/);
const codeM = html.match(/<script>([\s\S]*?)<\/script>/); // first attribute-less <script> = render IIFE
if (!dataM || !codeM) { console.log('FAIL: could not locate DATA or render script'); process.exit(1); }
const dataText = dataM[1].replace(/<\\\//g, '</'); // undo the </ -> <\/ embedding escape

function mkEl() {
  return new Proxy(function () {}, {
    get(t, k) {
      if (k === 'textContent' || k === 'innerHTML') return t._h || '';
      if (k === 'length') return 0;
      if (typeof k === 'symbol') return undefined;
      return mkEl();
    },
    set(t, k, v) { t._h = v; return true; },
    apply() { return mkEl(); },
  });
}
const dataEl = { textContent: dataText };
const document = {
  getElementById: (id) => (id === 'ug-data' ? dataEl : mkEl()),
  createElement: () => mkEl(),
  querySelector: () => mkEl(),
  querySelectorAll: () => [],
  addEventListener: () => {},
  documentElement: mkEl(),
};
const window = { innerWidth: 1200, addEventListener: () => {} };
const localStorage = { getItem: () => null, setItem: () => {} };
const location = { hash: '' };
const history = { replaceState: () => {} };

try {
  const fn = new Function('document', 'window', 'localStorage', 'location', 'history', 'console',
    codeM[1]);
  fn(document, window, localStorage, location, history, console);
  // Parse DATA independently too, to assert it is valid JSON.
  JSON.parse(dataText);
  console.log('OK: render script executed cleanly; DATA is valid JSON');
} catch (e) {
  console.log('FAIL:', e.constructor.name + ':', e.message);
  process.exit(1);
}
