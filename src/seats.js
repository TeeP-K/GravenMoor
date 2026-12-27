 /* ---------- your rivals sit round the table. They sit there in 3D and move like people. A painted figure that turns with you stands in until the 3D one has loaded ----------
    Each figure is one still mesh cut off at the hips, so its bones are made here. Measures are in the model's own units: 1 tall, facing z, hands resting at y=0 */
 const sit=[],faces={},/* each figure's own build. head: height where the head takes over; neck: the chin and beard in front of the collar (from y, to y, half width); arm: where the sleeves leave the body; fore: how far forward the forearms start;
    sh, el, wr: shoulder, elbow and wrist of the right side; coat: the colour below the table edge; up: how far the hands rest above the foot of the model; veil: cloth hangs behind the arms and stays there */
 FIG=['silas','garrick','vale','esme','osric','bram','isolde','agnes'],BUILD={
  silas:{head:[.64,.67],neck:[.5,.57,.085],arm:[.2,.29],fore:[.075,.115],sh:[.29,.42],el:[.4,.12],wr:[.21,.14],coat:'#0e0f16'},
  garrick:{head:[.655,.68],neck:[.47,.53,.11],arm:[.27,.34],fore:[.13,.16],sh:[.34,.42],el:[.43,.12],wr:[.3,.14],coat:'#33260f'},
  vale:{head:[.67,.7],neck:[.52,.58,.1],arm:[.26,.32],fore:[.13,.16],sh:[.31,.42],el:[.42,.12],wr:[.29,.14],coat:'#24150b'},
  esme:{head:[.56,.62],arm:[.2,.27],fore:[.15,.17],sh:[.27,.42],el:[.38,.1],wr:[.2,.12],coat:'#1c1a1a'},
  osric:{head:[.6,.66],neck:[.38,.5,.09],arm:[.24,.3],fore:[.13,.16],sh:[.31,.42],el:[.42,.12],wr:[.24,.13],coat:'#17130f'},
  bram:{head:[.63,.67],neck:[.5,.57,.1],arm:[.24,.3],fore:[.075,.115],sh:[.32,.43],el:[.43,.14],wr:[.29,.13],coat:'#2e180c'},
  isolde:{head:[.53,.585],arm:[.19,.27],fore:[.15,.18],sh:[.26,.42],el:[.37,.12],wr:[.2,.14],coat:'#0b0f12'},
  agnes:{head:[.48,.72],neck:[.6,.64,.1],arm:[.19,.25],fore:[.13,.15],sh:[.25,.46],el:[.32,.24],wr:[.27,.23],coat:'#5b4c63',up:.09,veil:1}},figures={},BIG=10.2;
 const figure=h=>figures[h]??=fetch(`art/${FIG[h]}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(async d=>{const m=Object.values(d)[0],by=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer),g=new T.BufferGeometry(),im=new Image;im.src=m.t;await im.decode();
   for(const[k,b,A,n]of[['position',m.p,Int16Array,3],['normal',m.n,Int8Array,3],['uv',m.u,Uint16Array,2]])g.setAttribute(k,new T.BufferAttribute(by(b,A),n,true));g.setIndex(new T.BufferAttribute(by(m.i,Uint16Array),1));
   const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;
   /* which bone pulls on which part: 0 hips, 1 chest, 2 head, then upper arm, forearm and hand for each side */
   const c=BUILD[FIG[h]],up=c.up||0,[ex,ey]=c.el,[wx,wy]=c.wr,/* how far a point is from the line through the forearm and hand */far=(x,y,z)=>{const a=wx-ex,b=wy-ey,e=.2,k=Math.max(0,(a*(x-ex)+b*(y-ey)+e*(z+.03))/(a*a+b*b+e*e));return k>1?0:Math.hypot(x-ex-a*k,y-ey-b*k,z+.03-e*k)},p=g.attributes.position,si=new Uint8Array(p.count*4),sw=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=Math.abs(x),s=x>0?3:0,w={0:1},pull=(b,k)=>{if(k<=0)return;for(const j in w)w[j]*=1-k;w[b]=(w[b]||0)+k};
    pull(1,sm(y,.06,.36));pull(2,Math.max(sm(y,...c.head),c.neck?sm(y,c.neck[0],c.neck[1])*(1-sm(X,c.neck[2],c.neck[2]+.03))*sm(z,-.17,-.12):0));
    const low=1-sm(y,.2+up,.27+up);pull(3+s,sm(X,...c.arm)*(1-sm(y,.38,.52))*(c.veil?sm(z,-.05,0):1));pull(4+s,Math.max(sm(X,c.arm[0],c.arm[0]+.06)*sm(z,-.04,.08),sm(z,...c.fore))*low*(1-sm(far(X,y,z),.1,.14)));pull(5+s,sm(z,.15,.21)*low);
    Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([j,k],n)=>{si[i*4+n]=+j;sw[i*4+n]=k})}
   g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
   /* a sleeve and the coat behind it came out as one skin. Lift both arms once: whatever stretches between the two would show as a web, so a second skin leaves it out. It is worn only while an arm is up */
   const{rig,B,o}=person({g,t,c});for(const k of[3,6]){B[k].rotation.x=-.9;B[k+1].rotation.x=-.75}rig.updateMatrixWorld(true);const a=[],b=[];for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i);a.push(v);b.push(o.applyBoneTransform(i,v.clone()))}
   const ix=g.index.array,keep=[],torn=(i,j)=>{const l=b[i].distanceTo(b[j]);return l>.045&&l>2.1*a[i].distanceTo(a[j])};for(let i=0;i<ix.length;i+=3){const[u,v,w]=[ix[i],ix[i+1],ix[i+2]];if(!torn(u,v)&&!torn(v,w)&&!torn(w,u))keep.push(u,v,w)}const cut=new T.BufferGeometry();for(const k in g.attributes)cut.setAttribute(k,g.attributes[k]);cut.setIndex(keep);return{g,t,c,cut}});
 const joints=({sh,el,wr})=>[[0,0,-.08],[0,.12,-.08],[0,.53,-.06],...[-1,1].flatMap(k=>[[k*sh[0],sh[1],-.07],[k*el[0],el[1],-.03],[k*wr[0],wr[1],.17]])],PARENT=[-1,0,1,1,3,4,1,6,7];
 const person=({g,t,c,cut})=>{const rig=new T.Group(),JOINT=joints(c),B=JOINT.map(()=>new T.Bone());JOINT.forEach((v,i)=>{const q=PARENT[i]<0?[0,0,0]:JOINT[PARENT[i]];B[i].position.set(v[0]-q[0],v[1]-q[1],v[2]-q[2]);(PARENT[i]<0?rig:B[PARENT[i]]).add(B[i])});
  const mt=new T.MeshStandardMaterial({map:t,color:new T.Color(2.2,2.1,2.05),roughness:.62,side:T.DoubleSide});mt.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.8);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.42;')};
  const o=new T.SkinnedMesh(g,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;rig.add(o);rig.updateMatrixWorld(true);o.bind(new T.Skeleton(B),o.matrixWorld);
  /* the coat runs on below the table edge, down to the seat */
  const lap=new T.Mesh(new T.CylinderGeometry(.2,.25,.4,14),new T.MeshStandardMaterial({color:c.coat,roughness:.9}));lap.scale.z=.72;lap.position.set(0,-.17,-.09);rig.add(lap);rig.scale.setScalar(BIG);return{rig,B,c,o,g,cut,lap}};
 function sitDown(S){for(const o of sit.splice(0)){s.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();if(o.fig){const f=o.fig;s.remove(f.rig);f.o.skeleton.dispose();f.o.material.dispose();f.lap.geometry.dispose();f.lap.material.dispose()}}const tw=W+17,td=D+12.5,load=new T.TextureLoader();
  S.P.forEach((x,p)=>{if(!p)return;const t=faces[x.hero]??=load.load(`art/s${x.hero}.webp`,t=>{t.colorSpace=T.SRGBColorSpace},undefined,()=>{}),m=new T.Mesh(new T.PlaneGeometry(10.5,10.5),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02,depthWrite:false}));const at=[[-tw/2-1.6,-td*.12],[-8.6,-td/2-1.2],[tw/2+1.6,-td*.12]][p-1];m.renderOrder=2;s.add(m);
   const q={m,at,p,lean:0,up:0,rage:0,o:p*2.1,k:'',u:0,look:[0,0],to:[0,0],next:0,edge:[[-tw/2-.55,at[1]],[at[0],-td/2-.55],[tw/2+.55,at[1]]][p-1],face:[Math.PI/2,0,-Math.PI/2][p-1]};sit.push(q);
   if(FIG[x.hero])figure(x.hero).then(d=>{if(!sit.includes(q))return;q.fig=person(d);m.visible=false;s.add(q.fig.rig);R.shadowMap.needsUpdate=true}).catch(()=>{delete figures[x.hero]})})}
 const react=(p,k)=>{const q=sit.find(o=>o.p===p);if(!q||calm)return;let hit=false;const m=q.mv=(q.mv||0)+1;q.k=k;play(q.fig?3600:3000,u=>{const e=Math.sin(Math.min(1,u*1.0)*Math.PI);if(m!==q.mv)return;q.u=u;q.lean=e;q.up=k==='gloat'?Math.abs(Math.sin(u*14))*.5*e:0;q.rage=k==='sore'?e:0;if(q.fig&&k==='sore'&&u>.3&&!hit){hit=true;jolt(.22);sfx('thump')}},()=>{if(m!==q.mv)return;q.lean=q.up=q.rage=0;q.k=''})};
 /* a seated person: breathing, looking from the board to you to the others, drumming fingers, and one gesture for each mood */
 const sway1=(q,t,dt)=>{const{rig,B}=q.fig,[hips,chest,head,a1,f1,h1,a2,f2,h2]=B,br=Math.sin(t*1.25+q.o),k=q.k,u=q.u,e=q.lean,bell=(a,b)=>{const v=(u-a)/(b-a);return v<=0||v>=1?0:Math.sin(v*Math.PI)};
  if(t>q.next){q.next=t+1.6+Math.random()*3.6;const r=Math.random(),you=Math.atan2(Math.sin(Math.atan2(cam.position.x-q.edge[0],cam.position.z-q.edge[1])-q.face),Math.cos(Math.atan2(cam.position.x-q.edge[0],cam.position.z-q.edge[1])-q.face));q.to=r<.45?[Math.max(-.75,Math.min(.75,you*.8)),-.12]:r<.8?[(Math.random()-.5)*.7,.24]:[(Math.random()-.5)*1.3,0];q.drum=Math.random()<.3?t+1.3:0}
  const f=1-Math.exp(-dt*4.2);q.look[0]+=(q.to[0]-q.look[0])*f;q.look[1]+=(q.to[1]-q.look[1])*f;
  rig.position.set(q.edge[0],TY+.03-(q.fig.c.up||0)*BIG,q.edge[1]);rig.rotation.y=q.face;
  const laugh=k==='gloat'?Math.sin(t*15)*.03*e:0,shakeNo=k==='sore'||k==='envy'?Math.sin(t*9)*.22*bell(.45,1):0,slam=k==='sore'?bell(.08,.34):0,lift=k==='awe'?e:0,brag=k==='gloat'?e:0;
  q.fig.o.geometry=slam>.12||lift>.12||brag>.12?q.fig.cut:q.fig.g;
  hips.rotation.set(.05*e*(k==='gloat'?-1:1.6),0,.012*Math.sin(t*.5+q.o));chest.rotation.set(.02*br+.16*e*(k==='gloat'?-.6:k==='awe'?-.2:1)+laugh,q.look[0]*.22,.015*Math.sin(t*.6+q.o));chest.scale.set(1+.006*br,1+.006*br,1+.012*br);
  head.rotation.set(q.look[1]*(1-e)-.016*br+(k==='gloat'?-.2*e:k==='sore'?.16*e:0)+laugh*1.5,q.look[0]*.78+shakeNo,.06*Math.sin(t*.43+q.o)+.12*brag);
  /* the arms stay on the table while the chest moves, unless a gesture lifts them */
  const drum=q.drum>t?Math.abs(Math.sin(t*13)):0,c=chest.rotation.x+hips.rotation.x;
  a1.rotation.set(-c-slam*.55-lift*.9,0,-.04*br*.5-lift*.25);f1.rotation.set(-slam*.9-lift*.75,0,0);h1.rotation.set(slam*.5+lift*.3,0,0);
  a2.rotation.set(-c-lift*.9-brag*.35,0,lift*.25+brag*.12);f2.rotation.set(-lift*.75-brag*1.05,brag*.3,0);h2.rotation.set(-drum*.16+lift*.3-brag*.35,0,brag*Math.sin(t*7)*.12);
  if(q.lean>0&&(tickN&3)===0)R.shadowMap.needsUpdate=true};
 let seatT=0;still.push(t=>{const dt=Math.min(.1,Math.max(0,t-seatT));seatT=t;for(const q of sit){if(q.fig){sway1(q,t,dt);continue}const[x,z]=q.at,k=1-.16*q.lean,br=Math.sin(t*1.1+q.o);q.m.position.set(x*k+(q.rage?Math.sin(t*38)*.09*q.rage:0),TY+3.9+.09*br+q.up,z*k+q.lean*.9);q.m.rotation.set(0,0,0);q.m.rotation.order='YXZ';q.m.rotation.y=Math.atan2(cam.position.x-q.m.position.x,cam.position.z-q.m.position.z)*.75;q.m.rotation.x=-Math.max(0,pitch-.35)*.62;q.m.rotation.z=.018*Math.sin(t*.7+q.o*2);const l=(.62+.16*flick.value)*(1-dusk*.32)*(fade*.6+.4);q.m.material.color.setRGB(l*(1.12+.25*q.rage),l*(.95-.3*q.rage),l*(.8-.3*q.rage))}});
