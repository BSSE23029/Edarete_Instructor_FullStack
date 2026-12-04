// Builds docs-simplified/screen-guide/index.html: the instructor web app running live from its own
// code, next to that code. Run: npm run build (in docs-simplified/screen-guide/web).
//
// What goes into the page:
//   the app bundle (bundle.mjs)    runs inside the app frame
//   every src/ file                the code pane (the app bundle carries each JSX element's line)
//   SCREENS (guide_spec.mjs)       how to reach each screen, its key parts, and for each part the
//                                  line where it is USED and where it is BUILT (worked out here)
//   NATIVE (native_spec.mjs)       the notes on src/native, with the line of every export
//   the Inter font                 the app's own @fontsource/inter files
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleApp } from './bundle.mjs';
import { SCREENS } from './guide_spec.mjs';
import { NATIVE } from './native_spec.mjs';

const WEB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(WEB, '../../..');
const OUT = path.resolve(WEB, '..', 'index.html');

// ---- every source file, by its repo path ----
const SRC = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|css)$/.test(e.name) && !/config[\\/]env\.js$/.test(p)) // settings: never copied
      SRC[path.relative(ROOT, p).split(path.sep).join('/')] = fs.readFileSync(p, 'utf8');
  }
})(path.join(ROOT, 'src'));

const lineOf = (rel, needle) => {
  const text = SRC[rel] || '';
  const i = text.indexOf(needle);
  return i < 0 ? null : text.slice(0, i).split('\n').length;
};

// file and line where a testID is set: the exact string first, then a template (`row-${...}`)
function findTestID(tid, prefer = []) {
  const files = [...prefer, ...Object.keys(SRC).filter(f => !prefer.includes(f))];
  for (const pat of [`testID="${tid}"`, `data-testid="${tid}"`, `testID={'${tid}'}`, `'${tid}'`, `"${tid}"`])
    for (const f of files) if (SRC[f]?.includes(pat)) return [f, lineOf(f, pat)];
  const parts = tid.split('-');
  for (let k = parts.length - 1; k > 0; k--) {
    const pre = '`' + parts.slice(0, k).join('-') + '-${';
    for (const f of files) if (SRC[f]?.includes(pre)) return [f, lineOf(f, pre)];
  }
  return [null, null];
}

