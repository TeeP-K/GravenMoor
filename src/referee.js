/* Online games: the referee. It runs on the host's device, plays the computer seats, checks every
   move the players ask for, and tells each seat only what that seat may see. No drawing in here. */
const LIMIT={turn:90,again:25,warn:30,away:12,ask:40,bot:20,pick:30};
/* how long each kind of news takes to show, so the next one doesn't come too early */
const SHOWN={deal:300,open:10600,reveal:8600,hunt:1500,turn:1250,place:1100,roll:3750,draw:3500,omen:2400,trade:1300,merchant:1200,build:1050,road:800};
/* the game as one seat sees it: that seat becomes seat 0, other hands become a number of cards, and the deck and dice stay secret */
function seatView(S,v,e,sq){
 const r=q=>q===undefined||q===null||q<0?q:(q-v+S.n)%S.n,turnA=a=>a.map((_,i)=>a[(i+v)%S.n]);
 const P=turnA(S.P).map((x,i)=>({hero:x.hero,goods:i?[total(x.goods),0,0,0]:[...x.goods],guards:x.guards,trades:x.trades,trophies:x.trophies||0,free:x.free,spot:x.spot,name:x.name||'',away:x.away?1:0}));
 const off=S.off?{id:S.off.id,p:r(S.off.p),give:S.off.give,get:S.off.get,bot:S.off.bot||0,ans:turnA(S.off.ans)}:null;
 /* only the two players in a swap, and the asker of an offer, learn the details that are theirs */
 if(off&&off.p!==0)off.ans=off.ans.map((a,i)=>i?(a?'?':null):a);
 const ev={...e};for(const k of['p','q'])if(k in ev)ev[k]=r(ev[k]);
 if(ev.hits)ev.hits=ev.hits.map(h=>({...h,p:r(h.p)}));if(ev.pity)ev.pity=ev.pity.map(r);
 if(ev.mv)ev.mv=ev.mv.map(m=>({...m,from:r(m.from),to:r(m.to),g:m.from>=0&&m.to>=0&&m.from!==v&&m.to!==v?-1:m.g}));
 if(ev.won)ev.won={w:r(ev.won.w),help:ev.won.help.map(r)};
 if(ev.f)ev.f={awards:ev.f.awards.map(a=>({...a,v:turnA(a.v),w:a.w.map(r)})),total:turnA(ev.f.total),winner:r(ev.f.winner)};
 return{sq,e:ev,S:{v:5,net:1,gid:S.gid,n:S.n,map:S.map,num:S.num,good:S.good,pity:[],site:S.site.map(x=>x&&{p:r(x.p),town:x.town}),link:S.link.map(r),P,deck:S.deck.length,drew:S.drew,open:S.open??null,turn:r(S.turn),round:S.round,first:r(S.first),draft:S.draft.map(r),rolled:S.rolled,dice:S.dice,last:S.last,over:S.over,off,pick:!!S.pick&&S.turn===v,seen:S.seen,beast:S.beast?{at:S.beast.at,next:S.beast.next,need:S.beast.need,rest:S.beast.rest,fled:S.beast.fled,stay:S.beast.stay,pot:turnA(S.beast.pot)}:null}}}
