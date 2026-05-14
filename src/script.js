import './style.css'
import * as THREE from 'three';

import ThreeGlobe from "three-globe";

import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import {CSS2DRenderer, CSS2DObject} from 'three/examples/jsm/renderers/CSS2DRenderer.js'

import countries from "./files/continents.json";
import customdata from "./files/customdata.json"
import csvjson from "./files/csvjson.json";

import earthdark from "./files/earth-dark.png";
import nightsky from "./files/night-sky2.png";

import TWEEN from "tween";

//Before starting, I check from which device it is accessed

let isMobile = window.innerWidth < 768;
let isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

//Declaration of all global variables

let cameraPositionZ;

var renderer, camera, scene, controls;

let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;
var Globe;

const groupGlobe = new THREE.Group();
const groupText = new THREE.Group();
const groupTextOrigin = new THREE.Group();

const groupArea = new THREE.Group();
groupArea.visible = false;

const groupArea2 = new THREE.Group();
groupArea2.visible = false;

let coloring = false;

let group;
let labelRenderer;
let labelRendererOrigin;
//let p;
let cPointLabel;
let cPointLabelOrigin;

let textReady = false;

const particlesData = [];
let particlePositions;
let positions, colors;
let particles;
let pointCloud;
let positionsfirst=[];
let linesMesh;
const clock=new THREE.Clock();
var bb=new THREE.Vector3();
const maxParticleCount = 800;
let particleCount = 400;
const r = 400;
const rHalf = r / 2;
const radian=Math.PI/180;

let xyz = new THREE.Vector3();

let ready = false;

const effectController = {
  speed:0.5,
  showDots: true,
  showLines: true,
  minDistance: 150,
  limitConnections: false,
  maxConnections: 20,
  particleCount: 500
};

const geometryObject = new THREE.SphereGeometry(1, 32, 16);
const materialObject = new THREE.MeshBasicMaterial({ color: 0x9dd913  });

//Place origin tooltip
function placeObjectOnPlanetOrigin(name, lat, lon, flag, countryname, ipaddress, protocol) {

  const object = new THREE.Mesh(geometryObject, materialObject);
  object.name = name;
  var latRad = lat * (Math.PI / 180);
  var lonRad = -lon * (Math.PI / 180);
  object.position.set(
      Math.cos(latRad) * Math.cos(lonRad) * 100,
      Math.sin(latRad) * 100,
      Math.cos(latRad) * Math.sin(lonRad) * 100
  );
  
  object.rotation.set(0.0, -lonRad, latRad - Math.PI * 0.5);

  labelRendererOrigin = new CSS2DRenderer();
  labelRendererOrigin.setSize(window.innerWidth, window.innerHeight);
  labelRendererOrigin.domElement.style.position = 'absolute';
  labelRendererOrigin.domElement.style.top = '0px';
  labelRendererOrigin.domElement.style.pointerEvents = 'none';
  labelRendererOrigin.domElement.className="mainTooltip2";
  document.body.appendChild(labelRendererOrigin.domElement);

  let p = document.createElement('p');
  p.setAttribute('style', 'white-space: pre-line;');
  p.className = 'tooltip2 show2';
  p.textContent = countryname + "\r\n";
  p.textContent += ipaddress + "\r\n";
  p.textContent += protocol;

  let img = document.createElement('img');
  img.className = 'flag2';
  img.src="Countries/" + flag;
  
  let cont = document.createElement('div');
  cont.className = 'cont2';
  cont.appendChild(img);
  cont.appendChild(p);
      
  let pContainer = document.createElement('div');
  pContainer.appendChild(cont);

  cPointLabelOrigin = new CSS2DObject(pContainer);
  cPointLabelOrigin.position.set(Math.cos(latRad) * Math.cos(lonRad) * 100, Math.sin(latRad) * 100, Math.cos(latRad) * Math.sin(lonRad) * 100);
  
  groupTextOrigin.add(cPointLabelOrigin);

  //labelRendererOrigin.domElement.classList.add("fade2", "in2");

}

