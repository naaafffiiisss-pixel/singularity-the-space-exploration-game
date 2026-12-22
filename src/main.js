import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#app');
const $ = (id) => document.getElementById(id);
const hud = { status:$('ship-status'), enemies:$('enemy-count'), health:$('health-value'), shield:$('shield-value'), objective:$('objective-text'), message:$('message'), radar:$('radar'), speed:$('speed-value'), wave:$('wave-value'), reticle:$('crosshair'), damage:$('damage-flash'), intro:$('start-screen'), start:$('start-button'), pause:$('pause-screen') };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance', alpha:false });
} catch (error) {
  root.innerHTML = '<div class="fatal">WebGL is unavailable. Please enable hardware acceleration and try a current desktop browser.</div>';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
root.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040d);
scene.fog = new THREE.FogExp2(0x050a19, 0.00105);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 2600);
camera.position.set(0, 6, 19);
scene.add(new THREE.HemisphereLight(0x9ccaff, 0x14152c, 1.15));
const keyLight = new THREE.DirectionalLight(0xd9e9ff, 3.0);
keyLight.position.set(-80, 100, 45);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048,2048);
keyLight.shadow.camera.left=-180; keyLight.shadow.camera.right=180; keyLight.shadow.camera.top=180; keyLight.shadow.camera.bottom=-180;
scene.add(keyLight);
const rimLight = new THREE.PointLight(0x238bff, 120, 240); rimLight.position.set(45,25,-75); scene.add(rimLight);
const warmLight = new THREE.PointLight(0xff8a56, 85, 180); warmLight.position.set(-75,-5,-125); scene.add(warmLight);

function canvasTexture(draw, size=1024) {
  const c=document.createElement('canvas'); c.width=size; c.height=size;
  const ctx=c.getContext('2d'); draw(ctx,size);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); return t;
}
const earthMap=canvasTexture((ctx,s)=>{
  ctx.fillStyle='#16446d';ctx.fillRect(0,0,s,s);
  for(let i=0;i<170;i++){const x=Math.random()*s,y=Math.random()*s,w=25+Math.random()*140,h=12+Math.random()*75;ctx.fillStyle=['#397b68','#63916b','#9a9b69','#255c58'][i%4];ctx.globalAlpha=.35+Math.random()*.4;ctx.beginPath();ctx.ellipse(x,y,w,h,Math.random()*3,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  for(let i=0;i<9000;i++){ctx.fillStyle=Math.random()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)';ctx.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*2);}
});
const cloudMap=canvasTexture((ctx,s)=>{
  ctx.clearRect(0,0,s,s);
  for(let i=0;i<180;i++){ctx.fillStyle='rgba(235,246,255,'+(0.025+Math.random()*.08)+')';ctx.beginPath();ctx.ellipse(Math.random()*s,Math.random()*s,20+Math.random()*100,5+Math.random()*28,Math.random()*3,0,Math.PI*2);ctx.fill();}
});
const planet=new THREE.Mesh(new THREE.SphereGeometry(49,96,72),new THREE.MeshStandardMaterial({map:earthMap,roughness:.94,metalness:.02}));
planet.position.set(-108,-38,-230);planet.castShadow=true;planet.receiveShadow=true;scene.add(planet);
const clouds=new THREE.Mesh(new THREE.SphereGeometry(49.7,80,64),new THREE.MeshStandardMaterial({map:cloudMap,transparent:true,opacity:.65,depthWrite:false}));clouds.position.copy(planet.position);scene.add(clouds);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(52,80,64),new THREE.MeshBasicMaterial({color:0x328dff,transparent:true,opacity:.13,side:THREE.BackSide}));atmo.position.copy(planet.position);scene.add(atmo);
const moon=new THREE.Mesh(new THREE.SphereGeometry(13,48,36),new THREE.MeshStandardMaterial({color:0x9a9ca8,roughness:1}));moon.position.set(38,42,-310);scene.add(moon);

const starGeo=new THREE.BufferGeometry(), starPos=[], starColors=[];
for(let i=0;i<5200;i++){starPos.push((Math.random()-.5)*1800,(Math.random()-.5)*1100,-Math.random()*1700);const c=new THREE.Color().setHSL(.52+Math.random()*.16,.35,.65+Math.random()*.35);starColors.push(c.r,c.g,c.b);}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));starGeo.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:1.7,vertexColors:true,transparent:true,opacity:.9,sizeAttenuation:true})));

