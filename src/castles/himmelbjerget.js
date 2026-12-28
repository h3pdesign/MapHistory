import {BRICK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,ASHLAR,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'

// The tower for King Frederik VII on Himmelbjerget above lake Julsø in Jutland. Plan from OpenStreetMap in metres around 9.68501 E, 56.10517 N.
// Heights and widths of the tower from two photographs whose cameras were fitted to that plan and to its height of 25 m. Level 0 is the paving around it.
const LAKE=-127
const PLATEAU=[[5.3,-12.5],[-31.6,-4],[-31.4,-1.5],[16.3,19.2],[40.5,33.3],[44.1,25.9],[30.3,14.6],[38.2,-.4],[18.3,-9.8],[11.7,-12.2]]
const HEATH=[[152.6,63.7],[178.4,35.1],[112.4,5.5],[85,-11.5],[46.1,-105.3],[107.6,-176],[15.4,-201.9],[-5.3,-249.9],[-44.8,-267.5],[-58.5,-291.8],[-56.7,-317.5],[-69.6,-324.1],[-121.5,-310.2],[-154.2,-313.5],[-180.7,-337.2],[-218,-353],[-264.2,-352],[-308.7,-284.6],[-330,-261.8],[-330,-64.4],[-212.1,12.4],[-171.1,17.3],[-82.2,85.8],[-25.5,77.7],[50.2,90.7],[73.4,88.4],[110.6,61.7]]
/* The clump of trees behind the summit, where the way arrives. */
const COPSE=[[47,-3],[52,26],[46,46],[22,62],[52,96],[78,92],[112,66],[190,60],[190,30],[112,3],[84,-14]]
const LAWN=[[106.6,212.2],[141,223.5],[151.7,223],[159.3,216.5],[167.5,201.9],[165.6,199.7],[172.4,193.9],[150.4,166.9],[152.6,164.9],[146.4,157.5],[137.3,151.7],[131.4,151.6],[127.3,153.5],[128.4,163.5],[126.5,175.2],[121.6,187.1],[109.4,203.5]]
const WAYS=[[1.6,[[91.1,61.6],[39.7,33.6]]],[1.2,[[37,2.3],[113,31.9],[117.9,37.3],[120.1,44.3],[117.7,70.5]]],[1.3,[[100.5,65.6],[87.4,71.1],[71.5,73.4],[49.4,70.7],[-1.7,57.3]]],[1.8,[[91.1,61.6],[100.5,65.6],[117.7,70.5],[119.9,113.9],[125,148.5],[126.3,168.8],[123.4,180.4],[117.4,192.5],[104.2,205.5],[90.7,219.9],[60,246]]],
  [.9,[[-1.7,57.3],[-17.2,53.5],[-41.2,56],[-83.8,34.3],[-90.1,26.8],[-93,15.1],[-96.7,-34.8],[-98.5,-40.8],[-113.6,-62],[-115.1,-69.6],[-113.6,-78.7],[-97.7,-112.2],[-76,-142.7],[-74.8,-149.4],[-77.6,-157.1],[-90.9,-164.1],[-95,-168.7],[-110.8,-210.2],[-111.5,-218],[-109.9,-226.8],[-72,-245]]]]
/* The shore below the hill, from west to east. */
const SHORE=[[-60,-572],[-15,-548],[75,-500],[150,-478],[230,-448],[280,-422],[340,-406]]
const STAIR=[[15.2,15.6],[-1.7,57.3]],HOUSES=[[105.2,100.4],[117.6,148.9],[91.7,240.4],[199.8,213.8]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const toLine=(l,x,z,ring)=>{let d=1e9;for(let i=ring?0:1;i<l.length;i++){const a=l[(i+l.length-1)%l.length],b=l[i],p=b[0]-a[0],q=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*p+(z-a[1])*q)/(p*p+q*q)));d=Math.min(d,Math.hypot(a[0]+p*t-x,a[1]+q*t-z))}return d}
/** Metres outside a ring, negative inside. */
const outside=(ring,x,z)=>toLine(ring,x,z,true)*(within(ring,x,z)?-1:1)
/** 1 where trees stand, 0 on the open heath. */
const wooded=(x,z)=>Math.max(soft(outside(HEATH,x,z),-10,10),soft(-outside(COPSE,x,z),-8,8))*(z>130?soft(outside(LAWN,x,z),0,14):1)
export function land(x,z,natural){
  const r=Math.max(Math.abs(x),Math.abs(z))
  if(z<-340&&z>-700&&x>-60&&x<340){const i=Math.max(1,SHORE.findIndex(p=>p[0]>=x)),[a,b]=[SHORE[i-1],SHORE[i]],d=z-mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));natural=d<0?Math.min(natural,LAKE-3):Math.min(natural,LAKE+1+d*(d<30?.12:.12+(d-30)*.006))}
  if(r>420)return natural
  // The satellite saw the tops of the trees.
  let y=natural-11*wooded(x,z)*(1-soft(r,250,420))
  const d=outside(PLATEAU,x,z);if(d<60)y=mix(-.14,Math.min(y,1),soft(d,.5,60))
  for(const [a,b] of HOUSES){const e=Math.hypot(x-a,z-b);if(e<26)y=mix(level(a,b),y,soft(e,14,26))}
  return y
}
/* The ground under the houses by the lawn, read off the heights without the woods. */
const level=(a,b)=>a>150?-6.5:b>200?-5.5:b>120?-6.5:-7.5
const BRICKS='#a67a64',DEEP='#88604f',GRANITE='#a5a199',LEAD='#4a4844',BRONZE='#8f9c98',FRIEZE='#a9bbb8',LETTER='#edf0e8',BLACK='#2c2d30',TIMBERS='#8a755a',GRAVEL='#c3b08e',SAND='#b9a27c',THATCH='#7d705c',RED='#7a3b30'
/* Letters as strokes on a field two wide and four high. */
const ABC={A:'0004,0424,2420,0222',B:'0004,0414,1423,2312,0212,1221,2110,1000',C:'2414,1403,0301,0110,1020',D:'0004,0413,1322,2221,2110,1000',E:'2404,0400,0020,0212',F:'0004,0424,0212',G:'2414,1403,0301,0110,1021,2122,2212',I:'1014',J:'2421,2110,1001',K:'0004,0224,0220',L:'0400,0020',M:'0004,0412,1224,2420',N:'0004,0420,2024',O:'1403,0301,0110,1021,2123,2314',R:'0004,0414,1423,2312,1202,1220',S:'2314,1403,0312,1221,2110,1001',T:'0424,1410',U:'0401,0110,1021,2124',V:'0410,1024',X:'0024,0420',Y:'0412,2412,1210',1:'0314,1410',3:'0414,1423,2312,1221,2110,1000',4:'1401,0121,1410',5:'2404,0402,0212,1221,2110,1000',6:'2414,1403,0301,0110,1021,2112,1202',8:'1403,0312,1221,2110,1001,0112,1223,2314',9:'2010,1021,2123,2314,1403,0312,1222'}

