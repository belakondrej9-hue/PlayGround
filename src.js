import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const canvas=document.getElementById('game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x090d18); scene.fog=new THREE.Fog(0x090d18,25,55);
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);

scene.add(new THREE.HemisphereLight(0xa8b8ff,0x18210f,1.7));
const sun=new THREE.DirectionalLight(0xffe7b5,2.4); sun.position.set(-10,18,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat=(c,r=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(70,70),mat(0x151a22)); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
// Roads and curb details
const roadMat=mat(0x252b34), road=new THREE.Mesh(new THREE.PlaneGeometry(70,14),roadMat); road.rotation.x=-Math.PI/2; road.position.z=2; road.receiveShadow=true; scene.add(road);
for(let i=-28;i<30;i+=5){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.09),mat(0xd1b96a)); stripe.rotation.x=-Math.PI/2; stripe.position.set(i,.012,2); scene.add(stripe)}

// Buildings
function building(x,z,w,d,h,color){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color)); b.position.set(x,h/2,z); b.castShadow=b.receiveShadow=true; scene.add(b); for(let y=2.5;y<h-1;y+=3){for(let xx=-w/2+1.4;xx<w/2;xx+=2.4){const win=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),mat(0x1d3850,.15)); win.position.set(x+xx,y,z+d/2+.01); scene.add(win)}}}
building(-15,-7,12,7,10,0x273145); building(16,-8,14,7,12,0x302a3d); building(-24,12,10,8,8,0x213047); building(22,13,12,8,9,0x26384a);

// Industrial press building
const shop=new THREE.Mesh(new THREE.BoxGeometry(13,6,9),mat(0x313745)); shop.position.set(0,3,-12); shop.castShadow=shop.receiveShadow=true; scene.add(shop);
const roof=new THREE.Mesh(new THREE.BoxGeometry(14,.5,10),mat(0x171c27)); roof.position.set(0,6.25,-12); roof.castShadow=true; scene.add(roof);
const sign=new THREE.Mesh(new THREE.BoxGeometry(7,1.15,.18),mat(0xb7c6d6)); sign.position.set(-2,4.6,-7.47); scene.add(sign);
const signCanvas=document.createElement('canvas'); signCanvas.width=512; signCanvas.height=96; const sc=signCanvas.getContext('2d'); sc.fillStyle='#b7c6d6';sc.fillRect(0,0,512,96);sc.fillStyle='#171a22';sc.font='900 48px Arial';sc.textAlign='center';sc.fillText('PAPER & CO.',256,67); const tex=new THREE.CanvasTexture(signCanvas); const signFace=new THREE.Mesh(new THREE.PlaneGeometry(7,1.15),new THREE.MeshBasicMaterial({map:tex})); signFace.position.set(-2,4.6,-7.36); scene.add(signFace);

// Alley props, fences, crates
function crate(x,z,scale=1){const c=new THREE.Mesh(new THREE.BoxGeometry(1.5*scale,1.2*scale,1.5*scale),mat(0x66543b));c.position.set(x,.6*scale,z);c.castShadow=c.receiveShadow=true;scene.add(c);const line=new THREE.Mesh(new THREE.BoxGeometry(1.55*scale,.08,1.56*scale),mat(0xa28a5d));line.position.set(x,1.18*scale,z);scene.add(line)}
crate(-7,-8,1); crate(-9,-7,.8); crate(8,-9,1.1); crate(10,-8,.8);
for(let i=-8;i<=8;i+=2){const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.4,.12),mat(0x59606a));post.position.set(i,0.7,-16);post.castShadow=true;scene.add(post)}

// Money bundles
const bundles=[];
function makeBundle(x,z){const g=new THREE.Group(); const stack=new THREE.Mesh(new THREE.BoxGeometry(.9,.18,.55),mat(0x55a96a));stack.castShadow=true;g.add(stack); const band=new THREE.Mesh(new THREE.BoxGeometry(.22,.19,.58),mat(0xd6dfbb));band.position.y=.02;g.add(band); g.position.set(x,.18,z);scene.add(g); bundles.push(g)}
makeBundle(-5,-2); makeBundle(6,-3); makeBundle(-8,5); makeBundle(9,7); makeBundle(3,10);

// Player
const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.1,4,8),mat(0xc94e50));body.position.y=1.05;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),mat(0xdda47d));head.position.y=2.08;head.castShadow=true;player.add(head);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.18,16),mat(0x11151d));hat.position.y=2.38;player.add(hat);
const bag=new THREE.Mesh(new THREE.BoxGeometry(.65,.75,.35),mat(0x25202b));bag.position.set(-.55,1,.05);bag.castShadow=true;player.add(bag);
player.position.set(0,0,8); scene.add(player);

// Police van / target
const van=new THREE.Group(); const vbody=new THREE.Mesh(new THREE.BoxGeometry(3.4,1.7,5),mat(0xe8edf2));vbody.position.y=1.5;vbody.castShadow=true;van.add(vbody); const stripe=new THREE.Mesh(new THREE.BoxGeometry(3.42,.38,5.02),mat(0x30394d));stripe.position.y=1.25;van.add(stripe); const glass=new THREE.Mesh(new THREE.BoxGeometry(2.8,.7,.05),mat(0x1a2635));glass.position.set(0,2.1,2.52);van.add(glass); for(const x of [-1.2,1.2])for(const z of [-1.6,1.6]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.3,12),mat(0x111318));w.rotation.z=Math.PI/2;w.position.set(x,.5,z);van.add(w)} van.position.set(-14,0,-2); van.visible=false; scene.add(van);

