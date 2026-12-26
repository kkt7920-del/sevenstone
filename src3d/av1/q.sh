cd /home/claude/av1; E=/home/claude/evenstone/intro; while [ ! -f ../ch3v/av1.done ]; do sleep 2; done
A="-an -c:v libsvtav1 -preset 5 -crf 36 -g 90 -svtav1-params tune=0:enable-overlays=1:scd=1 -pix_fmt yuv420p -video_track_timescale 15360"
mux(){ ffmpeg -v error -y -i $1.v.mp4 -i $2 -map 0:v -map 1:a -c copy -movflags +faststart $1.mp4 && rm $1.v.mp4; g=0.01; [ -n "$3" ] && g=1.6
 echo "$1 $(stat -c%s $1.mp4) old $(stat -c%s $2) frames $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $1.mp4) $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $2) $(ffmpeg -i $1.mp4 -i $2 -lavfi "[0:v]setpts=PTS-STARTPTS,gblur=$g[a];[1:v]setpts=PTS-STARTPTS,gblur=$g[b];[a][b]ssim=stats_file=$1.ssim" -f null - 2>&1 | grep -o 'All:[0-9.]*') $(date +%T)" >> q.log; }
for x in ch1:ch1_open jade:ch1_truth; do k=${x%%:*}; f=$E/${x##*:}.mp4; ffmpeg -v error -y -i $f $A $k.v.mp4 2>>q.err; mux $k $f; done
echo "$A" | python3 r_ch2.py >> q.err 2>&1; rm -f ../ch2v/tmp/*.mp4; mux ch2 $E/ch2_open.mp4 g
echo "$A" | python3 r_amber.py >> q.err 2>&1; rm -f ../ch2b/tmp/*.mp4; mux amber $E/ch2_truth.mp4 g
f=$E/lastguardian_intro.mp4; ffmpeg -v error -y -i $f $A intro.v.mp4 2>>q.err; mux intro $f; echo ok > q.done
