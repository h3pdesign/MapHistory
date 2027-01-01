import {createElement,ArrowLeft,ArrowRight,FilePlus2,Printer} from 'lucide'
import {language,onLanguage,languageButton} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {app} from '../app.js'
import {locate} from '../files.js'
import {hasPro} from '../pro.js'
import {leaving} from '../trail.js'
import {closeButton} from '../closeDetail.js'
import {links} from '../links.js'
import {button,make,of,t} from '../biology/parts.js'
import {mapOf} from '../paper/map.js'
import {once} from '../paper/data.js'
import codes from './codes.json'
import {course,lessons,loadLesson,periods} from './index.js'
import {mixed,squares} from './sheet.js'
import './lessons.css'

// Lessons for schools: an overview by period, and for each lesson a plan for the teacher beside the sheet for the class.
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const picture=(file,more)=>Object.assign(new Image(),{src:locate('./'+file),alt:'',decoding:'async',...more})
const yearText=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):'')
const years=([from,to])=>{
  const [a,b]=[from,to].map(yearText)
  return from<0&&to<0?-from+t(' to ',' bis ')+b:a+t(' to ',' bis ')+b
}
const ages=([from,to])=>t(`Ages ${from} to ${to}`,`${from} bis ${to} Jahre`)
// A row of an order task is dated by the event that it names, by a year, or not at all.
const dateOf=([,when,label])=>label?of(label):when===undefined?'':yearText(parseInt(when))

