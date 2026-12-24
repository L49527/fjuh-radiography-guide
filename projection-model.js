// Web-only observation aids, in mannequin coordinates. No changes to Blender,
// original bone data or clinical camera exports. No model-to-film registration.
(function (App) {
  App.createProjectionModel = function ({T, scene, group, anatGroup, decodeBase64, resetBody, aim, body, scapulae}) {
    const V = T.Vector3;
    const data = window.XRAY_DATA;
    const abdominal = new Set(['kub','abdomen-erect']);
    const supported = new Set(['chest-supine','chest-lordotic',...abdominal]);
    const supports = exam => supported.has(exam.model) && (!abdominal.has(exam.model) ||
      !!(data.abdominalAnatomy && data.abdominalParts?.length));
    const bedViews = {
      front:[0,4,0.012], back:[0,-4,-0.012], angle:[2.65,4.45,3.35], side:[4,0.42,0.15], high:[0,3,3.2],
    };
    const uprightViews = {
      front:[0,0,4], back:[0,0,-4], angle:[-2.7,0.8,-4], side:[4,0.25,0.38], high:[0,3.8,1.7], frontOblique:[-2.8,0.65,4],
    };
    const bed = exam => exam.model === 'kub' || exam.model === 'chest-supine';
    const T7 = 0.3873656;
    // Keep the crest and the half-spine aligned with the selected BP3D surfaces.
    const unit = 0.00118, base = T7 - 1210.5 * unit, crest = base + 958 * unit;
    const centers = {'kub':crest,'abdomen-erect':crest + 50 * unit,'chest-supine':T7,'chest-lordotic':0.424};
    const equipment = new T.Group();
    equipment.name = 'Projection equipment';
    scene.add(equipment);
    function box(name, dimensions, color) {
      const mat = new T.MeshStandardMaterial({color, transparent:true, roughness:0.8, depthWrite:false});
      const m = new T.Mesh(new T.BoxGeometry(...dimensions),mat);
      m.name = name;
      m.renderOrder = -2;
      equipment.add(m);
      return m;
    }
    const table = box('Tabletop',[0.78,2.12,0.048],0xb3c9ce);
    const lower = box('Table rail',[0.66,2.08,0.043],0x476572);
    const panel = box('Projection receptor',[0.51,0.57,0.028],0x43808a);
    const inside = box('Receptor face',[0.479,0.54,0.008],0x9cc6cb);
    const mount = box('Upright mount',[0.087,1.85,0.075],0x79939f);
    const bracket = box('Receptor bracket',[0.072,0.084,0.13],0x557383);
    const field = new T.Group();
    equipment.add(field);
    field.name = 'Field edges';
    const gold = 0xf5941b, green = 0x00786f;
    function guide(name, color = gold, parent = equipment, radius = 0.004) {
      const bar = new T.Mesh(new T.CylinderGeometry(radius,radius,1,10),
        new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));
      bar.name = name;
      bar.renderOrder = 15;
      parent.add(bar);
      return bar;
    }
    const axis = new V(0,1,0);
    function between(m, a, b) {
      m.position.lerpVectors(a,b,0.5);
      m.scale.y = a.distanceTo(b);
      m.quaternion.setFromUnitVectors(axis, b.clone().sub(a).normalize());
    }
    const shaft = guide('Central beam',gold,equipment,0.005);
    const cone = new T.Mesh(new T.ConeGeometry(0.025,0.065,18),shaft.material);
    cone.name = 'Beam tip';
    cone.renderOrder = 16;
    equipment.add(cone);
    const spread = [guide('Near ray',gold,equipment,0.0025),guide('Far ray',gold,equipment,0.0025)];
    const centerMark = guide('Alignment axis',gold);
    for (let i=0;i<4;i++) guide('Field edge ' + i,green,field,0.0037);
    const lead = new T.CatmullRomCurve3([
      new V(-0.211,0.519,0.087),new V(-0.14,0.492,0.125),new V(0,0.483,0.155),
      new V(0.139,0.498,0.129),new V(0.226,0.594,0.075),new V(0.35,0.68,0.024),
    ]);
    const cable = new T.Mesh(new T.TubeGeometry(lead,80,0.005,8,false),
      new T.MeshBasicMaterial({color:gold,transparent:true,depthTest:false}));
    cable.renderOrder = 16;
    cable.name = 'External monitoring lead';
    equipment.add(cable);
    const pad = new T.Mesh(new T.SphereGeometry(0.018,16,12),cable.material);
    pad.position.copy(lead.getPoint(0));
    pad.renderOrder = 17;
    cable.add(pad);

    const organs = new T.Group();
    organs.name = 'BodyParts3D abdomen';
    organs.rotation.x = -Math.PI/2;
    organs.scale.set(0.00113,0.001,unit);
    organs.position.set(0,base,-0.102);
    group.add(organs);
    const palette = {
      kidney:0x008880,ureter:0xffad22,bladder:0x158391,psoas:0xab4b56,
      stomach:0xc25d53,bowel:0x008a81,diaphragm:0xb44d59,
      pelvis:0xe2d4b2,ribs:0xe9dcbe,lumbar:0xe0c8a3,thorax:0xe0c8a3,
    };
    const skeleton = new Set(['pelvis','lumbar','thorax','ribs']);
    const tract = ['kidney','ureter','bladder'];
    const gut = ['diaphragm','stomach','bowel'];
    function initAbdomen() {
      if (organs.children.length) return;
      const buffer = decodeBase64(data.abdominalAnatomy);
      const objects = [];
      let offset = 0;
      for (const [name,kind,n,k] of data.abdominalParts) {
        const xyz = Float32Array.from(new Int16Array(buffer,offset,n), v => v / 10);
        offset += n * 2;
        const faces = new Uint16Array(buffer,offset,k);
        offset += k * 2;
        const geometry = new T.BufferGeometry();
        geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
        geometry.setIndex(new T.BufferAttribute(faces,1));
        geometry.computeVertexNormals();
        const m = new T.Mesh(geometry,new T.MeshStandardMaterial({
          color:palette[kind], roughness:0.79, transparent:true, side:T.FrontSide, depthWrite:false,
        }));
        m.name = name;
        m.userData = {kind};
        objects.push(m);
      }
      if (offset !== buffer.byteLength) throw Error('Abdominal mesh data length mismatch');
      organs.add(...objects);
    }
    function abdominalLayers(exam,t,u,layer) {
      initAbdomen();
      const kub = exam.model === 'kub';
      const organList = kub ? tract : gut;
      const amount = Math.min(1,layer/50);
      const bone = Math.max(0,layer/50-1);
      const focus = t.demo === 'tract' ? tract[u<0.34?0:u<0.67?1:2] :
        ['lower','center'].includes(t.demo) ? 'pelvis' : !kub && t.demo === 'upper' ? 'diaphragm' : '';
      for (const p of organs.children) {
        const kind = p.userData.kind;
        const os = skeleton.has(kind);
        const isPsoas = kind === 'psoas';
        const active = kind === focus;
        const alpha = os ? 0.19+0.73*bone : isPsoas ? 0.32*(1-bone) :
          kind === 'diaphragm' ? 0.44-0.25*bone : 0.99-0.68*bone;
        p.visible = layer>0 && (os || organList.includes(kind) || (isPsoas && kub && !bone));
        p.material.opacity = amount * (active ? 0.96 : alpha);
        p.material.color.set(active ? 0xffac23 : palette[kind]);
        p.material.emissive.set(active ? 0x5e3200 : 0);
        p.renderOrder = active ? 9 : os ? (bone>0.5?5:1) : isPsoas ? 2 : kind === 'ureter'?5:3;
        p.position.z = kind === 'diaphragm' && t.demo === 'diaphragm' ? 27*u : 0;
      }
    }
    // Only the common, non-clinical browser mannequin is used. Keep the
    // patient-local frame distinct from the plate/bed and the world camera.
    function restingArms(erect,chin) {
      resetBody(chin);
      for (const [sign,suffix] of [[1,'_l'],[-1,'_r']]) {
        aim('clavicle'+suffix,'upperarm'+suffix,new V(sign,-0.2,0.02));
        aim('upperarm'+suffix,'lowerarm'+suffix,erect ? new V(sign*0.65,-0.71,-0.24) : new V(sign*0.145,-1,-0.05));
        aim('lowerarm'+suffix,'hand'+suffix,erect ? new V(-sign*0.41,0.55,0.73) : new V(sign*0.09,-1,0.05));
        aim('hand'+suffix,'middle_01'+suffix,erect ? new V(-sign*0.95,-0.08,-0.05) : new V(-sign*0.08,-1,0));
      }
    }

    function layout(exam,t,name) {
      const horizontal = bed(exam), abdomen = abdominal.has(exam.model);
      const side = name === 'side', face = name === 'front' || name === 'back';
      const overview = ['beam','lean','cephalad','caudal','horizontal','leads'].includes(t.demo);
      let h = overview ? 0.63 : 0.437, w = overview ? 0.538 : 0.404;
      let y = centers[exam.model];
      if (horizontal) {
        if (face) {
          h = overview ? 0.576 : 0.404;
          w = overview ? 0.425 : 0.354;
        } else if (side) {
          h = 0.454;
          w = 0.664;
        } else if (name === 'angle') {
          h = overview ? 0.565 : 0.435;
          w = overview ? 0.757 : 0.544;
        }
        if (t.demo === 'chin') { y = 0.57; h = 0.393; w = 0.457; }
        if (t.demo === 'divergence') { h = 0.487; w = 0.546; }
        return {views:bedViews, center:new V(0,side?0.117:0,-y), height:h, width:w};
      }
      if (abdomen) {
        if (overview) { h = 0.788; w = 0.594; y = 0.188; }
        else { h = 0.467; w = 0.456; }
      } else {
        if (['lean','cephalad'].includes(t.demo)) { h = 0.8; w = 0.542; y = 0.156; }
        if (t.demo === 'shoulders') { h=0.493; w=0.608; }
        if (t.demo === 'rotation') { h=0.387; w=0.4; y=0.52; }
      }
      return {views:uprightViews,center:new V(0,y,0),height:h,width:w};
    }

    function aids(exam,t,u,layer,caudal=0) {
      const mode = t.demo;
      const f = 1-u;
      const horizontal = bed(exam);
      const erect = exam.model === 'abdomen-erect';
      const belly = abdominal.has(exam.model);
      const mid = centers[exam.model];
      // Coordinates are in the patient frame before any tilt or rotation.
      // A supine +Z (anterior) becomes world +Y, cranial +Y becomes world -Z.
      equipment.visible = true;
      equipment.rotation.x = horizontal ? -Math.PI/2 : 0;
      const sign = erect ? 1 : -1;
      const face = horizontal ? (belly ? -0.135 : -0.15) : erect ? 0.156 : -0.175;
      const alpha = 1-0.92*Math.min(1,layer/50);
      table.visible = lower.visible = horizontal;
      bracket.visible = mount.visible = !horizontal;
      table.position.set(0,0,face-0.064);
      lower.position.set(0,0,face-0.112);
      mount.position.set(0,-0.06,face+0.184*sign);
      bracket.position.set(0,mid,face+0.096*sign);
      table.material.opacity = lower.material.opacity = 0.72*alpha;
      table.renderOrder = -5;
      lower.renderOrder = -6;
      bracket.material.opacity = mount.material.opacity = alpha;
      bracket.renderOrder = mount.renderOrder = -4;
      panel.position.set(0,mid,face+0.022*sign);
      inside.position.set(0,mid,face+0.004*sign);
      panel.material.opacity = inside.material.opacity = alpha;
      panel.renderOrder = -3;
      shaft.visible = cone.visible = ['beam','horizontal','center','lean','cephalad','caudal','divergence'].includes(mode);
      const offset = mode !== 'center' ? 0 : erect ? -50*unit*f : belly ? 0.1*f : -0.116*f;
      const angle = mode === 'cephalad' ? 0.31*u : mode === 'caudal' ? -caudal : mode === 'horizontal' ? 0.205*f : 0;
      const sourceDepth = mode === 'divergence' ? 0.42 + u*0.115 : 0.424;
      const a = new V(0,mid + offset - Math.tan(angle)*sourceDepth,-sign*sourceDepth);
      const b = new V(0,mid + offset + Math.tan(angle)*Math.abs(face),face);
      const ray = b.clone().sub(a).normalize();
      const tipBase = b.clone().addScaledVector(ray,-0.065);
      between(shaft,a,tipBase);
      cone.position.lerpVectors(tipBase,b,0.5);
      cone.quaternion.setFromUnitVectors(axis,ray);
      for (let j=0;j<spread.length;j++) {
        const g = spread[j];
        g.visible = mode === 'divergence';
        if (g.visible) between(g,a,new V(0,mid+(j===0?1:-1)*0.189,face));
      }
      cable.visible = mode === 'leads';
      cable.geometry.setDrawRange(0,Math.floor((0.08+0.92*u)*80)*8*6);
      centerMark.visible = mode === 'midline' || mode === 'rotation';
      const x = mode === 'midline' ? -0.089*f : 0;
      between(centerMark,new V(x,mid-0.265,0.175),new V(x,mid+0.265,0.175));
      field.visible = ['upper','lower','width','field'].includes(mode);
      if (field.visible) {
        const top = mid+0.263-(mode==='upper'?0.196*f:0);
        const bottom = mid-0.266+(mode==='lower'||mode==='field'?0.175*f:0);
        const edge = 0.212-(mode==='width'?0.098*f:0);
        const z = -sign*0.165;
        const corners = [new V(-edge,top,z),new V(edge,top,z),new V(edge,bottom,z),new V(-edge,bottom,z)];
        field.children.forEach((bar,i)=>{
          between(bar,corners[i],corners[(i+1)%4]);
          const moving = mode==='upper' ? i===0 : mode==='width' ? i%2===1 : i===2;
          bar.material.color.set(moving && u<1 ? gold : green);
        });
      }
    }
    function update(exam,t,u,layer,change) {
      const mode = t.demo;
      const lord = exam.model === 'chest-lordotic';
      const abdomen = abdominal.has(exam.model);
      const horizontal = bed(exam);
      anatGroup.visible = !abdomen;
      organs.visible = abdomen;
      if (abdomen) abdominalLayers(exam,t,u,layer);
      if (change || mode === 'chin' || mode === 'shoulders') {
        if (lord) body(mode==='shoulders'?u:1,0);
        else restingArms(exam.model === 'abdomen-erect', mode==='chin'?0.88*(1-u):0);
        scapulae(lord ? (mode==='shoulders'?u:1) : 0);
      }
      const lean = lord && mode!=='cephalad' ? 0.242*(mode==='lean'?u:1) : 0;
      group.rotation.set(horizontal ? -Math.PI/2 : -lean,0,0);
      group.position.set(0,0,lord ? 0.411*Math.sin(lean) : 0);
      aids(exam,t,u,layer);
    }
    // Correction chapters: a is how far the body or the beam is from the standard pose.
    // Body: + turns the front to the patient's left. Beam: + is more caudal than the standard.
    function correct(exam,t,u,layer,a) {
      if (t.demo === 'caudal') return aids(exam,t,u,layer,0.16+a);
      const lord = exam.model === 'chest-lordotic';
      const off = Math.abs(a);
      group.rotation.y = a;
      if (bed(exam)) group.position.y = 0.2*off;
      else group.position.z = lord ? 0.411*Math.sin(group.rotation.x*-1)+0.066*off : -0.058*off;
    }
    function hide() {
      equipment.visible = organs.visible = false;
      anatGroup.visible = true;
    }
    hide();
    return {supports,layout,update,correct,hide};
  };
})(window.XrayApp);
