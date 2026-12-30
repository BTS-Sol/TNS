/* TNS website behaviour */
{
const CONTACT_EMAIL = ''; // recipient for the contact form, e.g. 'contact@your-domain.com'

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const P=window.TNS_PRODUCTS,by=id=>P.find(p=>p.id===id),LIVE=['colossus-mk2','quadcore-cataclyser','dragon-skin-shield','heavy-plasma-greatsword','hellraiser','astro-spider-mk3','liquidifier','black-hole-gauntlet','black-ichor','philosophers-shard','multicutter-3000','infernal-mask'];
const DIV={
 aegis:{n:'AEGIS',full:'AEGIS Protection',img:'dragon-skin-shield',intro:'Personal protection, from tailored business suits to super-heavy combat armor.',plates:['dragon-skin-shield','taurus']},
 sentinel:{n:'SENTINEL',full:'SENTINEL Systems',img:'heavy-plasma-greatsword',intro:'Weapons systems for every distance, from close quarters to orbit.',plates:['hellraiser','heavy-plasma-greatsword']},
 spectre:{n:'SPECTRE',full:'SPECTRE Sensors',img:'spectre',intro:'Environmental intelligence and counterintelligence.',plates:[]},
 vanguard:{n:'VANGUARD',full:'VANGUARD Electronics',img:'lightning-in-a-bottle',intro:'Operational AI, wearable computing and power beyond conventional limits.',plates:['lightning-in-a-bottle','superconduction-battery']},
 atlas:{n:'ATLAS',full:'ATLAS Robotics',img:'colossus',intro:'Autonomous walkers, hover platforms and aeronautics.',plates:['colossus-mk2']}};
// without WebGL the armory is left out and its buttons lead to the specification
const GL=!!(window.THREE&&window.FX)&&(()=>{try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}})();
if(!GL){$('#armory').hidden=true;$$('a[href="#armory"]').forEach(a=>(a.closest('li')||a).remove());$$('[data-live]').forEach(b=>{b.dataset.open=b.dataset.live;b.removeAttribute('data-live')})}
const src=n=>`assets/img/${n}.jpg`,pics=(n,sizes)=>`src="${src(n)}" srcset="assets/img/m/${n}.jpg 1200w, ${src(n)} 2400w" sizes="${sizes}"`;
const live=p=>!GL?'':p.id==='lightning-in-a-bottle'?`<a class="btn" href="#entrance" data-shut>Discharge it yourself</a>`:LIVE.includes(p.id)?`<button class="btn" data-live="${p.id}">Try it in the armory</button>`:'';

/* ---------- render ---------- */
$('#doors').innerHTML=Object.entries(DIV).map(([k,d])=>`<a href="#${k}" data-div="${k}"><img src="${src(d.img)}" alt="" loading="lazy"><div><b>${d.n}</b><span>${esc(d.intro)}</span></div></a>`).join('');
const plate=p=>`<article class="plate"><figure class="door"><img ${pics(p.img,'(max-width: 900px) 100vw, 66vw')} alt="${esc(p.alt)}" loading="lazy"></figure><div class="txt"><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><div class="key">${p.feats.slice(0,2).map(f=>`<div><b>${esc(f[0])}</b>${esc(f[1])}</div>`).join('')}</div><div class="acts">${live(p)}<button class="link" data-open="${p.id}">Full specification</button></div></div></article>`;
const arrow=d=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d<0?'M12 3 5 10l7 7':'M8 3l7 7-7 7'}"/></svg>`;
const KEYS=Object.keys(DIV),onward=k=>{const n=KEYS[(KEYS.indexOf(k)+1)%KEYS.length];return`<a class="onward" href="#${n}" data-div="${n}"><span>Next division</span><b>${DIV[n].n}</b></a>`};
for(const [k,d] of Object.entries(DIV)){
  const all=P.filter(p=>p.div===k),open=all.filter(p=>!p.status&&!d.plates.includes(p.id)&&p.id!=='astro-spider-mk3'),locked=all.filter(p=>p.status),sec=$('#'+k);
  const rack=open.length?`<div class="rackhead"><h3>${k==='vanguard'?'Models and companions':'More from '+d.n}</h3><div><button data-roll="-1" aria-label="Previous products">${arrow(-1)}</button><button data-roll="1" aria-label="Next products">${arrow(1)}</button></div></div><div class="rack" tabindex="0" role="group" aria-label="${d.full} products">${open.map(p=>`<button data-open="${p.id}"><span class="pic"><img ${pics(p.img,'(max-width: 900px) 400px, 740px')} alt="${esc(p.alt)}" loading="lazy"></span><b>${esc(p.name)}</b>${esc(p.kind)}</button>`).join('')}</div>`:'';
  const lock=locked.length?`<div class="locked">${locked.map(p=>`<button data-open="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.kind)}</span><i>${esc(p.status)}</i></button>`).join('')}</div>`:'';
  if(k==='spectre'){sec.innerHTML=`<div id="lens"><img class="dim" src="${src(d.img)}" alt="" loading="lazy"><img class="see" src="${src(d.img)}" alt="Sensor test chamber lined with blue absorbers" loading="lazy"><header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header></div><div class="wrap">${lock}${onward(k)}</div>`;continue}
  let extra='';if(k==='atlas'){const p=by('astro-spider-mk3');extra=`<div id="spider"><figure><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"><span id="spots"></span></figure><div class="note" aria-live="polite"><b>${esc(p.name)}</b><p>${esc(p.line)}</p></div><div class="acts">${live(p)}<button class="link" data-open="${p.id}">Full specification</button></div></div>`}
  sec.innerHTML=`<div class="wrap"><header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header>${extra}${d.plates.map(id=>plate(by(id))).join('')}${rack}${lock}${onward(k)}</div>`}

