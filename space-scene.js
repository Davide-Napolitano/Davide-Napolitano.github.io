/**
 * ORBIT / a local Three.js sculpture, with no runtime CDN or texture requests.
 * Canvas: #space-scene. Sections: [data-scene="hero"|"about"|"journey"].
 * Honors reduced motion, .motion-paused and the window `motionchange` event.
 * Emits `space-scene-ready` ({supported}) and `sceneprogress` ({progress, chapter}).
 */
import * as THREE from './vendor/three.module.min.js';

const canvas = document.getElementById('space-scene');
if (canvas) init(canvas);

function init(canvas) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactScreen = matchMedia('(max-width: 760px)');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (_) {
    document.documentElement.classList.add('scene-fallback');
    canvas.hidden = true;
    document.dispatchEvent(new CustomEvent('space-scene-ready', { detail: { supported: false } }));
    return;
  }

  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.pointerEvents = 'none';
  renderer.setClearColor(0x070911, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  const root = new THREE.Group();
  scene.add(root);

  // A small procedural photographic studio, baked into an environment map.
  // The bright cards give the metal real reflections without downloading assets.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x101323);
  const studioMaterials = [];
  const studioGeometry = new THREE.PlaneGeometry(1, 1);
  function lightCard(width, height, color, intensity, x, y, z) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    studioMaterials.push(material);
    const card = new THREE.Mesh(studioGeometry, material);
    card.scale.set(width, height, 1);
    card.position.set(x, y, z);
    card.lookAt(0, 0, 0);
    studio.add(card);
  }
  lightCard(7, 2, '#ffffff', 7, 0, 5, 2);
  lightCard(1.1, 8, '#c7ddff', 8, -4, 1, 3);
  lightCard(4, 7, '#8c7dff', 4, 5, 0, -1);
  lightCard(3, 4, '#8ce6ef', 3.8, -3, -2, -3);
  lightCard(2, 6, '#ffb6a7', 2, 4, -3, 4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.035, 0.1, 30);
  scene.environment = environment.texture;
  studioGeometry.dispose();
  studioMaterials.forEach(material => material.dispose());
  pmrem.dispose();

  scene.add(new THREE.AmbientLight(0xa8b4ff, 1.2));
  const keyLight = new THREE.DirectionalLight(0xdce2ff, 4.4);
  keyLight.position.set(-3, 6, 6);
  scene.add(keyLight);
  const cyanLight = new THREE.PointLight(0x8ce6ef, 35, 16, 2);
  cyanLight.position.set(-3, -1, 4);
  scene.add(cyanLight);
  const purpleLight = new THREE.PointLight(0x8b75ff, 38, 15, 2);
  purpleLight.position.set(4, 2, -1);
  scene.add(purpleLight);
  const coralLight = new THREE.PointLight(0xffb4a2, 16, 12, 2);
  coralLight.position.set(3, -4, 3);
  scene.add(coralLight);

  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xc7c4ee, metalness: 0.92, roughness: 0.21,
    iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 520],
    clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.15,
  });
  const darkMetal = new THREE.MeshPhysicalMaterial({
    color: 0x343a62, metalness: 0.87, roughness: 0.29,
    iridescence: 0.7, iridescenceIOR: 1.4, clearcoat: 1, envMapIntensity: 1.1,
  });
  const cyanMetal = new THREE.MeshPhysicalMaterial({
    color: 0xa1e5ed, metalness: 0.78, roughness: 0.19,
    emissive: 0x164d5e, emissiveIntensity: 0.15,
    clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.3, envMapIntensity: 1.2,
  });
  const filament = new THREE.MeshBasicMaterial({ color: 0xc6c1ff, transparent: true, opacity: 0.78 });
  const cyanFilament = new THREE.MeshBasicMaterial({ color: 0x98edf4, transparent: true, opacity: 0.8 });
  const coralFilament = new THREE.MeshBasicMaterial({ color: 0xffbfac, transparent: true, opacity: 0.9 });

  // Three independent gimbals surround an angular core. Their real depth and
  // occlusion are what make the sculpture read differently throughout the scroll.
  const outerGimbal = new THREE.Group();
  outerGimbal.rotation.set(1.06, -0.3, -0.42);
  root.add(outerGimbal);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.04, 0.115, 24, 180), metal);
  outerGimbal.add(outerRing);
  const innerRail = new THREE.Mesh(new THREE.TorusGeometry(1.87, 0.016, 8, 160), cyanFilament);
  outerGimbal.add(innerRail);
  const outerRail = new THREE.Mesh(new THREE.TorusGeometry(2.23, 0.009, 6, 180), filament);
  outerGimbal.add(outerRail);

  const tickPositions = [];
  for (let i = 0; i < 96; i++) {
    const angle = i / 96 * Math.PI * 2;
    const start = 2.255;
    const end = start + (i % 8 === 0 ? 0.105 : 0.035);
    tickPositions.push(Math.cos(angle) * start, Math.sin(angle) * start, 0);
    tickPositions.push(Math.cos(angle) * end, Math.sin(angle) * end, 0);
  }
  const tickGeometry = new THREE.BufferGeometry();
  tickGeometry.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
  const ticks = new THREE.LineSegments(tickGeometry, new THREE.LineBasicMaterial({ color: 0xc0c7ff, transparent: true, opacity: 0.35 }));
  outerGimbal.add(ticks);

  const middleGimbal = new THREE.Group();
  middleGimbal.rotation.set(-0.52, 0.84, 0.3);
  root.add(middleGimbal);
  const middleRing = new THREE.Mesh(new THREE.TorusGeometry(1.67, 0.075, 20, 150, Math.PI * 1.76), cyanMetal);
  middleRing.rotation.z = 0.55;
  middleGimbal.add(middleRing);
  const middleTrace = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.012, 8, 150), cyanFilament);
  middleGimbal.add(middleTrace);

  const innerGimbal = new THREE.Group();
  innerGimbal.rotation.set(0.12, 1.1, -0.72);
  root.add(innerGimbal);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.055, 18, 140, Math.PI * 1.83), metal);
  innerGimbal.add(innerRing);

  // A solid faceted heart, edged with very fine luminous connections.
  const heart = new THREE.Group();
  root.add(heart);
  const heartGeometry = new THREE.IcosahedronGeometry(0.88, 0);
  const heartMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8b83d2, metalness: 0.7, roughness: 0.23,
    iridescence: 1, iridescenceIOR: 1.4, iridescenceThicknessRange: [220, 620],
    flatShading: true, clearcoat: 1, clearcoatRoughness: 0.08,
    envMapIntensity: 1.5,
  });
  const heartMesh = new THREE.Mesh(heartGeometry, heartMaterial);
  heart.add(heartMesh);
  const heartEdges = new THREE.LineSegments(new THREE.EdgesGeometry(heartGeometry), new THREE.LineBasicMaterial({ color: 0xc9c3ff, transparent: true, opacity: 0.65 }));
  heartEdges.scale.setScalar(1.004);
  heart.add(heartEdges);
  const cageGeometry = new THREE.IcosahedronGeometry(1.085, 0);
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(cageGeometry), new THREE.LineBasicMaterial({ color: 0xa6b7ff, transparent: true, opacity: 0.2 }));
  heart.add(cage);

  const vertexGeometry = new THREE.SphereGeometry(0.026, 8, 8);
  const coreVertices = new Set();
  const positions = cageGeometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) {
    const key = `${positions.getX(i).toFixed(3)},${positions.getY(i).toFixed(3)},${positions.getZ(i).toFixed(3)}`;
    if (coreVertices.has(key)) continue;
    coreVertices.add(key);
    const vertex = new THREE.Mesh(vertexGeometry, cyanFilament);
    vertex.position.fromBufferAttribute(positions, i);
    heart.add(vertex);
  }
  cageGeometry.dispose();

  // Mechanical joins on the primary hoop give the rings a designed silhouette.
  const clampGeometry = new THREE.BoxGeometry(0.3, 0.18, 0.22);
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI * 0.5 + 0.28;
    const clamp = new THREE.Mesh(clampGeometry, darkMetal);
    clamp.position.set(Math.cos(angle) * 2.04, Math.sin(angle) * 2.04, 0);
    clamp.rotation.z = angle;
    outerGimbal.add(clamp);
    const signal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.23), i === 1 ? coralFilament : cyanFilament);
    signal.position.copy(clamp.position);
    signal.rotation.z = angle;
    outerGimbal.add(signal);
  }

  const satelliteGeometry = new THREE.SphereGeometry(0.095, 20, 16);
  const satellite = new THREE.Mesh(satelliteGeometry, metal);
  outerGimbal.add(satellite);
  const satelliteHalo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 6, 40), coralFilament);
  satelliteHalo.rotation.x = Math.PI * 0.5;
  satellite.add(satelliteHalo);

  // A soft radial texture supplies atmospheric spill, not a flat painted orb.
  function glowTexture() {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = 128;
    const context = sheet.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(0.22, 'rgba(255,255,255,0.22)');
    gradient.addColorStop(0.58, 'rgba(255,255,255,0.055)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(sheet);
  }
  const glowMap = glowTexture();
  const atmosphere = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: 0x6c65ef, opacity: 0.36, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  atmosphere.scale.set(8.7, 8.7, 1);
  atmosphere.position.z = -1.1;
  root.add(atmosphere);
  const satelliteGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: 0x8ce6ef, opacity: 0.9, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  satelliteGlow.scale.set(0.65, 0.65, 1);
  satellite.add(satelliteGlow);

  // A deterministic, sparse starfield. No random movement or flicker.
  const starCount = compactScreen.matches ? 180 : 340;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starColors = new Float32Array(starCount * 3);
  let seed = 417;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const starA = new THREE.Color(0xb9b1ff);
  const starB = new THREE.Color(0x91d8ea);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (random() - 0.5) * 42;
    starPositions[i * 3 + 1] = (random() - 0.5) * 27;
    starPositions[i * 3 + 2] = -3 - random() * 24;
    starSizes[i] = 0.5 + random() * 1.5;
    const color = starA.clone().lerp(starB, random()).multiplyScalar(0.35 + random() * 0.6);
    starColors.set([color.r, color.g, color.b], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexColors: true,
    uniforms: { uPixelRatio: { value: 1 } },
    vertexShader: `
      attribute float aSize;
      varying vec3 vColor;
      uniform float uPixelRatio;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, aSize * uPixelRatio * 15.0 / -mv.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float radius = length(gl_PointCoord - 0.5);
        float alpha = 1.0 - smoothstep(0.15, 0.5, radius);
        gl_FragColor = vec4(vColor, alpha * 0.7);
      }
    `,
  });
  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  let width = 1;
  let height = 1;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let inPage = true;
  let contextAvailable = true;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let currentScale = 1;
  let currentOpacity = 1;
  let currentRotationX = 0;
  let currentRotationY = 0;
  let hasRendered = false;
  let reportedChapter = '';
  let reportedProgress = -1;
  const rootStyle = canvas.style;
  const paused = () => reducedMotion.matches || document.documentElement.classList.contains('motion-paused');

  function getScrollState() {
    const hero = document.querySelector('[data-scene="hero"]');
    const about = document.querySelector('[data-scene="about"]');
    const journey = document.querySelector('[data-scene="journey"]');
    const heroRect = hero ? hero.getBoundingClientRect() : { top: -window.scrollY, height, bottom: height - window.scrollY };
    const heroActions = hero && hero.querySelector('.hero-actions');
    const actionsRect = heroActions && heroActions.getBoundingClientRect();
    const aboutRect = about && about.getBoundingClientRect();
    const journeyRect = journey && journey.getBoundingClientRect();
    const clamp = THREE.MathUtils.clamp;
    const journeyActive = journeyRect && journeyRect.top < height * 0.72 && journeyRect.bottom > height * 0.24;
    const aboutActive = aboutRect && aboutRect.top < height * 0.72 && aboutRect.bottom > height * 0.25;
    const heroActive = heroRect.bottom > height * 0.12;
    const chapter = journeyActive ? 'journey' : aboutActive ? 'about' : heroActive ? 'hero' : 'transition';
    const progress = clamp(window.scrollY / Math.max(1, document.documentElement.scrollHeight - height), 0, 1);
    const heroProgress = clamp(-heroRect.top / Math.max(heroRect.height, 1), 0, 1);
    const journeyProgress = journeyRect ? clamp((height * 0.7 - journeyRect.top) / Math.max(1, journeyRect.height), 0, 1) : 0;
    const mobile = compactScreen.matches;
    let x = 0.74;
    let y = 0.48;
    let scale = 1.05;
    let opacity = 1;
    let rotationX = -0.1;
    let rotationY = -0.18;

    if (chapter === 'hero') {
      x = mobile ? 0.5 : 0.74 - heroProgress * 0.02;
      // Anchor the mobile sculpture below the actual action buttons. This also
      // handles wrapped headings, larger text settings and wide phone screens.
      const mobileAnchor = actionsRect ? actionsRect.bottom + width * 0.46 + 35 : heroRect.top + heroRect.height * 0.69;
      y = mobile ? mobileAnchor / height : 0.48 - heroProgress * 0.23;
      const worldHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      scale = mobile ? (width * 0.84 / height * worldHeight) / 4.65 : 1.05;
      opacity = mobile ? clamp((heroRect.bottom - height * 0.12) / (height * 0.38), 0, 1) : clamp((heroRect.bottom - height * 0.08) / (height * 0.4), 0, 1);
      rotationX += heroProgress * 0.45;
      rotationY += heroProgress * 0.95;
    } else if (chapter === 'about') {
      x = mobile ? 0.5 : 0.23;
      y = 0.5;
      scale = mobile ? 0.7 : 0.8;
      opacity = mobile ? 0.1 : 0.96;
      rotationX = 0.5;
      rotationY = -0.4;
      if (!mobile && about) {
        const art = about.querySelector('.about-art');
        const copy = about.querySelector('.about-copy');
        const artRect = art && art.getBoundingClientRect();
        const copyRect = copy && copy.getBoundingClientRect();
        if (artRect && artRect.width > 40) {
          const center = Math.min(width * 0.23, artRect.left + artRect.width * 0.5);
          x = center / width;
          const rightEdge = copyRect ? Math.min(artRect.right, copyRect.left - 25) : artRect.right;
          const radiusPixels = Math.max(20, Math.min(center - artRect.left, rightEdge - center));
          const focalLength = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
          // Fit a conservative projected sphere around every solid ring and
          // satellite, accounting for perspective at their nearest points.
          const radiusWorld = camera.position.z * radiusPixels / Math.sqrt(focalLength ** 2 + radiusPixels ** 2);
          scale = Math.min(scale, radiusWorld / 2.55);
        }
      }
    } else if (chapter === 'journey') {
      x = mobile ? 0.75 : 0.74;
      y = 0.5;
      scale = mobile ? 0.7 : 1.07;
      opacity = mobile ? 0.13 : 0.93;
      rotationX = 0.15 + journeyProgress * 0.7;
      rotationY = 0.3 + journeyProgress * Math.PI * 1.5;
    } else {
      opacity = 0.02;
      x = 0.72;
      scale = 0.8;
    }
    // Portrait tablets still use the split composition; fit the sculpture to
    // its allotted half rather than letting viewport height crop the rings.
    if (!mobile) {
      const worldHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const fitScale = width * 0.48 / height * worldHeight / 4.7;
      scale = Math.min(scale, fitScale);
    }
    if (paused()) {
      rotationX = chapter === 'about' ? 0.5 : -0.1;
      rotationY = chapter === 'about' ? -0.4 : -0.18;
    }
    if (chapter !== reportedChapter || Math.abs(progress - reportedProgress) > 0.012) {
      reportedChapter = chapter;
      reportedProgress = progress;
      document.dispatchEvent(new CustomEvent('sceneprogress', { detail: { chapter, progress } }));
    }
    return { x, y, scale, opacity, rotationX, rotationY, chapter, progress };
  }

  function draw(delta = 16, immediate = false) {
    if (!contextAvailable || document.hidden || !inPage) return;
    const state = getScrollState();
    const snap = immediate || paused() || !hasRendered;
    const damping = snap ? 1 : 1 - Math.exp(-delta * 0.007);
    const pointerDamping = snap ? 1 : 1 - Math.exp(-delta * 0.0025);
    const lerp = THREE.MathUtils.lerp;
    currentX = lerp(currentX, state.x, damping);
    currentY = lerp(currentY, state.y, damping);
    currentScale = lerp(currentScale, state.scale, damping);
    currentOpacity = lerp(currentOpacity, state.opacity, damping);
    currentRotationX = lerp(currentRotationX, state.rotationX, damping);
    currentRotationY = lerp(currentRotationY, state.rotationY, damping);
    pointerX = lerp(pointerX, paused() ? 0 : targetPointerX, pointerDamping);
    pointerY = lerp(pointerY, paused() ? 0 : targetPointerY, pointerDamping);
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    root.position.set((currentX - 0.5) * viewHeight * camera.aspect, (0.5 - currentY) * viewHeight, 0);
    root.scale.setScalar(currentScale);
    root.rotation.set(currentRotationX + pointerY * 0.075, currentRotationY + pointerX * 0.1, -0.1);
    const time = elapsed * 0.00016;
    outerGimbal.rotation.z = -0.42 + Math.sin(time * 0.42) * 0.11;
    outerGimbal.rotation.x = 1.06 + Math.sin(time * 0.35) * 0.09;
    middleGimbal.rotation.y = 0.84 + Math.sin(time * 0.37) * 0.28;
    middleGimbal.rotation.z = 0.3 - time * 0.16;
    innerGimbal.rotation.x = 0.12 + time * 0.11;
    innerGimbal.rotation.z = -0.72 + Math.sin(time * 0.33) * 0.16;
    heart.rotation.set(0.12 + time * 0.09, -0.2 + time * 0.17, 0.14);
    const satelliteAngle = time * 0.6 + 0.9;
    satellite.position.set(Math.cos(satelliteAngle) * 2.23, Math.sin(satelliteAngle) * 2.23, 0);
    stars.rotation.y = pointerX * 0.012;
    stars.rotation.x = pointerY * 0.006;
    rootStyle.opacity = currentOpacity.toFixed(3);
    renderer.render(scene, camera);
    hasRendered = true;
  }

  function tick(timestamp) {
    frame = 0;
    if (document.hidden || !inPage || !contextAvailable) return;
    const delta = previousTime ? Math.min(timestamp - previousTime, 50) : 16;
    previousTime = timestamp;
    if (!paused()) elapsed += delta;
    draw(delta);
    if (!paused()) frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (!document.hidden && inPage && contextAvailable) {
      draw(16, paused());
      if (!paused()) frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, compactScreen.matches ? 1.35 : 1.6);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    starMaterial.uniforms.uPixelRatio.value = ratio;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw(16, true);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    targetPointerX = (event.clientX / width - 0.5) * 2;
    targetPointerY = (event.clientY / height - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('scroll', () => {
    if (paused() && !frame && inPage && !document.hidden) frame = requestAnimationFrame(tick);
  }, { passive: true });
  window.addEventListener('motionchange', sync);
  document.addEventListener('motionchange', sync);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', () => {
    inPage = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  window.addEventListener('pageshow', () => { inPage = true; resize(); sync(); });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextAvailable = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    document.documentElement.classList.add('scene-fallback');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextAvailable = true;
    document.documentElement.classList.remove('scene-fallback');
    resize();
    sync();
  });
  resize();
  sync();
  document.documentElement.classList.add('webgl-ready');
  canvas.dataset.ready = 'true';
  document.dispatchEvent(new CustomEvent('space-scene-ready', { detail: { supported: true } }));
}
