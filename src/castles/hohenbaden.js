import {builder,strip} from './upper.js'
import {chance,masonry,mix,on,round} from './ruin.js'
import {front,spot} from './timber.js'
import {pave,surveyed} from './survey.js'
import {apartFrom,COBBLE,PLAIN,PLASTER,ROCK,RUBBLE,TURF,within} from './kit.js'

// Drawn by hand after photographs and a ground plan. Outlines and heights of every wall were read in the elevation models and the aerial
// picture of Baden-Württemberg. Places are [x, z] in metres to the east and south of the castle's middle, level 0 is the court of the lower castle.
const RED=['#c6aa9c','#bb9c8e','#cfb7a9','#b39184','#c3a698'],OLD=['#b8a99e','#c3b5a9','#ada096','#cdc0b3','#b3a498'],MIX=[...RED.slice(0,3),...OLD],PALE='#c99f8c',CORE='#b5a194',ROCKS='#978b81',SAND='#b8a690',GRASS='#76824f'
const HALL=[[-26.4,13.8],[-5.6,38.2],[8.2,25.3],[-9.3,2]],YARD=[[-9.4,2],[1.6,16],[3.2,13.6],[3,6.4],[.6,2.6],[-.4,-2],[-2,-7],[-4.6,-11],[-9,-5.4],[-11.6,-2.6],[-19.6,2.8],[-20,8],[-10.6,1.4]],COURT=[[-9.3,1],[8.6,24.6],[17,20.4],[15,14],[9,9.6],[3,4],[1,-3],[-1.6,-9],[-5,-13],[-9.6,-7.6],[-12.4,-3.6],[-20,1.6],[-20.6,8]]
const ROAD=[[-60,14],[-50,4],[-44.4,9.4],[-40,7.6],[-36,4],[-28,-1],[-21,-5.4],[-13,-10.6],[-7,-15.6],[-3.6,-19],[1,-24],[4,-23],[-1,-16.6],[-5,-12.6],[-11,-8],[-19,-2.4],[-26,2.4],[-35,7.4],[-41,11],[-52,16],[-66,24]],DRIVE=[[-60,14],[-50,4],[-52.4,-4],[-52,-14],[-47,-22],[-36,-30.6],[-22,-37.6],[-20,-33],[-34,-27],[-43,-19],[-47.6,-12],[-50,-6],[-46,3],[-42.6,8]]
const TREES=[[22,-3,19,17],[0,-15,24],[-34,8.6,9],[-45,17,16],[-31,24,20],[-20,33,17],[-40,30,18],[14,34,16],[24,30,18],[-38,-24,9],[-46,-13,7]]

