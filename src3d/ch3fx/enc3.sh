cd /home/claude/ch3v; rm -f d.done
X="-c:v libx264 -preset slow -b:v 2120k -maxrate 7M -bufsize 14M -x264-params aq-mode=3 -profile:v high -level 4.0 -pix_fmt yuv420p -g 90 -passlogfile /tmp/pt_d3 -video_track_timescale 15360"
ffmpeg -v error -y -i open_v.mp4 $X -pass 1 -an -f null - && ffmpeg -v error -y -i open_v.mp4 -i open.wav -map 0:v -map 1:a $X -pass 2 -c:a aac -b:a 192k -movflags +faststart -t 69.8 d.mp4; rm -f /tmp/pt_d3*
for f in d.mp4 open.mp4; do for g in 0.01 1.2 2; do echo $f $g $(ffmpeg -i $f -i open_v.mp4 -lavfi "[0:v]gblur=$g[a];[1:v]gblur=$g[b];[a][b]ssim" -f null - 2>&1 | grep -o "Y:[0-9.]*\|All:[0-9.]*"); done; done > d.ssim; echo ok > d.done
