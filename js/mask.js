/* TNS Infernal Mask: procedural 3D model. Requires three.js r128. */
const RUNES={
 DOWN:'M18 14H82M50 14V68M28 46L50 70L72 46M12 88H88M30 14V32M70 14V32',
 STOP:'M50 14A36 36 0 1 1 49.9 14M4 50H30M70 50H96M50 41A9 9 0 1 1 49.9 41',
 TEAR:'M43 8L32 38L45 52L28 92M57 8L68 38L55 52L72 92M27 24L8 16M73 24L92 16M26 70L8 80M74 70L92 80'};
{
/* ---------- Geometry: distance functions meshed with surface nets ---------- */
const {abs,min,max,sqrt,hypot,sin,cos,PI,exp}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4}, smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,a,b,c)=>{const k0=hypot(x/a,y/b,z/c),k1=hypot(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-min(a,b,c):k0*(k0-1)/k1};
const seg3=(x,y,z,a,b,r)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return hypot(px-bx*h,py-by*h,pz-bz*h)-r};
const seg2=(x,y,ax,ay,bx,by)=>{bx-=ax;by-=ay;x-=ax;y-=ay;const h=clamp((x*bx+y*by)/(bx*bx+by*by),0,1);return hypot(x-bx*h,y-by*h)};

const base=(x,y,z)=>{ // head form, x>=0
  let d=ell(x,y-.35,z+.12,.86,1.02,1.17);
  d=smin(d,ell(x,y+.55,z-.1,.58,.88,.85),.34);
  d=smax(d,.62*x+.785*z-.735,.07);
  d=smax(d,.5*x-.35*y+.79*z-.80,.06);
  d=smax(d,.93*x-.2*y+.31*z-.80,.09);
  return d};
const DISC=[0,.83,.86], DN=[0,.30,.954];
const mouthY=[-.40,-.65,-.90], mouthL=[.36,.29,.21];
const slit=(i,x,y)=>seg2(x,y,0,mouthY[i],mouthL[i],mouthY[i]+mouthL[i]*.5)-.046;
const eye=(x,y)=>seg2(x,y,.17,.25,.55,.43)-.05+.03*clamp((x-.17)/.38,0,1);
const shell=(x,y,z)=>{
  x=abs(x);
  const b=base(x,y,z);
  let d=b;
  d=smin(d,seg3(x,y,z,[0,.36,.93],[.66,.66,.46],.085),.07);        // brow
  d=smin(d,seg3(x,y,z,[.70,.06,.30],[.34,-.20,.68],.07),.12);       // cheeks
  d=smin(d,max(b-.075,x-.05,1.10-y),.05);                           // crest
  if(d<.2){
    const dx=x,dy=y-DISC[1],dz=z-DISC[2],r=hypot(dx,dy,dz);
    if(y>.5+.35*x||z<.12){const f=((r-.26)/.085)%1;if(r>.26)d+=.014*sst(.16,.07,abs(f-.5))}   // record grooves
    const h=dy*DN[1]+dz*DN[2],q=sqrt(max(r*r-h*h,0));
    d=smin(d,max(abs(q-.225)-.03,abs(h)-.085),.03);
    d=max(d,-max(q-.195,.01-h));                                    // rune recess
  }
  d=max(d,-(b+.10));                                                // hollow
  if(z>.1){d=smax(d,-eye(x,y),.025);for(let i=0;i<3;i++)d=smax(d,-slit(i,x,y),.025)}
  d=smax(d,-seg3(x,y,z,[0,-2,-.32],[0,-.9,-.28],.47),.04);          // neck
  return d};
const cut=(y,z)=>z-.02-.16*y;
const F={
  front:(x,y,z)=>max(shell(x,y,z),.007-cut(y,z)),
  back:(x,y,z)=>max(shell(x,y,z),cut(y,z)+.007,-1.12-y),
  core:(x,y,z)=>{x=abs(x);const b=base(x,y,z);let d=smax(b+.17,y-.62,.05);d=smax(d,-.05-z,.05);d=smax(d,-1.2-y,.05);
    const r=((y+.27)/.125+40)%1;return d+.02*sst(.3,.15,abs(r-.5))},
};
const glowF=s2=>(x,y,z)=>{x=abs(x);return max(abs(base(x,y,z)+.135)-.02,s2(x,y)-.035,.15-z)};

