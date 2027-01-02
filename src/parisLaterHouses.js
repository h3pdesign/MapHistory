import {box,drum,gable,put,back,side,PLAIN,WINDOWS,TILES} from './cityModel.js'
import {roofDetail,shopFront} from './streetLife.js'
import {FRAMED,HAUSSMANN,PLASTER,ZINC,broken,lucarne,chimney} from './parisHouses.js'

// The houses of Paris since the world's fair of 1889, for src/cityView.js. Place, outline and height come from the survey of today,
// see scripts/parislater.py, which also says what kind a house is, by its year, height and use:
//   0 plastered, from before 1850     1 of dressed stone, from Haussmann's time to 1914: a carriage gate and shops, balconies of iron
//   on the noble floor and the top one, carved hoods, a broken roof of zinc with a dormer over each window (BnF, Passerelles)     2 between the wars, brick or pale stone, the top floors set back     3 slabs of the years up to 1975
//   4 later, with much glass     5 towers     6 low houses of the suburbs     7 halls, workshops and annexes
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const walls=['#e6ddca #ddd2ba #ebe4d4 #d8ccb4 #e2d6bd','#e9dfc8 #e3d7bc #ede5d2 #ddd0b4 #e6dbc4','#c99a80 #e6ddca #e0d6c3 #d8ccb8 #e3d8c4 #b98670 #dcd2bf','#dcd9d1 #cfcbc2 #e4e1da #c4c0b7 #d6cdbd','#d9d7d1 #b9bec0 #e6e3dc #a9b1b5 #cbbfae','#c9cac8 #b4babd #d8d5cc #9fa8ad','#e8e0d0 #ddd0ba #e9dcc8 #c99f86 #d9cdbb','#c4c1b8 #b3b0a8 #cfcabd #a9aaa6'].map(list)
const zinc=list('#8a939b #929aa1 #818a93 #99a0a5'),tiles=list('#9a6450 #a87059 #8d5b49 #b07a62'),flat=list('#a5a49d #b1afa7 #98978f #bcb8ad'),trim=hex('#d9cfb8'),iron=hex('#2c2d2e'),glassy=hex('#7d8f99')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function laterHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,h,tint,shape,kind=1}=house,whole={x,z,ux,uz,l:house.l,w:house.w},f=whole.w>whole.l?side(whole):whole,{l,w}=f
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,luck=tint*13%1
  const wall=mark||pick(walls[kind],tint),pitched=kind<2||kind===6,roof=mark||pick(kind===1?zinc:pitched?luck<.85&&!kind?zinc:tiles:flat,luck*7%1)
  // The survey gives the height of the eaves. Haussmann's houses have one or two more floors in the roof.
  const storey=h/Math.max(1,Math.round(h/(kind===1?3.4:kind===5?3.1:kind===7?4.5:2.95))),top=y+h,bay=kind===1?2.7:kind>2&&kind<6?3.4:2.9,over=near?.25:0
  const steep=kind===1&&w>5?Math.min(3,w*.3):0,rise=pitched?Math.min(kind===1?1.6:4,w*(kind===6?.36:.3)):0
  if(edges){
    m=edges;if(kind>5)return
    if(kind<3&&h>8)shopFront(m,f,l,w,y,storey,bay,luck);if(pitched)roofDetail(m,f,l,w,y,{top:top+steep,rise,ink:roof,wall,over,luck,hatch:!steep,gutter:false})
    if(kind===1){
      // The great cornice on its blocks, two balconies on brackets, and on the noble floor hoods over the windows.
      const floors=Math.round(h/storey),bays=Math.max(1,Math.round(l/bay)),of=i=>((i+.5)/bays-.5)*l
      box(m,f,-l/2-.05,l/2+.05,-w/2-.55,w/2+.55,top-.28,top+.04,trim);box(m,f,-l/2-.02,l/2+.02,-w/2-.3,w/2+.3,top-.55,top-.28,trim)
      const grid=(q,whole)=>{for(const g of [f,back(f)]){
        const p=(a,v)=>put(g,a,w/2+.76,v),run=(a0,a1)=>{
          box(m,g,a0,a1,w/2,w/2+.8,q-.18,q,trim);const n=Math.max(3,Math.round((a1-a0)/.27))
          for(const [v,t] of [[.92,.08],[.7,.04],[.06,.04]])m.quad(p(a0,q+v),p(a1,q+v),p(a1,q+v+t),p(a0,q+v+t),iron)
          for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;m.quad(p(a-.022,q),p(a+.022,q),p(a+.022,q+.94),p(a-.022,q+.94),iron);if(i<n){const c=a+(a1-a0)/n/2;m.quad(p(c-.09,q+.38),p(c,q+.26),p(c+.09,q+.38),p(c,q+.5),iron)}}
          for(const s of [a0,a1])m.quad(put(g,s,w/2,q+.92),put(g,s,w/2+.76,q+.92),put(g,s,w/2+.76,q+1),put(g,s,w/2,q+1),iron)
        }
        if(whole)run(-l*.485,l*.485);else for(let i=0;i<bays;i++)run(of(i)-.95,of(i)+.95)
        for(let i=0;i<bays;i++)for(const s of [-1,1]){const a=of(i)+s*.72;box(m,g,a-.11,a+.11,w/2,w/2+.5,q-.62,q-.18,trim,null)}
        if(q<y+storey*2.5)for(let i=0;i<bays;i++)box(m,g,of(i)-.85,of(i)+.85,w/2,w/2+.28,q+storey*.89,q+storey*.95,trim)
      }}
      if(floors>3)grid(y+storey*2+.12,luck<.45);if(floors>4)grid(y+storey*(floors-1)+.12,true)
    }else if(kind)box(m,f,-l/2-.12,l/2+.12,-w/2-.12,w/2+.12,top-.1,top+.5,mark||trim,roof)
    else box(m,f,-l/2-.04,l/2+.04,-w/2-.3,w/2+.3,top-.3,top,trim)
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),shops=kind<3&&h>9,up=q=>(q-y)/storey+(shops?0:10),pattern=kind===7?(near?WINDOWS:PLAIN):kind===1?HAUSSMANN:kind===4||kind===5?WINDOWS:kind===0||kind===6?PLASTER:FRAMED
  const face=(a,b,c,d,long)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,pattern,Math.max(1,Math.round(long/bay)),up(top),up(low),Math.floor(tint*50)*7+(kind===1?512*Math.min(9,Math.round(h/storey)):0))
  face(-1,1,1,1,l);face(1,-1,-1,-1,l);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  if(!pitched){
    m.quad(p(-1,1,top),p(1,1,top),p(1,-1,top),p(-1,-1,top),roof)
    if(!near)return
    if(kind===2&&w>9&&h>14)box(m,f,-l/2+2,l/2-2,-w/2+2,w/2-2,top,top+2.9,wall,roof,WINDOWS,2.9,2.9)
    else if(kind!==7&&l>7&&shape>.35){const a=(luck-.5)*l*.5;box(m,f,a-1.8,a+1.8,-Math.min(1.6,w*.3),Math.min(1.6,w*.3),top,top+2.4,mark||pick(flat,shape),roof)}
    else if(kind===7&&w>9)for(let i=0,n=Math.floor(l/7);i<n;i++){const a=((i+.5)/n-.5)*l;box(m,f,a-.9,a+.9,-w*.3,w*.3,top,top+.5,glassy)}
    return
  }
  if(!steep)gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,rise,roof,wall,!kind&&zinc.includes(roof)?ZINC:TILES)
  else broken(m,f,l,w,top,steep,rise,roof,wall,over,ZINC)
  if(!near)return
  if(near>1&&steep){const n=Math.max(1,Math.round(l/bay));for(const g of [f,back(f)])for(let i=0;i<n;i++)lucarne(m,g,((i+.5)/n-.5)*l,w/2-.22,top+.12,1.1,1.25,1.95,trim,roof)}
  if(kind<2)for(const s of luck<.4?[1]:[-1,1])chimney(m,f,s*(l/2-.34),-w*.06,Math.min(4,w*.36),top,top+steep+rise+1.3,near)
  else if(shape>.3)chimney(m,f,(tint<.5?-1:1)*(l/2-.6),0,.8,top+rise*.3,top+rise+.8,1)
}
