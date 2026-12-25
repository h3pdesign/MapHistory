import {siteMap} from './siteMap.js'
import {realmsMap} from './realmsMap.js'
import {german} from './siteNames.js'
import {begin,read,shape,strength,tappable} from './vectorMap.js'

// Mesopotamia: the plain, rivers, cities and ground plans of siteMap.js together with the lands of its states by date,
// see realmsMap.js. scripts/sumer.py builds public/sumer. Its ground.json holds what else changes with the years:
//   gulf, marsh  [first year, last year, ring …] of the old coast, 1/1000 of a degree, each point from the one before
//   streams      [first year, last year, 0 traced or dug, 1 drawn from city to city, line in 1/20000 of a degree]
//   places       as in siteMap.js. The first year can follow, for a site that lay in the Gulf before
//   spans        [name, first year, last year] of places and regions that belong to a part of the time only
//   seats        [name, first year, last year] in which a king lived there
const ink={sea:'#2c7178',shore:'#174a5a',marsh:'#4f8d74',reed:'#e9e6b8',stream:'#2f7f95',bank:'#dfe3bd'}
const about={
  traced:{names:['Ancient watercourse','Alter Wasserlauf'],text:['Traced on satellite pictures or mapped on the ground. Most cannot be dated closely.','Auf Satellitenbildern nachgezeichnet oder im Gelände kartiert. Die meisten sind nicht genau zu datieren.'],colour:ink.stream},
  drawn:{names:['Ancient watercourse','Alter Wasserlauf'],text:['Drawn from city to city after ancient texts. It is not surveyed.','Nach alten Texten von Stadt zu Stadt gezeichnet. Er ist nicht vermessen.'],colour:ink.stream}
}
// The date that borders, coast and rivers show: that of Naram-Sin for the whole time, as in public/sumer/map.json, and
// else the last visible year, though not after the last of the states while one of them is in view.
const USUAL=-2254,LAST=-552,END=-539
export function dateAt(years){
  if(!years||years[0]<=USUAL&&years[1]>=LAST)return USUAL
  return years[0]<=END?Math.min(END,years[1]):years[1]
}
export function mesopotamiaMap(draw){
  const states=realmsMap(draw,'sumer',undefined,false)
  let ground,spans,seats
  const listed=rows=>rows.reduce((all,[name,...years])=>all.set(name,[...all.get(name)||[],years]),new Map())
  const during=([first,last],[from,to])=>first<=to&&last>=from
  const now=view=>{const year=dateAt(view.years);return [year,year]}
  const sites=siteMap(draw,'mesopotamia',{
    // Weaker than elsewhere, so that the ground shows under the lands of the states.
    plain:.5,
    async load(map){
      const [data]=await Promise.all([read('sumer/ground'),states.load()])
      const zones=rows=>rows.map(([first,last,...rings])=>({years:[first,last],rings:rings.map(r=>shape(r,1000))}))
      ground={gulf:zones(data.gulf),marsh:zones(data.marsh),streams:data.streams.map(([first,last,drawn,...points])=>({years:[first,last],drawn,line:shape(points,20000)}))}
      spans=listed(data.spans);seats=listed(data.seats)
      map.places.push(...data.places.map(([rank,lon,lat,name,other,kind,since])=>({rank,since,name,names:[name,german(name)],others:[other,german(other)],kind,points:[lon,lat]})))
      map.places.sort((a,b)=>a.rank-b.rank)
    },
    // The name of a region gives way to a state of that name.
    shows:({name,kind,since},view)=>since&&now(view)[1]<since?false:!view.years&&kind||!spans.has(name)||spans.get(name).some(years=>during(years,kind?view.years:now(view))),
    seat:({name},view)=>Boolean(seats.get(name)?.some(years=>during(years,now(view)))),
    under(ctx,view){
      if(!view.years||view.years[0]<=END)states.base(ctx,view)
      const {size,seen,line,ring}=begin(ctx,view),solid=strength(view.alpha),years=now(view)
      ctx.save()
      ctx.lineJoin=ctx.lineCap='round'
      for(const zone of ground.marsh)if(during(zone.years,years)){
        ctx.beginPath();zone.rings.filter(seen).forEach(ring)
        ctx.globalAlpha=solid*.5;ctx.fillStyle=ink.marsh;ctx.fill()
      }
      if(size>25){
        for(const drawn of [0,1]){
          const near=ground.streams.filter(s=>s.drawn===drawn&&during(s.years,years)&&seen(s.line)).map(s=>s.line)
          if(!near.length)continue
          ctx.beginPath();near.forEach(l=>line(l))
          ctx.globalAlpha=solid*.7;ctx.strokeStyle=ink.bank;ctx.lineWidth=Math.min(6,2+size/220);ctx.stroke()
          ctx.globalAlpha=solid;ctx.strokeStyle=ink.stream;ctx.lineWidth=Math.min(3.4,1+size/300)
          ctx.setLineDash(drawn?[8,5]:[]);ctx.stroke();ctx.setLineDash([])
          tappable(view,drawn?about.drawn:about.traced,{lines:near,quiet:true})
        }
      }
      ctx.restore()
    },
    over(ctx,view){
      const {seen,ring}=begin(ctx,view),solid=strength(view.alpha),years=now(view)
      ctx.save()
      for(const zone of ground.gulf)if(during(zone.years,years)){
        ctx.beginPath();zone.rings.filter(seen).forEach(ring)
        ctx.globalAlpha=solid;ctx.fillStyle=ink.sea;ctx.fill()
        ctx.globalAlpha=solid*.6;ctx.strokeStyle=ink.shore;ctx.lineWidth=1.2;ctx.setLineDash([6,4]);ctx.stroke()
      }
      ctx.restore()
    }
  })
  return {...sites,
    places(ctx,view,boxes=[]){
      if(ground&&(!view.years||view.years[0]<=END))states.places(ctx,view,boxes)
      sites.places(ctx,view,boxes)
    },
    controls:states.controls,
    cover:(years,size)=>ground?states.cover(years,size):undefined
  }
}
