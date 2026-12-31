import json, re, sys
body=open('ld0_body.js').read()+'\n'+open('sg_body.js').read().replace('__SGM__', open('sgm.json').read().strip())+'\n'+open('mg_body.js').read()+'\n'+open('dr_body.js').read()+'\n'+open('sw_body.js').read()+'\n'+open('kb_body.js').read()+'\n'+open('ar_fx.js').read()+'\n'+open('ar_body.js').read()+'\n'+open('sg_veh.js').read().replace('__VMAN__', open('veh/veh_man.json').read().strip()).replace('__FXMAN__', open('fx/fxman.json').read().strip())+'\n'+open('bm_body.js').read()+'\n'+open('c1_body.js').read()+'\n'+open('q1_body.js').read()+'\n'+open('ep_body.js').read()+'\n'+open('sk_body.js').read()+'\n'+open('bt_body.js').read()+'\n'+open('mo_body.js').read()+'\n'+(open('wm_thumbs_lite.js').read() if __import__('os').path.exists('wm_thumbs.js') else '')+'\n'+open('wm_body.js').read()+'\n'+open('c1x_body.js').read()+'\n'+open('st_body.js').read()+'\n'+open('bl_body.js').read()+'\n'+open('it_body.js').read()+'\n'+open('snd_body.js').read()+'\n'+open('tm_body.js').read()+'\n'+open('sp_body.js').read()+'\n'+open('bal_body.js').read()+'\n'+open('perf_body.js').read()+'\n'+open('qa_body.js').read()+'\n'+open('tv_body.js').read()+'\n'+open('ms_body.js').read()+'\n'+open('pd_body.js').read()+'\n'+open('lt_body.js').read()+'\n'+open('nv_body.js').read().replace('__NVLIST__', open('nv_list.json').read()).replace('__NVIDX__', open('nv_idx.json').read())+'\n'+open('dl_body.js').read()+'\n'+open('c2_body.js').read().replace('__C2RECTS__', open('/home/claude/c2art/b/rects.json').read()).replace('__C2MAN__', open('/home/claude/c2art/man_c2.json').read())+'\n'+open('brk_body.js').read()+'\n'+open('qa_auto_body.js').read()+'\n'+open('c2boss_body.js').read()+'\n'+open('bossline_body.js').read()+'\n'+open('c1map_body.js').read()+'\n'+open('dg_body.js').read()+'\n'+open('mv_body.js').read()+'\n'+open('ck_body.js').read()+'\n'+open('c2r_body.js').read()+'\n'+open('gd_body.js').read()+'\n'+open('bv_body.js').read()+'\n'+open('au_body.js').read()+'\n'+open('fm_body.js').read()+'\n'+open('sb_body.js').read()+'\n'+open('gm_body.js').read()+'\n'+open('env_body.js').read()+'\n'+open('c2x_body.js').read()+'\n'+open('qv_body.js').read().replace('__QVLIST__', open('/home/claude/vo_q/qv_list.json').read()).replace('__QVIDX__', open('/home/claude/vo_q/qv_idx.json').read())+'\n'+open('lord2_body.js').read()+'\n'+open('c3_body.js').read().replace('__C3MAN__', open('/home/claude/c3mon/man_c3g.json').read()).replace('__C3ART3__', open('/home/claude/c3mon/terr/art3_all.json').read())+'\n'+open('c4_body.js').read().replace('__C4MAN__', open('/home/claude/c4mon/man_c4.json').read()).replace('__C4DLMAN__', open('/home/claude/c4mon/fx/man_game.json').read()).replace('__C4ARMAN__', open('/home/claude/c4mon/fx/man_ar.json').read())+'\n'+open('c5_body.js').read().replace('__C5MAN__', open('/home/claude/c5mon/man_c5.json').read())+'\n'+open('c6_body.js').read().replace('__C6MAN__', open('/home/claude/c6mon/man_c6.json').read())+'\n'+open('h3_body.js').read().replace('__H3ART__', open('/home/claude/haul3/h3art.json').read())+'\n'+open('tw_body.js').read().replace('__TWART__', open('/home/claude/towns2/twart.json').read()).replace('__C7ART__', open('/home/claude/c7s2/art.json').read())+'\n'+open('hf_body.js').read()+'\n'+open('wk_body.js').read()+'\n'+open('hb_body.js').read()+'\n'+open('dk_body.js').read()+'\n'+open('iv_body.js').read()+'\n'+open('sh_body.js').read()+'\n'+open('fl_body.js').read()+'\n'+open('np_body.js').read()+'\n'+open('cs_body.js').read()+'\n'+open('hh_body.js').read()+'\n'+open('lp_body.js').read()+'\n'+open('hit_body.js').read()+'\n'+open('sm_body.js').read()+'\n'+open('dth_body.js').read()+'\n'+open('qp_body.js').read()+'\n'+open('rec_body.js').read()+'\n'+open('fx2_body.js').read()+'\n'+open('prc_body.js').read()+'\n'+open('sv_body.js').read()+'\n'+open('gr_body.js').read()+'\n'+open('/home/claude/mk3/mk3_core.js').read()+'\n'+open('mk3_body.js').read()+'\n'+open('gk_body.js').read()+'\n'+open('gi_body.js').read()+'\n'+open('bg_body.js').read()+'\n'+open('zi_body.js').read()+'\n'+open('jw_body.js').read()+'\n'+open('cx_body.js').read()+'\n'+open('sf_body.js').read()+'\n'+open('sfh_body.js').read()+'\n'+open('sf1_body.js').read()+'\n'+open('sf2_body.js').read()+'\n'+open('sf3_body.js').read()+'\n'+open('sf4_body.js').read()+'\n'+open('sf5_body.js').read()+'\n'+open('sf6_body.js').read()+'\n'+open('sf7_body.js').read()+'\n'+open('sf8_body.js').read()+'\n'+open('sf9_body.js').read()+'\n'+open('sfA_body.js').read()+'\n'+open('stv_body.js').read()+'\n'+open('tg_body.js').read()+'\n'+open('drg_body.js').read()+'\n'+open('ap_body.js').read()+'\n'+open('bd_body.js').read()+'\n'+open('c7b_body.js').read()+'\n'+open('c7_body.js').read()+'\n'+open('c7s_body.js').read()+'\n'+open('c7g_body.js').read().replace('__C7GMAN__', open('/home/claude/c7boss/man_c7g.json').read())+'\n'+open('c7q_body.js').read().replace('__C7QMAN__', open('/home/claude/c7s3/man_c7q.json').read())+'\n'+open('c7m_body.js').read().replace('__C7MMAN__', open('/home/claude/c7s3/man_c7m.json').read())+'\n'+open('c7p_body.js').read()+'\n'+open('br_body.js').read()+'\n'+open('tb_body.js').read()+'\n'+open('ct_body.js').read().replace('__CTMAN__', open('/home/claude/cart3/man.json').read()).replace('__CTFR__', open('/home/claude/cart3/cartf.json').read())+'\n'+open('mat_body.js').read()+'\n'+open('bph_body.js').read()+'\n'+open('pt_body.js').read()+'\n'+open('old_body.js').read()+'\n'+open('tmb_body.js').read()+'\n'+open('pr_body.js').read()+'\n'+open('bte_body.js').read()+'\n'+open('bld_body.js').read()+'\n'+open('mrg_body.js').read()+'\n'+open('stb_body.js').read()+'\n'+open('gf_body.js').read()+'\n'+open('ml_body.js').read()+'\n'+open('qd_body.js').read().replace('__QMAN__', open('/home/claude/c7s3/man_q.json').read())+'\n'+open('w3t_body.js').read()+'\n'+open('w3_body.js').read()+'\n'+open('lz_body.js').read()+'\n'+open('ld_body.js').read().replace('__LDZA__', open('ld_za.json').read()).replace('__LDVS__', open('ld_vs.txt').read().strip())+'\n'+open('op_body.js').read()+'\n'+open('al_body.js').read()+'\n'+open('al2_body.js').read()
man=json.load(open('sg_man.json'))
for fn in ['index.html','mobile.html']:
  s=open(fn.replace('.html','_pre_sg.html')).read()
  for a0,b0 in [   # 12-31: 몸을 맴돌던 장신구 불빛 삭제 · 메카닉 열량 마무리 = 손목 슈터
    ("floater(m.x, m.y, (crit ? '치명 ' : '') + a, o.color || (crit ? '#ffd27a' : '#f4f0e6'), crit ? 19 : 14, m.def.h + 6)", "floater(m.x, m.y, '' + a, crit ? '#ff3a2e' : o.color || '#f4f0e6', crit ? 19 : 14, m.def.h + 6)"),   # 치명타 = 글자 없이 빨간 숫자 (규디 12-31)
    ("color: cr ? '#ffd27a' : '#c8e88a' }, o.o || {}));\n  if (cr) floater(t.x, t.y, '치명!', '#ffd27a', 13, t.def.h + 16);", "color: cr ? '#ff3a2e' : '#c8e88a' }, o.o || {}));"),
      ("const t = P && P.gear && (P.gear.neck || P.gear.ring || P.gear.ear); if (!t) return;","return;   // 규디 요청: 몸을 맴도는 불빛 없음\n  const t = null;"),
      ("  for (let k = 0; k < 8; k++) { const p = (time * .45 + k / 8) % 1, an = k * 2.4 + time * .8,","  for (let k = 0; k < 0; k++) { const p = (time * .45 + k / 8) % 1, an = k * 2.4 + time * .8,"),
      ("  if (GEM_SLOTS.includes(it.slot) && it.gem != null) { const G = GEMS[it.gem]; return `<div class=\"lookrow\"><i style=\"background:rgb(${G.col})\"></i>몸 주위를 도는 ${G.n} 빛 ${1 + it.rar}개</div>`; }\n",""),
      ("fin: '이온 폭풍'","fin: '손목 슈터'"),
      ("""    ctx.globalAlpha = clamp(a, 0, 1); ctx.font = `800 ${Math.round(f.size * pop)}px "IBM Plex Sans KR", sans-serif`;
    if (f.size > 16) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(80,30,0,.85)'; ctx.strokeText(f.text, x, y); }
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText(f.text, x + 1, y + 1.5); ctx.fillStyle = f.color; ctx.fillText(f.text, x, y);
""","    if (x < -90 || x > VW + 90 || y < -20 || y > VH + 60) continue; opFloat(ctx, f.text, f.size, f.color, x, y, pop, clamp(a, 0, 1));\n"),
      ("const cv = $('cv'), ctx = cv.getContext('2d');","const cv = $('cv'), ctx = cv.getContext('2d', { alpha: false });"),
      ("  if (ZONE.bg && SPR[ZONE.bg]) {\n    if (bgPatKey","  if (ZONE.bg && SPR[ZONE.bg] && !opFull()) {\n    if (bgPatKey"),
      ("const g = ctx.createRadialGradient(x, y, 0, x, y, p.r); g.addColorStop(0, `rgba(176,188,204,${.22 * mistA * town})`); g.addColorStop(1, 'rgba(176,188,204,0)');\n      ctx.fillStyle = g; ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2);","opPuff(ctx, x, y, p.r, .22 * mistA * town);"),
      ("""    const inner = Math.min(VW, VH) * .22, outer = Math.max(VW, VH) * .62;
    const g = ctx.createRadialGradient(px, py, inner, px, py, outer);
    g.addColorStop(0, 'rgba(150,164,184,0)'); g.addColorStop(.55, `rgba(150,164,184,${mistA * .5})`); g.addColorStop(1, `rgba(120,134,156,${mistA * .95})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  const v = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .4, VW / 2, VH / 2, Math.max(VW, VH) * .75);
  v.addColorStop(0, 'rgba(5,8,12,0)'); v.addColorStop(1, 'rgba(5,8,12,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
""","""    opVeil(ctx, px, py, mistA);
  } else opVeil(ctx, 0, 0, -1);
"""),
      ("{ m.mv = .15; m.sdx = mdx - mdy; m.sdy = (mdx + mdy) * .5; } else m.mv = Math.max(0, (m.mv || 0) - dt); }\n}\nfunction updMonsterInner","{ m.mv = .15; m.sdx = mdx - mdy; m.sdy = (mdx + mdy) * .5; mlStep(m, dt, Math.hypot(mdx, mdy)); } else m.mv = Math.max(0, (m.mv || 0) - dt); }\n}\nfunction updMonsterInner"),
      ("""    m.wt -= dt;
    if (m.wt <= 0) { m.wt = 2 + rnd() * 4; const a = rnd() * TAU, r = rnd() * 2.5; m.wx = m.hx + Math.cos(a) * r; m.wy = m.hy + Math.sin(a) * r; }
    if (dxy(m.x, m.y, m.wx, m.wy) > .2) { if (!stepToward(m, m.wx, m.wy, d.spd * .4 * dt)) m.wt = 0; }
""","    mlRoam(m, dt, d, slow);\n"),
      ("return drawA8(c, k, 'move', t * 1000 / A8[k + '_move_SE'].ms + m.seed * 3,","return drawA8(c, k, 'move', (m.mph != null && !(o.float || o.wob) ? m.mph : t) * 1000 / A8[k + '_move_SE'].ms + m.seed * 3,"),
      ("desc: '오른팔 손목 슈터로 5발 연사(각 90% 피해)', fn: mkWrist,","fin: 1, desc: '오른팔 손목 슈터로 5발 연사(각 90% 피해) · [열량 마무리] 모은 열량을 모두 써서 중첩마다 피해 +30%, 열량은 빨리 식음 · 중첩마다 주변 적 0.3초 기절', fn: mkWrist,"),
      ("'desc', 'g', 'dev']) delete s[k]; const ic = o.ic; delete o.ic; Object.assign(s, o); if (oldIc[ic] != null) ICONS[`mech:0:","'desc', 'g', 'dev', 'fin']) delete s[k]; const ic = o.ic; delete o.ic; Object.assign(s, o); if (oldIc[ic] != null) ICONS[`mech:0:")]:
    assert s.count(a0)==1,('1231',a0[:50],s.count(a0)); s=s.replace(a0,b0)
  for a0,b0 in [("zone: 'mist'","zone: 'c1town'"),
      ("const DRG_SP = 112,","const DRG_SP = 80,"),('"strip": [0, 2272, 1072, 256]','"strip": [0, 2304, 1072, 224]'),("const r = DRG_RECTS.sigil; iconDraw(","const r = DRG_RECTS.sigil; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); iconDraw("),   # 용 몸통 그림 위쪽에 겹쳐 들어간 아이콘 줄(32점)을 빼고 그린다
      ("{ t: 'read', zone: 'c1town', x: 41.4, y: 26.2,","{ t: 'read', zone: 'c1town', x: 108, y: 30,"),
      ("else if (s.t === 'purify' && zoneId === 'mist')","else if (s.t === 'purify' && (zoneId === 'mist' || zoneId === 'c1town'))"),
      ("if (zoneId === 'mist' && Math.abs(px - bx) < 34","if ((zoneId === 'mist' || zoneId === 'c1town') && Math.abs(px - bx) < 34"),
      ("return { cls, x: 24.5, y: 28.5, z: 0, lvl: 1,","return { cls, x: 64, y: 67.4, z: 0, lvl: 1,"),
      ("  if (zoneId !== 'mist') loadZone('mist');\n  storyMigrate();","  loadZone('c1town'); P.x = 64; P.y = 67.4;\n  storyMigrate();"),
      ("c.fillText(d.name, x + 1, y - d.h - 17); c.fillStyle = '#ecd08f'; c.fillText(d.name, x, y - d.h - 18);","c.fillText(`Lv${m.lvl} ${d.name}`, x + 1, y - d.h - 17); c.fillStyle = '#ecd08f'; c.fillText(`Lv${m.lvl} ${d.name}`, x, y - d.h - 18);"),
      ("zoneId !== 'mist' && zoneId !== 'city') HUNT.t","zoneId !== 'mist' && zoneId !== 'c1town' && zoneId !== 'city') HUNT.t"),
      ("{ n: '하울 변경 숲', lv: '1–5', d: '마을 밖 시든 숲. 생명의 씨앗을 품은 시든 괴물', tp: { z: 'mist', x: 24.5, y: 15.5 } }","{ n: '벌목장 숲길', lv: '1–4', d: '하울 마을 서쪽. 베여 나간 숲을 떠도는 죽은 병사들', tp: { z: 'c1saw', x: 118, y: 64 } }"),
      ("'무너진 돌문이 굳게 닫혀 있습니다. 시듦의 군주를 처치하고 오르나에게 보고하면 열립니다.'","'무너진 돌문이 굳게 닫혀 있습니다. 시든 전장 끝 왕좌의 군주를 쓰러뜨리고 오르나에게 보고하면 열립니다.'"),
      ("'시듦의 군주가 흩어졌습니다. 죽음의 기운이 걷힙니다!'","'하울의 군주가 쓰러졌습니다. 죽은 병사들의 싸움이 멎습니다!'"),
      ("{ n: '선돌 공터 · 시듦의 군주', lv: '5', d: '죽음의 가디언의 그림자. 2분마다 다시 깨어난다', tp: { z: 'mist', x: 24.5, y: 10.5 }","{ n: '시든 전장 · 하울의 군주', lv: '5–7', d: '맹세를 저버리고 죽은 병사들을 일으킨 군주. 전장 끝 선돌 공터', tp: { z: 'c1seed', x: 64, y: 100 }"),
      ("if (SPR['mon_' + mk] || A8['mon_' + mk + '_idle_SE']","if (SPR['mon_' + mk] || SK_SPR[mk] || A8['mon_' + mk + '_idle_SE']"),
      ("monsters = monsters.filter(m => m.alive || m.dead < .6);","monsters = monsters.filter(m => m.alive || m.dead < (m.def.deadT || .6));"),
      ("const alpha = m.alive ? 1 : 1 - m.dead / .6;","const alpha = m.alive ? 1 : Math.max(0, 1 - m.dead / (m.def.deadT || .6));"),
      ("['시듦의 군주 처치', '북쪽 선돌 공터']","['하울의 군주 바르톨 쓰러뜨리기', '하울 마을 남쪽 출구 → 시든 전장 끝 선돌 공터']")]:
    if a0 in s: s=s.replace(a0,b0)
    else: print('MISSING',a0[:60])
  _c0="    if (sx < -120 || sx > VW + 120 || sy < -40 || sy > VH + 260) continue;\n    if (o.k === 'portal' || o.ground) continue;"; assert s.count(_c0)==1,'큰 건물 잘림'
  s=s.replace(_c0,"    const bw = o.w > 2 ? (o.w + o.d) * 16 : 0;   // 큰 건물: 발밑 네모가 화면 밖이어도 그림이 보이면 그린다\n    if (sx < -120 - bw || sx > VW + 120 + bw || sy < -40 - bw || sy > VH + 260 + (o.w > 5 ? 200 : 0)) continue;\n    if (o.k === 'portal' || o.ground) continue;")
  for a0,b0 in [("  if (big && lv < 10) { floater(best.x, best.y, '보스·정예는 테이밍 10레벨부터', '#ecd08f', 13, best.def.h + 10); return false; }\n", "  if (best.def.boss) { const no = tbBlock(best); if (no) { floater(best.x, best.y, no, '#ecd08f', 14, best.def.h + 10); return false; } }\n"),
      ("const chance = big ? clamp((best.def.boss ? .25 : .4) + (.25 - hr) * 1.6, .25, best.def.boss ? .6 : .8) :", "const chance = big ? tbChance(best, hr) :"),
      ("floater(best.x, best.y, '길들이기 실패', '#c8c0b0', 14, best.def.h + 10); return; }", "floater(best.x, best.y, '길들이기 실패', '#c8c0b0', 14, best.def.h + 10); if (best.def.boss) tbFail(best); return; }")]:
    assert s.count(a0)==1,('길들이기',a0[:50],s.count(a0)); s=s.replace(a0,b0)
  # 1. module before function snipe(
  i=s.index('\nfunction snipe(a) {'); s=s[:i]+'\n'+body+s[i:]
  # 0. 큰 맵 엔진: the map size follows the zone; a big zone paints its ground in chunks, sleeps far packs, fogs its minimap
  for a,b in [("const HW = 32, HH = 16, N = 48, CX = 24, CY = 24, TOWN_R = 6.5;","const HW = 32, HH = 16, CX = 24, CY = 24, TOWN_R = 6.5; let N = 48;"),
      ("const tile = new Uint8Array(N * N), block","let tile = new Uint8Array(N * N), block"),("const AREA = new Uint8Array(N * N);","let AREA = new Uint8Array(N * N);"),
      ("const nG = new Float32Array(N * N)","let nG = new Float32Array(N * N)"),("const LV = 30, HGT = new Uint8Array(N * N), RAMP = new Uint8Array(N * N);","let LV = 30; let HGT = new Uint8Array(N * N), RAMP = new Uint8Array(N * N);"),
      ("ZONE = ZONES[id]; zoneId = id; SAFE = ZONE.safe;","setMapSize(ZONES[id].size || 48); ZONE = ZONES[id]; zoneId = id; SAFE = ZONE.safe;"),
      ("function renderGround() {\n  ground.width","function renderGround() {\n  if (ZONE.big) return bmPrep();\n  ground.width"),
      ("ctx.drawImage(ground, camOX - N * HW, camOY);","if (ZONE.big) bmDrawGround(ctx); else ctx.drawImage(ground, camOX - N * HW, camOY);"),
      ("  m.drawImage(ground, gx - W / 2 / sc, gy - H / 2 / sc, W / sc, H / sc, 0, 0, W, H);","  if (ZONE.big) bmMini(m, gx, gy, sc, W, H); else m.drawImage(ground, gx - W / 2 / sc, gy - H / 2 / sc, W / sc, H / sc, 0, 0, W, H);"),
      ("  for (const m of monsters) updMonster(m, dt);","  if (ZONE.big) bmTick(dt);\n  for (const m of monsters) if (!(m.sleep && ZONE.big)) updMonster(m, dt);"),
      ("const a = monsters[i]; if (!a.alive) continue;","const a = monsters[i]; if (!a.alive || a.sleep) continue;"),("const b = monsters[j]; if (!b.alive) continue;","const b = monsters[j]; if (!b.alive || b.sleep) continue;"),
      ("ctx.fillStyle = bgPat; ctx.fillRect(-60 * 128, -60 * 128, 170 * 128, 170 * 128);","ctx.fillStyle = bgPat; ctx.fillRect(-60 * 128, -60 * 128, (N + 122) * 128, (N + 122) * 128);"),
      ("  ZOOM = clamp(Math.min(w, h) / 680, .72, 1.25);","  ZOOM = clamp(Math.min(w, h) / 680, .72, 1.25) * camZ();"),
      ("      ${row('화면 흔들림', '강한 공격 때 화면이 흔들림', sw('stShake', OPT.shake))}","      ${row('카메라 거리', '', `<div class=\"vol\"><input type=\"range\" id=\"stCam\" min=\"90\" max=\"180\" step=\"1\" value=\"${Math.round(camZ() * 100)}\" style=\"--v:${Math.round((camZ() * 100 - 90) / .9)}%\"><em id=\"stCamV\">${Math.round(camZ() * 100)}%</em></div>`)}\n      ${row('가로 화면 정보창', '한 줄: 화면을 더 넓게 · 두 줄: 예전 모양', seg('stHudRow', [['one', '한 줄'], ['two', '두 줄']], OPT.hudRow === 'two' ? 'two' : 'one'))}\n      ${row('정보창 크기', '가로 화면 한 줄 정보창의 칸 크기', seg('stHudSz', [[0.85, '작게'], [1, '보통'], [1.15, '크게']], OPT.hudSz || 1))}\n      ${row('지도 투명도', '', `<div class=\"vol\"><input type=\"range\" id=\"stMapA\" min=\"0\" max=\"90\" value=\"${Math.round((1 - (OPT.mapA || .55)) * 100)}\" style=\"--v:${Math.round((1 - (OPT.mapA || .55)) * 100 / .9)}%\"><em id=\"stMapAV\">${Math.round((1 - (OPT.mapA || .55)) * 100)}%</em></div>`)}\n      ${row('화면 흔들림', '강한 공격 때 화면이 흔들림', sw('stShake', OPT.shake))}"),
      ("  $('stShake').onclick = () => { OPT.shake = !OPT.shake; saveOpt(); openSettings(); };","  $('stShake').onclick = () => { OPT.shake = !OPT.shake; saveOpt(); openSettings(); };\n  { const el = $('stCam'); el.oninput = e => { const v = +e.target.value; el.style.setProperty('--v', ((v - 90) / .9) + '%'); $('stCamV').textContent = v + '%'; OPT.camZ = v / 100; resize(); }; el.onchange = () => saveOpt(); }\n  $('stHudRow').querySelectorAll('button').forEach(b => b.onclick = () => { OPT.hudRow = b.dataset.v; saveOpt(); hudApply(); openSettings(); });\n  $('stHudSz').querySelectorAll('button').forEach(b => b.onclick = () => { OPT.hudSz = +b.dataset.v; saveOpt(); hudApply(); openSettings(); });\n  { const el = $('stMapA'); el.oninput = e => { const t = +e.target.value; el.style.setProperty('--v', (t / .9) + '%'); $('stMapAV').textContent = t + '%'; OPT.mapA = Math.max(.1, 1 - t / 100); saveOpt(); }; }"),
      ("camOX = Math.round(VW / 2 - camX + (rnd() - .5) * sa); camOY = Math.round(VH / 2 - camY + (rnd() - .5) * sa);","camOX = Math.round(VW / 2 - camX + (rnd() - .5) * sa); camOY = Math.round(VH / 2 - HUD_OFF - camY + (rnd() - .5) * sa);"),
      ('<button class="mb c6" id="btnHelp">도움말</button>','<button class="mb c6" id="btnHelp">설정</button>'),("$('btnHelp').onclick = () => { if (started) openHelp(); };","$('btnHelp').onclick = () => { if (started) openSettings(); };"),
      ('<button class="mb c3" id="btnQuest">임무</button>','<button class="mb c3" id="btnQuest">이동</button>'),("$('btnQuest').onclick = toggleQuest;","$('btnQuest').onclick = openTravel;"),
      ("function trySpawn() {\n  if (ZONE.mons)","function trySpawn() {\n  if (ZONE.big) return bmSpawn();\n  if (ZONE.mons)"),
      ("  if (id === 'city') statics.push({ k: 'portal', id: 'tofane'","  if (id === 'city') statics.push({ k: 'portal', id: 'tobig', to: 'bigtest', at: { x: 10.5, y: 115.8 }, name: '[시험] 큰 맵 평원', x: BIG_GATE.x, y: BIG_GATE.y, reach: 1.2, ax: BIG_GATE.x, ay: BIG_GATE.y, hh: 40, hw: 50, hue: '140,220,140' });\n  if (id === 'city') statics.push({ k: 'portal', id: 'tofane'")]:
    assert s.count(a)==1, a[:40]; s=s.replace(a,b)
  # 2. init
  a="if (o.spr && (ART_MAN[o.spr] || SPR_PENDING(o.spr))) return;"; assert s.count(a)==1; s=s.replace(a,"if (o.spr) return;   // 아직 안 온 그림 자리에 회색 상자를 그리지 않는다")
  a='rangerRework();'; assert s.count(a)==1; s=s.replace(a,'rangerRework(); spiritGunRework(); rgTune(); rgFxTune(); mageRework(); druidRework2(); archerRework(); swRework(); kbInit();')
  # 3. skDur: the spirit sheets play their whole length too
  a="k.startsWith('char_gun_0_') ? A8[k].n"; assert s.count(a)==1; s=s.replace(a,"/^char_gun_[01]_/.test(k) ? A8[k].n")
  # 4. movement lock
  a="  if (P.alive && P.cls === 'gun' && P.form === 0 && RG_LOCK.test(P.skA || '')"; assert s.count(a)==1
  s=s.replace(a,"  if (P.alive && P.cls === 'mage' && P.form === 0 && MG_LOCK.test(P.skA || '') && (P.skT ?? 99) < skDur('char_mage_0_' + P.skA + '_SE')) { P.moveTo = null; P.walk = 0; return; }   // the magician stands still for his big spells\n  if (P.alive && P.cls === 'gun' && P.form === 1 && (SG_LOCK.test(P.skA || '') && (P.skT ?? 99) < skDur('char_gun_1_' + P.skA + '_SE') || P.sgGl)) { P.moveTo = null; P.walk = 0; return; }   // the spirit plays his move (and rides a blast or a backflip) through\n"+a)
  # 6. ranger shots: swept hit test along the path flown since the last tick (fast bullets no longer skip over a monster at low frame rates)
  a="dxy(p.x, p.y, m.x, m.y) > m.def.r + .28"; assert s.count(a)==1; s=s.replace(a,"!shotSeg(p, m, m.def.r + .28)")
  # 7. ranger skill shots: the sheet has eight facings; turn the barrel by the amount the real aim differs from the drawn facing (as the spirit does)
  a="return { x: p.x, y: p.y, z: p.z, gx: h ? gx / h : e.fdx, gy: h ? gy / h : e.fdy, h: h / (.12 * RGQ.KT), up: d[o + 4], sa: Math.atan2(sy / sl, sx / sl) };"; assert s.count(a)==1
  s=s.replace(a,"const off = Math.atan2(e.fdy, e.fdx) - Math.atan2(D.fy, D.fx), oc = Math.cos(off), os = Math.sin(off), ux = h ? gx / h : D.fx, uy = h ? gy / h : D.fy;\n  return { x: p.x, y: p.y, z: p.z, gx: ux * oc - uy * os, gy: ux * os + uy * oc, h: h / (.12 * RGQ.KT), up: d[o + 4], sa: Math.atan2(sy / sl, sx / sl) };")
  # 8. 크로스 파이어 plays its own fanning pose: a 패닝 샷 still running or a 건카타 skip left behind no longer takes the pose over
  a="function rgCross(a, lv) { rgPlan('fan'"; assert s.count(a)==1; s=s.replace(a,"function rgCross(a, lv) { P.rgKataTok = null; P.rgSkip = null; if (P.rgFanCtl) P.rgFanCtl.done = 1; rgPlan('fan'")
  a="rgMo('fan', .5); later(.5, () => { P.rgSkip = { act: 'fan', from: 6, to: 17 }; });"; assert s.count(a)==1
  s=s.replace(a,"const tok = P.rgKataTok = {}; rgMo('fan', .5); later(.5, () => { if (P.rgKataTok === tok) P.rgSkip = { act: 'fan', from: 6, to: 17 }; });")
  a="const lock = .5, gap = .1; if (P.rgP) delete P.rgP.fan;"; assert s.count(a)==1; s=s.replace(a,"const lock = .5, gap = .1; if (P.rgP) delete P.rgP.fan; P.rgKataTok = null; P.rgSkip = null;")
  # 9. a gun pointing roughly at an enemy (within ~30 degrees) fires straight at it, so near targets between the eight drawn facings are not missed
  a="rgAssist(M, o.range || 8.5, .3)"; assert s.count(a)==1; s=s.replace(a,"rgAssist(M, o.range || 8.5, .52)")
  a="  return rgShot(M.x, M.y, M.gx, M.gy, mult, Object.assign({ z: M.z }, o));"; assert s.count(a)==1
  s=s.replace(a,"  const T = o.tgt && o.tgt.alive ? o.tgt : null, tx = T ? T.x - M.x : 0, ty = T ? T.y - M.y : 0, tl = Math.hypot(tx, ty);\n  return rgShot(M.x, M.y, tl > .05 ? tx / tl : M.gx, tl > .05 ? ty / tl : M.gy, mult, Object.assign({ z: M.z }, o));")
  # 10. a selected (clicked) enemy takes the skills; otherwise the cursor where it points now (the camera may have moved since the mouse did)
  a="  if (!auto && pointer.mouse && pointer.over) { ax = pointer.wx; ay = pointer.wy; }"; assert s.count(a)==1
  s=s.replace(a,"  if (P.target && P.target.alive && P.target === P.pick && dist(P, P.target) < 14) { ax = P.target.x; ay = P.target.y; }\n  else if (!auto && pointer.mouse && pointer.over) { [ax, ay] = worldFromView(pointer.x, pointer.y); }")
  # 11. 건호크: the guns bring what they hold back in front of the ranger, never onto him (nor into walls)
  a="if (back) for (const m of e.hold) if (m.alive && dxy(e.x, e.y, m.x, m.y) < 2.2) { m.x += vx * .85; m.y += vy * .85; }"; assert s.count(a)==1
  s=s.replace(a,"if (back) for (const m of e.hold) if (m.alive && dxy(e.x, e.y, m.x, m.y) < 2.2) { let nx = m.x + vx * .85, ny = m.y + vy * .85; const rx = nx - P.x, ry = ny - P.y, rl = Math.hypot(rx, ry), R0 = 1.25 + m.def.r * .5;\n        if (rl < R0) { let ux = (rl > .05 ? rx / rl : 0) + e.dx * 1.2, uy = (rl > .05 ? ry / rl : 0) + e.dy * 1.2; const ul = Math.hypot(ux, uy) || 1; nx = P.x + ux / ul * R0; ny = P.y + uy / ul * R0; }   // they pile up in front of him\n        if (canStand(nx, ny, m)) { m.x = nx; m.y = ny; } }")
  # 12. only an enemy the player picked (clicked, or the attack button) takes the skills: one chosen automatically (헤드헌터, auto attack) leaves them on the cursor
  a="  if (m) { P.target = m; P.moveTo = null; P.interact = null; return; }"; assert s.count(a)==1; s=s.replace(a,"  if (m) { P.target = P.pick = m; P.moveTo = null; P.interact = null; return; }")
  a="    if (best) { P.target = best; P.moveTo = null; P.interact = null; } else toast('주변에 적이 없어요');"; assert s.count(a)==1; s=s.replace(a,"    if (best) { P.target = P.pick = best; P.moveTo = null; P.interact = null; } else toast('주변에 적이 없어요');")
  # 13. 레인저 이동기: longer glides (윈드밀 4, 회피 사격 3.6, 연막 돌진 5.4); 쇼타임 walks 3.2 forward and its afterimages keep pace
  for a,b in [("P.wm = { dx, dy, t: 0, D, len: 2.8 };","P.wm = { dx, dy, t: 0, D, len: 4 };"),("rgGlide(a.dx, a.dy, 2.4, .8);","rgGlide(a.dx, a.dy, 3.6, .8);"),("rgGlide(a.dx, a.dy, 3.8, 1.25);","rgGlide(a.dx, a.dy, 5.4, 1.25);"),
      ("  rgPlan('show', SHOW_F.map(f => [f, () => rgGun(rgMe(), 'show', f, 'B', .8)]));","  rgPlan('show', SHOW_F.map(f => [f, () => rgGun(rgMe(), 'show', f, 'B', .8)])); rgGlide(a.dx, a.dy, 3.2, 1.7);"),
      ("  pfx({ x: P.x - fdy * side, y: P.y + fdx * side, fdx, fdy, f0, last: f0 - 1, dur: D + .15, m: SKM,","  pfx({ x: P.x - fdy * side, y: P.y + fdx * side, ox: -fdy * side, oy: fdx * side, fdx, fdy, f0, last: f0 - 1, dur: D + .15, m: SKM,"),
      ("upd: (e, dt) => { const k = Math.floor(Math.min(e.t, D) / D * N), f = (e.f0 + k) % N;","upd: (e, dt) => { if (e.t < D) { e.x = P.x + e.ox; e.y = P.y + e.oy; } const k = Math.floor(Math.min(e.t, D) / D * N), f = (e.f0 + k) % N;")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
  # 14. a monster hit by a mage spell takes the element's colour for a moment instead of a white blank
  a="const tints = []; if (m.chill > 0) tints.push(['#9fd8ff', .35]); if (fl) tints.push(['#ffffff', .8]);"; assert s.count(a)==1
  s=s.replace(a,"const tints = []; if (m.chill > 0) tints.push(['#9fd8ff', .35]); if (m.mgTintT > time) tints.push([m.mgTint, .6 * Math.min(1, (m.mgTintT - time) / .1)]); if (m.mgFz > time && m.alive) { tints.length = 0; tints.push(['rgb(176,224,255)', .74]); } if (fl) tints.push(['#ffffff', .8]);")
  # 15. damage over time no longer blinks the monster white; a burning monster glows orange instead
  a="m.hp -= a; m.flash = .12;"; assert s.count(a)==1; s=s.replace(a,"m.hp -= a; if (!o.dot) m.flash = .12; else if (m.burn > 0) { m.mgTint = 'rgb(255,110,40)'; m.mgTintT = time + .15; }")
  # 16. a monster frozen solid does not wobble
  a="    if (m.stun > 0) rot = Math.sin(t * 20) * .05;"; assert s.count(a)>=1; s=s.replace(a,"    if (m.stun > 0 && !(m.mgFz > time)) rot = Math.sin(t * 20) * .05;")
  # 17. blink: the mage fades out and in while teleporting
  a="  if (!P.alive) c.globalAlpha = .35; else if (P.stealth > 0) c.globalAlpha = .38;"; assert s.count(a)==1
  s=s.replace(a,"  if (!P.alive) c.globalAlpha = .35; else if (P.stealth > 0) c.globalAlpha = .38; else if (P.mgVanOn) c.globalAlpha = Math.max(0, Math.min(1, P.mgVan));")
  # 18. druid: a move in progress (slide, roll, charge, hold) takes the player over; no other skill starts meanwhile; a golem's taunt draws the monsters
  a="  if (P.leap) {\n    const L = P.leap; L.t += dt;"; assert s.count(a)==1; s=s.replace(a,"  if (P.drMove && P.cls === 'mage' && P.form === 1 && drMoveTick(dt)) return;\n"+a)
  a="  if (!P.alive || P.dash || P.leap || P.charge > 0) return;\n  const sk = curForm().s[i]"; assert s.count(a)==1; s=s.replace(a,"  if (!P.alive || P.dash || P.leap || P.charge > 0 || P.drMove) return;\n  const sk = curForm().s[i]")
  a="for (const a of allies) if (a.solid && !a.dead) { const ad = dxy(m.x, m.y, a.x, a.y); if (ad < 3.5 && ad < td - .4) { T = a; td = ad; } }"; assert s.count(a)==1
  s=s.replace(a,"for (const a of allies) if (a.solid && !a.dead) { const ad = dxy(m.x, m.y, a.x, a.y); if ((a.taunt > time && ad < 5.5) || (ad < 3.5 && ad < td - .4)) { T = a; td = ad; if (a.taunt > time && ad < 5.5) break; } }")
  a="  const tx = (P.x - P.y) * HW, ty = (P.x + P.y) * HH - 24 - hAt(P.x, P.y) * LV;"; assert s.count(a)==1; s=s.replace(a,"  const tx = window.BT_CAM ? BT_CAM.tx : (P.x - P.y) * HW, ty = window.BT_CAM ? BT_CAM.ty : (P.x + P.y) * HH - 24 - hAt(P.x, P.y) * LV;")
  a="  for (const e of SKFX) if (e.k === 'area') drawArea(ctx, e); else if (e.k === 'trap') drawTrap(ctx, e); else if (e.k === 'mcircle') drawMCircle(ctx, e);"; assert s.count(a)==1; s=s.replace(a,a+"\n  if (window.btGround) btGround(ctx);")
  a="시듦의 군주가 흩어졌습니다. 죽음의 기운이 걷힙니다!"; print('bt toast',s.count(a)); s=s.replace(a,"하울의 군주 바르톨이 쓰러졌습니다. 전장의 쇳소리가 그칩니다!")
  a="      case 'pillar': drawPillar(ctx, it.o); break;"; assert s.count(a)==1; s=s.replace(a,a+"\n      case 'btspr': btDrawSpr(ctx, it.o); break;")
  a="  drawTopFx(ctx);\n"; assert s.count(a)==1; s=s.replace(a,a+"  if (window.btTop) btTop(ctx);\n")
  a="if (A8_PAR() < 10) { for (const k of all)"; assert s.count(a)==1; s=s.replace(a,"if (true) { for (const k of all)")
  a="if (window.__lowDpr) DPR = Math.min(DPR, 1);"; assert s.count(a)==1; s=s.replace(a,"if (window.__lowDpr) DPR = Math.min(DPR, window.__lowDpr2 ? .8 : 1);")
  a="if (parts.length > (OPT.fxLow ? 220 : 700) || (OPT.fxLow && rnd() < .4)) return;"; assert s.count(a)==1; s=s.replace(a,"if (parts.length > ((OPT.fxLow || window.__lowDpr2) ? 220 : 700) || ((OPT.fxLow || window.__lowDpr2) && rnd() < .4)) return;")
  a="PF_E += (raw - PF_E) * .05; PF_T = PF_E > 36 ? PF_T + raw / 1000 : 0;\n  if (PF_T > 3) { window.__lowDpr = 1"; assert s.count(a)==1
  s=s.replace("if (BUILD !== 'mobile' || !started || window.__lowDpr || raw > 250 || paused()) return;","if (BUILD !== 'mobile' || !started || window.__lowDpr2 || raw > 250 || paused()) return;")
  s=s.replace(a,"PF_E += (raw - PF_E) * .05; PF_T = PF_E > 30 ? PF_T + raw / 1000 : 0;\n  if (PF_T > 3 && window.__lowDpr) { PF_T = 0; PF_E = 16; window.__lowDpr2 = 1; resize(); return; }\n  if (PF_T > 3) { PF_T = 0; PF_E = 16; window.__lowDpr = 1")
  a="const qsig = qt[0] + qt[1] + (Q.stones || []).join() + (Q.sock || []).join();"; assert s.count(a)==1; s=s.replace(a,"const qsig = qt[0] + qt[1] + (Q.stones || []).join() + (Q.sock || []).join() + (window.c1SideSig ? c1SideSig() : '');")
  a="$('quest').innerHTML = `<span class=\"qt\">${qt[0]}</span><small>${qt[1]}</small>"; assert s.count(a)==1, 'qhtml'; s=s.replace(a,"$('quest').innerHTML = `<span class=\"qt\">${qt[0]}</span><small>${qt[1]}</small>${window.c1SideHtml ? c1SideHtml() : ''}")
  a="drawA8(c, n.spr, 'idle', 0, x, y + 2, n.fx || 1, .5, { sy: 1 + Math.sin(time * 2 + n.x) * .012 })"; assert s.count(a)==1, 'npcdraw'; s=s.replace(a,"drawA8(c, n.spr, 'idle', window.npcFrame ? npcFrame(n) : 0, x, y + 2, n.fx || 1, .5, (A8_MAN[n.spr + '_idle_SE'] || {}).n > 1 ? {} : { sy: 1 + Math.sin(time * 2 + n.x) * .012 })")
  a="const gx = Math.round(m.xp * stoneGainMul()); gainXp(gx);"; assert s.count(a)==1, 'gx'; s=s.replace(a,"const gx = Math.round(m.xp * stoneGainMul() * (window.xpLvMul ? xpLvMul(m) : 1)); gainXp(gx);")
  # 2026-12-13 방향 점검: 패닝 자세의 총구는 몸 방향보다 20° 돌아가 있어 부채꼴이 조준보다 시계 방향으로 쏠렸다 → 부채꼴을 조준 방향 중심으로
  a="function rgFanVolley(f, mult, o = {}) {\n  const e = rgMe(), M = rgMuz(e, 'fan', f, 'R'); if (!M) return; const knock = o.knock || 1.5, stun = o.stun || 0;\n  rgFire(e, 'fan', f, 'R', mult, { big: 1, knock, stun });\n  for (const an of [-.44, -.22, .22, .44]) { const [dx, dy] = RGR.rot(M.gx, M.gy, an); rgShot(M.x, M.y, dx, dy, mult, { z: M.z, knock, stun }); }"
  assert s.count(a)==1, 'fanvolley'
  s=s.replace(a,"function rgFanVolley(f, mult, o = {}) {\n  const e = rgMe(), M = rgMuz(e, 'fan', f, 'R'); if (!M) return; const knock = o.knock || 1.5, stun = o.stun || 0, al = Math.hypot(e.fdx, e.fdy) || 1, ax = e.fdx / al, ay = e.fdy / al;\n  rgFire(e, 'fan', f, 'R', mult, { big: 1, knock, stun, aim: [ax, ay] });\n  for (const an of [-.44, -.22, .22, .44]) { const [dx, dy] = RGR.rot(ax, ay, an); rgShot(M.x, M.y, dx, dy, mult, { z: M.z, knock, stun }); }")
  a="  return rgShot(M.x, M.y, tl > .05 ? tx / tl : M.gx, tl > .05 ? ty / tl : M.gy, mult, Object.assign({ z: M.z }, o));"; assert s.count(a)==1, 'rgfire'
  s=s.replace(a,"  if (o.aim && !(tl > .05)) return rgShot(M.x, M.y, o.aim[0], o.aim[1], mult, Object.assign({ z: M.z }, o));\n"+a)
  a="x.slot !== 'potion' && x.slot !== 'stone' && x.rar <= r"; assert s.count(a)>=2, 'bulklock'
  s=s.replace(a, a+' && !x.lock')
  # 9. 조련사: init, whole-length sheets, planted feet while a whip or flute move plays
  s=s.replace('소환사에 정령 지휘가','정령사에 정령 지휘가')
  # 10. 정령사 spirits: new 3D stage sheets load on demand; the attack sheet plays all its frames
  a="base = 'ally_' + (D.spr || a.kind) + (a.st && A8['ally_' + a.kind + a.st + '_move_SE'] ? a.st : '')"; assert s.count(a)==1, 'spst'
  s=s.replace(a,"base = 'ally_' + (D.spr || a.kind) + (a.st && (A8['ally_' + a.kind + a.st + '_move_SE'] || (A8_MAN['ally_' + a.kind + a.st + '_move_SE'] && !a8Want('ally_' + a.kind + a.st + '_'))) ? a.st : '')")
  a='atk ? a.actT / .35 * 8 :'; assert s.count(a)==1, 'spatk'; s=s.replace(a,"atk ? a.actT / .35 * ((A8[base + '_atk_SE'] || {}).n || 8) :")
  a='swRework(); kbInit();'; assert s.count(a)==1, 'tminit'; s=s.replace(a,'swRework(); kbInit(); tamerRework(); spiritRework();')
  a="/^char_gun_[01]_/.test(k) ? A8[k].n"; assert s.count(a)==1, 'tmdur'; s=s.replace(a,"/^char_(gun_[01]|tamer_[01])_/.test(k) ? A8[k].n")
  a="  if (P.alive && P.cls === 'mage' && P.form === 0 && MG_LOCK.test(P.skA || '')"; assert s.count(a)==1, 'tmroot'; s=s.replace(a,"  if (tmRoot() || spRoot()) return;   // the tamer plants her feet for a whip or flute move\n"+a)
  a='const SPI_MAX = 2;'; assert s.count(a)==1, 'spmax'; s=s.replace(a,'let SPI_MAX = 2;')
  # 12. 묘지 비석(keep)은 건물 둘레 정리·가림 정리에서 빼지 않는다
  a="if (!decor || !near(x, y)) continue;"; assert s.count(a)==1, 'dcl1'; s=s.replace(a,"if (!decor || o.keep || !near(x, y)) continue;")
  a="if (!SMALL.has(A.spr) || A.gone) continue;"; assert s.count(a)==1, 'dcl2'; s=s.replace(a,"if (!SMALL.has(A.spr) || A.gone || A.keep) continue;")
  # 13. 광장의 창고 상자: 다가가면 열리도록 닿는 거리(reach)를 준다
  a="ay: y + .9, oy: 8, stash: 1 }"; assert s.count(a)==1, 'stash'; s=s.replace(a,"ay: y + .9, oy: 8, stash: 1, useA: 1, reach: 1.4 }")
  # 14. a prop can be drawn smaller (o.sc), centred on its footprint
  a="if (drawSpr(c, o.spr, ax, ay + (o.oy ?? (o.w > 1 ? 10 : 6)), { flip: o.flip, alpha })) return;"; assert s.count(a)==1, 'propsc'
  s=s.replace(a,"if (o.sc) { const [qx, qy] = P2(o.x + o.w * (1 + o.sc) / 2, o.y + o.d * (1 + o.sc) / 2, 0); if (drawSpr(c, o.spr, qx, qy + (o.oy ?? (o.w > 1 ? 10 : 6)) * o.sc, { flip: o.flip, alpha, scale: o.sc })) return; }\n  "+a)
  # 15. a monster/pet sheet that never arrived is asked for again (pets stayed as bare shadows after a zone change)
  a="if (!a8Ready(k) && a8Has(k)) { a8Want(k + '_'); shadow(c, x, y, Math.max(10, m.def.r * 26)); return; }"; assert s.count(a)==1, 'a8kick'
  s=s.replace(a,"if (!a8Ready(k) && a8Has(k)) { a8Want(k + '_'); a8Kick(k + '_'); shadow(c, x, y, Math.max(10, m.def.r * 26)); return; }")
  a="function a8Fail(k) {"; assert s.count(a)==1, 'a8fail'
  s=s.replace(a,"""const A8_KICK = {};
function a8Kick(pre) {   // 2026-12-14: still not here 3 s after it was wanted: put every missing strip of it at the front again (failed ones too)
  const now = performance.now(); if (!A8_KICK[pre]) { A8_KICK[pre] = now; return; } if (now - A8_KICK[pre] < 3000) return; A8_KICK[pre] = now;
  for (const k of Object.keys(A8_MAN)) { if (!k.startsWith(pre) || A8[k] || A8_ST[k] === 1) continue; A8_ST[k] = 0; A8_TRY[k] = 0; const j = A8_LAZY.indexOf(k); if (j >= 0) A8_LAZY.splice(j, 1); const q = A8_Q.indexOf(k); if (q >= 0) A8_Q.splice(q, 1); A8_Q.unshift(k); A8_PRI.add(k); }
  a8Pump(); }
"""+a)
  # 16. sharper field monsters: their sheets are 1.5x, drawn back at the same size (A.ds); deeper contact shadows; the pet ring sits low and faint
  a="const fi = A.n > 1 ? ((Math.floor(f) % A.n) + A.n) % A.n : 0, s = (o.scale || 1) / 2;"; assert s.count(a)==1, 'a8ds'
  s=s.replace(a,"const fi = A.n > 1 ? ((Math.floor(f) % A.n) + A.n) % A.n : 0, s = (o.scale || 1) / 2 * (A.ds || 1);")
  a="function shadow(c, x, y, rx) { c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, x, y, rx, rx * .42); }"; assert s.count(a)==1, 'shadow'
  s=s.replace(a,"function shadow(c, x, y, rx) { c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, x, y, rx * 1.05, rx * .44); c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, x, y + .5, rx * .58, rx * .24); }   // soft spread + a dark contact core under the feet")
  a="c.strokeStyle = 'rgba(200,232,138,.75)'; c.lineWidth = 1.5; isoRing(c, a.x, a.y, a.def.r + .12); c.stroke();"; assert s.count(a)==1, 'petring'
  s=s.replace(a,"c.strokeStyle = 'rgba(200,232,138,.32)'; c.lineWidth = 1; isoRing(c, a.x, a.y, a.def.r * .85); c.stroke();")
  # 17. 공격 명령 (focusOrder): the companions run to the prey (petDash) and strike when they reach it, instead of blinking next to it
  a="  ps.forEach((p, k) => later(k * .15, () => { if (p.dead || !t.alive) return; petClose(p, t); p.focus = t; p.focusT = time + 8 + .5 * (lv - 1);"; assert s.count(a)==1, 'focus1'
  b=s.index(a); e=s.index("}));", b)+4; old=s[b:e]
  assert "petStrike(p, t, 2.5); applyO(t, { stun: 1 });" in old, 'focus2'
  s=s[:b]+"  ps.forEach((p, k) => later(k * .08, () => { if (p.dead || !t.alive) return; p.focusT = time + 8 + .5 * (lv - 1); floater(p.x, p.y, '집중!', '#ffd27a', 14, (p.def.h || 40) + 10);\n    petDash(p, t, () => { if (p.dead || !t.alive) return; p.focus = t; p.focusT = time + 8 + .5 * (lv - 1); petStrike(p, t, 2.5); applyO(t, { stun: 1 }); fx('fx_slash', t.x, t.y, { z: t.def.h * .45, size: 120, flip: k % 2 === 1 }); shake(3); }); }));"+s[e:]
  # 18. equipment on the ground waits to be clicked (P.loot); gold, potions and flowers are still picked up on their own
  a="if (pd < 2.2 && d.t > .4 && !(d.k === 'item' && P.bag.length >= BAG_MAX)) {"; assert s.count(a)==1, 'loot1'
  s=s.replace(a,"if (pd < 2.2 && d.t > .4 && !(d.k === 'item' && (P.bag.length >= BAG_MAX || P.loot !== d))) {")
  a="if (pd < .55 && d.t > .4 && pickup(d) !== false) d.got = true;"; assert s.count(a)==1, 'loot2'
  s=s.replace(a,"if (pd < (d.k === 'item' ? .9 : .55) && d.t > .4 && (d.k !== 'item' || P.loot === d) && pickup(d) !== false) { d.got = true; if (P.loot === d) P.loot = null; }")
  # 19. 2장이 사막 오아시스로 바뀌어: 미로의 소문도 주조장 대신 동쪽 사막의 오아시스 (바르톨이 노리던 땅)
  NEWP="<p>그건 그렇고, 동쪽 돌문 너머 사막 한가운데 오아시스 마을이 있다오. 물이 마르지 않고 곡식이 넘친다고, 바르톨도 그 땅을 노렸다지. …그런데 요즘 그쪽에서 오는 장사꾼이 하나도 없소. 낙타 방울 소리가 끊긴 지 꽤 됐다오.</p>"
  a="<p>그런데 요즘 동쪽 돌문 너머 주조장에서 밤낮없이 쇳소리가 나오. 거기 일꾼들도 뭔가 끝없이 쌓고 있다던데…</p>"; assert s.count(a)==1, 'miro1'; s=s.replace(a,NEWP.replace('그건 그렇고,','그리고'))
  a="<p>그건 그렇고, 요즘 동쪽 돌문 너머 주조장에서 밤낮없이 쇳소리가 나오. 거기 일꾼들도 뭔가 끝없이 쌓고 있다던데…</p>"; assert s.count(a)==1, 'miro2'; s=s.replace(a,NEWP)
  # 20. 2장: the stone gate of 하울 now opens onto the dry riverbed in front of 아인샘
  a="else travel('minetown', { x: 8.4, y: 22.5 }); }"; assert s.count(a)==1, 'gate2'
  s=s.replace(a,"else travel('c2river', c1Arrive('c2river', 'H')); }")
  a="m.fillStyle = k === 'tree' ? (o.mist ? '#1e3a36' : '#1f4a22')"; assert s.count(a)==1, 'minitree'
  s=s.replace(a,"m.fillStyle = k === 'tree' ? (ZONE.ch2 ? '#8a6238' : o.mist ? '#1e3a36' : '#1f4a22')")
  a="toast(ZONE.down, 'gold'); later(1.2, () => toast('하울 마을의 오르나에게 돌아가세요.'));"; assert s.count(a)==1, 'bossnext'
  s=s.replace(a,"toast(ZONE.down, 'gold'); later(1.2, () => { const n = storyCur(); toast(n ? '다음 · ' + n.title : '하울 마을의 오르나에게 돌아가세요.'); });")
  # 21. new painted ground textures (1장 grass/dirt/path/cobble, 2장 sand/cracked earth/desert path)
  a='"tex_dirt":[384,384]'; assert s.count(a)==1, 'artman'
  s=s.replace(a,a+',"tex_g_grass":[640,640],"tex_g_dirt":[640,640],"tex_g_path":[640,640],"tex_g_cobble":[640,640],"tex_d_sand":[1000,1000],"tex_d_crack":[800,800],"tex_d_path":[800,800]')
  # 11. settings: titles only (no explanation lines), titles never wrap; the map can go far more see-through
  a="const row = (t, d, ctl) => `<div class=\"r\"><div><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div>${ctl}</div>`;"; assert s.count(a)==1, 'setrow'
  s=s.replace(a,"const row = (t, d, ctl) => `<div class=\"r\"><div><b>${t}</b></div>${ctl}</div>`;")
  a=".set2 .r b{display:block;font-weight:600;font-size:14px;color:#f1e6d0}"; assert s.count(a)==1, 'setcss'
  s=s.replace(a,".set2 .r b{display:block;font-weight:600;font-size:14px;color:#f1e6d0;white-space:nowrap}.set2 .r>div:first-child{flex:0 0 auto}.set2 .r{flex-wrap:wrap;row-gap:8px}.set2 .r .vol{flex:1 1 150px;min-width:150px}")
  # 22. skill levels up to 50: the old 1..10 scale lives on inside (skLv gives that scale, as a fraction); the skill window shows the 1..50 level
  for a,b in [("const SKILL_MAX = 10, ACTIVE_REQ", "const SKILL_MAX = 50, ACTIVE_REQ"),
    ("const skLv = (f, i) => (P && P.skills && P.skills[`${f}:${i}`]) || 0;", "const skLvRaw = (f, i) => (P && P.skills && P.skills[`${f}:${i}`]) || 0, skEff = r => r > 0 ? 1 + (r - 1) * 9 / (SKILL_MAX - 1) : 0, skLv = (f, i) => skEff(skLvRaw(f, i)), skRawOf = l => l > 0 ? Math.ceil(1 + (l - 1) * (SKILL_MAX - 1) / 9 - 1e-9) : 0;"),
    ("if (P.lvl >= sj.req && !preMiss(f, sj).length && skLv(f, j) < SKILL_MAX) return j;", "if (P.lvl >= sj.req && !preMiss(f, sj).length && skLvRaw(f, j) < SKILL_MAX) return j;"),
    ("const key = kind === 'a' ? idx : 'p' + idx, lv = skLv(skTab, key), max = SKILL_MAX, locked = P.lvl < s.req;", "const key = kind === 'a' ? idx : 'p' + idx, lvR = skLvRaw(skTab, key), lv = skEff(lvR), max = SKILL_MAX, locked = P.lvl < s.req;"),
    ("const nx = lv < max ? ` <span class=\"nx\">→ 다음 ${modTxt(s.bmods, lv + 1)}</span>` : ' (최대)';", "const nx = lvR < max ? ` <span class=\"nx\">→ 다음 ${modTxt(s.bmods, skEff(lvR + 1))}</span>` : ' (최대)';"),
    ("const nx = lv < max ? ` <span class=\"nx\">→ 다음 ${modTxt(s.aura, lv + 1)}</span>` : ' (최대)';", "const nx = lvR < max ? ` <span class=\"nx\">→ 다음 ${modTxt(s.aura, skEff(lvR + 1))}</span>` : ' (최대)';"),
    ("const nx = lv < max ? ` <span class=\"nx\">→ 다음 ${Math.round(togCh(s, lv + 1) * 100)}%</span>` : ' (최대)';", "const nx = lvR < max ? ` <span class=\"nx\">→ 다음 ${Math.round(togCh(s, skEff(lvR + 1)) * 100)}%</span>` : ' (최대)';"),
    ("const nx = lv < max ? ` <span class=\"nx\">→ 다음 위력 ${Math.round(skMul(lv + 1) * 100)}%</span>` : ' (최대)';", "const nx = lvR < max ? ` <span class=\"nx\">→ 다음 위력 ${Math.round(skMul(skEff(lvR + 1)) * 100)}%</span>` : ' (최대)';"),
    ("const nx = lv < max ? ` <span class=\"nx\">→ ${fmtPassive(s, lv + 1)}</span>` : ' (최대)';", "const nx = lvR < max ? ` <span class=\"nx\">→ ${fmtPassive(s, skEff(lvR + 1))}</span>` : ' (최대)';"),
    ("${FS[j].name} Lv ${l} ${skLv(skTab, j) >= l ? '✓' : '✗'}", "${FS[j].name} Lv ${skRawOf(l)} ${skLv(skTab, j) >= l ? '✓' : '✗'}"),
    ("const can = P.spts > 0 && !locked && lv < max && !miss.length;", "const can = P.spts > 0 && !locked && lvR < max && !miss.length;"),
    ("const via = !can && kind === 'a' && P.spts > 0 && lv < max && miss.length ? preStep(skTab, idx) : null;", "const via = !can && kind === 'a' && P.spts > 0 && lvR < max && miss.length ? preStep(skTab, idx) : null;"),
    ("<span class=\"lvl\">Lv ${lv}/${max}</span>", "<span class=\"lvl\">Lv ${lvR}/${max}</span>"),
    ("lv ? `${s.name} Lv ${lv} · ${s.tog ?", "lv ? `${s.name} Lv ${skLvRaw(P.form, i)} · ${s.tog ?"),
    ("info = `<p>레벨마다 ${PASSIVE_LABEL[s.t]} ${fmtPassive(s, 1)}. 이 모습일 때만 적용돼요.</p>", "info = `<p>${PASSIVE_LABEL[s.t]} 1레벨 ${fmtPassive(s, 1)} → 50레벨 ${fmtPassive(s, 10)}. 이 모습일 때만 적용돼요.</p>")]:
    assert s.count(a)==1, ('sk50', a[:50]); s=s.replace(a,b)
  # 23. prefixes that add projectiles / thrown things and skill levels
  for a,b in [("(key === 'crit' || key === 'haste' ? P0.v[t]", "(key === 'crit' || key === 'haste' || P0.int ? P0.v[t]"),
    ("return { key, k: k2, t, v, name: P0.n[t] };", "return { key, k: k2, t, v: P0.int ? Math.round(v) : v, name: P0.n[t] };"),
    ("function dirs(a, n, spread) { const base", "function dirs(a, n, spread) { n += (P && P.proj) || 0; const base"),
    ("for (let k = 0; k < hops && t; k++)", "for (let k = 0; k < hops + ((P && P.proj) || 0) && t; k++)"),
    ("later(.1, () => { for (let k = 0; k < n; k++) { const an = k * TAU / n;", "later(.1, () => { const N = n + ((P && P.proj) || 0) * 2; for (let k = 0; k < N; k++) { const an = k * TAU / N;"),
    ("later(.1, () => { const base = Math.atan2(a.dy, a.dx); for (let k = 0; k < dirsN; k++) { const an = dirsN >= 4 && !o.spread ? base + k * TAU / dirsN : base + (k - (dirsN - 1) / 2) * (o.spread || .35)",
     "later(.1, () => { const base = Math.atan2(a.dy, a.dx), N = dirsN + ((P && P.proj) || 0); for (let k = 0; k < N; k++) { const an = N >= 4 && !o.spread ? base + k * TAU / N : base + (k - (N - 1) / 2) * (o.spread || .35)"),
    ("skLv = (f, i) => skEff(skLvRaw(f, i)),", "skLv = (f, i) => { const r = skLvRaw(f, i); return skEff(r > 0 ? r + ((P && P.skAll) || 0) : 0); },")]:
    assert s.count(a)==1, ('pfx2', a[:40]); s=s.replace(a,b)
  # 24. skill points: 2026-12-16 레벨업마다 스킬 5 · 능력치 3 (예전 15 · 5는 너무 많았다)
  for a,b in [("spts: 3, formCd", "spts: 5, formCd"), ("받는 스킬 포인트 3개로", "받는 스킬 포인트 5개로"), ("능력치 4 (C) · 스킬 포인트 3 (K)", "능력치 3 (C) · 스킬 포인트 5 (K)"),
    ("P.points += 5; P.spts = (P.spts || 0) + 3;", "P.points += 3; P.spts = (P.spts || 0) + 5;"),
    ("P.spts = Math.max(0, 3 * P.lvl - (P.lvl >= 3 ? 2 : 0));", "P.spts = Math.max(0, 5 * P.lvl - (P.lvl >= 3 ? 2 : 0));")]:
    assert s.count(a)==1, ('spts', a[:40]); s=s.replace(a,b)
  # 25. boss hints: no ground circles any more (the boss calls out its moves)
  for a,b in [("녀석이 몸을 웅크리면 땅에 붉은 원이 그려질 걸세. 그 원 밖으로 피하게.", "녀석이 몸을 웅크리며 울부짖으면 곧 덮쳐 올 걸세. 그 소리를 듣거든 바로 물러서게."),
    ('녀석이 "우러러보라" 외치면 발밑에 금빛 원이 그려질 걸세. 그 빛을 올려다보지 말고 피하게.', '녀석이 "우러러보라" 외치면 머리 위에서 금빛이 쏟아질 걸세. 그 빛을 올려다보지 말고 피하게.'),
    ('녀석이 "포기해라" 외치면 번개가 떨어질 자리에 원이 그려질 걸세. 원 밖으로 피하게.', '녀석이 "포기해라" 외치면 곧 번개가 떨어질 걸세. 외침을 듣거든 바로 자리를 옮기게.'),
    ('녀석이 "스스로 빛나라" 외치면 어둠이 떨어질 자리에 원이 그려지고, 이따금 몸에서 어둠의 파동이 퍼진다네.', '녀석이 "스스로 빛나라" 외치면 곧 어둠이 쏟아지고, 이따금 몸에서 어둠의 파동이 퍼진다네.')]:
    assert s.count(a)>=1, ('boss hint', a[:30]); s=s.replace(a,b)
  # 5. manifest
  m=re.search(r'const A8_MAN = (\{.*?\});\n', s); M=json.loads(m.group(1))
  for k in [k for k in M if k.startswith('char_gun_1_') or k.startswith('char_mage_0_') or k.startswith('char_tamer_0_') or k.startswith('char_tamer_1_')]: del M[k]
  for k,v in json.load(open('/home/claude/tamer/tamer_man.json')).items(): M[k]=v
  for k,v in json.load(open('/home/claude/summ/sm_man.json')).items(): M[k]=v
  SPM=json.load(open('/home/claude/summ/spirit_man.json'))
  for k in [k for k in M if any(k.startswith(x[:x.index('_',6)+1]) for x in SPM)]: del M[k]
  for k,v in SPM.items(): M[k]=v
  for k,v in json.load(open('/home/claude/mage2/mage_man_game.json')).items(): M[k]=v   # 2026-12-18 매지션 새 3D 모델(5방향, 서쪽은 좌우 반전)
  # 이단심판관: light run replaces the walk (5 directions; the west side mirrors)
  for k in [k for k in M if k.startswith('char_priest_1_walk_')]: del M[k]
  for k,v in json.load(open('/home/claude/inq/run/run_man.json')).items(): M[k]=v
  for k,v in man.items(): M[k]={kk:(float(vv) if isinstance(vv,float) else vv) for kk,vv in v.items()}
  s=s[:m.start(1)]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]
  # 2026-12-15 게임 이름: 세븐스톤 → 라스트 가디언 (제목 자리만. '세븐스톤 창'·'세븐스톤 해방' 같은 일곱 보석 체계 이름은 그대로)
  for a, b in [('<title>세븐스톤 PC</title>', '<title>Last Guardian PC</title>'), ('<title>세븐스톤 모바일</title>', '<title>Last Guardian 모바일</title>'),
               ('<b>세븐스톤</b><span id="ldTxt">', '<b class="lgT">LAST GUARDIAN</b><span id="ldTxt">'), ('<h2>세븐스톤</h2><p>진행 상황을', '<h2 class="lgT">LAST GUARDIAN</h2><p>진행 상황을'),
               ('<h1>세븐스톤</h1>', '<h1 class="lgT">LAST GUARDIAN</h1>'), ("showDialog('세븐스톤', '프롤로그", "showDialog('LAST GUARDIAN', '프롤로그"),
               ('family=Gowun+Batang:wght@400;700&family=IBM+Plex+Sans+KR', 'family=Cinzel:wght@600;700;800&family=Gowun+Batang:wght@400;700&family=IBM+Plex+Sans+KR'),
               ('</head>', "<style>@font-face{font-family:'Cinzel';font-weight:700;font-display:swap;src:url(data:font/woff2;base64," + __import__('base64').b64encode(open('cinzel700.woff2','rb').read()).decode() + ") format('woff2')}.lgT{font-family:'Cinzel','Gowun Batang',serif!important;font-weight:700!important;letter-spacing:.07em!important;font-variant-ligatures:none}"
                           ".intro h1.lgT{font-size:clamp(34px,5.2vw,64px)!important;line-height:1.05;background:linear-gradient(180deg,#fff1c9 0%,#ecd08f 46%,#b98a3e 100%);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 2px 6px rgba(0,0,0,.55))}"
                           "#ldov b.lgT{font-size:24px;letter-spacing:.22em!important}</style></head>")]:
    s = s.replace(a, b)
  a='  drawStoryMarks(ctx);\n  // floaters'; assert s.count(a)==1, 'drover'
  a='  for (const d of drops) drawDrop(ctx, d);\n  // sorted'; assert s.count(a)==1, 'smground'
  s=s.replace(a,'  if (window.smGroundFx) try { smGroundFx(ctx); } catch (_) { }\n'+a)
  s=s.replace(a,'  if (window.drOverFx) try { drOverFx(ctx); } catch (_) { }\n'+a)
  # 2026-12-16 모바일 최적화: 휴대폰 판정 클래스('mob')가 붙지 않아 휴대폰도 PC처럼 2배 해상도로 그리고 있었다 → 모바일 빌드면 1.5배까지 (설정의 고해상도로 다시 켤 수 있음)
  a="!document.body.classList.contains('mob')"; n=s.count(a); assert n>=2, ('mobdpr',n)
  s=s.replace(a,"!(document.body.classList.contains('mob') || window.MB_BUILD === 'mobile')")
  a="PF_T = PF_E > 30 ? PF_T + raw / 1000 : 0;"; assert s.count(a)==1, 'pf30'
  s=s.replace(a,"PF_T = PF_E > (OPT.fpsCap === 30 ? 46 : 30) ? PF_T + raw / 1000 : 0;")
  # 2026-12-17 프레임 오류: 어디서 났는지 함께 적고, 같은 오류가 이어지면 컷신·검은 띠를 정리해 게임이 멈춘 채로 남지 않게
  a="    loopErr++; console.error(e);\n    if (loopErr === 1 || loopErr % 300 === 0) try { logMsg('오류가 발생해 이번 프레임을 건너뛰었어요: ' + (e && e.message || e), 'bad'); } catch (_) { }"
  assert s.count(a)==1, 'looperr'
  s=s.replace(a,"    loopErr++; console.error(e); try { window.__lastErr = String(e && e.stack || e).slice(0, 600); localStorage.setItem('lg_err', new Date().toISOString() + ' ' + window.__lastErr); } catch (_) { }\n    try { if (window.frameRecover) frameRecover(e); } catch (_) { }\n    if (loopErr === 1 || loopErr % 300 === 0) try { const at = String(e && e.stack || '').split('\\n')[1] || ''; logMsg('오류가 발생해 이번 프레임을 건너뛰었어요: ' + (e && e.message || e) + (at ? ' · ' + at.trim().replace(/^at /, '').replace(/\\(.*\\)/, '').slice(0, 40) : ''), 'bad'); } catch (_) { }")
  # 2026-12-16 몬스터가 맞을 때 하얗게 번쩍이던 것을 반투명 파란 빛으로 (동료는 그대로)
  L=s.split('\n'); n=0
  for i,l in enumerate(L):
    if "'ally_'" in l: continue
    for w in ("['#ffffff', .8]","['#ffffff', .7]"):
      if w in l: n+=l.count(w); l=l.replace(w,'HIT_TINT')
    L[i]=l
  s='\n'.join(L); assert n>=4, ('hittint',n)
  # 2026-12-18 스킬 레벨 10마다 강화(재사용·정신력·피해) + 스킬 창에 장비로 오른 레벨(노란색)과 최종 레벨
  for a,b in [("const skCd = (s, lv) => s.cd * (1 - .02 * (lv - 1));","const skCd = (s, lv) => s.cd * (1 - .02 * (lv - 1)) * skTierCd(s);"),
      ("const skMp = (s, lv) => Math.round(s.mp * (1 + .06 * (lv - 1)) * ((P && MP_COST[P.cls]) || 1));","const skMp = (s, lv) => Math.round(s.mp * (1 + .06 * (lv - 1)) * ((P && MP_COST[P.cls]) || 1) * skTierMp(s));"),
      ("SKM *= spiritSkMul();","SKM *= spiritSkMul() * skTierDmg(P.form, i);"),
      ("lvR = skLvRaw(skTab, key), lv = skEff(lvR), max = SKILL_MAX,","lvR = skLvRaw(skTab, key), lvB = lvR > 0 ? (P.skAll || 0) : 0, lv = skEff(lvR > 0 ? lvR + lvB : 0), max = skMaxOf(skTab, key),"),
      ('<span class="lvl">Lv ${lvR}/${max}</span>','<span class="lvl">Lv ${lvR}/${max}${lvB ? ` <b style="color:#ffd84a">+${lvB} → ${lvR + lvB}</b>` : \'\'}${kind === \'a\' && lvR ? skTierTxt(skTab, idx) : \'\'}</span>')]:
    assert s.count(a)==1, ('tier', a[:40]); s=s.replace(a,b)
  # 2026-12-18 범위·지속시간 접두사가 윈드밀 · 건호크 · 휠윈드 같은 기술에 실제로 영향을 주게
  for a,b in [("const D = 1.27, dx = a.dx, dy = a.dy; setFace(dx, dy); P.target = null; P.moveTo = null;","const DM = 1 + ((P && P.durP) || 0), D = 1.27 * DM, dx = a.dx, dy = a.dy; setFace(dx, dy); P.target = null; P.moveTo = null;"),
      ("P.wm = { dx, dy, t: 0, D, len: 4 };","P.wm = { dx, dy, t: 0, D, len: 4 * DM };"),
      ("for (let k = 0; k < 5; k++) later(.1 + k * .24, () => { if (!P.alive) return; for (const m of monsters) if (m.alive && !m.def.boss && dist(P, m) < 3.2)","for (let k = 0; k < Math.round(5 * DM); k++) later(.1 + k * .24, () => { if (!P.alive) return; for (const m of monsters) if (m.alive && !m.def.boss && dist(P, m) < 3.2 * (P.areaMul || 1))"),
      ("rgPlan('hawk', [[7, () => { [1, -1].forEach(sd => rgHawkGun(a.dx, a.dy, sd)); sfx('dash'); }]]);","rgHawkPlan(a, 0);"),
      ("dxy(e.x, e.y, m.x, m.y) < m.def.r + .8)","dxy(e.x, e.y, m.x, m.y) < m.def.r + .8 * (P.areaMul || 1))"),
      ("function swSpinFx() { const R = () => (P.spinR || 2.2) * .62;","function swSpinFx() { const R = () => (P.spinR || 2.2) * .62 * (P.areaMul || 1);")]:
    assert s.count(a)==1, ('aoedur', a[:40]); s=s.replace(a,b)
  # 2026-12-18 5장 게이트: 젖은 점판암 아치
  a="{ const chOf = id => /^c4/.test(id) ? (ART_MAN.gate3_c4 ? 4 : 1) :"; assert s.count(a)==1, 'gate5'
  s=s.replace(a,"{ const chOf = id => /^c7/.test(id) ? (ART_MAN.gate3_c4 ? 4 : 1) : /^c6/.test(id) ? (ART_MAN.gate3_c6 ? 6 : 1) : /^c5/.test(id) ? (ART_MAN.gate3_c5 ? 5 : 1) : /^c4/.test(id) ? (ART_MAN.gate3_c4 ? 4 : 1) :")
  a='const skMp = (s, lv)'; assert s.count(a)==1, 'skmp'; s=s.replace(a,'let skMp = (s, lv)')   # 2026-12-22 신화 변형 무한
  # 2026-12-28 최적화: 큰 묶음 그림에서 조각을 뜰 때마다 묶음 전체를 다시 풀던 것(전투 중 몇 초 멈춤) → 한 번만, 화면 일과 따로 풀어 두고 조각낸다
  a="const cropRow = (im, x, y, w, h) => window.createImageBitmap ? createImageBitmap(im, x, y, w, h) :"; assert s.count(a)==1, 'croprow'
  s=s.replace(a,"""const BB = new Map();   // 큰 그림 → 풀어 둔 그림(마지막으로 쓰고 4초 뒤 놓아준다)
const bbFull = im => { const nat = () => createImageBitmap(im), u = im.src || '', K = window.__BU && __BU.get(u); if (K) return createImageBitmap(K).catch(nat); if (!/^https?:/.test(u)) return nat();
  return fetch(u, { cache: 'only-if-cached', mode: 'same-origin' }).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b)).catch(nat); };
function bigCrop(im, x, y, w, h) { if (!(im instanceof HTMLImageElement)) return createImageBitmap(im, x, y, w, h); let o = BB.get(im); if (!o) { o = { n: 0, q: bbFull(im) }; BB.set(im, o); o.q.catch(() => BB.delete(im)); } o.n++; clearTimeout(o.t);
  const r = o.q = o.q.then(B => createImageBitmap(B, x, y, w, h).then(c => { o.r = c; return B; })), out = r.then(() => o.r), end = () => { if (--o.n < 1) o.t = setTimeout(() => { BB.delete(im); o.q.then(B => B.close && B.close()).catch(() => { }); }, 4000); }; out.then(end, end); return out; }
const cropRow = (im, x, y, w, h) => window.createImageBitmap ? bigCrop(im, x, y, w, h) :""")
  for a,b,n in [("b++) createImageBitmap(img, 0, y, W, Math.min(ICON_BH, H - y))","b++) bigCrop(img, 0, y, W, Math.min(ICON_BH, H - y))",1),("{ createImageBitmap(img, 0, 3552, 1536, 384)","{ bigCrop(img, 0, 3552, 1536, 384)",1),
      (">= 5664) createImageBitmap(img, 0, 4896, 1536, 768)",">= 5664) bigCrop(img, 0, 4896, 1536, 768)",1),("if (window.createImageBitmap) createImageBitmap(im, x, y, w, h).then(put)","if (window.createImageBitmap) bigCrop(im, x, y, w, h).then(put)",2),
      ("if (window.createImageBitmap) createImageBitmap(im).then(res, () => res(im));","if (window.createImageBitmap) bbFull(im).then(res, () => res(im));",1),
      ("img.onload = () => { a8Fit(img, 0, 0, m).then(r => {","img.onload = () => { (window.createImageBitmap && (m.cols || m.fw * m.n > A8_LIM()) ? bbFull(img).catch(() => img) : Promise.resolve(img)).then(B => a8Fit(B, 0, 0, m).then(r => { if (B !== img && r.img !== B) B.close(); if (B !== img && window.__BU && __BU.delete(img.src)) URL.revokeObjectURL(img.src); return r; })).then(r => {",1),
      ("setTimeout(() => { try { for (let k = 0; k < 3; k++) mgCraterTex(k); mgIceTex(0); mgIceTex(1); } catch (_) { } }, 4000);","{ const w = [() => mgCraterTex(0), () => mgCraterTex(1), () => mgCraterTex(2), () => mgIceTex(0), () => mgIceTex(1)], f = () => { if (!P || P.cls !== 'mage') return void setTimeout(f, 3000); try { w.shift()(); } catch (_) { } if (w.length) setTimeout(f, 300); }; setTimeout(f, 4000); }   // 마법사일 때만, 하나씩",1),
      ("P.beltSet = (save && save.beltSet) || null;","P.beltSet = (save && save.beltSet) || null; P.beltG = (save && save.beltG) || null;",1),
      # 물약 칸: 화면의 칸과 가방의 벨트 칸을 같은 자리로 본다 (어디서 끌어다 놓아도 된다)
      ("t = el && el.closest('[data-eq],[data-belt],[data-btab]');","t = el && el.closest('[data-eq],[data-belt],[data-btab],[data-pbs]');",2),
      ("if (D.src.belt != null) { if (!t || t.dataset.belt == null) { P.beltSet[D.src.belt] = null; P.beltT = 0; toast('벨트 칸을 비웠어요'); } else { const j = +t.dataset.belt, a = P.beltSet; [a[j], a[D.src.belt]] = [a[D.src.belt], a[j]]; } persist(); rsxRender(); return; }","if (D.src.belt != null) { const j = t ? t.dataset.belt ?? t.dataset.pbs : null; if (j == null) { ptSet(D.src.belt, null); toast('벨트 칸을 비웠어요'); } else ptSwap(D.src.belt, +j); persist(); rsxRender(); return; }",1),
      ("  if (t.dataset.belt != null) {\n    if (it.slot !== 'potion') { toast('벨트에는 물약만 넣을 수 있어요'); return; }","  if (t.dataset.pbs != null) { if (it.slot !== 'potion') { toast('물약 칸에는 물약만 넣을 수 있어요'); return; } if (ptSet(+t.dataset.pbs, it.kind, it.grade)) { ptSaid(+t.dataset.pbs); persist(); rsxRender(); } return; }\n  if (t.dataset.belt != null) {\n    if (it.slot !== 'potion') { toast('벨트에는 물약만 넣을 수 있어요'); return; }",1),
      ("P.beltSet[+t.dataset.belt] = it.kind; P.beltT = 0; beltTick(0);","ptSet(+t.dataset.belt, it.kind, it.grade);",1),
      ("beltSet: P.beltSet ? P.beltSet.slice() : null,","beltSet: P.beltSet ? P.beltSet.slice() : null, beltG: P.beltG ? P.beltG.slice() : null,",1),
      ("{ hurtPlayer(p.dmg); p.life = 0; sparks(P.x, P.y, p.color, 6, 30); }","{ if (p.mts) MTS.busy = p.mts; try { hurtPlayer(p.dmg, p.src); } finally { MTS.busy = 0; } p.life = 0; if (p.mt) mtHitFx(p.mt, P.x, P.y, .9); else sparks(P.x, P.y, p.color, 6, 30); }",1),   # 누가 쏘았는지 함께 넘겨 속성·상태 이상이 붙는다
      ("const skCd = (s, lv) =>","let skCd = (s, lv) =>",1),   # 신화 스킬의 재사용 대기 (2026-12-30)
      ("  if (TGA_IMG.complete && TGA_IMG.naturalWidth) mk(); else TGA_IMG.addEventListener('load', mk, { once: true });\n","  let made = 0; const need = () => { if (!made) { made = 1; if (TGA_IMG.complete && TGA_IMG.naturalWidth) mk(); else TGA_IMG.addEventListener('load', mk, { once: true }); } return im; };\n",1),
      ("img: im, sh: [f(1), f(1.05), f(.42)]","get img() { return need(); }, sh: [f(1), f(1.05), f(.42)]",1),
      # 장비 그림 굽기: 한 방향을 통째로 그리느라 길게 멈추던 것을 잘게 나눠 화면 사이사이에 한다 (그리는 결과는 같다)
      ("i % 4 * cw, (i >> 2) * ch, cw, ch); } }\n        if (g.isContextLost())","i % 4 * cw, (i >> 2) * ch, cw, ch); } if (performance.now() - tc > 8) { await new Promise(r => requestAnimationFrame(r)); tc = performance.now(); } }\n        if (g.isContextLost())",1),
      ("let work = 0, live = null; const LV = grKn(cls)","let work = 0, live = null, tc = performance.now(); const LV = grKn(cls)",1),
      ("n = GRX.qk ? 1 : sk.length || p.D.clip[clip].n / sk; cv.width = cw * S * bx;","n = GRX.qk ? 1 : sk.length || p.D.clip[clip].n / sk; cv.width = cw * S * bx;",1),
      ("continue; if (act === 'atk' && part) part(out); const cw = CW * N,","continue; if (act === 'atk' && part) part(out); bx = 2; by = 1; const cw = CW * N,",1),
      # 첫 화면: 직업 그림이 있으므로 3.5MB 묶음을 함께 받지 않는다. 효과 묶음은 첫 화면이 뜬 다음에 받는다
      ("}).catch(() => { }); } }; FX_PACK.src = 'anim/fx_pack.webp';","}).catch(() => { }); } }; setTimeout(() => { FX_PACK.src = 'anim/fx_pack.webp'; }, 1500);",1),
      ("(r ? `,url(anim/fx_pack.webp);background-size:cover,","(r && 0 ? `,url(anim/fx_pack.webp);background-size:cover,",1),
      # 지도 그림: 화면에 보이는 지역만 부르고, 그림이 올 때마다 전체를 다시 그리지 않고 묶어서 그린다
      ("if (!th.im) { th.im = new Image(); th.im.onload = () => { MAPO.zone = ''; }; th.im.src = th.img; }","wmIm(th);",1),
      ("    if (!th.im) { th.im = new Image(); th.im.onload = () => WM.open && wmDraw(); th.im.src = th.img; }\n","",1),
      ("    if (th.im.complete && th.im.width) { const dg =","    if (!th.im) { if (sx > w || sy > h || sx + n * 2 * WM.s * z < 0 || sy + n * WM.s * z < 0) continue; wmIm(th); }\n    if (th.im.complete && th.im.width) { const dg =",1),
      ("function wmDraw() {","function wmIm(th) { if (th.im) return; th.im = new Image(); th.im.onload = () => { MAPO.zone = ''; if (WM.open && !WM.tm) WM.tm = setTimeout(() => { WM.tm = 0; WM.open && wmDraw(); }, 160); }; th.im.src = th.img; }\nfunction wmDraw() {",1)]:
    assert s.count(a)==n, ('opt', a[:60], s.count(a)); s=s.replace(a,b)
  # 옛 만화풍 몬스터·사람 그림표를 뺀다 (2026-12-30)
  import re as _re
  _old='drop shell shade zealot gilded goldmite idolking beastking spider slag caster bellgolem gob1 gob2 gob3 gob4 gob5 gob6 gob7 gob8 zom1 zom2 zom3 zom4 zom5 zom6 zom7 zom8 skl1 skl2 skl3 skl4 skl5 skl6 skl7 skl8 slime raider ghost croc boss m5a m5b m5c m5boss m6a m6b m6c m6boss m7a m7b m7c m7boss m2a m2b m2c'.split()
  s,_n=_re.subn(r'"(?:mon_(?:%s)|npc_(?:rhea|sera|toby|derek|ivan|marta|gorm|hamel|luna|han|bark|bron|kaya|nina|rio|tomas|bar|elin|mika|orin|saul|teo|yona))_(?:atk|idle|move)_SE":\{[^{}]*\},?'%'|'.join(_old),'',s); s=s.replace(',};','};'); print('옛 그림표',_n)
  open(fn,'w').write(s); print(fn,len(s))
