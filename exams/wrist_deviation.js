// Two full panels of one CC0 composite. Decode once, preserve native pixels.
(function(App){
 const references={
  dynamic:['Bhat 等 · Dynamic PA views','https://pmc.ncbi.nlm.nih.gov/articles/PMC3193630/'],
  carpus:['腕骨與不穩定性 · Imaging modalities','https://pmc.ncbi.nlm.nih.gov/articles/PMC10381215/'],
  ulnar:['RadTechOnDuty · 舟狀骨 PA 尺偏','https://www.radtechonduty.com/2011/12/pa-scaphoid-hand-elevated-and-ulnar.html'],
  radial:['RadTechOnDuty · 腕部 PA 橈偏','https://www.radtechonduty.com/2011/12/pa-projection-radial-deviation-wrist.html'],
  film:['Mikael Häggström · 右腕動態舟月不穩','https://commons.wikimedia.org/wiki/File:X-ray_of_dynamic_scapholunate_instability.jpg'],
  cc0:['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
  anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
 };
 // Loaded on demand. App.resolveSrc swaps in the offline data URL so the
 // canvas crop also works from file://.
 const source='assets/wrist_deviation_film.jpg';
 const panels=[{x:0,w:429,title:'右腕尺偏'},{x:434,w:413,title:'右腕橈偏'}];
 let loading;
 async function decode(){
  const img=new Image(); img.src=App.resolveSrc(source); await img.decode();
  if(img.naturalWidth!==847||img.naturalHeight!==690) throw Error('Wrist pair dimensions');
  return panels.map(({x,w})=>{
    const c=document.createElement('canvas');c.width=w;c.height=690;
    c.getContext('2d').drawImage(img,x,0,w,690,0,0,w,690);
    return c.toDataURL();
  });
 }
 function register(n,topics){
  const id=n?'wrist_radial_deviation':'wrist_ulnar_deviation',item=App.getItem(id);
  const film=panels[n],other=panels[1-n];
  App.registerExam(id,{
    id,title:item.title,en:item.en,model:'right-wrist',position:'成人右腕',
    overview:(n?'手向拇指側移動，觀察舟狀骨短縮。':'手向小指側移動，觀察舟狀骨長軸。')+'本例有動態舟月不穩，供兩方向比較。',
    filmTitle:film.title,filmWidth:film.w,filmHeight:690,filmSrc:source,filmAlt:film.title+'，動態舟月不穩案例，橈側在畫面左方。',
    async prepareFilm(){
      const views=await (loading??=decode().catch(e=>{loading=null;throw e}));
      this.filmSrc=views[n];this.comparison.src=views[1-n];
    },
    comparison:{src:source,width:other.w,height:690,other:other.title,current:film.title,button:n?'同例尺偏':'同例橈偏',title:'同一右腕 · 尺偏與橈偏',note:'本例有動態舟月不穩，尺偏時舟月間隙較寬。影像未校正，不從螢幕量測距離。'},
    rawNote:'Mikael Häggström · CC0 · 原圖分窗',
    refFilm:'同一右腕，原圖左窗為尺偏，右窗為橈偏。依作者說明確認側別與動態舟月不穩。局部影像未提供完整照野或射束角度。',
    refModel:'右腕骨模固定於原始姿勢，供辨認骨名與方向。實際偏移請看原片與同例對照。',
    reviewNote:'動態舟月不穩個案 · 示意未校正。'+(n?'第 02 章':'第 02、04 章')+'經放射師審訂（2026-12-23），其餘'+'待院內審訂。',references,sourceLinks:['film','cc0','anatomy'],allRefKeys:Object.keys(references),
    layers:['骨色','分色','聚焦'],viewLabels:{front:'掌面',back:'手背',angle:'橈側斜看',side:'尺側看',high:'斜上方'},
    extraViews:{outside:'橈側看',frontOblique:'尺側斜看'},
    groups:[{id:'position',label:'偏移方向與定位'},{id:'alignment',label:'照野與腕骨'},{id:'review',label:'細節與動態對照'}],
    topics:topics.map((t,i)=>({
      group:i<4?'position':i<8?'alignment':'review',mode:t.badLabel?'criteria':'inspect',layer:75,view:'back',
      label:t.roi?'觀察順序':'示意進度',from:t.roi?.[0][3]||t.marks?.[0][0][0],to:t.roi?.at(-1)[3]||t.marks?.[2][0][0],
      note:'右腕動態舟月不穩案例。骨模只示方向與骨名，實際偏移看原片。',refs:['dynamic','carpus',...(i===1||i===3?[n?'radial':'ulnar']:[]),'film'],...t
    })),
    drawProjection(ctx){
      const {t,u,amber,mint,stroke} = ctx;
      const step=u<.25?0:u<.75?1:2;
      const [name,x,y]=t.marks[step][0];
      if(t.id.endsWith('_02')){
        stroke('M155 640 L155 270',mint,3,[9,7]);
        if(step)stroke(n?'M155 270 L45 83':'M155 270 L370 125',amber,4,[9,7]);
      }
      App.drawFilmLandmark(ctx,name,x,y,29);
    }
  });
 }
 register(0,[
  {"id": "wud_01", "name": "右腕與尺側", "en": "Right wrist", "question": "如何核對右腕？", "check": "先找畫面左側較寬的橈骨。右邊是尺骨，小指也在這一側。", "action": "核對來源和側別，這是右腕。", "key": "橈骨 → 尺骨 → 尺骨", "left": "橈骨 → 尺骨 → 尺骨", "focus": ["radius", "ulna", "ulna"], "marks": [[["橈骨", 152, 475]], [["尺骨", 328, 493]], [["尺骨", 328, 493]]]},
  {"id": "wud_02", "name": "尺偏方向", "en": "Ulnar deviation", "question": "尺偏不夠，影像會變怎樣？", "check": "以前臂長軸為準，手往小指側移動。偏得不夠時，舟狀骨仍然縮短，和鄰骨重疊。", "action": "外傷先看一般腕部片。能忍受時，再往小指側多偏一點。", "key": "第三掌骨 → 舟狀骨 → 第三掌骨", "left": "骨模停在中立位，只供辨認骨名。偏移看原片。", "focus": ["third metacarpal bone", "scaphoid", "third metacarpal bone"], "marks": [[["第三掌骨", 312, 150]], [["舟狀骨", 96, 274]], [["第三掌骨", 312, 150]]], "note": "偏移時腕骨會各自移動，現有骨模做不到，所以用同例兩張原片對照。尺偏不足的樣子由標準推得，經放射師審訂（2026-12-23）。"},
  {"id": "wud_03", "name": "前臂與手掌", "en": "Palm contact", "question": "如何減少旋轉？", "check": "讓前臂平放，手掌朝下。偏移時保持掌面貼板。", "action": "注意不要把整個前臂一起轉動。", "key": "前臂 → 第三掌骨 → 橈骨", "left": "前臂 → 第三掌骨 → 橈骨", "focus": ["all", "third metacarpal bone", "radius"], "marks": [[["前臂", 155, 583]], [["第三掌骨", 312, 150]], [["橈骨", 152, 475]]]},
  {"id": "wud_04", "name": "腕中定位", "en": "Midcarpal region", "question": "偏移後如何定位？", "check": "從第三掌骨基底往下找。沿頭狀骨找到腕中區。", "action": "偏移後要重新確認照野中心。", "key": "第三掌骨 → 頭狀骨 → 頭狀骨", "left": "第三掌骨 → 頭狀骨 → 頭狀骨", "focus": ["third metacarpal bone", "capitate", "capitate"], "marks": [[["第三掌骨", 312, 150]], [["頭狀骨", 214, 238]], [["頭狀骨", 214, 238]]], "note": "本課對準腕中區。部分來源把中心放在舟狀骨，橈骨莖突往遠端、內側約 2 公分。中心點經放射師決定（2026-12-23）。"},
  {"id": "wud_05", "name": "照野邊界", "en": "Coverage", "question": "能否確認完整照野？", "check": "先看遠端橈骨和尺骨。向上檢查兩排腕骨。", "action": "這是局部圖，掌骨範圍要回原始檢查確認。", "key": "橈骨 → 鉤骨 → 第三掌骨", "left": "橈骨 → 鉤骨 → 第三掌骨", "focus": ["radius", "hamate", "third metacarpal bone"], "marks": [[["橈骨", 152, 475]], [["鉤骨", 348, 215]], [["第三掌骨", 312, 150]]]},
  {"id": "wud_06", "name": "舟狀骨長軸", "en": "Scaphoid length", "question": "舟狀骨長度如何改變？", "check": "先沿橈骨莖突往上找。尺偏時舟狀骨通常顯得較長。", "action": "從近端追到遠端，檢查輪廓。", "key": "橈骨莖突 → 舟狀骨 → 遠端", "left": "橈骨莖突 → 舟狀骨 → 遠端", "focus": ["radius", "scaphoid", "scaphoid"], "marks": [[["橈骨莖突", 55, 380]], [["舟狀骨", 96, 274]], [["遠端", 91, 211]]]},
  {"id": "wud_07", "name": "舟狀骨腰部", "en": "Scaphoid waist", "question": "如何追蹤腰部？", "check": "從舟狀骨近端開始。沿著中段較窄的腰部移動。", "action": "再看遠端，留意骨緣是否清晰。", "key": "近端 → 舟狀骨 → 遠端", "left": "近端 → 舟狀骨 → 遠端", "focus": ["scaphoid", "scaphoid", "scaphoid"], "marks": [[["近端", 116, 349]], [["舟狀骨", 96, 274]], [["遠端", 91, 211]]]},
  {"id": "wud_08", "name": "月狀骨定位", "en": "Lunate", "question": "月狀骨位於哪裡？", "check": "先找橈骨遠端關節面。往上辨認月狀骨。", "action": "再看它和頭狀骨的相對位置。", "key": "橈骨 → 月狀骨 → 頭狀骨", "left": "橈骨 → 月狀骨 → 頭狀骨", "focus": ["radius", "lunate", "capitate"], "marks": [[["橈骨", 152, 475]], [["月狀骨", 203, 384]], [["頭狀骨", 214, 238]]]},
  {"id": "wud_09", "name": "舟月間隙", "en": "Scapholunate interval", "question": "這一例的間隙有何變化？", "check": "放大舟狀骨近端。再找到相鄰的月狀骨。", "action": "這個案例在尺偏時，兩骨間隙較寬。", "key": "近端 → 月狀骨 → 舟月間隙", "left": "近端 → 月狀骨 → 舟月間隙", "roi": [[116, 349, 182, "近端"], [203, 384, 182, "月狀骨"], [148, 363, 182, "舟月間隙"]]},
  {"id": "wud_10", "name": "尺側腕骨", "en": "Ulnar carpus", "question": "如何辨認尺側腕骨？", "check": "先找尺骨莖突。再往上看三角骨區。", "action": "辨認相鄰鉤骨，留意骨頭重疊。", "key": "尺骨莖突 → 三角骨區 → 鉤骨", "left": "尺骨莖突 → 三角骨區 → 鉤骨", "roi": [[373, 427, 108, "尺骨莖突"], [317, 363, 182, "三角骨區"], [348, 215, 162, "鉤骨"]]},
  {"id": "wud_11", "name": "移動與銳利度", "en": "Sharpness", "question": "骨皮質是否清楚？", "check": "移動會使舟狀骨的輪廓模糊。再檢查橈骨遠端皮質。", "action": "回到原片，核對月狀骨邊緣。", "key": "舟狀骨 → 橈骨 → 月狀骨", "left": "舟狀骨 → 橈骨 → 月狀骨", "roi": [[96, 274, 182, "舟狀骨"], [152, 475, 182, "橈骨"], [203, 384, 182, "月狀骨"]], "filter": "motion", "badLabel": "移動模糊示意", "passLabel": "恢復原片", "label": "穩定程度"},
  {"id": "wud_12", "name": "同例橈偏對照", "en": "Paired radial view", "question": "與橈偏片有何差異？", "check": "兩張片先對照舟狀骨的長短。接著找到月狀骨。", "action": "本例尺偏時舟月間隙較寬，不能當成正常標準。", "key": "舟狀骨 → 月狀骨 → 舟月間隙", "left": "同例橈偏局部", "roi": [[96, 274, 182, "舟狀骨"], [203, 384, 182, "月狀骨"], [148, 363, 182, "舟月間隙"]], "pairRoi": [[105, 369, 182], [227, 384, 182], [166, 368, 182]]}
 ]);
 register(1,[
  {"id": "wrd_01", "name": "右腕與橈側", "en": "Radial side", "question": "如何辨認橈側？", "check": "先辨認前臂遠端的兩根骨頭。較寬的是橈骨，靠近拇指。", "action": "這張右腕片的橈側在畫面左方。", "key": "尺骨 → 橈骨 → 橈骨莖突", "left": "尺骨 → 橈骨 → 橈骨莖突", "focus": ["ulna", "radius", "radius"], "marks": [[["尺骨", 317, 492]], [["橈骨", 147, 484]], [["橈骨莖突", 31, 392]]]},
  {"id": "wrd_02", "name": "橈偏方向", "en": "Radial deviation", "question": "橈偏不夠，影像會變怎樣？", "check": "以前臂長軸為準，手往拇指側移動。偏得不夠時，掌骨夾角小，尺側間隙沒打開。", "action": "外傷先看一般腕部片。能忍受時，再往拇指側多偏一點。", "key": "第三掌骨 → 尺骨莖突 → 第三掌骨", "left": "骨模停在中立位，只供辨認骨名。偏移看原片。", "focus": ["third metacarpal bone", "ulna", "third metacarpal bone"], "marks": [[["第三掌骨", 97, 156]], [["尺骨莖突", 357, 418]], [["第三掌骨", 97, 156]]], "note": "偏移時腕骨會各自移動，現有骨模做不到，所以用同例兩張原片對照。這個標準只有一個來源，經放射師審訂（2026-12-23）。"},
  {"id": "wrd_03", "name": "避免旋轉", "en": "Rotation", "question": "如何避免手掌翻起？", "check": "先讓前臂和手掌貼板。向橈側移動時，不要抬起小指側。", "action": "疼痛或活動受限時，不要強迫偏移。", "key": "前臂 → 尺骨 → 鉤骨", "left": "前臂 → 尺骨 → 鉤骨", "focus": ["all", "ulna", "hamate"], "marks": [[["前臂", 155, 582]], [["尺骨", 317, 492]], [["鉤骨", 226, 215]]]},
  {"id": "wrd_04", "name": "腕中區與中心", "en": "Centering", "question": "如何確認腕中區？", "check": "從橈骨遠端向上看。找到月狀骨，再找到頭狀骨。", "action": "橈偏後重新核對腕中區的位置。", "key": "橈骨 → 月狀骨 → 頭狀骨", "left": "橈骨 → 月狀骨 → 頭狀骨", "focus": ["radius", "lunate", "capitate"], "marks": [[["橈骨", 147, 484]], [["月狀骨", 227, 384]], [["頭狀骨", 161, 275]]]},
  {"id": "wrd_05", "name": "照野與截切", "en": "Field edges", "question": "這張圖有哪些限制？", "check": "先確認橈骨和尺骨遠端。接著看靠近畫面左邊的腕骨。", "action": "這張局部圖無法評估完整照野。", "key": "橈骨 → 橈骨莖突 → 第三掌骨", "left": "橈骨 → 橈骨莖突 → 第三掌骨", "focus": ["radius", "radius", "third metacarpal bone"], "marks": [[["橈骨", 147, 484]], [["橈骨莖突", 31, 392]], [["第三掌骨", 97, 156]]]},
  {"id": "wrd_06", "name": "舟狀骨短縮", "en": "Foreshortening", "question": "舟狀骨為何顯短？", "check": "從橈骨莖突找到舟狀骨。橈偏時舟狀骨會向掌側屈曲。", "action": "因此在正位影像上看起來比較短。", "key": "橈骨莖突 → 舟狀骨 → 近端", "left": "橈骨莖突 → 舟狀骨 → 近端", "focus": ["radius", "scaphoid", "scaphoid"], "marks": [[["橈骨莖突", 31, 392]], [["舟狀骨", 105, 369]], [["近端", 141, 388]]]},
  {"id": "wrd_07", "name": "舟狀骨遠端", "en": "Distal pole", "question": "遠端可能呈現什麼外觀？", "check": "沿舟狀骨從近端往遠端看。橈偏時遠端可能呈現環狀輪廓。", "action": "先核對手腕姿勢，再判讀這個外觀。", "key": "近端 → 舟狀骨 → 遠端", "left": "近端 → 舟狀骨 → 遠端", "focus": ["scaphoid", "scaphoid", "scaphoid"], "marks": [[["近端", 141, 388]], [["舟狀骨", 105, 369]], [["遠端", 78, 344]]]},
  {"id": "wrd_08", "name": "近排腕骨", "en": "Proximal row", "question": "如何找到近排腕骨？", "check": "從舟狀骨開始。往尺側找到月狀骨。", "action": "再看三角骨區，注意投影重疊。", "key": "舟狀骨 → 月狀骨 → 三角骨區", "left": "舟狀骨 → 月狀骨 → 三角骨區", "focus": ["scaphoid", "lunate", "triquetral"], "marks": [[["舟狀骨", 105, 369]], [["月狀骨", 227, 384]], [["三角骨區", 302, 320]]]},
  {"id": "wrd_09", "name": "尺側空間", "en": "Ulnocarpal region", "question": "尺側空間有何變化？", "check": "先找到尺骨頭。移到尺骨莖突和三角骨之間。", "action": "看尺側空間隨偏移方向如何改變。", "key": "尺骨 → 尺骨莖突 → 三角骨區", "left": "尺骨 → 尺骨莖突 → 三角骨區", "roi": [[317, 492, 182, "尺骨"], [357, 418, 108, "尺骨莖突"], [302, 320, 182, "三角骨區"]]},
  {"id": "wrd_10", "name": "舟月間隙", "en": "Scapholunate interval", "question": "哪兩個骨緣形成間隙？", "check": "先辨認月狀骨的橈側緣。再找舟狀骨近端。", "action": "這一例在橈偏時，舟月間隙比尺偏時窄。", "key": "月狀骨 → 近端 → 舟月間隙", "left": "月狀骨 → 近端 → 舟月間隙", "roi": [[227, 384, 182, "月狀骨"], [141, 388, 182, "近端"], [166, 368, 182, "舟月間隙"]]},
  {"id": "wrd_11", "name": "皮質與移動", "en": "Motion", "question": "移動會影響哪些細節？", "check": "看模糊時的尺骨莖突。再看橈骨遠端的皮質。", "action": "回到原片，確認腕骨邊界是否清楚。", "key": "尺骨莖突 → 橈骨 → 月狀骨", "left": "尺骨莖突 → 橈骨 → 月狀骨", "roi": [[357, 418, 108, "尺骨莖突"], [147, 484, 182, "橈骨"], [227, 384, 182, "月狀骨"]], "filter": "motion", "badLabel": "移動模糊示意", "passLabel": "恢復原片", "label": "穩定程度"},
  {"id": "wrd_12", "name": "同例尺偏對照", "en": "Paired ulnar view", "question": "單張橈偏片足夠嗎？", "check": "先比較兩片的舟狀骨外形。再以月狀骨為定位點。", "action": "本例有動態舟月不穩，不能只憑單張片下結論。", "key": "舟狀骨 → 月狀骨 → 舟月間隙", "left": "同例尺偏局部", "roi": [[105, 369, 182, "舟狀骨"], [227, 384, 182, "月狀骨"], [166, 368, 182, "舟月間隙"]], "pairRoi": [[96, 274, 182], [203, 384, 182], [148, 363, 182]]}
 ]);
})(window.XrayApp);
