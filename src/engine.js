/* Rules engine for the valley. No drawing in here, so the page and the balance tests share it. */
const GOODS=['blackwood','silver','nightshade','bone'],GOAL=14,AWARD=2;
/* every player is dealt one hero at random; K holds each passive's strength, tuned with computer-only games */
const HEROES=['highwayman','woodsman','hunter','peddler','gravedigger','mason','wayfarer','seer'];
const K={early:[4,3,3,0],bite:1,howl:2,fee:2,pity:1,stone:1,free:1,start:{seer:[0,0,0,-1],gravedigger:[0,0,1,1],peddler:[1,0,1,0],mason:[1,0,0,1],woodsman:[-1,0,0,0]}};
const is=(s,p,h)=>s.P[p].hero===h;
function cost(s,p,w){const c=[...COST[w]];if(w==='town'&&is(s,p,5))c[1]-=K.stone;if(w==='path'&&s.P[p].free)c[0]=c[1]=0;if(w==='omen'&&is(s,p,7))c[2]=0;return c}
const COST={path:[1,1,0,0],village:[1,0,2,2],town:[0,3,2,0],omen:[0,0,1,1]};
function rnd(s){s.seed=(s.seed+0x6D2B79F5)|0;let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(s,n)=>Math.floor(rnd(s)*n);
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=ri(s,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* the maps: building spots, and the four-sided lands between them, all joined into one board.
   Each map is an irregular landmass made for this game. */
const SHAPES=[{"at":[[6.59,-3.53],[5.58,-1.81],[3.75,-2.41],[4.6,-4.04],[5.08,0.25],[3.03,-0.64],[1.21,-1.64],[2.13,-3.44],[3.35,-5.05],[0.48,-4.51],[1.72,-6.19],[-0.34,-2.83],[-2.09,-3.95],[-0.87,-5.62],[-0.12,-7.26],[2.71,1],[1.17,0.71],[4.68,1.88],[3.35,3.9],[1.99,3.11],[1.18,1.96],[1.88,5.51],[0.83,4.16],[-0.37,6.47],[-1.29,5.03],[-1.99,3.04],[-0.14,2.72],[-2.02,7.41],[-3.06,5.71],[-4.18,7.86],[-4.55,6.27],[-5.51,4.09],[-3.49,3.62],[-5.99,2.05],[-4.02,1.77],[-6.24,0.29],[-4.37,0.03],[-2.91,-0.28],[-2.21,1.41],[-0.64,1.14],[-0.96,-0.51],[-6.69,-1.93],[-4.44,-1.96],[-6.39,-4.09],[-4.32,-4.04],[-3.05,-2.13],[-2.01,-6.33],[-1.82,-7.85],[-3.77,-5.44],[-4.08,-7.51],[-1.11,-1.9]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[8,7,9,10],[6,11,9,7],[12,13,9,11],[14,10,9,13],[6,5,15,16],[4,17,15,5],[18,19,15,17],[20,16,15,19],[18,21,22,19],[23,24,22,21],[25,26,22,24],[20,19,22,26],[23,27,28,24],[29,30,28,27],[31,32,28,30],[25,24,28,32],[31,33,34,32],[35,36,34,33],[37,38,34,36],[25,32,34,38],[25,38,39,26],[37,40,39,38],[6,16,39,40],[20,26,39,16],[35,41,42,36],[43,44,42,41],[12,45,42,44],[37,36,42,45],[14,13,46,47],[12,48,46,13],[49,47,46,48],[6,40,50,11],[37,45,50,40],[12,11,50,45]]},{"at":[[-6.64,4.34],[-6.56,2.11],[-4.84,2.3],[-4.74,3.86],[-6.93,0.59],[-4.79,0.27],[-2.95,-0.02],[-3.07,1.81],[-2.57,3.89],[-7.36,-1.52],[-5.44,-1.9],[-7.89,-3.33],[-5.97,-3.61],[-4.13,-4.03],[-3.45,-2.46],[-2.02,-3.2],[-1.1,-1.43],[-2.32,-4.77],[-0.18,-5.53],[0.2,-3.7],[-0.13,-2.08],[2.13,-5.03],[1.96,-3.48],[4.36,-4.36],[3.54,-2.23],[2.86,-0.58],[1.09,-1.65],[6.18,-3.27],[5.32,-1.28],[7.76,-1.88],[6.93,-0.53],[5.85,1.18],[4.2,0.5],[4.69,2.97],[2.88,1.86],[3.23,4.52],[1.86,3.2],[0.43,2.31],[1.78,0.64],[1.4,5.94],[0.44,4.56],[-0.12,7.46],[-1.46,5.93],[-0.92,3.56],[0.02,-0.12],[-0.87,0.68],[-1.9,1.99],[-6.17,-4.87],[-5.1,-6.1],[-7.74,-5.68],[-6.51,-7.43]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[4,9,10,5],[11,12,10,9],[13,14,10,12],[6,5,10,14],[6,14,15,16],[13,17,15,14],[18,19,15,17],[20,16,15,19],[18,21,22,19],[23,24,22,21],[25,26,22,24],[20,19,22,26],[23,27,28,24],[29,30,28,27],[31,32,28,30],[25,24,28,32],[31,33,34,32],[35,36,34,33],[37,38,34,36],[25,32,34,38],[35,39,40,36],[41,42,40,39],[8,43,40,42],[37,36,40,43],[25,38,44,26],[37,45,44,38],[6,16,44,45],[20,26,44,16],[37,43,46,45],[8,7,46,43],[6,45,46,7],[13,12,47,48],[11,49,47,12],[50,48,47,49]]},{"at":[[6.71,4.13],[4.81,4.11],[4.86,1.98],[6.76,2.24],[2.8,3.95],[3.22,1.85],[3.05,-0.35],[4.86,0.02],[7.18,0.3],[5.59,-1.81],[7.09,-1.54],[3.71,-2.15],[4.17,-4.11],[5.96,-3.52],[7.76,-3.27],[0.1,-5.4],[-0.18,-3.67],[-1.8,-2.9],[-2.2,-4.78],[0.24,-2.21],[-1.03,-1.34],[-2.74,-0.34],[-3.67,-2.03],[-4.37,-4.05],[2.33,-4.8],[1.97,-2.9],[1.39,-1.51],[-5.22,-0.92],[-5.96,-2.88],[-4.01,0.78],[-5.47,1.53],[-6.65,-0.21],[-7.49,-1.61],[-3.04,2.26],[-4.18,3.22],[-1.62,1.1],[-0.28,2.46],[-1.37,3.72],[-2.83,4.73],[-0.04,-0.34],[1.32,1.03],[-0.15,4.72],[-1.38,6.27],[1,3.6],[1.53,6.06],[0.45,7.24],[6.38,-7.58],[7.52,-5.79],[5.98,-5.35],[4.99,-6.16],[1.77,1.99]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[8,7,9,10],[6,11,9,7],[12,13,9,11],[14,10,9,13],[15,16,17,18],[19,20,17,16],[21,22,17,20],[23,18,17,22],[15,24,25,16],[12,11,25,24],[6,26,25,11],[19,16,25,26],[23,22,27,28],[21,29,27,22],[30,31,27,29],[32,28,27,31],[30,29,33,34],[21,35,33,29],[36,37,33,35],[38,34,33,37],[21,20,39,35],[19,26,39,20],[6,40,39,26],[36,35,39,40],[38,37,41,42],[36,43,41,37],[4,44,41,43],[45,42,41,44],[46,47,48,49],[14,13,48,47],[12,49,48,13],[6,5,50,40],[4,43,50,5],[36,40,50,43]]},{"at":[[-5.49,7.18],[-6.02,5.42],[-4.26,4.34],[-3.56,6.15],[-6.85,3.68],[-4.95,2.59],[-3.52,1.84],[-2.74,3.77],[-2.04,5.83],[4.88,-3.75],[3.04,-2.75],[2.23,-4.52],[4.1,-5.46],[1.16,-1.87],[0.61,-3.61],[-0.19,-5.49],[1.65,-6.45],[3.32,-6.84],[-4.04,-4.25],[-2.1,-5.26],[-1.28,-3.59],[-3.03,-2.45],[-0.74,-1.9],[-2.4,-1.5],[-4.37,-1.32],[-5.84,-2.38],[-2.69,-0.2],[-5.26,0.32],[-7.05,-0.78],[-1.19,0.19],[-1.46,1.98],[0.41,0.2],[0.21,1.56],[-0.62,3.35],[1.02,2.9],[2.1,4.13],[-0.06,5.06],[2.56,-0.25],[1.97,1.36],[3.52,0.76],[3.39,2.34],[4.83,2.69],[4.54,4.63],[5.03,0.79],[6.79,0.49],[7.02,2.45],[6.68,4.75],[4.32,-0.98],[6.09,-2.04]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[9,10,11,12],[13,14,11,10],[15,16,11,14],[17,12,11,16],[18,19,20,21],[15,14,20,19],[13,22,20,14],[23,21,20,22],[18,21,24,25],[23,26,24,21],[6,27,24,26],[28,25,24,27],[6,26,29,30],[23,22,29,26],[13,31,29,22],[32,30,29,31],[6,30,33,7],[32,34,33,30],[35,36,33,34],[8,7,33,36],[13,37,38,31],[39,40,38,37],[35,34,38,40],[32,31,38,34],[35,40,41,42],[39,43,41,40],[44,45,41,43],[46,42,41,45],[44,43,47,48],[39,37,47,43],[13,10,47,37],[9,48,47,10]]},{"at":[[-5.35,6.82],[-6.17,5.06],[-4.13,4.55],[-3.49,6.21],[-6.98,3.58],[-4.88,2.66],[-3.51,1.92],[-2.38,3.88],[-2.06,5.74],[-1.28,1.67],[-0.58,3.39],[-0.09,1.72],[0.72,2.74],[2.48,4],[-0.06,5.16],[3.15,2.51],[5.19,2.56],[4.72,4.27],[3.69,0.64],[5.31,0.62],[6.63,0.23],[7.05,2.48],[6.8,4.51],[1.87,1.38],[0.62,-0.1],[1.48,-1.9],[2.65,-0.2],[4.43,-1.03],[5.93,-1.7],[3.41,-2.69],[4.95,-3.81],[2.59,-4.57],[4.26,-5.12],[0.58,-3.62],[0.01,-5.82],[1.74,-6.07],[3.47,-6.82],[-5.14,0.4],[-4.45,-0.98],[-2.88,-0.25],[-6.78,-0.96],[-5.49,-2.52],[-4.17,-4.22],[-3.14,-2.83],[-2.36,-1.61],[-0.9,0.02],[-0.82,-1.84],[-2.22,-4.97],[-1.05,-3.44]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[6,9,10,7],[11,12,10,9],[13,14,10,12],[8,7,10,14],[13,15,16,17],[18,19,16,15],[20,21,16,19],[22,17,16,21],[13,12,23,15],[11,24,23,12],[25,26,23,24],[18,15,23,26],[20,19,27,28],[18,26,27,19],[25,29,27,26],[30,28,27,29],[30,29,31,32],[25,33,31,29],[34,35,31,33],[36,32,31,35],[6,37,38,39],[40,41,38,37],[42,43,38,41],[44,39,38,43],[6,39,45,9],[44,46,45,39],[25,24,45,46],[11,9,45,24],[42,47,48,43],[34,33,48,47],[25,46,48,33],[44,43,48,46]]},{"at":[[5.2,-7.1],[5.94,-5.11],[4.46,-4.41],[3.82,-6.41],[6.81,-3.71],[4.99,-2.97],[3.2,-1.7],[2.59,-4.1],[2,-5.85],[-2.48,-4.03],[-3.08,-2.46],[-4.79,-2.51],[-4.64,-4.21],[-3.88,-0.74],[-4.92,-0.52],[-6.97,-0.38],[-7.01,-2.38],[-6.41,-4.54],[-4.12,1.27],[-5.93,2.05],[-2.64,0.21],[-1.22,1.96],[-3.36,2.93],[-4.91,3.82],[-2.47,4.69],[-4.27,5.45],[-0.48,3.97],[0.29,5.66],[-1.72,6.08],[-3.34,6.83],[1.51,-1.97],[0.6,-3.35],[0.07,-1.73],[-1.08,-2.6],[0.02,-5.03],[-2.05,-1.09],[-0.41,-0.19],[0.79,1.56],[1.16,3.57],[2.41,1.51],[2.88,2.57],[4.16,3.85],[2.14,4.88],[4.34,0.91],[5.85,2.5],[3.04,0.1],[5.15,-0.68],[7.06,0.79],[0.93,0.08]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[9,10,11,12],[13,14,11,10],[15,16,11,14],[17,12,11,16],[15,14,18,19],[13,20,18,14],[21,22,18,20],[23,19,18,22],[23,22,24,25],[21,26,24,22],[27,28,24,26],[29,25,24,28],[6,30,31,7],[32,33,31,30],[9,34,31,33],[8,7,31,34],[9,33,35,10],[32,36,35,33],[21,20,35,36],[13,10,35,20],[21,37,38,26],[39,40,38,37],[41,42,38,40],[27,26,38,42],[41,40,43,44],[39,45,43,40],[6,46,43,45],[47,44,43,46],[21,36,48,37],[32,30,48,36],[6,45,48,30],[39,37,48,45]]},{"at":[[5.15,6.98],[3.45,6.21],[4.11,4.67],[5.84,5.27],[1.61,5.76],[2.47,3.72],[3.5,1.93],[5.17,2.95],[6.95,3.47],[-4.75,-3.69],[-4.18,-5.52],[-2.15,-4.54],[-2.99,-2.85],[-3.45,-7.22],[-1.81,-6.35],[0.35,-5.64],[-0.63,-3.64],[-1.49,-1.78],[-2.48,4.08],[-1.13,2.65],[0.88,3.61],[0.01,5.16],[-0.19,1.64],[1.29,1.65],[4.09,-3.82],[5.69,-2.16],[4.37,-0.89],[2.9,-2.64],[6.78,-0.88],[5.17,0.73],[2.74,0.13],[2.36,-1.32],[1.28,-0.09],[-0.65,-0.11],[0.78,-1.9],[1.11,-3.32],[2.2,-5.24],[-2.76,-0.23],[-4.49,-1.26],[-3.71,0.59],[-5.31,0.53],[-6.85,0.38],[-6.2,-1.89],[-5.15,2.34],[-6.7,2.54],[-3.03,2.19],[-4.5,4.51],[-6.51,4.61],[-1.87,0.95]],"face":[[0,1,2,3],[4,5,2,1],[6,7,2,5],[8,3,2,7],[9,10,11,12],[13,14,11,10],[15,16,11,14],[17,12,11,16],[18,19,20,21],[22,23,20,19],[6,5,20,23],[4,21,20,5],[24,25,26,27],[28,29,26,25],[6,30,26,29],[31,27,26,30],[6,23,32,30],[22,33,32,23],[17,34,32,33],[31,30,32,34],[17,16,35,34],[15,36,35,16],[24,27,35,36],[31,34,35,27],[17,37,38,12],[39,40,38,37],[41,42,38,40],[9,12,38,42],[41,40,43,44],[39,45,43,40],[18,46,43,45],[47,44,43,46],[17,33,48,37],[22,19,48,33],[18,45,48,19],[39,37,48,45]]}];
/* every landmass can also turn up mirrored, turned half round, or both, so one shape gives four boards */
const MAPS=[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b])=>SHAPES.map(m=>({...m,at:m.at.map(([x,z])=>[x*a,z*b])}))).map(m=>{const seen=new Set(),lands=m.face.map((f,id)=>({id,sites:f})),links=[];
 for(const f of m.face)f.forEach((a,k)=>{const b=f[(k+1)%4],key=a<b?a+'-'+b:b+'-'+a;if(!seen.has(key)){seen.add(key);links.push({a,b})}});
 return{at:m.at,face:m.face,lands,links,next:m.at.map((_,i)=>links.filter(l=>l.a===i||l.b===i).map(l=>l.a===i?l.b:l.a)),near:m.at.map((_,i)=>lands.filter(l=>l.sites.includes(i)).map(l=>l.id))}});
