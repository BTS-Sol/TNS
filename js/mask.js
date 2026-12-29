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
// chamfered armour bar from a to b; o = outward direction, w = half width, t = half thickness, e = overlap at the ends
const bar=(a,b,o,w,t,e,c=.035)=>{const L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),d=a.map((q,i)=>(b[i]-q)/L),k=o[0]*d[0]+o[1]*d[1]+o[2]*d[2];let u=o.map((q,i)=>q-k*d[i]);const m=hypot(...u);u=u.map(q=>q/m);
  const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  return(x,y,z)=>{x-=a[0];y-=a[1];z-=a[2];const s=abs(x*d[0]+y*d[1]+z*d[2]-L/2)-L/2-e,p=abs(x*u[0]+y*u[1]+z*u[2])-t,q=abs(x*v[0]+y*v[1]+z*v[2])-w;return smax(smax(smax(p,q,.03),s,.03),smax((p+q+c)*.7071,(p+s+c)*.7071,.03),.03)}};
const seg2=(x,y,ax,ay,bx,by)=>{bx-=ax;by-=ay;x-=ax;y-=ay;const h=clamp((x*bx+y*by)/(bx*bx+by*by),0,1);return hypot(x-bx*h,y-by*h)};

const base=(x,y,z)=>{ // head form, x>=0
  let d=ell(x,y-.35,z+.12,.94,1.04,1.18);
  d=smin(d,ell(x,y+.55,z-.1,.80,.92,.90),.34);
  d=smax(d,.60*x+.80*z-.775,.06);
  d=smax(d,.46*x-.35*y+.815*z-.845,.05);
  d=smax(d,.955*x-.10*y+.28*z-.865,.07);
  return d};
