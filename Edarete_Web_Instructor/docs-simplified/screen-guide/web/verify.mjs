// Drives the built index.html in a headless browser: every screen at both widths, every key part,
// no console errors, then the toggles, server states and the Components / Logic / Native views.
// Run: npm run build && npm run verify      (once: npx playwright install chromium)
//   SHOTS=<folder>  also save screenshots there
//   BROWSER=webkit  run in Safari's engine instead of Chromium (once: npx playwright install webkit)
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

const PAGE = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html')).href;
const SHOTS = process.env.SHOTS;
const failures = [];
const fail = m => { failures.push(m); console.log('  FAIL', m); };

const browser = await playwright[process.env.BROWSER || 'chromium'].launch();
const page = await browser.newPage({ viewport: { width: 1680, height: 1000 } });
let where = 'start';
let expectErrors = false;
page.on('console', m => { if (m.type() === 'error' && !expectErrors) fail(`${where}: console ${m.text().slice(0, 300)}`); });
page.on('pageerror', e => fail(`${where}: page error ${e.message.slice(0, 300)}`));
const requests = [];
page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });

const settled = () => page.waitForFunction(() => { const s = document.getElementById('status'); return s.hidden || s.classList.contains('bad'); }, null, { timeout: 40000 });
const shot = async name => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };
async function openScreen(key) {
  await page.evaluate(k => showScreen(k), key);
  await settled();
  return page.evaluate(() => (document.getElementById('status').hidden ? '' : document.getElementById('status').textContent));
}

await page.goto(PAGE);
await settled();
const keys = await page.evaluate(() => DATA.screens.map(s => s.key));
let reached = 0, partsOk = 0, partsAll = 0, nativeDom = 0;
for (const dev of ['desktop', 'phone']) {
  await page.click(`#device [data-d="${dev}"]`).catch(() => {});
  await settled();
  for (const key of keys) {
    where = `${key}@${dev}`;
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(key)) continue;
    if (await page.evaluate(([k, d]) => { const s = DATA.screens.find(x => x.key === k); return s.device && s.device !== d; }, [key, dev])) continue;
    // through the pill, as a person would
    await page.click(`nav.screens button[data-k="${key}"]`);
    await settled();
    const bad = await page.evaluate(() => (document.getElementById('status').hidden ? '' : document.getElementById('status').textContent));
    if (bad) { fail(`${where}: ${bad}`); continue; }
    // the screen's last wait is on the page
    const target = await page.evaluate(() => { const w = [...screen_().flow].reverse().find(s => s[0] === 'wait'); return !w || !!doc().querySelector(`[data-testid="${w[1]}"]`); function screen_() { return screen; } });
    if (!target) fail(`${where}: its own screen is not there`);
    reached++;
    await page.click('#layer [data-l="parts"]');
    const count = await page.evaluate(() => screen.parts.length);
    for (let i = 0; i < count; i++) {
      partsAll++;
      let live = await page.evaluate(i => !!found.parts[i], i);
      if (!live) { await page.click(`.card[data-n="${i + 1}"] h3`); await page.waitForTimeout(450); live = await page.evaluate(i => !!found.parts[i], i); }
      const r = await page.evaluate(i => {
        const p = screen.parts[i], ok = l => !l || (DATA.files[l.file] !== undefined && l.line >= 1 && l.line <= DATA.files[l.file].split('\n').length);
        const live = found.parts[i] && found.parts[i].entry;
        return { title: p.title, id: p.how + ':' + p.val, use: ok(p.use) && p.use.line > 1 && ok(live), built: ok(p.built) };
      }, i);
      if (!live) fail(`${where}: part ${i + 1} "${r.title}" (${r.id}) is not on screen`);
      if (!r.use || !r.built) fail(`${where}: part ${i + 1} "${r.title}" has a bad file:line`);
      if (live && r.use && r.built) partsOk++;
    }
    nativeDom += await page.evaluate(() => found.shown.filter(e => isNative(e.file)).length > 0 ? 1 : 0);
  }
}
console.log(`screen runs reached ${reached}, key parts resolved ${partsOk}/${partsAll}, runs with native DOM elements ${nativeDom}`);