export function createLessons(leave){
  const el=make('dialog')
  el.id='lessons'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const page=make('div','lePage')
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header);languageButton(header)
  // Margins of the printed pages, which would hold for the other views too if they stood in lessons.css.
  const margins=make('style')
  document.head.append(margins)
  addEventListener('beforeprint',()=>{margins.textContent=el.open?'@page{margin:13mm 15mm 12mm}':''})

  // state: id of the lesson, empty for the overview, own for the sheet a teacher makes, and whether the sheet shows the answers
  let state={id:'',answers:false},turn=0,shown,own
  const address=({id,answers})=>id?(id==='own'?id:'id='+id)+(answers?'&answers':''):''
  function visit(next){
    leaving()
    enter(next).then(()=>page.scrollTo(0,0))
  }

  function overview(){
    const hero=make('div','leHero',make('div','',make('h2','',t('Lessons for schools','Unterricht für Schulen')),
      make('p','',t('Ready lessons of 45 minutes: a question, a text, places to look at in Orbiseum and a sheet with tasks to print. Each has a plan and the answers for the teacher.','Fertige Stunden zu 45 Minuten: eine Leitfrage, ein Text, Stationen in Orbiseum und ein Arbeitsblatt zum Drucken. Zu jeder gehören ein Ablauf und die Lösungen für die Lehrkraft.')),
      !app&&link('leMake','#lessons?own',createElement(FilePlus2),t('Make your own worksheet','Eigenes Arbeitsblatt erstellen'))))
    const card=l=>make('li','',link('','#lessons?id='+l.id,picture(l.image,{loading:'lazy'}),make('strong','',of(l.name)),make('span','',of(l.ask)),make('small','',years(l.years)+' · '+ages(l.ages))))
    page.replaceChildren(hero,make('div','leAll',periods.map(p=>make('section','',make('h3','',of(p.name)),make('ul','',lessons.filter(l=>l.period===p.id).map(card))))))
  }

  // The plan for the teacher
  function plan({lesson,data}){
    const part=(name,...parts)=>make('section','',make('h3','',name),...parts)
    return make('div','lePlan',make('p','leKicker',t('For the teacher','Für die Lehrkraft')),make('h2','',of(lesson.ask)),
      make('p','leFacts',`${ages(lesson.ages)} · ${t('45 minutes','45 Minuten')}`),
      data.note&&make('p','leNote',of(data.note)),
      part(t('Goals','Ziele'),make('ul','',data.goals.map(g=>make('li','',of(g))))),
      part(t('Stations in Orbiseum','Stationen in Orbiseum'),make('ol','leLook',data.look.map(({to,flat,name,do:task})=>make('li','',link('',hasPro()?to:flat||to,of(name),createElement(ArrowRight)),make('span','',of(task)))))),
      part(t('Course','Ablauf'),make('ol','leCourse',course.map(([minutes,name,text])=>make('li','',make('b','',minutes+'′'),make('span','',make('strong','',of(name)+'. '),of(text)))))),
      part(t('To finish','Zum Schluss'),make('p','leAsk',of(data.end.ask)),make('p','',of(data.end.hint))))
  }

  // The sheet for the class. With answers it is the copy of the teacher.
  const lines=(many,answer)=>state.answers?make('p','leAnswer',of(answer)):make('div','leLines',Array.from({length:many},()=>make('i')))
  const blank=(text,wide)=>make('b','leBlank'+(wide?' leWide':''),state.answers?String(text):'')
  const asks={
    order:['Put the events in the right order.','Bringe die Ereignisse in die richtige Reihenfolge.'],
    match:['Which explanation belongs to which word? Write the right letter on the line.','Welche Erklärung gehört zu welchem Wort? Schreibe den richtigen Buchstaben auf die Linie.'],
    truth:['True or false? Tick and give the reason.','Richtig oder falsch? Kreuze an und begründe.']}
  const field=(name,wide)=>make('span',wide?'leWide':'',name)
  const kinds={
    order:({rows},{lesson})=>make('ul','leOrder',mixed(rows,lesson.id).map(row=>make('li','',blank(rows.indexOf(row)+1),make('span','',of(row[0]),state.answers&&dateOf(row)&&make('em','',' '+dateOf(row)))))),
    match:(task,{data,lesson})=>{
      const meanings=mixed(data.words,lesson.id),letter=i=>String.fromCharCode(65+i)
      return make('div','leMatch',make('ul','',data.words.map(w=>make('li','',blank(letter(meanings.indexOf(w))),of(w[0])))),make('ul','',meanings.map((w,i)=>make('li','',make('b','',letter(i)),make('span','',of(w[1]))))))
    },
    map({points,answer},{lesson,rings}){
      const figure=make('div','leMap')
      figure.innerHTML=mapOf(rings,points.map(([,lon,lat],i)=>({lon,lat,label:i+1})))
      return make('div','leWhere',figure,make('div','',make('ul','leOrder',mixed(points,lesson.id).map(p=>make('li','',blank(points.indexOf(p)+1),make('span','',of(p[0]))))),answer&&state.answers&&make('p','leAnswer',of(answer))))
    },
    truth({rows,say=[['true','false'],['richtig','falsch']]}){
      const words=say[language==='de'?1:0]
      return make('ul','leTruth',rows.map(([text,right,why])=>make('li','',make('span','',of(text)),make('div','',words.map((word,i)=>make('span','leTick'+(state.answers&&right===!i?' leRight':''),make('i'),word))),state.answers?make('p','leAnswer',of(why)):make('div','leLines',make('i')))))
    },
    answers:({rows})=>make('ul','leRows',rows.map(([name,answer])=>make('li','',make('strong','',of(name)),state.answers?make('p','leAnswer',of(answer)):make('div','leLines',make('i'),make('i'))))),
    open:({lines:many,answer,quote})=>[quote&&make('blockquote','',of(quote[0]),make('cite','',of(quote[1]))),lines(many,answer)],
    draw:({answer})=>state.answers?make('p','leAnswer',of(answer)):make('div','leDraw')}
  function sheet(all){
    const {lesson,data}=all,p=data.picture,credit=Array.isArray(p.credit)?of(p.credit):p.credit
    const code=make('div','leCode')
    code.innerHTML=`<svg viewBox="-1 -1 ${codes[lesson.id][0]+2} ${codes[lesson.id][0]+2}" aria-hidden="true"><path d="${squares(...codes[lesson.id])}"/></svg>`
    return make('article','leSheet',
      state.answers?make('p','leFields leTeacher',t('Answers, for the teacher','Lösungen, für die Lehrkraft')):make('div','leFields',field(t('Name','Name'),true),field(t('Class','Klasse')),field(t('Date','Datum'))),
      make('p','leKicker',of(periods.find(x=>x.id===lesson.period).name)+' · '+years(lesson.years)),make('h2','',of(lesson.name)),make('p','leAsk',of(lesson.ask)),
      make('div','leStory',make('figure',p.h>p.w*1.1?'leTall':'',picture(p.file,{width:p.w,height:p.h,alt:of(p.name)}),make('figcaption','',of(p.name).replace(/\.$/,'')+'. ',make('small','',credit))),data.story.map(s=>make('p','',of(s)))),
      data.tasks.map((task,i)=>make('section','leTask',make('h3','',make('b','',i+1),make('span','',of(task.ask||asks[task.kind]))),kinds[task.kind](task,all))),
      make('footer','',code,make('p','',t('Look for yourself: scan the code or open','Sieh selbst nach: Scanne den Code oder öffne'),make('strong','',' orbiseum.com/#lessons?id='+lesson.id))))
  }
  function tools(){
    const kind=make('div','leKinds',[[false,'Worksheet','Arbeitsblatt'],[true,'With answers','Mit Lösungen']].map(([answers,...words])=>{
      const b=button('',()=>{state={...state,answers};print()},of(words))
      b.setAttribute('aria-pressed',String(answers===state.answers))
      return b
    }))
    kind.setAttribute('role','group')
    kind.setAttribute('aria-label',t('Copy','Fassung'))
    return make('div','leTools',kind,make('span','spacer'),
      app?make('small','',t('To print, open orbiseum.com in a browser.','Zum Drucken orbiseum.com im Browser öffnen.')):Object.assign(button('lePrint',()=>window.print(),createElement(Printer),make('span','',t('Print','Drucken'))),{ariaLabel:t('Print','Drucken')}))
  }

  /** Draws what is loaded, again when the language changes. */
  function print(){
    heading.textContent=t('Lessons for schools','Unterricht für Schulen')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    el.dispatchEvent(new CustomEvent('lessonchange',{detail:address(state)}))
    if(!state.id)return overview()
    if(state.id==='own'){
      page.replaceChildren(make('div','leOne leMade',own.panel,make('div','leDesk',tools(),own.paper)))
      return own.draw()
    }
    if(!shown)return
    const at=lessons.indexOf(shown.lesson),next=lessons[at+1]
    page.replaceChildren(make('div','leOne',plan(shown),make('div','leDesk',tools(),sheet(shown),next&&link('leNext','#lessons?id='+next.id,make('small','',t('Next lesson','Nächste Stunde')),of(next.name),createElement(ArrowRight)))))
    page.firstChild.classList.toggle('leAnswers',state.answers)
  }
  async function enter(next){
    const mine=++turn,lesson=lessons.find(l=>l.id===next.id)
    const made=next.id==='own'&&!app
    state={id:made?'own':lesson?.id||'',answers:(made||!!lesson)&&!!next.answers}
    if(!lesson&&!made)return print()
    page.setAttribute('aria-busy','true')
    try{
      if(made){
        own??=(await import('./maker.js')).maker({kinds,field,answers:()=>state.answers})
        if(mine===turn){print();own.open()}
        return
      }
      const [data,rings]=await Promise.all([loadLesson(lesson),once('land')])
      if(mine!==turn)return
      shown={lesson,data,rings}
      print()
    }catch(error){
      if(mine!==turn)return
      console.error(error)
      page.replaceChildren(make('div','leFailed',make('p','',t('The lesson could not be loaded.','Die Stunde konnte nicht geladen werden.')),button('primary',()=>enter(state),t('Try again','Noch einmal versuchen'))))
    }finally{if(mine===turn)page.removeAttribute('aria-busy')}
  }
  page.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#lessons"]')
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    const asked=new URLSearchParams(a.hash.split('?')[1])
    visit({id:asked.has('own')?'own':asked.get('id')})
  })
  closeButton({name:'lessons',view:el,watch:[page],open:()=>state.id&&'lesson',close:()=>visit({id:''})})
  onLanguage(()=>print())
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #lessons, with ?id=rome a lesson and with &answers its answers. ?own is the sheet a teacher makes. */
  el.start=async link=>{
    const asked=new URLSearchParams(link.split('?')[1])
    if(!el.open)el.showModal()
    await enter({id:asked.has('own')?'own':asked.get('id'),answers:asked.has('answers')})
    page.scrollTo(0,0)
  }
  return el
}
