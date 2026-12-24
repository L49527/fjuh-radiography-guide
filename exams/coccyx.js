// Coccyx AP axial and lateral. Both films show one patient, Radiopaedia rID 66293, with a Co1 fracture.
// The lateral film stops below L5, so chapter 04 of that lesson borrows a second patient's film for the range.
(function(App){
  const references={
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 31 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=31'],
    r101:['Radiography 101 · 薦骨與尾骨擺位','https://radiography101.org/articles/sacrum-coccyx-positioning'],
    clark:["Clark’s Positioning · 脊椎章，尾骨",'https://doctorlib.org/medical/clarks-positioning/6.html'],
    apText:['RadTechOnDuty · 尾骨 AP，教科書轉載','https://www.radtechonduty.com/2014/12/x-ray-of-coccyx-ap-axial-projection.html'],
    latText:['RadTechOnDuty · 薦尾骨側位，教科書轉載','https://www.radtechonduty.com/2015/01/sacrum-and-coccyx-x-ray-lateral-position.html'],
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 12、46 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=46'],
    film:['Daniel J Bell · Radiopaedia · rID 66293','https://doi.org/10.53347/rID-66293'],
    nc:['CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    range:['Jmarchn · 尾骨側位，另一位病人','https://commons.wikimedia.org/wiki/File:X-ray_of_coccyx_fracture.jpg'],
    sa:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  const films={
    ap:{src:'assets/coccyx_ap_film.png',width:630,height:427,title:'尾骨正面片 · 第一尾椎骨折病例',alt:'尾骨與骨盆正面片，尾骨尖在恥骨聯合上方，無側標。'},
    lat:{src:'assets/coccyx_lat_film.png',width:494,height:630,title:'尾骨側位 · 同一位病人',alt:'薦尾骨側位片，前方在畫面右側，上段薦骨未入片，無側標。'},
    range:{src:'assets/coccyx_range_film.jpg',width:891,height:820,title:'薦尾骨側位 · 另一位病人',alt:'薦尾骨側位片，可見第五腰椎到尾骨，前方在畫面右側，無側標。'}
  };
  // [label, x, y, label x, label y, rx, ry] in each film's own pixels. "區" marks an area, not an exact edge.
  const points={
    ap:{
      coc:['尾骨區',283,198,170,170,27,42],tip:['尾骨尖',284,234,390,225,18,8],gap:['尾骨節間',284,211,410,185,18,7],
      sym:['恥骨聯合',290,300,300,385,13,34],top:['恥骨上緣',290,270,420,340,34,9],sac:['薦骨',272,95,150,45,62,42],
      wallR:['骨盆側壁',134,200,75,265,14,34],wallL:['對側側壁',432,200,515,265,14,34],
      holeR:['閉孔',178,290,75,360,42,34],holeL:['對側閉孔',395,290,520,360,38,34],
      gas:['腸氣',316,155,410,95,12,19],gas2:['腸氣',240,149,140,110,13,12]
    },
    lat:{
      sac:['薦骨',165,265,330,190,58,52],joint:['薦尾交界',104,398,250,350,24,14],co1:['第一尾椎',112,462,270,450,32,62],
      frac:['骨折線',103,432,255,405,19,30],gap:['尾骨節間',133,522,285,500,22,14],tip:['尾骨尖區',192,556,330,590,30,18],
      coc:['尾骨',135,485,300,530,62,92],notch:['大坐骨切跡區',236,288,345,245,76,24],head:['股骨頭區',428,465,400,335,62,84],
      ilium:['髂骨後緣',112,95,250,60,44,62],back:['身體後緣側',42,445,100,315,26,85]
    },
    range:{
      l5:['第五腰椎',578,192,770,110,86,62],sac:['薦骨',395,385,640,480,120,84],coc:['尾骨區',242,672,420,640,48,62],tip:['尾骨尖區',272,745,430,770,34,24]
    }
  };
  // [name, question, check, action, note, [three beats], marks, options]
  const ap=[
    ['投照方向','正面片的射束怎麼走？','標準是仰臥，射束從前面進入，再向足側傾 10°。','側別和投照方向要查原始紀錄，不從影像補標。',
     '來源頁只寫 Frontal，沒寫 AP 或 PA，也沒寫傾角。所以不能把本片當成 10° 的示範。',
     ['這是尾骨的正面片。','仰臥時，射束從前面進來。','再往腳的方向，斜十度。'],'coc tip+sym sac',
     {view:'side',move:'tilt',fault:'垂直 → 向足側 10°',pass:'向足側 10°',rays:true}],
    ['仰臥與屈膝','膝蓋下面為什麼要墊高？','仰臥，身體正中線對齊檯面中線，兩側 ASIS 等高。膝下有支撐。','可耐受時屈膝墊高，減少腰部拱起和骨盆傾斜。疼痛或外傷時不強迫。',
     '姿勢改善無法從影像直接判定，要在現場看。',
     ['平躺伸直腿，腰容易拱起來。','骨盆也會跟著傾斜。','膝蓋下面墊高，腰就會放鬆。'],'sac coc coc',
     {view:'side',wide:true,move:'legs',fault:'腿伸直，腰拱起 → 膝下墊高',pass:'膝下有支撐',focus:['coccyx','sacrum']}],
    ['中心點','中心要對哪裡？','尾骨在照野中央。中心點在正中線，恥骨聯合上緣往頭側約 5 cm。','照野偏向哪一側，就往反方向移回正中線。碰觸定位前先說明並取得同意。',
     'Clark’s 用 15° 時，中心在恥骨聯合上方 2.5 cm。角度和中心要成對使用。',
     [['先找到恥骨聯合的上緣。','再往頭側五公分。'],'照野偏左，就往右移回來。','照野偏右，就往左移回來。'],'top+coc coc coc',
     {view:'front',field:true,moves:['left','right'],corrections:['標準：尾骨在照野中央','照野偏病人左側 → 往右移','照野偏病人右側 → 往左移'],pass:'尾骨在照野中央'}],
    ['照野範圍','整段尾骨都在裡面嗎？','從薦尾交界到尾骨尖，都要在照野內。四邊縮到需要的範圍。','尾骨尖被切就往足側移。上段被切就往頭側移。',
     '單獨照尾骨時，不必包含 L5–S1。',
     ['尾骨要整段在照野裡。','尾骨尖被切掉，就往腳移。','上段被切掉，就往頭移。'],'coc tip sac',
     {view:'front',field:true,moves:['up','down'],corrections:['標準：整段尾骨在照野內','照野偏頭側 → 往足側移','照野偏足側 → 往頭側移'],pass:'整段尾骨在照野內'}],
    ['為什麼向足側傾','射束為什麼要斜？','尾骨在恥骨聯合上方，兩者不重疊。','射束向足側傾 10°。只動射束，病人不動。',
     '左上角小圖是骨模在這個射束下的投影。這副骨模在 10° 時仍有一點重疊，下兩章會再講。',
     ['恥骨在前面，尾骨在後面。','射束垂直，兩個會疊在一起。','射束往腳斜，恥骨影就往下移。'],'sym coc tip+top',
     {view:'side',rays:true,move:'tilt',fault:'垂直射束，恥骨疊到尾骨 → 向足側 10°',pass:'重疊明顯減少'}],
    ['角度不足與反向','重疊了，先查哪裡？','尾骨尖離開恥骨聯合上緣。','先核對中心和旋轉，再查球管角度。不足就加到向足側 10°，方向錯就改回足側。',
     '薦骨 AP 是向頭側 15°，尾骨 AP 是向足側 10°。兩張連續拍時最容易傾錯方向。',
     ['尾骨尖要離開恥骨聯合。','角度不夠會重疊，加到十度。','斜向頭側會更疊，要改往腳斜。'],'tip+top coc+sym tip+top',
     {view:'side',rays:true,moves:['less','wrong'],corrections:['標準：向足側 10°','角度不足 → 加到向足側 10°','傾向頭側 → 改向足側 10°'],pass:'向足側 10°'}],
    ['尾骨彎度大','10° 還重疊怎麼辦？','尾骨和恥骨聯合分開，各節看得到。','彎度較大時，角度可加到向足側 15°。先看側位片或依院規決定。',
     '每個人的尾骨節數和彎度差很多。這副骨模到 15° 才完全分開，不代表每個人都要 15°。',
     ['尾骨彎多少，每個人不一樣。','彎得多，十度可能還會重疊。','這時候，把角度加到十五度。'],'coc tip+top tip',
     {view:'side',rays:true,move:'more',fault:'10° 仍有重疊 → 加到 15°',pass:'尾骨和恥骨分開'}],
    ['骨盆轉向右','恥骨聯合偏右代表什麼？','尾骨對齊恥骨聯合，到骨盆兩側壁的距離相等。','恥骨聯合偏到尾骨右側，代表骨盆轉向右。右側墊高，讓兩側 ASIS 等高。',
     '左右以病人為準。本片沒有側標，圈示只比較畫面兩側。',
     ['恥骨聯合跑到尾骨的右邊。','代表骨盆往右轉了。','把右側墊高，兩側就會等高。'],'coc+sym wallR+wallL coc+sym',
     {view:'front',move:'rotR',fault:'恥骨偏右：骨盆轉向右 → 右側墊高',pass:'尾骨對齊恥骨聯合',tags:['tip','symphysis']}],
    ['骨盆轉向左','恥骨聯合偏左呢？','尾骨對齊恥骨聯合，兩側閉孔大小接近。','恥骨聯合偏到尾骨左側，代表骨盆轉向左。左側墊高，讓兩側 ASIS 等高。',
     '尾骨本身也可能歪。只有尾骨偏、閉孔仍對稱時，不要急著轉病人。',
     ['恥骨聯合跑到尾骨的左邊。','代表骨盆往左轉了。','把左側墊高，兩側就會等高。'],'coc+sym holeR+holeL coc+sym',
     {view:'front',move:'rotL',fault:'恥骨偏左：骨盆轉向左 → 左側墊高',pass:'尾骨對齊恥骨聯合',tags:['tip','symphysis']}],
    ['尾骨節間','一節一節看得到嗎？','尾骨各節之間看得到分界。','節間不開時，先查射束角度，再考慮原本就癒合。',
     '本病例的第一尾椎有骨折，不能當正常尾骨。骨模的尾骨是一整塊，看不到節間。',
     ['先找到最下面那一節。','再往上，看節和節的分界。','看不到分界，可能本來就癒合。'],'tip gap coc',{view:'front',tags:['coccyx']}],
    ['腸氣與膀胱','尾骨被什麼蓋住？','尾骨沒有被腸氣、糞便或膀胱遮住，骨緣銳利。','檢查前請病人先排空膀胱。清腸依醫囑和院規，不因此延誤緊急檢查。停止呼吸再曝光。',
     '吐氣不一定能把腸氣移開，停止呼吸是為了避免模糊。',
     ['尾骨旁邊的黑影是腸氣。','腸氣和膀胱都會蓋住尾骨。',['檢查前，先請病人上廁所。','停止呼吸，再曝光。']],'gas+gas2 gas+coc coc',{view:'front',tags:['coccyx']}],
    ['側位對照','兩張片各看什麼？','正面看左右對齊，側位看前後彎度。兩張是同一位病人、同一次檢查。','先核對兩張片的病人和日期，再對照同一節尾骨。',
     '第一尾椎骨折為病例作者的判讀。',
     ['換看同一位病人的側位片。','側面看的是前後彎度。','這位病人第一尾椎有骨折。'],'sac coc frac',{view:'front',film:'other',move:'toLateral',fault:'正面 → 側面',pass:'側位方向',tags:['coccyx']}]
  ];
  const lat=[
    ['側位方向','前後怎麼分？','薦骨和尾骨在身體背側。本片的背側在畫面左邊。','側別要查原始紀錄。本片沒有側標，不補標。',
     '上方偏右的 4796 標籤是來源原圖就有的，不是側標。',
     ['先找薦骨，再往下找尾骨。','尾骨在背側，畫面的左邊。','右邊是前面，看得到股骨頭。'],'sac+coc back+coc head',
     {view:'front',move:'fromAP',fault:'正面 → 轉成側面',pass:'側位方向',tags:['coccyx']}],
    ['側臥與屈膝','側躺怎麼躺得穩？','側臥，肩膀和髖部上下對齊，膝和髖微彎。','屈膝屈髖增加支撐，雙手放在枕頭上。左側或右側，選病人舒服的一側。',
     '骨模示範左側臥。原片的貼板側不明。',
     ['側躺時腿伸直，身體容易晃。','先讓兩側髖部上下對齊。','膝蓋彎起來，身體就會穩。'],'sac+coc notch coc',
     {view:'front',wide:true,move:'legs',fault:'腿伸直，身體不穩 → 屈髖屈膝',pass:'屈膝後較穩',focus:['coccyx','sacrum']}],
    ['中心點','前後要對哪裡？','薦骨與尾骨在照野中央。合併片的中心約在 ASIS 後方 9 cm。','背側被切就往背側移。前側被切就往腹側移。只照尾骨時，改對摸得到的尾骨。',
     '來源寫 8–10 cm。碰觸定位前先說明並取得同意。',
     [['先找到髂前上棘。','中心在它後面九公分。'],'背側被切掉，就往背側移。','前側被切掉，就往腹側移。'],'sac+coc back+coc sac',
     {view:'front',field:true,moves:['front','behind'],corrections:['標準：薦尾骨在照野中央','照野偏前 → 往背側移','照野偏後 → 往腹側移'],pass:'薦尾骨在照野中央',tags:['coccyx'],focus:['coccyx','sacrum','l5']}],
    ['L5 到尾骨尖','上下都拍到了嗎？','從第五腰椎到最後一節尾骨，都在同一張片上。','尾骨尖被切就往足側移。第五腰椎被切就往頭側移。',
     '這張是另一位病人，用來示範完整範圍，也有尾骨骨折。本課主片的薦骨上段沒有入片。',
     ['從第五腰椎拍到尾骨尖。','尾骨尖被切掉，就往腳移。','第五腰椎被切掉，就往頭移。'],'l5+tip tip+coc l5+sac',
     {view:'front',film:'other',field:true,moves:['up','down'],corrections:['標準：L5 到尾骨尖','照野偏頭側 → 往足側移','照野偏足側 → 往頭側移'],pass:'L5 到尾骨尖都在照野內',tags:['l5','tip'],focus:['coccyx','sacrum','l5']}],
    ['薦骨與薦尾交界','薦骨在哪裡結束？','沿薦骨往下追，找到變窄的薦尾交界。','認不清交界時，先數薦骨節段，再對照正面片。',
     '薦尾交界的圈示位置經使用者（放射師）2026-12-24 確認。',
     ['先看又寬又彎的薦骨。','沿著它往下，會越來越窄。','變窄的地方，就接到尾骨。'],'sac joint joint+co1',{view:'front',tags:['sacrum','joint','coccyx'],focus:['coccyx','sacrum']}],
    ['大坐骨切跡重疊','有沒有旋轉，看哪裡？','左右兩側的大坐骨切跡接近重疊，髂骨後緣也接近。','兩側分開時，先想到骨盆旋轉，再到現場核對哪一側前倒或後倒。',
     '本片是本課的標準片。髂骨後緣分成兩條線，經使用者（放射師）判定為骨盆旋轉。單看本片，分不出是前倒還是後倒。',
     ['先找大坐骨切跡的弧線。','左右兩條弧線要接近重疊。','兩條分得很開，就是轉到了。'],'notch notch notch+ilium',{view:'front',tags:['notch1','notch-1'],focus:['coccyx','hip']}],
    ['骨盆往前倒','上側前倒怎麼修？','兩側大坐骨切跡接近重疊。','確認上側的骨盆往前倒，就把上側往背側帶，直到上下對齊。',
     '本片有骨盆旋轉，但單看一張片很難分前倒或後倒，要到現場看肩膀和髖部。修正方向經使用者（放射師）確認。',
     ['上側的骨盆往前倒了。','左右兩條切跡會分開。','把上側往後帶，就會對齊。'],'notch notch+ilium notch',
     {view:'front',move:'fwd',fault:'上側往前倒 → 往後帶',pass:'兩側切跡接近重疊',tags:['notch1','notch-1'],focus:['coccyx','hip']}],
    ['骨盆往後倒','上側後倒怎麼修？','兩側大坐骨切跡接近重疊。','確認上側的骨盆往後倒，就把上側往腹側帶，直到上下對齊。',
     '本片有骨盆旋轉，但單看一張片很難分前倒或後倒，要到現場看肩膀和髖部。修正方向經使用者（放射師）確認。',
     ['上側的骨盆往後倒了。','左右兩條切跡也會分開。','把上側往前帶，就會對齊。'],'notch notch+ilium notch',
     {view:'front',move:'aft',fault:'上側往後倒 → 往前帶',pass:'兩側切跡接近重疊',tags:['notch1','notch-1'],focus:['coccyx','hip']}],
    ['腰墊高度','腰下面要墊多高？','脊椎長軸和床面平行。射束垂直薦骨長軸。','腰下沉就加墊。墊得太高就減墊。墊子要能透射線。',
     '腰墊的標準與修正方向經使用者（放射師）2026-12-24 確認。文字來源只有 Radiography 101。',
     ['脊椎要和床面平行。','腰往下沉，就在腰下加墊。','墊得太高，就把墊子減薄。'],'sac sac+coc sac+coc',
     {view:'side',moves:['sag','high'],corrections:['標準：長軸平行床面','腰下沉 → 加墊','墊太高 → 減墊'],pass:'長軸平行床面',focus:['coccyx','sacrum']}],
    ['節間與彎度','尾骨怎麼一節一節看？','從第一尾椎往下，各節和節間都看得到。','沿前緣和後緣各追一次，再看節間。',
     '骨折線的位置依病例作者的放大圖標示。尾骨彎度的個人差異很大，只看彎度不能判定受傷。',
     ['從第一尾椎開始往下看。','中間這條線，作者判讀為骨折。','再往下看節間和尾骨尖。'],'co1 frac gap+tip',{view:'front',tags:['coccyx'],spot:false}],
    ['電離室與曝光','尾骨為什麼容易照壞？','薦骨和尾骨都看得見，尾骨沒有過黑。','使用 AEC 時，電離室要對準尾骨。偏後會提早結束曝光。也可用補償濾片。',
     '是否使用 AEC 和 kV 設定依院規。Camosun 第 12 頁列出側位 85–95 kV，僅供參考。',
     ['尾骨很靠近身體的後緣。','電離室偏後，曝光就會不足。','把電離室移回尾骨的位置。'],'coc back+coc coc',
     {view:'front',field:true,spot:true,move:'aec',fault:'電離室偏後 → 對準尾骨',pass:'電離室對準尾骨'}],
    ['正面對照','兩張片怎麼一起看？','側位看前後彎度，正面看左右對齊。兩張是同一位病人、同一次檢查。','按「三片對照」看正面片，再核對同一節尾骨。',
     '對照視窗裡的第三張是另一位病人，只看範圍，不比較彎度。',
     ['側面看的是前後彎度。','正面看的是左右和旋轉。','兩張要一起核對。'],'coc frac tip',{view:'front',move:'toAP',fault:'側面 → 正面',pass:'正面方向',tags:['coccyx']}]
  ];
  for(const [id,key,rows,title,en,posture] of [['coccyx_ap','ap',ap,'尾骨前後位','Coccyx AP Axial','仰臥 AP'],['coccyx_lat','lat',lat,'尾骨側位','Coccyx Lateral','左側臥']]){
    const lateral=key==='lat',film=films[key],refs=['dartmouth','r101','clark',lateral?'latText':'apText','camosun','film','nc',...(lateral?['range','sa']:[]),'model'];
    const topics=rows.map(([name,question,check,action,extra,lines,marks,opt],i)=>{
      const on=opt.film?(lateral?'range':'lat'):key,left=(lateral?'側臥':'仰臥')+'骨模 · 未配準';
      return {mode:'inspect',...opt,...(opt.move?{motionSec:1.2}:opt.moves?{motionSec:.9}:{}), // two corrections per chapter: finish, then rest before the next line
        
        id:id+'_'+String(i+1).padStart(2,'0'),name,en,question,check,action,lines,note:extra+'示意，未校正。待放射師審訂。',
        lateral,posture,layer:50,group:i<4?'setup':i<9?'turn':'review',filmKey:on,
        marks:marks.split(' ').map(k=>k.split('+').map(n=>points[on][n])),
        from:'觀察',to:'核對',label:'觀察順序',key:name,left,motionView:left,draftSeconds:Math.ceil(lines.flat().join('').length/4)+2,refs};
    });
    const pair=lateral?films.range:films.lat;
    App.registerExam(id,{id,title,en,model:'coccyx',captionDraft:!window.XraySubtitles?.[id],position:posture+'示範',
      overview:lateral?'側臥，從第五腰椎拍到尾骨尖。先看範圍，再用大坐骨切跡判斷旋轉。':'仰臥，射束向足側傾 10°，讓尾骨離開恥骨聯合。先看重疊，再看旋轉。',
      filmTitle:film.title,filmSrc:film.src,filmWidth:film.width,filmHeight:film.height,filmAlt:film.alt,
      rawNote:'Case courtesy of Daniel J Bell, Radiopaedia.org, rID: 66293 · CC BY-NC-SA 3.0',
      refFilm:'Case courtesy of Daniel J Bell, Radiopaedia.org，rID 66293。40 歲女性，作者判讀第一尾椎骨折，無移位。正面與側位為同一次檢查。限非商業教學。原圖未改，另疊導讀引線。'+(lateral?'第 04 章的範圍片為 Jmarchn，Wikimedia Commons，CC BY-SA 3.0，另一位病人。':''),
      refModel:'BodyParts3D © DBCLS · CC BY 4.0。腰椎、骨盆、薦骨與雙腿。尾骨和薦骨是同一塊網格，不能單獨動。與原片未配準。',
      reviewNote:'示意，未校正。標準、角度、修正方向與側位主片的旋轉判定，經使用者（放射師）2026-12-23 確認，引線位置 2026-12-24 確認。其餘教材內容待審訂。',
      references:Object.fromEntries(refs.map(k=>[k,references[k]])),sourceLinks:refs,allRefKeys:refs,layers:['骨色','分色','聚焦'],
      viewLabels:{front:'投照方向',back:'對側看',angle:'斜看射束',side:lateral?'從腹側看':'從左側看',high:'頭端看'},
      comparison:{src:pair.src,width:pair.width,height:pair.height,filmTitle:pair.title,filmAlt:pair.alt,current:film.title,other:pair.title,
        ...(lateral?{extra:{src:films.ap.src,width:films.ap.width,height:films.ap.height,label:films.ap.title},order:['extra','current','other'],partialTitle:'尾骨側位範圍對照'}:{order:['current','other']}),
        button:lateral?'三片對照':'對照側位',title:lateral?'尾骨正面、側位與範圍片':'同一位病人 · 尾骨正面與側位',
        note:(lateral?'前兩張為同一位病人。第三張是另一位病人，只看涵蓋範圍。':'兩張為同一次檢查。')+'保留各片原方向，不直接量距離。'},
      groups:[{id:'setup',label:'方向與照野'},{id:'turn',label:lateral?'地標與旋轉':'射束與旋轉'},{id:'review',label:'綜合判讀'}],topics,
      drawProjection(ctx){
        // If the companion film failed to load, its landmarks must not land on the main film.
        if(ctx.W===films[ctx.t.filmKey].width)App.drawJointProjection(ctx);
      }
    });
  }
})(window.XrayApp);
