// Offline check of both calcaneus lessons. Run both in parallel: they share no state.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href,out=root+'/output/calcaneus/';
fs.mkdirSync(out,{recursive:true});
// Fault sign for each move, read from the model while the fault is held.
const sign={internal:['yaw',1],external:['yaw',-1],kneeHigh:['knee',1],kneeLow:['knee',-1],head:['field',-1],feet:['field',1],forward:['field',1],backward:['field',-1]};
async function run(b,id){
  const p=await b.newPage({viewport:{width:1320,height:880}}),errors=[];
  await p.context().setOffline(true);p.setDefaultTimeout(45000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(base+'#'+id);
  await p.waitForSelector('body[data-exam="'+id+'"][data-model=ready][data-ready=yes]');
  if(await p.getAttribute('body','data-guided')==='true'){
    await p.screenshot({path:out+id+'-guided.png'});
    await p.click('#chaptersToggle');await p.click('#guidedExit');
  }
  if(await p.getAttribute('#autoPlayToggle','aria-pressed')==='true')await p.click('#autoPlayToggle');
  const result=await p.evaluate(async([id,sign])=>{
    const e=XrayApp.exams[id],el=s=>document.querySelector(s),svg=el('#calcaneusLabels'),bad=[],check=(ok,s)=>{if(!ok)bad.push(s)};
    const go=v=>{const s=el('#progress');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))};
    const tick=()=>new Promise(requestAnimationFrame);
    check(e.topics.length===12,'chapters');
    check(el('#filmImg').naturalWidth===e.filmWidth&&el('#filmImg').naturalHeight===e.filmHeight,'film size');
    check(el('#otherFilm').naturalWidth===e.comparison.width,'paired film');
    let stages=0;const moves=[];
    for(const [i,t] of e.topics.entries()){
      el('#menuList [data-index="'+i+'"]').click();
      check(t.lines.length===3&&t.lines.flat().every(l=>l.length<=20),t.id+' line length');
      const subs=window.XraySubtitles?.[id]?.[t.id];
      if(subs)check(subs.cues.map(c=>c.text).join()===t.lines.flat().join(),t.id+' narration');
      for(const [j,v] of [0,50,100].entries()){
        go(v);await tick();
        check(svg.dataset.topic===t.id&&+svg.dataset.phase===j,t.id+' phase '+j);
        for(const [name,x,y,tx,ty,rx,ry] of t.marks[j]){
          check(name&&x-rx>=0&&x+rx<=e.filmWidth&&y-ry>=0&&y+ry<=e.filmHeight,t.id+' region '+name);
          const px=el('#overlayCanvas').getContext('2d').getImageData(tx-2,ty-2,4,4).data;
          check(px.some(n=>n),t.id+' empty label '+name);
        }
        check(!svg.innerHTML.includes('NaN'),t.id+' geometry');stages++;
        // Updating the same beat again must not bring the detector in front of the bones.
        go(v);await tick();await tick();
        check(svg.dataset.plate===String(t.view!=='front'),t.id+' detector '+svg.dataset.plate);
      }
      if(!t.fault)continue;
      // Hold each fault, then let it settle on the criterion.
      for(const [move,fault,v,rest] of t.move2?[[t.move,t.fault,50,0],[t.move2,t.fault2,100,0]]:[[t.move,t.fault,0,100]]){
        go(rest);go(v);await tick();
        const start={...svg.dataset},text=svg.querySelector('[data-motion-label]').textContent,cast=+svg.querySelector('[data-shadow]')?.dataset.shadow;
        check(text===fault,t.id+' fault caption '+text);
        if(!t.move2)go(100);
        for(const end=performance.now()+6000;performance.now()<end&&svg.dataset.progress!=='1.000';)await tick();
        const stop={...svg.dataset},done=+svg.querySelector('[data-shadow]')?.dataset.shadow;
        check(svg.querySelector('[data-motion-label]').textContent===t.pass+' ✓',t.id+' settles');
        if(sign[move]){const [k,s]=sign[move];check(Math.sign(start[k]-stop[k])===s,t.id+' direction '+move)}
        // Every axial angle correction must lengthen the projected calcaneus.
        if(t.shadow)check(done>cast,t.id+' projected length '+cast+' to '+done);
        moves.push([t.id.slice(-2),move,t.shadow?cast.toFixed(2)+'→'+done.toFixed(2):start.yaw+'/'+start.knee+'/'+start.field]);
      }
    }
    el('#rawBtn').click();check(el('#overlayCanvas').hidden,'raw film');el('#markedBtn').click();
    return {bad,stages,moves};
  },[id,sign]);
  const pair=id.endsWith('axial')?6:5;
  await p.evaluate(i=>document.querySelector('#menuList [data-index="'+i+'"]').click(),pair);
  await p.screenshot({path:out+id+'.png'});
  for(const [w,h] of [[390,844],[844,390],[820,1180]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))result.bad.push('horizontal scroll '+w);
    const hit=await p.evaluate(()=>{const box=e=>e.getBoundingClientRect(),a=box(document.querySelector('[data-motion-label]').previousElementSibling);
      return ['#leftCaption','#jointExpand'].some(s=>{const b=box(document.querySelector(s));return b.width&&b.right>a.left&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom})});
    if(hit)result.bad.push('caption overlaps '+w);
    await p.screenshot({path:out+id+'-'+w+'.png'});
  }
  console.log(id,result.stages,'stages',JSON.stringify(result.moves));
  assert.deepEqual([...result.bad,...errors],[],id);
}
// The detector box sits in the shared scene. Another lesson must show the plain charcoal at the stage edge.
async function leak(b){
  const p=await b.newPage({viewport:{width:1100,height:700}});p.setDefaultTimeout(45000);
  await p.context().setOffline(true);
  await p.goto(base+'#knee_ap');
  await p.waitForSelector('body[data-exam=knee_ap][data-model=ready][data-ready=yes]');await p.waitForTimeout(300);
  const png=(await p.locator('#stage canvas:not([hidden])').screenshot()).toString('base64');
  const edge=await p.evaluate(async png=>{
    const i=new Image;i.src='data:image/png;base64,'+png;await i.decode();
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;
    const x=c.getContext('2d');x.drawImage(i,0,0);
    return [...x.getImageData(6,i.height>>1,1,1).data].slice(0,3);
  },png);
  assert.deepEqual(edge,[10,11,13],'calcaneus parts leak into knee_ap');
}
(async()=>{
  const b=await open();
  try{await Promise.all([...['calcaneus_axial','calcaneus_lateral'].map(id=>run(b,id)),leak(b)]);console.log('OK calcaneus')}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
