const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href;
const out=root+'/output/lspine/';
(async()=>{
 const b=await open();
 try{
  const p=await b.newPage({viewport:{width:1320,height:880}});
  await p.context().setOffline(true);p.setDefaultTimeout(45000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const shot=name=>p.screenshot({path:out+name+'.png'});
  for(const id of ['lspine_ap','lspine_lat','lspine_flexion','lspine_extension','lspine_rpo','lspine_lpo','chest_pa','chest_lateral']){
   await p.goto(base+'#'+id);
   await p.waitForSelector('body[data-exam="'+id+'"][data-model=ready][data-ready=yes]');
   const q=s=>p.locator(s);
   if(!id.startsWith('lspine')){
    assert(await q('#lumbarLabels').isHidden());await shot(id);continue;
   }
   if(await q('body').getAttribute('data-guided')==='true'){
    await q('#chaptersToggle').click();await q('#guidedExit').click();
   }
   if(await q('#autoPlayToggle').getAttribute('aria-pressed')==='true')await q('#autoPlayToggle').click();
   await q('#lumbarLabels').waitFor();
   await p.waitForFunction(()=>document.querySelector('#lumbarLabels').dataset.progress==='1.000');
   await shot(id);
   await p.setViewportSize({width:820,height:620});
   const count=await p.evaluate(id=>{
    const e=XrayApp.exams[id],el=s=>document.querySelector(s),slider=el('#progress'),svg=el('#lumbarLabels');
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
      check(t.marks[j].every(([,x,y,a,b])=>[x,a].every(k=>k>0&&k<e.filmWidth)&&[y,b].every(k=>k>0&&k<e.filmHeight)),'coordinates');
      check(t.lines[j].length<=20&&t.lines[j].length>0,'cue');
      check(!svg.innerHTML.includes('NaN'),'geometry');
      n++;
     }
    }return n;
   },id);
   assert.equal(count,36);
   await p.setViewportSize({width:1320,height:880});
   const target={lspine_ap:4,lspine_lat:8,lspine_flexion:7,lspine_extension:7,lspine_rpo:8,lspine_lpo:9}[id];
   await p.evaluate(i=>{document.querySelector('#menuList [data-index="'+i+'"]').click();let s=document.querySelector('#progress');s.value=50;s.dispatchEvent(new Event('input',{bubbles:true}))},target);
   const read=()=>q('#lumbarLabels').evaluate(s=>({...s.dataset}));
   const start=await read();
   await p.waitForFunction(()=>document.querySelector('#lumbarLabels').dataset.progress==='1.000');
   const end=await read();
   assert(['roll','bend','hip','beam','progress'].some(k=>start[k]!==end[k]),id+' animation');
   await shot(id+'-detail');
   await p.setViewportSize({width:390,height:844});
   await shot(id+'-mobile');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.setViewportSize({width:1320,height:880});
   console.log(id,count,'stages',start.roll,start.bend,'->',end.roll,end.bend);
  }
  assert.deepEqual(errors,[]);console.log('OK: 216 stages and chest PA/lateral');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
