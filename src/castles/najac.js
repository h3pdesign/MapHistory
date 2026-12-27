import {ShapeUtils,Vector2} from 'three'
import {PAVED,SIDE,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {blend,clearOf,round,shade} from './valois.js'
import {area,ASHLAR,CLOTH,DARK,EARTH,IRON,outline,PAVING,PLAIN,RUBBLE,SLATE,WOOD,within} from './kit.js'
import {chance,nearest,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the court, 362 m above the sea.
const STONE='#cfc4ae',PINK='#cbb39f',GREY='#bfb7a8',ROUGH='#c6b395',OUTER='#b9ae9a',TRIM='#d8cbb6',ROCK='#9c9084',LAUZE='#8f8d8a',GRASS='#8d9a66',RED='#b8252b'
const BARE=[[[-60,36],[-53,19],[-44,20],[-41,10],[-35,-11],[-31,-20],[-18,-20],[22,-20],[59,-17],[73,3],[66,9],[18,34],[-28,49],[-39,50],[-56,43]],[[-211,98],[-155,98],[-155,122],[-211,122]]]
const KEEP=[18.9,9.3],R=5.6
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r,bear=(x,z)=>(Math.atan2(x-KEEP[0],KEEP[1]-z)*57.2958+360)%360

const bare=(x,z)=>clearOf(BARE)(x,z)||Math.hypot(x,z)>150&&chance(x,z,4)>.35

function more(k,ground,p,data){if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!bare(x,z));k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:LAUZE,metal:'#5b5f60'}),r=ruins(k,ground),t=tools(k,m,r)
  court(k,m,r,t);keep(k,m,r,t);square(k,m,r,t);towers(k,m,r,t);curtains(k,m,r,t);outer(k,m,r,t,ground);church(k,m,r,t);rocks(k,ground);gables(k,data);shutters(k,ground,data);yard(k,ground,p);ways(data)
})}

