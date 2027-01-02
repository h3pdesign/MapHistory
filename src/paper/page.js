import {createElement,ArrowLeft,ArrowRight,ChevronLeft,ChevronRight,Copy,FileDown,LoaderCircle,Printer,Rss} from 'lucide'
import {language,onLanguage,languageButton} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {setScene} from '../music.js'
import {app} from '../app.js'
import {locate} from '../files.js'
import {download} from '../export.js'
import {leaving} from '../trail.js'
import {museums} from '../museums.js'
import {addressOf,kindOf} from '../startToday.js'
import {button,make,of,t} from '../biology/parts.js'
import {addDays,ages,paperName,compose,keyOf,numberOfDay,numberOfWeek,readDay,weekOf} from './edition.js'
import {mapOf} from './map.js'
import {once,reports} from './data.js'
import './fonts.css'
import './paper.css'

// The museum newspaper: the events of a day or a week, printed in the manner of the age that most of them come from.
// scripts/today.py chooses the events, scripts/paper.mjs their pictures.
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const outside=(name,href,...parts)=>Object.assign(link(name,href,...parts),{target:'_blank',rel:'noopener'})
const locale=()=>language==='de'?'de':'en-GB'
const long=(date,more={})=>date.toLocaleDateString(locale(),{day:'numeric',month:'long',...more})
const yearText=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<1000?t(' CE',' n. Chr.'):'')
const goTo=r=>addressOf([r.year,r.title[0],,,,,,r.person])

