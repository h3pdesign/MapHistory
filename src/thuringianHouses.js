import {box,gable,hip,put,back,side,PLAIN,SHINGLES,WINDOWS} from './cityModel.js'
import {lucarne,chimney} from './parisHouses.js'
import {FRONT,NORDIC} from './flensburgHouses.js'
import {roofDetail,shopFront} from './streetLife.js'
import {saxonHouse} from './saxonHouses.js'
import {kasselHouse} from './kasselHouses.js'

// The ordinary houses of Weimar and Jena from the time of Goethe and Schiller to today, for src/cityView.js. Outline, number of storeys and
// use come from the land register, the year from old plans, see scripts/weimartown.py; the form follows what was usual for the year:
//   timber    houses of the 16th and 17th century and farms, some with their beams in sight, see src/kasselHouses.js
//   old       up to 1914: town houses, tenements and villas, see src/saxonHouses.js
//   modern    plastered houses of the 1920s to today, under a steep roof of tiles, or white with a flat one
//   slab      blocks of flats of large concrete panels, from about 1960 on
//   hall      shops, workshops and sports halls         shed  garages, sheds and garden houses
// house.kind: 0 by year and size, 1 public building, 2 hall or shop, 3 shed, garage or garden house, 4 slab, 5 farm or village house, 6 church,
// 7 a house in a row, whose longer or shorter side l runs along the street.
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const render=list('#e4dcc6 #dccfae #e8e2d2 #d6cbb4 #e0cfa4 #d9d6cc #cfc3a4 #e6d5b4'),fresh=list('#ecebe5 #e6e2d6 #e9dfc4 #dfe0dc #f0eee8 #dcc9a8'),panel=list('#d9d6cb #cfcabb #e0d8c2 #d6cdbd #c9cdc8 #e3d3b0')
const tiles=list('#8f4f3a #7f4836 #9b5a43 #88523f #74443a #a0634a'),new_=list('#8c4a38 #5a4a46 #54565a #9a5140 #6b4a42'),sheds=list('#7d6a55 #8d8273 #6b5a48 #9a948a #5f6652 #b4aa98'),felt=hex('#6f6d69'),flatRoof=hex('#8d8b85'),metal=hex('#a9adb0'),dark=hex('#3b4248'),white=hex('#e9e7df'),socle=hex('#8f897c')
const pick=(l,v)=>l[Math.floor(v*97)%l.length]

