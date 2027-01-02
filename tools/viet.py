"""Giọng đọc chung cho web: tên tiếng Việt được viết lại theo cách đọc gần tiếng Việt (chữ trên màn hình giữ nguyên).
Giọng: nữ af_heart (mặc định), nam am_puck (giáo viên chọn 1/12/2026), Elena bf_emma."""
import re, subprocess, base64, soundfile as sf
from kokoro_onnx import Kokoro
RESPELL = [  # thứ tự quan trọng: cụm dài trước
    (r'\bNgoc Hoa\b', 'Nock Wah'), (r'\bAuld Lang Syne\b', 'Awld Lang Sign'), (r'\bon 25th December\b', 'on the twenty-fifth of December'), (r'\b25th December\b', 'the twenty-fifth of December'), (r'\bBa Vi\b', 'Bah Vee'), (r'\bTan Vien\b', 'Tun Vee-en'), (r'\bSon Tinh\b', 'Sun Tin'), (r'\bThuy Tinh\b', 'Twee Tin'), (r'\bThuong\b', 'Too-ung'), (r'\blam rice\b', 'lahm rice'), (r'\bTuyen Quang\b', 'Twee-en Kwahng'), (r'\bdan tinh\b', 'dun tin'), (r'\bthe Kinh\b', 'the Kin'), (r"\bLai\b", 'Lie'),
 (r'\bDinh Bang\b', 'Ding Bahng'), (r'\bBinh An\b', 'Bin Ahn'), (r'\bLy Thai Tong\b', 'Lee Tie Tohng'), (r'\bLy Thai To\b', 'Lee Tie Toh'), (r'\bLy Dynasty\b', 'Lee Dynasty'), (r'\bThang Long\b', 'Tahng Long'), (r'\bHo Chi Minh\b', 'Hoh Chee Min'), (r'\bDa Lat\b', 'Dah Laht'), (r'\bLangbiang\b', 'Lahng-bee-ahng'), (r'\bCu Lan\b', 'Koo Lun'), (r'\bao dai\b', 'ow zai'), (r'\bBac Ninh\b', 'Bahk Ning'), (r'\b1889\b', 'eighteen eighty-nine'), (r'\b1908\b', 'nineteen oh-eight'), (r'\b1910\b', 'nineteen ten'), (r'\b1914\b', 'nineteen fourteen'), (r'\b1972\b', 'nineteen seventy-two'), (r'\b1977\b', 'nineteen seventy-seven'), (r'\b1994\b', 'nineteen ninety-four'), (r'\b100,000\b', 'one hundred thousand'), (r'\b16th\b', 'sixteenth'), (r'\b12th\b', 'twelfth'), (r'\b1860s\b', 'eighteen sixties'), (r'\b1800s\b', 'eighteen hundreds'), (r'\b1437\b', 'fourteen thirty-seven'), (r'\bTay\b', 'Tie'), (r'\bSoc Trang\b', 'Sock Chahng'), (r'\bTra Vinh\b', 'Chah Vin'), (r'\bCan Tho\b', 'Kun Tuh'), (r'\bNung\b', 'Noong'), (r'\bEde\b', 'Eh-deh'), (r'\bHolyroodhouse\b', 'Holly-rood-house'), (r'\b1900s\b', 'nineteen hundreds'), (r'\b1990s\b', 'nineteen nineties'), (r'\b19th\b', 'nineteenth'), (r'\b20th\b', 'twentieth'), (r'\bTrang An\b', 'Chahng Ahn'), (r'\bNinh Binh\b', 'Ning Bing'), (r'Churún Merú', 'Choo-roon Meh-roo'), (r'\b3,212\b', 'three thousand two hundred and twelve'), (r'\b1,000\b', 'one thousand'), (r'\b1937\b', 'nineteen thirty-seven'), (r'\bQuang Ninh\b', 'Kwahng Ninh'), (r'\bMui Ne\b', 'Moo-ee Neh'), (r'\bGanh Da Dia\b', 'Gahn Dah Dee-ah'), (r'\bHa Long Bay\b', 'Hah Long Bay'), (r'\bHa Long\b', 'Hah Long'), (r'\bTuan Chau\b', 'Twahn Chow'), (r'\bSa Pa\b', 'Sah Pah'), (r'\bHoi An\b', 'Hoy Ahn'), (r'\bChua Cau\b', 'Choo-ah Cow'), (r'\bTan Ky\b', 'Tun Kee'), (r'\bKhang\b', 'Kahng'),
 (r'\bTrinh Cong Son\b', 'Ching Kong Sun'), (r'\bDak Lak\b', 'Duck Luck'), (r'\bSai Gon\b', 'Sigh Gone'), (r'\bNoi vong tay lon\b', 'Noy vong tie lun'), (r'\bHa trang\b', 'Hah chahng'), (r'\bCat bui\b', 'Kut boo-ee'), (r'\bViet Nam\b', 'Vee-et Nahm'), (r'\bHa Noi\b', 'Hah Noy'), (r'\bSon Tay\b', 'Sun Tie'),
 (r'\bSa Dec\b', 'Sah Deck'), (r'\bNhat Tan\b', 'Nyut Tun'),
 (r'\b[Pp]ho bo\b', 'fuh baw'), (r'\b[Pp]ho ga\b', 'fuh gah'), (r'\bPho\b', 'Fuh'), (r'\bpho\b', 'fuh'),
 (r'\b[Cc]anh chua\b', 'kahn choo-ah'), (r'\b[Bb]anh chung\b', 'bahn choong'), (r'\b[Bb]anh gai\b', 'bahn guy'), (r'\b[Bb]anh da\b', 'bahn dah'), (r'\b[Nn]em ran\b', 'nem zahn'), (r'\bmien\b', 'mee-en'), (r'\bche\b', 'cheh'), (r'\bbun \(vermicelli\)', 'boon (vermicelli)'), (r'\bbun,', 'boon,'), (r'\bBun cha\b', 'Boon chah'), (r'\bbun cha\b', 'boon chah'),
 (r'\bLe Loi\b', 'Lay Loy'), (r'\bAnh Sao\b', 'Ahn Sao'), (r'\bPhong\b', 'Fong'), (r'\bDuong\b', 'Zuhng'), (r'\bNam\b', 'Nahm'), (r'\bLan\b', 'Lahn'),
 (r'\bMai\b', 'My'),
]
def respell(t):
    for a, b in RESPELL: t = re.sub(a, b, t)
    return t
