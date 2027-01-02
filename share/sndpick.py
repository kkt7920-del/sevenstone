import re,json,os; from sndmk import *; from sndtag import tag; from scipy.signal import resample_poly
W={'천둥':('Thunder|Thunderstorm|Explosion','Gun|Machine|Fusillade|Music|Firecracker','1_12 1_13 1_14 1_15 e_uthunder h_thunder s_thunder'),'불':('Fire$|Crackle|Explosion|Whoosh|Boom|Eruption','Gun|Vehicle|Car|Music|Bicycle|Rain|Water','1_0 1_1 1_2 1_3 1_17 e_f e_ufire h_fire s_fire e_toxic'),'물':('Water|Slosh|Waves|Ocean|Liquid','Music|Vehicle|Gun|Speech','1_4 1_7 1_18 e_uwater h_water s_water 1_22 e_p'),'얼음':('Breaking|Glass|Shatter|Chink|Smash|Crack','Music|Coin|Speech|Gun','1_5 1_6 e_i e_shatter'),'바람':('Wind|Whoosh|Rustling','Vehicle|Boat|Music|Skate|Gun|Speech','1_8 1_9 1_10 1_11 e_uwind h_wind s_wind 0_6'),'쇠':('Clang|Sword|Whoosh|Scrape|Sawing|Smash|Metal|Whack|Explosion|Chink','Music|Coin|Bicycle|Drum|Percussion|Speech','0_0 0_1 0_2 0_3 0_16 0_26 0_27 0_28 0_29 e_clang e_shard e_claw 0_25'),'모래':('Explosion|Whoosh|Smash|Rumble|Rustl|Crunch|Gravel|Boom','Music|Water|Speech|Drum','0_4 0_5 0_7 0_17 e_sand e_shbreak e_shup e_thud'),'어둠':('Whoosh|Explosion|Roar|Boom|Growl','Music|Drum|Speech','0_12 0_13 0_15 0_24 e_dark e_orb e_merge 0_19'),'약':('Water|Gurgl|Glass|Chink|Explosion|Whoosh|Plop|Hiss','Music|Speech|Boing','0_8 0_9 0_10 0_11 0_18 0_20 0_21 0_22')}
import sys
SD=json.load(open('snd_seed.json')) if os.path.exists('snd_seed.json') else {}
for n,(a,b,ks) in W.items():
    for k in ks.split():
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        B=(-9,)
        for sd in range(10):
            x=build(k,sd); t=tag(resample_poly(x,160,441),12); v=sum(p for q,p in t if re.search(a,q))-1.0*sum(p for q,p in t if re.search(b,q))
            if v>B[0]: B=(v,sd,t[:3])
        SD[k]=B[1]; print(n,k,round(B[0],2),B[1],' · '.join(f'{q} {p}' for q,p in B[2]),flush=True)
json.dump(SD,open('snd_seed.json','w'))
