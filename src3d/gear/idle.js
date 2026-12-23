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
// ===== 발 자리부터 정하는 걸음 (2026-12-22): 딛는 발은 같은 속도로 곧게 밀리고, 드는 발은 확실히 들린다. 두 발은 몸 가운데 가까이로 모은다
window.legRest=()=>{ const T=THREE; mix.stopAllAction(); MESH.skeleton.pose(); for(const n in B) B[n].quaternion.copy(IDLE.rest[n]); B.Pelvis.position.copy(IDLE.rp); root.rotation.y=0; root.updateMatrixWorld(true); const w=n=>B[n].getWorldPosition(new T.Vector3()), R={}; for(const s of ['L','R']){ const h=w(s+'_Hip'),k=w(s+'_Knee'),a=w(s+'_Ankle'); R[s]={l1:h.distanceTo(k),l2:k.distanceTo(a),ay:a.y,hx:h.x-w('Pelvis').x,q:B[s+'_Ankle'].getWorldQuaternion(new T.Quaternion()),kq:B[s+'_Hip'].getWorldQuaternion(new T.Quaternion())}; const f=B[s+'_Foot']; const d=f?w(s+'_Foot').sub(a):new T.Vector3(0,0,1); R[s].fy=Math.atan2(d.x,d.z); } R.px=w('Pelvis'); R.L.L=R.L.l1+R.L.l2; R.R.L=R.R.l1+R.R.l2; R.hy=(w('L_Hip').y+w('R_Hip').y)/2-R.px.y; return window.LEG=R; };
window.setWQ=(n,q)=>{ const b=B[n]; b.parent.updateWorldMatrix(true,false); b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); };
window.legTo=(s,x,y,z,f)=>{ const T=THREE,R=LEG[s]; root.updateMatrixWorld(true); const h=B[s+'_Hip'].getWorldPosition(new T.Vector3()), t=new T.Vector3(x,y,z), d=t.clone().sub(h); let D=d.length(); const mx=(R.l1+R.l2)*.998; if(D>mx){ d.multiplyScalar(mx/D); D=mx; t.copy(h).add(d); } const u=d.clone().normalize(), a=(R.l1*R.l1-R.l2*R.l2+D*D)/(2*D), hh=Math.sqrt(Math.max(0,R.l1*R.l1-a*a)); const pole=new T.Vector3((s==='L'?1:-1)*.06,0,1); pole.sub(u.clone().multiplyScalar(pole.dot(u))).normalize(); const k=h.clone().add(u.multiplyScalar(a)).add(pole.multiplyScalar(hh));
 aim(s+'_Hip',s+'_Knee',k.clone().sub(h).toArray()); aim(s+'_Knee',s+'_Ankle',t.clone().sub(k).toArray());
 const e=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),f), yw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-R.fy*.75); setWQ(s+'_Ankle',e.multiply(yw).multiply(R.q)); };
window.GP={ walk:{duty:.6,S:.80,h:.962,bob:.016,ph:.3,lift:.13,roll:.62,toe:-.28,lean:.03,wx:.42,ball:.20,sway:.022,twist:.09},
            run:{duty:.42,S:.94,h:.95,bob:-.022,ph:.21,lift:.28,roll:.75,toe:-.08,lean:.10,wx:.30,ball:.20,sway:.012,twist:.15} };
window.footPath=(G,p)=>{ p=((p%1)+1)%1; const d=G.duty,S=G.S; if(p<d){ const u=p/d; let f=0; if(u<.18) f=G.toe*(1-u/.18); else if(u>.55){ const q=(u-.55)/.45; f=G.roll*q*q; } return {z:S/2-S*u,y:0,f}; }
 const u=(p-d)/(1-d), m=-S/d*(1-d)*.55, u2=u*u,u3=u2*u; const z=(2*u3-3*u2+1)*(-S/2)+(u3-2*u2+u)*m+(-2*u3+3*u2)*(S/2)+(u3-u2)*m; const lf=G.lift*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),1.15); const e=u*u*(3-2*u); const f=u<.45?G.roll*(1+.25*Math.sin(u/.45*Math.PI))*(1-Math.pow(u/.45,2)*.55):G.roll*.45*(1-(u-.45)/.55)+G.toe*((u-.45)/.55); return {z,y:lf,f}; };