function makeNebula(x,y,z,color,scale){
 const g=new THREE.Group();
 for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.025+Math.random()*.025,depthWrite:false}));m.position.set((Math.random()-.5)*scale,(Math.random()-.5)*scale*.55,(Math.random()-.5)*scale*.3);m.scale.set(scale*(.18+Math.random()*.25),scale*(.12+Math.random()*.18),scale*.07);g.add(m);}
 g.position.set(x,y,z);scene.add(g);
}
makeNebula(150,80,-450,0x3158ff,180);makeNebula(-240,75,-650,0xa13aff,230);

const ship=new THREE.Group();
const metal=new THREE.MeshStandardMaterial({color:0x8b9cac,metalness:.82,roughness:.27});
const dark=new THREE.MeshStandardMaterial({color:0x18283b,metalness:.75,roughness:.32});
const glow=new THREE.MeshStandardMaterial({color:0x4bdcff,emissive:0x087ca7,emissiveIntensity:2.2,metalness:.3,roughness:.18});
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.72,2.5,8,16),metal);body.rotation.x=Math.PI/2;body.scale.set(.9,.82,1.25);ship.add(body);
const nose=new THREE.Mesh(new THREE.ConeGeometry(.72,2.7,8),metal);nose.rotation.x=-Math.PI/2;nose.position.z=-2.35;ship.add(nose);
const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.62,32,24),new THREE.MeshPhysicalMaterial({color:0x164b67,metalness:.45,roughness:.12,transparent:true,opacity:.86,clearcoat:1,emissive:0x052d4c}));cockpit.scale.set(.75,.58,1.5);cockpit.position.set(0,.58,-.65);ship.add(cockpit);
for(const side of [-1,1]){
 const wing=new THREE.Mesh(new THREE.BoxGeometry(3.5,.18,1.8),dark);wing.position.set(side*1.8,-.08,.65);wing.rotation.z=-side*.12;ship.add(wing);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.16,.9,1.1),metal);fin.position.set(side*2.9,.35,.9);fin.rotation.z=side*.18;ship.add(fin);
 const engine=new THREE.Mesh(new THREE.CylinderGeometry(.27,.42,1.1,20),dark);engine.rotation.x=Math.PI/2;engine.position.set(side*.85,-.05,2.2);ship.add(engine);
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.28,2.4,16),new THREE.MeshBasicMaterial({color:0x28caff,transparent:true,opacity:.8}));flame.rotation.x=Math.PI/2;flame.position.set(side*.85,-.05,3.6);ship.add(flame);
}
ship.position.set(0,0,15);scene.add(ship);

const asteroids=[];
const rockMat=new THREE.MeshStandardMaterial({color:0x5d6270,roughness:1,metalness:.08});
for(let i=0;i<115;i++){
 const r=1.1+Math.random()*4.5;
 const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),rockMat.clone());
 mesh.position.set((Math.random()-.5)*360,(Math.random()-.5)*130,-160-Math.random()*520);
 mesh.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);mesh.scale.set(1,0.65+Math.random()*.7,.75+Math.random()*.5);mesh.castShadow=true;scene.add(mesh);asteroids.push(mesh);
}

