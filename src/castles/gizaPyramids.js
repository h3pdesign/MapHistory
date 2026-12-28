import {ASHLAR,CASING,PLAIN,ROCK,RUBBLE,WOOD} from './kit.js'
import {box,FIRST,KHAFRE,KHUFU,MENKAURE,NOW} from './gizaLand.js'

// The pyramids of Giza, their passages and chambers. Passages are the inches of Petrie's survey (1880 to 1882) from the middle of
// each pyramid: north, east and up from the pavement.
const WHITE='#e8d9b4',CORE='#d6c09a',CORE_='#ccb58c',GRANITE='#a98672'
const TODAY=[NOW+1,1e4],DONE=FIRST+1
const chance=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)}

/* Four faces and a floor. rows: courses for the joints. shades: [height, ink] of the lowest courses. */
function smooth(k,p,{from=0,ink=WHITE,rows=p.rows,granite=0,kind=CASING}={}){
  const {x,z,half,high,y}=p,at=h=>half*(1-h/high),v=h=>h/high*rows,face=(h0,h1,colour)=>k.using({ink:colour,kind},()=>{
    for(let i=0;i<4;i++){
      const [c,s]=[[0,1],[1,0],[0,-1],[-1,0]][i],a=at(h0),b=at(h1),q=(u,r,h)=>[x+c*r+s*u,y+h,z+s*r-c*u],n=[c*.785,.62,s*.785]
      if(h1<high)k.quad(q(-a,a,h0),q(a,a,h0),q(b,b,h1),q(-b,b,h1),[[-a/1.7,v(h0)],[a/1.7,v(h0)],[b/1.7,v(h1)],[-b/1.7,v(h1)]],[n,n,n,n]);else k.tri(q(-a,a,h0),q(a,a,h0),[x,y+high,z],[[-a/1.7,v(h0)],[a/1.7,v(h0)],[0,rows]],[n,n,n])
    }
  })
  if(granite)face(from,granite,GRANITE)
  face(granite||from,high,ink)
  k.using({ink,kind},()=>{const a=at(from);k.quad([x-a,y+from,z-a],[x+a,y+from,z-a],[x+a,y+from,z+a],[x-a,y+from,z+a])})
}
/**
 * The core without its casing: courses in steps with broken edges. top: height of the uppermost stone; heights: of the courses, else even;
 * n: stones on each side; back: metres behind the lost casing; dent(side, along, height): metres knocked out; casing: height above which it is kept.
 */
function steps(k,p,{top,rows,n=14,back=2.6,rough=.9,ink=CORE,dent=()=>0,bottom=-1.2,casing=1e9,seed=0,cap=0,capInk=WHITE}){
  const {x,z,half,high,y}=p,levels=[bottom],slope=half/high
  // The courses of the Great Pyramid grow thinner upwards from 1.5 metres; now and then a thicker one follows.
  const tall=Array.from({length:rows},(_,i)=>1.35-.72*(i/rows)**.55+((i%33)<4?.22:0)),sum=tall.reduce((a,b)=>a+b),f=top/sum;let h=0
  for(const t of tall)levels.push(h+=t*f)
  const ring=j=>{
    const h=Math.max(0,levels[j]),r=Math.max(1.2,half-h*slope-(h>casing?0:back)),out=[]
    for(let s=0;s<4;s++)for(let i=0;i<n;i++){
      // Even points in the lower part keep their distance, so that stones look alike in all courses.
      const u=i/n*2-1,g=j*61+s*17+i+seed,e=i?rough*(chance(g)**2)*(h>casing?.12:1):rough*(.4+1.2*chance(g)),d=Math.min(r*.6,e+dent(s,u*r,h)),q=r-d,along=i?u*r+(chance(g+.5)-.5)*r/n*.7:-(r-e)
      const [c,w]=[[1,0],[0,-1],[-1,0],[0,1]][s],[a,b]=i?[q,along]:[r-e,along]
      out.push([x+c*a+w*b,z+w*a-c*b])
    }
    return out.reverse()
  }
  const m=4*n,quad=(a,b,c,d,t,tone)=>k.using({tone},()=>k.quad(a,b,c,d,t)),P=([a,b],h)=>[a,y+h,b]
  let low=ring(0);const first=low
  for(let j=0;j<rows;j++){
    const h0=levels[j],h1=levels[j+1],next=j<rows-1?ring(j+1):null,paint=h0>casing?{ink:capInk,kind:CASING}:{ink:j%5===2?CORE_:ink,kind:ASHLAR}
    k.using(paint,()=>{
      for(let i=0;i<m;i++){
        const e=(i+1)%m,a=low[i],b=low[e],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=i*3.1,w=h0>casing?l/1.7:l*.62,v0=h0>casing?j:j*.43+.01,v1=h0>casing?j+1:j*.43+.42,tone=.86+.22*chance(j*31+i*7+seed)
        quad(P(b,h0),P(a,h0),P(a,h1),P(b,h1),[[u,v0],[u+w,v0],[u+w,v1],[u,v1]],tone)
        if(next){const c=next[i],d=next[e];quad(P(b,h1),P(a,h1),P(c,h1),P(d,h1),[[u,v0+.05],[u+w,v0+.05],[u+w,v1-.03],[u,v1-.03]],1.06)}
        else k.tri(P(b,h1),P(a,h1),[x,y+h1,z],[[0,.1],[w,.1],[0,.3]])
      }
    })
    if(next)low=next
  }
  k.using({ink},()=>{for(let i=0;i<m;i++)k.tri(P(first[i],bottom),P(first[(i+1)%m],bottom),[x,y+bottom,z],[[0,0],[1,0],[0,1]])})
}