/* news(seat,text) sends a view to a seat; keep() saves the game; pace scales the pauses in tests */
class Referee{
 constructor({S,sq=0,done={},news,keep=()=>{},pace=()=>1}){Object.assign(this,{S,sq,done,news,keep,pace,need:null,idle:0,slow:{},gone:{},dead:false,ids:sq});this.last=Date.now();this.clock=setInterval(()=>this.tick(),250)}
 stop(){this.dead=true;clearInterval(this.clock);this.need?.res(null)}
 human(p){return!!this.S.P[p].name}
 /* a player who is really there to answer */
 here(p){return this.human(p)&&!(this.S.P[p].away&&(this.gone[p]||0)>=LIMIT.away)}
 emit(e){if(this.dead)return;this.quiet=0;this.sq++;for(let p=0;p<this.S.n;p++)if(this.human(p))this.news(p,seatView(this.S,p,e,this.sq));this.keep()}
 async say(e,ms){this.emit(e);await this.nap(ms??SHOWN[e.t==='build'&&e.w==='path'?'road':e.t]??0)}
 async nap(ms){await new Promise(r=>setTimeout(r,ms*this.pace()));/* nothing moves while the host is cut off from everyone */while(this.hold&&!this.dead)await new Promise(r=>setTimeout(r,200))}
 /* deal the heroes, then begin once everyone has looked, or after a while */
 async open(){this.ready=new Set();this.emit({t:'deal'});for(let i=0;i<60&&!this.dead&&this.S.P.some((_,p)=>this.here(p)&&!this.ready.has(p));i++)await this.nap(300);if(!this.dead){await this.say({t:'open'});return this.run()}}
 /* real seconds that passed, but a phone that was asleep doesn't use up anyone's time */
 tick(){const now=Date.now(),dt=Math.min(1,(now-this.last)/1000);this.last=now;if(this.hold)return;const S=this.S;
  S.P.forEach((x,p)=>this.gone[p]=x.away?(this.gone[p]||0)+dt:0);
  /* news can get lost when a connection drops, so whoever the game is waiting for hears it again now and then */
  this.quiet=(this.quiet||0)+dt;if(this.quiet>8){this.quiet=0;S.P.forEach((_,p)=>{if(this.here(p)&&(this.need?.p===p||S.off?.ans[p]===null))this.sync(p)})}
  const o=S.off;if(o){let ch=false;o.age=(o.age||0)+dt;o.ans.forEach((a,q)=>{if(q!==o.p&&a===null&&(!this.here(q)||o.age>(o.bot?LIMIT.bot:LIMIT.ask))){o.ans[q]='no';ch=true}});if(ch){this.emit({t:'ans'});this.asked?.()}}
  const n=this.need;if(!n)return;if(!this.here(n.p))return this.settle('away');this.idle+=dt;const max=n.max||(this.slow[n.p]?LIMIT.again:LIMIT.turn);
  if(!n.max&&!n.told&&max>LIMIT.warn&&this.idle>max-LIMIT.warn){n.told=true;this.emit({t:'slow',p:n.p,left:LIMIT.warn})}
  if(this.idle>max){this.slow[n.p]=true;this.settle('idle')}}
 settle(a){const n=this.need;this.need=null;n?.res(a)}
 /* wait for a move from player p that the check accepts */
 wait(p,ok,max){if(this.dead)return Promise.resolve(null);this.idle=0;if(!this.here(p))return Promise.resolve('away');const e=this.early;this.early=null;if(e?.p===p){if(ok(e.a))return Promise.resolve(e.a);this.sync(p)}return new Promise(res=>{this.need={p,ok,res,max}})}
 /* a player asks for something. Each request carries its own number, so a repeat does nothing */
 act(p,a){if(this.dead||!a||typeof a!=='object'||this.done[p]===a.r||!this.human(p))return;if(this.hold)return this.sync(p);this.done[p]=a.r;this.slow[p]=false;const S=this.S,o=S.off;/* seats are counted from the asker */if('q' in a)a={...a,q:Number.isInteger(a.q)?(a.q%S.n+S.n+p)%S.n:-1};
  if(a.t==='ready'){this.ready?.add(p);return}
  if(a.t==='ans'){if(!o||a.id!==o.id||p===o.p||o.ans[p]!==null)return this.sync(p);
   const w=o.bot?(a.v>0&&a.v<=3&&S.P[p].goods[o.get.findIndex(x=>x)]>0?a.v|0:'no'):a.v==='yes'&&total(o.give)&&this.holds(p,o.get)?'yes':cards(a.v)&&total(a.v)&&this.holds(p,o.get)&&!a.v.some((n,i)=>n&&o.get[i])?[...a.v]:'no';
   o.ans[p]=w;this.emit({t:'ans',p});return this.asked?.()}
  const n=this.need;if(n&&n.p===p&&n.ok(a))return this.settle(a);/* a quick tap can arrive while the last thing is still being shown */if(!n&&S.turn===p){this.early={p,a};return}this.sync(p)}
 sync(p){this.news(p,seatView(this.S,p,{t:'sync',n:Math.random()},this.sq))}
 holds(p,a){return a.every((n,g)=>n<=this.S.P[p].goods[g])}
 setAway(p,v){const x=this.S.P[p];if(!!x.away===v||!x.name)return;x.away=v;this.emit({t:'seat',p,how:v?'away':'back'})}
 /* someone sits down in a computer's seat, or leaves theirs to the computer */
 seat(p,name){const x=this.S.P[p];if((x.name||'')===(name||''))return;const was=x.name;x.name=name||'';x.away=false;this.slow[p]=false;delete this.done[p];this.emit({t:'seat',p,how:name?'joined':'left',who:name||was});if(!name&&this.need?.p===p)this.settle('away')}
 async roll(p){const S=this.S,d=[1+ri(S,6),1+ri(S,6)],r=roll(S,d);await this.say({t:'roll',p,d,...r})}
 async run(){const S=this.S,ok=()=>!this.dead;
  while(ok()&&S.draft.length){const p=S.turn;this.emit({t:'turn',p,k:S.draft.length});const free=()=>openSites(S);let a=this.here(p)?await this.wait(p,a=>a.t==='place'&&free().includes(a.i)):(await this.nap(900));if(!ok())return;
   const i=a?.t==='place'?a.i:bestStart(S,p);place(S,i);await this.say({t:'place',p,i,k:S.draft.length>=4?0:1})}
  if(ok()&&S.beast&&!S.seen){S.seen=1;await this.say({t:'reveal'})}
  while(ok()&&!S.over){const p=S.turn;S.off=null;if(S.open!==null)await this.finish(p);else if(!S.rolled)await this.say({t:'turn',p});if(!ok())return;
   if(this.here(p))await this.person(p);else await this.computer(p);if(!ok())return;S.off=null;S.pick=false;endTurn(S)}
  if(ok()){this.f=festival(S);this.emit({t:'over',f:this.f})}}
 async finish(p,to){const S=this.S,card=S.open;S.pick=false;const mv=omen(S,p,to);await this.say({t:'omen',p,card,mv})}
 async person(p){const S=this.S,ok=a=>{
   if(a.t==='build')return['path','village','town'].includes(a.w)&&can(S,p,a.w)&&spots(S,p,a.w).includes(a.i);if(a.t==='draw')return canDraw(S,p);if(a.t==='hunt')return cards(a.give)&&total(a.give)>0&&canHunt(S,p)&&this.holds(p,a.give)&&total(a.give)<=S.beast.need-total(S.beast.pot);if(a.t==='end'||a.t==='calm')return true;
   if(a.t==='merchant')return cards(a.give)&&cards(a.get)&&this.holds(p,a.give)&&!a.give.some((n,i)=>n&&a.get[i])&&merchantTakes(S,p,a.give,a.get);
   if(a.t==='offer')return cards(a.give)&&cards(a.get)&&total(a.get)>0&&total(a.get)<6&&this.holds(p,a.give)&&!a.give.some((n,i)=>n&&a.get[i]);
   if(a.t==='deal'){const o=S.off,w=o&&(o.ans[a.q]==='yes'?o.give:o.ans[a.q]);return o&&o.p===p&&a.id===o.id&&cards(w)&&this.holds(p,w)&&this.holds(a.q,o.get)}};
  if(!S.rolled){const a=await this.wait(p,a=>a.t==='roll');if(this.dead)return;if(a==='away')return this.computer(p);await this.roll(p);if(a==='idle')return}
  for(;;){const a=await this.wait(p,ok);if(this.dead||a==='idle'||a?.t==='end')return;if(a==='away')return this.computer(p);
   if(a.t==='offer'){const id=++this.ids;S.off={id,p,give:a.give,get:a.get,ans:S.P.map((_,q)=>q===p?'me':this.human(q)?(this.here(q)&&this.holds(q,a.get)?null:'no'):this.price(q,p,a.give,a.get))};this.emit({t:'ask',p});continue}
   if(a.t==='calm'){S.off=null;this.emit({t:'calm'});continue}
   if(a.t==='deal'){const o=S.off,w=o.ans[a.q]==='yes'?o.give:o.ans[a.q];S.off=null;swap(S,p,a.q,w,o.get);await this.say({t:'trade',p,q:a.q,give:w,get:o.get});continue}
   S.off=null;
   if(a.t==='merchant'){merchantSwap(S,p,a.give,a.get);await this.say({t:'merchant',p,give:a.give,get:a.get})}
   if(a.t==='hunt'){const land=S.beast.at,won=hunt(S,p,a.give);await this.say({t:'hunt',p,n:total(a.give),land,won},won?3300:900)}
   if(a.t==='build'){build(S,p,a.w,a.i);await this.say({t:'build',p,w:a.w,at:a.i},300)}
   if(a.t==='draw'){const card=draw1(S,p);let to;if(picks(S,p,card).length){S.pick=true;this.emit({t:'draw',p,card});const x=await this.wait(p,a=>a.t==='pick'&&picks(S,p,card).includes(a.q),LIMIT.pick);if(this.dead)return;to=x?.q}else await this.say({t:'draw',p,card});if(this.dead)return;await this.finish(p,to)}}}
 price(q,p,give,get){const a=answer(this.S,q,p,give,get);return a.ok?(total(give)?'yes':'no'):a.want||'no'}
 async computer(p){const S=this.S;if(!S.rolled)await this.roll(p);if(this.dead)return;const g=botTurn(S,p);let x=g.next(),asked=0;
  while(!x.done&&!this.dead){const e=x.value;
   if(e.type==='offer'){const ans=S.P.map((_,q)=>q===p||this.human(q)?0:price(S,q,p,e.give,e.get)),ask=S.P.map((_,q)=>q).filter(q=>q!==p&&this.here(q)&&S.P[q].goods[e.get]>0);
    if(!asked&&ask.length){asked=1;const one=(g,n)=>[0,0,0,0].map((_,i)=>i===g?n:0),o=S.off={id:++this.ids,p,bot:1,give:one(e.give,e.n),get:one(e.get,1),ans:S.P.map((_,q)=>ask.includes(q)?null:'no')};this.emit({t:'ask',p});
     await new Promise(r=>{this.asked=()=>{if(this.dead||o.ans.every(a=>a!==null))r()};const k=setInterval(()=>{if(this.dead){clearInterval(k);r()}},500);this.asked.off=()=>clearInterval(k)});this.asked.off();this.asked=null;if(this.dead)return;for(const q of ask)if(o.ans[q]>0&&S.P[q].goods[e.get]>0)ans[q]=o.ans[q];S.off=null;this.emit({t:'calm'})}
    x=g.next(ans);continue}
   if(e.type==='draw')await this.say({t:'draw',p,card:e.card});if(e.type==='omen')await this.say({t:'omen',p,card:e.card,mv:e.mv});
   const one=(g,n)=>[0,0,0,0].map((_,i)=>i===g?n:0);
   if(e.type==='trade')await this.say({t:'trade',p,q:e.q,give:one(e.give,e.n),get:one(e.get,1)});if(e.type==='merchant')await this.say({t:'merchant',p,give:e.pay,get:one(e.get,1)});if(e.type==='build')await this.say({t:'build',p,w:e.w,at:e.at});
   if(e.type==='hunt')await this.say({t:'hunt',p,n:total(e.give),land:e.land,won:e.won},e.won?3600:1500);
   x=g.next()}}}
const cards=a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=60);
