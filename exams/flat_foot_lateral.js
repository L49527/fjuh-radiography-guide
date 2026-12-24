// Original figure coordinates. The two panels face opposite directions.
(function(App){
  const id='flat_foot_lateral',item=App.getItem(id);
  const references={
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 37 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=37'],
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 15 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=15'],
    arch:['Kido 等 · 負重時跗骨的三維運動','https://pubmed.ncbi.nlm.nih.gov/22338949/'],
    figures:['Polichetti 等（2023）圖 5、6 · 原始標線','https://doi.org/10.3390/diagnostics13020225'],
    by:['CC BY 4.0 · 另加可關閉的教學引線','https://creativecommons.org/licenses/by/4.0/'],
    lateral:['BOFAS · Lateral view foot','https://www.bofas.org.uk/hyperbook/radiology/1-radiographic-views'],
    guide:['足踝測量指南 · 站立側位','https://doi.org/10.1007/s00256-026-05188-1'],
    types:['Xu 等（2024）圖 1 · 扁平足、正常足、高弓足（外部閱讀）','https://doi.org/10.1111/os.14054'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  const points={
    heel:['足跟',107,335,100,150],toe:['趾端',623,374,530,210],ankle:['踝關節',219,202,385,85],
    dome:['距骨滑車',225,210,400,110],mt:['蹠骨',446,325,500,205],base:['第五蹠骨基底',296,339,450,128],
    arch:['足弓',307,364,435,170],nav:['舟骨',284,252,431,105],fore:['前掌',505,389,505,216],
    talus:['距骨軸',236,241,411,110],first:['第一蹠骨軸',418,313,485,166],a:['上圖 4°',323,269,456,136],
    b:['下圖 30°',367,747,260,565],low:['距骨軸',443,707,270,569],shaft:['第一蹠骨軸',217,771,169,583],
    lowDome:['距骨滑車',449,676,298,535],lowMt:['蹠骨',212,770,165,582],lowArch:['足弓',324,804,278,616],
    lowHeel:['足跟',574,778,524,594],lowToe:['趾端',41,789,108,633],
    ground:['支撐線',315,387,483,240],pitch:['跟骨下緣',213,352,100,156],small:['下圖 10°',430,830,290,630]
  };
  const rows=[
    ['load','負重與原片方向','Loading and orientation','上、下圖的腳尖朝哪裡？','上圖向右，下圖向左。原圖未註明各片負重，須查攝影紀錄與側別。','站立時兩腳均衡承重。無法安全站立就停止，記錄實際體位。','toe lowToe lowHeel'],
    ['field','照野缺了哪一端？','Coverage','從足跟沿足底看到趾尖，再看踝部。','缺趾尖就把接收範圍往趾端移。缺足跟就往後跟移。','再看另一端有沒有被切掉。足底支撐面也要入鏡。','heel toe ankle'],
    ['center','中心偏前或偏後','Centering','先按院規找到中心地標。','中心偏向腳趾，就移向足跟。偏向足跟，就移向腳趾。','核對光野中心和接收板。舟骨粗隆高度與第五蹠骨基底是不同規範。','nav base arch'],
    ['turn','腳尖朝內或朝外','Rotation','距骨滑車雙緣應重疊。若分開，先從上方看腳尖。','腳尖朝內，扶穩卸重後整腳向外轉。足長軸平行接收板就停，再均衡承重。','腳尖朝外，卸重後整腳向內轉。足長軸平行接收板就停，再均衡承重。','dome mt dome',
      ['足長軸平行接收板','腳尖朝內 → 整腳向外轉','腳尖朝外 → 整腳向內轉'],'front'],
    ['contact','足跟或前掌離地','Foot contact','先看足跟和前掌。足弓不必貼地。','如果踮腳，扶穩後慢慢放下足跟。','如果前掌翹起，放鬆並放下前掌。自然接觸就停，疼痛時勿強壓。','arch heel fore',
      ['自然接觸','足跟離地 → 放下足跟','前掌離地 → 放下前掌']],
    ['beam','射束往上或往下斜','Horizontal beam','站立側位要看機頭角度。保持腳的位置不動。','射束朝上，往下調回水平。','射束朝下，往上調回水平。再調管球高度，對準中心。','ankle nav base',
      ['水平射束','射束朝上 → 向下調平','射束朝下 → 向上調平'],'high'],
    ['detail','模糊與曝光','Image quality','追蹤跟骨和蹠骨皮質，邊緣清楚嗎？','若多處有雙影，先查移動。讓病人扶穩，曝光時保持不動。','骨紋不清要查原始影像與曝光指標。不能只憑論文圖調曝光。','heel mt dome'],
    ['talus','沿距骨體追到距骨頸','Talar axis','上圖的紅線從哪裡開始？','從距骨體中心追向距骨頸。別沿脛骨長軸畫。','下圖足尖反向。仍從距骨體往前追，確認軸線通過距骨頸。','dome talus low'],
    ['first','找第一蹠骨長軸','First metatarsal axis','蹠骨互相重疊，該沿哪一根？','沿拇趾向後追到第一蹠骨。找骨幹兩處中點連線。','對照下圖紅線。避免沿單側骨皮質或第五蹠骨畫線。','toe first shaft'],
    ['meary','比較 Meary 角','Meary’s angle','先看距骨軸和第一蹠骨軸。','上圖兩軸近乎一直線。作者標示四度。','下圖角尖朝足底，為三十度。這是病例數值，不是擺位目標。','talus a b'],
    ['pitch','跟骨傾斜角','Calcaneal pitch','切換圖六，先找與地面平行的基準線。','再沿跟骨下緣看斜線。上圖兩線夾角三十度。','下圖只有十度。別把影像邊框當地面，也別墊高足跟改角度。','ground pitch small'],
    ['review','練習：足弓低，要轉腳嗎？','Position or anatomy?','下圖足弓低，能直接決定往哪轉嗎？','不能。先查負重，再看距骨滑車。蹠骨大致重疊，第五蹠骨基底例外。','只有現場確認擺偏才調整。若站姿正確，保留足弓原貌並記錄。','lowArch lowDome lowMt']
  ];
  const boneFor={heel:'calcaneus',lowHeel:'calcaneus',pitch:'calcaneus',small:'calcaneus',
    nav:'navicular',base:'metatarsal5',first:'metatarsal1',shaft:'metatarsal1',
    dome:'talus',lowDome:'talus',low:'talus',talus:'talus'};
  // Added from Camosun v5 p. 37 and Dartmouth p. 15. Shown beside the chapter, not spoken.
  const extra={
    load:'可耐受時負重拍攝，並留下 STANDING 標記。',
    field:'範圍含小腿遠端約 1 吋、跟骨到趾骨。',
    center:'第三種寫法是對準遠端跗骨（Camosun）。',
    turn:'只看滑車分開，無法知道轉向。再看腓骨遠端：偏脛骨前半部是內旋，移到脛骨後方是外旋。',
    beam:'滑車上下錯開時，先查射束與膝部高低，不要先轉腳。',
    review:'蹠骨重疊的程度會隨足弓改變，不能單獨當成旋轉的證據。',
  };
  const topics=rows.map(([key,name,en,question,action,check,marks,corrections,view='side'],i)=>({
    id:id+'_'+key,name,en,question,action,check,corrections,view,layer:70,mode:'inspect',group:i<3?'setup':i<7?'quality':'angles',
    marks:marks.split(' '),keywords:[name,en],refs:['figures','camosun','dartmouth','guide','lateral','arch'],focus:marks.split(' ').map(mark=>boneFor[mark]||'all'),
    label:'觀察順序',from:'找地標',to:'複核',key:'紅線為作者原標線，彩色引線為導讀。',
    note:(extra[key]||'')+'示意，未校正。待放射師審訂。',
    left:'右足骨模，未配準。'+(i===3?'從足背看旋轉。':i===5?'從趾端看射束。':'側面觀察足弓。'),
    draftSeconds:Math.ceil((question.length+action.length+check.length)/4)+2,
    ...(corrections?{motionSec:({turn:1,contact:.82,beam:1.25})[key],motionView:'右足 · 示意，未校正'}:{}),...(i===10?{film:'other'}:{})
  }));
  App.registerExam(id,{id,title:item.title,en:item.en,model:'right-foot',position:'足部側位',
    overview:'先排除擺位偏差，再比較足弓。',filmTitle:'圖 5 · Meary 角',filmWidth:657,filmHeight:839,
    filmSrc:'assets/flat_fig5_film.jpg',filmAlt:'上圖正常足朝右，下圖扁平足朝左，紅線標記兩骨長軸',
    comparison:{src:'assets/flat_fig6_film.jpg',width:656,height:872,filmTitle:'圖 6 · 跟骨傾斜角',filmAlt:'跟骨下緣及支撐線',
      current:'圖 5 · Meary 角',other:'圖 6 · 跟骨傾斜角',button:'兩角對照',title:'上圖正常足，下圖扁平足',note:'各圖保留作者方向及紅線。個別負重條件未註明。'},
    rawNote:'Polichetti 等 · CC BY 4.0 · 作者原圖含紅線，右緣殘字已遮蔽',refFilm:'圖 5、6 分別比較兩種角度。側別和各片實際負重未明，勿由影像推測。',
    refModel:'BodyParts3D 右足。足弓變化為矢狀面教學示意，未配準病例。兩幅靜態片不代表同一人的時間序列。',reviewNote:'Microsoft 曉臻旁白，待放射師審訂。',
    references,sourceLinks:Object.keys(references),allRefKeys:Object.keys(references),layers:['骨色','分色','聚焦'],
    viewLabels:{front:'足背',back:'足底',angle:'斜看',side:'內側看',high:'趾端看'},extraViews:{outside:'外側看'},
    groups:[{id:'setup',label:'站姿與定位'},{id:'quality',label:'辨認與修正偏差'},{id:'angles',label:'足弓測量與練習'}],topics,
    // Use the original panel coordinates for both the image and the annotation.
    // A lateral film cannot be paired with a dorsum or end-on demonstration.
    archAt(t,meta,sec){
      if(t.id===id+'_review') return 1;
      const intro=t.id===id+'_load';
      const cue=intro?meta.cues[1]:meta.cues.find(c=>c.phase==='pass');
      const start=intro?(cue.start+cue.end)/2:cue.start;
      const f=Math.max(0,Math.min(1,(sec-start)/1.65));
      return matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : f*f*(3-2*f);
    },
    panel(t,step){
      const mark=t.marks[step], lower=points[mark][2]>410;
      const solo=t.view==='high' || (t.view==='front' && step>0);
      const cut=t.film==='other'?417:411;
      const view=solo?t.view:lower?'side':'outside';
      const direction=lower?'趾端向左':'趾端向右';
      return {view,solo,lower,top:lower?cut:0,height:lower?(t.film==='other'?872:839)-cut:cut,
        label:(t.film==='other'?'圖 6':'圖 5')+(lower?'b 下圖 · 扁平足':'a 上圖 · 正常足')+' · '+direction,
        modelLabel:solo?(view==='front'?'從足背看 · 整腳旋轉':'從趾端看 · 只調射束'):'3D 側位 · '+direction+' · 未配準'};
    },
    drawProjection({t,u,mint,amber,navy,circle,stroke,drawLabel}){
      const step=u<.25?0:u<.75?1:2,c=step===1?amber:mint;
      const [name,x,y,tx,ty]=points[t.marks[step]];
      circle(x,y,10,c,4);
      stroke('M'+x+' '+y+'L'+tx+' '+ty,c,3);
      drawLabel(tx,ty,name,c,navy,29);
    }
  });
})(window.XrayApp);
