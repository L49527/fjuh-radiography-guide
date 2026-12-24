// User-supplied Figure 1. All landmarks use the original 750 × 750 grid.
// The player extracts rectangular panels without resampling or flipping them.
(function(App){
  const sourceFigure='assets/standing_knee_film.png';
  const panels={
    A:[0,0,750,303,'A · 雙膝站立 AP'],
    B:[0,308,365,236,'B · 右膝側位'],
    C:[370,308,380,235,'C · 左膝側位']
  };
  let decoded;
  function readFigure(){
    return decoded ||= (async()=>{
      const image=new Image();
      image.src=App.resolveSrc(sourceFigure);
      await image.decode();
      if(image.naturalWidth!==750||image.naturalHeight!==750)throw Error('Unexpected knee figure');
      const result={};
      for(const [key,[x,y,w,h]] of Object.entries(panels)){
        const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
        c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);
        result[key]=c.toDataURL();
      }
      return result;
    })();
  }
  const references={
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 42 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=42'],
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 21 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=21'],
    source:['Jamal & Shaqroon · Cureus 2025，圖 1 A–C','https://pmc.ncbi.nlm.nih.gov/articles/PMC12067497/#FIG1'],
    license:['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],
    bones:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
    ap:['CE4RT · Knee AP 與站立投照','https://ce4rt.com/positioning/radiographic-positioning-of-the-knee-in-ap-views/'],
    lat:['CE4RT · 側位投影品質','https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-knee-lateral-views/'],
    review:['Skeletal Radiology · 膝部測量與真側位','https://doi.org/10.1007/s00256-026-05187-2'],
    condyles:['股骨髁前後與上下錯位','https://pmc.ncbi.nlm.nih.gov/articles/PMC10280522/']
  };
  // Title, film, three caption beats (each beat one or more spoken sentences),
  // landmark sequence, featured bone, optional movement, starting offset, labels.
  // With `both`, the beats are criterion, fault one and the opposite fault.
  const both=(from,to,pass)=>({both:true,from,to,pass}), one=(from,to,pass)=>({from,to,pass});
  const ap=[
    ['側別與站立標記','A',['先看畫面左邊的 R。'],['往下找 AP STANDING。','再核對兩側膝關節。'],['標記只說明有站立。','兩腳各承重多少，仍然未知。'],'R 標記|站立標記|雙膝',''],
    ['雙側照野與中心','A',['兩側關節和軟組織都要入鏡。'],['中心偏向右膝，左膝外側容易被切。','中心往左移回兩膝之間。'],['中心偏向左膝，右膝外側容易被切。','中心往右移回兩膝之間。'],'雙膝中心|左脛骨|右脛骨','femur','center',1,
      both(['中心偏右膝','中心偏左膝'],['往左移回中央','往右移回中央'],'中心在兩膝之間')],
    ['雙膝伸直','A',['右膝微彎，平台投影就會改變。'],['病人能配合時，讓右膝慢慢伸直。'],['兩膝伸直，同一張片拍完。','伸不直時，要留下紀錄。'],'右股骨|右平台|左平台','tibia','flex',22,one('右膝屈曲','慢慢伸直','雙膝伸直')],
    ['腓骨頭與外旋','A',['先看右膝外側的腓骨頭。','重疊超過一半，先懷疑外旋。'],['確認整腿外旋，就往內轉回。'],['腓骨頭約一半重疊就停。','再看髁間隆起有沒有置中。'],'右腓骨頭|右外髁|右髁間隆起','femur','turn',-19,one('右腿外旋','整腿往內轉','右腿回正')],
    ['髕骨與內旋','A',['髕骨偏一邊，就能判定旋轉嗎？'],['重疊不到一半，先懷疑內旋。','確認內旋，才把整腿往外轉。'],['髕骨本身也可能偏移。','要和腓骨頭一起看。'],'右髕骨區|右腓骨頭|右內髁','patella','turn',17,one('右腿內旋','整腿往外轉','右腿回正')],
    ['髁間隆起與髁間窩','A',['先找脛骨平台中央的隆起。'],['往上對照股骨髁間窩。','隆起應該落在窩的中間。'],['再看左膝，比較位置。','有偏移，要查旋轉和變形。'],'右髁間隆起|右髁間窩|左髁間隆起','tibia'],
    ['左膝腓骨頭','A',['看左膝外側的腓骨頭。','露出太多，先懷疑內旋。'],['確認左腿內旋，就往外轉回。'],['再看平台和股骨髁。','別只靠重疊量決定。'],'左腓骨頭|左平台|左外髁','fibula','turn',-20,one('左腿內旋','整腿往外轉','左腿回正')],
    ['平台前後緣與射束','A',['平台前後緣應該接近重疊。','先確認兩膝都有伸直。'],['腓骨頭離平台太遠，射束偏頭側。','把射束往足側調。'],['腓骨頭離平台太近，射束偏足側。','把射束往頭側調。'],'右平台|右腓骨頭|左腓骨頭','tibia','beam',1,
      both(['射束偏頭側','射束偏足側'],['往足側調','往頭側調'],'射束對準平台')],
    ['內外側關節間隙','A',['先看右膝內側的間隙。'],['沿著關節線，往外側比較。'],['再看左膝內側。','這是退化病例，間隙可能不等寬。'],'右內側間隙|右外側間隙|左內側間隙','tibia'],
    ['左右膝可比性','A',['兩膝同一張片，受力就相同嗎？'],['查兩腳承重，也查有沒有扶持。','再核對兩膝的屈伸程度。'],['條件不明，就記錄為未知。','不能當成等量負重。'],'右內側間隙|站立標記|左內側間隙',''],
    ['內翻與外翻','A',['從股骨幹往下，看到脛骨幹。'],['先排除旋轉。','再看小腿往內或往外偏。'],['短片只能看局部排列。','不能量全下肢的機械軸。'],'右股骨|右平台|右脛骨','femur'],
    ['影像品質與追蹤','A',['沿骨皮質找模糊或雙邊。'],['再看骨小樑和軟組織。','螢幕亮度不能代表曝光。'],['側別、伸直和承重都核對。','條件相同，才和前片比較。'],'右股骨|左脛骨|R 標記','']
  ];
  const lat=[
    ['右膝與左膝分拍','B',['圖 B 的 R，代表右膝。'],['打開同例對照，找圖 C 的 L。','左右膝各拍一張。'],['原文沒有寫側位的站姿。','承重和角度，也沒有記載。'],'R 標記|右髕骨|右股骨',''],
    ['左膝與支撐條件','C',['圖 C 是左膝。','髕骨朝向畫面右邊。'],['先確認病人站得穩。','再看支撐和受力方式。'],['不能負重時，也可以不負重。','實際條件要分側記錄。'],'L 標記|左髕骨|左脛骨','patella'],
    ['屈膝 20–30°','B',['伸直算零度。','模型先示範屈膝不足。'],['能耐受時，慢慢增加屈曲。'],['標準是二十到三十度。','原片彎得更多，不能當角度範例。'],'右股骨|右關節|右脛骨','tibia','flex',-23,one('屈膝不足','增加屈曲','骨模屈膝 30°')],
    ['避開對側膝','C',['側位要看清楚股骨髁。'],['對側腿擋住關節時，先扶穩。','再把對側腿移出照野。'],['髕骨和近端脛腓骨也要看清。'],'左後髁|左髕骨|左脛骨','femur'],
    ['關節中心與照野','B',['先找股脛關節。','再往前檢查髕骨。'],['髕骨被切到，就往前補照野。'],['股骨遠端和脛腓骨近端都要有。','周圍軟組織也要完整。'],'右關節|右髕骨|右脛骨','patella'],
    ['辨認內外髁','C',['沿股骨幹往下，找到後髁。'],['從後緣轉向下緣。','分辨兩條髁的輪廓。'],['分不清內外髁，先別轉腿。','回到現場，確認腿的方向。'],'左股骨|左後髁|左下髁','femur'],
    ['後髁前後錯位','B',['真側位時，兩髁後緣接近重疊。'],['內髁偏後，代表內旋。','整腿往外轉回。'],['內髁偏前，代表外旋。','整腿往內轉回。'],'右後髁|右後髁|右後髁','femur','turn',18,
      both(['內髁偏後：內旋','內髁偏前：外旋'],['整腿往外轉','整腿往內轉'],'後緣接近重疊')],
    ['下緣高低錯位','C',['兩髁下緣也應該接近重疊。','先扶正腿，再核對射束。'],['大腿上端偏內，就往外扶正。'],['大腿上端偏外，就往內扶正。'],'左下髁|左股骨|左下髁','femur','tilt',14,
      both(['大腿上端偏內','大腿上端偏外'],['往外扶正','往內扶正'],'腿軸扶正')],
    ['辨認屈曲程度','B',['沿股骨幹，找到關節中心。'],['再沿脛骨幹往下看。'],['角度以擺位紀錄為準。','別用骨模代替原片角度。'],'右股骨|右關節|右脛骨','tibia'],
    ['屈膝過多的修正','C',['模型的膝蓋，彎超過三十度。'],['慢慢把膝蓋伸開一點。'],['回到二十到三十度就停。','左右兩側盡量一致。'],'左股骨|左關節|左脛骨','tibia','flex',24,one('屈膝過多','減少屈曲','骨模屈膝 30°')],
    ['髕股關節與髕骨高度','B',['從髕骨上極，沿後緣看到下極。'],['確認髕股間隙看得清楚。'],['再找脛骨粗隆。','比較髕骨高度，屈膝要一致。'],'右髕骨|右髕股間隙|右脛骨粗隆','patella'],
    ['雙側品質與追蹤','C',['看左膝的骨皮質和骨小樑。'],['確認沒有明顯移動。','再查原始曝光指標。'],['打開同例對照，逐側核對。','標記、屈膝和承重都要查。'],'左股骨|左脛骨|L 標記','']
  ];
  // Direction rules from Camosun v5, PDF p. 42. Shown beside the chapter, not spoken.
  const signs={
    ska_04:'單邊修正。標準為腓骨頭約一半與脛骨重疊、髁間隆起在髁間窩中央。',
    ska_05:'與上一章相反：腓骨頭重疊少於一半，偏向內旋。',
    ska_08:'標準為腓骨頭約在平台下方半吋。先排除屈膝，再用腓骨頭遠近判斷束角。',
    skl_03:'B、C 兩片的膝蓋明顯彎得比課程標準多，只用來認地標。',
    skl_07:'內旋時腓骨頭重疊多於一半，外旋時少於一半，可用來交叉核對。',
    skl_08:'側臥內外側位才用頭側 5–7° 束角。站立水平射束依院規。'
  };
  // Read off 6x enlargements of the original pixels on 2026-12-23.
  const marks={
    A:{'R 標記':[50,236],'站立標記':[384,283],'雙膝':[378,188],'雙膝中心':[378,193],
      右股骨:[180,80],左股骨:[584,80],右脛骨:[200,255],左脛骨:[562,258],
      右平台:[152,198],左平台:[622,205],右外髁:[155,166],右內髁:[250,168],左外髁:[612,172],
      右髕骨區:[190,142],右腓骨頭:[134,232],左腓骨頭:[640,238],
      右髁間隆起:[201,188],右髁間窩:[200,171],左髁間隆起:[566,194],
      右內側間隙:[246,191],右外側間隙:[158,192],左內側間隙:[520,198]},
    B:{'R 標記':[46,505],右髕骨:[79,414],右股骨:[148,354],右關節:[163,433],
      右脛骨:[190,480],右後髁:[181,411],右腓骨頭:[214,446],右髕股間隙:[96,410],右脛骨粗隆:[147,472]},
    C:{'L 標記':[681,513],左髕骨:[660,434],左股骨:[624,350],左脛骨:[489,465],
      左關節:[584,433],左後髁:[573,412],左下髁:[610,432]}
  };
  function drawProjection({t,u,motion,W,H,stroke,circle,drawLabel,mint,amber,navy}){
    const [,top]=panels[t.panel], offset=panels[t.panel][0];
    const name=t.landmarks[(t.corrections?undefined:motion) ?? (u<.25?0:u<.75?1:2)];
    if(name==='雙膝'){
      for(const cx of [200,547])circle(cx,187,77,mint,3);
      return;
    }
    const [px,py]=marks[t.panel][name], x=px-offset,y=py-top;
    const size=t.lat?15:25, color=(t.corrections?u>=.25&&motion!=null&&motion<1:u<.25)?amber:mint;
    const tx=Math.max(size*3,Math.min(W-size*3,x+(x<W/2?1:-1)*W*.24));
    const ty=y>H*.54?H*.21:H*.81;
    stroke('M'+x+' '+y+' L'+tx+' '+ty,color,t.lat?1.4:2.4);
    circle(x,y,t.lat?6:11,color,t.lat?1.6:2.8);
    drawLabel(tx,ty,name,color,navy,size);
  }
  function register(rows,lateral){
    const id=lateral?'standing_knee_lateral':'standing_knee_ap';
    const main=lateral?'B':'A', other=lateral?'C':'B', extra=lateral?'A':'C';
    const [, ,filmWidth,filmHeight,filmTitle]=panels[main];
    const item=App.getItem(id);
    const note=lateral?'B 右、C 左。原片站姿、負重及角度未記載。課程屈膝 20–30°，模型示範 30°，原片彎得更多。':'A 標示 AP STANDING。雙膝伸直同片為課程要求，病例的伸直程度與承重分配未知。';
    const topics=rows.map(([name,panel,question,action,check,points,bone,move,error=0,label],i)=>{
      const leftSide=panel==='C'||(!lateral&&i===6);
      const landmarks=points.split('|');
      const view=lateral?'side':['beam','flex','center'].includes(move)?'angle':'front';
      const motionView=(lateral?(leftSide?'左膝':'右膝')+'骨模':'雙膝骨模')+(move?' · 修正示範':lateral?' · 屈膝 30°':' · 伸直');
      const id=(lateral?'skl_':'ska_')+String(i+1).padStart(2,'0');
      const steps=!move?[]:label.both?label.from.map((f,k)=>f+' → '+label.to[k]):[label.from+' → '+label.to];
      const lines=[question,action,check], text=lines.map(l=>l.join(''));
      return {id,name,en:item.en,
        group:['setup','projection','review'][Math.floor(i/4)],question:text[0],
        ...(label?.both?{action:steps.join('。')+'。',check:label.pass+'。'}:{action:text[1],check:text[2]}),note:(signs[id]||'')+note,
        lat:lateral,leftSide,panel,film:panel==='C'?'other':'main',landmarks,bone,move,error,view,
        mode:move?'criteria':'inspect',layer:70,keywords:landmarks,lines,steps,pass:label?.pass,
        draftSeconds:Math.max(13,Math.ceil(text.join('').length/4.6+lines.flat().length*.36)),
        from:label?steps[0].split(' → ')[0]:landmarks[0],to:label?.both?label.from[1]:label?label.pass:landmarks[2],badLabel:label&&!label.both?label.from:undefined,passLabel:label&&!label.both?label.pass:undefined,label:move?'修正進度':'觀察順序',
        ...(label?.both?{corrections:[label.pass,...steps],motionSec:move==='tilt'?1:1.2}:{}),
        motionView,left:motionView+' · 未校正',key:landmarks.join(' → '),
        refs:[lateral?'lat':'ap','camosun','dartmouth','source','review',...(lateral&&[6,7].includes(i)?['condyles']:[])]};
    });
    App.registerExam(id,{id,title:item.title,en:item.en,position:'成人站立',model:'standing-knee',
      overview:note,sourceFigure,filmSrc:sourceFigure,filmWidth,filmHeight,filmTitle,filmAlt:filmTitle,
      async prepareFilm(){
        const images=await readFigure();
        this.filmSrc=images[main];
        this.comparison.src=images[other];
        this.comparison.extra.src=images[extra];
      },
      comparison:{width:panels[other][2],height:panels[other][3],filmTitle:panels[other][4],filmAlt:panels[other][4],
        current:filmTitle,other:panels[other][4],extra:{width:panels[extra][2],height:panels[extra][3],label:panels[extra][4]},
        order:lateral?['extra','current','other']:['current','other','extra'],title:'同一病例 · 雙膝 AP 與左右側位',button:'同例三片',
        note:'A 有站立標記。B、C 的站姿、負重和屈膝角度未記載。三片保留原方向，顯示比例不供量測。'},
      rawNote:'Jamal & Shaqroon · CC BY 4.0 · 圖 1 分幅',
      refFilm:'Jamal 與 Shaqroon，Cureus 2025，圖 1 A–C。重度雙膝退化病例。從提供的圖版分幅，原方向與側標保留。'+note,
      refModel:'BodyParts3D 左右膝獨立骨模，以簡化轉軸示範修正。未與原片配準，不模擬負重、軟骨厚度或病例變形。',
      reviewNote:'站姿與角度依課程設定。示意，未校正。'+(lateral?'第 08 章的腿軸方向、第 11 章的脛骨粗隆位置經放射師審訂（2026-12-23），其餘':'')+'待放射師審訂。',
      references,sourceLinks:['source','license','bones'],allRefKeys:Object.keys(references),
      groups:[{id:'setup',label:'站姿與照野'},{id:'projection',label:'投影與修正'},{id:'review',label:'關節與追蹤'}],
      layers:['骨色','分色','聚焦'],viewLabels:{angle:'斜前方',side:'側面'},topics,drawProjection});
  }
  register(ap,false);
  register(lat,true);
})(window.XrayApp);
