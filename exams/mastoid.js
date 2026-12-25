// Mastoid, Schuller lateral, 25° caudal. Film coordinates are pixels of the original files.
(function (App) {
  const references = {
    popescu:['Popescu 等 2024 · J Clin Med 13(22):6791','https://pmc.ncbi.nlm.nih.gov/articles/PMC11594670/'],
    popescu_license:['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],
    clark:["Clark's Positioning · 顳骨（只讀到摘要）",'https://doctorlib.org/medical/clarks-positioning/8.html'],
    r101:['Radiography101 · 顳骨擺位','https://radiography101.org/articles/temporal-bones-xray-positioning'],
    ce4rt:['CE4RT · 乳突擺位','https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-mastoid-process/'],
    wiki:["Wikipedia · Schuller's view",'https://en.wikipedia.org/wiki/Schuller%27s_view'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    mastoid_schuller:{
      cells:['乳突氣室',365,285,480,215,200],
      upper:['上方氣室',362,172,470,105,170],
      back:['後方氣室',425,308,540,300,170],
      tip:['乳突尖附近',318,378,220,450,190],
      ear:['外耳道',270,247,160,300,150],
      joint:['TMJ 附近',212,200,115,130,160],
      septa:['氣室隔間',340,325,470,395,130],
      far:['對側顱底，大概區域',180,425,90,360,200],
    },
  };
  const faults = {
    mastoid_schuller_rotation:['兩側乳突前後對齊','對側往前移，臉轉向板 → 轉離板','對側往後移，臉轉離板 → 轉向板'],
    mastoid_schuller_tilt:['兩眼連線垂直於板','對側太近，頭頂歪向板 → 扶離板','對側太遠，頭頂歪離板 → 扶向板'],
  };
  const single = {
    mastoid_schuller_beam:['角度不足，兩側靠近','尾側 25°，兩側分開'],
    mastoid_schuller_forward:['中心太前面，後方氣室切掉','中心在 EAM 後方 2.5 公分'],
  };
  const pairs = {mastoid_schuller_review:[[235,370,240],[350,360,170],[250,485,190]]}; // the other film

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    mastoid_schuller:[
      ['marker','側標：左右各照一張','Side marker','position','front',['cells','ear','tip'],
        '這張片是哪一側？','論文寫這張是左側。片上沒有 R 或 L，所以單看片子不能判斷。','曝光前核對醫囑和側標。側標標靠板的那一側。左右各照一張，用來比較。',
        '這張片沒有側標，不能當作側標的範例。骨模以右側貼板示範，方向和畫面上的片子一致。',['popescu','clark','wiki'],
        ['這張片沒有 R 或 L。','側標標靠板的那一側。','左右各照一張。']],
      ['coverage','範圍：乳突氣室全部入片','Coverage','position','side',['upper','back','tip'],
        '氣室全部入片了嗎？','從外耳道往後看，再往下看到乳突尖。氣室都要在片內。','先找外耳道，再看上方、後方和下方的氣室。有切邊就重新對中心。',
        '骨模沒有乳突氣室，虛線只標大概範圍。',['clark','r101'],
        ['先看上方的氣室。','再看後方的氣室。','往下看到乳突尖。']],
      ['center','中心：離板側 EAM 上 5、後 2.5 公分','Centring','position','side',['ear','cells','tip'],
        '射束要從哪裡進去？','射束往尾側 25°。從離板側 EAM 上方 5 公分、後方 2.5 公分進去。','先摸到離板側的外耳道口，往上量 5 公分，再往後量 2.5 公分，對中心。',
        '這是放射師選用的位置，來自 Clark’s 的引用。Popescu 等寫上方 7 公分、略偏後。TMJ 課是往前 1.3 公分，目標不同。引線標的是受檢側，不是進入點。',['clark','r101','popescu'],
        ['先摸離板側的外耳道口。','往上 5 公分，往後 2.5 公分。','射束從受檢側的乳突出來。']],
      ['lateral','真側位，耳廓往前折','True lateral, auricle forward','position','front',['cells','ear','tip'],
        '頭和耳朵要怎麼擺？','受檢側貼板。正中矢狀面平行於板，兩眼連線垂直於板。耳廓往前折，不要蓋住氣室。','從前面看兩眼連線，從上面看臉的方向。最後把受檢側的耳廓往前折。',
        '骨模沒有耳廓。耳廓沒有折，片上的氣室會疊到軟組織影。',['clark','wiki','popescu'],
        ['正中矢狀面，平行於板。','兩眼連線，垂直於板。','耳廓往前折。']],
      ['beam','對側疊上來：射束角不足','Beam angle','fault','front',['cells','ear','far'],
        '氣室上有另一側的骨頭嗎？','標準是兩側分開。對側疊上來，是射束角不足。','先確認頭位。頭位對了，頭不要動，去查管球，加到尾側 25°。',
        '「三張對照」裡有同一篇論文的病變片，氣室已經硬化。它的兩側岩骨分得很開，只用來看射束角的效果。偏差方向沿用已確認的 TMJ 課。Radiography101 寫 Schuller 是 30°，本課依院內常規用 25°。',['popescu','wiki','ce4rt','r101'],
        ['對側的乳突疊上來。','先看頭位，再查管球。','加到尾側 25°，兩側分開。']],
      ['rotation','旋轉：對側前後移','Rotation','fault','high',['cells','ear','joint'],
        '臉有沒有轉？','標準是正中矢狀面平行於板。對側乳突往前移，是臉轉向板。往後移，是臉轉離板。','從上面看臉的方向。轉向板，就轉離板。轉離板，就轉向板。轉到平行。',
        '偏差方向由骨模推得，和已確認的 TMJ 課相同，放射師同意採用。',['clark','popescu']],
      ['tilt','側傾：對側太近或太遠','Tilt','fault','front',['cells','tip','far'],
        '頭有沒有歪？','標準是兩眼連線垂直於板。對側太近，是頭頂歪向板。對側太遠，是頭頂歪離板。','歪向板，就把頭頂扶離板。歪離板，就把頭頂扶向板。扶到兩眼連線垂直於板。',
        '偏差方向由骨模推得，和已確認的 TMJ 課相同，放射師同意採用。射束角不足也會讓對側太近，先看兩眼連線，再查管球。',['clark','popescu']],
      ['forward','中心太前面：後方氣室切掉','Centring too far forward','fault','side',['back','cells','ear'],
        '後方的氣室有入片嗎？','標準是後方氣室完整。後方切掉，是中心太前面。','頭不要動。把中心往後移，回到 EAM 後方 2.5 公分。',
        '這張片的後方氣室有入片。偏差方向由位置推得，放射師同意採用。',['clark','r101'],
        ['中心太前，後方氣室切掉。','頭不要動。','中心往後移，氣室全部入片。']],
      ['cells','乳突氣室與乳突尖','Mastoid air cells and tip','anatomy','side',['cells','upper','tip'],
        '乳突氣室在哪裡？','氣室在外耳道的後方，像一格一格的小洞。乳突尖在最下面。','先找外耳道，往後看氣室，再往下找乳突尖。',
        '每個人的氣室大小不同。論文寫這張片多數氣室的透亮度降低，所以不是正常片。是不是病變，由醫師判定。',['popescu','wiki'],
        ['氣室在外耳道後方。','往上也有氣室。','最下面是乳突尖。']],
      ['canal','外耳道與 TMJ 的位置','Ear canal and TMJ','anatomy','side',['ear','joint','cells'],
        '外耳道前後各是什麼？','圓形的暗影是外耳道。前方是 TMJ，後方是乳突氣室。','先找外耳道，再往前看 TMJ，往後看氣室。',
        '這張片臉朝畫面左邊，所以左邊是前方。TMJ 和其他骨頭重疊，只標大概位置。',['popescu'],
        ['先找外耳道的暗影。','前方是 TMJ。','後方是乳突氣室。']],
      ['detail','氣室隔間與清晰度','Septa and sharpness','anatomy','side',['septa','cells','back'],
        '氣室的隔間清楚嗎？','隔間是一條條細的白線，要看得清楚。','邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '暫停呼吸沿用 TMJ 課，放射師同意採用。只有一部分變白或模糊，不一定是移動，由醫師判讀。',['popescu'],
        ['隔間是細的白線。','都模糊，先想到移動。','固定頭部，暫停呼吸。']],
      ['review','左右對照','Compare both sides','anatomy','side',['cells','ear','tip'],
        '左右要比什麼？','比氣室的範圍、透亮度和隔間。兩側的擺位和射束角要一樣，才能比。','先在兩張片找到外耳道，再比後方的氣室，最後比下方的氣室。',
        '左窗是同一篇論文的另一張片，臉朝另一邊。論文沒有寫側別，也沒有寫是同一位病人。這裡只練習怎麼比，不能當作同一位病人的左右對照。',['popescu','clark'],
        ['先比兩邊的氣室。','再找外耳道。','最後比下方的氣室。']],
    ],
  };

  const setup = {
    mastoid_schuller:{
      width:690,height:532,src:'assets/mastoid_schuller_film.jpg',label:'乳突 Schuller 側位',position:'真側位，受檢側貼板，尾側 25°',
      caption:'右側顳骨不透明，其他頭骨調成半透明',
      seen:{side:'從管球側看'},
      overview:'先確認側標、範圍、進入點和耳廓，再看射束角、旋轉、側傾和中心前後，最後看氣室、外耳道和 TMJ，並比較左右。',
      rawNote:'Popescu 等 2024 圖 1 · J Clin Med · CC BY 4.0 · 公開 JPEG',
      refFilm:'圖說寫左側岩乳突部、Schüller 投照，多數乳突氣室透亮度降低。方法段寫射束尾側 25–30°，真側位，耳廓往前折。片上沒有側標，年齡與病史沒有紀錄。這不是正常片。',
      review:'標準、題目、原片、引線、3D 方向與配音稿已由放射師確認（2026-12-25），同日定稿。',
      links:['popescu','popescu_license','model'],
      comparison:{
        src:'assets/mastoid_other_film.jpg',width:715,height:597,other:'另一張片',current:'本課主片',order:['current','other','extra'],
        extra:{src:'assets/mastoid_split_film.jpg',width:730,height:733,label:'病變片，兩側岩骨分開'},partialTitle:'乳突氣室對照',
        button:'三張對照',title:'乳突 Schuller 對照',note:'三張片來自同一篇論文，都不是正常片。論文沒有寫是不是同一位病人。各片顯示倍率獨立。',
      },
    },
  };
  App.registerFaceExams({setup,lessons,marks,faults,single,pairs,references});
})(window.XrayApp);