/** What a house is, also for the test. */
export function thuringianKind({first=1740,kind=0,h,tint=0}){
  if(kind===3)return 'shed'
  if(kind===2&&first>1914)return 'hall'
  if(kind===4)return 'slab'
  const luck=tint*17%1
  if(first<1915)return kind===5&&luck<.45||first<1720&&h<12.5&&luck<.09?'timber':'old'
  return 'modern'
}
/** Draws a house, with the arguments of house() in src/cityModel.js. */
export function thuringianHouse(m,house,ground,style,near=2,edges,mark){
  const sort=thuringianKind(house),{kind=0,tint,shape,first=1740,h,sure}=house
  // src/saxonHouses.js gives houses that stand alone a roof that slopes on all sides, and lets the longer side face the street.
  if(sort==='old')return saxonHouse(m,{...house,sure:kind===7||kind===1||sure===2?3:0},ground,style,near,edges,mark)
  if(sort==='timber')return kasselHouse(m,{...house,first:1500,sure:0},ground,style,near,edges,mark)
  if(edges)return
  const whole={x:house.x,z:house.z,ux:house.ux,uz:house.uz,l:house.l,w:house.w},f=kind!==7&&whole.w>whole.l?side(whole):whole,l=f===whole?house.l:house.w,w=f===whole?house.w:house.l
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)}),low=Math.min(...at)-.8,y=(Math.max(...at)+Math.min(...at))/2,top=y+h,luck=tint*13%1,flat=house.rise===0
  const lid=ink=>m.quad(put(f,-l/2,w/2,top),put(f,l/2,w/2,top),put(f,l/2,-w/2,top),put(f,-l/2,-w/2,top),ink)
  if(sort==='shed'){
    const ink=mark||pick(sheds,tint);box(m,f,-l/2,l/2,-w/2,w/2,low,top,ink,null)
    if(flat||luck>.6)lid(mark||felt);else gable(m,f,-l/2-.1,l/2+.1,-w/2-.15,w/2+.15,top,Math.min(1.3,w*.28),mark||pick(luck<.3?tiles:[felt],tint),ink)
    if(near>1&&w>2.6)m.quad(put(f,-Math.min(1.1,l*.3),w/2+.04,y),put(f,Math.min(1.1,l*.3),w/2+.04,y),put(f,Math.min(1.1,l*.3),w/2+.04,y+2),put(f,-Math.min(1.1,l*.3),w/2+.04,y+2),dark)
    return
  }
  const storeys=Math.max(1,Math.round(h/(sort==='hall'?4.6:2.9))),storey=h/storeys
  if(sort==='hall'){
    const ink=mark||pick(first<1950?render:panel,tint);box(m,f,-l/2,l/2,-w/2,w/2,low,top,ink,null,near?WINDOWS:PLAIN,5.5,storey,y)
    if(flat||w>20){lid(mark||flatRoof);if(near)for(const g of [f,side(f),back(f),side(back(f))]){const long=g.ux===f.ux&&g.uz===f.uz||g.ux===-f.ux&&g.uz===-f.uz,a=(long?l:w)/2,b=(long?w:l)/2;m.quad(put(g,-a-.1,b+.1,top-.5),put(g,a+.1,b+.1,top-.5),put(g,a+.1,b+.1,top+.3),put(g,-a-.1,b+.1,top+.3),mark||metal)}}
    else gable(m,f,-l/2-.3,l/2+.3,-w/2-.4,w/2+.4,top,Math.min(4,w*.2),mark||(luck<.5?felt:pick(tiles,luck)),ink)
    return
  }
  if(sort==='slab'){
    const ink=mark||pick(panel,tint),n=Math.max(1,Math.round(l/3)),d=l/n;box(m,f,-l/2,l/2,-w/2,w/2,low,top,ink,null,PLAIN);lid(mark||flatRoof)
    if(!near){for(const g of [f,back(f)])m.quad(put(g,-l/2,w/2+.03,y),put(g,l/2,w/2+.03,y),put(g,l/2,w/2+.03,top),put(g,-l/2,w/2+.03,top),ink,WINDOWS,n,storeys);return}
    for(const g of [f,back(f)]){
      m.quad(put(g,-l/2,w/2+.03,y),put(g,l/2,w/2+.03,y),put(g,l/2,w/2+.03,top),put(g,-l/2,w/2+.03,top),ink,WINDOWS,n,storeys)
      // Joints between the panels, balconies on one side, stairs on the other.
      for(let k=1;k<=storeys;k++){const q=y+k*storey;m.quad(put(g,-l/2,w/2+.05,q-.1),put(g,l/2,w/2+.05,q-.1),put(g,l/2,w/2+.05,q),put(g,-l/2,w/2+.05,q),mark||socle)}
      if(g===f&&near>1)for(let i=1;i<n;i+=3)for(let k=1;k<storeys;k++)box(m,g,-l/2+i*d+.15,-l/2+(i+1)*d-.15,w/2,w/2+1.2,y+k*storey-.15,y+k*storey+.95,mark||pick(fresh,tint))
      if(g!==f)for(let i=2;i<n;i+=4)box(m,g,-l/2+i*d+.2,-l/2+(i+1)*d-.2,w/2-.1,w/2+.25,y,top+.4,mark||socle)
    }
    return
  }
  const cube=flat||kind===1&&first>1960,ink=mark||pick(cube?[white,...fresh]:first>1950?fresh:render,tint),bays=v=>Math.max(1,Math.round(v/(first>1950?3:2.7)))
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),wall=(a,b,c,d,long,plain)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,top),p(a,b,top),ink,plain?PLAIN:first>1950||!near?WINDOWS:NORDIC,bays(long),storeys+(first>1950?0:10),(low-y)/storey+(first>1950?0:10),Math.floor(tint*50)*7+(plain||first>1950||!near?0:first>1865?FRONT.rich:FRONT.old))
  const row=kind===7&&l>4;wall(-1,1,1,1,l);wall(1,-1,-1,-1,l);wall(1,1,1,-1,w,row);wall(-1,-1,-1,1,w,row)
  if(cube){lid(mark||flatRoof);if(near)box(m,f,-l/2-.08,l/2+.08,-w/2-.08,w/2+.08,top-.25,top+.02,mark||white,null);return}
  const roof=mark||pick(first>1985?new_:tiles,luck*7%1),rise=Math.min(6.5,w*(first>1950?.42:.55)),sloping=!row&&luck<(first<1950?.45:.2)&&l<26
  if(sloping)hip(m,f,-l/2-.45,l/2+.45,-w/2-.45,w/2+.45,top,rise,roof,near?SHINGLES:undefined)
  else gable(m,f,-l/2-(row?0:.35),l/2+(row?0:.35),-w/2-.45,w/2+.45,top,rise,roof,ink,near?SHINGLES:undefined)
  if(!near)return
  box(m,f,-l/2-.05,l/2+.05,-w/2-.05,w/2+.05,low,y+.5,mark||socle,null)
  if(near>1&&rise>3.2&&shape>.25)for(const g of [f,back(f)]){const n=Math.max(1,Math.round(l/5.5));for(let i=0;i<n;i++)lucarne(m,g,((i+.5)/n-.5)*(sloping?l*.5:l),w/2-1,top+rise*.2,1.4,first>1950?1.7:1.25,1.3,ink,roof)}
  chimney(m,f,(luck-.5)*l*.6,w*.08,.9,top+rise*.5,top+rise+.7,1)
}
