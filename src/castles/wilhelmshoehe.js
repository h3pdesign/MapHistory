import {pave,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {parts} from './palace.js'
import {area,ASHLAR,frame,GLASS,LEAVES,PAVING,PLAIN,PLASTER,SLATE} from './kit.js'

// Drawn by hand after photographs, on the measured plan and heights. P(e, s): metres from the middle of the corps de logis, e across it
// towards the city, s along it to the south. North and south halves mirror each other. Heights are above 286 m over the sea.
const STONE='#b99c7c',PALE='#c8b192',DARK='#957c62',LEAD='#8b9192',WHITE='#ece8dc',GREEN='#3f7a68'
const C=.99719,S=.07498,P=(e,s)=>[(e+17.3)*C-(s+1.75)*S,(e+17.3)*S+(s+1.75)*C]
const ccw=r=>area(r)>0?[...r].reverse():r,bow=(e,s,a,b,from,to,n)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.2958;return [e+a*Math.cos(t),s+b*Math.sin(t)]})
const ring=list=>ccw(list.map(q=>P(...q))),story=(name,text,from)=>({item:{name,text},...from?{span:[from,1e4]}:{}})
const FLOOR=2.4,BEAM=18.3,CORNICE=20.6,LINK=16.6
const HALL=ring([[-10.1,-32.7],[-10.1,32.7],[-6.9,32.7],...bow(0,32.7,6.9,7,170,10,8),[6.9,32.7],[10.1,32.7],[10.1,-32.7],[6.9,-32.7],...bow(0,-32.7,6.9,7,-10,-170,8),[-6.9,-32.7]])
/** A wing: a along it away from the corps de logis, b across it to the outer side. side: -1 the north, 1 the south one. */
const wing=side=>(a,b)=>P(-37.1-a*.9455+b*.3256,side*(69.6+a*.3256+b*.9455))

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:PALE,roof:LEAD,metal:DARK}),t={...m,...parts(k,m,{stone:PALE,pale:PALE,dark:DARK})}
  if(data.around)data.around.areas=data.around.areas.filter(a=>a[0]!==1)
  // The drive and the terraces, which lay in shadow or under parked cars on the aerial picture; the two green beds stay.
  const line=list=>list.map(q=>P(...q)),beds=(x,z)=>{const [e,s]=[x*C+z*S-17.3,-x*S+z*C-1.75];return e>-35.5&&e<-28.5&&Math.abs(s)>12&&Math.abs(s)<35}
  pave(data,line([[-47,-42],[-47,42],[-28,42],[-11,38],[-11,-38],[-28,-42]]),beds);pave(data,line([[15,-17],...bow(18,0,13,19,-80,80,14),[15,17]]));pave(data,line([[29,-60],[33,-20],[34,10],[31,32],[20,58],[13,70],[9,66],[17,55],[27,30],[29.5,8],[29,-20],[25,-58]]))
  hall(k,t);for(const s of [-1,1]){link(k,t,s);flank(k,t,s)}
  garden(k,t,ground);neighbours(k,t)
}
/** One axis of windows: arched on the ground floor, tall above, lower, and a small one under the cornice. */
function axis(k,{block,loose,arch,rows,balustrade},f,u,open,{y=FLOOR,mezzanine=true,porch=false,low}={}){
  if(low!==undefined)open.push([f.at(u),low,'rect',1.2,1.05,.4,'dark'])
  open.push(...rows(f,[[y+(porch?.05:.75),[u],{n:1,w:1.55,h:porch?3.9:2.8,kind:'round',over:false,sill:false,back:'glass',deep:.4,bars:[2,4,WHITE]}],[y+5.5,[u],{n:1,w:1.5,h:3.1,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[2,4,WHITE]}],[y+10.4,[u],{n:1,w:1.5,h:2.2,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[2,3,WHITE]}]]))
  if(mezzanine)open.push([f.at(u),y+14.3,'rect',1.3,.95,.35,'glass'])
  loose(PALE,PLAIN,()=>{
    arch(f,u,y+(porch?0:.7),y+(porch?3.15:2.75),.8,.3,.08,8);if(!porch)block(f,u-1.1,u+1.1,y+.5,y+.75,.2)
    for(const [a,h] of [[5.5,3.1],[10.4,2.2]]){for(const s of [-1,1])block(f,u+s*.9-.15,u+s*.9+.15,y+a-.1,y+a+h,.09);block(f,u-1.05,u+1.05,y+a+h,y+a+h+.3,.09)}
    block(f,u-1.2,u+1.2,y+8.95,y+9.15,.32);block(f,u-1.15,u+1.15,y+10.15,y+10.4,.22)
  })
  balustrade(f,u-1.1,u+1.1,y+4.55,{h:.85,every:9,step:.32,ink:PALE,pier:.22,out:.12})
}
/** An Ionic column, r its radius: a base of rings, a shaft that thins, and a capital with two scrolls to the front. */
function ionic(k,loose,[x,z],turn,r,y0,y1,ink=STONE){
  const a=turn/57.2958,n=[Math.sin(a),-Math.cos(a)],d=[-n[1],n[0]],q=(u,o,y)=>[x+d[0]*u+n[0]*o,y,z+d[1]*u+n[1]*o]
  k.using({ink,kind:PLAIN},()=>{k.box(frame(x,z,turn),r*2.6,r*2.6,y0,y0+r*.35);k.cone(x,z,r*1.3,r*1.22,y0+r*.35,y0+r*.65,16);k.cone(x,z,r*1.08,r,y0+r*.65,y0+r*.9,16);const h=y1-r*.95;for(const [f0,f1,r0,r1] of [[0,.34,1,.985],[.34,.68,.985,.925],[.68,1,.925,.84]])k.cone(x,z,r*r0,r*r1,y0+r*.9+(h-y0-r*.9)*f0,y0+r*.9+(h-y0-r*.9)*f1,20,{under:false,over:false})})
  loose(PALE,PLAIN,()=>{
    k.cone(x,z,r*.86,r*1.05,y1-r*.95,y1-r*.62,14);k.box(frame(x,z,turn),r*2,r*2.1,y1-r*.62,y1-r*.25);k.box(frame(x,z,turn),r*2.35,r*2.35,y1-r*.25,y1)
    for(const o of [-1,1])for(const s of [-1,1])for(let i=0;i<9;i++){const t=i*.75,e=r*(.42-i*.035),w=t+.75,g=r*(.42-(i+1)*.035);k.beam(q(s*(r*1.0+Math.sin(t)*e*.9),o*r*1.03,y1-r*.62+Math.cos(t)*e),q(s*(r*1.0+Math.sin(w)*g*.9),o*r*1.03,y1-r*.62+Math.cos(w)*g),r*.14,r*.16)}
  })
}
/** Architrave, frieze, small teeth and cornice along a face. */
function entablature({block,loose},f,a,b,y0,y1,{out=0,teeth=true}={}){
  const h=y1-y0;loose(PALE,PLAIN,()=>{block(f,a,b,y0,y0+h*.22,out+.14);block(f,a,b,y0+h*.22,y0+h*.27,out+.24);block(f,a,b,y0+h*.6,y0+h*.68,out+.28);block(f,a-out*.0,b,y0+h*.8,y0+h*.9,out+.75);block(f,a,b,y0+h*.9,y1,out+.95);if(teeth){const n=Math.round((b-a)/.62);for(let i=0;i<n;i++){const u=a+(i+.5)*(b-a)/n;block(f,u-.17,u+.17,y0+h*.68,y0+h*.8,out+.5)}}})
}

