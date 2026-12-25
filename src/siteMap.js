import {language} from './i18n.js'
import {trail,writeAlong} from './routeLabels.js'
import {curved} from './planEdges.js'
import {german} from './siteNames.js'
import {begin,free,measured,tappable,read,rounded,shape,strength,vectors,town,write} from './vectorMap.js'

// Ancient regions as shapes and labels: the flood plain, rivers, sites and the ground plans of
// monuments. Each region has a folder in public with map.json for the overview and detail.json for
// close views. Points count from the one before, in fractions of a degree. Every layer is optional:
// flood, lakes (1/1000°, close 1/10000°), river, canals, channels (lost
// river courses), roads (1/2000°, close 1/20000°), trails and
// causeways (surviving roads, same units), ramparts (long walls, same units), realm (extent of a state,
// 0 for the main one and 1 for a neighbour, then one ring, units of the lakes), and close up walls and marks (1/1000000°).
// A map with `ways` knows its roads and causeways by name: each line then starts with the number of its way. See
// network() in scripts/americas.py for what a way holds.
// more adds layers that follow the visible years, see mesopotamiaMap.js: load(map) can add places and regions, under(ctx,view)
// draws over the plain, over(ctx,view) over rivers and roads, shows(item,view) says whether a place or region belongs to
// the years, plain is the strength of its colour, and seat(place,view) whether a king lived there.
const ink={plain:'#76964a',edge:'#4d6b2c',bank:'#cdbf8b',water:'#2c7178',shore:'#174a5a',text:'#33211a',region:'#6b3f20',halo:'#fbf5e4',wall:'#5d4034',canal:'#2f7f95',road:'#7a3b22',realm:'#c98a4a',edgeOfRealm:'#8c2f1c',neighbour:'#7d8f9a'}
const fills={p:'#e0b04c',t:'#b9543a',n:'#8a6b4a',x:'#ad9268',c:'#fbf5e4',f:'#5d4034',q:'#7d7a74',h:'#2c7178',o:'#6f9440',z:'#e0b04c',b:'#8d5c7c'}
// Kinds: c city, t temple, n cemetery, p pyramid, z ziggurat, b palace, f fortress, q quarry,
// h harbour, o oasis, x other ruins. Screen pixels per degree from which sites, areas and monuments get their name.
const steps=[6,26,60,120,230],regions=[[9,260],[40,900],[90,1500],[1500,1e9],[4500,1e9],[9000,1e9]],monuments=[3000,7000,14000,26000]

// What a tap on a road says, for each folder.
const model=['Calculated over the terrain between known places, not surveyed','Über das Gelände zwischen bekannten Orten berechnet, nicht vermessen']
const known=Object.fromEntries(Object.entries({
  mesopotamia:{roads:[['Main road of Mesopotamia','Hauptstraße Mesopotamiens'],model]},
  china:{roads:[['Main road of the Qin and Han empires','Hauptstraße der Qin- und Han-Zeit'],model]},
  inca:{trails:[['Qhapaq Ñan, the Inca road','Qhapaq Ñan, die Inkastraße'],['Surviving section','Erhaltener Abschnitt']]}
}).map(([folder,layers])=>[folder,Object.entries(layers).map(([layer,[names,text]])=>[layer,{names,text,colour:ink.road}])]))

// About the middle of an outline.
const middleOf=({points:p})=>{const half=Math.floor((p.length/2-1)/2)*2;return [(p[0]+p[half])/2,(p[1]+p[half+1])/2]}
// How the course of a named road is known.
const courses={
  m:['The drawn course is a model, the easiest way on foot between known places. It is not surveyed.','Der gezeichnete Verlauf ist ein Modell, der leichteste Fußweg zwischen bekannten Orten. Er ist nicht vermessen.'],
  a:['The drawn course is approximate.','Der gezeichnete Verlauf ist ungefähr.'],
  s:['The course follows the path mapped in OpenStreetMap.','Der Verlauf folgt dem in OpenStreetMap kartierten Pfad.']
}
export function aboutWay([en,de,short,kurz,when,wann,fact,wissen,course,long]){
  const about=long?[`About ${long.toLocaleString('en')} km along the drawn line.`,`Etwa ${long.toLocaleString('de')} km entlang der gezeichneten Linie.`]:['','']
  return {names:[en,de],dates:when?[when,wann]:undefined,label:[short,kurz],course,kind:'o',colour:ink.road,
    text:[fact,wissen].map((words,i)=>[words,about[i],courses[course][i]].filter(Boolean).join(' '))}
}

