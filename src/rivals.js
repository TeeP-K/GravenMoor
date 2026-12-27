/* ---------- the rivals lean in: a face at the edge of the screen with something to say ---------- */
const SAYS=[
 {sore:['You robbed me? Bold. I’ll remember it.'],gloat:['Try to keep up.'],envy:['Enjoy the view while it lasts.'],awe:['You faced that thing? Mad.']},
 {sore:['That was my winter you took.'],gloat:['Slow and steady fells the tree.'],envy:['Hmph. Don’t get comfortable.'],awe:['Good arm on you.']},
 {sore:['You’ll answer for that.'],gloat:['Stay behind me. Far behind.'],envy:['I’m watching you.'],awe:['A clean kill would be better. Still, well done.']},
 {sore:['Thief! My prices just went up.'],gloat:['Business is booming, dear.'],envy:['Lucky you. For now.'],awe:['I’d pay good coin for that antler.']},
 {sore:['I’ve a plot with your name on it.'],gloat:['I always come out on top. Of the soil.'],envy:['Pride. Seen where it ends.'],awe:['And here I had my shovel ready.']},
 {sore:['Put it back. No? Then we’re done being friendly.'],gloat:['Built better. Simple as that.'],envy:['Tall walls. Shallow footings.'],awe:['Solid work, that.']},
 {sore:['The road is long, and so is my memory.'],gloat:['I know a shortcut.'],envy:['Every road turns, you know.'],awe:['They’ll tell that one on the road.']},
 {sore:['I foresaw this. I am still cross.'],gloat:['It was always going to be me.'],envy:['The cards say it won’t last.'],awe:['Even I did not see that coming.']}];
let leanT=0;
function lean(p,k,sure){if(!p||!S||S.over||scene||S.P[p]?.name||!$('sheet').hidden)return false;const now=Date.now();if(!sure&&now-leanT<14000*pace())return false;leanT=now;const h=S.P[p].hero,l=SAYS[h][k];$('lean')?.remove();
 const d=document.createElement('div');d.id='lean';d.className=k+(p===3?' right':'');d.style.setProperty('--c',col(p));d.style.setProperty('--b',Math.round(innerHeight-$('bot').getBoundingClientRect().top)+'px');d.innerHTML=`<img src="art/s${h}.webp" alt="" onerror="this.remove()"><p><b>${F(p).n}</b>${l[Math.random()*l.length|0]}</p>`;$('tags').append(d);setTimeout(()=>d.remove(),3300);
 V?.react(p,k);sfx(k==='sore'?'grumble':'lean');mood[p]=k==='gloat'?1:0;return true}
/* cards taken from a rival: they sulk, and for two rounds they ask you for more in a trade */
const sulk=mv=>{const q=mv.find(m=>m.from>0&&m.to===0&&!S.P[m.from].name)?.from;if(q)setTimeout(()=>lean(q,'sore',true),1300*pace())};
const isSore=q=>S.P[q].sore?.p===0&&S.P[q].sore.till>=S.round;
