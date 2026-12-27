 /* ---------- living lands: trees sway, silver glints, nightshade breathes and mist creeps, and all of it surges when a land pays out ---------- */
 const POWER=new Float32Array(48),uT={value:0},uP={value:POWER},stir={value:calm?0:1};
 /* what each kind of scenery does in the vertex shader. pw is how strongly its land is paying out, y its height, sd a different number for each piece */
 const MOVES={wood:'float gust=sin(time*1.1+sd.x*.8)*.6+sin(time*2.3+sd.y*1.3)*.3;transformed.x+=(gust*.055+sin(time*19.+sd.x*3.)*.07*pw)*y*y*stir;transformed.z+=(sin(time*1.6+sd.y)*.03+cos(time*17.+sd.y*3.)*.05*pw)*y*y*stir;transformed.y*=1.+.14*pw;',
  bush:'float puff1=1.+.035*sin(time*1.4+sd.x*2.)*stir+.3*pw;transformed*=puff1;transformed.x+=sin(time*2.1+sd.y*2.)*.03*y*stir;',rock:'transformed.y*=1.+.16*pw*(1.+.3*sin(time*26.+sd.x*5.)*stir);',still:'transformed.y*=1.+.07*pw;'},
  LIGHT={wood:'vec3(.1,.55,.45)*vPw*(.16+diffuseColor.b*2.)',bush:'(vec3(.4,.05,.45)*vPw+diffuseColor.rgb*vPw*.7)',rock:'vec3(.6,.72,1.)*(vPw*.26+.5*pow(max(0.,sin(vAt.x*1.7+vAt.y*2.6+vAt.z*1.3-time*1.15)),40.))',still:'diffuseColor.rgb*vPw*1.3'};
 const alive=(mt,kind)=>{if(mt.userData.kind)return mt;mt.userData.kind=kind;const was=mt.onBeforeCompile,key=mt.customProgramCacheKey();mt.customProgramCacheKey=()=>key+'~'+kind;
  mt.onBeforeCompile=(q,r)=>{was.call(mt,q,r);Object.assign(q.uniforms,{time:uT,power:uP,stir});
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float time,stir,power[48];attribute float aLand;varying float vPw;varying vec3 vAt;').replace('#include <begin_vertex>',`#include <begin_vertex>
float pw=power[int(aLand+.5)];vPw=pw;float y=max(0.,position.y);vec2 sd=instanceMatrix[3].xz;${MOVES[kind]}vAt=(instanceMatrix*vec4(transformed,1.)).xyz;`);
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float time;varying float vPw;varying vec3 vAt;').replace('#include <lights_physical_fragment>',`totalEmissiveRadiance+=${LIGHT[kind]};\n#include <lights_physical_fragment>`)};return mt},
 /* the same shape again, with a note on every piece of which land it stands on */
 onLand=(g,ids)=>{const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.boundingSphere=g.boundingSphere;o.setAttribute('aLand',new T.InstancedBufferAttribute(Float32Array.from(ids),1));return o};
 /* one sheet of moving light laid over every land: drawn once, a different pattern for each resource */
 const aura=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:uT,power:uP,dim:{value:1}},
  vertexShader:'attribute vec4 at;attribute vec2 pl;uniform float power[48];varying vec4 a;varying vec2 w;varying float g,pw;void main(){a=at;w=position.xz;g=pl.x;pw=power[int(pl.y+.5)];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec4 a;varying vec2 w;varying float g,pw;uniform float time,dim;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=min(a.xy,1.-a.xy);float e=smoothstep(.03,.2,min(u.x,u.y)),d=length(a.zw);vec3 c,t;
if(g<.5){t=vec3(.12,.75,.6);float n=n1(w*1.5+vec2(time*.22,time*.1))*n1(w*2.9-vec2(time*.16,-time*.2));c=t*smoothstep(.26,.55,n)*.42;}
else if(g<1.5){t=vec3(.55,.7,1.);float r=1.-abs(n1(w*1.35+3.)*2.-1.),s=1.-abs(n1(w*2.6+9.)*2.-1.);c=t*(pow(r,14.)+.6*pow(s,18.))*(.12+.95*pow(.5+.5*sin(time*1.2-d*2.6+w.x*.7),4.));}
else if(g<2.5){t=vec3(.85,.16,.8);float n=n1(w*1.8+time*.12);c=t*pow(.5+.5*sin(d*5.-time*1.1+n*5.),3.)*.26;}
else{t=vec3(.22,.95,.5);float n=n1(w*1.1+vec2(time*.2,-time*.08))*.6+n1(w*2.3-vec2(time*.14,time*.06))*.4;c=t*smoothstep(.42,.8,n)*.4;}
float q=(d-(1.-pw)*2.4)*4.;c+=t*pw*(1.7*exp(-q*q)+.35);gl_FragColor=vec4(c*e*dim,1.);}`});
 const TILE=6;function auraOf(S,s1){const P=[],A=[],L=[],I=[];lands.forEach((l,i)=>{const c=l.sites.map(j=>SITE[j]),[X,Z]=LC[i],b=P.length/3;
   for(let j=0;j<=TILE;j++)for(let k=0;k<=TILE;k++){const u=k/TILE,v=j/TILE,m=n=>(c[0][n]*(1-u)+c[1][n]*u)*(1-v)+(c[3][n]*(1-u)+c[2][n]*u)*v,x=m(0),z=m(1);P.push(x,h(x,z)+.045,z);A.push(u,v,x-X,z-Z);L.push(S.good[l.id],i)}
   for(let j=0;j<TILE;j++)for(let k=0;k<TILE;k++){const q=b+j*(TILE+1)+k;I.push(q,q+1,q+TILE+1,q+1,q+TILE+2,q+TILE+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('at',new T.Float32BufferAttribute(A,4));g.setAttribute('pl',new T.Float32BufferAttribute(L,2));g.setIndex(I);aura.side=T.DoubleSide;const o=new T.Mesh(g,aura);o.renderOrder=1;s1.add(o)}
 /* the air over each land: falling leaves, sparks of silver, drifting petals, ghost lights */
 const inLand=i=>{const c=lands[i].sites.map(j=>SITE[j]),[X,Z]=LC[i],a=c[Math.random()*4|0],r=Math.random()*.75;return[X+(a[0]-X)*r+(Math.random()-.5)*.6,Z+(a[1]-Z)*r+(Math.random()-.5)*.6]},rr=k=>(Math.random()-.5)*k;
 const AIR=[(x,y,z)=>mote(x,y+1.7,z,Math.random()<.5?'#4fd0d8':'#3f9a7c',[rr(.5)+.15,-.45,rr(.4)],{g:0,l:2.6,s:.13,a:.75}),(x,y,z)=>mote(x,y+.3+Math.random()*.6,z,'#dfe9ff',[0,.12,0],{g:0,l:.8,s:.17}),(x,y,z)=>mote(x,y+.4,z,Math.random()<.6?'#ff7ae0':'#b56cff',[rr(.5),.42,rr(.5)],{g:-.12,l:2.8,s:.12,a:.85}),(x,y,z)=>mote(x,y+.15,z,Math.random()<.5?'#6dffb0':'#3fbf86',[rr(.2),.3,rr(.2)],{g:0,l:2.6,s:.34,f:.6,a:.28})];
 /* a land that pays out: leaves whirl up, silver flies like sparks from an anvil, petals spiral, and spirits climb out of the graves */
 const SURGE=[(x,y,z)=>{for(let k=0;k<30;k++){const a=k*.42,r=.3+k*.035;mote(x+Math.cos(a)*r,y+.3+k*.03,z+Math.sin(a)*r,k%3?'#58dce0':'#8affc8',[-Math.sin(a)*1.7,1.1+Math.random()*1.3,Math.cos(a)*1.7],{g:-.9,l:1.5,s:.17})}},
  (x,y,z)=>{for(let k=0;k<34;k++){const a=Math.random()*6.283,r=.5+Math.random()*1.6;mote(x+rr(.8),y+.4,z+rr(.8),k%4?'#e6eeff':'#8fb4ff',[Math.cos(a)*r,2.4+Math.random()*2.6,Math.sin(a)*r],{g:-5.5,l:1.1,s:.13+Math.random()*.1})}},
  (x,y,z)=>{for(let k=0;k<36;k++){const a=k*.7,r=.2+k*.03;mote(x+Math.cos(a)*r,y+.25,z+Math.sin(a)*r,k%2?'#ff7ae0':'#c08aff',[-Math.sin(a)*1.1+Math.cos(a)*.5,1.2+k*.03,Math.cos(a)*1.1+Math.sin(a)*.5],{g:-.75,l:2.1,s:.15})}},
  (x,y,z)=>{for(let k=0;k<5;k++)for(let j=0;j<6;j++)mote(x+(k-2)*.42+rr(.1),y+.1-j*.13,z+rr(1),j?'#58e69a':'#d8ffe6',[Math.sin(k*2+j)*.18,1.15+k%3*.22,0],{g:0,l:1.9,s:.5-j*.06,a:.5-j*.05,f:.4})}];
 const surge=i=>{const[x,z]=LC[i],g=S0.good[lands[i].id];POWER[i]=1;if(calm)return burst(x,.2,z,[GLOW[g],'#fff'],6);SURGE[g](x,h(x,z),z)};
 let airT=0,smokeT1=0;still.push(t=>{const dt=Math.min(.1,Math.max(0,t-uT.value));uT.value=t;aura.uniforms.dim.value=.75+.35*dusk;for(let i=0;i<48;i++)if(POWER[i]>0)POWER[i]=Math.max(0,POWER[i]-(calm?.05:dt*.62));if(calm||!S0||!lands.length)return;
  if((airT-=dt)<0){airT=lite?.16:.07;const i=Math.random()*lands.length|0,[x,z]=inLand(i);AIR[S0.good[lands[i].id]](x,h(x,z),z)}
  if((smokeT1-=dt)<0){smokeT1=.22;for(const e of sight)if(e.n==='hut'&&e.up>.9&&Math.random()<.5)mote(e.x+.12,h(e.x,e.z)+e.k*.98,e.z-.1,'#6b6880',[.12,.42,.03],{g:0,l:2.2,s:.26,f:1.4,a:.24})}});
