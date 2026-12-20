import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

const app = document.querySelector('#app');
const speedEl = document.querySelector('#speed');
const statusEl = document.querySelector('#status');
const gearEl = document.querySelector('#gear');
const messageEl = document.querySelector('#message');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc7dc);
scene.fog = new THREE.Fog(0x9bc7dc, 65, 230);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
camera.position.set(0, 5, 10);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff3ff, 0x65734e, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(-35, 60, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90; sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90; sun.shadow.camera.bottom = -90;
scene.add(sun);

const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
world.broadphase = new CANNON.SAPBroadphase(world);
world.allowSleep = true;
world.defaultContactMaterial.friction = 0.55;
world.defaultContactMaterial.restitution = 0.05;
const groundMat = new CANNON.Material('ground');
const carMat = new CANNON.Material('car');
world.addContactMaterial(new CANNON.ContactMaterial(groundMat, carMat, { friction: 0.65, restitution: 0.0 }));

const groundBody = new CANNON.Body({ mass: 0, material: groundMat, shape: new CANNON.Plane() });
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x6c9560, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 190), new THREE.MeshStandardMaterial({ color: 0x343b45, roughness: 0.95 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, -32); road.receiveShadow = true; scene.add(road);
const lineMat = new THREE.MeshStandardMaterial({ color: 0xe8e5ce });
for (const x of [-8.65, 8.65]) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 190), lineMat);
  line.position.set(x, 0.045, -32); scene.add(line);
}
for (let z = 55; z > -125; z -= 12) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 5), new THREE.MeshStandardMaterial({ color: 0xf6f1df }));
  dash.position.set(0, 0.05, z); scene.add(dash);
}
const railMat = new THREE.MeshStandardMaterial({ color: 0xdce3e8, metalness: 0.45, roughness: 0.5 });
for (const x of [-9.4, 9.4]) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.65, 190), railMat);
  rail.position.set(x, 0.38, -32); rail.castShadow = true; scene.add(rail);
}

const treeMat = new THREE.MeshStandardMaterial({ color: 0x286747, roughness: 1 });
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x725139 });
for (let i = 0; i < 54; i++) {
  const z = 75 - i * 3.8;
  for (const side of [-1, 1]) {
    const x = side * (13 + (i % 4) * 3.3);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 7), trunkMat);
    trunk.position.set(x, 0.9, z); trunk.castShadow = true; scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.25 + (i % 3) * 0.2, 3.8, 7), treeMat);
    crown.position.set(x, 3.1, z); crown.castShadow = true; scene.add(crown);
  }
}

const carBody = new CANNON.Body({ mass: 1250, material: carMat, linearDamping: 0.08, angularDamping: 0.45 });
carBody.addShape(new CANNON.Box(new CANNON.Vec3(0.92, 0.38, 1.85)), new CANNON.Vec3(0, 0.2, 0));
carBody.addShape(new CANNON.Box(new CANNON.Vec3(0.72, 0.34, 0.85)), new CANNON.Vec3(0, 0.88, -0.12));
carBody.position.set(0, 1.2, 22);
carBody.quaternion.setFromEuler(0, Math.PI, 0);
carBody.linearDamping = 0.06;
world.addBody(carBody);

const car = new THREE.Group();
const paint = new THREE.MeshStandardMaterial({ color: 0x11a9d5, metalness: 0.65, roughness: 0.27 });
const dark = new THREE.MeshStandardMaterial({ color: 0x101923, metalness: 0.25, roughness: 0.4 });
const glass = new THREE.MeshStandardMaterial({ color: 0x172f42, metalness: 0.55, roughness: 0.18 });
const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.72, 3.7), paint);
bodyMesh.position.y = 0.2; bodyMesh.castShadow = true; car.add(bodyMesh);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.68, 1.75), glass);
cabin.position.set(0, 0.88, -0.12); cabin.castShadow = true; car.add(cabin);
const hood = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 0.95), paint);
hood.position.set(0, 0.48, -1.25); car.add(hood);
const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.26, 20);
const wheels = [];
for (const x of [-0.98, 0.98]) for (const z of [-1.2, 1.2]) {
  const wheel = new THREE.Mesh(wheelGeo, dark);
  wheel.rotation.z = Math.PI / 2; wheel.position.set(x, -0.15, z); wheel.castShadow = true; car.add(wheel); wheels.push(wheel);
}
const headMat = new THREE.MeshStandardMaterial({ color: 0xf4f4d7, emissive: 0x777744, emissiveIntensity: 0.5 });
for (const x of [-0.62, 0.62]) {
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.08), headMat);
  lamp.position.set(x, 0.23, -1.88); car.add(lamp);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.08), new THREE.MeshStandardMaterial({ color: 0xf02d35, emissive: 0x8a1111 }));
  tail.position.set(x, 0.2, 1.88); car.add(tail);
}
scene.add(car);

