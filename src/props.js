 /* ---------- the things the evening left on the table: tankards, a purse, a dagger through a letter, iron candlesticks, and stools round it ----------
    They come from art/props.json after the page has opened, so they never hold up the start. Until then, or offline, the table is just barer */
 const PROP={},COIN=new T.CylinderGeometry(.36,.36,.1,12);let dressed=null;
 const paper=canv(256,180,c=>{c.fillStyle='#dcc797';c.fillRect(0,0,256,180);c.strokeStyle='#6b4a2a';c.lineWidth=3;for(let i=0;i<8;i++){c.beginPath();c.moveTo(24,28+i*17);for(let x=24;x<(i===7?120:228);x+=9)c.lineTo(x,28+i*17+(hash(x,i)-.5)*8);c.stroke()}c.strokeStyle='rgba(90,50,20,.45)';c.lineWidth=10;c.strokeRect(0,0,256,180)}),sheet1=new T.MeshStandardMaterial({map:paper,roughness:.9});
 /* how bright each painted texture stands under the tavern's light */
 const TINT={tankard:1.9,candlestick:2.2,pouch:1.5,dagger:2.3},propMat=n=>PROP[n].mat??=new T.MeshStandardMaterial({map:PROP[n].t,color:n==='stool'?new T.Color(.95,1.08,1.05):new T.Color(1,1,1).multiplyScalar(TINT[n]),...n==='dagger'&&{emissive:'#fff',emissiveMap:PROP[n].t,emissiveIntensity:.3},roughness:n==='dagger'?.42:.72,metalness:n==='dagger'?.25:0,side:T.DoubleSide});
 /* one draw for all copies of a piece. at: [x, y, z, turn, size, tilt] */
 const place=(g,m,at,par,shade=true)=>{const o=new T.InstancedMesh(g,m,at.length),d=new T.Object3D();d.rotation.order='YXZ';at.forEach(([x,y,z,ry=0,k=1,rz=0,rx=0],i)=>{d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.setScalar(k);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=shade;o.receiveShadow=true;par.add(o);return o};
 /* where everything goes, worked out from the size of this game's board. The middle of each rival's edge stays clear for their hands */
 const spots=()=>{const X=W/2,Z=D/2,tw=W+17,td=D+12.5;return{
  tankard:[[-X-3.3,-Z*.86-.4,2.6,2.75],[X+5.1,Z*.74,.4,2.7],[-X-5.1,Z*.7,3.6,2.6],[X*.62+1.2,-Z-2.6,.9,2.6]],
  pouch:[-X-5,Z*.36],letter:[X*.1+.6,-Z-2.55],
  stool:[[-tw/2-1.7,-td*.12,1.57],[-8.6,-td/2-1.7,0],[tw/2+1.7,-td*.12,-1.57],[-tw/2-3.6,td*.27,.7],[tw/2+3.5,td*.24,2.2],[-tw*.22,td/2+4.8,.3],[tw*.2,td/2+4.6,1.1],[tw*.24,-td/2-3,2.7]]}};
 function dress(){if(dressed)inn?.remove(dressed);if(!inn||!PROP.stool)return;const g=dressed=new T.Group(),q=spots();inn.add(g);
  place(PROP.tankard.g,propMat('tankard'),q.tankard.map(([x,z,r,k])=>[x,TY,z,r,k]),g);
  /* seat height sits under the seated figures; nothing down there needs a shadow of its own */
  place(PROP.stool.g,propMat('stool'),q.stool.map(([x,z,r])=>[x,TY-10,z,r,6.5]),g,false);
  /* the purse, heaped with coins, and a few more spilled beside it */
  {const[x,z]=q.pouch,k=2.7,c=[];const o=mesh(PROP.pouch.g,propMat('pouch'),g,x,TY,z);o.scale.setScalar(k);o.rotation.y=.5;
   for(let i=0;i<13;i++){const a=i*2.4,r=.17*Math.sqrt(i);c.push([x+r*Math.cos(a),TY+k*.69-r*.12+hash(i,4)*.1,z+r*Math.sin(a),0,.95,(hash(i,1)-.5)*.9,(hash(i,2)-.5)*.9])}
   for(let i=0;i<5;i++)c.push([x+1.95,TY+.06+i*.105,z-.5,0,1]);for(let i=0;i<8;i++)c.push([x+1.2+hash(i,1)*1.7,TY+.06+(i%3)*.07,z+.55+hash(i,2)*1.5,0,1,i%3*.12]);
   place(COIN,brass,c,g)}
  /* a letter under a wax seal, pinned to the table by a dagger that leans away from the board */
  {const[x,z]=q.letter,a=mesh(new T.PlaneGeometry(4.1,2.9),sheet1,g,x,TY+.04,z);a.rotation.set(-Math.PI/2,0,.16);mesh(cyl(.3,.34,.12,12),MM('#a3141f'),g,x+1.35,TY+.1,z+.6);
   const k=4.3,t=-.5,sunk=.13*k,o=mesh(PROP.dagger.g,propMat('dagger'),g,x-.55+Math.sin(t)*sunk,TY-Math.cos(t)*sunk,z-.35);o.scale.setScalar(k);o.rotation.set(-.16,0,t)}
  R.shadowMap.needsUpdate=true}
 /* an iron candlestick among the loose candles. Its candle burns down and goes out with the rest */
 const PAN=.86,holder=(x,z,H,ry)=>{if(!PROP.candlestick)return false;const k=2.35,o=mesh(PROP.candlestick.g,propMat('candlestick'),props,x,TY,z);o.scale.setScalar(k);o.rotation.y=ry;o.userData.lit=1;const y=-1.12+k*PAN,c=mesh(cyl(.25,.31,H,12),wax,props,x,y+H/2,z);c.userData.lit=1;wick(x,y+H,z,1.05);flames[flames.length-1][5]=[c,H,y];return true};
 fetch('art/props.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async d=>{await Promise.all(Object.entries(d).map(async([n,m])=>{PROP[n]=await unpack(m)}));if(inn){dress();lights();R.shadowMap.needsUpdate=true}}).catch(()=>{});
