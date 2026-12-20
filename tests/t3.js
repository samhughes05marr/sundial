// 5-year-old who can't read: portrait tablet, then a phone.
const { open } = require('./h');
const fs = require('fs');
async function run(w, h, tag) {
  const seed = JSON.parse(fs.readFileSync('state-after-setup.json', 'utf8'));
  seed.today = null;
  const t = await open({ w, h, time: '2026-12-23T07:20:00+11:00', state: seed, name: 't3' + tag });
  const { page } = t;
  await page.addInitScript(() => {});
  await page.evaluate(() => { window.__said = []; const real = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__said.push(u.text); }; });
  const pip = seed.family.kids[1].id;
  const said = async () => { const s = await page.evaluate(() => window.__said.splice(0)); return s; };
  await page.waitForSelector('.home');
  await t.shot('morning');
  // Pip ticks pictures
  await t.tap(`.ci[data-k="${pip}"][data-i=dressed]`);
  await t.tap(`.ci[data-k="${pip}"][data-i=teeth]`);
  console.log(tag, 'said on tick:', await said());
  await t.tap('[data-a=sayButtons]'); console.log(tag, 'buttons explained:', (await said())[0].slice(0, 80) + '…');
  await t.tap('.now .say'); console.log(tag, 'now said:', await said());
  await t.shot('ticked');
  // 8:45 Big Play: bored
  await page.clock.fastForward('01:25:00'); await page.waitForTimeout(200);
  await page.evaluate(() => __sundial.go('home'));
  await t.tap('.act-bored'); await t.tap(`[data-a=boredFor][data-ids="${pip}"]`); await page.waitForTimeout(700);
  console.log(tag, 'Pip cards:', await page.locator('.card-t').allTextContents());
  console.log(tag, 'chip text visible for non-reader:', JSON.stringify(await page.locator('.card .chip').first().textContent()));
  await t.tap('.card:nth-child(2) .card-say'); console.log(tag, 'card read:', await said());
  await t.shot('pip-cards');
  console.log(tag, 'overflow cards:', JSON.stringify(await t.overflow()));
  await t.tap('.card:nth-child(2) .card-main'); await t.tap('.detail .say.wide'); console.log(tag, 'detail read:', (await said())[0].slice(0, 160) + '…');
  await t.shot('pip-detail');
  // My Summer: choose collections
  await page.evaluate(() => __sundial.go('home'));
  await t.tap('.act-summer'); await t.shot('summer-who');
  await t.tap(`.whobtn[data-k="${pip}"]`); await t.shot('summer-choose');
  console.log(tag, 'overflow choose:', JSON.stringify(await t.overflow()));
  await t.tap('.qtile:has([data-c=books]) .say'); console.log(tag, 'collection read:', await said());
  await t.tap('[data-a=colToggle][data-c=books]'); console.log(tag, '4th pick said:', await said());
  await t.tap('[data-a=colToggle][data-c=moving]'); await t.tap('[data-a=colToggle][data-c=books]');
  await t.tap('[data-a=colSave]'); await t.shot('summer');
  await t.tap('.coltile.c-tastes'); await t.tap('.food[data-f="Watermelon"], .food >> nth=3');
  console.log(tag, 'taste said:', await said());
  await t.tap('.food >> nth=7'); await t.tap('.food >> nth=7');
  await t.shot('tastes');
  await page.evaluate(() => __sundial.go('summer', { k: __sundial.state().family.kids[1].id }));
  await t.tap('.coltile.c-books'); await t.tap('.addbook .gobtn'); await t.tap('.addbook .gobtn');
  await t.shot('books');
  await page.evaluate(() => __sundial.go('summer', { k: __sundial.state().family.kids[1].id }));
  await t.tap('.coltile.c-helper'); await t.tap('.food >> nth=0'); await t.tap('.food >> nth=1');
  await t.shot('helper');
  await page.evaluate(() => __sundial.go('summer', { k: __sundial.state().family.kids[1].id }));
  await t.shot('summer-filled');
  await t.tap('.coltile.bucket'); await t.tap('.btile >> nth=4'); await t.shot('bucket');
  // Ask the House: snack
  await page.evaluate(() => __sundial.go('ask'));
  await t.shot('ask');
  await t.tap('[data-q=snack].q-main'); await t.tap('.ans .say.wide'); console.log(tag, 'snack:', await said());
  await t.shot('snack');
  await page.evaluate(() => __sundial.go('rules')); await t.shot('rules');
  // kid-view buttons with no picture (bad for non-readers)
  const views = ['home', 'ask', 'rules', 'sort', 'bucket'];
  for (const v of views) {
    await page.evaluate(v => __sundial.go(v), v);
    const textOnly = await page.evaluate(() => [...document.querySelectorAll('#app button')].filter(b => !/\p{Extended_Pictographic}/u.test(b.textContent) && !b.querySelector('.av,svg')).map(b => b.textContent.trim()));
    if (textOnly.length) console.log(tag, 'text-only buttons in', v, textOnly);
  }
  console.log(tag, 'ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))));
  await t.close();
}
(async () => { await run(768, 1024, 'tab'); await run(390, 844, 'ph'); })().catch(e => { console.error('FAIL', e); process.exit(1); });
