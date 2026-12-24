// Offline check of the coccyx lessons. Pass one lesson id to run it alone.
// SHOTS=1 also saves every stage, and SHOTS=3,9 only those chapters, for a visual review.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href;
const out=root+'/output/coccyx/';fs.mkdirSync(out,{recursive:true});
const ids=process.argv[2]?[process.argv[2]]:['coccyx_ap','coccyx_lat','chest_pa','chest_lateral'];
const want=i=>process.env.SHOTS==='1'||(process.env.SHOTS||'').split(',').includes(String(i+1));
(async()=>{
 // GPU=1 draws on the graphics card, for when the processor is busy.
 const b=await open(process.env.GPU?['--use-angle=metal']:[]);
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
   if(!id.startsWith('coccyx')){assert(await q('#thoracicLabels').isHidden());await p.screenshot({path:out+id+'.png'});console.log(id,'ok');continue}
   if(await q('body').getAttribute('data-guided')==='true'){
    await p.screenshot({path:out+id+'-guided.png'});
    await q('#chaptersToggle').click();await q('#guidedExit').click();
   }
   if(await q('#autoPlayToggle').getAttribute('aria-pressed')==='true')await q('#autoPlayToggle').click();
   const go=(i,v)=>p.evaluate(([i,v])=>{
    document.querySelector('#menuList [data-index="'+i+'"]').click();
    const s=document.querySelector('#progress');
    s.value=v===0?100:0;s.dispatchEvent(new Event('input',{bubbles:true}));
    s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));
    return {...document.querySelector('#thoracicLabels').dataset};
   },[i,v]);
   // Progress is rounded, so 1.000 can show just before the last frame. Wait until the values stop changing.
   const done=()=>p.evaluate(()=>new Promise(end=>{let last='';(function look(){
    const d={...document.querySelector('#thoracicLabels').dataset},now=JSON.stringify(d);
    if(d.progress==='1.000'&&now===last)end(d);else{last=now;setTimeout(look,120)}
   })()}));
   const topics=await p.evaluate(id=>XrayApp.exams[id].topics.map(({id,move,moves,film,fault,corrections,pass,marks,lines})=>({id,move,moves,film,fault,corrections,pass,marks,lines})),id);
   const sizes=await p.evaluate(id=>{const e=XrayApp.exams[id],f=document.querySelector('#filmImg'),o=document.querySelector('#otherFilm'),x=document.querySelector('#extraFilm'),c=e.comparison;
    return {main:[e.filmWidth,e.filmHeight],seen:[f.naturalWidth,f.naturalHeight],other:[c.width,c.height],otherSeen:[o.naturalWidth,o.naturalHeight],extra:c.extra?[c.extra.width,c.extra.height]:0,extraSeen:c.extra?[x.naturalWidth,x.naturalHeight]:0}},id);
   assert.deepEqual(sizes.main,sizes.seen);assert.deepEqual(sizes.other,sizes.otherSeen);assert.deepEqual(sizes.extra,sizes.extraSeen);assert.equal(topics.length,12);
   for(const [i,t] of topics.entries()){
    for(const [j,v] of [0,50,100].entries()){
     const s=await go(i,v),[w,h]=t.film?sizes.other:sizes.main;assert.equal(s.topic,t.id);assert.equal(+s.phase,j);
     for(const [label,x,y,tx,ty,rx,ry] of t.marks[j]){
      assert(label&&x-rx>=0&&x+rx<=w&&y-ry>=0&&y+ry<=h&&tx>0&&tx<w&&ty>0&&ty<h,t.id+' '+label);
      // The label sits off the marked area, so the reader still sees the bone.
      assert(Math.abs(tx-x)>rx||Math.abs(ty-y)>ry,t.id+' '+label+' covers its landmark');
     }
     assert([].concat(t.lines[j]).every(l=>l.length&&l.length<=20),t.id+' line length');
     const moving=t.moves?j>0:t.move&&j===2;
     if(moving){assert(+s.progress<.2,t.id+' starts at the fault');t['s'+j]=s;
      if(want(i))await q('#stage').screenshot({path:out+id+'-'+String(i+1).padStart(2,'0')+'-'+j+'a.png'});t['e'+j]=await done()}
     else if(t.move&&!t.moves)assert.equal(+s.progress,0,t.id+' holds the fault');
     else assert.equal(+s.progress,1);
     if(moving)assert.equal(await q('[data-motion-label]').textContent(),t.pass+' ✓');
     assert(!(await q('#thoracicLabels').innerHTML()).includes('NaN'));
     if(!want(i))continue;
     await q('#stage').screenshot({path:out+id+'-'+String(i+1).padStart(2,'0')+'-'+j+'.png'});
     await p.evaluate(()=>new Promise(requestAnimationFrame));
     await q('#filmImg').locator('..').screenshot({path:out+id+'-film-'+String(i+1).padStart(2,'0')+'-'+j+'.png'});
    }
   }
   const n=(t,k,f)=>+t[k][f];
   if(id==='coccyx_ap'){
    const [,legs,side,height,why,short,more,right,left]=topics;
    assert(n(legs,'s2','hip')<5&&n(legs,'e2','hip')>20);
    assert(n(side,'s1','fieldx')>0&&n(side,'s2','fieldx')<0&&n(height,'s1','fieldy')>0&&n(height,'s2','fieldy')<0);
    assert.equal(n(why,'e2','beam'),10);assert.equal(n(short,'e1','beam'),10);assert.equal(n(short,'e2','beam'),10);assert.equal(n(more,'e2','beam'),15);
    // Measured on the mesh: leaning footward opens the gap, leaning headward closes it.
    assert(n(short,'s2','beam')<0&&n(short,'s2','gap')<n(why,'s2','gap')&&n(why,'s2','gap')<n(why,'e2','gap')&&n(why,'e2','gap')<n(more,'e2','gap')&&n(more,'e2','gap')>0);
    assert.equal(n(why,'s2','yaw'),0);assert.equal(n(why,'e2','yaw'),0);
    // Turned right, the symphysis lies towards the patient's right (-x) of the coccyx.
    assert(n(right,'s2','symphysis')<-10&&n(left,'s2','symphysis')>10&&Math.abs(n(right,'e2','symphysis'))<3&&Math.abs(n(left,'e2','symphysis'))<3);
    console.log(id,'gap mm: headward',short.s2.gap,'vertical',why.s2.gap,'10 deg',why.e2.gap,'15 deg',more.e2.gap,'| symphysis',right.s2.symphysis,left.s2.symphysis,'->',right.e2.symphysis);
   }else{
    const [,legs,side,height,,,fwd,aft,waist,,aec]=topics;
    assert(n(legs,'e2','hip')>40);
    assert(n(side,'s1','fieldx')>0&&n(side,'s2','fieldx')<0&&n(height,'s1','fieldy')>0&&n(height,'s2','fieldy')<0);
    // The upper (right) side tips towards the front (+x), then towards the back.
    assert(n(fwd,'s2','yaw')>90&&n(aft,'s2','yaw')<90&&n(fwd,'e2','yaw')===90&&n(aft,'e2','yaw')===90);
    assert(Math.abs(n(fwd,'s2','notch'))>Math.abs(n(fwd,'e2','notch'))+10&&n(fwd,'s2','notch')*n(aft,'s2','notch')<0);
    assert(n(waist,'s1','lean')<0&&n(waist,'s2','lean')>0&&n(waist,'e1','lean')===0);
    assert(n(aec,'s2','chamber')<0&&Math.abs(n(aec,'e2','chamber'))<.001);
    console.log(id,'notch mm',fwd.s2.notch,aft.s2.notch,'->',fwd.e2.notch);
   }
   await go(7,100);await done();await p.screenshot({path:out+id+'.png'});
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);
   for(const i of id==='coccyx_ap'?[5,7]:[6,3]){await go(i,100);await done();await p.screenshot({path:out+id+'-mobile-'+(i+1)+'.png'})}
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.setViewportSize({width:1320,height:880});
  }
  assert.deepEqual(errors,[]);console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
