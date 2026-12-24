(function(App){
 const url='https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_';
 const references={
  pa:['左手 PA · Mikael Häggström',url+'dorsoplantar_projection.jpg'],
  oblique:['左手斜位 · Mikael Häggström',url+'oblique_projection.jpg'],
  cc0:['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
  anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  criteria:['Buterbaugh 等 · Hand and Wrist Radiography','https://www.upoj.org/wp-content/uploads/v27/035_Buterbaugh.pdf'],
  camosun:['Camosun College · 影像評估指引 v5 · PDF 第 23 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=23'],
  rotation:['Hand positioning · 旋轉判讀','https://www.auntminnie.com/practice-management/radiologic-technologist/article/15563217/the-twists-and-turns-of-hand-and-wrist-xray-positioning'],
  position:['CBSE · Diagnostic Radiology · Hand','https://cbseacademic.nic.in/web_material/curriculum/vocational/2018/x-ray%20technician%20xi/diagnostics%20radiology%20class%20xi.pdf#page=149']
 };
 const films=['pa','oblique'].map((ref,i)=>({ref,title:i?'左手斜位':'左手 PA',width:i?1003:1466,height:i?2098:2082,src:'assets/hand_'+ref+'_film.jpg',alt:'成人左手，拇指在畫面右側，指尖朝上。'}));
 const mc=n=>['first','second','third','fourth','fifth'][n-1]+' metacarpal bone';
 films.forEach((film,i)=>{
  const pair=films[1-i],id='hand_'+film.ref,item=App.getItem(id);
  const points=i?[
   ['中指尖',491,80,750,246],['拇指尖',839,745,550,574],['橈骨遠端',420,1940,720,1750],
   ['中指遠端指間關節',470,216,727,381],['中指近端指間關節',401,478,694,641],['第三掌指關節',370,916,702,1105],
   ['第二掌骨',488,1192,744,1010],['第三掌骨',347,1192,678,1400],['第四、五掌骨基部',262,1500,618,1670],
   ['第一掌骨',711,1413,412,1230],['第一腕掌關節',632,1583,321,1760],['腕骨區',410,1710,721,1900]
  ]:[
   ['中指尖',668,91,1000,268],['拇指尖',1360,959,1090,736],['橈骨遠端',565,1952,952,1760],
   ['中指遠端指間關節',665,217,1020,380],['中指近端指間關節',650,479,1020,638],['第三掌指關節',628,889,1010,1050],
   ['第二掌骨',762,1219,1100,1052],['第三掌骨',592,1210,962,1376],['第四、五掌骨基部',435,1465,807,1628],
   ['第一掌骨',937,1473,591,1300],['第一腕掌關節',753,1585,1104,1770],['腕骨區',543,1672,918,1850]
  ];
  const rows=[
   ['照野範圍','Coverage','指尖或腕端有被切掉嗎？','從最高的中指尖沿外緣看到拇指，再向下確認腕骨與橈尺骨遠端。','核對五指末端及周圍軟組織是否完整。',['distal3','distal1','capitate']],
   ['沿中指找關節','Joint spaces','中指的三個關節在哪裡？','由遠端指間關節往近端看，最後找到近節指骨與第三掌骨之間的關節。','逐指查看關節間隙，留意屈曲或重疊。',['distal3','middle3','proximal3']],
   ['掌骨重疊','Rotation','哪幾根掌骨靠得最近？',i?'從第二掌骨移向小指側，觀察第四、五掌骨基部的重疊。':'從第二掌骨沿掌骨幹向小指側掃視，分辨各掌骨的皮質邊緣。',i?'切換 PA，對照尺側掌骨的分離程度。':'切換斜位，比較尺側掌骨基部的輪廓。',[mc(2),mc(3),mc(5)]],
   ['拇指與腕骨','Thumb base','第一掌骨如何連到手腕？','從拇指側沿第一掌骨走向基部，找到第一腕掌關節，再看整排腕骨。','對照另一投照方向，追蹤同一根掌骨。',[mc(1),'trapezium','capitate']]
  ];
  const sourceLinks=[film.ref,pair.ref,'cc0','anatomy'];
  // All anchors refer to the fixed reference film, never a simulated error image.
  const target=i?45:0;
  const landmarks=i?[
   ['第三至五掌骨頭',264,1040,607,836,154,94],
   ['第三至五掌骨幹',260,1244,641,1434,124,102],
   ['第二、三掌骨頭',443,986,740,1160,125,82]
  ]:[
   ['第二掌骨頭',828,991,1122,792,76,85],
   ['第五掌骨頭',305,1044,628,1236,68,78],
   ['第三掌骨幹',591,1200,926,1385,70,155]
  ];
  const demos=i?[
   ['斜位旋轉不足',15,'掌骨頭太分開','抬高拇指側','約 45° 斜位',
    '第三至五掌骨頭分得很開，外觀仍接近 PA，可能轉得不足。',
    '小指側貼板，手與前臂一起轉，逐漸抬高拇指側。用斜墊支撐手指。',
    '第三至五掌骨頭略重疊，骨幹仍分開。第二、三掌骨頭不重疊。'],
   ['斜位旋轉過度',70,'掌骨幹重疊','降低拇指側','約 45° 斜位',
    '第三至五掌骨幹明顯重疊，或第二、三掌骨頭也疊在一起，可能轉得過多。',
    '小指側維持貼板，手與前臂向 PA 回轉，降低拇指側。',
    '確認掌骨幹分開，第三至五掌骨頭僅略重疊，第二、三掌骨頭分開。']
  ]:[
   ['PA 拇指側翹起',30,'橈側翹起','放低拇指側','掌面貼平',
    '掌骨頭間距不均或指骨兩側輪廓不對稱時，先確認是否有旋轉。',
    '從手指端查看手掌。若拇指側離板，保持小指側接觸，將拇指側轉回板面。',
    '核對第二至五掌骨頭分開，指骨兩側輪廓大致對稱，手指自然分開。'],
   ['PA 小指側翹起',-30,'尺側翹起','放低小指側','掌面貼平',
    '掌骨頭間距不均只提示可能旋轉。單靠間距不能確定哪一側翹起。',
    '從手指端確認小指側離板後，保持拇指側接觸，將小指側轉回板面。',
    '確認掌面貼平，第二至五掌骨頭分開，指間關節清楚。']
  ];
  const criteria=demos.map(([name,handStart,badLabel,adjustLabel,passLabel,question,action,check],j)=>({
    id:id+'_rotation_'+j,name,en:'Criteria · Rotation',group:'criteria',mode:'criteria',
    question,action,check,badLabel,adjustLabel,passLabel,lines:[question,action,check],
    note:'右側是固定參考片。左側示範修正方向，角度未經量測。疼痛或疑似外傷時勿強扳。',
    key:'掌骨頭與骨幹 · 參考原片',left:badLabel+' → '+adjustLabel+' → '+passLabel,
    label:'旋轉修正',from:badLabel,to:passLabel,layer:65,view:'back',handStart,handTarget:target,
    marks:(j?[landmarks[1],landmarks[0],landmarks[2]]:landmarks).map(p=>[p]),
    focus:j?[mc(5),mc(2),'all']:[mc(2),mc(5),'all'],refs:['criteria','rotation',film.ref]
  }));
  const chapter=([name,en,question,check,action,focus],j)=>{
   const pts=points.slice(j*3,j*3+3),key=pts.map(p=>p[0]).join(' → ');
   return {id:id+'_'+(j+1),name,en,question,check,action,focus,key,left:key,group:j<2?'position':'alignment',mode:'inspect',layer:75,label:'觀察順序',from:pts[0][0],to:pts[2][0],view:'back',handStart:i?45:0,handTarget:i?45:0,note:'骨模與原片未配準，請依骨性地標對照。',marks:pts.map(p=>[[...p,48,42]]),refs:['position','criteria',film.ref,pair.ref]};
  };
  const mark=(name,x,y,tx,ty,rx=60,ry=52)=>[[name,x,y,tx,ty,rx,ry]];
  const at=name=>points.find(p=>p[0]===name);
  const spot=name=>[[...at(name),58,50]];
  const pose={handStart:target,handTarget:target};
  // Finger flexion moves the phalanges, not the whole hand. See arm-moves.js.
  const fingers={id:id+'_fingers',name:i?'手指下垂與斜墊':'手指伸直與關節間隙',en:'Criteria · Finger flexion',group:'criteria',mode:'inspect',layer:65,view:'back',...pose,
   question:i?'手指沒有撐住，會變怎樣？':'手指彎起來，會變怎樣？',
   check:i?'標準：指間關節打開，指骨沒有縮短，手指和偵測板平行。':'標準：手指伸直貼平，指間關節打開。',
   action:i?'手指往下垂，關節間隙關閉，指骨變短。用斜墊撐住手指，讓手指和板子平行。':'手指彎曲，關節間隙就關閉。能配合時把手指伸直，輕輕貼平。',
   note:'疼痛、腫脹或伸不直時不要硬壓。骨模只示意方向，角度未經量測。',
   motionSec:1.8,motionView:i?'左手骨模 · 手指下垂':'左手骨模 · 手指彎曲',
   key:'關節間隙 → 指骨 → 關節間隙',left:'骨模從手背看，圓圈是指間關節。示意，未校正。',
   label:'手指修正',from:i?'手指下垂':'手指彎曲',to:i?'斜墊撐平':'伸直貼平',
   marks:[spot('中指近端指間關節'),spot('中指遠端指間關節'),spot('中指近端指間關節')],
   focus:['all','all','all'],refs:['criteria','camosun','position',film.ref]};
  const center={id:id+'_center',name:'第三掌指關節與中心線',en:'Centering',group:'position',mode:'inspect',layer:75,view:'back',...pose,
   question:'中心線要對準哪裡？',check:'沿中指往手掌方向找，手指根部的關節就是第三掌指關節。',action:'中心線垂直對準第三掌指關節，照野包含指尖到腕部。',
   note:'骨模與原片未配準。圈示不代表這張片實際的中心線。',key:'中指近端指間關節 → 第三掌指關節 → 第三掌指關節',left:'中指 → 第三掌指關節 → 第三掌骨',
   label:'觀察順序',from:'中指',to:'第三掌指關節',marks:[spot('中指近端指間關節'),spot('第三掌指關節'),spot('第三掌指關節')],
   focus:['proximal3',mc(3),mc(3)],refs:['position','camosun',film.ref]};
  const size=i?300:420, area=(name,label=name)=>[at(name)[1],at(name)[2],size,label];
  const checks=[
   {id:id+'_motion',name:'移動與骨紋',en:'Motion',group:'alignment',mode:'criteria',layer:75,view:'back',...pose,
    question:'手有沒有動到？',check:'移動會讓骨頭邊緣和骨紋變模糊。',action:'放穩手掌，提醒病人不要動。',
    note:'模糊為教學模擬，不改寫原片。',key:'第三掌骨 → 中指近端指間關節 → 腕骨區',left:'第三掌骨 → 中指近端指間關節 → 腕骨區',
    roi:[area('第三掌骨'),area('中指近端指間關節'),area('腕骨區')],filter:'motion',badLabel:'移動模糊示意',passLabel:'恢復原片',label:'穩定程度',from:'移動模糊示意',to:'恢復原片',refs:['criteria','camosun',film.ref]},
   {id:id+'_marker',name:'側別標記',en:'Side marker',group:'alignment',mode:'inspect',layer:75,view:'back',...pose,
    question:'怎麼確認是左手？',check:i?'這張斜位片上看不到側標，左右依來源紀錄。':'左上角有原片的側標字樣 Sin，意思是左側。',
    action:'實際照相時，側標要放在照野內，不能擋到骨頭，再核對醫囑。',note:'只憑拇指方向不能判斷左右，掌心朝上或朝下會相反。',
    key:i?'拇指尖 → 腕骨區 → 拇指尖':'側標 → 拇指尖 → 側標',left:'左手骨模 · 從手背看',label:'觀察順序',from:i?'拇指尖':'側標',to:i?'拇指尖':'側標',
    marks:i?[spot('拇指尖'),spot('腕骨區'),spot('拇指尖')]:[mark('側標',110,116,380,250,95,95),spot('拇指尖'),mark('側標',110,116,380,250,95,95)],
    focus:['distal1','capitate','distal1'],refs:['position','camosun',film.ref]},
  ];
  App.registerExam(id,{id,title:item.title,en:item.en,model:'left-hand',position:'成人左手',overview:i?'Criteria｜第三至五掌骨頭略重疊，骨幹分開。第二、三掌骨頭分開。':'Criteria｜第二至五掌骨頭分開，指骨輪廓大致對稱。核對指尖至橈尺骨遠端。',
   filmTitle:film.title,filmWidth:film.width,filmHeight:film.height,filmSrc:film.src,filmAlt:film.alt,
   comparison:{...pair,other:pair.title,current:film.title,button:pair.title,title:'左手 PA 與斜位',note:'兩片取景不同，請依骨性地標對照。'},
   rawNote:'Mikael Häggström · CC0 · 原始 JPEG',refFilm:'左側依來源說明。正位原檔名使用 dorsoplantar。實際旋轉角度未記載。',
   refModel:'BodyParts3D 左手 27 骨。原始骨模的手指微彎，這一課已擺直。未與原片配準，角度僅供示意。',reviewNote:'內容經放射師審訂（2026-12-23）。骨模為示意，未校正。',references,sourceLinks,allRefKeys:['position','criteria','camosun','rotation',...sourceLinks],
   layers:['骨色','分色','聚焦'],viewLabels:{front:'掌面',back:'手背',angle:'斜看',side:'橈側看',high:'斜上方'},
   groups:[{id:'criteria',label:'Criteria｜旋轉判讀與修正'},{id:'position',label:'照野與指骨'},{id:'alignment',label:'掌骨與腕骨'}],
   topics:criteria.concat(fingers,rows.slice(0,1).map(chapter),center,rows.slice(1).map((r,j)=>chapter(r,j+1)),checks).map(t=>({...t,straightFingers:true})),drawProjection(ctx){App.drawJointProjection(ctx);}
  });
 });
})(window.XrayApp);
