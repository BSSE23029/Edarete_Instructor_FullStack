const DATA = /*__DATA__*/null;
const KINDS = { View: 'var(--k-view)', Text: 'var(--k-text)', Pressable: 'var(--k-press)', TextInput: 'var(--k-input)', Image: 'var(--k-image)', Icon: 'var(--k-icon)', Chart: 'var(--k-chart)' };
const DEVICES = { desktop: [1280, 800], phone: [390, 844] }; // the app frame, in CSS pixels
let W = 1280, H = 800;
const isNative = file => file.startsWith('src/native/');
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let screen = null, sel = null, selKey = '', which = 'use', layer = 'screen', mode = 'inspect', run = 0;
// what the last scan saw: the key parts' boxes, and every JSX element on screen (from React's fibers)
let found = { parts: [], entries: new Map(), shown: [] };

// small per-browser memory (storage can be blocked: always try/catch)
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
let theme = store.get('guide-theme', 'system');
let device = store.get('guide-device', 'desktop');
function setTheme(t, reload) {
  theme = t;
  if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t;
  document.querySelectorAll('.theme button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  store.set('guide-theme', t);
  if (reload) showScreen(screen.key); // the app reads its theme once, at start
}
document.querySelectorAll('.theme button').forEach(b => b.onclick = () => setTheme(b.dataset.t, true));
setTheme(theme, false);
// the frame's width decides which layout the app draws (useWide: 900px and up is desktop)
function applyDevice(d) {
  [W, H] = DEVICES[d];
  document.body.dataset.device = d;
  document.querySelectorAll('#device button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === d)));
  fit();
}
document.querySelectorAll('#device button').forEach(b => b.onclick = () => {
  const forced = DATA.screens.find(s => s.key === screen.key).device;
  if (forced && forced !== b.dataset.d) return toast(`This screen only exists at ${forced} width`);
  device = b.dataset.d;
  store.set('guide-device', device);
  showScreen(screen.key);
});
function toggle(id, cls, key, dflt) {
  const btn = $(id);
  const apply = on => { btn.setAttribute('aria-pressed', String(on)); $('code').classList.toggle(cls, on); store.set(key, on ? '1' : '0'); };
  apply(store.get(key, dflt) === '1');
  btn.onclick = () => { apply(btn.getAttribute('aria-pressed') !== 'true'); centreHighlight(); };
}
toggle('wrap', 'wrap', 'guide-wrap', '1');
toggle('focus', 'focus', 'guide-focus', '0');

// the frame keeps its real size and is scaled down to fit the column
function fit() {
  const box = $('phonebox');
  // Components view: no shrinking. The frame takes the column's real size, so a component is drawn
  // at 1:1; useWide() still answers for the picked width (see appHtml).
  const solo = $('phone').classList.contains('solo');
  const w = solo ? box.clientWidth : W, h = solo ? Math.max(420, Math.min(760, innerHeight - box.getBoundingClientRect().top - 24)) : H;
  for (const el of [$('phone'), $('app')]) { el.style.width = w + 'px'; el.style.height = h + 'px'; }
  if (solo) { $('phone').style.transform = 'none'; box.style.height = h + 'px'; return; }
  const s = Math.min(1, box.clientWidth / W);
  $('phone').style.transform = `scale(${s})`;
  box.style.height = H * s + 'px';
}
new ResizeObserver(() => { fit(); }).observe($('phonebox'));

// ---------- a small JS / JSX highlighter, one line at a time ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TOKEN = new RegExp([
  '(\\/\\/.*$)',
  '(\'(?:[^\'\\\\]|\\\\.)*\'|"(?:[^"\\\\]|\\\\.)*"|`(?:[^`\\\\]|\\\\.)*`)',
  '(<\\/?[A-Za-z][\\w.]*|\\/?>)',
  '\\b(import|from|export|default|function|return|const|let|var|if|else|null|true|false|undefined|new|async|await|yield|for|of|in|typeof|switch|case|break)\\b',
  '\\b([A-Za-z_]\\w*)(?==[{"\'])',
  '(?<=[{,]\\s*)([A-Za-z_]\\w*)(?=\\s*:)',
  '\\b([A-Za-z_]\\w*)(?=\\()',
  '\\b(\\d+(?:\\.\\d+)?)\\b',
  '(=>|[{}()[\\];,])',
].join('|'), 'g');
const CLS = [null, 't-com', 't-str', 't-tag', 't-kw', 't-attr', 't-key', 't-fn', 't-num', 't-pun'];
function hl(line) {
  let out = '', last = 0, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if (!m[0]) { TOKEN.lastIndex++; continue; }
    out += esc(line.slice(last, m.index));
    const g = m.findIndex((v, i) => i > 0 && v !== undefined);
    out += `<span class="${CLS[g]}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
    if (g === 1) break;
  }
  return out + esc(line.slice(last));
}
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1600); }
function centreHighlight() {
  const code = $('code'), first = code.querySelector('.ln.hl');
  if (!first) return;
  const last = [...code.querySelectorAll('.ln.hl')].pop();
  const block = last.offsetTop + last.offsetHeight - first.offsetTop;
  code.scrollTop = Math.max(0, first.offsetTop - code.offsetTop - Math.max(24, (code.clientHeight - block) / 2));
}

// ---------- the code pane ----------
function showCode() {
  const loc = sel && sel[which];
  document.querySelectorAll('#which button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.w === which)); b.disabled = !sel || !sel[b.dataset.w]; });
  document.querySelectorAll('.card .chip[data-go]').forEach(c => c.setAttribute('aria-pressed', String(c.closest('.card').classList.contains('on') && c.dataset.go === which)));
  $('crumbs').innerHTML = sel && sel.crumbs ? sel.crumbs : '';
  $('crumbs').hidden = !(sel && sel.crumbs);
  $('crumbs').querySelectorAll('[data-e]').forEach(b => b.onclick = () => pickEntry(b.dataset.e));
  if (!loc || !loc.file) return;
  const src = DATA.files[loc.file] || '';
  const end = Math.max(loc.line, loc.end || loc.line);
  const slash = loc.file.lastIndexOf('/');
  $('what').hidden = false;
  $('what').textContent = sel.kind;
  $('what').style.setProperty('--c', KINDS[sel.kind]);
  $('path').innerHTML = `<span class="dir">${esc(loc.file.slice(0, slash + 1))}</span><span class="name">${esc(loc.file.slice(slash + 1))}</span>`;
  $('path').title = loc.file;
  $('range').hidden = false;
  $('range').textContent = end > loc.line ? `lines ${loc.line}-${end}` : `line ${loc.line}`;
  $('why').hidden = !sel.why;
  $('why').innerHTML = (sel.why || '') + (which === 'built' && sel.builtWhy ? ` ${sel.builtWhy}` : '')
    + (which === 'native' ? ' <b>DOM (native):</b> the HTML element that really reaches the page, written in src/native.' : '');
  // the page lives in <app>/docs-simplified/screen-guide/, so it can work out the app's folder itself
  $('vscode').hidden = location.protocol !== 'file:';
  $('vscode').href = `vscode://file${location.pathname.replace(/\/docs-simplified\/screen-guide\/[^/]*$/, '')}/${loc.file}:${loc.line}`;
  $('code').innerHTML = src.split('\n').map((l, i) =>
    `<div class="ln${i + 1 >= loc.line && i + 1 <= end ? ' hl' : ''}"><span class="no">${i + 1}</span><span class="tx">${hl(l) || ' '}</span></div>`).join('');
  $('copy').onclick = () => {
    const text = src.split('\n').slice(loc.line - 1, end).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(`Copied ${end - loc.line + 1} lines`), () => toast('Copy is not allowed here'));
  };
  // a function of src/logic, hooks, store, api or theme opened at its definition: every place that
  // calls it, what for, and what its result becomes (click one to open it)
  const def = /^src\//.test(loc.file) &&
    (src.split('\n')[loc.line - 1] || '').match(/^(?:export )?(?:default )?(?:async )?function (\w+)\s*\(|^(?:export )?const (\w+) = (?:async )?(?:\(|[\w$]+\s*=>|function\b)/);
  const name = def && (def[1] || def[2]);
  const isComp = !!name && /^[A-Z]/.test(name); // a component is written <Name>, not called Name()
  const callers = !name ? [] : isComp ? callersOf(name, loc.file) : fnCallers(name, loc.file);
  const why = name ? whyHtml(name, loc.file, loc.line) : '';
  $('whyFn').hidden = !why;
  if (why) {
    $('whyFn').innerHTML = why;
    wireCallers($('whyFn'));
  }
  $('calledFrom').hidden = !name;
  if (name) {
    const places = `${callers.length} place${callers.length === 1 ? '' : 's'}`;
    $('calledFrom').innerHTML = isComp
      ? `<summary>&lt;${esc(name)}&gt; is used in ${places}</summary><div class="callers">${callersHtml(name, null, loc.file)}</div>`
      : `<summary>${esc(name)} is called from ${places}</summary><div class="callers">${callers.map(c => callerHtml(c)).join('') || '<span class="d">Nothing in src/ calls it by name (it may be passed along as a value).</span>'}</div>`;
    wireCallers($('calledFrom'));
  }
  const styles = loc.styles || [];
  $('styles').hidden = !styles.length;
  $('stylesBody').innerHTML = styles.map(hl).join('\n');
  requestAnimationFrame(centreHighlight);
}
document.querySelectorAll('#which button').forEach(b => b.onclick = () => { if (sel && sel[b.dataset.w]) { which = b.dataset.w; showCode(); } });
// the line in src/native that created this DOM node
function nativeOf(el) {
  if (!el) return null;
  const own = found.entries.get(chainOf(el)[0]);
  if (own && isNative(own.file)) return { file: own.file, line: own.line, end: own.end, tag: own.name };
  // TextInput uses createElement, so there is no JSX tag to stamp
  if (el.classList.contains('rn-input')) {
    const line = lineIn('src/native/components.js', /return createElement\(Tag, props\)/);
    if (line) return { file: 'src/native/components.js', line, end: line, tag: el.tagName.toLowerCase() };
  }
  return null;
}

const tip = $('tip');
function showTip(ev, html) { tip.innerHTML = html; tip.classList.add('show'); moveTip(ev); }
function moveTip(ev) {
  const r = tip.getBoundingClientRect();
  let x = ev.clientX + 14, y = ev.clientY + 14;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 14;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
const hideTip = () => tip.classList.remove('show');

// ---------- where a component is defined: follow the file's import to the function ----------
const lineIn = (rel, re) => { const lines = (DATA.files[rel] || '').split('\n'); const j = lines.findIndex(l => re.test(l)); return j < 0 ? null : j + 1; };
function resolve(fromFile, spec) {
  const parts = fromFile.split('/').slice(0, -1);
  for (const seg of spec.split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
  const p = parts.join('/');
  return [p + '.js', p + '/index.js'].find(c => DATA.files[c]) || null;
}
// the signature of the function that starts on `line`: up to the line that opens its body
function sigEnd(rel, line) {
  const lines = (DATA.files[rel] || '').split('\n');
  for (let j = line - 1; j < Math.min(lines.length, line + 40); j++) if (/(\)\s*(=>\s*)?\{|=>\s*\(?)\s*$/.test(lines[j])) return j + 1;
  return line;
}
const defCache = {};
function definitionOf(name, file) {
  const key = file + '|' + name;
  if (key in defCache) return defCache[key];
  let out = null;
  const here = name.includes('.') || /^[a-z]/.test(name) ? null : name;
  if (name.includes('.')) out = dottedDefinition(name, file);
  if (here) {
    const body = DATA.files[file] || '';
    const at = (rel, n, dflt, depth = 0) => {
      const l = dflt ? lineIn(rel, /^export default (function|class)\b/)
        : lineIn(rel, new RegExp(`^(export )?(function ${n}\\b|const ${n}\\b|class ${n}\\b)`));
      if (l) return { file: rel, line: l, end: sigEnd(rel, l) };
      // a folder's index.js re-exports it: export { Band } from './Band'  |  export { default } from './Screen'
      if (depth > 3) return null;
      // src/native/index.js imports it first and exports it afterwards
      for (const m of (DATA.files[rel] || '').matchAll(/import\s*\{([^}]*)\}\s*from\s*'(\.{1,2}\/[^']+)'/g)) {
        const target = m[1].split(',').map(x => x.trim()).includes(n) && /index\.js$/.test(rel) && resolve(rel, m[2]);
        if (target) return at(target, n, false, depth + 1);
      }
      const want = dflt ? 'default' : n;
      for (const m of (DATA.files[rel] || '').matchAll(/export\s*\{([^}]*)\}\s*from\s*'(\.{1,2}\/[^']+)'/g)) {
        const hit = m[1].split(',').map(x => x.trim()).filter(Boolean)
          .map(x => { const [o, e] = x.split(/\s+as\s+/); return { orig: o, local: e || o }; }).find(x => x.local === want);
        const target = hit && resolve(rel, m[2]);
        if (target) return at(target, hit.orig, hit.orig === 'default', depth + 1);
      }
      return null;
    };
    out = at(file, here, false); // defined in the same file
    if (!out) { // import Name from './x'  |  import X, { A, B as Name } from './x'
      for (const m of body.matchAll(/import\s+([\w$]+)?\s*,?\s*(\{([^}]*)\})?\s*from\s*'(\.{1,2}\/[^']+)'/g)) {
        const target = resolve(file, m[4]);
        if (!target) continue;
        if (m[1] === here) { out = at(target, here, true); break; }
        const named = (m[3] || '').split(',').map(s => s.trim()).filter(Boolean)
          .map(s => { const [a, b] = s.split(/\s+as\s+/); return { orig: a, local: b || a }; });
        const hit = named.find(n => n.local === here);
        if (hit) { out = at(target, hit.orig, false); break; }
      }
    }
  }
  return (defCache[key] = out);
}
// <Stack.Screen>, <Tab.Navigator> (navigation.js) and <Animated.View> (animated.js, reanimated.js)
function dottedDefinition(name, file) {
  const [obj, member] = name.split('.');
  const found_ = (rel, line) => (line ? { file: rel, line, end: sigEnd(rel, line) } : null);
  if (obj === 'Animated') {
    if (/Animated[^;]*from\s*'[^']*native\/reanimated'/.test(DATA.files[file] || ''))
      return found_('src/native/reanimated.js', lineIn('src/native/reanimated.js', /^function AnimatedView/));
    return found_('src/native/animated.js', lineIn('src/native/animated.js', /^function createAnimatedComponent/));
  }
  const made = (DATA.files[file] || '').match(new RegExp(`const ${obj} = (create\\w+)\\(`));
  if (!made) return null;
  const lines = (DATA.files['src/native/navigation.js'] || '').split('\n');
  const from = lines.findIndex(l => l.startsWith(`export function ${made[1]}`));
  const j = from < 0 ? -1 : lines.findIndex((l, i) => i > from && l.includes(`function ${member}(`));
  return j < 0 ? null : found_('src/native/navigation.js', j + 1);
}
// the colour of a box: what kind of thing the component is, read from its name
function kindOf(name) {
  const n = name.split('.').pop();
  if (/^(span)$/.test(n)) return 'Text';
  if (/^(input|textarea)$/.test(n)) return 'TextInput';
  if (n === 'img') return 'Image';
  if (n === 'button') return 'Pressable';
  if (/^(svg|circle|rect|path|g|line)$/.test(n)) return 'Chart';
  if (/^[a-z]/.test(n)) return 'View';
  if (/^(Icon|IconTile)$/.test(n)) return 'Icon';
  if (/(TextInput|TextField|MarkInput)$/.test(n)) return 'TextInput';
  if (/^(Image|Avatar)$/.test(n)) return 'Image';
  if (/(Chart|Donut|Ring|Gauge|Histogram|Bar|Meter|Curve|Glance|Legend|Calendar|Spread|Svg|Path|Circle|Rect|Line|G)$/.test(n)) return 'Chart';
  if (/^(Text|Txt|PageTitle|Section)$/.test(n)) return 'Text';
  if (/(Pressable|Button|Fab|BandIcon|Chip|Chips|Segmented|Item|ListRow|Toggle|Switch|OptionRow|Touchable)/.test(n)) return 'Pressable';
  return 'View';
}
const screenLevel = file => file.startsWith('src/screens/') || file === 'src/App.js';

