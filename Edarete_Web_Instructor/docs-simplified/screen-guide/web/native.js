// ---------- Native view: src/native, the web layer that stands in for React Native ----------
// One card per file (notes from native_spec.mjs): what it replaces, each export with its line, who
// imports it, and, for the ones that draw, the elements it put on the screen that is open.
const native = { on: false, open: 'src/native/components.js' };

// every src/ file outside src/native that imports `name` from a native module
function nativeUsers(file, name) {
  const base = file.split('/').pop().replace(/\.(js|css)$/, '');
  const word = new RegExp(`\\b${name.split(/[ .]/)[0]}\\b`);
  const out = [];
  for (const [f, text] of Object.entries(DATA.files)) {
    if (f.startsWith('src/native/')) continue;
    for (const m of text.matchAll(/import\s+([^;'"]*?)\s+from\s*'([^']*native[^']*)'/g)) {
      const from = m[2].split('/').pop();
      // 'src/native' (the index) hands on components.js, apis.js and animated.js
      const viaIndex = from === 'native' && ['components', 'apis', 'animated'].includes(base);
      if ((from === base || viaIndex) && word.test(m[1])) { out.push({ file: f, line: text.slice(0, m.index).split('\n').length }); break; }
    }
  }
  return out;
}
// the DOM nodes an export drew on the current screen: elements written between its line and the next
function drawnBy(file, item, items) {
  const next = Math.min(...items.map(i => i.line).filter(l => l > item.line), Infinity);
  let hits = [...found.entries.values()].filter(e => e.file === file && e.line >= item.line && e.line < next && /^[a-z]/.test(e.name));
  let els = hits.flatMap(e => e.els);
  // TextInput builds its element with createElement (no JSX to stamp): find it by its class
  if (item.name === 'TextInput' && doc()) els = [...doc().querySelectorAll('.rn-input')];
  // components that are made of other native ones (FlatList is a ScrollView): light up their uses
  if (!els.length) els = [...found.entries.values()].filter(e => e.name === item.name).flatMap(e => e.els);
  return els.filter(el => el.isConnected && shownEl(el));
}
function lightUp(els) {
  $('hitboxes').innerHTML = els.map(rectOf).filter(r => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W).map(r =>
    `<div class="box hit" style="--c:var(--k-chart);left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></div>`).join('');
}
// what the layer is doing at this moment, read from the app frame
function nativeNow(file) {
  const w = frame.contentWindow;
  if (!w) return '';
  if (file === 'src/native/navigation.js') {
    const nav = w.__GUIDE_NAV__ || {};
    const tree = (n, depth = 0) => !n ? '' : n.routes.map((r, i) => `${'  '.repeat(depth)}${i === n.index ? '▸' : ' '} ${r.name}${r.params ? ' ' + JSON.stringify(r.params) : ''}\n${tree(r.state, depth + 1)}`).join('');
    return `<h4>Right now</h4><div class="d">URL <code>${esc(nav.url || '/')}</code> · useWide() is <code>${w.matchMedia('(min-width: 900px)').matches}</code> · ▸ marks the focused route at each level</div><pre class="styl">${esc(tree(nav.state) || 'no navigation yet')}</pre>`;
  }
  if (file === 'src/native/apis.js')
    return `<h4>Right now</h4><div class="d">Platform.OS <code>"web"</code> · useColorScheme() <code>"${w.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'}"</code> · Dimensions <code>${w.innerWidth} × ${w.innerHeight}</code></div>`;
  return '';
}
function renderNative() {
  const panel = $('nativepanel');
  panel.innerHTML = `<div class="elinfo"><b>src/native</b> is the web layer that lets the phone app's screens run in a browser: the same names and props, HTML underneath. Click a name to read it. In <b>App</b> view, <b>Native DOM</b> boxes the real elements, and <b>DOM (native)</b> opens the one behind whatever you picked.</div>`
    + DATA.native.map((f, fi) => `<details class="nfile" data-fi="${fi}" ${native.open === f.file ? 'open' : ''}>
      <summary><b>${esc(f.file.replace('src/native/', ''))}</b><small>replaces ${esc(f.replaces)}</small></summary>
      <p>${esc(f.how)}</p>${nativeNow(f.file)}
      ${f.items.map((it, ii) => {
        const users = f.file.endsWith('.css') || f.file.endsWith('index.js') ? [] : nativeUsers(f.file, it.name);
        const drawn = it.draws ? drawnBy(f.file, it, f.items) : [];
        return `<div class="nitem"><div class="nh"><button class="at" data-file="${f.file}" data-line="${it.line}"><b>${esc(it.name)}</b> :${it.line}</button>
          ${it.draws ? `<button class="tool" data-light="${fi}.${ii}" ${drawn.length ? '' : 'disabled'}>light up (${drawn.length})</button>` : ''}</div>
          <p>${esc(it.note)}</p>
          ${users.length ? `<div class="d">imported by ${users.slice(0, 6).map(u => `<button class="at" data-file="${u.file}" data-line="${u.line}">${esc(u.file.split('/').pop())}</button>`).join(' ')}${users.length > 6 ? ` and ${users.length - 6} more` : ''}</div>` : ''}
        </div>`; }).join('')}
    </details>`).join('');
  panel.querySelectorAll('[data-file]').forEach(b => b.onclick = () => {
    const line = Number(b.dataset.line), file = b.dataset.file;
    const range = /\.js$/.test(file) && funcRange(file, line);
    openLine(file, line);
    if (range) { sel.use.end = Math.max(line, range.end - 1); showCode(); }
  });
  panel.querySelectorAll('[data-light]').forEach(b => b.onclick = () => {
    const [fi, ii] = b.dataset.light.split('.').map(Number);
    const f = DATA.native[fi];
    lightUp(drawnBy(f.file, f.items[ii], f.items));
  });
  panel.querySelectorAll('details.nfile').forEach(d => d.addEventListener('toggle', () => { if (d.open) native.open = DATA.native[d.dataset.fi].file; }));
}
