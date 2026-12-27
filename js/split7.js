/* Entrance: Operation Split 7. Hold to charge, discharge 100 million volts, 300 chunks. */
window.TNSSplit=function(el,ui){
const {calm,clamp,mix,sst,V,rng,noise,GLSL,BUMP}=FX,{sin,cos,PI,abs,min,max,hypot,sqrt,exp,random}=Math,N=300;
const S=FX.stage(el,{fov:36,exposure:1.05,glow:.42,vignette:.5}),{scene}=S,q=rng(41);

/* ---------- 300 Voronoi chunks of one rock ---------- */
const dir=(x,y,z)=>{const r=hypot(x,y,z)||1;return[x/r,y/r,z/r]},pits=[...Array(26)].map(()=>{const z=q()*2-1,a=q()*2*PI,s=sqrt(1-z*z);return[s*cos(a),z,s*sin(a),.10+q()**2.5*.42]});
const surf=(x,y,z)=>{let r=.80+.36*noise(x*1.5+9,y*1.5,z*1.5)+.15*noise(x*4+3,y*4,z*4)+.05*noise(x*11,y*11,z*11);
  for(const p of pits){const d=hypot(x-p[0],y-p[1],z-p[2])/p[3];if(d<1.35)r+=p[3]*(d<1?-.52*(1-d*d)+.10*d*d:.10*(1.35-d)/.35)}return r};
const memo=f=>{const M=new Map();return(x,y,z)=>{const k=Math.round(x*2e4)*4e10+Math.round(y*2e4)*2e5+Math.round(z*2e4);let v=M.get(k);if(v===undefined)M.set(k,v=f(x,y,z));return v}};
const seeds=[];while(seeds.length<N){let best,bd=-1;for(let k=0;k<7;k++){const u=dir(q()-.5,q()-.5,q()-.5),r=q()**(1/3)*.98,p=[u[0]*r,u[1]*r,u[2]*r];let d=9;for(const s of seeds)d=min(d,hypot(p[0]-s[0],p[1]-s[1],p[2]-s[2]));if(d>bd){bd=d;best=p}}seeds.push(best)}
const B=1.7,cube=()=>[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]].map(f=>f.map(i=>[i&1?B:-B,i&2?B:-B,i&4?B:-B]).reverse());
const clip=(F,n,c)=>{const out=[],cap=[];for(const f of F){const g=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],da=a[0]*n[0]+a[1]*n[1]+a[2]*n[2]-c,db=b[0]*n[0]+b[1]*n[1]+b[2]*n[2]-c;if(da<=0)g.push(a);if(da<=0!==db<=0){const t=da/(da-db),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];g.push(p);cap.push(p)}}if(g.length>2)out.push(g)}
  if(cap.length>2){const m=[0,1,2].map(i=>cap.reduce((s,p)=>s+p[i],0)/cap.length),u=dir(...(abs(n[0])<.6?[0,n[2],-n[1]]:[-n[2],0,n[0]])),w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    const an=p=>Math.atan2((p[0]-m[0])*w[0]+(p[1]-m[1])*w[1]+(p[2]-m[2])*w[2],(p[0]-m[0])*u[0]+(p[1]-m[1])*u[1]+(p[2]-m[2])*u[2]);out.push(cap.map(p=>[an(p),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]))}return out};
const P=[],NN=[],C=[],X=[],skin=memo(surf);
const gap=memo((x,y,z)=>{let a=9,b=9;for(const s of seeds){const d=(x-s[0])**2+(y-s[1])**2+(z-s[2])**2;if(d<a){b=a;a=d}else if(d<b)b=d}return sqrt(b)-sqrt(a)});
const slope=memo((x,y,z)=>{ // outward normal from two tangent steps
  const u=dir(x,y,z),a=dir(...(abs(u[0])<.6?[0,u[2],-u[1]]:[-u[2],0,u[0]])),b=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]],h=.03,m=skin(...u),at=(v)=>{const w=dir(u[0]+v[0]*h,u[1]+v[1]*h,u[2]+v[2]*h);return(surf(...w)-m)/h/m},ga=at(a),gb=at(b);
  return dir(u[0]-a[0]*ga-b[0]*gb,u[1]-a[1]*ga-b[1]*gb,u[2]-a[2]*ga-b[2]*gb)});
