# Original silent editorial illustrations. Windows Python + OpenCV MSMF + Pillow.
from PIL import Image, ImageDraw, ImageFont
from math import pi,sin
import sys
from pathlib import Path
import cv2,numpy as np
root=Path(__file__).resolve().parent
def font(n,b=True):return ImageFont.truetype('C:/Windows/Fonts/'+('arialbd' if b else 'arial')+'.ttf',n*2)
small,title,big=font(11),font(23),font(114)
styles=[('#c6abff','#34204b','#fff5ea'),('#f5ad93','#a5203a','#29152e'),('#d8eb93','#23473d','#ffe8b8'),('#efd29a','#1a1820','#f2bb69'),('#a2d6eb','#203761','#f3e9e5')]
for mode,(name,duration) in enumerate([('OUTFIT SPIN',8),('WEEKLY OUTFITS',15),('LUXURY WALK',6)]):
 if '--outfit-only' in sys.argv and mode!=0:continue
 path=root/(name.split()[0].lower()+'.mp4')
 w=cv2.VideoWriter(str(path),cv2.CAP_MSMF,cv2.VideoWriter_fourcc(*'H264'),24,(360,640))
 assert w.isOpened()
 for i in range(24*duration):
  t=i/24; f=t/duration; idx=[int(t/4),int(t/3),3][mode]
  if mode==0 and 86<=i<96:idx=1
  bg,cloth,accent=styles[idx]; ink='#191421'; skin='#b66b4a'; hair='#26191d'
  im=Image.new('RGB',(720,1280),bg);d=ImageDraw.Draw(im)
  def label(x,y,s,ft,c=ink):d.text((2*x,2*y),s,font=ft,anchor='mm',fill=c)
  def rect(a,c):d.rectangle(tuple(round(v*2) for v in a),fill=c)
  for j in range(5):
   p=18+j*8+5*sin(t*2+j*.4)
   d.rounded_rectangle((p*2,134+p,720-p*2,1100-p),radius=310-2*p,outline=ink,width=2)
  label(180,39,'V    /    S T U D I O                       EDIT   0'+str(mode+1),small)
  label(180,176,('0'+str(idx+1)) if mode!=2 else 'V',big,'#fff6e8')
  d.ellipse((140,1010,580,1050),fill=ink)
  step=sin(t*2*pi*1.1) if mode==2 else .15*sin(2*t)
  sy=.79+.21*f if mode==2 else 1
  cx=180+7*sin(2*pi*f)+step*4
  def point(x,y):return (round(2*(cx+x*sy)),round(2*(512+(y-512)*sy-abs(step)*3)))
  def poly(c,*a):d.polygon([point(*q) for q in a],fill=c)
  def oval(c,x,y,u,v):d.ellipse([point(x,y),point(u,v)],fill=c)
  oval(hair,-24,125,25,199)
  oval(hair,6,117,28,140)
  if idx in (0,2,4):poly(cloth,(-28,280),(28,280),(28,311),(-28,311))
  for side in [-1,1]:
   foot=side*(18+step*8);y=509-max(0,side*step)*27
   poly(skin,(side*28,308),(side*3,308),(foot-4,y),(foot+5,y))
   poly(ink,(foot-5,y-10),(foot+5,y-10),(foot+10,y+3),(foot-10,y+3))
   if idx in (0,2,4):poly(cloth,(side*32,290),(side*1,300),(foot-side*14,y-12),(foot+side*22,y-12))
   hand=side*(48+step*9)
   poly(skin,(side*32,208),(side*45,213),(hand+6,333),(hand,347),(hand-5,338))
  poly(skin,(-9,163),(9,163),(10,191),(29,199),(0,241),(-29,199),(-10,191))
  oval(skin,-17,136,17,178)
  poly(hair,(-19,153),(-17,132),(8,128),(21,141),(20,160),(2,140))
  poly('#84293a',(-5,167),(6,167),(0,170))
  oval(accent,16,155,20,164)
  if idx in (1,3):
   hem=478 if idx==3 else 402
   sway=12*sin(t*3)
   poly(cloth,(-21,254),(21,254),(78+sway,hem),(20,hem+8),(-74+sway,hem))
   poly(accent,(12,276),(18+sway,hem),(48+sway,hem))
  for a in [-1,1]:
   poly(cloth,(a*12,190),(a*44,202),(a*52,278),(a*35,280),(a*27,241),(a*35,303),(0,288),(0,232))
   poly(accent,(a*12,190),(a*25,204),(a*17,214),(a*23,218),(0,249))
  poly(ink,(-29,260),(29,260),(29,268),(-29,268))
  oval('#ffdb79',-6,258,6,270)
  label(180,566,name,title)
  label(180,598,'LOOK  0'+str(idx+1 if mode!=2 else 1)+'     /     PROJECT V',small)
  rect((25,620,335,622),'#fff6e8');rect((25,620,25+310*f,622),ink)
  if mode==0 and i==85:previous=im.copy()
  if mode==0 and 86<=i<=105:
   # Reveal the next outfit clockwise without scaling the figure.
   mask=Image.new('L',im.size)
   ImageDraw.Draw(mask).pieslice((-460,-180,1180,1460),-90,-90+360*(i-85)/21,fill=255)
   im=Image.composite(im,previous,mask)
  w.write(cv2.resize(np.array(im)[:,:,::-1],(360,640),interpolation=cv2.INTER_AREA))
 w.release()
 cap=cv2.VideoCapture(str(path));n=0
 while cap.grab():n+=1
 assert n==24*duration and round(cap.get(cv2.CAP_PROP_FPS))==24,(n,duration)
 print(path.name,n,path.stat().st_size,flush=True)
 cap.release()
