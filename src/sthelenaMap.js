import {campaignMap} from './campaignMap.js'
import {islandMap} from './islandMap.js'
import {screenPoint,shape} from './vectorMap.js'

// St Helena with its relief, valleys, roads and houses, and every site with the sign of its group. scripts/sthelena.py
// builds the data. Colour, names and drawing of each group. A drawing lies within 5 units around the middle.
export const groups={
  N:['#1d4f9e','Napoleon in exile','Napoleon im Exil','M-5 2.4C-4-2.6-1.6-4.6 0-4.6S4-2.6 5 2.4C2.6 3.8-2.6 3.8-5 2.4ZM-.9-2.6V.6H.9V-2.6Z'],
  F:['#a3283a','Forts, batteries, landings','Forts, Batterien, Landungen','M-4.6 4.4V-4H-2.8V-2.2H-.9V-4H.9V-2.2H2.8V-4H4.6V4.4H1.2V1.6H-1.2V4.4Z'],
  H:['#8a5a1e','Jamestown and houses','Jamestown und Häuser','M-4.8-.6L0-4.8 4.8-.6H3.4V4.4H1V1.2H-1V4.4H-3.4V-.6Z'],
  E:['#5b4a9c','Churches','Kirchen','M-1-4.8H1V-2.4H3.4V-.4H1V4.8H-1V-.4H-3.4V-2.4H-1Z'],
  L:['#0f7a78','Africans freed from slave ships','Von Sklavenschiffen befreite Afrikaner','M-4.6-1.8A2.4 2.4 0 1 1-1.4.8L-.6 1.6.6.4 1.4 1.2A2.4 2.4 0 1 1 1.8 3L.8 2.4-.4 3.6-1.8 2.2-3 .8A2.4 2.4 0 0 1-4.6-1.8Z'],
  P:['#4f5b66','Prisoners and exiles','Gefangene und Verbannte','M-4.4-4.4H4.4V4.4H-4.4ZM-2.9-3V3H-1.7V-3ZM-.6-3V3H.6V-3ZM1.7-3V3H2.9V-3Z'],
  S:['#7a3d8f','Signals and science','Signale und Forschung','M0-4.9L1.3-1.5 4.8-1.5 2 .7 3 4.3 0 2.2-3 4.3-2 .7-4.8-1.5-1.3-1.5Z'],
  W:['#66762a','Work and traffic','Arbeit und Verkehr','M-4.8 4.4V2.2H-2.4V0H0V-2.2H2.4V-4.4H4.8V4.4Z'],
  X:['#222','Wrecks, wars, disasters','Wracks, Kriege, Unglücke','M-4.6-3.4L-3.4-4.6 0-1.2 3.4-4.6 4.6-3.4 1.2 0 4.6 3.4 3.4 4.6 0 1.2-3.4 4.6-4.6 3.4-1.2 0Z'],
  G:['#2e7a49','Peaks, rocks and nature','Berge, Felsen und Natur','M-5 4L-1.4-4 .6 0 2-2 5 4Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const island=[-5.712,-15.965,900]
const periods=[
  [1502,1658,'Discovery and first ships','Entdeckung und erste Schiffe',...island],[1659,1814,'East India Company','East India Company',...island],
  [1815,1821,'Napoleon in exile','Napoleon im Exil',-5.703,-15.948,2200],[1822,1869,'Freed Africans, Darwin, the last journey','Befreite Afrikaner, Darwin, Heimkehr',...island],
  [1870,1913,'Zulu and Boer prisoners','Gefangene Zulu und Buren',...island],[1914,2001,'World wars and flax','Weltkriege und Flachs',...island],
  [2002,2026,'Airport and today','Flughafen und heute',...island]
]
const places=[
  [['Whole island','Ganze Insel'],...island],[['Jamestown','Jamestown'],-5.7155,-15.9275,9000],[['Longwood','Longwood'],-5.6838,-15.9485,9000],
  [['Napoleon’s Tomb','Grab Napoleons'],-5.6985,-15.96,12000],[['The Briars','The Briars'],-5.7085,-15.9445,11000],[['Rupert’s Valley and Banks’','Rupert’s Valley und Banks’'],-5.7085,-15.9155,6000],
  [['Plantation House and High Knoll','Plantation House und High Knoll'],-5.719,-15.9505,6000],[['Sandy Bay','Sandy Bay'],-5.718,-15.995,3600],
  [['High Peak and the west','High Peak und der Westen'],-5.755,-15.975,2400],[['Prosperous Bay and airport','Prosperous Bay und Flughafen'],-5.652,-15.952,4500]
]
// Houses without a known year show in full from here on.
const MODERN=1950
// Pixels per degree from which contours, valleys, roads of each class and houses show.
const CONTOURS=[4500,15000],STREAMS=2500,ROADS=[1500,4500,11000],HOUSES=15000
const roadWidths=[2.6,1.9,1.1]
let relief
function prepare({coast,relief:bounds,contours,streams,roads,buildings}){
  const lines=(list,at)=>list.map(item=>({item,line:shape(item[at],1e5)}))
  const houses=lines(buildings,1).map(({item:[since],line})=>({since,line}))
  return {bounds,land:coast.map(ring=>shape(ring,1e5)),
    contours:[100,50].map(step=>lines(contours.filter(([height])=>step===100?height%100===0:height%100),1).map(l=>l.line)),
    streams:streams.map(s=>shape(s,1e5)),
    roads:lines(roads,2).map(({item:[grade,since],line})=>({grade,since,line})),
    today:houses.filter(h=>!h.since),dated:houses.filter(h=>h.since)}
}
// The view of the globe is flat at this scale, so three corners place the picture.
function hills(ctx,view,[west,south,east,north],draw){
  if(!relief){
    relief=new Image()
    relief.onload=draw
    relief.src='./sthelena/relief.webp'
  }
  if(!relief.naturalWidth)return
  const {naturalWidth:wide,naturalHeight:tall}=relief,[x,y]=screenPoint([west,north],view),[a,b]=screenPoint([east,north],view),[c,d]=screenPoint([west,south],view)
  ctx.transform((a-x)/wide,(b-y)/wide,(c-x)/tall,(d-y)/tall,x,y)
  ctx.drawImage(relief,0,0)
}
function ground(ctx,view,shapes,{seen,near,line,ring,draw}){
  const year=view.years?.[1]??MODERN,full=ctx.globalAlpha
  const stroke=(items,colour,wide)=>{
    ctx.beginPath()
    for(const item of items)if(seen(item))line(item,true)
    ctx.strokeStyle=colour;ctx.lineWidth=wide;ctx.stroke()
  }
  ctx.save()
  ctx.beginPath();for(const item of shapes.land)if(seen(item))ring(item)
  ctx.clip()
  ctx.save();hills(ctx,view,shapes.bounds,draw);ctx.restore()
  shapes.contours.forEach((items,i)=>{if(near>CONTOURS[i])stroke(items,'rgba(110,82,44,.3)',i?.6:.9)})
  if(near>STREAMS)stroke(shapes.streams,'rgba(44,112,140,.65)',near>15000?1.6:1)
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
  if(view.noRoads||year<1659)return
  for(let grade=2;grade>=0;grade--){
    if(near<ROADS[grade])continue
    const items=shapes.roads.filter(r=>r.grade===grade&&r.since<=year).map(r=>r.line),wide=roadWidths[grade]*(near>20000?1.7:near>6000?1.2:.8)
    if(grade<2)stroke(items,'#7a5f3e',wide+1.4)
    if(grade===2)ctx.setLineDash([4,3])
    stroke(items,grade===2?'#7a5f3e':'#fdf3d8',wide)
    ctx.setLineDash([])
  }
}
const sites=islandMap({file:'sthelena/map',groups,periods,places,note:count=>[
  `${count} sites. More appear as you zoom in. Pale sites were no longer in use in the years shown. Heights, valleys and roads are those of today, and so are the houses, pale in years before ${MODERN}. On land the routes follow today’s roads.`,
  `${count} Stätten. Näher heran erscheinen mehr. Blass sind Stätten, die in den gezeigten Jahren nicht mehr genutzt wurden. Höhen, Täler und Straßen sind die heutigen, ebenso die Häuser, in Jahren vor ${MODERN} blass. An Land folgen die Routen den heutigen Straßen.`],prepare,ground})
// The landings of 1672 and 1673 and Napoleon's ways lie over the sites. Among all regions the routes come from src/periodMap.js.
export const sthelenaMap=draw=>{
  const map=sites(draw),routes=campaignMap(draw,'sthelena')
  return {
    settle:routes.settle,pick:routes.pick,voyage:routes.voyage,
    load:()=>Promise.all([map.load(),routes.load()]),
    base(ctx,view){map.base(ctx,view);if(!view.together)routes.base(ctx,view)},
    places(ctx,view,taken=[]){if(!view.together)routes.places(ctx,view,taken);map.places(ctx,view,taken)},
    controls(host,api){
      const journeys=document.createElement('div')
      map.controls(host,api)
      host.append(journeys)
      routes.controls(journeys,api)
    }
  }
}
