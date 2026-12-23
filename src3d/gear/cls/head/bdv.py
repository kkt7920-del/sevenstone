import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pview import *; import lm
R=[]; S=520
for k in sys.argv[1:]:
    b=B(k); y1=b.P[:,1].max(); cy=y1-.13; w=.15; f=view(b,0,cy,w,900,0)[1]; f[(f==120).all(2)]=150; l=lm.find(f); X=(l[:,0]-450)/450*w; Y=cy-(l[:,1]-450)/450*w; print(k,'눈',round((X[33]+X[263])/2,4),round((Y[33]+Y[263])/2,4),'폭',round(X[263]-X[33],4),'턱',round(Y[152],4),'정수리',round(y1,3))
    r=[]
    for yaw in (0,-.8,1.57,3.14):
        im=Image.fromarray(view(b,0,cy,w,S,yaw)[1]); d=ImageDraw.Draw(im)
        for i in range(-7,8): v=i*.02; d.line([((v/w+1)*S/2,0),((v/w+1)*S/2,S)],(90,90,60)); y=round(cy/.02)*.02+v; d.line([(0,(1-(y-cy)/w)*S/2),(S,(1-(y-cy)/w)*S/2)],(90,90,60)); d.text((2,(1-(y-cy)/w)*S/2),f'{y:.2f}',(255,255,0))
        r.append(np.asarray(im))
    R.append(np.concatenate(r,1))
Image.fromarray(np.concatenate(R)).save('/tmp/bdv.jpg',quality=88)
