/* TNS website behaviour */
{
const CONTACT_EMAIL = ''; // recipient for the contact form, e.g. 'contact@your-domain.com'

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const P=window.TNS_PRODUCTS,by=id=>P.find(p=>p.id===id),LIVE=['colossus-mk2','quadcore-cataclyser','dragon-skin-shield','liquidifier','black-ichor','philosophers-shard','infernal-mask'];
const DIV={
 aegis:{n:'AEGIS',full:'AEGIS Protection',img:'dragon-skin-shield',intro:'Personal protection, from tailored business suits to super-heavy combat armor.',plates:['taurus','dragon-skin-shield','gryphus','campus']},
 sentinel:{n:'SENTINEL',full:'SENTINEL Systems',img:'gaussian-rifle',intro:'Weapons systems for every distance, from close quarters to orbit.',plates:['dragons-breath','gaussian-rifle','black-ichor']},
 spectre:{n:'SPECTRE',full:'SPECTRE Sensors',img:'spectre',intro:'Environmental intelligence and counterintelligence.',plates:[]},
 vanguard:{n:'VANGUARD',full:'VANGUARD Electronics',img:'lightning-in-a-bottle',intro:'Operational AI, wearable computing and power beyond conventional limits.',plates:['lightning-in-a-bottle','superconduction-battery','scc']},
 atlas:{n:'ATLAS',full:'ATLAS Robotics',img:'colossus',intro:'Autonomous walkers, hover platforms and aeronautics.',plates:['colossus-mk2','astro-cargo']}};
const src=n=>`assets/img/${n}.jpg`;
const live=p=>p.id==='lightning-in-a-bottle'?`<a class="btn" href="#entrance" data-shut>Discharge it yourself</a>`:LIVE.includes(p.id)?`<button class="btn" data-live="${p.id}">Try it in the armory</button>`:'';

/* ---------- render ---------- */
$('#doors').innerHTML=Object.entries(DIV).map(([k,d])=>`<a href="#${k}" data-div="${k}"><img src="${src(d.img)}" alt="" loading="lazy"><div><b>${d.n}</b><span>${esc(d.intro)}</span></div></a>`).join('');
const plate=p=>`<article class="plate"><figure class="door"><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"></figure><div class="txt"><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><div class="key">${p.feats.slice(0,2).map(f=>`<div><b>${esc(f[0])}</b>${esc(f[1])}</div>`).join('')}</div><div class="acts">${live(p)}<button class="link" data-open="${p.id}">Full specification</button></div></div></article>`;
const arrow=d=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d<0?'M12 3 5 10l7 7':'M8 3l7 7-7 7'}"/></svg>`;
for(const [k,d] of Object.entries(DIV)){
  const all=P.filter(p=>p.div===k),open=all.filter(p=>!p.status&&!d.plates.includes(p.id)&&p.id!=='astro-spider-mk3'),locked=all.filter(p=>p.status),sec=$('#'+k);
  const rack=open.length?`<div class="rackhead"><h3>${k==='vanguard'?'Models and companions':'More from '+d.n}</h3><div><button data-roll="-1" aria-label="Previous products">${arrow(-1)}</button><button data-roll="1" aria-label="Next products">${arrow(1)}</button></div></div><div class="rack" tabindex="0" role="group" aria-label="${d.full} products">${open.map(p=>`<button data-open="${p.id}"><span class="pic"><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"></span><b>${esc(p.name)}</b>${esc(p.kind)}</button>`).join('')}</div>`:'';
  const lock=locked.length?`<div class="locked">${locked.map(p=>`<button data-open="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.kind)}</span><i>${esc(p.status)}</i></button>`).join('')}</div>`:'';
  if(k==='spectre'){sec.innerHTML=`<div id="lens"><img class="dim" src="${src(d.img)}" alt="" loading="lazy"><img class="see" src="${src(d.img)}" alt="Sensor test chamber lined with blue absorbers" loading="lazy"><header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header></div><div class="wrap">${lock}</div>`;continue}
  let extra='';if(k==='atlas'){const p=by('astro-spider-mk3');extra=`<div id="spider"><figure><img src="${src(p.img)}" alt="${esc(p.alt)}" loading="lazy"><span id="spots"></span></figure><div class="note" aria-live="polite"><b>${esc(p.name)}</b><p>${esc(p.line)}</p></div><button class="link" data-open="${p.id}">Full specification</button></div>`}
  sec.innerHTML=`<div class="wrap"><header><h2>${d.n}</h2><p>${esc(d.intro)}</p></header>${extra}${d.plates.map(id=>plate(by(id))).join('')}${rack}${lock}</div>`}

