# 같은 색·굵기로 하나씩 긋던 선을 한 번에 긋게 묶는다
import re
def merge(s,show=0):
    out=[];i=0;n=0;P=re.compile(r'for \((?:let|const) [^{}]*?\) \{')
    while True:
        m=P.search(s,i)
        if not m: break
        a=m.end(); d=1;j=a
        while d and j<len(s) and j-a<700:
            ch=s[j]
            if ch=='{': d+=1
            elif ch=='}': d-=1
            j+=1
        body=s[a:j-1]; i=a
        if d or body.count('c.beginPath();')!=1 or body.count('c.stroke();')!=1 or not body.rstrip().endswith('c.stroke();'): continue
        if re.search(r'strokeStyle|lineWidth|globalAlpha|save\(|fill|drawImage|rgGlow|PR\.|continue|break|return|composite|`|lineCap|lineJoin|\bif\b|function|=>|Dash|\bc, ',body): continue
        if re.search(r'c\.|fillRect|sgFire',m.group(0)) or len(m.group(0))>110 or re.search(r'\.arc\(|ellipse|E\(r\)',body) or 'c.beginPath(); c.moveTo(' not in body: continue
        # 앞이 if/for의 몸통(중괄호 없이)이면 건드리지 않는다
        k=s[max(0,m.start()-60):m.start()].rstrip()
        if not (k.endswith(';') or k.endswith('{') or k.endswith('}')): continue
        nb=body.replace('c.beginPath();','',1); q=nb.rstrip(); nb=q[:-len('c.stroke();')]
        new='c.beginPath(); '+s[m.start():a]+nb+'} c.stroke();'
        if show: print(s[:m.start()].count('\n')+1,s[m.start():j][:230])
        s=s[:m.start()]+new+s[j:]; n+=1; i=m.start()+len(new)
    return s,n
if __name__=='__main__':
    s=open('index_new.html',encoding='utf8').read(); t,n=merge(s); open('index_new.html','w',encoding='utf8').write(t); print('묶은 선',n)
