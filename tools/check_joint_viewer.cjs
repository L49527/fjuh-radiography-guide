const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await open();
 try{
 const p=await b.newPage(), errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);
 p.setDefaultTimeout(5000);
 const base=pathToFileURL(root+'/site_guided/index.html').href;
 const q=s=>p.locator(s);
 const frame=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 for(const [width,height] of [[667,375],[320,680],[1366,768]]){
 await p.setViewportSize({width,height});
 for(const id of ['wrist_pa','elbow_lateral','knee_ap','shoulder_external','forearm_ap','humerus_lateral']){
 await p.goto(base+'#'+id);
 await p.waitForSelector('body[data-ready=yes][data-model=ready][data-exam='+id+']');
 await frame();
 const shot=name=>p.screenshot({path:root+'/output/playwright/site_guided/'+id+'-'+name+'-'+width+'.png'});
 await shot('split');
 await q('#jointExpand').click();
 await q('#jointDialog[open] #stage').waitFor();
 await frame();await shot('inspect');
 const points=()=>q('#stage .knee-labels:not([hidden])').evaluate(e=>[...e.querySelectorAll('circle')].map(c=>c.getAttribute('cx')));
 const before=await points();
 await q('#jointMore').click();await frame();
 assert.notDeepEqual(await points(),before);
 await q('#jointLess').click();await q('#jointNames').click();
 assert(await q('#stage .knee-labels:not([hidden])').isHidden());
 await q('#jointNames').click();
 await q('#jointReset').click();await frame();
 const canvas=q('#stage canvas:not(#detailCanvas)');
 const box=await canvas.boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await p.mouse.down();await p.mouse.move(box.x+box.width*.64,box.y+box.height*.6,{steps:5});await p.mouse.up();
 assert.notDeepEqual(await points(),before);
 await p.keyboard.press('Escape');
 await q('#playerViewport #stage').waitFor();
 assert.equal(await q('body').getAttribute('data-playing'),'false');
 console.log(width,id,'OK');
 }}
 await p.goto(base+'#wrist_pa');
 await q('body[data-exam=wrist_pa][data-ready=yes]').waitFor();
 await q('#playerBigPlay').click();
 await p.waitForFunction(()=>document.querySelector('#chapterAudio').currentTime>.25);
 await q('#jointExpand').click();
 assert(await q('#chapterAudio').evaluate(a=>a.paused));
 await q('#jointDialog [data-close]').click();
 await q('#playerViewport #stage').waitFor();
 const pausedAt=await q('#chapterAudio').evaluate(a=>a.currentTime);
 await q('#guidedPlayPause').click();
 await p.waitForFunction(t=>document.querySelector('#chapterAudio').currentTime>t+.2,pausedAt);
 await q('#chaptersToggle').click();
 await q('#guidedExit').click();
 await q('#jointExpand').click();
 await q('#jointDialog #stage').waitFor();
 await q('#jointDialog [data-close]').click();
 await q('#playerViewport #stage').waitFor();
 await q('#menuList [data-index="11"]').click();
 assert(await q('#jointExpand').isHidden());
 console.log('Paused, resumed and checked workbench and closeup');
 await p.goto(base+'#chest_pa');await q('body[data-exam=chest_pa][data-ready=yes]').waitFor();
 assert(await q('#jointExpand').isHidden());
 assert.deepEqual(errors,[]);
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