const at=s=>MAPS[s.map];
/* omen cards: everything they do happens at once, in front of everyone */
const OMENS=[{n:'The Night Watch',q:8,t:'A guard joins you. Guards keep werewolves away, and the most guards earns 2 points at the end.'},
 {n:'Werewolf Attack',q:3,t:'Whoever has the fewest guards loses 2 cards.'},
 {n:'The Vampire Calls',q:3,t:'Send the vampire to a rival. It brings you back 1 of their cards.'},
 {n:'The Witches’ Bargain',q:2,t:'Every rival must hand you 1 card.'},
 {n:'The Crypt Opens',q:3,t:'You gain 1 of every resource.'},
 {n:'The Ghost Coach',q:2,t:'Your next road is free.'}];
function newGame(n,seed,hero,map){const s={v:5,seed:seed|0,n,map:0,num:[],good:[],pity:[],site:[],link:[],P:[],deck:[],drew:false,open:null,turn:0,round:1,rolled:false,dice:[0,0],last:false,over:false};
 s.map=map??ri(s,MAPS.length);const m=at(s);s.site=m.at.map(()=>null);s.link=m.links.map(()=>-1);
 /* every game deals the goods and numbers afresh: an even share of each, shuffled over the lands. The same good may land side by side; only equal numbers are kept apart */
 const deal=(k)=>{const a=[];while(a.length<m.lands.length)a.push(...shuffle(s,k));return a.slice(0,m.lands.length)},touch=m.lands.map(l=>m.lands.filter(o=>o.id!==l.id&&o.sites.some(x=>l.sites.includes(x))).map(o=>o.id));
 const mix=a=>{const bad=i=>touch[i].filter(j=>a[j]===a[i]).length;for(let t=0;t<400;t++){const i=ri(s,a.length),j=ri(s,a.length),b=bad(i)+bad(j);[a[i],a[j]]=[a[j],a[i]];if(bad(i)+bad(j)>b)[a[i],a[j]]=[a[j],a[i]]}return a};
 s.good=shuffle(s,deal([0,1,2,3]));s.num=mix(deal([1,2,3,4,5,6,7,8,9,10,11,12]));
 const hs=shuffle(s,HEROES.map((_,i)=>i).filter(i=>i!==hero));if(hero!==undefined)hs.unshift(hero);
 for(let p=0;p<n;p++){const h=HEROES[hs[p]];s.P.push({hero:hs[p],goods:[1,1,1,1].map((x,i)=>x+(K.start[h]?.[i]||0)),guards:0,trades:0,free:hs[p]===6?K.free:0})}
 /* whoever rolls last places first; the second village goes round the other way */
 s.first=ri(s,n);const o=s.P.map((_,i)=>(s.first+i)%n);/* rolling first means collecting less before your turn, so earlier players start with extra cards */
 o.forEach((p,i)=>{for(let k=0;k<K.early[i];k++)s.P[p].goods[(k*2+p)%4]++});
 s.draft=[...o.slice().reverse(),...o];s.turn=s.draft[0];
 return s}
