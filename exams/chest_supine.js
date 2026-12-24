// Yi-Jin Kuok, Radiopaedia rID 17910. The PA was acquired the following day.
(function () {
  const topics = [
    {
      id:'sup_ap', group:'position', view:'angle', demo:'beam', name:'仰臥 AP 與床邊標記', en:'Mobile AP supine',
      keywords:['臥位','MOBILE','SUPINE','床邊胸片','可攜式','portable'],
      question:'這張胸片怎麼確認是床邊仰臥 AP？',
      check:'核對病人及投照紀錄。畫面右上有 L、SUPINE、MOBILE，分別提示病人左側、仰臥及移動式攝影。',
      action:'不宜站或坐起時依病況採仰臥。接收器置於背側，射束由前往後。先確認病人與必要設備安全。',
      note:'本例 AP 方向由病例紀錄確認。MOBILE 只說明使用移動式設備，不能單獨判定病人體位。',
      from:'看射束', to:'核對體位', label:'核對順序', key:'青框指出側別與體位標記', left:'由床邊看射束穿過前胸指向背後的接收器',
      refs:['rp','side','film'],
    },
    {
      id:'sup_chin', group:'position', view:'angle', demo:'chin', name:'下巴與肺尖', en:'Chin and apices', keywords:['頭頸','頸椎','下顎'],
      question:'下顎、肩膀或外物有沒有蓋住肺尖？',
      check:'由上氣道往左右肺尖看，留意下顎骨、床單或固定器是否遮住胸廓入口及上肺野。',
      action:'病況允許才協助下巴稍抬，雙臂自然放在身側。頸椎保護或創傷限制優先，避免擅自移動頭頸。',
      note:'橘線示意低頭可能造成的遮蔽。模型為一般觀察用途，沒有模擬頸托或個別活動限制。',
      from:'低頭遮蔽', to:'移開下顎', label:'下巴位置', badLabel:'下顎重疊示意', passLabel:'已移除模擬遮蔽',
      key:'比較下顎與左右肺尖區域', left:'從床邊觀察下巴和胸廓入口',
    },
    {
      id:'sup_rotation', group:'position', view:'front', layer:100, demo:'rotation', name:'鎖骨內端與旋轉', en:'Medial clavicles and rotation',
      keywords:['棘突','胸鎖關節','肩膀','中線'],
      question:'兩側鎖骨內端到棘突的距離相近嗎？',
      check: '兩側鎖骨內端到棘突要等距。右鎖骨離得較遠，表示身體轉向右。左鎖骨離得較遠，表示身體轉向左。',
      action: '轉向右就墊高右側，往左轉回。轉向左就墊高左側，往右轉回。肩膀和骨盆一起動。外傷或無法移動時不要勉強，保留並說明限制。',
      note:'胸椎偏曲及鎖骨不對稱會影響比較。線段是觀察提示，未測量原片旋轉角度。',
      from: '右鎖骨較遠：轉向右', to: '左鎖骨較遠：轉向左', label:'旋轉程度',
      key:'比較兩側鎖骨內端與棘突中線', left: '看兩側肩膀，離床面要一樣高',
      motionSec: 1.6, corrections: ['兩側等距', '右鎖骨較遠：轉向右 → 墊高右側，往左轉回', '左鎖骨較遠：轉向左 → 墊高左側，往右轉回'],
      refs:['camosun','rp','film'],
    },
    {
      id:'sup_angle', group:'position', view:'side', demo:'caudal', name:'足側角與鎖骨高度', en:'Caudal angle', keywords:['足側角','管球角度','第四肋','肺尖','鎖骨'],
      question:'射束往足側的角度，和胸廓配合嗎？',
      check:'鎖骨內端約在第 4 肋，鎖骨上方約露出 2.5 公分肺尖。鎖骨偏低、肺尖露得多，是足側角太大。鎖骨偏高、肺尖露得少，是足側角不足。',
      action:'角度太大就減少足側角，不足就增加。教學資料以約 5° 為例，實際角度要配合病人的胸廓。先排除旋轉，再改角度。',
      note:'圖中的射束角度已放大，只示範方向，不能當成設定值。鎖骨高度也受體型和肩膀位置影響。',
      from:'鎖骨偏低：足側角太大', to:'鎖骨偏高：足側角不足', label:'修正步驟', motionSec:1.6,
      corrections:['射束配合胸廓','鎖骨偏低：足側角太大 → 減少足側角','鎖骨偏高：足側角不足 → 增加足側角'],
      key:'橫線示範鎖骨投影高度變化', left:'病人不動，只改變射束角度，角度已放大', refs:['camosun','supineAngle','film'],
    },
    {
      id:'sup_center', group:'coverage', view:'angle', layer:100, demo:'center', name:'T7 與中心線', en:'Central ray at T7',
      keywords:['胸骨上切跡','頸靜脈切跡','7 cm','第七胸椎','SID'],
      question:'從前胸找中心，如何對應第七胸椎？',
      check:'以胸廓中線及 T7 高度為參考，再確認兩側肺尖、肺底與肋膈角是否收入。',
      action:'教學資料以胸骨上切跡下 8–10 cm 作為成人外部參考，Radiopaedia 寫約 7 cm。依體型與床面核對接收器、中心線及照野。',
      note:'橘箭頭與金色 T7 來自示意模型。網頁沒有量出病人的實際深度、距離或第七胸椎位置。',
      from:'中心偏低', to:'T7 高度', label:'中心高度', badLabel:'偏低示意', passLabel:'T7 高度示意',
      key:'十字移向胸廓中部參考圈', left:'金色標示模型 T7，橘箭頭顯示射束方向',
    },
    {
      id:'sup_field', group:'coverage', view:'front', layer:100, demo:'field', name:'肺尖到肋膈角', en:'Apices and costophrenic angles',
      keywords:['照野','準直','肺底','CP angle','肋膜'],
      question:'從兩側肺尖追到肋膈角，哪個邊界最容易漏掉？',
      check:'先看兩側肺尖，再沿胸壁外緣往下到肋膈角。仰臥時一側可能接近片緣，需分側確認。',
      action:'確認板面置中。文章的照野參考為肩關節上約 5 cm 至第 12 肋下方，兩側達肩鎖關節。',
      note:'依病人與接收器調整範圍。此例左側肋膈角接近影像邊緣，放大時仍要回看全片。',
      from:'肺底截切', to:'查看下界', label:'下緣高度', badLabel:'肺底截切示意', passLabel:'已恢復下方範圍',
      key:'追查肺尖、胸壁與左右肋膈角', left:'綠框提示照野，注意下緣與兩側肺底',
    },
    {
      id:'sup_breath', group:'coverage', view:'front', layer:100, demo:'respiration', trackRibs:true, ribMax:8,
      name:'吸氣與 8 根後肋', en:'Inspiration and posterior ribs', keywords:['停氣','第八肋','8 ribs','屏氣','肋骨計數','肺容積'],
      question:'仰臥吸氣程度可從哪些線索判斷？',
      check:'沿橫膈往上辨認後肋，配合肺容積與病況。指定文章以橫膈上至少可見 8 根後肋作為仰臥片參考。',
      action:'可配合時先練習吸氣、屏息，完成後提醒正常呼吸。呼吸支持中的病人由照護團隊協調時機。',
      note:'逐肋工具標出模型第 1 至 8 對，沒有替原片計數。不可將肋骨根數單獨當成重照門檻。',
      from:'吸氣較淺', to:'吸氣展開', label:'吸氣幅度', badLabel:'吸氣較淺示意', passLabel:'吸氣展開示意',
      key:'虛線示範膈面移動', left:'金色逐對追蹤，轉向床板下方看後肋', refs:['rp','breath','film'],
    },
    {
      id:'sup_heart', group:'coverage', view:'side', layer:100, demo:'divergence', name:'心影放大與 PA 對照', en:'AP magnification versus PA',
      keywords:['隔日PA','同例 PA','縱膈','心胸比','心臟','放大率','OID'],
      question:'為什麼仰臥 AP 的心影可能看起來較寬？',
      check:'比較心影、縱膈及膈面高度。AP 時心臟離背側接收器較遠，投影放大及吸氣不足都會影響外觀。',
      action:'開啟「同例 PA」，分別辨認心緣與肺容積。先核對體位、攝影距離和時間，再比較兩次外觀。',
      note:'PA 是同一個案隔天的影像，拍攝條件與時間不同。不能把所有差異都歸於投照方向，也不直接據此判定心臟擴大。',
      from:'看心影', to:'看胸廓', label:'比較範圍', key:'線段由心影區延伸至兩側胸廓', left:'從床邊看射束發散，虛擬光源距離只供示意',
      refs:['rp','film','geometry','breath'],
    },
    {
      id:'sup_leads', group:'coverage', view:'front', demo:'leads', name:'監測導線與外物', en:'Monitoring leads and superimposition',
      keywords:['電極','ECG','管路','床單','異物','金屬'],
      question:'這條看似橫跨上胸的白線從哪裡來？',
      check:'沿病人右肩附近的電極及導線往另一側追，辨認它與肺尖、氣管和鎖骨重疊的位置。',
      action:'與照護團隊確認後才整理可移動的外部線材。必要監測、維生與固定裝置保留，不自行拔除或中斷。',
      note:'橘線只引導追蹤畫面中的外部導線，沒有移除原片上的線材或判讀管端位置。',
      from:'找電極', to:'追查走向', label:'觀察順序', key:'從電極沿上胸追查外部導線', left:'沿橘色示意線看外部導線與上胸的重疊',
    },
    {
      id:'sup_airway', group:'review', name:'氣道與肺尖重疊', en:'Airway and apices',
      roi:[[414,138,177,'上段氣管'],[305,190,162,'右肺尖'],[535,196,172,'左肺尖']],
      question:'上氣道和兩側肺尖有哪幾種重疊？',
      check:'從頸部含氣柱往胸廓入口追，分別查看左右肺尖。注意橫過上胸的導線、鎖骨和肩胛骨邊緣。',
      action:'回看原始影像與病人可配合程度，記錄遮蔽區域。必要裝置不能為改善影像而擅自移動。',
      note:'本例同時有骨骼和外部導線重疊。對照完整影像後再描述哪一段看不清楚。',
      from:'氣管', to:'左肺尖', label:'軀幹上方', key:'依序看上氣道與兩側肺尖', left:'區分氣道含氣柱、鎖骨與外部導線',
    },
    {
      id:'sup_retrocardiac', group:'review', name:'心後區與縱膈', en:'Retrocardiac detail and mediastinum',
      roi:[[433,280,191,'上縱膈'],[459,438,177,'心影後方'],[574,505,171,'左心緣與膈面']],
      question:'心影重疊處仍能分辨淡淡的肋骨嗎？',
      check:'先看上縱膈，再移到心影後方，辨認淡淡的肋骨與肺紋理，最後比較左心緣和膈面。',
      action:'評估旋轉、吸氣、重疊與顯示條件。缺少細節時先回原始檢查核對曝光指標及影像處理。',
      note:'仰臥 AP 與一般 PA 的投影放大不同。此處用於比較可見細節，沒有量測心胸比。',
      from:'上縱膈', to:'左心緣', label:'區域比較', key:'由上縱膈移到心後區與左側膈面', left:'觀察穿過心影的肋骨及肺紋理',
    },
    {
      id:'sup_motion', group:'review', filter:'motion', name:'呼吸移動與膈面', en:'Motion at the bases',
      roi:[[205,504,184,'右側膈面'],[549,507,166,'左側膈面']],
      question:'兩側橫膈是否都能找到清楚的連續輪廓？',
      check:'比較左右橫膈邊緣，尋找模糊、拖影或局部重疊。將可疑邊界與鄰近肋骨一併比較。',
      action:'確認床面穩定，依病人呼吸狀況配合照護團隊選擇時機。無法配合時保留限制說明。',
      note:'網站模擬的移動方向固定。移除效果後仍看不清的區域，需要回到原始影像確認。',
      from:'移動模糊', to:'回到原片', label:'模擬穩定度', badLabel:'模擬移動拖影', passLabel:'已移除模擬拖影',
      key:'切換兩側橫膈比較銳利度', left:'按「對照原片」檢查相同位置',
    },
    {
      id:'sup_markings', group:'review', name:'肺紋理與清晰度', en:'Pulmonary vascular markings', keywords:['肺血管','肺門','曝光','雜訊'],
      roi:[[299,338,141,'右肺門'],[177,401,155,'右側周邊肺野'],[621,356,150,'左側肺野']],
      question:'從肺門往外，能追到多細的肺紋理？',
      check:'從右肺門追向周邊，再比較左側肺野。留意肋骨、肩胛骨與肺紋理重疊時，哪些細線仍可辨認。',
      action:'將清晰度與吸氣、移動、曝光和影像處理一起檢查。回原始影像調整顯示，避免只看縮圖決定條件。',
      note:'仰臥或吸氣較淺都會改變肺野外觀。可開啟配對窗，比較隔日 PA 的肺展開情形。',
      from:'右肺門', to:'左肺野', label:'由內往外', key:'依序比較肺門和雙側肺野', left:'沿血管影向外看邊界與重疊',
      refs:['rp','film','breath'],
    },
  ];
  const apices = 'M190 219 Q309 106 381 159 M462 162 Q512 112 611 207';
  function draw({t,u,f,h,ink,marker,line,stroke,rect,circle,label,rotated,verdict,fault,good,target,frame,excursion,mint,amber,color,white}) {
    switch(t.id) {
      case 'sup_ap':
        marker(646,26,107,132);
        label(497,68,'體位與側標',mint);
        line(571,69,626,69);
        break;
      case 'sup_chin':
        stroke(apices,mint,3,[9,5]);
        ink.save();
        ink.translate(0,-270*u);
        ink.globalAlpha = Math.min(1,3*f);
        stroke('M248 11 L287 155 Q385 277 510 159 L574 12',amber,4,[11,7],'#ffbe5955');
        ink.restore();
        break;
      case 'sup_rotation':
        rotated(413,54,401,363,463,208,34);
        return verdict(427,455,['兩側近似等距','右側較遠','左側較遠']);
      case 'sup_angle': {
        const y = 208+44*fault;
        stroke(apices,mint,3,[9,5]);
        line(250,208,576,208,white);
        for(const [a,b] of [[250,363],[463,576]]) line(a,y,b,y,good?mint:amber,[],5);
        return verdict(427,455,['鎖骨高度正常','鎖骨偏低','鎖骨偏高']);
      }
      case 'sup_center':
        line(410,79,410,596,white);
        target(410,341,0,116);
        line(121,341,698,341,white);
        label(579,301,'胸中部示意');
        break;
      case 'sup_field': {
        const bottom = 459+188*u;
        frame(19,21,774,bottom);
        stroke(apices,mint,3,[9,6]);
        for(const x of [63,745]) if(bottom>595) circle(x,579,26,mint);
        if(bottom<575) label(402,568,'下方截切示意',amber);
        break;
      }
      case 'sup_breath':
        excursion('M56 581 Q139 458 313 521 M462 581 Q643 444 751 580',79);
        break;
      case 'sup_heart': {
        const x = 311-215*u, end = 681+54*u;
        line(x,472,end,472,mint,[],3);
        for(const a of [x,end]) line(a,450,a,494,mint,[],3);
        label(455,556,u<0.5?'心影區':'胸廓範圍示意');
        break;
      }
      case 'sup_leads': {
        circle(91,176,23,mint,3);
        ink.save();
        ink.beginPath();
        ink.rect(59,22,76+651*u,196);
        ink.clip();
        stroke('M93 166 Q279 187 437 181 C572 179 651 69 784 61',amber,4,[12,6]);
        ink.restore();
        label(224,110,'追查導線',amber);
        break;
      }
    }
  }
  window.XrayApp.registerProjection({
    id:'chest_supine', reviewed:'第 03、04 章', model:'chest-supine', supine:true, position:'成人仰臥', filmTitle:'胸片對照 · 仰臥 AP',
    article:['Radiopaedia · Chest (supine view) · Andrew Murphy','https://radiopaedia.org/articles/chest-supine-view-1?lang=us'],
    film:{key:'chestSupineFilmDataUrl', width:1200, height:1012, author:'Yi-Jin Kuok', rid:17910,
      alt:'床邊仰臥 AP 胸片，右上有 L、SUPINE、MOBILE，導線橫跨上胸',
      note:'Differences in PA versus AP projection on a chest radiograph。先拍仰臥 AP 1970782，隔天拍 PA 1970789，兩次的吸氣與採像條件不同。'},
    comparison:{button:'同例 PA', title:'同一個案的仰臥 AP 與隔日 PA',
      src:'assets/chest_supine_pair_pa.jpg', width:1200,height:1059,
      other:'隔日 PA · 1970789', current:'仰臥 AP · 1970782',
      note:'先看鎖骨和橫膈，再比較縱膈與心影。兩張影像拍攝時間、體位與吸氣不同，顯示比例也各自調整。請勿從螢幕量測放大率。主選單 PA 教材另用其他個案。'},
    references:{
      camosun:['Camosun College · 影像分析','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=58'],
      supineAngle:['RadTechOnDuty · AP chest（教科書轉載）','http://www.radtechonduty.com/2011/12/ap-chest.html'],
      geometry:['Radiology Masterclass · AP / PA projection','https://www.radiologymasterclass.co.uk/tutorials/chest/chest_quality/chest_xray_quality_projection'],
      breath:['Radiology Masterclass · Inspiration and lung volume','https://www.radiologymasterclass.co.uk/tutorials/chest/chest_quality/chest_xray_quality_inspiration'],
    },
    refModel:'仰臥模型為空間關係示意，未模擬重力、導管深度或真實投影放大。文章以 SID 180 cm 及 35 × 43 cm 接收器為例。床邊距離、濾線柵與曝光條件依現場及科內規範。',
    groups:['仰臥體位與旋轉','中心、呼吸與投影','床邊胸片局部觀察'], topics, draw,
  });
})();
