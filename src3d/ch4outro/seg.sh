cd /home/claude/ch4o; export CLEAN=1
for r in "153 162 s3" "171 180 s4"; do set -- $r; python3 seg.py $1 $2 $3.mp4 || { echo 실패 $r; exit 1; }; rm -f tmp/*.mp4; ls -la $3.mp4; done; echo 끝