/* one division at a time: the doors stay, the room behind them changes */
let room='';const enterRoom=k=>{if(!DIV[k]||k===room)return;room=k;for(const n of KEYS)$('#'+n).hidden=n!==k;$$('#doors a').forEach(a=>a.dataset.div===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));dispatchEvent(new Event('resize'))};
document.addEventListener('click',e=>{const a=e.target.closest('#doors a,.onward');if(!a)return;e.preventDefault();const k=a.dataset.div;enterRoom(k);history.replaceState(null,'','#'+k);$('#'+k).scrollIntoView({behavior:a.classList.contains('onward')||calm?'auto':'smooth'});const h=$('#'+k+' h2');h.tabIndex=-1;h.focus({preventScroll:true})});
const fromHash=()=>{const k=location.hash.slice(1);if(DIV[k]){enterRoom(k);$('#'+k).scrollIntoView()}};enterRoom('aegis');addEventListener('hashchange',fromHash);if(DIV[location.hash.slice(1)])setTimeout(fromHash);

/* ---------- navigation ---------- */
const nav=$('#nav'),menu=$('#menu'),snd=window.FX&&FX.snd,sb=$('#sound');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
$('#links').addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
if(snd){const show=()=>{sb.textContent=snd.on?'Sound on':'Sound off';sb.setAttribute('aria-pressed',snd.on)};show();sb.addEventListener('click',()=>{snd.on=!snd.on;show();if(snd.on)snd.clank(.3)})}else sb.hidden=true;

/* ---------- scroll choreography ---------- */
const CH=[['entrance','Operation Split 7'],['universe','The company'],['scarrow','Scarrow'],['aftermath','Aftermath'],['armory','The armory'],['screening','Hellraiser film'],['divisions','Five divisions'],['catalogue','Catalogue'],['contact','Contact']],rail=$('#rail');if(!GL)CH.splice(CH.findIndex(c=>c[0]==='armory'),1);rail.innerHTML=CH.map(([id,n])=>`<a href="#${id}"><span>${n}</span></a>`).join('');const marks=$$('a',rail);let mark=-1;
const doors=$$('.door'),reels=$$('.scenes').map(r=>({v:$$('.view img',r),s:$$('article',r),i:0}));let lastY=scrollY,queued=false;
function onScroll(){queued=false;const h=innerHeight,y=scrollY;
  nav.classList.toggle('solid',y>h*.8);nav.classList.toggle('away',y>lastY+2&&y>h&&!nav.classList.contains('open')?true:y<lastY-2||y<h?false:nav.classList.contains('away'));lastY=y;
  nav.style.setProperty('--p',(y/Math.max(1,document.documentElement.scrollHeight-h)).toFixed(4));let m=0;CH.forEach(([id],i)=>{const e=document.getElementById(id);if(!e.hidden&&e.getBoundingClientRect().top<=h*.5)m=i});if(m!==mark){mark=m;marks.forEach((a,i)=>i===m?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}rail.classList.toggle('on',y>h*.5);
  for(const r of reels){let i=0;r.s.forEach((s,j)=>{if(s.getBoundingClientRect().top<=h/2)i=j});if(i!==r.i){r.i=i;r.v.forEach((v,j)=>v.classList.toggle('on',i===j))}}
  if(!calm)for(const d of doors){const r=d.getBoundingClientRect();if(r.bottom>-200&&r.top<h+200){const v=clamp((h-r.top)/(h*.72),0,1);d.style.setProperty('--o',(1-(1-v)**3).toFixed(3))}}}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);onScroll();

