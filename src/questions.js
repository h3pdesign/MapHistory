import {createElement,ArrowLeft,Download} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {download} from './export.js'
import {chart,fill,pValue} from './questionCharts.js'
import content from '../forschungsfragen/fragen.json' with {type:'json'}
import results from '../forschungsfragen/ergebnisse/ergebnisse.json' with {type:'json'}
import './questions.css'

const folder='https://github.com/h3pdesign/MapHistory/tree/main/forschungsfragen'
const words={
  de:{title:'Forschungsfragen',back:'Zurück zu MapHistory',overview:'Überblick',question:'Frage',result:'Ergebnis',joint:'p, gemeinsam korrigiert',expect:'Bei Hierarchie zu erwarten',counter:'Gegenerklärung',
    finding:'Befund',meaning:'Bedeutung für die Leitfrage',limits:'Grenzen',checks:'Gegenproben',check:'Gegenprobe',ref:'Manuskript',map:'Region in der Forschungsansicht öffnen',svg:'Abbildung · SVG',gaps:'Noch nicht prüfbar',method:'Methode und Quellen',
    methodText:'Die Prüfregeln standen vor der Auswertung fest. Sie stammen von Claude. Der Verfasser der Dissertation hat sie bestätigt. F1 bis F6 und F7 bis F11 sind je als Gruppe korrigiert. Jeder Test vergleicht den Befund mit zufälligen Zuordnungen. „Nicht nachgewiesen“ heißt nicht „widerlegt“. Gesperrte Quellen sind nicht verwendet.',
    files:'Regeln, Daten, Skripte und Ergebnisse',gestuetzt:'Befund stützt die Erwartung',offen:'Nicht nachgewiesen',gegen:'Befund spricht gegen die Erwartung',paths:'Regionale Pfade gestützt',nav:'Fragen'},
  en:{title:'Research questions',back:'Back to MapHistory',overview:'Overview',question:'Question',result:'Result',joint:'p, jointly corrected',expect:'Expected with hierarchy',counter:'Alternative explanation',
    finding:'Finding',meaning:'Meaning for the main question',limits:'Limits',checks:'Robustness checks',check:'Check',ref:'Manuscript',map:'Open region in the research view',svg:'Figure · SVG',gaps:'Not testable yet',method:'Method and sources',
    methodText:'The test rules were fixed before the analysis. They were written by Claude. The author of the dissertation has confirmed them. F1 to F6 and F7 to F11 are each corrected as a group. Each test compares the finding with random allocations. “Not demonstrated” does not mean “refuted”. Restricted sources are not used.',
    files:'Rules, data, scripts and results (German)',gestuetzt:'Finding supports the expectation',offen:'Not demonstrated',gegen:'Finding contradicts the expectation',paths:'Regional paths supported',nav:'Questions'}
}
const checks={'mit Mindestmaßen':'including minimum dimensions','nur Steinkisten bis 5 km von einem Ganggrab':'only stone cists within 5 km of a passage grave','Kammerfläche':'chamber area','größtes Zehntel':'largest tenth','größtes Drittel':'largest third',
  'Umkreis 2 km':'radius 2 km','Umkreis 10 km':'radius 10 km','nur Vergleich mit Hügeln':'compared with mounds only','ohne Abstände bis 150 m':'without distances up to 150 m','ohne Holz und Holzkohle':'without wood and charcoal','nur Genauigkeit bis ± 60':'only precision up to ± 60',
  '2-km-Felder':'2 km squares','10-km-Felder':'10 km squares','nur Streitäxte gegen Beile':'battle axes against work axes only','ein Fund je Fundstelle':'one find per find spot','ohne Muscheln, Speisereste und Torf':'without shell, food residue and peat',
  'gegen das Elbe-Weser-Dreieck':'against the Elbe–Weser triangle','Aufwand ohne Hügel':'effort without the mound','ohne Ganggräber':'without passage graves','alle Regionen':'all regions','nur Periode I und II':'periods I and II only','gleiche Hügel nur einmal':'identical mounds counted once','Gewicht statt Stückzahl':'weight instead of number','Steinartefakte statt Keramik':'stone artefacts instead of pottery','ohne LA 6':'without LA 6'}

