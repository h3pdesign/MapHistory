import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {keeps} from './keeps.js'
import {arc,area,ASHLAR,frame,grow,LEAVES,PAVING,PLAIN,rect,RUBBLE,SLATE,TILES,WATER} from './kit.js'

// Arundel Castle in Sussex, drawn over the Environment Agency's laser scan, which gives walls, towers, roofs and ground; windows after
// photographs from the air and the ground. Level 0 lies 28 m above the sea, in the quadrangle.
const STONE='#b7ae98',FLINT='#8f8b80',TRIM='#d2c7a9',OLD='#aba38f',LEAD='#a2a9ae',BLUE='#6d7480',D='dark'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,stack,flag}=isles(k,ground,{stone:STONE,trim:TRIM,roof:BLUE}),{loose,block,saddle,arch}=m,u=k.using
  const {around,mull,lancet,loop,door,body,turret,curtain,passage,sidesOf}=keeps(k,m,{trim:TRIM,lead:LEAD,crest:{breast:.6,high:.7,merlon:1.25,gap:.7,thick:.42,cope:TRIM}})
  const lid=[LEAD,PLAIN],pair=(w=.55,h=2.6)=>lancet(2,h,w,{bars:[1,2,TRIM]}),sq=mull(2,.5,1.2),tall=lancet(2,3.8,.75,{bars:[1,3,TRIM],frame:[TRIM,.2]}),three=lancet(3,2,.42),one=lancet(1,1.4,.45),slit=loop(1.5,{w:.2})
  /** A round tower with a corbelled crown. */
  const drum=(x,z,r,y0,y1,{open=[],out=.9,crown=true,wide=.5,cut=true}={})=>{
    const n=Math.max(18,Math.round(r*5)),o=arc(x,z,r,0,360,n);k.solid(o,y0,y1,{out,top:lid,openings:open});const c=crown?arc(x,z,r+wide,0,360,n):o
    if(crown){k.band(o,0,k.lengthOf(o,true),0,wide,y1-.7,y1+.02,{closed:true});loose(TRIM,PLAIN,()=>{const q=Math.round(r*5);for(let i=0;i<q;i++){const a=i/q*6.2832,s=Math.sin(a),e=-Math.cos(a);for(const [h,w] of [[1.3,.34],[1,.6]])k.beam([x+s*(r-.1),y1-h,z+e*(r-.1)],[x+s*(r+wide*w*1.5),y1-h,z+e*(r+wide*w*1.5)],.24,.36)}})}
    if(cut)k.parapet(c,y1,{breast:.75,high:.8,merlon:1.4,gap:.8,thick:.45,loops:false})
  }
  const around360=(ys,as,win=['slit',.2,1.6,.7,D])=>ys.flatMap((y,j)=>as.map((a,i)=>[a+(i+j)%2*22,y,...win]))
  const tower=(x,z,w,d,deg,y0,y1,wins=[],o={})=>{const r=rect(frame(x,z,deg),w,d),R=area(r)<0?[...r].reverse():r;body(R,y0,y1,around(R,wins,o.by),{courses:[y1-.3],c:{breast:.55,high:.7,merlon:1,gap:.6},...o});return R}
  const chimneys=list=>{for(const [x,z,y,h=4.6,t=40] of list)stack(x,z,t,1.15,y,y+h)}
  u({ink:STONE,kind:ASHLAR},()=>{
    /* ---- Rings of the house ---- */
    const N=[[8.6,-36.6],[19.4,-36.4],[19.8,-32.6],[24,-32],[25.8,-24.6],[29.8,-19.4],[31.4,-16],[35.4,-15.6],[37.2,-7.6],[41,-1],[44.6,4],[49.4,9.4],[54.6,14.4],[59.6,16.6],[62.4,21],[64.4,28.4],[57.6,34],[46.8,26.6],[43.6,20.8],[41.6,18],[38.2,13.6],[34.4,9.4],[29.8,3.2],[25.6,-1.4],[20.8,-5.4],[17.6,-9.8],[14,-15],[13.4,-20.4],[9.2,-29]]
    const E=[[57.8,34.6],[65.4,28.6],[68.6,34.6],[69,38.6],[61.8,43.8],[58,39.4]],F=[[46.8,26.6],[57.6,34],[58,39.4],[61.8,43.8],[49.4,55.2],[44,56],[41.4,45],[41.2,36],[39.8,30]]
    const S=[[27.2,38.6],[34,32.4],[39.2,31.2],[41.2,36],[41.4,45],[34.4,49.8],[28.6,41.6]],L=[[23.6,42.4],[28.6,41.6],[34.4,49.8],[44,56],[38,64.4],[33,68],[28.6,69.6],[19,66.4],[14.6,60.6],[22.6,51]]
    const B=[[-11.8,32.2],[-1.6,28.4],[6.6,37],[10.4,39.8],[16.4,40.6],[17.8,45],[21.8,50],[23.8,57],[17,63.4],[8.4,57.8],[2.2,53],[-4.6,47],[-12.4,40.6],[-14.6,36]],A=[[-10.4,16.6],[-6,17.4],[-1.8,22],[-1.4,28.4],[-11.8,32.2],[-17.6,33],[-19.2,26.8]],W=[[-38.6,2.6],[-30.2,1.6],[-26.8,6],[-14.4,15.4],[-10.4,16.6],[-19.2,26.8],[-20,29],[-26.6,28.2],[-28.4,21],[-33,14.4]]
    const by=[[N,14],[E,17],[F,14],[S,19],[L,15],[B,15.6],[A,14],[W,10.6],[arc(-22.5,36.5,6.2,0,360,12),22],[arc(25,74.6,5,0,360,12),25]],but=r=>by.filter(([q])=>q!==r)
    u(story(['Eastern range','Osttrakt'],['The long wing with the library, whose vaulted room of mahogany from about 1800 is 37 m long. Most of the house as it stands was rebuilt for the 15th Duke of Norfolk by Charles Alban Buckler between 1875 and 1900, with electric light, lifts and central heating.','Der lange Flügel mit der Bibliothek, deren gewölbter Raum aus Mahagoni von etwa 1800 stammt und 37 m misst. Der größte Teil des heutigen Hauses wurde 1875 bis 1900 für den 15. Herzog von Norfolk durch Charles Alban Buckler neu gebaut, mit elektrischem Licht, Aufzügen und Zentralheizung.']),()=>{
      body(N,-2.5,13.6,around(N,[[1.2,3.6,pair(.55,2.8)],[6.4,3.6,pair(.55,2.8)],[10.8,3.6,sq]],[...but(N),[rect(frame(15.4,-37.6,0),6.2,7),19]]),{courses:[5.2,10.2,13.2]})
      tower(15.4,-37.6,6.2,7,0,-2.5,19.2,[[3,3,one],[8,3,one],[15.2,2.6,pair(.5,2)]],{by:but()});turret(19,-37,1.3,-2,20.6,{courses:[13,19],slits:[4,9],to:[90]})
      for(const [x,z,y] of [[5.2,-32.6,18],[8,-34.6,18.4]])turret(x,z,1.5,-1,y,{slits:[3,8,13],to:[270]});body([[5,-34.4],[9,-36.4],[9,-29.4],[5.4,-31]],-1,16.6,{3:[[2,[.5],three],[7,[.5],three],[12,[.5],three]]},{courses:[5.2,10.2]})
      // Buttresses and bays towards the quadrangle and the river.
      tower(12.4,-16.4,3.4,2.2,45,-1,7.4,[],{rim:false});tower(23.4,-26.6,3.4,3.4,30,-2,15,[[2,3,pair(.5,2.6)],[7.4,3,pair(.5,2.6)]],{by:[[N,14]]});tower(34,-12.4,3,3,25,-2,15,[[2,3,pair(.5,2.6)],[7.4,3,pair(.5,2.6)]],{by:[[N,14]]});tower(35.6,12.4,5,4.6,45,-1,17.4,[[1.4,4,pair(.55,2.8)],[6.4,4,pair(.55,2.8)],[12,4,three]],{by:[[N,14]]});turret(37.8,14.8,1.2,-1,19,{slits:[3,9,15],to:[270]})
      for(const [x,z,r,y] of [[38.4,-3.6,1.5,19.4],[52.6,13.6,1.6,20.2],[46.4,24.4,1.9,20.8]])turret(x,z,r,-2,y,{n:12,slits:[3,9,15],to:[90,270]})
      chimneys([[10.2,-25.8,13.4],[15.6,-19.4,13.4],[23,-12,13.4,4.4],[26.6,.4,13.4,4],[31.2,3.4,13.4,3.6],[45.8,5.4,13.4,5.4],[48,8.4,13.4,4],[43.4,17.4,13.4,3.6],[46,20.4,13.4,4.6],[53.4,22.4,13.4,3.6],[57.4,18.2,13.4,5],[60,23.4,13.4,4],[29.4,-5,13.4,1.6]])
      loose(LEAD,PLAIN,()=>{for(const [a,b,c,d,y] of [[16,-29,29,-10,14.4],[29,-10,48,15,14.4]]){const l=Math.hypot(c-a,d-b),n=[-(d-b)/l*3.4,(c-a)/l*3.4];for(const s of [1,-1]){const q=[[a,y,b],[c,y,d],[c+n[0]*s,13.62,d+n[1]*s],[a+n[0]*s,13.62,b+n[1]*s]];s>0?k.quad(...q.reverse()):k.quad(...q)}}})
    })
    u(story(['South-eastern front','Südostseite'],['The side above the town and the valley of the Arun. Its tall windows light the drawing room and the dining room; Queen Victoria stayed here for three days in 1846.','Die Seite über der Stadt und dem Tal des Arun. Ihre hohen Fenster erhellen Salon und Speisezimmer; Königin Victoria war hier 1846 drei Tage zu Gast.']),()=>{
      body(F,-2.5,14,around(F,[[3.4,4.2,tall],[.6,4.2,one],[9.6,3.1,sq]],but(F)),{courses:[2.8,9,13.6]})
      body(E,-3,16.8,around(E,[[3.4,3.8,lancet(2,3.4,.6,{bars:[1,2,TRIM]})],[8.8,3.8,three],[13.2,3.8,three]],but(E)),{courses:[2.8,8.2,12.6,16.4]});tower(69,36.8,3,3,40,-3.4,23,[[4,3,slit],[10,3,slit],[17,3,slit]],{by:but()})
      const sf=sidesOf(F)[3];for(const s of [.02,.27,.5,.75])block(sf,sf.long*s,sf.long*s+.7,-2.4,10.6,.7);chimneys([[52.8,48.6,13.8,5.6],[47,51,13.8,5.4],[57.8,41.4,13.8,4.4,-50],[49.6,32.2,13.8,7],[53.6,29.6,13.8,4.6],[51.6,40.4,13.8,4]])
      saddle([52,27.6],[56,31],[48,42],[52,45],[53.4,29],[49.8,43.4],14,16.8,{ink:LEAD,kind:PLAIN,over:0})
      body(S,-1,18.6,around(S,[[1.4,4,tall],[7.6,4,tall],[13.6,4,three]],but(S)),{courses:[6.4,12.6,18.2]});tower(39.2,37.4,3.4,3,20,14,24.6,[[19.6,3,one]]);tower(33.4,42.6,3.2,3,20,14,24.8,[[19.6,3,one]]);tower(28.6,38.6,2.6,2.6,45,-1,21,[[3,3,one],[9,3,one],[15,3,one]],{by:but()});tower(37,32.8,2.6,2.6,45,-1,21,[[3,3,one],[9,3,one],[15,3,one]],{by:but()})
      // The way in from the quadrangle.
      body([[24.8,37.4],[27.6,34.6],[30,37],[27.4,40]],-1,8.6,{0:[[.2,[.5],door(1.8,3.2,{kind:'pointed'})],[5,[.5],one]],3:[[1.4,[.5],lancet(2,2.6,.6)]]},{})
    })
    u({ink:FLINT,kind:RUBBLE,...story(['Chapel','Kapelle'],['Built from 1894 to 1898 for the 15th Duke, head of England’s first Catholic noble family, in the style of the 13th century. Knapped flint alternates with Caen stone; the inside has a vault of stone and pillars of Purbeck marble.','1894 bis 1898 für den 15. Herzog gebaut, das Haupt der ersten katholischen Adelsfamilie Englands, im Stil des 13. Jahrhunderts. Behauener Feuerstein wechselt mit Stein aus Caen; innen trägt sie ein Steingewölbe und Säulen aus Purbeck-Marmor.'])},()=>{
      const C=[[33.8,49.6],[42.6,53.4],[48.6,64.4],[41.4,69.6],[33.6,58.4]],f=sidesOf(C);body(C,-6,17.4,{...around(C,[[1,4,lancet(1,4.6,.7)],[8,4,lancet(2,5,.6)]],but().filter(q=>q[0]!==L)),[2]:[[3.4,[.5],lancet(3,8,.95,{frame:[TRIM,.35],gap:.3})],[-.2,[.5],lancet(4,1.6,.55)]]},{rim:false,courses:[13.4]})
      const g=f[2],c=g.long/2;loose(TRIM,PLAIN,()=>arch(g,c,3.2,9.2,2.9,.5,.3,16));saddle([33.8,53.4],[42.4,53.4],[41.4,69.6],[48.6,64.4],[37.6,51.8],[45,67],17.4,21.4,{ink:BLUE,kind:SLATE,over:0});k.polygon([[41.4,17.4,69.6],[48.6,17.4,64.4],[45,21.8,67]].reverse());k.polygon([[41.4,17.4,69.6],[48.6,17.4,64.4],[45,21.8,67]])
      for(const [x,z] of [[42.2,71.4],[50.6,65.4]]){const r=rect(frame(x,z,54.2),3.6,3.6),R=area(r)<0?[...r].reverse():r;body(R,-8,20.4,around(R,[[4,3,loop(2.4,{kind:'pointed',w:.32,frame:[TRIM,.16]})],[10,3,loop(2.4,{kind:'pointed',w:.32,frame:[TRIM,.16]})],[15.6,3,loop(1.8,{kind:'pointed',w:.32,frame:[TRIM,.16]})]],[[C,17]]),{courses:[-1.6,2.6,9,14.6,20.1],c:{breast:.8,high:.9,merlon:1.1,gap:.6}});u({ink:TRIM,kind:ASHLAR},()=>{k.solid(grow(R,.12),-8,-1.8,{out:.5});for(const q of R)k.solid(rect(frame(...q,54.2),.8,.8),-2,20.3)})}
      drum(46.2,57.6,2.7,-2,21.4,{open:around360([4,10,16],[60,120])})
    })
    u(story(['Southern court','Südlicher Verbindungstrakt'],['Lead roofs hide between the chapel, the hall and the great round tower.','Bleidächer liegen verborgen zwischen Kapelle, Halle und dem großen Rundturm.']),()=>{
      body(L,-6,14.6,around(L,[[1.6,3.4,sq],[6,3.4,pair(.55,2.8)],[10.8,3.4,sq]],[...but(L),[[[33.8,49.6],[42.6,53.4],[48.6,64.4],[41.4,69.6],[33.6,58.4]],17],[[[11,60.6],[17,60.6],[16.4,65],[11,65.6]],19]]),{courses:[5.2,14.2]});chimneys([[25.6,51.6,14.4,6],[26.4,64.4,14.4,5],[32.4,50,14.4,8],[37,62.6,14.4,7.4]])
      saddle([22,53.6],[27.8,48.4],[27.4,57.6],[32.4,52.4],[25,51],[30,55],14.6,17.4,{ink:BLUE,kind:SLATE,over:0})
    })
    u(story(['Barons’ Hall','Barons’ Hall'],['A hall 40 m long under an oak roof 15 m high, built from 1893 on the place where a medieval hall had fallen in the Civil War. Its windows show scenes of the Howard family in stained glass.','Eine 40 m lange Halle unter einem 15 m hohen Eichendach, seit 1893 an der Stelle gebaut, an der eine mittelalterliche Halle im Bürgerkrieg zugrunde gegangen war. Ihre Glasfenster zeigen Szenen aus der Familie Howard.']),()=>{
      const trac=lancet(3,3.4,.6,{frame:[TRIM,.22],bars:[1,2,TRIM]});body(B,-8.5,15.4,around(B,[[9.6,4.4,trac],[2,4.4,pair(.55,2.8)]],but(B)),{courses:[8.6,15]})
      saddle([-13.4,37.6],[-4.8,30],[14.8,62],[23,54.4],[-9.4,33],[19.8,59.6],15.6,20.6,{ink:BLUE,kind:SLATE,over:0});for(const q of [[[-13.4,37.6],[-4.8,30],[-9.4,33.4]],[[14.8,62],[23,54.4],[19.6,59.4]]]){const w=q.map(([x,z],i)=>[x,i===2?20.8:15.4,z]);k.polygon(w);k.polygon([...w].reverse())}
      body(A,-2,14,around(A,[[1.4,3.8,tall],[8,3.8,lancet(2,3.2,.6)]],but(A)),{courses:[6.6,13.6]});body(W,-6.5,10.4,around(W,[[1.2,3.8,pair(.6,3)],[6.2,3.8,pair(.55,2.4)]],[...but(W),[[[-40,-10],[-29,-10],[-29,2],[-40,2]],17]]),{courses:[5,10]})
      tower(-2.4,28.2,4,4,20,-1,18.6,[[2,4,tall],[8.6,4,tall],[14.4,4,one]],{by:but()});tower(-8.6,17.2,3,2.6,20,-1,16.4,[[3,3,one],[9,3,one]],{by:but()});for(const [x,z] of [[7.4,37.4],[17.4,43.6]])tower(x,z,2.6,2.6,45,-1,17.4,[[3,3,one],[9,3,one]],{by:but()})
      // Buttresses of the long western wall above the lawn, with chimneys.
      for(const [x,z] of [[-11.6,41.6],[-6.8,46],[-.8,51],[4.4,55.2]])tower(x,z,1.2,2.4,48,-7,12.6,[],{rim:false,out:.3});chimneys([[-9.4,28.6,14,6.4],[-8,42.6,15,7.6],[8.6,57.4,14,8],[22.6,56.4,15,5.4],[-15.6,24.8,14,6],[-11,20.6,14,7],[9.6,42,15.4,4]])
    })
    u(story(['Bakers Tower','Bäckerturm'],['One of the two great round towers of the rebuilding, with a pair of stair turrets.','Einer der beiden großen Rundtürme des Neubaus, mit einem Paar Treppentürmchen.']),()=>{
      drum(-22.6,36.6,5.7,-9,22.4,{crown:false,open:around360([-3,3,9,15],[200,245,290,335])});loose(TRIM,PLAIN,()=>k.band(arc(-22.6,36.6,5.7,0,360,28),0,k.lengthOf(arc(-22.6,36.6,5.7,0,360,28),true),-.05,.14,21.8,22.1,{closed:true}))
      for(const [x,z,y] of [[-15.4,34,28.8],[-17.6,38.4,29]])drum(x,z,1.9,-8,y,{wide:.3,open:around360([0,8,16,24],[180,240])});tower(-21.6,31,4.6,3,10,-3,23.2,[[17,4,one]])
    })
    u(story(['Norfolk Tower','Norfolk-Turm'],['More than 40 m from the bank to its turret, with a crown on corbels.','Mehr als 40 m hoch von der Böschung bis zum Türmchen, mit einem Kranz auf Kragsteinen.']),()=>{
      drum(25,74.4,4.9,-15,25,{open:around360([-7,-1,5,11,17],[130,180,230])});drum(21.4,70,2.4,-8,30,{wide:.35,open:around360([2,10,18,27],[270,200])})
    })
    u(story(['Kitchens and terrace','Küchen und Terrasse'],['Lower buildings step down towards the town, with a round platform like a gun battery.','Niedrigere Bauten stufen sich zur Stadt hinab, mit einer runden Plattform wie eine Geschützbatterie.']),()=>{
      const P=[[4.4,55.8],[11,59.4],[13.8,66],[12.4,68.4],[8.6,71],[3.4,69.6],[-.4,65],[2.6,59]],T=[[-5.8,49.8],[1.4,50.8],[4.4,55.8],[2.6,59],[-.4,65],[-9,60.2],[-8,55.6]];body(P,-8.5,9.2,around(P,[[2.2,3.8,lancet(2,3.4,.6)],[-2.4,3.8,sq]],[[T,4.4],[B,15],[L,14]]),{courses:[1.2,8.8]});body(T,-9,4.2,around(T,[[-1.4,4,sq]],[[P,9],[B,15]]),{courses:[3.8]})
      body([[11,60.6],[17,60.6],[17.4,65],[11,65.8]],-6,18.4,around([[11,60.6],[17,60.6],[17.4,65],[11,65.8]],[[4,3,pair(.5,2.4)],[13.6,3,three]],[[L,14.6],[P,9]]),{courses:[12,18]});tower(2.8,61.6,3.2,2.2,-30,3,15.6,[],{rim:false});chimneys([[8.4,57.8,9,12]])
      k.solid(arc(12.8,70.8,5.6,0,360,28),-13,3.6,{out:.7,top:['#85807a',PAVING],openings:around360([-4],[120,170,220])});k.parapet(arc(12.8,70.8,5.6,0,360,28),3.6,{breast:.6,high:.6,merlon:3,gap:.7,thick:.5,loops:false})
      curtain([[-8.6,60.4,-9,-1.6],[-13.6,63,-9,-2.4]],{thick:.8,mid:[0,40],crown:false})
    })
    u({ink:'#a79c84',kind:RUBBLE,...story(['Gatehouse and barbican','Torhaus und Barbakane'],['The lower part of the gatehouse is the oldest of the castle, from about 1070, soon after Roger de Montgomery received this land. The barbican with its two square towers was added in 1295.','Der untere Teil des Torhauses ist der älteste der Burg, von etwa 1070, bald nachdem Roger de Montgomery dieses Land erhalten hatte. Die Barbakane mit ihren zwei quadratischen Türmen kam 1295 hinzu.'])},()=>{
      const G=[[-39.6,-9.6],[-29.8,-9.2],[-29.2,1.6],[-39.4,2]],f=sidesOf(G),way=passage([-29.5,-4],[-39.5,-4],-.4,'round',3,4.2);body(G,-4,17.4,{...around(G,[[7,4,lancet(2,1.9,.5)],[12.4,4,lancet(2,1.9,.5)]],but(G)),0:[]},{more:way,courses:[17],c:{breast:.7,high:.9}});void f
      turret(-38.6,-9.6,1.8,-4,21.4,{n:4,turn:45,slits:[3,9,18.6],to:[0,270]});tower(-37,.4,4.4,4.4,0,14,22,[[18,3,one]]);turret(-34.6,-.4,1.4,20,24.2,{n:8});stack(-31,-6,0,1.2,17,20)
      const T1=[[-58.6,-12.4],[-52.4,-12.4],[-52.4,-7],[-58.6,-7]],T2=[[-60.4,-2.6],[-54.2,-2.6],[-54.2,2.8],[-60.4,2.8]];for(const T of [T1,T2])body(T,-9.5,11.2,around(T,[[1,4,slit],[6.4,4,one]]),{out:.7,c:{breast:.6,high:.9}});tower(-53,-4.6,1.8,1.8,0,5,13.4,[],{});body([[-55.6,-7.2],[-40,-7],[-39.6,-1],[-55.6,-2.4]],-9,8.6,{},{more:passage([-55.6,-4.6],[-39.8,-4],-.4,'pointed',2.7,3.9),c:{breast:.6,high:.8}});tower(-49.4,-.6,2.6,2.4,0,-4,9.6,[],{})
      k.solid([[-84,-8.4],[-55.4,-6.6],[-55.4,-2.8],[-84,-4.8]],-8,-.4,{top:['#a79c88',PAVING],openings:[-80,-74.6,-69.2,-63.8].flatMap(x=>passage([x,-8],[x,-4],-7.6,'round',3.6,5.2))});for(const [a,b] of [[[-84,-8.4],[-59,-6.8]],[[-84,-4.8],[-60,-3]]])k.parapet([a,b],-.4,{closed:false,breast:.95,high:.02,merlon:5,gap:.01,thick:.4,loops:false})
    })
    u({ink:'#beb5a0',kind:RUBBLE,...story(['Keep','Wohnturm'],['Earl William d’Aubigny put a ring wall of stone on the mound of 1068 around 1140, soon after he had married the king’s widow Adeliza. The rooms leaned against its inside; fireplaces are still visible. Owls named after politicians lived here in the 19th century.','Graf William d’Aubigny setzte um 1140 eine Ringmauer aus Stein auf den Hügel von 1068, bald nachdem er die Königswitwe Adeliza geheiratet hatte. Die Räume lehnten sich innen daran; Kamine sind noch zu sehen. Im 19. Jahrhundert lebten hier Eulen, die nach Politikern benannt waren.'])},()=>{
      const el=(rx,rz,n=40)=>Array.from({length:n},(_,i)=>{const a=i/n*6.2832;return [-50+Math.sin(a)*rx,-57.6-Math.cos(a)*rz]}),O=el(11.4,11.9),I=el(8.6,9.1);k.solid(O,13,25.2,{holes:[I],top:['#9d9686',PAVING],openings:[[[-46,-46],19.6,'round',1.6,2.8,1,'door']]});k.solid(el(8.7,9.2),16,18.2,{top:['#a59f8c',PAVING]})
      k.parapet(O,25.2,{breast:.5,high:1.3,merlon:1.7,gap:.75,thick:.5,loops:false});for(let i=0;i<30;i++){const a=(i+.5)/30*6.2832;if(a>2.2&&a<3.35)continue;const x=-50+Math.sin(a)*11.5,z=-57.6-Math.cos(a)*12;k.solid(rect(frame(x,z,a*57.3),1.1,.7),13,24.4)}
      loose('#7b6b57',7,()=>k.band(I,0,k.lengthOf(I,true),-.06,.06,25.3,26.2,{closed:true}));const tw=[[-47.2,-49.6],[-40,-50.4],[-38.6,-45.2],[-40.8,-43.4],[-47.2,-43.2]];body(tw,10,30,around(tw,[[19,4,one],[25,4,one]]),{out:.6,c:{breast:.7,high:.9}});const fo=[[-51.8,-46.2],[-46.4,-46.2],[-46.2,-39.6],[-51.8,-39.4]];body(fo,10,24,{...around(fo,[[18,4,one]]),2:[[14.4,[.5],door(1.6,2.8,{kind:'round'})]]},{out:.6})
      flag(-43,-46.6,30,9);loose('#b8322e',9,()=>k.quad([-43,37.4,-46.6],[-40,37.2,-46.2],[-40,39,-46.2],[-43,39.2,-46.6]))
      const c={breast:.6,high:.8,merlon:1.3,gap:.75};curtain([[-43.4,-40,8,16],[-42.8,-34,5,13.4],[-42,-28,1,10.6]],{thick:2,mid:[0,-20],c,back:true});curtain([[-42,-28,1,9.4],[-41,-18,-3,9],[-40,-10,-4,9]],{thick:2,mid:[0,-20],c,back:true})
      curtain([[-61.4,-62,13,19],[-67.4,-66,10,15],[-73.6,-69.6,5,11.4],[-79,-73.6,0,9.4]],{thick:1.6,mid:[-50,-90],c,back:true});body([[-86.6,-81],[-80.4,-78.6],[-81,-73],[-86.8,-75.4]],-2,10.6,{1:[[.2,[.5],door(2,3,{back:D})]],3:[[.2,[.5],door(2,3,{back:D})]]});curtain([[-86,-79,-1,9.6],[-95.6,-82.6,-2,8.6]],{thick:1.4,mid:[-50,-90],c})
    })
    u({ink:'#a9a08c',kind:RUBBLE,...story(['Bevis Tower and northern bailey','Bevisturm und Nordhof'],['Named after the legendary giant Bevis, who is said to have thrown his sword from here to choose the place of his grave. A garden with a lawn lies inside the northern walls, which were partly shot to pieces in 1643 and restored later.','Benannt nach dem sagenhaften Riesen Bevis, der von hier sein Schwert geworfen haben soll, um den Ort seines Grabes zu bestimmen. Innerhalb der nördlichen Mauern, die 1643 zum Teil zerschossen und später erneuert wurden, liegt ein Garten mit Rasen.'])},()=>{
      const T=[[-101.4,-86.4],[-97.4,-85.8],[-95.4,-84.4],[-95.6,-80.4],[-97.6,-79],[-97.8,-75],[-101.4,-75],[-102,-78.4],[-105.6,-78.6],[-105.6,-82.6],[-102,-83]];body(T,-3,19.4,around(T,[[3,4,one],[8.4,4,lancet(2,1.5,.45)],[13.6,4,lancet(2,1.5,.45)]]),{out:.8,c:{breast:.7,high:.9}});tower(-99.4,-87.4,3.2,3.2,10,2,23.4,[[18,3,one]])
      const c={breast:.7,high:.9,merlon:1.6,gap:.8},mid=[-70,-135];curtain([[-101,-88,1,15.6],[-105.4,-101,3,14.6],[-111.4,-116,4,14],[-116.6,-129,4,14.6],[-119.6,-147,5,16.4],[-119.8,-165,8,17]],{thick:1.6,mid,c,slits:9});curtain([[-117.6,-170,8,17.4],[-107.6,-181.4,8,17.6]],{thick:1.6,mid,c,slits:8});curtain([[-103,-183.4,8,17.6],[-87,-185,7,17.4],[-73,-184,6,17]],{thick:1.6,mid,c,slits:8})
      tower(-119,-167.4,6,6,20,6,20.6,[[13,4,one]]);tower(-105.6,-183,5,5,10,6,20.8,[[13,4,one]]);tower(-70,-183.6,6,6,20,2,21,[[11,4,one]]);curtain([[-68,-180,0,15],[-62.6,-172,0,13],[-56.6,-160,0,12],[-49.6,-148,0,10.6],[-41.4,-133,-2,10.4],[-31.4,-117,-3,9.8]],{thick:1.5,mid,c,slits:9});tower(-59.4,-166,4.6,4.6,30,0,15.6,[[8,4,one]])
      curtain([[-31.4,-117,-3,9.6],[-21.6,-102,-4,9],[-11.8,-86.4,-4,8.4],[-4.6,-74.6,-3,8.2],[.4,-62,-3,9],[6.4,-51,-3,9.8],[13,-41,-3,10.4]],{thick:1.3,mid:[-40,-80],c,slits:9})
    })
    u({ink:'#a9a08c',kind:RUBBLE},()=>{
      const c={breast:.7,high:.5,merlon:2.4,gap:.7};curtain([[53,63.4,-8,-.4],[62,53.4,-7.4,-.6],[72.4,44.6,-8,-1],[79.6,38.6,-9,-1.2]],{thick:1,mid:[40,30],c});drum(80.4,37.6,2,-11,-.4,{crown:false,out:.4});curtain([[79.4,36,-9,-1.4],[66.8,21.4,-6,-1.4]],{thick:.8,mid:[40,30],crown:false});block(sidesOf([[52,60],[54,60],[54,64],[52,64]])[0],0,1.6,-6,2,.6)
      // The low wall at the foot of the slope.
      curtain([[24,92,-15,-11.6],[31,94,-15.4,-12],[39,93,-16,-12.6],[50,89,-17.6,-14],[62,82,-19,-15.4],[78,71,-21,-17],[92,59,-24,-19.6]],{thick:.6,mid:[30,40],crown:false})
    })
  })
  // Pond in the quadrangle, clipped yews and the garden of the northern bailey.
  const el=(x,z,a,b,t,n=24)=>Array.from({length:n},(_,i)=>{const e=i/n*6.2832,u0=Math.cos(e)*a,v=Math.sin(e)*b,c=Math.cos(t),s=Math.sin(t);return [x+u0*c-v*s,z+u0*s+v*c]})
  u({ink:'#c9bfa6',kind:PLAIN},()=>k.solid(el(8,5.6,4.4,3,.95).reverse(),-.6,.36,{holes:[el(8,5.6,3.9,2.5,.95)]}));u({ink:'#5f8580',kind:WATER},()=>k.lid(el(8,5.6,4,2.6,.95),.2))
  loose('#36502f',LEAVES,()=>{for(let i=0;i<14;i++){const e=i/14*6.2832,q=el(9,8,24,13,.95,14)[i],y=ground(...q);void e;k.cone(q[0],q[1],1,.75,y-.2,y+.9,9);k.cone(q[0],q[1],.75,.05,y+.9,y+1.5,9)}
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){if(i===3)continue;const x=-107+i*5.4+j*.3,z=-176+j*5.2,y=ground(x,z);k.cone(x,z,1.7,1.5,y-.3,y+1.3,10);k.cone(x,z,1.5,.1,y+1.3,y+2.1,10)}})
  for(const [x,z] of [[-4,-8],[0,2],[-20,-2],[-18,0],[24,20],[28,24],[-66,-6],[-44,-20],[-80,-120],[-76,-122],[-90,-150],[40,84],[42,85]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'arundel',name:['Arundel Castle','Arundel Castle'],place:['England','England'],spot:[-.55392,50.85628],zero:28,survey:290,reach:250,office:'eng',seed:9,woods:[1100,.06],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-124,-190],[-64,-190],[-44,-146],[2,-70],[22,-44],[40,-18],[62,14],[84,36],[60,58],[54,72],[32,84],[12,79],[-12,66],[-10,50],[-34,40],[-34,20],[-42,4],[-86,-2],[-88,-14],[-46,-14],[-46,-34],[-60,-44],[-66,-60],[-94,-72],[-108,-74],[-108,-96],[-124,-150]],"ledges":[[[-29,1],[-15,15],[-8,16],[-1,22],[2,31],[17,39],[23,47],[24,41],[33,31],[41,29],[45,25],[34,9],[14,-15],[8,-29],[4,-36],[-28,-9]],[[-119,-168],[-106,-182],[-70,-184],[-56,-160],[-30,-115],[-2,-70],[12,-42],[4,-36],[-28,-10],[-40,-14],[-42,-30],[-60,-62],[-80,-76],[-98,-84],[-106,-102],[-118,-132]],[[66,21],[80,37],[62,52],[53,63],[48,58],[62,45],[70,38]]],"paving":[[[-29,-7],[-14,-6],[-4,-14],[6,-17],[14,-12],[22,-2],[29,8],[34,16],[35,26],[31,33],[24,34],[14,31],[4,24],[-6,14],[-14,5],[-22,1],[-29,-1]],[[-8,-14],[-4,-26],[4,-40],[7,-39],[2,-28],[-2,-14]]],"lawns":[[[-14,-6],[-6,-11],[6,-13],[13,-7],[20,2],[27,12],[31,22],[28,29],[20,29],[10,24],[0,16],[-9,6]]],"keep":[[-34,-20,6],[-35,-83,13],[-104,-22,8],[-52,54,13],[-43,98,16],[68,-65,14],[48,-38,9],[-19,-41,6],[-24,-58,8],[-88,-14,14]]},
  soil:{uGrass:'#64853f',uDry:'#849149',uSoil:'#6f6750',uRock:'#7b8258',uTree:'#3f5b2c',uPath:'#b8a68c'},air:['#7ba4cf','#dde6ea'],sun:[195,42],
  look:{wall:['#a98a74',PLAIN],roof:['#7a5646',TILES],trim:'#e6dfd0',eaves:.3,windows:{wide:.95,high:1.4,every:2.9,story:2.9}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The Norman keep and gatehouse with the house of the Dukes of Norfolk, rebuilt until 1900.','Der normannische Wohnturm und das Torhaus mit dem bis 1900 neu gebauten Haus der Herzöge von Norfolk.']]],
  home:[[10,6,24],168,14,150],cover:[[4,6,12],178,22,180],mini:{view:[[0,4,0],175,36,320],foot:-14},table:[-6,-14,118,175],
  sights:[
    [['South-eastern front','Südostseite'],[50,8,54],140,2,74],[['Quadrangle','Innenhof'],[26,8,36],318,18,74],[['Keep','Wohnturm'],[-48,22,-54],150,14,74],[['Gatehouse and barbican','Torhaus und Barbakane'],[-46,5,-4],262,16,70],
    [['Norfolk Tower and Barons’ Hall','Norfolk-Turm und Barons’ Hall'],[8,8,56],215,14,96],[['Eastern range','Osttrakt'],[34,6,0],60,20,90],[['Northern bailey','Nordhof'],[-84,8,-140],150,34,120],[['From above','Von oben'],[-20,0,-30],165,58,330]
  ],
  story:[
    ['Roger de Montgomery, a kinsman of William the Conqueror, began the castle in 1067 above the river Arun, with a mound between two baileys as at Windsor. Since 1138 it has passed by birth from the Aubigny to the Fitzalan and the Howard family, the Dukes of Norfolk, who still live here. Several of them lost their heads under the Tudors.','Roger de Montgomery, ein Verwandter Wilhelms des Eroberers, begann die Burg 1067 über dem Fluss Arun, mit einem Hügel zwischen zwei Höfen wie in Windsor. Seit 1138 ging sie durch Geburt von den Aubigny an die Fitzalan und die Howard über, die Herzöge von Norfolk, die noch heute hier wohnen. Mehrere von ihnen verloren unter den Tudors den Kopf.'],
    ['In the winter of 1643 to 1644 Parliament’s guns, some of them set up on the tower of the parish church, forced the royal garrison to give up after 18 days. The castle lay half in ruins for more than a century. The 11th Duke began to repair it in 1787, and from the 1870s to 1900 the 15th Duke had it almost wholly built anew.','Im Winter 1643 auf 1644 zwangen die Geschütze des Parlaments, einige davon auf dem Turm der Pfarrkirche aufgestellt, die königliche Besatzung nach 18 Tagen zur Aufgabe. Mehr als ein Jahrhundert lag die Burg halb in Trümmern. Der 11. Herzog begann 1787, sie instand zu setzen, und von den 1870er-Jahren bis 1900 ließ der 15. Herzog sie fast völlig neu bauen.']
  ],
  about:['Outlines and heights of walls, towers and roofs come from a laser scan with a height every metre. The south-eastern front, the chapel, the round towers, the gatehouse and the keep follow photographs from the air and the ground, read to about half a metre to a metre. Estimated are the windows towards the quadrangle and the river, which are placed evenly, and the inner garden.','Umrisse und Höhen von Mauern, Türmen und Dächern stammen aus einem Laserscan mit einer Höhe je Meter. Die Südostseite, die Kapelle, die Rundtürme, das Torhaus und der Wohnturm folgen Fotografien aus der Luft und vom Boden, auf etwa einen halben bis einen Meter abgelesen. Geschätzt sind die Fenster zum Innenhof und zum Fluss, die gleichmäßig verteilt sind, und der innere Garten.'],
  sources:[['Arundel Castle, history','https://www.arundelcastle.org/history/'],['Historic England, Arundel Castle','https://historicengland.org.uk/listing/the-list/list-entry/1027926']]
})
