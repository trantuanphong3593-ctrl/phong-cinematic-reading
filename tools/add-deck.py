# ⚙️ ĐỔI ĐỀ NHANH CHO GIÁO VIÊN — gắn tools/deck/Deck.jsx vào 1 game (19/12/2026)
# Dùng: python3 tools/add-deck.py <thư mục dựng>   (cần đã chạy add-juice.py)
# Mở web với ?gv=1 → nút "⚙️ Đổi đề" trên header. Đề lưu localStorage rq-deck-<bài>; khi có đề tùy chỉnh: thay SENTENCES/QUESTIONS/VOCAB,
# bài đọc vẽ bằng DeckPassage, ẩn nút đọc to, tắt gửi điểm + lưu tiến độ.
import os, re, sys, json, shutil
ROOT = os.path.dirname(os.path.abspath(__file__))
D = sys.argv[1]; S = os.path.join(D, 'src') if os.path.isfile(os.path.join(D, 'src', 'App.jsx')) else D
P = os.path.join(S, 'App.jsx'); s = open(P).read()
if os.path.isdir(os.path.join(S, 'deck')): shutil.rmtree(os.path.join(S, 'deck'))
shutil.copytree(os.path.join(ROOT, 'deck'), os.path.join(S, 'deck'))
if 'deck/Deck.jsx' in s: print('deck: đã có (chép lại Deck.jsx)', D); sys.exit(0)

def sub(pat, rep, lit=False, need=True):
    global s
    if lit:
        n = s.count(pat)
        if n != 1:
            assert not need, f'không thấy (hoặc trùng) {pat[:70]!r}'; return False
        s = s.replace(pat, rep, 1); return True
    t, n = re.subn(pat, rep, s, count=1)
    if n != 1:
        assert not need, f'không khớp {pat[:70]!r}'; return False
    s = t; return True

sub(r"(\nimport \{ Juice[^\n]*\n)", r"\1import { loadDeck, makeTemplate, DeckButton, DeckPassage } from './deck/Deck.jsx';  // DECK: đổi đề nhanh cho giáo viên\n")
sub(r"(\nconst LESSON_ID = '[^']+';)", r"\1\nconst DECK = loadDeck(LESSON_ID);   // đề tùy chỉnh của giáo viên trên máy này (null = đề gốc)")
hasS = sub('\nconst SENTENCES = [', '\nconst SENTENCES = DECK ? DECK.sentences : [', lit=True, need=False)
sub('\nconst QUESTIONS = [', '\nconst QUESTIONS = DECK ? DECK.questions : [', lit=True)
sub('\nconst VOCAB = {', '\nconst VOCAB = DECK ? DECK.vocab : {', lit=True)
sub('\nconst VOCAB_RE = /', '\nconst VOCAB_RE = DECK ? DECK.re : /', lit=True)
sub('\nfunction Passage(', "\nfunction Passage(props) {   // DECK: đề tùy chỉnh → bài đọc chung\n  return DECK ? <DeckPassage deck={DECK} marks={props.marks} focus={props.focus} render={t => <Words text={t} onWord={props.onWord} />} /> : <PassageOrig {...props} />;\n}\nfunction PassageOrig(", lit=True)
sub(r"(<ReadBtn [^>]*/>)", r"{!DECK && \1}")
s = re.sub(r">(📜[^<{]*)</h2>", lambda m: ">{DECK ? '📜 ' + DECK.title : " + json.dumps(m.group(1), ensure_ascii=False) + "}</h2>", s, count=1)
sub('{attempt.sid && <SendBox', "{DECK && <p data-deck-nosend className=\"mt-3 text-[15px] text-amber-300\">📝 Đang dùng đề tùy chỉnh của giáo viên — phần gửi điểm tạm tắt.</p>}\n            {attempt.sid && !DECK && <SendBox", lit=True)
sub('saveProgress({ quiz', '!DECK && saveProgress({ quiz', lit=True)
sub(r"(\n(\s*)<JuiceHeader />)", r"\n\2<DeckButton lessonId={LESSON_ID} deck={DECK} template={deckTemplate} />\1")
title = "SENTENCES[0]" if hasS else "document.title.split(' - ')[0]"
sents = "SENTENCES" if hasS else "(typeof PRACTICE_TEXTS !== 'undefined' ? ['', ...PRACTICE_TEXTS] : [''])"
sub('\nfunction Lesson(', f"\n/* Mẫu đề cho nút \"📋 Copy mẫu\": lấy từ chính bài này */\nconst deckTemplate = () => makeTemplate({{ title: {title}, sentences: {sents}, questions: QUESTIONS, vocab: VOCAB }});\nfunction Lesson(", lit=True)
open(P, 'w').write(s); print('deck ok:', D, '· SENTENCES' if hasS else '· hội thoại (PRACTICE_TEXTS)')
