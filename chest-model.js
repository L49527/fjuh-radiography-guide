// Shared offline Three.js observation stage. The host owns navigation and playback.
(function () {
  function decodeBase64(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  let anatomy;
  function readAnatomy() {
    if (anatomy) return anatomy;
    const data = decodeBase64(window.XRAY_DATA.chestAnatomy1 + window.XRAY_DATA.chestAnatomy2);
    let offset = 0;
    const parts = window.XRAY_DATA.chestAnatomyList.map(([id, kind, n, k]) => {
      const vertices = new Float32Array(data, offset, n);
      offset += 4 * n;
      const triangles = new Uint32Array(data, offset, k);
      offset += 4 * k;
      return { id, kind, vertices, triangles };
    });
    if (offset !== data.byteLength) throw Error('Anatomy buffer length mismatch');
    return (anatomy = parts);
  }

  // Shared by the observation model and the PA silhouette. This is an animation
  // parameter for this mesh, not an angle to use for positioning a patient.
  const bladePose = (sign, u) => ({ x: sign * 149, y: 41, angle: -sign * u * 0.85, slide: 32 * u });

  // Same orthographic PA view with or without WebGL. Rasterize the union of the
  // projected triangles at 2x resolution, keeping the original film out of the mask.
  let projection;
  window.XrayApp.drawBladeMask = function (ink, u, width, height) {
    const w = 2 * width, h = 2 * height;
    if (!projection || projection.canvas.width !== w || projection.canvas.height !== h) {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      // Keep the mask in memory: reading it back from the GPU stalled each frame.
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const mask = ctx.createImageData(w, h);
      let data;
      try { data = readAnatomy().filter(p => p.kind === 'blade'); }
      catch { return false; }
      if (data.length !== 2) return false;
      const meshes = data.map(p => ({
        ...p, sign: Math.sign(p.vertices[0]),
        xs: new Float32Array(p.vertices.length / 3),
        ys: new Float32Array(p.vertices.length / 3),
      }));
      projection = { canvas, ctx, mask, meshes, pixels: new Uint32Array(mask.data.buffer) };
    }
    const { canvas, ctx, mask, meshes, pixels } = projection;
    pixels.fill(0);
    for (const { vertices, triangles, sign, xs, ys } of meshes) {
      const pose = bladePose(sign, u);
      const cos = Math.cos(pose.angle), sin = Math.sin(pose.angle);
      // Looking along +Y, image X comes from rotated X and image up from Z.
      for (let j = 0, i = 0; j < vertices.length; j += 3, i++) {
        const x = pose.x + (vertices[j] - pose.x) * cos - (vertices[j + 1] - pose.y) * sin;
        xs[i] = (x + 184) * w / 368;
        ys[i] = (1251 + 197 - vertices[j + 2]) * h / 394;
      }
      const intersect = (a, b, y) => xs[a] + (y - ys[a]) * (xs[b] - xs[a]) / (ys[b] - ys[a]);
      for (let i = 0; i < triangles.length; i += 3) {
        let a = triangles[i], b = triangles[i + 1], c = triangles[i + 2];
        if (ys[a] > ys[b]) [a,b] = [b,a];
        if (ys[b] > ys[c]) [b,c] = [c,b];
        if (ys[a] > ys[b]) [a,b] = [b,a];
        const end = Math.min(h, Math.ceil(ys[c] - 0.5));
        for (let row = Math.max(0, Math.ceil(ys[a] - 0.5)); row < end; row++) {
          const y = row + 0.5;
          const x1 = intersect(a, c, y);
          const x2 = y < ys[b] ? intersect(a, b, y) : intersect(b, c, y);
          const lo = Math.max(0, Math.ceil(Math.min(x1, x2) - 0.5));
          const hi = Math.min(w, Math.ceil(Math.max(x1, x2) - 0.5));
          if (hi > lo) pixels.fill(0xffffffff, row * w + lo, row * w + hi);
        }
      }
    }
    ctx.putImageData(mask, 0, 0);
    ink.drawImage(canvas, 0, 0, width, height);
    return true;
  };

  window.XrayApp.createChestModel = async function ({ THREE: T, GLTFLoader, OrbitControls }, { currentTheme, onFailure, onInteract }) {
    const el = (id) => document.getElementById(id);
    let topic = null;
    let lateral = false;
    let activeRib = 1;
    const stage = el('stage');
    const r = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.domElement.setAttribute('aria-label', '男性白模，可拖曳旋轉及縮放');
    stage.prepend(r.domElement);

    const s = new T.Scene();
    const V = T.Vector3;
    const Q = T.Quaternion;
    const group = new T.Group();
    s.add(group);

    // The mannequin and chest meshes are built on first use by a torso exam
    // (see prepare), after their data scripts have loaded. Joint exams skip them.
    let o = null;
    const surface = [];
    const rest = [];
    async function loadMannequin() {
      if (o) return;
      const gltf = await new GLTFLoader().parseAsync(decodeBase64(window.XRAY_DATA.mannequinMale), '');
      const m = gltf.scene;
      group.add(m);
      // Keep the mannequin first in the group, as when it was built at boot.
      group.children.splice(group.children.indexOf(m), 1);
      group.children.unshift(m);
      m.traverse((n) => {
        if (n.isMesh) {
          n.material = new T.MeshStandardMaterial({ color: 0xfaf7f1, roughness: 0.86 });
          surface.push(n);
        }
      });
      m.updateMatrixWorld(true);
      m.position.sub(new T.Box3().setFromObject(m, true).getCenter(new V()));
      // Solve the two arm segments around a fixed wrist target (no medical joint limits).
      m.traverse((n) => {
        if (n.isBone) rest.push([n, n.quaternion.clone()]);
      });
      o = m;
    }

    const hemi = new T.HemisphereLight(0xffffff, 0x90a6bc, 1.6);
    const key = new T.DirectionalLight(0xfffcf3, 1.75);
    key.position.set(-3, 4, -4);
    const rim = new T.DirectionalLight(0xd5edff, 0.8);
    rim.position.set(2, 1, 3);
    s.add(hemi, key, rim);

    function rotateWorld(n, q) {
      const p = n.parent.getWorldQuaternion(new Q());
      n.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));
      n.updateMatrixWorld(true);
    }

    function aim(a, d, v) {
      const n = o.getObjectByName(a);
      const u = o.getObjectByName(d).getWorldPosition(new V()).sub(n.getWorldPosition(new V())).normalize();
      rotateWorld(n, new Q().setFromUnitVectors(u, v.normalize()));
    }

    function resetBody(chin) {
      group.rotation.set(0, 0, 0);
      group.position.set(0, 0, 0);
      for (const [n, q] of rest) n.quaternion.copy(q);
      group.updateMatrixWorld(true);
      rotateWorld(o.getObjectByName('neck_01'), new Q().setFromAxisAngle(new V(1, 0, 0), -0.17 + 0.57 * chin));
    }

    function body(u, chin) {
      resetBody(chin);
      for (const [i, f] of [[1, '_l'], [-1, '_r']]) {
        const arm = o.getObjectByName('upperarm' + f);
        const fore = o.getObjectByName('lowerarm' + f);
        const hand = o.getObjectByName('hand' + f);
        aim('clavicle' + f, 'upperarm' + f, new V(i, -0.22 - 0.1 * u, -0.53 + 0.5 * u));
        const shoulder = arm.getWorldPosition(new V());
        const wrist = new V(0.151 * i, 0.23, -0.066);
        const delta = wrist.clone().sub(shoulder);
        const d = delta.length();
        const axis = delta.normalize();
        const a = fore.getWorldPosition(new V()).distanceTo(shoulder);
        const b = hand.getWorldPosition(new V()).distanceTo(fore.getWorldPosition(new V()));
        const mid = (a * a - b * b + d * d) / (2 * d);
        const off = Math.sqrt(Math.max(0, a * a - mid * mid));
        const bend = new V(i, -0.36, 0.08 + 0.65 * u).projectOnPlane(axis).normalize().multiplyScalar(off);
        const elbow = shoulder.clone().addScaledVector(axis, mid).add(bend);
        aim('upperarm' + f, 'lowerarm' + f, elbow.clone().sub(shoulder));
        arm.rotateOnAxis(fore.position.clone().normalize(), i * 1.33);
        arm.updateMatrixWorld(true);
        aim('lowerarm' + f, 'hand' + f, wrist.sub(elbow));
        fore.rotateOnAxis(hand.position.clone().normalize(), i * 0.43);
        fore.updateMatrixWorld(true);
        aim('hand' + f, 'middle_01' + f, new V(-0.42 * i, -0.94, -0.36));
        hand.rotateOnAxis(o.getObjectByName('middle_01' + f).position.clone().normalize(), -i * 0.58);
        hand.updateMatrixWorld(true);
      }
    }

    // Web observation only. The same mesh has +X toward the patient's left, +Z anterior.
    // Elevate both arms, keeping the elbows anterior and out of the upper lung field.
    function lateralBody(lift, chin) {
      resetBody(chin);
      const a = -0.67 + 1.82 * lift;
      const b = 0.42 + 1.53 * lift;
      for (const [i, f] of [[1, '_l'], [-1, '_r']]) {
        aim('clavicle' + f, 'upperarm' + f, new V(i, -0.23 + 0.56 * lift, 0.025));
        aim('upperarm' + f, 'lowerarm' + f, new V(-0.035 * i, Math.sin(a), Math.cos(a)));
        aim('lowerarm' + f, 'hand' + f, new V(-0.14 * i, Math.sin(b), Math.cos(b)));
        aim('hand' + f, 'middle_01' + f, new V(-0.28 * i, Math.sin(b), Math.cos(b)));
      }
      // Both landmarks come directly from the observation model, before torso rotation.
      const left = o.getObjectByName('upperarm_l').getWorldPosition(new V());
      const right = o.getObjectByName('upperarm_r').getWorldPosition(new V());
      shoulderLine.position.lerpVectors(left, right, 0.5);
      shoulderLine.scale.y = left.distanceTo(right);
      shoulderLine.quaternion.setFromUnitVectors(new V(0, 1, 0), left.sub(right).normalize());
    }

    const shoulderLine = new T.Mesh(
      new T.CylinderGeometry(0.005, 0.005, 1, 10),
      new T.MeshBasicMaterial({ color: 0xf5941b, depthTest: false, transparent: true })
    );
    shoulderLine.renderOrder = 18;
    group.add(shoulderLine);

    // Name the shoulders where the view from above or behind makes left and right hard to tell.
    const sideTags = [['右肩',-1],['左肩',1],['右側',-1,true],['左側',1,true]].map(([text,side,belly=false]) => {
      const c = document.createElement('canvas');
      c.width = 160; c.height = 80;
      const g = c.getContext('2d');
      g.fillStyle = '#102535';
      g.fillRect(0,0,160,80);
      g.fillStyle = '#f4fcff';
      g.font = '600 52px "PingFang TC","Microsoft JhengHei",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text,80,43);
      const tag = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));
      tag.scale.set(.1,.05,1);
      tag.position.set(side*(belly ? .15 : .19),belly ? .15 : .6,-.03);
      tag.userData.belly = belly;
      tag.userData.side = side;
      tag.renderOrder = 21;
      tag.visible = false;
      group.add(tag);
      return tag;
    });

    const panels = [];
    const detector = new T.Group();
    s.add(detector);
    function plate(w, y, z, x, Y, Z, col) {
      const m = new T.Mesh(
        new T.BoxGeometry(w, y, z),
        new T.MeshStandardMaterial({ color: col, transparent: true })
      );
      m.position.set(x, Y, Z);
      detector.add(m);
      panels.push(m);
    }
    plate(0.57, 0.56, 0.055, 0, 0.393, 0.184, 0x397682);
    plate(0.54, 0.53, 0.012, 0, 0.393, 0.151, 0x9bbfc7);
    plate(0.08, 1.7, 0.085, 0, -0.23, 0.26, 0x77939f);

    const cam = new T.OrthographicCamera(-0.53, 0.53, 0.64, -0.64, 0.01, 20);
    cam.position.set(-1.3, 1.25, -4);
    cam.lookAt(0, 0.384, 0);
    s.background = new T.Color(currentTheme() === 'dark' ? 0x0a0b0d : 0xe6f0f4);

    const anatGroup = new T.Group();
    group.add(anatGroup);
    anatGroup.rotation.x = -Math.PI / 2;
    anatGroup.scale.set(0.00114, 0.001, 0.00112);
    anatGroup.position.set(0, -1.053, -0.015);

    const parts = [];
    const ordinal = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
    const colors = { blade: 0xff722d, lung: 0x079b9d, rib: 0xeadbbd, bone: 0xdbc9a4, lat: 0xb75246, trap: 0xb43848, rh: 0x933550 };

    const blades = [];
    function loadChestParts() {
      if (parts.length) return;
      for (const { id, kind, vertices, triangles } of readAnatomy()) {
        const g = new T.BufferGeometry();
        // Centering a geometry mutates its positions. Keep the shared source intact.
        g.setAttribute('position', new T.BufferAttribute(vertices.slice(), 3));
        g.setIndex(new T.BufferAttribute(triangles, 1));
        g.computeVertexNormals();
        g.computeBoundingBox();
        const mat = new T.MeshStandardMaterial({
          color: colors[kind],
          roughness: 0.74,
          side: T.FrontSide,
          transparent: true,
          depthWrite: false,
        });
        const p = new T.Mesh(g, mat);
        p.name = id;
        p.position.copy(g.boundingBox.getCenter(new V()));
        g.translate(...p.position.clone().negate().toArray());
        p.userData = {
          kind,
          base: p.position.clone(),
          rib: kind === 'rib' ? ordinal.indexOf(id.split(' ')[0]) + 1 : 0,
        };
        anatGroup.add(p);
        parts.push(p);
      }
      blades.push(...parts
        .filter((p) => p.userData.kind === 'blade')
        .map((p) => ({ p, base: p.position.clone(), sign: Math.sign(p.position.x) })));
    }

    let mannequin = null;
    // Abdomen exams hide the chest meshes (projection-model), so they need only the mannequin.
    const abdominal = (exam) => exam.model === 'kub' || exam.model === 'abdomen-erect';
    const torsoReady = (exam) => !!o && (abdominal(exam) || parts.length > 0);
    async function loadTorso(exam) {
      mannequin ??= loadMannequin().catch((error) => {
        mannequin = null;
        throw error;
      });
      await mannequin;
      if (!abdominal(exam)) loadChestParts();
    }

    function scapulae(u) {
      for (const { p, base, sign } of blades) {
        const pose = bladePose(sign, u);
        const pivot = new V(pose.x, pose.y, 1380);
        p.rotation.z = pose.angle;
        p.position.copy(base).sub(pivot).applyQuaternion(p.quaternion).add(pivot);
        p.position.y -= pose.slide;
      }
    }

    const arrow = new T.ArrowHelper(new V(0, 0, 1), new V(0, 0.393, -0.393), 0.538, 0xf5941b, 0.065, 0.045);
    for (const m of [arrow.cone, arrow.line]) {
      m.material.depthTest = false;
      m.material.transparent = true;
      m.renderOrder = 20;
    }
    const beam = new T.Group();
    s.add(beam);
    beam.add(arrow);

    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.005, 0.005, 0.46, 12),
      new T.MeshBasicMaterial({ color: 0xf5941b, depthTest: false, transparent: true })
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, 0.393, -0.164);
    shaft.renderOrder = 19;
    beam.add(shaft);

    const field = new T.Group();
    s.add(field);
    for (let i = 0; i < 4; i++) {
      const bar = new T.Mesh(
        new T.BoxGeometry(1, 1, 1),
        new T.MeshBasicMaterial({ color: 0x00786f, transparent: true, depthTest: false })
      );
      bar.renderOrder = 16;
      field.add(bar);
    }

    function collimation(u) {
      const top = lateral ? 0.605 : 0.66;
      const bottom = lateral ? 0.326 - 0.151 * u : 0.302 - 0.155 * u;
      const edge = lateral ? 0.185 : 0.219;
      field.children.forEach((m, i) => {
        m.position.set(i < 2 ? 0 : i === 2 ? -edge : edge, i < 2 ? (i === 0 ? top : bottom) : (top + bottom) / 2, -0.169);
        m.scale.set(i < 2 ? edge * 2 + 0.006 : 0.006, i < 2 ? 0.006 : top - bottom, 0.006);
        m.material.color.set(i === 1 && u < 1 ? 0xe67330 : 0x00786f);
      });
    }

    const cord = new T.CatmullRomCurve3([
      new V(-0.1, 0.654, 0.008),
      new V(-0.14, 0.58, 0.1),
      new V(0, 0.445, 0.148),
      new V(0.14, 0.58, 0.1),
      new V(0.1, 0.654, 0.008),
    ]);
    const chain = new T.Mesh(
      new T.TubeGeometry(cord, 72, 0.006, 8, false),
      new T.MeshStandardMaterial({ color: 0xe59d27, transparent: true })
    );
    const pendant = new T.Mesh(new T.TorusGeometry(0.021, 0.006, 10, 32), chain.material);
    pendant.position.set(0, 0.421, 0.148);
    chain.add(pendant);
    group.add(chain);

    const ctrl = new OrbitControls(cam, r.domElement);
    ctrl.enablePan = false;
    ctrl.minZoom = 0.56;
    ctrl.maxZoom = 3.4;

    const views = { back: [0, 0, -4], angle: [-2, 1, -4], side: [-4, 0, 0], high: [0, 3.9, -1.6], front: [0, 0, 4] };
    const lateralViews = { ...views, filmSide: [4, 0, 0], high: [0, 4, -1.65], frontOblique: [-2.4, 0.65, 4], angleFace: [-3.5, 0.5, 2.5] };
    const projections = window.XrayApp.createProjectionModel?.({
      T, scene:s, group, anatGroup, decodeBase64, resetBody, aim, body, scapulae,
    });
    const leftHipModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'leftHip');
    const pelvisModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'pelvis');
    const hipModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'hip');
    const standing = window.XrayApp.createStandingKnee({T,scene:s,decodeBase64,renderModel});
    const knee = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel});
    const elbowModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'elbow');
    const rightWristModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'rightWrist');
    const handModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'hand');
    const wristModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'wrist');
    const footModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'foot');
    const ankleModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'ankle');
    const forearmModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'forearm');
    const humerusModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'humerus');
    const shoulderModel = window.XrayApp.createKneeModel?.({T, scene:s, decodeBase64, renderModel}, 'shoulder');
    const thoracic = window.XrayApp.createThoracicModel({T,scene:s,decodeBase64,renderModel});
    const ribs = window.XrayApp.createRibsModel({T,scene:s,decodeBase64,renderModel});
    const finger = window.XrayApp.createFingerModel({T,scene:s,decodeBase64,renderModel});
    const decubitus = window.XrayApp.createDecubitusModel({T,scene:s,decodeBase64,renderModel});
    const coccyx = window.XrayApp.createCoccyxModel({T,scene:s,decodeBase64,renderModel});
    const calcaneus = window.XrayApp.createCalcaneusModel({T,scene:s,decodeBase64,renderModel});
    const merchant = window.XrayApp.createMerchantModel({T,scene:s,decodeBase64,renderModel});
    const lumbar = window.XrayApp.createLumbarModel({T,scene:s,decodeBase64,renderModel});
    const cspineModel = window.XrayApp.createCspineModel?.({T, scene:s, decodeBase64, renderModel});
    const skullModel = window.XrayApp.createSkullModel?.({T, scene:s, decodeBase64, renderModel});
    const legModel = window.XrayApp.createLegModel?.({T, scene:s, decodeBase64, renderModel});
    let joint = null;
    let projectionExam = null;
    let current = '';
    let baseHeight = 0.595;
    let baseWidth = 0.475;
    let lastBody = '';
    let settingCamera = false;
    let insetShift = 0;
    let panelOpacity = 1;
    const cspineBackground = new T.Color(0x0a0b0d);

    function renderModel() {
      if (!topic || r.domElement.hidden || !el('detailCanvas').hidden) return;
      // A camera-relative key keeps the bone relief visible from either side.
      if (joint) {
        hemi.intensity=.74;
        key.intensity=2.42;
        key.position.set(-3,4,4).applyQuaternion(cam.quaternion);
        rim.intensity=1.65;
        rim.position.set(4,1,-3).applyQuaternion(cam.quaternion);
      } else {
        hemi.intensity=1.6;
        key.intensity=1.75;
        key.position.set(-3,4,-4);
        rim.intensity=.8;
        rim.position.set(2,1,3);
      }
      // From behind the receptor, fade it so it never hides the patient.
      const behind = detector.worldToLocal(cam.position.clone()).z > .3;
      for (const panel of panels) panel.material.opacity = behind ? Math.min(.12,panelOpacity) : panelOpacity;
      const background = s.background;
      if (joint && [cspineModel,skullModel,legModel].includes(joint)) s.background = cspineBackground;
      try { r.render(s, cam); }
      finally { s.background = background; }
      if (joint) joint.annotate(cam, stage.clientWidth, stage.clientHeight);
    }

    function size() {
      if (!topic || r.domElement.hidden || !el('detailCanvas').hidden) return;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!(w && h)) return;
      const b = Math.max(baseHeight, (baseWidth * h) / w);
      cam.top = b;
      cam.bottom = -b;
      const half = (b * w) / h;
      // On a phone, move the bones right so the corner sketch does not cover them.
      const shift = w < 480 ? half * insetShift : 0;
      cam.right = half - shift;
      cam.left = -half - shift;
      cam.updateProjectionMatrix();
      const pixelRatio = Math.min(2, devicePixelRatio);
      if (r.getPixelRatio() !== pixelRatio) r.setPixelRatio(pixelRatio);
      if (r.domElement.width !== Math.floor(w * pixelRatio) || r.domElement.height !== Math.floor(h * pixelRatio)) {
        r.setSize(w, h, false);
      }
      renderModel();
    }

    function camera(name) {
      const layout = joint ? joint.layout(topic, name) : projectionExam && projections.layout(projectionExam, topic, name);
      const angles = layout ? layout.views : lateral ? lateralViews : views;
      if (!topic || !angles[name]) return;
      insetShift = 0;
      const id = topic.id;
      const close = ['breath', 'apices', 'field', 'artifact', 'shoulder'].includes(id);
      baseHeight = close ? 0.446 : 0.576;
      baseWidth = close ? 0.428 : 0.474;
      if (id === 'apices') { baseHeight = 0.336; baseWidth = 0.34; }
      if (id === 'artifact') { baseHeight = 0.355; baseWidth = 0.417; }
      if (name === 'high') { baseHeight = 0.455; baseWidth = 0.485; }
      const center = new V(0, name === 'high' ? 0.435 : id === 'apices' ? 0.641 : id === 'artifact' ? 0.622 : close ? 0.445 : 0.403, 0);
      if (lateral) {
        const detail = ['lat_center', 'lat_field', 'lat_breath'].includes(id);
        baseHeight = detail ? 0.408 : 0.728;
        baseWidth = detail ? 0.425 : 0.515;
        center.y = detail ? 0.411 : 0.631;
        if (id === 'lat_arms' && ['side','filmSide'].includes(name)) { center.z = 0.11; baseWidth = 0.618; }
        if (name === 'angleFace') { center.y = 0.678; baseHeight = 0.311; baseWidth = 0.34; }
        if (name === 'high') { center.y = 0.49; baseHeight = 0.525; baseWidth = 0.49; }
      }
      if (layout) {
        center.copy(layout.center);
        baseHeight = layout.height;
        insetShift = layout.insetShift || 0;
        baseWidth = layout.width;
      }
      // Match the films with fingers superior. Only the camera rolls.
      cam.up.set(0,layout?.handUp ? -1 : 1,0);
      if (layout?.roll) cam.up.applyAxisAngle(new V(...angles[name]).normalize(),-layout.roll);
      ctrl.target.copy(center);
      cam.position.copy(center).add(new V(...angles[name]));
      cam.zoom = 1;
      settingCamera = true;
      ctrl.update();
      settingCamera = false;
      el('viewSelect').value = name;
      size();
    }

    // camera() renders after setting the projection and size. Rendering once
    // more from controls.update() would draw the old framing on each chapter.
    ctrl.addEventListener('change', () => { if (!settingCamera) renderModel(); });
    ctrl.addEventListener('start', () => {
      onInteract();
      el('viewSelect').value = 'free';
    });
    new ResizeObserver(size).observe(stage);

    function applyLayer(t, v, u) {
      const k = v / 100;
      const f = Math.min(1, k * 2);
      const m = 1 - Math.abs(k * 2 - 1);
      for (const mesh of surface) {
        const mat = mesh.material;
        mat.needsUpdate = mat.transparent !== (k > 0);
        mat.transparent = k > 0;
        mat.opacity = 1 - 0.8 * f;
        mat.depthWrite = k === 0;
        // The PA courses are seen from behind: the eyes and brows are separate parts and would
        // show through the back of a clear head.
        if (/^Eye(s|brows)$/.test(mesh.name)) mesh.visible = k === 0 || lateral || (!!projectionExam && t.view !== 'back');
        mesh.renderOrder = 6;
      }
      panelOpacity = t.id === 'artifact' ? 0 : 1 - 0.94 * f;
      for (const panel of panels) {
        panel.material.depthWrite = false;
        panel.renderOrder = -1;
      }
      for (const p of parts) {
        const { kind, base, rib } = p.userData;
        const mu = ['trap', 'lat', 'rh'].includes(kind);
        p.visible = k > 0 && !p.name.startsWith('Humerus') && (!mu || m > 0);
        const active = (t.trackRibs && rib === activeRib) ||
          (['lat_center','sup_center'].includes(t.id) && p.name === 'Vertebra T7') ||
          (t.id === 'lord_rotation' && p.name.startsWith('Clavicle.'));
        const bladeOpacity = t.trackRibs ? 0.17 : lateral || projectionExam?.model === 'chest-supine' ? 0.32 : 1;
        const opacity = mu ? m * 0.94 : kind === 'blade' ? f * (1 - 0.72 * m) * bladeOpacity : kind === 'lung' ? f * 0.91 : f * 0.37;
        p.material.opacity = active ? f : opacity;
        p.material.color.set(active ? 0xffa20a : colors[kind]);
        p.material.emissive.set(active ? 0x6b3700 : 0);
        p.renderOrder = active ? 8 : mu ? 5 : kind === 'blade' ? 4 : kind === 'lung' ? 1 : 2;
        if (kind === 'lung') {
          const shrink = t.trackRibs || t.demo === 'respiration' ? (1 - u) * 0.18 : 0;
          p.scale.set(1 - shrink * 0.34, 1 - shrink * 0.4, 1 - shrink);
          p.position.set(base.x * p.scale.x, base.y * p.scale.y, 1432 + (base.z - 1432) * p.scale.z);
        }
      }
    }

    // Hold the fault, then move the body back to the standard pose.
    // y: + turns the front of the body to the patient's left (lateral: right side forward).
    // x: + leans the upper body towards the receptor.
    const bodyFaults = {
      lat_rotation:['y',-.3,.3], rotation:['y',-.3,.3], tilt:['x',-.19,.19],
      // Drawn by the projection model.
      sup_rotation:['y',-.242,.242], lord_rotation:['y',-.242,.242],
      kub_rotation:['y',-.242,.242], erect_rotation:['y',-.242,.242],
      sup_angle:['beam',.3,-.16],
    };
    let turnFrame = 0, topicLayer = 0;
    function turnBody(id, u, motion) {
      const [axis,first,second] = bodyFaults[id];
      const from = u < .25 ? 0 : u < .75 ? first : second;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const turn = x => {
        const a = from * (1 - (reduce ? Number(x > 0) : x * x * (3 - 2 * x)));
        if (projectionExam) projections.correct(projectionExam, topic, u, topicLayer, a);
        else group.rotation[axis] = a;
        // Facing the receptor, step back enough that no shoulder or chin goes through it.
        if (id === 'rotation') group.position.z = -Math.abs(Math.sin(a)) * .32;
        if (id === 'tilt') group.position.z = -Math.max(0,Math.sin(a)) * .62;
        r.domElement.dataset.turn = a.toFixed(3);
      };
      if (motion !== undefined) return turn(motion);
      turn(0);
      if (!from) return;
      const start = performance.now() + 850;
      turnFrame = requestAnimationFrame(function step(now) {
        const x = Math.max(0, Math.min(1, (now - start) / 1500));
        turn(x);
        renderModel();
        if (x < 1) turnFrame = requestAnimationFrame(step);
      });
    }

    function update(exam, t, u, layer, rib, motion) {
      cancelAnimationFrame(turnFrame);
      topic = t;
      const nextJoint = t.roi ? null : calcaneus.supports(exam) ? calcaneus : merchant.supports(exam) ? merchant : standing.supports(exam) ? standing : thoracic.supports(exam) ? thoracic : ribs.supports(exam) ? ribs : finger.supports(exam) ? finger : decubitus.supports(exam) ? decubitus : coccyx.supports(exam) ? coccyx : lumbar.supports(exam) ? lumbar : cspineModel?.supports(exam) ? cspineModel : skullModel?.supports(exam) ? skullModel : legModel?.supports(exam) ? legModel : pelvisModel?.supports(exam) ? pelvisModel : leftHipModel?.supports(exam) ? leftHipModel : hipModel?.supports(exam) ? hipModel : knee?.supports(exam) ? knee : elbowModel?.supports(exam) ? elbowModel : shoulderModel?.supports(exam) ? shoulderModel : forearmModel?.supports(exam) ? forearmModel : humerusModel?.supports(exam) ? humerusModel : handModel?.supports(exam) ? handModel : wristModel?.supports(exam) ? wristModel : rightWristModel?.supports(exam) ? rightWristModel : ankleModel?.supports(exam) ? ankleModel : footModel?.supports(exam) ? footModel : null;
      if (joint !== nextJoint) joint?.hide();
      joint = nextJoint;
      group.visible = !joint;
      lateral = exam.model === 'chest-lateral';
      projectionExam = projections?.supports(exam) ? exam : null;
      activeRib = rib;
      // A torso exam draws nothing until prepare() has built the torso.
      if (t.roi || (!joint && !torsoReady(exam))) {
        r.domElement.hidden = true;
        ctrl.enabled = false;
        current = '';
        return;
      }
      ctrl.enabled = true;
      r.domElement.hidden = false;
      const topicKey = exam.id + '/' + t.id + (t.panelView || '');
      const change = current !== topicKey;
      current = topicKey;
      if (change) r.domElement.setAttribute('aria-label', (joint === standing ? (t.lat ? (t.leftSide ? '左膝' : '右膝') : '雙膝')+'站立示意模型' : joint === calcaneus ? '右側跟骨與足部骨骼模型' : joint === merchant ? '仰臥屈膝骨骼模型' : joint === thoracic ? '胸椎與肋骨模型' : joint === ribs ? '胸廓斜位模型' : joint === finger ? '左手手指模型' : joint === decubitus ? '腹部左側臥模型' : joint === coccyx ? '臥位薦尾骨與骨盆模型' : joint === lumbar ? '臥位腰椎與骨盆模型' : joint === cspineModel && joint ? 'C1–T1 頸椎骨骼模型' : joint === skullModel && joint ? '頭骨模型' : joint === legModel && joint ? (exam.model === 'left-femur' ? '左股骨骨骼模型' : '右小腿骨骼模型') : joint === pelvisModel && joint ? '骨盆骨骼模型' : joint === leftHipModel && joint ? '左髖骨骼模型' : joint === hipModel && joint ? '右髖骨骼模型' : joint === footModel && joint ? '右足骨骼模型' : joint === ankleModel && joint ? '右踝四骨模型' : joint === rightWristModel && joint ? '右腕骨骼模型' : joint === handModel && joint ? '左手二十七骨模型' : joint === wristModel && joint ? '左腕骨骼模型' : joint === shoulderModel && joint ? '右肩三骨模型' : joint === forearmModel && joint ? '右前臂骨骼模型' : joint === humerusModel && joint ? '右肱骨骨骼模型' : joint === elbowModel && joint ? '左肘伸肘骨骼模型' : joint ? '右膝伸膝骨骼模型' : '人體觀察模型') + '，可拖曳旋轉及縮放');
      if (joint) {
        if (change) {
          projections?.hide();
          lastBody = '';
          detector.visible = beam.visible = field.visible = false;
        }
        joint.update(t,u,layer,motion);
        if (change) camera(t.view);
        else renderModel();
        return;
      }
      if (projectionExam) {
        lastBody = '';
        detector.visible = beam.visible = field.visible = shoulderLine.visible = chain.visible = false;

        applyLayer(t, layer, u);
        projections.update(exam, t, u, layer, change);
        topicLayer = layer;
        if (bodyFaults[t.id]) turnBody(t.id, u, motion);
        for (const tag of sideTags) {
          const belly = exam.model === 'kub' || exam.model === 'abdomen-erect';
          {
          tag.visible = (t.demo === 'rotation' || t.view === 'back') && tag.userData.belly === belly;
          // Beside the colon and the collimation frame, not over them.
          if (tag.userData.belly) tag.position.x = tag.userData.side * (t.demo === 'rotation' ? .15 : .27);
        }
        }
        if (change) camera(t.view);
        else renderModel();
        return;
      }
      if (change) projections?.hide();
      detector.visible = true;
      if (change) {
        detector.rotation.y = beam.rotation.y = field.rotation.y = lateral ? Math.PI / 2 : 0;
        // The front surface of the receptor is at local Z=0.145. Place it just
        // beyond the raised left shoulder and terminate the ray on that face.
        const face = 0.313;
        detector.position.x = lateral ? face - 0.145 : 0;
        detector.scale.x = lateral ? 0.81 : 1;
        beam.scale.z = lateral ? (face + 0.393) / 0.538 : 1;
        beam.position.x = lateral ? face - 0.145 * beam.scale.z : 0;
      }
      const sh = t.id === 'shoulder' || t.id === 'lat_arms' ? u : 1;
      const chin = t.id === 'apices' || t.id === 'lat_chin' ? 1 - u : 0;
      const pose = [exam.model, sh, chin].join(',');
      if (lastBody !== pose) {
        if (lateral) lateralBody(sh, chin);
        else body(sh, chin);
        lastBody = pose;
      }
      scapulae(lateral ? 0 : sh);
      const tilt = t.id === 'lat_lean' ? 0.22 * (1 - u) : 0;
      group.rotation.set(tilt, 0, 0);
      // Allow for the wider arm silhouette during elevation and forward lean.
      group.position.x = t.id === 'lat_arms' ? -0.040 * Math.sin(Math.PI * u) :
        t.id === 'lat_lean' ? -0.014 * (1 - u) : 0;
      group.position.z = lateral ? -Math.sin(tilt) * 0.02 : t.id === 'apices' ? -chin * 0.017 : 0;
      if (bodyFaults[t.id]) turnBody(t.id, u, motion);
      beam.position.y = lateral ? -0.005 - (t.id === 'lat_center' ? 0.12 * (1 - u) : 0) : 0;
      beam.visible = ['id', 'tilt', 'lat_side', 'lat_center'].includes(t.id);
      shoulderLine.visible = t.id === 'lat_rotation';
      for (const tag of sideTags) {
        const behind = !lateral && t.view === 'back';
        tag.visible = !tag.userData.belly && (behind || t.id === 'rotation');
        // Keep the names inside the collimation frame and a phone-sized view.
        if (!tag.userData.belly) tag.position.x = tag.userData.side * (t.id === 'artifact' ? .21 : behind ? .16 : .19);
      }
      field.visible = t.id === 'field' || t.id === 'lat_field';
      if (field.visible) collimation(u);
      chain.visible = t.id === 'artifact';
      chain.material.opacity = 1 - u;
      // The necklace hangs in front of the chest: draw it through a clear body.
      chain.material.depthTest = layer === 0;
      chain.renderOrder = pendant.renderOrder = 19;
      applyLayer(t, layer, u);
      if (change) camera(t.view);
      else renderModel();
    }

    function hide() {
      cancelAnimationFrame(turnFrame);
      current = '';
      topic = null;
      projectionExam = null;
      joint?.hide();
      joint = null;
      projections?.hide();
      ctrl.enabled = false;
      r.domElement.hidden = true;
    }
    hide();
    r.domElement.addEventListener('webglcontextlost', () => onFailure('瀏覽器暫停了 3D 繪製。'));
    return {
      update, camera, hide,
      // Build the torso for exams that use it. The caller loads its data first.
      async prepare(exam) {
        const torsoExam = exam.model === 'chest-pa' || exam.model === 'chest-lateral' || !!projections?.supports(exam);
        if (torsoExam) await loadTorso(exam);
      },
      zoomBy(factor) {
        if (!joint) return;
        cam.zoom = Math.max(ctrl.minZoom, Math.min(ctrl.maxZoom,cam.zoom*factor));
        cam.updateProjectionMatrix();
        renderModel();
      },
      supports: exam => calcaneus.supports(exam) || merchant.supports(exam) || coccyx.supports(exam) || standing.supports(exam) || thoracic.supports(exam) || ribs.supports(exam) || finger.supports(exam) || decubitus.supports(exam) || lumbar.supports(exam) || !!cspineModel?.supports(exam) || !!skullModel?.supports(exam) || !!legModel?.supports(exam) || exam.model === 'chest-pa' || exam.model === 'chest-lateral' || !!projections?.supports(exam) || !!knee?.supports(exam) || !!elbowModel?.supports(exam) || !!rightWristModel?.supports(exam) || !!handModel?.supports(exam) || !!wristModel?.supports(exam) || !!shoulderModel?.supports(exam) || !!forearmModel?.supports(exam) || !!humerusModel?.supports(exam) || !!ankleModel?.supports(exam) || !!footModel?.supports(exam) || !!pelvisModel?.supports(exam) || !!hipModel?.supports(exam) || !!leftHipModel?.supports(exam),
      setTheme(hex) { s.background.set(hex); renderModel(); },
    };
  };
})();
