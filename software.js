// Small depth-buffer rasterizer for Three.js meshes when WebGL 2 is not exposed.
// The opaque static pass is reused between frames until the camera or grid changes.
function softwareRenderer(){
 const T=THREE,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let w,h,frame,rgba,zbuf,base,depth,invalid=true,staticRoots=[],movingRoots=[]
 const maps=new WeakMap(),view=new T.Matrix4(),vp=new T.Matrix4(),mvp=new T.Matrix4(),nm=new T.Matrix3()
 const cache=new WeakMap(),vec=new T.Vector3(),light=new T.Vector3(-.48,.72,.53).normalize(),back=new T.Vector3(.65,.62,-.53).normalize()
 let v=new Float32Array(0)
 function draw(obj){
  if(!obj.isMesh||!obj.visible)return
  const g=obj.geometry,m=obj.material,idx=g.index?.array,pos=g.attributes.position.array,ns=g.attributes.normal.array,uv=g.attributes.uv?.array,n=pos.length/3
  const tex=m.map
  if(tex&&!maps.has(tex)){
   let img=tex.image
   maps.set(tex,{w:img.width,h:img.height,d:img.getContext('2d').getImageData(0,0,img.width,img.height).data})
  }
  const data=tex?maps.get(tex):null
  let col=cache.get(m)
  if(!col||col[3]!==m.color.getHex()){let c=m.color.clone().convertLinearToSRGB();col=[c.r*255,c.g*255,c.b*255,m.color.getHex()];cache.set(m,col)}
  const e=mvp.multiplyMatrices(vp,obj.matrixWorld).elements
  nm.getNormalMatrix(obj.matrixWorld)
  if(v.length<n*6)v=new Float32Array(n*6)
  let r=col[0],green=col[1],b=col[2]
  for(let i=0,j=0;i<pos.length;i+=3,j+=6){
   let x=pos[i],y=pos[i+1],z=pos[i+2]
   let d=e[3]*x+e[7]*y+e[11]*z+e[15],inv=1/d
   v[j]=(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*inv)*w*.5
   v[j+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*inv)*h*.5
   v[j+2]=inv
   let bright=1,hi=0
   if(!m.isMeshBasicMaterial){
    vec.fromArray(ns,i).applyNormalMatrix(nm)
    let dot=vec.dot(light)
    bright=.77+.28*Math.max(0,dot)+.16*Math.max(0,vec.dot(back))+.085*vec.y
    hi=55*Math.pow(Math.max(0,-vec.x*.29+vec.y*.43+vec.z*.855),34)
   }
   let fog=m.fog?Math.min(1,Math.max(0,(d-19)/27)):0;fog=fog*fog*(3-2*fog)
   v[j+3]=(r*bright+hi)*(1-fog)+188*fog
   v[j+4]=(green*bright+hi)*(1-fog)+234*fog
   v[j+5]=(b*bright+hi)*(1-fog)+250*fog
  }
  let size=idx?idx.length:n
  for(let i=0;i<size;i+=3){
   let a=(idx?idx[i]:i)*6,bb=(idx?idx[i+1]:i+1)*6,c=(idx?idx[i+2]:i+2)*6
   let ax=v[a],ay=v[a+1],bx=v[bb],by=v[bb+1],cx=v[c],cy=v[c+1]
   let abx=bx-ax,aby=by-ay,acx=cx-ax,acy=cy-ay,det=abx*acy-aby*acx
   if(det>=-.0001||v[a+2]<=0||v[bb+2]<=0||v[c+2]<=0)continue
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
   if(x0>x1||y0>y1)continue
   let ib=acy/det,jb=-acx/det,ic=-aby/det,jc=abx/det
   for(let y=y0;y<=y1;y++){
    let u=(x0-ax)*ib+(y-ay)*jb,t=(x0-ax)*ic+(y-ay)*jc
    for(let x=x0,p=y*w+x;x<=x1;x++,p++,u+=ib,t+=ic){
     let f=1-u-t
     if(u<-.00001||t<-.00001||f<-.00001)continue
     let zi=f*v[a+2]+u*v[bb+2]+t*v[c+2]
     if(zi<=zbuf[p])continue
     let rr,gg,bl,alpha=m.opacity
     if(data){
      let q=f*v[a+2]/zi,l=u*v[bb+2]/zi,o=1-q-l
      let tx=Math.min(data.w-1,(data.w*(q*uv[a/3]+l*uv[bb/3]+o*uv[c/3]))|0)
      let ty=Math.min(data.h-1,(data.h*(1-q*uv[a/3+1]-l*uv[bb/3+1]-o*uv[c/3+1]))|0)
      let addr=(ty*data.w+tx)*4
      alpha*=data.d[addr+3]/255
      if(alpha<.01)continue
      rr=data.d[addr];gg=data.d[addr+1];bl=data.d[addr+2]
     }else{
      rr=v[a+3]*f+v[bb+3]*u+v[c+3]*t
      gg=v[a+4]*f+v[bb+4]*u+v[c+4]*t
      bl=v[a+5]*f+v[bb+5]*u+v[c+5]*t
     }
     let k=p*4
     if(alpha<1&&!rgba[k+3]){
      rgba[k]=rr;rgba[k+1]=gg;rgba[k+2]=bl;rgba[k+3]=alpha*255
      continue
     }
     if(alpha<1){rr=rr*alpha+(1-alpha)*rgba[k];gg=gg*alpha+(1-alpha)*rgba[k+1];bl=bl*alpha+(1-alpha)*rgba[k+2]}
     rgba[k]=rr;rgba[k+1]=gg;rgba[k+2]=bl;rgba[k+3]=255
     if(m.depthWrite||alpha>.9)zbuf[p]=zi
    }
   }
  }
 }
 function pass(roots){
  let transparent=[]
  for(let root of roots)root.traverseVisible(m=>{if(m.material?.transparent)transparent.push(m);else draw(m)})
  transparent.sort((a,b)=>b.matrixWorld.elements[14]-a.matrixWorld.elements[14])
  for(let m of transparent)draw(m)
 }
 return {domElement:canvas,software:true,setPixelRatio(){},setSize(x,y){
  let ratio=Math.min(2,Math.sqrt(1400000/(x*y)))
  w=canvas.width=Math.round(x*ratio);h=canvas.height=Math.round(y*ratio)
  frame=ctx.createImageData(w,h);rgba=frame.data;zbuf=new Float32Array(w*h);invalid=true
 },setup(fixed,moving){staticRoots=fixed;movingRoots=moving},invalidate(){invalid=true},
 render(scene,cam){
  scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  if(invalid){
   rgba.fill(0);zbuf.fill(0);pass(staticRoots)
   if(!base||base.length!==rgba.length){base=rgba.slice();depth=zbuf.slice()}else{base.set(rgba);depth.set(zbuf)}
   invalid=false
  }else{rgba.set(base);zbuf.set(depth)}
  pass(movingRoots);ctx.putImageData(frame,0,0)
 }}
}
