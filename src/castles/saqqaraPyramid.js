import {ASHLAR,CASING,DARK,EARTH,PLAIN,WOOD,frame,middle} from './kit.js'
import {BUILT,FIRST,FOUR,NOW,OLD,SHAFT,WIDER,at,box} from './saqqaraLand.js'
import {hollow,shaft} from './gizaPyramids.js'

// The Step Pyramid in its four stages, and what lies below it. p to the east and q to the south, from the middle of the finished pyramid.
export const TODAY=[OLD+1,1e4],DONE=[BUILT,OLD],WHITE='#e6d8b6',SAND='#cdb68e'
export const chance=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)}
export const story=(k,name,text,draw)=>k.using({item:{name,text}},draw)
export const gang=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]
export const P=(p,y,q)=>{const [x,z]=at(p,q);return [x,y,z]}
/** A room: [west, east, north, south] on the plan, from one height to another. */
export const room=(k,[p0,p1,q0,q1],y0,y1)=>shaft(k,gang(q1-q0,y1-y0),P(p0,y0,(q0+q1)/2),P(p1,y0,(q0+q1)/2))
const {p:A,q:B}=SHAFT,LEAN=.29
/** The stages: [west, east, north, south] at the foot, heights of the steps, how far each step stands back. */
const M1=[A-31.5,A+31.5,B-31.5,B+31.5],M2=[A-35.75,A+35.75,B-35.75,B+35.75],M3=[A-35.75,A+43.75,B-35.75,B+35.75],P1=[A-38.75,A+46.75,B-38.5,B+38.5],P2=[-60.5,60.5,-54.5,54.5]
const TALL4=[11.2,10.8,10.3,9.7],TALL6=[11.5,11,10.6,10.2,9.8,9.4],BACK4=8.6,BACK6=9.3
const shrink=([a,b,c,d],v)=>[a+v,b-v,c+v,d-v]