/* ---------- navigation ---------- */
const nav=$('#nav'),menu=$('#menu'),snd=window.FX&&FX.snd,sb=$('#sound');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
$('#links').addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
if(snd){const show=()=>{sb.textContent=snd.on?'Sound on':'Sound off';sb.setAttribute('aria-pressed',snd.on)};show();sb.addEventListener('click',()=>{snd.on=!snd.on;show();if(snd.on)snd.clank(.3)})}else sb.hidden=true;

/* ---------- scroll choreography ---------- */
const doors=$$('.door'),reels=$$('.scenes').map(r=>({v:$$('.view img',r),s:$$('article',r),i:0}));let lastY=scrollY,queued=false;
function onScroll(){queued=false;const h=innerHeight,y=scrollY;
  nav.classList.toggle('solid',y>h*.8);nav.classList.toggle('away',y>lastY+2&&y>h&&!nav.classList.contains('open')?true:y<lastY-2||y<h?false:nav.classList.contains('away'));lastY=y;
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
  dlg.innerHTML=`<div class="shut"><button data-shut>Close</button></div>${p.img?`<img class="hero" src="${src(p.img)}" alt="${esc(p.alt)}">`:''}<div class="in ${p.img?'':'bare'}"><div><h2 id="d-name">${esc(p.name)}</h2><p>${esc(p.kind)}</p></div>${p.line?`<p class="say">${esc(p.line)}</p>`:''}<div class="cols"><div>${p.body.map(b=>`<p>${esc(b)}</p>`).join('')}<p><strong>Classification</strong><br>${esc(p.cls)}</p></div>${p.feats.length?`<div><dl>${p.feats.map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`:''}</div>${p.notice?`<div class="notice"><strong>Operational notice</strong><p>${esc(p.notice)}</p></div>`:''}<div class="acts">${live(p)}<button class="btn line" data-ask="${p.id}">Request information</button>${p.href?`<a class="link" href="${p.href}">Watch the film</a>`:''}</div></div>`;
  dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
dlg.addEventListener('close',()=>document.documentElement.style.overflow='');
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-shut]'))dlg.close();
  const a=e.target.closest('[data-ask]');if(a){const p=by(a.dataset.ask);dlg.close();$('#c-div').value=DIV[p.div].full;if(!$('#c-msg').value)$('#c-msg').value=`I would like to receive information about ${p.name}.`;$('#contact').scrollIntoView();$('#c-name').focus({preventScroll:true})}});