seeds.forEach((s,id)=>{let F=cube();const nb=seeds.map((o,j)=>[j,hypot(o[0]-s[0],o[1]-s[1],o[2]-s[2])]).sort((a,b)=>a[1]-b[1]).slice(1,60);
  for(const [j,d] of nb){const o=seeds[j],n=[(o[0]-s[0])/d,(o[1]-s[1])/d,(o[2]-s[2])/d];F=clip(F,n,(n[0]*(o[0]+s[0])+n[1]*(o[1]+s[1])+n[2]*(o[2]+s[2]))/2)}
  F=clip(F,dir(...s),1.32);
  const fix=p=>{const r=hypot(...p);if(r<.62)return[...p,0];const u=dir(...p),m=skin(...u);return r>m?[u[0]*m,u[1]*m,u[2]*m,1]:[...p,0]};
  const put=(a,b,c,dp)=>{const la=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),lb=hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]),lc=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),m=max(la,lb,lc),far=min(hypot(...a),hypot(...b),hypot(...c))>.72;
    if(m>(far?.15:.5)&&dp<9){const h=(u,w)=>[(u[0]+w[0])/2,(u[1]+w[1])/2,(u[2]+w[2])/2];if(m===la){const k=h(a,b);put(a,k,c,dp+1);put(k,b,c,dp+1)}else if(m===lb){const k=h(b,c);put(a,b,k,dp+1);put(a,k,c,dp+1)}else{const k=h(c,a);put(a,b,k,dp+1);put(k,b,c,dp+1)}return}
    const T=[fix(a),fix(b),fix(c)],e=[T[1][0]-T[0][0],T[1][1]-T[0][1],T[1][2]-T[0][2]],f=[T[2][0]-T[0][0],T[2][1]-T[0][1],T[2][2]-T[0][2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...n);if(l<1e-6)return;
    const on=T[0][3]+T[1][3]+T[2][3],outer=on===3||(on===2&&min(la,lb,lc)>=0&&T.every(t=>hypot(t[0],t[1],t[2])>skin(...dir(t[0],t[1],t[2]))*.93));for(const t of T){P.push(t[0],t[1],t[2]);
      if(outer)NN.push(...slope(t[0],t[1],t[2]));else NN.push(n[0]/l,n[1]/l,n[2]/l);
      C.push(s[0],s[1],s[2],id);X.push(outer?0:1,outer?gap(t[0],t[1],t[2]):0)}};
  for(const f of F)for(let i=1;i<f.length-1;i++)put(f[0],f[i],f[i+1],0)});
