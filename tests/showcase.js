const { chromium } = require('playwright');
const fs = require('fs');
const URL = 'http://127.0.0.1:8765/';
const OUT = __dirname + '/shots/showcase-';
async function shot(w, h, time, setup, file) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, timezoneId: 'Australia/Sydney', isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const seed = fs.readFileSync(__dirname + '/state-2pm.json', 'utf8');
  await ctx.addInitScript(s => { if (!sessionStorage.getItem('x')) { localStorage.setItem('sundial.v1', s); sessionStorage.setItem('x', 1); } }, seed);
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(time) });
  await p.goto(URL); await p.waitForSelector('.home, .night');
  await setup(p); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + file, animations: 'disabled' });
  await b.close();
}
(async () => {
  const kids = JSON.parse(fs.readFileSync(__dirname + '/state-2pm.json', 'utf8')).family.kids;
  const [kit, pip] = kids.map(k => k.id);
  await shot(1024, 768, '2026-12-28T13:40:00+11:00', async p => {
    await p.evaluate(() => { const t = __sundial.state().today = null; });
    await p.evaluate(() => { __sundial.render(); const S = __sundial.state(); S.today.bub = true; S.today.bubAt = Date.now() - 3600e3; S.today.working = true; S.today.workUntil = 'make'; S.today.on = 'p2'; __sundial.go('home'); });
  }, '1-tablet-home.png');
  await shot(1024, 768, '2026-12-28T14:05:00+11:00', async p => {
    await p.evaluate(() => { __sundial.state().today = null; __sundial.render(); const S = __sundial.state(); S.today.bub = true; S.today.bubAt = Date.now() - 3600e3; S.today.working = true; S.today.workUntil = 'make'; S.today.on = 'p2'; });
    await p.evaluate(k => __sundial.go('bored', { ids: k }), kit);
  }, '2-tablet-cards.png');
  await shot(390, 844, '2026-12-29T07:25:00+11:00', async p => {
    await p.evaluate(() => { __sundial.state().today = null; __sundial.render(); __sundial.go('home'); });
    await p.locator(`.ci[data-k="${pip}"][data-i=dressed]`).click(); await p.locator(`.ci[data-k="${kit}"][data-i=breakfast]`).click();
    await p.evaluate(() => window.scrollTo(0, 120));
  }, '3-phone-morning.png');
  await shot(390, 844, '2026-12-29T09:40:00+11:00', async p => {
    await p.evaluate(() => { __sundial.state().today = null; __sundial.render(); __sundial.go('answer', { q: 'screens' }); });
  }, '4-phone-ask.png');
  await shot(390, 844, '2026-12-29T16:20:00+11:00', async p => {
    await p.evaluate(pip => { const S = __sundial.state(); S.today = null; __sundial.render(); const k = S.family.kids.find(x => x.id === pip); k.chose = true; k.collections = ['books', 'tastes', 'helper'];
      k.entries.books = [['#E2714A'], ['#1F8A8A'], ['#F6B93B'], ['#8C6BC8'], ['#7FA88B'], ['#D2483F']].map(c => ({ t: '', c: c[0], d: 1 }));
      k.entries.tastes = [['🥦', 'Broccoli'], ['🍄', 'Mushroom'], ['🥝', 'Kiwi fruit'], ['🥦', 'Broccoli'], ['🫐', 'Blueberries']].map(x => ({ e: x[0], f: x[1], d: 1 }));
      k.entries.helper = [1, 2, 3, 4, 5, 6, 7].map(() => ({ j: 'table', d: 1 }));
      __sundial.go('col', { k: pip, c: 'tastes' }); }, pip);
  }, '5-phone-tastes.png');
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
