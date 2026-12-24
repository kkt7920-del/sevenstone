# usage g.sh N SPP f0 f1 fps mode
cd /home/claude/gemfx/gem7
go(){ (cd $1; ../gem7 $N $N $SPP $F0 $F1 $FPS $2 $3 .3,.3,.3 | python3 ../post7.py $N $N %03d.png); }
N=$1 SPP=$2 F0=$3 F1=$4 FPS=$5
go 1light .06,.30,1.25 1.0,.86,.5
go 2sky 1.25,.42,.10 .6,.85,1.0
go 3land .06,.62,1.35 1.0,.7,.4
go 4star .85,.85,.14 .6,.6,1.0
go 5nature .95,.22,.62 .8,1.0,.7
go 6animal .10,1.25,1.1 1.0,.5,.4
go 7guard .42,1.15,.16 .9,.6,1.0
