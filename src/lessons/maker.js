import {createElement,ArrowUpRight,Plus,Shuffle,Trash2,X} from 'lucide'
import {language} from '../i18n.js'
import {locate} from '../files.js'
import {links,openLink,sectionOf} from '../links.js'
import {search,termsOf} from '../searchRank.js'
import {describe,pictureOf} from '../keepInfo.js'
import {stored as shelves} from '../collectionSync.js'
import {FAVOURITES,VISITED,nameOf} from '../keep.js'
import {button,make,of,t} from '../biology/parts.js'
import {most,tasksOf} from './own.js'
import {clear,keep,put,readPage,stored} from './read.js'
import {dots,mixed} from './sheet.js'
import {qr} from './qr.js'

// The sheet that a teacher makes: pages of Orbiseum on the left, the tasks drawn from them on the right.
const names={gap:['Fill the gaps','Lückentext'],truth:['True or false','Richtig oder falsch'],facts:['Look up facts','Angaben nachschlagen'],order:['Put in order','In die richtige Reihenfolge'],match:['Match names and texts','Namen und Texte zuordnen'],
  picture:['Describe the picture','Bild beschreiben'],look:['Discover the page','Die Seite erkunden'],sum:['Summarise','Zusammenfassen']}
const asks={gap:['Fill the gaps with the words below.','Fülle die Lücken mit den Wörtern darunter.'],truth:['True or false? Tick, and correct what is false.','Richtig oder falsch? Kreuze an und berichtige, was falsch ist.'],
  facts:['Look it up in Orbiseum and complete the facts.','Sieh in Orbiseum nach und ergänze die Angaben.'],order:['What came first? Number the lines in the right order.','Was war zuerst? Nummeriere die Zeilen in der richtigen Reihenfolge.'],match:['Which text belongs to which name? Write the right letter on the line.','Welcher Text gehört zu welchem Namen? Schreibe den richtigen Buchstaben auf die Linie.'],
  picture:['Look at the picture closely. What does it show? What stands out?','Sieh dir das Bild genau an. Was zeigt es? Was fällt dir auf?'],look:['Open the page in Orbiseum and look around. Note three things that the text above does not say.','Öffne die Seite in Orbiseum und sieh dich um. Notiere drei Dinge, die nicht im Text oben stehen.'],sum:['Sum up the text in three sentences of your own.','Fasse den Text in drei eigenen Sätzen zusammen.']}
const two=text=>[text,text]
const lines=many=>make('div','leLines',Array.from({length:many},()=>make('i')))
const code=(link,name)=>{
  const made=qr('https://orbiseum.com/'+link),el=make('div','leCode')
  if(made)el.innerHTML=`<svg viewBox="-1 -1 ${made[0]+2} ${made[0]+2}" role="img"><path d="${dots(...made)}"/></svg>`
  el.firstChild?.setAttribute('aria-label',t('Code to scan for ','Code zum Scannen für ')+name)
  return made?el:null
}
// One gap or one fact alone is no task.
const least=k=>['gap','facts'].includes(k)?2:1
const openTask={picture:5,look:3,sum:4}

