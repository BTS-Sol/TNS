/* The armory: Liquidifier. An engraved baton and a bunker wall that runs like water, forwards and backwards. */
TNSForge.packs.push(K=>{const {S,scene,std,lit,sh,P,B,hit,pt,cylZ,ui,rb,bone,ease,TAU,round,dressed}=K,{calm,clamp,mix,sst,V,rng,GLSL,BUMP,snd}=FX,{sin,cos,PI,abs,min,max,hypot,sqrt,exp,random,floor:fl}=Math;
/* tileable volume: x = value noise, y = distance to the nearest bubble centre */
const volume=()=>{const n=32,r=rng(77),L=4,pts=[],val=[...Array(512)].map(()=>r()),D=new Uint8Array(n*n*n*4);for(let i=0;i<L*L*L;i++)pts.push([r(),r(),r()]);
 const vn=(x,y,z,p)=>{const X=fl(x),Y=fl(y),Z=fl(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),h=(a,b,c)=>val[((X+a)%p)+((Y+b)%p)*8+((Z+c)%p)*64];return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)};
 for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n*L,y=j/n*L,z=k/n*L,X=fl(x),Y=fl(y),Z=fl(z);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const q=pts[((X+a+L)%L)+((Y+b+L)%L)*L+((Z+c+L)%L)*L*L];m=min(m,hypot(X+a+q[0]-x,Y+b+q[1]-y,Z+c+q[2]-z))}
  const o=(i+j*n+k*n*n)*4;D[o]=255*(vn(x,y,z,4)*.65+vn(x*2,y*2,z*2,8)*.35);D[o+1]=255*clamp(m);D[o+3]=255}
 const t=new THREE.DataTexture3D(D,n,n,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;
 return{t,at(x,y,z){const f=v=>((v%1+1)%1*n|0),o=(f(x)+f(y)*n+f(z)*n*n)*4;return[D[o]/255,D[o+1]/255]}}};
