cd /home/claude/ch3v; rm -f open.done; python3 build_ch3.py video || exit 1
X="-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -passlogfile /tmp/pt_c3 -video_track_timescale 15360"
ffmpeg -loglevel error -y -i open_v.mp4 $X -pass 1 -an -f null - && ffmpeg -loglevel error -y -i open_v.mp4 -i open.wav -map 0:v -map 1:a $X -pass 2 -c:a aac -b:a 192k -movflags +faststart -t 69.8 open.mp4 && rm -f /tmp/pt_c3* && echo ok > open.done
