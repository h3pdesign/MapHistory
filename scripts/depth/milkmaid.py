"""The Milkmaid by Vermeer. Lines of the window and the table meet near (385,565)."""
import numpy as np
from relief import Painting,paint_over
import cv2
from PIL import Image
import sys
p=Painting('vermeer-the-milkmaid',[390,566],1.75)
W=.52 # the wall behind her
# Wall, wall with the window, floor
back=np.full_like(p.x,W);side=p.plane((190,300,W),(190,900,W),(0,300,.985));floor=p.plane((300,1108,W),(900,1108,W),(300,1280,W*(1280-566)/(1108-566)))
room=np.maximum(np.maximum(back,side),floor)
stove=p.poly([(886,1090),(925,1074),(1046,1086),(1044,1180),(966,1197),(886,1170)]);basket=p.poly([(158,196),(250,190),(338,238),(338,300),(275,424),(158,372)]);copper=p.poly([(262,428),(285,404),(358,404),(362,455),(345,515),(290,515)]);frame=p.poly([(147,0),(186,0),(186,150),(147,120)])
def on(q,mask,rise,most):return np.where(p.small(mask)>.5,p.nearer(q,p.round(mask,rise,most)),q)
room=on(room,basket,.8,46);room=on(room,copper,.8,34);room=on(room,stove,.6,40);room=on(room,frame,.5,8)
# The outlines of the woman come from the program for cut-outs, those of the parts are drawn by hand.
woman=np.array(Image.open(sys.argv[1]).convert('RGBA'))[...,3].astype(np.float32)/255
woman[:,862:]=0
bowl=p.poly([(303,800),(312,784),(330,777),(476,777),(484,772),(496,776),(499,797),(494,815),(484,842),(440,858),(370,858),(330,846),(314,822)])
skirt=p.poly([(560,880),(640,900),(838,1040),(838,1279),(660,1279),(610,1010)])
woman=np.clip(np.maximum(woman*(1-p.poly([(290,770),(360,770),(372,777),(500,772),(505,860),(290,870)])),skirt),0,1)
woman[p.poly([(0,765),(376,765),(376,776),(392,776),(392,765),(480,765),(520,840),(585,905),(655,1279),(0,1279)],soft=0)>.5]=0
cap=p.poly([(545,372),(560,340),(585,300),(600,262),(625,240),(650,212),(690,197),(735,203),(762,232),(770,290),(782,350),(786,415),(730,410),(690,385),(620,385),(590,388)])
face=p.poly([(607,300),(618,268),(650,254),(690,262),(722,285),(728,320),(715,360),(690,395),(660,415),(638,412),(618,390),(607,350)])
nose=p.poly([(634,330),(648,322),(656,372),(640,380),(630,372)]);collar=p.poly([(580,452),(604,398),(625,388),(655,416),(690,418),(650,452),(612,462)])
torso=p.poly([(512,470),(520,440),(560,405),(620,388),(690,400),(760,400),(800,420),(812,500),(790,600),(668,665),(538,640),(530,560)]);bust=p.poly([(535,470),(600,440),(690,440),(715,500),(700,590),(655,650),(545,625)])
right=p.poly([(503,470),(530,470),(542,520),(540,590),(530,620),(480,625),(450,590),(408,580),(410,558),(440,552),(470,510)]);shoulderR=p.poly([(505,470),(525,430),(565,400),(600,395),(580,440),(535,520),(515,490)])
forearmR=p.poly([(335,632),(345,605),(375,583),(420,578),(455,583),(474,610),(470,640),(430,642),(392,628),(380,640),(345,655)])
left=p.poly([(700,470),(740,430),(790,420),(825,460),(837,530),(825,570),(805,600),(795,690),(780,716),(740,700),(660,660),(668,620),(690,560)]);forearmL=p.poly([(430,745),(450,716),(500,703),(600,695),(662,668),(700,672),(742,700),(735,722),(640,745),(500,752),(455,765),(430,765)])
apron=p.poly([(472,690),(482,632),(540,625),(660,655),(735,725),(800,706),(835,800),(850,950),(838,1050),(792,1140),(700,1060),(610,960),(555,880),(500,800),(490,760)]);fold=p.poly([(620,900),(760,860),(835,800),(850,950),(838,1050),(792,1140),(720,1070)])
jug=p.poly([(330,700),(338,668),(360,650),(400,642),(455,660),(474,690),(470,715),(440,740),(425,775),(350,772),(338,740)]);mouth=p.poly([(333,695),(345,662),(375,650),(405,655),(424,682),(424,705),(405,735),(380,742),(350,735)]);milk=p.poly([(376,735),(392,735),(391,800),(384,800)],soft=.6)
F=.655
def part(mask,q,rise,most,lift=0):return mask,p.nearer(np.full_like(p.x,q),p.round(mask,rise,most)+lift)
parts=[part(skirt,F,.7,95),part(apron,F,.85,150,8),part(fold,F,.5,60,70),part(torso,F,.95,150),part(bust,F,.6,60,75),part(shoulderR,F,.8,60,40),part(cap,F,.95,95,45),part(face,F,.75,80,92),part(nose,F,.8,14,160),part(collar,F,.5,20,110),
  part(right,F,.95,70,60),part(left,F,1.,85,60),part(forearmR,F,1.,40,165),part(forearmL,F,1.,40,150),part(jug,F,.9,80,120),part(milk,F,1,6,172)]
