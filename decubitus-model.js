// Left lateral decubitus abdomen, AP. Body frame: +X patient left, +Y head, +Z front.
// The root turns -90 degrees about Z, so the head points right and the right side is up, as on the film.
// The vertical receptor stands behind the back at -Z and the beam travels from front to back.
(function(App){
  App.createDecubitusModel=({T,scene,decodeBase64,renderModel})=>{
    const V=T.Vector3,RAD=Math.PI/180,Y0=1000,PIVOT=70,CREST=-.042,PLATE=-.125,BED=.166,SAG=.034,TURN=22,TILT=16;
    const svg=document.getElementById('thoracicLabels');
    const world=new T.Group(),root=new T.Group(),body=new T.Group(),parts=[],at={},lumbar=[];
    scene.add(world);world.add(root);root.add(body);world.visible=false;
    const line=(geometry,color)=>new T.LineSegments(geometry,new T.LineBasicMaterial({color}));
    const frame=(w,h,color)=>line(new T.EdgesGeometry(new T.BoxGeometry(w,h,.002)),color);
    // Receptor 35 x 43 cm, long side along the body.
    const plate=frame(.35,.43,0x8fb3c9),field=new T.Group();
    field.add(frame(.33,.41,0x5bdfda),line(new T.BufferGeometry().setFromPoints([new V(-.02,0,0),new V(.02,0,0),new V(0,-.02,0),new V(0,.02,0)]),0xffbc51));
    root.add(plate,field);
    const beam=new T.ArrowHelper(new V(0,0,-1),new V(0,0,.36),.4,0xffbc51,.04,.024);world.add(beam);
    const curve=(n,color)=>new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3)),new T.LineBasicMaterial({color}));
    const bed=curve(41,0xb9ccd6),skin=curve(41,0xe7b99a);root.add(bed,skin);
    const pad=new T.Mesh(new T.BoxGeometry(.012,.36,.20),new T.MeshStandardMaterial({color:0x4d7f92,roughness:.8}));root.add(pad);
    const airMat=new T.MeshBasicMaterial({color:0x9fe4ff,transparent:true,opacity:.62,depthWrite:false});
    const ball=new T.SphereGeometry(1,28,18),gas=new T.Mesh(ball,airMat),bubbles=[];
    gas.renderOrder=8;body.add(gas);
    for(let i=0;i<7;i++){const b=new T.Mesh(ball,airMat);b.scale.setScalar(.007+.002*(i%3));b.renderOrder=8;body.add(b);bubbles.push(b)}
    // One bowel loop with fluid. It stays in the world frame because fluid levels follow gravity.
    const loop=new T.Group(),wall=new T.Mesh(ball,new T.MeshBasicMaterial({color:0x9fe4ff,transparent:true,opacity:.24,depthWrite:false}));
    const fluid=new T.Mesh(new T.SphereGeometry(.97,28,12,0,2*Math.PI,Math.PI/2,Math.PI/2),new T.MeshBasicMaterial({color:0xf1f5f7,transparent:true,opacity:.86}));
    loop.add(fluid,wall);loop.scale.set(.062,.05,.045);loop.position.set(-.10,.068,.07);loop.renderOrder=9;world.add(loop);

    // Side bend of the trunk: the waist drops while the ribs and the pelvis stay put.
    const bend=y=>y<=-.09||y>=.17?0:Math.sin(Math.PI*(y+.09)/.26)**2;
    const slope=y=>(bend(y+.002)-bend(y-.002))/.004;
    const flank=y=>.166-.022*Math.exp(-(((y-.03)/.06)**2));
    function load(){
      if(parts.length)return;
      for(const key of ['abdominal','liver']){
        const data=decodeBase64(window.XRAY_DATA[key+'Anatomy']);let off=0;
        for(const [name,kind,n,m] of window.XRAY_DATA[key+'Parts']){
          const raw=new Int16Array(data,off,n),pos=new Float32Array(n);off+=2*n;
          const faces=new Uint16Array(data,off,m);off+=2*m;
          for(let j=0;j<n;j+=3){pos[j]=raw[j]*1e-4;pos[j+1]=(raw[j+2]-Y0*10)*1e-4;pos[j+2]=(-raw[j+1]-PIVOT*10)*1e-4}
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));
          g.computeVertexNormals();g.computeBoundingBox();
          const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.75,side:['diaphragm','liver'].includes(kind)?T.DoubleSide:T.FrontSide}));
          mesh.name=name;body.add(mesh);
          const c=g.boundingBox.getCenter(new V());
          // Ribs hang from their own vertebra, so they bend with its level.
          const rank=['eighth','ninth','tenth','eleventh','twelfth'].findIndex(w=>name.includes(w+' rib'));
          const level=kind==='pelvis'?-.2:rank<0?c.y:[.18,.156,.128,.102,.076][rank];
          parts.push({mesh,kind,level,side:Math.sign(Math.round(c.x*100))});
          if(kind==='lumbar'){
            // The spinous tip is the rearmost point, the body centre comes from the front half.
            let tip=null,lo=1,hi=-1;
            for(let j=0;j<n;j+=3){if(!tip||pos[j+2]<tip.z)tip=new V(pos[j],pos[j+1],pos[j+2]);if(pos[j+2]>c.z+.01){lo=Math.min(lo,pos[j]);hi=Math.max(hi,pos[j])}}
            lumbar.push({mesh,tip,mid:new V((lo+hi)/2,c.y,g.boundingBox.max.z-.018)});
          }
        }
      }
      const hip=side=>parts.find(p=>p.kind==='pelvis'&&p.side===side).mesh;
      Object.assign(at,{hipUp:hip(-1),hipDown:hip(1),liver:new V(-.075,.09,.06),stomach:new V(.07,.10,.06),dome:new V(-.062,.186,.02),angle:new V(-.122,.075,-.02),crest:new V(-.09,CREST,-.01),lowCrest:new V(.09,CREST,-.01)});
    }
    let raf,topic,phase=0,auto=false,shown=1,depth=50;
    const fault=()=>topic.corrections?(phase?topic.moves[phase-1]:''):topic.move;
    // Projected width of the upper 9 cm of one iliac wing, measured on the turned mesh.
    function ala(mesh,yaw){
      const p=mesh.geometry.attributes.position.array,c=Math.cos(yaw),s=Math.sin(yaw);let lo=1,hi=-1;
      for(let j=0;j<p.length;j+=3)if(p[j+1]>CREST-.09){const x=p[j]*c+p[j+2]*s;lo=Math.min(lo,x);hi=Math.max(hi,x)}
      return (hi-lo)*1000;
    }
    function pose(p){
      const move=fault(),f=1-p,yaw=(move==='back'?-TURN:move==='forward'?TURN:0)*f*RAD;
      const supine=move==='supine',lying=supine?p:1;
      root.rotation.z=-Math.PI/2*lying;
      body.rotation.y=yaw;
      const drop=move==='sag'?SAG*f:0,breath=move==='breathe'?-.026*f:0,gassy=topic.gas===true;
      for(const {mesh,kind,level} of parts){
        const angle=-Math.atan(drop*slope(level)),y=kind==='pelvis'?0:level;
        // Rotate about the level on the midline, then shift that level sideways.
        mesh.rotation.z=angle;
        mesh.position.set(drop*bend(level)+y*Math.sin(angle),y*(1-Math.cos(angle)),0);
        if(kind==='diaphragm'||kind==='liver'||kind==='stomach')mesh.position.y+=breath;
        if(kind==='liver'&&gassy)mesh.position.x+=.013*lying;
      }
      const cy=CREST+.05,shiftX=move==='low'?.075*f:0,shiftY=move==='center'?-.05*f:move==='caudal'?-.075*f:0;
      field.position.set(shiftX,cy+shiftY,PLATE+.004);plate.position.set(shiftX,cy+shiftY,PLATE);
      field.visible=topic.field===true;plate.visible=!supine&&(topic.field===true||topic.view!=='front');
      const tilt=move==='beam'?TILT*f:0,dir=new V(0,-Math.sin(tilt*RAD),-Math.cos(tilt*RAD)),hit=new V(cy,0,PLATE+.01);
      beam.visible=topic.beam===true;beam.position.copy(hit).addScaledVector(dir,-.47);beam.setDirection(dir);beam.setLength(.47,.04,.024);
      const setLine=(l,x)=>{const a=l.geometry.attributes.position;for(let i=0;i<41;i++){const y=-.25+.0125*i;a.setXYZ(i,x(y),y,l===bed?.06:.03)}a.needsUpdate=true;l.geometry.computeBoundingSphere()};
      setLine(bed,y=>BED+drop*bend(y));setLine(skin,y=>-flank(y)+drop*bend(y));
      bed.visible=!supine;skin.visible=topic.skin===true;
      pad.visible=move==='sag'&&p>.02;pad.position.set(BED+.012+.03*f,.03,.03);
      gas.visible=gassy;
      const side=new V(-.119,.095,.045),front=new V(0,.075,.125);
      gas.position.lerpVectors(front,side,lying);
      gas.scale.set(.070+(.0135-.070)*lying,.062,.016+(.046-.016)*lying);
      if(move==='rise')gas.scale.multiplyScalar(Math.max(.05,Math.min(1,(p-.45)/.55)));
      bubbles.forEach((b,i)=>{
        b.visible=move==='rise'&&p<.97;
        const x0=.035-.022*(i%4),y0=-.03+.022*i,q=Math.min(1,p*(1.05+.07*(i%3)));
        b.position.set(x0+(-.112-x0)*q,y0+(.07+.008*i-y0)*q,.05+.01*(i%3));
      });
      loop.visible=topic.loop===true;
      shown=p;paint(depth);
      const low=lumbar.reduce((s,b)=>s+(b.tip.x-b.mid.x)*Math.cos(yaw)+(b.tip.z-b.mid.z)*Math.sin(yaw),0)/lumbar.length*1000;
      Object.assign(svg.dataset,{topic:topic.id,phase,progress:p.toFixed(3),yaw:(yaw/RAD).toFixed(2),spinous:low.toFixed(1),up:ala(at.hipUp,yaw).toFixed(0),down:ala(at.hipDown,yaw).toFixed(0),
        fieldx:shiftX.toFixed(3),fieldy:shiftY.toFixed(3),tilt:tilt.toFixed(2),sag:drop.toFixed(4),breath:breath.toFixed(4),lying:lying.toFixed(3)});
    }
    const tint={liver:0xb5654f,diaphragm:0xff9273,stomach:0x5fb7c4,bowel:0x6acabd,lumbar:0x8eb7fa,thorax:0x8eb7fa};
    function paint(layer){
      const show=topic.show||[],plain=layer<25,focus=layer>=75;
      for(const {mesh,kind,side} of parts){
        const bone=['pelvis','lumbar','thorax','ribs'].includes(kind),m=mesh.material;
        const wanted=show.includes(kind)||kind==='pelvis'&&show.includes(side<0?'hipUp':side>0?'hipDown':'sacrum');
        m.color.set(plain&&bone?0xf4e8cc:kind==='pelvis'&&wanted?0xffcf7a:tint[kind]||0xf4e8cc);
        m.opacity=bone?(plain?1:focus&&!wanted?.12:kind==='ribs'?.5:1):plain||!wanted?0:kind==='diaphragm'?.42:kind==='liver'?.9:.85;
        mesh.visible=m.opacity>0;m.transparent=m.opacity<1;m.depthWrite=!m.transparent;
        mesh.renderOrder=kind==='diaphragm'?6:kind==='ribs'?5:0;
      }
    }
    function update(t,u,layer,motion){
      load();world.visible=true;svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      topic=t;phase=stage;depth=layer;
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,move=fault();
      // One fault is held for two phases. Two opposite faults take one phase each.
      const run=move&&(t.corrections?stage>0:stage===2);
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
    function annotate(cam,w,h){
      if(!topic||!w||!h)return;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      world.updateMatrixWorld(true);
      const screen=v=>{const q=v.project(cam);return [(1+q.x)*w/2,(1-q.y)*h/2]};
      const on=(o,v)=>screen(o.localToWorld(v.clone()));
      const pill=(x,y,text,size,stroke,fill)=>{const bw=[...text].length*size+16;x=Math.max(bw/2+3,Math.min(w-bw/2-3,x));
        return '<rect x="'+(x-bw/2)+'" y="'+(y-size*.95)+'" width="'+bw+'" height="'+size*1.9+'" rx="'+size*.9+'" style="stroke:'+stroke+'"/><text x="'+x+'" y="'+(y+size*.36)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+fill+'">'+text+'</text>'};
      const supine=fault()==='supine'&&shown<.5;
      // On a phone the player's own label fills this corner.
      const phone=document.body.dataset.guided==='true'&&w<500;
      let out=phone?'':pill(w/2,14,supine?'仰臥':'左側臥',12,'#5bdfda','#9fe9e6');
      const small=Math.max(11,Math.min(14,w/30));
      if(topic.gauge){
        // Spinous tips against the line through the vertebral bodies.
        const mids=lumbar.map(b=>on(b.mesh,b.mid)),tips=lumbar.map(b=>on(b.mesh,b.tip));
        out+='<path d="M'+mids.map(p=>p.join(' ')).join('L')+'" style="stroke:#fff;stroke-width:2;fill:none"/>';
        for(const [x,y] of tips)out+='<circle cx="'+x+'" cy="'+y+'" r="4"/>';
      }
      const spots={
        liver:['肝臟',at.liver],stomach:['胃',at.stomach],dome:['右橫膈',at.dome],angle:['右肋膈角',at.angle],
        crest:['髂嵴',at.crest],up:['上側髂翼',new V(-.10,-.09,0)],down:['下側髂翼',new V(.10,-.09,0)],
        gas:['游離氣體',gas.position],skin:['皮膚邊緣（示意）',new V(-flank(-.02),-.02,.03)],
        tip:['棘突',lumbar[2].tip],spine:['腰椎',lumbar[2].mid],pad:['硬板',pad.position],plate:['偵測板',new V(-.12,0,0)],beam:['射束',new V(0,.12,0)],bed:['床墊',new V(BED,-.18,.06)],
        air:['氣體',null,new V(0,.5,0)],water:['液體',null,new V(0,-.5,0)],level:['水平液面',null,new V(.95,0,0)]
      };
      for(const item of topic.tags||[]){
        const [key,dx,dy]=item,[name,v,inLoop]=spots[key];
        if((key==='gas'&&gas.scale.y<.05)||(key==='pad'&&!pad.visible))continue;
        const owner=inLoop?loop:key==='plate'?plate:key==='beam'?beam:key==='tip'||key==='spine'?lumbar[2].mesh:['skin','pad','bed'].includes(key)?root:key==='liver'?parts.find(p=>p.kind==='liver').mesh:key==='dome'?parts.find(p=>p.kind==='diaphragm').mesh:body;
        const [x,y]=on(owner,inLoop||v),lx=x+dx*w,low=phone&&lx-[...name].length*small/2-8<102?h-46-small:h-46,ly=Math.max(phone?48:36,Math.min(low,y+dy*h));
        out+='<path d="M'+x+' '+y+'L'+lx+' '+ly+'"/><circle cx="'+x+'" cy="'+y+'" r="3"/>'+pill(lx,ly,name,small,'#ffd48c','#ffdf9a');
      }
      const said=topic.corrections?(phase?topic.corrections[phase]:''):topic.fault;
      if(said){
        const done=shown>.995,text=done?topic.pass+' ✓':said,dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const l=dialog||!guided?4:116,r=dialog||guided?4:104,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(done?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(done?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
    }
    return {supports:e=>e.model==='abdomen-lld',update,annotate,
      layout:t=>{
        const end=t.view==='side';
        return {views:{front:[0,0,4],back:[0,0,-4],side:[4,0,0],angle:[1.9,1.1,3.3],high:[0,4,.01]},
          center:new V(t.field?.008:-.012,0,end?.10:0),height:end?.21:t.move==='supine'?.275:t.field?.235:.205,width:end?.29:t.field?.26:.245};
      },
      hide(){cancelAnimationFrame(raf);topic=null;world.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
