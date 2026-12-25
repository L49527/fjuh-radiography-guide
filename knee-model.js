// The right knee stays extended. For rotation lessons the four bones turn
// together about the long axis. Beam tilt is independent of the leg.
(function (App) {
  // Both joints share the mesh decoder, depth-tested anchors and projection controls.
  App.createKneeModel = function ({T, scene, decodeBase64, renderModel}, kind = 'knee') {
    const hand = kind === 'hand', rightWrist = kind === 'rightWrist', wrist = hand || rightWrist || kind === 'wrist', elbow = kind === 'elbow', shoulder = kind === 'shoulder';
    const forearm = kind === 'forearm', upperArm = kind === 'humerus', longArm = forearm || upperArm;
    const pelvis = kind === 'pelvis', leftHip = kind === 'leftHip', hip = leftHip || kind === 'hip', ankle = kind === 'ankle', foot = kind === 'foot';
    const V = T.Vector3;
    const data = window.XRAY_DATA;
    const group = new T.Group();
    group.name = longArm ? 'BodyParts3D right ' + kind : pelvis ? 'BodyParts3D pelvis' : hip ? 'BodyParts3D ' + (leftHip ? 'left hip' : 'right hip') : foot ? 'BodyParts3D right foot' : ankle ? 'BodyParts3D right ankle' : rightWrist ? 'BodyParts3D right wrist' : hand ? 'BodyParts3D left hand' : wrist ? 'BodyParts3D left wrist' : shoulder ? 'BodyParts3D right shoulder' : elbow ? 'BodyParts3D left elbow (extended)' : 'BodyParts3D right knee (extended)';
    group.visible = false;
    scene.add(group);
    const labels = document.getElementById(kind+'Labels');
    const playButton = document.getElementById('playerBigPlay');
    // BP3D x = patient left, y = posterior, z = superior. Re-express the
    // whole source frame in metres, with the joint at the screen origin.
    // Foot cameras look down on the dorsum, with the toes at screen top.
    const local = forearm ? (x,y,z) => new V((x+235)/1000,(z-925)/1000,-(y+85)/1000) : upperArm ? (x,y,z) => new V((x+190)/1000,(z-1185)/1000,-(y+72)/1000) : pelvis ? (x,y,z) => new V(x/1000,(z-825)/1000,-(y+70)/1000) : hip ? (x,y,z) => new V((x+(leftHip ? -85 : 85))/1000,(z-817)/1000,-(y+78)/1000) : foot ? (x,y,z) => new V(-(x+105)/1000,-(y+133)/1000,(z+45)/1000) : ankle ? (x,y,z) => new V((x+77)/1000,z/1000,-(y+73)/1000) : wrist ? (x,y,z)=>new V((x-(rightWrist?-253:253))/1000,(z-798)/1000,-(y+120)/1000) : shoulder ? (x,y,z) => new V((x+145)/1000,(z-1305)/1000,-(y+70)/1000) : elbow ? (x,y,z) => new V((x-213)/1000,(z-1036)/1000,-(y+69)/1000) : (x,y,z) => new V((x+76)/1000,(z-370)/1000,-(y+81)/1000);
    const longBones = {
      humerus:{name:'肱骨',color:0xefd6ad,side:-1,anchors:[local(-190,-73,1180),local(-200,-71,1130),local(-183,-73,1215),local(-206,-70,1095)]},
      radius:{name:'橈骨',color:0x6acabd,side:-1,anchors:[]},
      ulna:{name:'尺骨',color:0x8eb7fa,side:1,anchors:[]},
    };
    const info = forearm ? {...longBones, ...Object.fromEntries([
      ...['scaphoid','lunate','triquetral','pisiform','trapezium','trapezoid','capitate','hamate'].map(k=>[k,'腕骨',0xd9c7a6]),
      ...['first','second','third','fourth','fifth'].map(n=>[n+' metacarpal bone','掌骨',0xe6ddd2]),
    ].map(([k,name,color])=>[k,{name,side:1,color,label:k === 'capitate',anchors:[]}]))} : upperArm ? {...longBones,
      scapula:{name:'肩胛骨',color:0xa9c98f,side:1,anchors:[local(-101,-21,1270),local(-90,-19,1290),local(-155,-65,1341),local(-109,-23,1245)]},
      clavicle:{name:'鎖骨',color:0xc9b3e6,side:1,anchors:[local(-100,-75,1342),local(-128,-66,1348),local(-76,-115,1335)]},
    } : pelvis ? {
      'right hip bone':{name:'右髖骨', color:0x69c7b6, side:-1, anchors:[]},
      'left hip bone':{name:'左髖骨', color:0x87ace2, side:1, anchors:[]},
      sacrum:{name:'薦骨', color:0xd5b7ee, side:-1, anchors:[]},
      'right femur':{name:'右股骨', color:0xefd6ad, side:-1, anchors:[]},
      'left femur':{name:'左股骨', color:0xf2bc8d, side:1, anchors:[]},
    } : hip ? {
      'hip bone':{name:leftHip ? '左髖骨' : '右髖骨', color:0x6acabd, side:leftHip ? -1 : 1, anchors:[]},
      femur:{name:leftHip ? '左股骨' : '右股骨', color:0xefd6ad, side:leftHip ? 1 : -1, anchors:[]},
    } : foot ? Object.fromEntries([
      ['talus','距骨',1,0xefd6ad], ['calcaneus','跟骨',1,0xe69b72],
      ['navicular','舟狀骨',-1,0x8eb7fa], ['cuboid bone','骰骨',1,0xf1ce76],
      ['medial cuneiform bone','內側楔骨',-1,0x6acabd],
      ['intermediate cuneiform bone','中間楔骨',-1,0x7ca3bd,false],
      ['lateral cuneiform bone','外側楔骨',1,0x78bdbb,false],
      ...Array.from({length:5},(_,i) => [
        'metatarsal'+(i+1),'第'+['一','二','三','四','五'][i]+'蹠骨',
        i<2 ? -1 : 1,[0xe9bd92,0xa1cdb1,0x91bffa,0xb4a0cf,0xf2a98b][i],i%2===0,
      ]),
      ...Array.from({length:5},(_,i) => (i === 0 ? ['proximal','distal'] : ['proximal','middle','distal'])
        .map(segment => ['toe'+(i+1)+'-'+segment,'趾骨',i<2 ? -1 : 1,0xd7cfc1,false])).flat(),
    ].map(([key,name,side,color,label = true]) => [key,{name,side,color,label,anchors:[]}])) : ankle ? {
      tibia:{name:'脛骨', color:0x6acabd, side:1, anchors:[]},
      fibula:{name:'腓骨', color:0x8eb7fa, side:-1, anchors:[]},
      talus:{name:'距骨', color:0xefd6ad, side:1, anchors:[]},
      calcaneus:{name:'跟骨', color:0xff9273, side:-1, anchors:[]},
    } : wrist ? Object.fromEntries([
      ['radius','橈骨',1,0xeec798],['ulna','尺骨',-1,0x93bff7],
      ['lunate','月狀骨',-1,0xf8b289],['scaphoid','舟狀骨',1,0x6acabd],
      ['capitate','頭狀骨',1,0x91bffa],['pisiform','豆狀骨',-1,0xf1ce76],
      ['triquetral','三角骨',-1,0x78bdbb],['trapezium','大多角骨',1,0xe9c193],
      ['trapezoid','小多角骨',1,0xa1cdb1],['hamate','鉤骨',-1,0xb6aed9],
      ...['first','second','third','fourth','fifth'].map((n,i)=>[n+' metacarpal bone','掌骨',i<3?1:-1,0xe6ddd2])
    ].map(([k,name,side,color],i)=>[k,{name,side:rightWrist?-side:side,color,anchors:[],label:i<6||i===12}])) : shoulder ? {
      humerus:{name:'肱骨',color:0xefd6ad,side:-1,anchors:[local(-175,-80,1310),local(-181,-74,1260),local(-165,-80,1320)]},
      scapula:{name:'肩胛骨',color:0x6acabd,side:1,anchors:[local(-101,-21,1270),local(-90,-19,1290),local(-155,-65,1341),local(-109,-23,1245)]},
      clavicle:{name:'鎖骨',color:0x8eb7fa,side:1,anchors:[local(-100,-75,1342),local(-128,-66,1348),local(-76,-115,1335)]},
    } : elbow ? {
      humerus:{name:'肱骨', color:0xefd6ad, side:-1, anchors:[local(209,-62,1090),local(206,-63,1100)]},
      radius:{name:'橈骨', color:0x6acabd, side:1, anchors:[local(235,-82,994),local(230,-73,1028),local(241,-83,958)]},
      ulna:{name:'尺骨', color:0x8eb7fa, side:-1, anchors:[local(217,-64,990),local(204,-66,1020),local(208,-53,1043),local(222,-71,965)]},
    } : {
      femur:   {name:'股骨', color:0xefd6ad, anchors:[local(-75,-91,424), local(-72,-84,415)], side:1},
      patella: {name:'髕骨', color:0xff9273, anchors:[local(-81,-113,384), local(-82,-114,390)], side:-1},
      tibia:   {name:'脛骨', color:0x6acabd, anchors:[local(-75,-94,320), local(-77,-94,310)], side:1},
      fibula:  {name:'腓骨', color:0x8eb7fa, anchors:[local(-107,-65,336), local(-104,-61,310), local(-104,-60,287)], side:-1},
    };
    if (hand) {
      delete info.radius;
      delete info.ulna;
      for (const [k,b] of Object.entries(info)) b.label = k==='capitate';
      for (const [i,n] of ['first','second','third','fourth','fifth'].entries()) {
        const b=info[n+' metacarpal bone'];
        b.name=['一','二','三','四','五'][i]+'掌骨';
        b.label=i===1||i===4;
        for(const level of ['proximal','middle','distal']) {
          if(!i && level==='middle') continue;
          info[level+(i+1)]={name:['拇指','食指','中指','無名指','小指'][i],side:i<3?1:-1,
            color:[0xffbc77,0x9be4da,0x91bffa,0xf4b5bf,0xd1b9ff][i],anchors:[],label:level==='distal' && i%2===0};
        }
      }
    }
    const views = {
      front:[0,0,4], back:[0,0,-4], angle:[-3.3,.82,3.5], frontOblique:[3.3,.82,3.5],
      side:[4,0,0], outside:[-4,0,0], high:[.2,3.1,3.4],
    };
    if (leftHip) {
      views.side = [3.8,0,2.1];
      // Along the horizontal beam: from the medial side of the feet towards the hip.
      views.cross = [-4*Math.sin(Math.PI/5),-4*Math.cos(Math.PI/5),0];
    }
    if (ankle) {
      // The unmarked frontal films show the fibula at screen right.
      // View the right-foot reference from the opposite side for display only.
      views.ankleFilm = [0,0,-4];
      views.mortise = [4 * Math.sin(Math.PI / 12),0,-4 * Math.cos(Math.PI / 12)];
    }
    if (elbow || foot) {
      [views.angle,views.frontOblique] = [views.frontOblique,views.angle];
      [views.side,views.outside] = [views.outside,views.side];
    }
    // The long arm meshes download with their lesson, so read the data on request.
    const count = Object.keys(info).length;
    const objects = [];
    const ready = () => !!data[kind+'Anatomy'] && data[kind+'Parts']?.length === count;
    let active = '', valid = longArm || ready();
    const arrow = new T.ArrowHelper(new V(0,0,-1), new V(), .14, 0xffb540, .015, .01);
    const shaft = new T.Mesh(new T.CylinderGeometry(.0014,.0014,1,12),
      new T.MeshBasicMaterial({color:0xffb540,transparent:true,depthTest:false,depthWrite:false}));
    arrow.add(shaft);
    arrow.line.visible = false;
    arrow.cone.material.depthTest = false;
    arrow.cone.material.depthWrite = false;
    arrow.cone.material.transparent = true;
    shaft.renderOrder = arrow.cone.renderOrder = 10;
    const leg = new T.Group();
    const femurPivots = {};
    group.add(leg, arrow);
    let motionFrame = 0, motionTopic, target = 0, angle = 0;
    // Orthographic lateral view looks down +X. Find each condyle's most
    // posterior point after rotation, including the one hidden by the near bone.
    const condyles = [[],[]];
    let aligned = 0, guides;
    function posterior(a) {
      const c = Math.cos(a), s = Math.sin(a);
      const depth = p => p.z*c - p.x*s;
      return condyles.map(points => points.reduce((best,p)=>depth(p)<depth(best)?p:best));
    }
    function calibrate(vertices) {
      for(let i=0;i<vertices.length;i+=3) {
        const p = new V().fromArray(vertices,i);
        if(p.y > .002 && p.y < .04 && p.z < -.01)
          condyles[p.x>0 ? 0 : 1].push(p);
      }
      let lo=-.35, hi=.35;
      for(let i=0;i<32;i++) {
        const a=(lo+hi)/2, [m,l]=posterior(a);
        if ((m.z-l.z)*Math.cos(a) > (m.x-l.x)*Math.sin(a)) lo=a;
        else hi=a;
      }
      aligned=(lo+hi)/2;
    }
    // Ankle corrections, in degrees. Rotation: + is internal. Tilt: + is knee raised.
    // Foot: + is plantarflexion. `to` is where this bone model meets the criterion.
    const ankleMoves = {
      ankle_ap_rotation: {type:'turn', from:[-14,30], to:12, share:.5,
        text:['重疊約 1/2','重疊太多：外旋 → 整腿內旋','重疊太少：內旋 → 整腿外旋']},
      ankle_mortise_rotation: {type:'turn', from:[0,32], to:21, share:.25,
        text:['重疊約 1/4，外側間隙打開','內旋不足 → 整腿再內旋','內旋過度 → 往外旋退回']},
      ankle_mortise_lateral: {type:'foot', from:[26], to:0,
        text:['足部背屈，跟骨離開外踝','足部下垂 → 足部背屈']},
      ankle_lat_dome: {type:'turn', from:[-16,46], to:17, side:true,
        text:['腓骨在脛骨後半部','腓骨偏後：外旋 → 往內旋轉回','腓骨偏前：內旋 → 往外旋轉回']},
      ankle_lat_position: {type:'tilt', from:[17,-9], to:2.4,
        text:['兩側穹隆對齊','膝部過高 → 降低膝部','膝部過低 → 墊高膝部']},
      // Sole tilt: + raises the little-toe side (medial rotation of the foot).
      flat_foot_lateral_turn:{type:'flatTurn',from:[20,-20],to:0,
        text:['足長軸平行接收板','腳尖朝內 → 卸重後整腳向外轉','腳尖朝外 → 卸重後整腳向內轉']},
      flat_foot_lateral_contact:{type:'flatContact',from:[14,-14],to:0,
        text:['足跟、前掌自然接觸','足跟離地 → 放下足跟','前掌離地 → 放下前掌']},
      flat_foot_lateral_beam:{type:'flatBeam',from:[20,-20],to:0,
        text:['射束水平','射束朝上 → 降低出射方向','射束朝下 → 抬高出射方向']},
      foot_ap_rotation: {type:'sole', part:'base', from:[-25,20], to:0,
        text:['足底放平，間距相近','基底重疊多：外旋 → 壓低拇趾側','基底重疊少：內旋 → 壓低小趾側']},
      kap_fibula: {type:'turn', from:[-18,18], to:0,
        text:['重疊約 1/2','重疊太多：外旋 → 整腿內旋','重疊太少：內旋 → 整腿外旋']},
      // Beam angle: + is cephalic. The bones are seen along the beam, so the leg tilts instead.
      kap_space: {type:'beam', from:[9.2,-14.8], to:-2.8,
        text:['前後緣重疊','腓骨頭較遠 → 射束往足側','腓骨頭較近 → 射束往頭側']},
      klat_distal: {type:'beam', side:true, from:[-5.3,16.7], to:5.7, first:'先確認大腿有墊穩',
        text:['兩髁下緣重疊','內髁偏低 → 射束往頭側','內髁偏高 → 射束往足側']},
      foot_oblique_rotation: {type:'sole', part:'head', from:[60,10], to:35,
        text:['往內轉 30–40 度','蹠骨頭重疊多 → 小趾側放低','蹠骨頭重疊少 → 小趾側墊高']},
    };
    // Elbow, wrist, hand and shoulder moves live in arm-moves.js.
    const arm = longArm ? App.createLongArm({T,kind,leg,local}) : ['elbow','wrist','hand','shoulder'].includes(kind) ? App.createArmMoves({T,kind,leg}) : null;
    if (arm) Object.assign(ankleMoves,arm.moves);
    // Left hip lateral poses, in degrees. `pose` is what stays still in the chapter,
    // `key` is the angle that changes. Beam 36 meets the neck of this bone squarely.
    const crossPose = {rot:18, beam:36};
    if (leftHip) Object.assign(ankleMoves, {
      hlat_choose: {type:'hip', key:'open', from:[0,1], to:0, ends:[0,1,0], pose:{},
        text:['先問有沒有外傷','沒有外傷 → 可以做蛙式','懷疑骨折、脫臼 → 腿不要動']},
      hlat_frog_flex: {type:'hip', key:'flex', from:[95,20], to:60, pose:{abd:45},
        text:['大轉子疊在股骨上','大轉子偏內：屈髖太多 → 腿放低','大轉子偏外：屈髖不足 → 膝蓋抬高']},
      hlat_frog_abd: {type:'hip', key:'abd', from:[75,15], to:45, pose:{flex:60},
        text:['大轉子在頭與小轉子中間','靠近股骨頭：外展太多 → 往內收','靠近小轉子：外展不足 → 往外放']},
      hlat_cross_leg: {type:'hip', key:'other', from:[25], to:85, pose:crossPose,
        text:['健側腿離開股骨頭頸','健側腿太低 → 抬高撐穩']},
      hlat_cross_beam: {type:'hip', key:'beam', from:[65], to:36, pose:crossPose,
        text:['射束垂直股骨頸','小轉子偏遠端：夾角太大 → 縮小夾角']},
      hlat_cross_rot: {type:'hip', key:'rot', from:[-15], to:18, pose:crossPose,
        text:['大轉子疊在股骨上','大轉子偏後：內旋不足 → 無外傷才內轉']},
    });
    // Head centre, trochanters and shaft axis measured on the BodyParts3D left femur.
    const hipMarks = {head:new V(.002,-.0057,.0007), greater:new V(.0486,-.0204,-.0052), outer:new V(.0625,-.0323,-.0038), lesser:new V(.0104,-.0729,-.018)};
    const femurAxis = new V(.121,.992,-.028).normalize();
    let otherLeg;
    function poseHip(move, value) {
      const femur = femurPivots.femur;
      if (!femur) return;
      const p = {flex:0, abd:0, rot:0, beam:36, ...move?.pose};
      if (move?.key === 'open') { p.flex = 60*value; p.abd = 45*value; }
      else if (move) p[move.key] = value;
      const rad = Math.PI/180, q = (axis,deg) => new T.Quaternion().setFromAxisAngle(axis,deg*rad);
      femur.quaternion.copy(q(new V(0,1,0),p.abd)).multiply(q(new V(1,0,0),-p.flex)).multiply(q(femurAxis,-p.rot));
      // The camera is the beam. Turning the patient shows a different beam angle.
      leg.rotation.set(0,0,(p.beam-36)*rad);
      otherLeg.visible = p.other !== undefined;
      if (otherLeg.visible) otherLeg.quaternion.copy(q(new V(0,1,0),-12)).multiply(q(new V(1,0,0),-p.other));
    }
    const ankleBand = {tibia:[], fibula:[]}, domeTops = [], rays = {base:[], head:[]}, kneeEdge = {};
    let bandY = .0125;
    let footPivot, ankleState = {key:'', value:0, phase:0};
    function poseAnkle(move, value, phase) {
      const rad = Math.PI / 180;
      ankleState.value = value;
      ankleState.phase = phase;
      if (arm) {
        // The projected labels are cached on this value.
        angle = (move?.key || '')+value+'/'+leg.rotation.y;
        return arm.pose(move,value);
      }
      if (leftHip) { angle = (move?.key || '')+value; return poseHip(move,value); }
      angle = value;
      leg.rotation.order = 'ZYX';
      leg.rotation.set(move?.type === 'beam' && !move.side ? -value*rad : 0, move?.type === 'turn' ? value*rad : move?.type === 'sole' ? -value*rad : move?.type === 'tilt' ? 17*rad : 0, move?.type === 'tilt' ? -value*rad : move?.type === 'beam' && move.side ? value*rad : 0);
      if (foot) {
        leg.position.set(0,0,0);
        const a = value*rad;
        if (move?.type === 'flatTurn') leg.rotation.z = a;
        if (move?.type === 'flatContact') {
          leg.rotation.x = -a;
          // Hold the opposite contact region fixed during the pitch demonstration.
          const pivot = new V(0,value>0 ? .066 : -.088,-.035);
          leg.position.copy(pivot).sub(pivot.clone().applyEuler(leg.rotation));
        }
        arrow.visible = move?.type === 'flatBeam';
        if (arrow.visible) {
          const dir = new V(-Math.cos(a),0,Math.sin(a));
          arrow.position.copy(dir).multiplyScalar(-.13);
          arrow.setDirection(dir);
          arrow.setLength(.13,.016,.012);
          shaft.scale.y=.114;
          shaft.position.y=.057;
        }
      }
      if (footPivot) footPivot.rotation.x = move?.type === 'foot' ? value*rad : 0;
    }
    function correctAnkle(t,u,motion,layer) {
      const move = ankleMoves[t.id];
      const ease = x => x*x*(3-2*x);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      motionTopic = t;
      if (!move) {
        cancelAnimationFrame(motionFrame);
        ankleState.key = '';
        // The scanned fingers are slightly bent. Hand chapters show them straight, as their finger chapter teaches.
        const rest = ankleMoves[t.restMove]; // long arm lessons rest in the standard pose of their projection
        return poseAnkle(rest || (t.straightFingers ? ankleMoves.hand_oblique_fingers : null),rest ? rest.to : 0,0);
      }
      if (move.type === 'foot') {
        cancelAnimationFrame(motionFrame);
        ankleState.key = '';
        const x = Math.max(0,Math.min(1,(u-.25)/.5));
        return poseAnkle(move, move.from[0]+(move.to-move.from[0])*(reduce ? Number(x > 0) : ease(x)), 1);
      }
      let phase = u < .25 ? 0 : u < .75 ? 1 : 2;
      // The workbench opens a one-fault arm chapter on its fault, as its first button says.
      if (arm && move.from.length === 1 && motion === undefined) phase ||= 1;
      // A chapter with a first line about the fault opens on that fault.
      const from = phase ? move.from[Math.min(phase,move.from.length)-1] : move.first ? move.from[0] : move.to;
      const to = move.ends ? move.ends[phase] : move.to;
      const at = x => poseAnkle(move, from+(to-from)*x, phase);
      const hold = phase === 1 && (move.type === 'hip' || arm) && move.from.length === 1; // one fault: correct it in the last phase
      if (motion !== undefined) {
        cancelAnimationFrame(motionFrame);
        ankleState.key = '';
        return at(hold ? 0 : reduce ? Number(motion > 0) : ease(motion));
      }
      // Changing the bone colours must not restart the movement.
      const key = t.id+phase, sameStep = ankleState.key === key && ankleState.layer !== layer;
      ankleState.key = key;
      ankleState.layer = layer;
      if (sameStep) return;
      cancelAnimationFrame(motionFrame);
      at(0);
      if (!phase || hold) return;
      const start = performance.now()+850;
      function step(now) {
        const x = Math.max(0,Math.min(1,(now-start)/1500));
        at(reduce ? Number(x > 0) : ease(x));
        renderModel();
        if (x < 1) motionFrame = requestAnimationFrame(step);
      }
      motionFrame = requestAnimationFrame(step);
    }
    function measureAnkle(meshes) {
      const top = x => {
        // Highest surface point of the talus on one sagittal slice.
        const g = meshes.find(m=>m.userData.kind==='talus').geometry, pos = g.attributes.position, idx = g.index;
        let best;
        for (let i=0;i<idx.count;i+=3) for (let j=0;j<3;j++) {
          const a = new V().fromBufferAttribute(pos,idx.getX(i+j)), b = new V().fromBufferAttribute(pos,idx.getX(i+(j+1)%3));
          if ((a.x-x)*(b.x-x) >= 0) continue;
          const p = a.lerp(b,(x-a.x)/(b.x-a.x));
          if (!best || p.y > best.y) best = p;
        }
        return best;
      };
      domeTops.push(top(.015),top(-.007));
      for (const m of meshes) {
        const band = ankleBand[m.userData.kind], pos = m.geometry.attributes.position;
        if (band) for (let i=0;i<pos.count;i++) if (pos.getY(i) > .007 && pos.getY(i) < .018) band.push(new V().fromBufferAttribute(pos,i));
      }
      footPivot = new T.Group();
      footPivot.name = 'ankle hinge';
      footPivot.position.set(0,-.012,.0015);
      for (const m of meshes) {
        if (m.userData.kind !== 'talus' && m.userData.kind !== 'calcaneus') { leg.add(m); continue; }
        m.position.copy(footPivot.position).negate();
        footPivot.add(m);
      }
      leg.add(footPivot);
    }
    function measureKnee(meshes) {
      const points = k => {
        const pos = meshes.find(m=>m.userData.kind === k).geometry.attributes.position;
        return Array.from({length:pos.count},(_,i)=>new V().fromBufferAttribute(pos,i));
      };
      const range = (pts,f) => pts.map(f).reduce(([lo,hi],v)=>[Math.min(lo,v),Math.max(hi,v)],[Infinity,-Infinity]);
      const femur = points('femur'), tibia = points('tibia'), fibula = points('fibula');
      const tip = range(fibula,p=>p.y)[1], top = range(tibia,p=>p.y)[1];
      // Fibular head overlap is read at the widest part of the head.
      bandY = tip-.010;
      ankleBand.tibia = tibia.filter(p=>Math.abs(p.y-bandY) < .004);
      ankleBand.fibula = fibula.filter(p=>Math.abs(p.y-bandY) < .004);
      // Right knee: patient lateral is -X. Use the plateau next to the fibula.
      const ends = femur.filter(p=>p.y < range(femur,q=>q.y)[0]+.03), mid = range(ends,p=>p.x).reduce((a,b)=>a+b)/2;
      kneeEdge.medial = ends.filter(p=>p.x > mid);
      kneeEdge.lateral = ends.filter(p=>p.x <= mid);
      const plateau = tibia.filter(p=>p.y > top-.014 && p.x < mid-.012 && p.x > mid-.030), [back,front] = range(plateau,p=>p.z);
      kneeEdge.front = plateau.filter(p=>p.z > front-.010);
      kneeEdge.back = plateau.filter(p=>p.z < back+.010);
      kneeEdge.tip = fibula.filter(p=>p.y > tip-.02);
    }
    function measureFoot(meshes) {
      // Proximal and distal ends of the second to fifth metatarsals.
      for (let i=2;i<=5;i++) {
        const pos = meshes.find(m=>m.userData.kind === 'metatarsal'+i).geometry.attributes.position, pts = [];
        for (let j=0;j<pos.count;j++) pts.push(new V().fromBufferAttribute(pos,j));
        const ys = pts.map(p=>p.y), lo = Math.min(...ys), len = Math.max(...ys)-lo;
        rays.base.push(pts.filter(p=>p.y < lo+len*.16));
        rays.head.push(pts.filter(p=>p.y > lo+len*.82));
      }
    }
    function setFemurAngles(rAngle, lAngle) {
      if (femurPivots['right femur']) femurPivots['right femur'].rotation.y = rAngle;
      if (femurPivots['left femur']) femurPivots['left femur'].rotation.y = lAngle;
      if (femurPivots.femur) femurPivots.femur.rotation.y = rAngle;
    }
    function playTurn(turn) {
      const start = performance.now() + 850; // hold the fault first
      motionFrame = requestAnimationFrame(function step(now) {
        const x = Math.max(0, Math.min(1, (now - start) / 1500));
        turn(x);
        renderModel();
        if (x < 1) motionFrame = requestAnimationFrame(step);
      });
    }
    function correct(t,u,motion) {
      const pelvisRot = t.id === 'pap_rotation';
      const femurRot = t.id === 'pap_femur' || t.id === 'hip_rotation';
      if (pelvisRot || femurRot) {
        cancelAnimationFrame(motionFrame);
        motionTopic = t;
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ease = m => reduce ? Number(m > 0) : m * m * (3 - 2 * m);
        const phase = u < .25 ? 0 : u < .75 ? 1 : 2;
        if (pelvisRot) {
          setFemurAngles(0, 0);
          // Negative turns the pelvis toward the patient's right: right side near the table,
          // right obturator foramen narrow, symphysis to the right of the coccyx.
          const swing = -.26; // about 15 degrees, exaggerated for teaching
          const from = [0, swing, -swing][phase];
          const turn = m => { angle = leg.rotation.y = from * (1 - ease(m)); };
          target = NaN;
          if (motion !== undefined) return turn(motion);
          turn(0);
          if (phase) playTurn(turn);
          return;
        }
        leg.rotation.y = 0;
        // Internal rotation: right femur +Y, left femur -Y. Angles are exaggerated for teaching.
        const standard = .42, from = [standard, -standard, .62][phase];
        const turn = m => {
          angle = from + (standard - from) * ease(m);
          setFemurAngles(angle, -angle);
        };
        target = NaN;
        if (motion !== undefined) return turn(motion);
        turn(0);
        if (!phase) return;
        playTurn(turn);
        return;
      }
      setFemurAngles(0, 0);
      // Right knee: anterior +Z turns toward patient left +X on internal rotation.
      // Angles exaggerate the direction for teaching, not a prescribed correction.
      const posteriorDemo = t.id === 'klat_posterior';
      const offset = u < .75 ? .26 : -.26;
      const next = posteriorDemo ? aligned + (u < .25 ? offset : 0) : 0;
      if (motion === undefined && motionTopic === t && next === target && !posteriorDemo) return;
      cancelAnimationFrame(motionFrame);
      if (motionTopic !== t) angle = 0;
      motionTopic = t;
      target = next;
      const hold = posteriorDemo && u >= .25 ? 850 : 0;
      const start = performance.now()+hold;
      const initial = posteriorDemo ? aligned+offset : angle;
      function pose(a) {
        angle = a;
        leg.rotation.y = a;
      }
      if (motion !== undefined) {
        target = NaN; // manual controls must restart from the current guided pose
        const amount = matchMedia('(prefers-reduced-motion: reduce)').matches
          ? Number(motion > 0) : motion*motion*(3-2*motion);
        return pose(posteriorDemo ? aligned+offset*(1-amount) : next*amount);
      }
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (initial === target || (reduce && !hold)) return pose(target);
      pose(initial);
      function step(now) {
        const x = Math.max(0,Math.min(1,(now-start)/600));
        pose(reduce && x>0 ? target : initial+(target-initial)*x*x*(3-2*x));
        renderModel();
        if (x < 1) motionFrame = requestAnimationFrame(step);
      }
      motionFrame = requestAnimationFrame(step);
    }

    function init() {
      if (objects.length || !valid) return;
      const parts = data[kind+'Parts'], buf = decodeBase64(data[kind+'Anatomy']);
      let offset = 0;
      const next = [];
      for (const [name,kind,n,k] of parts) {
        const correctSide = hand ? (name.startsWith('left ') || name.includes(' of left ')) : pelvis ? name === kind : foot ? /\bright\b/.test(name) : name === ((wrist && !rightWrist) || elbow || leftHip ? 'left ' : 'right ') + kind;
        if (!info[kind] || !correctSide) throw Error('Unexpected joint bone');
        const xyz = new Int16Array(buf,offset,n);
        offset += 2*n;
        const indices = new Uint16Array(buf,offset,k);
        offset += 2*k;
        const vertices = new Float32Array(n);
        for (let i=0; i<n; i+=3) {
          local(xyz[i]/10,xyz[i+1]/10,xyz[i+2]/10).toArray(vertices,i);
        }
        if (pelvis || hip || ankle || ((foot || wrist || (longArm && !info[kind].anchors.length)) && info[kind].label !== false)) {
          const points=[];
          for(let i=0;i<n;i+=3) {
            const p=new V().fromArray(vertices,i);
            if (hand || foot || longArm || (pelvis ? p.y > -.12 && p.y < .115 : hip ? p.y > -.080 && p.y < .070 : ankle ? p.y > -.069 && p.y < .065 : Math.abs(p.y) < .043)) points.push(p);
          }
          for(let i=0;i<points.length;i+=Math.ceil(points.length/20)) info[kind].anchors.push(points[i]);
        }
        if (!hip && kind === 'femur') calibrate(vertices);
        const mesh = new T.BufferGeometry();
        mesh.setAttribute('position',new T.BufferAttribute(vertices,3));
        mesh.setIndex(new T.BufferAttribute(indices,1));
        mesh.computeVertexNormals();
        const m = new T.Mesh(mesh,new T.MeshStandardMaterial({roughness:.72, color:info[kind].color}));
        m.name = name;
        m.userData.kind = kind;
        next.push(m);
      }
      if (offset !== buf.byteLength || new Set(next.map(m=>m.name)).size !== count) throw Error('Incomplete joint bundle');
      guides = document.createElementNS(labels.namespaceURI,'g');
      guides.setAttribute('data-condyles','');
      if (pelvis || (hip && !leftHip)) {
        for (const m of next) {
          const isFemur = m.userData.kind === 'right femur' || m.userData.kind === 'left femur' || m.userData.kind === 'femur';
          if (!isFemur) { leg.add(m); continue; }
          const pos = m.geometry.attributes.position;
          let maxY = -Infinity, minY = Infinity;
          for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i);
            if (y > maxY) maxY = y;
            if (y < minY) minY = y;
          }
          const cutY = maxY - (maxY - minY) * 0.28;
          const isLeft = m.userData.kind === 'left femur';
          let bestX = isLeft ? Infinity : -Infinity, minX = Infinity, maxX = -Infinity;
          for (let i = 0; i < pos.count; i++) {
            if (pos.getY(i) < cutY) continue;
            const x = pos.getX(i);
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            bestX = isLeft ? Math.min(bestX, x) : Math.max(bestX, x);
          }
          const band = (maxX - minX) * 0.35;
          let sx = 0, sy = 0, sz = 0, c = 0;
          for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i), x = pos.getX(i);
            if (y < cutY) continue;
            if (isLeft ? x <= bestX + band : x >= bestX - band) {
              sx += x; sy += y; sz += pos.getZ(i); c++;
            }
          }
          if (c > 0) {
            const px = sx / c, py = sy / c, pz = sz / c;
            const pivot = new T.Group();
            pivot.name = m.name + ' pivot';
            pivot.position.set(px, py, pz);
            m.position.set(-px, -py, -pz);
            pivot.add(m);
            femurPivots[m.userData.kind] = pivot;
            leg.add(pivot);
          } else {
            leg.add(m);
          }
        }
      } else if (leftHip) {
        for (const m of next) {
          if (m.userData.kind !== 'femur') { leg.add(m); continue; }
          const pivot = femurPivots.femur = new T.Group();
          pivot.position.copy(hipMarks.head);
          m.position.copy(hipMarks.head).negate();
          pivot.add(m);
          leg.add(pivot);
        }
        // A plain thigh stands for the unaffected side. It is not anatomy.
        const thigh = new T.Mesh(new T.CylinderGeometry(.078,.058,.40,40),
          new T.MeshStandardMaterial({color:0xd9a58c,transparent:true,opacity:.62,roughness:.9,depthWrite:false}));
        thigh.position.y = -.20;
        thigh.renderOrder = 4;
        otherLeg = new T.Group();
        otherLeg.position.set(-.17,-.0057,0);
        otherLeg.visible = false;
        otherLeg.add(thigh);
        leg.add(otherLeg);
      } else if (arm) {
        arm.add(next);
      } else if (ankle) {
        measureAnkle(next);
      } else {
        if (foot) {
          measureFoot(next);
          for (const m of next) footBones[m.userData.kind]=m;
        }
        if (kind === 'knee') measureKnee(next);
        leg.add(...next);
      }
      objects.push(...next);
      labels.innerHTML = Object.entries(info).filter(([,b])=>b.label!==false).map(([kind, bone]) =>
        '<g data-bone="'+kind+'"><path/><circle r="3.4"/><rect rx="5"/><text text-anchor="middle" dy=".35em">'+bone.name+'</text></g>'
      ).join('');
    }

    function supports(exam) {
      if (exam?.model !== (longArm ? 'right-'+kind : pelvis ? 'pelvis' : hip ? (leftHip ? 'left-hip' : 'right-hip') : foot ? 'right-foot' : ankle ? 'right-ankle' : rightWrist ? 'right-wrist' : hand ? 'left-hand' : wrist ? 'left-wrist' : shoulder ? 'right-shoulder' : elbow ? 'left-elbow' : 'right-knee') || !valid) return false;
      if (!ready()) return false;
      try { init(); }
      catch { valid = false; return false; }
      return true;
    }

    function layout(t, viewName) {
      const wide = ['apBeam','apCenter','latBeam','coverage'].includes(t.demo);
      if (arm && ankleMoves[t.id]) {
        const [center,height,width] = ankleMoves[t.id].box;
        return {views,handUp:wrist,center:new V(...center),height,width,insetShift:shoulder || ['spin','palm','whole'].includes(ankleMoves[t.id].key) && !ankleMoves[t.id].part || t.id === 'eap_overlap' ? 0 : ['wlat_06','wpa_level'].includes(t.id) ? .44 : .34};
      }
      if (pelvis) {
        if (t.id === 'pap_femur') return {views,center:new V(0,-.068,0),height:.19,width:.30};
        if (t.id === 'pap_rotation') return {views,center:new V(0,-.01,0),height:.26,width:.31};
        return {views,center:new V(0,-.006,0),height:.31,width:.36};
      }
      if (hip) {
        if (!leftHip && t.id === 'hip_rotation') return {views,center:new V(-.01,-.042,0),height:.155,width:.145};
        // Align the left femoral shaft to the lateral JPEG using the camera only.
        if (leftHip && viewName === 'cross') return {views,center:new V(.022,-.026,.004),height:t.id === 'hlat_cross_leg' ? .27 : .19,width:t.id === 'hlat_cross_leg' ? .27 : .19,roll:Math.PI/2};
        if (leftHip && ankleMoves[t.id]) return t.id === 'hlat_choose' ? {views,center:new V(.05,-.07,0),height:.36,width:.36} : {views,center:new V(.04,-.03,0),height:.20,width:.20};
        const roll = leftHip && viewName === 'side' ? 13 * Math.PI / 180 : 0;
        return {views,center:new V(0,-.014,0),height:.24,width:.20,roll};
      }
      if (foot && t.id.startsWith('flat_foot_lateral_')) {
        const lateral = viewName === 'side' || viewName === 'outside';
        return {views:{...views,high:[0,4,-.04]},center:new V(),height:lateral ? .094 : viewName==='high' ? .105 : .156,
          width:lateral ? .147 : viewName==='high' ? .16 : .13,
          roll:lateral ? (viewName === 'side' ? 1 : -1)*Math.PI/2 : viewName === 'front' ? 22*Math.PI/180 : 0};
      }
      // Look along the beam: only the foot turns. The sole diagram sits at the right.
      if (foot && ankleMoves[t.id]) return {views,center:new V(.033,.002,0),height:.15,width:.165};
      if (foot) {
        // Align the long axis of the web observation model to the displayed film.
        const roll = viewName === 'front' ? 22 : viewName === 'angle' ? 18 : 0;
        return {views,center:new V(),height:.232,width:.135,roll:roll * Math.PI / 180};
      }
      // Lay the leg on its lateral side: knee at screen left, detector below.
      if (t.id === 'ankle_lat_position' && viewName === 'front') return {views,center:new V(-.012,.012,0),height:.135,width:.178,roll:Math.PI/2};
      if (kind === 'knee' && ankleMoves[t.id]) return t.id === 'kap_fibula' ? {views,center:new V(-.004,-.012,0),height:.120,width:.100}
        : ankleMoves[t.id].side ? {views,center:new V(0,-.010,-.022),height:.110,width:.125} : {views,center:new V(.018,-.010,0),height:.105,width:.135};
      if (ankleMoves[t.id]) return {views,center:new V(0,ankleMoves[t.id].type === 'turn' ? -.013 : -.012,0),height:.125,width:.115};
      if (ankle) return {views,center:new V(0,.004,0),height:.178,width:.128};
      if (t.straightFingers) return {views,handUp:true,center:new V(.008,-.069,.032),height:.119,width:.095}; // straight fingers reach higher
      if (hand) return {views,handUp:true,center:new V(.008,-.063,.032),height:.11,width:.095};
      if (wrist) return {views,handUp:true,center:new V(),height:.046,width:.045};
      if (forearm) return t.side ? {views,center:new V(0,.022,.045),height:.33,width:.30} : {views,center:new V(-.004,-.022,0),height:.345,width:.25};
      if (upperArm) return t.side ? {views,center:new V(.040,-.010,0),height:.385,width:.36} : {views,center:new V(.012,-.006,0),height:.375,width:.29};
      if (shoulder) return {views,center:new V(.026,-.015,0),height:wide ? .118 : .090,width:.117};
      if (elbow) return {views,center:new V(0,.003,0),height:wide ? .088 : .060,width:wide ? .090 : .064};
      return { views, center:new V(0,.004,0), height:wide ? .111 : .086, width:wide ? .100 : .085 };
    }

    const footBones = Object.create(null);
    // Rigid sagittal-plane teaching poses. Local y points to toes, z upward.
    // Pivot positions and translations are in mesh mm, not patient measurements.
    const archPose = {
      calcaneus:[-84,-23,-8,0,0], talus:[-65,15,-15,1,-5],
      navicular:[-26,25,-5,4,-14], 'cuboid bone':[-32,8,1,4,-7],
      'medial cuneiform bone':[-7,15,5,6,-13],
      'intermediate cuneiform bone':[-12,20,4,6,-12],
      'lateral cuneiform bone':[-19,15,3,5,-10],
      metatarsal1:[50,-20,13,12,0], metatarsal2:[45,-21,12,12,0],
      metatarsal3:[38,-21,10,11,0], metatarsal4:[29,-22,8,10,0],
      metatarsal5:[13,-25,6,8,0]
    };
    let archAmount=0;
    function poseArch(amount) {
      if (archAmount===amount) return;
      archAmount=amount;
      previousAngle=undefined;
      for (const [name,m] of Object.entries(footBones)) {
        const pose=archPose[name];
        if (!pose) {
          // Phalanges travel with the corresponding metatarsal head.
          m.position.y=archPose['metatarsal'+name[3]][3]*amount/1000;
          continue;
        }
        const [y,z,degrees,dy,dz]=pose;
        const pivot=new V(0,y/1000,z/1000);
        m.rotation.x=degrees*amount*Math.PI/180;
        m.position.set(0,(y+dy*amount)/1000,(z+dz*amount)/1000)
          .sub(pivot.applyQuaternion(m.quaternion));
      }
    }
    function update(t,u,layer,motion) {
      if (foot) poseArch(t.arch || 0);
      group.visible = true;
      labels.removeAttribute('hidden');
      if (hand) {
        // Camera looks from -Z. Positive Y rotation lifts the radial (+X) edge.
        const f=Math.max(0,Math.min(1,(u-.25)/.50));
        angle=(t.handStart+(t.handTarget-t.handStart)*f*f*(3-2*f))*Math.PI/180;
        // Keep the opposite edge supported when the ulnar side is raised.
        const pivot=new V(t.handStart < 0 ? .040 : -.026,-.053,.025);
        leg.rotation.y=angle;
        leg.position.copy(pivot).sub(pivot.clone().applyQuaternion(leg.quaternion));
      }
      const compare = t.id === 'klat_posterior';
      const video = document.body.dataset.guided === 'true';
      const mix = Math.min(1,layer/50);
      const isolate = Math.max(0,layer/50-1);
      active = t.focus[u < .25 ? 0 : u < .75 ? 1 : 2];
      for (const bone of objects) {
        const k = bone.userData.kind;
        const mat = bone.material;
        const focus = active === k;
        const windowTibia = (compare || ankleMoves[t.id]?.type === 'turn' || t.id === 'klat_distal') && k === 'tibia';
        const dim = windowTibia || (!video && !focus && active !== 'all' && isolate > 0);
        mat.color.setHex(0xf4e8cc).lerp(new T.Color(info[k].color),mix);
        if (video && !focus && active !== 'all') mat.color.multiplyScalar(1-.46*isolate);
        mat.emissive.copy(mat.color);
        mat.emissiveIntensity = .025 + (focus ? .065 * isolate : 0);
        if (mat.transparent !== dim) { mat.transparent = dim; mat.needsUpdate = true; }
        mat.opacity = windowTibia ? (video ? .65 : .52) : dim ? 1-.82*isolate : 1;
        mat.depthWrite = !dim;
        bone.renderOrder = dim ? 1 : 0;
      }
      arrow.visible = ['apBeam','apCenter','latBeam'].includes(t.demo);
      if (arrow.visible) {
        const lateral = t.demo === 'latBeam';
        const length = .126 + u * .036;
        // Right hip AP: 2.5 cm distal to the midpoint of the ASIS and the symphysis on this bone.
        if (hip && !leftHip) arrow.position.set(.001,.010,.087);
        else arrow.position.set(hip ? .024 : lateral ? .087 : 0, hip ? -.013 : -.003, lateral ? 0 : .087);
        arrow.setDirection(lateral ? new V(-1,0,0) : new V(0,0,-1));
        arrow.setLength(length,.014,.010);
        shaft.scale.y = length-.014;
        shaft.position.y = shaft.scale.y / 2;
      }
      if (kind === 'knee' && !ankleMoves[t.id] && ankleMoves[motionTopic?.id]) poseAnkle(null,0,0);
      if ((kind === "knee" && !ankleMoves[t.id]) || pelvis || (hip && !leftHip)) correct(t,u,motion);
      if (ankle || foot || leftHip || arm || (kind === 'knee' && ankleMoves[t.id])) correctAnkle(t,u,motion,layer);
    }

    // Test the nearest bone at the projected landmark, including oblique and
    // free rotations. If it is covered try another point on the same bone.
    const ray = new T.Raycaster();
    const previousView = new T.Matrix4(), previousProjection = new T.Matrix4();
    let previousSize = '', previousAngle;
    function projectLandmarks(camera,w,h) {
      if (previousView.equals(camera.matrixWorld) && previousProjection.equals(camera.projectionMatrix)
          && previousSize === w+'x'+h && previousAngle === angle) return;
      previousAngle = angle;
      previousView.copy(camera.matrixWorld);
      previousProjection.copy(camera.projectionMatrix);
      previousSize = w+'x'+h;
      for (const [kind,bone] of Object.entries(info)) {
        bone.point = null;
        if (motionTopic?.id === 'pap_rotation' || ['sole','beam','hip','arm','flatBeam','flatTurn','flatContact'].includes(ankleMoves[motionTopic?.id]?.type)) continue; // these views need room, not bone names
        for (const anchor of bone.anchors) {
          const mat = foot ? footBones[kind].matrixWorld : arm ? arm.mesh[kind].matrixWorld : femurPivots[kind] ? femurPivots[kind].children[0].matrixWorld
            : footPivot && (kind === 'talus' || kind === 'calcaneus') ? footPivot.children[0].matrixWorld : leg.matrixWorld;
          const p = anchor.clone().applyMatrix4(mat).project(camera);
          const x = (p.x+1)*w/2, y = (1-p.y)*h/2;
          if (x<8 || x>w-8 || y<12 || y>h-12 || Math.abs(p.z)>1) continue;
          ray.setFromCamera(p,camera);
          if (ray.intersectObjects(objects,false)[0]?.object.userData.kind !== kind) continue;
          bone.point = {x,y};
          break;
        }
      }
    }
    function annotate(camera, w, h) {
      if (!group.visible || !w || !h) return;
      projectLandmarks(camera,w,h);
      const small = w < 380 || h < 310;
      const dx = pelvis ? (small ? 28 : 34) : foot ? (small ? 36 : 42) : wrist || shoulder ? (small ? 28 : 34) : small ? 22 : 27, dy = h < 205 ? 10 : small ? 11 : 13;
      const pitch = dy*2 + (h < 205 ? 3 : 6);
      // A paused player straddles the centre divider. Reserve the same space
      // during playback so that a pause never makes the leaders jump.
      const split = document.body.dataset.guided === 'true' && w < window.innerWidth * .75;
      const inset = split ? playButton.offsetWidth / 2 + 9 : 10;
      const sides = [[], []];
      const singleBone = foot && motionTopic?.panelView && document.body.dataset.guided === 'true' && !labels.closest('dialog');
      guides.remove();
      const show = motionTopic?.id === 'klat_posterior' && camera.matrixWorld.elements[8] > .99999;
      for (const g of labels.children) {
        const kind = g.dataset.bone;
        const b = info[kind];
        if ((singleBone && kind !== active) || !b.point || (show && (kind === 'femur' || kind === 'fibula'))) {
          g.style.display = 'none';
          continue;
        }
        const {x,y} = b.point;
        g.style.display = '';
        const toward = Math.abs(x-w/2)>w*.035 ? Math.sign(x-w/2) : b.side;
        sides[toward > 0 ? 1 : 0].push({g,x,y,kind});
      }
      sides.forEach((items,i) => {
        const sign = i ? 1 : -1;
        const tx = w/2+sign*Math.min(w/2-dx-inset, Math.max(w*.32, Math.min(h*.36, 219)));
        let prev = dy + (document.body.dataset.guided === "true" ? (h < 205 ? 32 : 41) : 8);
        for (const [idx,{g,x,y,kind}] of items.sort((a,b)=>a.y-b.y).entries()) {
          const ty = singleBone ? Math.max(prev,h*.22) : Math.min(h-dy-46-(items.length-idx-1)*pitch,Math.max(y,prev));
          prev = ty+pitch;
          const [path,dot,box,text] = g.children;
          g.classList.toggle('is-focus',kind===active);
          path.setAttribute('d','M'+x+' '+y+' L'+(tx-sign*(dx+12))+' '+ty+' H'+tx);
          dot.setAttribute('cx',x); dot.setAttribute('cy',y);
          box.setAttribute('x',tx-dx); box.setAttribute('y',ty-dy);
          box.setAttribute('width',dx*2); box.setAttribute('height',dy*2);
          text.setAttribute('x',tx); text.setAttribute('y',ty);
          text.setAttribute('font-size',small ? 12 : 14);
        }
      });
      if (show) {
        const pts = posterior(angle).map(p=>{
          const v=p.clone().applyMatrix4(leg.matrixWorld).project(camera);
          return [(v.x+1)*w/2,(1-v.y)*h/2];
        });
        const together = Math.abs(pts[0][0]-pts[1][0]) < .5;
        guides.dataset.gap = (pts[0][0]-pts[1][0]).toFixed(3);
        guides.innerHTML = pts.map(([x,y],i)=>{
          const color = together ? '#38d6b2' : i ? '#34c9ef' : '#ffa534';
          const ty = Math.max(26, Math.min(h-48,pts[0][1]+(i ? 1 : -1)*Math.min(70,h*.19)));
          // Keep the lateral condyle tag clear of the moving fibular head.
          const shift = i && !together && h < 470 ? 61 : 0;
          const tx = Math.min(w-30-inset,Math.max(38,x+shift));
          const name = together ? '後緣重疊' : i ? '外髁' : '內髁';
          const r = together ? 35 : 23;
          return '<g style="--guide-line:'+color+'"><path style="stroke-width:2.5" d="M'+x+' '+(pts[0][1]-h*.09)+' V'+(pts[0][1]+h*.09)+'"/><path stroke-dasharray="4 3" d="M'+x+' '+y+' L'+tx+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="4"/>'+
            (together && i ? '' : '<rect x="'+(tx-r)+'" y="'+(ty-12)+'" width="'+(2*r)+'" height="24" rx="5"/><text font-size="13" text-anchor="middle" x="'+tx+'" y="'+(ty+5)+'">'+name+'</text>')+'</g>';
        }).join('');
        // Project the proximal fibula from the same rotated mesh as the condyles.
        const head = local(-106,-65,347).applyMatrix4(leg.matrixWorld).project(camera);
        const x = (head.x+1)*w/2, y = (1-head.y)*h/2;
        const r = Math.abs(.014 * camera.projectionMatrix.elements[0] * w / 2);
        const tx = Math.min(w-32-inset,x+r+47);
        const ty = Math.min(h-26,y+Math.min(r+12, h*.13));
        guides.insertAdjacentHTML('beforeend','<g data-fibula-head="" style="--guide-line:#88abff">'+
          '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r+'" fill="none" stroke="#334caa" stroke-width="3"/>'+
          '<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r+'" fill="none" stroke="#cdf1ff" stroke-width="1.5" stroke-dasharray="5 3"/>'+
          '<path d="M'+(x+.7*r)+' '+(y+.7*r)+' L'+tx+' '+ty+'"/><rect x="'+(tx-28)+'" y="'+(ty-12)+'" width="56" height="24" rx="5"/>'+
          '<text x="'+tx+'" y="'+(ty+5)+'" text-anchor="middle" font-size="13">腓骨頭</text></g>');
        labels.append(guides);
      } else if (motionTopic && ['pap_rotation','pap_femur','hip_rotation'].includes(motionTopic.id)) {
        const id = motionTopic.id;
        const cx = w / 2;
        const badgeY = h - 42;
        let svg = '';
        if (id === 'pap_rotation') {
          const ok = Math.abs(angle) <= 0.02;
          // Read the side from the turned bones, so the caption cannot disagree with them.
          const height = x => new V(x,0,0).applyQuaternion(leg.quaternion).z;
          const rightDown = height(-.1) < height(.1);
          const color = ok ? '#38d6b2' : '#ffbf59';
          const text = ok ? '骨盆對稱 · 兩側 ASIS 等高 ✓'
            : rightDown ? '右閉孔窄（右側靠床）→ 右側墊高 ↑'
            : '左閉孔窄（左側靠床）→ 左側墊高 ↑';
          const size = small ? 11.5 : 13, py = h - (w < 420 ? 84 : 70);
          const tag = (x, y, word, c) => {
            const bw = word.length * 13 + 14;
            return '<rect x="' + (x - bw / 2) + '" y="' + (y - 12) + '" width="' + bw + '" height="24" rx="5" style="stroke:' + c + '"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="13">' + word + '</text>';
          };
          // Name both obturator foramina. The narrow one is amber.
          for (const side of [-1, 1]) {
            const v = new V(side * .0395, -.038, .0145).applyMatrix4(leg.matrixWorld).project(camera);
            const x = (v.x + 1) * w / 2, y = (1 - v.y) * h / 2, c = !ok && rightDown === (side < 0) ? '#ffbf59' : '#38d6b2';
            const tx = Math.max(40, Math.min(w - 40, x + side * Math.min(w * .3, 150))), ty = y + (small ? -14 : 26);
            svg += '<path d="M' + x + ' ' + y + ' L' + tx + ' ' + ty + '" style="stroke:' + c + ';stroke-width:2"/><circle cx="' + x + '" cy="' + y + '" r="4.5" style="fill:' + c + '"/>' + tag(tx, ty, side < 0 ? '右閉孔' : '左閉孔', c);
          }
          if (!ok) {
            const ax = Math.max(40, Math.min(w - 40, cx + (rightDown ? -1 : 1) * Math.min(w * .36, 190))), ay = h * .30;
            svg += '<defs><marker id="rotArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:' + color + ';stroke:none"/></marker></defs>' +
              '<path d="M' + ax + ' ' + (ay - 14) + ' V' + (ay - 44) + '" style="stroke:' + color + ';stroke-width:3.5" marker-end="url(#rotArr)"/>' + tag(ax, ay, '墊高', color);
          }
          const bw = Math.min(w - 24, text.length * size + 28);
          svg += '<rect data-caption="" x="' + (cx - bw / 2) + '" y="' + (py - 14) + '" width="' + bw + '" height="28" rx="14" style="fill:rgba(8,14,24,0.88);stroke:' + color + ';stroke-width:1.5"/>' +
            '<text x="' + cx + '" y="' + (py + 4) + '" text-anchor="middle" font-size="' + size + '" font-weight="600" style="fill:' + color + '">' + text + '</text>';
        } else {
          const isPelvis = id === 'pap_femur';
          const ok = angle > 0.05 && angle <= 0.48;
          const over = angle > 0.48;
          const color = ok ? '#38d6b2' : '#ffbf59';
          const text = over ? '內旋過頭（現場看髕骨）→ 往外退回'
            : ok ? (isPelvis ? '雙腿內旋 15°–20° · 股骨頸展開 ✓' : '整腿內旋 15°–20° · 股骨頸展開 ✓')
            : '內旋不足（小轉子突出）→ 整腿內轉';
          const fy = isPelvis ? h * 0.54 : h * 0.58;
          // The player is always dark, whatever the page theme. The outline keeps the word readable over bone.
          const ink = document.body.dataset.guided === 'true' || document.documentElement.dataset.theme === 'dark'
            ? 'fill:' + color + ';paint-order:stroke;stroke:#08111c;stroke-width:3.5px;stroke-linejoin:round' : 'fill:#0a1422';
          const drawArc = (x1, y1, qx, qy, x2, y2, midLabel) =>
            '<path d="M' + x1 + ' ' + y1 + ' Q' + qx + ' ' + qy + ' ' + x2 + ' ' + y2 + '" style="fill:none;stroke:' + color + ';stroke-width:3.2" marker-end="url(#rotArr)"/>' +
            (midLabel ? '<text x="' + qx + '" y="' + (qy + 16) + '" text-anchor="middle" font-size="' + (small ? 11 : 12.5) + '" font-weight="600" style="' + ink + '">' + midLabel + '</text>' : '');
          svg = '<defs><marker id="rotArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">' +
            '<path d="M0,1 L7,4 L0,7 Z" style="fill:' + color + ';stroke:none"/></marker></defs>';
          if (isPelvis) {
            const dx = Math.min(w * 0.28, 128);
            const r = small ? 28 : 36;
            // Right leg on screen-left rotates toward midline (+X), left leg on screen-right rotates toward midline (-X)
            // Over-rotation turns back the other way.
            const s = over ? -r : r, word = over ? '退回' : '內轉';
            svg += drawArc(cx - dx - s, fy, cx - dx, fy + 22, cx - dx + s, fy, word);
            svg += drawArc(cx + dx + s, fy, cx + dx, fy + 22, cx + dx - s, fy, word);
          } else {
            // Right hip: lateral is screen-left, medial/midline is screen-right
            const hx = cx - Math.min(w * 0.06, 26);
            const r = small ? 36 : 48;
            svg += over ? drawArc(hx + r, fy, hx, fy + 26, hx - r, fy, '略退回')
              : drawArc(hx - r, fy, hx, fy + 26, hx + r, fy, ok ? '內旋 15°–20°' : '整腿內轉');
          }
          const bw = Math.min(w - 24, small ? 255 : 296);
          svg += '<rect data-caption="" x="' + (cx - bw / 2) + '" y="' + (badgeY - 14) + '" width="' + bw + '" height="28" rx="14" fill="rgba(8,14,24,0.88)" stroke="' + color + '" stroke-width="1.5"/>' +
            '<text x="' + cx + '" y="' + (badgeY + 4) + '" text-anchor="middle" font-size="' + (small ? 11.5 : 13) + '" font-weight="600" fill="' + color + '">' + text + '</text>';
        }
        guides.innerHTML = svg;
        guides.dataset.turn = angle.toFixed(3);
        labels.append(guides);
      } else if (foot && motionTopic?.showArch) {
        // Project identical anatomical landmarks before/after rigid bone movement.
        const trace = moved => [
          ['calcaneus',-46,-84,-23],['navicular',-31,-27,14],
          ['medial cuneiform bone',-24,-3,0],['metatarsal1',-8,50,-20]
        ].map(([bone,x,y,z])=>{
          const v=new V(x/1000,y/1000,z/1000)
            .applyMatrix4(moved?footBones[bone].matrixWorld:leg.matrixWorld).project(camera);
          return [(1+v.x)*w/2,(1-v.y)*h/2];
        });
        const path=([a,b,c,d])=>'M'+a+' Q'+b+' '+[(b[0]+c[0])/2,(b[1]+c[1])/2]+' Q'+c+' '+d;
        const now=trace(true);
        guides.dataset.arch=archAmount.toFixed(3);
        guides.innerHTML='<path d="'+path(trace(false))+'" style="fill:none;stroke:#fff;stroke-width:2.5;stroke-dasharray:5 4"/>'+
          '<path d="'+path(now)+'" style="fill:none;stroke:#ffbd55;stroke-width:3"/>'+
          '<circle cx="'+now[1][0]+'" cy="'+now[1][1]+'" r="4" style="fill:#ffbd55;stroke:#152535"/>'+
          '<text x="'+w/2+'" y="'+(h*.76)+'" text-anchor="middle" style="font-size:13px;fill:#ffcb79;stroke:#142233;stroke-width:3;paint-order:stroke">虛線為原足弓 · 橘線為目前足弓</text>';
        labels.append(guides);
      } else if (motionTopic && ankleMoves[motionTopic.id]) {
        guides.innerHTML = ankleGuides(ankleMoves[motionTopic.id],camera,w,h,small);
        labels.append(guides);
      }
      App.hideOverlaps(labels,motionTopic?.id,w,h);
    }
    function ankleGuides(move,camera,w,h,small) {
      const {value,phase} = ankleState;
      const foot = w < 420 ? 84 : 70; // a narrow caption wraps to two lines
      const ok = Math.abs(value-move.to) < (move.tol || .5);
      const color = ok || move.ends ? '#38d6b2' : '#ffbf59';
      const screen = p => { const v = p.clone().applyMatrix4(leg.matrixWorld).project(camera); return [(v.x+1)*w/2,(1-v.y)*h/2]; };
      const line = (x1,y1,x2,y2,c,width,dash) => '<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" style="fill:none;stroke:'+c+';stroke-width:'+width+(dash ? ';stroke-dasharray:'+dash : '')+'"/>';
      const tag = (x,y,text,c) => {
        const bw = text.length*13+14;
        return '<rect x="'+(x-bw/2)+'" y="'+(y-12)+'" width="'+bw+'" height="24" rx="5" style="stroke:'+c+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="13">'+text+'</text>';
      };
      const text = ok && !(move.ends && phase) ? move.text[0]+(move.ends ? '' : ' ✓') : phase ? move.text[Math.min(phase,move.text.length-1)] : move.first;
      const size = small ? 11.5 : 13;
      const bw = Math.min(w-24,text.length*size+28);
      let svg = '<defs><marker id="ankleArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:'+color+';stroke:none"/></marker></defs>';
      const arrowPath = d => '<path data-ankle-turn="" d="'+d+'" style="fill:none;stroke:'+color+';stroke-width:3" marker-end="url(#ankleArr)"/>';
      if (move.type.startsWith('flat')) {
        guides.dataset.flatMotion = value.toFixed(2);
      } else if (move.type === 'turn') {
        const span = k => ankleBand[k].map(screen).reduce(([lo,hi],[x])=>[Math.min(lo,x),Math.max(hi,x)],[Infinity,-Infinity]);
        const [t0,t1] = span('tibia'), [f0,f1] = span('fibula');
        const y = screen(new V(0,bandY,0))[1];
        const lo = Math.max(t0,f0), hi = Math.min(t1,f1);
        // The bar is the fibula. Its orange or green part lies over the tibia.
        svg += line(f0,y,f1,y,'#8eb7fa',7)+(hi > lo ? line(lo,y,hi,y,color,7) : '');
        if (move.side) {
          const mid = (t0+t1)/2;
          svg += line(t0,y-20,t0,y+20,'#cdf1ff',1.5)+line(t1,y-20,t1,y+20,'#cdf1ff',1.5)+line(mid,y-26,mid,y+26,'#cdf1ff',1.5,'4 3')+tag(mid-46,y-34,'脛骨中線','#cdf1ff');
        } else {
          const edge = f0 < t0 ? t0 : t1;
          svg += line(edge,y-26,edge,y+26,'#cdf1ff',1.5,'4 3');
        }
        guides.dataset.share = Math.max(0,(hi-lo)/(f1-f0)).toFixed(3);
        guides.dataset.fibula = (((f0+f1)/2-t0)/(t1-t0)).toFixed(3);
        if (phase) {
          // The near side of the leg moves to screen right during internal rotation.
          const inward = value === move.to ? move.from[phase-1] < move.to : value < move.to;
          const cx = w/2, r = Math.min(w*.15,58), ay = h-foot-16, dir = inward ? 1 : -1;
          svg += arrowPath('M'+(cx-dir*r)+' '+(ay-8)+' Q'+cx+' '+(ay+16)+' '+(cx+dir*r)+' '+(ay-8));
        }
      } else if (move.type === 'arm') {
        svg += arm.guides(move,ankleState,ok,{camera,w,h,small,floor:h-foot,color,line,tag,arrowPath,data:guides.dataset,guided:document.body.dataset.guided === 'true'});
      } else if (move.type === 'hip') {
        const femurMat = femurPivots.femur.children[0].matrixWorld;
        const at = p => { const v = p.clone().applyMatrix4(femurMat).project(camera); return [(v.x+1)*w/2,(1-v.y)*h/2]; };
        const pts = Object.fromEntries(Object.entries(hipMarks).map(([k,p])=>[k,at(p)]));
        // How far each trochanter lies along the picture, for the tests and the labels.
        guides.dataset.value = value.toFixed(3);
        guides.dataset.gap = (pts.lesser[0]-pts.greater[0]).toFixed(1);
        // Distance of the outer trochanter from the femoral axis. Positive is lateral.
        const [n1,n2] = [0,-.30].map(d=>at(new V(.0377,-.0204,.0094).addScaledVector(femurAxis,d)));
        guides.dataset.side = (((pts.outer[0]-n1[0])*(n2[1]-n1[1])-(pts.outer[1]-n1[1])*(n2[0]-n1[0]))/Math.hypot(n2[0]-n1[0],n2[1]-n1[1])).toFixed(1);
        const names = {hlat_choose:[], hlat_cross_leg:['head'], hlat_frog_flex:['outer'], hlat_cross_rot:['greater','head'], hlat_cross_beam:['greater','lesser']}[motionTopic.id] || ['head','greater','lesser'];
        // This bone model does not show the trochanter shift of too little abduction.
        if (move.key === 'abd' && phase === 2 && !ok) names.length = 0;
        if (move.key === 'abd' && names.length) svg += line(...pts.head,...pts.lesser,'#cdf1ff',1.5,'4 3');
        if (move.key === 'flex') {
          const [a,b] = [.02,-.30].map(d=>at(new V(.0377,-.0204,.0094).addScaledVector(femurAxis,d)));
          svg += line(...a,...b,'#cdf1ff',1.5,'4 3');
        }
        if (move.key === 'beam') for (const k of names) svg += line(pts[k][0],pts[k][1]-h*.13,pts[k][0],pts[k][1]+h*.13,k === 'greater' ? '#ffbf59' : '#8eb7fa',2);
        const place = {head:[0,-30], outer:[50,-26], greater:[move.key === 'beam' ? -34 : 44,move.key === 'beam' ? -h*.13-10 : -24], lesser:[move.key === 'beam' ? 34 : 34,move.key === 'beam' ? h*.13+10 : 30]};
        for (const k of names) {
          const [x,y] = pts[k], c = k === 'greater' || k === 'outer' ? '#ffbf59' : k === 'lesser' ? '#8eb7fa' : '#cdf1ff';
          const tx = Math.max(40,Math.min(w-40,x+place[k][0])), ty = Math.max(56,Math.min(h-foot-30,y+place[k][1]));
          svg += line(x,y,tx,ty,c,1.5)+'<circle cx="'+x+'" cy="'+y+'" r="5" style="fill:'+c+'"/>'+tag(tx,ty,{head:'股骨頭',outer:'大轉子外緣',greater:'大轉子',lesser:'小轉子'}[k],c);
        }
        const inset = {flex:['從側面看',value], abd:['從腳端看',90-value], beam:['從上面看',value]}[move.key];
        if (inset) {
          // Thigh or beam against the table or the leg.
          const s = small ? 40 : 54, x0 = 16, y0 = (document.body.dataset.guided === 'true' ? 54 : 18)+s+16, a = inset[1]*Math.PI/180;
          svg += '<rect x="'+(x0-8)+'" y="'+(y0-s-24)+'" width="'+(s*2+20)+'" height="'+(s+36)+'" rx="8"/><text x="'+(x0+s+2)+'" y="'+(y0-s-8)+'" text-anchor="middle" font-size="12">'+inset[0]+'</text>';
          const bx = x0+s*.95;
          if (move.key === 'beam') svg += line(bx,y0,bx,y0-s+4,'#efd6ad',6)+line(bx-Math.sin(a)*s*.85,y0,bx,y0-Math.cos(a)*s*.85,color,3);
          else svg += line(x0,y0+4,x0+s*2,y0+4,'#8eb7fa',2)+line(bx,y0,bx+Math.cos(a)*s*.85,y0-Math.sin(a)*s*.85,color,6);
        }
      } else if (move.type === 'tilt') {
        const [m,l] = domeTops.map(screen);
        const base = h-foot-10;
        svg += line(m[0],m[1],m[0],base,'#ffa534',2,'5 3')+line(l[0],l[1],l[0],base,'#34c9ef',2,'5 3');
        svg += '<circle cx="'+m[0]+'" cy="'+m[1]+'" r="4" style="fill:#ffa534"/><circle cx="'+l[0]+'" cy="'+l[1]+'" r="4" style="fill:#34c9ef"/>';
        svg += line(w*.10,base,w*.72,base,'#8ba3b8',4)+tag(w*.17,base-18,'偵測板','#8ba3b8');
        guides.dataset.gap = (m[0]-l[0]).toFixed(3);
        if (phase) {
          const raise = move.from[phase-1] < move.to;
          const x = w*.20, y = raise ? base-66 : h*.17, d = raise ? -1 : 1;
          svg += arrowPath('M'+x+' '+(y-d*22)+' L'+x+' '+(y+d*22));
        }
      } else if (move.type === 'beam') {
        // Highest or lowest projected point of one group, in screen pixels.
        const edge = (pts,sign) => pts.map(screen).reduce((best,p)=>p[1]*sign > best[1]*sign ? p : best);
        const inset = document.body.dataset.guided === 'true' && w < window.innerWidth*.75 ? playButton.offsetWidth/2 : 0;
        const mark = (p,name,c,left,dy) => line(p[0]-w*.085,p[1],p[0]+w*.085,p[1],c,3)+tag(p[0]+(left ? -1 : 1)*(w*.085+name.length*6.5+12),p[1]+dy,name,c);
        if (move.side) {
          const m = edge(kneeEdge.medial,1), l = edge(kneeEdge.lateral,1);
          svg += ok ? mark(m,'下緣重疊',color,true,0) : mark(m,'內髁','#ffa534',true,m[1] > l[1] ? 10 : -10)+mark(l,'外髁','#34c9ef',true,m[1] > l[1] ? -10 : 10);
          guides.dataset.gap = (m[1]-l[1]).toFixed(3);
        } else {
          const f = edge(kneeEdge.front,-1), b = edge(kneeEdge.back,-1), tip = edge(kneeEdge.tip,-1);
          const x = (f[0]+b[0])/2, high = Math.min(f[1],b[1]), side = Math.max(34,Math.min(x,tip[0])-w*.115);
          f[0] = b[0] = x;
          svg += ok ? mark(f,'前後緣',color,false,0) : mark(f,'前緣','#ffa534',false,f[1] > b[1] ? 11 : -11)+mark(b,'後緣','#34c9ef',false,f[1] > b[1] ? -11 : 11);
          // Distance from the plateau to the tip of the fibular head.
          svg += line(side-9,high,side+9,high,color,2)+line(side-9,tip[1],side+9,tip[1],color,2)+line(side,high,side,tip[1],color,2)+line(side+9,tip[1],tip[0],tip[1],color,1.5,'4 3');
          svg += tag(Math.max(42,side-10),tip[1]+20,'腓骨頭',color);
          guides.dataset.gap = (f[1]-b[1]).toFixed(3);
          guides.dataset.drop = (tip[1]-high).toFixed(3);
        }
        // Side diagram: the bar is the joint surface, the arrow is the beam.
        const r = Math.min(w*.095,52), cx = w-inset-r-24, cy = h*.44, dir = move.side ? -1 : 1;
        const rad = (value-move.to)*1.6*Math.PI/180, dx = dir*r*Math.cos(rad), dy = r*Math.sin(rad);
        const note = (x,y,name,c) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="12" style="fill:'+(c || '#cdf1ff')+'">'+name+'</text>';
        svg += line(cx-r,cy+12,cx+r,cy+12,'#8ba3b8',5)+arrowPath('M'+(cx-dx)+' '+(cy-8+dy)+' L'+(cx+dx)+' '+(cy-8-dy));
        svg += note(cx,cy-r*.55-16,'射束',color)+note(cx-r,cy+34,move.side ? '外側' : '前')+note(cx+r,cy+34,move.side ? '內側' : '後')+note(cx,cy+34,move.side ? '髁' : '平台');
        svg += note(cx,cy-r*.55-38,'↑ 頭側');
        guides.dataset.beam = value.toFixed(2);
      } else if (move.type === 'sole') {
        const spans = rays[move.part].map(pts => pts.map(screen).reduce(([lo,hi,top],[x,y])=>[Math.min(lo,x),Math.max(hi,x),Math.min(top,y)],[Infinity,-Infinity,Infinity]));
        const y = move.part === 'head' ? Math.min(...spans.map(p=>p[2]))-12 : spans.reduce((sum,p)=>sum+p[2],0)/4;
        let over = 0, total = 0;
        for (const [lo,hi] of spans) { svg += line(lo,y,hi,y,'#8eb7fa',9); total += hi-lo; }
        for (let i=0;i<3;i++) {
          const lo = Math.max(spans[i][0],spans[i+1][0]), hi = Math.min(spans[i][1],spans[i+1][1]);
          if (hi > lo) { svg += line(lo,y,hi,y,color,9); over += hi-lo; }
        }
        svg += tag(Math.max(...spans.map(p=>p[1]))+36,y,'重疊處',color);
        guides.dataset.share = (over/total).toFixed(3);
        guides.dataset.sole = value.toFixed(2);
        // The sole seen end-on, great toe at screen left as in the bone view.
        const r = Math.min(w*.105,60), rad = value*Math.PI/180, cx = w*.81, base = h-foot-34;
        const px = value < 0 ? cx+r : cx-r, sx = value < 0 ? -1 : 1;
        const ex = px+sx*2*r*Math.cos(rad), ey = base-6-2*r*Math.abs(Math.sin(rad));
        svg += line(cx-r-8,base,cx+r+8,base,'#8ba3b8',4)+line(px,base-6,ex,ey,color,6);
        const side = (x,name) => '<text x="'+x+'" y="'+(base+19)+'" text-anchor="middle" font-size="12">'+name+'</text>';
        svg += side(cx-r,'拇趾側')+side(cx+r,'小趾側');
        if (phase && !ok) {
          const up = move.part === 'head' && value < move.to;
          const ax = value < 0 ? cx-r-2 : cx+r+2, ay = value > 45 ? base-r*.95 : base-2*r*Math.abs(Math.sin(rad))-30;
          svg += arrowPath('M'+ax+' '+(up ? ay+16 : ay-16)+' L'+ax+' '+(up ? ay-16 : ay+16));
        }
      } else {
        const x = w*.66, y = h*.66;
        svg += arrowPath('M'+x+' '+(y+28)+' Q'+(x+20)+' '+y+' '+x+' '+(y-28));
        guides.dataset.foot = value.toFixed(2);
      }
      return svg+'<rect data-caption="" x="'+(w-bw)/2+'" y="'+(h-foot)+'" width="'+bw+'" height="28" rx="14" style="fill:rgba(8,14,24,.88);stroke:'+color+';stroke-width:1.5"/>'+
        '<text x="'+w/2+'" y="'+(h-foot+19)+'" text-anchor="middle" font-size="'+size+'" font-weight="600" style="fill:'+color+'">'+text+'</text>';
    }
    function hide() {
      cancelAnimationFrame(motionFrame);
      motionTopic = null;
      group.visible = false;
      labels.setAttribute('hidden','');
    }
    return {supports,layout,update,annotate,hide};
  };
})(window.XrayApp);
