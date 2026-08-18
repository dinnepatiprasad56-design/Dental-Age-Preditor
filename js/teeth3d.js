/* ═══════════════════════════════════════════════════════════
   DENTALAGE-PT — Photorealistic 3D Jaw Rotation Engine (Three.js)
   Renders user's realistic 3D dental jaw model with smooth 3D Y-axis
   rotation, 3D curved holographic mesh, laser scan sweep & interactive HUD
   ═══════════════════════════════════════════════════════════ */

function init3DTeeth(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';
  container.style.position = 'relative';
  container.style.overflow = 'hidden';

  const width = container.clientWidth || 500;
  const height = container.clientHeight || 220;

  // Auto detect image path based on page location
  const isPageSubdir = window.location.pathname.includes('/pages/') || window.location.href.includes('/pages/');
  const imgPath = options.imgPath || (isPageSubdir ? '../assets/jaw_3d.png' : 'assets/jaw_3d.png');

  // 1. Scene & Camera Setup
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
  camera.position.set(0, 0.5, 22);

  // 2. High Performance WebGL Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  // 3. Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff5ea, 1.8);
  keyLight.position.set(10, 15, 15);
  scene.add(keyLight);

  const goldRimLight = new THREE.PointLight(0xd4af37, 2.5, 30);
  goldRimLight.position.set(-10, 5, 10);
  scene.add(goldRimLight);

  // 4. 3D Model Group
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  // Texture Loader for Realistic Jaw Image
  const textureLoader = new THREE.TextureLoader();
  textureLoader.load(
    imgPath,
    function (texture) {
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

      // Create double-sided curved 3D display plate
      const aspect = texture.image.width / texture.image.height;
      const meshWidth = 16;
      const meshHeight = meshWidth / aspect;

      // Curved cylinder segment geometry for true 3D volumetric feel
      const geometry = new THREE.CylinderGeometry(
        12, // top radius
        12, // bottom radius
        meshHeight,
        32, // radial segments
        1,
        true, // open ended
        -Math.PI / 4, // start angle
        Math.PI / 2   // central angle
      );

      const material = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.2,
        metalness: 0.1,
        emissive: 0x111111
      });

      const curvedMesh = new THREE.Mesh(geometry, material);
      curvedMesh.position.set(0, 0, -10); // place inside cylinder curve
      modelGroup.add(curvedMesh);

      // Duplicate flat backing card for back side rotation view
      const flatGeo = new THREE.PlaneGeometry(meshWidth * 0.95, meshHeight * 0.95);
      const flatMat = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.25
      });
      const flatMesh = new THREE.Mesh(flatGeo, flatMat);
      flatMesh.position.set(0, 0, 0.1);
      modelGroup.add(flatMesh);
    },
    undefined,
    function (err) {
      console.warn('Fallback 3D texture load:', err);
    }
  );

  // 5. Holographic Ring Base Platform
  const ringGeo = new THREE.RingGeometry(4, 9, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd4af37,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.18,
    wireframe: true
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = -4.5;
  modelGroup.add(ringMesh);

  // 6. Laser Scan Plane (animated sweep)
  const laserGeo = new THREE.PlaneGeometry(20, 0.15);
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0xd4af37,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });
  const laserMesh = new THREE.Mesh(laserGeo, laserMat);
  laserMesh.rotation.x = Math.PI / 2;
  scene.add(laserMesh);

  // 7. Interactive Controls & Mouse Tracking
  let controls;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 1.7;
    controls.minDistance = 12;
    controls.maxDistance = 35;
  }

  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };

  renderer.domElement.addEventListener('mousedown', (e) => {
    isDragging = true;
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('mousemove', (e) => {
    if (!isDragging || controls) return;
    const delta = { x: e.clientX - prevMouse.x, y: e.clientY - prevMouse.y };
    modelGroup.rotation.y += delta.x * 0.008;
    modelGroup.rotation.x += delta.y * 0.008;
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => { isDragging = false; });

  // Touch controls for mobile
  renderer.domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  });

  renderer.domElement.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const delta = { x: e.touches[0].clientX - prevMouse.x, y: e.touches[0].clientY - prevMouse.y };
    modelGroup.rotation.y += delta.x * 0.008;
    modelGroup.rotation.x += delta.y * 0.008;
    prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  });

  window.addEventListener('touchend', () => { isDragging = false; });

  // 8. Smooth 3D Animation Loop
  let laserY = -4.5;
  let laserDir = 1;
  let time = 0;

  function animate() {
    requestAnimationFrame(animate);
    time += 0.015;

    // Smooth continuous 3D Y-axis rotation
    if (!isDragging) {
      modelGroup.rotation.y += 0.012; // continuous 3D spin rotation
      modelGroup.rotation.x = Math.sin(time * 0.8) * 0.06; // gentle 3D tilt wave
      modelGroup.position.y = Math.sin(time * 1.2) * 0.25; // floating effect
    }

    // Laser scan plane sweep
    laserY += 0.06 * laserDir;
    if (laserY > 4.5) laserDir = -1;
    if (laserY < -4.5) laserDir = 1;
    laserMesh.position.y = laserY;

    if (controls) controls.update();

    renderer.render(scene, camera);
  }
  animate();

  // Resize Listener
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  return { scene, camera, renderer, modelGroup };
}