function hall(k,t){
  const {block,loose,balustrade}=t,F=facesOf(HALL),open=[],BAYS=[12,16.4,20.8,25.2,29.6]
  k.using(story(['Corps de logis','Corps de Logis'],['Heinrich Christoph Jussow built the main part from 1791 until about 1798 where the old palace of Weißenstein had stood. It burnt out in an air raid in 1945 and was rebuilt inside as a museum: today it holds one of the great collections of old masters, with many works by Rembrandt and Rubens.','Heinrich Christoph Jussow baute den Mittelteil ab 1791 bis etwa 1798 an der Stelle des alten Schlosses Weißenstein. 1945 brannte er nach einem Luftangriff aus und wurde innen als Museum neu gebaut: Heute hängt hier eine der großen Sammlungen Alter Meister, mit vielen Werken von Rembrandt und Rubens.'],1798),()=>{
    for(const f of F){
      if(f.long>60){const m=f.long/2,east=f.n[0]>0;for(const s of [-1,1])for(const u of BAYS)axis(k,t,f,m+s*u,open,{low:east?-.6:undefined});for(const u of [-7.92,-3.96,0,3.96,7.92])axis(k,t,f,m+u,open,{porch:true,mezzanine:false})}
      else if(f.long>2&&f.long<3.1)open.push([f.at(f.long/2),16.75,'rect',1.2,.95,.35,'glass'])
      entablature(t,f,0,f.long,BEAM,CORNICE,{teeth:f.long>2});loose(PALE,PLAIN,()=>{block(f,0,f.long,-4,f.n[0]>.9?-.8:FLOOR-.2,.18);block(f,0,f.long,FLOOR-.2,FLOOR,.26);block(f,0,f.long,FLOOR+4.05,FLOOR+4.4,.2);block(f,0,f.long,CORNICE,CORNICE+.25,.1,-.5)})
      balustrade(f,0,f.long,CORNICE+.2,{h:1.05,every:4.4,step:.36,ink:PALE,pier:1.1,out:-.25})
    }
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(HALL,-4,CORNICE,{openings:open,top:[LEAD,PLAIN]}))
    // The long skylight over the picture gallery.
    const q=(e,s,y)=>{const [x,z]=P(e,s);return [x,y,z]}
    for(const s of [-1,1]){k.using({ink:'#a5b9bf',kind:PLAIN},()=>{k.quad(...(s>0?[q(8.6,31.6,20.7),q(8.6,-31.6,20.7),q(5.4,-31.6,22.9),q(5.4,31.6,22.9)]:[q(-8.6,-31.6,20.7),q(-8.6,31.6,20.7),q(-5.4,31.6,22.9),q(-5.4,-31.6,22.9)]))});k.using({ink:'#d5dad9',kind:PLAIN},()=>k.quad(...(s>0?[q(5.4,31.6,22.9),q(5.4,-31.6,22.9),q(0,-31.6,23.5),q(0,31.6,23.5)]:[q(-5.4,-31.6,22.9),q(-5.4,31.6,22.9),q(0,31.6,23.5),q(0,-31.6,23.5)])));k.using({ink:LEAD,kind:PLAIN},()=>k.polygon((s>0?[[8.6,20.7],[0,20.7],[0,23.5],[5.4,22.9]]:[[0,20.7],[-8.6,20.7],[-5.4,22.9],[0,23.5]]).map(([e,y])=>q(e,31.6,y))));k.using({ink:LEAD,kind:PLAIN},()=>k.polygon((s>0?[[0,20.7],[8.6,20.7],[5.4,22.9],[0,23.5]]:[[-8.6,20.7],[0,20.7],[0,23.5],[-5.4,22.9]]).map(([e,y])=>q(e,-31.6,y))))
      loose('#6d7779',PLAIN,()=>{for(let i=0;i<=42;i++){const c=-31.6+i*63.2/42;k.beam(q(s*8.6,c,20.75),q(s*5.4,c,22.95),.12,.12);if(i%6===0)k.beam(q(s*5.4,c,22.95),q(0,c,23.55),.3,.14)}k.beam(q(s*5.4,-31.6,22.95),q(s*5.4,31.6,22.95),.18,.18)})}
  })
  k.using(story(['The porticoes','Die Portiken'],['Six Ionic columns on each side carry a gable, like the front of a temple. On the side of the park the Latin inscription names the builder, Elector William I; towards the city it reads Wilhelmshoehe.','Auf jeder Seite tragen sechs ionische Säulen einen Giebel wie an einer Tempelfront. Auf der Parkseite nennt die lateinische Inschrift den Bauherrn, Kurfürst Wilhelm I., zur Stadt hin steht dort Wilhelmshoehe.'],1798),()=>{
    for(const w of [-1,1]){
      // Seen from outside, from its left end to its right end.
      const f=w<0?face(P(-10.1,-11.2),P(-10.1,11.2)):face(P(10.1,11.2),P(10.1,-11.2)),turn=f.turn+90,deep=5.1,front=f.part(0,f.long,deep),q=(u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
      k.using({ink:DARK,kind:PAVING},()=>k.solid([[0,0],[f.long,0],[f.long,deep+.4],[0,deep+.4]].map(([u,o])=>f.at(u,o)),-4,FLOOR))
      for(let i=0;i<6;i++)ionic(k,loose,f.at(f.long/2-9.9+i*3.96,deep-1),turn,.92,FLOOR,BEAM-.9)
      const roof=[[0,-.3],[f.long,-.3],[f.long,deep],[0,deep]].map(([u,o])=>f.at(u,o));k.using({ink:STONE,kind:ASHLAR},()=>k.solid(roof,BEAM-.9,CORNICE))
      for(const g of [front,face(f.at(0,0),front.at(0)),face(front.at(f.long),f.at(f.long,0))])entablature(t,g,0,g.long,BEAM-.9,CORNICE)
      // The gable, with its own small teeth.
      const top=CORNICE+4,L=f.long
      k.using({ink:STONE,kind:ASHLAR},()=>{k.polygon([q(0,deep-.5,CORNICE),q(L,deep-.5,CORNICE),q(L/2,deep-.5,top-.4)])});k.using({ink:LEAD,kind:SLATE},()=>{k.quad(q(-.9,deep+.95,CORNICE+.1),q(L/2,deep+.95,top+.1),q(L/2,-6.5,top+.1),q(-.9,-6.5,CORNICE+.1));k.quad(q(L/2,deep+.95,top+.1),q(L+.9,deep+.95,CORNICE+.1),q(L+.9,-6.5,CORNICE+.1),q(L/2,-6.5,top+.1))})
      loose(PALE,PLAIN,()=>{for(const s of [-1,1]){const a=[L/2+s*(L/2+.95),CORNICE+.02],b=[L/2,top+.05],on=(e,y,z)=>q(a[0]+(b[0]-a[0])*e,z,a[1]+(b[1]-a[1])*e+y);k.beam(on(0,0,deep+.35),on(1,0,deep+.35),1.3,.3);k.beam(on(.02,-.35,deep-.05),on(.99,-.35,deep-.05),.8,.3);for(let i=1;i<18;i++)k.beam(on(i/18,-.72,deep-.3),on(i/18,-.5,deep-.3),.3,.5)}})
    }
    // The flag on the roof.
    const [x,z]=P(13,0);loose(WHITE,PLAIN,()=>k.cone(x,z,.07,.04,24.4,29.5,7));loose('#b8323a',PLAIN,()=>k.quad([x,28.5,z],[x+2.4,28.4,z-.5],[x+2.4,29.2,z-.5],[x,29.3,z]));loose('#f1efe8',PLAIN,()=>k.quad([x,27.7,z],[x+2.4,27.6,z-.5],[x+2.4,28.4,z-.5],[x,28.5,z]))
  })
}