function tools(k,m,r){
  const {loose,block}=m
  /** A wall of one piece along a path [x, z, top], its outer line given, from right to left as seen from outside. */
  const strip=(path,thick,own={})=>{
    const n=path.map((_,i)=>{const e=[i-1,i].filter(j=>j>=0&&j<path.length-1).map(j=>{const a=path[j],b=path[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),[a,b]=e.length>1?e:[e[0],e[0]],q=Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]})
    const line=o=>path.map(([x,z],i)=>[x+n[i][0]*o,z+n[i][1]*o]);r.wall(pos([...line(0),...line(thick).reverse()]),path,{rag:.25,step:1.4,...own})
  }
  const slit=(f,u,y,h=1.2,w=.14,o=0)=>loose('#2b2620',DARK,()=>block(f,u-w/2,u+w/2,y,y+h,o+.04))
  /** The tall arrow slits, 6.8 metres high, on a round tower. */
  const tall=(x,z,rad,b,y,h=6.8)=>slit(side(x,z,rad,b,1),.5,y,h,.13,.01)
  /** A window or door painted on a wall: dark or glazed, with a frame. */
  const hole=(f,u,y,w,h,{kind='rect',ink='#2b2620',back=DARK,ring=.16,o=0}={})=>{
    const q=(a,b,s)=>at(f.at(u+a,s),y+b),e=outline(kind,w,h),g=outline(kind,w+ring*2,h+ring)
    if(ring&&e.length===g.length)loose(TRIM,PLAIN,()=>e.forEach((c,i)=>{const j=(i+1)%e.length;if(c[1]<.01&&e[j][1]<.01)return;k.quad(q(...e[j],o+.07),q(...c,o+.07),q(...g[i],o+.07),q(...g[j],o+.07))}))
    loose(ink,back,()=>k.polygon(e.map(c=>q(...c,o+.045))))
  }
  /** Stones of another colour here and there, so that a wall does not look new. */
  const patch=(f,list,ink=PINK)=>loose(ink,ASHLAR,()=>{for(const [a,b,y0,y1] of list)k.quad(at(f.at(a,.015),y0),at(f.at(b,.015),y0),at(f.at(b,.015),y1),at(f.at(a,.015),y1))})
  return {strip,slit,tall,hole,patch}
}

function court(k,m,r){
  k.using({...story(['Court','Hof'],['A lawn between the walls. The rooms that once stood here left holes for beams, niches and windows in the walls.','Ein Rasen zwischen den Mauern. Von den Räumen, die hier einst standen, zeugen Balkenlöcher, Nischen und Fenster in den Wänden.']),ink:GRASS,kind:EARTH},()=>{
    const y=x=>x<-9?1.55:x>12?.05:1.55-(x+9)/21*1.5,z0=x=>-11.6+(x+18)*.09,z1=x=>x>2?9.6:8.2
    for(const [a,b] of [[-19,-9],[-9,0],[0,2],[2,12],[12,16.4]])k.quad([a,y(a),z1(a+.01)],[b,y(b),z1(a+.01)],[b,y(b),z0(b)],[a,y(a),z0(a)])
  })
  // Low walls of rooms that are gone
  k.using({ink:ROUGH,kind:RUBBLE},()=>{r.line([-9.4,-8.6],[-9.2,-4.6],.8,[[-9.4,-8.6,4.2],[-9.2,-4.6,2.4]],{rag:.5});r.line([2.6,5.4],[12.4,6.4],.5,.95,{rag:.15});r.line([-9.6,3.4],[-6.4,3.6],.9,[[-9.6,3.4,3.4],[-6.4,3.6,2]],{rag:.5})})
}

function keep(k,m,r,{slit,tall,hole}){
  const {loose,block}=m,[X,Z]=KEEP,S=(b,w=3,rad=R)=>side(X,Z,rad,b,w)
  k.using(story(['Keep','Bergfried'],['The keep was built from 1253 for Alphonse of Poitiers, a brother of King Louis IX. It is nearly 40 metres high and holds three Gothic rooms above each other. The chapel of Saint Julian lies halfway up.','Der Bergfried entstand ab 1253 für Alfons von Poitiers, einen Bruder König Ludwigs IX. Er ist fast 40 Meter hoch, in ihm liegen drei gotische Räume übereinander. Auf halber Höhe befindet sich die Kapelle des heiligen Julian.']),()=>{
    // Towards the court the round body becomes a flat front, behind which the stairs turn.
    const ring=corners=>pos([...round(X,Z,R,72).filter(q=>{const b=bear(...q);return b<230||b>346}),...corners].sort((a,b)=>bear(...a)-bear(...b))),low=ring([[12.8,10.6],[12.6,7.2],[15.3,4.4]]),high=ring([[13.6,7.2],[15.3,4.4]].concat(round(X,Z,R,72).filter(q=>{const b=bear(...q);return b>=230&&b<276})))
    k.using({ink:PINK},()=>{k.solid(low,-14,-8.4,{out:.35});k.solid(low,-8.41,6.5)});k.solid(low,6.5,15.8,{top:[GREY,PAVING]});k.using({ink:GREY},()=>k.solid(high,15.8,24.4,{top:['#cbb999',PAVING]}))
    k.quad([12.8,15.79,10.6],[12.6,15.79,7.2],[13.6,17.6,7.2],[13.4,17.6,10.2])
    const half=round(X,Z,R+.12,72).filter(q=>{const b=bear(...q);return b<230||b>350});loose(TRIM,PLAIN,()=>{for(const part of [half.filter(q=>bear(...q)>300),half.filter(q=>bear(...q)<=230)])if(part.length>1)k.band(part.sort((a,b)=>bear(...b)-bear(...a)),0,99,-.2,.1,6.45,6.8,{closed:false})})
    // Merlons, wide ones with narrow gaps
    const crown=round(X,Z,R,72).filter(q=>{const b=bear(...q);return b<242});crown.sort((a,b)=>bear(...a)-bear(...b));k.using({ink:GREY},()=>{k.parapet(crown,24.38,{closed:false,thick:.75,breast:1.05,high:1.25,merlon:2.7,gap:.85,loops:false});r.wall(pos([[15.3,4.4],[13.6,7.2],[13.35,9.4],[13.6,11.2],[14.4,10.9],[14.2,9.3],[14.4,7.5],[15.9,5.1]]),25.9,{rag:.25,step:.7,foot:24.2})})
    // The box on corbels with the bell above it
    const f=side(X,Z,R,262,3.6),[bx,bz]=f.at(1.8,.35),g=f.turn??0;k.using({ink:GREY},()=>{const box=(a,b,y0,y1,o0,o1)=>k.solid(pos([f.at(a,o0),f.at(b,o0),f.at(b,o1),f.at(a,o1)]),y0,y1);box(.2,3.4,24.6,26.7,-.6,.95);for(const u of [.45,1.8,3.15])for(let j=0;j<3;j++)box(u-.25,u+.25,23.2+j*.47,23.68+j*.47,-.2,.32*(j+1));loose(LAUZE,PLAIN,()=>box(.05,3.55,26.7,26.95,-.8,1.1));box(.35,1.15,26.9,29.3,-.5,.4);box(2.5,3.3,26.9,29.6,-.5,.4)})
    loose('#4c4a44',IRON,()=>{const c=f.at(1.82,-.05);k.beam(at(f.at(1,-.05),29),at(f.at(2.6,-.05),29),.12);k.cone(...c,.52,.3,27.7,28.2,12);k.cone(...c,.3,.24,28.2,28.7,12);k.cone(...c,.24,.05,28.7,28.95,12)});void bx;void bz;void g
    // The little stair turret with a pointed cap of stone
    const [a,b]=[16,5.4];k.using({ink:GREY},()=>k.solid(round(a,b,1.25,20),24.2,28.2));loose(TRIM,PLAIN,()=>k.cone(a,b,1.42,1.42,28,28.25,20));k.using({ink:LAUZE,kind:ASHLAR},()=>{k.cone(a,b,1.4,.75,28.25,29.9,20);k.cone(a,b,.75,.06,29.9,31.8,20)});loose('#a9adab',IRON,()=>k.cone(a,b,.04,.02,31.6,35,5))
    hole(side(a,b,1.25,300,1),.5,25.6,.5,1.5,{ring:.1})
    for(const [n,c,d] of [['#d24b2c',18.6,6.2],['#7c2434',20.6,12.8]]){loose('#a9adab',IRON,()=>k.cone(c,d,.05,.03,24.4,29.4,6));loose(n,CLOTH,()=>{const q=(s,y)=>[c-s,y+Math.sin(s*2.4)*.12,d+s*.35],Q=[q(0,27.9),q(1.7,27.7),q(1.7,29),q(0,29.3)];k.quad(...Q);k.quad(...Q.reverse())})}
    // Twin windows with red shutters
    for(const b of [152,60]){const f=S(b,3);for(const u of [-.42,.42])hole(f,1.5+u,16.1,.66,1.6,{ink:b===152?RED:'#33302c',back:b===152?WOOD:DARK,ring:.14})}
    for(const b of [152,24])for(const u of [-.36,.36])hole(S(b),1.5+u,8.3,.5,1.7,{kind:'round',ring:.12})
    // Arrow slits, the lower ones 6.8 metres high
    for(const [b,y] of [[214,-1.4],[188,-1.2],[150,-3.4],[84,-1],[40,-1.4]])tall(X,Z,R,b,y);for(const [b,y,h] of [[186,10.4,4.4],[84,10.2,5.4],[128,9.6,4.6]])tall(X,Z,R,b,y,h);hole(S(212),1.5,11.4,.34,1.5,{ring:.1})
    for(const [b,y] of [[168,10.6],[108,12.2],[60,12.2],[152,12],[128,3.4],[172,2.6],[60,3.6],[108,-6]])slit(S(b),1.5,y,1.5,.24)
    // The front towards the court: small windows of the stairs above each other, doors below
    const w=face([15.3,4.4],[12.6,7.2]);for(const y of [3.2,5.4])slit(w,1.2,y,1.4,.16);for(const y of [8.4,11,13.6])hole(w,1.2,y,.42,.85,{ring:.08});const v=face([15.3,4.4],[13.6,7.2]);for(const y of [16.4,19,22])hole(v,1.2,y,.42,.85,{ring:.08})
    hole(w,2.6,.05,1.15,2.2,{kind:'round'});const s=face([12.6,7.2],[12.8,10.6]);hole(s,.75,5.8,.95,2.5,{kind:'round',ink:RED,back:WOOD,ring:.12});hole(S(246),1.5,16.1,1.1,2.1,{ink:RED,back:WOOD,ring:.14})
  });void block
}

function square(k,m,r,{slit,hole,patch}){
  const {loose}=m,ring=pos([[-20.3,.5],[-20.5,10.4],[-10.4,10.3],[-10.6,.3]]),w=face([-20.3,.5],[-20.5,10.4]),s=face([-20.5,10.4],[-10.4,10.3]),e=face([-10.4,10.3],[-10.6,.3])
  k.using(story(['Square tower','Viereckiger Turm'],['The oldest part of the castle, from the time around 1100. A son of the count of Toulouse is named as its builder. Today a modern flat roof covers it; only its south-western corner still stands to the old height.','Der älteste Teil der Burg aus der Zeit um 1100. Als Bauherr gilt ein Sohn des Grafen von Toulouse. Heute deckt ihn ein modernes Flachdach, nur die Südwestecke steht noch in alter Höhe.']),()=>{
    k.using({ink:'#c0b6a5',kind:RUBBLE},()=>{
      r.wall(ring,17.3,{rag:.2,step:1.3,windows:[[...s.at(3.6),10,1.15,3.6,'pointed','dark'],[...s.at(2.2),6,.4,1.1,'rect','dark'],[...e.at(5),1.7,1.4,2.5,'round','dark'],[...e.at(3.2),8.6,.9,1.7,'rect','dark'],[...e.at(7.4),7,2.2,3.4,'round','dark']]})
      // The corner that still stands to its old height
      const L=pos([[-20.32,4.6],[-20.52,10.42],[-14.4,10.36],[-14.4,8.7],[-18.5,8.8],[-18.4,4.6]]);r.wall(L,[[-19.4,4.7,17.8],[-19.4,5.7,19],[-19.4,6.4,19.8],[-19.4,6.8,23.4],[-19.4,7.6,24.2],[-19.5,8.6,25],[-19.5,10.2,24.8],[-18.2,9.5,24.3],[-17.6,9.5,23.6],[-17.2,9.5,20.8],[-16.2,9.5,19.8],[-15.2,9.5,18.2],[-14.5,9.5,17.4]],{foot:17,step:.5,rag:.45})
    })
  })
  void hole;void loose;slit(w,3,12,.9,.24);slit(w,6.6,3,1,.16);slit(s,8,3.4,1.1);slit(s,8.4,11.4,1.1);patch(w,[[9,9.85,1,4.6],[8.7,9.85,5.4,9],[9.1,9.85,10,14.4]]);patch(s,[[.05,.8,1,5],[.05,1.1,5.6,9.4],[.05,.7,10,14.6],[2.7,4.5,9.2,9.9]])
}

function towers(k,m,r,{tall,slit,hole}){
  const drum=(x,z,rad,y0,top,{floor=8,thick=1.2,n=36,...own}={})=>{
    k.using({ink:PINK},()=>k.solid(round(x,z,rad,n),y0,2,{out:.35}));k.solid(round(x,z,rad,n),1.99,floor,{top:['#a9a290',PAVING]});r.wall(round(x,z,rad,n),top,{rag:.35,step:.9,foot:floor-.3,inner:[round(x,z,rad-thick,24)],...own})
  }
  k.using(story(['Round towers','Rundtürme'],['Round towers guard the corners of the castle and the middle of its long sides.','Runde Türme sichern die Ecken der Burg und die Mitte ihrer Langseiten.']),()=>{
    // South, beside the entrance
    drum(.2,10.7,2.95,-11,[[-2.4,12,10.6],[.4,13.4,11.2],[2.6,12,11.8],[.2,8.4,11.4]],{floor:9.6});for(const [b,y] of [[196,-6],[150,-4]])tall(.2,10.7,2.95,b,y);hole(side(.2,10.7,2.95,150,1),.5,3.6,.55,1,{ring:0});slit(side(.2,10.7,2.95,214,1),.5,4,1.2)
    // North-west
    drum(-20.4,-11.5,3.3,-10,[[-23.4,-10.4,13.4],[-22.6,-13.6,14.8],[-20,-14.6,16.2],[-18.4,-10,15.4]],{floor:12});for(const [b,y,h] of [[282,-.6,6],[300,6.2,5.2],[262,5.4,6],[330,-1,6.8],[10,-1,6.8]])tall(-20.4,-11.5,3.3,b,y,h);slit(side(-20.4,-11.5,3.3,312,1),.5,9,1)
    // North, in the middle
    drum(-1.4,-11.6,3.6,-14,[[-1.4,-15,16.4],[-4.6,-12,15.8],[2,-12,16.2],[-1.4,-9,16]],{floor:15.2,thick:.8});for(const [b,y] of [[330,-3],[0,-3.4],[40,-3.2]])tall(-1.4,-11.6,3.6,b,y);tall(-1.4,-11.6,3.6,350,6.4,5)
    // North-east, open and broken towards the court
    drum(17.4,-8.2,4.05,-14,[[13.6,-9.4,14.8],[17,-12,16.2],[20.8,-10,17],[21.2,-7,16.2],[18.6,-4.4,14.2],[15,-6,13.4]],{floor:9,windows:[[21.4,-8.6,11,.5,1.6]]});for(const [b,y,h] of [[104,3.6,5],[64,-3,6.8],[20,-3,6.8],[340,-3,6.8]])tall(17.4,-8.2,4.05,b,y,h)
    const e=side(17.4,-8.2,4.05,78,2.4);hole(e,1.2,4.4,1.3,2.6,{kind:'pointed',ring:0});k.using({ink:GREY},()=>{for(const u of [.5,1.9])m.block(e,u-.16,u+.16,6.4,7.4,.45);m.block(e,.3,2.1,7.2,7.7,.6)});slit(side(17.4,-8.2,4.05,96,1),.5,8.2,1.2,.24)
  })
}

function curtains(k,m,r,{strip,slit,tall,hole}){
  const {loose}=m,wall=(ring,top,own)=>r.wall(pos(ring),top,{rag:.35,step:1.2,...own})
  k.using({...story(['Curtain walls','Ringmauern'],['The walls between the towers are pierced by slits. Those of the 13th century are 6.8 metres high, so that three archers could shoot from one slit at the same time.','Die Mauern zwischen den Türmen sind von Schießscharten durchbrochen. Die des 13. Jahrhunderts sind 6,8 Meter hoch, sodass drei Bogenschützen zugleich aus einer Scharte schießen konnten.']),ink:'#c6bba6',kind:RUBBLE},()=>{
    // West
    const w=face([-20.35,-9],[-20.3,.6]),i=face([-18.4,.6],[-18.5,-9]);wall([[-20.35,-9.4],[-20.3,.6],[-18.4,.6],[-18.5,-9.4]],[[-19.4,-9,14.8],[-19.4,-4,15],[-19.4,0,16.4]],{windows:[[...i.at(3),1.7,.9,2,'round','dark'],[...i.at(7),4.6,1,2,'rect','dark']]});for(const u of [2.2,7])slit(w,u,-1.2,4.4,.12,.01);slit(w,4.6,9,1,.2)
    // North, with the breach beside the middle tower
    const n=[[-17.4,-13.3],[-10.4,-12.6],[-9.2,-12.5],[-4.4,-12.2],[-4.4,-10.2],[-9.2,-10.6],[-10.4,-10.8],[-17.4,-11.4]],ni=face([-10.4,-10.8],[-17.4,-11.4]);wall([n[0],n[1],n[6],n[7]],[[-17,-12.4,15.4],[-12,-12,14.6],[-10.4,-11.8,11]],{windows:[[...ni.at(2.4),2.4,.9,1.6,'rect','dark'],[...ni.at(5),7,1.1,2.2,'round','dark']]});wall([n[1],n[2],n[5],n[6]],3.4,{rag:.8});wall([n[2],n[3],n[4],n[5]],[[-9,-11.6,10.4],[-7.6,-11.4,13.4],[-4.6,-11.2,15.2]],{step:.9})
    const no=face([13.7,-10],[2,-10.7]),nn=face([2,-8.9],[13.7,-8.1]);wall([[13.7,-10],[2,-10.7],[2,-8.9],[13.7,-8.1]],[[2,-10,15],[5,-9.6,15.2],[9,-9.4,12.6],[13.4,-9,12.8]],{windows:[[...nn.at(3),2.4,1.3,2.8,'rect','dark'],[...nn.at(6),2.4,1.3,2.8,'rect','dark'],[...nn.at(9),2.4,1.3,2.8,'rect','dark']]});for(const u of [2.6,6,9.4])slit(no,u,-3,6.8,.12,.01)
    // East
    const e=face([16.9,4.4],[16.9,-6.4]),c=face([15.1,-6.4],[15.1,4.4]);k.using({ink:'#bdb3a2'},()=>wall([[16.9,-6.4],[16.9,4.6],[15.1,4.6],[15.1,-6.4]],15,{rag:.2,windows:[[...c.at(8.3),.25,1,2.1,'round','door'],[...c.at(4),3.7,.8,1.7,'rect','dark'],[...c.at(8.4),3.7,.8,1.7,'rect','dark'],[...c.at(3.2),1,1,1,'rect','dark'],[...c.at(6),.9,1,1.1,'rect','dark'],[...c.at(9.9),.9,.7,1.1,'rect','dark']]}));for(const [u,y] of [[1.6,6.4],[5.6,6.6],[8.4,4.8]])slit(e,u,y,1.5,.24);for(const u of [2.6,7])slit(e,u,6.8,6,.12,.01)
    // South: the entrance on the left of the round tower, the wall towards the keep on its right
    const s=face([-10.6,10.35],[-2.2,10.3]),q=face([-2.4,8],[-10.6,8]);wall([[-10.6,10.35],[-2.2,10.3],[-2.2,8],[-10.6,8]],[[-10.4,9,15.4],[-8.6,9,14.6],[-7.4,9,13],[-5,9,11.8],[-2.4,9,11]],{windows:[[...s.at(5.6),.1,1.35,2.5,'round','dark'],[...q.at(2.8),.6,1.5,2.4,'round','dark'],[...s.at(3),9,.7,1.4,'rect']]});slit(s,2.4,4,1.3);slit(s,7,6,1)
    const v=face([2.4,11],[13.4,11]),vi=face([13.4,8.9],[2.4,8.9]);wall([[2.4,11],[13.4,11],[13.4,8.9],[2.4,8.9]],[[2.6,10,11.6],[3.6,10,14.8],[5.4,10,15.6],[8,10,15],[13,10,14.4]],{windows:[[...vi.at(8),4,.9,2.2,'rect','dark'],[...vi.at(4),1,.8,1.5,'rect','dark'],[...vi.at(7),.9,1,1.4,'rect','dark']],step:.9});for(const [u,y,h] of [[2,3,1.4],[4.8,2.2,1.4],[8.6,3.8,1.4],[10.2,4.4,1.2]])slit(v,u,y,h);hole(v,9.6,-5,.8,1.8,{kind:'round',ring:0})
    loose(PINK,RUBBLE,()=>{for(const [a,b,y0,y1] of [[.2,3.4,-5.8,-1.4],[3.6,4.2,-6,1.6],[7.4,8.2,-6,-2]])m.block(v,a,b,y0,y1,.18)})
    // The door with its open red leaf, and the terrace before it
    const d=face([-10.6,10.35],[-2.2,10.3]);loose(RED,WOOD,()=>{const h=d.at(6.35,.05),o=d.at(7.1,1.1),y=[.12,2.3];k.quad(at(h,y[0]),at(o,y[0]),at(o,y[1]-.4),at(h,y[1]));k.quad(at(o,y[0]),at(h,y[0]),at(h,y[1]),at(o,y[1]-.4));k.quad(at(d.at(4.95,.06),y[0]),at(d.at(5.35,.06),y[0]),at(d.at(5.35,.06),y[1]),at(d.at(4.95,.06),y[1]-.3))})
    k.using({ink:ROUGH,loose:true},()=>k.solid(pos([[-20.6,10.3],[-2.2,10.2],[-2.6,13],[-20.2,13]]),-14,.1,{top:['#b4a98d',PAVING]}));k.using({loose:true},()=>strip([[-2.6,13,.75],[-10,13,.8],[-20.2,13,.6]],.4,{foot:-.4,rag:.1}))
  })
  k.using({...story(['East bastion','Ostbastion'],['A low outwork stands before the eastern wall, between the keep and the round tower.','Ein niedriges Vorwerk steht vor der Ostmauer, zwischen Bergfried und Rundturm.']),ink:'#beb09a',kind:RUBBLE},()=>{
    const b=[[16.8,5.6],[22.4,5.4],[23.5,3.6],[24,.8],[23.8,-1.8],[22.8,-3.8],[20.6,-5.4],[16.8,-5.6]];k.solid(pos(b),-13,-1.4,{top:[GRASS,EARTH],out:.4});strip([[20.8,-5.2,-.5],[22.8,-3.8,-.3],[23.8,-1.8,-.2],[24,.8,-.2],[23.5,3.6,-.3],[22.6,5.2,-.4]].reverse(),.7,{foot:-1.8,rag:.35});const f=face([23.95,1],[23.8,-2]);for(const u of [.8,2.4])slit(f,u,-3.6,1.2)
  })
}

function outer(k,m,r,{strip,hole,slit},ground){
  const out=(path,thick=1.1,own={})=>strip([...path].reverse(),thick,{sink:6,...own})
  k.using({loose:true,...story(['Outer walls','Äußere Mauern'],['A ruined wall follows the edge of the hilltop. In the east it forms a long point above the village.','Eine zerfallene Mauer folgt dem Rand der Kuppe. Im Osten bildet sie eine lange Spitze über dem Dorf.']),ink:OUTER,kind:RUBBLE},()=>{
    // West
    out([[-24.7,-19.5,-1.4],[-29.2,-17.4,-.6],[-32,-9,.6]]);out([[-34.6,-9.4,.2],[-36.6,-1,-.9],[-38.5,6.3,-.6],[-40.4,13.5,.5],[-41,18,0],[-43.6,23,-1]]);out([[-51.8,21.4,-3.9],[-54.7,28.8,-4.5],[-57.6,35.4,-4.9],[-53.4,37.4,-4.6],[-47,38.4,-4.5],[-38.4,38.2,-3.4]]);out([[-43.6,23,-1.4],[-47,22.4,-3.4],[-51.8,21.6,-4]])
    // South
    out([[-33,38.6,-2.9],[-26.4,35.8,-4.2],[-19.8,33.4,-4.3],[-13.4,32.6,-5.4],[-7.6,31.4,-6],[1.2,29.8,-5.4],[8.3,29.2,-6.7],[15.5,28.8,-6.8],[17.2,31.2,-7.2],[24.1,28.3,-7.3],[30.6,25,-7.6],[36.6,21.8,-8]],1.2)
    out([[38.8,20.6,-11.6],[42.7,18.6,-12.4],[54.2,12.8,-12.4],[65.8,7,-12.2],[69.4,3,-11.6],[64.7,-3.4,-8.6],[59.8,-9.6,-6.8],[58.4,-13.8,-6.6],[50,-10,-7.4],[47.8,-11,-7.6],[40.8,-10.6,-4.2],[33.8,-10.2,-3.3],[26.9,-10,-3.8],[20.6,-9.6,-4]],1.2)
    // The gate for visitors at the end of the wall
    k.solid(pos([[36.4,20],[38.8,19.4],[39.6,20.8],[37.4,22.4],[36.2,22.2]]),-20,-11.7);const g=face([36.7,22.3],[39.4,21]);hole(g,1.5,-15.6,1.5,2.7,{kind:'round',ring:.2,o:.25})
    k.using({ink:'#b5a88f'},()=>{r.line([24,19],[30,17.4],.8,-8.8,{rag:.3});r.line([30.4,22],[31.4,15.6],.7,-9.6,{rag:.3});r.line([44,8.4],[60,1.4],.7,-9.2,{rag:.25});r.line([27.6,10.6],[43.6,9.4],.7,-8.4,{rag:.2});r.line([43.6,9.4],[45,3],.7,-8.4,{rag:.2})})
  })
  k.using({loose:true,...story(['Tower of the outer wall','Turm der Außenmauer'],['A square tower steps out of the southern wall above the slope. On the map it is called Tour des Ladres.','Ein viereckiger Turm springt aus der Südmauer über den Hang vor. Auf der Karte heißt er Tour des Ladres.']),ink:'#b3a995',kind:RUBBLE},()=>{
    const t=pos([[-39.4,38.6],[-32.8,38],[-30.6,45.4],[-37.4,47.4]]);r.wall(t,-3.1,{rag:.25,foot:-24});slit(face([-37.4,47.4],[-30.6,45.4]),3.4,-8,1.4);slit(face([-30.6,45.4],[-32.8,38]),3.6,-7,1.4)
  });void ground
}

/** Living rock below the walls and the vault that is left before the square tower. */
function rocks(k,ground){
  const crag=(x,z,a,b,turn,top,seed)=>{
    const n=13,L=4,c=Math.cos(turn/57.3),s=Math.sin(turn/57.3),q=(i,j)=>{const t=i/L,e=(j%n)/n*6.2832,w=(1-t*.55)*(1+.16*chance(j%n,i>>1,seed)+.1*chance(j%n,i,seed+3)),u=Math.sin(e)*a*w,v=Math.cos(e)*b*w,X=x+u*c-v*s,Z=z+u*s+v*c,y0=ground(X,Z)-1.2;return [X,y0+(top-y0)*(i===L?1:t*(.92+.1*chance(j%n,i,seed+1)))+(i===L?.25*chance(j%n,9,seed):0),Z]},ink=(i,j)=>shade('#a89c8e','#85786c',.5+.4*chance(j%n,i,seed)),mid=[x,top+.1,z]
    k.using({ink:ROCK,kind:PLAIN,loose:true},()=>{for(let j=0;j<n;j++){for(let i=0;i<L;i++)blend(k,[q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)],[ink(i,j),ink(i,j+1),ink(i+1,j+1),ink(i+1,j)]);k.tri(q(L,j),q(L,j+1),mid,[[0,0,ink(L,j)],[1,0,ink(L,j+1)],[1,1,'#8a8a6a']])}})
  }
  for(const [x,z,a,b,t,y,s] of [[-24,19,6.4,1.7,8,-1.1,1],[-16.6,18.6,3,1.4,14,-2,2],[-3.6,14.2,2.2,1.5,0,-1.8,3],[22.6,14.4,3.2,1.4,-40,-8.4,4],[-44,41.4,5,2.2,4,-8,5],[-28,41,4,2.4,-20,-9.4,6],[6,33,5,2.4,-6,-13,7],[60,-17.4,4,2.6,20,-11,9],[-62,38,3.4,3,0,-11,10]])crag(x,z,a,b,t,y,s)
  k.using({loose:true,ink:ROUGH,kind:RUBBLE},()=>{const f=face([-24.6,17.2],[-18.6,17.2]);ruins(k,ground).wall(pos([[-24.6,17.2],[-18.6,17.2],[-18.6,13.2],[-24.6,13.2]]),[[-24.6,15,.4],[-21,17,1.5],[-18.6,14,.9]],{rag:.5,step:.8,windows:[[...f.at(3),-2.2,1.8,2.6,'round','dark']]})})
}

