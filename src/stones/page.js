import {createElement,ArrowLeft,ArrowRight,Languages,Paintbrush} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {isSign,letters,printed} from './letters.js'
import {carve,lines} from './stone.js'
import './stones.css'

// How an inscription is shown to be read: the letters as they are carved, each word with its full form and meaning, and the translation.
const signed=text=>text.normalize('NFC')
/** The signs of a word in today's type: joined letters under an arc, lost ones in brackets, damaged ones with a dot below. */
export function typed(signs){
  const el=make('span','typed')
  let open=false
  signs.filter(s=>!s.end&&!s.gap).forEach((s,i,all)=>{
    if(s.lost&&!open){el.append('[');open=true}
    if([...s.c].length>1)el.append(make('span','joined',...[...s.c].map(printed)))
    else el.append(printed(s.c)+(s.hurt?'\u0323':'')+(s.bar?'\u0305':''))
    if(s.lost&&!all[i+1]?.lost){el.append(']');open=false}
  })
  return el
}
/** The carved text with everything to read it. own is an exhibit with stone and full, chosen the word that is open at the start. */
export function reading(own,chosen=-1){
  const {stone}=own,words=stone.words.filter(w=>w!=='/'),greek=words.some(w=>w[4]&&/\p{Script=Greek}/u.test(w[1])),latin=words.some(w=>/^[\p{Script=Latin}\W\d]+$/u.test(w[1]))
  let at=chosen
  const svg=carve(stone,i=>choose(i===at?-1:i)),spots=[...svg.querySelectorAll('.word')]
  const carvedWord=make('span','rdCarved'),whole=make('strong'),meaning=make('span','rdMeaning'),place=make('span','rdPlace')
  const before=button('icon',()=>choose((at<0?words.length:at)-1),createElement(ArrowLeft)),next=button('icon',()=>choose(at+1),createElement(ArrowRight))
  before.ariaLabel=before.title=t('The word before','Das Wort davor');next.ariaLabel=next.title=t('The next word','Das nächste Wort')
  const said=make('div','rdSaid',carvedWord,whole,meaning),bar=make('div','rdBar',before,said,place,next)
  said.setAttribute('aria-live','polite')
  const chips=[]
  function choose(i){
    at=i<-1?words.length-1:i>=words.length?-1:i
    spots.forEach(s=>s.classList.toggle('on',+s.dataset.word===at))
    chips.forEach(([word,chip])=>{chip.classList.toggle('on',word===at);chip.setAttribute('aria-pressed',String(word===at))})
    bar.classList.toggle('open',at>=0)
    const word=words[at]
    if(!word){
      carvedWord.replaceChildren();whole.textContent='';place.textContent=''
      meaning.textContent=t('Tap a word on the stone, or walk through the text word by word.','Tippen Sie auf ein Wort im Stein, oder gehen Sie den Text Wort für Wort durch.')
      return
    }
    carvedWord.replaceChildren(typed(letters(word[0]).filter(s=>!isSign(s.c||''))))
    whole.textContent=signed(word[1])+(word[4]?` (${word[4]})`:'');meaning.textContent=t(word[2],word[3]);place.textContent=`${at+1} / ${words.length}`
    // On a narrow screen a long line is wider than the page.
    const spot=spots.find(s=>+s.dataset.word===at),box=svg.parentElement
    if(spot&&box?.scrollWidth>box?.clientWidth+4){const a=spot.getBoundingClientRect(),b=box.getBoundingClientRect();if(a.left<b.left||a.right>b.right)box.scrollBy({left:a.left-b.left-b.width/3,behavior:'smooth'})}
  }
  const rows=lines(stone).map((line,i)=>{
    const inLine=[...new Set(line.filter(s=>!s.gap).map(s=>s.word))]
    return make('li','',make('span','rdNo',String(i+1)),make('span','rdLine',inLine.map(word=>{
      const signs=line.filter(s=>s.word===word),chip=button('rdWord',()=>choose(word===at?-1:word),typed(signs))
      chips.push([word,chip])
      return chip
    })),make('span','rdFull',inLine.map((word,n)=>{
      // A word that runs over two lines stands in full where it begins.
      const first=lines(stone).findIndex(row=>row.some(s=>s.word===word))===i
      return first?(n?' ':'')+signed(words[word][1]):n?'':'… '
    })))
  })
  const paint=button('rdPaint',()=>{const on=svg.classList.toggle('painted');paint.setAttribute('aria-pressed',String(on));note.hidden=!on},createElement(Paintbrush),t('Paint the letters red','Buchstaben rot ausmalen'))
  paint.setAttribute('aria-pressed','false')
  const note=make('p','rdNote',stone.traces?t('Reconstruction. Red was found in the letters of this stone; tone and strength are our guess.','Rekonstruktion. In den Buchstaben dieses Steins fand man Rot; Ton und Kraft der Farbe sind geschätzt.'):t('Reconstruction. Letters were often filled with red, so that they could be read from afar. For this stone we have no proof.','Rekonstruktion. Buchstaben wurden oft rot ausgemalt, damit man sie von weitem lesen konnte. Für diesen Stein haben wir keinen Beleg.'))
  note.hidden=true
  const signs=lines(stone).flat(),keys=[signs.some(s=>s.lost)&&t('[ ] lost, drawn dashed on the stone','[ ] verloren, im Stein gestrichelt'),signs.some(s=>s.hurt)&&t('dot below: damaged','Punkt darunter: beschädigt'),signs.some(s=>[...s.c||''].length>1)&&t('arc: letters cut as one','Bogen: verbundene Buchstaben'),words.some(w=>w[1].includes('('))&&t('( ) added: left out by the stonecutter','( ) ergänzt: vom Steinmetz abgekürzt')].filter(Boolean)
  const wide=Number(svg.getAttribute('viewBox').split(' ')[2]),sheet=make('div','rdStone',svg)
  sheet.style.setProperty('--least',Math.round(Math.min(wide*.2,760))+'px')
  const el=make('div','reading',make('div','rdTop',make('h3','',t('The letters as they are carved','Die Buchstaben, wie sie im Stein stehen')),paint),note,sheet,bar,
    make('div','rdColumns',make('h3','',t('Line by line','Zeile für Zeile')),make('ol','rdLines',rows),keys.length>0&&make('p','rdKeys',keys.join(' · '))),
    make('blockquote','rdMeans',make('h3','',createElement(Languages),greek&&!latin?t('Translated from Greek','Aus dem Griechischen übersetzt'):t('In English','Auf Deutsch')),make('p','',of(own.full))))
  el.choose=choose
  choose(chosen)
  return el
}
