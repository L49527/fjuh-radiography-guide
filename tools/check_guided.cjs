// Offline browser acceptance for the voiced edition. No writes to lesson data.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const {open,root} = require('./site_browser.cjs');
const base = pathToFileURL(path.join(root,'site_guided/index.html')).href;
const entry = pathToFileURL(path.join(root,'index.html')).href;
const out = path.join(root,'output/playwright/site_guided');
const config = require('./guided_scripts.json');
const scripts = config.exams;
const ids = Object.keys(scripts);
const drafts = Object.keys(config.drafts || {}); // caption-only lessons waiting for approved narration
const joints = ['wrist_ulnar_deviation','wrist_radial_deviation','wrist_pa','wrist_lateral','knee_ap','knee_lateral','elbow_ap','elbow_lateral','shoulder_external','shoulder_internal'];
const feet = ['foot_ap','foot_oblique'];
const ankles = ['ankle_ap','ankle_mortise','ankle_lateral'];
const dims = {wrist_ulnar_deviation:[429,690],wrist_radial_deviation:[413,690],wrist_pa:[690,2122],wrist_lateral:[559,1756],shoulder_external:[225,224],shoulder_internal:[212,224],elbow_ap:[849,1138],elbow_lateral:[1086,1103],knee_ap:[1067,1913],knee_lateral:[1133,1939]};
const cases = process.argv.slice(2);
const want = name => !cases.length || cases.includes(name);
fs.mkdirSync(out,{recursive:true});

async function exercise(name,test,extra=[]) {
  if (!want(name)) return;
  const browser = await open(extra);
  const errors = [];
  const page = await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(10000);
  await page.context().setOffline(true);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if (/^https?:/.test(r.url())) errors.push(r.url());});
  const q = s=>page.locator(s);
  const click = s=>q(s).click();
  const txt = s=>q(s).textContent();
  const attr = (s,a)=>q(s).getAttribute(a);
  const wait = (id,model='ready')=>page.waitForSelector('body[data-exam="'+id+'"][data-ready=yes][data-model="'+model+'"]');
  const go = async (id,model)=>{await page.goto(base+'#'+id);await wait(id,model);};
  const mode = guided=>page.waitForSelector('body[data-guided="'+guided+'"]');
  const free = async ()=>{await click('#chaptersToggle');await click('#guidedExit');await mode(false);};
  const shot = (n,fullPage=false)=>page.screenshot({path:path.join(out,n+'.png'),fullPage,animations:'disabled'});
  const settle = ()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const resize = async (width,height)=>{await page.setViewportSize({width,height});await settle();};
  const playing = on=>page.waitForSelector('body[data-playing="'+on+'"]');
  try {
    await test({page,q,click,txt,attr,wait,go,mode,free,shot,settle,resize,playing});
    assert.deepEqual(errors,[]);
    console.log('OK',name,'offline, no uncaught page errors');
  } catch (e) {
    console.error(name,page.url(),errors);
    await shot('issue-'+name).catch(()=>{});
    throw e;
  } finally {await browser.close();}
}

async function layout({page,go,resize,shot,click,q,free,playing,settle}) {
  const sizes = [[1366,768],[1024,768],[820,1180],[768,1024],[844,390],[667,375],[568,320],[390,844],[375,667],[320,680]];
  const issues=[];
  for (const id of joints.filter(id=>cases.includes('shoulderLayout')?id.startsWith('shoulder_'):!cases.includes('wristLayout')||id.startsWith('wrist_'))) {
    await go(id);
    await q('#playerCompare').waitFor();
    for (const [w,h] of sizes) {
      await resize(w,h);
      const inspect = () => page.evaluate(()=>{
        const rect = el=>el.getBoundingClientRect();
        const hit = (a,b)=>a.right>b.left+1 && a.left<b.right-1 && a.bottom>b.top+1 && a.top<b.bottom-1;
        const els = Array.from(document.querySelectorAll('#jointExpand,#playerTopbar button,#playerCredit,#guidedBar button,#timecode,#chapterTimeline,#playerBigPlay,.player-corner-label,#volumeSlider,#subtitleOverlay,#kneeLabels g rect,#elbowLabels g rect,#rightWristLabels g rect,#wristLabels g rect,#shoulderLabels g rect')).filter(el=>{
          const b=rect(el);
          return b.width && b.height && getComputedStyle(el).opacity!=='0';
        });
        const problems = [];
        const label = el=>el.id || el.parentNode.dataset.bone || el.tagName;
        if(document.documentElement.scrollWidth>innerWidth) problems.push('horizontal scroll');
        for (const [i,el] of els.entries()) {
          const r=rect(el);
          if (r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5) problems.push('offscreen '+label(el));
          if (el.tagName==='BUTTON'&&!el.disabled) {
            const target=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
            if(!el.contains(target)) problems.push('covered '+label(el));
          }
          for (const b of els.slice(i+1)) {
            if(hit(r,rect(b))) problems.push(label(el)+' overlaps '+label(b));
          }
        }
        return problems;
      });
      await shot(id+'-'+w);
      for (const detail of await inspect()) issues.push([id,w,'start',detail]);
      if (w===1366||w===390||w===667||w===320) {
        await click('#chaptersToggle');
        await q('#chaptersDrawer').waitFor();
        await shot('drawer-'+id+'-'+w);
        assert.equal(await q('.drawer-chapter-item').count(),await page.evaluate(id=>XrayApp.exams[id].topics.length,id));
        await click('.drawer-chapter-item[data-index="1"]');
        await playing(true);
        await q('#subtitleOverlay').waitFor();
        await settle();
        await shot(id+'-live-'+w);
        for (const detail of await inspect()) issues.push([id,w,'play',detail]);
        await click('#guidedPlayPause');
        await playing(false);
        await click('#guidedPrev');
      }
    }
    await resize(1366,768);
  }
  await free();
  for (const [w,h] of [[1366,768],[820,1180],[390,844],[320,680],[844,390]]) {
    await resize(w,h);
    await shot('workbench-'+w,true);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(overflow>0) issues.push(['workbench',w,'overflow '+overflow]);
  }
  console.log('Layout checks',sizes.length,'sizes, issues',JSON.stringify(issues));
  assert.equal(issues.length,0);
}
async function run() {
  await exercise('credit',credit);
  await exercise('foot',foot);
  await exercise('ankle',ankle);
  await exercise('annotations',annotations);
  await exercise('hip',hip);
  await exercise('pelvis',pelvis);
  await exercise('limbPoses',limbPoses);
  await exercise('limbVoice',limbVoice);
  await exercise('torso',torso);
  await exercise('library',library);
  await exercise('layout',layout);
  if(cases.includes('shoulderLayout')) await exercise('shoulderLayout',layout);
  if(cases.includes('wristLayout')) await exercise('wristLayout',layout);
  // Compare every channel exactly using one deterministic 2D resampler.
  // WebGL stays enabled. All other scenarios use the default canvas backend.
  await exercise('bench',bench,['--disable-accelerated-2d-canvas']);
  await exercise('flow',flow);
  await exercise('isolation',isolation);
  await exercise('noGPU',noGPU,['--disable-webgl']);
  await exercise('review',review);
  if(cases.includes('shoulderReview')) await exercise('shoulderReview',review);
  if(cases.includes('elbowReview')) await exercise('elbowReview',review);
}
run().catch(e=>{console.error(e);process.exitCode=1;});

