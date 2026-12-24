// Craig Hacking, Radiopaedia rID 40900. Study 43604 image 3 is the erect film.
(function () {
  const topics = [
    {
      id:'erect_pa', group:'position', view:'angle', demo:'beam',
      name:'站立 PA 與側標', en:'Erect PA and marker', keywords:['直立', '豎立', 'ERECT', '背向管球', '腹部後前位'],
      question:'原片能確認站立嗎？哪一面靠接收器？',
      check:'核對病人、檢查紀錄與畫面左側的 R、ERECT。ERECT 說明直立體位，PA 方向需另外核對。',
      action:'病人能安全站立時，讓腹部前方向接收器，雙手扶穩兩旁，射束從背側往腹側。',
      note:'教材方向依指定 PA 文章。此病例的影像標為 Erect，沒有僅憑片上側標判定入射方向。',
      from:'看方向', to:'看側標', label:'核對順序', key:'青框圈出原片的 R 與 ERECT', left:'從背面看，水平射束由背側指向接收器',
      refs:['rp','side','film'],
    },
    {
      id:'erect_level', group:'position', view:'side', demo:'horizontal',
      name:'水平射束與液面', en:'Horizontal ray and fluid levels', keywords:['氣液面','液氣面','游離氣體','腹腔積氣','側臥位'],
      question:'為什麼站立腹部片要用水平射束？',
      check:'氣體和液體受重力分層。沿胃泡內氣液交界觀察水平方向，再查看其餘腹部與膈下區域。',
      action:'確認接收器直立且射束水平。無法安全站立時，先與團隊評估側臥水平射束等替代攝法。',
      note:'本例可在胃泡內看到水平交界。觀察氣液面需結合位置與病況，不能單憑一條線判定腸阻塞。',
      from:'射束傾斜', to:'水平射束', label:'射束方向', badLabel:'傾斜示意', passLabel:'水平射束示意',
      key:'線段示範水平，圈內為胃泡區', left:'從側面觀察橘色射束與直立板的夾角',
    },
    {
      id:'erect_rotation', group:'position', view:'back', layer:100, demo:'rotation',
      name:'雙肩與骨盆旋轉', en:'Symmetry of ribs and pelvis', keywords:['髂翼','閉孔','下位肋骨','左右對稱'],
      question:'左右下位肋骨和髂翼是否大致對稱？',
      check: '棘突要在中線，兩側髂翼寬度相近。右髂翼較寬，表示身體轉向右。左髂翼較寬，表示身體轉向左。這張站立片看不到閉孔。',
      action: '轉向右就往左轉回，轉向左就往右轉回，肩膀和骨盆一起正對接收器。無法站穩時先確保支撐與安全。',
      note:'脊柱本身可能有彎曲。中線只用來輔助比較，需一起看多個骨性地標。',
      from: '右髂翼較寬：轉向右', to: '左髂翼較寬：轉向左', label:'旋轉程度',
      key:'比較兩側髂嵴與軀幹中線', left: '從背面比較左右髂翼的寬度',
      motionSec: 1.6, corrections: ['兩側髂翼等寬', '右髂翼較寬：轉向右 → 往左轉回', '左髂翼較寬：轉向左 → 往右轉回'],
      refs:['camosun','rp','film'],
    },
    {
      id:'erect_center', group:'coverage', view:'angle', layer:100, demo:'center',
      name:'髂嵴上方 5 cm', en:'Midline above iliac crests', keywords:['中心點','中心線','CR','五公分','5cm','髂脊'],
      question:'與仰臥 KUB 比較，中心高度有何不同？',
      check:'先找兩側髂嵴最高處，再沿中線往頭側看。指定文章以髂嵴上方約 5 cm 為站立 PA 的中心參考。',
      action:'水平射束對準正中矢狀面，確認雙側橫膈都在照野內，再回看下腹範圍。',
      note:'兩條線表示相對位置。網頁縮圖未校正像素間距，不能用畫面量出實際 5 cm。',
      from:'髂嵴高度', to:'向上約 5 cm', label:'中心高度', badLabel:'髂嵴高度示意', passLabel:'上移示意',
      key:'白線為髂嵴參考，十字往頭側移動', left:'站立 PA 的中心由髂嵴往頭側移動',
    },
    {
      id:'erect_upper', group:'coverage', view:'back', layer:50, demo:'upper',
      name:'雙側橫膈與膈下', en:'Both hemidiaphragms', keywords:['上界','膈下游離氣體','腹腔游離氣體','膈頂','肝上緣'],
      question:'兩側橫膈最高點和膈下區都看得到嗎？',
      check:'由右側膈頂向外追到胸壁，再查看左側膈頂和胃泡。上方截切會使膈下氣體難以評估。',
      action:'站立腹部 PA 優先涵蓋雙側橫膈。核對接收器上緣和中心高度，避免只以髂嵴定好中心就結束。',
      note:'青線提示要追查的兩段膈面。胃泡位在左膈下，先辨認其輪廓，勿將所有透亮區都視為游離氣體。',
      from:'切到膈頂', to:'查看雙膈', label:'上界高度', badLabel:'上緣截切示意', passLabel:'恢復雙膈範圍',
      key:'打開上緣，沿左右膈面逐側檢查', left:'金色顯示橫膈與下位肋骨的相對位置', refs:['rp','film','anatomy'],
    },
    {
      id:'erect_sides', group:'coverage', view:'back', demo:'width',
      name:'側腹與全寬涵蓋', en:'Abdominal wall coverage', keywords:['皮膚邊緣','準直','雙側腹壁','分幅'],
      question:'兩側腰腹的外緣有沒有被切掉？',
      check:'從肋弓下緣沿雙側腹壁追至髂翼。逐邊檢查皮膚輪廓，確認沒有因軀幹偏心而遺漏一側。',
      action:'確認居中和接收器方向。若單幅無法完整涵蓋，依科內規範評估分幅，保留可辨識的重疊地標。',
      note:'照野應配合檢查目的與體型。示意只使用原來的畫面範圍，不推算需要曝光的次數。',
      from:'範圍過窄', to:'查看兩側', label:'照野寬度', badLabel:'側腹截切示意', passLabel:'已恢復全寬',
      key:'移開遮罩，依序查看兩側腹壁', left:'從背後看接收器左右邊界與腰部的關係',
    },
    {
      id:'erect_lower', group:'coverage', view:'back', layer:100, demo:'lower',
      name:'下腹與同例仰臥片', en:'Complementary supine view', keywords:['恥骨下支','骨盆下界','同例仰臥','配對','補充範圍'],
      question:'站立片最下方少了哪些骨盆結構？',
      check:'此片只到骨盆上部，無法檢查恥骨聯合及下支。開啟「同例仰臥」比對髂翼、薦骨與下方的差異。',
      action:'保留雙膈的同時盡量收入下腹。若未達檢查需求，先確認同次仰臥片有無涵蓋需要觀察的區域。',
      note:'來源共有三張片。配對窗選用可見恥骨聯合的第二張仰臥片，與主選單 KUB 的個案不同。',
      from:'看髂翼', to:'查下界', label:'追查下界', key:'橘線標出此片下緣，骨盆未全入片', left:'金色骨盆顯示下腹仍要核對的範圍',
    },
    {
      id:'erect_breath', group:'coverage', view:'frontOblique', layer:50, demo:'diaphragm',
      name:'呼吸時機與膈面', en:'Breathing and diaphragm position', keywords:['吸氣','屏息','閉氣','口令'],
      question:'屏息時，膈面和胃泡邊界是否清楚？',
      check:'檢查兩側膈面、肋骨下緣及胃泡是否有移動模糊。呼吸會改變膈面位置和上腹部涵蓋。',
      action:'請病人把氣吐完，停住不動，在呼氣末曝光。完成後提示恢復呼吸。',
      note:'依放射攝影教科書與 ACR 腹部攝影指引，採呼氣末曝光。示意比較吸氣與呼氣的膈面高低，未校正位移量。',
      from:'膈面較低', to:'膈面較高', label:'呼吸示意', key:'虛線比較膈面可能的位移', left:'可轉向側面，觀察橫膈與胃的相對位置', refs:['acr','film'],
    },
    {
      id:'erect_subphrenic', group:'review', name:'膈下透亮區', en:'Subdiaphragmatic lucencies',
      roi:[[215,112,198,'右膈頂與肝上緣'],[601,129,182,'左膈頂'],[504,162,157,'左膈下胃泡']],
      question:'右膈下與左膈下可以看到哪些不同的結構？',
      check:'沿右膈下與肝上緣查看，再轉到左側膈頂、胃泡。逐一辨認透亮區與橫膈之間的關係。',
      action:'確認雙膈完整、體位紀錄清楚。若有疑問，連同原始檢查、其他體位與臨床資料交由醫師判讀。',
      note:'本例用於正常解剖定位。未另外合成游離氣體，也不能藉這張縮圖排除病變。',
      from:'右膈下', to:'左側胃泡', label:'由右到左', key:'分別觀察兩側膈下及胃泡', left:'沿膈面找透亮區的位置與界限',
    },
    {
      id:'erect_fluid', group:'review', name:'胃泡與氣液交界', en:'Gastric air-fluid interface', keywords:['air fluid level','液平面','腸氣'],
      roi:[[505,171,131,'胃泡內的液面'],[558,290,193,'左上腹腸氣'],[221,455,206,'右側腹部']],
      question:'哪個區域有接近水平的氣液交界？',
      check:'先找左膈下胃泡的水平交界，再比對左上腹和右側腹部的腸氣。注意分布、形狀與周圍輪廓。',
      action:'回看是否採取直立體位與水平射束。結合其他體位和病況解讀，勿單看液面數量作結論。',
      note:'胃泡可有正常的氣液交界。原片上的水平界面保留在原位，放大框不會改動它。',
      from:'胃泡', to:'右側腹', label:'區域比較', key:'從胃泡內的水平界面移到兩側腸氣', left:'觀察氣體下緣是否形成水平線',
    },
    {
      id:'erect_motion', group:'review', filter:'motion', name:'移動與輪廓銳利度', en:'Motion and edge sharpness',
      roi:[[228,99,177,'右側膈面'],[372,442,172,'腰椎終板']],
      question:'模糊只出現在膈面，還是連腰椎也有？',
      check:'分別觀察膈面與腰椎邊緣。對照哪裡有相同方向的重影，並考慮呼吸與身體晃動的影響。',
      action:'確認有足夠支撐、站立時間可耐受，配合病況選擇攝影時機，先練習呼氣末閉氣口令。',
      note:'「回到原片」只消除本站加入的模糊效果，不能恢復原始檔案未記錄的細節。',
      from:'移動模糊', to:'回到原片', label:'模擬穩定度', badLabel:'模擬移動拖影', passLabel:'已移除模擬拖影',
      key:'切換膈面和骨緣檢查拖影', left:'按「對照原片」比較同一區域',
    },
    {
      id:'erect_detail', group:'review', name:'腸氣與腰椎細節', en:'Bowel gas and lumbar detail',
      roi:[[574,348,170,'左側結腸區'],[360,326,181,'腰椎與側方軟組織'],[540,605,185,'左下腹與髂翼']],
      question:'從上腹到髂翼，腸氣與軟組織能否區分？',
      check:'由左側結腸區往內看腰椎旁邊，再移到下腹。比較各處腸氣輪廓、軟組織與骨緣的清晰度。',
      action:'細節不足時先回到原始影像，核對移動、重疊、顯示條件與曝光指標，並確認下腹是否另有影像。',
      note:'此為站立 PA 教學案例。是否需要站立片取決於臨床目的，並非每次腹部檢查都要加拍。',
      from:'結腸區', to:'髂翼周圍', label:'觀察順序', key:'比較腸氣與不同厚度區域的細節', left:'切換上腹、椎旁與下腹區域',
    },
  ];
  const dome = 'M58 183 Q122 59 292 61 M438 99 C554 91 658 68 702 186';
  function draw({t, u, f, h, line, circle, label, marker, frame, excursion, stroke, target, rotated, verdict, mint, white, amber, color}) {
    switch(t.id) {
      case 'erect_pa':
        marker(37,437,53,71);
        line(109,472,157,472);
        label(227,472,'R 與 ERECT',mint);
        break;
      case 'erect_level':
        circle(507,161,63,mint,3);
        line(318,172+75*f,690,172-75*f,color,[],3.5);
        label(530,265,u===1?'水平參考':'角度示意',color);
        break;
      case 'erect_rotation':
        rotated(382,152,731,161,620,593,40);
        return verdict(382,110,['兩側髂翼近似等寬','右髂翼較寬','左髂翼較寬']);
      case 'erect_center':
        line(101,592,724,592,white);
        line(384,204,384,713,white);
        target(384,476,0,116);
        label(577,637,'髂嵴高度',white);
        break;
      case 'erect_upper': {
        const edge=9+152*f;
        frame(10,edge,790,h-10);
        if(edge<62) stroke(dome,mint,3,[10,7]);
        label(388,234,edge<62?'追查左右膈面':'留意上緣截切',edge<62?mint:amber);
        break;
      }
      case 'erect_sides':
        frame(10+117*f,10,790-117*f,h-9);
        break;
      case 'erect_lower':
        line(101,594+158*u,711,594+158*u,amber,[],4);
        label(u<0.5?394:215,535+146*u,u<0.5?'先看髂翼':'下腹未完整顯示',amber);
        break;
      case 'erect_breath':
        excursion(dome,43,u);
        break;
    }
  }
  window.XrayApp.registerProjection({
    id:'abdomen_pa_erect', reviewed:'第 03 章', model:'abdomen-erect', position:'成人站立', filmTitle:'腹部對照 · 站立 PA',
    article:['Radiopaedia · Abdomen (PA erect view) · Andrew Murphy','https://radiopaedia.org/articles/abdomen-pa-erect-view-1?lang=us'],
    film:{key:'abdomenPaErectFilmDataUrl', type:'png', width:1200, height:1144, author:'Craig Hacking', rid:40900,
      alt:'腹部站立參考片，R ERECT 在畫面左方，含雙膈及部分骨盆',
      note:'Normal abdominal radiograph，主片為 Erect 17225056，對照為 Supine 17225058。指定文章將此例列作站立 PA。病例原片標註體位，未另標 PA。'},
    comparison:{button:'同例仰臥', title:'同一個案的站立和仰臥腹部片',
      src:'assets/abdomen_pa_erect_pair_supine.png', width:1200,height:1200,
      other:'仰臥 Supine · 17225058', current:'站立 Erect · 17225056',
      note:'在兩張片上先找到髂嵴。站立片可見雙側橫膈，仰臥片則顯示恥骨聯合和下方骨盆。兩圖分別縮放，僅比較涵蓋範圍。主選單 KUB 使用另一個案。'},
    references:{camosun:['Camosun College · 影像分析','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=61'],acr:['ACR–SAR–SPR · Abdominal Radiography · Examination Technique','https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3']},
    refModel:'腹部模型顯示部分消化道、橫膈與骨盆，未重建重力對腸氣的影響。文章以 SID 100 cm、直放 35 × 43 cm 接收器及濾線柵為例。設備設定依科內流程。',
    layers:['白模','臟器','骨盆'], groups:['直立體位與水平射束','中心、照野與呼吸','膈下及氣液面觀察'], topics, draw,
  });
})();