window.poseGait=(kind,t)=>{ const T=THREE,G=GP[kind],L=(LEG.L.L+LEG.R.L)/2; root.rotation.y=0; pose('walk',t); for(const n in B) if(/Pelvis|Hip|Knee|Ankle|Foot|bone_2/.test(n)) B[n].quaternion.copy(IDLE.rest[n]); else if(/Spine|Neck|Head|bone_5/.test(n)) B[n].quaternion.copy(IDLE.rest[n]);
 const c=Math.cos(t*2*Math.PI), ay=(LEG.L.ay+LEG.R.ay)/2, hipY=ay+L*(G.h+G.bob*Math.cos(4*Math.PI*(t-G.ph))), want=new T.Vector3(LEG.px.x-G.sway*L*Math.cos(2*Math.PI*(t-G.duty/2)),hipY-LEG.hy,LEG.px.z); const P=B.Pelvis; P.parent.updateWorldMatrix(true,false); P.position.copy(P.parent.worldToLocal(want.clone()));
 yaw('Pelvis',-G.twist*c); yaw('Spine2',G.twist*1.6*c); if(G.plv) pitch('Pelvis',G.plv); pitch('Spine1',G.lean); if(G.sp2) pitch('Spine2',G.sp2); pitch('Neck',-G.lean*.5-(G.nk||0)); pitch('Head',-.02);
 for(const [s,o] of [['L',0],['R',.5]]){ const F=footPath(G,t+o), b=G.ball*L, up=F.f>0?b*Math.sin(F.f):b*.35*Math.sin(-F.f), zz=F.f>0?b*(1-Math.cos(F.f)):0; legTo(s, LEG.px.x+LEG[s].hx*G.wx, LEG[s].ay+up+F.y*L, LEG.px.z+F.z*L+zz, F.f); } };