// The source and the terms of use stay on screen in every chapter, on every
// screen size, and also after the controls hide themselves.
async function credit({page,go,q,txt,click,resize,playing}) {
  const notice='僅供輔大醫院影像醫學科內部使用，不得作商業用途';
  await page.goto(base);
  await q('#regionDialog[open]').waitFor();
  assert((await txt('#regionDialog .region-use')).includes(notice));
  const checkLessons=async (tab,list)=>{
    for (const id of list) {
      await tab.goto(base+'#'+id);
      await tab.waitForSelector('body[data-exam="'+id+'"][data-ready=yes]');
      const issues=await tab.evaluate(()=>{
        const out=[], source=document.querySelector('.credit-source'), film=document.querySelector('#playerFilmCredit');
        const n=XrayApp.exams[document.body.dataset.exam].topics.length;
        for (let i=0;i<n;i++) {
          if (!/CC|公共領域/.test(film.textContent)||film.textContent.includes('待補')||!film.textContent.includes(' · ')) out.push([i+1,film.textContent]);
          if (source.scrollWidth>source.clientWidth||source.offsetTop<0||source.parentElement.scrollHeight>source.parentElement.clientHeight) out.push([i+1,'cut',film.textContent]);
          document.querySelector('#nextBtn').click();
        }
        return out;
      });
      assert.deepEqual(issues,[],id);
    }
  };
  const all=[...ids,...drafts], tabs=await Promise.all([0,1,2].map(async ()=>{
    const tab=await page.context().browser().newPage({viewport:{width:320,height:680}});
    await tab.context().setOffline(true);
    return tab;
  }));
  // Every lesson on the narrowest phone, split over three tabs. Then the lessons with two authors on wider screens.
  await Promise.all(tabs.map((tab,n)=>checkLessons(tab,all.filter((_,i)=>i%3===n))));
  for (const [w,h] of [[820,1180],[667,375],[1366,768]]) {
    await tabs[0].setViewportSize({width:w,height:h});
    await checkLessons(tabs[0],['skull_pa','sinus_waters','coccyx_lat','skull_stenvers']);
  }
  await Promise.all(tabs.map(tab=>tab.close()));
  await go('coccyx_lat');
  const chapter=async (i,name)=>{
    await click('#chaptersToggle');
    await click('.drawer-chapter-item[data-index="'+i+'"]');
    await playing(true);
    assert((await txt('#playerFilmCredit')).startsWith(name),name);
  };
  await chapter(3,'Jmarchn');
  await chapter(4,'Daniel J Bell');
  await page.waitForSelector('body[data-controls-idle=true]');
  for (const [w,h] of [[1366,768],[390,844],[667,375]]) {
    await resize(w,h);
    assert(await page.evaluate(()=>{
      const bar=document.querySelector('#playerCredit'), b=bar.getBoundingClientRect(), s=document.querySelector('#subtitleOverlay').getBoundingClientRect();
      return getComputedStyle(bar).opacity==='1' && b.height>0 && b.bottom<=innerHeight+.5 && (!s.height||s.bottom<=b.top);
    }),'credit hidden or covered at '+w);
    assert.equal((await txt('.credit-use')).trim(),notice);
  }
  await click('#playerCredit');
  await q('#referencesDialog[open]').waitFor();
  await playing(false);
  assert((await txt('#referencesDialog .use-notice')).includes(notice));
  assert((await q('#refCredits a').count())>0);
  await click('#referencesDialog [data-close]');
}