/* ---------- product racks and dossiers ---------- */
let armory=null;const dlg=$('#dossier');
document.addEventListener('click',e=>{
  const r=e.target.closest('[data-roll]');if(r){const k=r.closest('.rackhead').nextElementSibling;k.scrollBy({left:r.dataset.roll*(k.firstElementChild.offsetWidth+20),behavior:calm?'auto':'smooth'})}
  const l=e.target.closest('[data-live]');if(l){if(dlg.open)dlg.close();$('#armory').scrollIntoView();pick(l.dataset.live);$('#i-act').focus({preventScroll:true})}
  const o=e.target.closest('[data-open]');if(o)openProduct(o.dataset.open)});
function openProduct(id){const p=by(id);dlg.dataset.div=p.div;
  dlg.innerHTML=`<div class="shut"><button data-shut>Close</button></div>${p.img?`<img class="hero" ${pics(p.img,'100vw')} alt="${esc(p.alt)}">`:''}<div class="in ${p.img?'':'bare'}"><div><h2 id="d-name">${esc(p.name)}</h2><p>${esc(p.kind)}</p></div>${p.line?`<p class="say">${esc(p.line)}</p>`:''}<div class="cols"><div>${p.body.map(b=>`<p>${esc(b)}</p>`).join('')}<p><strong>Classification</strong><br>${esc(p.cls)}</p></div>${p.feats.length?`<div><dl>${p.feats.map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`:''}</div>${p.notice?`<div class="notice"><strong>Operational notice</strong><p>${esc(p.notice)}</p></div>`:''}<div class="acts">${live(p)}<button class="btn line" data-ask="${p.id}">Request information</button>${p.href?`<a class="link" href="${p.href}">Watch the film</a>`:''}</div></div>`;
  dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
dlg.addEventListener('close',()=>document.documentElement.style.overflow='');
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-shut]'))dlg.close();
  const a=e.target.closest('[data-ask]');if(a){const p=by(a.dataset.ask);dlg.close();$('#c-div').value=DIV[p.div].full;if(!$('#c-msg').value)$('#c-msg').value=`I would like to receive information about ${p.name}.`;$('#contact').scrollIntoView();$('#c-name').focus({preventScroll:true})}});

