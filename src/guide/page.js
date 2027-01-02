import {createElement,ArrowLeft,ArrowRight,Check,Shuffle,SlidersHorizontal} from 'lucide'
import {languageButton,onLanguage} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {locate} from '../files.js'
import {leaving} from '../trail.js'
import {links} from '../links.js'
import {hasPro} from '../pro.js'
import {button,make,of,t} from '../biology/parts.js'
import {ages,likes,times} from './stops.js'
import {minutesOf,planTour,readAnswers,taskOf,writeAnswers} from './plan.js'
import {lastTour,onTour} from './tour.js'
import './guide.css'

// The guide for first visitors: three questions, then a tour through Orbiseum. The answers stand in the address and fill a ticket.
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const picture=(file,name='')=>Object.assign(new Image(),{alt:'',loading:'lazy',decoding:'async',src:locate('./'+file),className:name})
// Models and animals are cut out and may not lose an edge.
const cut=file=>/^(ships\/models|biology\/animals|inventions\/models|everyday|battles\/tables)\//.test(file)
const count=n=>n===1?t('1 stop','1 Station'):t(`${n} stops`,`${n} Stationen`)

export function createGuide(leave){
  const el=make('dialog')
  el.id='guide'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','gdPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header);languageButton(header)
  // answers: what is ticked. planned: the tour is shown instead of the questions.
  let answers={likes:[],time:30,age:'adults',mix:0},planned=false

  const tell=()=>el.dispatchEvent(new CustomEvent('guidechange',{detail:planned?writeAnswers(answers):''}))
  function show(next,plan){
    answers=next
    planned=plan
    render()
    tell()
    page.scrollTo(0,0)
    page.querySelector('h2').focus({preventScroll:true})
  }
  const turn=(next,plan)=>{leaving();show(next,plan)}

  // The ticket says what was chosen.
  function ticket(...parts){
    const field=(name,value)=>make('div','',make('dt','',name),make('dd','',value)),{likes:own,time,age}=answers
    return make('div','gdTicket',make('p','gdAdmit',make('span','','Orbiseum'),t('Ticket for one tour','Eintrittskarte für eine Tour')),
      make('dl','',
        field(t('To see','Zu sehen'),own.length?likes.filter(l=>own.includes(l.id)).map(l=>of(l.name)).join(', '):t('A bit of everything','Von allem etwas')),
        field(t('Time','Zeit'),of(times.find(([n])=>n===time)[1])),
        field(t('For','Für'),of(ages.find(a=>a.id===age).name))),
      make('div','gdStub',...parts))
  }
  function questions(){
    const title=make('h2','',t('What would you like to see?','Was möchten Sie sehen?')),was=lastTour(),old=was&&readAnswers('?'+was.query)
    title.tabIndex=-1
    const form=make('form','gdAsk'),side=make('div','gdSide')
    const go=()=>button('primary',()=>turn({...answers,mix:0},true),t('Show my tour','Meine Tour zeigen'),createElement(ArrowRight))
    const fill=()=>side.replaceChildren(ticket(go()))
    const choice=(type,name,value,checked,change,...parts)=>{
      const input=Object.assign(make('input'),{type,name,value,checked})
      input.onchange=()=>{change(input);fill()}
      return make('label','',input,...parts)
    }
    const asked=(name,legend,hint,...parts)=>make('fieldset',name,make('legend','',legend),hint&&make('p','',hint),make('div','',...parts))
    form.append(
      asked('gdLikes',t('What interests you?','Was interessiert Sie?'),t('As many as you like. If you choose none, you get a bit of everything.','So viel Sie mögen. Ohne Auswahl gibt es von allem etwas.'),
        ...likes.map(l=>choice('checkbox','likes',l.id,answers.likes.includes(l.id),i=>{answers.likes=likes.map(x=>x.id).filter(id=>id===l.id?i.checked:answers.likes.includes(id))},picture(l.image),make('span','',of(l.name)),createElement(Check)))),
      asked('gdRow gdTime',t('How much time do you have?','Wie viel Zeit haben Sie?'),'',...times.map(([n,name])=>choice('radio','time',n,answers.time===n,()=>{answers.time=n},make('span','',of(name))))),
      asked('gdRow',t('Who is coming along?','Wer kommt mit?'),'',...ages.map(a=>choice('radio','age',a.id,answers.age===a.id,()=>{answers.age=a.id},make('span','',make('strong','',of(a.name)),make('small','',of(a.note)))))))
    form.onsubmit=e=>{e.preventDefault();turn({...answers,mix:0},true)}
    fill()
    const tour=old&&planTour(old,hasPro()),seen=tour&&tour.filter(s=>was.seen.includes(s.to)).length
    page.replaceChildren(make('div','gdWrap',
      make('div','gdHead',title,make('p','',t('Three questions, then a tour made for you. Your answers stay on this device.','Drei Fragen, dann eine Tour nur für Sie. Ihre Antworten bleiben auf diesem Gerät.')),
        seen>0&&seen<tour.length&&link('gdLast',links.guide+'?'+was.query,t(`Go on with your last tour: ${seen} of ${tour.length} stops seen`,`Ihre letzte Tour fortsetzen: ${seen} von ${tour.length} Stationen gesehen`),createElement(ArrowRight))),
      make('div','gdDesk',form,side)))
  }
  function plan(){
    const query=writeAnswers(answers),tour=planTour(answers,hasPro()),was=lastTour(),mine=was?.query===query?was:null
    const seen=tour.map(s=>!!mine?.seen.includes(s.to)),many=seen.filter(Boolean).length,done=many===tour.length,next=seen.indexOf(false)
    const begin=at=>import('./bar.js').then(m=>m.startTour(query,at))
    const title=make('h2','',done?t('You have seen it all','Sie haben alles gesehen'):t('Your tour','Ihre Tour'))
    title.tabIndex=-1
    const own=likes.filter(l=>answers.likes.includes(l.id)),on=(own.length?own:likes.filter(l=>['castles','science','journeys'].includes(l.id))).slice(0,3)
    const other=button(done?'primary':'gdPlain',()=>turn({...answers,mix:(answers.mix+1)%100},true),createElement(Shuffle),done?t('Another tour','Eine andere Tour'):t('Other stops','Andere Stationen'))
    page.replaceChildren(make('div','gdWrap',
      make('div','gdHead',title,make('p','',done?t('That was your tour. Here is where you can go on.','Das war Ihre Tour. Hier geht es weiter.'):t(`${count(tour.length)}, about ${minutesOf(tour)} minutes. A bar at the bottom leads you from one to the next. Look around as long as you like.`,`${count(tour.length)}, etwa ${minutesOf(tour)} Minuten. Eine Leiste am unteren Rand führt Sie von einer zur nächsten. Sehen Sie sich um, so lange Sie mögen.`)),
        done&&make('ul','gdOn',[...on.map(l=>l.more),[['Guided stories','Geführte Geschichten'],links.start+'?stories'],[['Quiz of the day','Quiz des Tages'],links.quiz]].map(([name,to])=>make('li','',link('',to,of(name),createElement(ArrowRight)))))),
      make('div','gdDesk',
        make('ol','gdStops',tour.map((s,i)=>{
          const go=button(seen[i]?'seen':'',()=>begin(i),picture(s.image,cut(s.image)?'cut':''),make('span','gdWhat',make('strong','',of(s.name)),make('span','',of(taskOf(s,answers.age))),make('small','',t(`about ${s.minutes} minutes`,`etwa ${s.minutes} Minuten`),seen[i]&&t(', seen',', gesehen'))))
          return make('li',seen[i]?'seen':'',make('b','',seen[i]?createElement(Check):String(i+1)),go)
        })),
        make('div','gdSide',ticket(!done&&button('primary',()=>begin(next),many?t('Go on','Weiter'):t('Start the tour','Tour beginnen'),createElement(ArrowRight)),other,button('gdPlain',()=>turn({...answers},false),createElement(SlidersHorizontal),t('Change my answers','Antworten ändern')))))))
  }
  function render(){
    heading.textContent=t('Guide for your first visit','Wegweiser für den ersten Besuch')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    planned?plan():questions()
  }
  onLanguage(()=>{if(el.open)render()})
  el.place=()=>{const was=answers,shown=planned;return ()=>{answers=was;planned=shown;render();tell()}}
  /** Opens #guide with the questions, or with ?time=30&for=kids&likes=art,nature the tour for these answers. In the middle of a tour it opens that one. */
  el.start=address=>{
    const was=lastTour(),given=readAnswers(address)||onTour()&&was&&readAnswers('?'+was.query)
    if(!el.open)el.showModal()
    show(given||{...was&&readAnswers('?'+was.query)||answers,mix:0},!!given)
  }
  return el
}
