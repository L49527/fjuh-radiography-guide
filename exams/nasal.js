// Nasal bones, lateral, 0°. Film coordinates are pixels of the original file.
(function (App) {
  const commons = 'https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_';
  const references = {
    nasal_lateral:['Nevit Dilmen · 鼻骨側位',commons+'JKM05_nevit.jpg'],
    nasal_fracture:['Nevit Dilmen · 鼻骨骨折側位',commons+'NJR06_nevit.jpg'],
    nasal_license:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    gate:['Clinical Gate · 鼻骨側位','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    r101:['Radiography101 · 鼻骨擺位','https://radiography101.org/articles/nasal-bones-xray-positioning'],
    clark:["Clark's Positioning · 顏面骨與鼻竇",'https://doctorlib.org/medical/clarks-positioning/9.html'],
    uw:['UW Radiology · 顏面與下顎骨折','https://rad.uw.edu/online-musculoskeletal-radiology-book/facial-and-mandibular-fractures'],
    learning:['Learning Radiology · 鼻骨骨折','https://learningradiology.com/notes/generalnotes/nasalbonefx.htm'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    nasal_lateral:{
      text:['片上的字',570,130,570,320,250],
      nasion:['額鼻縫附近',1142,608,880,500,320],
      bone:['鼻骨',1030,708,800,590,320],
      end:['鼻骨下端',918,768,640,700,280],
      spine:['前鼻棘',936,1152,660,1240,280],
      tip:['鼻尖',648,985,420,880,320],
      soft:['鼻部軟組織',800,900,520,1080,360],
      centre:['中心，大概位置',1115,733,800,860,320],
      rimA:['眼眶外側緣',1290,790,1620,930,340],
      rimB:['眼眶外側緣',1340,770,1640,620,340],
      roofA:['眼眶頂',1470,602,1720,470,360],
      roofB:['眼眶頂',1450,664,1740,740,360],
      pin:['金屬影',1890,925,2080,760,420],
      ring:['金屬影',1790,1480,2060,1340,420],
    },
  };
  const faults = {
    nasal_lateral_rotation:['左右前後重疊','臉朝向板 → 轉離板','臉離開板 → 轉向板'],
    nasal_lateral_tilt:['眼眶頂上下重疊','頭頂歪向板 → 扶離板','頭頂歪離板 → 扶向板'],
    nasal_lateral_chin:['IOML 平行板的上下緣','下巴太高 → 收下巴','下巴太低 → 抬下巴'],
  };
  const single = {nasal_lateral_high:['中心太高，前鼻棘切掉','中心在 nasion 下方 1.25 公分']};
  const pairs = {nasal_lateral_review:[[670,320,300],[480,420,320],[290,820,300]]}; // the fracture film

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    nasal_lateral:[
      ['marker','側標與靠板側','Marker and side','position','front',['text','bone','tip'],
        '哪一側靠板？','頭擺真側位，院內是左側貼片。側標標靠板的那一側。','曝光前先核對醫囑和側標。側標不要蓋到鼻骨或軟組織。',
        '這張片只寫 NAZAL，沒有 R 或 L 側標，不能當作側標的範例。骨模也是左側靠板。',['nasal_lateral','r101','gate'],
        ['這張片沒有 R 或 L。','頭擺側位，受檢側貼板。','側標標靠板的那一側。']],
      ['coverage','範圍：額鼻縫到前鼻棘','Coverage','position','side',['nasion','spine','tip'],
        '該看的都入片了嗎？','上面要有額鼻縫，下面要有前鼻棘。前面要有鼻尖的軟組織。','由上往下看，再看鼻尖。照野約 10 公分見方，不要開太大。',
        '這張片的後方照得比 10 公分多。照野太大，散射會變多。這是推得的，來源只寫照野大小。',['gate','r101'],
        ['先看上面的額鼻縫。','再看下面的前鼻棘。','最後看鼻尖的軟組織。']],
      ['center','中心：nasion 下方 1.25 公分','Centring','position','side',['nasion','centre','bone'],
        '射束要對哪裡？','射束垂直於板，中心在 nasion 下方約 1.25 公分。','先摸到鼻根最凹的地方，那裡是 nasion。再往下約 1.25 公分。',
        '中心點在片上看不出來，引線只標大概位置。',['gate','r101'],
        ['先找 nasion，在鼻根。','往下約 1.25 公分。','射束垂直於板。']],
      ['safety','外傷先確認頸椎','Trauma: cervical spine first','position','side',['bone','nasion','soft'],
        '病人是外傷，可以直接轉頭嗎？','先問受傷經過，再看醫囑。頸椎還沒確認安全，就不要轉頭。','停下來問醫師。不要用手指扶病人的下巴。',
        '不扶下巴和頸椎防護，只有 Radiography101 一個來源。',['r101'],
        ['先問受傷經過。','頸椎沒確認，不要轉頭。','停下來，問醫師。']],
      ['rotation','旋轉：前後分開','Rotation','fault','side',['rimA','rimB','bone'],
        '成對的構造有前後分開嗎？','標準是鼻骨呈側影，兩側構造前後重疊。前後分開就是旋轉。','到現場看病人的臉。臉朝向板，就轉離板。臉離開板，就轉向板。轉到正中矢狀面平行於板。',
        '單看片子，不能判斷往哪一邊轉。方向一定要看病人。',['gate','r101']],
      ['tilt','側傾：上下分開','Tilt','fault','side',['roofA','roofB','roofB'],
        '兩側眼眶頂是一條線嗎？','標準是兩側眼眶頂重疊。上下分開就是側傾。','到現場看頭頂。歪向板就扶離板，歪離板就扶向板。扶到兩眼連線垂直於板。',
        '照野小，看不到 C1，所以不能從片子判斷往哪一邊歪。',['r101']],
      ['chin','下巴與 IOML','Chin and infraorbitomeatal line','fault','side',['nasion','bone','spine'],
        '下巴要抬多高？','IOML 是眶下緣到外耳道的連線。它要和板的上下緣平行。','從側面看 IOML。前端太高就收下巴。前端太低就抬下巴。',
        '這是現場的擺位標準。來源沒有寫下巴偏差在片上的樣子，所以不從片子判斷。',['gate','r101']],
      ['high','中心太高：前鼻棘切掉','Centring too high','fault','side',['spine','bone','centre'],
        '前鼻棘有入片嗎？','標準是額鼻縫和前鼻棘都入片。前鼻棘切掉，是中心太高。','頭不要動。把中心往下移，回到 nasion 下方約 1.25 公分。',
        '這張片的前鼻棘有入片。偏差的方向只有 Radiography101 一個來源。',['r101','gate'],
        ['中心太高，前鼻棘會切掉。','頭不要動。','中心往下移，前鼻棘入片。']],
      ['bone','鼻骨與額鼻縫','Nasal bones and nasofrontal suture','anatomy','side',['nasion','bone','end'],
        '鼻骨從哪裡開始？','鼻骨從額鼻縫開始，往前下方延伸，下端很薄。','先找額鼻縫，再沿著骨緣看到下端。',
        '額鼻縫和周圍的骨頭重疊，只標大概位置。側位看到的是兩側鼻骨疊在一起。',['learning','gate'],
        ['先找額鼻縫。','沿著鼻骨往前下方看。','看到下端，骨頭很薄。']],
      ['spine','前鼻棘與軟組織','Anterior nasal spine and soft tissue','anatomy','side',['spine','soft','tip'],
        '骨頭和軟組織都看得到嗎？','前鼻棘是上顎前端的小尖刺。鼻部軟組織和鼻尖也要看得到。','先找前鼻棘，再看鼻子的皮膚緣。鼻骨太黑，軟組織也看不到，就檢查曝光。',
        '曝光依院內設定調整。公開 JPEG 不能判斷曝光指標。',['gate','r101'],
        ['先找前鼻棘。','再看鼻部軟組織。','最後看鼻尖的皮膚緣。']],
      ['line','鼻骨上的細線：先看方向','Lines on the nasal bones','anatomy','side',['bone','end','nasion'],
        '看到細線，就是骨折嗎？','和鼻樑平行的細線，可能是正常的骨縫或神經溝。橫過鼻樑的線，才要懷疑骨折。','先看線的方向，再看骨緣有沒有中斷。邊緣都模糊，先想到移動。',
        '方向只是提醒，不能用來診斷。是不是骨折，由醫師判定。',['uw','learning'],
        ['先看細線的方向。','和鼻樑平行，可能正常。','橫過鼻樑，要懷疑骨折。']],
      ['review','和骨折片對照','Compare with a fracture','anatomy','side',['nasion','bone','spine'],
        '兩張片的鼻骨有什麼不同？','左窗是另一位病人，作者註明鼻骨骨折。那張片有一條線橫過鼻骨。','先在兩張片找到額鼻縫、鼻骨和前鼻棘，再比鼻骨上的線。',
        'Clark’s 寫多數鼻骨骨折靠臨床診斷，側位很少改變處置，也要考慮眼睛的劑量。照不照由醫師決定。',['nasal_fracture','clark'],
        ['先比兩張片的額鼻縫。','再比鼻骨上的線。','最後找前鼻棘。']],
    ],
  };

  const setup = {
    nasal_lateral:{
      width:2384,height:1784,src:'assets/nasal_lateral_film.jpg',label:'鼻骨側位',position:'真側位，左側貼片，0°',
      overview:'先確認側標、範圍、中心和頸椎安全，再看旋轉、側傾、下巴和中心高低，最後看鼻骨、前鼻棘和鼻骨上的細線。',
      rawNote:'Nevit Dilmen · Wikimedia Commons · CC BY-SA 3.0 · 公開 JPEG',
      refFilm:'檔案頁只寫「Medical X-rays」，分類是鼻骨 X 光。片上只寫 NAZAL，沒有側標。年齡、病史、射束角、中心與體位沒有紀錄。片上有金屬影，後方照野較大。',
      review:'標準、題目和兩張原片已由放射師同意（2026-12-24）。引線與配音稿同日確認，同日定稿。',
      links:['nasal_lateral','nasal_fracture','nasal_license','model'],
      comparison:{
        src:'assets/nasal_fracture_film.jpg',width:1157,height:1543,other:'骨折片',current:'本課主片',order:['current','other'],
        button:'與骨折片對照',title:'鼻骨側位與骨折片對照',note:'兩張片來自不同病人。骨折是作者在檔案頁的註記。各片顯示倍率獨立。',
      },
    },
  };
  App.registerFaceExams({setup,lessons,marks,faults,single,pairs,references});
})(window.XrayApp);
