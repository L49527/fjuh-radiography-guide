const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href;
const out=root+'/output/tspine/';
(async()=>{
 const b=await open();
 try{
  const p=await b.newPage({viewport:{width:1320,height:880}});
  await p.context().setOffline(true);p.setDefaultTimeout(45000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const shot=name=>p.screenshot({path:out+name+'.png'});
  for(const id of ['tspine_ap','tspine_lat','chest_pa','chest_lateral']){
   await p.goto(base+'#'+id);
   await p.waitForSelector('body[data-exam="'+id+'"][data-model=ready][data-ready=yes]');
   const q=s=>p.locator(s);
   if(!id.startsWith('tspine')){
    assert(await q('#thoracicLabels').isHidden());await shot(id);continue;
   }
   if(await q('body').getAttribute('data-guided')==='true'){
    await q('#chaptersToggle').click();await q('#guidedExit').click();
   }
   if(await q('#autoPlayToggle').getAttribute('aria-pressed')==='true')await q('#autoPlayToggle').click();
   await q('#thoracicLabels').waitFor();
   await p.waitForFunction(()=>document.querySelector('#thoracicLabels').dataset.progress==='1.000');
   await shot(id);
   await p.setViewportSize({width:820,height:620});
   const count=await p.evaluate(id=>{
    const e=XrayApp.exams[id],el=s=>document.querySelector(s),slider=el('#progress'),svg=el('#thoracicLabels');
    const check=(ok,s)=>{if(!ok)throw Error(id+' '+s)};
    check(e.topics.length===12,'chapters');
    check(el('#filmImg').naturalWidth===e.filmWidth&&el('#filmImg').naturalHeight===e.filmHeight,'dimensions');
    check(el('#otherFilm').naturalWidth===e.comparison.width,'paired film');
    let n=0;
    for(const [i,t] of e.topics.entries()){
     el('#menuList [data-index="'+i+'"]').click();
     for(const [j,v] of [0,50,100].entries()){
      slider.value=v;slider.dispatchEvent(new Event('input',{bubbles:true}));
      check(svg.dataset.topic===t.id&&+svg.dataset.phase===j,'3D '+t.id+' '+j);
      const [[label,x,y,tx,ty,rx,ry]]=t.marks[j];
      check(label&&x-rx>0&&x+rx<e.filmWidth&&y-ry>0&&y+ry<e.filmHeight,'region bounds');
      const canvas=el('#overlayCanvas'),ctx=canvas.getContext('2d');
      check(ctx.getImageData(tx-2,ty-2,4,4).data.some(v=>v),'empty label '+t.id+' '+j);
      const cues=XraySubtitles[id][t.id].cues,cue=cues.find(c=>c.phase===['bad','fix','pass'][j]);
      check(cues.map(c=>c.text).join()===t.lines.flat().join(),'narration');
      if(t.move&&(t.move2?j>0:t.startPhase===j))check(cue.end-cue.start>=t.motionSec,'animation length');
      check([].concat(t.lines[j]).every(l=>l.length<=20&&l.length>0),'cue');
      check(!svg.innerHTML.includes('NaN'),'geometry');
      n++;
     }
    }
    el('#rawBtn').click();check(el('#overlayCanvas').hidden,'raw');
    el('#markedBtn').click();check(!el('#overlayCanvas').hidden,'marked');return n;
   },id);
   assert.equal(count,36);
   await p.setViewportSize({width:1320,height:880});
   // Each fault is named, then settles on its criterion. Rotation is shown both ways.
   const seen=new Map(),fields=[];
   for(const [i,t] of (await p.evaluate(id=>XrayApp.exams[id].topics.map(({move,fault,pass,move2,fault2})=>({move,fault,pass,move2,fault2})),id)).entries()){
    if(!t.fault)continue;
    await p.evaluate(i=>document.querySelector('#menuList [data-index="'+i+'"]').click(),i);
    // The correction runs as soon as the phase changes, so trigger and read in one page call.
    // A two-way chapter shows the criterion first, then one fault in each later phase.
    for(const [move,fault,v] of t.move2?[[t.move,t.fault,50],[t.move2,t.fault2,100]]:[[t.move,t.fault,0]]){
    const [text,roll,field]=await p.evaluate(async ([want,v])=>{
     const go=v=>{const s=document.querySelector('#progress');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))};
     go(v?0:100);go(v);
     for(const end=performance.now()+3000;performance.now()<end;){
      const text=document.querySelector('[data-motion-label]')?.textContent;
      if(text===want){const d=document.querySelector('#thoracicLabels').dataset;return [text,+d.roll,d.fieldx+','+d.field];}
      await new Promise(requestAnimationFrame);
     }
     return ['no fault caption'];
    },[fault,v]);
    assert.equal(text,fault,id+' chapter '+(i+1));seen.set(move,roll);
    if(t.move2)fields.push(field.split(',').map(Number));
    }
    await p.evaluate(()=>{const s=document.querySelector('#progress');s.value=100;s.dispatchEvent(new Event('input',{bubbles:true}))});
    await p.waitForFunction(s=>document.querySelector('[data-motion-label]').textContent===s,t.pass+' ✓',{timeout:9000});
   }
   // Paired field faults must sit on opposite sides of the resting field (0, 0).
   for(let k=0;k<fields.length;k+=2)assert(fields[k][0]*fields[k+1][0]<0||fields[k][1]*fields[k+1][1]<0,id+' field '+JSON.stringify(fields));
   assert.equal(fields.length,id==='tspine_ap'?2:4);
   const rest=id==='tspine_ap'?0:90,[one,two]=id==='tspine_ap'?['rollL','rollR']:['fwd','aft'];
   assert(seen.has(one)&&seen.has(two),id+' both directions');
   // Read while the correction may already be running, so compare direction, not size.
   const [a,b]=[one,two].map(k=>seen.get(k)-rest);
   assert(a*b<0,id+' opposite faults '+a+' '+b);
   const target=8;
   const read=()=>q('#thoracicLabels').evaluate(s=>({...s.dataset}));
   // Trigger and read in one page call, so a slow computer cannot finish the movement in between.
   const start=await p.evaluate(async i=>{
    document.querySelector('#menuList [data-index="'+i+'"]').click();
    const s=document.querySelector('#progress'),d=document.querySelector('#thoracicLabels').dataset;
    s.value=50;s.dispatchEvent(new Event('input',{bubbles:true}));
    for(const end=performance.now()+9000;d.progress==='1.000'&&performance.now()<end;)await new Promise(requestAnimationFrame);
    return {...d};
   },target);
   // Progress is rounded, so 1.000 can show a frame before the end. Let the movement stop before reading it.
   await p.waitForFunction(()=>document.querySelector('#thoracicLabels').dataset.progress==='1.000');
   await p.evaluate(()=>new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())),50)));
   const end=await read();
   assert(+start.roll!==+end.roll && +end.roll===(id==='tspine_ap'?0:90),id+' rotation correction');
   await shot(id+'-detail');
   await p.setViewportSize({width:390,height:844});
   await shot(id+'-mobile');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await p.evaluate(()=>{const box=e=>e.getBoundingClientRect(),a=box(document.querySelector('[data-motion-label]').previousElementSibling);
    return ['#leftCaption','#jointExpand'].every(s=>{const b=box(document.querySelector(s));return !b.width||b.right<=a.left||b.left>=a.right||b.bottom<=a.top||b.top>=a.bottom})}),id+' caption overlaps');
   await p.setViewportSize({width:1320,height:880});
   console.log(id,count,'stages',start.roll,start.progress,'->',end.roll,end.progress);
  }
  assert.deepEqual(errors,[]);console.log('OK: 72 stages and chest PA/lateral');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