const DISC=[0,.83,.91], DN=[0,.30,.954];
const mouthY=[-.42,-.67,-.92], mouthL=[.40,.35,.30];
const slit=(i,x,y)=>seg2(x,y,0,mouthY[i],mouthL[i],mouthY[i]+mouthL[i]*.5)-.046;
const eye=(x,y)=>seg2(x,y,.17,.25,.55,.43)-.05+.03*clamp((x-.17)/.38,0,1);
const BROW=bar([0,.36,.955],[.78,.70,.45],[.5,.12,.86],.105,.10,.05),RAIL=bar([.80,.13,.36],[.62,-.84,.55],[.72,0,.70],.125,.095,.05),CHIN=bar([.60,-.88,.58],[0,-1.17,.87],[.45,-.25,.86],.115,.085,.05);
const shell=(x,y,z)=>{
  x=abs(x);
  const b=base(x,y,z);
  let d=b;
  d=smin(d,BROW(x,y,z),.03);d=smin(d,RAIL(x,y,z),.03);d=smin(d,CHIN(x,y,z),.03);
  d=smin(d,max(b-.10,x-.075,.95-y,-.62-z),.04);                     // crest
  d=smin(d,max(b-.055,abs(x-.36)-.055,.80-y,-.50-z),.04);           // crown ribs
  d=smin(d,seg3(x,y,z,[.66,.06,-.26],[.94,.06,-.34],.24),.10);      // loudspeaker mounts
  if(d<.2){
    const dx=x,dy=y-DISC[1],dz=z-DISC[2],r=hypot(dx,dy,dz);
    if(y>.5+.35*x||z<.12){const f=((r-.26)/.085)%1;if(r>.26)d+=.016*sst(.20,.06,abs(f-.5))*sst(.31,.25,x)}   // record grooves
    const h=dy*DN[1]+dz*DN[2],q=sqrt(max(r*r-h*h,0));
    d=smin(d,max(abs(q-.225)-.03,abs(h)-.085),.03);
    d=max(d,-max(q-.195,.01-h));                                    // rune recess
  }
  const gr=p=>{d=smax(d,-max(abs(p)-.016,-b-.04),.022)};           // plate seams
  if(y<.16&&y>-1.0)gr(z-.30+.10*y);if(y>.74&&z<.62)gr(x-.56);if(z<-.2)gr(y-.10);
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
  // worn metal: uneven gloss, fine scratches and a slight surface relief
  const worn=(m,k)=>{m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
    s.fragmentShader=`varying vec3 vO;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f3(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.)*.08;}
      `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`float wA=f3(vO*3.6),wB=n3(vec3(vO.x*7.,vO.y*95.,vO.z*7.)+f3(vO*2.)*9.),scr=smoothstep(.90,.97,wB)*smoothstep(.46,.60,wA);
      float roughnessFactor=clamp(roughness*mix(.62,1.75,smoothstep(.28,.68,wA))-scr*.12,.12,1.);diffuseColor.rgb*=mix(.72,1.25,f3(vO*9.))+scr*2.6;`)
      .replace('#include <normal_fragment_maps>',`{float b=f3(vO*11.)*${k};vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(b)*R1+dFdy(b)*R2);normal=normalize(abs(dt)*normal-gr);}`)};return m};
  worn(metal,'.0045');worn(dark,'.006');
  const lit=()=>new THREE.MeshBasicMaterial({color:ICE});
  const mask=new THREE.Group();
  const part={},add=(name,m)=>{(part[name]||(part[name]=new THREE.Group(),mask.add(part[name]),part[name])).add(m);m.castShadow=m.receiveShadow=true;return m};
  const tick=()=>new Promise(r=>setTimeout(r));

  await tick();
  add('front',new THREE.Mesh(mesh(F.front,[-1.36,-1.5,-.3],[1.36,1.6,1.2],.0145),metal));await tick();
  add('back',new THREE.Mesh(mesh(F.back,[-1.36,-1.25,-1.45],[1.36,1.6,.35],.0185),metal));await tick();
  add('core',new THREE.Mesh(mesh(F.core,[-.95,-1.35,-.2],[.95,.75,1],.024),dark));await tick();
  const mouths=[0,1,2].map(i=>{const m=add('core',new THREE.Mesh(mesh(glowF((x,y)=>slit(i,x,y)),[-.5,-1.1,.1],[.5,0,1.05],.013),lit()));m.castShadow=m.receiveShadow=false;return m});
  const eyes=add('core',new THREE.Mesh(mesh(glowF(eye),[-.7,.05,.1],[.7,.6,1.05],.013),lit()));eyes.castShadow=false;

  // loudspeakers: one large driver, a midrange and a tweeter on each side, aimed forwards
  const Y=new THREE.Vector3(0,1,0),membrane=new THREE.MeshStandardMaterial({color:0x0b0b0d,metalness:0,roughness:.7,envMapIntensity:.6,side:THREE.DoubleSide}),rubber=new THREE.MeshStandardMaterial({color:0x08080a,metalness:0,roughness:.5,envMapIntensity:.7}),copper=new THREE.MeshStandardMaterial({color:0xa85a28,metalness:.9,roughness:.32,envMapIntensity:1.2,side:THREE.DoubleSide});
  const tips=[],cones=[],tor=(r,t,k=72)=>new THREE.TorusGeometry(r,t,12,k),lathe=(p,k=72)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),k);
  for(const [name,s] of [['podR',1],['podL',-1]]){
    const driver=(pos,dir,R,o={})=>{const g=new THREE.Group(),put=(geo,m,y=0,flat)=>{const k=new THREE.Mesh(geo,m);k.position.y=y*R;if(flat)k.rotation.x=PI/2;k.castShadow=k.receiveShadow=true;g.add(k);return k},L=(p,m,k)=>put(lathe(p.map(q=>[q[0]*R,q[1]*R]),k),m);
      g.position.set(pos[0]*s,pos[1],pos[2]);g.quaternion.setFromUnitVectors(Y,new THREE.Vector3(dir[0]*s,dir[1],dir[2]).normalize());
      L([[0,-1.0],[.52,-1.0],[.60,-.93],[.60,-.62],[.94,-.50],[1.06,-.38],[1.06,.02],[1.16,.06],[1.16,.26],[1.09,.33],[.97,.33],[.93,.27],[.93,.10]],metal,o.big?48:36);  // housing and rim
      if(o.big)for(let i=0;i<4;i++)L([[.62,-.90+i*.075],[.80,-.89+i*.075],[.80,-.86+i*.075],[.62,-.85+i*.075]],dark,48);
      const c=new THREE.Group();g.add(c);const cn=(p,m)=>{const k=new THREE.Mesh(lathe(p.map(q=>[q[0]*R,q[1]*R])),m);k.receiveShadow=true;c.add(k)};
      const w=[];for(let i=0;i<=26;i++){const u=i/26;w.push([.24+.50*u,-.30+.36*u**.72+.010*sin(u*42)])}cn(w,membrane);                          // corrugated cone
      cn([...Array(13)].map((_,i)=>{const a=PI*i/12;return[.835-.095*cos(a),.075+.085*sin(a)]}),rubber);                                         // surround
      cn([[0,-.10],[.10,-.115],[.19,-.165],[.25,-.25],[.27,-.31]],copper);cones.push(Object.assign(c,{k:R*.055}));                                // dust cap
      const t=put(tor(R*1.005,R*.030),lit(),.315,1);t.castShadow=t.receiveShadow=false;tips.push(t);
      for(let i=0,n=o.big?12:6;i<n;i++){const a=2*PI*(i+.5)/n,k=put(new THREE.CylinderGeometry(R*.045,R*.045,R*.06,6),dark,.31);k.position.x=cos(a)*R*1.105;k.position.z=sin(a)*R*1.105}
      if(o.big){for(const r of [.36,.66])put(tor(R*r,R*.022),dark,.30,1);for(let i=0;i<3;i++){const k=put(new THREE.BoxGeometry(R*1.9,R*.05,R*.055),metal,.30);k.rotation.y=PI*i/3+PI/6}put(new THREE.CylinderGeometry(R*.12,R*.14,R*.10,24),metal,.31)}
      add(name,g);return g};
    driver([1.13,.10,.0],[.62,.02,.785],.44,{big:1});
    driver([1.03,-.62,.14],[.60,-.10,.79],.205);driver([.99,.80,.05],[.58,.22,.785],.205);
    // rear yoke that carries the drivers, and the supply cable
    const y=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.80,.92,-.16],[1.02,.60,-.26],[1.12,.10,-.34],[1.02,-.40,-.24],[.84,-.72,-.02]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2]))),40,.095,14),metal);add(name,y);
    for(const o of [0,.075]){const c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.98,-.06,-.46],[1.06,-.62-o,-.56],[.86,-1.12-o,-.62],[.56,-1.26-o*.5,-.62]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2]))),36,.034,10),o?copper:rubber);add(name,c)}}
  // rune disc
  const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
  const drawRune=(w,on)=>{cx.fillStyle='#07090c';cx.fillRect(0,0,256,256);cx.save();cx.translate(48,48);cx.scale(1.6,1.6);cx.lineWidth=9;cx.strokeStyle=on?'#eaf4ff':'#7f9ab8';cx.stroke(new Path2D(RUNES[w]));cx.restore();tex.needsUpdate=true};
  drawRune('STOP',false);tex.encoding=THREE.sRGBEncoding;
  const disc=add('disc',new THREE.Mesh(new THREE.CylinderGeometry(.188,.188,.05,64),[dark,new THREE.MeshBasicMaterial({map:tex}),dark]));
  disc.position.set(DISC[0],DISC[1]+DN[1]*.015,DISC[2]+DN[2]*.015);disc.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...DN));disc.rotateY(PI/2);
  // collar and stand
  const ring=(r,t,y,m)=>{const k=add('collar',new THREE.Mesh(new THREE.TorusGeometry(r,t,20,80),m));k.rotation.x=PI/2;k.position.set(0,y,-.3);return k};
  ring(.68,.12,-1.29,metal);ring(.68,.07,-1.45,dark);ring(.63,.024,-1.53,lit());
  for(const a of [-.62,-.21,.21,.62]){const x=sin(a)*.84,z=-.3-cos(a)*.84,k=(r,h,y,m)=>{const c=add('collar',new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,28),m));c.position.set(x,y,z)};
    k(.15,.70,-1.28,dark);k(.163,.12,-.94,metal);k(.163,.12,-1.62,metal);k(.155,.035,-1.28,lit())}
  return{mask,part,mouths,eyes,tips,cones,drawRune,metal,dark,lit}}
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

  const {mask,part,mouths,eyes,tips,cones,drawRune,metal,dark,lit}=await model();sc.add(mask);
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

  const EX={front:[0,0,1.25],back:[0,.05,-1.25],podR:[.75,.05,.15],podL:[-.75,.05,.15],disc:[0,.35,1.85],core:[0,0,0],collar:[0,-.28,-.1]};
  const TG=[['Loudspeakers','podL',[-1.2,.95,.1]],['Rune disc','disc',[0,1.12,.86]],['Face plate','front',[0,-1.32,.5]],['Acoustic core','core',[0,.72,.3]],['Rear shell','back',[0,-1.15,-1.0]],['Power collar','collar',[0,-1.7,-1.0]]];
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
    cones.forEach((c,i)=>{c.position.y=act&&!calm?c.k*sin(now*(83+i%3*29)):0});mouthL1.intensity=act?2.6*fl:.35;
    // view
    const ty=ex*.98+(calm?0:sin(now*.35)*.20*(1-ex));yaw+=(ty+userYaw-yaw)*(calm?1:1-exp(-dt*6));
    mask.rotation.y=yaw;
    for(const k in EX)part[k].position.set(...EX[k]).multiplyScalar(ex);
    const hh=mix(2.28,2.6,ex),hw=mix(2.1,2.85,ex),av=H-padT-padB,tn=Math.tan(cam.fov*PI/360),D=max(hh*H/av/tn,hw/(tn*W/H))*near;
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
