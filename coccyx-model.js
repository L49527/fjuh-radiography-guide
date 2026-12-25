// Coccyx AP axial and lateral, lying on the table. +X patient left, +Y head, +Z anterior, table at -Z.
// Uses the lumbar meshes. The coccyx is part of the sacrum mesh, so it is only coloured apart, never moved alone.
(function(App){
  App.createCoccyxModel=({T,scene,decodeBase64,renderModel})=>{
    const RAD=Math.PI/180,V=T.Vector3,PLATE=-.19,CUT=-.025,TILT=14,LEAN=9;
    const root=new T.Group(),body=new T.Group(),bones=[],svg=document.getElementById('thoracicLabels');
    scene.add(root);root.add(body);root.visible=false;body.rotation.order='XYZ';
    const solid=(g,color,opacity=1)=>new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.72,transparent:opacity<1,opacity,depthWrite:opacity===1}));
    const frame=color=>new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,.002)),new T.LineBasicMaterial({color}));
    const table=solid(new T.BoxGeometry(.46,1.5,.012),0x599eb9,.16),field=frame(0x5bdfda),chamber=solid(new T.BoxGeometry(.034,.05,.004),0xffb540,.85);
    const wedge=solid(new T.BoxGeometry(.075,.13,1),0x43c9ba,.38),bolster=solid(new T.CylinderGeometry(.055,.055,.34,28),0x43c9ba,.6);
    bolster.rotation.z=Math.PI/2;
    const beam=new T.ArrowHelper(new V(0,0,-1),new V(),.2,0xffbc51,.035,.02);
    root.add(table,field,chamber,wedge,bolster,beam);
    const at={},cloud={coccyx:[],pubis:[],mid:[]};
    // Points spread over the faces, one per 1.5 mm cell, so an outline drawn from them has no gaps.
    function sample(pos,faces,keep,into){
      const v=[new V(),new V(),new V()],seen=new Set();
      for(let f=0;f<faces.length;f+=3){
        v.forEach((p,k)=>p.fromArray(pos,faces[f+k]*3));
        for(let a=0;a<=6;a++)for(let b=0;a+b<=6;b++){
          const p=new V().addScaledVector(v[0],a/6).addScaledVector(v[1],b/6).addScaledVector(v[2],1-(a+b)/6);
          const cell=p.toArray().map(c=>Math.round(c/.0015)).join();
          if(keep(p)&&!seen.has(cell)){seen.add(cell);into.push(p)}
        }
      }
    }
    function load(){
      if(bones.length)return;
      const data=decodeBase64(window.XRAY_DATA.lspineAnatomy);let off=0;
      for(const [name,kind,n,m] of window.XRAY_DATA.lspineParts){
        const raw=new Int16Array(data,off,n),pos=new Float32Array(n);off+=2*n;
        const faces=new Uint16Array(data,off,m);off+=2*m;
        for(let j=0;j<n;j+=3){pos[j]=raw[j]*.0001;pos[j+1]=(raw[j+2]-8500)*.0001;pos[j+2]=(-raw[j+1]-700)*.0001}
        if(kind==='thorax')continue;
        const side=name.startsWith('left')?1:name.startsWith('right')?-1:0,buffer=new T.BufferAttribute(pos,3);
        const add=(index,part)=>{
          const g=new T.BufferGeometry();g.setAttribute('position',buffer);g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();
          const mesh=solid(g,0xf4e8cc);mesh.name=part;body.add(mesh);bones.push({mesh,kind,part,side});
        };
        if(name==='sacrum'){
          // Faces below the narrow apex belong to the coccyx.
          const up=[],low=[];
          for(let f=0;f<m;f+=3)((pos[faces[f]*3+1]+pos[faces[f+1]*3+1]+pos[faces[f+2]*3+1])/3<CUT?low:up).push(faces[f],faces[f+1],faces[f+2]);
          add(new Uint16Array(up),'sacrum');add(new Uint16Array(low),'coccyx');
          sample(pos,low,()=>true,cloud.coccyx);
          const tip=cloud.coccyx.reduce((a,p)=>p.y<a.y?p:a);
          at.tip=tip;at.coccyx=new V(0,-.046,-.063);at.sacrum=new V(0,.005,-.062);at.joint=new V(0,CUT,-.061);
        }else add(new Uint16Array(faces),kind==='pelvis'?'hip':name==='fifth lumbar vertebra'?'l5':kind);
        if(name==='fifth lumbar vertebra'){const box=new T.Box3().setFromBufferAttribute(buffer);at.l5=box.getCenter(new V());at.l5.z=box.max.z-.017}
        if(kind==='pelvis'&&side){
          let notch,asis;
          for(let j=0;j<n;j+=3){
            const p=new V(pos[j],pos[j+1],pos[j+2]);
            if(p.z>.022&&p.y<0&&Math.abs(p.x)<.012)cloud.mid.push(p);
            // The roof of the greater sciatic notch.
            if(p.z>-.038&&p.z<-.024&&p.y>.005&&p.y<.03&&(!notch||p.y<notch.y))notch=p;
            if(p.y>.02&&(!asis||p.z>asis.z))asis=p;
          }
          sample(pos,faces,p=>p.z>.022&&p.y<0&&Math.abs(p.x)<.026,cloud.pubis);
          at['notch'+side]=notch;at['asis'+side]=asis;
        }
      }
      at.symphysis=cloud.mid.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/cloud.mid.length);
    }
    let raf,topic,phase=0,auto=false,shown=1,depth=50,view='front',angle=0,shadow={};
    const move=()=>topic.corrections?(phase?topic.moves[phase-1]:''):topic.move;
    const lateral=()=>topic.lateral;
    // Where a point lands on the receptor when the beam leans towards the feet.
    const land=(p,a)=>p.y-(p.z-PLATE)*Math.tan(a*RAD);
    function pose(p){
      const k=move(),f=1-p,lat=lateral();
      const roll=k==='rotR'?-TILT*f:k==='rotL'?TILT*f:k==='fwd'?16*f:k==='aft'?-16*f:0;
      const yaw=(lat?90:0)+roll+(k==='toLateral'?90*p:k==='fromAP'?-90*f:k==='toAP'?-90*p:0);
      const lean=k==='sag'?-LEAN*f:k==='high'?LEAN*f:0;
      body.rotation.set(lean*RAD,yaw*RAD,0);
      // Knees up lets the pelvis settle back. Only the first setup chapter moves the legs.
      const hip=topic.wide?(k==='legs'?(lat?48:26)*p:lat?48:26):0,settle=topic.wide&&!lat?7*(k==='legs'?f:0):0;
      for(const {mesh,kind,side} of bones){
        mesh.position.set(0,0,0);mesh.quaternion.identity();
        if(kind==='pelvis'||kind==='lumbar'){
          const q=new T.Quaternion().setFromAxisAngle(new V(1,0,0),settle*RAD),pivot=new V(0,-.035,.012);
          mesh.quaternion.copy(q);mesh.position.copy(pivot).sub(pivot.clone().applyQuaternion(q));continue;
        }
        const joint=new V(side*.087,-.035,.012),knee=new V(side*.075,-.474,.01),x=new V(1,0,0);
        const thigh=new T.Quaternion().setFromAxisAngle(x,-hip*RAD),shank=new T.Quaternion().setFromAxisAngle(x,hip*1.12*RAD);
        const bent=knee.clone().sub(joint).applyQuaternion(thigh).add(joint),low=kind!=='femur',q=low?shank:thigh;
        mesh.quaternion.copy(q);mesh.position.copy(low?bent:joint).sub((low?knee:joint).clone().applyQuaternion(q));
      }
      angle=lat?0:k==='tilt'?10*p:k==='less'?3+7*p:k==='wrong'?-15+25*p:k==='more'?10+5*p:topic.beam===false?0:10;
      const show=topic.field===true,cx=lat?-.03:0,cy=lat?(topic.spot?-.035:.022):-.046,shift=lat?.055:.065;
      field.visible=show;field.scale.set(lat?(topic.spot?.12:.17):.13,lat?(topic.spot?.12:.22):.15,1);
      field.position.set(cx+(k==='left'||k==='front'?.05:k==='right'||k==='behind'?-.05:0)*f,cy+(k==='up'?shift:k==='down'?-shift:0)*f,.12);
      chamber.visible=k==='aec'||topic.spot===true;chamber.position.set(-.062-(k==='aec'?.055*f:0),-.043,PLATE+.012);
      table.visible=['side','angle','high'].includes(view);table.position.set(0,topic.wide?-.4:0,lat?-.166:-.108);
      const pad=k==='rotR'||k==='rotL';
      const waist=topic.moves?.includes('sag');
      wedge.visible=pad?p>.02:waist===true;
      if(pad){const s=.012+.03*p;wedge.scale.set(1,1,s);wedge.position.set(k==='rotR'?-.095:.095,.03,-.102+s/2)}
      else if(wedge.visible){const s=k==='sag'?.03+.055*p:k==='high'?.125-.04*p:.085;wedge.scale.set(1.3,.6,s);wedge.position.set(0,.2,-.16+s/2)}
      // The support stands on the table and reaches the back of the knee.
      const knee=.012+.44*Math.sin(hip*RAD)-.032,r=(knee+.102)/2;
      bolster.visible=topic.wide===true&&!lat&&p>.02;
      bolster.position.set(0,-.035-.44*Math.cos(hip*RAD),r-.102);bolster.scale.set(r/.055,1,r/.055);
      const dir=new V(0,-Math.sin(angle*RAD),-Math.cos(angle*RAD));
      beam.visible=!topic.rays&&(topic.beamOn===true||(show&&view!=='front'));beam.setDirection(dir);
      beam.position.copy(new V(field.position.x,(lat?cy:.006)+field.position.y-cy,.09)).addScaledVector(dir,-.13);beam.setLength(.19,.035,.02);
      shown=p;paint(depth);
      const low=cloud.coccyx.reduce((v,q)=>Math.min(v,land(q,angle)),9),top=cloud.mid.reduce((v,q)=>Math.max(v,land(q,angle)),-9);
      shadow={low,top,gap:low-top};
      const spin=v=>v.clone().applyEuler(body.rotation);
      Object.assign(svg.dataset,{topic:topic.id,phase,progress:p.toFixed(3),yaw:yaw.toFixed(2),lean:lean.toFixed(2),hip:hip.toFixed(1),beam:angle.toFixed(2),
        gap:(shadow.gap*1000).toFixed(1),symphysis:((spin(at.symphysis).x-spin(at.coccyx).x)*1000).toFixed(1),notch:((spin(at.notch1).x-spin(at['notch-1']).x)*1000).toFixed(1),
        fieldx:(field.position.x-cx).toFixed(3),fieldy:(field.position.y-cy).toFixed(3),chamber:(chamber.position.x+.062).toFixed(3)});
    }
    function paint(layer){
      const focus=topic.focus||['coccyx'],plain=layer<25,strong=layer>=75;
      for(const {mesh,kind,part} of bones){
        const m=mesh.material,on=focus.includes(part);
        m.color.set(plain?0xf4e8cc:part==='coccyx'?0xffa94d:part==='sacrum'?0xf6dfae:part==='hip'?0x8ec5dd:part==='l5'?0x8eb7fa:0xe0ecef);
        m.opacity=plain?1:part==='coccyx'?1:on?(part==='hip'?.62:1):strong?.12:part==='hip'?.36:kind==='femur'||kind==='tibia'||kind==='fibula'?.75:.62;
        mesh.visible=['tibia','fibula','femur'].includes(kind)?topic.wide===true:kind!=='lumbar'||part==='l5'||lateral()||topic.wide===true;
        m.transparent=m.opacity<1;m.depthWrite=!m.transparent;
      }
    }
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      if(topic!==t)view=t.view;
      topic=t;phase=stage;depth=layer;
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,k=move();
      // One fault is held for two phases. Two faults take one phase each.
      const run=k&&(t.corrections?stage>0:stage===2);
      if(motion!=null){auto=false;cancelAnimationFrame(raf);pose(!k?1:run?(reduce?Number(motion>0):motion*motion*(3-2*motion)):0);return}
      if(!restart){paint(layer);return}
      auto=true;cancelAnimationFrame(raf);
      if(!k||(run&&reduce)){pose(1);return}
      pose(0);if(!run)return;
      const start=performance.now()+350;
      raf=requestAnimationFrame(function step(now){
        const x=Math.max(0,Math.min(1,(now-start)/1500));pose(x*x*(3-2*x));renderModel();
        if(x<1)raf=requestAnimationFrame(step);
      });
    }
    // Outline of a point cloud as it lands on the receptor, for the small film sketch.
    function outline(points,a){
      const rows=new Map(),step=.0015;
      for(const p of points){const y=land(p,a),r=Math.round(y/step),o=rows.get(r);if(o){o[0]=Math.min(o[0],p.x);o[1]=Math.max(o[1],p.x)}else rows.set(r,[p.x,p.x])}
      const keys=[...rows.keys()].sort((a,b)=>a-b);
      return [...keys.map(r=>[rows.get(r)[0],r*step]),...keys.reverse().map(r=>[rows.get(r)[1],r*step])];
    }
    const NAMES={coccyx:'尾骨',tip:'尾骨尖',sacrum:'薦骨',symphysis:'恥骨聯合',joint:'薦尾交界',l5:'第五腰椎',notch1:'左大坐骨切跡','notch-1':'右大坐骨切跡',asis1:'左 ASIS','asis-1':'右 ASIS'};
    function annotate(cam,w,h){
      if(!topic||!w||!h)return;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      const flat=v=>{const q=v.clone().project(cam);return [(1+q.x)*w/2,(1-q.y)*h/2]},put=v=>flat(body.localToWorld(v.clone()));
      const pill=(x,y,text,size,stroke,fill,extra='')=>{const bw=[...text].length*size+16;x=Math.max(bw/2+3,Math.min(w-bw/2-3,x));
        return '<rect x="'+(x-bw/2)+'" y="'+(y-size*.95)+'" width="'+bw+'" height="'+size*1.9+'" rx="'+size*.9+'" style="stroke:'+stroke+'"/><text '+extra+' x="'+x+'" y="'+(y+size*.36)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+fill+'">'+text+'</text>'};
      // On a phone the player's own label is at the top left and the expand button at the lower left.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560;
      let out=pill(phone?w:w/2,phone?20:14,topic.posture,12,'#5bdfda','#9fe9e6');
      const small=Math.max(11,Math.min(14,w/30)),k=move();
      if(topic.rays&&view==='side'){
        // Two rays graze the top of the symphysis and the tip of the coccyx, then land on the receptor.
        const ray=(y,color)=>{const t=Math.tan(angle*RAD),[x1,y1]=flat(new V(0,y+(.13-PLATE)*t,.13)),[x2,y2]=flat(new V(0,y,PLATE));
          return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" style="stroke:'+color+';stroke-width:2;stroke-dasharray:7 5"/><circle cx="'+x2+'" cy="'+y2+'" r="4" style="fill:'+color+'"/>'};
        const bar=(a,b,color)=>{const [x1,y1]=flat(new V(0,a,PLATE)),[x2,y2]=flat(new V(0,b,PLATE));return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" style="stroke:'+color+';stroke-width:7"/>'};
        const [px,py]=flat(new V(0,.13,PLATE)),[qx,qy]=flat(new V(0,-.16,PLATE));
        out+='<path d="M'+px+' '+py+'L'+qx+' '+qy+'" style="stroke:#8fb3c9;stroke-width:3"/>'+ray(shadow.top,'#8ec5dd')+ray(shadow.low,'#ffa94d');
        if(shadow.gap<0)out+=bar(shadow.low,shadow.top,'#ff6b6b');
        // The sketch: what the film shows at this beam angle.
        const s=Math.min(170,w*.33,h*.36),ox=8,oy=34,scale=s/.15,sx=x=>(ox+s/2+x*scale).toFixed(1),sy=y=>(oy+s*.5-(y+.068)*scale).toFixed(1);
        const poly=(pts,color)=>'<polygon points="'+pts.map(([x,y])=>sx(x)+','+sy(y)).join(' ')+'" style="fill:'+color+';fill-opacity:.62;stroke:'+color+';stroke-width:1.2"/>';
        out+='<rect x="'+ox+'" y="'+oy+'" width="'+s+'" height="'+s+'" rx="8" style="stroke:#8fb3c9"/><svg x="'+ox+'" y="'+oy+'" width="'+s+'" height="'+s+'" viewBox="'+ox+' '+oy+' '+s+' '+s+'">'+
          poly(outline(cloud.coccyx,angle),'#ffa94d')+[-1,1].map(d=>poly(outline(cloud.pubis.filter(p=>p.x*d>0),angle),'#8ec5dd')).join('')+'</svg>'+
          pill(ox+s/2,oy+s-small*.9,'骨模投影',small*.86,'#8fb3c9','#cfe9f5');
      }
      if(['rotR','rotL'].includes(k)&&view==='front'){
        // The criterion made visible: the symphysis against a plumb line through the coccyx.
        const [cx,cy]=put(at.tip),[px,py]=put(at.symphysis);
        out+='<path d="M'+cx+' '+(cy-h*.2)+'V'+(py+h*.1)+'" style="stroke:#ffa94d;stroke-width:2;stroke-dasharray:7 5"/><path d="M'+cx+' '+py+'H'+px+'" style="stroke:#fff;stroke-width:3"/>';
      }
      if(topic.moves?.includes('sag')&&view==='side'){
        // The long axis of the spine against a line parallel to the table.
        const [ax,ay]=put(new V(0,.2,0)),[bx,by]=put(new V(0,-.06,0)),[,ly]=flat(new V(0,0,0));
        out+='<path d="M'+bx+' '+ly+'H'+ax+'" style="stroke:#72f8e0;stroke-width:1.5;stroke-dasharray:3 4"/><path d="M'+bx+' '+by+'L'+ax+' '+ay+'" style="stroke:#ffa94d;stroke-width:2.4"/>';
      }
      let used=[];
      for(const key of topic.tags||[]){
        if(!at[key])continue;
        const [x,y]=put(at[key]);if(x<0||x>w||y<24||y>h-36)continue;
        const right=key==='notch-1'||key==='l5'||(k==='rotR'?key==='tip':key==='symphysis');
        let lx=x+(right?1:-1)*w*.16,ly=y+(key==='notch1'?-h*.07:key==='notch-1'?h*.07:0);
        while(used.some(v=>Math.abs(v[1]-ly)<small*2.1&&Math.abs(v[0]-lx)<w*.3))ly+=small*2.2;
        used.push([lx,ly,x,y,key]);
      }
      if(phone){
        // Move the stack above the expand button together, so the lines do not cross.
        let low=h-46-small;
        for(const v of used.filter(v=>v[0]-[...NAMES[v[4]]].length*small/2-8<102).sort((a,b)=>b[1]-a[1])){v[1]=Math.min(v[1],low);low=v[1]-small*2.2}
      }
      for(const [lx,ly,x,y,key] of used){
        out+='<path d="M'+x+' '+y+'L'+lx+' '+ly+'"/><circle cx="'+x+'" cy="'+y+'" r="3.5"/>'+pill(lx,ly,NAMES[key],small,'#ffd48c','#ffdf9a');
      }
      const said=topic.corrections?topic.corrections[phase]:topic.fault;
      if(said){
        const done=shown>.995,text=topic.corrections&&!phase?said:done?topic.pass+' ✓':said,ok=done||(topic.corrections&&!phase),dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const l=dialog||!guided?4:116,r=dialog||guided?4:104,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(ok?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(ok?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
    }
    return {supports:e=>e.model==='coccyx',update,annotate,
      layout(t,name){
        if(view!==name){view=name;if(topic)pose(shown)}
        const wide=t.wide===true,side=name==='side',lat=t.lateral,turn=t.move==='fromAP'||t.move==='toAP',lean=['sag','high'].some(k=>t.moves?.includes(k));
        const center=wide?new V(0,-.34,side?.05:0):lean?new V(0,.06,0):t.rays&&side?new V(0,-.03,-.03):t.field&&!lat?new V(0,-.02,0):t.spot?new V(-.04,-.03,0):turn?new V(0,.03,0):lat?new V(-.01,.03,0):new V(0,.01,0);
        const height=wide?(side?.3:.62):lean?.21:t.rays&&side?.175:t.spot?.1:lat?.145:.14;
        const width=wide?(side?.62:.3):lean?.24:t.rays&&side?.19:t.spot?.1:turn?.155:lat?.13:.165;
        return {views:{front:[0,0,4],back:[0,0,-4],side:[4,0,0],angle:[2.7,1.1,3],high:[.01,4,.6]},center,height,width,roll:side?-Math.PI/2:0};
      },
      hide(){cancelAnimationFrame(raf);topic=null;root.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
