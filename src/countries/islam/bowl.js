import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'
import {button2,drawing} from './steps.js'

// The bowl from Nishapur (Metropolitan Museum 65.106.2), read word by word. public/countries/islam/reading.webp is its rim, unrolled from the photograph of the museum with
// its beginning at the right (scripts/islam_strip.py). from and to are parts of the strip in 3600ths, counted from its left.
const words=[
  {arabic:'التدبير',said:'at-tadbir',means:['Planning','Planen'],from:3032,to:3600,note:['Two tall strokes stand side by side: alif and lam, the Arabic “the”. The dal after them is pulled far out to the left. In ordinary writing it is a small hook.','Zwei hohe Striche stehen nebeneinander: Alif und Lam, der arabische Artikel. Das Dal danach ist weit nach links gezogen. In gewöhnlicher Schrift ist es ein kleiner Haken.']},
  {arabic:'قبل',said:'qabla',means:['before','vor'],from:2752,to:3032,note:['The two dots make the round letter a qaf. Most dots are missing on the bowl, the reader had to know the word.','Die zwei Punkte machen aus dem runden Buchstaben ein Qaf. Die meisten Punkte fehlen auf der Schale, wer las, musste das Wort kennen.']},
  {arabic:'العمل',said:'al-ʿamal',means:['work','der Arbeit'],from:2247,to:2752,note:['Article again, then ʿayn, like an open mouth, and a long empty line to the mim. The painter spread the letters so that the tall strokes stand evenly around the rim.','Wieder der Artikel, dann das ʿAin wie ein offener Mund und eine lange leere Linie bis zum Mim. Der Maler dehnte die Buchstaben, damit die hohen Striche gleichmäßig um den Rand stehen.']},
  {arabic:'يؤمنك',said:'yuʾminuka',means:['protects you','schützt dich'],from:1800,to:2222,note:['The tall letter with the little flag is a kaf: “you”. It is addressed to whoever eats from the bowl.','Der hohe Buchstabe mit dem Fähnchen ist ein Kaf: „dich“. Gemeint ist, wer aus der Schale isst.']},
  {arabic:'من',said:'min',means:['from','vor'],from:1617,to:1800,note:['Only two letters, mim and nun. The dot above belongs to the nun.','Nur zwei Buchstaben, Mim und Nun. Der Punkt darüber gehört zum Nun.']},
  {arabic:'الندم',said:'an-nadam',means:['regret.','Reue.'],from:1002,to:1617,note:['Here the dal is stretched into a wide frame. Compare it with the first word: the same letter, drawn the same way.','Hier ist das Dal zu einem breiten Rahmen gedehnt. Vergleichen Sie es mit dem ersten Wort: derselbe Buchstabe, gleich gezeichnet.']},
  {arabic:'اليمن',said:'al-yumn',means:['Good fortune','Glück'],from:618,to:1002,note:['The proverb is over, a wish begins. The two dots below belong to the ya, the letter y.','Der Spruch ist zu Ende, nun folgt ein Wunsch. Die zwei Punkte unten gehören zum Ya, dem Buchstaben J.']},
  {arabic:'و',said:'wa',means:['and','und'],from:567,to:618,note:['A single letter, joined to nothing on its left.','Ein einzelner Buchstabe, nach links mit nichts verbunden.']},
  {arabic:'السلامة',said:'as-salama',means:['well-being.','Wohlergehen.'],from:0,to:567,note:['The loop is lam and alif, tied into a bow. The word comes from the same root as salam, peace. Then the circle closes and planning begins again.','Die Schleife besteht aus Lam und Alif, zu einem Bogen verschlungen. Das Wort hat dieselbe Wurzel wie Salam, Friede. Dann schließt sich der Kreis, und das Planen beginnt von vorn.']}
]
// The strip starts at this angle on the photograph and runs against the clock; the bowl fills a picture of 1000.
const START=-103.8,angle=x=>(START-x/10)*Math.PI/180
function sector({from,to}){
  const p=(r,x)=>`${(500+r*Math.cos(angle(x))).toFixed(1)} ${(500+r*Math.sin(angle(x))).toFixed(1)}`,large=to-from>1800?1:0
  return `M${p(262,from)}A262 262 0 ${large} 0 ${p(262,to)}L${p(498,to)}A498 498 0 ${large} 1 ${p(498,from)}Z`
}
export function readBowl(){
  let at=-1
  const round=drawing('isBowl','0 0 1000 1000',`<image href="./countries/islam/bowl-above.webp" width="1000" height="1000"/>${words.map((w,i)=>`<path data-n="${i}" d="${sector(w)}"/>`).join('')}`)
  round.setAttribute('aria-label',t('The bowl from above','Die Schale von oben'))
  const strip=drawing('isStrip','0 0 3600 440',`<image href="./countries/islam/reading.webp" width="3600" height="440"/>${words.map((w,i)=>`<rect data-n="${i}" x="${w.from}" width="${w.to-w.from}" height="440"/>`).join('')}`)
  strip.setAttribute('aria-label',t('The writing of the rim, unrolled','Die Schrift des Randes, abgerollt'))
  const typed=make('p','isTyped',words.map((w,i)=>Object.assign(button('',()=>go(i),w.arabic),{ariaLabel:of(w.means)})));typed.lang='ar';typed.dir='rtl'
  const no=make('span','gdNo'),title=make('h3'),arabic=make('p','isArabic'),note=make('p'),said=make('div','gdSaid',no,title,arabic,note)
  arabic.lang='ar';arabic.dir='rtl';said.setAttribute('aria-live','polite')
  const sentence=make('p','isSaying')
  const back=button2(()=>go(at-1),createElement(ArrowRight),t('Back','Zurück')),next=button('cmLink gdNext',()=>go(at===words.length-1?-1:at+1))
  const scroll=make('div','isScroll',strip)
  function go(i){
    at=i
    const w=words[i]
    no.textContent=w?t(`Word ${i+1} of ${words.length}`,`Wort ${i+1} von ${words.length}`):t('Nishapur in Iran, 10th century','Nischapur im Iran, 10. Jahrhundert')
    title.textContent=w?of(w.means).replace(/\.$/,''):t('What does the bowl say?','Was sagt die Schale?')
    arabic.replaceChildren(...w?[w.arabic,Object.assign(make('i','',w.said),{dir:'ltr',lang:'ar-Latn'})]:[])
    note.textContent=w?of(w.note):t('The whole decoration is one sentence. Arabic is read from right to left. On the bowl you begin at the top, just left of the middle, and follow the rim clockwise. Below it the rim is unrolled: begin at its right end.','Der ganze Schmuck ist ein einziger Satz. Arabisch liest man von rechts nach links. Auf der Schale beginnen Sie oben, knapp links der Mitte, und folgen dem Rand im Uhrzeigersinn. Darunter ist der Rand abgerollt: Beginnen Sie am rechten Ende.')
    sentence.replaceChildren(...words.flatMap((x,n)=>[make('span',n===i?'on':n<i?'read':'',of(x.means)),' ']))
    for(const mark of [...round.querySelectorAll('path'),...strip.querySelectorAll('rect')])mark.classList.toggle('on',mark.dataset.n===String(i))
    ;[...typed.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
    back.disabled=i<0
    next.replaceChildren(...i<0?[createElement(ArrowLeft),t('Read the first word','Das erste Wort lesen')]:i===words.length-1?[t('From the beginning','Von vorn')]:[createElement(ArrowLeft),t('Next word','Nächstes Wort')])
    // On a phone the strip is wider than the page.
    if(scroll.scrollWidth>scroll.clientWidth)scroll.scrollTo({left:((w?(w.from+w.to)/2:3600)/3600)*scroll.scrollWidth-scroll.clientWidth/2,behavior:'smooth'})
  }
  for(const svg of [round,strip])svg.onclick=e=>{const n=e.target.dataset.n;if(n)go(+n)}
  const el=make('div','bench isBench',make('div','bnStage isBowlStage',round,scroll),make('div','gdStep',said,make('div','gdMoves isTurned',next,back),sentence,typed,
    make('p','bnNote',t('Photograph: The Metropolitan Museum of Art (CC0), the rim unrolled by this site. Reading after the museum: “Planning before work protects you from regret; prosperity and peace.”','Foto: The Metropolitan Museum of Art (CC0), der Rand abgerollt von dieser Seite. Lesung nach dem Museum: „Planning before work protects you from regret; prosperity and peace.“'))))
  go(-1)
  requestAnimationFrame(()=>{scroll.scrollLeft=scroll.scrollWidth})
  return el
}
