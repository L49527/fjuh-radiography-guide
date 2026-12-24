// Offline check of the finger and thumb lessons. Pass lesson ids to run only those.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href,out=root+'/output/finger/check/';
fs.mkdirSync(out,{recursive:true});
const all=['finger_pa','finger_oblique','finger_lateral','thumb_ap','thumb_oblique','thumb_lateral'];
const ids=process.argv.length>2?process.argv.slice(2):all;
// radial: height of the radial side of the examined digit, +1 up and -1 down.
// Each entry is [dataset key, value while the fault is held, value on the criterion].
const expect={
  finger_pa:{1:['radial',.342,0],2:['radial',-.342,0],3:['tip','low',0],4:['bottom','high',-.0657],5:['aim',-.0448,0]},
  finger_oblique:{1:['radial',.309,.707],2:['radial',.961,.707],3:['tip','low',0],4:['bottom','high',-.0657],5:['aim',-.0448,0],6:['radial',.707,-.707]},
  finger_lateral:{1:['radial',-.848,-1],2:['radial',-.866,-1],3:['tip','low',0],4:['bottom','high',-.0618],5:['aim',-.0399,0],10:['curl',0,1]},
  thumb_ap:{1:['radial',-.375,0],2:['radial',.375,0],3:['tip','high',0],4:['bottom','high',-.0519],5:['aim','high',0],9:['curl',.55,0],10:['turn',180,0]},
  thumb_oblique:{1:['radial',-.276,-.707],2:['radial',-.97,-.707],3:['tip','low',0],4:['bottom','high',-.0519],5:['aim','high',0]},
  thumb_lateral:{1:['radial',-.819,-1],2:['radial',-.899,-1],3:['span','low',.0539],4:['bottom','high',-.0519],5:['aim','high',0],9:['radial',-.707,-1]}
};
// Largest gap in metres between the examined digit and the receptor on the criterion.
const touch={finger_pa:.009,thumb_ap:.006,thumb_oblique:.008,thumb_lateral:.011};
async function run(b,id){
  const p=await b.newPage({viewport:{width:1320,height:880}}),errors=[];
  await p.context().setOffline(true);p.setDefaultTimeout(120000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(base+'#'+id,{timeout:120000});
  await p.waitForSelector('body[data-exam="'+id+'"][data-model=ready][data-ready=yes]');
  if(await p.getAttribute('body','data-guided')==='true'){
    await p.screenshot({path:out+id+'-guided.png'});
    await p.click('#chaptersToggle');await p.click('#guidedExit');
  }
  if(await p.getAttribute('#autoPlayToggle','aria-pressed')==='true')await p.click('#autoPlayToggle');
  const drive=`window.go=v=>{const s=document.querySelector('#progress');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))};
    window.tick=()=>new Promise(requestAnimationFrame);window.settle=async()=>{for(const end=performance.now()+9000;performance.now()<end&&document.querySelector('#fingerLabels').dataset.progress!=='1.000';)await tick()};`;
  await p.evaluate(drive);
  // The first correction runs as an animation on a hand-driven clock, so a busy machine cannot skip frames.
  // The rest use the reduced-motion path, which ends in the same pose.
  const steps=await p.evaluate(async()=>{
    document.querySelector('#menuList [data-index="0"]').click();go(0);await tick();
    const raf=window.requestAnimationFrame,queue=[],seen=[];let clock=performance.now();
    window.requestAnimationFrame=f=>queue.push(f);performance.now=()=>clock;
    go(100);
    for(let k=0;k<14;k++){clock+=170;queue.splice(0).forEach(f=>f(clock));const x=+document.querySelector('#fingerLabels').dataset.progress;if(seen.at(-1)!==x)seen.push(x)}
    window.requestAnimationFrame=raf;delete performance.now;queue.forEach(f=>raf(f));
    return seen;
  });
  assert(steps.length>5&&steps.at(-1)===1&&steps.every((x,i)=>!i||x>steps[i-1]),id+' animation '+steps);
  await p.emulateMedia({reducedMotion:'reduce'});
  const result=await p.evaluate(async([id,expect,touch])=>{
    const e=XrayApp.exams[id],el=s=>document.querySelector(s),svg=el('#fingerLabels'),bad=[],check=(ok,s)=>{if(!ok)bad.push(s)};
    check(e.topics.length===12,'chapters');
    check(el('#filmImg').naturalWidth===e.filmWidth&&el('#filmImg').naturalHeight===e.filmHeight,'film size');
    check(el('#otherFilm').naturalWidth===e.comparison.width,'paired film');
    let stages=0;const moves=[];
    for(const [i,t] of e.topics.entries()){
      el('#menuList [data-index="'+i+'"]').click();await tick();
      const film=t.film?e.films[t.film]:{src:e.filmSrc,width:e.filmWidth,height:e.filmHeight,filmTitle:e.filmTitle},ink=el('#overlayCanvas');
      check(el('#filmImg').getAttribute('src')===XrayApp.resolveSrc(film.src)&&ink.width===film.width&&ink.height===film.height,t.id+' film');
      check(el('#filmTitle').textContent===film.filmTitle,t.id+' film title');
      check(t.lines.length===3&&t.lines.flat().every(l=>[...l].length<=20),t.id+' line length');
      const subs=window.XraySubtitles?.[id]?.[t.id];
      if(subs)check(subs.cues.map(c=>c.text).join()===t.lines.flat().join(),t.id+' narration');
      let start;
      for(const [j,v] of [0,50,100].entries()){
        go(v);await tick();
        check(svg.dataset.topic===t.id&&+svg.dataset.phase===j,t.id+' phase '+j);
        for(const [name,x,y,,,rx,ry] of t.marks[j]){
          check(name&&x-(rx||0)>=0&&x+(rx||0)<=film.width&&y-(ry||0)>=0&&y+(ry||0)<=film.height,t.id+' region '+name);
          const edge=ink.getContext('2d').getImageData(Math.max(0,x-(rx||0)-14),y-14,28,28).data;
          check(edge.some(n=>n),t.id+' empty mark '+name);
        }
        check(!svg.innerHTML.includes('NaN'),t.id+' geometry');stages++;
        check(el('#statusText').textContent.trim(),t.id+' empty badge '+j);
        if(!j){start={...svg.dataset};if(t.fault)check(svg.querySelector('[data-motion-label]').textContent===t.fault,t.id+' fault caption')}
      }
      await settle();
      const stop={...svg.dataset},rule=expect[i+1];
      check(+stop.low>-.006,t.id+' bone through the receptor '+stop.low);
      if(touch&&!t.pose.lift)check(+stop.gap<=touch,t.id+' off the receptor '+stop.gap);
      if(!t.fault){check(!t.poseFrom,t.id+' silent move');continue}
      check(svg.querySelector('[data-motion-label]').textContent===t.pass+(t.neutral?'':' ✓'),t.id+' settles');
      if(!rule){if(!['spread','abd'].some(k=>k in t.poseFrom))check(false,t.id+' has no expected direction');continue}
      const [key,from,to]=rule,a=+start[key],z=+stop[key];
      check(Math.abs(z-to)<.002,t.id+' ends at '+key+' '+z);
      check(from==='low'?a<z-.003:from==='high'?a>z+.003:Math.abs(a-from)<.002,t.id+' starts at '+key+' '+a);
      moves.push((i+1)+' '+key+' '+a+'→'+z);
    }
    el('#rawBtn').click();check(el('#overlayCanvas').hidden,'raw film');el('#markedBtn').click();
    return {bad,stages,moves};
  },[id,expect[id],touch[id]]);
  await p.evaluate(()=>{document.querySelector('#menuList [data-index="0"]').click();go(100)});
  await p.screenshot({path:out+id+'.png'});
  for(const [w,h] of [[390,844],[844,390],[820,1180]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
    // The screenshot forces a repaint. Until then the page can still hold the desktop layout.
    await p.screenshot({path:out+id+'-'+w+'.png'});
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))result.bad.push('horizontal scroll '+w);
    const hit=await p.evaluate(()=>{const box=e=>e.getBoundingClientRect(),a=box(document.querySelector('[data-motion-label]').previousElementSibling);
      return ['#leftCaption','#jointExpand'].some(s=>{const b=box(document.querySelector(s));return b.width&&b.right>a.left&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom})});
    if(hit)result.bad.push('caption overlaps '+w);
  }
  await p.close();
  console.log(id,result.stages,'stages',result.moves.join(', '));
  assert.deepEqual([...result.bad,...errors],[],id);
}
(async()=>{
  const b=await open();
  try{for(const id of ids)await run(b,id).catch(e=>{console.error(e.message);process.exitCode=1});
    if(!process.exitCode)console.log('OK finger')}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
