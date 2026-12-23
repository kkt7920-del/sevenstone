# 따로 만든 머리(g_hd<직업>)를 몸에 함께 그린다
p='/home/claude/gun/game/gr_body.js'; s=open(p,encoding='utf-8').read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("const [W, K] = await Promise.all(['spr', 'wst'].map(grLoad)); return GRX.d.spr_ = { ...W, k: 'spr',","const [W, K, hdm] = await Promise.all(['spr', 'wst', 'hdspr'].map(grLoad)); return GRX.d.spr_ = { ...W, hdm, k: 'spr',")
R("  const B = up(D), XU = new Map(),","  const B = up(D), HU = D.hdm && !H && up(D.hdm), XU = new Map(),")
R("null, .16); ZB.forEach((z, i) => z && body(z, [p.Z[i].ranges[i]]","null, .16); if (HU) body(HU, [[0, XB[3] && D.hdm.hatn || D.hdm.ranges[0][1]]], null, .12); ZB.forEach((z, i) => z && body(z, [p.Z[i].ranges[i]]")
R("bodies: [D, ...(p.Z || []),","bodies: [D, D.hdm, ...(p.Z || []),")
open(p,'w',encoding='utf-8').write(s)
