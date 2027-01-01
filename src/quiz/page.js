import {createElement,ArrowLeft,ArrowRight,ArrowDownUp,Calendar,Castle,Check,Flame,MapPin,Palette,RotateCcw,Share2,Ship,Shuffle,UserRound,X} from 'lucide'
import {language,onLanguage,languageButton} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {app} from '../app.js'
import {fetch,locate} from '../files.js'
import {leaving} from '../trail.js'
import {links} from '../links.js'
import {button,make,of,t} from '../biology/parts.js'
import {addDays,keyOf,readDay} from '../paper/edition.js'
import {mapOf} from '../paper/map.js'
import {isRight,kinds,makeQuiz} from './questions.js'
import {bestOf,dayNumber,isDone,keepRun,mark,marksOf,onMark,opening,streak,validDay} from './store.js'
import './quiz.css'

// The quiz: a challenge of seven questions each day, the same for everyone, and practice by subject. questions.js makes the questions.
const icons={castle:Castle,where:MapPin,when:Calendar,art:Palette,thing:Ship,face:UserRound,order:ArrowDownUp}
const icon=(shape,name='')=>{const el=createElement(shape);if(name)el.setAttribute('class',name);return el}
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const today=()=>keyOf(new Date())
const longDay=(key,more={})=>readDay(key).toLocaleDateString(language==='de'?'de':'en-GB',{day:'numeric',month:'long',...more})
const subject=id=>kinds.find(k=>k.id===id)
const verdict=n=>n===7?t('All seven. The museum bows to you.','Alle sieben. Das Museum verneigt sich.'):n>4?t('Well done, you know your way around.','Gut gemacht, Sie kennen sich aus.'):n>2?t('A solid start. Look up what was new to you.','Ein guter Anfang. Sehen Sie nach, was Ihnen neu war.'):t('A hard day. Every answer below leads to its place in the museum.','Ein schwerer Tag. Jede Antwort unten führt an ihren Ort im Museum.')

let files
const load=()=>files??=Promise.all(['quiz/events','art/art','writers/writers','paper/land'].map(async name=>{
  const response=await fetch(`./${name}.json`,{cache:'no-cache'})
  if(!response.ok)throw Error(name+'.json: '+response.status)
  return response.json()
})).then(([events,art,books,land])=>({quiz:makeQuiz([events,art,books]),land})).catch(error=>{files=undefined;throw error})

