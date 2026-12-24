// Every spoken line must show the mark or lens of its own phase (bad, fix, pass).
// Usage: node tools/check_guided_sync.cjs [exam ...]
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {open,root} = require('./site_browser.cjs');
const config = require('./guided_scripts.json');
const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(config.exams);
const joints = ['pelvis','left-hip','right-hip','right-knee','right-ankle','right-foot','left-elbow','right-shoulder','left-wrist','right-wrist','right-forearm','right-humerus'];
const url = pathToFileURL(path.join(root,'site_guided/index.html')).href;
(async () => {
  const browser = await open();
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}});
    // Scrubbing queues hundreds of software-rendered frames; the next model waits for them.
    page.setDefaultTimeout(120000);
    await page.context().setOffline(true);
    if (process.env.APP_JS) await page.route('**/site_guided/app.js*', r => r.fulfill({path:process.env.APP_JS}));
    let total = 0;
    const failed = [];
    for (const id of ids) {
      await page.goto(url+'#'+id);
      await page.waitForSelector('body[data-ready=yes][data-exam="'+id+'"][data-guided=true]');
      const {bad,count,skipped} = await page.evaluate(([id,joints]) => {
        const exam = XrayApp.exams[id], subs = XraySubtitles[id];
        const all = exam.topics.reduce((n,t)=>n+subs[t.id].duration,0);
        const bar = document.querySelector('#chapterTimeline'), box = bar.getBoundingClientRect();
        bar.setPointerCapture = () => {}; // Synthetic events have no active pointer.
        const bad = [];
        let offset = 0, count = 0, skipped = 0;
        for (const t of exam.topics) {
          const meta = subs[t.id];
          for (const c of meta.cues) {
            // Torso lessons without phase marks move only while the correction is spoken.
            const moves = !t.marks && !t.corrections && t.roi?.length !== 3 && !joints.includes(exam.model);
            if (!moves && !t.marks && !t.corrections && t.roi?.length !== 3) { skipped++; continue; }
            const clientX = box.left+box.width*(offset+(c.start+c.end)/2)/all;
            for (const type of ['pointerdown','pointerup']) bar.dispatchEvent(new PointerEvent(type,{clientX,bubbles:true}));
            const v = +document.querySelector('#progress').value/100;
            const step = v < .25 ? 0 : v < .75 ? 1 : 2;
            const text = document.querySelector('#subtitleText').textContent;
            count++;
            const phase = ['bad','fix','pass'].indexOf(c.phase);
            if ((moves ? phase !== 1 && v !== phase/2 : step !== phase) || text !== c.text || document.body.dataset.topic !== t.id)
              bad.push(t.id+' '+c.phase+' step '+step+' '+c.text);
          }
          offset += meta.duration;
        }
        return {bad,count,skipped};
      },[id,joints]);
      total += count;
      failed.push(...bad);
      console.log(id,count+' lines',bad.length ? bad.length+' out of step' : 'in step',skipped ? '('+skipped+' without marks skipped)' : '');
    }
    assert.deepEqual(failed,[]);
    console.log('Passed',ids.length,'courses,',total,'lines.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.message.slice(0,3000));process.exitCode=1;});
