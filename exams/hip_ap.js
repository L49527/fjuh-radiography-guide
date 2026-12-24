// Right hip detail. Landmark coordinates refer to the unchanged Commons JPEG.
(function (App) {
  const id = 'hip_ap';
  const leftPair = App.hipLeftPair;
  const references = {
    ...leftPair?.films,
    film: ['Mikael Häggström, M.D. · 右髖 AP 局部片', 'https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_hip.jpg'],
    license: ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    protocol: ['Dartmouth Health · Hip (Non-trauma)，第 17 頁', 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=19'],
    review: ['Plain Radiography of the Hip · 投照與影像評估', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4972716/'],
    camosun: ['Camosun College · 髖 AP 影像分析', 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=46'],
    rotation: ['Radiography101 · 髖部擺位與髕骨方向', 'https://radiography101.org/articles/hip-xray-positioning'],
    clark: ['Clark\'s Positioning · 髖與骨盆', 'https://doctorlib.org/medical/clarks-positioning/5.html'],
    anatomy: ['BodyParts3D · DBCLS · CC BY 4.0', 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const landmarks = {
    roof: ['髖臼頂', 630, 72, 72, 58, 347, 120, 'hip bone'],
    space: ['上方關節間隙', 649, 94, 59, 46, 933, 140, 'all'],
    head: ['股骨頭', 623, 265, 110, 190, 913, 221, 'femur'],
    junction: ['頭頸交界', 650, 425, 53, 89, 690, 610, 'femur'],
    neck: ['股骨頸', 466, 370, 101, 142, 444, 110, 'femur'],
    greater: ['大轉子', 224, 349, 99, 204, 238, 100, 'femur'],
    lesser: ['小轉子', 480, 747, 73, 151, 705, 783, 'femur'],
    shaft: ['近端股骨幹', 276, 944, 95, 186, 600, 960, 'femur'],
    foramen: ['閉孔', 984, 501, 75, 143, 1076, 766, 'hip bone'],
    ischium: ['坐骨', 872, 633, 80, 139, 966, 880, 'hip bone'],
    pubis: ['恥骨上支', 1034, 392, 79, 87, 1084, 179, 'hip bone'],
    cortex: ['股骨頸下緣', 542, 500, 50, 85, 776, 552, 'femur'],
  };
  const lessons = [
    ['side', '方向與側別', 'Projection and laterality', '這張原片如何確認側別？',
      '這是骨盆 AP 中裁出的對側右髖。先找髖臼、股骨頭和股骨幹，建立上下與內外方向。',
      '原始公開局部片沒有可見側標。核對作者說明，臨床作業另查原始檢查與實體側標。',
      '3D 正面與原片同向，右側外緣位於畫面左方。', ['roof','head','shaft'], { demo:'apBeam' }],
    ['coverage', '照野與裁切', 'Field of view and cropping', '局部片可以評估哪些範圍？',
      '片中可見髖臼、股骨頭頸、大小轉子與部分近端股骨幹，骨盆與股骨幹都延伸至片邊。',
      '回查未裁切的原始檢查，才能檢查恥骨聯合及近端股骨的完整涵蓋。',
      'Dartmouth 範例包括鄰近恥骨聯合及近端約三分之一股骨。', ['roof','pubis','shaft']],
    ['center', '關節區與中心', 'Joint region and centering', '如何在影像上辨認髖關節區？',
      '先找股骨頭，再沿髖臼頂看兩者的投影關係。',
      '中心在 ASIS 與恥骨聯合連線的中點，再往遠端約 2.5 cm。正式擺位時依院內單側髖流程定位。從裁切影像無法回推曝光時的中心射線。',
      '3D 箭頭示範前往後的射束方向。', ['head','roof','space'], { demo:'apCenter', refs:['protocol','clark','rotation','camosun'] }],
    ['rotation', '旋轉與股骨頸顯示', 'Rotation and neck profile', '股骨頸縮短時，還要一起看什麼？',
      '內旋足夠（15°–20°）時：小轉子幾乎不可見或僅微露、股骨頸完整展開、大轉子位於外側。外旋／內旋不足時：小轉子明顯突出、股骨頸縮短。內旋是否過頭，片上沒有可靠的判斷方法，要在現場看髕骨。髕骨應朝正前方，朝向內側就是轉過頭。',
      '修正擺位：帶動整個下肢（大腿＋膝蓋＋腳）內轉 15°–20°，必要時以沙袋固定外側。髕骨朝內時，整條腿略往外退回。禁忌：疑似股骨頸骨折、脫臼或嚴重創傷時禁止強制內旋，維持原姿勢依臨床流程處理。',
      '單張裁切片不能檢查雙側骨盆對稱，也無法量測精確旋轉角度。', ['neck','lesser','greater'], { refs:['review','camosun','rotation'], motionSec:1.6,label:'修正步驟',from:'內旋不足',to:'內旋過頭',corrections:['內旋 15°–20°（標準）','內旋不足 → 整腿內轉','內旋過頭 → 往外退回'] }],
    ['roof', '髖臼頂與關節間隙', 'Acetabular roof and joint space', '怎麼分出髖臼頂、間隙與股骨頭？',
      '看股骨頭上方的髖臼頂骨緣，再找兩骨投影間的透亮帶。',
      '從外上方沿弧線向內追蹤，對照股骨頭的上緣。',
      '片中透亮帶可供觀察投影，不直接顯示軟骨厚度。', ['roof','space','head']],
    ['head', '股骨頭與頭頸交界', 'Femoral head and head–neck junction', '股骨頭的弧線在哪裡轉入股骨頸？',
      '從股骨頭上外側沿圓弧往下內側追蹤，再找到頭頸交界。',
      '用同一畫面核對頭部輪廓與頸部皮質的連續性。',
      '可旋轉骨模觀察股骨頭被髖臼部分包覆的關係。', ['head','junction','neck']],
    ['neck', '股骨頸與皮質', 'Femoral neck and cortex', '怎麼追股骨頸的下緣？',
      '沿頭頸交界往股骨近端走，觀察下緣皮質如何接向股骨幹。',
      '對照上緣、下緣與骨小樑。碰到重疊時先回到全幅。',
      '框線引導觀察區，並未描繪骨折或量測角度。', ['junction','neck','cortex']],
    ['trochanters', '大轉子與小轉子', 'Greater and lesser trochanters', '兩個轉子在原片上各在哪一側？',
      '大轉子在近端股骨外側，小轉子的投影位於內側較下方。',
      '由大轉子經股骨頸往內下方找小轉子，再回到近端股骨幹。',
      '可轉到斜面看轉子和股骨幹的立體關係。', ['greater','lesser','shaft']],
    ['pelvic_landmarks', '髖臼周圍的骨盆地標', 'Adjacent pelvic landmarks', '閉孔周圍能追到哪些骨緣？',
      '先找閉孔，再辨認其上方恥骨上支與後下方坐骨區。',
      '在正面原片與可旋轉骨模之間比對地標。單側裁片無法檢查雙側骨盆對稱。',
      '骨模中的髖骨保留 BodyParts3D 原始形態。', ['foramen','pubis','ischium']],
    ['trabeculae', '骨小樑與皮質細節', 'Trabecular and cortical detail', '哪些區域適合放大檢查細節？',
      '比較股骨頭與股骨頸內的骨小樑，再沿股骨頸下緣看皮質。',
      '依序切換三個局部。JPEG 放大只能顯示原有細節。',
      '放大區域沒有毫米校正。', ['head','neck','cortex'], {
        roi:[[620,253,300,'股骨頭'],[471,390,324,'股骨頸'],[536,506,250,'股骨頸下緣']],
      }],
    ['motion', '移動模糊與銳利度', 'Motion and sharpness', '哪些骨緣適合對照移動模糊？',
      '比較大轉子與股骨幹骨皮質，也觀察頭頸交界是否同時變得模糊。',
      '切換示意與原片，比較相隔較遠的骨緣並回查固定與支撐。',
      '模糊為教學濾鏡。', ['greater','junction','shaft'], {
        roi:[[225,349,320,'大轉子'],[650,425,280,'頭頸交界'],[275,893,302,'近端股骨幹']],
        filter:'motion', badLabel:'移動模糊示意', passLabel:'回到原片銳利度',
      }],
    ['review', '全片複查', 'Final image review', '複查順序如何串起髖臼與近端股骨？',
      '先看髖臼頂與關節間隙，再看頭頸交界，最後追到轉子及近端股骨幹。',
      '切回原片，複查側別紀錄、片幅限制和各處骨緣。',
      '若要評估完整照野與患者體位，回查原始檢查系列。', ['roof','junction','shaft']],
  ];
  // One spoken-length subtitle per marked landmark or lens position.
  const captions = {
    side:['先從上面找髖臼頂。','下面圓圓的，就是股骨頭。','再往下看，是股骨幹。片上沒有側標。右側是依照作者的說明。'],
    coverage:['往上看，有髖臼和一部分髂骨。','往內側看，有照到恥骨上支。','往下看，有一段股骨幹。這張裁切過，完整範圍要回查。'],
    center:['先找圓圓的股骨頭。','往上一點，是髖臼頂。','兩個中間，就是關節間隙。從裁切片，推不回當時的中心線。'],
    rotation:['整條腿內旋，十五到二十度。股骨頸會完整展開。疑似骨折或脫臼，別強制內旋。','小轉子突出來，是內旋不夠。連同膝蓋，整條腿往內轉。','現場看髕骨，要朝正前方。朝內側，就是轉過頭。整條腿往外退回一點。'],
    roof:['先看髖臼頂這道骨緣。','下面透亮的一條，是關節間隙。別直接當成軟骨的厚度。','再沿著股骨頭上緣，把弧線走完。'],
    head:['從股骨頭的外上方，順著圓弧看。','弧線轉進股骨頸，這裡是頭頸交界。','再往外下方，就是股骨頸。看骨皮質有沒有接順。'],
    neck:['從頭頸交界開始。','沿著股骨頸，往外下方走。','再看下緣的骨皮質。重疊看不清，就先回到全片。'],
    trochanters:['外側這塊隆起，是大轉子。','往內下方找，小小的是小轉子。','再往下，就接到股骨幹。想看立體關係，可以轉一下骨模。'],
    pelvic_landmarks:['先找這個洞，它叫閉孔。','閉孔上面，是恥骨上支。','再往下看，是坐骨。這張只有單側，不能比骨盆對稱。'],
    trabeculae:['放大股骨頭，找裡面的骨小樑。','換到股骨頸，再比一下紋路。','最後看股骨頸下緣的骨皮質。'],
    motion:['這是刻意做的模糊示意。先看大轉子的邊緣。','再看頭頸交界，有沒有一起變糊？','回到原片，看股骨幹的骨緣。比一下，是不是清楚多了？'],
    review:['最後複查，從髖臼頂開始。順便看關節間隙。','再看頭頸交界，還有周圍骨緣。','一路追到股骨幹。側別和片幅，也再核對一次。'],
  };
  App.registerExam(id, {
    id, title:'髖關節前後位', en:'Hip AP', model:'right-hip', position:'成人右髖',
    overview:'以骨盆 AP 的右髖局部片練習影像評估。依序核對方向、涵蓋範圍、旋轉線索及骨性地標。',
    filmTitle:'右髖 AP · 公開局部原片', filmSrc:'assets/hip_ap_film.jpg', filmWidth:1263, filmHeight:1071,
    filmAlt:'右髖前後位局部片，可見髖臼、股骨頭頸、大小轉子及近端股骨，畫面無可見側標。',
    rawNote:'Mikael Häggström, M.D. · CC0 · 公開 JPEG 全幅。側別依作者病例說明。',
    refFilm:'作者說明此片是左髖病例的對側右髖裁片，並已取得書面出版同意。原檔完整保留，無可見側標，無法由此確認曝光中心及完整照野。',
    refModel:'BodyParts3D 第 4 版右髖骨與右股骨，沿用原始骨骼座標，分色並加入標籤。模型與原片未配準，箭頭為方向示意。',
    reviewNote:'示意，未校正。臨床擺位與影像標註待放射師審訂。',
    ...(leftPair ? {comparison:{...leftPair.comparison, button:'同例左髖對照'}} : {}),
    references, sourceLinks:['film',...(leftPair ? ['leftAp','leftLat'] : []),'license','anatomy'],
    layers:['骨色','分色','聚焦'],
    viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
    extraViews:{outside:'外側看',frontOblique:'內側斜看'},
    groups:[{id:'position',label:'方向、照野與旋轉'}, {id:'anatomy',label:'關節與骨性地標'}, {id:'review',label:'局部細節與複查'}],
    topics:lessons.map(([key,name,en,question,check,action,note,marks,extra],i) => ({
      id:'hip_'+key, name, en, question, check, action, note, marks, lines:captions[key],
      group:i < 4 ? 'position' : i < 9 ? 'anatomy' : 'review',
      mode:extra?.filter ? 'criteria' : 'inspect',
      view:'front', layer:70, focus:marks.map(k => landmarks[k][7]),
      label:extra?.roi ? '觀察順序' : '原片標註',
      from:landmarks[marks[0]][0], to:landmarks[marks[2]][0],
      key:marks.map(k => landmarks[k][0]).join(' → '),
      left:extra?.roi ? '依序放大原片上的三處區域。' : '拖曳骨模觀察右髖骨與股骨，重設可回正面。',
      ...extra, refs:['film', ...(extra?.refs || ['protocol'])],
    })),
    drawProjection({t,u,stroke,rect,drawLabel,mint,amber,navy}) {
      const step = u < .25 ? 0 : u < .75 ? 1 : 2;
      const [name,x,y,rx,h,tx,ty] = landmarks[t.marks[step]];
      const color = step === 1 ? amber : mint;
      const endY = y + Math.sign(ty-y)*h/2;
      rect(x-rx,y-h/2,2*rx,h,color,6,[16,10]);
      stroke('M'+x+' '+endY+'L'+tx+' '+ty,color,4);
      drawLabel(tx,ty,name,color,navy,45);
    },
  });
})(window.XrayApp);
