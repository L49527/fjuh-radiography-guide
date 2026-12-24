// Right forearm and right humerus corrections on the shared joint viewer.
// One chain: humerus, elbow hinge, radius turning about the ulna. The hinge and
// the turning axis were measured on this bone model. Angles are enlarged for teaching.
(function (App) {
  App.createLongArm = function ({T, kind, leg, local}) {
    const V = T.Vector3, X = new V(1,0,0), Y = new V(0,1,0), Z = new V(0,0,1);
    const q = (axis,deg) => new T.Quaternion().setFromAxisAngle(axis,deg*Math.PI/180);
    const forearm = kind === 'forearm';
    // Points in BodyParts3D millimetres: x patient left, y posterior, z superior.
    const seat = local(-216.5,-69.3,1044.2), headAt = local(-162,-75.5,1315.6);
    const turnAxis = local(-230.5,-71.1,1028).sub(local(-238.9,-115.2,812)).normalize(), radialHead = local(-230.5,-71.1,1028);
    const shaft = new V(.1636,.9855,.0446).normalize();
    const lateral = q(Z,10.5).multiply(q(Y,8)); // both condyles in line with X
    const hinge = X.clone().applyQuaternion(lateral.clone().invert());
    const mark = {greater:local(-189,-80,1312), lesser:local(-165,-100,1315), outer:local(-240.8,-61.2,1054), inner:local(-177.7,-68.4,1048.5)};
    const SCAN = 12.5; // the scanned elbow is already this bent, so 0 is straight and 90 a right angle
    const AP = 20, LAT = 98; // spin of the humerus, + is internal rotation
    const elbowBox = [[.020,.116,0],.115,.135], wristBox = [[0,-.105,.02],.125,.14], wholeBox = [[0,.020,0],.30,.32];
    const upperBox = [[.030,.122,0],.115,.135], lowerBox = [[-.024,-.145,0],.115,.135], armBox = [[.010,-.005,0],.345,.33];
    const spinText = ['橈骨頭約 1/8 重疊','重疊太多：內旋 → 整條手臂往外轉','重疊太少：外旋 → 整條手臂往內轉'];
    const beam = {key:'beam', from:[0], to:90, text:['射束轉成水平，手臂不動','只有一個方向 → 射束轉成水平']};
    const moves = forearm ? {
      // + lifts the wrist off the detector.
      fap_level: {key:'lift', from:[17], to:0, box:wholeBox, joints:['手肘','手腕'],
        text:['肩、肘、腕同高，前臂貼平','手腕翹起 → 前臂放平']},
      // + pronates: only the radius and the hand turn.
      fap_palm: {key:'palm', from:[150], to:0, box:[[0,-.02,0],.27,.28],
        text:['掌心向上，橈尺骨分開','手掌朝下：橈骨跨過尺骨 → 手掌轉回朝上']},
      fap_overlap: {key:'spin', from:[46,-6], to:AP, box:elbowBox, text:spinText},
      // + lifts the upper arm while the forearm stays flat.
      fap_bend: {key:'bend', from:[42], to:0, box:[[.012,.115,0],.19,.21],
        text:['伸直，鷹嘴在鷹嘴窩內','手肘彎著，鷹嘴離開窩 → 伸直手肘']},
      fal_flex: {key:'flex', from:[38,128], to:90, box:[[0,.050,.045],.27,.30],
        text:['手肘彎約 90 度','彎得太少 → 再彎到 90 度','彎得太多 → 放開到 90 度']},
      // + pronates: the radius moves towards the palm.
      fal_roll: {key:'roll', from:[-46,34], to:-6, box:wristBox,
        text:['橈尺骨遠端重疊','橈骨偏後：往後轉 → 橈側往掌側轉回','橈骨偏前：往前轉 → 橈側往背側轉回']},
      // + lifts the wrist.
      fal_wrist: {key:'wrist', from:[22,-22], to:0, box:[[0,.110,.022],.115,.135], joints:['手肘','手腕'],
        text:['小頭和滑車前緣重疊','小頭偏後：手腕太高 → 降低手腕','小頭偏前：手腕太低 → 墊高手腕']},
      // - lowers the elbow below the shoulder.
      fal_elbow: {key:'elbow', from:[-20,20], to:0, box:[[0,.110,.022],.115,.135], joints:['肩膀','手肘'],
        text:['小頭和滑車遠端對齊','小頭偏遠端：手肘太低 → 墊高手肘','小頭偏近端：手肘太高 → 放低手肘']},
      fal_whole: {key:'whole', from:[1], to:0, tol:.02, box:[[0,.035,.035],.30,.31],
        text:['手腕和手肘都是側位','手肘還是正位 → 整條手臂一起轉']},
      fal_beam: {...beam, box:wholeBox},
    } : {
      // - brings the arm against the body.
      hua_abduct: {key:'abduct', from:[-15], to:0, box:armBox,
        text:['稍微外展，手臂離開軀幹','手臂貼著身體 → 稍微外展']},
      hua_tubercle: {key:'spin', from:[66], to:AP, box:upperBox, part:'upper',
        text:['大結節在外側露出','內旋：大結節沒露出 → 整條往外轉']},
      hua_overlap: {key:'spin', from:[46,-6], to:AP, box:lowerBox, part:'lower', text:spinText},
      // - turns the trunk towards the affected side. The humerus stays still.
      hua_body: {key:'body', from:[20], to:-30, box:[[.045,.115,0],.15,.17],
        text:['肱骨頭和關節盂少重疊','肩膀離開板子 → 身體往患側轉']},
      hua_both: {key:'spin', from:[66], to:AP, box:armBox, part:'both',
        text:['大結節和兩上髁都露出','兩端都看不到側影 → 整條往外轉']},
      hul_flex: {key:'flex', from:[25], to:90, box:[[.035,-.035,0],.40,.36],
        text:['手肘彎約 90 度','手肘太直 → 能配合時彎到 90 度']},
      hul_tubercle: {key:'spin', from:[52], to:LAT, flex:90, box:upperBox, part:'upper',
        text:['小結節在內側露出','內旋不足：小結節沒露出 → 再往內轉']},
      hul_roll: {key:'spin', from:[LAT+22,LAT-22], to:LAT, flex:90, box:lowerBox, part:'condyles',
        text:['小頭和滑車前緣對齊','小頭偏前：內旋太多 → 往外轉回','小頭偏後：內旋不足 → 再往內轉']},
      hul_turn: {key:'turn', from:[AP], to:LAT, box:[[.035,-.015,0],.36,.36], part:'both',
        text:['上髁連線和板子垂直','還在正位 → 彎手肘，整條往內轉']},
      hul_beam: {...beam, box:armBox},
    };
    for (const m of Object.values(moves)) m.type = 'arm';

    const mesh = {}, set = {};
    let upper, lower, turning, trunk;
    const range = (pts,f) => pts.reduce(([lo,hi],p) => { const v = f(p); return [Math.min(lo,v),Math.max(hi,v)]; },[Infinity,-Infinity]);
    function points(k,keep) {
      const pos = mesh[k].geometry.attributes.position, out = [];
      for (let i=0;i<pos.count;i++) {
        const p = new V().fromBufferAttribute(pos,i);
        if (keep(p)) out.push(p);
      }
      return {kind:k, pts:out};
    }
    // A group that turns about `at` while its children keep the source coordinates.
    function pivot(parent,at) {
      const g = new T.Group(), inner = new T.Group();
      g.position.copy(at);
      inner.position.copy(at).negate();
      g.add(inner);
      parent.add(g);
      return {turn:g.quaternion, inner};
    }
    function add(meshes) {
      for (const m of meshes) mesh[m.userData.kind] = m;
      trunk = pivot(leg,headAt);
      upper = pivot(leg,forearm ? seat : headAt);
      lower = pivot(upper.inner,seat);
      turning = pivot(lower.inner,radialHead);
      for (const m of meshes) {
        const k = m.userData.kind;
        (k === 'humerus' ? upper : k === 'ulna' ? lower : k === 'scapula' || k === 'clavicle' ? trunk : turning).inner.add(m);
      }
      const y = z => local(0,0,z).y, x = v => local(v,0,0).x;
      set.head = points('radius',p=>p.y > y(1026));
      set.beside = points('ulna',p=>p.y > y(1026) && p.y < y(1035));
      set.olecranon = points('ulna',p=>p.y > y(1046));
      set.capitellum = points('humerus',p=>p.y < y(1051) && p.x > x(-235) && p.x < x(-222));
      set.trochlea = points('humerus',p=>p.y < y(1051) && p.x > x(-214) && p.x < x(-204));
      set.radiusEnd = points('radius',p=>p.y < y(820));
      set.ulnaEnd = points('ulna',p=>p.y < y(820));
      for (const k of ['radius','ulna']) {
        // Middle of each shaft, slice by slice, for the crossing guide.
        const all = points(k,()=>true).pts;
        set[k+'Line'] = Array.from({length:7},(_,i)=>{
          const c = y(1015)-i*.032, near = all.filter(p=>Math.abs(p.y-c) < .010);
          return near.reduce((a,p)=>a.add(p),new V()).divideScalar(near.length);
        });
      }
      if (!forearm) {
        set.ball = points('humerus',p=>p.y > y(1300) && p.x > x(-172));
        // The glenoid is the part of the scapula that faces the ball at close range.
        set.socket = points('scapula',p=>p.distanceTo(headAt) < .034 && p.y < y(1330) && set.ball.pts.some(b=>b.distanceTo(p) < .009));
      }
    }
    function pose(move,value) {
      const key = move?.key;
      leg.quaternion.identity();
      leg.position.set(0,0,0);
      if (!upper) return;
      for (const g of [upper,lower,turning,trunk]) g.turn.identity();
      if (!move) return;
      const flex = deg => lower.turn.copy(q(hinge,SCAN-deg)), turn = deg => turning.turn.copy(q(turnAxis,deg));
      flex(0);
      if (!forearm) {
        const at = key === 'turn' ? (value-AP)/(LAT-AP) : 0;
        const spin = key === 'spin' || key === 'turn' ? value : key === 'flex' ? LAT : AP;
        upper.turn.copy(q(Z,key === 'abduct' ? -value : 0)).multiply(q(shaft,spin));
        flex(key === 'flex' ? value : key === 'turn' ? 90*at : move.flex || 0);
        if (key === 'body') trunk.turn.copy(q(Y,value));
        return;
      }
      // Lateral views look along +X, with the forearm upright and the upper arm to the right.
      const side = deg => q(X,deg).multiply(lateral);
      const all = {
        lift:() => q(X,-value).multiply(q(Y,AP)),
        bend:() => { flex(value); return q(hinge.clone().applyQuaternion(q(Y,AP)),value).multiply(q(Y,AP)); },
        palm:() => { turn(value); return q(Y,AP); },
        spin:() => q(Y,value),
        beam:() => q(Y,AP),
        flex:() => { flex(value); return side(value); },
        roll:() => { flex(90); turn(value); return side(90); },
        wrist:() => { flex(90); return q(Z,-value).multiply(side(90)); },
        elbow:() => { flex(90); return q(Y,value).multiply(side(90)); },
        whole:() => { const f = 90*(1-value); flex(f); turn(-6+94*value); return q(Y,-90*value+AP*value).multiply(side(f)); },
      };
      upper.turn.copy(all[key]());
    }

    // Drawn on the projected bones, so words and bones cannot disagree.
    function guides(move,{value,phase},ok,{camera,w,h,small,floor,color,line,tag,arrowPath,data,guided}) {
      const {mm,blue,pale,orange,cyan,world,px,best,dot,word,s,cx,ground,box,board,push,level,pair,overlap} = App.armGuideKit({V,move,ok,mesh,camera,w,h,small,color,line,tag,arrowPath,guided});
      const on = (k,p) => p.clone().applyMatrix4(mesh[k].matrixWorld);
      const mid = sel => { const l = world(sel); return l.reduce((a,p)=>a.add(p),new V()).divideScalar(l.length); };
      const keep = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
      const flag = (p,name,c,dx,dy) => { const x = keep(p[0]+dx,name.length*6.5+10,w-name.length*6.5-10), y = keep(p[1]+dy,guided ? 60 : 20,floor-20); return line(p[0],p[1],x,y,c,1.5)+dot(p,c)+tag(x,y,name,c); };
      const spinArrow = () => {
        // The near side of the arm moves to screen right during internal rotation.
        const c = w/2, rr = Math.min(w*.15,58), y = floor-16, dir = value === move.to ? (move.from[phase-1] < move.to ? 1 : -1) : value < move.to ? 1 : -1;
        return phase ? arrowPath('M'+(c-dir*rr)+' '+(y-8)+' Q'+c+' '+(y+16)+' '+(c+dir*rr)+' '+(y-8)) : '';
      };
      data.value = value.toFixed(3);
      if (move.key === 'beam') {
        // The arm stays still. Only the tube and the detector go round it.
        const a = value*Math.PI/180, c = forearm ? local(-243,-90,925) : local(-190,-75,1185), d = new V(-Math.sin(a),0,Math.cos(a)), n = new V(Math.cos(a),0,Math.sin(a));
        const at = (u,v,y) => px(c.clone().addScaledVector(d,u).addScaledVector(n,v).add(new V(0,y,0)));
        const plate = [[-.07,-.05],[.07,-.05],[.07,.05],[-.07,.05]].map(([v,y])=>at(-.055,v,y));
        const from = at(.15,0,0), to = at(.035,0,0);
        data.beam = value.toFixed(1);
        const r = s*.78, y = ground-20;
        return '<path d="M'+plate.map(p=>p.join(' ')).join(' L')+' Z" style="fill:#8ba3b833;stroke:#8ba3b8;stroke-width:2.5"/>'
          +arrowPath('M'+from.join(' ')+' L'+to.join(' '))+tag(keep(from[0],30,w-30),keep(from[1]-20,guided ? 60 : 20,h),'射束',color)+tag(keep(plate[3][0],40,w-40),plate[3][1]-18,'偵測板','#8ba3b8')
          +box('從手往上看')+line(cx-s,ground,cx+s,ground,'#efd6ad',4)+dot([cx,y+8],'#efd6ad')+arrowPath('M'+(cx-Math.sin(a)*r)+' '+(y+8-Math.cos(a)*r)+' L'+(cx-Math.sin(a)*13)+' '+(y+8-Math.cos(a)*13))+word(cx,ground+18,'床面');
      }
      if (move.key === 'palm') {
        const lines = [['radius','橈骨',orange],['ulna','尺骨',cyan]].map(([k,name,c])=>{
          const p = set[k+'Line'].map(v=>px(on(k,v))), left = (k === 'radius') === (mid(set.radiusEnd).x < mid(set.ulnaEnd).x);
          return '<path d="M'+p.map(v=>v.join(' ')).join(' L')+'" style="fill:none;stroke:'+(ok ? color : c)+';stroke-width:3.5"/>'+tag(keep(p[6][0]+(left ? -46 : 46),40,w-40),p[6][1],name,ok ? color : c);
        }).join('');
        data.cross = ((mid(set.ulnaEnd).x-mid(set.radiusEnd).x)*mm).toFixed(1); // + is radius lateral
        // The hand seen from the fingers. The palm side carries the arrow.
        const a = value*Math.PI/180, l = s*.62, y = ground-s*.42, thumb = [cx-Math.cos(a)*l,y+Math.sin(a)*-l], small5 = [cx+Math.cos(a)*l,y+Math.sin(a)*l];
        const palm = [cx+Math.sin(a)*l*.5,y-Math.cos(a)*l*.5];
        return lines+box('從手指端看')+board+line(...thumb,...small5,color,7)+dot(thumb,orange)+line(cx,y,...palm,pale,2)+word(keep(palm[0]+(palm[1] < y ? 0 : 24),cx-s+8,cx+s-8),palm[1]+(palm[1] < y ? -4 : 5),'掌心',pale)+word(cx,ground+18,'橘點是拇指側');
      }
      if (move.key === 'lift') {
        const [a,b] = [mid(set.capitellum),mid(set.radiusEnd)];
        data.rise = ((b.z-a.z)*mm).toFixed(1); // + is off the detector
        return level(value);
      }
      if (move.key === 'bend') {
        const tip = px(best(world(set.olecranon),p=>p.y)), a = value*Math.PI/180, r = s*.9, y = ground-7, u = [cx-Math.cos(a)*r,y-Math.sin(a)*r];
        return flag(tip,'鷹嘴',ok ? color : orange,w*.16,-24)+box('從旁邊看')+board+line(...u,cx,y,'#efd6ad',7)+line(cx,y,cx+r,y,'#6acabd',7)+word(cx-s*.6,ground+18,'上臂')+word(cx+s*.6,ground+18,'前臂')+(ok ? '' : push(u[0]-2,u[1]-20,false));
      }
      if (move.key === 'flex') {
        // The angle between the two long axes, read on the bones.
        const e = on('humerus',seat), up = on('humerus',seat.clone().addScaledVector(shaft,.13)), down = mid(set.ulnaEnd), [c,a,b] = [e,up,down].map(px);
        data.angle = (180-up.clone().sub(e).angleTo(down.clone().sub(e))*180/Math.PI).toFixed(1);
        return line(...c,...a,'#efd6ad',2.5,'6 4')+line(...c,...b,'#6acabd',2.5,'6 4')+dot(c,color)+tag(keep(c[0]+(forearm ? 62 : -62),52,w-52),c[1]+(forearm ? 44 : 30),ok ? '約 90 度' : value < move.to ? '太直' : '太彎',color);
      }
      if (move.key === 'roll') {
        const r = mid(set.radiusEnd), u = mid(set.ulnaEnd);
        data.gap = ((r.z-u.z)*mm).toFixed(2); // + is radius towards the palm
        const a = (value-move.to)*Math.PI/180, l = s*.95, tip = [cx+Math.sin(a)*l,ground-6-Math.cos(a)*l];
        return pair(px(r),px(u),['橈骨','尺骨'],true,h*.12)+box('從手指端看')+board+line(cx,ground-6,...tip,color,7)+word(cx-s*.7,ground+18,'背側')+word(cx+s*.7,ground+18,'掌側')
          +(ok ? '' : arrowPath('M'+(tip[0]-Math.sign(value-move.to)*-4)+' '+(tip[1]+16)+' L'+(tip[0]-Math.sign(value-move.to)*28)+' '+(tip[1]+16)));
      }
      if (move.key === 'wrist' || move.key === 'elbow') {
        // The forearm points down, so the front of the humerus faces down the screen.
        const c = world(set.capitellum), t = world(set.trochlea), front = p=>-p.y, low = p=>-p.z;
        const [cf,tf,cl,tl] = [best(c,front),best(t,front),best(c,low),best(t,low)];
        data.front = ((tf.y-cf.y)*mm).toFixed(2); // + is anterior
        data.low = ((tl.z-cl.z)*mm).toFixed(2); // + is distal
        return (move.key === 'wrist' ? pair(px(cf),px(tf),['小頭','滑車'],false,w*.10) : pair(px(cl),px(tl),['小頭','滑車'],true,h*.10))+level(value);
      }
      if (move.key === 'whole') {
        const [o,i] = [on('humerus',mark.outer),on('humerus',mark.inner)], [a,b] = [px(o),px(i)], r = mid(set.radiusEnd), u = mid(set.ulnaEnd);
        data.width = (Math.abs(o.z-i.z)*mm).toFixed(1);
        data.gap = ((r.z-u.z)*mm).toFixed(2);
        return line(...a,...b,color,3)+dot(a,orange)+dot(b,cyan)+(ok ? tag(keep(a[0]-60,52,w-52),a[1]-24,'兩上髁重疊',color) : tag(keep(a[0],40,w-40),a[1]-24,'外上髁',orange)+tag(keep(b[0],40,w-40),b[1]+24,'內上髁',cyan))
          +tag(keep(px(r)[0]-70,48,w-48),px(r)[1],'手腕側位','#38d6b2');
      }
      if (move.key === 'abduct') {
        // A plain line stands for the side of the chest. It is not anatomy.
        const top = px(local(-150,-75,1255)), bottom = px(local(-166,-75,1010)), e = on('humerus',mark.inner);
        data.clear = ((local(-164,0,0).x-e.x)*mm).toFixed(1); // + is away from the trunk
        return '<path d="M'+top.join(' ')+' L'+bottom.join(' ')+' L'+(w+4)+' '+bottom[1]+' L'+(w+4)+' '+top[1]+' Z" style="fill:#d9a58c30;stroke:#d9a58c;stroke-width:2;stroke-dasharray:6 4"/>'+tag(Math.min(w-34,(bottom[0]+w)/2),(top[1]+bottom[1])/2,'軀幹','#d9a58c')
          +(ok ? '' : arrowPath('M'+(px(e)[0]-34)+' '+(px(e)[1]+34)+' L'+(px(e)[0]-78)+' '+(px(e)[1]+22)));
      }
      if (move.key === 'body') {
        const ball = range(world(set.ball),p=>p.x), socket = range(world(set.socket),p=>p.x), y = headAt.y;
        const size = Math.max(0,ball[1]-socket[0])*mm;
        data.over = size.toFixed(1);
        const [a,b,c,d] = [ball[0],ball[1],socket[0],socket[1]].map(x=>px(new V(x,y,0)));
        const r = s*.9, rad = value*Math.PI/180, py = ground-10-Math.abs(Math.sin(rad))*r;
        return line(a[0],a[1]-5,b[0],b[1]-5,blue,7)+line(c[0],c[1]+5,d[0],d[1]+5,'#b6aed9',7)+(size > 0 ? line(c[0],c[1],b[0],b[1],color,7) : '')
          +tag(keep(a[0]-6,40,w-40),a[1]-26,'肱骨頭',blue)+tag(keep(d[0]+34,40,w-40),d[1]+28,'關節盂','#b6aed9')
          +box('從腳往上看')+board+line(cx-Math.cos(rad)*r,py-Math.sin(rad)*r,cx+Math.cos(rad)*r,py+Math.sin(rad)*r,color,8)+word(cx-s*.7,ground+18,'右肩')+word(cx+s*.7,ground+18,'左肩');
      }
      // Rotation of the humerus: shoulder end, elbow end or both.
      const c = headAt.clone().applyMatrix4(leg.matrixWorld), g = on('humerus',mark.greater), l = on('humerus',mark.lesser), o = on('humerus',mark.outer), i = on('humerus',mark.inner);
      data.greater = ((g.x-c.x)*mm).toFixed(2); // + is medial
      data.lesser = ((l.x-c.x)*mm).toFixed(2);
      data.width = (Math.abs(i.x-o.x)*mm).toFixed(1);
      if (move.key === 'spin' && (forearm || move.part === 'lower')) {
        const r = overlap(set.head,set.beside,mid(set.head).y,'橈骨頭重疊',-1);
        data.share = r.share.toFixed(3);
        return r.svg+spinArrow();
      }
      if (move.part === 'condyles') {
        const a = best(world(set.capitellum),p=>p.x), b = best(world(set.trochlea),p=>p.x);
        data.front = ((a.x-b.x)*mm).toFixed(2); // + is anterior
        return pair(px(a),px(b),['小頭','滑車'],true,h*.10)+spinArrow();
      }
      const ends = (move.part !== 'upper' ? line(...px(o),...px(i),color,3)+flag(px(o),'外上髁',orange,-46,28)+flag(px(i),'內上髁',cyan,46,34) : '')
        +(move.part !== 'lower' ? flag(px(g),'大結節',orange,-Math.min(64,w*.18),h*(move.part === 'both' ? .04 : .13))+flag(px(l),'小結節',cyan,Math.min(60,w*.16),h*(move.part === 'both' ? .10 : .20)) : '');
      const a1 = (value-7)*Math.PI/180, r = s*.52, y = ground-r-8, e = [cx-Math.cos(a1)*r,y-Math.sin(a1)*r], m = [cx+Math.cos(a1)*r,y+Math.sin(a1)*r];
      return ends+box('從手往上看')+board+line(...e,...m,color,5)+dot(e,orange)+dot(m,cyan)+word(cx,ground+18,'上髁連線');
    }
    return {moves,add,pose,guides,mesh};
  };
})(window.XrayApp);