// ---- the rest, on desktop ----
await page.click('#device [data-d="desktop"]');
await settled();
const check = async (name, fn) => { where = name; try { const v = await fn(); if (v === false) fail(name); else console.log('  ok', name, typeof v === 'string' ? `(${v})` : ''); } catch (e) { fail(`${name}: ${e.message.split('\n')[0]}`); } };
const text = () => page.evaluate(() => doc().body.innerText);
const frameWidth = () => page.evaluate(() => frame.contentWindow.innerWidth);

await openScreen('home');
await check('desktop frame draws the sidebar', async () => (await frameWidth()) === 1280 && page.evaluate(() => !!doc().querySelector('.nav-sidebar')));
await shot('01-home-desktop');
await check('Screen JSX and All JSX box elements', async () => {
  await page.click('#layer [data-l="screen"]');
  const a = await page.locator('#boxes .box').count();
  await page.click('#layer [data-l="all"]');
  const b = await page.locator('#boxes .box').count();
  return a > 0 && b > a ? `${a} / ${b}` : false;
});
await check('click in the app: Used, Built and DOM (native) lines', async () => {
  await page.click('#layer [data-l="screen"]');
  await page.evaluate(() => pickEntry([...found.entries.values()].find(e => e.name === 'GlanceRing').id));
  await page.click('#which [data-w="built"]');
  const built = await page.textContent('#path');
  await page.click('#which [data-w="native"]');
  const dom = await page.textContent('#path') + ' ' + await page.textContent('#range');
  await shot('02-inspector-native-dom');
  return /GlanceRing/.test(built) && /native\//.test(dom) ? `${built} | ${dom}` : false;
});
await check('a <View> opens native/components.js as Built', async () => {
  const f = await page.evaluate(() => { const e = [...found.entries.values()].find(e => e.name === 'View' && !isNative(e.file)); const d = definitionOf(e.name, e.file); return d && `${d.file}:${d.line}`; });
  return /native\/components\.js/.test(f || '') ? f : false;
});
await check('Native DOM layer', async () => {
  await page.click('#layer [data-l="native"]');
  const n = await page.locator('#boxes .box').count();
  await shot('03-native-dom-layer');
  return n > 10 ? `${n} boxes` : false;
});
await check('Native view: every file, line links, light up, navigation tree', async () => {
  await page.click('#appmode [data-a="native"]');
  const files = await page.locator('#nativepanel details.nfile').count();
  await page.click('#nativepanel [data-light]:not([disabled]) >> nth=0');
  const lit = await page.locator('#hitboxes .box').count();
  await page.click('#nativepanel summary:has-text("navigation.js")');
  const tree = await page.textContent('#nativepanel pre.styl');
  await page.click('#nativepanel details[open] .nitem button.at >> nth=0');
  const p = await page.textContent('#path');
  await shot('04-native-view');
  const broken = await page.evaluate(() => DATA.native.flatMap(f => f.items.filter(i => !(i.line >= 1 && i.line <= DATA.files[f.file].split('\n').length))).length);
  await page.click('#appmode [data-a="app"]');
  return files === 12 && lit > 0 && /Tabs/.test(tree) && /native/.test(p) && !broken ? `${files} files, ${lit} lit` : false;
});
await openScreen('home');
await check('Data tab: flow and raw log', async () => {
  await page.click('#tabs [data-p="data"]');
  const flow = await page.textContent('#datapanel');
  await shot('05-data-flow');
  await page.click('#dataView [data-v="log"]');
  const log = await page.textContent('#datapanel');
  await page.click('#dataView [data-v="flow"]');
  await page.click('#tabs [data-p="inspect"]');
  return /teaching\/home/.test(flow) && /homeModel/.test(flow) && /auth\/sessionRestored/.test(log) && /AsyncStorage/.test(log);
});
await check('Find tab', async () => {
  await page.click('#tabs [data-p="find"]');
  await page.click('#findpanel button:has-text("createPortal")');
  const n = await page.locator('#findpanel .hits button').count();
  await page.click('#tabs [data-p="inspect"]');
  return n > 0 ? `${n} lines` : false;
});
await check('component sandbox: every component draws', async () => {
  await page.click('#appmode [data-a="components"]');
  await page.waitForTimeout(500);
  const names = await page.evaluate(() => sandboxNames().map(x => x.name));
  const broken = [];
  for (const n of names) {
    await page.evaluate(n => sandboxOpen(n), n);
    await page.waitForTimeout(150);
    if (/Could not draw/.test(await text())) broken.push(n);
  }
  await page.evaluate(() => sandboxOpen('Segmented'));
  await page.waitForTimeout(300);
  await shot('06-sandbox');
  await page.click('#appmode [data-a="app"]');
  if (broken.length) console.log('    cannot draw:', broken.join(', '));
  return broken.length ? false : `${names.length} components`;
});
await openScreen('home');
await check('Logic view: real calls and a live result, native/style included', async () => {
  await page.click('#appmode [data-a="logic"]');
  await page.waitForTimeout(600);
  const first = await page.textContent('#logicpanel');
  await page.evaluate(() => logicOpen('src/native/style.js', 'toCss'));
  await page.waitForTimeout(400);
  const css = await page.textContent('#logicpanel');
  await shot('07-logic');
  await page.click('#appmode [data-a="app"]');
  return /Result/.test(first) && /toCss/.test(css) && /Result/.test(css);
});
await check('phone width: bottom tab bar', async () => {
  await page.click('#device [data-d="phone"]');
  await settled();
  await shot('08-home-phone');
  return (await frameWidth()) === 390 && page.evaluate(() => !!doc().querySelector('.nav-bottombar'));
});
await check('dark mode: page and app', async () => {
  await page.click('.theme [data-t="dark"]');
  await settled();
  await page.click('#device [data-d="desktop"]');
  await settled();
  const bg = await page.evaluate(() => frame.contentWindow.getComputedStyle(doc().querySelector('[data-testid="home-screen"]')).backgroundColor);
  await shot('09-home-dark');
  await page.click('.theme [data-t="light"]');
  await settled();
  const light = await page.evaluate(() => frame.contentWindow.getComputedStyle(doc().querySelector('[data-testid="home-screen"]')).backgroundColor);
  await page.click('.theme [data-t="system"]');
  await settled();
  return bg !== light ? `${bg} / ${light}` : false;
});
const NET = { loading: /./, error: /Request failed \(500\)/, empty: /No |Nothing|0 / , offline: /Cannot reach the server/, expired: /session has expired/i };
for (const [net, re] of Object.entries(NET)) {
  await check(`server state ${net}`, async () => {
    await openScreen('courses');
    await page.selectOption('#net', net);
    await settled();
    if (net === 'offline') await page.waitForTimeout(1500);
    const t = await text();
    if (net === 'loading') return page.evaluate(() => !!doc().querySelector('[data-testid="state-loading"]'));
    await shot(`10-server-${net}`);
    return re.test(t) ? t.replace(/\s+/g, ' ').match(new RegExp(`.{0,20}(${re.source}).{0,20}`, re.flags))?.[0] : false;
  });
  await page.selectOption('#net', 'normal');
  await settled();
}
await openScreen('login');
await shot('11-login-desktop');
await openScreen('item-menu');
await shot('12-item-menu');
await openScreen('student-work');
await shot('13-student-work');

if (requests.length) fail(`the page asked the network for: ${[...new Set(requests)].slice(0, 5).join(' ')}`);
await browser.close();
console.log(failures.length ? `\n${failures.length} failure(s)` : '\nall checks passed');
process.exitCode = failures.length ? 1 : 0;
