const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero=$('#hero'),stage=$('#stage'),dark=$('#dark'),typed=$('#typed'),caret=$('#caret'),flick=$('#flick');
function fitHero(){const w=innerWidth,h=innerHeight;hero.style.width=Math.min(w*0.92/0.552,h*0.72/0.4513)+'px'}
fitHero();addEventListener('resize',fitHero);
const pupils=[...document.querySelectorAll('.pupil')];
addEventListener('pointermove',e=>{for(const p of pupils){const r=p.ownerSVGElement.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const a=Math.atan2(dy,dx),d=Math.min(1,Math.hypot(dx,dy)/160);p.setAttribute('cx',(Math.cos(a)*9*d).toFixed(2));p.setAttribute('cy',(Math.sin(a)*4.2*d).toFixed(2))}});

/* ---------- sound ---------- */
let AC=null;const buf={};
const b64ab=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
async function initAudio(c){try{AC=c||new (window.AudioContext||window.webkitAudioContext)();await AC.resume();
  await Promise.all(Object.entries(window.SND||{}).map(async([k,v])=>{try{buf[k]=await AC.decodeAudioData(b64ab(v))}catch(e){}}))}catch(e){AC=null}}
function play(k,{vol=1,rate=1,loop=false}={}){if(!AC||!buf[k])return null;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[k];s.playbackRate.value=rate;s.loop=loop;g.gain.value=vol;s.connect(g).connect(AC.destination);s.start();return {s,g}}
window.__play=(k,o)=>play(k,o);
function fade(n,to,t){if(!n||!AC)return;const g=n.g.gain;g.cancelScheduledValues(AC.currentTime);g.setValueAtTime(g.value,AC.currentTime);g.linearRampToValueAtTime(to,AC.currentTime+t)}

/* ---------- film texture ---------- */
const fc=$('#film'),fx=fc.getContext('2d');let frames=[];
function sizeFilm(){fc.width=Math.ceil(innerWidth/3);fc.height=Math.ceil(innerHeight/3);frames=[];for(let k=0;k<6;k++){const im=fx.createImageData(fc.width,fc.height),d=im.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=Math.random()*26}frames.push(im)}}
sizeFilm();addEventListener('resize',sizeFilm);
let fi=0,lastF=0,scratch=null;
(function film(now){if(now-lastF>1000/18){lastF=now;fx.putImageData(frames[fi++%frames.length],0,0);const W=fc.width,H=fc.height;
  for(let k=0;k<3;k++)if(Math.random()<.35){fx.fillStyle=Math.random()<.5?'rgba(0,0,0,.55)':'rgba(255,250,235,.45)';fx.beginPath();fx.arc(Math.random()*W,Math.random()*H,Math.random()*1.6+.4,0,7);fx.fill()}
  if(Math.random()<.06){fx.strokeStyle='rgba(20,15,10,.35)';fx.lineWidth=.7;fx.beginPath();let x=Math.random()*W,y=Math.random()*H;fx.moveTo(x,y);for(let s=0;s<5;s++){x+=(Math.random()-.5)*8;y+=Math.random()*8;fx.lineTo(x,y)}fx.stroke()}
  if(!scratch&&Math.random()<.05)scratch={x:Math.random()*W,life:6+Math.random()*14};
  if(scratch){fx.fillStyle=`rgba(255,248,230,${.12+Math.random()*.15})`;fx.fillRect(scratch.x+=Math.random()-.5,0,.8,H);if(--scratch.life<=0)scratch=null}
  flick.style.opacity=(Math.random()*.035).toFixed(3)}requestAnimationFrame(film)})(0);

/* the velvet curtain is gone: the lights come up straight onto the frame */
const cv=$('#cloth');if(cv)cv.style.display='none';

