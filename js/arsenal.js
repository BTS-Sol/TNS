/* The armory: twelve working products on one stage. Models are procedural, built on demand. */
window.TNSArsenal=function(el,ui){
const {calm,clamp,mix,sst,V,rng,GLSL,BUMP,snd}=FX,{sin,cos,PI,abs,min,max,hypot,sqrt,exp,random}=Math;
const S=FX.stage(el,{fov:30,shadow:true,exposure:1.05,glow:.36,vignette:.7}),{scene}=S;
scene.fog=new THREE.FogExp2(0x020101,.045);
const std=(c,m,r,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o}),lit=(...c)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}),sh=m=>{m.castShadow=m.receiveShadow=true;return m};
scene.environment=FX.env(S,[[-8,7,7,6,5,.5,5,5.2,5.6],[9,3,3,.5,9,4,2,2.3,2.8],[-10,0,-4,.5,8,5,4,.6,.3],[10,-1,-6,.5,8,5,4,.6,.3],[0,11,-2,9,.5,5,2.4,2.4,2.6]],[.018,.008,.007]);
// room: one spot on a dark floor
const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),std(0x0d0b0a,.55,.42,{envMapIntensity:.25}));floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
floor.material.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader='varying vec3 vW;'+GLSL+s.fragmentShader.replace('#include <roughnessmap_fragment>','float w=fbm(vec3(vW.xy*1.4,1.)),sl=smoothstep(.018,.0,min(abs(fract(vW.x*.4)-.5),abs(fract(vW.y*.4)-.5)));float roughnessFactor=roughness*mix(.45,1.7,w)+sl*.3;').replace('#include <color_fragment>','diffuseColor.rgb*=mix(.4,1.5,fbm(vec3(vW.xy*3.,4.)))*(1.-.75*smoothstep(.018,.0,min(abs(fract(vW.x*.4)-.5),abs(fract(vW.y*.4)-.5))));')};
const key=new THREE.SpotLight(0xfff0e2,70,26,.44,.75,2);key.position.set(-3.6,8.6,5.2);key.target.position.set(0,1.3,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.camera.near=3;key.shadow.camera.far=18;scene.add(key,key.target);S.R.physicallyCorrectLights=true;
const rimL=new THREE.DirectionalLight(0xff3a1c,3),rimR=new THREE.DirectionalLight(0x9fc0ff,2);rimL.position.set(-6,3.4,-6);rimR.position.set(6.5,4,-5);scene.add(rimL,rimR);
const pt=new THREE.PointLight(0xffffff,0,16,2);scene.add(pt);
const P=FX.sparks(scene,7000),B=FX.bolts(scene,[8,10,20],700),wave=new THREE.Mesh(new THREE.RingGeometry(.95,1,96),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));wave.rotation.x=-PI/2;wave.position.y=.03;wave.visible=false;scene.add(wave);
const M4=(p,q,s)=>new THREE.Matrix4().compose(p,q,s),inst=(g,m,L)=>{const i=new THREE.InstancedMesh(g,m,L.length);L.forEach((x,n)=>i.setMatrixAt(n,x));i.frustumCulled=false;return sh(i)};
const tick=()=>new Promise(r=>setTimeout(r)),hit=(fl,sk,ab=.03)=>{if(calm){S.flash=min(fl,.08);return}S.flash=max(S.flash,fl);S.shake=max(S.shake,sk);S.U.uA.value=max(S.U.uA.value,ab)};
const bar=(k)=>ui.meter(k);
const RUNE=()=>Object.values(RUNES);
const cylZ=(r,r2,h,n=24)=>new THREE.CylinderGeometry(r2,r,h,n);