/* ---- Rooms: bodies turned inside out ---- */
/** A hollow through a row of cross sections, each a ring of points in the same order. */
export function hollow(k,rows){
  const n=rows[0].length,mid=r=>r.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]),[a,b]=rows,c=mid(a),go=mid(b).map((v,i)=>v-c[i]);let s=[0,0,0]
  for(let i=0;i<n;i++){const p=a[i].map((v,j)=>v-c[j]),q=a[(i+1)%n].map((v,j)=>v-c[j]);s=[s[0]+p[1]*q[2]-p[2]*q[1],s[1]+p[2]*q[0]-p[0]*q[2],s[2]+p[0]*q[1]-p[1]*q[0]]}
  if(s[0]*go[0]+s[1]*go[1]+s[2]*go[2]>0)rows=rows.map(r=>[...r].reverse())
  k.using({part:'room'},()=>{
    let far=0
    for(let j=1;j<rows.length;j++){
      const p=rows[j-1],q=rows[j],l=Math.hypot(...mid(p).map((v,i)=>v-mid(q)[i]));let w=0
      for(let i=0;i<n;i++){const e=(i+1)%n,t=Math.hypot(...p[i].map((v,g)=>v-p[e][g]));k.quad(p[i],p[e],q[e],q[i],[[far,w],[far,w+t],[far+l,w+t],[far+l,w]]);w+=t}
      far+=l
    }
    for(const [r,turn] of [[rows[0],true],[rows.at(-1),false]]){const c=mid(r);for(let i=0;i<n;i++){const t=turn?[c,r[(i+1)%n],r[i]]:[c,r[i],r[(i+1)%n]];k.tri(...t,t.map(q=>[Math.abs(q[0]-c[0])>Math.abs(q[2]-c[2])?q[0]:q[2],q[1]]))}}
  })
}
/** A profile [[across, up], ...] pushed from one place to another, both [x, y, z]; across lies level at right angles to the way. */
export const shaft=(k,profile,...places)=>{const [a,b]=[places[0],places.at(-1)],l=Math.hypot(b[0]-a[0],b[2]-a[2]),s=[-(b[2]-a[2])/l,(b[0]-a[0])/l];hollow(k,places.map(p=>profile.map(([u,h])=>[p[0]+s[0]*u,p[1]+h,p[2]+s[1]*u])))}
const gang=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],gable=(w,h,rise)=>[[-w/2,0],[w/2,0],[w/2,h],[0,h+rise],[-w/2,h]]
const story=(k,name,text,draw)=>k.using({item:{name,text}},draw)

