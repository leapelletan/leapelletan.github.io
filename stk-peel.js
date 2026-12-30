// « Ce que je fais » : chaque sticker arrive enroulé (on voit le dos blanc du papier), se déroule et se colle, un par un.
// Effet repris du motion design (feuille enroulée autour d'un cylindre qui se déroule). Une fois collé, le vrai sticker
// (déplaçable) prend sa place et le rendu 3D s'arrête. Sans WebGL ou avec les animations réduites : apparition habituelle.
window.stkPeel=sv=>{
 if(!window.THREE||matchMedia("(prefers-reduced-motion:reduce)").matches)return false;
 const T=THREE,sks=[...sv.querySelectorAll(".sk")],ims=sks.map(a=>a.querySelector("img"));
 if(!sks.length||ims.some(m=>!m||!m.complete||!m.naturalWidth))return false;
 let ren;try{ren=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return false}
 const W=sv.clientWidth,H=sv.clientHeight;if(!W||!H)return false;
 const cv=ren.domElement;cv.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:50";
 ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(W,H,false);sv.appendChild(cv);
 const S=new T.Scene(),cam=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,-20000,20000);cam.position.z=1;
 const VS=`uniform float c,R;uniform vec2 d;varying vec2 v;varying float n;void main(){v=uv;vec3 p=position;float s=dot(p.xy,d);n=0.;if(s>c){float a=s-c,t=a/R;vec2 q=p.xy-s*d;if(t<3.14159){s=c+R*sin(t);p.z=R*(1.-cos(t));n=t;}else{s=c-(a-3.14159*R);p.z=2.*R;n=3.14159;}p.xy=q+s*d;}
  vec4 w=modelMatrix*vec4(p.xy,0.,1.);w.y+=p.z*.3;w.z+=p.z;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const FS=`uniform sampler2D m;varying vec2 v;varying float n;void main(){vec4 t=texture2D(m,v);if(t.a<.02)discard;vec3 c;if(gl_FrontFacing)c=t.rgb*(1.-.34*smoothstep(.1,1.6,n));else{float k=n/3.14159;c=mix(vec3(.80,.81,.86),vec3(.965,.965,.975),smoothstep(.45,1.,k));}gl_FragColor=vec4(c*t.a,t.a);}`;
 const sb=sv.getBoundingClientRect();
 const all=sks.map((a,i)=>{const im=ims[i],ww=a.offsetWidth,hh=a.offsetHeight,r=a.getBoundingClientRect(),cx=r.left+r.width/2-sb.left,cy=r.top+r.height/2-sb.top;
  const rot=parseFloat(getComputedStyle(a).getPropertyValue("--r"))||0;
  const tx=new T.Texture(im);tx.premultiplyAlpha=false;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=8;tx.needsUpdate=true;
  const ang=[2.5,.6,-2.5,.8,-.7,.5,2.3,-2.4,.7,-.5][i%10],D=new T.Vector2(Math.cos(ang),Math.sin(ang)),L=(Math.abs(D.x)*ww+Math.abs(D.y)*hh)/2;
  const q=new T.Mesh(new T.PlaneGeometry(ww,hh,80,80),new T.ShaderMaterial({uniforms:{m:{value:tx},c:{value:-L},R:{value:Math.min(ww,hh)*.13},d:{value:D}},vertexShader:VS,fragmentShader:FS,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
  q.position.set(cx-W/2,H/2-cy,i*900);q.rotation.z=-rot*Math.PI/180;q.visible=false;q.frustumCulled=false;q.renderOrder=i;S.add(q);return{q,L,a,done:false}});

 sv.classList.add("peel");
 const GAP=.32,DUR=.75,t0=performance.now()+250;
 const loop=now=>{const t=(now-t0)/1000;let left=0;
  all.forEach((o,i)=>{if(o.done)return;const k=Math.max(0,Math.min(1,(t-i*GAP)/DUR));o.q.visible=k>0;
   o.q.material.uniforms.c.value=-o.L*.55+(o.L*1.01+o.L*.55)*Math.pow(k,2.1);
   if(k>=1){o.done=true;o.q.visible=false;o.a.classList.add("on")}else left++});
  ren.render(S,cam);
  if(left)requestAnimationFrame(loop);else{sv.classList.remove("peel");cv.remove();ren.dispose();all.forEach(o=>{o.q.geometry.dispose();o.q.material.dispose()})}};
 requestAnimationFrame(loop);return true};