const can=(s,p,w)=>cost(s,p,w).every((c,i)=>s.P[p].goods[i]>=c);
const score=(s,p)=>s.site.reduce((a,x)=>a+(x&&x.p===p?(x.town?2:1):0),0);
function income(s,p){const g=[0,0,0,0];s.site.forEach((x,i)=>{if(x&&x.p===p)for(const l of at(s).near[i])g[s.good[l]]+=x.town?2:1});return g}
/* the guild for a good belongs to whoever collects the most of it, if that is at least 3 lands' worth and nobody ties */
function guild(s,g){let best=2,who=-1;for(let p=0;p<s.n;p++){const v=income(s,p)[g];if(v>best){best=v;who=p}else if(v===best)who=-1}return who}
function reach(s,p){const r=new Set(),LINKS=at(s).links;s.site.forEach((x,i)=>x&&x.p===p&&r.add(i));s.link.forEach((o,i)=>{if(o===p){r.add(LINKS[i].a);r.add(LINKS[i].b)}});return r}
/* villages need room: the spot must be empty, and so must every spot one road away, whoever owns them */
const roomy=(s,i)=>!s.site[i]&&at(s).next[i].every(j=>!s.site[j]);
function spots(s,p,w){const r=reach(s,p),LINKS=at(s).links;if(w==='path')return LINKS.map((_,i)=>i).filter(i=>s.link[i]<0&&(r.has(LINKS[i].a)||r.has(LINKS[i].b)));
 if(w==='village')return[...r].filter(i=>roomy(s,i));if(w==='town')return s.site.map((_,i)=>i).filter(i=>s.site[i]&&s.site[i].p===p&&!s.site[i].town);return[]}
