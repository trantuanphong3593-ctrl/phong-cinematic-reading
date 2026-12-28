"""Lấy Chromium đời cũ từ npm (chrome-aws-lambda): 64, 67, 71, 76, 79, 88. Cần: pip install brotli websocket-client"""
import brotli,glob,os,tarfile,io,subprocess
for v in ('64.0.3264','67.0.3372','1.9.0','1.17.0','2.0.0','5.5.0'):
    d=f'/home/claude/br/v{v}/'; os.makedirs(d,exist_ok=True); subprocess.run(['npm','pack','--silent',f'chrome-aws-lambda@{v}'],cwd=d,stdout=subprocess.DEVNULL); tarfile.open(glob.glob(d+'*.tgz')[0]).extractall(d,filter='data')
    f=glob.glob(d+'package/bin/chromium*.br')[0]; open(d+'chrome','wb').write(brotli.decompress(open(f,'rb').read())); os.chmod(d+'chrome',0o755)
    for t in glob.glob(d+'package/bin/*.tar.br')+glob.glob(d+'package/bin/*/*.tar.br'): tarfile.open(fileobj=io.BytesIO(brotli.decompress(open(t,'rb').read()))).extractall(d,filter='data')
    print(v,'ok')
