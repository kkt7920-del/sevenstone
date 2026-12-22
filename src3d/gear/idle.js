// 걷기 동작의 평균에서 서 있는 자세를 만들고, 손목을 바깥으로 돌려 무기 머리가 몸에서 떨어지게 한다
window.twist=(a,b)=>{ const T=THREE, e=B.R_Elbow,w=B.R_Wrist, ax=w.position.clone().normalize(), axw=ax.clone().applyQuaternion(w.quaternion.clone().invert()); w.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axw,a)); e.quaternion.multiply(new T.Quaternion().setFromAxisAngle(ax,b)); };
window.mkIdle=()=>{ const T=THREE, N=Object.keys(B), acc={}; const rest={}; MESH.skeleton.pose(); N.forEach(n=>rest[n]=B[n].quaternion.clone()); const rp=B.Pelvis.position.clone();
 for(let i=0;i<16;i++){ pose('walk',i/16); N.forEach(n=>{ const q=B[n].quaternion; if(!acc[n]) acc[n]=[0,0,0,0]; const s=(acc[n][0]*q.x+acc[n][1]*q.y+acc[n][2]*q.z+acc[n][3]*q.w)<0?-1:1; acc[n][0]+=s*q.x;acc[n][1]+=s*q.y;acc[n][2]+=s*q.z;acc[n][3]+=s*q.w; }); }
 const avg={}; N.forEach(n=>avg[n]=new T.Quaternion(...acc[n]).normalize()); window.IDLE={avg,rest,rp}; };
window.poseIdle=t=>{ mix.stopAllAction(); const {avg,rest,rp}=IDLE, s=Math.sin(t*Math.PI*2), k=IDK; for(const n in B){ const q=avg[n].clone(); if(k[n]!==undefined) q.slerp(rest[n],k[n]); B[n].quaternion.copy(q); } B.Pelvis.position.copy(rp); const r=(n,x,y,z)=>{ B[n].quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z))); }; for(const e of IDR) r(...e); r('Spine2',.012*s,0,0); r('Head',-.014*s,0,0); r('L_Shoulder',0,0,.012*s); r('R_Shoulder',0,0,-.012*s); };
// 오른팔을 몸에서 조금 벌린다
window.abd=(s)=>{ const T=THREE,b=B.R_Shoulder; root.rotation.y=0; b.parent.updateWorldMatrix(true,false); const pq=b.parent.getWorldQuaternion(new T.Quaternion()), r=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),s); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); };
// 걷기: 뼈를 세상 X축(앞뒤 기울기)으로 돌린다. 양수 = 앞으로 숙임
window.pitch=(n,s)=>{ const T=THREE,b=B[n]; root.rotation.y=0; b.parent.updateWorldMatrix(true,false); const pq=b.parent.getWorldQuaternion(new T.Quaternion()), r=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),s); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); };
window.lowY=()=>{ root.updateMatrixWorld(true); const v=new THREE.Vector3(), P=MESH.geometry.attributes.position; let lo=9; for(let i=0;i<P.count;i+=5){ v.fromBufferAttribute(P,i); MESH.applyBoneTransform(i,v); v.applyMatrix4(MESH.matrixWorld); if(v.y<lo)lo=v.y; } return lo; };
// 상체는 세운 채 두 다리를 앞으로 옮겨 발이 먼저 딛게 하고, 딛는 발을 바닥에 붙인다
window.poseWalk=(t,floor)=>{ root.rotation.y=0; pose('walk',t); pitch('Spine1',WK.sp); pitch('L_Hip',WK.hip); pitch('R_Hip',WK.hip); pitch('L_Ankle',WK.an); pitch('R_Ankle',WK.an); if(floor!=null){ const d=floor-lowY(); B.Pelvis.position.y+=d/ B.Pelvis.parent.getWorldScale(new THREE.Vector3()).y; } };
window.WK={sp:.02,hip:-.36,an:.12};
