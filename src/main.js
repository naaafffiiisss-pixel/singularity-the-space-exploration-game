import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const statusEl = document.querySelector('#ship-status');
const enemyCountEl = document.querySelector('#enemy-count');
const messageEl = document.querySelector('#message');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030611);
scene.fog = new THREE.FogExp2(0x030611, 0.0018);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 5000);
camera.position.set(0, 7, 24);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9abaff, 0x111323, 1.8));
const sun = new THREE.DirectionalLight(0xffffff, 3.2);
sun.position.set(-30, 50, 20);
scene.add(sun);

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 2600; i++) {
  starPositions.push((Math.random() - 0.5) * 1800, (Math.random() - 0.5) * 1000, -Math.random() * 1600);
}
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xc9dcff, size: 1.15 })));

const planet = new THREE.Mesh(
  new THREE.SphereGeometry(42, 64, 64),
  new THREE.MeshStandardMaterial({ color: 0x174a75, roughness: 0.82, metalness: 0.05 })
);
planet.position.set(-95, -28, -190);
scene.add(planet);
const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(43.7, 64, 64),
  new THREE.MeshBasicMaterial({ color: 0x3b9cff, transparent: true, opacity: 0.12, side: THREE.BackSide })
);
atmosphere.position.copy(planet.position);
scene.add(atmosphere);

const ship = new THREE.Group();
const hull = new THREE.Mesh(
  new THREE.ConeGeometry(1.15, 4.8, 5),
  new THREE.MeshStandardMaterial({ color: 0xb9c9d9, metalness: 0.8, roughness: 0.28 })
);
hull.rotation.x = Math.PI / 2;
ship.add(hull);
const cockpit = new THREE.Mesh(
  new THREE.SphereGeometry(0.55, 20, 20),
  new THREE.MeshStandardMaterial({ color: 0x42d9ff, emissive: 0x087caa, emissiveIntensity: 1.4, metalness: 0.5, roughness: 0.15 })
);
cockpit.position.set(0, 0.55, -0.15);
cockpit.scale.set(0.8, 0.55, 1.4);
ship.add(cockpit);
const wingMat = new THREE.MeshStandardMaterial({ color: 0x52677e, metalness: 0.7, roughness: 0.35 });
for (const side of [-1, 1]) {
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.25), wingMat);
  wing.position.set(side * 1.35, -0.1, 0.65);
  wing.rotation.z = side * -0.13;
  ship.add(wing);
  const engine = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshBasicMaterial({ color: 0x31caff }));
  engine.position.set(side * 0.7, -0.05, 2.2);
  ship.add(engine);
}
ship.position.set(0, 0, 12);
scene.add(ship);

const enemies = [];
const enemyMaterial = new THREE.MeshStandardMaterial({ color: 0x8e283b, emissive: 0x4a0714, emissiveIntensity: 1.1, metalness: 0.7, roughness: 0.35 });
for (let i = 0; i < 3; i++) {
  const drone = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), enemyMaterial.clone());
  drone.add(core);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 8, 32), new THREE.MeshStandardMaterial({ color: 0xff536b, emissive: 0x8b1025, emissiveIntensity: 1.2 }));
  ring.rotation.x = Math.PI / 2;
  drone.add(ring);
  drone.position.set((i - 1) * 13, (i % 2 ? 8 : -5), -65 - i * 22);
  drone.userData.phase = i * 1.8;
  scene.add(drone);
  enemies.push(drone);
}

const projectiles = [];
const keys = new Set();
let fireCooldown = 0;
let elapsed = 0;
let lookX = 0;
let lookY = 0;

addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('mousemove', (e) => {
  lookX = (e.clientX / innerWidth - 0.5) * 0.18;
  lookY = (e.clientY / innerHeight - 0.5) * 0.1;
});

function fire() {
  const bolt = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x5ce7ff })
  );
  bolt.position.copy(ship.position).add(new THREE.Vector3(0, 0, -3));
  scene.add(bolt);
  projectiles.push(bolt);
}

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.classList.add('visible');
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => messageEl.classList.remove('visible'), 2300);
}

showMessage('FLIGHT SYSTEMS ONLINE · SCAN THE HOSTILE DRONES');

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  elapsed += dt;
  fireCooldown -= dt;

  const speed = 24 * dt;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ship.position.x -= speed;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ship.position.x += speed;
  if (keys.has('KeyW') || keys.has('ArrowUp')) ship.position.y += speed;
  if (keys.has('KeyS') || keys.has('ArrowDown')) ship.position.y -= speed;
  ship.position.x = THREE.MathUtils.clamp(ship.position.x, -28, 28);
  ship.position.y = THREE.MathUtils.clamp(ship.position.y, -17, 17);
  ship.rotation.z = THREE.MathUtils.lerp(ship.rotation.z, (keys.has('KeyA') ? 0.22 : 0) + (keys.has('KeyD') ? -0.22 : 0), 0.08);
  ship.rotation.x = THREE.MathUtils.lerp(ship.rotation.x, (keys.has('KeyW') ? 0.12 : 0) + (keys.has('KeyS') ? -0.12 : 0), 0.08);

  if (keys.has('Space') && fireCooldown <= 0) {
    fire();
    fireCooldown = 0.22;
  }

  for (const enemy of enemies) {
    enemy.rotation.x += dt * 0.5;
    enemy.rotation.y += dt * 0.8;
    enemy.position.y += Math.sin(elapsed * 1.3 + enemy.userData.phase) * dt * 1.8;
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const bolt = projectiles[i];
    bolt.position.z -= 95 * dt;
    let hit = false;
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (bolt.position.distanceTo(enemies[j].position) < 2.6) {
        scene.remove(enemies[j]);
        enemies.splice(j, 1);
        hit = true;
        showMessage('HOSTILE DRONE DISABLED');
        enemyCountEl.textContent = String(enemies.length).padStart(2, '0');
        break;
      }
    }
    if (hit || bolt.position.z < -220) {
      scene.remove(bolt);
      projectiles.splice(i, 1);
    }
  }

  camera.position.x = THREE.MathUtils.lerp(camera.position.x, ship.position.x * 0.22 + lookX * 18, 0.035);
  camera.position.y = THREE.MathUtils.lerp(camera.position.y, 7 + ship.position.y * 0.18 - lookY * 10, 0.035);
  camera.lookAt(ship.position.x * 0.25, ship.position.y * 0.2, -55);
  planet.rotation.y += dt * 0.025;

  if (enemies.length === 0) {
    statusEl.textContent = 'SECTOR CLEAR';
    showMessage('SECTOR CLEAR · SIGNAL SOURCE UNLOCKED');
  }
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