//This function determines where on the globe the target is, make tooltip and add wave effect
function placeObjectOnPlanet(name, lat, lon, flag, countryname, ipaddress, protocol) {

    const object = new THREE.Mesh(geometryObject, materialObject);
    object.name = name;
    var latRad = lat * (Math.PI / 180);
    var lonRad = -lon * (Math.PI / 180);
    object.position.set(
        Math.cos(latRad) * Math.cos(lonRad) * 100,
        Math.sin(latRad) * 100,
        Math.cos(latRad) * Math.sin(lonRad) * 100
    );
    
    object.rotation.set(0.0, -lonRad, latRad - Math.PI * 0.5);

    const loader = new GLTFLoader();
    loader.load('output.glb',
      function ( gltf ) {
        
        gltf.scene.position.set(
          Math.cos(latRad) * Math.cos(lonRad) * 100,
          Math.sin(latRad) * 100,
          Math.cos(latRad) * Math.sin(lonRad) * 100
        );
      
        gltf.scene.rotation.set(0.0, -lonRad, latRad - Math.PI * 0.5);
        gltf.scene.name = "area1";

        groupArea.add( gltf.scene );

      }
    );

    const loader2 = new GLTFLoader();
    loader2.load('output2.glb',
      function ( gltf ) {
        // get the mesh
        const mesh = gltf.scene.children[0];

        // get the material and change its color
        const material = mesh.material;
        material.color.set('#ff0000'); // set the color to red
        
        gltf.scene.position.set(
          Math.cos(latRad) * Math.cos(lonRad) * 100,
          Math.sin(latRad) * 100,
          Math.cos(latRad) * Math.sin(lonRad) * 100
        );
      
        gltf.scene.rotation.set(0.0, -lonRad, latRad - Math.PI * 0.5);
        gltf.scene.name = "area2";
        groupArea2.add( gltf.scene );

      }
    );

    labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.pointerEvents = 'none';
    labelRenderer.domElement.className="mainTooltip";
    document.body.appendChild(labelRenderer.domElement);

    let p = document.createElement('p');
    p.setAttribute('style', 'white-space: pre-line;');
    p.className = 'tooltip show';
    p.textContent = countryname + "\r\n";
    p.textContent += ipaddress + "\r\n";
    p.textContent += protocol;

    let img = document.createElement('img');
    img.className = 'flag';
    img.src="Countries/" + flag;
    
    let cont = document.createElement('div');
    cont.className = 'cont';
    cont.appendChild(img);
    cont.appendChild(p);
        
    let pContainer = document.createElement('div');
    pContainer.appendChild(cont);

    cPointLabel = new CSS2DObject(pContainer);
    cPointLabel.position.set(Math.cos(latRad) * Math.cos(lonRad) * 100, Math.sin(latRad) * 100, Math.cos(latRad) * Math.sin(lonRad) * 100);
    
    groupText.add(cPointLabel);

}

//Transferring radial coordinates to the Decart coordinate system
function radialToDecart(lat, lon, radius) {
    var latRad = lat * (Math.PI / 180);
    var lonRad = -lon * (Math.PI / 180);
    xyz.set(
        Math.cos(latRad) * Math.cos(lonRad) * radius,
        Math.sin(latRad) * radius,
        Math.cos(latRad) * Math.sin(lonRad) * radius
    );
    return xyz;
}