function mesh(f,lo,hi,c){ // surface nets with coarse culling
  const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/c)+1),[X,Y,Z]=n,g=new Float32Array(X*Y*Z),B=7,rad=B*c*.87*1.35+c*2;
  for(let k=0;k<Z;k+=B)for(let j=0;j<Y;j+=B)for(let i=0;i<X;i+=B){
    const m=(B-1)/2,d=f(lo[0]+(i+m)*c,lo[1]+(j+m)*c,lo[2]+(k+m)*c),far=abs(d)>rad;
    for(let w=k;w<min(k+B,Z);w++)for(let v=j;v<min(j+B,Y);v++)for(let u=i,q=u+X*(v+Y*w);u<min(i+B,X);u++,q++)
      g[q]=far?d:f(lo[0]+u*c,lo[1]+v*c,lo[2]+w*c)}
  const id=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],I=[],S=[1,X,X*Y],e=c*.6;
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    const q=i+X*(j+Y*k);let s=0;
    for(let t=0;t<8;t++)if(g[q+(t&1)+(t>>1&1)*X+(t>>2)*X*Y]<0)s++;
    if(s===0||s===8)continue;
    let px=0,py=0,pz=0,m=0;
    for(let a=0;a<8;a++)for(let b=0;b<3;b++){if(a>>b&1)continue;const a2=a|1<<b,
      da=g[q+(a&1)+(a>>1&1)*X+(a>>2)*X*Y],db=g[q+(a2&1)+(a2>>1&1)*X+(a2>>2)*X*Y];
      if(da<0===db<0)continue;const t=da/(da-db);
      px+=(a&1)+(b===0?t:0);py+=(a>>1&1)+(b===1?t:0);pz+=(a>>2)+(b===2?t:0);m++}
    const x=lo[0]+(i+px/m)*c,y=lo[1]+(j+py/m)*c,z=lo[2]+(k+pz/m)*c;
    id[q]=P.length/3;P.push(x,y,z);
    const a=f(x+e,y-e,z-e),b=f(x-e,y-e,z+e),cc=f(x-e,y+e,z-e),d=f(x+e,y+e,z+e);
    const nx=a-b-cc+d,ny=-a-b+cc+d,nz=-a+b-cc+d,l=hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l)}
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){
    const q=i+X*(j+Y*k),s=g[q]<0;
    for(let a=0;a<3;a++){if(s===g[q+S[a]]<0)continue;
      const b=S[(a+1)%3],d=S[(a+2)%3],v=[id[q-b-d],id[q-d],id[q],id[q-b]];
      if(min(...v)<0)continue;
      s?I.push(v[0],v[1],v[2],v[0],v[2],v[3]):I.push(v[0],v[2],v[1],v[0],v[3],v[2])}}
  const G=new THREE.BufferGeometry();
  G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);return G}

