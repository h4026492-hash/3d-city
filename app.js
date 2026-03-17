// ----------------------------
// THREE JS CITY
// ----------------------------

console.log("APP STARTED");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000814);
scene.fog = new THREE.Fog(0x000814,50,300);

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth/window.innerHeight,
0.1,
1000
);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth,window.innerHeight);
document.body.appendChild(renderer.domElement);

// ensure the renderer canvas is visible and sits behind UI canvases
renderer.domElement.style.position = "absolute";
renderer.domElement.style.top = "0";
renderer.domElement.style.left = "0";
renderer.domElement.style.zIndex = "1";

camera.position.set(60,60,60);
camera.lookAt(0,0,0);

// lights

const ambient = new THREE.AmbientLight(0x404040,2);
scene.add(ambient);

const light = new THREE.PointLight(0xffffff,2);
light.position.set(20,40,20);
scene.add(light);

// ground

const ground = new THREE.Mesh(
new THREE.PlaneGeometry(400,400),
new THREE.MeshStandardMaterial({color:0x111111})
);

ground.rotation.x = -Math.PI/2;
scene.add(ground);

// roads

function createRoad(x,z,length,rotation){

const road = new THREE.Mesh(
new THREE.BoxGeometry(length,0.1,4),
new THREE.MeshStandardMaterial({color:0x333333})
);

road.position.set(x,0.05,z);
road.rotation.y = rotation;

scene.add(road);

}

for(let i=-80;i<=80;i+=20){

createRoad(i,0,160,Math.PI/2);
createRoad(0,i,160,0);

}

// add street lights at grid intersections
for(let i=-80;i<=80;i+=20){
	const streetLight = new THREE.PointLight(0x00ffff,1.5,30);
	streetLight.position.set(i,10,0);
	scene.add(streetLight);

	const streetLight2 = new THREE.PointLight(0x00ffff,1.5,30);
	streetLight2.position.set(0,10,i);
	scene.add(streetLight2);
}

// buildings

function createBuilding(x,z){

const height = Math.random()*30+5;

const building = new THREE.Mesh(

new THREE.BoxGeometry(6,height,6),

new THREE.MeshStandardMaterial({
	color:0x0a2f2f,
	metalness:0.7,
	roughness:0.2,
	emissive:0x00ffff,
	emissiveIntensity:0.25
})

);

building.position.set(x,height/2,z);

scene.add(building);

}

for(let i=0;i<100;i++){

let x=(Math.random()-0.5)*160;
let z=(Math.random()-0.5)*160;

createBuilding(x,z);

}

// car

const car = new THREE.Mesh(

new THREE.BoxGeometry(3,1.5,6),
new THREE.MeshStandardMaterial({color:0xff0000})

);

car.position.set(-70,1,0);

scene.add(car);

// particles

const particlesGeometry = new THREE.BufferGeometry();

const particleCount = 1500;

const positions = [];

for(let i=0;i<particleCount;i++){

positions.push((Math.random()-0.5)*200);
positions.push(Math.random()*80);
positions.push((Math.random()-0.5)*200);

}

particlesGeometry.setAttribute(
"position",
new THREE.Float32BufferAttribute(positions,3)
);

const particlesMaterial = new THREE.PointsMaterial({
color:0xffffff,
size:0.6
});

const particleSystem = new THREE.Points(
particlesGeometry,
particlesMaterial
);

scene.add(particleSystem);

// lightning effect

function lightning(x,z){

const bolt = new THREE.Mesh(

new THREE.CylinderGeometry(0.1,0.1,20),

new THREE.MeshBasicMaterial({color:0x00ffff})

);

bolt.position.set(x,10,z);

scene.add(bolt);

setTimeout(()=>{

scene.remove(bolt);

},200);

}

// animation

function animate(){

requestAnimationFrame(animate);

// visual test: slowly rotate the whole scene so we can confirm rendering
scene.rotation.y += 0.002;

car.position.x+=0.5;

if(car.position.x>70){

car.position.x=-70;

}

// camera orbit motion for cinematic view
const time = Date.now()*0.0003;
camera.position.x = Math.sin(time)*120;
camera.position.z = Math.cos(time)*120;
camera.lookAt(0,0,0);

renderer.render(scene,camera);

}

animate();

// resize

window.addEventListener("resize",()=>{

camera.aspect=window.innerWidth/window.innerHeight;
camera.updateProjectionMatrix();

renderer.setSize(window.innerWidth,window.innerHeight);

});

// ----------------------------
// HAND TRACKING (minimal verified version)
// ----------------------------

const video = document.getElementById("video");

const hands = new Hands({
	locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
	maxNumHands: 2,
	modelComplexity: 1,
	minDetectionConfidence: 0.5,
	minTrackingConfidence: 0.5
});

hands.onResults((results) => {

	if (!results.multiHandLandmarks) return;

	results.multiHandLandmarks.forEach(hand => {

		console.log("HAND DETECTED");

		const palm = hand[0];

		const x = (palm.x - 0.5) * 160;
		const z = (palm.y - 0.5) * 160;

		lightning(x, z);

	});

});

async function startCamera(){

	const stream = await navigator.mediaDevices.getUserMedia({ video: true });

	video.srcObject = stream;

	video.onloadedmetadata = () => {
		video.play();
		detect();
	};

}

async function detect(){

	await hands.send({ image: video });

	requestAnimationFrame(detect);

}

startCamera();

