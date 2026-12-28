"""The Last Supper by Leonardo. The room follows from its lines: they meet at (630,313), and the eye is 10.075 m from a picture 8.8 m wide (Pedretti)."""
import cv2
import numpy as np
from relief import Painting,paint_over
p=Painting('leonardo-the-last-supper',[630,313],10.075/8.8)
cx,cy=630,313;B=.335 # the wall at the back; the walls beside, the ceiling and the floor meet it at its edges
wall=np.full_like(p.x,B);left=(cx-p.x)*B/213;right=(p.x-cx)*B/209;above=(cy-p.y)*B/207;T=.90;floor=(p.y-cy)*T/300
room=np.maximum.reduce([wall,left,right,above,np.where(p.y>430,floor,0)])
view=sum(p.poly(r,soft=.8) for r in ([(483,263),(526,263),(526,366),(483,366)],[(584,262),(673,262),(673,380),(584,380)],[(728,262),(773,262),(773,370),(728,370)]))
room=np.where(p.small(view)>.5,.13,room)
people=[ # head, body and how far each leans over the table
 ([(150,312),(162,286),(180,280),(196,290),(197,315),(185,330),(165,328)],[(66,440),(66,390),(78,335),(100,297),(125,298),(132,316),(170,318),(200,340),(190,440)],.80),
 ([(205,320),(210,298),(230,289),(247,298),(251,320),(243,342),(222,345)],[(178,440),(180,350),(205,338),(250,350),(262,390),(255,440)],.78),
 ([(255,315),(262,292),(280,291),(290,305),(292,330),(284,356),(264,352)],[(222,440),(220,400),(250,345),(300,340),(310,390),(300,440)],.80),
 ([(368,330),(395,326),(400,350),(392,372),(370,366)],[(340,450),(345,390),(368,358),(405,365),(420,400),(400,450)],.86),
 ([(393,322),(410,315),(427,322),(432,345),(420,358),(400,352)],[(300,400),(308,350),(362,335),(410,350),(440,360),(460,440),(410,440),(390,390),(330,410)],.79),
 ([(432,325),(442,310),(460,308),(474,318),(478,340),(462,352),(442,350)],[(428,370),(450,350),(490,345),(530,385),(550,405),(545,440),(450,440)],.77),
 ([(616,318),(622,297),(640,291),(656,298),(662,322),(655,352),(638,362),(620,350)],[(545,440),(552,415),(590,355),(618,335),(662,335),(700,375),(735,440)],.82),
 ([(733,312),(738,292),(755,287),(768,296),(765,325),(748,340),(735,330)],[(686,342),(712,316),(722,335),(735,335),(770,350),(770,440),(735,430),(715,365)],.76),
 ([(762,310),(775,293),(795,300),(806,325),(795,350),(775,355),(763,335)],[(735,440),(735,385),(712,370),(725,350),(765,345),(820,360),(845,440)],.80),
 ([(800,300),(805,282),(825,276),(850,288),(850,308),(825,322),(806,318)],[(800,370),(818,325),(855,298),(890,305),(915,340),(935,380),(935,440),(850,440),(835,385)],.77),
 ([(993,308),(1000,290),(1020,284),(1038,295),(1040,322),(1030,336),(1008,330)],[(850,365),(870,362),(930,340),(960,325),(1000,320),(1035,340),(1048,400),(1045,440),(945,440),(930,385),(865,380)],.82),
 ([(1062,325),(1072,298),(1092,291),(1112,297),(1122,325),(1118,350),(1100,360),(1080,335)],[(1035,440),(1040,340),(1065,328),(1100,345),(1125,365),(1110,440)],.79),
 ([(1140,320),(1145,300),(1162,294),(1178,302),(1182,330),(1170,356),(1152,350)],[(1062,392),(1110,385),(1140,360),(1185,335),(1215,345),(1240,375),(1262,470),(1262,590),(1205,575),(1200,460),(1130,440),(1100,410)],.83)]
heads=[p.poly(h) for h,_,_ in people];bodies=[p.poly(b) for _,b,_ in people]
crowd=np.clip(sum(heads+bodies),0,1);crowd=p.snap(crowd,6)
crowd=np.maximum(crowd,.9*np.clip(sum(p.poly(h) for h,_,_ in people),0,1));crowd[455:560,:1195]=0
q=[]
for h,b,(_,_,at) in zip(heads,bodies,people):
    flat=np.full_like(p.x,at);q+=[(b,p.nearer(flat,p.round(b,.8,42))),(h,p.nearer(flat,p.round(h,.9,30)+16))]
crowdq=p.join(q,1.5)
# The table: its top is seen from above, the cloth hangs down in front. Below it the wall was broken through for a door in 1652.
F=.905;topq=p.plane((100,460,F),(1100,460,F),(600,436,.80));front=np.full_like(p.x,F)
top=p.poly([(100,440),(130,436),(1180,436),(1200,462),(70,462)]);cloth=p.poly([(68,458),(1202,458),(1206,545),(1198,568),(1190,543),(798,541),(798,667),(470,667),(470,541),(60,539)])
legs=sum(p.poly(r) for r in ([(160,541),(180,541),(165,614),(142,614)],[(228,541),(240,541),(252,614),(234,614)],[(1012,543),(1030,543),(1022,622),(1002,622)],[(1080,543),(1094,543),(1108,620),(1088,620)]))
table=np.clip(top+cloth+legs,0,1);tq=p.join([(top,topq),(cloth,front),(legs,np.full_like(p.x,.88))],1.)
# Behind the people the room goes on. All its edges there are upright, so each column is carried down.
hole=np.maximum(crowd,table);wide=cv2.dilate(hole,np.ones((9,9)));img=p.img.copy();fill=img.copy()
for x in range(p.w):
    ys=np.where((wide[:,x]>.05)&(np.arange(p.h)<470))[0]
    if not len(ys):continue
    y0=ys.min();run=min(26,y0)
    for y in range(y0,470):
        k=(y-y0)%(2*run);k=k if k<run else 2*run-1-k;fill[y,x]=img[y0-1-k,x]
base=cv2.resize((np.where(p.y>424,floor,0)>=np.maximum.reduce([wall,left,right])).astype(np.float32),(p.w,p.h),interpolation=cv2.INTER_NEAREST)
fill=np.where((base*wide>.5)[...,None],paint_over(img,np.maximum(wide,1-base),.9)*.72,fill).astype(np.uint8)
# Behind Christ and the others at the windows: sky down to blue hills
sky=np.interp(np.arange(p.h),[262,300,318,345,380],[0,1,2,3,4]);tones=np.array([(196,206,214),(186,197,203),(116,136,152),(118,128,112),(112,112,92)],float)
air=np.dstack([np.interp(sky,range(5),tones[:,c])[:,None]*np.ones(p.w) for c in range(3)]);fill=np.where((view*wide>.4)[...,None],air+np.random.default_rng(2).normal(0,6,(p.h,p.w,1)),fill).clip(0,255).astype(np.uint8)
seam=cv2.GaussianBlur(((np.maximum(wide-base,0))>.05).astype(np.uint8)*255,(0,0),1.5)[...,None]/255.
fill=(fill*(1-.65*seam)+cv2.GaussianBlur(fill,(0,0),1.4)*.65*seam).astype(np.uint8)
p.layer('room',room,fill=fill);p.layer('people',crowdq,crowd,fill=paint_over(p.img,table*(1-crowd),.7,grow=2));p.layer('table',tq,table)
p.save('supper')
