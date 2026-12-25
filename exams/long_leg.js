// Left femur and right lower leg, AP and lateral. Each projection takes two films, one per joint.
// Points are pixels of the full 1200 px films.
(function (App) {
  const camosun = 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=';
  const dartmouth = 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=';
  const reprint = 'https://www.radtechonduty.com/2012/';
  const commons = id => 'https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_'+id+'_nevit.jpg';
  const shared = {
    clark:["Clark's Positioning · 下肢",'https://doctorlib.org/medical/clarks-positioning/4.html'],
    kv:['Camosun College · 管電壓參考，第 11 頁',camosun+'11'],
    license:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    model:['BodyParts3D · 下肢骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const film = (id,file,label,width = 982) => ({id,file,label,width,height:1200,src:'assets/'+id+'_film.jpg'});

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const lessons = {
    femur_ap:{
      model:'left-femur',position:'仰臥 AP',pair:'femur_lateral',
      near:film('femur_ap','MMH05','AP 膝端'),far:film('femur_ap_hip','EPD04','AP 髖端'),
      references:{
        camosun:['Camosun College · 股骨影像評估，第 45 頁',camosun+'45'],
        camKnee:['Camosun College · 膝 AP 影像評估，第 42 頁',camosun+'42'],
        dartmouth:['Dartmouth Health · 股骨投照，第 14 頁',dartmouth+'14'],
        reprint:['RadTechOnDuty · 股骨 AP',reprint+'10/ap-projection-femur-mid-and-distal.html'],
      },
      overview:'先確認方向和兩端關節，再看旋轉，最後看骨皮質與移動。膝端和髖端各拍一張。',
      marks:{
        side:['側標 L',902,1133,800,1010,140],shaft:['股骨幹',558,600,300,600,380],
        medial:['內髁',445,1130,210,1080,300],lateral:['外髁',620,1120,800,900,300],
        joint:['膝關節',612,1179,800,1040,280],edge:['片子下緣',560,1196,820,1060,300],
        inner:['內側骨皮質',526,560,270,480,240],marrow:['骨髓腔',558,620,300,680,240],outer:['外側骨皮質',602,560,810,480,240],
        trabecula:['骨小樑',560,960,300,900,240],zip:['拉鍊影',105,45,250,200,180],cloth:['衣物皺褶影',740,363,850,225,240],
      },
      farMarks:{
        head:['股骨頭',425,165,200,130,300],greater:['大轉子',618,225,800,160,300],lesser:['小轉子',468,348,250,440,240],
        neck:['股骨頸',482,225,250,250,300],shaft:['股骨幹',525,700,780,700,380],hip:['髖關節',425,108,700,60,320],
      },
      rows:[
        ['marker','左股骨與 AP 方向','Side and direction','position','',['side','lateral','medial'],
          '這是哪一側？','側標是 L。看片時病人面對你，左腿在畫面右邊。外髁靠近 L，內髁靠近身體中線。','先找側標，再分內外側。',
          '來源沒有寫投照方向。AP 是依影像外觀判斷。',['clark','near'],
          ['先找側標 L。','外髁在畫面右邊。','內髁靠近身體中線。']],
        ['cover','髖和膝都要拍到','Both joints','position','cover',['shaft','joint','shaft'],
          '一張放得下整支股骨嗎？','成人股骨多半一張放不下。髖端拍一張，膝端拍一張。兩張的骨幹要重疊一段。','少了一端，就補拍那一端。',
          '左窗並排只提醒兩端都要有，沒有對齊，也不能量長度。性腺遮蔽依院內規定。',['camosun','dartmouth','clark','reprint'],
          ['先看髖端有沒有拍到。','再看膝端有沒有拍到。','中間的骨幹要重疊一段。']],
        ['edge','膝關節離下緣多遠','Distance below the knee','position','',['joint','edge','joint'],
          '膝關節下方留得夠嗎？','下緣要在膝關節下約 5 公分。','膝關節貼邊，就把片盒往足側移。',
          '這張片的膝關節貼近下緣，正好當例子。5 公分只有一個來源。',['reprint','clark'],
          ['膝關節貼邊了。','片盒往足側移。','下緣在膝下約 5 公分。']],
        ['space','膝關節隙為什麼沒打開','Beam divergence','position','',['joint','medial','lateral'],
          '關節隙沒打開，是擺錯了嗎？','中心在大腿，射束到膝部已經是斜的。關節隙沒有完全打開，不算錯誤。','不必為了關節隙重擺。要看關節隙，就另外拍膝關節。',
          '骨頭沒有動，只示意射束散開。斜度為示意。',['reprint','clark'],
          ['中央射束是垂直的。','越靠兩端，射束越斜。','間隙沒打開，不算錯。']],
        ['knee','膝端：兩髁與腓骨頭','Knee end rotation','rotation','',['medial','lateral','lateral'],
          '膝端有沒有旋轉？','兩髁左右對稱。腓骨頭約一半和脛骨重疊。重疊太多是腿外旋，太少是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。轉到腓骨頭重疊約一半。',
          '這張片看不到腓骨頭，方向請看骨模。兩髁不對稱只能說有旋轉，不能分方向。',['camosun','camKnee','reprint']],
        ['hip','髖端：大轉子與小轉子','Hip end rotation','rotation','far',['lesser','greater','lesser'],
          '髖端內旋夠嗎？','大轉子在外側露出，小轉子疊在股骨上。小轉子從內側露出很多，就是內旋不足。','沒有外傷時，整條腿往內轉 15 到 20 度。',
          '轉太多時，影像上沒有查到依據，請看現場的髕骨。疑似骨折時不要轉。',['camosun','reprint'],
          ['小轉子露出很多，內旋不足。','沒有外傷，才可以轉。','整條腿往內轉 15 到 20 度。']],
        ['angles','兩端要的角度不同','Two films, two angles','rotation','far',['greater','lesser','shaft'],
          '一個角度可以拍兩端嗎？','膝端內旋約 5 度。髖端內旋 15 到 20 度。同一個姿勢不能兩端都符合。','兩張分開擺。拍髖端前，整條腿再往內轉。',
          '角度只有一個來源。骨模的角度為示意。',['reprint','camosun'],
          ['膝端，內旋約 5 度。','髖端，要再往內轉。','到 15 至 20 度。']],
        ['whole','現場先看髕骨和腳','Kneecap and foot','rotation','',['medial','lateral','shaft'],
          '腳尖朝上，腿就正了嗎？','不一定。腳可以自己轉，膝還是朝外。要同時看髕骨和腳。','扶住膝和踝，整條腿一起轉。不要只扳腳。',
          '骨模沒有腳，腳的方向畫在小圖上。',['clark','reprint'],
          ['只轉腳，膝還是朝外。','先看髕骨朝哪裡。','再把整條腿一起轉。']],
        ['cortex','骨皮質與骨髓腔','Cortex and marrow','detail','',['inner','marrow','outer'],
          '骨皮質連續嗎？','兩側骨皮質是兩條白線。中間較黑的是骨髓腔。','從上往下，沿著兩條白線各看一次。',
          '這裡只練習認構造，不判讀病灶。',['reprint'],
          ['先看內側骨皮質。','中間是骨髓腔。','再看外側骨皮質。']],
        ['detail','移動模糊與衣物影','Motion and clothing','detail','',['trabecula','zip','cloth'],
          '骨緣清楚嗎？有沒有衣物影？','骨緣和骨小樑要銳利。這張片有拉鍊和衣物皺褶影。','整片都模糊，先想到移動。撐穩腿，請病人別動。曝光前先移開衣物。',
          '公開 JPEG 不能判斷曝光指標。Camosun 的管電壓參考約 75–85 kV，請依院內設定。',['reprint','kv'],
          ['先看骨小樑銳不銳利。','這裡有拉鍊影。','這裡是衣物皺褶。']],
        ['trauma','疑似骨折時不要轉腿','Suspected fracture','detail','far',['neck','shaft','hip'],
          '疑似骨折，還要內旋嗎？','不要轉。照病人現在的姿勢拍。','移動射束和片盒，不要移動腿。只拍到一端時，另一端的關節也要補拍。',
          '內旋只用在沒有外傷的病人。這張片只用來指出位置，不代表有骨折。',['clark','reprint'],
          ['疑似骨折，不要轉腿。','照現在的姿勢拍。','另一端的關節也要補拍。']],
        ['review','和側位比較','Compare with the lateral','detail','review',['medial','shaft','joint'],
          '同一個構造，在側位的哪裡？','AP 的兩髁左右分開，側位的兩髁前後重疊。','先在 AP 找到構造，再看左窗的側位。',
          '來源沒有寫兩張片是同一位病人，不能比較長度。',['near','pair'],
          ['先找股骨髁。','再找股骨幹。','最後找膝關節。'],['condyle','shaft','joint']],
      ],
    },
    femur_lateral:{
      model:'left-femur',position:'側臥 Mediolateral',pair:'femur_ap',
      near:film('femur_lateral','KXL05','側位膝端',953),far:film('femur_lateral_shaft','EPE04','側位骨幹'),
      references:{
        camosun:['Camosun College · 股骨影像評估，第 45 頁',camosun+'45'],
        camKnee:['Camosun College · 膝部影像評估，第 42–43 頁',camosun+'42'],
        dartmouth:['Dartmouth Health · 股骨投照，第 14 頁',dartmouth+'14'],
        reprint:['RadTechOnDuty · 股骨側位',reprint+'11/lateral-view-femur.html'],
      },
      overview:'先確認方向、膝微彎和健側腿，再看兩髁重疊，最後看骨皮質。髖端要另外拍。',
      marks:{
        side:['側標 L',776,158,790,330,160],patella:['髕骨',600,700,790,640,280],condyle:['兩髁後緣',312,850,140,760,280],
        fibula:['腓骨頭',328,975,150,1060,280],shaft:['股骨幹',345,350,620,330,360],joint:['膝關節',455,871,700,960,300],
        tibia:['脛骨',480,1060,720,1100,340],soft:['後方軟組織影',45,260,230,130,90],
        lowA:['一髁的下緣',430,869,700,800,260],lowB:['另一髁的下緣',385,926,150,1000,260],
        gap:['髕股關節',546,735,760,820,220],trochlea:['股骨前緣',534,790,740,930,240],
        trabecula:['骨小樑',430,790,200,650,240],spot:['軟組織內的白影',498,575,720,520,180],strip:['影像板序號',530,12,560,130,200],
      },
      farMarks:{
        lesser:['小轉子',284,150,180,300,260],ischium:['坐骨',118,110,140,220,200],shaft:['股骨幹',430,480,700,450,360],
        front:['前側骨皮質',470,520,740,560,240],marrow:['骨髓腔',437,520,690,680,240],back:['後側骨皮質',405,520,190,480,240],
      },
      rows:[
        ['marker','左股骨與側位方向','Side and direction','position','',['side','patella','condyle'],
          '哪一邊是前面？','側標是 L。髕骨在前面，也就是畫面右邊。兩髁後緣在畫面左邊。','先找側標，再用髕骨分前後。',
          '來源沒有寫投照方向。側位是依影像外觀判斷。',['clark','near'],
          ['先找側標 L。','髕骨在前面。','兩髁後緣在後面。']],
        ['cover','膝關節入片，髖端另外拍','Knee in, hip separately','position','cover',['joint','shaft','shaft'],
          '一張拍得完嗎？','膝關節要入片，骨幹盡量往上拍。髖端另外拍一張側位。','膝關節被切到，就把片盒往足側移。髖關節不完整，就補拍髖側位。',
          '這兩張片都沒有完整的髖關節。左窗並排沒有對齊，也不能量長度。',['camosun','dartmouth','clark','reprint'],
          ['先看膝關節有沒有入片。','骨幹盡量往上拍。','髖端另外拍一張。']],
        ['flex','膝微彎','Slight knee flexion','position','',['shaft','tibia','patella'],
          '膝要彎多少？','膝保持微彎。','膝伸直了，就慢慢調到微彎。病人痛就停。',
          '各來源的角度寫法不同，所以教材不寫度數。骨模角度為示意。',['clark','reprint'],
          ['先看股骨的方向。','再看脛骨的方向。','兩支骨頭微彎就好。']],
        ['other','健側腿放後面','Unaffected leg behind','position','',['shaft','soft','joint'],
          '健側腿放哪裡？','健側腿放在後面，不要疊到患側股骨。','疊上來了，就把健側腿往後放，下面墊穩。',
          '原片左上有一片後方軟組織影，來源沒有說是哪個部位。影像偏差為推得，已由放射師確認。',['clark','reprint'],
          ['健側腿疊在前面。','會蓋到患側股骨。','往後放，再墊穩。']],
        ['condyles','兩髁後緣重疊','Condyles superimposed','rotation','',['condyle','fibula','condyle'],
          '兩髁後緣有疊在一起嗎？','標準是兩髁後緣重疊。內髁偏前，腓骨頭重疊變少，是腿外旋。內髁偏後，腓骨頭重疊變多，是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。轉到兩髁後緣重疊。',
          '這張片的兩髁沒有完全重疊。骨模的腓骨頭重疊比一半多，請以兩髁為準。',['camKnee','clark','reprint']],
        ['distal','兩髁下緣不重疊不算錯','Distal margins','rotation','',['lowA','lowB','joint'],
          '兩髁下緣分開，要重拍嗎？','不用。中心在大腿，射束到膝部是斜的，兩髁下緣可以不重疊。','先看後緣。後緣有重疊，就不必因為下緣重擺。',
          '股骨側位不加頭側角，和膝側位不同。骨頭沒有動，只示意射束散開。',['camosun','reprint'],
          ['中央射束是垂直的。','到了膝部，射束是斜的。','下緣分開，不算錯。']],
        ['patella','髕股關節打開','Patellofemoral joint','rotation','',['gap','patella','trochlea'],
          '髕骨後面有間隙嗎？','髕骨和股骨之間要看得到間隙。','間隙關起來，先想到旋轉。先把整條腿轉正，再看一次。',
          '間隙關閉不能分方向，要看兩髁和腓骨頭。偏差為推得，已由放射師確認。骨模沒有軟骨，間隙不會全開，請看原片。',['dartmouth','reprint'],
          ['先看髕骨後面。','有旋轉，間隙會關起來。','腿轉正，間隙就打開。']],
        ['lesser','小轉子與髖端的銜接','Lesser trochanter','rotation','far',['lesser','shaft','ischium'],
          '骨幹片可以代替髖側位嗎？','不行。這張只到小轉子，髖關節不完整。','要看髖關節，就另外拍髖側位。',
          '髖側位的標準請看骨盆與髖的課程。',['camosun','dartmouth'],
          ['先找小轉子。','往下接到股骨幹。','髖關節要另外拍。']],
        ['cortex','股骨前弓與骨皮質','Anterior bow','detail','far',['front','marrow','back'],
          '股骨是直的嗎？','不是。側位看，股骨稍微往前彎。前後兩條骨皮質都要連續。','從上往下，前側看一次，後側再看一次。',
          '這裡只練習認構造，不判讀病灶。',['reprint'],
          ['先看前側骨皮質。','中間是骨髓腔。','再看後側骨皮質。']],
        ['detail','移動模糊與軟組織','Motion and soft tissue','detail','',['trabecula','spot','strip'],
          '骨小樑清楚嗎？','骨緣和骨小樑要銳利。上緣的字和條碼是影像板序號，不是病人資料。','整片都模糊，先想到移動。撐穩腿，請病人別動。',
          '髕骨上方的軟組織有小白影，不能只靠這張片判定是什麼。管電壓請依院內設定。',['reprint','kv'],
          ['先看骨小樑。','這裡有一點白影，照實記錄。','上緣是影像板序號。']],
        ['trauma','疑似骨折時改用水平射束','Horizontal beam','detail','',['shaft','joint','patella'],
          '病人不能側躺怎麼辦？','病人平躺，腿不要動。射束轉成水平。','片盒立在兩腿之間，射束從外側進。不要為了側位翻動病人。',
          "Clark's 另有片盒放外側的做法，請依院內常規。這張片只用來指出位置。",['clark','reprint'],
          ['疑似骨折，不要翻身。','片盒立在兩腿之間。','射束轉水平，腿不要動。']],
        ['review','和 AP 比較','Compare with the AP','detail','review',['condyle','shaft','joint'],
          '同一個構造，在 AP 的哪裡？','側位的兩髁前後重疊，AP 的兩髁左右分開。','先在側位找到構造，再看左窗的 AP。',
          '來源沒有寫兩張片是同一位病人，不能比較長度。',['near','pair'],
          ['先找股骨髁。','再找股骨幹。','最後找膝關節。'],['medial','shaft','joint']],
      ],
    },
    leg_ap:{
      model:'right-leg',position:'仰臥 AP',pair:'leg_lateral',
      near:film('leg_ap','OOJ06','AP 膝端'),far:film('leg_ap_ankle','PWW06','AP 踝端'),
      references:{
        camosun:['Camosun College · 小腿 AP 影像評估，第 40 頁',camosun+'40'],
        camAnkle:['Camosun College · 踝 AP 影像評估，第 38 頁',camosun+'38'],
        camKnee:['Camosun College · 膝 AP 影像評估，第 42 頁',camosun+'42'],
        dartmouth:['Dartmouth Health · 小腿投照，第 41 頁',dartmouth+'41'],
        reprint:['RadTechOnDuty · 小腿 AP',reprint+'09/ap-projection-leg.html'],
      },
      overview:'先確認兩端關節都入片，再分別看膝端和踝端的旋轉，最後看骨幹。',
      marks:{
        side:['側標 R',89,115,150,290,160],eminence:['髁間隆起',520,148,760,90,260],fibula:['腓骨頭',400,265,190,330,240],
        plateau:['脛骨外緣',420,250,190,190,240],lateral:['外側關節隙',463,142,265,45,240],medial:['內側關節隙',598,150,800,230,240],
        tibia:['脛骨幹',545,620,780,620,360],shaft:['腓骨幹',448,560,210,600,300],gap:['兩骨之間',488,640,230,760,260],
        edge:['片子下緣',560,1165,800,1050,300],neck:['腓骨頸',425,330,190,450,240],
        trabecula:['骨小樑',545,215,790,360,240],skin:['小腿軟組織',625,520,810,480,260],
      },
      farMarks:{
        fibula:['腓骨遠端',442,930,220,900,260],overlap:['兩骨重疊處',472,880,230,620,220],inner:['內踝',605,965,800,900,240],
        joint:['踝關節',535,946,800,1040,260],talus:['距骨',530,985,260,1060,260],tibia:['脛骨幹',505,500,740,480,360],
      },
      rows:[
        ['marker','右小腿與 AP 方向','Side and direction','position','',['side','shaft','tibia'],
          '這是哪一側？','側標是 R。腓骨在外側，靠近 R。脛骨較粗，在內側。','先找側標，再用腓骨分內外側。',
          '來源沒有寫投照方向。AP 是依影像外觀判斷。',['clark','near'],
          ['先找側標 R。','腓骨在外側。','脛骨較粗，在內側。']],
        ['cover','膝和踝都要入片','Both joints','position','cover',['eminence','tibia','tibia'],
          '兩端關節都拍到了嗎？','膝關節和踝關節都要入片。一張放不下，就拍兩張。中段要重疊。','少了一端，就補拍那一端。',
          '這兩張片是不同的影像。左窗並排沒有對齊，不能拼接，也不能比較長度。',['camosun','dartmouth','clark','reprint'],
          ['先看膝關節。','再看踝關節。','兩張的中段要重疊。']],
        ['field','斜放與拉遠距離','Diagonal and distance','position','',['eminence','tibia','edge'],
          '一張放不下，可以怎麼做？','中心在小腿中點。兩端關節離片緣 3 到 5 公分。','小腿可以斜放。也可以把距離拉到 110 到 120 公分。還是放不下，就拍兩張。',
          '片緣距離和拉遠的數字只有一個來源，請依院內常規。',['reprint','clark'],
          ['中心在小腿中點。','小腿可以斜著放。','還放不下，就拍兩張。']],
        ['space','兩端關節隙為什麼關閉','Beam divergence','position','',['lateral','medial','eminence'],
          '關節隙沒打開，是擺錯了嗎？','中心在小腿中點，射束到兩端都是斜的。關節隙多半會關閉，不算錯誤。','不必為了關節隙重擺。要看關節，就另外拍膝或踝。',
          '骨頭沒有動，只示意射束散開。斜度為示意。',['camosun','reprint'],
          ['中央射束是垂直的。','到了兩端，射束是斜的。','間隙關閉，不算錯。']],
        ['knee','膝端：髁間隆起與腓骨頭','Knee end rotation','rotation','',['eminence','fibula','plateau'],
          '膝端有沒有旋轉？','髁間隆起在髁間窩中央。腓骨頭約一半和脛骨重疊。重疊太多是腿外旋，太少是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。轉到腓骨頭重疊約一半。',
          '本課以膝的真正 AP 為準。這張片的腓骨頭重疊看起來不到一半。',['camosun','camKnee','reprint']],
        ['ankle','踝端：腓骨遠端重疊','Ankle end rotation','rotation','far',['overlap','fibula','overlap'],
          '踝端有沒有旋轉？','腓骨遠端約一半和脛骨重疊。重疊太多是腿外旋，太少是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。',
          '骨模的膝端和踝端不會同時剛好一半，所以分開示範。兩端判斷不一致時，來源沒有說怎麼處理。',['camosun','camAnkle','reprint']],
        ['whole','整條腿一起轉','Turn the whole leg','rotation','',['eminence','fibula','eminence'],
          '只把腳扳正可以嗎？','不行。腳轉了，膝可能還朝外。','扶住膝和踝，整條腿一起轉。轉完先看髕骨，再看腳。',
          '骨模只有距骨和跟骨，沒有前足。角度為示意。',['clark','dartmouth'],
          ['只轉腳，膝還是朝外。','先看髕骨朝哪裡。','再把整條腿一起轉。']],
        ['foot','腳背屈到約 90 度','Dorsiflex the foot','rotation','far',['joint','talus','joint'],
          '腳要怎麼放？','腳和小腿約 90 度。','病人能配合，就扶腳背屈。病人痛，就不要勉強。',
          '這是現場的擺位標準。來源沒有寫影像上的樣子，所以不從片子判斷。',['clark','reprint'],
          ['腳尖下垂，還沒扶好。','能配合，就扶腳背屈。','腳和小腿約 90 度。']],
        ['shafts','脛骨與腓骨骨幹','Shafts','detail','',['tibia','gap','shaft'],
          '兩支骨幹都連續嗎？','脛骨較粗，腓骨較細。兩支都要從頭看到尾。','先沿著脛骨看，再沿著腓骨看。',
          '這裡只練習認構造，不判讀病灶。',['reprint'],
          ['先看脛骨幹。','中間是兩骨之間。','再看腓骨幹。']],
        ['detail','移動模糊與軟組織','Motion and soft tissue','detail','',['trabecula','skin','shaft'],
          '骨緣清楚嗎？','骨緣和骨小樑要銳利。小腿的軟組織也要看得到。','整片都模糊，先想到移動。撐穩腿，請病人別動。',
          '公開 JPEG 不能判斷曝光指標。Camosun 的管電壓參考約 70–80 kV，請依院內設定。',['reprint','kv'],
          ['先看骨小樑。','再看小腿軟組織。','骨緣要銳利。']],
        ['injury','踝部受傷也要看腓骨近端','Look at the proximal fibula','detail','',['fibula','neck','shaft'],
          '踝受傷，只看踝就好嗎？','不夠。脛骨和腓骨像一個環，一處斷了，別處也可能斷。','踝部受傷時，腓骨近端也要拍到。不要為了擺位硬轉腿。',
          "Clark's 舉 Maisonneuve 骨折為例。這張片只用來指出位置，不代表有骨折。",['clark','reprint'],
          ['踝受傷，也要看這裡。','從腓骨頭看到腓骨頸。','再沿著腓骨幹往下。']],
        ['review','和側位比較','Compare with the lateral','detail','review',['fibula','tibia','eminence'],
          '同一個構造，在側位的哪裡？','AP 的腓骨在外側，側位的腓骨在後面。','先在 AP 找到構造，再看左窗的側位。',
          '檔名連號，但來源沒有寫是同一位病人。',['near','pair'],
          ['先找腓骨頭。','再找脛骨幹。','最後找膝關節。'],['fibula','tibia','joint']],
      ],
    },
    leg_lateral:{
      model:'right-leg',position:'側臥 Mediolateral',pair:'leg_ap',
      near:film('leg_lateral','OOK06','側位膝端'),far:film('leg_lateral_ankle','PWX06','側位踝端'),
      references:{
        camosun:['Camosun College · 小腿側位影像評估，第 41 頁',camosun+'41'],
        camAnkle:['Camosun College · 踝側位影像評估，第 39 頁',camosun+'39'],
        camKnee:['Camosun College · 膝部影像評估，第 42–43 頁',camosun+'42'],
        dartmouth:['Dartmouth Health · 小腿投照，第 41 頁',dartmouth+'41'],
        reprint:['RadTechOnDuty · 小腿側位',reprint+'09/lateral-mediolateral-projection-leg.html'],
      },
      overview:'先確認兩端關節、膝微彎和小腿平行，再分別看膝端和踝端的旋轉，最後看骨幹。',
      marks:{
        side:['側標 R',823,905,700,1060,180],word:['片上的 LATERAL',782,803,740,670,220],patella:['髕骨',256,70,130,210,140],
        condyle:['兩髁後緣',507,95,760,70,190],second:['另一條髁後緣',464,85,760,190,170],fibula:['腓骨頭',446,268,730,320,240],
        joint:['膝關節',432,164,150,330,260],tibia:['脛骨幹',390,640,160,660,360],shaft:['腓骨幹',472,650,730,560,300],
        femur:['股骨髁',415,60,720,160,120],tuberosity:['脛骨粗隆',299,336,130,440,240],front:['脛骨前緣',326,520,130,560,260],back:['脛骨後緣',436,520,720,450,260],
      },
      farMarks:{
        fibula:['腓骨',524,770,760,700,260],back:['脛骨後緣',559,872,780,840,240],front:['脛骨前緣',427,872,220,820,240],
        joint:['踝關節',500,914,250,940,260],heel:['跟骨骨小樑',600,1060,800,1130,240],soft:['小腿軟組織',560,320,800,330,280],skin:['後方皮膚緣',634,460,810,520,240],
      },
      rows:[
        ['marker','右小腿與側位方向','Side and direction','position','',['side','word','patella'],
          '哪一邊是前面？','側標是 R，片上印有 LATERAL。髕骨在前面，也就是畫面左邊。','先找側標，再用髕骨分前後。',
          '來源沒有寫投照細節。',['clark','near'],
          ['先找側標 R。','片上印有 LATERAL。','髕骨在前面。']],
        ['cover','膝和踝都要入片','Both joints','position','cover',['joint','tibia','shaft'],
          '兩端關節都拍到了嗎？','膝關節和踝關節都要入片。一張放不下，就拍兩張。兩張都要有小腿中段。','少了一端，就補拍那一端。中心放在小腿中點。',
          '這兩張片是不同的影像。左窗並排沒有對齊，不能拼接，也不能比較長度。',['camosun','dartmouth','clark','reprint'],
          ['先看膝關節。','再看踝關節。','兩張都要有小腿中段。']],
        ['flex','膝微彎','Slight knee flexion','position','',['femur','tibia','patella'],
          '膝要彎多少？','膝保持微彎。','膝伸直了，就慢慢調到微彎。病人痛就停。',
          '來源只寫要屈膝，沒有寫角度。骨模角度為示意。',['dartmouth'],
          ['先看股骨的方向。','再看脛骨的方向。','兩支骨頭微彎就好。']],
        ['parallel','小腿平行片盒','Leg parallel to the plate','position','',['joint','tibia','shaft'],
          '小腿有放平嗎？','小腿要和片盒平行。','到現場從側面看。膝偏低，就在膝下墊高。膝偏高，就把膝放低。',
          '這是現場的擺位標準，不從片子判斷。只有一個來源。',['clark']],
        ['knee','膝端：兩髁後緣與腓骨頭','Knee end rotation','rotation','',['condyle','second','fibula'],
          '兩髁後緣有疊在一起嗎？','標準是兩髁後緣重疊。內髁偏前，腓骨頭重疊變少，是腿外旋。內髁偏後，腓骨頭重疊變多，是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。轉到兩髁後緣重疊。',
          '這張片的兩髁沒有完全重疊。骨模的腓骨頭重疊比一半多，請以兩髁為準。',['camosun','camKnee','reprint']],
        ['ankle','踝端：腓骨在脛骨後半部','Ankle end rotation','rotation','far',['fibula','back','front'],
          '腓骨疊在脛骨的哪裡？','標準是腓骨疊在脛骨後半部。跑到脛骨後方是腿外旋，跑到前半部是腿內旋。','外旋就把整條腿往內轉。內旋就把整條腿往外轉。',
          '偏差角度畫得比實際大，方便辨認。小腿片的踝部射束是斜的，不用距骨穹隆判斷。',['camosun','camAnkle','reprint']],
        ['whole','整條腿一起轉','Turn the whole leg','rotation','',['condyle','fibula','condyle'],
          '只把腳扳正可以嗎？','不行。腳正了，兩髁可能還沒疊好。','扶住膝和踝，整條腿一起轉。轉完先看膝，再看腳。',
          '骨模只有距骨和跟骨，沒有前足。角度為示意。',['clark','dartmouth'],
          ['只轉腳，膝還沒轉正。','先看膝有沒有轉正。','再把整條腿一起轉。']],
        ['tuberosity','脛骨粗隆呈側影','Tibial tuberosity','rotation','',['tuberosity','front','fibula'],
          '脛骨粗隆看得清楚嗎？','脛骨粗隆在脛骨前緣，要看得到輪廓。','粗隆不清楚，先想到旋轉。先把整條腿轉正，再看一次。',
          '這項不能分方向，方向要看兩髁和腓骨。這項偏差為推得，已由放射師確認。',['reprint'],
          ['先找脛骨粗隆。','有旋轉，粗隆會被蓋住。','腿轉正，輪廓就出來。']],
        ['shafts','脛骨前緣與兩支骨幹','Shafts','detail','',['front','back','shaft'],
          '兩支骨幹都連續嗎？','脛骨在前，腓骨在後。兩支都要從頭看到尾。','先沿著脛骨前緣看，再看腓骨。',
          '這裡只練習認構造，不判讀病灶。',['reprint'],
          ['先看脛骨前緣。','再看脛骨後緣。','最後看腓骨幹。']],
        ['detail','移動模糊與軟組織','Motion and soft tissue','detail','far',['heel','soft','skin'],
          '骨小樑清楚嗎？','骨緣和骨小樑要銳利。小腿後方的軟組織也要看得到。','整片都模糊，先想到移動。撐穩腿，請病人別動。',
          '公開 JPEG 不能判斷曝光指標。Camosun 的管電壓參考約 70–80 kV，請依院內設定。',['reprint','kv'],
          ['先看骨小樑。','再看小腿軟組織。','最後看皮膚緣。']],
        ['supine','不能翻身時改用水平射束','Horizontal beam','detail','',['tibia','shaft','joint'],
          '病人不能側躺怎麼辦？','病人平躺，腿不要動。射束轉成水平。','片盒立在兩腿之間，射束從外側進。不要為了側位翻動病人。',
          '這張片只用來指出位置。',['clark','reprint'],
          ['不能翻身，腿就不要動。','片盒立在兩腿之間。','射束轉水平，從外側進。']],
        ['review','和 AP 比較','Compare with the AP','detail','review',['fibula','tibia','joint'],
          '同一個構造，在 AP 的哪裡？','側位的腓骨在後面，AP 的腓骨在外側。','先在側位找到構造，再看左窗的 AP。',
          '檔名連號，但來源沒有寫是同一位病人。',['near','pair'],
          ['先找腓骨頭。','再找脛骨幹。','最後找膝關節。'],['fibula','tibia','eminence']],
      ],
    },
  };

  const out = '腿外旋 → 整條腿往內轉', inn = '腿內旋 → 整條腿往外轉';
  const faults = {
    femur_ap_knee:['腓骨頭約一半重疊','重疊太多：'+out,'重疊太少：'+inn],
    femur_lateral_condyles:['兩髁後緣重疊','內髁偏前：'+out,'內髁偏後：'+inn],
    leg_ap_knee:['腓骨頭約一半重疊','重疊太多：'+out,'重疊太少：'+inn],
    leg_ap_ankle:['腓骨遠端約一半重疊','重疊太多：'+out,'重疊太少：'+inn],
    leg_lateral_parallel:['小腿平行片盒','膝偏低 → 膝下墊高','膝偏高 → 把膝放低'],
    leg_lateral_knee:['兩髁後緣重疊','內髁偏前：'+out,'內髁偏後：'+inn],
    leg_lateral_ankle:['腓骨疊在脛骨後半部','腓骨在後方：'+out,'腓骨在前半部：'+inn],
  };
  const single = {
    femur_ap_edge:['膝關節貼邊','下緣在膝下約 5 公分'],femur_ap_space:['看中央射束','看兩端射束'],
    femur_ap_hip:['內旋不足','內旋 15–20°'],femur_ap_angles:['膝端約 5°','髖端 15–20°'],femur_ap_whole:['只轉腳','整條腿一起轉'],
    femur_lateral_flex:['膝伸直','膝微彎'],femur_lateral_other:['健側腿疊上來','健側腿放後面'],femur_lateral_distal:['看中央射束','看膝端射束'],
    femur_lateral_patella:['有旋轉','腿轉正'],femur_lateral_trauma:['一般射束','水平射束'],
    leg_ap_space:['看中央射束','看兩端射束'],leg_ap_whole:['只轉腳','整條腿一起轉'],leg_ap_foot:['腳尖下垂','腳背屈'],
    leg_lateral_flex:['膝伸直','膝微彎'],leg_lateral_whole:['只轉腳','整條腿一起轉'],leg_lateral_tuberosity:['有旋轉','腿轉正'],leg_lateral_supine:['一般射束','水平射束'],
  };
  // The bones of these chapters are best seen from another side than the film.
  const otherView = {femur_ap_space:'side',leg_ap_space:'side',leg_ap_foot:'side',femur_lateral_distal:'front',leg_lateral_parallel:'front',femur_lateral_trauma:'high',leg_lateral_supine:'high'};
  const frames = {femur_ap_marker:'knee',femur_ap_trauma:'far',femur_lateral_marker:'knee',femur_lateral_detail:'knee',leg_ap_injury:'knee',leg_lateral_marker:'knee',leg_lateral_detail:'far'};
  const viewNames = {front:'從正面看',side:'從內側看',high:'從腳端看'};
  const groups = [
    {id:'position',label:'方向與照野'},
    {id:'rotation',label:'Criteria｜旋轉與關節'},
    {id:'detail',label:'細節與對照'},
  ];

  function drawLandmark({t,choice,W,stroke,circle,drawLabel,mint,navy}) {
    const [x,y,tx,ty] = t.roiLandmarks[choice], name = t.roi[choice][3];
    const weight = W/400, color = choice === 1 ? '#ffbf59' : mint;
    stroke('M'+x+' '+y+'L'+tx+' '+ty,color,2.5*weight);
    circle(x,y,5*weight,navy,2*weight,color);
    drawLabel(tx,ty,name,color,navy,19*weight);
    if (t.corrections) return {kind:'inspect',label:['看標準','修正第一種偏差','修正第二種偏差'][choice]};
    if (t.motionSec) return {kind:'inspect',label:[t.from,'調整中',t.to][choice]};
  }

  function caption(ctx,text,x,y,color = '#dfeaf3',size = 25) {
    ctx.font = 'bold '+size+'px system-ui, "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text,x,y);
  }

  // Both films side by side at their own scale, with a gap. Never joined.
  function drawCover(lesson,farFirst,farSpoken) {
    return (ctx,choice,{current,other}) => {
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0,0,600,600);
      [[lesson.far,other],[lesson.near,current]].sort(() => farFirst ? 0 : -1).forEach(([info,image],i) => {
        const w = 280, h = w*info.height/info.width, x = 10+i*300, y = 110, knee = info === lesson.near;
        if (image) ctx.drawImage(image,x,y,w,h);
        else caption(ctx,'未載入',x+w/2,y+h/2);
        const lit = choice === 2 || (choice === (farSpoken ? 1 : 0)) === knee;
        ctx.lineWidth = lit ? 5 : 2;
        ctx.strokeStyle = lit ? '#38d6b2' : '#536b80';
        ctx.strokeRect(x,y,w,h);
        caption(ctx,info.label,x+w/2,y-28,lit ? '#38d6b2' : '#dfeaf3',28);
        if (choice === 2) {
          // The shared stretch: the lower part of the upper film, the upper part of the lower film.
          const top = i === 0 ? y+h*.62 : y+h*.06;
          ctx.fillStyle = 'rgba(255,191,89,.24)';
          ctx.fillRect(x,top,w,h*.32);
        }
      });
      caption(ctx,choice === 2 ? '黃色：兩張都要有的中段（示意）' : '兩張分開看，沒有對齊',300,540,choice === 2 ? '#ffbf59' : '#8ba3b8');
    };
  }

  function topic(id,lesson,[slug,name,en,group,mode,keys,question,check,action,note,refs,lines,pairKeys]) {
    const key = id+'_'+slug, corrections = faults[key], ends = single[key], far = mode === 'far';
    const list = keys.map(k => (far ? lesson.farMarks : lesson.marks)[k]);
    const {width,height} = far ? lesson.far : lesson.near;
    const place = ([label,x,y,,,span],w = width) => [Math.max(span/2,Math.min(w-span/2,x)),Math.max(span/2,Math.min(height-span/2,y)),span,label];
    const view = otherView[key] || (id.endsWith('_ap') ? 'front' : 'side'), pair = lessons[lesson.pair];
    return {
      id:key,exam:id,model:lesson.model,group,name,en,question,check,action,note,refs,view,layer:0,frame:frames[key],
      lines:lines || corrections.map(text => text.replace(' → ','，')+'。'),
      label:corrections || ends ? '修正步驟' : '解剖地標',
      key:[...new Set(list.map(m => m[0]))].join(' → '),
      roi:list.map(m => place(m)),roiLandmarks:list.map(([,x,y,tx,ty]) => [x,y,tx,ty]),
      left:'左窗放大右側引線指向的地標。',
      ...(far && {film:'other'}),
      ...(corrections || ends ? {motionSec:({femur_ap_hip:1.44,femur_ap_whole:0.9,femur_lateral_patella:1.2,femur_lateral_trauma:1.44,leg_lateral_supine:1.44})[key] || 1.6} : {mode:'inspect'}),
      ...(corrections && {corrections,from:corrections[1].split(' → ')[0],to:corrections[2].split(' → ')[0]}),
      ...(ends && {from:ends[0],to:ends[1]}),
      ...(!corrections && !ends && {from:'第一個地標',to:'最後一個地標'}),
      ...(mode === 'cover' && {detailTitle:'兩端各一張',drawDetail:drawCover(lesson,lesson.model === 'left-femur',id === 'femur_ap')}),
      ...(mode === 'review' && {
        detailTitle:pair.near.label+'對照',
        drawDetail(ctx,choice,{current,extra}) {
          const [x,y,span] = extra ? place(pair.marks[pairKeys[choice]],pair.near.width) : place(list[choice]);
          ctx.drawImage(extra || current,x-span/2,y-span/2,span,span,0,0,600,600);
          ctx.fillStyle = 'rgba(2,5,10,.8)';
          ctx.fillRect(0,540,600,60);
          caption(ctx,extra ? pair.near.label+' · '+pair.marks[pairKeys[choice]][0] : '對照片未載入，顯示本片',300,570);
        },
      }),
      motionView:(lesson.model === 'left-femur' ? '左股骨' : '右小腿')+'骨模 · '+viewNames[view],
    };
  }

  for (const [id,lesson] of Object.entries(lessons)) {
    const {title,en} = App.getItem(id), {near,far} = lesson, pair = lessons[lesson.pair];
    const thigh = lesson.model === 'left-femur', region = thigh ? '左股骨' : '右小腿';
    const credit = f => [f.label+' · Nevit Dilmen',commons(f.file)];
    const references = {...lesson.references,...shared,near:credit(near),far:credit(far),pair:credit(pair.near)};
    App.registerExam(id,{
      id,title,en,model:lesson.model,position:lesson.position,overview:lesson.overview,
      modelCaption:region+'骨模 · 未配準',
      viewLabels:{front:'正面',back:'背面',side:'內側面',angle:'斜前方',high:'從腳端'},
      filmTitle:region+' '+near.label+' · 公開原片',filmSrc:near.src,filmWidth:near.width,filmHeight:near.height,
      filmAlt:region+near.label+' X 光影像',
      rawNote:'Nevit Dilmen · Wikimedia Commons · CC BY-SA 3.0 · 公開 JPEG，全幅縮小',
      refFilm:'作者 Nevit Dilmen，2011 年。來源沒有寫投照方向、年齡或診斷，也沒有說是正常片。'+(thigh ? '兩張片是否同一位病人，來源沒有寫。' : '膝端和踝端是不同的影像，不能拼接，也不能比較長度。'),
      refModel:'BodyParts3D '+(thigh ? '左側髖骨、股骨、髕骨、脛骨、腓骨，另加右側股骨、髕骨、脛骨、腓骨示範健側腿' : '右側股骨、髕骨、脛骨、腓骨、距骨、跟骨')+'。與原片未配準，偏差角度只供示意。',
      reviewNote:'標準、修正方向、引線位置與教材內容已由放射師確認。',
      references,sourceLinks:['near','far','pair','license','model'],allRefKeys:Object.keys(references),
      comparison:{
        src:far.src,width:far.width,height:far.height,filmTitle:region+' '+far.label+' · 公開原片',filmAlt:region+far.label+' X 光影像',
        other:far.label,current:near.label,
        extra:{src:pair.near.src,width:pair.near.width,height:pair.near.height,label:pair.near.label},
        order:thigh ? ['other','current','extra'] : ['current','other','extra'],
        button:'三張原片',title:region+' · 三張原片對照',partialTitle:region+' · 兩張原片對照',
        note:'三張是分開的影像，各片顯示倍率獨立。不能拼接，也不能比較長度。',
      },
      groups,topics:lesson.rows.map(row => topic(id,lesson,row)),drawProjection:drawLandmark,
    });
  }
})(window.XrayApp);