const roadMemo=new Map();
function longest(s,p){const own=s.link.map((o,i)=>o===p?i:'').join()+s.map;let v=roadMemo.get(own);if(v===undefined){v=walk(s,p);if(roadMemo.size>4000)roadMemo.clear();roadMemo.set(own,v)}return v}
function walk(s,p){const LINKS=at(s).links,E=LINKS.map((l,i)=>i).filter(i=>s.link[i]===p),used=new Set();let best=0;
 const go=(at,n)=>{if(n>best)best=n;for(const i of E)if(!used.has(i)&&(LINKS[i].a===at||LINKS[i].b===at)){used.add(i);go(LINKS[i].a===at?LINKS[i].b:LINKS[i].a,n+1);used.delete(i)}};
 for(const i of new Set(E.flatMap(i=>[LINKS[i].a,LINKS[i].b])))go(i,0);return best}
/* starting villages: any empty spot */
const openSites=s=>s.site.map((_,i)=>i).filter(i=>roomy(s,i));
function place(s,i){const p=s.draft.shift();s.site[i]={p,town:false};s.P[p].spot??=i;s.turn=s.draft.length?s.draft[0]:s.first}
function bestStart(s,p){const inc=income(s,p),m=at(s);const mine=new Set();s.site.forEach((x,i)=>x&&x.p===p&&m.near[i].forEach(l=>mine.add(s.num[l])));
 const v=i=>{const g=new Set(),k=new Set();let a=0;for(const l of m.near[i]){a+=1;if(!inc[s.good[l]])g.add(s.good[l]);if(!mine.has(s.num[l]))k.add(s.num[l])}return a+g.size*.6+k.size*.25+rnd(s)*.7};
 return openSites(s).map(i=>[v(i),i]).sort((a,b)=>b[0]-a[0])[0][1]}