/* ---------- Scene ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ICE=0x7dbbff;
/* the mask itself, reusable on any stage */
async function model(){
  const metal=new THREE.MeshStandardMaterial({color:0x181a1f,metalness:.82,roughness:.36,envMapIntensity:.7}),
        dark=new THREE.MeshStandardMaterial({color:0x0d0e11,metalness:.75,roughness:.45,envMapIntensity:.7});
  const lit=()=>new THREE.MeshBasicMaterial({color:ICE});
  const mask=new THREE.Group();
  const part={},add=(name,m)=>{(part[name]||(part[name]=new THREE.Group(),mask.add(part[name]),part[name])).add(m);m.castShadow=m.receiveShadow=true;return m};
  const tick=()=>new Promise(r=>setTimeout(r));

  await tick();
  add('front',new THREE.Mesh(mesh(F.front,[-1.05,-1.5,-.3],[1.05,1.6,1.2],.0165),metal));await tick();
  add('back',new THREE.Mesh(mesh(F.back,[-1.05,-1.25,-1.45],[1.05,1.6,.35],.0185),metal));await tick();
  add('core',new THREE.Mesh(mesh(F.core,[-.85,-1.35,-.2],[.85,.75,1],.024),dark));await tick();
  const mouths=[0,1,2].map(i=>{const m=add('core',new THREE.Mesh(mesh(glowF((x,y)=>slit(i,x,y)),[-.5,-1.1,.1],[.5,0,1.05],.013),lit()));m.castShadow=m.receiveShadow=false;return m});
  const eyes=add('core',new THREE.Mesh(mesh(glowF(eye),[-.7,.05,.1],[.7,.6,1.05],.013),lit()));eyes.castShadow=false;

  // horns
  const U={uP:{value:-1},uH:{value:0}},hornMat=metal.clone();hornMat.side=THREE.DoubleSide;
  hornMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='attribute vec2 aT;varying vec2 vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;');
    s.fragmentShader='varying vec2 vT;uniform float uP,uH;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
     `#include <emissivemap_fragment>
      float along=vT.x,ang=abs(vT.y);float sl=smoothstep(.30,.24,ang)*smoothstep(.16,.2,along)*smoothstep(.93,.9,along);
      sl*=smoothstep(.20,.26,abs(fract(along*15.)-.5));float g=(1.-along)-uP;
      diffuseColor.rgb*=mix(1.,.12,sl);totalEmissiveRadiance+=vec3(.35,.68,1.)*sl*(.45+uH*1.5+5.*exp(-g*g*60.));`)};
  const hornCurve=new THREE.CatmullRomCurve3([[.42,.86,-.1],[.80,1.10,-.14],[1.28,1.18,-.26],[1.70,1.42,-.34],[1.93,1.90,-.26],[1.84,2.42,-.02],[1.60,2.78,.22]].map(p=>new THREE.Vector3(.42+(p[0]-.42)*.88,.86+(p[1]-.86)*.8,p[2])));
  const horn=s=>{const A=260,C=40,P=[],T=[],I=[],z=new THREE.Vector3(0,0,1);
    for(let i=0;i<=A;i++){const t=i/A,c=hornCurve.getPoint(t),d=hornCurve.getTangent(t),n=z.clone().addScaledVector(d,-z.dot(d)).normalize(),b=d.clone().cross(n);
      const saw=(t*15+.5)%1,r=(.31*(1-t)**.85+.055)*(1+.10*(1-saw)*sst(0,.12,saw));
      for(let j=0;j<=C;j++){const a=(j/C-.5)*2*PI,e=r*(1+.12*max(0,cos(a))**6);const v=c.clone().addScaledVector(n,cos(a)*e).addScaledVector(b,sin(a)*e*.9);P.push(v.x*s,v.y,v.z);T.push(t,a)}}
    for(let i=0;i<A;i++)for(let j=0;j<C;j++){const q=i*(C+1)+j,w=q+C+1;s>0?I.push(q,q+1,w,w,q+1,w+1):I.push(q,w,q+1,w,w+1,q+1)}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('aT',new THREE.Float32BufferAttribute(T,2));G.setIndex(I);G.computeVertexNormals();return G};
  const tips=[];
  for(const [name,s] of [['hornR',1],['hornL',-1]]){
    add(name,new THREE.Mesh(horn(s),hornMat));
    const e=hornCurve.getPoint(1),d=hornCurve.getTangent(1);e.x*=s;d.x*=s;const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d);
    const cap=(r1,r2,h,o,m)=>{const k=add(name,new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,32),m));k.position.copy(e).addScaledVector(d,o);k.quaternion.copy(q);return k};
    cap(.10,.085,.13,.04,dark);tips.push(cap(.088,.088,.035,.12,lit()));cap(.03,.10,.22,.25,metal)}
  // rune disc
  const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
  const drawRune=(w,on)=>{cx.fillStyle='#07090c';cx.fillRect(0,0,256,256);cx.save();cx.translate(48,48);cx.scale(1.6,1.6);cx.lineWidth=9;cx.strokeStyle=on?'#eaf4ff':'#7f9ab8';cx.stroke(new Path2D(RUNES[w]));cx.restore();tex.needsUpdate=true};
  drawRune('STOP',false);tex.encoding=THREE.sRGBEncoding;
  const disc=add('disc',new THREE.Mesh(new THREE.CylinderGeometry(.188,.188,.05,64),[dark,new THREE.MeshBasicMaterial({map:tex}),dark]));
  disc.position.set(DISC[0],DISC[1]+DN[1]*.015,DISC[2]+DN[2]*.015);disc.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...DN));disc.rotateY(PI/2);
  // collar and stand
  const ring=(r,t,y,m)=>{const k=add('collar',new THREE.Mesh(new THREE.TorusGeometry(r,t,20,80),m));k.rotation.x=PI/2;k.position.set(0,y,-.3);return k};
  ring(.60,.085,-1.27,metal);ring(.60,.05,-1.40,dark);ring(.56,.022,-1.475,lit());
  for(const a of [-.62,-.21,.21,.62]){const x=sin(a)*.74,z=-.3-cos(a)*.74,k=(r,h,y,m)=>{const c=add('collar',new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,28),m));c.position.set(x,y,z)};
    k(.125,.62,-1.28,dark);k(.135,.10,-.98,metal);k(.135,.10,-1.58,metal);k(.129,.03,-1.28,lit())}
  return{mask,part,mouths,eyes,tips,U,drawRune,metal,dark,lit}}