export function siteMap(draw,folder,more){
  const at=[0,0,0]
  let map,detail,loading,wanted=false
  // Banks and shores get curves once they are close, those in view alone.
  const soft=(item,closed)=>item.soft??=measured(curved(item.points,{closed}))
  // Lines of the named roads, together by road.
  const named=(data,k)=>map.ways.map((about,i)=>({about,...Object.fromEntries(['roads','causeways'].map(layer=>[layer,(data[layer]||[]).filter(r=>r[0]===i).map(r=>shape(r.slice(1),2000*k))]))}))
  // The units are ten times finer in the close view.
  const layers=(data,k)=>Object.fromEntries([['flood',1000],['lakes',1000],['river',2000],['canals',2000],['channels',2000],['roads',2000],['trails',2000],['causeways',2000],['ramparts',2000]]
    .map(([name,unit])=>[name,(map.ways&&(name==='roads'||name==='causeways')?[]:data[name]||[]).map(r=>shape(r,unit*k))]).concat([['realm',[0,1].map(kind=>({kind,rings:(data.realm||[]).filter(r=>r[0]===kind).map(r=>shape(r.slice(1),1000*k))}))]]))
  function load(){
    return loading??=read(folder+'/map').then(data=>{
      map={ways:data.ways?.map(aboutWay)}
      if(map.ways)map.named=named(data,1)
      Object.assign(map,{
        // A map with many places can show them earlier.
        steps:data.steps||steps,
        ...layers(data,1),
        places:data.places.map(([rank,lon,lat,name,other,kind])=>({rank,name,names:[name,german(name)],others:[other,german(other)],kind,points:[lon,lat]})),
        regions:data.regions.map(([rank,lon,lat,name,other])=>({rank,name,names:[name,german(name)].map(n=>n.toUpperCase()),others:[other,german(other)],points:[lon,lat]}))
      })
      return more?.load(map)
    }).catch(error=>{map=loading=null;throw error})
  }
  // The site that a single building belongs to.
  function whole(lon,lat,name){
    let best,least=.03
    for(const p of map.places){
      const far=Math.hypot(p.points[0]-lon,p.points[1]-lat)
      if(far<least){least=far;best=p.name}
    }
    return best===name?undefined:best
  }
  function refine(){
    if(wanted)return
    wanted=true
    read(folder+'/detail').then(data=>{
      detail={
        ...layers(data,10),named:map.ways&&named(data,10),
        marks:data.marks.map(([kind,rings])=>({kind,rings:rings.map(r=>shape(r,1e6))})),walls:data.walls.map(w=>shape(w,1e6)),
        labels:data.labels.map(([rank,lon,lat,name,kind,half])=>({rank,name,names:[name,german(name)],kind,half,points:[lon,lat],part:whole(lon,lat,name)}))
      }
      draw()
    }).catch(()=>{})
  }
  function base(ctx,view){
    if(!map)return
    const {size,seen,line,ring,place}=begin(ctx,view),solid=strength(view.alpha),{globe}=view
    if(size>45)refine()
    const from=size>45&&detail||map
    const near=size>900&&detail,flood=near?detail.softFlood??=detail.flood.map(rounded):from.flood
    const [lakes,river,canals,channels]=['lakes','river','canals','channels'].map((layer,i)=>near?from[layer].filter(seen).map(item=>soft(item,i<2)):from[layer])
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    function area(rings,fill,edge,width,opacity){
      ctx.beginPath()
      rings.filter(seen).forEach(ring)
      ctx.globalAlpha=opacity;ctx.fillStyle=fill;ctx.fill('evenodd')
      ctx.globalAlpha=solid;ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()
    }
    // The extent of a state fades out where single sites fill the view.
    const fade=Math.max(0,Math.min(1,1.3-size/900))
    if(fade)for(const {kind,rings} of [...from.realm].reverse()){
      const near=rings.filter(seen)
      if(!near.length)continue
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=view.alpha*.3*fade;ctx.fillStyle=kind?ink.neighbour:ink.realm;ctx.fill('evenodd')
      ctx.globalAlpha=solid*.8*fade;ctx.strokeStyle=kind?ink.wall:ink.edgeOfRealm;ctx.lineWidth=kind?.9:1.4;ctx.stroke()
    }
    // Close up the edge of the fields fades towards the desert, and less of the relief shows below them, where it
    // is mostly noise from houses and trees.
    const close=Math.max(0,Math.min(1,(size-600)/3000))
    if(close&&flood.length){
      ctx.beginPath()
      flood.filter(seen).forEach(ring)
      for(const [width,opacity] of [[14,.1],[7,.14]]){ctx.globalAlpha=solid*close*opacity;ctx.strokeStyle=ink.edge;ctx.lineWidth=width;ctx.stroke()}
    }
    area(flood,ink.plain,ink.edge,.9-close*.2,view.alpha*(more?.plain||.85+close*.07))
    more?.under(ctx,view)
    area(lakes,ink.water,ink.shore,.7,solid)
    const lines=(shapes,colour,width,dash=[])=>{
      if(!shapes.length)return
      ctx.beginPath()
      shapes.filter(seen).forEach(line)
      ctx.globalAlpha=solid;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
    }
    if(size>25)lines(canals,ink.canal,Math.min(2.2,.5+size/300))
    if(size>25)lines(channels,ink.canal,Math.min(3,1+size/250),[8,4])
    // A bank of mud and sand along the river.
    if(close&&river.length){
      ctx.beginPath()
      river.filter(seen).forEach(ring)
      ctx.globalAlpha=solid*close*.55;ctx.strokeStyle=ink.bank;ctx.lineWidth=Math.min(9,3+size/2500);ctx.stroke()
    }
    area(river,ink.water,size>300?ink.shore:ink.water,size>300?1:1.5,solid)
    if(!view.noRoads)for(const [layer,about] of known[folder]||[])if(size>(layer==='causeways'?25:10))tappable(view,about,{lines:from[layer],quiet:true})
    if(from.named&&!view.noRoads){
      const roads=[],causeways=[],rough=[]
      for(const way of from.named){
        const near=way.roads.concat(size>25?way.causeways:[]).filter(seen)
        if(!near.length||size<=10)continue
        tappable(view,way.about,{lines:near})
        const into=way.about.course==='m'?roads:way.about.course==='a'?rough:causeways
        into.push(...near)
      }
      lines(roads,ink.halo,Math.min(4,2.6+size/200))
      lines(roads,ink.road,Math.min(2.4,1.3+size/200),[7,3.5])
      const wide=Math.min(5,2.6+size/200)
      lines(causeways.concat(rough),ink.wall,wide)
      lines(causeways,ink.halo,wide*.5)
      // Gaps in the light middle tell the approximate courses from the mapped ones.
      lines(rough,ink.halo,wide*.5,[9,5])
    }
    if(size>10&&!view.noRoads)lines(from.roads,ink.road,Math.min(2,.7+size/200),[6,4])
    if(size>10&&!view.noRoads){lines(from.trails,ink.halo,Math.min(4.5,1.8+size/150));lines(from.trails,ink.edgeOfRealm,Math.min(2.6,.9+size/150))}
    if(size>25&&!view.noRoads){lines(from.causeways,ink.wall,Math.min(4.5,1.6+size/400));lines(from.causeways,ink.halo,Math.min(3,.8+size/500))}
    if(from.ramparts.length){lines(from.ramparts,ink.halo,Math.min(5,2.4+size/60));lines(from.ramparts,ink.wall,Math.min(3,1.2+size/100))}
    more?.over(ctx,view)
    // Where a plan with dates is drawn, the undated remains of the same place would lie below it.
    const covered=at=>view.covers?.(at)
    if(detail&&size>1200){
      ctx.beginPath()
      detail.walls.filter(item=>seen(item)&&!covered(item.points)).forEach(line)
      ctx.globalAlpha=solid*.85;ctx.strokeStyle=ink.wall;ctx.lineWidth=Math.min(2.4,size/9000);ctx.stroke()
      for(const {kind,rings} of detail.marks){
        if(!seen(rings[0])||covered(middleOf(rings[0])))continue
        ctx.beginPath()
        rings.forEach(ring)
        ctx.globalAlpha=solid;ctx.fillStyle=fills[kind];ctx.fill('evenodd')
        ctx.strokeStyle=ink.text;ctx.lineWidth=Math.min(1,size/9000)
        // The four edges that rise to the top of a pyramid.
        if(kind==='p'&&rings[0].points.length===10&&size>5000){
          const corners=[0,3,6,9].map(i=>{place(vectors(rings[0],globe),i,at);return [at[0],at[1]]})
          for(const [a,b] of [[0,2],[1,3]]){ctx.moveTo(...corners[a]);ctx.lineTo(...corners[b])}
        }
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  function symbol(ctx,kind,x,y,r){
    ctx.beginPath()
    if(kind==='p'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.35,y+r);ctx.lineTo(x-r*1.35,y+r);ctx.closePath()}
    else if(kind==='z')for(const [k,top] of [[1.35,.35],[.9,-.4],[.45,-1.15]])ctx.rect(x-r*k,y+r*top,2*r*k,r*.75)
    else if('tnbx'.includes(kind))ctx.rect(x-r,y-r,2*r,2*r)
    else if(kind==='f'||kind==='q'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.3,y);ctx.lineTo(x,y+r*1.3);ctx.lineTo(x-r*1.3,y);ctx.closePath()}
    else ctx.arc(x,y,r,0,7)
    ctx.fillStyle=fills[kind];ctx.fill()
    ctx.strokeStyle=ink.text;ctx.lineWidth=1.2;ctx.stroke()
  }
  function places(ctx,view,boxes=[]){
    if(!map)return
    const {size,seen,place}=begin(ctx,view),{globe,w,h}=view,taken=boxes,de=Number(language==='de')
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function tag(p,x,y,r,type,weight,mark={}){
      ctx.font=`${weight} ${type}px Georgia,"Times New Roman",serif`
      const name=p.names[de],other=p.others?.[de],second=other&&size>60,wide=Math.max(ctx.measureText(name).width,second?ctx.measureText(other).width*.92:0),low=second?type+5:type/2+2
      // Large ground plans carry their name inside.
      const inside=p.half*size>Math.min(20,wide*.42)?[[x-wide/2,y]]:[]
      for(const [left,mid] of [...inside,[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-low-1],[x-wide/2,y+r+type*.8]]){
        const area=[left-2,mid-type/2-2,left+wide+2,mid+low]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(mark.box=area);named++
        write(ctx,name,left,mid,ink.text,ink.halo)
        if(second){ctx.font=`italic ${type-1.5}px Georgia,"Times New Roman",serif`;write(ctx,other,left,mid+type,ink.region,ink.halo)}
        break
      }
    }
    const area=high=>{
      ctx.textAlign='center'
      for(const p of map.regions){
        const [least,most]=regions[p.rank]
        if(p.rank<3!==high||size<least||size>most||more&&!more.shows(p,view)||!spot(p,0))continue
        const [x,y]=at,letters=p.rank<3?Math.min(20,10+Math.log2(size/8)*1.8):12.5
        ctx.font=`600 ${letters}px Georgia,"Times New Roman",serif`
        if('letterSpacing' in ctx)ctx.letterSpacing=letters*.14+'px'
        const name=p.names[de],other=p.others[de],wide=ctx.measureText(name).width,second=other&&size>14
        for(const shift of [0,-1.6,1.6,-3.2,3.2]){
          const mid=y+shift*letters,bounds=[x-wide/2-2,mid-letters*.7,x+wide/2+2,mid+letters*(second?1.7:.7)]
          if(!free(taken,bounds))continue
          taken.push(bounds)
          write(ctx,name,x,mid,ink.region,ink.halo,2.5)
          if('letterSpacing' in ctx)ctx.letterSpacing='0px'
          if(second){ctx.font=`italic ${letters*.82}px Georgia,"Times New Roman",serif`;write(ctx,other,x,mid+letters*1.1,ink.region,ink.halo,2.5)}
          break
        }
        if('letterSpacing' in ctx)ctx.letterSpacing='0px'
      }
      ctx.textAlign='left'
    }
    area(true)
    area(false)
    for(const p of map.places){
      const seat=more?.seat(p,view),rank=seat?0:p.rank
      if(size<map.steps[rank]||more&&!more.shows(p,view)||!spot(p,4))continue
      // Ground plans replace the symbols of single monuments.
      if(size>9000&&'ptnzb'.includes(p.kind))continue
      const [x,y]=at,r=[4,3.4,3,2.6,2.2][rank]
      const mark=town(view,p,x,y,r)
      if(mark.hidden||!free(taken,[x-r,y-r,x+r,y+r]))continue
      mark.drawn=true
      taken.push([x-r-1,y-r-1,x+r+1,y+r+1])
      symbol(ctx,p.kind,x,y,r)
      // A second ring marks the seat of a king.
      if(seat){ctx.beginPath();ctx.arc(x,y,r+3,0,7);ctx.strokeStyle=ink.halo;ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle=ink.edgeOfRealm;ctx.lineWidth=1.6;ctx.stroke()}
      if(named<160)tag(p,x,y,seat?r+3:r,[13.5,12.5,12,11.5,11][rank],rank?500:700,mark)
    }
    // Names along the roads come after the towns, where there is room.
    if(map.named&&!view.noRoads&&size>14&&size<monuments[0])for(const way of (size>45&&detail||map).named){
      const near=way.roads.concat(size>25?way.causeways:[]).filter(seen)
      if(near.length)writeAlong(ctx,view,taken,trail(near,place,globe,size),way.about,{text:way.about.label[de],colour:ink.road,halo:ink.halo,type:size>60?11:10})
    }
    if(detail&&size>monuments[0])for(const p of detail.labels){
      if(size<monuments[p.rank]||named>=160||!spot(p,4)||view.covers?.(p.points))continue
      const [x,y]=at,r=Math.min(70,p.half*size),mark=town(view,p,x,y,r)
      tag(p,x,y,r,p.rank?11.5:12.5,p.rank?500:700,mark)
      mark.drawn=Boolean(mark.box)
    }
    ctx.restore()
  }
  return {load,base,places}
}
