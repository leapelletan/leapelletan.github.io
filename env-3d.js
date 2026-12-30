// « Contact » : une enveloppe bleu cobalt, même matière et mêmes reflets que l'imprimante du CV.
// Elle est ouverte, la lettre dépasse ; de temps en temps elle sautille, elle suit un peu la souris, et un clic ouvre un mail pré-rempli.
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
 const mid=new T.MeshPhysicalMaterial({color:lin("#2b3cf0"),roughness:.36,metalness:.15,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.95});
 const grey=new T.MeshStandardMaterial({color:lin("#c9cbd6"),roughness:.5,envMapIntensity:.6});
 const rshape=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
 const slab=(shape,d,mat,bev=.03)=>{const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:8,curveSegments:24});g.translate(0,0,-d/2);return new T.Mesh(g,mat)};
 // triangle aux coins arrondis
 const tri=(a,b,c,r)=>{const s=new T.Shape(),P=[a,b,c].map(p=>new T.Vector2(p[0],p[1]));
  for(let i=0;i<3;i++){const p=P[i],n=P[(i+1)%3],q=P[(i+2)%3],u=q.clone().sub(p).normalize().multiplyScalar(r).add(p),v=n.clone().sub(p).normalize().multiplyScalar(r).add(p);i?s.lineTo(u.x,u.y):s.moveTo(u.x,u.y);s.quadraticCurveTo(p.x,p.y,v.x,v.y)}return s};

 // ombre douce posée sur la table
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:.32}},
  vertexShader:"varying vec2 u;void main(){u=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform float o;varying vec2 u;void main(){float d=length(u);float a=1.-smoothstep(.35,1.,d);gl_FragColor=vec4(.05,.05,.16,a*a*o);}"}));
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(3.4,1,1);shadow.position.set(0,.005,.3);shadow.renderOrder=-1;rig.add(shadow);

 // l'enveloppe debout, un peu penchée en arrière
 const W=2.7,H=1.75,D=.16,env=new T.Group();env.position.set(0,.02+H/2,0);env.rotation.x=-.04;rig.add(env);
 const ph=env;
 // dos de l'enveloppe et les deux bords qui forment la poche (on laisse le haut ouvert pour la lettre)
 {const back=slab(rshape(W,H,.14),.04,blue,.03);back.position.z=-D/2;env.add(back);
  const pocket=new T.Shape();const x=W/2,y=H/2,r=.14;pocket.moveTo(-x+r,-y);pocket.lineTo(x-r,-y);pocket.quadraticCurveTo(x,-y,x,-y+r);pocket.lineTo(x,y-.02);pocket.lineTo(0,-.05);pocket.lineTo(-x,y-.02);pocket.lineTo(-x,-y+r);pocket.quadraticCurveTo(-x,-y,-x+r,-y);
  const front=slab(pocket,.04,blue,.03);front.position.z=D/2;env.add(front)}
 // la lettre blanche, rangée dans la poche, avec quelques lignes grises
 const letter=new T.Group();env.add(letter);
 {const s=slab(rshape(W-.36,H-.3,.06),.02,white,.01);letter.add(s);
  [.35,.18,.01,-.16].forEach((y,i)=>{const l=new T.Mesh(new T.BoxGeometry((W-.9)*(i===3?.55:1),.05,.01),grey);l.position.set(i===3?-(W-.9)*.225:0,y+.2,.03);letter.add(l)})}
 const L0=-.12;letter.position.set(0,L0,0);
 // le rabat triangulaire, attaché au bord du haut, avec une pastille blanche
 const hinge=new T.Group();hinge.position.set(0,H/2-.02,-D/2-.03);env.add(hinge);
 const flap=slab(tri([-W/2,0],[W/2,0],[0,-H*.62],.12),.03,mid,.025);flap.position.z=D+.09;hinge.add(flap);
 const seal=new T.Mesh(new T.CylinderGeometry(.17,.17,.03,48),white);seal.rotation.x=Math.PI/2;seal.position.set(0,-H*.62+.3,D+.13);hinge.add(seal);
 const sealIn=new T.Mesh(new T.CylinderGeometry(.09,.09,.035,40),blue);sealIn.rotation.x=Math.PI/2;sealIn.position.set(0,-H*.62+.3,D+.14);hinge.add(sealIn);

 // cadrage
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cv.style.width=w+"px";cv.style.height=h+"px";
  cam.aspect=w/h;const tn=Math.tan(cam.fov*Math.PI/360),VW=4.5,VH=3.8;const d=Math.max(VH/2/tn,VW/2/(tn*cam.aspect));cam.position.set(0,1.5+d*.3,d);cam.lookAt(0,1.5,0)};

 // de temps en temps, deux petits sauts, puis un silence
 let up=1,upT=0,rx=0,ry=0,px=0,py=0,on=false,raf=0,t0=0,last=0;
 const hop=t=>{const c=t%4.6;if(c>1.1)return 0;const k=c<.55?c/.55:(c-.55)/.55;return Math.sin(k*Math.PI)*(c<.55?1:.6)};
 const loop=ms=>{raf=0;if(!on)return;const now=ms/1000;if(!t0)t0=now;const t=now-t0,dt=last?Math.min(.05,now-last):0;last=now;
  upT+=((up?1:0)-upT)*(1-Math.exp(-dt*6));
  const k=1-Math.exp(-dt*6);rx+=(px-rx)*k;ry+=(py-ry)*k;
  rig.rotation.set(-ry*.08+.02,rx*.22-.12,0);
  const j=hop(t);env.position.y=.02+H/2+j*.16;env.rotation.z=j*.03*Math.sin(t*9);
  shadow.scale.set(3.4*(1-j*.25),1-j*.25,1);
  // ouverture : le rabat bascule vers l'arrière, puis la lettre monte
  const a=Math.min(1,upT/.6),b=Math.max(0,(upT-.35)/.65),ea=a*a*(3-2*a),eb=b*b*(3-2*b);
  hinge.rotation.x=ea*Math.PI*.9;letter.position.y=L0+eb*.8;
  shadow.material.uniforms.o.value=(opt.dark&&opt.dark()?.6:.5)*(1-j*.45);
  ren.render(scene,cam);raf=requestAnimationFrame(loop)};
 const wake=()=>{if(on&&!raf){last=0;raf=requestAnimationFrame(loop)}};

 const ray=new T.Raycaster(),at=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2}},hit=e=>{ray.setFromCamera(at(e),cam);return ray.intersectObject(env,true).length>0};
 host.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const m=at(e);px=Math.max(-1,Math.min(1,m.x));py=Math.max(-1,Math.min(1,m.y));host.classList.toggle("hov",hit(e))});
 host.addEventListener("pointerleave",()=>{px=py=0;host.classList.remove("hov")});
 host.classList.add("lift");
 host.addEventListener("click",e=>{if(e.target.closest("a"))return;if(!hit(e))return;const a=host.querySelector("a.bu");if(a)location.href=a.href});
 if(window.ResizeObserver)new ResizeObserver(size).observe(host);else addEventListener("resize",size);
 new IntersectionObserver(es=>{on=es[es.length-1].isIntersecting;if(on){size();wake()}}).observe(host);
 size();
 return{hangUp:()=>{upT=0},el:cv};
};
