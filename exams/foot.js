// Right foot matched series. All annotations use normalized original-image coordinates.
(function (App) {
  const commons = 'https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_';
  const references = {
    ap: ['右足 AP 原片 · Mikael Häggström', commons + 'dorsoplantar_projection.jpg'],
    oblique: ['右足斜位原片 · Mikael Häggström', commons + 'oblique_projection.jpg'],
    positioning: ['BOFAS Hyperbook · Foot radiographic views', 'https://www.bofas.org.uk/hyperbook/radiology/1-radiographic-views'],
    evaluation: ['Emergency Medicine Saskatoon Journal · Approach to Foot Radiographs', 'https://emsj.ca/wp-content/uploads/2023/08/EMSJ-SBelraouet-An-Approach-to-Foot-Radiographs.pdf#page=1'],
    cc0: ['原片 · CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    anatomy: ['BodyParts3D · DBCLS · CC BY 4.0', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const films = {
    ap: {width:1061,height:2431,title:'右足 AP',alt:'右足足背至足底原片，拇趾在畫面左上，右上有 Dx。'},
    oblique: {width:1077,height:2029,title:'右足斜位',alt:'右足斜位原片，右上有 Dx，外側第五蹠骨基底的輪廓可見。'},
  };
  const commonRegions = {
    ap: [[.30,.53,.49,'第一蹠骨基底'],[.72,.60,.51,'第五蹠骨基底'],[.54,.65,.68,'跗蹠關節區']],
    oblique: [[.25,.66,.46,'第一蹠骨基底'],[.77,.79,.43,'第五蹠骨基底'],[.54,.77,.68,'跗蹠關節區']],
  };
  const filmSrc = projection => 'assets/foot_' + projection + '_film.jpg';
  const pixels = (projection, [x,y,w,label]) => [
    Math.round(x * films[projection].width), Math.round(y * films[projection].height),
    Math.round(w * films[projection].width), label,
  ];

  App.registerFoot = function (projection, chapters, boxes, details) {
    const ap = projection === 'ap';
    const other = ap ? 'oblique' : 'ap';
    const view = ap ? 'front' : 'angle';
    const film = films[projection], pair = films[other];
    const id = 'foot_' + projection;
    const item = App.getItem(id);
    const topics = chapters.map(([key,name,en,question,action,check,marks,options = {}],i) => {
      const {focus = ['all','all','all'],roi,...settings} = options;
      return {
        id:id + '_' + key, name, en, question, action, check, marks, focus, view, layer:70,
        keywords:[name,en,...marks], mode:settings.badLabel ? 'criteria' : 'inspect',
        group:i < 4 ? 'position' : i < 8 ? 'alignment' : 'review',
        refs:['positioning','evaluation',projection], label:'觀察順序', from:'開始觀察', to:'完成觀察',
        left:roi ? '原片局部 · 依序查看' : '右足解剖骨模 · 與原片分開觀察',
        note:'教學示意，待院內放射師審訂。',
        key:'青框標示原片觀察區',
        ...(roi ? {roi:roi.map(region => pixels(projection,details[region]))} : {}),
        ...settings,
      };
    });
    topics.push({
      id:id + '_pair', name:'同例 AP 與斜位對照', en:'Matched AP and oblique comparison',
      group:'review', mode:'inspect', layer:70, view,
      keywords:['同例','配對','正斜位'], label:'對照順序', from:'第一蹠骨基底', to:'跗蹠關節區',
      question:'同一隻右足換個投照方向，哪些輪廓變得容易分辨？',
      action:'依序對照第一、第五蹠骨基底及跗蹠關節區，再開啟同例全片比較。',
      check:'用同一骨性地標找對應區域，留意斜位外側中足的重疊變化。',
      note:'兩片獨立放大，原片未配準。',
      key:'青框標示本片位置', left:'同例另一投照方向的原片局部',
      roi:commonRegions[projection].map(area => pixels(projection,area)),
      pairRoi:commonRegions[other].map(area => pixels(other,area).slice(0,3)),
      refs:['ap','oblique','evaluation'],
    });
    App.registerExam(id,{
      id,title:item.title,en:item.en,model:'right-foot',position:'成人右足',
      overview:ap ? '從趾骨、蹠骨的排列追到跗蹠關節與中足。' : '從第五蹠骨基底追到骰骨與外側跗蹠關節。',
      filmTitle:film.title,filmWidth:film.width,filmHeight:film.height,filmSrc:filmSrc(projection),filmAlt:film.alt,
      comparison:{
        src:filmSrc(other),width:pair.width,height:pair.height,current:film.title,other:pair.title,
        button:ap ? '同例斜位' : '同例 AP',title:'同例右足 · AP 與斜位',
        order:ap ? ['current','other'] : ['other','current'],
        note:'先比蹠骨基底與跗蹠關節。保留兩張原片的方向和片幅，各片顯示倍率獨立。',
      },
      rawNote:'Mikael Häggström, M.D. · CC0 · 原始 JPEG',
      refFilm:'2017 年公開的同一人右足足背至足底及斜位原片，兩張保留 Dx。斜位來源未註明角度，兩片未註明負重，後足完整性受原片片幅限制。',
      refModel:'BodyParts3D 右足 26 骨。保留原始相對座標，與原片未配準。',
      reviewNote:'足部教學示意。第 04 章經放射師審訂（2026-12-23），其餘待審訂。',
      references, sourceLinks:['ap','oblique','cc0','anatomy'], allRefKeys:Object.keys(references),
      layers:['骨色','分色','聚焦'],
      viewLabels:{front:'足背',back:'足底',angle:'外側斜看',side:'內側看',high:'趾端斜看'},
      extraViews:{outside:'外側看',frontOblique:'內側斜看'},
      groups:[
        {id:'position',label:'方向、定位與照野'},
        {id:'alignment',label:'骨性地標與關節'},
        {id:'review',label:'細節與同例對照'},
      ],
      topics,
      drawProjection(ctx) {
        const {t,u,W,H,rect,mint} = ctx;
        const line = W * .008;
        if (t.demo === 'coverage') {
          const x = W * (.021 + .17 * (1-u)), y = H * (.018 + .19 * (1-u));
          rect(x,y,W-2*x,H-2*y,mint,line,[21,12]);
          return;
        }
        const marks = t.marks;
        if (!marks.length) return;
        const step = u < .25 ? 0 : u < .75 ? 1 : 2;
        const label = marks[Math.min(step,marks.length-1)];
        const [x,y,w,h] = boxes[label];
        App.drawFilmLandmark(ctx,label,x*W,y*H,w*W/2,h*H);
      },
    });
  };
})(window.XrayApp);