async function bench({page,go,wait,q,free,txt,attr,click,shot,settle,mode,playing}) {
  await go('knee_ap');
  await free();
  if(await attr('#autoPlayToggle','aria-pressed')==='true')await click('#autoPlayToggle');
  assert.equal(await attr('#autoPlayToggle','aria-pressed'),'false');
  const n = await page.evaluate(()=>[XrayApp.groups.length,XrayApp.catalog.length,Object.keys(XrayApp.exams).length]);
  assert.deepEqual(n,[7,82,ids.length+drafts.length]);
  // Reuse the reference canvas so repeated pixel reads choose the same raster
  // path as the app's persistent lens (Chromium can switch GPU to CPU).
  await page.evaluate(()=>{
    window.expectedCrop=document.createElement('canvas');
    expectedCrop.width=expectedCrop.height=600;
  });
  await click('#regionTrigger');
  await q('#regionDialog[open]').waitFor();
  assert.equal(await q('#bodyMapSvg .body-zone').count(),7);
  await click('#bodyMapSvg .callout[data-region="upper"] text:first-of-type');
  await shot('catalog');
  await click('#bodyMapSvg .callout[data-region="lower"] text:first-of-type');
  await click('.exam-option[data-exam=knee_lateral]');
  await wait('knee_lateral');
  const find = async (term,id,i=0)=>{
    await q('#searchInput').fill(term);
    await q('#searchResults .search-item').first().click();
    await wait(id);
    assert.equal(await attr('body','data-topic'),scripts[id][i].id,term);
  };
  await find('Wrist Ulnar Deviation','wrist_ulnar_deviation');
  await find('Wrist Radial Deviation','wrist_radial_deviation');
  await find('Wrist PA','wrist_pa');
  await find('Wrist Lateral','wrist_lateral');
  await find('Shoulder AP External Rotation','shoulder_external');
  await find('Shoulder AP Internal Rotation','shoulder_internal');
  await find('肩峰下間隙','shoulder_external',7);
  await find('Elbow AP','elbow_ap');
  await find('手肘側位','elbow_lateral');
  await find('前後脂肪墊','elbow_lateral',9);
  await find('Knee AP','knee_ap');
  await find('膝關節側位','knee_lateral');
  await find('腓骨頭與股骨髁後緣','knee_lateral',4);
  await find('KUB','kub');
  await find('Chest PA','chest_pa');
  await find('髕骨尖與中心線','knee_ap',2);
  const results=[];
  for (const id of [...joints,...ids.filter(k=>!joints.includes(k))]) {
    const group=await page.evaluate(k=>XrayApp.getItem(k).group,id);
    await click('#regionTrigger');
    await click('#bodyMapSvg .callout[data-region="'+group+'"] text:first-of-type');
    await click('.exam-option[data-exam='+id+']');
    await wait(id);
    assert.equal(await q('#menuList .menu-item').count(),scripts[id].length);
    assert.equal(await q('#topicSelect option').count(),scripts[id].length);
    assert.equal(await q('#overviewRows tr').count(),scripts[id].length);
    const check=await page.evaluate(()=>{
      const exam=XrayApp.exams[document.body.dataset.exam];
      const film=document.querySelector('#filmImg');
      const info=XraySubtitles[exam.id];
      const issues=[];
      const verify=(ok,msg)=>{if(!ok)issues.push(msg);};
      verify(film.getAttribute('src')===XrayApp.resolveSrc(exam.filmSrc) && film.naturalWidth===exam.filmWidth && film.naturalHeight===exam.filmHeight,'film');
      for (const [i,t] of exam.topics.entries()){
        const el = id=>document.getElementById(id);
        document.querySelector('#menuList [data-index="'+i+'"]').click();
        verify(document.body.dataset.topic===t.id && +el('topicSelect').value===i,t.id+' rail');
        // Correction steps bring their own text.
        const said=t.detailSteps?.[+el('roiSelect').value]||t;
        verify(el('topicQuestion').textContent===t.question&&el('checkText').textContent===said.check&&el('actionText').textContent===said.action,t.id+' text');
        verify(el('refLinks').querySelectorAll('a').length===t.refs.length,t.id+' refs');
        verify([...new Set(info[t.id]?.cues.map(c=>c.phase))].join()==='bad,fix,pass',t.id+' captions');
        // C-spine, skull, femur and leg chapters open on the bone model unless they draw a diagram.
        const bones=['cspine','skull','left-femur','right-leg'].includes(exam.model)&&!t.drawDetail;
        verify(el('detailCanvas').hidden===(!t.roi||bones),t.id+' lens');
        verify(el('rightWristLabels').hasAttribute('hidden')===(exam.model!=='right-wrist'||!!t.roi),t.id+' right wrist labels');
        verify(el('wristLabels').hasAttribute('hidden')===(exam.model!=='left-wrist'||!!t.roi),t.id+' wrist labels');
        verify(el('shoulderLabels').hasAttribute('hidden')===(exam.model!=='right-shoulder'||!!t.roi),t.id+' shoulder labels');
        verify(el('elbowLabels').hasAttribute('hidden')===(exam.model!=='left-elbow'||!!t.roi),t.id+' elbow labels');
        verify(el('hipLabels').hasAttribute('hidden')===(exam.model!=='right-hip'||!!t.roi),t.id+' hip labels');
        verify(el('kneeLabels').hasAttribute('hidden')===(exam.model!=='right-knee'||!!t.roi),t.id+' labels');
        // Flat foot turns the model to match the toes of the film panel in use.
        if(!t.roi)verify(el('viewSelect').value===(exam.panel?.(t,0).view||t.view),t.id+' view');
        const progress=el('progress');
        for(const value of [0,50,100]){
          progress.value=String(value);
          const lensCtx=el('detailCanvas').getContext('2d'),drawn=[];
          if(t.drawDetail&&t.pairRoi)lensCtx.drawImage=function(...a){drawn.push(a);return CanvasRenderingContext2D.prototype.drawImage.apply(this,a);};
          progress.dispatchEvent(new Event('input',{bubbles:true}));
          delete lensCtx.drawImage;
          verify(Number(progress.value)===value,t.id+' progress');
          if(t.roi?.length===3)verify(+el('roiSelect').value===value/50,t.id+' ROI');
          if (t.pairRoi && t.drawDetail) {
            // A second film with its own leader line: right film, square and unflipped crop
            // inside the film, and nothing but the leader line and its label on top.
            // The whole film may also be shown, centred with bars, at one scale for both axes.
            const [src,x,y,w,h,...to]=drawn.at(-1)||[];
            const ok=!!src&&[el('otherFilm'),el('extraFilm')].includes(src)&&src.naturalWidth>0;
            verify(ok,t.id+' pair '+value+' film');
            if(ok){
              const near=(a,b)=>Math.abs(a-b)<.01,k=600/Math.max(w,h),[tx,ty,tw,th]=to;
              const whole=x===0&&y===0&&w===src.naturalWidth&&h===src.naturalHeight&&near(tw,w*k)&&near(th,h*k)&&near(tx,(600-w*k)/2)&&near(ty,(600-h*k)/2);
              verify(w>0&&(w===h&&to.join()==='0,0,600,600'||whole),t.id+' pair '+value+' shape');
              verify(x>=0&&y>=0&&x+w<=src.naturalWidth&&y+h<=src.naturalHeight,t.id+' pair '+value+' bounds');
              const twin=window.expectedCrop.getContext('2d');
              twin.fillStyle='#02050a';
              twin.fillRect(0,0,600,600);
              twin.drawImage(src,x,y,w,h,...to);
              const expected=twin.getImageData(0,0,600,600).data,seen=lensCtx.getImageData(0,0,600,600).data;
              let marked=0;
              for(let k=0;k<expected.length;k+=4)if(expected[k]!==seen[k]||expected[k+1]!==seen[k+1]||expected[k+2]!==seen[k+2])marked++;
              verify(marked>0&&marked<360000*.12,t.id+' pair '+value+' marked pixels '+marked);
            }
          } else if (t.pairRoi) {
            const [x,y,size]=t.pairRoi[value/50];
            const twin=window.expectedCrop;
            twin.getContext('2d').drawImage(el('otherFilm'),x-size/2,y-size/2,size,size,0,0,600,600);
            const expected=twin.getContext('2d').getImageData(0,0,600,600).data;
            const seen=el('detailCanvas').getContext('2d').getImageData(0,0,600,600).data;
            let max=0;
            for(let k=0;k<expected.length;k++)max=Math.max(max,Math.abs(expected[k]-seen[k]));
            verify(max===0,t.id+' pair '+value+' max diff '+max);
          }
        }
        if (['right-hip','right-knee','left-elbow','right-shoulder','left-wrist','right-wrist'].includes(exam.model)) {
          const pixels=el('overlayCanvas').getContext('2d').getImageData(0,0,exam.filmWidth,exam.filmHeight).data;
          verify(pixels.some((v,k)=>k%4===3&&v>0),t.id+' empty overlay');
          for(const areas of [t.roi,t.pairRoi])if(areas){
            const [width,height]=areas===t.pairRoi?[exam.comparison.width,exam.comparison.height]:[exam.filmWidth,exam.filmHeight];
            for(const [x,y,s] of areas)verify(x-s/2>=0&&y-s/2>=0&&x+s/2<=width&&y+s/2<=height,t.id+' crop bounds');
          }
        }
      }
      return {issues,topicIds:exam.topics.map(t=>t.id),hasPair:!!exam.comparison};
    });
    assert.deepEqual(check.topicIds,scripts[id].map(t=>t.id));
    results.push([id,...check.issues]);
    if (check.hasPair) {
      await click('#compareBtn');
      await q('#compareDialog').waitFor();
      assert(await page.evaluate(()=>{
        const e=XrayApp.exams[document.body.dataset.exam];
        const f=document.querySelector('#otherFilm');
        return f.getAttribute('src')===XrayApp.resolveSrc(e.comparison.src)&&f.naturalWidth===e.comparison.width&&f.naturalHeight===e.comparison.height;
      }));
      await shot(id+'-compare');
      await click('#compareDialog [data-close]');
    } else assert(await q('#compareBtn').isHidden());
    if(joints.includes(id)){
      await shot(id+'-paired-detail');
      await click('#sourcesBtn');
      assert(await q('#kneeCredit').isVisible()&&await q('#torsoCredit').isHidden());
      await shot(id+'-sources');
      await click('#referencesDialog [data-close]');
      await click('#summaryBtn');
      await q('#overviewRows .link-btn').first().click();
      for(const angle of ['front','back','angle','side','high','outside','frontOblique']){
        await q('#viewSelect').selectOption(angle);
        await settle();
        assert.equal(await q('#viewSelect').inputValue(),angle);
        assert(await q('.knee-labels:not([hidden]) g:visible').count()>=2);
      }
      await click('#resetViewBtn');
      for(const layer of [0,100,50]){
        await click('[data-layer="'+layer+'"]');
        assert.equal(await q('#depth').inputValue(),String(layer));
      }
      await click('#rawBtn');
      assert(await q('#overlayCanvas').isHidden());
      await click('#zoomOpenBtn');
      await q('#magnify').press('End');
      assert.equal(await txt('#zoomTimes'),'3.0×');
      assert.deepEqual(await q('#zoomCanvas').evaluate(c=>[c.width,c.height]),dims[id]);
      assert((await txt('#zoomName')).includes('原片'));
      await click('#zoomToggleBtn');
      assert((await txt('#zoomName')).includes('示意'));
      await shot(id+'-zoom');
      await click('#zoomDialog [data-close]');
      await click('#markedBtn');
      assert(await q('#overlayCanvas').isVisible());
      await click('#menuList [data-index="'+(scripts[id].length-2)+'"]'); // a film detail chapter
      await click('#pairedBtn');
      assert.equal(await attr('#pairedBtn','aria-pressed'),'true');
      await click('#pairedBtn');
      await click('#menuList [data-index="0"]');
      await q('#viewSelect').selectOption('outside');
      await click('[data-layer="100"]');
      await click('#rawBtn');
      await click('#runAllBtn');
      await mode(true);
      await playing(true);
      assert.equal(await q('#depth').inputValue(),await page.evaluate(()=>String(XrayApp.exams[document.body.dataset.exam].topics[0].layer)));
      assert.equal(await q('#viewSelect').inputValue(),await page.evaluate(()=>XrayApp.exams[document.body.dataset.exam].topics[0].view));
      assert(await q('#overlayCanvas').isVisible());
      await free();
    }
    console.log('Checked',id,check.issues);
  }
  assert.deepEqual(results.filter(r=>r.length>1),[]);
}

