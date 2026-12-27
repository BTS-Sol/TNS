/* Infernal Mask: advertising film, synchronized with the voice recording */
{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const stage=$('#entrance'),audio=$('#audio'),cap=$('#cap'),bar=$('#bar i');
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
 const end=()=>{on=false;audio.pause();mask&&mask.hush();light(true);cap.classList.remove('on');stage.classList.remove('playing');stage.classList.add('done');$('#enter').textContent='Replay film';$('#mute').hidden=true;mask&&mask.resize()};
 const start=q=>begin(q).catch(end);
 $('#enter').addEventListener('click',()=>start(false));$('#mute').addEventListener('click',()=>start(true));$('#skip').addEventListener('click',end);audio.addEventListener('ended',end);
 $('#pause').addEventListener('click',e=>{if(audio.paused){audio.play();e.currentTarget.textContent='Pause'}else{audio.pause();e.currentTarget.textContent='Resume'}});
 let auto=false;const filmIO=new IntersectionObserver(e=>{if(!on)return;const v=e[0].intersectionRatio>.25;if(!v&&!audio.paused){auto=true;audio.pause()}else if(v&&auto){auto=false;audio.play()}},{threshold:[0,.25,.5]});filmIO.observe(stage);
 document.addEventListener('visibilitychange',()=>{if(on&&document.hidden&&!audio.paused){audio.pause();$('#pause').textContent='Resume'}});
 const words=$('#words');if(window.TNSMask&&window.THREE){
   words.innerHTML=Object.keys(RUNES).map(w=>`<button data-w="${w}" aria-pressed="false">${w}</button>`).join('');
   words.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&mask)mask.speak(b.dataset.w)});
   const ab=$('#apart');let apart=false;const split=v=>{apart=v;mask&&mask.explode(v);ab.textContent=v?'Reassemble':'Take apart';ab.setAttribute('aria-pressed',v)};ab.addEventListener('click',()=>split(!apart));$('#enter').addEventListener('click',()=>split(false),true);$('#mute').addEventListener('click',()=>split(false),true);
   // first paint first, then sculpt the model
   setTimeout(()=>TNSMask.mount({stage,before:$('#tags'),big:$('#big'),tags:$('#tags'),dark:true,shift:.16,homes:innerWidth>900?[[-3.6,2.0,-.9],[3.05,.35,-.3],[-2.15,1.55,.1],[2.45,-1.25,.8],[-4.6,1.35,-2.2],[3.9,2.1,-1.7]]:null,pads:(W,H)=>W<=900?(on?[60,130]:[$('#title').offsetHeight+90,100]):[40,40],onWord:w=>$$('button',words).forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===w))}).then(m=>{mask=m;if(lit)m.reveal(true);window.__mask=m;
     if(!on&&!lit&&scrollY<80&&!location.hash)begin(false).catch(()=>{})}).catch(e=>console.error(e)),60)}
}
