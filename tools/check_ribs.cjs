// Offline check of the oblique rib lessons. Pass one lesson id to run it alone.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href;
const out=root+'/output/ribs/';fs.mkdirSync(out,{recursive:true});
const ids=process.argv[2]?[process.argv[2]]:['ribs_rao','ribs_lao','chest_pa','chest_lateral'];
(async()=>{
 const b=await open();
 try{
  const p=await b.newPage({viewport:{width:1320,height:880}});
  await p.context().setOffline(true);p.setDefaultTimeout(30000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  for(const id of ids){
   await p.goto(base+'#'+id);
   await p.waitForSelector('body[data-exam="'+id+'"][data-model=ready][data-ready=yes]');
   const q=s=>p.locator(s);
   if(!id.startsWith('ribs')){assert(await q('#thoracicLabels').isHidden());await p.screenshot({path:out+id+'.png'});console.log(id,'ok');continue}
   if(await q('body').getAttribute('data-guided')==='true'){
    await p.screenshot({path:out+id+'-guided.png'});
    await q('#chaptersToggle').click();await q('#guidedExit').click();
   }
   if(await q('#autoPlayToggle').getAttribute('aria-pressed')==='true')await q('#autoPlayToggle').click();
   const d=id==='ribs_rao'?1:-1;
   const go=(i,v)=>p.evaluate(([i,v])=>{
    document.querySelector('#menuList [data-index="'+i+'"]').click();
    const s=document.querySelector('#progress');
    s.value=v===0?100:0;s.dispatchEvent(new Event('input',{bubbles:true}));
    s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));
    return {...document.querySelector('#thoracicLabels').dataset};
   },[i,v]);
   // Progress is rounded, so 1.000 can show a frame before the end. Let the movement stop before reading it.
   const done=()=>p.waitForFunction(()=>document.querySelector('#thoracicLabels').dataset.progress==='1.000')
    .then(()=>p.evaluate(()=>new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())),50))))
    .then(()=>q('#thoracicLabels').evaluate(e=>({...e.dataset})));
   const topics=await p.evaluate(id=>XrayApp.exams[id].topics.map(({id,move,moves,fault,corrections,pass,marks,lines})=>({id,move,moves,fault,corrections,pass,marks,lines})),id);
   const film=await p.evaluate(id=>{const e=XrayApp.exams[id],f=document.querySelector('#filmImg');return [e.filmWidth,e.filmHeight,f.naturalWidth,f.naturalHeight,document.querySelector('#otherFilm').naturalWidth,e.comparison.width]},id);
   assert.deepEqual(film.slice(0,2),film.slice(2,4));assert.equal(film[4],film[5]);assert.equal(topics.length,12);
   for(const [i,t] of topics.entries()){
    for(const [j,v] of [0,50,100].entries()){
     const s=await go(i,v);assert.equal(s.topic,t.id);assert.equal(+s.phase,j);
     for(const [label,x,y,tx,ty,rx,ry] of t.marks[j])assert(label&&x-rx>=0&&x+rx<=film[0]&&y-ry>=0&&y+ry<=film[1]&&tx>0&&tx<film[0]&&ty>0&&ty<film[1],t.id+' '+label);
     assert([].concat(t.lines[j]).every(l=>l.length&&l.length<=20),t.id+' line length');
     const moving=t.moves?j>0:t.move&&j===2;
     if(moving){assert(+s.progress<.2,t.id+' starts at the fault');t['s'+j]=s;t['e'+j]=await done()}
     else if(t.move&&!t.moves)assert.equal(+s.progress,0,t.id+' holds the fault');
     else assert.equal(+s.progress,1);
     if(moving&&t.pass)assert.equal(await q('[data-motion-label]').textContent(),t.pass+' ✓');
     assert(!(await q('#thoracicLabels').innerHTML()).includes('NaN'));
     if(j===(t.fault?0:2)||t.moves&&j===1)await q('#stage').screenshot({path:out+id+'-'+String(i+1).padStart(2,'0')+'.png'});
    }
   }
   const [,turn,side,height,,under,over,,inspire,expire,,pair]=topics;
   assert.equal(+turn.e2.yaw,45*d);assert(Math.abs(+turn.s2.yaw)<10);
   assert(+side.s2.fieldx*d<0);assert.equal(Math.abs(+side.e2.fieldx),0);
   assert(+height.s1.fieldy<0&&+height.s2.fieldy>0);
   // The sternum sits near the spine when under-rotated and near the margin when over-rotated.
   assert(+under.s2.sternum<+under.e2.sternum&&+over.s2.sternum>+over.e2.sternum);
   assert(+under.s2.yaw*d>0&&+under.s2.yaw*d<45&&+over.s2.yaw*d>45&&+under.e2.yaw===45*d&&+over.e2.yaw===45*d);
   assert(+inspire.s2.lift>0&&+expire.s2.lift<0);assert.equal(+pair.e2.yaw,-45*d);assert(+pair.e2.sternum>0&&+pair.e2.sternum<1);
   console.log(id,'36 stages; sternum',under.s2.sternum,'->',under.e2.sternum,'|',over.s2.sternum,'->',over.e2.sternum);
   await go(5,100);await done();await p.screenshot({path:out+id+'.png'});
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);await p.screenshot({path:out+id+'-mobile.png'});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.setViewportSize({width:1320,height:880});
  }
  assert.deepEqual(errors,[]);console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
