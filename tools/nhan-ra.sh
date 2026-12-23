#!/bin/bash
# Chép toàn bộ phần game dùng chung (Đấu Trường, Thể Thao, 5 game, phần thưởng, thú cưng, online, hiệu ứng) từ bài mẫu sang bài khác.
# bash tools/nhan-ra.sh <src bài mẫu> <src bài đích> ; bài đích phải đã gắn sẵn các tab (add-games → add-juice → add-sports → add-rematch → add-deck → add-gate); xong chạy tools/add-sotu.py nếu bài chưa có Sổ từ
set -e; A=$1; B=$2; cp $A/Arena.jsx $A/Practice.jsx $B/; for x in arcade juice pixelfx sports online sotu; do mkdir -p $B/$x; cp -r $A/$x/. $B/$x/; done; echo "xong $B — chạy build.py"