export function createQuiz(leave){
  const el=make('dialog')
  el.id='quiz'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','qzPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // One of: {} for the overview; {day,list,at,answer} for the challenge of a day, over when at passes the last question;
  // {practice:true,kind,question,answer,seen,run,right,total,record} to practise. answer is missing until it is given.
  let state={},data,turn=0,choosing=[]
  const question=()=>state.practice?state.question:state.list?.[state.at]

  async function open(next){
    const own=++turn
    page.setAttribute('aria-busy','true')
    try{
      if(!data)data=await load()
      if(own!==turn)return
      state=next.day?{day:next.day,list:data.quiz.daily(dayNumber(next.day)),at:marksOf(next.day).length}:next.practice&&!next.question?{...next,seen:new Set(),run:0,right:0,total:0,question:undefined}:next
      if(state.practice&&!state.question)state.question=data.quiz.any(state.kind,state.seen)
      // Chosen on the start page, where the first question stands too.
      if(next.pick>=0&&next.pick<4&&state.at===0)answer(next.pick,false)
      choosing=[]
      render()
      page.scrollTo(0,0)
      // What was pressed is gone, and the keys 1 to 4 need the focus inside.
      page.querySelector('h2')?.focus({preventScroll:true})
      tell()
    }catch(error){
      if(own!==turn)return
      console.error(error)
      page.replaceChildren(make('div','qzFailed',make('p','',t('The quiz could not be loaded.','Das Quiz konnte nicht geladen werden.')),button('primary',()=>open(next),t('Try again','Noch einmal versuchen'))))
    }finally{if(own===turn)page.removeAttribute('aria-busy')}
  }
  const tell=()=>el.dispatchEvent(new CustomEvent('quizchange',{detail:state.day?'day='+state.day:state.practice?'practise='+(state.kind||'all'):''}))
  const visit=next=>{leaving();return open(next)}

  function answer(value,draw=true){
    const q=question()
    if(!q||state.answer!==undefined)return
    state.answer=value
    const right=isRight(q,value)
    if(state.day)mark(state.day,right)
    else{
      state.total++
      if(right){state.right++;state.run++;if(keepRun(state.kind,state.run))state.record=true}
      else state.run=0
    }
    if(!draw)return
    render()
    const after=page.querySelector('.qzAfter')
    after.querySelector('.qzNext').focus({preventScroll:true})
    after.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  function next(){
    delete state.answer
    choosing=[]
    if(state.day)state.at++
    else state.question=data.quiz.any(state.kind,state.seen)
    render()
    page.scrollTo(0,0)
    page.querySelector('h2')?.focus({preventScroll:true})
  }

  // ---- Overview
  const score=key=>marksOf(key).filter(Boolean).length
  const dots=key=>make('span','qzDots',Array.from({length:7},(_,i)=>{const m=marksOf(key)[i];return make('i',m===undefined?'':m?'yes':'no')}))
  function overview(){
    const now=today(),begun=marksOf(now).length,done=isDone(now),row=streak()
    const go=button('primary qzStart',()=>visit({day:now}),done?t('See your result','Ergebnis ansehen'):begun?t('Go on','Weitermachen'):t('Start','Beginnen'),icon(ArrowRight))
    const title=make('h2','',t('The challenge of the day','Die Aufgabe des Tages'))
    title.tabIndex=-1
    const week=Array.from({length:7},(_,i)=>keyOf(addDays(readDay(now),i-6))).filter(key=>key>=opening)
    const challenge=make('section','qzDaily',
      make('div','',make('small','',longDay(now,{weekday:'long',year:'numeric'})),title,
        make('p','',done?t(`You had ${score(now)} of 7 right. The next one comes at midnight.`,`Sie hatten ${score(now)} von 7 richtig. Um Mitternacht kommt die nächste.`):t('Seven questions through all ages, the same for everyone, new each day.','Sieben Fragen durch alle Zeiten, für alle dieselben und jeden Tag neu.')),
        dots(now),go),
      make('div','qzWeek',
        make('p','qzStreak',icon(Flame),make('b','',String(row)),make('span','',row===1?t('day in a row','Tag in Folge'):t('days in a row','Tage in Folge'))),
        make('p','',t('Finish the challenge on its own day and your row grows.','Lösen Sie die Aufgabe am selben Tag, dann wächst Ihre Serie.')),
        week.length>1&&make('ul','',week.slice(0,-1).reverse().map(key=>{
          const b=button('',()=>visit({day:key}),make('span','',longDay(key,{weekday:'short',month:'short'})),isDone(key)?make('b','',t(`${score(key)} of 7`,`${score(key)} von 7`)):make('em','',marksOf(key).length?t('Go on','Weitermachen'):t('Catch up','Nachholen')))
          return make('li','',b)
        }))))
    const card=(id,shape,name,text)=>{
      const best=bestOf(id)
      return make('li','',button('qzKind',()=>visit({practice:true,kind:id}),icon(shape),make('strong','',name),make('span','',text),make('small','',best?t(`Best run: ${best}`,`Beste Serie: ${best}`):t('Not tried yet','Noch nicht versucht'))))
    }
    page.replaceChildren(make('div','qzWrap',challenge,make('section','qzPractise',make('h2','',t('Practise','Üben')),make('p','',t('As many questions as you like. How many can you get right in a row?','So viele Fragen, wie Sie mögen. Wie viele schaffen Sie hintereinander?')),
      make('ul','',card('',Shuffle,t('A mix of all','Alles gemischt'),t('A bit of everything','Von allem etwas')),kinds.map(k=>card(k.id,icons[k.id],of(k.short),of(k.name)))))))
  }

  // ---- A question
  function picture(q){
    const answered=state.answer!==undefined
    if(q.points||q.at&&!q.image){
      const box=make('div','qzMap')
      box.innerHTML=mapOf(data.land,(q.points||[q.at]).map(([lon,lat],i)=>({lon,lat,label:q.points?i+1:''})),20,300)
      if(q.points)[...box.querySelectorAll('.npMark')].forEach((c,i)=>{
        for(const part of [c,c.nextSibling]){
          if(answered)part.classList.add(i===q.right?'yes':i===state.answer?'no':'rest')
          else part.onclick=()=>answer(i)
        }
      })
      return box
    }
    if(!q.image)return
    const img=Object.assign(new Image(),{alt:t('The picture of the question','Das Bild zur Frage'),decoding:'async'})
    if(q.size){img.width=q.size[0];img.height=q.size[1];img.style.setProperty('--ratio',q.size[0]/q.size[1])}
    if(q.large){img.sizes='(max-width:900px) 92vw, 600px';img.srcset=`${locate(q.image)} ${Math.round(q.size[0]*Math.min(1,800/q.size[0],480/q.size[1]))}w, ${locate(q.large)} ${q.size[0]}w`}
    img.src=locate(q.image)
    return make('div','qzPicture '+q.look,img)
  }
  function options(q){
    const answered=state.answer!==undefined
    return make('ol','qzOptions'+(q.points?' qzPoints':q.kind==='when'?' qzYears':''),q.options.map((o,i)=>{
      const true_=i===q.right,own=i===state.answer
      const b=button(answered?true_?'yes':own?'no':'rest':'',()=>answer(i),make('kbd','',String(i+1)),
        make('span','',make('strong','',q.points&&!answered?t(`Point ${i+1}`,`Punkt ${i+1}`):of(o.name)),o.note&&make('small','',of(o.note))),
        answered&&(true_||own)&&icon(true_?Check:X))
      b.disabled=answered
      if(answered&&(true_||own))b.setAttribute('aria-label',of(o.name)+', '+(true_?t('right answer','richtige Antwort'):t('your answer, wrong','Ihre Antwort, falsch')))
      return make('li','',b)
    }))
  }
  function sorting(q){
    const answered=state.answer!==undefined,shown=answered?q.right:[0,1,2,3]
    const list=make('ol','qzOptions qzOrder',shown.map((i,place)=>{
      const o=q.items[i],at=choosing.indexOf(i),good=answered&&state.answer[place]===i
      const b=button(answered?good?'yes':'no':at>=0?'picked':'',()=>{
        if(at>=0)choosing.splice(at,1)
        else choosing.push(i)
        render()
        page.querySelectorAll('.qzOrder button')[place].focus({preventScroll:true})
      },make('kbd','',answered?String(place+1):at>=0?String(at+1):''),make('span','',make('strong','',of(o.name)),make('small','',(answered?of(o.when)+' · ':'')+of(o.place))),answered&&icon(good?Check:X))
      b.disabled=answered
      if(!answered)b.setAttribute('aria-pressed',String(at>=0))
      return make('li','',b)
    }))
    if(answered)return [list]
    const check=button('primary qzCheck',()=>answer([...choosing]),t('Check the order','Reihenfolge prüfen'))
    check.disabled=choosing.length<4
    return [make('p','qzHint',t('Tap them one after the other, from the earliest to the latest. Tap again to take one back.','Tippen Sie sie nacheinander an, vom Frühesten zum Spätesten. Noch einmal tippen nimmt eines zurück.')),list,check]
  }
  function explained(q){
    const right=isRight(q,state.answer),last=state.day&&state.at===state.list.length-1
    const title=q.after?.title||q.title,box=make('div','qzAfter '+(right?'yes':'no'),
      make('p','qzVerdict',icon(right?Check:X),right?t('Right','Richtig'):t('Not quite','Leider nicht')),
      q.after&&make('div','qzWhy',title&&make('strong','',of(title)),q.after.text&&make('p','',of(q.after.text)),q.after.credit&&make('small','',t('Picture: ','Bild: ')+q.after.credit)),
      make('div','qzWays',button('primary qzNext',next,last?t('To the result','Zum Ergebnis'):t('Next question','Nächste Frage'),icon(ArrowRight)),q.after&&link('qzGo',q.after.to,of(q.after.go))))
    box.setAttribute('role','status')
    return box
  }
  function asking(){
    const q=question(),answered=state.answer!==undefined,marks=state.day?marksOf(state.day):[]
    const title=make('h2','',of(q.ask))
    title.tabIndex=-1
    const status=state.day
      ?[make('span','qzWhich',state.day===today()?t('Challenge of the day','Aufgabe des Tages'):longDay(state.day,{year:'numeric'})),make('span','qzDots',state.list.map((_,i)=>make('i',i<marks.length?marks[i]?'yes':'no':i===state.at?'now':''))),make('span','',t(`Question ${state.at+1} of 7`,`Frage ${state.at+1} von 7`))]
      :[make('span','',t('Practice: ','Üben: ')+(state.kind?of(subject(state.kind).short):t('a mix','gemischt'))),make('span','',t(`${state.right} of ${state.total} right`,`${state.right} von ${state.total} richtig`)),make('span','qzRun'+(state.record?' best':''),icon(Flame),t(`${state.run} in a row`,`${state.run} in Folge`)+(state.record&&state.run===bestOf(state.kind)?t(', your best',', Ihre beste Serie'):''))]
    const shown=q.kind==='order'?null:picture(q)
    const words=make('div','qzWords',title,q.title&&make('p','qzTitle',make('strong','',of(q.title)),make('span','',of(q.place))),...(q.kind==='order'?sorting(q):[options(q)]),answered&&explained(q))
    page.replaceChildren(make('div','qzWrap',make('div','qzStatus',button('qzLeave',()=>visit({}),icon(ArrowLeft),make('span','',t('All of the quiz','Zum Quiz'))),...status),
      make('section','qzQuestion'+(shown?'':' alone'),shown&&make('div','qzStage',shown),words)))
  }

  // ---- The result of a day
  function result(){
    const marks=marksOf(state.day),n=marks.filter(Boolean).length,now=state.day===today(),row=streak()
    const title=make('h2','',t(`${n} of 7 right`,`${n} von 7 richtig`))
    title.tabIndex=-1
    const said=make('span','qzSaid')
    said.setAttribute('role','status')
    const share=button('primary',async()=>{
      const text=t(`Orbiseum, challenge of ${longDay(state.day,{year:'numeric'})}: ${n} of 7`,`Orbiseum, Aufgabe vom ${longDay(state.day,{year:'numeric'})}: ${n} von 7`)+'\n'+marks.map(m=>m?'🟩':'⬜').join('')+`\nhttps://orbiseum.com/${links.quiz}?day=${state.day}`
      try{
        if(navigator.share&&(app||matchMedia('(pointer:coarse)').matches))await navigator.share({text})
        else{await navigator.clipboard.writeText(text);said.textContent=t('Copied. Paste it wherever you like.','Kopiert. Fügen Sie es ein, wo Sie möchten.')}
      }catch(error){if(error.name!=='AbortError')said.textContent=t('That did not work here.','Das ging hier leider nicht.')}
    },icon(Share2),t('Share the result','Ergebnis teilen'))
    const line=(q,i)=>{
      const good=marks[i],name=q.kind==='order'?q.right.map(x=>of(q.items[x].name)).join(' · '):of(q.options[q.right].name)
      const about=q.title?of(q.title):q.kind==='art'?of(q.after.title):''
      return make('li',good?'yes':'no',icon(good?Check:X),make('div','',make('small','',of(subject(q.kind).name)),make('strong','',name),about&&make('span','',about)),q.after&&link('',q.after.to,of(q.after.go)))
    }
    page.replaceChildren(make('div','qzWrap',make('div','qzStatus',button('qzLeave',()=>visit({}),icon(ArrowLeft),make('span','',t('All of the quiz','Zum Quiz'))),make('span','',longDay(state.day,{weekday:'long',year:'numeric'}))),
      make('section','qzResult',dots(state.day),title,make('p','',verdict(n)),now&&make('p','qzStreak',icon(Flame),make('b','',String(row)),make('span','',row===1?t('day in a row','Tag in Folge'):t('days in a row','Tage in Folge'))),
        make('div','qzWays',share,button('qzGo',()=>visit({practice:true,kind:''}),icon(RotateCcw),t('Practise on','Weiter üben')),link('qzGo',links.passport,t('My passport','Mein Pass'))),said),
      make('ol','qzAnswers',state.list.map(line))))
  }
  function render(){
    heading.textContent=t('Quiz','Quiz')
    el.setAttribute('aria-label',t('History quiz','Geschichtsquiz'))
    back.setAttribute('aria-label',t('Back','Zurück'))
    if(!data)return
    if(state.day)state.at<state.list.length?asking():result()
    else if(state.practice)asking()
    else overview()
  }
  onLanguage(render)
  onMark(()=>{if(state.day&&isDone(state.day))import('../passport/toast.js').then(m=>m.tellBadges())})
  el.addEventListener('keydown',e=>{
    const n=Number(e.key),q=question()
    if(!(n>0&&n<5)||!q||e.ctrlKey||e.metaKey||e.altKey||state.answer!==undefined)return
    page.querySelectorAll('.qzOptions button')[n-1]?.click()
  })
  // A page left open over night shows the new day.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&el.open&&data&&!state.day&&!state.practice)render()})
  el.place=()=>{
    const was=state
    return ()=>{
      // Answers given since then count, so that none is given twice.
      const behind=was.day&&marksOf(was.day).length!==was.at+(was.answer===undefined?0:1)&&was.at<was.list?.length
      if(!data||behind)return open(was.day?{day:was.day}:was)
      state=was
      choosing=[]
      render()
      tell()
    }
  }
  /** Opens #quiz, with ?today or ?day=2027-01-31 for a challenge, &pick=2 to answer its first question, and ?practise=castle to practise. */
  el.start=async address=>{
    const asked=new URLSearchParams(address.split('?')[1]),kind=asked.get('practise')
    if(!el.open)el.showModal()
    await open(asked.has('today')||asked.has('day')?{day:validDay(asked.get('day')),pick:asked.has('pick')?Number(asked.get('pick')):undefined}:kind?{practice:true,kind:subject(kind)?kind:''}:{})
  }
  return el
}