/** The parish church below the castle: a broad low roof, a high western gable and a tower with a slender roof of eight sides. */
function church(k,m,r,{slit,hole}){
  const {loose}=m,W='#b8ab98',T='#8d8c8c'
  k.using({...story(['Church of Saint John','Kirche Sankt Johannes'],['The parish church stands on the slope south-west of the castle. Its tower has eight sides at the top.','Die Pfarrkirche steht am Hang südwestlich der Burg. Ihr Turm ist oben achteckig.']),ink:W,kind:ASHLAR},()=>{
    const x0=-207,x1=-157.2,z0=102,z1=118.4,e=-38.2,mz=110.4,top=-34.6;k.solid(pos([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]),-66,e)
    const sheet=(...q)=>k.using({ink:T,kind:SLATE},()=>{k.polygon(q);k.polygon([...q].reverse())}),o=.5
    sheet([x0,e-.1,z1+o],[x1+o,e-.1,z1+o],[-164,top,mz],[x0,top,mz]);sheet([x1+o,e-.1,z0-o],[x0,e-.1,z0-o],[x0,top,mz],[-164,top,mz]);sheet([x1+o,e-.1,z1+o],[x1+o,e-.1,z0-o],[-164,top,mz])
    // The gable in the west stands higher than the roof
    const a=[[z0-.6,-66],[z1+.6,-66],[z1+.6,-39],[mz,-29.2],[z0-.6,-39]],X=[-208.4,-206.9];k.polygon(a.map(([z,y])=>[X[0],y,z]).reverse());k.polygon(a.map(([z,y])=>[X[1],y,z]));a.forEach(([z,y],i)=>{const [q,b]=a[(i+1)%5];k.quad([X[0],y,z],[X[0],b,q],[X[1],b,q],[X[1],y,z]);k.quad([X[1],y,z],[X[1],b,q],[X[0],b,q],[X[0],y,z])})
    const w=face([-208.4,z0],[-208.4,z1]),s=face([x0,z1],[x1,z1]),n=face([x1,z0],[x0,z0]),east=face([x1,z1],[x1,z0]);hole(w,8.4,-60,2.6,4.6,{kind:'pointed',ring:.5});loose(TRIM,PLAIN,()=>m.arch(w,8.4,-46,-46,2.1,.5,.16,20,0,360));loose('#39424a',DARK,()=>k.polygon(Array.from({length:18},(_,i)=>at(w.at(8.4+Math.cos(i/18*6.2832)*1.9,.05),-46+Math.sin(i/18*6.2832)*1.9))))
    for(const f of [s,n])for(const u of [6,16.5,27,38]){hole(f,u,-50,1.1,6,{kind:'pointed',ring:.3});for(const v of [u-5.2])m.buttress(f,v,1.5,-66,-42,{out:1.5,low:2,cap:1})}hole(east,8.2,-50,1.8,6.6,{kind:'pointed',ring:.4});for(const u of [.6,15.8])m.buttress(east,u,1.8,-66,-41,{out:1.6,low:2.2,cap:1})
    const [x,z]=[-176.8,102.4],q=round(x,z,3.7,8,22.5);k.solid(pos([[x-3.6,z-3.6],[x+3.6,z-3.6],[x+3.6,z+3.6],[x-3.6,z+3.6]]),-66,-33.8,{top:[T,SLATE]});k.solid(q,-34,-25);k.using({ink:T,kind:SLATE,loose:'roof'},()=>{k.cone(x,z,4.1,2.3,-25.1,-22.9,8);k.cone(x,z,2.3,.05,-22.9,-17.6,8)});loose(TRIM,PLAIN,()=>k.cone(x,z,3.8,3.8,-30.4,-30.1,8))
    for(let b=0;b<360;b+=45){const f=side(x,z,3.42,b,2.6);hole(f,1.3,-29.4,1.05,3.1,{kind:'pointed',ring:.14});loose(W,PLAIN,()=>m.block(f,1.24,1.36,-29.4,-26.8,.08))}loose('#6b6b66',IRON,()=>{k.cone(x,z,.05,.03,-17.8,-15.8,5);k.beam([x-.5,-16.6,z],[x+.5,-16.6,z],.07)})
  });void r;void slit
}

