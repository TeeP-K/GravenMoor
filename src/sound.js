/* ---------- sound: recorded-style sounds made with Earshot by tools/make-sounds.py, kept in sound/ ---------- */
let ac=null,bus=null,takes={},loops={},packed=null;
const sndFile=(f,k)=>fetch(`sound/${f}?v=/*VERSION*/`).then(r=>{if(!r.ok)throw 0;return r[k]()});
const unwrap=b=>ac.decodeAudioData(b);
/* start fetching once the page has settled, and unpack at the first touch, when browsers allow sound */
const packUp=()=>packed??=sndFile('pack.json','json').catch(()=>{packed=null;return{}});setTimeout(packUp,1500);
let opened=false;function openPack(){if(opened)return;opened=true;packUp().then(async d=>{if(!Object.keys(d).length){opened=false;return}for(const[k,l]of Object.entries(d))await Promise.all(l.map(b=>unwrap(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer).then(x=>(takes[k]??=[]).push(x)).catch(()=>{})));packed={}})}
const bedOf=n=>loops[n]??=sndFile(n+'.mp3','arrayBuffer').then(unwrap).catch(e=>{delete loops[n];throw e});
/* how loud the whole game is: the sounds, the tavern and the music together */
const LOUD=.6;let main0=null;const master=()=>{if(!main0){main0=ac.createGain();main0.gain.value=LOUD;main0.connect(ac.destination)}return main0};
/* everything short goes through one gentle limiter, so a pile of sounds never crackles */
const out=()=>{if(!ac)return null;if(!bus){bus=ac.createDynamicsCompressor();bus.threshold.value=-8;bus.knee.value=6;bus.ratio.value=8;bus.attack.value=.003;bus.release.value=.2;bus.connect(master())}return bus};
const lastAt={},lastTake={};
/* one of a sound's takes, never the same one twice running, a hair higher or lower each time */
function voice(n,{gain=1,rate=1,at=0,to}={}){const l=takes[n];if(!l?.length)return null;let i=Math.random()*l.length|0;if(i===lastTake[n]&&l.length>1)i=(i+1)%l.length;lastTake[n]=i;const b=ac.createBufferSource(),g=ac.createGain();b.buffer=l[i];b.playbackRate.value=rate;g.gain.value=gain;b.connect(g).connect(to||out());b.start(ac.currentTime+at);return g}
function sfx(n){window.__heard?.(n,!!takes[n]);if(!sound||!ac||ac.currentTime-(lastAt[n]??-1)<.07)return;if(voice(n,{rate:takes[n]?.length>1?.97+Math.random()*.06:1}))lastAt[n]=ac.currentTime}
const raised=w=>w==='path'?'road':w==='town'?'castle':'build';
/* what a roll pays you: each good has its own sound, one after another */
function pays(mine){let k=0;mine.forEach((n,g)=>n&&setTimeout(()=>sfx('good'+g),320+170*k++));if(!k)sfx('none')}
/* what an event card did to you: silence when it was between others */
const fate=(c,mv,p)=>c===0&&!p?'guard':mv.some(m=>m.to===0)?'card':mv.some(m=>m.from===0)?'lost':p?'':'none';

/* the buttons. Those that lead to a sound of their own, such as the dice, stay quiet here */
const TAPS={a:{roll:'',yes:'',no:'shut',end:'pass',trade:'page'},r:{0:'shut'},b:{omen:''},d:{1:'pick','-1':'unpick'}};
function tapOf(b){const d=b.dataset;if(b.getAttribute('aria-disabled')==='true')return'deny';if(b.id==='mn'||b.id==='beast'||d.p!==undefined)return'page';
 for(const k of['a','b','d'])if(d[k]!==undefined)return TAPS[k][d[k]]??'spot';
 if(d.r!==undefined)return TAPS.r[d.r]??'';if(d.q!==undefined)return b.closest('#omen')?'tap':'';if(d.m||d.throw||d.y)return'';
 if(d.start||d.go)return'start';if(d.new||d.again)return'shuffle';if(d.x||d.back||d.no)return'shut';if(d.g!==undefined)return'pick';
 if(d.how||d.heroes||d.cards||d.set||d.friends)return'page';if(['hard','quick','tips','gfx','music','amb','story','snd'].some(k=>d[k]))return'toggle';return'tap'}
