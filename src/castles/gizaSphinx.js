import {ASHLAR,FIELD,PLAIN,ROCK} from './kit.js'
import {carve,egg,limb,melt,slab,without} from './carve.js'
import {box,FLOOR,NOW} from './gizaLand.js'
import {TODAY,chance,story} from './gizaPyramids.js'

// The Great Sphinx, carved in metres of its own: x from the rump to the paws, y up from the floor, z to the south. Length 72.55, height
// 20.22, back 12.4, haunches 19.1 wide, after the measurements of Mark Lehner. The head is given finer than the body.
const X0=358.4,Z0=79.6,LONG=72.55
/* A box whose half width across runs from w0 at y0 to w1 at y1, with round edges. */
const taper=(x0,x1,y0,y1,w0,w1,r)=>(x,y,z)=>{const t=Math.max(0,Math.min(1,(y-y0)/(y1-y0))),w=w0+(w1-w0)*t,a=Math.abs(x-(x0+x1)/2)-(x1-x0)/2+r,b=Math.abs(y-(y0+y1)/2)-(y1-y0)/2+r,c=Math.abs(z)-w+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0))+Math.min(Math.max(a,b,c),0)-r}
const both=f=>(x,y,z)=>f(x,y,Math.abs(z)),floor=f=>(x,y,z)=>Math.max(f(x,y,z),-y-.9,y-13.6)
/* Soft beds and hard ones: the layers of the rock from below upwards, dipping to the east. */
const beds=(x,y)=>{const h=y+x*.035;return .52*Math.sin(h*2.05)+.3*Math.sin(h*4.7+1.2)+.14*Math.sin(h*9.1)}
const body=worn=>{
  const trunk=melt(3,egg([15,6.3,0],[13.5,6.5,6.6]),taper(9,53,-4,12.4,6.2,3.1,2.6),egg([49,7,0],[8.4,7.6,6.4]),limb([48,8.5,0],[51.6,11,0],4.3,3))
  const haunch=both(egg([14,4.6,6.1],[10.4,5.9,3.4])),hind=both(slab([20,1.5,8],[9.6,1.5,1.45],.9)),shoulder=both(egg([49.5,5,5.4],[7,5.6,3.2])),fore=both(slab([58.6,1.9,6.6],[LONG-58.6,2.05,2.05],1.1)),tail=melt(.6,limb([2,1.6,3.6],[7,2.4,9.9],.62,.6),limb([7,2.4,9.9],[15,7,9.2],.6,.62),limb([15,7,9.2],[19.5,8.6,7.8],.62,.8))
  const all=melt(1.5,trunk,haunch,hind,shoulder,fore),whole=melt(.4,all,tail)
  const toes=both((x,y,z)=>x<68.6?1:Math.max(Math.min(...[5.55,6.6,7.65].map(c=>Math.abs(z-c)))-.13,y-3.1,-y+.5))
  if(!worn)return floor(without(whole,toes))
  // Wind and salt have eaten the soft beds; the paws and the flanks are cased with small stones again.
  return floor((x,y,z)=>{const d=whole(x,y,z);if(d>2||d<-3)return d;const up=Math.max(0,Math.min(1,(y-4.2)/2)),front=x>60?0:1;return d+up*front*(.36-beds(x,y)*.46+.12*Math.sin(x*1.3+z*.9)*Math.sin(y*1.7+x*.4))})
}
/* Head: middle of the face about 5.4 before the back of the headcloth. y of the chin 12.5, eyes 16.6, top 20.2. */
const head=(worn,beard)=>{
  const face=melt(.9,egg([53.7,15.6,0],[2.75,3.5,2.12]),egg([54.3,13.7,0],[2,1.5,1.62])),neck=limb([51.6,9.4,0],[52.5,14,0],2.75,1.95)
  const dome=melt(.7,egg([51.9,17.2,0],[3.7,2.95,2.7]),taper(48.6,53.2,14.6,18.4,3.35,2.6,.8))
  // The lappets of the headcloth fall in front of the shoulders, wings of it stand out behind the ears.
  const wing=both((x,y,z)=>{const t=(18.8-y)/7.6,w=2.5+(worn?1.5:1.42)*Math.sin(Math.min(1,Math.max(0,t)*1.12)*1.75),d=Math.max(Math.abs(x-51.7)-1.05-.25*t,Math.abs(y-(worn?16:15.1))-(worn?2.8:3.75),z-w,2-z);return d}),lappet=both(slab([53.7,12.2,2.35],[.5,2.9,.72],.3)),band=(x,y,z)=>Math.max(egg([53.05,17.6,0],[2.78,1.9,2.45])(x,y,z),Math.abs(y-18)-.24)
  const brow=both(limb([56.15,17.35,.35],[55.2,17.25,1.72],.17,.13)),eye=both(egg([55.55,16.55,1],[.5,.3,.58])),lid=both(limb([56.1,16.85,.42],[55.35,16.75,1.7],.1,.08)),socket=both(egg([56.45,16.72,.98],[.72,.42,.72]))
  const nose=worn?limb([56.2,16.6,0],[56.35,15.2,0],.25,.36):melt(.2,limb([56.2,17,0],[57.15,15.35,0],.24,.36),both(egg([56.65,15.2,.3],[.4,.27,.3]))),lips=melt(.12,both(limb([56.55,14.45,0],[56,14.5,.98],.21,.1)),both(limb([56.5,14.1,0],[56,14.25,.85],.2,.1))),mouth=both(limb([56.85,14.29,0],[56.1,14.38,1.05],.075,.05)),chin=egg([55.6,13.2,0],[.75,.65,.85])
  const ear=both(melt(.15,egg([53.3,16.4,2.42],[.5,1.02,.45]),egg([53.45,15.75,2.4],[.34,.5,.4])))
  let h=melt(.35,without(melt(.25,face,brow),socket),eye,lid,nose,lips,chin);h=without(h,mouth)
  const cloth=melt(.3,dome,wing,band,...worn?[]:[lappet]);let all=melt(.25,melt(.8,neck,h),cloth,ear)
  if(!worn){const cobra=melt(.15,limb([55.4,17.9,0],[56,19.1,0],.3,.36),limb([56,19.1,0],[56.35,19.35,0],.26,.2));all=melt(.2,all,cobra)}
  if(beard)all=melt(.12,all,limb([56.2,12.9,0],[56.9,7.2,0],.52,.75))
  const lines=(x,y,z)=>{const c=Math.min(dome(x,y,z),wing(x,y,z),worn?9:lappet(x,y,z));return c<.25&&x<(worn?54.4:55.1)&&y<19.3?.045*Math.sin(y*11.5+(x-52)*2.4):0}
  const cut=(x,y,z)=>{let d=all(x,y,z);if(Math.abs(d)<.5){d+=lines(x,y,z)*(worn?.6:1);if(worn){d+=(x>55?.012:.05)*Math.sin(y*6.3+x)*Math.sin(z*2.1+y*1.7)+.012*Math.sin(x*9+z*7);const n=y<13.2?Math.min(1,(13.2-y)/1.6):0;d+=n*(.35-beds(x,y)*.4)}}return d}
  return (x,y,z)=>Math.max(cut(x,y,z),9.2-y+Math.max(0,x-55)*(beard?-2:0))
}
/** Sets a carved body into the hollow; ink(place, direction) paints each corner. */
const put=(k,{at,normal,faces},ink)=>{
  const p=at.map(([x,y,z])=>[X0+x,FLOOR+y,Z0+z]),c=at.map((q,i)=>ink(q,normal[i]))
  for(const [a,b,e,d] of faces)for(const t of [[a,b,e],[a,e,d]])k.tri(...t.map(i=>p[i]),t.map(i=>[Math.abs(normal[i][2])>.7?at[i][0]:at[i][2],at[i][1],c[i]]),t.map(i=>normal[i]))
}
const LOW=[-1.6,-1.6,-11.2],HIGH=[74.2,14.6,11.2],TOP=[[47,8.6,-5.2],[59,21,5.2]]
export function sphinx(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),name=['The Great Sphinx','Der Große Sphinx'],since=-2519,{person}=own
  const made=new Map(),of=(key,f,box_,step)=>{if(!made.has(key))made.set(key,carve(f(),...box_,step));return made.get(key)}
  const facts=['72.5 metres long and 20 metres high, carved from the living rock for Khafre, as most scholars believe. Length, height and width are measured, the form is modelled by hand after them and after photographs.','72,5 Meter lang und 20 Meter hoch, aus dem gewachsenen Fels gehauen, nach Ansicht der meisten Forscher für Chephren. Länge, Höhe und Breite sind gemessen, die Form ist danach und nach Fotos von Hand modelliert.']
  const stripes=(y,x)=>Math.sin(y*11.5+(x-52)*2.4)>.1
  // As new, plain stone: whether it was painted from the start is not known.
  during([since,-1401],()=>story(k,name,facts,()=>k.using({kind:PLAIN},()=>{put(k,of('b',()=>body(false),[LOW,HIGH],.62),()=>'#dcc697');put(k,of('h',()=>head(false,false),TOP,.21),()=>'#dfca9d')})))
  // In the New Kingdom with a beard and with colour, of which traces are left.
  during([-1400,NOW],()=>story(k,name,['Traces of red on the face, of yellow and of blue tell that it was painted once, most likely in the New Kingdom, when it was worshipped as the god Horemakhet. How the colours were laid is a guess. The beard was added then; pieces of it are in Cairo and London.','Spuren von Rot im Gesicht, von Gelb und Blau verraten, dass er einmal bemalt war, am ehesten im Neuen Reich, als man ihn als Gott Harmachis verehrte. Wie die Farben verteilt waren, ist geraten. Damals kam auch der Bart hinzu, Stücke davon liegen in Kairo und London.'],()=>k.using({kind:PLAIN},()=>{
    put(k,of('b',()=>body(false),[LOW,HIGH],.62),()=>'#d9bb85')
    put(k,of('n',()=>head(false,true),[[47,5.8,-5.2],[59,21,5.2]],.21),([x,y,z])=>{const w=Math.abs(z);if(x>55.9&&w<.95&&y<12.9)return '#8b9a9c';if(y>17.8&&y<18.35&&x>53.5)return '#d2b16a';const cloth=x<54.5&&(x<52.9||w>2.05||y>18.1)||y<12.6&&w>1.1;if(y<11&&w<1.2||y<9.4)return '#d2b27d';return cloth?stripes(y,x)?'#8b9a9c':'#d6bd85':x>55.1&&Math.abs(y-16.6)<.22&&Math.abs(w-1)<.5?Math.abs(w-1)<.2?'#2d2622':'#eee6d4':'#bf8a68'})
  })))
  during(TODAY,()=>story(k,name,['The soft layers of the body have crumbled, the hard rock of the head has kept its face. The nose was knocked off with chisels long before Napoleon: a writer of the 15th century blames a zealot of 1378. The flanks and paws carry casing stones from pharaonic times to 1998. The size is measured, the form follows photographs.','Die weichen Schichten des Körpers sind zerfallen, der harte Fels des Kopfes hat sein Gesicht bewahrt. Die Nase wurde lange vor Napoleon mit Meißeln abgeschlagen: Ein Autor des 15. Jahrhunderts nennt einen Eiferer im Jahr 1378. Flanken und Tatzen tragen Steine aus der Pharaonenzeit bis 1998. Die Größe ist gemessen, die Form folgt Fotos.'],()=>{
    k.using({kind:ROCK},()=>{put(k,of('bw',()=>body(true),[LOW,HIGH],.55),([x,y,z])=>y<4.4||x>60?'#cdb58a':beds(x,y)>.15?'#c9ab78':'#b7965f')
      k.using({kind:PLAIN},()=>put(k,of('hw',()=>head(true,false),TOP,.19),([x,y,z],n)=>y<12.4?beds(x,y)>.1?'#c4a777':'#b2925e':x>54.6&&Math.abs(z)<1.9&&y>14.6&&y<17?'#c9a67a':'#cdb48a'))})
  }))
  // The stela stands between the paws, before the chest.
  during([-1400,1e4],()=>story(k,['Dream Stela','Traumstele'],['Thutmose IV tells here how he fell asleep in the shadow of the Sphinx as a young prince. The god promised him the throne if he cleared away the sand. He set up this granite slab, 3.6 metres high, in the first year of his reign, about 1400 BCE.','Thutmosis IV. erzählt hier, wie er als junger Prinz im Schatten des Sphinx einschlief. Der Gott versprach ihm den Thron, wenn er den Sand wegräume. Im ersten Jahr seiner Herrschaft, um 1400 v. Chr., stellte er diese 3,6 Meter hohe Granitplatte auf.'],()=>{
    const x=X0+58.6;k.using({ink:'#7d6058',kind:PLAIN},()=>k.sweep([0,.7].map(d=>[[-1.09,0],[1.09,0],[1.09,3],[.8,3.4],[0,3.62],[-.8,3.4],[-1.09,3]].map(([a,h])=>[x+d,FLOOR+h-.05,Z0+a]))))
    k.using({ink:'#4c3a35',kind:PLAIN,loose:true},()=>{for(let i=0;i<9;i++)k.quad([x+.72,FLOOR+.5+i*.2,Z0+.9],[x+.72,FLOOR+.5+i*.2,Z0-.9],[x+.72,FLOOR+.56+i*.2,Z0-.9],[x+.72,FLOOR+.56+i*.2,Z0+.9])})
  }))
  during([-1400,NOW],()=>story(k,['Chapel between the paws','Kapelle zwischen den Tatzen'],['Low walls made an open chapel in front of the stela. Its height is a guess.','Niedrige Mauern bildeten eine offene Kapelle vor der Stele. Ihre Höhe ist geraten.'],()=>k.using({ink:'#d8c598',kind:ASHLAR},()=>{for(const s of [-1,1])k.solid(box(X0+60,X0+68,Z0+s*3.3-.5,Z0+s*3.3+.5),FLOOR-1,FLOOR+2.2)})))
  during(TODAY,()=>k.using({ink:'#c7ab7c',kind:FIELD},()=>{for(const s of [-1,1])k.solid(box(X0+29+s*3,X0+33.4+s*3,Z0+s*9.6-1.2,Z0+s*9.6+1.2),FLOOR-1,FLOOR+3.1,{out:.2})}))
  for(let i=0;i<5;i++)during([-2470+i,NOW],()=>person(X0+76+chance(i)*8,Z0-7+i*3,270,{y:FLOOR,coat:'#e6decb'}))
}
