import {language} from '../i18n.js'
import {make,of,t} from '../biology/parts.js'
import {sides} from './figures.js'

// Draws the charts of the museum of the slave trade as SVG at the width there is, so that the lettering keeps its size on a phone.
// Solid is counted, hatched is estimated, pale is the span between a low and a high estimate. All stand on the same light paper, in every colour look.
const place=()=>language==='de'?'de-DE':'en-GB'
export const number=n=>Math.round(n).toLocaleString(place())
/** 12.5 million, 389,000 */
export const short=n=>n>=1e6?(n/1e6).toLocaleString(place(),{maximumFractionDigits:n>=1e7||n%1e6===0?1:2})+' '+t('million',n===1e6?'Million':'Mio.'):number(n)
const thousands=n=>n&&n<1000?'<1':number(n/1000)
export const amount=({counted,low,high})=>high?t(`${short(low)} to ${short(high)}`,`${short(low)} bis ${short(high)}`):short(low||counted)
const safe=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const patterns=own=>['atlantic','islamic','sea','ink'].map(side=>`<pattern id="${own}-${side}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="stWash ${side}"/><rect width="2.6" height="6" class="stFill ${side}"/></pattern>`).join('')
// 16. is the 16th century.
const centuries={16:['16th century','16. Jahrhundert'],17:['17th century','17. Jahrhundert'],18:['18th century','18. Jahrhundert'],19:['19th century','19. Jahrhundert']}
const century=(c,brief)=>of(centuries[parseInt(c)]).replace(brief?/century|Jahrhundert|siècle|siglo|århundrede/:'',word=>({century:'c.',Jahrhundert:'Jh.','siècle':'s.',siglo:'s.','århundrede':'årh.'})[word]??word)
let drawn=0
const sheet=(w,h,label,draw)=>{const own='st'+ ++drawn;return `<svg class="stChart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${safe(label)}"><defs>${patterns(own)}</defs>${draw(side=>`url(#${own}-${side})`)}</svg>`}
const text=(x,y,words,cls='',more='')=>`<text x="${x}" y="${y}" class="${cls}" ${more}>${safe(words)}</text>`
// What the pointer or the keyboard finds: a mark, with the words of its tip.
const mark=(tip,inner)=>`<g class="stMark" tabindex="0" role="img" aria-label="${safe(tip)}" data-tip="${safe(tip)}">${inner}</g>`
const steps=max=>{const raw=max/4,unit=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(k=>k*unit).find(s=>s>=raw*.8);return Array.from({length:Math.floor(max/step)},(_,i)=>(i+1)*step)}

const kinds={
  bars({rows,max,line},w,label){
    // Where name and number don't fit side by side, the number gets a line of its own.
    const long=r=>of(r.name).length*7.1+amount(r).length*7.8>w-8?18:0
    const row=48,top=line?26:6,h=top+rows.reduce((sum,r)=>sum+row+long(r)+(r.gap?14:0),0)+4,x=n=>n/max*(w-4)
    let y=top
    return sheet(w,h,label,fill=>(line?`<path d="M${x(line[0])} 18V${h}" class="stLine"/>${text(x(line[0])+(x(line[0])>w*.45?5:0),12,of(line[1]),'small',x(line[0])>w*.6?'text-anchor="end"':x(line[0])>w*.3?'text-anchor="middle"':'')}`:'')+rows.map(r=>{
      if(r.gap)y+=14
      const {side,counted=0,low=counted,high=low}=r,start=y,at=y+long(r),hatch=!counted||low>counted
      y=at+row
      const tip=`${of(r.name)}: ${amount(r)}${r.note?'. '+of(r.note):''}`
      return mark(tip,`<rect x="0" y="${start}" width="${w}" height="${y-start-4}" fill="transparent"/>${text(0,start+14,of(r.name),'halo')}${long(r)?text(0,at+14,amount(r),'value halo'):text(w,at+14,amount(r),'value halo','text-anchor="end"')}
        ${high>low?`<rect x="${x(low)+2}" y="${at+22}" width="${Math.max(1,x(high)-x(low)-2)}" height="16" class="stWash ${side}"/><path d="M${x(high)-.75} ${at+22}v16" class="stEdge ${side}"/>`:''}
        ${hatch?`<rect x="${counted?x(counted)+2:0}" y="${at+22}" width="${Math.max(2,x(low)-(counted?x(counted)+2:0))}" height="16" fill="${fill(side)}"/>`:''}
        ${counted?`<rect x="0" y="${at+22}" width="${Math.max(2,x(counted))}" height="16" class="stFill ${side}"/>`:''}`)
    }).join(''))
  },
  columns({rows,side,marks=[],line,span,last},w,label){
    const left=w<430?30:38,high=w<430?230:300,h=high+34,top=22,wide=(w-left)/rows.length,max=Math.max(...rows.map(r=>r[1]))*1.02,y=n=>high-(n/max)*(high-top),bar=Math.min(wide-2,44)
    return sheet(w,h,label,()=>steps(max).map(s=>`<path d="M${left} ${y(s)}H${w}" class="stGrid"/>${text(left-5,y(s)+4,(s/1e6).toLocaleString(place()),'small','text-anchor="end"')}`).join('')+text(0,12,t('million','Mio.'),'small')
      +rows.map(([year,n],i)=>{
        const x=left+i*wide+(wide-bar)/2,to=span?i===rows.length-1?last:+year+span-1:0
        return mark(`${to?year+'–'+to:year}: ${number(n)}`,`<rect x="${left+i*wide}" y="${top}" width="${wide}" height="${high-top}" fill="transparent"/><path d="M${x} ${high}V${y(n)+3}q0-3 3-3h${bar-6}q3 0 3 3V${high}z" class="stFill ${side}"/>`)
          +(w/rows.length>40||i%(w<430?4:2)===0?text(left+i*wide+wide/2,high+17,year,'small','text-anchor="middle"'):'')
      }).join('')
      +marks.map(([at,words])=>{const x=left+rows.findIndex(r=>r[0]===at)*wide+wide*.28;return `<path d="M${x} 18V${high}" class="stLine"/>${text(x-5,12,of(words),'small','text-anchor="end"')}`}).join('')
      +(line?`<path d="M${left} ${y(line[0])}H${w}" class="stLine"/><path d="M${left+6} ${top+18}h26" class="stLine"/>${text(left+38,top+22,of(line[1]),'small halo')}`:'')
      +`<path d="M${left} ${high}H${w}" class="stBase"/>`)
  },
  years({atlantic=[],islamic},w,label){
    const left=w<430?36:46,high=w<430?250:320,h=high+34,top=24,from=650,to=1900,max=Math.max(...atlantic.map(a=>a[2]),...islamic.map(a=>a[3]))*1.04
    const x=year=>left+(year-from)/(to-from)*(w-left),y=n=>high-n/max*(high-top)
    return sheet(w,h,label,fill=>steps(max).map(s=>`<path d="M${left} ${y(s)}H${w}" class="stGrid"/>${text(left-5,y(s)+4,number(s),'small','text-anchor="end"')}`).join('')+text(0,12,t('people a year','Menschen im Jahr'),'small')
      +islamic.map(([a,b,low,most])=>mark(`${of(sides.islamic)}, ${a}–${b}: ${t('about','etwa')} ${low===most?number(low):number(low)+t(' to ',' bis ')+number(most)} ${t('a year','im Jahr')}`,`<rect x="${x(a)}" y="${Math.min(y(most),high-24)}" width="${x(b)-x(a)-1}" height="${Math.max(24,high-y(most))}" fill="transparent"/><rect x="${x(a)}" y="${y(most)}" width="${x(b)-x(a)-1}" height="${y(low)-y(most)}" class="stWash islamic"/><rect x="${x(a)}" y="${y(low)}" width="${x(b)-x(a)-1}" height="${high-y(low)}" fill="${fill('islamic')}"/><path d="M${x(a)} ${y(low)}H${x(b)-1}" class="stEdge islamic"/>`)).join('')
      +atlantic.map(([a,b,n])=>mark(`${of(sides.atlantic)}, ${a}–${b===1866?b:b-1}: ${number(n)} ${t('a year','im Jahr')}`,`<rect x="${x(a)}" y="${y(n)}" width="${x(b)-x(a)-1}" height="${high-y(n)}" class="stFill atlantic" opacity=".78"/>`)).join('')
      +[700,1000,1300,1600,1900].map(year=>text(x(year),high+17,String(year),'small',`text-anchor="${year===1900?'end':'middle'}"`)).join('')+`<path d="M${left} ${high}H${w}" class="stBase"/>`)
  },
  grid({rows,cols,max,known},w,label){
    const row=58,top=24,gap=10,wide=(w-gap*(cols.length-1))/cols.length,h=top+rows.length*row,room=w<430?6:0
    return sheet(w,h,label,fill=>cols.map((c,i)=>text(i*(wide+gap),12,century(c,w<430),'small')).join('')
      +rows.map((r,j)=>{
        const y=top+j*row
        return text(0,y+13,of(r.name))+r.cells.map((cell,i)=>{
          const [low,high]=Array.isArray(cell)?cell:[cell,cell],x=i*(wide+gap),long=n=>n/max*(wide-room),words=low===high?number(low):number(low)+t(' to ',' bis ')+number(high)
          return mark(`${of(r.name)}, ${century(cols[i])}: ${low?words:t('none or hardly any','keine oder kaum welche')}`,`<rect x="${x}" y="${y+18}" width="${wide}" height="34" fill="transparent"/><path d="M${x} ${y+35}h${wide}" class="stGrid"/>
            ${high>low?`<rect x="${x+long(low)}" y="${y+21}" width="${long(high)-long(low)}" height="13" class="stWash ${r.side}"/>`:''}${low?`<rect x="${x}" y="${y+21}" width="${Math.max(1.5,long(low))}" height="13" ${known==='estimate'?`fill="${fill(r.side)}"`:`class="stFill ${r.side}"`}/>`:''}
            ${text(x,y+49,low?low===high?thousands(low):thousands(low)+'–'+thousands(high):'0','small')}`)
        }).join('')
      }).join(''))
  },
  hundred({groups},w,label){
    const across=w<560?2:4,gap=26,wide=(w-gap*(across-1))/across,cell=Math.min(wide/10,24),row=cell*10+58,h=Math.ceil(groups.length/across)*row
    return sheet(w,h,label,()=>groups.map(({name,dead,more},i)=>{
      const x0=(i%across)*(wide+gap),y0=Math.floor(i/across)*row,words=dead===null?t('number unknown','Zahl unbekannt'):(more?t('more than ','mehr als '):t('about ','etwa '))+dead+t(' died',' starben')
      return mark(of(name)+': '+words,Array.from({length:100},(_,n)=>`<circle cx="${(x0+(n%10+.5)*cell).toFixed(1)}" cy="${(y0+Math.floor(n/10)*cell+cell/2).toFixed(1)}" r="${(cell*.36).toFixed(1)}" class="${dead===null?'stUnknown':n<dead?'stDead':'stAlive'}"/>`).join('')
        +text(x0,y0+cell*10+18,of(name),w<430?'small':'')+text(x0,y0+cell*10+37,words,w<430?'small value':'value'))
    }).join(''))
  },
  shares({rows},w,label){
    const row=52,h=rows.length*row+2
    return sheet(w,h,label,()=>rows.map((r,i)=>{
      const y=i*row,x=(w-2)*(r.share||0)/100
      return mark(`${of(r.name)}: ${of(r.note)}`,`<rect x="0" y="${y}" width="${w}" height="${row-4}" fill="transparent"/>${text(0,y+14,of(r.name))}`+(r.share===null?`<rect x=".5" y="${y+22}" width="${w-1}" height="19" class="stEmpty"/>${text(8,y+36,t('not counted','nicht gezählt'),'small')}`
        :`<rect x="0" y="${y+22}" width="${x}" height="19" class="stMen"/><rect x="${x+2}" y="${y+22}" width="${w-x-2}" height="19" class="stWomen"/>${text(8,y+36,String(r.share),'small onDark')}${text(x+10,y+36,String(100-r.share),'small')}`))
    }).join(''))
  },
  lanes({rows,from0,to0},w,label){
    const lanes=[['atlantic',t('Atlantic world','Atlantische Welt')],['islamic',t('Islamic world','Islamische Welt')],['other',t('Ethiopia','Äthiopien')]],h=226,x=year=>8+(year-from0)/(to0-from0)*(w-16)
    return sheet(w,h,label,()=>[1750,1800,1850,1900,1950].map(year=>`<path d="M${x(year)} 0V202" class="stGrid"/>${text(x(year),220,String(year),'small',`text-anchor="${year===1750?'start':'middle'}"`)}`).join('')
      +lanes.map(([id,name],i)=>{
        const y=[52,122,180][i],seen=[];let free=-1
        return text(8,y-34,name)+`<path d="M8 ${y}H${w-8}" class="stBase"/>`+rows.filter(r=>r[1]===id).map(([year,,words])=>{
          // Laws of neighbouring years stand one above the other.
          const near=seen.filter(s=>Math.abs(x(s)-x(year))<11).length;seen.push(year)
          return mark(`${year}: ${of(words)}`,`<circle cx="${x(year)}" cy="${y+(near%2?13:0)}" r="12" fill="transparent"/><circle cx="${x(year)}" cy="${y+(near%2?13:0)}" r="6" class="stDot ${id==='other'?'ink':id}"/>`)+(near||x(year)<free?'':(free=x(year)+34,text(x(year),y-12,String(year),'small','text-anchor="middle"')))
        }).join('')
      }).join(''))
  }
}
/** The chart as SVG, w pixels wide. */
export const chart=(figure,w)=>kinds[figure.kind](figure,Math.round(w),of(figure.name))
export const drawable=figure=>figure.kind in kinds

const cell=(tag,words)=>make(tag,'',words)
const table=(head,rows)=>{
  const body=make('tbody','',...rows.map(([first,...rest])=>make('tr','',Object.assign(cell('th',first),{scope:'row'}),...rest.map(words=>cell('td',words)))))
  return make('table','stTable',make('thead','',make('tr','',...head.map(words=>cell('th',words)))),body)
}
/** The comparison of figures of the kind table. rows limits it for the sheet on the wall. */
export const comparison=({head,rows},most=99)=>{const el=table(head.map(of),rows.slice(0,most).map(r=>r.map(of)));el.classList.add('stWide');return el}
export const tiles=({tiles:list})=>make('div','stTiles',...list.map(({big,text:words})=>make('p','',make('b','',of(big)),of(words))))
/** The numbers of a chart as a table, or null where the figure is one already. */
export function numbers(figure){
  const {kind,rows}=figure,people=t('People','Menschen')
  if(kind==='bars')return table(['',people],rows.map(r=>[of(r.name),r.high?number(r.low)+'–'+number(r.high):number(r.low||r.counted)]))
  if(kind==='columns')return table([t('Year','Jahr'),people],rows.map(([year,n],i)=>[figure.span?year+'–'+(i===rows.length-1?figure.last:+year+figure.span-1):year,number(n)]))
  if(kind==='years')return table([t('Years','Jahre'),t('A year','Im Jahr')],[...figure.islamic.map(([a,b,low,high])=>[`${a}–${b}, ${of(sides.islamic)}`,low===high?number(low):number(low)+'–'+number(high)]),...(figure.atlantic||[]).map(([a,b,n])=>[`${a}–${b===1866?b:b-1}, ${of(sides.atlantic)}`,number(n)])])
  if(kind==='grid')return table(['',...figure.cols.map(c=>century(c,true))],rows.map(r=>[of(r.name),...r.cells.map(c=>Array.isArray(c)?c.map(number).join('–'):number(c))]))
  if(kind==='hundred')return table(['',t('Died of 100','Tote von 100')],figure.groups.map(g=>[of(g.name),g.dead===null?t('unknown','unbekannt'):(g.more?'> ':'')+g.dead]))
  if(kind==='shares')return table(['',...figure.keys.map(of)],rows.map(r=>[of(r.name),...(r.share===null?['?','?']:[String(r.share),String(100-r.share)])]))
  if(kind==='lanes'){const el=table([t('Year','Jahr'),''],rows.map(([year,,words])=>[String(year),of(words)]));el.classList.add('stList');return el}
  return null
}
/** What colours and hatching mean, for the charts that need it. */
export function legend(figure){
  const {kind,rows=[],known:sure}=figure,key=(name,words)=>make('span','stKey',make('i',name),words)
  if(kind==='shares')return make('div','stLegend',key('men',of(figure.keys[0])),key('women',of(figure.keys[1])))
  if(kind==='hundred')return make('div','stLegend',key('dead',t('died at sea','auf See gestorben')),key('alive',t('reached the coast','erreichte die Küste')),key('empty',t('unknown','unbekannt')))
  if(!['bars','grid','years','columns','map'].includes(kind))return null
  const used=kind==='map'?Object.keys(sides):kind==='years'?['atlantic','islamic'].filter(s=>figure[s]):[...new Set(rows.map(r=>r.side))].filter(s=>sides[s])
  const spans=rows.some(r=>r.high||r.cells?.some(Array.isArray))||kind==='years'&&figure.atlantic
  const own=kind==='bars'||kind==='years'?{count:kind==='bars'?rows.some(r=>r.counted):!!figure.atlantic,estimate:kind==='bars'?rows.some(r=>!r.counted||r.low>r.counted):true}:{count:sure!=='estimate',estimate:sure!=='count'}
  return make('div','stLegend',...(used.length>1?used.map(s=>key(s,of(sides[s]))):[]),...(kind==='map'?[]:[own.count&&key('solid',t('counted from lists','aus Listen gezählt')),own.estimate&&key('hatched',t('estimate','Schätzung')),spans&&key('span',t('from low to high estimate','von niedriger bis hoher Schätzung'))]))
}