const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(NN,3));G.setAttribute('aC',new THREE.Float32BufferAttribute(C,4));G.setAttribute('aX',new THREE.Float32BufferAttribute(X,2));
const D=new Float32Array(N*2*4),tex=new THREE.DataTexture(D,N,2,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;
const U={tD:{value:tex},uHeat:{value:0},uChg:{value:0},uTm:{value:0},uWh:{value:1}};
const mat=new THREE.MeshStandardMaterial({color:0x3b3735,roughness:.9,metalness:.12});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=`attribute vec4 aC;attribute vec2 aX;uniform sampler2D tD;uniform float uWh;varying vec3 vR;varying vec2 vX;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>',`vec4 dp=texture2D(tD,vec2((aC.w+.5)/${N}.,.25)),dq=texture2D(tD,vec2((aC.w+.5)/${N}.,.75));vec3 objectNormal=qr(dq,normal);`)
   .replace('#include <begin_vertex>',`vR=position;vX=aX;vec3 transformed=qr(dq,(position-aC.xyz)*(1.-.10*aX.x*uWh))*dp.w+dp.xyz;`);
  s.fragmentShader=`varying vec3 vR;varying vec2 vX;uniform float uHeat,uChg,uTm;${GLSL}${BUMP}\n`+s.fragmentShader
   .replace('#include <color_fragment>',`float f1=fbm(vR*5.),f2=fbm(vR*21.+3.);diffuseColor.rgb*=mix(.35,1.35,f1)*mix(.55,1.25,f2);`)
   .replace('#include <normal_fragment_maps>',`normal=bumpN(normal,-vViewPosition,(f1*.16+f2*.045));`)
   .replace('#include <emissivemap_fragment>',`float ri=1.-abs(2.*fbm(vR*8.+4.)-.98),ve=pow(clamp(ri,0.,1.),14.);totalEmissiveRadiance+=vX.x*(vec3(2.6,.34,.03)*ve*(.55+uHeat*3.)+mix(vec3(1.2,.09,.0),vec3(5.,1.9,.5),uHeat)*uHeat*uHeat*(.25+f1));
     float ed=smoothstep(.034,.0,vX.y+(f2-.5)*.05)*(1.-vX.x);float pu=.6+.4*sin(vR.x*9.+uTm*16.+vR.y*6.);totalEmissiveRadiance+=vec3(1.6,2.6,9.)*ed*uChg*uChg*pu*1.5;`)};
const rock=new THREE.Mesh(G,mat);rock.frustumCulled=false;scene.add(rock);

/* ---------- light, stars, bottle ---------- */
FX.stars(scene);
const sun=new THREE.DirectionalLight(0xffd9b8,5.2);sun.position.set(6,4.2,-3.6);scene.add(sun);
const red=new THREE.DirectionalLight(0xff2a12,.7);red.position.set(-7,-3.5,-1.2);scene.add(red);
const fill=new THREE.DirectionalLight(0x8fa6c8,.10);fill.position.set(-2,4,8);scene.add(fill);
const arc=new THREE.PointLight(0x7f9cff,0,14,1.6);scene.add(arc);
const bottle=new THREE.Group();scene.add(bottle);
{const lathe=(p,m)=>{const x=new THREE.Mesh(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),48),m);bottle.add(x);return x};
 const glass=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uC:U.uChg},vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying vec3 n,e;uniform float uC;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.5,.05,.03)*(.03+pow(f,3.)*.75)*(1.+uC*1.4),1.);}'});
 lathe([[0,-.62],[.34,-.62],[.42,-.54],[.42,.20],[.36,.40],[.20,.54],[.17,.66]],glass);
 const st=new THREE.MeshStandardMaterial({color:0x34363b,metalness:.95,roughness:.34}),ring=(r,h,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),st);m.position.y=y;bottle.add(m)};
 ring(.47,.16,-.68);ring(.40,.10,-.80);ring(.23,.16,.72);ring(.17,.12,.85);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,m=new THREE.Mesh(new THREE.BoxGeometry(.05,1.36,.05),st);m.position.set(cos(a)*.45,-.02,sin(a)*.45);bottle.add(m)}
 st.envMap=FX.env(S,[[-6,5,7,5,5,.5,3,3,3.4],[8,1,2,.5,8,4,5,1,.6],[0,-8,3,10,.5,8,.6,.1,.05]],[.02,.01,.01])}
const inner=FX.bolts(scene,[5,7,15],500),big=FX.bolts(scene,[16,20,38],1600),creep=FX.bolts(scene,[4,6,14],900),dust=FX.sparks(scene,4200),bl=new THREE.PointLight(0x8fa8ff,.4,5);scene.add(bl);

/* ---------- chunks: position and spin ---------- */
const Q=()=>new THREE.Quaternion(),c0=seeds.map(s=>V(...s)),ch=c0.map(()=>({p:V(),q:Q(),p0:V(),q0:Q(),s0:1,s:1,v:V(),ax:V(),w:0,lp:V(),lq:Q(),ls:.3,d:0,o:V()}));
let logo=false,goal=false,t0=-1,chg=0,hold=false,fired=0,R0=1,RC=V(),spin=Q(),mouse=V(),next=0,armed=true,pts=null;
const letters=()=>{const c=document.createElement('canvas');c.width=900;c.height=300;const g=c.getContext('2d');g.font='850 expanded 250px Saira, "Arial Black", sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText('TNS',450,240);
  const d=g.getImageData(0,0,900,300).data,A=[];for(let y=0;y<300;y+=4)for(let x=0;x<900;x+=4)if(d[(y*900+x)*4]>127)A.push([x,y]);
  if(A.length<N)return null;const k=rng(9);let K=[...Array(N)].map((_,i)=>A[(i+.5)/N*A.length|0].slice());
  for(let it=0;it<14;it++){const s=K.map(()=>[0,0,0]);for(const a of A){let b=0,bd=1e9;for(let i=0;i<N;i++){const d=(a[0]-K[i][0])**2+(a[1]-K[i][1])**2;if(d<bd){bd=d;b=i}}s[b][0]+=a[0];s[b][1]+=a[1];s[b][2]++}K=K.map((p,i)=>s[i][2]?[s[i][0]/s[i][2],s[i][1]/s[i][2]]:A[k()*A.length|0].slice())}
  const xs=A.map(a=>a[0]),ys=A.map(a=>a[1]),x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys),w=x1-x0;return{P:K.map(p=>[(p[0]-(x0+x1)/2)/w,-(p[1]-(y0+y1)/2)/w]),r:sqrt(A.length*16/N/PI)/w,h:(y1-y0)/w}};
const place=()=>{const h=2*Math.tan(S.cam.fov*PI/360)*9,w=h*S.cam.aspect,nar=S.cam.aspect<.95;
  R0=nar?min(w*.42,h*.21):min(h*.40,w*.27);RC.set(nar?w*.08:w*.17,nar?h*.17:h*.085,0);bottle.position.set(nar?w*.235:w*.27,nar?-h*.012:-h*.20,2.6);bottle.scale.setScalar(nar?.44:.72);bottle.rotation.set(.16,.3,-.16);
  if(pts){const W=min(w*(nar?.88:.84),h*1.42),order=c0.map((c,i)=>i).sort((a,b)=>c0[a].x-c0[b].x),tg=pts.P.map((p,i)=>i).sort((a,b)=>pts.P[a][0]-pts.P[b][0]),k=rng(77);
    order.forEach((i,j)=>{const p=pts.P[tg[j]],c=ch[i];c.lp.set(p[0]*W,p[1]*W+h*(nar?.16:.14),(k()-.5)*.16);c.ls=pts.r*W/.165*1.14;c.lq.setFromEuler(new THREE.Euler(k()*6,k()*6,k()*6))})}};
S.onsize=place;place();
(document.fonts&&document.fonts.load?document.fonts.load('850 100px Saira').catch(()=>{}):Promise.resolve()).then(()=>{pts=letters();place()});

const top=V(),tp=()=>top.set(0,.92,0).applyEuler(bottle.rotation).multiplyScalar(bottle.scale.x).add(bottle.position);
const fire=()=>{if(!pts)return;fired++;hold=false;chg=1;goal=!logo;t0=S.t;armed=false;for(const c of ch){c.p0.copy(c.p);c.q0.copy(c.q);c.s0=c.s;c.v.copy(c.p).sub(logo?V(0,c.p.y*.3,-1):RC).normalize().multiplyScalar(logo?2.5+random()*5:1.5+random()**2*9).add(V(random()-.5,random()-.5,random()-.3).multiplyScalar(2.4));c.ax.set(random()-.5,random()-.5,random()-.5).normalize();c.w=(random()-.5)*9;c.d=random()*.7}
  S.flash=calm?.1:.9;S.shake=calm?0:.75;S.U.uA.value=calm?0:.05;U.uHeat.value=1;FX.snd.drone(0);FX.snd.thunder();FX.snd.boom(1.6);
  if(!calm){dust.burst(logo?V(0,.8,0):RC,1500,9,[5,2.2,.8],2.2,.035);dust.burst(logo?V(0,.8,0):RC,900,5,[1.2,1.5,3.6],1.6,.05)}
  ui.fired(goal,fired)};
const press=v=>{if(v&&t0>=0)return;hold=v;if(!v)FX.snd.drone(0)};

/* ---------- frame ---------- */
const e=new THREE.Euler(),qa=Q(),tq=Q(),tpv=V(),ray=V(),free=V(),qf=Q(),qw=Q();let ry=0;
S.frame=(dt,t)=>{
  const busy=t0>=0,k=t-t0+(calm?9:0);dust.tick(t,S.cv.height);U.uTm.value=t;
  if(hold&&!busy){chg=min(1,chg+dt/1.9);if(t>next){FX.snd.zap(.08+chg*.35);next=t+.28-chg*.2}FX.snd.drone(chg);S.shake=max(S.shake,chg*chg*.05);if(chg>=1)fire()}
  else if(!busy)chg=max(0,chg-dt*.9);else chg=max(0,1-k*2.2);
  ui.volts(busy?0:chg,busy);U.uWh.value=!busy&&!logo?1:0;
  S.U.uA.value*=exp(-dt*3);S.U.uE.value=1.05-(busy?0:chg*.35);U.uChg.value=busy?0:chg;U.uHeat.value*=exp(-dt*(busy?.75:.9));
  ry+=dt*(calm?0:.055);e.set(.28,ry,.2);spin.setFromEuler(e);
  // pointer in the letter plane
  const hh=Math.tan(S.cam.fov*PI/360)*9;mouse.set(S.ptr.x*hh*S.cam.aspect,S.ptr.y*hh,0);
  const T=2.0,LEN=2.7;
  ch.forEach((c,i)=>{
    const rockT=()=>{tpv.copy(c0[i]).applyQuaternion(spin).multiplyScalar(R0).add(RC);tq.copy(spin);return R0};
    const logoT=()=>{tpv.copy(c.lp);if(!calm){tpv.z+=sin(t*.9+i)*.03;tpv.y+=sin(t*.6+c.lp.x*.8)*.035}qw.setFromAxisAngle(c.ax,sin(t*.4+i)*.12);tq.copy(c.lq).multiply(qw);return c.ls};
    if(!busy){c.s=(logo?logoT:rockT)();
      if(logo&&S.ptr.in&&!calm){ray.copy(tpv).sub(mouse);ray.z=0;const d=ray.length();if(d<1.05)c.o.lerp(ray.multiplyScalar((1.05-d)/(d+.1)*.8).add(V(0,0,(1.05-d)*1.2)),1-exp(-dt*9))}c.o.multiplyScalar(exp(-dt*3.2));
      c.p.copy(tpv).add(c.o);c.q.copy(tq);return}
    const f=(1-exp(-1.25*k))/1.25,u=clamp((k-T-c.d)/LEN);free.copy(c.v).multiplyScalar(f).add(c.p0);qf.setFromAxisAngle(c.ax,c.w*f).multiply(c.q0);
    if(u<=0){c.p.copy(free);c.q.copy(qf);c.s=c.s0;return}
    const s=(goal?logoT:rockT)(),m=u*u*u*(u*(u*6-15)+10);c.p.copy(free).lerp(tpv,m);c.q.copy(qf).slerp(tq,m);c.s=mix(c.s0,s,m)});
  if(busy&&k>T+.7+LEN){logo=goal;t0=-1;for(const c of ch)c.o.set(0,0,0);ui.settled(logo)}
  ch.forEach((c,i)=>{D[i*4]=c.p.x;D[i*4+1]=c.p.y;D[i*4+2]=c.p.z;D[i*4+3]=c.s;const j=(N+i)*4;D[j]=c.q.x;D[j+1]=c.q.y;D[j+2]=c.q.z;D[j+3]=c.q.w});tex.needsUpdate=true;
  // electricity
  tp();const ib=busy&&k<.6?0:1,n=1+(chg*5|0);
  if(ib&&(random()<.45+chg)){const L=[];for(let i=0;i<n;i++){const a=random()*2*PI,A=V(cos(a)*.12,-.56,sin(a)*.12),Z=V(cos(a+2)*.1,.62,sin(a+2)*.1);for(const p of [A,Z])p.applyEuler(bottle.rotation).multiplyScalar(bottle.scale.x).add(bottle.position);L.push({p:FX.jag(A,Z,.5+chg*.25,5),w:.006+chg*.007})}inner.set(calm&&!hold?L.slice(0,1):L,S.pos)}else if(!ib||!calm)inner.set(null);
  bl.position.copy(bottle.position);bl.intensity=(busy?0:.5+chg*5*(.7+random()*.3));
  if(!busy&&chg>.3&&!calm){const L=[];for(let i=0;i<chg*7;i++){const c=ch[random()*N|0].p,d=ch[random()*N|0].p;if(c.distanceTo(d)<R0*.9&&c.z>-.2)L.push({p:FX.jag(c.clone().add(V(0,0,.25)),d.clone().add(V(0,0,.25)),.45,5),w:.007+chg*.006})}creep.set(L,S.pos)}else creep.set(null);
  if(busy&&k<.5&&!calm){const tg=goal?RC:V(0,.8,0);if(random()<.75){let L=[];for(let i=0;i<3;i++)L=L.concat(FX.strike(top,tg.clone().add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(i?3:.7)),.36,i?.028:.085*(1.2-k*1.6),i?2:7));big.set(L,S.pos)}arc.position.copy(tg).add(V(0,.4,2.6));arc.intensity=60*(1-k*2)}else{big.set(null);arc.position.copy(top).lerp(RC,.55).add(V(0,0,2));arc.intensity=busy?arc.intensity*exp(-dt*4):chg*chg*7*(.6+random()*.4)}
  if(!calm){S.pos.x+=((S.ptr.in?S.ptr.x*.35:0)-S.pos.x)*(1-exp(-dt*2));S.pos.y+=((S.ptr.in?S.ptr.y*.2:0)-S.pos.y)*(1-exp(-dt*2))}
  S.pos.z=9-(busy?0:chg*.55);S.look.set(S.pos.x*.35,S.pos.y*.35,0)};
S.frame(0,0);S.draw();
return{press,rock(){logo=goal=false;t0=-1;chg=0;hold=false;U.uHeat.value=0;for(const c of ch)c.o.set(0,0,0)},fire:()=>{if(t0<0)fire()},busy:()=>t0>=0,S,get logo(){return logo},tris:P.length/9}};
