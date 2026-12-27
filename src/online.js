/* ---------- playing with friends ----------
   The host's device runs the game through the referee. Every seat, the host's own included, gets
   its own view of the table, and only that seat can read it. Taps go back to the host as requests. */
const FB=/*CONFIG*/null,HOME='https://teep-k.github.io/GravenMoor/',LETTERS='BCDFGHJKLMNPQRSTVWXZ',HOURS3=108e5;
let NET=null,solo=null,ref=null,Q=[],showing=false,ioP=null,awake=null,NV={v:'home',msg:''};
const canNet=()=>!!(FB||self.GRAVENMOOR_EMU),inClaude=()=>(!!window.claude||/claude/.test(location.hostname))&&!self.GRAVENMOOR_EMU;
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* names and everything else that arrives from other devices goes into the page, so nothing in it may be markup */
const plain=(n,k)=>String(n??'').replace(/'/g,'’').replace(/[<>&"`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,k),clean=n=>plain(n,14),safe=x=>typeof x==='string'?plain(x,40):Array.isArray(x)?x.map(safe):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,safe(v)])):x;
const lastSeat=()=>{const x=LS.get('gravenmoorNet');return x&&Date.now()-x.t<HOURS3?x:null};

/* the connection: Firebase signs each device in without an account and passes the messages along */
function io(){if(!ioP){ioP=(async()=>{const u='https://www.gstatic.com/firebasejs/10.12.2/firebase-',[a,b,c]=await Promise.all(['app','auth','database'].map(x=>import(u+x+'.js'))),emu=self.GRAVENMOOR_EMU,app=a.initializeApp(emu?.config||FB),au=b.getAuth(app),db=c.getDatabase(app);
  if(emu){b.connectAuthEmulator(au,emu.auth,{disableWarnings:true});c.connectDatabaseEmulator(db,'127.0.0.1',emu.port)}
  await au.authStateReady();const uid=(au.currentUser||(await b.signInAnonymously(au)).user).uid,R=p=>c.ref(db,p);
  return{uid,now:c.serverTimestamp(),get:p=>c.get(R(p)).then(s=>s.val()),set:(p,v)=>c.set(R(p),v),on:(p,f)=>c.onValue(R(p),s=>f(s.val()),()=>{}),gone:(p,v)=>c.onDisconnect(R(p)).set(v),stay:p=>c.onDisconnect(R(p)).cancel(),live:f=>c.onValue(R('.info/connected'),s=>f(!!s.val())),drop:()=>c.goOffline(db),back:()=>c.goOnline(db)}})();ioP.catch(()=>{ioP=null})}
 return Promise.race([ioP,new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),15000))])}

const seats=v=>{const o={};for(const s of[1,2,3])if(v?.[s]?.u)o[s]={u:v[s].u,n:clean(v[s].n)||'Player'};return o};
const remember=()=>{const N=NET;if(N)LS.set('gravenmoorNet',{role:N.role,code:N.code,name:N.name,t:Date.now(),...(N.role==='h'&&ref?{S:ref.S,sq:ref.sq,done:ref.done}:{})})};
function enter(I,role,code,name){if(!S?.net){solo=S?.live&&!S.over?S:null;soloSaga=saga;run++;scene?.end()}Q=[];showing=false;busy=true;musicOn();
 return NET={I,role,code,name,seat:0,hn:name,p:{},on:{},off:[],path:'rooms/'+code,started:false,gid:0,sq:0,live:true,heard:Date.now(),dark:false}}
function presence(N){let was=false;N.off.push(N.I.live(ok=>{if(NET!==N)return;if(ok){was=true;N.I.gone(N.path+'/on/'+N.seat,false).catch(()=>{});N.I.set(N.path+'/on/'+N.seat,true).catch(()=>{})}if(was)N.live=ok;if(ref&&was)ref.hold=!ok;status()}));keepAwake()}
/* ask the phone not to dim while people are playing together */
async function keepAwake(){if(!NET||awake||document.hidden)return;try{awake=await navigator.wakeLock.request('screen');awake.onrelease=()=>awake=null}catch(e){awake=null}}
document.addEventListener('visibilitychange',()=>{const N=NET;if(!N)return;if(!document.hidden)keepAwake();if(N.role==='h')N.I.set(N.path+'/info/off',document.hidden).catch(()=>{})});