const enemies=[], bolts=[], enemyBolts=[], particles=[];
let health=100,shield=100,score=0,wave=1,fireWait=0,enemyFireWait=1.5,elapsed=0,started=false,paused=false,gameOver=false,scanProgress=0,missionDone=false;
const enemyCoreMat=new THREE.MeshStandardMaterial({color:0x7c263c,emissive:0x4c0717,emissiveIntensity:1.5,metalness:.8,roughness:.3});
function spawnEnemy(i){
 const g=new THREE.Group();
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.45,2),enemyCoreMat.clone());g.add(core);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.05,.11,12,48),new THREE.MeshStandardMaterial({color:0xff536d,emissive:0x9a102c,emissiveIntensity:1.5}));ring.rotation.x=Math.PI/2;g.add(ring);
 for(let k=0;k<4;k++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.22,.95,8),enemyCoreMat);spike.position.set(Math.cos(k*Math.PI/2)*1.5,Math.sin(k*Math.PI/2)*1.5,0);spike.rotation.z=k*Math.PI/2;g.add(spike);}
 g.position.set((i-1)*17,((i%2)*2-1)*7,-75-i*22);g.userData={phase:i*1.9,hp:3,baseX:g.position.x};scene.add(g);enemies.push(g);
}
for(let i=0;i<4;i++)spawnEnemy(i);
function updateHud(){hud.enemies.textContent=String(enemies.length).padStart(2,'0');hud.health.textContent=Math.max(0,Math.round(health))+'%';hud.shield.textContent=Math.max(0,Math.round(shield))+'%';hud.speed.textContent=Math.round(150+ship.position.length()*2)+' KM/S';hud.wave.textContent=String(wave).padStart(2,'0');}
function message(t){hud.message.textContent=t;hud.message.classList.add('visible');clearTimeout(message.timer);message.timer=setTimeout(()=>hud.message.classList.remove('visible'),2400);}
function particleBurst(pos,color=0x5bdcff){
 for(let i=0;i<16;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.12+Math.random()*.12,8,8),new THREE.MeshBasicMaterial({color,transparent:true}));p.position.copy(pos);p.userData.velocity=new THREE.Vector3((Math.random()-.5)*22,(Math.random()-.5)*22,(Math.random()-.5)*22);p.userData.life=.6+Math.random()*.5;scene.add(p);particles.push(p);}
}
function shoot(){
 const b=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshBasicMaterial({color:0x8df5ff}));
 b.position.copy(ship.position).add(new THREE.Vector3(0,0,-3.2));b.userData.velocity=new THREE.Vector3(0,0,-150);scene.add(b);bolts.push(b);
}
function enemyShoot(e){
 const b=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),new THREE.MeshBasicMaterial({color:0xff5269}));
 b.position.copy(e.position);b.userData.velocity=ship.position.clone().sub(e.position).normalize().multiplyScalar(47);scene.add(b);enemyBolts.push(b);
}
const keys=new Set();
addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Escape'&&started&&!gameOver){paused=!paused;hud.pause.classList.toggle('hidden',!paused);}});
addEventListener('keyup',e=>keys.delete(e.code));
let pointerX=0,pointerY=0;
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){pointerX+=e.movementX*.0015;pointerY+=e.movementY*.0015;}else{pointerX=(e.clientX/innerWidth-.5)*.7;pointerY=(e.clientY/innerHeight-.5)*.35;}});
renderer.domElement.addEventListener('click',()=>{if(started&&!paused&&!gameOver&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();});
hud.start.addEventListener('click',()=>{started=true;hud.intro.classList.add('hidden');message('MISSION START · NEUTRALIZE HOSTILE DRONES');});
$('resume-button').addEventListener('click',()=>{paused=false;hud.pause.classList.add('hidden');});
$('restart-button').addEventListener('click',()=>location.reload());
$('scan-button').addEventListener('click',()=>{if(!started||paused||gameOver||missionDone)return;scanProgress=Math.min(100,scanProgress+25);$('scan-progress').style.width=scanProgress+'%';message('SIGNAL SCAN '+scanProgress+'%');if(scanProgress===100){missionDone=true;hud.objective.textContent='SIGNAL ANALYZED · RETURN TO ORBIT';message('ANOMALOUS SIGNAL ANALYZED');}});
const clock=new THREE.Clock();
function endGame(){gameOver=true;hud.status.textContent='HULL BREACH';hud.pause.classList.remove('hidden');$('pause-title').textContent='MISSION FAILED';$('pause-copy').textContent='Your ship has been disabled. Re-enter the sector and try again.';$('resume-button').classList.add('hidden');}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;
 planet.rotation.y+=dt*.025;clouds.rotation.y+=dt*.032;moon.rotation.y+=dt*.01;
 asteroids.forEach((a,i)=>{a.rotation.x+=dt*(.04+i%3*.02);a.rotation.y+=dt*.03;});
 if(started&&!paused&&!gameOver){
  fireWait-=dt;enemyFireWait-=dt;
  const thrust=keys.has('ShiftLeft')||keys.has('ShiftRight')?1.65:1;
  const move=27*dt*thrust;
  if(keys.has('KeyA')||keys.has('ArrowLeft'))ship.position.x-=move;
  if(keys.has('KeyD')||keys.has('ArrowRight'))ship.position.x+=move;
  if(keys.has('KeyW')||keys.has('ArrowUp'))ship.position.y+=move;
  if(keys.has('KeyS')||keys.has('ArrowDown'))ship.position.y-=move;
  ship.position.x=THREE.MathUtils.clamp(ship.position.x,-37,37);ship.position.y=THREE.MathUtils.clamp(ship.position.y,-22,22);
  ship.rotation.z=THREE.MathUtils.lerp(ship.rotation.z,(keys.has('KeyA')?.28:0)+(keys.has('KeyD')?-.28:0),.08);
  ship.rotation.x=THREE.MathUtils.lerp(ship.rotation.x,(keys.has('KeyW')?.12:0)+(keys.has('KeyS')?-.12:0),.08);
  if((keys.has('Space')||keys.has('Mouse0'))&&fireWait<=0){shoot();fireWait=.16;}
  enemies.forEach((e,i)=>{e.rotation.x+=dt*.6;e.rotation.y+=dt*.9;e.position.x=e.userData.baseX+Math.sin(elapsed*.8+e.userData.phase)*5;e.position.y+=Math.sin(elapsed*1.7+e.userData.phase)*dt*2.2;});
  if(enemyFireWait<=0&&enemies.length){enemyShoot(enemies[Math.floor(Math.random()*enemies.length)]);enemyFireWait=1.25+Math.random()*1.2;}
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.position.addScaledVector(b.userData.velocity,dt);let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(b.position.distanceTo(e.position)<2.8){e.userData.hp--;hit=true;particleBurst(b.position,0x65dfff);if(e.userData.hp<=0){particleBurst(e.position,0xff5269);scene.remove(e);enemies.splice(j,1);score+=100;message('HOSTILE DISABLED · +100');}break;}}if(hit||b.position.z< -650){scene.remove(b);bolts.splice(i,1);}}
  for(let i=enemyBolts.length-1;i>=0;i--){const b=enemyBolts[i];b.position.addScaledVector(b.userData.velocity,dt);if(b.position.distanceTo(ship.position)<2.2){if(shield>0)shield=Math.max(0,shield-18);else health=Math.max(0,health-12);hud.damage.classList.add('hit');setTimeout(()=>hud.damage.classList.remove('hit'),100);particleBurst(ship.position,0xff6076);scene.remove(b);enemyBolts.splice(i,1);if(health<=0)endGame();}else if(b.position.length()>900){scene.remove(b);enemyBolts.splice(i,1);}}
  if(enemies.length===0&&!missionDone){hud.status.textContent='SECTOR CLEAR';hud.objective.textContent='SCAN THE ANOMALOUS SIGNAL';message('SECTOR CLEAR · SIGNAL SCANNER READY');}
  if(enemies.length===0&&missionDone){hud.status.textContent='MISSION COMPLETE';}
 }
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.position.addScaledVector(p.userData.velocity,dt);p.userData.life-=dt;p.material.opacity=Math.max(0,p.userData.life);if(p.userData.life<=0){scene.remove(p);particles.splice(i,1);}}
 const desired=new THREE.Vector3(ship.position.x*.28+pointerX*18,7+ship.position.y*.2-pointerY*12,ship.position.z+17);
 camera.position.lerp(desired,.045);camera.lookAt(ship.position.x*.25,ship.position.y*.2,-70);
 updateHud();renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));});
