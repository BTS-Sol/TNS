/* Playable history: the First Great Invasion of Scarrow. Intercept the Gorgonite fleet in orbit. */
window.TNSInvasion=function(el,ui){
const {calm,clamp,mix,sst,V,rng,GLSL,snd}=FX,{sin,cos,PI,abs,min,max,hypot,sqrt,exp,random}=Math;
const S=FX.stage(el,{fov:52,exposure:1.05,glow:.4,vignette:.6}),{scene}=S,rnd=rng(12);
const std=(c,m,r,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o}),lit=(...c)=>new THREE.MeshBasicMaterial({color:new THREE.Color(...c)});
FX.stars(scene,1600,400,8);
const sun=new THREE.DirectionalLight(0xffc79a,5);sun.position.set(-8,5,-6);scene.add(sun);const fl=new THREE.DirectionalLight(0xff3a18,.7);fl.position.set(3,-8,2);scene.add(fl);const fr=new THREE.DirectionalLight(0x9db4dc,1.1);fr.position.set(2,4,9);scene.add(fr);
/* Scarrow, burning */
const RP=150,U={uT:{value:0},uB:{value:.35},tM:{value:null}},planet=new THREE.Mesh(new THREE.SphereGeometry(RP,96,64),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 p,n,e;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec3 p,n,e;uniform float uT,uB;uniform sampler2D tM;${GLSL}void main(){vec3 k=normalize(p);vec4 m=texture2D(tM,vec2(atan(k.z,k.x)/6.2831853+.5,asin(k.y)/3.1415927+.5));float gr=vn(p*2.6),l=clamp(dot(k,normalize(vec3(-.62,.30,-.72)))*1.5+.10,0.,1.);
  vec3 c=mix(vec3(.010,.005,.004),vec3(.085,.034,.020),m.r)*(.3+1.1*m.g)*(.7+.6*gr)*(.10+l);c=mix(c,vec3(.13,.075,.055)*(.05+l),m.b*.6);float f=m.a*smoothstep(.35,.75,gr);c+=vec3(4.6,.62,.05)*f*uB*(.6+.4*sin(uT*2.+p.x*.7))*(1.-m.b*.5);
  float r=pow(1.-max(dot(normalize(n),normalize(e)),0.),6.);c+=vec3(1.5,.24,.05)*r*(.12+l*1.3);gl_FragColor=vec4(c,1.);}`}));
{ // surface baked once into a map
 const rt=new THREE.WebGLRenderTarget(4096,2048,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;${GLSL}void main(){float a=(v.x-.5)*6.2831853,b=(v.y-.5)*3.1415927;vec3 q=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a))*7.5;float h=fbm(q),d=fbm(q*4.+h*3.);gl_FragColor=vec4(smoothstep(.3,.65,h),d,smoothstep(.50,.74,fbm(q*1.6+vec3(0.,0.,h*2.))),smoothstep(.54,.70,fbm(q*9.+3.))*smoothstep(.44,.60,fbm(q*2.3+9.)));}`}));
 q.frustumCulled=false;const sc=new THREE.Scene();sc.add(q);S.R.setRenderTarget(rt);S.R.render(sc,new THREE.OrthographicCamera(-1,1,1,-1,0,1));S.R.setRenderTarget(null);U.tM.value=rt.texture;q.material.dispose()}
planet.position.set(0,-RP-7,-62);planet.rotation.set(.3,.4,0);scene.add(planet);