/* ---------- hosting ---------- */
async function host(name,back){const I=await io();let code=back?.code;
 if(back){if(await I.get('rooms/'+code+'/host')!==I.uid)throw Error('gone')}
 else for(let i=0;;i++){code=Array.from({length:4},()=>LETTERS[Math.random()*LETTERS.length|0]).join('');try{await I.set('rooms/'+code,{host:I.uid,created:I.now,info:{hn:name,on:false,off:false},on:{0:true}});break}catch(e){if(i>3)throw e}}
 const N=enter(I,'h',code,name);let first=true;
 if(back?.S){mend(back.S);ref=referee(back);N.started=true}
 if(back)I.set(N.path+'/info/off',false).catch(()=>{});
 N.off.push(I.on(N.path+'/p',v=>{if(NET!==N)return;const was=Object.keys(N.p).length;N.p=seats(v);if(ref)for(const s of[1,2,3])ref.seat(s,N.p[s]?.n||'');else if(Object.keys(N.p).length>was&&!first)sfx('trade');
   if(first){first=false;if(ref){ref.emit({t:'sync'});ref.run()}}lobby()}),
  I.on(N.path+'/on',v=>{if(NET!==N)return;N.on=v||{};if(ref)for(const s of[1,2,3])if(N.p[s])ref.setAway(s,N.on[s]===false);lobby()}),
  I.on(N.path+'/a',v=>{if(NET!==N||!ref||!v)return;for(const s of[1,2,3])if(v[s]&&N.p[s])try{ref.act(s,JSON.parse(v[s]))}catch(e){}}));
 presence(N);remember();lobby(true)}
const referee=x=>{const N=NET;return new Referee({S:x.S,sq:x.sq,done:x.done,pace:()=>window.__fast||1,keep:()=>{if(NET===N)remember()},news:(p,v)=>{if(NET!==N)return;const t=JSON.stringify(v);p?N.I.set(N.path+'/v/'+p,t).catch(()=>setTimeout(()=>NET===N&&ref?.sync(p),600)):recv(t)}})};
function startNet(){const N=NET;if(N?.role!=='h')return;ref?.stop();const old1=ref?.S.map%SHAPES.length,X=(()=>{let x;do x=newGame(4,crypto.getRandomValues(new Int32Array(1))[0]);while(x.map%SHAPES.length===old1);return x})();
 X.gid=Date.now();X.P.forEach((x,p)=>{x.name=p?N.p[p]?.n||'':N.hn;x.away=!!p&&N.on[p]===false;x.easy=!hard});N.started=true;N.I.set(N.path+'/info/on',true).catch(()=>{});ref=referee({S:X,sq:N.sq+1,done:ref?.done});ref.open()}

/* ---------- joining ---------- */
async function join(code,name){const I=await io(),path='rooms/'+code,info=await I.get(path+'/info');if(!info)throw Error('none');const p=seats(await I.get(path+'/p'));let seat=+Object.keys(p).find(s=>p[s].u===I.uid)||0;
 if(await I.get(path+'/host')===I.uid)throw Error('own');
 for(const s of[1,2,3])if(!seat&&!p[s])try{await I.set(path+'/p/'+s,{u:I.uid,n:name});seat=s}catch(e){}
 if(!seat)throw Error('full');const N=enter(I,'g',code,name);N.seat=seat;N.hn=clean(info.hn);N.started=!!info.on;
 N.off.push(I.on(path+'/info',v=>{if(NET!==N)return;if(!v)return quit(`${N.hn} ended the game.`);N.hn=clean(v.hn);N.dark=!!v.off;N.started=!!v.on;status();lobby()}),
  I.on(path+'/p',v=>{if(NET!==N)return;if(!v?.[seat]||v[seat].u!==I.uid)return quit('Your seat went to the computer. You can join again with the same code.');N.p=seats(v);lobby()}),
  I.on(path+'/on',v=>{if(NET!==N)return;N.on=v||{};status();lobby()}),I.on(path+'/v/'+seat,v=>{if(NET===N&&v)recv(v)}));
 presence(N);remember();lobby(true)}
