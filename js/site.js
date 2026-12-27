/* TNS website behaviour */
{
const CONTACT_EMAIL = ''; // recipient for the contact form, e.g. 'contact@your-domain.com'

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const P=window.TNS_PRODUCTS,by=id=>P.find(p=>p.id===id);
const DIV={
 aegis:{n:'AEGIS',full:'AEGIS Protection',img:'infernal-mask',intro:'Personal protection, from tailored business suits to super-heavy combat armor.',plates:['infernal-mask','taurus','gryphus','campus']},
 sentinel:{n:'SENTINEL',full:'SENTINEL Systems',img:'gaussian-rifle',intro:'Weapons systems for every distance, from close quarters to orbit.',plates:['dragons-breath','gaussian-rifle','black-ichor']},
 spectre:{n:'SPECTRE',full:'SPECTRE Sensors',img:'spectre',intro:'Environmental intelligence and counterintelligence.',plates:[]},
 vanguard:{n:'VANGUARD',full:'VANGUARD Electronics',img:'lightning-in-a-bottle',intro:'Operational AI, wearable computing and power beyond conventional limits.',plates:['superconduction-battery','scc']},
 atlas:{n:'ATLAS',full:'ATLAS Robotics',img:'astro-spider',intro:'Autonomous walkers, hover platforms and aeronautics.',plates:['colossus-mk2','astro-cargo']}};
const src=n=>`assets/img/${n}.jpg`;

/* ---------- render ---------- */
$('#doors').innerHTML=Object.entries(DIV).map(([k,d])=>`<a href="#${k}"><img src="${src(d.img)}" alt="" loading="lazy"><div><b>${d.n}</b><span>${esc(d.intro)}</span></div></a>`).join('');
const plate=p=>`<article class="plate"><figure class="door"><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"></figure><div class="txt"><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><div class="key">${p.feats.slice(0,2).map(f=>`<div><b>${esc(f[0])}</b>${esc(f[1])}</div>`).join('')}</div>${p.href?`<a class="btn" href="${p.href}">Inspect in 3D</a>`:''}<button class="link" data-open="${p.id}">Full specification</button></div></article>`;
const arrow=d=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d<0?'M12 3 5 10l7 7':'M8 3l7 7-7 7'}"/></svg>`;
for(const [k,d] of Object.entries(DIV)){
  const all=P.filter(p=>p.div===k),open=all.filter(p=>!p.status&&!d.plates.includes(p.id)&&!['lightning-in-a-bottle','astro-spider-mk3'].includes(p.id)),locked=all.filter(p=>p.status),sec=$('#'+k);
  const head=`<header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header>`;
  const rack=open.length?`<div class="rackhead"><h3>${k==='vanguard'?'Models and companions':'More from '+d.n}</h3><div><button data-roll="-1" aria-label="Previous products">${arrow(-1)}</button><button data-roll="1" aria-label="Next products">${arrow(1)}</button></div></div><div class="rack" tabindex="0" aria-label="${d.full} products">${open.map(p=>`<button data-open="${p.id}"><span class="pic"><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"></span><b>${esc(p.name)}</b>${esc(p.kind)}</button>`).join('')}</div>`:'';
  const lock=locked.length?`<div class="locked">${locked.map(p=>`<button data-open="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.kind)}</span><i>${esc(p.status)}</i></button>`).join('')}</div>`:'';
  const plates=d.plates.map(id=>plate(by(id))).join('');
  if(k==='spectre')sec.innerHTML=`<div id="lens"><img class="dim" src="${src(d.img)}" alt="" loading="lazy"><img class="see" src="${src(d.img)}" alt="Sensor test chamber lined with blue absorbers" loading="lazy"><header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header></div><div class="wrap">${lock}</div>`;
  else{
    let extra='';
    if(k==='vanguard'){const p=by('lightning-in-a-bottle');extra=`<div id="split"><canvas id="rock" role="img" aria-label="Animation: a lightning discharge breaks an asteroid into 300 chunks"></canvas><div><h3>${p.name}</h3><p>${esc(p.line)}</p><p>In Operation Split 7, a single discharge from our orbital space station broke the infamous breakaway asteroid into 300 manageable chunks.</p><button class="btn" id="fire">Discharge 100 million volts</button><button class="link" data-open="${p.id}">Full specification</button></div></div>`}
    if(k==='atlas'){const p=by('astro-spider-mk3');extra=`<div id="spider"><figure style="position:relative"><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"><span id="spots"></span></figure><div class="note" aria-live="polite"><b>${esc(p.name)}</b><p>${esc(p.line)}</p></div><button class="link" data-open="${p.id}" style="margin-top:14px">Full specification</button></div>`}
    sec.innerHTML=`<div class="wrap">${head}${extra}${plates}${rack}${lock}</div>`}
}

