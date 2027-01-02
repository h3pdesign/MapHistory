import {box,gable,hip,put,back,ASHLAR,LATTICE,SHINGLES,TILES,WINDOWS} from './cityModel.js'
import {lucarne,chimney} from './parisHouses.js'
import {FRONT,NORDIC} from './flensburgHouses.js'
import {roofDetail,shopFront} from './streetLife.js'

// The houses of Prague between 1760 and today, for src/cityView.js. Outline, height, the rise of the roof, the run of its ridge (along
// ux, uz) and its colour (kind) are those of the Czech survey, see registered() in scripts/cityhouses.py; the front follows the year:
//   old       before 1860: plaster in light colours, a roof of tiles with small dormers
//   tenement  1860 to 1919: five or six storeys with a base of cut stone, framed windows and a strong moulding, some with an oriel
//   plain     1920 to 1945: smooth walls with wide windows, often a flat roof
//   late      since 1946: bands of windows
//   low       sheds, workshops and cottages
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const walls={
  old:list('#eadfc3 #e6cf9f #efe8d8 #dcb98e #e9d6b4 #d9c7a4 #e3bfa4 #cfd3b4 #ece2cc #e8c98a #d8a88c #f0e9db'),
  tenement:list('#dccba6 #d3b88c #c9b79a #e2d3b4 #c8a47e #b9b49c #d9bfa0 #cdbfa6 #bfa98a #e0c896 #c49580 #a9b0a0'),
  plain:list('#d8cfbd #c9bfa9 #e2dccd #bdb4a2 #cdbb9b #b8a78c #d9d3c6'),late:list('#c9c8c2 #b3b6b5 #d6d3ca #a3a8aa #c2b8a6 #8f979b'),low:list('#d8cbb0 #c4b69a #b9a88c #dcd2bf #a99a83')
}
// By the colour of the roof in the aerial picture: unknown, red and brown tiles, light sheet, copper, slate, grey sheet.
const roofs=['#a4583f','#a9573c #b4634a #9d4f37 #b06a4c','#80503f #8a5a48 #744739 #6d4a3e','#b9b5aa #a9a79f #c4c0b4','#86a893 #7a9f8a #93b09c','#4a4c4e #54514d #413f3f','#7d7b77 #8a8680 #6d6c6a'].map(list)
const trim=hex('#e9e1cf'),stone=hex('#b8aa90'),iron=hex('#3a3b3c'),woods=list('#4a3527 #3f4a3a #5a3a2c #33373a')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** What a house is, from its first year and its size. Also for the test. */
export const pragueKind=({first=1700,h,l,w})=>h<5.2||l*w<30?'low':first<1860?'old':first<1920?'tenement':first<1946?'plain':'late'

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function pragueHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,l,w,h,tint,shape}=house,f={x,z,ux,uz},kind=pragueKind(house),old=kind==='old',late=kind==='tenement',small=kind==='low'
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h,luck=tint*13%1
  const wall=mark||pick(walls[kind],tint),roof=mark||pick(roofs[house.kind]||roofs[1],luck*7%1),tiled=house.kind<3
  const floors=Math.max(1,Math.round(h/(late?3.75:old?3.35:small?2.8:3.15))),storey=h/floors,bay=late?2.7:old?2.9:kind==='late'?2.4:3,rise=house.rise??Math.min(5,w*.4),flat=rise<1.1
  const pattern=kind==='late'?(luck<.45?LATTICE:WINDOWS):kind==='plain'?(luck<.5?LATTICE:NORDIC):NORDIC,front=late?FRONT.rich:FRONT.old
  if(edges){
    m=edges
    const sloping=shape<.3&&l>w*.9||l>w*1.5&&shape<.12
    if(!flat)roofDetail(m,f,l,w,y,{top,rise,ink:roof,wall,over:late?.5:.35,luck,ridge:!sloping,hatch:kind!=='late'});if(late&&h>11)shopFront(m,f,l,w,y,storey,bay,luck)
    if(small)return
    // A moulding under the roof; a base of cut stone and an oriel or balconies in the tenements.
    const deep=late?.62:old?.36:.14
    box(m,f,-l/2-(late?.06:.04),l/2+.04,-w/2-deep,w/2+deep,top-(late?.75:.4),top+.03,late?wall.map(v=>Math.min(1,v*1.12)):old?trim:wall)
    if(late&&h>13){
      box(m,f,-l/2-.05,l/2+.05,-w/2-.12,w/2+.12,y+storey-.12,y+storey+.2,trim,null);box(m,f,-l/2-.05,l/2+.05,-w/2-.1,w/2+.1,top-storey-.1,top-storey+.14,trim,null)
      const n=Math.max(1,Math.round(l/bay)),d=l/n
      for(const g of [f,back(f)]){
        if(l>11&&luck<.3){const a=(Math.floor(n/2)+.5)*d-l/2;box(m,g,a-1.5,a+1.5,w/2-.1,w/2+.95,y+storey*1.05,top-storey*.9,wall,roof,NORDIC,1.5,storey,y);continue}
        if(luck<.75)for(let k=1;k<floors-1;k+=1+(luck>.5))for(const i of n>4?[1,n-2]:[Math.floor(n/2)]){const a=-l/2+d*(i+.5),q=y+storey*k+.1;box(m,g,a-.85,a+.85,w/2,w/2+.7,q-.14,q,trim);m.quad(put(g,a-.85,w/2+.7,q),put(g,a+.85,w/2+.7,q),put(g,a+.85,w/2+.7,q+.95),put(g,a-.85,w/2+.7,q+.95),iron,LATTICE,2,1)}
      }
    }
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),shops=late&&h>11,up=q=>(q-y)/storey+(shops?0:10)
  const face=(a,b,c,d,long)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,pattern,Math.max(1,Math.round(long/bay)),pattern===NORDIC?up(top):floors,pattern===NORDIC?up(low):(low-y)/storey,Math.floor(tint*50)*7+(pattern===NORDIC?front:0))
  face(-1,1,1,1,l);face(1,-1,-1,-1,l);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  if(flat){box(m,f,-l/2,l/2,-w/2,w/2,top-.05,top+(small?.1:.55),wall,roof);if(near>1&&!small&&l*w>90)box(m,f,l*.1,l*.1+3,-1.6,1.6,top,top+2.8,wall,roof);return}
  const over=near&&!late?.35:.1,cover=tiled?TILES:SHINGLES,alone=shape<.3&&l>w*.9||l>w*1.5&&shape<.12
  alone?hip(m,f,-l/2-over,l/2+over,-w/2-over,w/2+over,top,rise,roof,cover):gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,rise,roof,wall,cover)
  if(!near||small)return
  if(near>1&&rise>2.6&&w>7){const n=Math.max(1,Math.round(l/(old?4.6:6)));for(const g of [f,back(f)])for(let i=0;i<n;i++)if(alone&&(i<1||i>n-2)&&n>1)continue;else lucarne(m,g,((i+.5)/n-.5)*l,w/2-1.5,top+rise*2.4/w,1.15,1.05,1.6,wall,roof)}
  chimney(m,f,(tint<.5?-1:1)*(l/2-.5),(luck-.5)*w*.4,1.3,top+rise*.2,top+rise+.8,near)
  if(near>1&&!shops){const a=(luck-.5)*l*.5,q=(u,v)=>put(f,a+u,w/2+.05,v);m.quad(q(-.7,y-.3),q(.7,y-.3),q(.7,y+2.5),q(-.7,y+2.5),pick(woods,luck),ASHLAR)}
}