// 서 있는 자세: 벌어진 다리를 엉덩이 너비 안으로 모은다
window.poseStand=t=>{ mix.stopAllAction(); poseIdle(t); root.rotation.y=0; const L=LEG.L.L, s=Math.sin(t*2*Math.PI); const want=new THREE.Vector3(LEG.px.x,(LEG.L.ay+LEG.R.ay)/2+L*(.985+.004*s)-LEG.hy,LEG.px.z), P=B.Pelvis; P.parent.updateWorldMatrix(true,false); P.position.copy(P.parent.worldToLocal(want)); legTo('L',LEG.px.x+LEG.L.hx*.85,LEG.L.ay,LEG.px.z+.035*L,0); legTo('R',LEG.px.x+LEG.R.hx*.85,LEG.R.ay,LEG.px.z-.05*L,0); };
// 무기 반대편 팔: 몸에서 떨어진 바깥쪽에서 앞뒤로 흔든다 (걷기는 거의 편 팔, 달리기는 굽힌 팔)
window.freeArm=(kind,t)=>{ const D=Math.PI/180, run=kind==='run', a=(-(run?34:24)*Math.cos(2*Math.PI*t)-(run?6:0))*D, b=(run?72:20)*D+(run?.18:.12)*(1-Math.cos(2*Math.PI*t))*.5, ox=run?.50:.42, oy=run?.34:.34; aim('L_Shoulder','L_Elbow',[ox,-Math.cos(a),Math.sin(a)]); aim('L_Elbow','L_Wrist',[oy,-Math.cos(a+b),Math.sin(a+b)]); };
// 어깨에 메기: 손은 어깨 앞 아래, 칼날은 어깨 윗면(P)에 얹혀 뒤로 넘어간다. 어깨 위치를 매 장면 읽어 칼이 어깨에서 뜨지 않는다
window.SC={hx:-.25,hy:-.45,hz:1.55,px:-.36,py:.57,pz:-.10,X:[1,.15,0],pole:[-.75,-.75,-.1]};
window.shoulderCarry=(m,t,k)=>{ const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),g=n=>B[n].getWorldPosition(V(0,0,0)); root.rotation.y=0; root.updateMatrixWorld(true);
 const S=g('R_Shoulder'),E=g('R_Elbow'),W=g('R_Wrist'),a=S.distanceTo(E),b=E.distanceTo(W),L=(a+b)*.5,s=Math.sin(t*4*Math.PI)*.03*k;
 const H=S.clone().add(V(SC.hx,SC.hy+s,SC.hz).multiplyScalar(L)), P=S.clone().add(V(SC.px,SC.py,SC.pz).multiplyScalar(L)), d=H.clone().sub(S), D=Math.min(d.length(),(a+b)*.985), u=d.normalize(), pl=V(...SC.pole); pl.addScaledVector(u,-pl.dot(u)).normalize();
 const c=(a*a+D*D-b*b)/(2*a*D), h=Math.sqrt(Math.max(0,1-c*c)), e=u.clone().multiplyScalar(c).addScaledVector(pl,h); aim('R_Shoulder','R_Elbow',e.toArray()); root.updateMatrixWorld(true); const E2=g('R_Elbow'), H2=S.clone().addScaledVector(u,D); aim('R_Elbow','R_Wrist',H2.sub(E2).toArray());
 root.updateMatrixWorld(true); const G=V(m[3],m[7],m[11]); for(let i=0;i<3;i++){ const Gp=G.clone().applyMatrix4(B.R_Wrist.matrixWorld), y=P.clone().sub(Gp).normalize(); holdDir(m,y.toArray(),SC.X); root.updateMatrixWorld(true); } };
// ===== 매지션 달리기 (2026-12-22): 몸을 앞으로 기울이고 발은 몸 아래에서 딛어 뒤로 찬다. 지팡이는 옆구리에서 앞을 향해 고정하고, 두 팔은 굽혀 낮게 흔든다
GP.mrun={duty:.38,S:.86,h:.955,bob:-.03,ph:.19,lift:.33,roll:.95,toe:-.03,lean:.42,wx:.34,ball:.20,sway:.010,twist:.11,sh:-.15,kick:.50,lag:1.32};
{ const F0=footPath; window.footPath=(G,p)=>{ const r=F0(G,p); if(G.sh) r.z+=G.sh; if(G.kick){ p=((p%1)+1)%1; if(p>=G.duty){ const u=(p-G.duty)/(1-G.duty); if(G.lag){ const d=G.duty,S=G.S,v=Math.pow(u,G.lag),m=-S/d*(1-d)*.55,v2=v*v,v3=v2*v; r.z=(2*v3-3*v2+1)*(-S/2)+(v3-2*v2+v)*m*.8+(-2*v3+3*v2)*(S/2)+(v3-v2)*m+(G.sh||0); } r.y=G.lift*Math.pow(Math.sin(Math.PI*Math.pow(u,G.kick)),1.1); } } return r; }; }
window.MR={aL:24,oL:-17,bL:57,aR:9,oR:-20,bR:62,dir:[.10,.50,.86],nod:.035};
window.runMage=(t,m)=>{ const D=Math.PI/180,c=Math.cos(2*Math.PI*t),R=MR; poseGait('mrun',t);
 const arm=(s,x,a,b,ix)=>{ aim(s+'_Shoulder',s+'_Elbow',[x,-Math.cos(a),Math.sin(a)]); aim(s+'_Elbow',s+'_Wrist',[ix,-Math.cos(a+b),Math.sin(a+b)]); };
 arm('L',.42,(-R.aL*c+R.oL)*D,(R.bL-6*c)*D,.10); arm('R',-.50,(R.aR*c+R.oR)*D,R.bR*D,-.22);
 if(m){ const n=R.nod*Math.cos(4*Math.PI*(t-.19)); holdDir(m,[R.dir[0],R.dir[1]+n,R.dir[2]],[-1,0,0]); } };
