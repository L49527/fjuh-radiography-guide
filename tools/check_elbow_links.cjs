const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

(async()=>{
 const b=await open();
 try{
 const p=await b.newPage(), errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);
 p.setDefaultTimeout(6000);
 const base=pathToFileURL(root+'/site_guided/').href;
 // No hash opens the region picker without a lesson, so start from one.
 await p.goto(base+'index.html#chest_pa');
 await p.waitForSelector('body[data-ready=yes]');
 for(const [width,height] of [[1366,768],[320,680],[667,375]]){
 await p.setViewportSize({width,height});
 for(const id of ['wrist_ulnar_deviation','wrist_radial_deviation','wrist_pa','wrist_lateral','shoulder_external','shoulder_internal','elbow_ap','elbow_lateral','forearm_ap','forearm_lateral','humerus_ap','humerus_lateral']){
 await p.click('#playerRegionBtn');
 assert.equal(await p.locator('#regionDialog a[href*=".pdf"]').count(),0);
 await p.click('#bodyMapSvg .callout[data-region="upper"] text:first-of-type');
 await p.click('.exam-option[data-exam='+id+']');
 await p.waitForSelector('body[data-ready=yes][data-exam='+id+']');
 await p.click('#chaptersToggle');
 assert.equal(await p.locator('#drawerChapterList button').count(),await p.evaluate(()=>XrayApp.exams[document.body.dataset.exam].topics.length));
 assert.equal(await p.locator('#chapterHandout, a[href*="handouts/"]').count(),0);
 await p.click('#chaptersClose');
 console.log(width,id,'OK');
 }
 await p.click('#playerRegionBtn');
 await p.click('#bodyMapSvg .callout[data-region="chest"] text:first-of-type');
 await p.click('.exam-option[data-exam=chest_pa]');
 await p.waitForSelector('body[data-ready=yes][data-exam=chest_pa]');
 await p.click('#chaptersToggle');
 assert(await p.locator('#chapterHandout').isHidden());
 await p.click('#chaptersClose');
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
