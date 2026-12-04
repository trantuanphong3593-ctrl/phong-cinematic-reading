#!/usr/bin/env python3
"""Giọng đọc to và rõ hơn (12/2026).

Dùng: python3 tools/voice-boost.py <file hoặc thư mục> ...
  - file .html / .js / .jsx: xử lý mọi mp3 nhúng dạng data:audio/mpeg;base64,...
  - file .mp3 (bài 1–3 trong lessons/): xử lý tại chỗ.
  - thư mục: tìm các file trên trong đó (đệ quy).

Mỗi đoạn giọng: lọc ù trầm (<75 Hz), tăng nhẹ dải 2,5–4 kHz cho rõ phụ âm, nén nhẹ cho đều tiếng,
đưa độ to về -15 LUFS (trước đây khoảng -22 LUFS, tức to hơn ~2,3 lần), chặn đỉnh -1,5 dB để không rè,
mã hoá lại mp3 64 kbps (trước 48 kbps) để không mất thêm chất lượng.
Đoạn đã xử lý có thẻ comment=rqv2 → chạy lại không xử lý lần hai.
"""
import base64, hashlib, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

TARGET = -15.0
TAG = b'rqv2'
PRE = 'highpass=f=75,equalizer=f=3200:t=o:w=1.4:g=2.5,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=120:makeup=1'


def run(args, inp=None):
    return subprocess.run(args, input=inp, capture_output=True)


def boost(mp3):
    if TAG in mp3[:400]:
        return mp3
    with tempfile.TemporaryDirectory() as d:
        src, mid = os.path.join(d, 'a.mp3'), os.path.join(d, 'b.wav')
        open(src, 'wb').write(mp3)
        # 1) lọc + nén, giữ dạng wav
        r = run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', PRE, '-ar', '24000', '-ac', '1', mid])
        if r.returncode:
            return mp3
        # 2) đo độ to
        r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', mid, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'])
        m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr.decode())
        lufs = float(m[-1]) if m else -22.0
        if lufs < -60:  # đoạn quá ngắn / im lặng: tăng cố định
            lufs = -22.0
        gain = max(-6.0, min(14.0, TARGET - lufs))
        # 3) tăng độ to + chặn đỉnh, mã hoá mp3 64k
        out = os.path.join(d, 'c.mp3')
        r = run(['ffmpeg', '-v', 'error', '-y', '-i', mid, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=40',
                 '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', '-id3v2_version', '3', '-metadata', 'comment=rqv2', out])
        if r.returncode:
            return mp3
        b = open(out, 'rb').read()
        return b if TAG in b[:400] else mp3  # phòng khi thẻ không nằm ở đầu


CACHE = {}


def boost_cached(mp3):
    k = hashlib.sha1(mp3).hexdigest()
    if k not in CACHE:
        CACHE[k] = boost(mp3)
    return CACHE[k]


DATA = re.compile(r'data:audio/mpeg;base64,([A-Za-z0-9+/=]+)')


def files(paths):
    for p in paths:
        if os.path.isdir(p):
            for root, dirs, fs in os.walk(p):
                dirs[:] = [x for x in dirs if x not in ('node_modules', '.git', 'build')]
                for f in fs:
                    if f.endswith(('.html', '.js', '.jsx', '.mp3')):
                        yield os.path.join(root, f)
        else:
            yield p


def main(paths):
    fl = list(files(paths))
    # gom mọi đoạn mp3 rồi xử lý song song
    todo = {}
    for f in fl:
        if f.endswith('.mp3'):
            b = open(f, 'rb').read(); todo[hashlib.sha1(b).hexdigest()] = b
        else:
            for m in DATA.finditer(open(f, encoding='utf-8').read()):
                b = base64.b64decode(m.group(1)); todo[hashlib.sha1(b).hexdigest()] = b
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        for k, out in zip(todo, ex.map(boost, todo.values())):
            CACHE[k] = out
    changed = 0
    for f in fl:
        if f.endswith('.mp3'):
            b = open(f, 'rb').read(); nb = boost_cached(b)
            if nb != b:
                open(f, 'wb').write(nb); changed += 1
        else:
            s = open(f, encoding='utf-8').read()
            ns = DATA.sub(lambda m: 'data:audio/mpeg;base64,' + base64.b64encode(boost_cached(base64.b64decode(m.group(1)))).decode(), s)
            if ns != s:
                open(f, 'w', encoding='utf-8').write(ns); changed += 1
    print('voice-boost:', len(todo), 'đoạn giọng,', changed, 'file đổi')


if __name__ == '__main__':
    main(sys.argv[1:])
