// Oblique ribs, erect PA. +X patient left, +Z anterior, receptor on the +Z side.
// RAO turns the body +45 degrees about Y, LAO -45: the side away from the receptor opens up.
(function(App){
  App.createRibsModel=({T,scene,decodeBase64,renderModel})=>{
    const RAD=Math.PI/180,FULL=45,PIVOT=.045,PLATE=.185;
    const root=new T.Group(),body=new T.Group(),bones=[],svg=document.getElementById('thoracicLabels');
    scene.add(root);root.add(body);root.visible=false;
    const frame=(w,h,color)=>new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,.002)),new T.LineBasicMaterial({color}));
    const plate=frame(.35,.43,0x8fb3c9),field=frame(.31,.37,0x5bdfda);
    const beam=new T.ArrowHelper(new T.Vector3(0,0,1),new T.Vector3(0,0,-.40),.2,0xffbc51,.035,.02);
    plate.position.z=field.position.z=PLATE;root.add(plate,field,beam);
    const at={};
    function load(){
      if(bones.length)return;
      for(const key of ['tspine','sternum']){
        const data=decodeBase64(window.XRAY_DATA[key+'Anatomy']);let off=0;
        for(const [name,kind,n,m] of window.XRAY_DATA[key+'Parts']){
          const raw=new Int16Array(data,off,n),pos=new Float32Array(n);off+=2*n;
          const faces=new Uint16Array(data,off,m);off+=2*m;
          for(let j=0;j<n;j+=3){
            pos[j]=raw[j]*.0001;pos[j+1]=(raw[j+2]-12105)*.0001;pos[j+2]=(-raw[j+1]-525)*.0001-PIVOT;
          }
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));
          g.computeVertexNormals();g.computeBoundingBox();
          const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72,side:kind==='diaphragm'?T.DoubleSide:T.FrontSide}));
          mesh.name=name;body.add(mesh);
          const rib=kind==='ribs'?1+Math.floor((bones.length-14)/2):0;
          bones.push({mesh,kind,rib,side:name.startsWith('left')?1:name.startsWith('right')?-1:0});
          if(name==='ninth thoracic vertebra')at.spine=g.boundingBox.getCenter(new T.Vector3());
          if(name==='body of sternum'){
            // The criterion uses the lower end of the sternal body.
            const low=g.boundingBox.min.y+.025,sum=new T.Vector3();let c=0;
            for(let j=0;j<n;j+=3)if(pos[j+1]<low){sum.x+=pos[j];sum.y+=pos[j+1];sum.z+=pos[j+2];c++}
            at.sternum=sum.multiplyScalar(1/c);
          }
        }
      }
    }
    let raf,topic,phase=0,auto=false,shown=1,depth=50;
    const dir=()=>topic.oblique==='RAO'?1:-1;
    // The comparison chapter ends on the other oblique, which opens the other side.
    const open=()=>topic.move==='pair'&&shown>.5?-dir():dir();
    // Where the far rib margin falls, measured on the turned mesh, never typed in.
    function margin(angle){
      const c=Math.cos(angle*RAD),s=Math.sin(angle*RAD),d=open();let best=null;
      for(const b of bones)if(b.side===d&&b.rib>=6&&b.rib<=9){
        const p=b.mesh.geometry.attributes.position.array;
        for(let j=0;j<p.length;j+=9){const x=p[j]*c+p[j+2]*s;if(!best||x*d>best.x*d)best={x,p:new T.Vector3(p[j],p[j+1],p[j+2])}}
      }
      return best.p;
    }
    function fault(){return topic.corrections?(phase?topic.moves[phase-1]:''):topic.move}
    function pose(p){
      const move=fault(),f=1-p,d=dir(),deg=move==='under'?20+25*p:move==='over'?70-25*p:move==='turn'?FULL*p:move==='pair'?FULL*(1-2*p):FULL;
      const yaw=d*deg;
      body.rotation.y=yaw*RAD;
      field.position.x=move==='side'?-d*.10*f:0;
      field.position.y=move==='low'?-.09*f:move==='high'?.09*f:0;
      field.visible=topic.field===true;
      beam.visible=topic.view==='angle';beam.setLength(move==='beam'?.05+.16*p:.21,.035,.02);
      const lift=move==='inspire'?.032*f:move==='expire'?-.032*f:0;
      for(const b of bones)if(b.kind==='diaphragm')b.mesh.position.y=lift+(topic.breath==='in'?-.012:topic.breath==='out'?.012:0);
      shown=p;at.margin=margin(yaw);paint(depth);
      const x=v=>v.clone().applyAxisAngle(new T.Vector3(0,1,0),yaw*RAD).x*open();
      const ratio=(x(at.sternum)-x(at.spine))/(x(at.margin)-x(at.spine));
      Object.assign(svg.dataset,{topic:topic.id,phase,progress:p.toFixed(3),yaw:yaw.toFixed(2),sternum:ratio.toFixed(3),fieldx:field.position.x,fieldy:field.position.y,lift:lift.toFixed(4)});
    }
    function paint(layer){
      const d=open();
      for(const {mesh,kind,rib,side} of bones){
        const m=mesh.material,target=kind==='ribs'&&side===d&&(!topic.ribs||rib>=topic.ribs[0]&&rib<=topic.ribs[1]);
        const plain=layer<25;
        m.color.set(kind==='diaphragm'?0xff9273:plain?0xf4e8cc:kind==='sternum'?0xff9273:target?0x6acabd:kind==='spine'?0x8eb7fa:0xf4e8cc);
        m.opacity=kind==='diaphragm'?(topic.breath?.5:0):kind==='cartilage'?.22:plain?1:layer>=75&&!target&&kind!=='sternum'&&kind!=='spine'?.12:kind==='ribs'&&!target?.42:1;
        mesh.visible=m.opacity>0;m.transparent=m.opacity<1;m.depthWrite=!m.transparent;
      }
    }
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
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
      const put=v=>{const q=body.localToWorld(v.clone()).project(cam);return [(1+q.x)*w/2,(1-q.y)*h/2]};
      const pill=(x,y,text,size,stroke,fill,extra='')=>{const bw=[...text].length*size+16;x=Math.max(bw/2+3,Math.min(w-bw/2-3,x));
        return '<rect x="'+(x-bw/2)+'" y="'+(y-size*.95)+'" width="'+bw+'" height="'+size*1.9+'" rx="'+size*.9+'" style="stroke:'+stroke+'"/><text '+extra+' x="'+x+'" y="'+(y+size*.36)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+fill+'">'+text+'</text>'};
      const near=topic.move==='pair'&&shown>.5?(topic.oblique==='RAO'?'LAO':'RAO'):topic.oblique;
      // On a phone the player's own label is at the top left.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560;
      let out=pill(phone?w:w/2,phone?20:14,near,12,'#5bdfda','#9fe9e6');
      const small=Math.max(11,Math.min(14,w/30));
      if(topic.gauge&&topic.view==='front'){
        // Spine, lower sternum and far rib margin on one line: the criterion made visible.
        const [sx]=put(at.spine),[tx,ty]=put(at.sternum),[mx]=put(at.margin);
        out+='<path d="M'+sx+' '+ty+'H'+mx+'" style="stroke:#fff;stroke-width:2"/>';
        for(const [x,name,dy] of [[sx,'脊椎',-1],[tx,'胸骨下段',1],[mx,'肋骨外緣',-1]])
          out+='<path d="M'+x+' '+(ty-8)+'V'+(ty+8)+'"/><circle cx="'+x+'" cy="'+ty+'" r="4"/>'+pill(x,ty+dy*small*2.1,name,small,'#ffd48c','#ffdf9a');
      }else for(const key of topic.tags||[]){
        const v=key==='rib'?at.margin:at[key];if(!v)continue;
        const [x,y]=put(v),name={spine:'脊椎',sternum:'胸骨下段',rib:(near==='RAO'?'左':'右')+'側肋骨'}[key];
        if(key==='rib'&&topic.move==='pair'&&shown>0&&shown<1)continue;
        const lx=x+(x<w/2?-1:1)*w*.08,ly=y+h*.09;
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
    return {supports:e=>e.model==='ribs',update,annotate,
      layout:t=>({views:{front:[0,0,4],back:[0,0,-4],side:[4,0,0],angle:[(t.oblique==='RAO'?1:-1)*3.4,.9,-1.7],high:[.01,4,.6]},center:new T.Vector3(0,-.01,t.view==='angle'?-.07:0),height:t.field||t.view==='angle'?.285:.245,width:t.view==='angle'?.33:.215}),
      hide(){cancelAnimationFrame(raf);topic=null;root.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