export function pyramid(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),{person}=own
  const block=(foot,y0,y1)=>{const v=(y1-y0)*LEAN;k.solid(box(...shrink(foot,v)),y0,y1,{out:v})}
  const steps=(foot,tall,back)=>{let y=-.6;tall.forEach((h,i)=>{const t=(i?y:0)+h;block(shrink(foot,back*i),y,t);y=t})}
  const name=['Step Pyramid of Djoser','Stufenpyramide des Djoser']
  k.using({ink:WHITE,kind:CASING},()=>{
    during([FIRST,WIDER-1],()=>story(k,['The first mastaba','Die erste Mastaba'],['63 metres on each side and about 8.4 metres high, with a casing of fine limestone. The king’s shaft opens in its middle.','63 Meter auf jeder Seite und etwa 8,4 Meter hoch, verkleidet mit feinem Kalkstein. In der Mitte öffnet sich der Schacht des Königs.'],()=>block(M1,-.6,8.4)))
    during([WIDER,FOUR-1],()=>story(k,['The widened mastaba','Die verbreiterte Mastaba'],['The added strips are a little lower than the first block, so the tomb already looks like a flat step.','Die Anbauten sind etwas niedriger als der erste Block, das Grab wirkt darum schon wie eine flache Stufe.'],()=>{block(M3,-.6,7.4);block(shrink(M1,2.3),7.4,8.4)}))
    during([FOUR,BUILT-1],()=>story(k,['The pyramid of four steps','Die Pyramide mit vier Stufen'],['About 85 by 77 metres and 42 metres high. Its stones no longer lie level but lean inwards, which holds them together. The heights of the single steps are estimated.','Etwa 85 mal 77 Meter und 42 Meter hoch. Die Steine liegen nun nicht mehr waagerecht, sondern nach innen geneigt, das hält sie zusammen. Die Höhen der einzelnen Stufen sind geschätzt.'],()=>steps(P1,TALL4,BACK4)))
    during(DONE,()=>story(k,name,['121 by 109 metres at the foot and about 62 metres high, with some 330,000 cubic metres of stone. The oldest large building of cut stone that we know. Base and height are measured, the heights of the single steps are estimated.','121 mal 109 Meter am Fuß und rund 62 Meter hoch, aus etwa 330.000 Kubikmetern Stein. Das älteste große Bauwerk aus behauenem Stein, das wir kennen. Grundfläche und Höhe sind gemessen, die Höhen der einzelnen Stufen geschätzt.'],()=>steps(P2,TALL6,BACK6)))
  })
  /* The ruin: the same six steps in rough courses with broken edges and rubble on the ledges. */
  during(TODAY,()=>story(k,name,['Without its casing the pyramid shows small stones laid in leaning layers. About 60 metres of it stand. Base and height are measured, broken edges are made up.','Ohne Verkleidung zeigt die Pyramide kleine Steine in schrägen Schichten. Rund 60 Meter stehen noch. Grundfläche und Höhe sind gemessen, die zerbrochenen Kanten erfunden.'],()=>{
    let y=-1;TALL6.forEach((h,i)=>{
      const foot=shrink(P2,BACK6*i+1.6),top=(i?y:0)+h*(i===5?.78:1),n=3,rows=(top-y)/n
      for(let j=0;j<n;j++){
        const y0=y+j*rows,y1=y0+rows,[a,b,c,d]=shrink(foot,j*rows*LEAN+(i===5&&j===2?2.5:0)),line=(u0,u1,m,s)=>Array.from({length:m},(_,e)=>{const v=chance(i*97+s*13+e),w=chance(i*97+j*31+s*13+e);return [u0+(u1-u0)*(e+(e?(v-.5)*.5:0))/m,(e?v*v*1.2+w*w*(j===2?1:.35):1.1+v*.8+w*.4)]}),m=9
        const ring=[...line(c,d,m,0).map(([u,w],e)=>[a+w,e?u:u+w]),...line(a,b,m,1).map(([u,w],e)=>[e?u:u+w,d-w]),...line(d,c,m,2).map(([u,w],e)=>[b-w,e?u:u-w]),...line(b,a,m,3).map(([u,w],e)=>[e?u:u-w,c+w])].map(q=>at(...q))
        k.using({ink:['#cbb691','#c7b18b','#cfba96'][i%3],kind:ASHLAR,tone:.97+.05*chance(i*3+j)},()=>k.solid(ring,y0,y1,{out:rows*LEAN}))
      }
      y=top
    })
    // Sand and fallen stones against the foot.
    k.using({ink:'#c4ab80',kind:EARTH},()=>{for(let i=0;i<30;i++){const s=i%4,u=chance(i)*2-1,r=4+chance(i+.3)*5,[p,q]=s===0?[u*52,55]:s===1?[-61,u*46]:s===2?[u*20-36,-55]:[61,u*46];k.cone(...at(p,q),r,0,-.5,1.5+chance(i+.6)*2.4,9)}})
  }))

  /* ---- Seams of the older stages: thin gaps, seen only where the pyramid is cut open ---- */
  const seam=(foot,y0,y1)=>{
    const v=(y1-y0)*LEAN,[a,b,c,d]=foot,g=.16,t=.5,quad=(q0,q1,q2,q3)=>[P(...q0),P(...q1),P(...q2),P(...q3)]
    for(const s of [0,1])k.using({part:'room'},()=>{
      const e=s?b:a,i=s?-1:1,f=s?d:c
      hollow(k,[quad([e,y0,c+t],[e+i*g,y0,c+t],[e+i*(v+g),y1,c+v+t],[e+i*v,y1,c+v+t]),quad([e,y0,d-t],[e+i*g,y0,d-t],[e+i*(v+g),y1,d-v-t],[e+i*v,y1,d-v-t])])
      hollow(k,[quad([a+t,y0,f],[a+t,y0,f+i*g],[a+v+t,y1,f+i*(v+g)],[a+v+t,y1,f+i*v]),quad([b-t,y0,f],[b-t,y0,f+i*g],[b-v-t,y1,f+i*(v+g)],[b-v-t,y1,f+i*v])])
    })
  }
  const seams=(foot,tall,back)=>{let y=.2;tall.forEach((h,i)=>{const t=(i?y:0)+h;seam(shrink(foot,back*i),y+.05,t-.05);y=t})}
  const old=['Joints of the older stages','Fugen der älteren Baustufen'],oldText=['Where the masonry has fallen away, the first mastaba, its additions and the pyramid of four steps can be told apart. Their sizes are measured, where they lie inside is approximate.','Wo das Mauerwerk abgebrochen ist, lassen sich die erste Mastaba, ihre Anbauten und die Pyramide mit vier Stufen unterscheiden. Ihre Maße sind gemessen, ihre Lage im Inneren ist ungefähr.']
  k.using({ink:'#4a3828',kind:DARK},()=>story(k,old,oldText,()=>{
    during([WIDER,1e4],()=>{seam(M1,.2,7.3)})
    during([FOUR,1e4],()=>{seam([M3[0],M3[1],M3[2],M3[3]],.2,7.3)})
    during([BUILT,1e4],()=>seams(P1,TALL4,BACK4))
  }))

  /* ---- Below the pyramid ---- */
  const DEEP=-28,ROCK={ink:'#c0a272',kind:PLAIN},RED={ink:'#a98672',kind:CASING},BLUE={ink:'#4fa39a',kind:CASING}
  const always=[FIRST,1e4],below=(name,text,draw)=>story(k,name,text,()=>k.using({part:'room'},draw))
  k.using(ROCK,()=>{
    below(['The king’s shaft','Der Schacht des Königs'],['Seven metres square and 28 metres deep, cut into the rock before the first stone was laid. After the funeral it was filled with rubble. Measured.','Sieben mal sieben Meter weit und 28 Meter tief, in den Fels gehauen, bevor der erste Stein lag. Nach dem Begräbnis wurde er mit Schutt gefüllt. Gemessen.'],()=>{
      during([FIRST,FOUR-1],()=>room(k,[A-3.5,A+3.5,B-3.5,B+3.5],DEEP,7.2));during([FOUR,1e4],()=>room(k,[A-3.5,A+3.5,B-3.5,B+3.5],DEEP,-.05))
    })
    during([BUILT,1e4],()=>below(['Descending corridor','Absteigender Gang'],['Through a long ramp from the north the king was brought down, later from the court of the temple. The course is simplified.','Über eine lange Rampe von Norden wurde der König hinabgebracht, später vom Hof des Tempels aus. Der Verlauf ist vereinfacht.'],()=>shaft(k,gang(2,2.3),P(A,-1.6,-75),P(A,-22.2,B-14),P(A,-24.4,B-3.55))))
    // Four galleries around the shaft, each with side chambers like the teeth of a comb.
    const galleries=['Galleries','Gänge'],gText=['Nearly six kilometres of corridors and some 400 rooms run under the pyramid. Around forty thousand vessels of alabaster and other stones were stacked in them. Only a small part is drawn, in outline.','Fast sechs Kilometer Gänge und rund 400 Räume liegen unter der Pyramide. In ihnen stapelten sich etwa vierzigtausend Gefäße aus Alabaster und anderen Steinen. Nur ein kleiner Teil ist gezeichnet, im Umriss.']
    below(galleries,gText,()=>{
      const y=DEEP+1,h=2
      room(k,[A-21,A-3.55,B-.8,B+.8],y,y+h);room(k,[A+3.55,A+16,B-.8,B+.8],y,y+h)
      room(k,[A-22.8,A-21.05,B-20,B+20],y,y+h);room(k,[A-.8,A+.8,B+3.55,B+21],y,y+h);room(k,[A-18,A+18,B+21.05,B+22.8],y,y+h);room(k,[A-16,A+16,B-24.8,B-23],y-3,y-1)
      for(let i=0;i<9;i++){const q=B-18+i*4.4;if(Math.abs(q-B)<1.5)continue;room(k,[A-31,A-22.85,q-.7,q+.7],y,y+1.7)}
      for(let i=0;i<8;i++){const p=A-16+i*4.4;room(k,[p-.7,p+.7,B+22.85,B+30],y,y+1.7);room(k,[p-.7,p+.7,B-32,B-24.85],y-3,y-1.3)}
    })
  })
  k.using(BLUE,()=>below(['Blue chambers','Blaue Kammern'],['Tiles of blue-green faience, each about the size of a matchbox, imitate mats of reed: about 36,000 in all. On three false doors the king runs and strides in fine relief.','Kacheln aus blaugrüner Fayence, jede etwa so groß wie eine Streichholzschachtel, ahmen Schilfmatten nach: insgesamt etwa 36.000. Auf drei Scheintüren läuft und schreitet der König in feinem Relief.'],()=>{room(k,[A+16.05,A+18.4,B-9,B+9],DEEP+1,DEEP+3.2);for(const q of [-6.5,-1.5,3.5])room(k,[A+18.45,A+22.5,B+q,B+q+2.6],DEEP+1,DEEP+3.2)}))
  k.using({...RED,part:'core'},()=>during(always,()=>story(k,['Granite burial chamber','Grabkammer aus Granit'],['A box of pink granite from Aswan at the bottom of the shaft, just large enough for one coffin. The only way in was a round hole in its roof, closed by a plug of 3.5 tonnes. Bones found here are younger than Djoser.','Ein Kasten aus Rosengranit von Assuan am Grund des Schachts, gerade groß genug für einen Sarg. Der einzige Zugang war ein rundes Loch in der Decke, verschlossen mit einem Stein von 3,5 Tonnen. Hier gefundene Knochen sind jünger als Djoser.'],()=>{
    const o=[A-1.7,A+1.7,B-2.4,B+2.4],i=[A-.83,A+.83,B-1.48,B+1.48],y=DEEP+.05
    k.solid(box(...o),y,y+.9);k.solid(box(...o),y+.9,y+2.55,{holes:[box(...i)]});k.solid(box(...o),y+2.55,y+3.5,{holes:[Array.from({length:14},(_,j)=>{const a=j/14*6.2832;return at(A+Math.cos(a)*.5,B-.7+Math.sin(a)*.5)})]})
    k.cone(...at(A,B-.7),.44,.47,y+2.7,y+4.4,14);k.using({ink:'#cfae5a',kind:WOOD},()=>k.solid(box(A-.4,A+.4,B-1.1,B+1.1),y+.92,y+1.6))
  })))
  during([WIDER,1e4],()=>k.using(ROCK,()=>below(['Eleven shafts','Elf Schächte'],['More than 30 metres deep along the east side, for the king’s family and the dead of older times. The second enlargement of the mastaba covered their mouths. A gallery runs west from each. Their number and depth are measured, their distances are even here.','Über 30 Meter tief an der Ostseite, für die Familie des Königs und Tote älterer Zeit. Die zweite Erweiterung der Mastaba deckte ihre Mündungen zu. Von jedem führt ein Gang nach Westen. Zahl und Tiefe sind gemessen, die Abstände hier gleichmäßig.'],()=>{for(let i=0;i<11;i++){const q=B-31+i*6.2,p=A+39.5;room(k,[p-1.1,p+1.1,q-1.1,q+1.1],-32,-.1);if(i!==5)room(k,[p-12,p-1.15,q-.7,q+.7],-32,-30.2)}})))

  /* ---- People at work ---- */
  const folk=(p,q,turn,y=0,size=1)=>{const [x,z]=at(p,q);person(x,z,turn,{y,coat:'#e9e2cf',skin:'#8f6243',size})}
  const gangs=(span,places)=>during(span,()=>story(k,['Builders','Bauleute'],['Crews drag stones on wooden sledges over wetted sand. Their number here is made up.','Mannschaften ziehen Steine auf Holzschlitten über befeuchteten Sand. Ihre Zahl ist hier erfunden.'],()=>{
    for(const [p,q,t] of places){
      const [x,z]=at(p,q),f=frame(x,z,t+3.7),to=(a,b)=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux]
      k.using({ink:'#8a6a45',kind:WOOD,loose:true},()=>{for(const s of [-.5,.5]){const a=to(-1.3,s),b=to(1.5,s);k.beam([a[0],.12,a[1]],[b[0],.12,b[1]],.16,.2)}})
      k.using({ink:WHITE,kind:PLAIN,loose:true},()=>k.solid([to(-1,-.6),to(1,-.6),to(1,.6),to(-1,.6)],.24,1.2))
      const rope=[to(1.5,0),to(11,0)];k.using({ink:'#b79a68',kind:PLAIN,loose:true},()=>k.beam([rope[0][0],.3,rope[0][1]],[rope[1][0],1,rope[1][1]],.06))
      for(let i=0;i<10;i++){const c=to(3+Math.floor(i/2)*1.7,i%2?.55:-.55);person(c[0],c[1],t+3.7,{y:0,coat:'#e9e2cf',skin:'#8f6243'})}
      const c=to(-2,.2);person(c[0],c[1],t+3.7,{y:0,coat:'#e9e2cf',skin:'#8f6243'})
    }
    for(let i=0;i<9;i++)folk(places[0][0]+chance(i)*30-15,places[0][1]+6+chance(i+.4)*12,chance(i+.7)*360)
  }))
  gangs([FIRST,WIDER-1],[[-52,62,60],[70,30,300]]);gangs([WIDER,FOUR-1],[[80,60,320],[84,-20,270]]);gangs([FOUR,BUILT-1],[[-60,90,40],[30,95,330]])
  // Loose blocks waiting for their place.
  during([FIRST,BUILT-1],()=>k.using({ink:WHITE,kind:PLAIN,loose:true},()=>{for(let i=0;i<46;i++){const p=-70+chance(i)*26,q=20+chance(i+.5)*60;k.solid(box(p,p+1.2+chance(i+.2),q,q+.9),-.1,.5+chance(i+.8)*.6)}}))
  during([FOUR,BUILT-1],()=>story(k,['Ramp','Rampe'],['A ramp of rubble and mud brick is one possible way to raise the stones. No ramp of this pyramid is preserved: this one is theory.','Eine Rampe aus Schutt und Lehmziegeln ist ein möglicher Weg, die Steine zu heben. Von dieser Pyramide ist keine erhalten, diese hier ist Theorie.'],()=>{
    const w=5,line=[[B+118,0],[B+40.5,20.5]],s=(q,y)=>[P(A-w-y*.35,-.5,q),P(A+w+y*.35,-.5,q),P(A+w,y,q),P(A-w,y,q)]
    k.using({ink:'#b99a6c',kind:EARTH},()=>k.sweep([s(line[0][0],-.3),s((line[0][0]+line[1][0])/2,10.2),s(line[1][0],20.5)]))
    for(let i=0;i<8;i++){const q=B+104-i*8.6;person(...at(A+(i%2?1.4:-1.4),q),3.7,{y:(line[0][0]-q)/(line[0][0]-line[1][0])*20.5+.1,coat:'#e9e2cf',skin:'#8f6243'})}
  }))
}
