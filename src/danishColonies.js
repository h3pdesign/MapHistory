import {colonialMap} from './colonialMap.js'
import {islandMap,steps} from './islandMap.js'
import {screenPoint,shape} from './vectorMap.js'

// The colonies of Denmark-Norway and Brandenburg-Prussia. From afar the possessions, posts and sea lanes of
// src/colonialMap.js, close up every fort, town and plantation with its sign, and the ground of the islands and towns.
// scripts/danishcolonies.py builds the data. Colour, names and drawing of each group. A drawing lies within 5 units
// around the middle.
export const groups={
  F:['#a3283a','Danish forts','Dänische Forts','M-4.6 4.4V-4H-2.8V-2.2H-.9V-4H.9V-2.2H2.8V-4H4.6V4.4H1.2V1.6H-1.2V4.4Z'],
  B:['#2f5d8a','Brandenburg','Brandenburg','M-3.6-4.8V4.8H-2.2V.8L4.6-2-2.2-4.8Z'],
  T:['#8a5a1e','Towns and public buildings','Städte und öffentliche Gebäude','M-4.8-.6L0-4.8 4.8-.6H3.4V4.4H1V1.2H-1V4.4H-3.4V-.6Z'],
  P:['#5f7424','Plantations and mills','Plantagen und Mühlen','M-2 4.6L-1.2-1H1.2L2 4.6ZM-.6-1.6L-4.6-3.4-3.6-4.8 0-2.4 3.6-4.8 4.6-3.4.6-1.6Z'],
  E:['#2b2230','Slavery, revolts and freedom','Sklaverei, Aufstände und Freiheit','M-4.6-1.8A2.4 2.4 0 1 1-1.4.8L-.6 1.6.6.4 1.4 1.2A2.4 2.4 0 1 1 1.8 3L.8 2.4-.4 3.6-1.8 2.2-3 .8A2.4 2.4 0 0 1-4.6-1.8Z'],
  M:['#5b4a9c','Missions and churches','Missionen und Kirchen','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  C:['#b06a1c','Trading posts and harbours','Handelsposten und Häfen','M-4.4-3H4.4V4H-4.4ZM-3-1.6V-.4H3V-1.6Z'],
  G:['#0f7a78','Colonies in Greenland, nature','Kolonien in Grönland, Natur','M-5 4L-1.4-4 .6 0 2-2 5 4Z'],
  X:['#222','Wars and wrecks','Kriege und Wracks','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  L:['#8c8064','Names of the estates','Namen der Güter','M-3 0A3 3 0 1 1 3 0 3 3 0 1 1-3 0Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const world=[0,25,1.6],virgin=[-64.74,18.05,165]
const periods=[
  [1616,1658,'East India Company and Tranquebar','Ostindische Kompanie und Tranquebar',60,15,3],[1659,1681,'Forts in Guinea, St Thomas','Forts in Guinea, St. Thomas',-30,20,2.6],
  [1682,1720,'Brandenburg in Africa','Brandenburg in Afrika',-25,25,2.6],[1721,1754,'Greenland, St John, St Croix','Grönland, St. John, St. Croix',-45,42,2.4],
  [1755,1802,'Sugar, tea and the slave trade','Zucker, Tee und Sklavenhandel',...world],[1803,1850,'Freedom and the sale of forts','Freiheit und Verkauf der Forts',...world],
  [1851,1917,'The last years in the Caribbean','Die letzten Jahre in der Karibik',...virgin],[1918,2026,'Greenland and what remains','Grönland und was blieb',-42,68,3.4]
]
const places=[
  [['Whole world','Ganze Welt'],...world],[['Virgin Islands','Jungferninseln'],...virgin],[['Charlotte Amalie','Charlotte Amalie'],-64.931,18.341,17000],[['St John','St. John'],-64.745,18.338,3600],
  [['Christiansted','Christiansted'],-64.7045,17.7465,18000],[['Frederiksted','Frederiksted'],-64.882,17.714,18000],[['Tranquebar','Tranquebar'],79.8545,11.0258,24000],[['Serampore','Serampore'],88.3465,22.755,16000],
  [['Christiansborg','Christiansborg'],-.1834,5.5485,18000],[['Forts of the Gold Coast','Forts der Goldküste'],0,5.6,125],[['Groß Friedrichsburg','Groß Friedrichsburg'],-2.134,4.7915,22000],[['Arguin','Arguin'],-16.43,20.58,3000],
  [['Nicobars','Nikobaren'],93.5,8,380],[['Godthåb (Nuuk)','Godthåb (Nuuk)'],-51.74,64.174,9000],[['Towns of Greenland','Städte Grönlands'],-51,66.5,28]
]
// Houses without a known year show in full from here on.
const MODERN=1950
// Pixels per degree from which the true shore of a town, roads of each class and houses show.
const PATCH=4000,ROADS=[2200,9000,16000],HOUSES=13000
const roadWidths=[2.4,1.7,1],SEA='#2a6e74',LAND='#ead9b4',RIVER='#5d95a0'
const pictures={}
const box=([west,south,east,north],inset=0)=>[[west+inset,south+inset],[east-inset,south+inset],[east-inset,north-inset],[west+inset,north-inset]]
function prepare({coast,reliefs,patches,roads,buildings}){
  const lines=(list,at)=>list.map(item=>({item,line:shape(item[at],1e5)}))
  const houses=lines(buildings,1).map(({item:[since],line})=>({since,line}))
  return {reliefs,land:coast.map(ring=>shape(ring,1e5)),
    patches:patches.map(([bounds,sea,water])=>({bounds,whole:shape(box(bounds).flatMap(([x,y],i,all)=>i?[Math.round((x-all[i-1][0])*1e5),Math.round((y-all[i-1][1])*1e5)]:[Math.round(x*1e5),Math.round(y*1e5)]),1e5),
      sea:sea.map(r=>shape(r,1e5)),water:water.map(r=>shape(r,1e5))})),
    roads:lines(roads,1).map(({item:[grade],line})=>({grade,line})),
    today:houses.filter(h=>!h.since),dated:houses.filter(h=>h.since)}
}
// The view of the globe is flat at this scale, so three corners place the picture.
function hills(ctx,view,[name,west,south,east,north],draw){
  const [x,y]=screenPoint([west,north],view),[a,b]=screenPoint([east,north],view),[c,d]=screenPoint([west,south],view)
  if(Math.max(x,a,c)<0||Math.min(x,a,c)>view.w||Math.max(y,b,d)<0||Math.min(y,b,d)>view.h)return
  const picture=pictures[name]??=Object.assign(new Image(),{onload:draw,src:`./danishcolonies/${name}.webp`})
  if(!picture.naturalWidth)return
  const {naturalWidth:wide,naturalHeight:tall}=picture
  ctx.save()
  ctx.transform((a-x)/wide,(b-y)/wide,(c-x)/tall,(d-y)/tall,x,y)
  ctx.drawImage(picture,0,0)
  ctx.restore()
}
function ground(ctx,view,shapes,{seen,size,near,line,ring,draw}){
  const year=view.years?.[1]??MODERN,full=ctx.globalAlpha
  const fill=(items,colour)=>{
    ctx.beginPath()
    for(const item of items)if(seen(item))ring(item)
    ctx.fillStyle=colour;ctx.fill('evenodd')
  }
  const stroke=(items,colour,wide)=>{
    ctx.beginPath()
    for(const item of items)if(seen(item))line(item,true)
    ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.stroke()
  }
  // Towns on the mainland get the true shore around them. The edges of the patch are soft, because farther out the
  // coast of the globe goes on.
  if(size>PATCH)for(const patch of shapes.patches){
    if(!seen(patch.whole))continue
    const [west,south,east,north]=patch.bounds,rim=Math.min(east-west,north-south)/5
    ctx.save()
    for(let i=0;i<5;i++){
      ctx.beginPath()
      box(patch.bounds,rim*i/3).forEach((p,k)=>ctx[k?'lineTo':'moveTo'](...screenPoint(p,view)))
      ctx.clip()
      ctx.globalAlpha=full*Math.min(1,(size-PATCH)/PATCH)*.5
      ctx.fillStyle=LAND;ctx.fill()
      fill(patch.sea,SEA);fill(patch.water,RIVER)
    }
    ctx.restore()
  }
  ctx.save()
  ctx.beginPath();for(const item of shapes.land)if(seen(item))ring(item)
  ctx.clip()
  for(const relief of shapes.reliefs)hills(ctx,view,relief,draw)
  ctx.restore()
  if(near>HOUSES){
    // The house of a site has its year, the others are those of today.
    for(const [items,part] of [[shapes.today,year<MODERN?.28:.85],[shapes.dated.filter(h=>h.since<=year),1]]){
      ctx.beginPath()
      for(const item of items)if(seen(item.line))ring(item.line)
      ctx.globalAlpha=full*part
      ctx.fillStyle=part===1?'#7d4530':'#a08a72';ctx.fill()
      ctx.strokeStyle='#5d4634';ctx.lineWidth=.7;ctx.stroke()
    }
    ctx.globalAlpha=full
  }
  if(view.noRoads)return
  for(let grade=2;grade>=0;grade--){
    if(near<ROADS[grade])continue
    ctx.globalAlpha=full*(year<MODERN?.55:1)
    const items=shapes.roads.filter(r=>r.grade===grade).map(r=>r.line),wide=roadWidths[grade]*(near>20000?1.7:near>6000?1.2:.8)
    if(grade<2)stroke(items,'#7a5f3e',wide+1.4)
    if(grade===2)ctx.setLineDash([4,3])
    stroke(items,grade===2?'#7a5f3e':'#fdf3d8',wide)
    ctx.setLineDash([])
  }
  ctx.globalAlpha=full
}
const sites=islandMap({file:'danishcolonies/sites',groups,periods,places,note:count=>[
  `${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Shores, heights, roads and houses are those of today, pale in years before ${MODERN}.`,
  `${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Küsten, Höhen, Straßen und Häuser sind die heutigen, in Jahren vor ${MODERN} blass.`],prepare,ground})
export const danishColonies=draw=>{
  const far=colonialMap(draw,'danishcolonies',{until:steps[0]}),near=sites(draw)
  return {
    load:()=>Promise.all([far.load(),near.load()]),
    // The voyages of the far view lie over the ground of the near one. Among all maps that of all colonies shows the
    // possessions, and src/periodMap.js the voyages.
    base(ctx,view){near.base(ctx,view);if(!view.together)far.base(ctx,view)},
    places(ctx,view,taken=[]){near.places(ctx,view,taken);if(!view.together)far.places(ctx,view,taken)},
    controls(host,api){
      const parts=[near,far].map(map=>{const part=document.createElement('div');map.controls(part,api);return part})
      host.append(...parts)
    }
  }
}
