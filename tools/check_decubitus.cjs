// Offline check of the left lateral decubitus abdomen, with the other abdomen lessons and two chest lessons as regression.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href;
const out=root+'/output/decubitus/';fs.mkdirSync(out,{recursive:true});
const lesson='abdomen_lld',ids=process.argv[2]?[process.argv[2]]:[lesson,'kub','abdomen_pa_erect','chest_pa','chest_lateral'];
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
   if(id!==lesson){assert(await q('#thoracicLabels').isHidden());await p.screenshot({path:out+id+'.png'});console.log(id,'ok');continue}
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
   const done=()=>p.waitForFunction(()=>document.querySelector('#thoracicLabels').dataset.progress==='1.000')
    .then(()=>p.waitForTimeout(100)) // 0.9995 already prints as 1.000, a frame before the pose lands.
    .then(()=>q('#thoracicLabels').evaluate(e=>({...e.dataset})));
   const topics=await p.evaluate(id=>XrayApp.exams[id].topics.map(({id,move,moves,fault,corrections,pass,marks,lines,film})=>({id,move,moves,fault,corrections,pass,marks,lines,other:film==='other'})),id);
   const film=await p.evaluate(id=>{const e=XrayApp.exams[id],f=document.querySelector('#filmImg');return [e.filmWidth,e.filmHeight,f.naturalWidth,f.naturalHeight,document.querySelector('#otherFilm').naturalWidth,e.comparison.width,e.comparison.height]},id);
   assert.deepEqual(film.slice(0,2),film.slice(2,4));assert.equal(film[4],film[5]);assert.equal(topics.length,12);
   // Narration equals the on-screen captions, and each correction ends before its sentence does.
   const said=await p.evaluate(id=>[XraySubtitles[id],XrayApp.exams[id].topics.map(t=>t.motionSec)],id);
   for(const [i,t] of topics.entries()){
    const cues=said[0][t.id].cues;
    assert.deepEqual(cues.map(c=>c.phase+c.text),t.lines.flatMap((l,j)=>[].concat(l).map(x=>['bad','fix','pass'][j]+x)));
    for(const f of t.moves?['fix','pass']:t.move?['pass']:[]){const c=cues.filter(c=>c.phase===f).at(-1);assert(c.end-c.start>=said[1][i],t.id+' motion outlasts the sentence')}
   }
   const s={};
   for(const [i,t] of topics.entries())for(const [j,v] of [0,50,100].entries()){
    const a=await go(i,v);assert.equal(a.topic,t.id);assert.match(await q('#filmTitle').textContent(),t.other?/仰臥/:/左側臥/);assert.equal(+a.phase,j);
    const [fw,fh]=t.other?film.slice(5):film;
    for(const [label,x,y,tx,ty,rx,ry] of t.marks[j])assert(label&&x-rx>=0&&x+rx<=fw&&y-ry>=0&&y+ry<=fh&&tx>0&&tx<fw&&ty>0&&ty<fh,t.id+' '+label);
    assert([].concat(t.lines[j]).every(l=>l.length&&l.length<=20),t.id+' line length');
    const moving=t.moves?j>0:t.move&&j===2;
    if(moving){
     assert(+a.progress<.2,t.id+' starts at the fault');
     s[(t.moves?t.moves[j-1]:t.move)]=[a,await done()];
     if(t.pass)assert.equal(await q('[data-motion-label]').textContent(),t.pass+' ✓');
    }else if(t.move&&!t.moves)assert.equal(+a.progress,0,t.id+' holds the fault');
    else assert.equal(+a.progress,1);
    assert(!(await q('#thoracicLabels').innerHTML()).includes('NaN'));
    await q('#stage').screenshot({path:out+id+'-'+String(i+1).padStart(2,'0')+'-'+j+'.png'});
   }
   // The upper (right) side falls back: spinous tips toward the table (+), upper iliac wing wider. The other way mirrors it.
   const [b0,b1]=s.back,[f0,f1]=s.forward;
   assert(+b0.yaw<0&&+b0.spinous>5&&+b0.up>+b0.down);assert(+f0.yaw>0&&+f0.spinous<-5&&+f0.down>+f0.up);
   for(const e of [b1,f1]){assert.equal(Math.abs(+e.yaw),0);assert(Math.abs(+e.spinous)<3&&Math.abs(e.up-e.down)<6)}
   assert(+s.beam[0].tilt>5&&+s.beam[1].tilt===0);
   assert(+s.center[0].fieldy===-.05&&+s.center[1].fieldy===0);
   assert(+s.low[0].fieldx>0&&+s.low[1].fieldx===0);assert(+s.caudal[0].fieldy<0&&+s.caudal[1].fieldy===0);
   assert(+s.sag[0].sag>0&&+s.sag[1].sag===0);assert(+s.breathe[0].breath<0&&Math.abs(+s.breathe[1].breath)===0);
   assert(+s.supine[0].lying<.2&&+s.supine[1].lying===1);
   console.log(id,'36 stages; spinous',b0.spinous,'/',f0.spinous,'mm; wings up:down',b0.up+':'+b0.down,f0.up+':'+f0.down,'->',b1.up+':'+b1.down);
   await go(6,50);await done();await p.screenshot({path:out+id+'.png'});
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);await p.screenshot({path:out+id+'-mobile.png'});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.setViewportSize({width:1320,height:880});
  }
  assert.deepEqual(errors,[]);console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
