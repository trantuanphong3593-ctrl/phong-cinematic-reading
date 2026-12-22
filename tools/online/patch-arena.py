import sys
p=sys.argv[1]; s=open(p).read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
R("import * as FX from './pixelfx/fx.js';","import * as FX from './pixelfx/fx.js';\nimport { useOnline, OnlineLobby, OppBox } from './online/Online.jsx';   // ONLINE: 2 máy qua Firebase")
R("  const shownNames = vs === 'cpu' ? [names[0], `🤖 MÁY · ${LEVELS[level].name}`] : names; namesRef.current = shownNames;",
"""  /* ONLINE: máy chủ phòng (đội đỏ, p = 0) chạy trận và phát lệnh; máy khách (đội xanh, p = 1) phát lại */
  const net = useOnline('action', lessonId), onl = vs === 'online', me = onl && net.guest ? 1 : 0;
  const nr = useRef({}); nr.current = { on: onl, host: onl && net.host, guest: onl && net.guest, me, send: net.send, delay: net.delay };
  const emit = o => { if (nr.current.host) nr.current.send(S.current ? { ...o, h: S.current.hp.slice() } : o); };
  const mine = p => (nr.current.on ? p === nr.current.me : !(p === 1 && cpuRef.current.on));   // người ngồi ở máy này điều khiển đội p?
  const whoOf = p => (nr.current.on ? 'me' : p ? 'p2' : 'me');
  const shownNames = onl ? net.names : vs === 'cpu' ? [names[0], `🤖 MÁY · ${LEVELS[level].name}`] : names; namesRef.current = shownNames;""")
# openQuestion
R("""  const openQuestion = useCallback(() => {
    const s = S.current; if (!s || s.over) return;
    if (!poolRef.current.length) poolRef.current = shuffle(pool0);
    const nq = poolRef.current.pop(), T""","""  const openQuestion = useCallback(given => {
    const s = S.current; if (!s || s.over || (nr.current.guest && !given)) return;
    if (!given && !poolRef.current.length) poolRef.current = shuffle(pool0);
    const nq = given || poolRef.current.pop(), T""")
R("    s.qid = (s.qid || 0) + 1;\n","    s.qid = (s.qid || 0) + 1; emit({ k: 'q', id: s.qid, n: s.n, q: { q: nq.q, opts: nq.opts, ans: nq.ans, tag: nq.tag } });\n")
# bet
R("""  const placeBet = useCallback((p, k) => {
    const s = S.current; if (!s || !s.betting || s.bet[p]) return;
""","""  const placeBet = useCallback((p, k, fromNet) => {
    const s = S.current; if (!s || !s.betting || s.bet[p] || !BETS[k]) return;
    if (nr.current.on && !fromNet) { if (p !== nr.current.me) return; if (nr.current.guest) { sfx('click'); nr.current.send({ k: 'bet', i: k }); return; } }
    emit({ k: 'bet', p, i: k });
""")
# nextQuestion
R("""  const nextQuestion = useCallback(() => {
    const s = S.current; if (!s || s.over) return;
""","""  const nextQuestion = useCallback(op => {   // op: lệnh từ chủ phòng (chỉ ở máy khách)
    const s = S.current; if (!s || s.over || (nr.current.guest && !op)) return;
""")
R("    s.n = (s.n || 0) + 1;\n    if (s.n === MAXQ) {","    s.n = op ? op.n : (s.n || 0) + 1;\n    if (s.n === MAXQ) { emit({ k: 'bet0', n: s.n });")
R("ev = pool[Math.floor(Math.random() * pool.length)];\n      s.ev = { ...ev, under: s.hp[0] < s.hp[1] ? 0 : 1 };",
  "ev = op ? EVENTS.find(e => e.id === op.id) : pool[Math.floor(Math.random() * pool.length)];\n      s.ev = { ...ev, under: op ? op.u : s.hp[0] < s.hp[1] ? 0 : 1 }; emit({ k: 'ev', n: s.n, id: ev.id, u: s.ev.under });")
