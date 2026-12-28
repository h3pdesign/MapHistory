import {inValley} from './valley.js'
import town from './towns/grevenburg.js'
import {fortLand,fortress,moselle,valleyOf,waterOf} from './traben.js'
import {plan} from './towns/traben.js'
import {lids} from './town.js'
import {face,facesOf} from './facade.js'
import {turned} from './roofs.js'
import {PAVED,SIDE} from './survey.js'
import {builder} from './upper.js'
import {chance,ruins} from './ruin.js'
import {arc,at,DARK,EARTH,frame,grow,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WOOD,within} from './kit.js'

// The castle above Trarbach. Its plan follows the drawing that Franz Peter Korten made after the siege of 1734, moved to the walls
// that still stand; the standing front, stumps, tavern and paths follow survey, aerial picture and photographs of today.
const STONE='#b0a28b',DRESSED='#b3a287',PALE='#dccfb6',ROOF='#4c525a',GRASS='#66763f',GRAVEL='#ada088',FIRST=1350,FRENCH=1687,GONE=1734
const [dx,dz]=plan.offset,wide=valleyOf('grevenburg',250)
/** A place on Korten's plan, in its pixels. */
const K=(a,b)=>[-20.9+(a-750)*.0506+(b-740)*.097,-29.95-(a-750)*.097+(b-740)*.0506]
// The front of the commandant's house, north end first; it looks at the Moselle and Traben.
const A=[-17.9,-34.4],B=[-23.4,-27.1],HOUSE=[A,B,[-15.5,-20.9],[-10,-28.2]],KEEP=frame(-1,-11.5,117.6),TOWER=[20.6,20.9],EAST=[40.3,11.8],HALF=K(505,718),LOW=K(205,265)
const COURT=[[-28.5,-12.5],[-3,22.5],[2,31],[17,27],[30,20],[42,10],[33,-7],[16,-13],[-4,-26],[-10,-29],[-22,-26]]
const DITCH=[[10,32],[24,23.5],[38,17.5],[50,12],[64,22],[57,40],[36,61],[10,61],[4,46]]
const story=(name,text)=>({item:{name,text}})
/** What the front still has: middle from the north end, sill, width, height and form. Heights read off a photograph with the survey as scale. */
const HOLES=[[3.1,3.5,.75,2.6,'rect'],[5.5,2.9,.85,2.7,'rect'],[7.7,2.4,.85,2.8,'rect'],[3.4,-1.3,1.9,1.55,'round'],[6.5,-3.9,1.15,3.5,'round']]