const ITEMS={
/* ===== Quadcore Cataclyser ===== */
'quadcore-cataclyser':{verb:'Detonate',cam:[0,1.95,7.2],look:[0,1.62,0],rim:[0xff3018,2.6,0x7f9cff,2.6],key:60,save:true,
 async mk(){const g=new THREE.Group(),lead=std(0x2b2d31,.7,.58),st=std(0x6b6f77,.95,.28),dk=std(0x0d0e10,.8,.5),u={uT:{value:0},uK:{value:1}};
  lead.onBeforeCompile=s=>{s.vertexShader='varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');s.fragmentShader='varying vec3 vR;'+GLSL+BUMP+s.fragmentShader.replace('#include <normal_fragment_maps>','normal=bumpN(normal,-vViewPosition,fbm(vR*9.)*.018);')};
  const body=sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.62,1),lead));body.geometry.computeVertexNormals();g.add(body);
  const cm=new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float uT,uK;${GLSL}void main(){vec2 p=v-.5;float r=length(p)*2.,a=atan(p.y,p.x);float n=fbm(vec3(cos(a+r*5.-uT*2.)*2.,sin(a+r*5.-uT*2.)*2.,r*3.-uT));vec3 c=mix(vec3(.2,.5,3.4),vec3(3.6,.4,.15),smoothstep(.3,.7,n))*pow(n*1.6,3.)*uK;c*=smoothstep(.16,.34,r);gl_FragColor=vec4(c*2.2,1.);}`});
  const q=new THREE.Quaternion(),up=V(0,1,0);for(const d of [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]]){const n=V(...d).normalize(),c=new THREE.Group();q.setFromUnitVectors(up,n);c.quaternion.copy(q);const put=(r,r2,h,y,m,k=40)=>{const o=sh(new THREE.Mesh(cylZ(r,r2,h,k),m));o.position.y=y;c.add(o)};put(.36,.33,.26,.60,st,8);put(.27,.27,.12,.74,dk);const l=new THREE.Mesh(new THREE.CircleGeometry(.23,48),cm);l.rotation.x=-PI/2;l.position.y=.805;c.add(l);const tr=sh(new THREE.Mesh(new THREE.TorusGeometry(.25,.035,10,48),st));tr.rotation.x=PI/2;tr.position.y=.80;c.add(tr);for(let i=0;i<8;i++){const b=sh(new THREE.Mesh(cylZ(.022,.022,.05,8),dk));b.position.set(cos(i*PI/4+.39)*.31,.73,sin(i*PI/4+.39)*.31);c.add(b)}g.add(c)}
  const N=26000,pos=new THREE.BufferAttribute(new Float32Array(N*3),3),col=new THREE.BufferAttribute(new Float32Array(N*3),3),A=new THREE.BufferGeometry();A.setAttribute('position',pos);A.setAttribute('color',col);const au={uK:{value:0},uB:{value:0},uH:{value:600}};
  const art=new THREE.Points(A,new THREE.ShaderMaterial({uniforms:au,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 color;uniform float uK,uB,uH;varying vec3 c;void main(){c=color*uB;vec4 m=modelViewMatrix*vec4(position*uK,1.);gl_PointSize=max(1.,.019*uH/-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.);}'}));art.frustumCulled=false;art.visible=false;
  const paint=()=>{for(let tr=0;tr<40;tr++){const a=1.2+random()*1.6,b=.4+random()*1.8,c=.6+random()*1.9,d=-1.6+random()*3.2,e=.7+random()*.8,p=pos.array,o=col.array,h1=random(),h2=(h1+.33+random()*.34)%1,c1=new THREE.Color().setHSL(h1,1,.5),c2=new THREE.Color().setHSL(h2,.95,.5);let x=.1,y=.1,z=.1,m=0,X=0,Y=0,X2=0,Y2=0;const seen=new Set();
     for(let i=-50;i<N;i++){const nx=sin(a*y)-z*cos(b*x),ny=z*sin(c*x)-cos(d*y),nz=e*sin(x),v=hypot(nx-x,ny-y,nz-z)/3.4;x=nx;y=ny;z=nz;if(i<0)continue;p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z*1.3;X+=x;Y+=y;X2+=x*x;Y2+=y*y;m=max(m,abs(x),abs(y));if(i<3000)seen.add((x*12|0)*1000+(y*12|0));const t=clamp(v),k=1.3+t*2.6;o[i*3]=mix(c1.r,c2.r,t)*k;o[i*3+1]=mix(c1.g,c2.g,t)*k;o[i*3+2]=mix(c1.b,c2.b,t)*k}
     const vx=sqrt(X2/N-(X/N)**2),vy=sqrt(Y2/N-(Y/N)**2);if(seen.size<420||vx<.35||vy<.35)continue;const s=.74/max(vx,vy);for(let i=0;i<N;i++){p[i*3]=(p[i*3]-X/N)*s;p[i*3+1]=(p[i*3+1]-Y/N)*s*.8;p[i*3+2]*=s*.6}break}pos.needsUpdate=col.needsUpdate=true};
  const G=new THREE.Group();g.position.y=art.position.y=1.65;G.add(g,art);let t0=-99,st1=0;const c=V(),vv=V();
  return{g:G,yaw:.3,act(t){if(t-t0<4.2)return;t0=t;st1=0;paint();ui.save(false);ui.say('Space itself appears to implode.');snd.suck(.9)},off(){S.U.uH.value.w=0;t0=-99;art.visible=false;ui.save(false)},
   upd(dt,t){const k=t-t0,H=S.U.uH.value;u.uT.value=t;au.uH.value=S.cv.height;vv.copy(c.set(0,1.65,0)).project(S.cam);H.x=vv.x*.5+.5;H.y=vv.y*.5+.5;
    const im=k<1.05?k/1.05:0,back=k>9.5?sst(9.5,10.7,k):0,live=k>50;const s=live?1:k<1.05?1-im**4:back;g.visible=s>.01;g.scale.setScalar(max(s,.001));g.rotation.y=t*.25+im*im*14;g.rotation.x=.25+im*3;u.uK.value=1+im*9;
    H.z=.30;H.w=k<1.05?im**2.2:max(0,1-(k-1.05)*7);if(k<1.05&&!calm)S.shake=im*.10;
    if(k>=1.05&&!st1&&k<3){st1=1;hit(1.6,.7,.06);snd.thunder();snd.boom(2);c.set(0,1.65,0);P.burst(c,900,8,[4,3,6],1.6,.03);ui.say('Every discharge is unique. Every explosion an original masterpiece.');ui.save(true);wave.visible=true}
    const e=k-1.05;art.visible=e>0&&back<1;if(art.visible){au.uK.value=mix(.02,1.18,1-exp(-e*3.4))*(1-back)+.03*e;au.uB.value=(1.1+exp(-e*2.4)*5)*(1-back);art.rotation.y=e*.22;art.rotation.z=e*.05;pt.color.setRGB(.7,.6,1);pt.position.set(0,1.7,1);pt.intensity=16*exp(-e*1.2)+3*(1-back)}else pt.intensity=im*12;
    if(back>=1&&k<50){t0=-99;ui.save(false)}key.intensity=60*(live?1:k<1.05?1-im*.7:mix(.12,1,back))}}}},

/* ===== Liquidifier ===== */
'liquidifier':{verb:'Touch the wall',cam:[.3,1.75,8],look:[.1,1.35,0],rim:[0xffa020,3,0x9fc0ff,1.6],key:75,
 async mk(){const G=new THREE.Group(),g=new THREE.Group(),dk=std(0x16171a,.6,.55),ti=std(0x5a5d63,.95,.3),cyl=(r,r2,h,y,m,n=48)=>{const c=sh(new THREE.Mesh(cylZ(r,r2,h,n),m));c.position.y=y;g.add(c);return c};
  const cv=document.createElement('canvas');cv.width=512;cv.height=2048;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,2048);x.strokeStyle='#fff';x.lineWidth=7;const K=RUNE();for(let i=0;i<14;i++)for(let j=0;j<4;j++){x.save();x.translate(j*128+18,i*146+20);x.scale(.92,.92);x.stroke(new Path2D(K[(i*2+j)%3]));x.restore()}const tx=new THREE.CanvasTexture(cv),rm=std(0x5a5d63,.95,.3,{emissive:new THREE.Color(.65,.82,1),emissiveMap:tx,emissiveIntensity:1.5});
  cyl(.17,.17,2.9,1.05,rm);cyl(.2,.2,.1,2.5,ti);cyl(.2,.13,.14,2.62,ti);cyl(.175,.175,.03,-.43,lit(1.6,2.4,4));cyl(.23,.23,.12,-.52,ti);cyl(.19,.19,1.35,-1.25,dk);for(let i=0;i<13;i++){const r=sh(new THREE.Mesh(new THREE.TorusGeometry(.19,.022,8,36),dk));r.rotation.x=PI/2;r.position.y=-.7-i*.092;g.add(r)}cyl(.24,.21,.14,-1.98,ti);g.scale.setScalar(.62);
  const piv=new THREE.Group();piv.add(g);G.add(piv);
  const NX=15,NY=15,NZ=2,n=NX*NY*NZ,s=.185,con=std(0x3c3935,.05,.95,{envMapIntensity:.3}),liq=std(0x2a2622,.75,.12);con.onBeforeCompile=o=>{o.vertexShader='varying vec3 vL;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(instanceMatrix*vec4(position,1.)).xyz;');o.fragmentShader='varying vec3 vL;'+GLSL+BUMP+o.fragmentShader.replace('#include <color_fragment>','float q=fbm(vL*3.);diffuseColor.rgb*=.35+1.1*q*fbm(vL*17.)*1.7;').replace('#include <normal_fragment_maps>','normal=bumpN(normal,-vViewPosition,fbm(vL*12.)*.05);')};
  const wall=sh(new THREE.InstancedMesh(new THREE.BoxGeometry(s*1.002,s*1.002,s*1.002),con,n)),drop=sh(new THREE.InstancedMesh(new THREE.SphereGeometry(s*.62,12,9),liq,n));wall.frustumCulled=drop.frustumCulled=false;G.add(wall,drop);
  const C=[];for(let i=0;i<NX;i++)for(let j=0;j<NY;j++)for(let k=0;k<NZ;k++){const p=V(.62+i*s,s/2+j*s,-.45-k*s);C.push({p,d:hypot(p.x-.95,p.y-1.75)*.52+random()*.14,a:random()*2*PI,r:random()})}
  let t0=-99,hitd=0;const q=new THREE.Quaternion(),z=V(.0001,.0001,.0001),one=V(1,1,1),sc=V(),pp=V(),T=V(.95,1.75,-.35);
  return{g:G,yaw:-.12,act(t){if(t-t0<6.4)return;t0=t;hitd=0;ui.say('Five million volts, on contact.')},off(){t0=-99;B.set(null)},
   upd(dt,t){const k=t-t0,u=k-.42,sw=k<.42?sst(0,.42,k):k<1?1:1-sst(1,1.8,k);piv.position.set(-.95+sw*.55,1.15+sw*.1,.25-sw*.1);piv.rotation.set(-.08-sw*.12,0,-.32-sw*.56+(calm?0:sin(t*.8)*.02));rm.emissiveIntensity=1.3+sw*4;
    if(u>=0&&!hitd&&k<2){hitd=1;hit(.5,.35);snd.thunder();setTimeout(snd.melt,250);const w=T.clone();G.localToWorld(w);P.burst(w,240,3.4,[5,6,11],.8,.028,-3);ui.say('What conventional tools struggle to penetrate, the Liquidifier simply turns into a liquid.')}
    const zap=u>0&&u<.8;if(zap){const L=[],w=T.clone();G.localToWorld(w);for(let i=0;i<5;i++){const a=random()*2*PI,r=.4+u*2.6;L.push({p:FX.jag(w,w.clone().add(V(cos(a)*r,sin(a)*r*.8,.12)),.4,5),w:.016})}B.set(L,S.pos)}else B.set(null);pt.color.setRGB(.6,.78,1);pt.position.set(.8,1.8,.9);pt.intensity=(zap?50*random():0)+2;
    const re=k>5.2?sst(5.2,6.3,k):0;C.forEach((c,i)=>{const v=u-c.d;let solid=v<0||k>50;if(re>0&&!solid){pp.copy(c.p);pp.y=c.p.y*re-(1-re)*.4;wall.setMatrixAt(i,M4(pp,q,sc.setScalar(max(.001,re))));drop.setMatrixAt(i,M4(z,q,z));return}
      if(solid){wall.setMatrixAt(i,M4(c.p,q,one));drop.setMatrixAt(i,M4(z,q,z));return}wall.setMatrixAt(i,M4(z,q,z));
      const gt=max(0,v-.12),y=c.p.y-3.6*gt*gt,sp=max(0,gt-sqrt(c.p.y/3.6)),fl=y<.03;const wob=1+.25*sin(v*14+c.a);if(!fl){pp.set(c.p.x+cos(c.a)*gt*.2,y,c.p.z+sin(c.a)*gt*.25);sc.set(1/wob*.9,1+gt*1.6,1/wob*.9).multiplyScalar(1)}else{const m=1-exp(-sp*2.6);pp.set(c.p.x+cos(c.a)*m*(.35+c.r*.8),.012,c.p.z+.15+sin(c.a)*m*(.3+c.r*.7));sc.set(1+m*2.1,.12,1+m*1.7)}drop.setMatrixAt(i,M4(pp,q,sc))});wall.instanceMatrix.needsUpdate=drop.instanceMatrix.needsUpdate=true}}}},

/* ===== Infernal Mask ===== */
'infernal-mask':{verb:'Speak: DOWN',cam:[0,2.15,8.6],look:[0,1.86,0],rim:[0xff2a10,3.4,0x8fbcff,2.2],key:58,film:'infernal-mask.html',
 async mk(){const m=await TNSMask.model(),G=new THREE.Group(),W=['DOWN','STOP','TEAR'];m.mask.scale.setScalar(.72);m.mask.position.y=1.72;G.add(m.mask);m.mask.traverse(o=>{if(o.material&&o.material.envMapIntensity)o.material.envMapIntensity=.9});
  const st=new THREE.Mesh(cylZ(.06,.06,.8,20),m.dark);st.position.set(0,.4,-.22);const ft=sh(new THREE.Mesh(cylZ(.5,.44,.07,48),m.dark));ft.position.set(0,.035,-.22);G.add(st,ft);
  const N=90,rnd=rng(3),deb=sh(new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.12,.22),std(0x4a3f36,.4,.6),N*6));deb.frustumCulled=false;scene.add(deb);deb.visible=false;const D=[...Array(N)].map(()=>{const a=rnd()*2*PI,r=1.9+rnd()*3.6;return{p:V(cos(a)*r,.5+rnd()*3.2,sin(a)*r*.7-.8),e:new THREE.Euler(rnd()*6,rnd()*6,rnd()*6),w:rnd()-.5,k:rnd()}}),bit=[];for(let i=0;i<6;i++)bit.push([(i%3-1)*.17,(i>2?.06:-.06),0,rnd()-.5,rnd()-.5,rnd()-.5]);
  let i=-1,t0=-99,done=1,y=D.map(d=>d.p.y),vy=D.map(()=>0),tear=0;const ICE=new THREE.Color(1,2.3,5),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),p=V(),e=new THREE.Euler(),s=V(1,1,1),w=V(),mt4=new THREE.Matrix4();deb.castShadow=false;
  return{g:G,yaw:0,act(t){if(t-t0<3.4)return;i=(i+1)%3;t0=t;done=0;m.drawRune(W[i],true);ui.verb('Speak: '+W[(i+1)%3])},on(){deb.visible=true},off(){deb.visible=false;t0=-99},
   upd(dt,t){const k=t-t0,act=k>.35&&k<2.9,wd=act?W[i]:'';if(act&&!done){done=1;snd.word();hit(.25,i===1?.05:.4,.02);if(i!==1){wave.visible=true;wave.userData.t=t}ui.say(['Everything within a considerable radius: to the ground.','Incoming projectiles hang in midair.','Whatever was in one piece no longer is.'][i])}
    m.mouths.forEach((o,j)=>o.material.color.copy(ICE).multiplyScalar(act&&j===i?2.4+random()*.6:.28));m.eyes.material.color.copy(ICE).multiplyScalar(act?1.6:.5);m.tips.forEach(o=>o.material.color.copy(ICE).multiplyScalar(act?1:.25));m.U.uP.value=k<.6?k/.35:-9;m.U.uH.value=act?1:0;pt.color.setRGB(.45,.7,1);pt.position.set(0,1.3,1.5);pt.intensity=act?22:3;
    const tr=wd==='TEAR'?1:0;tear+=(tr-tear)*(1-exp(-dt*(tr?6:2.4)));let n=0;D.forEach((d,j)=>{if(wd==='DOWN'){vy[j]-=dt*26;y[j]+=vy[j]*dt;if(y[j]<.07){y[j]=.07;vy[j]*=-.18}}else{vy[j]=0;if(wd!=='STOP')y[j]+=(d.p.y+(calm?0:sin(t*.7+d.k*9)*.12)-y[j])*(1-exp(-dt*1.6))}
      e.copy(d.e);const spin=wd==='STOP'?0:1;d.r=(d.r||0)+dt*spin*(.4+tear*2);e.y+=d.r*d.w*2;q.setFromEuler(e);const mv=calm||wd==='STOP'?0:sin(t*.3+d.k*7)*.2;for(const b of bit){p.set(b[0]+b[3]*tear*1.7,b[1]*(1+tear*3)+b[4]*tear*1.5,b[5]*tear*1.7).applyQuaternion(q);p.x+=d.p.x+mv;p.y=max(.05,p.y+y[j]);p.z+=d.p.z;e.set(b[3]*tear*5,b[4]*tear*5,b[5]*tear*5);q2.setFromEuler(e).premultiply(q);s.setScalar(.92+.16*d.k);deb.setMatrixAt(n++,mt4.compose(p,q2,s))}});deb.instanceMatrix.needsUpdate=true}}}}
};

/* ---------- stage control ---------- */
let drag=null;Object.assign(ITEMS,TNSForge({S,scene,std,lit,sh,P,B,wave,M4,inst,tick,hit,pt,key,cylZ,ui,floor,dragging:()=>drag}));
const NARROW={'astro-spider-mk3':1.42,'heavy-plasma-greatsword':1.24,'black-hole-gauntlet':1.1,'multicutter-3000':1.2,'black-ichor':.92}; // extra distance on portrait screens
const made={},order=['colossus-mk2','quadcore-cataclyser','dragon-skin-shield','heavy-plasma-greatsword','hellraiser','astro-spider-mk3','liquidifier','black-hole-gauntlet','black-ichor','philosophers-shard','multicutter-3000','infernal-mask'].filter(i=>ITEMS[i]);let cur=null,want=null,yaw=0,fade=0,zoom=0;
const cv=S.cv;cv.style.touchAction='pan-y';
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,m:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.x=e.clientX;drag.m+=abs(d);yaw+=d*.008});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(n==='pointerup'&&drag&&drag.m<6)act();drag=null});
const act=()=>{if(cur&&fade>.8)made[cur].act(S.t)};
const wip={},build=id=>made[id]?Promise.resolve():wip[id]||(wip[id]=(async()=>{await tick();await tick();const m=await ITEMS[id].mk();m.g.visible=false;scene.add(m.g);made[id]=m})());
async function show(id){want=id;ui.item(id,ITEMS[id]);if(!made[id]){ui.load(true);await build(id);ui.load(false)}if(want!==id)return;swap(id)}
function swap(id){if(cur&&cur!==id){made[cur].off();made[cur].g.visible=false}S.tier(id);const I=ITEMS[id],m=made[id];cur=id;m.g.visible=true;m.on&&m.on();yaw=0;m.g.rotation.y=m.yaw+(calm?0:.9);fade=calm?1:0;pt.intensity=0;S.U.uE.value=1.05;S.U.uH.value.w=0;S.flashC.setRGB(.75,.85,1);B.set(null);wave.visible=false;wave.material.color.setRGB(1,1,1);snd.drone(0);ui.meter(-1);ui.save(false);
  rimL.color.set(I.rim[0]);rimL.intensity=I.rim[1];rimR.color.set(I.rim[2]);rimR.intensity=I.rim[3];key.intensity=I.key;S.pos.set(...I.cam);S.look.set(...I.look);S.kick();if(!S.run)S.frame(0,S.t),S.draw()}
S.frame=(dt,t)=>{if(!cur)return;const I=ITEMS[cur],m=made[cur];fade=min(1,fade+dt*1.7);P.tick(t,S.cv.height);S.U.uA.value*=exp(-dt*3.5);
  const nar=S.W/S.H<.95,fit=nar?max(1,1.02/(S.W/S.H)*.86)*(NARROW[cur]||1):1;S.off=nar?[0,.085]:[.13,.035];
  const ty=m.yaw+yaw+(calm||drag?0:sin(t*.28)*.16);m.g.rotation.y+=(ty-m.g.rotation.y)*(1-exp(-dt*4));m.upd(dt,t);zoom+=((m.zoom||0)-zoom)*(1-exp(-dt*5));
  S.pos.set(I.cam[0]+(S.ptr.in&&!calm?S.ptr.x*.25:0),I.cam[1],I.cam[2]*fit-zoom);S.look.set(...I.look);
  if(fade<1){S.U.uE.value=1.05*sst(0,1,fade)}
  if(wave.visible){if(!wave.userData.t)wave.userData.t=t;const u=t-wave.userData.t;wave.scale.setScalar(.6+u*8);wave.material.opacity=max(0,1-u*1.1);if(u>1){wave.visible=false;wave.userData.t=0}}};
return{show,pre:build,act,order,items:ITEMS,S,made,get cur(){return cur},save(){S.draw();cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='tns-quadcore-cataclyser-original.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')}}};
