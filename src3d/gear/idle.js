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
// ===== 걷기 새로 짬 (2026-12-22): 다리는 곧게 선 자세에서 시작해 실제 걸음 각도(엉덩이·무릎·발)를 그대로 준다 → 어느 몸에나 같은 걸음
window.GAIT={ hip:[[0,27],[.12,22],[.3,5],[.5,-17],[.6,-15],[.72,8],[.86,28],[1,27]], knee:[[0,4],[.12,13],[.3,5],[.46,6],[.6,34],[.72,50],[.86,20],[1,4]], foot:[[0,-14],[.1,0],[.36,0],[.5,16],[.6,34],[.72,18],[.86,-6],[1,-14]] };
window.gcur=(K,t)=>{ t=((t%1)+1)%1; let i=0; while(i<K.length-2&&t>=K[i+1][0]) i++; const n=K.length-1, P=j=>j<0?[K[n+j][0]-1,K[n+j][1]]:j>n?[K[j-n][0]+1,K[j-n][1]]:K[j]; const [x0,y0]=P(i-1),[x1,y1]=P(i),[x2,y2]=P(i+1),[x3,y3]=P(i+2), u=(t-x1)/(x2-x1), m1=(y2-y0)/(x2-x0)*(x2-x1), m2=(y3-y1)/(x3-x1)*(x2-x1), u2=u*u,u3=u2*u; return (2*u3-3*u2+1)*y1+(u3-2*u2+u)*m1+(-2*u3+3*u2)*y2+(u3-u2)*m2; };
window.yaw=(n,s)=>{ const T=THREE,b=B[n]; b.parent.updateWorldMatrix(true,false); const pq=b.parent.getWorldQuaternion(new T.Quaternion()), r=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); };
window.poseWalk=(t,floor)=>{ const D=Math.PI/180, R=IDLE.rest; root.rotation.y=0; pose('walk',t);
 for(const n in B) if(/Pelvis|Hip|Knee|Ankle|Foot|bone_2/.test(n)) B[n].quaternion.copy(R[n]); else if(/Spine|Neck|Head|bone_5/.test(n)) B[n].quaternion.slerp(R[n],.7);
 B.Pelvis.position.copy(IDLE.rp); const c=Math.cos(t*2*Math.PI); yaw('Pelvis',-.09*c); yaw('Spine2',.13*c); pitch('Spine1',.05); pitch('Head',-.04);
 root.updateMatrixWorld(true); const wp=n=>B[n].getWorldPosition(new THREE.Vector3()), an=(a,b)=>{ const v=wp(b).sub(wp(a)); return Math.atan2(v.z,-v.y); };
 // 몸마다 기본 자세의 다리 각도가 달라서, 지금 각도를 재고 모자란 만큼만 돌린다 (어느 몸이든 같은 각도가 됨)
 for(const [s,o] of [['L',0],['R',.5]]){ const h=gcur(GAIT.hip,t+o)*D,k=gcur(GAIT.knee,t+o)*D,f=gcur(GAIT.foot,t+o)*D, h0=an(s+'_Hip',s+'_Knee'), s0=an(s+'_Knee',s+'_Ankle'); pitch(s+'_Hip',-(h-h0)); root.updateMatrixWorld(true); const s1=an(s+'_Knee',s+'_Ankle'); pitch(s+'_Knee',s1-(h-k)); root.updateMatrixWorld(true); pitch(s+'_Ankle',f-(s0-(h-k))); }
 if(floor!=null){ const d=floor-lowY(); B.Pelvis.position.y+=d/B.Pelvis.parent.getWorldScale(new THREE.Vector3()).y; } };
// 뼈 n이 아이뼈 c 쪽을 세상 방향 d로 향하게 돌린다
window.aim=(n,c,d)=>{ const T=THREE,b=B[n]; root.updateMatrixWorld(true); const a=B[c].getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3())).normalize(), pq=b.parent.getWorldQuaternion(new T.Quaternion()), r=new T.Quaternion().setFromUnitVectors(a,new T.Vector3(...d).normalize()); b.quaternion.premultiply(pq.clone().invert().multiply(r).multiply(pq)); };
// 손목을 돌려 쥔 무기의 자루(+Y)가 y 방향, 날 쪽(+X)이 x 방향에 가깝게 한다. m = gripFrame
window.holdDir=(m,y,x)=>{ const T=THREE,W=B.R_Wrist; root.updateMatrixWorld(true); const wq=W.getWorldQuaternion(new T.Quaternion()), pq=W.parent.getWorldQuaternion(new T.Quaternion()), Y=new T.Vector3(...y).normalize(), X=new T.Vector3(...x); X.sub(Y.clone().multiplyScalar(X.dot(Y))).normalize(); const L=new T.Matrix4().makeBasis(new T.Vector3(m[0],m[4],m[8]),new T.Vector3(m[1],m[5],m[9]),new T.Vector3(m[2],m[6],m[10])), D=new T.Matrix4().makeBasis(X,Y,X.clone().cross(Y)); const q=new T.Quaternion().setFromRotationMatrix(D.multiply(L.invert())); W.quaternion.copy(pq.invert().multiply(q)); };
// 전사: 대검을 오른쪽 어깨에 멘다 (걷는 동안 팔이 조금씩 흔들림)
window.shoulderCarry=(m,t,k)=>{ const s=Math.sin(t*4*Math.PI)*.04*k; aim('R_Shoulder','R_Elbow',[-.42,-.74,.42+s]); aim('R_Elbow','R_Wrist',[-.02,.62+s,.60]); holdDir(m,[-.24,.52+s*.6,-.82],[-.1,.8,.5]); };
