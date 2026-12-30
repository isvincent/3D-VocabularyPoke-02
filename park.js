// Three.js carnival. All dimensions are in local scene units. +Z points toward the visitor.
function createPark(mount){
 const T=THREE,PI=Math.PI,TAU=2*PI,S=Math.sin,C=Math.cos
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):softwareRenderer()
 const screen=renderer.domElement
 mount.replaceChildren(screen)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,100)
 scene.fog=new T.Fog(0xbceafa,19,46)
 const hemi=new T.HemisphereLight(0xfffaff,0xffdaec,1.84)
 scene.add(hemi)
 const sun=new T.DirectionalLight(0xfff4dc,2.04);sun.position.set(-6,10,7);scene.add(sun)
 const rim=new T.DirectionalLight(0xc4f6ff,1.45);rim.position.set(5,5,-6);scene.add(rim)
 const mats={},geos={}
 const mat=c=>typeof c==='object'?c:(mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.42}))
 const geo=(id,fn)=>geos[id]??=fn()
 function put(parent,m,x,y,z){parent.add(m);m.position.set(x,y,z);return m}
 const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
 const mesh=(p,g,c,x,y,z)=>put(p,new T.Mesh(g,mat(c)),x,y,z)
 function box(p,c,x,y,z,w,h,d,r=0){
  return mesh(p,geo(['b',w,h,d,r],()=>r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
 }
 function ball(p,c,x,y,z,w,h=w,d=w){
  const m=mesh(p,geo('sphere',()=>new T.SphereGeometry(1,20,14)),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function tube(p,c,x,y,z,r,h,b=r,n=24){return mesh(p,geo(['tube',r,h,b,n],()=>new T.CylinderGeometry(r,b,h,n)),c,x,y,z)}
 function disk(p,c,x,y,z,r,d){const m=tube(p,c,x,y,z,r,d,r,48);m.rotation.x=PI/2;return m}
 function ring(p,c,x,y,z,r,t){return mesh(p,geo(['ring',r,t],()=>new T.TorusGeometry(r,t,10,64)),c,x,y,z)}
 function line(p,c,points,r){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return mesh(p,new T.TubeGeometry(path,Math.max(8,points.length*2),r,6),c,0,0,0)
 }
 function star(p,x,y,z,r,c=0xffbd0d){
  let g=geo('star',()=>{const sh=new T.Shape();for(let i=0;i<10;i++){let a=i*PI/5,l=i%2?.53:1;sh[i?'lineTo':'moveTo'](-l*S(a),l*C(a))}sh.closePath();return new T.ExtrudeGeometry(sh,{depth:.16,bevelThickness:.12,bevelSize:.075,bevelSegments:4})})
  let m=mesh(p,g,c,x,y,z);m.scale.setScalar(r);return m
 }
 function artwork(w,h,draw){
  let can=document.createElement('canvas');can.width=w;can.height=h;let ctx=can.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';draw(ctx,w,h)
  let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 const print=(p,c,x,y,z,w,h)=>mesh(p,geo(['print',w,h],()=>new T.PlaneGeometry(w,h)),c,x,y,z)
 // Static scenery is batched by material for mobile GPUs.
 function batch(root){
  root.updateWorldMatrix(true,true);const buckets=new Map(),inv=root.matrixWorld.clone().invert()
  root.traverse(m=>{if(!m.isMesh||m.material.transparent)return
   let k=m.material,a=buckets.get(k)||[];a.push(m);buckets.set(k,a)})
  for(let [c,a] of buckets)if(a.length>1){
   let arr=a.map(m=>{let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));m.removeFromParent();return g})
   mesh(root,T.mergeGeometries(arr),c,0,0,0)
  }
 }
 const cream=0xfff1ce,red=0xf32e3c,teal=0x10bfc0,blue=0x216de5,gold=0xffb30d,pink=0xff6293,plum=0x8b4bdc,wood=0x974b36,navy=0x163663
 const palette=[red,gold,teal,blue,pink,plum]
 const lit=new T.MeshBasicMaterial({color:0xfffbc5})
 const shadow=artwork(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#77261580');g.addColorStop(1,'#54211300');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function shade(p,x,y,z,w,d){print(p,shadow,x,y,z,w,d).rotation.x=-PI/2}
 const land=group(scene),far=group(land),clouds=group(land)
 box(land,0xffb96d,0,-4.6,-3,80,.2,70)
 for(let j=-14;j<=14;j++)box(land,j%2?0xffca81:0xffd391,j*1.16,-4.49,1,1.15,.035,28)
 for(let i=-9;i<=9;i++){
  let x=i*2.35,y=-2.45+S(i*3)*.8
  ball(far,i%2?0x4abdb1:0x7cc87a,x,y,-15,3.8,3.5,4)
  if(i%3===0)continue
  let h=1.6+1.2*C(i*11)
  tube(far,wood,x,-3.3,-6,.16,2.7)
  ball(far,0x21b573,x,-2.4+h/3,-6,1.07,1.55,1)
  ball(far,0x7ed54a,x+.56,-1.9+h/3,-5.6,.8,1.03,.9)
 }
 for(let i=-4;i<5;i++){
  const x=i*5.7,y=3.05+1.01*C(i*17)
  for(let k=-2;k<3;k++)ball(clouds,0xffffff,x+k*1.12,y,-14,1.35,1.42-.51*Math.abs(k),1.33)
 }
 // Castle with tiled roofs, flags and arched windows
 function tower(x,y,z,h,r,col){
  let a=group(far,x,y,z)
  tube(a,cream,0,h/2,0,r,h,r*1.12)
  for(let j=0;j<3;j++)tube(a,j===1?gold:0xff9f72,0,h-.14*j,0,r*1.16,.14)
  for(let i=0;i<7;i++){
   let ang=i*TAU/7;ball(a,0x3557a8,S(ang)*r,h-.99,C(ang)*r,.155,.45,.155)
  }
  for(let j=0;j<5;j++){
   const radius=r*1.27
   tube(a,col,0,h+(.14+j*.48)*r,0,radius*(4-j)/5,.49*r,radius*(5-j)/5+.064)
  }
  tube(a,gold,0,h+2.64*r,0,.032,1.2*r)
  ball(a,gold,0,h+3.24*r,0,.093)
  tube(a,red,.34,h+2.95*r,0,.01,.67,.21,3).rotation.z=-PI/2
 }
 for(let side of [-1]){
  let x=side*10.3
  box(far,0xffd492,x,-2.4,-9,5,4,2)
  tower(x,-4.4,-9,6.3,1.07,blue)
  tower(x-1.48,-4.4,-8,4.9,.72,pink)
  tower(x+1.55,-4.4,-8,4.8,.77,red)
 }
 function tent(x,z,c){
  let a=group(far,x,-4.5,z)
  box(a,cream,0,1.29,0,3.7,2.58,2.65)
  box(a,0x704253,0,1.8,1.32,3.3,1.54,.2)
  for(let i=0;i<10;i++){
   let clr=i%2?cream:c,dx=(i-4.5)*.42
   box(a,clr,dx,3,.58,.425,.14,2.6).rotation.x=.42
   ball(a,clr,dx,2.48,1.74,.211,.28,.12)
   box(a,clr,dx,.51,1.45,.42,1.02,.24)
   ball(a,palette[i%6],dx,1.29,1.41,.19)
  }
  box(a,wood,0,1.04,1.55,4.38,.16,.75,.06)
 }
 tent(-8.8,-3,red);tent(8.9,-3,teal);tent(-13,-4,blue);tent(13,-4,red)
 // Rotating wheel and independently suspended passenger cars
 const ferris=group(scene,7.65,.95,-5.7),wheel=group(ferris),cars=[]
 for(let a of [-1,1])box(ferris,cream,a*1.06,-2.65,-.26,.22,5.9,.3).rotation.z=a*.4
 for(let r of [2.6,2.97])ring(wheel,red,0,0,0,r,.065)
 for(let i=0;i<14;i++){
  let a=TAU*i/14
  box(wheel,cream,S(a)*1.5,C(a)*1.5,0,.063,3,.065).rotation.z=-a
  const car=group(wheel,2.96*S(a),2.96*C(a),.18),color=palette[i%6]
  box(car,color,0,-.36,0,.61,.36,.61,.13);box(car,color,0,.035,0,.68,.14,.64,.065)
  box(car,0x6bdcff,0,-.1,0,.49,.24,.39,.05)
  box(car,cream,0,-.26,.31,.5,.045,.023)
  ball(wheel,lit,2.97*S(a+PI/14),2.97*C(a+PI/14),.058,.069)
  for(let x of [-.23,.23])box(car,cream,x,-.1,.23,.045,.29,.045)
  cars.push(car)
 }
 ring(wheel,cream,0,0,.12,1.39,.043)
 disk(wheel,gold,0,0,.22,.54,.26);star(wheel,0,0,.42,.4,red)
 const air=group(scene),strings=[]
 for(let side of [-1,1]){
  const rope=[]
  for(let i=0;i<=32;i++)rope.push([side*(2.3+i*.38),6.67-2.3*S(i*PI/32),-2.2])
  line(air,0xdf8960,rope,.028)
  for(let i=0;i<16;i++){
   let [x,y,z]=rope[i*2+1],shape=new T.Shape()
   shape.moveTo(-.32,0);shape.lineTo(.32,0);shape.lineTo(0,-.71);shape.closePath()
   mesh(air,new T.ShapeGeometry(shape),palette[(i+(side==1?1:0))%6],x,y,z+.02).rotation.z=side*(.57-i*.074)
  }
 }
 function balloons(x,y,z){
  let g=group(scene,x,y,z)
  for(let i=0;i<3;i++){
   let u=[-.58,.5,.03][i],v=[.12,.39,1.12][i],col=[red,teal,gold][i]
   line(g,cream,[[0,-2.35,0],[u*.6,-1.25,i*.13],[u,v-.39,i*.18]],.014)
   ball(g,col,u,v,i*.18,.5,.63,.48);tube(g,col,u,v-.63,i*.18,.02,.13,.11)
   ball(g,lit,u-.22,v+.29,i*.18+.357,.057,.123,.04).rotation.z=-.43
  }
  strings.push(g)
 }
 balloons(-6.85,1.94,-1);balloons(9.44,-.79,.3)
 for(let side of [-1,1]){
  const a=group(land,side*7.85,-4.47,.2)
  box(a,0xb55730,0,.31,0,4.1,.64,1.1,.1)
  for(let j=0;j<9;j++){
   let x=j*.45-1.79,y=.71+.09*C(j)
   ball(a,j%2?0x2ab460:0x75cc38,x,y,.02,.54,.51,.48)
   for(let k=0;k<5;k++)ball(a,j%2?0xff5c67:cream,x+.12*C(k*TAU/5),y+.18+.12*S(k*TAU/5),.45,.093)
   ball(a,gold,x,y+.18,.51,.091)
  }
 }
 batch(far);batch(air);batch(clouds)
 // Main wooden cabinet
 const shell=group(scene),panel=group(scene),trim=mat(red).clone()
 const glow=artwork(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#ffffddec');g.addColorStop(.36,'#ffed8499');g.addColorStop(1,'#ff982900')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 for(let side of [-1,1]){
  for(let i=-6;i<=6;i++)print(shell,glow,side*4.292,i*.425,.56,.48,.48)
  for(let i=-8;i<=8;i++)if(side===1)print(shell,glow,i*.362,4.016,.508,.39,.39)
 }
 shade(shell,0,-4.45,.4,14,5)
 box(shell,0xc72832,0,-3.71,0,8.45,1.58,1.1,.14)
 for(let i=-8;i<=8;i++)box(shell,i%2?0xff4c44:cream,i*.49,-3.82,.57,.49,1.34,.1)
 box(shell,0x9a2e2e,0,-3.15,.16,9.29,.38,1.75,.17)
 box(shell,0xff9b34,0,-3.01,.2,9.35,.24,1.81,.12)
 box(shell,0xffdb72,0,-2.94,.2,9.38,.105,1.84,.051)
 box(shell,0xa5272e,0,0,-.23,8.96,6.1,1.05,.43)
 box(shell,trim,0,0,.008,8.9,6.03,.81,.39)
 box(shell,0xffad25,0,0,.333,8.37,5.59,.31,.155)
 box(shell,cream,0,0,.394,8.27,5.47,.25,.124)
 box(shell,0x112f5a,0,0,.431,8.09,5.31,.21,.104)
 for(let side of [-1,1]){
  for(let i=-6;i<=6;i++){
   let y=i*.425
   disk(shell,0xae2835,side*4.292,y,.4,.129,.07)
   ball(shell,lit,side*4.292,y,.46,.095)
  }
  for(let i=-9;i<=9;i++)ball(shell,lit,i*.43,side*2.877,.4,.075)
 }
 // Raised fairground marquee
 box(shell,0x9c2032,0,3.39,-.19,6.97,1.61,.66,.32)
 box(shell,0xffb315,0,3.44,.08,6.93,1.6,.58,.28)
 box(shell,trim,0,3.44,.17,6.72,1.43,.55,.27)
 for(let i=-8;i<=8;i++)ball(shell,lit,i*.362,4.016,.436,.062)
 for(let s of [-1,1]){
  star(shell,s*3.65,3.45,.37,.594).rotation.z=-s*.22
  star(shell,s*3.65,3.47,.52,.43,0xffe133).rotation.z=-s*.22
  for(let j=0;j<2;j++)ball(shell,lit,s*(3.24+j*.52),3.84+j*.0,.45,.057)
 }
 const title=artwork(1536,370,(c,w,h)=>{
  c.font='900 203px Heavy,sans-serif'
  ;[...'單字戳戳樂'].forEach((ch,i)=>{
   c.save();c.translate(w/2+(i-2)*249,173+Math.abs(2-i)*6);c.rotate((i-2)*.048)
   c.lineWidth=24;c.strokeStyle='#7b1d2c';c.strokeText(ch,0,16);c.strokeText(ch,0,0)
   c.lineWidth=1;c.strokeStyle=i<2?'#fff9dd':'#ffe639';c.fillStyle=c.strokeStyle;c.fillText(ch,0,0);c.restore()
  })
 })
 print(shell,title,0,3.351,.54,6.64,1.6)
 batch(shell)
 // Carnival guide with articulated arms and blinking eyes
 const host=group(scene,-5.64,-4.43,1.01),body=group(host),skin=0xffb180,hair=0x55262a,eyes=[],arms=[]
 shade(host,0,0,0,3.35,2.08)
 for(let s of [-1,1]){
  ball(body,navy,s*.26,.55,0,.205,.4,.21)
  ball(body,red,s*.28,.205,.105,.282,.169,.4);ball(body,cream,s*.28,.153,.145,.284,.118,.41)
  ball(body,skin,s*.84,2.6,.04,.198,.237,.18)
  const arm=group(host,s*.45,1.65,.03)
  ball(arm,cream,0,-.32,0,.19,.46,.2)
  ball(arm,red,0,-.53,0,.19,.105,.193)
  ball(arm,skin,0,-.793,.036,.209,.255,.197)
  ball(arm,skin,.17*s,-.716,.075,.088,.14,.108);arms.push(arm)
 }
 ball(body,blue,0,.961,0,.507,.403,.409)
 ball(body,red,0,1.38,0,.546,.62,.419)
 ball(body,cream,0,1.45,.34,.289,.503,.13)
 for(let s of [-1,1])ball(body,teal,.138*s,1.785,.486,.156,.123,.084).rotation.z=s*.22
 ball(body,gold,0,1.78,.542,.094)
 for(let i=0;i<2;i++)ball(body,gold,0,1.26+i*.23,.477,.055)
 ball(body,hair,0,2.775,-.105,.987,.985,.887)
 ball(body,skin,0,2.614,.125,.895,.806,.81)
 for(let s of [-1,1]){
  eyes.push(ball(host,0x341e2f,s*.328,2.604,.895,.091,.15,.06))
  ball(body,0xffffff,s*.328-.023,2.661,.953,.03)
  ball(body,0xff7968,s*.541,2.395,.739,.122,.058,.032)
  ball(body,hair,s*.746,2.99,.445,.17,.42,.26).rotation.z=s*.36
  ball(body,hair,s*.33,3.24,.634,.5,.28,.22).rotation.z=s*.34
 }
 ball(body,0x701936,0,2.324,.883,.164,.114,.049)
 ball(body,pink,0,2.28,.926,.09,.045,.022)
 ball(body,red,0,3.415,.012,1.07,.553,1.035)
 tube(body,red,0,3.42,0,1.03,.321,1.063,40)
 ball(body,navy,0,3.235,.74,.938,.074,.551)
 ring(body,gold,0,3.515,1.06,.203,.033)
 disk(body,navy,0,3.515,1.06,.204,.045)
 star(body,0,3.515,1.09,.132);ball(body,gold,0,3.94,0,.096)
 batch(body)
 // Capsule dispenser with a movable handle and a live LED counter
 const machine=group(scene,5.92,-4.46,.53),handle=group(machine,0,1.43,.761)
 shade(machine,0,.01,0,3.95,2.6)
 tube(machine,red,0,1,0,.72,1.8,.88);tube(machine,0x9d2041,0,.14,0,.92,.26)
 tube(machine,gold,0,1.97,0,.88,.18)
 const glass=new T.MeshPhongMaterial({color:0x89eaff,transparent:true,opacity:.23,shininess:70,depthWrite:false})
 ball(machine,glass,0,2.85,0,1.01,1.01,1.01)
 for(let i=0;i<42;i++){
  let a=i*2.4,y=i*.029-.71,r=Math.sqrt(.78**2-y*y)*.96
  ball(machine,palette[i%6],r*S(a),y+2.85,r*C(a),.205)
 }
 ball(machine,red,0,3.734,0,.786,.226,.786);ball(machine,gold,0,4,0,.15)
 ball(machine,lit,-.52,3.29,.74,.071,.214,.064).rotation.z=-.43
 disk(handle,cream,0,0,0,.303,.17);box(handle,blue,0,0,.15,.55,.157,.2,.07).rotation.z=.4
 box(machine,0x192c56,0,.683,.803,1.21,.543,.19,.085)
 let counter=print(machine,lit,0,.68,.908,1.12,.49)
 const numbers=new Map()
 function face(n,done){
  let key=(done?'yes':'no')+n
  if(!numbers.has(key))numbers.set(key,artwork(256,256,(c,w,h)=>{
   const g=c.createRadialGradient(99,56,13,128,115,143)
   g.addColorStop(0,done?'#0c294d':'#fff383');g.addColorStop(.45,done?'#134771':'#ffdb32');g.addColorStop(1,done?'#195986':'#ff9e08')
   c.beginPath();c.arc(128,128,126,0,TAU);c.fillStyle=g;c.fill()
   c.beginPath();c.arc(128,128,108,0,TAU);c.lineWidth=5;c.setLineDash([12,9]);c.strokeStyle=done?'#5f9ac6':'#fffac8';c.stroke()
   c.setLineDash([])
   if(!done){
    c.beginPath();c.arc(128,128,121,3.56,5.79);c.lineWidth=5;c.strokeStyle='#fff9c6';c.stroke()
    c.beginPath();c.arc(128,128,121,.3,2.82);c.strokeStyle='#ec8616';c.stroke()
   }else{
    c.beginPath()
    for(let j=0;j<36;j++){
     const a=TAU*j/36,r=j%2?96:113
     c.lineTo(128+r*C(a),128+r*S(a))
    }
    c.closePath();c.fillStyle='#0c2b50';c.fill();c.lineWidth=3;c.strokeStyle='#4677ab';c.stroke()
   }
   c.font='700 '+(done?85:122)+'px Pop,sans-serif';c.fillStyle=done?'#97c5ea':'#fff8a7'
   c.fillText(n,128,done?105:141);c.fillStyle=done?'#c5edff':'#6c2e14';c.fillText(n,128,done?104:136)
   if(done){c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(98,167);c.lineTo(120,188);c.lineTo(161,149);c.strokeStyle='#58ffce';c.stroke()}
   else{c.fillStyle='#ffffff96';c.beginPath();c.ellipse(69,55,19,6,-.65,0,TAU);c.fill()}
  }))
  return numbers.get(key)
 }
 let tiles=[],labels=[],hover=-1,hitTime=0,last=-1,active=true,paused=false,wave=0,roll=0
 function setGrid(count,seen,k){
  trim.color.setHex([red,0xff6322,0x009784,0x8443db][k])
  renderer.invalidate?.();panel.clear();tiles=[];labels=[];hover=-1;last=-1
  const cols=count===24?6:5,rows=count/cols,dx=7.88/cols,dy=5.18/rows,r=Math.min(dx,dy)*.438
  const targets=document.getElementById('targets');targets.replaceChildren()
  for(let i=0;i<count;i++){
   const done=seen.includes(i),x=(i%cols-(cols-1)/2)*dx,y=((rows-1)/2-Math.floor(i/cols))*dy
   const a=group(panel,x,y,.56)
   a.scale.setScalar(r)
   disk(a,0x06132f,0,-.074,0,1.111,.13)
   ring(a,0x395785,0,0,.047,1.047,.052)
   const b=group(a)
   disk(b,done?navy:0xf58b09,0,0,.123,1.003,.25)
   ring(b,done?0x132648:gold,0,0,.225,.953,.056)
   print(b,face(i+1,done),0,0,.286,2.016,2.016)
   const key=document.createElement('button');key.setAttribute('aria-label','第 '+(i+1)+' 格，'+(done?'已戳，按下複習':'尚未戳開'))
   key.onclick=()=>pop(i);targets.append(key)
   tiles.push({a,b,r,done});labels.push(key)
  }
  if(counter.material!==lit){counter.material.map.dispose();counter.material.dispose()}
  counter.material=artwork(320,120,c=>{c.font='700 84px Pop';c.fillStyle='#74ffda';c.fillText(seen.length+' / '+count,160,64)})
  position()
 }
 let W,H,narrow,dist,yaw=0,pitch=.054,zoom=1,aimY=-.13,offset=0,button=document.getElementById('host')
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 function resize(){
  W=mount.clientWidth;H=mount.clientHeight
  const asp=W/H,short=H<=550&&asp>1
  narrow=asp<1.31
  const avail=H-(short?71:W<771?178:113)
  const full=Math.max(short?9.9:11.05,(short?7.82:8.3)*H/Math.max(avail,160),9.94/asp)
  dist=18;cam.fov=2*Math.atan(full/(2*dist))*180/PI;cam.aspect=asp
  offset=short?-.028:W<=770?-.061:.006
  if(narrow&&asp<.8)offset=-.05
  cam.setViewOffset(W,H,0,-H*offset,W,H)
  renderer.setPixelRatio(Math.min(1.8,devicePixelRatio||1));renderer.setSize(W,H,false)
  const room=full*asp/2
  host.position.x=-Math.min(6.3,Math.max(5.45,.49*(room+4.08)))
  machine.position.x=-host.position.x
  host.scale.setScalar(1.07);machine.scale.setScalar(1.02)
  host.position.set(host.position.x,-4.44,.65);machine.position.set(machine.position.x,-4.46,.53)
  if(narrow){
   const phone=asp<1.08,scale=phone?clamp((full-12)*.067,.43,.78):.72
   const front=phone?clamp(18-94/(3.77+5.62*scale),1.2,7.8):1.01
   const shift=phone?3.25*(18-front)/18:5.36
   host.position.set(-shift,-4.43,front)
   machine.position.set(shift,-4.46,front)
   host.scale.setScalar(scale);machine.scale.setScalar(scale)
  }
  clouds.position.y=asp<.8?8.4:0;air.position.y=asp<.8?3.6:0
  ferris.position.set(narrow?5.35:8.51,narrow?4.25:1.15,-5.7)
  strings[0].position.set(narrow?-4.07:-5.72,narrow?4.6:2.10,-1)
  move()
 }
 function project(x,y,z){let p=new T.Vector3(x,y,z).project(cam);return [(1+p.x)*W/2,(1-p.y)*H/2]}
 function position(){
  if(!W)return
  let px=H/(2*Math.tan(cam.fov*PI/360)) *zoom/(dist-.84)
  for(let i=0;i<tiles.length;i++){
   const {a,r}=tiles[i],p=project(a.position.x,a.position.y,.846)
   Object.assign(labels[i].style,{left:p[0]+'px',top:p[1]+'px',width:2*r*px+'px',height:2*r*px+'px'})
  }
  const b=project(host.position.x,host.position.y+host.scale.x*4.29,host.position.z)
  button.hidden=narrow||b[0]<65||b[0]>W-65||b[1]<115||zoom>1.19||Math.abs(yaw)>.35
  if(W/H<.81&&zoom===1&&yaw===0){button.hidden=false;b[0]=W*.49;b[1]=project(0,-3.95,host.position.z)[1]}
  button.style.left=b[0]+'px';button.style.top=b[1]+'px'
 }
 function move(){
  renderer.invalidate?.()
  cam.position.set(dist*S(yaw)*C(pitch),aimY+dist*S(pitch),dist*C(yaw)*C(pitch))
  cam.lookAt(0,aimY,0);cam.zoom=zoom;cam.updateProjectionMatrix();cam.updateMatrixWorld();position()
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),-.846)
 function hit(x,y,extra=false){
  ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam)
  const p=ray.ray.intersectPlane(plane,new T.Vector3())
  if(!p)return -1
  for(let i=0;i<tiles.length;i++){
   const {a,r}=tiles[i];if(Math.hypot(p.x-a.position.x,p.y-a.position.y)<r*1.12)return i
  }
  if(extra){
   if(ray.intersectObject(host,true).length)return -2
   if(ray.intersectObject(machine,true).length)return -3
   if(ray.intersectObject(ferris,true).length)return -4
   if(ray.intersectObject(shell,true).length&&p.y>2.93)return -5
  }
  return -1
 }
 const fingers=new Map()
 let drag=false,start,span
 function gap(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
 screen.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  let p={x:e.clientX,y:e.clientY};screen.setPointerCapture(e.pointerId);fingers.set(e.pointerId,p)
  if(fingers.size===1){start=p;drag=false}else{drag=true;span=gap()}
 })
 screen.addEventListener('pointermove',e=>{
  let prev=fingers.get(e.pointerId),x=e.clientX,y=e.clientY
  if(!prev){hover=hit(x,y,true);screen.style.cursor=hover===-1?'grab':'pointer';return}
  fingers.set(e.pointerId,{x,y})
  if(fingers.size>1){zoom=clamp(zoom*gap()/span,.61,2.1);span=gap()}
  else{
   if(!drag&&Math.hypot(x-start.x,y-start.y)<6)return
   drag=true;hover=-1;screen.style.cursor='grabbing'
   yaw=clamp(yaw-(x-prev.x)*.006,-1.22,1.22);pitch=clamp(pitch+(y-prev.y)*.005,-.28,.83)
  }
  move()
 })
 screen.addEventListener('pointerup',e=>{
  screen.style.cursor='grab'
  if(!fingers.delete(e.pointerId)||drag)return
  const i=hit(e.clientX,e.clientY,true)
  if(i>=0)pop(i)
  if(i===-2)hostTalk()
  if(i===-3){roll=performance.now();randomPop()}
  if(i===-4){if(!motion()){tell('請先在設定開啟場景動態。');return}paused=!paused;tell(paused?'摩天輪已暫停，再點一下就會轉動。':'摩天輪啟動了！')}
  if(i===-5)guide()
 })
 for(let t of ['pointercancel','lostpointercapture'])screen.addEventListener(t,e=>{fingers.delete(e.pointerId);drag=true})
 screen.onpointerleave=()=>hover=-1
 screen.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.61,2.1);move()},{passive:false})
 renderer.setup?.([land,air,shell,panel],[ferris,...strings,host,machine])
 let tick=0,frame=0,oldHover=-1,oldPress=false
 function draw(t){
  if(!active)return
  requestAnimationFrame(draw)
  if(document.hidden||t-frame<(renderer.software?85:motion()?31:250))return
  if(renderer.software&&document.querySelector?.('dialog[open]')&&t-hitTime>380&&t-frame<500)return
  const dt=Math.min(.08,(t-frame)/1000);frame=t
  if(motion())tick+=dt
  const fl=tick
  if(!paused&&motion())wheel.rotation.z-=.105*dt
  for(let c of cars)c.rotation.z=-wheel.rotation.z
  strings.forEach((g,i)=>g.rotation.z=.052*S(fl*1.32+i))
  if(motion()){
   strings[0].position.y=(narrow?4.6:2.10)+.13*S(fl*1.25)
   strings[1].position.y=-.79+.15*C(fl*1.22)
  }
  arms[0].rotation.z=-.31+.09*S(fl*2)
  arms[1].rotation.z=2.13+((t-wave<2000&&wave)?.54:.17)*S(fl*(t-wave<2000?11:3))
  for(let e of eyes)e.scale.y=(motion()&&fl%4>3.85)?.014:.15
  handle.rotation.z=roll?Math.min(TAU,(t-roll)*.012):0
  for(let i=0;i<tiles.length;i++){
   const {b,done}=tiles[i]
   b.position.z=done?-.17:i===hover?.15:0
   if(i===last&&motion())b.position.z-=.31*Math.sin(PI*clamp((t-hitTime)/250,0,1))
  }
  if(oldHover!==hover||oldPress||last>=0&&t-hitTime<260)renderer.invalidate?.()
  oldHover=hover;oldPress=last>=0&&t-hitTime<260
  renderer.render(scene,cam)
 }
 window.addEventListener('resize',resize);resize();requestAnimationFrame(draw)
 return {setGrid,home(){zoom=1;pitch=.054;yaw=0;move()},wave(){wave=performance.now()},punch(i){last=i;hitTime=performance.now();roll=hitTime},stop(){active=false;window.removeEventListener('resize',resize)}}
}
