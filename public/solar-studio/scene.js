import * as T from './vendor/three.module.min.js';

export function mount(){
 const query=new URLSearchParams(location.search);
 const capacity=T.MathUtils.clamp(Number(query.get('kw')??5)||0,0,20);
 const count=T.MathUtils.clamp(Math.floor(Number(query.get('count')??10)||0),0,40);
 const columns=count===9?3:Math.max(5,Math.ceil(Math.sqrt(count*2))),rows=Math.max(2,Math.ceil(count/columns));
 if(query.has('kw'))document.querySelector('#note').textContent=capacity.toFixed(2)+' kW illustrative array · '+count+' panels · '+Math.round(Number(query.get('coverage'))||0)+'% of roof allowance · '+Math.round(capacity*120)+' kWh/month at the planning average. Module shapes are scaled to this model. Site survey required.';
 const $=s=>document.querySelector(s);
 const canvas=$('canvas'), scene=new T.Scene(), camera=new T.OrthographicCamera();
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const sun=new T.DirectionalLight(0xffecd1,2.6),sky=new T.HemisphereLight(0xfff9e9,0xb8aa9a,1.7);
 sun.position.set(-8,11,6);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:40});
 sun.shadow.mapSize.set(1024,1024);
 sun.shadow.normalBias=.018;sun.shadow.radius=2;
 scene.add(sky,sun);
 const stone=0xc6a378,cream=0xf0e6d2,wood=0x75432e,metal=0x343c3b,glass=0x28424c,leaf=0x52683c;
 const groups=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7);
 function part(color,x,y,z,w,h,d,rx=0,ry=0,geo=cube){
  const key=color+'-'+geo.id;
  if(!groups.has(key))groups.set(key,{geo,color,matrices:[]});
  const obj=new T.Object3D();
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,0,'YXZ');obj.updateMatrix();
  groups.get(key).matrices.push(obj.matrix);
 }
 // Courtyard, entrance steps, terraces and recessed upper floor.
 part(0xb4a895,0,-.19,0,12,.38,10);
 part(0xe3d8c4,0,.02,0,11.85,.08,9.85);
 for(let i=0;i<4;i++)part(cream,-1.15,.12+i*.095,4-i*.32,3.6,.15,.4);
 // Sandstone course joints and a narrow reveal below the overhang.
 for(let i=0;i<5;i++)part(stone,0,3.12-i*.52,2.558,7.98,.014,.018);
 part(metal,0,3.205,2.73,8.64,.038,.17);
 part(stone,0,.26,0,8.6,.47,6);
 part(cream,0,1.89,-.1,8,2.8,5.3);
 part(cream,0,3.33,0,8.9,.24,6.1);
 part(cream,-.6,4.59,-.44,6.7,2.32,4.6);
 part(cream,-.55,5.87,-.37,7.35,.24,5.2);
 for(const z of [-2.88,2.15])part(cream,-.55,6.12,z,7.3,.28,.14);
 for(const x of [-4.14,3.04])part(cream,x,6.12,-.37,.14,.28,5.15);
 // Sandstone stair tower, timber screens, lintels and recessed glazing.
 part(stone,-3.35,3.23,2.22,1.48,5.85,1.17);
 for(let j=0;j<22;j++)part(0xb88f61,-3.35,.64+j*.245,2.814,1.48,.012,.018);
 for(let i=0;i<9;i++)part(wood,-3.94+i*.145,3.55,2.87,.065,3.65,.13);
 function windowBay(x,y,z,width,side=false){
  const place=(u,v,w,h,t,c,depth)=>part(c,x+(side?depth:u),y+v,z+(side?u:depth),side?t:w,h,side?w:t);
  place(0,0,width,2,.08,metal,0);
  for(let i=0;i<4;i++)place((i-1.5)*width/4,0,width/4-.055,1.87,.035,glass,.055);
  place(0,1.06,width+.28,.1,.55,cream,.18);
 }
 windowBay(1.73,1.58,2.58,3.85);
 windowBay(-.09,4.56,1.9,4.7);
 windowBay(4.02,1.62,-1.16,1.93,true);
 windowBay(2.77,4.58,-.45,2.87,true);
 for(const x of [-2,1.15])part(metal,x,1.75,-2.775,2.3,1.75,.07);
 part(wood,-1.4,1.7,2.6,1.65,2.42,.19);
 for(let i=0;i<10;i++)part(0x6c3927,-2.12+i*.16,1.67,2.71,.018,2.32,.02);
 part(0xd7b765,-.85,1.7,2.76,.04,.63,.06);
 for(let i=0;i<20;i++)part(metal,-2.5+i*.35,3.92,2.94,.028,.95,.028);
 for(const y of [3.57,4.4])part(metal,.86,y,2.94,6.8,.045,.054);
 for(let i=0;i<17;i++)part(metal,4.26,3.92,2.94-i*.365,.03,.95,.03);
 part(metal,4.26,4.4,0,.06,.06,5.94);
 for(const x of [3.97,2.95])part(stone,x,4.6,-2.63,.2,2.35,.24);
 for(let j=0;j<12;j++)part(wood,3.47,5.79,-2.64+j*.46,1.45,.14,.1);
 // Tilted modules with cell ribbons and steel support rails.
 const tilt=.22;
 for(const x of [-3.1,-1.35,.4,2.15]){
  for(const z of [-1.85,1.1]){
   const h=.93-z*Math.tan(tilt);
   part(metal,x,6+h/2,z,.065,h,.065);
   part(0x99978c,x,6.045,z,.32,.09,.32);
  }
  part(metal,x,6.94,0,.08,.1,4.04,tilt);
 }
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
  if(j*columns+i>=count)continue;
  const sx=5/columns,sz=2/rows;
  const x=-3.635+(i+.5)*1.23*sx,z=-2.345+(j+.5)*1.97*sz,y=7.08-z*Math.tan(tilt);
  part(0x949d9d,x,y,z,1.205*sx,.085,1.985*sz,tilt);
  part(0x163552,x,y+.046,z,1.16*sx,.024,1.94*sz,tilt);
  for(let k=-2;k<=2;k++)part(0x688498,x+k*.192*sx,y+.061,z,.009,.006,1.94*sz,tilt);
  for(let k=-4;k<=4;k++)part(0x668aab,x,y+.064-k*.19*sz*Math.sin(tilt),z+k*.19*sz*Math.cos(tilt),1.16*sx,.006,.009,tilt);
 }
 // Utility equipment on the shaded side wall.
 part(cream,4.16,1.95,1.32,.32,1.08,.74);
 part(metal,4.34,2.01,1.32,.04,.35,.68);
 part(0x8cb7a5,4.37,2.04,1.32,.03,.11,.24);
 part(0x858a81,4.14,1.75,.46,.25,.73,.63);
 for(let i=0;i<3;i++)part(metal,4.08,1,1.21+i*.09,.06,.9,.04);
 // Planted borders, planters and independent paving joints.
 for(let i=-5;i<=5;i++)part(0xb2a795,i,.063,3.94,.014,.008,1.82);
 for(const x of [-5.18,5.18]){
  part(stone,x,.18,-.6,.92,.28,7.88);
  for(let i=0;i<25;i++)part(i%2?leaf:0x728046,x,.44,-4.2+i*.3,.33,.22+(i%4)*.04,.31,0,i,sphere);
 }
 for(const [x,z,h] of [[-4.92,3.55,2.2],[5,-3.55,2.9],[-4.91,-3.64,3.6],[3.4,3.65,1.3]]){
  part(wood,x,h/2,z,.1,h,.1);
  for(let j=0;j<20;j++)part(j%3?leaf:0x82945d,x+Math.cos(j*2.4)*.42,h+j*.043,z+Math.sin(j*2.4)*.42,.38,.49,.37,0,j,sphere);
 }
 let glazing;
 for(const {color,geo,matrices} of groups.values()){
  const mat=new T.MeshStandardMaterial({color,roughness:color===glass?.16:color===0x163552?.25:.82,metalness:color===metal||color===0x949d9d?.48:0});
  if(color===glass)glazing=mat;
  const mesh=new T.InstancedMesh(geo,mat,matrices.length);
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
  mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);
 }
 const floor=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0xd7cec0}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.39;floor.receiveShadow=true;scene.add(floor);
 const cable=new T.CurvePath();
 const points=[[2.2,7.1,.1],[3.24,6.5,.1],[3.25,3.6,.1],[4.53,3.59,.1],[4.53,2.14,1.32],[4.53,1.84,.46],[4.53,.14,.46],[5.8,.14,.46]].map(p=>new T.Vector3(...p));
 points.slice(1).forEach((p,i)=>cable.add(new T.LineCurve3(points[i],p)));
 const wire=new T.Mesh(new T.TubeGeometry(cable,80,.041,6,false),new T.MeshBasicMaterial({color:0xf7ac39}));
 scene.add(wire);
 const sparks=Array.from({length:6},()=>{const m=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xffefad}));m.scale.setScalar(.08);scene.add(m);return m});
 const labels=[
 ['Array','Cells beneath protective glass generate direct current. A frame and tilted rails hold the modules above the terrace.',[0,7.3,0]],
 ['Inverter','The inverter converts DC from the array to AC for household circuits.',[4.45,2.1,1.32]],
 ['Grid','The distribution board connects circuits to the supply. At night this example draws from the grid.',[5.6,.4,.46]]
 ];
 let angle=.77,elevation=.54,zoom=1,night=false,dirty=true,visible=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pins=labels.map(([name,copy,pos],i)=>{
  const pin=document.createElement('button'),tab=document.createElement('button');
  pin.textContent='0'+(i+1);pin.className='pin';pin.setAttribute('aria-label',name+' hotspot');tab.textContent=name;
  pin.onclick=tab.onclick=()=>{
   $('#info').textContent=copy;
   pins.forEach((p,j)=>[p.pin,p.tab].forEach(b=>b.setAttribute('aria-pressed',String(i===j))));
   angle=[.77,1.22,1.05][i];elevation=[.64,.33,.42][i];dirty=true;
  };
  $('section').append(pin);$('#parts').append(tab);
  return {pin,tab,point:new T.Vector3(...pos)};
 });
 pins[0].tab.click();
 let daylight=85;
 function lighting(){
  if(!night)daylight=Number($('#light').value);
  $('#light').value=night?'0':String(daylight);
  const amount=night?0:Number($('#light').value)/100;
  $('#light').disabled=night;
  $('#level').textContent=Math.round(amount*100)+'%';
  $('#power').textContent=(amount*capacity).toFixed(2)+' kW';
  $('#day').setAttribute('aria-pressed',String(!night));$('#night').setAttribute('aria-pressed',String(night));
  sun.intensity=night?.82:2.75*amount;sun.color.set(night?0x9cbcff:0xffe4b9);
  sky.intensity=night?.76:1.2+amount*.51;
  sky.color.set(night?0x7189cc:0xfff8e7);
  glazing.emissive.set(night?0xffb768:0x000000);
  floor.material.color.set(night?0x475775:0xd9ceba);
  wire.material.color.set(night?0x9fc9fc:0xdf921d);
  $('#status').textContent=night?'Night · Grid supply':amount?'Day · Sun from the left of the entrance':'Day · No solar input';
  sparks.forEach(s=>s.visible=night||amount*capacity>0);
  dirty=true;
 }
 $('#day').onclick=()=>{night=false;$('#light').value=daylight;lighting()};$('#night').onclick=()=>{night=true;lighting()};$('#light').oninput=lighting;
 function pause(){ $('#flow').textContent=paused?'Play flow':'Pause flow'; }
 $('#flow').onclick=()=>{paused=!paused;pause()};pause();lighting();
 function action(key){
  if(key==='reset'){zoom=1;angle=.77;elevation=.64}
  if(key==='left'||key==='right')angle+=key==='left'?-.35:.35;
  if(key==='in'||key==='out')zoom=T.MathUtils.clamp(zoom+(key==='in'?.14:-.14),.7,1.65);
  dirty=true;
 }
 document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));
 canvas.onkeydown=e=>{const key={ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out',Home:'reset'}[e.key];if(key){e.preventDefault();action(key)}};
 let drag;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 canvas.onpointermove=e=>{
  if(!drag)return;
  angle-=(e.clientX-drag[0])*.009;
  elevation=T.MathUtils.clamp(elevation+(e.clientY-drag[1])*.007,.12,1.35);
  drag=[e.clientX,e.clientY];dirty=true;
 };
 canvas.onlostpointercapture=()=>{drag=null};
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});observer.observe(canvas);
 const resize=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,w<650?1.15:1.5));
  renderer.setSize(w,h,false);dirty=true;
 });resize.observe(canvas);
 renderer.shadowMap.needsUpdate=true;
 let last=0,frame,phase=0,slow=0;
 function render(time){
  frame=requestAnimationFrame(render);
  if(document.hidden||!visible||(!dirty&&paused)||time-last<32)return;
  if(!paused)phase=(phase+Math.min(70,time-last)*.00023)%1;
  if(time-last>65&&!paused&&++slow===8)renderer.setPixelRatio(.85);
  last=time;
  if(dirty){
   const ratio=canvas.clientWidth/canvas.clientHeight,half=Math.max(7.58,8.44/ratio)/zoom;
   Object.assign(camera,{left:-half*ratio,right:half*ratio,top:half,bottom:-half,near:.1,far:120});
   camera.position.set(28*Math.sin(angle)*Math.cos(elevation),3+28*Math.sin(elevation),28*Math.cos(angle)*Math.cos(elevation));
   camera.lookAt(0,3,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   for(const {pin,point} of pins){
    const p=point.clone().project(camera);
    pin.style.left=(50+p.x*50)+'%';pin.style.top='clamp(32px,'+(50-p.y*50)+'%,calc(100% - 86px))';
    pin.hidden=Math.abs(p.x)>.9||Math.abs(p.y)>.79||(point.x>4&&Math.sin(angle)<.1);
   }
   dirty=false;
  }
  sparks.forEach((s,i)=>s.position.copy(cable.getPoint(night?1-((phase+i/6)%1)*.32:(phase+i/6)%1)));
  renderer.render(scene,camera);
  canvas.dataset.frames=String(renderer.info.render.frame);
 }
 frame=requestAnimationFrame(render);
 canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);$('#status').textContent='3D paused. Close to use the rooftop diagram.'});
 window.addEventListener('keydown',event=>{
  if(event.key==='Escape' && window.parent!==window)window.frameElement?.closest('dialog')?.close();
 });
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()});renderer.dispose()},{once:true});
}
