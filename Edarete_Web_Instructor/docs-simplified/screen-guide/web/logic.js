// ---------- Logic mode: the app's functions (src/logic, src/store, src/api, src/theme), one at a time ----------
// Pick a function: its doc and whole definition, the calls the running app made (arguments in, result
// out, recorded by trace.js), its arguments as controls that start from a real call, the result of
// calling it again live, and every place in src/ that calls it with what it passes.
const LOGIC_DIRS = /^src\/(logic|store|api|theme)\//;
// functions that change the app's data or move it somewhere: they run only when asked (Run)
const SIDE_EFFECT = /^(add|update|delete|reset|post|mark|decide|save|open|go|remember|load|seed|assign|callApi|send|apiCall$)/;
let logic = { name: null, file: null, args: [], picked: 0, out: null, auto: true };

function logicFunctions() {
  const out = [];
  for (const f of Object.keys(DATA.files).filter(f => LOGIC_DIRS.test(f)).sort()) {
    DATA.files[f].split('\n').forEach((l, i) => {
      const m = l.match(/^export (?:async )?function (\w+)\s*\(/) || l.match(/^export const (\w+) = (?:async )?(?:\(|\w+\s*=>|function\b)/);
      const name = m && m[1];
      if (!name || /^use[A-Z]/.test(name) || /^[A-Z]/.test(name)) return;
      out.push({ file: f, name, line: i + 1 });
    });
  }
  return out;
}
const callsMap = () => (frame.contentWindow && frame.contentWindow.__GUIDE_CALLS__) || new Map();
const callsOf = (file, name) => callsMap().get(`${file}|${name}`) || { count: 0, recent: [] };
// the parameter list: `(a, b = 2, { x, y } = {})` or `request =>` -> [{ name, raw, dflt }]
function logicParams(def) {
  const text = (DATA.files[def.file] || '').split('\n').slice(def.line - 1, def.line + 30).join('\n');
  const after = text.slice(text.indexOf(def.name) + def.name.length);
  const single = after.match(/^\s*=\s*(async\s+)?(\w+)\s*=>/);
  if (single) return [{ name: single[2], raw: single[2] }];
  const open = after.indexOf('(');
  if (open < 0) return [];
  let depth = 0, i = open, q = null;
  for (; i < after.length; i++) {
    const ch = after[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch) && --depth === 0) break;
  }
  return splitTop(after.slice(open + 1, i)).filter(Boolean).map(raw => {
    // the default starts at the first `=` outside braces: `{ decimals = 2 } = {}` -> head `{ decimals = 2 }`
    let d = 0, at = -1;
    for (let j = 0; j < raw.length; j++) {
      const ch = raw[j];
      if ('([{'.includes(ch)) d++;
      else if (')]}'.includes(ch)) d--;
      else if (ch === '=' && d === 0 && raw[j + 1] !== '>' && !'=!<>'.includes(raw[j - 1])) { at = j; break; }
    }
    const eq = at >= 0 ? [null, raw.slice(0, at), raw.slice(at + 1)] : null;
    const head = (eq ? eq[1] : raw).trim();
    return { name: head.startsWith('{') ? head.replace(/\s+/g, ' ') : head.replace(/^\.\.\./, '...'), raw, dflt: eq ? eq[2].trim() : undefined, destructured: head.startsWith('{') };
  });
}
const cloneArg = v => (v !== undefined && isPlain(v) ? JSON.parse(JSON.stringify(v)) : v); // plain data is copied; screen objects stay as they are
function logicOpen(file, name, callIdx) {
  logic.file = file; logic.name = name; logic.out = null;
  const rec = callsOf(file, name).recent;
  logic.picked = callIdx != null ? callIdx : rec.length ? 0 : -1;
  const params = logicParams({ file, name, line: logicFunctions().find(f => f.file === file && f.name === name).line });
  logic.params = params;
  logic.args = logic.picked >= 0 ? rec[logic.picked].args.map(cloneArg) : params.map(() => undefined);
  logic.auto = !SIDE_EFFECT.test(name);
  logic.tried = null;
  const line = lineIn(file, new RegExp(`^export (async )?(function ${name}\\b|const ${name}\\b)`));
  const range = funcRange(file, line) || { end: line + 1 };
  let end = range.end - 1;
  const lines = DATA.files[file].split('\n');
  while (end > line && !lines[end - 1].trim()) end--;
  sel = { kind: 'View', use: null, built: { file, line, end }, why: `<b>${esc(name)}</b> in <code>${esc(file)}</code>: its whole definition.`, crumbs: '' };
  which = 'built';
  showCode();
  renderLogicPanel();
  if (logic.auto) logicRun();
}
// call it in the app's frame, without recording the call
async function logicRun() {
  const mods = frame.contentWindow && frame.contentWindow.__GUIDE_MODULES__;
  const fn = mods && mods[logic.file] && mods[logic.file][logic.name];
  if (typeof fn !== 'function') { logic.out = { error: 'not callable here' }; return renderLogicResult(); }
  const t0 = performance.now();
  try {
    let v = frame.contentWindow.__GUIDE_QUIET__(() => fn(...logic.args));
    if (v && typeof v.then === 'function') v = await Promise.race([v, new Promise((_, no) => setTimeout(() => no(new Error('no answer within 3 s')), 3000))]);
    logic.out = { value: v, ms: performance.now() - t0 };
  } catch (e) { logic.out = { error: e.message, ms: performance.now() - t0 }; }
  renderLogicResult();
}
// a value as a tree: objects and lists fold, the first levels open
function tree(v, depth = 0, seen = new WeakSet()) {
  if (v === null) return '<span class="t-num">null</span>';
  if (v === undefined) return '<span class="t-com">undefined</span>';
  if (typeof v === 'string') return `<span class="t-str">${esc(JSON.stringify(v.length > 300 ? v.slice(0, 300) + '…' : v))}</span>`;
  if (typeof v === 'number' || typeof v === 'boolean') return `<span class="t-num">${v}</span>`;
  if (typeof v === 'function') return `<span class="t-fn">ƒ ${esc(v.name || '')}()</span>`;
  if (v && v.$$typeof) return '<span class="t-tag">&lt;element&gt;</span>';
  if (typeof v !== 'object') return esc(String(v));
  if (seen.has(v)) return '<span class="t-com">(seen above)</span>';
  seen.add(v);
  if (v instanceof frame.contentWindow.Date || v instanceof Date) return `<span class="t-str">${esc(v.toISOString ? v.toISOString() : String(v))}</span>`;
  if (v instanceof Map || (frame.contentWindow && v instanceof frame.contentWindow.Map)) v = Object.fromEntries(v);
  const isArr = Array.isArray(v);
  const keys = isArr ? v.map((_, i) => i) : Object.keys(v);
  if (!keys.length) return isArr ? '[]' : '{}';
  if (depth > 6) return isArr ? `[${keys.length} items]` : '{…}';
  const shown = keys.slice(0, 60);
  const head = isArr ? `[${keys.length} item${keys.length === 1 ? '' : 's'}]` : `{ ${keys.slice(0, 4).join(', ')}${keys.length > 4 ? ', …' : ''} }`;
  return `<details${depth < 1 ? ' open' : ''}><summary>${esc(head)}</summary><div class="tv">${shown.map(k => `<div><span class="t-key">${esc(String(k))}</span>: ${tree(v[k], depth + 1, seen)}</div>`).join('')}${keys.length > 60 ? `<div class="d">+${keys.length - 60} more</div>` : ''}</div></details>`;
}
function argControl(i) {
  const p = logic.params[i] || { name: `argument ${i + 1}` };
  const v = logic.args[i];
  if (v === undefined) return `<span class="d">not passed${p.dflt ? ` (default <code>${esc(p.dflt)}</code>)` : ''}</span> <input type="text" class="argtext" data-arg="${i}" data-t="loose" placeholder="type a value: 12, 'text', { a: 1 }">`;
  if (typeof v === 'string') return `<input type="text" class="argtext" data-arg="${i}" data-t="str" value="${esc(v)}">`;
  if (typeof v === 'number') return `<input type="number" class="argtext" data-arg="${i}" data-t="num" value="${v}">`;
  if (typeof v === 'boolean') return `<label><input type="checkbox" data-arg="${i}" data-t="bool" ${v ? 'checked' : ''}> ${v}</label>`;
  if (v === null) return `<input type="text" class="argtext" data-arg="${i}" data-t="loose" value="" placeholder="null">`;
  if (isPlain(v) && JSON.stringify(v).length < 6000) return `<div class="dataed" data-sbdata="${i}">${dataEditor([], v)}</div><button class="tool" data-argjson="${i}">edit as text</button>`;
  if (isPlain(v)) return `<textarea class="argjson" data-arg="${i}" rows="6">${esc(JSON.stringify(v, null, 1))}</textarea><button class="tool" data-applyarg="${i}">Apply</button>`;
  return `<span class="d">${esc(showValue(v))}: an object from the screen (it holds functions), passed as it is</span>`;
}
function logicJs() {
  const a = logic.args.map(v => (v === undefined ? 'undefined' : typeof v === 'function' ? (v.name || 'fn') : isPlain(v) ? jsLiteral(v) : '…'));
  while (a.length && a[a.length - 1] === 'undefined') a.pop();
  const one = `${logic.name}(${a.join(', ')})`;
  return one.length <= 90 ? one : `${logic.name}(\n  ${a.map(x => (x.length > 300 ? x.slice(0, 297) + '…' : x)).join(',\n  ')}\n)`;
}
function renderLogicResult() {
  const box = document.getElementById('lgResult');
  if (!box) return;
  const o = logic.out;
  const rec = logic.picked >= 0 ? callsOf(logic.file, logic.name).recent[logic.picked] : null;
  let same = '';
  if (o && !o.error && rec && !rec.error && !rec.pending) {
    try { same = JSON.stringify(o.value) === JSON.stringify(rec.result) ? '<span class="tag ok">same as the screen got</span>' : '<span class="tag">different from the screen\'s call</span>'; } catch (e) { same = ''; }
  }
  box.innerHTML = !o ? `<span class="d">${logic.auto ? 'Running…' : 'Press Run: this function changes the app\'s data or moves it.'}</span>`
    : o.error ? `<div class="use bad">It threw: ${esc(o.error)}</div>`
    : `<div class="d">returned in ${o.ms < 1 ? '<1' : Math.round(o.ms)} ms ${same}</div><div class="tree">${tree(o.value)}</div>`;
  const js = document.getElementById('lgJs');
  if (js) js.textContent = logicJs();
}
// what a call's result becomes, from the text before it on its line: `const rows = f(` -> "rows",
// `return f(` -> "returned", `label={f(` -> "the label prop", `x: f(` -> "x"
function intoOf(before) {
  const m = before.match(/(?:const|let|var)\s+([\w$]+|\{[^}]*\}|\[[^\]]*\])\s*=\s*(?:await\s+)?$/) || before.match(/([\w$]+)\s*=\s*(?:await\s+)?$/);
  if (m) return m[1].replace(/\s+/g, ' ');
  if (/\breturn\s*(?:await\s+)?$/.test(before) || /=>\s*$/.test(before)) return 'returned';
  const prop = before.match(/([\w$]+)=\{\s*$/);
  if (prop) return `the ${prop[1]} prop`;
  const key = before.match(/([\w$]+):\s*$/);
  return key ? key[1] : null;
}
// why a call is there: the comment just above it, else the first line of the comment above the
// function that holds it (every function in src/ opens with one)
function purposeOf(file, line) {
  const lines = (DATA.files[file] || '').split('\n');
  const above = [];
  for (let j = line - 2; j >= 0 && /^\s*\/\//.test(lines[j]); j--) above.unshift(lines[j].replace(/^\s*\/\/\s?/, ''));
  if (above.length) return above.join(' ').replace(/\s+/g, ' ');
  const r = funcRange(file, line);
  if (!r) return null;
  // the comment block above the function, first line that is not a "---------- x ----------" banner
  const block = [];
  for (let j = r.start - 2; j >= 0 && /^\s*\/\//.test(lines[j]); j--) block.unshift(lines[j].replace(/^\s*\/\/\s?/, ''));
  return block.find(l => l.trim() && !/^-{3,}/.test(l.trim())) || null;
}
// one call site as a card: where, inside which function, what it is for, what its result becomes,
// and (with `params`) the arguments written there; `tryIt` adds a "try this call" button
const callerHtml = (c, params, tryIt) => `<div class="caller"><div class="ch"><button class="at" data-cfile="${esc(c.file)}" data-cline="${c.line}" data-cend="${c.endLine}">${esc(c.file.replace('src/', ''))}:${c.line}</button><span class="d">in ${esc(c.fn || 'the module')}${c.into ? ` → <b>${esc(c.into)}</b>` : ''}</span>
  ${tryIt ? `<button class="tool" data-trycall="${esc(c.file)}:${c.line}">try this call</button>` : ''}</div>
  <code class="cl">${esc(c.code.length > 110 ? c.code.slice(0, 108) + '…' : c.code)}</code>
  ${c.purpose ? `<div class="why">${esc(c.purpose.length > 160 ? c.purpose.slice(0, 158) + '…' : c.purpose)}</div>` : ''}
  ${params ? `<div class="attrs">${c.args.map((a, i) => `<span class="a"><b>${esc((params[i] || {}).name || '#' + (i + 1))}</b> ${esc(a.length > 60 ? a.slice(0, 58) + '…' : a)}</span>`).join(' ') || '<span class="d">no arguments</span>'}</div>` : ''}</div>`;
// call sites: every `name(...)` in src/ (not the definition), with the arguments written there
const fnCallerCache = {};
function fnCallers(name, file) {
  if (fnCallerCache[file + name]) return fnCallerCache[file + name];
  // a function the file does not export can only be called from inside that file
  const local = !defIndex()[name] || defIndex()[name].file !== file;
  const out = [];
  const re = new RegExp(`(^|[^.\\w$])${name}\\s*\\(`, 'g');
  for (const f of Object.keys(DATA.files).sort()) {
    if (local && f !== file) continue;
    const text = DATA.files[f];
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      const at = m.index + m[1].length;
      const lineStart = text.lastIndexOf('\n', at) + 1;
      const lineText = text.slice(lineStart, text.indexOf('\n', at));
      if (/^\s*\/\//.test(lineText) || /\bfunction\s*$/.test(text.slice(lineStart, at)) || /export (async )?function\s*$/.test(text.slice(lineStart, at))) continue;
      if (new RegExp(`^(export )?const ${name}\\b`).test(lineText)) continue;
      const open = text.indexOf('(', at);
      let depth = 0, i = open, q = null;
      for (; i < text.length; i++) {
        const ch = text[i];
        if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
        if (ch === "'" || ch === '"' || ch === '`') q = ch;
        else if ('([{'.includes(ch)) depth++;
        else if (')]}'.includes(ch) && --depth === 0) break;
      }
      const args = splitTop(text.slice(open + 1, i)).filter(Boolean).map(x => x.replace(/\s+/g, ' '));
      const line = text.slice(0, at).split('\n').length;
      out.push({ file: f, line, endLine: text.slice(0, i).split('\n').length, args, fn: enclosing(f, line), into: intoOf(text.slice(lineStart, at)), purpose: purposeOf(f, line), code: lineText.trim() });
    }
  }
  return (fnCallerCache[file + name] = out);
}
function renderLogicPanel() {
  const box = $('logicpanel');
  const fns = logicFunctions();
  const byFile = {};
  fns.forEach(f => { (byFile[f.file] = byFile[f.file] || []).push(f); });
  const calls = callsMap();
  const opt = f => { const c = calls.get(`${f.file}|${f.name}`); return `<option value="${esc(f.file + '|' + f.name)}" ${f.file === logic.file && f.name === logic.name ? 'selected' : ''}>${esc(f.name)}${c && c.count ? `  ×${c.count}` : ''}</option>`; };
  let body = '<div class="d">Pick a function. The numbers are how many times the app called each one so far.</div>';
  if (logic.name) {
    const def = { file: logic.file, line: lineIn(logic.file, new RegExp(`^export (async )?(function ${logic.name}\\b|const ${logic.name}\\b)`)) };
    def.end = sigEnd(def.file, def.line);
    const doc = docOf(def);
    const rec = callsOf(logic.file, logic.name);
    const callers = fnCallers(logic.name, logic.file);
    const usage = logic.params.map((p, i) => {
      const vals = {};
      callers.forEach(c => { if (c.args[i] !== undefined) vals[c.args[i]] = (vals[c.args[i]] || 0) + 1; });
      const list = Object.entries(vals).sort((a, b) => b[1] - a[1]);
      return list.length ? `<div class="use">passed by ${list.reduce((s, x) => s + x[1], 0)} of ${callers.length}: ${list.slice(0, 4).map(([v, n]) => `<code>${esc(v.length > 40 ? v.slice(0, 38) + '…' : v)}</code>${n > 1 ? ` ×${n}` : ''}`).join(', ')}</div>` : callers.length ? `<div class="use none">no caller passes it: the default applies</div>` : '';
    });
    body = `
      <h3>${esc(logic.name)}<span class="d"> · ${esc(logic.file.replace('src/', ''))}</span></h3>
      ${doc.text ? `<p class="doc">${esc(doc.text)}</p>` : ''}
      <h4>Calls the app made (${rec.count} so far)</h4>
      ${rec.recent.length ? `<div class="calls">${rec.recent.map((r, i) => `<button class="callrow${i === logic.picked ? ' on' : ''}" data-call="${i}"><b>#${i + 1}</b> ${esc(logicJsOf(logic.name, r.args).slice(0, 80))} <span class="d">→ ${esc(r.error ? 'threw: ' + r.error : r.pending ? 'waiting' : showValue(r.result).slice(0, 40))}</span></button>`).join('')}</div>`
        : `<div class="d">Not called on this screen yet. Open a screen that uses it (callers below), or type the arguments.</div>`}
      <h4>Arguments ${logic.picked >= 0 ? `(from call #${logic.picked + 1}; change one and it runs again)` : ''}</h4>
      <div class="sbrows">${logic.params.map((p, i) => `
        <div class="sbrow"><div class="sbk"><b>${esc(p.name)}</b>${p.dflt ? `<span class="d"> · default ${esc(p.dflt)}</span>` : ''}</div>
          <div class="sbc">${argControl(i)}</div>
          ${doc.props[p.name] ? `<div class="d">${esc(doc.props[p.name])}</div>` : p.destructured ? `<div class="d">${p.name.replace(/[{}]/g, '').split(',').map(k => k.trim().split(/\s*=/)[0]).filter(k => doc.props[k]).map(k => `<b>${esc(k)}</b> ${esc(doc.props[k])}`).join('<br>')}</div>` : ''}
          ${usage[i] || ''}
        </div>`).join('') || '<span class="d">no arguments</span>'}</div>
      <h4>The call <button class="tool" id="lgCopy">Copy</button> ${logic.auto ? '' : '<button class="tool open" id="lgRun">Run</button>'}</h4>
      <pre class="styl" id="lgJs">${esc(logicJs())}</pre>
      <h4>Result</h4>
      <div id="lgResult"></div>
      ${rec.recent[logic.picked] && !rec.recent[logic.picked].error ? `<details class="got"><summary>What the screen got from call #${logic.picked + 1}</summary><div class="tree">${tree(rec.recent[logic.picked].result)}</div></details>` : ''}
      <h4>Callers: who calls ${esc(logic.name)} and with what (${callers.length})</h4>
      <div class="callers">${callers.map(c => callerHtml(c, logic.params, true)).join('') || '<span class="d">Nothing in src/ calls it by name (it may be passed along as a value).</span>'}</div>`;
  }
  box.innerHTML = `<div class="insp">
    <div class="sbhead"><select id="lgPick"><option value="">Pick a function…</option>${Object.entries(byFile).map(([f, list]) => `<optgroup label="${esc(f.replace('src/', ''))}">${list.map(opt).join('')}</optgroup>`).join('')}</select>
      <button class="tool" id="lgRefresh" title="Read the calls again (after using the app)">↻ calls</button></div>
    ${body}</div>`;
  $('lgPick').onchange = ev => { if (ev.target.value) { const [f, n] = ev.target.value.split('|'); logicOpen(f, n); } };
  $('lgRefresh').onclick = () => (logic.name ? logicOpen(logic.file, logic.name, logic.picked >= 0 ? logic.picked : null) : renderLogicPanel());
  if (!logic.name) return;
  renderLogicResult();
  box.querySelectorAll('[data-call]').forEach(b => b.onclick = () => logicOpen(logic.file, logic.name, Number(b.dataset.call)));
  const rerun = () => { renderLogicResult(); if (logic.auto) logicRun(); else { logic.out = null; renderLogicResult(); } };
  box.querySelectorAll('[data-arg]').forEach(el => {
    const i = Number(el.dataset.arg), t = el.dataset.t;
    const read = () => {
      if (t === 'bool') logic.args[i] = el.checked;
      else if (t === 'num') logic.args[i] = el.value === '' ? undefined : Number(el.value);
      else if (t === 'str') logic.args[i] = el.value;
      else if (t === 'loose') { if (el.value.trim() === '') return; try { logic.args[i] = looseParse(el.value); } catch (e) { logic.args[i] = el.value; } renderLogicPanel(); }
      rerun();
    };
    el.addEventListener(t === 'bool' ? 'change' : t === 'loose' ? 'change' : 'input', read);
  });
  box.querySelectorAll('[data-applyarg]').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.applyarg), ta = box.querySelector(`textarea[data-arg="${i}"]`);
    try { logic.args[i] = looseParse(ta.value); rerun(); } catch (e) { toast('Could not read it: ' + e.message); }
  });
  box.querySelectorAll('[data-argjson]').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.argjson), cell = b.closest('.sbc');
    cell.innerHTML = `<textarea class="argjson" data-arg="${i}" rows="8">${esc(JSON.stringify(logic.args[i], null, 1))}</textarea><button class="tool" data-applyarg2="${i}">Apply</button>`;
    cell.querySelector('[data-applyarg2]').onclick = () => { try { logic.args[i] = looseParse(cell.querySelector('textarea').value); renderLogicPanel(); rerun(); } catch (e) { toast('Could not read it: ' + e.message); } };
  });
  wireDataEditors(box, { get: k => logic.args[Number(k)], set: (k, v) => { logic.args[Number(k)] = v; rerun(); } });
  if ($('lgRun')) $('lgRun').onclick = () => logicRun();
  $('lgCopy').onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(logicJs()) : Promise.reject()).then(() => toast('Call copied'), () => toast('Copy is not allowed here'));
  wireCallers(box);
  box.querySelectorAll('[data-trycall]').forEach(b => b.onclick = () => {
    const key = b.dataset.trycall, at = key.lastIndexOf(':');
    const c = fnCallers(logic.name, logic.file).find(x => x.file === key.slice(0, at) && x.line === Number(key.slice(at + 1)));
    if (!c) return;
    const kept = [];
    c.args.forEach((a, i) => { const lit = literalOf(a); if (lit !== undefined) logic.args[i] = lit; else kept.push(a); });
    logic.picked = -1;
    renderLogicPanel();
    if (kept.length) toast(`Variables kept their current value: ${kept.join(', ').slice(0, 80)}`);
    rerun();
    sel = Object.assign({}, sel, { use: { file: c.file, line: c.line, end: c.endLine } });
    which = 'use';
    showCode();
  });
}
const logicJsOf = (name, args) => `${name}(${(args || []).map(v => (v === undefined ? 'undefined' : typeof v === 'function' ? (v.name || 'fn') : isPlain(v) ? jsLiteral(v) : '…')).join(', ')})`;

// ---------- why a function is its own function ----------
// Every function src/ exports, by name: { file, line } (the last one wins on a name clash)
let defIndexCache = null;
function defIndex() {
  if (defIndexCache) return defIndexCache;
  defIndexCache = {};
  for (const f of Object.keys(DATA.files)) DATA.files[f].split('\n').forEach((l, i) => {
    const m = l.match(/^export (?:default )?(?:async )?function (\w+)\s*\(/) || l.match(/^export const (\w+) = /);
    if (m) defIndexCache[m[1]] = { file: f, line: i + 1 };
  });
  return defIndexCache;
}
// a function's one-line summary: the text of a "---------- name: what ----------" banner above it,
// else the first comment line above it that is not a parameter line
function summaryOf(file, line) {
  const lines = (DATA.files[file] || '').split('\n');
  const block = [];
  for (let j = line - 2; j >= 0 && /^\s*\/\//.test(lines[j]); j--) block.unshift(lines[j].replace(/^\s*\/\/\s?/, ''));
  const banner = block.map(l => l.match(/^-{3,}\s*(?:[\w.]+:\s*)?(.*?)\s*-{3,}\s*$/)).find(m => m && m[1]);
  if (banner) return banner[1];
  return block.find(l => l.trim() && !/^-{3,}/.test(l.trim()) && !/^\s/.test(l)) || null;
}
// the React hook a position sits inside, if any: useMemo / useEffect / useCallback (by paren depth)
function insideHook(body, at) {
  const re = /\b(useMemo|useEffect|useCallback)\s*\(/g;
  let m, hit = null;
  while ((m = re.exec(body)) && m.index < at) {
    let depth = 0;
    for (let i = body.indexOf('(', m.index); i < at; i++) { if (body[i] === '(') depth++; else if (body[i] === ')') depth--; }
    if (depth > 0) hit = m[1];
  }
  return hit;
}
const HOOK_NOTE = { useMemo: 'kept until its input changes', useEffect: 'runs after the data arrives', useCallback: 'the same function every render' };
// the top-level functions of one file, exported or not: { name: { file, line } }
function localDefs(file) {
  const out = {};
  (DATA.files[file] || '').split('\n').forEach((l, i) => {
    const m = l.match(/^(?:export )?(?:default )?(?:async )?function (\w+)\s*\(/) || l.match(/^(?:export )?const (\w+) = (?:async )?(?:\(|[\w$]+\s*=>|function\b)/);
    if (m) out[m[1]] = { file, line: i + 1 };
  });
  return out;
}
// the steps a function bundles: the calls in its body to other functions of src/ (its own file's
// or any exported one), in order; comment lines are not code
function stepsOf(file, name, line) {
  const d = Object.assign({}, defIndex(), localDefs(file));
  const r = funcRange(file, line || (d[name] || {}).line || 1);
  if (!r) return [];
  const lines = DATA.files[file].split('\n');
  const body = lines.slice(r.start, r.end).map(l => (/^\s*\/\//.test(l) ? '' : l)).join('\n');
  const seen = new Set(), out = [];
  const re = /(^|[^.\w$])([a-zA-Z_$][\w$]*)\s*\(/g;
  let m;
  while ((m = re.exec(body))) {
    const callee = m[2];
    if (callee === name || seen.has(callee) || !d[callee] || /^[A-Z]/.test(callee)) continue;
    seen.add(callee);
    const at = m.index + m[1].length, lineText = body.slice(body.lastIndexOf('\n', at) + 1, body.indexOf('\n', at));
    out.push({ name: callee, def: d[callee], summary: summaryOf(d[callee].file, d[callee].line), code: lineText.trim(), hook: insideHook(body, at) });
  }
  return out;
}
// every screen that ends up using a function: its callers, and through a hook or helper that
// wraps it (useCourses -> useHome) their callers too -> [{ file, via: ['useCourses'] }]
function usersOf(name, file, via = [], seen = new Set()) {
  // a component is used as JSX: <Name ...> (only inside its own file when the file does not export it)
  if (/^[A-Z]/.test(name)) {
    const exported = defIndex()[name] && defIndex()[name].file === file;
    const out = [];
    for (const f of Object.keys(DATA.files).sort()) {
      if (!exported && f !== file) continue;
      DATA.files[f].split('\n').forEach((l, i) => {
        if (new RegExp(`<${name}[\\s/>]|<${name}$`).test(l)) out.push({ file: f, fn: enclosing(f, i + 1), line: i + 1, endLine: i + 1, via });
      });
    }
    return out;
  }
  if (seen.has(name)) return [];
  seen.add(name);
  const out = [];
  for (const c of fnCallers(name, file)) {
    const wrapper = c.fn && defIndex()[c.fn] && !/^src\/screens\//.test(c.file) && /^src\/(hooks|logic|store|api|theme|components)\//.test(c.file);
    if (wrapper && c.fn !== name) out.push(...usersOf(c.fn, c.file, [...via, c.fn], seen));
    else out.push({ file: c.file, fn: c.fn, line: c.line, endLine: c.endLine, via });
  }
  return out;
}
// the box: what the function bundles, who uses it, and what it saves them
function whyHtml(name, file, line) {
  const steps = stepsOf(file, name, line);
  const users = usersOf(name, file);
  const screens = [...new Map(users.map(u => [u.file + '|' + u.fn, u])).values()];
  const files = new Set(screens.map(u => u.file)).size;
  // the state it keeps: React hooks in its own body (a plain call could not hold these)
  const r = funcRange(file, line || 1);
  const own = r ? DATA.files[file].split('\n').slice(r.start, r.end).filter(l => !/^\s*\/\//.test(l)).join('\n') : '';
  const kept = ['useState', 'useReducer', 'useRef', 'useEffect', 'useMemo', 'useCallback', 'useSelector', 'useFocusEffect']
    .map(h => [h, (own.match(new RegExp(`\\b${h}\\s*\\(`, 'g')) || []).length]).filter(([, n]) => n);
  if ((!steps.length && !kept.length) || !screens.length) return '';
  const short = f => f.replace('src/', '').replace(/\.js$/, '');
  return `<summary>Why ${esc(name)} is a function of its own</summary>
    <p class="d">${screens.length > 1
      ? `It does ${steps.length} step${steps.length === 1 ? '' : 's'} for ${screens.length} places in ${files} file${files === 1 ? '' : 's'}, so none of them repeats ${steps.length === 1 ? 'it' : 'them'} (without it: ${steps.length * screens.length} copies).`
      : `It is used in one place; its ${steps.length} step${steps.length === 1 ? '' : 's'} live here so that place stays short and this part can be read and tested on its own.`}</p>
    ${kept.length ? `<p class="d">It uses React hooks, so it has to be a hook or component and cannot be a plain call that returns data: ${kept.map(([h, n]) => `<span class="tag">${h}${n > 1 ? ` ×${n}` : ''}</span>`).join(' ')}</p>` : ''}
    <ol class="steps">${steps.map(s => `<li><button class="at" data-cfile="${esc(s.def.file)}" data-cline="${s.def.line}" data-cend="${s.def.line}">${esc(s.name)}</button>
      ${s.hook ? `<span class="tag" title="${esc(HOOK_NOTE[s.hook])}">in ${s.hook}: ${esc(HOOK_NOTE[s.hook])}</span>` : ''}
      ${s.summary ? `<div class="why">${esc(s.summary)}</div>` : ''}<code class="cl">${esc(s.code.length > 100 ? s.code.slice(0, 98) + '…' : s.code)}</code></li>`).join('')}</ol>
    <p class="d">Used by:</p>
    <div class="users">${screens.map(u => `<button class="at" data-cfile="${esc(u.file)}" data-cline="${u.line}" data-cend="${u.endLine}">${esc(short(u.file))}${u.fn ? ` · ${esc(u.fn)}` : ''}</button>${u.via.length ? `<span class="d"> via ${esc(u.via.join(' → '))}</span>` : ''}`).join('<br>')}</div>`;
}