async function mount(o){
  const {stage,before,big=null,tags=null,pads=()=>[0,0],onWord=()=>{},shift=.07}=o;
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
  R.setPixelRatio(min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  stage.insertBefore(R.domElement,before);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60);
  { // studio light as environment
    const e=new THREE.Scene(),box=(x,y,z,w,h,d,r,g,b)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b)}));m.position.set(x,y,z);e.add(m)};
    const room=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:new THREE.Color(.07,.016,.012)}));e.add(room);
    box(-8,7,7,6,5,.5,9,9.4,10);box(9,3,3,.5,9,4,5,5.4,6);box(-10,0,-4,.5,8,5,7,1.3,.7);box(10,-1,-6,.5,8,5,7,1.3,.7);box(0,11,-2,9,.5,5,4,4,4.2);box(0,-9,3,14,.5,10,1,.18,.1);
    const pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(e,.03).texture}
  const key=new THREE.DirectionalLight(0xfff4ea,1.7);key.position.set(-4,7,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.02;
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});sc.add(key);
  const mouthL1=new THREE.PointLight(ICE,0,5);mouthL1.position.set(0,-.7,1.5);sc.add(mouthL1);

  const {mask,part,mouths,eyes,tips,U,drawRune,metal,dark,lit}=await model();sc.add(mask);
  const FLOOR=-2.3,stand=new THREE.Group();mask.add(stand);
  const st=(r1,r2,h,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,64),dark);m.position.set(0,y,-.3);m.castShadow=m.receiveShadow=true;stand.add(m)};
  st(.09,.09,1.4,-1.6);st(.62,.7,.09,FLOOR+.045);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.5,color:0x1c0000}));floor.rotation.x=-PI/2;floor.position.y=FLOOR;floor.receiveShadow=true;sc.add(floor);

  // drones (12 parts each) and projectiles
  const boneM=new THREE.MeshStandardMaterial({color:0x7a6654,metalness:.2,roughness:.6,envMapIntensity:.3});
  const homes=o.homes||[[-3.0,.75,-.5],[3.05,.35,-.3],[-2.35,-1.05,.7],[2.45,-1.25,.8],[-3.9,-.35,-2.0],[3.9,2.1,-1.7]],bits=[];
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])bits.push([x*.125,y*.075,z*.165,.24,.14,.32]);
  for(const x of [-1,1])bits.push([x*.42,.03,0,.32,.045,.42],[x*.62,.03,0,.07,.2,.5]);
  const drones=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),boneM,homes.length*bits.length);drones.castShadow=drones.receiveShadow=true;drones.frustumCulled=false;sc.add(drones);
  let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const bitR=homes.map(()=>bits.map(()=>[rnd()-.5,rnd()-.5,rnd()-.5,.7+rnd()*.7]));
  const NB=26,shot=new THREE.LatheGeometry([[0,.24],[.03,.19],[.055,.10],[.062,0],[.062,-.2],[.05,-.21],[0,-.21]].map(p=>new THREE.Vector2(...p)).reverse(),20);
  const bullets=new THREE.InstancedMesh(shot,boneM.clone(),NB),rip=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.035,8,48),new THREE.MeshBasicMaterial({color:ICE,transparent:true,opacity:.9}),NB);
  bullets.castShadow=true;bullets.frustumCulled=rip.frustumCulled=false;sc.add(bullets,rip);
  const BL=[...Array(NB)].map((_,i)=>{const side=i%2?1:-1,az=side*(.42+rnd()*1.15),el=-.38+rnd()*1.0,r=2.15+rnd()*.9;
    const d=new THREE.Vector3(sin(az)*cos(el),sin(el),cos(az)*cos(el)),p=d.clone().multiplyScalar(r).add(new THREE.Vector3(0,.1,0));p.y=max(p.y,FLOOR+.4);
    return{p,d:d.clone().add(new THREE.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(.3)).normalize(),r:rnd()}});
  const wave=new THREE.Mesh(new THREE.RingGeometry(.94,1,96),new THREE.MeshBasicMaterial({color:ICE,transparent:true,side:THREE.DoubleSide}));wave.rotation.x=-PI/2;wave.position.y=FLOOR+.02;sc.add(wave);

  /* ---------- State ---------- */
  let word=null,t0=0,ex=0,exT=0,yaw=.0,pitch=.06,userYaw=0,drag=null,narrow=1,lum=o.dark?.16:1,lumT=lum,near=o.dark?.62:1,nearT=near,W=1,H=1,padT=0,padB=0;
  const HIT=calm?0:.42,HOLD=5.2,END=6.3;let fall=0,fv=0,tear=0;
  const speak=w=>{if(word===w&&!calm){t0=performance.now()/1000-HOLD;return}word=w;t0=performance.now()/1000;drawRune(w,true);if(big){big.textContent=w;big.classList.remove('on')}onWord(w)};
  const el=R.domElement;
  el.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!drag)return;userYaw+=(e.clientX-drag[0])*.008;pitch=clamp(pitch+(e.clientY-drag[1])*.004,-.12,.7);drag=[e.clientX,e.clientY]});
  for(const n of ['pointerup','pointercancel'])el.addEventListener(n,()=>drag=null);

  const EX={front:[0,0,1.25],back:[0,.05,-1.25],hornR:[.7,.2,-.1],hornL:[-.7,.2,-.1],disc:[0,.35,1.85],core:[0,0,0],collar:[0,-.28,-.1]};
  const TG=[['Acoustic horn','hornL',[-1.6,1.75,-.2]],['Rune disc','disc',[0,1.12,.86]],['Face plate','front',[0,-1.32,.5]],['Acoustic core','core',[0,.72,.3]],['Rear shell','back',[0,-1.15,-1.0]],['Power collar','collar',[0,-1.7,-1.0]]];
  if(tags)tags.innerHTML=TG.map(t=>`<span>${t[0]}</span>`).join('');const tagEl=tags?[...tags.children]:[];

  const size=()=>{W=stage.clientWidth;H=stage.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;[padT,padB]=pads(W,H);narrow=clamp(W/H/1.15,.5,1)};
  const ro=new ResizeObserver(size);ro.observe(stage);size();
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),SC=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),ZA=new THREE.Vector3(0,0,1),v=new THREE.Vector3();
  let vis=true,last=0;const io=new IntersectionObserver(e=>vis=e[0].isIntersecting);io.observe(stage);

  function frame(ms){
    requestAnimationFrame(frame);if(!vis&&last)return;
    const now=ms/1000,dt=min(now-last,.05);last=now;
    let t=word?performance.now()/1000-t0:0;
    if(word&&t>END){word=null;t=0;drawRune('STOP',false);onWord(null)}
    const act=word&&t>=HIT&&t<HOLD,hitAge=word?t-HIT:0;
    if(big)big.classList.toggle('on',!!act);
    lum+=(lumT-lum)*(calm?1:1-exp(-dt*1.6));R.toneMappingExposure=1.12*lum;near+=(nearT-near)*(calm?1:1-exp(-dt*1.1));
    ex+=(exT-ex)*(calm?1:1-exp(-dt*5));
    // light
    const idx=word?['DOWN','STOP','TEAR'].indexOf(word):-1,fl=act?1+.12*sin(now*31)*(calm?0:1):0;
    mouths.forEach((m,i)=>m.material.color.set(ICE).multiplyScalar(i===idx&&act?2.6*fl:word?.12:.75));
    eyes.material.color.set(ICE).multiplyScalar(act?2.2:1.1);tips.forEach(m=>m.material.color.set(ICE).multiplyScalar(word&&t<HOLD?1.6:.5));
    U.uP.value=word&&!calm&&t<HIT*1.6?t/HIT:-9;U.uH.value=act?1:0;mouthL1.intensity=act?2.6*fl:.35;
    // view
    const ty=ex*.98+(calm?0:sin(now*.35)*.20*(1-ex));yaw+=(ty+userYaw-yaw)*(calm?1:1-exp(-dt*6));
    mask.rotation.y=yaw;
    for(const k in EX)part[k].position.set(...EX[k]).multiplyScalar(ex);
    const hh=mix(2.42,2.8,ex),hw=mix(2.15,3.0,ex),av=H-padT-padB,tn=Math.tan(cam.fov*PI/360),D=max(hh*H/av/tn,hw/(tn*W/H))*near;
    const sh=act&&hitAge<.35&&!calm?(.35-hitAge)*.12*(word==='STOP'?.3:1):0;
    cam.position.set(sin(now*70)*sh,.08+sin(pitch)*D+cos(now*83)*sh,cos(pitch)*D);cam.lookAt(0,.08,0);
    cam.setViewOffset(W,H,W>900?-W*mix(shift,max(.09,shift),ex):0,(padB-padT)/2,W,H);cam.updateMatrixWorld();
    // drones
    if(act&&word==='DOWN'){if(calm)fall=1;else if(fall<1){fv+=dt*16;fall=min(1,fall+fv*dt)}}else{fv=0;fall+=(0-fall)*(1-exp(-dt*2.2))}
    const tt=act&&word==='TEAR'?1:0;tear+=(tt-tear)*(calm?1:1-exp(-dt*(tt?5:3)));
    let n=0;const show=(1-ex)*sst(.35,.8,lum);
    homes.forEach((h,i)=>{const bob=calm?0:sin(now*.9+i*1.7)*.09*(1-fall),hx=h[0]*mix(.72,1,(narrow-.5)*2),hy=mix(h[1]+bob,FLOOR+.17,fall),tilt=fall*(i%2?.16:-.14);
      E.set(tilt,i*.7+.35+(calm?0:sin(now*.3+i)*.2),tilt*.6);Q.setFromEuler(E);
      bits.forEach((b,j)=>{const r=bitR[i][j],k=tear*r[3];
        P.set(b[0]*(1+k*2.4)+r[0]*k*.7,b[1]*(1+k*4)+r[1]*k*.7,b[2]*(1+k*2.4)+r[2]*k*.7).applyQuaternion(Q);P.x+=hx;P.y=max(P.y+hy,FLOOR+.04);P.z+=h[2];
        E.set(r[0]*k*4,r[1]*k*4+(calm?0:tear*now*r[2]*.5),r[2]*k*4);Q2.setFromEuler(E).premultiply(Q);SC.set(b[3],b[4]*(1-fall*.25),b[5]).multiplyScalar(max(show,.0001));
        drones.setMatrixAt(n++,M.compose(P,Q2,SC))})});
    drones.instanceMatrix.needsUpdate=true;
    // projectiles
    const st1=word==='STOP';bullets.visible=rip.visible=st1&&ex<.5;
    if(st1)BL.forEach((b,i)=>{const s0=HIT+b.r*.25,u=t-s0,fly=max(0,-u)*22,hang=u>0?exp(-u*5)*.25:.25;
      P.copy(b.p).addScaledVector(b.d,fly+hang);P.x*=mix(.72,1,(narrow-.5)*2);let s=1;
      if(t>HOLD){const f=t-HOLD;P.y=max(FLOOR+.07,P.y-f*f*9);s=clamp((END-t)*4,.001,1)}
      Q.setFromUnitVectors(UP,v.copy(b.d).negate());bullets.setMatrixAt(i,M.compose(P,Q,SC.setScalar(s)));
      const rr=u>0&&t<HOLD?mix(.12,.27,sst(0,.6,u))*(1+(calm?0:.05*sin(now*5+i))):.0001;
      Q.setFromUnitVectors(ZA,b.d);P.addScaledVector(b.d,-.24);rip.setMatrixAt(i,M.compose(P,Q,SC.setScalar(rr)))});
    bullets.instanceMatrix.needsUpdate=rip.instanceMatrix.needsUpdate=true;
    const wa=word==='DOWN'&&hitAge>0?hitAge:9;wave.visible=wa<1.4&&!calm;wave.scale.setScalar(.7+wa*6);wave.material.opacity=clamp(1-wa/1.4,0,1);
    // labels
    if(tags&&ex>.02)TG.forEach((g,i)=>{const p=part[g[1]];v.set(...g[2]);p.localToWorld(v);v.project(cam);const s=tagEl[i],w=s.offsetWidth;
      s.style.transform=`translate(${clamp((v.x*.5+.5)*W-w/2,6,W-w-6)}px,${(-v.y*.5+.5)*H-(i===2||i===4||i===5?-4:30)}px)`});
    R.render(sc,cam)}
  requestAnimationFrame(frame);
  return{speak,explode:v=>{exT=v?1:0;userYaw=0;if(tags)tags.classList.toggle('on',!!v)},hush:()=>{if(!word)return;word=null;drawRune('STOP',false);onWord(null)},reveal:v=>{lumT=v?1:.16;nearT=v?1:.62},word:()=>word,resize:size}
}
window.TNSMask={mount,mesh,model};
}