//The most demanding function, connecting two points on the globe with a curve, gradient effect is developed with shader
function makeCurve(name1, lat1, lon1, name2, lat2, lon2) {
    
    let points = [];

    let v1 = new THREE.Vector3();
    let v2 = new THREE.Vector3();

    v1.set(radialToDecart(lat1, lon1, 100).x, radialToDecart(lat1, lon1, 100).y, radialToDecart(lat1, lon1, 100).z);
    v2.set(radialToDecart(lat2, lon2, 100).x, radialToDecart(lat2, lon2, 100).y, radialToDecart(lat2, lon2, 100).z);

    for (let i = 0; i <= 20; i++) {
        let p = new THREE.Vector3().lerpVectors(v1, v2, i / 20);
        p.normalize();
        p.multiplyScalar(100 + 15 * Math.sin(Math.PI * i / 20));
        points.push(p);
    }

    let path = new THREE.CatmullRomCurve3(points);

    const geometryCurve = new THREE.TubeBufferGeometry(path, 40, 0.25, 8, false);
    
    var materialCurve = new THREE.ShaderMaterial({
      uniforms: {
        color1: {
          value: new THREE.Color("#9dd913")
        },
        color2: {
          value: new THREE.Color("#ffffff")
        }
      },
      vertexShader: `
        varying vec2 vUv;
    
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
      
        varying vec2 vUv;
        
        void main() {
          
          gl_FragColor = vec4(mix(color1, color2, vUv.y), 1.0);
        }
      `,
      wireframe: true
    });

    const lineMain = new THREE.Mesh(geometryCurve, materialCurve);
    //scene.add(line);

    animateLineDrawing(lineMain, 3);
    
}

//Function to animate the arc removal
function animateLineUndrawing(lineMain, maxUn, delay){
  let nStart = 0;
  let nEnd = maxUn;
  let lineTo = {val: nStart};
  let drawRange = lineMain.geometry.drawRange;

  new TWEEN.Tween(lineTo)
    .to({val: nEnd}, 1500)
    .delay(500 * delay)
    .onUpdate(()=>{
      let drawCount = Math.round(maxUn - lineTo.val);
      drawRange.count = drawCount;
      drawRange.start = maxUn - drawCount;
      lineMain.geometry.drawRange = drawRange;

      renderer.render(scene, camera);
    })
    .onComplete(()=>{
      //console.log("the end");
      coloring = false;
      groupArea.visible = false;
      groupArea2.visible = false;

      const area1 = scene.getObjectByName('area1');
      groupArea.remove( area1 );

      const area2 = scene.getObjectByName('area2');
      groupArea2.remove( area2 );
         
      labelRenderer.domElement.classList.remove("in");
      labelRenderer.domElement.classList.add("fade", "out");

      setTimeout(function(){
        while (groupText.children.length > 0) {
          groupText.remove(groupText.children[0]);
        }
      }, 1000);
      

    })
    .start();
}

//Function to animate drawing arc
function animateLineDrawing(lineMain, delay){
  let nEnd = 0;
  let nMax;
  let nStep = 5;
  let geometry = lineMain.geometry;
  nMax = geometry.attributes.position.count*6;
  let lineTo = {val: nEnd};
  new TWEEN.Tween(lineTo)
      .to({val: nMax}, 1000)
      .delay(1000 * delay)
      .onStart(()=>{
        groupGlobe.add(lineMain);
        setTimeout(function(){
          labelRendererOrigin.domElement.classList.add("fade2", "in2");
        }, 200);
        
      })
      .onUpdate(()=>{
        lineMain.geometry.setDrawRange( 0, lineTo.val );
        renderer.render(scene, camera);
      })
      .onComplete(()=>{
          coloring = true;
          groupArea.visible = true;
          setTimeout(function(){
            groupArea2.visible = true;
          },300);
                              
          labelRenderer.domElement.classList.add("fade", "in");
          animateLineUndrawing(lineMain, nMax, 0.5);

          labelRendererOrigin.domElement.classList.remove("in2");
          labelRendererOrigin.domElement.classList.add("fade2", "out2");

          setTimeout(function(){
            while (groupTextOrigin.children.length > 0) {
              groupTextOrigin.remove(groupTextOrigin.children[0]);
            }
          }, 1000);
      })
      
      .start();
}