/** Saddle roofs for the houses whose outline is not a rectangle: the survey gives them a flat top. */
function gables(k,data){
  for(const b of data){
    const flat=b.faces.filter(f=>f[0]===0);if(b.skip||flat.length!==1)continue
    const g=pos((b.foot[0]||[]).map(q=>[...q])).reverse(),y=b.top;let best=[1e9];if(g.length<3)continue
    g.forEach((p,i)=>{const q=g[(i+1)%g.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<2)return;const u=[(q[0]-p[0])/l,(q[1]-p[1])/l],U=g.map(c=>c[0]*u[0]+c[1]*u[1]),V=g.map(c=>c[1]*u[0]-c[0]*u[1]),w=Math.max(...V)-Math.min(...V),n=Math.max(...U)-Math.min(...U);if(w<=n&&w*n<best[0])best=[w*n,u,(Math.max(...V)+Math.min(...V))/2,w]})
    const [,u,mid,wide]=best;if(!u||wide>15||wide<3)continue
    const v=c=>c[1]*u[0]-c[0]*u[1]-mid,h=c=>y-.25+(wide/2-Math.abs(v(c)))*.62,cut=e=>g.flatMap((p,i)=>{const q=g[(i+1)%g.length],a=v(p)*e,c=v(q)*e,t=a/(a-c);return [...a>=0?[p]:[],...a*c<0?[p.map((o,j)=>o+(q[j]-o)*t)]:[]]}),t=Math.sin(g[0][0]*3.1+g[0][1])
    k.using({ink:t>.3?'#a3a19c':t>-.4?'#918f8c':'#827e7a',kind:SLATE,loose:true},()=>{for(const e of [1,-1]){const r=cut(e);if(r.length<3)continue;for(const [a,c,d] of ShapeUtils.triangulateShape(r.map(q=>new Vector2(...q)),[])){const T=[a,c,d].map(i=>at(r[i],h(r[i])+.06)),ny=(T[1][2]-T[0][2])*(T[2][0]-T[0][0])-(T[1][0]-T[0][0])*(T[2][2]-T[0][2]),o=ny>0?T:[T[0],T[2],T[1]];k.tri(...o,o.map(q=>[q[0]*u[0]+q[2]*u[1],v([q[0],q[2]])*1.18]))}}})
    k.using({ink:'#cdbfa6',kind:6,loose:true},()=>g.forEach((p,i)=>{const q=g[(i+1)%g.length],a=v(p),c=v(q),P=a*c<0?[p,p.map((o,j)=>o+(q[j]-o)*a/(a-c)),q]:[p,q];for(let j=0;j<P.length-1;j++){const Q=[at(P[j],y-.3),at(P[j+1],y-.3),at(P[j+1],h(P[j+1])),at(P[j],h(P[j]))];k.quad(...Q);k.quad(...Q.reverse())}}))
  }
}

