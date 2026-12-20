const { chromium } = require('playwright');
const { open } = require('./h');
const fs = require('fs');
const URL = 'http://127.0.0.1:8765/';
(async () => {
  // 1. Offline: install, go offline, reload
  {
    const b = await chromium.launch();
    const ctx = await b.newContext({ viewport: { width: 768, height: 1024 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload(); await p.waitForTimeout(500);
    const controlled = await p.evaluate(() => !!navigator.serviceWorker.controller);
    const cached = await p.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).length);
    await ctx.setOffline(true);
    await p.reload(); await p.waitForSelector('.welcome', { timeout: 5000 });
    const font = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family); });
    console.log('OFFLINE: controlled', controlled, 'cached files', cached, 'renders offline: yes', 'fonts loaded:', JSON.stringify(font), 'errors', JSON.stringify(errs));
    await b.close();
  }
  // 2. Backup -> erase -> restore round trip (desktop download path)
  {
    const seed = JSON.parse(fs.readFileSync('state-2pm.json', 'utf8'));
    const t = await open({ w: 1024, h: 768, time: '2026-12-22T15:00:00+11:00', state: seed, name: 't5', mobile: false });
    const { page } = t;
    page.on('dialog', d => d.accept(d.type() === 'prompt' ? 'ERASE' : undefined));
    await page.waitForSelector('.home');
    const before = await page.evaluate(() => JSON.stringify(__sundial.state().family.kids.map(k => [k.name, k.entries, k.collections, k.skill])) + JSON.stringify(__sundial.state().rules));
    await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
    await t.tap('.ptabs [data-v=p-family]');
    const [dl] = await Promise.all([page.waitForEvent('download'), t.tap('.pmain [data-a=backup]')]);
    const file = 'backup-test.json'; await dl.saveAs(file);
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    console.log('BACKUP: name', dl.suggestedFilename(), 'size', fs.statSync(file).size, 'bytes, app', j.app, 'kids', j.data.family.kids.map(k => k.name));
    const flat = JSON.stringify(j);
    console.log('BACKUP contains PIN hash only (no plain PIN):', !flat.includes('"2580"'));
    await t.tap('[data-a=eraseAll]');
    await page.waitForSelector('.welcome');
    console.log('ERASED: storage now', (await t.state() || '').length, 'chars, at welcome');
    await page.setInputFiles('#restoreFile', file);
    await page.waitForSelector('.home', { timeout: 5000 });
    const after = await page.evaluate(() => JSON.stringify(__sundial.state().family.kids.map(k => [k.name, k.entries, k.collections, k.skill])) + JSON.stringify(__sundial.state().rules));
    console.log('RESTORE identical:', before === after);
    // PIN still works after restore
    await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
    console.log('PIN works after restore:', await page.locator('.parent').count() === 1);
    // bad file
    fs.writeFileSync('not-a-backup.json', '{"hello":1}');
    await t.tap('.ptabs [data-v=p-family]');
    await page.setInputFiles('#restoreFile', 'not-a-backup.json'); await page.waitForTimeout(300);
    console.log('bad file toast:', await page.locator('#toast').textContent());
    // parent auto-lock after 3 minutes idle
    await page.clock.fastForward('03:05'); await page.waitForTimeout(200);
    console.log('auto-locked to kids after 3 min:', await page.locator('.home').count() === 1);
    // kid idle return
    await t.tap('.act-ask'); await t.tap('[data-q=treat].q-main');
    await page.clock.fastForward('02:05'); await page.waitForTimeout(200);
    console.log('kid view returns home after 2 min idle:', await page.locator('.home').count() === 1);
    // wrong PIN
    await t.tap('[data-a=unlock]'); for (const d of '1111') await t.tap(`.keypad [data-d="${d}"]`);
    console.log('wrong PIN keeps it locked:', await page.locator('.parent').count() === 0, await page.locator('.pindots.shake').count() === 1);
    console.log('ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))));
    await t.close();
  }
  // 3. Visual states on phone: night, beach, cosy, 2pm kid home
  {
    const seed = JSON.parse(fs.readFileSync('state-after-setup.json', 'utf8')); seed.today = null;
    const t = await open({ w: 390, h: 844, time: '2026-12-26T10:10:00+11:00', state: seed, name: 't5ph' });
    const { page } = t;
    await page.waitForSelector('.home');
    await t.tap('[data-a=unlock]'); for (const d of '2580') await t.tap(`.keypad [data-d="${d}"]`);
    await t.tap('[data-a=trip][data-type=beach]'); await t.tap('.pmain > .gobtn');
    await t.shot('beach-home');
    await t.tap('.act-bored'); await t.tap('.whobtn.both'); await page.waitForTimeout(700);
    console.log('beach both cards:', await page.locator('.card-t').allTextContents());
    await t.shot('beach-cards');
    await page.evaluate(() => { const S = __sundial.state(); S.today.trip = null; S.today.day = 'cosy'; S.today.weather = 'rain'; __sundial.go('home'); });
    await t.shot('cosy-home');
    await page.evaluate(() => __sundial.go('ask')); await t.tap('[data-q=screens].q-main');
    console.log('cosy screens answer:', await page.locator('.ans-text').textContent());
    await page.evaluate(() => { const S = __sundial.state(); S.today.day = 'home'; S.today.weather = 'storm'; });
    await page.evaluate(() => __sundial.go('ask')); await t.tap('[data-q=outside].q-main');
    console.log('storm outside answer:', await page.locator('.ans-text').textContent());
    await page.clock.fastForward('11:00:00'); await page.waitForTimeout(300);
    await page.evaluate(() => __sundial.go('home'));
    await t.shot('night');
    console.log('ERRORS:', JSON.stringify(t.errors.filter(e => !/Service Worker/.test(e))));
    await t.close();
  }
})().catch(e => { console.error('FAIL', e); process.exit(1); });
