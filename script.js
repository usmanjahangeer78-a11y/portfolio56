(function(){
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var canvas = document.getElementById('c');
var renderer = new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
var scene = new THREE.Scene();
var dark = true;
var bgHex = dark ? 0x0d1233 : 0xe9ecff;
scene.fog = new THREE.Fog(bgHex, 20, 60);
var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
var PINK=0xff4fa3, AQUA=0x5ef2e0, LEN=130;

function wire(geo,color,x,y,z){
  var m = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:color,wireframe:true}));
  m.position.set(x,y,z); scene.add(m); return m;
}
function solid(geo,color,x,y,z){
  var m = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:color,roughness:.35,metalness:.4}));
  m.position.set(x,y,z); scene.add(m); return m;
}
scene.add(new THREE.AmbientLight(0xffffff,.5));
var pl = new THREE.PointLight(0xffffff,1.2,80); scene.add(pl);

/* ---- The laptop ---- */
var metal = new THREE.MeshStandardMaterial({color:0xb9bfd8,roughness:.3,metalness:.85});
var dkMat = new THREE.MeshStandardMaterial({color:0x151a3d,roughness:.6,metalness:.2});
var laptop = new THREE.Group(); scene.add(laptop);
var base = new THREE.Mesh(new THREE.BoxGeometry(4,.14,2.8),metal); laptop.add(base);
var keys = new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.04,.2),dkMat,70), m4=new THREE.Matrix4(), ki=0;
for(var r=0;r<5;r++)for(var c=0;c<14;c++){m4.setPosition(-1.69+c*.26,.09,-1.05+r*.25);keys.setMatrixAt(ki++,m4);}
laptop.add(keys);
var pad = new THREE.Mesh(new THREE.BoxGeometry(1.2,.02,.6),dkMat); pad.position.set(0,.08,1.0); laptop.add(pad);
var lid = new THREE.Group(); lid.position.set(0,.07,-1.4); laptop.add(lid);
var shell = new THREE.Mesh(new THREE.BoxGeometry(4,.1,2.8),metal); shell.position.set(0,.05,1.4); lid.add(shell);
var bezel = new THREE.Mesh(new THREE.BoxGeometry(3.8,.02,2.6),dkMat); bezel.position.set(0,-.005,1.4); lid.add(bezel);
var sc = document.createElement('canvas'); sc.width=640; sc.height=416;
var sx = sc.getContext('2d'), tex = new THREE.CanvasTexture(sc);
var screen = new THREE.Mesh(new THREE.PlaneGeometry(3.7,2.4),new THREE.MeshBasicMaterial({map:tex}));
screen.rotation.x=Math.PI/2; screen.position.set(0,-.02,1.4); lid.add(screen);
var glow = new THREE.PointLight(0xff4fa3,1.4,12); scene.add(glow);
var key = new THREE.DirectionalLight(0xffffff,1); key.position.set(3,6,6); scene.add(key);

/* Screen content changes with each section */
var SCREENS=[
 ['Usman Jahangeer','Frontend Developer','Creative Developer','Scroll to explore'],
 ['About','IUB Software Engineering','student from Bahawalpur'],
 ['Frontend','HTML5  CSS3  JavaScript','React.js  Tailwind CSS'],
 ['Creative Dev','GSAP  Scroll animations','Interactive UI  3D web'],
 ['Tools','VS Code  Git & GitHub','Figma'],
 ['Contact','Bahawalpur, Pakistan','Let’s work together']
];
var shown=-1;
function drawScreen(i){
  var g=sx.createLinearGradient(0,0,640,416);g.addColorStop(0,'#1a2160');g.addColorStop(1,'#3a1650');
  sx.fillStyle=g;sx.fillRect(0,0,640,416);
  ['#ff4fa3','#ffd166','#5ef2e0'].forEach(function(c,k){sx.fillStyle=c;sx.beginPath();sx.arc(24+k*24,24,7,0,7);sx.fill();});
  var L=SCREENS[i];
  sx.fillStyle='#eef0ff';sx.font='700 46px Syne, system-ui, sans-serif';sx.fillText(L[0],36,120);
  sx.font='400 28px Instrument Sans, system-ui, sans-serif';
  for(var n=1;n<L.length;n++){sx.fillStyle=n%2?'#5ef2e0':'#a9b0e0';sx.fillText(L[n],36,170+n*52);}
  sx.fillStyle='#ff4fa3';sx.fillRect(36,380,120+i*60,6);
  tex.needsUpdate=true;
}

