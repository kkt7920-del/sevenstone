cd /home/claude/ch1; rm -f open2.done truth2.done
for p in open:open_b truth:truth_new_c; do m=${p%%:*}; o=${p##*:}
 python3 build_ch1.py $m video || exit 1
 T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 ${m}_v.mp4); X="-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -passlogfile /tmp/pt_$m"
 ffmpeg -loglevel error -y -i ${m}_v.mp4 $X -pass 1 -an -f null - && ffmpeg -loglevel error -y -i ${m}_v.mp4 -i $o.mp4 -map 0:v -map 1:a $X -pass 2 -c:a copy -movflags +faststart -t $T ${m}_big.mp4 && rm -f ${m}_v.mp4 && echo ok > ${m}2.done
done