const total=G=>G.reduce((a,b)=>a+b,0);
/* land numbers 1-6 answer to the red die, 7-12 are 1-6 on the bone-white die */
function roll(s,d){s.dice=d||[1+ri(s,6),1+ri(s,6)];s.rolled=true;const[a,b]=s.dice,hits=[],pity=[];
 for(const l of at(s).lands)if(s.num[l.id]===a||s.num[l.id]===b+6)for(const i of l.sites){const x=s.site[i];if(x){const q=x.town?2:1,good=s.good[l.id];s.P[x.p].goods[good]+=q;hits.push({land:l.id,p:x.p,good,q})}}
 /* the gravedigger digs up a bone, once a round, when a roll pays them nothing */
 s.P.forEach((x,p)=>{if(x.hero===4&&s.pity[p]!==s.round&&!hits.some(h=>h.p===p)){s.pity[p]=s.round;x.goods[3]+=K.pity;pity.push(p)}});
 return{hits,pity}}
/* omens: pay, turn over the top card, then resolve it. Every effect comes back as moves of cards: from (-1 is the bank), to (-1 is the bank), good, number */
const canDraw=(s,p)=>!s.drew&&can(s,p,'omen');
function draw1(s,p){cost(s,p,'omen').forEach((c,i)=>s.P[p].goods[i]-=c);if(!s.deck.length)s.deck=shuffle(s,OMENS.flatMap((o,i)=>Array(o.q).fill(i)));s.drew=true;return s.open=s.deck.pop()}
const targets=(s,p)=>s.P.map((_,q)=>q).filter(q=>q!==p&&q>=0&&!is(s,q,2)&&total(s.P[q].goods)>0);
function omen(s,p,to){const c=s.open,mv=[],take=(q,k,dest)=>{for(let i=0;i<k;i++){const G=s.P[q].goods,m=G.indexOf(Math.max(...G));if(!G[m])return;G[m]--;if(dest>=0)s.P[dest].goods[m]++;mv.push({from:q,to:dest,g:m,n:1})}},gain=(g,n)=>{s.P[p].goods[g]+=n;mv.push({from:-1,to:p,g,n})};s.open=null;
 if(c===0)s.P[p].guards++;
 if(c===1){const g=s.P.map(x=>x.guards),lo=Math.min(...g);g.forEach((n,q)=>{if(n===lo&&!is(s,q,2))take(q,2,-1)})}
 if(c===2){const T=targets(s,p);if(!T.includes(to))to=T.sort((a,b)=>score(s,b)-score(s,a)||total(s.P[b].goods)-total(s.P[a].goods))[0];if(to!==undefined)take(to,1,p)}
 if(c===3)for(const q of targets(s,p))take(q,1,p);
 if(c===4)for(let g=0;g<4;g++)gain(g,1);
 if(c===5)s.P[p].free++;
 /* the highwayman and the woodsman gain something whenever they draw */
 if(is(s,p,0)){const q=targets(s,p).sort((a,b)=>total(s.P[b].goods)-total(s.P[a].goods))[0];if(q!==undefined)take(q,K.bite,p)}
 if(is(s,p,1))gain(0,K.howl);
 return mv}
