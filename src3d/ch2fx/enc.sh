cd /home/claude/ch2v; rm -f open.done; until grep -q done vid.log; do sleep 2; done
X="-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -passlogfile /tmp/pt_c2"
ffmpeg -loglevel error -y -i open_v.mp4 $X -pass 1 -an -f null - && ffmpeg -loglevel error -y -i open_v.mp4 -i open.wav -map 0:v -map 1:a $X -pass 2 -c:a aac -b:a 192k -movflags +faststart -t 70.6 open_new.mp4 && mv open_new.mp4 open.mp4 && echo ok > open.done
