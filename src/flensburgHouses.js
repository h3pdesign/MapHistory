import {box,gable,hip,put,back,side,ASHLAR,TILES} from './cityModel.js'
import {PLASTER,FRAMED,broken,lucarne,chimney} from './parisHouses.js'

// The dwelling houses of Flensburg between 1600 and 1939, for src/cityView.js. Place and outline are those of the houses of today, see
// outlines() in scripts/cityhouses.py; the form follows what was usual for the year and the size of a house:
//   gabled    before about 1770: brick, often under whitewash, a steep roof of pantiles behind a plain or stepped gable
//   merchant  until about 1865: plastered, two or three storeys, a high roof with a gable in the middle of its front
//   store     long and narrow in the yards of the merchants: brick or timber, few windows, hatches one above the other
//   tenement  from about 1865 on: three to five storeys, plaster with a cornice or red brick, a flat roof behind a steep front
//   villa     from about 1885 on: alone in its garden, a roof to all sides
//   low       a cottage of seamen and craftsmen
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const lime=list('#efe9dc #e9dfc8 #f1ece2 #e6d3ae #ead9bd #dfe3dc #efe6d6 #e4c9a4 #d9dfe0'),brick=list('#a8674f #b3765b #9c5d49 #ab6e58 #bb8469'),town=list('#e6d6b2 #dccba2 #efe4cc #d8c7ab #e3cfa6 #cfc7b4 #e9dcc4 #d9b98f #c9cfc4')
const tiles=list('#96553e #83503f #9f6048 #8b5a47 #74493b #a3654c #6f5448 #7c6355'),slate=list('#5f6467 #6d6f6f #54595c #777672'),trim=hex('#e4dcc9'),dark=hex('#4a3a2e'),woods=list('#2f4a3c #5a3f30 #3d4b5a #6b3a30 #3b3b38')
const pick=(l,v)=>l[Math.floor(v*97)%l.length],nowhere={quad(){},tri(){},round(){}}

/** What a house is, from its first year and its size. Also for the test. */
export const flensburgKind=({first=1600,h,l,w})=>{
  const long=Math.max(l,w),thin=Math.min(l,w)
  return h<5.2||l*w<34?'low':first<1865&&long>2.1*thin&&thin<10?'store':first<1770?'gabled':first<1865?'merchant':first>=1885&&h<10.6&&l*w<330&&long<22?'villa':h>8.6?'tenement':'merchant'
}

