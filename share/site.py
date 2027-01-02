# 공유 주소(깃허브 페이지)용 게임 폴더를 짓는다: python3 site.py
import pickle,os,shutil,re,json,struct,subprocess
from ana import path,parse,G,A,F,H,BL,FP,s
import gana_lib as gl
O='/home/claude/site'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O)
def put(src,rel):
    d=O+'/'+rel; os.makedirs(os.path.dirname(d),exist_ok=True); shutil.copyfile(src,d)
def leb(n):
    o=b''
    while 1:
        x=n&127; n>>=7
        if n: o+=bytes([x|128])
        else: return o+bytes([x])
# 1) 그림·소리 묶음: 쓰는 것만, 묶음 안에서 안 쓰는 그림은 뺀다
IDX={}
for i,g in G.items():
    for d,e,n in g:
        for x in n: IDX[f'{d}/{x}.{e}']=i
sv=0
for i in G:
    b=open(path(i),'rb').read(); h,base=parse(b)
    if i!=386 and any(k.endswith('.mp3') for k in h):   # 소리는 낱개 파일로
        for k,(o,n) in h.items():
            if k.endswith('.mp3') and IDX.get(k)==i: os.makedirs(os.path.dirname(O+'/'+k),exist_ok=True); open(O+'/'+k,'wb').write(b[base+o:base+o+n])
        h={k:v for k,v in h.items() if not k.endswith('.mp3')}
        if not any(IDX.get(k)==i for k in h): continue
    keep={k:v for k,v in h.items() if IDX.get(k)==i}; waste=len(b)-sum(v[1] for v in keep.values()); rel='c/%03d.wasm'%i
    if waste<60000: put(path(i),rel); continue
    body=b''; nh={}
    for k,(o,n) in keep.items(): nh[k]=[len(body),n]; body+=b[base+o:base+o+n]
    j=json.dumps(nh,separators=(',',':')).encode(); p=struct.pack('<I',len(j))+j+body; name=b'bundle'
    # 원래 머리 이름 길이를 따른다
    q=9
    while b[q]&128: q+=1
    q+=1; nl=b[q]; name=b[q+1:q+1+nl]; sec=leb(nl)+name+p; out=b'\0asm\1\0\0\0\0'+leb(len(sec))+sec
    os.makedirs(O+'/c',exist_ok=True); open(O+'/'+rel,'wb').write(out); h2,b2=parse(out); assert h2==nh and out[b2:]==body; sv+=len(b)-len(out)
put('tstch.json','tstch.json')   # 시험용 캐릭터
# 2) 나머지 파일
for p,q in FP.items():
    if p=='index.html' or not q.get('sha256') or p.startswith('c/'): continue
    put(H[q['sha256']],p)
# 3) 장비·음성·효과 그림
for k,i in gl.GR.items(): put(H[A[i]['sha256']],f'anim/gear/gear_{k}.webp' if A[i]['content_type']=='image/webp' else (f'anim/gear/w3_{k[2:]}.wasm' if k.startswith('w3') else f'anim/gear/g_{k}.wasm'))
for k,i in gl.VO.items(): put(H[A[i]['sha256']],f'vo/{k}.mp3')
for k,i in gl.PRC.items(): put(H[A[i]['sha256']],f'anim/{k}.webp')
put(H[A['1f3bbf4508711c69f2a8e6c407a96d8e']['sha256']],'art/main_bg.mp4')
put(H[A['1749eb2c67057018296b301a6a28d643']['sha256']],'c/386.wasm') if '1749eb2c67057018296b301a6a28d643' in A else print('목소리 묶음 따로')
import hashlib
for f in os.listdir('hv'):
    if f.endswith('_h.mp4'): put('hv/'+f,'intro/'+f)
for f in os.listdir('/home/claude/work/vid'): put('/home/claude/work/vid/'+f,'intro/'+f)
U='https://kkt7920-del.github.io/sevenstone/'; hd=open('index_new.html',encoding='utf8').read(); D='일곱 보석을 찾아 떠나는 마지막 가디언의 이야기. 설치 없이 바로 플레이하는 쿼터뷰 액션 RPG'
meta=f'''<link rel="icon" href="icon192.png"><link rel="apple-touch-icon" href="icon192.png"><link rel="manifest" href="app.webmanifest"><meta name="theme-color" content="#0e131a"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="LAST GUARDIAN"><meta name="description" content="{D}"><meta property="og:type" content="website"><meta property="og:title" content="LAST GUARDIAN"><meta property="og:description" content="{D}"><meta property="og:url" content="{U}"><meta property="og:image" content="{U}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'''
a='<meta charset=utf8>'; assert hd.count(a)==1; open(O+'/index.html','w',encoding='utf8').write(hd.replace(a,a+meta))
for x in os.listdir('artnew'): shutil.copyfile('artnew/'+x,O+'/art/'+x)
for x in os.listdir('a8new'): os.makedirs(O+'/a8',exist_ok=True); shutil.copyfile('a8new/'+x,O+'/a8/'+x)
for x in os.listdir('sfxnew'): shutil.copyfile('sfxnew/'+x,O+'/sfx/'+x)
for x in os.listdir('a8sp'): os.makedirs(O+'/a8',exist_ok=True); shutil.copyfile('a8sp/'+x,O+'/a8/'+x)
for x in ('og.jpg','icon192.png','icon512.png'): shutil.copyfile(x,O+'/'+x)
json.dump({'name':'LAST GUARDIAN','short_name':'LAST GUARDIAN','description':D,'start_url':'./','scope':'./','display':'fullscreen','background_color':'#0e131a','theme_color':'#0e131a','lang':'ko','icons':[{'src':f'icon{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]},open(O+'/app.webmanifest','w'),ensure_ascii=False)
shutil.copyfile('sw.js',O+'/sw.js'); open(O+'/.nojekyll','w').close()
M={}
for d,_,fs in os.walk(O):
    for x in fs:
        p=os.path.relpath(d+'/'+x,O)
        if p in('index.html','sw.js','.nojekyll') or p.endswith('.mp4'): continue
        M[p]=hashlib.sha256(open(O+'/'+p,'rb').read()).hexdigest()[:8]
json.dump(M,open(O+'/files.json','w'),separators=(',',':'),sort_keys=True); print('줄인 것',sv/1e6,'파일',len(M))