/* ---------- navigation ---------- */
const nav=$('#nav'),menu=$('#menu');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
$('#links').addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

/* ---------- scroll choreography ---------- */
const doors=$$('.door'),views=$$('#scenes .view img'),steps=$$('#scenes article');let lastY=scrollY,queued=false;
function onScroll(){queued=false;const h=innerHeight,y=scrollY;
  nav.classList.toggle('solid',y>h*.8);nav.classList.toggle('away',y>lastY+2&&y>h&&!nav.classList.contains('open')?true:y<lastY-2||y<h?false:nav.classList.contains('away'));lastY=y;scenes();
  if(!calm)for(const d of doors){const r=d.getBoundingClientRect();if(r.bottom>-200&&r.top<h+200){const v=clamp((h-r.top)/(h*.72),0,1);d.style.setProperty('--o',(1-(1-v)**3).toFixed(3))}}}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);
let shown=0;
function scenes(){const m=innerHeight/2;let i=0;steps.forEach((s,j)=>{if(s.getBoundingClientRect().top<=m)i=j});if(i!==shown){shown=i;views.forEach((v,j)=>v.classList.toggle('on',i===j))}}
onScroll();

/* ---------- product racks and dossiers ---------- */
document.addEventListener('click',e=>{
  const r=e.target.closest('[data-roll]');if(r){const k=r.closest('.rackhead').nextElementSibling;k.scrollBy({left:r.dataset.roll*(k.firstElementChild.offsetWidth+20),behavior:calm?'auto':'smooth'})}
  const o=e.target.closest('[data-open]');if(o)openProduct(o.dataset.open)});
const dlg=$('#dossier');
function openProduct(id){const p=by(id),w=getComputedStyle($('#'+p.div));
  dlg.style.setProperty('--f',w.getPropertyValue('--f'));dlg.style.setProperty('--t',w.getPropertyValue('--t'));
  dlg.innerHTML=`<div class="shut"><button data-shut>Close</button></div>${p.img?`<img class="hero" src="${src(p.img)}" alt="${esc(p.alt)}">`:''}<div class="in ${p.img?'':'bare'}"><div><h2 id="d-name">${esc(p.name)}</h2><p>${esc(p.kind)}</p></div>${p.line?`<p class="say">${esc(p.line)}</p>`:''}<div class="cols"><div>${p.body.map(b=>`<p>${esc(b)}</p>`).join('')}<p><strong>Classification</strong><br>${esc(p.cls)}</p></div>${p.feats.length?`<div><dl>${p.feats.map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`:''}</div>${p.notice?`<div class="notice"><strong>Operational notice</strong><p>${esc(p.notice)}</p></div>`:''}<div class="acts">${p.href?`<a class="btn" href="${p.href}">Inspect in 3D</a>`:''}<button class="btn${p.href?' line':''}" data-ask="${p.id}">Request information</button></div></div>`;
  dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
dlg.addEventListener('close',()=>document.documentElement.style.overflow='');
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-shut]'))dlg.close();
  const a=e.target.closest('[data-ask]');if(a){const p=by(a.dataset.ask);dlg.close();$('#c-div').value=DIV[p.div].full;if(!$('#c-msg').value)$('#c-msg').value=`I would like to receive information about ${p.name}.`;$('#contact').scrollIntoView();$('#c-name').focus({preventScroll:true})}});

/* ---------- spectre lens ---------- */
const lens=$('#lens');let lensHeld=0,lensVis=false;
lens.addEventListener('pointermove',e=>{const r=lens.getBoundingClientRect();lensHeld=performance.now();lens.style.setProperty('--mx',(e.clientX-r.left)+'px');lens.style.setProperty('--my',(e.clientY-r.top)+'px')});
const lensIO=new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!lensVis&&!calm){lensVis=true;requestAnimationFrame(drift)}lensVis=v});lensIO.observe(lens);
function drift(t){if(!lensVis)return;if(t-lensHeld>2500){lens.style.setProperty('--mx',50+30*Math.sin(t/2900)+'%');lens.style.setProperty('--my',44+20*Math.sin(t/2100)+'%')}requestAnimationFrame(drift)}

