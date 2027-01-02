// The row "Today" of the start page: what is new, what happened on this day, the challenge of the day and the history around the visitor.
import {language} from './i18n.js'
import {links} from './links.js'
import {locate} from './files.js'
import {castle} from './quiz/questions.js'
import {dayNumber,isDone,marksOf,onMark} from './quiz/store.js'
import {compose,dayAt,keyOf} from './paper/edition.js'
import {once,reports} from './paper/data.js'
import {startNews} from './startNews.js'

const t=(en,de)=>language==='de'?de:en
export const allNews=links.start+'?news'
const yearText=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<1000?t(' CE',' n. Chr.'):'')
const card=(to,image,small,name,text,kind='')=>`<a class="${kind}" href="${to}"><span class="pic"><img src="${locate('./'+image)}" alt="" loading="lazy" decoding="async"></span><small>${small}</small><strong>${name}</strong><p>${text}</p></a>`

/** Fills the section. Gives back a function to call when the language has changed. */
export function startDaily(host){
  let paper,day
  // The lead of the museum newspaper of the day. Without it the card leads to the newspaper all the same.
  async function load(){
    const now=new Date(),date=dayAt(now.getFullYear(),now.getMonth()+1,now.getDate())
    day=keyOf(now);paper=null
    try{
      const [pictures,list]=await Promise.all([once('pictures'),reports(date)]),{lead,all}=compose([list],pictures)
      if(day!==keyOf(now))return
      paper={lead,more:all.length-1,picture:pictures[lead.key]?.[0]}
    }catch(error){console.error(error)}
    render()
  }
  function challenge(){
    const today=keyOf(new Date()),q=castle({day:dayNumber(today)}),marks=marksOf(today),right=marks.filter(Boolean).length
    return card(links.quiz+'?today',q.image,t('Challenge of the day','Aufgabe des Tages'),marks.length?t(...q.options[q.right].name):t(...q.ask),
      isDone(today)?t(`You had ${right} of 7 right. The next challenge comes at midnight.`,`Sie hatten ${right} von 7 richtig. Um Mitternacht kommt die nächste Aufgabe.`)
        :marks.length?t(`${marks.length} of 7 questions answered, ${right} of them right.`,`${marks.length} von 7 Fragen beantwortet, davon ${right} richtig.`)
          :t('Seven questions through all ages, new each day.','Sieben Fragen durch alle Zeiten, jeden Tag neu.'))
  }
  function render(){
    const [,to,image,name,text]=startNews[0],date=new Date().toLocaleDateString(language==='de'?'de':'en-GB',{day:'numeric',month:'long'})
    const more=paper?.more
    host.innerHTML=`<h2><span>${t(`Today, ${date}`,`Heute, ${date}`)}</span> <a href="${allNews}">${t('All that is new','Alles Neue')}</a></h2>
      ${card(to,image,t('What’s new','Neu auf Orbiseum'),t(...name),t(...text))}
      ${paper?card(links.newspaper,paper.picture||'start/history.webp',t('On this day','An diesem Tag')+', '+yearText(paper.lead.year),t(...paper.lead.title),
        more>1?t(`${more} more reports in today’s newspaper.`,`${more} weitere Meldungen in der Zeitung von heute.`):t('Read it in today’s newspaper.','Lesen Sie es in der Zeitung von heute.'),'lead')
        :card(links.newspaper,'start/history.webp',t('On this day','An diesem Tag'),t('Museum newspaper','Museumszeitung'),t('What happened on this day, through all ages.','Was an diesem Tag geschah, durch alle Zeiten.'))}
      ${challenge()}
      ${card(links.near,'start/castle-wilhelmshoehe.webp',t('History near you','Geschichte in Ihrer Nähe'),t('What stood where you are?','Was stand an Ihrem Ort?'),t('Castles, battlefields and old stones nearby.','Burgen, Schlachtfelder und alte Steine in der Nähe.'))}`
  }
  // A page left open over night shows the new day.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day!==keyOf(new Date())){load();render()}})
  onMark(render)
  load()
  return render
}
