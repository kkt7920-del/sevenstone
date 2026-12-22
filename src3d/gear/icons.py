# 가방용 무기 아이콘(머리 쪽을 크게) + 시험 창 그림을 한 장으로 묶는다 → out/gear_th.webp
import re,base64,io; exec(open('/tmp/g1.py').read().split('async def main')[0]); src=open('/home/claude/gear3d/export2.py').read(); TH=src[src.index("TH='''")+6:src.index("'''",src.index("TH='''")+6)]
O='/home/claude/gear3d/out/'; K=['great','gs2','gs3','gs4','ax1','ax2','ax3','ax4','mc1','mc2','mc3','mc4']+[a+x for x in 'RELMS' for a in ('gs','ax','mc')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=512'); await g.wait_for_function('window.EXP===2&&!!window.snap&&!!window.make2H'); await g.evaluate("init('/inq/rebuild/inq_body2.glb')"); I=[]
        for k in K:
            im=Image.open(io.BytesIO(base64.b64decode((await g.evaluate(f"({TH})({{o:make2H('{k}'),m:new THREE.Matrix4(),r:[.12,-.25,-.78]}})")).split(',')[1]))).convert('RGBA'); w=im.width; f=(.80 if k[-1] in 'RELMS' else .72) if k[0]=='g' else .56; bb=im.getbbox(); x1,y0=min(w,bb[2]+8),max(0,bb[1]-8); s=int(w*f); I.append(im.crop((x1-s,y0,x1,y0+s)).resize((96,96),Image.LANCZOS))
        await b.close()
    ids=re.search(r"const GR_TH = '([^']+)'",open('/home/claude/gun/game/gr_body.js',encoding='utf-8').read()).group(1).split(); n=-(-(len(ids)+1+len(K))//9); S=Image.new('RGBA',(864,96*n)); c0=54
    for i,k in enumerate(ids): S.alpha_composite(Image.open(O+f'th/{k}.png').convert('RGBA').resize((96,96),Image.LANCZOS),(i%9*96,i//9*96))
    S2=Image.new('RGBA',(864,96*15)); S2.paste(S.crop((0,0,864,96*6)),(0,0)); S=S2
    for j,m in enumerate(I): i=c0+j if j<12 else 78+j; S.alpha_composite(m,(i%9*96,i//9*96))
    for z in range(3):   # 갈아입는 옷 그림 (108번 칸부터)
        for i in range(8): c=108+z*8+i; S.alpha_composite(Image.open(O+f'th/z{z}_{i}.png').convert('RGBA'),(c%9*96,c//9*96))
    S.save(O+'gear_th.webp',quality=92); print(len(ids),S.size)
asyncio.run(main())