/* ---------- entrance: Operation Split 7 ---------- */
const film={on:false};
const soon=(el,fn,m='900px')=>{const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();fn()}},{rootMargin:m});io.observe(el)};
{const st=$('#entrance'),b=$('#charge'),bt=$('span',b),v=$('#volts'),br=$('#brief');let X=null,lk=-1,keyed=-9999;
 const ui={volts(k){k=Math.round(k*200)/200;if(k===lk)return;lk=k;v.textContent=Math.round(k*1e8).toLocaleString('en-US')+' V';v.style.setProperty('--k',k);b.style.setProperty('--k',k)},
  fired(toLogo){b.disabled=true;st.classList.toggle('split',toLogo);br.textContent=toLogo?'A single discharge. 300 manageable chunks.':'Reassembling the target.'},
  settled(logo){b.disabled=false;bt.textContent='Hold to discharge'+(logo?' again':'');br.textContent=logo?'Advanced tactical equipment, weapons systems, aerospace technologies and specialized industrial machinery. In 300 pieces.':'Lightning was never meant to be contained. We simply disagreed.'}};
 const on=e=>{if(!X||film.on)return;if(e.type==='pointerdown'){if(e.button)return;if(e.currentTarget===b)b.setPointerCapture(e.pointerId)}X.press(true)},off=()=>X&&X.press(false);
 b.addEventListener('pointerdown',on);b.addEventListener('contextmenu',e=>e.preventDefault());for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,off);
 b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&X){e.preventDefault();if(!e.repeat)X.press(true)}});b.addEventListener('keyup',e=>{keyed=performance.now();if(e.key===' '||e.key==='Enter')off()});b.addEventListener('blur',off);
 b.addEventListener('click',e=>{if(e.detail===0&&X&&performance.now()-keyed>600)X.fire()}); // assistive technology clicks without holding
 const still=()=>{$('.trigger').hidden=true;st.style.background='#050404 url(assets/img/split-7.jpg) 50% 20%/contain no-repeat';st.classList.add('split');br.textContent='Advanced tactical equipment, weapons systems, aerospace technologies and specialized industrial machinery.'};
 const go=()=>{try{X=TNSSplit(st,ui);X.S.cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')on(e)});window.__split=X}catch(e){console.error(e);still();X=null}film.ready(X)};
 if(window.THREE&&window.FX)setTimeout(go,40);else{still();setTimeout(()=>film.ready(null))}}

/* ---------- armory ---------- */
const shelf=$('#shelf');let wanted='colossus-mk2';
shelf.innerHTML=LIVE.map(id=>`<button data-item="${id}" aria-pressed="false">${esc(by(id).name)}</button>`).join('');
function pick(id){wanted=id;if(armory)armory.show(id)}
const turn=d=>pick(LIVE[(LIVE.indexOf(wanted)+d+LIVE.length)%LIVE.length]);$$('[data-turn]').forEach(b=>{b.innerHTML=arrow(+b.dataset.turn);b.addEventListener('click',()=>turn(+b.dataset.turn))});$('#i-next').addEventListener('click',()=>turn(1));
{const sec=$('#armory'),meter=$('#i-meter');let ahead=0;
 addEventListener('keydown',e=>{if((e.key!=='ArrowLeft'&&e.key!=='ArrowRight')||film.on||dlg.open||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||document.activeElement.closest('.rack'))return;const r=sec.getBoundingClientRect();if(sec.hidden||r.top>innerHeight*.4||r.bottom<innerHeight*.6)return;e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)});
 const ui={say:t=>$('#i-say').textContent=t,meter:k=>{meter.hidden=k<0;meter.style.setProperty('--k',k)},save:v=>$('#i-save').hidden=!v,verb:t=>$('#i-act span').textContent=t,load:v=>sec.classList.toggle('loading',v),
  item(id,I){const p=by(id);sec.dataset.div=p.div;$('#i-kind').textContent=p.kind;$('#i-name').textContent=p.name;$('#i-act span').textContent=I.verb;$('#i-say').textContent=p.line;$('#i-film').hidden=!I.film;if(I.film)$('#i-film').href=I.film;$('#i-spec').dataset.open=id;$('#i-save').hidden=true;meter.hidden=true;const n=LIVE.indexOf(id);$('#i-count').textContent=`${n+1} of ${LIVE.length}`;$('#i-next').textContent=`Next: ${by(LIVE[(n+1)%LIVE.length]).name}`;clearTimeout(ahead);ahead=setTimeout(()=>{if(armory&&armory.S.on&&!film.on)armory.pre(LIVE[(n+1)%LIVE.length])},3200);
   $$('button',shelf).forEach(b=>{const on=b.dataset.item===id;b.setAttribute('aria-pressed',on);if(on){const l=b.offsetLeft-20;if(l<shelf.scrollLeft||b.offsetLeft+b.offsetWidth>shelf.scrollLeft+shelf.clientWidth)shelf.scrollTo({left:l,behavior:calm?'auto':'smooth'})}})}};
 shelf.addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(b)pick(b.dataset.item)});
 $('#i-act').addEventListener('click',()=>armory&&armory.act());$('#i-save').addEventListener('click',()=>armory&&armory.save());
 film.armory=()=>{if(!armory)try{armory=window.__armory=TNSArsenal(sec,ui);if(!film.on)armory.show(wanted)}catch(e){console.error(e);sec.hidden=true}return armory};film.back=()=>armory&&armory.show(wanted);
 if(GL)soon(sec,film.armory);else sec.hidden=true}