function quit(why=''){const N=NET;if(!N)return;NET=null;ref?.stop();ref=null;Q=[];for(const f of N.off)try{f()}catch(e){}N.I.stay(N.path+'/on/'+N.seat).catch(()=>{});
 (async()=>{try{if(N.role==='h')await N.I.set(N.path,null);else{await N.I.set(N.path+'/on/'+N.seat,null);await N.I.set(N.path+'/p/'+N.seat,null)}}catch(e){}})();LS.set('gravenmoorNet',null);awake?.release?.().catch?.(()=>{});awake=null;
 run++;scene?.end();mode=null;$('omen').hidden=true;V?.mark('path',[]);V?.heat(S,null);V?.night(0);status();if(S?.net){saga=soloSaga;seen0=null}if(S?.net||solo){S=solo;solo=null}if(S?.live&&!S.over)resume();else{S=newGame(4,Math.random()*1e9|0);old=null;busy=true;note='Welcome to the valley.';V?.setup(S);draw();menu()}if(why){NV={v:'home',msg:why};friends()}}

/* ---------- the table, as news arrives ---------- */
function recv(t){const N=NET;let v;try{v=safe(JSON.parse(t))}catch(e){return}if(!N||!v?.S?.P||v.S.gid===N.gid&&v.sq<N.sq||v.S.gid<N.gid)return;N.gid=v.S.gid;N.sq=v.sq;N.heard=Date.now();N.started=true;v.S.deck=Array(Math.min(99,v.S.deck|0)).fill(0);v.S.live=1;Q.push(v);if(!showing)play()}
async function play(){const N=NET;showing=true;try{while(NET===N&&Q.length){const v=Q.shift();await tell(v,Q.length>3||document.hidden)}}finally{if(NET===N||!NET)showing=false}if(NET===N&&S?.net)settle()}
/* show one piece of news. When this device has fallen behind it skips straight to the newest table */
async function tell({e,S:X},hurry){const t=()=>run,p=e.p,N=NET;
 if(!S?.net||S.gid!==X.gid){run++;scene?.end();saga=[];seen0=null;$('omen').hidden=true;close();S=X;old=null;mode=null;talk={};warned=X.last;note='';busy=true;V?.setup(S);V?.night(0);dayBreak();V?.mark('path',[]);V?.heat(S,null);V?.setDice(S.dice);draw();if(e.t==='deal')dealt();else if(X.over)finale(e.f,true);return}
 if(X.turn!==S.turn||!X.turn&&!X.draft.length&&mode?.w==='start'){mode=null;V?.mark('path',[])}
 if(e.t!=='seat'&&e.t!=='ans'&&e.t!=='slow'&&kind==='deal')close();
 if(kind.startsWith('ask')&&kind!=='ask'+X.off?.id)close();
 /* the results show once, even if the news of the ending was missed or arrives again when the host reloads */
 if(X.over&&(!S.over||e.t==='over')){const was=S.over;S=X;if(!was){close();finale(e.f)}return}
 if(hurry){S=X;$('omen').hidden=true;if(e.t==='roll')V?.setDice(e.d);return draw()}
 const now=run,here=()=>run===now&&NET===N;
 if(e.t==='roll'){busy=true;await doRoll({e,X});if(!here())return;S=X;return}
 S=X;const q=V?.SITE[S.P[p]?.spot];if(e.t==='turn')filled();
 if(e.t==='turn'){if(S.draft.length){note=p?`${nm(p)} is choosing a ${NTH[e.k>4?0:1]} village.`:'';return draw()}busy=true;if(!p)sfx('turn');note=p?`${nm(p)}’s turn.`:'';draw();if(!p)V?.wideView();banner(p,p?`${nm(p)}’s turn`:'Your turn',S.last?'Last one before the Long Night':'');return wait(p?1050:350)}
 if(e.t==='place'){sfx('build');draw();pin(p,p?`${nm(p)}’s ${NTH[e.k]} village`:'Your village',...V.SITE[e.i]);chat(p,'build',.35);return wait(800)}
 if(e.t==='build'){sfx('build');note=p?`${nm(p)} built a ${w1(e.w)}.`:'';draw();pin(p,p?`${nm(p)} built a ${w1(e.w)}`:e.w==='path'?'Road built':'+1 point',...V.spotPos(e.w,e.at));if(S.last&&!warned){warned=true;banner(p,`${score(S,p)} points!`,'The Long Night falls when this round ends')}if(p&&e.w!=='path')chat(p,'build',.5);return wait(p?700:150)}
 if(e.t==='open'){busy=true;note='';saga=[];seen0=null;draw();return openScene()}
 if(e.t==='reveal'){busy=true;note='';S.seen=0;draw();await beastScene();return}
 if(e.t==='hunt'){hunted(p,e.n,e.land,e.won);return wait(e.won?p?3300:2600:p?1200:500)}
 if(e.t==='draw'){busy=true;draw();if(!p&&S.pick)return;await reveal(p,e.card);if(here()&&p&&e.card===2&&S.open!==null)note=`${nm(p)} is choosing a rival.`;return}
 if(e.t==='omen'){$('omen').hidden=true;note=`${p?OMENS[e.card].n+'. ':''}${result(e.card,e.mv,p)}`;fiend(e.card,e.mv,p);cardFx(e.card,e.mv,p);moves(e.mv);if(e.card===0&&q)pin(p,p?`${nm(p)} gains a guard`:'A guard joins you',...q);chat(p,'draw',.4);sfx(e.mv.some(m=>m.to===0)?'card':'none');draw();$('say').querySelector('span').textContent=note;return wait(2000)}
 if(e.t==='trade'){if(kind==='mine')close();sfx('trade');e.give.forEach((n,g)=>n&&fly(g,seat(p,g),seat(e.q,g),n));e.get.forEach((n,g)=>n&&fly(g,seat(e.q,g),seat(p,g),n,200));note=`${nm(p)} traded ${words(e.give)} to ${e.q?nm(e.q):'you'} for ${words(e.get)}.`;chat(p,'deal',.6);draw();$('say').querySelector('span').textContent=note;return wait(1000)}
 if(e.t==='merchant'){sfx('trade');e.give.forEach((n,g)=>n&&fly(g,seat(p,g),seat(-1),n));e.get.forEach((n,g)=>n&&fly(g,seat(-1),seat(p,g),n,200));note=`${nm(p)} bought ${words(e.get)} from the merchant.`;draw();$('say').querySelector('span').textContent=note;return wait(900)}
 if(e.t==='slow'){sfx('turn');if(p)note=`${nm(p)} is taking a while. Their turn ends in ${e.left} seconds.`;else banner(0,'Still there?',`Your turn ends in ${e.left} seconds`)}
 if(e.t==='seat'){const x=nm(p);if(p)tell1(e.how==='joined'?`${e.who} sat down and took over from ${F(p).n}.`:e.how==='left'?`${e.who} left, so the computer plays ${F(p).n} now.`:e.how==='away'?`${x} lost connection. The computer plays their turns until they’re back.`:`${x} is back.`)}
 draw()}