/** Shutters and small windows on the houses of the village. */
function shutters(k,ground,data){
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),near=data.filter(b=>!b.skip),box=b=>{const r=b.foot[0]||[];return [Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]},boxes=near.map(b=>[b,...box(b)]),ink=['#8f6a55','#7d8b86','#94826c','#a59d90','#6f7f8c'],roll=(x,z)=>Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1
  for(const [b,X,Z] of boxes)for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue;const g=rings[0],lo=Math.min(...g.map(p=>p[1])),hi=Math.max(...g.map(p=>p[1]));let far=0,A,B;for(const p of g)for(const q of g){const d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d>far){far=d;A=[p[0],p[2]];B=[q[0],q[2]]}}
    if(far<3||hi-lo<3)continue;let f=face(A,B);if(inside(b,...f.at(far/2,.3)))f=face(B,A);const soil=Math.max(lo,ground(...f.at(far/2,1))),n=Math.max(1,Math.floor(far/3.8))
    for(let i=0;i<n;i++)for(let s=0,y=soil+.9;y<hi-1.8;y+=2.9,s++){const u=far*(i+.5)/n,[x,z]=f.at(u,.6);if(boxes.some(([o,a,c,d,e])=>o!==b&&x>a&&x<d&&z>c&&z<e&&o.top>y+1&&inside(o,x,z)))continue
      const t=roll(x+s,z),door=!s&&t<.3,w=door?.5:.42,h=1.3,q=(a,e,d)=>at(f.at(u+a,d),y+e);k.using({loose:true,ink:door?'#6f5844':'#4b5054',kind:door?WOOD:DARK},()=>k.quad(q(-w,door?-.9:0,.03),q(w,door?-.9:0,.03),q(w,h,.03),q(-w,h,.03)));if(!door&&t>.5)k.using({loose:true,ink:ink[Math.floor(roll(X,Z)*5)],kind:WOOD},()=>{for(const e of [-1,1]){const a=e*w*1.55;k.quad(q(a-w*.5,0,.05),q(a+w*.5,0,.05),q(a+w*.5,h,.05),q(a-w*.5,h,.05))}})}
  }
}

