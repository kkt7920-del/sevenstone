/* ===================== 조작 키 바꾸기 (설정) ===================== */
// every keyboard action can be moved to another key; the game itself keeps listening for its own default keys, so a pressed key is translated to the default key of the action it is bound to
const KB_ACTS = [['up', '위로 이동', 'KeyW'], ['down', '아래로 이동', 'KeyS'], ['left', '왼쪽으로 이동', 'KeyA'], ['right', '오른쪽으로 이동', 'KeyD'],
  ['s1', '단축칸 1', 'Digit1'], ['s2', '단축칸 2', 'Digit2'], ['s3', '단축칸 3', 'Digit3'], ['s4', '단축칸 4', 'KeyQ'], ['s5', '단축칸 5', 'KeyE'],
  ['s6', '단축칸 6', 'KeyR'], ['s7', '단축칸 7', 'KeyT'], ['s8', '단축칸 8', 'KeyG'], ['s9', '단축칸 9', 'KeyZ'], ['s10', '단축칸 10', 'KeyX'],
  ['form', '변신', 'KeyF'], ['hp', '생명 물약', 'Digit4'], ['mp', '정신력 물약', 'Digit5'],
  ['skills', '스킬 창', 'KeyK'], ['stats', '능력치 창', 'KeyC'], ['bag', '가방', 'KeyI'], ['stones', '세븐스톤 창', 'KeyJ'], ['seven', '세븐스톤 해방', 'KeyV'],
  ['guide', '안내서', 'KeyL'], ['sound', '소리 켜기·끄기', 'KeyM']];