function build(s,p,w,at){cost(s,p,w).forEach((c,i)=>s.P[p].goods[i]-=c);if(w==='path'){s.link[at]=p;if(s.P[p].free)s.P[p].free--}if(w==='village')s.site[at]={p,town:false};if(w==='town')s.site[at].town=true;if(score(s,p)>=GOAL)s.last=true}
function trade(s,p,q,give,n,get,m=1){const a=[0,0,0,0],b=[0,0,0,0];a[give]=n;b[get]=m;swap(s,p,q,a,b)}
/* the travelling merchant takes any 3 cards for 1 (2 for the peddler), and 2 more for a good that somebody else collects the most of */
const merchantOpen=(s,p,g)=>{const w=guild(s,g);return w<0||w===p},fee=(s,p,g)=>(is(s,p,3)?K.fee:3)+(merchantOpen(s,p,g)?0:2);
/* pay the merchant for one card out of whatever is most plentiful; returns what was paid, or null if there is not enough to spare */
function merchant(s,p,get,spare){const n=fee(s,p,get),left=spare.map(x=>Math.max(0,x)),pay=[0,0,0,0];if(total(left)<n)return null;for(let k=0;k<n;k++){const i=left.indexOf(Math.max(...left));left[i]--;pay[i]++}for(let i=0;i<4;i++)s.P[p].goods[i]-=pay[i];s.P[p].goods[get]++;return pay}
const merchantAsks=(s,p,get)=>get.reduce((a,n,g)=>a+n*fee(s,p,g),0),merchantTakes=(s,p,give,get)=>total(get)>0&&total(give)===merchantAsks(s,p,get);
function merchantSwap(s,p,give,get){for(let i=0;i<4;i++)s.P[p].goods[i]+=get[i]-give[i]}
/* the moor is full once there is nowhere left for a village and every village is a castle, so nobody can score by building any more */
const full=s=>!s.site.some((x,i)=>x?!x.town:roomy(s,i));
function endTurn(s){if(full(s))s.last=true;s.turn=(s.turn+1)%s.n;s.rolled=false;s.drew=false;if(s.turn===s.first){/* the Long Night also falls by itself after round 20, in case the last few spots can't be reached */if(s.last||s.round>=20)s.over=true;else s.round++}}
/* the Long Night: three awards, shared if tied */
function festival(s){const A=[['Farthest road',s.P.map((_,p)=>longest(s,p))],['Strongest guard',s.P.map(x=>x.guards)],['Sharpest trader',s.P.map(x=>x.trades)]].map(([name,v])=>{const m=Math.max(...v),w=m>0?v.map((x,i)=>x===m?i:-1).filter(i=>i>=0):[];return{name,v,w,pts:w.length===1?AWARD:1}});
 const total=s.P.map((_,p)=>score(s,p)+A.reduce((a,x)=>a+(x.w.includes(p)?x.pts:0),0)),m=Math.max(...total);
 let top=total.map((x,i)=>x===m?i:-1).filter(i=>i>=0);const sum=p=>s.P[p].goods.reduce((a,b)=>a+b,0);top.sort((a,b)=>sum(b)-sum(a));return{awards:A,total,winner:top[0]}}