/* a short notice about the people, under the players */
let nT=0,nText='';function tell1(t){nText=t;clearTimeout(nT);nT=setTimeout(()=>{nText='';status()},6000);status()}
function status(){const N=NET,b=$('net'),h=N?.role==='g'&&N.started,t=!N?nText:!N.live?'Your connection dropped. Reconnecting…':h&&N.on[0]===false?`Waiting for ${N.hn}, who is hosting. The game carries on when they’re back.`:h&&N.dark&&Date.now()-N.heard>6000&&!S?.over?`${N.hn} is hosting and their screen is off, so the game may be paused.`:nText;if(b.textContent!==t)b.textContent=t;b.hidden=!t}
setInterval(()=>NET&&status(),1000);
/* what this seat can do now that the news has been shown */
function settle(){const o=S.off,me=S.turn===0,N=NET;clearTimeout(N.sent);if(S.over)return;
 if(o&&o.p!==0&&o.ans[0]===null){if(kind!=='ask'+o.id&&kind!=='leave')asked(o)}else if(kind.startsWith('ask'))close();
 if(o&&o.p===0&&N.shut!==o.id)mine(o);else if(kind==='mine')close();
 if(!me&&kind==='trade')close();
 if(S.draft.length){busy=!me;if(me){if(kind==='deal')close();if(mode?.w!=='start'){sfx('turn');banner(0,`Place your ${NTH[S.draft.length>4?0:1]} village`,'Gold spots are the best ones left');return startMode()}}return draw()}
 if(me&&S.pick){busy=true;draw();if($('omen').hidden||!$('omen').querySelector('[data-q]'))reveal(0,S.open,picks(S,0,S.open)).then(q=>{if(q!==undefined&&NET===N)send({t:'pick',q})});return}
 busy=!me||S.open!==null;if(me&&S.rolled&&!mode&&N.near!==S.round){N.near=S.round;near()}if(!me)N.near=0;draw()}
