import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {keeps} from './keeps.js'
import {chance,ruins} from './ruin.js'
import {arc,frame,grow,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Caerphilly Castle in Glamorgan, drawn over the laser scan of the Welsh Government, which gives walls, towers, dams and ground;
// windows after photographs from the air and the ground. Level 0 lies 93 m above the sea, about the outer ward; the lakes at -6.5.
const STONE='#97907f',DARKER='#857e70',TRIM='#c2b694',LEAD='#a9aeb0',D='dark'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,flag}=isles(k,ground,{stone:STONE,trim:TRIM,roof:'#6b6e70'}),{loose,block,saddle,arch}=m,u=k.using
  const {lancet,loop,door,body,turret,skirt,curtain,planks,passage,sidesOf}=keeps(k,m,{trim:TRIM,lead:LEAD,crest:{breast:.9,high:.95,merlon:1.7,gap:.75,thick:.55,cope:'#a59c88'}}),{wall,line}=ruins(k,ground)
  const paved={top:['#8e8778',PAVING]},slit=(as,y,h=1.7,w=.22)=>as.map(a=>[a,y,'slit',w,h,.8,D]),low={breast:.7,high:.02,merlon:4,gap:.01}
  const drum=(x,z,r,y0,y1,{open=[],hole=r-1.9,floor=y1-2,out=.7,c={},rim=true}={})=>{const o=arc(x,z,r,0,360,26);k.solid(o,y0,y1,{out,...paved,openings:open,holes:hole?[arc(x,z,hole,0,360,18)]:[]});if(hole)k.lid(arc(x,z,hole+.1,0,360,18),floor);if(rim)k.parapet(o,y1,{breast:.9,high:.95,merlon:1.7,gap:.75,thick:.55,loops:false,...c})}
  const dragon=(x,z,y)=>{flag(x,z,y,6);loose('#f1efe6',9,()=>k.quad([x,y+4.9,z],[x+2.3,y+4.7,z+.4],[x+2.3,y+5.4,z+.4],[x,y+5.6,z]));loose('#3f8f4e',9,()=>k.quad([x,y+4.2,z],[x+2.3,y+4,z+.4],[x+2.3,y+4.7,z+.4],[x,y+4.9,z]))}
  u({ink:STONE,kind:RUBBLE},()=>{
    /* ---- Inner ward ---- */
    u({...story(['Inner eastern gatehouse','Inneres Osttorhaus'],['The strongest building of the castle: two drums towards the outside, two stair turrets towards the court, and doors and portcullises on both sides, so that it could be held alone even when the rest had fallen. The great rooms over the passage belonged to the constable. Much was rebuilt between 1931 and 1933.','Das stärkste Gebäude der Burg: zwei Rundtürme nach außen, zwei Treppentürme zum Hof und Tore und Fallgatter auf beiden Seiten, sodass es sich allein halten ließ, selbst wenn der Rest gefallen war. Die großen Räume über der Durchfahrt gehörten dem Burgvogt. Vieles wurde 1931 bis 1933 neu gebaut.']),ink:'#a69e8c'},()=>{
      const E=[[21.4,-7],[27,-9.4],...arc(29.2,-3.9,5.6,0,150,12),[32.4,1.7],...arc(29.2,7.9,5.6,30,180,12),[27,13.4],[21.4,12]],f=sidesOf(E),west=f.at(-1),way=passage([32.4,1.9],[21.4,2.2],1.3,'pointed',2.9,4.2)
      const two=lancet(2,2.7,.62,{frame:[TRIM,.2],bars:[1,2,TRIM]})
      body(E,-1,17.6,{[f.length-1]:[[10.6,[.3,.7],two],[6.2,[.24,.8],loop(1.2,{kind:'pointed',w:.4})],[2.6,[.13,.86],loop(1.2,{kind:'pointed',w:.4})],[6.6,[.5],lancet(1,1.1,.5)]]},{more:[...way,...[[34.6,-3],[34.4,9.2],[31.6,-9]].flatMap(q=>[[q,4,'slit',.24,1.8,.8,D],[q,9.4,'pointed',.42,1.5,.8,D]]),[[32.5,1],12.4,'pointed',.55,1.4,.8,D]],out:.5,courses:[16.6],proud:.2})
      loose(TRIM,PLAIN,()=>{arch(west,west.long*.5,1.3,3.4,1.5,.26,.12,12)})
      // Chimneys and raised walks between the stairs and the drums.
      for(const [x0,x1,z0,z1,y] of [[24.8,28.4,-9.2,-6.6,20],[28.2,31.2,-9.2,-7,18.9],[24.8,28.4,10.8,13.2,20],[28.2,31.2,11.2,13.2,18.9]]){const r=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];k.solid(r,17,y);k.parapet([[x1,z0],[x0,z0],[x0,z1],[x1,z1]].reverse(),y,{breast:.5,high:.8,merlon:1.1,gap:.6,thick:.45,loops:false})}
      for(const [z,to] of [[-7.4,[300,250]],[11.6,[290,230]]]){const o=arc(22.6,z,2.9,0,360,20);k.solid(o,-1,22.3,{out:.5,...paved,openings:to.flatMap((a,i)=>[3.2,7.8,12.4,17].map(y=>[a+(y*7%23),y+i,'slit',.2,1.2,.6,D]))});k.parapet(o,22.3,{breast:.8,high:.9,merlon:1.35,gap:.7,thick:.5,loops:false});dragon(22.6,z,22.4)}
    })
    const corner=(x,z,tx,tz,name)=>{
      drum(x,z,6.1,-1.4,16.4,{floor:15,open:[...[0,72,144,216,288].flatMap((a,i)=>[...slit([a+20],2.4),...slit([a+(i%2?48:8)],7.4),[a+30,11.6,'pointed',.5,1.5,.8,D]])]});const o=arc(tx,tz,2.9,0,360,18);k.solid(o,-1,19,{out:.4,...paved,openings:[...slit([120,60],9),...slit([90],13.6)]});k.parapet(o,19,{breast:.7,high:.9,merlon:1.3,gap:.7,thick:.5,loops:false});void name
    }
    u(story(['Western corner towers','Westliche Ecktürme'],['The north-west tower is the best preserved. The conical roof inside the south-west one is modern.','Der Nordwestturm ist am besten erhalten. Das Kegeldach im Südwestturm ist modern.']),()=>{
      corner(-34.4,-29.4,-30.3,-26);corner(-34.4,21.2,-30.2,17.2);u({ink:'#6f7274',kind:SLATE,loose:'roof'},()=>k.cone(-34.4,21.2,4.4,.1,15.2,18.2,18))
    })
    u({...story(['Leaning tower','Schiefer Turm'],['The south-eastern tower leans 10 degrees outwards, about three metres at its top, more than the tower of Pisa. Subsiding ground is the likely cause; the tale that gunpowder of the Civil War did it has no proof. Half of it has fallen.','Der Südostturm neigt sich um 10 Grad nach außen, oben etwa drei Meter, stärker als der Turm von Pisa. Wahrscheinlich gab der Boden nach; für die Erzählung, Schießpulver im Bürgerkrieg sei schuld gewesen, gibt es keinen Beleg. Seine Hälfte ist eingestürzt.'])},()=>{
      const n=18,Y=17,lean=y=>[(y+1)*.155,(y+1)*.15],rows=[]
      for(let j=0;j<Y;j++){const y=-1.5+j,[lx,lz]=lean(y),t=j/(Y-1),a=76-14*Math.sin(t*2.6)-(t>.6?(t-.6)*36:0)+3*chance(y,1),b=216+(t<.45?-18+t*80:18+Math.sin((t-.45)*5.6)*22)+3*chance(y,2),one=r=>Array.from({length:n+1},(_,i)=>{const e=(a+(b-a)*i/n)/57.2958;return [26.9+Math.sin(e)*r+lx,y,27.6-Math.cos(e)*r+lz,e*r]});rows.push([one(6.1-t*.1),one(3.9)])}
      const q=(a,b,c,d,uv)=>k.quad(...[a,b,c,d].map(v=>v.slice(0,3)),uv||[a,b,c,d].map(v=>[-v[3],v[1]]))
      loose(STONE,RUBBLE,()=>{for(let j=0;j<Y-1;j++){const [o,i]=rows[j],[O,I]=rows[j+1];for(let e=0;e<n;e++){q(o[e+1],o[e],O[e],O[e+1]);q(i[e],i[e+1],I[e+1],I[e])}
        q(o[0],i[0],I[0],O[0],[[0,o[0][1]],[2.2,o[0][1]],[2.2,O[0][1]],[0,O[0][1]]]);q(i[n],o[n],O[n],I[n],[[0,o[0][1]],[2.2,o[0][1]],[2.2,O[0][1]],[0,O[0][1]]])}
        const [o,i]=rows.at(-1);for(let e=0;e<n;e++)q(o[e+1],o[e],i[e],i[e+1])
        for(const [y,g,h] of [[2,150,1.6],[8.6,118,1.7],[9.4,196,1.7]]){const [lx,lz]=lean(y),e=g/57.3,c=Math.cos(e)*.18,s=Math.sin(e)*.18,x=26.9+Math.sin(e)*6.1+lx,z=27.6-Math.cos(e)*6.1+lz;u({ink:'#2a221b',kind:9},()=>k.quad([x-c,y,z-s],[x-c+h*.155,y+h,z-s+h*.15],[x+c+h*.155,y+h,z+s+h*.15],[x+c,y,z+s]))}})
      const crown=rows.at(-1)[0].map(v=>[v[0],v[2]]);k.parapet(crown,14.45,{breast:1,high:1.2,merlon:1.9,gap:.8,thick:.6,loops:false,closed:false})
      // What fell lies as stumps on the other side.
      wall([[20.6,22],[27,21],[33,22.6],[33.4,25],[27.4,25.6],[24,28.4],[23.6,33],[20.6,31]],[[21,23,6.4],[27,22,7.6],[32.6,24,7.8],[24,28,8.4],[22,32,5.6]],{rag:1.2,step:.9})
      wall([[19,14.2],[23.4,14.2],[23.8,21],[19.6,21.2]],[[19,14,7.6],[23,15,4],[22,20,6.4]],{rag:.9,step:1,inner:[[[20.4,15.6],[22.2,15.6],[22.4,19.6],[20.8,19.8]]]})
    })
    u({...story(['Great Hall','Große Halle'],['Hugh Despenser had the hall of the 1270s refitted around 1325 by the king’s master mason Thomas of Battle, with tall windows whose ogee arches are set with ball-flowers. The roof has been renewed several times.','Hugh Despenser ließ die Halle der 1270er-Jahre um 1325 vom königlichen Baumeister Thomas von Battle neu ausstatten, mit hohen Fenstern, deren geschweifte Bögen mit Kugelblüten besetzt sind. Das Dach wurde mehrmals erneuert.'])},()=>{
      const H=[[-19.4,7.6],[6.2,9.2],[6,22.4],[-19.8,21.6]],tall=lancet(2,5.2,.95,{frame:[TRIM,.3],bars:[1,4,TRIM],gap:.18});body(H,-1,12.2,{0:[[4.2,[.19,.33,.62,.76],tall],[2.5,[.9],door(1.7,2.9)]],2:[[7,[.2,.5,.8],lancet(1,2,.6)]]},{rim:false,lid:[LEAD,PLAIN]})
      saddle(H[0],H[3],H[1],H[2],[-19.6,14.6],[6.1,15.8],12.2,14.6,{ink:LEAD,kind:PLAIN,over:.3});loose(STONE,RUBBLE,()=>{for(const q of [[H[0],H[3],14.5],[H[1],H[2],14.5]])for(const [a,b] of [[q[0],q[1]],[q[1],q[0]]])k.polygon([[a[0],12.2,a[1]],[b[0],12.2,b[1]],[(a[0]+b[0])/2,q[2],(a[1]+b[1])/2]])})
      const B=[[6.4,10.6],[16.2,11],[15.4,21.6],[6,21.6]];body(B,-1,9.6,{0:[[2.8,[.3],door(1.2,2.4)],[4.4,[.72],lancet(1,1.8,.6)]]},{rim:false,lid:[LEAD,PLAIN]});loose('#5d6569',PLAIN,()=>k.solid([[8.4,14.4],[13.4,14.6],[13.2,19],[8.2,18.8]],9.5,11.6))
      // The lord's rooms west of the hall, open to the sky.
      wall([[-28.4,3.6],[-15.2,4],[-15.4,6],[-28.4,5.8]],[[-28,4,13.6],[-21,4,15.6],[-15,5,13.4]],{rag:.5,windows:[[-21.4,4.6,8.4,1.7,3.6,'pointed'],[-25.6,4.6,3,1.2,2.4,'pointed'],[-18.2,4.6,3,1,2.2,'pointed']]});wall([[-27.6,5.8],[-24.6,5.8],[-25.4,20],[-28.2,20]],[[-26,6,13],[-26,13,14.4],[-26.6,20,12.4]],{rag:.5,windows:[[-26.2,12.6,4.4,2.2,6,'pointed'],[-26,8.4,8.6,1,2,'pointed']]})
      curtain([[-27,21.8,-1.4,12],[-19.8,22.6,-1.4,12]],{thick:2.4,mid:[0,10]});curtain([[6,23.6,-1.4,11],[21.4,26.2,-1.4,10.6]],{thick:2.6,mid:[0,0],slits:6,eye:3})
    })
    u(story(['Water gate and kitchen tower','Wasserpforte und Küchenturm'],['A vaulted passage led from the hall down to a door above the lake, where boats landed. The round tower next to it served as kitchen.','Ein gewölbter Gang führte von der Halle hinunter zu einer Tür über dem See, wo Boote anlegten. Der runde Turm daneben diente als Küche.']),()=>{
      const y=-6.4;line([-13.4,23],[-13.4,37.6],2.4,[[-13.4,23,10.4],[-13.4,37,10.2]],{rag:.5,foot:y,windows:[[-13.4,30,2,.4,1.6,'slit',D]]});line([-8.4,23],[-8.4,37.6],3,[[-8.4,23,11.6],[-8.4,34,10.6],[-8.4,37.6,9.4]],{rag:.6,foot:y});wall([[-14.8,34.6],[-6.8,34.8],[-6.6,38.6],[-14.8,38.4]],[[-14,36,10.4],[-7,36,9.8]],{rag:.4,step:1,foot:y,windows:[[-10.8,38.5,-2.6,1.7,3.2,'pointed',D,1.4],[-10.8,38.5,4.6,.9,1.9,'pointed',D,1]]})
      const r=[[-4.8,22.6],[7.4,22.8],[7.6,28],...arc(1.4,28.4,6.4,95,225,12),[-5.2,31]];wall(r,[[-4,24,11.6],[7,24,12.2],[6,32,11.4],[1,34.6,12],[-4,32,9.4]],{rag:.7,step:1.1,inner:[[[-3,25],[2.6,25],[2.4,31],[-1.6,31.4]]],windows:[[7.4,27,5.4,1.1,2.4,'pointed',D],[2.4,34.8,6,1,2.2,'pointed',D],[-2.6,33.4,3.4,.9,1.8,'pointed',D]]})
      wall([[8.6,31],[12,30.6],[12.4,36],[9,37]],[[10,33,4.6]],{rag:.6});line([13,31.6],[21.6,37.6],1.6,[[13,31,5.4],[21,37,3.6]],{rag:.7})
    })
    u(story(['Inner western gatehouse','Inneres Westtorhaus'],['A second full gatehouse guards the rear. Its floors are gone; the great arched windows towards the court belonged to a hall on the upper floor.','Ein zweites vollständiges Torhaus sichert die Rückseite. Seine Böden fehlen; die großen Bogenfenster zum Hof gehörten zu einem Saal im Obergeschoss.']),()=>{
      const W=[[-28.6,-13.8],[-28.6,5.6],[-36,6.2],...arc(-36.4,1.4,4.4,200,335,8),...arc(-36.4,-9.4,4.4,205,340,8),[-36,-14.2]],way=[[-28.6,-4,1.6,2.8,3.6,'pointed'],[-40,-4,1.6,2.4,3.2,'pointed',D,1.4]]
      wall(W,14.6,{rag:.35,step:1.3,foot:-1.4,inner:[[[-31,-11],[-31,2.8],[-36.6,2.8],[-36.6,-11]]],windows:[...way,[-28.6,-8.6,8.2,2.2,3.8,'pointed'],[-28.6,.6,8.2,2.2,3.8,'pointed'],[-28.6,-11.6,2.6,.9,1.8,'pointed',D],[-28.6,3.4,2.6,.9,1.8,'pointed',D],[-40.6,1.4,8.6,.8,1.8,'pointed',D],[-40.6,-9.4,8.6,.8,1.8,'pointed',D],[-40.6,1.4,3.2,.25,1.8,'slit',D],[-40.6,-9.4,3.2,.25,1.8,'slit',D]]});k.lid([[-31,-11],[-31,2.8],[-36.6,2.8],[-36.6,-11]],6.4)
      k.parapet([[-36,-14.2],...arc(-36.4,-9.4,4.4,205,340,8).reverse(),...arc(-36.4,1.4,4.4,200,335,8).reverse(),[-36,6.2]].reverse(),14.5,{breast:.8,high:.9,merlon:1.6,gap:.8,thick:.6,loops:false,closed:false})
      for(const z of [-11.4,3.8])turret(-31.6,z,2.9,13.4,17.2,{n:18,out:0,slits:[14.6],to:[90,300]})
    })
    u(story(['Walls of the inner ward','Mauern des inneren Hofs'],['Behind the slits of the northern wall runs a covered passage from tower to tower.','Hinter den Schießscharten der Nordmauer läuft ein überdachter Gang von Turm zu Turm.']),()=>{
      const mid=[-4,0];curtain([[-28,-29.6,-1.4,8],[-14.6,-29.2,-1.4,8],[-1.4,-27.6,-1.4,7.8]],{thick:3.6,mid,slits:4.4,eye:2.4});curtain([[-1.4,-26.4,-1.4,6.4],[12,-24.6,-1.4,6.6],[22,-22.4,-1.4,6.4]],{thick:2.6,mid,slits:4.6,eye:2});curtain([[22,-22.6,-1.4,6.4],[26.4,-19.6,-1.4,6.8],[27.6,-16,-1.4,7],[27.4,-9,-1.4,7.2]],{thick:2.2,mid,slits:5})
      loose('#6d5a45',WOOD,()=>{for(let i=0;i<9;i++)k.beam([-26+i*2.9,8.6,-26.2+i*.13],[-26+i*2.9,10.6,-26.2+i*.13],.18);k.beam([-26.4,10.7,-27],[-2,10.7,-25.8],2.6,.14)})
      curtain([[-34.6,-24,-1.4,10],[-34.6,-13.8,-1.4,10]],{thick:3.4,mid});curtain([[-34,6,-1.4,10.8],[-34,16,-1.4,10.8]],{thick:3.4,mid});line([-44.4,-20.2],[-34,-20.2],1.9,[[-44,-20,7],[-39,-20,9.4],[-34,-20,8.4]],{rag:.6});curtain([[26.4,13,-1.4,7],[27.6,21,-1.4,7.2]],{thick:2,mid})
      // The north-eastern tower was blown up; boulders of masonry lie where it stood.
      wall(arc(27,-27.4,5.8,0,360,16),[[27,-33,2.4],[33,-27,3.6],[31,-22.6,5.6],[24,-23,4.6],[21.6,-28,3]],{rag:1.2,step:1,inner:[arc(27,-27.4,3.4,0,360,12)]});for(const [x,z,a,b,y] of [[17,-32,1.7,2,4.2],[25.6,-29,1.4,1.7,5],[32,-22,1.6,1.4,6]])k.sweep(Array.from({length:4},(_,j)=>arc(x,z,1,0,360,8).map(([X,Z],i)=>[x+(X-x)*a*(1-j*.16+.14*chance(i,j,x)),-1+(y+1)*j/3,z+(Z-z)*b*(1-j*.16+.14*chance(j,i,z))])))
    })

    /* ---- Middle ward ---- */
    u({ink:DARKER,...story(['Middle ward','Mittlerer Hof'],['The lower ring stands in the water. From the higher inner walls archers could shoot over the heads of those on the outer ones: one of the first castles in Britain planned with such rings, older than those of Edward I in the north.','Der niedrigere Ring steht im Wasser. Von den höheren inneren Mauern konnten Bogenschützen über die Köpfe der Männer auf den äußeren hinwegschießen: eine der ersten Burgen Britanniens, die mit solchen Ringen geplant wurde, älter als die Eduards I. im Norden.'])},()=>{
      const w=(list,top,o={})=>curtain(list.map(([x,z],i)=>[x,z,-8,typeof top==='number'?top:top[i]]),{thick:1.5,mid:[0,0],out:1.1,c:{breast:.9,high:.55,merlon:3.4,gap:.7},slits:7,eye:.7,...o})
      w([[-52.4,-36],[-52.4,-24],[-52.4,-12]],[1.4,2.6,2.8]);w([[-51.6,4],[-51.4,18],[-51.4,30],[-50.4,35.6],[-47.6,39.6],[-43,42.8],[-37,44.2],[-31,43.2],[-25.6,39.8],[-21,37.6],[-14.8,37.8]],2)
      w([[-6.6,38.6],[2,39],[11,39.6],[14.6,41.6]],1.8,{out:.6});w([[14.6,41.6],[18.4,44.8],[23,46.8],[29,47.2],[36,45.6],[42.6,41.8],[47.4,36.6],[50,31],[51,24],[51.4,16],[51.4,9]],1.4);w([[49.4,-10],[49.2,-20],[48,-29],[45.4,-35.4]],[.4,-.2,-.6,-.6]);w([[45.4,-35.4],[40.6,-39.6],[33,-41.4]],-.4)
      line([4,-42],[20,-41],1.2,.7,{rag:.5,foot:-7});line([-52.2,-36],[-50.6,-42],1.2,1.2,{rag:.4,foot:-5})
      // A basin with today's dragon family and the low walls of vanished buildings.
      const pit=[[40.6,13.4],[46.4,13.4],[46.8,24.4],[41,24.6]];k.solid(grow(pit,1),-3,.8,{...paved,yard:[pit]});k.lid(pit,-1.2);loose('#a23a2c',9,()=>{for(let i=0;i<7;i++)k.cone(43+Math.sin(i)*1,15+i*1.2,.85-Math.abs(i-3)*.12,.1,-1.3,.35-Math.abs(i-3)*.15,8)});loose('#4f93a8',9,()=>k.cone(45,22.6,.8,.2,-1.3,.2,8))
      for(const [a,b,y] of [[[-49,-11.4],[-45.4,-11.4],3.4],[[-49,3.4],[-45.6,3.4],3.4],[[43,-12.4],[47.4,-12.6],2.6],[[40.4,-5.4],[44.6,-5.6],2],[[33,22.4],[36.4,21.8],2]])line(a,b,1.2,y,{rag:.5})
    })
    u({ink:DARKER,...story(['Outer eastern gate','Äußeres Osttor'],['A drawbridge led here from the dam. The two round towers are lower than the gatehouse behind them.','Vom Damm führte hierher eine Zugbrücke. Die beiden runden Türme sind niedriger als das Torhaus dahinter.'])},()=>{
      for(const z of [-5,6.4])drum(50.6,z,3.7,-8,6.6,{floor:4.8,open:[...slit([60,120],-2),...slit([90,30,150],2.4,1.9)]});body([[47,-2],[51,-2],[51,3.4],[47,3.4]],3.6,6.2,{},{rim:[1],out:0});for(const z of [-10.4,9.4])void z
      wall([[43.4,-9.4],[48.4,-9.6],[48,-7.4],[43.6,-7.2]],[[44,-8,5.8],[48,-8,7.6]],{rag:.5});planks([51,.7,-.1],[66.6,.4,-.6],2.6,-8,{ink:'#6a5f52',step:5})
    })
    u({ink:DARKER,...story(['Outer western gate','Äußeres Westtor'],['From the western island, once a further defence called a hornwork, a bridge leads to this gate.','Von der westlichen Insel, einst ein weiteres Vorwerk, führt eine Brücke zu diesem Tor.'])},()=>{
      for(const z of [-9.4,2]){wall(arc(-52.8,z,3.3,0,360,22),[[-56,z,11.8],[-52,z-3,11.6],[-52,z+3,11.2],[-49.6,z,7]],{rag:.5,step:1,foot:-8,inner:[arc(-52.4,z,1.7,0,360,14)],windows:[...[-120,-60].flatMap(a=>[2,7].map(y=>[-52.8+3.3*Math.sin(a/57.3),z-3.3*Math.cos(a/57.3),y,.24,1.7,'slit',D,.8]))]})}
      wall([[-54.4,-6.6],[-52,-6.6],[-52,-.8],[-54.4,-.8]],[[-54,-6,10.6],[-53,-3.6,8.8],[-54,-1,10.4]],{rag:.35,step:.9,foot:-7,windows:[[-54.4,-3.7,1.4,2.2,3.2,'pointed']]});loose('#6b5946',WOOD,()=>k.beam([-53.4,2.9,-4.8],[-53.4,2.9,-2.6],.16,3));planks([-54.6,-3.7,1.2],[-79,-3.2,1.6],2.4,-7,{ink:'#8a7b64',step:5})
      line([-76,-40],[-74,30],.9,.4,{rag:.15,foot:-7})
    })

    /* ---- The dams ---- */
    u({ink:DARKER,...story(['Main outer gatehouse','Großes Außentor'],['Visitors still enter here from the town. In front of it lay two drawbridges with an eight-sided pier of masonry between them.','Besucher betreten die Burg noch heute hier von der Stadt aus. Davor lagen zwei Zugbrücken mit einem achteckigen gemauerten Pfeiler dazwischen.'])},()=>{
      const G=[[100.6,-21],[106.6,-21],...arc(107,-17.4,3.9,20,165,8),[109,-11.6],...arc(107,-5.6,3.9,15,160,8),[106.6,-1.8],[100.6,-2]],way=passage([109,-11.6],[100.6,-11.6],-4.4,'pointed',2.8,4.4)
      body(G,-10.4,6.2,{[13]:[]},{more:[...way,...[[110.8,-17.8],[110.8,-5.8]].flatMap(q=>[[q,1.6,'slit',.24,2,.8,D],[q,-5,'slit',.24,1.6,.8,D]]),[[109,-11.6],1.4,'pointed',1.5,2.8,1.2,D],[[100.6,-6],1.4,'pointed',.7,1.7,.7,D],[[100.6,-17],1.4,'pointed',.7,1.7,.7,D]],out:.9,c:{high:.8,merlon:2.2,gap:.8}})
      loose('#d8dcdd',PLAIN,()=>skirt([[102.4,-19],[106.6,-19],[106.6,-4],[102.4,-4]],7.1,[[104.5,-17],[104.5,-17],[104.5,-6],[104.5,-6]],7.7,{ink:'#d8dcdd',kind:PLAIN}))
      const T=[[92.4,-22],[95.4,-27.4],[100.6,-27.2],[101,-15],[92.6,-15]];body(T,-8,9.2,{0:[[3,[.5],lancet(1,1.6,.6)]],4:[[-1,[.5],door(1.2,2.4)],[4,[.4],lancet(1,1.6,.6)]]},{more:slit([],0),out:.5});turret(98.6,-17,1.9,9,11.6,{n:14,rim:false,out:0})
      k.solid(arc(119.6,-13.4,5,22.5,382.5,8),-11,-5.1,{out:.8,top:['#a3998a',PAVING]});k.parapet(arc(119.6,-13.4,5,22.5,382.5,8),-5.1,{...low,breast:.9,thick:.4});k.lid([[109,-13.4],[117,-14.8],[117,-12],[109,-9.8]],-4.9);k.solid([[108.6,-13.6],[116,-15],[116,-11.6],[108.6,-9.6]],-10,-4.95,{top:['#a3998a',PAVING]})
      planks([124,-13.6,-5],[131,-13.8,-5.1],3,-11,{ink:'#6a5f52',step:3});const f=[[131,-16],[150,-17.4],[150,-10.6],[131,-11.4]];k.solid(f,-11,-5.1,{top:['#a3998a',PAVING],openings:[...passage([137,-11.6],[137,-16.4],-10.6,'round',3.4,3.4)]});for(const [a,b] of [[f[0],f[1]],[f[3],f[2]]])k.parapet([a,b],-5.1,{...low,closed:false,thick:.4})
    })
    u({ink:DARKER,...story(['Northern dam','Nördlicher Damm'],['Its thick wall with three many-sided towers holds the northern lake. It was added after 1277, together with the lake itself.','Seine dicke Mauer mit drei vieleckigen Türmen hält den nördlichen See. Sie entstand nach 1277, zusammen mit dem See selbst.'])},()=>{
      const N=[[99.4,-26.6],[99.6,-52],[102.6,-84],[105.6,-112],[108.6,-134]],mid=[0,-60],c={breast:.9,high:.5,merlon:4.2,gap:.7};curtain(N.map(q=>[...q,-9.4,.2]),{thick:3.2,mid,c,slits:9,eye:2.4});loose(DARKER,RUBBLE,()=>{for(let i=0;i<4;i++)k.beam([N[i][0]-3.3,.5,N[i][1]],[N[i+1][0]-3.3,.5,N[i+1][1]],.5,.7)})
      for(const [x,z] of [[99.8,-54],[103,-86.6],[106,-113.4]]){const r=[[x-1,z-5],[x+6,z-4.8],[x+8.4,z-2.4],[x+8.6,z+2.4],[x+6.2,z+4.8],[x-1,z+5]];wall(r,.9,{rag:.45,step:1.2,foot:-10,inner:[[[x+1.6,z-3],[x+5.4,z-2.8],[x+6.6,z],[x+5.4,z+2.8],[x+1.6,z+3]]],windows:[[x+8.5,z,-5.2,.24,1.8,'slit',D,.8],[x+4,z-4.9,-5.2,.24,1.6,'slit',D,.8],[x+4,z+4.9,-5.2,.24,1.6,'slit',D,.8]]});k.lid([[x+1.4,z-3.1],[x+6.8,z-3],[x+6.8,z+3],[x+1.4,z+3.1]],-6)}
      for(const [x0,x1] of [[98,105.6],[107,114.4]])wall([[x0,-143.6],[x1,-143.4],[x1-.2,-134],[x0,-134.4]],[[x0+3,-140,1.7],[x1,-135,.4]],{rag:.5,step:1.2,foot:-9,inner:[[[x0+2.4,-141],[x1-2.4,-141],[x1-2.4,-136.6],[x0+2.4,-136.6]]],windows:[[(x0+x1)/2,-143.5,-4.4,.24,1.8,'slit',D,.8]]});wall([[104.8,-140],[107.4,-140],[107.4,-137],[104.8,-137]],-.4,{rag:.2,foot:-2.6})
      line([95.8,-137],[88,-131],3,[[96,-137,-.4],[88,-131,-3.6]],{rag:.7})
    })
    u({ink:DARKER,...story(['Southern dam','Südlicher Damm'],['A wall more than 100 m long with strong buttresses. Behind it a mill ground the corn. Working copies of four medieval siege engines stand on the lawn.','Eine mehr als 100 m lange Mauer mit starken Strebepfeilern. Dahinter mahlte eine Mühle das Korn. Auf dem Rasen stehen betriebsfähige Nachbauten von vier mittelalterlichen Belagerungsmaschinen.'])},()=>{
      const mid=[70,60],c={breast:.9,high:.6,merlon:3.6,gap:.7};curtain([[103.4,-2,-10,.6],[105.6,8,-10,.8],[107.4,13.4,-10,1],[113,16.6,-10.6,1],[117,20.4,-11,1.2],[118.6,25.6,-11,1.2],[116.6,31.6,-11,1.2],[113,34.4,-11,1.2],[100,35.6,-10.6,1.2],[95.4,35.8,-10,1.2]],{thick:1.7,mid:[92,10],c,slits:6,eye:1.6,out:1.2})
      const F=[[89.4,33.6],[96.4,33.4],[96.6,40.4],[89.6,40.8]];wall(F,5.4,{rag:.35,step:1.1,foot:-10,inner:[grow(F,-1.8)],windows:[[89.5,37,-4,1.1,2.2,'pointed',D],[93,33.5,-.4,.8,1.6,'pointed',D],[96.5,37,-.4,.24,1.8,'slit',D],[93,40.6,1.6,.24,1.6,'slit',D]]});k.lid(grow(F,-1.6),3.6)
      // The long front with its buttresses, joined by arches below the walk.
      const front=[[94.4,40.6],[95.4,64],[97.4,86],[98.8,110.6]];curtain(front.map(q=>[...q,-11,.6]),{thick:4.6,mid,crown:false,out:.5});line([90.4,41],[94.4,110],.8,1.6,{rag:.3,foot:0})
      for(let i=0;i<12;i++){const z=45+i*5.75,x=94.6+(z-40.6)*.063;if(z>109)break;const r=rect(frame(x+2,z,3.6),5.2,2.7);k.solid(r,-11.6,-1+.5*chance(x,z),{out:.7,top:['#8a8373',RUBBLE]});if(i<11)loose(DARKER,RUBBLE,()=>k.beam([x+.6,-.2,z+1],[x+.9,-.2,z+4.8],1.2,1.6))}
      line([90.6,119],[101.6,119],2.6,1,{rag:.25,foot:-11});k.solid([[93,111],[95.4,111],[95.4,118],[93,118]],-7,-4.4)
      curtain([[95.2,120,-10,.6],[95,127,-9.4,.6],[92.6,134.4,-8.4,1.2],[88.4,140,-8,1.4],[84.6,143,-7.6,1.4]],{thick:2.6,mid:[80,125],c,slits:5});curtain([[77,142,-7.4,.4],[71.6,139.6,-7.4,0],[67.6,133.6,-7,.2]],{thick:1.4,mid:[80,125],crown:false,out:.4})
      const S=[[76.2,137.4],[85.6,137.6],[85.8,141.4],...arc(80.8,141,5.1,105,255,10),[76,141]];wall(S,7,{rag:.3,step:1.1,foot:-8,inner:[[[78.2,139.4],[83.6,139.4],[83.2,142.6],[80.8,144],[78.4,142.6]]],windows:[[81,137.5,-3.2,1.2,2.4,'pointed',D],[80.8,146,-1,.24,2,'slit',D],[85.6,143,-1,.24,2,'slit',D],[76,143,2.6,.7,1.6,'pointed',D]]});k.lid([[78,139.2],[83.8,139.2],[83.4,142.8],[80.8,144.2],[78.2,142.8]],4.8)
      const O=[[62,117.4],[70.6,117.6],[70.8,122],[72.4,126],[71.6,130],[68,132.6],[62.6,131.4]];wall(O,[[62,118,9],[70,118,9.2],[72,127,8.4],[67,132,9.2]],{rag:.4,step:1.2,foot:-7,windows:[[62.3,124.6,-3.4,3,4.8,'pointed',D,1.8],[62.3,120,3.2,.3,1.8,'pointed',D],[62.4,129,3.2,.3,1.8,'pointed',D],[62.3,124.6,4.4,1.7,2,'segment','glass',.5],[71,121,-3.4,2.6,4,'pointed',D,1.8],[66.4,117.5,2,.6,1.6,'pointed',D]]})
      for(const z of [118.6,130])turret(62.4,z,2.4,-7,8.6,{n:12,rim:false,slits:[-1,4],to:[270]});wall([[58,115.6],[62,116],[62,118.6],[58.4,118.6]],[[58,117,-2],[62,117,6]],{rag:.8,foot:-7})
      curtain([[66.6,-1,-7.6,-2.4],[66,40,-7.6,-3],[65.6,80,-7.6,-3.2],[65,116,-7.6,-3.2]],{thick:.9,mid:[90,60],c:low,out:.3})
      // The mill, a sunken ruin.
      const M=[[71,33],[84,33],[84,42],[71,42]];wall(M,[[71,33,-3],[84,42,-2]],{rag:.4,inner:[grow(M,-1.2)]});line([77.6,34],[77.6,41],1,-3.6,{rag:.3})
      const siege=(x,z,t)=>loose('#7a6148',WOOD,()=>{const y=ground(x,z),c=Math.cos(t),s=Math.sin(t),at=(a,b,h)=>[x+a*c-b*s,y+h,z+a*s+b*c];for(const b of [-1.4,1.4]){k.beam(at(-3.4,b,.3),at(3.4,b,.3),.35);k.beam(at(-2,b,.3),at(0,b*.6,4.4),.28);k.beam(at(2,b,.3),at(0,b*.6,4.4),.28)}k.beam(at(0,-1.2,4.4),at(0,1.2,4.4),.3);for(const a of [-3,0,3])k.beam(at(a,-1.6,.3),at(a,1.6,.3),.3);k.beam(at(2.2,0,2.4),at(-5.4,0,7.6),.3);k.solid(rect(frame(...[at(2,0,0)[0],at(2,0,0)[2]],t*57.3),1.5,1.5),y+.8,y+2.4)})
      siege(76,62,.3);siege(80,80,-.2);siege(73,92,.6);siege(83,54,1.2)
      loose('#7d6d58',WOOD,()=>{k.solid(rect(frame(68,58,0),3,3),-4.4,-1.6);k.cone(68,58,2.6,.05,-1.6,.6,4)})
    })
    // Visitors' building of 2012 beside the main gate, with folded metal roofs.
    const V=[[69,-19.6],[91.6,-20.4],[91.4,-14.4],[72.6,-12.6]];u({ink:'#5b6063',kind:PLAIN},()=>{const f=sidesOf(V);k.solid(V,-4,-.9,{openings:m.rows(f[2],[[-3.4,[3,5.6,8.2,10.8,13.4,16],{n:1,w:2.2,h:2.2,kind:'rect',back:'glass',deep:.2,over:false,sill:false}]])})});skirt([[67.6,-20.8],[92.4,-21.4],[92.2,-13],[70.6,-11]],(x)=>-1+(x-67)*.05,[[80,-19],[82,-19],[82,-15.6],[80,-15.6]],2,{ink:'#b3b9bb',kind:PLAIN});curtain([[67.6,-21,-7,.4],[92.4,-22,-7,.6]],{thick:1.2,mid:[80,0],c:{merlon:2.4}})
  })
  for(const [x,z] of [[0,-6],[2,-5],[-10,2],[14,4],[36,1.6],[40,-1],[58,.6],[78,-4],[82,10],[76,70],[79,75],[-84,-6],[112,-12],[140,-14],[30,34],[-6,-12]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'caerphilly',name:['Caerphilly Castle','Burg Caerphilly'],place:['Wales','Wales'],spot:[-3.2203,51.5761],zero:93,survey:240,reach:215,office:'wal',seed:11,woods:[900,.08],level:[[[[55.4,-16],[65.6,-16],[65.6,14],[55.4,14]],-6.6]],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-80,-52],[54,-54],[92,-60],[96,-148],[118,-148],[116,-30],[152,-22],[152,-8],[114,0],[122,26],[104,44],[104,120],[86,150],[74,146],[58,136],[56,112],[62,36],[40,50],[-40,48],[-56,38],[-80,40]],"ledges":[[[-52,-38],[-52,30],[-47,39],[-37,43.6],[-24,39],[-14,37.6],[8,38.8],[20,45],[30,46.6],[42,41.6],[49,33],[51,18],[51,6],[50,-8],[48.6,-28],[45,-35],[36,-40],[4,-41]],[[66.4,-20],[100,-22],[104,0],[108,14],[117,24],[113,33],[94,36],[94,64],[98,110],[94,118],[94,130],[85,141],[76,141],[68,132],[65,118],[66,60]],[[99.4,-27],[100,-54],[103,-86],[107,-134],[98,-136],[95,-90],[94,-27]]],"paving":[[[-46,-6],[-46,-1],[-28,-1],[-10,1],[20,4],[34,3.6],[52,2.4],[66,3],[70,-3],[100,-9],[100,-13.6],[70,-8],[66,-2],[52,-1.6],[34,-0.4],[21,-0.4],[-10,-3],[-28,-6]],[[69,0],[73,0],[72,116],[69,116]]],"keep":[[-70,-86,8],[-105,-104,14],[-97,-98,10],[-60,-40,3]]},
  soil:{uGrass:'#6f8f45',uDry:'#a39f63',uSoil:'#7d7358',uRock:'#8d8a78',uTree:'#3f5c2c',uPath:'#aa9f8c'},air:['#86aacd','#dce4e7'],sun:[205,42],
  look:{wall:['#c9c1b4',PLAIN],roof:['#5f6062',SLATE],trim:'#e8e5dd',eaves:.3,windows:{wide:1,high:1.4,every:2.9,story:2.8}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The largest castle in Wales between its two lakes, partly rebuilt since 1870.','Die größte Burg von Wales zwischen ihren beiden Seen, seit 1870 zum Teil wieder aufgebaut.']]],
  home:[[8,2,2],152,22,190],cover:[[4,4,0],140,24,170],mini:{view:[[20,0,4],140,38,330],foot:-8},table:[24,0,112,140],
  sights:[
    [['Eastern gates','Osttore'],[42,6,1],88,9,66],[['Leaning tower','Schiefer Turm'],[28,7,27],72,8,46],[['Great Hall','Große Halle'],[-4,6,8],20,18,48],[['Western gate','Westtor'],[-46,5,-4],262,10,66],
    [['From the southern lake','Vom südlichen See'],[0,5,24],185,9,110],[['Main gatehouse and dam','Großes Außentor und Damm'],[106,0,0],100,14,110],[['Southern dam','Südlicher Damm'],[92,-3,70],110,14,110],[['From above','Von oben'],[24,0,0],180,60,300]
  ],
  story:[
    ['Gilbert de Clare, called the Red Earl, was one of the richest lords of England. In 1268 he began this castle to hold Glamorgan against the Welsh prince Llywelyn ap Gruffudd, who had its beginnings burned in 1270. Within a few years it stood: rings of walls inside rings of water, made by damming two streams. It covers 12 hectares; only Windsor is larger in Britain.','Gilbert de Clare, genannt der Rote Graf, war einer der reichsten Herren Englands. 1268 begann er diese Burg, um Glamorgan gegen den walisischen Fürsten Llywelyn ap Gruffudd zu halten, der ihre Anfänge 1270 niederbrennen ließ. Binnen weniger Jahre stand sie: Ringe aus Mauern in Ringen aus Wasser, für die zwei Bäche gestaut wurden. Sie bedeckt 12 Hektar; in Großbritannien ist nur Windsor größer.'],
    ['In 1326 King Edward II and his favourite Hugh Despenser fled here from Queen Isabella, and left part of the treasure behind when they moved on. After that the castle was hardly needed. The lakes ran dry and houses stood against the dams, until the Marquesses of Bute, owners of Cardiff Castle too, cleared and rebuilt it with great care from 1870 on and above all between 1928 and 1939. The lakes were filled again in the 1950s.','1326 flohen König Eduard II. und sein Günstling Hugh Despenser vor Königin Isabella hierher und ließen einen Teil des Schatzes zurück, als sie weiterzogen. Danach wurde die Burg kaum noch gebraucht. Die Seen liefen leer, und Häuser lehnten an den Dämmen, bis die Marquess von Bute, denen auch die Burg Cardiff gehörte, sie seit 1870 und vor allem 1928 bis 1939 mit großer Sorgfalt freilegten und wieder aufbauten. In den 1950er-Jahren wurden die Seen wieder gefüllt.']
  ],
  about:['Outlines and heights of walls, towers, dams and houses come from a laser scan with a height every metre. The gates, the leaning tower, the hall and the towers follow photographs from the air and the ground, read to about half a metre. Estimated are many of the slits, the inner sides of the ruined rooms and the siege engines, which are simplified. The houses of the town have invented windows.','Umrisse und Höhen von Mauern, Türmen, Dämmen und Häusern stammen aus einem Laserscan mit einer Höhe je Meter. Die Tore, der schiefe Turm, die Halle und die Türme folgen Fotografien aus der Luft und vom Boden, auf etwa einen halben Meter abgelesen. Geschätzt sind viele der Schießscharten, die Innenseiten der zerstörten Räume und die Belagerungsmaschinen, die vereinfacht sind. Die Häuser der Stadt haben erfundene Fenster.'],
  sources:[['Cadw, Caerphilly Castle','https://cadw.gov.wales/visit/places-to-visit/caerphilly-castle'],['Coflein, Caerphilly Castle','https://coflein.gov.uk/en/site/94497/']]
})
