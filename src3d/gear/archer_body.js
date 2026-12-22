// 다른 몸을 전사 뼈대로 옮겨 온다 (2026-12-23): 키·팔다리 비율이 전사와 같아지고 전사용 갑옷·동작을 그대로 쓴다
// 편 손을 주먹으로 만다: 손등·손바닥 방향을 재서 손가락 부분을 반지름 r의 둥근 자루를 감싸듯 굽힌다
window.curlHands=(o={})=>{ const T=THREE,g=MESH.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,bs=MESH.skeleton.bones,V=(...a)=>new T.Vector3(...a); mix.stopAllAction(); MESH.skeleton.pose(); root.rotation.y=0; root.updateMatrixWorld(true); const out={}, M=MESH.matrixWorld, Mi=M.clone().invert();
 for(const s of ['L','R']){ const wi=bs.findIndex(b=>b.name===s+'_Wrist'),w=B[s+'_Wrist'].getWorldPosition(V(0,0,0)),e=B[s+'_Elbow'].getWorldPosition(V(0,0,0)),ids=[],q=[]; const v=V(0,0,0);
  for(let i=0;i<P.count;i++){ let t=0; for(let c=0;c<4;c++) if(I.getComponent(i,c)===wi) t+=W.getComponent(i,c); if(t<.5) continue; v.fromBufferAttribute(P,i).applyMatrix4(M); ids.push(i); q.push(v.clone()); }
  // 손의 긴 방향 = 손끝 쪽 점들의 가운데
  let f=w.clone().sub(e).normalize(); for(let k=0;k<4;k++){ const S=q.map(p=>p.clone().sub(w).dot(f)),mx=Math.max(...S),c=V(0,0,0); let n=0; q.forEach((p,i)=>{ if(S[i]>mx*.72){ c.add(p); n++; } }); f=c.multiplyScalar(1/n).sub(w).normalize(); }
  const S=q.map(p=>p.clone().sub(w).dot(f)),Lh=Math.max(...S);
  // 손등이 넓은 방향(엄지 쪽) = 옆 방향 가운데 가장 퍼진 쪽. 엄지는 앞(+z)
  const C=V(0,0,0); let n=0; q.forEach((p,i)=>{ if(S[i]>Lh*.55){ C.add(p); n++; } }); C.multiplyScalar(1/n); let cov=[0,0,0]; const u=V(0,0,1).addScaledVector(f,-f.z).normalize(),b=f.clone().cross(u); q.forEach((p,i)=>{ if(S[i]>Lh*.55){ const d=p.clone().sub(C),x=d.dot(u),y=d.dot(b); cov[0]+=x*x; cov[1]+=x*y; cov[2]+=y*y; } }); const th=.5*Math.atan2(2*cov[1],cov[0]-cov[2]), a=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(b,Math.sin(th)); if(a.z<0) a.negate();
  let nrm=f.clone().cross(a).normalize(); if(nrm.y>0) nrm.negate();   // 손바닥 쪽 (팔을 벌린 자세에서 아래·안쪽)
  const s0=Lh*(o.k0||.46), r=o.r||.0155, mid=C.clone().sub(w), am=mid.dot(a), hm=mid.dot(nrm); const hw=q.reduce((x,p,i)=>S[i]>Lh*.6?Math.max(x,Math.abs(p.clone().sub(w).dot(a)-am)):x,0);
  const th0=(i)=>{ const x=q[i].clone().sub(w).dot(a)-am; return S[i]<Lh*.80&&x>hw*1.02?1:0; }; let thumb=0;
  const rc=r+(-Math.min(...q.map((p,i)=>S[i]>Lh*.6?-(p.clone().sub(w).dot(nrm)):0))), half=(rc-r-hm);   // 손바닥 면에서 r 만큼 떨어진 축
 const HH=q.map(p=>p.clone().sub(w).dot(nrm)),XX=q.map(p=>p.clone().sub(w).dot(a)-am); let RC=rc,ctr=null,isT=null; if(o.pre){ const med=v=>{ v.sort((p,q)=>p-q); return v.length?v[v.length>>1]:0; }, pq=(v,k)=>{ v.sort((p,q)=>p-q); return v[Math.min(v.length-1,Math.floor(v.length*k))]; };
   const palm=HH.filter((h,i)=>S[i]>Lh*.30&&S[i]<Lh*.55&&Math.abs(XX[i])<hw*.55), surf=pq(palm,o.sq||.90); isT=HH.map((h,i)=>XX[i]>hw*o.tx&&h>surf+(o.th||.004)&&S[i]<Lh*(o.ts||.78)); const mm=[]; for(let b=0;b<14;b++){ const lo=Lh*(o.k0+b*(1-o.k0)/14),hi=lo+Lh*(1-o.k0)/14*1.4,v=HH.filter((h,i)=>!isT[i]&&S[i]>=lo&&S[i]<hi); mm.push(v.length?(pq(v.slice(),.06)+pq(v.slice(),.94))/2:mm[mm.length-1]); } ctr=x=>{ const u=Math.max(0,Math.min(12.999,(x/Lh-o.k0)/(1-o.k0)*14-.5)),i=Math.floor(u); return mm[i]+(mm[i+1]-mm[i])*(u-i)-mm[0]; }; RC=r+surf; }
  const nm=V(0,0,0); ids.forEach((id,k)=>{ const d=q[k].clone().sub(w); let s1=S[k],x=d.dot(a),h=d.dot(nrm); nm.fromBufferAttribute(N,id); 
   if(isT&&isT[k]){ thumb++; }
   else if(o.pre&&s1>s0){ h-=ctr(s1); const hm2=(RC-r)-.012, an=(s1-s0)/(RC-hm2)*(o.g||1.0),c=Math.cos(an),sn=Math.sin(an),R=Math.max(.003,RC-h); const e=.004,sl=(ctr(s1+e)-ctr(s1-e))/(2*e); const ns=nm.dot(f)+nm.dot(nrm)*sl*.7,nh=nm.dot(nrm)-nm.dot(f)*sl*.7,na=nm.dot(a); s1=s0+R*sn; h=RC-R*c; nm.copy(f).multiplyScalar(ns*c-nh*sn).addScaledVector(nrm,ns*sn+nh*c).addScaledVector(a,na).normalize(); }
   else if(!o.pre&&th0(k)){ thumb++; const u2=Math.min(1,(x-am-hw)/(hw*1.2)); s1=s1+u2*.35*(s0-s1)+u2*Lh*.06; h=h+u2*(rc-h)*1.15; x=x-u2*hw*.55; }
   else if(!o.pre&&s1>s0){ const an=(s1-s0)/(rc-hm)*(o.g||1.0), c=Math.cos(an), sn=Math.sin(an), R=rc-h; s1=s0+R*sn; h=rc-R*c; const ns=nm.dot(f),nh=nm.dot(nrm),na=nm.dot(a); nm.copy(f).multiplyScalar(ns*c-nh*sn).addScaledVector(nrm,ns*sn+nh*c).addScaledVector(a,na); }
   const p=w.clone().addScaledVector(f,s1).addScaledVector(a,x).addScaledVector(nrm,h).applyMatrix4(Mi); P.setXYZ(id,p.x,p.y,p.z); N.setXYZ(id,nm.x,nm.y,nm.z); });
  // 쥐는 틀: 자루 축 = 엄지 쪽(+Y), 손가락 방향 = +X
  const G=w.clone().addScaledVector(f,s0).addScaledVector(nrm,RC).addScaledVector(a,am), X=f.clone().sub(a.clone().multiplyScalar(f.dot(a))).normalize(), m=new T.Matrix4().makeBasis(X,a,X.clone().cross(a)).setPosition(G), l=B[s+'_Wrist'].matrixWorld.clone().invert().multiply(m).elements; out[s]=[l[0],l[4],l[8],l[12],l[1],l[5],l[9],l[13],l[2],l[6],l[10],l[14]].map(x=>+x.toFixed(5)); out[s+'i']={Lh:+Lh.toFixed(4),rc:+rc.toFixed(4),hw:+hw.toFixed(4),thumb,n:ids.length,f:f.toArray().map(x=>+x.toFixed(2)),a:a.toArray().map(x=>+x.toFixed(2)),nr:nrm.toArray().map(x=>+x.toFixed(2))}; }
 P.needsUpdate=N.needsUpdate=true; window.CURL=out; return JSON.stringify(out); };
// 전사 뼈대로 옮긴 몸 한 벌: 갑옷 · 장갑 · 신발 · 머리
window.expArc=async(target,A)=>{ const g=MESH.geometry,I=new THREE.Matrix4(),isN=new Set(),head=[]; for(let i=0;i<IXN.length;i+=3) isN.add(IXN[i]+','+IXN[i+1]+','+IXN[i+2]); for(let i=0;i<IX0.length;i+=3) if(!isN.has(IX0[i]+','+IX0[i+1]+','+IX0[i+2])) head.push(IX0[i],IX0[i+1],IX0[i+2]); return expWear2(target,A,head); };
