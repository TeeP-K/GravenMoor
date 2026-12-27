/* ---------- the tavern's own sounds: a crackling hearth, rain on the glass, low voices, thunder far away ---------- */
let room0=null;
function roomOn(){if(!ac||room0||!ambient||!out())return;const m=ac.createGain(),t=ac.currentTime,src=[];m.gain.setValueAtTime(.0001,t);m.gain.linearRampToValueAtTime(1,t+3);m.connect(ac.destination);
 const loop1=(type,f,q,v,wob,rate)=>{const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();b.buffer=hiss;b.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.value=v;l.frequency.value=rate;lg.gain.value=v*wob;l.connect(lg).connect(g.gain);b.connect(k).connect(g).connect(m);b.start(t,Math.random());l.start();src.push(b,l)};
 loop1('highpass',3800,.3,.011,.35,.11);loop1('bandpass',900,.6,.012,.4,.07);/* rain */loop1('lowpass',170,.5,.075,.45,.6);/* the fire breathing */
 const snap=()=>{const at2=ac.currentTime+.01,b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain(),v=.02+Math.random()**3*.12;b.buffer=hiss;k.type='bandpass';k.frequency.value=1200+Math.random()*3200;k.Q.value=2.5;g.gain.setValueAtTime(v,at2);g.gain.exponentialRampToValueAtTime(.0001,at2+.025+Math.random()*.04);b.connect(k).connect(g).connect(m);b.start(at2,Math.random());b.stop(at2+.09)};
 /* a murmur is a string of soft vowels: two filters shape one buzzing voice */
 const murmur=()=>{const n=5+Math.random()*9|0,f0=80+Math.random()*75,o=ac.createOscillator(),a=ac.createBiquadFilter(),b=ac.createBiquadFilter(),g=ac.createGain(),far=ac.createBiquadFilter();let x=ac.currentTime+.02;o.type='sawtooth';a.type=b.type='bandpass';a.Q.value=5;b.Q.value=7;far.type='lowpass';far.frequency.value=900;g.gain.setValueAtTime(.0001,x);
  for(let i=0;i<n;i++){const d=.12+Math.random()*.16,[p,q]=[[320,800],[520,1000],[400,1500],[650,1080],[300,1900]][Math.random()*5|0];o.frequency.setTargetAtTime(f0*(1+(Math.random()-.5)*.25-(i/n)*.12),x,.04);a.frequency.setTargetAtTime(p,x,.03);b.frequency.setTargetAtTime(q,x,.03);g.gain.linearRampToValueAtTime(.05*(1-.55*tense),x+d*.35);g.gain.linearRampToValueAtTime(.006,x+d);x+=d+(Math.random()<.15?.18:0)}
  g.gain.linearRampToValueAtTime(.0001,x+.05);o.connect(a).connect(g);o.connect(b).connect(g);g.connect(far).connect(m);o.start();o.stop(x+.1)};
 const step=()=>{if(!room0)return;if(!document.hidden&&ac.state==='running'){const r=Math.random();if(r<.62)snap();if(r<.12)for(let i=0;i<4;i++)setTimeout(()=>room0&&snap(),i*45);if(r>.965-.02*(1-tense))murmur()}room0.timer=setTimeout(step,110+Math.random()*160)};room0={m,src};step()}
function roomOff(){if(!room0)return;const{m,src,timer}=room0;clearTimeout(timer);room0=null;m.gain.cancelScheduledValues(ac.currentTime);m.gain.setValueAtTime(m.gain.value,ac.currentTime);m.gain.linearRampToValueAtTime(0,ac.currentTime+.6);setTimeout(()=>{src.forEach(o=>{try{o.stop()}catch(e){}});m.disconnect()},700)}
addEventListener('pointerdown',()=>{try{ac&&roomOn()}catch(e){}},true);
/* now and then lightning shows at the windows, and the thunder follows. It comes closer as the night deepens */
(function storm(){setTimeout(()=>{if(!document.hidden&&S?.live&&V&&!calm){V.bolt();const d=2200-1300*tense;if(ambient)setTimeout(()=>{puffOf(0,2.6,90,.3+.25*tense,.6);puffOf(.25,1.8,60,.3+.2*tense,.7)},d)}storm()},38000+Math.random()*45000)})();

/* ---------- the storyteller: one line now and then, only for things worth telling ---------- */
let told0=0,seen0=null,saga=[];
/* in a line, {n} is the player's name and [a|b] picks the words for them or for you */
const spin=(t,p)=>t.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>p?a:b).replace(/\{n\}/g,nm(p)).replace(/\{who\}/g,F(p).who.replace(/^the /,''));
const YARN={
 lead:['And so {n} [pulls|pull] ahead, for now.','All eyes turn to {n}.','The moor has a new favourite. It is {n}.'],
 castle:['Stone by stone, {n} [raises|raise] the first castle on the moor.'],
 more:['Another castle. The rooks approve.','{n} [builds|build] higher, and sleep a little better.'],
 trophy:['They will sing of this. {n} stood before the Hollowhide, and it ran.','The beast is gone. {n} [keeps|keep] an antler as proof.'],
 road:['{n} [has|have] the farthest road now. It is a long way to walk in the dark.'],
 guard:['More guards stand for {n} than for anyone. The night will remember that.'],
 rich:['The moor is generous to {n} tonight.','{n} [needs|need] a bigger sack.'],
 robbed:['Bitter night for {n}. Best count the candlesticks.','{n} [checks|check] an empty purse, and says a word I won’t repeat.'],
 poor:['Patience. The moor pays in its own time.'],
 close:['Listen to that wind. {n} [is|are] nearly there.']};
