// BP3D millimetres × 10, centered at T7. +X patient left, +Z anterior.
(function(App){
  App.createThoracicModel=({T,scene,decodeBase64,renderModel})=>{
    const root=new T.Group(),body=new T.Group(),bones=[],svg=document.getElementById('thoracicLabels');
    scene.add(root);root.add(body);root.visible=false;
    const field=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.21,.397,.002)),new T.LineBasicMaterial({color:0x5bdfda}));
    const beam=new T.ArrowHelper(new T.Vector3(0,0,-1),new T.Vector3(0,0,.216),.33,0xffbc51,.03,.018);
    root.add(field,beam);
    function load(){
      if(bones.length)return;
      const data=decodeBase64(window.XRAY_DATA.tspineAnatomy);
      let off=0;
      for(const [name,kind,n,m] of window.XRAY_DATA.tspineParts){
        const raw=new Int16Array(data,off,n),pos=new Float32Array(n);
        off+=2*n;
        const faces=new Uint16Array(data,off,m);off+=2*m;
        for(let j=0;j<n;j+=3){
          pos[j]=raw[j]*.0001;pos[j+1]=(raw[j+2]-12105)*.0001;pos[j+2]=(-raw[j+1]-525)*.0001;
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(faces,1));
        g.computeVertexNormals();g.computeBoundingBox();
        const mesh=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.72}));mesh.name=name;body.add(mesh);
        const center=g.boundingBox.getCenter(new T.Vector3());center.z=g.boundingBox.max.z-.014;
        bones.push({mesh,center,rib:kind==='ribs',level:kind==='ribs'?1+Math.floor((bones.length-14)/2):bones.length});
      }
    }
    let frame,topic,phase,auto=false,shown=1;
    function pose(p){
      const {roll}=topic,move=topic.move2&&phase===2?topic.move2:topic.move,f=1-p;
      // Supine: rollL lifts the left back off the table, rollR the right. Left lateral
      // recumbent: fwd tips the upper (right) shoulder anteriorly, aft posteriorly.
      const tip={rollL:-16,rollR:16,fwd:16,aft:-16}[move]||0;
      // The last chapter turns with the words: AP starts frontal, Lateral starts frontal too.
      const yaw=move==='turn'?90*p:roll+tip*f;
      body.rotation.y=yaw*Math.PI/180;
      field.visible=['center','center2','up','down','beam'].includes(move);
      field.position.set(move==='center'?.075*f:move==='center2'?-.075*f:0,move==='up'?-.083*f:move==='down'?.083*f:0,-.17);
      beam.visible=field.visible;
      beam.position.set(field.position.x,field.position.y,.216);
      beam.setLength(move==='beam'?.035+.30*p:.335,.025,.015);
      shown=p;
      Object.assign(svg.dataset,{topic:topic.id,phase,progress:p.toFixed(3),roll:yaw.toFixed(2),field:field.position.y,fieldx:field.position.x});
    }
    function update(t,u,layer,motion){
      load();root.visible=true;svg.removeAttribute('hidden');
      const stage=u<.25?0:u<.75?1:2,restart=topic!==t||!auto||phase!==stage;
      topic=t;phase=stage;
      for(const {mesh,rib,level} of bones){
        const mat=mesh.material,focus=Math.abs(level-t.level)<=1;
        mat.color.set(layer<25?0xf6e8d2:focus&&!rib?0xffba55:rib?0x92c5de:0xe0ecef);
        mat.opacity=rib?(layer<25?.55:layer>=75?.08:t.level===6&&focus?.65:.25):layer>=75&&!focus?.34:1;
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
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      // On a phone the player's own label is at the top left.
      const phone=document.body.dataset.guided==='true'&&!svg.closest('dialog')&&w<560,mid=phone?w-43:w/2,top=phone?9:2;
      let out='<rect x="'+(mid-39)+'" y="'+top+'" width="78" height="21" rx="6"/><text x="'+mid+'" y="'+(top+15)+'" text-anchor="middle" style="fill:#9fe9e6;font-size:12px">'+topic.posture+'</text>';
      const rows=[];let last=phone?26:10;
      for(const i of [0,1,4,7,10,12,13]){
        const b=bones[i],v=b.mesh.localToWorld(b.center.clone()).project(cam);
        const x=(1+v.x)*w/2,y=(1-v.y)*h/2,ty=Math.max(last+17,y);
        if(x<0||x>w||y<20||ty>h-8)continue;
        last=ty;rows.push([i,x,y,ty]);
      }
      // The expand button covers the lower left corner, so move the lowest labels up.
      if(phone)for(let k=rows.length-1,low=h-52;k>=0;k--,low-=17)rows[k][3]=low=Math.min(low,rows[k][3]);
      for(const [i,x,y,ty] of rows){
        const tx=w*.12;
        out+='<g class="'+(Math.abs(i-topic.level)<=1?'is-focus':'')+'"><path d="M'+x+' '+y+'L'+(tx+16)+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><rect x="'+(tx-16)+'" y="'+(ty-8)+'" width="32" height="16" rx="5"/><text x="'+tx+'" y="'+(ty+4)+'" text-anchor="middle" font-size="11">'+(i===0?'C7':i===13?'L1':'T'+i)+'</text></g>';
      }
      if(topic.fault){
        const done=shown>.995,text=done?topic.pass+' ✓':topic.move2&&phase===2?topic.fault2:topic.fault,dialog=svg.closest('dialog'),guided=document.body.dataset.guided==='true';
        const l=dialog||!guided?4:116,r=dialog||guided?4:104,size=Math.min(13,(w-l-r-20)/[...text].length),bw=[...text].length*size+20;
        // Stay clear of the expand button: lower left in the film, lower right in the workbench.
        const x=Math.min(w-r-bw/2,Math.max(w/2,l+bw/2));
        out+='<rect x="'+(x-bw/2)+'" y="'+(h-31)+'" width="'+bw+'" height="24" rx="12" style="stroke:'+(done?'#72f8e0':'#ffbf59')+'"/><text data-motion-label="" x="'+x+'" y="'+(h-14.5)+'" text-anchor="middle" style="font-size:'+size+'px;fill:'+(done?'#a3fff1':'#ffd894')+'">'+text+'</text>';
      }
      svg.innerHTML=out;
    }
    return {supports:e=>e.model==='tspine',update,annotate,
      layout:t=>({views:{front:[0,0,4],back:[0,0,-4],side:[4,0,0],angle:[2.7,1,3],high:[1,3,2]},center:new T.Vector3(0,0,0),height:['up','down'].includes(t.move)?.302:.238,width:.221}),
      hide(){cancelAnimationFrame(frame);topic=null;root.visible=false;svg.setAttribute('hidden','')}};
  };
})(window.XrayApp);
