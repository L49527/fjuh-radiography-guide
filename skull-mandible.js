// Mandible poses and drawings for skull-model.js. The rest of the skull turns see-through.
(function (App) {
  App.createMandibleViews = function ({T,V,rad,at,mark,base,turn}) {
    const PA = 'mandible_pa', OBL = 'mandible_oblique';
    Object.assign(base,{[PA]:base.skull_pa,[OBL]:base.skull_lateral+8});

    // Degrees, as in skull-model.js: yaw + turns the face to the patient's left, pitch + lifts the chin,
    // roll + leans the vertex to the left, beam - is cephalad. The oblique receptor is on the left,
    // so the left side is the examined one. Its standard is 15 degrees toward the receptor.
    const obl = {yaw:15,beam:-25};
    const moves = {
      mandible_pa_oml:{show:'jawOml',faults:[{pitch:14}],to:{},
        text:['OML 垂直於板','只有鼻子貼板 → 收下巴，額頭也貼板']},
      mandible_pa_rotation:{show:'jawWidth',faults:[{yaw:-12},{yaw:12}],to:{},
        text:['兩側間距相等','右側較窄：臉轉向右 → 往左轉回','左側較窄：臉轉向左 → 往右轉回']},
      mandible_pa_tilt:{show:'jawWidth',faults:[{roll:10},{roll:-10}],to:{},
        text:['兩側下顎角同高','右側下顎角較高：頭頂歪向左 → 扶正','左側下顎角較高：頭頂歪向右 → 扶正']},
      mandible_pa_chin:{show:'jawOverlap',faults:[{pitch:16}],to:{},
        text:['重疊減少，OML 垂直於板','重疊太多：下巴太高 → 收下巴']},
      mandible_pa_axial:{show:'jawNeck',faults:[{beam:0}],to:{beam:-22},
        text:['頭側 20–25°，髁突頸拉長','0°，髁突頸較短 → 射束轉向頭側']},
      mandible_oblique_neck:{show:'jawSpine',faults:[{...obl,pitch:-14}],to:obl,
        text:['下顎離開頸椎','下顎靠近頸椎 → 下巴往前抬']},
      mandible_oblique_beam:{show:'jawSplit',faults:[{...obl,beam:-6}],to:obl,
        text:['頭側 25°，兩側分開','角度不足，兩側重疊 → 加到頭側 25°']},
      mandible_oblique_tilt:{show:'jawSplit',faults:[{...obl,roll:-11},{...obl,roll:11}],to:obl,
        text:['兩眼連線垂直於板','重疊變多：頭頂歪離板 → 扶向板','分得太開：頭頂歪向板 → 扶離板']},
      mandible_oblique_part:{show:'jawTurn',faults:[{yaw:0,beam:-25}],to:{yaw:45,beam:-25},
        text:['轉 45°，頦部平行於板','0°，頦部縮短 → 頭轉向板']},
      mandible_oblique_away:{show:'jawCover',faults:[{...obl,yaw:-15}],to:obl,
        text:['朝向板 15°，下顎枝露出','臉轉離板，下顎枝被蓋住 → 轉向板']},
    };
    const stills = {
      mandible_pa_marker:'jawPoints',mandible_pa_coverage:'jawField',mandible_pa_center:'jawCenter',
      mandible_pa_ramus:'jawPoints',mandible_pa_body:'jawPoints',mandible_pa_condyle:'jawPoints',mandible_pa_review:'jawPoints',
      mandible_oblique_marker:'jawSides',mandible_oblique_coverage:'jawField',mandible_oblique_center:'jawCenter',
      mandible_oblique_ramus:'jawPoints',mandible_oblique_body:'jawPoints',mandible_oblique_supine:'jawSides',mandible_oblique_review:'jawPoints',
    };
    const resting = {[OBL]:obl};

    // Read off the mesh, [right, left].
    const pair = (r,l) => [at(...r),at(...l)];
    const jaw = {
      condyle:pair([-44.1,1506.1,94.6],[42.8,1506.1,95.4]), coronoid:pair([-44.7,1494.4,134.8],[43.5,1494.4,134.5]),
      notch:pair([-37.8,1476.2,129.1],[37.8,1476.2,129.1]), canine:pair([-20,1432,160],[20,1432,160]),
      gonion:mark.gonia, mastoid:pair([-43.7,1486.2,63.8],[43.7,1486.2,63.8]),
      body:pair([-31,1438,132],[31,1438,132]), chin:at(0,1430,172),
    };
    const parts = {
      marker:[['chin','頦部'],['gonion','下顎角']],
      ramus:[['condyle','髁突'],['coronoid','冠突'],['gonion','下顎角']],
      body:[['gonion','下顎角'],['body','體部'],['chin','頦部']],
      condyle:[['condyle','髁突'],['coronoid','冠突']],
      review:[['condyle','髁突'],['gonion','下顎角'],['chin','頦部']],
    };
    const borders = [[],[]]; // back of the ramus, then the lower border to the chin
    const margin = [[],[]]; // outermost points of the braincase
    const outer = [[],[]];  // outer face of the jaw
    const others = [], solid = []; // solid: the jaw itself

    function prepare(group) {
      for (const mesh of group.children) {
        const a = mesh.geometry.getAttribute('position'), p = new V();
        if (mesh.name !== 'mandible') {
          others.push(mesh);
          if (/parietal|temporal/.test(mesh.name)) for (let i=0; i<a.count; i+=7) {
            p.fromBufferAttribute(a,i);
            if (Math.abs(p.x) > .05) margin[p.x > 0 ? 1 : 0].push(p.clone());
          }
          continue;
        }
        solid.push(mesh);
        const back = [{},{}], low = [{},{}];
        for (let i=0; i<a.count; i++) {
          p.fromBufferAttribute(a,i);
          if (Math.abs(p.x) > .034) outer[p.x > 0 ? 1 : 0].push(p.clone());
          const s = p.x > 0 ? 1 : 0, y = Math.round((p.y-mark.gonia[0].y)*250), z = Math.round((p.z-mark.gonia[0].z)*200);
          if (y > 0 && y < 13 && p.z < jaw.notch[0].z-.004 && !(back[s][y]?.z <= p.z)) back[s][y] = p.clone();
          if (z >= 0 && z < 15 && !(low[s][z]?.y <= p.y)) low[s][z] = p.clone();
        }
        const list = (set,sign) => Object.entries(set).sort((m,n) => sign*(m[0]-n[0])).map(([,q]) => q);
        for (const s of [0,1]) borders[s] = [...list(back[s],-1),...list(low[s],1)];
      }
    }

    // The mastoid lesson keeps only the examined temporal bone solid.
    function fade(id) {
      const mastoid = id.startsWith('mastoid_');
      for (const {name,material} of [...others,...solid]) {
        const thin = mastoid ? name !== 'right temporal bone' : name !== 'mandible' && /^(mandible|tmj)_/.test(id);
        if (material.transparent === thin) continue;
        Object.assign(material,{transparent:thin,opacity:thin ? .26 : 1,depthWrite:!thin});
        material.needsUpdate = true;
      }
    }

    // The oblique is drawn from the receptor along the beam, so the two sides line up as on the film.
    function layout(t,views) {
      const small = innerWidth < 660, kind = moves[t.id]?.show || stills[t.id];
      const along = {...views,side:[3.625,1.69,0]};
      if (t.id.startsWith(PA+'_')) return {views,center:new V(0,small ? kind === 'jawNeck' ? -.074 : -.052 : -.034,0),height:small ? kind === 'jawNeck' ? .24 : .195 : .165,width:.142};
      if (kind === 'jawTurn') return {views,center:new V(.012,0,small ? .012 : .002),height:small ? .23 : .2,width:.15};
      if (kind === 'jawSplit' || kind === 'jawSides') return {views,center:new V(.004,small ? -.082 : -.05,0),height:small ? .27 : .21,width:.16};
      return {views:kind === 'jawSpine' ? views : along,center:new V(0,small ? -.064 : -.046,.01),height:small ? .2 : .16,width:.142};
    }

    function draw(kind,id,{move,now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,c}) {
      const {good,amber,cyan,warm,grey,white} = c, dash = ';stroke-dasharray:5 4', part = id.split('_').at(-1);
      const tan = Math.tan((now.beam || 0)*rad), top = small ? h*.10+22 : h*.10, moving = phase && !ok;
      const report = v => { guides.dataset.offset = v.toFixed(2); };
      const chinTurn = () => { // the chin goes down when it is too high
        const dir = now.pitch > 0 ? 1 : -1, q = on(jaw.chin), x = q[0]-16;
        return arrow('M'+x+' '+(q[1]-dir*18)+' Q'+(x-8)+' '+q[1]+' '+(x+dir*6)+' '+(q[1]+dir*18));
      };
      let svg = '';

      if (kind === 'jawWidth') {
        const tilt = part === 'tilt', g = jaw.gonion.map(turn), level = (turn(jaw.condyle[0]).y+turn(jaw.condyle[1]).y+g[0].y+g[1].y)/4;
        const edge = [Math.min(...margin[0].map(p => turn(p).x)),Math.max(...margin[1].map(p => turn(p).x))];
        // The film shows the outermost edge of each ramus at that level.
        const ramus = [0,1].map(i => outer[i].map(turn).filter(p => Math.abs(p.y-level) < .004).reduce((m,p) => i ? Math.max(m,p.x) : Math.min(m,p.x),0));
        const gaps = [0,1].map(i => Math.abs(edge[i]-ramus[i])*1000), rise = (g[0].y-g[1].y)*1000;
        report(tilt ? rise : gaps[0]-gaps[1]);
        svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        for (const i of [0,1]) {
          const a = flat(new V(ramus[i],level,.1)), b = flat(new V(edge[i],level,.1)), k = ok ? good : gaps[i] < gaps[1-i] ? amber : cyan;
          svg += path([a,b],k,4)+path([[a[0],a[1]-10],[a[0],a[1]+10]],k,2.5)+path([[b[0],b[1]-46],[b[0],b[1]+10]],k,2.5);
        }
        const q = jaw.gonion.map(on);
        svg += path(q,tilt ? color : white,tilt ? 3 : 1.8,tilt ? '' : dash)+q.map(p => dot(p,tilt ? color : white)).join('');
        svg += word(q[1][0]+10,q[1][1]+16,'下顎角',tilt ? color : white,'start');
        if (moving && now.yaw) {
          const dir = now.yaw < 0 ? 1 : -1, y = h-foot-14;
          svg += arrow('M'+(w/2-dir*44)+' '+y+' Q'+w/2+' '+(y+16)+' '+(w/2+dir*44)+' '+y);
        }
        if (moving && now.roll) { // the vertex goes back to the middle
          const dir = now.roll > 0 ? -1 : 1, y = top+18;
          svg += arrow('M'+(w/2-dir*38)+' '+(y+8)+' Q'+w/2+' '+(y-10)+' '+(w/2+dir*38)+' '+(y+8))+word(w/2,y+26,'頭頂這端',amber);
        }
      } else if (kind === 'jawOml' || kind === 'jawOverlap' || kind === 'jawNeck') {
        // From the patient's left: receptor in front of the face, tube behind the head.
        const wall = .108, cast = p => new V(0,p.y-(wall-p.z)*tan,wall), plate = [.07,-.115].map(y => flat(new V(0,y,wall)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        const share = Math.min(1,(now.beam || 0)/-22), lips = turn(mark.upperTeeth).lerp(turn(mark.acanthion),share);
        lips.x = 0;
        const tail = new V(0,lips.y+(lips.z+.125)*tan,-.125), head = kind === 'jawNeck' ? cast(lips) : new V(0,tail.y,-.07);
        const from = flat(tail), to = flat(head);
        svg += arrow('M'+from.join(' ')+' L'+to.join(' '),cyan)+word(from[0]+4,from[1]-10,'射束',cyan,kind === 'jawNeck' ? 'end' : 'start');
        if (kind === 'jawNeck') {
          const ends = [jaw.condyle[1],jaw.notch[1]].map(turn), hits = ends.map(cast);
          report((hits[0].y-hits[1].y)*1000);
          ends.forEach((p,i) => { svg += path([flat(p),flat(hits[i])],white,1.5,dash)+dot(flat(p),color); });
          svg += path(hits.map(flat),color,6)+word(flat(hits[0])[0]-10,flat(hits[0])[1]-9,'髁突頸的長度',color,'end');
          svg += word(flat(ends[0])[0]-9,flat(ends[0])[1]-6,'髁突',color,'end');
          if (moving) svg += arrow('M'+(from[0]+4)+' '+(from[1]+8)+' L'+(from[0]+4)+' '+(from[1]+(small ? 32 : 40)));
        } else {
          const oml = [on(mark.ear),on(mark.canthus)], far = [0,1].map(i => oml[1][i]+(oml[1][i]-oml[0][i])*.55);
          svg += path([oml[0],far],warm,2.5,dash)+dot(oml[0],warm,3)+word(oml[0][0]+8,oml[0][1]-10,'OML',warm,'start');
          if (kind === 'jawOml') report(Math.atan2(turn(mark.canthus).y-turn(mark.ear).y,turn(mark.canthus).z-turn(mark.ear).z)/rad);
          else {
            // How far down the ramus the temporal bone reaches, carried to the receptor.
            const ends = [jaw.condyle[1],jaw.mastoid[1]].map(turn), hits = ends.map(cast), low = turn(jaw.gonion[1]);
            report(100*(hits[0].y-hits[1].y)/(hits[0].y-cast(low).y));
            ends.forEach((p,i) => { svg += path([flat(p),flat(hits[i])],white,1.5,dash)+dot(flat(p),white); });
            svg += path(hits.map(flat),color,7)+word(flat(hits[1])[0]-10,flat(hits[1])[1]+18,'和顳骨重疊',color,'end');
            svg += word(flat(ends[1])[0]+2,flat(ends[1])[1]+18,'乳突',white);
          }
          if (moving) svg += chinTurn();
        }
      } else if (kind === 'jawSpine') {
        // The mesh has no neck. The column is a sketch that hangs from the skull base and does not move.
        const front = -.004, y = [-.045,-.135], q = turn(jaw.gonion[1]), a = flat(q), b = flat(new V(0,q.y,front));
        report((q.z-front)*1000);
        svg += [front,front-.022].map(z => path(y.map(v => flat(new V(0,v,z))),grey,2.5,dash)).join('');
        const tag = flat(new V(0,y[1]+.02,front-.022));
        svg += word(tag[0]+8,tag[1],'頸椎示意',grey,'start')+path([a,b],color,4)+[a,b].map(p => dot(p,color)).join('')+word(a[0]-8,a[1]+18,'下顎角',color,'end');
        if (moving) svg += chinTurn();
      } else if (kind === 'jawSplit' || kind === 'jawSides') {
        // Facing the patient: the receptor is against the left cheek, the tube comes from the right and below.
        const wall = .096, steep = part === 'supine' ? 30 : -(now.beam || 0), climb = Math.tan(steep*rad);
        const cast = p => new V(wall,p.y+(wall-p.x)*climb,0), plate = [.075,-.13].map(y => flat(new V(wall,y,0)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-8,'偵測板',grey);
        const g = jaw.gonion.map(turn), aim = g[0].clone(); aim.y -= .05;
        const tail = new V(-.105,aim.y+(-.105-aim.x)*climb,0), from = flat(tail), to = flat(cast(tail));
        if (kind === 'jawSides') {
          svg += arrow('M'+from.join(' ')+' L'+to.join(' '),cyan)+word(from[0]+2,from[1]+20,part === 'supine' ? '水平射束，頭側 30°' : '射束，頭側 25°',cyan,'start');
          svg += word(flat(g[1])[0]-4,flat(g[1])[1]-14,'受檢側',good,'end')+dot(flat(g[1]),good)+dot(flat(g[0]),white)+word(flat(g[0])[0]-9,flat(g[0])[1]+5,'離板側',white,'end');
          if (part === 'supine') svg += word(w/2,h-foot+(small ? 38 : 12),'病人仰臥，板直立貼臉',grey);
        } else {
          const hits = g.map(cast);
          report((hits[0].y-hits[1].y)*1000);
          svg += arrow('M'+from.join(' ')+' L'+flat(tail.clone().lerp(cast(tail),.42)).join(' '),cyan)+word(from[0]-7,from[1]-6,'射束',cyan,'end');
          for (const i of [0,1]) svg += path([flat(g[i]),flat(hits[i])],i ? cyan : color,1.6,dash)+dot(flat(g[i]),i ? cyan : color)+dot(flat(hits[i]),i ? cyan : color,5);
          svg += path(hits.map(flat),color,6)+word(flat(g[0])[0]-6,flat(g[0])[1]-10,'離板側',color,'end')+word(flat(g[1])[0]-7,flat(g[1])[1]+18,'受檢側',cyan,'end');
          if (moving && now.roll) {
            const dir = now.roll > 0 ? -1 : 1, x = w/2-(small ? 0 : 6), y = top+16;
            svg += arrow('M'+(x-dir*38)+' '+(y+8)+' Q'+x+' '+(y-10)+' '+(x+dir*38)+' '+(y+8))+word(x,y+26,'頭頂這端',amber);
          } else if (moving) svg += arrow('M'+(from[0]+4)+' '+(from[1]+9)+' L'+(from[0]+4)+' '+(from[1]+(small ? 32 : 40)));
        }
      } else if (kind === 'jawTurn') {
        // From above, nose down the page. The receptor is on the patient's left.
        const wall = .112, plate = [-.085,.1].map(z => flat(new V(wall,0,z)));
        svg += path(plate,grey,4)+word(plate[0][0],plate[0][1]-10,'偵測板',grey);
        const ends = [jaw.canine[1],jaw.chin].map(turn), hits = ends.map(p => new V(wall,0,p.z)), full = jaw.canine[1].distanceTo(jaw.chin);
        const shown = Math.hypot(ends[0].z-ends[1].z,ends[0].y-ends[1].y)/full*100;
        report(shown);
        ends.forEach((p,i) => { svg += path([flat(p),flat(hits[i])],white,1.5,dash)+dot(flat(p),color); });
        svg += path(hits.map(flat),color,7);
        const nose = on(at(0,1525,186)), back = on(at(0,1525,-20));
        svg += path([back,nose],warm,2,dash)+word(nose[0]-10,nose[1]+4,'臉',warm,'end');
        const part = now.yaw < 15 ? '0°：下顎枝' : now.yaw < 38 ? '30°：體部' : '45°：頦部';
        svg += word(w*.08,top,part,color,'start');
        const tube = [-.142,-.112].map(x => flat(new V(x,0,.02)));
        svg += arrow('M'+tube[0].join(' ')+' L'+tube[1].join(' '),cyan)+word(tube[0][0],tube[0][1]-10,'射束',cyan,'start');
        if (moving) svg += arrow('M'+(nose[0]+8)+' '+(nose[1]+4)+' Q'+(nose[0]+34)+' '+(nose[1]+2)+' '+(nose[0]+52)+' '+(nose[1]-16));
      } else if (kind === 'jawCover') {
        // Both sides outlined as they fall on the film. Cyan is the examined side.
        const q = jaw.gonion.map(turn);
        report((q[0].z-q[1].z)*1000);
        svg += path(borders[1].map(on),cyan,3.5)+path(borders[0].map(on),color,3.5);
        svg += path([[w*.05,top],[w*.05+20,top]],cyan,3)+word(w*.05+26,top+4,'受檢側',cyan,'start');
        svg += path([[w*.05,top+18],[w*.05+20,top+18]],color,3)+word(w*.05+26,top+22,'離板側',color,'start');
      } else if (kind === 'jawField') {
        const pts = [...jaw.condyle,...jaw.gonion,jaw.chin,...borders.flat()].map(on), gap = small ? 12 : 16;
        const [x0,x1,y0,y1] = [Math.min(...pts.map(p => p[0]))-gap,Math.max(...pts.map(p => p[0]))+gap,Math.min(...pts.map(p => p[1]))-gap,Math.max(...pts.map(p => p[1]))+gap];
        svg += path([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],cyan,2.5,dash)+word((x0+x1)/2,y0-9,'照野：髁突到頦部',cyan);
      } else if (kind === 'jawCenter') {
        const q = jaw.gonion.map(on), ring = p => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(p,good,3);
        if (id.startsWith(PA+'_')) {
          const mid = [0,1].map(i => (q[0][i]+q[1][i])/2);
          svg += path(q,cyan,2.5,dash)+q.map(p => dot(p,cyan)).join('')+word(q[1][0]+10,q[1][1]+5,'下顎角',cyan,'start')+ring(mid)+word(mid[0],mid[1]-16,'中心，下顎角的高度',good);
        } else {
          const spot = turn(jaw.gonion[0]); spot.y -= .05;
          svg += path([q[0],flat(spot)],cyan,2.5,dash)+dot(q[0],cyan)+word(q[0][0]+10,q[0][1]-10,'離板側的下顎角',cyan,'start')+ring(flat(spot))+word(flat(spot)[0]+15,flat(spot)[1]+5,'下方約 5 公分',good,'start');
        }
      } else if (kind === 'jawPoints') {
        const frontal = id.startsWith(PA+'_');
        if (frontal) svg += word(w*.13,top,'病人右側')+word(w*.87,top,'病人左側');
        for (const [key,name] of parts[part]) {
          const set = Array.isArray(jaw[key]) ? jaw[key] : [jaw[key]], q = on(set.at(-1));
          svg += (frontal ? set : set.slice(-1)).map(p => dot(on(p),good,5)).join('');
          svg += key === 'chin' || key === 'body' && !frontal ? word(q[0],q[1]+20,name,good) : frontal ? word(q[0]+11,q[1]+5,name,good,'start') : word(q[0],q[1]-12,name,good);
        }
      }
      return svg;
    }

    return {moves,stills,resting,prepare,fade,layout,draw,owns:id => id.startsWith('mandible_')};
  };
})(window.XrayApp);
