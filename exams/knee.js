// Same subject, two original CC0 JPEGs. All coordinates are original image pixels.
// The paired lens uses an independently selected square on each projection.
(function (App) {
  const commons = 'https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_knee_by_';
  const references = {
    ap: ['CE4RT · Knee AP，定位與影像評估', 'https://ce4rt.com/positioning/radiographic-positioning-of-the-knee-in-ap-views/'],
    lat: ['CE4RT · Knee Lateral，側臥與水平射束', 'https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-knee-lateral-views/'],
    protocol: ['Dartmouth Health · Knee，第 20 頁', 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=21'],
    fibularOverlap: ["Clark’s Positioning in Radiography · 第 4 章圖 4.30，近端脛腓關節與旋轉", 'https://studylib.net/doc/27805795/clarks-positioning-in-radiography-13e'],
    correction: ['Knee lateral · 內收肌結節、旋轉與射束修正', 'https://pacs.de/term/knee-lateral-view'],
    oblique: ['Knee oblique · 旋轉與脛腓骨重疊', 'https://pacs.de/term/knee-oblique-view'],
    trauma: ['Royal College of Radiologists · 創傷膝部水平射束側位', 'https://www.rcr.ac.uk/career-development/audit-quality-improvement/auditlive-radiology-templates/adequacy-of-lateral-knee-radiographs-performed-for-trauma/'],
    review: ['Skeletal Radiology · Guide to lower extremity radiologic measurements, part 2', 'https://doi.org/10.1007/s00256-026-05187-2'],
    alignment: ['Orthop J Sports Med · 股骨髁前後與上下錯位的研究', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10280522/'],
    side: ['SoR · 解剖側別標記', 'https://www.sor.org/learning-advice/professional-body-guidance-and-publications/documents-and-publications/policy-guidance-document-library/use-of-anatomical-side-markers'],
    apFilm: ['右膝 AP · Mikael Häggström, M.D.', commons + 'anteroposterior_projection.jpg'],
    latFilm: ['右膝側位 · Mikael Häggström, M.D.', commons + 'lateral_projection.jpg'],
    cc0: ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    anatomy: ['BodyParts3D · DBCLS · CC BY 4.0', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const films = {
    knee_ap: { key: 'kneeApFilmDataUrl', width: 1067, height: 1913, title: '右膝 AP', ref: 'apFilm',
      alt: '右膝前後位原片，畫面左側有 Dx 字樣及腓骨，髕骨投影與股骨遠端重疊。' },
    knee_lateral: { key: 'kneeLateralFilmDataUrl', width: 1133, height: 1939, title: '右膝側位', ref: 'latFilm',
      alt: '屈膝的右膝側位原片，髕骨位於畫面左方，股骨髁後緣可見兩條相近的弧線，左下有 Dx 字樣。' },
  };
  const filmSrc = id => window.XRAY_DATA?.[films[id].key] || 'assets/' + id + '_film.jpg';

  function drawTools(ctx) {
    const { ink, u, W, H, stroke, rect, drawLabel, circle, mint, amber, navy, white } = ctx;
    const step = u < .25 ? 0 : u < .75 ? 1 : 2;
    const line = (x, y, x2, y2, color = mint, dash = [], width = 7) =>
      stroke('M' + x + ' ' + y + 'L' + x2 + ' ' + y2, color, width, dash);
    const tag = (x, y, name, color = white) => drawLabel(x, y, name, color, navy, 49);
    const ring = (x, y, a, b, color = mint) => {
      const p = new Path2D();
      p.ellipse(x, y, a, b, 0, 0, 2 * Math.PI);
      stroke(p, color, 7, [19, 12]);
    };
    const point = (x, y, tx, ty, name, color = mint) => {
      line(x,y,tx,ty,color,[],5);
      circle(x, y, 12, navy, 5, color);
      tag(tx,ty,name,color);
    };
    const cross = (x,y) => {
      circle(x,y,77,mint,6);
      line(x-46,y,x+46,y,amber);
      line(x,y-46,x,y+46,amber);
    };
    const frame = (l, top, r, bottom) => {
      ink.fillStyle = '#03101de0';
      ink.fillRect(0,0,W,top);
      ink.fillRect(0,bottom,W,H-bottom);
      ink.fillRect(0,top,l,bottom-top);
      ink.fillRect(r,top,W-r,bottom-top);
      rect(l,top,r-l,bottom-top,u === 1 ? mint : amber,7,[24,14]);
    };
    return { ...ctx, line, tag, point, ring, cross, frame, step };
  }

  App.registerKnee = function ({ id, topics, draw }) {
    const ap = id === 'knee_ap';
    const item = App.getItem(id);
    const film = films[id];
    const pairId = ap ? 'knee_lateral' : 'knee_ap';
    const pair = films[pairId];
    App.registerExam(id, {
      id, title: item.title, en: item.en, model: 'right-knee', position: '成人右膝',
      overview: ap
        ? '一般前後位。先核對側別與照野，再從骨性地標評估旋轉和關節間隙。原片未註明是否負重。'
        : '一般非創傷側位。先分辨前後，再分別觀察股骨髁後緣與下緣。創傷或活動受限時需另行評估。',
      filmTitle: film.title, filmSrc: filmSrc(id), filmWidth: film.width, filmHeight: film.height, filmAlt: film.alt,
      comparison: {
        src: filmSrc(pairId), width: pair.width, height: pair.height, other: pair.title, current: film.title,
        button: ap ? '同例側位' : '同例 AP', title: '同一人右膝 · 前後位與側位',
        note: '先找髕骨，再對照股骨髁和腓骨頭。兩張原片方向不變，顯示比例未校正。兩個投照方向的重疊不同，不能在此量測距離或推算屈膝角度。',
      },
      rawNote: 'Mikael Häggström, M.D. · CC0 · 原始 JPEG',
      refFilm: 'Mikael Häggström, M.D. 於 2018 年公開的同一人右膝兩張原片，保留全幅、方向與 Dx 字樣，依 CC0 1.0 使用。作者註明側位的髕股關節上緣有極小骨贅。供練習影像評估，未作診斷或標準片認證。',
      refModel: '使用右股骨、髕骨、脛骨及腓骨的原始伸膝骨模。模型和影像來自不同來源，未配準。箭頭只表示射線方向，模型沒有重現病例的屈膝角度或放射師操作。',
      reviewNote: '右膝解剖與示意。'+(ap?'第 07、08 章':'第 05、06 章')+'經放射師審訂（2026-12-23），其餘待審訂。',
      references, sourceLinks: [film.ref, pair.ref, 'cc0', 'anatomy'],
      allRefKeys: [ap ? 'ap' : 'lat', 'protocol', ...(ap ? ['oblique'] : ['correction', 'fibularOverlap', 'trauma', 'review', 'alignment']), 'apFilm', 'latFilm', 'cc0', 'anatomy'],
      layers: ['骨色', '分色', '聚焦'],
      viewLabels: {front:'正面', back:'背面', angle:'外側斜看', side:'內側看', high:'斜上方'},
      extraViews: {outside:'外側看', frontOblique:'內側斜看'},
      groups: [{ id:'position',label:'方向、定位與照野' }, { id:'alignment',label:'骨性地標與關節' }, { id:'review',label:'細節與同例對照' }],
      topics: topics.map((t, i) => ({
        mode: t.badLabel ? 'criteria' : 'inspect',
        group: i < 4 ? 'position' : i < 8 ? 'alignment' : 'review',
        layer: 70, view: ap ? 'front' : 'side',
        label: t.roi ? '觀察順序' : '示意進度',
        from: t.roi?.[0][3], to: t.roi?.at(-1)[3],
        ...t, view: !ap && t.corrections ? t.view || 'side' : ap ? 'front' : 'side', refs: [...new Set([...(t.refs || [ap ? 'ap' : 'lat']), film.ref, ...(t.pairRoi ? [pair.ref] : [])])],
      })),
      drawProjection: ctx => {
        const tools = drawTools(ctx);
        draw(tools);
        const {t,step,W,H,drawLabel,mint,amber,navy} = tools;
        if (t.corrections) {
          const y = t.id === 'kap_fibula' ? 225 : H-282;
          drawLabel(W/2,y,t.corrections[1],step===1 ? amber : mint,navy,69);
          drawLabel(W/2,y+130,t.corrections[2],step===2 ? amber : mint,navy,69);
        }
      },
    });
  };
})(window.XrayApp);
