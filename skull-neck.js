// Soft tissue neck, AP and lateral: the neck below the skull, with its poses and drawings, for skull-model.js.
(function (App) {
  App.createNeckViews = function ({T,V,scene,decodeBase64,at,mark,base,turn}) {
    const AP = 'neck_soft_ap', LAT = 'neck_soft_lateral', owns = id => /^neck_soft_/.test(id || '');
    base[AP] = base[LAT] = base.skull_lateral+10; // chin slightly raised

    const group = new T.Group();
    group.name = 'BodyParts3D neck';
    group.visible = false;
    scene.add(group);
    const colors = {spine:0xf4e8cc,hyoid:0xf2bc8d,trachea:0x6acabd,chest:0x9fb4d6};
    const bones = [], loose = {}; // bones: C1 down to T1
    const spin = at(0,1420,70), nod = at(0,1480,72); // the turning axis, and where the head sits on C1

    // Degrees, as in skull-model.js: yaw + turns the whole patient to their left, pitch + lifts the chin,
    // roll + leans the head to the left. The lateral receptor is on the patient's right, as in the cervical
    // lesson, so the view from the tube matches the film. Fault sizes are illustrative, not measured.
    const moves = {
      neck_soft_ap_chin:{show:'neckChin',faults:[{pitch:-24}],to:{},
        text:['下巴稍微抬高，下顎離開氣道','下巴太低，下顎蓋住氣道 → 抬下巴']},
      neck_soft_ap_rotation:{show:'neckTurn',faults:[{yaw:-18},{yaw:18}],to:{},
        text:['棘突在中線，兩側等距','棘突偏左：轉向右 → 往左轉回','棘突偏右：轉向左 → 往右轉回']},
      neck_soft_ap_tilt:{show:'neckLean',faults:[{roll:-18},{roll:18}],to:{},
        text:['頸部是直的','頭歪向病人右側 → 扶正','頭歪向病人左側 → 扶正']},
      neck_soft_lateral_chin:{show:'neckJaw',faults:[{pitch:-28}],to:{},
        text:['下顎角離開頸椎','下巴太低，下顎角蓋住氣道 → 抬下巴']},
      neck_soft_lateral_rotation:{show:'neckPillar',faults:[{yaw:-17},{yaw:17}],to:{},
        text:['左右關節柱前後重疊','離板側偏前 → 往後轉回','離板側偏後 → 往前轉回']},
      neck_soft_lateral_tilt:{show:'neckHeight',faults:[{roll:-22},{roll:22}],to:{},
        text:['左右關節柱等高','頭歪向板側 → 往離板側扶正','頭歪離板側 → 往板側扶正']},
    };
    const stills = {
      neck_soft_ap_marker:'neckSides',neck_soft_ap_coverage:'neckField',neck_soft_ap_center:'neckCenter',neck_soft_ap_safety:'neckPoints',
      neck_soft_ap_breath:'neckPoints',neck_soft_ap_airway:'neckPoints',neck_soft_ap_exposure:'neckPoints',neck_soft_ap_foreign:'neckPoints',neck_soft_ap_review:'neckPoints',
      neck_soft_lateral_marker:'neckSides',neck_soft_lateral_coverage:'neckField',neck_soft_lateral_center:'neckCenter',neck_soft_lateral_safety:'neckPoints',
      neck_soft_lateral_shoulder:'neckPoints',neck_soft_lateral_prevertebral:'neckPoints',neck_soft_lateral_airway:'neckPoints',
      neck_soft_lateral_calcium:'neckPoints',neck_soft_lateral_review:'neckPoints',
    };

    function load() {
      if (bones.length) return true;
      const {neckParts:parts,neckAnatomy:source} = window.XRAY_DATA;
      if (parts?.length !== 13 || !source) return false;
      const data = decodeBase64(source);
      if (parts.reduce((sum,[,,n,k]) => sum+2*(n+k),0) !== data.byteLength) return false;
      let offset = 0;
      for (const [name,kind,n,k] of parts) {
        const raw = new Int16Array(data,offset,n);
        offset += n*2;
        const index = new Uint16Array(data,offset,k);
        offset += k*2;
        const xyz = new Float32Array(n), points = [];
        for (let i=0; i<n; i+=3) {
          const p = at(raw[i]/10,raw[i+2]/10,-raw[i+1]/10);
          p.toArray(xyz,i);
          points.push(p);
        }
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
        geometry.setIndex(new T.BufferAttribute(index,1));
        geometry.computeVertexNormals();
        const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color:colors[kind],roughness:.72}));
        mesh.name = name;
        group.add(mesh);
        if (kind === 'spine') bones.push({mesh,name:['C1','C2','C3','C4','C5','C6','C7','T1'][bones.length],...measure(points)});
        else loose[name] = {mesh,points};
      }
      return true;
    }

    // Landmarks on one vertebra: body, spinous tip and the back of each articular pillar, left first.
    function measure(points) {
      const back = list => list.reduce((a,p) => p.z < a.z ? p : a).clone(), middle = points.filter(p => Math.abs(p.x) < .009);
      const front = Math.max(...middle.map(p => p.z)), ys = middle.filter(p => p.z > front-.016).map(p => p.y), bottom = Math.min(...ys), top = Math.max(...ys);
      return {bottom,top,body:new V(0,(bottom+top)/2,front-.008),face:new V(0,(bottom+top)/2,front),tip:back(middle).setX(0),
        pillars:[1,-1].map(s => back(points.filter(p => p.x*s > .015 && p.x*s < .027)))};
    }

    // The neck shares a fifth of the nod and all of the side lean. The head sits on C1.
    function carry(head,pose,id) {
      group.rotation.set(0,(pose.yaw || 0)*T.MathUtils.DEG2RAD,0);
      group.position.copy(spin).sub(spin.clone().applyEuler(group.rotation));
      group.updateMatrix();
      const rad = T.MathUtils.DEG2RAD, last = bones.length-1, here = new V(), q = new T.Quaternion();
      const lean = share => new T.Quaternion().setFromEuler(new T.Euler(-(pose.pitch || 0)*.2*share*rad,0,-(pose.roll || 0)*share*rad));
      let below = null, step = 0;
      for (const bone of [...bones].reverse()) {
        if (below) {
          const disc = new V(0,(bone.bottom+below.top)/2,(bone.body.z+below.body.z)/2);
          here.add(disc.clone().sub(below.body).applyQuaternion(q));
          q.copy(lean(++step/last));
          here.add(bone.body.clone().sub(disc).applyQuaternion(q));
        } else here.copy(bone.body);
        bone.mesh.quaternion.copy(q);
        bone.mesh.position.copy(here).sub(bone.body.clone().applyQuaternion(q));
        bone.mesh.updateMatrix();
        below = bone;
      }
      const c3 = bones[2].mesh, tongue = loose['hyoid bone'].mesh;
      tongue.quaternion.copy(c3.quaternion);
      tongue.position.copy(c3.position);
      const seat = nod.clone().applyMatrix4(bones[0].mesh.matrix).applyMatrix4(group.matrix);
      head.quaternion.copy(group.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-(base[id]+(pose.pitch || 0))*rad,0,-(pose.roll || 0)*rad,'ZXY')));
      head.position.copy(seat).sub(nod.clone().applyQuaternion(head.quaternion));
      head.updateMatrix();
      group.updateMatrixWorld(true);
    }

    function layout(t,views) {
      const small = innerWidth < 660, kind = moves[t.id]?.show || stills[t.id];
      // Leaning shows the whole head; turning keeps the inner ends of the clavicles above the caption.
      if (kind === 'neckLean' || kind === 'neckHeight') return {views,center:new V(0,small ? -.07 : -.052,.02),height:small ? .255 : .2,width:.15};
      if (kind === 'neckTurn') return {views,center:new V(0,small ? -.15 : -.13,.02),height:small ? .22 : .172,width:.15};
      const depth = ['neckChin','neckCenter'].includes(kind) ? .012 : .02;
      return {views,center:new V(0,small ? -.128 : -.102,depth),height:small ? .2 : .148,width:.13};
    }

    const world = (bone,p) => p.clone().applyMatrix4(bone.mesh.matrixWorld);
    const ends = sign => { // the inner end of one clavicle
      const {mesh,points} = loose[(sign > 0 ? 'left' : 'right')+' clavicle'];
      return points.reduce((a,p) => p.x*sign < a.x*sign ? p : a).clone().applyMatrix4(mesh.matrixWorld);
    };
    const middle = (name,y) => { // the centre of a slice through the hyoid or the trachea
      const {mesh,points} = loose[name], near = y === undefined ? points : points.filter(p => Math.abs(p.y-y) < .004);
      return near.reduce((sum,p) => sum.add(p),new V()).multiplyScalar(1/near.length).applyMatrix4(mesh.matrixWorld);
    };

    function draw(kind,id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c}) {
      const {good,amber,cyan,warm,grey,white} = c, dash = ';stroke-dasharray:5 4', part = id.split('_').at(-1), lateral = id.startsWith(LAT);
      const bone = name => bones.find(b => b.name === name), body = name => world(bone(name),bone(name).body), face = name => world(bone(name),bone(name).face);
      const report = v => { guides.dataset.offset = v.toFixed(2); }, top = small ? h*.10+22 : h*.10, moving = phase && !ok;
      const sides = () => word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側'), ends2 = () => word(w*.09,top,'前')+word(w*.93,top,'後');
      const swing = dir => arrow('M'+(w/2-dir*44)+' '+(h-foot-24)+' Q'+w/2+' '+(h-foot)+' '+(w/2+dir*44)+' '+(h-foot-24));
      const pipe = y => middle('trachea',at(0,y,0).y), level = ['C3','C4','C5','C6'];
      let svg = '';
      if (kind === 'neckChin') {
        // From the patient's left: tube in front, receptor behind. The ray under the chin runs back to the neck.
        const wall = -.095, plate = [-.035,-.185].map(y => flat(new V(0,y,wall))), chin = turn(mark.chin), c4 = body('C4');
        report((chin.y-c4.y)*1000);
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        svg += arrow('M'+flat(new V(0,chin.y,.118)).join(' ')+' L'+flat(new V(0,chin.y,wall+.004)).join(' '),cyan)+dot(flat(chin),color,5);
        const a = flat(new V(0,chin.y,.118)), q = flat(c4), air = [body('C2'),body('C6')].map(p => flat(new V(0,p.y,wall)));
        svg += word(a[0]+4,a[1]-10,'射束',cyan,'start')+word(flat(chin)[0]+4,flat(chin)[1]+24,'下顎下緣',color,'start');
        svg += path([[air[0][0],flat(new V(0,chin.y,0))[1]],[air[0][0],air[1][1]]],color,7)+word(air[1][0]-(small ? 14 : 0),small ? plate[0][1]-26 : plate[1][1]+18,'粗線：露出的氣道',color)+dot(q,white)+word(q[0]+10,q[1]+5,'C4',white,'start');
        if (moving) { const p = flat(chin); svg += arrow('M'+(p[0]-20)+' '+(p[1]-24)+' Q'+(p[0]-30)+' '+(p[1]-44)+' '+(p[0]-22)+' '+(p[1]-66)); }
      } else if (kind === 'neckTurn') {
        const set = ['C4','C5','C6','C7'].map(bone), mid = set.map(b => flat(world(b,b.body))), tips = set.map(b => flat(world(b,b.tip)));
        report(set.reduce((sum,b) => sum+world(b,b.tip).x-world(b,b.body).x,0)*250);
        svg += path(mid,cyan,2,dash)+tips.map((p,i) => path([[mid[i][0],p[1]],p],color,3)+dot(p,color)).join('')+word(tips[0][0]+(now.yaw > 0 ? -10 : 10),tips[0][1]-9,'棘突',color,now.yaw > 0 ? 'end' : 'start');
        const t1 = flat(body('T1'));
        for (const s of [-1,1]) { const e = flat(ends(s)); svg += path([[t1[0],e[1]],e],white,2.5)+path([[e[0],e[1]-7],[e[0],e[1]+7]],white,2.5); }
        const e = flat(ends(1));
        svg += word(w*.86,e[1]+24,'胸鎖關節',white)+sides();
        if (moving) svg += swing(now.yaw < 0 ? 1 : -1);
      } else if (kind === 'neckLean') {
        const set = ['C2','C3','C4','C5','C6','C7','T1'].map(body), foot1 = set.at(-1);
        report((set[0].x-foot1.x)*1000);
        svg += path([flat(new V(foot1.x,set[0].y+.012,foot1.z)),flat(foot1)],cyan,2,dash)+path(set.map(flat),color,3.5)+set.map(p => dot(flat(p),color)).join('')+sides();
        if (moving) { const dir = now.roll > 0 ? -1 : 1, y = top-4; svg += arrow('M'+(w/2-dir*40)+' '+(y+6)+' Q'+w/2+' '+(y-12)+' '+(w/2+dir*40)+' '+(y+6)); }
      } else if (kind === 'neckJaw') {
        // How far the angle of the jaw stands clear of the front of the spine.
        const gonion = turn(mark.gonia[1]), fronts = ['C2','C3','C4','C5'].map(face), near = fronts.reduce((a,p) => Math.abs(p.y-gonion.y) < Math.abs(a.y-gonion.y) ? p : a);
        report((gonion.z-near.z)*1000);
        const a = flat(gonion), b = flat(new V(0,gonion.y,near.z));
        svg += path(['C2','C3','C4','C5','C6','C7'].map(n => flat(face(n))),cyan,2.5)+path([a,b],color,3)+dot(a,color,5)+word(a[0]-10,a[1]+20,'下顎角',color,'end')+word(flat(face('C6'))[0]+10,flat(face('C6'))[1]+5,'頸椎前緣',cyan,'start')+ends2();
        if (moving) { const p = on(mark.chin); svg += arrow('M'+(p[0]-10)+' '+(p[1]+14)+' Q'+(p[0]-26)+' '+(p[1]-8)+' '+(p[0]-20)+' '+(p[1]-32)); }
      } else if (kind === 'neckPillar') {
        const set = level.map(bone), [l,r] = [0,1].map(i => set.map(b => world(b,b.pillars[i]))), far = ok ? color : warm;
        report(l.reduce((sum,p,i) => sum+p.z-r[i].z,0)*250);
        svg += path(r.map(flat),cyan,3)+r.map(p => dot(flat(p),cyan)).join('')+path(l.map(flat),far,3)+l.map(p => dot(flat(p),far)).join('')+ends2();
        const y = top+22;
        svg += path([[w*.07,y],[w*.07+20,y]],far,3)+word(w*.07+26,y+4,'離板側',far,'start')+path([[w*.07,y+18],[w*.07+20,y+18]],cyan,3)+word(w*.07+26,y+22,'靠板側',cyan,'start');
        if (moving) svg += swing(now.yaw < 0 ? 1 : -1);
      } else if (kind === 'neckHeight') {
        // Facing the patient: the receptor is on the patient's right, on the left of the screen.
        const c3 = bone('C3'), [l,r] = c3.pillars.map(p => world(c3,p)), [pl,pr] = [l,r].map(flat), x = w*.12, far = ok ? color : warm;
        report((l.y-r.y)*1000);
        svg += path([[x,h*.2],[x,h-foot-30]],grey,4)+word(x,h*.2-9,'偵測板',grey)+word(w*.86,h*.2-9,'管球側',grey);
        svg += path([pl,[x,pl[1]]],far,2,dash)+dot(pl,far)+path([pr,[x,pr[1]]],cyan,2,dash)+dot(pr,cyan)+path([[x+7,pl[1]],[x+7,pr[1]]],color,5);
        if (moving) { const dir = now.roll > 0 ? -1 : 1, y = top+8; svg += arrow('M'+(w/2-dir*40)+' '+(y+10)+' Q'+w/2+' '+(y-8)+' '+(w/2+dir*40)+' '+(y+10)); }
      } else if (kind === 'neckField') {
        const roof = lateral ? turn(at(0,1500,110)).y : turn(mark.lowerTeeth).y, floor = body('T1').y-.012, half = lateral ? .062 : .055, mid = lateral ? .03 : 0;
        const box = [[-1,roof],[1,roof],[1,floor],[-1,floor],[-1,roof]].map(([s,y]) => flat(lateral ? new V(0,y,mid-s*half) : new V(s*half,y,0)));
        svg += path(box,cyan,2.5,dash)+word((box[0][0]+box[1][0])/2,box[0][1]-9,lateral ? '顱底' : '咽喉',cyan)+word((box[2][0]+box[3][0])/2,box[2][1]+18,lateral ? '頸根部' : '近端氣管',cyan);
      } else if (kind === 'neckCenter') {
        const c4 = body('C4');
        if (lateral) {
          const q = flat(new V(0,c4.y,c4.z+.022)), p = flat(c4);
          svg += path([[q[0]-26,q[1]],[q[0]+26,q[1]]],good,2.5)+path([[q[0],q[1]-26],[q[0],q[1]+26]],good,2.5)+'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="10" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(p,white)+word(p[0]+10,p[1]+5,'C4',white,'start')+word(q[0]-30,q[1]+5,'中心',good,'end')+ends2();
        } else {
          const wall = -.095, plate = [-.035,-.185].map(y => flat(new V(0,y,wall))), from = flat(new V(0,c4.y,.118)), p = flat(c4);
          svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey)+arrow('M'+from.join(' ')+' L'+flat(new V(0,c4.y,wall+.004)).join(' '),cyan)+word(from[0]+4,from[1]+20,'射束，垂直於板',cyan,'start')+dot(p,good,6)+word(p[0]+10,p[1]-10,'C4',good,'start');
        }
      } else if (kind === 'neckSides') {
        svg += lateral ? ends2() : sides();
        const p = flat(body('C4')), t = flat(pipe(1375));
        svg += dot(p,white)+word(p[0]+12,p[1]+5,'C4',white,'start')+dot(t,good)+word(t[0]-12,t[1]+5,'氣管',good,'end');
      } else {
        const names = {
          ap_safety:['pipe'],ap_breath:['pipe'],ap_airway:['pipe','hyoid'],ap_exposure:['pipe','c4'],ap_foreign:['pipe','c6'],ap_review:['hyoid','pipe','c4'],
          lateral_safety:['pipe','c4'],lateral_shoulder:['c7','t1'],lateral_prevertebral:['front'],lateral_airway:['hyoid','pipe'],lateral_calcium:['hyoid','pipe'],lateral_review:['hyoid','front','pipe'],
        }[(lateral ? 'lateral_' : 'ap_')+part];
        const spots = {hyoid:['舌骨',middle('hyoid bone')],pipe:['氣管',pipe(1372)],c4:['C4',body('C4')],c6:['頸椎',body('C6')],c7:['C7',body('C7')],t1:['T1',body('T1')]};
        for (const name of names) {
          if (name === 'front') {
            const run = ['C2','C3','C4','C5','C6','C7'].map(n => flat(face(n)));
            svg += path(run,cyan,3.5)+word(run[1][0]+12,run[1][1]-4,'椎體前緣',cyan,'start');
            continue;
          }
          const [text,p] = spots[name], q = flat(p), left = ['hyoid','pipe'].includes(name);
          svg += dot(q,left ? good : cyan,5)+word(q[0]+(left ? -12 : 12),q[1]+5,text,left ? good : cyan,left ? 'end' : 'start');
        }
        svg += word(w/2,h-foot+(small ? 38 : 12),part === 'shoulder' ? '骨模沒有肩部，所以沒有動態' : '骨模沒有會厭和喉部軟骨',grey);
      }
      return svg;
    }

    return {moves,stills,load,carry,layout,draw,owns,show(id) { group.visible = owns(id); }};
  };
})(window.XrayApp);
