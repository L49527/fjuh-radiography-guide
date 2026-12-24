const {open,root}=require('./site_browser.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const scripts=JSON.parse(fs.readFileSync(__dirname+'/guided_scripts.json','utf8'));
(async()=>{
 const b=await open();
 try{
 const p=await b.newPage({viewport:{width:1100,height:660}});
 const out=root+'/output/standing-review/';
 fs.mkdirSync(out,{recursive:true});
 await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,350))});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))});
 let twoWay=0;
 for(const kind of ['ap','lateral']){
 const id='standing_knee_'+kind;
 await p.goto('about:blank');
 await p.goto(pathToFileURL(root+'/site_guided/index.html').href+'#'+id);
 await p.waitForSelector('body[data-exam=' + id + '][data-film=ready][data-model=ready]',{timeout:9000});
 await p.screenshot({path:out+kind+'.png'});
 assert.equal(await p.locator('.drawer-chapter-item').count(),12);
 await p.locator('#playerCompare').click({timeout:2000});
 assert.equal(await p.locator('#comparisonImages img:visible').count(),3);
 await p.keyboard.press('Escape');
 if(kind==='lateral'){
   await p.evaluate(()=>document.querySelectorAll('.drawer-chapter-item')[2].click());
   await p.waitForFunction(()=>/右 R (1[1-9]|2[0-8])°/.test(document.querySelector('#standingLabels').textContent),null,{timeout:18000});
   await p.screenshot({path:out+'motion.png'});
   await p.waitForFunction(()=>document.querySelector('#standingLabels').textContent.includes('30°'),null,{timeout:10000});
 }
 await p.evaluate(()=>document.querySelector('#guidedExit').click());
 await p.evaluate(()=>{if(document.querySelector('#autoPlayToggle').getAttribute('aria-pressed')==='true')document.querySelector('#autoPlayToggle').click()});
 for(let i=0;i<12;i++){
 await p.evaluate(i=>{const s=document.querySelector('#topicSelect');s.value=i;s.dispatchEvent(new Event('change'));},i);
 await p.evaluate(()=>document.querySelector('#filmImg').decode());
 const t=await p.evaluate(([id,i])=>window.XrayApp.exams[id].topics[i],[id,i]);
 const script=scripts.exams[id][i];
 assert.equal(script.id,t.id);
 assert.deepEqual(script.cues.map(c=>c.text),t.lines.flat());
 assert(t.lines.flat().every(l=>l.length<=20),t.id+' sentence length');
 const voice=await p.evaluate(([id,topic])=>XraySubtitles[id][topic].cues,[id,t.id]);
 assert.deepEqual(voice.map(c=>c.text),t.lines.flat());
 // The spoken correction must last at least as long as its movement.
 if(t.corrections)for(const phase of ['fix','pass']){
  const said=voice.filter(c=>c.phase===phase).at(-1);
  assert(said.end-(said.actionStart??said.start)>=t.motionSec,t.id+' '+phase+' movement outlasts the sentence');
 }
 const state=()=>p.evaluate(()=>({...document.querySelector('#standingLabels').dataset,label:document.querySelector('[data-motion-label]')?.textContent}));
 const slide=v=>p.evaluate(v=>{const s=document.querySelector('#progress');s.value=v;s.dispatchEvent(new Event('input'))},v);
 if(t.move){
  // Every fault is shown, then moves to the criterion. Two-way chapters mirror each other.
  const starts=t.corrections?[[50,1,0],[100,-1,1]]:[[0,1,0]];
  for(const [v,sign,n] of starts){
   await slide(v);
   const a=await state();
   assert.equal(+a.offset,sign*t.error,t.id+' fault');assert.equal(a.label,t.steps[n]);
   if(!t.corrections)await slide(100);
   await p.waitForFunction(()=>document.querySelector('#standingLabels').dataset.progress==='1.000',null,{timeout:6000});
   const z=await state();
   assert(Math.abs(z.offset)<.01,t.id+' criterion '+z.offset);assert.equal(z.label,t.pass+' ✓');
  }
  if(t.corrections)twoWay++;
 }
 const width=await p.locator('#filmImg').evaluate(f=>f.naturalWidth);
 assert.equal(width,{A:750,B:365,C:380}[t.panel]);
 for(const value of [0,50,100]){
 const label=await p.evaluate(value=>{
 const s=document.querySelector('#progress');s.value=value;s.dispatchEvent(new Event('input'));
 return document.querySelector('#standingLabels').textContent;
 },value);
 if(value===100&&kind==='lateral')assert(label.includes('30°'),label);
 if(t.move && value===50){
   await p.evaluate(()=>document.querySelector('#resetViewBtn').click());
   assert.equal(await p.locator('#progress').inputValue(),'100');
   await p.evaluate(()=>{const s=document.querySelector('#progress');s.value=50;s.dispatchEvent(new Event('input'))});
 }
 if([2,6,9].includes(i)&&value===50)await p.screenshot({path:out+kind+i+'.png'});
 }
 }
 console.log(id,'12 chapters checked');
 }
 await p.setViewportSize({width:844,height:390});
 await p.evaluate(()=>document.querySelector('#runAllBtn').click());
 await p.evaluate(()=>document.querySelectorAll('.drawer-chapter-item')[9].click());
 await p.screenshot({path:out+'mobile.png'});
 await p.evaluate(()=>document.querySelector('#jointExpand').click());
 await p.evaluate(()=>document.querySelector('#jointReset').click());
 assert((await p.locator('#standingLabels').textContent()).includes('30°'));
 await p.keyboard.press('Escape');
 await p.evaluate(()=>location.hash='knee_ap');
 await p.waitForSelector('body[data-exam=knee_ap][data-film=ready]',{timeout:6000});
 assert(await p.locator('#standingLabels').isHidden());
 assert.equal(twoWay,4);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