/* ---------- entrance: Operation Split 7 ---------- */
const soon=(el,fn,m='900px')=>{const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();fn()}},{rootMargin:m});io.observe(el)};
{const st=$('#entrance'),b=$('#charge'),bt=$('span',b),v=$('#volts'),br=$('#brief');let X=null,lk=-1,keyed=-9999;
 const ui={volts(k){k=Math.round(k*200)/200;if(k===lk)return;lk=k;v.textContent=Math.round(k*1e8).toLocaleString('en-US')+' V';v.style.setProperty('--k',k);b.style.setProperty('--k',k)},
  fired(toLogo){b.disabled=true;st.classList.toggle('split',toLogo);br.textContent=toLogo?'A single discharge. 300 manageable chunks.':'Reassembling the target.'},
  settled(logo){b.disabled=false;bt.textContent='Hold to discharge'+(logo?' again':'');br.textContent=logo?'Advanced tactical equipment, weapons systems, aerospace technologies and specialized industrial machinery. In 300 pieces.':'Lightning was never meant to be contained. We simply disagreed.'}};
 const on=e=>{if(!X)return;if(e.type==='pointerdown'){if(e.button)return;if(e.currentTarget===b)b.setPointerCapture(e.pointerId)}X.press(true)},off=()=>X&&X.press(false);
 b.addEventListener('pointerdown',on);b.addEventListener('contextmenu',e=>e.preventDefault());for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,off);
 b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&X){e.preventDefault();if(!e.repeat)X.press(true)}});b.addEventListener('keyup',e=>{keyed=performance.now();if(e.key===' '||e.key==='Enter')off()});b.addEventListener('blur',off);
 b.addEventListener('click',e=>{if(e.detail===0&&X&&performance.now()-keyed>600)X.fire()}); // assistive technology clicks without holding
 const still=()=>{$('.trigger').hidden=true;st.style.background='#050404 url(assets/img/split-7.jpg) 50% 20%/contain no-repeat';st.classList.add('split');br.textContent='Advanced tactical equipment, weapons systems, aerospace technologies and specialized industrial machinery.'};
 const go=()=>{try{X=TNSSplit(st,ui);X.S.cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')on(e)});window.__split=X}catch(e){console.error(e);still()}};
 if(window.THREE&&window.FX)setTimeout(go,40);else still()}

/* ---------- armory ---------- */
const shelf=$('#shelf');let wanted='colossus-mk2';
shelf.innerHTML=LIVE.map(id=>`<button data-item="${id}" aria-pressed="false">${esc(by(id).name)}</button>`).join('');
function pick(id){wanted=id;if(armory)armory.show(id)}
{const sec=$('#armory'),meter=$('#i-meter');
 const ui={say:t=>$('#i-say').textContent=t,meter:k=>{meter.hidden=k<0;meter.style.setProperty('--k',k)},save:v=>$('#i-save').hidden=!v,verb:t=>$('#i-act span').textContent=t,load:v=>sec.classList.toggle('loading',v),
  item(id,I){const p=by(id);sec.dataset.div=p.div;$('#i-kind').textContent=p.kind;$('#i-name').textContent=p.name;$('#i-act span').textContent=I.verb;$('#i-say').textContent=p.line;$('#i-film').hidden=!I.film;$('#i-spec').dataset.open=id;$('#i-save').hidden=true;meter.hidden=true;
   $$('button',shelf).forEach(b=>{const on=b.dataset.item===id;b.setAttribute('aria-pressed',on);if(on){const l=b.offsetLeft-20;if(l<shelf.scrollLeft||b.offsetLeft+b.offsetWidth>shelf.scrollLeft+shelf.clientWidth)shelf.scrollTo({left:l,behavior:calm?'auto':'smooth'})}})}};
 shelf.addEventListener('click',e=>{const b=e.target.closest('[data-item]');if(b)pick(b.dataset.item)});
 $('#i-act').addEventListener('click',()=>armory&&armory.act());$('#i-save').addEventListener('click',()=>armory&&armory.save());
 if(window.THREE&&window.FX)soon(sec,()=>{try{armory=window.__armory=TNSArsenal(sec,ui);armory.show(wanted)}catch(e){console.error(e);sec.hidden=true}});else sec.hidden=true}

/* ---------- invasion of Scarrow ---------- */
{const sec=$('#scarrow'),hud=$('#hud'),cross=$('#cross'),go=$('#sc-go'),t=$('#sc-t');let G=null,best=0,lt=-1,lh=-1;try{best=+localStorage.getItem('tns-scarrow')||0}catch{}
 const ui={score:s=>$('#h-score').textContent=s.toLocaleString('en-US'),land:n=>$('#h-land').textContent=n+' of 3',cata:v=>$('#h-cata').disabled=!v,
  time:s=>{s=Math.ceil(s);if(s!==lt)$('#h-time').textContent=lt=s},heat:(k,o)=>{k=Math.round(k*100)/100;if(k!==lh||o){lh=k;$('#h-heat i').style.transform=`scaleX(${k})`}$('#h-heat').classList.toggle('over',o)},
  state:s=>{const p=s==='play';sec.classList.toggle('playing',p);hud.hidden=cross.hidden=!p;if(p)sec.scrollIntoView({behavior:'auto'})},
  aim:(a,p)=>{if(p)cross.style.transform=`translate(${(a.x+1)/2*sec.clientWidth}px,${(1-a.y)/2*sec.clientHeight}px)`},
  end:(win,s,k)=>{if(win===null){t.textContent='The Gorgonites did not wait for diplomatic procedures to conclude. They will not wait for you either.'}else{const rec=s>best;if(rec){best=s;try{localStorage.setItem('tns-scarrow',s)}catch{}}
    t.innerHTML=`<span class="score">${win?'The invasion was successfully repelled.':'The Gorgonites have made landfall.'}<br>${s.toLocaleString('en-US')} points, ${k} ships.${rec?' New best.':` Best: ${best.toLocaleString('en-US')}.`}</span><br>${win?'The surviving Gorgonites are now company property.':'Battle droids and ground personnel have been deployed to the surface.'}`}
    $('span',go).textContent='Intercept again';go.focus({preventScroll:true})}};
 go.addEventListener('click',()=>G&&G.start());$('#h-quit').addEventListener('click',()=>G&&G.stop(null));$('#h-cata').addEventListener('click',()=>G&&G.cataclyse());
 new IntersectionObserver(e=>{if(!e[0].isIntersecting&&G&&G.mode==='play')G.stop(null)},{threshold:.3}).observe(sec);
 if(window.THREE&&window.FX)soon(sec,()=>{try{G=window.__invasion=TNSInvasion(sec,ui)}catch(e){console.error(e);go.hidden=true;$('.how').hidden=true}});else{go.hidden=true;$('.how').hidden=true}}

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