// ---------- the live app ----------
const APP_JS = $('app-js').textContent;
const frame = $('app');
const doc = () => frame.contentDocument;
// bootNet: the server state from the first request (screens whose flow has no tap)
// The frame is an about:srcdoc page, so the app's history calls are kept here (the guide shows the
// URL), new tabs are not opened, and "Leave site?" is not asked when the guide restarts the app.
function appHtml(bootNet) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${W}">
<style>${DATA.fontCss}html,body{height:100%;margin:0;overflow:hidden}#root{display:flex;flex-direction:column;height:100%}*{scrollbar-width:none}::-webkit-scrollbar{display:none}</style>
<script>window.__GUIDE_START__=${JSON.stringify(screen.start)};window.__GUIDE_THEME__=${JSON.stringify(theme)};window.__GUIDE_NET__=${JSON.stringify(bootNet)};
(function(){
var log=function(e){e.t=Date.now();(window.__GUIDE_LOG__=window.__GUIDE_LOG__||[]).push(e);window.dispatchEvent(new Event('guide-log'));};
var nav=function(how){return function(state,title,url){var was=window.__GUIDE_NAV__,u=String(url||'/');window.__GUIDE_NAV__={url:u,state:state&&state.nav};if(!was||was.url!==u)log({kind:'nav',how:how,url:u});};};
history.pushState=nav('pushState');history.replaceState=nav('replaceState');
var mm=window.matchMedia.bind(window),wide=${W >= 900};
window.matchMedia=function(q){return q==='(min-width: 900px)'?{matches:wide,media:q,addEventListener:function(){},removeEventListener:function(){}}:mm(q);};
window.open=function(u){log({kind:'platform',what:'Linking.openURL',detail:String(u)});return null;};
var add=window.addEventListener;window.addEventListener=function(type){if(type!=='beforeunload')return add.apply(this,arguments);};
})();
window.__REACT_DEVTOOLS_GLOBAL_HOOK__={renderers:new Map(),supportsFiber:true,isDisabled:false,
inject(r){const id=this.renderers.size+1;this.renderers.set(id,r);return id},
onCommitFiberRoot(){},onPostCommitFiberRoot(){},onCommitFiberUnmount(){},setStrictMode(){},checkDCE(){}};<\/script><\/head>
<body><div id="root"></div><script>${APP_JS}<\/script><\/body><\/html>`;
}
function showUrl() { const n = frame.contentWindow && frame.contentWindow.__GUIDE_NAV__; $('url').textContent = (n && n.url) || '/'; }
function status(msg, bad) { const s = $('status'); s.hidden = !msg; s.textContent = msg || ''; s.classList.toggle('bad', !!bad); }

const rectOf = el => el.getBoundingClientRect();
const shownEl = el => el.getClientRects().length > 0;
const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
// is el the thing a tap at its centre would hit (not covered by a sheet or another screen)?
function onTop(el) {
  const r = rectOf(el);
  for (const [x0, y0] of [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 3, r.top + 3], [r.right - 3, r.bottom - 3]]) {
    if (x0 < 0 || y0 < 0 || x0 > W || y0 > H) continue;
    const hit = doc().elementFromPoint(Math.min(W - 1, Math.max(1, x0)), Math.min(H - 1, Math.max(1, y0)));
    if (hit && (hit === el || el.contains(hit) || hit.contains(el))) return true;
  }
  return false;
}
function candidates(step) {
  const [how, val, skip = []] = step;
  const all = [...doc().querySelectorAll(how === 'id' || how === 'wait' || how === 'type' ? `[data-testid="${CSS.escape(val)}"]`
    : how === 'tab' ? `[data-testid="tab-${CSS.escape(val)}"]`
    : how === 'pre' ? `[data-testid^="${CSS.escape(val)}"]` : 'body *')];
  return all.filter(el => {
    if (!shownEl(el)) return false;
    if (how === 'pre') return !skip.includes(el.dataset.testid);
    if (how === 'text') return ownText(el).startsWith(val);
    return true;
  });
}
// the element a flow step means: the first one on top (scrolled into view first when below the fold)
function findFor(step) {
  for (const el of candidates(step)) {
    const r = rectOf(el);
    if (r.top < 0 || r.bottom > H) el.scrollIntoView({ block: 'center' });
    if (onTop(el)) return el;
  }
  return null;
}
// a tap the way a finger sends it: pointer and mouse down/up, then click, at the element's centre
function tap(el) {
  const r = rectOf(el), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const t = doc().elementFromPoint(x, y) || el, w = frame.contentWindow;
  const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, view: w, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', isPrimary: true };
  t.dispatchEvent(new w.PointerEvent('pointerdown', o));
  t.dispatchEvent(new w.MouseEvent('mousedown', o));
  o.buttons = 0;
  t.dispatchEvent(new w.PointerEvent('pointerup', o));
  t.dispatchEvent(new w.MouseEvent('mouseup', o));
  t.dispatchEvent(new w.MouseEvent('click', o));
}
// type into a field the way React notices it: the element's own value setter, then an input event
function typeInto(el, text) {
  const w = frame.contentWindow;
  const input = el.matches('input,textarea') ? el : el.querySelector('input,textarea');
  const proto = input.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, text);
  input.dispatchEvent(new w.Event('input', { bubbles: true }));
}
async function waitFor(fn, ms, my) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (my !== run) return null;
    const v = fn();
    if (v) return v;
    await sleep(120);
  }
  return null;
}
function explain(step) {
  const what = step[0] === 'tab' ? `the ${step[1]} tab` : step[0] === 'text' ? `"${step[1]}"` : `testID ${step[1]}${step[0] === 'pre' ? '…' : ''}`;
  return `Could not reach this screen: ${what} is not on screen.`;
}
// start the app, replay the screen's flow, then scan what is on screen
// The server state (Server picker) is switched on just before the tap that opens the screen, so the
// screens on the way load normally and the target screen meets the error / empty list / 401.
async function open() {
  const my = ++run;
  const net = $('net').value, netLabel = $('net').selectedOptions[0].textContent;
  const taps = screen.flow.map((st, i) => (st[0] === 'wait' || st[3] === 'optional' ? -1 : i)).filter(i => i >= 0);
  const lastTap = taps.length ? taps[taps.length - 1] : -1;
  found = { parts: [], entries: new Map(), shown: [] };
  $('boxes').innerHTML = '';
  $('hitboxes').innerHTML = '';
  status('Starting the app…');
  $('url').textContent = '/';
  const loaded = new Promise(r => { frame.onload = r; });
  frame.srcdoc = appHtml(lastTap < 0 ? net : 'normal');
  await loaded;
  frame.contentWindow.addEventListener('guide-log', onLog);
  frame.contentWindow.addEventListener('guide-log', showUrl);
  showUrl();
  const settle = async note => { await sleep(900); if (my !== run) return; status(''); if (note) toast(note); rescan(); };
  const asked = net === 'normal' ? '' : `Server: ${netLabel}. This is what the app shows.`;
  const first = { in: 'home-screen', out: 'login-screen', norole: 'role-picker' }[screen.start];
  if (!(await waitFor(() => findFor(['wait', first]), lastTap < 0 && net !== 'normal' ? 4000 : 20000, my))) {
    if (my !== run) return;
    if (net !== 'normal' && lastTap < 0) return settle(asked);
    status('The app did not start: see the browser console.', true);
    return;
  }
  for (let i = 0; i < screen.flow.length; i++) {
    const step = screen.flow[i];
    status(`${step[0] === 'wait' ? 'Waiting for' : step[0] === 'type' ? 'Typing into' : 'Tapping'} ${step[1]}…`);
    const el = await waitFor(() => findFor(step), step[3] === 'optional' ? 1500 : net !== 'normal' && i > lastTap ? 3000 : 12000, my);
    if (my !== run) return;
    if (!el && step[3] === 'optional') continue;
    if (!el) {
      if (net !== 'normal' && i > lastTap) return settle(asked); // the screen is showing its error / empty state
      status(explain(step), true); rescan(); return; // still inspectable: what the role sees instead
    }
    if (step[0] !== 'wait') {
      if (i === lastTap) frame.contentWindow.__GUIDE_NET__ = net;
      if (step[0] === 'type') typeInto(el, step[2]); else tap(el);
      await sleep(450);
    }
  }
  return settle(asked);
}

// ---------- reading React's fibers: from a DOM node up to the JSX that made it ----------
// Every JSX element in src/ carries __loc="file:start:end:Name" (stamped at build time). React keeps
// props on the element's fiber, and every DOM node points at its fiber, so walking .return from a
// node lists the JSX elements around it, innermost first. A fiber and its alternate are one element.
const fiberIds = new WeakMap();
let nextId = 0;
function idOf(f) {
  let v = fiberIds.get(f) ?? (f.alternate && fiberIds.get(f.alternate));
  if (v == null) v = 'e' + ++nextId;
  fiberIds.set(f, v);
  if (f.alternate) fiberIds.set(f.alternate, v);
  return v;
}
// is `a` an ancestor of `b` with no other JSX element of src/ between them (same element, nested wrappers)?
function isAbove(a, b) {
  for (let f = b.return, n = 0; f && n < 12; f = f.return, n++) {
    if (f === a || f === a.alternate) return true;
    const l = f.memoizedProps && f.memoizedProps.__loc;
    if (typeof l === 'string' && l !== (a.memoizedProps && a.memoizedProps.__loc)) return false;
  }
  return false;
}
const fiberKey = el => Object.keys(el).find(k => k.startsWith('__reactFiber$'));
let chainCache = new WeakMap();
// el -> [entry id, ...] innermost first; adds each JSX element to found.entries
function chainOf(el) {
  if (chainCache.has(el)) return chainCache.get(el);
  const k = fiberKey(el);
  const raw = [];
  for (let f = k ? el[k] : null; f; f = f.return) {
    const loc = f.memoizedProps && f.memoizedProps.__loc;
    if (typeof loc !== 'string') continue;
    // memo -> forwardRef -> the View inside all get the same props (and __loc): one JSX element, so
    // keep the outermost fiber of the run, the one the JSX created
    if (raw.length && raw[raw.length - 1].loc === loc && raw[raw.length - 1].f.return && isAbove(f, raw[raw.length - 1].f)) raw[raw.length - 1] = { f, loc };
    else raw.push({ f, loc });
  }
  const out = [];
  let child = null;
  for (const { f, loc } of raw) {
    const id = idOf(f);
    if (out[out.length - 1] === id) continue;
    if (!found.entries.has(id)) {
      const [file, start, end, name] = loc.split(':');
      found.entries.set(id, { id, file, line: Number(start), end: Number(end), name, rects: [], els: [], parent: null, key: f.key, fiber: f });
    }
    if (child) found.entries.get(child).parent = id;
    child = id;
    out.push(id);
  }
  chainCache.set(el, out);
  return out;
}
// the JSX element under a point of the app, for the layer shown: written in a screen file, any
// component outside src/native, or (Native DOM) the element src/native draws
function entryAt(x, y, lay) {
  const hit = doc().elementFromPoint(x, y);
  if (!hit) return null;
  const chain = chainOf(hit);
  return chain.find(id => {
    const file = found.entries.get(id).file;
    return lay === 'native' ? isNative(file) : lay === 'all' ? !isNative(file) : screenLevel(file);
  }) || chain[0] || null;
}

function rescan() {
  if (!doc() || !doc().body) return;
  found.entries = new Map();
  chainCache = new WeakMap();
  if (typeof flowCache !== 'undefined') flowCache = null;
  // 1. every DOM node, in document order: the JSX elements it starts get its box
  for (const el of doc().body.querySelectorAll('*')) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style') continue;
    const chain = chainOf(el);
    const up = el.parentElement ? new Set(chainOf(el.parentElement)) : new Set();
    if (!shownEl(el)) continue;
    const r = rectOf(el);
    if (r.width < 1 || r.height < 1) continue;
    for (const id of chain) { if (up.has(id)) break; const en = found.entries.get(id); en.rects.push(r); en.els.push(el); }
  }
  // 2. each element's box: its top DOM nodes, clipped to the phone; kept when it is visible
  const hitIds = new Map();
  const idsAt = (x, y) => {
    const k = Math.round(x) + ',' + Math.round(y);
    if (!hitIds.has(k)) { const h = doc().elementFromPoint(x, y); hitIds.set(k, new Set(h ? chainOf(h) : [])); }
    return hitIds.get(k);
  };
  found.shown = [];
  for (const e of found.entries.values()) {
    if (!e.rects.length) continue;
    const x1 = Math.max(0, Math.min(...e.rects.map(r => r.left))), y1 = Math.max(0, Math.min(...e.rects.map(r => r.top)));
    const x2 = Math.min(W, Math.max(...e.rects.map(r => r.right))), y2 = Math.min(H, Math.max(...e.rects.map(r => r.bottom)));
    if (x2 - x1 < 4 || y2 - y1 < 4) continue;
    e.box = [x1, y1, x2, y2];
    e.area = (x2 - x1) * (y2 - y1);
    const pts = [[(x1 + x2) / 2, (y1 + y2) / 2], [x1 + 2, y1 + 2], [x2 - 2, y2 - 2], [x1 + 2, y2 - 2], [x2 - 2, y1 + 2]];
    e.visible = pts.some(([x, y]) => idsAt(x, y).has(e.id));
    if (e.visible && e.area < 0.6 * W * H) found.shown.push(e);
  }
  found.shown.sort((a, b) => b.area - a.area); // big first: small ones sit on top and stay clickable
  // 3. key parts: the DOM node the spec names, and the JSX in the screen file that holds it
  found.parts = screen.parts.map(p => {
    const step = p.how === 'id' ? ['id', p.val] : p.how === 'pre' ? ['pre', p.val] : ['text', p.val];
    const el = candidates(step).find(n => { const r = rectOf(n); return r.bottom > 0 && r.top < H && onTop(n); });
    if (!el) return null;
    const r = rectOf(el);
    const id = chainOf(el).find(i => screenLevel(found.entries.get(i).file));
    return { box: [Math.max(0, r.left), Math.max(0, r.top), Math.min(W, r.right), Math.min(H, r.bottom)], entry: id ? found.entries.get(id) : null, el };
  });
  showUrl();
  draw();
}

// ---------- picking ----------
function crumbsOf(e) {
  const path = [];
  for (let c = e; c && path.length < 40; c = c.parent ? found.entries.get(c.parent) : null) path.unshift(c);
  // src/native's own <div>s are left out of the trail, unless one of them is what you picked
  const shownPath = path.filter(c => c === e || !isNative(c.file));
  const tail = shownPath.slice(-7);
  return (shownPath.length > tail.length ? '<span class="more">…</span>' : '') + tail.map(c =>
    `<button class="crumb${c === e ? ' on' : ''}" data-e="${c.id}" title="${esc(c.file)}:${c.line}">&lt;${esc(c.name)}&gt;<small>${esc(c.file.split('/').pop())}:${c.line}</small></button>`).join('<span class="sep">›</span>');
}
function pickEntry(id) {
  const e = found.entries.get(id);
  if (!e) return;
  selKey = 'e:' + id;
  const def = definitionOf(e.name, e.file);
  const kind = kindOf(e.name);
  sel = {
    kind, use: { file: e.file, line: e.line, end: e.end }, built: def,
    why: `<b>&lt;${esc(e.name)}&gt;</b> is written on this line of <code>${esc(e.file)}</code>.`,
    builtWhy: def ? `This is where <b>${esc(e.name)}</b> is defined.` : '',
    crumbs: crumbsOf(e), native: nativeOf(e.els[0]),
  };
  which = 'use';
  markSelected();
  setTab('inspect', true);
  showCode();
  try { $('below').innerHTML = inspector(e, def); wireInspector(e); }
  catch (err) { $('below').innerHTML = `<div class="elinfo">Could not draw the inspector for &lt;${esc(e.name)}&gt;: ${esc(err.message)}</div>`; }
}

// ---------- the inspector: what one JSX element is, what it gets, what it draws, how to change it ----------
const edits = new Map(); // `${entry id}|${prop}` -> the value typed in (live only)
// the comment block above a definition: a summary, and one line per prop ("//   title   one line ...")
function docOf(def) {
  if (!def) return { text: '', props: {} };
  const lines = (DATA.files[def.file] || '').split('\n');
  const block = [];
  for (let j = def.line - 2; j >= 0 && /^\s*\/\//.test(lines[j]); j--) block.unshift(lines[j].replace(/^\s*\/\/ ?/, ''));
  const props = {}, text = [];
  let last = null;
  for (const l of block) {
    const m = l.match(/^\s{2}([\w.]+(?:\s*\/\s*\w+)*)\s{2,}(.*)$/);
    if (m) { for (const k of m[1].split('/').map(x => x.trim())) props[k] = m[2]; last = m[1].split('/').map(x => x.trim()); }
    else if (last && /^\s{4,}/.test(l)) last.forEach(k => { props[k] += ' ' + l.trim(); });
    else { text.push(l); last = null; }
  }
  return { text: text.join('\n').trim(), props };
}
// the value cell for one prop: an input for text / numbers / on-off, JSON for plain lists and objects,
// the final values for a style, a read-only summary for the rest (functions, elements)
function propInput(k, v) {
  const flat = k === 'style' || /Style$/.test(k) ? flatStyle(v) : null;
  if (flat) {
    // an animated style (Reanimated shared values) cannot be written out: say so instead of failing
    let text;
    try { text = JSON.stringify(flat, (key, x) => (x && typeof x === 'object' && (x._isReanimatedSharedValue || x.__workletHash || typeof x.value === 'function') ? '(animated)' : x)); } catch (e) { text = null; }
    return text ? `<span title="StyleSheet.flatten of the style array">${esc(text.replace(/,"/g, ', "'))}</span>` : '<span class="d">an animated style (Reanimated): values change while it moves</span>';
  }
  if (typeof v === 'boolean') return `<label><input type="checkbox" data-k="${esc(k)}" ${v ? 'checked' : ''}> ${v}</label>`;
  if (typeof v === 'string' || typeof v === 'number')
    return `<input type="${typeof v === 'number' ? 'number' : 'text'}" data-k="${esc(k)}" value="${esc(String(v))}" title="Change it and press Enter: the phone re-renders">`;
  if (v && typeof v === 'object' && isPlain(v)) {
    const text = JSON.stringify(v, null, 1);
    return `<details><summary>${esc(showValue(v))} <span class="d">edit</span></summary><textarea data-json="${esc(k)}" rows="${Math.min(14, text.split('\n').length + 1)}">${esc(text)}</textarea>
      <button class="tool" data-apply="${esc(k)}">Apply</button></details>`;
  }
  return esc(showValue(v));
}
// a style prop as its final values (StyleSheet.flatten in the app frame)
function flatStyle(v) {
  try { const f = frame.contentWindow.__GUIDE_FLATTEN__; const o = f ? f(v) : v; return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
}
// plain data (no functions, no elements): can be shown and edited as JSON
function isPlain(v) {
  if (v === null || v === undefined || ['string', 'number', 'boolean'].includes(typeof v)) return true;
  if (typeof v !== 'object' || v.$$typeof) return false;
  if (Array.isArray(v)) return v.length <= 60 && v.every(isPlain);
  // the app runs in the iframe (another realm): its objects have that frame's Object.prototype
  const proto = Object.getPrototypeOf(v);
  const plainObj = proto === null || Object.getPrototypeOf(proto) === null;
  return plainObj && Object.prototype.toString.call(v) === '[object Object]' && Object.values(v).every(isPlain);
}
function showValue(v) {
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'function') return `ƒ ${v.name || ''}()`;
  if (v && v.$$typeof) { const t = v.type; const n = typeof t === 'string' ? t : t && (t.displayName || t.name || (t.render && t.render.name)) || 'element'; return `<${n} …>`; }
  if (Array.isArray(v)) return `[${v.length} item${v.length === 1 ? '' : 's'}]`;
  try { const j = JSON.stringify(v); return j.length > 90 ? j.slice(0, 90) + '…' : j; } catch (e) { return '{…}'; }
}
// the line to edit to keep a change: the prop in the JSX, else its default in the definition
function whereSet(e, k, v, def) {
  const lines = (DATA.files[e.file] || '').split('\n');
  if (k === 'children' && typeof v === 'string') {
    for (let j = e.line - 1; j < Math.min(lines.length, e.end + 6); j++) if (lines[j].includes(v.trim().slice(0, 20))) return { file: e.file, line: j + 1, how: 'written' };
  }
  const re = new RegExp(`(^|[\\s{(])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(=|\\s*$|\\s*/?>)`);
  for (let j = e.line - 1; j < Math.min(lines.length, e.end); j++) if (re.test(lines[j])) return { file: e.file, line: j + 1, how: 'set' };
  if (def) {
    const dl = (DATA.files[def.file] || '').split('\n');
    for (let j = def.line - 1; j < Math.min(dl.length, def.end); j++) if (new RegExp(`\\b${k}\\s*=`).test(dl[j])) return { file: def.file, line: j + 1, how: 'default' };
  }
  return null;
}
const SKIP_PROPS = new Set(['__loc']);
function inspector(e, def) {
  const props = (e.fiber && e.fiber.memoizedProps) || {};
  const doc = docOf(def);
  const rows = Object.entries(props).filter(([k, v]) => !SKIP_PROPS.has(k) && v !== undefined).map(([k, v]) => { try {
    const editable = ['string', 'number', 'boolean'].includes(typeof v);
    const key = `${e.id}|${k}`, edited = edits.has(key);
    const at = whereSet(e, k, v, def);
    const input = propInput(k, v);
    return `<span class="k">${esc(k)}</span><span class="v${edited ? ' edited' : ''}">${input}</span>
      ${doc.props[k] ? `<span class="d">${esc(doc.props[k])}</span>` : ''}
      ${at ? `<span class="d"><button class="at" data-file="${esc(at.file)}" data-line="${at.line}">${at.how === 'default' ? 'default at' : at.how === 'written' ? 'text at' : 'set at'} ${esc(at.file.split('/').pop())}:${at.line}</button></span>` : ''}`;
  } catch (err) { return `<span class="k">${esc(k)}</span><span class="v d">(cannot be shown: ${esc(err.message)})</span>`; } }).join('');
  // children, looking through src/native's own <div>s (unless this element is one of them)
  const above = c => {
    let p = c.parent && found.entries.get(c.parent);
    while (p && p !== e && !isNative(e.file) && isNative(p.file)) p = p.parent && found.entries.get(p.parent);
    return p;
  };
  const kids = [...found.entries.values()].filter(c => c !== e && (isNative(e.file) || !isNative(c.file)) && above(c) === e);
  const styleKeys = [...new Set(((DATA.files[e.file] || '').split('\n').slice(e.line - 1, e.end).join('\n').match(/styles\.(\w+)/g) || []).map(x => x.slice(7)))];
  const styleRows = styleKeys.map(k => {
    const st = styleEntry(e.file, k);
    return st ? `<button data-file="${esc(e.file)}" data-line="${st.line}">styles.${esc(k)}</button> ${esc(st.text)}` : '';
  }).filter(Boolean);
  const el = e.els[0];
  let looks = '';
  if (el && frame.contentWindow) {
    const cs = frame.contentWindow.getComputedStyle(el), r = rectOf(el);
    const bits = [`${Math.round(r.width)} × ${Math.round(r.height)} px`];
    if (cs.color) bits.push(`color ${cs.color}`);
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') bits.push(`background ${cs.backgroundColor}`);
    if (ownText(el) || el.querySelector('.rn-text')) bits.push(`font ${cs.fontSize} / ${cs.fontWeight}`);
    if (cs.borderRadius && cs.borderRadius !== '0px') bits.push(`radius ${cs.borderRadius}`);
    if (cs.padding && cs.padding !== '0px') bits.push(`padding ${cs.padding}`);
    looks = bits.join(' · ');
  }
  const editedAny = [...edits.keys()].some(k => k.startsWith(e.id + '|'));
  const host = focusId && focusId !== e.id ? found.entries.get(focusId) : null;
  return `<div class="insp">
    ${host ? `<div class="banner">Inside <b>&lt;${esc(host.name)}&gt;</b> <button class="tool" data-focus="${host.id}">Back to &lt;${esc(host.name)}&gt;</button> <button class="tool" data-exit>Whole screen</button></div>` : ''}
    <h3>&lt;${esc(e.name)}&gt; <span class="tag" style="--c:${KINDS[kindOf(e.name)]}">${kindOf(e.name)}</span></h3>
    ${def && !host ? `<button class="tool open" data-focus="${e.id}">Open &lt;${esc(e.name)}&gt; on its own: inside parts, props, state, usages</button>` : ''}
    ${def && /^src\/components\//.test(def.file) ? `<button class="tool open alt" data-sandbox="${e.id}">Try &lt;${esc(e.name)}&gt; in the sandbox: every prop a control</button>` : ''}
    <div class="links">
      <button class="chip" data-go="use"><b>Used</b> ${esc(e.file.split('/').pop())}:${e.line}</button>
      ${def ? `<button class="chip" data-go="built"><b>Built</b> ${esc(def.file.split('/').pop())}:${def.line}</button>` : '<span class="d">HTML element or library component</span>'}
      ${sel && sel.native ? `<button class="chip" data-go="native" title="The element src/native really draws"><b>DOM</b> &lt;${esc(sel.native.tag)}&gt; ${esc(sel.native.file.split('/').pop())}:${sel.native.line}</button>` : ''}
    </div>
    ${clickSection(e)}
    ${lineageHtml(e)}
    ${doc.text ? `<p class="doc">${esc(doc.text)}</p>` : ''}
    <h4>Props it gets (live)</h4>
    <div class="props">${rows || '<span class="d">none</span>'}</div>
    ${editedAny ? `<div class="note">Edited live only: the next re-render of its parent puts the code's value back. To keep a change, edit the line next to the prop.</div>` : ''}
    ${stylingSection(e)}
    ${kids.length ? `<h4>What it renders</h4><div class="tree">${kids.map(c => `<button data-e="${c.id}" class="${c.visible ? '' : 'dim'}" title="${esc(c.file)}:${c.line}">&lt;${esc(c.name)}&gt;<small>${esc(c.file.split('/').pop())}:${c.line}</small></button>`).join('')}</div>` : ''}
    ${styleRows.length ? `<h4>Styles on this line</h4><pre class="styl">${styleRows.join('\n')}</pre>` : ''}
    ${looks ? `<h4>On screen</h4><div class="d">${esc(looks)}</div>` : ''}
  </div>`;
}
// one entry of the file's StyleSheet.create({...}): its line and its body on one line, even when it
// spans several lines (segItem: {\n flex: 1, ... },)
function styleEntry(file, key) {
  const lines = (DATA.files[file] || '').split('\n');
  const from = lines.findIndex(l => /StyleSheet\.create\(/.test(l));
  if (from < 0) return null;
  const j = lines.findIndex((l, i) => i > from && new RegExp(`^\\s+${key}: `).test(l));
  if (j < 0) return null;
  let text = lines[j].trim().replace(/^\w+: /, ''), depth = 0;
  for (const ch of text) depth += ch === '{' ? 1 : ch === '}' ? -1 : 0;
  for (let i = j + 1; depth > 0 && i < Math.min(lines.length, j + 40); i++) {
    const t = lines[i].trim();
    if (t.startsWith('//')) continue;
    text += ' ' + t;
    for (const ch of t) depth += ch === '{' ? 1 : ch === '}' ? -1 : 0;
  }
  return { line: j + 1, text: text.replace(/,\s*$/, '').replace(/\s+/g, ' ').replace(/\{ /g, '{ ').slice(0, 220) };
}
function renderer() {
  const hook = frame.contentWindow && frame.contentWindow.__REACT_DEVTOOLS_GLOBAL_HOOK__;
  return hook && [...hook.renderers.values()].find(r => r.overrideProps);
}
function openLine(file, line) {
  sel = Object.assign({}, sel || {}, { kind: (sel && sel.kind) || 'View', use: { file, line: Number(line), end: Number(line) }, built: sel && sel.built });
  which = 'use';
  showCode();
}
function applyProp(e, k, v) {
  const r = renderer();
  if (!r) { toast('Live editing needs the development build'); return; }
  r.overrideProps(e.fiber, [k], v);
  edits.set(`${e.id}|${k}`, v);
  toast(`${e.name}.${k} changed (live)`);
  setTimeout(() => { rescan(); focusId === e.id ? openComponent(e.id) : pickEntry(e.id); }, 180);
}
function wireInputs(e) {
  const box = $('below');
  box.querySelectorAll('[data-apply]').forEach(b => b.onclick = () => {
    const k = b.dataset.apply, ta = box.querySelector(`textarea[data-json="${CSS.escape(k)}"]`);
    let v;
    try { v = looseParse(ta.value); } catch (err) { toast('Could not read it: ' + err.message); return; }
    applyProp(e, k, v);
  });
  box.querySelectorAll('input[data-k]').forEach(inp => {
    const apply = () => {
      const k = inp.dataset.k, old = e.fiber.memoizedProps[k];
      const v = inp.type === 'checkbox' ? inp.checked : typeof old === 'number' ? Number(inp.value) : inp.value;
      if (v !== old) applyProp(e, k, v);
    };
    if (inp.type === 'checkbox') inp.onchange = apply;
    else { inp.onkeydown = ev => { if (ev.key === 'Enter') apply(); }; inp.onblur = apply; }
  });
}
function wireInspector(e) {
  const box = $('below');
  wireInputs(e);
  wireStyling(e);
  box.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => openComponent(b.dataset.focus));
  box.querySelectorAll('[data-sandbox]').forEach(b => b.onclick = () => setAppMode('components'));
  box.querySelectorAll('[data-exit]').forEach(b => b.onclick = () => { const id = focusId; focusId = null; draw(); pickEntry(e.id || id); });
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { which = b.dataset.go; showCode(); });
  box.querySelectorAll('.tree [data-e]').forEach(b => b.onclick = () => pickEntry(b.dataset.e));
  box.querySelectorAll('[data-file][data-line]').forEach(b => b.onclick = () => openLine(b.dataset.file, b.dataset.line));
}
function pickPart(n) {
  const p = screen.parts.find(x => x.n === n);
  const live = found.parts[n - 1] && found.parts[n - 1].entry;
  selKey = 'p:' + n;
  // Used here: the JSX in the screen file that holds the part, read from the live fibers when it is
  // on screen (exact), else the line the build found
  const use = live ? { file: live.file, line: live.line, end: live.end, styles: p.use.styles } : p.use;
  sel = { kind: p.kind, use, built: p.built, why: `<b>${esc(p.title)}</b>: ${esc(p.note)}`, crumbs: live ? crumbsOf(live) : '', native: nativeOf(found.parts[n - 1] && found.parts[n - 1].el) };
  if (!sel[which]) which = use && use.file ? 'use' : 'built';
  markSelected();
  showCode();
}
function markSelected() {
  requestAnimationFrame(drawBoxModel);
  document.querySelectorAll('.box, .card').forEach(el => el.classList.toggle('on',
    (el.dataset.n && selKey === 'p:' + el.dataset.n) || (el.dataset.e && selKey === 'e:' + el.dataset.e)));
  const pick = $('pick');
  const e = selKey.startsWith('e:') ? found.entries.get(selKey.slice(2)) : null;
  const boxed = e && $('boxes').querySelector(`.box[data-e="${e.id}"]`);
  pick.hidden = !(e && e.box && e.visible && !boxed && mode === 'inspect');
  if (!pick.hidden) {
    const [x1, y1, x2, y2] = e.box;
    Object.assign(pick.style, { left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
    pick.style.setProperty('--c', KINDS[kindOf(e.name)]);
  }
}

// ---------- the boxes over the phone, and the cards below it ----------
function draw() {
  document.querySelectorAll('#layer button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === layer)));
  document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
  const own = found.shown.filter(e => screenLevel(e.file));
  const comps = found.shown.filter(e => !isNative(e.file));
  const dom = found.shown.filter(e => isNative(e.file) && /^[a-z]/.test(e.name));
  $('layer').querySelector('[data-l="parts"]').textContent = `Key parts (${screen.parts.length})`;
  $('layer').querySelector('[data-l="screen"]').textContent = own.length ? `Screen JSX (${own.length})` : 'Screen JSX';
  $('layer').querySelector('[data-l="all"]').textContent = comps.length ? `All JSX (${comps.length})` : 'All JSX';
  $('layer').querySelector('[data-l="native"]').textContent = dom.length ? `Native DOM (${dom.length})` : 'Native DOM';
  const phone = $('phone');
  // what a click on the phone does right now, said in one line
  const sbOn = typeof sandbox !== 'undefined' && sandbox.on;
  $('modehint').innerHTML = sbOn ? 'Clicks <b>press</b> the component, as in the app. Its callbacks are logged on the right.'
    : mode === 'use' ? 'Clicks <b>press</b>: you are using the app. Inspect again to see code.'
    : 'Clicks <b>select</b> and show the code. To press buttons, choose <b>Use the app</b>.';
  phone.classList.toggle('elements', layer !== 'parts');
  phone.classList.toggle('use', mode === 'use');
  const pos = b => `left:${b[0]}px;top:${b[1]}px;width:${b[2] - b[0]}px;height:${b[3] - b[1]}px`;
  if (layer === 'parts' && !focusId) {
    $('boxes').innerHTML = screen.parts.map((p, i) => found.parts[i]
      ? `<button class="box" data-n="${p.n}" style="--c:${KINDS[p.kind]};${pos(found.parts[i].box)}" aria-label="${p.n}. ${esc(p.title)}"><span class="num">${p.n}</span></button>` : '').join('');
    const short = loc => `${loc.file.split('/').pop()}:${loc.line}`;
    $('below').innerHTML = `<div class="cards">${screen.parts.map((p, i) => {
      const live = found.parts[i] && found.parts[i].entry;
      const use = live ? { file: live.file, line: live.line } : p.use;
      return `
      <article class="card${found.parts[i] ? '' : ' off'}" data-n="${p.n}" style="--c:${KINDS[p.kind]}">
        <h3><span class="num">${p.n}</span><span class="t">${esc(p.title)}</span><span class="tag">${p.kind}</span></h3>
        <p>${esc(p.note)}</p>
        <div class="links">
          ${use && use.file ? `<button class="chip" data-go="use"><b>Used</b> ${short(use)}</button>` : ''}
          ${p.built ? `<button class="chip" data-go="built"><b>Built</b> ${short(p.built)}</button>` : ''}
        </div>
        ${p.testID ? `<div class="tid">testID="${esc(p.testID)}"</div>` : ''}
        ${found.parts[i] || mode === 'use' ? '' : `<div class="gone">Not in view: click this card to scroll to it. If it stays here, this role or this data does not show it.</div>`}
      </article>`; }).join('')}</div>`;
    $('boxes').querySelectorAll('.box').forEach(b => b.onclick = ev => { ev.stopPropagation(); pickPart(Number(b.dataset.n)); });
    document.querySelectorAll('.card').forEach(c => c.onclick = async ev => {
      const go = ev.target.closest('[data-go]');
      if (go) which = go.dataset.go;
      const n = Number(c.dataset.n), p = screen.parts[n - 1];
      pickPart(n);
      // a part below the fold: scroll the app to it, then measure again
      if (!found.parts[n - 1] && mode === 'inspect' && findFor(p.how === 'id' ? ['id', p.val] : p.how === 'pre' ? ['pre', p.val] : ['text', p.val])) {
        await sleep(250);
        rescan();
      }
    });
    $('legend').innerHTML = '';
    if (selKey.startsWith('p:')) pickPart(Number(selKey.slice(2)));
    else if (selKey.startsWith('e:') && found.entries.has(selKey.slice(2))) markSelected();
    else if (screen.parts.length) pickPart(1);
  } else if (focusId && found.entries.has(focusId)) {
    const e = found.entries.get(focusId), def = definitionOf(e.name, e.file);
    const range = def && (funcRange(def.file, def.line) || { end: def.end + 1 });
    const list = def ? partsInside(e, def, range).map(x => x.c).filter(c => c.visible && c.box).sort((a, b) => b.area - a.area) : [];
    $('boxes').innerHTML = (e.box ? `<div class="mask" style="${pos(e.box)}"></div>` : '') + list.map(c =>
      `<button class="box" data-e="${c.id}" style="--c:${KINDS[kindOf(c.name)]};${pos(c.box)}" aria-label="${esc(c.name)} at ${esc(c.file)}:${c.line}"></button>`).join('');
    $('boxes').querySelectorAll('.box').forEach(b => {
      const c = found.entries.get(b.dataset.e);
      const html = `<b>&lt;${esc(c.name)}&gt;</b> inside &lt;${esc(e.name)}&gt;<small>${esc(c.file.replace('src/', ''))}:${c.line}</small>`;
      b.onmouseenter = ev => showTip(ev, html);
      b.onmousemove = moveTip;
      b.onmouseleave = hideTip;
      b.onclick = ev => { ev.stopPropagation(); clickChain = chainAtEvent(ev); pickEntry(c.id); };
    });
    $('legend').innerHTML = `<span>Inside &lt;${esc(e.name)}&gt;: ${list.length} part${list.length === 1 ? '' : 's'}</span>`;
    markSelected();
  } else {
    const list = layer === 'screen' ? own : layer === 'native' ? dom : comps;
    $('boxes').innerHTML = list.map(e =>
      `<button class="box" data-e="${e.id}" style="--c:${KINDS[kindOf(e.name)]};${pos(e.box)}" aria-label="${esc(e.name)} at ${esc(e.file)}:${e.line}"></button>`).join('');
    $('boxes').querySelectorAll('.box').forEach(b => {
      const e = found.entries.get(b.dataset.e);
      const def = definitionOf(e.name, e.file);
      const html = `<b>&lt;${esc(e.name)}&gt;</b><small>${esc(e.file.replace('src/', ''))}:${e.line}${def ? ` · built in ${esc(def.file.replace('src/', ''))}:${def.line}` : ''}</small>`;
      b.onmouseenter = ev => showTip(ev, html);
      b.onmousemove = moveTip;
      b.onmouseleave = hideTip;
      b.onclick = ev => { ev.stopPropagation(); clickChain = chainAtEvent(ev); pickEntry(e.id); };
    });
    const counts = {};
    list.forEach(e => { const k = kindOf(e.name); counts[k] = (counts[k] || 0) + 1; });
    $('legend').innerHTML = Object.keys(KINDS).filter(k => counts[k]).map(k => `<span><i style="border-color:${KINDS[k]}"></i>${k} ${counts[k]}</span>`).join('');
    if (!selKey.startsWith('e:')) $('below').innerHTML = `<div class="elinfo">${layer === 'screen'
      ? 'Every JSX element written in this screen\'s own files (<code>src/screens/</code>, <code>App.js</code>).'
      : layer === 'native' ? 'The HTML elements <code>src/native</code> really draws: what View, Text, Pressable and the rest turn into.'
      : 'Every JSX element on the screen, including the ones each component draws inside itself.'}
      Hover a box to see the component and its line; click it (or anywhere on the phone) to open the line on the left.</div>`;
    markSelected();
  }
  if (tab === 'find' && findQuery) renderFind();
  document.body.dataset.ready = `${screen.key}:${found.parts.filter(Boolean).length}/${screen.parts.length}:${found.shown.length}`;
  document.body.dataset.missing = screen.parts.filter((p, i) => !found.parts[i]).map(p => p.how + ':' + p.val).join(' ');
}
document.querySelectorAll('#layer button').forEach(b => b.onclick = () => { focusId = null; layer = b.dataset.l; store.set('guide-layer2', layer); hideTip(); draw(); });
document.querySelectorAll('#mode button').forEach(b => b.onclick = () => {
  mode = b.dataset.m;
  hideTip();
  if (mode === 'inspect') rescan(); else draw();
});
$('reload').onclick = () => showScreen(screen.key);
layer = store.get('guide-layer2', 'parts');

// a click anywhere on the phone (not on a box): the JSX element under the pointer
const toApp = ev => { const r = $('phone').getBoundingClientRect(), s = r.width / W; return [(ev.clientX - r.left) / s, (ev.clientY - r.top) / s]; };
$('boxes').addEventListener('click', ev => {
  if (ev.target.closest('.box')) return;
  const [x, y] = toApp(ev);
  if (focusId) {
    const e = found.entries.get(focusId), def = e && definitionOf(e.name, e.file);
    const hit = doc().elementFromPoint(x, y);
    const id = hit && def && chainOf(hit).find(i => { const c = found.entries.get(i); return c.file === def.file && c.id !== focusId; });
    clickChain = hit ? chainOf(hit) : null;
    if (id && partsInside(e, def, funcRange(def.file, def.line) || { end: def.end + 1 }).some(p => p.c.id === id)) pickEntry(id);
    return;
  }
  clickChain = chainAtEvent(ev);
  const id = entryAt(x, y, layer);
  if (id) pickEntry(id);
});
// the wheel over the boxes scrolls the app underneath, then the boxes are measured again
let wheelTimer = 0;
$('boxes').addEventListener('wheel', ev => {
  ev.preventDefault();
  const [x, y] = toApp(ev);
  let el = doc().elementFromPoint(x, y);
  while (el && !(el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
  if (el) el.scrollTop += ev.deltaY;
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(rescan, 160);
}, { passive: false });

// ---------- how an element is styled: the style array's layers, the winner of each property, the box ----------
// React Native applies a style array left to right (later entries win; false / null entries are skipped).
// The source side comes from the JSX (`style={[styles.a, on && styles.b, { color }]}`), the live side from
// the prop React holds now; the two are walked together so each live layer gets its source and its line.

// the text of the {...} after `style=` in the element's opening tag, with the line it starts on
function styleSource(e) {
  const lines = (DATA.files[e.file] || '').split('\n');
  const text = lines.slice(e.line - 1, e.end).join('\n');
  const at = text.search(/\bstyle=\{/);
  if (at < 0) return null;
  let i = text.indexOf('{', at), depth = 0, q = null;
  const start = i;
  for (; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) break;
  }
  return { expr: text.slice(start + 1, i).trim(), line: e.line + text.slice(0, start).split('\n').length - 1 };
}
// split at top-level commas (or another separator), outside brackets and strings
function splitTop(s, sep = ',') {
  const out = [];
  let depth = 0, q = null, cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { cur += ch; if (ch === '\\') { cur += s[++i]; } else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; cur += ch; continue; }
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (depth === 0 && s.startsWith(sep, i)) { out.push(cur.trim()); cur = ''; i += sep.length - 1; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const unwrapParens = s => { s = s.trim(); while (s.startsWith('(') && s.endsWith(')') && splitTop(s.slice(1, -1), ')(').length === 1) s = s.slice(1, -1).trim(); return s; };
// one source item -> { kind, text, cond?, then?, other?, items?, key? }
function parseStyle(src) {
  let s = unwrapParens(src);
  const arrow = s.match(/^\(?\s*\{?[^)=]*\}?\s*\)?\s*=>\s*([\s\S]*)$/);
  if (arrow && !s.startsWith('[') && !s.startsWith('{')) return { kind: 'fn', text: s, body: parseStyle(arrow[1]) };
  if (s.startsWith('[') && s.endsWith(']')) return { kind: 'array', text: s, items: splitTop(s.slice(1, -1)).map(parseStyle) };
  const and = splitTop(s, '&&');
  if (and.length > 1) return { kind: 'cond', text: s, cond: and.slice(0, -1).join(' && '), then: parseStyle(and[and.length - 1]) };
  const q = splitTop(s, '?');
  if (q.length === 2) { const [a, b] = splitTop(q[1], ':'); if (b !== undefined) return { kind: 'ternary', text: s, cond: q[0], then: parseStyle(a), other: parseStyle(b) }; }
  const sheet = s.match(/^styles\.(\w+)$/);
  if (sheet) return { kind: 'sheet', text: s, key: sheet[1] };
  if (s.startsWith('{')) return { kind: 'inline', text: s };
  return { kind: 'ref', text: s };
}
const keysOfSheet = (file, key) => { const st = styleEntry(file, key); return st ? [...st.text.matchAll(/(\w+)\s*:/g)].map(m => m[1]) : []; };
// does a live value look like this source item (for ternaries and uneven arrays)?
function looksLike(src, val, file) {
  if (!val || typeof val !== 'object') return false;
  const live = Object.keys(Array.isArray(val) ? flatStyle(val) || {} : val);
  if (src.kind === 'sheet') { const k = keysOfSheet(file, src.key); return k.length && k.every(x => live.includes(x)); }
  if (src.kind === 'inline') { const k = [...src.text.matchAll(/(\w+)\s*:/g)].map(m => m[1]); return k.every(x => live.includes(x)); }
  return true;
}
// walk source and live together -> layers [{ label, kind, src, line, props, skipped, note }]
function styleLayers(e) {
  const props = (e.fiber && e.fiber.memoizedProps) || {};
  let live = props.style;
  const where = styleSource(e);
  if (live === undefined && !where) return null;
  const file = e.file;
  const lineOf = text => { const t = text.split('\n')[0].trim().slice(0, 30); const lines = DATA.files[file].split('\n');
    for (let j = (where ? where.line : e.line) - 1; j < Math.min(lines.length, e.end + 2); j++) if (lines[j].includes(t)) return j + 1; return where ? where.line : e.line; };
  const layers = [];
  const add = (src, val, note) => {
    if (val === false || val === null || val === undefined || val === '') { layers.push({ label: src.text, kind: src.kind, line: lineOf(src.text), skipped: true, note: note || 'false right now: skipped' }); return; }
    if (Array.isArray(val) && src.kind !== 'array') { const f = flatStyle(val) || {}; layers.push({ label: src.text, kind: src.kind, line: lineOf(src.text), props: f, note }); return; }
    if (src.kind === 'sheet') { const st = styleEntry(file, src.key); layers.push({ label: `styles.${src.key}`, kind: 'sheet', line: st ? st.line : lineOf(src.text), props: val, note }); return; }
    layers.push({ label: src.text, kind: src.kind, line: lineOf(src.text), props: typeof val === 'object' ? (Array.isArray(val) ? flatStyle(val) || {} : val) : {}, note });
  };
  const walk = (src, val, note) => {
    if (!src) { if (val) layers.push({ label: 'style', kind: 'ref', line: e.line, props: flatStyle(val) || {}, note }); return; }
    if (src.kind === 'fn') {
      const out = typeof val === 'function' ? val({ pressed: false, hovered: false, focused: false }) : val;
      return walk(src.body, out, note || 'a function of the press state; shown not pressed');
    }
    if (src.kind === 'array') {
      const vals = Array.isArray(val) ? val : [val];
      if (vals.length === src.items.length) src.items.forEach((it, i) => walk(it, vals[i], note));
      else src.items.forEach((it, i) => walk(it, vals[i], note)); // best effort
      return;
    }
    if (src.kind === 'cond') {
      if (!val) return add(src, val, `${src.cond} is false right now: skipped`);
      return walk(src.then, val, `${src.cond} is true right now`);
    }
    if (src.kind === 'ternary') {
      const pick = looksLike(src.then, val, file) ? 'then' : 'other';
      return walk(src[pick], val, `${src.cond} is ${pick === 'then' ? 'true' : 'false'} right now`);
    }
    if (src.kind === 'ref' && /^\w+$/.test(src.text)) {
      // a variable or a prop of the component this JSX sits in (`style` from its parent)
      const fn = funcRange(file, e.line);
      const isProp = fn && DATA.files[file].split('\n')[fn.start - 1 + 0] !== undefined && new RegExp(`\\b${src.text}\\b`).test(DATA.files[file].split('\n').slice(fn.start - 1, fn.start + 12).join(' ').split(')')[0]);
      const owner = isProp ? [...found.entries.values()].find(o => o.name === fn.name && isAncestor(o, e)) : null;
      const ownerSrc = owner ? styleSourceOfProp(owner, src.text) : null;
      const layer = { label: src.text, kind: 'prop', line: lineOf(src.text), props: val ? (Array.isArray(val) ? flatStyle(val) || {} : typeof val === 'object' ? val : {}) : {},
        skipped: !val, note: isProp ? `the ${src.text} prop of <${fn.name}>${owner ? `, passed at ${owner.file.split('/').pop()}:${ownerSrc ? ownerSrc.line : owner.line}` : ''}${val ? '' : ' (not passed: nothing)'}` : `a variable in ${fn ? fn.name : 'this file'}` };
      if (owner) layer.from = { file: owner.file, line: ownerSrc ? ownerSrc.line : owner.line };
      layers.push(layer);
      return;
    }
    add(src, val, note);
  };
  walk(where ? parseStyle(where.expr) : null, live);
  return { layers, where };
}
function isAncestor(a, e) { for (let p = e.parent ? found.entries.get(e.parent) : null, n = 0; p && n < 60; p = p.parent ? found.entries.get(p.parent) : null, n++) if (p.id === a.id) return true; return false; }
function styleSourceOfProp(owner, prop) {
  const lines = (DATA.files[owner.file] || '').split('\n');
  for (let j = owner.line - 1; j < Math.min(lines.length, owner.end); j++) if (new RegExp(`\\b${prop}=`).test(lines[j])) return { line: j + 1 };
  return null;
}
// theme tokens: `colors.segmentOn` in the inline source -> its line in theme/index.js (light, dark)
function tokenLines(token) {
  const rel = 'src/theme/index.js', lines = (DATA.files[rel] || '').split('\n'), out = [];
  lines.forEach((l, i) => { if (new RegExp(`^\\s+${token}: `).test(l)) out.push(i + 1); });
  return out.slice(0, 2).map(l => ({ file: rel, line: l }));
}
const isColor = v => typeof v === 'string' && /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|[a-z]+$)/i.test(v) && !/^(auto|center|row|column|flex|absolute|relative|hidden|bold|normal|wrap|nowrap|stretch|baseline|space|none|solid|dashed)/i.test(v);
function stylingSection(e) {
  const r = styleLayers(e);
  if (!r) return '';
  const winner = {};
  r.layers.forEach((L, i) => { if (!L.skipped) Object.keys(L.props || {}).forEach(k => { winner[k] = i; }); });
  const tokens = {};
  r.layers.forEach(L => { if (L.kind === 'inline') for (const m of L.label.matchAll(/(\w+)\s*:\s*colors\.(\w+)/g)) tokens[m[1]] = m[2]; });
  const patch = stylePatches.get(e.id) || {};
  const layerRows = r.layers.map((L, i) => {
    const kv = Object.entries(L.props || {}).map(([k, v]) => `<span class="${winner[k] === i ? '' : 'over'}" title="${winner[k] === i ? 'applied' : 'overridden by a later layer'}">${esc(k)}: ${esc(typeof v === 'object' ? JSON.stringify(v) : String(v))}</span>`).join(', ');
    return `<div class="layer${L.skipped ? ' skip' : ''}"><div class="lh"><span class="n">${i + 1}</span><code>${esc(L.label.length > 70 ? L.label.slice(0, 70) + '…' : L.label)}</code>
      <button class="at" data-file="${esc(e.file)}" data-line="${L.line}">line ${L.line}</button>${L.from ? ` <button class="at" data-file="${esc(L.from.file)}" data-line="${L.from.line}">from ${esc(L.from.file.split('/').pop())}:${L.from.line}</button>` : ''}</div>
      ${L.note ? `<div class="d">${esc(L.note)}</div>` : ''}${kv ? `<div class="kv">${kv}</div>` : ''}</div>`;
  }).join('');
  const final = Object.keys(winner).sort().map(k => {
    const L = r.layers[winner[k]], v = L.props[k];
    const shown = patch[k] !== undefined ? patch[k] : v;
    const tok = tokens[k] && L.kind === 'inline' ? tokens[k] : null;
    const tl = tok ? tokenLines(tok) : [];
    const editable = typeof v === 'string' || typeof v === 'number';
    return `<span class="k">${esc(k)}</span><span class="v${patch[k] !== undefined ? ' edited' : ''}">
      ${isColor(shown) ? `<i class="sw" style="background:${esc(String(shown))}"></i>` : ''}${editable ? `<input type="text" data-sk="${esc(k)}" data-num="${typeof v === 'number'}" value="${esc(String(shown))}">` : esc(JSON.stringify(shown))}
      <span class="d">from ${winner[k] + 1}. ${esc(L.kind === 'sheet' ? L.label : L.kind === 'prop' ? 'the ' + L.label + ' prop' : L.kind === 'inline' ? 'inline' : L.label.slice(0, 30))}${tok ? `: <code>colors.${esc(tok)}</code> ${tl.map((t, j) => `<button class="at" data-file="${t.file}" data-line="${t.line}">${j ? 'dark' : 'light'} theme:${t.line}</button>`).join(' ')}` : ''}</span></span>`;
  }).join('');
  return `<h4>How it is styled</h4>
    <div class="d">The <code>style</code> array is applied left to right: a later layer wins. Struck-through values are overridden.</div>
    <div class="layers">${layerRows || '<span class="d">no style</span>'}</div>
    ${final ? `<h4>Final style (change a value to try it)</h4><div class="props">${final}</div>` : ''}
    ${Object.keys(patch).length ? `<div class="note">Style changed live only. To keep it, edit the layer the value comes from (its line above), or the theme colour.</div>` : ''}
    <label class="d"><input type="checkbox" id="boxToggle" ${showBox ? 'checked' : ''}> show margin / padding / flex on the phone</label>`;
}
// live style edits: one patch object per element, put after its own style
const stylePatches = new Map();
const baseStyles = new Map();
function applyStyle(e, k, v) {
  const r = renderer();
  if (!r) { toast('Live editing needs the development build'); return; }
  if (!baseStyles.has(e.id)) baseStyles.set(e.id, e.fiber.memoizedProps.style);
  const patch = { ...(stylePatches.get(e.id) || {}), [k]: v };
  stylePatches.set(e.id, patch);
  const base = baseStyles.get(e.id);
  const next = typeof base === 'function' ? state => [base(state), patch] : [base, patch];
  r.overrideProps(e.fiber, ['style'], next);
  toast(`${k}: ${JSON.stringify(v)} (live)`);
  setTimeout(() => { rescan(); pickEntry(e.id); }, 180);
}
function wireStyling(e) {
  const box = $('below');
  box.querySelectorAll('input[data-sk]').forEach(inp => {
    const apply = () => {
      const k = inp.dataset.sk, raw = inp.value.trim();
      const v = inp.dataset.num === 'true' && raw !== '' && !isNaN(Number(raw)) ? Number(raw) : raw;
      const cur = (stylePatches.get(e.id) || {})[k];
      const live = flatStyle(e.fiber.memoizedProps.style) || {};
      if (v === (cur !== undefined ? cur : live[k])) return;
      applyStyle(e, k, v);
    };
    inp.onkeydown = ev => { if (ev.key === 'Enter') apply(); };
    inp.onblur = apply;
  });
  const t = $('boxToggle');
  if (t) t.onchange = () => { showBox = t.checked; store.set('guide-box', showBox ? '1' : '0'); drawBoxModel(); };
}

// the box model of the picked element on the phone: margin (orange), padding (green), content (blue),
// and for a flex container its direction and its children
let showBox = store.get('guide-box', '1') === '1';
function drawBoxModel() {
  const layer = $('boxmodel');
  layer.innerHTML = '';
  const e = selKey.startsWith('e:') ? found.entries.get(selKey.slice(2)) : null;
  if (!showBox || !e || !e.els.length || mode !== 'inspect') return;
  const el = e.els[0], cs = frame.contentWindow.getComputedStyle(el), r = rectOf(el);
  const px = k => parseFloat(cs[k]) || 0;
  const m = [px('marginTop'), px('marginRight'), px('marginBottom'), px('marginLeft')];
  const b = [px('borderTopWidth'), px('borderRightWidth'), px('borderBottomWidth'), px('borderLeftWidth')];
  const p = [px('paddingTop'), px('paddingRight'), px('paddingBottom'), px('paddingLeft')];
  const box = (x, y, w, h, cls, bw, title) => `<div class="bm ${cls}" title="${title}" style="left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px;border-width:${bw.map(v => v + 'px').join(' ')}"></div>`;
  let html = '';
  if (m.some(Boolean)) html += box(r.left - m[3], r.top - m[0], r.width + m[1] + m[3], r.height + m[0] + m[2], 'margin', m, 'margin ' + m.join(' '));
  if (p.some(Boolean)) html += box(r.left + b[3], r.top + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2], 'padding', p, 'padding ' + p.join(' '));
  const cx = r.left + b[3] + p[3], cy = r.top + b[0] + p[0], cw = r.width - b[1] - b[3] - p[1] - p[3], ch = r.height - b[0] - b[2] - p[0] - p[2];
  html += `<div class="bm content" style="left:${cx}px;top:${cy}px;width:${Math.max(0, cw)}px;height:${Math.max(0, ch)}px"></div>`;
  const label = [`${Math.round(r.width)}×${Math.round(r.height)}`, p.some(Boolean) ? `padding ${p.join(' ')}` : '', m.some(Boolean) ? `margin ${m.join(' ')}` : ''].filter(Boolean).join(' · ');
  if (cs.display.includes('flex')) {
    const row = cs.flexDirection.startsWith('row');
    [...el.children].forEach(c => { const q = rectOf(c); if (q.width && q.height) html += `<div class="bm kid" style="left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px"></div>`; });
    html += `<div class="bm tag" style="left:${cx}px;top:${Math.max(0, r.top - 18)}px">${row ? '→ row' : '↓ column'}${cs.justifyContent !== 'normal' && cs.justifyContent !== 'flex-start' ? ' · justify ' + cs.justifyContent : ''}${cs.alignItems !== 'normal' && cs.alignItems !== 'stretch' ? ' · align ' + cs.alignItems : ''}${cs.gap && cs.gap !== 'normal' && cs.gap !== '0px' ? ' · gap ' + cs.gap : ''}</div>`;
  }
  html += `<div class="bm tag" style="left:${r.left}px;top:${Math.min(H - 16, r.bottom + 2)}px">${esc(label)}</div>`;
  layer.innerHTML = html;
}

// ---------- one component on its own: its parts, where each prop goes, its state, every place it is used ----------
let focusId = null;
// every JSX element under the last click, innermost first (so a graph inside a card can be reached)
let clickChain = null;
const chainAtEvent = ev => { const [x, y] = toApp(ev); const hit = doc().elementFromPoint(x, y); return hit ? chainOf(hit) : null; };
function clickSection(e) {
  if (!clickChain || !clickChain.includes(e.id)) return '';
  const list = clickChain.map(id => found.entries.get(id)).filter(Boolean);
  const upTo = list.findIndex(c => screenLevel(c.file) && c.id !== list[0].id);
  const shown = list.slice(0, Math.max(upTo + 1, list.indexOf(e) + 1, 2));
  if (shown.length < 2) return '';
  return `<h4>Under your click (innermost first)</h4><div class="tree tree-v">${shown.map(c => {
    const def = definitionOf(c.name, c.file);
    return `<button data-e="${c.id}" class="${c.id === e.id ? 'on' : ''}${def ? ' comp' : ''}" title="${esc(c.file)}:${c.line}">&lt;${esc(c.name)}&gt;<small>${esc(c.file.split('/').pop())}:${c.line}${def ? ' · built in ' + esc(def.file.split('/').pop()) : ''}</small></button>`;
  }).join('')}</div>`;
}
const HOOK_KIND = { useState: 'state', useReducer: 'state', useRef: 'ref', useMemo: 'memo', useCallback: 'memo', useEffect: 'effect',
  useLayoutEffect: 'effect', useInsertionEffect: 'effect', useContext: null, useTheme: null };
// the hooks React keeps for this component (fiber.memoizedState is a linked list, in call order)
function hooksOf(fiber) {
  let f = fiber;
  if (f && f.tag === 14) f = f.child; // React.memo wraps the real component
  if (!f || ![0, 11, 15].includes(f.tag)) return [];
  const out = [];
  for (let h = f.memoizedState, n = 0; h && n < 40; h = h.next, n++) {
    const ms = h.memoizedState;
    let kind = 'other', val = ms;
    if (h.queue && typeof h.queue.dispatch === 'function') kind = 'state';
    else if (ms && typeof ms === 'object' && !Array.isArray(ms) && 'create' in ms) { kind = 'effect'; val = ms.deps; }
    else if (Array.isArray(ms) && ms.length === 2 && (ms[1] === null || Array.isArray(ms[1]))) { kind = 'memo'; val = ms[0]; }
    else if (ms && typeof ms === 'object' && !Array.isArray(ms) && Object.keys(ms).length === 1 && 'current' in ms) { kind = 'ref'; val = ms.current; }
    out.push({ kind, val });
  }
  return out;
}
// the hook calls written in the component's body, in order: labels for hooksOf when they line up
function hookCalls(def, range) {
  const lines = (DATA.files[def.file] || '').split('\n'), calls = [];
  for (let j = def.line - 1; j < range.end - 1; j++)
    for (const m of lines[j].matchAll(/\b(use[A-Z]\w*)\s*\(/g)) calls.push({ name: m[1], line: j + 1, text: lines[j].trim() });
  if (calls.some(c => !(c.name in HOOK_KIND))) return null; // a custom hook: its own hooks would shift the order
  return calls.filter(c => HOOK_KIND[c.name]);
}
// the names in the signature: ({ options, value, onChange, size = 13, style, testID })
function paramsOf(def) {
  const lines = (DATA.files[def.file] || '').split('\n').slice(def.line - 1, def.end).join(' ');
  const m = lines.match(/\(\s*\{([^}]*)\}/);
  return m ? m[1].split(',').map(x => x.trim().replace(/^\.\.\./, '').split(/\s*[=:]/)[0].trim()).filter(Boolean) : [];
}
// the JSX written inside the definition, drawn by this one instance
function partsInside(e, def, range) {
  const inside = [];
  for (const c of found.entries.values()) {
    if (c.file !== def.file || c.line < def.line || c.line >= range.end) continue;
    let depth = 0, p = c;
    while (p && p.id !== e.id && depth < 30) { p = p.parent ? found.entries.get(p.parent) : null; depth++; }
    if (p && p.id === e.id) inside.push({ c, depth });
  }
  return inside;
}
function openComponent(id) {
  const e = found.entries.get(id);
  if (!e) return;
  const def = definitionOf(e.name, e.file);
  if (!def) { pickEntry(id); return; }
  focusId = id;
  selKey = 'e:' + id;
  const range = funcRange(def.file, def.line) || { end: def.end + 1 };
  let end = range.end - 1;
  const dl = DATA.files[def.file].split('\n');
  while (end > def.line && !dl[end - 1].trim()) end--;
  sel = { kind: kindOf(e.name), use: { file: e.file, line: e.line, end: e.end }, built: { file: def.file, line: def.line, end },
    why: `<b>&lt;${esc(e.name)}&gt;</b>: the whole component. The boxes on the phone are the parts it draws.`, crumbs: crumbsOf(e) };
  which = 'built';
  setTab('inspect', true);
  draw();
  $('below').innerHTML = componentView(e, def, range);
  wireComponent(e, def);
  showCode();
}
function componentView(e, def, range) {
  const props = (e.fiber && e.fiber.memoizedProps) || {};
  const doc = docOf(def);
  const params = [...new Set([...paramsOf(def), ...Object.keys(props).filter(k => !SKIP_PROPS.has(k))])];
  const body = (DATA.files[def.file] || '').split('\n');
  const flows = params.map(k => {
    const re = new RegExp(`\\b${k}\\b`), lines = [];
    for (let j = def.end; j < range.end - 1 && lines.length < 6; j++) if (re.test(body[j]) && !/^\s*\/\//.test(body[j])) lines.push(j + 1);
    const v = props[k];
    return `<span class="k">${esc(k)}</span><span class="v">${v === undefined ? '<span class="d">not passed (the default applies)</span>' : propInput(k, v)}
      ${doc.props[k] ? `<span class="d">${esc(doc.props[k])}</span>` : ''}
      ${usageLine(e.name, k)}
      <span class="d">${lines.length ? 'used inside at ' + lines.map(l => `<button class="at" data-file="${esc(def.file)}" data-line="${l}">${l}</button>`).join(' ') : 'not read in the body'}</span></span>`;
  }).join('');
  const hooks = hooksOf(e.fiber), calls = hookCalls(def, range);
  const labelled = calls && calls.length === hooks.length;
  const hookRows = hooks.map((h, i) => `<span class="k">${h.kind}</span><span class="v">${esc(h.kind === 'effect' ? 'runs when ' + showValue(h.val) + ' change' : showValue(h.val))}
      ${labelled ? `<span class="d"><button class="at" data-file="${esc(def.file)}" data-line="${calls[i].line}">${esc(calls[i].text.slice(0, 70))}</button></span>` : ''}</span>`).join('');
  const controlled = !hooks.some(h => h.kind === 'state') && 'value' in props && Object.keys(props).some(k => /^on[A-Z]/.test(k));
  const inner = partsInside(e, def, range);
  const groups = new Map();
  inner.forEach(({ c, depth }) => { const k = c.line; const g = groups.get(k) || { c, depth, n: 0 }; g.n++; groups.set(k, g); });
  const tree = [...groups.values()].sort((a, b) => a.c.line - b.c.line).map(({ c, depth, n }) =>
    `<button data-e="${c.id}" style="margin-left:${(depth - 1) * 14}px" title="${esc(def.file)}:${c.line}">&lt;${esc(c.name)}&gt;${n > 1 ? ` ×${n}` : ''}<small>line ${c.line}</small></button>`).join('');

  return `<div class="insp">
    <div class="banner">Showing <b>&lt;${esc(e.name)}&gt;</b> on its own <button class="tool" data-exit>Whole screen</button></div>
    <h3>&lt;${esc(e.name)}&gt; <span class="tag" style="--c:${KINDS[kindOf(e.name)]}">${kindOf(e.name)}</span></h3>
    <div class="links">
      <button class="chip" data-go="built"><b>Built</b> ${esc(def.file.split('/').pop())}:${def.line}-${range.end - 1}</button>
      <button class="chip" data-go="use"><b>This one used</b> ${esc(e.file.split('/').pop())}:${e.line}</button>
    </div>
    ${doc.text ? `<p class="doc">${esc(doc.text)}</p>` : ''}
    <h4>Props: what this one gets, and where each goes inside</h4>
    <div class="props">${flows || '<span class="d">none</span>'}</div>
    <h4>Its own state (hooks, live)</h4>
    ${hooks.length ? `<div class="props">${hookRows}</div>${labelled ? '' : '<div class="d">The order follows the hook calls in the body.</div>'}`
      : `<div class="d">None: it keeps no state of its own${controlled ? `. It is <b>controlled</b>: the parent holds <code>value</code> and changes it through ${Object.keys(props).filter(k => /^on[A-Z]/.test(k)).map(k => `<code>${esc(k)}</code>`).join(', ')}; this component only draws it` : ''}.</div>`}
    <h4>What it draws (${inner.length} on screen)</h4>
    <div class="tree tree-v">${tree || '<span class="d">nothing visible</span>'}</div>
    <h4>Callers: who writes &lt;${esc(e.name)}&gt; and what each passes (${callersOf(e.name).length})</h4>
    <div class="callers">${callersHtml(e.name, e)}</div>
    <div class="d">Try it: in <b>Props</b> on a part, or here by clicking a box, change a value and the phone redraws. Click any line number to see it.</div>
  </div>`;
}
function wireComponent(e, def) {
  const box = $('below');
  wireInputs(e);
  wireCallers(box);
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { which = b.dataset.go; showCode(); });
  box.querySelectorAll('[data-exit]').forEach(b => b.onclick = () => { focusId = null; draw(); pickEntry(e.id); });
  box.querySelectorAll('.tree [data-e]').forEach(b => b.onclick = () => pickEntry(b.dataset.e));
  box.querySelectorAll('[data-file][data-line]').forEach(b => b.onclick = () => {
    sel = Object.assign({}, sel, { use: { file: b.dataset.file, line: Number(b.dataset.line), end: Number(b.dataset.line) } });
    which = 'use';
    showCode();
  });
}

// ---------- side panels: Inspect (cards / the picked element), Data (log), Find (concepts) ----------
let tab = 'inspect';
function setTab(t, quiet) {
  tab = t;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === t)));
  $('below').hidden = t !== 'inspect';
  $('datapanel').hidden = t !== 'data';
  $('findpanel').hidden = t !== 'find';
  if (t !== 'find') $('hitboxes').innerHTML = '';
  if (!quiet && t === 'data') renderLog();
  if (!quiet && t === 'find') renderFind();
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.p));

// Data: every request the screen made (with the stand-in server's answer) and every redux action
let logTimer = 0;
function onLog() { if (tab === 'data') { clearTimeout(logTimer); logTimer = setTimeout(renderLog, 120); } }
const pretty = v => { let t; try { t = JSON.stringify(v, (k, x) => (typeof x === 'function' ? `ƒ ${x.name || ''}` : x && x.$$typeof ? '<element>' : x), 2) || ''; } catch (e) { t = String(v); } return t.length > 6000 ? t.slice(0, 6000) + '\n…' : t; };
function pathLine(path) { const l = lineIn('src/api/client.js', new RegExp(`'${path.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}'`)); return l ? ['src/api/client.js', l] : null; }
function reducerLine(type) {
  const name = type.split('/').pop();
  const l = lineIn('src/store/index.js', new RegExp(`^\\s+${name}(\\(state|: \\{)`));
  return l ? ['src/store/index.js', l] : null;
}
function renderLog() {
  if (typeof dataView !== 'undefined' && dataView === 'flow') { try { return renderFlow(); } catch (e) { console.error(e); } }
  const w = frame.contentWindow;
  // the same function called again with the same input (each redraw) is one row with ×N
  const list = [];
  for (const x of ((w && w.__GUIDE_LOG__) || []).slice(-400).reverse()) {
    const prev = list[list.length - 1];
    if (prev && x.kind === 'fn' && prev.kind === 'fn' && prev.name === x.name && prev.file === x.file && prev.key === (x.key = (() => { try { return JSON.stringify(x.rec && x.rec.args); } catch (e) { return Math.random(); } })())) { prev.times = (prev.times || 1) + 1; continue; }
    if (x.kind === 'fn' && x.key === undefined) { try { x.key = JSON.stringify(x.rec && x.rec.args); } catch (e) { x.key = Math.random(); } }
    list.push({ ...x });
    if (list.length >= 150) break;
  }
  const t0 = list.length ? list[list.length - 1].t : 0;
  const short = v => { try { const j = JSON.stringify(v, (k, x) => (typeof x === 'function' ? 'ƒ' : x && x.$$typeof ? '<element>' : x)); return j && j.length > 70 ? j.slice(0, 68) + '…' : j; } catch (e) { return '…'; } };
  const rows = list.map(x => { try {
    const ms = `+${((x.t - t0) / 1000).toFixed(1)}s`;
    if (x.kind === 'fn') {
      // a call of one of the app's functions (logic, store): what went in, what came out
      const r = x.rec || {};
      const def = lineIn(x.file, new RegExp(`^export (async )?(function\\*? ${x.name}\\b|const ${x.name}\\b)`));
      return `<details><summary><span class="k fn${r.error ? ' bad' : ''}">fn</span><code>${esc(x.file.split('/').pop().replace('.js', ''))}.${esc(x.name)}(${esc((r.args || []).map(short).join(', ').slice(0, 80))})</code><small>${x.times ? `×${x.times} ` : ''}${ms}</small></summary>
        ${def ? `<button class="src" data-file="${x.file}" data-line="${def}">${esc(x.name)} in ${esc(x.file.replace('src/', ''))}:${def}</button>` : ''}
        <pre>${esc(pretty({ args: r.args, ...(r.error ? { error: r.error } : { result: r.pending ? '(waiting for the promise)' : r.result }) }))}</pre></details>`;
    }
    if (x.kind === 'api') {
      const bad = typeof x.status === 'number' && x.status !== 200;
      const src = pathLine(x.path);
      return `<details><summary><span class="k api${bad ? ' bad' : ''}">${esc(x.method)} ${esc(String(x.status))}</span><code>${esc(x.path)}</code><small>${ms}</small></summary>
        ${src ? `<button class="src" data-file="${src[0]}" data-line="${src[1]}">PATHS entry in client.js:${src[1]}</button>` : ''}
        <pre>${esc(pretty({ query: x.query, body: x.body, ...(x.error ? { error: x.error } : { answer: x.data }) }))}</pre></details>`;
    }
    if (x.kind === 'nav') {
      const at_ = lineIn('src/native/navigation.js', /^export function NavigationContainer/);
      return `<details><summary><span class="k act">url</span><code>${esc(x.url)}</code><small>${ms}</small></summary>
        <button class="src" data-file="src/native/navigation.js" data-line="${at_}">history.${esc(x.how)} in navigation.js</button></details>`;
    }
    if (x.kind === 'platform') {
      const linking = x.what.startsWith('Linking');
      const file = linking ? 'src/native/apis.js' : 'src/native/async-storage.js';
      const at_ = lineIn(file, linking ? /^export const Linking/ : /^const AsyncStorage/);
      return `<details><summary><span class="k act">web</span><code>${esc(x.what)}(${esc(String(x.detail))})</code><small>${ms}</small></summary>
        <button class="src" data-file="${file}" data-line="${at_}">${esc(file.replace('src/', ''))}:${at_}</button>${x.value != null ? `<pre>${esc(String(x.value).slice(0, 1500))}</pre>` : ''}</details>`;
    }
    const src = reducerLine(x.type);
    return `<details><summary><span class="k act">action</span><code>${esc(x.type)}</code><small>${ms}</small></summary>
      ${src ? `<button class="src" data-file="${src[0]}" data-line="${src[1]}">reducer in store/index.js:${src[1]}</button>` : ''}
      <pre>${esc(pretty(x.payload))}</pre></details>`;
  } catch (e) { return `<details><summary><span class="k bad">?</span><code>${esc(x.kind || 'entry')}</code></summary><pre>${esc(e.message)}</pre></details>`; } }).join('');
  $('datapanel').innerHTML = `<div class="bar"><div class="seg" id="dataView"><button data-v="flow">Flow</button><button data-v="log" aria-pressed="true">Raw log</button></div><button class="tool" id="logState">Current redux state</button><button class="tool" id="logClear">Clear</button>
      <span class="d">Newest first: requests (GET), redux actions, calls of the app's functions (fn), URL changes and web APIs (AsyncStorage, Linking). A tap in <b>Use the app</b> adds rows.</span></div>
    <div class="log">${rows || '<div class="elinfo">Nothing yet.</div>'}</div><pre class="styl" id="stateBox" hidden></pre>`;
  $('datapanel').querySelectorAll('[data-file]').forEach(b => b.onclick = ev => { ev.preventDefault(); openLine(b.dataset.file, b.dataset.line); });
  $('logClear').onclick = () => { if (w) w.__GUIDE_LOG__ = []; renderLog(); };
  $('datapanel').querySelectorAll('#dataView button').forEach(b => b.onclick = () => { dataView = b.dataset.v; renderLog(); });
  $('logState').onclick = () => {
    const st = w && w.__GUIDE_STORE__ ? w.__GUIDE_STORE__.getState() : null;
    const box = $('stateBox'); box.hidden = !box.hidden; box.textContent = pretty(st);
  };
}

// Find: a lecture concept (from docs/CONCEPTS.md) or any text -> every line that uses it, and the
// components on this screen that are built with it
const CONCEPTS = [
  ['React basics', [['useState', /\buseState\(/], ['.map with key', /\.map\(\s*\(?\w+/], ['class component', /extends (React\.)?Component/], ['useEffect', /\buseEffect\(/], ['setInterval', /setInterval\(/], ['testID', /testID=/], ['style array', /style=\{\[/], ['StyleSheet.create', /StyleSheet\.create/]]],
  ['Components & lists', [['Pressable', /<Pressable\b/, 'Pressable'], ['ScrollView', /<ScrollView\b|Animated\.ScrollView/, 'ScrollView'], ['FlatList', /<FlatList\b/, 'FlatList'], ['SectionList', /<SectionList\b/, 'SectionList'], ['RefreshControl', /RefreshControl/], ['keyExtractor', /keyExtractor/], ['Modal', /<Modal\b/, 'Modal']]],
  ['Navigation', [['NavigationContainer', /NavigationContainer/], ['stack navigator', /createNativeStackNavigator/], ['tabs', /createBottomTabNavigator|tabBarIcon/], ['navigate', /navigation\.navigate\(/], ['route.params', /route\.params/], ['goBack', /goBack/], ['useFocusEffect', /useFocusEffect/], ['auth gate', /restoring|if \(!token/]]],
  ['Hooks & forms', [['useMemo', /\buseMemo\(/], ['useCallback', /\buseCallback\(/], ['Context', /createContext|useContext\(/], ['useRef', /\buseRef\(/], ['useReducer', /\buseReducer\(/], ['custom hooks', /^export function use[A-Z]/], ['onChangeText', /onChangeText/]]],
  ['Redux Toolkit & async', [['createSlice', /createSlice\(/], ['configureStore', /configureStore\(/], ['useSelector', /useSelector\(/], ['useDispatch', /useDispatch\(/], ['dispatch', /\bdispatch\(/], ['store.subscribe', /store\.subscribe\(/], ['async function', /\basync (function\b|\()/], ['await', /\bawait\b/], ['try / catch', /\bcatch \(/], ['callApi', /\bcallApi\(/], ['AsyncStorage', /AsyncStorage\.(getItem|setItem|removeItem)/], ['Promise.all', /Promise\.all/]]],
  ['Animation', [['Animated.timing', /Animated\.timing/], ['Animated.spring', /Animated\.spring/], ['interpolate', /\.interpolate\(/], ['Reanimated', /useSharedValue|useAnimatedStyle|withSpring/], ['requestAnimationFrame', /requestAnimationFrame/]]],
  ['The web layer', [['useWide', /useWide\(/], ['matchMedia', /matchMedia\(/], ['createPortal', /createPortal/], ['useSyncExternalStore', /useSyncExternalStore\(/], ['history.pushState', /history\.(pushState|replaceState)/], ['localStorage', /localStorage/], ['ResizeObserver', /ResizeObserver/], ['data-testid', /data-testid/], ['useImperativeHandle', /useImperativeHandle\(/], ['fetch', /\bfetch\(/], ['FormData', /FormData\(/]]],
];
let findQuery = null; // [label, RegExp, jsxName?]
// the top-level function a line sits in ("export function Item(" above it), and its line range
const TOP = /^(?:export )?(?:default )?(?:function\*?\s+(\w+)|const (\w+)\s*=)/;
function funcRange(file, line) {
  const lines = (DATA.files[file] || '').split('\n');
  let start = -1, name = null;
  for (let j = line - 1; j >= 0; j--) { const m = lines[j].match(TOP); if (m) { start = j + 1; name = m[1] || m[2]; break; } }
  if (start < 0) return null;
  let end = lines.length;
  for (let j = start; j < lines.length; j++) if (TOP.test(lines[j]) || /^const styles/.test(lines[j])) { end = j; break; }
  return { name, start, end };
}
const enclosing = (file, line) => (funcRange(file, line) || {}).name || null;
function renderFind() {
  const groups = CONCEPTS.map(([g, items]) => `<div class="group">${esc(g)}</div><div class="chips">${items.map(([label], i) =>
    `<button data-g="${esc(g)}" data-i="${i}" class="${findQuery && findQuery[0] === label ? 'on' : ''}">${esc(label)}</button>`).join('')}</div>`).join('');
  let hitsHtml = '', onScreen = 0;
  $('hitboxes').innerHTML = '';
  if (findQuery) {
    const [label, re, jsx] = findQuery;
    const hits = [];
    for (const f of Object.keys(DATA.files).sort()) DATA.files[f].split('\n').forEach((l, i) => { if (re.test(l)) hits.push([f, i + 1, l.trim()]); });
    // on this screen: the elements of that kind (FlatList...), and the JSX each function holding a hit returns
    const ranges = hits.map(([f, l]) => ({ f, r: funcRange(f, l) })).filter(x => x.r);
    const visible = [...found.entries.values()].filter(e => e.visible);
    const inside = new Set(visible.filter(e => (jsx && e.name.split('.').pop() === jsx)
      || ranges.some(({ f, r }) => e.file === f && e.line >= r.start && e.line < r.end)).map(e => e.id));
    const boxes = visible.filter(e => inside.has(e.id) && !(e.parent && inside.has(e.parent))); // outermost only
    onScreen = boxes.length;
    $('hitboxes').innerHTML = boxes.map(e => { const [x1, y1, x2, y2] = e.box; return `<div class="box hit" style="--c:var(--k-chart);left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${y2 - y1}px"></div>`; }).join('');
    let lastF = '';
    hitsHtml = hits.slice(0, 300).map(([f, l, t]) => {
      const head = f !== lastF ? `<div class="f">${esc(f.replace('src/', ''))}</div>` : '';
      lastF = f;
      return head + `<button data-file="${esc(f)}" data-line="${l}" title="${esc(t)}"><b>${l}</b>${esc(t)}</button>`;
    }).join('');
    hitsHtml = `<div class="d"><b>${esc(label)}</b>: ${hits.length} line${hits.length === 1 ? '' : 's'}${hits.length > 300 ? ' (first 300)' : ''}; ${onScreen} component${onScreen === 1 ? '' : 's'} on this screen use it (dashed boxes).</div><div class="hits">${hitsHtml}</div>`;
  }
  $('findpanel').innerHTML = `<div class="find"><input id="findText" placeholder="Search the code (e.g. setSheet, colors.primary)" value="${findQuery && findQuery[3] ? esc(findQuery[0]) : ''}">${groups}</div>${hitsHtml}`;
  $('findpanel').querySelectorAll('.chips button').forEach(b => b.onclick = () => {
    const item = CONCEPTS.find(([g]) => g === b.dataset.g)[1][Number(b.dataset.i)];
    findQuery = findQuery && findQuery[0] === item[0] ? null : item;
    renderFind();
  });
  const input = $('findText');
  input.onkeydown = ev => {
    if (ev.key !== 'Enter') return;
    const q = input.value.trim();
    findQuery = q ? [q, new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), null, true] : null;
    renderFind();
    $('findText').focus();
  };
  $('findpanel').querySelectorAll('.hits [data-file]').forEach(b => b.onclick = () => {
    sel = { kind: 'View', use: { file: b.dataset.file, line: Number(b.dataset.line), end: Number(b.dataset.line) }, built: null,
      why: `<b>${esc(findQuery[0])}</b> on this line (inside <code>${esc(enclosing(b.dataset.file, Number(b.dataset.line)) || 'the module')}</code>).`, crumbs: '' };
    which = 'use';
    showCode();
  });
}
$('net').onchange = () => showScreen(screen.key);

function showScreen(key) {
  const spec = DATA.screens.find(s => s.key === key);
  const dev = spec.device || device;
  screen = { ...spec, parts: spec.parts.filter(p => !p.on || p.on === dev).map((p, i) => ({ ...p, n: i + 1 })) };
  applyDevice(dev);
  if (typeof sandbox !== 'undefined' && (sandbox.on || logic.on || native.on)) setAppMode('app');
  focusId = null;
  clickChain = null;
  sel = null;
  selKey = '';
  which = 'use';
  mode = 'inspect';
  document.querySelectorAll('nav.screens button').forEach(b => { const on = b.dataset.k === key; b.classList.toggle('on', on); if (on) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
  $('meta').innerHTML = `<b>${esc(screen.title)}</b><br>${esc(screen.route)}<br><code>${esc(screen.file)}</code>`;
  $('below').innerHTML = '';
  $('crumbs').hidden = true;
  setTab('inspect', true);
  draw();
  try { history.replaceState(null, '', '#' + key); } catch (e) {}
  open();
}

/*__SANDBOX__*/
/*__LOGIC__*/
/*__FLOW__*/
/*__NATIVE__*/
$('screens').innerHTML = DATA.screens.map(s => `<button data-k="${s.key}">${esc(s.title)}${s.device ? `<small>${s.device}</small>` : ''}</button>`).join('');
document.querySelectorAll('nav.screens button').forEach(b => b.onclick = () => showScreen(b.dataset.k));
const fromHash = () => { const k = (location.hash || '').slice(1).split('?')[0]; return DATA.screens.some(s => s.key === k) ? k : null; };
const askedDevice = new URLSearchParams((location.hash.split('?')[1]) || '').get('device');
if (DEVICES[askedDevice]) device = askedDevice;
showScreen(fromHash() || 'home');
window.addEventListener('hashchange', () => { const k = fromHash(); if (k && (!screen || screen.key !== k)) showScreen(k); });
