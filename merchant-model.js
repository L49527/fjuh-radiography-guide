// Both knees flexed over the table end, for the supine Merchant view.
// Metres. +X patient left, +Y anterior (up), +Z toward the feet, origin at the knee.
(function(App){
  App.createMerchantModel=({T,scene,decodeBase64,renderModel})=>{
    const V=T.Vector3,rad=Math.PI/180,svg=document.getElementById('merchantLabels');
    const root=new T.Group(),legs=[],HALF=.062,FLEX=45,BEAM=30;
    scene.add(root);root.visible=false;
    // Patella by knee flexion: own flexion in degrees, then its centre. Solved from the
    // meshes with a 7.5 mm joint gap for cartilage and a fixed tendon length, so it is illustrative only.
    const TRACK=[[25,16.25,.0428,.0084],[30,19.5,.0408,.0118],[35,22.75,.0384,.0147],[40,26,.0360,.0175],[45,29.25,.0334,.0200],
      [50,32.5,.0309,.0224],[55,35.75,.0280,.0244],[60,39,.0249,.0261],[65,42.25,.0219,.0275]];
    const REST=new V(0,.034,.011),HINGE=new V(0,-.003,0),JOINT=new V(0,.022,.012);
    const solid=(w,h,d,color,opacity)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.9,transparent:true,opacity,depthWrite:false}));
      m.renderOrder=-1;m.visible=false;scene.add(m);return m;
    };
    const plate=solid(.34,.2,.01,0x5f8fb0,.8),table=solid(.42,.03,.46,0x4a6f8a,.6),wedge=solid(.24,.055,.12,0x7f9aa8,.6);
    table.position.set(0,-.125,-.28);wedge.position.set(0,-.0825,-.15);
    const field=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1,1)),new T.LineBasicMaterial({color:0x5bdfda,depthTest:false}));
    const beam=new T.ArrowHelper(new V(0,0,1),new V(),.2,0xffbc51,.022,.014);
    // The ray runs through the joint, so it is drawn over the bones.
    for(const part of [beam.line,beam.cone]){part.material.depthTest=false;part.material.transparent=true;part.renderOrder=19}
    field.renderOrder=20;field.visible=beam.visible=false;scene.add(field,beam);
    function load(){
      if(legs.length)return;
      for(const [prefix,side] of [['knee',-1],['standingLeft',1]]){
        const data=decodeBase64(window.XRAY_DATA[prefix+'Anatomy']),group=new T.Group(),bones={};
        let off=0;
        for(const [name,kind,n,m] of window.XRAY_DATA[prefix+'Parts']){
          const raw=new Int16Array(data,off,n),faces=new Uint16Array(data,off+2*n,m),pos=new Float32Array(n);
          off+=2*(n+m);
          for(let i=0;i<n;i+=3){
            pos[i]=raw[i]*1e-4-side*.076;pos[i+1]=-raw[i+1]*1e-4-.076;pos[i+2]=.392-raw[i+2]*1e-4;
          }
          const g=new T.BufferGeometry();
          g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
          const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72}));
          mesh.name=name;bones[kind]=mesh;group.add(mesh);
        }
        root.add(group);
        // Landmarks are extreme points of the meshes along the 30 degree beam.
        const pick=(kind,score)=>{
          const a=bones[kind].geometry.attributes.position,v=new V(),best=new V();let top=-1e9;
          for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const s=score(v);if(s>top){top=s;best.copy(v)}}
          return [kind,best];
        };
        const up=v=>v.z<-.05?-9:v.y*Math.cos(BEAM*rad)+v.z*Math.sin(BEAM*rad);
        const lateral=v=>v.x*side;
        legs.push({group,bones,side,tips:{
          lat:pick('femur',v=>lateral(v)>.008?up(v):-9),med:pick('femur',v=>lateral(v)<-.008?up(v):-9),
          groove:pick('femur',v=>v.z>-.05&&Math.abs(v.x)<.003?up(v):-9),
          patella:pick('patella',v=>v.y),shin:pick('tibia',v=>v.z>.03&&v.z<.07?v.y:-9),
          tibia:pick('tibia',v=>-Math.abs(v.z-.13)+v.y*.1),femur:pick('femur',v=>-Math.abs(v.z+.13)+v.y*.1)
        }});
      }
    }
    const at=(name,leg=legs[0])=>{const [kind,v]=leg.tips[name];return leg.bones[kind].localToWorld(v.clone())};
    const cast=angle=>[new V(0,-Math.sin(angle*rad),Math.cos(angle*rad)),new V(0,Math.cos(angle*rad),Math.sin(angle*rad))];
    let frame,topic,phase,auto=false,shown=1;
    function bend(leg,flex){
      const i=Math.min(TRACK.length-2,Math.floor((flex-25)/5)),k=(flex-25)/5-i,row=TRACK[i].map((n,j)=>n+(TRACK[i+1][j]-n)*k);
      const place=(mesh,angle,from,to)=>{mesh.rotation.x=angle*rad;mesh.position.copy(to).sub(from.clone().applyEuler(mesh.rotation))};
      place(leg.bones.tibia,flex,HINGE,HINGE);place(leg.bones.fibula,flex,HINGE,HINGE);
      place(leg.bones.patella,row[1],REST,new V(0,row[2],row[3]));
    }
    // One knee projected along the beam: upper outline of the femur and the shin, both outlines of the patella.
    const BINS=60,SPAN=.055;
    function project(angle){
      const leg=legs[0],up=cast(angle)[1],out={},a=new V(),x0=leg.group.position.x;
      for(const kind of ['femur','tibia','patella']){
        const g=leg.bones[kind].geometry,p=g.attributes.position,idx=g.index.array,hi=Array(BINS).fill(-9),lo=Array(BINS).fill(9),flat=[];
        for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);leg.bones[kind].localToWorld(a);flat.push([(a.x-x0+SPAN)/(2*SPAN)*BINS-.5,a.dot(up)])}
        for(let i=0;i<idx.length;i++){
          let [u,v]=flat[idx[i]],[s,t]=flat[idx[i%3===2?i-2:i+1]];
          if(u>s)[u,v,s,t]=[s,t,u,v];
          for(let b=Math.max(0,Math.ceil(u));b<=Math.min(BINS-1,Math.floor(s));b++){
            const y=s-u<1e-9?v:v+(t-v)*(b-u)/(s-u);
            if(y>hi[b])hi[b]=y;if(y<lo[b])lo[b]=y;
          }
        }
        out[kind]={hi,lo};
      }
      // Narrowest clear height under the patella, against whichever bone stands higher.
      out.gap=Math.min(...out.patella.lo.map((y,b)=>y>8?9:y-Math.max(out.femur.hi[b],out.tibia.hi[b])));
      return out;
    }
    function pose(p){
      const t=topic,move=t.move2&&phase===2?t.move2:t.move,f=1-p;
      const flex=FLEX+f*({straight:-15,bent:20}[move]||0),turn=f*({external:15,internal:-15}[move]||0);
      const angle=BEAM+(move==='steep'?15*f:0),single=t.move2==='offJoint'&&phase===2;
      const shift=f*({offMiddle:-.06,offJoint:.045}[move]||0);
      root.updateMatrixWorld(true);
      for(const leg of legs){
        bend(leg,flex);
        leg.group.visible=leg.side<0||(t.pair&&!single);
        leg.group.position.x=t.pair?leg.side*HALF:0;
        leg.group.rotation.z=leg.side<0?turn*rad:0;
        leg.group.updateMatrixWorld(true);
      }
      const x=t.pair&&!single?0:legs[0].group.position.x,joint=JOINT.clone().setX(x),[dir,up]=cast(angle),[rest,restUp]=cast(BEAM);
      // The receptor stands on the shins about 30 cm past the joint, square to the beam.
      plate.rotation.x=-BEAM*rad;plate.position.copy(joint).addScaledVector(rest,.306).addScaledVector(restUp,.05);
      const start=joint.clone().addScaledVector(dir,-.24),full=.24+(t.close?.13:.3);
      beam.position.copy(start);beam.setDirection(dir);
      beam.setLength(move==='shine'?.03+(full-.03)*p:full,.018,.012);
      field.rotation.x=-BEAM*rad;field.position.copy(joint).setX(x+shift);field.scale.set(single?.115:.25,.115,1);
      const front=t.view==='front';
      plate.visible=!front&&!t.close;table.visible=wedge.visible=!front&&!t.close;
      beam.visible=!front&&!!t.beam;field.visible=!!t.field;
      shown=p;
      const d=svg.dataset;
      pose.film=t.inset?project(angle):null;
      const high=n=>at(n).dot(restUp);
      Object.assign(d,{topic:t.id,phase,progress:p.toFixed(3),flex:flex.toFixed(1),beam:angle.toFixed(1),turn:turn.toFixed(1),shift:shift.toFixed(4),
        edge:(high('lat')-high('med')).toFixed(4),gap:pose.film?pose.film.gap.toFixed(4):''});
    }
    const tint={femur:0x8eb7fa,tibia:0x6acabd,fibula:0xcfd8dd,patella:0xff9273};
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      topic=t;phase=stage;
      for(const {bones} of legs)for(const [kind,mesh] of Object.entries(bones)){
        const mat=mesh.material,on=t.focus.includes(kind);
        mat.color.set(layer<25?0xf4e8cc:tint[kind]);
        mat.opacity=on?1:layer>=75?.12:layer<25?.8:.34;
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
    // Small drawing of what the beam casts, so a side view also shows its effect on the film.
    function inset(w,h,y){
      const film=pose.film,bw=Math.min(170,w*.4),bh=bw*.8,x=w-bw-6,scale=bw/(2*SPAN),base=.052;
      const px=b=>(x+(b+.5)/BINS*bw).toFixed(1),py=v=>Math.max(y+1,Math.min(y+bh-1,y+bh*.62-(v-base+.03)*scale)).toFixed(1);
      const area=({hi,lo},closed)=>{
        const on=hi.map((v,b)=>b).filter(b=>hi[b]>-8);
        if(!on.length)return '';
        return 'M'+on.map(b=>px(b)+' '+py(hi[b])).join('L')+(closed?'L'+on.reverse().map(b=>px(b)+' '+py(lo[b])).join('L'):'L'+px(on.at(-1))+' '+(y+bh-1)+'L'+px(on[0])+' '+(y+bh-1))+'Z';
      };
      const open=film.gap>.001,fill=(d,c,o)=>'<path d="'+d+'" style="fill:'+c+';fill-opacity:'+o+';stroke:'+c+';stroke-width:1.2;filter:none"/>';
      return '<g data-inset="'+(open?'open':'blocked')+'"><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="6" style="fill:#05090e;stroke:'+(open?'#72f8e0':'#ffbf59')+'"/>'+
        fill(area(film.femur),'#8eb7fa',.35)+fill(area(film.tibia),'#6acabd',.45)+fill(area(film.patella,true),'#ff9273',.75)+
        '<text x="'+(x+bw/2)+'" y="'+(y+bh-6)+'" text-anchor="middle" style="font-size:11px;stroke:#05090e;stroke-width:3;paint-order:stroke;fill:'+(open?'#a3fff1':'#ffd894')+'">投影示意 · '+(open?'間隙打開':'間隙變窄')+'</text></g>';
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
      if(topic.field&&topic.view==='front'){
        const [x,y]=flat(field.position);
        out+='<path d="M'+(x-9)+' '+y+'h18M'+x+' '+(y-9)+'v18" style="stroke:#5bdfda;stroke-width:2"/>';
      }
      if(topic.level)for(const n of ['lat','med']){
        const [x,y]=flat(at(n));
        out+='<path d="M'+(x-w*.12)+' '+y+'h'+w*.24+'" style="stroke:'+(n==='lat'?'#ffbc51':'#5bdfda')+';stroke-dasharray:6 4;stroke-width:2"/>';
      }
      const sides={l:[],r:[]};
      for(const [name,key] of topic.tags){
        const [x,y]=flat(at(key));
        if(x<4||x>w-4||y<24||y>h-36)continue;
        sides[x<w/2||topic.inset?'l':'r'].push([name,x,y]);
      }
      for(const [side,list] of Object.entries(sides)){
        let last=phone?23:16;
        for(const [name,x,y] of list.sort((a,b)=>a[2]-b[2])){
          const bw=width(name)*12+14,ty=Math.min(h-52,Math.max(last+21,y-14)),bx=side==='l'?6:w-6-bw;
          last=ty;
          out+='<g class="is-focus"><path d="M'+x+' '+y+'L'+(side==='l'?bx+bw:bx)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><rect x="'+bx+'" y="'+(ty-9)+'" width="'+bw+'" height="18" rx="5"/><text x="'+(bx+bw/2)+'" y="'+(ty+4)+'" text-anchor="middle" style="font-size:12px">'+name+'</text></g>';
        }
      }
      if(pose.film)out+=inset(w,h,top+26);
      if(topic.fault){
        const second=topic.move2&&phase===2,done=shown>.995,text=done?(second&&topic.pass2||topic.pass)+' ✓':second?topic.fault2:topic.fault,dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const l=dialog||!guided?4:116,r=dialog||guided?4:104,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(done?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(done?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
    }
    return {supports:e=>e.model==='merchant',update,annotate,
      layout(t){
        // "front" looks back along the beam from the receptor, so the bones sit as they do on the film.
        const views={front:[0,-.5,.866],back:[0,.5,-.866],side:[-1,0,0],angle:[-.85,.35,.45],high:[0,1,.01]};
        if(t.view==='front')return {views,center:new V(0,.012,.01),height:t.pair?.17:.125,width:t.pair?.27:.125};
        return t.close?{views,center:new V(0,.004,.03),height:.2,width:.25}:{views,center:new V(0,-.035,.03),height:.4,width:.52};
      },
      hide(){cancelAnimationFrame(frame);topic=null;root.visible=false;for(const o of [plate,table,wedge,field,beam])o.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
