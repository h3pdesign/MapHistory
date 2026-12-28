import {language} from '../i18n.js'
import {button,make,of,t} from '../biology/parts.js'

// The charts of the overview of expedition leaders. They are built of HTML, so that names and numbers keep their size on a phone and can be read aloud.
const place=()=>language==='de'?'de-DE':'en-GB'
/** 12,345 and words such as ['about 60,000','etwa 60.000'] alike. */
export const amount=n=>Array.isArray(n)?of(n):typeof n==='number'?n.toLocaleString(place()):n
export const kinds={sea:['By sea','Zur See'],land:['By land','Zu Lande'],river:['On rivers','Auf Flüssen'],polar:['Through ice','Durch das Eis'],air:['Through the air','Durch die Luft']}

/** A chart with its title. text tells what is counted. */
export const panel=(title,text,...parts)=>make('section','elPanel',make('h3','',title),text&&make('p','elAside',text),...parts)

/** Lying bars. rows: [{name,value,words,note,kind,open}]. kind gives the colour of a way of travel. */
export function bars(rows){
  const most=Math.max(...rows.map(r=>r.value))
  return make('ul','elBars',rows.map(r=>{
    const mark=make('i');mark.style.width=r.value/most*100+'%'
    if(r.kind)mark.style.setProperty('--mark',`var(--${r.kind})`)
    const inside=[make('span','elName',r.name,r.note&&make('small','',r.note)),make('b','',r.words||amount(r.value)),make('span','elTrack',mark)]
    return make('li','',r.open?button('',r.open,...inside):make('div','',...inside))
  }))
}

/** Of those who set out, how many came back. rows: [{name,year,out,back,open}]. */
export const returned=rows=>make('ul','elBars elReturned',rows.map(({name,year,out,back,open})=>{
  const home=make('i','elBack'),lost=make('i','elLost')
  home.style.flexGrow=back;lost.style.flexGrow=out-back
  return make('li','',button('',open,make('span','elName',name,make('small','',year)),make('b','',t(`${amount(back)} of ${amount(out)}`,`${amount(back)} von ${amount(out)}`)),make('span','elTrack',back>0&&home,out>back&&lost)))
}))

/** A row of buttons of which one is chosen. options: [[value,words]]. */
export function choices(options,now,label,pick){
  const row=make('div','elChoices',options.map(([value,words])=>{
    const el=button('',()=>{for(const b of row.children)b.setAttribute('aria-pressed',b===el);pick(value)},words)
    el.setAttribute('aria-pressed',value===now)
    return el
  }))
  row.setAttribute('role','group');row.setAttribute('aria-label',label)
  return row
}

/** Areas as large as their values, set side by side as near to squares as they go (Bruls, Huizing, van Wijk). Returns [x,y,width,height] in per cent of a field of the given shape. */
export function squares(values,shape){
  const total=values.reduce((a,b)=>a+b),out=[]
  let x=0,y=0,w=shape,h=1,left=values.map(v=>v/total*shape)
  const worst=(row,side)=>{const s=row.reduce((a,b)=>a+b),d=s/side;return Math.max(...row.map(v=>Math.max(d*d/v,v/(d*d))))}
  while(left.length){
    const side=Math.min(w,h)
    let n=1
    while(n<left.length&&worst(left.slice(0,n+1),side)<=worst(left.slice(0,n),side))n++
    const row=left.slice(0,n),deep=row.reduce((a,b)=>a+b)/side
    let along=0
    for(const v of row){const long=v/deep;out.push(w>=h?[x,y+along,deep,long]:[x+along,y,long,deep]);along+=long}
    if(w>=h){x+=deep;w-=deep}else{y+=deep;h-=deep}
    left=left.slice(n)
  }
  return out.map(([a,b,c,d])=>[a/shape*100,b*100,c/shape*100,d*100])
}
/** Shares of one store as areas. What is too small for its name stands below in words. rows: [{name,value}], the largest first. */
export function tiles(rows,unit){
  const sorted=rows.toSorted((a,b)=>b.value-a.value),shape=innerWidth<620?1.15:1.7,places=squares(sorted.map(r=>r.value),shape),small=[]
  const el=make('div','elTiles',sorted.map(({name,value},i)=>{
    const [x,y,w,h]=places[i],fits=w>17&&h>(shape<1.5?18:14),tile=make('div',fits?'':'elSmall',fits&&make('span','',name),fits&&make('b','',amount(value)))
    if(!fits)small.push(name+' '+amount(value))
    tile.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%;--deep:${Math.min(i*7,35)}%`
    tile.title=`${name}: ${amount(value)} ${unit}`
    return tile
  }))
  el.style.aspectRatio=shape
  return make('div','',el,small.length>0&&make('p','elAside',t('The small ones: ','Die kleinen: ')+small.join(' · ')))
}

/** A dot for each. rows: [{name,note,value,what,open}]. */
export const crowded=rows=>make('ul','elBars elDots',rows.map(({name,note,value,what,open})=>{
  const dots=make('span','elTrack',Array.from({length:value},()=>make('i')))
  return make('li','',button('',open,make('span','elName',name,make('small','',note)),make('b','',amount(value)+' '+what),dots))
}))

/** One small figure for each person, up to 450. The rest of the numbers stay words. */
export function crowd({out,back,lost}){
  const gone=lost??(back===undefined?0:out-back),home=back??(lost===undefined?0:out-lost),known=back!==undefined||lost!==undefined
  const wide=Math.min(out,40),el=make('div','elCrowd')
  const spot=(i,name)=>`<use href="#elPerson" x="${i%wide*10}" y="${Math.floor(i/wide)*18}" class="${name}"/>`
  let marks=''
  for(let i=0;i<out;i++)marks+=spot(i,!known?'elAny':i<home?'elHome':i<home+gone?'elGone':'elAny')
  el.innerHTML=`<svg viewBox="0 0 ${wide*10} ${Math.ceil(out/wide)*18}" style="max-width:${Math.min(720,wide*(out<12?34:18))}px" role="img"><defs><symbol id="elPerson" width="10" height="18" viewBox="0 0 10 18"><circle cx="5" cy="3.4" r="2.3"/><path d="M1.9 8.6a2.4 2.4 0 0 1 2.4-2.2h1.4a2.4 2.4 0 0 1 2.4 2.2v3.6H7v4.6H3v-4.6H1.9z"/></symbol></defs>${marks}</svg>`
  const parts=known?[[home,'elHome',t('came back','kamen zurück')],[gone,'elGone',t('did not come back','kamen nicht zurück')],[out-home-gone,'elAny',t('left on the way','verließen sie unterwegs')]].filter(([n])=>n>0):[[out,'elAny',t('set out','brachen auf')]]
  el.firstChild.setAttribute('aria-label',parts.map(([n,,words])=>amount(n)+' '+words).join(', '))
  el.append(make('p','elLegend',parts.map(([n,name,words])=>make('span','',make('i','elSwatch '+name),make('b','',amount(n)),' '+words))))
  return el
}
