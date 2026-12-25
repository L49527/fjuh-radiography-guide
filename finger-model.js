// Finger and thumb positioning, left hand. The receptor is the plane Z=0 and the
// beam travels along -Z. The examined digit always points to +Y.
// "turn" is the rotation of the examined digit about its own long axis:
// 0 = PA, +90 = radial side down, -90 = ulnar side down, 180 = AP.
(function(App){
  App.createFingerModel=({T,scene,decodeBase64,renderModel})=>{
    const RAD=Math.PI/180,V=T.Vector3,Q=T.Quaternion,X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
    const root=new T.Group(),hand=new T.Group(),bones=[],digits=[],svg=document.getElementById('fingerLabels');
    scene.add(root);root.add(hand);root.visible=false;
    const LINE=color=>new T.LineBasicMaterial({color});
    const plate=new T.Group(),glass=new T.Mesh(new T.PlaneGeometry(.13,.18),new T.MeshBasicMaterial({color:0x4d86a8,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));
    plate.add(glass,new T.LineSegments(new T.EdgesGeometry(glass.geometry),LINE(0x8fb3c9)));
    const field=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1,1)),LINE(0x5bdfda));
    field.add(new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x35c7c0,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})));
    const beam=new T.ArrowHelper(new V(0,0,-1),new V(0,0,.09),.06,0xffbc51,.014,.009);
    const pad=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x7fa7bd,transparent:true,opacity:.3,depthWrite:false,roughness:.9}));
    pad.add(new T.LineSegments(new T.EdgesGeometry(pad.geometry),LINE(0xa9cbdd)));
    // A 45 degree wedge: unit triangle in the XZ plane, one unit long in Y.
    const wedge=pad.clone(false),shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,0,1,0,1,0,1,1,0,1,1,1],3));
    shape.setIndex([0,1,2,3,5,4,0,4,1,0,3,4,1,5,2,1,4,5,0,2,5,0,5,3]);wedge.geometry=shape.toNonIndexed();wedge.geometry.computeVertexNormals();
    wedge.material=pad.material.clone();wedge.material.side=T.DoubleSide;
    wedge.add(new T.LineSegments(new T.EdgesGeometry(shape),LINE(0xa9cbdd)));
    root.add(plate,field,beam,pad,wedge);
    const ORDINAL=['first','second','third','fourth','fifth'];
    const quat=(axis,deg)=>new Q().setFromAxisAngle(axis,deg*RAD);
    // Rotation that carries the frame (u along the bone, r to the radial side) from one pose to another.
    function basis(u,r){
      const y=u.clone().normalize(),x=r.clone().addScaledVector(y,-r.dot(y)).normalize();
      return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,new V().crossVectors(x,y)));
    }
    function load(){
      if(bones.length)return;
      const data=decodeBase64(window.XRAY_DATA.handAnatomy),byKind={};let off=0;
      for(const [,kind,n,m] of window.XRAY_DATA.handParts){
        const raw=new Int16Array(data,off,n);off+=2*n;
        const faces=new Uint16Array(data,off,m);off+=2*m;
        const pos=new Float32Array(n);
        for(let j=0;j<n;j+=3){pos[j]=raw[j]*.0001;pos[j+1]=-raw[j+2]*.0001;pos[j+2]=raw[j+1]*.0001}
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
        const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72}));
        mesh.name=kind;mesh.matrixAutoUpdate=false;hand.add(mesh);
        bones.push(byKind[kind]={mesh,kind,pos,digit:0,level:-1,q:new Q(),p:new V()});
      }
      for(let k=1;k<=5;k++){
        const list=[ORDINAL[k-1]+' metacarpal bone',...['proximal','middle','distal'].filter(l=>k>1||l!=='middle').map(l=>l+k)].map(n=>byKind[n]);
        const cog=list.map(b=>mean(b.pos)),dir=cog.at(-1).clone().sub(cog[0]).normalize();
        list.forEach((b,i)=>{b.digit=k;b.level=i;Object.assign(b,ends(b.pos,axis(b.pos,cog[i],dir)))});
        const joints=[list[0].base];
        for(let i=1;i<list.length;i++)joints.push(list[i-1].head.clone().add(list[i].base).multiplyScalar(.5));
        joints.push(list.at(-1).tip);
        list.forEach((b,i)=>{b.from=joints[i];b.len=joints[i].distanceTo(joints[i+1]);b.u=joints[i+1].clone().sub(joints[i]).normalize()});
        digits[k]=list;
      }
      // Carry the radial direction along each chain: the distal tuft is too round to give its own.
      for(const list of digits.slice(1))list.forEach((b,i)=>{b.r=i===list.length-1?list[i-1].wide.clone():b.wide;b.frame=basis(b.u,b.r)});
      // Lay the palm flat: metacarpals 2-5 in the plane, the third one pointing to +Y.
      const across=digits[2][0].head.clone().sub(digits[5][0].head),along=new V();
      for(let k=2;k<=5;k++)along.add(digits[k][0].u);
      flat=basis(along,across).invert();
      const third=digits[3][0].u.clone().applyQuaternion(flat);
      flat.premultiply(quat(Z,Math.atan2(third.x,third.y)/RAD));
      // The arch of the palm: the wrist stays higher than the knuckles, so the fingers can lie flat.
      flat.premultiply(quat(X,-12));
    }
    let flat;
    function mean(p){const c=new V();for(let j=0;j<p.length;j+=3){c.x+=p[j];c.y+=p[j+1];c.z+=p[j+2]}return c.multiplyScalar(3/p.length)}
    // Dominant direction by repeated multiplication with the covariance.
    function axis(p,c,start,minus){
      let v=start.clone();
      for(let k=0;k<40;k++){
        const w=new V(),d=new V();
        for(let j=0;j<p.length;j+=3){
          d.set(p[j]-c.x,p[j+1]-c.y,p[j+2]-c.z);
          if(minus)d.addScaledVector(minus,-d.dot(minus));
          w.addScaledVector(d,d.dot(v));
        }
        v=w.normalize();
      }
      return v.dot(start)<0?v.negate():v;
    }
    function ends(p,u){
      let lo=Infinity,hi=-Infinity;const at=j=>p[j]*u.x+p[j+1]*u.y+p[j+2]*u.z;
      for(let j=0;j<p.length;j+=3){const s=at(j);lo=Math.min(lo,s);hi=Math.max(hi,s)}
      const slab=(a,b)=>{const out=[];for(let j=0;j<p.length;j+=3){const s=at(j);if(s>=a&&s<=b)out.push(p[j],p[j+1],p[j+2])}return out};
      const L=hi-lo,near=slab(lo,lo+.18*L),far=slab(hi-.18*L,hi),head=mean(far);
      const side=new V(1,.3,0);side.addScaledVector(u,-side.dot(u)).normalize();
      return {base:mean(near),head,tip:head.clone().addScaledVector(u,hi-head.dot(u)),wide:axis(far,head,side,u)};
    }
    let raf,topic,phase=0,auto=false,shown=1,depth=50,at={};
    const REST={turn:0,pitch:0,bend:0,sag:0,curl:0,thumb:0,abd:44,roll:45,yaw:0,lift:0,spread:1,top:0,bottom:0,aim:0,pad:0};
    const value=p=>{
      const a={...REST,...topic.pose,...topic.poseFrom},b={...REST,...topic.pose},o={};
      for(const k in b)o[k]=a[k]+(b[k]-a[k])*p;
      return o;
    };
    // Place every bone in the flat hand, then carry the examined digit to the receptor frame.
    function arrange(s){
      const d=topic.digit;let ref;
      for(const b of bones)if(!b.digit){b.q.copy(flat);b.p.set(0,0,0)}
      for(let k=1;k<=5;k++){
        const list=digits[k],mine=k===d;
        // Orientation of the straight digit in the flat hand.
        const u=list[k===1?0:1].u.clone().applyQuaternion(flat);
        let line;
        if(k===1){
          // A thumb beside a flat palm lies about 45 degrees oblique. "thumb" folds it across the palm.
          line=quat(Z,-s.abd).multiply(quat(Y,s.roll));
          line.premultiply(quat(X,mine?0:-2));
          if(s.thumb)line.premultiply(quat(Z,62*s.thumb)).premultiply(quat(X,-60*s.thumb));
        }else{
          const fan=Math.atan2(u.x,Math.hypot(u.y,u.z))/RAD-Math.atan2(digits[3][1].u.clone().applyQuaternion(flat).x,1)/RAD;
          line=quat(Z,-fan*s.spread);
        }
        if(mine)ref=line.clone();
        const curl=mine?0:k===1?0:s.curl;
        const flex=k===1?[0,mine?s.sag+s.bend*.4:0,mine?s.bend:0]:
          [0,mine?s.sag:78*curl+(s.all?s.sag:0),mine?s.bend:98*curl,mine?s.bend*.7:58*curl];
        const pos=list[0].from.clone().applyQuaternion(flat),q=line.clone();
        list.forEach((b,i)=>{
          if(!i&&k>1){b.q.copy(flat);b.p.set(0,0,0);pos.copy(list[1].from).applyQuaternion(flat);return}
          q.multiply(quat(X,-flex[i]));
          b.q.copy(q).multiply(b.frame.clone().invert());
          b.p.copy(pos).sub(b.from.clone().applyQuaternion(b.q));
          b.joint=pos.clone();
          pos.addScaledVector(Y.clone().applyQuaternion(q),b.len);
          b.end=pos.clone();
        });
      }
      digits[d][0].joint=digits[d][0].from.clone().applyQuaternion(digits[d][0].q).add(digits[d][0].p);
      digits[d][0].end=digits[d][1].joint.clone();
      // Turn the whole hand about the examined digit, the way a patient does.
      const goal=quat(X,-s.pitch-s.yaw).multiply(quat(Y,s.turn)),carry=goal.multiply(ref.invert());
      const pivot=digits[d][d===1?1:2].joint.clone().applyQuaternion(carry);
      let low=Infinity;const v=new V(),m=new T.Matrix4(),one=new V(1,1,1);
      for(const b of bones){
        b.q.premultiply(carry);b.p.applyQuaternion(carry).sub(pivot);
        b.mesh.matrix.compose(b.p,b.q,one);
        if(topic.rest&&!topic.rest.includes(b.digit))continue;
        const e=b.mesh.matrix.elements;
        for(let j=0;j<b.pos.length;j+=6)low=Math.min(low,e[2]*b.pos[j]+e[6]*b.pos[j+1]+e[10]*b.pos[j+2]+e[14]);
      }
      const place=p=>p.clone().applyQuaternion(carry).sub(pivot);
      at={};
      digits[d].forEach((b,i)=>{at['j'+i]=place(b.joint);at['b'+i]=place(b.joint.clone().lerp(b.end,.5))});
      at.tip=place(digits[d].at(-1).end);
      for(let k=1;k<=5;k++)at['f'+k]=place(digits[k].at(-1).end);
      return low;
    }
    let floor=0;
    function pose(p){
      const s=value(p);s.all=topic.all;
      let low=arrange(s);
      // A tilt pivots on the edge that stays down. A sag keeps the hand at its supported height.
      if(topic.hold){const keep=arrange({...value(1),all:topic.all}),drop=arrange({...value(0),all:topic.all});low=Math.min(keep,drop);arrange(s)}
      floor=-low+.004+s.lift;hand.position.z=floor;
      const up=v=>v.setZ(v.z+floor);Object.values(at).forEach(up);
      const last=digits[topic.digit].length-1,mc=at.j1.y-at.j0.y;
      const top=at.tip.y+.010+s.top,bottom=(topic.digit===1?at.j0.y-.010:at.j1.y-mc*.36)+s.bottom;
      field.scale.set(topic.wide||.034,top-bottom,1);field.position.set(0,(top+bottom)/2,.0006);
      field.visible=!!topic.field;
      // The centring point sits on PIP for fingers and on MCP for the thumb.
      const other=topic.digit===1?at['j'+(s.aim>0?2:0)].y:at[s.aim>0?'tip':'j1'].y;
      const aim=Math.abs(s.aim)*other;
      beam.visible=!!topic.beam;beam.position.set(0,aim,.10);beam.setLength(.055+.030*(topic.beam==='grow'?p:1),.014,.009);
      at.aim=new V(0,aim,.0006);
      // With the thumb supine the wrist hangs over the edge of the receptor.
      plate.position.set(0,topic.edge?at.j0.y+.076:topic.digit===1?.012:.004,0);
      pad.visible=s.pad>.02&&!topic.wedge;wedge.visible=s.pad>.02&&!!topic.wedge;
      if(wedge.visible){
        // The sloping face lies just under the fingers, which are turned 45 degrees.
        const c=at.j2.z-.0125,y=at.tip.y+.006,len=(y-at.j1.y)*.86*s.pad,size=c+.030;
        wedge.scale.set(size,len,size);wedge.position.set(-c,y-len,0);
      }
      if(pad.visible){
        const tip=at.tip,a=at['j'+(last-1)],h=Math.max(.004,Math.min(tip.z,a.z)-.0065);
        pad.scale.set(.020,Math.max(.01,(tip.y-at.j1.y)*.82*s.pad),h);pad.position.set(0,tip.y-pad.scale.y/2,h/2);
      }
      shown=p;paint(depth);
      const normal=new V(1,0,0).applyQuaternion(digits[topic.digit][1].q.clone().multiply(digits[topic.digit][1].frame));
      Object.assign(svg.dataset,{topic:topic.id,phase,progress:p.toFixed(3),turn:s.turn.toFixed(2),
        radial:normal.z.toFixed(3),tip:(at.tip.z-at.j1.z).toFixed(4),span:(at.tip.y-at.j1.y).toFixed(4),
        top:top.toFixed(4),bottom:bottom.toFixed(4),aim:aim.toFixed(4),curl:s.curl.toFixed(2),gap:gap(digits[topic.digit]).toFixed(4),low:gap(bones).toFixed(4)});
    }
    // Lowest point above the receptor, in metres.
    function gap(list){
      let low=Infinity;
      for(const b of list){const e=b.mesh.matrix.elements;for(let j=0;j<b.pos.length;j+=6)low=Math.min(low,e[2]*b.pos[j]+e[6]*b.pos[j+1]+e[10]*b.pos[j+2]+e[14])}
      return low+hand.position.z;
    }
    const TINT=[0xf4b5bf,0x6acabd,0xffbc77,0x8eb7fa];
    function paint(layer){
      const d=topic.digit,compare=topic.compare||[];
      for(const b of bones){
        const m=b.mesh.material,own=b.digit===d,near=own||compare.includes(b.digit),focus=own&&(!topic.focusLevel||topic.focusLevel.includes(b.level));
        const tint=own?(d===1&&b.level===2?TINT[3]:TINT[b.level]):0xf4e8cc;
        m.color.set(layer<25?0xf4e8cc:tint);
        if(layer>=25&&!near)m.color.multiplyScalar(.62);
        m.opacity=layer>=75&&!focus&&!compare.includes(b.digit)?.16:1;
        m.emissive.copy(m.color);m.emissiveIntensity=own&&layer>=25?.10:.03;
        m.transparent=m.opacity<1;m.depthWrite=!m.transparent;
      }
    }
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      topic=t;phase=stage;depth=layer;
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,move=t.poseFrom,run=move&&stage===2;
      if(motion!=null){auto=false;cancelAnimationFrame(raf);pose(!move?1:run?(reduce?Number(motion>0):motion*motion*(3-2*motion)):0);return}
      if(!restart){paint(layer);return}
      auto=true;cancelAnimationFrame(raf);
      if(!move||(run&&reduce)){pose(1);return}
      pose(0);if(!run)return;
      const start=performance.now()+350;
      raf=requestAnimationFrame(function step(now){
        const x=Math.max(0,Math.min(1,(now-start)/1500));pose(x*x*(3-2*x));renderModel();
        if(x<1)raf=requestAnimationFrame(step);
      });
    }
    const NAMES={tip:'指尖',aim:'中心點'},FINGER=['','拇指','食指','中指','無名指','小指'];
    const label=k=>NAMES[k]||(k[0]==='f'?FINGER[k[1]]:topic.digit===1?
      {j0:'第一腕掌',j1:'MCP',j2:'IP',b0:'第一掌骨',b1:'近端指骨',b2:'遠端指骨'}[k]:
      {j1:'MCP',j2:'PIP',j3:'DIP',b0:'掌骨',b1:'近端指骨',b2:'中間指骨',b3:'遠端指骨'}[k]);
    function annotate(cam,w,h){
      if(!topic||!w||!h)return;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      const put=v=>{const q=v.clone().project(cam);return [(1+q.x)*w/2,(1-q.y)*h/2]};
      const pill=(x,y,text,size,stroke,fill,extra='')=>{
        const bw=[...text].reduce((s,c)=>s+(c.charCodeAt(0)<256?.62:1),0)*size+16;x=Math.max(bw/2+3,Math.min(w-bw/2-3,x));
        return '<rect x="'+(x-bw/2)+'" y="'+(y-size*.95)+'" width="'+bw+'" height="'+size*1.9+'" rx="'+size*.9+'" style="stroke:'+stroke+'"/><text '+extra+' x="'+x+'" y="'+(y+size*.36)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+fill+'">'+text+'</text>'};
      // On a phone the player's own label is at the top left.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560;
      let out=pill(phone?w:w/2,phone?20:14,topic.poseName,12,'#5bdfda','#9fe9e6','data-minor=""');
      const small=Math.max(11,Math.min(14,w/30)),rows={'-1':[],1:[]};
      const tags=(topic.tags||[]).filter(k=>at[k]).map(key=>[key,...put(at[key])]);
      const [ax,ay]=put(at.j1),[bx,by]=put(at.tip),lying=Math.abs(bx-ax)>Math.abs(by-ay)*1.5,all=tags.every(t=>t[0][0]==='f');
      const middle=tags.reduce((n,t)=>n+t[1],0)/(tags.length||1);
      tags.forEach(([key,x,y],i)=>{
        // Labels go above a digit that lies across the view, and beside one that stands up.
        if(lying&&!all){
          const ly=Math.max(small*3.4,Math.min(...tags.map(t=>t[2]))-h*.13-(i%2)*small*2.3);
          out+='<path d="M'+x+' '+y+'V'+(ly+small)+'"/><circle cx="'+x+'" cy="'+y+'" r="3"/>'+pill(x,ly,label(key),small,'#ffd48c','#ffdf9a');return;
        }
        const side=all&&tags.length>1?(x<middle?-1:1):topic.tagSide||(i%2?1:-1);
        rows[side].push({key,x,y,ly:Math.max(small*3.4,Math.min(h-small*4.6,y))});
      });
      for(const side of [-1,1]){
        const list=rows[side].sort((a,b)=>a.ly-b.ly);
        for(let i=1;i<list.length;i++)list[i].ly=Math.max(list[i].ly,list[i-1].ly+small*2.2);
        for(const {key,x,y,ly} of list){
          const lx=Math.max(small*2.6,Math.min(w-small*2.6,x+side*w*.24));
          out+='<path d="M'+x+' '+y+'L'+lx+' '+ly+'"/><circle cx="'+x+'" cy="'+y+'" r="3"/>'+pill(lx,ly,label(key),small,'#ffd48c','#ffdf9a');
        }
      }
      if(topic.fault){
        const done=shown>.995,ok=done||topic.neutral,text=done?topic.pass+(topic.neutral?'':' ✓'):topic.fault,dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const narrow=!dialog&&!guided&&w<560,l=dialog||!guided?4:116,r=dialog||guided||narrow?4:104,up=narrow?34:0,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31-up)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(ok?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5-up)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(ok?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
      App.hideOverlaps(svg,topic.id,w,h);
    }
    return {supports:e=>e.model==='finger',update,annotate,
      layout(t,name){
        const views={front:[0,0,4],back:[0,0,-4],side:[4,0,.7],angle:t.look||[2.3,1.7,2.8],high:[.01,3.7,1.15]};
        const end=name==='high',side=name==='side',big=(end?t.endScale:t.scale)||1,thumb=t.digit===1;
        const center=new T.Vector3((end?t.endX:t.shiftX)||0,end?0:thumb?.006:.004,(end&&t.endZ)||.018);
        const [height,width]=end?[.085,.105]:side?[.085,thumb?.13:.142]:[thumb?.136:.148,.092];
        // Seen from the fingertips or from the side, the receptor lies at the bottom.
        return {views,center,height:height*big,width:width*big,...(end&&{roll:Math.PI}),...(side&&{roll:-Math.PI/2})};
      },
      hide(){cancelAnimationFrame(raf);topic=null;root.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp=window.XrayApp||{});