/* ---------- asteroid: 300 Voronoi chunks ---------- */
{const cv=$('#rock'),g=cv.getContext('2d');let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 const N=300,pts=[...Array(N)].map((_,i)=>{const r=Math.sqrt((i+.5)/N)*.94,a=i*2.39996;return[r*Math.cos(a)+(rnd()-.5)*.05,r*Math.sin(a)+(rnd()-.5)*.05]});
 const edge=a=>1+.09*Math.sin(a*2+1)+.06*Math.sin(a*5+.4)+.035*Math.sin(a*9);
 const rim=[...Array(90)].map((_,i)=>{const a=i/90*Math.PI*2;return[Math.cos(a)*edge(a),Math.sin(a)*edge(a)*.86]});
 const pit=[[-.35,-.25,.24],[.3,.1,.3],[-.1,.45,.17],[.55,-.4,.15],[-.62,.2,.14],[.05,-.6,.12]];
 const cells=pts.map((p,i)=>{let poly=rim;pts.forEach((q,j)=>{if(i===j||(p[0]-q[0])**2+(p[1]-q[1])**2>.12)return;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],o=[];
   poly.forEach((a,k)=>{const b=poly[(k+1)%poly.length],da=(a[0]-mx)*nx+(a[1]-my)*ny,db=(b[0]-mx)*nx+(b[1]-my)*ny;if(da<=0)o.push(a);if(da<=0!==db<=0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});poly=o});
   const r=Math.hypot(...p),z=Math.sqrt(Math.max(0,1-r*r));let l=clamp(-.55*p[0]-.6*p[1]+.6*z,0,1);for(const c of pit){const d=Math.hypot(p[0]-c[0],p[1]-c[1])/c[2];if(d<1)l*=.55+.4*((p[0]-c[0])+(p[1]-c[1]))/c[2]}
   l=clamp(l*.85+.10+(rnd()-.5)*.09,.04,1);const a=Math.atan2(p[1],p[0])+(rnd()-.5)*.7,v=.25+rnd()*1.0;
   return{p,poly:poly.map(a=>[a[0]-p[0],a[1]-p[1]]),l,vx:Math.cos(a)*v*(.4+r),vy:Math.sin(a)*v*(.4+r),w:(rnd()-.5)*5,z:rnd()}});
 const stars=[...Array(110)].map(()=>[rnd(),rnd(),rnd()]);let t0=-1,W=0,H=0,vis=false,run=false;
 const bolt=(x1,y1,x2,y2,amp)=>{let p=[[x1,y1],[x2,y2]];for(let k=0;k<6;k++){const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],m=(Math.random()-.5)*amp;o.push([(a[0]+b[0])/2-dy*m,(a[1]+b[1])/2+dx*m],b)}p=o}return p};
 const line=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
 const size=()=>{const d=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);if(!run)draw(performance.now())};
 function draw(now){g.clearRect(0,0,W,H);g.fillStyle='#0b0620';g.fillRect(0,0,W,H);for(const q of stars){g.fillStyle=`rgba(255,255,255,${.2+q[2]*.7})`;g.fillRect(q[0]*W,q[1]*H,1+q[2]*1.3,1+q[2]*1.3)}
   const t=t0<0?-1:(now-t0)/1000,R=Math.min(W,H)*.34,cx=W/2,cy=H/2,back=t>6?clamp((t-6)/1.6,0,1):0,e0=t>.35?(1-Math.exp(-(t-.35)*1.1))*1.5:0,e=e0*(1-back*back*(3-2*back));if(back===1)t0=-1;
   const rot=calm?0:now/26000;
   for(const c of cells){const x=c.p[0]+c.vx*e,y=c.p[1]+c.vy*e,a=c.w*e,k=1+(c.z-.5)*e*.8,hot=t>.35?Math.exp(-(t-.35)*2.2):0,v=c.l;
     g.fillStyle=`rgb(${30+v*170+hot*150|0},${24+v*150+hot*130|0},${48+v*138+hot*170|0})`;g.save();g.translate(cx,cy);g.rotate(rot);g.translate(x*R,y*R);g.rotate(a);g.scale(R*k,R*k);g.beginPath();c.poly.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();if(e<.01){g.strokeStyle=g.fillStyle;g.lineWidth=.006;g.stroke()}g.restore()}
   if(t>=0&&t<.75&&(!calm||t<.1)){const f=1-t/.75;for(let i=0;i<(t<.35?1:4);i++){const b=bolt(W*(.5+(i?(Math.random()-.5)*.5:.06)),-10,cx+(Math.random()-.5)*R*(i?1.4:.3),cy+(Math.random()-.5)*R*(i?1.2:.3),.34);line(b,13*f,'rgba(150,120,255,.35)');line(b,3.4*f+.6,'#fff')}if(t>.33&&t<.45){g.fillStyle=`rgba(235,228,255,${.75*(1-(t-.33)/.12)})`;g.fillRect(0,0,W,H)}}}
 function loop(now){if(!vis){run=false;return}draw(now);requestAnimationFrame(loop)}
 const rockIO=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run&&(!calm||t0>0)){run=true;requestAnimationFrame(loop)}});rockIO.observe(cv);
 const ro=new ResizeObserver(size);ro.observe(cv);
 $('#fire').addEventListener('click',()=>{t0=performance.now();if(!run){run=true;requestAnimationFrame(loop)}})}