function more(k,ground,p,data){
  const B=builder(k,ground,{stone:PALE,trim:'#a9968a',roof:'#8d9390',white:'#c3b1a2',bar:'#3b3836'}),{u,item,P,loose,block,F}=B
  const {run:lay,flags,grass,flat,stairs,rail,cliff,mould}=masonry(k,ground,B,{red:RED,mix:MIX,pale:PALE,core:CORE,rocks:ROCKS,flag:'#b9a799',turf:GRASS})
  const run=(l,o)=>lay(l,{high:.42,wide:.84,out:.05,...o})
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!(x>-64&&x<41&&z>-38&&z<42))
  pave(data,COURT);pave(data,ROAD);pave(data,DRIVE)
  /** Openings [u, sill, wide, high, kind, back, deep, frame] on a face as places for `run`. */
  const on2=(f,list)=>list.map(([c,...q])=>[...f.at(c),...q])
  /** Stone posts and a crosspiece in windows [u, sill, wide, high, posts, cross]. */
  const cross=(f,list,deep=.45)=>loose(PALE,PLAIN,()=>{for(const [c,y,w,h,posts=1,bar=1] of list){for(let i=1;i<=posts;i++){const v=c-w/2+w*i/(posts+1);block(f,v-.07,v+.07,y,y+h,-deep+.16,-deep)}if(bar)block(f,c-w/2,c+w/2,y+h*.62,y+h*.62+.14,-deep+.15,-deep)}})
  /** A wall along one face; tops [[u, y] ...]. */
  const side=(f,tops,o)=>run(tops.map(([c,y])=>[...f.at(c),y]),{reach:(o.thick||1)+.4,...o,ops:on2(f,o.ops||[])})
  /** A frieze of small arches on brackets under the parapet. */
  const frieze=(f,a,b,y,top,out=.32)=>{const n=Math.round((b-a)/1.02),w=(b-a)/n,g=F(f.at(0,out),f.at(f.long,out)),low=[];for(let i=0;i<n;i++){const c=a+w*i;low.push([c,y],[c+.24,y]);for(let j=1;j<6;j++){const t=j/6;low.push([c+.24+(w-.24)*t,y+.34*Math.sin(Math.PI*t)])}}low.push([b,y])
    u({ink:OLD[1],kind:RUBBLE},()=>{front(k,g,[...low,[b,top],[a,top]]);for(let i=1;i<low.length;i++){const p=(q,o)=>spot(f,q[0],o,q[1]);k.quad(p(low[i-1],0),p(low[i],0),p(low[i],out),p(low[i-1],out))}k.quad(spot(f,a,out,top),spot(f,b,out,top),spot(f,b,-.05,top),spot(f,a,-.05,top))})
    loose(PALE,PLAIN,()=>{for(let i=0;i<=n;i++){const c=Math.min(b-.24,a+w*i);block(f,c,c+.24,y-.24,y+.04,out);block(f,c,c+.24,y-.5,y-.24,out*.55)}})}
  /** Ground of rock between the rim of a cliff and a wall. */
  const shelf=(rim,inner)=>u({ink:ROCKS,kind:ROCK},()=>{for(let i=1;i<rim.length;i++){const p=([x,z,y])=>[x,y,z];k.quad(p(rim[i-1]),p(rim[i]),p(inner[i]),p(inner[i-1]))}})
  const dark='dark'

  item(['Upper castle','Oberburg'],['The oldest part, on a steep rock: the houses of the margraves stood here behind walls up to three metres thick. A frieze of small arches carries the parapet. Today a wooden path runs along the top.','Der älteste Teil auf einem steilen Felsen: Hinter bis zu drei Meter dicken Mauern standen hier die Wohnbauten der Markgrafen. Ein Rundbogenfries trägt die Brüstung, über die heute ein Weg führt.'],()=>{
    const N=F([20.8,-13.2],[6.6,-5.7]),A=F([5.1,-3.4],[8.3,.6]),K=F([8.3,.6],[6.2,3.6]),W=F([6.4,4.7],[14.4,11.9]),S=F([15.8,12.1],[25.8,6.3])
    run([[23.8,-9.4,27.6],[20.8,-13.2,27.7],[6.6,-5.7,27.7],[5.4,-4.7,28],[5.1,-3.4,28.1],[8.3,.6,28.1],[6.2,3.6,27.9],[6.4,4.7,27.8],[14.4,11.9,27.8],[15.8,12.1,27.7],[25.8,6.3,27.6]],{thick:1.8,foot:2,base:[(x,z)=>z<-4?12.6:x>16?20.6:8,16.6],rag:.08,share:.62,ops:[
      ...on2(N,[[6,21.4,.6,.9,'rect',dark],[11,24.2,.7,1,'rect',dark]]),...on2(A,[[3.2,25.4,.6,.95,'rect',dark],[3,22.2,1.1,1.1,'rect',dark],[3,18.2,.8,.85,'rect',dark],[2.9,12.4,1.35,2.2,'segment',dark,1.4]]),
      ...on2(W,[[4.6,23.9,1.05,1.05,'rect',dark],[8.3,23.9,1.05,1.05,'rect',dark],[2.2,19.4,.35,.5,'rect',dark],[6,17.2,.3,.45,'rect',dark],[9.2,20.4,.3,.45,'rect',dark]]),...on2(S,[[4.6,23.6,.95,1.05,'rect',dark],[8,22.8,.8,1.2,'segment',dark]])]})
    cross(A,[[3,22.2,1.1,1.1,1,0]],.1);cross(W,[[4.6,23.9,1.05,1.05,1,0],[8.3,23.9,1.05,1.05,1,0]],.1);frieze(A,.2,A.long-.1,25.9,27.2);frieze(W,.2,W.long-.1,25.5,26.8);frieze(N,.5,N.long-.2,25.6,26.8)
    // The court of the upper castle with what is left of its houses.
    grass([[23,-9],[20.4,-11.4],[7.6,-4.6],[7.4,-3.6],[10,-.2],[16,-.2],[25,-.2],[28,3],[24,4.6],[22,-2]],17.6);grass([[22.6,-9.6],[28,-4],[31,-4],[32.4,6],[26,5.6],[16,10.4],[14.4,9.4],[16,0]],17.65);flags([[10,-.4],[8.4,3.6],[15,9.8],[17.4,8.6],[17.4,-.4]],16.7,'#a8988b',COBBLE)
    run([[16.2,-.2,21.6],[14,-3.2,24.4],[12.4,-5.2,24.8]],{thick:.8,foot:15,base:[16.6,17.4],rag:.4,ops:[[13.8,-3.6,21.3,1,1.5,'rect']]});run([[12.6,3.6,19.6],[16.2,-.2,21.8]],{thick:.8,foot:15,base:[16.6,16.6],rag:.4});run([[17.4,9,19],[17.6,3.4,18.4]],{thick:.7,foot:15,base:[17.4,16.6],rag:.35})
    // Broken walls and a terrace on the southern side.
    run([[14.8,12.3,22.6],[15.6,14,22],[17,13.6,20.4],[17.4,12,23.4]],{thick:.6,foot:4,base:[8,false],rag:.5});run([[17.2,12.4,21.6],[18.2,14,21.5],[24.4,14.2,21.4],[28.8,13.1,22]],{thick:.8,foot:10,base:[(x,z)=>x<20?9:16,20.8],rag:.25,ops:[]});grass([[15.6,12],[18.6,13.6],[24.4,13.8],[28.6,12.7],[26.4,6.6],[25.4,6.8]],21)
  })

  item(['Shield wall and keep','Schildmauer und Bergfried'],['Towards the mountain, where an attack was most likely, stands a wall three metres thick beside a square tower. Its platform looks over the Oos valley and the plain of the Rhine.','Zum Berg hin, wo ein Angriff am ehesten drohte, steht eine drei Meter dicke Mauer neben einem viereckigen Turm. Von seiner Plattform sieht man über das Oostal und die Rheinebene.'],()=>{
    const T=[[23.9,-9.5],[28.3,-3.1],[34.1,-7.1],[29.7,-13.4]],o={thick:.55,rag:.02,share:.72,high:.46};run(T.map(q=>[...q,38.85]),{...o,closed:true,foot:12,base:[(x,z)=>x<29&&z>-9?17.4:19.6,37.7],ops:[[31.9,-10.25,29.4,.45,.9,'rect',dark],[26.8,-11.45,26,.4,.9,'rect',dark],[26.1,-6.3,30.6,.75,1.9,'segment',dark],[31.2,-5.1,34.5,.4,.9,'rect',dark]]});flags(T,37.8,'#c4b2a6')
    loose('#8b7d72',PLAIN,()=>{const f=F([26.6,-7.2],[28.6,-8.6]);block(f,0,2.2,37.8,38.9,.5,-.5)});B.flags(27.2,-5.2,38.8,6,['#f0c22e','#b3282d','#f0c22e'],250,2.2,1.4)
    run([[33,11.4,34],[36,10.3,34.1],[35.2,4,34.1],[33.4,-7,34.5]],{thick:.8,foot:14,base:[20.4,false],rag:.08,share:.72,high:.46});run([[30.4,-5.4,34.5],[31.7,3,34.1],[33,11.4,34]],{thick:1.2,foot:14,base:[(x,z)=>z>4?26.2:17.4,false],rag:.08});u({ink:'#b7a599',kind:RUBBLE},()=>k.lid([[31,-5.6],[32.2,3],[33.6,10.8],[35.4,10],[34.6,4],[32.8,-6.8]],34))
    run([[25.8,6.2,26.9],[29.2,13,27],[33,11.4,27]],{thick:.5,foot:14,base:[20.8,26.2],rag:.05,share:.72});run([[31.4,2.6,26.3],[26,5.6,26.3]],{thick:.5,foot:14,base:[17.4,false],rag:.05});flags([[26,6],[29.3,12.8],[33,11.2],[31.6,2.8]],26.2,'#c0ae9f');rail([[26.3,5.6,26.2],[31.3,2.8,26.2]])
    // Terrace outside, on the rock.
    const R=[[28.8,13.1,21.9],[34,13.2,21.8],[38.4,10.8,21.6],[38,4,21.6],[38.6,-6,21.6],[38.6,-12.2,21.6],[36.2,-16.2,21.6],[30.6,-14.4,21.5],[27.6,-13.2,21.5]];run(R,{thick:.6,foot:9,base:[(x,z)=>z>9?15:11,20.8],rag:.12,share:.6});grass([[28.6,12.8],[38,10.4],[37.6,4],[38.2,-12],[36,-15.8],[29.6,-13.6],[34,-7.1],[36,10],[33,11.4]],20.9)
  })

  item(['Rock of the castle','Burgfelsen'],['The castle stands on the slope below the Battert, a ridge of hard porphyry. Steps lead from the court up to the door of the upper castle.','Die Burg steht am Hang unter dem Battert, einem Rücken aus hartem Porphyr. Eine Treppe führt vom Hof zur Tür der Oberburg hinauf.'],()=>{
    const w=[[21,-15,14.6,0],[14,-11.6,14,0],[8.6,-9.2,14.2,.4],[4.6,-7.6,14,.4],[2.2,-5,12.6,-1],[1.2,-1.6,11.8,-1],[2.2,1.4,10.8,-1],[3.4,4.2,9.8,-1],[5.6,7.4,8.2,-1],[8.2,10.2,6,-1]],inner=[[20.6,-13,14.8],[14,-9.5,14.6],[9,-7,14.8],[5.8,-5,14.6],[5.2,-3.4,14],[7,-1,12.4],[8.4,.8,11.8],[6.4,4.4,10.6],[9,7.2,8.6],[11.6,9.6,6.4]]
    cliff(w,{seed:4,every:.62,rows:1.5,lean:.06,rough:1.3});shelf(w,inner);cliff([[1.8,-3,13.4,9],[2.6,-.6,13.8,9],[4.4,.4,12.8,9],[5.2,-1.6,14.6,9],[4,-3.6,14.8,9],[1.8,-3,13.4,9]],{seed:9,every:.7,rows:.6,rough:.8});u({ink:ROCKS,kind:ROCK},()=>k.lid([[1.8,-3],[2.6,-.6],[4.4,.4],[5.2,-1.6],[4,-3.6]],(x,z)=>13.4+(x-1.8)*.4))
    const s=[[17.6,15.6,12,-1],[21,16,13,-6],[24.6,15.4,16,-7],[29,14.2,17.5,-8],[34.4,14.2,17.5,-8],[39.2,11.4,17,-6],[39,4,15.4,6],[39.6,-6,15,8],[39.6,-12.6,15,7],[36.6,-17.2,15,5],[30.6,-15.6,15.4,3],[26,-14.6,15.4,1],[21,-15,14.6,0]],t=[[17.4,14,12.4],[20.8,14.2,13.6],[24.4,13.8,16.4],[28.8,12.8,18],[34,13,18],[38.2,10.8,17.6],[37.8,4,16],[38.4,-6,15.6],[38.4,-12,15.6],[36,-16,15.6],[30.6,-14.2,16],[27,-12.8,16],[22.4,-11.6,15]]
    cliff(s,{seed:21,every:.8,rows:2,lean:.07,rough:1.6});shelf(s,t)
    stairs([5.2,5.3],[10.8,10.3],1.2,11,5.8,3);stairs([6.6,1.6],[5.2,5],1.2,12.4,11,3);rail([[4.7,5.8,11],[10.3,10.8,5.8]]);rail([[5.8,1.4,12.4],[4.5,4.9,11]])
  })

  item(['Great hall, called Bernhard’s Building','Bernhardsbau'],['Margrave Bernhard I of Baden built it around 1400. Three storeys stood here, with the Knights’ Hall on the first floor; stone columns carried the ceilings. Fire gutted it at the end of the 16th century.','Markgraf Bernhard I. von Baden ließ ihn um 1400 errichten. Er hatte drei Geschosse mit dem Rittersaal im ersten Stock, Steinsäulen trugen die Decken. Ende des 16. Jahrhunderts brannte er aus.'],()=>{
    const E=F([9.2,25.2],[-9.3,.9]),S=F([-5.6,39.3],[9.4,25.6]),W=F([-27.3,13.8],[-5.6,39.3]),N=F([-9.3,.9],[-24.6,13]),q=(...l)=>l.map(v=>[...v,dark])
    // Towards the court: cross windows, pointed doors and the frieze.
    side(E,[[0,11.4],[3.4,11.5],[3.8,14.3],[11,14.4],[11.4,11.6],[13.4,10.7],[E.long,10.7]],{thick:2,foot:-3,base:[-.2,0],rag:.1,share:.82,inks:RED,ops:[[6.6,11.6,1,1.5,'rect'],[27.6,7.4,.6,.8],[24.4,4.7,1.2,2.3,'pointed'],[19.2,4.7,1.35,2.3],[13,4.4,1.7,2.7],[7.2,5,1.1,1.9,'segment'],[27,-.1,1,2,'pointed'],[23.8,-.1,1.05,2.05],[21,.8,.9,1.45],[17.6,-.1,1.5,2.7,'pointed'],[14,.5,1.7,1.7]].map(o=>[...o.slice(0,4),o[4]||'rect'])})
    cross(E,[[19.2,4.7,1.35,2.3],[13,4.4,1.7,2.7,1,0]]);frieze(E,11.8,E.long-.6,9.4,10.6);loose(PALE,PLAIN,()=>{for(const c of [23.2,24.2,25.2])block(E,c-.14,c+.14,2.7,3.05,.7)})
    // The high front above the valley.
    side(S,[[0,10.9],[S.long,10.9]],{thick:2.2,foot:-19,base:[-15.6,0],rag:0,share:.7,ops:[[6.6,6.3,2,2.2,'rect'],[17,6.3,1.9,2,'rect'],[6.7,2.7,1.7,1.7,'rect'],[17.3,2.7,1.3,1.3,'rect'],...q([13,1.6,1.6,.4,'rect'],[7.4,-1,.4,.6,'rect'],[14.3,-1.2,.45,.6,'rect'],[10.8,8,.5,.5,'rect'],[4,-6,.35,.6,'rect'],[12,-6.4,.35,.6,'rect'])]})
    side(S,[[0,22.4],[2.2,22.4],[3,21.4],[4.4,19.5],[5.6,18.6],[7.2,16.9],[8.8,15.8],[10.2,15.3],[12,14.7],[15.6,14.2],[S.long,14.1]],{thick:1,foot:10.4,base:[10.9,10.9],rag:.35,share:.7,ops:[[3.2,17.4,1.1,1.3,'rect'],[3.6,14.9,.7,.7,'rect',dark],[3.2,12.2,.95,1.4,'rect'],[6.1,12,1.25,1.5,'rect'],[10.8,11.9,1.8,1.6,'rect'],[14.5,11.9,1.9,1.6,'rect'],[17.4,11.7,1.5,1.6,'rect']]})
    cross(S,[[6.6,6.3,2,2.2,2],[17,6.3,1.9,2,1],[6.7,2.7,1.7,1.7,2,0],[17.3,2.7,1.3,1.3,1,0],[3.2,17.4,1.1,1.3,1,0],[10.8,11.9,1.8,1.6,2,0],[17.4,11.7,1.5,1.6,1,0]])
    side(W,[[0,10.8],[W.long,10.8]],{thick:2.5,foot:-19,base:[(x,z)=>Math.min(-9,ground(x-1,z+1)-.5),0],rag:0,share:.7,ops:[[14,4.9,1.3,2.2,'rect'],[22.6,5.9,1.4,2.3,'rect'],[30.6,5.4,1.4,2.3,'rect'],[22.6,.5,1.3,2.1,'rect'],[30.6,.5,1.3,1.8,'rect'],[6,.8,1,1.5,'rect'],...q([10,2.6,.4,.6,'rect'],[26.6,3,.4,.6,'rect'],[27.4,-4,.4,.6,'rect'])]})
    side(W,[[0,9.9],[2,11.4],[3,14],[4,14.6],[16.4,14.4],[17,12.4],[17.6,11.2],[20.4,11.4],[21.2,13.8],[22.4,15.4],[23.6,15.3],[24,12.4],[24.8,12.6],[25.2,15.6],[27.6,16.2],[29,15.4],[30.2,18.8],[31.6,20.2],[33.4,22.2]],{thick:.95,foot:10.4,base:[10.8,10.8],rag:.3,share:.7,ops:[[4.2,11.7,1.3,1.4,'rect'],[8.4,11.7,1.5,1.5,'rect'],[13.4,11.4,.6,.95,'segment'],[23,12.3,.7,1,'rect'],[26.6,12.4,1.2,1.3,'rect'],[28.6,12.2,1.1,1,'rect'],[31,12.4,1,1.1,'rect']]})
    cross(W,[[14,4.9,1.3,2.2],[22.6,5.9,1.4,2.3],[30.6,5.4,1.4,2.3],[22.6,.5,1.3,2.1],[30.6,.5,1.3,1.8,1,0],[4.2,11.7,1.3,1.4,2,0],[26.6,12.4,1.2,1.3,1,0]])
    run([[-20,24.4,14.6],[-17.6,27.7,14.5],[-15.6,26.2,14.4],[-17.9,22.9,14.6]],{closed:true,thick:.5,foot:-18,base:[-14.6,9],rag:.12,ops:[[-18.8,26.05,10.2,.5,.9,'rect',dark],[-18.8,26.05,2,.4,.7,'rect',dark]]})
    // Towards the small court in the west, with the great fireplace inside.
    side(N,[[0,10.7],[1.8,10.7],[2.6,13.4],[5,13.7],[8,13.5],[10,12.9],[12,11.8],[14,11],[N.long,10.6]],{thick:2,foot:-3,base:[-.4,0],rag:.3,share:.75,ops:[[4,4.5,1.6,2.3,'pointed'],[9.6,5.2,.95,1.6,'rect'],[9.4,-.1,.9,1.9,'rect'],[15,-.1,1.4,2.3,'segment'],[14.6,4.6,.8,1.5,'segment']]});const i=F(N.at(7.9,-2),N.at(4.4,-2));plainHood(i)
    function plainHood(f){u({ink:RED[1],kind:RUBBLE},()=>k.solid([f.at(0,.05),f.at(f.long,.05),f.at(f.long,1),f.at(0,1)].reverse(),.1,.9));loose(PALE,PLAIN,()=>{for(const s of [0,1])block(f,s*(f.long-.35),s*(f.long-.35)+.35,3.2,7.4,.75);block(f,0,f.long,7.1,7.5,.95);block(f,0,f.long,3,3.25,.85)})}
    // Floor, feet of the columns, and the one shaft that is left.
    const floor=[[-24.4,13.6],[-5.7,35.9],[6.4,25.1],[-9.6,3.9]];u({ink:SAND,kind:PLASTER},()=>k.lid(floor,.12));for(const [x,z,w,l] of [[-17.4,15.4,2.6,3.4],[-7.2,8.4,2.2,3.6],[-1.6,20.4,3.4,4],[-12.4,23,1.2,2.6]])grass(Array.from({length:16},(_,i)=>{const t=-i*.3927,q=1+.12*chance(i,x),a=Math.cos(t)*w*q,c=Math.sin(t)*l*q;return [x+a*.8+c*.6,z-a*.6+c*.8]}),.15)
    for(const [x,z] of [[-7.3,17],[-11.5,21.1]])run(round(x,z,.95,315,-45,.65,4),{closed:true,thick:.32,foot:-.4,base:[.1,.2],rag:.02,high:.27,wide:.5,share:1});loose('#a6877a',PLAIN,()=>{k.cone(-13,14.2,.62,.5,.1,.5,10);k.cone(-13,14.2,.42,.38,.5,2.4,12);k.cone(-13,14.2,.4,.66,2.4,2.9,10)});loose('#9a7a58',PLAIN,()=>{for(const [x,z,t] of [[-10.6,28.4,40],[-9.4,28,44]]){const f=F([x,z],[x+Math.cos(t/57)*2.4,z+Math.sin(t/57)*2.4]);block(f,0,2.4,.42,.5,.22,-.22);for(const c of [.3,2])block(f,c,c+.1,.1,.42,.2,-.2)}})
  })

  item(['Jacob’s Building with the chapel','Jakobsbau mit Kapelle'],['Margrave Jacob I, who ruled from 1431, filled the gap between the great hall and the rock and altered the chapel that stood here. The rooms lie on several levels above the steep slope.','Markgraf Jakob I., der seit 1431 regierte, füllte die Lücke zwischen Bernhardsbau und Felsen und baute die Kapelle um, die hier stand. Die Räume liegen auf mehreren Ebenen über dem Steilhang.'],()=>{
    run([[10,10.6,13.7],[3.4,14.8,13.7]],{thick:1,foot:-1,base:[-.2,1.6],rag:.1,ops:[[7.6,12.2,-.1,1.3,2.3,'segment'],[5,13.8,9.4,.9,1.4,'segment'],[8,11.9,9.2,.8,1.2,'rect']]})
    run([[9.4,25.4,7.6],[12,24.1,7.1],[14,23.1,6.9],[14.6,22.8,9.4],[17,21.5,10.2],[17.4,21.3,8.1],[18.4,20.8,10.4],[19.6,20.2,12.3],[20.8,19.5,11.4]],{thick:1,foot:-15,base:[(x,z)=>ground(x,z+2)-1,1.7],rag:.3,share:.66,ops:[[11.6,24.3,3.6,1,1.4,'rect'],[15.6,22.3,6.6,1.1,1.2,'rect'],[13.6,23.3,-1.4,.8,1.2,'rect',dark],[18.6,20.7,5,.7,1.4,'segment',dark],[16.6,21.7,2.6,.9,1.3,'rect',dark]]})
    run([[20.4,19.6,11.2],[17.2,14.4,13.1]],{thick:.8,foot:-4,base:[8,1.8],rag:.4,ops:[[19,17.4,8.4,.8,1.2,'rect']]});run([[10.4,14,10.6],[11.6,17,10.5],[16.4,15,10.9],[15.2,12,12.6]],{closed:true,thick:.8,foot:-1,base:[1.7,8],rag:.35,ops:[[13.8,16.1,1.8,1.1,2,'segment',dark],[12.8,16.5,6.4,.8,1.1,'rect',dark],[11,15.6,5.8,.7,1.1,'rect',dark]]});flags([[11.2,14.2],[12,16.2],[15.6,14.8],[14.8,12.8]],8.2)
    run([[12,24.2,6.9],[13.8,28.9,6.7],[15,28.4,4.6],[18.5,26.9,3.6],[18.2,25.8,4.8],[16.8,22.3,6.2]],{thick:.85,foot:-18,base:[(x,z)=>ground(x,z+1)-1,-1.2],rag:.4,share:.66,ops:[[14.8,28.5,-1,.9,1.3,'rect'],[17.2,27.5,-1,.9,1.3,'rect'],[14.8,28.5,-5.4,.8,1.2,'rect',dark],[17.2,27.5,-5.4,.8,1.2,'rect',dark],[17.8,24.8,-.6,.8,1.3,'rect',dark]]});flags([[12.8,24.4],[14.2,28],[17.8,26.6],[16.6,22.8]],-1.3)
    flags([[5,14.6],[10,11.4],[12,16.6],[17,15],[19.8,19.4],[9.8,24.2]],1.7,'#bdaa9b',COBBLE);stairs([6.2,16.2],[9.6,20.6],1.1,5.4,1.8,1);u({ink:ROCKS,kind:ROCK},()=>k.lid([[8.4,9.4],[10.4,14],[15.4,12.2],[13,10]],(x,z)=>7.4-(z-9)*.3))
  })

  item(['Outer court and gates','Vorhof und Tore'],['The way up passes two pointed arches with the arms of Baden, then a third gate below the wall of the court.','Der Aufgang führt durch zwei Spitzbogentore mit dem badischen Wappen und durch ein drittes Tor unter der Hofmauer.'],()=>{
    const A=F([-10.6,-8.2],[-25,2.2]),T=F([-25,2.2],[-20.2,8.7]),g=[(x,z)=>ground(x-1,z-1)-.5,-.4]
    side(A,[[0,1.4],[9,1.6],[11,2.2],[12.4,3.8],[13.4,4.9],[16.6,5.1],[17.2,8.6],[A.long,8.8]],{thick:1.1,foot:-13,base:g,rag:.2,share:.66});side(T,[[0,8.8],[1,10.2],[3,11.3],[5,11.6],[6,10.4],[T.long,9.8]],{thick:1.2,foot:-13,base:[-9.4,-.4],rag:.35,ops:[[2.8,4.6,1.5,1.6,'rect'],[4.6,-1.2,1.1,1.3,'rect',dark]]});cross(T,[[2.8,4.6,1.5,1.6,2]])
    run([[-8.8,-4.6,.9],[-10.6,-8.2,1]],{thick:.7,foot:-7,base:[-1,-.4],rag:.15});run([[-11.6,-4,1],[-8.8,-4.6,.9]],{thick:.7,foot:-3,base:[-.4,-.4],rag:.15})
    // Third gate.
    const G=F([-22.4,-8.2],[-18.4,-2.4]);side(G,[[0,.1],[G.long,-.2]],{thick:1.2,foot:-13,base:[-9.6,-9.6],rag:.12,ops:[[3.4,-8.6,2.7,3.7,'round'],...[1.4,2.5,3.6,4.7].map(c=>[c,-1.7,.5,.7,'rect'])]})
    // The outer gate house with its two arches.
    const O=F([-42.2,4.6],[-40.3,10.3]),I=F([-35.6,8.4],[-36.9,3]);side(O,[[0,-6.6],[O.long,-6.9]],{thick:1,foot:-18,base:[-14.6,-14],rag:.1,inks:RED,ops:[[2.8,-14,3.1,4.6,'pointed']]});side(I,[[0,-6.8],[I.long,-6.8]],{thick:.9,foot:-17,base:[-13.4,-13.4],rag:.1,inks:RED,ops:[[2.6,-13.2,2.7,4,'pointed']]});loose('#b9a48f',PLAIN,()=>{block(O,2.35,3.25,-8.9,-7.6,.12);block(O,2.5,3.1,-8.1,-7.3,.2)})
    run([[-40.3,10.3,-6.9],[-35.6,8.4,-7],[-31.6,11.4,-5.8],[-27.4,13.9,-4.4]],{thick:.8,foot:-18,base:[(x,z)=>ground(x,z+1)-.6,(x,z)=>ground(x+1,z-1)-.4],rag:.25,ops:[[-37.8,9.3,-11,.5,1.4,'rect',dark]]});run([[-36.8,2.2,-5],[-34.4,.6,-6],[-33,-.2,-3],[-29,-2.8,-2],[-25,-5.4,-1.8],[-22.2,-7.4,-1.6]],{thick:.8,foot:-15,base:[-10.8,-10.6],rag:.25,ops:[[-30.6,-1.8,-6.4,.9,1.2,'rect'],[-26.4,-4.5,-6.4,.9,1.2,'rect']]})
    // North court: a stepped gable, a wall with an arch over the way, the outer walls.
    const st=[[0,-1.5],[1.7,-1.5],[1.75,.9],[2.7,.9],[2.75,2.1],[3.9,2.1],[3.95,3.9],[4.9,3.9],[4.95,4.7],[8,4.7],[8.05,3.4],[9,3.4],[9.05,2.3],[10.4,2.3],[10.45,.8],[12.8,.6]],Y=F([-14.8,-28.8],[-6,-19.3]);side(Y,st,{thick:.8,foot:-14,base:[-10,-7],rag:.08,ops:[[5,.6,.6,.9,'segment'],[7.8,.6,.6,.9,'segment'],[3.4,-4.6,.8,1.1,'rect',dark]]})
    run([[-6,-19.3,.6],[-3.4,-17,.7],[.6,-13.4,1.6]],{thick:.9,foot:-9,base:[-6,-5],rag:.2,ops:[[-3.2,-16.8,-4.6,2.6,3.5,'round']]});run([[-4.8,-35.8,1],[-6.6,-34.6,-1.7],[-8.6,-33.1,-3.9],[-9.6,-32.4,-4.6],[-12.6,-30.4,-4.7],[-13,-30.1,-1.6],[-14.9,-28.8,.8]],{thick:.9,foot:-16,base:[(x,z)=>ground(x-1,z-1)-.5,-8.4],rag:.4})
    run([[7.6,-21.4,4.2],[5.6,-23.8,4],[4.4,-25.2,2.2],[3.6,-26.2,4.1],[.8,-29.4,4.2],[-1.6,-32.2,3],[-3,-33.8,1.2],[-4.8,-35.8,.9]],{thick:.9,foot:-12,base:[(x,z)=>ground(x+1,z-1)-.5,-7],rag:.4,ops:[[2.2,-27.8,1,.8,1,'rect'],[-.4,-30.8,-1.6,.8,1.2,'rect'],[5,-24.5,-1,.7,1,'rect',dark]]})
  })

  item(['Restaurant in the lower ward','Gaststätte in der Vorburg'],['Visitors have been served among the ruins since the early 19th century. The buildings of today have flat roofs, stepped gables and red window frames.','Seit dem frühen 19. Jahrhundert werden zwischen den Ruinen Gäste bewirtet. Die heutigen Häuser haben flache Dächer, Treppengiebel und rote Fensterrahmen.'],()=>{
    const win=(f,cs,y,w,h)=>cs.flatMap(c=>B.pane(f,c,y,w,h,{trim:'#a8483a'})),walls=(ring,y1,y0,ink,kind,ops={})=>{ring.forEach((a,i)=>{const f=F(a,ring[(i+1)%ring.length]);B.wall(f,y1,ops[i]?ops[i](f):[],{ink,kind,y0})})}
    const L=[[-41.4,-11.2],[-37.6,-5.2],[-25.6,-15],[-20.4,-20.6],[-17.2,-25.2],[-21.9,-29.6]];walls(L,-6.2,-16,'#b7a596',RUBBLE,{5:f=>win(f,[2.6,5.4,8.2,11,13.8,16.6,19.4,22.2,25],-9.6,1.1,1.5),1:f=>win(f,[2,4.6,7.2,9.8,12.4],-9.6,1.5,2.4)});u({ink:'#6b7274',kind:PLAIN,loose:'roof'},()=>k.solid(B.grow(L,.35),-6.3,-6))
    loose('#5a6163',PLAIN,()=>{const f=F(L[0],L[5]);for(let c=.8;c<f.long;c+=1.1){const q=f.at(c),n=[q[0]+f.n[0]*6.2,q[1]+f.n[1]*6.2];k.beam([q[0],-5.98,q[1]],[n[0],-5.98,n[1]],.05)}})
    const G=[[-26.2,-14.2],[-21.7,-8.1],[-6.4,-19.3],[-11.2,-26],[-17.2,-20.7],[-20.8,-20.3],[-21.8,-17.4]];walls(G,-.25,-11,'#cda294',PLASTER,{0:f=>[-3.1,-6,-8.9].flatMap(y=>win(f,[2.2,5.2],y,1.2,1.3)),6:f=>[-3.4,-6.6].flatMap(y=>win(f,[2.6],y,1.1,1.6)),5:f=>win(f,[1.6],-4,.9,1.4)});u({ink:'#75857a',kind:PLAIN,loose:'roof'},()=>k.solid(B.grow(G,.4),-.35,0));loose('#4d5552',PLAIN,()=>{const r=B.grow(G,.42);r.forEach((a,i)=>{const f=F(a,r[(i+1)%r.length]);block(f,0,f.long,-.35,.12,.04,-.4)});for(const [x,z] of [[-19,-17],[-16,-14.6],[-12.6,-17.4],[-14.4,-20.2],[-22,-13.4]])k.cone(x,z,.25,.25,0,.35,6)})
    B.house([[-46.2,-5.4],[-41.6,4.4],[-36.3,1.9],[-41.2,-9.4]],-6.2,[[-43.9,-.5],[-38.8,-3.8],-3],{gables:{0:'steps',2:'steps'},over:.1,ink:'#b9a797',kind:RUBBLE,y0:-17,roofInk:'#6f8580',steps:[.62,.62],ops:{0:f=>win(f,[5.4],-6.2,.7,1.3).concat(win(f,[3,7.8],-9.6,1.1,1.6)),2:f=>win(f,[6],-6.2,.7,1.2)}})
    const t=round(-47.6,-5.8,2.35,360,0,-6);run(t,{closed:true,thick:.5,foot:-18,base:[-15.4,false],rag:.02,ops:[[...on(-47.6,-5.8,2.35,240),-9.4,.6,1,'rect',dark],[...on(-47.6,-5.8,2.35,310),-9.4,.6,1,'rect',dark]]});loose('#7f8d8b',PLAIN,()=>k.cone(-47.6,-5.8,2.7,.1,-6,-5.2,20))
    const H=[[-9.6,-27],[-6.4,-21.4],[1,-26.6],[-3.6,-32]];walls(H,-2.3,-11,'#8c8078',PLASTER,{0:f=>win(f,[2,4.4],-5.4,1,1.2)});u({ink:'#5e6a6c',kind:PLAIN,loose:'roof'},()=>k.solid(B.grow(H,.3),-2.4,-2.1))
    const D=[[-63,-25.4],[-59.6,-22.4],[-52.8,-29.2],[-56.4,-33.2]];walls(D,-13.4,-22,'#8f7a66',PLASTER);u({ink:'#a9a49a',kind:PLAIN,loose:'roof'},()=>k.solid(B.grow(D,.3),-13.5,-13.2))
    // Tables in the yard between the houses.
    loose('#cfc8bc',PLAIN,()=>{for(const [x,z] of [[-35,-3.6],[-32.4,-6],[-30,-8.2],[-27.4,-10.4],[-33.4,-2.6],[-30.6,-4.8]]){k.cone(x,z,.6,.6,-9.7,-9.62,10);k.cone(x,z,.05,.05,-10.4,-9.7,5)}})
  })

  // The well in the court.
  item(['Court of the lower castle','Hof der Unterburg'],['The hall and the rock of the upper castle stand around the court. The well has a low stone rim.','Saalbau und Fels der Oberburg umgeben den Hof der Unterburg. Der Brunnen hat einen niedrigen Steinkranz.'],()=>{u({ink:SAND,kind:PLASTER},()=>k.lid(YARD,-.2));grass([[-19.4,3],[-19.8,7.6],[-11.6,1.6],[-12.4,-1.8]],-.16);grass([[-1.2,-6.6],[-4.4,-10.6],[-4.8,-8.4],[-2.6,-3],[-.8,-2.4]],-.16);run(round(-1.6,1.4,1.05,360,0,.75,16),{closed:true,thick:.32,foot:-1,base:[-.2,.3],rag:.02,high:.26,wide:.5,share:1})})
  const inks=['#4d6635','#5c7340','#435b2f','#677c46'],ink=()=>inks[Math.floor(k.roll()*4)];for(const [x,z,h,y] of TREES)p.tree(x,z,{kind:'round',h,ink:ink(),...y?{y}:{}})
  // Beech wood on all slopes.
  const taken=TREES.map(t=>[t[0],t[1]]),keep=[HALL,COURT,ROAD,DRIVE,[[-48,-6],[-42,5],[-27,14],[-20,8],[8,-21],[-5,-36],[-23,-30]],[[4,-9],[1,2],[10,26],[14,30],[21,20],[40,12],[41,-14],[36,-18]]]
  for(let i=0;i<900;i++){const x=-70+k.roll()*118,z=-46+k.roll()*94,near=Math.min(...keep.map(r=>within(r,x,z)?0:apartFrom(r,x,z,true)));if(near<2.6||taken.some(([a,b])=>Math.hypot(x-a,z-b)<5.4))continue;taken.push([x,z]);p.tree(x,z,{kind:'round',h:near<6?6+k.roll()*5:12+k.roll()*9,ink:ink()})}
  for(const [x,z,t,coat,y] of [[-6,-3,40,'#8a5a4a'],[-5.2,-2.4,220,'#5a5f7a'],[-8,14,300,'#a04a40',.12],[-3,27,20,'#4f6a86',.12],[29,-7,120,'#6d5a4a',37.8],[31.4,-9,200,'#e0dccf',37.8],[28.6,9,250,'#7a5f86',26.2],[-38.6,6.6,240,'#4a5f4a'],[-50,2,60,'#8a5a4a'],[-31,-7,120,'#a08a5a']])p.person(x,z,t,{coat,...y!==undefined&&{y}})
}

