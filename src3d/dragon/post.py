import cv2,numpy as np
for n in('head','body'):
    q=cv2.imread(f'drg_{n}.png',-1).astype(np.float32)/255; a=q[...,3]; s=np.clip((a-.35)/.55,0,1); s=s*s*(3-2*s); c=q[...,:3]; c=np.power(c,1+.28*s[...,None])*(1+.10*s[...,None]); c[...,1]*=.72+.28*s; c[...,2]*=.6+.4*s; o=np.dstack([np.clip(c,0,1),a*(.42+.58*s)]); cv2.imwrite(f'/home/claude/gun/game/srv/art/drg_{n}.webp',(o*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
