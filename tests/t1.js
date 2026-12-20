// Tired parent, 7am, phone: first-time setup + morning check-in.
const { open } = require('./h');
const fs = require('fs');
(async () => {
  const t = await open({ w: 390, h: 844, time: '2026-12-21T07:02:00+11:00', name: 't1' });
  const { page } = t;
  await page.waitForSelector('.welcome');
  await t.shot('welcome');
  await t.tap('[data-a=setupGo][data-step="1"]');
  await t.shot('grownups');
  await t.type('[data-set="family.parents.0.name"]', 'Mum');
  await t.type('[data-set="family.parents.1.name"]', 'Dad');
  console.log('next enabled after names:', await page.locator('.setupnav .gobtn').isEnabled());
  await t.tap('.setupnav .gobtn');
  await t.shot('kids');
  await t.type('[data-set="family.kids.0.name"]', 'Kit');
  await t.type('[data-set="family.kids.1.name"]', 'Pip');
  await t.type('[data-set="family.baby.name"]', 'Bub');
  // Pip doesn't read: check default from age 5
  const st = JSON.parse(await t.state());
  console.log('kids:', st.family.kids.map(k => k.name + ' ' + k.age + ' reads=' + k.reads));
  await t.tap('.setupnav .gobtn');
  await t.shot('times');
  await t.tap('.setupnav .gobtn');
  await t.shot('screens');
  await t.tap('.setupnav .gobtn');
  await t.shot('rules');
  await t.tap('.setupnav .gobtn');
  await t.shot('pin');
  for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  await t.shot('pin-confirm');
  for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  await t.shot('done');
  await t.tap('[data-a=setupFinish]');
  await page.waitForSelector('.home');
  console.log('SETUP taps/fields:', t.taps());
  await t.shot('home-7am');
  console.log('overflow home:', JSON.stringify(await t.overflow()));
  console.log('small targets home:', JSON.stringify(await t.smallTargets()));
  // morning check-in: hot day, who's on, working
  const before = t.taps();
  await t.tap('[data-a=unlock]');
  for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  await page.waitForSelector('.parent');
  await t.shot('p-today');
  await t.tap('[data-a=setToday][data-val=hot]');
  await t.tap('[data-a=setToday][data-val=p2]');
  await t.tap('[data-a=toggleToday][data-k=working]');
  await t.shot('p-today-set');
  console.log('overflow p-today:', JSON.stringify(await t.overflow()));
  console.log('small targets p-today:', JSON.stringify(await t.smallTargets()));
  await t.tap('.pmain > .gobtn');
  await page.waitForSelector('.home');
  console.log('MORNING CHECK-IN taps:', t.taps() - before);
  await t.shot('home-hot-working');
  // the other parent tabs
  await t.tap('[data-a=unlock]');
  for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  for (const v of ['p-house', 'p-kids', 'p-acts', 'p-family', 'p-guide']) {
    await t.tap(`.ptabs [data-v=${v}]`);
    await t.shot(v);
    const o = await t.overflow();
    if (o.scrollW > o.W || o.bad.length) console.log('overflow', v, JSON.stringify(o));
  }
  fs.writeFileSync('state-after-setup.json', await t.state());
  console.log('ERRORS:', JSON.stringify(t.errors));
  await t.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