# start
R("  const startBattle = useCallback(m => {\n    clearT();","  const startBattle = useCallback((m, op) => {\n    if (nr.current.guest && !op) return;\n    clearT();")
R("    try { localStorage.setItem('rq-arena-names', JSON.stringify(namesRef.current)); }","    try { if (!nr.current.on) localStorage.setItem('rq-arena-names', JSON.stringify(namesRef.current)); }")
R("    Juice.resetRun(['me', 'p2']); AFX.clear();","    emit({ k: 'start', m: md });\n    Juice.resetRun(['me', 'p2']); AFX.clear();")
# ko
R("  const ko = useCallback((loser, txt = 'K.O.!') => {\n    const s = S.current; if (s.over) return;","  const ko = useCallback((loser, txt = 'K.O.!', op) => {\n    const s = S.current; if (s.over || (nr.current.guest && !op)) return; emit({ k: 'ko', l: loser, x: txt });")
R("if (!(cpuRef.current.on && s.winner === 1)) { Juice.win();","if (mine(s.winner) || (!nr.current.on && s.winner === 0)) { Juice.win();")
# answer
R("""  const answer = useCallback((p, i, fromCpu) => {
    const s = S.current; if (!s || !s.open || s.over) return; const now = Juice.now();
    if (p === 1 && cpuRef.current.on && !fromCpu) return;
    if (now < s.lock[p] ||""","""  const answer = useCallback((p, i, fromCpu, op) => {   // op: 'net' (đã qua mạng / chủ phòng đã hoãn) — online
    const s = S.current; if (!s || !s.open || s.over) return; const now = Juice.now();
    if (p === 1 && cpuRef.current.on && !fromCpu) return;
    if (nr.current.on && !op) {
      if (p !== nr.current.me || now < s.lock[p] || i >= s.q.opts.length) return;
      if (nr.current.guest) nr.current.send({ k: 'a', i, id: s.qid });
      else { const id = s.qid; later(nr.current.delay(), () => { if (S.current && S.current.qid === id) answerRef.current(0, i, false, 'net'); }); }   // hoãn bằng độ trễ mạng cho công bằng
      return;
    }
    if ((now < s.lock[p] && !nr.current.guest) ||""")
R("      if (s.final.res[p] !== null) return;\n","      if (s.final.res[p] !== null) return; emit({ k: 'a', p, i });\n")
R("      s.open = false; if (!fromCpu) Juice.correct({ who: p ? 'p2' : 'me' }); attack(p);","      emit({ k: 'a', p, i });\n      s.open = false; if (mine(p)) Juice.correct({ who: whoOf(p) }); attack(p);")
R("    if (!fromCpu && !Juice.wrong({ who: p ? 'p2' : 'me' })) {","    emit({ k: 'a', p, i }); if (nr.current.on) { if (mine(p)) Juice.miss({ who: 'me' }); }\n    else if (!fromCpu && !Juice.wrong({ who: p ? 'p2' : 'me' })) {")
# resolve
R("  resolveRef.current = () => {\n    const s = S.current; if (!s || !s.final || s.over) return;\n","  resolveRef.current = op => {\n    const s = S.current; if (!s || !s.final || s.over || (nr.current.guest && !op)) return; emit({ k: 'res' });\n")
R("if (!(p === 1 && cpuRef.current.on)) Juice.correct({ who: p ? 'p2' : 'me' });","if (mine(p)) Juice.correct({ who: whoOf(p) });")
R("""    later(3000, () => {
      if (s.over) return;
""","""    later(3000, () => {
      if (s.over || nr.current.guest) return;
""")
R("""      s.sudden = true; s.banner = { txt: 'SUDDEN DEATH!', t: Juice.now(), col: '#ff4d4d' }; sfx('fight');
      sync({ sudden: true, msg: 'Bằng HP! Câu PHÂN THẮNG BẠI: ai đúng trước sẽ thắng.' }); later(1200, () => nextQuestion());
    });
  };""","""      sudRef.current(); later(1200, () => nextQuestion());
    });
  };
  const sudRef = useRef(null);
  sudRef.current = () => {
    const s = S.current; emit({ k: 'sud' }); s.sudden = true; s.banner = { txt: 'SUDDEN DEATH!', t: Juice.now(), col: '#ff4d4d' }; sfx('fight');
    sync({ sudden: true, msg: 'Bằng HP! Câu PHÂN THẮNG BẠI: ai đúng trước sẽ thắng.' });
  };
  const timeUp = () => {
    const s = S.current; s.open = false; emit({ k: 'to' });
    Juice.miss({ who: 'me' }); if (!nr.current.on) Juice.miss({ who: 'p2' }); sfx('timeup'); s.banner = { txt: 'TIME UP!', t: Juice.now(), col: '#cbd5e1' };
    setHud(h => ({ ...h, reveal: true, msg: 'Hết giờ! Không ai ghi điểm.' })); later(1500, () => nextQuestion());
  };
  const timeUpRef = useRef(timeUp); timeUpRef.current = timeUp;
  /* ONLINE: nhận lệnh. Máy khách: phát lại lệnh của chủ phòng. Chủ phòng: nhận lựa chọn của bạn. */
  net.onMsg(o => {
    const s = S.current;
    if (o.k === 'gone') { clearT(); AFX.clear(); S.current = null; setQ(null); setScreen('select'); return; }
    if (nr.current.host) {
      if (!s) return;
      if (o.k === 'a' && Number.isInteger(o.i) && o.i >= 0 && o.id === s.qid) answer(1, o.i, false, 'net');
      else if (o.k === 'bet') placeBet(1, o.i, true);
      return;
    }
    if (o.k === 'start') { startBattle(o.m === 'fight' ? 'fight' : 'tank', true); return; }
    if (o.k === 'menu') { clearT(); S.current = null; setQ(null); setScreen('select'); return; }
    if (!s) return;
    if (o.h && ['q', 'bet0', 'ev', 'ko'].includes(o.k)) s.hp = o.h.slice();
    if (o.k === 'q') { if (!s.ev || s.n !== o.n) s.ev = null; s.n = o.n; if (!s.ev) sync({ ev: null, n: s.n }); openQuestion({ ...o.q }); s.qid = o.id; }
    else if (o.k === 'bet0' || o.k === 'ev') nextQuestion(o);
    else if (o.k === 'bet') placeBet(o.p, o.i, true);
    else if (o.k === 'a') { if (!s.open) s.open = true; answer(o.p, o.i, false, 'net'); }
    else if (o.k === 'res') resolveRef.current(true);
    else if (o.k === 'to') timeUp();
    else if (o.k === 'sud') sudRef.current();
    else if (o.k === 'ko') ko(o.l, o.x, true);
  });""")
