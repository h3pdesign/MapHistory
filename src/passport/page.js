import {createElement,ArrowLeft,ArrowRight,Castle,Share2} from 'lucide'
import {language,languageButton,onLanguage} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {app} from '../app.js'
import {locate} from '../files.js'
import {links} from '../links.js'
import {button,make,of,t} from '../biology/parts.js'
import {hash} from '../quiz/questions.js'
import {streak} from '../quiz/store.js'
import {readDay} from '../paper/edition.js'
import {castles3d} from '../castles/index.js'
import {finishedDays,landOf,tally} from './badges.js'
import {gather,news} from './data.js'
import {seal} from './seal.js'
import './passport.css'

// The passport: a stamp for each castle visited, each story finished and each challenge of the quiz, and the badges that follow from them (badges.js).
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const dated=(date,month='short')=>new Date(date).toLocaleDateString(language==='de'?'de':'en-GB',{day:'numeric',month,year:'numeric'})
const inks=['#8a2b22','#234a7c','#2d5c3f','#5a3470','#7a4a12','#1f5c66']
const escaped=text=>text.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`)

/** A stamp: round with the words along its rim, or with corners where the name is long. key decides its ink and how it sits on the page. */
function stamp({href,name,below,time,picture,key,ink,cut}){
  const n=hash(key),round=name.length<=22&&n%3<2,when=dated(time),el=link('psStamp '+(round?'round':n%2?'box':'cut')+(cut?' photo':''),href)
  el.style.setProperty('--ink',inks[hash(ink)%inks.length])
  el.style.setProperty('--turn',n%13-6+'deg')
  el.setAttribute('aria-label',t(`${name}, ${below}, stamped ${when}`,`${name}, ${below}, gestempelt am ${when}`))
  const image=Object.assign(new Image(),{alt:'',loading:'lazy',decoding:'async',src:locate('./'+picture)}),print=make('span','psPrint',image)
  image.onerror=()=>print.classList.add('none')
  // The ink takes the outline of a castle cut free.
  if(!cut)print.style.setProperty('--cut',`url("${image.src}")`)
  if(round){
    const rim=document.createElement('template'),line=(path,text,most)=>`<text font-size="${Math.min(13,most/(text.length*.6)).toFixed(1)}"><textPath href="#${path}" startOffset="50%">${escaped(text)}</textPath></text>`
    rim.innerHTML=`<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="77.5" stroke-width="2.5"/><circle cx="80" cy="80" r="73" stroke-width="1"/>${line('psOver',name,180)}${line('psUnder',below,120)}<text class="day" x="80" y="120">${escaped(when)}</text></svg>`
    el.append(print,rim.content)
  }else el.append(make('small','',below),print,make('strong','',name),make('span','day',when))
  return el
}

export function createPassport(leave){
  const el=make('dialog')
  el.id='passport'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','psPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header);languageButton(header)
  // The badges that were new when the passport was opened.
  let fresh=new Set()

  function cover({castles,stories},lands,days,earned,all){
    const row=streak(),any=castles.length+stories.length+days.length>0
    const field=(name,value)=>make('div','',make('dt','',name),make('dd','',String(value)))
    const said=make('span','psSaid')
    said.setAttribute('role','status')
    const share=button('primary',async()=>{
      const parts=[
        castles.length&&t(`${castles.length} ${castles.length===1?'castle':'castles'} in ${lands.size} ${lands.size===1?'country':'countries'}`,`${castles.length} ${castles.length===1?'Burg':'Burgen'} in ${lands.size} ${lands.size===1?'Land':'Ländern'}`),
        stories.length&&t(`${stories.length} ${stories.length===1?'story':'stories'}`,`${stories.length} ${stories.length===1?'Geschichte':'Geschichten'}`),
        days.length&&t(`${days.length} quiz ${days.length===1?'day':'days'}`,`${days.length} ${days.length===1?'Quiztag':'Quiztage'}`),
        earned&&t(`${earned} of ${all} badges`,`${earned} von ${all} Abzeichen`)].filter(Boolean)
      const text=t('My Orbiseum passport: ','Mein Orbiseum-Pass: ')+parts.join(', ')+'\nhttps://orbiseum.com/'+links.passport
      try{
        if(navigator.share&&(app||matchMedia('(pointer:coarse)').matches))await navigator.share({text})
        else{await navigator.clipboard.writeText(text);said.textContent=t('Copied. Paste it wherever you like.','Kopiert. Fügen Sie es ein, wo Sie möchten.')}
      }catch(error){if(error.name!=='AbortError')said.textContent=t('That did not work here.','Das ging hier leider nicht.')}
    },createElement(Share2),t('Share','Teilen'))
    const title=make('h2','',t('Museum passport','Museumspass')),pad=(n,l)=>String(n).padStart(l,'0')
    // The two lines at the foot of a real passport, here with the same numbers.
    const code=make('p','psCode',`P<ORBISEUM<<${t('MUSEUM<PASSPORT','MUSEUMSPASS')}`.padEnd(36,'<'),make('br'),`C${pad(castles.length,3)}<L${pad(lands.size,2)}<S${pad(stories.length,2)}<Q${pad(days.length,3)}<B${pad(earned,2)}`.padEnd(36,'<'))
    code.setAttribute('aria-hidden','true')
    return make('section','psBook',
      make('div','psCover',make('span','','Orbiseum'),createElement(Castle),title),
      make('div','psData',
        make('p','',any?t('Each stamp bears the day on which you entered it here.','Jeder Stempel trägt den Tag, an dem Sie ihn hier eingetragen haben.'):t('Your passport is still empty. Mark a castle you have visited, follow a guided story to its end or finish the challenge of the day, and the first stamp is yours.','Ihr Pass ist noch leer. Markieren Sie eine Burg, die Sie besucht haben, verfolgen Sie eine geführte Geschichte bis zum Ende oder lösen Sie die Aufgabe des Tages, dann haben Sie den ersten Stempel.')),
        make('dl','',field(t('Castles','Burgen'),castles.length),field(t('Countries','Länder'),lands.size),field(t('Stories','Geschichten'),stories.length),field(t('Quiz days','Quiztage'),days.length),field(t('In a row','In Folge'),row),field(t('Badges','Abzeichen'),earned)),
        any&&make('div','psShare',share,said),code))
  }
  function badge(b){
    const done=b.when!==undefined,item=make('li',done?'done':''),bar=!done&&b.need>1&&make('progress')
    if(bar){bar.max=b.need;bar.value=b.have;bar.setAttribute('aria-label',of(b.name))}
    const note=done?make('small','',t('Earned ','Erhalten am ')+dated(b.when)):b.need>1&&make('small','',t(`${b.have} of ${b.need}`,`${b.have} von ${b.need}`))
    item.append(link('',b.to,seal(b),make('span','',make('strong','',of(b.name),fresh.has(b.id)&&make('em','',t('New','Neu'))),make('span','',of(b.what)),bar,note)))
    return item
  }
  const section=(name,title,count,...parts)=>make('section',name,make('div','psHead',make('h2','',title),count&&make('span','',count)),...parts)
  const onward=(text,href)=>link('psOn',href,text,createElement(ArrowRight))
  function render(){
    heading.textContent=t('Museum passport','Museumspass')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    const mine=gather(),all=tally(mine),earned=all.filter(b=>b.when!==undefined),days=finishedDays(mine.quiz)
    const newest=(a,b)=>b.time-a.time,lands=Map.groupBy([...mine.castles].sort(newest),v=>landOf(v.castle)[0]),many=Map.groupBy(castles3d,c=>landOf(c)[0])
    const [near,later]=(rows=>[rows.slice(0,6),rows.slice(6)])(all.filter(b=>b.when===undefined).sort((a,b)=>b.have/b.need-a.have/a.need||a.need-b.need))
    const sheet=(rows,...parts)=>{const el=make('div','psSheet',...parts);el.style.setProperty('--n',rows.length);return el}
    const byLand=[...lands].sort((a,b)=>b[1].length-a[1].length).map(([land,rows])=>sheet(rows,
      make('h3','',of(landOf(rows[0].castle)),make('small','',t(`${rows.length} of ${many.get(land).length}`,`${rows.length} von ${many.get(land).length}`))),
      make('div','psStamps',rows.map(({castle:c,time})=>stamp({href:c.link,name:of(c.name),below:of(landOf(c)),time,picture:`castles/${c.id}.webp`,key:c.id,ink:land})))))
    page.replaceChildren(make('div','psWrap',
      cover(mine,lands,days,earned.length,all.length),
      section('psBadges',t('Badges','Abzeichen'),t(`${earned.length} of ${all.length}`,`${earned.length} von ${all.length}`),make('ul','',[...earned.sort((a,b)=>b.when-a.when),...near].map(badge)),later.length>0&&make('details','',make('summary','',t(`${later.length} more to earn`,`Noch ${later.length} weitere`)),make('ul','',later.map(badge)))),
      section('',t('Castles and palaces','Burgen und Schlösser'),t(`${mine.castles.length} of ${castles3d.length}`,`${mine.castles.length} von ${castles3d.length}`),
        !byLand.length&&make('p','psNone',t('On the page of each castle stands “I have been here”. One tap puts its stamp into this passport.','Auf der Seite jeder Burg steht „Hier war ich schon“. Ein Tippen setzt ihren Stempel in diesen Pass.')),byLand.length>0&&make('div','psSheets',byLand),
        onward(t('To the castles','Zu den Burgen'),links.castles)),
      section('',t('Guided stories','Geführte Geschichten'),String(mine.stories.length),
        mine.stories.length?make('div','psSheet',make('div','psStamps',[...mine.stories].sort(newest).map(({story:s,time})=>stamp({href:links.story+'?id='+s.id,name:of(s.name),below:t('Guided story','Geführte Geschichte'),time,picture:s.image,key:s.id,ink:s.id,cut:true})))):make('p','psNone',t('A story is stamped once you have reached its last step.','Eine Geschichte wird gestempelt, sobald Sie ihren letzten Schritt erreicht haben.')),
        onward(t('To the stories','Zu den Geschichten'),links.start+'?stories')),
      section('',t('Challenge of the day','Aufgabe des Tages'),t(days.length===1?'1 day':`${days.length} days`,days.length===1?'1 Tag':`${days.length} Tage`),
        days.length?make('ol','psDays',days.toReversed().slice(0,60).map(key=>{
          const right=mine.quiz[key].marks.filter(Boolean).length,a=link(right===7?'full':'',links.quiz+'?day='+key,make('small','',readDay(key).toLocaleDateString(language==='de'?'de':'en-GB',{month:'short',year:'2-digit'})),make('strong','',String(readDay(key).getDate())),make('span','',right+'/7'))
          a.setAttribute('aria-label',t(`${dated(readDay(key),'long')}, ${right} of 7 right`,`${dated(readDay(key),'long')}, ${right} von 7 richtig`))
          return make('li','',a)
        })):make('p','psNone',t('Seven questions wait each day. Finish them for a stamp with your result.','Jeden Tag warten sieben Fragen. Wer sie beantwortet, bekommt einen Stempel mit dem Ergebnis.')),
        onward(t('To the challenge','Zur Aufgabe'),links.quiz+'?today')),
      make('p','psNote',app?t('Castles and stories follow you through iCloud when you have switched this on in My collections. Quiz days stay on this device.','Burgen und Geschichten folgen Ihnen über iCloud, wenn Sie das in „Meine Sammlungen“ eingeschaltet haben. Quiztage bleiben auf diesem Gerät.'):t('Your passport is kept in this browser only.','Ihr Pass wird nur in diesem Browser aufbewahrt.'))))
  }
  // The paths along which the words of round stamps run, once for all of them.
  const paths=document.createElement('template')
  paths.innerHTML='<svg class="psPaths" aria-hidden="true"><path id="psOver" d="M22.2 92A59 59 0 1 1 137.8 92"/><path id="psUnder" d="M14 97A68.5 68.5 0 0 0 146 97"/></svg>'
  el.append(paths.content)
  onLanguage(()=>{if(el.open)render()})
  addEventListener('collection-change',()=>{if(el.open)render()})
  el.place=()=>()=>render()
  el.start=()=>{
    fresh=new Set(news().map(b=>b.id))
    render()
    if(!el.open){el.showModal();page.scrollTo(0,0)}
  }
  return el
}
