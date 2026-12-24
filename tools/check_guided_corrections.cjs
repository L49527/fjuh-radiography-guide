const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
// Pass exam ids to run only those, so parts can run side by side.
const only=process.argv.slice(2), pick=list=>list.filter(([exam])=>!only.length||only.includes(exam));
async function run(){
 const browser=await open();
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 await p.context().setOffline(true);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 for(const [exam,idx,dirs] of pick([['knee_lateral',4,['外旋','內旋']]])){
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 await p.click('#menuList [data-index="'+idx+'"]');
 for(const [i,b] of ['#fromBtn','#toBtn'].entries()){
 await p.click(b);
 if(exam==='knee_lateral' && idx===4){
   const guides=p.locator('[data-condyles]');
   const before=Number(await guides.getAttribute('data-gap',{timeout:1500}));
   assert(before*(i===0 ? 1 : -1)>15);
   await p.waitForFunction(()=>document.querySelector('[data-condyles]')?.textContent.includes('後緣重疊'),null,{timeout:3000});
   await p.waitForTimeout(100);
   assert(Math.abs(Number(await guides.getAttribute('data-gap')))<.5);
 }else await p.waitForTimeout(750);
 const val=await p.textContent('#stateText');
 console.log(exam,idx+1,val);
 assert(val.includes(dirs[i]));
 assert.equal(await p.locator('#progress').inputValue(),String((i+1)*50));
 await p.screenshot({path:path.join(root,'output/playwright/site_guided',exam+'-correction-'+(idx+1)+'-'+i+'.png')});
 }
 }
 // Ankle, foot and knee: every fault must start away from the criterion and stop on it.
 for(const [exam,idx,key,target,faults] of pick([['ankle_ap',3,'share',.5,[1,-1]],['ankle_mortise',3,'share',.27,[1,-1]],['ankle_lateral',5,'fibula',.68,[1,-1]],['ankle_lateral',3,'gap',0,[1,-1]],['ankle_mortise',6,'foot',0,[1]],['knee_ap',6,'share',.5,[1,-1]],['knee_ap',7,'gap',0,[-1,1]],['knee_lateral',5,'gap',0,[1,-1]],['foot_ap',3,'sole',0,[-1,1]],['foot_oblique',3,'sole',35,[1,-1]]])){
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 // Leave a rotation running first: it must not carry into the next chapter.
 if(idx===6){await p.click('#menuList [data-index="3"]');await p.click('#toBtn');}
 await p.click('#menuList [data-index="'+idx+'"]');
 const labels='#'+exam.split('_')[0]+'Labels [data-condyles]', guide=p.locator(labels), read=async()=>Number(await guide.getAttribute('data-'+key));
 for(const [i,sign] of faults.entries()){
 await p.click(['#fromBtn','#toBtn'][i]);await p.waitForTimeout(300);
 const start=await read(), text=await guide.textContent();
 assert((start-target)*sign>(key==='gap'?4:key==='foot'?20:key==='sole'?15:.15),exam+' fault '+start);
 assert(text.includes('→')&&!text.includes('undefined'),text);
 await p.screenshot({path:path.join(root,'output/playwright/site_guided',exam+'-correction-'+(idx+1)+'-'+i+'.png')});
 if(key==='foot')await p.click('#toBtn');
 await p.waitForFunction(s=>document.querySelector(s).textContent.includes('✓'),labels,{timeout:4000});
 await p.waitForTimeout(400); // the tick shows just before the movement ends
 assert(Math.abs(await read()-target)<(key==='gap'||key==='sole'?.6:.05),exam+' end '+await read());
 console.log(exam,idx+1,text.trim(),start,'->',await read());
 }
 }
 // Cervical spine: the bones or the beam move while the camera stays still.
 for(const [exam,slug,target,faults,offsets] of pick([['cspine_ap','rotation',0,[-22,22],[1,-1]],['cspine_ap','beam',17,[36,-2]],['cspine_lat','rotation',0,[-17,17],[1,-1]],['cspine_lat','tilt',0,[26,-26],[1,-1]],['cspine_obl','under',45,[null,20]],['cspine_obl','over',45,[null,70]],['cspine_obl','rotation',45,[20,70]]])){
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 const topic=exam+'_'+slug, idx=await p.evaluate(id=>XrayApp.exams[document.body.dataset.exam].topics.findIndex(t=>t.id===id),topic);
 await p.click('#menuList [data-index="'+idx+'"]');
 const read=()=>p.evaluate(()=>{const g=document.querySelector('[data-cspine-guides]');return {value:+g.dataset.value,offset:+(g.dataset.offset??0),text:[...g.querySelectorAll('text')].at(-1).textContent};});
 // RPO first. LPO turns the other way but reads the same.
 for(const view of exam==='cspine_obl'?['rpo','lpo']:[null]){
 if(view)await p.selectOption('#viewSelect',view);
 for(const [i,fault] of faults.entries()){
 if(fault===null)continue;
 await p.click(['#fromBtn','#toBtn'][i]);await p.waitForTimeout(100);
 const start=await read();
 assert(Math.abs(start.value-fault)<.5,topic+' starts at '+start.value);
 assert(start.text.includes('→'),start.text);
 if(offsets)assert(start.offset*offsets[i]>5,topic+' offset '+start.offset);
 await p.screenshot({path:path.join(root,'output/playwright/site_guided',topic+'-correction-'+i+(view||'')+'.png')});
 await p.waitForFunction(v=>Math.abs(+document.querySelector('[data-cspine-guides]').dataset.value-v)<.005,target,{timeout:5000});
 const end=await read();
 assert(end.text.includes('✓')&&Math.abs(end.offset)<.05,topic+' ends at '+end.value+' '+end.offset+' '+end.text);
 console.log(topic,view||'',start.text,start.value,'->',end.value);
 }
 if(view)assert.equal(await p.locator('#viewSelect').inputValue(),view);
 }
 }
 // Hip, pelvis and lateral chest: hold the fault, then turn back to the standard pose.
 for(const [exam,topic,where,target,faults,says] of pick([['pelvis_ap','pap_rotation','#pelvisLabels [data-condyles]',0,[-.26,.26],['右閉孔窄','左閉孔窄']],['pelvis_ap','pap_femur','#pelvisLabels [data-condyles]',.42,[-.42,.62]],['hip_ap','hip_rotation','#hipLabels [data-condyles]',.42,[-.42,.62]],['chest_lateral','lat_rotation','canvas[data-turn]',0,[-.3,.3]],['chest_pa','rotation','canvas[data-turn]',0,[-.3,.3]],['chest_pa','tilt','canvas[data-turn]',0,[-.19,.19]],...[['chest_supine','sup_rotation'],['chest_ap_lordotic','lord_rotation'],['kub','kub_rotation'],['abdomen_pa_erect','erect_rotation']].map(x=>[...x,'canvas[data-turn]',0,[-.242,.242]]),['chest_supine','sup_angle','canvas[data-turn]',0,[.3,-.16]],['cspine_flex','cspine_flex_safety','[data-cspine-guides]',40,[null,0]],['cspine_ext','cspine_ext_safety','[data-cspine-guides]',-30,[null,0]]])){
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 const idx=await p.evaluate(id=>XrayApp.exams[document.body.dataset.exam].topics.findIndex(t=>t.id===id),topic);
 await p.click('#menuList [data-index="'+idx+'"]');
 const read=()=>p.evaluate(s=>{const d=document.querySelector(s).dataset;return +(d.value??d.turn);},where);
 for(const [i,fault] of faults.entries()){
 if(fault===null)continue;
 await p.click(['#fromBtn','#toBtn'][i]);await p.waitForTimeout(80);
 const start=await read();
 assert(Math.abs(start-fault)<.05,topic+' starts at '+start);
 if(says)assert((await p.textContent(where)).includes(says[i]),topic+' caption side');
 await p.screenshot({path:path.join(root,'output/playwright/site_guided',topic+'-correction-'+i+'.png')});
 await p.waitForFunction(([s,v])=>{const d=document.querySelector(s).dataset;return Math.abs(+(d.value??d.turn)-v)<.005;},[where,target],{timeout:5000});
 console.log(topic,await p.textContent(['#fromBtn','#toBtn'][i]),start,'->',await read());
 }
 }
 // Lateral hip: hold the fault, then move back to the criterion.
 for(const [exam,topic,target,faults,key,signs] of pick([['hip_lateral','hlat_frog_flex',60,[95,20],'side',[-1,1]],['hip_lateral','hlat_frog_abd',45,[75,15]],['hip_lateral','hlat_cross_leg',85,[null,25]],['hip_lateral','hlat_cross_beam',36,[null,65],'gap',[0,1]],['hip_lateral','hlat_cross_rot',18,[null,-15]]])){
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 const idx=await p.evaluate(id=>XrayApp.exams.hip_lateral.topics.findIndex(t=>t.id===id),topic);
 await p.click('#menuList [data-index="'+idx+'"]');
 const read=()=>p.evaluate(()=>{const g=document.querySelector('#leftHipLabels [data-condyles]');return {...g.dataset,text:[...g.querySelectorAll('text')].at(-1).textContent};});
 for(const [i,fault] of faults.entries()){
 if(fault===null)continue;
 await p.click(['#fromBtn','#toBtn'][i]);await p.waitForTimeout(80);
 const start=await read();
 assert(Math.abs(start.value-fault)<.5&&start.text.includes('→'),topic+' starts at '+start.value+' '+start.text);
 await p.waitForFunction(v=>Math.abs(+document.querySelector('#leftHipLabels [data-condyles]').dataset.value-v)<.005,target,{timeout:5000});
 const end=await read();
 assert(end.text.includes('✓'),end.text);
 // The landmark itself must move the way the caption says.
 if(key)assert((start[key]-end[key])*signs[i]>5,topic+' '+key+' '+start[key]+' '+end[key]);
 console.log(topic,start.text,start.value,'->',end.value);
 }
 }
 // Elbow, wrist, hand and shoulder: the landmark must lie on the side the caption names.
 const spread=d=>d.pisiform-d.scaphoid;
 for(const [exam,topic,target,faults,shift] of pick([
 ['elbow_ap','eap_extension',0,[-42,42]],
 ['elbow_ap','eap_overlap',-17,[-42,4],[(a,b)=>a.share-b.share>.3,(a,b)=>b.share-a.share>.08]],
 ['elbow_lateral','elat_condyles',0,[22,-22],[(a,b)=>b.front-a.front>5,(a,b)=>a.front-b.front>5]],
 ['elbow_lateral','elat_level',0,[-20,20],[(a,b)=>a.low-b.low>5,(a,b)=>b.low-a.low>5]],
 ['wrist_pa','wpa_10',0,[32,-32],[(a,b)=>a.ulnar-b.ulnar>4&&a.radial<b.radial,(a,b)=>a.radial-b.radial>3]],
 ['wrist_pa','wpa_level',0,[24,-24],[(a,b)=>b.share-a.share>.15,(a,b)=>a.share-b.share>.15]],
 ['wrist_lateral','wlat_06',0,[26,-26],[a=>spread(a)>8,a=>spread(a)<-8]],
 ['wrist_lateral','wlat_level',0,[24,-24],[(a,b)=>a.gap-b.gap>8,(a,b)=>b.gap-a.gap>8]],
 ['shoulder_external','ser_03',0,[45],[(a,b)=>Math.abs(a.greater)<18&&Math.abs(a.lesser)<18&&b.greater<-22]],
 ['shoulder_internal','sir_03',90,[45],[(a,b)=>Math.abs(a.greater)<18&&Math.abs(a.lesser)<18&&b.lesser>20]],
 ['forearm_ap','fap_level',0,[17],[(a,b)=>a.rise-b.rise>30]],
 ['forearm_ap','fap_palm',0,[150],[(a,b)=>a.cross<-10&&b.cross>10]],
 ['forearm_ap','fap_overlap',20,[46,-6],[(a,b)=>a.share-b.share>.3,(a,b)=>b.share-a.share>.08]],
 ['forearm_ap','fap_bend',0,[42]],
 ['forearm_lateral','fal_flex',90,[38,128],[(a,b)=>a.angle<50&&Math.abs(b.angle-90)<1,(a,b)=>a.angle>120&&Math.abs(b.angle-90)<1]],
 ['forearm_lateral','fal_roll',-6,[-46,34],[(a,b)=>a.gap<-10&&Math.abs(b.gap)<2,(a,b)=>a.gap>10&&Math.abs(b.gap)<2]],
 ['forearm_lateral','fal_wrist',0,[22,-22],[(a,b)=>a.front<-8&&Math.abs(b.front)<1,(a,b)=>a.front>8&&Math.abs(b.front)<1]],
 ['forearm_lateral','fal_elbow',0,[-20,20],[(a,b)=>a.low-b.low>5,(a,b)=>b.low-a.low>5]],
 ['forearm_lateral','fal_whole',0,[1],[(a,b)=>a.width>50&&b.width<10&&Math.abs(b.gap)<2]],
 ['forearm_lateral','fal_beam',90,[0]],
 ['humerus_ap','hua_abduct',0,[-15],[(a,b)=>a.clear<0&&b.clear>5]],
 ['humerus_ap','hua_tubercle',20,[66],[(a,b)=>a.greater-b.greater>10]],
 ['humerus_ap','hua_overlap',20,[46,-6],[(a,b)=>a.share-b.share>.3,(a,b)=>b.share-a.share>.08]],
 ['humerus_ap','hua_body',-30,[20],[(a,b)=>a.over-b.over>8]],
 ['humerus_ap','hua_both',20,[66],[(a,b)=>a.greater-b.greater>10&&b.width-a.width>20]],
 ['humerus_lateral','hul_flex',90,[25],[(a,b)=>a.angle<30&&Math.abs(b.angle-90)<1]],
 ['humerus_lateral','hul_tubercle',98,[52],[(a,b)=>b.lesser-a.lesser>5&&b.lesser>20]],
 ['humerus_lateral','hul_roll',98,[120,76],[(a,b)=>a.front>8&&Math.abs(b.front)<1,(a,b)=>a.front<-8&&Math.abs(b.front)<1]],
 ['humerus_lateral','hul_turn',98,[20],[(a,b)=>a.width>50&&b.width<5]],
 ['humerus_lateral','hul_beam',90,[0]],
 ['hand_pa','hand_pa_fingers',0,[1],[(a,b)=>b.reach-a.reach>.2]],
 ['hand_oblique','hand_oblique_fingers',0,[1],[(a,b)=>b.reach-a.reach>.1]],
 ])){
 await p.goto('about:blank');
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes]');
 if(await p.locator('body').getAttribute('data-guided')==='true'){
 await p.click('#chaptersToggle');await p.click('#guidedExit');
 if(await p.locator('#autoPlayToggle').getAttribute('aria-pressed')==='true')await p.click('#autoPlayToggle');
 }
 const idx=await p.evaluate(id=>XrayApp.exams[document.body.dataset.exam].topics.findIndex(t=>t.id===id),topic);
 await p.click('#menuList [data-index="'+idx+'"]');
 const where='#'+exam.split('_')[0]+'Labels [data-condyles]';
 const read=()=>p.evaluate(s=>{const g=document.querySelector(s),d=Object.fromEntries(Object.entries(g.dataset).map(([k,v])=>[k,+v]));return {...d,text:[...g.querySelectorAll('text')].at(-1).textContent};},where);
 for(const [i,fault] of faults.entries()){
 const single=faults.length===1;
 // A one-fault chapter rests on its fault, and the second button corrects it.
 await p.click(['#fromBtn','#toBtn'][i]);await p.waitForTimeout(single?1500:80);
 const start=await read();
 assert(Math.abs(start.value-fault)<.01&&start.text.includes('→')&&!start.text.includes('undefined'),topic+' starts at '+start.value+' '+start.text);
 if(single)await p.click('#toBtn');
 if(topic.endsWith('_fingers')){ // still bent halfway, so the caption must not approve it yet
 const half=await(await p.waitForFunction(s=>{const g=document.querySelector(s),v=+g.dataset.value;return v>.05&&v<.45&&[...g.querySelectorAll('text')].at(-1).textContent;},where)).jsonValue();
 assert(half.includes('→'),topic+' halfway: '+half);
 }
 await p.waitForFunction(([s,v])=>Math.abs(+document.querySelector(s).dataset.value-v)<.005,[where,target],{timeout:5000});
 const end=await read();
 assert(end.text.includes('✓'),end.text);
 if(shift)assert(shift[i](start,end),topic+' '+i+' '+JSON.stringify([start,end]));
 console.log(topic,start.text,start.value,'->',end.value);
 }
 if(topic.endsWith('_fingers'))for(const name of ['rotation_1','center','marker']){
 // Bent fingers are the fault here, so every other hand chapter must show them straight.
 // Bending tilts the middle finger in the oblique view and shortens it in the PA view.
 const id=exam+'_'+name,i=await p.evaluate(id=>XrayApp.exams[document.body.dataset.exam].topics.findIndex(t=>t.id===id),id);
 await p.click('#menuList [data-index="'+i+'"]');
 await p.locator('#progress').evaluate(e=>{e.value='100';e.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(150);
 const [lean,reach]=await p.evaluate(()=>{const [a,b,thumb]=['capitate','distal3','distal1'].map(k=>{const c=document.querySelector('#handLabels [data-bone='+k+'] circle');return ['cx','cy'].map(n=>+c.getAttribute(n));}),d=p=>Math.hypot(p[0]-a[0],p[1]-a[1]);return [Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI,d(b)/d(thumb)];});
 console.log(id,'middle finger',lean.toFixed(1)+' degrees, reach',reach.toFixed(2));
 assert(exam==='hand_pa'?reach>1.6:Math.abs(lean)<17,id+' fingers bent '+lean+' '+reach);
 }
 // The next chapter must open on the resting bones again.
 await p.click('#menuList [data-index="0"]');await p.waitForTimeout(100);
 assert(!(await p.textContent(where.split(' ')[0])).includes('→'),topic+' leaves its guide behind');
 }
 // Narrated: show the fault first, and reach the criterion before the next phase is spoken.
 for(const [exam,topic] of pick([['forearm_ap','fap_level'],['forearm_ap','fap_palm'],['forearm_ap','fap_overlap'],['forearm_ap','fap_bend'],['forearm_lateral','fal_flex'],['forearm_lateral','fal_roll'],['forearm_lateral','fal_wrist'],['forearm_lateral','fal_elbow'],['forearm_lateral','fal_whole'],['forearm_lateral','fal_beam'],['humerus_ap','hua_abduct'],['humerus_ap','hua_tubercle'],['humerus_ap','hua_overlap'],['humerus_ap','hua_body'],['humerus_ap','hua_both'],['humerus_lateral','hul_flex'],['humerus_lateral','hul_tubercle'],['humerus_lateral','hul_roll'],['humerus_lateral','hul_turn'],['humerus_lateral','hul_beam'],['knee_ap','kap_fibula'],['knee_ap','kap_space'],['knee_lateral','klat_distal'],['ankle_ap','ankle_ap_rotation'],['ankle_mortise','ankle_mortise_rotation'],['ankle_mortise','ankle_mortise_lateral'],['ankle_lateral','ankle_lat_position'],['ankle_lateral','ankle_lat_dome'],['cspine_ap','cspine_ap_beam'],['cspine_ap','cspine_ap_rotation'],['cspine_lat','cspine_lat_rotation'],['cspine_lat','cspine_lat_tilt'],['cspine_obl','cspine_obl_under'],['cspine_obl','cspine_obl_over'],['cspine_obl','cspine_obl_rotation'],['pelvis_ap','pap_rotation'],['pelvis_ap','pap_femur'],['hip_ap','hip_rotation'],['chest_lateral','lat_rotation'],['chest_pa','rotation'],['chest_pa','tilt'],['chest_supine','sup_rotation'],['chest_supine','sup_angle'],['chest_ap_lordotic','lord_rotation'],['kub','kub_rotation'],['abdomen_pa_erect','erect_rotation'],['cspine_flex','cspine_flex_safety'],['cspine_ext','cspine_ext_safety'],['elbow_ap','eap_extension'],['elbow_ap','eap_overlap'],['elbow_lateral','elat_condyles'],['elbow_lateral','elat_level'],['wrist_pa','wpa_10'],['wrist_pa','wpa_level'],['wrist_lateral','wlat_06'],['wrist_lateral','wlat_level'],['shoulder_external','ser_03'],['shoulder_internal','sir_03'],['hand_pa','hand_pa_fingers'],['hand_oblique','hand_oblique_fingers'],...['frog_flex','frog_abd','cross_leg','cross_beam','cross_rot'].map(k=>['hip_lateral','hlat_'+k])])){
 await p.goto('about:blank');
 await p.goto(pathToFileURL(path.join(root,'site_guided/index.html')).href+'#'+exam);
 await p.waitForSelector('body[data-exam="'+exam+'"][data-ready=yes][data-guided=true]');
 const seen=await p.evaluate(async topic=>{
 const exam=XrayApp.exams[document.body.dataset.exam], subs=XraySubtitles[document.body.dataset.exam];
 const all=exam.topics.reduce((n,t)=>n+subs[t.id].duration,0), meta=subs[topic];
 const offset=exam.topics.slice(0,exam.topics.findIndex(t=>t.id===topic)).reduce((n,t)=>n+subs[t.id].duration,0);
 const bar=document.querySelector('#chapterTimeline'), box=bar.getBoundingClientRect();
 bar.setPointerCapture=()=>{};
 const at=async sec=>{
 for(const type of ['pointerdown','pointerup'])bar.dispatchEvent(new PointerEvent(type,{clientX:box.left+box.width*(offset+sec)/all,bubbles:true}));
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const turn=document.querySelector('canvas[data-turn]')?.dataset.turn; // the torso has no guide text
 if(/^(lat_|sup_|lord_|kub_|erect_)?(rotation|tilt|angle)$/.test(topic))return turn+(Math.abs(turn)<.01?' ✓':' →');
 return document.querySelector('[data-cspine-guides] text:last-child, [data-condyles]').textContent;
 };
 const first=phase=>meta.cues.find(c=>c.phase===phase).start, single=!exam.topics.find(t=>t.id===topic).corrections;
 return single ? [await at(first(/^(hlat|ser|sir|hand|fap|fal|hua|hul)/.test(topic)?'fix':'bad')+.4),await at(meta.duration-.25)]
 : [await at(first('fix')+.4),await at(first('pass')-.25),await at(first('pass')+.4),await at(meta.duration-.25)];
 },topic);
 console.log(topic,seen.join(' | '));
 for(const [i,text] of seen.entries())assert(text.includes(i%2?'✓':'→')&&!text.includes('undefined'),topic+' '+text);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