/* ---------- invasion of Scarrow ---------- */
{const sec=$('#scarrow'),bf=$('#sc-film'),bp=$('#sc-pause'),hud=$('#hud'),cross=$('#cross'),go=$('#sc-go'),t=$('#sc-t');let G=null,best=0,lt=-1,lh=-1;try{best=+localStorage.getItem('tns-scarrow')||0}catch{}
 const ui={score:s=>$('#h-score').textContent=s.toLocaleString('en-US'),land:n=>$('#h-land').textContent=n+' of 3',cata:v=>$('#h-cata').disabled=!v,
  time:s=>{s=Math.ceil(s);if(s!==lt)$('#h-time').textContent=lt=s},heat:(k,o)=>{k=Math.round(k*100)/100;if(k!==lh||o){lh=k;$('#h-heat i').style.transform=`scaleX(${k})`}$('#h-heat').classList.toggle('over',o)},
  state:s=>{const p=s==='play';sec.classList.toggle('playing',p);if(G){G.S.hold=!p;G.S.kick()}reel();hud.hidden=cross.hidden=!p;if(p)sec.scrollIntoView({behavior:'auto'})},
  aim:(a,p)=>{if(p)cross.style.transform=`translate(${(a.x+1)/2*sec.clientWidth}px,${(1-a.y)/2*sec.clientHeight}px)`},
  end:(win,s,k)=>{if(win===null){t.textContent='The Gorgonites did not wait for diplomatic procedures to conclude. They will not wait for you either.'}else{const rec=s>best;if(rec){best=s;try{localStorage.setItem('tns-scarrow',s)}catch{}}
    t.innerHTML=`<span class="score">${win?'The invasion was successfully repelled.':'The Gorgonites have made landfall.'}<br>${s.toLocaleString('en-US')} points, ${k} ships.${rec?' New best.':` Best: ${best.toLocaleString('en-US')}.`}</span><br>${win?'The surviving Gorgonites are now company property.':'Battle droids and ground personnel have been deployed to the surface.'}`}
    $('span',go).textContent='Intercept again';go.focus({preventScroll:true})}};
 // the battle film behind the text; the game takes over the picture while it is being played
 let near=false,still=calm||!!(navigator.connection&&navigator.connection.saveData);const reel=()=>{const p=near&&!still&&!document.hidden&&!sec.classList.contains('playing');if(p)bf.play().catch(()=>{});else bf.pause();bp.textContent=still?'Play background film':'Pause background film'};
 new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;reel()},{rootMargin:'200px'}).observe(sec);document.addEventListener('visibilitychange',reel);bp.addEventListener('click',()=>{still=!still;reel()});reel();
 go.addEventListener('click',()=>G&&G.start());$('#h-quit').addEventListener('click',()=>G&&G.stop(null));$('#h-cata').addEventListener('click',()=>G&&G.cataclyse());
 new IntersectionObserver(e=>{if(!e[0].isIntersecting&&G&&G.mode==='play')G.stop(null)},{threshold:.3}).observe(sec);
 film.invasion=()=>{if(!G)try{G=window.__invasion=TNSInvasion(sec,ui);G.S.hold=true}catch(e){console.error(e);go.hidden=true;$('.how').hidden=true}return G};
 if(window.THREE&&window.FX)soon(sec,film.invasion);else{go.hidden=true;$('.how').hidden=true}}

