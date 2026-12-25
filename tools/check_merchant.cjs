// Offline check of the supine Merchant lesson.
const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(root+'/site_guided/index.html').href,out=root+'/output/merchant/',id='knee_merchant';
fs.mkdirSync(out,{recursive:true});
async function ready(b,exam,size,guided){
  const p=await b.newPage({viewport:size}),errors=[];
  await p.context().setOffline(true);p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(base+'#'+exam);
  await p.waitForSelector('body[data-exam="'+exam+'"][data-model=ready][data-ready=yes]');
  if(!guided&&await p.getAttribute('body','data-guided')==='true'){await p.click('#chaptersToggle');await p.click('#guidedExit')}
  if(!guided&&await p.getAttribute('#autoPlayToggle','aria-pressed')==='true')await p.click('#autoPlayToggle');
  return {p,errors};
}
async function lesson(b){
  const {p,errors}=await ready(b,id,{width:1320,height:880});
  const result=await p.evaluate(async id=>{
    const e=XrayApp.exams[id],el=s=>document.querySelector(s),svg=el('#merchantLabels'),bad=[],check=(ok,s)=>{if(!ok)bad.push(s)};
    const go=v=>{const s=el('#progress');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))};
    const tick=()=>new Promise(requestAnimationFrame),num=d=>({flex:+d.flex,beam:+d.beam,turn:+d.turn,shift:+d.shift,edge:+d.edge,gap:+d.gap});
    check(e.topics.length===12,'chapters');
    check(el('#filmImg').naturalWidth===782&&el('#filmImg').naturalHeight===558,'panel A');
    check(el('#otherFilm').naturalWidth===700,'bilateral film');
    let stages=0;const moves=[];
    for(const [i,t] of e.topics.entries()){
      el('#menuList [data-index="'+i+'"]').click();
      check(t.lines.length===3&&t.lines.flat().every(l=>l.length<=20),t.id+' line length');
      const subs=window.XraySubtitles?.[id]?.[t.id];
      if(subs)check(subs.cues.map(c=>c.text).join()===t.lines.flat().join(),t.id+' narration');
      const [W,H]=t.film==='other'?[700,233]:[782,558];
      check(el('#overlayCanvas').width===W&&el('#overlayCanvas').height===H,t.id+' film');
      for(const [j,v] of [0,50,100].entries()){
        go(v);await tick();
        check(svg.dataset.topic===t.id&&+svg.dataset.phase===j,t.id+' phase '+j);
        for(const [name,x,y,tx,ty,rx,ry] of t.marks[j]){
          check(name&&x-rx>=0&&x+rx<=W&&y-ry>=0&&y+ry<=H,t.id+' region '+name);
          const size=W===700?17:32;
          check(tx-size*name.length/2>=0&&tx+size*name.length/2<=W&&ty-size*.7>=0&&ty+size*.7<=H,t.id+' label off film '+name);
          check(el('#overlayCanvas').getContext('2d').getImageData(tx-2,ty-2,4,4).data.some(n=>n),t.id+' empty label '+name);
        }
        check(!/NaN|undefined/.test(svg.innerHTML),t.id+' geometry');stages++;
        go(v);await tick();await tick();
        if(t.view==='front')check(svg.dataset.plate==='false',t.id+' receptor covers the bones');
      }
      if(!t.fault)continue;
      for(const [move,fault,v,rest,pass] of t.move2?[[t.move,t.fault,50,0,t.pass],[t.move2,t.fault2,100,0,t.pass2||t.pass]]:[[t.move,t.fault,0,100,t.pass]]){
        go(rest);go(v);await tick();
        const a=num(svg.dataset),text=svg.querySelector('[data-motion-label]').textContent,blocked=svg.querySelector('[data-inset]')?.dataset.inset;
        check(text===fault,t.id+' fault caption '+text);
        if(!t.move2)go(100);
        for(const end=performance.now()+6000;performance.now()<end&&svg.dataset.progress!=='1.000';)await tick();
        const z=num(svg.dataset),open=svg.querySelector('[data-inset]')?.dataset.inset;
        check(svg.querySelector('[data-motion-label]').textContent===pass+' ✓',t.id+' settles');
        check(z.flex===45&&z.beam===30&&z.turn===0&&z.shift===0,t.id+' ends on the standard');
        // The approved directions, read from the projected meshes and not from the captions.
        if(move==='straight')check(a.flex<45&&a.gap<z.gap,t.id+' too little flexion must narrow the gap');
        if(move==='bent')check(a.flex>45&&a.gap<z.gap,t.id+' too much flexion must narrow the gap');
        if(move==='steep')check(a.beam>30&&a.flex===45&&a.gap<z.gap,t.id+' steep beam must narrow the gap');
        if(t.inset)check(blocked==='blocked'&&open==='open',t.id+' projected gap '+blocked+' to '+open);
        if(move==='external')check(a.edge<z.edge-.005,t.id+' external rotation must lower the lateral condyle');
        if(move==='internal')check(a.edge>z.edge+.005,t.id+' internal rotation must raise the lateral condyle');
        if(move==='offMiddle')check(a.shift<0,t.id+' centre off the middle');
        if(move==='offJoint')check(a.shift>0,t.id+' centre off the joint');
        moves.push([t.id.slice(-2),move,t.inset?'gap '+a.gap+'→'+z.gap:t.level?'edge '+a.edge+'→'+z.edge:'shift '+a.shift+'→'+z.shift]);
      }
    }
    el('#rawBtn').click();check(el('#overlayCanvas').hidden,'raw film');el('#markedBtn').click();
    return {bad,stages,moves};
  },id);
  for(const [i,v,wait] of [[0,100,1],[1,0],[2,100],[3,0],[5,100],[6,0],[6,100],[7,100,1],[8,100],[11,100]]){
    await p.evaluate(([i,v])=>{document.querySelector('#menuList [data-index="'+i+'"]').click();const s=document.querySelector('#progress');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))},[i,v]);
    if(wait)await p.waitForTimeout(2200);
    await p.screenshot({path:out+'desk-'+String(i+1).padStart(2,'0')+'-'+v+'.png'});
  }
  await p.evaluate(()=>document.querySelector('#menuList [data-index="6"]').click());
  for(const [w,h] of [[390,844],[844,390],[820,1180]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))result.bad.push('horizontal scroll '+w);
    const hit=await p.evaluate(()=>{const box=e=>e.getBoundingClientRect(),cross=(a,b)=>b.width&&b.right>a.left&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom;
      const cap=box(document.querySelector('[data-motion-label]').previousElementSibling),film=box(document.querySelector('[data-inset] rect'));
      return [...['#leftCaption','#jointExpand'].filter(s=>cross(cap,box(document.querySelector(s)))),...(cross(cap,film)?['inset']:[])]});
    if(hit.length)result.bad.push('caption overlaps '+w+' '+hit);
    await p.screenshot({path:out+'desk-'+w+'.png'});
  }
  console.log(result.stages,'stages',JSON.stringify(result.moves));
  assert.deepEqual([...result.bad,...errors],[]);
}
// The player holds each fault while it is named, and corrects it during the last sentence of the beat.
async function player(b){
  const {p,errors}=await ready(b,id,{width:1366,height:768},true);
  const wrong=await p.evaluate(async id=>{
    const e=XrayApp.exams[id],svg=document.querySelector('#merchantLabels'),bad=[];
    return [e.captionDraft===!window.XraySubtitles?.[id]?null:'draft flag',svg?null:'labels'].filter(Boolean).concat(bad);
  },id);
  for(const i of [0,2,6,7,8,10]){
    await p.mouse.move(500+i,300);
    await p.click('#chaptersToggle');await p.click('.drawer-chapter-item[data-index="'+i+'"]');
    if(i===6||i===8){
      // Sample the caption and the pose together until the chapter has shown all five sentences.
      const seen=await p.evaluate(async t=>{
        const svg=document.querySelector('#merchantLabels'),text=document.querySelector('#subtitleText'),out={};
        for(const end=performance.now()+24000;performance.now()<end&&svg.dataset.topic===t;){
          (out[text.textContent.trim()]||=[]).push(+svg.dataset.progress);await new Promise(requestAnimationFrame);
        }
        return out;
      },id+'_0'+(i+1));
      const lines=await p.evaluate(([id,i])=>XrayApp.exams[id].topics[i].lines,[id,i]);
      for(const [fault,fix] of lines.slice(1)){
        // Ignore the frames where the caption has changed but the 3D has not been redrawn yet.
        const hold=(seen[fault]||[]).slice(3,-3),move=seen[fix]||[];
        if(!hold.length||hold.some(x=>x>0))wrong.push('moves while naming the fault: '+fault+' '+Math.max(...hold));
        if(Math.max(...move)!==1)wrong.push('does not reach the standard: '+fix+' '+Math.max(...move));
      }
      await p.mouse.move(520+i,320);await p.click('#chaptersToggle');await p.click('.drawer-chapter-item[data-index="'+i+'"]');
      await p.waitForTimeout(6500);
    }else await p.waitForTimeout(900);
    await p.screenshot({path:out+'guided-'+String(i+1).padStart(2,'0')+'.png'});
  }
  // On phones the model's own labels stay clear of the player label, the expand button and each other.
  for(const [w,h] of [[320,680],[390,844],[844,390]]){
    await p.setViewportSize({width:w,height:h});
    for(const i of [0,4,6,8]){
      await p.mouse.move(100+i,200);
      await p.evaluate(i=>document.querySelector('.drawer-chapter-item[data-index="'+i+'"]').click(),i);
      await p.waitForTimeout(700);
      wrong.push(...await p.evaluate(([w,i])=>{
        const box=e=>e.getBoundingClientRect(),cross=(a,b)=>a.width&&b.width&&b.right>a.left+1&&b.left<a.right-1&&b.bottom>a.top+1&&b.top<a.bottom-1;
        const own=[...document.querySelectorAll('#merchantLabels rect')].map(e=>[e.nextElementSibling?.textContent||'inset',box(e)]);
        const player=['#playerLeftLabel','#jointExpand'].map(s=>[s,box(document.querySelector(s))]);
        return own.flatMap(([n,a],k)=>[...player,...own.slice(k+1)].filter(([,b])=>cross(a,b)).map(([m])=>w+' chapter '+(i+1)+': '+n+' covers '+m));
      },[w,i]));
      await p.screenshot({path:out+'guided-'+String(i+1).padStart(2,'0')+'-'+w+'.png'});
    }
  }
  assert.deepEqual([...wrong,...errors],[]);
}
// Boxes in the shared scene must stay hidden elsewhere. Another lesson shows plain charcoal at the stage edge.
async function leak(b){
  const {p,errors}=await ready(b,'knee_ap',{width:1100,height:700},true);await p.waitForTimeout(300);
  const png=(await p.locator('#stage canvas:not([hidden])').screenshot()).toString('base64');
  const edge=await p.evaluate(async png=>{
    const i=new Image;i.src='data:image/png;base64,'+png;await i.decode();
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;
    const x=c.getContext('2d');x.drawImage(i,0,0);
    return [...x.getImageData(6,i.height>>1,1,1).data].slice(0,3);
  },png);
  assert.deepEqual([edge,errors],[[10,11,13],[]],'Merchant parts leak into knee_ap');
}
(async()=>{
  const b=await open();
  try{
    const cases={lesson,player,leak},want=process.argv.slice(2);
    const done=await Promise.allSettled((want.length?want:Object.keys(cases)).map(n=>cases[n](b)));
    const failed=done.filter(d=>d.status==='rejected').map(d=>d.reason);
    if(failed.length)throw new AggregateError(failed,failed.map(e=>e.message).join('\n'));
    console.log('OK merchant');
  }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
