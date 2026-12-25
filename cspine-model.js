// Neutral source geometry. Correction chapters move the bones or the beam, never the camera.
(function (App) {
  App.createCspineModel = function ({T,scene,decodeBase64,renderModel}) {
    const group = new T.Group();
    group.name = 'C1–T1 neutral reference';
    group.visible = false;
    scene.add(group);
    const labels = document.getElementById('cspineLabels');
    // The stage can start before exam data has downloaded, so decode on request.
    let loaded = false;
    const bones = [];
    const center = new T.Vector3(0,0,0);
    const oblique = (angle, sign) => {
      const rad = angle * Math.PI / 180;
      return [sign * 4 * Math.sin(rad),0,4 * Math.cos(rad)];
    };
    const views = {
      front:[0,0,4], side:[4,0,0], back:[0,0,-4], high:[0,3,3],
      rpo:oblique(45,1), lpo:oblique(45,-1),
    };
    views.angle = views.rpo;

    // Corrections, in degrees. The patient's left is +X, anterior is +Z, and the
    // receptor of the lateral is on the right. Angles are illustrative, not measured.
    const turnText = ['目標斜位，椎間孔打開','轉太少 → 往斜位再轉','轉太多 → 往正位退回'];
    const moves = {
      // + turns the front of the neck to the patient's left.
      cspine_ap_rotation: {type:'spin', from:[-22,22], to:0,
        text:['棘突在中線','棘突偏左：轉向右 → 往左轉回','棘突偏右：轉向左 → 往右轉回']},
      // Cephalad beam angle. The bones stay still.
      cspine_ap_beam: {type:'beam', from:[36,-2], to:17,
        text:['頭側角 15–20°，椎間隙打開','頭側角太大 → 減少角度','頭側角不足 → 增加角度']},
      // + carries the left (tube) side backwards.
      cspine_lat_rotation: {type:'pillar', from:[-17,17], to:0,
        text:['左右關節柱前後重疊','離板側偏前 → 往後轉回','離板側偏後 → 往前轉回']},
      // Side bending shared by the joints above T1. + leans towards the receptor.
      cspine_lat_tilt: {type:'bend', from:[26,-26], to:0,
        text:['左右關節柱等高','頭歪向板側 → 往離板側扶正','頭歪離板側 → 往板側扶正']},
      // Sagittal bending shared by the joints above T1. + tucks the chin.
      cspine_flex_safety: {type:'flex', from:[0], to:40,
        text:['做到能忍受的位置就停','中立位 → 自己慢慢低頭']},
      cspine_ext_safety: {type:'flex', from:[0], to:-30,
        text:['做到能忍受的位置就停','中立位 → 自己慢慢抬頭']},
      cspine_obl_under: {type:'turn', from:[20], to:45, text:turnText},
      cspine_obl_over: {type:'turn', from:[70], to:45, text:[turnText[0],turnText[2]]},
      cspine_obl_rotation: {type:'turn', from:[20,70], to:45, text:turnText},
    };
    const rad = Math.PI / 180, V = T.Vector3;
    const pivot = new V(0,0,.015);
    const guides = document.createElementNS('http://www.w3.org/2000/svg','g');
    guides.setAttribute('data-cspine-guides','');
    let topic = null, frame = 0, side = -1; // side: -1 RPO, +1 LPO
    const state = {value:0,phase:0};

    function supports(exam) {
      if (exam?.model !== 'cspine') return false;
      if (loaded) return true;
      const parts = window.XRAY_DATA.cspineParts;
      const source = window.XRAY_DATA.cspineAnatomy;
      if (parts?.length !== 8 || !source) return false;
      const data = decodeBase64(source);
      if (parts.reduce((sum,[,n,k])=>sum + 4 * (n+k),0) !== data.byteLength) return false;
      let offset = 0;
      for (const [name,n,k] of parts) {
        const raw = new Float32Array(data,offset,n);
        offset += n * 4;
        const indices = new Uint32Array(data,offset,k);
        offset += k * 4;
        const vertices = new Float32Array(n);
        // Keep the source relationships intact. BP3D uses mm, Z-up, Y posterior.
        for (let i=0; i<n; i+=3) {
          vertices[i] = raw[i] * .001;
          vertices[i+1] = (raw[i+2] - 1488) * .001;
          vertices[i+2] = (40 - raw[i+1]) * .001;
        }
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
        geometry.setIndex(new T.BufferAttribute(indices,1));
        geometry.computeVertexNormals();
        geometry.computeBoundingBox();
        const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color:0xf4e8cc,roughness:.72}));
        mesh.name = name;
        group.add(mesh);
        bones.push({mesh,anchor:geometry.boundingBox.getCenter(new T.Vector3()),...measure(vertices)});
      }
      labels.innerHTML = bones.map(({mesh}) =>
        '<g><path/><circle r="2.5"/><text text-anchor="middle" dy=".35em">'+mesh.name+'</text></g>').join('');
      loaded = true;
      return true;
    }

    // Landmarks on one vertebra: body, spinous tip and the back of each articular pillar.
    function measure(v) {
      const points = [];
      for (let i=0; i<v.length; i+=3) points.push(new V(v[i],v[i+1],v[i+2]));
      const back = list => list.reduce((a,p) => p.z < a.z ? p : a).clone();
      const middle = points.filter(p => Math.abs(p.x) < .009);
      const front = Math.max(...middle.map(p => p.z));
      const ys = middle.filter(p => p.z > front-.016).map(p => p.y);
      const bottom = Math.min(...ys), top = Math.max(...ys);
      return {
        bottom,top,body:new V(0,(bottom+top)/2,front-.008),tip:back(middle).setX(0),
        pillars:[1,-1].map(s => back(points.filter(p => p.x*s > .015 && p.x*s < .027))),
      };
    }

    function pose(move,value,phase) {
      state.value = value;
      state.phase = phase;
      const turn = !move ? 0 : move.type === 'turn' ? side*value : ['spin','pillar'].includes(move.type) ? value : 0;
      group.rotation.set(0,turn*rad,0);
      group.position.copy(pivot).sub(pivot.clone().applyEuler(group.rotation));
      const axis = move?.type === 'flex' ? new V(1,0,0) : new V(0,0,1);
      const step = (['bend','flex'].includes(move?.type) ? value : 0)*rad/(bones.length-1);
      let angle = 0, below = null;
      const at = new V();
      for (const bone of [...bones].reverse()) {
        if (below) {
          // Each vertebra leans on the disc below it.
          const disc = new V(0,(bone.bottom+below.top)/2,(bone.body.z+below.body.z)/2);
          at.add(disc.clone().sub(below.body).applyAxisAngle(axis,angle));
          angle += step;
          at.add(bone.body.clone().sub(disc).applyAxisAngle(axis,angle));
        } else at.copy(bone.body);
        bone.mesh.quaternion.setFromAxisAngle(axis,angle);
        bone.mesh.position.copy(at).sub(bone.body.clone().applyAxisAngle(axis,angle));
        below = bone;
      }
    }

    // Three phases. With two faults: criterion, fault one, fault two.
    // With one fault: the fault twice, then the correction.
    function correct(t,u,motion) {
      const move = moves[t.id];
      if (!move) {
        cancelAnimationFrame(frame);
        return pose(null,0,0);
      }
      const phase = u < .25 ? 0 : u < .75 ? 1 : 2;
      const single = move.from.length === 1, fault = single ? 1 : phase;
      const moving = single ? phase === 2 : phase > 0;
      const from = fault ? move.from[fault-1] : move.to;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const at = x => pose(move,from+(move.to-from)*(reduce ? Number(x > 0) : x*x*(3-2*x)),fault);
      cancelAnimationFrame(frame);
      if (motion !== undefined) return at(motion);
      at(0);
      if (!moving) return;
      const start = performance.now()+(single ? 150 : 850);
      frame = requestAnimationFrame(function step(now) {
        const x = Math.max(0,Math.min(1,(now-start)/1500));
        at(x);
        renderModel();
        if (x < 1) frame = requestAnimationFrame(step);
      });
    }

    function update(t,u,layer,motion) {
      group.visible = true;
      labels.removeAttribute('hidden');
      if (topic !== t) side = -1;
      topic = t;
      correct(t,u,motion);
    }

    function layout(t,name) {
      const move = moves[t.id];
      if (!move) return {views,center,height:.078,width:.062};
      const front = views.front;
      const bend = ['bend','flex'].includes(move.type); // leaves room for the arrow above the head
      const fit = {center:new V(0,bend ? .001 : -.008,0),height:bend ? .096 : .088,width:.075};
      if (move.type !== 'turn') return {views,...fit};
      // The camera stays with the beam. RPO and LPO turn the patient.
      if (['rpo','lpo','angle'].includes(name)) {
        side = name === 'lpo' ? 1 : -1;
        pose(move,state.value,state.phase);
      }
      return {views:{...views,rpo:front,lpo:front,angle:front},...fit};
    }

    function annotate(camera,width,height) {
      if (!width || !height) return;
      labels.setAttribute('viewBox','0 0 '+width+' '+height);
      const move = moves[topic?.id];
      for (const [i,{mesh,anchor}] of bones.entries()) {
        const guide = labels.children[i];
        const projected = anchor.clone().applyMatrix4(mesh.matrixWorld).project(camera);
        const x = (1+projected.x)*width/2, y = (1-projected.y)*height/2;
        guide.style.display = x<0 || y<12 || x>width || y>height-(move ? 96 : 12) ? 'none' : '';
        const tx = move ? width*(move.type === 'pillar' ? .06 : .94) : i%2 ? width*.18 : width*.82;
        guide.children[0].style.display = guide.children[1].style.display = move ? 'none' : '';
        guide.children[0].setAttribute('d','M'+x+' '+y+'H'+(i%2 ? tx+19 : tx-19));
        guide.children[1].setAttribute('cx',x);
        guide.children[1].setAttribute('cy',y);
        guide.children[2].setAttribute('x',tx);
        guide.children[2].setAttribute('y',y);
      }
      guides.innerHTML = move ? drawGuides(move,camera,width,height) : '';
      labels.append(guides);
    }

    function drawGuides(move,camera,w,h) {
      const {value,phase} = state;
      const ok = Math.abs(value-move.to) < .5;
      const color = ok ? '#38d6b2' : '#ffbf59', cyan = '#7fdcff', grey = '#8ba3b8';
      const project = p => { const v = p.clone().project(camera); return [(v.x+1)*w/2,(1-v.y)*h/2]; };
      const world = (bone,p) => p.clone().applyMatrix4(bone.mesh.matrixWorld);
      const bone = name => bones.find(b => b.mesh.name === name);
      const path = (points,c,size,extra='') => '<path d="M'+points.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')+'" style="fill:none;stroke:'+c+';stroke-width:'+size+extra+'"/>';
      const dash = ';stroke-dasharray:5 4';
      const dot = ([x,y],c) => '<circle cx="'+x+'" cy="'+y+'" r="4" style="fill:'+c+'"/>';
      const word = (x,y,text,c='#dfeaf3') => '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="12.5" style="fill:'+c+'">'+text+'</text>';
      const arrow = d => '<path data-cspine-arrow="" d="'+d+'" style="fill:none;stroke:'+color+';stroke-width:3" marker-end="url(#cspineArr)"/>';
      const foot = w < 420 ? 84 : 70;
      const back = move.to > (move.from[phase-1] ?? move.to) ? 1 : -1; // sign of the correction
      const swing = dir => arrow('M'+(w/2-dir*44)+' '+(h-foot-24)+' Q'+w/2+' '+(h-foot)+' '+(w/2+dir*44)+' '+(h-foot-24));
      let svg = '<defs><marker id="cspineArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:'+color+';stroke:none"/></marker></defs>';
      delete guides.dataset.offset;
      guides.dataset.value = value.toFixed(2);

      if (move.type === 'spin') {
        const level = ['C4','C5','C6','C7'].map(bone);
        const mid = level.map(b => project(world(b,b.body))), tips = level.map(b => project(world(b,b.tip)));
        svg += path(mid,cyan,2,dash)+tips.map((p,i) => path([[mid[i][0],p[1]],p],color,3)+dot(p,color)).join('');
        guides.dataset.offset = (level.reduce((sum,b) => sum+world(b,b.tip).x-world(b,b.body).x,0)*250).toFixed(2);
        svg += word(w*.13,h*.16,'病人右側')+word(w*.80,h*.16,'病人左側');
        if (phase) svg += swing(back);
      } else if (move.type === 'beam') {
        const a = bone('C5'), b = bone('C6');
        const disc = new V(0,(a.bottom+b.top)/2,(a.body.z+b.body.z)/2);
        const ray = angle => [.05,-.10].map(d => project(new V(0,disc.y-Math.tan(angle*rad)*d,disc.z+d)));
        if (!ok) svg += path(ray(move.to),cyan,1.6,dash);
        const [from,to] = ray(value);
        svg += arrow('M'+from.join(' ')+' L'+to.join(' '))+dot(project(disc),color);
        const plate = [.06,-.075].map(y => project(new V(0,y,disc.z-.106)));
        svg += path(plate,grey,4)+word(plate[0][0]-6,plate[0][1]-8,'偵測板',grey)+word(from[0]+16,from[1]+20,'射束',color);
        if (phase) {
          const x = from[0]-14, up = back < 0 ? -1 : 1; // a smaller angle lifts the tube
          if (!ok) svg += arrow('M'+x+' '+(from[1]-up*14)+' L'+x+' '+(from[1]+up*24));
        }
      } else if (move.type === 'pillar') {
        const level = ['C3','C4','C5','C6'].map(bone);
        const [left,right] = [0,1].map(i => level.map(b => world(b,b.pillars[i])));
        const l = left.map(project), r = right.map(project), warm = ok ? color : '#ffa534';
        svg += path(r,cyan,3)+r.map(p => dot(p,cyan)).join('')+path(l,warm,3)+l.map(p => dot(p,warm)).join('');
        guides.dataset.offset = (left.reduce((sum,p,i) => sum+p.z-right[i].z,0)*250).toFixed(2);
        const y = h*.17;
        svg += path([[w*.60,y],[w*.60+22,y]],warm,3)+word(w*.60+62,y+5,'離板側')+path([[w*.60,y+20],[w*.60+22,y+20]],cyan,3)+word(w*.60+62,y+25,'近板側');
        svg += word(w*.13,h*.16,'前')+word(w*.94,h*.16,'後');
        if (phase) svg += swing(back);
      } else if (move.type === 'bend') {
        const c3 = bone('C3'), [l,r] = c3.pillars.map(p => world(c3,p)), x = w*.14;
        const [pl,pr] = [l,r].map(project), warm = ok ? color : '#ffa534';
        svg += path([[x,h*.18],[x,h-foot-26]],grey,4)+word(x,h-foot-10,'偵測板',grey)+word(w*.84,h-foot-10,'管球側',grey);
        svg += path([pl,[x,pl[1]]],warm,2,dash)+dot(pl,warm)+path([pr,[x,pr[1]]],cyan,2,dash)+dot(pr,cyan);
        if (!ok) svg += path([[x+7,pl[1]],[x+7,pr[1]]],color,4);
        guides.dataset.offset = ((l.y-r.y)*1000).toFixed(2);
        // The head returns the opposite way to its lean: + is screen left.
        if (phase) svg += arrow('M'+(w/2+back*40)+' '+h*.16+' Q'+w/2+' '+(h*.16-16)+' '+(w/2-back*40)+' '+h*.16);
      } else if (move.type === 'flex') {
        // Seen from the tube side: the front of the neck is on the left.
        const level = ['C2','C3','C4','C5','C6','C7'].map(bone);
        svg += path(level.map(b => project(world(b,b.body))),cyan,2,dash);
        svg += level.map(b => dot(project(world(b,b.tip)),color)).join('');
        svg += word(w*.13,h*.16,'前')+word(w*.94,h*.16,'後');
        const [c2,c7] = [level[0],level.at(-1)];
        guides.dataset.offset = (world(c2,c2.tip).distanceTo(world(c7,c7.tip))*1000).toFixed(1);
        const dir = move.to > 0 ? -1 : 1; // flexion moves the head to the left
        if (!ok) svg += arrow('M'+(w/2-dir*30)+' '+h*.13+' Q'+(w/2+dir*12)+' '+(h*.13-10)+' '+(w/2+dir*44)+' '+(h*.13+10));
      } else {
        for (const [a,b] of [['C3','C4'],['C4','C5'],['C5','C6']]) {
          const top = bone(a), low = bone(b);
          const hole = project(world(top,new V(-side*.0125,(top.bottom+low.top)/2,.0205)));
          svg += '<ellipse cx="'+hole[0]+'" cy="'+hole[1]+'" rx="'+(w < 420 ? 8 : 11)+'" ry="'+(w < 420 ? 10 : 14)+'" style="fill:none;stroke:'+color+';stroke-width:2.2'+(ok ? '' : dash)+'"/>';
        }
        // Neck in cross-section, as on CT: tube at the top, receptor below.
        // The short bar points to the front of the neck.
        const r = Math.min(w*.07,34), cx = w*.14, cy = h-foot-r-36, turn = side*value*rad;
        const nose = d => [cx+d*Math.sin(turn),cy-d*Math.cos(turn)];
        svg += path([[cx-r-10,cy+r+8],[cx+r+10,cy+r+8]],grey,4)+'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" style="fill:rgba(20,36,54,.85);stroke:'+color+';stroke-width:2"/>';
        svg += path([nose(r*.3),nose(r+10)],color,4)+word(cx,cy+r+25,'偵測板',grey);
        if (phase && !ok) svg += swing(side*back);
      }
      const text = move.text[ok ? 0 : phase]+(ok ? ' ✓' : ''), size = w < 420 ? 11.5 : 13;
      const bw = Math.min(w-24,text.length*size+28);
      return svg+'<rect x="'+(w-bw)/2+'" y="'+(h-foot)+'" width="'+bw+'" height="28" rx="14" style="fill:rgba(8,14,24,.88);stroke:'+color+';stroke-width:1.5"/>'+
        '<text x="'+w/2+'" y="'+(h-foot+19)+'" text-anchor="middle" font-size="'+size+'" font-weight="600" style="fill:'+color+'">'+text+'</text>';
    }

    return {
      supports,update,annotate,layout,
      hide(){ cancelAnimationFrame(frame); topic = null; group.visible = false; labels.setAttribute('hidden',''); },
    };
  };
})(window.XrayApp);