// 외투 자락(크림색, 허리띠 아래)은 허벅지를 덜 따라가고 골반에 붙는다. kf·kb = 앞·뒤 자락이 다리를 따르는 비율
window.fixCoat=(kf,kb)=>{ const T=THREE,g=MESH.geometry,P=g.attributes.position,U=g.attributes.uv,I=g.attributes.skinIndex,W=g.attributes.skinWeight,bs=MESH.skeleton.bones,ix=n=>bs.findIndex(b=>b.name===n),pv=ix('Pelvis'),leg=new Set(['L_Hip','R_Hip','L_Knee','R_Knee'].map(ix)); mix.stopAllAction(); MESH.skeleton.pose(); root.rotation.y=0; root.updateMatrixWorld(true);
 const im=MESH.material.map.image,c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0); const D=x.getImageData(0,0,c.width,c.height).data, y=n=>B[n].getWorldPosition(new T.Vector3()), hip=y('L_Hip'), kn=y('L_Knee'), v=new T.Vector3(); let n=0; const fy=MESH.material.map.flipY;
 for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i); MESH.applyBoneTransform(i,v); v.applyMatrix4(MESH.matrixWorld); if(v.y>hip.y+.08||v.y<kn.y-.05) continue; const u=((U.getX(i)%1)+1)%1,w=((U.getY(i)%1)+1)%1,q=(Math.min(c.height-1,(fy?1-w:w)*c.height|0)*c.width+Math.min(c.width-1,u*c.width|0))*4; const r=D[q],gg=D[q+1],b=D[q+2]; if(!(r>120&&r>b+12)) continue; n++; let zz=Math.max(0,Math.min(1,(v.z-hip.z+.05)/.09)); zz=zz*zz*(3-2*zz); const k=kb+(kf-kb)*zz; let mv=0; const J=[I.getX(i),I.getY(i),I.getZ(i),I.getW(i)],Q=[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)]; for(let j=0;j<4;j++) if(leg.has(J[j])){ mv+=Q[j]*(1-k); Q[j]*=k; } let s=J.indexOf(pv); if(s<0||Q[s]===undefined){ s=Q.indexOf(Math.min(...Q)); mv+=Q[s]; J[s]=pv; Q[s]=0; } Q[s]+=mv; I.setXYZW(i,...J); W.setXYZW(i,...Q); }
 I.needsUpdate=W.needsUpdate=true; return n; };
// 다른 직업도 같은 달리기를 쓴다. 직업마다 무기 방향만 다르게
window.RUNC={ mage:{}, inq:{dir:[-.78,.50,.38]}, tamer:{dir:[-.74,.50,.45]}, elem:{dir:[-.12,.52,.85]} };
window.runCls=(c,t,m)=>{ const K=MR; window.MR=Object.assign({},K,RUNC[c]||{}); try{ runMage(t,m); } finally { window.MR=K; } };
// ===== 전사 기본 공격 (2026-12-22): 어깨에 멘 대검을 들어 두 손으로 비스듬히 내려치고 다시 어깨에 멘다. t = 0..1
// 표: 시각, 손 자리(어깨 가운데 기준, 팔 길이 단위: x 왼쪽+ · y 위+ · z 앞+), 칼 각도(0 위 · 90 앞 · 180 아래, 음수 = 뒤로 넘김), 몸 비틀기(+ = 오른어깨 뒤로), 숙임, 골반 앞/높이, 왼발·오른발 z
window.ATK=[
 // t    hx    hy    hz    ang  tw    lean  pz    ph    lz    rz   
 [0,   -.62, -.10,  .62, -58,  .00,  .02,  .00, .985, .035,-.05],
 [.08, -.62,  .34,  .44, -60,  .42, -.08, -.08, .945, .08, -.12],
 [.17, -.44,  .70,  .34, -38,  .52, -.06,  .02, .940, .40, -.18],
 [.24, -.08,  .22,  .94,  80, -.04,  .34,  .20, .880, .58, -.27],
 [.31,  .30, -.48,  .78, 138, -.44,  .54,  .26, .830, .58, -.30],
 [.42,  .46, -.66,  .56, 160, -.56,  .58,  .27, .820, .58, -.30],
 [.57,  .40, -.62,  .60, 152, -.50,  .50,  .23, .840, .58, -.28],
 [.71,  .00, -.14,  .80,  88, -.16,  .22,  .13, .915, .54, -.20],
 [.85, -.46,  .16,  .62, -20,  .10,  .05,  .03, .968, .20, -.09],
 [1,   -.62, -.10,  .62, -58,  .00,  .02,  .00, .985, .035,-.05]];