function send(a){const N=NET;if(!N)return;busy=true;draw();const m={...a,r:Date.now()+'-'+(Math.random()*1e6|0)};if(N.role==='h')ref?.act(0,m);else N.I.set(N.path+'/a/'+N.seat,JSON.stringify(m)).catch(()=>{if(NET===N&&!showing&&S?.net)settle()});clearTimeout(N.sent);N.sent=setTimeout(()=>{if(NET===N&&!showing&&S?.net){busy=S.turn!==0;settle()}},7000)}

/* ---------- trading with people ---------- */
const pile=a=>`<div>${a.map((n,g)=>n?face(g).repeat(Math.min(n,3)):'').join('')}</div>${words(a)||'Nothing yet'}`;
function mine(o){const row=q=>{const a=o.ans[q],w=Array.isArray(a),can1=!w||a.every((n,g)=>n<=S.P[0].goods[g]);return`<div class="deal">${portrait(q,a==='yes'?1:0)}<span>${a===null?`${nm(q)} is thinking…`:a==='yes'?`${nm(q)} says yes`:w?`${nm(q)} wants ${words(a)}${can1?'':'<br><small style="font-weight:600">You don’t have that</small>'}`:`${nm(q)} won’t trade`}</span>${a==='yes'||w&&can1?`<button data-q="${q}">${w?'Agree':'Trade'}</button>`:''}</div>`};
 sheet(`<h2 style="text-align:center">Your offer</h2><div class="swap"><div>You get${pile(o.get)}</div><div>You give${pile(o.give)}</div></div>${[1,2,3].map(row).join('')}<button class="btn" data-edit="1">Change the offer</button><button class="btn" data-no="1">Never mind</button>`,d=>{if(d.q)send({t:'deal',id:o.id,q:+d.q});if(d.edit||d.no){NET.shut=o.id;close();send({t:'calm'});if(d.edit)tradeSheet(o.get,o.give)}},{lock:true,clear:true,keep:kind==='mine',kind:'mine'})}
function asked(o){const say=v=>{close();if(S.off?.id!==o.id)return;S.off.ans[0]='sent';note=`Waiting for ${nm(o.p)}.`;draw();const N=NET,m={t:'ans',id:o.id,v,r:Date.now()+'-'+(Math.random()*1e6|0)};N.role==='h'?ref.act(0,m):N.I.set(N.path+'/a/'+N.seat,JSON.stringify(m)).catch(()=>{if(NET===N&&S.off?.id===o.id){S.off.ans[0]=null;settle()}})},K={kind:'ask'+o.id};
 if(o.bot)return offered(o.p,{give:o.give.findIndex(x=>x),n:total(o.give),get:o.get.findIndex(x=>x)},K).then(say);
 sfx('turn');const bid=(want)=>sheet(`<h2 style="text-align:center">What would you take?</h2><p style="text-align:center">You give ${nm(o.p)} ${words(o.get)}. Tap the cards you want back.</p><div class="four">${GOODS.map((g,i)=>`<div class="st">${want[i]?`<i>${want[i]}</i>`:''}<button class="pick" data-g="${i}" data-d="1" aria-label="Add 1 ${g}" aria-pressed="${want[i]>0}" aria-disabled="${!!o.get[i]||want[i]>8}">${face(i)}</button><button class="less" data-g="${i}" data-d="-1" aria-label="Remove 1 ${g}" aria-disabled="${!want[i]}">−</button></div>`).join('')}</div><button class="btn go" data-ok="1" aria-disabled="${!total(want)}">Ask for this</button><button class="btn" data-back="1">Back</button>`,d=>{if(d.g)bid(want.map((n,i)=>i===+d.g?Math.max(0,n+ +d.d):n));if(d.ok)say(want);if(d.back)first()},{lock:true,clear:true,...K});
 const first=()=>sheet(`<div class="step">${portrait(o.p,0)}<h2 style="margin:0">${nm(o.p)} wants to trade</h2></div><div class="swap"><div>You get${pile(o.give)}</div><div>You give${pile(o.get)}</div></div><p style="text-align:center">You have ${words(S.P[0].goods)}.</p>${total(o.give)?'<button class="btn go" data-y="1">Shake on it</button>':''}<button class="btn" data-other="1">Ask for something else</button><button class="btn" data-n="1">No thanks</button>`,d=>{if(d.y)say('yes');if(d.n)say('no');if(d.other)bid([...o.give])},{lock:true,clear:true,...K});first()}

