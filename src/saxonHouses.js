import {box,gable,put,back,side,ASHLAR,SHINGLES} from './cityModel.js'
import {broken,lucarne,chimney} from './parisHouses.js'
import {FRONT,NORDIC} from './flensburgHouses.js'
import {roofDetail,shopFront} from './streetLife.js'

// The dwelling houses of Dresden between 1750 and 1944, also for Berlin and, in other colours, for Vienna, for src/cityView.js.
// Place, outline and often height are known, see scripts/oldmap.py; the form follows what was usual for the year and the size of a house:
//   old       plastered, with a high roof of tiles and rows of dormers, or a broken roof
//   tenement  from about 1870 on: four storeys of sandstone or plaster above arches, a steep front of slate below a flat roof
//   villa     from about 1850 on: alone in its garden, its roof sloping to all sides, with a gabled bay
//   low       a small house of the villages and suburbs
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const saxony={old:list('#dcc48e #cda66c #e6d9b8 #bfb08c #d9b48c #bcbd9c #e0cba6 #b8a283 #dcae86 #cfc7ae'),sand:list('#c9b48a #bfa87d #d2c09c #b39c76 #c4ae8c'),render:list('#dccba2 #d0b583 #c4b799 #dfc59a #b5a586'),brick:list('#a96a4e #b27a58 #9d6147'),
  tiles:list('#8f4f3a #7f4836 #9b5a43 #88523f #74443a #a0634a'),slate:list('#666867 #70716e #5c5e5f #787873'),steep:(late,shape,small)=>late||shape>.62&&!small}
// Vienna: cream, yellow and grey plaster below roofs of tiles, which hardly ever bend. Its tenements hide them behind their eaves.
const danube={old:list('#e3d2a0 #dcc07e #e9dfc4 #d2c6a6 #e2c594 #cfc9b0 #ead7ac #d9c9a0 #e0b98a #d6cdb6'),sand:list('#d9cba8 #cdbd97 #dfd3b5 #c6b795 #d4c6a4'),render:list('#e2d4ac #d8c391 #d3c8a9 #e6cfa0 #c9bd9f #dcd3bd'),brick:list('#b9785a #c08a63 #ad7050'),
  tiles:list('#8c5f4c #7f5747 #966853 #83604f #755346 #98705a #8a6654'),slate:list('#7d5c4e #705249 #6f6a66 #8e6653'),steep:(late,shape)=>shape>(late?.9:.93)}
const trim=hex('#cfbd98'),dark=hex('#4a3a2e'),woods=list('#5a4030 #46503f #4b5560 #6b3f30')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** What a house is, from its first year and its size. Also for the test. */
export const saxonKind=({first=1740,h,l,w,sure=1})=>{const alone=sure<2,small=l*w;return h<8.2?'low':first>=1850&&alone&&h<14&&small<420&&Math.max(l,w)<24?'villa':first>=1865&&h>10.5?'tenement':'old'}

