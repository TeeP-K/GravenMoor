/* ---------- cutscenes: short, made from the game's own table, and always skippable ----------
   Each one is a list of beats: [when it starts in seconds, words for the storyteller, what happens]. */
let scene=null;
function cutscene(beats,secs,after){if(scene)scene.end();return new Promise(done=>{const o=$('cine'),t0=performance.now(),me=scene={end};let i=0,over=false;document.body.classList.add('scene');o.hidden=false;o.innerHTML='<div class="bar"></div><button id="skip">Skip</button><div class="bar low"><p></p></div>';const say=o.querySelector('p');
 const step=()=>{if(over)return;const s=(performance.now()-t0)/1000/pace();while(i<beats.length&&beats[i][0]<=s){const[,w,f]=beats[i++];if(w!==null){say.classList.remove('in');void say.offsetWidth;say.textContent=w;say.classList.add('in');if(w)tellOut(w)}try{f?.()}catch(e){console.error(e)}}if(s>=secs)end();else me.timer=setTimeout(step,40)};
 function end(){if(over)return;over=true;clearTimeout(me.timer);if(scene===me)scene=null;o.hidden=true;document.body.classList.remove('scene');after?.();done()}
 $('skip').onclick=end;o.onclick=e=>{if(e.target.id!=='skip')$('skip').classList.add('on')};step()})}
const tellOut=t=>speakOut(t);

/* the Hollowhide climbs out of the mire, the first time the game begins in earnest */
function beastScene(){const S0=S,l=S.beast.at,[x,z]=V.LC[l];S.seen=1;return cutscene([
 [0,'The mire has been quiet for too long.',()=>{V.night(.75);V.shot({x,z:z-.35,k:.24,yaw:.55,pitch:.5,up:.7},2200);sfx('mire')}],
 [2.3,'The Hollowhide walks.',()=>{V.showBeast(S,false,2300);sfx('beast');V.moon(.6);V.shot({x,z:z-.3,k:.2,yaw:-.25,pitch:.38,up:1.5},2300)}],
 [4.7,'No land pays while it stands there. Its glowing tracks show where it goes next.',()=>{V.shot({x,z:z+.4,k:.42,yaw:0,pitch:.9},1800);sfx('steps')}]],8.2,()=>{V.night(0);V.moon(0);V.showBeast(S0,true);V.shot({x:0,z:0,k:1,yaw:0,pitch:1.12},900)})}