/* ships: landing craft and heavy destroyers */
const hull=std(0x24211f,.75,.5),hull2=std(0x3b3532,.7,.42),eng=lit(12,2.0,.4),win=lit(3.4,.7,.2);
scene.environment=FX.env(S,[[-8,5,-6,5,5,.5,5,3.4,2.4],[8,2,4,.5,6,5,1.2,1.5,2.2],[0,-9,0,16,.5,16,1.6,.35,.1]],[.02,.01,.01]);
const box=(g,w,h,d,x,y,z,m=hull,tx=1,rz=0)=>{const b=new THREE.BoxGeometry(w,h,d),p=b.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>0){p.setX(i,p.getX(i)*tx);p.setY(i,p.getY(i)*tx)}const n=b.toNonIndexed();n.computeVertexNormals();const o=new THREE.Mesh(n,m);o.position.set(x,y,z);o.rotation.z=rz;g.add(o)};
const proto=[()=>{const g=new THREE.Group();box(g,.62,.36,1.5,0,0,.1,hull,.28);box(g,.4,.3,.6,0,.2,-.25,hull2,.6);for(const k of [-1,1]){box(g,1.0,.07,.8,k*.62,-.02,-.3,hull2,.35,k*-.42);box(g,.16,.16,.9,k*1.02,-.24,-.2,hull,.4);box(g,.12,.12,.06,k*1.02,-.24,-.67,eng)}box(g,.3,.16,.06,0,0,-.68,eng);box(g,.2,.05,.05,0,.1,.62,win);return FX.merge(g)},
 ()=>{const g=new THREE.Group();box(g,2.2,1.0,7.4,0,0,0,hull,.30);box(g,1.5,.8,3.2,0,.72,-1.4,hull2,.6);box(g,.8,.9,1.2,0,1.35,-1.9,hull,.7);box(g,1.4,.7,4,0,-.7,-.6,hull2,.4);for(const k of [-1,1]){box(g,1.9,.22,3.4,k*1.5,.05,-1.7,hull,.45,k*.28);box(g,.6,.6,3.6,k*2.35,.42,-1.8,hull2,.5);box(g,.44,.44,.08,k*2.35,.42,-3.64,eng);for(let i=0;i<4;i++)box(g,.09,.09,1.1,k*(.62-i*.07),.55,.3+i*.65,hull2)}box(g,1.2,.5,.08,0,0,-3.74,eng);box(g,.6,.3,.08,0,.72,-3.03,eng);
  for(let i=0;i<130;i++){const z=(rnd()-.5)*6.4,t=mix(1,.34,clamp((z+3.7)/7.4)),k=rnd()<.5?-1:1;if(rnd()<.55)box(g,.05+rnd()*.3,.05+rnd()*.12,.1+rnd()*.6,(rnd()-.5)*1.9*t,k*.5*t,z,rnd()<.5?hull:hull2);else box(g,.08,.06+rnd()*.3,.1+rnd()*.7,k*1.08*t,(rnd()-.5)*.8*t,z,rnd()<.5?hull:hull2)}for(let i=0;i<40;i++){const z=(rnd()-.5)*5.6,t=mix(1,.34,clamp((z+3.7)/7.4)),k=rnd()<.5?-1:1;box(g,.03,.03,.09,k*1.12*t,(rnd()-.4)*.5*t,z,win)}return FX.merge(g)}].map(f=>f());
const P=FX.sparks(scene,9000),beam=FX.beam([15,5,1.4],.10),core=FX.beam([28,20,12],.04);scene.add(beam,core);
const tr=[...Array(8)].map(()=>{const b=FX.beam([7,10,20],.017);b.userData.t=-9;scene.add(b);return b}),gl=[...Array(10)].map(()=>{const s=FX.glow([14,6,2],1);s.visible=false;s.userData.t=-9;s.userData.k=1;scene.add(s);return s}),shell=[...Array(6)].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,72),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,color:0xffa060}));m.visible=false;m.userData.t=-9;scene.add(m);return m});
let ti=0,gi=0,si=0,ships=[],mode='idle',t0=0,score=0,land=0,heat=0,over=false,cata=1,next=0,aim={x:0,y:.12},hold=0,down=false,sh=0,keys={},cz=0,LEN=75,cd=0,kills=0;
const w=V(),v=V(),o=V(),d=V(),A=V(),m2=new THREE.Vector3();
const flashAt=(p,k)=>{const s=gl[gi++%gl.length];s.position.copy(p);s.userData.t=S.t;s.userData.k=k;s.visible=true;const r=shell[si++%shell.length];if(k>1.5){r.position.copy(p);r.quaternion.copy(S.cam.quaternion);r.userData.t=S.t;r.userData.k=k;r.visible=true}};
const spawn=big=>{const m=proto[big?1:0].clone(),lane=(random()*2-1),s={m,big,hp:big?9:1,z:-150,x0:lane*70+(random()-.5)*20,y0:16+random()*34,x1:lane*(big?15:21),y1:big?1.2+random()*2:-3+random()*4.5,sp:(big?.054:.086)*(1+min(1,(S.t-t0)/LEN)*.55)*(.85+random()*.3),u:0,r:random()*6,hit:-9};m.scale.setScalar(big?2.3:2.7);scene.add(m);ships.push(s)};
const place=(s,t)=>{const u=s.u,e=u*u*(3-2*u);s.m.position.set(mix(s.x0,s.x1,e)+(s.big?0:sin(t*1.7+s.r)*3.2*(1-u*.5)),mix(s.y0,s.y1,e)+(s.big?0:cos(t*1.3+s.r)*1.6)-sst(.82,1,u)*(s.big?9:7),mix(-150,-20,u**.82))};
const kill=s=>{const p=s.m.position;scene.remove(s.m);ships.splice(ships.indexOf(s),1);kills++;score+=s.big?500:100;flashAt(p,s.big?9:3.4);P.burst(p,s.big?520:150,s.big?15:9,[9,3,.8],s.big?2:1.2,s.big?.22:.15);P.burst(p,s.big?240:60,s.big?7:4,[1.4,.9,.7],2.4,s.big?.4:.24);snd.boom(s.big?1.2:.45);if(!calm)S.shake=max(S.shake,s.big?.3:.08);if(s.big)S.flash=max(S.flash,.16);ui.score(score)};
const ray=()=>{d.set(aim.x,aim.y,.5).unproject(S.cam).sub(S.cam.position).normalize();return d};
const near=(rad)=>{let b=null,bz=1e9;ray();for(const s of ships){w.copy(s.m.position).sub(S.cam.position);const l=w.dot(d),q=w.addScaledVector(d,-l).length();if(l>0&&q<(s.big?6:3)+l*rad&&l<bz){bz=l;b=s}}return b};
const muzzle=k=>A.set(k*2.2,-2.1,-3).applyQuaternion(S.cam.quaternion).add(S.cam.position);
const shoot=()=>{if(mode!=='play'||cd>0)return;cd=.13;sh=1-sh;const s=near(.012),b=tr[ti++%tr.length];ray();o.copy(S.cam.position).addScaledVector(d,s?s.m.position.distanceTo(S.cam.position):170);if(s)o.lerp(s.m.position,.6);b.aim(muzzle(sh?1:-1),o,1);b.userData.t=S.t;snd.shot(.42);if(!calm)S.shake=max(S.shake,.03);
  if(s){s.hp-=1;s.hit=S.t;P.burst(o,34,6,[5,6,10],.6,.10);if(s.hp<=0)kill(s);else snd.clank(.12)}};
