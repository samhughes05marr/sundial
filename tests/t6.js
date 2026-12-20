const { open } = require('./h');
const fs = require('fs');
(async () => {
  for (const [w, h, tag] of [[390, 844, 'ph'], [1024, 768, 'tab']]) {
    const seed = JSON.parse(fs.readFileSync('state-2pm.json', 'utf8'));
    const t = await open({ w, h, time: '2026-12-22T15:10:00+11:00', state: seed, name: 't6' + tag });
    const { page } = t;
    const pip = seed.family.kids[1].id;
    await page.waitForSelector('.home');
    await t.tap('.act-summer'); await t.tap(`.whobtn[data-k="${pip}"]`);
    if (await page.locator('[data-a=colSave]').count()) await t.tap('[data-a=colSave]');
    await t.tap('[data-v=animal]'); await t.shot('animal');
    console.log(tag, 'taken disabled:', await page.locator('.avpick:disabled').count());
    await t.tap('.avpick:not(:disabled):not(.sel) >> nth=3');
    console.log(tag, 'back on summer:', await page.locator('.summer').count(), 'pip avatar now', await page.evaluate(() => __sundial.state().family.kids[1].avatar));
    await page.evaluate(() => __sundial.go('home'));
    await t.shot('home-1510');
    await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
    await t.tap('.ptabs [data-v=p-guide]'); await t.shot('guide');
    console.log(tag, 'ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))), JSON.stringify(await t.overflow()));
    await t.close();
  }
})().catch(e => { console.error('FAIL', e); process.exit(1); });
