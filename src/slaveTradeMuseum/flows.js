import {geoDistance,geoPath} from 'd3-geo'
import {smooth,SEA} from '../curve.js'
import {language} from '../i18n.js'
import {button,make,of,t} from '../biology/parts.js'
import {leave,show,viewOf} from '../enlightenmentMuseum/ground.js'
import {sides} from './figures.js'
import {amount} from './charts.js'

// The routes of the slave trade on the globe of the site at rest. Each band is as wide as its number of people, from sources.js: [low, high].
// at is the place of the name, minor ones have none on a phone.
// The ways are drawn by hand along the usual routes, and stand for many. Points are longitude and latitude.
export const flows=[
  {id:'brazil',side:'atlantic',name:['To Brazil','Nach Brasilien'],low:4864000,at:[-41.5,-14.5],to:'end',way:[[12.8,-8.9],[4,-10],[-15,-14],[-30,-14.5],[-38.2,-13.2]]},
  {id:'caribbean',side:'atlantic',name:['To the Caribbean islands of the British, French, Dutch and Danes','Auf die Karibikinseln der Briten, Franzosen, Niederländer und Dänen'],label:['Caribbean','Karibik'],low:3992000,at:[-61.5,9.2],to:'end',way:[[3,5.6],[-3,1.5],[-20,2],[-40,8],[-54,12],[-59.2,13.1]]},
  {id:'spanish',side:'atlantic',name:['To Spanish America, above all Cuba','Nach Spanisch-Amerika, vor allem Kuba'],label:['Cuba and Spanish America','Kuba und Spanisch-Amerika'],low:1293000,at:[-66,25.2],to:'end',way:[[-13.6,8.6],[-24,11],[-45,18],[-62,21],[-73,22.8],[-81,23.8]]},
  {id:'america',minor:true,side:'atlantic',name:['To North America','Nach Nordamerika'],low:389000,at:[-71,35],to:'end',way:[[-17.8,14.5],[-30,20],[-55,28],[-73,31.6],[-79.5,32.5]]},
  {id:'mozambique',side:'atlantic',name:['From Mozambique round the Cape, part of the arrivals in Brazil and Cuba','Aus Mosambik um das Kap, ein Teil der Ankünfte in Brasilien und Kuba'],label:['From Mozambique','Aus Mosambik'],low:543000,at:[4,-32],to:'middle',way:[[41,-15.2],[41,-19],[37,-26],[31,-33],[20,-36.8],[8,-32],[-15,-26],[-35,-24.5],[-42.6,-23.4]]},
  {id:'west',side:'islamic',name:['Timbuktu to Morocco, one of three ways through the Sahara','Von Timbuktu nach Marokko, einer von drei Wegen durch die Sahara'],low:7420000,share:3,way:[[-3,16.8],[-4.5,20.5],[-5,23.6],[-4.8,28],[-4.3,31.3],[-6.5,33.2]]},
  {id:'middle',side:'islamic',name:['Lake Chad to Tripoli, one of three ways through the Sahara','Vom Tschadsee nach Tripolis, einer von drei Wegen durch die Sahara'],label:['Sahara','Sahara'],low:7420000,share:3,at:[4.5,24],to:'middle',way:[[13.6,13.2],[12.9,18.7],[13.3,22],[13.9,25.9],[13.2,32.6]]},
  {id:'east',side:'islamic',name:['Darfur to Egypt, one of three ways through the Sahara','Von Darfur nach Ägypten, einer von drei Wegen durch die Sahara'],low:7420000,share:3,way:[[25.3,13.8],[27,18],[29.3,21.4],[31,27],[31.2,29.8]]},
  {id:'redsea',minor:true,side:'islamic',name:['Over the Red Sea','Über das Rote Meer'],label:['Red Sea','Rotes Meer'],low:1300000,high:2000000,at:[45.5,19.3],to:'start',way:[[39.8,15.6],[40.2,17.5],[39,21.2]]},
  {id:'arabia',side:'islamic',name:['From East Africa to Arabia, Persia and India','Aus Ostafrika nach Arabien, Persien und Indien'],label:['To Oman','Nach Oman'],low:1647000,at:[58.5,10],to:'start',way:[[39.8,-8.8],[42.5,-3],[48.5,4],[53.5,13],[59.5,19],[60.2,22.4],[58.8,23.8]]},
  {id:'islands',minor:true,side:'atlantic',name:['On European ships to Mauritius, Réunion and further','Auf europäischen Schiffen nach Mauritius, Réunion und weiter'],label:['Mauritius','Mauritius'],low:308700,high:391200,at:[59,-19.5],to:'start',way:[[41,-14.6],[46,-11],[51,-11.4],[55.5,-16.5],[57.4,-19.7]]},
  {id:'blacksea',side:'sea',name:['From Eastern Europe over the Crimea to Istanbul','Aus Osteuropa über die Krim nach Istanbul'],label:['Crimea','Krim'],low:3640000,high:6270000,at:[39,47.6],to:'start',way:[[31.5,52.5],[33.4,46.3],[34.4,44.1],[31.5,42.6],[29.3,41.3]]},
  {id:'barbary',side:'sea',name:['Europeans to Algiers, Tunis and Tripoli','Europäer nach Algier, Tunis und Tripolis'],label:['Algiers','Algier'],low:1000000,high:1250000,at:[1.5,38.3],to:'end',way:[[8.4,44],[7.3,41.8],[6.4,39.2],[3.4,37]]},
  {id:'italy',side:'sea',name:['Muslims to Italy','Muslime nach Italien'],low:400000,high:500000,way:[[10.9,37.2],[12.3,39.2],[13.9,40.6]]}
]
const people=f=>((f.low+(f.high||f.low))/2)/(f.share||1)
/** The board with the globe, the bands and the names. */
export function flowMap(){
  const canvas=make('canvas'),over=make('div','stFlows'),board=make('div','stBoard',canvas,over)
  const chips=make('div','stChips')
  let chosen='',watch
  function draw(){
    const w=board.clientWidth,h=board.clientHeight
    if(!w||!h)return
    const view=viewOf([[-80,30],[72,20],[-43,-32],[30,-39],[30,54]],w,h),{projection,lon,lat}=view
    projection.scale(Math.min(projection.scale(),Math.min(w,h)*.96))
    canvas.style.cssText=`width:${w}px;height:${h}px`
    show({board,canvas,view})
    const line=geoPath(projection),perMillion=Math.max(1.5,projection.scale()/88)
    const names=[],bands=flows.map(f=>{
      const flat=smooth(f.way.flat(),SEA),points=Array.from({length:flat.length/2},(_,i)=>[flat[i*2],flat[i*2+1]]),wide=Math.max(1.6,people(f)/1e6*perMillion)
      const d=line({type:'LineString',coordinates:points}),tip=`${of(f.name)}: ${f.share?t(`all three together ${amount(f)}`,`alle drei zusammen ${amount(f)}`):amount(f)}`
      if(!d)return ''
      const end=projection(points.at(-1)),before=projection(points.at(-3)),turn=Math.atan2(end[1]-before[1],end[0]-before[0])*180/Math.PI,head=wide*.9+4
      if(f.at&&!(f.minor&&w<600)){
        const place=geoDistance(f.at,[lon,lat])<1.5&&projection(f.at)
        if(place)names.push(`<text x="${place[0].toFixed(1)}" y="${place[1].toFixed(1)}" text-anchor="${f.to}" class="${f.side}${chosen&&chosen!==f.side?' dim':''}">${of(f.label||f.name)}<tspan x="${place[0].toFixed(1)}" dy="1.15em">${amount(f)}</tspan></text>`)
      }
      return `<g class="stMark stFlow ${f.side}${chosen&&chosen!==f.side?' dim':''}" tabindex="0" role="img" data-tip="${tip}" aria-label="${tip}"><path d="${d}" class="under" stroke-width="${(wide+2.5).toFixed(1)}"/><path d="${d}" class="band" stroke-width="${wide.toFixed(1)}"/><path d="${d}" stroke="transparent" stroke-width="${Math.max(16,wide)}"/><path class="tip" transform="translate(${end[0].toFixed(1)} ${end[1].toFixed(1)}) rotate(${turn.toFixed(0)})" d="M0 ${-head/1.3}L${head} 0L0 ${head/1.3}z"/></g>`
    })
    // On a phone some names would reach over the edge.
    const inside=()=>{for(const name of over.querySelectorAll('.stNames text')){const {x,width}=name.getBBox(),by=Math.max(6-x,0)+Math.min(w-6-x-width,0);if(by)name.setAttribute('transform',`translate(${by} 0)`)}}
    over.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${t('Map of the slave trades','Karte des Sklavenhandels')}" lang="${language}">${bands.join('')}<g class="stNames">${names.join('')}</g></svg>`
    inside()
  }
  const choice=[['',['All','Alle']],...Object.entries(sides)].map(([id,name])=>{
    const chip=button('',()=>{chosen=id;for(const c of chips.children)c.setAttribute('aria-pressed',c===chip);draw()},id&&make('i',id),of(name))
    chip.setAttribute('aria-pressed',!id)
    return chip
  })
  chips.append(...choice)
  watch=new ResizeObserver(draw);watch.observe(board)
  return {el:make('div','stMap',board,chips),dispose(){watch.disconnect();leave(board)}}
}