/* a line under the players: quiet, brief, never in the way of a tap */
function yarn(k,p,sure){const now=Date.now();if(!story||scene||(!sure&&now-told0<16000*pace()))return false;told0=now;const l=YARN[k];say2(spin(l[Math.random()*l.length|0],p));return true}
function say2(t){$('yarn')?.remove();const d=document.createElement('div');d.id='yarn';d.textContent=t;$('tags').append(d);speakOut(t);setTimeout(()=>d.remove(),5200)}
/* a real voice, if the player asks for one and the device has it */
function speakOut(t){if(story<2||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));u.voice=v.find(x=>/GB/i.test(x.lang)&&/male|daniel|george|ryan|arthur/i.test(x.name)&&!/female/i.test(x.name))||v.find(x=>/GB/i.test(x.lang))||v[0]||null;u.pitch=.55;u.rate=.82;u.volume=.9;speechSynthesis.speak(u)}catch(e){}}
/* remember the game's turning points: the storyteller speaks of them now, and the ending shows them again */
function mark1(k,p,xy,t){saga.push({k,p,xy,t,r:S.round});if(saga.length>40)saga.splice(1,1)}
function watch(){if(!S||S.draft.length)return;const sc=S.P.map((_,p)=>score(S,p)),top1=Math.max(...sc),L=leaders(),only=a=>a.filter(x=>x).length===1?a.indexOf(true):-1,n={d:S.num.join(),lead:sc.filter(x=>x===top1).length===1?sc.indexOf(top1):-1,top1,towns:S.site.map(x=>x?.town?1:0),nt:S.site.filter(x=>x?.town).length,tro:S.P.map(x=>x.trophies||0),road:only(L[0]),guard:only(L[1]),cards:S.P.map(x=>total(x.goods)),near:top1>=GOAL-2,l0:0,r0:0,g0:0},o=seen0;seen0=n;
 if(!o||o.d!==n.d){n.l0=n.lead;n.r0=n.road;n.g0=n.guard;return}n.l0=n.lead>=0?n.lead:o.l0;n.r0=n.road>=0?n.road:o.r0;n.g0=n.guard>=0?n.guard:o.g0;
 for(let p=0;p<S.n;p++)if(n.tro[p]>o.tro[p]){mark1('trophy',p,V?.LC[o.beast??0],`${nm(p)} drove off the Hollowhide`);yarn('trophy',p,true);if(!p){const q=1+Math.random()*3|0;setTimeout(()=>lean(q,'awe'),5600*pace())}}
 n.towns.forEach((x,i)=>{if(x&&!o.towns[i]){const p=S.site[i].p;mark1('castle',p,V?.SITE[i],o.nt?`${nm(p)} raised a castle`:`${nm(p)} raised the first castle`);yarn(o.nt?'more':'castle',p,!o.nt)}});
 if(n.lead>=0&&o.l0!==n.lead&&S.round>1){mark1('lead',n.lead,V?.SITE[S.P[n.lead].spot],`${nm(n.lead)} took the lead with ${n.top1} points`);if(!yarn('lead',n.lead))lean(n.lead,'gloat');if(!n.lead){const q=[1,2,3].filter(q=>!S.P[q].name).sort((a,b)=>sc[b]-sc[a])[0];q&&setTimeout(()=>lean(q,'envy'),2600*pace())}else if(o.l0===0)setTimeout(()=>lean(n.lead,'gloat'),2600*pace())}
 if(n.near&&!o.near)yarn('close',sc.indexOf(top1),true);
 if(n.road>=0&&n.road!==o.r0&&S.round>2){mark1('road',n.road,V?.SITE[S.P[n.road].spot],`${nm(n.road)} opened the farthest road`);yarn('road',n.road)}
 if(n.guard>=0&&n.guard!==o.g0&&S.round>2)yarn('guard',n.guard);
 n.beast=S.beast?.at>=0?S.beast.at:o.beast;n.cards.forEach((c,p)=>{if(c-o.cards[p]>=5)yarn('rich',p);else if(o.cards[p]-c>=2&&S.turn!==p&&!busy1n(p))yarn('robbed',p)})}
const busy1n=p=>S.off||S.turn===p;

/* ---------- the opening: rain, the hearth, the old table, and the hero who takes a seat at it ---------- */
function openScene(){const f=F(0);return cutscene([
 [0,'Rain on the glass. A fire that never quite goes out.',()=>{V.shot({x:-2,z:-9,k:1.05,yaw:.42,pitch:.12,up:5},1);V.shot({x:2,z:-7,k:.95,yaw:.1,pitch:.16,up:4},4200);setTimeout(()=>V.bolt(),1500*pace());if(ambient){puffOf(2.6,2.6,90,.4,.6)}}],
 [3.7,'They still play for the moor here, at the old table.',()=>V.shot({x:0,z:0,k:.8,yaw:-.3,pitch:.6,up:.6},3300)],
 [7,`Tonight ${f.n} ${f.who} takes a chair.`,()=>{sfx('knell');V.shot({x:0,z:0,k:1,yaw:0,pitch:1.12},2600)}]],10.2,()=>V.shot({x:0,z:0,k:1,yaw:0,pitch:1.12},700))}
