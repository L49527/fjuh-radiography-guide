const {open,root}=require('./site_browser.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const b=await open();
 try {
  const p=await b.newPage({viewport:{width:1366,height:768}});
  await p.context().setOffline(true);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(root+'/site_guided/index.html').href+'#knee_lateral');
  // The software renderer stalls when this chapter first opens. Play the opening once before measuring.
  await p.waitForSelector('body[data-exam="knee_lateral"][data-model=ready][data-ready=yes]');
  await p.click('#chaptersToggle');await p.click('#drawerChapterList [data-index="4"]');
  await p.waitForFunction(()=>document.querySelector('#chapterAudio').currentTime>2.5);
  await p.click('#chaptersToggle');await p.click('#drawerChapterList [data-index="3"]');
  await p.waitForFunction(()=>document.body.dataset.topic!=='klat_posterior');
  await p.evaluate(()=>{
    window.observed={lines:[],moves:[]};
    const a=document.querySelector('#chapterAudio');
    const cues=XraySubtitles.knee_lateral.klat_posterior.cues;
    const acts=cues.filter(c=>c.actionStart).map(c=>c.actionStart);
    let held;
    const watch=()=>{
      if(document.body.dataset.topic==='klat_posterior'){
        const text=document.querySelector('#subtitleText').textContent;
        const n=observed.lines.length;
        if(!document.querySelector('#subtitleOverlay').hidden && cues[n]?.text===text)
          observed.lines.push(a.currentTime-cues[n].start);
        const gap=Number(document.querySelector('[data-condyles]')?.dataset.gap);
        // Count the first step away from the held pose. Waiting for a set gap adds about 0.2 s of easing.
        const act=acts[observed.moves.length];
        if(a.currentTime<act-.35) held=gap;
        else if(act && Math.abs(gap-held)>.05) observed.moves.push(a.currentTime);
      }
      requestAnimationFrame(watch);
    };
    watch();
  });
  await p.click('#chaptersToggle');await p.click('#drawerChapterList [data-index="4"]');
  const times=await p.evaluate(()=>XraySubtitles.knee_lateral.klat_posterior.cues.filter(c=>c.actionStart).map(c=>c.actionStart));
  const xs=[];
  for(const [i,t] of [1,times[0]-.4,times[0]+.9,times[1]-.4,times[1]+.9].entries()){
   await p.waitForFunction(t=>document.querySelector('#chapterAudio').currentTime>=t,t,{timeout:12000});
   const gap=Number(await p.locator('[data-condyles]').getAttribute('data-gap',{timeout:1000}));
   const x=Number(await p.locator('[data-fibula-head] ellipse').first().getAttribute('cx',{timeout:1500}));
   xs.push(x);
   console.log(t,gap,x);
   assert(i===2||i===4 ? Math.abs(gap)<.5 : (i===3?-gap:gap)>15);
   await p.screenshot({path:root+'/output/playwright/site_guided/knee_lateral-05-'+i+'.png'});
  }
  assert(xs[1]<xs[2] && xs[3]>xs[4] && Math.abs(xs[2]-xs[4])<.1);
  await p.waitForFunction(()=>observed.lines.length===7,null,{timeout:3100});
  const result=await p.evaluate(()=>observed);
  assert(result.lines.every(v=>Math.abs(v)<.3));
  assert.equal(result.moves.length,2);
  result.moves.forEach((t,i)=>assert(Math.abs(t-times[i])<.3));
  console.log(result);
  require('node:fs').writeFileSync(root+'/output/playwright/site_guided/knee_lateral-05-sync.json',JSON.stringify({times,...result,xs},null,2));
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