/** The curved houses between the corps de logis and the wings. */
function link(k,t,side){
  const {block,loose,arch,rows}=t,outer=bow(-26.6,-35.7,33.2,33.2,-1,-70,12).map(([e,s])=>[e,s*-side]),inner=bow(-28.2,-36.3,21.8,21.8,-1,-66,8).map(([e,s])=>[e,s*-side])
  k.using(story(['Connecting house','Verbindungsbau'],['The palace was first three separate houses. Low terraces joined them; in 1829 Johann Conrad Bromeis raised these to the height of the rooms, so that the court could walk from wing to wing indoors. Arches lead the road below through to the park.','Zuerst bestand das Schloss aus drei getrennten Häusern, verbunden durch niedrige Terrassen. 1829 erhöhte Johann Conrad Bromeis sie, sodass der Hof trockenen Fußes von Flügel zu Flügel gehen konnte. Bögen führen den Fahrweg darunter in den Park.'],1829),()=>{
    const all=ccw([...outer,...[...inner].reverse()].map(q=>P(...q))),open=[]
    for(const f of facesOf(all)){
      if(f.long>2.1&&f.long<8){const u=f.long/2,out=f.n[0]>0||f.n[1]*side>.5,mid=out&&Math.abs(f.n[0]-.74)<.05
        open.push(...rows(f,[[FLOOR+.9,[u],{n:1,w:1.25,h:2.5,kind:'round',over:false,sill:false,back:'glass',deep:.35,bars:[2,4,WHITE]}],[FLOOR+5.5,[u],{n:1,w:1.25,h:2.7,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[2,4,WHITE]}],[FLOOR+9.7,[u],{n:1,w:1.25,h:1.8,kind:'rect',over:false,sill:false,back:'glass',deep:.35,bars:[2,3,WHITE]}]]))
        if(mid)open.push([f.at(u),-1.9,'segment',Math.min(3.4,f.long-.4),3.7,6,'dark'])
        loose(GREEN,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.98-.3,u+s*.98+.3,FLOOR+.9,FLOOR+3.2,.1)});loose(PALE,PLAIN,()=>{arch(f,u,FLOOR+.8,FLOOR+2.78,.65,.2,.07,7);for(const [a,h] of [[5.5,2.7],[9.7,1.8]]){block(f,u-.9,u+.9,FLOOR+a-.25,FLOOR+a,.18);block(f,u-.85,u+.85,FLOOR+a+h,FLOOR+a+h+.22,.08)}})}
      entablature(t,f,0,f.long,LINK-1.5,LINK,{teeth:false});loose(PALE,PLAIN,()=>{block(f,0,f.long,FLOOR-.1,FLOOR+.2,.16);block(f,0,f.long,FLOOR+4.2,FLOOR+4.5,.14)})
    }
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(all,-5,LINK,{openings:open,top:[LEAD,PLAIN]}))
  })
}