export function createQuestions() {
  const el=document.createElement('dialog')
  el.id='questions'
  el.innerHTML=`<header><button class="plain" data-back>${createElement(ArrowLeft).outerHTML}</button><h1></h1><div class="spacer"></div></header><nav></nav><div class="page" tabindex="-1"><article></article></div>`
  document.body.append(el)
  const header=el.querySelector('header'),nav=el.querySelector('nav'),page=el.querySelector('.page'),article=el.querySelector('article')
  musicButton(header)
  languageButton(header)
  const lang=()=>language==='de'?'de':'en'
  const say=o=>fill(o[lang()],results,lang())
  const verdict=q=>words[lang()][q.id==='F6'?'paths':q.ergebnis]

  function render() {
    const w=words[lang()],top=page.scrollTop
    el.setAttribute('aria-label',w.title)
    header.querySelector('h1').textContent=w.title
    const back=header.querySelector('[data-back]')
    back.title=w.back
    back.setAttribute('aria-label',w.back)
    nav.setAttribute('aria-label',w.nav)
    nav.innerHTML=`<button data-go="start"><b>·</b><span>${w.overview}</span></button>`+content.fragen.map(q=>`<button data-go="${q.id}"><b>${q.id}</b><span>${say(q.titel)}</span><small>${verdict(q)}</small></button>`).join('')+
      `<button data-go="gaps"><b>·</b><span>${w.gaps}</span></button><button data-go="method"><b>·</b><span>${w.method}</span></button>`
    article.innerHTML=`<div id="q-start"><h2 class="lead">${say(content.leitfrage)}</h2><p>${say(content.einleitung)}</p><div class="finding">${content.fazit[lang()].map(p=>`<p>${p}</p>`).join('')}</div>
      <div class="scroll"><table><thead><tr><th></th><th>${w.question}</th><th>${w.result}</th><th class="n">${w.joint}</th></tr></thead><tbody>${content.fragen.map(q=>`<tr><td>${q.id}</td><td>${say(q.titel)}</td><td>${verdict(q)}</td><td class="n">${pValue(results[q.id].p_gemeinsam,lang())}</td></tr>`).join('')}</tbody></table></div></div>`+
      content.fragen.map(q=>`<section id="q-${q.id}"><p class="verdict">${q.id} · ${verdict(q)} · ${w.ref} ${q.bezug}</p><h2>${say(q.titel)}</h2>
        <div class="pair"><div><h3>${w.expect}</h3><p>${say(q.erwartung)}</p></div><div><h3>${w.counter}</h3><p>${say(q.gegen)}</p></div></div>
        <h3>${w.finding}</h3><div class="finding"><p>${say(q.befund)}</p></div>
        <figure>${chart(q.id,results,lang())}<figcaption>${say(q.abbildung)}</figcaption></figure>
        <h3>${w.meaning}</h3><p>${say(q.bedeutung)}</p><h3>${w.limits}</h3><p>${say(q.grenzen)}</p>
        <details><summary>${w.checks}</summary><table><thead><tr><th>${w.check}</th><th class="n">p</th></tr></thead><tbody>${Object.entries(results[q.id].varianten).map(([k,v])=>`<tr><td>${lang()==='de'?k:checks[k]}</td><td class="n">${pValue(v.p,lang())}</td></tr>`).join('')}</tbody></table></details>
        <div class="actions"><button data-svg="${q.id}">${createElement(Download).outerHTML}${w.svg}</button>${q.region?`<a class="action" href="#research?region=${q.region}">${w.map}</a>`:''}</div></section>`).join('')+
      `<section id="q-gaps"><h2>${w.gaps}</h2><table><tbody>${content.luecken.map(l=>`<tr><td>${l[lang()][0]}</td><td>${l[lang()][1]}</td></tr>`).join('')}</tbody></table></section>
      <section id="q-method"><h2>${w.method}</h2><p>${w.methodText}</p><p><a href="${folder}" target="_blank" rel="noopener">${w.files}</a></p><ul>${content.quellen.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ul></section>`
    page.scrollTop=top
    mark()
  }
  function mark() {
    const parts=[...article.children],line=page.getBoundingClientRect().top+140
    let now=parts[0]
    for(const s of parts)if(s.getBoundingClientRect().top<=line)now=s
    if(page.scrollTop+page.clientHeight>=page.scrollHeight-2)now=parts.at(-1)
    for(const b of nav.children)b.setAttribute('aria-current','q-'+b.dataset.go===now.id)
  }
  page.onscroll=mark
  el.onclick=e=>{
    const b=e.target.closest('button,a')
    if(!b)return
    if('back' in b.dataset)el.close()
    if(b.dataset.go)article.querySelector('#q-'+b.dataset.go).scrollIntoView()
    if(b.dataset.svg)download(chart(b.dataset.svg,results,lang()),`MapHistory-${b.dataset.svg}.svg`,'image/svg+xml')
    // The same region can be opened twice in a row.
    if(b.matches('.action[href]')&&location.hash===b.getAttribute('href'))history.replaceState(null,'','#questions')
  }
  el.addEventListener('close',()=>{if(location.hash==='#questions')history.replaceState(null,'',location.pathname+location.search)})
  onLanguage(render)
  el.start=()=>{
    if(!el.open)el.showModal()
    render()
  }
  return el
}