export function build(k,ground){
  const m=mason(k,{stone:BRICKS,trim:DEEP,roof:THATCH,metal:BLACK}),{loose,block}=m,n=nordic(k,m),{put}=fieldwork(k,m,n),{person,tree,banner}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw)
  /* The frame of the tower: a metres to the side of its door, b metres to the right of it as one steps out. */
  const P=(a,b)=>[a*.9836+b*.1805,-a*.1805+b*.9836],ring=h=>[P(-h,-h),P(-h,h),P(h,h),P(h,-h)],G=turn=>({x:0,z:0,ux:.9836,uz:-.1805,turn})
  /* The four sides, u counted from their middle: door, right of it, back, left of it. */
  const side=(i,h)=>{const [a,b]=[[P(h,h),P(h,-h)],[P(h,-h),P(-h,-h)],[P(-h,-h),P(-h,h)],[P(-h,h),P(h,h)]][i],f=face(a,b);return {...f,at:(u,o=0)=>f.at(u+h,o),frame:(u,o=0)=>f.frame(u+h,o)}},sides=h=>[0,1,2,3].map(i=>side(i,h))
  const course=(h,y0,y1,out=0,o)=>k.solid(ring(h),y0,y1,{out,under:true,...o}),brick=draw=>k.using({ink:BRICKS,kind:BRICK},draw),dark=draw=>k.using({ink:DEEP,kind:BRICK},draw),lead=draw=>k.using({ink:LEAD,kind:PLAIN},draw)
  const write=(f,text,u,y,h,o,ink,wide=h*.36,weight=h*.13)=>{const step=wide*1.45,from=u-(text.length-1)*step/2;loose(ink,PLAIN,()=>[...text].forEach((c,i)=>ABC[c]?.split(',').forEach(s=>{const [a,b,c1,d]=[...s].map(Number),q=(p,r)=>n.at(f,from+i*step+(p/2-.5)*wide,y+r*h/4,o);k.beam(q(a,b),q(c1,d),weight,.03)})))}
  const disc=(f,u,y,r,o,c=20)=>n.sheet(f,Array.from({length:c},(_,i)=>[u+Math.cos(i/c*6.2832)*r,y+Math.sin(i/c*6.2832)*r]),o),hoop=(f,u,y,r,o,w,c=20)=>{for(let i=0;i<c;i++){const p=j=>n.at(f,u+Math.cos(j/c*6.2832)*r,y+Math.sin(j/c*6.2832)*r,o);k.beam(p(i),p(i+1),w,w)}},bud=(f,u,y,o,r)=>{const [x,z]=f.at(u,o);k.cone(x,z,r*.4,r,y-r,y,5);k.cone(x,z,r,r*.3,y,y+r,5)}
  const ball=(x,z,y,r,c=12)=>{const q=[-1,-.7,-.25,.25,.7,1];for(let i=1;i<6;i++)k.cone(x,z,Math.sqrt(1-q[i-1]**2)*r+.005,Math.sqrt(1-q[i]**2)*r+.005,y+q[i-1]*r,y+q[i]*r,c)}

  /* ---- The tower ---- */
  story(['Tower of 1875','Turm von 1875'],['Michael Drewsen, owner of the paper mill in Silkeborg, had the idea in 1867. Collecting the money took seven years. L. P. Fenger drew the tower, 25 metres of red brick on granite.','Michael Drewsen, Besitzer der Papierfabrik in Silkeborg, hatte 1867 die Idee. Das Geld zu sammeln dauerte sieben Jahre. L. P. Fenger zeichnete den Turm, 25 Meter roter Backstein auf Granit.'],()=>{
    k.using({ink:'#b3aea3',kind:PAVING},()=>k.solid([[-5.8,-3.9],[-3.8,5.1],[5.4,3.2],[3.5,-5.8]],-.9,0))
    const [F]=sides(2.94),door=[P(2.88,.02),.44,'rect',1.18,2.2,.5,'door']
    k.using({ink:GRANITE,kind:ASHLAR},()=>{course(3.42,-.5,.37);sides(2.94).forEach((f,i)=>{for(const [a,b] of i?[[-2.94,2.94]]:[[-2.94,-.8],[.8,2.94]])block(f,a,b,.37,.94,0,-.3)});block(side(0,3.42),-.95,.95,-.02,.19,.42,-.05)})
    brick(()=>{course(2.88,.37,2.92,0,{openings:[door]});course(2.63,2.9,3.22,.25);course(2.63,3.2,5.2)});dark(()=>course(2.9,2.84,2.92))
    loose(GRANITE,PLAIN,()=>{for(const s of [-1,1])block(F,s*.71-.12,s*.71+.12,.37,2.66,.03,-.2);block(F,-.92,.92,2.62,2.86,.06,-.2)})
    const D=side(0,2.88);loose('#4a3a2c',PLAIN,()=>{block(D,-.02,.02,.42,2.6,-.4,-.5);for(const s of [-1,1])for(const [a,b] of [[.55,1.4],[1.55,2.45]]){block(D,s*.3-.2,s*.3+.2,a,a+.05,-.42,-.5);block(D,s*.3-.2,s*.3+.2,b,b+.05,-.42,-.5);for(const e of [-.2,.16])block(D,s*.3+e,s*.3+e+.04,a,b,-.42,-.5)}})
    // Cornice of the pedestal: brick courses that step out under a dark edge, then a slope of brick.
    dark(()=>{course(2.68,5.14,5.24);course(2.74,5.24,5.34);course(2.8,5.34,5.46)});lead(()=>course(2.86,5.46,5.54));dark(()=>course(2.46,5.54,6.2,.34))
    // The shaft: three tall niches on each side, their arches of three rings of brick.
    const niche=sides(2.4).flatMap(f=>[-1.34,0,1.34].map(u=>[f.at(u),6.3,'round',.66,5.44,.34,'wall']))
    brick(()=>course(2.4,6.1,12.5,0,{openings:niche}))
    for(const f of sides(2.4)){loose('#b98a72',PLAIN,()=>{for(const u of [-1.34,0,1.34])for(const r of [.36,.47,.58])for(let i=0;i<10;i++){const p=j=>n.at(f,u+Math.cos(j/10*Math.PI)*(r+.045),11.41+Math.sin(j/10*Math.PI)*(r+.045),.012);k.beam(p(i),p(i+1),.075,.03)}})
      loose(DEEP,PLAIN,()=>{for(const [a,b] of [[-2.4,-1.67],[-1.01,-.33],[.33,1.01],[1.67,2.4]]){const e=a<-2?.08:0,g=b>2?.08:0;block(f,a-e*.6,b+g*.6,11.18,11.27,.05,-.3);block(f,a-e,b+g,11.27,11.38,.09,-.3);block(f,a-e*.5,b+g*.5,11.38,11.43,.05,-.3)}})}
    dark(()=>{course(2.44,12.42,12.5);course(2.49,12.5,12.58);course(2.55,12.58,12.66)})
    dark(()=>{course(2.5,13.14,13.22);course(2.6,13.22,13.36);course(2.68,13.36,13.42)});lead(()=>{course(2.76,13.42,13.47);course(2.82,13.47,13.53)})
    loose(DEEP,PLAIN,()=>{for(const f of sides(2.5))for(let i=-19;i<=19;i++)block(f,i*.128-.035,i*.128+.035,13.21,13.33,.15)})
  })
  story(['Frieze with the dedication','Fries mit der Widmung'],['Light letters run around the tower: in memory of King Frederik VII, friend of the Danish people and giver of the constitution. The words on the north and west sides are drawn from their sense.','Helle Buchstaben laufen um den Turm: zur Erinnerung an König Friedrich VII., Freund des dänischen Volkes und Geber des Grundgesetzes. Die Worte an Nord- und Westseite sind sinngemäß gezeichnet.'],()=>{
    k.using({ink:FRIEZE,kind:PLAIN},()=>course(2.48,12.66,13.14));sides(2.48).forEach((f,i)=>{const t=['TIL MINDE OM KONGEN','FREDERIK DEN SYVENDE','DET DANSKE FOLKS VEN','GRUNDLOVENS GIVER'][i];write(f,t,0,12.73,.33,.02,LETTER,4.5/t.length/1.45,.05);loose('#8fa3a0',PLAIN,()=>{for(const u of [-1.25,0,1.25])block(f,u-.008,u+.008,12.67,13.13,.012)})})
  })
  story(['Portrait, dates and wreaths','Bildnis, Daten und Kränze'],['The sculptor F. E. Ring added the reliefs, unveiled on Constitution Day 1891. The king looks out above the door. The other sides name his birth, 6 October 1808, the constitution, 5 June 1849, and his death, 15 November 1863.','Der Bildhauer F. E. Ring schuf die Reliefs, enthüllt am Verfassungstag 1891. Über der Tür blickt der König hervor. Die anderen Seiten nennen seine Geburt am 6. Oktober 1808, das Grundgesetz vom 5. Juni 1849 und seinen Tod am 15. November 1863.'],()=>sides(2.63).forEach((f,i)=>{
    const y=4.27
    k.using({ink:BRONZE,kind:PLAIN},()=>{disc(f,0,y,.44,.05)});loose(BRONZE,PLAIN,()=>{hoop(f,0,y,.46,.06,.1);for(const s of [-1,1]){hoop(f,s*1.53,y,.4,.08,.15);for(let j=0;j<26;j++){const a=j/26*6.2832,r=.4+(j%2?.055:-.05);bud(f,s*1.53+Math.cos(a)*r,y+Math.sin(a)*r,.15,.06)}}for(const u of [-1.53,0,1.53]){const t=y+.53;for(const s of [-1,1]){k.beam(n.at(f,u,t,.1),n.at(f,u+s*.15,t+.09,.1),.08,.05);k.beam(n.at(f,u+s*.15,t+.09,.1),n.at(f,u+s*.17,t-.02,.08),.05,.04)}bud(f,u,t+.02,.12,.05)}})
    if(i)[['6','OCTBR','1808'],['5','JUNI','1849'],['XV','NOVBR','1863']][i-1].forEach((t,j)=>write(f,t,0,y+.13-j*.22,.15,.07,'#4f5a58',.085,.024))
    else loose('#c3ccc7',PLAIN,()=>{const o=.1;n.sheet(f,[[-.2,-.34],[.16,-.36],[.22,-.22],[.1,-.12],[.13,.02],[.12,.2],[.02,.31],[-.12,.29],[-.19,.17],[-.19,.09],[-.25,.0],[-.2,-.03],[-.21,-.12],[-.14,-.17],[-.1,-.22]].map(([a,b])=>[a,y+b]),o);k.beam(n.at(f,-.17,y-.02,o+.02),n.at(f,-.08,y-.01,o+.02),.05,.03);k.beam(n.at(f,.05,y+.26,o),n.at(f,.13,y,o),.08,.05);k.beam(n.at(f,-.13,y+.09,o+.01),n.at(f,-.07,y+.1,o+.01),.03,.03);k.beam(n.at(f,-.12,y-.13,o+.01),n.at(f,.05,y-.05,o+.01),.07,.04)})
  }))
  story(['Open hall with the view','Offene Halle mit Aussicht'],['Four arches on three iron columns open every side. From here one looks down to Julsø, about 127 metres below, over woods, heath and a chain of lakes.','Vier Bögen auf drei eisernen Säulen öffnen jede Seite. Von hier geht der Blick hinab zum Julsø, rund 127 Meter tiefer, über Wälder, Heide und eine Kette von Seen.'],()=>{
    const inner=[ring(1.76)],B=1.24
    dark(()=>course(2.29,13.5,13.98,0,{holes:inner}));k.using({ink:'#a99f92',kind:PAVING},()=>k.lid(ring(1.8),13.56));lead(()=>sides(2.29).forEach(f=>block(f,-B,B,13.98,14.03,.03,-.55)))
    brick(()=>{for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]])k.solid([[B,2.29],[2.29,2.29],[2.29,B],[1.76,B],[1.76,1.76],[B,1.76]].map(([a,b])=>P(a*s,b*t)),13.96,15.94)
      // The arches in one piece on their columns.
      for(const f of sides(2.29)){const low=[];for(let i=0;i<4;i++)for(let j=0;j<=8;j++){const a=Math.PI*(1-j/8);low.push([(i-1.5)*.62+Math.cos(a)*.25,15.23+Math.sin(a)*.25])}k.plate(f.frame(0,-.3),[[-B-.02,15.23],...low,[B+.02,15.23],[B+.02,15.94],[-B-.02,15.94]],[],.44)}
      course(2.29,15.92,16.36,0,{holes:inner})})
    for(const f of sides(2.29)){
      loose('#b98a72',PLAIN,()=>{for(let i=0;i<4;i++)for(let j=0;j<8;j++){const p=e=>n.at(f,(i-1.5)*.62+Math.cos(e/8*Math.PI)*.3,15.23+Math.sin(e/8*Math.PI)*.3,-.07);k.beam(p(j),p(j+1),.07,.04)}})
      loose(DEEP,PLAIN,()=>{for(const s of [-1,1]){const a=s<0?-2.29:B,b=s<0?-B:2.29;block(f,a-(s<0?.05:0),b+(s>0?.05:0),15.32,15.38,.04);block(f,a-(s<0?.08:0),b+(s>0?.08:0),15.38,15.46,.08)}block(f,-2.35,2.35,15.92,15.99,.06);block(f,-2.38,2.38,15.99,16.05,.1)})
      loose(BLACK,IRON,()=>{for(const u of [-.62,0,.62]){const [x,z]=f.at(u,-.3);k.box(f.frame(u,-.3),.26,.26,14.02,14.14);k.cone(x,z,.13,.1,14.14,14.24,12);k.cone(x,z,.093,.08,14.24,15.02,12);k.cone(x,z,.1,.1,14.98,15.02,12);k.box(f.frame(u,-.3),.24,.3,15.04,15.14);for(const s of [-1,1]){k.beam(n.at(f,u+s*.125,15.07,-.12),n.at(f,u+s*.125,15.07,-.48),.09,.09)}k.box(f.frame(u,-.3),.31,.36,15.14,15.23)}})
      // Inside: flat relieving arches over the four small ones, and a tie rod.
      const g=face(f.at(1.76,-.53),f.at(-1.76,-.53));loose('#a87a64',PLAIN,()=>{for(let i=0;i<14;i++){const p=j=>n.at(g,1.76+Math.cos(j/14*Math.PI)*1.55,15.45+Math.sin(j/14*Math.PI)*.8,.03);k.beam(p(i),p(i+1),.22,.06)}});loose(BLACK,IRON,()=>k.beam(n.at(g,.05,15.62,.2),n.at(g,3.47,15.62,.2),.03))
    }
    loose('#8d6552',BRICK,()=>{const r=ring(1.8),low=(p)=>[p[0],16.2,p[1]];for(let i=0;i<4;i++){const q=[low(r[i]),low(r[(i+1)%4]),[0,16.62,0]];put(q,[0,-1,0])}})
    loose('#e4e2da',PLAIN,()=>k.box({...G(100)},1.1,1.1,13.56,14.3));loose('#8a8272',IRON,()=>k.box({...G(100)},1.24,1.24,14.3,14.36))
  })
  story(['Brick spire','Backsteinspitze'],['The spire is masonry too, a steep pyramid of brick with four copper balls at its foot and a copper knob on top.','Auch die Spitze ist gemauert, eine steile Pyramide aus Backstein mit vier Kupferkugeln am Fuß und einem Kupferknauf obenauf.'],()=>{
    dark(()=>{course(2.33,16.34,16.42);course(2.42,16.42,16.54);course(2.5,16.54,16.62)});loose(DEEP,PLAIN,()=>{for(const f of sides(2.33))for(let i=-18;i<=18;i++)block(f,i*.128-.035,i*.128+.035,16.41,16.53,.13)});lead(()=>{course(2.57,16.62,16.67);course(2.63,16.67,16.74)})
    const a=ring(1.98).map(p=>[p[0],16.72,p[1]]),b=ring(.09).map(p=>[p[0],23.95,p[1]])
    k.using({ink:'#94705d',kind:BRICK},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;put([a[i],a[j],b[j],b[i]],[a[i][0]+a[j][0],1,a[i][2]+a[j][2]])}});loose(DEEP,PLAIN,()=>a.forEach((p,i)=>k.beam(p,b[i],.1,.1)))
    k.using({ink:'#6d7a75',kind:PLAIN},()=>{k.cone(0,0,.17,.12,23.9,24.05,10);k.cone(0,0,.08,.08,24.05,24.25,10);k.cone(0,0,.08,.2,24.25,24.38,10);k.cone(0,0,.2,.19,24.38,24.55,10);k.cone(0,0,.19,.05,24.55,24.72,10);k.cone(0,0,.04,.005,24.7,25,6)})
    for(const [x,z] of ring(2.26)){dark(()=>k.box({...G(100),x,z},.5,.5,16.72,17));lead(()=>k.box({...G(100),x,z},.62,.62,17,17.07));k.using({ink:'#6d7a75',kind:PLAIN},()=>{k.cone(x,z,.12,.08,17.07,17.16,8);ball(x,z,17.42,.28)})}
  })

  /* ---- The top of the hill ---- */
  const cover=(x,z)=>.02+.3*soft(outside(PLATEAU,x,z),0,9),noise=(x,z)=>Math.sin(x*.11+Math.sin(z*.083)*2)+Math.sin(z*.127+Math.sin(x*.067)*2.4)+.6*Math.sin((x+z)*.31)
  const shades=['#7f6a55','#7b6c50','#777b4c','#83864f'],hex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('')
  const tint=(x,z)=>{if(outside(LAWN,x,z)<2)return '#7c9150';const w=wooded(x,z),v=Math.max(0,Math.min(2.99,(noise(x,z)+2.2)*.68)),i=Math.floor(v);return hex(hex(shades[i],shades[i+1],Math.round((v-i)*4)/4),'#6d6040',Math.round(w*4)/4)}
  loose(GRAVEL,EARTH,()=>k.lid(PLATEAU,-.05))
  // Heather, bracken and forest floor. The colour changes from corner to corner.
  loose('#7f6a4b',EARTH,()=>{const e=4,c=61,q=Array.from({length:c*2+1},(_,j)=>Array.from({length:c*2+1},(_,i)=>{const x=(i-c)*e,z=(j-c)*e;return {p:[x,ground(x,z)+cover(x,z),z],t:[x,z,tint(x,z)],d:outside(PLATEAU,x,z)}}));for(let j=0;j<c*2;j++)for(let i=0;i<c*2;i++){const s=[q[j][i],q[j+1][i],q[j+1][i+1],q[j][i+1]];if(s.some(v=>v.d>0))k.quad(...s.map(v=>v.p),s.map(v=>v.t))}})
  const path=(pts,w)=>loose(SAND,EARTH,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.ceil(f.long/2.5)),p=(u,o)=>{const [x,z]=f.at(u,o);return [x,Math.max(ground(x,z),ground(...f.at(u)))+cover(x,z)+.09,z]};for(let j=0;j<c;j++){const a=j*f.long/c-(j?0:w*.4),b=(j+1)*f.long/c+(j<c-1?0:w*.4);put([p(a,-w),p(b,-w),p(b,0),p(a,0)],[0,1,0]);put([p(a,0),p(b,0),p(b,w),p(a,w)],[0,1,0])}}})
  WAYS.forEach(([w,l])=>path(l,w))
  const top=(x,z)=>ground(x,z)+cover(x,z)
  // Steps of timber down the south slope.
  {const f=face(...STAIR),c=54;loose(TIMBERS,WOOD,()=>{for(let i=0;i<c;i++){const a=f.at((i+.5)*f.long/c,-1),b=f.at((i+.5)*f.long/c,1),y=top(...f.at((i+.5)*f.long/c));k.beam([a[0],y+.06,a[1]],[b[0],y+.06,b[1]],.2,.18)}});path(STAIR,1)}
  /** A fence of round poles, with a cross in every field. */
  const fence=pts=>loose(TIMBERS,WOOD,()=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),c=Math.max(1,Math.round(f.long/2.4)),p=(j,h)=>{const [x,z]=f.at(j*f.long/c);return [x,top(x,z)+h,z]};for(let j=0;j<=c;j++)if(j<c||i===pts.length-1){k.beam(p(j,-.4),p(j,1.08),.15)}for(let j=0;j<c;j++){k.beam(p(j,1.06),p(j+1,1.06),.15);k.beam(p(j,.14),p(j+1,.98),.09);k.beam(p(j,.98),p(j+1,.14),.09)}}})
  fence([[30,-4.5],[18.3,-9.8],[11.7,-12.2],[5.3,-12.5],[-31.6,-4],[-31.4,-1.5],[12,17.3]]);fence([[17.8,20.2],[40.5,33.3],[90,59]]);fence([[30.3,14.6],[44.1,29.5],[92,55]]);fence([[39,-.5],[84,17.5],[112,28.5]])
  k.using({ink:'#b0a794',kind:ASHLAR},()=>{for(const [a,b] of [[[5.9,-6.4],[5.2,-9.4]],[[5.2,-9.4],[-9.5,-6.1]],[[-9.5,-6.1],[-9.2,-4.9]]]){const f=face(a,b);k.solid([f.at(0,.2),f.at(f.long,.2),f.at(f.long,-.2),f.at(0,-.2)],-.5,.42)}})
  /** A bench on iron feet; its back stands towards the bearing turn. */
  const bench=(x,z,turn,y=top(x,z))=>{const a=turn/57.2958,s=Math.sin(a),c=-Math.cos(a),p=(u,o,h)=>[x-c*u+s*o,y+h,z+s*u+c*o];loose('#6c655a',WOOD,()=>{for(const o of [-.2,-.05,.1])k.beam(p(-.9,o,.44),p(.9,o,.44),.12,.04);for(const h of [.6,.76])k.beam(p(-.9,.24+h*.08,h),p(.9,.24+h*.08,h),.04,.11)});loose(BLACK,IRON,()=>{for(const u of [-.7,.7]){k.beam(p(u,-.24,0),p(u,-.2,.44),.05);k.beam(p(u,.28,0),p(u,.18,.44),.05);k.beam(p(u,.18,.42),p(u,.32,.84),.05)}})}
  for(const [a,b] of [[3.75,-1.9],[3.75,1.9]]){const [x,z]=P(b,-a);bench(x,z,170,0)}{const [x,z]=P(-3.8,0);bench(x,z,80,0)}{const [x,z]=P(-.4,3.8);bench(x,z,350,0)}
  for(const [x,z,t] of [[27.8,25.2,30],[30.6,27,30],[-29.6,-2.8,75],[-32.7,51.5,170],[-109.4,-76,80],[-78.3,-163.6,190],[125.2,124.5,90],[124.5,121.1,90],[120.8,169.9,270],[152,167.6,40],[154.8,171.4,40]])bench(x,z,t)
  loose('#5d6468',IRON,()=>{const [x,z]=[13.4,-10.2];k.cone(x,z,.09,.07,-.1,1.25,8);k.beam([x-.1,1.4,z+.35],[x+.08,1.36,z-.35],.2,.2)})
  loose('#4b5a44',WOOD,()=>{for(const [x,z,t] of [[18.1,16.8,28],[20.6,18.2,28],[2.2,-11.9,-13],[111.4,185.8,60]]){const f=face([x-Math.cos(t/57.3)*.6,z-Math.sin(t/57.3)*.6],[x+Math.cos(t/57.3)*.6,z+Math.sin(t/57.3)*.6]),y=top(x,z);for(const u of [.05,1.15])block(f,u-.05,u+.05,y-.2,y+1.5,.05,-.05);block(f,0,1.2,y+.7,y+1.45,.08,.02);loose('#e3ded0',PLAIN,()=>n.sheet(f,[[.08,y+.76],[1.12,y+.76],[1.12,y+1.39],[.08,y+1.39]],.095))}})

  /* ---- Houses and the meeting ground ---- */
  const hut=(a,b,deep,eaves,ridge,{ink=RED,roof=THATCH,front=[],back=[],kind=WOOD,hip=1}={})=>{const y=ground((a[0]+b[0])/2,(a[1]+b[1])/2)+.3,f=face(a,b),g=face(f.at(f.long,-deep),f.at(0,-deep));k.using({ink,kind},()=>n.wall([a,b,f.at(f.long,-deep),f.at(0,-deep)],y-2.5,y+eaves,[...m.rows(f,front.map(([h,l,o])=>[y+h,l,{n:1,over:false,sill:false,kind:'rect',...o}])),...m.rows(g,back.map(([h,l,o])=>[y+h,l,{n:1,over:false,sill:false,kind:'rect',...o}]))],{under:false}));k.using({ink:roof,kind:TILES},()=>k.roof(f.frame(f.long/2,-deep/2),f.long,deep,y+eaves,ridge-eaves,{over:.6,hip}));return y}
  story(['Kiosks','Buden'],['Small timber houses under thatch sell souvenirs and ice cream along the way to the top.','Kleine Holzhäuser unter Reet verkaufen am Weg zum Gipfel Andenken und Eis.'],()=>{
    const shop=[[.9,[2.2,4.6,6.6],{w:1.5,h:1.2}]];hut([101.4,103.4],[109.6,102.5],5,2.5,5.2,{front:shop,back:[[.9,[2.5,5.5],{w:1.4,h:1.1}]]});hut([121.1,151.8],[119.9,145.1],5.8,2.5,5.6,{front:[[.9,[1.8,4.6],{w:1.6,h:1.2}]]});hut([89.1,247.9],[99.2,242.1],7,2.7,6.2,{front:[[.9,[2,5,8],{w:1.6,h:1.3}]],back:[[.9,[3,7],{w:1.6,h:1.3}]]})
  })
  story(['Hotel Himmelbjerget','Hotel Himmelbjerget'],['Drawn in simple form after its outline on the map.','In einfacher Form nach seinem Umriss auf der Karte gezeichnet.'],()=>{const w=[[1,[2,5,8,11,14],{w:1.1,h:1.5}],[4,[2,5,8,11,14],{w:1.1,h:1.4}]];hut([187.2,222],[190.9,205],14,6,10.5,{ink:'#e6e1d4',kind:PLASTER,roof:'#94523f',front:w,back:w,hip:2})})
  story(['Meeting ground','Versammlungsplatz'],['Steen Steensen Blicher called the Danes to festivals here from 1839 on. Up to 7,000 came to hear speeches about freedom and the future of the country. Constitution Day is still marked here on 5 June.','Steen Steensen Blicher rief die Dänen ab 1839 hier zu Festen zusammen. Bis zu 7000 kamen, um Reden über Freiheit und die Zukunft des Landes zu hören. Noch heute wird hier am 5. Juni der Verfassungstag begangen.'],()=>{
    const x=138,z=206,y=top(x,z);loose('#f1efe8',PLAIN,()=>{k.cone(x,z,.11,.05,y,y+13,8);ball(x,z,y+13.1,.14,8)});banner(x,z,y+9.6,{h:3.4,wide:3.1,high:2.3,ink:'#b3202c',mark:'cross',turn:70})
  })
  story(['Women\'s stone','Stein der Frauen'],['On 6 June 1915 about 10,000 people celebrated the vote for women here and an oak was planted. The stone of 1921 by Elias Ølsgaard shows the medieval queens Margrethe, Dagmar and Thyra. Its exact place is estimated.','Am 6. Juni 1915 feierten hier rund 10 000 Menschen das Frauenwahlrecht und pflanzten eine Eiche. Der Stein von 1921 von Elias Ølsgaard zeigt die mittelalterlichen Königinnen Margrethe, Dagmar und Thyra. Sein genauer Platz ist geschätzt.'],()=>{
    const f=face([145.6,153.4],[148.2,155.6]),y=top(147,154.5),c=f.long/2,q=f.frame(c,-.45);k.using({ink:'#aaa598',kind:PLAIN},()=>{k.box(q,3.8,1.3,y-.5,y+.55);k.box(q,1.7,1.1,y+.5,y+1.05);k.plate(f.frame(c,-.45),[[-.72,y+1.05],[.72,y+1.05],[.78,y+2.4],[.7,y+3.5],[.3,y+3.85],[-.35,y+3.7],[-.7,y+3.3],[-.76,y+2]],[],.6)})
    loose('#bdb8ac',PLAIN,()=>{const g=(u,h,o)=>n.at(f,c+u,y+1.05+h,-.13+o);k.beam(g(0,.1,0),g(0,1.6,0),.5,.14);k.beam(g(0,1.6,.02),g(0,1.95,.02),.22,.14);for(const s of [-1,1]){k.beam(g(s*.24,1.5,0),g(s*.34,.9,.03),.12,.1);k.beam(g(s*.14,.1,.06),g(s*.12,1.2,.06),.06,.06)}k.beam(g(-.14,1.98,.03),g(.14,1.98,.03),.07,.12)})
  })
  tree(141.4,147.7,{h:15,kind:'round',ink:'#5a7037'})

  /* ---- Down at the lake: the landing stage and the paddle steamer ---- */
  {const f=face([-14,-541],[72,-501]),y=LAKE+1;loose('#8b7a62',WOOD,()=>{k.solid([f.at(0,5),f.at(f.long,5),f.at(f.long,-4),f.at(0,-4)],y-.3,y);for(let u=1;u<f.long;u+=6)for(const o of [-3.8,4.8]){const [x,z]=f.at(u,o);k.cone(x,z,.16,.16,LAKE-7,y+.9,6)}})
    const white={ink:'#e8e5db',kind:PLASTER,roof:'#94523f',hip:2},near=(a,b,d)=>hut(a,b,d,5,9.5,{...white,front:[[1,[2.5,6,9.5,13],{w:1.2,h:1.6}]]});near([-32,-512],[-32,-530],9);near([100,-428],[124,-422],9)}
  story(['Hjejlen, paddle steamer of 1861','Hjejlen, Raddampfer von 1861'],['The "Golden Plover" has steamed between Silkeborg and Himmelbjerget since 1861 and still sails in summer.','Der „Goldregenpfeifer“ dampft seit 1861 zwischen Silkeborg und dem Himmelbjerget und fährt noch heute im Sommer.'],()=>{
    const g=face([22,-566],[47,-554.4]),q=(u,o,h)=>{const [x,z]=g.at(u,o);return [x,LAKE+h,z]},L=g.long,half=[[0,.25],[3,1.35],[8,2.05],[15,2.1],[21,1.8],[25.5,1.1],[L,.05]],hull=[...half.map(([u,o])=>g.at(u,o)),...[...half].reverse().map(([u,o])=>g.at(u,-o))]
    k.using({ink:'#24262a',kind:PLAIN},()=>k.solid(hull,LAKE-.6,LAKE+1.25,{top:['#a58a63',WOOD]}));k.using({ink:'#8f3a2c',kind:PLAIN},()=>k.solid(hull,LAKE-.7,LAKE+.12,{out:.02}))
    k.using({ink:'#eceae2',kind:PLAIN},()=>{k.solid([g.at(1.2,1),g.at(8.5,1.9),g.at(8.5,-1.9),g.at(1.2,-1)],LAKE+1.2,LAKE+2.5);for(const o of [-2.6,2.6]){const c=Array.from({length:13},(_,i)=>[Math.cos(i/12*Math.PI)*2,LAKE+.9+Math.sin(i/12*Math.PI)*1.7]);k.plate(g.frame(12.8,o),c,[],.9)}
      k.solid([g.at(1,1.7),g.at(16,2),g.at(16,-2),g.at(1,-1.7)],LAKE+3.75,LAKE+3.85)});k.using({ink:'#94673c',kind:WOOD},()=>k.solid([g.at(12.2,1.2),g.at(15,1.2),g.at(15,-1.2),g.at(12.2,-1.2)],LAKE+1.2,LAKE+3.75))
    loose('#23262b',GLASS,()=>{for(const o of [1.62,-1.62])for(let i=0;i<6;i++){const u=2.6+i*1,s=.99+(u-1.2)*.1233+.03;k.beam(q(u,Math.sign(o)*s,1.9),q(u+.55,Math.sign(o)*(s+.07),1.9),.05,.45)}})
    loose('#2b2a2a',IRON,()=>{const [x,z]=g.at(11.2);k.cone(x,z,.32,.3,LAKE+1.2,LAKE+6,10);k.cone(x,z,.36,.36,LAKE+5.7,LAKE+6,10)});loose('#e9e6dc',PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<11;i++){const w=u=>{for(let j=1;j<half.length;j++)if(u<=half[j][0]){const [a,b]=[half[j-1],half[j]];return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]))-.05}return .05},u=8.5+i*1.7,v=Math.min(L-.1,u+1.7);k.beam(q(u,s*w(u),2.15),q(v,s*w(v),2.15),.06);k.beam(q(u,s*w(u),1.2),q(u,s*w(u),2.15),.05)}for(let i=0;i<7;i++)for(const s of [-1,1])k.beam(q(1.5+i*2.3,s*1.65,1.3),q(1.5+i*2.3,s*1.65,3.75),.06)})
    loose('#d9b04a',PLAIN,()=>k.beam(q(L-.2,0,1.25),q(L+1.7,0,1.7),.14));const [fx,fz]=g.at(.4);banner(fx,fz,LAKE+1.2,{h:2.8,wide:1.6,high:1.1,ink:'#b3202c',mark:'cross',turn:240})
  })

  /* ---- Woods, heather and people ---- */
  const free=(x,z,w)=>!WAYS.some(([r,l])=>toLine(l,x,z)<r+w)&&toLine(STAIR,x,z)>1.4+w&&outside(PLATEAU,x,z)>2+w&&outside(LAWN,x,z)>w&&!HOUSES.some(([a,b],i)=>Math.hypot(x-a,z-b)<(i===3?17:8)+w)&&Math.hypot(x-145,z-157.5)>9+w,{roll}=k
  const leaves=['#4f6a35','#5b7540','#48612f','#647b40'],firs=['#34502f','#3b5936'],heather=['#6c5750','#6e5a48','#74605a','#6f7a42','#7c8446'],e=9.5
  for(let j=-25;j<=25;j++)for(let i=-25;i<=25;i++){
    const x=(i+roll()*.9-.45)*e,z=(j+roll()*.9-.45)*e,w=wooded(x,z),near=Math.hypot(x-50,z-30)<62;if(Math.max(Math.abs(x),Math.abs(z))>244)continue
    if(w>.55){if(free(x,z,1.8)&&roll()<.93){const fir=!near&&roll()<.24;tree(x,z,{h:near?5+roll()*5:12+roll()*9,kind:fir?'spruce':near?'round':'crown',ink:fir?firs[j&1]:leaves[Math.floor(roll()*4)]})}}
    else if(free(x,z,.6)){for(let a=0;a<(Math.hypot(x,z)<62?18:8);a++){const p=x+(roll()-.5)*e,q=z+(roll()-.5)*e,s=.35+roll()*.5;if(free(p,q,.3)&&outside(PLATEAU,p,q)>1){const y=top(p,q),ink=heather[Math.floor(Math.max(0,Math.min(4.9,(noise(p,q)+2.2)*.8+roll()*1.6)))];if(Math.hypot(x,z)<62)tree(p,q,{y:y-.12,h:.45+roll()*.7,kind:'bush',ink});else loose(ink,LEAVES,()=>k.cone(p,q,s*1.4,s*.5,y-.2,y+.1+roll()*.2,5,{under:false}))}}
      if(Math.hypot(x,z)>45&&roll()<.045+.1*(noise(x+90,z)>1.2))tree(x,z,{h:2.5+roll()*3.5,kind:roll()<.3?'spruce':'round',ink:leaves[Math.floor(roll()*4)]})}
  }
  const coats=['#a03a35','#33506e','#4a5a3f','#d8d3c5','#2f3136','#8a6b3a','#6b5677'],stand=(x,z,t,i,y=top(x,z))=>person(x,z,t,{y,coat:coats[i%7]})
  ;[[8.5,-4.5,250],[9.4,-3.8,260],[13.2,-9.3,0],[-14,-7,340],[-15,-6.8,350],[-22,-3,300],[7,8.5,320],[8,8.9,310],[20,6,290],[21.2,6.6,285],[30,21,300],[24,17,40],[4,13,200],[46,37,300],[47,38.6,300],[70,49.5,295],[104,106,340],[106,107,350],[122,175,20],[121,177,20],[136,190,90],[140,200,200]].forEach(([x,z,t],i)=>stand(x,z,t,i))
  ;[[1.5,.6,100],[-1.2,1.2,220],[.4,-1.35,10]].forEach(([a,b,t],i)=>{const [x,z]=P(a,b);stand(x,z,t,i+2,13.56)})
}
export const castle={
  id:'himmelbjerget',name:['Himmelbjerget Tower','Turm auf dem Himmelbjerget'],place:['Denmark','Dänemark'],spot:[9.685011,56.1051707],zero:147,dem:'himmelbjerget',usual:2025,seed:1875,reach:240,
  soil:{uGrass:'#7c8a48',uDry:'#8d7a50',uSoil:'#8a7658',uRock:'#8a8072',uTree:'#4a6030'},sun:[158,38],air:['#7fb0dc','#dfe8ec'],haze:.00006,fields:0,farthest:900,sea:{y:LAKE,ink:'#4f7486'},shade:[8,6,95],table:[1,0,20,118],
  clear:(x,z)=>Math.hypot(x-28,z+524)<70||Math.hypot(x-112,z+425)<24||outside(HEATH,x,z)<0,
  stages:[[2025,['Today','Heute'],['The tower of 1875 on its hill, restored and open to visitors in the season.','Der Turm von 1875 auf seinem Hügel, restauriert und in der Saison für Besucher geöffnet.']]],
  home:[[0,10,0],128,7,46],cover:[[0,11.4,0],128,5,45],mini:{view:[[0,12,0],122,12,44],foot:-1.5},
  sights:[
    [['Door side with the king','Türseite mit dem König'],[0,8,0],82,1,28,0,[112,34]],[['Portrait and wreaths','Bildnis und Kränze'],[2.6,4.3,-.5],84,-4,8,0,[112,34]],[['Open hall','Offene Halle'],[0,15.2,0],118,4,10],[['View over Julsø','Blick über den Julsø'],[0,10,0],166,16,42],
    [['Dates on the west side','Daten an der Westseite'],[-1,6,0],285,4,18,0,[260,34]],[['Hill from the lake','Hügel vom See aus'],[0,-30,-60],352,-4,560],[['Hjejlen at the landing stage','Hjejlen am Anleger'],[36,LAKE+4,-548],318,14,58],[['Meeting ground and women\'s stone','Versammlungsplatz und Stein der Frauen'],[146.6,-3.2,154.8],212,13,14],[['From the air','Aus der Luft'],[10,0,10],205,32,190]
  ],
  cuts:[],
  story:[
    ['The "Mountain of Heaven" stands 147 metres above the sea. It is no mountain and not even a real hill, but the edge of a plateau that water cut into a slope during and after the last ice age. Lake Julsø lies about 127 metres below.','Der „Himmelsberg“ ragt 147 Meter über das Meer. Er ist kein Berg und nicht einmal ein echter Hügel, sondern der Rand einer Hochfläche, in die das Wasser während und nach der letzten Eiszeit einen Hang schnitt. Der Julsø liegt rund 127 Meter tiefer.'],
    ['The poet and priest Steen Steensen Blicher made the hill a place of politics. From 1839 he called people here to festivals with speeches and songs. When the owner refused entry in 1840, King Christian VIII bought the top so that everyone could come.','Der Dichter und Pfarrer Steen Steensen Blicher machte den Hügel zu einem Ort der Politik. Ab 1839 rief er hier zu Festen mit Reden und Liedern zusammen. Als der Besitzer 1840 den Zutritt verweigerte, kaufte König Christian VIII. die Kuppe, damit alle kommen konnten.'],
    ['Frederik VII signed the constitution of 5 June 1849 that ended absolute rule in Denmark. After his death the paper maker Michael Drewsen proposed a tower for him. It was opened in 1875.','Friedrich VII. unterzeichnete das Grundgesetz vom 5. Juni 1849, das den Absolutismus in Dänemark beendete. Nach seinem Tod schlug der Papierfabrikant Michael Drewsen einen Turm für ihn vor. Er wurde 1875 eingeweiht.'],
    ['In 1892 Bjørnstjerne Bjørnson spoke here for peace before 20,000 to 30,000 people. In 1915 about 10,000 celebrated that women had won the vote.','1892 sprach Bjørnstjerne Bjørnson hier vor 20 000 bis 30 000 Menschen für den Frieden. 1915 feierten rund 10 000, dass die Frauen das Wahlrecht erhalten hatten.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Himmelbjerget (Danish)','https://lex.dk/Himmelbjerget'],['Himmelbjerget: the tower','https://himmelbjerget.dk/en/the-himmelbjerg-tower/'],['Himmelbjerget: the memorials','https://himmelbjerget.dk/en/memorials/'],['Danish Nature Agency: Himmelbjerget and Slåensø','https://eng.naturstyrelsen.dk/experience-nature/in-the-countryside/himmelbjerget-and-slaaensoe/attractions'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://doi.org/10.5270/ESA-c5d3d65'],['ESA WorldCover 2021','https://esa-worldcover.org/']],
  about:['The plan of the tower, the paths and the edge of the heath follow OpenStreetMap. The tower was measured in two photographs fitted to that plan and to its height of 25 metres, so its parts should be right to about two decimetres. The dedication could be read on two sides only, the words on the other two are drawn from their sense. The hill and the land to the horizon follow satellite heights every 30 metres, the summit was shaped by hand. Kiosks, hotels, the women\'s stone and the steamer are simplified after photographs or the map, and trees are placed freely. The stairs inside are not shown.','Grundriss des Turms, Wege und Rand der Heide folgen OpenStreetMap. Der Turm wurde in zwei Fotografien vermessen, die an diesen Grundriss und an seine Höhe von 25 Metern angepasst sind, seine Teile dürften auf etwa zwei Dezimeter stimmen. Die Widmung war nur auf zwei Seiten lesbar, die Worte auf den beiden anderen sind sinngemäß gezeichnet. Der Hügel und das Land bis zum Horizont folgen Satellitenhöhen alle 30 Meter, die Kuppe ist von Hand geformt. Buden, Hotels, der Stein der Frauen und der Dampfer sind nach Fotografien oder der Karte vereinfacht, die Bäume frei gesetzt. Die Treppe im Inneren ist nicht gezeigt.'],
  land,build
}
