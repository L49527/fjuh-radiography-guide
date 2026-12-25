// Elbow, wrist, hand and shoulder corrections on the shared joint viewer.
// Each move starts on a fault and returns to the pose where this bone model
// meets the criterion. Angles are enlarged for teaching.
(function (App) {
  // On a phone, labels that would overlap are left out. Landmark names stay first,
  // then the side sketch, then status words, the result caption and plain bone names.
  // Hidden sketches and captions stay hidden in that chapter, so they do not blink.
  // Landmark names return as soon as there is room.
  let hidden = {key:'',names:new Set()};
  App.hideOverlaps = function (svg,topicId,w,h) {
    for (const e of svg.querySelectorAll('[data-overlap-hidden]')) { e.style.visibility = ''; e.removeAttribute('data-overlap-hidden'); }
    if (document.body.dataset.guided !== 'true' || svg.closest('dialog') || w >= 560) return;
    const key = [topicId,w,h].join();
    if (hidden.key !== key) hidden = {key,names:new Set()};
    const area = e => e.getBoundingClientRect();
    const hit = (a,b) => a.left < b.right-1 && a.right > b.left+1 && a.top < b.bottom-1 && a.bottom > b.top+1;
    const hide = e => { e.style.visibility = 'hidden'; e.setAttribute('data-overlap-hidden',''); };
    const leader = rect => {
      const dot = rect.previousElementSibling, lead = dot?.previousElementSibling, css = lead?.getAttribute('style');
      return dot?.tagName === 'circle' && lead?.tagName === 'path' && (!css || /stroke-width:1\.5$/.test(css)) ? [dot,lead] : [];
    };
    const kept = ['playerLeftLabel','jointExpand'].map(id => document.getElementById(id)).filter(e => e?.getClientRects().length).map(area);
    const items = [...svg.querySelectorAll('rect')].filter(r => r.getClientRects().length && r.nextElementSibling?.tagName === 'text').map(rect => {
      const text = rect.nextElementSibling, name = text.textContent, d = rect.dataset;
      const caption = 'caption' in d || text.hasAttribute('data-motion-label');
      const rank = caption ? 3 : rect.closest('[data-bone]') ? 4 : 'inset' in d ? 1 : text.hasAttribute('data-minor') || /^(對齊|重疊|約 90 度|太直|太彎|手腕側位)$/.test(name) ? 2 : 0;
      return {rect,text,rank,id:caption ? 'caption' : name,box:area(rect)};
    }).sort((a,b) => a.rank-b.rank);
    // Points along the turn arrows. A plain bone name under an arrow is left out as well.
    const arrows = [...svg.querySelectorAll('path[marker-end]')].flatMap(p => { const n = p.getTotalLength(); return Array.from({length:13},(_,i) => p.getPointAtLength(n*i/12)); });
    const crossed = r => { const [x,y,rw,rh] = ['x','y','width','height'].map(k => +r.getAttribute(k)); return arrows.some(p => p.x > x-3 && p.x < x+rw+3 && p.y > y-3 && p.y < y+rh+3); };
    for (const {rect,text,rank,id,box} of items) {
      if (!hidden.names.has(id) && !kept.some(k => hit(box,k)) && !(rank === 4 && crossed(rect))) { kept.push(box); continue; }
      if (rank) hidden.names.add(id);
      if (rank === 4) hide(rect.closest('[data-bone]'));
      else if (rank === 1) {
        // Names that merely lie over the sketch are not part of it.
        const names = new Set(items.filter(i => i.rect !== rect).flatMap(i => [i.rect,i.text,...leader(i.rect)]));
        for (const e of rect.parentNode.children) {
          if (names.has(e)) continue;
          const b = area(e);
          if (b.left >= box.left-2 && b.right <= box.right+2 && b.top >= box.top-2 && b.bottom <= box.bottom+2) hide(e);
        }
      } else {
        hide(rect); hide(text);
        // A name takes its own thin leader line with it.
        leader(rect).forEach(hide);
      }
    }
  };
  // Drawing helpers shared by the short and long arm models. They read the projected bones.
  const range = (pts,f) => pts.reduce(([lo,hi],p) => { const v = f(p); return [Math.min(lo,v),Math.max(hi,v)]; },[Infinity,-Infinity]);
  App.armGuideKit = function ({V,move,ok,mesh,camera,w,h,small,color,line,tag,arrowPath,guided}) {
    const mm = 1000, blue = '#8eb7fa', pale = '#cdf1ff', orange = '#ffa534', cyan = '#34c9ef';
    const world = s => s.pts.map(p=>p.clone().applyMatrix4(mesh[s.kind].matrixWorld));
    const px = p => { const v = p.clone().project(camera); return [(v.x+1)*w/2,(1-v.y)*h/2]; };
    const best = (list,f) => list.reduce((a,b)=>f(b) > f(a) ? b : a);
    const dot = (p,c) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" style="fill:'+c+'"/>';
    const word = (x,y,t,c) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="12"'+(c ? ' style="fill:'+c+'"' : '')+'>'+t+'</text>';
    const s = small ? 38 : 50, bw = s*2+34, x0 = 12, y0 = guided ? 54 : 16;
    const cx = x0+bw/2, ground = y0+s+42;
    const box = title => '<rect data-inset="" x="'+x0+'" y="'+y0+'" width="'+bw+'" height="'+(s+68)+'" rx="8"/>'+word(cx,y0+17,title);
    const board = line(cx-s-6,ground,cx+s+6,ground,'#8ba3b8',4);
    const push = (x,y,up) => arrowPath('M'+x+' '+(up ? y+13 : y-13)+' L'+x+' '+(up ? y-13 : y+13));
    // Two joints beside the detector. The right-hand joint is the one to move.
    const level = up => {
      const a = up*Math.PI/180*1.15, mid = ground-20, x1 = cx-s*.72, x2 = cx+s*.72, dy = Math.sin(a)*s*.72;
      return box('從旁邊看')+board+line(x1,mid+dy,x2,mid-dy,color,6)+dot([x1,mid+dy],pale)+dot([x2,mid-dy],color)
        +word(x1,ground+18,move.joints[0])+word(x2,ground+18,move.joints[1])+(ok ? '' : push(x2+15,mid-dy,up < 0));
    };
    const pair = (a,b,names,vertical,len) => {
      // Long guide lines through the two edges that should coincide.
      const span = (p,c) => vertical ? line(p[0],p[1]-len,p[0],p[1]+len,c,2.5) : line(p[0]-len,p[1],p[0]+len,p[1],c,2.5);
      const first = vertical ? a[0] <= b[0] : a[1] <= b[1];
      const put = (p,name,c,before) => vertical ? tag(p[0]+(before ? -1 : 1)*(name.length*6.5+13),p[1]-len-4,name,c) : tag(p[0]-len-name.length*6.5-10,p[1]+(before ? -9 : 9),name,c);
      if (ok) return span(a,color)+(vertical ? tag(a[0],a[1]-len-14,'重疊',color) : tag(a[0]-len-24,a[1],'對齊',color));
      return span(a,orange)+span(b,cyan)+put(a,names[0],orange,first)+put(b,names[1],cyan,!first);
    };
    const overlap = (a,b,y,name,side) => {
      const [a0,a1] = range(world(a),p=>p.x), [b0,b1] = range(world(b),p=>p.x), lo = Math.max(a0,b0), hi = Math.min(a1,b1);
      const at = x => px(new V(x,y,0)), span = (u,v,c) => { const [p,r] = [at(u),at(v)]; return line(p[0],p[1],r[0],r[1],c,7); };
      const edge = at(side > 0 ? Math.max(a1,b1) : Math.min(a0,b0));
      return {share:Math.max(0,hi-lo)/(a1-a0), size:Math.max(0,hi-lo)*mm,
        svg:span(a0,a1,blue)+span(b0,b1,'#b6aed9')+(hi > lo ? span(lo,hi,color) : '')
          +(name ? tag(Math.max(48,Math.min(w-48,edge[0]+side*(name.length*6.5+16))),edge[1],name,color) : '')};
    };
    return {mm,blue,pale,orange,cyan,world,px,best,dot,word,s,cx,x0,y0,bw,ground,box,board,push,level,pair,overlap,range};
  };
  App.createArmMoves = function ({T, kind, leg}) {
    const V = T.Vector3, X = new V(1,0,0), Y = new V(0,1,0), Z = new V(0,0,1);
    const q = (axis,deg) => new T.Quaternion().setFromAxisAngle(axis,deg*Math.PI/180);
    const elbow = kind === 'elbow', wrist = kind === 'wrist', hand = kind === 'hand', shoulder = kind === 'shoulder';
    // Turn each bone model until the landmarks line up along the beam.
    const base = {
      elbowAp:q(Y,-17), elbowLat:q(Z,-13.5).multiply(q(Y,-10)),
      wristPa:q(X,-17), wristLat:q(Z,-12).multiply(q(Y,-21)),
    };
    const moves = elbow ? {
      // + lifts the anterior side towards the body: external rotation.
      eap_overlap: {key:'spin', from:[-42,4], to:-17, box:[[.004,-.002,0],.105,.125],
        text:['橈骨頭約 1/8 重疊','重疊太多：內旋 → 手臂往外轉','重疊太少：外旋 → 手臂往內轉']},
      // - lifts the forearm, + lifts the upper arm.
      eap_extension: {key:'bend', from:[-42,42], to:0, box:[[.004,.004,0],.175,.20],
        text:['伸直，鷹嘴在鷹嘴窩內','上臂貼板，關節關閉 → 伸直手肘','前臂貼板，上臂變短 → 伸直手肘']},
      // + lifts the wrist.
      elat_condyles: {key:'wrist', from:[22,-22], to:0, box:[[0,.022,.016],.115,.135], joints:['手肘','手腕'],
        text:['小頭和滑車前緣重疊','小頭偏後：手腕太高 → 降低手腕','小頭偏前：手腕太低 → 墊高手腕']},
      // - lowers the elbow below the shoulder.
      elat_level: {key:'elbow', from:[-20,20], to:0, box:[[0,.022,.016],.115,.135], joints:['肩膀','手肘'],
        text:['小頭和滑車下緣重疊','小頭偏遠端：手肘太低 → 墊高手肘','小頭偏近端：手肘太高 → 放低手肘']},
    } : wrist ? {
      // + lifts the thumb side of the palm-down wrist.
      wpa_10: {key:'palm', from:[32,-32], to:0, box:[[.004,-.004,0],.092,.105],
        text:['掌面貼平，兩側凹度相近','拇指側凹度大：外旋 → 拇指側放低','小指側凹度大：內旋 → 小指側放低']},
      // + lifts the wrist above the elbow.
      wpa_level: {key:'rim', from:[24,-24], to:0, box:[[.004,-.002,0],.080,.092], joints:['手肘','手腕'],
        text:['橈骨後緣蓋住月狀骨約 1/4','蓋住不到 1/4：手腕高 → 放低手腕','蓋住超過 1/4：手腕低 → 墊高手腕']},
      // + rolls the thumb side towards the back of the hand.
      wlat_06: {key:'roll', from:[26,-26], to:0, box:[[0,-.004,0],.088,.100],
        text:['豆狀骨在舟狀骨和頭狀骨中間','豆狀骨偏掌側：往後轉 → 往掌側轉回','舟狀骨偏掌側：往前轉 → 往背側轉回']},
      wlat_level: {key:'pole', from:[24,-24], to:0, box:[[0,-.004,0],.088,.100], joints:['手肘','手腕'],
        text:['舟狀骨和豆狀骨遠端對齊','舟狀骨偏近端：手腕高 → 放低手腕','舟狀骨偏遠端：手腕低 → 墊高手腕']},
    } : hand ? {
      hand_pa_fingers: {key:'fingers', from:[1], to:0, tol:.02, lift:14, pitch:[38,62,78], box:[[.004,-.068,.02],.135,.14],
        text:['手指伸直貼平，關節打開','手指彎曲，關節關閉 → 伸直貼平']},
      hand_oblique_fingers: {key:'fingers', from:[1], to:0, tol:.02, lift:0, pitch:[30,55,72], box:[[.004,-.068,.02],.135,.14], wedge:true,
        text:['斜墊撐住手指，關節打開','手指下垂，指骨變短 → 用斜墊撐住']},
    } : shoulder ? {
      // Degrees between the epicondylar line and the detector. + is internal rotation.
      ser_03: {key:'humerus', from:[45], to:0, box:[[-.014,-.002,0],.105,.115],
        text:['大結節在外側露出','外旋不足：兩結節疊在肱骨頭上 → 再外旋']},
      sir_03: {key:'humerus', from:[45], to:90, box:[[-.014,-.002,0],.105,.115],
        text:['小結節在內側露出','內旋不足：兩結節疊在肱骨頭上 → 再內旋']},
    } : {};
    for (const m of Object.values(moves)) m.type = 'arm';

    const mesh = {}, set = {}, fingers = [];
    // Elbow hinge: along the beam in a true lateral, through the trochlear notch.
    const seat = new V(0,.008,.001), toRest = base.elbowLat.clone().invert();
    const hingeAt = seat.clone().applyQuaternion(toRest), hingeAxis = X.clone().applyQuaternion(toRest);
    const headAt = new V(-.020,.011,.007), shaft = new V(.1636,.9855,.0446).normalize();
    const tubercle = {greater:new V(-.044,.007,.010), lesser:new V(-.020,.010,.030)};
    const epicondyle = 6.5;
    let forearm, humerus;
    function points(k,keep) {
      const pos = mesh[k].geometry.attributes.position, out = [];
      for (let i=0;i<pos.count;i++) {
        const p = new V().fromBufferAttribute(pos,i);
        if (keep(p)) out.push(p);
      }
      return {kind:k, pts:out};
    }
    function pivot(at,...list) {
      const g = new T.Group();
      g.position.copy(at);
      for (const m of list) { m.position.copy(at).negate(); g.add(m); }
      leg.add(g);
      return g;
    }
    function add(meshes) {
      for (const m of meshes) mesh[m.userData.kind] = m;
      if (elbow) {
        leg.add(mesh.humerus);
        forearm = pivot(hingeAt,mesh.radius,mesh.ulna);
        const top = range(points('radius',()=>true).pts,p=>p.y)[1];
        set.head = points('radius',p=>p.y > top-.009);
        set.beside = points('ulna',p=>p.y > top-.009 && p.y < top);
        set.capitellum = points('humerus',p=>p.y < .016 && p.x > .008 && p.x < .024);
        set.trochlea = points('humerus',p=>p.y < .016 && p.x > -.014 && p.x < .002);
        set.olecranon = points('ulna',p=>p.y > .012);
      } else if (shoulder) {
        for (const m of meshes) if (m !== mesh.humerus) leg.add(m);
        humerus = pivot(headAt,mesh.humerus);
      } else {
        leg.add(...meshes);
        if (wrist) {
          for (const k of ['scaphoid','pisiform','capitate','lunate','trapezium','trapezoid','triquetral','hamate']) set[k] = points(k,()=>true);
          const low = points('radius',p=>p.y < .020 && p.x > -.017 && p.x < 0), [back,front] = range(low.pts,p=>p.z);
          set.rim = {kind:'radius', pts:low.pts.filter(p=>p.z < back+(front-back)/3)};
        } else if (hand) {
          for (let i=2;i<=5;i++) {
            const bones = ['proximal','middle','distal'].map(level => {
              const pts = points(level+i,()=>true).pts, [lo,hi] = range(pts,p=>p.y), mid = part => {
                const list = pts.filter(part);
                return list.reduce((a,p)=>a.add(p),new V()).divideScalar(list.length);
              };
              return {mesh:mesh[level+i], near:mid(p=>p.y > hi-.006), far:mid(p=>p.y < lo+.006)};
            });
            fingers.push(bones);
          }
        }
      }
    }
    function bendFingers(move,value) {
      for (const bones of fingers) {
        const shift = new V();
        for (const [i,b] of bones.entries()) {
          if (!move) { b.mesh.quaternion.identity(); b.mesh.position.set(0,0,0); continue; }
          // Pitch towards the palm (+z), kept in the finger's own plane.
          const d = b.far.clone().sub(b.near), flat = new V(d.x,d.y,0).normalize(), axis = new V().crossVectors(flat,Z).normalize();
          const rest = Math.atan2(d.z,Math.hypot(d.x,d.y))*180/Math.PI;
          b.mesh.quaternion.copy(q(axis,move.pitch[i]*value-rest));
          const place = p => p.clone().sub(b.near).applyQuaternion(b.mesh.quaternion).add(b.near).add(shift);
          b.mesh.position.copy(place(new V()));
          const next = bones[i+1];
          if (next) shift.copy(place(next.near)).sub(next.near);
        }
      }
    }
    function pose(move,value) {
      const key = move?.key;
      if (hand) return bendFingers(move,value); // knee-model.js turns the whole hand
      if (shoulder) {
        humerus.quaternion.copy(q(shaft,move ? value+epicondyle : 0));
        return;
      }
      leg.quaternion.identity();
      leg.position.set(0,0,0);
      if (elbow) forearm.quaternion.identity();
      if (!move) return;
      if (elbow) {
        const flex = key === 'bend' ? -Math.abs(value) : key === 'spin' ? 0 : -90;
        forearm.quaternion.copy(q(hingeAxis,flex));
        if (key === 'spin') leg.quaternion.copy(q(Y,value));
        else if (key === 'bend') leg.quaternion.copy(q(hingeAxis.clone().applyQuaternion(base.elbowAp),Math.max(0,value))).multiply(base.elbowAp);
        else leg.quaternion.copy(q(key === 'wrist' ? Y : Z,value)).multiply(base.elbowLat);
        leg.position.copy(seat).sub(hingeAt.clone().applyQuaternion(leg.quaternion));
      } else if (key === 'palm') leg.quaternion.copy(q(Y,value));
      else if (key === 'rim') leg.quaternion.copy(q(X,value)).multiply(base.wristPa);
      else leg.quaternion.copy(q(key === 'roll' ? Y : Z,value)).multiply(base.wristLat);
    }

    // Everything below draws on the projected bones, so words and bones cannot disagree.
    function guides(move,{value,phase},ok,{camera,w,h,small,floor,color,line,tag,arrowPath,data,guided}) {
      const {mm,blue,pale,orange,cyan,world,px,best,dot,word,s,cx,y0,ground,box,board,push,level,pair,overlap} = App.armGuideKit({V,move,ok,mesh,camera,w,h,small,color,line,tag,arrowPath,guided});
      data.value = value.toFixed(3);
      if (move.key === 'spin') {
        const r = overlap(set.head,set.beside,-.006,'橈骨頭重疊',1);
        data.share = r.share.toFixed(3);
        const c = w/2, rr = Math.min(w*.15,58), y = floor-16, dir = value < move.to || (ok && phase === 1) ? 1 : -1;
        return r.svg+(phase ? arrowPath('M'+(c-dir*rr)+' '+(y-8)+' Q'+c+' '+(y+16)+' '+(c+dir*rr)+' '+(y-8)) : '');
      }
      if (move.key === 'bend') {
        const tip = px(best(world(set.olecranon),p=>p.y));
        const a = Math.max(0,value)*Math.PI/180, b = Math.max(0,-value)*Math.PI/180, r = s*.9, y = ground-7;
        const u = [cx-Math.cos(a)*r,y-Math.sin(a)*r], f = [cx+Math.cos(b)*r,y-Math.sin(b)*r];
        return line(tip[0],tip[1],tip[0]-w*.16,tip[1]-24,pale,1.5)+dot(tip,ok ? color : orange)+tag(tip[0]-w*.16,tip[1]-24,'鷹嘴',ok ? color : orange)
          +box('從旁邊看')+board+line(...u,cx,y,'#efd6ad',7)+line(cx,y,...f,'#6acabd',7)+word(cx-s*.6,ground+18,'上臂')+word(cx+s*.6,ground+18,'前臂')
          +(ok ? '' : push(value > 0 ? u[0]-2 : f[0]+2,(value > 0 ? u[1] : f[1])-20,false));
      }
      if (move.key === 'wrist' || move.key === 'elbow') {
        const c = world(set.capitellum), t = world(set.trochlea), front = p=>p.z, low = p=>-p.y;
        const [cf,tf,cl,tl] = [best(c,front),best(t,front),best(c,low),best(t,low)];
        data.front = ((cf.z-tf.z)*mm).toFixed(2); // + is anterior
        data.low = ((tl.y-cl.y)*mm).toFixed(2); // + is distal
        return (move.key === 'wrist' ? pair(px(cf),px(tf),['小頭','滑車'],true,h*.10) : pair(px(cl),px(tl),['小頭','滑車'],false,w*.10))+level(value);
      }
      if (move.key === 'palm') {
        const u = overlap(set.fifth ??= points('fifth metacarpal bone',p=>p.y > -.034),set.fourth ??= points('fourth metacarpal bone',p=>p.y > -.034),-.030,value > .5 ? '小指側重疊多' : '',-1);
        const r = overlap(set.trapezium,set.trapezoid,-.006,value < -.5 ? '拇指側重疊多' : '',1);
        data.ulnar = u.size.toFixed(2);
        data.radial = r.size.toFixed(2);
        // The palm seen from the fingers, thumb at screen right as in the bone view.
        const a = value*Math.PI/180, l = s*.85, side = value < 0 ? -1 : 1, foot = cx-side*l, ex = foot+side*2*l*Math.cos(a), ey = ground-6-2*l*Math.abs(Math.sin(a));
        return u.svg+r.svg+box('從手指端看')+board+line(foot,ground-6,ex,ey,color,6)+word(cx-l*.8,ground+18,'小指側')+word(cx+l*.8,ground+18,'拇指側')+(ok ? '' : push(cx+side*(l+10),ey-16 < y0+38 ? y0+38 : ey-16,false));
      }
      if (move.key === 'rim') {
        const l = world(set.lunate), [lo,hi] = range(l,p=>p.y), rim = best(world(set.rim),p=>-p.y), x = (range(l,p=>p.x)[0]+range(l,p=>p.x)[1])/2;
        data.share = ((hi-rim.y)/(hi-lo)).toFixed(3);
        const a = px(new V(x,lo,0)), b = px(new V(x,hi,0)), e = px(new V(x,rim.y,0)), k = w*.085;
        return line(a[0]-k,a[1],a[0]+k,a[1],blue,2)+line(b[0]-k,b[1],b[0]+k,b[1],blue,2)+line(e[0]-k*1.35,e[1],e[0]+k*1.35,e[1],color,3.5)
          +tag(a[0]-k-34,a[1],'月狀骨',blue)+tag(e[0]-k*1.35-46,e[1]+(Math.abs(e[1]-a[1]) < 25 ? 25*Math.sign(e[1]-a[1] || 1) : 0),'橈骨後緣',color)+level(value);
      }
      if (move.key === 'roll') {
        const names = [['scaphoid','舟狀骨',orange],['pisiform','豆狀骨','#f1ce76'],['capitate','頭狀骨',blue]];
        const edges = names.map(([k,name,c]) => ({k,name,c,p:best(world(set[k]),p=>p.z)}));
        for (const e of edges) data[e.k] = (e.p.z*mm).toFixed(2); // + is palmar
        const top = Math.min(...edges.map(e=>px(e.p)[1]))-h*.10, bottom = Math.max(...edges.map(e=>px(e.p)[1]))+h*.05;
        const order = [...edges].sort((a,b)=>px(a.p)[0]-px(b.p)[0]);
        const a = value*Math.PI/180, l = s*.95, tip = [cx+Math.sin(a)*l,ground-6-Math.cos(a)*l];
        return order.map((e,i)=>{ const x = px(e.p)[0]; return line(x,top-(2-i)*0,x,bottom,e.c,2.5)+line(x,top,x+(i-1)*62,top-22,e.c,1.5)+tag(x+(i-1)*62,top-30,e.name,e.c); }).join('')
          +box('從手指端看')+board+line(cx,ground-6,...tip,color,7)+word(cx-s*.7,ground+18,'掌側')+word(cx+s*.7,ground+18,'背側')
          +(ok ? '' : arrowPath('M'+(tip[0]+Math.sign(value)*4)+' '+(tip[1]+16)+' L'+(tip[0]-Math.sign(value)*28)+' '+(tip[1]+16)));
      }
      if (move.key === 'pole') {
        const a = best(world(set.scaphoid),p=>-p.y), b = best(world(set.pisiform),p=>-p.y);
        data.gap = ((a.y-b.y)*mm).toFixed(2); // + is scaphoid proximal
        return pair(px(a),px(b),['舟狀骨','豆狀骨'],false,w*.10)+level(value);
      }
      if (move.key === 'humerus') {
        const at = p => p.clone().applyMatrix4(mesh.humerus.matrixWorld);
        const g = at(tubercle.greater), l = at(tubercle.lesser), c = headAt.clone().applyMatrix4(leg.matrixWorld);
        data.greater = ((g.x-c.x)*mm).toFixed(2); // + is medial
        data.lesser = ((l.x-c.x)*mm).toFixed(2);
        const [a,b] = [px(g),px(l)], a1 = value*Math.PI/180, r = s*.52, y = ground-r-8;
        const e = [cx-Math.cos(a1)*r,y-Math.sin(a1)*r], m = [cx+Math.cos(a1)*r,y+Math.sin(a1)*r];
        const mark = (p,name,col,dx,dy) => line(p[0],p[1],p[0]+dx,p[1]+dy,col,1.5)+dot(p,col)+tag(p[0]+dx,p[1]+dy,name,col);
        return mark(a,'大結節',orange,-Math.min(64,Math.max(0,a[0]-38)),h*.13)+mark(b,'小結節',cyan,Math.min(50,w*.12),h*.17)
          +box('從手往上看')+board+line(...e,...m,color,5)+dot(e,orange)+dot(m,cyan)+word(cx,ground+18,'上髁連線');
      }
      // Fingers: ring each joint, and show the finger from the side.
      const f = fingers[1], at = p => px(p.clone().applyMatrix4(f[0].mesh.matrixWorld)), bone = i => p => px(p.clone().applyMatrix4(f[i].mesh.matrixWorld));
      const tip = bone(2)(f[2].far), root = at(f[0].near), length = f.reduce((n,b)=>n+b.near.distanceTo(b.far),0);
      data.reach = (f[0].near.clone().applyMatrix4(f[0].mesh.matrixWorld).distanceTo(f[2].far.clone().applyMatrix4(f[2].mesh.matrixWorld).setZ(f[0].near.clone().applyMatrix4(f[0].mesh.matrixWorld).z))/length).toFixed(3);
      let out = fingers.map(b=>[1,2].map(i=>{ const p = px(b[i].near.clone().applyMatrix4(b[i].mesh.matrixWorld)); return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(small ? 7 : 10)+'" style="fill:none;stroke:'+color+';stroke-width:2"/>'; }).join('')).join('');
      out += line(root[0],root[1],tip[0],tip[1],pale,1.5,'4 3')+box('從旁邊看')+board;
      // Wrist at the left. In the oblique the hand stands off the detector.
      const seg = [s*.72,s*.42,s*.28,s*.22], up = move.wedge ? 26 : 8, turn = [-move.lift*1.6*value,...move.pitch.map(p=>p*value*(move.wedge ? .75 : .52))];
      let x = cx-s*.95, y = ground-up;
      if (move.wedge) out += '<path d="M'+(cx-s*.2)+' '+(ground-3)+' H'+(cx+s*.9)+' V'+(ground-up+5)+' H'+(cx-s*.2)+' Z" style="fill:'+(ok ? '#38d6b255' : 'none')+';stroke:'+(ok ? color : '#8ba3b8')+';stroke-width:1.5'+(ok ? '' : ';stroke-dasharray:4 3')+'"/>';
      for (const [i,len] of seg.entries()) {
        const a = turn[i]*Math.PI/180, nx = x+Math.cos(a)*len, ny = Math.min(ground-5,y+Math.sin(a)*len);
        out += line(x,y,nx,ny,i ? color : '#e6ddd2',6)+dot([x,y],pale);
        [x,y] = [nx,ny];
      }
      return out+word(cx-s*.7,ground+18,'手腕')+word(cx+s*.6,ground+18,move.wedge ? '斜墊' : '手指');
    }
    return {moves,add,pose,guides,mesh};
  };
})(window.XrayApp);