/** The aerial picture shows dry grass like sand: only real ways stay. [half the width, places] */
const WAYS=[[.8,[[33,17],[26.9,20.7],[21.6,21.9],[15.2,22.7],[2.1,26.6],[-9.2,27.3],[-11.1,26.6],[-12.2,23.9],[-14.8,22.5],[-18.7,23.2],[-29.2,22.7],[-32.1,20.3],[-33.6,14.4],[-30.3,12.4],[-25,12],[-20.6,11.6]]],[1.3,[[-60.6,79.5],[-54.4,75.2],[-52.4,67.7],[-48.5,64.4],[-43.8,61.5],[-29.8,58.3],[-21.8,54.3],[1.3,46.5],[20.1,35.2],[49,20.9],[65.3,11.5],[78.6,6.5],[101.2,-4.6],[109.3,-5.9]]],[2,[[142.8,-17.1],[128.3,-15.7],[116.8,-3.9],[103.1,17],[95,32.1],[85.2,38.8],[59.5,53.7],[44,60.6],[26,66.8],[.7,77.7],[-18.7,83.6],[-32.9,85.2],[-59.9,87.3],[-82.5,92.1],[-112.3,97.2],[-148,100]]],[1,[[38.4,22],[39.6,26]]]]
function ways(data){
  const paved=data.around?.paved,e=SIDE/PAVED;if(!paved)return
  for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const x=(j+.5)*e-SIDE/2,z=(i+.5)*e-SIDE/2;if(x<-150||x>140||z<-60||z>96)continue;let on=0;for(const [w,l] of WAYS)if(nearest(l,x,z).d<w){on=1;break}paved[i*PAVED+j]=on}
}

