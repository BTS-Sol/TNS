/* TNS stage engine: renderer with glow, lightning, particles and synthesized sound. Requires three.js r128. */
window.FX=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {sin,cos,PI,abs,min,max,hypot,sqrt,exp,random}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const hash=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),h=(a,b,c)=>hash(X+a,Y+b,Z+c);
  return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)};
const GLSL=`
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const BUMP=`vec3 bumpN(vec3 N,vec3 P,float h){vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g);}
`;

/* ---------- stage: HDR scene, glow, lens and shock effects ---------- */
function stage(el,o={}){
  const R=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
  R.setClearColor(new THREE.Color(.0011,.0008,.0008),1);R.setPixelRatio(1);R.shadowMap.enabled=!!o.shadow;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const cv=R.domElement;cv.setAttribute('aria-hidden','true');el.prepend(cv);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(o.fov||38,1,.1,600);
  const opt={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};
  const main=R.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(4,4,opt):new THREE.WebGLRenderTarget(4,4,opt);
  const N=5,dn=[],up=[];for(let i=0;i<N;i++){dn.push(new THREE.WebGLRenderTarget(4,4,{...opt,depthBuffer:false}));up.push(new THREE.WebGLRenderTarget(4,4,{...opt,depthBuffer:false}))}
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mat=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  const mD=mat({t:{value:null},p:{value:new THREE.Vector2()},k:{value:0}},`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec3 s=min(texture2D(t,v+o*p).rgb,vec3(30.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));c*=max(l-k,0.)/max(l,.0001);gl_FragColor=vec4(c,1.);}`);
  const mU=mat({t:{value:null},b:{value:null},p:{value:new THREE.Vector2()},k:{value:.85}},`uniform sampler2D t,b;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=2.*(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb);c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`);
  const U={tC:{value:null},tB:{value:null},uB:{value:o.glow||.34},uE:{value:o.exposure||1},uT:{value:0},uR:{value:1},uA:{value:0},uH:{value:new THREE.Vector4(.5,.5,.1,0)},uF:{value:new THREE.Color(0,0,0)},uV:{value:o.vignette===undefined?.55:o.vignette}};
  const mC=mat(U,`uniform sampler2D tC,tB;uniform float uB,uE,uT,uR,uA,uV;uniform vec4 uH;uniform vec3 uF;
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 q=v,d=(q-uH.xy)*vec2(uR,1.);float r=length(d)+1e-4,hole=1.;
    if(uH.w>0.){float b=uH.z*uH.z*uH.w/r;q-=d/r*b*vec2(1./uR,1.);hole=smoothstep(uH.z*uH.w*.62,uH.z*uH.w*.74,r);}
    vec2 e=(q-.5)*uA;vec3 c=vec3(texture2D(tC,q+e).r,texture2D(tC,q).g,texture2D(tC,q-e).b);
    c=(c+vec3(texture2D(tB,q+e*2.).r,texture2D(tB,q).g,texture2D(tB,q-e*2.).b)*uB)*hole;
    if(uH.w>0.){float k=uH.z*uH.w;c+=vec3(1.,.62,.35)*2.2*exp(-pow((r-k*.8)/(k*.045+.0008),2.));}
    vec2 g=v-.5;c*=1.-uV*smoothstep(.2,.95,length(g*vec2(1.,.9))*1.3);
    c=aces(c*uE+uF);c=pow(c,vec3(1./2.2));
    c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;gl_FragColor=vec4(c,1.);}`);
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mC),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
  const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(qs,qc)};
  const S={R,scene,cam,cv,el,U,W:1,H:1,t:0,shake:0,flash:0,flashC:new THREE.Color(.75,.85,1),frame:null,onsize:null,on:false,q:1,ptr:{x:0,y:0,in:false},pos:V(0,0,9),look:V(),off:[0,0]};
  const size=()=>{S.W=el.clientWidth||1;S.H=el.clientHeight||1;const d=min(devicePixelRatio||1,o.ratio||1.25)*S.q,w=max(4,Math.round(S.W*d)),h=max(4,Math.round(S.H*d));
    R.setSize(w,h,false);main.setSize(w,h);let a=w,b=h;for(let i=0;i<N;i++){a=max(2,a>>1);b=max(2,b>>1);dn[i].setSize(a,b);up[i].setSize(a,b)}
    cam.aspect=S.W/S.H;U.uR.value=cam.aspect;cam.updateProjectionMatrix();S.onsize&&S.onsize(S.W,S.H)};
  S.size=size;new ResizeObserver(()=>{size();if(!S.run)S.draw()}).observe(el);
  S.draw=()=>{const s=S.shake;
    cam.position.copy(S.pos);cam.lookAt(S.look);if(s>.001){cam.position.x+=(random()-.5)*s;cam.position.y+=(random()-.5)*s;cam.rotation.z+=(random()-.5)*s*.05}
    if(S.off[0]||S.off[1])cam.setViewOffset(S.W,S.H,-S.W*S.off[0],S.H*S.off[1],S.W,S.H);else if(cam.view)cam.clearViewOffset();
    U.uT.value=S.t;U.uF.value.copy(S.flashC).multiplyScalar(S.flash);
    R.setRenderTarget(main);R.clear();R.render(scene,cam);
    let src=main;for(let i=0;i<N;i++){mD.uniforms.t.value=src.texture;mD.uniforms.p.value.set(.5/src.width,.5/src.height).multiplyScalar(i?1.6:1);mD.uniforms.k.value=i?0:.85;pass(mD,dn[i]);src=dn[i]}
    for(let i=N-2;i>=0;i--){const t=i===N-2?dn[N-1]:up[i+1];mU.uniforms.t.value=t.texture;mU.uniforms.b.value=dn[i].texture;mU.uniforms.p.value.set(1/t.width,1/t.height);pass(mU,up[i])}
    U.tC.value=main.texture;U.tB.value=up[0].texture;pass(mC,null)};
  let last=0,slow=0,cnt=0,first=0,capped=false,tier='';const tiers={};
  // every scene keeps its own resolution, so a heavy one does not blur the next
  S.tier=k=>{tiers[tier]=[S.q,first];tier=k;const [q,f]=tiers[k]||[1,0];first=f;slow=cnt=0;if(q!==S.q){S.q=q;size()}};
  // a stage on hold rests while it sits in its own section
  const rest=()=>S.hold&&cv.parentNode===el;
  const loop=ms=>{if(!S.on||rest()||document.hidden){S.run=false;return}requestAnimationFrame(loop);const raw=(ms-last)/1000,dt=clamp(raw,0,.05);last=ms;S.t+=dt;
    // lower the resolution step by step on slow graphics hardware; undo it when the browser itself caps the frame rate
    if(raw<.5){slow+=raw;if(++cnt===45){const a=slow/45;if(a>.030&&!capped){if(S.q>.62){first=first||a;S.q*=.78;size()}else if(a>first*.94&&a<.045){capped=true;for(const k in tiers)delete tiers[k];S.q=1;size()}}slow=cnt=0}}
    S.shake*=exp(-dt*5);S.flash*=exp(-dt*7);S.frame&&S.frame(dt,S.t);S.draw()};
  S.cost=(n=20)=>{const g=R.getContext(),b=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){S.frame&&S.frame(.001,S.t);S.draw()}g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);return+((performance.now()-t)/n).toFixed(1)};
  S.kick=()=>{if(!S.run&&S.on&&!rest()&&!document.hidden){S.run=true;last=performance.now();requestAnimationFrame(loop)}};
  new IntersectionObserver(e=>{S.on=e[e.length-1].isIntersecting;S.kick()},{rootMargin:'60px'}).observe(el);
  document.addEventListener('visibilitychange',S.kick);
  addEventListener('pointermove',e=>{if(!S.on)return;const r=cv.getBoundingClientRect();S.ptr.x=(e.clientX-r.left)/r.width*2-1;S.ptr.y=1-(e.clientY-r.top)/r.height*2;S.ptr.in=e.clientY>r.top&&e.clientY<r.bottom},{passive:true});
  size();return S}

/* light boxes baked into reflections */
function env(S,boxes,amb){const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:new THREE.Color(...amb)})));
  for(const b of boxes){const m=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),new THREE.MeshBasicMaterial({color:new THREE.Color(b[6],b[7],b[8])}));m.position.set(b[0],b[1],b[2]);e.add(m)}
  const p=new THREE.PMREMGenerator(S.R),t=p.fromScene(e,.03).texture;p.dispose();return t}

/* many static meshes become one per material */
function merge(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),out=new THREE.Group(),keep=[];
  g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.keep){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
  for(const [m,L] of by){const P=[],Q=[];for(const o of L){let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));const a=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<a.length;i++){P.push(a[i]);Q.push(n[i])}o.parent.remove(o)}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));const x=new THREE.Mesh(G,m);x.castShadow=x.receiveShadow=!m.isMeshBasicMaterial;out.add(x)}
  if(out.children.length)g.add(...out.children.slice());return g}

/* ---------- lightning ---------- */
const jag=(a,b,amp,n=6)=>{let p=[a.clone(),b.clone()];for(let k=0;k<n;k++){const o=[p[0]];for(let i=1;i<p.length;i++){const u=p[i-1],w=p[i],l=u.distanceTo(w)*amp;o.push(u.clone().add(w).multiplyScalar(.5).add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(l)),w)}p=o}return p};
function strike(a,b,amp,w,br=5){const m=jag(a,b,amp),L=[{p:m,w}];for(let i=0;i<br;i++){const s=m[4+(random()*(m.length-12)|0)],d=b.clone().sub(a).multiplyScalar(.12+random()*.22).add(V(random()-.5,random()-.5,random()-.5).multiplyScalar(a.distanceTo(b)*.35));L.push({p:jag(s,s.clone().add(d),amp,4),w:w*.42})}return L}
function bolts(scene,col=[7,9,18],cap=1400){
  const P=new Float32Array(cap*18),G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));
  const M=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:new THREE.Color(...col),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));M.frustumCulled=false;M.visible=false;scene.add(M);
  const d=V(),e=V(),s=V(),s0=V();
  M.set=(L,eye)=>{let n=0;M.visible=!!(L&&L.length);if(!M.visible)return;
    for(const {p,w} of L)for(let i=1;i<p.length&&n<cap;i++){const a=p[i-1],b=p[i],f=1-i/p.length*.4;d.subVectors(b,a);e.subVectors(eye,a);s.crossVectors(d,e).normalize().multiplyScalar(w*f);if(i===1)s0.copy(s);const k=n++*18,A=[a.x-s0.x,a.y-s0.y,a.z-s0.z],B=[a.x+s0.x,a.y+s0.y,a.z+s0.z],C=[b.x-s.x,b.y-s.y,b.z-s.z],D=[b.x+s.x,b.y+s.y,b.z+s.z];P.set([...A,...B,...C,...C,...B,...D],k);s0.copy(s)}
    G.setDrawRange(0,n*6);G.attributes.position.needsUpdate=true};
  return M}

/* ---------- particles on the graphics card ---------- */
function sparks(scene,cap=5000){
  const A=n=>new THREE.BufferAttribute(new Float32Array(cap*n),n).setUsage(THREE.DynamicDrawUsage),G=new THREE.BufferGeometry(),p=A(3),v=A(3),c=A(3),k=A(4);
  G.setAttribute('position',p);G.setAttribute('aV',v);G.setAttribute('aC',c);G.setAttribute('aK',k);k.array.fill(-99);
  const U={uT:{value:0},uH:{value:600}};
  const M=new THREE.Points(G,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 aV,aC;attribute vec4 aK;uniform float uT,uH;varying vec3 c;void main(){float t=uT-aK.x,l=t/aK.y;vec3 q=position+aV*(1.-exp(-1.8*t))/1.8;q.y+=aK.w*t*t*.5;float f=l<0.||l>1.?0.:pow(1.-l,1.6);c=aC*f;vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=f>0.?max(1.,aK.z*uH/-m.z):0.;gl_Position=f>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);}`,
    fragmentShader:`varying vec3 c;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.05,r),1.);}`}));
  M.frustumCulled=false;scene.add(M);let i=0,t=0;
  M.burst=(o,n,sp,col,life=1.2,size=.03,g=0,dir=null,spread=1)=>{for(let j=0;j<n;j++){const a=random()*2*PI,z=random()*2-1,r=sqrt(1-z*z),s=sp*(.15+random()**2*1.2);let x=r*cos(a)*spread,y=r*sin(a)*spread,w=z*spread;if(dir){x+=dir.x;y+=dir.y;w+=dir.z}
      p.setXYZ(i,o.x,o.y,o.z);v.setXYZ(i,x*s,y*s,w*s);const q=.5+random();c.setXYZ(i,col[0]*q,col[1]*q,col[2]*q);k.setXYZW(i,t,life*(.4+random()*.8),size*(.5+random()),g);i=(i+1)%cap}p.needsUpdate=v.needsUpdate=c.needsUpdate=k.needsUpdate=true};
  M.tick=(now,H)=>{t=now;U.uT.value=now;U.uH.value=H*1.4};return M}

