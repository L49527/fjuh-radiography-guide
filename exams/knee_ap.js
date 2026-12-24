// Right knee AP. Coordinates refer to Häggström's 1067 × 1913 full image.
(function (App) {
  const topics = [
    {
      id:'kap_side', name:'右膝與投照方向', en:'AP projection and laterality', view:'angle', demo:'apBeam',
      keywords:['膝關節 AP','右膝','Dx','側標','前後位'], focus:['all','fibula','fibula'],
      question:'怎麼核對右膝前後位的方向和側別？',
      check:'對照身分、醫囑和投照紀錄。來源明載右膝 AP，畫面左緣可見 Dx，腓骨也在畫面左側。',
      action:'一般 AP 射線由膝前往後。曝光前核對實體側標和指定側別，避免遮住要觀察的部位。',
      note:'腓骨可以幫助認外側，但影像呈現方向可能不同。不能只憑畫面左右或骨頭位置判定側別。',
      from:'看右膝', to:'核對側標', key:'青框指向來源原有的 Dx 字樣', left:'右膝伸直骨模，橘箭頭由前往後', refs:['ap','side'],
    },
    {
      id:'kap_coverage', name:'照野與四周邊界', en:'Collimation and skin margins', demo:'coverage',
      keywords:['股骨遠端','脛腓骨近端','照野','準直','切邊'], focus:['femur','tibia','all'],
      question:'關節上下和兩側的範圍都足夠嗎？',
      check:'上方找股骨遠端，下方找脛骨、腓骨近端。再查看整個髕骨和兩側軟組織邊界。',
      action:'以關節置中，依體型、醫囑和植入物範圍核對四邊。先看全幅，再做局部放大。',
      note:'深色遮罩模擬照野太窄。移開遮罩只會顯示公開原片已有的範圍，無法補回未攝入的部分。',
      from:'範圍過窄', to:'看全幅', label:'照野範圍', badLabel:'照野截切示意', passLabel:'恢復原有片幅',
      key:'虛線框由關節向四邊展開', left:'由股骨往下，確認脛骨與腓骨近端', refs:['ap','protocol'],
    },
    {
      id:'kap_center', name:'髕骨尖與中心線', en:'Centering and patellar apex', view:'frontOblique', demo:'apCenter',
      keywords:['中心點','髕骨下極','CR','脛骨平台'], focus:['patella','tibia','all'],
      question:'找到髕骨尖之後，照野中心往哪裡看？',
      check:'先辨認髕骨下端，再往下找脛股關節。檢查關節是否大致置中，並回看整個影像邊界。',
      action:'一般伸膝 AP 可參考髕骨尖下方約 1.3 cm，依體型和脛骨平台方向調整中心線，核對院內規範。',
      note:'距離是 CE4RT 的體表定位參考。片上十字只指示關節區，不能用 JPEG 回推入射點或量測公分。',
      from:'找髕骨尖', to:'回看關節', key:'從髕骨下方搜尋脛股關節區', left:'橘箭頭提示 AP 方向，骨模未與原片配準',
    },
    {
      id:'kap_rotation', name:'股骨髁與旋轉', en:'Femoral condyles and rotation', view:'high', demo:'condyles',
      keywords:['股骨上髁','正位','內旋','外旋','旋轉'], focus:['femur','femur','fibula'],
      question:'兩側股骨髁的輪廓看起來對稱嗎？',
      check:'比較股骨內外髁的大小與輪廓，再對照脛骨平台、髁間隆起和腓骨頭。留意是否有一致的旋轉線索。',
      action:'能配合時讓整條腿對正，核對股骨內外上髁連線與接收器平行。疼痛或外傷時先確認可活動範圍。',
      note:'兩髁形狀本有差異。圈選只供比較，不以兩圈的距離或大小計算旋轉角度。',
      from:'看兩髁', to:'看腓骨頭', key:'先比兩髁，再看外側的腓骨頭', left:'從斜上方比較股骨髁、髕骨與腓骨的位置',
    },
    {
      id:'kap_patella', name:'髕骨與股骨重疊', en:'Patella over distal femur', view:'frontOblique',
      keywords:['膝蓋骨','髕骨位置','髕骨投影','patella'], focus:['femur','patella','patella'],
      question:'正面片上，能在股骨遠端看出髕骨嗎？',
      check:'從股骨遠端的重疊白影，找出髕骨上緣和下端。觀察髕骨相對兩個股骨髁的位置。',
      action:'確認膝部正對前方，再交叉檢查兩髁和腓骨頭。若髕骨輪廓不清，回看原始影像與同例側位。',
      note:'髕骨位在膝前方，AP 會與股骨重疊。個體差異和髕骨本身的位置也會影響外觀。',
      from:'看股骨遠端', to:'辨認髕骨', key:'青色虛線圈出髕骨搜尋區', left:'從斜前方看髕骨如何位在股骨前面', refs:['ap','latFilm'],
    },
    {
      id:'kap_spines', name:'髁間隆起與髁間窩', en:'Intercondylar eminence and fossa', view:'back',
      keywords:['脛骨棘','髁間隆突','髁間窩','tibial spines'], focus:['tibia','tibia','femur'],
      question:'脛骨平台中央的突起，對著哪個位置？',
      check:'由平台向中央追到脛骨髁間隆起，再看它相對上方股骨髁間窩的位置，並比較兩側平台。',
      action:'若中央地標偏斜，回查整條腿的旋轉和射束方向。合併髕骨與腓骨頭位置一起評估。',
      note:'此題只找正面片上的投影關係。一般 AP 看不到髁間窩的所有細節。',
      from:'沿平台看', to:'對照髁間窩', key:'先找下方突起，再看上方凹隙', left:'從後方看兩個股骨髁，模型左右與正面片相反',
    },
    {
      id:'kap_fibula', name:'腓骨頭與脛骨', en:'Proximal tibiofibular overlap', view:'angle',
      keywords:['近端脛腓關節','腓骨頸','腓骨頭重疊','fibular head'], focus:['all','all','all'],
      question:'腓骨頭重疊過多或過少，怎麼轉？',
      check:'標準是腓骨頭約 1/2 和脛骨重疊。再看股骨兩髁是否大致對稱，合併確認旋轉。',
      action:'重疊超過一半是外旋，整條腿往內轉。不到一半是內旋，整條腿往外轉。轉到重疊約一半。',
      note:'限一般前後位。先排除指定斜位及個體差異，勿單憑腓骨頭判定。疼痛或創傷勿強轉。',
      from:'重疊過多', to:'重疊過少', key:'兩種修正情境，非本片判定', left:'骨模是右膝正面。橘線是疊到脛骨的腓骨頭。示意，未校正。', refs:['ap', 'oblique'],
      motionSec:2, motionView:'右膝骨模 · 從正面看', corrections:['重疊約 1/2', '重疊過多 → 整腿內旋', '重疊過少 → 整腿外旋'],
    },
    {
      id:'kap_space', name:'關節間隙與射束角度', en:'Joint space and beam angle', view:'front',
      keywords:['脛股關節','負重','站立','關節縫','joint space','射束角度','平台前後緣','頭側角'], focus:['all','all','all'],
      question:'關節間隙沒打開，射束往哪邊調？',
      check:'標準是脛骨平台前後緣重疊，腓骨頭頂端約在平台下方 1.3 公分。前後緣分開時，用腓骨頭判斷方向。',
      action:'腓骨頭離平台較遠，射束太偏頭側，往足側調。離平台較近，射束太偏足側，往頭側調。',
      note:'1.3 公分是實際距離，不能用 JPEG 量。間隙變窄也可能和負重、屈膝或關節本身有關，本片沒有標明負重。經放射師審訂（2026-12-23）。',
      from:'射束太偏頭側', to:'射束太偏足側', key:'兩種修正情境，非本片判定', left:'沿射束方向看右膝。小圖是射束和平台的角度。示意，未校正。', refs:['ap','protocol'],
      motionSec:2.4, motionView:'右膝骨模 · 沿射束方向看', corrections:['前後緣重疊', '腓骨頭較遠 → 射束往足側', '腓骨頭較近 → 射束往頭側'],
    },
    {
      id:'kap_plateau', name:'脛骨平台三區', en:'Tibial plateau survey', keywords:['脛骨關節面','外側平台','內側平台'],
      roi:[[301,974,325,'外側平台'],[513,945,310,'髁間隆起'],[710,989,328,'內側平台']],
      question:'沿著脛骨平台，能依序找到哪三區？',
      check:'由腓骨側的外側平台，經過中央髁間隆起，再移至內側平台。逐段比較皮質輪廓與關節面。',
      action:'局部骨緣若不清楚，回看全片的旋轉和關節間隙，再以同例側位及原始檢查核對。',
      note:'放大框是閱讀順序，不是病灶框。單一投影的重疊可能讓部分關節面難以分辨。',
      key:'由外向內追蹤平台', left:'比較兩側平台和中央突起的輪廓',
    },
    {
      id:'kap_detail', name:'骨小樑與軟組織', en:'Trabeculae, cortex and soft tissue', keywords:['灰階','曝光','骨皮質'],
      roi:[[463,405,386,'股骨遠端'],[195,1424,352,'腓骨頸'],[864,871,392,'內側軟組織']],
      question:'粗、細骨緣和旁邊的軟組織都看得清楚嗎？',
      check:'從股骨遠端的骨小樑，移至腓骨頸的薄皮質，再看膝內側軟組織的明暗層次。',
      action:'細節不足時先查原始影像、顯示窗位、雜訊與曝光指標。不能由教學 JPEG 的亮度決定曝光條件。',
      note:'放大僅改變顯示倍率。影像沒有提供可還原原始灰階或劑量的資訊。',
      key:'在不同厚度的區域比較細節', left:'觀察骨小樑、皮質邊緣和軟組織層次',
    },
    {
      id:'kap_motion', name:'移動與骨緣銳利度', en:'Motion and cortical definition', filter:'motion',
      roi:[[311,733,376,'股骨外側髁'],[682,1052,380,'脛骨近端']],
      question:'骨緣模糊是移動造成的嗎？',
      check:'比較股骨髁及脛骨近端的皮質和骨小樑。若多處出現同向拖影，回查攝影時有沒有移動。',
      action:'依疼痛和活動能力提供支撐，說清楚保持不動的時間。拍完檢查原始影像，區分移動與解剖重疊。',
      note:'模糊是可移除的教學效果，並未判定這張原片發生移動。',
      from:'移動示意', to:'回到原片', label:'穩定程度', badLabel:'移動模糊示意', passLabel:'已移除模糊示意',
      key:'切換示意和原片比較骨緣', left:'先觀察股骨髁，再檢查脛骨平台附近',
    },
    {
      id:'kap_pair', name:'同例正側位對照', en:'AP to lateral correlation', keywords:['同例側位','配對','髕骨','關節間隙','腓骨頭'],
      roi:[[554,660,536,'髕骨'],[522,956,744,'脛股關節'],[212,1277,404,'腓骨頭']],
      pairRoi:[[246,719,484],[609,878,661],[877,1182,482]],
      question:'轉到同一人的側位，哪些骨影會重新重疊？',
      check:'對照髕骨在股骨上的投影，再找到脛股關節與腓骨頭。比較每一區在兩個方向的重疊差異。',
      action:'先核對同一人、同一側和方向，再來回看全片與局部。兩張片比例不同，勿直接比較像素距離。',
      note:'放大窗顯示同例側位，青框標在 AP。各區獨立選取，兩張影像沒有配準。',
      key:'AP 青框對應同例側位局部', left:'同一人的右膝側位，獨立放大對應區域', refs:['ap','lat'],
    },
  ];

  function draw({t,u,step,W,H,line,tag,ring,rect,point,cross,frame,mint,amber}) {
    switch (t.id) {
      case 'kap_side':
        rect(24,828,113,139,mint,7);
        point(76,839,219,354,'原片側標');
        if (step === 1) point(188,1300,575,1510,'腓骨',amber);
        break;
      case 'kap_coverage':
        frame(16+212*(1-u),24+645*(1-u),W-16-218*(1-u),H-24-710*(1-u));
        break;
      case 'kap_center':
        if (step === 0) ring(572,796,125,83);
        else cross(521,945);
        point(577,813,808,372,'髕骨尖區');
        if (step > 0) tag(543,1340,'關節中心示意',amber);
        break;
      case 'kap_rotation':
        ring(327,794,156,156);
        ring(728,801,155,163);
        if (step === 1) line(193,672,885,672,amber,[21,12]);
        if (step === 2) point(185,1275,532,1540,'腓骨頭',amber);
        break;
      case 'kap_patella':
        ring(559,659,237-18*u,227-24*u);
        point(522,479,732,265,'髕骨區');
        if (step === 2) line(309,923,782,944,amber,[19,12]);
        break;
      case 'kap_spines':
        if (step === 0) line(195,981,393,971,mint,[18,12]);
        else point(556,912,768,1283,'髁間隆起');
        if (step === 2) point(521,875,334,454,'髁間窩區',amber);
        break;
      case 'kap_fibula':
        line(191,1720,187,1498-168*u,mint,[19,14]);
        if (step === 0) { ring(327,794,156,156); ring(728,801,155,163); }
        ring(195,1283,130,161); point(241,1221,624,1480,'重疊區',step > 0 ? amber : mint);
        break;
      case 'kap_space':
        if (step === 0) { ring(285,983,132,46); ring(705,990,126,52); tag(500,760,'平台前後緣'); }
        else line(70,979,390,979,amber,[19,12]);
        line(70,1141,215,1141,step > 0 ? amber : mint,[19,12]);
        line(94,985,94,1135,step > 0 ? amber : mint);
        point(175,1141,470,1330,'腓骨頭頂端',step > 0 ? amber : mint);
        break;
    }
  }
  App.registerKnee({id:'knee_ap',topics,draw});
})(window.XrayApp);