const KB_DEF = Object.fromEntries(KB_ACTS.map(a => [a[0], a[2]])), KB_DEFCODES = new Set(KB_ACTS.map(a => a[2]));
const KB = (() => { try { return JSON.parse(localStorage.getItem('mistbell-keys') || '{}'); } catch (_) { return {}; } })();
let KB_BY_CODE = {}, KB_LISTEN = null;
const kbCur = id => (KB[id] && KB[id].c) || KB_DEF[id];
function kbLbl(code) {
  for (const id in KB) if (KB[id] && KB[id].c === code && KB[id].l) return KB[id].l;
  const m = /^(Key|Digit)(.)$/.exec(code); if (m) return m[2];
  const T = { Space: 'Space', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Tab: 'Tab', CapsLock: 'Caps', Enter: 'Enter', Backspace: '⌫', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt' };
  if (T[code]) return T[code]; if (/^Numpad/.test(code)) return 'Num' + code.slice(6); if (/^F\d+$/.test(code)) return code; return code.replace(/^(Key|Digit)/, '');
}
function kbSave() { try { localStorage.setItem('mistbell-keys', JSON.stringify(KB)); } catch (_) { } }
function kbApply() {
  KB_BY_CODE = {}; for (const [id] of KB_ACTS) KB_BY_CODE[kbCur(id)] = id;
  // the labels on the skill bar, potions and buttons follow the keys
  for (let j = 0; j < 10; j++) { const L = kbLbl(kbCur('s' + (j + 1))); if (typeof SLOT_LBL !== 'undefined') SLOT_LBL[j] = L; const b = $('b' + (j + 1)), k = b && b.querySelector('.key'); if (k) k.textContent = L; }
  for (const [bid, id, t] of [['bH', 'hp', '생명 물약'], ['bM', 'mp', '정신력 물약']]) { const b = $(bid); if (!b) continue; const k = b.querySelector('.key'); if (k) k.textContent = kbLbl(kbCur(id)); b.title = `${t} (${kbLbl(kbCur(id))})`; }
  for (const [bid, id, t] of [['bF', 'form', '변신'], ['btnStats', 'stats', '능력치'], ['btnSkills', 'skills', '스킬'], ['btnGuide', 'guide', '가디언 안내서']]) { const b = $(bid); if (b) b.title = `${t} (${kbLbl(kbCur(id))})`; }
}
function kbKey(e) {
  if (e.__kb) return;
  if (KB_LISTEN) {   // waiting for the new key of an action in the settings
    if (e.type !== 'keydown') { e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation(); e.preventDefault();
    const id = KB_LISTEN; KB_LISTEN = null;
    if (e.code === 'Escape' || /^(Shift|Control|Alt|Meta)/.test(e.code) || /^Arrow/.test(e.code)) { if (/^Arrow/.test(e.code)) toast('방향키는 이동 전용이라 바꿀 수 없어요'); openSettings(); return; }
    const old = kbCur(id), other = KB_BY_CODE[e.code];
    if (other && other !== id) { KB[other] = { c: old, l: kbLbl(old) }; if (old === KB_DEF[other]) delete KB[other]; }   // the key was taken: the two actions swap keys
    const lab = e.key && e.key.length === 1 ? e.key.toUpperCase() : kbLbl(e.code);
    if (e.code === KB_DEF[id]) delete KB[id]; else KB[id] = { c: e.code, l: lab };
    kbSave(); kbApply(); sfx && sfx('chime', true); openSettings(); return;
  }
  if (typeof started === 'undefined' || !started) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'Escape' || /^Arrow/.test(e.code)) return;
  if (e.shiftKey && /^Digit[1-7]$/.test(e.code)) return;   // shift + number: the seven stones keep their keys
  if (paused() && /^Digit[1-9]$/.test(e.code) && $('dlgActions').classList.contains('npc')) return;   // numbered answers in a conversation
  const act = KB_BY_CODE[e.code], want = act ? KB_DEF[act] : null;
  if (want === e.code) return;
  if (!want && !KB_DEFCODES.has(e.code)) return;   // a key the game never used
  e.stopImmediatePropagation(); e.preventDefault();
  if (!want) return;   // a default key that now belongs to nothing
  const ev = new KeyboardEvent(e.type, { code: want, key: e.key, shiftKey: e.shiftKey, repeat: e.repeat, bubbles: true, cancelable: true }); ev.__kb = 1; window.dispatchEvent(ev);
}
function kbCard() {
  const box = document.querySelector('#dialog .set2'); if (!box) return;
  const btn = id => `<button class="kbk${KB_LISTEN === id ? ' on' : ''}${KB[id] ? ' chg' : ''}" data-kb="${id}">${KB_LISTEN === id ? '키 입력…' : kbLbl(kbCur(id))}</button>`;
  const grp = (t, ids) => `<div class="kbt">${t}</div><div class="kbg">${ids.map(id => { const a = KB_ACTS.find(q => q[0] === id); return `<div class="r"><div><b>${a[1]}</b></div>${btn(id)}</div>`; }).join('')}</div>`;
  const card = document.createElement('div'); card.className = 'card kbcard';
  card.innerHTML = `<div class="ch"><i>⌨</i>조작 키</div>
    <p class="kbn">바꿀 칸을 누른 다음 새 키를 누르세요. 이미 쓰는 키를 고르면 두 동작의 키가 서로 바뀝니다. (Esc: 취소 · 방향키는 이동 전용)</p>
    ${grp('이동', ['up', 'down', 'left', 'right'])}${grp('스킬 단축칸', ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10'])}${grp('물약 · 변신', ['hp', 'mp', 'form'])}${grp('창 · 기타', ['skills', 'stats', 'bag', 'stones', 'seven', 'guide', 'sound'])}
    <div class="kbr"><button class="btn ghost" id="kbReset">기본 키로 되돌리기</button></div>`;
  box.appendChild(card);
  card.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => { KB_LISTEN = KB_LISTEN === b.dataset.kb ? null : b.dataset.kb; const y = document.querySelector('#dialog .sheet') && document.querySelector('#dialog .body, #dialog .sheet'); const st = y ? y.scrollTop : 0; openSettings(); const y2 = document.querySelector('#dialog .body, #dialog .sheet'); if (y2) y2.scrollTop = st; });
  $('kbReset').onclick = () => { for (const k in KB) delete KB[k]; KB_LISTEN = null; kbSave(); kbApply(); openSettings(); toast('조작 키를 기본으로 되돌렸어요'); };
}
function kbInit() {
  const css = document.createElement('style');
  css.textContent = `.set2 .kbn{font-size:11.5px;color:rgba(232,220,196,.6);margin:8px 0 4px;line-height:1.5}
.set2 .kbt{font:700 11px 'Gowun Batang',serif;color:#d9b46a;letter-spacing:.12em;margin:10px 0 0}
.set2 .kbg{display:grid;grid-template-columns:1fr 1fr;column-gap:18px}
.set2 .kbg .r{padding:7px 0}.set2 .kbg .r b{font-size:13px}
.set2 .kbk{min-width:58px;height:30px;padding:0 10px;border-radius:8px;border:1px solid #7a5c2c;background:linear-gradient(#3a2a16,#1e160d);color:#f6e2b4;font:700 13px system-ui,sans-serif;cursor:pointer;flex:none;box-shadow:inset 0 1px 0 rgba(255,220,150,.12)}
.set2 .kbk.chg{border-color:#e0b04a;color:#ffe9b0}
.set2 .kbk.on{border-color:#f2cf7e;background:linear-gradient(#8d6417,#4a320c);color:#fff;animation:kbBlink .8s infinite}
@keyframes kbBlink{50%{box-shadow:0 0 12px rgba(240,190,90,.7)}}
.set2 .kbr{display:flex;justify-content:flex-end;padding:10px 0 8px}
@media (max-width:640px){.set2 .kbg{grid-template-columns:1fr}}`;
  document.head.appendChild(css);
  window.addEventListener('keydown', kbKey, true); window.addEventListener('keyup', kbKey, true);
  const OS0 = openSettings; openSettings = function () { const r = OS0.apply(this, arguments); if (!document.body.classList.contains('mob') || matchMedia('(pointer:fine)').matches) kbCard(); return r; };
  const CD0 = closeDialog; closeDialog = function () { KB_LISTEN = null; return CD0.apply(this, arguments); };
  kbApply();
}