export const castle=surveyed({
  id:'hohenbaden',office:'bw',name:['Hohenbaden Castle','Burg Hohenbaden'],place:['above Baden-Baden','über Baden-Baden'],spot:[8.24432,48.776532],zero:434,survey:250,reach:250,park:110,sun:[215,40],
  stages:[[2024,['Today','Heute'],['The ruin, burnt out at the end of the 16th century.','Die Ende des 16. Jahrhunderts ausgebrannte Ruine.']]],
  home:[[2,3,4],215,26,135],mini:{view:[[-4,2,4],215,22,150],foot:-24},
  sights:[
    [['Hall above the valley','Saalbau über dem Tal'],[-6,3,28],190,12,70],
    [['Inside the great hall','Im Bernhardsbau'],[-8,5,20],20,34,34],
    [['Court and upper castle','Hof und Oberburg'],[2,8,2],275,12,44],
    [['Shield wall and keep','Schildmauer und Bergfried'],[33,22,-2],80,16,56],
    [['Upper castle from above','Oberburg von oben'],[22,20,-1],215,48,48],
    [['Jacob’s Building','Jakobsbau'],[13,6,19],165,30,42],
    [['Gates and restaurant','Tore und Gaststätte'],[-32,-8,-4],245,22,58],
    [['The whole castle','Die ganze Burg'],[-2,0,0],150,40,150]],
  story:[
    ['Hermann II, who called himself margrave of Baden from 1112, probably built the upper castle on the rock. His family later gave its name to a whole state. In the 13th century the shield wall beside the keep was made higher.','Hermann II., der sich seit 1112 Markgraf von Baden nannte, baute wahrscheinlich die Oberburg auf dem Felsen. Nach seinem Haus hieß später ein ganzes Land. Im 13. Jahrhundert wurde die Schildmauer neben dem Bergfried erhöht.'],
    ['Around 1400 Margrave Bernhard I added the lower castle. Its great hall was among the largest residential buildings in castles of its time, with cellars, a wine press and a Knights’ Hall with fireplaces. His son Jacob I filled the gap towards the rock.','Um 1400 fügte Markgraf Bernhard I. die Unterburg an. Ihr Bernhardsbau gehörte zu den größten Wohnbauten auf Burgen seiner Zeit, mit Kellern, Kelter und einem Rittersaal mit Kaminen. Sein Sohn Jakob I. füllte die Lücke zum Felsen.'],
    ['In 1479 the court moved to the New Palace above the town. The old castle served widows of the family, until a fire, perhaps after a stroke of lightning, burnt it out at the end of the 16th century.','1479 zog der Hof in das Neue Schloss über der Stadt. Die alte Burg diente noch als Witwensitz, bis ein Brand, vielleicht nach einem Blitzschlag, sie Ende des 16. Jahrhunderts zerstörte.'],
    ['When Baden-Baden became a famous spa in the 19th century, guests discovered the ruin as a place for outings. Today the state of Baden-Württemberg looks after it.','Als Baden-Baden im 19. Jahrhundert ein berühmtes Bad wurde, entdeckten die Gäste die Ruine als Ausflugsziel. Heute betreut sie das Land Baden-Württemberg.']],
  about:['Every wall and tower is drawn by hand after photographs from the ground and from the air and after an old ground plan; outlines and heights come from the elevation models and the aerial picture of the state survey. The stones are drawn one by one, but not each at its real size. The scaffolding that stood around the hall in 2020 is left out. Estimated: windows on sides that no photograph shows closely, the ground inside the upper castle, which trees hide, and the shape of the rocks below the shield wall.','Jede Mauer und jeder Turm ist nach Fotografien vom Boden und aus der Luft und nach einem alten Grundriss von Hand gezeichnet, Umrisse und Höhen stammen aus den Höhenmodellen und dem Luftbild der Landesvermessung. Die Steine sind einzeln gezeichnet, aber nicht jeder in seiner wirklichen Größe. Das Gerüst, das 2020 am Bernhardsbau stand, ist weggelassen. Geschätzt sind Fenster an Seiten, die keine Fotografie nah zeigt, der von Bäumen verdeckte Boden der Oberburg und die Form der Felsen unter der Schildmauer.'],
  sources:[['State Palaces and Gardens of Baden-Württemberg: Hohenbaden Old Castle','https://www.altes-schlosshohenbaden.de/en/castle'],['burgen-web.de: Hohenbaden (PDF)','https://www.burgen-web.de/hohenbaden.pdf'],['alleburgen.de: Hohenbaden','https://www.alleburgen.de/bd.php?id=10616']],
  fields:0,soil:{uGrass:'#5f7440',uDry:'#7f8150',uSoil:'#8d7a66',uRock:'#9a8d82',uTree:'#435f36'},
  level:[[HALL,-.6],[YARD,-.7],[COURT,(x,z,y)=>Math.max(-1.6,Math.min(1.2,y))-.1],[[[8,-6],[4,0],[9,9],[15,12],[28,12],[37,10],[38,-12],[35,-15],[27,-13],[20,-12]],(x,z,y)=>Math.min(y,13)]],
  clear:(x,z)=>x>-66&&x<42&&z>-40&&z<44,
  look:{loose:true,wall:['#e6e0d4',6],roof:['#8d5a46',4],openings:(k,ground,data)=>{for(const b of data){const [x,z]=b.foot[0]?.[0]||[b.points[0][0],b.points[0][2]];if(x>-70&&x<50&&z>-45&&z<48)b.skip=true}return []}},more
})