const cataclyse=()=>{if(mode!=='play'||!cata||cz>0)return;cata=0;cz=1.5;ray();m2.copy(S.cam.position).addScaledVector(d,70);snd.suck(1);ui.cata(false)};
const start=()=>{for(const s of ships)scene.remove(s.m);ships=[];score=land=kills=0;heat=0;over=false;cata=1;cz=0;mode='play';t0=S.t;next=0;hold=0;down=false;ui.score(0);ui.land(0);ui.cata(true);ui.state('play');S.cv.style.touchAction='none';snd.word()};
const stop=win=>{mode='idle';down=false;beam.visible=core.visible=false;snd.drone(0);S.cv.style.touchAction='';ui.end(win,score,kills);ui.state('idle')};
const setAim=e=>{const r=S.cv.getBoundingClientRect();aim.x=clamp((e.clientX-r.left)/r.width*2-1,-1,1);aim.y=clamp(1-(e.clientY-r.top)/r.height*2,-1,1)};
S.cv.addEventListener('pointermove',e=>{if(mode==='play')setAim(e)});
S.cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();setAim(e);if(e.button===2){cataclyse();return}S.cv.setPointerCapture(e.pointerId);down=true;hold=0;shoot()});
for(const n of ['pointerup','pointercancel'])S.cv.addEventListener(n,()=>{down=false;hold=0});S.cv.addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
addEventListener('keydown',e=>{if(mode!=='play'||!S.on)return;const k=e.key;if(/^Arrow/.test(k)){keys[k]=1;e.preventDefault()}else if(k===' '){e.preventDefault();if(!e.repeat){down=true;hold=0;shoot()}}else if(k==='c'||k==='C')cataclyse();else if(k==='Escape')stop(null)});
addEventListener('keyup',e=>{delete keys[e.key];if(e.key===' '){down=false;hold=0}});
S.pos.set(0,0,9);S.look.set(0,1.5,-40);
S.frame=(dt,t)=>{U.uT.value=t;P.tick(t,S.cv.height);S.U.uA.value*=exp(-dt*3);cd-=dt;planet.rotation.y+=dt*.004;const play=mode==='play',u=play?(t-t0)/LEN:0;
  if(keys.ArrowLeft)aim.x-=dt*1.3;if(keys.ArrowRight)aim.x+=dt*1.3;if(keys.ArrowUp)aim.y+=dt*1.3;if(keys.ArrowDown)aim.y-=dt*1.3;aim.x=clamp(aim.x,-1,1);aim.y=clamp(aim.y,-1,1);
  if(!calm){const px=play?aim.x*1.2:sin(t*.1)*2;S.pos.x+=(px-S.pos.x)*(1-exp(-dt*2));S.look.x+=(px*3-S.look.x)*(1-exp(-dt*2))}
  if(play){if(t>next&&u<.96){const big=kills>3&&random()<.10+u*.17&&ships.filter(s=>s.big).length<3;spawn(big);if(!big&&random()<.35+u*.4)spawn(false);next=t+mix(1.5,.58,u)*(.7+random()*.6)}ui.time(max(0,LEN-(t-t0)));if(u>=1&&!ships.length){stop(true);return}}
  else if(ships.length<5&&t>next){spawn(ships.length===0||random()<.35);next=t+1.6}
  if(down&&play){hold+=dt;if(hold>.22&&!over){heat=min(1,heat+dt*.42);if(heat>=1){over=true;snd.alarm()}}}
  const firing=play&&down&&hold>.22&&!over;if(!firing)heat=max(0,heat-dt*(over?.42:.5));if(over&&heat<=.05)over=false;ui.heat(heat,over);
  if(firing){ray();const s=near(.02);o.copy(S.cam.position).addScaledVector(d,s?w.copy(s.m.position).sub(S.cam.position).dot(d):190);const j=.8+random()*.5;beam.aim(muzzle(0),o,j);core.aim(muzzle(0),o,j);snd.drone(.85);if(!calm)S.shake=max(S.shake,.05);if(s){s.hp-=dt*11;s.hit=t;P.burst(o,8,8,[10,3.6,.9],.8,.14);if(s.hp<=0)kill(s)}}else{if(beam.visible)snd.drone(0);beam.visible=core.visible=false}
  for(const b of tr){const k=(t-b.userData.t)/.14;if(k<1&&k>=0)b.scale.x=b.scale.z=1-k;else b.visible=false}
  for(const s of gl){const k=(t-s.userData.t)/.55;s.visible=k>=0&&k<1;if(s.visible){s.scale.setScalar(s.userData.k*(1.2+k*2.6));s.material.opacity=(1-k)**2}}
  for(const r of shell){const k=(t-r.userData.t)/.8;r.visible=k>=0&&k<1;if(r.visible){r.scale.setScalar(1+r.userData.k*2.2*(1-(1-k)**3));r.material.opacity=(1-k)*.8}}
  for(const s of ships.slice()){s.u+=dt*s.sp;if(cz>0&&cz<=1.5){w.copy(m2).sub(s.m.position);const q=w.length();if(q<60){s.pull=(s.pull||0)+dt*2.2;s.m.position.addScaledVector(w,min(1,dt*s.pull*2));s.m.rotation.z+=dt*7;continue}}
    A.copy(s.m.position);place(s,t);if(dt>0){v.copy(s.m.position).sub(A);if(v.lengthSq()>1e-7){o.copy(s.m.position).add(v);s.m.lookAt(o)}s.m.rotation.z+=clamp(-v.x*2.4,-.8,.8)}const f=t-s.hit<.07;if(f!==s.f){s.f=f;s.m.children.forEach(c=>{c.userData.o=c.userData.o||c.material;c.material=f&&c.userData.o!==eng?win:c.userData.o})}
    if(s.u>=1){scene.remove(s.m);ships.splice(ships.indexOf(s),1);if(play){land++;ui.land(land);flashAt(s.m.position,5);snd.boom(1);S.flashC.setRGB(1,.15,.05);S.flash=.35;if(land>=3){stop(false);return}}}}
  if(S.flash<.02)S.flashC.setRGB(1,.7,.45);U.uB.value+=((.35+land*.7)-U.uB.value)*(1-exp(-dt));
  if(cz>0){const k=1.5-cz;cz-=dt;w.copy(m2).project(S.cam);const H=S.U.uH.value;H.set(w.x*.5+.5,w.y*.5+.5,.15,min(1,k/1.2)**1.6);if(cz<=0){H.w=0;S.flash=1.4;S.shake=calm?0:.8;S.U.uA.value=calm?0:.05;snd.thunder();snd.boom(2);P.burst(m2,1500,42,[5,4,9],2,.3);for(const s of ships.slice())if(s.m.position.distanceTo(m2)<62)kill(s)}}else S.U.uH.value.w=0;
  ui.aim(aim,play)};
return{start,stop,cataclyse,S,get mode(){return mode},_:{ships:()=>ships,spawn,kill,aim,near,shoot,set land(v){land=v}}}};
