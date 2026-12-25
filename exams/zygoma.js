// Zygomatic arches, bilateral submentovertex. Film coordinates are pixels of the original file.
(function (App) {
  const references = {
    zygoma_smv:['Andrew Murphy · Radiopaedia rID 48597','https://radiopaedia.org/cases/48597'],
    zygoma_smv_license:['CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    skull_smv:['Badki 等 2023 · Cureus 15(2):e35186，圖 5','https://pmc.ncbi.nlm.nih.gov/articles/PMC10030065/'],
    r101:['Radiography101 · 顴弓擺位','https://radiography101.org/articles/zygomatic-arch-xray-positioning'],
    gate:['Clinical Gate · 頭顱與顏面骨擺位','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    zygoma_smv:{
      side:['側標 L',577,138,540,60,100],
      arch:['右側顴弓',66,290,190,330,130],
      zygoma:['右側顴骨',110,150,70,80,150],
      ramus:['右側下顎枝',95,300,230,270,140],
      left:['左側顴弓',474,250,380,320,170],
      fracture:['左側顴弓骨折',474,250,380,320,150],
      rear:['右側顳骨端',74,335,190,345,76],
    },
  };
  const faults = {
    zygoma_smv_tilt:['兩側顴弓露出一樣多','右側被擋，頭頂歪向右 → 頭頂扶正','左側被擋，頭頂歪向左 → 頭頂扶正'],
    zygoma_smv_rotation:['中線直，兩側對稱','下巴偏向病人右側 → 往左轉回','下巴偏向病人左側 → 往右轉回'],
  };
  const single = {
    zygoma_smv_ioml:['頭還沒仰夠','IOML 平行於板'],
    zygoma_smv_extension:['仰頭不足','IOML 平行於板'],
    zygoma_smv_stiff:['脖子仰不夠','射束垂直於 IOML'],
  };
  const pairs = {zygoma_smv_review:[[112,430,200],[637,440,200],[178,577,190]]}; // the skull SMV

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    zygoma_smv:[
      ['marker','方向與側標','Direction and marker','position','side',['side','zygoma','arch'],
        '畫面左邊是病人的哪一側？','側標 L 在畫面右邊，所以畫面左邊是病人右側。射束從下巴下方進，從頭頂出。','曝光前先核對醫囑和側標。先看側標，再看兩側顴弓。',
        '本課依院內常規用雙側 SMV。原片沒有翻轉。',['zygoma_smv','gate','r101'],
        ['先看側標，這邊是左側。','另一邊就是右側。','右側的顴弓在這裡。']],
      ['safety','先排除頸椎外傷','Neck safety','position','front',['arch','left','ramus'],
        '可以請病人後仰嗎？','頸椎外傷還沒排除，就不要做。不可強迫病人後仰。','先問外傷史，看醫囑。有疑慮就停下來，回報醫師。後仰時疼痛，也要停。',
        '這位病人是 25 歲男性，臉部被打。',['r101','zygoma_smv'],
        ['先問外傷史，看醫囑。','頸椎沒排除，就不後仰。','後仰會痛，也要停。']],
      ['center','中心：兩側顴弓中間','Centring','position','front',['arch','left','zygoma'],
        '中心要對哪裡？','射束垂直於 IOML。中心在兩側顴弓中間，下巴聯合下方約 4 公分。','先找下巴聯合，往下量約 4 公分，在中線對中心。再確認兩側顴弓都在照野內。',
        '中心點在片上看不出來，要在現場確認。',['gate','r101'],
        ['先找兩側的顴弓。','中心在兩側的中間。','下巴聯合下方約 4 公分。']],
      ['ioml','IOML 平行於板','Infraorbitomeatal line','position','side',['zygoma','arch','ramus'],
        '頭要仰到什麼程度？','IOML 是眶下緣到外耳道的連線。它要平行於板。','頭頂靠板，從側面看 IOML。還沒平行，就請病人再慢慢後仰。',
        '這個姿勢很不舒服。先準備好設備，再請病人後仰。',['gate','r101'],
        ['IOML 是眶下緣到外耳道的連線。','先備好設備，再後仰。','仰到 IOML 平行於板。']],
      ['extension','仰頭不足：顴弓變形','Neck not extended enough','fault','side',['arch','zygoma','ramus'],
        '顴弓看起來變形或被擋住？','標準是兩側顴弓完整露出。變形或被擋，先查有沒有仰頭不足。','能安全後仰，才請病人再仰。做不到就停，不要強迫。',
        '偏差的樣子只有 Radiography101 一個來源。骨模量的是頦部和額骨的距離，仰頭不足時，頦部會退到後方。',['r101'],
        ['顴弓變形，先查仰頭。','能安全後仰，才再仰。','仰到 IOML 平行於板。']],
      ['tilt','側傾：一側顴弓被擋','Tilt','fault','front',['zygoma','arch','left'],
        '兩側顴弓露出一樣多嗎？','標準是兩側顴弓都沒被擋住。右側被顱骨擋住，是頭頂歪向病人右側。左側被擋，是頭頂歪向病人左側。','把頭頂扶正，讓正中矢狀面垂直於板。',
        '偏差方向由骨模推得，放射師同意採用。骨模的顴弓貼近顱骨外緣，原片上露得比較開。',['gate','r101']],
      ['rotation','旋轉，還是真的受傷','Rotation or injury','fault','front',['ramus','arch','left'],
        '左右不對稱，一定是擺位嗎？','先看中線。中線斜一邊，是頭轉了。中線是直的，卻只有一側顴弓不同，要想到受傷。','頭轉了，就往反方向轉回，讓中線和片子邊緣平行。懷疑受傷，照實記錄，由醫師判讀。',
        '這張片左側顴弓骨折，所以左右不對稱。',['r101','gate','zygoma_smv']],
      ['stiff','脖子仰不夠，改用射束補','Limited neck extension','fault','side',['zygoma','arch','ramus'],
        '病人仰不到位，怎麼辦？','標準是射束垂直於 IOML。頭仰不夠，IOML 就沒有平行於板。','不要強迫後仰。頭停住，轉射束，讓它垂直於 IOML。',
        '只有 Clinical Gate 一個來源。頭顱 SMV 課也用同一個做法。',['gate'],
        ['仰不夠，IOML 就沒有平行。','不要強迫，頭停住。','轉射束，讓它垂直於 IOML。']],
      ['arch','顴弓：從顴骨到顳骨端','Tracing the arch','anatomy','front',['zygoma','arch','rear'],
        '顴弓怎麼順著看？','顴弓從前面的顴骨開始，往後接到顳骨。線條要連續。','先找顴骨，沿著顴弓往後走，看到顳骨端。',
        '畫面上方是前面。右側是這張片的標準側。顳骨端靠近照野下緣，只標大概位置。',['zygoma_smv','gate'],
        ['先找前面的顴骨。','沿著顴弓往後看。','走到後面的顳骨端。']],
      ['compare','左右比較：左側骨折','Compare the two sides','anatomy','front',['arch','fracture','zygoma'],
        '兩側顴弓有什麼不同？','右側的線條連續。左側中斷、錯位，是骨折。','先看完整的一側，再看另一側。骨緣中斷或凹陷，就照實記錄，由醫師判讀。',
        '骨折位置由放射師確認。左側不能拿來當標準。',['zygoma_smv','r101'],
        ['先看右側，線條連續。','再看左側，這裡有骨折。','兩側都要從顴骨往後看。']],
      ['detail','骨緣、清晰度與照野後端','Sharpness and field edge','anatomy','front',['rear','arch','zygoma'],
        '顴弓的後端有切到嗎？','顴弓的前後端都要在照野裡。骨緣要清楚。','先看後端，再沿著骨緣往前看。邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '這張片的顴弓後端很靠近照野下緣。照野再低一點會比較安全。',['gate','r101','zygoma_smv'],
        ['先看後端，離片邊很近。','再看顴弓的骨緣。','往前看到顴骨。']],
      ['review','和頭顱 SMV 對照','Compare with the skull SMV','anatomy','front',['arch','left','ramus'],
        '頭顱 SMV 也看得到顴弓嗎？','兩個投照的頭位一樣。顴弓片的照野對準顴弓，頭顱 SMV 要看整個顱底。','先在顴弓片找到顴弓，再切到局部放大看頭顱 SMV。',
        '兩張片來自不同作者，不是同一組影像。另外有切線位，兩個來源對下巴傾斜方向的寫法相反，本課不教。',['zygoma_smv','skull_smv','r101','gate'],
        ['先比右側的顴弓。','再比左側的顴弓。','最後看下顎骨的位置。']],
    ],
  };

  const setup = {
    zygoma_smv:{
      width:630,height:374,label:'顴弓 SMV',position:'頭頂靠板，射束垂直 IOML',caption:'從下方看',
      viewLabels:{front:'下方（射束方向）'},seen:{front:'從下方看'},
      overview:'先排除頸椎外傷，再確認 IOML 和中心，用兩側顴弓露出的多少和中線判斷偏差，最後順著顴弓看骨緣。',
      rawNote:'Andrew Murphy · Radiopaedia rID 48597 · CC BY-NC-SA 3.0 · 公開 PNG',
      refFilm:'25 歲男性，臉部被打。左側顴弓骨折，右側當標準側。側標是 L。射束角、中心與體位沒有紀錄。',
      review:'標準、題目、修正方向、原片標記與配音稿已由放射師確認（2026-12-24），同日定稿。',
      links:['zygoma_smv','zygoma_smv_license','skull_smv','model'],
      comparison:{
        src:'assets/skull_smv_film.jpg',width:750,height:703,other:'頭顱 SMV',current:'顴弓 SMV',order:['current','other'],
        button:'兩張 SMV 對照',title:'顴弓 SMV 與頭顱 SMV 對照',note:'兩張片來自不同作者，不是同一組影像。各片顯示倍率獨立。',
      },
    },
  };
  App.registerFaceExams({setup,lessons,marks,faults,single,pairs,references});
})(window.XrayApp);
