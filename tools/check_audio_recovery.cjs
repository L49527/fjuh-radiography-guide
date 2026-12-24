// Freeze the real chapter audio and check that the lesson recovers by itself.
//   node tools/check_audio_recovery.cjs [once|dead|normal|paused|resumed ...]
const assert = require('assert');
const path = require('path');
const {pathToFileURL} = require('url');
const {open, root} = require('./site_browser.cjs');
const url = pathToFileURL(path.join(root,'site_guided/index.html')).href+'#wrist_pa';
const modes = process.argv.slice(2).length ? process.argv.slice(2) : ['once','dead','normal','paused','resumed'];

async function check(browser, mode) {
  const context = await browser.newContext({viewport:{width:1366,height:768}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await context.setOffline(true);
  await page.goto(url);
  await page.waitForSelector('body[data-ready=yes][data-model=ready]');
  await page.evaluate(() => {
    const a = document.querySelector('#chapterAudio');
    const paused = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'paused').get;
    const play = a.play.bind(a), pause = a.pause.bind(a), load = a.load.bind(a);
    const t = window.audioTest = {frozen:false, dead:false, loads:0};
    // A stalled element still reports that it is playing.
    Object.defineProperty(a,'paused',{configurable:true,get(){ return t.frozen ? false : paused.call(a); }});
    a.play = () => { if (t.dead) { t.frozen = true; return Promise.resolve(); } t.frozen = false; return play(); };
    a.pause = () => { t.frozen = false; pause(); };
    a.load = () => { t.loads++; load(); };
    t.freeze = dead => { pause(); t.dead = dead; t.frozen = true; };
  });
  await page.click('#playerBigPlay');
  await page.waitForFunction(() => document.querySelector('#chapterAudio').currentTime > 1);
  const read = () => page.evaluate(() => ({
    topic:document.body.dataset.topic, sec:document.querySelector('#chapterAudio').currentTime,
    text:document.querySelector('#subtitleText').textContent, loads:audioTest.loads,
    missing:document.querySelector('#playerAudioBadge').classList.contains('is-missing'),
  }));
  const before = await read();
  if (mode === 'paused' || mode === 'resumed') {
    // An outside pause, as from headphones: the lesson must stop with it.
    const state = () => page.evaluate(() => {
      const a = document.querySelector('#chapterAudio');
      return {playing:document.body.dataset.playing, paused:a.paused, sec:a.currentTime,
        topic:document.body.dataset.topic, text:document.querySelector('#subtitleText').textContent,
        label:document.querySelector('#playerBigPlay span').textContent};
    });
    await page.evaluate(() => document.querySelector('#chapterAudio').pause());
    await page.waitForTimeout(300);
    const held = await state();
    await page.waitForTimeout(5000);
    const later = await state();
    if (mode === 'paused') await page.click('#playerBigPlay');
    else await page.evaluate(() => document.querySelector('#chapterAudio').play());
    await page.waitForTimeout(1500);
    const again = await state();
    await page.waitForFunction(id => document.body.dataset.topic !== id, before.topic, {timeout:20000});
    await context.close();
    console.log(mode, JSON.stringify({held,later,again}));
    assert.deepEqual(errors, []);
    assert.equal(held.playing, 'false', mode+': lesson ran on without narration');
    assert.equal(held.label, '繼續播放');
    assert.deepEqual(later, held, mode+': lesson moved while paused');
    assert.equal(again.playing, 'true');
    assert(!again.paused && again.sec > held.sec && again.sec < held.sec+2.5, mode+': did not resume in place');
    return;
  }
  if (mode !== 'normal') await page.evaluate(dead => audioTest.freeze(dead), mode === 'dead');
  const log = [];
  for (let i = 0; i < 9; i++) { await page.waitForTimeout(2000); log.push(await read()); }
  await context.close();
  console.log(mode, 'frozen at', before.sec.toFixed(2), log.map(r => r.topic+'@'+r.sec.toFixed(1)+'/load'+r.loads+(r.missing?'/captions':'')).join('  '));
  assert.deepEqual(errors, []);
  assert.notEqual(log.at(-1).topic, before.topic, mode+': lesson stayed on the stalled chapter');
  const same = log.filter(r => r.topic === before.topic);
  if (mode === 'once') {
    assert(same.some(r => r.loads > before.loads && r.sec > before.sec), 'audio did not resume where it stopped');
    assert(log.every(r => !r.missing), 'a recoverable stall lost its narration');
  } else if (mode === 'dead') {
    assert(same.some(r => r.missing), 'captions did not take over');
  } else {
    assert(same.every(r => r.loads === before.loads && !r.missing), 'healthy audio was restarted');
  }
}

(async () => {
  const browser = await open(['--autoplay-policy=no-user-gesture-required']);
  const results = await Promise.allSettled(modes.map(m => check(browser,m)));
  await browser.close();
  for (const r of results) if (r.status === 'rejected') console.error(r.reason.message);
  if (results.some(r => r.status === 'rejected')) process.exit(1);
  console.log('Audio recovery passed: '+modes.join(', '));
})().catch(e => { console.error(e); process.exit(1); });
