// Arai et al., Figures 1 and 2. Coordinates measured on 480px-high proxies.
// Each landmark is converted to the source PNG grid before drawing.
(function(App){
  const references={
    film:['Arai 等（2013）圖 1、2 · CC BY · 分格呈現','https://doi.org/10.1155/2013/472968'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
    protocol:['Dartmouth Health · Lumbar Spine，第 22 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=22'],
    setup:['Radiography 101 · 腰椎擺位與評估','https://radiography101.org/articles/thoracic-lumbar-spine-positioning'],
    motion:['Inoue 等 · 側臥屈伸攝影方法','https://pmc.ncbi.nlm.nih.gov/articles/PMC8217845/'],
    turn:['AuntMinnie · 斜位旋轉判讀','https://www.auntminnie.com/clinical-news/article/15565275/the-lowdown-on-lumbar-spine-positioning'],
    range:['ACR · 腰薦椎影像範圍，第 4 頁','https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=152&ReleaseId=2#page=4']
  };
  // name, English, dimensions, paired projection, axial rotation, lumbar bend, hip flexion
  const films={
    ap:['前後位','AP',1098,1421,'lat',0,0,30],
    lat:['中立側位','Lateral',1029,1423,'ap',90,0,27],
    flexion:['前屈側位','Flexion',1125,1423,'extension',90,27,57],
    extension:['後伸側位','Extension',949,1423,'flexion',90,-15,5],
    rpo:['右後斜位','RPO',938,1423,'lpo',-45,0,12],
    lpo:['左後斜位','LPO',841,1423,'rpo',45,0,12]
  };
  const ap={
    rt:['Rt 右側',30,44,'R'],tag:['原圖 L3',83,230,'L3'],upper:['上片緣',191,13,'T12'],
    first:['上腰椎',194,70,'L1'],mid:['L3 椎體',184,232,'L3'],sac:['薦骨區',189,411,'S1'],
    joint:['腰薦交界區',192,375,'L5 S1'],si:['薦髂區',281,397,'L S1'],
    rp:['右椎弓根區',148,220,'L3'],lp:['左椎弓根區',230,219,'L3'],sp:['棘突投影',195,181,'L2'],
    tp:['橫突區',121,207,'L3'],low:['下腰椎',184,310,'L4'],end:['椎體下緣',179,171,'L2'],
    gap:['椎間隙',171,183,'L2 L3'],bone:['骨皮質',137,148,'L2']
  };
  function lateral(key){
    const [upper,first,mid,front,back,ped,spin,top,end,gap,low,joint,sac]={
      lat:[[172,12],[165,43],[125,196],[87,194],[169,197],[184,194],[224,239],[124,166],[120,225],[129,234],[137,273],[177,378],[196,418]],
      flexion:[[46,32],[62,98],[149,260],[113,279],[192,232],[208,220],[255,241],[142,226],[167,292],[182,298],[201,333],[280,430],[304,451]],
      extension:[[248,17],[208,75],[106,211],[61,195],[150,224],[168,237],[189,286],[116,186],[98,240],[92,251],[86,291],[86,403],[110,433]]
    }[key];
    return {upper:['上片緣區',...upper,'T12'],first:['上腰椎',...first,'L1'],mid:['中腰椎',...mid,'L3'],
      front:['椎體前緣',...front,'L3'],back:['椎體後緣',...back,'L3'],ped:['椎弓根區',...ped,'L3'],
      spin:['棘突區',...spin,'L3 L4'],top:['上終板',...top,'L3'],end:['下終板',...end,'L3'],
      gap:['椎間隙',...gap,'L3 L4'],low:['下腰椎',...low,'L4'],joint:['腰薦交界區',...joint,'L5 S1'],sac:['薦骨區',...sac,'S1']};
  }
  function oblique(right){
    const a=right?[[45,233],[168,20],[145,77],[117,248],[123,235],[153,211],[181,228],[177,302],[186,349],[153,277],[125,309],[143,388],[158,424]]:
      [[231,280],[134,24],[142,91],[153,266],[141,254],[111,233],[88,245],[82,317],[80,374],[107,299],[135,332],[117,404],[99,438]];
    const names=['原圖 L3','上片緣區','上腰椎','L3 椎體','椎弓根區','上關節突區','L3 原箭頭','L4 原箭頭','L5 原箭頭','小面關節區','下腰椎','腰薦交界區','薦骨區'];
    const focus=['L3','T12','L1','L3','L3','L3','L3','L4','L5','L3 L4','L4','L5 S1','S1'];
    return Object.fromEntries('tag upper first mid eye ear pars fourth fifth facet low joint sac'.split(' ').map((k,i)=>[k,[names[i],...a[i],focus[i]]]));
  }
  const moves={
    roll:['肩與骨盆對正','向前滾 → 往後回','向後滾 → 往前回'],
    apRoll:['兩側等高','左側抬高 → 左側放低','右側抬高 → 右側放低'],
    field:['上下界完整','照野太高 → 下移','照野太低 → 上移'],
    center:['腰椎置中','照野偏右 → 往左回','照野偏左 → 往右回'],
    tilt:['軀幹對正','向左偏 → 往右回','向右偏 → 往左回'],
    beam:['射束垂直','偏頭側 → 回垂直','偏足側 → 回垂直'],
    support:['腰部支撐適中','腰部下沉 → 增加支撐','墊得太高 → 降低支撐'],
    oblique:['回到目標後斜位','旋轉不足 → 增加後斜','旋轉過度 → 退回正位方向'],
    twist:['軀幹骨盆同向','上身多轉 → 退回','上身少轉 → 跟上骨盆']
  };
  const apRows=[
    ['原片方向與側標','Orientation','rt tag mid','legs','仰臥時先核對哪一側？','左上角的記號是病人右側。','第三腰椎旁也有原圖標示。','核對左右後，仰臥屈髖屈膝。','側標與檢查紀錄相符。原圖 L3 是節段標示。','側標不明先回查紀錄，不憑外觀翻轉。'],
    ['胸腰交界','Upper border','upper first mid','field','上緣夠高嗎？','從上緣找最後一對肋骨。','照野太高，下端容易缺，往下移。','太低會切到上端，往上移。','上界應可核對 T12 與 L1。此圖緊貼片緣，不能保證 T12 完整。','依醫囑同時檢查兩端，再移動中心和接收器。'],
    ['腰薦交界與薦髂關節','Lower border','joint sac si',null,'腰椎下方還要看哪裡？','往下追到第五腰椎和薦骨。','如果下緣不足，先核對照野。','再看兩側薦髂關節有沒有入片。','下界要到上薦骨，兩側薦髂關節也要在照野內。','缺下端先查是否中心過高。範圍是 T12 至上薦骨，不任意擴大。'],
    ['中心與照野高低','Centering','mid sac upper','field','怎麼分辨照野太高或太低？','先用腰椎中線核對照野。','下端缺，確認偏高再往下移。','上端缺，確認偏低再往上移。','正中矢狀面對準接收器中線，上下界皆涵蓋。','先核對照野大小。大照野對髂嵴，約 L4；小照野對 L3。再依範圍調整。'],
    ['椎弓根對稱','Pedicle symmetry','rp lp mid','apRoll','左右椎弓根如何比較？','找出同一節的兩個椎弓根。','左邊骨盆抬高，就放低左邊。','右邊抬高，就放低右邊。','比較同節兩側椎弓根到椎體外緣的距離，應大致對稱。','先查肩背與骨盆實際高低，再調整抬起側。單片不定方向。'],
    ['棘突與軸向旋轉','Axial rotation','sp rp lp','apRoll','棘突偏心一定是轉身嗎？','棘突應接近椎體的中線。','棘突偏病人左側，就放低左邊。','棘突偏病人右側，就放低右邊。','比較多節棘突與成對椎弓根，不只看單一節段。','排除自然側彎與結構差異，核對雙側髂前上棘等高。'],
    ['橫突與側傾','Lateral tilt','tp mid low','tilt','腰椎斜向一側時先查什麼？','看橫突，再沿椎體往下看。','上身偏左，確認後往右移回。','上身偏右，就往左移回。','檢查橫突涵蓋及肩、骨盆中點是否沿同一長軸。','只調整擺位造成的側偏，不強行拉直固定曲度。'],
    ['終板與椎間隙','Endplates','end gap low',null,'為什麼椎間隙看起來不一樣？','先描出椎體下緣的輪廓。','再看相鄰終板間的透亮帶。','往下比較，別只看單一間隙。','終板邊界可分辨，椎間隙依曲度與射束方向顯示。','多節受遮時核對前凸及中心線，不能把局部狹窄直接歸因於擺位。'],
    ['腰椎前凸與屈膝','Lordosis','low joint gap','legs','怎麼減少仰臥時的腰椎前凸？','雙腿伸直，腰部可能懸空。','先確認髖膝能不能彎曲。','屈髖屈膝，讓腰部放鬆。','雙側支撐對稱，以可耐受的姿勢減少前凸。','無禁忌時支托雙膝，避免骨盆翻向一側。模型改用床側全景。'],
    ['中央射束與腰薦交界','Central ray','joint mid low','beam','腰薦間隙沒打開就要改角度嗎？','腰薦間隙可能受到前凸影響。','射束偏向頭側，調回垂直。','偏向足側，也調回垂直。','一般 AP 核對垂直射束。L5–S1 未完全開放不能單獨決定重照。','先查球管刻度與檢查目的，專照角度另依醫囑。'],
    ['呼吸、清晰度與曝光','Image quality','bone end low',null,'怎麼區分移動和曝光問題？','放大骨皮質，看邊緣銳不銳利。','多處模糊，吐氣後停住再曝光。','雜訊明顯，再核對曝光指標。','終板清楚，骨紋可辨。亮暗不足以判斷曝光。','穩定支撐，吐氣末停止呼吸再曝光。核對曝光指標與處理參數。'],
    ['同例中立側位','Matched lateral','tag mid joint',null,'怎麼把同一節對到側位？','先認出原圖的第三腰椎。','打開同例側位，從薦骨往上數。','核對交界，別直接比較大小。','同一病例可依序核對節段及曲度。','節段數目不確定時回查全脊椎資料，兩圖比例未校正。']
  ];
  const latRows=[
    ['前後方向與側標','Orientation','front back spin','turn','側位片上怎麼分前後？','先找到椎體前緣，這裡朝前。','沿著後緣往棘突方向看。','模型轉成左側臥，核對前後。','本片前方在畫面左側。模型從接收器側看，配合原片。','貼板側須另核對側標與紀錄，不從畫面前後推定。'],
    ['胸腰交界','Thoracolumbar junction','upper first low','field','如何核對上端涵蓋？','上端要能辨識胸腰交界。','照野過高，下移並保留下端。','照野太低，往頭側移回。','T12 到 L1 應可辨認，本分圖上方不足以完整核定胸腰交界。','先確認接收器長度，再將照野往缺端調整。'],
    ['腰薦交界','Lumbosacral junction','low joint sac',null,'腰椎下界可以怎麼追？','從下腰椎往薦骨方向找。','看交界有沒有被骨盆遮住。','再確認需要的薦骨範圍。','可追至 L5–S1 及上薦骨。應分開判斷重疊與截切。','缺下端時核對中心是否太高。若在片內但受遮，檢查旋轉與支撐。'],
    ['中心與棘突涵蓋','Field position','mid front spin','center','前緣或棘突被切到怎麼辦？','先在中腰椎核對照野中心。','照野偏前，往後移回來。','照野偏後，往前移回來。','前緣到棘突都要涵蓋。大照野對髂嵴，約 L4；小照野對 L3。','確認偏移後，中心和接收器一起往缺側移。'],
    ['椎體後緣雙影','Posterior margins','back mid low','roll','後緣出現兩條線代表什麼？','同節後緣應該接近重疊。','確認上側往前滾，就往後回。','往後滾，就往前回到正側。','逐節看後緣。單節雙影不足以確定旋轉方向。','現場對照兩肩與骨盆，整體回正，避免只扭腰。'],
    ['椎弓根重疊','Pedicle overlap','ped back low','roll','只看椎弓根能判斷旋轉嗎？','比對左右椎弓根的重疊。','肩和骨盆前滾，一起往後回。','兩處都後滾，就一起往前回。','同節椎弓根接近重疊，再比對多節椎體後緣。','先判斷身體有無扭轉，再依實際前後方向回正。'],
    ['肩與骨盆前後滾','Shoulder and hip alignment','first mid low','roll','怎麼讓上腰椎和下腰椎都正側？','從上到下看後緣有沒有分開。','上側肩和髖偏前，就往後收。','如果偏後，往前回到正側。','兩肩上下對齊，骨盆維持側臥，不前後翻滾。','肩髖不同向時分別核對支撐，回到可耐受的正側位。'],
    ['上下終板','Disc spaces','top end gap',null,'椎間隙受遮要先查什麼？','先找上終板，再看下終板。','比較相鄰兩節的終板方向。','看不清間隙，先查腰部高低。','多節終板及椎間隙應能辨認，不要求每一節等寬。','分辨旋轉和腰部傾斜，再查射束與局部曲度。'],
    ['腰部支撐','Waist support','mid top low','support','腰墊應該加高還是降低？','從床側看腰椎長軸和床面。','腰部下沉，適度增加支撐。','腰墊太高，就把支撐降低。','觀察腰部有無下沉或拱高，長軸盡量平行床面。','按體型選透射支撐，避免固定墊高。模型僅示意支撐高低。'],
    ['中立位與射束','Neutral alignment','mid top end','beam','核對長軸後如何檢查射束？','先讓病人保持自然中立位。','長軸平行，偏頭的射束回正。','偏向足側，也調回垂直。','腰椎長軸平行床面時，核對射束垂直於接收器。','先查腰墊和設備刻度。長軸無法平行時，補償角依院規。'],
    ['呼吸與骨緣','Sharpness','front end joint',null,'腰薦區偏白就代表曝光不足嗎？','先看椎體前緣是否銳利。','骨緣模糊，先排除呼吸移動。','腰薦區偏白，再查曝光指標。','上下腰椎的皮質與骨紋應可辨識。','吐氣末停止呼吸再曝光。查支撐與曝光指標，不單憑亮度改變條件。'],
    ['同例前後位','Matched AP','sac low mid',null,'側位怎麼回到正位找同一節？','先找薦骨，沿腰椎往上數。','打開同例正位，對照椎體。','回到側位，追蹤同節的後緣。','用同一組節段確認方向與前後關係。','比對正位的原作者節段標示，避免以圖上高度直接配對。']
  ];
  function dynamicRows(f){
    const a=f?'前屈':'後伸',b=f?'後伸':'前屈',leg=f?'髖膝隨著身體慢慢彎曲。':'雙腿在舒適範圍慢慢伸展。';
    return [
      [a+'方向與標記','Motion label','front back mid','bend','如何核對這是'+a+'片？',f?'這張沒有動作標記，先看圖說。':'先核對圖說和動作標記。','確認椎體在前，棘突在後。','從中立側臥，自己慢慢'+a+'。','來源圖 2'+(f?'a':'c')+' 為'+a+'。片上曲度只作交叉核對。',f?'標記不清回查動作紀錄，不以單節夾角猜方向。':'片上「後」字左右相反，原片未翻轉。反字不能用來判斷貼板側，須回查紀錄。'],
      ['側臥支撐與安全','Supported movement','mid low joint','bend','做'+a+'前要先確認什麼？','先確認醫囑和活動限制。','穩定骨盆，讓病人自己動。',leg,'僅在允許活動且能安全配合時示範側臥'+a+'。','疼痛加劇或出現不適就停止並回報。不施加外力。'],
      ['上下交界','Coverage','upper joint first','field',a+'後怎麼查上下界？','動作完成，再檢查上下界。','中心太高，往足側移回。','中心太低，往頭側移回。','範圍是 T12 至上薦骨。'+(f?'本片下端靠近片緣。':'本片腰薦區接近下緣，需查完整範圍。'),'先核對接收器長度，再調中心。不可把缺失節段當成沒有活動。'],
      ['動作後重新置中','Recentering','mid front spin','center','完成'+a+'後中心還對嗎？','腰椎移動，中心要重新確認。','照野太前，往棘突方向移。','照野太後，往椎體前緣移。','保持'+a+'，確認椎體前緣到棘突皆在照野。','只調整中心及接收器，不要求病人為配合照野再加大動作。'],
      ['逐節看後緣','Vertebral margins','back mid low','roll','怎麼分辨旋轉和節段間位移？','先在同一節檢查後緣雙影。','上側肩髖前滾，就往後回。','上側肩髖後滾，就往前回。','同節左右後緣先接近重疊，再看上下節段的相對位置。','若可見雙影，先查肩與骨盆。節段位移須由醫師評估。'],
      ['棘突涵蓋','Spinous processes','spin back low',null,'棘突看不清楚是什麼原因？','先看棘突有沒有留在片內。',f?'前屈時，棘突間可能拉開。':'後伸時，棘突間可能靠近。','再比對椎體後緣是否重疊。','應能辨識後方結構，棘突間距變化僅供觀察。','若後方遭截切，確認照野偏前再往後移。片內模糊則查移動。'],
      ['同節上下終板','Endplate comparison','top end gap',null,'兩張片要比較哪兩條線？','先選定同一個椎間隙。','看上方椎體的下終板。','再找下方椎體的上終板。','同例兩張須比對相同節段和相同終板邊界。','終板不清先查旋轉和遮蔽。不由示意圖推算角度。'],
      [a+'與腰椎曲度','Lumbar curvature','first mid low','curve','怎麼看出腰椎本身在動？','從上腰椎一路看到下腰椎。',f?'前屈時，腰椎前凸通常減少。':'後伸時，腰椎前凸通常增加。','保持骨盆穩定，慢慢'+a+'。','以中立位為參照，觀察多節相對曲度，沒有固定合格角度。','若只見骨盆轉動，先確認口令和支撐。不能增加動作就記錄限制。'],
      ['旋轉造成的雙影','Rotation','ped back spin','roll','做'+a+'時怎麼避免斜掉？','檢查椎弓根和後緣的重疊。','上側前滾，就往後回一點。','上側後滾，就往前回一點。','在可維持的'+a+'幅度內確認正側，先看多節。','依實際滾動方向修正，不用單一雙影決定前後。'],
      ['腰部側傾與代償','Compensation','mid top low','support','腰部高低會影響兩張片嗎？','兩次支撐不同，投影也會變。','腰部下沉，酌量補上支撐。','腰部墊高過頭，就降低支撐。','比較兩片的長軸、支撐和旋轉，排除擺位差異。','以病人舒適和動作安全為先，支撐應盡量一致。'],
      ['活動限制與清晰度','Motion limits','front end joint',null,'活動幅度小就要再用力嗎？','做到能接受的位置就停。','姿勢穩定，再配合呼吸口令。','骨緣不清，查移動和曝光。','吐氣末停止呼吸再曝光。核對終板清晰、曝光指標及實際可達的'+a+'範圍。','不能維持姿勢就停止，記錄限制，不強迫追加幅度。'],
      ['同例'+b+'對照','Paired views','mid gap joint',null,'如何比較兩張功能片？','打開同例'+b+'片核對方向。','找到同一節，再對照終板。','確認交界，無法辨認就註明。','兩片均須核對涵蓋、節段、旋轉與可見終板。','兩張圖未做距離校正，不在此判定不穩定或量測滑移。']
    ];
  }
  function obliqueRows(right){
    const side=right?'右':'左',other=right?'左':'右',pos=side+'後斜',code=right?'RPO':'LPO';
    return [
      [pos+'方向',code+' setup','mid eye facet','turn','如何從仰臥擺成'+pos+'位？','先從仰臥確認病人的左右。','保持'+side+'後側靠床，抬起'+other+'側。','肩膀和骨盆一起轉到'+pos+'位。','模型以'+code+'示範，'+side+'後側靠接收器。約四十五度是起點，依節段調整。','回查投照方式，原文只註明'+side+'斜，不能證實前斜或後斜。'],
      ['側別與貼板側','Dependent side','tag eye facet',null,'原圖的節段字樣是側標嗎？','圖中的字樣標出第三腰椎。','原文記錄這是'+side+'斜位。','模型示範'+side+'後側靠近床面。','後斜位觀察靠板側小面關節。節段標記不能替代側標。','先查 AP 或 PA 斜位及側別紀錄，不能單看狗頭朝向推定。'],
      ['胸腰至薦骨','Coverage','upper joint first','field','斜位也要看完整上下界嗎？','先沿椎體確認上下交界。','照野太高，往下補足薦骨。','照野太低，向上補胸腰交界。','檢查 T12 至上薦骨及薦髂區。上緣不足時須註明。','先核對範圍與接收器長度，再將中心移向缺端。'],
      ['中心與照野','Beam alignment','mid eye low','beam','斜位應該轉病人還是轉射束？','先在第三腰椎附近核對中心。','射束偏向頭側，調回垂直。','射束偏向足側，也要回正。','後斜位先調整身體角度，核對垂直射束及腰椎中心。','照野偏側時重對目標區，不用改球管角度代替旋轉。'],
      [side+'側小面關節','Facet joints','facet eye low','oblique','目標關節受遮要往哪裡轉？','後斜位要看靠板側的關節。','椎弓根偏前，增加'+pos+'角度。','椎弓根偏後，往仰臥退一點。','目標側小面關節間隙應可辨，需和同節椎弓根位置一起看。','確認後斜方向才套用修正，逐節檢查，避免只為單節加大旋轉。'],
      ['狗眼與椎弓根','Pedicle position','eye mid facet','oblique','狗眼應該落在什麼位置？','狗眼就是椎弓根的投影。','狗眼偏前，後斜角度要增加。','狗眼偏後，就減少後斜角度。','椎弓根應接近同節椎體中央。前後依椎體解剖方向判讀。','對照關節面，確認偏差後，肩與骨盆同步調整。'],
      ['狗頸與椎弓峽部','Pars interarticularis','pars fourth fifth',null,'原圖三個黃箭頭指向哪裡？','狗頸對應椎弓峽部。','黃箭頭是原作者加的標記。','這是病例，別當成正常骨緣。','原文報告第三至第五腰椎雙側椎弓峽部裂。','先核對影像品質與標記。不要把局部透亮線當作旋轉錯誤。'],
      ['狗鼻、耳與前腳','Scotty dog anatomy','eye ear facet',null,'從狗眼怎麼找其他骨性地標？','從狗眼往前找，狗鼻是橫突。','往上看，狗耳是上關節突。','前腳對應下關節突。','用椎弓根、橫突和上下關節突辨識輪廓。原片僅框示鄰近區域。','重疊不清時在骨模從前後兩面觀察，勿把病例缺損補成完整輪廓。'],
      ['旋轉不足','Underrotation','eye mid facet','under','狗眼偏向椎體前方怎麼修正？','先看狗眼和椎體中心的距離。','偏向前方，可能轉得不夠。','抬高'+other+'側，增加'+pos+'角度。','後斜不足時椎弓根偏前。此為差錯示意，不代表原圖轉得不足。','維持'+side+'後側靠床，肩髖一起往目標斜位轉，重查關節間隙。'],
      ['旋轉過度','Overrotation','eye mid facet','over','狗眼太靠近椎體後方怎麼辦？','先確認椎體前後方向。','狗眼偏後，可能是轉過頭。','放低'+other+'側，往仰臥退一點。','後斜過度時椎弓根偏後。旋轉程度依個別節段核對。','減少'+pos+'角度，保持肩髖同向，再看椎弓根是否回到中央。'],
      ['扭轉與清晰度','Axial twist','first mid low','twist','上下腰椎斜度不同怎麼查？','先對照肩膀和骨盆的方向。','上身轉太多，肩膀往回退。','上身轉太少，就跟上骨盆。','比較多節輪廓、骨皮質銳利度與曝光指標。','核對上下身支撐，穩定後吐氣末停止呼吸再曝光。不強迫各節呈現相同投影。'],
      ['同例'+other+'斜位','Opposite oblique','tag eye pars',null,'左右斜位怎麼對照？','先對齊第三腰椎的節段。','打開另側原片，找出狗眼。','再往狗頸看，保留兩側差異。','以同一節的椎弓根和峽部為基準，兩張來自不同方向。','依來源確認左右，不鏡射、不直接量距離，原圖箭頭不作擺位指令。']
    ];
  }
  const rows={ap:apRows,lat:latRows,flexion:dynamicRows(true),extension:dynamicRows(false),rpo:obliqueRows(true),lpo:obliqueRows(false)};
  const src=k=>'assets/lspine_'+k+'_film.png';
  for(const [key,[name,en,width,height,pair,roll,bend,hip]] of Object.entries(films)){
    const id='lspine_'+key,obl=key.endsWith('po'),side=roll===90;
    const map=key==='ap'?ap:obl?oblique(key==='rpo'):lateral(key);
    const posture=side?'左側臥 · '+name:obl?'仰臥轉'+name:'仰臥前後位';
    const label=k=>({rpo:'右斜位',lpo:'左斜位'})[k]||films[k][0];
    const note=(obl?'原文僅註左右斜，後斜為擺位示範。':'原片體位未核實，模型示範臥位。')+'病例非正常標準片。';
    const topics=rows[key].map(([title,eng,points,move,question,bad,fix,pass,check,action],i)=>{
      const landmarks=points.split(' ').map(k=>map[k]);
      const marks=landmarks.map(([text,x,y])=>{
        const scale=height/480,px=x*scale,py=y*scale;
        const tx=px>width*.5?width*.22:width*.78,ty=Math.max(98,Math.min(height-95,py+(y<240?135:-135)));
        const region=/區|間隙/.test(text);
        return [[text,Math.round(px),Math.round(py),Math.round(tx),Math.round(ty),region?Math.round(scale*16):0,region?Math.round(scale*12):0]];
      });
      const corrections=move==='center'&&side?['腰椎置中','照野偏前 → 往後移','照野偏後 → 往前移']:moves[move];
      const wide=move==='legs'||move==='bend';
      const view=wide?'angle':move==='beam'||move==='support'?'side':side?'back':'front';
      return {id:id+'_'+String(i+1).padStart(2,'0'),name:title,en:eng,question,check,action,note,
        group:['setup','bones','review'][Math.floor(i/4)],lines:[bad,fix,pass],marks,
        focus:landmarks.map(m=>m[3].split(' ')),posture,roll,bend,hip,wide,move,view,layer:50,
        draftSeconds:12,mode:'inspect',label:'觀察順序',key:landmarks.map(m=>m[0]).join(' → '),
        from:landmarks[0][0],to:corrections?corrections[2].split(' → ')[0]:landmarks[2][0],
        left:wide?'床側全景 · 髖膝與腰椎連動':view==='side'?'床側觀察 · 固定鏡位看高低':side?'由接收器側看，配合原片前後方向。':'由射束側觀察，模型未與原片配準。',
        animation:({turn:'仰臥 → '+posture,legs:'屈髖屈膝，觀察腰部',bend:'側臥中立 → '+name,curve:'中立 → '+name,under:'後斜不足 → 增加旋轉',over:'後斜過度 → 減少旋轉'})[move],
        corrections,motionSec:id==='lspine_ap'&&i===1?0.63:(corrections||move)?0.8:undefined,refs:['film','protocol','setup',...(obl?['turn']:bend?['motion']:[]),'range','model']};
    });
    App.registerExam(id,{id,title:'腰椎'+name,en:'L-Spine '+en,model:'lspine',position:posture,
      filmTitle:'腰椎'+label(key)+' · 同例原圖',filmSrc:src(key),filmWidth:width,filmHeight:height,filmAlt:'Arai 等圖中腰椎'+label(key)+'，保留原方向與標記。',
      overview:'從照野與方向開始，逐節檢查投影並練習修正。'+note,
      rawNote:'Arai 等 · CC BY · 原圖分格，角落文字已遮蔽。L3–L5 雙側椎弓峽部裂病例。',refFilm:'Tetsu Arai、Koichi Sairyo、Isao Shibuya、Ko Kato、Akira Dezawa（2013），圖 1、2。角落的日期、編號與顯示參數已用黑塊遮蔽，保留原始箭頭與節段標示。部分交界近片緣。',
      refModel:'BodyParts3D © DBCLS · CC BY 4.0。骨骼分節運動、床面及射束為示意，未重建病灶或量測角度。',reviewNote:note+'標準與修正方向經放射師審訂（2026-12-23）。',
      references,sourceLinks:Object.keys(references),layers:['骨色','分色','聚焦'],
      viewLabels:{front:'射束側',back:'接收器側',angle:'床側斜看',side:'床側',high:'頭端斜看'},
      comparison:{src:src(pair),width:films[pair][2],height:films[pair][3],current:label(key),other:label(pair),button:'同例'+label(pair),title:label(key)+' 與 '+label(pair),note:'同例分圖，請按節段比對。兩圖比例未校正，不能直接量測位移。'},
      groups:[{id:'setup',label:'方向與照野'},{id:'bones',label:'骨性地標與投影'},{id:'review',label:'偏差修正與對照'}],topics,drawProjection:App.drawJointProjection});
  }
})(window.XrayApp);