/* ---------- computer players ---------- */
function goal(s,p){const LINKS=at(s).links,NEAR=at(s).near,G=s.P[p].goods,out=[],inc=income(s,p),r=reach(s,p);
 const add=(w,at,v)=>{const miss=cost(s,p,w).reduce((a,c,i)=>a+Math.max(0,c-G[i]),0);out.push({w,at,v,miss,score:v/(1+.45*miss)})};
 const val=i=>NEAR[i].reduce((a,l)=>{const g=s.good[l];return a+(inc[g]?.35:.75)},0);
 const vs=spots(s,p,'village');for(const i of vs)add('village',i,1.6+val(i)*.5);
 for(const i of spots(s,p,'town'))add('town',i,1.5+NEAR[i].length*.3);
 const L=longest(s,p),most=Math.max(...s.P.map((_,q)=>q===p?0:longest(s,q)));
 for(const i of spots(s,p,'path')){const k=LINKS[i];let v=0;/* a village spot is at least two roads off, so look one road further too */for(const e of[k.a,k.b])if(!r.has(e))for(const[t,f]of[[e,1],...at(s).next[e].map(x=>[x,.6])])if(!r.has(t)&&roomy(s,t))v=Math.max(v,f*(1+val(t)*.5)*(vs.length?.45:1));if(L<=most){s.link[i]=p;if(longest(s,p)>L)v+=.35;s.link[i]=-1}if(v>.2)add('path',i,v)}
 const gm=Math.max(...s.P.map((x,q)=>q===p?0:x.guards)),me=s.P[p].guards;if(!s.drew)add('omen',0,me<=gm?1.05:.6);
 return out.sort((a,b)=>b.score-a.score)}
/* what a swap is worth to player q: positive means they come out ahead. give and get are amounts of all four goods, seen from the asker. */
const wants=(s,q)=>cost(s,q,(goal(s,q)[0]||{w:'village'}).w);
function gainFor(s,q,from,give,get,c){const G=[...s.P[q].goods];let v=score(s,from)-score(s,q)>=3?-.5:0;
 for(let i=0;i<4;i++){for(let k=0;k<get[i];k++){v-=G[i]<=c[i]?1.7:Math.max(.5,1.05-.1*(G[i]-c[i]));G[i]--}for(let k=0;k<give[i];k++){v+=G[i]<c[i]?1.6:Math.max(.45,1-.12*(G[i]-c[i]));G[i]++}}return v}
