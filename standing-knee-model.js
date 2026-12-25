// BodyParts3D local coordinates in metres. +Z anterior, +X patient left.
// The illustrative hinge is independent of the radiographs and is not a load model.
window.XrayApp.createStandingKnee = function({T,scene,decodeBase64,renderModel}) {
  const group=new T.Group(), V=T.Vector3, rad=Math.PI/180;
  group.visible=false;
  scene.add(group);
  const colors={femur:0xffdda4,tibia:0x62cabb,fibula:0x87afff,patella:0xff9272};
  const names={femur:'股骨',tibia:'脛骨',fibula:'腓骨',patella:'髕骨'};
  const labels=document.getElementById('standingLabels');
  // Central ray, 97 mm long, pointing along +Y before it is aimed.
  const arrow=new T.Group(), ray=new T.MeshBasicMaterial({color:0xffa726});
  for(const [shape,y] of [[new T.CylinderGeometry(.0017,.0017,.08,12),.04],[new T.ConeGeometry(.0062,.017,18),.0885]]){
    const part=new T.Mesh(shape,ray);part.position.y=y;arrow.add(part);
  }
  group.add(arrow);
  let legs,topic,angle,shown=1,fault=0,frame,playing='';
  function build(prefix,side) {
    const root=new T.Group(), bones={}, data=window.XRAY_DATA;
    const buf=decodeBase64(data[prefix+'Anatomy']);
    let offset=0;
    for(const [name,key,n,k] of data[prefix+'Parts']){
      const p=new Int16Array(buf,offset,n), pos=new Float32Array(n);
      offset+=2*n;
      for(let i=0;i<n;i+=3){
        pos[i]=(p[i]-side*760)/10000;
        pos[i+1]=(p[i+2]-3700)/10000;
        pos[i+2]=-(p[i+1]+810)/10000;
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(pos,3));
      g.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset,k),1));
      offset+=2*k;
      g.computeVertexNormals();
      const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72}));
      m.name=name;
      root.add(m);
      bones[key]=m;
    }
    group.add(root);
    return {root,bones,side};
  }
  // Chapters with one fault follow the slider. Chapters with two opposite faults
  // hold the criterion, then correct each fault in turn (0 to 1 on the narration clock).
  function update(t,u,layer,motion){
    const beat=u<.25?0:u<.75?1:2;
    if(!t.corrections || !beat){stop();return pose(t,t.corrections?1:u*u*(3-2*u),beat,layer)}
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, key=t.id+beat;
    const ease=x=>x*x*(3-2*x);
    if(motion!=null){stop();return pose(t,reduce?1:ease(motion),beat,layer)}
    if(playing===key)return pose(t,shown,beat,layer);
    stop();
    if(reduce)return pose(t,1,beat,layer);
    playing=key;
    pose(t,0,beat,layer);
    const start=performance.now()+350;
    frame=requestAnimationFrame(function run(now){
      const x=Math.max(0,Math.min(1,(now-start)/1400));
      pose(t,ease(x),beat,layer);renderModel();
      if(x<1)frame=requestAnimationFrame(run);
    });
  }
  function stop(){cancelAnimationFrame(frame);playing=''}
  function pose(t,p,beat,layer){
    if(!legs) legs=[build('knee',-1),build('standingLeft',1)];
    group.visible=true;
    labels.removeAttribute('hidden');
    topic=t;
    shown=p;fault=t.corrections?Math.max(0,beat-1):0;
    const error=t.corrections&&beat===2?-t.error:t.error, remaining=1-p;
    const side=t.leftSide?1:-1;
    angle=(t.lat?30:0)+(t.move==='flex'?error*remaining:0);
    for(const {root,bones,side:s} of legs){
      const selected=s===side;
      root.visible=!t.lat||selected;
      root.position.set(t.lat?0:s*.074,0,0);
      const delta=selected?error*remaining*rad:0;
      root.rotation.set(0,t.move==='turn'?delta:0,t.move==='tilt'?delta:0);
      const flex=selected?angle*rad:0;
      // Split flexion across thigh and shank. Keep articular contact near the
      // condylar centre. The patella follows a shorter arc than the tibia.
      const pivot=new V(0,.019,-.008);
      for(const [key,m] of Object.entries(bones)){
        m.rotation.x=flex*({femur:-.6,patella:.08,tibia:.4,fibula:.4}[key]);
        m.position.copy(pivot).sub(pivot.clone().applyEuler(m.rotation));
        const highlight=t.bone===key&&selected;
        m.material.color.setHex(0xffebce).lerp(new T.Color(colors[key]),Math.min(1,layer/50));
        if(layer>50 && t.bone && !highlight)m.material.color.multiplyScalar(1-(layer-50)*.012);
        m.material.emissive.copy(m.material.color);
        m.material.emissiveIntensity=highlight ? .10 : .028;
      }
    }
    arrow.visible=t.move==='beam'||t.move==='center';
    if(arrow.visible){
      // AP: the ray enters from the front (+Z) and points at the joint line.
      const dir=new V(0,0,-1).applyAxisAngle(new V(1,0,0),t.move==='beam'?error*remaining*.38:0);
      arrow.quaternion.setFromUnitVectors(new V(0,1,0),dir);
      arrow.position.copy(dir).multiplyScalar(-.135);
      arrow.position.x=t.move==='center'?-.072*error*remaining:0;
    }
  }
  function annotate(cam,w,h){
    if(!group.visible||!w||!h)return;
    const t=topic, size=w<360?12:14;
    labels.setAttribute('viewBox','0 0 '+w+' '+h);
    const text=(x,y,s,color)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+color+';stroke:#091725;stroke-width:3;paint-order:stroke">'+s+'</text>';
    let html='';
    for(const {root,side} of legs){
      if(!root.visible)continue;
      const p=root.position.clone().project(cam);
      const x=Math.max(36,Math.min(w-36,(1+p.x)*w/2));
      const selected=side===(t.leftSide?1:-1);
      const tag=selected&&(t.lat||t.move==='flex')?' '+Math.round(angle)+'°':'';
      html+=text(x,h-(document.body.dataset.guided==='true' && w>400?16:49),(side<0?'右 R':'左 L')+tag,'#a3fff1');
    }
    labels.dataset.topic=t.id;
    labels.dataset.progress=shown.toFixed(3);
    labels.dataset.offset=(t.move?(t.corrections&&fault?-1:1)*t.error*(1-shown):0).toFixed(3);
    if(t.steps.length){
      const done=shown>.995, line=done?t.pass+' ✓':t.steps[fault], fs=Math.min(13,(w-34)/[...line].length), bw=[...line].length*fs+22;
      html+='<rect x="'+(w-bw)/2+'" y="38" width="'+bw+'" height="25" rx="12.5" style="fill:#0b1a29;stroke:'+(done?'#72f8e0':'#ffbf59')+'"/>'+
        '<text data-motion-label="" x="'+w/2+'" y="55" text-anchor="middle" style="font-size:'+fs+'px;fill:'+(done?'#a3fff1':'#ffd894')+'">'+line+'</text>';
    }
    if(t.bone && w>350)html+=text(w-36,24,names[t.bone],'#fff1cd');
    labels.innerHTML=html;
  }
  return {
    supports:e=>e?.model==='standing-knee'&&!!window.XRAY_DATA.standingLeftAnatomy,
    layout(t){
      return {center:new V(0,0,t.lat?-.014:0),height:t.lat ? .118 : .128,width:t.lat ? .102 : .155,
        views:{front:[0,0,4],back:[0,0,-4],angle:[2,1,4],high:[0,3,4],side:[t.leftSide?-4:4,0,0]}};
    },
    update,annotate,hide(){stop();group.visible=false;labels.setAttribute('hidden','');}
  };
};