/* ---------- astro-spider hotspots ---------- */
{const S=[[24,13,'Heavy cannon','One primary anti-armor and siege weapon.'],[68,17,'Rocket launchers','Six launchers, with multiple reloads stored internally.'],[53,12,'Anti-aircraft cannons','Four cannons for defense against aerial and low-orbit threats.'],[62,33,'Heavy machine guns','Three guns for sustained anti-infantry and light-vehicle suppression.'],[31,53,'Articulation joints','The primary structural vulnerability. In bastion configuration they fold behind the armor plating.'],[53,86,'Penetration claws','Eight legs anchor into almost any solid surface. Magnetized claws hold to the hulls of allied vessels.']];
 $('#spots').innerHTML=S.map((s,i)=>`<button style="left:${s[0]}%;top:${s[1]}%" data-i="${i}" aria-pressed="false" aria-label="${s[2]}"></button>`).join('');
 $('#spots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#spots button').forEach(x=>x.setAttribute('aria-pressed',x===b));const s=S[b.dataset.i];$('#spider .note').innerHTML=`<b>${s[2]}</b><p>${s[3]}</p>`})}

/* ---------- contact ---------- */
{const f=$('#form'),val=n=>f.elements[n].value.trim();
 const check=()=>{const E={name:val('name')?'':'Please enter your name.',mail:/^\S+@\S+\.\S+$/.test(val('mail'))?'':'Please enter a valid email address.',msg:val('msg')?'':'Please describe your request.'};
  for(const k in E){$('#e-'+k).textContent=E[k];f.elements[k].setAttribute('aria-invalid',!!E[k]);f.elements[k].setAttribute('aria-describedby','e-'+k)}return Object.keys(E).find(k=>E[k])};
 f.addEventListener('submit',e=>{e.preventDefault();const bad=check();if(bad){f.elements[bad].focus();return}
  const sub=`${val('div')}: request from ${val('name')}`,txt=`Name: ${val('name')}\n${val('org')?`Organization: ${val('org')}\n`:''}Email: ${val('mail')}\nSubject: ${val('div')}\n\n${val('msg')}`;
  $('#out').textContent=txt;$('#mailto').href=`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(txt)}`;$('#ready').hidden=false;$('#ready').focus()});
 $('#copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('#out').textContent);b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('#out'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Text selected'}setTimeout(()=>b.textContent='Copy text',2500)})}

/* ---------- entrance film ---------- */
{const stage=$('#entrance'),audio=$('#audio'),cap=$('#cap'),bar=$('#bar i');
 const LINES=[[0,3.35,'Some negotiations fail because of the wrong words.'],[3.7,5.1,'We found better ones.'],[5.45,6.5,'Three words.'],[6.65,8.2,'Spoken by a god.'],[8.45,10,'Recorded by us.'],[11.45,13.4,'And everything falls to the ground.'],[14.75,17,'And every bullet hangs in midair.'],[18.4,20.05,'And whatever was in one piece …'],[20.15,21.4,'no longer is.'],[21.7,24.95,'Speaking just one of these words used to cost you your life.'],[25.2,27.25,'Now, the mask does the talking.'],[27.4,29.7,'And you remain completely unaffected.'],[29.95,31.5,'The Infernal Mask.'],[31.65,33.6,'From TNS.'],[33.8,35.4,'When words are not enough …'],[35.65,37.3,'choose better words.'],[37.55,39.85,'Contains original recordings of an imprisoned deity.',1],[39.95,41.5,'Do not attempt to repeat them at home.',1],[41.6,45.5,'Additional recordings remain under investigation and are not covered by the current warranty.',1]];
 const CUES=[[9.98,'DOWN'],[13.36,'STOP'],[17.0,'TEAR']];
 let mask=null,on=false,cue=0,lit=false,last=-1;
 const light=v=>{if(lit===v)return;lit=v;stage.classList.toggle('lit',v);mask&&mask.reveal(v)};
 const tick=()=>{if(!on)return;const t=audio.currentTime;
   if(t>3.5)light(true);
   while(cue<3&&t>=CUES[cue][0]){if(t-CUES[cue][0]<1&&mask)mask.speak(CUES[cue][1]);cue++}
   const i=LINES.findIndex(l=>t>=l[0]&&t<l[1]);if(i!==last){last=i;cap.classList.toggle('on',i>=0);if(i>=0){cap.textContent=LINES[i][2];cap.classList.toggle('fine',!!LINES[i][3])}}
   bar.style.transform=`scaleX(${t/(audio.duration||45.6)})`;requestAnimationFrame(tick)};
 const begin=async quiet=>{audio.muted=quiet;audio.currentTime=0;cue=0;last=-1;await audio.play();on=true;light(false);stage.classList.add('playing');stage.classList.remove('done');$('#pause').textContent='Pause';mask&&mask.resize();requestAnimationFrame(tick)};
 const end=()=>{on=false;audio.pause();mask&&mask.hush();light(true);cap.classList.remove('on');stage.classList.remove('playing');stage.classList.add('done');$('#enter').textContent='Replay film';$('#mute').hidden=true;$('#meet').hidden=false;mask&&mask.resize()};
 const start=q=>begin(q).catch(end);
 $('#enter').addEventListener('click',()=>start(false));$('#mute').addEventListener('click',()=>start(true));$('#skip').addEventListener('click',end);audio.addEventListener('ended',end);
 $('#pause').addEventListener('click',e=>{if(audio.paused){audio.play();e.currentTarget.textContent='Pause'}else{audio.pause();e.currentTarget.textContent='Resume'}});
 let auto=false;const filmIO=new IntersectionObserver(e=>{if(!on)return;const v=e[0].intersectionRatio>.25;if(!v&&!audio.paused){auto=true;audio.pause()}else if(v&&auto){auto=false;audio.play()}},{threshold:[0,.25,.5]});filmIO.observe(stage);
 document.addEventListener('visibilitychange',()=>{if(on&&document.hidden&&!audio.paused){audio.pause();$('#pause').textContent='Resume'}});
 const words=$('#words');if(window.TNSMask&&window.THREE){
   words.innerHTML=Object.keys(RUNES).map(w=>`<button data-w="${w}" aria-pressed="false">${w}</button>`).join('');
   words.addEventListener('click',e=>{const b=e.target.closest('button');if(b)mask.speak(b.dataset.w)});
   // first paint first, then sculpt the model
   setTimeout(()=>TNSMask.mount({stage,before:cap,big:$('#big'),dark:true,shift:.17,homes:innerWidth>900?[[-3.6,2.0,-.9],[3.05,.35,-.3],[-2.15,1.55,.1],[2.45,-1.25,.8],[-4.6,1.35,-2.2],[3.9,2.1,-1.7]]:null,pads:(W,H)=>W<=820?(on?[60,130]:[lit?140:70,$('#title').offsetHeight+50]):[40,40],onWord:w=>$$('button',words).forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===w))}).then(m=>{mask=m;if(lit)m.reveal(true);window.__mask=m;
     if(!on&&!lit&&scrollY<80&&!location.hash)begin(false).catch(()=>{})}).catch(e=>console.error(e)),60)}
}
}