function whole(k,ground,p){
  const T=builder(k,ground,{stone:STONE,trim:DRESSED,roof:ROOF,white:PALE,shutter:['#7d3b34','#e6ddca'],timber:'#6a4a36'}),{R,B:W,loose,block,row,house,stack,m}=T,u=(o,draw)=>k.using(o,draw),french={span:[FRENCH,GONE]},f8=face(A,B)
  const along=(path,high)=>{const q=[];path.forEach((c,i)=>{if(!i)return q.push(c);const f=face(path[i-1],c),n=Math.max(1,Math.round(f.long/7));for(let j=1;j<=n;j++)q.push(f.at(f.long*j/n))});return q.map(c=>[...c,typeof high==='number'?high:high(...c)])},over=h=>(x,z)=>ground(x,z)+h
  const ring=(path,high,o={})=>R.rampart(along(path,high),ground,{thick:1.2,ink:STONE,merlon:[1.5,.8,.85],...o})
  const pointed=(x,z,r,y0,y1,top,o={})=>{u({ink:o.ink||STONE,kind:o.ink?PLASTER:RUBBLE},()=>k.solid(arc(x,z,r,0,360,24),y0,y1,{out:.35}));loose('#2c2723',DARK,()=>{for(let y=y1-2.4,i=0;y>ground(x,z)+2;y-=3.8,i++)for(const b of [40,160,280]){const a=(b+i*35)/57.3;k.beam([x+Math.sin(a)*(r+.02),y,z-Math.cos(a)*(r+.02)],[x+Math.sin(a)*(r+.02),y+1,z-Math.cos(a)*(r+.02)],.24,.1)}});R.cap(x,z,r,y1,top,{n:24,turn:0,lip:.45,knob:1.3})}

  /* The great house: the donjon of the plan, with a round tower at each corner */
  u(story(['Great house','Großes Haus'],['The main house with four round towers at its corners. Outline and towers are on the plan of 1734; height, windows and roof follow a view of the town printed soon after 1700.','Das Haupthaus mit vier Rundtürmen an den Ecken. Umriss und Türme zeigt der Plan von 1734, Höhe, Fenster und Dach folgen einer bald nach 1700 gedruckten Stadtansicht.']),()=>{
    const q=turned(rect(KEEP,24,11.6)),[r0,r1]=[-7.2,7.2].map(s=>at(KEEP,s,0)),g={shut:true}
    const fs=house(q,16.4,[r0,r1,26],{y0:-14,over:.5,ops:Object.fromEntries([0,1,2,3].map(i=>[i,f=>[1.6,5.4,9.2,12.9].flatMap((y,j)=>row(f,f.long>15?[5,8.6,12,15.4,19]:[4,7.6],y,j?1.05:.8,j===3?1.6:j?1.95:1.2,j?g:{}))]))})
    for(const [a,b] of [[-12,-5.8],[12,-5.8],[12,5.8],[-12,5.8]]){const c=at(KEEP,a,b);pointed(...c,3,-14,18.6,27,{ink:PALE})}
    for(const f of fs)if(f.long>15){loose(DRESSED,PLAIN,()=>{for(const y of [4.6,12.2])block(f,2,f.long-2,y,y+.25,.12)});for(const s of [6.2,12,17.8])m.dormer(...f.at(s,-.5),f.turn+90,17.4,{w:1.5,h:1.6,deep:3,ink:PALE,kind:PLASTER})}
    for(const s of [-5,1.5,6])stack(...at(KEEP,s,1.3),KEEP.turn,22,28,1.6,.8,'#b7a690')
    const south=fs.find(f=>f.long>15&&f.n[1]>0);T.block&&loose('#5c4632',WOOD,()=>block(south,11.2,12.8,-1.2,1.4,.06));loose(DRESSED,PLAIN,()=>m.arch(south,12,-1.2,.7,.95,.3,.14,8))
  })
  /* The house whose front is the ruin of today */
  u(story(['Commandant’s house','Kommandantenhaus'],['One wall of this house is what still stands of the castle. Its windows are drawn where the ruin has them.','Eine Wand dieses Hauses ist das, was von der Burg noch steht. Die Fenster sitzen dort, wo die Ruine sie hat.']),()=>{
    const q=[A,B,HOUSE[2],HOUSE[3]],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],ring_=turned(q),j=ring_.findIndex((c,i)=>{const n=ring_[(i+1)%4];return Math.hypot(c[0]-A[0],c[1]-A[1])<.1&&Math.hypot(n[0]-B[0],n[1]-B[1])<.1})
    const fs=house(ring_,8.4,[mid(A,B),mid(HOUSE[2],HOUSE[3]),15.4],{y0:-16,ink:PALE,gables:{[j]:'plain',[(j+2)%4]:'plain'},ops:{
      [j]:f=>[...HOLES.flatMap(([a,y,w,h,kind])=>row(f,[a],y,w,h,{kind})),...row(f,[3,6],9.4,.8,1.3)],
      [(j+1)%4]:f=>[...row(f,[2.2,5,7.8],3.2,.9,1.8,{shut:true}),...row(f,[2.2,7.8],-.6,.9,1.6,{shut:true})],[(j+2)%4]:f=>[...row(f,[2,4.6,7.2],3.2,.9,1.8,{shut:true}),...row(f,[4.6],9.6,.8,1.3)],[(j+3)%4]:f=>row(f,[2.2,5,7.8],3.2,.9,1.8,{shut:true})}})
    void fs;u({ink:STONE,kind:RUBBLE},()=>W.lump(f8,3.4,5.9,-16,-1.6,1.5,-.4));stack(-15,-27,36,12,17,1.4,.8,'#b7a690')
  })
  /* Ring wall, towers, arsenal */
  u(story(['Ring wall','Ringmauer'],['Count John III of Sponheim built the castle about 1350 on a spur of slate 130 metres above the river. Its wall followed the edge of the rock.','Graf Johann III. von Sponheim baute die Burg um 1350 auf einem Schiefersporn 130 Meter über dem Fluss. Ihre Mauer folgte dem Rand des Felsens.']),()=>{
    ring([[-23.4,-25.5],[-28.5,-12.5],[-3,22.5],[2,31],[16,25]],4.6);ring([[-9.5,-27.5],[4,-22.5],[17,-13.5],[30.5,-8]],4.4);ring([[24,19],[37,13]],8)
  })
  u(story(['Powder tower','Pulverturm'],['Two round towers guarded the ditch and the gate between them; both later held powder. The stump of the western one still stands among the trees.','Zwei Rundtürme deckten den Graben und das Tor zwischen ihnen, beide dienten später als Pulvertürme. Der Stumpf des westlichen steht noch zwischen den Bäumen.']),()=>{pointed(...TOWER,4.4,-6,15,24);pointed(...EAST,4.3,-14,14,23)})
  pointed(-1,9.5,2.6,-3,12,19.5)
  u(story(['Arsenal','Zeughaus'],['The arsenal stood at the edge of the rock. This part of the castle slid into the valley after the walls were blown up.','Das Zeughaus stand am Rand des Felsens. Dieser Teil der Burg rutschte nach der Sprengung der Mauern zu Tal.']),()=>{
    const q=turned([[30.8,-7.3],[40.3,-17.1],[53.9,-1.8],[44.3,7.2]].map(([a,b])=>[a,b])),c=[42.3,-4.8],d=[.664,.748];house(q,10.5,[[c[0]-d[0]*5.6,c[1]-d[1]*5.6],[c[0]+d[0]*5.6,c[1]+d[1]*5.6],18],{y0:-24,ops:Object.fromEntries([0,1,2,3].map(i=>[i,f=>[...row(f,f.long>15?[3,7,11,15]:[3,6.6,10.2],2.2,.95,1.5,{shut:true}),...row(f,f.long>15?[3,7,11,15]:[3,6.6,10.2],6.4,.95,1.8,{shut:true})]]))})
    stack(41,-6,40,15,20,1.5,.8,'#b7a690')
  })
  u(story(['Main gate','Haupttor'],['The way in led over the ditch to a gate between the two towers.','Der Zugang führte über den Graben zu einem Tor zwischen den beiden Türmen.']),()=>{
    const f=face([24.6,19.2],[36.4,13.6]),c=f.long/2;u({ink:STONE,kind:RUBBLE},()=>W.lump(f,c-3.6,c+3.6,-6,9.4,.9,-3.4));R.hip(turned([f.at(c-3.6,.9),f.at(c+3.6,.9),f.at(c+3.6,-3.4),f.at(c-3.6,-3.4)]),f.at(c-1.6,-1.25),f.at(c+1.6,-1.25),9.4,13.4)
    const y=ground(...f.at(c,-6))+.1;loose('#241f1b',DARK,()=>k.polygon([[-1.5,0],[1.5,0],...Array.from({length:9},(_,j)=>{const a=j/8*Math.PI;return [Math.cos(a)*1.5,2.2+Math.sin(a)*1.5]})].map(([a,b])=>{const [x,z]=f.at(c+a,.95);return [x,y+b,z]})));loose(DRESSED,PLAIN,()=>m.arch(f,c,y,y+2.2,1.5,.35,1.05,10))
  })
  u(story(['Town wall','Stadtmauer'],['Two walls ran down the slope from the castle and joined it to the walls of Trarbach. The lower end is the Stumpfer Turm, today a war memorial.','Zwei Mauern liefen von der Burg den Hang hinab und verbanden sie mit der Mauer von Trarbach. Das untere Ende ist der Stumpfe Turm, heute ein Ehrenmal.']),()=>{
    const low=K(-472,-712),blunt=[-172.5,-125.5];ring([HALF,LOW],over(4.6),{thick:1});ring([LOW,low],over(4.6),{thick:1});ring([low,[-215,-40],[-190,-95],blunt],over(4.6),{thick:1})
    const t=(c,r,h)=>{const y=ground(...c);pointed(...c,r,y-3,y+h,y+h+r*2)};t(LOW,5.4,11);t(low,4.6,13);t(blunt,5.6,12)
  })
  ring([HALF,[-28.5,-12.5]],over(4.6));{const y=ground(...HALF);pointed(...HALF,3.6,y-4,y+13,y+20)}

  /* What the French added from 1687 */
  u({...french,...story(['Barracks and casemates','Kasernen und Kasematten'],['Along the wall towards the town the French set long barracks, and under the terrace in front of them vaults that no bomb could break.','An die Mauer zur Stadt setzten die Franzosen lange Kasernen und unter die Terrasse davor Gewölbe, die keine Bombe durchschlagen sollte.'])},()=>{
    const f=face([-23,-10.5],[-2,18.6]);for(const [a,b] of [[1.5,15.5],[18,33.5]]){const q=turned([f.at(a,-.2),f.at(b,-.2),f.at(b,-6.2),f.at(a,-6.2)]);house(q,5.9,[f.at(a+.2,-3.2),f.at(b-.2,-3.2),9.8],{gables:{[1]:'plain',[3]:'plain'},roofInk:ROOF,ops:Object.fromEntries([0,2].map(i=>[i,g=>[...row(g,[1.8,4.6,7.4,10.2,13],.6,.9,1.4),...row(g,[1.8,4.6,7.4,10.2,13],3.6,.9,1.4)]]))});for(const s of [.3,.7]){const c=f.at(a+(b-a)*s,-3.9);stack(...c,f.turn,8.4,11.4,1.2,.7,'#b7a690')}}
    // The terrace over the casemates.
    const q=turned([[-33,-12],[-7.6,27.8],[-3.2,24],[-28,-12.6]]);u({ink:STONE,kind:RUBBLE},()=>k.solid(q,-16,-.4,{out:.7}));u({ink:GRASS,kind:PLASTER},()=>k.solid(grow(q,-.4),-.5,.9));const g=face(...[[-33,-12],[-7.6,27.8]]);loose('#241f1b',DARK,()=>{for(let s=3;s<g.long-2;s+=4.6)block(g,s,s+1.1,-2.6,-1.8,.5,-.1)})
  })
  u({...french,...story(['Small battery','Kleine Batterie'],['A terrace for guns on the outermost rock swept the river and Traben on the other bank.','Eine Geschützterrasse auf dem äußersten Fels bestrich den Fluss und Traben am anderen Ufer.'])},()=>{
    const q=turned([[655,745],[720,664],[822,655],[825,605],[770,565],[765,530],[730,505],[645,555],[560,620],[545,690]].map(c=>K(...c)));u({ink:STONE,kind:RUBBLE},()=>k.solid(q,-34,-7,{out:1}));u({ink:'#9c8c6b',kind:EARTH},()=>k.lid(grow(q,-1),-6.95));u({ink:GRASS,kind:PLASTER},()=>k.solid(q,-7.05,-5.6,{holes:[grow(q,-2.6)]}));gun(...K(770,615),30);gun(...K(700,560),-20)
  })
  u({...french,...story(['Great battery','Große Batterie'],['A walled battery halfway down the ridge, reached by steps. It covered the bank below the castle.','Eine ummauerte Batterie auf halber Höhe des Grats, über Treppen erreichbar. Sie deckte das Ufer unter der Burg.'])},()=>{
    const w=l=>R.rampart(along(l.map(c=>K(...c)),over(3.4)),ground,{thick:1.5,ink:STONE,sunk:3});w([[765,0],[800,240],[745,295],[755,375]]);w([[765,0],[620,190],[690,280],[500,330],[310,370],[215,300]])
  })
  function gun(x,z,turn,y=-6.9){const g=frame(x,z,turn),q=(a,b,h)=>{const c=at(g,a,b);return [c[0],y+h,c[1]]};loose('#6b4d31',WOOD,()=>{for(const o of [-.4,.4]){k.beam(q(-1.7,o*.8,.35),q(.7,o,.85),.14,.4);for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;k.beam(q(.35+Math.cos(a)*.62,o*1.9,.65+Math.sin(a)*.62),q(.35+Math.cos(b)*.62,o*1.9,.65+Math.sin(b)*.62),.1,.13)}}});loose('#5d5a45',PLAIN,()=>{k.beam(q(-1,0,1.02),q(1,0,1.18),.34);k.beam(q(.9,0,1.17),q(2.2,0,1.27),.25)})}
  u(story(['Bridge over the ditch','Brücke über den Graben'],['The ditch cut the castle off from the hill behind it. Visitors park in it today.','Der Graben trennte die Burg vom Berg dahinter. Heute parken darin die Besucher.']),()=>{
    const path=[[30.5,17],[33,30],[33.5,48],[29,68]];path.slice(1).forEach((b,i)=>{const f=face(path[i],b),y=.2;u({ink:'#7b6144',kind:WOOD},()=>k.solid(rect(f.frame(f.long/2),f.long+.6,3.2),y-.4,y));u({ink:STONE,kind:RUBBLE},()=>{for(let s=3;s<f.long;s+=6){const c=f.at(s),g=ground(...c);if(g<y-.6)k.solid(rect(f.frame(s),1,3),g-1,y-.35)}});loose('#6b5238',WOOD,()=>{for(const o of [-1.5,1.5]){const [a,c]=[f.at(0,o),f.at(f.long,o)];k.beam([a[0],y+1,a[1]],[c[0],y+1,c[1]],.12);for(let s=.2;s<f.long;s+=2.2){const e=f.at(s,o);k.solid(rect(frame(...e),.13,.13),y-.1,y+1.05)}}})})
  })
  loose(GRAVEL,PAVING,()=>{for(let x=-26;x<44;x+=2.5)for(let z=-28;z<30;z+=2.5){const q=[[x,z+2.5],[x+2.5,z+2.5],[x+2.5,z],[x,z]];if(q.every(c=>within(COURT,...c)))k.quad(...q.map(([a,b])=>[a,ground(a,b)+.1,b]))}})
  for(const [x,z,c] of [[12,8,'#7a6a52'],[14,9,'#6f5a4a'],[24,8,'#7a4a42'],[-12,-14,'#6a6f5a'],[5,2,'#8a7a5a']])p.person(x,z,chance(x,z)*180,{y:ground(x,z)+.1,coat:c,...x>20?{spear:true}:{}})
}

