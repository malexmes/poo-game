/*
 * Plays the game from start to finish in a headless browser.
 * Exits with an error if a step, a star or a screen size goes wrong.
 *
 *   npm test                                 play and check
 *   npm run screenshots                      play, check and refresh screenshots/
 *   CHROME_PATH=/path/to/chrome npm test     use a Chrome that is already installed
 *
 * The page's clock is stepped by hand, so a full round takes seconds.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const GAME = pathToFileURL(path.join(ROOT, 'index.html')).href;
const SHOTS = process.argv.includes('--screenshots') ? path.join(ROOT, 'screenshots') : null;
const KEY = 'poo-in-the-toilet-v1';

/* Replaces the browser's animation clock with one that only moves when told to. */
function steppedClock() {
  let queue = [], now = 1000;
  window.requestAnimationFrame = cb => queue.push(cb);
  window.__advance = ms => {
    for (let i = Math.ceil(ms / 16); i > 0; i--) {
      now += 16;
      const due = queue;
      queue = [];
      due.forEach(cb => cb(now));
    }
  };
}

async function open(browser, width, height, saved) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(steppedClock);
  if (saved) await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(saved)]);
  await page.goto(GAME);

  /* The game draws on a small grid, 128 blocks wide on a phone, and scales it up. */
  const grid = await page.evaluate(() => { const c = document.getElementById('game'); return { w: c.width, h: c.height }; });
  const left = Math.floor((grid.w - 128) / 2);
  const wait = ms => page.evaluate(m => window.__advance(m), ms);
  const says = async (text, why) => assert.equal(await page.locator('#live').textContent(), text, why);

  return {
    floor: grid.h - 60,
    grass: grid.h - 34,
    wait,
    says,
    tap: async (x, y, ms) => { await page.mouse.click((x + left) * width / grid.w, y * height / grid.h); await wait(ms); },
    key: async (k, ms) => { await page.keyboard.press(k); await wait(ms); },
    saved: async () => JSON.parse(await page.evaluate(k => localStorage.getItem(k), KEY)),
    shot: async name => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); },
    close: async () => { assert.deepEqual(errors, [], 'the page logged errors'); await context.close(); }
  };
}

/* One round by touch, tapping the things in the room as well as the big button. */
async function roundByTouch(browser) {
  const g = await open(browser, 390, 700);
  const button = [64, g.floor + 31];
  await g.wait(600);
  await g.says('Tap a friend!');
  await g.shot('1-title');
  await g.tap(61, g.grass - 40, 1500);
  await g.says('I need a poo!');
  await g.shot('2-need-a-poo');
  await g.wait(2400);
  await g.says('Tap the toilet!');

  await g.tap(100, g.floor - 30, 1750);
  await g.says('Push 3 times!', 'tapping the toilet should seat the friend');
  await g.tap(...button, 400);
  await g.tap(...button, 400);
  await g.says('Push 3 times!', 'two pushes should not be enough');
  await g.tap(...button, 1160);
  await g.says('Plop!');
  await g.shot('3-plop');
  await g.wait(1800);
  await g.says('Wipe your bottom!');

  await g.tap(68, g.floor - 40, 420);
  await g.says('Wipe, wipe!');
  await g.wait(1900);
  await g.says('Flush the toilet!');
  await g.shot('4-flush');
  await g.tap(112, g.floor - 62, 500);
  await g.says('Bye bye poo!');
  await g.wait(2100);
  await g.says('Wash your hands!');

  await g.tap(20, g.floor - 30, 1300);
  await g.says('Scrub 3 times!');
  for (let i = 0; i < 3; i++) await g.tap(...button, 350);
  await g.shot('5-scrub');
  await g.wait(900);
  await g.says('All clean!');
  await g.wait(1700);
  await g.says('You did it!');
  assert.equal((await g.saved()).stars, 1, 'a finished round should save one star');

  await g.wait(1600);
  await g.tap(80, g.floor + 31, 1100);
  await g.says('I need a poo!', 'the Again button should start a new round');
  await g.close();
}

/* The fifth star, by keyboard, starting from four saved stars. */
async function fifthStarByKeyboard(browser) {
  const g = await open(browser, 390, 700, { stars: 4, hero: 0, sound: true });
  await g.wait(300);
  await g.key('1', 1500);
  await g.key(' ', 1800);
  await g.says('Push 3 times!');
  await g.key(' ', 350);
  await g.key('Enter', 350);
  await g.key(' ', 2900);
  await g.says('Wipe your bottom!');
  await g.key(' ', 2400);
  await g.says('Flush the toilet!');
  await g.key(' ', 2500);
  await g.says('Wash your hands!');
  await g.key(' ', 1300);
  await g.key(' ', 350);
  await g.key(' ', 350);
  await g.key(' ', 4400);
  await g.says('Super star!');
  await g.shot('6-super-star');
  assert.equal((await g.saved()).stars, 5, 'the fifth star should be saved');
  await g.close();
}

/* Small fingers miss. Three stray taps should move the game on, and the sound button should stick. */
async function strayTapsAndSound(browser) {
  const g = await open(browser, 390, 700);
  await g.wait(300);
  await g.tap(20, g.grass - 40, 1500);
  await g.says('I need a poo!');
  await g.tap(117, 9, 100);
  assert.equal((await g.saved()).sound, false, 'the sound button should save its setting');
  await g.tap(30, 60, 100);
  await g.tap(30, 60, 100);
  await g.says('I need a poo!', 'two stray taps should not move the game on');
  await g.tap(30, 60, 1800);
  await g.says('Push 3 times!', 'the third stray tap should count');
  await g.close();
}

async function screenSize(browser, width, height) {
  const g = await open(browser, width, height);
  await g.wait(500);
  await g.tap(64, g.grass - 40, 1500);
  await g.says('I need a poo!');
  await g.tap(64, g.floor + 31, 1800);
  await g.says('Push 3 times!');
  await g.close();
}

(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []
  });
  const checks = [
    ['a full round by touch', () => roundByTouch(browser)],
    ['the fifth star by keyboard', () => fifthStarByKeyboard(browser)],
    ['stray taps and the sound button', () => strayTapsAndSound(browser)],
    ['a small phone, 320 by 480', () => screenSize(browser, 320, 480)],
    ['a tablet, 768 by 1024', () => screenSize(browser, 768, 1024)],
    ['a laptop, 1280 by 720', () => screenSize(browser, 1280, 720)]
  ];
  let failed = 0;
  for (const [name, check] of checks) {
    try { await check(); console.log('pass  ' + name); }
    catch (e) { failed++; console.error('FAIL  ' + name + '\n      ' + e.message.split('\n').join('\n      ')); }
  }
  await browser.close();
  console.log(failed ? failed + ' of ' + checks.length + ' checks failed' : 'All ' + checks.length + ' checks passed');
  process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
