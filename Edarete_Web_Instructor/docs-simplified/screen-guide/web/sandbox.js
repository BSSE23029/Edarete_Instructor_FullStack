// ---------- the style editor: a style prop as rows of properties, not JSON ----------
const STYLE_GROUPS = {
  Colour: { color: 'color', backgroundColor: 'color', borderColor: 'color', opacity: 'opacity' },
  Size: { width: 'size', height: 'size', minWidth: 'size', minHeight: 'size', maxWidth: 'size', flex: 'num' },
  Spacing: { padding: 'size', paddingVertical: 'size', paddingHorizontal: 'size', margin: 'size', marginVertical: 'size', marginHorizontal: 'size', marginTop: 'size', marginBottom: 'size', gap: 'size' },
  Border: { borderRadius: 'size', borderWidth: 'size', borderStyle: ['solid', 'dashed', 'dotted'] },
  Text: { fontSize: 'size', fontWeight: ['400', '500', '600', '700', '800'], lineHeight: 'size', letterSpacing: 'num', textAlign: ['left', 'center', 'right'], textTransform: ['none', 'uppercase', 'lowercase', 'capitalize'], fontStyle: ['normal', 'italic'] },
  Layout: { flexDirection: ['row', 'column'], alignItems: ['flex-start', 'center', 'flex-end', 'stretch'], justifyContent: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around'], alignSelf: ['auto', 'flex-start', 'center', 'flex-end', 'stretch'], position: ['relative', 'absolute'], overflow: ['visible', 'hidden'] },
};
const STYLE_KIND = Object.assign({}, ...Object.values(STYLE_GROUPS));
const TEXT_ONLY = new Set(['color', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textAlign', 'textTransform', 'fontStyle', 'fontFamily']);
const STYLE_START = { color: '#325AA0', backgroundColor: '#EBF0F8', borderColor: '#325AA0', opacity: 0.5, size: 16, num: 1 };
// what a component's style lands on: the first JSX element its body returns (<Pressable>, <View>, <Text>)
function rootTagOf(def) {
  const range = funcRange(def.file, def.line) || { end: def.end + 1 };
  const body = (DATA.files[def.file] || '').split('\n').slice(def.line - 1, range.end - 1).join('\n');
  const ret = body.search(/return\s*\(?\s*</);
  const m = ret >= 0 ? body.slice(ret).match(/<([A-Z][\w.]*)/) : null;
  return m ? m[1] : null;
}
const TEXTY = /^(Text|Txt|NativeText|Animated\.Text|TextInput|NativeTextInput)$/;
// JSON, or written the way code writes it: { color: #769CDC, padding: 12, alignSelf: 'center', }
function looseParse(text) {
  try { return JSON.parse(text); } catch (e) { /* try the relaxed form */ }
  let t = text.trim();
  t = t.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (m0, s) => JSON.stringify(s));
  t = t.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');
  t = t.replace(/:\s*(#[0-9a-fA-F]{3,8}|-?\d+(?:\.\d+)?%|[A-Za-z_][\w-]*)(?=\s*[,}\]])/g, (m0, v) => (/^(true|false|null)$/.test(v) ? `: ${v}` : `: "${v}"`));
  t = t.replace(/,\s*([}\]])/g, '$1');
  try { return JSON.parse(t); } catch (e) { throw new Error('write it like { color: "#769CDC", padding: 12 }'); }
}
function styleCtl(k, v) {
  const kind = STYLE_KIND[k];
  const at = `data-skey="${esc(k)}"`;
  if (kind === 'color' || (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v)))
    return `<input type="color" ${at} data-sty="str" value="${hex6(v)}"><input type="text" class="hex" ${at} data-sty="str" value="${esc(v ?? '')}">`;
  if (Array.isArray(kind))
    return `<select ${at} data-sty="enum">${kind.map(o => `<option ${String(v) === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  if (kind === 'opacity')
    return `<input type="number" step="0.05" min="0" max="1" ${at} data-sty="num" value="${v ?? 1}"><input type="range" min="0" max="1" step="0.05" ${at} data-sty="num" value="${v ?? 1}">`;
  if (kind === 'size' || kind === 'num' || typeof v === 'number')
    return `<input type="text" class="num" ${at} data-sty="size" value="${esc(String(v ?? ''))}" placeholder="12 or 50%">${typeof v === 'number' && v <= 64 ? `<input type="range" min="0" max="64" step="1" ${at} data-sty="size" value="${v}">` : ''}`;
  return `<input type="text" ${at} data-sty="str" value="${esc(typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''))}">`;
}
function styleEditor(propKey, obj, model) {
  const root = model && model.def ? rootTagOf(model.def) : null;
  const rows = Object.entries(obj || {}).map(([k, v]) => {
    const dead = TEXT_ONLY.has(k) && root && !TEXTY.test(root);
    return `<div class="srow"><span class="sk">${esc(k)}</span><span class="dctl">${styleCtl(k, v)}</span><button data-sdel="${esc(k)}" title="Remove">×</button>
      ${dead ? `<div class="use bad">No effect here: &lt;${esc(model.name)}&gt;'s style goes on its &lt;${esc(root)}&gt;, which is not a text. Its text colour and size are set inside (see Built here).</div>` : ''}</div>`;
  }).join('');
  const have = new Set(Object.keys(obj || {}));
  return `${root ? `<div class="d">Lands on &lt;${esc(root)}&gt;, after the component's own styles (so it wins).</div>` : ''}
    <div class="srows">${rows || '<span class="d">no extra style</span>'}</div>
    <select class="sadd" data-sadd="${esc(propKey)}"><option value="">+ add a property…</option>${Object.entries(STYLE_GROUPS).map(([g, ps]) =>
      `<optgroup label="${g}">${Object.keys(ps).filter(p => !have.has(p)).map(p => `<option>${p}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
function wireStyleEditors(box) {
  box.querySelectorAll('.styleed').forEach(ed => {
    const k = ed.dataset.sbstyle;
    const cur = () => { const v = dataValue(k); return v && typeof v === 'object' ? { ...(flatStyle(v) || {}) } : {}; };
    const commit = (obj, redraw) => {
      sandbox.values[k] = Object.keys(obj).length ? { kind: 'value', v: obj } : undefined;
      if (!sandbox.values[k]) delete sandbox.values[k];
      sandboxRender();
      const jsx = box.querySelector('#sbJsx');
      if (jsx) jsx.textContent = sandboxJsx();
      if (redraw) { ed.innerHTML = styleEditor(k, obj, sandbox.model); }
    };
    ed.addEventListener('input', ev => {
      const el = ev.target, key = el.dataset && el.dataset.skey;
      if (!key) return;
      let v = el.value;
      if (el.dataset.sty === 'num') v = Number(v);
      if (el.dataset.sty === 'size') v = /^-?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : v.trim();
      if (el.dataset.sty === 'enum' && /^\d+$/.test(v)) v = String(v); // fontWeight stays a string ('600')
      ed.querySelectorAll(`[data-skey="${CSS.escape(key)}"]`).forEach(o => { if (o !== el) o.value = o.type === 'color' ? hex6(v) : v; });
      const obj = cur();
      if (v === '' || (typeof v === 'number' && Number.isNaN(v))) delete obj[key]; else obj[key] = v;
      commit(obj, false);
    });
    ed.addEventListener('change', ev => {
      const el = ev.target;
      if (el.dataset && el.dataset.sadd !== undefined && el.value) {
        const kind = STYLE_KIND[el.value];
        const obj = cur();
        obj[el.value] = Array.isArray(kind) ? kind[0] : STYLE_START[kind] ?? '';
        commit(obj, true);
      } else if (el.dataset && el.dataset.sty === 'enum') el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    ed.addEventListener('click', ev => {
      const b = ev.target.closest('[data-sdel]');
      if (!b) return;
      const obj = cur();
      delete obj[b.dataset.sdel];
      commit(obj, true);
    });
  });
}

// ---------- the data editor: lists and objects as forms instead of raw JSON ----------
// [{ value, color }]  -> one card per entry: a slider + number for a percent, a colour picker for a colour,
//                        a switch for a flag; reorder, duplicate, remove, add
// [12, 35, 41] / [true, false] -> a row of small inputs;  { min, q1, ... } -> a form, one field per key
const PCT_KEY = /^(value|percent|you|cls|min|q1|median|q3|max|mean|kpi|classValue|pass)$/;
const deep = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const getIn = (o, path) => path.reduce((x, k) => (x == null ? x : x[k]), o);
function setIn(o, path, v) {
  if (!path.length) return v;
  const [k, ...rest] = path;
  const c = Array.isArray(o) ? [...o] : { ...(o || {}) };
  if (rest.length) c[k] = setIn(c[k], rest, v);
  else if (v === undefined) { if (Array.isArray(c)) c.splice(k, 1); else delete c[k]; }
  else c[k] = v;
  return c;
}
function hex6(v) {
  if (typeof v !== 'string') return '#000000';
  const s = v.trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s;
  if (/^#[0-9a-f]{3}$/i.test(s)) return '#' + s.slice(1).split('').map(c => c + c).join('');
  if (/^#[0-9a-f]{8}$/i.test(s)) return s.slice(0, 7);
  return '#000000';
}
const isColorish = (key, v) => typeof v === 'string' && (/colou?r|tint|shade/i.test(key) || /^#[0-9a-f]{3,8}$/i.test(v));
const pathAttr = p => esc(JSON.stringify(p));
// one field: a control picked from the key and the value (or, when missing in this row, from other rows)
function fieldCtl(path, key, v, like) {
  const t = v !== undefined && v !== null ? typeof v : like;
  if (t === 'boolean') return `<input type="checkbox" data-path="${pathAttr(path)}" data-ty="bool" ${v ? 'checked' : ''}>`;
  if (t === 'number')
    return `<input type="number" data-path="${pathAttr(path)}" data-ty="num" value="${v ?? ''}">${PCT_KEY.test(String(key)) ? `<input type="range" min="0" max="100" step="1" data-path="${pathAttr(path)}" data-ty="num" value="${v ?? 0}">` : ''}`;
  if (t === 'string' && (isColorish(String(key), v || '#') || like === 'color'))
    return `<input type="color" data-path="${pathAttr(path)}" data-ty="str" value="${hex6(v)}"><input type="text" class="hex" data-path="${pathAttr(path)}" data-ty="str" value="${esc(v ?? '')}">`;
  if (t === 'object' && v) return `<div class="nest">${dataEditor(path, v, 2)}</div>`;
  return `<input type="text" data-path="${pathAttr(path)}" data-ty="${v === null ? 'nullable' : 'str'}" value="${esc(v ?? '')}" ${v === null ? 'placeholder="null"' : ''}>`;
}
// the type other rows use for a key, so a row missing it still gets the right control
function likeOf(rows, key) {
  for (const r of rows) {
    const v = r && r[key];
    if (v === undefined || v === null) continue;
    if (isColorish(key, v)) return 'color';
    return typeof v;
  }
  return 'string';
}
function dataEditor(path, v, depth = 1) {
  if (Array.isArray(v)) {
    const objects = v.length && v.every(x => x && typeof x === 'object' && !Array.isArray(x));
    if (objects || (!v.length && depth === 1 && path.length === 0 && false)) {
      const keys = [...new Set(v.flatMap(x => Object.keys(x)))];
      const rows = v.map((item, i) => `
        <div class="drow">
          <div class="dhead"><b>${i + 1}</b>${item.label ? ` <span class="d">${esc(String(item.label))}</span>` : item.key !== undefined ? ` <span class="d">${esc(String(item.key))}</span>` : ''}
            ${keys.some(k => isColorish(k, item[k])) ? keys.filter(k => isColorish(k, item[k])).map(k => `<i class="sw" style="background:${esc(item[k])}"></i>`).join('') : ''}
            <span class="dact">
              <button data-act="up" data-path="${pathAttr([...path, i])}" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button data-act="down" data-path="${pathAttr([...path, i])}" title="Move down" ${i === v.length - 1 ? 'disabled' : ''}>↓</button>
              <button data-act="dup" data-path="${pathAttr([...path, i])}" title="Duplicate">⧉</button>
              <button data-act="del" data-path="${pathAttr([...path, i])}" title="Remove">×</button>
            </span></div>
          <div class="dfields">${keys.map(k => `<label class="dfield"><span>${esc(k)}</span><span class="dctl">${fieldCtl([...path, i, k], k, item[k], likeOf(v, k))}</span></label>`).join('')}</div>
        </div>`).join('');
      return `<div class="drows">${rows}</div><button class="tool" data-act="add" data-path="${pathAttr(path)}">+ add ${v.length ? 'a copy of the last' : 'one'}</button>`;
    }
    // a list of plain values (numbers, flags, texts)
    const like = v.length ? typeof v[0] : 'number';
    return `<div class="dlist">${v.map((x, i) => `<span class="ditem">${fieldCtl([...path, i], i, x, like)}<button data-act="del" data-path="${pathAttr([...path, i])}" title="Remove">×</button></span>`).join('')}
      <button class="tool" data-act="add" data-path="${pathAttr(path)}">+ add</button></div>`;
  }
  if (v && typeof v === 'object') {
    if (depth > 2) return `<span class="d">${esc(JSON.stringify(v).slice(0, 80))}</span>`;
    return `<div class="dfields obj">${Object.keys(v).map(k => `<label class="dfield"><span>${esc(k)}</span><span class="dctl">${fieldCtl([...path, k], k, v[k], typeof v[k])}</span></label>`).join('')}</div>`;
  }
  return '';
}
// the current value of a data prop (what the editor shows)
function dataValue(k) {
  const s = sandbox.values[k];
  if (s && (s.kind === 'value' || s.kind === 'live') && s.v !== undefined) return s.v;
  const p = sandbox.model.props.find(x => x.k === k);
  return p && p.dflt !== undefined ? p.dflt : undefined;
}
function wireDataEditors(box, api) {
  const get = api ? api.get : dataValue;
  const commit = (k, v, redraw) => {
    if (api) api.set(k, v);
    else {
      sandbox.values[k] = { kind: 'value', v };
      sandboxRender();
      const jsx = box.querySelector('#sbJsx');
      if (jsx) jsx.textContent = sandboxJsx();
    }
    if (redraw) { const ed = box.querySelector(`.dataed[data-sbdata="${CSS.escape(k)}"]`); if (ed) ed.innerHTML = dataEditor([], v); }
  };
  box.querySelectorAll('.dataed').forEach(ed => {
    const k = ed.dataset.sbdata;
    ed.addEventListener('input', ev => {
      const el = ev.target;
      if (!el.dataset || !el.dataset.path || !el.dataset.ty) return;
      const path = JSON.parse(el.dataset.path);
      let v;
      if (el.dataset.ty === 'bool') v = el.checked;
      else if (el.dataset.ty === 'num') { if (el.value === '') v = undefined; else { v = Number(el.value); if (Number.isNaN(v)) return; } }
      else if (el.dataset.ty === 'nullable') v = el.value === '' ? null : el.value;
      else v = el.value === '' && path.length > 1 && typeof path[path.length - 1] === 'string' ? undefined : el.value;
      // keep the twin control in step (number + slider, colour picker + hex text)
      ed.querySelectorAll(`[data-path="${CSS.escape(el.dataset.path)}"]`).forEach(o => {
        if (o === el) return;
        if (o.type === 'color') o.value = hex6(v); else if (o.type === 'checkbox') o.checked = Boolean(v); else o.value = v ?? '';
      });
      const sw = el.closest('.drow') && el.closest('.drow').querySelector('.dhead .sw');
      if (sw && el.dataset.ty === 'str' && isColorish(String(path[path.length - 1]), v || '')) sw.style.background = v;
      commit(k, setIn(deep(get(k)), path, v), false);
    });
    ed.addEventListener('change', ev => { if (ev.target.type === 'checkbox') ev.target.dispatchEvent(new Event('input', { bubbles: true })); });
    ed.addEventListener('click', ev => {
      const b = ev.target.closest('[data-act]');
      if (!b) return;
      ev.preventDefault();
      const path = JSON.parse(b.dataset.path);
      let cur = deep(get(k));
      if (b.dataset.act === 'add') {
        const list = getIn(cur, path) || [];
        const last = list.length ? deep(list[list.length - 1]) : 0;
        if (last && typeof last === 'object' && 'key' in last) last.key = `${last.key}-${list.length + 1}`;
        cur = setIn(cur, path, [...list, last]);
      } else {
        const i = path[path.length - 1], parent = path.slice(0, -1), list = [...(getIn(cur, parent) || [])];
        if (b.dataset.act === 'del') list.splice(i, 1);
        if (b.dataset.act === 'dup') list.splice(i + 1, 0, deep(list[i]));
        if (b.dataset.act === 'up' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
        if (b.dataset.act === 'down' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
        cur = setIn(cur, parent, list);
      }
      commit(k, cur, true);
    });
  });
}

// ---------- callers: every place that writes <Name ...>, and the props each one passes ----------
// A small scanner reads the opening tag from the source: strings, {expressions} (nested braces,
// template literals, JSX inside braces) and bare flags, so `left={<IconTile name="x" />}` or
// `onPress={() => go('Results')}` come out as one prop each.
function scanTag(text, from) {
  // from = index just after `<Name`; returns { attrs: [{ k, raw, kind }], end, self }
  const attrs = [];
  let i = from;
  const skipWs = () => { while (i < text.length && /\s/.test(text[i])) i++; };
  const readBalanced = () => { // text[i] === '{' -> the index after its matching '}'
    const stack = ['{'];
    i++;
    while (i < text.length && stack.length) {
      const ch = text[i], top = stack[stack.length - 1];
      if (top === 'tpl') {
        if (ch === '\\') { i += 2; continue; }
        if (ch === '`') { stack.pop(); i++; continue; }
        if (ch === '$' && text[i + 1] === '{') { stack.push('{'); i += 2; continue; }
        i++; continue;
      }
      if (ch === "'" || ch === '"') { const q = ch; i++; while (i < text.length && text[i] !== q) { if (text[i] === '\\') i++; i++; } i++; continue; }
      if (ch === '`') { stack.push('tpl'); i++; continue; }
      if (ch === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
      if (ch === '{') stack.push('{');
      else if (ch === '}') stack.pop();
      i++;
    }
  };
  for (let guard = 0; guard < 200 && i < text.length; guard++) {
    skipWs();
    if (text[i] === '/' && text[i + 1] === '>') return { attrs, end: i + 2, self: true };
    if (text[i] === '>') return { attrs, end: i + 1, self: false };
    if (text[i] === '{') { const s = i; readBalanced(); attrs.push({ k: '...', raw: text.slice(s, i), kind: 'spread' }); continue; }
    const m = /^[A-Za-z_][\w-]*/.exec(text.slice(i, i + 60));
    if (!m) { i++; continue; }
    const k = m[0];
    i += k.length;
    skipWs();
    if (text[i] !== '=') { if (k !== '__loc') attrs.push({ k, raw: '', kind: 'bare' }); continue; }
    i++;
    skipWs();
    const s = i;
    if (text[i] === '"' || text[i] === "'") { const q = text[i]; i++; while (i < text.length && text[i] !== q) i++; i++; attrs.push({ k, raw: text.slice(s + 1, i - 1), kind: 'string' }); continue; }
    if (text[i] === '{') { readBalanced(); attrs.push({ k, raw: text.slice(s + 1, i - 1).trim(), kind: 'expr' }); continue; }
  }
  return { attrs, end: i, self: false };
}
const callerCache = {};
// the JSX tag names written in a file (comment lines are not code)
const tagCache = {};
const codeOnly = text => text.replace(/^[ \t]*(\/\/|\*|\{\/\*).*$/gm, l => ' '.repeat(l.length));
function tagsIn(file) {
  return tagCache[file] || (tagCache[file] = [...new Set([...codeOnly(DATA.files[file]).matchAll(/(?:<|[\w]=\{)([A-Z][\w.]*)(?=[\s/>}])/g)].map(m => m[1]))]);
}
// every place that uses ONE component: the one defined in defFile (not just any tag of that name:
// <Text> from src/native and <Text> from src/components are different, and an import can rename it).
// A component handed over as a value (component={HomeScreen}) counts too.
// -> [{ file, line, endLine, attrs, children, inComponents, as }]
function callersOf(name, defFile) {
  const file = defFile || (sandboxNames().find(x => x.name === name) || {}).file || (defIndex()[name] || {}).file;
  const key = `${file}|${name}`;
  if (callerCache[key]) return callerCache[key];
  const same = (tag, f) => {
    const d = definitionOf(tag, f);
    if (!d) return false;
    if (d.file !== file) return false;
    const line = DATA.files[d.file].split('\n')[d.line - 1];
    return new RegExp(`\\b${name}\\b`).test(line);
  };
  const out = [];
  for (const f of Object.keys(DATA.files).filter(f => f.endsWith('.js')).sort()) {
    const text = codeOnly(DATA.files[f]);
    for (const local of tagsIn(f).filter(t => same(t, f))) {
      const safe = local.replace('.', '\\.');
      for (const m of text.matchAll(new RegExp(`<${safe}(?=[\\s/>])|[\\w]=\\{${safe}\\}`, 'g'))) {
        const value = !m[0].startsWith('<');
        const r = value ? { attrs: [], end: m.index + m[0].length, self: true } : scanTag(DATA.files[f], m.index + m[0].length);
        const line = text.slice(0, m.index).split('\n').length;
        const endLine = DATA.files[f].slice(0, r.end).split('\n').length;
        let children = '';
        if (!r.self) {
          const close = DATA.files[f].indexOf(`</${local}>`, r.end);
          if (close > 0 && close - r.end < 2000) children = DATA.files[f].slice(r.end, close).replace(/\s+/g, ' ').trim();
        }
        out.push({ file: f, line, endLine, attrs: r.attrs, children, inComponents: !/^src\/(screens\/|App\.js)/.test(f), as: local });
      }
    }
  }
  out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return (callerCache[key] = out);
}
const shortVal = a => a.kind === 'bare' ? 'true' : a.kind === 'string' ? `"${a.raw}"` : `{${a.raw.replace(/\s+/g, ' ')}}`;
// per prop: how many callers pass it, and the values they pass (most common first)
function propUsage(name) {
  const use = {};
  const calls = callersOf(name);
  for (const c of calls) {
    const seen = new Set();
    for (const a of c.attrs) {
      if (a.kind === 'spread' || seen.has(a.k)) continue;
      seen.add(a.k);
      const u = (use[a.k] = use[a.k] || { n: 0, values: {} });
      u.n++;
      const v = shortVal(a);
      u.values[v] = (u.values[v] || 0) + 1;
    }
    if (c.children) { const u = (use.children = use.children || { n: 0, values: {} }); u.n++; const v = c.children.slice(0, 40); u.values[v] = (u.values[v] || 0) + 1; }
  }
  return { use, total: calls.length };
}
function usageLine(name, k) {
  const { use, total } = propUsage(name);
  const u = use[k];
  if (!total) return '';
  if (!u) return `<div class="use none">never passed by the ${total} caller${total === 1 ? '' : 's'}: the default always applies</div>`;
  const vals = Object.entries(u.values).sort((a, b) => b[1] - a[1]);
  return `<div class="use">passed by ${u.n} of ${total}: ${vals.slice(0, 5).map(([v, n]) => `<code>${esc(v.length > 42 ? v.slice(0, 40) + '…' : v)}</code>${n > 1 ? ` ×${n}` : ''}`).join(', ')}${vals.length > 5 ? `, +${vals.length - 5} more` : ''}</div>`;
}
// a literal from the source, as a value (else undefined): 12, 'x', true, [{ key: 'a' }], null
function literalOf(raw) {
  const r = raw.trim();
  if (/^-?\d+(\.\d+)?$/.test(r)) return Number(r);
  if (r === 'true' || r === 'false') return r === 'true';
  if (r === 'null') return null;
  if (/^'[^']*'$|^"[^"]*"$/.test(r)) return r.slice(1, -1);
  if (/^[[{]/.test(r) && !/[A-Za-z_$][\w$]*\s*\(|=>|\$\{|\b(?!true\b|false\b|null\b)[a-z_$][\w$]*\.[\w$]/.test(r.replace(/'[^']*'|"[^"]*"/g, '""'))) {
    try {
      const json = r.replace(/'([^']*)'/g, (m0, s) => JSON.stringify(s)).replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":').replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(json);
    } catch (e) { return undefined; }
  }
  return undefined;
}
function callersHtml(name, current, defFile) {
  const calls = callersOf(name, defFile);
  if (!calls.length) return `<div class="d">No file writes &lt;${esc(name)}&gt; directly.</div>`;
  const group = (list, title) => list.length ? `<div class="group">${title} (${list.length})</div>` + list.map(c => {
    const me = current && current.file === c.file && current.line === c.line;
    const attrs = c.attrs.filter(a => a.k !== 'key').map(a => `<span class="a"><b>${esc(a.k)}</b>${a.kind === 'bare' ? '' : '=' + esc(shortVal(a).length > 60 ? shortVal(a).slice(0, 58) + '…' : shortVal(a))}</span>`).join(' ');
    return `<div class="caller${me ? ' me' : ''}">
      <div class="ch"><button class="at" data-cfile="${esc(c.file)}" data-cline="${c.line}" data-cend="${c.endLine}">${esc(c.file.replace('src/', ''))}:${c.line}${c.endLine > c.line ? '-' + c.endLine : ''}</button>
        <span class="d">in ${esc(enclosing(c.file, c.line) || 'the module')}</span>${me ? '<span class="tag">this one</span>' : ''}
        ${typeof sandbox !== 'undefined' && sandbox.on ? `<button class="tool" data-try="${esc(c.file)}:${c.line}">try this call</button>` : ''}</div>
      <div class="attrs">${attrs || '<span class="d">no props</span>'}${c.children ? ` <span class="a"><b>children</b> ${esc(c.children.length > 60 ? c.children.slice(0, 58) + '…' : c.children)}</span>` : ''}</div>
    </div>`;
  }).join('') : '';
  return group(calls.filter(c => !c.inComponents), 'Screens') + group(calls.filter(c => c.inComponents), 'Components and the web layer');
}
function wireCallers(box) {
  box.querySelectorAll('[data-cfile]').forEach(b => b.onclick = () => {
    sel = Object.assign({}, sel || {}, { kind: (sel && sel.kind) || 'View', use: { file: b.dataset.cfile, line: Number(b.dataset.cline), end: Number(b.dataset.cend) } });
    which = 'use';
    showCode();
  });
  box.querySelectorAll('[data-try]').forEach(b => b.onclick = () => {
    const [file, line] = [b.dataset.try.slice(0, b.dataset.try.lastIndexOf(':')), Number(b.dataset.try.slice(b.dataset.try.lastIndexOf(':') + 1))];
    const c = callersOf(sandbox.name).find(x => x.file === file && x.line === line);
    if (c) sandboxTryCall(c);
  });
}
// load one caller's props into the sandbox: literals as they are, JSX parts as the matching part,
// callbacks as loggers; expressions (variables) keep the current value and are listed
function sandboxTryCall(c) {
  const kept = [];
  const next = {};
  const known = new Set(sandbox.model.props.map(p => p.k));
  for (const a of c.attrs) {
    if (!known.has(a.k)) continue;
    const p = sandbox.model.props.find(x => x.k === a.k);
    if (a.kind === 'bare') next[a.k] = { kind: 'value', v: true };
    else if (a.kind === 'string') next[a.k] = { kind: 'value', v: a.raw };
    else if (p.type === 'fn' || /=>|^\w+$/.test(a.raw) && /^on[A-Z]/.test(a.k)) next[a.k] = { kind: 'fn' };
    else if (p.type === 'code' && /=>/.test(a.raw)) next[a.k] = { kind: 'code', src: a.raw.replace(/\s+/g, ' ') };
    else {
      const jsx = a.raw.match(/^<(\w+)/);
      const lit = literalOf(a.raw);
      if (lit !== undefined) next[a.k] = { kind: 'value', v: lit };
      else if (jsx && SLOTS[jsx[1]]) next[a.k] = { kind: 'slot', slot: jsx[1] };
      else kept.push(`${a.k}={${a.raw.replace(/\s+/g, ' ').slice(0, 40)}}`);
    }
  }
  if (c.children && known.has('children') && !/[<{]/.test(c.children)) next.children = { kind: 'value', v: c.children };
  // props this caller does not pass go back to their default; kept expressions keep the current value
  const values = {};
  for (const p of sandbox.model.props) {
    if (next[p.k]) values[p.k] = next[p.k];
    else if (c.attrs.some(a => a.k === p.k) && sandbox.values[p.k]) values[p.k] = sandbox.values[p.k];
    // a callback this caller does not pass stays out: some components change with it (Chip is only
    // tappable with onPress)
  }
  sandbox.values = values;
  sandbox.from = `${c.file.split('/').pop()}:${c.line}`;
  sandbox.tried = { at: sandbox.from, kept };
  sandbox.rev = (sandbox.rev || 0) + 1;
  sandboxRender();
  renderSandboxPanel();
  sel = Object.assign({}, sel || {}, { use: { file: c.file, line: c.line, end: c.endLine } });
  which = 'use';
  showCode();
}

// ---------- the component sandbox: one component on its own, every prop a control ----------
// The controls come from each component's own comment block and signature in src/components:
//   '...' | '...'  options -> a menu          true = ... / a boolean default -> a switch
//   glyph names    -> the app's icon list     colour props -> the theme's colours
//   [ ... ] / { }  -> sample data (editable)  left / right / end / below / children -> ready-made parts
//   onX            -> logged when it fires; onChange also moves `value`, so a controlled one works
// Starting values: the props of the same component on the screen that is open (when there is one),
// else the samples below, else the signature's defaults.

// sample data for props that take lists and objects, and texts that make a preview readable
const SAMPLES = {
  Segmented: { options: [{ key: 'assessments', label: 'Assessments' }, { key: 'results', label: 'Results' }, { key: 'obe', label: 'OBE' }], value: 'assessments' },
  ChoiceChips: { options: [{ key: 'quiz', label: 'Quiz', count: 6 }, { key: 'lab', label: 'Lab', count: 5 }, { key: 'assignment', label: 'Assignment', count: 7 }, { key: 'project', label: 'Project', count: 3 }], value: 'quiz' },
  Button: { title: 'Save marks' },
  Fab: { label: 'New assessment' },
  Chip: { label: 'CLO 2', tone: 'acc' },
  StatusChip: { status: 'mark' },
  Txt: { children: 'Mean 62%, 70% pass' },
  Text: { children: 'Mean 62%, 70% pass' },
  Item: { title: 'Assignment 1', subtitle: 'Closed 16 Sep, 13/24 marked', chevron: true },
  Card: { title: 'Class result', note: 'faint: under 50% pass', sub: 'Students per 10% band', children: 'Txt' },
  Section: { title: 'Components', note: '4 items' },
  PageTitle: { title: 'Courses', note: '3 courses this semester' },
  Band: { title: 'Mobile Application Development', code: 'SE411T-B', subtitle: 'Hina Shah and 1 TA, 24 students', courseId: 30 },
  TopBar: { title: 'Bilal Khan', subtitle: 'BSSE23002, 2 / 24', avatar: 'Bilal Khan' },
  BandIcon: { name: 'ellipsis-vertical' },
  IconTile: { name: 'document-text-outline' },
  Avatar: { name: 'Sana Malik' },
  Dot: { color: '#204585' },
  Icon: { name: 'chevron-forward', size: 24 },
  OptionRow: { title: 'Light', sub: 'Always light', selected: true },
  SelectField: { title: 'Course', value: '30', options: [{ key: '30', label: 'SE411T-B, Mobile Application Development', color: '#204585' }, { key: '31', label: 'SE411L-B, Mobile Application Development Lab', color: '#2F8F5B' }] },
  TextField: { value: 'Mid exam on 28 Oct', placeholder: 'Name' },
  MarkInput: { value: '7' },
  Field: { label: 'Total marks', required: true, children: 'text' },
  GlanceRing: { label: 'Class result', value: '62%', percent: 62 },
  Glance: { children: 'GlanceRing' },
  Donut: { parts: [{ value: 15, color: '#204585' }, { value: 15, color: '#E8A33D' }, { value: 25, color: '#2F8F5B' }, { value: 45, color: '#8A5CC7' }], value: '100%', label: 'weight' },
  ClassHistogram: { values: [12, 35, 41, 48, 52, 55, 58, 61, 63, 64, 66, 68, 70, 71, 73, 75, 78, 80, 84, 91], pass: 50 },
  ColumnChart: { rows: [{ label: 'A', value: 20, display: '2' }, { label: 'B', value: 45, display: '5' }, { label: 'C', value: 80, display: '9' }, { label: 'D', value: 35, display: '4' }, { label: 'F', value: 10, display: '1', dim: true }], axes: true },
  SpreadRow: { label: 'Assignment 1', stats: { min: 20, q1: 45, median: 62, q3: 78, max: 95, mean: 60 }, pass: 50 },
  ProgressBar: { value: 64 },
  Meter: { label: 'Marked', value: '18 of 27', percent: 66 },
  WeightBar: { parts: [{ value: 10, color: '#204585' }, { value: 25, color: '#E8A33D' }, { value: 30, color: '#2F8F5B' }, { value: 35, color: '#8A5CC7' }] },
  KpiBar: { rows: [{ label: 'CLO1', value: 72 }, { label: 'CLO2', value: 44 }, { label: 'CLO3', value: 58 }], kpi: 50 },
  CloCard: { rows: [{ label: 'CLO1', value: 72 }, { label: 'CLO2', value: 44 }, { label: 'CLO3', value: 58 }], kpi: 50, empty: 'No CLOs for this course yet.' },
  Legend: { items: [{ label: 'Class average', color: '#204585' }, { label: 'Below KPI', color: '#E8A33D' }, { label: 'KPI 50%', kind: 'line' }] },
  Toggle: { value: true },
  StateView: { error: 'Could not reach the server. Check the connection.', card: true },
  WeekStrip: { days: [{ key: '2026-10-12', name: 'Mon', num: 12 }, { key: '2026-10-13', name: 'Tue', num: 13 }, { key: '2026-10-14', name: 'Wed', num: 14 }, { key: '2026-10-15', name: 'Thu', num: 15 }, { key: '2026-10-16', name: 'Fri', num: 16 }, { key: '2026-10-17', name: 'Sat', num: 17 }, { key: '2026-10-18', name: 'Sun', num: 18 }], value: '2026-10-14' },
  // the rows read courseId, courseCode, courseName, color, classAvg, closed and graded (their lengths)
  CourseList: { courses: [{ courseId: 30, courseCode: 'SE411T-B', courseName: 'Mobile Application Development', color: '#204585', classAvg: 62, graded: [{}, {}, {}, {}, {}, {}, {}, {}], closed: [{}, {}, {}, {}, {}] }, { courseId: 31, courseCode: 'SE411L-B', courseName: 'Mobile Application Development Lab', color: '#2F8F5B', classAvg: 71, graded: [{}, {}, {}, {}, {}, {}, {}, {}], closed: [{}, {}, {}, {}, {}, {}] }] },
  BottomSheet: { visible: true, title: 'Add to SE411T-B', children: 'text' },
  ButtonRow: { children: 'two buttons' },
  ListRow: { index: 0, count: 1, children: 'Txt' },
  List: { children: 'text' },
  ChipRow: { children: 'Chip' },
};
// ready-made parts for the props that take an element
const SLOTS = {
  none: null,
  text: { text: 'Some text' },
  IconTile: { el: 'IconTile', props: { name: 'document-outline' }, jsx: '<IconTile name="document-outline" />' },
  Chip: { el: 'Chip', props: { label: 'Chip', tone: 'acc' }, jsx: '<Chip label="Chip" tone="acc" />' },
  StatusChip: { el: 'StatusChip', props: { status: 'mark' }, jsx: '<StatusChip status="mark" />' },
  Avatar: { el: 'Avatar', props: { name: 'Sana Malik' }, jsx: '<Avatar name="Sana Malik" />' },
  Button: { el: 'Button', props: { title: 'Button', variant: 'outline' }, jsx: '<Button title="Button" variant="outline" />' },
  Icon: { el: 'Icon', props: { name: 'chevron-forward', size: 16 }, jsx: '<Icon name="chevron-forward" size={16} />' },
  Txt: { el: 'Txt', props: { variant: 'small', children: 'Small text' }, jsx: '<Txt variant="small">Small text</Txt>' },
  'two buttons': { els: [{ el: 'Button', props: { title: 'Cancel', variant: 'outline' } }, { el: 'Button', props: { title: 'Save' } }],
    jsx: '<Button title="Cancel" variant="outline" />\n  <Button title="Save" />' },
  GlanceRing: { el: 'GlanceRing', props: { label: 'Class', value: '62%', percent: 62 }, jsx: '<GlanceRing label="Class" value="62%" percent={62} />' },
};
const SLOT_PROPS = new Set(['left', 'right', 'end', 'below', 'children']);
// flags the docs describe in words ("passed bare", "full width ..."): shown as a switch
const BOOL_NAMES = new Set(['wide', 'pair', 'inline', 'flush', 'bare', 'column', 'multi', 'check', 'allowEmpty', 'big', 'dot',
  'square', 'center', 'muted', 'bold', 'unread', 'locked', 'chevron', 'inset', 'card', 'wrap', 'required', 'invalid', 'secure', 'area',
  'search', 'selected', 'disabled', 'loading', 'visible', 'close', 'avatarLeft', 'noteRight', 'axes', 'course', 'empty', 'below', 'bad', 'noBar']);
const SKIP_SANDBOX_PROPS = new Set(['testID', 'backTestID', 'errorTestID', 'scrollRef', 'ref', 'rest', '...rest', '...ring']);
// components that look right at their natural width (not stretched across the frame)
const NATURAL = new Set(['Chip', 'StatusChip', 'Avatar', 'Dot', 'IconTile', 'Icon', 'BandIcon', 'Button', 'Fab', 'GlanceRing', 'Donut', 'Txt', 'Text', 'Toggle']);

let sandbox = { on: false, name: null, values: {}, from: '', events: [], compare: null, bg: 'page' };
const pg = () => frame.contentWindow && frame.contentWindow.__PG__;
// the components the sandbox can show: exported from src/components with a definition to read
let sbNames = null;
function sandboxNames() {
  const P = pg();
  if (!P) return [];
  if (!sbNames) sbNames = P.names().filter(x => sandboxModel(x.name, x.file));
  return sbNames;
}

// where a sandbox component is defined (export function X / export const X / Icon and Text defaults)
function sandboxDef(name, file) {
  const own = { Icon: /^export default function Icon\b/, Text: /^export default function Text\b/ }[name];
  const l = own ? lineIn(file, own) : lineIn(file, new RegExp(`^export (function ${name}\\b|const ${name}\\b)`));
  return l ? { file, line: l, end: sigEnd(file, l) } : null;
}
// the signature's defaults: ({ size = 13, variant = 'solid', ... }) -> { size: 13, variant: 'solid' }
function signatureDefaults(def) {
  const text = (DATA.files[def.file] || '').split('\n').slice(def.line - 1, def.end).join(' ');
  const m = text.match(/\(\s*\{([\s\S]*?)\}\s*(,|\))/);
  const out = {};
  if (!m) return out;
  for (const part of splitTop(m[1])) {
    const mm = part.match(/^\s*([\w$]+)\s*=(?!>)\s*([\s\S]+)$/); // `format = v => ...`: the default is the whole arrow
    if (!mm) continue;
    const [, name, raw] = mm;
    const r = raw.trim();
    out[name.trim()] = /^'.*'$|^".*"$/.test(r) ? r.slice(1, -1) : /^-?\d+(\.\d+)?$/.test(r) ? Number(r) : r === 'true' ? true : r === 'false' ? false : r === 'null' ? null : { expr: r };
  }
  return out;
}
// React Native components a rest parameter can be forwarded to: their common props
const RN_FORWARD = {
  NativeText: [
    { k: 'children', type: 'slot', d: 'the text (React Native Text)' },
    { k: 'numberOfLines', type: 'number', options: [1, 2, 3], d: 'cut the text to this many lines' },
    { k: 'selectable', type: 'bool', d: 'the text can be selected and copied' },
    { k: 'adjustsFontSizeToFit', type: 'bool', d: 'shrink the font so the text fits (iOS; with numberOfLines)' },
  ],
  NativeTextInput: [
    { k: 'value', type: 'text', d: 'the text in the box (controlled)' },
    { k: 'placeholder', type: 'text', d: 'grey text shown while it is empty' },
    { k: 'onChangeText', type: 'fn', d: 'called with the new text on every keystroke' },
    { k: 'multiline', type: 'bool', d: 'several lines' },
    { k: 'editable', type: 'bool', d: 'false = read-only' },
    { k: 'secureTextEntry', type: 'bool', d: 'hide the characters (passwords)' },
    { k: 'keyboardType', type: 'select', options: ['default', 'numeric', 'decimal-pad', 'email-address', 'url'], d: 'which keyboard opens' },
    { k: 'maxLength', type: 'number', options: [], d: 'the most characters it takes' },
  ],
};
// a rest parameter (`...ring`): the component it is spread onto, and that component's props the
// function does not set itself -> extra controls marked "passed on to <Donut>"
function forwardedProps(def, ownNames, depth) {
  const sig = (DATA.files[def.file] || '').split('\n').slice(def.line - 1, def.end).join(' ');
  const rest = (sig.match(/\(\s*\{[^}]*\.\.\.(\w+)\s*\}/) || [])[1];
  if (!rest) return { rest: null, props: [] };
  const text = DATA.files[def.file];
  const lines = text.split('\n');
  const range = funcRange(def.file, def.line) || { end: def.end + 1 };
  const from = lines.slice(0, def.line - 1).join('\n').length, to = lines.slice(0, range.end - 1).join('\n').length;
  const body = text.slice(from, to);
  const at = body.indexOf(`{...${rest}}`);
  if (at < 0) return { rest, props: [] };
  let target = null, tagAt = -1;
  for (const m of body.slice(0, at).matchAll(/<([A-Z][\w.]*)(?=[\s/>])/g)) { target = m[1]; tagAt = m.index; }
  if (!target) return { rest, props: [] };
  const explicit = new Set(scanTag(body, tagAt + 1 + target.length).attrs.map(a => a.k));
  const skip = k => ownNames.includes(k) || explicit.has(k) || SKIP_SANDBOX_PROPS.has(k);
  let list = [];
  const hit = depth < 2 && pg() && pg().names().find(x => x.name === target); // the raw list: sandboxNames() is built from these models
  if (hit) { const tm = sandboxModel(hit.name, hit.file, depth + 1); list = tm ? tm.props.filter(p => !skip(p.k)) : []; }
  else if (RN_FORWARD[target]) list = RN_FORWARD[target].filter(p => !skip(p.k)).map(p => ({ options: [], ...p }));
  return { rest, target, props: list.map(p => ({ ...p, via: target, rest })) };
}
// one control per prop, read from the doc line and the default
function sandboxModel(name, file, depth = 0) {
  const def = sandboxDef(name, file);
  if (!def) return null;
  const doc = docOf(def), defaults = signatureDefaults(def);
  const restName = (((DATA.files[def.file] || '').split('\n').slice(def.line - 1, def.end).join(' ')).match(/\(\s*\{[^}]*\.\.\.(\w+)\s*\}/) || [])[1];
  const names = [...new Set([...paramsOf(def), ...Object.keys(doc.props).filter(k => /^\w+$/.test(k))])]
    .filter(k => !SKIP_SANDBOX_PROPS.has(k) && k !== restName); // `...ring` is not a prop: it carries the others
  // what the prop really holds: the sample, else the same component on the open screen
  const inst = [...found.entries.values()].find(e => e.name === name && e.fiber && e.fiber.memoizedProps);
  const known = k => (SAMPLES[name] && SAMPLES[name][k] !== undefined ? SAMPLES[name][k] : inst ? inst.fiber.memoizedProps[k] : undefined);
  const props = names.map(k => {
    const d = doc.props[k] || '', dv = defaults[k];
    const kv = known(k);
    const holdsData = kv !== null && typeof kv === 'object' && !kv.$$typeof && !(SLOT_PROPS.has(k));
    const quoted = [...new Set([...d.matchAll(/'([^'\s]{1,30})'/g)].map(m => m[1]))];
    // "text size: 13 (default) | 12 (question type) | 11 (Donut/Bands)" -> [13, 12, 11]
    const numbers = d.includes('|') ? [...new Set(d.split('|').map(x => (x.replace(/\([^)]*\)/g, '').match(/(\d+(\.\d+)?)\s*$/) || x.match(/^\s*(\d+(\.\d+)?)/) || [])[1]).filter(Boolean).map(Number))] : [];
    let type = 'text', options = [];
    if (/^on[A-Z]/.test(k)) type = 'fn';
    else if (dv && dv.expr && /=>|^function\b/.test(dv.expr)) type = 'code';
    else if (SLOT_PROPS.has(k) && !(k === 'below' && /^true\b/.test(d))) type = 'slot';
    else if (k === 'style' || /Style$/.test(k)) type = 'json';
    else if (/color$|Color$|^tint$/.test(k)) type = 'color';
    else if (/^(icon|iconRight|emptyIcon)$/.test(k) || (k === 'name' && /glyph|icon/i.test(d))) type = 'icon';
    else if (holdsData) type = 'json'; // a list or an object (CourseCard's course), whatever the name suggests
    else if (typeof kv === 'number') type = 'number';
    else if (typeof dv === 'boolean' || (typeof kv !== 'string' && typeof kv !== 'number' && BOOL_NAMES.has(k) && !(SLOT_PROPS.has(k) && k !== 'below') && dv === undefined && !/^'|^"/.test(d.trim()))
      || /^true\b|\btrue\s*[=:]|\bpassed bare\b|^makes /.test(d)) type = 'bool';
    else if (/^\s*\[|^\s*\{|^\s*one boolean per|\[\{/.test(d) || (SAMPLES[name] && typeof SAMPLES[name][k] === 'object' && SAMPLES[name][k] !== null)) type = 'json';
    else if (quoted.length >= 2 && d.includes('|')) { type = 'select'; options = quoted; }
    else if (numbers.length >= 2 || typeof dv === 'number' || /in px|0-100|\bnumber\b|\bcount\b/.test(d)) { type = 'number'; options = numbers; } // not "percent" alone: "the rounded percent ('24%')" is a text
    if (type === 'select' && typeof dv === 'string' && !options.includes(dv)) options.unshift(dv);
    if (type === 'number' && typeof dv === 'number' && !options.includes(dv)) options.unshift(dv);
    if (k === 'value' && names.includes('options')) type = 'optionKey'; // the picked key: a menu of the options' keys
    return { k, d, type, options, dflt: dv && dv.expr ? undefined : dv, dfltExpr: dv && dv.expr };
  });
  const fwd = forwardedProps(def, names, depth);
  return { name, file, def, doc, props: [...props, ...fwd.props], rest: fwd.rest ? { name: fwd.rest, target: fwd.target } : null };
}
// starting values: this screen's instance, else the samples, else nothing (the defaults apply)
function sandboxSeed(name, model, useScreen = true) {
  const values = {};
  const inst = useScreen ? [...found.entries.values()].filter(e => e.name === name && e.fiber).sort((a, b) => (b.visible ? 1 : 0) - (a.visible ? 1 : 0))[0] : null;
  sandbox.from = inst ? `${inst.file.split('/').pop()}:${inst.line}` : '';
  const sample = SAMPLES[name] || {};
  for (const p of model.props) {
    const live = inst ? inst.fiber.memoizedProps[p.k] : undefined;
    if (inst && live !== undefined) values[p.k] = { kind: typeof live === 'function' ? 'fn' : 'live', v: live };
    else if (p.type === 'fn') values[p.k] = { kind: 'fn' };
    else if (p.type === 'slot' && typeof sample[p.k] === 'string' && SLOTS[sample[p.k]] !== undefined) values[p.k] = { kind: 'slot', slot: sample[p.k] };
    else if (sample[p.k] !== undefined) values[p.k] = { kind: 'value', v: JSON.parse(JSON.stringify(sample[p.k])) };
  }
  return values;
}
function sandboxOpen(name, fromEntry) {
  const list = sandboxNames();
  const hit = list.find(x => x.name === name) || list.find(x => x.name === 'Segmented') || list[0];
  if (!hit) return;
  const model = sandboxModel(hit.name, hit.file);
  sandbox.name = hit.name;
  sandbox.model = model;
  sandbox.compare = null;
  sandbox.tried = null;
  sandbox.raw = {}; // each component starts with the forms, not raw JSON
  sandbox.events = [];
  sandbox.values = sandboxSeed(hit.name, model, true);
  if (fromEntry && fromEntry.fiber) {
    sandbox.from = `${fromEntry.file.split('/').pop()}:${fromEntry.line}`;
    for (const [k, v] of Object.entries(fromEntry.fiber.memoizedProps)) if (k !== '__loc' && model.props.some(p => p.k === k)) sandbox.values[k] = { kind: typeof v === 'function' ? 'fn' : 'live', v };
  }
  if (model && model.def) {
    const range = funcRange(model.def.file, model.def.line) || { end: model.def.end + 1 };
    sel = { kind: kindOf(hit.name), use: null, built: { file: model.def.file, line: model.def.line, end: range.end - 1 },
      why: `<b>&lt;${esc(hit.name)}&gt;</b> in the sandbox: its whole definition. The controls on the right change its props.`, crumbs: '' };
    which = 'built';
    showCode();
  }
  sandboxRender();
  renderSandboxPanel();
}
// the props object the preview gets
function sandboxProps(values = sandbox.values) {
  const out = {};
  const P = pg();
  for (const p of (sandbox.model ? sandbox.model.props : [])) {
    const s = values[p.k];
    if (!s) continue;
    if (s.kind === 'value' || s.kind === 'live') out[p.k] = s.v;
    // an object prop documented with an onChange inside ({ value, onChange } for Item's toggle): data
    // cannot hold the function, so the sandbox supplies one that flips `value`, and logs it
    if (s.kind === 'value' && s.v && typeof s.v === 'object' && !Array.isArray(s.v) && 'value' in s.v && /onChange/.test(p.d || '')) {
      out[p.k] = { ...s.v, onChange: next => { sandbox.values[p.k] = { kind: 'value', v: { ...s.v, value: next } }; sandboxEvent(`${p.k}.onChange`, [next]); } };
    }
    else if (s.kind === 'color') out[p.k] = s.v;
    else if (s.kind === 'slot') {
      const sl = SLOTS[s.slot];
      out[p.k] = !sl ? undefined : sl.text ? sl.text : sl.els ? sl.els.map((x, i) => P.el(x.el, { ...x.props, key: i })) : P.el(sl.el, sl.props);
    }
    else if (s.kind === 'fn') out[p.k] = (...args) => sandboxEvent(p.k, args);
    else if (s.kind === 'code') {
      sandbox.codeErrors = sandbox.codeErrors || {};
      try {
        const fn = frame.contentWindow.Function(`"use strict"; return (${s.src});`)();
        if (typeof fn !== 'function') throw new Error('that is not a function');
        // a function that throws while drawing would break the preview: fall back to the default instead
        out[p.k] = (...args) => { try { return fn(...args); } catch (e) { sandbox.codeErrors[p.k] = `It threw while drawing: ${e.message} (shown blank)`; return undefined; } };
        delete sandbox.codeErrors[p.k];
      } catch (e) { sandbox.codeErrors[p.k] = 'Not valid: ' + e.message; }
    }
  }
  return out;
}
function sandboxEvent(k, args) {
  const shown = args.map(a => (a && a.nativeEvent ? 'event' : showValue(a))).join(', ');
  sandbox.events.unshift(`${k}(${shown})`);
  sandbox.events = sandbox.events.slice(0, 12);
  // controlled components: what they report becomes their new value, so they behave as in the app
  const has = name => sandbox.model.props.some(p => p.k === name);
  const a = args[0];
  if ((k === 'onChange' || k === 'onChangeText') && has('value') && (typeof a !== 'object' || a === null || Array.isArray(a))) sandbox.values.value = { kind: 'value', v: a };
  if (k === 'onChange' && has('values') && Array.isArray(a)) sandbox.values.values = { kind: 'value', v: a };
  if (k === 'onClose' && has('visible')) sandbox.values.visible = { kind: 'value', v: false };
  sandboxRender();
  renderSandboxPanel(true);
}
function sandboxRender() {
  const P = pg();
  if (!P || !sandbox.model) return;
  let variants = null;
  const c = sandbox.compare && sandbox.model.props.find(p => p.k === sandbox.compare);
  if (c) {
    const vals = c.type === 'bool' ? [false, true] : c.type === 'select' || c.type === 'number' ? c.options
      : c.type === 'color' ? ['primary', 'success', 'warning', 'error', 'dawn'].map(t => (P.colors() || {})[t]).filter(Boolean)
      : c.type === 'slot' ? Object.keys(SLOTS) : c.type === 'icon' ? ['add', 'checkmark', 'document-outline', 'megaphone-outline', 'people-outline', 'trash-outline'] : [];
    variants = vals.map(v => {
      const values = { ...sandbox.values, [c.k]: c.type === 'slot' ? { kind: 'slot', slot: v } : { kind: 'value', v } };
      return { label: `${c.k} = ${c.type === 'slot' ? v : JSON.stringify(v)}`, props: sandboxProps(values) };
    });
  }
  P.render({ name: sandbox.name, props: sandboxProps(), variants, bg: sandbox.bg, align: NATURAL.has(sandbox.name) ? 'flex-start' : 'stretch', rev: sandbox.rev || 0 });
  if (variants && variants.length > 1) setTimeout(() => checkSameCompare(c.k), 400);
  else if (sandbox.same) { sandbox.same = null; const n = document.getElementById('sbSame'); if (n) n.remove(); }
}
// the conditions around a prop's use in the component's own code: `{icon ? null : children}` -> to see
// children, icon must be empty; `legend === 'student'` -> legend must be 'student'
function guardTips(k) {
  const m = sandbox.model, def = m.def;
  const range = funcRange(def.file, def.line) || { end: def.end + 1 };
  const lines = (DATA.files[def.file] || '').split('\n');
  const names = new Set(m.props.map(p => p.k).filter(x => x !== k));
  const tips = [];
  const uses = new RegExp(`\\b${k}\\b`);
  for (let j = def.end; j < range.end - 1; j++) {
    if (!uses.test(lines[j]) || /^\s*\/\//.test(lines[j])) continue;
    const near = lines.slice(Math.max(def.end, j - 4), j + 1).join(' ');
    for (const mm of near.matchAll(/(!?)\b(\w+)\s*===?\s*'([^']+)'/g)) if (names.has(mm[2])) tips.push({ k: mm[2], v: mm[3], why: `line ${j + 1}` });
    const here = lines[j];
    for (const mm of here.matchAll(/(!?)\b(\w+)\s*\?\s*([^:]*?):\s*([^}]*)/g)) {
      if (!names.has(mm[2])) continue;
      const inYes = uses.test(mm[3]), inNo = uses.test(mm[4]);
      const wantOn = mm[1] ? inNo : inYes; // `icon ? null : children` -> children shows when icon is off
      if (inYes || inNo) tips.push({ k: mm[2], v: wantOn ? true : null, why: `line ${j + 1}: ${here.trim().slice(0, 50)}` });
    }
    for (const mm of near.matchAll(/(!?)\b(\w+)\s*&&/g)) if (names.has(mm[2])) tips.push({ k: mm[2], v: mm[1] ? null : true, why: `line ${j + 1}` });
  }
  return tips;
}
// every compared copy drawn the same? then the prop only matters together with another one: say so,
// and offer the other props its doc line names (an option like 'student', or a prop name)
function checkSameCompare(k) {
  const root = frame.contentDocument && frame.contentDocument.getElementById('pg');
  if (!root || sandbox.compare !== k) return;
  const blocks = [...root.querySelectorAll('[data-testid^="pg-variant-"]')];
  if (blocks.length < 2) return;
  const drawn = blocks.map(b => b.innerHTML);
  const same = drawn.every(h => h === drawn[0]);
  sandbox.same = same ? k : null;
  const row = [...document.querySelectorAll('#sandpanel .sbrow')].find(r => r.querySelector('.sbk b') && r.querySelector('.sbk b').textContent === k);
  const old = document.getElementById('sbSame');
  if (old) old.remove();
  if (!same || !row) return;
  const p = sandbox.model.props.find(x => x.k === k);
  const doc = (p && p.d) || '';
  const tips = [];
  for (const o of sandbox.model.props) {
    if (o.k === k) continue;
    const cur = sandbox.values[o.k] && sandbox.values[o.k].v;
    if (o.type === 'select') for (const opt of o.options) if (new RegExp(`\\b${opt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(doc) && opt !== cur) tips.push({ k: o.k, v: opt });
    if (o.type === 'bool' && new RegExp(`\\b${o.k}\\b`).test(doc) && !cur) tips.push({ k: o.k, v: true });
  }
  for (const g of guardTips(k)) {
    const o = sandbox.model.props.find(x => x.k === g.k);
    const cur = sandbox.values[g.k] && sandbox.values[g.k].v;
    let v = g.v;
    if (v === true) v = o.type === 'bool' ? true : o.type === 'select' ? o.options[0] : o.type === 'icon' ? 'add' : o.type === 'number' ? 1 : 'text';
    if ((v === null && !cur) || (v !== null && v === cur)) continue; // already that way
    if (!tips.some(t => t.k === g.k)) tips.push({ k: g.k, v, why: g.why });
  }
  const note = document.createElement('div');
  note.id = 'sbSame';
  note.className = 'note';
  note.innerHTML = `Every value of <code>${esc(k)}</code> draws the same with the other props as they are: it only matters together with another prop. Its doc line says when.`
    + (tips.length ? `<div class="tips">${tips.slice(0, 4).map(t => `<button class="tool" data-tip-k="${esc(t.k)}" data-tip-v="${esc(JSON.stringify(t.v))}" title="${esc(t.why || 'from its doc line')}">${t.v === null ? `clear ${esc(t.k)}` : `set ${esc(t.k)} = ${esc(JSON.stringify(t.v))}`}</button>`).join(' ')}</div>` : '');
  row.querySelector('.sbc').after(note); // right under the control, where the eye is
  note.querySelectorAll('[data-tip-k]').forEach(b => b.onclick = () => {
    const v = JSON.parse(b.dataset.tipV);
    if (v === null) delete sandbox.values[b.dataset.tipK]; else sandbox.values[b.dataset.tipK] = { kind: 'value', v };
    sandbox.rev = (sandbox.rev || 0) + 1;
    sandboxRender();
    renderSandboxPanel();
  });
}
// a value written the way the code writes it: { backgroundColor: '#E53935', padding: 12 }, [{ key: 'a' }]
function jsLiteral(v) {
  if (v === null || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (Array.isArray(v)) return `[${v.map(jsLiteral).join(', ')}]`;
  if (v && typeof v === 'object') {
    const parts = Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${jsLiteral(x)}`);
    return parts.length ? `{ ${parts.join(', ')} }` : '{}';
  }
  return String(v);
}
// the JSX a screen would write for what is on the preview now
function sandboxJsx() {
  const lines = [], m = sandbox.model;
  let children = '';
  const colorTokens = Object.entries(pg() ? pg().colors() : {});
  for (const p of m.props) {
    const s = sandbox.values[p.k];
    if (!s) continue;
    let v;
    if (s.kind === 'fn') v = p.k === 'onChange' ? '{key => setValue(key)}' : `{() => { /* ${p.k} */ }}`;
    else if (s.kind === 'code') v = `{${s.src}}`;
    else if (s.kind === 'slot') { const sl = SLOTS[s.slot]; if (!sl) continue; if (p.k === 'children') { children = sl.text || sl.jsx; continue; } v = sl.text ? `"${sl.text}"` : `{${sl.jsx}}`; }
    else {
      const x = s.v;
      if (x === undefined) continue;
      if (p.k === 'children' && typeof x === 'string') { children = x; continue; }
      if (x && x.$$typeof) v = '{<…/>}';
      else if (typeof x === 'object' && x !== null && !isPlain(x)) v = '{…}'; // elements / screen objects: not written out
      else if (typeof x === 'function') v = `{${x.name || 'fn'}}`;
      else if (typeof x === 'string') { const tok = p.type === 'color' && colorTokens.find(([, c]) => c === x); v = tok ? `{colors.${tok[0]}}` : `"${x}"`; }
      else if (x === true) v = '';
      else if (typeof x === 'number' || typeof x === 'boolean' || x === null) v = `{${x}}`;
      else v = `{${jsLiteral(x)}}`;
    }
    if (p.dflt !== undefined && s.kind !== 'fn' && JSON.stringify(s.v) === JSON.stringify(p.dflt)) continue; // the default: no need to write it
    lines.push(v === '' ? p.k : `${p.k}=${v}`);
  }
  const tag = m.name;
  const attrs = lines.map(l => '  ' + (l.length > 90 ? l.slice(0, 87) + '…' : l)).join('\n');
  return children ? `<${tag}${attrs ? '\n' + attrs + '\n' : ''}>${children}</${tag}>` : `<${tag}${attrs ? '\n' + attrs + '\n' : ' '}/>`;
}
function controlFor(p) {
  const s = sandbox.values[p.k];
  const cur = s && (s.kind === 'value' || s.kind === 'live' || s.kind === 'color') ? s.v : undefined;
  const shown = cur !== undefined ? cur : p.dflt;
  const id = `sb-${p.k}`;
  if (p.type === 'fn') return `<span class="d">${s && s.kind === 'fn' && s.v ? 'the screen\'s function; in the sandbox it is logged below' : 'logged below when it fires'}</span>`;
  if (s && s.kind === 'live' && (typeof s.v === 'function' || (s.v && s.v.$$typeof) || (typeof s.v === 'object' && s.v !== null && !isPlain(s.v)))) return `<span class="d">${esc(showValue(s.v))} (from the screen)</span> <button class="tool" data-reset="${p.k}">replace</button>`;
  if (p.type === 'code') {
    const src = s && s.kind === 'code' ? s.src : '';
    const err = sandbox.codeErrors && sandbox.codeErrors[p.k];
    return `<input type="text" data-sb="${p.k}" data-t="code" value="${esc(src)}" placeholder="${esc(p.dfltExpr || 'v => ...')} (the default)" spellcheck="false">
      <div class="d">A function: type an arrow function, e.g. <code>v =&gt; v + '%'</code> or <code>v =&gt; v.toFixed(1)</code>. Empty = the default.</div>
      ${err ? `<div class="use bad">${esc(err)}</div>` : ''}`;
  }
  if (p.type === 'optionKey') {
    const os = sandbox.values.options && Array.isArray(sandbox.values.options.v) ? sandbox.values.options.v : [];
    if (os.length && os.every(o => o && o.key !== undefined))
      return `<select data-sb="${p.k}" data-t="select"><option value="">(none picked)</option>${os.map(o => `<option value="${esc(String(o.key))}" ${String(o.key) === String(shown) ? 'selected' : ''}>${esc(String(o.key))}${o.label ? ' (' + esc(o.label) + ')' : ''}</option>`).join('')}</select>`;
    return `<input type="text" data-sb="${p.k}" data-t="text" value="${esc(shown ?? '')}">`;
  }
  if (p.type === 'bool') return `<label><input type="checkbox" id="${id}" data-sb="${p.k}" data-t="bool" ${shown ? 'checked' : ''}> ${shown ? 'true' : 'false'}</label>`;
  if (p.type === 'select') return `<select id="${id}" data-sb="${p.k}" data-t="select"><option value="">(not set)</option>${p.options.map(o => `<option ${o === shown ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (p.type === 'number') return `<input type="number" id="${id}" data-sb="${p.k}" data-t="number" value="${shown ?? ''}" list="${id}-l">${p.options.length ? `<datalist id="${id}-l">${p.options.map(o => `<option value="${o}">`).join('')}</datalist>` : ''}`;
  if (p.type === 'icon') return `<input type="text" id="${id}" data-sb="${p.k}" data-t="text" value="${esc(shown ?? '')}" list="sb-icons" placeholder="icon name">`;
  if (p.type === 'color') {
    const colors = Object.entries(pg() ? pg().colors() : {}).filter(([, c]) => typeof c === 'string' && /^#|^rgb/.test(c));
    const main = ['primary', 'success', 'warning', 'error', 'dawn', 'ink', 'inkMute', 'faint', 'card', 'page']
      .map(n => colors.find(([k]) => k === n)).filter(Boolean);
    const token = colors.find(([, c]) => c === shown);
    return `<div class="colorctl">
        <input type="color" data-sb="${p.k}" data-t="colorpick" value="${hex6(shown || '#325AA0')}" title="Pick any colour">
        <input type="text" class="hex" data-sb="${p.k}" data-t="colortext" value="${esc(shown || '')}" placeholder="not set: the default">
        ${shown ? `<button class="tool" data-clear="${p.k}" title="Back to the default">×</button>` : ''}
      </div>
      <div class="swatches">${main.map(([n, c]) => `<button class="swb${c === shown ? ' on' : ''}" data-swatch="${p.k}" data-c="${esc(c)}" title="colors.${esc(n)} ${esc(c)}" style="background:${esc(c)}"></button>`).join('')}
        <select data-sb="${p.k}" data-t="color" title="Every theme colour"><option value="">${token ? 'colors.' + esc(token[0]) : 'theme colours…'}</option>${colors.map(([n, c]) => `<option value="${esc(c)}">colors.${esc(n)} ${esc(c)}</option>`).join('')}</select></div>`;
  }
  if (p.type === 'slot') {
    if (s && (s.kind === 'live' || s.kind === 'value') && typeof s.v === 'string') return `<input type="text" data-sb="${p.k}" data-t="text" value="${esc(s.v)}"> <button class="tool" data-reset="${p.k}">parts</button>`;
    const slot = s && s.kind === 'slot' ? s.slot : 'none';
    return `<select data-sb="${p.k}" data-t="slot">${Object.keys(SLOTS).map(n => `<option ${n === slot ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  }
  if (p.type === 'json' && (p.k === 'style' || /Style$/.test(p.k)) && !(sandbox.raw && sandbox.raw[p.k])) {
    const flat = shown === undefined ? {} : flatStyle(shown) || {};
    return `<div class="styleed" data-sbstyle="${esc(p.k)}">${styleEditor(p.k, flat, sandbox.model)}</div>`;
  }
  if (p.type === 'json' && !(sandbox.raw && sandbox.raw[p.k])) {
    const v = shown;
    const structured = v !== undefined && v !== null && typeof v === 'object' && isPlain(v) && JSON.stringify(v).length < 6000;
    if (structured) return `<div class="dataed" data-sbdata="${esc(p.k)}">${dataEditor([], v)}</div>`;
    if (v === undefined && p.k !== 'style') return `<span class="d">not set</span> <button class="tool" data-raw="${esc(p.k)}">add as JSON</button>`;
  }
  if (p.type === 'json') {
    const text = shown === undefined ? '' : JSON.stringify(shown, null, 1);
    return `<textarea data-sb="${p.k}" data-t="json" rows="${Math.min(10, Math.max(2, text.split('\n').length))}" placeholder="JSON">${esc(text)}</textarea><button class="tool" data-apply-sb="${p.k}">Apply</button>`;
  }
  return `<input type="text" data-sb="${p.k}" data-t="text" value="${esc(shown ?? '')}">`;
}
function renderSandboxPanel(onlyLog) {
  const box = $('sandpanel');
  if (onlyLog && box.querySelector('#sbLog')) {
    box.querySelector('#sbLog').innerHTML = sandbox.events.map(x => `<div>${esc(x)}</div>`).join('') || '<span class="d">Tap the preview: callbacks show here.</span>';
    box.querySelector('#sbJsx').textContent = sandboxJsx();
    box.querySelectorAll('[data-sb]').forEach(el => { // refresh the controls a callback changed (value, visible)
      const s = sandbox.values[el.dataset.sb];
      if (s && (s.kind === 'value') && document.activeElement !== el && el.dataset.t !== 'json') {
        if (el.type === 'checkbox') el.checked = Boolean(s.v); else el.value = s.v ?? '';
      }
    });
    return;
  }
  const P = pg();
  const list = sandboxNames();
  const byFile = {};
  list.forEach(x => { (byFile[x.file] = byFile[x.file] || []).push(x.name); });
  const m = sandbox.model;
  const rows = m ? m.props.map(p => `
    <div class="sbrow">
      <div class="sbk"><b>${esc(p.k)}</b> ${p.via ? `<span class="via" title="Not a prop of ${esc(m.name)} itself: its ...${esc(p.rest)} collects it and passes it on">passed on to &lt;${esc(p.via)}&gt;</span>` : ''}<span class="d">${p.type === 'fn' ? 'callback' : p.type}${p.dflt !== undefined ? ` · default ${esc(JSON.stringify(p.dflt))}` : p.dfltExpr ? ` · default ${esc(p.dfltExpr)}` : ''}</span>
        ${p.type === 'json' ? `<button class="tool cmp" data-raw="${esc(p.k)}">${sandbox.raw && sandbox.raw[p.k] ? 'edit as a form' : 'edit as JSON'}</button>` : ''}
        ${['bool', 'select', 'number', 'color', 'slot', 'icon'].includes(p.type) ? `<button class="tool cmp${sandbox.compare === p.k ? ' on' : ''}" data-cmp="${p.k}" title="Draw one copy per value">${sandbox.compare === p.k ? 'stop comparing' : 'compare all'}</button>` : ''}</div>
      <div class="sbc">${controlFor(p)}</div>
      ${p.d ? `<div class="d">${esc(p.d)}</div>` : ''}
      ${usageLine(sandbox.name, p.k)}
    </div>`).join('') : '';
  box.innerHTML = `
    <div class="insp">
      <div class="sbhead">
        <select id="sbBg" title="Preview background"><option value="page" ${sandbox.bg === 'page' ? 'selected' : ''}>page background</option><option value="card" ${sandbox.bg === 'card' ? 'selected' : ''}>card background</option></select>
      </div>
      ${m ? `<div class="d">${sandbox.tried && sandbox.tried.at === sandbox.from ? `Showing the call at <b>${esc(sandbox.from)}</b>.${sandbox.tried.kept.length ? ` Variables there kept the current value: <code>${esc(sandbox.tried.kept.join(', '))}</code>.` : ''}`
        : sandbox.from ? `Started from the values on this screen (<b>${esc(sandbox.from)}</b>).` : 'Started from sample values.'}
        <button class="tool" id="sbReset">${sandbox.from ? 'use sample values' : 'reset'}</button></div>
      ${m.doc.text ? `<p class="doc">${esc(m.doc.text)}</p>` : ''}
      <h4>The JSX for this <button class="tool" id="sbCopy">Copy</button></h4>
      <pre class="styl" id="sbJsx">${esc(sandboxJsx())}</pre>
      <h4>Props (change one: the app frame redraws)</h4>
      ${m.rest ? `<div class="note">The signature ends with <code>...${esc(m.rest.name)}</code>: every prop not listed by name is collected there and passed on to <code>&lt;${esc(m.rest.target || '?')}&gt;</code>. Those props are at the bottom, marked "passed on".</div>` : ''}
      <div class="sbrows">${rows}</div>
      <h4>Callers: who writes &lt;${esc(m.name)}&gt; and what each passes (${callersOf(m.name).length})</h4>
      <div class="callers">${callersHtml(m.name, sandbox.tried ? null : null)}</div>
      <h4>Callbacks fired</h4>
      <div class="sblog" id="sbLog">${sandbox.events.map(x => `<div>${esc(x)}</div>`).join('') || '<span class="d">Tap the preview: callbacks show here.</span>'}</div>` : '<div class="d">Pick a component.</div>'}
    </div>
    <datalist id="sb-icons">${(P ? P.icons : []).map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
  const order = Object.values(byFile).flatMap(ns => ns.sort());
  $('sbbar').innerHTML = `<label for="sbPick">Component</label>
    <button class="tool" data-step="-1" title="Previous component" aria-label="Previous component">‹</button>
    <select id="sbPick">${Object.entries(byFile).map(([f, ns]) => `<optgroup label="${esc(f.replace('src/components/', ''))}">${ns.map(n => `<option ${n === sandbox.name ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>
    <button class="tool" data-step="1" title="Next component" aria-label="Next component">›</button>
    <span class="d">${order.length} to pick from</span>`;
  $('sbPick').onchange = ev => sandboxOpen(ev.target.value);
  $('sbbar').querySelectorAll('[data-step]').forEach(b => b.onclick = () => sandboxOpen(order[(order.indexOf(sandbox.name) + Number(b.dataset.step) + order.length) % order.length]));
  $('sbBg').onchange = ev => { sandbox.bg = ev.target.value; sandboxRender(); };
  if (!m) return;
  wireCallers(box);
  wireDataEditors(box);
  wireStyleEditors(box);
  box.querySelectorAll('[data-raw]').forEach(b => b.onclick = () => { sandbox.raw = sandbox.raw || {}; sandbox.raw[b.dataset.raw] = !sandbox.raw[b.dataset.raw]; renderSandboxPanel(); });
  $('sbReset').onclick = () => { sandbox.tried = null; sandbox.values = sandboxSeed(sandbox.name, m, false); sandbox.from = ''; sandbox.rev = (sandbox.rev || 0) + 1; sandboxRender(); renderSandboxPanel(); };
  $('sbCopy').onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(sandboxJsx()) : Promise.reject()).then(() => toast('JSX copied'), () => toast('Copy is not allowed here'));
  box.querySelectorAll('[data-cmp]').forEach(b => b.onclick = () => { sandbox.compare = sandbox.compare === b.dataset.cmp ? null : b.dataset.cmp; sandboxRender(); renderSandboxPanel(); });
  box.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => { delete sandbox.values[b.dataset.reset]; renderSandboxPanel(); sandboxRender(); });
  // a prop taken away re-mounts the preview: what the component kept inside (a TextInput's last text,
  // an animation's position) must not survive and hide the change
  const set = (k, s) => {
    if (s === null) { delete sandbox.values[k]; sandbox.rev = (sandbox.rev || 0) + 1; } else sandbox.values[k] = s;
    sandboxRender();
    box.querySelector('#sbJsx').textContent = sandboxJsx();
  };
  box.querySelectorAll('[data-sb]').forEach(el => {
    const k = el.dataset.sb, t = el.dataset.t;
    if (t === 'json') return;
    const read = () => {
      if (t === 'bool') { const lab = el.parentNode.lastChild; if (lab && lab.nodeType === 3) lab.textContent = ` ${el.checked}`; return set(k, { kind: 'value', v: el.checked }); }
      if (t === 'slot') return set(k, el.value === 'none' ? null : { kind: 'slot', slot: el.value });
      if (t === 'color') { set(k, el.value ? { kind: 'color', v: el.value } : null); return renderSandboxPanel(); }
      if (t === 'colorpick') { set(k, { kind: 'color', v: el.value }); const tx = el.parentNode.querySelector('.hex'); if (tx) tx.value = el.value; return; }
      if (t === 'colortext') { if (el.value === '' ) return set(k, null); if (/^#[0-9a-f]{3,8}$|^rgba?\(/i.test(el.value.trim())) set(k, { kind: 'color', v: el.value.trim() }); return; }
      if (t === 'number') return set(k, el.value === '' ? null : { kind: 'value', v: Number(el.value) });
      if (t === 'code') {
        set(k, el.value.trim() === '' ? null : { kind: 'code', src: el.value.trim() });
        // the error can come while compiling (now) or while the preview draws (a moment later)
        const show = () => {
          const row = el.closest('.sbc'), err = sandbox.codeErrors && sandbox.codeErrors[k];
          let note = row.querySelector('.use.bad');
          if (err && !note) { note = document.createElement('div'); note.className = 'use bad'; row.appendChild(note); }
          if (note) { note.textContent = err || ''; note.hidden = !err; }
        };
        show();
        setTimeout(show, 250);
        return;
      }
      if (t === 'select') return set(k, el.value === '' ? null : { kind: 'value', v: el.value });
      // an empty `value` is "" (an empty, controlled box: the placeholder shows), not "not set"
      if (el.value === '' && k === 'value') return set(k, { kind: 'value', v: '' });
      return set(k, el.value === '' ? null : { kind: 'value', v: el.value });
    };
    el.addEventListener(['text', 'number', 'code', 'colorpick', 'colortext'].includes(t) ? 'input' : 'change', read);
  });
  box.querySelectorAll('[data-swatch]').forEach(b => b.onclick = () => { set(b.dataset.swatch, { kind: 'color', v: b.dataset.c }); renderSandboxPanel(); });
  box.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { set(b.dataset.clear, null); renderSandboxPanel(); });
  box.querySelectorAll('[data-apply-sb]').forEach(b => b.onclick = () => {
    const k = b.dataset.applySb, ta = box.querySelector(`textarea[data-sb="${k}"]`);
    if (!ta.value.trim()) return set(k, null);
    try { set(k, { kind: 'value', v: looseParse(ta.value) }); } catch (err) { toast('Could not read it: ' + err.message); }
  });
}
// App | Components | Logic | Native: the switch above the app
function setAppMode(m) {
  const wasLogic = typeof logic !== 'undefined' && logic.on;
  sandbox.on = m === 'components';
  logic.on = m === 'logic';
  const wasNative = native.on;
  native.on = m === 'native';
  const other = sandbox.on || logic.on || native.on; // the inspector's boxes and tabs step aside
  document.querySelectorAll('#appmode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === m)));
  $('phone').classList.toggle('sandbox', other);
  $('phone').classList.toggle('solo', sandbox.on);
  document.body.classList.toggle('solo', sandbox.on);
  $('sbbar').hidden = !sandbox.on;
  fit();
  $('tabs').hidden = other;
  $('sandpanel').hidden = !sandbox.on;
  $('logicpanel').hidden = !logic.on;
  $('nativepanel').hidden = !native.on;
  if (!native.on) $('hitboxes').innerHTML = '';
  ['below', 'datapanel', 'findpanel'].forEach(id => { if (other) $(id).hidden = true; });
  $('layer').hidden = other;
  $('mode').hidden = other;
  $('modehint').innerHTML = sandbox.on ? 'Clicks <b>press</b> the component, as in the app. Its callbacks are logged on the right.'
    : logic.on ? 'The app keeps running: clicks <b>press</b>. Every call it makes is recorded; ↻ calls reads them again.'
    : native.on ? 'The app keeps running: clicks <b>press</b>. Pick an export on the right to read it or light up what it draws.' : '';
  const P = pg();
  if (!P) return;
  if (native.on) { P.close(); rescan(); renderNative(); return; }
  if (wasNative && m === 'app') { P.close(); setTab('inspect'); rescan(); return; }
  if (logic.on) {
    P.close();
    if (!logic.name) {
      // start with the function the current screen leaned on most among the data-shaping ones
      const c = [...callsMap().values()].filter(x => /src\/logic\/(teaching|stats)\.js$/.test(x.file) && x.recent.length).sort((a, b) => b.count - a.count)[0];
      if (c) return logicOpen(c.file, c.name);
    }
    return logic.name ? logicOpen(logic.file, logic.name, logic.picked >= 0 ? logic.picked : null) : renderLogicPanel();
  }
  if (wasLogic && !sandbox.on) { setTab('inspect'); rescan(); return; }
  if (sandbox.on) {
    P.open();
    if (!Object.keys(P.colors()).length) { setTimeout(() => { if (sandbox.on) renderSandboxPanel(); }, 120); }
    const picked = selKey.startsWith('e:') ? found.entries.get(selKey.slice(2)) : null;
    const known = picked && sandboxNames().some(x => x.name === picked.name);
    sandboxOpen(known ? picked.name : sandbox.name || 'Segmented', known ? picked : null);
  } else {
    P.close();
    setTab('inspect');
    rescan();
  }
}
document.querySelectorAll('#appmode button').forEach(b => b.onclick = () => setAppMode(b.dataset.a));
