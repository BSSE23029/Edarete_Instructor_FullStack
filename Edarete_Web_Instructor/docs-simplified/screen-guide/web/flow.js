// ---------- data flow: how the data on this screen got there, as a picture ----------
// Built from the running app, not guessed: the reply object a request returned is the very object the
// next function received, and that function's result is the very object a component got as a prop.
// Following those objects (by identity) links the boxes: server -> logic -> components on screen.
let flowCache = null;
// what reads data from a path: the code that uses PATHS.<key> (a hook such as useHome, or a screen)
function readerOf(path) {
  const key = (DATA.files['src/api/client.js'].match(new RegExp(`(\\w+): '${path.replace(/[/]/g, '\\/')}'`)) || [])[1];
  if (!key) return null;
  for (const f of Object.keys(DATA.files)) {
    const lines = DATA.files[f].split('\n');
    const j = lines.findIndex(l => l.includes(`PATHS.${key}`) && !/^\s*\/\//.test(l));
    if (j >= 0 && !f.startsWith('src/api/')) return { file: f, line: j + 1, name: enclosing(f, j + 1) || f.split('/').pop() };
  }
  return null;
}
// one line about a value: "courses: 3 · now: 14 Oct · coursesTaught: 3"
function summarize(v) {
  if (v === null || v === undefined) return String(v);
  if (typeof v !== 'object') return JSON.stringify(v).slice(0, 60);
  if (Array.isArray(v)) {
    const first = v.find(x => x && typeof x === 'object');
    return `${v.length} item${v.length === 1 ? '' : 's'}${first ? ` like { ${Object.keys(first).slice(0, 4).join(', ')}${Object.keys(first).length > 4 ? ', …' : ''} }` : v.length ? `: ${v.slice(0, 6).join(', ')}${v.length > 6 ? ', …' : ''}` : ''}`;
  }
  return Object.entries(v).slice(0, 5).map(([k, x]) => `${k}: ${Array.isArray(x) ? x.length : x && typeof x === 'object' ? '{…}' : typeof x === 'string' ? (x.length > 16 ? x.slice(0, 14) + '…' : x) : x}`).join(' · ') + (Object.keys(v).length > 5 ? ' · …' : '');
}
function buildFlow() {
  const w = frame.contentWindow;
  const log = (w && w.__GUIDE_LOG__) || [];
  const nodes = [];
  const owner = new Map(); // object -> the node that produced it
  const reg = (obj, node, depth = 0) => {
    if (!obj || typeof obj !== 'object' || depth > 3 || owner.has(obj)) return;
    owner.set(obj, node);
    if (Array.isArray(obj)) obj.slice(0, 300).forEach(x => reg(x, node, depth + 1));
    else for (const x of Object.values(obj)) reg(x, node, depth + 1);
  };
  const find = (v, depth = 0) => {
    if (!v || typeof v !== 'object' || depth > 2) return null;
    if (owner.has(v)) return owner.get(v);
    for (const x of (Array.isArray(v) ? v.slice(0, 60) : Object.values(v))) { const n = find(x, depth + 1); if (n != null) return n; }
    return null;
  };
  const merged = new Map(); // 'name|from' -> node index: the same function on the same input, once
  for (const x of log) {
    if (x.kind === 'api' && x.status === 200 && x.data && typeof x.data === 'object') {
      const id = nodes.length;
      nodes.push({ id, type: 'req', title: `${x.method} ${x.path}`, path: x.path, query: x.query, value: x.data, reader: readerOf(x.path), times: 1 });
      reg(x.data, id);
    } else if (x.kind === 'fn' && x.rec && !x.rec.error && !x.rec.pending) {
      const from = new Set();
      (x.rec.args || []).forEach(a => { const n = find(a); if (n != null) from.add(n); });
      if (!from.size) continue; // works on numbers or its own data: not part of a flow from the server
      const key = `${x.file}|${x.name}|${[...from].sort().join(',')}`;
      if (merged.has(key)) { const n = nodes[merged.get(key)]; n.times++; reg(x.rec.result, n.id); continue; }
      const id = nodes.length;
      nodes.push({ id, type: 'fn', title: `${x.name}()`, name: x.name, file: x.file, args: x.rec.args, value: x.rec.result, from: [...from], times: 1 });
      merged.set(key, id);
      reg(x.rec.result, id);
    }
  }
  // components on the screen whose props hold one of those objects (outermost per source only)
  const comps = [];
  for (const e of found.entries.values()) {
    const props = e.fiber && e.fiber.memoizedProps;
    if (!props || !e.visible) continue;
    const via = [];
    for (const [k, v] of Object.entries(props)) {
      if (k === 'children' || k === '__loc' || k === 'style') continue;
      const n = find(v);
      if (n != null) via.push({ k, n });
    }
    if (via.length) comps.push({ e, via });
  }
  const linked = new Set(comps.map(c => c.e.id));
  const top = comps.filter(c => { for (let p = c.e.parent ? found.entries.get(c.e.parent) : null; p; p = p.parent ? found.entries.get(p.parent) : null) if (linked.has(p.id) && comps.find(o => o.e.id === p.id).via.some(v => c.via.some(cv => cv.n === v.n))) return false; return true; });
  flowCache = { nodes, comps, top, owner, find };
  return flowCache;
}
const NODE_ICON = { req: '📡', fn: '🧮', comp: '🖼' };
function flowCard(n, extra = '') {
  const src = n.type === 'req' ? pathLine(n.path) : n.type === 'fn' ? [n.file, lineIn(n.file, new RegExp(`^export (async )?(function ${n.name}\\b|const ${n.name}\\b)`))] : null;
  return `<div class="fnode ${n.type}" data-node="${n.id}">
    <div class="fh"><span class="fi">${NODE_ICON[n.type]}</span><b>${esc(n.title)}</b>${n.times > 1 ? `<span class="d">×${n.times}</span>` : ''}
      ${src && src[1] ? `<button class="at" data-file="${esc(src[0])}" data-line="${src[1]}">${esc(src[0].replace('src/', ''))}:${src[1]}</button>` : ''}</div>
    <div class="fs">${esc(summarize(n.value))}</div>${extra}
    <details class="fd"><summary>see the data</summary><div class="tree">${tree(n.value)}</div></details>
  </div>`;
}
function renderFlow() {
  const box = $('datapanel');
  const f = buildFlow();
  const reqs = f.nodes.filter(n => n.type === 'req');
  // the outer function first: homeModel calls courseModel inside itself, so it finishes (and is recorded) last
  const fns = f.nodes.filter(n => n.type === 'fn').sort((a, b) => Math.min(...a.from) - Math.min(...b.from) || b.id - a.id);
  const api = lineIn('src/store/index.js', /^export async function callApi/);
  const sendAt = lineIn('src/api/client.js', /^export async function send/);
  const arrow = label => `<div class="farrow">↓${label ? ` <span>${label}</span>` : ''}</div>`;
  const reqHtml = reqs.map(n => flowCard(n, `<div class="fpath">→ ${n.reader ? `asked for by <button class="at" data-file="${esc(n.reader.file)}" data-line="${n.reader.line}">${esc(n.reader.name)}</button> → ` : ''}<button class="at" data-file="src/store/index.js" data-line="${api}">callApi</button> → <button class="at" data-file="src/api/client.js" data-line="${sendAt}">send</button> → the server, and the reply comes back the same way</div>`)).join('');
  const fnHtml = fns.map(n => flowCard(n, `<div class="ffrom">takes ${n.from.map(i => `<span class="chip">${NODE_ICON[f.nodes[i].type]} ${esc(f.nodes[i].title)}</span>`).join(' ')}</div>`)).join('');
  const compHtml = f.top.slice(0, 40).map(c => {
    const def = definitionOf(c.e.name, c.e.file);
    return `<div class="fnode comp" data-comp="${c.e.id}">
      <div class="fh"><span class="fi">🖼</span><b>&lt;${esc(c.e.name)}&gt;</b><button class="at" data-file="${esc(c.e.file)}" data-line="${c.e.line}">${esc(c.e.file.replace('src/', ''))}:${c.e.line}</button></div>
      <div class="ffrom">${c.via.map(v => `<code>${esc(v.k)}</code> ← <span class="chip">${NODE_ICON[f.nodes[v.n].type]} ${esc(f.nodes[v.n].title)}</span>`).join('<br>')}</div>
      ${def ? `<div class="d">built in ${esc(def.file.replace('src/', ''))}:${def.line}</div>` : ''}
    </div>`;
  }).join('');
  box.innerHTML = `<div class="bar"><div class="seg" id="dataView"><button data-v="flow" aria-pressed="true">Flow</button><button data-v="log">Raw log</button></div>
      <button class="tool" id="flowRefresh">↻ read again</button></div>
    <div class="d">How the data on this screen got there. Boxes are linked by the actual objects passed along, not by guessing. Hover a 🖼 box to light it up on the phone; click any box's file to open its code.</div>
    <div class="flow">
      <div class="lane"><div class="lanehead">Server: what the app asked for</div>${reqHtml || '<div class="d">No request on this screen yet.</div>'}</div>
      ${arrow('the reply goes to the code that asked')}
      <div class="lane"><div class="lanehead">Logic: functions that shaped it</div>${fnHtml || '<div class="d">Used as it came: no function reshaped it.</div>'}</div>
      ${arrow('the shaped data becomes props')}
      <div class="lane"><div class="lanehead">Screen: components that show it</div>${compHtml || '<div class="d">No component holds it directly (Inspect a box to follow it).</div>'}</div>
    </div>`;
  box.querySelectorAll('[data-file][data-line]').forEach(b => b.onclick = ev => { ev.stopPropagation(); openLine(b.dataset.file, b.dataset.line); });
  box.querySelectorAll('#dataView button').forEach(b => b.onclick = () => { dataView = b.dataset.v; renderLog(); });
  $('flowRefresh').onclick = () => { rescan(); renderLog(); };
  // hover a component box: light it up on the phone; a request or function box: light up what it feeds
  const light = ids => {
    $('hitboxes').innerHTML = ids.map(id => found.entries.get(id)).filter(e => e && e.box).map(e => { const [x1, y1, x2, y2] = e.box; return `<div class="box hit" style="--c:var(--k-press);left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${y2 - y1}px"></div>`; }).join('');
  };
  box.querySelectorAll('[data-comp]').forEach(el => { el.onmouseenter = () => light([el.dataset.comp]); el.onmouseleave = () => light([]); el.onclick = () => pickEntry(el.dataset.comp); });
  const feeds = id => { const out = new Set([Number(id)]); let grew = true; while (grew) { grew = false; for (const n of f.nodes) if (n.from && !out.has(n.id) && n.from.some(x => out.has(x))) { out.add(n.id); grew = true; } } return f.top.filter(c => c.via.some(v => out.has(v.n))).map(c => c.e.id); };
  box.querySelectorAll('[data-node]').forEach(el => { el.onmouseenter = () => light(feeds(el.dataset.node)); el.onmouseleave = () => light([]); });
}
// the inspector: where one element's data comes from (its own props, else the nearest parent's)
function lineageOf(e) {
  const f = flowCache || buildFlow();
  for (let c = e, hops = 0; c && hops < 30; c = c.parent ? found.entries.get(c.parent) : null, hops++) {
    const props = c.fiber && c.fiber.memoizedProps;
    if (!props) continue;
    for (const [k, v] of Object.entries(props)) {
      if (k === 'children' || k === '__loc' || k === 'style') continue;
      const n = f.find(v);
      if (n == null) continue;
      const chain = [];
      for (let x = f.nodes[n], guard = 0; x && guard < 8; x = x.from ? f.nodes[x.from[0]] : null, guard++) chain.push(x);
      return { holder: c, prop: k, chain };
    }
  }
  return null;
}
function lineageHtml(e) {
  let L;
  try { L = lineageOf(e); } catch (err) { return ''; }
  if (!L) return '';
  const steps = [`<div class="fstep comp"><span class="fi">🖼</span> ${L.holder.id === e.id ? 'this' : `inside <b>&lt;${esc(L.holder.name)}&gt;</b>`}, prop <code>${esc(L.prop)}</code> <button class="at" data-file="${esc(L.holder.file)}" data-line="${L.holder.line}">${esc(L.holder.file.split('/').pop())}:${L.holder.line}</button></div>`]
    .concat(L.chain.map(n => `<div class="farrow sm">↑</div><div class="fstep ${n.type}"><span class="fi">${NODE_ICON[n.type]}</span> <b>${esc(n.title)}</b> <span class="d">${esc(summarize(n.value).slice(0, 60))}</span></div>`));
  return `<h4>Where its data comes from</h4><div class="lineage">${steps.join('')}</div>`;
}
let dataView = 'flow';