/** Bare soil between the vines looks like a yard to the survey: beyond the castle, only ways narrower than five metres stay. */
function openings({around}){
  const all=around?.paved;if(!all)return
  const step=SIDE/PAVED,n=5,wide=new Uint8Array(all.length)
  for(let j=n;j<PAVED-n;j++)for(let i=n;i<PAVED-n;i++){
    const x=(i-PAVED/2)*step,z=(j-PAVED/2)*step;if(!all[j*PAVED+i]||Math.hypot(x,z)<75)continue
    let sum=0;for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)sum+=all[(j+b)*PAVED+i+a]
    if(sum>66)wide[j*PAVED+i]=1
  }
  wide.forEach((on,at)=>{if(on)for(let b=-n;b<=n;b++)all.fill(0,at+b*PAVED-n,at+b*PAVED+n+1)})
  // What is left of the rows are scraps, not ways.
  const seen=new Uint8Array(all.length)
  all.forEach((on,from)=>{if(!on||seen[from])return;const part=[from];seen[from]=1;for(const at of part)for(const next of [at-1,at+1,at-PAVED,at+PAVED])if(all[next]&&!seen[next]){seen[next]=1;part.push(next)}
    if(part.length<500)for(const at of part)all[at]=0})
}
function today(k,ground,p,data){
  openings(data)
  const T=builder(k,ground,{stone:STONE,trim:DRESSED,roof:'#5b5d5e',white:'#a89a84'}),{B:W,loose,block,row,house,stack}=T,u=(o,draw)=>k.using(o,draw),r=ruins(k,ground),f=face(A,B),L=f.long
  u(story(['Standing front','Stehende Fassade'],['The wall towards the Moselle, up to 18 metres high on the side of the river, survived the blast of 1734. It is the landmark of Traben-Trarbach.','Die Wand zur Mosel, auf der Flussseite bis zu 18 Meter hoch, überstand die Sprengung von 1734. Sie ist das Wahrzeichen von Traben-Trarbach.']),()=>u({ink:'#b8a98f',kind:RUBBLE},()=>{
    const s=v=>v-L/2,round=([a,y,w,h,kind])=>kind==='rect'?[[s(a-w/2),y],[s(a+w/2),y+.05],[s(a+w/2-.04),y+h],[s(a-w/2+.03),y+h-.08]]:[[s(a-w/2),y],[s(a+w/2),y],...Array.from({length:8},(_,i)=>{const t=i/7*Math.PI;return [s(a+Math.cos(t)*w/2),y+h-w*.4+Math.sin(t)*w*.4]})]
    const edge=[[0,-15],[L,-15],[L,-9],[L+.12,-4],[L,2],[L+.08,7],[L-.15,7.6],[L-.5,7.9],[L-.9,8.35],[L-1.6,8.6],[L-2.1,8.2],[L-2.7,8.1],[L-2.9,7.5],[L-3.6,7.2],[3.9,7.5],[3.3,7.7],[2.8,8.2],[2.6,9.1],[2.3,9.4],[2.1,10.1],[1.4,10.4],[.9,10],[.7,9.4],[.1,9],[0,8.1],[-.1,4],[.05,0]].map(([a,y])=>[s(a),y])
    k.plate(f.frame(L/2,-.7),edge,HOLES.map(round),1.4)
    // The pier before it and the foot that spreads on the rock.
    W.lump(f,3.4,5.9,-16,-2.4,1.5,-.3);k.solid(turned([f.at(3.4,1.5),f.at(5.9,1.5),f.at(5.9,-.2),f.at(3.4,-.2)]),-2.5,-1.7);W.lump(f,-.4,2.4,-16,-5.6,.7,-1.5);W.lump(f,6.2,L+.2,-16,-7,.6,-1.5)
    // Stubs of the walls and floors that joined it behind.
    for(const [a,b,y] of [[.0,1.3,8],[L-1.3,L,6.8]])k.solid(turned([f.at(a,-1.3),f.at(b,-1.3),f.at(b,-2.6),f.at(a,-2.6)]),-6,y);W.lump(f,.9,L-.9,2,2.25,-1.35,-1.6)
  }))
  u({ink:STONE,kind:RUBBLE},()=>{
    r.line([-22.6,-26.2],[-19.8,-23.8],1.3,(x,z)=>x<-21.6?6:2,{rag:1});r.line([-19.4,-23.6],[-15.8,-20.8],1.2,0,{rag:.8})
    // Low walls of the terraces in front and to the west.
    r.line([-20.8,-34.2],[-23.8,-29.3],.8,-6.4,{rag:.2});r.wall(turned([[-25.1,-30.2],[-24.5,-29.6],[-27.4,-27.7],[-26.6,-24.6],[-27.4,-24.4],[-28.3,-28]]),-3.4,{rag:.2});r.wall(turned([[-32,-29.8],[-29.8,-29.6],[-28.6,-23],[-25.4,-15],[-27.6,-14.4],[-31,-23]]),-1.8,{rag:.25})
  })
  u(story(['Rubble of the great house','Trümmer des großen Hauses'],['Blocks of masonry lie where the great house stood, some of them as thick as its walls.','Mauerblöcke liegen dort, wo das große Haus stand, manche so dick wie seine Wände.']),()=>u({ink:'#ab9d86',kind:RUBBLE},()=>{
    for(const [x,z,a,b,turn,h] of [[-17.4,-17.7,1.8,1.1,20,1.7],[-15.6,-19.6,1.4,1.1,70,2.3],[-10.9,-13.6,2.6,1.6,35,3.6],[-8.6,-12.2,1.6,1.4,80,2.4],[-4.4,-11.2,2.4,1.4,40,3.2],[-7.4,-5.6,2.7,2,10,4],[-5.2,-3.8,1.7,1.3,60,2.4],[-12.8,-9,1.3,1,15,1.4]]){const y=ground(x,z);r.crag(x,z,a,b,turn,y-.8,y+h,{lean:.3,n:7,rows:3,tip:.45})}
    r.line([-19,-19.5],[-13.5,-17],1.3,(x,z)=>ground(x,z)+1.1,{rag:.9});r.line([-3.2,-9.5],[5.4,-4.6],1.4,(x,z)=>ground(x,z)+1,{rag:.9})
  }))
  u(story(['Stump of the powder tower','Stumpf des Pulverturms'],['A piece of the round tower that guarded the gate.','Ein Stück des Rundturms, der das Tor deckte.']),()=>u({ink:STONE,kind:RUBBLE},()=>{const y=ground(...TOWER);r.wall([...arc(...TOWER,3,20,250,9),...arc(...TOWER,1.5,20,250,7).reverse()],(x,z)=>y+(x<TOWER[0]?3.4:1.6),{rag:.9,foot:y-2})}))
  // A curved trench of stone, the outer wall of the French casemates, and a small roofed vault beside it.
  u({ink:STONE,kind:RUBBLE},()=>{const c=[1.4,29.9];for(const [q,w] of [[4.4,.6],[3,.5]])r.wall(turned([...arc(...c,q,100,330,16),...arc(...c,q-w,100,330,16).reverse()]),(x,z)=>ground(x,z)+.8,{rag:.15});r.wall(turned([[-10,12.4],[-6.5,11.9],[-3.4,20],[-7,20.6]]),(x,z)=>ground(x,z)+2.2,{rag:.1})})
  u({ink:'#6d6a63',kind:SLATE,loose:true},()=>{const g=frame(-6.7,16.2,159);k.roof(g,8.6,3.8,Math.max(...[[-10,12.4],[-3.4,20]].map(c=>ground(...c)))+2.1,1.1,{over:.2})})
  u(story(['Tavern','Schenke'],['A small stone house at the edge of the rock serves walkers. The path from the town takes about half an hour.','Ein kleines Steinhaus am Rand des Felsens bewirtet Wanderer. Der Weg aus der Stadt dauert etwa eine halbe Stunde.']),()=>{
    const q=turned([[.9,-13],[4.6,-15.6],[14.4,-5],[10,-.9]]),y=Math.max(ground(6,-7),-1),g=facesOf(q),i=g.findIndex(e=>e.long>9);house(q,y+2.9,[[2.9,-14.2],[12.1,-3.1],y+5],{y0:-9,ink:'#9f917b',kind:RUBBLE,gables:{[(i+1)%4]:'plain',[(i+3)%4]:'plain'},ops:{[i]:e=>row(e,[2,4.6,7.2,9.8,12.2],y+.9,1,1.2,{shut:true}),[(i+2)%4]:e=>row(e,[2,4.6,9.8,12.2],y+.9,1,1.2)}});stack(8,-8,40,y+3.5,y+6,.8,.6,'#9f917b')
    const h=turned([[7,3.6],[13.4,4],[13,9.6],[6.6,9.2]]),e=ground(10,6);house(h,e+2.6,[[7.6,6.5],[12.4,6.7],e+4.2],{ink:'#8c7354',kind:WOOD})
    loose('#8a6a48',WOOD,()=>{for(const [x,z] of [[-9,-1],[-6,1.5],[-8.4,4.6],[-4.6,6]]){const t=ground(x,z);k.solid(rect(frame(x,z,40),2,.8),t+.68,t+.76);for(const o of [-.75,.75])k.solid(rect(frame(...at(frame(x,z,130),o,0),40),2,.3),t+.38,t+.45);for(const s of [-.7,.7])k.solid(rect(frame(...at(frame(x,z,40),s,0),40),.1,1.6),t-.1,t+.68)}})
  })
  // Railing along the edge, flagpole, visitors.
  loose('#4b4f52',PLAIN,()=>{const e=[[-15,-30.5],[-10,-27.5],[-5,-25.5],[0,-23],[3,-19]];e.slice(1).forEach((b,i)=>{const g=face(e[i],b),y=c=>Math.max(ground(...c),-2.4);for(const h of [.5,1.05]){const [a,c]=[g.at(0),g.at(g.long)];k.beam([a[0],y(a)+h,a[1]],[c[0],y(c)+h,c[1]],.05)}for(let s=0;s<g.long;s+=1.4){const c=g.at(s);k.beam([c[0],y(c)-.3,c[1]],[c[0],y(c)+1.05,c[1]],.05)}})})
  T.flags(-13,-26,ground(-13,-26),9,['#c8423a','#efece2'],70)
  for(const [x,z,c] of [[-13,-22,'#4f6f8f'],[-12.2,-21.4,'#a8543f'],[-7,3,'#6d7c50'],[-4,4.8,'#c0a060'],[12,1,'#50606f']])p.person(x,z,chance(x,z)*180,{coat:c})
  // Trees where the survey saw them, but none before the front and the paths.
  const leaves=['#4d6635','#5c7340','#435b2f','#677c46'],court=[[-34,-38],[-6,-32],[16,-16],[16,0],[0,12],[-12,10],[-30,-8]]
  ;(data.around?.trees||[]).forEach(([x,z,h],i)=>{if(within(court,x,z)||Math.hypot(x+23,z+37)<9||Math.hypot(x-TOWER[0],z-TOWER[1])<4||h>26)return;p.tree(x,z,{h,kind:'crown',ink:leaves[i%4]})})
  for(const [x,z,h] of [[16.5,-6.5,11],[14.6,-9.8,12],[18,-3.6,10],[12.5,2.6,9]])p.tree(x,z,{h,kind:'spruce',ink:'#35502f'})
}
const valley=inValley(town,{river:waterOf('grevenburg'),vines:900,old:{until:GONE,house:(x,z)=>Math.hypot(x+330,z+140)<190||Math.hypot(x+30,z+500)<230,wood:(x,z)=>Math.hypot(x,z)>560&&!(z<-300)}},{
  id:'grevenburg',name:['Grevenburg','Grevenburg'],place:['Germany','Deutschland'],spot:[7.11589,49.94665],zero:236,survey:250,office:'rp',usual:2025,lands:[FRENCH-1,GONE],bare:GONE,
  look:{span:[GONE+1,1e4],wall:['#ddd5c4',PLASTER],trim:'#b7a88f',windows:{wide:1,high:1.5,story:3,every:2.8},finial:0,without:[[-60,-55],[60,-55],[60,60],[-60,60]]},
  clear:(x,z)=>Math.max(Math.abs(x),Math.abs(z))<246,woods:[0,0],reach:150,grid:{till:3500},farthest:3900,haze:.00006,
  soil:{uGrass:'#5d7038',uDry:'#7f7f4e',uSoil:'#84745c',uRock:'#7a6e61',uTree:'#3f5631',uPath:'#beb3a0',uWater:'#56685f'},
  themes:[['8',['France under Louis XIV','Frankreich unter Ludwig XIV.']],['g',['History of Germany','Geschichte Deutschlands']]],
  mini:{view:[[0,2,-6],300,20,190],foot:-9},table:[-4,-8,85,300],
  more(k,ground,p,data){
    const old=(x,z)=>ground(x,z,1697);moselle(k,'grevenburg',lids(k))
    k.using({span:[FIRST,GONE]},()=>whole(k,old,p))
    k.using({span:[FRENCH,1698]},()=>fortress(k,old,p,{shift:[dx,dz,50],far:true}))
    k.using({span:[GONE+1,1e4]},()=>today(k,(x,z)=>ground(x,z,2025),p,data))
  },
  about:['The ground, the river, the towns of today and the place of the ruins come from official surveys. The height of the standing front and its openings were read off photographs. The whole castle follows the plan drawn after the siege of 1734, fitted to the ruins; the heights, roofs and windows of its other buildings are reconstructed after old views of the town. The state of 1400 shows the same buildings without the French works and is a guess.','Gelände, Fluss, heutige Orte und Lage der Ruinen stammen aus amtlichen Vermessungen. Höhe und Öffnungen der stehenden Fassade sind aus Fotografien abgelesen. Die ganze Burg folgt dem Plan, der nach der Belagerung von 1734 gezeichnet wurde, angepasst an die Ruinen; Höhen, Dächer und Fenster der übrigen Gebäude sind nach alten Stadtansichten rekonstruiert. Der Zustand von 1400 zeigt dieselben Gebäude ohne die französischen Werke und ist geschätzt.'],
  stages:[
    [1400,['Castle of the counts','Burg der Grafen'],['The castle of the counts of Sponheim, joined to the walls of Trarbach below.','Die Burg der Grafen von Sponheim, mit den Mauern von Trarbach darunter verbunden.']],
    [1697,['French fortress','Französische Festung'],['With barracks, casemates and batteries, which French engineers added from 1687. Mont Royal stands on the hill across the river.','Mit Kasernen, Kasematten und Batterien, die französische Ingenieure ab 1687 anfügten. Auf dem Berg jenseits des Flusses steht Mont Royal.']],
    [2025,['Today','Heute'],['One front, stumps of walls and heaps of rubble are left since the French blew up the castle in 1734.','Eine Fassade, Mauerstümpfe und Schutthaufen sind geblieben, seit die Franzosen die Burg 1734 sprengten.']]
  ],
  home:[[-6,0,-14],318,14,120],
  sights:[
    [['Standing front from the Moselle','Stehende Fassade von der Mosel'],[-20,-2,-31],318,2,46],
    [['View of Traben and Mont Royal','Blick auf Traben und Mont Royal'],[-14,4,-22],168,9,95],
    [['Castle court from the hill','Burghof vom Berg her'],[4,2,0],150,22,120],
    [['Above Trarbach','Über Trarbach'],[-70,-40,-40],250,18,420],
    [['Bend of the Moselle','Moselschleife'],[0,-60,-1300],180,19,3200]
  ],
  story:[
    ['Count John III of Sponheim built the Grevenburg above Trarbach about 1350. His mother, Countess Loretta, had once held the archbishop of Trier prisoner and made him pay a ransom.','Graf Johann III. von Sponheim baute die Grevenburg über Trarbach um 1350. Seine Mutter, Gräfin Loretta, hatte einst den Erzbischof von Trier gefangen gehalten und ein Lösegeld erzwungen.'],
    ['In the wars of the 17th and 18th centuries the castle changed hands thirteen times. Louis XIV took it in the 1680s, and from 1687 his engineers fitted it out with batteries, casemates and barracks, to serve beside the new fortress of Mont Royal across the river.','In den Kriegen des 17. und 18. Jahrhunderts wechselte die Burg dreizehnmal den Besitzer. Ludwig XIV. nahm sie in den 1680er Jahren, und ab 1687 versahen seine Ingenieure sie mit Batterien, Kasematten und Kasernen, als Gegenstück zur neuen Festung Mont Royal jenseits des Flusses.'],
    ['In spring 1734 the French besieged the castle for more than three weeks, until the garrison gave up on 2 May. In July they blew it up. The wall that remained looks over Traben-Trarbach to this day.','Im Frühjahr 1734 belagerten die Franzosen die Burg mehr als drei Wochen lang, bis die Besatzung am 2. Mai aufgab. Im Juli sprengten sie die Anlage. Die Wand, die stehen blieb, blickt bis heute über Traben-Trarbach.']
  ],
  sources:[
    ['Réseau des sites majeurs de Vauban: Trarbach','https://sites-vauban.org/sites/default/files/sites-vauban/Trarbach.pdf'],
    ['KuLaDig: Grevenburg','https://www.kuladig.de/Objektansicht/Drucken/KLD-355592'],
    ['Burgenwelt: Grevenburg','https://www.burgenwelt.org/deutschland/grevenburg/burgenwelt-grevenburg-deutschland.pdf'],
    ['Traben-Trarbach: Grevenburg','https://traben-trarbach.de/en/Grevenburg.html']
  ]
})
export const castle={...valley,land(x,z,natural,year){
  let y=valley.land(x,z,wide(x,z,natural),year)
  if(year<=GONE){
    if(year>=FRENCH){const a=x-dx,b=z-dz;if(a>-420&&a<370&&b>-700&&b<580)y=fortLand(a,b,y-50,true)+50}
    // The heaps of rubble in the court are younger than the castle.
    if(within(DITCH,x,z))y=Math.min(y,-5)
    if(within(COURT,x,z))y=Math.max(-1.3,Math.min(.1,y))
  }
  return y
}}