const willing=(s,q,from)=>!(s.last&&score(s,from)>=score(s,q)+2);
/* the answer to a mixed offer: {ok}, {no:reason}, or {want}: the smallest extra payment that would settle it */
function answer(s,q,from,give,get,keep){if(get.some((n,i)=>n>s.P[q].goods[i]))return{no:'short'};if(!willing(s,q,from))return{no:'refuse'};const c=wants(s,q);if(gainFor(s,q,from,give,get,c)>=0)return{ok:true};
 const H=s.P[from].goods.map((n,i)=>get[i]?0:Math.max(0,n-give[i]-(keep?keep[i]:0))),opts=[];for(let a=0;a<=Math.min(5,H[0]);a++)for(let b=0;b<=Math.min(5-a,H[1]);b++)for(let d=0;d<=Math.min(5-a-b,H[2]);d++)for(let e=0;e<=Math.min(5-a-b-d,H[3]);e++){const x=[a,b,d,e],k=a+b+d+e;if(!k)continue;const w=give.map((n,i)=>n+x[i]);if(gainFor(s,q,from,w,get,c)>=0)opts.push({w,k,left:Math.min(...H.map((n,i)=>x[i]?n-x[i]:9))})}
 opts.sort((x,y)=>x.k-y.k||y.left-x.left);return opts[0]?{want:opts[0].w}:{no:'refuse'}}
/* how many of one good this player asks for one of another (0 = will not trade) */
function price(s,q,from,give,get){if(s.P[q].goods[get]<1||give===get||!willing(s,q,from))return 0;const c=wants(s,q),a=[0,0,0,0],b=[0,0,0,0];b[get]=1;for(let n=1;n<=3;n++){a[give]=n;if(gainFor(s,q,from,a,b,c)>=0)return n}return 0}
/* the Sharpest trader award counts every card that changes hands */
function swap(s,p,q,give,get){const A=s.P[p],B=s.P[q],n=total(give)+total(get);for(let i=0;i<4;i++){A.goods[i]+=get[i]-give[i];B.goods[i]+=give[i]-get[i]}A.trades+=n;B.trades+=n}
function* botTurn(s,p){/* relaxed rivals plan fewer deals and at most three builds a turn */
 const G=s.P[p].goods,tried=new Set(),easy=s.P[p].easy,asks=easy?1:3;let asked=0,built=0;
 for(let t=0;t<40;t++){if(easy&&built>=(total(G)>=12?4:1))break;const gs=goal(s,p),g=gs[0];if(!g)break;const ok=gs.find(x=>!x.miss&&x.score>=g.score*.75)||(!easy&&total(G)>=10?gs.find(x=>!x.miss):0);
  if(ok&&ok.w==='omen'){const card=draw1(s,p);yield{type:'draw',card};const mv=omen(s,p);yield{type:'omen',card,mv};continue}
  if(ok){built++;build(s,p,ok.w,ok.at);yield{type:'build',w:ok.w,at:ok.at};continue}
  /* look for what is missing: ask the others first, then the merchant, one kind of plan at a time */
  let done=false;const plans=[...new Map(gs.filter(x=>x.miss).map(x=>[x.w,x])).values()].slice(0,3);
  for(const x of plans){const c=cost(s,p,x.w),spare=c.map((n,i)=>G[i]-n),order=[0,1,2,3].filter(i=>spare[i]>0).sort((a,b)=>spare[b]-spare[a]),give=order[0];if(give===undefined)continue;
   for(const get of[0,1,2,3].filter(i=>spare[i]<0)){
    if(asked<asks&&!tried.has(get)){asked++;tried.add(get);const want=spare[give]>=4?2:1,ans=yield{type:'offer',give,n:want,get};let best=-1,bn=9;
     for(let q=0;q<s.n;q++)if(q!==p){const n=ans&&ans[q]!==undefined?ans[q]:price(s,q,p,give,get);if(n&&n<=Math.min(3,spare[give])&&n<bn){best=q;bn=n}}
     if(best>=0){trade(s,p,best,give,bn,get);tried.delete(get);yield{type:'trade',q:best,give,n:bn,get};done=true;break}}
    if(total(spare.map(x=>Math.max(0,x)))>=fee(s,p,get)+(easy?4:0)){const pay=merchant(s,p,get,spare);yield{type:'merchant',pay,get};done=true;break}}
   if(done)break}
  if(!done)break}}