//Main function for Three.js and renderning globe with GLlobe.gl
function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  //renderer.outputEncoding = THREE.sRGBEncoding;
  document.body.appendChild(renderer.domElement);

  scene = new THREE.Scene();

  var ambientLight = new THREE.AmbientLight(0xffffff, 1)
  scene.add(ambientLight);
  
  camera = new THREE.PerspectiveCamera();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (isMobile) {
    cameraPositionZ = 600;
  } else if (isTablet) {
    cameraPositionZ = 400;
  } else {
    cameraPositionZ = 300;
  }
  camera.position.x=0
  camera.position.y=0
  camera.position.z = cameraPositionZ;
  

  scene.add(camera);

  scene.add(groupGlobe);
  scene.add(groupText);
  scene.add(groupTextOrigin);
  
  scene.add(groupArea);
  scene.add(groupArea2);

  var loader = new THREE.TextureLoader();
  loader.load( nightsky, function ( texture ) {

    var geometryBG = new THREE.SphereGeometry( 600, 20, 20 );

    var materialBG = new THREE.MeshBasicMaterial( { map: texture, side: THREE.DoubleSide } );
    var meshBG = new THREE.Mesh( geometryBG, materialBG );
    scene.add( meshBG );

  });

  controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;
  controls.enablePan = false;
  if (isMobile) {
    controls.minDistance = 5780;
    controls.maxDistance = 700;
  } else if (isTablet) {
    
    controls.minDistance = 380;
    controls.maxDistance = 500;
  } else {
    
    controls.minDistance = 280;
    controls.maxDistance = 400;
  }
  

  window.addEventListener("resize", onWindowResize, false);
  
  Globe = new ThreeGlobe({
    waitForGlobeReady: true,
    animateIn: true,
    
  })
 
  .globeImageUrl(earthdark)   
  .hexPolygonsData(countries.features)

  .hexPolygonResolution(3)
  .hexPolygonMargin(0.2)

  .hexPolygonColor((e) => {
    
    return e.properties.isGlow ? "#9dd913" : "#8E8E8E";
  })

  .atmosphereAltitude(0.16)
  .showAtmosphere(true)
  .atmosphereColor("#8E8E8E")

  Globe.rotation.y = Math.PI / 2;
 
  const globeMaterial = Globe.globeMaterial();
  globeMaterial.color = new THREE.Color(0x000000);
  globeMaterial.emissive = new THREE.Color(0x09000f);
  globeMaterial.emissiveIntensity = 0.1;
  globeMaterial.shininess = 0.7;

  scene.add(Globe);
}

//It combines the above functions for drawing arcs, their animation and connecting points on the globe. We call this function when reading json
function makeFullConnection(order, nameOfStartCity, latOfStartCity, lonOfStartCity, nameOfTargetCity, latOfTargetCity, lonOfTargetCity, targetCountry, srcOfFlag, ip, protocols, latOfOriginCity, lonOfOriginCity, srcOfOriginFlag, originCountry, ipOrigin, protocolsOrigin ){
  setTimeout(function(){
    makeCurve(nameOfStartCity, latOfStartCity, lonOfStartCity, nameOfTargetCity, latOfTargetCity, lonOfTargetCity);
    placeObjectOnPlanet(nameOfTargetCity, latOfTargetCity, lonOfTargetCity, srcOfFlag, targetCountry, ip, protocols);
    
    placeObjectOnPlanetOrigin("", latOfOriginCity, lonOfOriginCity, srcOfOriginFlag, originCountry, ipOrigin, protocolsOrigin);
  },order * 1000);
};

