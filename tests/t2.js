// Bored 8-year-old at 2pm on the landscape kitchen tablet. Bub asleep, Dad working, screens used up.
const { open } = require('./h');
const fs = require('fs');
(async () => {
  const seed = JSON.parse(fs.readFileSync('state-after-setup.json', 'utf8'));
  seed.today = null; // a new day: weather carries over (hot)
  const t = await open({ w: 1024, h: 768, time: '2026-12-22T12:33:00+11:00', state: seed, name: 't2', mobile: true });
  const { page } = t;
  const kit = seed.family.kids[0].id;
  await page.waitForSelector('.home');
  await t.shot('lunch-tablet');
  // Dad at 12:33: Bub going down, working until Make & Play
  await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  await t.tap('[data-a=setToday][data-val=p2]');
  console.log('weather carried note:', await page.locator('.note:has-text("carried over")').count());
  await t.tap('[data-a=bubAsleep]');
  await t.tap('[data-a=toggleToday][data-k=working]');
  console.log('work until options:', await page.locator('[data-k=workUntil]').allTextContents());
  await t.tap('[data-a=setToday][data-k=workUntil][data-val=make]');
  await t.shot('p-today-noon');
  await t.tap('.pmain > .gobtn');
  console.log('block after bub asleep:', await page.evaluate(() => __sundial.block()));
  await t.shot('quiet-home');
  // Kit asks for screens and starts the timer
  await t.tap('.act-ask'); await t.shot('ask');
  await t.tap('[data-a=answer][data-q=screens]'); await t.shot('screens-yes');
  await t.tap('[data-a=screenStart]');
  await page.clock.fastForward('01:01:00');
  await page.waitForTimeout(300);
  console.log('view after 61 min:', await page.evaluate(() => document.querySelector('#app > div').className));
  await t.shot('screendone');
  // 1:45 -> 2:00 bored
  await page.clock.fastForward('00:14:00');
  await page.waitForTimeout(200);
  await t.tap('[data-a=bored]');
  await t.shot('bored-who');
  await t.tap(`[data-a=boredFor][data-ids="${kit}"]`);
  await page.waitForTimeout(700);
  const first = await page.locator('.card-t').allTextContents();
  console.log('2pm cards for Kit:', first);
  const elig = await page.evaluate(k => __sundial.eligible([k]), kit);
  console.log('eligible pool size:', elig.length);
  await t.shot('bored-cards');
  // reopening doesn't re-deal
  await t.tap('.ktop .back'); await t.tap(`[data-a=boredFor][data-ids="${kit}"]`);
  const again = await page.locator('.card-t').allTextContents();
  console.log('same deal on reopen:', JSON.stringify(first) === JSON.stringify(again));
  await t.tap('[data-a=shuffle]'); await page.waitForTimeout(700);
  const shuffled = await page.locator('.card-t').allTextContents();
  console.log('after shuffle:', shuffled, 'shuffle button left:', await page.locator('[data-a=shuffle]').count());
  await t.shot('bored-shuffled');
  await t.tap('.card-main');
  await t.shot('card-detail');
  console.log('overflow card:', JSON.stringify(await t.overflow()));
  await t.tap('[data-a=letsgo]'); await t.shot('go');
  await t.tap('[data-a=go][data-v=home]');
  // Can I interrupt Dad? / screens again
  await t.tap('.act-ask'); await t.tap('[data-a=answer][data-q=interrupt]');
  console.log('interrupt answer:', await page.locator('.ans-text').textContent());
  await t.shot('interrupt');
  await t.tap('.ktop .back'); await t.tap('[data-a=answer][data-q=screens]');
  console.log('screens answer:', await page.locator('.ans-text').textContent());
  await t.shot('screens-no');
  await t.tap('.ktop .back'); await t.tap('[data-a=answer][data-q=water]');
  console.log('water answer:', await page.locator('.ans-text').textContent());
  await t.tap('.ktop .back'); await t.tap('[data-a=answer][data-q=outside]');
  console.log('outside answer:', await page.locator('.ans-text').textContent());
  await t.shot('outside');
  // Sort it out
  await t.tap('.ktop .homebtn, .ktop .back');
  await page.evaluate(() => __sundial.go('home'));
  await t.tap('.act-sort'); await t.shot('sort-0');
  await t.tap('[data-a=go][data-step="1"]'); await t.shot('sort-1');
  await t.tap('[data-a=go][data-step="2"]'); await t.shot('sort-2');
  await t.tap('[data-a=fix][data-f=turn]'); await t.shot('turn-setup');
  await t.tap('[data-a=turnStart]'); await page.clock.fastForward('00:01:30'); await page.waitForTimeout(200); await t.shot('turn-running');
  await page.clock.fastForward('00:04:00'); await page.waitForTimeout(200); await t.shot('turn-swap');
  await t.tap('[data-a=turnDone]');
  // Bub wakes at 2:20 -> Quiet Time ends
  await page.evaluate(() => __sundial.go('home'));
  await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
  await t.tap('[data-a=bubAwake]');
  await t.tap('.pmain > .gobtn');
  console.log('block after bub awake:', await page.evaluate(() => __sundial.block()));
  await t.shot('after-nap-home');
  console.log('overflow home:', JSON.stringify(await t.overflow()));
  fs.writeFileSync('state-2pm.json', await t.state());
  console.log('ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))));
  await t.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
