// Skull for the skull, Towne, SMV, Stenvers and sinus lessons. The head, jaw or beam moves, never the camera.
(function (App) {
  App.createSkullModel = function ({T,scene,decodeBase64,renderModel}) {
    const V = T.Vector3, rad = Math.PI/180;
    const group = new T.Group();
    group.name = 'BodyParts3D skull';
    group.visible = false;
    scene.add(group);
    const labels = document.getElementById('skullLabels');
    const views = {front:[0,0,4],side:[4,0,0],back:[0,0,-4],angle:[2.6,.7,3],high:[0,4,.02]};
    const colors = {vault:0xf0e2c4,temporal:0x8eb7fa,sphenoid:0x6acabd,face:0xefd6ad,mandible:0xf2bc8d};

    // BP3D mm: x = patient left, y = posterior, z = superior.
    // Scene metres: +X patient left, +Y up, +Z anterior.
    const at = (x,y,z) => new V(x/1000,(y-1525)/1000,(z-85)/1000);
    // Landmarks read off the mesh. Each pair is [right, left].
    const pair = (x,y,z) => [at(-x,y,z),at(x,y,z)];
    const mark = {
      ear:at(62,1505,84), canthus:at(45,1520,150), infraorbital:at(30,1499.5,158),
      rim:at(30,1541.5,167), ridge:at(28,1517.5,83), glabella:at(0,1547,177),
      sella:at(0,1525,103), vertexTop:at(0,1636,80), chin:at(0,1423,168),
      orbitSide:pair(45,1520,150),
      ridges:[15,20,25,35,40,45].map((x,i) => pair(x,[1512,1515,1516.6,1520,1522,1522.4][i],[91.4,87,84.5,77.2,73.5,72][i])),
      rims:[[14,1530,168],[22,1539,168],[30,1541.5,167],[40,1537,160]].map(p => pair(...p)),
      roofs:[[30,1541.5,130],[30,1543.5,140],[30,1548,150],[30,1549.2,160]].map(p => pair(...p)),
      wings:[[42,1512,121],[42,1518,126.5],[42,1524,130],[42,1530,132],[42,1536,128]].map(p => pair(...p)),
      // Sinus lessons. The antral floor is estimated from the maxilla, and the lower
      // teeth, which the mesh lacks, are set to meet the upper ones when closed.
      acanthion:at(0,1478.6,179), nasion:at(0,1533.5,170),
      antrumTop:at(30,1502,146), antrumFloor:at(28,1473,140),
      upperTeeth:at(0,1464,176.6), lowerTeeth:at(0,1463,173),
      frontal:pair(12,1553,168), ethmoid:pair(11,1520,140), antrum:pair(28,1487,143), sphenoid:[at(0,1515,108)],
      // Skull base, for the Towne and the submentovertex views. The foramen runs right round its edge.
      dorsum:at(0,1530,96), opisthion:at(0,1484,40), basion:at(0,1489,79), entry:at(0,1603,159), symphysis:at(0,1443,173.7),
      foramen:[[0,1484,40],[9,1482,45],[13.6,1483,50.5],[16.1,1485,57.5],[17.2,1484,63],[16.1,1479,67.3],[13.8,1481,71],[10.1,1484,74.8],[0,1489,79],
        [-9.7,1486,75.3],[-15.2,1481,71],[-17.3,1479,67.3],[-18.5,1484,63.3],[-17.3,1485,57.3],[-15,1482,50],[-10.6,1482,45.2]].map(p => at(...p)),
      condyles:[at(-42.9,1503.4,94.5),at(41.5,1503.5,94.5)], gonia:[at(-40.2,1450.4,102.4),at(38.4,1451,101.7)],
      // Stenvers: the examined left side lies on the receptor.
      inion:at(1.9,1525.4,-14.5), farEar:at(-62,1505,84), mastoidTip:at(43.7,1486.2,63.8),
      rami:[[40,1456,99.2],[40,1468,97.2],[42,1483,94.4],[44,1498,90.2]].map(p => pair(...p)),
    };
    const pivot = at(0,1485,72), condyle = at(0,1506,95);
    // Chin position in the standard pose: OML level for the PA, IOML level for the lateral.
    const slope = p => Math.atan2(p.y-mark.ear.y,p.z-mark.ear.z)/rad;
    const base = {skull_pa:-slope(mark.canthus),skull_lateral:-slope(mark.infraorbital)};
    // Waters: OML 37 degrees from the plate. Caldwell: OML 15 degrees above level.
    Object.assign(base,{sinus_waters:base.skull_pa+53,sinus_caldwell:base.skull_pa+15,sinus_lateral:base.skull_lateral});

    // Towne keeps the PA head position with the back of the head on the plate. The SMV lifts
    // the chin until the IOML runs up the plate, vertex against it.
    Object.assign(base,{skull_towne:base.skull_pa,skull_smv:base.skull_lateral+90});
    // Stenvers, left side: face turned 45 degrees to the right, OML raised 5 degrees at the front.
    Object.assign(base,{skull_stenvers:base.skull_pa+5});
    const facing = {skull_stenvers:-45};

    // Degrees. yaw + turns the face to the patient's left, pitch + lifts the chin,
    // roll + leans the vertex to the left, beam + is caudal, jaw + opens the mouth, slide 1 carries the
    // condyle fully forward, shift moves the head forward in centimetres. The lateral receptor is
    // on the patient's left. Fault sizes are illustrative, not measured.
    const moves = {
      skull_pa_oml:{show:'orbit',faults:[{pitch:13}],to:{},
        text:['OML 垂直於板','下巴還沒收 → 收下巴，OML 放平']},
      skull_pa_rotation:{show:'width',faults:[{yaw:-14},{yaw:14}],to:{},
        text:['兩側等距','右側較窄：臉轉向右 → 往左轉回','左側較窄：臉轉向左 → 往右轉回']},
      skull_pa_chin:{show:'orbit',faults:[{pitch:15},{pitch:-13}],to:{},
        text:['岩骨嵴靠近眼眶上緣','岩骨嵴太低：下巴太高 → 收下巴','岩骨嵴太高：下巴太低 → 抬下巴']},
      skull_pa_beam:{show:'orbit',faults:[{beam:15},{beam:-13}],to:{beam:0},
        text:['射束 0°，垂直於板','太偏尾側，岩骨嵴太低 → 減少尾側角','太偏頭側，岩骨嵴太高 → 減少頭側角']},
      skull_pa_caldwell:{show:'orbit',faults:[{beam:0}],to:{beam:15},
        text:['尾側 15°：岩骨嵴在眼眶下三分之一','0°：岩骨嵴靠近眼眶上緣 → 改成尾側 15°']},
      skull_lateral_rotation:{show:'depth',faults:[{yaw:14},{yaw:-14}],to:{},
        text:['左右前後重疊','臉朝向板，前後分開 → 轉離板','臉離開板，前後分開 → 轉向板']},
      skull_lateral_tilt:{show:'height',faults:[{roll:13},{roll:-13}],to:{},
        text:['兩側眼眶頂重疊','頭頂歪向板，上下分開 → 扶離板','頭頂歪離板，上下分開 → 扶向板']},
      skull_lateral_tell:{show:'both',faults:[{yaw:14},{roll:13}],to:{},
        text:['前後、上下都重疊','前後分開：旋轉 → 把臉轉正','上下分開：側傾 → 把頭扶正']},
      skull_lateral_chin:{show:'ioml',faults:[{pitch:14},{pitch:-14}],to:{},
        text:['IOML 和板的上下緣平行','下巴太高 → 收下巴','下巴太低 → 抬下巴']},
    };
    const turned = text => ({show:'width',faults:[{yaw:-14},{yaw:14}],to:{},text});
    Object.assign(moves,{
      sinus_waters_oml:{show:'antrum',oml:true,faults:[{pitch:-15}],to:{},
        text:['OML 與板 37°，MML 垂直於板','下巴還沒抬夠 → 抬下巴']},
      sinus_waters_rotation:turned(moves.skull_pa_rotation.text),
      sinus_waters_chin:{show:'antrum',oml:true,faults:[{pitch:-15},{pitch:12}],to:{},
        text:['岩骨嵴在上顎竇底緊下方','岩骨嵴疊進上顎竇：下巴太低 → 抬下巴','岩骨嵴離竇底太遠：下巴太高 → 收下巴']},
      sinus_waters_open:{show:'mouth',faults:[{jaw:0}],to:{jaw:25},
        text:['蝶竇落在張開的嘴裡','閉口，蝶竇被牙齒蓋住 → 頭不動，張開嘴']},
      sinus_waters_drift:{show:'antrum',oml:true,faults:[{jaw:25,pitch:12},{jaw:25,pitch:-13}],to:{jaw:25},
        text:['嘴張開，岩骨嵴仍在竇底緊下方','頭跟著後仰，岩骨嵴太低 → 頭放回原位','頭跟著前低，岩骨嵴太高 → 頭抬回原位']},
      sinus_waters_upright:{show:'fluid',faults:[{beam:15}],to:{beam:0},
        text:['射束水平，順著液面穿過','射束斜射，液面看不清楚 → 轉回水平']},
      sinus_caldwell_oml:{show:'orbit',oml:true,faults:[{pitch:-15}],to:{},
        text:['OML 前端抬高 15°','OML 還是水平 → 抬下巴 15°']},
      sinus_caldwell_rotation:turned(moves.skull_pa_rotation.text),
      sinus_caldwell_chin:{show:'orbit',oml:true,faults:[{pitch:-15},{pitch:12}],to:{},
        text:['岩骨嵴降到眼眶下三分之一','岩骨嵴太高：下巴太低 → 抬下巴','岩骨嵴太低：下巴太高 → 收下巴']},
      sinus_caldwell_beam:{show:'orbit',oml:true,faults:[{pitch:-15,beam:15}],to:{beam:0},
        text:['射束水平，OML 抬高 15°','尾側 15° 斜射 → 射束轉平，下巴抬高 15°']},
      sinus_lateral_upright:{show:'fluid',faults:[{beam:15}],to:{beam:0},
        text:['射束水平，順著液面穿過','射束斜射，液面看不清楚 → 轉回水平']},
    });
    // Towne: the beam comes from in front, 30 degrees caudal. SMV: yaw swings the vertex sideways
    // (tilt on the film), roll turns the head in the plane of the plate (rotation on the film).
    const towne = {beam:30};
    Object.assign(moves,{
      skull_towne_oml:{show:'foramen',faults:[{pitch:13,...towne}],to:towne,
        text:['OML 垂直於板','下巴還沒收 → 收下巴，OML 放平']},
      skull_towne_rotation:{show:'sella',faults:[{yaw:-12,...towne},{yaw:12,...towne}],to:towne,
        text:['鞍背在枕骨大孔正中','右側間距較小：臉轉向右 → 往左轉回','左側間距較小：臉轉向左 → 往右轉回']},
      skull_towne_chin:{show:'foramen',faults:[{pitch:13,...towne},{pitch:-13,...towne}],to:towne,
        text:['鞍背在枕骨大孔內','鞍背高於大孔：下巴太高 → 收下巴','鞍背太低：下巴太低 → 抬下巴']},
      skull_towne_beam:{show:'foramen',faults:[{beam:17},{beam:43}],to:towne,
        text:['尾側 30°，鞍背在大孔內','角度不足，鞍背高於大孔 → 加大尾側角','角度太大，鞍背太低 → 減少尾側角']},
      skull_towne_stiff:{show:'foramen',faults:[{pitch:12,...towne}],to:{pitch:12,beam:42},
        text:['射束和 OML 仍夾 30°','下巴收不下來 → 加大尾側角']},
      skull_smv_ioml:{show:'lift',faults:[{pitch:-18}],to:{},
        text:['IOML 平行於板','頭還沒仰夠 → 再後仰，IOML 平行於板']},
      skull_smv_extension:{show:'lift',faults:[{pitch:-15},{pitch:12}],to:{},
        text:['頦部和額骨前緣接近重疊','頦部退到額骨後方：仰頭不足 → 再後仰','頦部伸到額骨前方：仰頭過度 → 頭收回']},
      skull_smv_tilt:{show:'condyles',faults:[{yaw:-9},{yaw:9}],to:{},
        text:['兩側髁突到外緣等距','右側較窄：頭頂歪向左 → 頭頂扶正','左側較窄：頭頂歪向右 → 頭頂扶正']},
      skull_smv_rotation:{show:'midline',faults:[{roll:-11},{roll:11}],to:{},
        text:['中線和片子邊緣平行','下巴偏向病人右側 → 往左轉回','下巴偏向病人左側 → 往右轉回']},
      skull_smv_stiff:{show:'lift',faults:[{pitch:-15}],to:{pitch:-15,beam:-15},
        text:['射束垂直於 IOML','脖子仰不夠 → 頭不動，轉射束']},
    });
    // Stenvers: the beam comes from behind, 12 degrees cephalad. Faults are measured from the 45-degree pose.
    const stenvers = {beam:-12};
    Object.assign(moves,{
      skull_stenvers_turn:{show:'swing',faults:[{yaw:45,...stenvers}],to:stenvers,
        text:['臉轉 45°，岩骨接近平行於板','臉還朝正前方 → 臉轉向對側 45°']},
      skull_stenvers_rotation:{show:'apex',faults:[{yaw:15,...stenvers},{yaw:-15,...stenvers}],to:stenvers,
        text:['眼眶外緣和岩骨尖分開','靠太近：旋轉不足 → 臉再轉向對側','離太遠：旋轉過度 → 臉往受檢側轉回']},
      skull_stenvers_chin:{show:'rise',faults:[{pitch:15,...stenvers},{pitch:-15,...stenvers}],to:stenvers,
        text:['岩骨和枕骨分開','離顱底後緣太遠：下巴太高 → 收下巴','太靠近顱底後緣：下巴太低 → 抬下巴']},
      skull_stenvers_beam:{show:'rise',faults:[{beam:0},{beam:-25}],to:stenvers,
        text:['頭側 12°，岩骨和枕骨分開','角度不足，離得太遠 → 加大頭側角','角度太大，靠得太近 → 減少頭側角']},
      skull_stenvers_tell:{show:'gaps',faults:[{yaw:15,...stenvers},{pitch:-15,...stenvers}],to:stenvers,
        text:['左右、上下的距離都對','左右靠太近：旋轉不足 → 臉再轉向對側','上下靠太近：下巴太低 → 抬下巴']},
    });
    for (const key of ['rotation','tilt','tell','chin']) moves['sinus_lateral_'+key] = moves['skull_lateral_'+key];
    // Still chapters that point at something the bones hide or do not have.
    const stills = {
      skull_pa_marker:'paCenter',skull_pa_center:'paCenter',skull_pa_ridge:'ridges',
      skull_lateral_center:'latCenter',skull_lateral_planes:'planes',
      skull_lateral_sella:'sella',skull_lateral_roofs:'pairs',
      sinus_waters_marker:'sides',sinus_waters_center:'watersCenter',
      sinus_caldwell_marker:'sides',sinus_caldwell_center:'caldwellCenter',
      sinus_lateral_center:'sinusCenter',sinus_lateral_planes:'planes',
      skull_towne_marker:'towneCenter',skull_towne_center:'towneCenter',skull_towne_foramen:'sella',skull_towne_ridge:'petrous',
      skull_smv_marker:'smvBeam',skull_smv_center:'smvCenter',skull_smv_condyle:'condyles',skull_smv_foramen:'ring',
      skull_stenvers_marker:'swing',skull_stenvers_coverage:'field',skull_stenvers_center:'stenversCenter',
      skull_stenvers_ridge:'petrousRim',skull_stenvers_canal:'petrousOnly',skull_stenvers_detail:'mastoid',
    };
    const exits = {paCenter:['glabella','眉間'],watersCenter:['acanthion','acanthion'],caldwellCenter:['nasion','nasion']};
    // Which sinuses each chapter points at. The mesh has no air cells, only their place.
    const cavities = {frontal:'額竇',ethmoid:'篩竇',antrum:'上顎竇',sphenoid:'蝶竇'};
    const sinuses = {
      sinus_waters_coverage:['frontal','antrum'],sinus_waters_antrum:['antrum'],sinus_waters_sphenoid:['sphenoid'],
      sinus_caldwell_coverage:['frontal','ethmoid'],sinus_caldwell_frontal:['frontal'],sinus_caldwell_ethmoid:['ethmoid'],sinus_caldwell_detail:['frontal','ethmoid'],
      sinus_lateral_marker:[],sinus_lateral_coverage:Object.keys(cavities),sinus_lateral_front:['frontal','ethmoid'],
      sinus_lateral_antrum:['antrum'],sinus_lateral_sphenoid:['sphenoid'],
    };
    for (const id of Object.keys(sinuses)) stills[id] = 'sinuses';
    const resting = {sinus_waters_sphenoid:{jaw:25},skull_towne:towne,skull_stenvers:stenvers};
    const under = [ // the skull from below
      ['下顎',at(30,1428,150)],['上顎',at(8,1464,170)],['顴弓',at(61,1498,120)],
      ['乳突',at(-44,1486,63)],['蝶骨',at(-23,1482,122)],['枕骨',at(-26,1500,9)],
    ];
    const names = [
      ['額骨',at(30,1590,160)],['頂骨',at(60,1600,60)],['枕骨',at(30,1530,-10)],
      ['顳骨',at(66,1530,80)],['蝶骨',at(56,1528,118)],['顴骨',at(52,1503,148)],
      ['上顎',at(25,1482,162)],['下顎',at(30,1440,158)],
    ];

    let loaded = false, topic = null, examId = 'skull_pa', frame = 0;
    const shell = [], rows = {}; // skull outline at orbit level per exam, for the side margins
    let jaw = null;
    const front = {brow:[],chin:[]}; // midline points of the forehead and of the chin
    const state = {pose:{},phase:0,ok:true};
    const guides = document.createElementNS('http://www.w3.org/2000/svg','g');
    guides.setAttribute('data-skull-guides','');
    // The two mandible lessons keep their poses and drawings in skull-mandible.js.
    const mandible = App.createMandibleViews({T,V,rad,at,mark,base,turn:p => turn(p)});
    Object.assign(moves,mandible.moves);
    Object.assign(stills,mandible.stills);
    Object.assign(resting,mandible.resting);
    // TMJ and zygomatic arch, in skull-face.js.
    const face = App.createFaceViews({T,V,rad,at,mark,base,turn:p => turn(p),chew:p => chew(p)});
    Object.assign(moves,face.moves);
    Object.assign(stills,face.stills);
    Object.assign(resting,face.resting);
    // Nasal bones and mastoid, in skull-side.js.
    const side = App.createSideViews({V,rad,at,mark,base,turn:p => turn(p),shared:face.layout});
    Object.assign(moves,side.moves);
    Object.assign(stills,side.stills);
    Object.assign(resting,side.resting);
    // Soft tissue neck, in skull-neck.js. It adds the bones below the skull.
    const neck = App.createNeckViews({T,V,scene,decodeBase64,at,mark,base,turn:p => turn(p)});
    Object.assign(moves,neck.moves);
    Object.assign(stills,neck.stills);

    function supports(e) {
      if (e?.model !== 'skull') return false;
      if (neck.owns(e.id+'_') && !neck.load()) return false;
      if (loaded) return true;
      const {skullParts:parts,skullAnatomy:source} = window.XRAY_DATA;
      if (parts?.length !== 15 || !source) return false;
      const data = decodeBase64(source);
      if (parts.reduce((sum,[,,n,k]) => sum+2*(n+k),0) !== data.byteLength) return false;
      let offset = 0;
      for (const [name,kind,n,k] of parts) {
        const raw = new Int16Array(data,offset,n);
        offset += n*2;
        const index = new Uint16Array(data,offset,k);
        offset += k*2;
        const xyz = new Float32Array(n);
        for (let i=0; i<n; i+=3) {
          const p = at(raw[i]/10,raw[i+2]/10,-raw[i+1]/10);
          p.toArray(xyz,i);
          if (kind !== 'face' && kind !== 'mandible') shell.push(p);
          if (Math.abs(p.x) < .004 && p.z > .035) {
            if (kind === 'mandible') front.chin.push(p);
            else if (name === 'frontal bone') front.brow.push(p);
          }
        }
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
        geometry.setIndex(new T.BufferAttribute(index,1));
        geometry.computeVertexNormals();
        const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color:colors[kind],roughness:.76}));
        mesh.name = name;
        if (kind === 'mandible') jaw = mesh;
        group.add(mesh);
      }
      // Keep only the vertices level with the outer canthus in each standard frontal pose.
      for (const id of ['skull_pa','skull_ap','sinus_waters','sinus_caldwell','skull_smv']) {
        setPose({},id);
        const level = turn((id === 'skull_smv' ? mark.condyles : mark.orbitSide)[0]).y;
        rows[id] = shell.filter(p => Math.abs(turn(p).y-level) < .003);
      }
      shell.length = 0;
      mandible.prepare(group);
      face.prepare(group,id => setPose({},id));
      loaded = true;
      return true;
    }

    const turn = p => p.clone().applyMatrix4(group.matrix);
    const chew = p => p.clone().applyMatrix4(jaw.matrix); // a landmark carried by the jaw

    function setPose(pose,id) {
      group.rotation.set(-(base[id]+(pose.pitch || 0))*rad,((facing[id] || 0)+(pose.yaw || 0))*rad,-(pose.roll || 0)*rad,'YZX');
      group.position.copy(pivot).sub(pivot.clone().applyEuler(group.rotation));
      group.position.z += .01*(pose.shift || 0);
      group.updateMatrix();
      if (neck.owns(id)) neck.carry(group,pose,id);
      jaw.rotation.x = (pose.jaw || 0)*rad;
      jaw.position.copy(condyle).sub(condyle.clone().applyEuler(jaw.rotation));
      jaw.position.y -= .004*(pose.slide || 0);
      jaw.position.z += .012*(pose.slide || 0);
      jaw.updateMatrix();
      group.updateMatrixWorld(true);
    }

    function pose(move,fault,x) {
      const from = fault ? move.faults[fault-1] : move?.to || {}, to = move?.to || {}, now = {};
      for (const key of ['yaw','pitch','roll','beam','jaw','slide','shift','rise','ahead']) now[key] = (from[key] || 0)+((to[key] || 0)-(from[key] || 0))*x;
      state.pose = now;
      state.phase = fault;
      state.ok = !fault || x === 1;
      setPose(now,examId);
    }

    // Three phases. With two faults: criterion, fault one, fault two.
    // With one fault: the fault twice, then the correction.
    function correct(t,u,motion) {
      const move = moves[t.id];
      cancelAnimationFrame(frame);
      if (!move) return pose({to:resting[t.id] || resting[examId]},0,0);
      const phase = u < .25 ? 0 : u < .75 ? 1 : 2;
      const single = move.faults.length === 1, fault = single ? 1 : phase;
      const moving = single ? phase === 2 : phase > 0;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = x => pose(move,fault,reduce ? Number(x > 0) : x*x*(3-2*x));
      if (motion !== undefined) return step(motion);
      step(0);
      if (!moving) return;
      const start = performance.now()+(single ? 150 : 850);
      frame = requestAnimationFrame(function run(now) {
        const x = Math.max(0,Math.min(1,(now-start)/1500));
        step(x);
        renderModel();
        if (x < 1) frame = requestAnimationFrame(run);
      });
    }

    function update(t,u,layer,motion) {
      examId = Object.keys(base).find(id => t.id.startsWith(id+'_'));
      topic = t;
      group.visible = true;
      neck.show(t.id);
      labels.removeAttribute('hidden');
      mandible.fade(t.id);
      correct(t,u,motion);
    }

    function layout(t) {
      if (mandible.owns(t.id)) return mandible.layout(t,views);
      if (t.id.startsWith('tmj_')) return face.layout(t,views);
      if (neck.owns(t.id)) return neck.layout(t,views);
      const near = side.layout(t,views);
      if (near) return near;
      const small = innerWidth < 660 && moves[t.id], stiff = t.id.endsWith('_stiff') || t.id === 'skull_towne_beam';
      // From the tube, so the bones line up as they do on the film.
      if (t.id.startsWith('skull_towne_')) return {views:{...views,front:[0,2,3.464]},center:new V(0,stiff ? small ? -.086 : -.046 : small ? -.066 : -.036,0),height:stiff ? small ? .252 : .178 : small ? .208 : .16,width:.145};
      if (/^(skull|zygoma)_smv_/.test(t.id)) return {views,center:new V(0,stiff ? small ? -.044 : -.026 : small ? -.055 : -.045,-.05),height:stiff ? small ? .216 : .185 : small ? .2 : .15,width:.152};
      if (t.id.startsWith('skull_stenvers_')) {
        const phone = innerWidth < 660, above = t.view === 'high';
        return {views:{...views,front:[0,.832,3.913]},center:above ? new V(0,0,phone ? .04 : .014) : new V(0,phone ? -.062 : -.036,0),
          height:phone ? above ? .215 : .2 : .17,width:.142};
      }
      // Room for the receptor beside the head and the caption under it.
      const wide = moves[t.id] || stills[t.id];
      const low = moves[t.id]?.faults.some(f => f.pitch < 0), phone = innerWidth < 660;
      if (moves[t.id] && phone) return {views,center:new V(0,low ? -.056 : -.045,0),height:low ? .19 : .175,width:.142};
      return {views,center:new V(0,low ? -.034 : wide ? -.018 : -.002,0),height:low ? .168 : wide ? .15 : .125,width:wide ? .142 : .122};
    }

    function annotate(camera,width,height) {
      if (!width || !height) return;
      labels.setAttribute('viewBox','0 0 '+width+' '+height);
      const move = moves[topic?.id], still = stills[topic?.id];
      guides.innerHTML = move || still ? draw(move,still,camera,width,height) : drawNames(camera,width,height);
      if (!guides.isConnected) labels.append(guides);
    }

    function drawNames(camera,w,h) {
      const view = camera.getWorldDirection(new V()).negate();
      const below = examId === 'skull_smv' || examId === 'zygoma_smv';
      const shown = (below ? under : names).map(([name,p]) => {
        const q = turn(p);
        if (!below && q.clone().normalize().dot(view) < .35) return null;
        const s = q.project(camera);
        return {name,x:(s.x+1)*w/2,y:(1-s.y)*h/2};
      }).filter(Boolean).sort((a,b) => b.y-a.y);
      // Labels stay in the margins, on the nearer side. Stacked from the bottom
      // up, they never overlap and stay above the enlarge button.
      const next = {left:h-62,right:h-62};
      return shown.map(({name,x,y}) => {
        const side = x < w/2 ? 'left' : 'right', tx = side === 'left' ? w*.08+8 : w*.92-8;
        const ty = Math.min(y,next[side]);
        next[side] = ty-20;
        return '<path d="M'+x+' '+y+' L'+(side === 'left' ? tx+18 : tx-18)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><text x="'+tx+'" y="'+ty+'" text-anchor="middle" dy=".35em">'+name+'</text>';
      }).join('');
    }

    function draw(move,still,camera,w,h) {
      const {pose:now,phase,ok} = state;
      const good = '#38d6b2', amber = '#ffbf59', cyan = '#7fdcff', warm = '#ffa534', grey = '#8ba3b8', white = '#dfeaf3';
      const color = ok ? good : amber, small = w < 420;
      const waters = examId === 'sinus_waters';
      const flat = p => { const s = p.clone().project(camera); return [(s.x+1)*w/2,(1-s.y)*h/2]; };
      const on = p => flat(turn(p)); // a landmark carried by the head
      const path = (points,c,size,extra='') => '<path d="M'+points.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')+'" style="fill:none;stroke:'+c+';stroke-width:'+size+extra+'"/>';
      const dash = ';stroke-dasharray:5 4';
      const dot = ([x,y],c,r=4) => '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" style="fill:'+c+'"/>';
      const word = (x,y,text,c=white,anchor='middle') => '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="'+anchor+'" style="font-size:'+(small ? 11 : 13)+'px;fill:'+c+';paint-order:stroke;stroke:#08111c;stroke-width:3.5px;stroke-linejoin:round">'+text+'</text>';
      const arrow = (d,c=color) => '<path data-skull-arrow="" d="'+d+'" style="fill:none;stroke:'+c+';stroke-width:3" marker-end="url(#'+(c === cyan ? 'skullRay' : 'skullArr')+')"/>';
      const foot = small ? 84 : 70;
      // On phones the film's own caption covers the top left corner.
      const top = small && /^(skull_(ap|towne|smv)|zygoma_smv)$/.test(examId) ? h*.10+22 : h*.10;
      const head = (id,c) => '<marker id="'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:'+c+';stroke:none"/></marker>';
      let svg = '<defs>'+head('skullArr',color)+head('skullRay',cyan)+'</defs>';
      for (const key of ['yaw','pitch','roll','beam','jaw','slide','shift','rise','ahead']) guides.dataset[key] = (now[key] || 0).toFixed(2);
      delete guides.dataset.offset;
      const kind = move?.show || still;
      const line = (list,i,c,size=3) => path(list.map(p => on(p[i])),c,size);

      if (face.owns(topic.id,kind)) {
        svg += face.draw(kind,topic.id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c:{good,amber,cyan,warm,grey,white}});
      } else if (neck.owns(topic.id)) {
        svg += neck.draw(kind,topic.id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c:{good,amber,cyan,warm,grey,white}});
      } else if (side.owns(kind)) {
        svg += side.draw(kind,topic.id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,
          sketch:show => sketch(show,now,ok,{w,h,foot,small,color,grey,path,word,arrow}),c:{good,amber,cyan,warm,grey,white}});
      } else if (mandible.owns(topic.id)) {
        svg += mandible.draw(kind,topic.id,{move,now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c:{good,amber,cyan,warm,grey,white}});
      } else if (kind === 'width' || kind === 'sides' || kind === 'condyles') {
        svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        if (kind !== 'sides') {
          const pairs = kind === 'condyles' ? mark.condyles : mark.orbitSide;
          const level = turn(pairs[0]).y, xs = rows[examId].map(p => turn(p).x), z = .1;
          const edges = [Math.min(...xs),Math.max(...xs)];
          const gaps = pairs.map((p,i) => Math.abs(turn(p).x-edges[i])*1000);
          guides.dataset.offset = (gaps[0]-gaps[1]).toFixed(2);
          if (kind === 'condyles') svg += word(on(pairs[1])[0]-6,on(pairs[1])[1]-16,'髁突',ok ? good : cyan,'end');
          pairs.forEach((p,i) => {
            const a = flat(new V(turn(p).x,level,z)), b = flat(new V(edges[i],level,z));
            const c = ok ? good : gaps[i] < gaps[1-i] ? amber : cyan;
            svg += path([a,b],c,4)+[a,b].map(q => path([[q[0],q[1]-10],[q[0],q[1]+10]],c,2.5)).join('');
          });
          if (phase && !ok) {
            // The face goes back towards the wide side.
            const dir = now.yaw < 0 ? 1 : -1, y = h-foot-20;
            if (kind === 'condyles') {
              // The chin is the near end: it goes the opposite way to the vertex, which is hidden.
              const c = on(mark.symphysis);
              svg += arrow('M'+(c[0]+dir*8)+' '+(c[1]-8)+' L'+(c[0]+dir*46)+' '+(c[1]-8))+word(c[0]-dir*2,c[1]-4,'下巴這端',amber,dir > 0 ? 'end' : 'start');
            } else svg += arrow('M'+(w/2-dir*44)+' '+y+' Q'+w/2+' '+(y+18)+' '+(w/2+dir*44)+' '+y);
          }
        }
      } else if (kind === 'swing') {
        // From above, nose down the page. The receptor is in front of the face, the tube behind.
        const plate = .106, ridge = mark.ridges.map(p => turn(p[1])), [a,b] = [ridge[0],ridge.at(-1)];
        guides.dataset.offset = (Math.atan2(Math.abs(a.z-b.z),Math.abs(b.x-a.x))/rad).toFixed(2);
        const ends = [-.08,.08].map(x => flat(new V(x,0,plate)));
        svg += path(ends,grey,4)+(small ? word(ends[1][0]+6,ends[1][1]+4,'偵測板',grey,'start') : word(ends[1][0],ends[1][1]+17,'偵測板',grey,'end'));
        const nose = turn(at(0,1525,186)), back = turn(at(0,1525,-28)), msp = [back,nose].map(flat);
        svg += path(msp,warm,2,dash)+word(msp[1][0]-8,msp[1][1]-12,'臉',warm,'end');
        const run = [a.clone().lerp(b,-.35),a.clone().lerp(b,1.5)].map(flat);
        svg += path(run,color,1.6,dash)+path([a,b].map(flat),color,5)+word(run[1][0]+4,run[1][1]-10,'岩骨嵴',color);
        const tube = [flat(new V(0,0,-.128)),flat(new V(0,0,-.1))];
        svg += arrow('M'+tube[0].join(' ')+' L'+tube[1].join(' '),cyan)+word(tube[0][0]+10,tube[0][1]+10,'射束',cyan,'start');
        if (ok) svg += word(flat(new V(.052,0,plate))[0],ends[1][1]-9,'受檢側顴骨靠板',good)+word(msp[0][0]+8,msp[0][1]-(small ? 2 : 8),small ? '和板 45°' : '正中矢狀面，和板 45°',warm,'start');
        else {
          const dir = now.yaw > 0 ? -1 : 1, c = msp[1];
          svg += arrow('M'+(c[0]+dir*10)+' '+(c[1]+2)+' Q'+(c[0]+dir*34)+' '+c[1]+' '+(c[0]+dir*54)+' '+(c[1]-18));
        }
      } else if (kind === 'apex' || kind === 'gaps' || kind === 'petrousRim' || kind === 'petrousOnly') {
        // Along the beam: how far the apex clears the outer orbital rim, and the ridge the skull base.
        const apex = on(mark.ridges[0][1]), rim = on(mark.orbitSide[1]), mid = on(mark.ridges[2][1]), base = on(mark.opisthion);
        const side = (turn(mark.ridges[0][1]).x-turn(mark.orbitSide[1]).x)*1000, per = side ? Math.abs(apex[0]-rim[0])/Math.abs(side) : 1;
        const lifted = (base[1]-mid[1])/(per || 1), pitched = kind === 'gaps' && phase === 2;
        if (move) guides.dataset.offset = (pitched ? lifted : side).toFixed(2);
        svg += line(mark.ridges,1,move ? color : good,5)+word(on(mark.ridges.at(-1)[1])[0]+9,on(mark.ridges.at(-1)[1])[1]+2,'岩骨嵴',move ? color : good,'start');
        if (kind !== 'petrousOnly') svg += path([[rim[0],rim[1]-30],[rim[0],rim[1]+22]],white,3)+word(rim[0]-8,rim[1]+16,'眼眶外緣',white,'end');
        else svg += word(w/2,h-foot+(small ? 38 : 12),'內耳道只在原片上看',grey);
        if (kind === 'apex' || kind === 'gaps') {
          svg += path([apex,[rim[0],apex[1]]],pitched ? white : color,3)+dot(apex,pitched ? white : color,5)+word(apex[0]-4,apex[1]-14,'岩骨尖',pitched ? white : color);
          if (kind === 'gaps') svg += path([[base[0],mid[1]],base],pitched ? color : white,3)+dot(base,pitched ? color : white,5)+word(base[0]+9,base[1]+14,'顱底後緣',pitched ? color : white,'start');
          if (phase && !ok && now.yaw) {
            const dir = now.yaw > 0 ? -1 : 1, y = h-foot-20;
            svg += arrow('M'+(w/2-dir*44)+' '+y+' Q'+w/2+' '+(y+18)+' '+(w/2+dir*44)+' '+y);
          }
          if (phase && !ok && now.pitch) {
            const dir = now.pitch > 0 ? 1 : -1, c = on(mark.chin), x = c[0]-14;
            svg += arrow('M'+x+' '+(c[1]-dir*18)+' L'+x+' '+(c[1]+dir*18));
          }
        }
      } else if (kind === 'rise') {
        // From the patient's left: both edges carried along the beam to the receptor.
        const plate = .097, tan = Math.tan((now.beam || 0)*rad), cast = p => new V(0,p.y-(plate-p.z)*tan,plate);
        const wall = [.085,-.085].map(y => flat(new V(0,y,plate)));
        svg += path(wall,grey,4)+word(wall[0][0],wall[0][1]-8,'偵測板',grey);
        const ridge = turn(mark.ridges[2][1]), base = turn(mark.opisthion), hits = [ridge,base].map(cast);
        guides.dataset.offset = ((hits[0].y-hits[1].y)*1000).toFixed(2);
        for (const [p,q,name,c,dy] of [[ridge,hits[0],'岩骨嵴',color,-10],[base,hits[1],'顱底後緣',white,20]])
          svg += path([flat(p),flat(q)],c,1.6,dash)+dot(flat(p),c,4.5)+dot(flat(q),c,5.5)+word(flat(p)[0]+(dy < 0 ? 8 : 0),flat(p)[1]+dy,name,c,dy < 0 ? 'start' : 'middle');
        svg += path(hits.map(flat),color,6);
        const tail = new V(0,ridge.y+(-.13-ridge.z)*-tan,-.13), from = flat(tail), to = flat(new V(0,tail.y+.045*-tan,-.085));
        svg += arrow('M'+from.join(' ')+' L'+to.join(' '),cyan)+word(from[0]-2,from[1]+20,'射束',cyan,'end');
        const ends = [on(mark.ear),on(mark.canthus)], far = [0,1].map(i => ends[1][i]+(ends[1][i]-ends[0][i])*.4), back = [0,1].map(i => ends[0][i]-(ends[1][i]-ends[0][i])*.5);
        svg += path([back,far],warm,2,dash)+word(wall[0][0]-9,far[1]+5,'OML'+(ok ? '，抬高 5°' : ''),warm,'end');
        if (phase && !ok && now.pitch) {
          const dir = now.pitch > 0 ? 1 : -1, c = on(mark.chin), x = c[0]-16;
          svg += arrow('M'+x+' '+(c[1]-dir*18)+' Q'+(x-8)+' '+c[1]+' '+(x+dir*6)+' '+(c[1]+dir*18));
        }
        if (phase && !ok && now.beam !== move.to.beam) {
          const dir = now.beam > move.to.beam ? 1 : -1, x = from[0]-10;
          svg += arrow('M'+x+' '+(from[1]+(dir > 0 ? 28 : -10))+' L'+x+' '+(from[1]+(dir > 0 ? 58 : -40)));
        }
      } else if (kind === 'field') {
        const near = on(mark.ridges[0][1]), out = on(mark.ear), tip = on(mark.mastoidTip), up = on(mark.ridges.at(-1)[1]), gap = small ? 14 : 20;
        const [x0,x1,y0,y1] = [near[0]-gap,Math.max(out[0],tip[0])+gap,up[1]-gap,tip[1]+gap];
        svg += line(mark.ridges,1,good,4)+dot(tip,good)+path([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],cyan,2.5,dash)+word((x0+x1)/2,y0-9,'照野：乳突到岩骨尖',cyan);
      } else if (kind === 'stenversCenter') {
        const ends = [mark.inion,mark.farEar].map(on), mid = [0,1].map(i => (ends[0][i]+ends[1][i])/2);
        svg += path(ends,cyan,2.5,dash)+ends.map(p => dot(p,cyan)).join('');
        svg += word(ends[0][0],ends[0][1]+22,'枕外粗隆',cyan)+word(ends[1][0],ends[1][1]+22,'離板側 EAM',cyan);
        svg += '<circle cx="'+mid[0]+'" cy="'+mid[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(mid,good,3)+word(mid[0],mid[1]-18,'中心，兩點的中點',good);
      } else if (kind === 'mastoid') {
        const p = on(mark.mastoidTip);
        svg += dot(p,good,5.5)+word(p[0]+10,p[1]+16,'乳突尖',good,'start')+word(w/2,h-foot+(small ? 38 : 12),'骨模沒有氣室，氣室看原片',grey);
      } else if (['orbit','antrum','mouth'].includes(kind) || exits[kind]) {
        // From the patient's left: receptor in front of the face, tube behind the head.
        const antrum = kind === 'antrum';
        const top = turn(antrum ? mark.antrumTop : mark.rim), low = turn(antrum ? mark.antrumFloor : mark.infraorbital), ridge = turn(mark.ridge);
        const face = .112, tan = Math.tan((now.beam || 0)*rad);
        const start = kind === 'mouth' ? turn(mark.sphenoid[0]) : exits[kind] ? turn(mark[exits[kind][0]]) : ridge;
        const along = z => new V(0,start.y+(z-start.z)*-tan,z);
        const plate = [.075,-.085].map(y => flat(new V(0,y,face)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        const tubeUp = !!phase && !ok && move?.to.beam !== undefined && now.beam < move.to.beam;
        const from = flat(along(-.128)), to = flat(along(face-.003));
        svg += arrow('M'+from.join(' ')+' L'+to.join(' '),cyan)+word(from[0]-2,from[1]+(tubeUp ? 20 : -10),'射束',cyan,'end');
        if (kind === 'orbit' || antrum) {
          // Follow the ray from the petrous ridge to the orbital opening.
          const hit = along((top.z+low.z)/2), share = (top.y-hit.y)/(top.y-low.y);
          guides.dataset.offset = share.toFixed(3);
          const bar = [top,low].map(flat), third = (antrum ? [] : [1,2]).map(i => flat(top.clone().lerp(low,i/3)));
          svg += path(bar,white,3)+third.concat(bar).map(p => path([[p[0]-6,p[1]],[p[0]+6,p[1]]],white,2)).join('');
          svg += word(bar[0][0]+12,bar[0][1]+(share < 0 ? 15 : -10),antrum ? '上顎竇' : '眼眶上緣',white,'start');
          const oml = [on(mark.ear),on(mark.canthus)], far = [0,1].map(i => oml[1][i]+(oml[1][i]-oml[0][i])*.55);
          if (topic.id === 'skull_pa_oml' || topic.id === 'skull_pa_chin' || move.oml) svg += path([oml[0],far],warm,2,dash)+dot(oml[0],warm,3)+word(oml[0][0]+8,oml[0][1]+16,'OML'+(ok && waters ? '，與板 37°' : ok && examId === 'sinus_caldwell' ? '，抬高 15°' : ''),warm,'start');
          svg += dot(flat(ridge),color,4.5)+word(flat(ridge)[0]+8,flat(ridge)[1]-9,'岩骨嵴',color,'start')+dot(flat(hit),color,5.5);
          if (phase && !ok && now.pitch) {
            const dir = now.pitch > 0 ? 1 : -1, c = on(chew(mark.chin)), x = c[0]-16;
            svg += arrow('M'+x+' '+(c[1]-dir*18)+' Q'+(x-8)+' '+c[1]+' '+(x+dir*6)+' '+(c[1]+dir*18));
          }
          if (phase && !ok && move.to.beam !== undefined && now.beam !== move.to.beam) {
            const dir = now.beam > move.to.beam ? 1 : -1, x = from[0]-10;
            svg += arrow('M'+x+' '+(from[1]+dir*10)+' L'+x+' '+(from[1]+dir*40));
          }
        } else if (kind === 'mouth') {
          // The gap between the teeth, carried along the beam to the plate.
          const upper = turn(mark.upperTeeth), lower = turn(chew(mark.lowerTeeth)), ball = flat(start);
          guides.dataset.offset = (Math.min(upper.y-start.y,start.y-lower.y)*1000).toFixed(2);
          for (const [p,name,dy] of [[upper,'上排牙齒',-8],[lower,'下排牙齒',18]]) {
            const a = flat(p), b = flat(new V(0,p.y,face-.003));
            svg += path([a,b],white,1.6,dash)+dot(a,white,3)+word(a[0]+10,a[1]+dy,name,white,'start');
          }
          svg += '<circle cx="'+ball[0]+'" cy="'+ball[1]+'" r="10" style="fill:none;stroke:'+color+';stroke-width:2.5"/>'+word(ball[0]+15,ball[1]-12,'蝶竇',color,'start');
          if (!ok) { const c = on(chew(mark.chin)); svg += arrow('M'+(c[0]-14)+' '+(c[1]-6)+' L'+(c[0]-6)+' '+(c[1]+30)); }
        } else {
          const p = on(mark[exits[kind][0]]);
          svg += dot(p,good,6)+word(p[0]+10,p[1]-12,exits[kind][1],good,'start');
        }
      } else if (['foramen','towneCenter','lift','smvBeam'].includes(kind)) {
        // From the patient's left. The tube is in front, the receptor behind the head.
        const towneView = examId === 'skull_towne', wall = towneView ? -.125 : -.174, tan = Math.tan((now.beam || 0)*rad);
        const cast = p => new V(0,p.y-(p.z-wall)*tan,wall);
        const plate = (towneView ? [.06,-.155] : [.075,-.15]).map(y => flat(new V(0,y,wall)));
        svg += path(plate,grey,4)+(kind === 'lift' ? word(plate[1][0]-8,plate[1][1]-26,'偵測板',grey,'end') : word(plate[0][0],plate[0][1]-8,'偵測板',grey,towneView ? 'middle' : 'end'));
        const aim = kind === 'foramen' ? turn(mark.dorsum) : kind === 'towneCenter' ? turn(mark.entry) : turn(mark.gonia[0]).add(turn(mark.gonia[1])).multiplyScalar(.5);
        aim.x = 0;
        const near = towneView ? .118 : .088, start = new V(0,aim.y+(near-aim.z)*tan,near), from = flat(start);
        svg += arrow('M'+from.join(' ')+' L'+flat(cast(aim)).join(' '),cyan)+word(from[0],from[1]+(tan < 0 ? 20 : -10),'射束',cyan);
        const tick = (p,c) => path([[p[0]-7,p[1]],[p[0]+7,p[1]]],c,3);
        if (kind === 'foramen') {
          const rim = [mark.opisthion,mark.basion].map(turn), hit = rim.map(cast), [top,low] = hit[0].y > hit[1].y ? hit : [hit[1],hit[0]], spot = cast(aim);
          guides.dataset.offset = ((top.y-spot.y)/(top.y-low.y)).toFixed(3);
          svg += path(rim.map(flat),white,3)+rim.map((p,i) => path([flat(p),flat(hit[i])],white,1.4,dash)).join('');
          svg += path([flat(top),flat(low)],white,6)+tick(flat(top),white)+tick(flat(low),white)+word(flat(low)[0]-12,flat(low)[1]+16,'枕骨大孔',white,'end');
          svg += dot(flat(aim),color,4.5)+word(flat(aim)[0]+8,flat(aim)[1]-9,'鞍背',color,'start')+dot(flat(spot),color,6);
        } else if (kind === 'lift') {
          // The film shows the farthest forward point of the chin and of the forehead.
          const far = list => list.map(turn).reduce((a,b) => cast(b).y > cast(a).y ? b : a), chin = far(front.chin), brow = far(front.brow);
          guides.dataset.offset = ((cast(chin).y-cast(brow).y)*1000*Math.cos((now.beam || 0)*rad)).toFixed(2);
          const higher = cast(chin).y > cast(brow).y;
          for (const [p,name,c,up] of [[brow,'額骨',white,!higher],[chin,'頦部',color,higher]]) {
            const a = flat(p), b = flat(cast(p));
            svg += path([a,b],c,1.6,dash)+dot(a,c,4)+tick(b,c)+word(b[0]-12,b[1]+(up ? -7 : 16),name,c,'end');
          }
        } else if (kind === 'towneCenter') {
          const p = on(mark.entry), g = on(mark.glabella);
          svg += path([g,p],good,2.5,dash)+dot(g,good)+word(g[0]-9,g[1]+5,'眉間',good,'end')+dot(p,good,6)+word(p[0]+12,p[1]-12,'上方約 6 公分',good,'start');
        } else svg += word(from[0]+6,from[1]+24,'從下巴下方進',cyan,'start')+word(plate[1][0]-10,plate[1][1]-4,'頭頂靠板',grey,'end');
        if (move) {
          const ends = [mark.ear,towneView ? mark.canthus : mark.infraorbital].map(on), far = [0,1].map(i => ends[1][i]+(ends[1][i]-ends[0][i])*.55);
          const held = !!move.to.pitch; // the neck will not bend further, so the beam makes up for it
          svg += path([ends[0],far],warm,2,dash)+dot(ends[0],warm,3)+word(ends[0][0]+8,ends[0][1]+17,(towneView ? 'OML' : 'IOML')+(ok ? held ? towneView ? '，和射束夾 30°' : '，和射束垂直' : towneView ? '，垂直於板' : '，平行於板' : ''),warm,'start');
          if (phase && !ok && now.pitch !== (move.to.pitch || 0)) {
            const more = now.pitch > 0;
            if (towneView) {
              const dir = more ? 1 : -1, c = on(mark.chin), x = c[0]-16;
              svg += arrow('M'+x+' '+(c[1]-dir*18)+' Q'+(x-8)+' '+c[1]+' '+(x+dir*6)+' '+(c[1]+dir*18));
            } else {
              const dir = more ? -1 : 1, c = on(mark.glabella);
              svg += arrow('M'+(c[0]-dir*20)+' '+(c[1]-14)+' Q'+c[0]+' '+(c[1]-24)+' '+(c[0]+dir*22)+' '+(c[1]-14));
            }
          }
          if (phase && !ok && (now.beam || 0) !== (move.to.beam || 0)) {
            const dir = (now.beam || 0) > (move.to.beam || 0) ? 1 : -1, x = from[0]-28;
            const y = from[1]+(dir > 0 ? 8 : 20);
            svg += arrow('M'+x+' '+y+' L'+x+' '+(y+dir*28));
          }
        }
      } else if (kind === 'sella' || kind === 'ring') {
        // Seen along the beam: the foramen magnum and, for the Towne, the dorsum sellae inside it.
        const ring = mark.foramen.map(turn), edge = [Math.min(...ring.map(p => p.x)),Math.max(...ring.map(p => p.x))], spot = turn(mark.dorsum);
        svg += path([...mark.foramen,mark.foramen[0]].map(on),white,3);
        const lowest = mark.foramen.map(on).reduce((a,b) => b[1] > a[1] ? b : a);
        svg += word(lowest[0],lowest[1]+20,'枕骨大孔',white);
        if (kind === 'sella') {
          svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
          const gaps = [spot.x-edge[0],edge[1]-spot.x].map(v => v*1000), here = flat(spot);
          guides.dataset.offset = (gaps[0]-gaps[1]).toFixed(2);
          edge.forEach((x,i) => {
            const b = flat(new V(x,spot.y,spot.z)), c = ok ? good : gaps[i] < gaps[1-i] ? amber : cyan;
            svg += path([here,b],c,4)+path([[b[0],b[1]-10],[b[0],b[1]+10]],c,2.5);
          });
          svg += dot(here,color,5.5)+word(here[0],here[1]-14,'鞍背',color);
          if (phase && !ok) {
            const dir = now.yaw < 0 ? 1 : -1, y = h-foot-20;
            svg += arrow('M'+(w/2-dir*44)+' '+y+' Q'+w/2+' '+(y+18)+' '+(w/2+dir*44)+' '+y);
          }
        }
      } else if (kind === 'petrous') {
        for (const i of [0,1]) svg += line(mark.ridges,i,good,3.5);
        const p = on(mark.ridges.map(r => r[1]).reduce((a,b) => b.x > a.x ? b : a));
        svg += word(p[0]+8,p[1]-10,'綠：岩骨嵴',good);
      } else if (kind === 'smvCenter') {
        const ends = mark.gonia.map(on), mid = [0,1].map(i => (ends[0][i]+ends[1][i])/2);
        svg += path(ends,cyan,2.5,dash)+ends.map(p => dot(p,cyan)).join('')+word(ends[1][0]+10,ends[1][1]+5,'下顎角',cyan,'start');
        svg += '<circle cx="'+mid[0]+'" cy="'+mid[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(mid,good,3)+word(mid[0],mid[1]+28,'中心，兩側的中點',good);
      } else if (kind === 'midline') {
        // Chin to the back of the foramen magnum, against the edge of the film.
        svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        const a = turn(mark.symphysis), b = turn(mark.opisthion), s = flat(a), e = flat(b);
        guides.dataset.offset = (Math.atan2(a.x-b.x,a.y-b.y)/rad).toFixed(2);
        svg += path([[e[0],h*.08],[e[0],h-foot-16]],grey,2,dash)+path([s,e],color,4)+dot(s,color,5)+dot(e,color,5)+word(s[0]+10,s[1]+4,'下巴',color,'start')+word(e[0]+10,e[1]+4,'枕骨大孔後緣',color,'start');
        if (phase && !ok) { const dir = now.roll > 0 ? -1 : 1; svg += arrow('M'+s[0]+' '+(s[1]-18)+' L'+(s[0]+dir*38)+' '+(s[1]-18)); }
      } else if (kind === 'fluid') {
        // Fluid in the maxillary sinuses lies level. Only a level beam runs along it.
        const side = examId === 'sinus_lateral', tan = Math.tan((now.beam || 0)*rad), y0 = turn(mark.antrum[1]).y;
        const spot = (n,y) => flat(side ? new V(n,y,.1) : new V(0,y,n)); // n grows towards the plate
        const plate = side ? .098 : .112, from = spot(-.12,y0+.12*tan+(side ? 0 : turn(mark.antrum[1]).z*tan)), mid = side ? 0 : turn(mark.antrum[1]).z;
        const to = spot(plate-.003,y0-(plate-.003-mid)*tan), r = Math.abs(spot(.013,0)[0]-spot(0,0)[0]);
        svg += path([.075,-.085].map(y => spot(plate,y)),grey,4)+word(spot(plate,-.085)[0],spot(plate,-.085)[1]+(side ? 16 : -4),'偵測板',grey);
        for (const p of side ? mark.antrum : [mark.antrum[1]]) {
          const [x,y] = on(p);
          svg += '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" style="fill:rgba(8,14,24,.75);stroke:'+white+';stroke-width:2"/>'+
            '<path data-fluid="" d="M'+(x-r)+' '+y+' A'+r+' '+r+' 0 0 0 '+(x+r)+' '+y+' Z" style="fill:'+warm+';stroke:none"/>';
        }
        const tag = on(mark.antrum[1]);
        svg += side ? word(w/2,tag[1]+r+22,'液面保持水平',warm) : word(tag[0]+r+8,tag[1]+r+12,'液面保持水平',warm,'start');
        svg += arrow('M'+from.join(' ')+' L'+to.join(' '),cyan)+word(from[0],from[1]+(ok ? -10 : 20),'射束',cyan,side ? 'start' : 'end');
        guides.dataset.offset = (now.beam || 0).toFixed(2);
        if (!ok) svg += arrow('M'+from[0]+' '+(from[1]-34)+' L'+from[0]+' '+(from[1]-6));
      } else if (kind === 'sinusCenter') {
        const ear = on(mark.ear), eye = on(mark.canthus), mid = [0,1].map(i => (ear[i]+eye[i])/2);
        svg += path([ear,eye],cyan,2.5,dash)+dot(ear,cyan)+word(ear[0]+9,ear[1]+5,'EAM',cyan,'start')+dot(eye,cyan)+word(eye[0]-9,eye[1]+5,'外眼角',cyan,'end');
        svg += '<circle cx="'+mid[0]+'" cy="'+mid[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(mid,good,3)+word(mid[0],mid[1]-18,'中心，兩點的中點',good);
      } else if (kind === 'sinuses') {
        const picked = sinuses[topic.id];
        for (const [key,name] of Object.entries(cavities)) {
          if (!picked.includes(key)) continue;
          const spots = examId === 'sinus_lateral' ? mark[key].slice(-1) : mark[key], r = small ? 9 : 12;
          for (const p of spots) { const [x,y] = on(p); svg += '<circle data-sinus="'+key+'" cx="'+x+'" cy="'+y+'" r="'+r+'" style="fill:rgba(56,214,178,.28);stroke:'+good+';stroke-width:2.5"/>'; }
          const [x,y] = on(spots.at(-1));
          // From the side the four lie close together: name the front ones off the face.
          const ahead = examId === 'sinus_lateral' && (key === 'ethmoid' || key === 'antrum');
          svg += word(x+(ahead ? -r-6 : r+6),y+5,name,good,ahead ? 'end' : 'start');
        }
        svg += picked.length ? word(w/2,h-foot+(small ? 38 : 12),'圓圈是鼻竇的大概位置',grey) : drawNames(camera,w,h);
      } else if (kind === 'ridges') {
        for (const i of [0,1]) svg += line(mark.rims,i,white,3)+line(mark.ridges,i,good,3.5);
        svg += word(w*.14,h*.10,'白：眼眶上緣',white)+word(w*.86,h*.10,'綠：岩骨嵴',good);
      } else if (kind === 'latCenter') {
        const ear = on(mark.ear), up = flat(turn(mark.ear).add(new V(0,.05,0)));
        svg += path([ear,up],cyan,2.5,dash)+dot(ear,cyan)+word(ear[0]+9,ear[1]+5,'EAM',cyan,'start');
        svg += '<circle cx="'+up[0]+'" cy="'+up[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(up,good,3)+word(up[0]+15,up[1]+4,'中心，上方約 5 公分',good,'start');
      } else if (kind === 'planes') {
        const plate = [.105,-.09].map(y => flat(new V(.098,y,0)));
        svg += path(plate,grey,4)+word(plate[1][0]-4,plate[1][1]+16,'偵測板',grey);
        svg += path([.12,-.105].map(y => flat(new V(0,y,.1))),good,2.5)+word(flat(new V(0,.12,.1))[0]+9,Math.max(15,flat(new V(0,.12,.1))[1]+4),'正中矢狀面',good,'start');
        const eyes = [-.082,.095].map(x => flat(new V(x,turn(mark.canthus).y,.1)));
        svg += path(eyes,cyan,2.5)+word(eyes[0][0],eyes[0][1]-8,'瞳孔連線',cyan);
      } else if (kind === 'sella') {
        const p = on(mark.sella);
        svg += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="13" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+word(p[0]+20,p[1]-12,'蝶鞍在頭骨內部',good,'start');
      } else {
        // Lateral pairs. Cyan is the side against the receptor.
        const list = kind === 'height' ? [mark.roofs] : kind === 'depth' ? [mark.wings,mark.rami] : kind === 'ioml' ? [] : [mark.roofs,mark.wings,mark.rami];
        for (const set of list) svg += line(set,0,ok ? good : warm)+line(set,1,cyan,ok ? 1.6 : 3);
        const mid = (set,i) => set.reduce((sum,p) => sum.add(turn(p[i])),new V()).multiplyScalar(1/set.length);
        const depth = (mid(mark.rami,1).z-mid(mark.rami,0).z)*1000, rise = (mid(mark.roofs,1).y-mid(mark.roofs,0).y)*1000;
        guides.dataset.offset = (kind === 'ioml' ? (slope(mark.infraorbital)+base.skull_lateral+now.pitch) : kind === 'height' || kind === 'both' && now.roll ? rise : depth).toFixed(2);
        const tag = (set,text,dx,dy) => { const p = on(set.at(-1)[1]); return word(p[0]+dx,p[1]+dy,text,white,dx < 0 ? 'end' : 'start'); };
        if (list.includes(mark.roofs)) svg += tag(mark.roofs,'眼眶頂',-10,-14);
        if (list.includes(mark.wings)) svg += tag(mark.wings,'蝶骨大翼',10,-16);
        if (list.includes(mark.rami)) svg += tag(mark.rami,'下顎枝',16,24);
        svg += path([[w*.05,h*.06],[w*.05+20,h*.06]],cyan,3)+word(w*.05+26,h*.06+4,'靠板側',cyan,'start');
        svg += path([[w*.05,h*.06+18],[w*.05+20,h*.06+18]],ok ? good : warm,3)+word(w*.05+26,h*.06+22,'離板側',ok ? good : warm,'start');
        if (kind === 'ioml') {
          const a = on(mark.ear), b = on(mark.infraorbital), far = [0,1].map(i => b[i]+(b[i]-a[i])*.4);
          svg = svg.slice(0,svg.indexOf('</defs>')+7)+path([a,far],color,3)+dot(a,color)+dot(b,color)+word(a[0]+8,a[1]+16,'IOML',color,'start');
          for (const y of [.118,-.108]) svg += path([[w*.06,flat(new V(0,y,0))[1]],[w*.94,flat(new V(0,y,0))[1]]],grey,2.5);
          svg += word(w*.94,flat(new V(0,.118,0))[1]+15,'板的上緣',grey,'end');
          if (phase && !ok) {
            const dir = now.pitch > 0 ? 1 : -1, c = on(mark.chin), x = c[0]-16;
            svg += arrow('M'+x+' '+(c[1]-dir*18)+' Q'+(x-8)+' '+c[1]+' '+(x+dir*6)+' '+(c[1]+dir*18));
          }
        }
        if (kind === 'depth' || kind === 'height' || kind === 'both') svg += sketch(kind,now,ok,{w,h,foot,small,color,grey,path,word,arrow});
      }
      if (!move) return svg;
      const text = move.text[ok ? 0 : phase]+(ok ? ' ✓' : ''), size = Math.min(small ? 11.5 : 13,(w-46)/(text.length*1.06));
      const bw = Math.min(w-16,text.length*size*1.06+30);
      return svg+'<rect x="'+(w-bw)/2+'" y="'+(h-foot)+'" width="'+bw+'" height="28" rx="14" style="fill:rgba(8,14,24,.88);stroke:'+color+';stroke-width:1.5"/>'+
        '<text x="'+w/2+'" y="'+(h-foot+19)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+color+'">'+text+'</text>';
    }

    // How the patient sits against the receptor: from above for rotation (nose
    // down the page), from the front for tilt. The receptor is on the right.
    function sketch(kind,now,ok,{w,h,foot,small,color,grey,path,word,arrow}) {
      const above = kind === 'depth' || kind === 'both' && !now.roll;
      const r = small ? 21 : Math.min(32,w*.06), cx = w*.86-r, cy = h-foot-r-44;
      const a = (above ? -now.yaw : now.roll)*rad;
      const spin = (x,y) => [cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)];
      const fill = 'fill:rgba(20,36,54,.9);stroke:'+color+';stroke-width:2';
      let svg = path([[cx+r+9,cy-r-10],[cx+r+9,cy+r+10]],grey,4)+word(cx+r+9,cy+r+32,'偵測板',grey);
      svg += '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+r*.76+'" ry="'+r+'" transform="rotate('+a/rad+' '+cx+' '+cy+')" style="'+fill+'"/>';
      if (above) svg += path([spin(-5,r*.93),spin(0,r+9),spin(5,r*.93)],color,2.5)+path([spin(0,-r),spin(0,r)],color,1.4,';stroke-dasharray:4 3');
      else svg += path([spin(0,-r),spin(0,r)],color,1.4,';stroke-dasharray:4 3')+path([spin(-r*.6,-r*.05),spin(r*.6,-r*.05)],color,2);
      svg += word(cx-4,cy-r-26,above ? '從上往下看' : '從正面看',grey);
      if (!ok && a) {
        // Back towards upright: the moving end is the nose (above) or the vertex (front).
        const s = Math.sign(a), end = above ? [-s,1] : [s,-1], x = cx+end[0]*r*.75, y = cy+end[1]*(r+13);
        svg += arrow('M'+x+' '+y+' L'+(cx-end[0]*6)+' '+y);
      }
      return svg;
    }

    return {
      supports,update,annotate,layout,
      hide() { cancelAnimationFrame(frame); topic = null; group.visible = false; neck.show(null); labels.setAttribute('hidden',''); },
    };
  };
})(window.XrayApp);
