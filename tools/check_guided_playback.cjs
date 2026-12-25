// Observe actual browser-decoded MP3s, captions and chapter transitions.
// No changes to the playback clock, timers or lesson state.
// --rate=1.5 presses the player's own speed button first, for unchanged lessons; new narration is checked at 1×.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const {open, root} = require('./site_browser.cjs');
const out = path.join(root,'output/playwright/site_guided');
const url = pathToFileURL(path.join(root,'site_guided/index.html')).href;
const config = require('./guided_scripts.json');
const args = process.argv.slice(2), named = args.filter(a => !a.startsWith('--'));
const rate = Number(args.find(a => a.startsWith('--rate='))?.slice(7) || 1);
const ids = named.length ? named : Object.keys(config.exams);
async function run() {
  fs.mkdirSync(out,{recursive:true});
  const browser = await open();
  const errors = [];
  let stalls = 0;
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}});
    await page.context().setOffline(true);
    // Observe the actual scene graph without touching the playback clock or poses.
    await page.addInitScript(() => {
      document.addEventListener('load', e => {
        if (e.target.src?.endsWith('/standing-knee-model.js')) {
          const makeStanding = window.XrayApp.createStandingKnee;
          window.XrayApp.createStandingKnee = args => {
            const api = makeStanding(args), {update,annotate} = api;
            let call;
            api.update = (...a) => {
              call = a;
              return update(...a);
            };
            // The label data belongs to the drawn frame only after annotation.
            api.annotate = (...view) => {
              const result = annotate(...view);
              const [topic,u,,motion] = call || [];
              if (!window.log || !topic?.corrections || !motion) return result;
              const d = document.querySelector('#standingLabels').dataset;
              const sample = {time:document.querySelector('#chapterAudio').currentTime,offset:+d.offset,progress:+d.progress};
              const entry = window.log.actions[topic.id + '/' + u] ||= {first:sample};
              entry.last = sample;
              if (sample.progress === 1) entry.settled ??= sample.time;
              return result;
            };
            return api;
          };
          return;
        }
        if (!e.target.src?.endsWith('/knee-model.js')) return;
        const make = window.XrayApp.createKneeModel;
        window.XrayApp.createKneeModel = (args, kind) => {
          if (kind && kind !== 'foot') return make(args, kind);
          const api = make(args, kind);
          const group = args.scene.getObjectByName(kind === 'foot' ? 'BodyParts3D right foot' : 'BodyParts3D right knee (extended)');
          const update = api.update;
          api.update = (...a) => {
            update(...a);
            const [topic,u,,motion] = a;
            if (!window.log || !topic.corrections || !motion) return;
            const key = topic.id + '/' + u;
            const leg = group.children.find(c=>c.isGroup);
            const arrow = group.children.find(c=>c.type==='ArrowHelper' || c.cone);
            const sample = {time:document.querySelector('#chapterAudio').currentTime,
              rotation:leg.rotation.y, tilt:leg.rotation.z};
            if (kind === 'foot') {
              const dir = arrow.position.clone().set(0,1,0).applyQuaternion(arrow.quaternion);
              sample.angle = topic.id.endsWith('_beam') ? Math.asin(dir.z) :
                topic.id.endsWith('_turn') ? leg.rotation.z : -leg.rotation.x;
              sample.fixed = leg.rotation.x === 0 && leg.rotation.y === 0 && leg.rotation.z === 0;
              sample.progress = motion;
            }
            const entry = window.log.actions[key] ||= {first:sample};
            entry.last = sample;
          };
          return api;
        };
      },true);
    });
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
    page.on('console',m=>{if(/^(Voice:|Narration stalled:)/.test(m.text()))console.log(m.text());if(m.text().startsWith('Narration stalled:'))stalls++;});
    page.on('request',r=>{if (/^https?:/.test(r.url())) errors.push(r.url());});
    const q = s => page.locator(s);
    const evidence = [];
    for (const id of ids) {
      assert(config.exams[id],id);
      await page.goto(url+'#'+id);
      await page.waitForSelector('body[data-ready=yes][data-exam="'+id+'"][data-model=ready]');
      const expected = await page.evaluate(() => {
        const exam = XrayApp.exams[document.body.dataset.exam];
        if (exam.model==='right-shoulder' && document.querySelector('#shoulderLabels').hasAttribute('hidden')) throw Error('Missing shoulder model');
        if (exam.model==='right-wrist' && document.querySelector('#rightWristLabels').hasAttribute('hidden')) throw Error('Missing right wrist model');
        if (exam.model==='left-wrist' && document.querySelector('#wristLabels').hasAttribute('hidden')) throw Error('Missing wrist model');
        if (exam.model==='left-elbow' && document.querySelector('#elbowLabels').hasAttribute('hidden')) throw Error('Missing elbow model');
        const media = document.querySelector('#chapterAudio');
        window.log = {actions:{},chapters:[],cues:[],errors:[],visibility:[]};
        window.watchController?.abort();
        window.watchController = new AbortController();
        const opts = {signal:watchController.signal};
        document.addEventListener('visibilitychange',()=>log.visibility.push([document.visibilityState,document.body.dataset.topic]),opts);
        const now = performance.now();
        const clip = () => XraySubtitles[exam.id][document.body.dataset.topic];
        const inspect = () => {
          const cap = document.querySelector('#subtitleOverlay');
          if (cap.hidden) return;
          const text = document.querySelector('#subtitleText').textContent;
          // A correction may repeat the same stopping instruction on both sides.
          const cue = clip()?.cues.filter(c=>c.text===text)
            .sort((a,b)=>Math.abs(media.currentTime-a.start)-Math.abs(media.currentTime-b.start))[0];
          if (!cue || window.log.cues.at(-1)?.text===text) return;
          window.log.cues.push({topic:document.body.dataset.topic, text, t:media.currentTime, lag:media.currentTime-cue.start});
        };
        window.voiceObserver = new MutationObserver(inspect);
        voiceObserver.observe(document.querySelector('#subtitleOverlay'),{subtree:true,attributes:true,childList:true});
        if (['lspine','coccyx','calcaneus','merchant'].includes(exam.model)) {
          const svg = document.querySelector({lspine:'#lumbarLabels',calcaneus:'#calcaneusLabels',merchant:'#merchantLabels'}[exam.model] || '#thoracicLabels');
          window.poseObserver?.disconnect();
          window.poseObserver = new MutationObserver(()=>{
            const {topic,phase,progress} = svg.dataset;
            if (topic!==document.body.dataset.topic || phase==='0' || !+progress) return;
            const sample = {time:media.currentTime,progress:+progress};
            (window.log.actions[topic+'/'+phase/2] ||= {first:sample}).last = sample;
          });
          poseObserver.observe(svg,{attributes:true});
        }
        if (exam.model === 'skull') {
          const svg = document.querySelector('[data-skull-guides]'), keys = ['yaw','pitch','roll','beam','jaw','slide','shift','rise','ahead'];
          window.poseObserver?.disconnect();
          window.log.poses = [];
          window.poseObserver = new MutationObserver(()=>{
            const topic = document.body.dataset.topic, pose = keys.map(k=>svg.dataset[k]).join(' '), last = window.log.poses.at(-1);
            if (last?.topic !== topic || last.pose !== pose) window.log.poses.push({topic,time:media.currentTime,pose});
          });
          poseObserver.observe(svg,{attributes:true});
        }
        media.addEventListener('playing',()=>{
          const src = media.getAttribute('src');
          if(window.log.chapters.at(-1)?.src === src) return;
          console.log('Voice: '+src+' at '+((performance.now()-now)/1000).toFixed(1));
          window.log.chapters.push({topic:document.body.dataset.topic,src,duration:media.duration,
            rate:media.playbackRate,start:(performance.now()-now)/1000});
        },opts);
        media.addEventListener('pause',()=>{
          if(!media.ended && media.currentTime < media.duration-.1) console.log('Voice: PAUSED OUTSIDE at '+media.currentTime.toFixed(2)+' '+media.getAttribute('src'));
        },opts);
        media.addEventListener('error',()=>window.log.errors.push(media.error?.message || 'audio error'),opts);
        return exam.topics.map(t=>({id:t.id,moves:!!t.corrections,skull:exam.model==='skull' && !!t.motionSec,motionFirst:t.motionFirst,single:!!t.move,double:!!t.move2,startPhase:t.startPhase,fault:t.fault,error:t.error,...XraySubtitles[exam.id][t.id]}));
      });
      const duration = expected.reduce((sum,e)=>sum+e.duration,0)/rate; // wall-clock seconds
      for (let i = 0; i < 6 && parseFloat(await q('#speedToggle').textContent()) !== rate; i++) await q('#speedToggle').click();
      assert.equal(parseFloat(await q('#speedToggle').textContent()),rate,'speed button');
      const begin = Date.now();
      await q('#playerBigPlay').click();
      console.log('Playing',id,'at '+rate+'× offline,',duration.toFixed(2),'s expected');
      try {
        await q('#completeDialog').waitFor({state:'visible',timeout:duration*1000+45000});
      } catch (e) {
        const detail=await page.evaluate(()=>({...window.log,body:{...document.body.dataset},mediaTime:document.querySelector('#chapterAudio').currentTime}));
        console.error(id,errors,detail.body,detail.mediaTime,detail.visibility,detail.chapters.at(-1));
        fs.writeFileSync(path.join(out,id+'-interrupted.json'),JSON.stringify(detail,null,2));
        throw e;
      }
      const elapsed = (Date.now()-begin)/1000;
      const observed = await page.evaluate(()=>{voiceObserver.disconnect();watchController.abort();return window.log;});
      const record = {id,duration,elapsed,...observed};
      evidence.push(record);
      fs.writeFileSync(path.join(out,id+'-playback.json'),JSON.stringify(record,null,2));
      assert.deepEqual(observed.errors,[],id);
      // Standing knees: the last sentence of each phase carries the correction.
      if(id.startsWith('standing_knee_')) for(const t of expected.filter(t=>t.moves)) for(const [i,phase] of ['fix','pass'].entries()) {
        const said = t.cues.filter(c=>c.phase===phase).at(-1), a = observed.actions[t.id+'/'+(i+1)/2];
        const sign = i ? -1 : 1, why = t.id+' '+phase+' '+JSON.stringify(a);
        assert(a && Math.abs(a.first.time-(said.actionStart??said.start))<.5,'onset '+why);
        assert(a.first.offset*sign > Math.abs(t.error)*.5,'direction '+why);
        assert(a.last.progress===1 && Math.abs(a.last.offset)<.01 && a.settled<=said.end+.05,'criterion '+why);
      }
      // Head lessons: the fault is held until the correction is spoken, then the pose moves.
      for(const t of expected.filter(t=>t.skull)) for(const phase of t.moves?['fix','pass']:['pass']) {
        const cues = t.cues.filter(c=>c.phase===phase), poses = observed.poses.filter(p=>p.topic===t.id);
        const from = cues.find(c=>c.actionStart!=null)?.actionStart ?? (t.moves && !t.motionFirst ? cues.at(-1) : cues[0]).start;
        const early = poses.filter(p=>p.time>cues[0].start+.4 && p.time<from-.05), moved = poses.filter(p=>p.time>=from-.05 && p.time<=cues.at(-1).end+.3);
        const why = t.id+' '+phase+' from '+from+' '+JSON.stringify([early.slice(0,2),moved[0],moved.at(-1)]);
        assert(!early.length,'moved before the correction '+why);
        assert(moved.length>3 && moved[0].time-from<.5,'motion onset '+why);
      }
      for(const t of expected) for(const c of t.cues) {
        if(!c.actionStart || t.skull || id.startsWith('standing_knee_') || id.startsWith('calcaneus_') || id === 'knee_merchant') continue;
        const i = c.phase==='fix'?1:2;
        const a = observed.actions[t.id+'/'+(i/2)];
        if (id.startsWith('lspine_') || id.startsWith('coccyx_')) {
          if (t.moves) assert(a && a.first.time-c.actionStart>-.05 && a.first.time-c.actionStart<.5 && a.last.progress===1, t.id+' '+c.phase+' motion '+JSON.stringify(a));
          continue;
        }
        assert(a && Math.abs(a.first.time-c.actionStart)<.5, t.id+' motion onset');
        const sign = i===1 ? 1 : -1;
        if(id==='flat_foot_lateral') {
          assert(a.first.angle*sign > .1 && Math.abs(a.last.angle)<.001 && a.last.progress===1,t.id+' return');
          if(t.id.endsWith('_beam')) assert(a.first.fixed && a.last.fixed,t.id+' stationary foot');
          continue;
        }
        if(t.id==='klat_distal') assert(a.last.rotation===0 && (a.last.tilt-a.first.tilt)*sign>.15 && Math.abs(a.last.tilt-.0995)<.01);
        else if(t.id==='klat_posterior') {
          assert((a.first.rotation-a.last.rotation)*sign>.20);
          assert(Math.abs(a.last.rotation-observed.actions['klat_posterior/0.5'].last.rotation)<.001);
        } else assert(a.last.rotation*sign>.26);
      }
      // Coccyx chapters with one fault move on the last sentence.
      if(id.startsWith('coccyx_')) for(const t of expected.filter(t=>t.single)) {
        const said=t.cues.filter(c=>c.phase==='pass').at(-1), a=observed.actions[t.id+'/1'];
        assert(a && a.first.time-said.start>-.05 && a.first.time-said.start<.5 && a.last.progress===1, t.id+' pass motion '+JSON.stringify(a));
      }
      // Calcaneus and Merchant: each fault is held until its correction is spoken, then settles on the criterion.
      if(id.startsWith('calcaneus_') || id === 'knee_merchant') for(const t of expected.filter(t=>t.fault)) for(const i of t.double?[1,2]:[t.startPhase]) {
        const said=t.cues.filter(c=>c.phase===['bad','fix','pass'][i]).at(id === 'knee_merchant' ? -1 : 0), a=observed.actions[t.id+'/'+i/2], from=said.actionStart??said.start;
        assert(a && a.first.time-from>-.05 && a.first.time-from<.5 && a.last.progress===1, t.id+' motion '+i+' '+JSON.stringify(a)+' '+from);
      }
      assert.deepEqual(observed.chapters.map(c=>c.topic),expected.map(c=>c.id),id);
      assert.deepEqual(observed.chapters.map(c=>c.src),expected.map(c=>c.audio),id);
      assert.deepEqual(observed.cues.map(c=>c.text),expected.flatMap(c=>c.cues.map(p=>p.text)),id);
      assert(observed.chapters.every((c,i)=>c.rate===rate && Math.abs(c.duration-expected[i].duration)<.12),id+' audio metadata');
      assert(elapsed >= duration - 2 && elapsed < duration + 30, id+' elapsed '+elapsed);
      assert(observed.cues.every(c=>Math.abs(c.lag)<.65),id+' caption drift');
      assert.equal(await q('#progress').inputValue(),'100');
      assert.equal(await q('#chapterAudio').evaluate(a=>a.paused),true);
      assert.deepEqual(errors,[]);
      console.log('Verified',id,observed.chapters.length,'MP3s',observed.cues.length,'cues',elapsed.toFixed(2)+'s'+(stalls?' STALLS '+stalls:''));
      stalls = 0;
      await q('#completeDialog [data-close]').click();
    }
    console.log('Passed',evidence.length,'courses.');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