/* Pose per scroll stop: progress, x, y, z, spinY, tiltX, lid angle, scale */
var K=[
 [0,   2.8,-.2,0, -.6, .15, 0,   1],
 [.2, -2.8,-.2,0,  .5, .1,  1.85,1],
 [.4,  2.8, .1,0, -.9, .25, 1.85,1.05],
 [.6, -2.8,-.2,0, 5.6, .1,  1.85,1],
 [.8,  2.8,-.4,0,-.3, .95, 1.6, 1.05],
 [1,   0,   -.3,1.5, 0, .05, 1.85,1.25]
];
function pose(p){
  var i=0;while(i<K.length-2&&p>K[i+1][0])i++;
  var a=K[i],b=K[i+1],t=Math.min(1,Math.max(0,(p-a[0])/(b[0]-a[0])));t=t*t*(3-2*t);
  var o=[];for(var j=1;j<8;j++)o.push(a[j]+(b[j]-a[j])*t);return o;
}

/* Stars */
var N=900, pos=new Float32Array(N*3);
for(var k=0;k<N;k++){pos[k*3]=(Math.random()-.5)*50;pos[k*3+1]=(Math.random()-.5)*30;pos[k*3+2]=8-Math.random()*50;}
var sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
var stars=new THREE.Points(sg,new THREE.PointsMaterial({color:dark?0xffffff:0x141a4a,size:.1}));
scene.add(stars);

function resize(){
  var w=innerWidth,h=innerHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.fov=w<700?55:45;
  camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();

var secs=[].slice.call(document.querySelectorAll('section'));
var bar=document.getElementById('bar'),hint=document.getElementById('hint');
var target=0,prog=0,mx=0,my=0,smx=0,smy=0;
function readScroll(){
  var max=document.documentElement.scrollHeight-innerHeight;
  target=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
}
addEventListener('scroll',readScroll,{passive:true});readScroll();
addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});

var cards=[].slice.call(document.querySelectorAll('.card'));
cards.forEach(function(c){
  c.addEventListener('pointermove',function(e){
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.transform='rotateY('+(x*18)+'deg) rotateX('+(-y*18)+'deg) translateZ(14px)';
  });
  c.addEventListener('pointerleave',function(){c.style.transform='';});
});

var t0=performance.now();
function frame(now){
  var t=(now-t0)/1000;
  prog+=(target-prog)*(reduce?1:.07);
  smx+=(mx-smx)*.05;smy+=(my-smy)*.05;
  var P=pose(prog), narrow=camera.aspect<.85;
  laptop.position.set(narrow?0:P[0], (narrow?-2.6:P[1])+Math.sin(t*1.2)*.08, narrow?-1:P[2]);
  laptop.rotation.set(P[4]+Math.sin(t*.8)*.02, P[3]+(reduce?0:Math.sin(t*.5)*.05), 0, 'YXZ');
  laptop.scale.setScalar(P[6]*(narrow?.62:1));
  lid.rotation.x=-P[5];
  glow.position.set(laptop.position.x,laptop.position.y+1.5,laptop.position.z+3);
  var si=Math.min(5,Math.round(prog*5)); if(si!==shown){shown=si;drawScreen(si);}
  stars.position.z=prog*30; stars.rotation.y=prog*.8; stars.position.y=prog*4;
  camera.position.set(smx*1.2,.6-smy*.8,8.5); camera.lookAt(0,0,0);
  renderer.render(scene,camera);

  /* HTML sections fly in from depth and out again */
  secs.forEach(function(s){
    var at=+s.dataset.at,d=prog-at,w=.1,a=Math.abs(d);
    var o=Math.max(0,1-a/w);
    s.style.opacity=o;
    s.classList.toggle('on',o>.5);
    var z=d>0?d/w*300:d/w*500;       /* approaching: from far; leaving: flies past the viewer */
    var rot=d/w*-18;
    s.style.transform='translate3d(0,0,'+z.toFixed(1)+'px) rotateY('+rot.toFixed(1)+'deg)';
  });
  bar.style.width=(prog*100)+'%';
  hint.style.opacity=prog<.02?1:0;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();