// A broken roof that slopes on all sides, for houses that stand alone.
function hipped(m,f,l,w,y,low,high,ink,over){
  const i=low*.36,p=(a,b,q)=>put(f,a,b,q),a=l/2+over,b=w/2+over,c=w/2-i,d=l/2-i,e=Math.max(.15,d-c*.85),ring=[[-1,1],[1,1],[1,-1],[-1,-1]]
  ring.forEach(([u,v],k)=>{
    const [r,s]=ring[(k+1)%4],long=k%2?w:l,lift=y+low
    m.quad(p(u*a,v*b,y),p(r*a,s*b,y),p(r*d,s*c,lift),p(u*d,v*c,lift),ink,SHINGLES,long,Math.hypot(low,i))
    if(k%2)m.tri(p(u*d,v*c,lift),p(r*d,s*c,lift),p(r*e,0,lift+high),ink,SHINGLES+.1,[0,0],[long,0],[long/2,c]);else m.quad(p(u*d,v*c,lift),p(r*d,s*c,lift),p(r*e,0,lift+high),p(u*e,0,lift+high),ink,SHINGLES,long,c)
  })
}

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function saxonHouse(m,house,ground,style,near=2,edges,mark,{old,sand,render,brick,tiles,slate,steep:bent}=saxony){
  if(edges)m=nowhere
  const {x,z,ux,uz,h,tint,shape,sure=1,rise:known}=house,whole={x,z,ux,uz,l:house.l,w:house.w},kind=saxonKind(house),alone=sure<2,f=alone&&whole.w>whole.l?side(whole):whole,{l,w}=f
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h,luck=tint*13%1
  const late=kind==='tenement',villa=kind==='villa',small=kind==='low',stone=late&&shape<.62||kind==='old'&&shape>.9,front=stone?FRONT.stone:late||villa?FRONT.rich:FRONT.old
  const wall=mark||pick(stone?sand:late&&shape>.84?brick:late||villa?render:old,tint),flat_=bent(late,shape,small)
  // Some cities kept to tiles (`tiled`), also on their tall houses. `slated`: the share of old houses without slate.
  const roof=mark||pick(house.tiled?tiles:late?slate:villa&&luck>.5||kind==='old'&&luck>(house.slated??.82)?slate:tiles,luck*7%1),storey=h/Math.max(1,Math.round(h/(late?3.5:small?2.8:3.2))),bay=late?2.7:2.6
  // How high the roof rises: measured where the house still stands, else as usual.
  const rise=Math.max(late?2.6:2,Math.min(known??(small?w*.42:late?Math.min(5,w*.36):Math.min(8,w*.5)),w*.75)),steep=flat_?Math.min(rise*.66,3.4):0,over=.35,shops=!small&&!villa&&(late?luck<.55:luck<.8)
  const bow=(late||villa)&&l>(villa?9:13)&&h>7,middle=bow?Math.min(5.6,l*.3):0
  if(edges){
    m=edges;roofDetail(m,f,l,w,y,{top,rise,ink:roof,wall,over,luck,ridge:!villa&&!(alone&&flat_)&&!flat_});if(shops)shopFront(m,f,l,w,y,storey,bay,luck)
    box(m,f,-l/2-.06,l/2+.06,-w/2-.38,w/2+.38,top-.42,top+.02,trim);if(late)box(m,f,-l/2-.03,l/2+.03,-w/2-.2,w/2+.2,top-.75,top-.42,trim,null)
    box(m,f,-l/2-.08,l/2+.08,-w/2-.08,w/2+.08,low,y+.55,trim,null);if(small)return
    box(m,f,-l/2-.09,l/2+.09,-w/2-.09,w/2+.09,y+storey-.1,y+storey+.14,trim,null);if(late)box(m,f,-l/2-.06,l/2+.06,-w/2-.06,w/2+.06,y+2*storey-.07,y+2*storey+.07,trim,null)
    if(late||shape>.5)for(const g of [f,back(f)])for(const s of [-1,1])box(m,g,s*(l/2-.35)-.35,s*(l/2-.35)+.35,w/2,w/2+.09,y+storey,top-.42,trim,null,ASHLAR,1,.5)
    if(!late)return
    // Sills on all windows and small gables above those of the first floor, where a bay does not stand before them.
    const n=Math.max(1,Math.round(l/bay)),d=l/n
    for(const g of [f,back(f)])for(let i=0;i<n;i++){
      const a=-l/2+d*(i+.5);if(Math.abs(a)<middle/2+d*.3)continue
      const q=y+storey*1.93,p=(u,o,v)=>put(g,a+u,w/2+o,v);m.quad(p(-.85,.24,q),p(.85,.24,q),p(.85,.24,q+.14),p(-.85,.24,q+.14),trim);m.quad(p(-.85,.24,q+.14),p(.85,.24,q+.14),p(.85,0,q+.2),p(-.85,0,q+.2),trim)
      if((i+Math.floor(tint*9))%2)m.tri(p(-.85,.2,q+.16),p(.85,.2,q+.16),p(0,.2,q+.55),trim)
      for(let k=1;k<h/storey-.5;k++){const v=y+storey*(k+.13);m.quad(p(-.75,.16,v-.12),p(.75,.16,v-.12),p(.75,.16,v),p(-.75,.16,v),trim)}
    }
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),up=(q,front)=>(q-y)/storey+(shops&&front?0:10),face=(a,b,c,d,long,ends)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,NORDIC,Math.max(1,Math.round(long/bay)),up(top,!ends),up(low,!ends),Math.floor(tint*50)*7+front)
  face(-1,1,1,1,l);face(1,-1,-1,-1,l);face(1,1,1,-1,w,true);face(-1,-1,-1,1,w,true)
  // From afar one slope stands for the two of a broken roof, and the bays are left out.
  if(!near&&(villa||alone&&flat_)){
    const e=Math.max(.15,l/2-w*.4),q=(a,b,v)=>put(f,a,b,v),t=top+rise,s=Math.hypot(w/2,rise)
    for(const r of [1,-1]){m.quad(q(-r*l/2,r*w/2,top),q(r*l/2,r*w/2,top),q(r*e,0,t),q(-r*e,0,t),roof,SHINGLES,l,s);m.tri(q(r*l/2,r*w/2,top),q(r*l/2,-r*w/2,top),q(r*e,0,t),roof,SHINGLES+.1,[0,0],[w,0],[w/2,s])}
    return
  }
  if(!near){gable(m,f,-l/2,l/2,-w/2,w/2,top,rise,roof,wall,SHINGLES);return}
  if(villa||alone&&flat_)hipped(m,f,l,w,top,steep||rise*.55,rise-(steep||rise*.55),roof,over)
  else if(flat_)broken(m,f,l,w,top,steep,rise-steep,roof,wall,over)
  else gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,rise,roof,wall,SHINGLES)
  // A bay in the middle of the front that ends in a gable above the eaves.
  if(bow)for(const g of shape<.4?[f]:[f,back(f)]){
    const a=middle/2,b=w/2+.55,q=(u,v,e)=>put(g,u,v,e),t=top+(late?1.9:1.1),r=Math.max(.6,Math.min(middle*.52,rise*.9-t+top)),n=Math.max(1,Math.round(middle/bay))
    m.quad(q(-a,b,low),q(a,b,low),q(a,b,t),q(-a,b,t),wall,NORDIC,n,up(t,true),up(low,true),Math.floor(tint*31)*7+front);m.quad(q(a,b,low),q(a,w/2-3,low),q(a,w/2-3,t),q(a,b,t),wall);m.quad(q(-a,w/2-3,low),q(-a,b,low),q(-a,b,t),q(-a,w/2-3,t),wall)
    gable(m,side({...g,l:middle,w}),.1,b+.25,-a-.2,a+.2,t,r,roof,wall,SHINGLES)
  }
  if(!shops)for(const g of [f,back(f)]){const a=(luck<.5?-1:1)*(bow?middle*.5+1.6:.0)+(bow?0:Math.round((luck-.5)*2)*bay),q=(u,v)=>put(g,a+u,w/2+.05,v);m.quad(q(-.6,y-.4),q(.6,y-.4),q(.6,y+2.3),q(-.6,y+2.3),pick(woods,luck))}
  // Dormers on both slopes, in the old houses often a second row of small ones.
  if(near>1&&!small){
    const n=Math.max(1,Math.round(l/(late?3.4:3))),in_=flat_?.15:.55
    for(const g of [f,back(f)])for(let i=0;i<n;i++){
      const a=((i+.5)/n-.5)*(l-(alone?steep*.7:0));if(Math.abs(a)<middle/2+.9&&bow||n>1&&!late&&(i+Math.floor(tint*7))%3===2)continue
      lucarne(m,g,a,w/2-in_,top+(flat_?.12:rise*.1),flat_?1:1.5,1.15,flat_?1.7:1.25,wall,roof)
      if(!flat_&&rise>5.5&&w>10&&i%2){const c=w/2*(1-.5),v=top+rise*.5;m.quad(put(g,a-.45,c+.12,v+.02),put(g,a+.45,c+.12,v+.02),put(g,a+.4,c+.1,v+.6),put(g,a-.4,c+.1,v+.6),dark);m.quad(put(g,a-.5,c+.15,v+.6),put(g,a+.5,c+.15,v+.6),put(g,a+.5,c-1.3,v+1.05),put(g,a-.5,c-1.3,v+1.05),roof)}
    }
  }
  for(const s of small||luck<.35?[tint<.5?-1:1]:[-1,1])chimney(m,f,s*(alone?l*.22:l/2-.4),(tint*7%1-.5)*w*.25,Math.min(1.9,w*.16),top+rise*.35,top+rise+(small?.7:1.1),Math.min(near,small?1:2))
}
export const viennaHouse=(m,house,ground,style,near,edges,mark)=>saxonHouse(m,house,ground,style,near,edges,mark,danube)
