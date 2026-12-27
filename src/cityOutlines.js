import {begin,read,shape,strength,tappable} from './vectorMap.js'
import {cities as plans} from './plans.js'

// The outlines of the built-up area of the great cities, those with a million people or more today, for views from
// further away than their plans, on every historical map. scripts/outlines.py builds the files in public/outlines and
// describes them. A city shows its state in the last visible year. From afar it is a small dark shape. The larger it
// gets on the screen, the paler its ground and the clearer its edge. Up close its ground takes the colour of the city plans,
// so that the plan of the middle grows out of it.
const ink={edge:'#8a2a17',halo:'#fff6df'},far=[180,71,44],close=[236,220,184]
const theme={credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#outlines-of-great-cities'}
// Screen pixels per degree from which the finer outlines are used, between which the ground takes the colour of the plans, and
// between which an outline fades.
const FINE=230,TURN=[300,1200],OPEN=[6000,12000]
// Cities whose plan holds the whole of them.
const whole=new Set(plans.filter(({wide})=>wide).map(({name})=>name[0]))
// The width on the screen in pixels below which a city is left out.
export const LEAST=4
const clamp=(v,low=0,high=1)=>Math.max(low,Math.min(high,v))
const era=(year,german)=>year<0?-year+(german?' v. Chr.':' BCE'):String(year)

// The year that stands for a view: its last one, but none after the end of the theme.
export const yearOf=(years,theme)=>years?Math.min(years[1],Math.max(years[0],theme?.span?.[1]??years[1])):theme?.year??null
// The outline of a city in a year, or none.
export const stageOf=({stages},year)=>stages.findLast(({from,to})=>year>=from&&year<=to)
// How a city so many pixels wide is drawn.
export function look(wide){
  const large=clamp(Math.log2(wide/10)/3)
  return {opacity:clamp((wide-LEAST)/4+.35),ground:.72-.5*large,edge:.8+1.2*large,halo:clamp((wide-12)/20)}
}
// How far the ground has taken the colour of the plans at so many pixels per degree.
export const turned=size=>clamp((size-TURN[0])/(TURN[1]-TURN[0]))
// How much of an outline is left at so many pixels per degree. One that shows the same as a plan makes way as the ground of
// that plan arrives. A measured one goes on around the plan, which shows only the middle of a large city.
export const left=(size,arrived=0)=>clamp((OPEN[1]-size)/(OPEN[1]-OPEN[0]))*(1-arrived**3)

function about(names,{seen,area}){
  const text=german=>area?['Built-up area','Bebaute Fläche'][german]+` · ${area.toLocaleString(german?'de':'en')} km²`:['Extent of the city, from its plan','Ausdehnung der Stadt nach ihrem Stadtplan'][german]
  return {names,dates:[0,1].map(german=>['around ','um '][german]+era(seen,german)),text:[text(0),text(1)],colour:ink.edge,theme}
}
function drawn(stage,rings,unit){
  const shapes=rings.map(ring=>shape(ring,unit))
  const span=axis=>{let low=Infinity,high=-Infinity;for(const {points} of shapes)for(let i=axis;i<points.length;i+=2){low=Math.min(low,points[i]);high=Math.max(high,points[i])}return high-low}
  return Object.assign(stage,{rings:shapes,wide:shapes.length?Math.max(span(0)*Math.cos(stage.lat*Math.PI/180),span(1)):0})
}
export function unpack({unit,cities}){
  return cities.map(([en,de,lon,lat,cell,stages])=>({
    cell,at:[lon,lat],whole:whole.has(en),
    stages:stages.map(([from,to,seen,area,rings])=>drawn({from,to,lat,plan:!area,about:about([en,de],{seen,area})},rings,unit))
  }))
}
// The measured outlines before the last one come in a file of their own. Until then those stages have no rings.
export function addPast(cities,{unit,cities:past}){for(const [number,stage,rings] of past)drawn(cities[number].stages[stage],rings,unit)}

export function cityOutlines(draw){
  let cities=null
  const files=new Map(),asked=new Set()
  function fetch(file,use){
    if(asked.has(file))return
    asked.add(file)
    read('outlines/'+file).then(data=>{use(data);draw()}).catch(()=>setTimeout(()=>asked.delete(file),5000))
  }
  function base(ctx,view){
    const year=yearOf(view.years,view.theme),size=view.projection.scale()*Math.PI/180
    if(year===null||size>OPEN[1])return
    fetch('map',data=>{cities=unpack(data)})
    if(!cities)return
    if(year>=1972&&year<2020)fetch('past',data=>addPast(cities,data))
    const {seen,ring}=begin(ctx,view),solid=strength(view.alpha)
    ctx.save()
    ctx.lineJoin='round'
    ctx.setLineDash([])
    const tone=turned(size),colour=`rgb(${far.map((v,i)=>Math.round(v+(close[i]-v)*tone))})`,{plan}=view
    const planned=([lon,lat])=>{const [w,s,e,n]=plan.city.box;return lon>w&&lon<e&&lat>s&&lat<n}
    cities.forEach((city,number)=>{
      const stage=stageOf(city,year),wide=stage?stage.wide*size:0,rest=left(size,plan&&stage&&(stage.plan||city.whole)&&planned(city.at)?plan.ground:0)
      if(wide<LEAST||!rest||!stage.rings.some(seen))return
      let {rings}=stage
      if(size>=FINE){
        fetch(city.cell,({unit,cities})=>files.set(city.cell,new Map(cities.map(([number,stages])=>[number,stages.map(rings=>rings.map(ring=>shape(ring,unit)))]))))
        rings=files.get(city.cell)?.get(number)?.[city.stages.indexOf(stage)]||rings
      }
      const {opacity,ground,edge,halo}=look(wide),paint=solid*rest*opacity
      ctx.beginPath()
      for(const item of rings)if(seen(item))ring(item)
      ctx.globalAlpha=paint*(ground+(.75-ground)*tone);ctx.fillStyle=colour;ctx.fill('evenodd')
      if(halo){ctx.globalAlpha=paint*halo*.75;ctx.strokeStyle=ink.halo;ctx.lineWidth=edge+2.2;ctx.stroke()}
      ctx.globalAlpha=paint;ctx.strokeStyle=ink.edge;ctx.lineWidth=edge;ctx.stroke()
      if(rest>.3&&wide>12)tappable(view,stage.about,{lines:rings})
    })
    ctx.restore()
  }
  return {base}
}
