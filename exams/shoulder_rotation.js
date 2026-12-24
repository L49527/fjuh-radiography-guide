// Kadi et al., Fig. 1 A and B. Native panels without the intervening gutter.
(function(App){
 const references={
  film:['Kadi 等 · Figure 1 A、B','https://pmc.ncbi.nlm.nih.gov/articles/PMC6251069/#F1'],
  position:['Cleveland University · 肩部內外旋','https://www.cleveland.edu/wp-content/uploads/2021/10/Imaging-of-the-Shoulder.pdf#page=4'],
  neutral:['RadTechOnDuty · 肩部 AP 中立位','https://www.radtechonduty.com/2012/04/ap-projection-neutral-rotation-shoulder.html'],
  technique:['RadTechOnDuty · 肩部 AP 內外旋','http://www.radtechonduty.com/2012/02/ap-shoulder-projection.html'],
  safety:['創傷擺位注意事項','https://x-raylady.com/downloadfile/Imagingtheextremities.pdf#page=102'],
  cc:['圖像 · CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],
  anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
 };
 // Loaded on demand. App.resolveSrc swaps in the offline data URL so the
 // canvas crop also works from file://.
 const source='assets/shoulder_rotation_film.jpg';
 const panels=[{x:0,w:225,title:'外旋 AP'},{x:237,w:212,title:'內旋 AP'}];
 let loading;
 async function decode(){
  const img=new Image(); img.src=App.resolveSrc(source); await img.decode();
  if(img.naturalWidth!==640||img.naturalHeight!==433) throw Error('Shoulder pair dimensions');
  return panels.map(({x,w})=>{
    const c=document.createElement('canvas');c.width=w;c.height=224;
    c.getContext('2d').drawImage(img,x,0,w,224,0,0,w,224);
    return c.toDataURL();
  });
 }
 function register(n,topics){
  const id=n?'shoulder_internal':'shoulder_external',item=App.getItem(id);
  const film=panels[n],other=panels[1-n];
  App.registerExam(id,{
    id,title:item.title,en:item.en,model:'right-shoulder',position:'肩關節 AP',
    overview:n?'上臂內旋，檢查小結節內側側影與大結節重疊。':'上臂外旋，檢查大結節外側側影與小結節重疊。',
    filmTitle:film.title,filmWidth:film.w,filmHeight:224,filmSrc:source,filmAlt:film.title+'，肱骨位於畫面左側，肩胛骨在右側。',
    async prepareFilm(){
      const views=await (loading??=decode().catch(e=>{loading=null;throw e}));
      this.filmSrc=views[n];this.comparison.src=views[1-n];
    },
    comparison:{src:source,width:other.w,height:224,other:other.title,current:film.title,button:n?'對照外旋':'對照內旋',title:'肩關節 AP · 外旋與內旋',note:'圖 A 外旋，圖 B 內旋。比較大小結節投影，勿比較尺寸或推論病程。'},
    rawNote:'Kadi 等 · 圖 1 · CC BY 4.0',
    refFilm:'Kadi 等，Shoulder Anatomy and Normal Variants，圖 1。依原圖說分窗，另加圈示。A、B 是圖號，無側標可核對。期刊圖片僅供辨識投影。',
    refModel:'右肩骨模標示骨名，未配準。只有第 03 章會讓肱骨單獨轉動，示範轉不夠的樣子，角度為示意。實際內外旋看兩張原片，肘部擺位請另行確認。',
    reviewNote:'旋轉依原圖說，示意未校正。第 03、04 章經放射師審訂（2026-12-23），其餘待院內審訂。',references,sourceLinks:['film','cc','anatomy'],allRefKeys:Object.keys(references),
    layers:['骨色','分色','聚焦'],viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
    extraViews:{outside:'外側看',frontOblique:'內側斜看'},
    groups:[{id:'position',label:'安全與擺位'},{id:'alignment',label:'照野與旋轉'},{id:'review',label:'局部與對照'}],
    topics:topics.map((t,i)=>({
      group:i<4?'position':i<8?'alignment':'review',mode:t.badLabel?'criteria':'inspect',layer:75,view:'front',
      label:t.roi?'觀察順序':'示意進度',from:t.roi?.[0][3]||t.marks?.[0][0][0],to:t.roi?.at(-1)[3]||t.marks?.[2][0][0],
      note:'骨模供地標辨識。圈示為搜尋區域，請從原片判斷旋轉。',refs:['position','film',...(i===1?['safety']:i===2?['neutral','safety']:i===3?['technique']:[])],...t
    })),
    drawProjection(ctx){
      const {t,u} = ctx;
      const step=u<.25?0:u<.75?1:2;
      const [name,x,y]=t.marks[step][0];
      App.drawFilmLandmark(ctx,name,x,y,12);
    }
  });
 }
 register(0,[
  {"id": "ser_01", "name": "外旋與投照方向", "en": "AP external rotation", "question": "外旋看哪個地標？", "check": "先看圖左側的肱骨近端。沿肱骨頭外側找到大結節。", "action": "這是外旋正位，圖中的字母是圖號。", "lines": ["先看圖左側的肱骨近端。", "沿肱骨頭外側找到大結節。", "這是外旋正位，圖中的字母是圖號。"], "key": "肱骨頭 → 大結節區 → 大結節區", "left": "肱骨頭 → 大結節區 → 大結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨頭", 69, 93]], [["大結節區", 33, 85]], [["大結節區", 33, 85]]]},
  {"id": "ser_02", "name": "外旋擺位", "en": "Arm position", "question": "何時應避免旋轉？", "check": "先確認病人能安全轉動肩膀。上臂輕輕外旋，手掌朝前。", "action": "疑似骨折或脫臼時，不要強行旋轉。", "lines": ["先確認病人能安全轉動肩膀。", "上臂輕輕外旋，手掌朝前。", "疑似骨折或脫臼時，不要強行旋轉。"], "key": "肱骨幹 → 肱骨頭 → 大結節區", "left": "肱骨幹 → 肱骨頭 → 大結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨幹", 48, 169]], [["肱骨頭", 69, 93]], [["大結節區", 33, 85]]]},
  {"id": "ser_03", "name": "上髁連線與外旋不足", "en": "Epicondyles and under-rotation", "question": "外旋不夠，影像會變怎樣？", "check": "標準：兩上髁連線和偵測板平行，大結節在外側露出。", "action": "兩個結節都疊在肱骨頭上，是外旋不足。能轉動時，從手肘帶動整條手臂再外旋。", "lines": ["從手肘摸兩個上髁，別只看手掌。", "兩上髁連線，要和板子平行。", "兩個結節都疊在頭上，是轉不夠。", "能轉的話，從手肘再往外轉。", "大結節會在外側露出來。"], "key": "大結節區 → 肱骨頭 → 大結節區", "left": "骨模從正面看，只有肱骨在轉。示意，未校正。", "focus": ["humerus", "humerus", "humerus"], "marks": [[["大結節區", 33, 85]], [["肱骨頭", 69, 93]], [["大結節區", 33, 85]]], "from": "外旋不足", "to": "大結節在外側露出", "label": "旋轉修正", "badLabel": "外旋不足", "passLabel": "大結節在外側露出", "view": "front", "motionSec": 1.8, "motionView": "右肩骨模 · 肱骨旋轉", "note": "疑似骨折或脫臼時不要轉。偏差的樣子來自中立位的描述，修正方向由此推得，經放射師審訂（2026-12-23）。"},
  {"id": "ser_04", "name": "喙突與中心線", "en": "Centering", "question": "中心線要對準哪裡？", "check": "先摸到喙突，再往下約 2.5 公分。", "action": "中心線垂直對準這裡，再核對肱骨頭有沒有入片。", "lines": ["先在肩膀前面，摸到喙突。", "往下大約二點五公分。", "中心線對準這裡，再核對肱骨頭。"], "key": "喙突區 → 肱骨頭 → 肱骨頭", "left": "喙突區 → 肱骨頭 → 肱骨頭", "focus": ["scapula", "humerus", "humerus"], "marks": [[["喙突區", 132, 67]], [["肱骨頭", 69, 93]], [["肱骨頭", 69, 93]]], "note": "喙突下約 2.5 公分只有一個來源，院內做法不同時依院內規定。經放射師審訂（2026-12-23）。圈示為搜尋區域。"},
  {"id": "ser_05", "name": "照野與軟組織", "en": "Coverage", "question": "照野涵蓋什麼？", "check": "先看上方的鎖骨外端。再往下追到肱骨近端。", "action": "外側軟組織也要保留，避免截切。", "lines": ["先看上方的鎖骨外端。", "再往下追到肱骨近端。", "外側軟組織也要保留，避免截切。"], "key": "鎖骨外端 → 肱骨幹 → 軟組織", "left": "鎖骨外端 → 肱骨幹 → 軟組織", "focus": ["clavicle", "humerus", "all"], "marks": [[["鎖骨外端", 119, 29]], [["肱骨幹", 48, 169]], [["軟組織", 14, 126]]]},
  {"id": "ser_06", "name": "大結節側影", "en": "Greater tubercle", "question": "哪個結節呈外側側影？", "check": "沿肱骨幹外緣向上看。外旋時，大結節在外側形成側影。", "action": "再和肱骨頭圓弧分開辨認。", "lines": ["沿肱骨幹外緣向上看。", "外旋時，大結節在外側形成側影。", "再和肱骨頭圓弧分開辨認。"], "key": "肱骨幹 → 大結節區 → 肱骨頭", "left": "肱骨幹 → 大結節區 → 肱骨頭", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨幹", 48, 169]], [["大結節區", 33, 85]], [["肱骨頭", 69, 93]]]},
  {"id": "ser_07", "name": "小結節重疊", "en": "Lesser tubercle", "question": "小結節為何不明顯？", "check": "先找到肱骨頭內側的輪廓。外旋時，小結節多與肱骨頭重疊。", "action": "回看外側的大結節，交叉確認旋轉。", "lines": ["先找到肱骨頭內側的輪廓。", "外旋時，小結節多與肱骨頭重疊。", "回看外側的大結節，交叉確認旋轉。"], "key": "小結節區 → 肱骨頭 → 大結節區", "left": "小結節區 → 肱骨頭 → 大結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["小結節區", 82, 102]], [["肱骨頭", 69, 93]], [["大結節區", 33, 85]]]},
  {"id": "ser_08", "name": "肩峰下間隙", "en": "Subacromial space", "question": "如何辨識肩峰下間隙？", "check": "先沿肩峰下緣移動。再看肱骨頭上緣。", "action": "兩者之間是肩峰下間隙，投影會影響外觀。", "lines": ["先沿肩峰下緣移動。", "再看肱骨頭上緣。", "兩者之間是肩峰下間隙，投影會影響外觀。"], "key": "肩峰 → 肱骨頭 → 肩峰下", "left": "肩峰 → 肱骨頭 → 肩峰下", "focus": ["scapula", "humerus", "all"], "marks": [[["肩峰", 78, 33]], [["肱骨頭", 69, 93]], [["肩峰下", 76, 48]]]},
  {"id": "ser_09", "name": "關節盂與肱骨頭", "en": "Glenoid", "question": "關節間隙能代表旋轉嗎？", "check": "先找肱骨頭的關節面。再看肩胛骨的關節盂。", "action": "判斷上臂旋轉時，不能只靠盂肱間隙。", "lines": ["先找肱骨頭的關節面。", "再看肩胛骨的關節盂。", "判斷上臂旋轉時，不能只靠盂肱間隙。"], "key": "肱骨頭 → 關節盂 → 大結節區", "left": "肱骨頭 → 關節盂 → 大結節區", "roi": [[69, 93, 86, "肱骨頭"], [114, 96, 86, "關節盂"], [33, 85, 64, "大結節區"]]},
  {"id": "ser_10", "name": "外科頸與皮質", "en": "Surgical neck", "question": "如何追蹤外科頸？", "check": "從大結節往下追蹤。檢查外科頸兩側的皮質。", "action": "沿著肱骨幹確認骨緣連續性。", "lines": ["從大結節往下追蹤。", "檢查外科頸兩側的皮質。", "沿著肱骨幹確認骨緣連續性。"], "key": "大結節區 → 外科頸 → 肱骨幹", "left": "大結節區 → 外科頸 → 肱骨幹", "roi": [[33, 85, 64, "大結節區"], [55, 136, 86, "外科頸"], [48, 169, 86, "肱骨幹"]]},
  {"id": "ser_11", "name": "移動與清晰度", "en": "Motion", "question": "哪些骨緣容易模糊？", "check": "觀察移動時大結節邊緣的模糊。再看肩峰的輪廓。", "action": "恢復原圖，注意期刊圖本身的解析度。", "lines": ["觀察移動時大結節邊緣的模糊。", "再看肩峰的輪廓。", "恢復原圖，注意期刊圖本身的解析度。"], "key": "大結節區 → 肩峰 → 肱骨頭", "left": "大結節區 → 肩峰 → 肱骨頭", "roi": [[33, 85, 64, "大結節區"], [78, 33, 64, "肩峰"], [69, 93, 86, "肱骨頭"]], "filter": "motion", "badLabel": "移動模糊示意", "passLabel": "恢復原片", "label": "穩定程度"},
  {"id": "ser_12", "name": "內外旋對照", "en": "Compare rotations", "question": "換成內旋有何改變？", "check": "比較兩片肱骨頭的形狀。外旋時，大結節在外側較明顯。", "action": "切到內旋片，找出內側的小結節。", "lines": ["比較兩片肱骨頭的形狀。", "外旋時，大結節在外側較明顯。", "切到內旋片，找出內側的小結節。"], "key": "肱骨頭 → 大結節區 → 小結節區", "left": "內旋局部", "roi": [[69, 93, 86, "肱骨頭"], [33, 85, 64, "大結節區"], [82, 102, 86, "小結節區"]], "pairRoi": [[67, 94, 86], [44, 97, 86], [94, 106, 86]]}
 ]);
 register(1,[
  {"id": "sir_01", "name": "內旋與投照方向", "en": "AP internal rotation", "question": "內旋看哪個地標？", "check": "先看中央偏左的肱骨頭。沿著內側輪廓找小結節。", "action": "這是內旋正位，字母代表圖號。", "lines": ["先看中央偏左的肱骨頭。", "沿著內側輪廓找小結節。", "這是內旋正位，字母代表圖號。"], "key": "肱骨頭 → 小結節區 → 小結節區", "left": "肱骨頭 → 小結節區 → 小結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨頭", 67, 94]], [["小結節區", 94, 106]], [["小結節區", 94, 106]]]},
  {"id": "sir_02", "name": "內旋擺位", "en": "Arm position", "question": "如何安全地內旋？", "check": "確認肩膀活動不會加重疼痛。上臂輕輕內旋，手背靠近髖部。", "action": "疑似骨折或脫臼時，不要勉強轉動。", "lines": ["確認肩膀活動不會加重疼痛。", "上臂輕輕內旋，手背靠近髖部。", "疑似骨折或脫臼時，不要勉強轉動。"], "key": "肱骨幹 → 肱骨頭 → 小結節區", "left": "肱骨幹 → 肱骨頭 → 小結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨幹", 42, 170]], [["肱骨頭", 67, 94]], [["小結節區", 94, 106]]]},
  {"id": "sir_03", "name": "上髁連線與內旋不足", "en": "Epicondyles and under-rotation", "question": "內旋不夠，影像會變怎樣？", "check": "標準：兩上髁連線和偵測板垂直，小結節在內側露出。", "action": "兩個結節都疊在肱骨頭上，是內旋不足。能轉動時，從手肘帶動整條手臂再內旋。", "lines": ["從手肘摸兩個上髁，別只看手背。", "兩上髁連線，要和板子垂直。", "兩個結節都疊在頭上，是轉不夠。", "能轉的話，從手肘再往內轉。", "小結節會在內側露出來。"], "key": "小結節區 → 肱骨頭 → 小結節區", "left": "骨模從正面看，只有肱骨在轉。示意，未校正。", "focus": ["humerus", "humerus", "humerus"], "marks": [[["小結節區", 94, 106]], [["肱骨頭", 67, 94]], [["小結節區", 94, 106]]], "from": "內旋不足", "to": "小結節在內側露出", "label": "旋轉修正", "badLabel": "內旋不足", "passLabel": "小結節在內側露出", "view": "front", "motionSec": 1.8, "motionView": "右肩骨模 · 肱骨旋轉", "note": "疑似骨折或脫臼時不要轉。偏差的樣子來自中立位的描述，修正方向由此推得，經放射師審訂（2026-12-23）。"},
  {"id": "sir_04", "name": "喙突與中心線", "en": "Centering", "question": "中心線要對準哪裡？", "check": "先摸到喙突，再往下約 2.5 公分。", "action": "中心線垂直對準這裡，再核對肱骨頭有沒有入片。", "lines": ["先在肩膀前面，摸到喙突。", "往下大約二點五公分。", "中心線對準這裡，再核對肱骨頭。"], "key": "喙突區 → 肱骨頭 → 肱骨頭", "left": "喙突區 → 肱骨頭 → 肱骨頭", "focus": ["scapula", "humerus", "humerus"], "marks": [[["喙突區", 133, 68]], [["肱骨頭", 67, 94]], [["肱骨頭", 67, 94]]], "note": "喙突下約 2.5 公分只有一個來源，院內做法不同時依院內規定。經放射師審訂（2026-12-23）。圈示為搜尋區域。"},
  {"id": "sir_05", "name": "照野與邊界", "en": "Coverage", "question": "哪些邊界不能切掉？", "check": "沿鎖骨外端看到肩峰。再往下檢查肱骨近端。", "action": "確認肩膀外側的軟組織沒有被截掉。", "lines": ["沿鎖骨外端看到肩峰。", "再往下檢查肱骨近端。", "確認肩膀外側的軟組織沒有被截掉。"], "key": "鎖骨外端 → 肱骨幹 → 軟組織", "left": "鎖骨外端 → 肱骨幹 → 軟組織", "focus": ["clavicle", "humerus", "all"], "marks": [[["鎖骨外端", 120, 30]], [["肱骨幹", 42, 170]], [["軟組織", 15, 130]]]},
  {"id": "sir_06", "name": "小結節側影", "en": "Lesser tubercle", "question": "小結節出現在哪一側？", "check": "從肱骨頭往內側移動。內旋時，小結節在內側形成側影。", "action": "再沿著內側皮質往下確認位置。", "lines": ["從肱骨頭往內側移動。", "內旋時，小結節在內側形成側影。", "再沿著內側皮質往下確認位置。"], "key": "肱骨頭 → 小結節區 → 外科頸", "left": "肱骨頭 → 小結節區 → 外科頸", "focus": ["humerus", "humerus", "humerus"], "marks": [[["肱骨頭", 67, 94]], [["小結節區", 94, 106]], [["外科頸", 55, 134]]]},
  {"id": "sir_07", "name": "大結節重疊", "en": "Greater tubercle", "question": "大結節為何不突出？", "check": "先看肱骨頭的外緣。內旋時，大結節和肱骨頭重疊。", "action": "再到內側找小結節，確認旋轉方向。", "lines": ["先看肱骨頭的外緣。", "內旋時，大結節和肱骨頭重疊。", "再到內側找小結節，確認旋轉方向。"], "key": "大結節區 → 肱骨頭 → 小結節區", "left": "大結節區 → 肱骨頭 → 小結節區", "focus": ["humerus", "humerus", "humerus"], "marks": [[["大結節區", 44, 97]], [["肱骨頭", 67, 94]], [["小結節區", 94, 106]]]},
  {"id": "sir_08", "name": "肱骨頭外觀", "en": "Humeral head", "question": "只看肱骨頭就夠嗎？", "check": "先看肱骨頭上方的弧線。內旋時，肱骨頭外觀較圓。", "action": "還要檢查結節位置，不能只憑圓形判斷。", "lines": ["先看肱骨頭上方的弧線。", "內旋時，肱骨頭外觀較圓。", "還要檢查結節位置，不能只憑圓形判斷。"], "key": "肩峰下 → 肱骨頭 → 小結節區", "left": "肩峰下 → 肱骨頭 → 小結節區", "focus": ["all", "humerus", "humerus"], "marks": [[["肩峰下", 78, 46]], [["肱骨頭", 67, 94]], [["小結節區", 94, 106]]]},
  {"id": "sir_09", "name": "肩峰與肱骨頭", "en": "Acromion", "question": "肩峰下方如何檢查？", "check": "先放大肩峰的下緣。再看肱骨頭的上緣。", "action": "這個間隙也受投照角度影響。", "lines": ["先放大肩峰的下緣。", "再看肱骨頭的上緣。", "這個間隙也受投照角度影響。"], "key": "肩峰 → 肱骨頭 → 肩峰下", "left": "肩峰 → 肱骨頭 → 肩峰下", "roi": [[83, 31, 60, "肩峰"], [67, 94, 86, "肱骨頭"], [78, 46, 86, "肩峰下"]]},
  {"id": "sir_10", "name": "關節盂與外科頸", "en": "Joint margins", "question": "如何追蹤內側皮質？", "check": "沿關節盂找到肱骨頭。移向肱骨頭下方的外科頸。", "action": "再追蹤肱骨幹兩側的骨皮質。", "lines": ["沿關節盂找到肱骨頭。", "移向肱骨頭下方的外科頸。", "再追蹤肱骨幹兩側的骨皮質。"], "key": "關節盂 → 外科頸 → 肱骨幹", "left": "關節盂 → 外科頸 → 肱骨幹", "roi": [[111, 96, 86, "關節盂"], [55, 134, 86, "外科頸"], [42, 170, 82, "肱骨幹"]]},
  {"id": "sir_11", "name": "移動與銳利度", "en": "Sharpness", "question": "怎麼檢查移動？", "check": "先看模糊時的小結節區。再檢查肱骨幹皮質。", "action": "恢復原圖，分辨影像解析度的限制。", "lines": ["先看模糊時的小結節區。", "再檢查肱骨幹皮質。", "恢復原圖，分辨影像解析度的限制。"], "key": "小結節區 → 肱骨幹 → 肱骨頭", "left": "小結節區 → 肱骨幹 → 肱骨頭", "roi": [[94, 106, 86, "小結節區"], [42, 170, 82, "肱骨幹"], [67, 94, 86, "肱骨頭"]], "filter": "motion", "badLabel": "移動模糊示意", "passLabel": "恢復原片", "label": "穩定程度"},
  {"id": "sir_12", "name": "外旋對照", "en": "Compare rotations", "question": "兩個結節如何互相驗證？", "check": "先比較兩張片的肱骨頭。內旋時，看內側的小結節。", "action": "回到外旋片，觀察大結節的外側輪廓。", "lines": ["先比較兩張片的肱骨頭。", "內旋時，看內側的小結節。", "回到外旋片，觀察大結節的外側輪廓。"], "key": "肱骨頭 → 小結節區 → 大結節區", "left": "外旋局部", "roi": [[67, 94, 86, "肱骨頭"], [94, 106, 86, "小結節區"], [44, 97, 86, "大結節區"]], "pairRoi": [[69, 93, 86], [82, 102, 86], [33, 85, 64]]}
 ]);
})(window.XrayApp);