async function flow({page,go,wait,q,txt,attr,click,shot,free,mode,playing,resize}) {
  const key=k=>page.keyboard.press(k);
  const media=k=>q('#chapterAudio').evaluate((a,k)=>a[k],k);
  const topic=async(id,i=0)=>{
    const t=scripts[id][i];
    assert.equal(await attr('body','data-topic'),t.id);
    assert.equal(await attr('#chapterAudio','src'),'audio/'+id+'/'+t.id+'.mp3');
    assert.equal(await txt('#guidedStep'),String(i+1).padStart(2,'0')+' / 12');
  };
  const move=async (i,phase,drag=false)=>{
    const frac=await page.evaluate(([i,p])=>{
      const exam=XrayApp.exams[document.body.dataset.exam];
      const clips=exam.topics.map(t=>XraySubtitles[exam.id][t.id]);
      const sum=(arr)=>arr.reduce((a,t)=>a+t.duration,0);
      const cue=clips[i].cues[p];
      return (sum(clips.slice(0,i))+(cue.start+cue.end)/2)/sum(clips);
    },[i,phase]);
    const b=await q('#chapterTimeline').boundingBox();
    const x=b.x+b.width*frac,y=b.y+b.height/2;
    if(drag){
      await page.mouse.move(b.x+b.width*.11,y);
      await page.mouse.down();
      await page.mouse.move(x,y,{steps:4});
      await page.mouse.up();
    } else await page.mouse.click(x,y);
  };
  await go('knee_ap');
  await topic('knee_ap');
  assert.equal(await q('.tl-seg').count(),12);
  await click('#chaptersToggle');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chaptersClose');
  await key('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chaptersToggle');
  await click('#playerBigPlay');
  await playing(true);
  await q('#subtitleOverlay').waitFor();
  await click('#playerCompare');
  await playing(false);
  assert(await media('paused'));
  assert.equal(await txt('#otherLabel'),'右膝側位');
  await click('#compareDialog [data-close]');
  await click('#guidedNext');
  await topic('knee_ap',1);
  await click('#guidedPrev');
  await topic('knee_ap');
  await q('#chapterTimeline').focus();
  await key('ArrowRight');
  assert(Math.abs((await media('currentTime'))-3)<.1);
  await key('ArrowLeft');
  await key('Shift+ArrowRight');
  await topic('knee_ap',1);
  await key('Shift+ArrowLeft');
  await topic('knee_ap');
  await key('End');
  await topic('knee_ap',11);
  await key('Home');
  await topic('knee_ap');
  await key('Space');
  await playing(true);
  await move(8,1,true);
  await topic('knee_ap',8);
  await playing(true);
  await q('#subtitleOverlay').waitFor();
  assert.equal(await txt('#subtitleText'),scripts.knee_ap[8].cues[1].text);
  assert.equal(await q('#roiSelect').inputValue(),'1');
  await key('Space');
  await playing(false);
  await move(11,3);
  await topic('knee_ap',11);
  await playing(false);
  assert.equal(await txt('#subtitleText'),scripts.knee_ap[11].cues[3].text);
  assert.equal(await q('#roiSelect').inputValue(),'2');
  await key('c');
  assert(await q('#subtitleOverlay').isHidden());
  await key('C');
  assert(await q('#subtitleOverlay').isVisible());
  await key('m');
  assert(await media('muted'));
  await key('M');
  assert(!await media('muted'));
  await click('#fullscreenToggle');
  await page.waitForFunction(()=>!!document.fullscreenElement);
  await key('f');
  await page.waitForFunction(()=>!document.fullscreenElement);
  for(const rate of [1.25,1.5,.75,1]){
    await click('#speedToggle');
    assert.equal(await media('playbackRate'),rate);
  }
  await q('#volumeSlider').press('Home');
  assert(await media('muted'));
  await click('#muteToggle');
  assert(!await media('muted'));
  assert.equal(await media('volume'),1);
  await move(6,1);
  await topic('knee_ap',6);
  await page.reload();
  await wait('knee_ap');
  await click('#chaptersToggle');
  assert((await txt('#drawerResume')).includes('07'));
  await click('#drawerResume');
  await playing(true);
  await topic('knee_ap',6);
  await page.waitForSelector('body[data-controls-idle=true]');
  await shot('knee_ap-idle');
  await page.mouse.move(44,73);
  await click('#playerRegionBtn');
  await playing(false);
  await click('#bodyMapSvg .callout[data-region="lower"] text:first-of-type');
  await click('.exam-option[data-exam=knee_lateral]');
  await wait('knee_lateral');
  await topic('knee_lateral');
  assert(await media('paused'));
  await click('#chaptersToggle');
  await click('.drawer-chapter-item[data-index="11"]');
  await playing(true);
  await move(11,2);
  await shot('knee_lateral-final-cue');
  await q('#completeDialog').waitFor();
  await click('#nextExamBtn');
  await wait('standing_knee_ap'); // The standing knees follow the knee in the catalogue.
  await playing(true);
  await q('#subtitleOverlay').waitFor();
  assert((await txt('#subtitleText')).length > 4);
  assert(await q('#kneeLabels').isHidden());
  await click('#playerRegionBtn');
  await click('#bodyMapSvg .callout[data-region="lower"] text:first-of-type');
  await click('.exam-option[data-exam=knee_ap]');
  await wait('knee_ap');
  await topic('knee_ap');
  await resize(390,844);
  await click('#chaptersToggle');
  await click('.drawer-chapter-item[data-index="11"]');
  await q('#subtitleOverlay').waitFor();
  await shot('knee_ap-portrait-pair');
  await move(11,2);
  await q('#completeDialog').waitFor();
  await click('#nextExamBtn');
  await wait('knee_lateral');
  await playing(true);
  await topic('knee_lateral');
  await free();
  await q('#topicSelect').selectOption('8');
  assert.equal(await attr('body','data-topic'),scripts.knee_lateral[8].id);
  await click('#runAllBtn');
  await mode(true);
  await playing(true);
  await topic('knee_lateral',8);
}