R("""        if (now >= s.deadline && s.final) { s.open = false; sfx('timeup'); resolveRef.current(); }
        else if (now >= s.deadline) { s.open = false; Juice.miss({ who: 'me' }); Juice.miss({ who: 'p2' }); sfx('timeup'); s.banner = { txt: 'TIME UP!', t: now, col: '#cbd5e1' }; setHud(h => ({ ...h, reveal: true, msg: 'Hết giờ! Không ai ghi điểm.' })); later(1500, () => nextQuestion()); }""",
"""        const over = now >= s.deadline + (nr.current.host ? nr.current.delay() + 150 : 0) && !nr.current.guest;   // online: chờ thêm độ trễ mạng; máy khách đợi lệnh
        if (over && s.final) { s.open = false; sfx('timeup'); resolveRef.current(); }
        else if (over) timeUpRef.current();""")
# bàn phím
R("      const k = e.key; [0, 1].forEach(p => { const i = KEYS[p].indexOf(k);","      const k = e.key; if (nr.current.on) { const i = Math.max(KEYS[0].indexOf(k), KEYS[1].indexOf(k)), p = nr.current.me; if (i >= 0) { e.preventDefault(); if (S.current && S.current.betting) placeBet(p, i); else answer(p, i); } return; }\n      [0, 1].forEach(p => { const i = KEYS[p].indexOf(k);")
# UI chọn
R("[['2p', '👥 2 NGƯỜI / 2 ĐỘI'], ['cpu', '🤖 ĐẤU VỚI MÁY']]","[['2p', '👥 2 NGƯỜI / 2 ĐỘI'], ['cpu', '🤖 ĐẤU VỚI MÁY'], ['online', '🌐 ONLINE 2 MÁY']]")
R('<div className="flex justify-center gap-2 mt-4" role="group" aria-label="Chọn đối thủ">','<div className="flex flex-wrap justify-center gap-2 mt-4" role="group" aria-label="Chọn đối thủ">')
R("onClick={() => { sfx('click'); setVs(v); }}","onClick={() => { sfx('click'); if (vs === 'online' && v !== 'online') net.leave(); setVs(v); }}")
R("""        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          {[0, 1].map(p => (p === 1 && vs === 'cpu')""","""        {onl ? <OnlineLobby net={net} sfx={sfx} what="Chọn chế độ chiến đấu bên dưới để bắt đầu." /> : <div className="grid sm:grid-cols-2 gap-3 mt-3">
          {[0, 1].map(p => (p === 1 && vs === 'cpu')""")