function yard(k,ground,p){
  for(const [x,z,h,ink] of [[4,22,6.5,'#7f8a48'],[48.5,-3,6,'#4f7038'],[-10,18,2,'#5c7340'],[-31,3,1.6,'#56703c'],[-32.6,10.6,1.8,'#56703c'],[-38.6,30.4,1.8,'#5c7340'],[31,13,2,'#5c7340'],[39,11,1.8,'#56703c'],[45,12.4,1.8,'#56703c'],[-24,-12,1.8,'#dfe0d6']])p.tree(x,z,{kind:h<3?'bush':'round',h,ink})
}

export const castle=surveyed({
  id:'najac',name:['Château de Najac','Burg Najac'],place:['France','Frankreich'],spot:[1.97331,44.21853],zero:362,survey:250,office:'fr',woods:[250,.04],park:200,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:bare,level:[[[[-17,-9],[13,-6.5],[13,7],[-9,7],[-9,0],[-17,0]],-1]],
  look:{loose:true,wall:['#cdbfa6',6],trim:'#ded2bd',eaves:0,finial:0,windows:null,parts:[],paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>.8?'#a3a19c':t>-.6?'#918f8c':'#827e7a',SLATE]}},
  soil:{uGrass:'#728a45',uDry:'#8d9058',uSoil:'#93826a',uRock:'#968a7c',uTree:'#3f5b33',uPath:'#c6b99d'},
  home:[[4,-1,4],96,9,120],mini:{view:[[0,0,0],122,14,120],foot:-11},
  sights:[[['Keep from the south','Bergfried von Süden'],[4,6,6],196,5,62],[['Square tower and entrance','Viereckiger Turm und Eingang'],[-6,7,4],246,3,66],[['West side','Westseite'],[-14,8,0],296,4,56],[['Court','Hof'],[4,10,0],290,30,44],[['Round towers of the north side','Rundtürme der Nordseite'],[0,3,-6],20,8,74],[['Castle hill and church','Burgberg und Kirche'],[-50,-26,40],150,12,240],[['From above','Von oben'],[4,-4,6],190,55,170]],
  stages:[[2026,['Today','Heute'],['The keep and the walls of the 13th century around the older square tower, on a hill above the village.','Der Bergfried und die Mauern des 13. Jahrhunderts um den älteren viereckigen Turm, auf einem Hügel über dem Dorf.']]],
  story:[['Around 1100 Bertrand of Saint-Gilles, a son of Count Raymond IV of Toulouse, built a first castle with a square tower on the hill. When Count Raymond VII died in 1249, his son-in-law Alphonse of Poitiers, a brother of King Louis IX, became lord of the land. From 1253 about 2,000 workers built the great fortress for him in less than ten years.','Um 1100 baute Bertrand von Saint-Gilles, ein Sohn des Grafen Raimund IV. von Toulouse, auf dem Hügel eine erste Burg mit viereckigem Turm. Als Graf Raimund VII. 1249 starb, wurde sein Schwiegersohn Alfons von Poitiers, ein Bruder König Ludwigs IX., Herr des Landes. Ab 1253 errichteten rund 2000 Arbeiter für ihn in weniger als zehn Jahren die große Festung.'],
    ['Its arrow slits are 6.8 metres high. The keep is nearly 40 metres high, with a chapel halfway up. After the Hundred Years’ War the castle served mostly as a prison. Templars were held here, and in 1643 rebels known as Croquants.','Die Schießscharten sind 6,8 Meter hoch. Der Bergfried misst fast 40 Meter, auf halber Höhe liegt eine Kapelle. Nach dem Hundertjährigen Krieg diente die Burg vor allem als Gefängnis. Hier saßen Templer ein und 1643 Aufständische, die Croquants genannt wurden.'],
    ['After the Revolution it was sold and in part used as a quarry. In 1906 Alfred Cibiel bought the ruin and saved it. It still belongs to his family.','Nach der Revolution wurde sie verkauft und zum Teil als Steinbruch benutzt. 1906 kaufte Alfred Cibiel die Ruine und rettete sie. Noch heute gehört sie seiner Familie.']],
  about:['The ground, the outlines and the heights of the keep, the towers and the walls come from the laser survey of the French mapping agency. Slits, windows, doors, merlons and broken tops are drawn by hand after photographs, most closely in the south, west, east and in the court. The north side stands above a wood and hardly shows in photographs: its slits are estimated. The tower and roofs of the church are measured, its windows and its western front are estimated. Houses of the village have measured outlines and heights, but simple windows and partly simplified roofs. Rooms are not shown.','Gelände, Umrisse und Höhen von Bergfried, Türmen und Mauern stammen aus der Laservermessung des französischen Kartenamts. Scharten, Fenster, Türen, Zinnen und gebrochene Mauerkronen sind von Hand nach Fotografien gezeichnet, am genauesten im Süden, Westen, Osten und im Hof. Die Nordseite steht über einem Wald und ist auf Fotografien kaum zu sehen: Ihre Scharten sind geschätzt. Turm und Dächer der Kirche sind gemessen, ihre Fenster und die Westfront geschätzt. Die Häuser des Dorfs haben gemessene Umrisse und Höhen, aber einfache Fenster und teils vereinfachte Dächer. Innenräume sind nicht dargestellt.'],
  bare:BARE,more,
  sources:[['Bastides et Gorges de l’Aveyron, tourist office: Royal fortress of Najac','https://en.bastides-gorges-aveyron.fr/impregner/sites-monuments-historiques/chateaux-et-forteresses/chateau-et-forteresse-de-najac/'],['Tourisme Aveyron: Forteresse Royale de Najac (French)','https://www.tourisme-aveyron.com/fr/diffusio/patrimoine-culturel-visites/forteresse-royale-de-najac-najac_TFO18778650928'],['Grand Sud Insolite: Najac (French)','https://www.grandsudinsolite.fr/73-12-aveyron-une-forteresse-vieille-de-900-ans-sentinelle-exceptionnelle-.html']]
})
