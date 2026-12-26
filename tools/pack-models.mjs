/* The pieces go to src/pieces.json; copy them into the "m" part of src/models.json (the "t" part holds the ground textures).
   First: npm install --no-save @gltf-transform/core @gltf-transform/extensions meshoptimizer sharp */
// shrink each model, stand it on the ground and write it as compact arrays the page can read without a loader
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
// name: [triangles wanted, texture size, scale so that this axis measures 1]
const WANT={village:[4500,512],castle:[6000,512],guard:[2600,256],tree:[1500,256],crag:[420,256],crypt:[2600,512],bush:[1100,256],skull:[4000,512],coach:[4000,512],vampire:[2600,256],wolf:[2600,256]},out={};
for(const[n,[tris,tx]]of Object.entries(WANT)){const f=new URL(`../models/${n}.glb`,import.meta.url).pathname;if(!fs.existsSync(f))continue;const d=await io.read(f),pr=d.getRoot().listMeshes()[0].listPrimitives()[0],P=pr.getAttribute('POSITION').getArray(),U=pr.getAttribute('TEXCOORD_0').getArray(),I=Uint32Array.from(pr.getIndices().getArray());
 const A=new Float32Array(U.length);A.set(U);let[S,err]=MeshoptSimplifier.simplifyWithAttributes(I,P,3,A,2,[.6,.6],null,tris*3,n==='bush'?.5:.08,n==='bush'?['Permissive']:[]);
 const node=d.getRoot().listNodes().find(x=>x.getMesh()),M=node.getWorldMatrix(),tp=i=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];return[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]]};
 const map=new Map(),V=[],T=[],X=[];for(const i of S){if(!map.has(i)){map.set(i,V.length);V.push(tp(i));T.push([U[i*2],U[i*2+1]])}X.push(map.get(i))}
 const lo=[9,9,9],hi=[-9,-9,-9];for(const v of V)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}const c=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2],w=Math.max(hi[0]-lo[0],hi[2]-lo[2]),H=hi[1]-lo[1],big=Math.max(w,H);
 // smooth normals shared by every vertex at the same place, so texture seams do not show
 const key=v=>v.map(x=>x.toFixed(4)).join(),N=new Map();for(let t=0;t<X.length;t+=3){const[a,b,e]=[V[X[t]],V[X[t+1]],V[X[t+2]]],u=b.map((x,k)=>x-a[k]),q=e.map((x,k)=>x-a[k]),n=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]];for(const v of[a,b,e]){const k=key(v),m=N.get(k)||[0,0,0];N.set(k,m.map((x,i)=>x+n[i]))}}
 const p=new Int16Array(V.length*3),uv=new Uint16Array(V.length*2),nn=new Int8Array(V.length*3);V.forEach((v,i)=>{for(let k=0;k<3;k++)p[i*3+k]=Math.round((v[k]-c[k])/big*32000);uv[i*2]=Math.round(Math.min(1,Math.max(0,T[i][0]))*65535);uv[i*2+1]=Math.round(Math.min(1,Math.max(0,T[i][1]))*65535);const m=N.get(key(v)),L=Math.hypot(...m)||1;for(let k=0;k<3;k++)nn[i*3+k]=Math.round(m[k]/L*127)});
 const b=a=>Buffer.from(a.buffer).toString('base64'),img=await sharp(Buffer.from(d.getRoot().listTextures()[0].getImage())).resize(tx,tx).webp({quality:82}).toBuffer();
 out[n]={p:b(p),u:b(uv),n:b(nn),i:b(V.length>65535?new Uint32Array(X):new Uint16Array(X)),t:'data:image/webp;base64,'+img.toString('base64')};console.log(n,'tris',X.length/3,'verts',V.length,'h/w',(H/big).toFixed(2),(w/big).toFixed(2),'err',err.toFixed(3),'KB',JSON.stringify(out[n]).length>>10)}
fs.writeFileSync(new URL('../src/pieces.json',import.meta.url).pathname,JSON.stringify(out));