q,known=p.join(parts,1.8)
# The mouth of the jug is a hollow.
m=p.small(mouth);inner=cv2.GaussianBlur((cv2.erode((m>.5).astype(np.uint8),np.ones((7,7)))).astype(np.float32),(0,0),3);q=q*(1-inner*.055)
# Table: the top seen from above, its cloth hanging down in three sides, and what lies on it.
topq=p.plane((60,1008,.93),(262,1022,.94),(578,908,.735))
frontL=p.plane((0,1010,.915),(262,1022,.94),(262,1280,.955));frontR=p.plane((262,1022,.94),(578,908,.735),(262,1280,.955))
top=p.poly([(0,1005),(60,960),(150,840),(330,812),(480,840),(583,908),(495,942),(355,998),(270,1022),(120,1026),(0,1016)]);faceL=p.poly([(-5,1008),(120,1026),(264,1022),(262,1285),(-5,1285)]);faceR=p.poly([(262,1022),(355,998),(495,942),(583,905),(612,1000),(662,1285),(260,1285)])
cloth=p.poly([(355,995),(420,960),(385,925),(440,920),(496,932),(500,1000),(528,1040),(520,1085),(495,1120),(440,1110),(400,1000)])
wicker=p.poly([(66,888),(80,845),(100,812),(130,816),(165,838),(300,812),(340,830),(374,870),(362,930),(330,975),(240,994),(130,985),(85,945)]);loaf=p.poly([(155,868),(175,838),(230,824),(290,834),(318,868),(312,890),(200,900),(165,892)])
stein=p.poly([(182,790),(188,765),(204,745),(206,722),(216,720),(222,732),(270,732),(276,760),(278,782),(298,805),(300,822),(180,832)]);rolls=[p.poly(r) for r in ([(320,850),(350,850),(385,865),(405,890),(400,918),(362,920),(345,890)],[(400,870),(430,850),(446,862),(445,895),(420,912),(402,905)],[(434,890),(450,872),(480,872),(525,880),(528,915),(500,930),(450,925),(434,908)],[(445,855),(470,824),(490,828),(508,850),(505,875),(470,872)],[(505,842),(528,832),(538,845),(536,870),(515,872)],[(528,888),(545,862),(580,880),(578,900),(550,910),(530,902)])]
base=lambda q,mask,rise,most,lift=0:(mask,p.nearer(np.full_like(p.x,q),p.round(mask,rise,most)+lift))
table=[(top,topq),(faceL,frontL),(faceR,frontR),(cloth,p.nearer(np.where(p.y<940,topq,frontR),p.round(cloth,.35,16)+6)),base(.80,wicker,.75,105),base(.80,loaf,.8,60,78),base(.735,stein,.95,70),base(.715,bowl,.9,90)]+[base(.77-.0002*i*20,r,1.,34,14) for i,r in enumerate(rolls)]
for i in range(3):
    f=p.poly([(410+i*32,945),(425+i*32,940),(430+i*32,1080),(412+i*32,1090)]);table.append((f,p.nearer(frontR,p.round(f,.8,12)+10)))
tq,laid=p.join(table,1.8)
allT=np.clip(sum([top,faceL,faceR,cloth,wicker,loaf,stein,bowl,*rolls]),0,1)
tm=p.snap(allT,6);tm=np.maximum(tm,np.maximum(faceL,faceR)*(p.poly([(-9,1005),(560,930),(655,1290),(-9,1290)])))
tm[:1000,:64]*=top[:1000,:64]
hidden=np.maximum(woman,tm)
# The wall and the floor go on behind her and the table, each in its own colours.
low=p.poly([(0,1108),(1142,1108),(1142,1280),(0,1280)],soft=0);dark=p.poly([(560,860),(700,940),(860,1000),(860,1290),(560,1290)],soft=0)
gone=np.maximum(hidden,dark)
wall=np.where(low[...,None]>.5,paint_over(p.img,np.maximum(gone,1-low),.8,grow=3),paint_over(p.img,np.maximum(gone,low),.8,grow=11))
shade=1-.55*np.clip((540-p.x)/320,0,1)*np.clip((p.y-560)/160,0,1)*(p.y<1108) # under the window it is dark
wall=wall*cv2.resize(shade.astype(np.float32),(p.w,p.h))[...,None]
wall=np.where(cv2.dilate(hidden,np.ones((3,3)))[...,None]>.02,wall,p.img).astype(np.uint8)
body=paint_over(p.img,tm,.6,grow=4)
w2=np.maximum(woman,(p.poly([(500,790),(600,820),(640,950),(660,1279),(560,1279),(560,1000)])))
left_=p.poly([(0,0),(188,0),(188,1290),(0,1290)],soft=0);rest=1-left_
p.layer('room',room,fill=wall,light=True,bump=14,parts=[(rest*(1-low)*(1-np.maximum(basket,copper)),60,.50),(low,40)])
p.layer('woman',(q,known),w2,fill=body,light=True,bump=30,parts=[(skirt,24),(apron,24,.10),(np.clip(torso+left+shoulderR+right-apron,0,1),26,.33),(cap,22,.72),(collar,14,.75),(face,20,.36),(forearmL,18,.46),(forearmR,14,.42),(jug*(1-mouth),16,.16)])
p.layer('table',(tq,laid),tm,light=True,bump=34,parts=[(np.clip(faceL+faceR+top-wicker-bowl-stein-cloth,0,1),30,.035),(wicker*(1-loaf),20,.05),(loaf,18,.34),(np.clip(sum(rolls),0,1),14,.48),(stein,14,.05),(bowl,14,.09),(cloth,14,.07)])
p.save('milkmaid')
