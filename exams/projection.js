// Shared wiring for the four Radiopaedia case studies. Clinical observations,
// image coordinates and the choice of model stay in the individual exam files.
(function (App) {
  const cc = ['CC BY-NC-SA 3.0', 'https://creativecommons.org/licenses/by-nc-sa/3.0/'];
  const side = ['SoR · Anatomical side markers', 'https://www.sor.org/learning-advice/professional-body-guidance-and-publications/documents-and-publications/policy-guidance-document-library/use-of-anatomical-side-markers'];
  const anatomy = ['BodyParts3D · DBCLS · CC BY 4.0', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'];
  const guide = ['Radiopaedia · 圖片使用說明', 'https://radiopaedia.org/articles/using-and-attributing-images-from-radiopaedia'];
  const supineViews = { back: '床板下方', angle: '床邊斜看', side: '床邊側面', high: '床尾斜看', front: '正上方' };

  // Measurements here are in an 800-unit drawing space, never patient mm.
  // The film, the canvas and each lens use the same uncropped image rectangle.
  function render(ctx, draw, scale) {
    const { ink, rect, drawLabel, stroke, circle, mint, white, navy, amber, red, u, atEnd } = ctx;
    const w = ctx.W / scale, h = ctx.H / scale;
    const f = 1 - u;
    const color = atEnd ? mint : amber;
    const line = (x1, y1, x2, y2, c = mint, dash = [9, 6], weight = 2.8) =>
      stroke('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, c, weight, dash);
    const label = (x, y, text, fg = white, size = 21) => drawLabel(x, y, text, fg, navy, size);
    function marker(x, y, width, height) {
      const margin = Math.min(4 + 14 * f, x-3, y-3, w-x-width-3, h-y-height-3);
      rect(x - margin, y - margin, width + margin * 2, height + margin * 2, mint, 3);
    }
    function target(x, y, dx, dy) {
      circle(x, y, 32, mint, 3);
      const a = x + dx * f, b = y + dy * f;
      line(a - 20, b, a + 20, b, color, [], 4);
      line(a, b - 20, a, b + 20, color, [], 4);
    }
    // Correction chapters. +1 is the first fault, -1 the second, 0 the standard.
    const m0 = ctx.motion ?? 0;
    const fault = (u < .25 ? 0 : u < .75 ? 1 : -1) * (1 - m0*m0*(3 - 2*m0));
    const good = Math.abs(fault) < .02;
    function verdict(x, y, names) {
      const text = names[good ? 0 : fault > 0 ? 1 : 2] + '示意';
      label(x, y, text, good ? mint : amber);
      return { kind: good ? 'pass' : 'bad', label: text };
    }
    // Spine to each side. a is the patient's right (left of the film), b the left.
    function rotated(x, top, bottom, a, b, y, shift) {
      const spine = x + shift * fault;
      line(x, top, x, bottom, white);
      line(spine, top, spine, bottom, good ? mint : amber, [], 3);
      line(a, y, spine, y, fault > .02 ? amber : mint, []);
      line(b, y, spine, y, fault < -.02 ? amber : mint, []);
      for (const end of [a, b]) circle(end, y, 10, mint, 3);
    }
    // A clipped view is a reversible mask. It must never extend the original film.
    function frame(left, top, right, bottom) {
      ink.fillStyle = '#03131ff0';
      ink.fillRect(0, 0, w, top);
      ink.fillRect(0, bottom, w, h - bottom);
      ink.fillRect(0, top, left, bottom - top);
      ink.fillRect(right, top, w - right, bottom - top);
      rect(left, top, right - left, bottom - top, color, 3.2, [11, 6]);
    }
    function excursion(path, rise, fraction = f) {
      stroke(path, mint, 3.4);
      ink.save();
      ink.translate(0, -rise * fraction);
      stroke(path, amber, 3.2, [12, 8]);
      ink.restore();
    }
    ink.save();
    ink.scale(scale, scale);
    try {
      return draw({ ...ctx, f, w, h, color, line, label, marker, target, rotated, verdict, fault, good, frame, excursion, red });
    } finally { ink.restore(); }
  }

  App.registerProjection = function (config) {
    const { id, film, article, draw, groups, topics, comparison, refModel } = config;
    const item = App.getItem(id);
    const abdomen = item.group === 'abdomen';
    const scale = Math.max(film.width, film.height) / 800;
    const references = {
      rp: [article[0], article[1]], side,
      film: ['Case courtesy of ' + film.author + ', Radiopaedia.org · rID ' + film.rid, 'https://radiopaedia.org/cases/' + film.rid],
      cc, guide, ...(abdomen ? { anatomy } : {}), ...config.references,
    };
    const bundled = window.XRAY_DATA?.[film.key];
    const src = 'assets/' + id + '_film.' + (film.type || 'jpg');
    const base = {
      id, title: item.title, en: item.en, model: config.model, position: config.position,
      filmTitle: config.filmTitle, filmSrc: bundled || src, filmWidth: film.width, filmHeight: film.height,
      filmAlt: film.alt, comparison, viewLabels: config.supine ? supineViews : null,
      extraViews: config.supine ? {} : { frontOblique: '斜前方' },
      layers: config.layers, reviewNote: (config.reviewed ? config.reviewed + '經放射師審訂（2026-12-23），其餘解剖與投影' : '解剖與投影') + '待審訂。',
      rawNote: 'Radiopaedia · ' + film.author + ' · rID ' + film.rid + ' · 等比縮圖',
      refFilm: film.note + ' 原圖等比縮至長邊 1200 像素，保留全幅與原方向。教學標記及模糊效果獨立顯示。影像與其改作依 CC BY-NC-SA 3.0 限非商業使用。',
      refModel, sourceLinks: ['film', 'cc', 'guide'], references,
      groups: ['position', 'coverage', 'review'].map((key, i) => ({ id: key, label: groups[i] })),
      topics: topics.map(t => ({
        mode: t.badLabel ? 'criteria' : 'inspect',
        refs: ['rp', 'film'], ...t,
        roi: t.roi?.map(([x,y,size,label]) => [x * scale, y * scale, size * scale, label]),
      })),
      drawProjection: ctx => render(ctx, draw, scale),
    };
    App.registerExam(id, App.reviewTorso(base));
  };
})(window.XrayApp);