document.addEventListener('click',e=>{const b=e.target.closest?.('button'),n=b?tapOf(b):e.target.id==='sheet'&&!lock?'shut':'';if(n)setTimeout(()=>sfx(n))},true);

/* a background that goes round without a seam. The file holds a spare second at each end, so the join is never at its edge */
const round1=b=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=.5+Math.round(b.duration-2);return s};
const fadeOut=(m,src)=>{const t=ac.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.linearRampToValueAtTime(0,t+.6);setTimeout(()=>{src.forEach(o=>{try{o.stop()}catch(e){}});m.disconnect()},700)};
function bedOn(n,v){const m=ac.createGain(),o={m,src:[]};m.gain.setValueAtTime(.0001,ac.currentTime);m.gain.linearRampToValueAtTime(1,ac.currentTime+4);m.connect(master());bedOf(n).then(b=>{if(o.off)return;const s=round1(b),g=ac.createGain();g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.linearRampToValueAtTime(v,ac.currentTime+3);s.connect(g).connect(m);s.start(0,.5+Math.random()*10);o.src.push(s)}).catch(()=>{});return o}

/* the tavern: steady rain and a low fire. Nothing short is ever played on top of it, because a phone turns that into random blips */
let room0=null;
function roomOn(){if(!ac||room0||!ambient)return;room0=bedOn('room',.34)}
function roomOff(){if(!room0)return;room0.off=true;fadeOut(room0.m,room0.src);room0=null}
/* thunder far off: it swells and rolls away, with no crack at the front */
function rumble(v){if(room0)voice('thunder',{gain:.4*v,rate:.8,to:room0.m})}

/* the score: a dark drone, wind, and a slow music box wandering through D minor with an echo */
let score0=null,tense=0;
function musicOn(){if(!ac||score0||!music)return;const o=score0=bedOn('moor',.6),m=o.m,echo=ac.createDelay(2),fb=ac.createGain(),low=ac.createBiquadFilter();echo.delayTime.value=.62;fb.gain.value=.42;low.type='lowpass';low.frequency.value=1500;echo.connect(low).connect(fb).connect(echo);low.connect(m);
 const N=[293.7,349.2,440,466.2,587.3,554.4,440,349.2],CH=[[0,2,4],[1,3,4],[0,1,2],[2,5,6]],BOX=[293.7,440,587.3];let i=0;
 const bell=(f,at,gain)=>{const k=BOX.reduce((a,x,j)=>Math.abs(Math.log(x/f))<Math.abs(Math.log(BOX[a]/f))?j:a,0);voice('box'+k,{gain,rate:f/BOX[k],at,to:m})?.connect(echo)};
 const step=()=>{if(score0!==o)return;if(!document.hidden){const c=CH[(i>>2)%4],k=tense;if(Math.random()<.85)bell(N[c[i%3]]*(Math.random()<.12?2:1),0,.36);if(i%4===0)voice('low',{gain:.5,rate:N[c[0]]/293.7,to:m});
  /* later in the night the tune quickens, sours, and a slow heartbeat joins in */
  if(k>.35&&i%2===0)voice('heart',{gain:.9*k,to:m});if(k>.6&&i%4===2)bell(N[c[1]]*1.06,.18,.16*k);o.src.forEach(s=>s.playbackRate.setTargetAtTime(1-.08*k,ac.currentTime,3))}i++;o.timer=setTimeout(step,(1150+Math.random()*350)*(1-.42*tense))};step()}
function musicOff(){if(!score0)return;clearTimeout(score0.timer);score0.off=true;fadeOut(score0.m,score0.src);score0=null}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
addEventListener('pointerdown',()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.state!=='running'&&ac.resume().catch(()=>{});openPack();musicOn();roomOn()}catch(e){}},true);
/* what the sound test looks at */
const sndNow=()=>({takes,loops,round1,sfx,sound,music:score0,room:room0,ac,lastAt,over:c=>{const k=ac;ac=c;return()=>ac=k}});