return{
'liquidifier':{verb:'Touch the wall',cam:[.25,1.78,7.9],look:[.22,1.66,0],rim:[0xffa020,3.4,0x9fc0ff,2.4],key:80,
 async mk(){const G=new THREE.Group(),piv=new THREE.Group(),g=new THREE.Group();piv.add(g);G.add(piv);dressed(null);round(1);const SC=.60;g.scale.setScalar(SC);
  const U={uT:{value:0},uE:{value:1},uW:{value:-1},uM:{value:null}},ti=std(0x7b7f87,.96,.24),dk=std(0x15161a,.7,.46),bk=std(0x08090b,.4,.6),cu=std(0xb0602c,.96,.26),au=std(0xc99a4a,.98,.24),por=std(0x8d8a84,.05,.24),ice=lit(1.7,2.6,4.4);
  /* the engraving: large runes, and a fine script between them */
  const cv=document.createElement('canvas');cv.width=1024;cv.height=2048;const x=cv.getContext('2d'),RK=Object.values(RUNES).map(p=>new Path2D(p)),q=rng(19);x.globalCompositeOperation='lighter';x.fillStyle='#000';x.fillRect(0,0,1024,2048);
  const ru=(c,px,py,s,lw)=>{x.save();x.translate(px,py);x.scale(s,s);x.translate(-50,-50);x.strokeStyle=c;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.stroke(RK[q()*3|0]);x.restore()},ln=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();p.forEach((a,i)=>i?x.lineTo(...a):x.moveTo(...a));x.stroke()};
  for(let j=0;j<4;j++){const cx=j*256+128;for(let i=0;i<14;i++){const cy=74+i*146;ru('#f00',cx,cy,1.42,8);const b=72,h=70;for(const a of [-1,1])for(const d of [-1,1])ln('#00f',3,[cx+a*b,cy+d*(h-20)],[cx+a*b,cy+d*h],[cx+a*(b-16),cy+d*h]);if(i<13){ln('#00f',2.5,[cx-26,cy+73],[cx+26,cy+73]);x.fillStyle='#00f';x.beginPath();x.arc(cx,cy+73,5,0,7);x.fill()}}
   for(const a of [-1,1]){const lx=cx+a*90;ln('#00f',2.5,[lx,10],[lx,2038]);for(let i=0;i<58;i++){const y=24+i*35;if(i%4===3)ln('#00f',2,[lx,y],[lx+a*20,y]);else ru('#00f',lx+a*13,y,.19,11)}}}
  const tx=new THREE.CanvasTexture(cv);tx.anisotropy=8;tx.wrapS=THREE.RepeatWrapping;U.uM.value=tx;
  const rm=std(0x82868e,.96,.27);rm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');
   s.fragmentShader='varying vec2 vS;uniform sampler2D uM;uniform float uT,uE,uW;uniform mat3 normalMatrix;'+GLSL+BUMP+s.fragmentShader
   .replace('#include <color_fragment>',`vec3 m=texture2D(uM,vS).rgb;float so=texture2D(uM,vS,3.2).r,wd=texture2D(uM,vS,5.).r,br=vn(vec3(vS.x*700.,vS.y*9.,1.))*.6+vn(vec3(vS.x*160.,vS.y*34.,5.))*.4,wr=fbm(vec3(sin(vS.x*6.283)*3.,vS.y*13.,cos(vS.x*6.283)*3.));
     diffuseColor.rgb*=mix(.80,1.08,br)*mix(.55,1.15,wr);float tip=smoothstep(.70,1.,vS.y+wr*.12-.06);diffuseColor.rgb=mix(diffuseColor.rgb,(.30+.30*cos(6.283*(vS.y*2.6+vec3(.10,.38,.62))))*mix(.7,1.1,br),tip*.62);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.56,.20),m.b*.92);diffuseColor.rgb*=1.-.82*m.r;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*mix(.9,1.25,br)+smoothstep(.55,.8,wr)*.16-m.b*.08,.10,1.);')
   .replace('#include <normal_fragment_maps>',`{vec2 e=vec2(1./512.,1./1024.);float th=vS.x*6.28319;vec3 tu=normalize(normalMatrix*vec3(cos(th),0.,-sin(th))),tv=normalize(normalMatrix*vec3(0.,1.,0.));vec3 ww=vec3(1.,0.,.30);
     float hu=dot(texture2D(uM,vS+vec2(e.x,0.),1.).rgb-texture2D(uM,vS-vec2(e.x,0.),1.).rgb,ww),hv=dot(texture2D(uM,vS+vec2(0.,e.y),1.).rgb-texture2D(uM,vS-vec2(0.,e.y),1.).rgb,ww);normal=normalize(normal+tu*hu*.40+tv*hv*.40);}`)
   .replace('#include <emissivemap_fragment>',`float fl=.45+1.25*pow(fbm(vec3(sin(vS.x*6.283)*2.2,vS.y*9.-uT*.85,cos(vS.x*6.283)*2.2+uT*.12)),1.4),wv=exp(-pow((vS.y-uW)*7.,2.)),bh=step(vS.y,uW)*step(0.,uW)*.55;float e=uE*(fl+wv*2.6+bh);
     totalEmissiveRadiance+=vec3(1.35,1.75,2.7)*smoothstep(.25,.9,m.r)*e*1.25+vec3(.10,.30,.95)*so*e*.75+vec3(.05,.14,.5)*wd*e*.32+vec3(1.9,.95,.25)*m.b*(wv*1.8+bh*.5)*uE;`)};
  const shaft=sh(new THREE.Mesh(new THREE.CylinderGeometry(.158,.178,2.72,120,1),rm));shaft.position.y=1.05;g.add(shaft);
  // titanium: rails, clamps, head, coil stage, grip and pommel
  const b=bone(g);for(let i=0;i<4;i++){const a=i*PI/2,c=new THREE.Group();c.rotation.y=a;b.g.add(c);const put=(w,h,d,m,y,z,rx=0)=>{const o=new THREE.Mesh(rb(w,h,d,.012,{n:5}),m);o.position.set(0,y,z);o.rotation.x=rx;c.add(o)};put(.034,2.56,.040,ti,1.05,.169,-.0074);put(.014,2.30,.046,bk,1.05,.170,-.0074);for(let j=0;j<4;j++){const y=.06+j*.66,r=.180-(y+.31)*.0074;put(.090,.085,.050,dk,y,r);put(.050,.050,.064,ti,y,r);const s=new THREE.Mesh(cylZ(.011,.011,.07,6),au);s.position.set(0,y,r+.001);s.rotation.x=PI/2;c.add(s)}}
  for(let j=0;j<4;j++){const y=.06+j*.66;b.ring(.176-(y+.31)*.0074,.010,ti,0,y+.052,0,PI/2);b.ring(.176-(y+.31)*.0074,.010,ti,0,y-.052,0,PI/2)}
  // head
  b.lathe([[.150,-.10],[.205,-.10],[.222,-.075],[.222,-.02],[.196,.005],[.196,.03],[.214,.045],[.214,.075],[.170,.10],[.12,.10]],ti,0,2.46,0,0,0,64);for(let i=0;i<12;i++){const a=i/12*TAU;b.cy(.013,.013,.02,dk,cos(a)*.222,2.413,sin(a)*.222,PI/2,0,6).rotation.set(PI/2,0,a-PI/2,'YXZ')}
  for(let i=0;i<4;i++)b.lathe([[.06,-.020],[.150-i*.013,-.013],[.164-i*.013,0],[.150-i*.013,.013],[.06,.020]],por,0,2.585+i*.044,0,0,0,56);for(let i=0;i<3;i++)b.ring(.112-i*.010,.009,cu,0,2.607+i*.044,0,PI/2);b.lathe([[.05,-.03],[.118,-.03],[.128,-.008],[.118,.02],[.06,.035]],au,0,2.77,0,0,0,48);
  const claw=[];for(let i=0;i<4;i++){const a=i*PI/2+PI/4,c=new THREE.Group();c.rotation.y=a;b.g.add(c);const cr=new THREE.CatmullRomCurve3([[.10,2.74],[.176,2.80],[.192,2.90],[.140,3.01],[.062,3.07]].map(p=>V(0,p[1],p[0]))),tg=new THREE.TubeGeometry(cr,22,.024,8,false),ps=tg.attributes.position,o=V(),v=V();for(let k=0;k<=22;k++){cr.getPointAt(k/22,o);const s=1.15-(k/22)**1.6*.92;for(let m=0;m<=8;m++){const n=k*9+m;v.fromBufferAttribute(ps,n).sub(o).multiplyScalar(s);v.x*=1.35;v.add(o);ps.setXYZ(n,v.x,v.y,v.z)}}tg.computeVertexNormals();c.add(new THREE.Mesh(tg,ti));const kn=new THREE.Mesh(rb(.062,.06,.05,.014,{n:5}),dk);kn.position.set(0,2.80,.176);c.add(kn);claw.push(V(sin(a)*.062,3.07,cos(a)*.062))}
  // coil stage below the runes
  b.lathe([[.16,.10],[.212,.10],[.232,.075],[.232,.035],[.205,.015],[.15,.015]],ti,0,-.42,0,0,0,64);b.lathe([[.15,.0],[.245,.0],[.262,-.022],[.262,-.052],[.24,-.075],[.15,-.075]],dk,0,-.43,0,0,0,64);b.lathe([[.15,.0],[.245,.0],[.262,-.022],[.262,-.052],[.24,-.075],[.15,-.075]],dk,0,-.655,0,0,0,64);b.lathe([[.15,0],[.225,0],[.225,-.03],[.205,-.055],[.17,-.062]],ti,0,-.73,0,0,0,64);
  for(let i=0;i<40;i++){const a=i/40*TAU,o=b.add(new THREE.TorusGeometry(.054,.0095,6,16),cu,cos(a)*.190,-.580,sin(a)*.190);o.rotation.set(0,-a,0);o.scale.set(1,1.25,1)}for(let i=0;i<12;i++){const a=i/12*TAU;b.cy(.011,.011,.016,au,cos(a)*.250,-.435,sin(a)*.250,0,0,6);b.cy(.017,.017,.17,ti,cos(a)*.250,-.580,sin(a)*.250,0,0,10)}
  // pommel
  b.lathe([[.15,.0],[.212,.0],[.228,-.02],[.228,-.05],[.206,-.066],[.206,-.10],[.222,-.115],[.222,-.15],[.18,-.20],[.12,-.225],[.0,-.225]],ti,0,-1.86,0,0,0,64);for(let i=0;i<8;i++){const a=i/8*TAU,o=b.add(rb(.05,.10,.03,.008,{n:5}),dk,sin(a)*.215,-1.935,cos(a)*.215);o.rotation.y=a}b.lathe([[.0,0],[.085,0],[.085,-.03],[.055,-.055],[0,-.055]],au,0,-2.08,0,0,0,40);
  b.done();b.g.traverse(o=>o.isMesh&&sh(o));
  const glo=new THREE.MeshBasicMaterial({color:0xffffff}),orbM=new THREE.MeshBasicMaterial({color:0xffffff}),slit=(r,h,y)=>{const o=new THREE.Mesh(cylZ(r,r,h,64),glo);o.position.y=y;g.add(o)};slit(.181,.030,-.312);slit(.196,.016,-1.944);slit(.150,.012,2.545);const orb=new THREE.Mesh(new THREE.SphereGeometry(.056,28,20),orbM);orb.position.y=2.925;g.add(orb);const orG=FX.glow([1,2,4.2],.9);orG.position.y=2.925;g.add(orG);
  // grip: crossed cord over ray skin
  const gm=std(0x17181b,.25,.62);gm.onBeforeCompile=s=>{s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');s.fragmentShader='varying vec2 vS;'+GLSL+BUMP+`
    vec4 cord(vec2 u){vec2 a=vec2(u.x*6.+u.y*9.,u.x*6.-u.y*9.),f=abs(fract(a)-.5);vec2 w=smoothstep(.30,.22,f);float ov=step(.5,fract((floor(a.x)+floor(a.y))*.5));float h1=w.x*(.55+.45*cos(f.x*6.3)),h2=w.y*(.55+.45*cos(f.y*6.3));float th=ov>.5?max(h1+.0,h2*.62):max(h2,h1*.62);float cv1=max(w.x,w.y);float st=mix(sin(a.y*88.),sin(a.x*88.),ov);return vec4(th,cv1,st,ov);}
`+s.fragmentShader.replace('#include <color_fragment>','vec4 cd=cord(vS);vec2 sk=vec2(vS.x*64.,vS.y*74.);sk.x+=.5*mod(floor(sk.y),2.);float peb=smoothstep(.48,.12,length(fract(sk)-.5));diffuseColor.rgb=mix(vec3(.21,.19,.165)*mix(.35,1.2,peb),vec3(.034,.034,.040)*(1.+.30*cd.z)*mix(.45,1.35,cd.x),cd.y);')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.34,.72,cd.y);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.55,.05,cd.y);').replace('#include <normal_fragment_maps>','normal=bumpN(normal,-vViewPosition,cd.x*.020+cd.z*cd.y*.0011+peb*(1.-cd.y)*.004);')};
  const gp=[];for(let i=0;i<=26;i++){const v=i/26;gp.push(new THREE.Vector2(.180+.020*sin(v*PI)+.010*cos(v*TAU*1.0),-1.88+v*1.13))}const grip=sh(new THREE.Mesh(new THREE.LatheGeometry(gp,72),gm));g.add(grip);

  /* ---- the wall ---- */
  const X0=.86,X1=4.05,HW=3.42,Z1=-.42,Z0=-1.0,N3=volume(),T=V(1.05,2.55,Z1),SP=.52,WU={uU:{value:-1},uN:{value:N3.t},uEye:{value:V()},uT:U.uT},FLD=`uniform highp sampler3D uN;uniform float uU,uT;
   const vec3 C0=vec3(${T.x.toFixed(3)},${T.y.toFixed(3)},${T.z.toFixed(3)});
   float fld(vec3 p){vec4 n=texture(uN,p*vec3(.42,.42,.42)),m=texture(uN,p*.95+.37);return length((p-C0)*vec3(1.,.86,.7))*${SP}+(n.x-.5)*.52+(m.y-.45)*.20;}
   float box(vec3 p){vec3 c=vec3(${((X0+X1)/2).toFixed(3)},${(HW/2).toFixed(3)},${((Z0+Z1)/2).toFixed(3)}),h=vec3(${((X1-X0)/2).toFixed(3)},${(HW/2).toFixed(3)},${((Z1-Z0)/2).toFixed(3)}),q=abs(p-c)-h;float d=max(q.x,max(q.y,q.z));vec3 s=q-d;float e=smoothstep(.16,.0,-min(min(max(q.x,q.y),max(q.y,q.z)),max(q.x,q.z)));return d+e*(.005+max(0.,texture(uN,p*.78).x-.50)*.34);}
   float sol(vec3 p){return max(uU-fld(p),box(p));}
`;
  const F=(x,y,z)=>{const n=N3.at(x*.42,y*.42,z*.42)[0],m=N3.at(x*.95+.37,y*.95+.37,z*.95+.37)[1];return hypot(x-T.x,(y-T.y)*.86,(z-T.z)*.7)*SP+(n-.5)*.52+(m-.45)*.20};
  const con=std(0x57534d,.02,.9,{envMapIntensity:.35});con.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
   s.fragmentShader='varying vec3 vL;uniform vec3 uEye;uniform mat4 projectionMatrix;uniform mat3 normalMatrix;uniform mat4 modelViewMatrix;'+GLSL+BUMP+FLD+s.fragmentShader
   .replace('void main() {',`void main(){vec3 rd=normalize(vL-uEye),hp=vL;float g0=sol(hp);bool in0=g0>.004;if(in0){float tt=0.;bool ok=false;for(int i=0;i<44;i++){tt+=clamp(g0*.85,.010,.16);hp=vL+rd*tt;g0=sol(hp);if(g0<.004){ok=true;break;}if(box(hp)>.24)break;}if(!ok)discard;}
     vec3 hv=-(modelViewMatrix*vec4(hp,1.)).xyz;vec4 hc=projectionMatrix*vec4(-hv,1.);gl_FragDepth=hc.z/hc.w*.5+.5;float fr=fld(hp)-uU,melt=smoothstep(.17,.0,fr)*step(-.5,uU);`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
     if(in0){vec2 e=vec2(.012,0.);vec3 nn=normalize(vec3(sol(hp+e.xyy)-sol(hp-e.xyy),sol(hp+e.yxy)-sol(hp-e.yxy),sol(hp+e.yyx)-sol(hp-e.yyx)));normal=normalize(normalMatrix*nn);}geometryNormal=normal;`)
   .replace('#include <color_fragment>',`float q1=fbm(hp*2.3),q2=fbm(hp*13.),q3=vn(hp*70.);vec2 fw=vec2((hp.x-${X0.toFixed(2)})/.80,hp.y/.86);vec2 ff=min(fract(fw),1.-fract(fw))*vec2(.80,.86);float seam=(in0?0.:1.)*smoothstep(.013,.004,min(ff.x,ff.y));vec2 th=abs(fract(fw)-.5)*vec2(.80,.86)-vec2(.27,.29);float hole=(in0?0.:1.)*smoothstep(.030,.024,length(th)),cup=(in0?0.:1.)*smoothstep(.052,.046,length(th))-hole;
     float run=(in0?0.:1.)*smoothstep(.45,.8,vn(vec3(hp.x*9.,hp.y*.6,3.)))*smoothstep(.3,.75,q1);float ag=step(.66,q3)*step(.35,q2);
     vec3 cc=diffuseColor.rgb*(.30+1.15*q1)*(.55+.95*q2);cc*=mix(1.,1.0+.35*(h31(vec3(floor(fw),2.))-.5),1.);if(in0)cc=mix(cc*1.05,vec3(.34,.31,.27)*(.4+q3),ag*.55);cc*=1.-.55*seam;cc*=1.-.94*hole;cc*=1.-.25*cup;cc*=1.-.5*run;cc*=mix(.35,1.,smoothstep(0.,.5,hp.y));
     diffuseColor.rgb=mix(cc,vec3(.20,.19,.185),melt);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.92,.62,run),.10,melt);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.02,.85,melt);')
   .replace('#include <normal_fragment_maps>','normal=bumpN(normal,hv*-1.,mix(q2*.040+q3*.006-seam*.012-hole*.03,texture(uN,hp*1.9+vec3(0.,uT*.12,0.)).x*.035,melt));')
   .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('- vViewPosition','- hv').replace(/vViewPosition/g,'hv'))
   .replace('#include <emissivemap_fragment>',`if(uU>-.5){float edge=exp(-max(fr,0.)*26.),far=exp(-max(fr,0.)*7.);vec4 vv=texture(uN,hp*1.3+vec3(uT*.05));float vein=pow(1.-abs(2.*vv.x-1.),14.);totalEmissiveRadiance+=vec3(.8,1.8,4.4)*edge*.62+vec3(.20,.60,2.0)*far*(vein*1.7+.05);}`)};
  con.extensions={fragDepth:true};
  const wall=sh(new THREE.Mesh(new THREE.BoxGeometry(X1-X0,HW,Z1-Z0,1,1,1).translate((X0+X1)/2,HW/2,(Z0+Z1)/2),con));wall.frustumCulled=false;wall.onBeforeRender=(r,s,cam)=>{WU.uEye.value.copy(cam.position);wall.worldToLocal(WU.uEye.value)};G.add(wall);
  const wd=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});wd.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader='varying vec3 vL;'+FLD+s.fragmentShader.replace('void main() {','void main(){if(uU>fld(vL))discard;')};wall.customDepthMaterial=wd;
  // steel inside the concrete
  const bars=new THREE.Group(),bt=[];{const r=rng(5),A=[],Nn=[],D0=[];const tube=(p)=>{const c=new THREE.CatmullRomCurve3(p),t=new THREE.TubeGeometry(c,44,.019,7,false).toNonIndexed(),a=t.attributes.position,n=t.attributes.normal;for(let i=0;i<a.count;i++){A.push(a.getX(i),a.getY(i),a.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i))}};
   for(let i=0;i<8;i++){const x=X0+.17+i*.40;tube([V(x,.02,-.62),V(x,1.4,-.62),V(x+.01,2.9,-.62),V(x+(r()-.5)*.10,HW+.16+r()*.22,-.62+(r()-.5)*.12)])}for(let i=0;i<8;i++){const y=.28+i*.42;tube([V(X0-.10-r()*.20,y+(r()-.5)*.12,-.66+(r()-.5)*.1),V(X0+.4,y,-.66),V(2.4,y,-.66),V(X1,y,-.66)])}
   const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(A,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
   const bm=std(0x4a3a30,.8,.52);const bv=s=>{Object.assign(s.uniforms,WU);s.vertexShader=`varying vec3 vL;varying float vH;${FLD}`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vL=position;vec3 cp=position-normal*.019;float b0=uU-length((cp-C0)*vec3(1.,.86,.7))*${SP}-.10;vH=uU>-.5?b0:-1.;float bs=clamp((b0-.30)*1.5,0.,.95);cp.y=max(.02,cp.y-bs*bs*(1.15+.55*sin(cp.x*2.9+cp.y*1.7)));cp.x+=bs*bs*.16*sin(cp.y*3.1);cp.z+=bs*bs*.22*sin(cp.x*2.3+cp.y*2.);transformed=cp+normal*.019*(1.-smoothstep(.15,.9,bs));if(bs>.94)transformed=vec3(0.,-9.,0.);`)};
   bm.onBeforeCompile=s=>{bv(s);s.fragmentShader='varying vec3 vL;varying float vH;'+GLSL+BUMP+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=.4+1.3*fbm(vL*22.);').replace('#include <normal_fragment_maps>','normal=bumpN(normal,-vViewPosition,.006*step(.5,fract((vL.x+vL.y)*17.)));').replace('#include <emissivemap_fragment>','float ht=smoothstep(-.05,.30,vH);totalEmissiveRadiance+=mix(vec3(.9,1.7,3.6)*exp(-pow((vH-.12)*7.,2.)),vec3(3.4,.85,.12)*(.55+.6*vn(vL*14.)),smoothstep(.12,.4,vH))*ht;')};
   const bmesh=sh(new THREE.Mesh(bg,bm));bmesh.frustumCulled=false;G.add(bmesh)}
  // the liquid: every drop follows a closed path in time, so it can also run backwards
  const DR=`attribute vec3 aP;attribute vec4 aR;attribute vec2 aD;varying float vC;uniform float uU,uT;
   vec4 drop(vec3 q,out vec3 nS){float v=uU-aD.x,R=aR.y;if(v<=0.||uU<-.5){nS=vec3(1.);vC=0.;return vec4(0.,-20.,0.,0.);}
    float gr=smoothstep(0.,.16,v),hold=.10+aR.z*.30,f=max(0.,v-hold),H=aP.y-.03,vy=-.35*aR.w,tf=sqrt(max(H,0.)/2.6),y=aP.y-2.6*f*f,a=aR.x*6.2832,out1=smoothstep(0.,.5,v);
    vec3 c=vec3(aP.x+cos(a)*f*.22,y,aP.z+(.05+.34*aR.w)*out1+f*.34*aR.z);float sp=max(0.,f-tf);nS=vec3(1.);
    float wob=sin(v*15.+aR.x*30.)*.20*exp(-v*1.1);
    if(sp<=0.){float st=clamp(f*1.35,0.,1.9);nS=vec3(1./sqrt(1.+st)*(1.-wob),1.+st+wob,1./sqrt(1.+st)*(1.-wob));}
    else{float small=step(aD.y,.5);float tb=.34+.22*aR.w,b=sp/tb;c.y=.02;if(small>.5&&b<1.){c.y=.02+b*(1.-b)*(1.1+2.0*aR.z)*.7;c.x+=cos(a)*sp*1.5;c.z+=abs(sin(a))*sp*1.3;}else{if(small>.5){c.x+=cos(a)*tb*1.5;c.z+=abs(sin(a))*tb*1.3;sp-=tb;}float m=1.-exp(-sp*5.);nS=vec3(1.+m*1.5,max(.10,1.-m*1.1),1.+m*1.3)*(1.-smoothstep(.25,.95,sp));}}
    vC=exp(-v*1.5);return vec4(c,R*gr);}
`;
  const liq=()=>{const m=std(0x6d675f,.96,.10,{envMapIntensity:1.5});m.onBeforeCompile=s=>{s.uniforms.uU=WU.uU;s.uniforms.uT=U.uT;s.vertexShader=DR+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 nS;vec4 dC=drop(position,nS);vec3 objectNormal=normalize(normal/max(nS,vec3(.05)));').replace('#include <begin_vertex>','vec3 bq=position;bq.xz*=1.-.42*clamp((nS.y-1.)*.6,0.,1.)*smoothstep(-.2,1.,bq.y);vec3 transformed=dC.xyz+bq*nS*dC.w;');
    s.fragmentShader='varying float vC;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float fz=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);totalEmissiveRadiance+=vec3(.22,.62,1.9)*vC*(fz*1.1+.03);')};return m};
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=s=>{s.uniforms.uU=WU.uU;s.uniforms.uT=U.uT;s.vertexShader=DR+s.vertexShader.replace('#include <begin_vertex>','vec3 nS;vec4 dC=drop(position,nS);vec3 transformed=dC.xyz+position*nS*dC.w;')};
  const rd=rng(41),cloud=(n,geo,r0,r1,big)=>{const I=new THREE.InstancedBufferGeometry();I.index=geo.index;I.setAttribute('position',geo.attributes.position);I.setAttribute('normal',geo.attributes.normal);const p=new Float32Array(n*3),r=new Float32Array(n*4),d=new Float32Array(n*2);for(let i=0;i<n;i++){const X=mix(X0+.05,X1-.25,rd()),Y=mix(.06,HW-.05,rd()),Z=mix(Z1-.02,Z0+.12,rd()**1.5);p.set([X,Y,Z],i*3);r.set([rd(),mix(r0,r1,rd()**2),rd(),rd()],i*4);d.set([F(X,Y,Z)-.02,big],i*2)}I.setAttribute('aP',new THREE.InstancedBufferAttribute(p,3));I.setAttribute('aR',new THREE.InstancedBufferAttribute(r,4));I.setAttribute('aD',new THREE.InstancedBufferAttribute(d,2));I.instanceCount=n;const m=new THREE.Mesh(I,liq());m.frustumCulled=false;m.visible=false;m.receiveShadow=true;if(big){m.castShadow=true;m.customDepthMaterial=dm}G.add(m);return m};
  const drops=[cloud(620,new THREE.IcosahedronBufferGeometry(1,3),.055,.135,1),cloud(2600,new THREE.IcosahedronBufferGeometry(1,1),.014,.050,0)];for(const d of drops){const p=d.geometry.attributes.position;d.geometry.setAttribute('normal',p)}
  // the pool
  const pm=std(0x6d675f,.96,.08,{envMapIntensity:1.9,transparent:true});pm.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');s.fragmentShader='varying vec3 vL;uniform highp sampler3D uN;uniform float uU,uT;uniform mat3 normalMatrix;'+`
    float pool(vec2 p){float r=max(0.,uU-.75),g=1.-exp(-r*1.25);float n=texture(uN,vec3(p*.21,.3)).x+.35*texture(uN,vec3(p*.62,.7)).x-.62;return g*1.42-length((p-vec2(2.35,-.42))/vec2(1.62,.98))+n*.85*g-.42*(1.-g);}
    float hgt(vec2 p){float d=pool(p),a=exp(-max(0.,uU-2.6)*1.5)*smoothstep(.6,1.2,uU);float rp=0.;for(int i=0;i<4;i++){float k=float(i);vec2 c=vec2(1.2+k*.75,-.5+.35*sin(k*4.));float l=length(p-c);rp+=sin(l*26.-uT*11.+k*2.)*exp(-l*2.2);}return .055*(1.-exp(-max(d,0.)*9.))+(rp*.0040+(texture(uN,vec3(p*.7,uT*.35)).x-.5)*.030)*a+(texture(uN,vec3(p*.35,uT*.06)).x-.5)*.012;}
`+s.fragmentShader
    .replace('#include <color_fragment>','float dp=pool(vL.xz);if(dp<=0.)discard;diffuseColor.a=smoothstep(0.,.025,dp);')
    .replace('#include <normal_fragment_maps>','{vec2 e=vec2(.012,0.);float h=hgt(vL.xz);vec3 nn=normalize(vec3(hgt(vL.xz-e.xy)-hgt(vL.xz+e.xy),.024,hgt(vL.xz-e.yx)-hgt(vL.xz+e.yx)));normal=normalize(normalMatrix*nn);}')
    .replace('#include <emissivemap_fragment>','{float ch=exp(-max(0.,uU-1.1)*1.35);vec4 w=texture(uN,vec3(vL.xz*.55,uT*.22));float vn1=pow(1.-abs(2.*w.x-1.),22.);totalEmissiveRadiance+=vec3(.4,1.1,3.2)*ch*(vn1*.9+exp(-dp*24.)*.5);}')};
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(6,4.2).rotateX(-PI/2).translate(2.2,.014,-.2),pm);pool.receiveShadow=true;pool.visible=false;G.add(pool);

  /* ---- choreography ---- */
  let t0=-99,hitd=0,back=0,warm=3,tip=V();const KC=.62,HOLD=1.15,BK=4.9,BL=1.7,UM=3.7,w=V(),a=V(),c=V(),front=u=>{for(let i=0;i<8;i++){const an=random()*TAU,r=u/SP*(.75+.4*random());c.set(T.x+cos(an)*r,T.y+sin(an)*r*1.1,Z1+.06);if(c.x>X0&&c.x<X1-.3&&c.y>.05&&c.y<HW)return c}return null},wt=(l,o)=>g.localToWorld(o.copy(l));
  // aim the resting and striking poses once: the electrode must meet the wall exactly
  const TIP=V(0,3.07,0),rest={r:V(-.05,0,-.30),p:V(-.90,1.45,.85)},wind={r:V(-.12,0,.20),p:V(-.93,1.49,.95)},stk={r:V(-.20,0,-.80),p:V()};{const e=new THREE.Euler(stk.r.x,0,stk.r.z);stk.p.copy(T).add(V(.0,0,.02)).sub(TIP.clone().multiplyScalar(SC).applyEuler(e))}
  const pose=(A,C,k)=>{piv.position.lerpVectors(A.p,C.p,k);piv.rotation.set(mix(A.r.x,C.r.x,k),0,mix(A.r.z,C.r.z,k))};
  return{g:G,yaw:-.12,zoom:0,act(t){if(t-t0<BK+BL+.15)return;t0=t;hitd=back=0;snd.drone(.35);ui.say('Five million volts, on contact.')},off(){t0=-99;B.set(null);snd.drone(0);this.zoom=0},
   upd(dt,t){const k=t-t0,live=k<BK+BL,u=k-KC;U.uT.value=t;const L=[];
    // baton
    if(!live)pose(rest,rest,0);else if(k<.40)pose(rest,wind,ease(k/.40));else if(k<KC)pose(wind,stk,((k-.40)/(KC-.40))**2.2);else if(k<HOLD+KC)pose(stk,stk,0);else pose(stk,rest,ease(clamp((k-HOLD-KC)/1.1)));
    const idle=calm?0:1,str=live&&u>-.2&&u<HOLD?1:0;piv.position.y+=sin(t*.9)*.025*idle*(1-str);if(str&&u>0&&!calm){piv.position.x+=(random()-.5)*.012;piv.position.y+=(random()-.5)*.012}g.rotation.y=(calm?.4:t*.22)+(live?ease(clamp(k/1.4))*1.2:0);
    G.updateMatrixWorld(true);const ch=live?(k<KC?ease(k/KC):exp(-max(0,u-HOLD*.6)*1.6)):0;U.uW.value=live&&k<KC+.35?k/KC*1.12:-1;U.uE.value=(live&&u>0&&u<HOLD?2.1+random()*.5:.82+.10*sin(t*1.7))+ch*.5;const e=1+ch*2.2+(u>0&&u<HOLD?random()*2:0);glo.color.setRGB(1.0*e,1.7*e,3.2*e);orbM.color.setRGB(1.5*e,2.3*e,4*e);orG.scale.setScalar(.55+ch*.9+(calm?0:sin(t*7)*.03));orG.material.opacity=.35+ch*.5;
    this.zoom=live&&k<2.2?ease(clamp(k/KC))*.45*(1-ease(clamp((k-1.3)/.9))):0;wt(TIP,tip);
    if(!calm&&random()<(live&&k<KC?.9:.22)){const i=random()*4|0;L.push({p:FX.jag(wt(claw[i],w).clone(),wt(a.set((random()-.5)*.06,2.925,(random()-.5)*.06),a).clone(),.5,3),w:.0045})}
    if(live&&k<KC&&!calm)for(let i=0;i<3;i++){const y=mix(-.3,2.5,clamp(k/KC+(random()-.5)*.3)),an=random()*TAU,b1=an+(random()-.5)*2;L.push({p:FX.jag(wt(a.set(cos(an)*.20,y,sin(an)*.20),w).clone(),wt(a.set(cos(b1)*.21,min(2.6,y+.3+random()*.5),sin(b1)*.21),w).clone(),.55,4),w:.006})}
    // contact
    if(live&&u>=0&&!hitd){hitd=1;hit(.05,.34,.012);snd.thunder();setTimeout(snd.melt,220);P.burst(tip,420,4.2,[5,7,12],.9,.024,-4,V(-.5,.2,.7),.95);P.burst(tip,120,1.6,[9,5,2],1.3,.016,-5,V(-.4,.4,.6),.9);snd.drone(.12);ui.say('What conventional tools struggle to penetrate, the Liquidifier simply turns into a liquid.')}
    // the front runs through the wall, and later all the way back
    let uu=-1;if(live&&u>0){if(k<BK)uu=min(UM,u<.25?u*u*1.2:(u-.25)*.93+.075);else{if(!back){back=1;snd.suck(.45)}uu=mix(UM,-.32,((k-BK)/BL)**.62)}}WU.uU.value=uu;const on=uu>-.5;if(warm)warm--; // draw everything once while the scene fades in, so the first strike does not stutter
    for(const d of drops)d.visible=(on&&uu>-.25)||warm>0;pool.visible=(on&&uu>.70)||warm>0;
    if(on&&uu>0&&uu<1.9){const rev=k>=BK,n=rev?2:5;G.updateMatrixWorld();for(let i=0;i<n;i++){const f=front(uu);if(!f)break;w.copy(f);G.localToWorld(w);P.burst(w,3,1.3,[2.5,5,11],.45,.013,-2,V(0,.2,.8),.8);if(!rev&&!calm&&i<4&&random()<.75){const f2=front(uu);if(f2){a.copy(f2);G.localToWorld(a);L.push({p:FX.jag(w.clone(),a.clone(),.45,5),w:.008})}}}
     if(!rev&&u<HOLD&&!calm)for(let i=0;i<3;i++){const f=front(max(.12,uu));if(f){a.copy(f);G.localToWorld(a);L.push({p:FX.jag(tip.clone(),a.clone(),.35,5),w:.015})}}}
    B.set(L.length?L:null,S.pos);
    const z=live&&u>0&&uu<2&&uu>-.2;pt.color.setRGB(.5,.74,1);if(z){w.set(T.x+min(1.2,uu/SP*.5),T.y-.35-uu*.5,Z1+.95);G.localToWorld(w);pt.position.copy(w);pt.intensity=(u<HOLD?9+random()*8:7)*clamp(1.3-uu*.5)}else{pt.position.copy(tip);pt.position.z+=.5;pt.intensity=2.4+ch*22}}}}}
}});
