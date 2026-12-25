// Skull and sinus lessons: chapters, leader lines, and every correction measured on the bones.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const out=path.join(root,'output/playwright/skull');
const base=pathToFileURL(path.join(root,'site_guided/index.html')).href;
const args=process.argv.slice(2), exams=args.filter(a=>/^(skull|sinus|mandible|tmj|zygoma|nasal|mastoid|neck)_/.test(a)), shots=args.includes('--shots'), phone=args.includes('--phone'), guided=args.includes('--guided');
// Fault poses, and what the bones must show there and at the end.
// width: right minus left margin, mm. orbit: petrous ridge height, 0 upper rim to 1 lower rim.
// Antrum: the same share, 0 roof to 1 floor of the maxillary sinus. Mouth: sphenoid
// clearance inside the open teeth, mm. Fluid: beam tilt, degrees.
// Lateral: left (receptor side) minus right separation, mm. chin: IOML slope, degrees.
const small=v=>Math.abs(v)<1.5, near=v=>v>-.1&&v<.34, lower=v=>v>.66&&v<1, under=v=>v>=1&&v<1.25;
// With the OML raised exactly 15 degrees this skull's ridge stops at 0.643, about 1 mm above
// the lower third. The lesson says so; the angle is not bent to hide it.
const third=v=>v>.63&&v<1;
// Foramen: dorsum height, 0 upper to 1 lower edge of the foramen magnum. Sella: right minus left
// gap beside the dorsum, mm. Lift: chin minus forehead, mm. Midline: lean of the chin, degrees.
const inside=v=>v>.05&&v<.35, above=v=>v<-.2, deep=v=>v>.5;
// Stenvers: swing is the left ridge against the plate, degrees. Side and rise are the clear gaps, mm.
// Mandible: gonion to the neck sketch, gap between the two angles on the plate, chin length shown
// (percent), and how far forward the far angle lies. Millimetres unless noted.
// Mandible PA: OML slope, side margins and gonion heights in mm, overlap in percent, neck length in mm.
// TMJ: how far the far joint falls below (or, turned, in front of) the examined one, and the forward
// glide of the condyle, mm. Zygoma: right minus left clearance of the arches, mm.
// AP skull: ridge height as for the PA; versus is the orbit's size on the receptor, percent.
const parted=v=>v>36&&v<44, slid=v=>v>9&&v<14;
// Mastoid: as for the TMJ, between the two tips; forward is how far the rear cells lie inside the field, mm.
// Neck: chin over C4 (AP) and jaw angle in front of the spine (lateral), spinous tips off the midline,
// lean of C2 over T1, and the pillars apart front to back or up and down, mm.
// Nasal: rotation and tilt as for the lateral skull; high is how far the spine lies inside the field, mm.
const cases={
 mastoid_schuller_beam:[[null,v=>v<20],parted],
 mastoid_schuller_rotation:[[v=>v>10,v=>v<-10],small],
 mastoid_schuller_tilt:[[v=>v<30,v=>v>50],parted],
 mastoid_schuller_forward:[[null,v=>v<-8],v=>v>20],
 neck_soft_ap_chin:[[null,v=>v<8],v=>v>14],
 neck_soft_ap_rotation:[[v=>v>10,v=>v<-10],v=>Math.abs(v)<2],
 neck_soft_ap_tilt:[[v=>v<-12,v=>v>12],v=>Math.abs(v)<2],
 neck_soft_lateral_chin:[[null,v=>v<12],v=>v>18],
 neck_soft_lateral_rotation:[[v=>v>6,v=>v<-6],v=>Math.abs(v)<2],
 neck_soft_lateral_tilt:[[v=>v>8,v=>v<-8],v=>Math.abs(v)<2],
 nasal_lateral_rotation:[[v=>v<-15,v=>v>15],small],
 nasal_lateral_tilt:[[v=>v<-8,v=>v>8],small],
 nasal_lateral_chin:[[v=>v>8,v=>v<-8],small],
 nasal_lateral_high:[[null,v=>v<-10],v=>v>4],
 skull_ap_oml:[[null,v=>v>.5],near],
 skull_ap_rotation:[[v=>v<-15,v=>v>15],v=>Math.abs(v)<4],
 skull_ap_chin:[[v=>v>.5,v=>v<-.2],near],
 skull_ap_beam:[[v=>v>.5,v=>v<-.2],near],
 skull_ap_stiff:[[null,v=>v>.4],near],
 skull_ap_versus:[[null,v=>v>112&&v<130],v=>v>100&&v<110],
 mandible_pa_oml:[[null,v=>v>10],small],
 mandible_pa_rotation:[[v=>v<-6,v=>v>6],v=>Math.abs(v)<3],
 mandible_pa_tilt:[[v=>v>8,v=>v<-8],small],
 mandible_pa_chin:[[null,v=>v>35],v=>v<28],
 mandible_pa_axial:[[null,v=>v<40],v=>v>44],
 tmj_closed_beam:[[null,v=>v<20],parted],
 tmj_closed_rotation:[[v=>v>10,v=>v<-10],small],
 tmj_closed_tilt:[[v=>v<30,v=>v>50],parted],
 tmj_closed_law:[[null,v=>v>18&&v<28],parted],
 tmj_open_glide:[[null,small],slid],
 tmj_open_short:[[null,v=>v<4],slid],
 tmj_open_rotation:[[null,v=>v>10],small],
 tmj_open_tilt:[[null,v=>v<30],parted],
 tmj_open_same:[[null,v=>v>8],small],
 zygoma_smv_ioml:[[null,v=>v<-20],v=>Math.abs(v)<6],
 zygoma_smv_extension:[[null,v=>v<-10],v=>Math.abs(v)<6],
 zygoma_smv_tilt:[[v=>v<-10,v=>v>10],v=>Math.abs(v)<3],
 zygoma_smv_rotation:[[v=>v<-8,v=>v>8],small],
 zygoma_smv_stiff:[[null,v=>v<-15],v=>Math.abs(v)<6],
 mandible_oblique_neck:[[null,v=>v<10],v=>v>14],
 mandible_oblique_beam:[[null,v=>v<10],v=>v>32&&v<38],
 mandible_oblique_tilt:[[v=>v<22,v=>v>46],v=>v>32&&v<38],
 mandible_oblique_part:[[null,v=>v<60],v=>v>92],
 mandible_oblique_away:[[null,v=>v<-15],v=>v>18],
 skull_stenvers_turn:[[null,v=>v>30],v=>v<15],
 skull_stenvers_rotation:[[v=>v<8,v=>v>32],v=>v>17&&v<24],
 skull_stenvers_chin:[[v=>v>24,v=>v<6],v=>v>11&&v<20],
 skull_stenvers_beam:[[v=>v>22,v=>v<6],v=>v>11&&v<20],
 skull_stenvers_tell:[[v=>v<8,v=>v<6],v=>v>11&&v<24],
 skull_towne_oml:[[null,above],inside],
 skull_towne_rotation:[[v=>v<-8,v=>v>8],v=>Math.abs(v)<2],
 skull_towne_chin:[[above,deep],inside],
 skull_towne_beam:[[above,deep],inside],
 skull_towne_stiff:[[null,above],inside],
 skull_smv_ioml:[[null,v=>v<-20],v=>Math.abs(v)<6],
 skull_smv_extension:[[v=>v<-15,v=>v>15],v=>Math.abs(v)<6],
 skull_smv_tilt:[[v=>v<-10,v=>v>10],v=>Math.abs(v)<3],
 skull_smv_rotation:[[v=>v<-8,v=>v>8],small],
 skull_smv_stiff:[[null,v=>v<-15],v=>Math.abs(v)<6],
 skull_pa_oml:[[null,v=>v>.5],near],
 skull_pa_rotation:[[v=>v<-15,v=>v>15],v=>Math.abs(v)<4],
 skull_pa_chin:[[v=>v>.5,v=>v<-.2],near],
 skull_pa_beam:[[v=>v>.5,v=>v<-.2],near],
 skull_pa_caldwell:[[null,near],lower],
 skull_lateral_rotation:[[v=>v<-8,v=>v>8],small],
 skull_lateral_tilt:[[v=>v<-8,v=>v>8],small],
 skull_lateral_tell:[[v=>v<-8,v=>v<-8],small],
 skull_lateral_chin:[[v=>v>8,v=>v<-8],small],
 sinus_waters_oml:[[null,v=>v<.8],under],
 sinus_waters_rotation:[[v=>v<-15,v=>v>15],v=>Math.abs(v)<4],
 sinus_waters_chin:[[v=>v<.8,v=>v>1.4],under],
 sinus_waters_open:[[null,v=>v<0],v=>v>3],
 sinus_waters_drift:[[v=>v>1.4,v=>v<.8],under],
 sinus_waters_upright:[[null,v=>v>10],small],
 sinus_caldwell_oml:[[null,v=>v<.34],third],
 sinus_caldwell_rotation:[[v=>v<-15,v=>v>15],v=>Math.abs(v)<4],
 sinus_caldwell_chin:[[v=>v<.34,v=>v>1],third],
 sinus_caldwell_beam:[[null,third],third],
 sinus_lateral_rotation:[[v=>v<-8,v=>v>8],small],
 sinus_lateral_tilt:[[v=>v<-8,v=>v>8],small],
 sinus_lateral_tell:[[v=>v<-8,v=>v<-8],small],
 sinus_lateral_chin:[[v=>v>8,v=>v<-8],small],
 sinus_lateral_upright:[[null,v=>v>10],small],
};
async function run(id){
 const browser=await open();
 try{
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1366,height:768}});
 await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network '+r.url());});
 await p.goto(base+'#'+id);
 await p.waitForSelector('body[data-exam="'+id+'"][data-ready=yes]',{timeout:20000});
 if(guided){
 // In the film, the bones hold each fault until the correction is spoken, then reach the criterion.
 for(const [topic,[faults,done]] of Object.entries(cases).filter(([t])=>t.startsWith(id))){
 const seek=time=>p.evaluate(([topic,time])=>{
 const id=document.body.dataset.exam,subs=XraySubtitles[id],list=XrayApp.exams[id].topics;
 let before=0,all=0;
 for(const t of list){if(t.id===topic)before=all;all+=subs[t.id].duration;}
 const bar=document.querySelector('#chapterTimeline'),box=bar.getBoundingClientRect();
 bar.setPointerCapture=()=>{};
 const clientX=box.left+box.width*(before+time)/all;
 for(const type of ['pointerdown','pointerup'])bar.dispatchEvent(new PointerEvent(type,{clientX,bubbles:true}));
 },[topic,time]);
 const cues=await p.evaluate(([id,t])=>XraySubtitles[id][t].cues,[id,topic]);
 const read=()=>p.evaluate(()=>({topic:document.body.dataset.topic,offset:+document.querySelector('[data-skull-guides]').dataset.offset}));
 for(const [k,test] of faults.entries()){
 if(!test)continue;
 const last=cues.filter(c=>c.phase===['fix','pass'][k]).at(-1);
 const single=faults[0]===null, first=cues.find(c=>c.phase===(single?'bad':['fix','pass'][k]));
 await seek(single?first.start+.2:(first===last?last.start+.02:first.start+.2));await p.waitForTimeout(150);
 const start=await read();
 await seek(last.end-.05);await p.waitForTimeout(150);
 const end=await read();
 assert(start.topic===topic&&test(start.offset),topic+' film fault '+k+' at '+start.offset);
 assert(done(end.offset),topic+' film ends at '+end.offset);
 console.log('film',topic,k,start.offset,'->',end.offset);
 }
 }
 assert.deepEqual(errors,[]);
 return console.log(id,'film motion passed');
 }
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 }
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.locator('#autoPlayToggle').evaluate(b=>b.click());
 const topics=await p.evaluate(id=>XrayApp.exams[id].topics.map(t=>({id:t.id,roi:t.roi,to:t.roiLandmarks,film:!!t.drawDetail})),id);
 assert.equal(topics.length,12);
 const [W,H]=await p.evaluate(id=>[XrayApp.exams[id].filmWidth,XrayApp.exams[id].filmHeight],id);
 for(const [i,t] of topics.entries()){
 for(const [x,y,s] of t.roi)assert(x-s/2>=0&&y-s/2>=0&&x+s/2<=W&&y+s/2<=H,t.id+' crop '+[x,y,s]);
 await p.locator('#menuList [data-index="'+i+'"]').evaluate(b=>b.click());
 await p.waitForTimeout(120);
 // Chapters with a second film show it in place of the bones.
 if(t.film){
 assert(await p.locator('#detailCanvas').isVisible(),t.id+' second film');
 if(shots)await p.screenshot({path:path.join(out,(phone?'m-':'')+t.id+'.png')});
 continue;
 }
 assert(await p.locator('#skullLabels').evaluate(e=>!e.hasAttribute('hidden')&&e.textContent.length>3),t.id+' has no bone view');
 const guide=()=>p.evaluate(()=>{const g=document.querySelector('[data-skull-guides]');return {offset:+g.dataset.offset,text:[...g.querySelectorAll('text')].at(-1).textContent};});
 const spec=cases[t.id];
 if(!spec){
 if(shots)await p.screenshot({path:path.join(out,(phone?'m-':'')+t.id+'.png')});
 continue;
 }
 for(const [k,test] of spec[0].entries()){
 if(!test)continue;
 if(spec[0][0]===null)await p.locator('#fromBtn').evaluate(b=>b.click());
 else await p.locator(['#fromBtn','#toBtn'][k]).evaluate(b=>b.click());
 await p.waitForTimeout(60);
 const start=await guide();
 assert(test(start.offset),t.id+' fault '+k+' at '+start.offset);
 assert(start.text.includes('→'),start.text);
 if(shots)await p.screenshot({path:path.join(out,(phone?'m-':'')+t.id+'-'+k+'.png')});
 if(spec[0][0]===null)await p.locator('#toBtn').evaluate(b=>b.click());
 await p.waitForFunction(()=>[...document.querySelectorAll('[data-skull-guides] text')].at(-1).textContent.includes('✓'),null,{timeout:15000});
 const end=await guide();
 assert(spec[1](end.offset),t.id+' ends at '+end.offset);
 console.log(t.id,start.text,start.offset,'->',end.offset);
 }
 if(shots)await p.screenshot({path:path.join(out,(phone?'m-':'')+t.id+'-ok.png')});
 }
 // The close-up toggle and the companion film.
 await p.locator('#menuList [data-index="0"]').evaluate(b=>b.click());await p.waitForTimeout(120);
 await p.locator('#cspinePaneToggle').evaluate(b=>b.click());
 await p.waitForTimeout(80);
 assert(await p.locator('#detailCanvas').isVisible(),'close-up');
 assert.equal(await p.locator('#compareBtn').isVisible(),await p.evaluate(id=>!!XrayApp.exams[id].comparison,id),'companion film');
 assert.deepEqual(errors,[]);
 console.log(id,'12 chapters passed');
 }finally{await browser.close();}
}
Promise.all((exams.length?exams:['skull_pa','skull_ap','skull_lateral','skull_towne','skull_smv','skull_stenvers','mandible_pa','mandible_oblique','tmj_closed','tmj_open','zygoma_smv','nasal_lateral','mastoid_schuller','neck_soft_ap','neck_soft_lateral','sinus_waters','sinus_caldwell','sinus_lateral']).map(run)).catch(e=>{console.error(e);process.exitCode=1;});
