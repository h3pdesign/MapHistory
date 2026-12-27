import {make,of,t} from '../biology/parts.js'
import {language} from '../i18n.js'
import {advance,celsius,cold,places,retreat,steps,wings} from './minard.js'

// Minard's chart, drawn from the numbers: the width of the band is the number of men, 1 mm of his for 10,000.
const W=1000,H=520,X=lon=>40+(lon-23.8)*65.5,Y=lat=>300-(lat-54.9)*120,wide=men=>Math.max(1.4,men/4600)
const number=men=>men.toLocaleString(language==='de'?'de-DE':'en-GB')
const at=([lon,lat])=>[X(lon),Y(lat)]
/** The part of a way up to a day, its last point in between. */
export function until(way,day){
  const done=way.filter(p=>p[3]<=day),next=way[done.length]
  if(!done.length)return []
  const last=done.at(-1)
  if(next&&day>last[3]){const f=(day-last[3])/(next[3]-last[3]);done.push(next.map((v,i)=>i===2?last[2]:last[i]+(v-last[i])*f))}
  return done
}
/** One band: every piece as wide as the men who marched it, with round joints. */
function band(way,name){
  return way.slice(1).map((to,i)=>{const [x,y]=at(way[i]),[a,b]=at(to);return `<line class="${name}" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${a.toFixed(1)}" y2="${b.toFixed(1)}" stroke-width="${wide(to[2]).toFixed(1)}"/>`}).join('')
}
/** The chart up to a day, as the inside of an svg. */
export function chart(day=999,{words=true}={}){
  const lines=(way,name)=>band(until(way,day),name)
  const end=day>117?until(retreat,day).at(-1):until(advance,day).at(-1),[x,y]=at(end||advance[0])
  // As on Minard's sheet: freezing point on top, the colder the lower.
  const down=r=>429-r*2.1
  const frost=day>117?cold.filter(([lon])=>until(retreat,day).some(p=>p[0]<=lon+.6)):[]
  const text=(cls,x,y,words)=>`<text class="${cls}" x="${x}" y="${y}">${words}</text>`
  return `<g class="nmIdle">${band(advance,'out')}${wings.map(w=>band(w.out,'out')).join('')}</g>`
    +wings.map(w=>lines(w.out,'out')).join('')+lines(advance,'out')+wings.map(w=>lines(w.back,'back')).join('')+lines(retreat,'back')
    +(words?places.map(([lon,lat,name])=>text('town',X(lon),Y(lat)-(lat>54.9?26:-18),of(name))).join(''):'')
    +(frost.length&&words?`<path class="cold" d="M${frost.map(([lon,r])=>X(lon).toFixed(1)+' '+down(r).toFixed(1)).join('L')}"/>`+frost.map(([lon,r,en,de],i)=>`<circle class="cold" cx="${X(lon)}" cy="${down(r)}" r="3"/>`+text('degrees',X(lon),down(r)+([33.2,29.2,27.2].includes(lon)?-10:16),`${celsius(r)}°${lon>30||lon===28.5||lon===25.3?' · '+t(en,de):''}`)).join(''):'')
    +(day<900?`<circle class="now" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/>`:'')
}
const svg=(inside,label)=>{const box=make('div');box.innerHTML=`<svg class="nmChart" viewBox="0 60 ${W} 460" role="img" aria-label="${label}">${inside}</svg>`;return box.firstChild}
/** The whole chart as a sheet on the wall. */
export const sheet=()=>make('span','nmSheet',svg(chart(999,{words:false}),t('The march on Moscow','Der Marsch nach Moskau')))
/** The chart to go through in steps, and what each step tells. link makes a link of its piece. Gives back {show,told,keys,dispose}. */
export function marchPage({link,button,arrows:[Left,Right],from=0}){
  let now=0,frame,day=steps[0].day
  const drawing=svg('',t('The march on Moscow after Minard: the band is as wide as the army is large.','Der Marsch nach Moskau nach Minard: Das Band ist so breit, wie die Armee groß ist.')),men=make('p','nmMen'),told=make('div','nmStep'),list=make('ol','nmSteps')
  told.setAttribute('aria-live','polite')
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  const back=Object.assign(button('icon',()=>go(now-1),Left()),{ariaLabel:t('Back one step','Einen Schritt zurück')}),on=button('nmNext',()=>go(now===steps.length-1?0:now+1)),dots=make('span','nmDots')
  // On a phone the chart is wider than the screen and follows the army.
  const slide=make('div','nmSlide',drawing)
  function draw(){
    drawing.innerHTML=chart(day)
    const spare=slide.scrollWidth-slide.clientWidth
    if(spare>4)slide.scrollLeft=drawing.querySelector('.now').cx.baseVal.value/W*slide.scrollWidth-slide.clientWidth/2
  }
  function go(n){
    if(n<0||n>=steps.length)return
    now=n
    const step=steps[n],from=day,start=performance.now(),far=step.day-from
    men.replaceChildren(make('b','',number(step.men)),' '+t('men','Mann'),make('small','',of(step.date)))
    told.replaceChildren(make('h3','',of(step.title)),make('p','',of(step.text)),make('div','nmLinks',...step.links.map(link)))
    dots.textContent=`${n+1} / ${steps.length}`;back.disabled=!n
    on.replaceChildren(n===steps.length-1?t('From the beginning','Von vorn'):t('Next','Weiter'),Right())
    list.querySelectorAll('button').forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
    cancelAnimationFrame(frame)
    if(calm||far<=0){day=step.day;return draw()}
    const tick=time=>{const f=Math.min(1,Math.max(0,(time-start)/1100));day=from+far*f;draw();if(f<1)frame=requestAnimationFrame(tick)}
    frame=requestAnimationFrame(tick)
  }
  list.append(...steps.map((step,i)=>make('li','',button('',()=>go(i),make('small','',of(step.date)),make('span','',of(step.title)),make('b','',number(step.men))))))
  go(steps[from]?from:0);draw()
  return {show:make('div','nmMarch',men,slide,make('div','nmKeys',back,dots,on)),told:[told,list],dispose(){cancelAnimationFrame(frame)}}
}