/* ---------- screening room ---------- */
{const v=$('#hr-film'),s=$('#screening'),hush=k=>snd&&snd.vol(k);v.controls=false;const play=()=>{v.controls=true;v.play().catch(()=>{})};
 $('#hr-play').addEventListener('click',()=>{play();v.focus({preventScroll:true});s.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
 v.addEventListener('click',()=>{if(!v.controls)play()});v.addEventListener('play',()=>{s.classList.add('on');hush(0)});v.addEventListener('pause',()=>hush(1));v.addEventListener('ended',()=>{s.classList.remove('on');v.controls=false;v.load()});
 new IntersectionObserver(e=>{if(!e[0].isIntersecting&&!document.fullscreenElement)v.pause()}).observe(v)}
/* ---------- film: synchronized with the voice recording ---------- */
{const st=$('#entrance'),reel=$('#reel'),cap=$('#cap'),bar=$('#bar i'),audio=$('#audio'),gate=$('#gate'),trig=$('.trigger'),again=$('#replay'),pb=$('#pause');
 // start, end, caption, fine print
 const LINES=[[0,1.8,'We used to build ships.'],[2.1,3.3,'Then someone asked …'],[3.32,4.8,'what else we could build.'],[5.1,7.1,'The transition was neither immediate …'],[7.13,9.1,'nor entirely voluntary.'],[9.45,11.1,'When a fleet came for Scarrow,'],[11.15,12.9,'we requested authorization.'],[13.05,14.8,'The fleet did not wait.'],[15.05,17.3,'The survivors are now company property.'],[17.7,19.35,'We bred dragons.'],[19.4,20.55,'For their fire.'],[20.68,23.7,'We put one hundred million volts … in a bottle.'],[23.92,25.1,'We opened a door …'],[25.13,27,'and refined what came through.'],[27.3,29.9,'We strongly advise against looking back.'],[30.25,32.5,'Armor that carries the weight of an army.'],[32.58,34.95,'A shield that puts enemy fire to work.'],[35.1,36.25,'And a fortress …'],[36.28,37.5,'that walks.'],[37.8,41.2,'Technological superiority is not the end of conflict,'],[41.28,43.4,'but the beginning of its resolution.'],[43.7,45.3,'TNS.'],[45.42,46.25,'Tactical'],[46.3,47.4,'Negotiation'],[47.46,48.6,'Solutions.'],[48.8,50.2,'Let’s negotiate.'],[50.38,52.55,'Your trust is our most valuable asset.',1],[52.65,55.1,'Your curiosity, considerably less so.',1],[55.2,57,'If you need to know, you’ll know.',1]];
 // start, picture or live 3D scene
 const SHOTS=[[0,'shipyard'],[2,'facility'],[5,'transition'],[9.25,'#fleet'],[14.95,'scarrow'],[17.55,'dragon'],[19.3,'dragons-breath'],[20.55,'#rock'],[23.75,'cuth-than'],[25.05,'#black-ichor','cuth-than'],[30.1,'taurus'],[32.5,'#dragon-skin-shield','dragon-skin-shield'],[35,'#colossus-mk2','colossus'],[37.65,'kessler'],[43.5,'#rock']];
 let X=null,quiet=false,cue=0,shot=-1,line=-1,lent=[];
 const pic=n=>{let i=$(`img[data-n="${n}"]`,reel);if(!i){i=new Image();i.alt='';i.dataset.n=n;i.src=src(n);reel.append(i)}return i};
 const borrow=S=>{if(S&&!lent.includes(S)){lent.push(S);S.home=S.cv.parentNode;reel.append(S.cv)}return S};
 const warm=id=>()=>{const a=film.armory();if(a){borrow(a.S);a.S.on=false;a.show(id)}};
 const volley=()=>armory&&armory.act();
 const CUES=[[.4,()=>{const g=film.invasion();if(g){borrow(g.S);g.S.on=false}}],[2.5,warm('dragon-skin-shield')],[5.6,warm('colossus-mk2')],[7.6,warm('black-ichor')],
  [9.3,()=>{const g=film.invasion();if(g)for(let i=0;i<4;i++)g._.spawn(i===1)}],[10.6,()=>{const g=film.invasion();if(g)for(let i=0;i<3;i++)g._.spawn(i===0)}],
  ...[14.0,14.25,14.45,14.6].map(t=>[t,()=>{const g=film.invasion(),s=g&&g._.ships().slice().sort((a,b)=>b.u-a.u)[0];if(s)g._.kill(s)}]),
  [20.85,()=>X&&X.press(true)],[22.5,()=>X&&X.press(false)],[26.6,volley],[32.6,()=>{const m=armory&&armory.made['dragon-skin-shield'];if(m&&armory.cur==='dragon-skin-shield')m.dragon(armory.S.t)}],[36,volley],[49.7,()=>{if(!X)return;FX.snd.vol(quiet?0:1);X.fire()}]];
 const lit=S=>{for(const s of [X&&X.S,...lent])if(s){s.on=s===S;s.kick();s.cv.classList.toggle('on',s===S)}};
 const enter=i=>{const [,a,still]=SHOTS[i];let S=null,el=null;
   if(a==='#rock'){S=X&&X.S;if(!S)el=pic('split-7')}
   else if(a==='#fleet'){const g=film.invasion();if(g)S=borrow(g.S);else el=pic('scarrow')}
   else if(a[0]==='#'){const A=film.armory();if(A&&A.made[a.slice(1)]){S=borrow(A.S);A.show(a.slice(1))}else el=pic(still)}
   else el=pic(a);
   reel.classList.toggle('on',!(S&&X&&S===X.S));lit(S);$$('img',reel).forEach(x=>x.classList.toggle('on',x===el));
   for(const n of SHOTS.slice(i+1,i+3))if(n[1][0]!=='#')pic(n[1])};
 const tick=()=>{if(!film.on)return;const t=audio.currentTime;
   while(cue<CUES.length&&t>=CUES[cue][0]){if(t-CUES[cue][0]<1.6||cue<4)CUES[cue][1]();cue++}
   let s=0;SHOTS.forEach((x,i)=>{if(t>=x[0])s=i});if(s!==shot){shot=s;enter(s)}
   const i=LINES.findIndex(l=>t>=l[0]&&t<l[1]);if(i!==line){line=i;cap.classList.toggle('on',i>=0);if(i>=0){cap.textContent=LINES[i][2];cap.classList.toggle('fine',!!LINES[i][3])}}
   bar.style.transform=`scaleX(${t/(audio.duration||57)})`;requestAnimationFrame(tick)};
 const seen=()=>{try{sessionStorage.setItem('tns-film','1')}catch{}};
 const ready=()=>{st.classList.remove('wait');gate.hidden=true;again.hidden=false;if(X)trig.hidden=false};
 const mix=()=>{audio.muted=quiet;snd&&snd.vol(quiet?0:.4)};
 const begin=async q=>{quiet=q;audio.muted=q;audio.currentTime=0;await audio.play();film.on=true;cue=0;shot=line=-1;mix();snd&&!q&&snd.wake();if(X){X.rock();st.classList.remove('split')}ready();seen();pb.textContent='Pause';st.classList.add('playing');requestAnimationFrame(tick)};
 const end=()=>{if(!film.on)return;film.on=false;audio.pause();X&&X.press(false);snd&&(snd.drone(0),snd.vol(1));cap.classList.remove('on');st.classList.remove('playing');reel.classList.remove('on');
   for(const S of lent){S.cv.classList.remove('on');S.home.prepend(S.cv)}
   const L=lent;lent=[];for(const S of [X&&X.S,...L])if(S){const r=S.cv.getBoundingClientRect();S.on=r.bottom>-60&&r.top<innerHeight+60;S.kick()}
   film.back();again.textContent='Replay the film';if(document.activeElement===document.body&&X)$('#charge').focus({preventScroll:true})};
 const start=q=>begin(q).catch(()=>{ready()});
 $('#enter').addEventListener('click',()=>start(false));$('#mute').addEventListener('click',()=>start(true));$('#nofilm').addEventListener('click',()=>{seen();ready()});
 again.addEventListener('click',()=>start(!!snd&&!snd.on));$('#skip').addEventListener('click',end);audio.addEventListener('ended',end);
 pb.addEventListener('click',()=>{if(audio.paused){audio.play();pb.textContent='Pause'}else{audio.pause();X&&X.press(false);pb.textContent='Resume'}});
 sb.addEventListener('click',()=>{if(film.on){quiet=!snd.on;mix()}});
 document.addEventListener('visibilitychange',()=>{if(film.on&&document.hidden&&!audio.paused){audio.pause();pb.textContent='Resume'}});
 addEventListener('keydown',e=>{if(film.on&&e.key==='Escape')end()});
 new IntersectionObserver(e=>{if(film.on&&e[e.length-1].intersectionRatio<.4)end()},{threshold:[0,.2,.4,.6]}).observe(st);
 st.classList.add('wait');
 film.ready=x=>{X=x;let old=false;try{old=!!sessionStorage.getItem('tns-film')}catch{}
   if(calm||old||location.hash||scrollY>80||document.hidden)return ready();
   begin(!!snd&&!snd.on).catch(()=>{st.classList.remove('wait');trig.hidden=true;gate.hidden=false})}}

/* ---------- spectre lens ---------- */
const lens=$('#lens');let lensHeld=0,lensVis=false;
lens.addEventListener('pointermove',e=>{const r=lens.getBoundingClientRect();lensHeld=performance.now();lens.style.setProperty('--mx',(e.clientX-r.left)+'px');lens.style.setProperty('--my',(e.clientY-r.top)+'px')});
const lensIO=new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!lensVis&&!calm){lensVis=true;requestAnimationFrame(drift)}lensVis=v});lensIO.observe(lens);
function drift(t){if(!lensVis)return;if(t-lensHeld>2500){lens.style.setProperty('--mx',50+30*Math.sin(t/2900)+'%');lens.style.setProperty('--my',44+20*Math.sin(t/2100)+'%')}requestAnimationFrame(drift)}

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

}
