// Femur and lower leg lessons: chapters, both films, leader lines, and every
// correction measured on the bones. Usage: node tools/check_legs.cjs [exam] [--shots] [--phone] | --player
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const out=path.join(root,'output/playwright/site_guided/legs');
const base=pathToFileURL(path.join(root,'site_guided/index.html')).href;
const args=process.argv.slice(2), all=['femur_ap','femur_lateral','leg_ap','leg_lateral'];
const exams=args.filter(a=>all.includes(a)), shots=args.includes('--shots'), phone=args.includes('--phone');
// Kneecap gap: these bones have no cartilage, so the outlines overlap least, never part.
// [starts], end: what the bones must show. A null start is a chapter with one fault.
const half=v=>v>.44&&v<.56, more=v=>v>.64, less=v=>v<.36, flush=v=>Math.abs(v)<1.5, is=n=>v=>Math.abs(v-n)<.02;
const cases={
 femur_ap_edge:[[null,is(0)],is(5)], femur_ap_space:[[null,is(0)],is(1)],
 femur_ap_knee:[[more,less],half], femur_ap_hip:[[null,v=>v>12],v=>v<9.5],
 femur_ap_angles:[[null,is(3)],is(15.5)], femur_ap_whole:[[null,is(-20)],is(3)],
 femur_lateral_flex:[[null,is(0)],is(22)], femur_lateral_other:[[null,is(-14)],is(42)],
 femur_lateral_condyles:[[v=>v>6,v=>v<-6],flush], femur_lateral_distal:[[null,is(0)],is(1)],
 femur_lateral_patella:[[null,v=>v<-10],v=>v>-5], femur_lateral_trauma:[[null,is(0)],is(90)],
 leg_ap_space:[[null,is(0)],is(1)], leg_ap_knee:[[more,less],half], leg_ap_ankle:[[more,less],half],
 leg_ap_whole:[[null,is(-22)],is(0)], leg_ap_foot:[[null,is(35)],is(0)],
 leg_lateral_flex:[[null,is(0)],is(22)], leg_lateral_parallel:[[is(9),is(-9)],is(0)],
 leg_lateral_knee:[[v=>v>6,v=>v<-6],flush], leg_lateral_ankle:[[v=>v<0,v=>v>.5],v=>v>.1&&v<.45],
 leg_lateral_whole:[[null,is(-26)],is(-3)], leg_lateral_tuberosity:[[null,v=>v>4],v=>v<2.5],
 leg_lateral_supine:[[null,is(0)],is(90)],
};
async function run(id){
 const browser=await open(), problems=[];
 const verify=(ok,msg)=>{if(!ok)problems.push(msg);};
 try{
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1366,height:768}});
 await p.context().setOffline(true);
 p.on('pageerror',e=>problems.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push('network '+r.url());});
 await p.goto(base+'#'+id);
 await p.waitForSelector('body[data-exam="'+id+'"][data-ready=yes]',{timeout:20000});
 if(await p.locator('body').getAttribute('data-guided')==='true'){await p.click('#chaptersToggle');await p.click('#guidedExit');}
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.locator('#autoPlayToggle').evaluate(b=>b.click());
 const exam=await p.evaluate(id=>{const e=XrayApp.exams[id];return {src:[e.filmSrc,e.comparison.src].map(XrayApp.resolveSrc),size:[[e.filmWidth,e.filmHeight],[e.comparison.width,e.comparison.height]],topics:e.topics.map(t=>({id:t.id,film:t.film,roi:t.roi,marks:t.roiLandmarks,draws:!!t.drawDetail}))};},id);
 assert.equal(exam.topics.length,12);
 const shot=async name=>{if(shots)await p.screenshot({path:path.join(out,(phone?'m-':'')+name+'.png')});};
 const click=s=>p.locator(s).evaluate(b=>b.click());
 const guide=()=>p.evaluate(()=>{const g=document.querySelector('[data-leg-guides]');return {offset:+g.dataset.offset,text:g.querySelector('[data-leg-caption]').textContent};});
 for(const [i,t] of exam.topics.entries()){
 const far=t.film==='other'?1:0,[W,H]=exam.size[far];
 for(const [x,y,s] of t.roi)verify(x-s/2>=0&&y-s/2>=0&&x+s/2<=W&&y+s/2<=H,t.id+' crop '+[x,y,s]);
 for(const m of t.marks)verify(m[0]>=0&&m[0]<=W&&m[1]>=0&&m[1]<=H&&m[2]>40&&m[2]<W-40&&m[3]>30&&m[3]<H-30,t.id+' mark '+m);
 await click('#menuList [data-index="'+i+'"]');
 await p.waitForTimeout(120);
 const film=await p.evaluate(()=>{const f=document.getElementById('filmImg'),o=f.parentElement.querySelector('canvas');return {src:f.getAttribute('src'),size:[f.naturalWidth,f.naturalHeight],overlay:[o.width,o.height]};});
 verify(film.src===exam.src[far],t.id+' film'); verify(film.size.join()===[W,H].join()&&film.overlay.join()===[W,H].join(),t.id+' film size '+JSON.stringify([film.size,film.overlay]));
 const bones=await p.locator('#legLabels').evaluate(e=>!e.hasAttribute('hidden')&&e.textContent.length>3);
 verify(bones===!t.draws,t.id+' bone view '+bones);
 const spec=cases[t.id];
 if(!spec){await shot(t.id);continue;}
 const one=spec[0][0]===null;
 for(const [k,test] of (one?[[1,spec[0][1]]]:[...spec[0].entries()])){
 await click(one||k===0?'#fromBtn':'#toBtn');
 await p.waitForTimeout(60);
 const start=await guide();
 verify(test(start.offset),t.id+' fault '+k+' at '+start.offset); verify(start.text.includes('→'),t.id+' '+start.text);
 await shot(t.id+'-'+k);
 if(one)await click('#toBtn');
 await p.waitForFunction(()=>document.querySelector('[data-leg-caption]').textContent.includes('✓'),null,{timeout:15000});
 const end=await guide();
 verify(spec[1](end.offset),t.id+' ends at '+end.offset);
 console.log(t.id,start.text,start.offset,'->',end.offset);
 }
 await shot(t.id+'-ok');
 }
 // The close-up toggle and the three-film comparison.
 await click('#menuList [data-index="4"]');
 await click('#cspinePaneToggle');
 await p.waitForTimeout(80);
 verify(await p.locator('#detailCanvas').isVisible(),'close-up');
 await click('#compareBtn');
 verify(await p.locator('#comparisonImages img:visible').count()===3,'three films');
 await shot(id+'-compare');
 console.log(id,problems.length?'PROBLEMS':'12 chapters passed'); for(const x of problems)console.log('  !',x);
 return problems.length;
 }finally{await browser.close();}
}
// The player follows the captions, and a missing companion film never passes for the far joint.
async function player(id){
 const browser=await open(), problems=[];
 const verify=(ok,msg)=>{if(!ok)problems.push(msg);};
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 await p.context().setOffline(true);
 p.on('pageerror',e=>problems.push(e.message));
 await p.goto(base+'#'+id);
 await p.waitForSelector('body[data-exam="'+id+'"][data-ready=yes][data-guided=true]',{timeout:30000});
 const topics=await p.evaluate(id=>XrayApp.exams[id].topics.map(t=>({id:t.id,two:!!t.corrections})),id);
 for(const [i,t] of topics.entries()){
 const spec=cases[t.id];if(!spec)continue;
 // The controls hide during playback until the mouse moves.
 await p.mouse.move(400+i,400);await p.mouse.move(420+i,410);
 await p.click('#chaptersToggle');
 await p.locator('#drawerChapterList button').nth(i).evaluate(b=>b.click());
 await p.waitForSelector('body[data-topic="'+t.id+'"]');
 const seen=await p.evaluate(()=>new Promise(done=>{const list=[],t0=performance.now();(function look(){const g=document.querySelector('[data-leg-guides]'),c=g?.querySelector('[data-leg-caption]');if(c)list.push([+g.dataset.offset,c.textContent.includes('✓')]);const n=list.length;if(performance.now()-t0>13000||(n>3&&list[n-1][1]&&list.some(x=>!x[1])))done(list);else setTimeout(look,60);})();}));
 const starts=t.two?spec[0][0]:spec[0][1];
 verify(seen.some(([v,ok])=>!ok&&starts(v)),t.id+' player never showed the fault');
 verify(seen.some(([v,ok])=>ok&&spec[1](v)),t.id+' player never reached the criterion');
 }
 // Break the companion: chapters of the far joint must fall back to this film.
 await p.goto(base+'#kub');
 await p.waitForSelector('body[data-exam=kub][data-ready=yes]',{timeout:30000});
 await p.evaluate(id=>{XrayApp.exams[id].comparison.width=1;location.hash=id;},id);
 await p.waitForSelector('body[data-exam="'+id+'"][data-ready=yes]',{timeout:30000});
 await p.mouse.move(400,400);await p.mouse.move(420,410);
 if(await p.locator('body').getAttribute('data-guided')==='true'){await p.click('#chaptersToggle');await p.click('#guidedExit');}
 for(const i of await p.evaluate(id=>XrayApp.exams[id].topics.flatMap((t,i)=>t.film==='other'?[i]:[]),id)){
 await p.locator('#menuList [data-index="'+i+'"]').evaluate(b=>b.click());
 await p.waitForTimeout(80);
 const now=await p.evaluate(id=>({own:document.getElementById('filmImg').getAttribute('src')===XrayApp.resolveSrc(XrayApp.exams[id].filmSrc),said:document.getElementById('topicQuestion').textContent}),id);
 verify(now.own&&now.said.startsWith('配對片未載入'),id+' chapter '+(i+1)+' without its film: '+JSON.stringify(now));
 }
 console.log(id,problems.length?'PLAYER PROBLEMS':'player passed');for(const x of problems)console.log('  !',x);
 return problems.length;
 }finally{await browser.close();}
}
if(shots)fs.mkdirSync(out,{recursive:true});
Promise.all((exams.length?exams:all).map(args.includes('--player')?player:run)).then(n=>{if(n.some(Boolean))process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