/* ---------- lobby and join screens ---------- */
function dealt(){const h=S.P[0].hero,f=FOLK[h],foe=q=>`<div class="foe">${portrait(q)}<b>${nm(q)}</b>${S.P[q].name?F(q).n+' '+F(q).who:'Computer, '+F(q).who}</div>`;sfx('card');sheet(`<div class="dealt" style="--c:${f.c}">${pic(h,1)}<div><h2>${f.n} ${f.who}</h2><p>${f.text}</p></div></div><button class="btn go" data-go="1">Take your seat</button><h3 style="text-align:center">At the table</h3><div class="foes">${foe(1)}${foe(2)}${foe(3)}</div>`,d=>{if(d.go){const N=NET,m={t:'ready',r:Date.now()+'-r'};note='Waiting for the others.';close();draw();N.role==='h'?ref?.act(0,m):N.I.set(N.path+'/a/'+N.seat,JSON.stringify(m)).catch(()=>{})}},{lock:true,kind:'deal'})}
const door=(h,f)=>sheet(`${sky()}<div class="logo small"><h1>Gravenmoor</h1></div><div class="door">${h}</div>`,f,{lock:true,title:true,kind:'door'});
const btn=(a,t,c='')=>`<button class="btn ${c}" data-${a}="1" ${NV.busy?'aria-disabled="true"':''}>${t}</button>`;
function friends(){if(NET)return lobby(true);const nm0=$('pn')?.value??LS.get('gravenmoorName')??'',cd=$('pc')?.value??NV.code??'',o=lastSeat(),er=NV.msg?`<p class="oops" role="alert">${NV.msg}</p>`:'';
 if(inClaude())return door(`<h2>Play with friends</h2><p>Online games run at the web version. Open it, start a game there, and send your friends the code.</p><a class="btn go" href="${HOME}" target="_blank" rel="noopener">Open the web version</a>${btn('back','Back')}`,d=>{if(d.back)menu()});
 const J=NV.v==='join';door(`<h2>${J?'Join a game':'Play with friends'}</h2>${J?'':'<p>Up to 4 players, each on their own phone or computer. The computer plays any empty seat.</p>'}${er}<label for="pn">Your name</label><input id="pn" maxlength="14" autocomplete="off" autocapitalize="words" value="${clean(nm0)}">${J?`<label for="pc">Join code</label><input id="pc" class="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${clean(cd)}">`:''}
 ${J?btn('join',NV.busy?'Joining…':'Join game','go')+btn('home','Back'):`${o?btn('again',NV.busy==='again'?'Finding your game…':`Return to game ${clean(o.code)}`,'go'):''}${btn('host',NV.busy==='host'?'Setting the table…':'Host a game',o?'':'go')}${btn('code','Join with a code')}${btn('back','Back')}`}`,d=>{
  if(d.back){NV={v:'home',msg:''};return menu()}if(d.home||d.code){NV={v:d.code?'join':'home',msg:''};friends();return d.code&&$($('pn').value?'pc':'pn').focus()}
  if(d.again)return attempt('again',()=>o.role==='h'?host(o.name,o):join(o.code,o.name),true);
  const n=clean($('pn').value);if(!n){NV.msg='Type your name first.';friends();return $('pn').focus()}LS.set('gravenmoorName',n);
  if(d.host)return attempt('host',()=>host(n));if(d.join){const c=$('pc').value.toUpperCase().replace(/[^A-Z]/g,'');NV.code=c;if(c.length!==4){NV.msg='The code is 4 letters.';friends();return $('pc').focus()}const x=lastSeat();attempt('join',()=>x?.role==='h'&&x.code===c?host(x.name,x):join(c,n))}})}
