/* ==========================================================================
   Sangeeta's Madam Sarkar Interactive Date Proposal
   Three.js Micro-Block Batman, Hello Kitty, Bouquet, Jumping Rabbit & FX
   ========================================================================== */

(() => {
  // -------------------- DOM ELEMENTS --------------------
  const page1 = document.getElementById('page-1');
  const page2 = document.getElementById('page-2');
  const sceneContainer = document.getElementById('scene-container');
  const legoCanvas = document.getElementById('lego-canvas');
  const bouquetBtn = document.getElementById('bouquet-btn');
  const nextBtn = document.getElementById('next-btn');
  const tapBadge = document.getElementById('tap-batman-badge');
  const stageHint = document.getElementById('stage-hint');

  const rabbitCanvas = document.getElementById('rabbit-canvas');
  const proposalCard = document.getElementById('proposal-card');
  const celebrationCard = document.getElementById('celebration-card');
  const celebrationStageHolder = document.getElementById('celebration-stage-holder');
  const yesBtn = document.getElementById('yes-btn');
  const noBtn = document.getElementById('no-btn');
  const answerActions = document.getElementById('answer-actions');
  const replayBtn = document.getElementById('replay-btn');
  const yesPopup = document.getElementById('yes-popup');
  const closePopupBtn = document.getElementById('close-popup-btn');

  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const bgAccents = document.getElementById('bg-accents');

  // -------------------- BACKGROUND FLOATING ACCENTS --------------------
  function initBackgroundAccents() {
    const icons = ['🎀', '🦇', '💗', '✨', '🌸', '💖'];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement('span');
      span.className = 'floating-accent';
      span.textContent = icons[i % icons.length];
      span.style.left = `${(i * 19 + 7) % 95}%`;
      span.style.top = `${(i * 23 + 5) % 92}%`;
      span.style.fontSize = `${16 + (i % 4) * 6}px`;
      span.style.animationDelay = `${(i * 0.7) % 6}s`;
      span.style.animationDuration = `${7 + (i % 5) * 1.4}s`;
      bgAccents.appendChild(span);
    }
  }
  initBackgroundAccents();

  // -------------------- 2D CONFETTI / HEARTS / SPARKLES FX --------------------
  let fxParticles = [];
  let fxRunning = false;

  function resizeFxCanvas() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  resizeFxCanvas();
  window.addEventListener('resize', resizeFxCanvas);

  function spawnFxBurst(x, y, count = 24, mode = 'hearts') {
    const colors = ['#ff4d79', '#ff85a2', '#ffd1dc', '#ffd23f', '#ffffff', '#ff9ebb'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 5.5;
      fxParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (mode === 'confetti' ? 3.0 : 2),
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.016 + Math.random() * 0.014,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        type: mode === 'confetti'
          ? (Math.random() < 0.45 ? 'heart' : 'rect')
          : (Math.random() < 0.65 ? 'heart' : 'sparkle')
      });
    }
    if (!fxRunning) {
      fxRunning = true;
      requestAnimationFrame(loopFx);
    }
  }

  function startCelebrationConfetti() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnFxBurst(w * 0.5, h * 0.45, 36, 'confetti');
  }

  function drawHeart(ctx, x, y, size, color, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.4, s * 0.5, 0, s * 1.4);
    ctx.bezierCurveTo(s * 1.4, s * 0.5, s, -s * 0.5, 0, s * 0.4);
    ctx.fill();
    ctx.restore();
  }

  function loopFx() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxParticles = fxParticles.filter((p) => p.life > 0);
    for (const p of fxParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= p.decay;

      const alpha = Math.max(0, p.life);
      if (p.type === 'heart') {
        drawHeart(fxCtx, p.x, p.y, p.size, p.color, p.rot, alpha);
      } else if (p.type === 'rect') {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        fxCtx.restore();
      } else {
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.32, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }

    if (fxParticles.length > 0) {
      requestAnimationFrame(loopFx);
    } else {
      fxRunning = false;
    }
  }

  // -------------------- THREE.JS LEGO BRICK HELPER --------------------
  const studGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.09, 12);
  const materialCache = new Map();

  function getLegoMat(hex) {
    if (!materialCache.has(hex)) {
      materialCache.set(
        hex,
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.32,
          metalness: 0.06
        })
      );
    }
    return materialCache.get(hex);
  }

  /**
   * Adds a Lego-style brick centered at (x, y, z) with size (w, h, d).
   * Unit = 0.42 world units per stud cell.
   */
  const U = 0.42;
  function addBrick(parent, gx, gy, gz, gw, gh, gd, color, studs = true) {
    const w = gw * U;
    const h = gh * U;
    const d = gd * U;
    const geo = new THREE.BoxGeometry(w - 0.012, h - 0.01, d - 0.012);
    const mat = getLegoMat(color);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(gx * U, gy * U, gz * U);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    if (studs) {
      const nx = Math.max(1, Math.round(gw));
      const nz = Math.max(1, Math.round(gd));
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const sx = (ix - (nx - 1) / 2) * U;
          const sz = (iz - (nz - 1) / 2) * U;
          const stud = new THREE.Mesh(studGeo, mat);
          stud.position.set(sx, h / 2 + 0.04, sz);
          stud.castShadow = true;
          stud.receiveShadow = true;
          mesh.add(stud);
        }
      }
    }
    return mesh;
  }

  // -------------------- BUILD MICRO-BLOCK BATMAN --------------------
  function createLegoBatman() {
    const root = new THREE.Group();
    const BLACK = 0x1e2024;
    const DARK_GREY = 0x52575e;
    const GREY = 0x737982;
    const PEACH = 0xf3caa0;
    const YELLOW = 0xffd21f;
    const WHITE = 0xffffff;

    // Boots / Feet
    addBrick(root, -0.75, 0.35, 0.15, 1.2, 0.7, 1.4, BLACK, true);
    addBrick(root, 0.75, 0.35, 0.15, 1.2, 0.7, 1.4, BLACK, true);

    // Legs
    addBrick(root, -0.7, 1.05, 0, 1.1, 0.7, 1.1, GREY, false);
    addBrick(root, 0.7, 1.05, 0, 1.1, 0.7, 1.1, GREY, false);

    // Yellow Utility Belt
    addBrick(root, 0, 1.7, 0.04, 2.7, 0.55, 1.45, YELLOW, false);
    // Belt buckle accent
    addBrick(root, 0, 1.7, 0.76, 0.65, 0.45, 0.15, 0xffe666, false);

    // Torso
    addBrick(root, 0, 2.55, 0, 2.7, 1.15, 1.35, GREY, true);
    // Black chest emblem
    addBrick(root, 0, 2.55, 0.68, 1.2, 0.65, 0.14, BLACK, false);

    // Cape on back
    addBrick(root, 0, 2.0, -0.82, 2.5, 2.4, 0.28, BLACK, false);

    // Arms & Peach Hands
    const leftArm = new THREE.Group();
    addBrick(leftArm, -1.75, 2.5, 0, 0.8, 0.95, 0.95, DARK_GREY, true);
    addBrick(leftArm, -1.75, 1.85, 0, 0.7, 0.5, 0.75, PEACH, false);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    addBrick(rightArm, 1.75, 2.5, 0, 0.8, 0.95, 0.95, DARK_GREY, true);
    addBrick(rightArm, 1.75, 1.85, 0, 0.7, 0.5, 0.75, PEACH, false);
    root.add(rightArm);

    // Head Group
    const head = new THREE.Group();
    // Peach lower jaw / mouth area
    addBrick(head, 0, 3.65, 0.05, 3.6, 0.9, 3.1, PEACH, false);
    // Tiny chin shadow detail
    addBrick(head, 0, 3.55, 1.61, 0.7, 0.45, 0.1, 0xd8a87c, false);

    // Black Cowl Main Block
    addBrick(head, 0, 5.05, 0, 4.4, 1.9, 3.5, BLACK, true);
    // Stepped top dome
    addBrick(head, 0, 6.2, -0.05, 3.2, 0.6, 2.6, BLACK, true);

    // Side cowl cheeks
    addBrick(head, -2.05, 4.5, 0.15, 0.6, 1.3, 2.8, BLACK, false);
    addBrick(head, 2.05, 4.5, 0.15, 0.6, 1.3, 2.8, BLACK, false);

    // Protruding nose bridge
    addBrick(head, 0, 4.45, 1.82, 0.72, 0.95, 0.42, BLACK, false);

    // White Rectangular Eyes
    addBrick(head, -1.05, 4.45, 1.76, 1.05, 0.48, 0.18, WHITE, false);
    addBrick(head, 1.05, 4.45, 1.76, 1.05, 0.48, 0.18, WHITE, false);

    // Pointed Bat Ears (stepped micro-block style)
    addBrick(head, -1.75, 6.45, 0, 0.9, 1.1, 1.1, BLACK, true);
    addBrick(head, -1.85, 7.15, 0, 0.6, 0.55, 0.7, BLACK, true);

    addBrick(head, 1.75, 6.45, 0, 0.9, 1.1, 1.1, BLACK, true);
    addBrick(head, 1.85, 7.15, 0, 0.6, 0.55, 0.7, BLACK, true);

    root.add(head);
    root.userData = { head, leftArm, rightArm, name: 'batman' };
    return root;
  }

  // -------------------- BUILD MICRO-BLOCK HELLO KITTY --------------------
  function createLegoHelloKitty() {
    const root = new THREE.Group();
    const WHITE = 0xffffff;
    const PINK = 0xf7a1c4;
    const HOT_PINK = 0xff78ab;
    const YELLOW = 0xffcc1f;
    const BLACK = 0x1e1e22;

    // White Feet
    addBrick(root, -0.78, 0.35, 0.15, 1.25, 0.7, 1.45, WHITE, true);
    addBrick(root, 0.78, 0.35, 0.15, 1.25, 0.7, 1.45, WHITE, true);

    // Pink Overalls / Dress
    addBrick(root, 0, 1.35, 0, 2.75, 1.35, 1.65, PINK, true);
    addBrick(root, 0, 2.3, 0, 2.55, 0.85, 1.45, PINK, true);

    // Yellow Overalls Buttons (V-pattern like reference image)
    addBrick(root, -0.55, 2.15, 0.82, 0.55, 0.48, 0.16, YELLOW, false);
    addBrick(root, 0.55, 2.15, 0.82, 0.55, 0.48, 0.16, YELLOW, false);
    addBrick(root, 0, 1.72, 0.85, 0.55, 0.45, 0.16, YELLOW, false);

    // Pink Sleeves & White Hands
    addBrick(root, -1.75, 2.2, 0, 0.85, 0.8, 0.9, PINK, true);
    addBrick(root, -2.05, 1.72, 0.1, 0.75, 0.48, 0.75, WHITE, true);

    addBrick(root, 1.75, 2.2, 0, 0.85, 0.8, 0.9, PINK, true);
    addBrick(root, 2.05, 1.72, 0.1, 0.75, 0.48, 0.75, WHITE, true);

    // White Head
    const head = new THREE.Group();
    addBrick(head, 0, 4.45, 0, 4.6, 2.5, 3.2, WHITE, true);
    // Slightly rounded top & bottom layers
    addBrick(head, 0, 5.85, 0, 3.8, 0.55, 2.7, WHITE, true);
    addBrick(head, 0, 3.1, 0, 3.7, 0.45, 2.7, WHITE, false);

    // Black Vertical Oval/Rect Eyes
    addBrick(head, -1.1, 4.5, 1.62, 0.56, 0.92, 0.16, BLACK, false);
    addBrick(head, 1.1, 4.5, 1.62, 0.56, 0.92, 0.16, BLACK, false);

    // Pink Cheeks
    addBrick(head, -1.68, 4.02, 1.62, 0.62, 0.48, 0.14, PINK, false);
    addBrick(head, 1.68, 4.02, 1.62, 0.62, 0.48, 0.14, PINK, false);

    // Protruding Yellow Nose
    addBrick(head, 0, 4.18, 1.72, 0.66, 0.46, 0.36, YELLOW, false);

    // Whiskers (2 black bricks on each side)
    addBrick(head, -2.5, 4.55, 0.6, 0.55, 0.32, 0.45, BLACK, false);
    addBrick(head, -2.5, 3.88, 0.6, 0.55, 0.32, 0.45, BLACK, false);
    addBrick(head, 2.5, 4.55, 0.6, 0.55, 0.32, 0.45, BLACK, false);
    addBrick(head, 2.5, 3.88, 0.6, 0.55, 0.32, 0.45, BLACK, false);

    // Ears (White outer + Pink inner)
    addBrick(head, -1.75, 6.45, 0, 1.1, 1.0, 1.0, WHITE, true);
    addBrick(head, -1.75, 6.38, 0.45, 0.52, 0.55, 0.2, PINK, false);

    addBrick(head, 1.75, 6.45, 0, 1.1, 1.0, 1.0, WHITE, true);
    addBrick(head, 1.75, 6.38, 0.45, 0.52, 0.55, 0.2, PINK, false);

    // Pink & Yellow Bow on her right ear (viewer's right)
    addBrick(head, 1.05, 5.95, 1.15, 0.68, 0.55, 0.55, HOT_PINK, true);
    addBrick(head, 1.95, 5.85, 1.15, 0.68, 0.55, 0.55, HOT_PINK, true);
    addBrick(head, 1.5, 5.95, 1.32, 0.52, 0.52, 0.55, YELLOW, true);

    root.add(head);
    root.userData = { head, name: 'hellokitty' };
    return root;
  }

  // -------------------- BUILD 3D LEGO FLOWER BOUQUET --------------------
  function createLegoBouquet() {
    const group = new THREE.Group();
    const GREEN = 0x56c271;
    const WRAP = 0xffb3c6;
    const PINK_ROSE = 0xff5c8a;
    const WHITE_ROSE = 0xffffff;
    const YELLOW_ROSE = 0xffd23f;

    // Pastel pink wrap cone
    addBrick(group, 0, 0.25, 0, 1.0, 0.9, 1.0, WRAP, false);
    addBrick(group, 0, 0.72, 0, 1.35, 0.55, 1.35, 0xffd1dc, false);

    // Green stems
    addBrick(group, -0.35, 1.15, 0, 0.28, 0.8, 0.28, GREEN, false);
    addBrick(group, 0.35, 1.2, 0.15, 0.28, 0.85, 0.28, GREEN, false);
    addBrick(group, 0, 1.35, -0.22, 0.28, 1.0, 0.28, GREEN, false);

    // Blocky Roses (Pink, White, Yellow)
    addBrick(group, -0.45, 1.72, 0.1, 0.78, 0.62, 0.78, PINK_ROSE, true);
    addBrick(group, 0.45, 1.76, 0.22, 0.78, 0.62, 0.78, WHITE_ROSE, true);
    addBrick(group, 0, 2.02, -0.18, 0.82, 0.65, 0.82, YELLOW_ROSE, true);

    group.scale.setScalar(0.88);
    return group;
  }

  // -------------------- PAGE 1 THREE.JS STAGE --------------------
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 2.7, 9.6);
  camera.lookAt(0, 1.55, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas: legoCanvas,
    antialias: true,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffc2d1, 0.92);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
  dirLight.position.set(4.5, 8.5, 6.5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  scene.add(dirLight);

  const rimLight = new THREE.DirectionalLight(0xffb3c6, 0.45);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  // Pastel Lego Baseplate
  const basePlate = new THREE.Group();
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xffe6ee,
    roughness: 0.45,
    metalness: 0.02
  });
  const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.24, 4.4), plateMat);
  plateMesh.position.set(0, -0.12, 0);
  plateMesh.receiveShadow = true;
  basePlate.add(plateMesh);

  // Decorative studs along front edge of baseplate
  for (let ix = -8; ix <= 8; ix++) {
    const stud = new THREE.Mesh(studGeo, plateMat);
    stud.position.set(ix * 0.5, 0.04, 1.85);
    stud.receiveShadow = true;
    basePlate.add(stud);
  }
  scene.add(basePlate);

  // Characters
  const batman = createLegoBatman();
  const helloKitty = createLegoHelloKitty();
  const bouquet = createLegoBouquet();

  const BATMAN_START_X = -2.25;
  const KITTY_START_X = 2.25;
  batman.position.set(BATMAN_START_X, 0, 0);
  batman.rotation.y = 0.25;
  helloKitty.position.set(KITTY_START_X, 0, 0);
  helloKitty.rotation.y = -0.25;

  // Bouquet initially held slightly behind/by Batman's right hand (hidden until delivery starts or held at side)
  bouquet.position.set(0.95, 0.68, 0.55);
  bouquet.rotation.z = -0.25;
  bouquet.visible = false;
  batman.add(bouquet);

  scene.add(batman);
  scene.add(helloKitty);

  // 3D Floating Hearts Pool
  const hearts3D = [];
  function spawn3DHearts(originX, originY) {
    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xff4d79,
      emissive: 0xff85a2,
      emissiveIntensity: 0.35,
      roughness: 0.25
    });
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      // Blocky voxel heart
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.12), heartMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.12), heartMat);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), heartMat);
      b1.position.set(-0.09, 0.09, 0);
      b2.position.set(0.09, 0.09, 0);
      b3.position.set(0, -0.05, 0);
      g.add(b1, b2, b3);

      g.position.set(
        originX + (Math.random() - 0.5) * 1.4,
        originY + Math.random() * 0.6,
        (Math.random() - 0.5) * 1.2
      );
      g.userData = {
        vy: 0.028 + Math.random() * 0.032,
        vx: (Math.random() - 0.5) * 0.025,
        life: 1
      };
      scene.add(g);
      hearts3D.push(g);
    }
  }

  function resizeThreeStage() {
    const holder = legoCanvas.parentElement;
    if (!holder) return;
    const w = holder.clientWidth;
    const h = holder.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    // Pull camera slightly back on narrow mobile viewports so both figures fit comfortably
    camera.position.z = w < 480 ? 11.4 : 9.6;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resizeThreeStage();
  window.addEventListener('resize', resizeThreeStage);

  // -------------------- PAGE 1 ANIMATION STATE --------------------
  // 'idle' | 'walking' | 'handing' | 'delivered' | 'celebrating'
  let stageState = 'idle';
  let stateTime = 0;

  function triggerBouquetDelivery() {
    if (stageState !== 'idle') return;
    stageState = 'walking';
    stateTime = 0;
    bouquet.visible = true;
    bouquetBtn.disabled = true;
    bouquetBtn.textContent = 'Delivering Bouquet... 💐';
    tapBadge.classList.add('done');
  }

  bouquetBtn.addEventListener('click', triggerBouquetDelivery);

  // Raycaster to allow tapping Batman directly
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function handleCanvasTap(clientX, clientY) {
    if (stageState !== 'idle') return;
    const rect = legoCanvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(batman.children, true);
    if (hits.length > 0) {
      triggerBouquetDelivery();
    }
  }

  legoCanvas.addEventListener('click', (e) => {
    handleCanvasTap(e.clientX, e.clientY);
  });

  legoCanvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      handleCanvasTap(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  // Main Page 1 / Celebration 3D Render Loop
  const clock = new THREE.Clock();
  function animateStage() {
    requestAnimationFrame(animateStage);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (stageState === 'idle') {
      batman.position.y = Math.sin(elapsed * 2.4) * 0.05;
      helloKitty.position.y = Math.sin(elapsed * 2.4 + 1.1) * 0.05;
      batman.rotation.y = 0.25 + Math.sin(elapsed * 1.1) * 0.06;
      helloKitty.rotation.y = -0.25 + Math.sin(elapsed * 1.1 + 1) * 0.06;
    } else if (stageState === 'walking') {
      stateTime += dt;
      const t = Math.min(stateTime / 1.45, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      batman.position.x = BATMAN_START_X + (0.35 - BATMAN_START_X) * ease;
      // Cute walking waddle & hop
      batman.position.y = Math.abs(Math.sin(t * Math.PI * 5)) * 0.22;
      batman.rotation.z = Math.sin(t * Math.PI * 5) * 0.06;
      batman.rotation.y = 0.25 + ease * 0.35;

      if (t >= 1) {
        batman.position.y = 0;
        batman.rotation.z = 0;
        stageState = 'handing';
        stateTime = 0;

        // Transfer bouquet to Hello Kitty
        batman.remove(bouquet);
        bouquet.position.set(-0.92, 0.72, 0.68);
        bouquet.rotation.z = 0.22;
        helloKitty.add(bouquet);

        // Burst 3D hearts + 2D sparkles/hearts
        spawn3DHearts(1.3, 2.2);
        const rect = legoCanvas.getBoundingClientRect();
        spawnFxBurst(rect.left + rect.width * 0.56, rect.top + rect.height * 0.45, 42, 'hearts');
      }
    } else if (stageState === 'handing') {
      stateTime += dt;
      // Hello Kitty happy hop!
      const hopPhase = stateTime * 5.2;
      if (stateTime < 1.35) {
        helloKitty.position.y = Math.abs(Math.sin(hopPhase)) * 0.55;
        helloKitty.rotation.z = Math.sin(hopPhase) * 0.08;
      } else {
        helloKitty.position.y = 0;
        helloKitty.rotation.z = 0;
        stageState = 'delivered';
        bouquetBtn.textContent = 'Bouquet Delivered! 💐💖';
        stageHint.textContent = 'She loved it! Tap Next to continue ➡️';
        nextBtn.classList.remove('hidden');
      }
    } else if (stageState === 'delivered') {
      batman.position.y = Math.sin(elapsed * 2.6) * 0.04;
      helloKitty.position.y = Math.sin(elapsed * 2.6 + 0.8) * 0.06;
    } else if (stageState === 'celebrating') {
      // Both Batman & Hello Kitty jump together joyfully!
      batman.position.y = Math.abs(Math.sin(elapsed * 5.2)) * 0.5;
      batman.rotation.y = Math.sin(elapsed * 2.5) * 0.22;
      helloKitty.position.y = Math.abs(Math.sin(elapsed * 5.2 + 0.6)) * 0.55;
      helloKitty.rotation.y = -Math.sin(elapsed * 2.5) * 0.22;
    }

    // Update 3D floating hearts
    for (let i = hearts3D.length - 1; i >= 0; i--) {
      const h = hearts3D[i];
      h.position.y += h.userData.vy;
      h.position.x += h.userData.vx;
      h.rotation.y += 0.05;
      h.userData.life -= dt * 0.55;
      h.scale.setScalar(Math.max(0.01, h.userData.life));
      if (h.userData.life <= 0) {
        scene.remove(h);
        hearts3D.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }
  animateStage();

  // -------------------- PAGE 2: JUMPING VOXEL RABBIT --------------------
  let rabbitActive = false;
  let rabbitRenderer, rabbitScene, rabbitCamera, rabbitGroup;
  const rabbitSparkles = [];

  function createLegoRabbit() {
    const g = new THREE.Group();
    const WHITE = 0xfff8fb;
    const PINK = 0xff9ebb;
    const NOSE = 0xff5c8a;
    const BLACK = 0x231f20;

    // Body & Feet
    addBrick(g, 0, 0.5, 0, 1.3, 1.0, 1.5, WHITE, true);
    addBrick(g, -0.45, 0.15, 0.55, 0.5, 0.35, 0.7, PINK, false);
    addBrick(g, 0.45, 0.15, 0.55, 0.5, 0.35, 0.7, PINK, false);
    // Fluffy tail
    addBrick(g, 0, 0.48, -0.9, 0.55, 0.55, 0.45, WHITE, true);

    // Head
    addBrick(g, 0, 1.45, 0.25, 1.45, 1.15, 1.25, WHITE, true);
    // Eyes & Pink Nose
    addBrick(g, -0.38, 1.52, 0.9, 0.22, 0.28, 0.1, BLACK, false);
    addBrick(g, 0.38, 1.52, 0.9, 0.22, 0.28, 0.1, BLACK, false);
    addBrick(g, 0, 1.3, 0.92, 0.28, 0.2, 0.14, NOSE, false);
    // Cheeks
    addBrick(g, -0.52, 1.25, 0.88, 0.28, 0.2, 0.08, PINK, false);
    addBrick(g, 0.52, 1.25, 0.88, 0.28, 0.2, 0.08, PINK, false);

    // Long Rabbit Ears
    addBrick(g, -0.42, 2.55, 0.15, 0.42, 1.25, 0.42, WHITE, true);
    addBrick(g, -0.42, 2.5, 0.34, 0.22, 0.85, 0.1, PINK, false);
    addBrick(g, 0.42, 2.55, 0.15, 0.42, 1.25, 0.42, WHITE, true);
    addBrick(g, 0.42, 2.5, 0.34, 0.22, 0.85, 0.1, PINK, false);

    g.scale.setScalar(0.75);
    return g;
  }

  function initRabbitScene() {
    if (rabbitRenderer) return;
    rabbitScene = new THREE.Scene();
    rabbitCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    rabbitCamera.position.set(0, 0, 12);

    rabbitRenderer = new THREE.WebGLRenderer({
      canvas: rabbitCanvas,
      antialias: true,
      alpha: true
    });
    rabbitRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rabbitRenderer.setSize(window.innerWidth, window.innerHeight);

    const hLight = new THREE.HemisphereLight(0xffffff, 0xffb3c6, 1.0);
    rabbitScene.add(hLight);
    const dLight = new THREE.DirectionalLight(0xffffff, 0.75);
    dLight.position.set(3, 6, 6);
    rabbitScene.add(dLight);

    rabbitGroup = createLegoRabbit();
    rabbitScene.add(rabbitGroup);

    window.addEventListener('resize', () => {
      if (!rabbitRenderer) return;
      rabbitCamera.aspect = window.innerWidth / window.innerHeight;
      rabbitCamera.updateProjectionMatrix();
      rabbitRenderer.setSize(window.innerWidth, window.innerHeight);
    });

    const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffd1dc });
    const sparkleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

    let rPos = { x: -4, y: -2.8 };
    let rVel = { x: 0.048, y: 0.12 };
    let frameCount = 0;

    function animateRabbit() {
      requestAnimationFrame(animateRabbit);
      if (!rabbitActive) return;

      frameCount++;
      const halfH = 4.2;
      const halfW = halfH * (window.innerWidth / window.innerHeight);

      rPos.x += rVel.x;
      rPos.y += rVel.y;
      rVel.y -= 0.0045; // gravity

      // Bounce off bottom/edges
      if (rPos.y < -halfH + 0.6) {
        rPos.y = -halfH + 0.6;
        rVel.y = 0.13 + Math.random() * 0.06;
        // Occasionally change horizontal direction
        if (Math.random() < 0.35) {
          rVel.x = (Math.random() < 0.5 ? -1 : 1) * (0.038 + Math.random() * 0.03);
        }
      }
      if (rPos.x > halfW - 0.8) {
        rPos.x = halfW - 0.8;
        rVel.x = -Math.abs(rVel.x);
      } else if (rPos.x < -halfW + 0.8) {
        rPos.x = -halfW + 0.8;
        rVel.x = Math.abs(rVel.x);
      }

      rabbitGroup.position.set(rPos.x, rPos.y, 0);
      rabbitGroup.rotation.y = rVel.x >= 0 ? 0.55 : -0.55;
      rabbitGroup.rotation.z = rVel.y * 0.8;

      // Leave tiny pastel sparkles
      if (frameCount % 5 === 0) {
        const sp = new THREE.Mesh(sparkleGeo, sparkleMat.clone());
        sp.material.color.setHex(Math.random() < 0.5 ? 0xff85a2 : 0xffffff);
        sp.position.set(
          rPos.x + (Math.random() - 0.5) * 0.4,
          rPos.y + 0.25 + (Math.random() - 0.5) * 0.3,
          -0.2
        );
        sp.userData = { life: 1 };
        rabbitScene.add(sp);
        rabbitSparkles.push(sp);
      }

      for (let i = rabbitSparkles.length - 1; i >= 0; i--) {
        const s = rabbitSparkles[i];
        s.userData.life -= 0.028;
        s.rotation.z += 0.08;
        s.scale.setScalar(Math.max(0.01, s.userData.life));
        if (s.userData.life <= 0) {
          rabbitScene.remove(s);
          rabbitSparkles.splice(i, 1);
        }
      }

      rabbitRenderer.render(rabbitScene, rabbitCamera);
    }
    animateRabbit();
  }

  // -------------------- PAGE NAVIGATION --------------------
  nextBtn.addEventListener('click', () => {
    page1.classList.remove('active');
    page1.setAttribute('aria-hidden', 'true');
    page2.classList.add('active');
    page2.setAttribute('aria-hidden', 'false');
    rabbitActive = true;
    initRabbitScene();
  });

  // -------------------- RUNAWAY "NO" BUTTON --------------------
  let returnNoTimer = null;

  function resetNoButtonHome() {
    clearTimeout(returnNoTimer);
    if (!noBtn.classList.contains('runaway-active')) return;
    noBtn.classList.remove('runaway-active');
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.transform = '';
    if (noBtn.parentElement !== answerActions) {
      answerActions.appendChild(noBtn);
    }
  }

  function scheduleNoReturn() {
    clearTimeout(returnNoTimer);
    returnNoTimer = setTimeout(() => {
      if (page2.classList.contains('active') && !proposalCard.classList.contains('hidden')) {
        resetNoButtonHome();
      }
    }, 1800);
  }

  function moveNoButtonAway() {
    if (!page2.classList.contains('active') || proposalCard.classList.contains('hidden')) {
      return;
    }

    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const pad = 24;
    const maxW = Math.max(pad, window.innerWidth - btnRect.width - pad);
    const maxH = Math.max(pad, window.innerHeight - btnRect.height - pad);

    let nextX = pad;
    let nextY = pad;

    // Pick a visibly distinct safe position inside the viewport, away from current spot & Yes button
    for (let attempt = 0; attempt < 30; attempt++) {
      const candidateX = pad + Math.random() * (maxW - pad);
      const candidateY = pad + Math.random() * (maxH - pad);

      const distFromCurrent = Math.hypot(candidateX - btnRect.left, candidateY - btnRect.top);
      const overlapsYes =
        candidateX < yesRect.right + 16 &&
        candidateX + btnRect.width > yesRect.left - 16 &&
        candidateY < yesRect.bottom + 16 &&
        candidateY + btnRect.height > yesRect.top - 16;

      if (distFromCurrent > 90 && distFromCurrent < 320 && !overlapsYes) {
        nextX = candidateX;
        nextY = candidateY;
        break;
      }
      if (!overlapsYes) {
        nextX = candidateX;
        nextY = candidateY;
      }
    }

    if (!noBtn.classList.contains('runaway-active')) {
      // Move to document.body so backdrop-filter on .proposal-card doesn't clip/offset fixed positioning
      noBtn.style.left = `${btnRect.left}px`;
      noBtn.style.top = `${btnRect.top}px`;
      document.body.appendChild(noBtn);
      noBtn.classList.add('runaway-active');
      void noBtn.offsetWidth;
    }

    noBtn.style.left = `${Math.round(nextX)}px`;
    noBtn.style.top = `${Math.round(nextY)}px`;
    noBtn.style.transform = `rotate(${(Math.random() - 0.5) * 12}deg)`;
    scheduleNoReturn();
  }

  // Desktop hover + proximity detection
  noBtn.addEventListener('mouseenter', moveNoButtonAway);
  noBtn.addEventListener('mouseover', moveNoButtonAway);

  document.addEventListener('mousemove', (e) => {
    if (!page2.classList.contains('active') || proposalCard.classList.contains('hidden')) return;
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (dist < 78) {
      moveNoButtonAway();
    }
  });

  // Crucial for mobile: intercept touchstart and pointerdown before click registers
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButtonAway();
  }, { passive: false });

  noBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButtonAway();
  });

  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButtonAway();
  });

  // -------------------- "YES" CELEBRATION --------------------
  yesBtn.addEventListener('click', () => {
    clearTimeout(returnNoTimer);
    proposalCard.classList.add('hidden');
    noBtn.classList.add('hidden');
    celebrationCard.classList.remove('hidden');
    yesPopup.classList.remove('hidden');

    // Move the Three.js canvas into the celebration card so Batman & Hello Kitty celebrate together
    celebrationStageHolder.appendChild(legoCanvas);
    batman.position.x = -1.2;
    helloKitty.position.x = 1.2;
    stageState = 'celebrating';
    resizeThreeStage();
    spawn3DHearts(0, 2.4);
    startCelebrationConfetti();
  });

  function closeYesPopup() {
    yesPopup.classList.add('hidden');
  }

  closePopupBtn.addEventListener('click', closeYesPopup);
  yesPopup.addEventListener('click', (e) => {
    if (e.target === yesPopup) {
      closeYesPopup();
    }
  });

  // -------------------- REPLAY STORY --------------------
  replayBtn.addEventListener('click', () => {
    // Reset Page 2
    yesPopup.classList.add('hidden');
    celebrationCard.classList.add('hidden');
    proposalCard.classList.remove('hidden');
    noBtn.classList.remove('hidden');
    resetNoButtonHome();

    // Move Three.js canvas back to Page 1
    sceneContainer.insertBefore(legoCanvas, tapBadge);
    helloKitty.remove(bouquet);
    batman.add(bouquet);
    bouquet.position.set(0.95, 0.68, 0.55);
    bouquet.rotation.z = -0.25;
    bouquet.visible = false;

    batman.position.set(BATMAN_START_X, 0, 0);
    batman.rotation.set(0, 0.25, 0);
    helloKitty.position.set(KITTY_START_X, 0, 0);
    helloKitty.rotation.set(0, -0.25, 0);

    stageState = 'idle';
    bouquetBtn.disabled = false;
    bouquetBtn.textContent = 'Click to give Madam Sarkar a bouquet 💐';
    tapBadge.classList.remove('done');
    stageHint.textContent = 'Tap Batman or the button below for a sweet delivery ✨';
    nextBtn.classList.add('hidden');

    page2.classList.remove('active');
    page2.setAttribute('aria-hidden', 'true');
    page1.classList.add('active');
    page1.setAttribute('aria-hidden', 'false');
    rabbitActive = false;

    resizeThreeStage();
  });
})();
