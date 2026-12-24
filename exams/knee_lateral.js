// Right knee lateral. Coordinates refer to Häggström's 1133 × 1939 full image.
(function (App) {
  const topics = [
    {
      id:'klat_side', name:'側標與前後方向', en:'Lateral view and orientation', view:'side', layer:50,
      keywords:['膝側位','右膝','Dx','前方','後方'], focus:['all','patella','femur'],
      question:'這張右膝側位的前方在哪一邊？',
      check:'來源明載右膝，片上左下可見 Dx。髕骨在畫面左方，股骨髁後緣在右方。先分清前後，再核對側別。',
      action:'核對醫囑、身分、實體側標和投照紀錄。側位可以有不同射束方向，不能只看髕骨朝向猜左右。',
      note:'本課以一般內外側位說明投照方向。公開片只註明右膝側位，沒有記錄臥位、負重或射束方向。',
      from:'辨認前後', to:'核對側標', key:'前方看髕骨，左下找原片 Dx', left:'右膝伸直骨模，原片為屈膝，兩者未配準', refs:['lat','side'],
    },
    {
      id:'klat_flexion', name:'屈膝與創傷例外', en:'Flexion and trauma precautions', demo:'flexion',
      keywords:['側臥','屈膝角度','創傷','水平射束','cross-table','20–30°'], focus:['all','tibia','all'],
      question:'一般側位的屈膝方式，適合直接套用在外傷嗎？',
      check:'從股骨與脛骨長軸看出膝部彎曲，並核對檢查目的。影片使用伸膝骨模，沒有重現原片屈曲程度。',
      action:'一般非創傷側臥常參考屈膝 20–30°。疑似骨折或活動受限時勿強行屈膝、翻身，依團隊評估採水平射束側位。',
      note:'請依病況與院內流程決定。圖中兩段虛線只幫助辨認骨幹走向，沒有量測個案角度。',
      from:'看兩骨長軸', to:'核對適用體位', key:'虛線提示股骨和脛骨走向', left:'骨模維持原有伸膝姿勢，只供認識解剖', refs:['lat','protocol','trauma'],
    },
    {
      id:'klat_center', name:'內外側位與中心線', en:'Mediolateral beam and centering', view:'frontOblique', demo:'latBeam',
      keywords:['內外側','中心點','中心線','CR','內上髁','頭側角'], focus:['femur','all','tibia'],
      question:'一般內外側位的射線往哪裡走？',
      check:'先找股骨遠端和脛骨平台之間的關節區。核對膝關節大致置中，也要保留前方髕骨。',
      action:'一般側臥時患側靠板，射線由內向外。文獻舉內上髁下約 2.5 cm、朝頭側約 5–7° 為例，依實際擺位調整。',
      note:'數值來自 CE4RT 側臥法，並非水平射束創傷攝法。箭頭只示意內外方向，不代表管球角度。',
      from:'找關節區', to:'檢查置中', key:'十字只提示關節區域', left:'從右膝內側斜看，箭頭指向腓骨所在的外側', refs:['lat','review'],
    },
    {
      id:'klat_coverage', name:'髕骨和照野邊界', en:'Coverage and suprapatellar region', demo:'coverage',
      keywords:['照野','髕上區','切邊','軟組織'], focus:['patella','patella','all'],
      question:'除了關節，哪些前方結構容易被切掉？',
      check:'檢查完整髕骨、髕上區及前方皮膚輪廓。向上看股骨遠端，向下找脛腓骨近端，最後檢查後方軟組織。',
      action:'依檢查目的和活動範圍調整接收器與照野，讓髕骨前方和上方留有足夠空間。',
      note:'深色區是截切示意。回到公開片仍要人工檢查全部邊界，不自動判定涵蓋完整。',
      from:'前方截切', to:'看全幅', label:'照野範圍', badLabel:'髕骨截切示意', passLabel:'恢復原有片幅',
      key:'展開前緣，找回原片中的髕骨', left:'從內側看清楚髕骨在股骨的前方', refs:['lat','protocol','trauma'],
    },
    {
      id:'klat_posterior', name:'腓骨頭與股骨髁後緣', en:'Posterior condylar superimposition', view:'side',
      keywords:['真側位','腓骨頭重疊','股骨內外髁','後緣重疊','旋轉','posterior condyles'], focus:['all','all','all'],
      question:'兩髁沒疊好，怎麼從腓骨頭看出旋轉方向？',
      check:'先看腓骨頭被脛骨蓋住多少。再找內收肌結節辨認內髁，比較兩髁後緣。',
      action:'蓋太多，確認內髁偏後，整腿稍外旋。露太多，確認內髁偏前，整腿稍內旋。再看後緣有沒有疊好。',
      note:'一般側臥內外側位。腓骨頭只供參考，分不清兩髁就回頭檢查擺位。整條腿一起轉，別只扭腳。創傷或疼痛勿強轉。',
      from:'辨認內髁', to:'內髁偏前', key:'兩種修正情境，非本片判定', left:'看腓骨頭和兩髁後緣。腓骨頭只供參考。', refs:['lat', 'alignment', 'correction','fibularOverlap'], corrections:['辨認內髁', '內髁偏後 → 整腿外旋', '內髁偏前 → 整腿內旋'],
    },
    {
      id:'klat_distal', name:'股骨髁下緣與高低', en:'Distal condylar alignment',
      keywords:['高低差','下緣重疊','上下錯位','傾斜','射束角度'], focus:['all','all','all'],
      question:'兩髁下緣錯開，射束往哪調？',
      check:'先看大腿有沒有墊穩、傾斜或旋轉。再看內髁下緣比外髁高還是低。',
      action:'腿保持不動。內髁偏低，射束往頭側調。內髁偏高，往足側調。',
      note:'一般內外側位從目前的射束角度微調。兩髁差多少，不能直接換算成角度。',
      from:'內髁偏低', to:'內髁偏高', key:'兩種修正情境，非本片判定', left:'沿射束方向看右膝。小圖從正面看射束和兩髁。示意，未校正。',
      motionSec:1.2, motionView:'右膝骨模 · 沿射束方向看', refs:['lat', 'alignment', 'correction'], corrections:['比較兩髁下緣', '內髁偏低 → 射束往頭側', '內髁偏高 → 射束往足側'],
    },
    {
      id:'klat_patella', name:'髕股關節間隙', en:'Patellofemoral joint in profile',
      keywords:['髕骨後緣','髕股關節','髕骨尖','patellofemoral'], focus:['patella','femur','patella'],
      question:'髕骨是否呈側影，和股骨之間的間隙清楚嗎？',
      check:'從髕骨上緣沿後方關節面向下，查看與股骨之間的間隙及髕骨尖。注意骨緣重疊的區段。',
      action:'回看膝部屈曲與旋轉，再對照股骨髁後緣。疼痛或疑似髕骨骨折時，避免為打開間隙強迫屈膝。',
      note:'來源作者註明髕股關節上緣有極小骨贅。此例用於觀察側影，不當作每個人的正常形態標準。',
      from:'找髕骨', to:'追到髕骨尖', key:'由髕骨後緣向下看關節間隙', left:'髕骨位於前方，注意與股骨之間的空間', refs:['lat','review'],
    },
    {
      id:'klat_fibula', name:'腓骨頭與近端重疊', en:'Fibular head in profile', view:'outside',
      keywords:['腓骨頭','近端脛腓關節','脛骨後方'], focus:['fibula','tibia','femur'],
      question:'在側位片上，腓骨頭和脛骨怎麼重疊？',
      check:'沿著較細的腓骨往上，辨認腓骨頭和脛骨近端後方的部分重疊，再回看股骨髁後緣。',
      action:'若重疊情形和預期不同，先核對投照方法、下肢旋轉及斜度，再與同例 AP 比較。',
      note:'外側觀察鏡可看清腓骨，前後方向與主片相反。腓骨頭的位置只是輔助線索。',
      from:'沿腓骨向上', to:'對照股骨髁', key:'由後下方向上找腓骨頭', left:'從外側看腓骨，前後方向與原片相反', refs:['lat','apFilm'],
    },
    {
      id:'klat_soft', name:'髕上區與前方軟組織', en:'Suprapatellar and anterior soft tissue',
      keywords:['髕上囊','髕上脂肪墊','髕骨下極','脛骨粗隆','皮膚邊緣'],
      roi:[[312,412,476,'髕上區'],[211,802,410,'髕骨前緣與下端'],[423,1140,424,'脛骨粗隆區']],
      question:'髕骨上下的軟組織層次看得出來嗎？',
      check:'先看髕骨上方，再沿髕骨前緣到下端，繼續向下找脛骨粗隆。檢查軟組織範圍及明暗層次。',
      action:'回查照野前緣、顯示窗位和原始影像。外傷若需評估液面，應核對是否採用水平射束與適當體位。',
      note:'這張公開側位沒有註明採用水平射束。不能依此示例排除關節積液或其他病變。',
      key:'依序看髕骨上方、前緣與下方', left:'放大前方軟組織，留意皮膚輪廓', refs:['lat','trauma'],
    },
    {
      id:'klat_plateau', name:'脛骨平台前後緣', en:'Tibial plateau in profile', keywords:['平台後緣','髁間隆起','脛骨關節面'],
      roi:[[469,993,334,'平台前緣'],[625,942,342,'平台中央'],[813,979,360,'平台後緣']],
      question:'平台的前後緣和腓骨頭能分開追蹤嗎？',
      check:'從脛骨平台前方往後看，辨認中央隆起、後緣和下方的腓骨頭，再判斷哪一段受到重疊影響。',
      action:'有疑問時先回看股骨髁的重疊，再和同例前後位比較。評估量測條件需使用合適的原始檢查。',
      note:'屈曲、旋轉與肢體傾斜都會影響側位投影。此處不測量脛骨平台後傾角。',
      key:'沿脛骨平台由前向後', left:'比較平台後緣和較下方的腓骨頭', refs:['lat','alignment'],
    },
    {
      id:'klat_motion', name:'移動與雙重骨緣', en:'Motion versus overlapping cortices', filter:'motion',
      roi:[[238,715,460,'髕骨邊緣'],[732,728,387,'股骨髁後緣']],
      question:'是整張模糊，還是只有兩個髁的邊緣錯開？',
      check:'檢查髕骨與股骨髁後緣的銳利度。多處同向拖影提示移動可能，兩道清楚的骨緣也可能來自兩髁未重合。',
      action:'檢查疼痛、支撐和穩定度。先核對原片與姿勢，再判斷模糊或重疊是否妨礙評估。',
      note:'移動效果只用於比較。移除效果後仍有兩道骨緣，不代表可以由此判定移動。',
      from:'移動示意', to:'回到原片', label:'穩定程度', badLabel:'移動模糊示意', passLabel:'已移除模糊示意',
      key:'比較兩處骨緣的清晰度', left:'先看髕骨，再看股骨髁後緣', refs:['lat','review'],
    },
    {
      id:'klat_pair', name:'同例側位回看 AP', en:'Lateral to AP correlation', keywords:['同例 AP','正側對照','脛骨平台','髕骨尖'],
      roi:[[267,849,365,'髕骨下端'],[566,717,585,'股骨髁'],[648,987,525,'脛骨平台']],
      pairRoi:[[569,766,444],[529,741,842],[501,993,752]],
      question:'側位上重疊的股骨髁，回到 AP 怎麼分辨？',
      check:'先找髕骨尖，再看側位接近重疊的兩個股骨髁。回到正面辨認內外兩髁和兩側脛骨平台。',
      action:'核對兩張片的個案與側別，先看整體方向再比局部。別把不同投照下的寬度直接相減。',
      note:'放大窗是同例前後位。框選各自的解剖區域，沒有推算同一像素在另一張影像上的位置。',
      key:'側位青框對應同例 AP 局部', left:'同一人的右膝 AP，獨立放大對應區域', refs:['lat','ap'],
    },
  ];

  function draw({t,step,u,W,H,ring,tag,rect,line,point,cross,frame,mint,amber}) {
    switch (t.id) {
      case 'klat_side':
        point(146,678,219,321,'前方');
        point(797,715,972,470,'後方');
        if (step === 2) { rect(116,1141,150,139,mint,7); tag(197,1371,'原片側標'); }
        break;
      case 'klat_flexion':
        line(746,87,516,649,mint,[25,16],8);
        line(635,1049,901,1774,amber,[25,16],8);
        tag(370,164,'股骨'); tag(490,1613,'脛骨',amber);
        break;
      case 'klat_center':
        if (step === 0) ring(550,747,260,161);
        else { cross(589,921); tag(752,1357,'關節中心示意',amber); }
        break;
      case 'klat_coverage':
        frame(17+310*(1-u),21+375*(1-u),W-17-55*(1-u),H-21-604*(1-u));
        break;
      case 'klat_posterior':
        ring(863,1122,86,132);
        point(881,1125,507,1170,'腓骨頭',mint);
        ring(775,688+56*u,75,145-14*u);
        point(796,695+57*u,929,346,'後緣');
        break;
      case 'klat_distal':
        ring(568,866,166,73);
        point(579,900,300,1514,'下緣');
        break;
      case 'klat_patella':
        if (step === 0) ring(204,725,146,211);
        if (step === 1) point(265,662,529,351,'髕股間隙');
        if (step === 2) point(225,893,204,1381,'髕骨尖');
        break;
      case 'klat_fibula':
        line(1026,1540,905,1262-103*u,mint,[19,12]);
        if (step > 0) ring(863,1122,86,132);
        if (step === 2) point(793,706,932,367,'後緣',amber);
        break;
    }
  }
  App.registerKnee({id:'knee_lateral',topics,draw});
})(window.XrayApp);
