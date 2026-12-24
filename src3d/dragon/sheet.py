from view import *
S=232; SC=112; cols=6; R=4; o=np.zeros((R*S,cols*S,4),np.float32)
def px(b):
    t,al=tone(b); al=np.nan_to_num(al); t=np.nan_to_num(t); a=np.maximum(al,t.max(-1)*.55); a=np.clip(a,0,1); rgb=np.where(a[...,None]>.004,t/np.maximum(a,.004)[...,None],0); return np.dstack([np.clip(rgb,0,1),a])
for i in range(24):
    r,c=divmod(i,cols); o[r*S:(r+1)*S,c*S:(c+1)*S]=px(run(0,S,S,3,i*15,30,SC,0,0)); print(i,flush=True)
q=(o[...,[2,1,0,3]]*255+.5).astype(np.uint8); cv2.imwrite('drg_head.webp',q,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite('drg_head.png',q)
b=px(run(1,int(4.8*SC),96,3,90,30,SC,2.4,.08))[:, ::-1]; q=(b[...,[2,1,0,3]]*255+.5).astype(np.uint8); cv2.imwrite('drg_body.webp',q,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite('drg_body.png',q); print('ok')