// Street lamps
for(const x of [-11,11]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,4.8,8),mat(0x2d3440));pole.position.set(x,2.4,-6);scene.add(pole);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.18,12,8),new THREE.MeshBasicMaterial({color:0xfff0bd}));bulb.position.set(x,4.75,-6);scene.add(bulb)}

let keys={}, joystick={x:0,y:0}, sprint=false, started=false, cash=0, time=120, heat=0, collected=0;
const clock=new THREE.Clock();
addEventListener('keydown',e=>keys[e.key.toLower]=true); addEventListener('keyup',e=>keys[e.key.toLower]=false);

const joy=document.getElementById('joystick'),knob=document.getElementById('knob');
function joyMove(e){const r=joy.getBoundingClientRect(),p=e.touches?e.touches[0]:e;let x=p.clientX-(r.left+r.width/2),y=p.clientY-(r.top+r.height/2);const m=Math.hypot(x,y),lim=38;if(m>lim){x=x/m*lim;y=y/m*lim}joystick.x=x/lim;joystick.y=y/lim;knob.style.transform=`translate(${x}px,${y}px)`}
joy.addEventListener('touchstart',e=>{e.prevent; joyMove(e)},{passive:false});joy.addEventListener('touchmove',e=>{e.prevent;joyMove(e)},{passive:false});joy.addEventListener('touchend',()=>{joystick.x=joystick.y=0;knob.style.transform='translate(0,0)'});
const actionBtn=document.getElementById('action'); actionBtn.addEventListener('pointerdown',e=>{e.preventDefault();act()});
document.getElementById('interact').addEventListener('click',act);
document.getElementById('sprint').addEventListener('pointerdown',()=>sprint=true);document.getElementById('sprint').addEventListener('pointerup',()=>sprint=false);
document.getElementById('startBtn').addEventListener('click',()=>{started=true;document.getElementById('start').style.display='none';lastTime=clock.getElapsedTime()});

let lastTime=0, toastTimer;
function toast(text){const t=document.getElementById('toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),900)}
function act(){
  let nearest=null,dist=99;
  bundles.forEach(b=>{const d=b.position.distanceTo(player.position);if(d<dist&&b.visible){dist=d;nearest=b}});
  if(nearest){nearest.visible=false;collected++;cash+=250;document.getElementById('cash').textContent='$'+cash.toLocaleString();toast('NICE! +$250');document.getElementById('jobText').textContent=`Collect ${Math.max(0,5-collected)} more cash bundles`;heat=Math.min(100,heat+12);updateHeat();if(collected>=5){document.getElementById('jobTitle').textContent='Escape route';document.getElementById('jobText').textContent='Reach the getaway van';van.visible=true}}
}
function updateHeat(){document.getElementById('heatFill').style.width=heat+'%';document.getElementById('heatText').textContent=heat<35?'LOW':heat<75?'MED':'HIGH'}

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 if(started){let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joystick.x;let mz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joystick.y;
  const len=Math.hypot(mx,mz);if(len>.1){mx/=len;mz/=len;const speed=sprint?8:5.2;player.position.x+=mx*speed*dt;player.position.z+=mz*speed*dt;player.rotation.y=Math.atan2(mx,mz);player.position.x=THREE.MathUtils.clamp(player.position.x,-25,25);player.position.z=THREE.MathUtils.clamp(player.position.z,-17,14)}
  heat=Math.max(0,heat-dt*.9);updateHeat();
  const now=clock.getElapsedTime();if(now-lastTime>=1){lastTime=now;time--;const m=Math.floor(time/60),s=time%60;document.getElementById('time').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');if(time<=0&&started){started=false;document.getElementById('start').style.display='flex';document.querySelector('.card h1').innerHTML='JOB<span>FAILED</span>';document.getElementById('startBtn').textContent='TRY AGAIN'}}
 }
 const target=new THREE.Vector3(player.position.x,4.5,player.position.z+9);camera.position.lerp(target,.075);camera.lookAt(player.position.x,1,player.position.z-2);
 let nearest=99;bBundles={};bundles.forEach(b=>{if(b.visible)nearest=Math.min(nearest,b.position.distanceTo(player.position))});document.getElementById('interact').style.display=nearest<1.8?'block':'none';
 const objective=collected>=5?van.position:new THREE.Vector3(0,0,-11);const dist=player.position.distanceTo(objective);document.getElementById('objectiveDistance').textContent=Math.max(1,Math.round(dist))+' M';document.getElementById('objectiveText').textContent=collected>=5?'GET TO THE VAN':'GET TO THE PRESS';
 if(collected>=5&&dist<3){started=false;toast('ESCAPED! +$1,250');document.getElementById('objectiveText').textContent='JOB COMPLETE';}
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHeat(); animate();
