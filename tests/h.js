const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/';
const SHOTS = require('path').join(__dirname, 'shots') + '/';
require('fs').mkdirSync(SHOTS, { recursive: true });
async function open({ w, h, time, state, mobile = true, name }) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: 'Australia/Sydney', locale: 'en-AU', isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ' ' + m.text()); });
  await page.clock.install({ time: new Date(time) });
  if (state) await ctx.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('sundial.v1', s); sessionStorage.setItem('seeded', 1); } }, typeof state === 'string' ? state : JSON.stringify(state));
  await page.goto(URL);
  let n = 0, taps = 0;
  const api = {
    page, ctx, browser, errors,
    async shot(label) { n++; const f = SHOTS + name + '-' + String(n).padStart(2, '0') + '-' + label + '.png'; await page.screenshot({ path: f, fullPage: true }); return f; },
    async tap(sel) { taps++; await page.locator(sel).first().click(); await page.waitForTimeout(60); },
    async type(sel, text) { taps++; await page.locator(sel).first().fill(text); },
    taps: () => taps,
    async overflow() {
      return page.evaluate(() => {
        const W = document.documentElement.clientWidth, bad = [];
        document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.seg.scroll,.ptabs,.shelf-row,svg')) bad.push(el.tagName + '.' + el.className + ' ' + Math.round(r.left) + '-' + Math.round(r.right)); });
        return { W, scrollW: document.documentElement.scrollWidth, bad: bad.slice(0, 8) };
      });
    },
    async smallTargets() {
      return page.evaluate(() => {
        const out = [];
        document.querySelectorAll('button, [role=button], input, select, label.check').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.height && (r.height < 40 || r.width < 40) && getComputedStyle(el).visibility !== 'hidden' && el.type !== 'radio' && el.type !== 'file') out.push((el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
        return out;
      });
    },
    async state() { return page.evaluate(() => localStorage.getItem('sundial.v1')); },
    async close() { await browser.close(); }
  };
  return api;
}
module.exports = { open };
