import * as T from './vendor/three.module.min.js';

const byId=id=>document.getElementById(id);
const holder=byId('scene'), explode=byId('explode'), tools=byId('tools');
const choices=[...document.querySelectorAll('.controls button')];
const explanations=[
 'The transparent front sheet lets light reach the cells while shielding them from the weather.',
 'These silicon cells produce direct current in sunlight. Thin conducting fingers collect current and carry it to the interconnects.',
 'Aluminium rails surround the laminate and provide mounting edges. The rear layer helps protect and insulate the cells.'
];
let pins=[];
function select(i){
 byId('detail').textContent=explanations[i];
 for(const group of [choices,pins])group.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
}
choices.forEach((btn,i)=>btn.onclick=()=>select(i));
function fallback(){
 holder.querySelector('canvas')?.remove();
 pins.forEach(el=>el.remove());
 byId('poster').hidden=false;
 tools.style.display='none';
 explode.hidden=true;
 byId('hint').textContent='3D unavailable. Use the three layer buttons to explore this illustration.';
}
function mount(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 const canvas=renderer.domElement;
 holder.prepend(canvas);
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Solar panel model. Drag or use the arrow keys to rotate.');
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.1,50);
 const root=new T.Group();
 scene.add(root);
 const steel=new T.MeshStandardMaterial({color:0xbfc2c5,metalness:.94,roughness:.32,envMapIntensity:1.32});
 const back=new T.MeshStandardMaterial({color:0x171b20,roughness:.7});
 function texture(width,height,draw){
  const map=document.createElement('canvas');
  map.width=width;map.height=height;
  draw(map.getContext('2d'),width,height);
  const tex=new T.CanvasTexture(map);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return tex;
 }
 const environment=texture(1024,512,(c,w,h)=>{
  const dome=c.createLinearGradient(0,0,0,h);
  dome.addColorStop(0,'#b8c8dd');dome.addColorStop(.48,'#191e29');dome.addColorStop(.75,'#060708');dome.addColorStop(1,'#635f55');
  c.fillStyle=dome;c.fillRect(0,0,w,h);
  for(const [x,y,a,b,colour] of [[0,30,1024,90,'#cbd6ed'],[90,80,25,290,'#faf3da'],[470,156,260,55,'#ffffff'],[865,100,48,390,'#ffe1ac'],[0,415,1024,33,'#717688']]){
   c.fillStyle=colour;c.fillRect(x,y,a,b);
  }
 });
 environment.mapping=T.EquirectangularReflectionMapping;
 scene.environment=environment;
 const sun=new T.DirectionalLight(0xffecd2,2.25);sun.position.set(-3,4,4);scene.add(sun);
 const rim=new T.DirectionalLight(0xcbdfff,2.8);rim.position.set(3,-2,1);scene.add(rim);
 const cellsMap=texture(2048,1024,(ctx,w,h)=>{
  ctx.fillStyle='#969799';ctx.fillRect(0,0,w,h);
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   const s=w/12,x=i*s,y=j*s;
   ctx.fillStyle=['#101823','#121924','#111923','#121a27'][(i*7+j*3)%4];
   ctx.beginPath();
   for(const [a,b] of [[8,1],[s-8,1],[s-1,8],[s-1,s-8],[s-8,s-1],[8,s-1],[1,s-8],[1,8]])ctx.lineTo(x+a,y+b);
   ctx.closePath();ctx.fill();
   ctx.fillStyle='#9aa8bd30';
   for(let k=6;k<s-4;k+=4)ctx.fillRect(x+4,y+k,s-8,.7);
   ctx.fillStyle='#9198a8';
   for(let k=1;k<6;k++)ctx.fillRect(x+k*s/6,y,1,s);
  }
 });
 function slab(w,h,d,x,y,z,material,parent=root){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 const frame=new T.Group();root.add(frame);
 for(const side of [-1,1]){
  slab(4.12,.055,.125,0,side*1.035,0,steel,frame);
  slab(.055,2.02,.125,side*2.032,0,0,steel,frame);
  slab(4,.015,.01,0,side*1.002,.053,back,frame);
 }
 slab(4,2,.025,0,0,-.045,back,frame);
 slab(.48,.22,.10,0,.64,-.1,back,frame);
 const cells=slab(4,2,.022,0,0,.004,new T.MeshStandardMaterial({map:cellsMap,metalness:.18,roughness:.37,envMapIntensity:.2}));
 const glass=slab(4.01,2.01,.025,0,0,.039,new T.MeshPhysicalMaterial({color:0xacc4db,roughness:.08,transparent:true,opacity:.09,ior:1.51,clearcoat:.8,clearcoatRoughness:.11,envMapIntensity:1.35,depthWrite:false}));
 const outline=new T.LineSegments(new T.EdgesGeometry(glass.geometry),new T.LineBasicMaterial({color:0xb6d9e5,transparent:true,opacity:.78}));
 glass.add(outline);
 const points=[[glass,-1.26,.51],[cells,.42,.08],[frame,1.65,-1.04]];
 pins=points.map((_,i)=>{
  const el=document.createElement('button');el.className='pin';el.textContent='0'+(i+1);
  el.setAttribute('aria-label','Inspect '+choices[i].textContent.slice(3));
  el.onclick=()=>select(i);holder.insertBefore(el,tools);return el;
 });
 select(0);
 let orbit=0,distance=8;
 let pitch=-.59,yaw=-.32,open=0,target=0,pointer,raf=0;
 function draw(){
  camera.position.z=distance+.48*open;
  root.rotation.set(pitch-open*.105,yaw+.08*open,-.135,'YXZ');
  glass.material.opacity=.09+.115*open;
  glass.position.z=.039+open*.91;
  frame.position.z=-open*.79;
  renderer.render(scene,camera);
  points.forEach(([layer,x,y],i)=>{
   const q=layer.localToWorld(new T.Vector3(x,y,.075)).project(camera);
   pins[i].style.left=(q.x+1)*50+'%';pins[i].style.top=(1-q.y)*50+'%';
  });
 }
 function resize(){
  const w=holder.clientWidth,h=holder.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  distance=Math.max(7.32,8.98/camera.aspect);
  camera.updateProjectionMatrix();
  root.position.y=.25;draw();
 }
 function rotate(x,y){
  yaw=Math.max(-1.16,Math.min(1.16,yaw+x));
  pitch=Math.max(-1.15,Math.min(.85,pitch+y));
  if(!orbit)orbit=requestAnimationFrame(()=>{orbit=0;draw()});
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]};
 canvas.onpointermove=e=>{
  if(!pointer)return;
  rotate((e.clientX-pointer[0])*.006,(e.clientY-pointer[1])*.006);
  pointer=[e.clientX,e.clientY];
 };
 canvas.onlostpointercapture=()=>{pointer=null};
 canvas.onkeydown=e=>{
  const index=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
  if(index<0)return;
  e.preventDefault();rotate(...[[-.18,0],[.18,0],[0,-.14],[0,.14]][index]);
 };
 function separate(next){
  target=next;
  explode.textContent=target?'Assemble layers':'Separate layers';
  explode.setAttribute('aria-pressed',String(Boolean(target)));
  cancelAnimationFrame(raf);
  const start=performance.now(),from=open,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(t){
   const f=reduce?1:Math.max(0,Math.min(1,(t-start)/920));
   open=from+(target-from)*(f*f*(3-2*f));draw();
   if(f<1)raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);
 }
 explode.onclick=()=>separate(1-target);
 byId('reset').onclick=()=>{pitch=-.59;yaw=-.32;separate(0);select(0)};
 byId('left').onclick=()=>rotate(-.25,0);
 byId('right').onclick=()=>rotate(.25,0);
 byId('poster').hidden=true;
 byId('hint').textContent='Drag or use arrow keys to rotate. Generic illustration with exaggerated layer spacing.';
 tools.hidden=false;explode.hidden=false;
 const observer=new ResizeObserver(resize);observer.observe(holder);resize();
 function dispose(){
  observer.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(orbit);
  scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()});
  cellsMap.dispose();environment.dispose();renderer.dispose();
 }
 window.addEventListener('pagehide',dispose,{once:true});
 canvas.addEventListener('webglcontextlost',()=>{dispose();fallback()},{once:true});
}
try{mount()}catch{fallback()}
