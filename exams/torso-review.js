// Original-film landmarks. The model is shown in the display orientation of the film,
// except where the receptor would hide the patient. Those courses are seen from the tube:
// PA from behind, with left and right named; left lateral from the patient's right, with
// front and back opposite to the film.
// Each exception identifies a correction being taught.
(function (App) {
  const review = {
    chest_pa: {
      view:'back', viewLabels:{back:'PA（背面）'},
      corrections:{apices:['side','從側面看下巴'],rotation:['high','從上方看旋轉'],tilt:['side','身體傾斜修正']},
      marks:{
        id:['原片邊角註記',565,26,20,13],
        apices:['肺尖',348,67,28,20],
        field:['肋膈角',519,560,20,19],
        rotation:[['鎖骨內端',342,99,13,10],['右鎖骨內端',246,99,13,10],['左鎖骨內端',342,99,13,10]],
        tilt:['鎖骨內端',251,104,17,12],
        shoulder:['肩胛與肺野交界區',453,189,27,36],
        breath:['膈面',158,458,31,16],
        artifact:['外物示意位置',298,246,13,13],
      },
    },
    chest_lateral: {
      view:'side', views:{lat_side:'frontOblique',lat_center:'frontOblique'}, // these two show the beam
      corrections:{lat_rotation:['high','側位旋轉修正']},
      marks:{
        lat_side:['原片側標',640,83,25,18],
        lat_arms:['肺尖觀察區',324,224,35,23],
        lat_chin:['肺尖上緣',265,254,31,22],
        lat_rotation:['後肋比較區',501,612,34,62],
        lat_center:['胸中部定位示意',347,414,42,28],
        lat_field:['後肋膈角',446,789,24,23],
        lat_lean:['前胸界',114,447,25,44],
        lat_breath:['膈面',211,641,35,24],
      },
    },
    chest_supine: {
      view:'front', corrections:{sup_angle:['side','足側角修正']},
      marks:{
        sup_angle:['鎖骨內端',463,208,20,15],
        sup_ap:['原片體位與側標',701,91,46,58],
        sup_chin:['肺尖觀察區',300,180,46,27],
        sup_rotation:['鎖骨內端',463,208,20,15],
        sup_center:['胸中部定位示意',410,341,36,30],
        sup_field:['肋膈角觀察區',745,579,26,24],
        sup_breath:['膈面',180,521,38,19],
        sup_heart:['心影比較區',567,472,49,38],
        sup_leads:['導線搜尋區',91,176,21,19],
      },
    },
    chest_ap_lordotic: {
      view:'front',
      corrections:{lord_lean:['side','後仰擺位調整'],lord_angle:['side','中心線朝頭側的替代調整']},
      marks:{
        lord_ap:['原片投照註記',140,52,60,15],
        lord_lean:['鎖骨投影比較區',224,102,47,22],
        lord_angle:['鎖骨投影比較區',555,102,47,22],
        lord_rotation:['鎖骨內端',456,101,19,14],
        lord_center:['胸骨中段定位示意',394,236,38,27],
        lord_field:['肺尖觀察區',529,132,41,30],
        lord_shoulder:['肩胛與上肺野交界區',219,234,39,42],
        lord_breath:['膈面',200,456,46,20],
      },
    },
    kub: {
      view:'front',
      marks:{
        kub_ap:['原片側標',643,668,19,19],
        kub_midline:['腰椎中線',335,357,24,61],
        kub_rotation:['髂翼比較區',151,406,47,36],
        kub_center:['髂嵴高度示意',335,406,34,24],
        kub_upper:['腎區上緣示意',230,145,44,26],
        kub_lower:['下腹邊界',334,750,53,23],
        kub_sides:['腹壁外緣觀察區',99,360,24,44],
        kub_tract:[
          ['雙腎搜尋區',205,228,63,66],
          ['腰椎旁輸尿管搜尋區',238,425,43,87],
          ['膀胱區示意',335,633,68,55],
        ],
      },
    },
    abdomen_pa_erect: {
      view:'back', viewLabels:{back:'PA（背面）'}, corrections:{erect_level:['side','中心射線水平修正']},
      marks:{
        erect_pa:['原片 R 與 ERECT',63,473,25,33],
        erect_level:['液平面搜尋區',507,172,51,20],
        erect_rotation:['髂翼比較區',161,593,53,38],
        erect_center:['中心定位示意',384,476,39,25],
        erect_upper:['膈頂觀察區',210,80,53,26],
        erect_sides:['腹壁外緣觀察區',124,389,22,48],
        erect_lower:['下腹邊界',394,735,52,23],
        erect_breath:['膈面觀察區',517,87,44,24],
      },
    },
  };

  App.reviewTorso = function (exam) {
    const config = review[exam.id];
    if (!config) return exam;
    // The four projection courses draw in a common longest-side 800 space.
    const scale = ['chest_pa','chest_lateral'].includes(exam.id)
      ? 1 : Math.max(exam.filmWidth,exam.filmHeight) / 800;
    const draw = exam.drawProjection;
    return {
      ...exam,
      ...(config.viewLabels && {viewLabels:config.viewLabels}),
      extraViews:{...exam.extraViews,...(exam.id === 'chest_lateral' ? {filmSide:'原片側位方向'} : {})},
      topics:exam.topics.map(topic => {
        if (topic.roi) return {...topic, nameFilmRoi:true};
        const correction = config.corrections?.[topic.id];
        const mark = config.marks[topic.id];
        if (!mark) throw new Error('Missing torso film landmark: ' + exam.id + '/' + topic.id);
        return {
          ...topic, view:correction?.[0] || config.views?.[topic.id] || config.view,
          filmMarks:typeof mark[0] === 'string' ? [mark] : mark,
          ...(correction ? {correctionView:correction[1]} : {}),
          ...(!correction && config.view === 'back' ? {left:topic.left + '。左右和' + (exam.id === 'chest_pa' ? '胸片' : '原片') + '相反'} : {}),
          ...(exam.id === 'chest_lateral' && ['lat_arms','lat_chin','lat_field','lat_breath'].includes(topic.id) ? {left:topic.left + '。前後和胸片相反'} : {}),
        };
      }),
      drawProjection(ctx) {
        const result = draw(ctx);
        const marks = ctx.t.filmMarks;
        const step = Math.min(marks.length-1,Math.floor(ctx.u * marks.length));
        const [name,x,y,rx,ry] = marks[step];
        App.drawFilmLandmark(ctx,name,x*scale,y*scale,rx*scale,2*ry*scale);
        return result;
      },
    };
  };
})(window.XrayApp);