/** A side wing with round ends: half columns before the middle of both long sides, an attic with vases above them. */
function flank(k,t,side){
  const {block,loose,arch,rows,vase,balustrade}=t,W=wing(side),north=side<0,G=.6,ONE=5.9,TOP=19,to=list=>ccw(list.map(q=>W(...q)))
  const body=to([[-19.5,7.4],[-11.9,7.4],[-11.9,8.7],[12.4,8.7],[12.4,7.4],[20.5,7.4],...bow(20.5,0,6.9,6.6,80,-80,10),[20.5,-7.4],[12.4,-7.4],[12.4,-8.7],[-11.9,-8.7],[-11.9,-7.4],[-19.5,-7.4],...bow(-19.5,0,5.4,5.8,-100,-260,8)])
  k.using(north?story(['Church Wing','Kirchflügel'],['The second wing by Simon Louis du Ry, finished about 1790, with the palace chapel inside. It mirrors the Weißenstein Wing, which stood first. Offices use it today.','Der zweite Flügel von Simon Louis du Ry, um 1790 fertig, mit der Schlosskapelle im Inneren. Er spiegelt den Weißensteinflügel, der zuerst stand. Heute sitzt hier die Verwaltung.'],1790):story(['Weißenstein Wing','Weißensteinflügel'],['Built first, from 1786, by Simon Louis du Ry. It alone came through the war with its rooms: Empire furniture, state beds and the apartments that Napoleon III knew as a boy and saw again as a prisoner in 1870.','Der älteste Teil, ab 1786 von Simon Louis du Ry gebaut. Nur er überstand den Krieg mit seinen Räumen: Empiremöbel, Paradebetten und die Zimmer, die Napoleon III. als Kind kannte und 1870 als Gefangener wiedersah.'],1789),()=>{
    const open=[],F=facesOf(body)
    const pane=(f,u,{wide=1.4,door=false}={})=>{
      open.push(...rows(f,[[G+(door?.1:1.1),[u],{n:1,w:wide,h:door?4.2:2.7,kind:'round',over:false,sill:false,back:'glass',deep:.4,bars:[2,4,WHITE]}],[ONE+1.7,[u],{n:1,w:wide,h:3.3,kind:'rect',over:false,sill:false,back:'glass',deep:.4,bars:[2,4,WHITE]}],[ONE+6.9,[u],{n:1,w:wide,h:2.4,kind:'rect',over:false,sill:false,back:'glass',deep:.4,bars:[2,3,WHITE]}]]))
      loose(PALE,PLAIN,()=>{const h=wide/2;arch(f,u,G+(door?0:1),G+(door?3.6:3.1),h+.03,.25,.08,8);for(const s of [-1,1])block(f,u+s*(h+.13)-.13,u+s*(h+.13)+.13,ONE+1.6,ONE+5,.08);block(f,u-h-.3,u+h+.3,ONE+5,ONE+5.3,.16);block(f,u-h-.3,u+h+.3,ONE+1.45,ONE+1.7,.22);block(f,u-h-.3,u+h+.3,ONE+6.65,ONE+6.9,.2)})
    }
    for(const f of F){
      const u=f.long/2
      if(f.long>20){
        // Eight half columns, seven windows.
        const e=(f.long-2)/7;for(let i=0;i<8;i++){const c=1+i*e;ionic(k,loose,f.at(c,.35),f.turn+90,.68,ONE+.35,16.6);loose(PALE,PLAIN,()=>block(f,c-.95,c+.95,ONE-.1,ONE+.4,1.15));if(i<7)pane(f,c+e/2,{door:i===3})}
        entablature(t,f,0,f.long,16.6,TOP,{out:.45});loose(STONE,ASHLAR,()=>block(f,0,f.long,TOP,TOP+2,.35,-1.4));loose(PALE,PLAIN,()=>{block(f,-.05,f.long+.05,TOP+2,TOP+2.3,.5,-1.5);for(let i=0;i<8;i++){block(f,1+i*e-.55,1+i*e+.55,TOP,TOP+2,.5);const [x,z]=f.at(1+i*e,-.4);vase(x,TOP+2.3,z,1.75,{ink:PALE})}})
      }
      else if(f.long>5){for(const c of f.long>7.8?[2.2,f.long-2.2]:[2.1,f.long-2.1])pane(f,c,{wide:1.3})}
      else if(f.long>1.4){pane(f,u,{wide:Math.min(1.15,f.long-.55)});if(f.long>1.8)ionic(k,loose,f.at(0,.3),f.turn+90,.5,ONE+.3,16.6)}
      if(f.long<20){entablature(t,f,0,f.long,16.6,TOP,{out:.2,teeth:f.long>2.5});balustrade(f,0,f.long,TOP,{h:.95,every:3.8,step:.4,ink:PALE,pier:.7,out:-.2})}
      loose(PALE,PLAIN,()=>{block(f,0,f.long,-5,G+.5,.2);block(f,0,f.long,ONE-.3,ONE+.1,.28)});loose(DARK,PLAIN,()=>{for(let y=G+1;y<ONE-.5;y+=.75)block(f,0,f.long,y,y+.05,.015)})
    }
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(body,-8,TOP,{openings:open,top:[LEAD,PLAIN]})})
    k.using({ink:'#b5b6b1',kind:PLAIN},()=>k.solid(to([[-10,-5],[13,-5],[13,5],[-10,5]]),TOP,TOP+1.7))
  })
}

