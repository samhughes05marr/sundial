// Deck coverage: every realistic moment must have at least 3 cards to deal.
const { open } = require('./h');
const fs = require('fs');
const AGESETS = [[8, 5], [12, 3], [10, 7], [6, 4]];
(async () => {
  const seed = JSON.parse(fs.readFileSync('state-after-setup.json', 'utf8'));
  seed.today = null;
  const t = await open({ w: 800, h: 600, time: '2026-12-24T07:00:00+11:00', state: seed, name: 't4', mobile: false });
  const { page } = t;
  await page.waitForSelector('.home');
  const results = [];
  const variants = [['home', 'nice'], ['hot', 'hot'], ['wet', 'rain'], ['wet', 'storm'], ['cosy', 'nice'], ['cosy', 'storm']];
  for (const ages of AGESETS) {
    for (const [tpl, weather] of variants) {
      // block start times for this template
      const starts = await page.evaluate(([tpl, weather, ages]) => {
        const S = __sundial.state(); S.family.kids[0].age = ages[0]; S.family.kids[1].age = ages[1];
        S.today = null; const t = S.today; return null;
      }, [tpl, weather, ages]);
      for (let m = 6 * 60 + 40; m <= 18 * 60; m += 30) {
        const d = new Date(Date.UTC(2026, 11, 24, 0, 0) - 11 * 3600e3 + m * 60e3);
        await page.clock.setSystemTime(d);
        const r = await page.evaluate(([tpl, weather]) => {
          const S = __sundial.state(), out = [];
          const kids = S.family.kids.map(k => k.id);
          for (const trip of [null, 'out', 'beach']) for (const bub of [false, true]) for (const working of [false, true]) for (const noMess of [false, true]) {
            if (trip && bub) continue; // baby naps at home in this model
            const t = S.today || {};
            Object.assign(S.today = S.today || {}, {});
            S.today.weather = weather; S.today.day = tpl === 'cosy' ? 'cosy' : 'home';
            S.today.bub = bub; S.today.bubAt = bub ? Date.now() - 600000 : 0; S.today.working = working; S.today.noMess = noMess;
            S.today.trip = trip ? { type: trip, at: 400 } : null; S.today.adj = {}; S.today.skip = [];
            if (trip === 'beach' && weather === 'storm') continue;
            const block = __sundial.block();
            for (const who of [[kids[0]], [kids[1]], kids]) {
              const n = __sundial.eligible(who).length;
              out.push({ block, trip, bub, working, noMess, who: who.length > 1 ? 'both' : (who[0] === kids[0] ? 'big' : 'small'), n });
            }
          }
          return out;
        }, [tpl, weather]);
        r.forEach(x => results.push(Object.assign({ ages: ages.join('/'), tpl, weather, time: Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') }, x)));
      }
    }
  }
  const fails = results.filter(x => x.n < 3), thin = results.filter(x => x.n >= 3 && x.n < 6);
  console.log('contexts checked:', results.length, ' under 3:', fails.length, ' 3-5 (thin):', thin.length, ' min:', Math.min(...results.map(x => x.n)));
  const key = x => [x.ages, x.tpl, x.weather, x.block, x.trip, x.bub ? 'bub' : '', x.working ? 'work' : '', x.noMess ? 'nomess' : '', x.who].join(' ');
  const uniq = a => [...new Set(a.map(key))];
  console.log('FAILS:\n' + uniq(fails).slice(0, 40).join('\n'));
  for (const a of ['8/5','12/3','10/7','6/4']) { const r = results.filter(x => x.ages === a); console.log(a, 'under3:', r.filter(x => x.n < 3).length, 'of', r.length, 'median:', r.map(x => x.n).sort((p, q) => p - q)[Math.floor(r.length / 2)]); }
  console.log('THIN sample:\n' + uniq(thin).slice(0, 30).join('\n'));
  // the main family (8/5) only
  const main = results.filter(x => x.ages === '8/5');
  console.log('8/5 family: under 3:', main.filter(x => x.n < 3).length, ' median pool:', main.map(x => x.n).sort((a, b) => a - b)[Math.floor(main.length / 2)]);
  console.log('ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))));
  await t.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
