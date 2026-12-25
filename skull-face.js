// TMJ (Schuller), zygomatic arch (SMV) and AP skull poses and drawings for skull-model.js.
(function (App) {
  App.createFaceViews = function ({T,V,rad,at,mark,base,turn,chew}) {
    const SHUT = 'tmj_closed', WIDE = 'tmj_open', ARCH = 'zygoma_smv', AP = 'skull_ap';
    Object.assign(base,{[SHUT]:base.skull_lateral,[WIDE]:base.skull_lateral,[ARCH]:base.skull_smv,[AP]:base.skull_pa});

    // Degrees, as in skull-model.js: yaw + turns the face to the patient's left, pitch + lifts the chin,
    // roll + leans the vertex to the left, beam + is caudal, jaw + opens, slide 1 carries the condyle
    // forward under the eminence. TMJ: the right side is examined and lies on the receptor, so the tube is
    // on the left and the view along the beam matches the right-sided film.
    const shut = {beam:25}, wide = {beam:25,jaw:26,slide:1};
    const moves = {
      tmj_closed_beam:{show:'tmjSplit',faults:[{beam:8}],to:shut,
        text:['尾側 25°，兩側關節分開','角度不足，兩側靠近 → 加到尾側 25°']},
      tmj_closed_rotation:{show:'tmjTurn',faults:[{...shut,yaw:-11},{...shut,yaw:11}],to:shut,
        text:['兩側髁突前後對齊','對側往前移：臉轉向板 → 轉離板','對側往後移：臉轉離板 → 轉向板']},
      tmj_closed_tilt:{show:'tmjSplit',faults:[{...shut,roll:-10},{...shut,roll:10}],to:shut,
        text:['兩眼連線垂直於板','對側靠太近：頭頂歪向板 → 扶離板','對側離太遠：頭頂歪離板 → 扶向板']},
      tmj_closed_law:{show:'tmjSplit',faults:[{yaw:-15,beam:15}],to:shut,
        text:['Schuller：真側位，尾側 25°','Law：臉向板 15°，尾側 15° → 換成 Schuller']},
      tmj_open_glide:{show:'tmjGlide',faults:[{...shut}],to:wide,
        text:['張到最大，髁突往前滑','閉口，髁突在窩裡 → 慢慢張口']},
      tmj_open_short:{show:'tmjGlide',faults:[{...shut,jaw:9,slide:.12}],to:wide,
        text:['張到最大，髁突往前滑','張口不足，髁突還在窩裡 → 能張才再張大']},
      tmj_open_rotation:{show:'tmjTurn',faults:[{...wide,yaw:-11}],to:wide,
        text:['兩側髁突前後對齊','對側往前移：臉轉向板 → 轉離板']},
      tmj_open_tilt:{show:'tmjSplit',faults:[{...wide,roll:-10}],to:wide,
        text:['兩眼連線垂直於板','對側靠太近：頭頂歪向板 → 扶離板']},
      tmj_open_same:{show:'tmjSame',faults:[{...wide,pitch:13}],to:wide,
        text:['頭位和閉口片一樣','張口時頭往後仰 → 頭回到原位']},
      zygoma_smv_ioml:{show:'lift',faults:[{pitch:-18}],to:{},
        text:['IOML 平行於板','頭還沒仰夠 → 再後仰，IOML 平行於板']},
      zygoma_smv_extension:{show:'lift',faults:[{pitch:-13}],to:{},
        text:['IOML 平行於板','仰頭不足 → 能安全後仰才再仰']},
      zygoma_smv_tilt:{show:'archGap',faults:[{yaw:9},{yaw:-9}],to:{},
        text:['兩側顴弓露出一樣多','右側被擋：頭頂歪向右 → 頭頂扶正','左側被擋：頭頂歪向左 → 頭頂扶正']},
      zygoma_smv_rotation:{show:'midline',faults:[{roll:-11},{roll:11}],to:{},
        text:['中線和片子邊緣平行','下巴偏向病人右側 → 往左轉回','下巴偏向病人左側 → 往右轉回']},
      zygoma_smv_stiff:{show:'lift',faults:[{pitch:-15}],to:{pitch:-15,beam:-15},
        text:['射束垂直於 IOML','脖子仰不夠 → 頭不動，轉射束']},
      // AP skull: the tube faces the patient, so a beam angle moves the ridges the opposite way to the PA.
      skull_ap_oml:{show:'apOrbit',faults:[{pitch:13}],to:{},
        text:['OML 垂直於板','下巴還沒收 → 收下巴，OML 放平']},
      skull_ap_rotation:{show:'width',faults:[{yaw:-14},{yaw:14}],to:{},
        text:['兩側等距','右側較窄：臉轉向右 → 往左轉回','左側較窄：臉轉向左 → 往右轉回']},
      skull_ap_chin:{show:'apOrbit',faults:[{pitch:15},{pitch:-13}],to:{},
        text:['岩骨嵴靠近眼眶上緣','岩骨嵴太低：下巴太高 → 收下巴','岩骨嵴太高：下巴太低 → 抬下巴']},
      skull_ap_beam:{show:'apOrbit',faults:[{beam:-15},{beam:13}],to:{beam:0},
        text:['射束 0°，垂直於板','太偏頭側，岩骨嵴太低 → 減少頭側角','太偏尾側，岩骨嵴太高 → 減少尾側角']},
      skull_ap_stiff:{show:'apOrbit',faults:[{pitch:12}],to:{pitch:12,beam:12},
        text:['射束平行於 OML','下巴收不下來 → 頭不動，管球往尾側轉']},
      skull_ap_versus:{show:'apSize',faults:[{}],to:{yaw:180,shift:3.5}, // stepping back so the face clears the receptor
        text:['PA：眼眶靠近板，放大較少','AP：眼眶離板遠，放大較多 → 轉成 PA 比一比']},
    };
    const stills = {
      skull_ap_marker:'apCenter',skull_ap_center:'apCenter',skull_ap_ridge:'ridges',
      tmj_closed_marker:'tmjSides',tmj_closed_coverage:'tmjField',tmj_closed_center:'tmjCenter',tmj_closed_lateral:'tmjLevel',
      tmj_closed_fossa:'tmjPoints',tmj_closed_eminence:'tmjPoints',tmj_closed_neck:'tmjPoints',tmj_closed_review:'tmjPoints',
      tmj_open_marker:'tmjSides',tmj_open_safety:'tmjPoints',tmj_open_center:'tmjCenter',
      tmj_open_slide:'tmjPoints',tmj_open_empty:'tmjPoints',tmj_open_review:'tmjPoints',
      zygoma_smv_marker:'smvBeam',zygoma_smv_safety:'archPoints',zygoma_smv_center:'archCenter',
      zygoma_smv_arch:'archPoints',zygoma_smv_compare:'archPoints',zygoma_smv_detail:'archField',zygoma_smv_review:'archPoints',
    };
    const resting = {[SHUT]:shut,[WIDE]:wide,tmj_open_center:shut};

    // Read off the mesh on the examined right side, x about -46.
    const roof = [[1502,90],[1507.3,92],[1508.4,94],[1508,96],[1506.4,98],[1504.9,100],[1503.4,102],[1504,105],[1505.2,108],[1507.3,112],[1509.6,116],[1511.9,120]].map(([y,z]) => at(-46,y,z));
    const rim = [[1484,94.5],[1490,93],[1495,91],[1500,90],[1503.8,90.3],[1505.4,92],[1506.1,95],[1505.3,98],[1504.1,100],[1499,101.8],[1494,105.5]].map(([y,z]) => at(-45,y,z));
    const tips = [at(-45,1486.1,64.2),mark.mastoidTip]; // the mastoid lesson, in skull-side.js, shares these views
    const heads = mark.condyles, spot = {
      condyle:[at(-45,1500,96),'髁突'], neck:[at(-43,1486,101),'髁突頸'], fossa:[at(-46,1508.4,94),'關節窩'],
      eminence:[at(-46,1503.6,104),'關節結節'], ear:[at(-62,1505,84),'外耳道'],
    };
    const parts = {
      fossa:['fossa','condyle'],eminence:['condyle','eminence','ear'],neck:['condyle','neck'],review:['condyle','fossa','eminence'],
      safety:['condyle','fossa'],slide:['condyle','eminence'],empty:['fossa','condyle'],
    };
    const swing = p => turn(chew(p)); // a landmark carried by the jaw and the head
    const cheeks = [[],[]], vault = [[],[]]; // the two arches, and the braincase at the same level
    let level = 0, joint = null; // the joint in the standard lateral position

    // The arch and the braincase edge at one level of the film, in the standard position.
    function prepare(group,stand) {
      const p = new V();
      stand(SHUT);
      joint = turn(at(-46,1500,101));
      stand(ARCH);
      level = turn(at(0,1500,121)).y;
      for (const mesh of group.children) {
        const a = mesh.geometry.getAttribute('position');
        for (let i=0; i<a.count; i++) {
          p.fromBufferAttribute(a,i);
          if (Math.abs(turn(p).y-level) > .003 || Math.abs(p.x) < .044) continue;
          const side = p.x > 0 ? 1 : 0;
          if (/zygomatic|temporal/.test(mesh.name) && p.y < -.008 && p.y > -.035) cheeks[side].push(p.clone());
          else if (/parietal|temporal|frontal/.test(mesh.name) && p.y > .004) vault[side].push(p.clone());
        }
      }
    }

    function layout(t,views,kind = moves[t.id]?.show || stills[t.id]) {
      const small = innerWidth < 660;
      const along = {...views,side:[3.625,1.69,0]}; // from the tube, 25 degrees caudal
      if (kind === 'tmjTurn') return {views,center:new V(-.012,0,small ? .034 : .002),height:small ? .25 : .2,width:.15};
      if (['tmjSplit','tmjSides','tmjCenter','tmjLevel'].includes(kind)) return {views,center:new V(-.002,small ? -.036 : -.018,0),height:small ? .24 : .178,width:.15};
      if (kind === 'tmjSame') return {views:along,center:new V(0,small ? -.05 : -.03,0),height:small ? .2 : .165,width:.142};
      return {views:along,center:joint.clone().add(new V(0,small ? -.012 : -.006,0)),height:kind === 'tmjField' ? small ? .15 : .125 : small ? .1 : .08,width:kind === 'tmjField' ? .13 : .085};
    }

    function draw(kind,id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c}) {
      const {good,amber,cyan,warm,grey,white} = c, dash = ';stroke-dasharray:5 4', part = id.split('_').at(-1);
      const tan = Math.tan((now.beam || 0)*rad), top = small ? h*.10+22 : h*.10, moving = phase && !ok;
      const report = v => { guides.dataset.offset = v.toFixed(2); };
      const mastoid = id.startsWith('mastoid_'), pair = mastoid ? tips.map(turn) : heads.map(swing);
      const ring = (p,r=9) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" style="fill:none;stroke:'+good+';stroke-width:2.5"/>';
      let svg = '';

      if (['tmjSplit','tmjSides','tmjCenter','tmjLevel'].includes(kind)) {
        // Facing the patient: the receptor is against the right cheek, the tube on the left and above.
        const wall = -.098, cast = p => new V(wall,p.y-(p.x-wall)*tan,0), plate = [.085,-.115].map(y => flat(new V(wall,y,0)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        const joints = pair, aim = joints[0], far = .108;
        const tail = new V(far,aim.y+(far-aim.x)*tan,0), from = flat(tail);
        if (kind === 'tmjSplit') {
          const hits = joints.map(cast);
          report((hits[0].y-hits[1].y)*1000);
          svg += arrow('M'+from.join(' ')+' L'+flat(tail.clone().lerp(cast(tail),.22)).join(' '),cyan)+word(from[0],from[1]-10,'射束',cyan,'middle');
          for (const i of [0,1]) svg += path([flat(joints[i]),flat(hits[i])],i ? color : cyan,1.6,dash)+dot(flat(joints[i]),i ? color : cyan)+dot(flat(hits[i]),i ? color : cyan,5);
          svg += path(hits.map(flat),color,6)+word(flat(joints[1])[0]+8,flat(joints[1])[1]+5,'對側',color,'start')+word(flat(joints[0])[0]-4,flat(joints[0])[1]-12,'受檢側',cyan);
          if (part === 'law') svg += word(w*.92,top,ok ? 'Schuller' : 'Law',color,'end');
          if (moving && now.roll) {
            const dir = now.roll > 0 ? -1 : 1, x = flat(new V(0,0,0))[0], y = top+16;
            svg += arrow('M'+(x-dir*38)+' '+(y+8)+' Q'+x+' '+(y-10)+' '+(x+dir*38)+' '+(y+8))+word(x,y+26,'頭頂這端',amber);
          } else if (moving) svg += arrow('M'+from[0]+' '+(from[1]+34)+' L'+from[0]+' '+(from[1]+8));
        } else if (kind === 'tmjLevel') {
          const eyes = mark.orbitSide.map(turn), y = eyes[0].y, up = [mark.vertexTop,mark.chin].map(on);
          svg += path([flat(new V(wall,y,0)),flat(new V(.088,y,0))],good,2.5)+word(flat(new V(.088,y,0))[0]+7,flat(new V(.088,y,0))[1]+5,small ? '兩眼連線' : '兩眼連線，垂直於板',good,'start');
          svg += path([[up[0][0],up[0][1]-14],[up[0][0],up[1][1]+14]],warm,2,dash)+word(up[0][0]+8,up[1][1]+20,'正中矢狀面，平行於板',warm,small ? 'middle' : 'start');
        } else {
          const end = flat(cast(tail));
          svg += arrow('M'+from.join(' ')+' L'+end.join(' '),cyan)+word(from[0],from[1]-10,'射束，尾側 25°',cyan,'end');
          svg += dot(flat(joints[0]),good,5)+(kind === 'tmjCenter' ? word(end[0]+4,end[1]+26,'從這側 TMJ 出',good) : word(flat(joints[0])[0]-6,flat(joints[0])[1]+22,'受檢側',good));
          if (kind === 'tmjCenter') {
            const ear = turn(at(66,1505,84)), entry = new V(ear.x+.006,0,0);
            entry.y = aim.y+(entry.x-aim.x)*tan;
            report((entry.y-ear.y)*1000);
            const a = flat(new V(entry.x,ear.y,0)), b = flat(entry);
            svg += path([a,b],good,2.5,dash)+dot(a,white)+word(a[0]+9,a[1]+5,'EAM',white,'start')+ring(b)+dot(b,good,3)+word(b[0]+14,b[1]+4,small ? '上 5 公分' : '上方 5 公分',good,'start');
          } else svg += dot(flat(joints[1]),white)+word(flat(joints[1])[0]+9,flat(joints[1])[1]+5,'離板側',white,'start');
        }
      } else if (kind === 'tmjTurn') {
        // From above, nose down the page. The receptor is on the patient's right.
        const wall = -.112, plate = [-.085,.1].map(z => flat(new V(wall,0,z)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-10,'偵測板',grey);
        const joints = pair, hits = joints.map(p => new V(wall,0,p.z));
        report((joints[1].z-joints[0].z)*1000);
        for (const i of [0,1]) svg += path([flat(joints[i]),flat(hits[i])],i ? color : cyan,1.6,dash)+dot(flat(joints[i]),i ? color : cyan,5)+dot(flat(hits[i]),i ? color : cyan,5);
        svg += path(hits.map(flat),color,7)+word(flat(joints[1])[0]+4,flat(joints[1])[1]-11,mastoid ? '對側乳突' : '對側髁突',color)+word(flat(joints[0])[0]+4,flat(joints[0])[1]+(joints[1].z > joints[0].z+.004 ? -11 : 20),'受檢側',cyan);
        const nose = on(at(0,1525,186)), back = on(at(0,1525,-20));
        svg += path([back,nose],warm,2,dash)+word(nose[0]+10,nose[1]+4,'臉',warm,'start');
        const tube = [.142,.112].map(x => flat(new V(x,0,.02)));
        svg += arrow('M'+tube[0].join(' ')+' L'+tube[1].join(' '),cyan)+word(tube[0][0],tube[0][1]-10,'射束',cyan,'end');
        if (moving) {
          const dir = now.yaw < 0 ? 1 : -1;
          svg += arrow('M'+(nose[0]+dir*6)+' '+(nose[1]+12)+' Q'+(nose[0]+dir*26)+' '+(nose[1]+14)+' '+(nose[0]+dir*46)+' '+(nose[1]+4));
        }
      } else if (kind === 'tmjSame') {
        // The dashed line is where the closed-mouth film was taken.
        const mid = p => new V(0,p.y,p.z), y = turn(mid(mark.farEar)), run = z => flat(new V(0,y.y,z)), line = [run(-.05),run(.13)];
        const a = on(mid(mark.farEar)), b = on(mid(mark.infraorbital)), far = [0,1].map(i => b[i]+(b[i]-a[i])*.35);
        report(Math.atan2(turn(mark.infraorbital).y-y.y,turn(mark.infraorbital).z-y.z)/rad);
        svg += path(line,white,2,dash)+word(line[1][0],line[1][1]+20,'閉口片的 IOML',white,'start')+path([a,far],color,3.5)+dot(a,color)+dot(b,color)+word(far[0]+(ok ? 0 : 6),far[1]-12,'現在的 IOML',color,'start');
        if (moving) {
          const q = on(mark.glabella), x = q[0]-14;
          svg += arrow('M'+(x+14)+' '+(q[1]-20)+' Q'+(x-4)+' '+(q[1]-8)+' '+(x-8)+' '+(q[1]+18));
        }
      } else if (kind === 'tmjGlide' || kind === 'tmjPoints' || kind === 'tmjField') {
        // Along the beam, close on the examined joint. Sketched edges come from the mesh.
        const glide = kind === 'tmjGlide', open = id.startsWith(WIDE), first = on(spot.condyle[0]), here = flat(swing(spot.condyle[0]));
        svg += path(roof.map(on),white,3.5);
        if (glide || part === 'slide' || part === 'empty') svg += path(rim.map(on),grey,2,dash);
        svg += path(rim.map(p => flat(swing(p))),kind === 'tmjGlide' ? color : good,4);
        if (glide) {
          report((swing(spot.condyle[0]).z-turn(spot.condyle[0]).z)*1000);
          svg += dot(here,color,5)+word(here[0]+(small ? 10 : 14),here[1]+30,'髁突',color,'start')+word(on(spot.fossa[0])[0]+8,on(spot.fossa[0])[1]-12,'關節窩',white,'start')+word(on(spot.eminence[0])[0]-10,on(spot.eminence[0])[1]-18,'關節結節',white,'end');
          if (moving) svg += arrow('M'+(first[0]-4)+' '+(first[1]+46)+' L'+(first[0]-46)+' '+(first[1]+52));
        } else {
          const names = parts[part] || ['condyle','fossa','eminence'], place = {condyle:[-14,34,'end'],neck:[-12,18,'end'],fossa:[10,-14,'start'],eminence:[-10,-18,'end'],ear:[12,5,'start']};
          for (const key of names) {
            const [p,name] = spot[key], jaw = key === 'condyle' || key === 'neck', q = jaw ? flat(swing(p)) : on(p), [dx,dy,side] = place[key];
            svg += dot(q,jaw ? good : cyan,5);
            if (!small || kind !== 'tmjField') svg += word(q[0]+dx,q[1]+dy,name,jaw ? good : cyan,side);
          }
          if (kind === 'tmjField') {
            const mid = on(at(-46,1503,97)), k = Math.abs(on(at(-46,1503,117))[0]-mid[0])/20*45;
            const [x0,x1,y0,y1] = [mid[0]-k,mid[0]+k,mid[1]-k,mid[1]+k];
            svg += path([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],cyan,2.5,dash)+word(mid[0],y0-9,'照野約 8–10 公分',cyan)+(small ? word(mid[0],y1+18,'髁突、關節窩、關節結節',good) : '');
          } else svg += word(w/2,h-foot+(small ? 38 : 12),open ? '張口。骨模沒有關節盤' : '閉口。骨模沒有關節盤',grey);
        }
      } else if (kind === 'apOrbit' || kind === 'apCenter') {
        // From the patient's left: tube in front of the face, receptor behind the head.
        const wall = -.125, near = .124, plate = [.075,-.085].map(y => flat(new V(0,y,wall)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        const upper = turn(mark.rim), lower = turn(mark.infraorbital), ridge = turn(mark.ridge), start = kind === 'apCenter' ? turn(mark.glabella) : ridge;
        const along = z => new V(0,start.y+(z-start.z)*tan,z), from = flat(along(near)), high = upper.y < along((upper.z+lower.z)/2).y;
        svg += arrow('M'+from.join(' ')+' L'+flat(along(wall+.003)).join(' '),cyan)+word(from[0],from[1]+(high || kind === 'apCenter' ? -10 : 20),'射束',cyan);
        if (kind === 'apCenter') {
          const p = on(mark.glabella);
          svg += dot(p,good,6)+word(p[0]-10,p[1]+20,'眉間',good,'end');
        } else {
          // Follow the ray that meets the petrous ridge back to the orbital opening.
          const hit = along((upper.z+lower.z)/2), bar = [upper,lower].map(flat), third = [1,2].map(i => flat(upper.clone().lerp(lower,i/3)));
          report((upper.y-hit.y)/(upper.y-lower.y));
          svg += path(bar,white,3)+third.concat(bar).map(p => path([[p[0]-6,p[1]],[p[0]+6,p[1]]],white,2)).join('')+(high ? word(bar[0][0]-11,bar[0][1]+9,'眼眶上緣',white,'end') : word(bar[0][0]+12,bar[0][1]-12,'眼眶上緣',white,'start'));
          const a = on(mark.ear), b = on(mark.canthus), far = [0,1].map(i => b[i]+(b[i]-a[i])*.45);
          if (part !== 'beam') svg += path([a,far],warm,2,dash)+dot(a,warm,3)+word(a[0]+8,a[1]+(ok && part === 'stiff' ? 32 : 16),'OML'+(!ok ? '' : part === 'stiff' ? '，和射束平行' : '，垂直於板'),warm,'start');
          svg += dot(flat(ridge),color,4.5)+word(flat(ridge)[0]+8,flat(ridge)[1]-9,'岩骨嵴',color,'start')+dot(flat(hit),color,5.5);
          if (moving && part === 'stiff') svg += arrow('M'+(from[0]+4)+' '+(from[1]-12)+' L'+(from[0]+4)+' '+(from[1]-42));
          else if (moving && now.pitch) {
            const dir = now.pitch > 0 ? 1 : -1, q = on(mark.chin), x = q[0]-16;
            svg += arrow('M'+x+' '+(q[1]-dir*18)+' Q'+(x-8)+' '+q[1]+' '+(x+dir*6)+' '+(q[1]+dir*18));
          } else if (moving && now.beam) {
            // The tube itself goes back down from a caudal angle, up from a cephalic one.
            const dir = now.beam > 0 ? 1 : -1, y = from[1]-(dir > 0 ? 58 : 12);
            svg += arrow('M'+(from[0]+4)+' '+y+' L'+(from[0]+4)+' '+(y+dir*30));
          }
        }
      } else if (kind === 'apSize') {
        // The same head turned round. The rays spread from a focus one metre from the receptor.
        const wall = -.109, focus = new V(0,turn(mark.glabella).y,wall+1), cast = p => p.clone().sub(focus).multiplyScalar(1/(focus.z-p.z)).add(focus);
        const plate = [.075,-.085].map(y => flat(new V(0,y,wall))), edge = [mark.rim,mark.infraorbital].map(turn);
        edge.forEach(p => { p.x = 0; });
        const hits = edge.map(cast), size = 100*(hits[0].y-hits[1].y)/(edge[0].y-edge[1].y);
        report(size);
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        edge.forEach((p,i) => {
          const tail = p.clone().lerp(focus,(.122-p.z)/(focus.z-p.z));
          svg += path([flat(tail),flat(hits[i])],cyan,1.6,dash);
        });
        svg += path(edge.map(flat),white,4)+path(hits.map(flat),color,7)+word(flat(edge[0])[0],flat(edge[0])[1]-12,'眼眶',white);
        svg += word(flat(hits[1])[0]-10,flat(hits[1])[1]+20,'片上的眼眶',color,'end');
        const tube = flat(new V(0,focus.y,.128));
        svg += word(tube[0],tube[1]-26,'射束',cyan);
      } else if (kind === 'archGap') {
        // How far each arch stands clear of the braincase on the film.
        svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        const edge = (set,i) => set[i].map(p => turn(p).x).reduce((a,b) => i ? Math.max(a,b) : Math.min(a,b));
        const clear = [0,1].map(i => (edge(cheeks,i)-edge(vault,i))*(i ? 1000 : -1000)), z = .1;
        report(clear[0]-clear[1]);
        for (const i of [0,1]) {
          const hidden = !ok && clear[i] < clear[1-i], k = ok ? good : hidden ? amber : cyan, sign = i ? 1 : -1;
          const a = flat(new V(edge(cheeks,i),level,z)), b = flat(new V(edge(vault,i),level,z));
          svg += path([[a[0],a[1]-20],[a[0],a[1]+20]],k,4)+path([[b[0],b[1]-42],[b[0],b[1]+42]],white,2,dash);
          svg += word((i ? Math.max : Math.min)(a[0],b[0])+sign*6,a[1]-26,hidden ? '被擋' : '顴弓',k,i ? 'start' : 'end');
        }
        const tag = flat(new V(edge(vault,1),level,z));
        svg += word(tag[0]+6,tag[1]+56,'顱骨外緣',white,'start');
        if (moving) {
          const dir = now.yaw < 0 ? 1 : -1, q = on(mark.symphysis);
          svg += arrow('M'+(q[0]+dir*8)+' '+(q[1]-8)+' L'+(q[0]+dir*46)+' '+(q[1]-8))+word(q[0]-dir*2,q[1]-4,'下巴這端',amber,dir > 0 ? 'end' : 'start');
        }
      } else {
        // archPoints, archCenter, archField: the SMV position, seen from below.
        const ends = [at(-61,1498,128),at(61,1498,128)], q = ends.map(on);
        svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        if (kind === 'archCenter') {
          const chin = turn(mark.symphysis), mid = [(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2], s = flat(chin);
          report((chin.y-(turn(ends[0]).y+turn(ends[1]).y)/2)*1000);
          svg += path(q,cyan,2.5,dash)+q.map(p => dot(p,cyan)).join('')+word(q[1][0]+8,q[1][1]+5,'顴弓',cyan,'start');
          svg += path([s,mid],good,2.5,dash)+dot(s,good)+word(s[0]+10,s[1]-8,'下巴聯合',good,'start')+ring(mid)+dot(mid,good,3)+word(mid[0],mid[1]+28,'中心，下方約 4 公分',good);
        } else if (kind === 'archField') {
          const rows = [at(0,1490,166),at(0,1503,96)].map(on), gap = small ? 10 : 14, [x0,x1,y0,y1] = [q[0][0]-gap*1.6,q[1][0]+gap*1.6,rows[0][1]-gap,rows[1][1]+gap];
          svg += path([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],cyan,2.5,dash)+word((x0+x1)/2,y1+18,'照野：包住兩側顴弓的前後端',cyan);
        } else {
          for (const i of part === 'compare' || part === 'review' || part === 'safety' ? [0,1] : [0]) {
            const s = i ? 1 : -1, run = [[52,1497,146],[58,1497,138],[62,1498,130],[62.5,1500,122],[61,1502,114],[58,1504,106]].map(([x,y,z]) => on(at(s*x,y,z)));
            svg += path(run,i ? cyan : good,4.5)+(part === 'arch' ? dot(run[0],good)+dot(run[5],good)+word(run[0][0]-10,run[0][1]-10,'顴骨',good,'end')+word(run[5][0]-10,run[5][1]+14,'顳骨端',good,'end') : '');
            svg += word(run[2][0]+s*9,run[2][1]+5,i ? '左側' : part === 'arch' ? '顴弓' : '右側',i ? cyan : good,i ? 'start' : 'end');
          }
        }
      }
      return svg;
    }

    return {moves,stills,resting,prepare,layout,draw,owns:(id,kind) => id.startsWith('tmj_') || /^(tmj|arch|ap[A-Z])/.test(kind || '')};
  };
})(window.XrayApp);
