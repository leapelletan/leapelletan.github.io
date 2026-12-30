// « Ce que je fais » : des stickers en papier.
// À l'arrivée, chacun se déroule et se colle, un par un. Quand on en attrape un, il se décolle (un coin se soulève,
// on voit le dos blanc) ; quand on le pose, il se recolle à plat. L'effet reprend le motion design : la feuille
// s'enroule autour d'un cylindre. Le vrai sticker reste en dessous et se cache seulement pendant que le papier bouge.
// Sans WebGL ou avec les animations réduites : comportement habituel.
window.stkPeel=sv=>{
 if(!window.THREE||matchMedia("(prefers-reduced-motion:reduce)").matches)return false;
 const T=THREE,sks=[...sv.querySelectorAll(".sk")],ims=sks.map(a=>a.querySelector("img"));
 if(!sks.length||ims.some(m=>!m||!m.complete||!m.naturalWidth))return false;
 let ren;try{ren=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return false}
 const cv=ren.domElement;cv.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999";
 ren.setPixelRatio(Math.min(devicePixelRatio,2));sv.appendChild(cv);
 const S=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,-1e6,1e6);cam.position.z=1;let W=0,H=0;
 const fit=()=>{const w=sv.clientWidth,h=sv.clientHeight;if(w===W&&h===H)return;W=w;H=h;ren.setSize(W,H,false);cam.left=-W/2;cam.right=W/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix()};
 const VS=`uniform float c,R;uniform vec2 d;varying vec2 v;varying float n;void main(){v=uv;vec3 p=position;float s=dot(p.xy,d);n=0.;if(s>c){float a=s-c,t=a/R;vec2 q=p.xy-s*d;if(t<3.14159){s=c+R*sin(t);p.z=R*(1.-cos(t));n=t;}else{s=c-(a-3.14159*R);p.z=2.*R;n=3.14159;}p.xy=q+s*d;}
  vec4 w=modelMatrix*vec4(p.xy,0.,1.);w.y+=p.z*.3;w.z+=p.z;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const FS=`uniform sampler2D m;varying vec2 v;varying float n;void main(){vec4 t=texture2D(m,v);if(t.a<.02)discard;vec3 c;if(gl_FrontFacing)c=t.rgb*(1.-.34*smoothstep(.1,1.6,n));else{float k=n/3.14159;c=mix(vec3(.80,.81,.86),vec3(.965,.965,.975),smoothstep(.45,1.,k));}gl_FragColor=vec4(c*t.a,t.a);}`;
 // k : 0 = enroulé, 1 = à plat ; LIFT = décollé, tenu en main
 const LIFT=.78,cOf=(o,k)=>-o.L*.55+o.L*1.56*Math.pow(k,2.1);
 const all=sks.map((a,i)=>{const im=ims[i],ww=a.offsetWidth,hh=a.offsetHeight;
  const tx=new T.Texture(im);tx.premultiplyAlpha=false;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=8;tx.needsUpdate=true;
  const ang=[2.5,.6,-2.5,.8,-.7,.5,2.3,-2.4,.7,-.5][i%10],D=new T.Vector2(Math.cos(ang),Math.sin(ang)),L=(Math.abs(D.x)*ww+Math.abs(D.y)*hh)/2;
  const q=new T.Mesh(new T.PlaneGeometry(ww,hh,80,80),new T.ShaderMaterial({uniforms:{m:{value:tx},c:{value:-L},R:{value:Math.min(ww,hh)*.13},d:{value:D}},vertexShader:VS,fragmentShader:FS,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
  q.visible=false;q.frustumCulled=false;S.add(q);return{a,q,L,ww,k:0,from:0,to:0,dur:1,start:Infinity,busy:false}});
 let raf=0;const wake=()=>{if(!raf)raf=requestAnimationFrame(loop)};
 const go=(o,to,dur)=>{o.from=o.k;o.to=to;o.dur=dur;o.start=performance.now();o.busy=true;o.a.classList.remove("on");wake()};
 // place le papier exactement sur le vrai sticker (position, rotation, taille, ordre d'empilement)
 const place=o=>{const b=sv.getBoundingClientRect(),r=o.a.getBoundingClientRect(),cs=getComputedStyle(o.a),rot=parseFloat(cs.getPropertyValue("--r"))||0,sc=(parseFloat(cs.scale)||1)*(o.a.offsetWidth/o.ww),zi=parseInt(cs.zIndex)||0,ix=sks.indexOf(o.a);
  o.q.position.set(r.left+r.width/2-b.left-W/2,H/2-(r.top+r.height/2-b.top),zi*1000+ix);o.q.rotation.z=-rot*Math.PI/180;o.q.scale.set(sc,sc,1);o.q.renderOrder=zi*20+ix};
 const loop=now=>{raf=0;fit();let any=false;
  all.forEach(o=>{if(!o.busy){o.q.visible=false;return}any=true;
   if(now<o.start){o.q.visible=false;return}
   const p=Math.min(1,(now-o.start)/o.dur),e=p*p*(3-2*p);o.k=o.from+(o.to-o.from)*e;
   o.q.material.uniforms.c.value=cOf(o,o.k);place(o);o.q.visible=o.k>0;
   if(p>=1&&o.to===1){o.busy=false;o.q.visible=false;o.a.classList.add("on")}});
  ren.render(S,cam);if(any)raf=requestAnimationFrame(loop)};
 fit();sv.classList.add("peel");
 // arrivée : un par un, sans rebond
 const n0=performance.now();all.forEach((o,i)=>{o.dur=750;o.from=0;o.to=1;o.start=n0+250+i*320;o.busy=true});
 // attraper = décoller ; poser = recoller
 all.forEach(o=>{
  o.a.addEventListener("pointerdown",e=>{if(e.button)return;o.lift=true;go(o,LIFT,o.k>=1?260:200)});
  const drop=()=>{if(!o.lift)return;o.lift=false;go(o,1,520)};
  o.a.addEventListener("pointerup",drop);o.a.addEventListener("pointercancel",drop)});
 addEventListener("resize",wake);
 wake();return true};