//Function for animating a neural network
function initNeo()
{
  group = new THREE.Group();
	scene.add(group);
  
  const segments = maxParticleCount * maxParticleCount;

  positions = new Float32Array( segments * 3 );
  colors = new Float32Array( segments * 3 );

  const pMaterial = new THREE.PointsMaterial( {
    color: 0xFFFFFF,
    size: 4,
    blending: THREE.AdditiveBlending,
    transparent: true,
    sizeAttenuation: false,
    opacity: 0.6
  } );

  particles = new THREE.BufferGeometry();
	particlePositions = new Float32Array( maxParticleCount * 3 );

  for ( let i = 0; i < maxParticleCount; i ++ ) {

    bb.set((0.5-Math.random()),(0.5-Math.random()),(0.5-Math.random()));
    bb.normalize();
    positionsfirst[ i * 3 ]=particlePositions[ i * 3 ] = bb.x*500;
    positionsfirst[ i * 3 +1]=particlePositions[ i * 3 + 1 ] =  bb.y*500;
    positionsfirst[ i * 3 +2]=particlePositions[ i * 3 + 2 ] =  bb.z*500;
    particlePositions[ i * 3 ]=particlePositions[ i * 3+1 ]=particlePositions[ i * 3+2 ]=0;

    particlesData.push( {
    velocity: new THREE.Vector3(0.5-Math.random(), 0.5-Math.random(), 0.5-Math.random() ),
    numConnections: 0
    } );

  }

  particles.setDrawRange( 0, particleCount );
  particles.setAttribute( 'position', new THREE.BufferAttribute( particlePositions, 3 ).setUsage( THREE.DynamicDrawUsage ) );

  pointCloud = new THREE.Points( particles, pMaterial );
  group.add( pointCloud );
  
  group.scale.set(1, 1, 1);

  const targetScale = new THREE.Vector3(0.22, 0.22, 0.22);

  const tween = new TWEEN.Tween(group.scale)
    .to(targetScale, 3000)
    .easing(TWEEN.Easing.Linear.None);

  tween.start();

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute( 'position', new THREE.BufferAttribute( positions, 3 ).setUsage( THREE.DynamicDrawUsage ) );
  geometry.setAttribute( 'color', new THREE.BufferAttribute( colors, 3 ).setUsage( THREE.DynamicDrawUsage ) );

  geometry.computeBoundingSphere();

  geometry.setDrawRange( 0, 0 );

  const material = new THREE.LineBasicMaterial( {
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.6
  } );

  linesMesh = new THREE.LineSegments( geometry, material );
  group.add( linesMesh );

}

//Function that helps the render to be good on all screen sizes
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if(labelRenderer){
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
  }
  if(labelRendererOrigin){
    labelRendererOrigin.setSize(window.innerWidth, window.innerHeight);
  }
  
  
}

