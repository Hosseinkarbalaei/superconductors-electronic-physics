"""Original educational silent REBCO and application motion. Geometry simplified; no operating recipe. Source links in docs/PROVENANCE.md."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import math,subprocess,numpy as np,sys
R=Path(__file__).resolve().parents[1];A=R/'assets';W,H,FPS=1280,720,24
C={'ink':'#173954','muted':'#4d687e','paper':'#fcfdff','line':'#bfd0de','blue':'#2669ae','teal':'#167d80','violet':'#6d489e','gold':'#a86a24','warm':'#d88c51','amber':'#f1c276','mint':'#c9e8e3','pale':'#e5ecf9','steel':'#8baec8','dark':'#31536b','white':'#fff','coral':'#a94937'}
fontp=A/'fonts/Vazirmatn.ttf';fonte=A/'fonts/BarlowCondensed-Bold.ttf'
fonts={}
def F(sz,fa=True,w=600):
 k=sz,fa,w
 if k not in fonts:
  f=ImageFont.truetype(str(fontp if fa else fonte),sz)
  if fa:
   try:f.set_variation_by_axes([w])
   except:pass
  fonts[k]=f
 return fonts[k]
def text(d,xy,s,size=26,fill=None,anchor='ra',fa=True,w=600):
 d.text(xy,s,font=F(size,fa,w),fill=fill or C['ink'],anchor=anchor,direction='rtl' if fa else 'ltr',language='fa' if fa else 'en')
def rr(d,b,r=13,fill='#fff',stroke=None,w=2):d.rounded_rectangle(tuple(round(x)for x in b),r,fill=fill,outline=stroke,width=w)
def line(d,a,b,c=None,w=3):d.line([tuple(a),tuple(b)],fill=c or C['ink'],width=w)
def poly(d,p,c,stroke=None,w=2):
 d.polygon(p,fill=c)
 if stroke:d.line(p+[p[0]],fill=stroke,width=w,joint='curve')
def ell(d,b,c,stroke=None,w=2):d.ellipse(tuple(round(x)for x in b),fill=c,outline=stroke,width=w)
def dot(d,x,y,r,c,stroke=None):ell(d,(x-r,y-r,x+r,y+r),c,stroke)
def arrow(d,a,b,c=C['blue'],w=4):
 line(d,a,b,c,w);v=math.atan2(b[1]-a[1],b[0]-a[0]);poly(d,[b,(b[0]-13*math.cos(v-.5),b[1]-13*math.sin(v-.5)),(b[0]-13*math.cos(v+.5),b[1]-13*math.sin(v+.5))],c)
def lerp(a,b,t):return a+(b-a)*t
def ease(t):t=max(0,min(1,t));return t*t*(3-2*t)
# Original softly graded technical background. 
Y,X=np.mgrid[0:H,0:W];r=np.clip(np.hypot((X-1000)/1100,(Y-180)/800),0,1)
bg=np.empty((H,W,3),np.uint8)
for i,(a,b) in enumerate(zip((252,253,250),(230,237,248))):bg[:,:,i]=a+(b-a)*r
BASE=Image.fromarray(bg)
d=ImageDraw.Draw(BASE)
for xx in range(0,W,48):line(d,(xx,128),(xx,625),'#e8ecf5',1)
for yy in range(128,625,48):line(d,(0,yy),(W,yy),'#e8ecf5',1)

def wrap(d,s,sz,width):
 words=s.split();out=[];ln=''
 for word in words:
  t=(ln+' '+word).strip()
  if d.textlength(t,font=F(sz),direction='rtl',language='fa')>width and ln:out.append(ln);ln=word
  else:ln=t
 if ln:out.append(ln)
 return out
def base(stages,i,p,t,durs,series):
 im=BASE.copy();d=ImageDraw.Draw(im);title,en,bul,bottom,accent=stages[i]
 rr(d,(28,20,1252,117),18,'#fff',C['line'])
 rr(d,(45,36,139,100),10,accent);text(d,(92,68),f'{i+1:02}',35,'white','mm',False)
 text(d,(1222,28),title,38,C['ink'],w=780);text(d,(1220,88),en,24,accent,'ra',False)
 rr(d,(28,132,846,625),17,'#f9fcff',C['line']);rr(d,(860,132,1252,625),17,'#fff',C['line'])
 text(d,(1222,153),'منطق مهندسی',24,accent,w=780)
 yy=208
 for b in bul:
  rr(d,(1227,yy-1,1238,yy+64),5,accent)
  for ln in wrap(d,b,23,325):text(d,(1210,yy),ln,23,C['ink']);yy+=34
  yy+=27
 rr(d,(882,500,1234,609),11,'#edf3fb','#c0d0e1')
 y=516
 for ln in wrap(d,bottom,18,320):text(d,(1218,y),ln,18,C['muted']);y+=26
 n=len(durs);width=1214/n
 for j,dur in enumerate(durs):
  xx=32+j*width;rr(d,(xx,646,xx+width-8,655),4,'#d1dce8')
  if j<i:rr(d,(xx,646,xx+width-8,655),4,stages[j][-1])
  elif j==i and p>0:rr(d,(xx,646,xx+max(2,(width-8)*p),655),4,accent)
  text(d,(xx+8,669),str(j+1),18,accent,'la',False)
 text(d,(32,701),f'{t:04.1f} / {sum(durs):.0f}s',17,C['muted'],'ls',False)
 text(d,(1248,700),f'QUANTUM MATTER • {series} • ORIGINAL MOTION',17,C['muted'],'rs',False)
 return im,d
# Original axonometric composition: top/front/right surfaces, never industrial scale.
SIL='#9eb7c9';DEV='#4a9d91';BOX='#ddaf5c';RES='#8d74b9';MET='#d5a84c';PKG='#547d9a';PCB='#448b79';EDGE='#3b6372'
def shade(hex,k):
 c=tuple(int(hex[i:i+2],16) for i in (1,3,5));return '#'+''.join(f'{min(255,int(x*k)):02x}' for x in c)
def ax(x,y,z,ox=437,oy=440,sc=1):
 return (ox+sc*(x-.65*y),oy+sc*(.28*x+.33*y-z))
def iso(d,x,y,z,w,l,h,c,ox=437,oy=440,sc=1,edge=EDGE):
 p=lambda a,b,e:ax(a,b,e,ox,oy,sc)
 a,b,c0,e=p(x,y,z),p(x+w,y,z),p(x+w,y+l,z),p(x,y+l,z)
 A,B,C0,E=p(x,y,z+h),p(x+w,y,z+h),p(x+w,y+l,z+h),p(x,y+l,z+h)
 poly(d,[e,c0,C0,E],shade(c,.83),edge,2);poly(d,[b,c0,C0,B],shade(c,.69),edge,2);poly(d,[A,B,C0,E],c,edge,2)
def outlined(d,x,y,z,w,l,c,ox=437,oy=440,sc=1,width=4):
 p=lambda a,b:ax(a,b,z,ox,oy,sc)
 d.line([p(x,y),p(x+w,y),p(x+w,y+l),p(x,y+l),p(x,y)],fill=c,width=width,joint='curve')
# Educational graphic motion, original vector/axonometric artwork; no industrial recipes or measured geometries.
ROOT='#537599';AU='#d1a04b';CU='#c87b47';SC='#26958e';BUFF='#6e70ad';AG='#b9c8d8';TEAL='#147977';INK='#244562';VIO='#64539e'
REB=[
('از نوار فلزی تا هادی روکش‌دار','01 / SUBSTRATE',['نوار آلیاژی انعطاف‌پذیر تکیه‌گاه مکانیکی است.','سطح صاف به رشد لایه‌های بعدی کمک می‌کند.'],'مسیر نمونهٔ صنعت؛ هندسه و زمان‌بندی برای نمایش ساده شده‌اند.',INK),
('لایهٔ حائل و جهت‌دهی بلوری','02 / TEXTURED BUFFERS',['لایه‌های حائل انتشار و واکنش ناخواسته را محدود می‌کنند.','بافت بلوری مناسب، راه رشد هم‌راستای ابررسانا را فراهم می‌کند.'],'نمونهٔ یک مسیر صنعتی: IBAD و لایه‌های اکسیدی.',VIO),
('رشد لایهٔ نازک ابررسانا','03 / REBCO FILM',['فیلم ترکیب REBCO روی حائل بافت‌دار رشد می‌کند.','اکسیژن، بافت و ریزساختار بر خواص الکتریکی اثر دارند.'],'روش‌های رشد متفاوت‌اند؛ هیچ پارامتر عملیاتی نمایش داده نشده است.',TEAL),
('پوشش محافظ و تثبیت‌کننده','04 / Ag AND Cu',['نقره با لایهٔ ابررسانا تماس الکتریکی برقرار می‌کند.','مس مسیر موازی جریان در اغتشاش و دفع گرما فراهم می‌کند.'],'در گذار یا کوئنچ، تثبیت‌کننده مهم است؛ جایگزین حفاظت نیست.','#a45532'),
('کنترل کیفیت طولی','05 / TRANSPORT QC',['چهار اتصال جریان و ولتاژ برای آزمون انتقال به کار می‌رود.','نقشهٔ جریان بحرانی، یکنواختی طول نوار را نشان می‌دهد.'],'نمودار فرضی و بدون دادهٔ سازنده؛ معیار آزمون باید مشخص باشد.',INK),
('از نوار به سامانهٔ مغناطیسی','06 / WINDING',['هندسهٔ نواری و جهت میدان بر کارکرد اثر می‌گذارد.','مکانیک، عایق، تثبیت‌کننده و سرما بخشی از سامانه‌اند.'],'این نمایش ساختار مفهومی است؛ طرح یا دستور ساخت آهنربا نیست.',TEAL)]
APP=[
('تولید میدان یکنواخت در MRI','01 / MRI',['آهنربای ابررسانا میدان اصلی پایدار ایجاد می‌کند.','گرادیان فضایی و RF اطلاعات مکانی و سیگنال را فراهم می‌کنند.'],'تصویرسازی مفهومی MRI بدون مشخصات یا دستور کار پزشکی.',INK),
('میدان مغناطیسی در همجوشی','02 / FUSION',['کویل‌های توروئیدی و پولوییدی میدان محصورکننده می‌سازند.','ابررسانا در سامانه‌ای با سرما، حفاظت و سازه کار می‌کند.'],'نمای ساختاری آموزشی؛ نه نقشهٔ ساخت یا هندسهٔ واقعی ITER.',TEAL),
('انتقال توان در کابل سرد','03 / POWER',['نوارهای ابررسانا در لایه‌های هم‌محور قرار می‌گیرند.','عایق، حفاظ و مسیر سرمایش لازم‌اند؛ اتلاف AC باقی می‌ماند.'],'شمای کابل؛ ابعاد، جریان و پیکربندی واقعی نیستند.',VIO),
('ترابری مغناطیسی','04 / MAGLEV',['نیروهای مغناطیسی امکان معلق‌سازی و هدایت فراهم می‌کنند.','سامانهٔ پیشران و کنترل مستقل از حذف مقاومت DC است.'],'نمای مفهومی الکترودینامیکی؛ هیچ مشخصهٔ عملیاتی ادعا نمی‌شود.','#a45532'),
('مدیریت گرما در کرایوستات','05 / CRYOGENICS',['بار گرمایی از ناحیهٔ سرد برداشته می‌شود.','انرژی به محیط گرم رد می‌شود و کار ورودی لازم است.'],'موازنهٔ ایده‌آل انرژی: Qh = Qc + W.',INK),
('ابررسانایی در الکترونیک کوانتومی','06 / QUANTUM CIRCUITS',['پیوند جوزفسون یک عنصر غیرخطی بدون اتلاف ایده‌آل است.','مدار، خوانش، فیلتر و لایه‌های حرارتی جداگانه لازم‌اند.'],'نمای مفهومی؛ مقیاس واقعی، طراحی و دادهٔ آزمایشی نیست.',TEAL)]
def pill(d,x,y,s,c=INK,sz=22):
  ww=max(100,d.textlength(s,font=F(sz,False))+24)
  rr(d,(x-ww/2,y-17,x+ww/2,y+17),8,'#fff',c,2);text(d,(x,y),s,sz,c,'mm',False)
def rollers(d,p):
  for x in (113,740):
    y=352
    rr(d,(x-34,y-43,x+34,y+75),14,ROOT,INK,2);ell(d,(x-49,y-72,x+49,y+23),AG,INK,3);ell(d,(x-16,y-39,x+16,y-7),INK);a=p*math.pi*5
    for j in range(8):
      a2=a+j*math.pi/4;line(d,(x+18*math.cos(a2),y-24+18*math.sin(a2)),(x+40*math.cos(a2),y-24+40*math.sin(a2)),ROOT,2)
  poly(d,[(113,340),(744,340),(744,405),(113,405)],'#c3cbd3',INK)
  for j in range(14):
    x=145+(j*47+p*140)%560;line(d,(x,346),(x+25,398),AG,2)
  arrow(d,(316,310),(544,310),TEAL,6)
def tape(d,k,p,explode=False):
  ox,oy,sc=418,439,1.13
  levels=[(0,32,ROOT,'SUBSTRATE'),(32,12,BUFF,'BUFFER'),(44,13,SC,'REBCO'),(57,9,AG,'Ag'),(66,17,CU,'Cu')]
  for i,(z,h,c,name) in enumerate(levels[:k+1]):
   fac=ease(p) if i==k and k>0 else 1;sep=10*(i if explode else 0)
   iso(d,-242,-100,z+sep,484,200,max(1,h*fac),c,ox,oy,sc)
   if k>=1 and i==k: 
    for j in range(13):
      xx=-216+j*34
      for yy in range(-86,81,31):
       a=ax(xx,yy,z+sep+h*fac,ox,oy,sc);b=ax(xx+20,yy,z+sep+h*fac,ox,oy,sc);line(d,a,b,shade(c,.72),2)
  for i,(z,h,c,name) in enumerate(levels[:k+1]):
   if i==k and k>0:z+=h*ease(p)/2
   else:z+=h/2
   a=ax(241,-88,z+(10*i if explode else 0),ox,oy,sc);x=744;y=184+(k-i)*50
   line(d,a,(x-45,y),c,2);pill(d,x,y,name,shade(c,.63),20)
  return ox,oy,sc
def rebco(d,p,t,k):
 if k==0:
  rollers(d,p);pill(d,430,197,'METAL STRIP',INK,27);pill(d,430,500,'MOVING WEB',TEAL)
 elif k in (1,2,3):
  z=k if k<=2 else (3 if p<.5 else 4);q=p if k<3 else (2*p if p<.5 else (p-.5)*2)
  ox,oy,sc=tape(d,z,q,True)
  if k<3:
   for i in range(15):
    x=-204+i*29;yy=-47+math.sin(i*2.3)*45;zp=155-((p*4+i*.131)%1)*72
    a=ax(x,yy,zp,ox,oy,sc);dot(d,*a,4,BUFF if k==1 else SC)
   pill(d,310,176,'TEXTURE CONTROL' if k==1 else 'FILM GROWTH',VIO if k==1 else TEAL,23)
 elif k==4:
  ox,oy,sc=tape(d,4,1,False)
  for i,x in enumerate((-176,-62,62,176)):
   a=ax(x,0,84,ox,oy,sc);b=ax(x,0,112,ox,oy,sc);line(d,a,b,TEAL if i in (1,2) else CU,5);dot(d,*a,7,AU);text(d,(b[0],b[1]-10),('I+' ,'V+','V−','I−')[i],20,INK,'ms',False)
  rr(d,(104,145,658,225),10,'white','#becddd');line(d,(130,213),(630,213),INK,2)
  prev=None
  for j in range(101):
   x=132+j*4.95;y=212-25*(.79+.12*math.sin(j*.19)+.044*math.cos(j*.65))
   if j/100<=p:
    if prev:line(d,prev,(x,y),TEAL,4)
    prev=(x,y)
  text(d,(124,153),'NORMALIZED Ic · SYNTHETIC',18,INK,'la',False)
 else:
  for j in range(13):
   rx=265-j*10;ry=132-j*4;yy=360-j*1.5
   d.arc((425-rx,yy-ry,425+rx,yy+ry),0,360,fill=shade(CU,.85+.012*j),width=9)
  for a in range(5):
   x=425+250*math.cos(a*1.1+p*.25);y=360+124*math.sin(a*1.1+p*.25);dot(d,x,y,6,TEAL)
  pill(d,423,188,'COATED-CONDUCTOR COIL',TEAL,26);pill(d,425,539,'CONCEPTUAL WINDING',INK,23)
def applications(d,p,t,k):
 if k==0:
  for i in range(9,-1,-1):
   x=316+i*23;y=369-i*5
   ell(d,(x-85,y-125,x+85,y+125),'#aec4da' if i%2==0 else '#93b0cd',INK,2);ell(d,(x-58,y-92,x+58,y+92),'#f9fcff',INK,2)
  iso(d,-137,-36,0,274,72,17,'#d4dedf',432,505,1.1);rr(d,(220,422,465,451),10,'#d5e3ed',INK);arrow(d,(213,370),(570,370),TEAL,5)
  for j in range(4):dot(d,240+(j*93+p*100)%320,370,5,AU)
  pill(d,426,181,'MAIN FIELD · B₀',TEAL,26)
 elif k==1:
  for j in range(12):
   a=j*math.tau/12;cx=429+220*math.cos(a);cy=369+100*math.sin(a)
   ell(d,(cx-41,cy-82,cx+41,cy+82),None,TEAL,10)
  d.arc((212,271,646,466),0,360,fill=CU,width=26);d.arc((234,291,624,449),0,360,fill='#f5bf7d',width=9)
  for j in range(12):
   a=j*math.tau/12+p*math.tau;dot(d,429+212*math.cos(a),369+92*math.sin(a),5,AU)
  pill(d,429,176,'TOROIDAL FIELD',TEAL,25)
 elif k==2:
  centers=[(235,382),(354,382),(489,382),(625,382)]
  for i in range(len(centers)-1, -1,-1):
   x,y=centers[i];r=(104,90,74,57)[i];c=(ROOT,BUFF,SC,CU)[i]
   rr(d,(x, y-r,x+100,y+r),4,c,INK,2);ell(d,(x-r*.57,y-r,x+r*.57,y+r),c,INK,2)
   if i<3:ell(d,(x-r*.36,y-r*.72,x+r*.36,y+r*.72),'#f9fcff',INK,2)
  for j,(s,c) in enumerate([('SHIELD',ROOT),('INSULATION',BUFF),('HTS',SC),('CORE',CU)]):pill(d,235+j*139,193,s,shade(c,.6),19)
  arrow(d,(218,526),(654,526),TEAL,5)
  for j in range(6):dot(d,225+(j*76+p*180)%420,526,5,AU)
 elif k==3:
  for y in (442,478):d.line([(102,y),(775,y-105)],fill=ROOT,width=16)
  for i in range(10):rr(d,(118+i*65,435-i*10,140+i*65,467-i*10),4,INK)
  xx=180+340*ease(p);yy=355-(xx-180)*.15
  poly(d,[(xx-100,yy+42),(xx+100,yy+13),(xx+141,yy-22),(xx+116,yy-47),(xx-95,yy-18)],'#d5e5f3',INK,3)
  for j in range(5):rr(d,(xx-82+j*34,yy-10,xx-57+j*34,yy+6),4,ROOT)
  for j in range(3):arrow(d,(xx-64+j*70,yy+84),(xx-64+j*70,yy+48),TEAL,4)
  pill(d,429,176,'LEVITATION / GUIDEWAY',TEAL,24)
 elif k==4:
  for j,(x,c,name) in enumerate([(196,'#a8dce2','COLD'),(430,'#c8d1e5','REFRIGERATOR'),(665,'#f2c6a0','HOT')]):
   rr(d,(x-86,294,x+86,460),20,c,INK,3);pill(d,x,376,name,INK,21)
  arrow(d,(282,375),(344,375),TEAL,6);arrow(d,(516,375),(579,375),CU,6);arrow(d,(430,205),(430,288),INK,5)
  text(d,(310,340),'Qc',24,TEAL,'mm',False);text(d,(549,340),'Qh',24,CU,'mm',False);text(d,(460,242),'W',24,INK,'mm',False)
  for i in range(3):
   x=288+(i*18+p*80)%50;dot(d,x,375,5,AU)
  text(d,(429,524),'Qh = Qc + W',31,INK,'mm',False)
 else:
  iso(d,-234,-145,0,468,290,18,'#a5c0d6',426,474,1.16)
  for j in range(6):
   xx=-200+j*75;iso(d,xx,-110,18,54,220,5,AU,426,474,1.16)
  for i in range(5):
   xx=-180+i*79;yy=0;z=25+12*math.sin(p*math.tau+i)
   iso(d,xx,yy-26,z,30,52,7,SC,426,474,1.16)
  pill(d,430,180,'JOSEPHSON ARRAY · CONCEPT',VIO,24)
  pill(d,430,548,'FILTERED READOUT',TEAL,22)
def render(stages,kind,t):
 t=min(t,42-1e-6);k=int(t/7);p=(t-k*7)/7;im,d=base(stages,k,p,t,[7]*6,kind)
 (rebco if kind=='REBCO' else applications)(d,p,t,k)
 return im
def main():
 for name,stages,kind in [('rebco-coated-conductor',REB,'REBCO'),('superconducting-applications',APP,'APPLICATIONS')]:
  if '--rebco-only' in sys.argv and kind!='REBCO':continue
  if '--app-only' in sys.argv and kind!='APPLICATIONS':continue
  out=A/(name+'.webm');render(stages,kind,3.4).save(A/(name+'-poster.jpg'),quality=93)
  if '--preview' in sys.argv:
   for k in range(6):render(stages,kind,k*7+5).save(R/'python'/(name+'-preview-'+str(k+1)+'.jpg'),quality=88)
   continue
  proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-crf','26','-b:v','0','-deadline','good','-cpu-used','5','-row-mt','1',str(out)],stdin=subprocess.PIPE)
  for j in range(42*FPS):
   proc.stdin.write(render(stages,kind,j/FPS).tobytes())
   if j%168==0:print(name,j,flush=True)
  proc.stdin.close();assert proc.wait()==0;print('complete',name,out.stat().st_size,flush=True)
if __name__=='__main__':main()