window.kcur=(K,t,c)=>{ let i=0; while(i<K.length-2&&t>=K[i+1][0]) i++; const P=j=>K[Math.max(0,Math.min(K.length-1,j))], [a,b,d,e]=[P(i-1),P(i),P(i+1),P(i+2)], h=d[0]-b[0], u=(t-b[0])/h, m=(p,q)=>q[0]===p[0]?0:(q[c]-p[c])/(q[0]-p[0])*h; let m1=i===0?0:m(a,d), m2=i>=K.length-2?0:m(b,e); if((b[c]-a[c])*(d[c]-b[c])<=0) m1=0; if((d[c]-b[c])*(e[c]-d[c])<=0) m2=0; const u2=u*u,u3=u2*u; return (2*u3-3*u2+1)*b[c]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*d[c]+(u3-u2)*m2; };
// 팔 하나를 목표점까지 뻗는다. 돌려주는 값 = 못 미친 거리
window.armTo=(s,H,pole)=>{ const T=THREE,g=n=>B[n].getWorldPosition(new T.Vector3()); root.updateMatrixWorld(true); const S=g(s+'_Shoulder'),E=g(s+'_Elbow'),W=g(s+'_Wrist'),a=S.distanceTo(E),b=E.distanceTo(W),d=H.clone().sub(S),L=d.length(),D=Math.min(L,(a+b)*.99),u=d.normalize(),pl=new T.Vector3(...pole); pl.addScaledVector(u,-pl.dot(u)).normalize(); const c=(a*a+D*D-b*b)/(2*a*D),h=Math.sqrt(Math.max(0,1-c*c)); aim(s+'_Shoulder',s+'_Elbow',u.clone().multiplyScalar(c).addScaledVector(pl,h).toArray()); root.updateMatrixWorld(true); const E2=g(s+'_Elbow'); aim(s+'_Elbow',s+'_Wrist',S.clone().addScaledVector(u,D).sub(E2).toArray()); root.updateMatrixWorld(true); return L-D; };
window.poseAtk=(t,m,mL)=>{ const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),g=n=>B[n].getWorldPosition(V(0,0,0)),k=c=>kcur(ATK,t,c),D=Math.PI/180,L=LEG.L.L; poseStand(0); root.rotation.y=0;
 const sm=(a,b)=>{ const u=Math.max(0,Math.min(1,(t-a)/(b-a))); return u*u*(3-2*u); }, w=Math.min(sm(0,.14),1-sm(.84,1));   // w = 두 손 자세 비율 (0 = 어깨에 멘 자세)
 const P=B.Pelvis; P.parent.updateWorldMatrix(true,false); P.position.copy(P.parent.worldToLocal(V(LEG.px.x,(LEG.L.ay+LEG.R.ay)/2+L*k(8)-LEG.hy,LEG.px.z+k(7)*L)));
 const tw=k(5); yaw('Pelvis',-tw*.35); yaw('Spine1',-tw*.35); yaw('Spine2',-tw*.5); pitch('Spine1',k(6)); pitch('Neck',-k(6)*.35); yaw('Head',tw*.75);
 const lift=(a,b,h)=>t>a&&t<b?h*Math.sin(Math.PI*(t-a)/(b-a)):0, rf=.62*(sm(.16,.34)-sm(.66,.88)); legTo('L',LEG.px.x+LEG.L.hx*.95,LEG.L.ay+L*(lift(.07,.24,.10)+lift(.74,.94,.07)),LEG.px.z+k(9)*L,t<.24?-.18*lift(.07,.24,1):0); legTo('R',LEG.px.x+LEG.R.hx*1.0,LEG.R.ay+.20*L*Math.sin(rf)*.9,LEG.px.z+k(10)*L,rf);
 shoulderCarry(m,0,0); const qs=['R_Shoulder','R_Elbow','R_Wrist'].map(n=>B[n].quaternion.clone()), qL=['L_Shoulder','L_Elbow','L_Wrist'].map(n=>B[n].quaternion.clone()); root.updateMatrixWorld(true); const G=V(m[3],m[7],m[11]), G0=G.clone().applyMatrix4(B.R_Wrist.matrixWorld), Yq=V(m[1],m[5],m[9]).transformDirection(B.R_Wrist.matrixWorld), Xq=V(m[0],m[4],m[8]).transformDirection(B.R_Wrist.matrixWorld);
 const S=g('R_Shoulder').add(g('L_Shoulder')).multiplyScalar(.5), A=g('R_Shoulder').distanceTo(g('R_Elbow'))+g('R_Elbow').distanceTo(g('R_Wrist')), H=S.clone().add(V(k(1),k(2),k(3)).multiplyScalar(A)), an=k(4)*D, e1=V(-.52,.85,.05).normalize(), e2=V(0,0,1), y=e1.clone().multiplyScalar(Math.cos(an)).addScaledVector(e2,Math.sin(an)).normalize(), x=e1.clone().multiplyScalar(-Math.sin(an)).addScaledVector(e2,Math.cos(an)); if(x.dot(Xq)<0&&t<.15||x.dot(Xq)<0&&t>.85) x.negate();
 const Hh=G0.clone().lerp(H,w), yy=Yq.clone().lerp(y,w).normalize(), xx=Xq.clone().lerp(x,w).normalize(); window.__tan=xx.clone();
 let miss=0; for(let i=0;i<4;i++){ holdDir(m,yy.toArray(),xx.toArray()); root.updateMatrixWorld(true); const off=G.clone().applyMatrix4(B.R_Wrist.matrixWorld).sub(g('R_Wrist')); miss=armTo('R',Hh.clone().sub(off),[-.8,-.6,-.15]); } holdDir(m,yy.toArray(),xx.toArray()); root.updateMatrixWorld(true);
 // 왼손: 자루 끝 쪽을 함께 쥔다
 const GR=G.clone().applyMatrix4(B.R_Wrist.matrixWorld), LT=GR.clone().addScaledVector(yy,-.078), wl=Math.min(sm(.05,.17),1-sm(.70,.86)); let ml=0; if(wl>0&&mL){ const GL=V(mL[3],mL[7],mL[11]); for(let i=0;i<4;i++){ holdDirL(mL,yy.toArray(),xx.toArray()); root.updateMatrixWorld(true); const off=GL.clone().applyMatrix4(B.L_Wrist.matrixWorld).sub(g('L_Wrist')); ml=armTo('L',LT.clone().sub(off),[.8,-.7,-.1]); } holdDirL(mL,yy.toArray(),xx.toArray()); ['L_Shoulder','L_Elbow','L_Wrist'].forEach((n,i)=>{ const q=B[n].quaternion.clone(); B[n].quaternion.copy(qL[i]).slerp(q,wl); }); root.updateMatrixWorld(true); }
 return {miss:+miss.toFixed(3),left:+ml.toFixed(3),wl:+wl.toFixed(2)}; };
