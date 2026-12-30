import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPhoenix3D } from './createPhoenix3D.js';
import { createDeviceScreenTexture } from './createCardTextures.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Continuous Center-Axis 3D Phoenix Stage for PHONIXE MEDIA.
 * Runs from 00 Hero (0%) straight down to right before <footer> (100%).
 * Keeps ONE WebGLRenderer, smooth Porcelain <-> Espresso crossfades,
 * centered sculpted 3D metallic-gold Phoenix, and 5 double-sided campaign devices.
 */
export function createPhonixeCinemaStage({
  canvas,
  channels,
  onSelectChannel,
  onHoverChannel,
  onDarknessChange,
}) {
  const disposables = [];
  const trackGeo = (g) => { disposables.push(() => g.dispose()); return g; };
  const trackMat = (m) => { disposables.push(() => m.dispose()); return m; };

  THREE.ColorManagement.enabled = true;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  const maxDpr = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 1024 ? 1.5 : 1.75);
  renderer.setPixelRatio(maxDpr());
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive centered 3D golden Phoenix soaring from the Hero through every section down to the footer.'
  );

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene();

  const initRect = canvas.parentElement.getBoundingClientRect();
  let viewW = Math.max(initRect.width, 320);
  let viewH = Math.max(initRect.height, 320);

  const camera = new THREE.PerspectiveCamera(40, viewW / viewH, 0.5, 90);
  camera.position.set(0, 0.85, 11.2);
  camera.lookAt(0, 0.1, 0);

  // Studio softbox reflections for molten gold & titanium
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.88;
  envScene.dispose();
  pmrem.dispose();
  disposables.push(() => envTarget.dispose());

  const hemiLight = new THREE.HemisphereLight(0xfff5db, 0x16335b, 0.56);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffecc2, 1.95);
  keyLight.position.set(6.5, 9.5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 30;
  const sb = 8.5;
  keyLight.shadow.camera.left = -sb;
  keyLight.shadow.camera.right = sb;
  keyLight.shadow.camera.top = sb;
  keyLight.shadow.camera.bottom = -sb;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x7ca7e6, 0.85);
  fillLight.position.set(-8.0, 4.0, 5.0);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf6cf68, 2.75);
  rimLight.position.set(0, 6.0, -7.5);
  scene.add(rimLight);

  const floorGeo = trackGeo(new THREE.PlaneGeometry(44, 44));
  const floorMat = trackMat(new THREE.ShadowMaterial({ color: 0x020812, opacity: 0.24 }));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.35;
  floor.receiveShadow = true;
  scene.add(floor);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Dead-center solid 3D-extruded EXACT PHONIXE logo bird!
  const phoenix = createPhoenix3D(maxAniso);
  phoenix.group.position.set(0, -0.15, 0);
  worldGroup.add(phoenix.group);
  disposables.push(() => phoenix.dispose());

  // Calibrated Brass Astrolabe Rings cradled beneath the Phoenix
  const ringGoldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc89d3b,
      metalness: 0.94,
      roughness: 0.22,
    })
  );
  const outerHaloGeo = trackGeo(new THREE.TorusGeometry(3.25, 0.016, 8, 72));
  const outerHalo = new THREE.Mesh(outerHaloGeo, ringGoldMat);
  outerHalo.rotation.x = Math.PI / 2 - 0.28;
  worldGroup.add(outerHalo);

  const innerHaloGeo = trackGeo(new THREE.TorusGeometry(2.55, 0.01, 8, 64));
  const innerHalo = new THREE.Mesh(innerHaloGeo, ringGoldMat);
  innerHalo.rotation.x = Math.PI / 2 + 0.22;
  worldGroup.add(innerHalo);

  // Floating champagne specular motes (InstancedMesh, 1 draw call, lean 64-particle budget)
  const MOTE_COUNT = 64;
  const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.032, 0));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf5d47a,
      transparent: true,
      opacity: 0.68,
    })
  );
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
  const moteMeta = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i / MOTE_COUNT) * Math.PI * 2 + (i % 7) * 0.4;
    const r = 2.8 + ((i * 13) % 10) * 0.58;
    const y = -2.2 + ((i * 7) % 12) * 0.48;
    moteMeta.push({ a, r, y, speed: 0.065 + (i % 5) * 0.022, s: 0.28 + (i % 3) * 0.14 });
    dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    dummy.scale.setScalar(0.6);
    dummy.updateMatrix();
    motes.setMatrixAt(i, dummy.matrix);
  }
  motes.instanceMatrix.needsUpdate = true;
  worldGroup.add(motes);

  // Subtle 3D Winter Snowfall (1 single Points draw call, soft feathered radial sprite, vertex colors)
  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 64;
  snowCanvas.height = 64;
  const sCtx = snowCanvas.getContext('2d');
  const sg = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, 'rgba(255, 255, 255, 1)');
  sg.addColorStop(0.32, 'rgba(244, 248, 255, 0.72)');
  sg.addColorStop(0.7, 'rgba(235, 243, 255, 0.16)');
  sg.addColorStop(1, 'rgba(235, 243, 255, 0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 64, 64);
  const snowTex = new THREE.CanvasTexture(snowCanvas);
  snowTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(() => snowTex.dispose());

  const SNOW_COUNT = 220;
  const snowPositions = new Float32Array(SNOW_COUNT * 3);
  const snowColors = new Float32Array(SNOW_COUNT * 3);
  const snowMeta = [];
  const ivoryFlake = new THREE.Color(0xf4f7fc);
  const goldFlake = new THREE.Color(0xf6d982);
  const coolFlake = new THREE.Color(0xcfe0f8);

  for (let i = 0; i < SNOW_COUNT; i++) {
    // Deterministic pseudo-random spread for smooth, even curtain across all chapters
    const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const h3 = Math.sin(i * 419.2 + 371.9) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);

    const x = (r1 - 0.5) * 28;
    const y = -7 + r2 * 16;
    const z = -9 + r3 * 14.5;
    snowPositions[i * 3] = x;
    snowPositions[i * 3 + 1] = y;
    snowPositions[i * 3 + 2] = z;

    const col = i % 5 === 0 ? goldFlake : i % 3 === 0 ? coolFlake : ivoryFlake;
    snowColors[i * 3] = col.r;
    snowColors[i * 3 + 1] = col.g;
    snowColors[i * 3 + 2] = col.b;

    snowMeta.push({
      baseX: x,
      speed: 0.34 + (i % 7) * 0.11,
      driftAmp: 0.28 + (i % 5) * 0.16,
      driftFreq: 0.35 + (i % 6) * 0.08,
      phase: r3 * Math.PI * 2,
    });
  }

  const snowGeo = trackGeo(new THREE.BufferGeometry());
  const snowPosAttr = new THREE.BufferAttribute(snowPositions, 3);
  snowPosAttr.setUsage(THREE.DynamicDrawUsage);
  snowGeo.setAttribute('position', snowPosAttr);
  snowGeo.setAttribute('color', new THREE.BufferAttribute(snowColors, 3));

  const snowMat = trackMat(
    new THREE.PointsMaterial({
      map: snowTex,
      size: 0.17,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  scene.add(snowPoints);

  // Engraved obsidian backplate texture (never plain grey backs!)
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 480;
  backCanvas.height = 680;
  const bCtx = backCanvas.getContext('2d');
  bCtx.fillStyle = '#0B1D36';
  bCtx.fillRect(0, 0, 480, 680);
  bCtx.strokeStyle = 'rgba(242, 202, 102, 0.48)';
  bCtx.lineWidth = 4;
  bCtx.strokeRect(18, 18, 444, 644);
  bCtx.fillStyle = '#F2CA66';
  bCtx.font = '600 40px "Cormorant Garamond", Georgia, serif';
  bCtx.textAlign = 'center';
  bCtx.fillText('PHONIXE', 240, 336);
  bCtx.fillStyle = '#98A9C2';
  bCtx.font = '500 13px "IBM Plex Mono", ui-monospace, monospace';
  bCtx.fillText('M E D I A', 240, 366);
  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = Math.min(8, maxAniso);
  const backPlateMat = trackMat(
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.42, metalness: 0.35 })
  );
  disposables.push(() => backTex.dispose());

  const titaniumMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x162d4d, metalness: 0.86, roughness: 0.24, clearcoat: 0.5 })
  );
  const silverRimMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xd9be75, metalness: 0.90, roughness: 0.22 })
  );

  // Symmetrical 2-left / 2-right + low rear offset so Phoenix torso silhouette is 100% pure!
  const heroSymPoses = [
    { pos: new THREE.Vector3(-3.35, -0.45, 0.9), rot: new THREE.Euler(-0.06, 0.48, 0.03) },
    { pos: new THREE.Vector3(3.35, -0.45, 0.9), rot: new THREE.Euler(-0.06, -0.48, -0.03) },
    { pos: new THREE.Vector3(-4.75, 0.55, -0.95), rot: new THREE.Euler(0.03, 0.62, 0.01) },
    { pos: new THREE.Vector3(4.75, 0.55, -0.95), rot: new THREE.Euler(0.03, -0.62, -0.01) },
    { pos: new THREE.Vector3(-3.95, -1.32, -2.05), rot: new THREE.Euler(-0.06, 0.36, 0.0) },
  ];

  // Wide corridor parting poses — pushed high & wide so bottom-left copy stays 100% unobstructed!
  const corridorPoses = [
    { pos: new THREE.Vector3(-4.85, 0.95, 1.05), rot: new THREE.Euler(-0.02, 0.65, 0.02) },
    { pos: new THREE.Vector3(4.85, 0.95, 1.05), rot: new THREE.Euler(-0.02, -0.65, -0.02) },
    { pos: new THREE.Vector3(-5.3, 1.8, -1.35), rot: new THREE.Euler(0.04, 0.52, 0.0) },
    { pos: new THREE.Vector3(5.3, 1.8, -1.35), rot: new THREE.Euler(0.04, -0.52, 0.0) },
    { pos: new THREE.Vector3(-4.4, -0.85, -2.5), rot: new THREE.Euler(0.08, 0.44, 0.0) },
  ];

  const deviceEntries = [];
  const hitTargets = [];
  const screenSlots = [];

  channels.forEach((channel, idx) => {
    const isWide = channel.id === 'youtube';
    const dw = isWide ? 2.0 : 1.32;
    const dh = isWide ? 1.18 : 1.84;
    const dd = 0.095;

    const group = new THREE.Group();
    group.userData = { channelId: channel.id };

    const bodyGeo = trackGeo(new RoundedBoxGeometry(dw, dh, dd, 2, 0.068));
    const body = new THREE.Mesh(bodyGeo, idx % 2 === 0 ? titaniumMat : silverRimMat);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData = { channelId: channel.id };
    group.add(body);
    hitTargets.push(body);

    const screenTex = createDeviceScreenTexture(channel, maxAniso);
    const faceGeo = trackGeo(new THREE.PlaneGeometry(dw - 0.08, dh - 0.08));
    const faceMat = trackMat(
      new THREE.MeshStandardMaterial({ map: screenTex, roughness: 0.84, metalness: 0.0 })
    );
    screenSlots.push({ channel, faceMat });

    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = dd / 2 + 0.004;
    face.userData = { channelId: channel.id };
    group.add(face);
    hitTargets.push(face);

    const backFace = new THREE.Mesh(faceGeo, backPlateMat);
    backFace.position.z = -(dd / 2 + 0.004);
    backFace.rotation.y = Math.PI;
    backFace.userData = { channelId: channel.id };
    group.add(backFace);
    hitTargets.push(backFace);

    group.position.copy(heroSymPoses[idx].pos);
    group.rotation.copy(heroSymPoses[idx].rot);
    worldGroup.add(group);

    deviceEntries.push({
      id: channel.id,
      idx,
      group,
      hero: heroSymPoses[idx],
      corridor: corridorPoses[idx],
      curPos: heroSymPoses[idx].pos.clone(),
      curRot: new THREE.Vector3(heroSymPoses[idx].rot.x, heroSymPoses[idx].rot.y, heroSymPoses[idx].rot.z),
      hoverAmt: 0,
    });
  });

  let disposed = false;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    const fontsReady =
      document.fonts.check?.('600 28px "Cormorant Garamond"') &&
      document.fonts.check?.('500 17px "IBM Plex Mono"');
    if (!fontsReady) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        screenSlots.forEach(({ channel, faceMat }) => {
          const old = faceMat.map;
          faceMat.map = createDeviceScreenTexture(channel, maxAniso);
          faceMat.needsUpdate = true;
          old?.dispose();
        });
      });
    }
  }

  const onContextLost = (e) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
  };
  const onContextRestored = () => {
    if (!document.hidden && !disposed) renderer.setAnimationLoop(animate);
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  let targetScroll = 0;
  let scrollT = 0;
  let activeChannelId = null;
  let hoveredChannelId = null;
  let orbitMode = false;
  let orbitTheta = 0;
  let orbitPhi = 1.32;
  let dragging = false;
  let dragStart = { x: 0, y: 0 };
  let movedDrag = false;
  let lastReportedDark = -1;

  const pointer = new THREE.Vector2(99, 99);
  const pointerSmooth = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  let inside = false;

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let noMotion = mq.matches;
  const onMqChange = (e) => { noMotion = e.matches; };
  mq.addEventListener('change', onMqChange);

  const setNdc = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    pointer.x = ((cx - r.left) / r.width) * 2 - 1;
    pointer.y = -((cy - r.top) / r.height) * 2 + 1;
    inside = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  };

  const onPointerMove = (e) => {
    setNdc(e.clientX, e.clientY);
    if (orbitMode && dragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 4) movedDrag = true;
      orbitTheta -= dx * 0.007;
      orbitPhi = clamp(orbitPhi - dy * 0.005, 0.55, 1.52);
      dragStart = { x: e.clientX, y: e.clientY };
    }
  };
  const onPointerDown = (e) => {
    if (!orbitMode) return;
    dragging = true;
    movedDrag = false;
    dragStart = { x: e.clientX, y: e.clientY };
    canvas.style.cursor = 'grabbing';
  };
  const onPointerUp = () => {
    dragging = false;
    canvas.style.cursor = orbitMode ? 'grab' : hoveredChannelId ? 'pointer' : 'auto';
  };
  const onClick = (e) => {
    if (movedDrag) { movedDrag = false; return; }
    setNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitTargets, true);
    if (hits.length > 0) {
      const cid = hits[0].object.userData.channelId;
      activeChannelId = activeChannelId === cid ? null : cid;
      onSelectChannel?.(activeChannelId);
    }
  };
  const onTouchStart = (e) => {
    if (!orbitMode || !e.touches.length) return;
    dragging = true;
    dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchMove = (e) => {
    if (!orbitMode || !dragging || !e.touches.length) return;
    e.preventDefault();
    const dx = e.touches[0].clientX - dragStart.x;
    const dy = e.touches[0].clientY - dragStart.y;
    orbitTheta -= dx * 0.007;
    orbitPhi = clamp(orbitPhi - dy * 0.005, 0.55, 1.52);
    dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = () => { dragging = false; };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);

  const resize = (w, h) => {
    viewW = Math.max(w, 1);
    viewH = Math.max(h, 1);
    renderer.setPixelRatio(maxDpr());
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
  };
  resize(viewW, viewH);
  const ro = new ResizeObserver((entries) => {
    const { width, height } = entries[0].contentRect;
    resize(width, height);
  });
  ro.observe(canvas.parentElement);

  const moteLightCol = new THREE.Color(0xf5d47a);
  const moteDarkCol = new THREE.Color(0xffe7a3);
  const lookTarget = new THREE.Vector3(0, 0.0, 0);

  const timer = new THREE.Timer();
  timer.connect(document);
  let elapsed = 0;

  function animate(timestamp) {
    timer.update(timestamp);
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!noMotion) elapsed += dt;

    scrollT = lerp(scrollT, targetScroll, noMotion ? 1 : 1 - Math.exp(-6.5 * dt));

    // Exact 8-scene mood arcs matching the locked virtual deck:
    // 00 Hero (0.00-0.125): Porcelain
    // 01 Direct (0.125-0.25): Espresso
    // 02 Studio (0.25-0.375): Porcelain
    // 03 Craft (0.375-0.50): Porcelain
    // 04 Metrics (0.50-0.625): Espresso
    // 05 Proof (0.625-0.75): Porcelain
    // 06 Plans (0.75-0.875): Porcelain
    // 07 Launch / Footer (0.875-1.00): Espresso finale!
    const darkDive = smoothstep(0.08, 0.13, scrollT) * (1 - smoothstep(0.19, 0.25, scrollT));
    const darkMetrics = smoothstep(0.46, 0.52, scrollT) * (1 - smoothstep(0.61, 0.67, scrollT));
    const darkLaunch = smoothstep(0.84, 0.90, scrollT);
    const darkAmt = Math.max(darkDive, darkMetrics, darkLaunch);

    if (Math.abs(darkAmt - lastReportedDark) > 0.01) {
      lastReportedDark = darkAmt;
      onDarknessChange?.(darkAmt);
    }

    // Always maintain opulent royal-sapphire studio lighting — gentle subtle breath across chapters
    hemiLight.intensity = lerp(0.62, 0.48, darkAmt);
    keyLight.intensity = lerp(2.05, 1.85, darkAmt);
    fillLight.intensity = lerp(0.92, 0.68, darkAmt);
    rimLight.intensity = lerp(2.45, 3.15, darkAmt);
    scene.environmentIntensity = lerp(0.96, 1.02, darkAmt);
    floorMat.opacity = lerp(0.24, 0.06, darkAmt);
    moteMat.color.lerpColors(moteLightCol, moteDarkCol, darkAmt);
    moteMat.opacity = lerp(0.62, 0.78, darkAmt);

    pointerSmooth.x = lerp(pointerSmooth.x, inside ? clamp(pointer.x, -1, 1) : 0, 0.06);
    pointerSmooth.y = lerp(pointerSmooth.y, inside ? clamp(pointer.y, -1, 1) : 0, 0.06);

    // Raycast only during open hero/dive showcase
    let nextHover = null;
    if (inside && !dragging && scrollT < 0.34) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, true);
      if (hits.length > 0) nextHover = hits[0].object.userData.channelId || null;
    }
    if (nextHover !== hoveredChannelId) {
      hoveredChannelId = nextHover;
      onHoverChannel?.(hoveredChannelId);
      if (!dragging) {
        canvas.style.cursor = hoveredChannelId ? 'pointer' : orbitMode ? 'grab' : 'auto';
      }
    }

    const isDesktop = viewW >= 1024;

    // Continuous stage weights aligned cleanly BEFORE each scene's plateau (02 Studio = 0.2857)
    const wDive = smoothstep(0.08, 0.15, scrollT) * (1 - smoothstep(0.19, 0.25, scrollT));
    const wPanels = smoothstep(0.19, 0.26, scrollT) * (1 - smoothstep(0.85, 0.91, scrollT));
    const wFinale = smoothstep(0.86, 0.93, scrollT);

    const bob = noMotion ? 0 : Math.sin(elapsed * 1.45) * 0.055;
    let phxY = lerp(isDesktop ? -0.18 : -0.45, 0.38, wDive);
    // Exact open sky band between Navbar (y≈3.7) and section headline (y≈2.2) — generous gallery headroom!
    phxY = lerp(phxY, isDesktop ? 3.22 : 2.82, wPanels);
    phxY = lerp(phxY, isDesktop ? 0.18 : 0.22, wFinale);
    phxY += bob;

    const baseScale = isDesktop ? 0.92 : 0.58;
    const phxScale = baseScale * lerp(1.0, 0.255, wPanels * (1 - wFinale));

    phoenix.group.position.x = lerp(phoenix.group.position.x, isDesktop ? lerp(0, 2.55, wFinale) : 0, 0.07);
    phoenix.group.position.y = lerp(phoenix.group.position.y, phxY, 0.08);
    // Full 360-degree turn across transitions while presenting the iconic silhouette frontward in sky-crest scenes
    const spinY = scrollT * Math.PI * 2 + Math.sin(elapsed * 0.4) * 0.14 + pointerSmooth.x * 0.18;
    const crestY = Math.sin(elapsed * 0.55) * 0.22 + pointerSmooth.x * 0.12;
    const targetRotY = noMotion ? 0 : lerp(spinY, crestY, wPanels * (1 - wFinale));
    phoenix.group.rotation.y = lerp(phoenix.group.rotation.y, targetRotY, 0.06);
    phoenix.group.rotation.x = lerp(
      phoenix.group.rotation.x,
      wDive * -0.1 + Math.sin(scrollT * Math.PI * 3) * 0.05 - pointerSmooth.y * 0.07,
      0.06
    );
    phoenix.group.scale.setScalar(lerp(phoenix.group.scale.x, phxScale, 0.08));
    phoenix.update(elapsed, scrollT, noMotion);

    // Skip shadow casting on hidden/elevated panel chapters to save GPU fill-rate
    const showShadows = wPanels < 0.85;
    phoenix.setShadowEnabled(showShadows);
    floor.visible = showShadows;

    // Calibrated Brass Astrolabe rings hide cleanly during compact sky-crest scenes
    const haloScale = lerp(0.88, 0.001, wPanels * (1 - wFinale));
    outerHalo.visible = haloScale > 0.05;
    innerHalo.visible = haloScale > 0.05;
    if (outerHalo.visible) {
      if (!noMotion) {
        outerHalo.rotation.z = elapsed * 0.12 + scrollT * Math.PI * 2.5;
        innerHalo.rotation.z = -elapsed * 0.18 - scrollT * Math.PI * 1.8;
      }
      outerHalo.position.x = phoenix.group.position.x;
      outerHalo.position.y = phoenix.group.position.y - 1.32 * (phxScale / baseScale);
      outerHalo.scale.setScalar(haloScale);
      innerHalo.position.x = phoenix.group.position.x;
      innerHalo.position.y = phoenix.group.position.y - 1.12 * (phxScale / baseScale);
      innerHalo.scale.setScalar(lerp(0.84, 0.001, wPanels * (1 - wFinale)));
    }

    // Camera choreography
    if (orbitMode) {
      const rad = 10.6;
      camera.position.x = lerp(camera.position.x, rad * Math.sin(orbitPhi) * Math.sin(orbitTheta), 0.09);
      camera.position.y = lerp(camera.position.y, rad * Math.cos(orbitPhi) + 0.35, 0.09);
      camera.position.z = lerp(camera.position.z, rad * Math.sin(orbitPhi) * Math.cos(orbitTheta), 0.09);
      lookTarget.set(phoenix.group.position.x * 0.5, phoenix.group.position.y * 0.3, 0);
      camera.lookAt(lookTarget);
    } else {
      const camZ = lerp(isDesktop ? 10.6 : 12.2, 9.6, wDive) + wPanels * 1.2 - wFinale * 0.6;
      const camY = lerp(0.9, 0.32, wDive) + wPanels * 0.3 - pointerSmooth.y * 0.24;
      const camX = pointerSmooth.x * 0.42 + Math.sin(scrollT * Math.PI * 2) * 0.32;
      camera.position.x = lerp(camera.position.x, camX, 0.06);
      camera.position.y = lerp(camera.position.y, camY, 0.06);
      camera.position.z = lerp(camera.position.z, camZ, 0.06);
      lookTarget.set(0, lerp(0.0, 0.22, wPanels * 0.35), 0);
      camera.lookAt(lookTarget);
    }

    // 5 double-sided campaign devices dance around the centered Phoenix
    deviceEntries.forEach((entry) => {
      const isSelected = activeChannelId === entry.id;
      const isHovered = hoveredChannelId === entry.id;
      entry.hoverAmt = lerp(entry.hoverAmt, isSelected ? 1 : isHovered ? 0.5 : 0, 0.12);

      let tx = isDesktop ? entry.hero.pos.x : entry.hero.pos.x * 0.58;
      let ty = isDesktop ? entry.hero.pos.y : entry.hero.pos.y * 0.72;
      let tz = entry.hero.pos.z;
      let rx = entry.hero.rot.x;
      let ry = entry.hero.rot.y;
      let rz = entry.hero.rot.z;

      tx = lerp(tx, entry.corridor.pos.x, wDive);
      ty = lerp(ty, entry.corridor.pos.y, wDive);
      tz = lerp(tz, entry.corridor.pos.z, wDive);
      rx = lerp(rx, entry.corridor.rot.x, wDive);
      ry = lerp(ry, entry.corridor.rot.y, wDive);
      rz = lerp(rz, entry.corridor.rot.z, wDive);

      const orbitA = (entry.idx / channels.length) * Math.PI * 2 + scrollT * Math.PI * 3.0 + elapsed * 0.16;
      const ringR = isDesktop ? 5.8 : 3.2;
      const ringX = Math.cos(orbitA) * ringR + phoenix.group.position.x * 0.35;
      const ringZ = Math.sin(orbitA) * 3.6 - 1.5;
      const ringY = phoenix.group.position.y + Math.sin(orbitA * 2) * 0.55;

      const wPeripheral = Math.max(wPanels, wFinale);
      tx = lerp(tx, ringX, wPeripheral);
      ty = lerp(ty, ringY, wPeripheral);
      tz = lerp(tz, ringZ, wPeripheral);
      rx = lerp(rx, -0.06, wPeripheral);
      ry = lerp(ry, -orbitA + Math.PI / 2, wPeripheral);
      rz = lerp(rz, 0, wPeripheral);

      const dBob = noMotion ? 0 : Math.sin(elapsed * 1.1 + entry.idx * 1.35) * 0.08;
      ty += dBob + entry.hoverAmt * 0.35;
      tz += entry.hoverAmt * 0.65;

      const baseS = isDesktop ? 0.92 : 0.58;
      // Cleanly retract floating devices during content panels AND finale so Phoenix stands iconic alone!
      const hideAmt = Math.max(wPanels, wFinale);
      const targetS = Math.max(0.001, baseS * lerp(1.0, 0.001, hideAmt) * (isSelected ? 1.14 : isHovered ? 1.06 : 1.0));

      entry.curPos.x = lerp(entry.curPos.x, tx, 0.085);
      entry.curPos.y = lerp(entry.curPos.y, ty, 0.085);
      entry.curPos.z = lerp(entry.curPos.z, tz, 0.085);
      entry.curRot.x = lerp(entry.curRot.x, rx, 0.085);
      entry.curRot.y = lerp(entry.curRot.y, isSelected ? 0 : ry, 0.085);
      entry.curRot.z = lerp(entry.curRot.z, rz, 0.085);

      const nextScale = lerp(entry.group.scale.x, targetS, 0.09);
      entry.group.position.copy(entry.curPos);
      entry.group.rotation.set(entry.curRot.x, entry.curRot.y, entry.curRot.z);
      entry.group.scale.setScalar(nextScale);
      entry.group.visible = nextScale > 0.14;
    });

    if (!noMotion) {
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = moteMeta[i];
        const a = m.a + elapsed * m.speed + scrollT * 1.8;
        dummy.position.set(
          Math.cos(a) * m.r,
          m.y + Math.sin(elapsed * 0.8 + i) * 0.16,
          Math.sin(a) * m.r
        );
        dummy.rotation.set(elapsed * 0.5, elapsed * 0.6 + i, 0);
        dummy.scale.setScalar(m.s);
        dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      const arr = snowPosAttr.array;
      const windX = pointerSmooth.x * 0.45;
      for (let i = 0; i < SNOW_COUNT; i++) {
        const s = snowMeta[i];
        const i3 = i * 3;
        let ny = arr[i3 + 1] - s.speed * dt;
        if (ny < -7.2) ny = 8.8;
        arr[i3 + 1] = ny;
        arr[i3] = s.baseX + Math.sin(elapsed * s.driftFreq + s.phase) * s.driftAmp + windX * ((i % 4) + 1) * 0.18;
      }
      snowPosAttr.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);

  const onVis = () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else renderer.setAnimationLoop(animate);
  };
  document.addEventListener('visibilitychange', onVis);

  return {
    setScrollProgress(p) {
      targetScroll = clamp(p, 0, 1);
    },
    setActiveChannel(cid) {
      activeChannelId = cid || null;
    },
    setOrbitMode(enabled) {
      orbitMode = Boolean(enabled);
      canvas.style.cursor = orbitMode ? 'grab' : 'auto';
    },
    resetView() {
      orbitTheta = 0;
      orbitPhi = 1.32;
      activeChannelId = null;
      onSelectChannel?.(null);
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      mq.removeEventListener('change', onMqChange);
      ro.disconnect();
      screenSlots.forEach(({ faceMat }) => faceMat.map?.dispose());
      disposables.forEach((fn) => fn());
      renderer.dispose();
    },
  };
}