/* ---------- sequence ---------- */
const LINE='Thank you for coming to my exhibition';let phase='gate',proj=null;window.__phase=()=>phase;
const wait=ms=>new Promise(r=>setTimeout(r,ms));let skipType=false;
async function enter(){phase='typing';caret.classList.remove('blink');await initAudio();proj=play('proj',{vol:0,loop:true});fade(proj,.18,1.2);
  await wait(700);for(let i=0;i<LINE.length;i++){if(skipType){typed.textContent=LINE;break}const ch=LINE[i];typed.textContent+=ch;
    play('k'+(Math.random()*10|0),ch===' '?{vol:.35,rate:.85}:{vol:.75,rate:.94+Math.random()*.12});
    await wait(ch===' '?150+Math.random()*90:(i===18?380:60+Math.random()*95))}
  if(skipType){play('bell',{vol:.45});caret.classList.add('blink');lightsOn();return}
  await wait(260);play('bell',{vol:.55});caret.classList.add('blink');phase='await-lights'}
// lights: the lamp stutters on, the dark lifts off the frame, the room settles
function lightsOn(){if(phase==='lights'||phase==='main')return;phase='lights';play('spot',{vol:.9});
  for(const [t,v] of [[430,1],[500,.06],[590,.85],[650,.3],[760,1]])setTimeout(()=>{dark.style.opacity=v>.5?0:1-v*.6;if(v>.5)$('.type').classList.add('gone')},t);
  setTimeout(()=>{startMusic();stage.classList.add('open');fade(proj,0,3)},800);
  setTimeout(()=>{document.body.classList.add('lit');phase='main'},1500)}
// two beds: Satie for the exhibition, a dream lullaby for the cave — story.js crossfades them with __mix(x)
let dreamG=null,mixX=0;
window.__mix=x=>{if(!AC||!bgm||!dreamG)return;x=Math.max(0,Math.min(1,x));if(Math.abs(x-mixX)<.004)return;mixX=x;const t=AC.currentTime;
  bgm.g.gain.setTargetAtTime(.32*Math.cos(x*Math.PI/2),t,.35);dreamG.gain.setTargetAtTime(.5*Math.sin(x*Math.PI/2),t,.35)};
function startDream(){const d=$('#dream');if(!d||!AC||dreamG)return;try{const s=AC.createMediaElementSource(d);dreamG=AC.createGain();dreamG.gain.value=0;s.connect(dreamG).connect(AC.destination);d.play().catch(()=>{})}catch(e){}}
let bgm=null;function startMusic(){const a=$('#bgm');if(!a)return;try{if(AC){startDream();if(!bgm){const s=AC.createMediaElementSource(a),g=AC.createGain();g.gain.value=0;s.connect(g).connect(AC.destination);bgm={g}}
  a.play().catch(()=>{});const g=bgm.g.gain;g.cancelScheduledValues(AC.currentTime);g.setValueAtTime(0,AC.currentTime);g.linearRampToValueAtTime(.32,AC.currentTime+7)}else{a.volume=.3;a.play().catch(()=>{})}}catch(e){}}
// arriving from the portfolio: no intro, the frame is already lit; sound wakes on the first touch
if(location.hash==='#enter'){phase='main';hero.style.transition='none';stage.classList.add('open');dark.style.transition='none';dark.style.opacity=0;$('.type').classList.add('gone');document.documentElement.classList.add('now');document.body.classList.add('lit');
  // the click on the chart counts as the visitor's gesture in most browsers, so try to start straight away;
  // where the browser still wants a gesture on this page, any touch, click or key wakes it.
  const EV=['pointerdown','pointerup','touchend','click','keydown'];let waking=false;
  const off=()=>EV.forEach(e=>removeEventListener(e,wake,true));
  async function wake(){if(waking||AC)return;waking=true;off();await initAudio();if(AC)startMusic();else{waking=false;EV.forEach(e=>addEventListener(e,wake,true))}}
  EV.forEach(e=>addEventListener(e,wake,true));
  (async()=>{try{const c=new (window.AudioContext||window.webkitAudioContext)();c.resume().catch(()=>{});await new Promise(r=>setTimeout(r,300));
    if(c.state==='running'&&!waking&&!AC){waking=true;off();await initAudio(c);if(AC)startMusic()}else if(c.state!=='running')c.close().catch(()=>{})}catch(e){}})()}
function onAct(){if(phase==='main')return;if(phase==='typing'){skipType=true;return}if(phase==='gate')enter();else if(phase==='await-lights')lightsOn()}
let lastAct=0;const act=e=>{const t=performance.now();if(t-lastAct<450)return;lastAct=t;onAct()};addEventListener('pointerup',act);addEventListener('touchend',act,{passive:true});addEventListener('click',act);addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onAct()}});
// test hooks
window.__lights=()=>{dark.style.opacity=0;$('.type').classList.add('gone')};window.__run=()=>{stage.classList.add('open')};window.__baked=()=>true;window.__ready=()=>true;

