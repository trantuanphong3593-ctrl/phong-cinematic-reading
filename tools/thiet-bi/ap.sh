# ap.sh: đưa css-cu.js, tieng.js, khung-choi.* vào js/tv-compat.js và mọi trang game
cd "$(dirname "$0")/../.."; python3 - <<'P'
p='js/tv-compat.js'; s=open(p,encoding='utf8').read(); i=s.index('/* CSS cho trình duyệt cũ'); j=s.index('/* Âm lượng giọng đọc: nút'); open(p,'w',encoding='utf8').write(s[:i]+open('tools/thiet-bi/css-cu.js',encoding='utf8').read().strip()+'\n'+open('tools/thiet-bi/tieng.js',encoding='utf8').read().strip()+'\n'+s[j:])
P
python3 tools/tv-compat.py --khoi game/*.html | tail -1
