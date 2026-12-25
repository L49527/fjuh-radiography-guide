// Left femur and right lower leg. The limb, the beam or the plate moves, never the camera.
(function (App) {
  App.createLegModel = function ({T,scene,decodeBase64,renderModel}) {
    const V = T.Vector3, M = T.Matrix4, rad = Math.PI/180;
    const labels = document.getElementById('legLabels');
    const colors = {hip:0x9fb4c8,femur:0xf0e2c4,patella:0xf2bc8d,tibia:0x8eb7fa,fibula:0x6acabd,talus:0xefd6ad,calcaneus:0xd9c3a0,other:0x7d8b99};
    const X = new V(1,0,0), Y = new V(0,1,0), Z = new V(0,0,1);
    const good = '#38d6b2', amber = '#ffbf59', cyan = '#7fdcff', grey = '#8ba3b8', white = '#dfeaf3';

    // Turn: + is internal, flex: + bends the knee, plantar: + points the toes down. Degrees are
    // drawn large to be seen. `base` is where these bones, not a patient, meet each criterion.
    const turnFaults = (a,b) => [{turn:a},{turn:b}];
    const kneeAp = ['腓骨頭約一半和脛骨重疊','重疊太多：腿外旋 → 整條腿往內轉','重疊太少：腿內旋 → 整條腿往外轉'];
    const kneeLat = ['兩髁後緣重疊','內髁偏前：腿外旋 → 整條腿往內轉','內髁偏後：腿內旋 → 整條腿往外轉'];
    const footOnly = ['整條腿一起轉，髕骨朝前','只轉腳，膝還朝外 → 整條腿往內轉'];
    const moves = {
      femur_ap_edge:{show:'plate',frame:'knee',faults:[{plate:0}],to:{plate:50},
        text:['下緣在膝關節下約 5 公分','膝關節貼邊 → 片盒往足側移']},
      femur_ap_space:{show:'diverge',frame:'whole',faults:[{fan:0}],to:{fan:1},
        text:['兩端射束是斜的，間隙沒打開不算錯','中央射束垂直 → 看兩端的射束']},
      femur_ap_knee:{show:'fibula',frame:'knee',faults:turnFaults(-18,24),to:{turn:3},text:kneeAp},
      femur_ap_hip:{show:'hip',frame:'far',faults:[{turn:-20}],to:{turn:14},
        text:['小轉子疊在股骨上，大轉子露出','小轉子露出太多：內旋不足 → 整條腿往內轉']},
      femur_ap_angles:{show:'dial',frame:'whole',faults:[{turn:3}],to:{turn:15.5},degrees:true,
        text:['髖端：整條腿內旋 15–20°','膝端：內旋約 5° → 拍髖端再往內轉']},
      femur_ap_whole:{show:'dial',frame:'whole',faults:[{turn:-20,foot:23}],to:{turn:3},text:footOnly},
      femur_lateral_flex:{show:'flex',frame:'knee',faults:[{flex:0}],to:{flex:22},
        text:['膝微彎','膝伸直 → 調到微彎']},
      femur_lateral_other:{show:'other',frame:'whole',faults:[{other:-14}],to:{other:42},
        text:['健側腿在後面，沒有疊到','健側腿疊上來 → 往後放，墊穩']},
      femur_lateral_condyles:{show:'post',frame:'knee',faults:turnFaults(-24,16),to:{},text:kneeLat},
      femur_lateral_distal:{show:'diverge',frame:'whole',faults:[{fan:0}],to:{fan:1},
        text:['兩髁下緣沒重疊，不算錯','中央射束垂直 → 看膝端的射束']},
      femur_lateral_patella:{show:'gap',frame:'knee',faults:[{turn:-26}],to:{},
        text:['腿轉正，髕骨和股骨分得最開','有旋轉，間隙關起來 → 先把腿轉正']},
      femur_lateral_trauma:{show:'beam',frame:'axial',faults:[{beam:0,flex:0}],to:{beam:90,flex:0},
        text:['射束水平，骨頭沒有動','不能翻身 → 射束轉成水平']},
      leg_ap_space:{show:'diverge',frame:'whole',faults:[{fan:0}],to:{fan:1},
        text:['兩端射束是斜的，間隙關閉不算錯','中央射束垂直 → 看兩端的射束']},
      leg_ap_knee:{show:'fibula',frame:'knee',faults:turnFaults(-20,22),to:{turn:0},text:kneeAp},
      leg_ap_ankle:{show:'fibula',frame:'far',faults:turnFaults(-12,30),to:{turn:12},
        text:['腓骨遠端約一半和脛骨重疊','重疊太多：腿外旋 → 整條腿往內轉','重疊太少：腿內旋 → 整條腿往外轉']},
      leg_ap_whole:{show:'dial',frame:'whole',faults:[{turn:-22,foot:24}],to:{turn:0},text:footOnly},
      leg_ap_foot:{show:'plantar',frame:'far',faults:[{plantar:35}],to:{plantar:0},
        text:['腳和小腿約 90°','腳尖下垂 → 扶腳背屈']},
      leg_lateral_flex:{show:'flex',frame:'knee',faults:[{flex:0}],to:{flex:22},
        text:['膝微彎','膝伸直 → 調到微彎']},
      leg_lateral_parallel:{show:'parallel',frame:'whole',faults:[{tilt:9},{tilt:-9}],to:{tilt:0},
        text:['小腿平行片盒','膝偏低 → 膝下墊高','膝偏高 → 把膝放低']},
      leg_lateral_knee:{show:'post',frame:'knee',faults:turnFaults(-24,16),to:{},text:kneeLat},
      leg_lateral_ankle:{show:'distal',frame:'far',faults:turnFaults(-42,52),to:{turn:8},
        text:['腓骨疊在脛骨後半部','腓骨跑到後方：腿外旋 → 整條腿往內轉','腓骨跑到前半部：腿內旋 → 整條腿往外轉']},
      leg_lateral_whole:{show:'dial',frame:'whole',faults:[{turn:-26,foot:22}],to:{},
        text:['整條腿一起轉，兩髁疊好','只轉腳，膝還沒轉正 → 整條腿往內轉']},
      leg_lateral_tuberosity:{show:'tuber',frame:'knee',faults:[{turn:-38}],to:{},
        text:['脛骨粗隆露在前緣','有旋轉，粗隆被蓋住 → 先把腿轉正']},
      leg_lateral_supine:{show:'beam',frame:'axial',faults:[{beam:0,flex:0}],to:{beam:90,flex:0},
        text:['射束水平，骨頭沒有動','不能翻身 → 射束轉成水平']},
    };
    const base = {femur_ap:{turn:3},femur_lateral:{turn:-5,flex:22},leg_ap:{turn:0},leg_lateral:{turn:-3,flex:22}};

    // BP3D mm: x = patient left, y = superior, z = anterior (already re-ordered by point()).
    // Scene metres: +X patient left, +Y up, +Z anterior.
    const kits = {
      'left-femur':{prefix:'femur',count:9,side:1,mid:[73,600],far:'髖端',
        knee:[73,386,65],end:[96,805,76],ankle:[57,-1,78],
        names:[['大轉子','femur',[148,784,76]],['小轉子','femur',[95,746,59]],['股骨頭','femur',[84,815,88]],['股骨幹','femur',[108,600,96]],
          ['內髁','femur',[46,386,70]],['外髁','femur',[104,388,75]],['髕骨','patella',[81,381,122]],['腓骨頭','fibula',[112,350,66]],['脛骨','tibia',[66,320,104]]]},
      'right-leg':{prefix:'leg',count:6,side:-1,mid:[-73,190],far:'踝端',
        knee:[-73,386,65],end:[-57,0,78],ankle:[-57,-1,78],
        names:[['內髁','femur',[-46,386,70]],['外髁','femur',[-104,388,75]],['髕骨','patella',[-81,381,122]],['脛骨粗隆','tibia',[-87,340,115]],['腓骨頭','fibula',[-112,350,66]],
          ['脛骨幹','tibia',[-66,190,95]],['腓骨幹','fibula',[-102,190,68]],['內踝','tibia',[-38,-2,80]],['外踝','fibula',[-90,-15,62]],['距骨','talus',[-66,-12,96]],['跟骨','calcaneus',[-72,-50,50]]]},
    };
    for (const kit of Object.values(kits)) {
      kit.at = (x,y,z) => new V((x-kit.mid[0])/1000,(y-kit.mid[1])/1000,(z-76)/1000);
      for (const key of ['knee','end','ankle']) kit[key] = kit.at(...kit[key]);
      // The turn runs along the limb, from the knee to the far joint.
      kit.axis = kit.end.clone().sub(kit.knee).normalize();
      if (kit.axis.y < 0) kit.axis.negate();
      kit.group = new T.Group();
      kit.group.name = 'BodyParts3D ' + kit.prefix;
      kit.group.visible = false;
      kit.parts = {}; // kind -> [{mesh, points, right}]
      scene.add(kit.group);
    }

    let kit = null, topic = null, examId = '', frame = 0;
    const state = {pose:{},phase:0,ok:true};
    const guides = document.createElementNS('http://www.w3.org/2000/svg','g');
    guides.setAttribute('data-leg-guides','');

    function supports(e) {
      const k = kits[e?.model];
      if (!k) return false;
      if (k.loaded) return true;
      const parts = window.XRAY_DATA[k.prefix+'Parts'], source = window.XRAY_DATA[k.prefix+'Anatomy'];
      if (parts?.length !== k.count || !source) return false;
      const data = decodeBase64(source);
      if (parts.reduce((sum,[,,n,j]) => sum+2*(n+j),0) !== data.byteLength) return false;
      let offset = 0;
      for (const [name,kind,n,j] of parts) {
        const raw = new Int16Array(data,offset,n);
        offset += n*2;
        const index = new Uint16Array(data,offset,j);
        offset += j*2;
        const xyz = new Float32Array(n), points = [];
        for (let i=0; i<n; i+=3) {
          const p = k.at(raw[i]/10,raw[i+2]/10,-raw[i+1]/10);
          p.toArray(xyz,i);
          points.push(p);
        }
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
        geometry.setIndex(new T.BufferAttribute(index,1));
        geometry.computeVertexNormals();
        const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color:colors[kind],roughness:.72}));
        mesh.name = name;
        mesh.matrixAutoUpdate = false;
        k.group.add(mesh);
        (k.parts[kind] ||= []).push({mesh,points,name});
      }
      prepare(k);
      k.loaded = true;
      return true;
    }

    // Only the vertices each criterion needs, picked once in the unposed bones.
    function prepare(k) {
      const cut = (kind,y0,y1,test = () => true) => k.parts[kind][0].points.filter(p => {
        const y = p.y*1000+k.mid[1];
        return y >= y0 && y <= y1 && test(p);
      });
      const lateral = p => k.side*(p.x-k.knee.x) > 0;
      k.sets = {
        fibHead:cut('fibula',345,353),tibHead:cut('tibia',345,353),
        medPost:cut('femur',366,400,p => !lateral(p)),latPost:cut('femur',366,400,lateral),
        patella:cut('patella',374,386),trochlea:cut('femur',366,410),
        tubercle:cut('tibia',334,346),
        lowMed:[cut('femur',366,400,p => !lateral(p)).reduce((a,p) => p.y < a.y ? p : a)],
        lowLat:[cut('femur',366,400,lateral).reduce((a,p) => p.y < a.y ? p : a)],
      };
      if (k.prefix === 'leg') Object.assign(k.sets,{fibEnd:cut('fibula',7,17),tibEnd:cut('tibia',7,17)});
      else Object.assign(k.sets,{lesser:cut('femur',730,756,p => p.z < k.at(0,0,66).z),shaft:cut('femur',692,708)});
    }

    const about = (m,p) => new M().makeTranslation(p.x,p.y,p.z).multiply(m).multiply(new M().makeTranslation(-p.x,-p.y,-p.z));

    function setPose(p) {
      const {turn = 0,flex = 0,foot = 0,plantar = 0,tilt = 0,other = 0} = p;
      const whole = about(new M().makeRotationAxis(Z,k3(tilt)),new V()).multiply(about(new M().makeRotationAxis(kit.axis,-kit.side*turn*rad),kit.knee));
      const thigh = kit.prefix === 'leg'; // the lower leg lesson bends the thigh instead
      const bend = f => about(new M().makeRotationAxis(X,f*flex*rad),kit.knee);
      const ankle = about(new M().makeRotationAxis(Y,-kit.side*foot*rad).multiply(new M().makeRotationAxis(X,plantar*rad)),kit.ankle);
      const local = {femur:thigh ? bend(-1) : new M(),patella:bend(thigh ? -.45 : .55),tibia:thigh ? new M() : bend(1),fibula:thigh ? new M() : bend(1),talus:ankle,calcaneus:ankle};
      for (const [kind,list] of Object.entries(kit.parts)) for (const {mesh,name} of list) {
        if (kind === 'hip') continue;
        if (kind === 'other') {
          // The healthy leg swings at its own hip. The knee follows with a bend.
          const hip = kit.at(-96,805,76), knee = kit.at(-73,386,65);
          mesh.visible = ['other','beam'].includes(moves[topic?.id]?.show);
          mesh.matrix.copy(about(new M().makeRotationAxis(X,other*rad),hip));
          if (/tibia|fibula/.test(name)) mesh.matrix.multiply(about(new M().makeRotationAxis(X,Math.max(0,other)*.9*rad),knee));
        } else mesh.matrix.copy(whole).multiply(local[kind]);
        mesh.matrixWorldNeedsUpdate = true;
      }
      kit.group.updateMatrixWorld(true);
    }
    const k3 = tilt => -kit.side*tilt*rad;

    const keys = ['turn','flex','foot','plantar','tilt','other','beam','fan','plate'];
    function pose(move,fault,x) {
      const rest = {...base[examId]}, to = {...rest,...move?.to}, from = fault ? {...rest,...move.faults[fault-1]} : to, now = {};
      for (const key of keys) now[key] = (from[key] || 0)+((to[key] || 0)-(from[key] || 0))*x;
      Object.assign(state,{pose:now,phase:fault,ok:!fault || x === 1});
      setPose(now);
    }

    // Three phases. Two faults: criterion, fault one, fault two.
    // One fault: the fault twice, then the correction.
    function correct(t,u,motion) {
      const move = moves[t.id];
      cancelAnimationFrame(frame);
      if (!move) return pose(null,0,0);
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
      const next = kits[t.model];
      if (kit && kit !== next) kit.group.visible = false;
      kit = next;
      examId = t.exam;
      topic = t;
      kit.group.visible = true;
      labels.removeAttribute('hidden');
      correct(t,u,motion);
    }

    function layout(t) {
      const femur = kits[t.model].prefix === 'femur', s = kits[t.model].side, frameName = moves[t.id]?.frame || t.frame || 'whole';
      // From the tube in the lateral projection: the medial side.
      const views = {front:[0,0,4],back:[0,0,-4],side:[-s*4,0,0],angle:[s*2.6,.7,3],high:[0,-4,.02]};
      const mm = (x,y,z = 76) => kits[t.model].at(x*s,y,z), other = moves[t.id]?.show === 'other';
      const phone = innerWidth < 660; // the caption sits higher on a phone
      const [center,height] = frameName === 'knee' ? [mm(73,femur ? 372 : 366,moves[t.id]?.show === 'plate' ? 76 : 70),.115] :
        frameName === 'far' ? (femur ? [mm(96,756),.115] : [mm(60,phone ? -10 : 8),phone ? .13 : .115]) :
        frameName === 'axial' ? [mm(femur ? 20 : 73,femur ? 500 : 190,66),femur ? .16 : .13] :
        phone ? (femur ? [mm(80,437),.42] : [mm(73,42),.4]) : femur ? [mm(80,520),.34] : [mm(73,95),.33]; // the caption sits below the joint
      return {views,center,height,width:height*(frameName === 'axial' ? .8 : frameName === 'whole' && !other ? .7 : 1)};
    }

    function annotate(camera,width,height) {
      if (!width || !height || !topic) return;
      labels.setAttribute('viewBox','0 0 '+width+' '+height);
      const move = moves[topic.id];
      guides.innerHTML = move ? draw(move,camera,width,height) : drawNames(camera,width,height);
      if (!guides.isConnected) labels.append(guides);
    }

    const posed = (kind,p) => p.clone().applyMatrix4(kit.parts[kind][0].mesh.matrix);
    const owner = {fibHead:'fibula',tibHead:'tibia',fibEnd:'fibula',tibEnd:'tibia',medPost:'femur',latPost:'femur',patella:'patella',trochlea:'femur',tubercle:'tibia',lesser:'femur',shaft:'femur',lowMed:'femur',lowLat:'femur'};
    const set = name => kit.sets[name].map(p => posed(owner[name],p));
    const span = (points,axis) => [Math.min(...points.map(p => p[axis])),Math.max(...points.map(p => p[axis]))];
    const middle = points => points.reduce((sum,p) => sum.add(p),new V()).multiplyScalar(1/points.length);

    function drawNames(camera,w,h) {
      const shown = kit.names.map(([name,bone,p]) => {
        const s = posed(bone,kit.at(...p)).project(camera);
        return {name,x:(s.x+1)*w/2,y:(1-s.y)*h/2};
      }).filter(({x,y}) => x > w*.1 && x < w*.9 && y > 14 && y < h-50).sort((a,b) => b.y-a.y);
      const next = {left:h-62,right:h-62};
      const placed = shown.map(({name,x,y}) => {
        const left = x < w/2, side = left ? 'left' : 'right', ty = Math.min(y,next[side]);
        next[side] = ty-22;
        return {name,x,y,left,side,ty};
      });
      const top = {left:14,right:14}; // names stacked upwards must not leave the frame
      placed.reverse().forEach(p => { p.ty = Math.max(p.ty,top[p.side]); top[p.side] = p.ty+20; });
      return placed.map(({name,x,y,left,ty}) => {
        const tx = left ? w*.12+8 : w*.88-8;
        return '<path d="M'+x+' '+y+' L'+(left ? tx+30 : tx-30)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><text x="'+tx+'" y="'+ty+'" text-anchor="middle" dy=".35em">'+name+'</text>';
      }).join('');
    }

    function draw(move,camera,w,h) {
      const {pose:now,phase,ok} = state, s = kit.side, show = move.show;
      const color = ok ? good : amber, small = w < 420, foot = small ? 84 : 70;
      const flat = p => { const q = p.clone().project(camera); return [(q.x+1)*w/2,(1-q.y)*h/2]; };
      const path = (points,c,size,extra = '') => '<path d="M'+points.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')+'" style="fill:none;stroke:'+c+';stroke-width:'+size+extra+'"/>';
      const dash = ';stroke-dasharray:5 4';
      const dot = ([x,y],c,r = 4) => '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" style="fill:'+c+'"/>';
      const word = (x,y,text,c = white,anchor = 'middle') => '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="'+anchor+'" style="font-size:'+(small ? 11 : 13)+'px;fill:'+c+';paint-order:stroke;stroke:#08111c;stroke-width:3.5px;stroke-linejoin:round">'+text+'</text>';
      const arrow = (d,c = color,size = 3) => '<path data-leg-arrow="" d="'+d+'" style="fill:none;stroke:'+c+';stroke-width:'+size+'" marker-end="url(#'+(c === cyan ? 'legRay' : 'legArr')+')"/>';
      const head = (id,c) => '<marker id="'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" style="fill:'+c+';stroke:none"/></marker>';
      const tick = ([x,y],c,r = 9) => path([[x,y-r],[x,y+r]],c,2.5);
      const kit2d = {w,h,foot,small,color,path,word,arrow,dot,dash};
      let svg = '<defs>'+head('legArr',color)+head('legRay',cyan)+'</defs>';
      for (const key of keys) guides.dataset[key] = now[key].toFixed(2);
      delete guides.dataset.offset;
      const mark = v => { guides.dataset.offset = v.toFixed(3); };

      // Bar across the fibula: the part over the tibia is thick.
      const overlap = (fibName,tibName,axis) => {
        const fib = set(fibName), tib = set(tibName), [f0,f1] = span(fib,axis), [t0,t1] = span(tib,axis), c = middle(fib);
        const place = v => { const p = c.clone(); p[axis] = v; return flat(p); };
        const a = Math.max(f0,t0), b = Math.min(f1,t1);
        svg += path([place(f0),place(f1)],white,2.5)+tick(place(f0),white)+tick(place(f1),white);
        if (b > a) svg += path([place(a),place(b)],color,7);
        return {share:Math.max(0,b-a)/(f1-f0),place,f0,f1,t0,t1};
      };

      if (show === 'fibula') {
        const ends = move.frame === 'far' ? ['fibEnd','tibEnd'] : ['fibHead','tibHead'];
        const o = overlap(...ends,'x');
        mark(o.share);
        const edge = o.place(s > 0 ? o.t1 : o.t0), outer = o.place(s > 0 ? o.f1 : o.f0);
        svg += path([[edge[0],edge[1]-34],[edge[0],edge[1]+34]],cyan,2,dash)+word(edge[0],edge[1]-42,'脛骨外緣',cyan);
        svg += word(outer[0]+s*8,outer[1]+26,move.frame === 'far' ? '腓骨遠端' : '腓骨頭',white,s > 0 ? 'start' : 'end');
        svg += dial(now,ok,kit2d);
      } else if (show === 'post' || show === 'distal') {
        if (show === 'post') {
          const med = set('medPost').reduce((a,p) => p.z < a.z ? p : a), lat = set('latPost').reduce((a,p) => p.z < a.z ? p : a);
          mark((med.z-lat.z)*1000);
          for (const [p,c,name,row] of [[lat,cyan,'外髁後緣',0],[med,ok ? good : '#ffa534','內髁後緣',1]]) {
            const [x,y] = flat(p);
            svg += path([[x,y-30],[x,y+24]],c,row && ok ? 5 : 2.5)+dot([x,y],c);
            svg += path([[w*.05,h*.06+row*18],[w*.05+20,h*.06+row*18]],c,3)+word(w*.05+26,h*.06+4+row*18,name,c,'start');
          }
          const o = overlap('fibHead','tibHead','z'), [x,y] = o.place(o.f0);
          guides.dataset.share = o.share.toFixed(3);
          svg += word(x-s*8,y+24,'腓骨頭',white,s > 0 ? 'end' : 'start');
        } else {
          const o = overlap('fibEnd','tibEnd','z'), half = o.place((o.t0+o.t1)/2), centre = (o.f0+o.f1)/2;
          mark((centre-o.t0)/(o.t1-o.t0));
          const y = half[1]-30, a = o.place(o.t0), b = o.place(o.t1);
          svg += path([[a[0],y],[b[0],y]],cyan,3)+tick([a[0],y],cyan,6)+tick([b[0],y],cyan,6)+path([[half[0],y-8],[half[0],half[1]+34]],cyan,2,dash);
          svg += word((a[0]+half[0])/2,y-12,'後半',cyan)+word((b[0]+half[0])/2,y-12,'前半',cyan)+dot(o.place(centre),color,5.5);
          svg += word(o.place(centre)[0],half[1]+28,'腓骨',white);
        }
        svg += dial(now,ok,kit2d);
      } else if (show === 'hip') {
        const small3 = set('lesser').reduce((a,p) => s*p.x < s*a.x ? p : a), edge = set('shaft').reduce((a,p) => s*p.x < s*a.x ? p : a);
        const great = posed('femur',kit.at(149*s,784,76)), [x,y] = flat(small3), [ex,ey] = flat(edge), [gx,gy] = flat(great);
        mark(s*(edge.x-small3.x)*1000);
        svg += path([[ex,ey+16],[ex,y-22]],cyan,2,dash)+word(ex-s*6,ey+30,'股骨內緣',cyan,'end');
        svg += path([[x,y],[ex,y]],color,6)+dot([x,y],color,5)+word(x-s*10,y-10,'小轉子',color,s > 0 ? 'end' : 'start');
        svg += dot([gx,gy],white,4)+word(gx+s*8,gy+5,'大轉子',white,'start')+dial(now,ok,kit2d);
      } else if (show === 'dial') {
        const p = posed('patella',kit.at(81*s,381,122)), q = flat(p);
        mark(now.turn);
        svg += dot(q,color,5)+word(q[0]+s*12,q[1]-8,'髕骨',color,s > 0 ? 'start' : 'end')+dial(now,ok,kit2d,move.degrees ? Math.round(now.turn+2) : null);
      } else if (show === 'flex') {
        const top = posed('femur',kit.at(88*s,480,80)), mid = posed('femur',kit.at(75*s,384,78)), low = posed('tibia',kit.at(70*s,285,79));
        mark(now.flex);
        const a = flat(mid), b = flat(top), far = [0,1].map(i => a[i]+(a[i]-b[i])*.9);
        svg += path([b,a],color,3)+path([a,flat(low)],color,3)+path([a,far],grey,1.6,dash)+dot(a,color,5);
      } else if (show === 'other') {
        const own = flat(posed('femur',kit.at(100,560,90)));
        const knee = kit.at(-73,386,65).applyMatrix4(kit.parts.other.find(p => /femur/.test(p.name)).mesh.matrix), q = flat(knee);
        mark(now.other);
        svg += word(own[0]+14,own[1],'患側腿',white,'start')+dot(q,color,5)+word(q[0]+(now.other > 14 ? -10 : 14),q[1]+24,'健側腿',color,now.other > 14 ? 'end' : 'start');
        if (!ok) svg += arrow('M'+(q[0]-16)+' '+(q[1]-6)+' Q'+(q[0]-56)+' '+(q[1]+4)+' '+(q[0]-92)+' '+(q[1]-20));
      } else if (show === 'gap') {
        const pat = set('patella'), y = middle(pat).y, near = span(pat,'z')[0], bone = set('trochlea').filter(p => Math.abs(p.y-y) < .007), front = span(bone,'z')[1];
        const a = flat(new V(0,y,front)), b = flat(new V(0,y,near));
        mark((near-front)*1000);
        svg += path([a,b],color,5)+tick(a,color,14)+tick(b,color,14)+word((a[0]+b[0])/2,a[1]-24,'髕股關節',color)+dial(now,ok,kit2d);
      } else if (show === 'tuber') {
        const tip = posed('tibia',kit.at(87*s,340,115)), front = span(set('tubercle'),'z')[1];
        const a = flat(tip), b = flat(new V(tip.x,tip.y,front));
        mark((front-tip.z)*1000);
        svg += path([[b[0],b[1]-34],[b[0],b[1]+34]],cyan,2,dash)+word(b[0]+s*10,b[1]-40,'脛骨前緣',cyan,s > 0 ? 'start' : 'end');
        svg += dot(a,color,6)+word(b[0]+s*12,b[1]+5,'脛骨粗隆',color,s > 0 ? 'start' : 'end')+dial(now,ok,kit2d);
      } else if (show === 'plantar') {
        const c = flat(kit.ankle), shin = flat(posed('tibia',kit.at(60*s,95,78)));
        const toe = flat(kit.ankle.clone().add(new V(0,-.02,.075).applyAxisAngle(X,now.plantar*rad))), heel = flat(kit.ankle.clone().add(new V(0,-.02,-.035).applyAxisAngle(X,now.plantar*rad)));
        mark(now.plantar);
        svg += path([shin,c],white,3)+path([heel,toe],color,3.5)+dot(c,color,4)+word(toe[0]+s*4,toe[1]+20,'腳尖',color);
        if (!ok) svg += arrow('M'+(toe[0]+s*14)+' '+(toe[1]+6)+' Q'+(toe[0]+s*22)+' '+(toe[1]-24)+' '+(toe[0]+s*8)+' '+(toe[1]-46));
      } else if (show === 'plate') {
        const joint = kit.at(73*s,375,76), edge = joint.clone().add(new V(0,-now.plate/1000,0));
        const [l,r] = [-.085,.085].map(x => flat(edge.clone().add(new V(x,0,0)))), up = -h*.6, a = flat(joint), b = flat(edge);
        mark(now.plate/10);
        svg += path([[l[0],l[1]+up],l,r,[r[0],r[1]+up]],cyan,3)+word(r[0]-4,r[1]+18,'片盒下緣',cyan,'end');
        svg += path([[a[0]-60,a[1]],[a[0]+60,a[1]]],white,2,dash)+word(r[0]+8,a[1]+4,'膝關節',white,'start');
        svg += now.plate > 4 ? path([[a[0]+46,a[1]],[b[0]+46,b[1]]],color,3)+(ok ? word(a[0]+54,(a[1]+b[1])/2+4,'約 5 公分',good,'start') : '') : '';
        if (!ok) svg += arrow('M'+(r[0]-14)+' '+(a[1]-44)+' L'+(r[0]-14)+' '+(a[1]-12));
      } else if (show === 'parallel') {
        const x = s*.075, line = [.26,-.27].map(y => flat(new V(x,y,0)));
        const knee = posed('tibia',kit.knee), ankle = posed('tibia',kit.ankle), k = flat(knee), a = flat(ankle);
        mark(now.tilt);
        const plateAt = flat(new V(x,-.02,0));
        svg += path(line,grey,5)+word(plateAt[0]+s*8,plateAt[1],'片盒',grey,s > 0 ? 'start' : 'end')+path([k,a],color,3)+dot(k,color)+dot(a,color)+word(k[0]-s*12,k[1]+4,'膝',color,s > 0 ? 'end' : 'start')+word(a[0]-s*12,a[1]+4,'踝',color,s > 0 ? 'end' : 'start');
        if (!ok) { const d = now.tilt > 0 ? -s : s; const y = k[1]+(small ? 26 : 34); svg += arrow('M'+(k[0]+d*22)+' '+y+' L'+(k[0]+d*62)+' '+y); }
      } else if (show === 'diverge') {
        // The tube stands one metre away, outside the picture. Only the rays fan out.
        const ap = examId.endsWith('_ap'), mid = kit.at(73*s,kit.prefix === 'femur' ? 580 : 185,76), far = 1, plate = ap ? -.09 : .09;
        const spot = (along,y) => ap ? new V(mid.x,mid.y+y,along) : new V(mid.x+s*along,mid.y+y,mid.z);
        const ray = (y,c = cyan) => {
          const source = ap ? far : -far, end = plate, start = ap ? .19 : -.17;
          const yAt = v => y*(v-source)/(end-source);
          return arrow('M'+flat(spot(start,yAt(start))).join(' ')+' L'+flat(spot(end,yAt(end))).join(' '),c,2.4);
        };
        const reach = kit.prefix === 'femur' ? .245 : .23, corner = flat(spot(plate,.27));
        // Outside the plate: behind the leg (AP) or beyond its lateral side.
        const outside = ap ? -s : s, plateName = word(corner[0]+outside*8,corner[1]+4,'偵測板',grey,outside > 0 ? 'start' : 'end');
        svg += path([.29,-.27].map(y => flat(spot(plate,y))),grey,5)+plateName+ray(0);
        mark(now.fan);
        if (now.fan > .02) for (const y of [-1,-.5,.5,1]) svg += ray(y*reach*now.fan);
        svg += word(flat(spot(ap ? .19 : -.17,0))[0],flat(spot(0,0))[1]-10,'射束',cyan);
        if (!ap && ok) {
          // Where one ray per condyle lands. The far (medial) condyle falls lower.
          const drop = name => { const p = set(name)[0], d = s*(p.x-mid.x); return mid.y+(p.y-mid.y)*(plate+far)/(d+far); };
          for (const [name,c,dy,text] of [['lowMed','#ffa534',14,'內髁下緣'],['lowLat',good,-6,'外髁下緣']]) {
            const q = flat(new V(mid.x+s*plate,drop(name),0));
            svg += dot(q,c,4.5)+word(q[0]+s*9,q[1]+dy,text,c,'start');
          }
          guides.dataset.drop = ((drop('lowLat')-drop('lowMed'))*1000).toFixed(2);
        }
      } else if (show === 'beam') {
        // From the feet: the front of the leg is up. The plate stands between the legs.
        const c = kit.at(73*s,kit.prefix === 'femur' ? 500 : 190,76), a = now.beam*rad;
        const at = (r,off = 0) => { const dx = s*Math.sin(a), dz = Math.cos(a); return flat(new V(c.x+dx*r+dz*off*s,c.y,c.z+dz*r-dx*off*s)); };
        mark(now.beam);
        const p0 = at(-.066,-.075), p1 = at(-.066,.06), from = at(.125);
        svg += path([p0,p1],grey,5)+arrow('M'+from.join(' ')+' L'+at(-.05).join(' '),cyan)+word(from[0],from[1]-10,'射束',cyan);
        svg += word(p1[0],p1[1]+(now.beam > 45 ? 18 : 20),'片盒',grey)+word(w*.03+4,h*.06,'從腳端看，上方是腿的前面',white,'start');
        if (!ok) svg += arrow('M'+at(.115,.03).join(' ')+' Q'+at(.12,.06).join(' ')+' '+at(.1,.085).join(' '));
      }
      const text = move.text[ok ? 0 : phase]+(ok ? ' ✓' : ''), size = Math.min(small ? 11.5 : 13,(w-46)/(text.length*1.06));
      const bw = Math.min(w-16,text.length*size*1.06+30);
      return svg+'<rect x="'+(w-bw)/2+'" y="'+(h-foot)+'" width="'+bw+'" height="28" rx="14" style="fill:rgba(8,14,24,.88);stroke:'+color+';stroke-width:1.5"/>'+
        '<text data-leg-caption="" x="'+w/2+'" y="'+(h-foot+19)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+color+'">'+text+'</text>';
    }

    // The limb from the feet, front of the leg up: where the kneecap and the foot point.
    function dial(now,ok,{w,h,foot,small,color,path,word,arrow,dash},degrees = null) {
      const s = kit.side, r = small ? 20 : Math.min(34,w*.07), cx = s > 0 ? w*.13+6 : w*.87-6, cy = h-foot-r-(small ? 34 : 40);
      const point = (deg,k,off = 0) => { const a = deg*rad; return [cx-s*Math.sin(a)*r*k+Math.cos(a)*off,cy-Math.cos(a)*r*k-s*Math.sin(a)*off]; };
      const rest = base[examId].turn, lateral = examId.endsWith('lateral');
      let svg = word(cx,cy-r*1.75-(moves[topic.id].faults[0].foot ? 24 : 9),'從腳端看',grey);
      svg += '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" style="fill:rgba(20,36,54,.9);stroke:'+color+';stroke-width:2"/>';
      svg += lateral ? path([[cx+s*(r+8),cy-r-8],[cx+s*(r+8),cy+r+8]],grey,4) : path([[cx-r-8,cy+r+8],[cx+r+8,cy+r+8]],grey,4);
      const turn = lateral ? now.turn-rest : now.turn;
      svg += path([point(turn,0),point(turn,1.5)],color,3)+path([point(turn,.92,-7),point(turn,1.2),point(turn,.92,7)],color,3);
      if (now.foot) svg += path([point(turn+now.foot,.2),point(turn+now.foot,1.5)],cyan,2.5,dash)+word(...[point(turn+now.foot,1.5)].map(([x,y]) => [x-s*4,y-2])[0],'腳',cyan,s > 0 ? 'end' : 'start');
      if (degrees !== null) svg += word(cx,cy+r+24,'內旋約 '+degrees+'°',color);
      if (!ok) {
        const goal = moves[topic.id].to.turn ?? rest, d = Math.sign(goal-now.turn), a = turn+d*22, b = turn+d*72;
        svg += arrow('M'+point(a,1.32).join(' ')+' Q'+point((a+b)/2,1.5).join(' ')+' '+point(b,1.32).join(' '),color,2);
      }
      return svg;
    }

    return {
      supports,update,annotate,layout,
      hide() { cancelAnimationFrame(frame); topic = null; if (kit) kit.group.visible = false; labels.setAttribute('hidden',''); },
    };
  };
})(window.XrayApp);
