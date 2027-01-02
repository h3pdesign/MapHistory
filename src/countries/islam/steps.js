import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'

// What the four things to use in this museum share: a stage on the left, words and steps beside it. The looks are those of the Egyptian bench and the guide to inscriptions.
const SVG='http://www.w3.org/2000/svg'
export const drawing=(name,viewBox,words='')=>{
  const svg=document.createElementNS(SVG,'svg')
  for(const [key,value] of Object.entries({class:name,viewBox,role:'img'}))svg.setAttribute(key,value)
  svg.innerHTML=words
  return svg
}
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
export const button2=(action,...parts)=>button('cmLink',action,...parts)
/** A slider with its name and value. say(value) makes the words behind it. */
export function slider(name,{min,max,step=1,value},say,moved){
  const input=Object.assign(make('input'),{type:'range',min,max,step,value}),out=make('output')
  const show=()=>{const words=say(+input.value);out.textContent=words;input.setAttribute('aria-valuetext',words);input.style.setProperty('--pct',(input.value-min)/(max-min)*100+'%')}
  input.oninput=()=>{show();moved(+input.value)}
  show()
  const el=make('label','isSlide',make('span','',name),out,input)
  return {el,set(next){input.value=next;show()},get value(){return +input.value}}
}
/** A row of buttons of which one is pressed. choices: [value, words]. */
export function pick(name,choices,chosen,picked){
  const el=make('div','isPick',choices.map(([value,words])=>{const b=button('',()=>{set(value);picked(value)},of(words));b.dataset.value=value;return b}))
  const set=value=>[...el.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===String(value))))
  el.setAttribute('role','group');el.setAttribute('aria-label',name);set(chosen)
  return {el,set}
}
/** Steps to go through: each has year, title, text and parts. show(step, n) changes the stage. */
export function walk(steps,stage,show,note){
  let at=0
  const no=make('span','gdNo'),title=make('h3'),text=make('p'),parts=make('ol','bnParts'),said=make('div','gdSaid',no,title,text,parts)
  said.setAttribute('aria-live','polite')
  const dots=make('div','gdDots',steps.map((s,i)=>Object.assign(button('',()=>go(i),String(i+1)),{title:of(s.title),ariaLabel:of(s.title)})))
  const back=button2(()=>go(at-1),createElement(ArrowLeft),t('Back','Zurück')),next=button('cmLink gdNext',()=>go(at+1),t('Next','Weiter'),createElement(ArrowRight))
  function go(i){
    at=i
    const s=steps[i]
    no.textContent=of(s.year);title.textContent=of(s.title);text.textContent=of(s.text)
    parts.replaceChildren(...(s.parts||[]).map(words=>make('li','',of(words))));parts.hidden=!s.parts
    ;[...dots.children].forEach((dot,n)=>n===i?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'))
    back.disabled=!i;next.disabled=i===steps.length-1
    show(s,i)
  }
  const el=make('div','bench isBench',make('div','bnStage',stage),make('div','gdStep',said,make('div','gdMoves',back,next),dots,make('p','bnNote',note)))
  go(0)
  return el
}
