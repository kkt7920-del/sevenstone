window.JSH_LIST=async()=>{ const KS=['ring','neck','ear'], T='RLM', C=96, mk=(W,n)=>{ const c=document.createElement('canvas'); c.width=W*C; c.height=Math.ceil(n/W)*C; const x=c.getContext('2d'); x.imageSmoothingQuality='high'; let i=0; return [c,v=>{ x.drawImage(v,i%W*C+1,(i/W|0)*C+1,C-2,C-2); i++ }] };
 // 1장: 마을 6 × (필드·던전) × 단계 3 × [반지·목걸이·귀걸이 × 보석 5, 벨트] = 16칸씩 36줄 → 24칸 × 24줄
 const [A,pa]=mk(24,576); for(const dg of [0,1]) for(const f of 'HACTGN') for(let t=0;t<3;t++){ const L=t?1:0; for(const k of KS) for(let g=0;g<5;g++) pa(await JSH(f,k+L+dg,T[t],dg,g)); pa(await JSH(f,'belt'+L+dg,T[t],dg,-1)) }
 const [B,pb]=mk(24,303); for(const f of 'KBDRMW') for(let t=0;t<3;t++){ const L=t?1:0; for(const k of KS) for(let g=0;g<5;g++) pb(await JSH(f,k+L+'0',T[t],0,g)); pb(await JSH(f,'belt'+L+'0',T[t],0,-1)) }
 const Q={fang:'K',hoard:'B',bone:'K',c2mbW:'B',c2mbG:'K',c2mbC:'K',c3mbM:'K',c3mbB:'B',c3mbF:'D',c4mbS:'M',c4mbJ:'B',c4mbT:'M',c5mbS:'W',c5mbD:'W',c6capt:'R'}, G={c2mbW:0,c3mbB:0,c3mbF:2,c4mbT:3,c5mbS:1,c5mbD:4,c6capt:1,c2mbC:0}; for(const b in Q) pb(await JSH('x',b,'L',0,G[b]??-1,Q[b]));
 return [A.toDataURL(),B.toDataURL()] }