async function isolation({page,go,wait,q,txt,attr,click,shot,free,playing,resize}) {
  await go('knee_ap');
  await click('#playerBigPlay');
  await q('#subtitleOverlay').waitFor();
  // Every listed item has a lesson, so add a sample one to test the pending page.
  const addPending=()=>page.evaluate(()=>XrayApp.catalog.push({id:'pending_sample',group:'chest',title:'測試項目',shortTitle:'Sample',en:'Sample',keywords:[]}));
  await addPending();
  // Verify guided 2D SVG body map region explorer and disabled pending items.
  await click('#playerRegionBtn');
  await q('#regionDialog[open]').waitFor();
  assert.equal(await q('#bodyMapSvg .body-zone').count(),7);
  await click('#bodyMapSvg .callout[data-region="upper"] text:first-of-type');
  assert.equal(await txt('#regionDetailTitle'),'Upper Limb');
  assert(await q('#regionDialog .region-subgroup-title').count() >= 3);
  await click('#regionDialog [data-close]');
  await click('#playerRegionBtn');
  await click('#bodyMapSvg .callout[data-region="upper"] text:first-of-type');
  await click('.exam-option[data-exam=elbow_ap]');
  await wait('elbow_ap');
  await go('elbow_lateral');
  assert.equal(await txt('#otherLabel'),'左肘 AP');
  await go('chest_pa');
  assert(await q('#elbowLabels').isHidden());
  await go('knee_ap');
  await go('hip_ap');
  assert.equal(await page.evaluate(() => XrayApp.getItem('hip_ap').group), 'pelvis');
  assert.equal(await page.evaluate(() => XrayApp.exams.hip_ap.topics.length), 12);
  assert(await q('#hipLabels').isVisible());
  assert(await q('#kneeLabels').isHidden());
  await free();
  for (let i = 0; i < 12; i++) {
    await click('#menuList [data-index="'+i+'"]');
    assert.equal(await q('#hipLabels').isVisible(), i !== 9 && i !== 10);
    assert(await q('#overlayCanvas').isVisible());
  }
  await click('#runAllBtn');
  await go('knee_ap');
  assert(await q('#hipLabels').isHidden());
  await page.goto(base+'#pending_sample');
  await page.waitForSelector('body[data-exam=pending_sample][data-film=pending]');
  assert(await q('#pendingOverlay').isVisible());
  assert.equal(await txt('#pendingTag'),'待補');
  for (const sel of ['#filmImg','#otherFilm','#currentFilm','#chapterAudio']) assert.equal(await attr(sel,'src'),null,sel);
  for (const sel of ['#overviewRows','#printRefs','#compareNote','#refFilm','#refCredits','#subtitleText','#refLinks']) assert.equal(await txt(sel),'',sel);
  for (const sel of ['#playerCompare','#kneeLabels','#hipLabels','#subtitleOverlay','#guidedBar','#playerBigPlay']) assert(await q(sel).isHidden(),sel);
  await shot('pending-sample');
  await click('#pendingBackBtn');
  await wait('knee_ap');
  await playing(false);
  await page.evaluate(()=>{
    XrayApp.exams.knee_lateral.comparison.width++;
    XraySubtitles.knee_lateral.klat_side.audio='audio/does-not-exist.mp3';
  });
  await go('knee_lateral');
  await page.waitForSelector('#playerAudioBadge.is-missing');
  assert(await q('#playerCompare').isHidden());
  assert(await q('#compareBtn').isDisabled());
  await click('#playerBigPlay');
  await q('#subtitleOverlay').waitFor();
  assert.equal(await txt('#subtitleText'),scripts.knee_lateral[0].cues[0].text);
  await shot('missing-narration');
  await click('#guidedNext');
  await page.waitForFunction(()=>document.querySelector('#chapterAudio').currentTime>.25);
  assert.equal(await txt('#playerAudioBadge'),'離線旁白');
  await playing(true);
  await click('#chaptersToggle');
  await click('.drawer-chapter-item[data-index="11"]');
  assert((await txt('#playerLeftLabel')).includes('缺配對片'));
  assert((await txt('#filmKey')).includes('僅顯示本片'));
  await q('#subtitleOverlay').waitFor();
  assert.equal(await attr('#chapterAudio','src'),null);
  assert((await txt('#subtitleText')).includes('配對片未載入'));
  assert((await txt('#noteText')).includes('只顯示本片'));
  await shot('missing-companion');
  await free();
  assert(await q('#compareBtn').isDisabled());
  assert((await txt('#leftCaption')).includes('配對片未載入'));
  await page.evaluate(()=>XrayApp.exams.knee_ap.filmWidth++);
  await page.goto(base+'#knee_ap');
  await page.waitForSelector('body[data-exam=knee_ap][data-film=error][data-ready=no]');
  assert(await q('#summaryBtn').isDisabled());
  assert(await q('#sourcesBtn').isDisabled());
  assert.equal(await txt('#pendingTag'),'載入失敗');
  assert.equal(await txt('#overviewRows'),'');
  await shot('wrong-dimensions');
  await click('#pendingBackBtn');
  await wait('knee_lateral');
  await go('chest_pa');
  await page.reload();
  await wait('chest_pa');
  await page.evaluate(()=>{
    for(const id of ['elbow_lateral','knee_ap','elbow_ap','knee_lateral','kub','chest_lateral','hip_ap','knee_ap','chest_pa','knee_lateral']){
      document.querySelector('#playerRegionBtn').click();
      const g=XrayApp.getItem(id).group;
      document.querySelector('#bodyMapSvg .body-zone[data-region="'+g+'"]')?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      const b=document.querySelector('.exam-option[data-exam="'+id+'"]');
      if(b&&!b.disabled)b.click();
      else document.querySelector('#regionDialog').close();
    }
  });
  await wait('knee_lateral');
  await q('#playerCompare').waitFor();
  assert.equal(await attr('body','data-topic'),'klat_side');
  assert.equal(await txt('#otherLabel'),'右膝 AP');
  assert.equal(await attr('#chapterAudio','src'),'audio/knee_lateral/klat_side.mp3');
  await resize(320,680);
  await click('#playerCompare');
  await shot('phone-compare');
  const other = await q('#otherFilm').boundingBox();
  const main = await q('#currentFilm').boundingBox();
  assert.equal(other.y,main.y);
  assert(main.x>other.x && main.x+main.width<=320);
  await click('#compareLayoutToggle');
  assert((await q('#otherFilm').boundingBox()).width>1.8*other.width);
  await click('#compareLayoutToggle');
  assert.equal((await q('#otherFilm').boundingBox()).y,(await q('#currentFilm').boundingBox()).y);
  await click('#compareDialog [data-close]');
  await free();
  await addPending(); // the reload above cleared the first one
  const pending=await page.evaluate(()=>XrayApp.catalog.filter(e=>!XrayApp.exams[e.id]&&!e.lessonHref).map(e=>e.id));
  assert(pending.length>0);
  await click('#regionTrigger');
  await q('#regionDialog[open]').waitFor();
  for(const id of pending) {
    const g=await page.evaluate(k=>XrayApp.getItem(k).group,id);
    if (await q('#regionBackBtn').isVisible()) await click('#regionBackBtn');
    await click('#bodyMapSvg .callout[data-region="'+g+'"] text:first-of-type');
    assert(await q('.exam-option[data-exam='+id+']').isDisabled(), id + ' should be disabled');
  }
  await click('#regionDialog [data-close]');
  for(const id of pending) {
    await page.goto(base+'#'+id);
    await page.waitForSelector('body[data-ready=no][data-exam="'+id+'"][data-film=pending]');
    assert(await q('#lesson').isHidden());
    assert.equal(await attr('#filmImg','src'),null);
    assert.equal(await txt('#printRefs'),'');
  }
  await page.goto(base+'#knee_lateral');
  await wait('knee_lateral');
  console.log(pending.length+' pending entries, rapid switching, missing MP3, invalid main and companion films isolated.');
}

async function noGPU({go,click,shot,q,txt,free,playing}) {
  for(const id of [...joints,...ankles,...feet,'chest_pa','kub']) {
    await go(id,'unavailable');
    assert(await q('#kneeLabels').isHidden());
    assert(await q('#detailCanvas').isVisible());
    assert((await txt('#playerLeftLabel')).includes('原片對照'));
    const nonEmpty=await q('#detailCanvas').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===0&&x>60));
    assert(nonEmpty);
    await click('#playerBigPlay');
    await playing(true);
    await q('#subtitleOverlay').waitFor();
    if(id==='knee_lateral')await shot('no-webgl');
    await click('#guidedPlayPause');
    await playing(false);
  }
  await go('knee_ap','unavailable');
  await free();
  assert(await q('#errorBanner').isVisible());
  assert(await q('#layerBar').isHidden());
  await click('#menuList [data-index="11"]');
  assert(await q('#roiSelect').isVisible());
  assert((await txt('#leftTitle')).includes('右膝側位'));
}