export function createPaper(leave){
  const el=make('dialog')
  el.id='newspaper'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const tools=make('div','npTools'),feed=make('div','npFeed'),told=make('p','npTold'),desk=make('div','npDesk')
  feed.hidden=told.hidden=true
  told.setAttribute('role','alert')
  desk.tabIndex=-1
  el.append(header,tools,feed,told,desk)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: day (its key, empty for today), week, age (a look the reader chose, else empty)
  let state={day:'',week:false,age:''},turn=0,shown,printed
  const date=()=>readDay(state.day)||readDay(keyOf(new Date()))
  const isToday=day=>keyOf(day)===keyOf(new Date())

  function visit(next){
    leaving()
    enter({...state,...next}).then(()=>desk.scrollTo(0,0))
  }
  // Today has no date in the address, so that a kept link always opens the paper of the day.
  const open=(day,week=state.week)=>visit({day:isToday(day)?'':keyOf(day),week,age:''})
  function wear(age){state.age=age;print()}

  function controls(){
    const day=date(),step=state.week?7:1,days=weekOf(day)
    const kinds=make('div','npKinds',[[false,'Day','Tag'],[true,'Week','Woche']].map(([week,...words])=>{
      const b=button('',()=>week!==state.week&&visit({week,age:''}),of(words))
      b.setAttribute('aria-pressed',String(week===state.week))
      return b
    }))
    kinds.setAttribute('role','group')
    kinds.setAttribute('aria-label',t('Edition','Ausgabe'))
    const arrow=(icon,by,label)=>Object.assign(button('icon',()=>open(addDays(day,by)),createElement(icon)),{title:label,ariaLabel:label})
    const pick=Object.assign(make('input'),{type:'date',value:keyOf(day),min:'1000-01-01',max:'9999-12-31',ariaLabel:t('Day of the edition','Tag der Ausgabe')})
    pick.onchange=()=>{const next=readDay(pick.value);if(next)open(next)}
    const now=state.week?days.some(isToday):isToday(day)
    tools.replaceChildren(...[kinds,make('div','npDays',arrow(ChevronLeft,-step,state.week?t('Week before','Woche davor'):t('Day before','Tag davor')),pick,arrow(ChevronRight,step,state.week?t('Next week','Nächste Woche'):t('Next day','Nächster Tag'))),
      !now&&button('npNow',()=>open(new Date()),state.week?t('This week','Diese Woche'):t('Today','Heute')),make('span','spacer'),
      !app&&button('npPrint',()=>window.print(),createElement(Printer),make('span','',t('Print','Drucken'))),pdfButton(),feedButton()].filter(Boolean))
  }

  const named=(b,label)=>Object.assign(b,{title:label,ariaLabel:label})
  let setting=false
  function pdfButton(){
    const b=named(button('npFile'+(setting?' busy':''),save,createElement(setting?LoaderCircle:FileDown),make('span','','PDF')),setting?t('The PDF is being made','Das PDF wird erstellt'):t('Download this edition as a PDF','Diese Ausgabe als PDF laden'))
    b.disabled=setting||!shown
    return b
  }
  const redraw=()=>tools.querySelector('.npFile')?.replaceWith(pdfButton())
  async function save(){
    const sheet=desk.querySelector('.npSheet'),title=of(paperName),{day,week}=shown,days=datesOf(day,week)
    if(!sheet)return
    setting=true;redraw();tell('')
    try{
      const {typeset}=await import('./typeset.js')
      download(await typeset(sheet,`${title}, ${days}`,language),`${title} ${week?`${weekOf(day)[3].getFullYear()}-${t('week','Woche')}-${numberOfWeek(day)}`:keyOf(day)}.pdf`.replace(/[\s’]+/g,'-'),'application/pdf')
    }catch(error){
      console.error(error)
      tell(t('The PDF could not be made. Please try again.','Das PDF konnte nicht erstellt werden. Bitte versuchen Sie es noch einmal.'))
    }finally{setting=false;redraw()}
  }
  function tell(text){told.textContent=text;told.hidden=!text}

  // The feed has an address for a feed reader. Most browsers would only show its source.
  function feedButton(){
    const b=named(button('npFeedKey',()=>{feed.hidden=!feed.hidden;b.ariaExpanded=String(!feed.hidden);if(!feed.hidden)feed.querySelector('input').focus()},createElement(Rss),make('span','','RSS')),t('Subscribe to the daily edition by RSS','Die Tagesausgabe per RSS abonnieren'))
    b.ariaExpanded=String(!feed.hidden)
    return b
  }
  function feedRow(){
    const address=Object.assign(make('input'),{type:'text',readOnly:true,value:'https://orbiseum.com/'+(language==='de'?'zeitung.xml':'newspaper.xml'),ariaLabel:t('Address of the feed','Adresse des Feeds'),onfocus:()=>address.select()}),said=make('span','npSaid')
    said.setAttribute('role','status')
    const copy=button('',async()=>{
      let done=true
      try{await navigator.clipboard.writeText(address.value)}catch{address.focus();address.select();done=document.execCommand('copy')}
      said.textContent=done?t('Copied','Kopiert'):t('Copy the marked address.','Kopieren Sie die markierte Adresse.')
    },createElement(Copy),t('Copy','Kopieren'))
    feed.replaceChildren(make('p','',t('Each day’s edition in your feed reader: add this address there.','Jeden Tag die neue Ausgabe im Feedreader: Fügen Sie dort diese Adresse hinzu.')),make('div','',address,copy,said))
  }

  const when=r=>make('span','npWhen',r.since>0&&r.since<3000?t(`${r.since} ${r.since===1?'year':'years'} ago`,`Vor ${r.since} ${r.since===1?'Jahr':'Jahren'}`):yearText(r.year))
  const kicker=r=>make('p','npKicker',of(kindOf([r.year,r.title[0],,,,r.topic])),' · ',when(r))
  // Place and year stand before the report, and the day too if its text does not name it.
  function dateline(r){
    const place=of(r.place),named=new RegExp('\\b'+r.when.getDate()+'\\b').test(of(r.text)),line=make('span','npPlace',(place?place+', ':'')+(named?'':long(r.when)+' ')+yearText(r.year))
    if(r.julian)line.append(' ',Object.assign(make('abbr','',t('(Julian)','(julianisch)')),{title:t('Date in the Julian calendar, which was in use then','Datum im damals gebräuchlichen julianischen Kalender')}))
    line.append('. ')
    return line
  }
  function source(r){
    let name=r.source
    try{name||=new URL(r.address).hostname.replace(/^www\./,'')}catch{}
    if(!name)return ''
    return make('p','npSource',t('Source: ','Quelle: '),r.address?outside('',r.address,name):name)
  }
  function picture(r,eager){
    const found=shown.pictures[r.key]
    // Several events may share a picture. An edition prints it once.
    if(!found||printed.has(found[0]))return ''
    printed.add(found[0])
    const [file,w,h,en,de,by,licence,to,free]=found
    const image=Object.assign(new Image(w,h),{src:locate('./'+file),alt:t(en,de),loading:eager?'eager':'lazy',decoding:'async'})
    const credit=[by,licence==='Public domain'?t('public domain','gemeinfrei'):licence].filter(Boolean).join(', ')
    const figure=make('figure',free?'npFree':h>w*1.05?'npTall':'',link('',to,image),make('figcaption','',t(en,de)+'. ',credit&&make('small','',t('Picture: ','Bild: ')+credit)))
    return figure
  }
  const story=(r,size,level='h3')=>{
    const name=make(level,'',link('',goTo(r),of(r.title)))
    return make('article','npStory np-'+size,kicker(r),name,size!=='brief'&&picture(r,size==='lead'),make('p','npText',dateline(r),of(r.text)),source(r))
  }
  // Never more columns than reports.
  const columns=list=>{const row=make('div','npColumns',list);row.style.setProperty('--many',Math.min(4,list.length));return row}
  const box=(name,title,...parts)=>make('section','npBox '+name,make('h2','',title),...parts)

  function agesBox({counts,most}){
    const top=Math.max(...counts.map(c=>c.count)),now=shown.age
    const level=counts.filter(c=>c.count===top).length>1
    const rows=counts.map(({age,count})=>{
      const bar=make('i'),b=button('',()=>wear(age===most?'':age.id),make('span','',of(age.name)),bar,make('b','',String(count)))
      bar.style.setProperty('--share',count/top)
      b.setAttribute('aria-pressed',String(age===now))
      b.title=t('Print the edition in the manner of this age','Die Ausgabe in der Art dieser Zeit drucken')
      return b
    })
    return box('npAges',t('The ages in this edition','Die Zeiten dieser Ausgabe'),make('div','',rows),
      make('p','',now===most?(level?t('Several ages are level, so the weightier reports decide how the paper looks.','Mehrere Zeiten liegen gleichauf, also bestimmen die wichtigeren Meldungen das Aussehen.'):t('The age with the most reports decides how the paper looks.','Die Zeit mit den meisten Meldungen bestimmt das Aussehen.'))+t(' Choose another one to see it in that manner.',' Wählen Sie eine andere, um die Zeitung in deren Art zu sehen.')
        :t(`Chosen by you. By its reports this edition belongs to: ${most.name[0]}.`,`Von Ihnen gewählt. Nach ihren Meldungen gehört diese Ausgabe zu: ${most.name[1]}.`)))
  }
  // Below a lead without a picture the map takes its place.
  function mapBox(rings,{lead,side,days},below){
    const first=[lead,...side,...days.flat()].filter(r=>Number.isFinite(r.lon)),named=first.slice(0,8)
    if(!first.length)return ''
    const figure=make('div','npMap')
    figure.innerHTML=mapOf(rings,first.map((r,i)=>({lon:r.lon,lat:r.lat,label:i<named.length?i+1:''})))
    const parts=[figure,make('ol','',named.map(r=>make('li','',link('',goTo(r),of(r.place)||of(r.title)),' ',make('small','',yearText(r.year)))))]
    return below?make('div','npWhere npMapBox',parts):box('npWhere',t('Where it happened','Wo es geschah'),...parts)
  }
  const noticesBox=(list,week)=>list.length?box('npNotices',t('Births and deaths','Geburten und Todesfälle'),make('ul','',list.map(r=>make('li','',shown.pictures[r.key]?.[0].startsWith('genealogy')&&Object.assign(new Image(48,60),{src:locate('./'+shown.pictures[r.key][0]),alt:'',loading:'lazy'}),
    make('div','',link('',goTo(r),of(r.title)),make('small','',(week?long(r.when)+' ':'')+yearText(r.year)+(of(r.place)?', '+of(r.place):'')),make('p','',of(r.text))))))):''
  function museumBox(){
    const museum=museums.find(m=>m.id===shown.age.museum),a=link('npAd',museum.to,make('small','',t('From the museum','Aus dem Museum')),Object.assign(new Image(1600,1000),{src:locate('./'+museum.image),alt:'',loading:'lazy'}),make('strong','',of(museum.name)),make('span','',of(museum.text)),make('em','',t('Open daily, day and night','Täglich geöffnet, Tag und Nacht')))
    return a
  }
  function teaser(others,strip){
    return others.length?box('npWeek'+(strip?' npStrip':''),t('Also this week','Auch in dieser Woche'),make('ul','',others.map(r=>make('li','',make('small','',r.when.toLocaleDateString(locale(),{weekday:'long'})+', '+yearText(r.year)),link('',goTo(r),of(r.title)))))):''
  }
  function datesOf(day,whole){
    const week=weekOf(day),last=week[6],first=week[0],sameYear=first.getFullYear()===last.getFullYear()
    const span=long(first,sameYear?first.getMonth()===last.getMonth()?{month:undefined}:{}:{year:'numeric'})
    // "28 December 2026 to 3 January 2027", "7. bis 13. Dezember 2026"
    const start=language==='de'&&/^\d+$/.test(span)?span+'.':span
    return whole?start+t(' to ',' bis ')+long(last,{year:'numeric'}):long(day,{weekday:'long',year:'numeric'})
  }
  function masthead(edition,day){
    const many=edition.all.length,centuries=new Set(edition.all.map(r=>Math.ceil(r.year/100)-(r.year<0))).size
    return make('div','npMast',
      make('p','npFolio',make('span','',state.week?t(`Week ${numberOfWeek(day)}`,`Woche ${numberOfWeek(day)}`):t(`No. ${numberOfDay(day)}`,`Nr. ${numberOfDay(day)}`)),make('span','',state.week?t('Weekly edition','Wochenausgabe'):t('Daily edition','Tagesausgabe')),
        make('span','',many===1?t('1 report','1 Meldung'):t(`${many} reports from ${centuries} ${centuries===1?'century':'centuries'}`,`${many} Meldungen aus ${centuries} ${centuries===1?'Jahrhundert':'Jahrhunderten'}`))),
      make('p','npTitle',t(...paperName)),
      make('p','npMotto',of(shown.age.manner)),
      make('p','npDate',make('span','',t('News of the past','Neues von gestern')),make('strong','',datesOf(day,state.week)),make('span','',of(shown.age.name))))
  }

  /** Prints what is loaded, again when the look or the language changes. */
  function print(){
    heading.textContent=t('Museum newspaper','Museumszeitung')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    feedRow()
    controls()
    if(!shown)return
    const {edition,day,week,others,rings}=shown,{lead,side,days,notices}=edition,rest=days.flat()
    shown.age=ages.find(a=>a.id===state.age)||edition.most
    printed=new Set()
    const sheet=make('article','npSheet')
    sheet.dataset.age=shown.age.id
    const bare=!shown.pictures[lead.key],family=noticesBox(notices,week),beside=bare&&!family,stack=(...parts)=>parts.some(Boolean)&&make('div','npStack',...parts)
    const front=make('div','npFront'+(side.length?'':' npAlone'),make('div','npMain',story(lead,'lead','h2'),bare&&mapBox(rings,edition,true)),side.length>0&&make('div','npSide',side.map(r=>story(r,'side'))))
    // A day prints all its reports. A week prints the weightiest of each day and leads to the rest.
    const inside=week
      ?days.map((list,i)=>{
        const own=weekOf(day)[i],title=make('h2','npDayName',make('span','',own.toLocaleDateString(locale(),{weekday:'long'})),make('small','',long(own)))
        return make('section','npOneDay',title,list.length>0&&columns(list.slice(0,4).map((r,k)=>story(r,k?'brief':'column'))),
          button('npMore',()=>open(own,false),list.length>4?t(`All reports of the day, ${list.length-4} more`,`Alle Meldungen des Tages, ${list.length-4} weitere`):t('The paper of this day','Die Zeitung dieses Tages'),createElement(ArrowRight)))
      })
      :[rest.length>0&&make('section','npInside',make('h2','npDayName',make('span','',t('More reports of the day','Weitere Meldungen des Tages'))),columns(rest.map((r,i)=>story(r,i<6?'column':'brief'))))]
    sheet.append(...[masthead(edition,day),front,make('div','npBoxes',...(bare?[stack(agesBox(edition)),stack(family||teaser(others)),stack(museumBox())]:[mapBox(rings,edition),stack(agesBox(edition)),stack(family,museumBox())]).filter(Boolean)),!beside&&teaser(others,true),...inside,
      make('footer','npFoot',t('The days are those of the calendar in use at the time. Every report leads to its place on the globe. The look is an imitation, no newspaper of that age.','Die Tage folgen dem Kalender, der damals galt. Jede Meldung führt zu ihrem Ort auf dem Globus. Das Aussehen ist nachgeahmt, keine Zeitung jener Zeit.'),' ',outside('','./paper/OFL.txt',t('Typefaces','Schriften')))].filter(Boolean))
    desk.replaceChildren(sheet)
    setScene({area:'A',years:shown.age.span.map(y=>Math.max(-3000,Math.min(2026,y)))})
  }
  async function enter(next){
    const own=++turn
    state={...next}
    const day=date(),week=weekOf(day)
    controls()
    el.dispatchEvent(new CustomEvent('paperchange',{detail:(state.week?'week':state.day?'day':'')+(state.day?'='+state.day:'')}))
    desk.setAttribute('aria-busy','true')
    try{
      const [pictures,rings,...lists]=await Promise.all([once('pictures'),once('land'),...week.map(reports)])
      if(own!==turn)return
      const at=week.findIndex(d=>keyOf(d)===keyOf(day)),edition=compose(state.week?lists:[lists[at]],pictures)
      // A day with few events also tells of the days around it.
      const others=state.week||edition.all.length>9?[]:lists.flatMap((list,i)=>i===at?[]:compose([list],pictures).lead)
      shown={pictures,rings,edition,day,week:state.week,others}
      print()
    }catch(error){
      if(own!==turn)return
      console.error(error)
      shown=undefined
      desk.replaceChildren(make('div','npFailed',make('p','',t('The paper could not be loaded.','Die Zeitung konnte nicht geladen werden.')),button('primary',()=>enter(state),t('Try again','Noch einmal versuchen'))))
    }finally{if(own===turn)desk.removeAttribute('aria-busy')}
  }
  onLanguage(()=>print())
  // A paper left open over night becomes that of the new day.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&el.open&&!state.day&&shown&&!isToday(shown.day))enter(state)})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #newspaper, with ?day=2026-12-31 for a day and ?week or ?week=2026-12-31 for a week. */
  el.start=async address=>{
    const asked=new URLSearchParams(address.split('?')[1]),day=readDay(asked.get('week')||asked.get('day'))
    if(!el.open)el.showModal()
    await enter({day:day&&!isToday(day)?keyOf(day):'',week:asked.has('week'),age:''})
    desk.scrollTo(0,0)
  }
  return el
}