R("""            </label>)}
        </div>
        <p className="font-pixel text-2xl text-white mt-4 text-center">CHỌN CHẾ ĐỘ CHIẾN ĐẤU</p>""","""            </label>)}
        </div>}
        <p className="font-pixel text-2xl text-white mt-4 text-center">{onl && net.guest ? 'CHỦ PHÒNG CHỌN CHẾ ĐỘ' : 'CHỌN CHẾ ĐỘ CHIẾN ĐẤU'}</p>""")
R("<button key={m} type=\"button\" data-mode={m} onClick","<button key={m} type=\"button\" data-mode={m} disabled={onl && !(net.host && net.ready)} onClick")
R("className={`${pix} text-left p-3 bg-indigo-900","className={`${pix} disabled:opacity-40 text-left p-3 bg-indigo-900")
# UI trận
R("""          <button type="button" className={`${pix} text-2xl px-4 min-h-[48px] bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`} onClick={() => { sfx('click'); startBattle(mode); }}>🔁 ĐẤU LẠI</button>""",
"""          {onl && net.guest ? <p className="font-pixel text-xl bg-black/80 text-white px-3 py-2 border-2 border-white" data-waithost>⏳ Chờ chủ phòng đấu lại…</p>
            : <button type="button" data-again className={`${pix} text-2xl px-4 min-h-[48px] bg-yellow-300 text-amber-950 shadow-[0_0_0_3px_#000,0_0_0_5px_#fff]`} onClick={() => { sfx('click'); startBattle(mode); }}>🔁 ĐẤU LẠI</button>}""")
R("onClick={() => { sfx('click'); clearT(); setScreen('select'); }}>🎮 CHỌN CHẾ ĐỘ</button>","onClick={() => { sfx('click'); clearT(); emit({ k: 'menu' }); if (onl && net.guest) net.leave(); S.current = null; setScreen('select'); }}>{onl && net.guest ? '🚪 RỜI PHÒNG' : '🎮 CHỌN CHẾ ĐỘ'}</button>")
R("""        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          {[0, 1].map(p => (
            <div key={p} className={`border-2""","""        <div className={onl ? 'flex flex-col gap-2' : 'grid grid-cols-2 gap-2 sm:gap-4'}>
          {(onl ? [me, 1 - me] : [0, 1]).map(p => (onl && p !== me) ? <OppBox key={p} name={shownNames[p]} blue={!!p}
            text={hud.betting ? (hud.bet[p] ? `✅ đã cược ${hud.bet[p]}%` : '💰 đang chọn mức cược…') : hud.done[p] && !hud.reveal ? '🔒 đã chốt đáp án' : hud.wrongI[p] >= 0 && !hud.reveal ? '❌ vừa trả lời sai' : hud.reveal ? '' : q ? '🤔 đang trả lời…' : ''} /> : (
            <div key={p} className={`border-2""")
R("""{shownNames[p]}{p === 1 && vs === 'cpu' ? '' : ` · ${KEYS[p].slice(0, n).join(' ')}`}</p>""","""{shownNames[p]}{onl ? ' (EM)' : p === 1 && vs === 'cpu' ? '' : ` · ${KEYS[p].slice(0, n).join(' ')}`}</p>""")
s=s.replace("${p ? 'text-sky-300 text-right' : 'text-rose-300'}","${p ? `text-sky-300 ${onl ? '' : 'text-right'}` : 'text-rose-300'}")
R("{KEYS[p][i]}·{LETTERS[i]}</span>","{KEYS[onl ? 0 : p][i]}·{LETTERS[i]}</span>")
R("{KEYS[p][k]}· CƯỢC","{KEYS[onl ? 0 : p][k]}· CƯỢC")
open(p,'w').write(s); print('arena online ok')
