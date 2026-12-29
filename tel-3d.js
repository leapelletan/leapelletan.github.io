// « Contact » : un téléphone à cadran bleu cobalt, même matière et mêmes reflets que l'imprimante du CV.
// Il sonne de temps en temps (le combiné sautille sur son socle), suit un peu la souris, et se décroche au clic.
window.ctPhone=(host,opt={})=>{
 if(!window.THREE)return null;
 const T=THREE;let ren;try{ren=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return null}
 const cv=ren.domElement;cv.className="tel3d";host.prepend(cv);
 ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.outputEncoding=T.sRGBEncoding;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,60),rig=new T.Group();scene.add(rig);
 const lin=c=>new T.Color(c).convertSRGBToLinear();

 // reflets de studio : les mêmes boîtes à lumière que l'imprimante
 {const s=new T.Scene(),box=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.background=new T.Color(.42,.43,.5);box("#ffffff",7,9,1.6,0,6,4);box("#ffffff",3,2,6,-8,1,3);box("#cdd3ff",2.4,2,6,8,0,3);box("#0b0d2a",1,14,3,0,-1.5,9);
  const p=new T.PMREMGenerator(ren);scene.environment=p.fromScene(s,.03).texture;p.dispose()}
 const key=new T.DirectionalLight(0xffffff,.7);key.position.set(-2,5,6);scene.add(key);

 const blue=new T.MeshPhysicalMaterial({color:lin("#3446ff"),roughness:.36,metalness:.15,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.95});
 const deep=new T.MeshPhysicalMaterial({color:lin("#1a2199"),roughness:.4,metalness:.15,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.8});
 const white=new T.MeshStandardMaterial({color:lin("#f6f6f8"),roughness:.4,envMapIntensity:.75});
 const dark=new T.MeshStandardMaterial({color:lin("#0b0c1c"),roughness:.7,envMapIntensity:.3});
 const rbox=(w,h,d,r,mat,bev=.05)=>{const x=w/2-bev,y=h/2-bev,pts=[];r=Math.max(.004,r-bev);
  [[x-r,r-y,-.5],[x-r,y-r,0],[r-x,y-r,.5],[r-x,r-y,1]].forEach(([cx,cy,a])=>{for(let i=0;i<=14;i++){const q=(a+i/28)*Math.PI;pts.push(new T.Vector2(cx+Math.cos(q)*r,cy+Math.sin(q)*r))}});
  const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:d-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:12});g.translate(0,0,-(d-2*bev)/2);return new T.Mesh(g,mat)};

 // ombre douce posée sur la table
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:.32}},
  vertexShader:"varying vec2 u;void main(){u=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform float o;varying vec2 u;void main(){float d=length(u);float a=1.-smoothstep(.35,1.,d);gl_FragColor=vec4(.05,.05,.16,a*a*o);}"}));
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(3.4,2.6,1);shadow.position.set(0,-.02,0);shadow.renderOrder=-1;rig.add(shadow);

 // le socle : une plinthe, puis le corps en tronc de pyramide, face avant très inclinée
 const ph=new T.Group();rig.add(ph);
 {const b=rbox(2.36,.3,1.96,.18,blue,.08);b.position.y=.15;ph.add(b)
  const k=new T.Mesh(new T.CylinderGeometry(.05,.05,.04,24),white);k.rotation.x=Math.PI/2;k.position.set(0,.15,.99);ph.add(k)}
 const BH=1.2,body=new T.Group();body.position.set(0,.3,-.05);ph.add(body);
 {const g=rbox(2.0,BH,1.76,.26,blue,.14),P=g.geometry.attributes.position;
  for(let i=0;i<P.count;i++){const t=(P.getY(i)+BH/2)/BH,z=P.getZ(i);P.setX(i,P.getX(i)*(1-.22*t));P.setZ(i,z>0?z*(1-.62*t)-.12*t:z*(1-.1*t)-.12*t)}
  g.geometry.computeVertexNormals();g.position.y=BH/2;body.add(g)}
 // le cadran : plaque blanche numérotée, disque bleu percé de dix trous, pastille blanche au centre
 const face=new T.Group();face.position.set(0,.6,.6);face.rotation.x=-.55;body.add(face);
 {const plate=new T.Mesh(new T.CylinderGeometry(.5,.5,.04,72),white);plate.rotation.x=Math.PI/2;face.add(plate);
  // les chiffres imprimés sur la plaque, visibles à travers les trous : 1 en haut à droite, 0 en bas, comme sur un vrai cadran
  const HA=d=>(55+((d+9)%10)*28)*Math.PI/180;
  {const N=1024,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d");x.fillStyle="#f6f6f8";x.fillRect(0,0,N,N);
   x.fillStyle="#0b0c1c";x.textAlign="center";x.textBaseline="middle";x.font='600 112px Futura,"Futura PT",Jost,"Helvetica Neue",Arial,sans-serif';
   for(let d=0;d<10;d++){const a=HA(d),u=.5+Math.cos(a)*.33,v=.5-Math.sin(a)*.33;x.fillText(String(d),u*N,v*N+4)}
   const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=ren.capabilities.getMaxAnisotropy();
   const lab=new T.Mesh(new T.CircleGeometry(.495,72),new T.MeshStandardMaterial({map:tx,roughness:.4,envMapIntensity:.75}));lab.position.z=.021;face.add(lab)}
  const sh=new T.Shape();sh.absarc(0,0,.48,0,Math.PI*2,false);
  for(let d=0;d<10;d++){const a=HA(d),h=new T.Path();h.absarc(Math.cos(a)*.33,Math.sin(a)*.33,.075,0,Math.PI*2,true);sh.holes.push(h)}
  const wg=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:4,curveSegments:40});
  const wheel=new T.Mesh(wg,blue);wheel.position.z=.03;face.add(wheel);
  const cap=new T.Mesh(new T.CylinderGeometry(.19,.19,.03,48),white);cap.rotation.x=Math.PI/2;cap.position.z=.1;face.add(cap);
  const stop=rbox(.05,.2,.05,.02,white,.01);stop.position.set(.4,-.23,.1);stop.rotation.z=1.05;face.add(stop)}
 // les deux fourches hautes qui tiennent le combiné
 const TOPZ=-.42;[-.6,.6].forEach(x=>{const f=rbox(.2,.42,.34,.06,blue,.05);f.position.set(x*(1-.22),BH+.12,TOPZ);body.add(f)});

 // le combiné : poignée aplatie, gros écouteur et micro inclinés vers l'avant
 const hs=new T.Group();ph.add(hs);
 const HS0={x:0,y:.3+BH+.42,z:-.47};hs.position.set(HS0.x,HS0.y,HS0.z);
 {const bar=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-1.12,-.05,0),new T.Vector3(-.7,.1,0),new T.Vector3(0,.15,0),new T.Vector3(.7,.1,0),new T.Vector3(1.12,-.05,0)]),60,.15,24,false),blue);bar.scale.z=.72;hs.add(bar);
  [-1,1].forEach(sd=>{const cup=new T.Group();cup.position.set(sd*1.18,-.2,.08);cup.rotation.set(.35,0,sd*.38);hs.add(cup);
   const c=new T.Mesh(new T.SphereGeometry(.36,48,24,0,Math.PI*2,0,Math.PI/2),blue);c.scale.y=.85;cup.add(c);
   const sk=new T.Mesh(new T.CylinderGeometry(.36,.37,.12,48,1,true),blue);sk.position.y=-.06;cup.add(sk);
   const lip=new T.Mesh(new T.TorusGeometry(.355,.035,16,64),deep);lip.rotation.x=Math.PI/2;lip.position.y=-.12;cup.add(lip);
   const grid=new T.Mesh(new T.CircleGeometry(.33,48),dark);grid.rotation.x=Math.PI/2;grid.position.y=-.1;cup.add(grid)})}

 // le fil en spirale, du combiné jusqu'au flanc du socle
 const cordMat=blue,cord=new T.Mesh(new T.BufferGeometry(),cordMat);ph.add(cord);
 const coil=(a,b)=>{const P=[],N=420,turns=26,R=.06;const mid=a.clone().lerp(b,.5);mid.x-=.45;mid.y-=.35;mid.z+=.25;const path=new T.QuadraticBezierCurve3(a,mid,b);
  const up=new T.Vector3(0,0,1);for(let i=0;i<=N;i++){const t=i/N,p=path.getPoint(t),tg=path.getTangent(t),n=new T.Vector3().crossVectors(tg,up).normalize(),bn=new T.Vector3().crossVectors(tg,n).normalize(),q=t*turns*Math.PI*2,k=Math.min(1,t*12,(1-t)*12);P.push(p.add(n.multiplyScalar(Math.cos(q)*R*k)).add(bn.multiplyScalar(Math.sin(q)*R*k)))}
  cord.geometry.dispose();cord.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P),900,.022,8,false)};
 const cordEnd=new T.Vector3(-1.18,.17,.35),tip=new T.Vector3(),hsTip=new T.Vector3(-1.42,-.38,.15);

 // cadrage
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cv.style.width=w+"px";cv.style.height=h+"px";
  cam.aspect=w/h;const tn=Math.tan(cam.fov*Math.PI/360),VW=4.5,VH=3.8;const d=Math.max(VH/2/tn,VW/2/(tn*cam.aspect));cam.position.set(0,1.2+d*.3,d);cam.lookAt(0,1.1,0)};

 // sonnerie : deux salves rapides, puis un silence
 let up=0,upT=0,ringOn=true,rx=0,ry=0,px=0,py=0,on=false,raf=0,t0=0,last=0;
 const ringing=t=>{if(!ringOn||upT>.01)return 0;const c=t%4.2;return c<1.5&&(c<.65||c>.85)?1:0};
 const loop=ms=>{raf=0;if(!on)return;const now=ms/1000;if(!t0)t0=now;const t=now-t0,dt=last?Math.min(.05,now-last):0;last=now;
  upT+=((up?1:0)-upT)*(1-Math.exp(-dt*7));
  const r=ringing(t);if(host.classList.contains("ring")!==!!r)host.classList.toggle("ring",!!r);
  const j=r?Math.abs(Math.sin(t*46))*.07:0;
  const k=1-Math.exp(-dt*6);rx+=(px-rx)*k;ry+=(py-ry)*k;
  rig.rotation.set(-ry*.08+.02,rx*.22-.18,0);
  ph.rotation.z=r?Math.sin(t*39)*.018:0;
  // combiné : posé, il sautille ; décroché, il se soulève et penche
  const e=upT*upT*(3-2*upT);hs.position.set(HS0.x-.15*e,HS0.y+j+.28*e,HS0.z+.6*e);hs.rotation.set(.12*e,.15*e,(r?Math.sin(t*52)*.04:0)+.16*e);
  hs.updateMatrixWorld();tip.copy(hsTip).applyMatrix4(hs.matrix);coil(tip,cordEnd);
  shadow.material.uniforms.o.value=opt.dark&&opt.dark()?.5:.32;
  ren.render(scene,cam);raf=requestAnimationFrame(loop)};
 const wake=()=>{if(on&&!raf){last=0;raf=requestAnimationFrame(loop)}};

 const ray=new T.Raycaster(),at=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2}},hit=e=>{ray.setFromCamera(at(e),cam);return ray.intersectObject(ph,true).length>0};
 host.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const m=at(e);px=Math.max(-1,Math.min(1,m.x));py=Math.max(-1,Math.min(1,m.y));host.classList.toggle("hov",hit(e))});
 host.addEventListener("pointerleave",()=>{px=py=0;host.classList.remove("hov")});
 host.addEventListener("click",e=>{if(e.target.closest("a"))return;if(!hit(e))return;up=!up;host.classList.toggle("lift",up)});
 if(window.ResizeObserver)new ResizeObserver(size).observe(host);else addEventListener("resize",size);
 new IntersectionObserver(es=>{on=es[es.length-1].isIntersecting;if(on){size();wake()}}).observe(host);
 size();
 return{hangUp:()=>{up=0;host.classList.remove("lift")},el:cv};
};
