// Right ankle and foot meshes share BP3D coordinates, so both sets load as one leg.
// Metres. +X medial, +Y toward the knee, +Z toward the toes, origin at the talus.
(function(App){
  App.createCalcaneusModel=({T,scene,decodeBase64,renderModel})=>{
    const V=T.Vector3,rad=Math.PI/180,svg=document.getElementById('calcaneusLabels');
    const root=new T.Group(),leg=new T.Group(),foot=new T.Group(),bones={},tips={};
    scene.add(root);root.add(leg);leg.add(foot);root.visible=false;
    // The meshes stand toe-out. These yaws bring the foot to each projection's neutral.
    const NEUTRAL={axial:22,lateral:12};
    const plate=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x35566f,roughness:.9,transparent:true,opacity:.55,depthWrite:false}));
    plate.renderOrder=-1;
    const field=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1,1)),new T.LineBasicMaterial({color:0x5bdfda}));
    const beam=new T.ArrowHelper(new V(0,-1,0),new V(),.2,0xffbc51,.022,.014);
    // Hidden until show(), or the unit box tints the bones of every other lesson.
    plate.visible=field.visible=beam.visible=false;scene.add(plate,field,beam);
    const center=new V(-.0758,-.037,.0665),origin=new V(-.071,-.0166,.0788);
    function load(){
      if(bones.calcaneus)return;
      for(const p of ['foot','ankle']){
        const data=decodeBase64(window.XRAY_DATA[p+'Anatomy']);
        let off=0;
        for(const [name,kind,n,m] of window.XRAY_DATA[p+'Parts']){
          const raw=new Int16Array(data,off,n),faces=new Uint16Array(data,off+2*n,m);
          off+=2*(n+m);
          if(bones[kind])continue; // talus and calcaneus are in both sets
          const pos=new Float32Array(n);
          for(let i=0;i<n;i+=3){
            pos[i]=raw[i]*1e-4-origin.x;pos[i+1]=raw[i+2]*1e-4-origin.y;pos[i+2]=-raw[i+1]*1e-4-origin.z;
          }
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
          const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72}));
          mesh.name=name;bones[kind]=mesh;(kind==='tibia'||kind==='fibula'?leg:foot).add(mesh);
        }
      }
      // Landmarks are extreme points or centroids of the meshes, never typed-in guesses.
      const pick=(kind,score)=>{
        const a=bones[kind].geometry.attributes.position,v=new V(),best=new V();let top=-1e9;
        for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const s=score(v);if(s>top){top=s;best.copy(v)}}
        return best;
      };
      const mid=kind=>{const g=bones[kind].geometry;g.computeBoundingBox();return g.boundingBox.getCenter(new V())};
      Object.assign(tips,{
        heel:['calcaneus',pick('calcaneus',v=>-v.z)],front:['calcaneus',pick('calcaneus',v=>v.z)],
        plantar:['calcaneus',pick('calcaneus',v=>-v.y)],shelf:['calcaneus',pick('calcaneus',v=>v.y>-.02&&v.z>-.02?v.x:-1)],
        body:['calcaneus',center.clone().sub(origin)],talus:['talus',mid('talus')],cuboid:['cuboid bone',mid('cuboid bone')],
        mt1:['metatarsal1',mid('metatarsal1')],mt5:['metatarsal5',mid('metatarsal5')],mt5base:['metatarsal5',pick('metatarsal5',v=>-v.z)],
        mt3:['metatarsal3',pick('metatarsal3',v=>-v.z)],
        lateral:['fibula',pick('fibula',v=>-v.y)],medial:['tibia',pick('tibia',v=>-v.y)],
        fibula:['fibula',pick('fibula',v=>-Math.abs(v.y-.055))],tibia:['tibia',pick('tibia',v=>-Math.abs(v.y-.065)+v.z*.02)],
        joint:['calcaneus',pick('calcaneus',v=>v.y)]
      });
    }
    const at=name=>bones[tips[name][0]].localToWorld(tips[name][1].clone());
    let frame,topic,phase,auto=false,shown=1;
    const AXIAL=t=>t.scene==='axial';
    function pose(p){
      const t=topic,move=t.move2&&phase===2?t.move2:t.move,f=1-p,ax=AXIAL(t);
      // Internal rotation brings the toes medially, external takes them laterally.
      const turn=ax?20:28;
      const yaw=NEUTRAL[t.scene]+f*({internal:turn,external:-turn}[move]||0);
      const plantar=move==='dorsiflex'?20*f:move==='compensate'?15:0;
      const knee=f*({kneeHigh:12,kneeLow:-12}[move]||0);
      leg.rotation.set(0,yaw*rad,0);foot.rotation.set(plantar*rad,0,0);
      // Axial: supine, toes up. Lateral: upright to match the film, or lateral side down.
      root.rotation.set(ax?-Math.PI/2:0,0,!ax&&t.lie?(90+-knee)*rad:0);
      root.updateMatrixWorld(true);
      const target=at('body'),angle=(ax?move==='beam'?20+20*p:move==='compensate'?40+15*p:40:0)*rad;
      const shift=.034*f*({head:-1,feet:1,forward:1,backward:-1.45}[move]||0); // backward clears the tip of the fifth metatarsal base
      let dir,hit;
      if(ax){
        dir=new V(0,-Math.cos(angle),-Math.sin(angle));
        const y=-.068,k=(target.y-y)/Math.cos(angle);
        hit=target.clone().addScaledVector(dir,k);
        plate.position.set(target.x,y-.006,-.03);plate.scale.set(.19,.01,.25);
        field.rotation.set(-Math.PI/2,0,0);field.position.set(target.x,y+.001,hit.z-.002+shift);field.scale.set(.088,.125,1);
      }else if(t.lie){
        dir=new V(0,-1,0);
        const y=-.066;hit=new V(target.x,y,target.z);
        plate.position.set(-.05,y-.006,0);plate.scale.set(.32,.01,.24);
        field.rotation.set(-Math.PI/2,0,0);field.position.copy(hit);field.scale.set(.12,.14,1);
      }else{
        dir=new V(-1,0,0);
        // Two and a half centimetres below the medial malleolus, seen from the tube.
        const tip=at('medial'),x=-.075,y=tip.y-.025+(move==='center'?.034*f:0);
        hit=new V(x,y,tip.z-.012);
        plate.position.set(x-.006,-.02,0);plate.scale.set(.01,.2,.24);
        field.rotation.set(0,Math.PI/2,0);field.position.set(x+.001,y+.006,hit.z-.006+shift);field.scale.set(.148,.118,1);
      }
      const away=ax?.17:t.lie?.15:.17,start=hit.clone().addScaledVector(dir,-away-(ax?.05:0));
      beam.position.copy(start);beam.setDirection(dir);
      const full=start.distanceTo(hit)*(ax?1:.98);
      beam.setLength(move==='shine'?.03+(full-.03)*p:full,.018,.012);
      plate.visible=t.view!=='front';
      beam.visible=t.view!=='front'&&!!t.beam;
      field.visible=!!t.field;
      shown=p;
      Object.assign(svg.dataset,{topic:t.id,phase,progress:p.toFixed(3),yaw:yaw.toFixed(2),plantar:plantar.toFixed(2),knee:knee.toFixed(2),
        beam:(angle/rad).toFixed(2),field:shift.toFixed(4)});
      pose.dir=dir;pose.hit=hit;pose.ground=ax?-.067:null;
    }
    const tint={calcaneus:0xff9273,talus:0xefd6ad,tibia:0x8eb7fa,fibula:0x6acabd,'cuboid bone':0xb9a4e8,metatarsal1:0xffd36b,metatarsal5:0xffd36b};
    function update(t,u,layer,motion){
      load();root.visible=true;plate.visible=t.view!=='front';svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      topic=t;phase=stage;
      for(const [kind,mesh] of Object.entries(bones)){
        const mat=mesh.material,on=t.focus.includes(kind);
        mat.color.set(layer<25?0xf4e8cc:tint[kind]||0xcfd8dd);
        mat.opacity=on?(t.ghost===kind?.42:1):kind.startsWith('toe')?.12:layer>=75?.12:layer<25?.8:.34;
        mat.transparent=mat.opacity<1;mat.depthWrite=!mat.transparent;
      }
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(motion!=null){auto=false;cancelAnimationFrame(frame);pose(reduce?Number(motion>0):motion*motion*(3-2*motion));return}
      if(!restart)return;
      auto=true;cancelAnimationFrame(frame);
      if(reduce||!t.move||(t.move2&&!stage)){pose(1);return}
      pose(0);const start=performance.now()+250;
      frame=requestAnimationFrame(function run(now){
        const x=Math.max(0,Math.min(1,(now-start)/1500));pose(x*x*(3-2*x));renderModel();
        if(x<1)frame=requestAnimationFrame(run);
      });
    }
    function annotate(cam,w,h){
      if(!topic||!w||!h)return;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.dataset.plate=plate.visible;
      const flat=v=>{const q=v.clone().project(cam);return [(1+q.x)*w/2,(1-q.y)*h/2]};
      const width=s=>[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.6),0);
      // On a phone the player's own label is at the top left.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560;
      const head=topic.posture,hw=width(head)*12+18,mid=phone?w-hw/2-4:w/2,top=phone?9:2;
      let out='<rect x="'+(mid-hw/2)+'" y="'+top+'" width="'+hw+'" height="21" rx="6"/><text x="'+mid+'" y="'+(top+15)+'" text-anchor="middle" style="fill:#9fe9e6;font-size:12px">'+head+'</text>';
      if(topic.shadow&&pose.ground!=null){
        // Where the front and the tuberosity land on the receptor along the beam.
        const land=n=>{const v=at(n);return v.addScaledVector(pose.dir,(pose.ground-v.y)/pose.dir.y)};
        const ends=['front','heel'].map(n=>[flat(at(n)),flat(land(n))]);
        for(const [a,b] of ends)out+='<path d="M'+a+'L'+b+'" style="stroke:#ffbc51;stroke-dasharray:5 4"/>';
        const [a,b]=ends.map(e=>e[1]),real=at('front').distanceTo(at('heel')),cast=land('front').distanceTo(land('heel'));
        out+='<path data-shadow="'+(cast/real).toFixed(3)+'" d="M'+a+'L'+b+'" style="stroke:#ff9273;stroke-width:6"/>';
      }
      if(topic.field&&topic.view==='front'){
        const [x,y]=flat(field.position);
        out+='<path d="M'+(x-9)+' '+y+'h18M'+x+' '+(y-9)+'v18" style="stroke:#5bdfda;stroke-width:2"/>';
      }
      const sides={l:[],r:[]};
      for(const [name,key] of topic.tags){
        const [x,y]=flat(at(key));
        if(x<4||x>w-4||y<24||y>h-36)continue;
        sides[x<w/2?'l':'r'].push([name,x,y]);
      }
      for(const [side,list] of Object.entries(sides)){
        let last=phone?23:16;
        for(const [name,x,y] of list.sort((a,b)=>a[2]-b[2])){
          const bw=width(name)*12+14,ty=Math.min(h-52,Math.max(last+21,y-14)),bx=side==='l'?6:w-6-bw;
          last=ty;
          out+='<g class="is-focus"><path d="M'+x+' '+y+'L'+(side==='l'?bx+bw:bx)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><rect x="'+bx+'" y="'+(ty-9)+'" width="'+bw+'" height="18" rx="5"/><text x="'+(bx+bw/2)+'" y="'+(ty+4)+'" text-anchor="middle" style="font-size:12px">'+name+'</text></g>';
        }
      }
      if(topic.fault){
        const done=shown>.995,text=done?topic.pass+' ✓':topic.move2&&phase===2?topic.fault2:topic.fault,dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const l=dialog||!guided?4:116,r=dialog||guided?4:104,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(done?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(done?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
    }
    const s=Math.sin(40*rad),c=Math.cos(40*rad);
    return {supports:e=>e.model==='calcaneus',update,annotate,
      layout(t,name){
        const ax=AXIAL(t);
        // "front" always looks along the beam, so the bones sit as they do on the film.
        const views=ax?{front:[0,c,s],back:[0,-c,-s],side:[-1,.12,0],angle:[-.8,.55,.75],high:[0,1,.01]}:
          t.lie?{front:[0,1,.01],back:[0,-1,.01],side:[0,.1,1],angle:[.7,.6,.9],high:[.01,.6,1]}:
          {front:[1,0,0],back:[-1,0,0],side:[0,0,1],angle:[.85,.4,.7],high:[.01,1,.01]};
        const front=name==='front';
        return {views,center:ax?new V(front?-.004:0,front?-.004:.012,front?-.002:.012):t.lie?new V(-.045,.01,0):new V(0,-.012,-.002),
          height:ax?(front?.135:.2):t.lie?.2:front?(t.field?.165:.14):.2,width:ax?(front?.12:.22):t.lie?.25:front?(t.field?.185:.165):.22};
      },
      hide(){cancelAnimationFrame(frame);topic=null;root.visible=plate.visible=field.visible=beam.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