/** kinds, field: how the ready sheets draw their tasks and fields. answers(): whether this is the copy of the teacher. */
export function maker({kinds,field,answers}){
  let own=stored(),index,typed=0,busy=false
  const panel=make('div','lePlan leMaker'),paper=make('article','leSheet leOwn'),note=make('p','leHint')
  note.setAttribute('role','status')
  const save=()=>keep(own)
  const redraw=()=>{save();drawPanel();drawSheet()}
  const title=()=>own.title||(own.items.length===1?own.items[0].name:t('Worksheet','Arbeitsblatt'))

  /** Reads the pages that were only named so far, one after the other. */
  async function fill(){
    if(busy)return
    busy=true
    try{
      for(let item;item=own.items.find(i=>!i.read&&!i.failed);){
        drawPanel()
        let found=null,known={}
        try{[found,known]=await Promise.all([item.text.length?item:readPage(item.link,item.name),describe(item.link).catch(()=>({}))])}catch(error){console.warn(error)}
        // It may have been taken off meanwhile.
        if(!own.items.includes(item))continue
        enrich(item,found,known)
        redraw()
      }
    }finally{busy=false;drawPanel()}
  }
  function enrich(item,found,{name,picture}){
    const i=language==='de'?1:0
    if(found){const {name:head,...more}=found;Object.assign(item,more,{name:item.name||head})}
    if(name)item.name=name[i]
    // The picture of the section says nothing about this page.
    if(picture&&picture!==pictureOf(links[sectionOf(item.link)]||'')&&picture!==item.picture){item.picture=picture.replace(/^(art\/works\/.+)-s\.webp$/,'$1.webp');item.credit=''}
    const event=decodeURIComponent(item.link).match(/[?&]event=(-?\d+) /),noted=item.note?.match(/(?:^|\s)(\d{1,4}) (BCE|v\. Chr\.)|(?:^|\s)(1\d{3}|20\d\d)(?!\d)/)
    item.year=event?+event[1]:noted?noted[1]?-noted[1]:+noted[3]:undefined
    if(!item.text.length&&item.note&&!found)item.failed=true
    else item.read=true
    // Several pages share the sheet.
    if(own.items.length>1){let sum=0;item.text=item.text.filter((text,n)=>!n||(sum+=text.length)<420)}
  }
  function add(list){
    save()
    const many=put(list)
    own=stored()
    note.textContent=many<list.length?own.items.length>=most?t(`A sheet holds ${most} pages.`,`Ein Blatt fasst ${most} Seiten.`):t('This page is on the sheet already.','Diese Seite ist schon auf dem Blatt.'):''
    redraw()
    fill()
  }

  const field0=make('input'),results=make('ul','leFound')
  field0.type='search'
  field0.oninput=async()=>{
    const turn=++typed,terms=termsOf(field0.value)
    if(!terms.length)return results.replaceChildren()
    try{
      index??=(await import('../searchIndex.js')).sources.map(s=>({...s,list:s.load().catch(()=>[])})).sort((a,b)=>(a.id==='events')-(b.id==='events'))
      const found=(await Promise.all(index.map(async s=>search(await s.list,terms,s.id==='events'?4:3,language).best))).flat()
      if(turn!==typed)return
      const rows=found.filter(e=>!['lessons','start','request','report'].includes(sectionOf(e.to)))
      results.replaceChildren(...rows.length?rows.slice(0,24).map(e=>make('li','',button('',()=>{field0.value='';results.replaceChildren();add([{link:e.to,name:of(e.names),note:of(e.note)}]);field0.focus()},createElement(Plus),make('span','',make('strong','',of(e.names)),make('small','',of(e.note)))))):[make('li','leHint',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.'))])
    }catch(error){console.error(error);results.replaceChildren(make('li','leHint',t('The search could not be loaded.','Die Suche konnte nicht geladen werden.')))}
  }
  const more=make('textarea')
  more.rows=2;more.maxLength=400
  function drawPanel(){
    const i=language==='de'?1:0,part=(name,...parts)=>make('section','',make('h3','',name),...parts)
    field0.placeholder=t('Castle, ship, event, person …','Burg, Schiff, Ereignis, Person …')
    field0.setAttribute('aria-label',t('Search all of Orbiseum','Ganz Orbiseum durchsuchen'))
    more.placeholder=t('Type a question','Frage eingeben')
    more.setAttribute('aria-label',t('Question of your own','Eigene Frage'))
    const possible=tasksOf(own),able=Object.keys(names).filter(k=>openTask[k]?k!=='picture'||own.items.some(i=>i.picture):possible[k].length>=least(k))
    const held=Map.groupBy(shelves().filter(r=>!r.deleted&&r.folder!==VISITED),r=>r.folder),shelf=make('select')
    shelf.append(new Option(t('From my collections …','Aus meinen Sammlungen …'),''),...[...held].map(([folder,rows])=>new Option((folder===FAVOURITES?t('Favourites','Favoriten'):folder)+' · '+rows.length,folder)))
    shelf.setAttribute('aria-label',t('Add a collection','Sammlung hinzufügen'))
    shelf.onchange=()=>add(held.get(shelf.value).map(r=>({link:r.link,name:nameOf(r,i)})))
    const item=x=>make('li','',make('span','',make('strong','',x.name),make('small','',x.read?'':x.failed?t('Could not be read. Type a text on the sheet.','Ließ sich nicht lesen. Schreiben Sie einen Text auf das Blatt.'):t('Reading the page …','Seite wird gelesen …'))),
      label(button('icon',()=>openLink(x.link),createElement(ArrowUpRight)),t('Open ','Öffnen: ')+x.name),label(button('icon',()=>{own.items.splice(own.items.indexOf(x),1);redraw()},createElement(X)),t('Remove ','Entfernen: ')+x.name))
    const choice=k=>{
      const box=make('input'),row=make('label','',box,of(names[k]))
      box.type='checkbox';box.checked=!own.off.includes(k)
      box.onchange=()=>{own.off=box.checked?own.off.filter(x=>x!==k):[...own.off,k];save();drawSheet()}
      return make('li','',row)
    }
    const full=own.items.length>=most
    panel.replaceChildren(...[make('p','leKicker',t('For the teacher','Für die Lehrkraft')),make('h2','',t('Make your own worksheet','Eigenes Arbeitsblatt')),
      make('p','leFacts',t('Choose pages of Orbiseum. Their texts and pictures become a sheet with tasks. Click a text on the sheet to change it.','Wählen Sie Seiten von Orbiseum. Aus ihren Texten und Bildern wird ein Blatt mit Aufgaben. Klicken Sie auf dem Blatt auf einen Text, um ihn zu ändern.')),
      own.items.length&&own.language!==language?make('div','leNote',t('The texts are still in German.','Die Texte sind noch auf Englisch.'),' ',button('leText',()=>{own.language=language;own.title='';own.items=own.items.map(({link,name})=>({link,name,text:[],facts:[],dates:[]}));redraw();fill()},t('Read them in English','Auf Deutsch einlesen'))):null,
      part(t('Pages','Seiten')+(own.items.length?` · ${own.items.length}/${most}`:''),own.items.length?make('ul','leItems',own.items.map(item)):null,full?null:field0,full?null:results,full||!held.size?null:shelf,note),
      own.items.length?part(t('Tasks','Aufgaben'),make('ul','leChoices',able.map(choice)),button('leText',()=>{own.seed++;save();drawPanel();drawSheet()},createElement(Shuffle),t('Draw other tasks','Andere Aufgaben ziehen'))):null,
      own.items.length?part(t('Questions of your own','Eigene Fragen'),own.asks.length?make('ul','leItems',own.asks.map((text,n)=>make('li','',make('span','',text),label(button('icon',()=>{own.asks.splice(n,1);redraw()},createElement(X)),t('Remove question','Frage entfernen'))))):null,more,
        button('leText',()=>{const text=more.value.trim();if(text){own.asks.push(text);more.value='';redraw();more.focus()}},createElement(Plus),t('Add question','Frage hinzufügen'))):null,
      own.items.length?button('leText leClear',()=>{own=clear();note.textContent='';redraw()},createElement(Trash2),t('Start a new sheet','Neues Blatt beginnen')):null].filter(Boolean))
  }
  const label=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}

  /** A text that can be changed on the sheet. */
  function write(el,text,name,change){
    el.textContent=text
    try{el.contentEditable='plaintext-only'}catch{el.contentEditable='true'}
    el.setAttribute('role','textbox')
    el.setAttribute('aria-label',name)
    el.spellcheck=false
    el.onblur=()=>{
      const now=el.innerText.replace(/\s+/g,' ').trim()
      if(now===text)return
      text=now
      change(now)
      save()
      drawPanel()
      tasks()
    }
    return el
  }
  const own2={
    gap:rows=>[make('ol','leGaps',rows.map(r=>make('li','',r.before,make('b','leBlank leWide',answers()?r.word:''),r.after))),make('p','leBank',mixed(rows,'bank'+own.seed).map(r=>make('span','',r.word)))],
    facts:rows=>make('dl','leLookUp',rows.flatMap(([name,value])=>[make('dt','',name),make('dd',answers()?'leAnswer':'',answers()?value:'')])),
    truth:rows=>kinds.truth({rows:rows.map(r=>[two(r.text),r.right,r.right?['That is right.','Das stimmt.']:[`The right year is ${r.was}.`,`Richtig ist das Jahr ${r.was}.`]])}),
    order:rows=>kinds.order({rows:rows.map(([year,text])=>[two(text),year])},{lesson:{id:'order'+own.seed}}),
    match:rows=>kinds.match({},{lesson:{id:'match'+own.seed},data:{words:rows.map(r=>r.map(two))}})}
  const list=make('div','leTasks')
  function tasks(){
    const made=tasksOf(own),rows=[]
    for(const k of ['gap','truth','facts','order','match','picture','look','sum']){
      if(own.off.includes(k)||(openTask[k]?k==='picture'&&!own.items.some(i=>i.picture):made[k].length<least(k)))continue
      rows.push([of(asks[k]),openTask[k]?answers()?make('p','leAnswer',t('Answers differ.','Individuelle Lösungen.')):lines(openTask[k]):own2[k](made[k])])
    }
    for(const text of own.asks)rows.push([text,answers()?make('p','leAnswer',t('Answers differ.','Individuelle Lösungen.')):lines(4)])
    list.replaceChildren(...rows.map(([ask,body],i)=>make('section','leTask',make('h3','',make('b','',i+1),make('span','',ask)),body)))
  }
  function drawSheet(){
    const many=own.items.length>1
    if(!own.items.length)return paper.replaceChildren(make('p','leNone',t('The sheet is still empty. Search for a page, or open one anywhere in Orbiseum and choose “Worksheet from this page” in the menu More.','Das Blatt ist noch leer. Suchen Sie eine Seite oder öffnen Sie eine irgendwo in Orbiseum und wählen Sie im Menü Mehr „Arbeitsblatt aus dieser Seite“.')))
    const head=write(make('h2'),title(),t('Title','Titel'),text=>{own.title=text})
    const story=item=>{
      const img=item.picture&&Object.assign(new Image(),{src:locate('./'+item.picture),alt:item.name,decoding:'async'}),figure=img&&make('figure','',img,item.credit&&make('figcaption','',item.credit))
      if(img){img.onload=()=>figure.classList.toggle('leTall',img.naturalHeight>img.naturalWidth*1.1);img.onerror=()=>figure.remove()}
      const texts=item.text.length?item.text:['']
      return make('div','leStory',many&&make('h3','',item.name),figure,texts.map((text,n)=>write(make('p'),text||(item.read||item.failed?item.note||t('Type a text here.','Hier Text eingeben.'):'…'),t('Text','Text'),now=>{item.text[n]=now;item.text=item.text.filter(Boolean)})))
    }
    tasks()
    paper.replaceChildren(answers()?make('p','leFields leTeacher',t('Answers, for the teacher','Lösungen, für die Lehrkraft')):make('div','leFields',field(t('Name','Name'),true),field(t('Class','Klasse')),field(t('Date','Datum'))),
      head,...own.items.map(story),list,
      make('footer',many?'leMany':'',own.items.map(item=>make('div','',code(item.link,item.name),make('p','',many?make('strong','',item.name):[t('Look for yourself: scan the code.','Sieh selbst nach: Scanne den Code.'),make('br'),t('Text and picture credits: ','Text und Bildnachweis: '),make('strong','','orbiseum.com')]))),many&&make('p','leFrom',t('Scan a code to open its page. Texts and picture credits: ','Scanne einen Code, um seine Seite zu öffnen. Texte und Bildnachweise: '),make('strong','','orbiseum.com'))))
  }
  return {panel,paper,
    /** The sheet may have changed since: a page was added elsewhere. */
    open(){own=stored();note.textContent='';drawPanel();drawSheet();fill()},
    draw(){drawPanel();drawSheet()}}
}
