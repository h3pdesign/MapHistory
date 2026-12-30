import {section,railAt,sheer,mainDeck,poopDeck,stem,stern,recorded} from './shipyard/fram/plan.js'
import {lineAt,halfAt} from './resolution/plan.js'
import {tint,WOOD,PAINT,SIDE,DECK} from './modelKit.js'
import {partsOf} from './sailModels.js'
import {start} from './partMarks.js'

// Archer plates I and II, in feet. The 3D stand is centred on the waterline.
const ft=.3048,X=x=>(x-64)*ft,Y=z=>(z-13.68)*ft,F=x=>x/ft+64
const deck=x=>lineAt(x<62.8?poopDeck:mainDeck,x)
const fore=[...stem].reverse().map(([x,z])=>[z,x]),aft=stern.map(([x,z])=>[z,x])
const sections=new Map()
function breadth(x,z){
  const key=Math.round(x*100)/100
  if(!sections.has(key))sections.set(key,section(key))
  const points=sections.get(key)
  return Math.max(.05,halfAt(points,Math.max(points[0][1],z)))*ft
}
export function framHull(kit,drift,funnel){
  const hull={L:recorded.length*ft,B:recorded.breadth*ft,s:x=>F(x)/128,deckAt:x=>Y(deck(F(x))),
    half:(s,y)=>breadth(s*128,y/ft+13.68),top:s=>Y(railAt(s*128))}
  hull.place=(s,y,side,out=0)=>[X(s*128),y,side*(hull.half(s,y)+out)]
  const {box,spar,bar,sheet}=kit,paint=(colour,draw,kind=PAINT)=>kit.using({colour:tint(colour),kind},draw)
  const oak='#916739',dark='#46382e',grey='#ebe8de'
  const {boat,hatch,windlass,skylight,railing,ladder,wheel,figure,anchor}=partsOf(kit)
  start('hull')
  // Each vertical strip follows the measured body section from keel to rail.
  // Split at the poop step so neither the rail nor the deck slopes across it.
  for(const [a,b] of [[.01,62.799],[62.8,127.89]]){
    const xAt=u=>a+(b-a)*u,n=96
    for(const side of [1,-1]){
      const point=(u,v)=>{
        const x=xAt(side===1?u:1-u),floor=x<17.2?lineAt([...stern].reverse(),x):x>112.7?lineAt([...stem].reverse(),x):-1.3*(112.7-x)/95.5
        const z=floor+(railAt(x)-floor)*v
        return [X(x),Y(z),side*breadth(x,z)]
      }
      paint(oak,()=>sheet(n,36,point,(_,v,[x,y])=>[.02+F(x)*.0075,.56+(y-Y(lineAt(sheer,F(x))-2.3))*.11]),SIDE)
      start('rail')
      const rail=Array.from({length:n+1},(_,i)=>point(i/n,1))
      paint(dark,()=>bar(rail,.075,6),WOOD)
      paint(grey,()=>{for(let i=1;i<n;i+=5){
        const [x,y,z]=rail[i];spar([x,hull.deckAt(x),z*.98],[x,y,z*.98],.049,.049,4)
      }})
      start('hull')
    }
    start('deck')
    paint('#bc9667',()=>sheet(n,10,(u,v)=>{
      const x=xAt(u),z=deck(x),k=1-2*v
      return [X(x),Y(z)+.055*(1-k*k),breadth(x,z)*k]
    }),DECK)
    start('hull')
  }
  for(const [profile,part] of [[fore,'hull'],[aft,'stern']]){
    start(part)
    paint(dark,()=>sheet(2,38,(u,v)=>{
      const z=profile[0][0]+v*(profile.at(-1)[0]-profile[0][0]),x=lineAt(profile,z)
      return [X(x),Y(z),(2*u-1)*breadth(x,z)]
    }),WOOD)
  }
  start('deck')
  paint(oak,()=>box(X(62.8),Y(17),0,.1,Y(21.3)-Y(17),10.7))
  for(const side of [-1,1])ladder([X(66),Y(17),side*3.1],[X(62.6),Y(21.3),side*3.1],.72,6)
  start('house')
  paint('#e8dcbf',()=>box(X(51.9),Y(21.2),0,11.8*ft,6.2*ft,3.8))
  paint(oak,()=>box(X(52),Y(27.4),0,12.8*ft,.14,4.1))
  for(const s of [-1,1]){
    paint('#38444a',()=>{for(const x of [47.7,51.8,56])box(X(x),Y(24.4),s*1.91,.54,.56,.05)})
    paint(oak,()=>{for(let x=46;x<58;x+=.8)box(X(x),Y(21.3),s*1.9,.027,1.8,.04)})
  }
  start('bridge')
  paint(oak,()=>{
    box(X(32.2),Y(27.5),0,4.4*ft,.12,9.3)
    for(const z of [-4.3,-2,2,4.3])box(X(32.2),Y(21.25),z,.12,6.25*ft,.12)
  })
  for(const x of [30,34.4])railing([X(x),Y(27.9),-4.6],[X(x),Y(27.9),4.6])
  start('deck')
  wheel(X(32),Y(27.9),1.25,{r:.42})
  skylight(X(26),hull.deckAt(X(26)),0,3.8*ft,1.1)
  hatch(X(72.4),Y(17.4),0,11.2*ft,2.5)
  hatch(X(100),hull.deckAt(X(100)),0,1.75,1.7)
  windlass(X(106.4),hull.deckAt(X(106.4)),2.07)
  for(const s of [-1,1]){
    const z=s*1.65
    paint(oak,()=>{for(const x of [55,76])box(X(x),hull.deckAt(X(x)),z,.15,Y(28)-hull.deckAt(X(x)),.15)})
    boat(X(66),Y(28),z,29.5*ft,9*ft,{seats:6})
    boat(X(17),Y(28.4),s*3.8,20*ft,1.65,{seats:4})
    for(const x of [11,23])paint(dark,()=>bar([[X(x),hull.deckAt(X(x)),s*2.7],[X(x),Y(32),s*2.7],[X(x),Y(33),s*3.8],[X(x),Y(29),s*3.8]],.055))
    const p=x=>[X(x),Y(23.4),s*(breadth(x,23.4)+.2)]
    anchor(p(117),p(109),{side:s})
  }
  for(const [x,z] of [[19,1],[38,-2],[84,2],[103,-1.7]])figure(X(x),hull.deckAt(X(x)),z,{coat:'#4e433d'})
  if(!drift)funnel(kit,X(41.5),Y(21),Y(46.9),.79,.79,{colour:'#c9a24a',top:'#45413b'})
  else{
    // Winter arrangement in the cutaway: funnel struck and dynamo rigged to port.
    start('funnel')
    paint('#c9a24a',()=>spar([X(41),Y(29),0],[X(62.9),Y(29),0],.35))
    start('windmill')
    const x=X(72.4),y=Y(38.6),z=-10.2*ft
    paint(oak,()=>{
      for(const i of [-1,1])for(const j of [-1,1])spar([x+i*.61,Y(17.3),z+j*.6],[x+i*.14,y,z+j*.15],.085,.06)
      spar([x,y,z-.56],[x,y,z+.2],.16)
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2+.63,u=Math.sin(a),v=Math.cos(a)
        spar([x,y,z-.55],[x+u*2.75,y+v*2.75,z-.55],.055)
        paint(grey,()=>sheet(1,1,(p,q)=>[x+u*(1+1.72*p)+v*q*.46,y+v*(1+1.72*p)-u*q*.46,z-.55+.15*q]))
      }
    })
  }
  start('deck')
  return hull
}
