# link build: the game's index.html with auto PC/mobile detection and the sheet-bundle loader (c/NNN.json)
s=open('/home/claude/gun/game/index.html').read()
old="<title>Last Guardian PC</title>\n<script>window.MB_BUILD = window.MB_BUILD || 'pc';</script>"
assert old in s
s=s.replace(old,"<title>Last Guardian</title>\n<script>window.MB_BUILD = window.MB_BUILD || (function(){var h=(location.hash||'').toLowerCase();if(h==='#pc')return 'pc';if(h==='#mobile')return 'mobile';try{if(matchMedia('(pointer: coarse)').matches&&!matchMedia('(pointer: fine)').matches)return 'mobile'}catch(e){}return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)?'mobile':'pc'})();</script>")
shim=open('/home/claude/deploy3/shim.html').read()   # 원본 번호표 (addb.py 가 고친다)
import json
k=shim.index('IDX={')+4; e=shim.index('}',k)+1; IDX=json.loads(shim[k:e]); G={}
for p,n in IDX.items(): q,x=p.rsplit('.',1); d,b=q.rsplit('/',1); assert not set('|,;:"\\')&set(q); G.setdefault((n,d,x),[]).append(b)
T=';'.join(f'{n}:{d}:{x}:'+','.join(v) for (n,d,x),v in G.items())
D='(function(t){var o={};t.split(";").forEach(function(g){var a=g.split(":");a[3].split(",").forEach(function(b){o[a[1]+"/"+b+"."+a[2]]=+a[0];});});return o;})("'+T+'")'   # 같은 내용을 짧게: 묶음·폴더·확장자마다 한 번만 적는다
shim=shim[:k]+D+shim[e:]
anchor='<link rel="preconnect" href="https://fonts.googleapis.com">'; assert s.count(anchor)==1
s=s.replace(anchor,shim+anchor); open('/home/claude/deploy3/index.html','w').write(s); print(len(s.encode()))