/* ---------- the hunt ---------- */
const BNAME='Hollowhide',HOOF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2q-1 6 3 9M19 2q1 6-3 9M8 11q-5-1-6-5M16 11q5-1 6-5" stroke="#cfc3a2" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 10h8l-1 8q-3 5-6 0z" fill="#cfc3a2"/><circle cx="10.200" cy="14" r="1.200" fill="#1f8a4c"/><circle cx="13.800" cy="14" r="1.200" fill="#1f8a4c"/></svg>';
const onMine=l=>at(S).lands[l]?.sites.some(i=>S.site[i]?.p===0);
/* the label that follows the beast around */
setInterval(()=>{const b=$('beast'),B=S?.beast,q=V?.beast.at,off=!B||B.at<0||!q||scene||mode||!S.live&&!S.net||!$('sheet').hidden||!$('omen').hidden||S.over;b.hidden=!!off;if(off)return;const p=V.screen(...q),h=`${HOOF}<span>${total(B.pot)}/${B.need}</span>`;if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;b.setAttribute('aria-label',`The ${BNAME}. ${total(B.pot)} of ${B.need} cards given to drive it off`)}b.classList.toggle('mine',!!onMine(B.at));b.style.transform=`translate(${Math.round(Math.min(innerWidth-44,Math.max(44,p[0])))}px,${Math.round(Math.max(innerHeight<=500?48:150,p[1]))}px) translate(-50%,-100%)`},40);
$('beast').onclick=()=>huntSheet();
function huntSheet(give=[0,0,0,0],keep=false){const B=S.beast;if(!B||B.at<0)return;const G=S.P[0].goods,has=total(B.pot),left=B.need-has,n=total(give),my=S.turn===0&&!busy&&S.rolled&&!S.draft.length,step=(g,d)=>huntSheet(give.map((x,i)=>i===g?Math.max(0,x+d):x),true);
 sheet(`<h2 style="text-align:center">Drive off the ${BNAME}</h2>${RULE}<p style="text-align:center">The land it stands on pays nobody. Throw it ${left} more card${left>1?'s':''} between you and it bolts for a whole round.</p>
 <div class="pot" role="img" aria-label="${has} of ${B.need} cards">${B.pot.flatMap((k,p)=>Array(k).fill(`<i style="--c:${col(p)}"></i>`)).join('')}${`<i class="new" style="--c:${col(0)}"></i>`.repeat(n)}${'<i class="no"></i>'.repeat(Math.max(0,left-n))}</div>
 <p style="text-align:center">${B.pot.map((k,p)=>k?`${nm(p)} ${k}`:'').filter(Boolean).join(', ')||'Nobody has given anything yet.'}</p>
 ${my?`<div class="four">${GOODS.map((g,i)=>`<div class="st">${give[i]?`<i>${give[i]}</i>`:''}<button class="pick" data-g="${i}" data-d="1" aria-label="Give 1 ${g}" aria-pressed="${give[i]>0}" aria-disabled="${give[i]>=G[i]||n>=left}">${face(i)}You have ${G[i]}</button><button class="less" data-g="${i}" data-d="-1" aria-label="Take back 1 ${g}" aria-disabled="${!give[i]}">−</button></div>`).join('')}</div>`:''}
 <p>Whoever gives the most earns a <b>trophy worth 1 point</b>. Everyone else who helped gains a <b>guard</b>.</p>${my?`<button class="btn go" data-throw="1" aria-disabled="${!n}">${n?`Throw ${n} card${n>1?'s':''}`:'Tap the cards to throw'}</button>`:'<p style="text-align:center">You can throw cards on your turn, after you roll.</p>'}<button class="btn" data-x="1">Close</button>`,d=>{if(d.g)step(+d.g,+d.d);if(d.throw){close();if(S.net)return send({t:'hunt',give});const land=S.beast.at,won=hunt(S,0,give);save();hunted(0,give,land,won)}},{keep,kind:'trade'})}
/* cards sail at the beast; the last one sends it running */
function hunted(p,give,land,won){const q=V?.beast.at||[...V.LC[land].slice(0,1),1,V.LC[land][1]],to=V.screen(...q),n=Array.isArray(give)?total(give):give;if(Array.isArray(give)&&!p)give.forEach((k,g)=>k&&fly(g,seat(0,g),to,k,g*90));else fly(-1,chip(p),to,n);
 setTimeout(()=>{V?.burst(q[0],1.6,q[2],['#ffd27a','#8dffb0'],16+n*5,{r:1.4,up:2});if(!won)V?.beast.roar();sfx(won?'flee':'beast')},620*pace());sfx('throw');note=won?`${nm(won.w)} drove off the ${BNAME} and ${won.w?'takes':'take'} a trophy worth 1 point.${won.help.length?` ${won.help.map(nm).join(' and ')} ${won.help.length>1||!won.help[0]?'gain':'gains'} a guard.`:''}`:`${nm(p)} threw ${n} card${n>1?'s':''} at the ${BNAME}. It needs ${S.beast.need-total(S.beast.pot)} more.`;
 draw();if(p||won)$('say').querySelector('span').textContent=note;if(won){V?.focus([V.LC[land]],.5);const[a,b]=V.LC[land];setTimeout(()=>{banner(won.w,`${nm(won.w)} drove it off!`,'A trophy worth 1 point');pin(won.w,'+1 trophy',a,b);won.help.forEach(h=>{const s=V.SITE[S.P[h].spot];s&&pin(h,h?`${nm(h)} gains a guard`:'You gain a guard',...s)})},500*pace());setTimeout(()=>{if(!mode)near2()},3300*pace());if(S.last&&!warned)filled()}}
const near2=()=>S.turn===0&&!busy&&S.rolled?near():V?.wideView();

