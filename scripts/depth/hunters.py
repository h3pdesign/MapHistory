"""The Hunters in the Snow by Bruegel. The horizon is that of the sea on the left of the valley."""
import cv2
import numpy as np
from relief import Painting,paint_over,dark
p=Painting('bruegel-the-hunters-in-the-snow',[640,292],1.4)
at=lambda x,y,q:float(q[int(y)//2,int(x)//2])
hill=p.plane((270,868,.97),(130,600,.64),(680,712,.63))
# The land beyond: sky, sea and valley, mountains, the slope with the village, houses by the pond
land=np.where(p.y<300,.12,.12+(p.y-300)*.00088).astype(np.float32)
def stand(poly,q,rise=.6,most=30):
    global land
    m=p.poly(poly);land=np.where(p.small(m)>.5,np.maximum(land,p.nearer(np.full_like(p.x,q),p.round(m,rise,most))),land)
stand([(700,280),(850,245),(1000,205),(1040,125),(1100,160),(1175,143),(1280,155),(1280,345),(1000,330),(850,310)],.15,.5,60);stand([(1075,290),(1105,210),(1150,215),(1230,205),(1280,210),(1280,345),(1180,340)],.185,.6,60)
slope=p.poly([(110,235),(200,232),(330,285),(420,300),(480,340),(560,395),(610,440),(660,470),(700,540),(790,570),(740,610),(690,640),(700,700),(600,720),(300,700),(110,520)]);land=np.where(p.small(slope)>.5,np.maximum(land,p.plane((150,300,.33),(600,560,.40),(300,560,.44))),land)
for poly,q in (([(150,350),(300,345),(345,400),(420,440),(418,476),(150,490)],.42),([(462,400),(500,402),(550,500),(500,500),(462,490)],.40),([(1060,690),(1090,620),(1160,590),(1240,630),(1280,610),(1280,820),(1180,800),(1115,760),(1110,700)],.60),([(675,710),(712,635),(800,622),(812,690),(720,740)],.47),([(785,770),(850,688),(930,745),(930,800)],.55),([(895,460),(950,375),(1040,430),(1030,486),(900,485)],.285)):stand(poly,q)
land=cv2.GaussianBlur(land,(0,0),2.2)
# Trees: trunks by outline, twigs before the sky by their darkness
trunks=[([(258,0),(302,0),(297,100),(297,200),(300,400),(301,600),(300,700),(298,858),(270,869),(245,860),(243,800),(252,700),(256,500),(262,300),(262,200)],.97),
 ([(424,240),(460,210),(458,300),(460,400),(461,500),(460,625),(445,622),(430,640),(425,600),(428,500),(428,400)],.71),([(580,215),(600,215),(601,400),(602,600),(599,722),(575,718),(577,600),(581,400)],None),([(655,350),(666,350),(672,500),(673,712),(659,706),(661,500)],None),([(4,245),(20,255),(24,400),(25,655),(5,657),(2,400)],.70)]
sky=p.poly([(118,0),(1000,0),(960,190),(840,238),(700,268),(640,285),(470,300),(400,285),(330,262),(250,232),(118,232),(116,250),(20,85),(8,40),(0,0)],soft=0)
twigs=dark(p.img,52,78)*sky;light=cv2.cvtColor(p.img,cv2.COLOR_RGB2GRAY);snowy=(light>165)&(cv2.dilate((twigs>.6).astype(np.uint8),np.ones((9,9)))>0)&(sky>.5)&(p.poly([(700,120),(1280,120),(1280,300),(700,300)],soft=0)<.5)
twigs=np.maximum(twigs,snowy*.95)
trunk=[p.poly(t,soft=.8)*np.maximum(dark(p.img,95,130),cv2.erode(p.poly(t,soft=0),np.ones((9,9)))) for t,_ in trunks];trees=np.maximum(twigs,np.clip(sum(trunk),0,1))
tq=[]
for (t,q),m in zip(trunks,trunk):
    foot=max(t,key=lambda v:v[1]);q=q or at(foot[0],foot[1]-4,hill);tq.append((m,p.nearer(np.full_like(p.x,q),p.round(m,1.))))
wave=lambda a,b,c:.018*np.sin(p.x/a+c)*np.sin(p.y/b+c)
crown=np.where(p.x<335,.95,np.where(p.x<560,.71,.655))+wave(37,29,1);crown=np.where(p.x>860,.5,crown)
trunkq,_=p.join(tq,.8);covered=p.small(np.clip(sum(trunk),0,1))>.5
treeq=np.where(covered,trunkq,cv2.GaussianBlur(crown.astype(np.float32),(0,0),6))
# Hunters and dogs: dark on snow, within broad outlines
key=dark(p.img,150,188)
one=p.poly([(286,474),(300,474),(345,508),(340,482),(348,480),(362,498),(380,506),(388,535),(425,580),(425,612),(385,597),(372,600),(390,635),(385,690),(376,706),(360,698),(358,668),(330,668),(318,684),(308,664),(320,652),(310,640),(312,600),(304,560),(312,535),(330,520),(326,505)])*key
two=p.poly([(440,618),(464,618),(478,635),(476,658),(466,664),(480,700),(494,702),(494,722),(530,770),(524,778),(486,730),(460,740),(462,785),(450,808),(454,820),(426,824),(424,775),(398,768),(380,776),(366,822),(346,830),(346,808),(372,755),(366,735),(388,698),(386,668),(402,645),(425,636)])*key
three=np.maximum(p.poly([(520,586),(532,579),(543,586),(545,605),(541,640),(526,656),(500,656),(494,640),(496,612),(508,600)]),p.poly([(496,650),(530,650),(530,675),(520,704),(506,704),(508,680),(498,684),(484,700),(477,694),(492,668)])*key)
men=np.clip(np.maximum(np.maximum(one,two),three),0,1)
def standing(m,foot,rise=.9,most=26):q=at(*foot,hill);return m,p.nearer(np.full_like(p.x,q),p.round(m,rise,most))
menq=p.join([standing(one,(345,700)),standing(two,(400,822)),standing(three,(508,702))],1.)
packs=[([(14,780),(70,790),(128,815),(126,905),(10,905)],(70,892)),([(120,800),(165,795),(236,805),(236,890),(118,890)],(180,876)),([(88,716),(252,716),(252,805),(165,800),(120,808),(88,790)],(160,790)),([(66,735),(140,735),(138,776),(66,776)],(110,768)),([(42,648),(198,648),(198,740),(42,740)],(100,732)),([(116,662),(258,662),(258,722),(200,726),(118,745)],(180,722)),([(296,664),(370,664),(368,712),(330,738),(296,730)],(315,730)),([(200,618),(326,618),(320,664),(258,664),(258,682),(200,682)],(215,680)),([(322,704),(376,704),(378,752),(322,752)],(340,748)),([(296,738),(328,738),(328,784),(296,784)],(310,782))]
beasts=[p.poly(d,soft=.6)*dark(p.img,125,170)*(1-trunk[0])*(1-men) for d,_ in packs];dogs=np.clip(sum(beasts),0,1);dogq=p.join([standing(m,f,.8,14) for m,(_,f) in zip(beasts,packs)],1.)
# The hill they walk on, with the inn and the fire
near=p.poly([(0,55),(20,95),(118,256),(122,300),(158,305),(156,350),(142,378),(165,408),(160,440),(178,487),(215,500),(262,570),(310,575),(365,592),(425,612),(462,620),(530,650),(580,672),(680,712),(720,745),(800,775),(870,812),(888,848),(1000,884),(1130,912),(0,912)])
inn=p.poly([(0,55),(20,95),(118,256),(122,300),(158,305),(156,350),(142,378),(165,408),(160,440),(178,487),(175,500),(0,560)]);fire=p.poly([(22,520),(60,512),(110,520),(165,495),(195,505),(215,540),(218,585),(130,608),(50,608)])
hillq=np.where(p.small(inn)>.5,p.plane((0,480,.64),(160,480,.53),(0,60,.64)),hill);hillq=np.where(p.small(fire)>.5,.645,hillq);hillq=cv2.GaussianBlur(hillq.astype(np.float32),(0,0),1.6)
gone=np.clip(np.maximum(np.maximum(trees,men),dogs),0,1)
clean=paint_over(p.img,gone,.8,grow=3);snow=paint_over(p.img,np.maximum(np.maximum(gone,cv2.dilate(np.maximum(men,dogs),np.ones((15,15)))),1-near),.9,grow=3)
clean=np.where((near>.5)[...,None],snow,clean)
p.layer('land',land,fill=paint_over(p.img,np.maximum(gone,near),.8,grow=3));p.layer('hill',hillq,near,fill=clean);p.layer('trees',treeq,trees);p.layer('dogs',dogq,dogs);p.layer('hunters',menq,men)
p.save('hunters')
