cd /home/claude/ch4o; export CLEAN=1
for r in "60 78 s5" "78 102 s6" "102 123 s7"; do set -- $r; python3 seg.py $1 $2 $3.mp4 || { echo 실패 $r; exit 1; }; ls -la $3.mp4; done; echo 끝