/* ---------- nightfall ---------- */
/* large quiet words over the board */
function hush(t,sub=''){$('hush')?.remove();const d=document.createElement('div');d.id='hush';d.innerHTML=t+(sub?`<small>${sub}</small>`:'');document.body.append(d);setTimeout(()=>d.remove(),3500)}
let hour=-1,day='';const dayBreak=()=>{hour=-1;tense=0;V?.snuff(0)};
function darken(){if(!S)return;const d=S.num.join();if(d!==day){day=d;dayBreak()}if(S.over&&hour<0)return;const k=S.draft.length?0:gloom(S),h1=S.last?3:dark(S)?2:k>=.36?1:0;V?.dusk(k,hour<0);tense=k;if(hour>=0&&h1>hour&&h1<3){sfx(h1===1?'dusk':'dark');setTimeout(()=>hush(h1===1?'Night falls':'The dark hour',h1===1?'Shutters close across the moor.':'Someone is close to winning. More event cards are monsters now.'),900*pace())}hour=Math.max(hour,h1)}
/* the candles go out one by one before the final count */
function nightScene(){const n=V.candles,B=[[0,'The last hour burns low.',()=>{V.shot({x:0,z:1,k:.95,yaw:-.22,pitch:.72},2600);sfx('knell')}]],who=S.P.map((_,p)=>p).sort((a,b)=>score(S,b)-score(S,a))[0];
 for(let i=0;i<n;i++)B.push([1.7+i*(3.4/n),null,()=>{V.snuff(i+1);sfx('snuff')}]);
 B.push([2.6,'One by one, the candles go out.',null],[5.3,who?`${nm(who)} built the most. But the night counts more than walls.`:'You built the most. But the night counts more than walls.',()=>{V.night(1);sfx('howl');V.shot({x:0,z:0,k:1,yaw:.14,pitch:.95},2800)}]);B.sort((a,b)=>a[0]-b[0]);
 return cutscene(B,8.8,()=>{V.night(1);V.snuff(Math.max(0,n-3));V.shot({x:0,z:0,k:1,yaw:0,pitch:1.12},900)})}

/* ---------- what the newer event cards do on the table ---------- */
function cardFx(c,mv,p){if(!V||c<6)return;const mine=q=>S.site.map((x,i)=>x?.p===q?V.SITE[i]:0).filter(Boolean),pop=(q,k,n,o)=>mine(q).forEach(([x,z],i)=>setTimeout(()=>V.burst(x,.7,z,k,n,o),i*110*pace())),hurt=[...new Set(mv.filter(m=>m.from>=0).map(m=>m.from))];
 if(c===6){const l=S.beast?.at;if(l>=0){V.focus([V.LC[l]],.45);setTimeout(()=>{V.beast.roar();pin(-1,`The ${BNAME} stays here`,...V.LC[l])},1100*pace())}}
 if(c===7){V.night(1);setTimeout(()=>V.night(S.over?1:0),2400*pace());hurt.forEach(q=>pop(q,['#8fe6f2','#3fb8c9','#eafcff'],24,{up:3.4,r:1.2}))}
 if(c===8)pop(p,['#ffd27a','#fff3c4'],26,{up:2.4,r:.6,g:.4,l:1.9});
 if(c===9)S.P.forEach((_,q)=>pop(q,['#ff9a3c','#e0692a','#ffd27a'],16,{up:3,r:1.3}));
 if(c===10)hurt.forEach(q=>pop(q,['#c4283c','#ff8a9a'],18,{up:2.6,r:1}));
 if(c===11){const l=S.beast?.at;if(l>=0){V.focus([V.LC[l]],.45);V.beast.roar();pin(p,'+2 to the hunt',...V.LC[l])}}
 if(c===12){V.night(1);setTimeout(()=>V.night(S.over?1:0),2600*pace());pop(p,['#6fd8ff','#f0fbff','#b59bff'],26,{up:2.2,r:1.2,g:.6,l:2})}
 if(c===13){at(S).lands.forEach(l=>S.good[l.id]===3&&setTimeout(()=>V.burst(V.LC[l.id][0],.4,V.LC[l.id][1],['#9aff9e','#5a4a38','#c9d8b2'],22,{up:3,r:1.4}),Math.random()*700*pace()));hurt.forEach(q=>pop(q,['#9aff9e','#8d8496'],20,{up:2,r:2}))}}
