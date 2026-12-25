// Fingers 2-5 (PA, oblique, lateral) and thumb (AP, oblique, lateral).
// Film coordinates are native pixels of each film. Every film keeps its own direction.
(function(App){
  const references={
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 21–22 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=21'],
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 13 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=13'],
    clark:['Clark’s Positioning · 上肢章','https://doctorlib.org/medical/clarks-positioning/2.html'],
    ce4rt:['CE4RT · 手與手指擺位','https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-hand-fingers/'],
    fpa:['RadTechOnDuty · 手指 PA（教科書轉載）','https://www.radtechonduty.com/2011/12/pa-projection-fingers.html'],
    fobl:['RadTechOnDuty · 手指斜位（教科書轉載）','https://www.radtechonduty.com/2011/12/pa-oblique-projection-medial-or-lateral.html'],
    flat:['RadTechOnDuty · 手指側位（教科書轉載）','https://www.radtechonduty.com/2011/12/lateral-lateromedial-or-mediolateral.html'],
    tap:['RadTechOnDuty · 拇指 AP（教科書轉載）','https://www.radtechonduty.com/2015/03/thumb-ap-projection.html'],
    tobl:['RadTechOnDuty · 拇指斜位（教科書轉載）','https://www.radtechonduty.com/2015/03/thumb-radiography-pa-oblique.html'],
    tlat:['RadTechOnDuty · 拇指側位（教科書轉載）','https://www.radtechonduty.com/2014/03/thumb-lateral-projection.html'],
    kennedy:['Kennedy 等 2016 · 第一腕掌關節側位','https://pmc.ncbi.nlm.nih.gov/articles/PMC5085928/'],
    handFilm:['Mikael Häggström · 左手 PA · CC0','https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_dorsoplantar_projection.jpg'],
    oblFilm:['Mikael Häggström · 左手斜位 · CC0','https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_oblique_projection.jpg'],
    indexFilm:['Hellerhoff · 食指側位 · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Ausriss_der_volaren_Platte_des_Mittelgliedes_D2_27M_-_CR_seitlich_-_001.jpg'],
    middleFilm:['Hellerhoff · 中指復位後兩張（有裁切）· CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Finger_luxation_pre_and_post.png'],
    fanFilm:['© Nevit Dilmen · 左手扇形側位 · CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PTL06_nevit.jpg'],
    littleFilm:['Hellerhoff · 小指 PA 與斜位（有裁切）· CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Nutritialkanal_Grundphalanx_D5_33M_-_CR_-_001.jpg'],
    thumbFilm:['Hellerhoff · 拇指 AP 與側位（有裁切）· CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Verletzung_Daumengrundglied_mit_Flex_57M_-_CR_-_001.jpg'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  // key: [file, width, height, title, reference, alt text]
  const films={
    handPa:['hand_pa_film.jpg',1466,2082,'左手 PA','handFilm','左手後前位，拇指在右側，左上保留 Sin 側標。'],
    handObl:['hand_oblique_film.jpg',1003,2098,'左手斜位','oblFilm','左手斜位，拇指在右側，片上看不到側標。'],
    indexLat:['finger_index_lateral_film.jpg',1209,1965,'食指側位 · 外傷病例','indexFilm','食指側位在左，旁邊另一指轉得不夠側。片上看不到側標。'],
    middleLat:['finger_middle_lateral_film.png',269,1016,'中指側位 · 復位後','middleFilm','中指側位，其他手指彎起在左側。片上看不到側標。'],
    middlePa:['finger_middle_pa_film.png',254,1016,'中指 PA · 復位後','middleFilm','中指後前位。片上看不到側標。'],
    fan:['finger_fan_lateral_film.jpg',1974,2486,'左手扇形側位','fanFilm','左手手指張開的側位，左上保留 L 側標。'],
    littlePa:['finger_little_pa_film.png',651,1419,'小指 PA','littleFilm','小指後前位。片上看不到側標。'],
    littleObl:['finger_little_oblique_film.png',543,1419,'小指斜位','littleFilm','小指斜位，左側露出一部分鄰指。片上看不到側標。'],
    thumbAp:['thumb_ap_film.png',537,1420,'拇指 AP · 外傷病例','thumbFilm','拇指前後位，近端指骨有外傷。片上看不到側標。'],
    thumbLat:['thumb_lateral_film.png',571,1420,'拇指側位 · 外傷病例','thumbFilm','拇指側位，指甲朝左，種子骨在右。片上看不到側標。']
  };
  // [label, x, y, label x, label y, rx, ry] in native film pixels
  const points={
    handPa:{
      mark:['側標',105,118,250,60,75,60],rad:['拇指側凹度',692,690,960,640,26,120],uln:['小指側凹度',596,690,330,640,26,120],both:['兩側相等',643,690,300,600,75,120],
      tip2:['食指指尖',1016,200,1240,130],dip2:['食指 DIP',995,348,1230,300,60,20],pip2:['食指 PIP',937,553,1230,520,70,24],mcp2:['食指 MCP',860,905,1190,760,88,30],
      tip3:['中指指尖',668,52,920,60],dip3:['中指 DIP',665,217,910,250,62,20],pip3:['中指 PIP',650,479,890,410,72,24],mcp3:['中指 MCP',628,889,990,1010,82,30],mc3:['掌骨遠端',615,1080,960,1160,70,120],
      tip4:['無名指指尖',375,125,200,300],dip4:['無名指 DIP',388,298,180,400,60,20],pip4:['無名指 PIP',420,548,200,470,66,24],mcp4:['無名指 MCP',455,935,250,820,78,30],
      tip5:['小指指尖',108,402,240,250],dip5:['小指 DIP',143,552,340,440,50,22],pip5:['小指 PIP',198,712,440,640,56,24],mcp5:['小指 MCP',292,1000,500,1130,70,28],
      soft:['指尖軟組織',668,28,960,120,62,22],tuft:['指尖骨粗隆',668,80,960,240,46,36],nail:['遠端指骨中央',668,140,960,300,26,60],
      grain:['骨小樑',664,410,980,350,44,50],cortex:['皮質邊緣',600,700,290,660,16,130],
      ttip:['拇指指尖',1385,912,1180,820],tip1:['拇指 IP',1272,1062,1010,1000,64,40],tmcp:['拇指 MCP',1096,1292,1290,1400,74,44],tcmc:['第一腕掌關節',772,1602,1010,1800,46,40],
      tmc:['第一掌骨',950,1470,1200,1590,60,50],tpp:['近端指骨',1180,1175,960,1080,50,50],tpal:['凹的一側',1118,1148,900,1040,34,60],tdor:['另一側',1240,1190,1370,1290,34,60],
      ses:['種子骨',1012,1286,880,1180,26,26],web:['虎口張開',1030,1140,830,1060,60,70],tgrain:['骨小樑',1140,1230,1330,1180,40,40],tends:['第一掌骨底',840,1590,1090,1720,66,60]
    },
    handObl:{
      rad:['拇指側緣',632,690,840,600,24,110],uln:['小指側緣',545,690,800,480,22,110],
      tip2:['食指指尖',738,142,880,90],pip2:['食指 PIP',628,507,840,500,64,24],mcp2:['食指 MCP',555,882,760,1100,76,28],
      tip3:['中指指尖',488,52,680,60],dip3:['中指 DIP',474,214,720,230,48,18],pip3:['中指 PIP',400,482,600,420,60,24],mcp3:['中指 MCP',380,905,640,1000,76,26],
      cu:['一側較凹',415,690,620,640,24,110],cr:['另一側較直',338,690,160,680,20,110],pp3:['近端指骨',375,690,620,600,58,110],mc3:['掌骨遠端',352,1080,600,1160,60,100],
      tip4:['無名指指尖',262,155,130,80],pip4:['無名指 PIP',235,578,430,620,56,22],mcp4:['無名指 MCP',250,967,460,1090,70,24],
      tip5:['小指指尖',66,434,200,360],pip5:['小指 PIP',98,765,280,700,48,22],mcp5:['小指 MCP',147,1056,330,1180,60,24],
      heads:['掌骨頭重疊',292,970,560,1060,34,62],gap:['指間分開',300,420,560,330,30,70],grain:['骨小樑',415,370,620,330,34,50],cortex:['皮質邊緣',338,690,160,620,18,130],
      thumb:['拇指像正位',845,1010,600,1140,80,200]
    },
    indexLat:{
      tip:['食指指尖',150,168,350,90],dip:['DIP',236,508,440,450,70,28],pip:['PIP',300,1000,520,920,92,32],mp:['中間指骨',250,760,470,700,70,110],
      cond:['髁幾乎重疊',310,1085,520,1180,90,70],two:['另一指兩個髁',745,1010,950,1140,105,90],dor:['背側較直',228,1300,480,1240,28,180],pal:['掌側較凹',345,1400,600,1380,40,150],
      soft:['掌側軟組織',430,700,640,620,56,170],mcp:['MCP',430,1815,700,1900,150,40],chip:['掌側骨片',365,1015,560,1010,24,20],
      grain:['骨小樑',255,850,480,800,46,60],cortex:['皮質邊緣',234,1350,480,1280,22,150]
    },
    middleLat:{
      tip:['指尖',120,52,190,30],dip:['DIP',126,158,200,130,26,12],pip:['PIP',165,352,218,300,32,14],mcp:['MCP',188,660,222,560,38,16],
      pp:['近端指骨',188,500,70,300,22,70],fold:['其他手指',45,530,70,420,40,80],mc:['掌骨頭',200,715,215,820,34,48]
    },
    middlePa:{tip:['指尖',173,46,60,40],pip:['PIP',156,370,60,320,50,16],mcp:['MCP',152,706,60,640,60,18]},
    fan:{
      mark:['側標',220,143,480,120,85,85],tip3:['中指',792,290,1010,240],pip3:['中指 PIP',655,712,880,560,60,30],
      tip4:['無名指指尖',336,418,540,330],dip4:['無名指 DIP',354,588,560,540,42,24],pip4:['無名指 PIP',412,862,560,780,54,34],
      tip5:['小指指尖',130,838,300,760],dip5:['小指 DIP',228,945,190,1110,36,28],pip5:['小指 PIP',372,1085,250,1230,50,38],
      over:['手指重疊',590,1160,380,1420,90,70],index:['食指彎曲',850,725,1040,620,150,60]
    },
    littlePa:{tip:['小指指尖',408,98,180,80],dip:['DIP',395,345,170,320,72,24],pip:['PIP',322,660,130,600,84,30],mcp:['MCP',192,1158,470,1100,108,32],pp:['近端指骨',270,880,510,850,70,130]},
    littleObl:{tip:['小指指尖',346,92,130,90],dip:['DIP',356,332,140,320,60,22],pip:['PIP',370,654,150,600,70,26],mcp:['MCP',330,1182,130,1290,104,28],pp:['近端指骨',362,860,150,820,56,130],next:['鄰指',95,960,170,760,85,170]},
    thumbAp:{
      out:['外側凹度',150,540,90,440,28,130],in:['內側凹度',290,540,430,460,28,130],both:['兩側相等',222,540,430,460,88,130],
      tip:['拇指指尖',222,103,420,70],ip:['IP',232,372,440,330,108,30],mcp:['MCP',228,806,450,720,108,28],mc:['第一掌骨',240,1050,430,980,90,130],
      cmc:['第一腕掌關節',310,1345,380,1230,86,32],edge:['靠近片緣',230,1392,130,1290,56,22],hand:['手掌軟組織',430,900,430,780,90,130],
      ses1:['種子骨',124,872,80,780,28,40],ses2:['種子骨',342,826,450,760,28,50],grain:['骨小樑',222,1010,430,930,50,70],cortex:['皮質邊緣',312,1060,430,1150,18,120],break:['外傷線',172,640,110,560,34,34]
    },
    thumbLat:{
      dor:['背側較直',160,520,80,420,24,120],pal:['掌側較凹',236,500,400,420,28,100],tip:['拇指指尖',165,103,330,70],nail:['指甲側',135,150,110,250,26,90],
      ip:['IP',206,376,390,340,72,30],mcp:['MCP',214,778,440,680,86,30],ses:['種子骨疊在一起',325,822,410,930,46,50],mc:['第一掌骨',215,1080,400,1050,60,130],
      cmc:['第一腕掌關節',290,1358,400,1250,52,30],break:['外傷線',198,612,390,570,54,24],grain:['骨小樑',215,1160,400,1130,40,70],cortex:['皮質邊緣',178,1060,110,960,18,130],palm:['手掌',470,900,450,780,60,160]
    }
  };
  const PA={turn:0},OBL={turn:-45},RD={turn:90,curl:1,thumb:1},UD={turn:-90,curl:1,thumb:1};
  const TAP={turn:180},TOB={turn:45},TLAT={turn:90,roll:62,curl:.3};
  const four=[2,3,4,5],bone='拇指方向為左手骨模示意。';
  // [name, question, check, action, note, lines, marks, options]. Lines hold one entry per phase.
  // A fault is held for two phases and corrected in the third.
  const fingerPa=[
    ['拇指側翹起','怎麼看出拇指側翹起來？','標準是指骨兩側的凹度相等，兩側軟組織也差不多。拇指側凹度較大、軟組織較多，代表外旋，拇指側翹起。',
     '把拇指側放低，讓掌面整個貼在偵測板上。','偏差只有 Camosun 一個來源，修正方向由偏差反推，放射師確認（2026-12-24）。',
     ['拇指側比較凹，要注意。','代表拇指側翹起來了。','拇指側放低，掌面貼平。'],'rad rad both',{poseFrom:{turn:-20},fault:'拇指側翹起 → 放低',pass:'掌面貼平，兩側相等',view:'high',tags:'f2 f5',compare:four}],
    ['小指側翹起','小指側翹起來會怎樣？','小指側凹度較大、軟組織較多，代表內旋，小指側翹起。','把小指側放低，讓掌面貼平，再比一次兩側。','Camosun 沒寫這個方向，和已審訂的手部 PA 同向。放射師確認（2026-12-24）。',
     ['換小指側比較凹。','代表小指側翹起來了。','小指側放低，掌面貼平。'],'uln uln both',{poseFrom:{turn:20},fault:'小指側翹起 → 放低',pass:'掌面貼平，兩側相等',view:'high',tags:'f2 f5',compare:four}],
    ['手指彎曲','關節間隙為什麼關起來？','標準是 DIP、PIP 和 MCP 的間隙打開，指骨不變短。手指彎曲時，間隙關閉，指骨縮短。','請病人把手指伸直，長軸和偵測板平行。不能伸直時不要硬壓，依院規改做法。','',
     ['手指彎著，間隙會關起來。','指骨看起來也會變短。','手指慢慢伸直，貼平板子。'],'dip3 pip3 pip3',{poseFrom:{bend:38},fault:'手指彎曲 → 伸直',pass:'伸直貼平，間隙打開',view:'side',tags:'j2 j3 tip',tagSide:-1}],
    ['涵蓋範圍','要從哪裡拍到哪裡？','從指尖軟組織拍到掌骨遠端三分之一，兩側軟組織也要完整。','少了哪一端，就把照野往那一端放寬。','Camosun 寫掌骨二分之一，Clark’s 與 Dartmouth 寫遠端三分之一。本課採三分之一。',
     ['掌骨這端切掉了。','要包含掌骨遠端三分之一。','照野往手腕側放寬。'],'tip3 mc3 mc3',{poseFrom:{bottom:.045},fault:'掌骨切掉 → 放寬照野',pass:'指尖到掌骨遠端',field:1,view:'front',tags:'tip b0',digit:3}],
    ['中心在 PIP','中心點放在哪裡？','中心放在受檢手指的 PIP，射束垂直偵測板。','中心跑到 MCP，就往指尖移到 PIP。','',
     ['中心跑到 MCP 了。','往指尖找下一個關節。','中心移到 PIP。'],'mcp3 pip3 pip3',{poseFrom:{aim:-1},fault:'中心在 MCP → 移到 PIP',pass:'中心對準 PIP',beam:1,field:1,view:'angle',tags:'j1 j2'}],
    ['食指','食指要看哪幾個點？','從指尖往下，依序看 DIP、PIP 和 MCP。拇指側沒有鄰指，軟組織最容易看。','醫囑是食指，就把中心放在食指的 PIP。','本片是全手片，中心不在單指。',
     ['先找食指的指尖。','再找 PIP，中心放這裡。','最後看 MCP 和掌骨。'],'tip2 pip2 mcp2',{digit:2,view:'front',tags:'tip j2 j1'}],
    ['中指','中指怎麼找？','中指最長，在四指中間靠拇指側。三節指骨都要完整。','中指最長，先確認指尖沒有切到。','本片是 DIP 復位後的單指片，不代表正常影像。',
     ['先找中指的指尖。','再找 PIP，中心放這裡。','往下看到 MCP。'],'tip pip mcp',{film:'middlePa',digit:3,view:'front',tags:'tip j2 j1'}],
    ['無名指','無名指要注意什麼？','兩側都有鄰指，先看兩側軟組織有沒有分開。','鄰指靠太近，就把手指張開一點。','',
     ['無名指在中指和小指中間。','再找 PIP，中心放這裡。','鄰指太近，手指張開一點。'],'tip4 pip4 mcp4',{digit:4,view:'front',tags:'tip j2 j1',poseFrom:{spread:-.25},fault:'手指併攏 → 張開',pass:'鄰指分開',compare:four}],
    ['小指','小指單獨拍長什麼樣？','這張是小指單指片，指尖、三節指骨和 MCP 都在片內。','小指自然往外斜。先把小指擺直，和偵測板長邊平行。','近端指骨有滋養血管溝，來源提醒不要當成骨折。本課不標位置，請對照來源頁。',
     ['小指的指尖在最上面。','中間的關節是 PIP。','往下看到 MCP 和掌骨。'],'tip pip mcp',{film:'littlePa',digit:5,view:'front',tags:'tip j2 j1'}],
    ['指甲與軟組織','指甲可以幫忙判斷嗎？','沒有旋轉時，指甲會在遠端指骨正中央。指尖軟組織也要看得到。','指甲偏一邊，先回頭看兩側凹度，再決定怎麼修。','本片指甲輪廓很淡，以圈示範圍為準。這一點只有一個來源，不單獨拿來判斷。',
     ['指尖軟組織要看得到。','再看遠端指骨的中央。','指甲偏一邊，回頭查旋轉。'],'soft nail tuft',{view:'front',tags:'tip b3'}],
    ['移動與骨紋','影像糊掉怎麼判斷？','骨小樑和皮質邊緣要清楚。整片邊緣都糊，先想到手指有動。','用沙袋或膠帶固定，請病人別動再曝光。','移動模糊只有一個來源。曝光要看曝光指標，不能只看螢幕亮度。',
     ['先看骨小樑清不清楚。','再看皮質的邊緣。','都糊掉，先把手指固定好。'],'grain cortex grain',{view:'front',tags:'b1 b2'}],
    ['側標與指別','最後要核對什麼？','左上角的 Sin 是拉丁文縮寫，意思是左側。側標、指別和醫囑三個都要一致。','對不起來，就查原始紀錄。不要自己補側標。','本片側標是反向的，保留原樣。',
     ['先找側標，這張是左手。','再數是第幾根手指。','兩個都要和醫囑一樣。'],'mark tip3 mark',{view:'front',tags:'f2 f3 f4 f5',compare:four}]
  ];
  const fingerObl=[
    ['轉太少','怎麼看出轉得不夠？','標準約 45°。一側凹度較大，那一側的軟組織約是另一側的兩倍。兩側接近相等，就是轉太少。','拇指側再抬高，轉到約 45°。','偏差只有 Camosun 一個來源，修正方向由偏差反推，放射師確認（2026-12-24）。',
     ['兩側凹度快要一樣。','太像正位，轉得不夠。','拇指側再抬，轉到四十五度。'],'pp3 cu cu',{poseFrom:{turn:-18},fault:'轉太少 → 再轉',pass:'約 45°',view:'high',tags:'f2 f5',compare:four}],
    ['轉太多','轉過頭會看到什麼？','背側緣幾乎變直，一側軟組織超過另一側兩倍，就是轉太多，快變成側位。','拇指側放低一點，退回約 45°。','偏差只有 Camosun 一個來源，修正方向由偏差反推，放射師確認（2026-12-24）。',
     ['有一側幾乎變成直線。','太像側位，轉過頭了。','往正位退，回到四十五度。'],'cr cr cu',{poseFrom:{turn:-74},fault:'轉太多 → 退回',pass:'約 45°',view:'high',tags:'f2 f5',compare:four}],
    ['手指下垂','手指沒墊會怎樣？','標準是關節間隙打開。手指往偵測板下垂時，間隙會關閉，指骨變短。','放斜墊撐住，讓手指和偵測板平行。','',
     ['指尖往下垂，間隙會關起來。','指骨也會跟著變短。','墊子撐住，手指保持平行。'],'dip3 pip3 pip3',{poseFrom:{sag:22,pad:0},pose:{pad:1},all:1,wedge:1,fault:'手指下垂 → 斜墊撐平',pass:'手指和板子平行',view:'side',tags:'j2 tip',tagSide:-1,hold:1}],
    ['涵蓋範圍','斜位也要拍到掌骨嗎？','要。從指尖到掌骨遠端三分之一，和正位相同。','少了哪一端，就把照野往那一端放寬。','掌骨範圍各來源不同，本課採三分之一。',
     ['掌骨這端切掉了。','斜位的範圍和正位一樣。','照野往手腕側放寬。'],'tip3 mc3 mc3',{poseFrom:{bottom:.045},fault:'掌骨切掉 → 放寬照野',pass:'指尖到掌骨遠端',field:1,view:'front',tags:'tip b0'}],
    ['中心在 PIP','轉了以後中心要改嗎？','不用改。中心一樣在受檢手指的 PIP，射束垂直偵測板。','先把手轉好，再重新對一次 PIP。','',
     ['手轉過，中心也會跑掉。','轉好以後，再對一次。','中心回到 PIP。'],'mcp3 pip3 pip3',{poseFrom:{aim:-1},fault:'中心在 MCP → 移到 PIP',pass:'中心對準 PIP',beam:1,field:1,view:'angle',tags:'j1 j2'}],
    ['食指與轉向','食指可以往另一邊轉嗎？','一般往外轉，拇指側朝上。食指也可以改往內轉，拇指側朝下，讓食指更靠近偵測板。','先依院規。改用內旋時，註明轉的方向，避免和一般斜位混淆。','內旋的做法來自教科書轉載。本片是一般的外旋斜位。',
     ['一般是拇指側朝上。','這時食指離板子比較遠。','往內轉，食指會更靠近。'],'tip2 pip2 pip2',{digit:2,pose:{turn:45,thumb:.7},poseFrom:{turn:-45,thumb:0},neutral:1,endScale:1.3,endZ:.035,fault:'外旋：拇指側朝上',pass:'內旋：食指較靠近板子',view:'high',tags:'f2 f5'}],
    ['中指','中指斜位看哪裡？','看近端指骨。一側凹、一側較直，才是斜位該有的樣子。','中指在中間，容易被兩邊擋到，先把手指張開。','',
     ['中指的指尖在最上面。','再找 PIP，中心放這裡。','往下看到 MCP。'],'tip3 pip3 mcp3',{digit:3,view:'front',tags:'tip j2 j1'}],
    ['無名指','無名指斜位看哪裡？','PIP 和 DIP 的間隙要打開，掌骨頭會和鄰指重疊一部分。','無名指離偵測板不遠，墊子仍要撐平。','',
     ['先找無名指的指尖。','再找 PIP，中心放這裡。','往下看到 MCP。'],'tip4 pip4 mcp4',{digit:4,view:'front',tags:'tip j2 j1'}],
    ['小指','小指斜位單獨拍的樣子？','這張是小指單指斜位。近端指骨一側凹、一側較直，左邊露出一部分鄰指。','小指最靠近偵測板，仍要和板子平行。','近端指骨有滋養血管溝，來源提醒不要當成骨折。本課不標位置。',
     ['小指的指尖在最上面。','中間的關節是 PIP。','往下看到 MCP。'],'tip pip mcp',{film:'littleObl',digit:5,view:'front',tags:'tip j2 j1'}],
    ['鄰指重疊','手指疊在一起怎麼辦？','受檢手指的指骨和軟組織，不能被鄰指蓋住。掌骨頭在斜位會有一點重疊。','把手指張開，再重新撐好墊子。','',
     ['手指靠太近，會疊在一起。','掌骨頭有一點重疊沒關係。','手指張開，指骨就分開了。'],'gap heads gap',{poseFrom:{spread:-.3},pose:{spread:1.25},fault:'鄰指重疊 → 張開',pass:'手指分開',view:'front',tags:'f2 f3 f4 f5',compare:four}],
    ['移動與骨紋','斜位為什麼容易糊？','手懸空沒有支撐，容易晃動。先看骨小樑，再看皮質邊緣。','墊子墊穩，手腕也要有支撐。','移動模糊只有一個來源。曝光要看曝光指標。',
     ['先看骨小樑清不清楚。','再看皮質的邊緣。','都糊掉，把手墊穩再拍。'],'grain cortex grain',{pose:{pad:1},wedge:1,view:'front',tags:'b1 b2'}],
    ['側標與 PA 對照','斜位和 PA 怎麼一起看？','這張斜位看不到側標，左手依來源紀錄。PA 看兩側相等，斜位看一側較凹。','實際拍攝時，側標要放在照野內，不要擋到骨頭。','同一隻左手的兩張片，比例未校正，不直接量距離。',
     ['這張片上找不到側標。','左右要靠拍攝紀錄確認。','再和 PA 比兩側的凹度。'],'tip3 pp3 cu',{view:'front',tags:'f2 f5',compare:four}]
  ];
  const fingerLat=[
    ['轉不夠側','怎麼看出轉得不夠側？','標準是背側緣直或略凸，掌側緣凹，掌側軟組織超過背側兩倍。兩側都有凹度，就是轉不夠側。','看指甲朝哪邊，繼續轉到正側位。','偏差只有 Camosun 一個來源，修正方向由偏差反推，放射師確認（2026-12-24）。',
     ['兩側都凹，還不是側位。','標準是背側直，掌側凹。','繼續轉，指甲轉到正側面。'],'dor pal dor',{digit:2,poseFrom:{turn:58},fault:'轉不夠側 → 繼續轉',pass:'轉到正側位',view:'high',tags:'f2'}],
    ['髁分開','PIP 為什麼有兩個圓？','正側位時，近端指骨頭的兩個髁會重疊。本片右邊那根手指露出兩個髁，左邊的食指幾乎重疊。','單看影像，分不出轉太少還是轉過頭。到現場看指甲朝哪邊，再決定怎麼轉。','髁重疊的標準來自 Clark’s。右邊是哪一根手指，來源沒有註明。3D 示範的是轉過頭。',
     ['這根手指看得到兩個髁。','可能轉太少，也可能轉過頭。','先看指甲，再轉到重疊。'],'two two cond',{digit:2,poseFrom:{turn:120},fault:'轉過頭 → 退回',pass:'兩個髁重疊',view:'high',tags:'f2'}],
    ['手指下垂','側位手指沒墊會怎樣？','標準是手指和偵測板平行，間隙打開。指尖下垂，間隙會關閉。','用墊子撐住手指，讓長軸和偵測板平行。','',
     ['指尖往板子垂下去了。','關節間隙會跟著關起來。','墊子撐住，手指就平了。'],'dip pip pip',{film:'middleLat',digit:3,poseFrom:{yaw:16,pad:0},pose:{pad:1},fault:'手指下垂 → 墊平',pass:'手指和板子平行',view:'side',tags:'j2 tip',tagSide:-1,hold:1}],
    ['涵蓋範圍','側位要拍到哪裡？','從指尖到掌骨遠端三分之一。側位時掌骨會互相重疊，MCP 仍要在片內。','少了哪一端，就把照野往那一端放寬。','掌骨範圍各來源不同，本課採三分之一。本片只拍到掌骨頭，沒有到三分之一。',
     ['掌骨這端切掉了。','側位也要包含 MCP。','照野往手腕側放寬。'],'tip mcp mcp',{digit:2,poseFrom:{bottom:.045},fault:'掌骨切掉 → 放寬照野',pass:'指尖到掌骨遠端',field:1,view:'front',tags:'tip b0',tagSide:-1}],
    ['中心在 PIP','側位的中心在哪裡？','中心在受檢手指的 PIP，射束垂直偵測板。','轉到側位以後，再重新對一次中心。','',
     ['中心跑到 MCP 了。','往指尖找下一個關節。','中心移到 PIP。'],'mcp pip pip',{digit:2,poseFrom:{aim:-1},fault:'中心在 MCP → 移到 PIP',pass:'中心對準 PIP',beam:1,field:1,view:'angle',tags:'j1 j2'}],
    ['食指','食指要哪一側朝下？','拇指側朝下，食指最靠近偵測板。','其他手指彎起，拇指收開，不要蓋到食指。','本片食指有掌側骨片，是外傷病例。',
     ['食指，拇指側朝下。','這樣離板子最近。','再看 PIP 有沒有打開。'],'tip dip pip',{digit:2,view:'angle',tags:'tip j2'}],
    ['中指','中指要哪一側朝下？','本課採拇指側朝下，下面用墊子撐住。','中指離偵測板有一段距離，一定要墊平。','Clark’s 寫拇指側朝下，教科書轉載寫拇指側朝上。本課依使用者 2026-12-23 決定採 Clark’s。本片是 DIP 復位後。',
     ['中指，一樣拇指側朝下。','離板子比較遠，要加墊子。','其他手指彎起來收好。'],'tip pip fold',{film:'middleLat',digit:3,pose:{pad:1},view:'angle',tags:'tip j2'}],
    ['無名指','無名指要哪一側朝下？','換成小指側朝下，必要時加墊子。','無名指很難單獨伸直，請病人用另一手幫忙扶住其他手指。','另一手扶住的做法經放射師確認（2026-12-24）。扶的手不能進照野。本片手指是張開的，不是單指片。',
     ['無名指，換小指側朝下。','這樣離板子比較近。','還有空隙，就加墊子。'],'tip4 dip4 pip4',{film:'fan',digit:4,pose:{...UD,pad:1},view:'angle',tags:'tip j2'}],
    ['小指','小指要哪一側朝下？','小指側朝下，小指最靠近偵測板。','其他手指往掌心收，不要壓到小指。','本片近端指骨基部有重疊，看不完整。',
     ['小指，小指側朝下。','它最靠近板子。','近端被擋住，要再收手指。'],'tip5 pip5 over',{film:'fan',digit:5,pose:UD,view:'angle',tags:'tip j2'}],
    ['其他手指怎麼收','不收會怎樣？','沒收的手指會疊在受檢手指上。本片其他手指彎起，中指才露得出來。','請病人把其他手指彎進掌心，拇指也收好。','',
     ['手指都伸直，會疊在一起。','疊住就看不到關節。','其他手指彎進掌心。'],'pp pp fold',{film:'middleLat',digit:3,poseFrom:{curl:0},fault:'手指重疊 → 彎進掌心',pass:'只留受檢手指',view:'front',tags:'tip',compare:four}],
    ['移動與骨紋','側位為什麼容易晃？','單根手指懸空，很容易晃動。看骨小樑和皮質邊緣有沒有糊掉。','用墊子和膠帶固定，請病人別動再曝光。','移動模糊只有一個來源。曝光要看曝光指標。',
     ['先看骨小樑清不清楚。','再看皮質的邊緣。','都糊掉，先固定再重拍。'],'grain cortex grain',{digit:2,view:'front',tags:'b1 b2'}],
    ['側標與外傷','受傷不能彎怎麼辦？','嚴重外傷、手指不能彎時，不要硬扳。Clark’s 的做法是先拍一張手指重疊的側位。','核對側標、指別和醫囑，再依院規決定要不要補拍。','本片掌側有小骨片，來源診斷是掌側板撕脫。片上看不到側標，左右不推定。',
     ['這裡有一塊小骨片。','受傷會痛，手指不要硬扳。','側標和指別也要核對。'],'chip chip tip',{digit:2,view:'angle',tags:'j2'}]
  ];
  const thumbAp=[
    ['外側凹度大','外側比較凹代表什麼？','標準是指骨兩側凹度相等。外側凹度較大，代表靠食指那側翹起。','把靠食指那側放低，讓拇指背面整個貼平。','拇指旋轉的偏差與修正沒有讀到來源，由手指 PA 的規則推得，放射師確認（2026-12-24）。',
     ['外側比較凹，要注意。','靠食指那側翹起來了。','那一側放低，背面貼平。'],'out out both',{poseFrom:{turn:158},fault:'靠食指側翹起 → 放低',pass:'拇指背面貼平',view:'high',tags:'tip'}],
    ['內側凹度大','內側比較凹代表什麼？','內側就是靠食指那側。內側凹度較大，代表外側翹起。','把外側放低，讓拇指背面整個貼平。','拇指旋轉的偏差與修正沒有讀到來源，由手指 PA 的規則推得，放射師確認（2026-12-24）。',
     ['換靠食指那側比較凹。','代表外側翹起來了。','外側放低，背面貼平。'],'in in both',{poseFrom:{turn:202},fault:'外側翹起 → 放低',pass:'拇指背面貼平',view:'high',tags:'tip'}],
    ['拇指翹起','拇指沒貼平會怎樣？','標準是 IP 和 MCP 的間隙打開。拇指翹起，間隙會關閉，指骨變短。','請病人放鬆，讓拇指背面整根貼在偵測板上。','',
     ['拇指翹著，沒有貼到板子。','間隙關起來，指骨會變短。','放鬆，整根拇指貼平。'],'ip mcp ip',{poseFrom:{sag:24},fault:'拇指翹起 → 貼平',pass:'整根貼平，間隙打開',view:'side',tags:'j2 tip',tagSide:-1}],
    ['涵蓋第一掌骨','拇指要拍到哪裡？','從指尖拍到整根第一掌骨，第一腕掌關節也要在片內。','掌骨底切掉，就把照野往手腕側放寬。','本片第一腕掌關節靠近片緣，大多角骨沒有完整入片。',
     ['掌骨底切掉了。','拇指要拍到整根第一掌骨。','照野往手腕側放寬。'],'tip mc cmc',{poseFrom:{bottom:.032},fault:'掌骨底切掉 → 放寬',pass:'指尖到第一腕掌關節',field:1,view:'front',tags:'tip j0'}],
    ['中心在 MCP','拇指的中心在哪裡？','本課採第一掌指關節，射束垂直偵測板。','中心跑到 IP，就往手腕側移到 MCP。','Clark’s 寫第一掌骨基部，教科書轉載寫第一掌指關節。本課依使用者 2026-12-23 決定採後者。',
     ['中心跑到 IP 了。','往手腕側找下一個關節。','中心移到 MCP。'],'ip mcp mcp',{poseFrom:{aim:1},fault:'中心在 IP → 移到 MCP',pass:'中心對準 MCP',beam:1,field:1,view:'angle',tags:'j2 j1'}],
    ['IP 關節','拇指有幾個指間關節？','拇指只有兩節指骨，所以只有一個指間關節，叫做 IP。','IP 間隙關閉，先看拇指有沒有彎或翹起。','',
     ['從拇指的指尖往下找。','拇指只有一個指間關節。','間隙要打開。'],'tip ip ip',{view:'front',tags:'tip j2'}],
    ['MCP 關節','MCP 旁邊的小圓骨是什麼？','MCP 掌側有兩顆種子骨。正位時，分別在關節的兩側。','不要把種子骨當成骨片。邊緣圓滑、位置對稱，是種子骨的線索。','骨模沒有種子骨，請看原片。',
     ['這是第一掌指關節。','旁邊小小圓圓的是種子骨。','兩側各一顆，不是骨片。'],'mcp ses1 ses2',{view:'front',tags:'j1'}],
    ['第一腕掌關節','拇指根部的關節在哪裡？','第一掌骨底和大多角骨之間，就是第一腕掌關節。','懷疑掌骨底受傷，這個關節一定要入片。','本片這個關節和手掌重疊，下緣靠近片緣。',
     ['沿著第一掌骨往下找。','這裡是第一腕掌關節。','懷疑掌骨底受傷，要拍到它。'],'mc cmc edge',{view:'front',tags:'b0 j0'}],
    ['其他手指不重疊','手掌會擋到拇指嗎？','手掌軟組織容易疊在第一掌骨底。重疊越少，關節越清楚。','請病人用另一手把其他手指往後拉開，手不要進照野。','拉開的做法依 Clark’s 與教科書轉載。本片掌骨底仍有手掌重疊。',
     ['手掌蓋住了第一掌骨底。','關節會看不清楚。','另一手把手指往後拉開。'],'hand cmc cmc',{poseFrom:{curl:.55},fault:'手指擋住 → 往後拉開',pass:'手指離開拇指',view:'front',tags:'f2 tip',compare:four,scale:1.45,shiftX:.02}],
    ['AP 與 PA 的差別','做不到 AP 怎麼辦？','AP 時拇指背面貼板，離偵測板最近。PA 時拇指離板較遠，影像較不清楚。','AP 做不到才改 PA，並註明投照方向。','',
     ['標準是拇指背面貼板。','做不到 AP，才改用 PA。','這是 PA，拇指離板比較遠。'],'tip both both',{pose:{turn:0,roll:8,lift:.012},poseFrom:{turn:180,roll:45,lift:0},neutral:1,edge:0,fault:'AP：背面貼板',pass:'PA：拇指離板較遠',view:'high',tags:'tip'}],
    ['移動與骨紋','怎麼確認沒有移動？','第一掌骨的骨小樑和皮質邊緣要清楚。','這個姿勢很難維持。手臂先撐好，再請病人別動。','移動模糊只有一個來源。曝光要看曝光指標。',
     ['先看骨小樑清不清楚。','再看皮質的邊緣。','都糊掉，手臂先撐好。'],'grain cortex grain',{view:'front',tags:'b0 b1'}],
    ['側標與側位對照','正位和側位怎麼一起看？','近端指骨有一條外傷線，正位和側位都要找。這張片看不到側標。','兩張都核對側標與醫囑。片上沒有側標，左右不推定。','兩張片來自同一個病例，保留原方向，不直接量距離。',
     ['近端指骨有一條外傷線。','到側位片，再找一次。','側標和醫囑也要核對。'],'break break tip',{view:'front',tags:'b1'}]
  ];
  const thumbObl=[
    ['太像正位','兩側一樣凹代表什麼？','標準約 45°，一側較凹，另一側較直。兩側凹度相等，就是太像正位。','拇指側翹起來會變成這樣。把手掌放平。','拇指斜位的旋轉判讀沒有讀到來源，由手指斜位的規則推得，放射師確認（2026-12-24）。',
     ['兩側一樣凹，太像正位。','多半是拇指側翹起來了。','手掌放平，拇指就會斜。'],'tpp tpp tpal',{poseFrom:{turn:16},fault:'太像正位 → 手掌放平',pass:'約 45°',view:'high',tags:'f1 f5',compare:four}],
    ['太像側位','掌側凹、背側直代表什麼？','掌側凹、背側直，就是太像側位。','手掌拱起會變成這樣。把手掌放平。','拇指斜位的旋轉判讀沒有讀到來源，由手指斜位的規則推得，放射師確認（2026-12-24）。',
     ['掌側凹、背側直，太像側位。','多半是手掌拱起來了。','手掌放平，退回四十五度。'],'tpal tdor tpal',{poseFrom:{turn:76,curl:.35},fault:'太像側位 → 手掌放平',pass:'約 45°',view:'high',tags:'f1 f5',compare:four}],
    ['拇指下垂','拇指沒撐住會怎樣？','標準是 IP 和 MCP 的間隙打開。拇指下垂，間隙會關閉。','拇指和偵測板之間有空隙，就用墊子撐平。','',
     ['拇指往板子垂下去了。','間隙會跟著關起來。','墊子撐住，拇指保持平行。'],'tip1 tmcp tip1',{poseFrom:{yaw:18,pad:0},pose:{pad:1,lift:.012},fault:'拇指下垂 → 撐平',pass:'拇指和板子平行',view:'side',tags:'j2 tip',tagSide:-1,hold:1}],
    ['涵蓋第一掌骨','斜位要拍到哪裡？','從指尖拍到整根第一掌骨，第一腕掌關節也要在片內。','掌骨底切掉，就把照野往手腕側放寬。','本片是全手片，照野比單拍拇指大。',
     ['掌骨底切掉了。','整根第一掌骨都要拍到。','照野往手腕側放寬。'],'ttip tends tcmc',{poseFrom:{bottom:.032},fault:'掌骨底切掉 → 放寬',pass:'指尖到第一腕掌關節',field:1,view:'front',tags:'tip j0'}],
    ['中心在 MCP','斜位的中心在哪裡？','中心在第一掌指關節，射束垂直偵測板。','中心跑到 IP，就往手腕側移到 MCP。','本片中心在手掌，不在拇指。',
     ['中心跑到 IP 了。','往手腕側找下一個關節。','中心移到 MCP。'],'tip1 tmcp tmcp',{poseFrom:{aim:1},fault:'中心在 IP → 移到 MCP',pass:'中心對準 MCP',beam:1,field:1,view:'angle',tags:'j2 j1'}],
    ['IP 關節','斜位的 IP 看得到嗎？','看得到。斜位時關節面會斜，間隙比正位窄一點。','間隙完全關閉，先看拇指有沒有彎或下垂。','間隙比正位窄為觀察本片所得，放射師確認（2026-12-24）。',
     ['從拇指的指尖往下找。','這裡是拇指的 IP。','間隙要看得到。'],'ttip tip1 tip1',{view:'front',tags:'tip j2'}],
    ['MCP 關節','斜位的種子骨在哪裡？','本片在 MCP 靠食指那側看得到種子骨。','邊緣圓滑是種子骨的線索，不要當成骨片。','骨模沒有種子骨，請看原片。',
     ['這是第一掌指關節。','旁邊圓圓的是種子骨。','不要把它當成骨片。'],'tmcp ses ses',{view:'front',tags:'j1'}],
    ['第一腕掌關節','斜位可以看拇指根部嗎？','可以。第一掌骨底和大多角骨之間就是第一腕掌關節。','懷疑掌骨底受傷，這個關節一定要入片。','',
     ['沿著第一掌骨往下找。','這裡是第一腕掌關節。','間隙和骨邊緣都要看。'],'tmc tcmc tcmc',{view:'front',tags:'b0 j0'}],
    ['拇指外展','拇指要張開多少？','拇指略外展，和食指分開，軟組織才不會重疊。','請病人把虎口張開一點，拇指長軸對齊偵測板。','外展角度沒有固定數字，3D 角度為示意。',
     ['拇指靠著食指，會疊在一起。','虎口沒有張開。','拇指往外張開一點。'],'web web web',{poseFrom:{abd:14},fault:'拇指併攏 → 張開',pass:'拇指和食指分開',view:'front',tags:'f1 f2',compare:four,scale:1.45,shiftX:-.02}],
    ['和全手 PA 的關係','為什麼手平放拇指就斜了？','手掌貼平時，拇指自然轉了約 45°。所以全手 PA 上的拇指，就是斜位。','不用另外扭轉拇指。手掌放平就好。','Dartmouth 用全手 PA 當作拇指斜位。',
     ['手掌貼平，不要扭拇指。','四根手指都是正位。','拇指自然就是斜位。'],'tip3 tpp tpp',{view:'high',tags:'f1 f3 f5',compare:four}],
    ['移動與骨紋','拇指糊了先看哪裡？','先看指骨的骨小樑，再看第一掌骨的邊緣。','手腕和前臂都要靠在桌上，請病人別動再曝光。','移動模糊只有一個來源。曝光要看曝光指標。',
     ['先看骨小樑清不清楚。','再看第一掌骨的邊緣。','都糊掉，先把手腕放穩。'],'tgrain tmc tgrain',{view:'front',tags:'b0 b1'}],
    ['側標與正位對照','斜位和正位怎麼分？','斜位一側較凹，正位兩側相等。本片左上有 Sin 側標，是左手。','核對側標與醫囑，再和拇指 AP 一起看。','拇指 AP 來自另一位病人，只比形狀，不比大小。',
     ['先找側標，這張是左手。','斜位的拇指，一側較凹。','再和正位片比一次。'],'mark tpal tpal',{view:'front',tags:'f1',compare:four}]
  ];
  const thumbLat=[
    ['太像斜位','兩側都凹代表什麼？','標準是背側較直，掌側較凹。兩側都有凹度，就是還太斜。','把手掌拱起，拇指外側貼到偵測板。','拇指側位的旋轉判讀沒有讀到來源，由手指側位的規則推得，放射師確認（2026-12-24）。',
     ['兩側都凹，還太斜。','標準是背側直，掌側凹。','手掌拱起，拇指外側貼板。'],'dor pal dor',{poseFrom:{turn:55,curl:.05,roll:55},fault:'太像斜位 → 手掌拱起',pass:'拇指外側貼板',view:'high',tags:'f1',compare:four}],
    ['轉過頭','轉過頭要看什麼？','正側位時，兩顆種子骨會疊在一起。分開了，就是沒有轉正。','指甲如果開始朝下，就是轉過頭，往回退。','種子骨重疊來自 Kennedy 2016，用在第一腕掌關節側位。轉向為推得，放射師確認（2026-12-24）。',
     ['先看種子骨有沒有疊好。','分開了，就是沒有轉正。','指甲朝下，就往回退。'],'ses ses ses',{poseFrom:{turn:116},fault:'轉過頭 → 退回',pass:'拇指外側貼板',view:'high',tags:'f1',compare:four}],
    ['拇指彎曲','拇指彎著可以拍嗎？','標準是 IP 和 MCP 的間隙打開，拇指伸直。','請病人把拇指伸直。會痛就不要硬扳。','',
     ['拇指彎著，間隙不好看。','遠端指骨也會斜掉。','拇指伸直，整根貼平。'],'ip mcp ip',{poseFrom:{bend:42},fault:'拇指彎曲 → 伸直',pass:'伸直貼平',view:'front',tags:'j2 tip'}],
    ['涵蓋第一掌骨','側位要拍到哪裡？','從指尖拍到整根第一掌骨，第一腕掌關節也要在片內。','掌骨底切掉，就把照野往手腕側放寬。','本片第一腕掌關節靠近片緣，大多角骨沒有完整入片。',
     ['掌骨底切掉了。','整根第一掌骨都要拍到。','照野往手腕側放寬。'],'tip mc cmc',{poseFrom:{bottom:.032},fault:'掌骨底切掉 → 放寬',pass:'指尖到第一腕掌關節',field:1,view:'front',tags:'tip j0'}],
    ['中心在 MCP','側位的中心在哪裡？','中心在第一掌指關節，射束垂直偵測板。','中心跑到 IP，就往手腕側移到 MCP。','',
     ['中心跑到 IP 了。','往手腕側找下一個關節。','中心移到 MCP。'],'ip mcp mcp',{poseFrom:{aim:1},fault:'中心在 IP → 移到 MCP',pass:'中心對準 MCP',beam:1,field:1,view:'angle',tags:'j2 j1'}],
    ['IP 關節','側位怎麼分背側和掌側？','指甲在背側。本片指甲朝左，所以左邊是背側，右邊是掌側。','先分清楚背側和掌側，再描述骨片的位置。','',
     ['指甲在這邊，是背側。','往下找到拇指的 IP。','間隙要打開。'],'nail ip ip',{view:'front',tags:'tip j2'}],
    ['MCP 與種子骨','種子骨在側位長什麼樣？','側位時，兩顆種子骨在 MCP 的掌側，疊在一起。','疊在一起，代表接近正側位。','種子骨重疊來自 Kennedy 2016。骨模沒有種子骨，請看原片。',
     ['這是第一掌指關節。','種子骨在掌側這邊。','兩顆疊好，就是正側位。'],'mcp ses ses',{view:'front',tags:'j1'}],
    ['第一腕掌關節','側位的拇指根部看哪裡？','第一掌骨底和大多角骨之間，就是第一腕掌關節。','懷疑掌骨底受傷，這個關節一定要入片。','Clark’s 特別提醒掌骨底受傷時要包含這個關節。',
     ['沿著第一掌骨往下找。','這裡是第一腕掌關節。','懷疑掌骨底受傷，要拍到它。'],'mc cmc cmc',{view:'front',tags:'b0 j0'}],
    ['手掌拱起','手掌為什麼要拱起來？','手掌貼平時，拇指是斜的。手掌拱起，拇指才會轉到側位。','手指彎起，指尖撐著偵測板，手掌自然拱起。','',
     ['手掌貼平，拇指是斜的。','手指彎起，指尖撐著板子。','手掌拱起，拇指就變側位。'],'palm palm dor',{poseFrom:{turn:45,roll:45,curl:0},fault:'手掌貼平 → 拱起',pass:'拇指轉到側位',view:'high',tags:'f1 f5',compare:four}],
    ['外傷不硬扳','拇指受傷怎麼拍側位？','本片近端指骨有一條外傷線。受傷時，先不要勉強轉拇指。','病人不能轉，就改變射束或整隻手的位置，依院規處理。','改變射束為推得，放射師確認（2026-12-24）。',
     ['近端指骨有一條外傷線。','受傷會痛，不要硬轉拇指。','整隻手一起調，依院規做。'],'break break break',{view:'front',tags:'b1'}],
    ['移動與骨紋','側位糊了先看哪裡？','先看第一掌骨的骨小樑，再看背側皮質邊緣。','手掌拱著很容易晃。手腕先撐好，請病人別動。','移動模糊只有一個來源。曝光要看曝光指標。',
     ['先看骨小樑清不清楚。','再看皮質的邊緣。','都糊掉，手腕先撐好。'],'grain cortex grain',{view:'front',tags:'b0 b1'}],
    ['側標與正位對照','側位和正位怎麼一起看？','同一條外傷線，側位和正位都要找到。這張片看不到側標。','兩張都核對側標與醫囑。片上沒有側標，左右不推定。','兩張片來自同一個病例，保留原方向，不直接量距離。',
     ['側位上找到外傷線。','到正位片，再找一次。','側標和醫囑也要核對。'],'break break tip',{view:'front',tags:'b1'}]
  ];
  // Text follows the film height, because single-finger films are tall and narrow.
  function drawMarks({t,u,W,H,stroke,circle,drawLabel,mint,amber,navy}){
    const step=u<.25?0:u<.75?1:2,color=step===1?amber:mint,size=Math.min(H*.032,W*.105),line=Math.max(3,H/420);
    for(const [name,x,y,lx,ly,rx,ry] of t.marks[step]){
      const half=[...name].reduce((n,c)=>n+(c.charCodeAt(0)<256?.6:1),0)*size/2+size*.3;
      const tx=Math.max(half,Math.min(W-half,lx)),ty=Math.max(size,Math.min(H-size,ly));
      if(rx){
        const path=new Path2D();path.ellipse(x,y,rx,ry,0,0,2*Math.PI);stroke(path,color,line,[3*line,1.8*line]);
        const a=Math.atan2((ty-y)/ry,(tx-x)/rx);
        stroke('M'+(x+rx*Math.cos(a))+' '+(y+ry*Math.sin(a))+'L'+tx+' '+ty,color,line*.8);
      }else{stroke('M'+x+' '+y+'L'+tx+' '+ty,color,line*.8);circle(x,y,line*1.8,navy,line*.7,color)}
      drawLabel(tx,ty,name,color,navy,size);
    }
  }
  const criteria='本課原片當作標準來看，偏差用 3D 示範。';
  const lessons=[
    ['finger_pa','手指 PA','Finger PA',fingerPa,PA,3,'handPa','handObl','看斜位',['camosun','dartmouth','clark','fpa'],'掌面貼板','PA','先看兩側凹度和關節間隙，再逐根核對第 2 到第 5 指。'],
    ['finger_oblique','手指斜位','Finger Oblique',fingerObl,OBL,3,'handObl','handPa','看 PA',['camosun','dartmouth','ce4rt','fobl'],'手轉約 45°','Oblique','先判斷轉太少或轉太多，再逐根核對第 2 到第 5 指。'],
    ['finger_lateral','手指側位','Finger Lateral',fingerLat,RD,2,'indexLat','fan','看左手扇形側位',['camosun','dartmouth','clark','flat'],'單指伸直','Lateral','先確認正側位，再記住每一根手指要哪一側朝下。'],
    ['thumb_ap','拇指 AP','Thumb AP',thumbAp,TAP,1,'thumbAp','thumbLat','看側位',['dartmouth','clark','ce4rt','tap'],'拇指背面貼板','AP','先看兩側凹度，再確認整根第一掌骨和第一腕掌關節。'],
    ['thumb_oblique','拇指斜位','Thumb Oblique',thumbObl,TOB,1,'handPa','thumbAp','看拇指 AP',['dartmouth','ce4rt','tobl'],'手掌貼平','Oblique','手掌貼平，拇指自然就是斜位。用全手 PA 上的拇指來看。'],
    ['thumb_lateral','拇指側位','Thumb Lateral',thumbLat,TLAT,1,'thumbLat','thumbAp','看 AP',['dartmouth','clark','kennedy','tlat'],'拇指外側貼板','Lateral','先看背側直、掌側凹，再用種子骨確認正側位。']
  ];
  const film=key=>{const [file,width,height,filmTitle,,filmAlt]=films[key];return {src:'assets/'+file,width,height,filmTitle,filmAlt}};
  for(const [id,title,en,rows,base,digit,main,pair,button,keys,poseName,short,overview] of lessons){
    const used=[...new Set(rows.map(r=>r[7].film).filter(Boolean))],credits=[...new Set([main,pair,...used].map(k=>films[k][4]))];
    const extra=Object.fromEntries(used.map(k=>[k,film(k)])),hand=id.startsWith('thumb')?'左手拇指':'左手手指';
    const frame={finger_oblique:{endScale:1.25,endZ:.034},thumb_oblique:{endScale:1.4,endX:-.035},thumb_lateral:{endScale:1.4,endX:-.035,endZ:.03},thumb_ap:{endScale:1.3,endX:.02,endZ:.03,edge:1,rest:[1,2,3,4,5]}}[id];
    const topics=rows.map(([name,question,check,action,note,lines,marks,o],i)=>({
      ...frame,...o,id:id+'_'+String(i+1).padStart(2,'0'),name,en,question,check,action,lines,
      note:note+(note.includes('放射師確認')?'':'待放射師審訂。'),digit:o.digit||digit,pose:{...base,...o.pose},poseName:hand+' · '+poseName,
      tags:(o.tags||'').split(' ').filter(Boolean),layer:50,mode:o.fault&&!o.neutral?'criteria':'inspect',
      marks:marks.split(' ').map(k=>[points[o.film||main][k]]),
      group:['criteria','digits','review'][+(i>4)+(i>8)],motionSec:o.poseFrom?({thumb_ap_05:1.17,thumb_oblique_05:1.17,thumb_lateral_05:1.17}[id+'_'+String(i+1).padStart(2,'0')]||1.3):undefined,
      from:o.fault&&!o.neutral?'偏差':'觀察',to:o.fault&&!o.neutral?'標準':'核對',label:'觀察順序',key:name,left:hand+'骨模 · 未配準',
      badLabel:o.fault&&!o.neutral?o.fault.split(' → ')[0]:undefined,passLabel:o.pass,
      draftSeconds:Math.ceil(lines.flat().join('').length/4)+2,refs:[...keys,films[o.film||main][4]]
    }));
    const a=film(main),b=film(pair);
    App.registerExam(id,{id,title,en,model:'finger',captionDraft:!window.XraySubtitles?.[id],position:'坐姿示範',overview:overview+criteria,
      filmTitle:a.filmTitle,filmSrc:a.src,filmWidth:a.width,filmHeight:a.height,filmAlt:a.filmAlt,films:extra,
      // Chapters about one finger may bring their own film. Decode them before the lesson opens.
      async prepareFilm(){
        await Promise.all(Object.values(extra).map(async f=>{
          if(f.image)return;
          const image=new Image();image.src=App.resolveSrc(f.src);await image.decode();
          if(image.naturalWidth!==f.width||image.naturalHeight!==f.height)throw Error('image dimensions');
          f.image=image;
        }));
      },
      rawNote:'Wikimedia Commons · 作者與授權見資料來源',
      refFilm:'原片來自 Wikimedia Commons，保留原方向與側標。中指、小指與拇指的單指片由多格圖裁開，只切格子，沒有改像素、方向與比例，並沿用原授權。外傷病例當作地標教材，不代表正常影像。',
      refModel:'BodyParts3D 左手 27 塊骨，CC BY 4.0。手指攤平、彎曲與轉動是示意姿勢，沒有種子骨、指甲與軟組織，和原片未配準。',
      reviewNote:'放射師已確認的項目標在各章，其餘內容待放射師審訂。',
      references,sourceLinks:[...keys,...credits,'model'],allRefKeys:[...keys,...credits,'model'],layers:['骨色','分色','聚焦'],
      viewLabels:{front:'投照方向',back:'板子側看',angle:'斜看',side:'側面看',high:'指尖看'},
      comparison:{src:b.src,width:b.width,height:b.height,current:a.filmTitle,other:b.filmTitle,button,
        title:a.filmTitle+' 與 '+b.filmTitle,note:'保留各片原方向，比例未校正。不直接量距離。'},
      groups:[{id:'criteria',label:'Criteria 與修正'},{id:'digits',label:'逐一核對'},{id:'review',label:'品質與對照'}],topics,
      drawProjection:drawMarks
    });
  }
})(window.XrayApp);