window.holdDirL=(m,y,x)=>{ const T=THREE,W=B.L_Wrist; root.updateMatrixWorld(true); const pq=W.parent.getWorldQuaternion(new T.Quaternion()), Y=new T.Vector3(...y).normalize(), X=new T.Vector3(...x); const c0=new T.Vector3(m[0],m[4],m[8]),c1=new T.Vector3(m[1],m[5],m[9]),c2=new T.Vector3(m[2],m[6],m[10]); 
 // 손가락 방향(손목→주먹)이 팔 방향과 어긋나지 않게: 자루 축만 맞추고, 축 둘레 회전은 팔에 맞춘다
 const E=B.L_Elbow.getWorldPosition(new T.Vector3()),Wp=W.getWorldPosition(new T.Vector3()),f=Wp.sub(E).normalize(),XX=f.sub(Y.clone().multiplyScalar(f.dot(Y))).normalize(); const L=new T.Matrix4().makeBasis(c0,c1,c2),D=new T.Matrix4().makeBasis(XX,Y,XX.clone().cross(Y)); W.quaternion.copy(pq.invert().multiply(new T.Quaternion().setFromRotationMatrix(D.multiply(L.invert())))); };
// 전사 공격 시간표 (전체 0.88초): 0.38초에 칼이 닿는다. s = 실제 시각 비율 → t = 자세표 시각
window.ATKW=[[0,0],[.15,.075],[.335,.168],[.432,.245],[.495,.32],[.62,.47],[.71,.61],[.86,.82],[1,1]];
window.atkAt=(s,m,mL)=>poseAtk(kcur(ATKW,s,1),m,mL);
// ===== 전사 달리기 (2026-12-22): 새 달리기 다리 + 대검은 어깨에 멘 채, 왼팔만 힘차게 흔든다
GP.wrun={duty:.34,S:1.16,h:.925,bob:-.075,ph:.17,lift:.46,roll:1.05,toe:-.05,lean:.46,wx:.55,ball:.20,sway:.02,twist:.17,sh:-.12,kick:.52,lag:1.22};
window.WR={aL:40,oL:-12,bL:74};
window.runWar=(t,m)=>{ const D=Math.PI/180,c=Math.cos(2*Math.PI*t),R=WR; poseGait('wrun',t); const a=(-R.aL*c+R.oL)*D,b=(R.bL-10*c)*D; aim('L_Shoulder','L_Elbow',[.46,-Math.cos(a),Math.sin(a)]); aim('L_Elbow','L_Wrist',[.04,-Math.cos(a+b),Math.sin(a+b)]);
 // 칼은 어깨에 얹힌 채, 디딜 때마다 손이 눌렸다 올라오고(칼끝이 출렁) 몸통을 따라 좌우로 조금 흔들린다
 const K=SC, q=Math.cos(4*Math.PI*(t-.27)); window.SC=Object.assign({},K,{hy:K.hy+.13*q, hx:K.hx+.10*c, py:K.py+.01, pole:[-.75,-.75-.1*q,-.1]}); try{ shoulderCarry(m,0,0); } finally { window.SC=K; } };
window.runStride=k=>GP[k].S*LEG.L.L/GP[k].duty;   // 발을 한 바퀴 구를 때 나아가는 거리 (몸 크기 단위)

// ===== 도끼·둔기를 멘 자세: 앞날이 위를 보게 메고, 자루가 어깨에 걸친다. window.HAFT=1 이면 전사 동작이 모두 이 자세를 쓴다
window.haftOn=on=>{ if(!window.SC0) window.SC0=Object.assign({},SC); window.SC=on?Object.assign({},SC0,{X:[-1,.15,0],py:SC0.py-.02}):Object.assign({},SC0); };
