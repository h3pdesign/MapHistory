// The challenge of the day on the start page: its first question with a picture, and how the day went once it is done.
import {createElement,ArrowRight,Flame} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {keyOf} from './paper/edition.js'
import {castle} from './quiz/questions.js'
import {dayNumber,isDone,marksOf,onMark,streak} from './quiz/store.js'
import './startQuiz.css'

const t=(en,de)=>language==='de'?de:en,arrow=createElement(ArrowRight).outerHTML

/** The section, which stays when the page is drawn again. */
export function startQuiz(){
  const el=document.createElement('section')
  el.className='dayQuiz'
  function render(){
    const day=keyOf(new Date()),q=castle({day:dayNumber(day)}),marks=marksOf(day),right=marks.filter(Boolean).length,row=streak(),to=links.quiz+'?today'
    const title=`<h2><a href="${links.quiz}">${t('Challenge of the <span>day','Aufgabe des <span>Tages')}${arrow}</span></a></h2>`
    const run=row?`<span class="run">${createElement(Flame).outerHTML}${row===1?t('1 day in a row','1 Tag in Folge'):t(`${row} days in a row`,`${row} Tage in Folge`)}</span>`:''
    const body=marks.length
      ?`<p>${isDone(day)?t(`You had ${right} of 7 right. The next challenge comes at midnight.`,`Sie hatten ${right} von 7 richtig. Um Mitternacht kommt die nächste Aufgabe.`):t(`${marks.length} of 7 questions answered, ${right} of them right.`,`${marks.length} von 7 Fragen beantwortet, davon ${right} richtig.`)}</p>
        <div class="go"><a class="all" href="${to}">${isDone(day)?t('See your result','Ergebnis ansehen'):t('Go on','Weitermachen')}</a><a href="${links.quiz}">${t('Practise by subject','Nach Themen üben')}</a>${run}</div>`
      :`<p>${t('Seven questions through all ages, new each day. This is the first:','Sieben Fragen durch alle Zeiten, jeden Tag neu. Dies ist die erste:')}</p>
        <strong>${t(...q.ask)}</strong><ul>${q.options.map((o,i)=>`<li><a href="${to}&pick=${i}">${t(...o.name)}</a></li>`).join('')}</ul>
        <div class="go"><a href="${links.quiz}">${t('Practise by subject','Nach Themen üben')}</a>${run}</div>`
    el.innerHTML=`<a class="cover" href="${to}"${marks.length?'':` aria-label="${t('To the first question','Zur ersten Frage')}"`}><img src="${q.image}" alt="" loading="lazy">${marks.length?`<span>${t(...q.options[q.right].name)}</span>`:''}</a><div class="about">${title}${body}</div>`
  }
  // A page left open over night asks the question of the new day.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()})
  onMark(render)
  return {el,render}
}
