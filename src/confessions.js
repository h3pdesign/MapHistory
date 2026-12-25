import {begin,course,read,shape,strength,vectors,veil} from './vectorMap.js'

// Protestant and Catholic areas from 1517 to 1700, two layers for every historical map, only shown while view.faiths asks
// for them. They use the realms of the Reformation theme and change with the last visible year. scripts/reformation.py
// builds public/reformation and holds the tables. A colour stands for the public church of a realm, not for everyone's belief.
export const first=1517,last=1700
// 1 Catholic, 2 Lutheran, 3 Reformed, 4 Church of England, 5 several side by side.
export const tints={1:'#d3a13c',2:'#4f78bd',3:'#3f9a86',4:'#8d6cc0'}
export const keys={1:['Catholic','Katholisch'],2:['Lutheran','Lutherisch'],3:['Reformed','Reformiert'],4:['Church of England','Kirche von England'],5:['Several side by side','Mehrere nebeneinander']}
const GAP=9,anchor={points:[10,50]}

// The confession in a year. One number holds for the whole time, [1,[1534,4],[1554,1]] changes in the years named.
export const faithIn=(kind,year)=>Array.isArray(kind)?kind.slice(1).reduce((now,[from,next])=>from<=year?next:now,kind[0]):kind
// A stage of the borders, cut at each change of a confession. set gives a realm its confession for one part.
export function byFaith(stage,kindOf,set){
  const cuts=new Set([stage.first])
  for(const realm of stage.realms){
    const kind=kindOf(realm)
    if(Array.isArray(kind))for(const [from] of kind.slice(1))if(from>stage.first&&from<=stage.last)cuts.add(from)
  }
  const starts=[...cuts].sort((a,b)=>a-b)
  return starts.map((from,i)=>({...stage,first:from,last:i+1<starts.length?starts[i+1]-1:stage.last,realms:stage.realms.map(realm=>set(realm,faithIn(kindOf(realm),from)))}))
}
// The year a view shows, or nothing where it lies outside the time of the data. A theme ends with its span.
export function yearOf(years,theme){
  const from=years?years[0]:theme?.year,to=years?Math.max(from,Math.min(years[1],theme?.span?.[1]??years[1])):from
  return from<=last&&to>=first?Math.min(to,last):null
}

export function confessions(draw){
  let map,coast,wanted=false,asked=false,key='',groups=[]
  const stripes={}
  function load(){
    if(asked)return
    asked=true
    read('reformation/map').then(data=>{
      const rings=data.shapes.map(r=>shape(r,data.unit))
      map={land:data.land.map(r=>shape(r,1000)),stages:data.periods.map(p=>({year:p.year,first:p.first,last:p.last,realms:p.realms.map(r=>({kind:r[4],rings:r[6].map(i=>rings[i])}))}))}
      draw()
    }).catch(()=>{asked=false})
  }
  function refine(){
    if(wanted)return
    wanted=true
    read('reformation/detail').then(data=>{coast=data.land.map(r=>shape(r,10000));draw()}).catch(()=>{wanted=false})
  }
  // Exact borders for close views, the same files as those of the theme.
  function sharpen(stage){
    if(stage.asked)return
    stage.asked=true
    read('reformation/'+stage.year).then(({lines,realms})=>{
      const runs=lines.map(line=>{
        let x=0,y=0
        return Array.from({length:line.length/2},(_,i)=>[(x+=line[i*2])/1000,(y+=line[i*2+1])/1000])
      })
      const back=runs.map(run=>[...run].reverse())
      realms.forEach((rings,i)=>{stage.realms[i].fine=rings.map(ring=>course(ring.flatMap(n=>n<0?back[~n]:runs[n])))})
      stage.fine=true
      draw()
    }).catch(()=>{stage.asked=false})
  }
  // Stripes for lands with several churches: both colours, or one colour with gaps.
  function hatch(ctx,colours){
    // The Apple TV has no patterns.
    if(!ctx.createPattern)return '#8f8a78'
    const id=colours.join()
    if(!stripes[id]){
      const tile=Object.assign(document.createElement('canvas'),{width:GAP*4,height:GAP*4}),pen=tile.getContext('2d')
      pen.lineWidth=GAP*Math.SQRT2
      colours.forEach((colour,i)=>{
        if(!colour)return
        pen.strokeStyle=colour
        pen.beginPath()
        for(let x=-4;x<=6;x+=2){pen.moveTo((x+i)*GAP-GAP,GAP*5);pen.lineTo((x+i)*GAP+GAP*5,-GAP)}
        pen.stroke()
      })
      stripes[id]=ctx.createPattern(tile,'repeat')
    }
    return stripes[id]
  }
  function base(ctx,view){
    const {protestant,catholic}=view.faiths||{},year=(protestant||catholic)&&yearOf(view.years,view.theme)
    if(!year)return
    load()
    if(!map)return
    const {size,seen,ring,place}=begin(ctx,view),stage=map.stages.findLast(s=>s.first<=year),close=size>45
    if(!veil(size))return
    if(close){sharpen(stage);refine()}
    const next=[year,protestant,catholic,close&&stage.fine].join()
    if(next!==key){
      key=next
      groups=Object.keys(keys).map(Number).filter(kind=>kind===1?catholic:kind===5||protestant).map(kind=>({kind,rings:stage.realms.filter(r=>faithIn(r.kind,year)===kind).flatMap(r=>close&&r.fine||r.rings)}))
    }
    ctx.save()
    ctx.beginPath()
    for(const r of close&&coast||map.land)if(seen(r))ring(r)
    ctx.clip('evenodd')
    ctx.lineJoin='round'
    for(const {kind,rings} of groups){
      const inside=rings.filter(seen)
      if(!inside.length)continue
      ctx.beginPath()
      inside.forEach(ring)
      let ink=tints[kind]
      if(kind===5){
        ink=hatch(ctx,[protestant&&tints[2],catholic&&tints[1]])
        // The stripes keep their place on the map while it moves.
        const at=[0,0,0]
        place(vectors(anchor,view.globe),0,at)
        ink.setTransform?.(new DOMMatrix([.5,0,0,.5,at[0]%(GAP*2),at[1]%(GAP*2)]))
      }
      ctx.globalAlpha=view.alpha*.5*veil(size);ctx.fillStyle=ink;ctx.fill('evenodd')
      if(kind!==5){ctx.globalAlpha=strength(view.alpha)*.7*veil(size);ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke()}
    }
    ctx.restore()
  }
  return {base}
}