let glowTex;const glow=(col,size)=>{if(!glowTex){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=16;i++){const u=i/16,v=Math.round(255*Math.exp(-u*u*7)*(1-u)**1.5);r.addColorStop(u,`rgb(${v},${v},${v})`)}g.fillStyle=r;g.fillRect(0,0,128,128);glowTex=new THREE.CanvasTexture(c)}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:new THREE.Color(...col),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(size);return s};
const beam=(col,r=.06)=>{const g=new THREE.CylinderGeometry(r,r,1,20,1,true);g.translate(0,.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(...col),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;const up=V(0,1,0),d=V();
  m.aim=(a,b,k=1)=>{d.subVectors(b,a);const l=d.length();m.position.copy(a);m.quaternion.setFromUnitVectors(up,d.divideScalar(l));m.scale.set(k,l,k);m.visible=k>.01};return m};
const stars=(scene,n=1400,r=260,seed=3)=>{const q=rng(seed),P=[],C=[];for(let i=0;i<n;i++){const z=q()*2-1,a=q()*2*PI,s=sqrt(1-z*z);P.push(s*cos(a)*r,z*r,s*sin(a)*r);const b=.12+q()**5*2.2,w=q();C.push(b*(.8+.4*w),b*.9,b*(1.25-.45*w))}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Points(G,new THREE.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,depthWrite:false}));scene.add(m);return m};

