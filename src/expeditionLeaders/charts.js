import {language} from '../i18n.js'
import {button,make,of,t} from '../biology/parts.js'

// The charts of the overview of expedition leaders. They are built of HTML, so that names and numbers keep their size on a phone and can be read aloud.
const place=()=>language==='de'?'de-DE':'en-GB'
/** 12,345 and words such as ['about 60,000','etwa 60.000'] alike. */
export const amount=n=>Array.isArray(n)?of(n):typeof n==='number'?n.toLocaleString(place()):n
export const kinds={sea:['By sea','Zur See'],land:['By land','Zu Lande'],river:['On rivers','Auf Flüssen'],polar:['Through ice','Durch das Eis'],air:['Through the air','Durch die Luft']}
const swatch=kind=>Object.assign(make('i','elSwatch'),{style:`--mark:var(--${kind})`})
export const legend=()=>make('p','elLegend',Object.entries(kinds).map(([id,name])=>make('span','',swatch(id),of(name))))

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

/** Journeys by period, each column stacked by the way of travel. periods: [{name,counts:{sea:3,…}}]. */
export function columns(periods){
  const ids=Object.keys(kinds),sum=p=>ids.reduce((s,id)=>s+(p.counts[id]||0),0),most=Math.max(...periods.map(sum))
  const tip=make('p','elTip'),chart=make('div','elColumns',periods.map(p=>{
    const stack=make('span','elStack',ids.filter(id=>p.counts[id]).map(id=>{const part=make('i');part.style.cssText=`height:calc(var(--full)*${p.counts[id]/most});--mark:var(--${id})`;return part}).reverse())
    const words=`${p.name}: ${ids.filter(id=>p.counts[id]).map(id=>of(kinds[id])+' '+p.counts[id]).join(' · ')}`
    const el=button('elColumn',()=>{tip.textContent=words},make('b','',String(sum(p))),stack,make('span','',p.short))
    el.setAttribute('aria-label',words)
    el.onpointerenter=el.onfocus=()=>{tip.textContent=words}
    return el
  }))
  tip.textContent=t('Point at a column for its numbers.','Zeigen Sie auf eine Säule, um ihre Zahlen zu sehen.')
  return make('div','',chart,tip)
}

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