async function ankle({page,go,q,free,click,txt,resize,playing}) {
  for (const id of ankles) {
    await page.goto('about:blank');
    await go(id);
    assert(await q('#ankleLabels').isVisible());
    assert.equal(await q('#ankleLabels [data-bone]').count(),4);
    assert(await q('#kneeLabels').isHidden());
    assert.equal(await q('#timelineSegments .tl-seg').count(),12);
    await click('#jointExpand');
    await q('#jointDialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await q('#jointDialog').waitFor({state:'hidden'});
    await click('#playerBigPlay');
    await playing(true);
    await q('#subtitleOverlay').waitFor();
    assert((await txt('#subtitleText')).length > 4);
    await click('#guidedPlayPause');
    await free();
    assert.equal(await q('#menuList .menu-item').count(),12);
    for (let i=0; i<12; i++) {
      await click('#menuList [data-index="' + i + '"]');
      assert((await txt('#topicQuestion')).length > 4);
      assert.equal(await q('#ankleLabels').isVisible(),i<8);
      if (id === 'ankle_lateral' && i<8) assert.equal(await q('#viewSelect').inputValue(),i===3 ? 'front' : 'side'); // knee height is shown from the front
      if (id === 'ankle_lateral' && i===4) {
        await q('#viewSelect').selectOption('outside');
        await click('#resetViewBtn');
        assert.equal(await q('#viewSelect').inputValue(),'side');
      }
    }
    assert((await txt('#leftTitle')).includes(id === 'ankle_ap' ? '踝關節側位' : '踝關節 AP'));
    await click('#compareBtn');
    await q('#compareDialog[open]').waitFor();
    const images = q('#comparisonImages figure:not([hidden]) img');
    assert.deepEqual(await images.evaluateAll(list => list.map(img => [img.alt,img.naturalWidth,img.naturalHeight])), [
      ['踝關節 AP',728,1631], ['踝關節 Mortise',775,1515], ['踝關節側位',932,1678],
    ]);
    for (const [width,height] of [[390,844],[844,390],[1366,768]]) {
      await resize(width,height);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await q('#comparisonImages').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length),3);
      if (width < 620) {
        await click('#compareLayoutToggle');
        assert.equal(await q('#comparisonImages').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length),1);
        await click('#compareLayoutToggle');
      }
    }
    await page.keyboard.press('Escape');
  }
  await go('knee_ap');
  assert(await q('#ankleLabels').isHidden());
  assert(await q('#extraFigure').isHidden());
  assert.equal(await q('#extraFilm').getAttribute('src'),null);
  await page.evaluate(() => XrayApp.exams.ankle_ap.comparison.extra.width++);
  await go('ankle_ap');
  await click('#compareBtn');
  await q('#compareDialog[open]').waitFor();
  assert(await q('#extraFigure').isHidden());
  assert((await txt('#compareNote')).includes('Mortise未載入'));
  assert.equal(await q('#comparisonImages figure:not([hidden])').count(),2);
  await page.keyboard.press('Escape');
  await go('chest_pa');
  assert(await q('#ankleLabels').isHidden());
}

async function foot({page,go,q,free,click,txt,resize,playing}) {
  for (const id of feet) {
    await page.goto('about:blank');
    await go(id);
    assert(await q('#footLabels').isVisible());
    assert(await q('#ankleLabels').isHidden());
    assert.equal(await page.evaluate(() => XRAY_DATA.footParts.length),26);
    assert.equal(await q('#timelineSegments .tl-seg').count(),12);
    await click('#jointExpand');
    await q('#jointDialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await click('#playerBigPlay');
    await playing(true);
    await q('#subtitleOverlay').waitFor();
    await click('#guidedPlayPause');
    await free();
    assert.equal(await q('#menuList .menu-item').count(),12);
    for (let i=0; i<12; i++) {
      await click('#menuList [data-index="' + i + '"]');
      assert((await txt('#topicQuestion')).length > 4);
      assert.equal(await q('#footLabels').isVisible(),i<8);
    }
    assert((await txt('#leftTitle')).includes(id === 'foot_ap' ? '右足斜位' : '右足 AP'));
    await click('#compareBtn');
    await q('#compareDialog[open]').waitFor();
    const images = q('#comparisonImages figure:not([hidden]) img');
    assert.deepEqual(await images.evaluateAll(list => list.map(img => [img.alt,img.naturalWidth,img.naturalHeight])), [
      ['右足 AP',1061,2431], ['右足斜位',1077,2029],
    ]);
    for (const [width,height] of [[390,844],[844,390],[1366,768]]) {
      await resize(width,height);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await q('#comparisonImages').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length),2);
      if (width < 620) {
        await click('#compareLayoutToggle');
        assert.equal(await q('#comparisonImages').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length),1);
        await click('#compareLayoutToggle');
      }
    }
    await page.keyboard.press('Escape');
  }
  await go('ankle_mortise');
  assert(await q('#footLabels').isHidden());
  await go('chest_pa');
  assert(await q('#footLabels').isHidden());
}

