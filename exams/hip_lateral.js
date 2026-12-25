// The two films are preoperative views of the same left hip.
(function (App) {
  const source = 'https://commons.wikimedia.org/wiki/File:X-ray_of_idiopathic_avascular_necrosis_of_the_femoral_head_-_';
  const lateral = {src:'assets/hip_lateral_film.jpg', width:983, height:1087};
  const ap = {src:'assets/hip_left_ap_film.jpg', width:1151, height:1085};
  const films = {
    leftAp: ['左髖術前 AP · Mikael Häggström, M.D.', source+'Anteroposterior.jpg'],
    leftLat: ['左髖術前側位 · Mikael Häggström, M.D.', source+'Lateral.jpg'],
  };
  const comparison = {
    ...ap, other:'左髖 AP', current:'左髖側位', button:'同例 AP／側位',
    title:'同一病例術前左髖 · AP 與側位',
    note:'兩張均為同一人的術前左髖局部原片。依序找股骨頭、股骨頸和近端股骨幹，觀察投影重疊；兩片顯示比例未校正。一般 Hip AP 課程使用這位病例的對側右髖局部。',
  };
  App.hipLeftPair = {films, comparison:{...comparison, currentFilm:lateral}};

  // Box centres and leader labels in coordinates of the lateral JPEG.
  const landmarks = {
    roof:['髖臼上方區',445,128,114,108,250,48,'hip bone'],
    head:['股骨頭投影',407,267,137,142,253,125,'femur'],
    acet:['髖臼重疊區',602,256,54,209,800,140,'hip bone'],
    junction:['頭頸過渡區',478,382,85,110,820,319,'femur'],
    neck:['股骨頸投影',417,455,110,120,162,417,'femur'],
    overlap:['轉子重疊區',501,624,143,152,763,776,'femur'],
    shaft:['近端股骨幹',529,922,98,220,788,945,'femur'],
    cortex:['股骨幹左緣',411,851,29,174,195,873,'femur'],
    soft:['重疊陰影區',452,729,181,96,181,657,'all'],
  };
  const chapters = [
    ['side','方向與側別','Projection and laterality',['head','neck','shaft'],
      '這張片的側別與投照方向從哪裡確認？','來源把這張列為術前左髖側位，片內無清楚側標。',
      '核對病例來源，再用股骨頭、頸、幹辨認片上方向。','畫面左右不足以推定側別或射束路徑。',
      ['先找到股骨頭。','沿著股骨頸往下看。','最後找到股骨幹。片上沒有清楚的側標。作者的紀錄是左髖。']],
    ['coverage','涵蓋範圍與片邊','Coverage and film edges',['roof','head','shaft'],
      '這張局部片保留了哪些構造？','能觀察髖臼區、股骨頭頸和部分近端股骨。',
      '從影像上緣掃到股骨幹下緣，記下切到片邊的結構。','回查完整檢查才能確認原照野和中心。',
      ['最上面，先找髖臼這一區。','中間看得到股骨頭。','股骨幹一直延伸到片子下緣。完整範圍，要回查原始檢查。']],
    ['projection','側位投影與體位資訊','Projection and positioning record',['head','neck','overlap'],
      '側位的重疊和實際擺位如何區分？','側位上頭、頸與轉子周圍的投影關係和 AP 不同。',
      '實際體位、入射方向和角度請查原始拍攝紀錄。疑似創傷移動受限時依臨床流程。',
      '來源僅寫側位。模型斜側鏡位供觀察。',
      ['先確認股骨頭在哪裡。','往下看股骨頸，輪廓有重疊。','到了轉子區，重疊更多。實際怎麼擺位，要查拍攝紀錄。']],
    ['acet','髖臼與股骨頭重疊','Acetabular overlap',['roof','acet','head'],
      '如何在重疊區找到髖臼與股骨頭？','從頭部輪廓上方掃向髖臼區，再回到頭部弧線。',
      '先辨認各自的投影輪廓，局部不清楚就打開同例 AP。',
      '框線標示觀察區，局部骨緣依原片可辨程度判讀。',
      ['從上面的髖臼區開始看。','股骨頭旁邊，會跟髖臼重疊。','回到股骨頭的弧線。看不清楚，就打開同例前後位。']],
    ['head','股骨頭輪廓','Femoral head contour',['head','roof','junction'],
      '如何追蹤股骨頭的弧線？','先找股骨頭可辨認的周邊，再沿上緣看與髖臼的關係。',
      '同例 AP 可協助定位頭頸交界。病例的診斷背景依作者說明。',
      '本課用原片練習辨認輪廓。',
      ['先看股骨頭，找清楚的弧線。','越靠近髖臼，越容易疊在一起。','再往下，找頭頸交界。難認的話，對照同例前後位。']],
    ['neck','頭頸交界與股骨頸','Head–neck junction',['junction','neck','overlap'],
      '從頭頸交界怎麼追到近端股骨？','沿頭頸過渡區向下，觀察股骨頸與轉子投影的過渡。',
      '對照 AP 的較清楚輪廓，再回側位分辨重疊。',
      '兩張原片未配準，像素不宜用來計算頸部角度。',
      ['從頭頸交界往下走。','這一段，就是股骨頸的投影。','再往下，進到轉子重疊區。兩張片沒有對位，別拿來算角度。']],
    ['overlap','近端股骨與轉子重疊','Trochanteric overlap',['neck','overlap','shaft'],
      '轉子區和股骨幹如何分開觀察？','從股骨頸移到轉子附近，再沿兩側皮質往下追。',
      '用同例 AP 找大轉子外緣，再回側位看重疊。',
      '側位局部片不強行把每一道重疊影分配到個別轉子。',
      ['先找到上面的股骨頸。','往下到轉子區，輪廓疊在一起。分不清大小轉子，就對照同例前後位。','再沿著股骨幹兩側，往下追。']],
    ['cortex','股骨幹皮質','Femoral shaft cortex',['overlap','cortex','shaft'],
      '哪段骨緣適合核對銳利度？','從轉子區往下找股骨幹兩側較清楚的皮質。',
      '將局部陰影與周圍骨緣一起比較，回到原片確認。',
      '此區只顯示近端股骨幹。',
      ['從轉子區下方開始找。','看畫面左側，這道骨皮質。','兩側骨緣一起比，看清不清楚。']],
    ['soft','重疊陰影與可辨結構','Superimposed shadows',['soft','cortex','neck'],
      '遇到跨過骨頭的陰影時先看哪裡？','留意跨過近端股骨的帶狀陰影，並追蹤陰影兩側可辨骨緣。',
      '先確認輪廓是否仍可追蹤，再用 AP 補看。',
      '陰影來源未記載，框線不代表病灶範圍。',
      ['這裡有一道帶狀陰影，跨過股骨。來源沒有寫它是什麼。','沿著骨皮質，看邊界追不追得到。','回到股骨頸，再確認一次輪廓。框起來的地方，不代表病灶。']],
    ['detail','頭頸與皮質放大','Magnified details',['head','neck','cortex'],
      '如何用局部放大比較三處輪廓？','依序比較股骨頭、股骨頸與近端股骨皮質。',
      '放大後再回全片確認位置。','原片解析度與重疊會限制所見。',
      ['先放大股骨頭，看它的輪廓。','換到股骨頸，再看一次。','最後看股骨幹的骨皮質。看完回到全片，確認位置。'],
      {roi:[[413,266,290,'股骨頭'],[420,462,286,'股骨頸'],[412,849,236,'股骨幹皮質']]}],
    ['motion','骨緣與移動模糊示意','Motion and edge sharpness',['junction','cortex','shaft'],
      '輕微模糊會如何影響輪廓辨認？','比較頭頸交界與相隔較遠的近端股骨皮質。',
      '切回原片確認骨緣。移動模糊由教學濾鏡示範。',
      '原片實際有無移動需回查檢查紀錄。',
      ['這是刻意做的模糊示意。先看頭頸交界。','換看股骨幹的骨皮質，比一下。','回到原片，看近端股骨幹。原片有沒有動到，要查檢查紀錄。'],
      {roi:[[470,380,268,'頭頸交界'],[414,847,232,'股骨幹皮質'],[527,925,240,'近端股骨幹']],
        filter:'motion',badLabel:'移動模糊示意',passLabel:'回到原片銳利度'}],
    ['pair','同例左髖 AP／側位複查','Matched left AP and lateral',['head','neck','shaft'],
      '兩張術前影像如何找到相同構造？','依序在兩片找股骨頭、股骨頸和近端股骨幹。',
      '開啟全幅同例對照，比較形狀及骨緣的投影差異。','兩片各自取景，顯示比例未校正。',
      ['這兩張是同一個左髖。先在兩張都找到股骨頭。','再比股骨頸，兩個方向差在哪？','最後看股骨幹。比例沒有校正，別直接比大小。'],
      {roi:[[407,267,280,'股骨頭'],[423,451,275,'股骨頸'],[531,920,245,'近端股骨幹']],
        pairRoi:[[517,303,310],[708,468,290],[837,903,280]]}],
  ];
  // Correction chapters for the two projections. The film has no projection record,
  // so its marks only show where to look.
  const seen = '原片沒有註明投照方式，圈示只教位置。';
  const standards = [
    ['choose','兩種側位怎麼選','Frog-leg or cross-table',['head','neck','shaft'],'front','左髖骨模 · 從正面看',
      '什麼時候拍蛙式，什麼時候拍水平射束？','蛙式要屈髖、把腿往外打開。水平射束側位可以讓傷側腿不動，改抬健側腿。',
      '懷疑骨折或脫臼時，不做蛙式，傷側腿不要動，改拍水平射束側位。',seen,
      ['髖側位有兩種拍法，先問有沒有外傷。','沒有外傷，可以做蛙式。屈髖，再把腿往外打開。','懷疑骨折或脫臼，傷側腿不要動。改拍水平射束側位。'],
      ['先問有沒有外傷','沒有外傷 → 可以做蛙式','懷疑骨折、脫臼 → 腿不要動'],['frog','camosun']],
    ['frog_flex','蛙式：屈髖夠不夠','Frog-leg: hip flexion',['overlap','shaft','overlap'],'front','左髖骨模 · 沿射束方向看',
      '蛙式的大轉子有沒有疊在股骨上？','屈髖約 60°，大轉子疊在股骨上。偏到內側是屈髖太多，偏到外側是屈髖不足。',
      '大轉子偏內，把腿放低一點。大轉子偏外，把膝蓋再抬高一點。','只用於沒有外傷的人。'+seen,
      ['蛙式先看大轉子。它要疊在股骨上。','大轉子偏到內側，是屈髖太多。把腿放低一點。','大轉子偏到外側，是屈髖不夠。把膝蓋再抬高一點。'],
      ['大轉子疊在股骨上','屈髖太多 → 腿放低','屈髖不足 → 膝蓋抬高'],['camosun','frog']],
    ['frog_abd','蛙式：腿打開多少','Frog-leg: abduction',['head','overlap','overlap'],'front','左髖骨模 · 沿射束方向看',
      '蛙式的大轉子落在股骨頭和小轉子的哪裡？','腿往外打開約 45°，大轉子在股骨頭和小轉子的中間。靠近股骨頭是外展太多，靠近小轉子是外展不足。',
      '靠近股骨頭，把腿往內收。靠近小轉子，把腿再往外放。','外展不足時，骨模看不出大轉子的位移，請以文字為準。只用於沒有外傷的人。'+seen,
      ['再看大轉子的位置。它要在股骨頭和小轉子中間。','大轉子靠近股骨頭，是腿打得太開。往內收一點。','大轉子靠近小轉子，是腿打得不夠開。再往外放一點。'],
      ['大轉子在中間','外展太多 → 往內收','外展不足 → 往外放'],['camosun','frog']],
    ['cross_leg','水平射束：健側腿抬高','Cross-table: unaffected leg',['head','neck','head'],'cross','左髖骨模 · 沿射束方向看',
      '股骨頭和股骨頸前面，有沒有疊到健側腿？','健側腿要離開股骨頭和股骨頸。大腿影子疊上來，表示健側腿抬得不夠。',
      '把健側腿再抬高、撐穩。傷側腿不要動。','圓柱代表健側大腿，只示意位置。'+seen,
      ['水平射束側位，先看股骨頭和股骨頸。前面不能疊到健側腿。','大腿的影子疊上來，是健側腿抬得不夠高。','把健側腿再抬高，撐穩。傷側腿不要動。'],
      null,['camosun','frog'],'健側腿抬高','健側腿太低'],
    ['cross_beam','水平射束：射束夾角','Cross-table: beam angle',['neck','overlap','neck'],'cross','左髖骨模 · 沿射束方向看',
      '大小轉子有沒有在差不多的高度？','射束水平，並垂直股骨頸。大小轉子會在差不多的高度。小轉子比大轉子偏遠端，表示射束和患側腿的夾角太大。',
      '把射束和患側腿的夾角縮小，回到垂直股骨頸。',seen,
      ['射束要垂直股骨頸。大小轉子，會在差不多的高度。','小轉子比大轉子，更靠近腳。是射束和傷側腿的夾角太大。','把夾角縮小，讓射束回到垂直股骨頸。'],
      null,['camosun'],'射束垂直股骨頸','夾角太大'],
    ['cross_rot','水平射束：腿的內旋','Cross-table: leg rotation',['overlap','neck','overlap'],'cross','左髖骨模 · 沿射束方向看',
      '水平射束側位的大轉子偏到後面了嗎？','大轉子要疊在股骨上。偏到後面，表示內旋不足。',
      '懷疑骨折時維持原姿勢，不要硬轉。確定沒有外傷，才把整條腿往內轉。',seen,
      ['大轉子要疊在股骨上。','大轉子偏到後面，是內旋不夠。懷疑骨折，就不要硬轉。','確定沒有外傷，才把整條腿往內轉。'],
      null,['camosun','frog'],'內旋足夠','內旋不足'],
  ];
  const order = ['position','standard','anatomy','review'];
  const standardTopics = standards.map(([key,name,en,marks,view,motionView,question,check,action,note,lines,corrections,refs,from,to]) => ({
    id:'hlat_'+key,name,en,marks,question,check,action,note,lines,refs,view,motionView,
    group:'standard',layer:70,mode:'criteria',motionSec:({frog_abd:0.91,cross_leg:1.12})[key] || (key.startsWith('frog') ? 1.1 : 1.6),motionFirst:key === 'choose',focus:['all','all','all'],label:'修正步驟',
    from:from || corrections[1].split(' → ')[0],to:to || corrections[2].split(' → ')[0],
    key:marks.filter((k,i)=>marks.indexOf(k)===i).map(k=>landmarks[k][0]).join(' → '),
    left:key==='choose'?'骨模示範腿打開和不動。':'骨模會從偏差轉回標準。',...(corrections && {corrections}),
  }));
  const references = {
    camosun:['Camosun College · Image Critique Guide · PDF 第 47、48 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=47'],
    frog:['Radiography101 · Hip X-ray positioning','https://radiography101.org/articles/hip-xray-positioning'],
    ...films,
    license:['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
    review:['Plain Radiography of the Hip · 投照與影像評估','https://pmc.ncbi.nlm.nih.gov/articles/PMC4972716/'],
    anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  App.registerExam('hip_lateral', {
    id:'hip_lateral', title:'髖關節側位', en:'Hip Lateral', model:'left-hip', position:'成人左髖',
    filmTitle:'左髖側位 · 術前公開原片', filmSrc:lateral.src, filmWidth:lateral.width, filmHeight:lateral.height,
    filmAlt:'左髖術前側位局部片，可見髖臼股骨頭重疊、股骨頸與近端股骨幹。',
    overview:'先分清蛙式和水平射束，再看各自的標準與修正方向。接著在左髖側位局部片上認地標，最後對照同例左髖 AP。',
    rawNote:'Mikael Häggström, M.D. · CC0。公開局部 JPEG 全幅。',
    refFilm:'作者說明兩張都是術前左髖。病例為左股骨頭缺血性壞死，作者記載已取得書面出版同意。側位子型、入射方向和擺位角度未記載。',
    refModel:'BodyParts3D 左髖骨與左股骨維持來源骨骼座標，以斜側鏡位觀察，與病例未配準。第 04–09 章的骨模會示範蛙式和水平射束的偏差與修正，角度是示意。',
    reviewNote:'原片標註及臨床流程待放射師審訂。',
    comparison, references, sourceLinks:['leftLat','leftAp','license','anatomy'],
    layers:['骨色','分色','聚焦'],
    viewLabels:{side:'斜側觀察',front:'正面',back:'背面',angle:'另一斜面',high:'斜上方'},
    extraViews:{outside:'另一側面',cross:'沿水平射束看'},
    groups:[{id:'position',label:'方向、範圍與投影'}, {id:'standard',label:'兩種投照的標準與修正'}, {id:'anatomy',label:'骨性地標與重疊'}, {id:'review',label:'細節與同例對照'}],
    topics:[...standardTopics,...chapters.map(([key,name,en,marks,question,check,action,note,lines,extra],i) => ({
      id:'hlat_'+key,name,en,marks,question,check,action,note,lines,
      group:i<3?'position':i<9?'anatomy':'review',
      view:'side',layer:70,mode:extra?.filter?'criteria':'inspect',
      focus:marks.map(k=>landmarks[k][7]),
      label:extra?.roi?'觀察順序':'原片標註',
      from:landmarks[marks[0]][0],to:landmarks[marks[2]][0],
      key:marks.map(k=>landmarks[k][0]).join(' → '),
      left:extra?.pairRoi?'左窗放大同例左髖 AP，右窗標出側位對應位置。':extra?.roi?'依序放大原片。':'拖曳左髖骨模觀察，重設可回斜側鏡位。',
      refs:extra?.pairRoi?['leftLat','leftAp']:['leftLat','review'],
      ...extra,
    }))].sort((a,b) => order.indexOf(a.group)-order.indexOf(b.group)),
    drawProjection({t,u,stroke,rect,drawLabel,mint,amber,navy}) {
      const step = u<.25?0:u<.75?1:2;
      const [name,x,y,rx,h,tx,ty] = landmarks[t.marks[step]];
      const color = step===1?amber:mint;
      rect(x-rx,y-h/2,2*rx,h,color,5,[14,9]);
      stroke('M'+x+' '+(y+Math.sign(ty-y)*h/2)+'L'+tx+' '+ty,color,4);
      drawLabel(tx,ty,name,color,navy,39);
    },
  });
})(window.XrayApp);