function garden(k,{loose},ground){
  // The stairs: a bay of steps towards the park, a flight and a half circle of steps towards the city.
  k.using({...story(['Stairs','Freitreppe'],['Towards the city the ground lies lower, so wide round steps climb to the door. Towards the park a shallow stair opens to the lawn, with the Hercules straight ahead.','Zur Stadt hin liegt das Gelände tiefer, dort steigen weite runde Stufen zur Tür hinauf. Zum Park öffnet sich eine flache Treppe auf die Wiese, mit dem Herkules genau in der Achse.']),ink:'#a3876b',kind:PAVING},()=>{
    for(let i=0;i<11;i++)k.solid(ring([[-14,-11.5],[-14,11.5],...bow(-14,0,20.2-i*.5,20.2-i*.5,145,215,16)]),-2,.45+i*.18)
    for(let i=0;i<13;i++)k.solid(ring([[15,-17.2+i*.42],...bow(15.5,0,16.5-i*.42,17.2-i*.42,-90,90,24),[15,17.2-i*.42]]),-5,-1.95+i*.18)
    for(let i=0;i<12;i++)k.solid(ring([[15,-10.9],[22.6-i*.55,-10.9],[22.6-i*.55,10.9],[15,10.9]]),-4,.38+i*.17)
  })
  k.using({ink:STONE,kind:ASHLAR},()=>{for(const s of [-1,1]){k.solid(ring([[15.4,s*10.9],[23,s*10.9],[23,s*12],[15.4,s*12]]),-4,2.6);k.solid(ring([[-27,s*12.1],[-14.6,s*12.1],[-14.6,s*13.1],[-27,s*13.1]]),-3,2.7)}})
  loose(PALE,PLAIN,()=>{for(const s of [-1,1])for(const [e,o,y] of [[-26.3,12.6,2.7],[22.2,11.45,2.6]]){const [x,z]=P(e,s*o);for(let i=0;i<6;i++){const g=j=>Math.sin(j/6*Math.PI)*.7;k.cone(x,z,Math.max(.02,g(i)),Math.max(.02,g(i+1)),y+.7-Math.cos(i/6*Math.PI)*.7,y+.7-Math.cos((i+1)/6*Math.PI)*.7,12,{under:false,over:false})}}})
  // Flower beds on the lawn, changed twice a year, and green ones along the drive.
  const BLOOM=['#a3484b','#c39a45','#b9b4c4','#735a86','#b5693f'],bed=(e,s,a,b,ink,h=.35)=>{const r=ring(bow(e,s,a,b,0,345,23)),y=Math.min(...r.map(q=>ground(...q)));k.using({ink,kind:LEAVES,loose:true},()=>k.solid(r,y-.5,y+h,{under:false}))}
  for(const s of [-1,1]){const c=s<0?-39.3:32.9;bed(-55,c,6.4,6.4,'#5a7140',.1);for(let i=0;i<12;i++){const a=i*.5236;bed(-55+Math.sin(a)*4.6,c+Math.cos(a)*4.6,.95,.95,BLOOM[i%5])}for(let i=0;i<6;i++){const a=i*1.047;bed(-55+Math.sin(a)*2.3,c+Math.cos(a)*2.3,.8,.8,BLOOM[(i+2)%5])}}
  for(const [i,c] of [-7.6,0,7.6].entries()){bed(-53.6,c,3.5,3.4,i===1?'#5a7140':'#647b46',.12);for(let j=0;j<9;j++){const a=j*.698;bed(-53.6+Math.sin(a)*2.6,c+Math.cos(a)*2.6,.65,.65,BLOOM[(i+j)%5])}bed(-53.6,c,1.1,1.1,BLOOM[i])}
  // Lanterns with a scroll, as on the drive today.
  for(const [e,s] of [[-30,-24],[-30,24],[-46,-16],[-46,16],[-30,0],[27,-24],[27,24]]){const [x,z]=P(e,s+(e===-30&&!s?17:0)),y=ground(x,z);loose(GREEN,PLAIN,()=>{k.cone(x,z,.14,.08,y,y+4.6,7);for(let i=0;i<7;i++){const a=i*.45-1.5,b=a+.45;k.beam([x+.6-Math.cos(a+1.5)*.6,y+4.6+Math.sin(a+1.5)*.6,z],[x+.6-Math.cos(b+1.5)*.6,y+4.6+Math.sin(b+1.5)*.6,z],.07)}k.cone(x+1.2,z,.26,.08,y+4.1,y+4.4,6)});loose(WHITE,GLASS,()=>k.cone(x+1.2,z,.17,.25,y+3.4,y+4.1,6))}
}
/** Ballhaus, greenhouse and the Hall of Socrates in the park beside the palace. Metres from its spot, x to the east, z to the south. */
function neighbours(k,{block,loose,arch,balustrade}){
  const GLASSY='#9fb3b4',box=(x0,z0,x1,z1)=>ccw([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]),MILK='#e6d9b8',plinth=(r,y)=>k.using({ink:PALE,kind:ASHLAR},()=>k.solid(r,-3,y))
  k.using(story(['Ballhaus','Ballhaus'],['Leo von Klenze built it in 1810 as a court theatre for King Jérôme, one of the first works of the later architect of Munich. In 1828 Johann Conrad Bromeis turned it into a ballroom. The fronts are estimated here in their smaller parts.','Leo von Klenze baute es 1810 als Hoftheater für König Jérôme, eines der ersten Werke des späteren Architekten von München. 1828 machte Johann Conrad Bromeis einen Ballsaal daraus. Die Fronten sind hier in Einzelheiten geschätzt.'],1810),()=>{
    const r=box(-18.6,-164,-.4,-130.4),open=[];for(const f of facesOf(r)){const n=f.long>20?7:3;for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;open.push([f.at(u),.9,'round',1.7,4.6,.35,'pane']);loose(WHITE,PLAIN,()=>{arch(f,u,.9,4.65,.87,.2,.08,8);for(const h of [2,3.1,4.2])block(f,u-.85,u+.85,h,h+.07,-.1,-.25);for(const a of [-.3,.3])block(f,u+a-.03,u+a+.03,.9,5.2,-.1,-.25)})}loose(WHITE,PLAIN,()=>{block(f,0,f.long,6.6,6.9,.12);block(f,0,f.long,9.5,9.9,.25);block(f,0,f.long,9.9,10.3,.6)})}
    k.using({ink:MILK,kind:PLASTER},()=>k.solid(r,-3,10.3,{openings:open}));plinth(box(-18.8,-164.2,-.2,-130.2),.4);k.using({ink:LEAD,kind:SLATE},()=>k.roof(frame(-9.5,-147.2,0),33.6,18.2,10.3,4,{hip:9,over:.5}))
    // The porch towards the palace.
    k.using({ink:PALE,kind:PLAIN},()=>{for(let i=0;i<3;i++)k.solid(box(-15.6-i*.4,-130.6,-3.4+i*.4,-126.8+i*.4),-2,.5-i*.17)});for(const x of [-14.6,-11.2,-7.8,-4.4])ionic(k,loose,[x,-127.6],180,.42,.5,5.9,WHITE);k.using({ink:WHITE,kind:PLAIN},()=>{k.solid(box(-15.3,-130.6,-3.7,-127),5.9,6.6);k.solid(box(-15.6,-130.6,-3.4,-126.7),6.6,6.85)})
  })
  k.using(story(['Great Greenhouse','Großes Gewächshaus'],['Johann Conrad Bromeis built this house of iron and glass in 1822, one of the earliest of its kind in Germany. The high hall in the middle was renewed in 1887. In winter camellias and palms stand here.','Johann Conrad Bromeis baute 1822 dieses Haus aus Eisen und Glas, eines der frühesten seiner Art in Deutschland. Die hohe Halle in der Mitte wurde 1887 erneuert. Im Winter stehen hier Kamelien und Palmen.'],1822),()=>{
    const house=(x0,z0,x1,z1,eaves,rise,{hip=0,step=1.15,along=true}={})=>{
      const r=box(x0,z0,x1,z1),l=x1-x0,w=z1-z0;plinth(box(x0-.1,z0-.1,x1+.1,z1+.1),.8);k.using({ink:GLASSY,kind:PLAIN},()=>k.solid(r,.8,eaves,{under:false}))
      loose(WHITE,PLAIN,()=>{for(const f of facesOf(r)){const n=Math.max(2,Math.round(f.long/step));for(let i=0;i<=n;i++)block(f,i*f.long/n-.05,i*f.long/n+.05,.8,eaves,.06);for(let y=2.4;y<eaves-.6;y+=1.7)block(f,0,f.long,y,y+.07,.05);block(f,-.1,f.long+.1,eaves-.3,eaves,.18)}})
      const f=along?frame((x0+x1)/2,(z0+z1)/2,90):frame((x0+x1)/2,(z0+z1)/2,0),[a,b]=along?[l,w]:[w,l];k.using({ink:'#b4c4c5',kind:PLAIN},()=>k.roof(f,a,b,eaves,rise,{hip,over:.1}))
      const q=(u,v,y)=>[f.x+u*f.ux-v*f.uz,y,f.z+u*f.uz+v*f.ux],n=Math.round(a/1.3);loose(WHITE,PLAIN,()=>{for(let i=0;i<=n;i++){const u=-a/2+a*i/n,t=hip?Math.min(1,(a/2-Math.abs(u))/hip):1;if(t>.05)for(const s of [-1,1])k.beam(q(u,s*b/2,eaves+.08),q(u,s*b/2*(1-t),eaves+rise*t+.08),.08)}k.beam(q(-a/2+hip,0,eaves+rise+.1),q(a/2-hip,0,eaves+rise+.1),.16);if(hip)for(const e of [-1,1])for(const s of [-1,1])k.beam(q(e*a/2,s*b/2,eaves+.08),q(e*(a/2-hip),0,eaves+rise+.08),.12)})
    }
    house(-128.8,-205,-112.4,-195.6,6.4,3.4);house(-88,-204.4,-71.6,-194.8,6.9,3);house(-112.4,-202.4,-106.8,-195.4,7.2,2.7);house(-93.8,-201.4,-88,-195.2,7.2,2.7)
    house(-138.8,-205.3,-128.8,-195.4,10.2,2.5,{hip:4.9});house(-71.8,-204.4,-61.8,-194.4,10.2,2.4,{hip:4.9});house(-107,-208.4,-93.4,-194.8,9.4,6.6,{hip:4.2,along:false});house(-103.4,-204.4,-97,-198.6,15.4,3.2,{hip:2.8,along:false})
  })
  k.using(story(['Hall of Socrates','Halle des Sokrates'],['A small open hall by Heinrich Christoph Jussow at the edge of the great meadow, half round behind and with columns in front. The front is estimated here.','Eine kleine offene Halle von Heinrich Christoph Jussow am Rand der großen Wiese, hinten halbrund, vorn mit Säulen. Die Front ist hier geschätzt.'],1816),()=>{
    const x=-155.4,z=-55.2,half=(r,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(90+180*i/n)/57.2958;return [x+Math.cos(t)*r,z+Math.sin(t)*r]}),shell=ccw([...half(4.6),...half(4.1).reverse()]),floor=ccw([...half(4.8),[x+3,z-4.8],[x+3,z+4.8]])
    plinth(floor,.75);k.using({ink:'#dfd6c2',kind:PLASTER},()=>k.solid(shell,.7,4.9));for(const v of [-3.9,-1.3,1.3,3.9])ionic(k,loose,[x+2.4,z+v],90,.3,.75,4.9,WHITE)
    k.using({ink:WHITE,kind:PLAIN},()=>{k.solid(floor,4.9,5.4);k.solid(ccw([[x-.2,z-5],[x+3.2,z-5],[x+3.2,z+5],[x-.2,z+5]]),5.4,5.6)});k.using({ink:LEAD,kind:SLATE},()=>k.roof(frame(x+1.4,z,90),3.4,10,5.6,1.5,{over:.1}));for(let i=0;i<3;i++)k.using({ink:PALE,kind:PLAIN},()=>k.solid(box(x+3,z-4.4,x+3.5+i*.4,z+4.4),-2,.55-i*.18))
  })
}
export const castle=surveyed({
  id:'wilhelmshoehe',city:['#kassel-3d?year=1930&at=9.4160,51.3150',['In old Kassel, in 3D','Im alten Kassel, in 3D']],region:'bergpark',name:['Wilhelmshöhe Palace, Kassel','Schloss Wilhelmshöhe, Kassel'],place:['Bergpark Wilhelmshöhe, Germany','Bergpark Wilhelmshöhe, Deutschland'],spot:[9.41606,51.31497],zero:286,survey:235,park:110,office:'he',more,
  look:{wall:['#cdb596'],trim:'#b99d7b',eaves:.25,windows:{kind:'rect',wide:1.1,high:1.9,every:3.2,story:3.8},// The palace and, by narrow bridges to them, the houses that `neighbours` draws.
    without:[[41,-100],[6,-125],[6,-175],[-24,-175],[-50,-215],[-145,-215],[-145,-186],[-58,-186],[-24,-170],[-24,-125],[-28,-107],[-60,-108],[-64,-62],[-166,-66],[-166,-42],[-66,-44],[-75,96],[26,104]]},
  clear:(x,z)=>{const e=x*C+z*S-17.3,s=-x*S+z*C-1.75;return e>-62&&e<46&&Math.abs(s)<46||e>-70&&e<16&&Math.abs(s)>45&&Math.abs(s+0)<90&&Math.abs(Math.abs(s)-69.6-(-37.1-e)*.344)<13},
  about:['Drawn by hand after photographs on the plan and heights of the official survey. In 2020 a roof of scaffolding covered the south wing and hid its top; it is drawn like the north wing, which photographs show it mirrors. Flowers, lanterns, the rear windows of the wings and the fronts of the Ballhaus and the Hall of Socrates are estimated. The stages show when each part was finished, trees and gardens always stand as today.','Nach Fotografien von Hand gezeichnet, auf Grundriss und Höhen der amtlichen Vermessung. Ein Gerüstdach verdeckte bei der Vermessung den Südflügel; er ist nach dem Nordflügel gezeichnet, dessen Spiegelbild er auf Fotografien ist. Blumen, Laternen, die hinteren Fenster der Flügel und die Fronten von Ballhaus und Halle des Sokrates sind geschätzt. Die Jahre zeigen, wann jeder Teil fertig war, Bäume und Gärten stehen immer wie heute da.'],
  stages:[
    [1790,['Two wings','Zwei Flügel'],['Landgrave William IX first has two houses built at an angle to the park. The old palace of Weißenstein still stands between them and is not shown here.','Landgraf Wilhelm IX. lässt zuerst zwei Häuser schräg zum Park bauen. Dazwischen steht noch das alte Schloss Weißenstein, das hier nicht gezeigt wird.']],
    [1798,['The corps de logis','Das Corps de Logis'],['Jussow closes the gap with the main building. The new palace is named after its owner: Wilhelmshöhe. From 1807 to 1813 it is called Napoleonshöhe, the summer seat of King Jérôme of Westphalia.','Jussow schließt die Lücke mit dem Hauptbau. Das neue Schloss heißt nach seinem Bauherrn Wilhelmshöhe. Von 1807 bis 1813 heißt es Napoleonshöhe und ist Sommersitz von König Jérôme von Westphalen.']],
    [1829,['Joined','Verbunden'],['The connecting houses grow to three storeys. In 1870 the captured Napoleon III is held here for half a year, later the last German emperor spends his summers here.','Die Verbindungsbauten wachsen auf drei Geschosse. 1870 wird der gefangene Napoleon III. für ein halbes Jahr hier festgehalten, später verbringt der letzte deutsche Kaiser seine Sommer hier.']],
    [2025,['Today','Heute'],['The middle burnt out in 1945 and reopened as a museum in 1974. The park has been a World Heritage Site since 2013.','Der Mittelbau brannte 1945 aus und öffnete 1974 wieder als Museum. Der Park gehört seit 2013 zum Welterbe.']]],
  home:[[-8,6,2],262,17,175],mini:{view:[[-14,7,2],262,24,205],foot:0},table:[-13,2,96,262],cover:[[-6,7,2],254,13,150],reach:150,sun:[225,42],
  sights:[
    [['Corps de logis','Corps de Logis'],[12,11,3],272,8,88],
    [['Portico towards the park','Portikus zum Park'],[3,12,2],285,2,38],
    [['Side towards the city','Stadtseite'],[24,9,3],92,12,92],
    [['Stairs','Freitreppe'],[36,3,4],62,9,44],
    [['Church Wing','Kirchflügel'],[-22,11,-68],215,10,66],
    [['Weißenstein Wing','Weißensteinflügel'],[-29,11,73],318,10,66],
    [['Connecting house','Verbindungsbau'],[14,8,-48],62,10,56],
    [['Ballhaus','Ballhaus'],[-9,5,-146],128,17,72,1829],
    [['Great Greenhouse','Großes Gewächshaus'],[-100,7,-200],225,22,92,1829],
    [['Hall of Socrates','Halle des Sokrates'],[-154,3,-55],114,12,30,1829],
    [['View to the Hercules','Blick zum Herkules'],[-60,14,-3],94,5,150]],
  story:[
    ['A monastery stood here in the Middle Ages, then a hunting palace of the landgraves. When William IX inherited the richest treasury in Germany in 1785, he wanted something that could stand up to the giant castle on the hill. For a while even a romantic ruin was planned in the middle of the palace, then the choice fell on columns.','Im Mittelalter stand hier ein Kloster, danach ein Jagdschloss der Landgrafen. Als Wilhelm IX. 1785 das größte Vermögen unter Deutschlands Fürsten erbte, wollte er etwas, das neben dem Riesenschloss auf dem Berg bestehen kann. Zeitweise war in der Mitte des Schlosses sogar eine romantische Ruine geplant, dann entschied man sich für Säulen.'],
    ['After the lost battle of Sedan, Napoleon III arrived here on 5 September 1870. He stayed until 19 March 1871 with a small court, while France became a republic and Germany an empire.','Nach der verlorenen Schlacht von Sedan traf Napoleon III. am 5. September 1870 hier ein. Mit kleinem Hofstaat blieb er bis zum 19. März 1871, während Frankreich Republik wurde und Deutschland ein Kaiserreich.']],
  sources:[['UNESCO World Heritage List, nomination of Bergpark Wilhelmshöhe','https://whc.unesco.org/document/152607'],['Heritage Kassel, Wilhelmshöhe Palace','https://www.heritage-kassel.de/en/locations/schloss-wilhelmshoehe']]
})
