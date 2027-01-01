cd /home/claude/work; mkdir -p hv
for f in lastguardian_intro ch1_open ch2_open ch3_open ch4_open ch5_open ch6_open ch1_truth ch2_truth ch3_truth ch4_truth ch5_truth; do
 [ -f hv/${f}_h.mp4 ] || { nice -n 10 ffmpeg -y -v error -i vid/$f.mp4 -c:v libx265 -preset fast -crf 23 -tag:v hvc1 -pix_fmt yuv420p -x265-params log-level=error -c:a copy -movflags +faststart hv/_t.mp4 && mv hv/_t.mp4 hv/${f}_h.mp4; }
done; echo done
