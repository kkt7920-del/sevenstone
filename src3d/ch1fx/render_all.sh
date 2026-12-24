cd /home/claude/ch1; rm -f open.done truth.done
for m in truth open; do
 python3 build_ch1.py $m video || exit 1
 T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 ${m}_v.mp4); X="-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -passlogfile /tmp/pt_$m"
 ffmpeg -loglevel error -y -i ${m}_v.mp4 $X -pass 1 -an -f null - && ffmpeg -loglevel error -y -i ${m}_v.mp4 -i $m.wav -map 0:v -map 1:a $X -pass 2 -c:a aac -b:a 192k -movflags +faststart -t $T ${m}_new.mp4 && mv ${m}_new.mp4 $m.mp4 && echo ok > $m.done
done
