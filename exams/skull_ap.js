// Skull AP, erect, 0°. Film coordinates are pixels of the original file.
(function (App) {
  const references = {
    skull_ap:['Amanda Er · Radiopaedia rID 165713','https://radiopaedia.org/cases/165713'],
    skull_ap_license:['CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    skull_pa:['Nevit Dilmen · 頭顱正面片','https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_GZO04_nevit.jpg'],
    skull_pa_license:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    camosun:['Camosun College · 頭顱 AP/PA 影像評估，第 49 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=49'],
    clark:["Clark's Positioning · 頭顱",'https://doctorlib.org/medical/clarks-positioning/8.html'],
    gate:['Clinical Gate · 頭顱擺位與影像標準','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    skull_ap:{
      side:['側標 R',73,56,170,40,110],
      vertex:['頭頂',320,54,440,30,106],
      skin:['側邊皮膚緣',61,320,190,250,120],
      base:['乳突氣室',540,470,470,560,150],
      midline:['額骨中線',318,385,230,310,150],
      septum:['鼻中隔',330,490,250,580,130],
      glabella:['眉間投影區',325,420,325,300,170],
      rimR:['眼眶外緣',157,430,190,350,150],
      rimL:['眼眶外緣',487,430,440,330,150],
      roof:['眼眶上緣',205,413,215,340,140],
      roofL:['眼眶上緣',440,390,430,310,150],
      ridge:['岩骨嵴',200,430,110,560,140],
      petrous:['眼眶內的岩骨',235,462,250,580,150],
      medial:['眼眶內緣',275,460,330,570,140],
      sinus:['額竇',378,368,430,280,150],
      outer:['顱骨外緣',546,205,440,150,140],
    },
  };
  const faults = {
    skull_ap_rotation:['兩側等距','臉轉向右，右側較窄 → 往左轉回','臉轉向左，左側較窄 → 往右轉回'],
    skull_ap_chin:['岩骨嵴靠近眼眶上緣','下巴太高，岩骨嵴太低 → 收下巴','下巴太低，岩骨嵴太高 → 抬下巴'],
    skull_ap_beam:['射束 0°','太偏頭側，岩骨嵴太低 → 減少頭側角','太偏尾側，岩骨嵴太高 → 減少尾側角'],
  };
  const single = {
    skull_ap_oml:['下巴還沒收','OML 垂直於板'],
    skull_ap_stiff:['下巴收不下來','射束平行於 OML'],
    skull_ap_versus:['AP，眼眶離板遠','PA，眼眶靠近板'],
  };
  const pairs = {skull_ap_review:[[890,1085,560],[760,1113,480],[790,1190,440]]}; // the skull PA film

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    skull_ap:[
      ['marker','AP 方向、側標與中線','AP direction, marker and midline','position','side',['side','midline','septum'],
        '射束從哪一面進去？','病人背對板，後腦靠板。射束從眉間進，從後腦出，所以叫 AP。','曝光前先核對醫囑和側標。再看額骨中線和鼻中隔，有沒有在片子中間。',
        '側標 R 在畫面左邊，所以畫面左邊是病人右側。這張片的中線斜約 3–4°，頭有一點側傾。',['skull_ap','clark'],
        ['先看側標，這邊是右側。','再看額骨的中線。','沿中線往下，看到鼻中隔。']],
      ['coverage','頭頂、顱底與兩側','Coverage','position','front',['vertex','skin','base'],
        '整個頭顱都有入片嗎？','上面要有頭頂，下面要到顱底。兩側皮膚緣也要入片。','由上往下看，再比兩側。有切邊就重新對中心，再調整照野。',
        '皮膚緣很淡，在顱骨外面，要調亮才看得清楚。這張片沒有照到下巴。頭顱 AP 的下界以顱底為準。',['camosun','clark'],
        ['先看頭頂有沒有切到。','再看兩側皮膚緣。','最後看顱底的乳突。']],
      ['center','中心：眉間','Centring at the glabella','position','side',['glabella','vertex','base'],
        '射束要從哪裡進去？','射束垂直於板，從眉間進去。頭頂和顱底要同時入片。','中心太低，頭頂會被切。中心太高，顱底會被切。把中心移回眉間。',
        '中心點在片上看不出來，引線只標眉間的大概位置。',['camosun','gate'],
        ['射束從眉間進去。','中心太低會切到頭頂。','中心太高會切到顱底。']],
      ['oml','OML 垂直於板','Orbitomeatal line','position','side',['roof','ridge','petrous'],
        '後腦靠板就夠了嗎？','OML 是外眼角到外耳道的連線。它要垂直於板。','後腦靠板後，從側面看 OML。前端偏高，就收下巴，直到 OML 放平。',
        '從片上看不到 OML，要在現場確認。引線標的是 OML 不對時會受影響的地方。',['clark','camosun'],
        ['OML 是外眼角到外耳道的連線。','前端偏高，就要收下巴。','收到 OML 垂直於板。']],
      ['rotation','旋轉：比兩側寬度','Rotation','fault','front',['midline','rimR','rimL'],
        '兩側眼眶外緣到顱骨外緣一樣寬嗎？','標準是左右等距。右側較窄，是臉轉向病人右側。左側較窄，是臉轉向病人左側。','臉轉向右，就往左轉回。臉轉向左，就往右轉回。轉到兩側一樣寬。',
        '這張片右側大約只有左側的一半寬，臉稍微轉向病人右側。它可以拿來練習看旋轉，不能當作等距的標準。',['camosun','gate']],
      ['chin','下巴太高或太低','Chin position','fault','side',['roof','ridge','petrous'],
        '岩骨嵴在眼眶的哪個高度？','標準是岩骨疊在眼眶內，岩骨嵴上緣靠近眼眶上緣。岩骨嵴太低，是下巴太高。岩骨嵴太高，是下巴太低。','下巴太高就收下巴。下巴太低就抬下巴。調到 OML 垂直於板。',
        '射束角也會改變岩骨嵴高度。先查 OML，再查管球角度。這張片的岩骨嵴在眼眶上三分之一。',['camosun','clark','gate']],
      ['beam','射束角：方向和 PA 相反','Beam angle','fault','side',['ridge','roof','petrous'],
        'OML 已經放平，岩骨嵴還是不對？','標準是射束 0°，垂直於板。太偏頭側，岩骨嵴會太低。太偏尾側，岩骨嵴會太高。','頭不要動。太偏頭側就減少頭側角。太偏尾側就減少尾側角。調回 0°。',
        '方向和頭顱 PA 相反，因為射束從臉這一側進。單看片子分不出是下巴還是射束，要回現場查。',['camosun','clark']],
      ['stiff','下巴收不下來，改轉管球','Limited neck flexion','fault','side',['ridge','roof','petrous'],
        '病人的下巴收不下來，怎麼辦？','標準是射束平行於 OML。下巴收不下來，OML 就沒有垂直於板。','不要強迫。頭停住，把管球往尾側轉，讓射束平行於 OML。',
        'Clark’s 只寫用管球角度補足，往尾側是推得，放射師同意採用。頸椎或頭部外傷時，不移動頭，不拆頸圈，直接照 AP。',['clark','gate'],
        ['下巴收不下來，OML 沒有垂直。','不要強迫，頭停住。','管球往尾側轉，和 OML 平行。']],
      ['versus','AP 和 PA 的差別：眼眶放大','AP and PA magnification','fault','side',['roof','medial','roofL'],
        '同一個人，AP 和 PA 看起來哪裡不同？','AP 的眼眶離板較遠，片上的眼眶和額骨會放大。PA 的眼眶靠近板，放大較少。','比較前後片子時，先確認是 AP 還是 PA。眼眶大小不同，先想到投照不同。',
        'AP 不是錯誤。院內常規照 AP。Clark’s 寫能照 PA 時優先 PA，因為 AP 的眼睛劑量較高。',['clark','gate'],
        ['AP 的眼眶離板較遠。','片上的眼眶會放大。','轉成 PA，放大較少。']],
      ['ridge','眼眶與岩骨嵴','Orbits and petrous ridges','anatomy','front',['roof','ridge','petrous'],
        '怎麼找到岩骨嵴？','先找眼眶上緣，再往下找岩骨嵴。岩骨是眼眶內較白的一塊。','左右各看一次，比較兩側的高度。',
        '這張片的頭有一點側傾，所以兩側高度不同。左側的岩骨嵴較難認，只標右側。',['skull_ap','camosun'],
        ['先找眼眶上緣。','往下找岩骨嵴。','岩骨是眼眶內較白的一塊。']],
      ['detail','清晰度、移動與金屬異物','Sharpness, motion and artefacts','anatomy','front',['outer','sinus','base'],
        '骨緣清楚嗎？有沒有金屬？','顱骨外緣、額竇和乳突氣室的邊緣要銳利。髮夾、耳環和活動假牙要先取下。','邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '兩側額竇的大小不同，這很常見。公開圖檔不能判斷曝光指標。',['clark','gate'],
        ['先看顱骨外緣。','再看額竇邊緣。','最後看乳突氣室。']],
      ['review','和頭顱 PA 對照','Compare with the skull PA','anatomy','front',['sinus','roof','ridge'],
        '同一個地標在 PA 片的哪裡？','額竇、眼眶上緣和岩骨嵴，在兩張片都找得到。','先在 AP 找到地標，再切到局部放大看 PA。',
        '兩張片來自不同病人和不同作者，不能拿來比放大率。左窗是頭顱 PA 課的片，它的來源沒有寫 PA 或 AP。',['skull_ap','skull_pa'],
        ['先找額竇。','再找眼眶上緣。','最後比岩骨嵴的高低。']],
    ],
  };

  const setup = {
    skull_ap:{
      width:627,height:630,label:'頭顱 AP',position:'站立，後腦靠板，AP 0°',
      overview:'先確認 AP 方向、範圍、中心和 OML，再用兩側寬度和岩骨嵴高低判斷偏差，最後看眼眶、額竇和乳突氣室。',
      rawNote:'Amanda Er · Radiopaedia rID 165713 · CC BY-NC-SA 3.0 · 公開 PNG',
      refFilm:'60 歲男性，跌倒撞到後腦，腫脹。病例說明寫這是正常頭顱系列，正面這張是 AP。側標是 R。射束角、中心與體位沒有紀錄。',
      review:'擺位、標準、題目、原片標記、3D 方向與配音稿已由放射師確認（2026-12-24），同日定稿。',
      links:['skull_ap','skull_ap_license','skull_pa','skull_pa_license','model'],
      comparison:{
        src:'assets/skull_pa_film.jpg',width:1974,height:2486,other:'頭顱 PA',current:'頭顱 AP',order:['current','other'],
        button:'AP 與 PA 對照',title:'頭顱 AP 與頭顱 PA 對照',note:'兩張片來自不同病人和不同作者，不能比放大率。各片顯示倍率獨立。',
      },
    },
  };
  App.registerFaceExams({setup,lessons,marks,faults,single,pairs,references});
})(window.XrayApp);
