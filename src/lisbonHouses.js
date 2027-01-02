import {box,gable,hip,put,back,side,ASHLAR,TILES} from './cityModel.js'
import {broken,lucarne,chimney} from './parisHouses.js'
import {FRONT,NORDIC} from './flensburgHouses.js'
import {roofDetail,shopFront} from './streetLife.js'

// The dwelling houses of Lisbon between 1520 and 1910, for src/cityView.js. Place and outline are those of the houses of today, see
// outlines() in scripts/cityhouses.py; the form follows what was usual for the year and the size of a house:
//   pombaline  from 1756 on, in the quarters that Pombal's engineers built anew: all alike, shops between stone arches, tall windows
//              with an iron rail, and a broken roof with a row of dormers
//   tenement   from about 1860 on: four or five storeys in colour or with tiles on the front, a balcony on the first floors
//   old        two or three low storeys, whitewashed or in ochre, with small windows and a flat roof of tiles
//   low        a cottage of the suburbs and villages
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const lime=list('#efe9dc #e8dfcc #f1ece2 #e6d3ae #ead9bd #e3c795 #efe6d6 #e7c3a6 #ece3d0'),royal=list('#e6cf9c #ecdcb8 #e2c284 #efe4cc #e9d3b0 #e8d8c0'),bright=list('#e8cf9f #d9a98c #e6dcc6 #a9bfc6 #c9d2bf #e3b87f #d8c3b4 #b7c9b9 #efe5d2 #cf9f86 #9fb4c4')
const tiles=list('#b27b61 #a8735c #bd8a6e #b08468 #a16e58 #c29a80'),trim=hex('#e2d8c0'),iron=hex('#2f3230'),woods=list('#3f5a48 #5a3f30 #3d4b5a #6b3a30 #4a4a44')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** What a house is, from its first year and its size. Also for the test. */
export const lisbonKind=({first=1500,h,l,w})=>h<5.6||l*w<34?'low':first>=1756&&first<1812&&h>10.5?'pombaline':first>=1855&&h>9?'tenement':'old'

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function lisbonHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,h,tint,shape}=house,whole={x,z,ux,uz,l:house.l,w:house.w},f=whole.w>whole.l?side(whole):whole,{l,w}=f,kind=lisbonKind(house),grand=kind==='pombaline',late=kind==='tenement',small=kind==='low'
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h,luck=tint*13%1
  const wall=mark||pick(grand?royal:late?bright:lime,tint),roof=mark||pick(tiles,luck*7%1),storey=h/Math.max(1,Math.round(h/(grand||late?3.35:small?2.7:2.85))),bay=grand?2.9:late?2.8:3,over=near?.3:0
  const rise=Math.min(grand?4.6:3.4,Math.max(1.1,w*(grand?.4:.27))),steep=grand&&w>6?Math.min(2.3,rise*.6):0
  if(edges){
    m=edges;if(small)return box(m,f,-l/2-.03,l/2+.03,-w/2-.03,w/2+.03,low,y+.5,mark||pick(['#8fa6bd','#d9b45e','#c7bfae'].map(hex),luck),null)
    box(m,f,-l/2-.05,l/2+.05,-w/2-.34,w/2+.34,top-.34,top+.02,trim)
    roofDetail(m,f,l,w,y,{top,rise,ink:roof,wall,luck,ridge:!(l<w*1.25||shape<.4)&&!steep,hatch:!steep})
    if(kind==='old')return
    if(grand||luck<.7)shopFront(m,f,l,w,y,storey,bay,luck)
    box(m,f,-l/2-.08,l/2+.08,-w/2-.08,w/2+.08,y+storey-.1,y+storey+.12,trim,null)
    for(const g of [f,back(f)])for(const s of [-1,1])box(m,g,s*(l/2-.35)-.35,s*(l/2-.35)+.35,w/2,w/2+.08,low,top-.34,trim,null,ASHLAR,1,.5)
    // Balconies: in the houses of Pombal's time only before the windows of the first floor, later also above.
    const n=Math.max(1,Math.round(l/bay)),d=l/n,floors=Math.round(h/storey)
    for(const g of [f,back(f)])for(let k=1;k<Math.min(late?3:2,floors);k++){
      const q=y+storey*k+.14,through=late&&k===1&&luck<.5&&l>5
      const rail=(a0,a1)=>{box(m,g,a0,a1,w/2,w/2+.55,q-.12,q,trim);m.quad(put(g,a0,w/2+.55,q+.86),put(g,a1,w/2+.55,q+.86),put(g,a1,w/2+.55,q+.94),put(g,a0,w/2+.55,q+.94),iron);for(let i=0,c=Math.max(2,Math.round((a1-a0)/.22));i<=c;i++){const a=a0+(a1-a0)*i/c;m.quad(put(g,a-.018,w/2+.55,q),put(g,a+.018,w/2+.55,q),put(g,a+.018,w/2+.55,q+.88),put(g,a-.018,w/2+.55,q+.88),iron)}}
      if(through)rail(-l*.42,l*.42);else for(let i=0;i<n;i++){const a=-l/2+d*(i+.5);rail(a-.75,a+.75)}
    }
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),shops=(grand||late&&luck<.7)&&!small,up=q=>(q-y)/storey+(shops?0:10)
  const face=(a,b,c,d,long)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,NORDIC,Math.max(1,Math.round(long/bay)),up(top),up(low),Math.floor(tint*50)*7+(late&&luck>.35?FRONT.tiled:grand||late?FRONT.framed:FRONT.old))
  face(-1,1,1,1,l);face(1,-1,-1,-1,l);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  const alone=l<w*1.25||shape<.4
  if(!near||!steep)alone&&l>w*1.02?hip(m,f,-l/2-over,l/2+over,-w/2-over,w/2+over,top,rise,roof):gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,rise,roof,wall,TILES)
  else broken(m,f,l,w,top,steep,rise-steep,roof,wall,over)
  if(!near)return
  if(near>1&&steep){const n=Math.max(1,Math.round(l/bay/1.5));for(const g of [f,back(f)])for(let i=0;i<n;i++)lucarne(m,g,((i+.5)/n-.5)*l,w/2-.25,top+.15,1.1,1.05,1.55,wall,roof)}
  if(!small||shape>.5)chimney(m,f,(tint<.5?-1:1)*(l/2-.5),(luck-.5)*w*.4,small?.8:1.3,top+rise*.2,top+rise+.5,Math.min(near,small?1:2))
  if(near>1&&!shops){const a=(luck-.5)*l*.5,q=(u,v)=>put(f,a+u,w/2+.05,v);m.quad(q(-.5,y-.3),q(.5,y-.3),q(.5,y+2.05),q(-.5,y+2.05),pick(woods,luck))}
}
