// BP3D coordinates in metres. Local +X = patient left, +Y = head, +Z = anterior.
// The table is fixed in XY. Axial roll puts the dependent side toward -Z.
(function(App){
  App.createLumbarModel = ({T,scene,decodeBase64,renderModel}) => {
    const V=T.Vector3, rad=Math.PI/180, root=new T.Group(), body=new T.Group();
    const svg=document.getElementById('lumbarLabels'), bones=[];
    root.visible=false;
    scene.add(root); root.add(body);
    const solid=(geometry,color,opacity=1)=>new T.Mesh(geometry,new T.MeshStandardMaterial({
      color,roughness:.72,transparent:opacity<1,opacity,depthWrite:opacity===1
    }));
    const table=solid(new T.BoxGeometry(.51,1.5,.014),0x599eb9,.13);
    table.position.set(0,-.41,-.176);
    const field=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.27,.365,.003)),
      new T.LineBasicMaterial({color:0x52bdb5,transparent:true,opacity:.7}));
    const beam=new T.Group(), ray=new T.ArrowHelper(new V(0,0,-1),new V(0,0,.23),.368,0xffb540,.035,.019);
    const tube=solid(new T.CylinderGeometry(.019,.015,.04,24),0xffb540);
    tube.rotation.x=Math.PI/2; tube.position.z=.23;
    beam.add(ray,tube);
    const pad=solid(new T.BoxGeometry(.13,.081,.06),0x43c9ba,.54);
    root.add(table,field,beam,pad);
    let frame=0, topic, phase, value, automatic=false;
    const level=['T11','T12','L1','L2','L3','L4','L5','R','L','S1'];
    function load(){
      if(bones.length)return;
      const data=decodeBase64(window.XRAY_DATA.lspineAnatomy);
      let offset=0;
      for(const [name,kind,n,m] of window.XRAY_DATA.lspineParts){
        const raw=new Int16Array(data,offset,n),pos=new Float32Array(n);
        offset+=2*n;
        const faces=new Uint16Array(data,offset,m);offset+=2*m;
        for(let j=0;j<n;j+=3){
          pos[j]=raw[j]*.0001;pos[j+1]=(raw[j+2]-9700)*.0001;pos[j+2]=(-raw[j+1]-700)*.0001;
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));
        g.computeVertexNormals();g.computeBoundingBox();
        const mesh=solid(g,0xf4e8cc);mesh.name=name;body.add(mesh);
        const center=g.boundingBox.getCenter(new V());
        if(bones.length<7){center.z=g.boundingBox.max.z-.016;center.y+=.005}
        bones.push({mesh,center,kind,side:name.startsWith('left')?1:-1});
      }
    }
    const xAxis=new V(1,0,0);
    // Rotate each superior segment around a shared intervertebral pivot.
    function pose(progress){
      const t=topic,k=t.move, f=1-progress, offset=(phase===1?1:-1)*f;
      const roll=t.roll, bend=t.bend;
      let yaw=roll, flex=bend, tilt=0, hip=t.hip;
      if(k==='turn')yaw=roll*progress;
      if(k==='roll')yaw+=offset*17;
      if(k==='apRoll')yaw-=offset*17;
      if(k==='under'||k==='over')yaw+=Math.sign(roll)*(k==='under'?-21:21)*f;
      if(k==='oblique')yaw-=Math.sign(roll)*offset*21;
      if(k==='tilt')tilt=-offset*11;
      if(k==='bend'||k==='curve'||k==='legs'){
        flex=k==='legs'?-10*f:bend*progress;
        hip=k==='legs'?hip*progress:27+(hip-27)*progress;
      }
      if(k==='neutral')flex+=offset*19;
      if(k==='support')pad.scale.z=1-offset*.85;
      pad.visible=k==='support';pad.position.set(0,.02,-.169+.03*pad.scale.z);
      body.rotation.set(0,yaw*rad,tilt*rad,'ZYX');
      body.position.set(0,0,Math.abs(Math.sin(yaw*rad))*.014);
      field.visible=['field','center','beam'].includes(k);beam.visible=field.visible;
      field.position.set(k==='center'?(roll===90?1:-1)*offset*.087:0,k==='field'?offset*.088:0,-.164);
      beam.position.copy(field.position);beam.position.z=0;
      beam.rotation.x=k==='beam'?offset*18*rad:0;
      const pivot=new V(0,-.054,.002), prev=new T.Matrix4();
      for(let i=6;i>=0;i--){
        const {mesh,center}=bones[i];
        if(i<6)pivot.copy(center).lerp(bones[i+1].center,.5);
        const angle=flex*rad/6;
        const q=new T.Quaternion().setFromEuler(new T.Euler(i?angle:0,
          k==='twist'?Math.sign(roll)*offset*.045:0,k==='support'?offset*(i>3?-.07:.07):0));
        const rot=new T.Matrix4().makeRotationFromQuaternion(q);
        rot.setPosition(pivot.clone().sub(pivot.clone().applyQuaternion(q)));
        prev.multiply(rot);mesh.position.setFromMatrixPosition(prev);mesh.quaternion.setFromRotationMatrix(prev);
      }
      for(const [i,b] of bones.entries()){
        if(i<10)continue;
        const joint=new V(b.side*.087,-.155,.012), knee=new V(b.side*.075,-.594,.01);
        const thigh=new T.Quaternion().setFromAxisAngle(xAxis,-hip*rad);
        const shank=new T.Quaternion().setFromAxisAngle(xAxis,hip*rad*1.12);
        const at=knee.clone().sub(joint).applyQuaternion(thigh).add(joint);
        const foot=b.kind!=='femur', q=foot?shank:thigh;
        b.mesh.quaternion.copy(q);
        b.mesh.position.copy(foot?at:joint).sub((foot?knee:joint).clone().applyQuaternion(q));
      }
      value=progress;
      Object.assign(svg.dataset,{topic:t.id,phase,progress:progress.toFixed(3),roll:yaw.toFixed(2),bend:flex.toFixed(2),hip:hip.toFixed(2),beam:beam.rotation.x.toFixed(3)});
    }
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
      const p=u<.25?0:u<.75?1:2;
      const restart=t!==topic||(!automatic&&motion==null)||(phase!==p&&!!t.corrections);
      topic=t;phase=p;svg.dataset.phase=p;
      bones.forEach(({mesh,kind},i)=>{
        const focus=t.focus[p].includes(level[i])||(i>=10&&t.wide);
        mesh.material.color.set(layer<25?0xf4e8cc:layer>=75?(focus?0xffb540:0xe0d8c7):
          kind==='lumbar'?(i%2?0x6acabd:0xefd6ad):i===9?0xff9273:i<7?0x8eb7fa:0xf4e8cc);
        mesh.material.transparent=layer>=75&&!focus;
        mesh.material.opacity=mesh.material.transparent ? .35 : 1;
        mesh.material.depthWrite=!mesh.material.transparent;
      });
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(motion!=null){
        automatic=false;cancelAnimationFrame(frame);
        pose(t.corrections&&p===0?1:reduce?Number(motion>0):motion*motion*(3-2*motion));return;
      }
      if(!restart)return;
      automatic=true;cancelAnimationFrame(frame);
      if(!t.move||(t.corrections&&p===0)){pose(1);return}
      if(reduce){pose(1);return}
      pose(0);
      let start;
      frame=requestAnimationFrame(function run(now){
        start ??= now+300;
        const x=Math.min(1,Math.max(0,(now-start)/1550));
        pose(x*x*(3-2*x));renderModel();
        if(x<1)frame=requestAnimationFrame(run);
      });
    }
    function layout(t,name){
      const wide=t.wide, equipment=['field','beam','center'].includes(t.move);
      const bedside=t.roll===90?[1.2,1.3,4]:[4,1.2,1.5];
      return {views:{front:[0,0,4],back:[0,0,-4],side:[4,0,0],angle:wide?bedside:[2.7,1.1,3],high:[1.6,3,2.3]},
        center:new V(0,wide?-.415:-.016,wide&&t.roll===0 ? .145 : 0),height:wide ? .45 : equipment ? .29 : .262,
        width:wide ? .705 : equipment ? .325 : .245,roll:wide&&name==='angle'?(t.roll===0?-1:1)*Math.PI/2:0};
    }
    function annotate(cam,w,h){
      if(!topic||!w||!h)return;
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      const label=topic.corrections?.[phase]||topic.animation;
      // On a phone the player's own label is at the top left and the expand button at the lower left.
      // The narrowest screens have no room beside that label, so the posture goes under it.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560;
      const badge=(str,y,color,l=2,x=w/2)=>{
        const size=Math.max(9,Math.min(13,(w-20-l)/(str.length+2))),bw=Math.min(w-2-l,size*(str.length+2));
        x=Math.max(l+bw/2,Math.min(w-2-bw/2,x));
        return '<rect x="'+(x-bw/2)+'" y="'+(y-16)+'" width="'+bw+'" height="23" rx="10"/><text text-anchor="middle" x="'+x+'" y="'+y+'" style="fill:'+color+';font-size:'+size+'px">'+str+'</text>';
      };
      let out=phone?badge(topic.posture,w<360?52:26,'#b1e8ff',188,w):badge(topic.posture,21,'#b1e8ff');
      if(label)out+=badge(value>=1&&topic.corrections?topic.corrections[0]:label,h-14,'#ffdb91',phone?102:2);
      if(!topic.wide){
        const rows=[];let last=25;
        for(const i of [1,2,3,4,5,6,9]){
          const b=bones[i],point=b.mesh.localToWorld(b.center.clone()).project(cam);
          const x=(point.x+1)*w/2,y=(1-point.y)*h/2;
          if(x<0||x>w||y<25||y>h-35)continue;
          const ty=Math.max(last+(phone?17:15),y);last=ty;
          if(ty>h-32&&!phone)continue;
          rows.push([i,x,y,ty]);
        }
        if(phone)for(let k=rows.length-1,low=h-52;k>=0;k--,low-=17)rows[k][3]=low=Math.min(low,rows[k][3]);
        for(const [i,x,y,ty] of rows){
          const tx=w*.12;
          out+='<g class="'+(topic.focus[phase].includes(level[i])?'is-focus':'')+'"><path d="M'+x+' '+y+'L'+(tx+16)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><rect x="'+(tx-17)+'" y="'+(ty-8)+'" width="34" height="16" rx="5"/><text x="'+tx+'" y="'+(ty+4)+'" text-anchor="middle" font-size="11">'+(i===9?'薦骨':level[i])+'</text></g>';
        }
      }
      svg.innerHTML=out;
    }
    return {supports:e=>e.model==='lspine',layout,update,annotate,
      hide(){cancelAnimationFrame(frame);topic=null;root.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
