/* ===== 몬스터 대기 자세 · 구역 안에서 돌아다니기 (2026-12-31 규디 요청) =====
   대기: 걷는 동작의 한 장면으로 굳어 서 있던 것 → 두 발로 선 장면을 골라, 발은 붙인 채 가슴이 오르내리고 몸무게를 옮기듯 천천히 흔들린다.
   이동: 쉬다가 → 자기 구역(무리 자리) 안의 갈 수 있는 곳을 골라 걸어가고 → 다시 쉰다. 걸음 빠르기는 실제로 움직인 만큼만. */
const ML_ST = { cu: ['move', 14], xh: ['move', 8], tp: ['move', 0], tm: ['move', 5], tb: ['move', 0], ta: ['move', 0], th: ['move', 0], tg: ['move', 0], tk: ['move', 0], tw: ['move', 0], tc: ['move', 0], qg: ['move', 14], qa: ['move', 4], qj: ['move', 14], az: ['move', 0], mi5: ['move', 8], pl6: ['move', 0],
  zmA: ['move', 13], zmB: ['move', 5], zmC: ['move', 11], dz: ['move', 5], kn5: ['move', 10], bq5: ['atk', 15], bs5: ['atk', 15], bk5: ['atk', 15], bd5: ['atk', 0], bm5: ['atk', 0], bn5: ['atk', 15], sd6: ['move', 5], be6: ['atk', 0], bc6: ['atk', 0], bh6: ['atk', 14], bl6: ['atk', 0], bw6: ['atk', 0], bx6: ['atk', 0],
  bo7: ['atk', 14], vi7: ['atk', 14], ra7: ['atk', 15], aw7: ['atk', 14], ho7: ['atk', 15], sp7: ['atk', 15], ak7: ['atk', 15], st7: ['atk', 15], de7: ['atk', 15] };
const ML_FLY = { gl6: 1 }, ML_STILL = { s4: 1 };
function mlIdle(c, m, k, x, y, sdx, sdy, o) {
  const sp = m.def.spr; if (ML_FLY[sp]) return drawA8(c, k, 'move', time * 1000 / A8[k + '_move_S'].ms + m.seed * 7, x, y, sdx, sdy, o);
  let [act, f] = ML_ST[sp] || [m.def.standA || 'atk', m.def.standF || 0]; if (!A8[k + '_' + act + '_S']) { act = 'move'; f = 0; }
  const pd = pickDir(k, act, sdx, sdy), A = pd && A8[`${k}_${act}_${pd[0]}`]; if (!A || !A.img || ML_STILL[sp] || m.stun > 0 || o.rot || m.mgFz > time) return drawA8(c, k, act, f, x, y, sdx, sdy, o);
  const s = (o.scale || 1) / 2 * (A.ds || 1), fi = Math.min(f, A.n - 1), cl = A.cols || A.n, X = (fi % cl) * A.fw, Y = Math.floor(fi / cl) * A.fh, H = Math.min(m.def.h || 90, A.ay * s), w = A.fw * s, ox = -A.ax * s;
  const t = time * (1.75 + (m.seed % 1) * .35) + m.seed * 5, B = (Math.sin(t) + .18 * Math.sin(t * 2 + .6)) * H * .013, S = (Math.sin(t * .47 + m.seed) + .3 * Math.sin(t * .9 + 1.3)) * H * .019;
  // 발목 아래는 그대로, 허리까지 조금, 가슴에서 가장 많이 [높이, 옆, 위]
  const E = [[0, 0, 0], [H * .34, S * .3, B * .1], [H * .68, S * .8, B], [A.ay * s, S * 1.15, B * 1.05]], I = [[A.img, 1]]; if (o.tints) for (const [col, al] of o.tints) I.push([tintImg(`${k}_${act}_${pd[0]}` + col, A.img, col), al]);
  const g = c.globalAlpha * (o.alpha != null ? o.alpha : 1);
  c.save(); c.translate(x, y); if (pd[1]) c.scale(-1, 1); c.scale(o.sx || 1, o.sy || 1); const mir = pd[1] ? -1 : 1;
  for (let i = 0; i < 3; i++) { const a = E[i], b = E[i + 1], d = b[0] - a[0]; if (d <= 0) continue; const kx = (b[1] - a[1]) / d * mir, ky = (b[2] - a[2]) / d, y1 = Math.max(0, A.ay - b[0] / s), y0 = i ? Math.min(A.fh, A.ay - a[0] / s + .75) : A.fh, h = y0 - y1; if (h <= 0) continue;
    c.save(); c.transform(1, 0, -kx, 1 + ky, a[1] * mir - a[0] * kx, -a[2] + a[0] * ky); for (const [im, al] of I) { c.globalAlpha = g * al; c.drawImage(im, X, Y + y1, A.fw, h, ox, (y1 - A.ay) * s, w, h * s); } c.restore(); }
  c.restore(); return true; }
// 구역 안에서 갈 곳 고르기: 막힌 곳을 지나지 않는 가까운 자리
function mlPick(m) {
  const d = m.def, R = d.boss ? 2.5 : m.leash ? 1 : Math.min(6.2, (m.pack ? (m.pack.r || 2.6) : 1.6) + 2.6);
  for (let k = 0; k < 7; k++) { const a = rnd() * TAU, r = R * Math.sqrt(rnd()), x = m.hx + Math.cos(a) * r, y = m.hy + Math.sin(a) * r, l = dxy(m.x, m.y, x, y); if (l < (m.leash ? .4 : 1.1) || l > 5.5 || !canStand(x, y, true)) continue;
    let ok = 1; for (let q = .4; q < l; q += .4) if (!canStand(m.x + (x - m.x) * q / l, m.y + (y - m.y) * q / l, true)) { ok = 0; break; } if (!ok) continue;
    m.wx = x; m.wy = y; m.go = 1; m.wt = l / Math.max(.12, d.spd * .4 * (m.pace || 1)) + 1.2; return; }
  m.wt = 1 + rnd() * 2; }
function mlRoam(m, dt, d, slow) { if (!(d.spd > 0)) return;
  if (m.go == null) { m.go = 0; m.wt = rnd() * 4.5; m.pace = (.85 + rnd() * .35) * qdPace(m); }
  if (m.leash && dxy(m.x, m.y, m.hx, m.hy) > 1.2) { m.wx = m.hx; m.wy = m.hy; m.go = 1; m.wt = Math.max(m.wt, .5); }
  m.wt -= dt; if (!m.go) { if (m.wt <= 0) mlPick(m); return; }
  if (m.wt <= 0 || dxy(m.x, m.y, m.wx, m.wy) < .15 || !stepToward(m, m.wx, m.wy, d.spd * .4 * (m.pace || 1) * slow * dt)) { m.go = 0; m.wt = 3.2 + rnd() * 8; } }
// 걸음 그림은 실제 빠르기에 맞춰 넘긴다 (천천히 걸으면 천천히)
function mlStep(m, dt, l) { if (!(dt > 0)) return; const v = l / dt / Math.max(.3, m.def.spd || 1); m.mph = (m.mph == null ? m.seed * .6 : m.mph) + dt * Math.max(.42, Math.min(1.35, v)); }
