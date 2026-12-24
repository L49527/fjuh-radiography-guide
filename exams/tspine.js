(function(App){
  const lessons=[
 [
  [
   "正面片能確認 AP 嗎？",
   "原圖標示為 AP，畫面左邊有 R 側標。射束由身體前方進入，從背側穿出。",
   "以原始投照紀錄確認方向，側標用來辨認病人左右。病例未註明站臥。",
   [
    "先找原片上的右側標記。",
    "前後位的射束從前面進入。",
    "再從背側穿出。"
   ]
  ],
  [
   "仰臥時怎麼對中？",
   "想像病人仰臥，背部靠近接收器。比較兩肩與骨盆到床面的距離。",
   "確認可安全移動後，將身體正中矢狀面對準接收器中線。模型示範仰臥。",
   [
    "仰臥時，先看兩肩。",
    "再看骨盆有沒有歪。",
    "讓肩膀和骨盆一起回正。"
   ]
  ],
  [
   "上端拍到了嗎？",
   "從第一對肋骨往內追到上胸椎，再往上找 C7–T1 交界。",
   "分清影像截斷和肩部遮蔽。若上界不足，先核對接收器上緣與照野，再確認下端仍能涵蓋。",
   [
    "從第一對肋骨往內看。",
    "找到第一胸椎。",
    "再往上確認頸胸交界。"
   ]
  ],
  [
   "下端到哪裡？",
   "從下胸椎往腰椎追，確認 T12–L1 交界。",
   "最下方可見的肋骨只是一項線索，核對節數再判斷涵蓋範圍。",
   [
    "沿著胸椎往下數。",
    "找到第十二胸椎。",
    "再看第一腰椎有沒有入鏡。"
   ]
  ],
  [
   "中心如何選？",
   "常規 AP 可用 T7 高度作為中心參考，沿胸椎中線查看上下範圍。",
   "雙臂下垂時可參考肩胛下角。位置會隨姿勢變化，仍要核對兩端範圍。",
   [
    "先估計第七胸椎的高度。",
    "手臂放下時，可參考肩胛下角。",
    "最後再核對上下界。"
   ]
  ],
  [
   "椎弓根是否對稱？",
   "放大中胸段，在同一椎體兩側找成對的橢圓骨影，逐節比較。",
   "單節不清時先換相鄰節段。若多節持續不對稱，再核對肩帶、骨盆和胸廓有無旋轉。",
   [
    "找同一節的兩側椎弓根。",
    "比較形狀和位置。",
    "再看看相鄰幾節是否一致。"
   ]
  ],
  [
   "棘突靠近中線嗎？",
   "用同節左右椎弓根的中點作參考，找棘突投影。",
   "沿局部椎體中線逐節看。脊柱有彎曲時，畫面中心不等於每一節的中線。",
   [
    "先找兩側椎弓根的中點。",
    "再看棘突靠不靠近中點。",
    ["每一節都要分開看。", "棘突偏左，代表身體往右轉。"]
   ]
  ],
  [
   "旋轉還是原有曲線？",
   "比較上、中、下段的椎弓根與棘突關係是否一致。",
   "原有側彎也可能伴隨椎體旋轉。只看一張片無法可靠決定要把病人轉向哪一側。",
   [
    "看到兩邊不對稱，先別急著轉。",
    "脊椎本身也可能有旋轉。",
    "回頭確認病人的姿勢。"
   ]
  ],
  [
   "怎麼讓肩髖回正？",
   "回到擺位，確認哪一側肩背或骨盆離開接收器。",
   "若確認是姿勢造成，讓抬起的一側回靠，重新核對肩髖與中心。避免強行拉直固定的曲線。",
   [
    "假設一側肩背抬起來了。",
    "讓抬起的那側慢慢回靠。",
    "再檢查骨盆有沒有跟著轉。"
   ]
  ],
  [
   "椎體邊緣看得清嗎？",
   "挑一節可辨識的椎體，沿左右外緣追到上下終板。",
   "原片為 DISH 病例。椎體旁可見骨化，不能作為正常骨緣範本。",
   [
    "沿著椎體兩側往下看。",
    "這張病例有骨化的變化。",
    "別把它當成正常骨緣。"
   ]
  ],
  [
   "有移動模糊嗎？",
   "同時比較椎體骨緣、椎弓根與附近肋骨輪廓。",
   "多處一起模糊才進一步核對移動、曝光及影像解析度。確認有移動時，先改善支撐並練習呼吸口令。",
   [
    "先看椎體邊緣清不清楚。",
    "再比較旁邊的肋骨。",
    ["懷疑移動時，先檢查支撐。", "吐氣後停住，再曝光。"]
   ]
  ],
  [
   "正側位怎麼對照？",
   "比較正面與側位的椎體、棘突及後肋投影。兩片都來自 DISH 病例，未證實同一人。",
   "按投影方向理解前後與左右關係，不能直接比較個人曲度或量測位移。",
   [
    "正面比較左右。",
    "側面觀察前後。",
    "先確認節段，再比較兩張片。"
   ]
  ]
 ],
 [
  [
   "如何辨認側位？",
   "沿胸骨與椎體辨認前後，再找向後延伸的棘突。",
   "原片保留 L 側標，畫面右方為前方。來源未註明站臥，骨模示範側臥。",
   [
    "先找椎體和棘突。",
    "棘突在椎體後方。",
    "再核對原片的側標。"
   ]
  ],
  [
   "側臥時肩髖如何對齊？",
   "想像病人側臥，從頭端核對雙肩與骨盆是否各自上下對齊。",
   "若上側肩或髖往前倒，將該部位帶回與下側對齊的位置，必要時增加支撐。",
   [
    "側臥時，從頭端看過去。",
    "雙肩要上下對齊。",
    "再看骨盆有沒有往前倒。"
   ]
  ],
  [
   "上臂有沒有遮住胸椎？",
   "從上胸段向下看，辨認肱骨與肩帶的投影。",
   "活動許可時將雙臂移向前上方並支撐，避免胸廓跟著向前轉。",
   [
    "先看上臂有沒有擋住胸椎。",
    "能活動時，雙臂往前上方移。",
    "支撐手臂，別讓胸廓跟著轉。"
   ]
  ],
  [
   "兩個交界都能辨認嗎？",
   "依序找頸胸及胸腰交界，再沿椎體向中段追。",
   "本圖無法證實兩端完整。上段有肩帶重疊，下端接近片緣。無法從發表圖推斷拍攝時是否截斷。",
   [
    "先看頸胸交界。",
    "再往下找胸腰交界。",
    "這張片無法確認兩端都拍全。"
   ]
  ],
  [
   "側位中心在哪裡？",
   "常規側位可在 T7 高度以正中冠狀面為定位參考。",
   "先確認胸椎在接收器內的位置，再調整射束與接收器。手臂抬起後，肩胛下角的位置會改變。",
   [
    "先找第七胸椎的高度。",
    "再對準身體的正中冠狀面。",
    "最後確認胸椎的前後位置。"
   ]
  ],
  [
   "後肋重疊嗎？",
   "在椎體後方找左右後肋骨影，連續比較數對。",
   "多對後肋分開時，先查胸廓旋轉。原有胸廓不對稱也會影響重疊程度。",
   [
    "找椎體後方的肋骨。",
    "比較左右後肋有沒有重疊。",
    "多看幾對，再判斷旋轉。"
   ]
  ],
  [
   "椎體後緣有雙影嗎？",
   "放大中段，逐節沿椎體後緣往下追。",
   "若多節出現雙邊，與後肋一起判讀。單憑雙影不能判定哪側肩膀要往前移。",
   [
    "沿著椎體後緣往下看。",
    "好幾節都有雙影嗎？",
    ["再對照後肋的重疊程度。", "淺呼吸能淡化肺紋理。"]
   ]
  ],
  [
   "胸椎後凸怎麼看？",
   "沿椎體後緣由上往下追蹤前後曲線。",
   "保留病人自然曲度。檢查是否因支撐不足或站姿不穩而前傾，避免刻意把後凸拉平。",
   [
    "順著椎體看胸椎的弧度。",
    "胸椎本來就會向後凸。",
    "擺位時保留自然曲度。"
   ]
  ],
  [
   "旋轉如何修正？",
   "實際核對上半身和骨盆，找出向前或向後偏轉的部位。",
   "前轉的部位向後帶，後轉的部位向前帶。重新確認肩髖、手臂與中心位置。",
   [
    "假設上側肩膀往前倒了。",
    "把肩膀慢慢往後帶。",
    "再確認肩膀和骨盆都對齊。"
   ]
  ],
  [
   "上胸段為何不清？",
   "比較肩帶覆蓋區和中胸段的椎體輪廓。",
   "若肩帶遮蔽，先確認手臂位置與支撐。仍無法辨認時，記錄限制並依院內流程評估。",
   [
    "這張片的上胸段看不清楚。",
    "先分辨肩帶遮蔽和影像截斷。",
    ["看不清楚的節段，要記錄下來。", "需要看清楚時，加拍游泳者位。"]
   ]
  ],
  [
   "下胸段能追到腰椎嗎？",
   "穿過橫膈投影，沿下胸椎終板及後緣追向腰椎。",
   "下端接近片緣，無法可靠確認胸腰交界。最後可見的椎體不能直接當作 T12。",
   [
    "沿著椎體追到橫膈附近。",
    "再往下看，已經接近片緣。",
    "別把最後看見的當成第十二胸椎。"
   ]
  ],
  [
   "如何完成兩片核對？",
   "比較正面與側位的椎體、棘突及後肋投影。兩片都來自 DISH 病例，未證實同一人。",
   "按投影方向理解前後與左右關係，不能直接比較個人曲度或量測位移。",
   [
    "兩張都是有骨化的病例影像。",
    "來源沒有確認是同一個人。",
    "只比投影方向，不直接量距離。"
   ]
  ]
 ]
];
  const references={
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 56 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=56'],
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 40 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=40'],
    ap:['IanWhyte · 胸椎 AP，DISH 病例','https://commons.wikimedia.org/wiki/File:Thoracic_spine_AP.png'],
    lat:['IanWhyte · 胸椎側位，DISH 病例','https://commons.wikimedia.org/wiki/File:Thoracic_spine_Lat.png'],
    license:['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
    setup:['Radiography 101 · 胸椎擺位與評估','https://radiography101.org/articles/thoracic-lumbar-spine-positioning'],
    supine:['CE4RT · 胸椎仰臥前後位','https://ce4rt.com/positioning/radiographic-positioning-of-the-thoracic-spine/'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  // Added from Camosun and Dartmouth. Shown beside the chapter, not spoken.
  const signs={
    tspine_ap_03:'標準範圍為 C7 到 L1。',tspine_ap_04:'標準範圍為 C7 到 L1。',
    tspine_ap_05:'T7 約在胸骨頸切跡與劍突的中點。',
    tspine_ap_07:'擺位造成的旋轉：棘突偏向病人左側，代表身體轉向右側。偏向右側則相反。',
    tspine_ap_08:'鎖骨內端離脊椎較遠的一側，就是身體轉向的一側。有側彎時不能只靠這點判斷。',
    tspine_ap_11:'一般在吐氣後停住呼吸再曝光，口令依院規。',
    tspine_lat_04:'標準範圍盡量從最上段胸椎到 L1。',
    tspine_lat_06:'左右後肋相差半吋內可接受。離偵測板較遠的肋骨會放大，看它偏前或偏後就知道轉向。',
    tspine_lat_07:'可用淺呼吸配合較長曝光，淡化肺紋理。是否採用依院規。',
    tspine_lat_10:'需要看 C7–T3 時，另加游泳者位（Swimmer’s）。外傷病人不要勉強抬手。'
  };
  const names=['前後位','側位'], en=['AP','Lateral'], size=[[453,943],[722,929]];
  const src=j=>'assets/tspine_'+(j?'lat':'ap')+'_film.png';
  const labels=[
    '投照方向 仰臥對中 頸胸交界 胸腰交界 中心高度 椎弓根 棘突中線 旋轉辨別 肩背回正 椎體骨緣 清晰度 正側位對照',
    '側位方向 側臥對齊 手臂遮蔽 照野完整性 中心位置 後肋重疊 椎體後緣 胸椎後凸 旋轉修正 上胸段 下胸段 正側位對照'
  ];
  // [move, chapter-specific fault → correction, criterion]. Rolls name the side
  // that has left its place, so each lesson shows both directions once.
  // [move, caption, criterion], plus the opposite fault where one chapter shows both.
  const motion=[
    [['beam'],['rollL','棘突偏左：左側抬高 → 左側回靠','兩側貼平'],['up','照野偏低 → 往頭側移','兩端都在照野內'],['down','照野偏高 → 往足側移','兩端都在照野內'],
     ['center','照野偏左 → 對回中線','T7 在照野中央','center2','照野偏右 → 對回中線'],[],[],['rollR','棘突偏右：右側抬高 → 右側回靠','兩側貼平'],['rollL','棘突偏左：左側抬高 → 左側回靠','兩側貼平'],[],[],['turn']],
    [[],['fwd','上側往前倒 → 往後帶','雙肩上下對齊'],[],['down','照野偏高 → 往足側移','兩端都在照野內','up','照野偏低 → 往頭側移'],['center','照野偏前 → 往背側移','T7 在照野中央','center2','照野偏後 → 往腹側移'],
     ['fwd','放大的後肋偏前 → 上側往後帶','左右後肋接近重疊'],['aft','放大的後肋偏後 → 上側往前帶','後緣接近單線'],[],['fwd','上側往前倒 → 往後帶','雙肩上下對齊'],[],[],['turn']]
  ];
  // Coordinates on IanWhyte's original PNGs. Mark uncertain anatomy as regions.
  const landmarks=[{
    r:['右側標',26,304,134,235,23,24],shoulder:['肩帶區',106,99,94,185,65,30],
    peer:['對側肩帶',350,105,353,194,68,32],neck:['上端待核',210,45,348,140,47,38],
    first:['第一肋區',136,30,92,150,44,25],upper:['上胸段',207,157,344,224,44,66],
    mid:['中胸段',195,425,345,343,54,70],low:['下胸段',178,720,339,648,63,72],
    end:['下端待核',179,872,339,795,70,58],axis:['椎體中線',193,485,337,544,12,97],
    ped:['椎弓根區',190,488,339,404,50,24],sp:['棘突區',187,500,333,598,18,38],
    rim:['椎體側緣',226,568,343,489,13,32],bone:['骨化區',132,522,78,430,20,34],
    rib:['肋骨',318,422,347,340,48,18],plate:['終板區',188,603,331,688,48,14],
    pair:['雙側比較',195,557,334,639,63,28],body:['椎體',184,645,337,560,43,28]
  },{
    tag:['左側標',596,622,557,521,26,26],top:['上端不清',445,134,213,82,74,63],
    shoulder:['肩帶重疊',408,197,181,143,83,67],upper:['上胸段',385,265,154,210,61,65],
    mid:['中胸段',356,462,574,382,65,74],body:['椎體',355,557,581,484,47,33],
    back:['椎體後緣',311,558,131,491,13,35],back2:['後緣走向',309,640,132,727,17,74],
    post:['棘突重疊區',247,600,109,690,28,46],rib:['後肋區',243,428,113,336,37,46],
    rib2:['相鄰後肋',232,518,111,430,32,41],low:['下胸段',349,730,531,791,61,65],
    edge:['下界待核',358,873,130,820,78,42],front:['椎體前緣',406,558,585,456,17,44],
    dome:['橫膈投影',440,704,554,630,62,24],plate:['終板區',349,675,529,747,55,15]
  }];
  const sequence=[
    ['r mid axis','shoulder peer axis','first upper neck','mid low end','mid mid neck+end','ped pair body',
     'ped sp axis','pair upper mid','shoulder peer axis','rim bone plate','plate rib rim','pair axis body'],
    ['body post tag','shoulder rib back','shoulder upper rib','top edge top+edge','mid body front','rib rib2 back',
     'back back2 rib','upper mid low','rib back rib2','upper shoulder top','dome edge edge','body back tag']
  ];
  const regions=[
    [7,7,1,12,7,6,7,8,5,9,10,7],
    [7,7,2,12,7,6,7,6,5,1,12,7]
  ];
  for(const [j,rows] of lessons.entries()){
    const id=j?'tspine_lat':'tspine_ap', posture=j?'左側臥':'仰臥 AP';
    const note='DISH 骨化病例，保留原側標。'+(j?'上下交界無法完整確認。':'')+'原片站臥未註明。模型示意，未校正。';
    const topics=rows.map(([question,check,action,lines],i)=>{
      const [move='',fault,pass,move2,fault2]=motion[j][i],name=labels[j].split(' ')[i];
      const marks=sequence[j][i].split(' ').map(k=>k.split('+').map(n=>landmarks[j][n]));
      return {marks,id:id+'_'+String(i+1).padStart(2,'0'),name,en:'T-Spine '+en[j],question,check,action,lines,note:(signs[id+'_'+String(i+1).padStart(2,'0')]||'')+note,
        group:['setup','bones','review'][Math.floor(i/4)],mode:'inspect',view:move==='beam'?'angle':'front',layer:50,
        posture,roll:j*90,move,fault,pass,move2,fault2,level:regions[j][i],motionSec:move?1.2:undefined,startPhase:i===8||['beam','turn'].includes(move)?1:2,
        from:'觀察',to:'核對',label:'觀察順序',key:name,left:move==='beam'?'斜看射束由前往後':posture+'骨模 · 未配準',refs:Object.keys(references)};
    });
    App.registerExam(id,{id,title:'胸椎'+names[j],en:'T-Spine '+en[j],model:'tspine',position:posture+'示範',
      filmTitle:'胸椎'+names[j]+' · DISH 病例',filmSrc:src(j),filmWidth:size[j][0],filmHeight:size[j][1],
      filmAlt:'胸椎'+names[j]+'病例，原片保留'+(j?'L':'R')+'側標。',overview:note,rawNote:note,
      refFilm:'IanWhyte · Wikimedia Commons · CC BY-SA 4.0。原圖未改。兩片未證實為同一人。',
      refModel:'BodyParts3D © DBCLS · CC BY 4.0。C7 至 L1 及十二對肋骨，不模擬病例骨化。',reviewNote:note+(j?'第 01 章的棘突重疊區':'第 03 章的第一肋區、第 07 章的棘突區')+'位置經放射師審訂（2026-12-23），其餘待審訂。',
      references,sourceLinks:Object.keys(references),layers:['骨色','分色','聚焦'],
      viewLabels:{front:'投照方向',back:'對側',angle:'斜看',side:'床側',high:'頭端'},
      comparison:{src:src(1-j),width:size[1-j][0],height:size[1-j][1],current:names[j],other:names[1-j],button:'對照'+names[1-j],title:'胸椎正側位方向對照',note:'兩張 DISH 病例影像未確認為同一人。僅比較投影，不直接量距離。'},
      groups:[{id:'setup',label:'方向與照野'},{id:'bones',label:'骨性地標'},{id:'review',label:'修正與對照'}],topics,
      drawProjection:App.drawJointProjection
    });
  }
})(window.XrayApp);
