// Skull for the skull and sinus lessons. The head, jaw or beam moves, never the camera.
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
      rami:[[40,1456,99.2],[40,1468,97.2],[42,1483,94.4],[44,1498,90.2]].map(p => pair(...p)),
    };
    const pivot = at(0,1485,72), condyle = at(0,1506,95);
    // Chin position in the standard pose: OML level for the PA, IOML level for the lateral.
    const slope = p => Math.atan2(p.y-mark.ear.y,p.z-mark.ear.z)/rad;
    const base = {skull_pa:-slope(mark.canthus),skull_lateral:-slope(mark.infraorbital)};
    // Waters: OML 37 degrees from the plate. Caldwell: OML 15 degrees above level.
    Object.assign(base,{sinus_waters:base.skull_pa+53,sinus_caldwell:base.skull_pa+15,sinus_lateral:base.skull_lateral});

    // Degrees. yaw + turns the face to the patient's left, pitch + lifts the chin,
    // roll + leans the vertex to the left, beam + is caudal, jaw + opens the mouth. The lateral receptor is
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
    for (const key of ['rotation','tilt','tell','chin']) moves['sinus_lateral_'+key] = moves['skull_lateral_'+key];
    // Still chapters that point at something the bones hide or do not have.
    const stills = {
      skull_pa_marker:'paCenter',skull_pa_center:'paCenter',skull_pa_ridge:'ridges',
      skull_lateral_center:'latCenter',skull_lateral_planes:'planes',
      skull_lateral_sella:'sella',skull_lateral_roofs:'pairs',
      sinus_waters_marker:'sides',sinus_waters_center:'watersCenter',
      sinus_caldwell_marker:'sides',sinus_caldwell_center:'caldwellCenter',
      sinus_lateral_center:'sinusCenter',sinus_lateral_planes:'planes',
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
    const resting = {sinus_waters_sphenoid:{jaw:25}};
    const names = [
      ['額骨',at(30,1590,160)],['頂骨',at(60,1600,60)],['枕骨',at(30,1530,-10)],
      ['顳骨',at(66,1530,80)],['蝶骨',at(56,1528,118)],['顴骨',at(52,1503,148)],
      ['上顎',at(25,1482,162)],['下顎',at(30,1440,158)],
    ];

    let loaded = false, topic = null, examId = 'skull_pa', frame = 0;
    const shell = [], rows = {}; // skull outline at orbit level per exam, for the side margins
    let jaw = null;
    const state = {pose:{},phase:0,ok:true};
    const guides = document.createElementNS('http://www.w3.org/2000/svg','g');
    guides.setAttribute('data-skull-guides','');

    function supports(e) {
      if (e?.model !== 'skull') return false;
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
      for (const id of ['skull_pa','sinus_waters','sinus_caldwell']) {
        setPose({},id);
        const level = turn(mark.orbitSide[0]).y;
        rows[id] = shell.filter(p => Math.abs(turn(p).y-level) < .003);
      }
      shell.length = 0;
      loaded = true;
      return true;
    }

    const turn = p => p.clone().applyMatrix4(group.matrix);
    const chew = p => p.clone().applyMatrix4(jaw.matrix); // a landmark carried by the jaw

    function setPose(pose,id) {
      group.rotation.set(-(base[id]+(pose.pitch || 0))*rad,(pose.yaw || 0)*rad,-(pose.roll || 0)*rad,'YZX');
      group.position.copy(pivot).sub(pivot.clone().applyEuler(group.rotation));
      group.updateMatrix();
      jaw.rotation.x = (pose.jaw || 0)*rad;
      jaw.position.copy(condyle).sub(condyle.clone().applyEuler(jaw.rotation));
      jaw.updateMatrix();
      group.updateMatrixWorld(true);
    }

    function pose(move,fault,x) {
      const from = fault ? move.faults[fault-1] : move?.to || {}, to = move?.to || {}, now = {};
      for (const key of ['yaw','pitch','roll','beam','jaw']) now[key] = (from[key] || 0)+((to[key] || 0)-(from[key] || 0))*x;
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
      if (!move) return pose({to:resting[t.id]},0,0);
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
      labels.removeAttribute('hidden');
      correct(t,u,motion);
    }

    function layout(t) {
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
      const shown = names.map(([name,p]) => {
        const q = turn(p);
        if (q.clone().normalize().dot(view) < .35) return null;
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
      const head = (id,c) => '<marker id="'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:'+c+';stroke:none"/></marker>';
      let svg = '<defs>'+head('skullArr',color)+head('skullRay',cyan)+'</defs>';
      for (const key of ['yaw','pitch','roll','beam','jaw']) guides.dataset[key] = (now[key] || 0).toFixed(2);
      delete guides.dataset.offset;
      const kind = move?.show || still;
      const line = (list,i,c,size=3) => path(list.map(p => on(p[i])),c,size);

      if (kind === 'width' || kind === 'sides') {
        svg += word(w*.13,h*.10,'病人右側')+word(w*.87,h*.10,'病人左側');
        if (kind === 'width') {
          const level = turn(mark.orbitSide[0]).y, xs = rows[examId].map(p => turn(p).x), z = .1;
          const edges = [Math.min(...xs),Math.max(...xs)];
          const gaps = mark.orbitSide.map((p,i) => Math.abs(turn(p).x-edges[i])*1000);
          guides.dataset.offset = (gaps[0]-gaps[1]).toFixed(2);
          mark.orbitSide.forEach((p,i) => {
            const a = flat(new V(turn(p).x,level,z)), b = flat(new V(edges[i],level,z));
            const c = ok ? good : gaps[i] < gaps[1-i] ? amber : cyan;
            svg += path([a,b],c,4)+[a,b].map(q => path([[q[0],q[1]-10],[q[0],q[1]+10]],c,2.5)).join('');
          });
          if (phase && !ok) {
            // The face goes back towards the wide side.
            const dir = now.yaw < 0 ? 1 : -1, y = h-foot-20;
            svg += arrow('M'+(w/2-dir*44)+' '+y+' Q'+w/2+' '+(y+18)+' '+(w/2+dir*44)+' '+y);
          }
        }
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
      hide() { cancelAnimationFrame(frame); topic = null; group.visible = false; labels.setAttribute('hidden',''); },
    };
  };
})(window.XrayApp);