/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function flensburgHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,h,tint,shape}=house,whole={x,z,ux,uz,l:house.l,w:house.w},f=whole.w>whole.l?side(whole):whole,{l,w}=f,kind=flensburgKind(house)
  const low_=kind==='low',late=kind==='tenement',store=kind==='store',old=kind==='gabled',villa=kind==='villa',luck=tint*13%1
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h
  const red=late?shape>.66:store?luck<.62:villa?luck<.5:luck<.34,wall=mark||pick(red?brick:late||villa?town:lime,tint),flat=late&&w>6
  const roof=mark||pick(late||luck>.84||villa&&luck>.55?slate:tiles,luck*7%1),storey=h/Math.max(1,Math.round(h/(late?3.45:low_?2.6:store?2.9:3))),bay=late?2.7:store?3.6:2.7,over=near&&!old?.3:0
  const rise=late?Math.min(4.6,Math.max(2,w*.34)):Math.min(old||store?8.4:7,Math.max(1.6,w*(old?.62:.5))),steep=flat?Math.min(2.4,rise*.62):0
  if(edges){
    m=edges;box(m,f,-l/2-.05,l/2+.05,-w/2-.05,w/2+.05,low,y+.5,mark||(red?dark:trim),null);if(low_||store)return
    box(m,f,-l/2-.05,l/2+.05,-w/2-.3,w/2+.3,top-.32,top+.02,trim);if(old)return
    box(m,f,-l/2-.08,l/2+.08,-w/2-.08,w/2+.08,y+storey-.1,y+storey+.12,trim,null)
    if(!late)return
    box(m,f,-l/2-.06,l/2+.06,-w/2-.06,w/2+.06,y+2*storey-.07,y+2*storey+.07,trim,null)
    const n=Math.max(1,Math.round(l/bay)),d=l/n
    for(const g of [f,back(f)]){for(const s of [-1,1])box(m,g,s*(l/2-.35)-.35,s*(l/2-.35)+.35,w/2,w/2+.09,low,top-.32,trim,null,ASHLAR,1,.5)
      for(let i=0;i<n;i++)for(let k=1;k<Math.min(4,h/storey-.5);k++){const a=-l/2+d*(i+.5),q=y+storey*(k+.96);m.quad(put(g,a-.75,w/2+.2,q-.14),put(g,a+.75,w/2+.2,q-.14),put(g,a+.75,w/2+.2,q),put(g,a-.75,w/2+.2,q),trim)}}
    return
  }
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),shops=late&&luck<.45||kind==='merchant'&&luck>.6,up=(q,front)=>(q-y)/storey+(shops&&front?0:10)
  const face=(a,b,c,d,long,front)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),wall,late?FRAMED:PLASTER,Math.max(1,Math.round(long/bay)),up(top,front),up(low,front),Math.floor(tint*50)*7)
  face(-1,1,1,1,l,true);face(1,-1,-1,-1,l,true);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  if(villa&&near)hip(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,top,rise,roof)
  else if(flat&&near)broken(m,f,l,w,top,steep,rise-steep,roof,wall,over)
  else gable(m,f,-l/2-(old?0:.1),l/2+(old?0:.1),-w/2-over,w/2+over,top,rise,roof,wall,TILES)
  if(!near)return
  // Steps on the gables of the oldest houses, the mark of the towns on the Baltic.
  if(old&&near>1){
    const n=w>7?4:3,stepped=luck<.4
    for(const e of [-1,1]){const a0=e<0?-l/2:l/2-.35,a1=a0+.35
      for(let i=0;i<n;i++){const s=w/2*(1-i/n)*(stepped?1:.98),q=top+rise*i/n;if(stepped)box(m,f,a0,a1,-s,s,q-(i?.2:0),q+rise/n+.45,wall)}
      const g=e<0?side(f):side(back(f)),c=put(f,e*l/2,0,0),k={...g,x:c[0],z:c[2]}
      for(const [a,q] of w>6?[[-w*.17,.12],[w*.17,.12],[0,.5]]:[[0,.18]])for(const s of [1,-1]){const v=put(k,a,.06*s,top+rise*q)
        const t=(u,r)=>[v[0]+k.ux*u,v[1]+r,v[2]+k.uz*u],r=[t(-.4,0),t(.4,0),t(.4,1.15),t(-.4,1.15)];m.quad(...(s>0?r:r.reverse()),dark)}}
  }
  // Hatches with a beam for the rope, one above the other, in the storehouses.
  if(store&&near>1){const a=(luck-.5)*l*.5,n=Math.max(1,Math.round(h/storey));for(const g of [f,back(f)]){const b=w/2+.06;for(let k=0;k<n;k++){const q=y+storey*k+.2;m.quad(put(g,a-.75,b,q),put(g,a+.75,b,q),put(g,a+.75,b,q+2),put(g,a-.75,b,q+2),pick(woods,luck))}box(m,g,a-1,a+1,w/2-2.2,b+.1,top-.3,top+1.9,wall,roof);box(m,g,a-.1,a+.1,w/2,w/2+1.2,top+1.6,top+1.8,dark)}}
  // A gable in the middle of the front.
  if(kind==='merchant'&&near>1&&l>8&&shape>.35){const s=Math.min(2.6,l*.17);for(const g of [f,back(f)]){box(m,g,-s,s,w/2-2.6,w/2+.12,top-.3,top+1.9,wall,null,PLASTER,2,1.9,top-.3);gable(m,side(g),.4,w/2+.3,-s-.25,s+.25,top+1.9,Math.min(rise-2.1,s*.8),roof,wall,TILES)}}
  if(near>1&&steep){const n=Math.max(1,Math.round(l/bay/1.4));for(const g of [f,back(f)])for(let i=0;i<n;i++)lucarne(m,g,((i+.5)/n-.5)*l,w/2-.25,top+.15,1.1,1.05,1.5,wall,roof)}
  if(!store)chimney(m,f,(tint<.5?-1:1)*(villa?l*.2:l/2-1),(luck-.5)*w*.3,low_?.8:1.3,top+rise*.3,top+rise+.6,Math.min(near,low_?1:2))
  if(near>1&&!shops&&!store){const a=(luck-.5)*l*.5,q=(u,v)=>put(f,a+u,w/2+.05,v);m.quad(q(-.55,y-.3),q(.55,y-.3),q(.55,y+2.1),q(-.55,y+2.1),pick(woods,luck))}
}
