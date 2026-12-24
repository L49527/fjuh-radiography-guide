// Same adult left elbow. Each point and crop uses its own source JPEG coordinates.
(function (App) {
  const commons='https://commons.wikimedia.org/wiki/File:X-ray_of_normal_elbow_by_';
  const clark='https://uniniger.edu.ng/wp-content/uploads/2025/07/Clarks-positioning-in-radiography.pdf#page=';
  const references={
    ap:["Clark’s Positioning in Radiography · 12 版 p.62",clark+'77'],
    lat:["Clark’s Positioning in Radiography · 12 版 p.61",clark+'76'],
    criteria:['AuntMinnie · 肘關節擺位與影像評估','https://www.auntminnie.com/clinical-news/digital-x-ray/article/15563584/the-bends-and-flexures-of-forearm-and-elbow-xray-positioning'],
    camosun:['Camosun College · 影像評估指引 v5 · PDF 第 28–29 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=28'],
    trauma:['OAMRS · 創傷肘部 p.23','https://www.gov.nu.ca/sites/default/files/documents/2023-12/BRT%20Positioning%20Manual.pdf#page=23'],
    pads:['Radiologic Technology · 脂肪墊','https://www.isu.edu/media/libraries/radiographic-science/pdf/fatpad.pdf'],
    axis:['Radiology.expert · X-Elbow','https://www.radiology.expert/en/modules/xelbow/elbow-pathology/'],
    side:['SoR · 側別標記','https://www.sor.org/learning-advice/professional-body-guidance-and-publications/documents-and-publications/policy-guidance-document-library/use-of-anatomical-side-markers'],
    apFilm:['左肘 AP · Mikael Häggström, M.D.',commons+'anteroposterior_projection.jpg'],
    latFilm:['左肘側位 · Mikael Häggström, M.D.',commons+'lateral_projection.jpg'],
    cc0:['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
    anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const films=[
    {title:'左肘 AP',width:849,height:1138,ref:'apFilm',src:window.XRAY_DATA?.elbowApFilmDataUrl || 'assets/elbow_ap_film.jpg',alt:'成人左肘前後位，橈骨在畫面右側，右下保留原片字樣。'},
    {title:'左肘側位',width:1086,height:1103,ref:'latFilm',src:window.XRAY_DATA?.elbowLateralFilmDataUrl || 'assets/elbow_lateral_film.jpg',alt:'成人左肘屈曲側位，前臂向左，鷹嘴在右下，無清楚側標。'},
  ];
  function drawProjection({t,u,W,H,ink,stroke,circle,rect,drawLabel,mint,amber,navy}) {
    const step=u<.25?0:u<.75?1:2;
    if(t.demo==='coverage'){
      const [l,top,r,b]=t.crop.map(v=>v*(1-u)+9);
      ink.fillStyle='#03101de0';
      ink.fillRect(0,0,W,top);ink.fillRect(0,H-b,W,b);
      ink.fillRect(0,top,l,H-top-b);ink.fillRect(W-r,top,r,H-top-b);
      rect(l,top,W-r-l,H-b-top,u===1?mint:amber,5,[16,9]);
      return;
    }
    for(const [name,x,y,tx,ty,rx,ry] of t.marks[step]){
      const color=step===1?amber:mint;
      if(!name){stroke('M'+x+' '+y+'L'+tx+' '+ty,color,5,[16,10]);continue;}
      if(rx){
        const path=new Path2D();
        path.ellipse(x,y,rx,ry,0,0,2*Math.PI);
        stroke(path,color,5,[15,9]);
        const a=Math.atan2((ty-y)/ry,(tx-x)/rx);
        stroke('M'+(x+rx*Math.cos(a))+' '+(y+ry*Math.sin(a))+'L'+tx+' '+ty,color,4);
      }else{
        stroke('M'+x+' '+y+'L'+tx+' '+ty,color,4);
        circle(x,y,8,navy,3,color);
      }
      drawLabel(tx,ty,name,color,navy,W<650?26:W>900?42:36);
    }
  }
  App.drawJointProjection = drawProjection;
  App.registerElbow=function(id,topics){
    const ap=id==='elbow_ap', item=App.getItem(id),film=films[+!ap],pair=films[+ap];
    const keys=[ap?'ap':'lat','criteria','camosun','side','trauma',...ap?[]:['pads','axis']];
    const sourceLinks=[film.ref,pair.ref,'cc0','anatomy'];
    App.registerExam(id,{
      id,title:item.title,en:item.en,model:'left-elbow',position:'成人左肘',
      overview:ap?'一般伸肘前後位。由上髁與近端橈尺骨觀察旋轉，再追蹤肱橈、肱尺關節。不能伸直時另依創傷流程。':'一般外內側位。由上髁重疊、鷹嘴側影及關節弧線檢視方向，再核對軟組織。創傷時避免強迫屈肘。',
      filmTitle:film.title,filmWidth:film.width,filmHeight:film.height,filmSrc:film.src,filmAlt:film.alt,
      comparison:{...pair,other:pair.title,current:film.title,button:ap?'同例側位':'同例 AP',title:'同一人左肘 · 前後位與側位',note:'對照橈骨頭、肱骨遠端和鷹嘴。兩張原片保留原方向，比例未校正，請勿直接換算距離。'},
      rawNote:'Mikael Häggström, M.D. · CC0 · 原始 JPEG',
      refFilm:'2017 年 Mikael Häggström, M.D. 公開的同例左肘，保留兩張全幅 JPEG。側位無清楚側標，左側依作者說明。不可由截圖判定實際射束或曝光條件。',
      refModel:'左肱骨、橈骨和尺骨保留原始伸肘姿勢。側位原片為屈肘。只有修正章節會讓骨模彎曲或轉動，肘軸由骨面擬合，角度放大示意。骨模與原片來源不同，未配準。箭頭只提示射線方向。',
      reviewNote:'左肘示意，未校正。'+(ap?'第 03、08 章':'第 05、06 章')+'經放射師審訂（2026-12-23），其餘待審訂。',references,sourceLinks,allRefKeys:[...keys,...sourceLinks],
      layers:['骨色','分色','聚焦'],viewLabels:{front:'正面',back:'背面',angle:'外側斜看',frontOblique:'內側斜看',side:'內側看',high:'斜上方'},
      extraViews:{outside:'外側看',frontOblique:'內側斜看'},
      groups:[{id:'position',label:'方向、定位與照野'},{id:'alignment',label:'骨性地標與關節'},{id:'review',label:'細節與同例對照'}],
      topics:topics.map((t,i)=>({
        group:i<4?'position':i<8?'alignment':'review',mode:t.badLabel?'criteria':'inspect',layer:75,
        label:t.roi?'觀察順序':'示意進度',from:t.roi?.[0][3]||t.marks?.[0][0][0]||'起始',to:t.roi?.at(-1)[3]||t.marks?.[2][0][0]||'複習',
        ...t,view:ap?'front':'outside',refs:[keys[0],'criteria',...(t.refs||[]),film.ref,...t.pairRoi?[pair.ref]:[]],
      })),drawProjection,
    });
  };
})(window.XrayApp);
