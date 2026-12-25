// Nasal bones and mastoid, lateral: poses and drawings for skull-model.js.
(function (App) {
  App.createSideViews = function ({V,rad,at,mark,base,turn,shared}) {
    const NASAL = 'nasal_lateral', MASTOID = 'mastoid_schuller';
    base[NASAL] = base[MASTOID] = base.skull_lateral;

    // Degrees, as in skull-model.js: yaw + turns the face to the patient's left, roll + leans the vertex
    // to the left. The receptor is on the patient's left. rise moves the central ray up
    // and ahead moves it forward, in centimetres. Mastoid: as for the TMJ, the right side is examined and
    // lies on the receptor, so the view from the tube matches the film.
    const schuller = {beam:25};
    const moves = {
      nasal_lateral_rotation:{show:'nasalDepth',faults:[{yaw:14},{yaw:-14}],to:{},
        text:['左右前後重疊','臉朝向板，前後分開 → 轉離板','臉離開板，前後分開 → 轉向板']},
      nasal_lateral_tilt:{show:'nasalHeight',faults:[{roll:13},{roll:-13}],to:{},
        text:['兩側眼眶頂重疊','頭頂歪向板，上下分開 → 扶離板','頭頂歪離板，上下分開 → 扶向板']},
      nasal_lateral_chin:{show:'ioml',faults:[{pitch:14},{pitch:-14}],to:{},
        text:['IOML 和板的上下緣平行','下巴太高 → 收下巴','下巴太低 → 抬下巴']},
      nasal_lateral_high:{show:'nasalField',faults:[{rise:2.5}],to:{rise:0},
        text:['中心在 nasion 下方 1.25 公分','中心太高，前鼻棘切掉 → 中心往下移']},
      mastoid_schuller_beam:{show:'tmjSplit',faults:[{beam:8}],to:schuller,
        text:['尾側 25°，兩側乳突分開','角度不足，兩側靠近 → 加到尾側 25°']},
      mastoid_schuller_rotation:{show:'tmjTurn',faults:[{...schuller,yaw:-11},{...schuller,yaw:11}],to:schuller,
        text:['兩側乳突前後對齊','對側往前移：臉轉向板 → 轉離板','對側往後移：臉轉離板 → 轉向板']},
      mastoid_schuller_tilt:{show:'tmjSplit',faults:[{...schuller,roll:-10},{...schuller,roll:10}],to:schuller,
        text:['兩眼連線垂直於板','對側靠太近：頭頂歪向板 → 扶離板','對側離太遠：頭頂歪離板 → 扶向板']},
      mastoid_schuller_forward:{show:'mastField',faults:[{...schuller,ahead:4.5}],to:schuller,
        text:['中心在 EAM 後方 2.5 公分','中心太前面，後方氣室切掉 → 中心往後移']},
    };
    const stills = {
      nasal_lateral_marker:'planes',nasal_lateral_coverage:'nasalField',nasal_lateral_center:'nasalField',
      nasal_lateral_safety:'nasalBone',nasal_lateral_bone:'nasalBone',nasal_lateral_spine:'nasalSpine',
      nasal_lateral_line:'nasalBone',nasal_lateral_review:'nasalBoth',
      mastoid_schuller_marker:'tmjSides',mastoid_schuller_coverage:'mastField',mastoid_schuller_center:'mastCenter',
      mastoid_schuller_lateral:'tmjLevel',mastoid_schuller_cells:'mastPoints',mastoid_schuller_canal:'mastPoints',
      mastoid_schuller_detail:'mastPoints',mastoid_schuller_review:'mastPoints',
    };
    const resting = {[MASTOID]:schuller};

    // Read off the mesh. Each pair is [right, left].
    const nasion = at(0,1533.5,175.4), rhinion = at(0,1510.6,190.8);
    const rims = [[1504,153.3],[1508,151.3],[1512.7,148.8],[1517.3,149.7],[1521.9,150.8],[1526.1,152.7],[1529.2,154.3],[1533.1,155.3]]
      .map(([y,z]) => [at(-49.5,y,z),at(49.5,y,z)]);
    const bridge = [[1531,175.4],[1527.8,177.2],[1522.8,180.6],[1519.1,183.2],[1515.2,185.9],[1510.6,190.8]].map(([y,z]) => at(0,y,z));

    // The examined right side. The mesh has no air cells, so cells is only roughly where they lie.
    const tip = at(-45,1486.1,64.2), canal = at(-62,1505,84), joint = at(-46,1503,97);
    const process = [[1503,78],[1497,75],[1490,71],[1486.1,64.2],[1488,57.5],[1491,53],[1495,46]].map(([y,z]) => at(-48,y,z));
    const cells = [[1524,76],[1529,64],[1525,51],[1514,42],[1502,43],[1493,51],[1489,60],[1491,69],[1500,75],[1511,77]].map(([y,z]) => at(-52,y,z));

    function layout(t,views) {
      const small = innerWidth < 660, kind = moves[t.id]?.show || stills[t.id];
      if (kind?.startsWith('tmj')) return shared(t,views,kind);
      const along = {...views,side:[3.625,1.69,0]}; // from the tube, 25 degrees caudal
      if (kind === 'mastCenter') return {views,center:new V(0,small ? -.014 : .006,-.012),height:small ? .15 : .115,width:.13};
      if (kind?.startsWith('mast')) return {views:along,center:turn(at(-46,1503,68)).add(new V(0,small ? -.02 : -.008,0)),height:kind === 'mastField' ? small ? .13 : .105 : small ? .105 : .078,width:kind === 'mastField' ? .12 : .09};
      if (kind === 'nasalDepth' || kind === 'nasalHeight') return {views,center:new V(0,small ? -.03 : -.015,.045),height:small ? .17 : .125,width:.135};
      if (kind === 'nasalField') return {views,center:new V(0,small ? -.012 : t.id === NASAL+'_high' ? .004 : -.004,.082),height:small ? .165 : .142,width:.13};
      if (kind?.startsWith('nasal')) return {views,center:new V(0,small ? -.028 : -.022,.08),height:small ? .115 : .092,width:.095};
    }

    function draw(kind,id,{now,phase,ok,w,h,foot,small,color,guides,flat,on,path,dot,word,arrow,sketch,c}) {
      const {good,cyan,warm,grey,white} = c, dash = ';stroke-dasharray:5 4', moving = phase && !ok;
      const report = v => { guides.dataset.offset = v.toFixed(2); };
      let svg = '';
      if (kind === 'nasalDepth' || kind === 'nasalHeight') {
        // Along the beam. Cyan is the side against the receptor.
        const depth = kind === 'nasalDepth', set = depth ? rims : mark.roofs, far = ok ? good : warm;
        const mean = i => set.reduce((sum,p) => sum.add(turn(p[i])),new V()).multiplyScalar(1/set.length), gap = mean(1).sub(mean(0));
        report((depth ? gap.z : gap.y)*1000);
        svg += path(set.map(p => on(p[0])),far,3)+path(set.map(p => on(p[1])),cyan,ok ? 1.6 : 3);
        const ends = [0,1].map(i => on(set.at(-1)[i])), front = ends[0][0] < ends[1][0] ? ends[0] : ends[1];
        svg += word(front[0]-10,front[1]-12,depth ? '眼眶外側緣' : '眼眶頂',white,'end');
        svg += path([[w*.05,h*.06],[w*.05+20,h*.06]],cyan,3)+word(w*.05+26,h*.06+4,'靠板側',cyan,'start');
        svg += path([[w*.05,h*.06+18],[w*.05+20,h*.06+18]],far,3)+word(w*.05+26,h*.06+22,'離板側',far,'start');
        svg += sketch(depth ? 'depth' : 'height');
      } else if (kind === 'mastCenter') {
        // Seen from the tube side: up from the near ear, then back.
        const ear = turn(mark.ear), up = new V(ear.x,ear.y+.05,ear.z), entry = new V(ear.x,ear.y+.05,ear.z-.025), [a,b,p] = [ear,up,entry].map(flat);
        svg += path([a,b],good,2.5,dash)+path([b,p],good,2.5,dash)+dot(a,white)+word(a[0]-10,a[1]+5,'離板側 EAM',white,'end')+word(a[0]-9,(a[1]+b[1])/2,'上 5 公分',good,'end')+word(p[0]+15,p[1]-8,'後 2.5 公分',good,'start');
        svg += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" style="fill:none;stroke:'+good+';stroke-width:2.5"/>'+dot(p,good,3)+word(p[0]+15,p[1]+10,'進入點，尾側 25°',cyan,'start');
      } else if (kind === 'mastField') {
        // The central ray leaves through the examined side 2.5 cm behind the canal. Field size is illustrative.
        const tan = Math.tan((now.beam || 0)*rad), ear = turn(mark.ear), aim = new V(-.046,ear.y+.05-(ear.x+.046)*tan,ear.z-.025+(now.ahead || 0)/100), k = .042;
        const box = [[k,k],[k,-k],[-k,-k],[-k,k],[k,k]].map(([y,z]) => flat(new V(aim.x,aim.y+y,aim.z+z))), back = turn(cells[3]), q = flat(aim), area = cells.concat(cells[0]);
        report((back.z-aim.z+k)*1000);
        svg += path(area.map(on),ok ? good : c.amber,2.5,dash)+path(box,phase ? color : cyan,2.5,dash);
        const label = on(cells[1]);
        svg += word(label[0],label[1]-9,'氣室大概範圍',ok ? good : c.amber);
        svg += '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="8" style="fill:none;stroke:'+color+';stroke-width:2.5"/>'+dot(q,color,3)+word(q[0]-13,q[1]+(small ? 18 : 22),'中心',color,'end');
        const e = on(canal); svg += dot(e,white)+word(e[0]-9,e[1]-8,'外耳道',white,'end');
        svg += word((box[0][0]+box[2][0])/2,box[0][1]-9,'照野',phase ? color : cyan);
        if (moving) svg += arrow('M'+(q[0]+14)+' '+q[1]+' L'+(q[0]+54)+' '+q[1]);
      } else if (kind === 'mastPoints') {
        const part = id.split('_').at(-1), area = cells.concat(cells[0]), t = on(tip), e = on(canal), j = on(joint), top = on(cells[1]);
        svg += path(area.map(on),good,2.5,dash)+word(top[0],top[1]-9,'氣室大概範圍',good);
        if (part !== 'canal') svg += path(process.map(on),white,3.5)+dot(t,white,5)+word(t[0]-12,t[1]+17,'乳突尖',white,'end');
        svg += dot(e,cyan,5)+word(e[0]-11,e[1]-9,'外耳道',cyan,'end');
        if (part === 'canal') svg += dot(j,c.amber,5)+word(j[0]-11,j[1]+16,'TMJ',c.amber,'end');
        svg += word(w/2,h-foot+(small ? 38 : 12),'骨模沒有乳突氣室和耳廓',grey);
      } else if (kind === 'nasalField') {
        // The field is 10 cm square, centred on the central ray.
        const top = turn(nasion), ray = new V(0,top.y-.0125+(now.rise || 0)/100,top.z), spine = turn(mark.acanthion);
        const [x0,y0] = flat(new V(0,ray.y+.05,ray.z+.05)), [x1,y1] = flat(new V(0,ray.y-.05,ray.z-.05));
        report((spine.y-ray.y+.05)*1000);
        svg += path([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],id === NASAL+'_high' ? color : cyan,2.5,dash);
        const at0 = flat(top), at1 = flat(ray), at2 = flat(spine), centre = id !== NASAL+'_coverage';
        svg += dot(at0,white)+word(at0[0]-9,at0[1]+(ok ? -8 : 17),'nasion',white,'end');
        if (centre) {
          svg += path([at0,at1],color,2.5,dash)+'<circle cx="'+at1[0]+'" cy="'+at1[1]+'" r="9" style="fill:none;stroke:'+color+';stroke-width:2.5"/>'+dot(at1,color,3);
          svg += word(at1[0]-15,at1[1]+(ok ? 12 : -6),ok ? '中心，下方 1.25 公分' : '中心太高',color,'end');
        }
        svg += dot(at2,ok ? good : c.amber,5)+word(at2[0]-9,at2[1]+(ok ? -8 : 18),'前鼻棘',ok ? good : c.amber,'end');
        if (!phase) svg += word((x0+x1)/2,y0-9,'照野約 10 公分見方',cyan);
        if (moving) svg += arrow('M'+(at1[0]+18)+' '+(at1[1]+2)+' L'+(at1[0]+18)+' '+(at1[1]+42));
      } else {
        const both = kind === 'nasalBoth';
        if (kind !== 'nasalSpine') {
          const a = on(nasion), b = on(rhinion);
          svg += path(bridge.map(on),good,4)+dot(a,cyan)+word(a[0]-9,a[1]-10,'額鼻縫',cyan,'end')+dot(b,good)+word(b[0]-10,b[1]+5,'鼻骨',good,'end');
        }
        if (kind === 'nasalSpine' || both) { const p = on(mark.acanthion); svg += dot(p,good,5)+word(p[0]-10,p[1]+5,'前鼻棘',good,'end'); }
        svg += word(w/2,h-foot+(small ? 38 : 12),'骨模沒有鼻軟骨和皮膚',grey);
      }
      return svg;
    }

    return {moves,stills,resting,layout,draw,owns:kind => /^(nasal|mast)/.test(kind || '')};
  };
})(window.XrayApp);
