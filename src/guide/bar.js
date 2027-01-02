import {createElement,ArrowLeft,ArrowRight,X} from 'lucide'
import {language,onLanguage} from '../i18n.js'
import {button,make,of,t} from '../biology/parts.js'
import {links,openLink} from '../links.js'
import {hasPro} from '../pro.js'
import {planTour,readAnswers,taskOf} from './plan.js'
import {keepTour,lastTour,onTour,setOnTour} from './tour.js'
import './bar.css'

// The bar along a tour of the guide: the present stop, what to do there and the way to the next. It lies below the views, which give way to it.
const el=make('div','tourBar'),root=document.documentElement,page=query=>links.guide+'?'+query
el.popover='manual'
el.setAttribute('role','region')
// steps: which stop stands at which step of the browser's history.
const steps=new Map()
let tour=null,stops=[],answers

// A view is a modal dialog, and only what is inside it can be used, so the bar moves into the one on top. The start page and the guide need none.
function settle(){
  const open=[...document.querySelectorAll('dialog.view[open],.inventionGallery[open],.ordersOverview[open]')],host=open.at(-1)||document.body
  const shown=!!tour&&!open.some(v=>['start','guide'].includes(v.id))
  root.classList.toggle('guided',shown)
  if(!shown)return el.remove()
  if(el.parentElement===host)return
  const held=el.contains(document.activeElement)&&document.activeElement
  host.append(el)
  el.showPopover()
  if(held)held.focus({preventScroll:true})
}
function draw(){
  if(!tour)return
  const {at}=tour,stop=stops[at],last=at===stops.length-1,named=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}
  el.setAttribute('aria-label',t('Your tour','Ihre Tour'))
  const back=named(button('gbBack',()=>visitStop(at-1),createElement(ArrowLeft)),t('Previous stop','Vorige Station'))
  back.disabled=!at
  const words=make('div','gbWords',make('strong','',make('span','',`${at+1}/${stops.length}`),of(stop.name)),make('p','',of(taskOf(stop,answers.age))))
  words.setAttribute('aria-live','polite')
  el.replaceChildren(words,make('div','gbWays',back,
    last?button('gbNext',()=>openLink(page(tour.query)),t('To the end','Zum Schluss'),createElement(ArrowRight)):button('gbNext',()=>visitStop(at+1),t('Next stop','Nächste Station'),createElement(ArrowRight)),
    named(button('gbClose',endTour,createElement(X)),t('End the tour','Tour beenden'))))
}
function arrive(at){
  tour.at=at
  const {to}=stops[at]
  if(!tour.seen.includes(to))tour.seen.push(to)
  keepTour(tour)
  draw()
}
function visitStop(at){
  arrive(at)
  openLink(stops[at].to)
  steps.set(history.state?.step,at)
}
export function endTour(){
  tour=null
  setOnTour(false)
  watch.disconnect()
  settle()
}
const watch=new MutationObserver(settle)
function begin(was){
  answers=readAnswers('?'+was.query)
  stops=answers?planTour(answers,hasPro()):[]
  if(!stops.length)return false
  steps.clear()
  tour={...was,at:Math.min(Math.max(0,was.at),stops.length-1)}
  setOnTour(true)
  watch.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
  return true
}
/** Starts or continues the tour of these answers at a stop. */
export function startTour(query,at){
  const was=lastTour()
  if(begin({query,at,seen:was?.query===query?was.seen:[]}))visitStop(tour.at)
}
/** After a reload the bar comes back. */
export function resumeTour(){
  const was=onTour()&&lastTour()
  if(!was||!begin(was))return
  draw()
  settle()
}
// Whoever comes back to a stop with the back button finds its words in the bar again.
addEventListener('popstate',({state})=>{
  const at=steps.get(state?.step)
  if(tour&&at<stops.length&&at!==tour.at)arrive(at)
})
onLanguage(draw)