async function pelvis({page,go,q,click,free,shot,resize}) {
  await go('pelvis_ap');
  assert.equal(await page.evaluate(()=>XrayApp.getItem('pelvis_ap').group),'pelvis');
  assert.deepEqual(await q('#filmImg').evaluate(im=>[im.naturalWidth,im.naturalHeight]),[1283,1051]);
  assert.equal(await q('#pelvisLabels [data-bone]').count(),5);
  assert(await q('#pelvisLabels').isVisible());
  await shot('pelvis_ap-guided');
  await click('#playerCompare');
  await q('#compareDialog[open]').waitFor();
  assert.deepEqual(await q('#otherFilm').evaluate(im=>[im.alt,im.naturalWidth,im.naturalHeight]),['同例左髖 AP 局部',1151,1085]);
  assert.deepEqual(await q('#currentFilm').evaluate(im=>[im.alt,im.naturalWidth,im.naturalHeight]),['骨盆 AP',1283,1051]);
  await click('#compareDialog [data-close]');
  await free();
  await q('#viewSelect').selectOption('back');
  await click('#resetViewBtn');
  assert.equal(await q('#viewSelect').inputValue(),'front');
  for (let i=0;i<12;i++) {
    await click('#menuList [data-index="'+i+'"]');
    assert(await q('#overlayCanvas').isVisible());
    assert.equal(await q('#pelvisLabels').isVisible(),i<9);
    await page.evaluate(index => {
      const topic = XrayApp.exams.pelvis_ap.topics[index];
      const ink = document.querySelector('#overlayCanvas').getContext('2d');
      const progress = document.querySelector('#progress');
      const fillText = ink.fillText;
      const names = [];
      ink.fillText = (...args) => { names.push(args[0]); fillText.apply(ink,args); };
      try {
        for (const [step,value] of [0,50,100].entries()) {
          progress.value = String(value);
          progress.dispatchEvent(new Event('input',{bubbles:true}));
          const name = topic.roi?.[step][3] || topic.marks[step][0][0];
          if (!names.includes(name)) throw Error('Missing film label: '+topic.id+' / '+name);
          names.length = 0;
        }
      } finally { ink.fillText = fillText; }
    },i);
  }
  assert((await q('#leftTitle').textContent()).includes('左髖 AP'));
  for (const [w,h] of [[390,844],[844,390]]) {
    await resize(w,h);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await go('hip_lateral');
  assert(await q('#pelvisLabels').isHidden());
  assert(await q('#leftHipLabels').isVisible());
  await go('chest_pa');
  assert(await q('#pelvisLabels').isHidden());
}

async function hip({page,go,q,click,attr,free,shot,resize}) {
  await go('hip_ap');
  assert.equal(await q('#filmImg').evaluate(im=>im.naturalWidth),1263);
  for (const id of ['hip_ap','hip_lateral']) {
    await go(id);
    await click('#playerCompare');
    await q('#compareDialog[open]').waitFor();
    for (const [sel,label,w,h] of [
      ['#otherFilm','左髖 AP',1151,1085], ['#currentFilm','左髖側位',983,1087],
    ]) assert.deepEqual(await q(sel).evaluate(im=>[im.alt,im.naturalWidth,im.naturalHeight]),[label,w,h]);
    await click('#compareDialog [data-close]');
  }
  assert(await q('#hipLabels').isHidden());
  assert(await q('#leftHipLabels').isVisible());
  assert.equal(await q('#viewSelect').inputValue(),'side');
  await shot('hip_lateral-guided');
  await free();
  await q('#viewSelect').selectOption('front');
  await click('#resetViewBtn');
  assert.equal(await q('#viewSelect').inputValue(),'side');
  for (let i=0;i<18;i++) { // the last three chapters show film details, not the bones
    await click('#menuList [data-index="'+i+'"]');
    assert(await q('#overlayCanvas').isVisible());
    assert.equal(await q('#leftHipLabels').isVisible(),i<15);
  }
  assert((await q('#leftTitle').textContent()).includes('左髖 AP'));
  for (const [w,h] of [[390,844],[844,390]]) {
    await resize(w,h);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await go('knee_lateral');
  assert(await q('#leftHipLabels').isHidden());
  assert(await q('#kneeLabels').isVisible());
  await go('chest_pa');
  assert(await q('#leftHipLabels').isHidden());
}

async function annotations({page,go}) {
  await go('ankle_ap');
  await page.evaluate(() => {
    const targets = ['pelvis_ap','hip_lateral','hip_ap','ankle_ap','ankle_mortise','ankle_lateral','foot_ap','foot_oblique',
      'wrist_pa','wrist_lateral','wrist_ulnar_deviation','wrist_radial_deviation',
      'shoulder_external','shoulder_internal','forearm_ap','forearm_lateral','humerus_ap','humerus_lateral'];
    for (const id of targets) {
      const exam = XrayApp.exams[id];
      for (const t of exam.topics.filter(t => !t.roi && t.demo !== 'coverage')) {
        for (const u of [0,.5,1]) {
          const labels = [], lines = [];
          exam.drawProjection({
            t,u,W:exam.filmWidth,H:exam.filmHeight,mint:'#0fa',amber:'#fb1',navy:'#012',
            stroke:path=>lines.push(path),rect(){},circle(){},ink:{fillRect(){}},drawLabel:(x,y,name)=>labels.push([x,y,name]),
          });
          if (!lines.length || !labels.length ||
              labels.some(([x,y,name]) => !name || x<=0 || y<=0 || x>=exam.filmWidth || y>=exam.filmHeight)) {
            throw Error('Missing or clipped annotation: ' + t.id);
          }
        }
      }
    }
    for (const [id,view] of Object.entries({
      ankle_ap:'ankleFilm',ankle_lateral:'side',ankle_mortise:'mortise',
      foot_ap:'front',foot_oblique:'angle',pelvis_ap:'front',hip_ap:'front',hip_lateral:'side',knee_ap:'front',knee_lateral:'side',
      elbow_ap:'front',elbow_lateral:'outside',wrist_pa:'back',wrist_lateral:'outside',
    })) {
      if (XrayApp.exams[id].topics.some(t => !t.roi && !t.corrections && !t.motionView && t.view !== view)) {
        throw Error('Unexpected projection view: ' + id);
      }
    }
    if (XrayApp.exams.knee_lateral.topics.find(t => t.id==='klat_distal').view !== 'side') {
      throw Error('Knee lateral beam correction lost its teaching angle');
    }
  });
}

async function torso({page,go,free,q,click,resize}) {
  const defaults = {
    chest_pa:'back', chest_lateral:'side', chest_supine:'front',
    chest_ap_lordotic:'front', kub:'front', abdomen_pa_erect:'back',
  };
  const exceptions = {
    apices:'side', rotation:'high', tilt:'side', lat_rotation:'high', lord_lean:'side', lord_angle:'side', erect_level:'side', sup_angle:'side',
  };
  // Seen from the tube, so the receptor stays behind the patient. These two show the beam.
  const beamViews = {lat_side:'frontOblique', lat_center:'frontOblique'};
  for (const [id,view] of Object.entries(defaults)) {
    await page.goto('about:blank');
    await go(id);
    assert.equal(await q('#viewSelect').inputValue(),id === 'chest_lateral' ? 'frontOblique' : view);
    await free();
    const chapters = id === 'chest_supine' ? 13 : 12;
    assert.equal(await q('#menuList .menu-item').count(),chapters);
    const rows = await page.evaluate(({id,view,exceptions,beamViews}) => {
      const exam = XrayApp.exams[id];
      const select = document.getElementById('topicSelect');
      const overlay = document.getElementById('overlayCanvas');
      const ink = overlay.getContext('2d');
      const viewSelect = document.getElementById('viewSelect');
      const raw = document.getElementById('rawBtn');
      const marked = document.getElementById('markedBtn');
      return exam.topics.map((topic,index) => {
        select.value = String(index);
        select.dispatchEvent(new Event('change',{bubbles:true}));
        const media = XraySubtitles[id][topic.id];
        if (media.voice !== 'zh-TW-HsiaoChenNeural' ||
            media.audio !== 'audio/'+id+'/'+topic.id+'.mp3') throw Error('Audio mismatch: '+topic.id);
        if (topic.roi) {
          if (!topic.nameFilmRoi || !topic.roi.every(area => area[3])) throw Error('ROI names: '+topic.id);
        } else {
          const expected = exceptions[topic.id] || beamViews[topic.id] || view;
          if (viewSelect.value !== expected || Boolean(topic.correctionView) !== Boolean(exceptions[topic.id])) {
            throw Error('Unexpected camera: '+topic.id+' '+viewSelect.value);
          }
          if (!topic.filmMarks?.every(([name,x,y]) => name && x>0 && y>0)) throw Error('Film marks: '+topic.id);
          viewSelect.value = 'back';
          viewSelect.dispatchEvent(new Event('change',{bubbles:true}));
          document.getElementById('resetViewBtn').click();
          if (viewSelect.value !== expected) throw Error('Camera reset: '+topic.id);
        }
        const legend = ink.getImageData(0,0,overlay.width,overlay.height).data;
        if (!legend.some((alpha,i) => i%4===3 && alpha>0)) throw Error('Empty overlay: '+topic.id);
        raw.click();
        if (!overlay.hidden) throw Error('Raw film overlay visible: '+topic.id);
        marked.click();
        return topic.id;
      });
    },{id,view,exceptions,beamViews});
    assert.equal(rows.length,chapters);
    await resize(390,844);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await resize(1366,768);
    await click('#runAllBtn');
    await q('#chapterAudio').evaluate(media => {
      if (!media.currentSrc.includes('/audio/')) throw Error('Expected local recording');
    });
  }
}

async function limbPoses({page,go,free,shot}) {
  const views = {
    shoulder_external:'front', shoulder_internal:'front', elbow_ap:'front', elbow_lateral:'outside',
    wrist_pa:'back', wrist_lateral:'outside', wrist_ulnar_deviation:'back', wrist_radial_deviation:'back',
    pelvis_ap:'front', hip_ap:'front', hip_lateral:'side', knee_ap:'front', knee_lateral:'side', ankle_ap:'ankleFilm', ankle_mortise:'mortise',
    ankle_lateral:'side', foot_ap:'front', foot_oblique:'angle',
    forearm_ap:'front', forearm_lateral:'outside', humerus_ap:'front', humerus_lateral:'front',
  };
  for (const [id,view] of Object.entries(views)) {
    await page.goto('about:blank');
    await go(id);
    await shot('pose-' + id);
    await free();
    const count = await page.evaluate(({id,view}) => {
      const exam = XrayApp.exams[id];
      const select = document.querySelector('#topicSelect');
      const viewSelect = document.querySelector('#viewSelect');
      const image = document.querySelector('#filmImg');
      if (image.naturalWidth !== exam.filmWidth || image.naturalHeight !== exam.filmHeight) {
        throw Error('Unexpected original film: ' + id);
      }
      for (const [i,t] of exam.topics.entries()) {
        select.value = String(i);
        select.dispatchEvent(new Event('change',{bubbles:true}));
        if (document.body.dataset.topic !== t.id) throw Error('Chapter navigation: ' + t.id);
        if (t.roi) {
          if (document.querySelector('#detailCanvas').hidden || !t.roi.every(area => area[3])) {
            throw Error('Film comparison lens: ' + t.id);
          }
          continue;
        }
        // Correction chapters use the angle that shows their movement best.
        const expected = {ankle_ap_rotation:'front', ankle_mortise_rotation:'front',
          ankle_mortise_lateral:'outside', ankle_lat_position:'front', foot_oblique_rotation:'front',
          hlat_choose:'front', hlat_frog_flex:'front', hlat_frog_abd:'front',
          hlat_cross_leg:'cross', hlat_cross_beam:'cross', hlat_cross_rot:'cross',
          fal_beam:'angle', hul_beam:'angle'}[t.id] || view;
        if (viewSelect.value !== expected || !document.querySelector('.knee-labels:not([hidden])')) {
          throw Error('3D default: ' + t.id + ' ' + viewSelect.value);
        }
        viewSelect.value = 'back';
        viewSelect.dispatchEvent(new Event('change',{bubbles:true}));
        document.querySelector('#resetViewBtn').click();
        if (viewSelect.value !== expected) throw Error('3D reset: ' + t.id);
      }
      return exam.topics.length;
    },{id,view});
    assert.equal(count,{hip_lateral:18, elbow_lateral:13, wrist_pa:13, wrist_lateral:13}[id] || 12);
  }
}

async function limbVoice({page,go,q,txt,attr}) {
  for (const id of ['pelvis_ap','hip_ap','hip_lateral',...ankles,...feet]) {
    await go(id);
    assert.equal(await txt('#playerAudioBadge'),'離線旁白');
    const marks = await page.evaluate(id => {
      let offset = 0;
      const rows = XrayApp.exams[id].topics.map(t => {
        const meta = XraySubtitles[id][t.id];
        if (meta.voice !== 'zh-TW-HsiaoChenNeural') throw Error(t.id);
        const row = {topic:t.id, audio:meta.audio, duration:meta.duration, cues:meta.cues.map(c => ({
          text:c.text, time:offset + (c.start+c.end)/2,
        }))};
        offset += meta.duration;
        return row;
      });
      return {rows, duration:offset};
    },id);
    assert.equal(marks.rows.length,id === 'hip_lateral' ? 18 : 12);
    const b = await q('#chapterTimeline').boundingBox();
    for (const row of marks.rows) {
      for (const cue of row.cues) {
        await page.mouse.click(b.x + b.width * cue.time / marks.duration,b.y+b.height/2);
        assert.equal(await attr('body','data-topic'),row.topic);
        assert.equal(await attr('#chapterAudio','src'),row.audio);
        assert.equal(await txt('#subtitleText'),cue.text);
      }
      await q('#chapterAudio').evaluate(async (media, duration) => {
        if (media.readyState < 1) await new Promise((resolve,reject) => {
          media.addEventListener('loadedmetadata',resolve,{once:true});
          media.addEventListener('error',reject,{once:true});
        });
        if (Math.abs(media.duration-duration) > .1) throw Error('Duration mismatch: ' + media.currentSrc);
      },row.duration);
    }
  }
}

async function library({page,q,click,attr,wait,resize,shot}) {
  await page.goto(entry);
  assert.equal(await q('a[href^="site_guided/index.html#"]').count(),ids.length+drafts.length);
  assert.equal(await q('.hero nav a').count(),6);
  assert(await q('img').evaluateAll(items=>items.every(im=>im.complete&&im.naturalWidth>0)));
  for(const [w,h] of [[1366,768],[768,1024],[390,844],[320,680]]){
    await resize(w,h);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await shot('landing-'+w);
  }
  await resize(1024,768);
  for (const id of [...drafts,...feet,...ankles,...joints,...ids.filter(i=>!joints.includes(i))]) {
    await click('a[href="site_guided/index.html#'+id+'"]');
    await wait(id);
    assert.equal(page.url(),base+'#'+id);
    if (scripts[id]) assert.equal(await attr('#chapterAudio','src'),'audio/'+id+'/'+scripts[id][0].id+'.mp3');
    await page.goto(entry);
  }
}

// Keep compact contact sheets for the radiographer. Use the real workbench,
// including the active view name, image overlays and unregistered model label.
async function review({page,go,wait,q,click,free,settle}) {
  await go('knee_ap');
  await free();
  if(await q('#autoPlayToggle').getAttribute('aria-pressed')==='true')await click('#autoPlayToggle');
  await click('#themeToggle');
  const contact = await page.context().browser().newPage({viewport:{width:1200,height:1024}});
  await contact.context().setOffline(true);
  await page.bringToFront();
  for (const id of joints.filter(id=>cases.includes('shoulderReview')?id.startsWith('shoulder_'):!cases.includes('elbowReview')||id.startsWith('elbow_'))) {
    await go(id);
    await wait(id);
    const groups=[[],[],[]];
    const count = await page.evaluate(id=>XrayApp.exams[id].topics.length,id);
    for(let i=0;i<count;i++){
      await click('#menuList [data-index="'+i+'"]');
      for(const phase of [0,1,2]) {
        const title = await q('#progress').evaluate((p,v)=>{
          p.value=String(v);
          p.dispatchEvent(new Event('input',{bubbles:true}));
          const lens = document.querySelector('#roiSelect');
          if(v===100 && lens.options.length===2){
            lens.value='1';
            lens.dispatchEvent(new Event('change',{bubbles:true}));
          }
          return document.querySelector('#topicQuestion').textContent;
        },phase*50);
        await settle();
        const snap=await q('#playerViewport').screenshot({type:'png'});
        groups[phase].push('<section><h2>'+String(i+1).padStart(2,'0')+'　'+title+'</h2><img src="data:image/png;base64,'+snap.toString('base64')+'"></section>');
      }
    }
    for(const [phase,blocks] of groups.entries()) {
      const title=(id.startsWith('shoulder_')?(id.endsWith('external')?'肩關節外旋':'肩關節內旋'):(id.startsWith('elbow')?'左肘':'右膝')+(id.endsWith('_ap')?'前後位':'側位'))+'　·　'+['起始','中段','結尾'][phase]+'　/　放射師審閱用　·　示意，未校正';
      await contact.setContent('<meta charset="utf-8"><style>*{box-sizing:border-box}body{background:#071018;color:white;font:14px system-ui;margin:16px}h1{font-size:19px}h2{color:#86e8df;font-size:15px;margin:0 0 8px}main{display:grid;grid-template-columns:1fr 1fr;gap:15px}section{min-width:0}img{width:100%;display:block}</style><h1>'+title+'</h1><main>'+blocks.join('')+'</main>');
      await contact.screenshot({path:path.join(out,id+'-review-'+phase+'.png'),fullPage:true});
    }
    console.log(id,count,'in-app views × 3 positions');
  }
  await contact.close();
}
