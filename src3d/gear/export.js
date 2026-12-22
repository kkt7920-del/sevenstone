import { MeshoptSimplifier as MS } from './node_modules/meshoptimizer/index.js';
const b64=a=>{ const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
// 정점을 솎아 필요한 것만 남기고 순서를 다시 매긴다
async function simp(geo,index,target,bone,xf){ await MS.ready; const P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,n=P.count, pos=new Float32Array(n*3), at=new Float32Array(n*5), v=new THREE.Vector3(), nm=new THREE.Matrix3().getNormalMatrix(xf);
 for(let i=0;i<n;i++){ v.fromBufferAttribute(P,i).applyMatrix4(xf).toArray(pos,i*3); v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize().toArray(at,i*5); at[i*5+3]=U.getX(i); at[i*5+4]=U.getY(i); }
 const idx=new Uint32Array(index); let r=idx; if(target*3<idx.length){ const o=MS.simplifyWithAttributes(idx,pos,3,at,5,[.35,.35,.35,1,1],null,target*3,.02,[]); r=o[0]; window.LOG.push(['simp',idx.length/3,r.length/3,o[1]]); }
 return {pos,at,idx:r}; }
function pack(m,ranges,geo){ const map=new Map(), out=[]; const add=i=>{ let k=map.get(i); if(k===undefined){k=map.size;map.set(i,k);out.push(i);} return k; }; const ix=[], rg=[]; for(const r of ranges){ const s=ix.length; for(const i of r) ix.push(add(i)); rg.push([s,ix.length-s]); }
 const n=out.length; if(n>65535) throw 'verts '+n; const pos=new Float32Array(n*3), nor=new Int8Array(n*4), uv=new Uint16Array(n*2); const J=geo&&new Uint8Array(n*4), W=geo&&new Uint8Array(n*4);
 out.forEach((i,k)=>{ for(let q=0;q<3;q++){pos[k*3+q]=m.pos[i*3+q]; nor[k*4+q]=Math.round(m.at[i*5+q]*127);} uv[k*2]=Math.round(Math.min(1,Math.max(0,m.at[i*5+3]))*65535); uv[k*2+1]=Math.round(Math.min(1,Math.max(0,m.at[i*5+4]))*65535);
  if(geo){ const a=geo.attributes.skinIndex,w=geo.attributes.skinWeight; let e=[0,1,2,3].map(q=>[a.getComponent(i,q),w.getComponent(i,q)]).sort((x,y)=>y[1]-x[1]); const t=e.reduce((s,x)=>s+x[1],0)||1; let left=255; e.forEach((x,q)=>{ const g=q===3?left:Math.min(left,Math.round(x[1]/t*255)); J[k*4+q]=x[0]; W[k*4+q]=g; left-=g; }); if(left>0) W[k*4]+=left; } });
 return {n,ranges:rg,pos:b64(pos),nor:b64(nor),uv:b64(uv),idx:b64(new Uint16Array(ix)),...(geo?{J:b64(J),W:b64(W)}:{})}; }
async function tex(mat,size,q){ const im=mat.map.image, c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(im,0,0,size,size); return c.toDataURL('image/webp',q); }
window.LOG=[];
window.expBody=async(target)=>{ const g=MESH.geometry, I=new THREE.Matrix4(), hs=new Set(IXN); const head=[],bs=[]; const N=IXN; // split keeps order
 const full=IX0; const isN=new Set(); for(let i=0;i<N.length;i+=3) isN.add(N[i]+','+N[i+1]+','+N[i+2]); for(let i=0;i<full.length;i+=3) if(!isN.has(full[i]+','+full[i+1]+','+full[i+2])) head.push(full[i],full[i+1],full[i+2]);
 const a=await simp(g,N,target,0,I), h=await simp(g,head,Math.round(target*.22),0,I); const o=pack(a,[a.idx,h.idx],g); o.tex=await tex(MESH.material,1024,.86); return JSON.stringify(o); };
window.expRigid=async(obj,target,size,xf)=>{ let M=null; obj.traverse(o=>{ if(o.isMesh)M=o; }); obj.updateMatrixWorld(true); const m=xf||new THREE.Matrix4(); const g=M.geometry; if(!g.attributes.normal) g.computeVertexNormals(); const a=await simp(g,g.index.array.slice?g.index.array:g.index.array,target,0,m); const o=pack(a,[a.idx],null); o.tex=await tex(M.material,size,.86); return JSON.stringify(o); };
// 한 프레임의 뼈 행렬(정점 → 세상)과 머리·손 행렬
window.expFrame=()=>{ root.rotation.y=0; root.updateMatrixWorld(true); const s=MESH.skeleton, o=[], m=new THREE.Matrix4(); const im=MESH.matrixWorld.clone(); s.bones.forEach((b,i)=>{ m.copy(b.matrixWorld).multiply(s.boneInverses[i]).multiply(MESH.bindMatrix); const e=m.elements; o.push(e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]); }); const w=n=>{ const e=B[n].matrixWorld.elements; return [e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]]; }; return JSON.stringify({s:o,Head:w('Head'),R_Wrist:w('R_Wrist')}); };
window.EXP=1;