/* ---------- the shredder: card goes down, the leaflet comes out in strips ---------- */
const cardEl=$('#card'),shredEl=$('#shred');const NS=16,IMG_H=1800,IMG_W=2880;
const V=300,DELAY=303,LEAF=1076;// image px per second, card travel before strips appear, leaflet height
const strips=[];for(let i=0;i<NS;i++){const d=document.createElement('div');d.className='st';d.style.left=(i*100/NS)+'%';d.style.width=(100/NS+.05)+'%';
  d.style.backgroundImage='url('+(window.LEAF||'leaflet.jpg')+')';d.style.backgroundSize=(NS*100)+'% 100%';d.style.backgroundPosition=(i/(NS-1)*100)+'% 0';
  d.style.filter=`brightness(${(0.95+Math.random()*.09).toFixed(3)})`;shredEl.appendChild(d);
  strips.push({d,lag:(Math.random()*2-1)*14,tilt:(Math.random()*2-1)*.9,ph:Math.random()*6.28,dir:(i-(NS-1)/2)/((NS-1)/2)})}
window.__shredStrips=strips;
let sh0=0,shift=0;
function startShred(){if(phase!=='main')return;phase='shred';document.body.classList.add('exit');hero.style.transition='none';play('shred',{vol:.85});window.__unlockSite&&window.__unlockSite();
  setTimeout(()=>{sh0=performance.now();requestAnimationFrame(shredFrame)},450)}
// starts gently, then the shredder picks up speed
const V0=240,ACC=150,T_END=(-V0+Math.sqrt(V0*V0+2*ACC*(DELAY+LEAF+40)))/ACC;
function shredFrame(now){const t=(now-sh0)/1000,trav=V0*t+.5*ACC*t*t;
  // card slides down at a constant speed inside the glass
  cardEl.style.transform=`translateY(${(trav/470*100).toFixed(3)}%)`;
  const e=Math.max(0,Math.min(LEAF,trav-DELAY)),f=e/LEAF;window.__shredE=e;
  shredEl.style.setProperty('--o',Math.min(1,e/60).toFixed(3));
  for(const s of strips){const ee=Math.max(0,Math.min(LEAF,e+s.lag*Math.min(1,f*4))),ff=ee/LEAF;
    const rot=(s.tilt*ff+Math.sin(t*1.4+s.ph)*.35*ff).toFixed(3),tx=(s.dir*ff*5).toFixed(2);
    s.d.style.transform=`translate(${tx}px,${(-(1-ff)*100).toFixed(3)}%) rotate(${rot}deg)`}
  // the frame stays put; it only trembles while the shredder runs
  const jit=(f>0&&f<1)?(Math.random()-.5)*.8:0;
  hero.style.translate=`${jit.toFixed(2)}px 0`;
  if(t<T_END+.6)requestAnimationFrame(shredFrame);else{phase='leaflet';hero.style.translate='0 0'}}
addEventListener('wheel',e=>{if(phase==='main'&&e.deltaY>6)startShred()},{passive:true});addEventListener('keydown',e=>{if(phase==='main'&&['ArrowDown','PageDown',' '].includes(e.key))startShred()});
let ty0=null;addEventListener('touchstart',e=>{ty0=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{if(ty0!=null&&phase==='main'&&ty0-e.touches[0].clientY>24){ty0=null;startShred()}},{passive:true});
window.__skip=()=>{phase='main';document.body.classList.add('lit','exit');cv.style.display='none';dark.style.opacity=0;$('.type').classList.add('gone');stage.classList.add('open');hero.style.transition='none';sh0=performance.now()-30000;shredFrame(performance.now());window.__unlockSite&&window.__unlockSite()};
window.__shred=(t)=>{phase='main';document.body.classList.add('lit','exit');cv.style.display='none';dark.style.opacity=0;$('.type').classList.add('gone');stage.classList.add('open');hero.style.transition='none';sh0=performance.now()-t*1000;shredFrame(performance.now())};
