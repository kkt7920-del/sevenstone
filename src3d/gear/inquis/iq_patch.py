p='/home/claude/gun/game/gr_body.js'; s=open('/tmp/gr_body.rg_live.js',encoding='utf-8').read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("|| c === 'rng', GR_LB = {","|| c === 'rng' || c === 'inq', GR_LB = {"); R("rng: 'char_gun_0' };","rng: 'char_gun_0', inq: 'char_priest_1' };")
R("rng: 1.12 }","rng: 1.12, inq: 1.10 }"); R("inq: .991,","inq: .92,")
R("  if (cls === 'rng') { if (GRX.d.rng_)","  if (cls === 'inq') { if (GRX.d.inq_) return GRX.d.inq_; const [W, K] = await Promise.all(['iqb', 'wsi'].map(grLoad)); return GRX.d.inq_ = { ...W, k: 'inq', clip: K.clip, foot: undefined, wsk: 1 }; }   // 이단심판관: 전사 뼈대로 옮긴 몸 + 한손 철퇴 동작\n  if (cls === 'rng') { if (GRX.d.rng_)")
exec(open('/tmp/iq_patch2.py').read()) if __import__('os').path.exists('/tmp/iq_patch2.py') else None
open(p,'w',encoding='utf-8').write(s)
