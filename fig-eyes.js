// figurine : les yeux suivent la souris (un iris qui glisse sous les paupières) et clignent
window.figEyes=(dir)=>{
 const W=859,H=1832,E=[{"x": 230, "y": 460, "w": 152, "h": 99, "cx": 304.15668956493295, "cy": 509.8992476283938}, {"x": 513, "y": 460, "w": 155, "h": 98, "cx": 592.8809862494073, "cy": 509.43195827406356}],IR=77,FX=204,FY=415;
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;const ctx=cv.getContext("2d");
 const L=s=>{const i=new Image();i.src=dir+s;return i};
 const base=L("figurine.webp?v=4"),F=L("ferme.webp"),iris=L("iris.png"),M=E.map((_,i)=>L(`mask${i}.png`)),CI=E.map((_,i)=>L(`cils${i}.png`)),SH=E.map((_,i)=>L(`ombre${i}.png`));
 const all=[base,F,iris,...M,...CI,...SH];
 const off=E.map(e=>{const c=document.createElement("canvas");c.width=e.w;c.height=e.h;return c});
 let ready=false,u=0,v=0,vu=0,vv=0,blT=0,nextBlink=performance.now()+2500,wasClosed=false,pt=performance.now(),dirty=true;
 const fx=F.width,fy=F.height;
 const done=()=>all.every(i=>i.complete&&i.naturalWidth);
 const eye=i=>{const e=E[i],c=off[i],g=c.getContext("2d");g.globalCompositeOperation="source-over";g.clearRect(0,0,e.w,e.h);
  g.drawImage(iris,e.cx-e.x+u*e.w*.27-IR/2,e.cy-e.y+v*e.h*.26-IR/2,IR,IR);
  g.globalCompositeOperation="source-atop";g.drawImage(SH[i],0,0);
  g.globalCompositeOperation="destination-in";g.drawImage(M[i],0,0);
  g.globalCompositeOperation="source-over";g.drawImage(CI[i],0,0);
  ctx.clearRect(e.x,e.y,e.w,e.h);ctx.drawImage(base,e.x,e.y,e.w,e.h,e.x,e.y,e.w,e.h);ctx.drawImage(c,e.x,e.y)};
 const cl=x=>Math.max(-1,Math.min(1,x));
 // tu, tv : direction du regard entre -1 et 1 ; renvoie true si l'image a changé
 const tick=(tu,tv)=>{const t=performance.now(),dt=Math.min(.05,(t-pt)/1000);pt=t;
  if(!ready){if(!done())return false;ready=true;ctx.clearRect(0,0,W,H);ctx.drawImage(base,0,0)}
  const k=70,d=2*Math.sqrt(k)*.9;vu+=((cl(tu)-u)*k-vu*d)*dt;vv+=((cl(tv)-v)*k-vv*d)*dt;u+=vu*dt;v+=vv*dt;
  const moving=Math.abs(vu)+Math.abs(vv)>.002;
  if(!blT&&t>nextBlink){blT=t;nextBlink=t+2600+Math.random()*3800}
  const closed=blT&&t-blT<130;if(blT&&!closed)blT=0;
  if(!moving&&!dirty&&closed===wasClosed)return false;
  dirty=false;
  if(closed){ctx.clearRect(FX,FY,F.width,F.height);ctx.drawImage(base,FX,FY,F.width,F.height,FX,FY,F.width,F.height);E.forEach((_,i)=>eye(i));ctx.drawImage(F,FX,FY)}
  else{if(wasClosed){ctx.clearRect(FX,FY,F.width,F.height);ctx.drawImage(base,FX,FY,F.width,F.height,FX,FY,F.width,F.height)}E.forEach((_,i)=>eye(i))}
  wasClosed=closed;return true};
 return {canvas:cv,tick,ready:()=>ready};
};
