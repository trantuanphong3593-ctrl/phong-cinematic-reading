import sys
p=sys.argv[1]; s=open(p).read()
def R(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index("\nimport KEEPER_IMG"); s=s[:i]+"\nimport { useOnline, OnlineLobby, OppBox } from '../online/Online.jsx';   // ONLINE: 2 máy qua Firebase"+s[i:]
R("  const [names, setNames] = useState(","  const [names0, setNames] = useState(")
R("  const cpu = vs === 'cpu', L = LEVELS[lv];","""  const cpu = vs === 'cpu', L = LEVELS[lv];
  /* ONLINE: chủ phòng (đỏ, t = 0) chạy trận và phát lệnh; máy khách (xanh, t = 1) phát lại */
  const net = useOnline('sport', lessonId), onl = vs === 'online', me = onl && net.guest ? 1 : 0, names = onl ? net.names : names0;
  const nr = useRef({}); nr.current = { on: onl, host: onl && net.host, guest: onl && net.guest, me, send: net.send, delay: net.delay };
  const emit = o => { if (nr.current.host) nr.current.send(o); };
  const mine = t => (nr.current.on ? t === nr.current.me : !(cpu && t === 1));
  const whoOf = t => (nr.current.on ? 'me' : t ? 'p2' : 'me');""")
R("  const start = () => {\n    clearAll(); try { localStorage.setItem('rq-sport-names', JSON.stringify(names));","  const start = op => {   // op: tên môn do chủ phòng gửi (máy khách)\n    const remote = typeof op === 'string'; if (nr.current.guest && !remote) return; const sport = remote ? op : sport0; if (remote) setSport(op); emit({ k: 'start', sp: sport });\n    clearAll(); try { if (!onl) localStorage.setItem('rq-sport-names', JSON.stringify(names));")
R("[sport, setSport] = useState('pen')","[sport0, setSport] = useState('pen'), sport = sport0")
R("  const finish = winner => {\n    const s = G.current; if (!s || s.over) return;","  const finish = (winner, op) => {\n    const s = G.current; if (!s || s.over || (nr.current.guest && !op)) return; emit({ k: 'fin', w: winner, sc: s.score, ps: s.pos });")
R("if (!(cpu && winner === 1)) Juice.win();","if (nr.current.on ? mine(winner) : !(cpu && winner === 1)) Juice.win();")
R("""  const newQuestion = () => {
    const s = G.current; if (!s || s.over) return;
""","""  const newQuestion = op => {   // op: lệnh bet0 / ev từ chủ phòng
    const s = G.current; op = op && op.k ? op : null; if (!s || s.over || (nr.current.guest && !op)) return;
    if (op) s.qn = op.n - 1;
""")
R("        s.betting = true; s.bet = [0, 0]; s.q = null;","        emit({ k: 'bet0', n }); s.betting = true; s.bet = [0, 0]; s.q = null;")
R("e = pool[Math.floor(Math.random() * pool.length)];\n        s.ev = { ...e, under: s.score[0] < s.score[1] ? 0 : 1 };","e = op ? BAS_EVENTS.find(x => x.id === op.id) : pool[Math.floor(Math.random() * pool.length)];\n        s.ev = { ...e, under: op ? op.u : s.score[0] < s.score[1] ? 0 : 1 }; emit({ k: 'ev', n, id: e.id, u: s.ev.under });")
R("later(1300, openQuestion); return;","later(1300, () => openQuestion()); return;")
R("later(900, openQuestion);","later(900, () => openQuestion());")
R("""  const openQuestion = () => {
    const s = G.current; if (!s || s.over) return; const q = nextQ(), qid = Math.random();""","""  const openQuestion = op => {
    const s = G.current; if (!s || s.over || (nr.current.guest && !op)) return; const q = op ? op.q : nextQ(), qid = op ? op.id : Math.random();
    emit({ k: 'q', id: qid, q: { q: q.q, opts: q.opts, ans: q.ans, tag: q.tag }, n: s.qn, tn: s.turn, sc: s.score, ps: s.pos, kk: s.kicks.map(k => k.join('')) });""")
R("""  const placeBet = (t, k) => {
    const s = G.current; if (!s || s.over || !s.betting || s.bet[t]) return;
""","""  const placeBet = (t, k, op) => {
    const s = G.current; if (!s || s.over || !s.betting || s.bet[t] || !BETS[k]) return;
    if (nr.current.on && !op) { if (t !== nr.current.me) return; if (nr.current.guest) { sfx('click'); nr.current.send({ k: 'bet', i: k }); return; } }
    emit({ k: 'bet', t, i: k });
""")
R("  const resolveFinal = () => {\n    const s = G.current; if (!s || s.over || !s.final || s.final.done) return;","  const resolveFinal = op => {\n    const s = G.current; if (!s || s.over || !s.final || s.final.done || (nr.current.guest && op !== true)) return; emit({ k: 'res' });")
R("      if (!(cpu && t === 1)) { if (ok) Juice.correct({ who: t ? 'p2' : 'me', quiet: true }); else Juice.miss({ who: t ? 'p2' : 'me' }); }\n","      if (mine(t)) { if (ok) Juice.correct({ who: whoOf(t), quiet: true }); else Juice.miss({ who: whoOf(t) }); }\n")
R("""  const answer = (t, i, fromCpu = false) => {
    const s = G.current; if (!s || s.over || !s.q || s.answered[t] || i >= s.q.opts.length) return;
""","""  const answer = (t, i, fromCpu = false, op = false) => {
    const s = G.current; if (!s || s.over || !s.q || s.answered[t] || i >= s.q.opts.length) return;
    if (nr.current.on && !op) {
      if (t !== nr.current.me || (s.sport === 'pen' && (t !== s.turn || s.phase !== 'ask'))) return;
      if (nr.current.guest) { nr.current.send({ k: 'a', i, id: s.qid }); return; }
      const id = s.qid; later(s.sport === 'pen' ? 0 : nr.current.delay(), () => { if (G.current && G.current.qid === id) latest.current.answer(0, i, false, true); }); return;   // hoãn bằng độ trễ mạng cho công bằng
    }
""")
R("    s.answered[t] = true; const ok = s.q.opts[i] === s.q.ans;","    emit({ k: 'a', t, i }); s.answered[t] = true; const ok = s.q.opts[i] === s.q.ans;")
R("    if (!fromCpu && !s.final) { if (ok) Juice.correct({ who: t ? 'p2' : 'me', quiet: true }); else Juice.miss({ who: t ? 'p2' : 'me' }); }","    if (mine(t) && !s.final) { if (ok) Juice.correct({ who: whoOf(t), quiet: true }); else Juice.miss({ who: whoOf(t) }); }")
R("""  const shoot = (t, side) => {   // side: 0 trái, 1 giữa, 2 phải, -1 sai → sút ra ngoài
    const s = G.current; if (!s || s.over || (s.phase !== 'aim' && s.phase !== 'ask') || t !== s.turn) return;
""","""  const shoot = (t, side, op) => {   // side: 0 trái, 1 giữa, 2 phải, -1 sai → sút ra ngoài; op: cú sút do chủ phòng tính
    const s = G.current; if (!s || s.over || (s.phase !== 'aim' && s.phase !== 'ask') || t !== s.turn) return;
    if (nr.current.guest && !op) { if (t === nr.current.me && side >= 0 && s.phase === 'aim') nr.current.send({ k: 's', i: side, id: s.qid }); return; }
""")
R("    const kd = Math.floor(Math.random() * 3), saved = side >= 0 && kd === side && Math.random() < 0.5;\n    const target = side < 0 ?","    const kd = op ? op.kd : Math.floor(Math.random() * 3), saved = op ? op.sv : side >= 0 && kd === side && Math.random() < 0.5;\n    const target = op ? op.tg : side < 0 ?")
R("    s.ball = { x0: 160, y0: 158, ...target,","    emit({ k: 'sh', t, i: side, kd, sv: saved, tg: target });\n    s.ball = { x0: 160, y0: 158, ...target,")
R("  const nextKick = () => {\n    const s = G.current; if (!s || s.over) return;","  const nextKick = () => {\n    const s = G.current; if (!s || s.over || nr.current.guest) return;")
R("if (s.answered[0] && s.answered[1]) later(900, newQuestion);","if (s.answered[0] && s.answered[1]) later(900, () => newQuestion());")
R("if (s.answered[0] && s.answered[1]) later(400, resolveFinal); return; }","if (s.answered[0] && s.answered[1]) later(400, () => resolveFinal()); return; }")
R("  const endBasQ = () => {\n    const s = G.current; if (!s || s.over ||","  const endBasQ = () => {\n    const s = G.current; if (!s || s.over || nr.current.guest ||")
R("  /* hết giờ câu hỏi */","""  /* ONLINE: nhận lệnh */
  const timeOut = () => {   // hết giờ câu hỏi
    const s = G.current; emit({ k: 'to' }); floatT('HẾT GIỜ!', 160, 110, '#ff8a8a', 18);
    if (s.sport === 'pen') { s.answered[s.turn] = true; sfx('wrong'); if (!nr.current.guest) shoot(s.turn, -1); return; }
    if (s.final) { [0, 1].forEach(t => { if (!s.answered[t]) s.final.res[t] = false; }); s.answered = [true, true]; resolveFinal(); return; }
    s.answered = [true, true]; sfx('wrong'); later(700, () => (s.sport === 'run' ? newQuestion() : endBasQ()));
  };
  const latest = useRef({}); latest.current = { answer, timeOut, shoot };
  net.onMsg(o => {
    const s = G.current;
    if (o.k === 'gone' || (o.k === 'menu' && nr.current.guest)) { clearAll(); G.current = null; setUi({}); setScreen('select'); return; }
    if (nr.current.host) {
      if (!s || !Number.isInteger(o.i) || o.i < 0) return;
      if (o.k === 'a' && o.id === s.qid) answer(1, o.i, false, true);
      else if (o.k === 'bet') placeBet(1, o.i, true);
      else if (o.k === 's' && o.id === s.qid && s.phase === 'aim' && o.i < 3) shoot(1, o.i);
      return;
    }
    if (o.k === 'start') { if (SPORTS.some(x => x.id === o.sp)) start(o.sp); return; }
    if (!s) return;
    if (o.k === 'q') {
      s.score = o.sc.slice(); s.pos = o.ps.slice(); s.qn = o.n; s.turn = o.tn; s.kicks = (o.kk || ['', '']).map(k => k.split('')); if (s.ev && s.evN !== o.n) s.ev = null;
      if (s.sport === 'pen') { s.phase = 'ask'; s.ball = null; s.keeper = { x: 160, dive: 0, t0: 0 }; sfx('whistle'); }
      if (s.sport === 'bas' && s.qn >= 8) floatT('SUDDEN DEATH!', 160, 100, '#ffd166', 20);
      if (s.final && s.final.done) s.final = null;
      openQuestion(o);
    } else if (o.k === 'bet0' || o.k === 'ev') { newQuestion(o); s.evN = s.qn; }
    else if (o.k === 'bet') placeBet(o.t, o.i, true);
    else if (o.k === 'a') answer(o.t, o.i, false, true);
    else if (o.k === 'sh') shoot(o.t, o.i, o);
    else if (o.k === 'to') timeOut();
    else if (o.k === 'res') resolveFinal(true);
    else if (o.k === 'fin') { s.score = o.sc.slice(); s.pos = o.ps.slice(); finish(o.w, true); }
  });

  /* hết giờ câu hỏi */""")
a=s.index("      if (s.sport === 'pen') {\n        if (s.phase === 'ask' && now > s.deadline)"); b=s.index("      setUi(u => ({ ...u, left: Math.max(0,",a)
s=s[:a]+"""      const grace = nr.current.host ? nr.current.delay() + 150 : 0;   // online: chờ thêm độ trễ mạng
      if (nr.current.guest) { /* máy khách đợi lệnh của chủ phòng */ }
      else if (s.sport === 'pen') {
        if (s.phase === 'ask' && now > s.deadline + grace) latest.current.timeOut();
        if (s.phase === 'aim' && now > s.aimDeadline + grace) latest.current.shoot(s.turn, Math.floor(Math.random() * 3));
      } else if (now > s.deadline + grace && !(s.answered[0] && s.answered[1])) latest.current.timeOut();
"""+s[b:]
R("      const s = G.current; if (!s || e.repeat || e.target.tagName === 'INPUT') return;\n","""      const s = G.current; if (!s || e.repeat || e.target.tagName === 'INPUT') return;
      if (nr.current.on) { const i = Math.max(KEYS[0].indexOf(e.key), KEYS[1].indexOf(e.key)), t = nr.current.me; if (i < 0) return; e.preventDefault();
        if (s.betting) placeBet(t, i); else if (s.sport === 'pen' && s.phase === 'aim') { if (i < 3 && t === s.turn) shoot(t, i); } else answer(t, i); return; }
""")
# UI
R("""        <div className="grid sm:grid-cols-2 gap-2 mt-3">
          {[0, 1].map(t => (
            <label""","""        {!onl && <div className="grid sm:grid-cols-2 gap-2 mt-3">
          {[0, 1].map(t => (
            <label""")
R("""            </label>))}
        </div>
""","""            </label>))}
        </div>}
""")
R("onClick={() => { sfx('click'); setVs('2p'); }} data-vs=\"2p\"","onClick={() => { sfx('click'); if (onl) net.leave(); setVs('2p'); }} data-vs=\"2p\"")
R("onClick={() => { sfx('click'); setVs('cpu'); }} data-vs=\"cpu\">🤖 ĐẤU VỚI MÁY</button>\n        </div>","""onClick={() => { sfx('click'); if (onl) net.leave(); setVs('cpu'); }} data-vs="cpu">🤖 ĐẤU VỚI MÁY</button>
          <button type="button" className={`${BTN} ${onl ? 'bg-yellow-300 text-black' : 'bg-slate-700 text-white'}`} onClick={() => { sfx('click'); setVs('online'); }} data-vs="online">🌐 ONLINE 2 MÁY</button>
        </div>
        {onl && <OnlineLobby net={net} sfx={sfx} what="Chọn môn rồi bấm VÀO SÂN." />}""")
R("<button key={sp.id} type=\"button\" onClick","<button key={sp.id} type=\"button\" disabled={onl && net.guest} onClick")
R("onClick={start} data-start>▶ VÀO SÂN!</button>","onClick={() => start()} disabled={onl && !(net.host && net.ready)} data-start>{onl && net.guest ? '⏳ CHỜ CHỦ PHÒNG' : '▶ VÀO SÂN!'}</button>")
R("""  const panel = t => (
""","""  const panel = t => (onl && t !== me ? <OppBox key={t} name={names[t]} blue={!!t} text={picked[t] >= 0 ? (ui.final && !ui.reveal ? '🔒 đã chốt đáp án' : q.opts[picked[t]] === q.ans ? '✅ trả lời ĐÚNG!' : '❌ trả lời SAI!') : s.sport === 'pen' && t !== s.turn ? '🧤 đang bắt gôn' : '🤔 đang trả lời…'} /> :
""")
R("{tName(t)}{s.sport === 'pen' && t === s.turn && !over ? ' · ĐANG SÚT' : ''}</p>","{tName(t)}{onl ? ' (EM)' : ''}{s.sport === 'pen' && t === s.turn && !over ? ' · ĐANG SÚT' : onl && s.sport === 'pen' ? ' · 🧤 BẮT GÔN' : ''}</p>")
R("canAim = ui.aim && !(cpu && aimT === 1);","canAim = ui.aim && !(cpu && aimT === 1) && !(onl && aimT !== me);")
R("{canAim ? ` (phím ${KEYS[aimT].slice(0, 3).join(' ')})` : '…'}","{canAim ? ` (phím ${KEYS[onl ? 0 : aimT].slice(0, 3).join(' ')})` : '…'}")
R("style={{ background: COL[t].dark }}>{KEYS[t][i]}</span>","style={{ background: COL[t].dark }}>{KEYS[onl ? 0 : t][i]}</span>")
R("onClick={start} data-again>🔁 ĐẤU LẠI</button>","onClick={() => start()} disabled={onl && net.guest} data-again>{onl && net.guest ? '⏳ CHỜ CHỦ PHÒNG' : '🔁 ĐẤU LẠI'}</button>")
R("onClick={() => { clearAll(); G.current = null; setScreen('select'); }} data-menu>🏟️ ĐỔI MÔN</button>","onClick={() => { clearAll(); emit({ k: 'menu' }); if (onl && net.guest) net.leave(); G.current = null; setScreen('select'); }} data-menu>{onl && net.guest ? '🚪 RỜI PHÒNG' : '🏟️ ĐỔI MÔN'}</button>")
R("""{[0, 1].map(t => (
            <div key={t} className="flex-1 border-4 p-2" style""","""{(onl ? [me, 1 - me] : [0, 1]).map(t => onl && t !== me ? <OppBox key={t} name={names[t]} blue={!!t} text={ui.bet && ui.bet[t] ? `✅ đã cược ${ui.bet[t]}%` : '💰 đang chọn mức cược…'} /> : (
            <div key={t} className="flex-1 border-4 p-2" style""")
R("{KEYS[t][k]}· CƯỢC","{KEYS[onl ? 0 : t][k]}· CƯỢC")
R('<div className="flex flex-col sm:flex-row gap-2">{panel(0)}{panel(1)}</div>',"<div className={`flex flex-col gap-2 ${onl ? '' : 'sm:flex-row'}`}>{panel(me)}{panel(1 - me)}</div>")
R('<p className="text-center text-[12px] text-slate-400 mt-1">🔴 phím 1 2 3 4 · 🔵 phím 7 8 9 0 · bấm vào đáp án của đội mình cũng được</p>','<p className="text-center text-[12px] text-slate-400 mt-1">{onl ? "🌐 Online · bấm vào đáp án hoặc dùng phím 1 2 3 4" : "🔴 phím 1 2 3 4 · 🔵 phím 7 8 9 0 · bấm vào đáp án của đội mình cũng được"}</p>')
open(p,'w').write(s); print('sports online ok')
