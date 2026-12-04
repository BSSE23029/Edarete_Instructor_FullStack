// bundleApp() -> the app (src/App.js) as one browser script for the guide's app frame.
// Run directly (node bundle.mjs) it writes app.test.html, the bare app, for a quick look.
import esbuild from 'esbuild';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(WEB, '../../..'); // Edarete_Web_Instructor
const APP_NM = path.join(ROOT, 'node_modules');
const SRC = path.join(ROOT, 'src');
const babel = createRequire(import.meta.url)('@babel/core');

// Every JSX element in src/ gets one more prop: __loc="src/file.js:start:end:Name", the lines of its
// opening tag and its tag name. React keeps props on its fibers, so the guide page can walk from any
// pixel in the app up to the exact JSX that drew it. src/native is stamped too, so the walk also
// finds the real <div> / <span> that View, Text and the rest turn into.
function stampPlugin({ types: t }) {
  const nameOf = n => (n.type === 'JSXIdentifier' ? n.name
    : n.type === 'JSXMemberExpression' ? `${nameOf(n.object)}.${n.property.name}` : null);
  return {
    visitor: {
      JSXOpeningElement(p, state) {
        const name = nameOf(p.node.name);
        if (!name || name === 'Fragment' || name === 'React.Fragment' || !p.node.loc) return;
        const { start, end } = p.node.loc;
        p.node.attributes.push(t.jsxAttribute(t.jsxIdentifier('__loc'),
          t.stringLiteral(`${state.opts.rel}:${start.line}:${end.line}:${name}`)));
      },
    },
  };
}
// Logic mode: every exported function of src/logic, src/store, src/api, src/theme and the style
// translator src/native/style.js goes through
// __guideTrace (trace.js), which keeps its recent calls (callApi and saveMarks in src/store included).
// Hooks (use*), components (Capitalised) and generator functions (none left in src/) are left alone.
//   export function f(a, b) { ... }   ->  export function f(...args) { return trace('file', 'f', this, args, __guide_f); }
//                                         function __guide_f(a, b) { ... }        (both hoisted, as before)
//   export const f = (a) => ...       ->  export const f = wrap('file', 'f', (a) => ...)
const TRACED = /^src\/((logic|store|api|theme)\/|native\/style\.js$)/;
function tracePlugin({ types: t }) {
  const skip = name => /^use[A-Z]/.test(name) || /^[A-Z]/.test(name);
  return {
    visitor: {
      ExportNamedDeclaration(p, state) {
        const rel = state.opts.rel;
        if (!TRACED.test(rel)) return;
        const d = p.node.declaration;
        if (p.node._guideTraced) return; // the wrapper this plugin just made: do not wrap it again
        if (t.isFunctionDeclaration(d) && d.id && !d.generator && !skip(d.id.name)) {
          const name = d.id.name, inner = t.identifier(`__guide_${name}`);
          const orig = t.functionDeclaration(inner, d.params, d.body, false, d.async);
          const args = t.identifier('args');
          const call = t.callExpression(
            t.logicalExpression('||', t.memberExpression(t.identifier('globalThis'), t.identifier('__guideTrace')),
              t.arrowFunctionExpression([t.identifier('f'), t.identifier('n'), t.identifier('s'), t.identifier('a'), t.identifier('o')],
                t.callExpression(t.memberExpression(t.identifier('o'), t.identifier('apply')), [t.identifier('s'), t.identifier('a')]))),
            [t.stringLiteral(rel), t.stringLiteral(name), t.thisExpression(), args, inner]);
          const wrapper = t.functionDeclaration(t.identifier(name), [t.restElement(args)], t.blockStatement([t.returnStatement(call)]));
          const exp = t.exportNamedDeclaration(wrapper, []);
          exp._guideTraced = true;
          p.replaceWithMultiple([exp, orig]);
          p.skip();
          return;
        }
        if (t.isVariableDeclaration(d)) {
          for (const v of d.declarations) {
            if (!t.isIdentifier(v.id) || skip(v.id.name)) continue;
            if (!(t.isArrowFunctionExpression(v.init) || t.isFunctionExpression(v.init)) || v.init.generator) continue;
            v.init = t.callExpression(
              t.logicalExpression('||', t.memberExpression(t.identifier('globalThis'), t.identifier('__guideWrap')),
                t.arrowFunctionExpression([t.identifier('f'), t.identifier('n'), t.identifier('fn')], t.identifier('fn'))),
              [t.stringLiteral(rel), t.stringLiteral(v.id.name), v.init]);
          }
        }
      },
    },
  };
}
const stamp = {
  name: 'guide-stamp',
  setup(b) {
    b.onLoad({ filter: /[\\/]src[\\/].*\.js$/ }, a => { // either separator: Windows paths use \
      if (!a.path.startsWith(SRC + path.sep)) return undefined;
      const rel = path.relative(ROOT, a.path).split(path.sep).join('/');
      const { code } = babel.transformSync(fs.readFileSync(a.path, 'utf8'), {
        filename: a.path, babelrc: false, configFile: false, retainLines: true,
        parserOpts: { plugins: ['jsx'] }, plugins: [[stampPlugin, { rel }], [tracePlugin, { rel }]],
      });
      return { contents: code, loader: 'jsx' };
    });
  },
};

// the stand-ins (see shims/), and native.css turned into a <style> tag inside the app's script
const stubs = {
  name: 'guide-stubs',
  setup(b) {
    const swap = (filter, file) => b.onResolve({ filter }, a =>
      a.importer.startsWith(SRC + path.sep) ? { path: path.join(WEB, 'shims', file) } : undefined);
    swap(/config\/env$/, 'env.js'); // src/config/env.js reads .env: never bundle it
    swap(/api\/client$/, 'client.js'); // the real module, but send() answers from the sample data
    swap(/(native|^\.)\/async-storage$/, 'async-storage.js');
    b.onResolve({ filter: /^REAL_CLIENT$/ }, () => ({ path: path.join(SRC, 'api/client.js') }));
    b.onLoad({ filter: /\.css$/ }, a => ({
      contents: `const s = document.createElement('style'); s.textContent = ${JSON.stringify(fs.readFileSync(a.path, 'utf8'))}; document.head.appendChild(s);`,
      loader: 'js',
    }));
  },
};

export async function bundleApp({ minify = true, entry = path.join(WEB, 'entry.js') } = {}) {
  const out = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify,
    keepNames: true, // the inspector shows component and function names, not minified ones
    legalComments: 'none',
    logLevel: 'warning',
    jsx: 'automatic',
    loader: { '.js': 'jsx', '.png': 'dataurl' },
    nodePaths: [APP_NM],
    alias: { react: path.join(APP_NM, 'react'), 'react-dom': path.join(APP_NM, 'react-dom') },
    define: {
      // React's development build: it hands React DevTools' overrideProps to the hook the page
      // installs, which is how the guide edits a prop live
      'process.env.NODE_ENV': '"development"',
      'import.meta.env': '{"BASE_URL":"/"}', // no VITE_* values: .env files are never read
    },
    plugins: [stubs, stamp],
  });
  return out.outputFiles[0].text;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const js = await bundleApp({ minify: false });
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{height:100%;margin:0}#root{display:flex;flex-direction:column;height:100%}</style>
<script>window.__GUIDE_START__ = new URLSearchParams(location.search).get('start') || 'in';</script></head>
<body><div id="root"></div><script>${js.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
  fs.writeFileSync(path.join(WEB, 'app.test.html'), html);
  console.log('app.test.html', Math.round(html.length / 1024), 'KB');
}
