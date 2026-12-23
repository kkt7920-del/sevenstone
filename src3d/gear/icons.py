# 가방용 무기 아이콘(머리 쪽을 크게) + 시험 창 그림을 한 장으로 묶는다 → out/gear_th.webp
import re,base64,io; asyncio=__import__('asyncio'); from playwright.async_api import async_playwright; from PIL import Image,ImageOps; src=open('/home/claude/gear3d/export2.py').read(); TH=src[src.index("TH='''")+6:src.index("'''",src.index("TH='''")+6)]
O='/home/claude/gear3d/out/'; K=['great','gs2','gs3','gs4','ax1','ax2','ax3','ax4','mc1','mc2','mc3','mc4']+[a+x for x in 'RELMS' for a in ('gs','ax','mc')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=512'); await g.wait_for_function('window.EXP===2&&!!window.snap&&!!window.make2H'); await g.evaluate("init('/inq/rebuild/inq_body2.glb')"); I=[]
        for k in K:
            if k[-1] in 'LMS':   # 새로 조각한 무기는 그 그림을 비스듬히 눕혀 쓴다
                im=Image.open(O+f'th/{k}_rel.png').convert('RGBA'); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,(494,238)); T_=T_.rotate(-45,Image.BICUBIC); bb=T_.getbbox(); T_=T_.crop(bb); w=max(T_.size); s=int(w*(.86 if k[0]=='g' else .66)); x1=T_.width; Q=Image.new('RGBA',(s,s)); Q.paste(T_.crop((max(0,x1-s),0,x1,min(s,T_.height))),(max(0,s-x1),0)); I.append(Q.resize((96,96),Image.LANCZOS)); continue
            im=Image.open(io.BytesIO(base64.b64decode((await g.evaluate(f"({TH})({{o:make2H('{k}'),m:new THREE.Matrix4(),r:[.12,-.25,-.78]}})")).split(',')[1]))).convert('RGBA'); w=im.width; f=(.80 if k[-1] in 'RELMS' else .72) if k[0]=='g' else .56; bb=im.getbbox(); x1,y0=min(w,bb[2]+8),max(0,bb[1]-8); s=int(w*f); I.append(im.crop((x1-s,y0,x1,y0+s)).resize((96,96),Image.LANCZOS))
        await b.close()
    ids=re.search(r"const GR_TH = '([^']+)'",open('/home/claude/gun/game/gr_body.js',encoding='utf-8').read()).group(1).split(); n=-(-(len(ids)+1+len(K))//9); S=Image.new('RGBA',(864,96*n)); c0=54
    for i,k in enumerate(ids): S.alpha_composite(Image.open(O+f'th/{k}.png').convert('RGBA').resize((96,96),Image.LANCZOS),(i%9*96,i//9*96))
    S2=Image.new('RGBA',(864,96*45)); S2.paste(S.crop((0,0,864,96*6)),(0,0)); S=S2
    for j,m in enumerate(I): i=c0+j if j<12 else 78+j; S.alpha_composite(m,(i%9*96,i//9*96))
    for z in range(3):   # 갈아입는 옷 그림 (108번 칸부터)
        for i in range(8): c=108+z*8+i; S.alpha_composite(Image.open(O+f'th/z{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'):   # 방패 (66번 칸부터)
        im=Image.open(O+f'th/sh{k}_rel.png').convert('RGBA'); im=im.crop(im.getbbox()); z=90/max(im.size); im=im.resize((max(1,round(im.width*z)),round(im.height*z)),Image.LANCZOS); c=66+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for i,k in enumerate('NRELMS'):   # 활 (81번 칸부터)
        im=Image.open(O+f'th/bw{k}_rel.png').convert('RGBA'); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,(494,238)); im=T_.rotate(-38,Image.BICUBIC); im=im.crop(im.getbbox()); z=92/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=81+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for i,k in enumerate(['great','gs2','gs3','gs4','gsR','gsE','gsL','gsM','gsS']):   # 한손검은 통째로 (72번 칸부터)
        if k[-1] in 'LMS': im=Image.open(O+f'th/{k}_rel.png').convert('RGBA'); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,(494,238)); im=T_.rotate(-45,Image.BICUBIC)
        else: im=Image.open(O+f'th/{k}.png').convert('RGBA')
        im=im.crop(im.getbbox()); z=92/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=72+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for i,k in enumerate('LMS'): S.alpha_composite(Image.open(O+f'th/helm{k}.png').convert('RGBA'),((132+i)%9*96,(132+i)//9*96))
    for z in range(3):   # 궁수 옷 (135번 칸부터) · 머리띠 (156번 칸부터)
        for i in range(7): c=135+z*7+i; S.alpha_composite(Image.open(O+f'th/ra{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=156+i; S.alpha_composite(Image.open(O+f'th/cr{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'):   # 창 (162번 칸부터): 창끝 쪽을 크게
        im=Image.open(O+f'th/sp{k}_rel.png').convert('RGBA'); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,(494,238)); im=T_.rotate(-45,Image.BICUBIC); bb=im.getbbox(); w=int((bb[2]-bb[0])*.66); im=im.crop((bb[2]-w,bb[1],bb[2],bb[1]+w)).resize((92,92),Image.LANCZOS); c=162+i; S.alpha_composite(im,(c%9*96+2,c//9*96+2))
    for z in range(3):   # 창술사 갑옷 (168번 칸부터) · 날개 관 (189번 칸부터)
        for i in range(7): c=168+z*7+i; S.alpha_composite(Image.open(O+f'th/ln{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=189+i; S.alpha_composite(Image.open(O+f'th/cn{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'):   # 쌍권총 (195번 칸부터): 총구가 오른쪽 위
        im=ImageOps.flip(Image.open(O+f'th/gn{k}_rel.png').convert('RGBA').rotate(-90,expand=True)); im=im.crop(im.getbbox()).rotate(24,Image.BICUBIC,expand=True); im=im.crop(im.getbbox()); z=94/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=195+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for z in range(3):   # 레인저 옷 (201번 칸부터) · 모자 (222번 칸부터)
        for i in range(7): c=201+z*7+i; S.alpha_composite(Image.open(O+f'th/rn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=222+i; S.alpha_composite(Image.open(O+f'th/ch{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for z in range(3):   # 이단심판관 갑옷 (228번 칸부터) · 철가면 (249번 칸부터)
        for i in range(7): c=228+z*7+i; S.alpha_composite(Image.open(O+f'th/qn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=249+i; S.alpha_composite(Image.open(O+f'th/cq{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'):   # 산탄총 (255번 칸부터): 총구가 오른쪽 위
        im=ImageOps.flip(Image.open(O+f'th/sg{k}_rel.png').convert('RGBA').rotate(-90,expand=True)); im=im.crop(im.getbbox()).rotate(38,Image.BICUBIC,expand=True); im=im.crop(im.getbbox()); z=94/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=255+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for z in range(3):   # 스피릿 옷 (261번 칸부터) · 베레모 (282번 칸부터)
        for i in range(7): c=261+z*7+i; S.alpha_composite(Image.open(O+f'th/tn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMSB'): c=282+i; S.alpha_composite(Image.open(O+f'th/ct{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'):   # 사제 망치 (289번 칸부터): 머리가 오른쪽 위 · 방패 (295번 칸부터)
        im=Image.open(O+f'th/hm{k}_rel.png').convert('RGBA'); im=im.crop(im.getbbox()); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,((1500-im.width)//2,(1500-im.height)//2)); im=T_.rotate(-45,Image.BICUBIC); im=im.crop(im.getbbox()); z=94/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=289+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
        im=Image.open(O+f'th/ps{k}_rel.png').convert('RGBA'); im=im.crop(im.getbbox()); z=92/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=295+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for z in range(3):   # 사제 옷 (301번 칸부터) · 투구 (322번 칸부터)
        for i in range(7): c=301+z*7+i; S.alpha_composite(Image.open(O+f'th/pn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=322+i; S.alpha_composite(Image.open(O+f'th/cp{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for n,(p_,a_) in enumerate((('dg',-38),('pd',38))):   # 도적 단검 (328번 칸부터) · 패리 대거 (334번 칸부터)
        for i,k in enumerate('NRELMS'): im=Image.open(O+f'th/{p_}{k}_rel.png').convert('RGBA'); im=im.crop(im.getbbox()); T_=Image.new('RGBA',(1500,1500)); T_.alpha_composite(im,((1500-im.width)//2,(1500-im.height)//2)); im=T_.rotate(a_,Image.BICUBIC); im=im.crop(im.getbbox()); z=92/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=328+n*6+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for z in range(3):   # 도적 옷 (340번 칸부터) · 두건 (361번 칸부터)
        for i in range(7): c=340+z*7+i; S.alpha_composite(Image.open(O+f'th/vn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMSB'): c=361+i; S.alpha_composite(Image.open(O+f'th/cv{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMSABDW'):   # 격투가 글러브 (368번 칸부터, ABD 는 401번부터)
        im=Image.open(O+f'th/kg{k}_rel.png').convert('RGBA'); z=93/max(im.size); im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS); c=368+i if i<6 else 395+i; S.alpha_composite(im,(c%9*96+(96-im.width)//2,c//9*96+(96-im.height)//2))
    for z in range(3):   # 격투가 도복 (374번 칸부터) · 머리띠 (395번 칸부터)
        for i in range(7): c=374+z*7+i; S.alpha_composite(Image.open(O+f'th/wn{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    for i,k in enumerate('NRELMS'): c=395+i; S.alpha_composite(Image.open(O+f'th/cw{k}.png').convert('RGBA'),(c%9*96,c//9*96))
    S.save(O+'gear_th.webp',quality=92); print(len(ids),S.size)
asyncio.run(main())
