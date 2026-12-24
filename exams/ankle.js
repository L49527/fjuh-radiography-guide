// Coordinates are normalized to each unmodified Commons JPEG.
(function (App) {
  const commons = 'https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_';
  const references = {
    apFilm: ['正面原片 · Mikael Häggström', commons + 'frontal.jpg'],
    mortiseFilm: ['Mortise 原片 · Mikael Häggström', commons + '15_degrees_internal_rotation.jpg'],
    latFilm: ['側位原片 · Mikael Häggström', commons + 'lateral.jpg'],
    cc0: ['原片 · CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    anatomy: ['BodyParts3D · DBCLS · CC BY 4.0', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
    positioning: ['NCBI Bookshelf · X-ray Radiographic Patient Positioning', 'https://www.ncbi.nlm.nih.gov/books/NBK565865/'],
    mortise: ['Radiopaedia · Ankle mortise view', 'https://pacs.de/term/ankle-mortise-view'],
    protocol: ['Dartmouth Health · Ankle，第 3 頁', 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=4'],
  };
  const films = {
    ankle_ap: {width:728, height:1631, title:'踝關節 AP', ref:'apFilm', alt:'踝關節正面原片，呈現遠端脛腓骨、內外踝與距骨。'},
    ankle_mortise: {width:775, height:1515, title:'踝關節 Mortise', ref:'mortiseFilm', alt:'踝關節內旋約 15 度的原片，呈現兩踝與距骨周圍的踝穴。'},
    ankle_lateral: {width:932, height:1678, title:'踝關節側位', ref:'latFilm', alt:'踝關節側位原片，前足向畫面左側，足跟在右側。'},
  };

  const filmPath = id => 'assets/' + id + '_film.jpg';
  const pixels = (film, [x, y, size, label]) => [
    Math.round(x * film.width), Math.round(y * film.height), Math.round(size * film.width), label,
  ];

  App.registerAnkle = function (id, chapters, landmarks, detail) {
    const lateral = id === 'ankle_lateral';
    const mortise = id === 'ankle_mortise';
    // The medial camera places anterior at screen left, as in the lateral JPEG.
    const view = lateral ? 'side' : mortise ? 'mortise' : 'ankleFilm';
    const projectionIds = Object.keys(films);
    const film = films[id];
    const otherId = id === 'ankle_ap' ? 'ankle_lateral' : 'ankle_ap';
    const extraId = projectionIds.find(key => key !== id && key !== otherId);
    const extra = films[extraId];
    const pair = films[otherId];
    const item = App.getItem(id);
    const pairedRegions = ['脛骨遠端', '脛距關節', '距骨'].map(name => detail[name]);
    const topics = chapters.map(([key, name, en, question, action, check, markers, settings = {}], index) => {
      const {roi, focus = ['all','all','all'], ...options} = settings;
      return {
        id: (lateral ? 'ankle_lat' : id) + '_' + key,
        name, en, question, action, check, markers, focus,
        keywords: [name, en, ...markers],
        group: index < 4 ? 'position' : index < 8 ? 'alignment' : 'review',
        mode: settings.badLabel ? 'criteria' : 'inspect',
        layer: 70, view,
        label: '觀察順序', from: '開始觀察', to: '完成觀察',
        refs: mortise ? ['positioning','mortise','protocol',film.ref] : ['positioning','protocol',film.ref],
        left: lateral ? '預設方向與原片相同 · 左為前方，右為足跟' : '右踝解剖骨模 · 與原片分開觀察',
        note: '教學示意，待院內放射師審訂。',
        key: '青框標示原片觀察區',
        ...(roi ? {roi:roi.map(name => pixels(film, detail[name])), left:'原片局部 · 依序查看骨緣與軟組織'} : {}),
        ...options,
      };
    });
    topics.push({
      id: id + '_pair', name:'同例三方向對照', en:'Same-case three-view comparison',
      group:'review', mode:'inspect', layer:70, view,
      keywords:['同例','正側位','配對','三方向','Mortise'], label:'對照順序', from:'脛骨遠端', to:'距骨',
      question:'同一個踝關節換個方向，骨影如何重疊？',
      action:'依序看脛骨遠端、脛距關節和距骨，再開啟「同例三方向」比較全片。',
      check:'比較 AP 的脛腓重疊、Mortise 的踝穴，以及側位的距骨輪廓。',
      note:'局部視窗各自放大，完整三張原片可在同例對照中查看。原片未配準。',
      key:'青框標示本片位置', left:'同例另一方向的原片局部',
      roi: pairedRegions.map(area => pixels(film, area)),
      pairRoi: (otherId === 'ankle_lateral' ? [[.40,.46,.47],[.42,.52,.50],[.44,.59,.55]] : [[.46,.59,.62],[.46,.67,.68],[.47,.75,.63]])
        .map(area => pixels(pair, area).slice(0,3)),
      refs:[film.ref,pair.ref,extra.ref,'protocol'],
    });
    App.registerExam(id, {
      id, title:item.title, en:item.en, model:'right-ankle', position:'一般踝關節',
      overview: mortise ? '以內旋投照觀察踝穴的內側、上方與外側間隙。'
        : lateral ? '依序觀察距骨穹隆、遠端脛腓骨的重疊和後足。'
        : '依序辨認兩踝、脛腓骨重疊和脛距關節。',
      filmTitle:film.title, filmSrc:filmPath(id), filmWidth:film.width, filmHeight:film.height, filmAlt:film.alt,
      comparison:{
        src:filmPath(otherId), width:pair.width, height:pair.height, current:film.title, other:pair.title,
        extra:{src:filmPath(extraId), width:extra.width, height:extra.height, label:extra.title},
        order:projectionIds.map(key => key === otherId ? 'other' : key === id ? 'current' : 'extra'),
        button:'同例三方向', title:'同一案例 · 踝關節三方向',
        note:'依序比較 AP 的脛腓重疊、Mortise 的踝穴與側位的距骨輪廓。保留原片方向，側別待確認，各片顯示倍率獨立。',
      },
      rawNote:'Mikael Häggström · CC0 · 原始 JPEG',
      refFilm:'2017 年公開的同例正面、內旋 15 度及側位原片。來源未註明側別。作者註明側位未直視踝關節間隙。',
      refModel:'BodyParts3D 右脛骨、腓骨、距骨及跟骨。使用原座標，與原片未配準。'
        + (lateral ? '' : '正面原片側別未確認。以右踝骨模的對側視角對齊畫面上的腓骨方向。'),
      reviewNote:'踝關節教學示意。'+(lateral?'第 04、06 章':mortise?'第 04、07 章':'第 04 章')+'經放射師審訂（2026-12-23），其餘待審訂。',
      references, sourceLinks:[films.ankle_ap.ref,films.ankle_mortise.ref,films.ankle_lateral.ref,'cc0','anatomy'],
      allRefKeys:Object.keys(references),
      layers:['骨色','分色','聚焦'],
      viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
      extraViews:{outside:'外側看',frontOblique:'內側斜看',...(lateral ? {} : mortise ? {mortise:'Mortise 原片方向'} : {ankleFilm:'AP 原片方向'})},
      groups:[
        {id:'position', label:'方向、定位與照野'},
        {id:'alignment', label:'骨性地標與關節'},
        {id:'review', label:'細節與同例對照'},
      ],
      topics,
      drawProjection(ctx) {
        const {t,u,W,H,rect,mint} = ctx;
        const width = W * .009;
        if (t.demo === 'coverage') {
          const x = W * (.025 + .18 * (1-u));
          const y = H * (.025 + .24 * (1-u));
          rect(x,y,W-2*x,H-2*y,mint,width,[20,12]);
          return;
        }
        const marks = t.markers;
        if (!marks.length) return;
        const step = u < .25 ? 0 : u < .75 ? 1 : 2;
        const label = marks[Math.min(step,marks.length-1)];
        const [x,y,w,h] = landmarks[label];
        App.drawFilmLandmark(ctx,label,x*W,y*H,w*W/2,h*H);
      },
    });
  };
})(window.XrayApp);