const keys = Object.create(null);
let cameraMode = 0;
let started = false;
let steering = 0;
const forward = new CANNON.Vec3();
const right = new CANNON.Vec3();
const velocity = new CANNON.Vec3();
const force = new CANNON.Vec3();
const localVel = new CANNON.Vec3();

function resetCar() {
  carBody.position.set(0, 1.2, 22);
  carBody.quaternion.setFromEuler(0, Math.PI, 0);
  carBody.velocity.set(0, 0, 0);
  carBody.angularVelocity.set(0, 0, 0);
  carBody.force.set(0, 0, 0);
  carBody.torque.set(0, 0, 0);
  steering = 0;
  statusEl.textContent = 'ARAÇ SIFIRLANDI';
}
function keyName(e) {
  return e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
}
addEventListener('keydown', (e) => {
  const k = keyName(e);
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  keys[k] = true;
  if (k === 'r' && !e.repeat) resetCar();
  if (k === 'c' && !e.repeat) { cameraMode = (cameraMode + 1) % 3; statusEl.textContent = ['TAKİP KAMERASI','YAKIN KAMERA','SERBEST AÇI'][cameraMode]; }
});
addEventListener('keyup', (e) => { keys[keyName(e)] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function updatePhysics(dt) {
  const throttle = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  const steerInput = (keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0);
  const handbrake = !!keys[' '];
  const speed = carBody.velocity.length();
  carBody.quaternion.vmult(new CANNON.Vec3(0, 0, -1), forward);
  carBody.quaternion.vmult(new CANNON.Vec3(1, 0, 0), right);
  carBody.quaternion.vmult(carBody.velocity, localVel);
  const forwardSpeed = carBody.velocity.dot(forward);
  const lateralSpeed = carBody.velocity.dot(right);

  const engine = 9200;
  if (throttle !== 0) {
    force.copy(forward).scale(throttle * engine * (Math.abs(forwardSpeed) > 42 ? 0.2 : 1), force);
    carBody.applyForce(force, carBody.position);
    started = true;
    messageEl.style.opacity = '0';
  }
  const lateralGrip = handbrake ? 1.1 : 7.5;
  force.copy(right).scale(-lateralSpeed * carBody.mass * lateralGrip, force);
  carBody.applyForce(force, carBody.position);

  const steerAmount = Math.min(Math.abs(forwardSpeed) / 8, 1);
  const desiredYaw = steerInput * steerAmount * (handbrake ? 1.25 : 0.72) * Math.sign(forwardSpeed || 1);
  carBody.torque.y += desiredYaw * carBody.mass * 1.25;
  carBody.angularDamping = handbrake ? 0.22 : 0.62;
  if (!throttle && Math.abs(forwardSpeed) > 0.4) {
    force.copy(forward).scale(-Math.sign(forwardSpeed) * carBody.mass * 1.3, force);
    carBody.applyForce(force, carBody.position);
  }
  if (handbrake) carBody.angularVelocity.y *= 0.995;
  if (carBody.position.y < -8 || carBody.position.z < -180 || Math.abs(carBody.position.x) > 120) resetCar();
  gearEl.textContent = handbrake ? 'HANDBRAKE' : throttle > 0 ? 'DRIVE' : throttle < 0 ? 'REVERSE' : 'COAST';
}

const clock = new THREE.Clock();
const cameraTarget = new THREE.Vector3();
const cameraDesired = new THREE.Vector3();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.033);
  updatePhysics(dt);
  world.step(1 / 60, dt, 3);
  car.position.set(carBody.position.x, carBody.position.y, carBody.position.z);
  car.quaternion.set(carBody.quaternion.x, carBody.quaternion.y, carBody.quaternion.z, carBody.quaternion.w);
  const kmh = Math.round(carBody.velocity.length() * 3.6);
  speedEl.textContent = String(kmh).padStart(3, '0');
  if (started) statusEl.textContent = 'SÜRÜŞ AKTİF';

  const back = cameraMode === 1 ? 5.2 : cameraMode === 2 ? 10 : 8.5;
  const height = cameraMode === 1 ? 2.7 : cameraMode === 2 ? 7 : 4.2;
  carBody.quaternion.vmult(new CANNON.Vec3(0, 0, 1), forward);
  cameraDesired.set(car.position.x + forward.x * back, car.position.y + height, car.position.z + forward.z * back);
  camera.position.lerp(cameraDesired, 1 - Math.pow(0.001, dt));
  cameraTarget.set(car.position.x, car.position.y + 0.5, car.position.z - 1.5);
  camera.lookAt(cameraTarget);
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
animate();