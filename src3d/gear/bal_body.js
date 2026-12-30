/* ===================== 직업 밸런스 (2026-12) ===================== */
// holy power still burns the undead harder, but ×1.5 instead of ×3 (chapter 1 is nearly all undead)
holyHit = function (m, mult) { const u = isUndead(m); dmgMonster(m, P.power * mult * (u ? 1.5 : 1), { color: u ? '#fff6a8' : '#ffe9b0' }); if (u) sparks(m.x, m.y, '#fff6c0', 6, m.def.h * .6); };
// per-class attack power correction, measured: 30 s against 6 grouped monsters and against 1 boss-like target, level 60, every skill at 10.
// Attack and magic power are both corrected (magic skills deal power × mpow/power), so the figure itself carries it and so every skill description (its share of attack power) stays true.
const CLS_BAL = {"sword0": 1.49, "sword1": 2.2, "lance0": 1.9, "lance1": 0.51, "rogue0": 0.89, "rogue1": 1.05, "priest0": 0.45, "priest1": 0.47, "mage0": 0.8, "mage1": 1.46, "mech0": 1.58, "mech1": 0.51, "gun0": 1.56, "gun1": 0.32, "tamer0": 1.15, "tamer1": 0.8};
{ const RCb = recalc; recalc = function () { const r = RCb.apply(this, arguments); if (P && P.cls) { const k = CLS_BAL[P.cls + (P.form || 0)]; if (k) { P.power *= k; if (P.mpow) P.mpow *= k; } } return r; }; }
