// RAO opens the left ribs, LAO the right. Both lessons share one text; only the sides differ.
(function(App){
  const references={
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 60 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=60'],
    dartmouth:['Dartmouth Health · DX Protocol 2025 · PDF 第 29 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=29'],
    r101:['Radiography 101 · 肋骨擺位','https://radiography101.org/articles/rib-xray-positioning'],
    future:['FutureRadTech · 第 10 章','https://futureradtech.com/chapter10'],
    film:['Dalia Ibrahim · Radiopaedia · rID 210356','https://doi.org/10.53347/rID-210356'],
    license:['Radiopaedia 授權 · CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  // {s} side of interest, {o} side on the receptor, {P} this view, {Q} the other view.
  // [name, question, check, action, extra note, [bad, fix, pass], marks, options]
  const rows=[
    ['選擇斜位','為什麼選 {P}？',
     '前胸疼痛做前斜位。{P} 的{o}前胸靠近偵測板，展開的是離板較遠的{s}側肋骨。',
     '先核對疼痛在前胸還是後背，再核對左右。後背疼痛改做後斜位。','',
     ['前胸{s}側痛，選 {P}。','{o}前胸靠近偵測板。','{s}側離得遠，肋骨就展開。'],
     'tag axilla spine',{view:'angle',move:'beam',tags:['rib']}],
    ['貼板與轉身','怎麼從正面轉成 {P}？',
     '{o}前胸貼住偵測板，{s}側離開偵測板，身體約轉 45°。',
     '請病人先面向偵測板，再讓{s}側往後轉。疼痛或外傷時不勉強，以能忍受為限。','45° 是擺位時看身體的角度，不從影像推算。',
     ['先讓病人面向偵測板。','{o}前胸留在板子上。','{s}側往後轉，約四十五度。'],
     'spine near axilla',{view:'high',move:'turn',fault:'正對偵測板 → {s}側往後轉',pass:'斜位到位',mode:'criteria'}],
    ['左右範圍','{s}側肋骨外緣有拍進來嗎？',
     '{s}側肋骨要從脊椎看到外緣，外緣不能切掉。',
     '外緣被切時，中心與照野往{s}側移，再確認脊椎仍在片內。','',
     ['{s}側外緣，被切掉了。','從脊椎看到肋骨外緣。','照野往{s}側移，外緣就進來。'],
     'axilla spine+axilla axilla',{field:true,move:'side',fault:'照野偏向{o}側 → 往{s}側移',pass:'脊椎到外緣都在照野內',mode:'criteria'}],
    ['上下範圍','上下兩端都拍到了嗎？',
     '看上肋時要含第 1 肋，看下肋時要含第 12 肋。',
     '上端被切，照野往頭側移。下端被切，照野往足側移。','中心高度依院規。',
     ['上下兩端，都要留在片內。',['上端被切，照野偏低。','照野往頭側移。'],['下端被切，照野偏高。','照野往足側移。']],
     'upper+low upper low',{field:true,moves:['low','high'],corrections:['上下範圍','照野偏低 → 往頭側移','照野偏高 → 往足側移'],pass:'上下兩端都在照野內',mode:'criteria'}],
    ['胸骨位置','怎麼用胸骨看旋轉？',
     '找胸骨體下段。它要落在脊椎與{s}側肋骨外緣之間，大約在中間。',
     '先找脊椎，再找{s}側肋骨外緣，最後比較胸骨離哪一邊近。','約 45° 與胸骨在中間來自不同來源。用這副骨模試算，兩者有落差，所以骨模的胸骨會偏向外緣。',
     ['先找胸骨體的下段。','再找脊椎和肋骨外緣。','胸骨大約在兩者中間。'],
     'sternum spine+axilla sternum',{gauge:true}],
    ['轉得不夠','胸骨太靠近脊椎，怎麼修？',
     '胸骨靠近脊椎，代表旋轉不足。腋側肋骨可能還和其他構造重疊。',
     '{o}前胸留在板子上，{s}側再往後離開偵測板。','{filmTurn}',
     ['胸骨靠近脊椎，轉得不夠。','腋側肋骨可能還疊著。','{s}側再往後，離開偵測板。'],
     'sternum axilla spine+sternum',{gauge:true,move:'under',fault:'胸骨靠近脊椎 → {s}側再往後轉',pass:'胸骨離開脊椎',mode:'criteria'}],
    ['轉得太多','胸骨太靠近肋骨外緣，怎麼修？',
     '胸骨靠近{s}側肋骨外緣，代表旋轉過度。',
     '先看現場身體的角度，再讓{s}側往偵測板轉回來。','',
     ['胸骨靠近外緣，轉得太多。','先看現場的身體角度。','{s}側往偵測板，轉回來一點。'],
     'sternum axilla sternum+axilla',{gauge:true,move:'over',fault:'胸骨靠近外緣 → {s}側往板子轉回',pass:'胸骨離開外緣',mode:'criteria'}],
    ['腋側肋骨','{s}側腋側肋骨有展開嗎？',
     '沿{s}側肋骨追到外側彎曲處，這一段要避開重疊。',
     '仍然重疊時，回到前兩章，先分清楚轉太少或轉太多。','',
     ['沿著{s}側肋骨，往外看。','找到外側彎過去的地方。','這一段，不要疊在一起。'],
     'back axilla axilla',{ribs:[3,9],tags:['rib','spine']}],
    ['上肋與吸氣','看上肋時，吸氣夠嗎？',
     '橫膈上方至少看得到 8 根腋側肋骨。',
     '請病人吸氣後停住，再曝光。根數不夠時，重新練習吸氣口令。','根數只有 Camosun 一個來源。口令依院規。',
     ['橫膈太高，上肋會被蓋住。','橫膈上面，至少要有八根。','吸氣後停住，再曝光。'],
     'dome upper+axilla dome',{ribs:[1,8],breath:'in',move:'inspire',fault:'吸氣不足 → 吸氣後停住',pass:'橫膈下降，上肋露出',mode:'criteria'}],
    ['下肋與吐氣','看下肋時，吐氣夠嗎？',
     '第 9 到 12 腋側肋骨要在橫膈下方。',
     '請病人吐氣後停住，再曝光。','根數只有 Camosun 一個來源。口令依院規。',
     ['橫膈太低，下肋露不完整。','第九到十二肋，要在橫膈下。','吐氣後停住，再曝光。'],
     'dome low dome+low',{ribs:[9,12],breath:'out',move:'expire',fault:'吐氣不足 → 吐氣後停住',pass:'橫膈上升，下肋露出',mode:'criteria'}],
    ['移動模糊','肋骨邊緣銳利嗎？',
     '比較肋骨邊緣和橫膈邊緣。兩處都模糊，先想到呼吸或身體移動。',
     '先穩住身體，再重講閉氣口令。曝光是否足夠要查原始曝光指標。','本圖是縮小的公開影像，不能用來判定原片清晰度。',
     ['先看肋骨邊緣，有沒有雙影。','再看橫膈的邊緣。','兩處都模糊，先想到移動。'],
     'axilla dome axilla+dome',{tags:['rib']}],
    ['與 {Q} 對照','兩張斜位怎麼分？',
     '{P} 展開{s}側肋骨，{Q} 展開{o}側肋骨。',
     '先核對側標，再看脊椎偏向哪一邊。脊椎會離開展開的那一側。','兩張是否為同一人，待來源頁確認。',
     ['先核對兩張片的側標。','{P} 展開{s}側肋骨。','換看 {Q}，展開{o}側。'],
     'tag axilla spine',{move:'pair',tags:['rib','spine']}]
  ];
  // [label, x, y, label x, label y, rx, ry] on the supplied 577 × 630 and 595 × 630 PNGs.
  const points=[{
    tag:['左側標',498,81,470,150,18,20],spine:['脊椎',241,240,160,300,24,110],axilla:['左側肋骨外緣',478,250,440,350,24,75],
    near:['右側貼板',62,300,110,390,20,70],sternum:['胸骨區待核',318,290,390,400,42,80],back:['後段肋骨',325,166,400,90,42,16],
    upper:['上段肋骨',432,104,360,40,44,30],low:['下段肋骨',470,520,380,580,24,48],dome:['左側橫膈',414,424,330,520,62,16]
  },{
    tag:['右側標',82,96,90,165,20,20],spine:['脊椎',376,250,455,330,30,110],axilla:['右側肋骨外緣',88,270,160,370,22,75],
    near:['左側貼板',494,300,480,400,22,70],sternum:['胸骨區待核',205,270,250,390,42,80],back:['後段肋骨',310,190,240,110,40,16],
    upper:['上段肋骨',135,175,215,60,40,30],low:['下段肋骨',102,475,190,560,22,48],dome:['右側橫膈',166,394,250,480,62,16]
  }];
  const ids=['ribs_rao','ribs_lao'],size=[[577,630],[595,630]],src=j=>'assets/'+ids[j]+'_film.png';
  const views=['RAO','LAO'],sides=['左','右'],titles=['肋骨右前斜位','肋骨左前斜位'];
  const keys=['camosun','dartmouth','r101','future','film','license','model'];
  for(const j of [0,1]){
    const id=ids[j],P=views[j],Q=views[1-j],s=sides[j],o=sides[1-j];
    const say=v=>typeof v==='string'?v.replace('{filmTurn}',j?'':'本片的旋轉比 LAO 片淺，可能轉得不夠，由放射師判斷。')
      .replaceAll('{s}',s).replaceAll('{o}',o).replaceAll('{P}',P).replaceAll('{Q}',Q):Array.isArray(v)?v.map(say):v;
    const topics=rows.map((row,i)=>{
      const [name,question,check,action,extra,lines]=row.slice(0,6).map(say),opt=row[7];
      return {view:'front',mode:'inspect',...opt,...(opt.fault?{fault:say(opt.fault)}:{}),
        id:id+'_'+String(i+1).padStart(2,'0'),name,en:'Ribs '+P,question,check,action,lines,oblique:P,
        note:extra+'示意，未校正。待放射師審訂。',marks:row[6].split(' ').map(k=>k.split('+').map(n=>points[j][n])),
        layer:50,group:['setup','turn','review'][Math.floor(i/4)],motionSec:1.2,motionView:'立位胸廓骨模 · 未配準',
        from:'觀察',to:'核對',label:'觀察順序',key:name,left:'立位胸廓骨模 · 未配準',
        draftSeconds:Math.ceil(lines.flat().join('').length/4)+2,refs:keys};
    });
    App.registerExam(id,{id,title:titles[j],en:'Ribs '+P,model:'ribs',captionDraft:!window.XraySubtitles?.[id],position:'立位示範',
      overview:o+'前胸靠近偵測板，展開'+s+'側肋骨。先看範圍，再用胸骨位置判斷旋轉。',
      filmTitle:titles[j]+' · 看'+s+'側肋骨',filmSrc:src(j),filmWidth:size[j][0],filmHeight:size[j][1],
      filmAlt:'肋骨斜位片，保留 '+(j?'R':'L')+' 側標，'+s+'側肋骨展開，脊椎偏向病人'+o+'側。',
      rawNote:'Case courtesy of Dalia Ibrahim, Radiopaedia.org, rID: 210356 · CC BY-NC-SA 3.0',
      refFilm:'Case courtesy of Dalia Ibrahim, Radiopaedia.org，rID 210356，病例 Normal ribs series。兩張片由使用者於 2026-12-23 提供，頁面上的投照標題待核對。限非商業教學。原圖未改，另疊導讀引線。',
      refModel:'BodyParts3D © DBCLS · CC BY 4.0。C7 至 L1、十二對肋骨、胸骨、肋軟骨與橫膈。沒有肩胛骨與上臂，與原片未配準。',
      reviewNote:'示意，未校正。待放射師審訂。',references,sourceLinks:keys,allRefKeys:keys,layers:['骨色','分色','聚焦'],
      viewLabels:{front:'投照方向',back:'背側看',angle:'斜看射束',side:'側面看',high:'頭端看'},
      comparison:{src:src(1-j),width:size[1-j][0],height:size[1-j][1],current:P,other:Q,button:'對照 '+Q,
        title:'肋骨 RAO 與 LAO',note:'保留各片原方向與側標。是否為同一人待確認，不直接量距離。'},
      groups:[{id:'setup',label:'方向與照野'},{id:'turn',label:'旋轉與地標'},{id:'review',label:'呼吸與對照'}],topics,
      drawProjection:App.drawJointProjection
    });
  }
})(window.XrayApp);