/* ---------- sound: everything is synthesized, nothing is loaded ---------- */
const snd=(()=>{let c,out,wet,nb,hum,want,mg,vol=1;try{want=localStorage.getItem('tns-sound')!=='off'}catch{want=true}
  const boot=()=>{if(c){if(c.state==='suspended'&&want)c.resume();return}const X=window.AudioContext||window.webkitAudioContext;if(!X||!want)return;c=new X();out=c.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=8;const m=c.createGain();m.gain.value=.7*vol;mg=m;out.connect(m).connect(c.destination);
    nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
    const ir=c.createBuffer(2,c.sampleRate*2.6,c.sampleRate);for(let k=0;k<2;k++){const e=ir.getChannelData(k);for(let i=0;i<e.length;i++)e[i]=(random()*2-1)*(1-i/e.length)**3.2}wet=c.createConvolver();wet.buffer=ir;const w=c.createGain();w.gain.value=.3;wet.connect(w).connect(out)};
  addEventListener('pointerdown',boot,{capture:true});addEventListener('keydown',boot,{capture:true});
  const go=(src,g,t,len)=>{src.connect(g);g.connect(out);g.connect(wet);src.start(t);src.stop(t+len)};
  const ns=(vol,len,type,f0,f1,q=.8,at=0)=>{if(!c||!want)return;const t=c.currentTime+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;s.loopStart=random();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);go(f.start?f:Object.assign(f,{start:x=>s.start(x),stop:x=>s.stop(x)}),g,t,len)};
  const osc=(vol,len,type,f0,f1,at=0)=>{if(!c||!want)return;const t=c.currentTime+at,s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);go(s,g,t,len)};
  return{wake:()=>boot(),vol(v){vol=v;if(mg)mg.gain.setTargetAtTime(.7*v,c.currentTime,.06)},get on(){return want},set on(v){want=v;try{localStorage.setItem('tns-sound',v?'on':'off')}catch{}if(v)boot();else if(c)c.suspend();if(v&&c)c.resume()},
    boom:(k=1)=>{ns(.9*k,1.1+k,'lowpass',1400,45);osc(.9*k,.9+k*.5,'sine',95,24)},
    thunder:()=>{ns(1,.22,'highpass',900,3500);ns(1,2.8,'lowpass',2600,40);osc(1,1.8,'sine',110,22);for(let i=0;i<6;i++)ns(.5,.12+random()*.3,'bandpass',1800+random()*2600,300,1.4,.08+random()*.8)},
    zap:(k=.4)=>{ns(k,.1+random()*.12,'bandpass',2600+random()*3000,900,2.5)},
    laser:(k=.35)=>{osc(k,.24,'sawtooth',1500,140);ns(k*.7,.14,'highpass',2500,900)},
    shot:(k=.5)=>{ns(k,.16,'lowpass',5200,160);osc(k,.14,'square',240,40)},
    clank:(k=.4)=>{for(const f of [310,523,811,1240])osc(k*.4,.5,'triangle',f*(.97+random()*.06),f*.96)},
    suck:(k=.7)=>{ns(k,1.0,'bandpass',90,3600,3);osc(k,1.0,'sine',30,190)},
    melt:()=>{for(let i=0;i<16;i++)osc(.14,.16,'sine',130+random()*260,480+random()*500,i*.1+random()*.06);ns(.35,1.8,'lowpass',900,120)},
    alarm:()=>{for(let i=0;i<4;i++)osc(.22,.2,'square',i%2?392:523,i%2?388:518,i*.24)},
    word:()=>{osc(.8,1.5,'sawtooth',58,34);osc(.5,1.5,'sawtooth',87,49);ns(.55,1.4,'bandpass',420,180,5);osc(.7,1.7,'sine',44,24)},
    drone:v=>{if(!c||!want)return;if(!hum){hum={g:c.createGain(),f:c.createBiquadFilter(),o:[50,75.4,100.6].map(f=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.start();return[o,f]})};hum.f.type='lowpass';hum.o.forEach(o=>o[0].connect(hum.f));hum.f.connect(hum.g);hum.g.gain.value=0;hum.g.connect(out)}
      const t=c.currentTime;hum.g.gain.setTargetAtTime(v*.3,t,.05);hum.f.frequency.setTargetAtTime(120+v*v*3800,t,.05);hum.o.forEach(o=>o[0].frequency.setTargetAtTime(o[1]*(1+v*1.5),t,.05))}}})();
return{calm,clamp,mix,sst,V,rng,noise,hash,GLSL,BUMP,stage,env,merge,jag,strike,bolts,sparks,glow,beam,stars,snd}})();
