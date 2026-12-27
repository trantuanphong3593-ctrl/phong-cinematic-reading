import os, sherpa_onnx as so, numpy as np, soundfile as sf, re, glob, unicodedata, difflib
S='/home/claude/huongdan/tts/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'; Z='/home/claude/huongdan/tts/sherpa-onnx-zipformer-vi-int8-2025-04-20/'; P='/home/claude/huongdan/tts/m/'
def sup():
    m=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(S+'duration_predictor.int8.onnx',S+'text_encoder.int8.onnx',S+'vector_estimator.int8.onnx',S+'vocoder.int8.onnx',S+'tts.json',S+'unicode_indexer.bin',S+os.environ.get('VB','voice.bin')),num_threads=2)
    return so.OfflineTts(so.OfflineTtsConfig(model=m))
def pip():
    m=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=P+'vi_VN-vais1000-medium.onnx',tokens=P+'tokens.txt',data_dir=P+'espeak-ng-data',lexicon=''),num_threads=2)
    return so.OfflineTts(so.OfflineTtsConfig(model=m))
_t=None
def say(t,sid=0,speed=1.0,steps=12):
    global _t
    if _t is None: _t=sup()
    g=so.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra={'lang':'vi'}
    a=_t.generate(t,g); return np.array(a.samples,dtype='float32'),a.sample_rate
R=None
def asr(x,sr):
    global R
    if R is None: R=so.OfflineRecognizer.from_transducer(encoder=Z+'encoder-epoch-12-avg-8.int8.onnx',decoder=Z+'decoder-epoch-12-avg-8.onnx',joiner=Z+'joiner-epoch-12-avg-8.int8.onnx',tokens=Z+'tokens.txt',num_threads=2)
    s=R.create_stream(); s.accept_waveform(sr,x); R.decode_stream(s); return s.result.text.lower()
n=lambda t:re.sub(r'[^\w\s]','',unicodedata.normalize('NFC',t).lower()).split()
score=lambda a,b:difflib.SequenceMatcher(None,n(a),n(b)).ratio()
