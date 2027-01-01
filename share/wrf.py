# 점 값을 읽어 내는 판은 그래픽 칩 쪽에 두지 않는다 (읽을 때마다 밀린 그리기를 모두 기다리느라 첫 타격·첫 시전에서 멈칫했다)
import re
p='index_new.html'; L=open(p,encoding='utf8').read().split('\n'); n=0
for i,l in enumerate(L):
    if 'getImageData' not in l or len(l)>6000: continue
    for m in set(re.findall(r'(\w+)\.getImageData\(',l)):
        for j in range(i,max(-1,i-3),-1):
            q=re.search(r'\b'+m+r" = [\w.]+\.getContext\('2d'\)",L[j])
            if q: L[j]=L[j][:q.end()-1]+", { willReadFrequently: true })"+L[j][q.end():]; n+=1; print(j+1,L[j][max(0,q.start()-60):q.end()+40]); break
open(p,'w',encoding='utf8').write('\n'.join(L)); print(n)