def has_viet(t): return any(re.search(a, t) for a, _ in RESPELL)

# Đọc tên Việt bằng KÝ HIỆU ÂM (IPA) thay vì viết lại bằng chữ: giọng tiếng Anh phát âm gần tiếng Việt hơn
# (vd "Hway" bị đọc thành chữ cái "aitch-way"). Mỗi âm tiết Việt mang trọng âm riêng như người Việt nói.
PHON = [(r'\bHa Long\b', 'hˈɑː lˈɔŋ'), (r'\bNhi\b', 'njˈiː'), (r'(?<!Dinh )\bBang\b', 'bˈʌŋ'), (r'\bPhuc\b', 'fˈuːk'), (r'\bFansipan\b', 'fˈænsɪpˌæn'), (r'\bQuoc Hoc\b', 'kwˈɔk hˈɔk'), (r'\bVo Nguyen Giap\b', 'vˈəʊ wˈɪn zˈæp'), (r'(?<!Chi )\bMinh\b', 'mˈɪn'), (r'\bHung\b', 'hˈʊŋ'), (r'\bNgoc Hoa\b', 'ŋˈɔk hwˈɑː'), (r'\b[Bb]un bo Hue\b', 'bˈun bˈɔ hwˈeː'), (r'(?<=called )bun\b', 'bˈun'), (r'\bHue\b', 'hwˈeː'), (r'\bHoa\b', 'hwˈɑː')]
def _eng(chunk, lang):
    lead = re.match(r'^[\s).,;:!?-]*', chunk).group(0); body = chunk[len(lead):]
    p = re.sub(r'[\s-]', '', lead); p = p or (',' if '-' in lead else ''); p = p + ' ' if p else ''
    return (p + _k.tokenizer.phonemize(respell(body), lang)) if body.strip() else p
def phonemes(t, lang):
    pat = re.compile('|'.join('(%s)' % a for a, _ in PHON)); out = []; pos = 0
    for m in pat.finditer(t):
        eng = t[pos:m.start()]
        if eng.strip(): out.append(_eng(eng, lang))
        out.append(next(b for a, b in PHON if re.fullmatch(a, m.group(0)) or re.search(a, t[max(0, m.start() - 7):m.end()]) and re.fullmatch(a.replace('(?<=called )', ''), m.group(0))))
        pos = m.end()
    if t[pos:].strip(): out.append(_eng(t[pos:], lang))
    return ' '.join(x.strip() for x in out)
_k = None
def make(path, text, voice='af_heart', speed=0.9):
    global _k
    if _k is None: _k = Kokoro('/home/claude/kokoro/kokoro-v1.0.onnx', '/home/claude/kokoro/voices-v1.0.bin')
    raw = re.sub(r'\*\*|\[|\]', '', text); lang = 'en-gb' if voice[0] == 'b' else 'en-us'
    if any(re.search(a, raw) for a, _ in PHON):
        t = phonemes(raw, lang); a, sr = _k.create(t, voice=voice, speed=speed, lang=lang, is_phonemes=True)
    else:
        t = respell(raw); a, sr = _k.create(t, voice=voice, speed=speed, lang=lang)
    import os; os.makedirs(os.path.dirname(path), exist_ok=True); sf.write('/tmp/viet.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/viet.wav', '-ac', '1', '-b:a', '48k', path], check=True)
    return t
def data_url(path): return 'data:audio/mpeg;base64,' + base64.b64encode(open(path, 'rb').read()).decode()
def patch_voices_js(js_path, voice_updates=None, read_updates=None):
    """Thay data URL trong src/voices.js: voice_updates {'v2': mp3}, read_updates {index: mp3}."""
    s = open(js_path).read()
    for key, mp3 in (voice_updates or {}).items():
        s, n = re.subn(r"(\n  %s: ')data:audio/mpeg;base64,[A-Za-z0-9+/=]+'" % key, lambda m: m.group(1) + data_url(mp3) + "'", s)
        assert n == 1, (js_path, key, n)
    if read_updates:
        head, arr = s.split('export const READ = [', 1)
        items = re.findall(r"'(data:audio/mpeg;base64,[A-Za-z0-9+/=]+)'", arr)
        for i, mp3 in read_updates.items(): items[i] = data_url(mp3)
        s = head + 'export const READ = [\n' + ''.join("  '%s',\n" % x for x in items) + '];\n'
    open(js_path, 'w').write(s)
