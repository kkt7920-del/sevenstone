from PIL import Image,ImageDraw,ImageFont
B='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; R='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'; F=ImageFont.truetype(B,30); f=ImageFont.truetype(R,25)
S=[('2','빈 그릇 하나를 사이에 둔 남매','a'),('3','아무도 멈추지 않는 시장','a'),('4','무릎을 굽힌 회색 망토','b'),('5','건네는 루비','a'),('6','손끝부터 사라지는 소년','a'),('7','처음 훔친 빵','a'),('8','“오빠… 어디 있어?”','a'),('9','버려도 돌아오는 루비','b'),('10','굳은 빵과 신발 한 짝','a'),('11','빼앗고 또 빼앗다','a'),('12','팔려 가는 다른 아이들','b'),('13','“배가 고프다. 왜일까.”','a'),('14','동생에게 주지 못한 빵 하나','a'),('15','“오빠, 찾았다.”','b'),('16','빵을 나누는 남매','a'),('16','빵만 남은 자리','b')]
w,h,g=640,362,14; H=h+52; I=Image.new('RGB',(w*2+g*3,(H+g)*8+g),(24,22,20)); D=ImageDraw.Draw(I)
for i,(n,t,k) in enumerate(S):
    x=g+(i%2)*(w+g); y=g+(i//2)*(H+g); I.paste(Image.open(f'{n}{k}.webp').convert('RGB').resize((w,h),Image.LANCZOS),(x,y)); D.text((x+4,y+h+4),n,font=F,fill=(255,190,120)); D.text((x+52,y+h+7),t,font=f,fill=(240,235,225))
I.save('/home/claude/3장 마무리 영상 그림.jpg',quality=88); print(I.size)