//Necessary function in Three.js in order for the animation to work, render 60 frames in sec
function animate() {
  TWEEN.update();
  Globe.rotation.y +=0.001;
  groupGlobe.rotation.y +=0.001;
  groupText.rotation.y +=0.001;
  groupTextOrigin.rotation.y +=0.001;
  groupArea.rotation.y +=0.001;
  groupArea2.rotation.y +=0.001;
  
  if(labelRenderer){
    labelRenderer.render(scene, camera);
  }

  if(labelRendererOrigin){
    labelRendererOrigin.render(scene, camera);
  }

  camera.lookAt(scene.position);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);

  let vertexpos = 0;
	let colorpos = 0;
	let numConnected = 0;

  var timer=clock.getElapsedTime();

  for ( let i = 0; i < particleCount; i ++ )
    particlesData[ i ].numConnections = 0;

    for ( let i = 0; i < particleCount; i ++ ) {

      const particleData = particlesData[ i ];

      positionsfirst[i * 3 +1]=(positionsfirst[ i * 3 +1]+particleData.velocity.y*effectController.speed)%360;
      positionsfirst[i * 3 +2]=(positionsfirst[ i * 3 +2]+particleData.velocity.z*effectController.speed)%360;


      let angle_y=positionsfirst[i * 3 +1];
      let angle_z=positionsfirst[i * 3 +2];

                 
      particlePositions[ i * 3 ]=(Math.cos((-angle_y-90)*radian)*(Math.sin(angle_z*radian)))*500;
      particlePositions[ i * 3 +1]=(Math.cos(angle_z*radian))*500;
      particlePositions[ i * 3 +2]=(Math.sin((-angle_y-90)*radian)*(Math.sin(angle_z*radian)))*500;

      if ( effectController.limitConnections && particleData.numConnections >= effectController.maxConnections )
        continue;

      for ( let j = i + 1; j < particleCount; j ++ ) {

        const particleDataB = particlesData[ j ];
        if ( effectController.limitConnections && particleDataB.numConnections >= effectController.maxConnections )
          continue;

        const dx = particlePositions[ i * 3 ] - particlePositions[ j * 3 ];
        const dy = particlePositions[ i * 3 + 1 ] - particlePositions[ j * 3 + 1 ];
        const dz = particlePositions[ i * 3 + 2 ] - particlePositions[ j * 3 + 2 ];
        const dist = Math.sqrt( dx * dx + dy * dy + dz * dz );

        if ( dist < effectController.minDistance ) {

          particleData.numConnections ++;
          particleDataB.numConnections ++;

          const alpha = 1.0 - dist / effectController.minDistance;

          positions[ vertexpos ++ ] = particlePositions[ i * 3 ];
          positions[ vertexpos ++ ] = particlePositions[ i * 3 + 1 ];
          positions[ vertexpos ++ ] = particlePositions[ i * 3 + 2 ];

          positions[ vertexpos ++ ] = particlePositions[ j * 3 ];
          positions[ vertexpos ++ ] = particlePositions[ j * 3 + 1 ];
          positions[ vertexpos ++ ] = particlePositions[ j * 3 + 2 ];

          colors[ colorpos ++ ] = alpha;
          colors[ colorpos ++ ] = alpha;
          colors[ colorpos ++ ] = alpha;

          colors[ colorpos ++ ] = alpha;
          colors[ colorpos ++ ] = alpha;
          colors[ colorpos ++ ] = alpha;

          numConnected ++;

        }

      }

    }

    linesMesh.geometry.setDrawRange( 0, numConnected * 2 );
    linesMesh.geometry.attributes.position.needsUpdate = true;
    linesMesh.geometry.attributes.color.needsUpdate = true;

    pointCloud.geometry.attributes.position.needsUpdate = true;

}

init();
initNeo();
onWindowResize();
animate();

//makeFullConnection(1, "Tokyo", 35.6828387, 139.7594549, "Paris", 48.8588897, 2.320041,"FRANCE", "fr.svg", "123.456.789.444", "HTTP");
//makeFullConnection(10, "Tokyo", 35.6828387, 139.7594549, "NYC", 40.730610, -73.935242, "USA", "us.svg", "123.456.789.444", "HTTP");
let sumOfTime = 0;

/*customdata.forEach(item => {
    sumOfTime += item.order;
});

function readFromJSON(){
  customdata.forEach(item => {
    makeFullConnection(item.order, item.nameOfStartCity, item.latOfStartCity, item.lonOfStartCity, item.nameOfTargetCity, item.latOfTargetCity, item.lonOfTargetCity, item.targetCountry, item.srcOfFlag, item.ip, item.protocols);
  });
}

console.log(sumOfTime * 1000);

setInterval(function(){
  readFromJSON();
}, sumOfTime * 1000 +5000);*/

//reading all from json, and call function for every object in json. I left the code commented out above, if we need to change the logic because there are two ways to call the json, it depends on its length
function readFromJSON(){
  csvjson.forEach(item => {
    
    makeFullConnection((item.id - 9750)*9, item.countryname_, item.latitude_, item.longitude_, item.t_countryname_, item.t_latitude_, item.t_longitude_, item.t_countryname_, item. t_countryshortname_+'.svg', item.t_ipaddress_, item.t_protocol_, item.latitude_, item.longitude_, item.countryshortname_ + ".svg", item.countryname_, item.ipaddress_, item.protocol_);
  });
}

readFromJSON();