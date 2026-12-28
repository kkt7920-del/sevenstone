# 궁수: 몸(전사 뼈대로 옮김) → g_arc.wasm, 동작 → g_wsb.wasm, 시위·화살 → g_arw.wasm, 화살통 → g_quiv.wasm.  인자: body clip item
import sys,asyncio,json,base64,os,math,numpy as np,cv2
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'; do=sys.argv[1:] or ['body','clip','item']
def save(n,it,man): it['man']=json.dumps(man).encode(); write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_{n}.wasm'); os.remove(O+'t.bin'); print(n,os.path.getsize(O+f'g_{n}.wasm')//1024,'K',man.get('n',''),flush=True)
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.U=[];s.I=[];s.R=[]
    def add(s,P,N,U,I): b=len(s.P); s.P+=list(P); s.N+=list(N); s.U+=list(U); s.I+=[b+i for i in I]
    def cut(s): a=sum(r[1] for r in s.R); s.R.append([a,len(s.I)-a])
    def lathe(s,prof,ax,o,n=8,cap=True):
        """prof: [(길이, 반지름, v)], ax: 축 방향, o: 시작점"""
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); u=np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [0,1,0]); u/=np.linalg.norm(u); w=np.cross(ax,u); P=[];N=[];U=[];I=[]
        for j,(l,r,v,u0,u1) in enumerate(prof):
            a=prof[min(j+1,len(prof)-1)]; b=prof[max(j-1,0)]; sl=(b[1]-a[1])/((a[0]-b[0]) or 1e9)
            for k in range(n+1): t=2*math.pi*k/n; d=u*math.cos(t)+w*math.sin(t); P.append(np.array(o)+ax*l+d*r); q=d+ax*sl; N.append(q/np.linalg.norm(q)); U.append((u0+(u1-u0)*k/n,v))
        for j in range(len(prof)-1):
            for k in range(n): a=j*(n+1)+k; b=a+n+1; I+=[a,b,a+1,a+1,b,b+1]
        s.add(P,N,U,I)
    def quad(s,p,uv,two=True):
        p=[np.array(q,float) for q in p]; n=np.cross(p[1]-p[0],p[2]-p[0]); n/=np.linalg.norm(n); s.add(p,[n]*4,uv,[0,1,2,0,2,3]); 
        if two: s.add(p,[-n]*4,uv,[0,2,1,0,3,2])
    def out(s,name,tex):
        P=np.array(s.P,np.float32); q=float(np.abs(P).max()); n=len(P); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P/q*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.array(s.N)*127); uv=np.round(np.clip(np.array(s.U),0,1)*65535).astype('<u2'); ok,w=cv2.imencode('.webp',tex,[cv2.IMWRITE_WEBP_QUALITY,92]); save(name,{'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.array(s.I,'<u2').tobytes(),'webp':w.tobytes()},{'n':n,'q':q,'ranges':s.R})
def tex():
    r=np.random.default_rng(3); T=np.zeros((256,256,3),np.float32); n=cv2.resize(r.random((8,64)),(256,256),interpolation=cv2.INTER_CUBIC); g=cv2.resize(r.random((64,64)),(256,256),interpolation=cv2.INTER_CUBIC)
    def band(a,b,c,k=.35,m=n): T[a:b]=np.array(c[::-1],np.float32)*(1-k/2+k*m[a:b])[...,None]
    band(0,32,(.80,.76,.66),.15); band(32,64,(.50,.31,.16)); band(64,96,(.62,.63,.65),.2); band(96,128,(.86,.84,.78),.25)   # 시위 · 화살대 · 촉 · 깃
    band(128,208,(.33,.19,.105),.45,g); band(208,232,(.58,.40,.20),.3,g); band(232,256,(.17,.10,.06),.3,g)   # 화살통 가죽 · 테 · 안쪽
    for x in range(0,256,7): T[96:128,x:x+1]*=.72
    for x in range(6,256,20): T[212:228,x:x+5]*=1.5
    return (np.clip(T,0,1)*255).astype(np.uint8)
def items():
    M=Mesh(); M.lathe([(0,1,.06,.1,.9),(1,1,.06,.1,.9)],(1,0,0),(0,0,0),6); M.cut(); y=lambda px:px/256
    def arrow(m,o,ax,L=.50,k=1.):
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); u=np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [0,1,0]); u/=np.linalg.norm(u); w=np.cross(ax,u); o=np.array(o,float)
        m.lathe([(0,.0062*k,y(48),0,.4),(L-.045,.0062*k,y(48),0,.4)],ax,o,6); m.lathe([(L-.055,.0068*k,y(80),0,.5),(L-.048,.0155*k,y(80),0,.5),(L,.0005,y(80),0,.5)],ax,o,4)
        for t in (90,210,330): d=u*math.cos(math.radians(t))+w*math.sin(math.radians(t)); m.quad([o+ax*.012+d*.004,o+ax*.085+d*.004,o+ax*.070+d*.024*k,o+ax*.004+d*.026*k],[(0,y(124)),(.5,y(124)),(.45,y(100)),(0,y(100))])
    arrow(M,(0,0,0),(1,0,0)); M.cut(); M.out('arw',tex())
    # 화살통: 전사 기본 자세의 등 뒤, 위쪽이 오른어깨로
    A=json.load(open(O+'bind_war.json')); ro=A['o']; pos=lambda n:np.linalg.inv(np.array(A['b'][n]).reshape(4,4).T)[:3,3]; Mi=np.linalg.inv(np.array(A['m']).reshape(4,4).T); s3=(Mi@np.r_[pos('Spine3'),1])[:3]
    d=read_wasm(O+'g_arc.wasm'); m=json.loads(d['man']); P=np.frombuffer(d['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; k=(abs(P[:,0]-s3[0])<.09)&(P[:,1]>s3[1]-.16)&(P[:,1]<s3[1]+.04); back=P[k][:,2].min(); print('등뼈',s3,'등 뒤 끝',back)
    ax=np.array([-.42,.90,-.06]); ax/=np.linalg.norm(ax); c=np.array([s3[0]-.005,s3[1]-.095,back-.036]); L=.255; o=c-ax*L*.5; Q=Mesh(); v=lambda a:y(a)
    Q.lathe([(-.004,.004,v(140),0,1),(0,.029,v(140),0,1),(.012,.032,v(150),0,1),(.10,.035,v(170),0,1),(L-.03,.040,v(200),0,1)],ax,o,14); Q.lathe([(L-.032,.0425,v(214),0,1),(L-.028,.0445,v(216),0,1),(L-.004,.0455,v(226),0,1),(L,.042,v(229),0,1),(L-.012,.036,v(240),0,1),(L-.05,.030,v(250),0,1)],ax,o,14); Q.lathe([(.045,.0355,v(214),0,1),(.048,.0375,v(218),0,1),(.060,.0378,v(224),0,1),(.063,.0360,v(228),0,1)],ax,o,14)
    u=np.cross(ax,[0,0,1]); u/=np.linalg.norm(u); w=np.cross(ax,u)
    for a,b,e in ((0,0,.150),(.018,.006,.135),(-.018,.008,.142),(.008,-.018,.128),(-.012,-.016,.146),(.022,-.010,.118)): t=o+ax*(L+e)+u*a*1.35+w*b*1.35; arrow(Q,t,-(ax-(u*a+w*b)*2.2),.24,1.05)
    Q.cut(); Q.out('quiv',tex()); json.dump({'bone':ro.index('Spine3')},open(O+'quiv.json','w'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        async def page(): g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('window.EXP===2&&!!window.expArc&&!!window.poseArc&&!!window.snap'); return g
        if 'body' in do:
            g=await page(); await g.evaluate("init('/gear3d/cls/archer0.glb')"); await g.evaluate("frame()"); cu=json.loads(await g.evaluate("curlHands({r:.0115,k0:.42})")); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            j=json.loads(await g.evaluate("A=>expArc(12000,A)",json.load(open(O+'bind_war.json')))); it={q:base64.b64decode(j[q]) for q in ('pos','nor','uv','idx','J','W')}; it['webp']=base64.b64decode(j['tex'].split(',')[1]); save('arc',it,{'n':j['n'],'q':j['q'],'ranges':j['ranges'],'zn':1,'grip':{'R':cu['R'],'L':cu['L']}}); print(j['ranges']); await g.close()
        if 'clip' in do:
            grip=json.loads(read_wasm(O+'g_arc.wasm')['man'])['grip']; gr,gl=json.dumps(grip['R']),json.dumps(grip['L']); g=await page(); await g.evaluate("init('/gear3d/cls/sword1b.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest(); B.Head.scale.setScalar(.82)")
            I=json.loads(await g.evaluate("JSON.stringify(Object.fromEntries(Object.entries(ARP).map(([k,v])=>[k,{n:v.n,st:v.st,ar:v.ar}])))")); I={'run':{'n':16}}; OLD=read_wasm('/home/claude/deploy2/anim/gear/g_wsb.wasm'); OM=json.loads(OLD['man']); it={k:v for k,v in OLD.items() if k!='man'}; C=OM['clip']
            for nm,x in I.items():
                n=x['n']; call=f"gaitArc('{nm}',k/16,{gr},{gl})" if nm in ('walk','run','runb') else f"poseArc('{nm}',k,{gr},{gl})"
                R=json.loads(await g.evaluate(f"(()=>{{ const o={{skin:[],Head:[],R_Wrist:[],L_Wrist:[],e:[0,0]}}; window.__px=null; for(let k=0;k<{n};k++){{ const r={call}; o.e[0]=Math.max(o.e[0],r.miss); o.e[1]=Math.max(o.e[1],r.left); const f=JSON.parse(expFrame()); o.skin.push(...f.s); for(const q of ['Head','R_Wrist','L_Wrist']) o[q].push(...f[q]); }} return JSON.stringify(o); }})()"))
                e=R.pop('e'); q=max(abs(np.array(v)).max() for v in R.values())/32767
                for k,v in R.items(): it[f'{nm}.{k}']=np.round(np.array(v)/q).astype('<i2').tobytes()
                C[nm]={'n':n,'bones':len(R['skin'])//(12*n),'s':float(q),**{k:x[k] for k in ('st','ar') if x.get(k)}}; print(nm,n,'못 미친 거리',e)
            save('wsb_t',it,{'clip':C}); await g.close()
        await b.close()
    if 'item' in do: items()
asyncio.run(main())