// one-line entries of the file's StyleSheet.create({...}), by name
function stylesBlock(rel) {
  const text = SRC[rel] || '';
  const i = text.indexOf('StyleSheet.create({');
  const out = {};
  if (i < 0) return out;
  for (const ln of text.slice(i).split('\n').slice(1)) {
    const m = ln.match(/^\s+(\w+): (\{.*\}),?\s*(\/\/.*)?$/);
    if (m) out[m[1]] = ln.trim().replace(/,$/, '');
  }
  return out;
}
function stylesNear(rel, line, span) {
  const lines = (SRC[rel] || '').split('\n').slice(line - 1, line - 1 + span).join('\n');
  const keys = [...new Set([...lines.matchAll(/styles\.(\w+)/g)].map(m => m[1]))];
  const block = stylesBlock(rel);
  return keys.filter(k => block[k]).map(k => block[k]).slice(0, 6);
}
// lines from a definition to the next top-level definition (max 60)
function funcSpan(rel, line) {
  const lines = SRC[rel].split('\n');
  for (let j = line; j < Math.min(lines.length, line + 60); j++)
    if (/^(export |function |const styles|\/\/ -{5})/.test(lines[j])) return Math.max(line, j);
  return Math.min(lines.length, line + 60);
}
// the kind tag from the title's brackets: "Search (TextField search)" -> TextInput
function kindOf(title) {
  const label = (title.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
  const table = [['TextField', 'TextInput'], ['MarkInput', 'TextInput'], ['Composer', 'TextInput'], ['Button', 'Pressable'],
    ['Fab', 'Pressable'], ['BandIcon', 'Pressable'], ['Segmented', 'Pressable'], ['ChoiceChips', 'Pressable'], ['Item', 'Pressable'],
    ['Chart', 'Chart'], ['Histogram', 'Chart'], ['Glance', 'Chart'], ['Meter', 'Chart'], ['Text', 'Text']];
  for (const [k, kind] of table) if (label.includes(k) || title.startsWith(k)) return kind;
  if (/ring|Ring/.test(title)) return 'Chart';
  return 'View';
}

const problems = [];
const screens = SCREENS.map(sc => {
  const parts = sc.parts.map(([where, title, built, note, opts = {}], i) => {
    const [how, val] = [where.slice(0, where.indexOf(':')), where.slice(where.indexOf(':') + 1)];
    let use = [null, null];
    if (opts.use) use = [opts.use[0], lineOf(...opts.use)];
    else if (how === 'id') use = findTestID(val, [sc.file]);
    else if (how === 'pre')
      for (const f of [sc.file, ...Object.keys(SRC)]) {
        const l = lineOf(f, '`' + val + '${') || lineOf(f, `'${val}' +`);
        if (l) { use = [f, l]; break; }
      }
    else if (how === 'text')
      for (const f of [sc.file, built && built[0]].filter(Boolean)) {
        const l = lineOf(f, val);
        if (l) { use = [f, l]; break; }
      }
    if (!use[0] || !use[1]) { problems.push(`${sc.key} part ${i + 1}: no line uses ${where}`); use = [sc.file, 1]; }
    let def = null;
    if (built) {
      const l = lineOf(...built);
      if (!l) problems.push(`${sc.key} part ${i + 1}: ${built[1]} not found in ${built[0]}`);
      else {
        const end = funcSpan(built[0], l);
        def = { file: built[0], line: l, end, styles: stylesNear(built[0], l, end - l + 1) };
      }
    }
    return {
      n: i + 1, on: opts.on, title, note, how, val, kind: kindOf(title), testID: how === 'id' ? val : '',
      use: { file: use[0], line: use[1], end: use[1] + 5, styles: stylesNear(use[0], use[1], 6) },
      built: def,
    };
  });
  const { flow, start, device, key, title, route, file } = sc;
  if (!SRC[file]) problems.push(`${key}: no file ${file}`);
  return { key, title, route, file, start: start || 'in', device, flow, parts };
});

// src/native: every file and every export has a note, and each note points at a real line
const native = NATIVE.map(f => {
  if (!SRC[f.file]) problems.push(`native: no file ${f.file}`);
  const items = f.items.map(([name, needle, note, draws]) => {
    const line = lineOf(f.file, needle);
    if (!line) problems.push(`native ${f.file}: line not found for ${name}`);
    return { name, line: line || 1, note, draws: !!draws };
  });
  // every `export function x` / `export const x` has an item
  for (const m of (SRC[f.file] || '').matchAll(/^export (?:default )?(?:async )?(?:function|const|class) (\w+)/gm))
    if (!items.some(i => i.name === m[1])) problems.push(`native ${f.file}: no note for export ${m[1]}`);
  return { file: f.file, replaces: f.replaces, how: f.how, items };
});
for (const f of Object.keys(SRC).filter(f => f.startsWith('src/native/')))
  if (!native.some(n => n.file === f)) problems.push(`native: ${f} has no notes`);

// the app's Inter files (src/main.js imports the same weights), as @font-face rules for the frame
const FONT_DIR = path.join(ROOT, 'node_modules/@fontsource/inter/files');
const fontCss = [300, 400, 500, 600, 700].map(n =>
  `@font-face{font-family:Inter;font-weight:${n};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(FONT_DIR, `inter-latin-${n}-normal.woff2`)).toString('base64')}) format("woff2")}`).join('');

const appJs = (await bundleApp()).replace(/<\/script/gi, '<\\/script');
const data = { screens, native, files: SRC, fontCss }; // no absolute paths: the page works out its own
const tpl = fs.readFileSync(path.join(WEB, 'template.html'), 'utf8');
const html = tpl
  .replace('/*__RUNTIME__*/', () => fs.readFileSync(path.join(WEB, 'runtime.js'), 'utf8')
    .replace('/*__SANDBOX__*/', () => fs.readFileSync(path.join(WEB, 'sandbox.js'), 'utf8'))
    .replace('/*__LOGIC__*/', () => fs.readFileSync(path.join(WEB, 'logic.js'), 'utf8'))
    .replace('/*__FLOW__*/', () => fs.readFileSync(path.join(WEB, 'flow.js'), 'utf8'))
    .replace('/*__NATIVE__*/', () => fs.readFileSync(path.join(WEB, 'native.js'), 'utf8')))
  .replace('/*__DATA__*/null', () => JSON.stringify(data).replace(/<\//g, '<\\/'))
  .replace('/*__APP__*/', () => appJs);
fs.writeFileSync(OUT, html);

problems.forEach(p => console.log('  !!', p));
if (problems.length) process.exitCode = 1;
console.log(`screens ${screens.length}, parts ${screens.reduce((n, s) => n + s.parts.length, 0)}, native exports ${native.reduce((n, f) => n + f.items.length, 0)}, files ${Object.keys(SRC).length}`);
console.log(`${path.relative(ROOT, OUT)} ${Math.round(html.length / 1024)} KB`);