async function attempt(what,f,old1){NV={...NV,busy:what,msg:''};friends();try{await f();NV={v:'home',msg:''}}catch(e){const m=e.message;NV={...NV,busy:'',msg:m==='none'||m==='gone'?old1?'That game has ended.':'There’s no game with that code. Check it with your friend.':m==='full'?'That game already has 4 players.':m==='own'?'You’re hosting that game on this device already.':'Couldn’t connect. Check your internet and try again.'};if(old1&&(m==='none'||m==='gone'))LS.set('gravenmoorNet',null);if(!NET)friends()}}
$('sheet').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('sheet').querySelector('.btn.go')?.click()}});
const invite=()=>`${(location.protocol.startsWith('http')?location.href:HOME).split('#')[0]}#join-${NET.code.toLowerCase()}`;
async function share(b){const u=invite(),t=`Join my game of Gravenmoor. The code is ${NET.code}.`;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)return await navigator.share({title:'Gravenmoor',text:t,url:u})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+u);b.textContent='Invite copied'}catch(e){NV.msg='Send them this link: '+u;lobby()}}
/* the room before the game: who is here, who is hosting, and what fills the empty seats */
function lobby(force){const N=NET;if(!N||!force&&(kind!=='door'||S?.net))return;if(N.started&&S?.net)return;const n=1+Object.keys(N.p).length,h=N.role==='h',seat1=s=>{const who1=s?N.p[s]?.n:N.hn,gone=N.on[s]===false,me=s===N.seat;return`<div class="chair${who1?'':' open'}${gone?' gone':''}"><b>${who1||'Computer'}</b><small>${!who1?'Open seat':[me?'You':'',s?gone?'Lost connection':me?'':'Ready':gone?'Hosting, but away':'Hosting'].filter(Boolean).join(', ')}</small>${h&&s&&gone?`<button data-free="${s}" aria-label="Open up ${who1}’s seat">Remove</button>`:''}</div>`};
 door(`<p class="lab">Join code</p><div class="big4" aria-label="${[...N.code].join(' ')}">${N.code}</div><div class="chairs">${[0,1,2,3].map(seat1).join('')}</div>${NV.msg?`<p class="oops">${NV.msg}</p>`:''}
 ${h?`${btn('share','Send invite',n>1?'':'go')}${btn('start',n>1?`Start with ${n} players`:'Start with 3 computers',n>1?'go':'')}<p>Your device runs the game, so keep this page open and your screen on. If you step away, everyone waits for you.</p>${n<4?`<button class="btn thin" data-hard="1">Computer players: ${hard?'Sharp':'Relaxed'}</button>`:''}`:`<p class="wait">${N.on[0]===false?`Waiting for ${N.hn} to come back.`:N.started?'Finding your seat…':`Waiting for ${N.hn} to start the game.`}</p>`}<button class="btn thin" data-leave="1">Leave</button>`,(d,b)=>{if(d.share)share(b);if(d.start){NV.msg='';startNet()}if(d.hard){hard=!hard;save();lobby()}if(d.free)N.I.set(N.path+'/p/'+d.free,null).catch(()=>{});if(d.leave)quit()})}
/* the menu while an online game is on */
function netMenu(){const N=NET;if(!S?.net)return lobby(true);const h=N.role==='h',n=S.P.filter(x=>x.name).length;sheet(`<h2 style="text-align:center">Online game</h2>${RULE}<div class="big4 mid" aria-label="${[...N.code].join(' ')}">${N.code}</div><p style="text-align:center">${h?'You’re hosting.':`${N.hn} is hosting.`}${n<4?' Friends can still join with this code and take over a computer’s seat.':''}</p>${h&&S.over?'<button class="btn go" data-n="1">Play again</button>':''}<button class="btn ${h&&S.over?'':'go'}" data-x="1">Back to the table</button>${n<4?'<button class="btn" data-share="1">Send invite</button>':''}<div class="two"><button class="btn" data-how="1">How to play</button><button class="btn" data-set="1">Settings</button></div><button class="btn" data-leave="1">Leave the game</button>`,(d,b)=>{if(d.n)return startNet();if(d.share)share(b);if(d.how)how();if(d.set)settings();if(d.leave)sheet(`<h2>Leave the game?</h2><p>${h?'You’re hosting, so this ends the game for everyone.':'The computer will play your seat. You can come back with the same code.'}</p><button class="btn go" data-stay="1">Stay</button><button class="btn" data-bye="1">${h?'End the game':'Leave'}</button>`,d=>{if(d.stay){close();if(!showing)settle()}if(d.bye)quit()},{lock:true,kind:'leave'})})}
/* a link that ends in #join-abcd opens the join screen with the code filled in */
function invited(){const m=/^#join-([a-z]{4})$/i.exec(location.hash);if(!m||!canNet()||NET)return false;try{history.replaceState(null,'',location.href.split('#')[0])}catch(e){}NV={v:'join',msg:'',code:m[1].toUpperCase()};friends();if(!$('pn').value)$('pn').focus();return true}
addEventListener('hashchange',invited);