export function pyramids(k,ground,own){
  const during=(span,draw)=>k.using({span},draw)
  /* ---- Khufu ---- */
  const I=.0254,at=(n,e,y)=>[KHUFU.x+e*I,KHUFU.y+y*I,KHUFU.z-n*I],E=287,W=41.5*I,H=47.2*I,LOW=1.342*H/1.2*1.0
  const K=['The Great Pyramid of Khufu','Die Große Pyramide des Cheops']
  const kText=['230.3 metres long on each side and 146.6 metres high when new, with about 2.3 million blocks. The sides differ by only a few centimetres and point to the north to within a fifteenth of a degree. For 3,800 years nothing built by people was higher. The base, the slope and the inside are measured by Petrie.','Jede Seite war 230,3 Meter lang, die Höhe neu 146,6 Meter, aus rund 2,3 Millionen Blöcken. Die Seiten weichen nur um wenige Zentimeter voneinander ab und zeigen auf ein Fünfzehntel Grad genau nach Norden. 3.800 Jahre lang war kein Bauwerk der Menschen höher. Grundfläche, Neigung und Inneres sind nach Petries Messung gezeichnet.']
  during([DONE,NOW],()=>story(k,K,kText,()=>smooth(k,KHUFU)))
  during(TODAY,()=>story(k,K,['Without its white casing, which was carried off for the buildings of Cairo after the earthquake of 1303, it is about 138.5 metres high. Some casing stones are left at the foot of the north side. The courses are counted and the size of the pyramid is measured; the single broken stones are made up.','Ohne die weiße Verkleidung, die nach dem Erdbeben von 1303 für die Bauten Kairos abgetragen wurde, ist sie noch rund 138,5 Meter hoch. Am Fuß der Nordseite liegen noch einige Verkleidungssteine. Die Zahl der Lagen und die Größe sind gemessen, die einzelnen zerbrochenen Steine erfunden.'],()=>{
    // North is the second side: the entrance lies in a hollow of the masonry.
    steps(k,KHUFU,{top:137.4,rows:201,n:20,back:2.7,rough:1.5,dent:(s,u,h)=>s===1&&Math.abs(u-7)<11&&h>12&&h<30?4.5*(1-Math.abs(h-20)/11):0})
  }))
  // The great gables above the entrance, bare since the casing is gone.
  during(TODAY,()=>k.using({ink:'#cdb488',kind:PLAIN},()=>{for(const [y,w] of [[19.4,3.4],[21.7,3.4]])for(const s of [-1,1]){const x=KHUFU.x+E*I,z=KHUFU.z-94.5;k.beam([x,y+3,z],[x+s*w,y+.4,z],3.4,1.5)}}))
  during(TODAY,()=>k.using({ink:WHITE,kind:CASING},()=>{for(let i=0;i<14;i++){const x=KHUFU.x-14+i*2.2+(chance(i)-.5)*.3,z=KHUFU.z-KHUFU.half;if(i===3||i===9)continue;k.sweep([x,x+2.1].map(u=>[[u,0,z],[u,0,z+3.4],[u,1.48,z+3.4],[u,1.48,z+1.16]]))}}))
  // Below: open in every year.
  const always=[-1e4,1e4],inside=(name,text,draw,span=[DONE,1e4])=>during(span,()=>k.using({item:{name,text},part:'room'},draw)),LIME={ink:'#cbb78e',kind:ASHLAR},RED={ink:GRANITE,kind:CASING},ROCKY={ink:'#a98f66',kind:PLAIN}
  const desc=['Descending passage','Absteigender Gang'],descText=['Barely more than a metre wide and high, it runs dead straight for 105 metres through masonry and rock. Measured by Petrie.','Kaum mehr als einen Meter breit und hoch, führt er 105 Meter schnurgerade durch Mauerwerk und Fels. Vermessen von Petrie.']
  k.using(LIME,()=>{
    inside(desc,descText,()=>shaft(k,gang(W,LOW),at(4010.3,E,668.2),at(306.2,E,-1181.1)),[-1e4,NOW])
    inside(desc,descText,()=>shaft(k,gang(W,LOW),at(3890,E,608.1),at(306.2,E,-1181.1)),TODAY)
  })
  k.using(ROCKY,()=>{
    inside(['Subterranean chamber','Felsenkammer'],['Cut 30 metres deep in the rock and never finished. Perhaps it was the first plan for the burial, perhaps it had a meaning of its own.','30 Meter tief in den Fels geschlagen und nie vollendet. Vielleicht war sie der erste Plan für das Grab, vielleicht hatte sie eine eigene Bedeutung.'],()=>{
      shaft(k,gang(W,H*.78),at(306,E,-1181),at(-40.2,E,-1178))
      shaft(k,[[-276.5*I,-60*I],[-60*I,-74*I],[60*I,-95*I],[276.5*I,-30*I],[276.5*I,0],[-276.5*I,0]].map(([u,h])=>[u,h]),at(-40.3,25.9,-1056.2),at(-366.1,25.9,-1056.2))
      shaft(k,gang(.75,.75),at(-366.2,E,-1219),at(-1012.3,E,-1213))
    },always)
  })
  const N1=[3016.3,179.9],N2=[1626.8,852.6]
  k.using(LIME,()=>{
    inside(['Ascending passage','Aufsteigender Gang'],['Three granite blocks still plug its lower end. Robbers, or the men of the caliph al-Mamun in the 9th century, dug around them.','An seinem unteren Ende stecken noch drei Verschlussblöcke aus Granit. Räuber, oder im 9. Jahrhundert die Leute des Kalifen al-Mamun, gruben sich um sie herum.'],()=>shaft(k,gang(W,LOW),at(...[N1[0],E,N1[1]]),at(N2[0],E,N2[1])))
    // Seven corbels on each side bring the walls of the Grand Gallery together.
    const a=41*I,low=1.8,wide=[[a,0],[a,low]];for(let i=1;i<=7;i++){const x=a-i*.0755,y=low+(i-1)*.86;wide.push([x,y],[x,Math.min(y+.86,8.6)])}
    const profile=[...wide,...wide.map(([u,h])=>[-u,h]).reverse()]
    inside(['Grand Gallery','Große Galerie'],['46.7 metres long and 8.6 metres high. Seven corbels on each side, each 7.5 centimetres further in, carry the load of the pyramid past the roof. Holes in the benches probably held the granite plugs until the burial.','46,7 Meter lang und 8,6 Meter hoch. Sieben Vorsprünge auf jeder Seite, jeder 7,5 Zentimeter weiter innen, leiten die Last an der Decke vorbei. Löcher in den Bänken hielten wohl die Granitblöcke bis zum Begräbnis fest.'],()=>shaft(k,profile,at(1626.7,E,852.6),at(-61.3,E,1689)))
    during([DONE,1e4],()=>k.using({part:'core',ink:'#bda679'},()=>{for(const s of [-1,1])k.sweep([[1560,885],[10,1653]].map(([n,y])=>[[s*E*0+s*20.6,0],[s*41,0],[s*41,23],[s*20.6,23]].map(([e,h])=>at(n,E+e,y+h))))}))
    inside(["Queen's Chamber",'Königinnenkammer'],['It never held a queen: the name comes from its gabled roof, as Arab visitors knew it from the tombs of women. Its floor stayed rough. The niche in the east wall perhaps held a statue of the king.','Hier lag nie eine Königin: Der Name kommt vom Giebeldach, wie es arabische Besucher von Frauengräbern kannten. Der Boden blieb rau. In der Nische der Ostwand stand vielleicht eine Statue des Königs.'],()=>{
      shaft(k,gang(W,H),at(1520,E,862),at(215,E,858));shaft(k,gang(W,1.7),at(214.9,E,836),at(103.1,E,836))
      shaft(k,gable(205.8*I,184.5*I,60*I),at(0,308,834.4),at(0,81.5,834.4))
      const nz=-25;for(const [w,y0,y1] of [[61.5,0,67],[51,67.2,94],[41,94.2,122],[31,122.2,150],[20,150.2,184]])shaft(k,gang(w*I,(y1-y0)*I),at(nz,349,834.4+y0),at(nz,308.2,834.4+y0))
    })
    for(const [n,a,up] of [[103.2,39.1,1],[-103.2,39.6,-1]])inside(['Shaft of the Queen’s Chamber','Schacht der Königinnenkammer'],['Only about 20 centimetres wide. Robots found its end 63 metres up in 1993 and 2002: a small slab of stone with two copper pins. What it was for is unknown.','Nur rund 20 Zentimeter breit. Roboter fanden 1993 und 2002 nach 63 Metern sein Ende: eine kleine Steinplatte mit zwei Kupferstiften. Wozu er diente, ist unbekannt.'],()=>{const c=Math.cos(a*Math.PI/180)*61/I,s=Math.sin(a*Math.PI/180)*61/I;shaft(k,gang(.3,.3),at(n,253,893),at(n+up*78,253,893),at(n+up*(78+c),253,893+s))})
  })
  k.using(RED,()=>{
    inside(["King's Chamber",'Königskammer'],['10.5 by 5.2 metres, all of granite from Aswan, 850 kilometres up the Nile. Nine beams of 25 to 80 tonnes form the ceiling, 43 metres above the desert stands the empty sarcophagus. Measured by Petrie.','10,5 mal 5,2 Meter, ganz aus Granit von Assuan, 850 Kilometer den Nil hinauf. Neun Balken von 25 bis 80 Tonnen bilden die Decke, 43 Meter über der Wüste steht der leere Sarkophag. Vermessen von Petrie.'],()=>{
      shaft(k,gang(W,1.12),at(-61.5,E,1692.8),at(-113.6,E,1692.8));shaft(k,gang(65*I,148*I),at(-113.8,E,1692.8),at(-229.8,E,1692.8));shaft(k,gang(W,1.11),at(-230,E,1692.8),at(-330.4,E,1692.8))
      shaft(k,gang(206.3*I,230*I),at(-433.75,305,1692.8),at(-433.75,-107.3,1692.8))
    })
    during([DONE,1e4],()=>k.using({part:'core',ink:'#7b5a4c'},()=>{const [x,y,z]=at(-420,-55,1692.8);k.solid(box(x-.49,x+.49,z-1.14,z+1.14),y,y+1.05,{holes:[box(x-.34,x+.34,z-.99,z+.99)],top:['#7b5a4c',PLAIN]});k.lid(box(x-.34,x+.34,z-.99,z+.99),y+.2,[]);k.lid(box(x-.34,x+.34,z-.99,z+.99),y+.2,[],true)}))
    inside(['Relieving chambers','Entlastungskammern'],['Five low spaces above one another take the weight off the ceiling. The top one is roofed with a gable of limestone. Builders’ marks there name Khufu. Their height is drawn after plans and is approximate.','Fünf niedrige Räume übereinander nehmen das Gewicht von der Decke. Den obersten deckt ein Giebel aus Kalkstein. Bauzeichen dort nennen Cheops. Ihre Höhen sind nach Plänen gezeichnet und nur ungefähr.'],()=>{
      for(const y of [50.4,53,55.6,58.2])shaft(k,gang(206*I,.85),[...at(-433.75,300,0)].map((v,i)=>i===1?y:v),[...at(-433.75,-170,0)].map((v,i)=>i===1?y:v))
      shaft(k,gable(206*I,1,1.7),[...at(-433.75,300,0)].map((v,i)=>i===1?60.8:v),[...at(-433.75,-170,0)].map((v,i)=>i===1?60.8:v))
    })
  })
  k.using(LIME,()=>{
    for(const [n,a,up,end] of [[-330.4,32.6,1,1],[-537.1,45,-1,1]]){
      const t=Math.tan(a*Math.PI/180),y0=(1692.8+36)*I,n0=n*I+up*1.8,slope=KHUFU.half/KHUFU.high,run=(KHUFU.half-up*n0-y0*slope)/(1+t*slope)
      for(const [span,less] of [[[DONE,NOW],.02],[TODAY,3.4]])inside(['Shaft of the King’s Chamber','Schacht der Königskammer'],['About 20 centimetres wide, it runs up to the face of the pyramid. Whether it was meant for air or for the way of the soul to the stars is disputed.','Rund 20 Zentimeter breit, führt er bis zur Außenseite. Ob er der Luft diente oder dem Weg der Seele zu den Sternen, ist umstritten.'],()=>{const p=(m,y)=>[KHUFU.x+2.4,y,KHUFU.z-m];shaft(k,gang(.3,.3),p(n*I,y0),p(n0,y0),p(n0+up*(run-less),y0+(run-less)*t))},span)
    }
  })
  k.using(ROCKY,()=>{
    inside(['Well shaft','Brunnenschacht'],['A rough tunnel from the foot of the gallery down to the descending passage, perhaps the way out for the workmen who let the plugs slide. Its course is simplified.','Ein roher Gang vom Fuß der Galerie hinab zum absteigenden Gang, vielleicht der Ausweg der Arbeiter, die die Verschlusssteine gleiten ließen. Sein Verlauf ist vereinfacht.'],()=>{const x=KHUFU.x+5.6;hollow(k,[[1600,850],[1590,600],[1540,220],[1330,-130],[960,-560],[620,-940]].map(([n,y])=>[[-.35,-.35],[.35,-.35],[.35,.35],[-.35,.35]].map(([u,w])=>[x+u,y*I,KHUFU.z-n*I+w])))})
    inside(['Robbers’ tunnel','Grabräubergang'],['Today visitors come in here. It is said to have been driven by the men of the caliph al-Mamun around 832; it may be older. Its course is simplified.','Heute betreten hier die Besucher die Pyramide. Der Gang soll um 832 von den Leuten des Kalifen al-Mamun getrieben worden sein, vielleicht ist er älter. Sein Verlauf ist vereinfacht.'],()=>shaft(k,gang(1.3,1.9),[KHUFU.x,6.6,KHUFU.z-105],[KHUFU.x,6.3,KHUFU.z-79],[KHUFU.x+5.4,6.6,KHUFU.z-72]),[832,1e4])
  })
  k.using({ink:'#8f7f9c',kind:PLAIN},()=>{
    inside(['North Face Corridor (found 2023)','Gang hinter der Nordseite (2023 entdeckt)'],['About 9 metres long and 2 metres wide and high, behind the gables of the entrance. Found with muons and seen with a camera pushed through a joint. Nobody has entered it.','Rund 9 Meter lang und je 2 Meter breit und hoch, hinter den Giebeln des Eingangs. Mit Myonen gefunden und mit einer Kamera durch eine Fuge gesehen. Betreten hat ihn niemand.'],()=>shaft(k,gable(2,1.5,.6),[KHUFU.x+E*I,20,KHUFU.z-89],[KHUFU.x+E*I,20,KHUFU.z-80]))
    inside(['Big Void (muons, 2017)','Großer Hohlraum (Myonen, 2017)'],['Particles from space, counted below and beside the pyramid, show an empty space at least 30 metres long above the Grand Gallery. Its exact shape, its slope and its purpose are unknown: this body only marks the place.','Teilchen aus dem All, unter und neben der Pyramide gezählt, zeigen einen mindestens 30 Meter langen Hohlraum über der Großen Galerie. Genaue Form, Neigung und Zweck sind unbekannt: Dieser Körper zeigt nur den Ort.'],()=>hollow(k,[[36,58],[34,57],[4,66],[2,67]].map(([n,y],i)=>Array.from({length:8},(_,j)=>{const r=i%3?2.6:.9,a=j/8*6.283;return [KHUFU.x+E*I+Math.cos(a)*r*.8,y+Math.sin(a)*r,KHUFU.z-n]}))))
  })

  /* ---- Khafre ---- */
  const F=['The Pyramid of Khafre','Die Pyramide des Chephren'],B=KHAFRE.y
  during([-2493,NOW],()=>story(k,F,['215.3 metres long on each side and 143.9 metres high, steeper than its neighbour and standing ten metres higher, so it looks the taller one. The lowest course of its casing was red granite.','215,3 Meter Seitenlänge und 143,9 Meter Höhe. Sie ist steiler als ihre Nachbarin und steht zehn Meter höher, darum wirkt sie größer. Die unterste Lage der Verkleidung war roter Granit.'],()=>smooth(k,KHAFRE,{granite:1.05})))
  during(TODAY,()=>story(k,F,['The only one of the three that keeps a part of its casing, on the uppermost quarter. About 136.4 metres of it stand. Size and slope are measured, the edge of the casing follows photographs, the single stones are made up.','Als einzige der drei trägt sie noch einen Teil ihrer Verkleidung, am obersten Viertel. Rund 136,4 Meter stehen noch. Größe und Neigung sind gemessen, der Rand der Verkleidung folgt Fotos, die einzelnen Steine sind erfunden.'],()=>steps(k,KHAFRE,{top:136.4,rows:150,n:18,back:3,rough:1.9,casing:103,seed:500,ink:'#d2bb92',capInk:'#cdbb95'})))
  const f=(e,y,n)=>[KHAFRE.x+e,B+y,KHAFRE.z-n],fe=12.45,ft=['Two passages lead in from the north, one through the masonry and one from the pavement before it. They join below and run level into the chamber. Length and slope are measured; where they join is approximate.','Zwei Gänge führen von Norden hinein, einer durch das Mauerwerk und einer vom Pflaster davor. Sie treffen sich unten und führen eben in die Kammer. Länge und Neigung sind gemessen, die Stelle ihres Zusammentreffens ist ungefähr.'],fn=['Passages of Khafre’s pyramid','Gänge der Chephrenpyramide']
  k.using({ink:'#b58a72',kind:CASING},()=>{
    for(const [span,m] of [[[-2493,NOW],0],[TODAY,3.2]])inside(fn,ft,()=>shaft(k,gang(1.05,1.33),f(fe,11.54-m*.488,KHAFRE.half-11.54/1.3367-m),f(fe,-2.3,KHAFRE.half-11.54/1.3367-28.3)),span)
  })
  k.using(ROCKY,()=>{
    inside(fn,ft,()=>{shaft(k,gang(1.05,1.8),f(fe,-2.3,70.6),f(fe,-2.3,3.8));shaft(k,gang(1.05,1.3),f(fe,-.1,KHAFRE.half+9),f(fe,-13.4,KHAFRE.half-20.2),f(fe,-13.4,KHAFRE.half-37.5),f(fe,-2.5,46.5))},[-2519,1e4])
    inside(['Lower chamber','Untere Kammer'],['Cut into the rock beside the lower passage, 10.5 by 3.1 metres. Perhaps it was for offerings.','Neben dem unteren Gang in den Fels geschlagen, 10,5 mal 3,1 Meter. Vielleicht für Opfergaben.'],()=>shaft(k,gable(3.13,1.9,.7),f(fe-.6,-13.4,78),f(fe-11.1,-13.4,78)),[-2519,1e4])
  })
  k.using({ink:'#c7ad82',kind:PLAIN},()=>inside(['Burial chamber of Khafre','Grabkammer des Chephren'],['14.2 by 5 metres, cut into the rock and roofed with a gable of limestone. The granite sarcophagus is let into the floor. Giovanni Belzoni reached it in 1818 and wrote his name on the wall.','14,2 mal 5 Meter, in den Fels geschlagen und mit einem Giebel aus Kalkstein gedeckt. Der Sarkophag aus Granit ist in den Boden eingelassen. Giovanni Belzoni erreichte sie 1818 und schrieb seinen Namen an die Wand.'],()=>shaft(k,gable(4.97,5.24,1.59),f(15.6,-2.3,1.2),f(1.44,-2.3,1.2)),[-2519,1e4]))
  during([-2493,1e4],()=>k.using({part:'core',ink:'#6b5049',kind:PLAIN},()=>{const [x,y,z]=f(3.4,-2.3,1.2);k.solid(box(x-.53,x+.53,z-1.32,z+1.32),y,y+.5)}))

  /* ---- Menkaure ---- */
  const M=['The Pyramid of Menkaure','Die Pyramide des Mykerinos'],C=MENKAURE.y
  during([-2471,NOW],()=>story(k,M,['Only 65.5 metres high, but its lowest sixteen courses, a quarter of the height, were cased in red granite from Aswan. Much of the granite was never smoothed, because the king died first.','Nur 65,5 Meter hoch, doch die untersten sechzehn Lagen, ein Viertel der Höhe, waren mit rotem Granit aus Assuan verkleidet. Vieles davon wurde nie geglättet, weil der König vorher starb.'],()=>smooth(k,MENKAURE,{granite:16.4})))
  during(TODAY,()=>{
    story(k,M,['About 61 metres of it stand. The gash in the north side was torn in 1196, when al-Aziz Uthman, a son of Saladin, tried for eight months to pull the pyramid down. In 2025 two small voids filled with air were measured behind smoothed granite on the east side.','Rund 61 Meter stehen noch. Die Bresche in der Nordseite stammt von 1196, als al-Aziz Uthman, ein Sohn Saladins, acht Monate lang versuchte, die Pyramide abzureißen. 2025 wurden auf der Ostseite hinter geglättetem Granit zwei kleine Hohlräume voller Luft gemessen.'],()=>steps(k,MENKAURE,{top:61.4,rows:78,n:13,back:1.8,rough:1.3,seed:900,dent:(s,u,h)=>s===1&&h>8&&h<42?Math.max(0,1-Math.abs(u-1.5+(h-24)*.05)/4.2)*6.5*Math.min(1,(h-8)/5,(42-h)/7):0}))
    // The lowest courses keep their granite.
    k.using({ink:'#bba792',kind:ASHLAR},()=>{const h=(s,a,b,rows)=>{for(let j=0;j<rows;j++){const r=MENKAURE.half-j*1.02*.805-.2,q=u=>s===0?[[MENKAURE.x+u,MENKAURE.z-r],[MENKAURE.x+u,MENKAURE.z-r+2.6]]:s===1?[[MENKAURE.x+r,MENKAURE.z+u],[MENKAURE.x+r-2.6,MENKAURE.z+u]]:[[MENKAURE.x+u,MENKAURE.z+r],[MENKAURE.x+u,MENKAURE.z+r-2.6]];const m=Math.min(r,b-chance(j+s*9)*4),l=Math.max(-r,a+chance(j*3+s)*4);if(m-l<2)continue;const [p,q0]=q(l),[p1,q1]=q(m);k.solid([p,p1,q1,q0],C+j*1.02,C+(j+1)*1.02)}};h(0,-50,50,7);h(1,-40,46,4);h(2,-52,30,5)})
  })
  const m=(e,y,n)=>[MENKAURE.x+e,C+y,MENKAURE.z-n],from=MENKAURE.half-4.6*.805,mt=['Down from the north side, through a small chamber with walls like the front of a palace and past three portcullises, to the first chamber. Measured by Petrie.','Von der Nordseite hinab, durch eine kleine Kammer mit Wänden wie eine Palastfassade und an drei Fallsteinen vorbei zur ersten Kammer. Vermessen von Petrie.'],mn=['Passages of Menkaure’s pyramid','Gänge der Mykerinospyramide']
  k.using({ink:'#a88472',kind:CASING},()=>{for(const [span,d] of [[[-2471,NOW],0],[TODAY,2.6]])inside(mn,mt,()=>shaft(k,gang(1.05,1.35),m(0,4.6-d*.49,from-d),m(0,-9.3,from-28.4)),span)})
  k.using(ROCKY,()=>{
    inside(mn,mt,()=>{shaft(k,gang(3.17,2.2),m(0,-9.3,from-28.6),m(0,-9.3,from-32.4));shaft(k,gang(1.06,1.8),m(0,-9.4,from-32.5),m(0,-9.9,2));for(const n of [14.6,13,11.4])shaft(k,gang(1.5,1.2),m(0,-7.8,n),m(0,-7.8,n-.5))},[-2471,1e4])
    inside(['Antechamber','Vorkammer'],['14.2 by 3.9 metres. The burial was first planned here; then the floor was cut deeper and a second chamber dug below. The older passage above ends blind in the masonry.','14,2 mal 3,9 Meter. Zuerst war das Grab hier geplant, dann wurde der Boden vertieft und darunter eine zweite Kammer gegraben. Der ältere Gang darüber endet blind im Mauerwerk.'],()=>{shaft(k,gang(3.87,4.87),m(3.16,-10,0),m(-11.04,-10,0));shaft(k,gang(.9,1.2),m(0,-5.6,1.95),m(0,-5.6,9.5),m(0,2.6,26))},[-2471,1e4])
    inside(['Chamber with six niches','Kammer mit sechs Nischen'],['5.3 by 1.9 metres, with six deep niches, perhaps for the crowns or the food of the king.','5,3 mal 1,9 Meter mit sechs tiefen Nischen, vielleicht für die Kronen oder die Speisen des Königs.'],()=>{shaft(k,gang(1.9,2),m(-4,-14.6,4.2),m(-4,-14.6,-1.1+3.2));for(const n of [3.7,2.9])shaft(k,gang(.55,1.4),m(-3,-14.6,n),m(-.7,-14.6,n))},[-2471,1e4])
  })
  k.using(RED,()=>inside(['Burial chamber of Menkaure','Grabkammer des Mykerinos'],['Lined with granite, its ceiling hollowed out like a vault. The panelled basalt sarcophagus that Richard Vyse found here in 1837 went down with the ship Beatrice on the way to London in 1838.','Mit Granit ausgekleidet, die Decke wie ein Gewölbe ausgehöhlt. Den getäfelten Sarkophag aus Basalt, den Richard Vyse hier 1837 fand, nahm 1838 das Schiff Beatrice auf dem Weg nach London mit in die Tiefe.'],()=>{
    shaft(k,gang(1.1,1.7),m(-6.2,-10.1,0),m(-10.9,-15.4,0));shaft(k,[[-1.31,0],[1.31,0],[1.31,2.4],[.93,3.05],[0,3.43],[-.93,3.05],[-1.31,2.4]],m(-12.3,-15.5,3.3),m(-12.3,-15.5,-3.3))
  },[-2471,1e4]))
  during([-2471,1837],()=>k.using({part:'core',ink:'#4a4644',kind:PLAIN},()=>{const [x,y,z]=m(-12.7,-15.5,0);k.solid(box(x-.47,x+.47,z-1.22,z+1.22),y,y+.94)}))

  /* ---- Pyramids of the queens ---- */
  const Q=['Pyramids of the queens','Pyramiden der Königinnen']
  const queens=[[261.5,-321,24.7,30.1,-1,DONE],[261.5,-265,24.5,30.1,-1,DONE],[262,-209,23.1,29.6,-1.3,DONE],[215.5,-255,10.9,13.8,-.4,DONE],[-489.5,482.3,22.1,28.4,12,-2471],[-541,482.8,15.6,20,12,-2471],[-589,483.8,15.6,20,12,-2471],[-266,133.4,10.4,14,10,-2493]]
  queens.forEach(([x,z,half,high,y,since],i)=>{
    const p={x,z,half,high,y,rows:Math.round(high/.85)},own=i<3?[Q,['Three pyramids beside the king’s, about 30 metres high: probably for his mother Hetepheres and two of his wives, Meritites and Henutsen.','Drei Pyramiden neben der des Königs, rund 30 Meter hoch: wahrscheinlich für seine Mutter Hetepheres und zwei seiner Frauen, Meritites und Henutsen.']]:i>3&&i<7?[Q,['Three small pyramids for the family of Menkaure. The eastern one was cased like a true pyramid; the other two have stood in steps since they were built, perhaps because they were never finished.','Drei kleine Pyramiden für die Familie des Mykerinos. Die östliche war als echte Pyramide verkleidet, die beiden anderen stehen seit dem Bau in Stufen, vielleicht weil sie nie fertig wurden.']]:[['Satellite pyramid','Kultpyramide'],['A small pyramid beside the great one, perhaps for the ka, a soul of the king. Only its lowest stones are left.','Eine kleine Pyramide neben der großen, vielleicht für den Ka, eine Seele des Königs. Nur die untersten Steine sind erhalten.']]
    during([since,NOW],()=>story(k,...own,()=>{
      if(i===5||i===6){k.using({ink:'#d3bd92',kind:ASHLAR},()=>{for(let j=0;j<4;j++)k.solid(box(x-half+j*3.5,x+half-j*3.5,z-half+j*3.5,z+half-j*3.5),y-(j?.02:1),y+(j+1)*4.9,{out:.9})})}else smooth(k,p)
    }))
    during(TODAY,()=>story(k,...own,()=>{
      const left=[12.5,11,20.5,1.6,21.5,11.5,12,1.2][i]
      steps(k,p,{top:left,rows:Math.max(3,Math.round(left/.85)),n:7,back:1.2,rough:1.5,seed:i*77+1500,bottom:-1})
    }))
  })

  /* ---- Two pyramids while they are built ---- */
  const RISE=[-1e4,FIRST],SECOND=[-2519,-2494],{person,blocks}=own,year=-2540
  /* A ramp of rubble, [x, z, height] of its way; its sides lean. drop: how far down it reaches, or the height of its foot. */
  const ramp=(way,w,foot,at=2.6)=>{
    const rows=[];way.slice(1).forEach((b,i)=>{const a=way[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/22));for(let j=i?1:0;j<=n;j++)rows.push(a.map((v,e)=>v+(b[e]-v)*j/n))})
    k.using({ink:'#bda27a',kind:RUBBLE},()=>k.sweep(rows.map((p,i)=>{const q=rows[Math.max(0,i-1)],r=rows[Math.min(rows.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1]),s=[-(r[1]-q[1])/l,(r[0]-q[0])/l],low=foot(p[0],p[1])-1.5,o=w/2+Math.max(0,p[2]-low)*.34,c=(d,h)=>[p[0]+s[0]*d,h,p[1]+s[1]*d];return [c(-w/2,p[2]),c(w/2,p[2]),c(o,Math.min(low,p[2]-.3)),c(-o,Math.min(low,p[2]-.3))]})))
    // Beams across the way and sledges drawn up it.
    k.using({ink:'#8a6d47',kind:WOOD,loose:true},()=>{for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){const a=rows[i-1],b=rows[i],t=j/4,l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=[-(b[1]-a[1])/l*w*.42,(b[0]-a[0])/l*w*.42],c=a.map((v,e)=>v+(b[e]-v)*t);k.beam([c[0]-s[0],c[2]+.04,c[1]-s[1]],[c[0]+s[0],c[2]+.04,c[1]+s[1]],.22,.12)}})
    for(let i=2;i<rows.length;i+=3){
      const a=rows[i-1],b=rows[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[0]-a[0],-(b[1]-a[1]))*180/Math.PI,on=(d,side)=>[a[0]+(b[0]-a[0])*d/l-(b[1]-a[1])/l*side,a[1]+(b[1]-a[1])*d/l+(b[0]-a[0])/l*side],y=d=>a[2]+(b[2]-a[2])*d/l,q=on(3,-at)
      k.using({ink:'#7d5f3c',kind:WOOD,loose:true},()=>k.beam([...[q]].map(([x,z])=>[x,y(3)+.25,z])[0],(([x,z])=>[x,y(5.4)+.25,z])(on(5.4,-at)),1.1,.24));k.using({ink:'#e4d3a9',kind:PLAIN,loose:true},()=>k.beam((([x,z])=>[x,y(3.2)+.95,z])(on(3.2,-at)),(([x,z])=>[x,y(5.2)+.95,z])(on(5.2,-at)),1,1.1))
      k.using({ink:'#cbb68a',kind:WOOD,loose:true},()=>k.beam((([x,z])=>[x,y(5.4)+.5,z])(on(5.4,-at)),(([x,z])=>[x,y(16)+1,z])(on(16,-at)),.05))
      for(let j=0;j<6;j++){const [x,z]=on(7+j*.95,-at+(j%2?.45:-.45));person(x,z,t,{y:y(7+j*.95),coat:'#e2d8c2',skin:'#8f6242'})}
    }
  }
  const theory=['The ramp is theory','Die Rampe ist Theorie'],rampText=['No complete ramp has been found. Remains of rubble, gypsum and clay south of the pyramid point to one from the quarry to its south-west corner; from there it may have wound around the pyramid. Its height and course are a proposal. Other theories have one long straight ramp or an inner one.','Eine vollständige Rampe wurde nie gefunden. Reste aus Schutt, Gips und Ton südlich der Pyramide sprechen für eine vom Steinbruch zur Südwestecke, von dort könnte sie sich um die Pyramide gewunden haben. Höhe und Verlauf sind ein Vorschlag. Andere Theorien nehmen eine lange gerade oder eine innere Rampe an.']
  during(RISE,()=>{
    story(k,['The pyramid grows','Die Pyramide wächst'],['About ten years into the work, some forty metres stand. That is only a quarter of the height, but already more than half of all the stone. The state shown is an estimate.','Nach etwa zehn Jahren stehen rund vierzig Meter. Das ist erst gut ein Viertel der Höhe, aber schon mehr als die Hälfte aller Steine. Der gezeigte Stand ist geschätzt.'],()=>steps(k,KHUFU,{top:40,rows:40,n:18,back:1,rough:.5,ink:'#d9c69c',seed:3000}))
    const f=(x,z)=>ground(x,z,year)
    story(k,theory,rampText,()=>{ramp([[95,-60,f(95,-60)+.3],[-20,-190,17],[-62,-236,23]],15,f);ramp([[-58,-226,22.4],[-58,-462,40]],10,()=>0);})
    for(let i=0;i<26;i++){const x=KHUFU.x+(chance(i)-.5)*150,z=KHUFU.z+(chance(i+.4)-.5)*150;person(x,z,chance(i+.8)*360,{y:40,coat:['#e2d8c2','#cdb98f'][i%2],skin:'#8f6242'});if(i<12)blocks(x+5,z+4,10,40,'#e0cfa4')}
    const q=['Quarry','Steinbruch'],qt=['Most of the stone came from right here, south of the pyramid. Channels were cut around the blocks, then they were prised off. White limestone for the casing came by ship from Tura across the river, granite from Aswan.','Der größte Teil des Steins kam von hier, direkt südlich der Pyramide. Man schlug Gräben rings um die Blöcke und hebelte sie ab. Weißer Kalkstein für die Verkleidung kam mit Schiffen aus Tura jenseits des Flusses, Granit aus Assuan.']
    story(k,q,qt,()=>k.using({ink:'#c6ad80',kind:ROCK},()=>{for(let i=0;i<8;i++)for(let j=0;j<5;j++){if(chance(i*7+j)<.2)continue;const x=70+i*13,z=-34+j*13,y=f(x,z);k.solid(box(x,x+10.6,z,z+10.6),y-3,y+.6+chance(i+j*9)*3.2)}}))
    for(let i=0;i<18;i++){const x=66+chance(i+.1)*110,z=-40+chance(i+.6)*70;person(x,z,chance(i)*360,{y:f(x,z)+.4,coat:'#d9cba8',skin:'#8f6242'});if(i%3===0)blocks(x+4,z-24,12,undefined,'#dcc99c')}
  })
  during(SECOND,()=>{
    const p=KHAFRE,f=(x,z)=>ground(x,z,-2505),T=62
    story(k,F,['Khafre began his pyramid ten metres higher up, beside his father’s. For a level floor the rock was cut away in the north-west and filled up in the south-east. How much stood in which year is a guess.','Chephren begann seine Pyramide zehn Meter höher, neben der seines Vaters. Für eine ebene Fläche wurde der Fels im Nordwesten abgetragen und im Südosten aufgefüllt. Wie viel in welchem Jahr stand, ist geschätzt.'],()=>steps(k,p,{top:T,rows:64,n:15,back:1,rough:.5,ink:'#d9c69c',seed:3500}))
    story(k,theory,rampText,()=>{ramp([[-150,300,f(-150,300)+.3],[-262,150,33],[-345,95,42]],15,f);ramp([[-353,116,40],[-353,-70,72]],10,()=>10)})
    for(let i=0;i<20;i++){const x=p.x+(chance(i+.2)-.5)*110,z=p.z+(chance(i+.45)-.5)*110;person(x,z,chance(i+.8)*360,{y:p.y+T,coat:'#e2d8c2',skin:'#8f6242'});if(i<9)blocks(x+5,z+4,10,p.y+T,'#e0cfa4')}
  })
}
export {chance,story,gang,GRANITE,WHITE,CORE,TODAY}
