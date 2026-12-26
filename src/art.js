import {createElement,ArrowLeft,ArrowUpRight,ChevronLeft,ChevronRight,Landmark,MapPin,Paintbrush,Pause,Play,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {music,setMusic} from './music.js'
import {openLink} from './links.js'
import {goBack,leaving} from './trail.js'
import {creditOf,loadArt,yearText} from './artData.js'
import {moreOnMusicians} from './details.js'
import {ateliers} from './ateliers/index.js'
import {paintersAtWork} from './paintersAtWork.js'
import {personPage} from './personPage.js'
import recordings from './pieces.json'
import './art.css'
import {locate} from './files.js'

const t=(en,de)=>language==='de'?de:en
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>{
  const b=make('button',name,...parts)
  b.type='button'
  b.onclick=action
  return b
}
const icon=createElement
const outward=(text,href)=>Object.assign(make('a','outward',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
const image=(src,alt='',lazy)=>Object.assign(new Image(),{src:'./art/'+src+'.webp',alt,decoding:'async',...lazy&&{loading:'lazy'}})
const periods=[
  ['antiquity',['Antiquity','Antike']],['medieval',['Middle Ages','Mittelalter']],['renaissance',['Renaissance','Renaissance']],['baroque',['Baroque','Barock']],
  ['enlightenment',['18th century','18. Jahrhundert']],['romanticism',['Romanticism','Romantik']],['realism',['Realism','Realismus']]
]
const modes=[
  ['works',['Artworks','Kunstwerke']],['artist',['Artists','Künstler']],['atelier',['At the easel','An der Staffelei']],['musician',['Musicians','Musiker']]
]
const bornIn=p=>{
  const year=+(/\d+/.exec(p.b[0])||[-600])[0]
  return /BCE/.test(p.b[0])?-year:year
}

/** The sections Art and Music: a wall of works or people, one of them in detail, and a slide show of what the wall holds. */
export function createArt(leave){
  const el=make('dialog')
  el.id='art'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="artTools"><div class="artModes" role="group"></div><input type="search"><select></select><span role="status"></span><button class="primary" data-slides></button></div>
    <div class="artWall"></div>
    <article class="artOne" tabindex="-1" hidden></article>
    <div class="slides" tabindex="-1" hidden><figure></figure><div class="slideText"></div><div class="slideBar"><button data-by="-1"></button><button data-play></button><button data-by="1"></button><span></span><button data-end></button></div></div>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),wall=q('.artWall'),one=q('.artOne'),search=q('input'),choice=q('select'),slides=q('.slides'),tools=q('.artTools')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  let data,items=[],found=[],mode='works',current=null,trail=[],slide=0,timer=0,playing=false,drawn=''

  // The painters at work above the works and the artists. Vermeer opens the row.
  const painters=paintersAtWork({first:'vermeer-girl-with-a-pearl-earring',open:id=>id?paint({id}):mode==='atelier'||choose('atelier')})

  const nameOf=x=>t(...x.n)
  const dates=p=>p.b[0]?t(...p.b)+' – '+t(...p.d):''
  const facePath=p=>p.p?'artists/'+p.key:null
  // Someone without a known likeness shows the first work instead.
  const picture=x=>x.kind?facePath(x)||(x.works[0]&&'works/'+x.works[0].id):'works/'+x.id
  const initials=x=>make('div','noFace',x.n[0].split(' ').filter(w=>/^\p{Lu}/u.test(w)).map(w=>w[0]).filter((_,i,all)=>!i||i===all.length-1).join(''))
  function collect(){
    for(const [key,p] of Object.entries(data.people)){
      p.key=key
      p.works=data.works.filter(w=>w.by===key)
      p.pieces=data.pieces.filter(w=>w.by===key)
    }
  }
  function list(){
    const order=x=>periods.findIndex(([id])=>id===(x.kind?x:x.person).period)
    const all=mode==='works'||mode==='atelier'?data.works.filter(w=>mode==='works'||ateliers[w.id]).sort((a,b)=>order(a)-order(b)||a.y-b.y):Object.values(data.people).filter(p=>p.kind===mode&&!p.key.startsWith('anon-')).sort((a,b)=>order(a)-order(b)||bornIn(a)-bornIn(b))
    return all.map(x=>{
      const museum=data.museums[x.m]
      const words=x.kind?[...x.n,...x.t,...[...x.works,...x.pieces].flatMap(w=>w.n)]:[...x.n,...x.person.n,...x.t,...museum?[...museum.n,...museum.c]:[],String(Math.abs(x.y))]
      return {x,period:(x.kind?x:x.person).period,words:normalize(words.join(' '))}
    })
  }
  // Pictures of paintings that can be watched at the easel carry a brush.
  const easelMark=()=>make('i','easelMark',icon(Paintbrush)),watch=(x,name)=>ateliers[x.id]&&button(name,()=>paint(x),icon(Paintbrush),t('Watch it being painted','Beim Malen zusehen'))
  function tile({x}){
    const src=picture(x),person=x.kind
    const b=button(person?'faceTile':'workTile',()=>mode==='atelier'&&!current?paint(x):show(x),
      src?image(src+'-s',person?'':nameOf(x),true):initials(x),
      make('span','',make('strong','',nameOf(x)),make('small','',person?dates(x):[x.known&&nameOf(x.person),yearText(x)].filter(Boolean).join(' · '))))
    if(ateliers[x.id]&&(mode!=='atelier'||current))b.append(easelMark())
    if(!person&&x.s){
      const ratio=x.s[0]/x.s[1]
      b.style.setProperty('--ratio',Math.min(2.6,Math.max(.6,ratio)).toFixed(3))
    }
    return b
  }
  function drawWall(){
    const state=mode+language
    if(drawn!==state){
      drawn=state
      items=list()
      wall.replaceChildren(...mode==='musician'?[]:[painters.el],...periods.flatMap(([id,name])=>{
        const part=items.filter(i=>i.period===id)
        if(!part.length)return []
        const box=make('div',mode==='works'||mode==='atelier'?'works':'faces')
        for(const i of part)box.append(i.tile=tile(i))
        const section=make('section','',make('h2','',t(...name)),box)
        for(const i of part)i.section=section
        return [section]
      }))
      painters.el.classList.toggle('all',mode==='atelier')
      if(mode!=='musician')painters.render()
      wall.scrollTop=0
    }
    filter()
  }
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/)
    found=items.filter(i=>!(i.tile.hidden=!((!choice.value||choice.value===i.period)&&terms.every(w=>i.words.includes(w)))))
    for(const section of wall.children)if(section===painters.el)section.hidden=!!(choice.value||search.value.trim())
    else if(section.tagName==='SECTION')section.hidden=!found.some(i=>i.section===section)
    wall.querySelector('.nothing')?.remove()
    if(!found.length)wall.append(make('p','nothing',t('Nothing found. Try another name or period.','Nichts gefunden. Versuchen Sie einen anderen Namen oder Zeitraum.')))
    q('[role=status]').textContent=found.length
    q('[data-slides]').disabled=!found.length
  }
  function labels(){
    const musical=mode==='musician'
    el.setAttribute('aria-label',musical?t('Music','Musik'):t('Art','Kunst'))
    q('h1').textContent=t('Art and music','Kunst und Musik')
    q('[data-back]').setAttribute('aria-label',t('Back','Zurück'))
    search.placeholder=t('Search','Suchen')
    search.setAttribute('aria-label',t('Work, person or museum','Werk, Person oder Museum'))
    const chosen=choice.value,used=new Set(mode==='works'||mode==='atelier'?data.works.filter(w=>mode==='works'||ateliers[w.id]).map(w=>w.person.period):Object.values(data.people).filter(p=>p.kind===mode).map(p=>p.period))
    choice.setAttribute('aria-label',t('Period','Epoche'))
    choice.replaceChildren(new Option(t('All periods','Alle Epochen'),''),...periods.filter(([id])=>used.has(id)).map(([id,name])=>new Option(t(...name),id)))
    choice.value=used.has(chosen)?chosen:''
    q('.artModes').setAttribute('aria-label',t('Show','Zeigen'))
    q('.artModes').replaceChildren(...modes.filter(([id])=>id==='works'||id==='atelier'||Object.values(data.people).some(p=>p.kind===id)).map(([id,name])=>{
      const b=button('',()=>choose(id),t(...name))
      b.setAttribute('aria-pressed',id===mode)
      return b
    }))
    q('[data-slides]').replaceChildren(icon(Play),make('span','',t('Slide show','Präsentation')))
    q('[data-slides]').setAttribute('aria-label',t('Slide show','Präsentation'))
    for(const [name,sign,en,de] of [['by="-1"',ChevronLeft,'Previous','Zurück'],['by="1"',ChevronRight,'Next','Weiter'],['end',X,'Close','Schließen']]){
      const b=q(`.slideBar [data-${name}]`)
      b.replaceChildren(icon(sign))
      b.setAttribute('aria-label',t(en,de))
    }
  }
  function choose(id){
    leaving()
    mode=id
    choice.value=''
    search.value=''
    el.dispatchEvent(new CustomEvent('sectionchange',{detail:id==='musician'?'music':'art'}))
    labels()
    overview()
  }
  function overview(){
    const last=current
    current=null
    trail=[]
    one.hidden=true
    one.replaceChildren()
    wall.hidden=tools.hidden=false
    drawWall()
    const back=last&&items.find(i=>i.x===last)
    back?.tile.scrollIntoView({block:'center'})
    back?.tile.focus({preventScroll:true})
  }
  const toMap=x=>button('mapLink',()=>openLink('#history?event='+encodeURIComponent(x.event)),icon(MapPin),t('Show on the map','Auf der Karte zeigen'))
  function google(x){
    if(x.g)return outward('Google Arts & Culture',x.g)
    const words=x.kind?x.n[0]:(x.known?x.person.n[0]+' ':'')+x.n[0]
    return outward(t('Search Google Arts & Culture','Bei Google Arts & Culture suchen'),'https://artsandculture.google.com/search?q='+encodeURIComponent(words))
  }
  const strip=(title,works)=>works.length&&make('section','more',make('h3','',title),make('div','works',...works.map(w=>tile({x:w}))))
  function workPage(x){
    const museum=data.museums[x.m],frame=button('frame',()=>startSlides(x),image('works/'+x.id,nameOf(x)))
    frame.setAttribute('aria-label',t('Large view','Große Ansicht'))
    const others=x.person.works.filter(w=>w!==x)
    return [make('figure','',frame,watch(x,'primary watch'),creditOf(x.p,data.licences)),make('div','artText',
      make('p','kicker',yearText(x)),make('h2','',nameOf(x)),
      x.known&&button('byLine',()=>show(x.person),facePath(x.person)&&image(facePath(x.person)+'-s'),make('span','',make('strong','',nameOf(x.person)),make('small','',dates(x.person)))),
      make('p','',t(...x.t)),
      museum&&make('div','museum',icon(Landmark),make('div','',make('small','',t('Today','Heute')),make('strong','',t(...museum.n)),make('span','',t(...museum.c)))),
      make('div','artLinks',toMap(x),museum&&(x.url||museum.url)&&outward(x.url?t('Page of the museum','Seite des Museums'):t('Museum website','Website des Museums'),x.url||museum.url),google(x))),
      strip(x.known?t('More by ','Mehr von ')+nameOf(x.person):t('More from this time','Mehr aus dieser Zeit'),others.slice(0,x.known?9:6))]
  }
  function listen(id){
    const piece=recordings.find(p=>p.id===id)
    if(!piece)return
    const audio=Object.assign(make('audio'),{controls:true,preload:'none',src:locate('./music/'+(piece.file||piece.id+'.mp3'))})
    audio.setAttribute('aria-label',t(...piece.name))
    // One sound at a time: the background music and other recordings stop.
    audio.onplay=()=>{
      if(music.on)setMusic(false)
      for(const other of one.querySelectorAll('audio'))if(other!==audio)other.pause()
    }
    return make('div','listen',make('strong','',t(...piece.name)),audio,make('small','',t(...piece.about)))
  }
  // The people of either kind who lived closest to someone in time.
  function company(p){
    const middle=x=>(bornIn(x)+(+(/\d+/.exec(x.d[0])||[0])[0]*(/BCE/.test(x.d[0])?-1:1)||bornIn(x)))/2
    return Object.values(data.people).filter(x=>x!==p&&x.b[0]&&p.b[0]).map(x=>[Math.abs(middle(x)-middle(p)),x]).filter(([gap])=>gap<=40).sort((a,b)=>a[0]-b[0]).slice(0,6).map(([,x])=>x)
  }
  const names=people=>people.flatMap((p,i)=>[i?', ':'',button('',()=>show(p),nameOf(p))])
  function aboutPerson(p){
    const src=picture(p),shown=p.p||p.works[0]?.p,pupils=Object.values(data.people).filter(x=>x.by?.includes(p.key)),near=company(p)
    const life=(label,date,place)=>date[0]&&[label,t(...date)+(place?', '+t(...place):'')]
    return [...personPage({
      portrait:[src?image(src,nameOf(p)):initials(p),shown&&creditOf(shown,data.licences),!p.p&&make('small','artCredit',src?t('This picture shows a work, not the person.','Das Bild zeigt ein Werk, nicht die Person.'):t('No portrait in this collection.','Kein Bildnis in dieser Sammlung.'))],
      dates:dates(p),name:nameOf(p),text:[p.t,p.more?.t].filter(Boolean).map(text=>t(...text)),
      facts:[life(t('Born','Geboren'),p.b,p.from),life(t('Died','Gestorben'),p.d,p.to),
        p.by&&[t('Learned from','Lernte bei'),...names(p.by.map(key=>data.people[key]))],
        pupils.length&&[t('Taught','Unterrichtete'),...names(pupils)],
        p.more&&[t('Stations','Stationen'),...p.more.stations.map(s=>make('div','',yearText(s)+' · '+t(...s.n)))]].filter(Boolean),
      works:[...[...p.works].sort((a,b)=>a.y-b.y).map(w=>{
        const museum=data.museums[w.m]
        return {year:yearText(w),title:nameOf(w),text:t(...w.t),image:image('works/'+w.id+'-s','',true),open:()=>show(w),watch:ateliers[w.id]&&(()=>paint(w)),mark:ateliers[w.id]&&easelMark(),note:museum&&t(...museum.n)+', '+t(...museum.c),links:[watch(w,'mapLink'),toMap(w)].filter(Boolean)}
      }),...[...p.pieces,...p.more?.works||[]].sort((a,b)=>a.y-b.y).map(x=>({year:yearText(x),title:nameOf(x),text:t(...x.t),links:p.pieces.includes(x)?[toMap(x)]:[]}))],
      extra:[p.listen&&make('section','',make('h3','',t('Listen','Anhören')),...p.listen.map(listen))],
      links:[google(p),p.src&&outward(t('Source: ','Quelle: ')+new URL(p.src).hostname.replace('www.',''),p.src)].filter(Boolean)
    }),near.length&&make('section','more',make('h3','',t('From the same time','Aus derselben Zeit')),make('div','faces',...near.map(x=>tile({x}))))]
  }
  function show(x,returning){
    if(!returning)leaving()
    if(current&&!returning)trail.push(current)
    current=x
    const around=found.findIndex(i=>i.x===x),step=by=>button('',()=>{trail=[];show(found[around+by].x,true)},by<0&&icon(ChevronLeft),by<0?t('Previous','Zurück'):t('Next','Weiter'),by>0&&icon(ChevronRight))
    const bar=make('nav','artBar',button('',()=>{if(trail.length)return goBack();leaving();overview()},icon(ArrowLeft),trail.length?nameOf(trail.at(-1)):t('Overview','Übersicht')),make('span','spacer'))
    if(around>=0){
      const [before,after]=[step(-1),step(1)]
      before.disabled=!around
      after.disabled=around===found.length-1
      bar.append(before,after)
    }
    one.replaceChildren(bar,make('div',x.kind?'personPage':'artPage',...x.kind?aboutPerson(x):workPage(x)))
    wall.hidden=tools.hidden=true
    one.hidden=false
    one.scrollTop=0
    one.focus({preventScroll:true})
  }

  // The artist at work on this picture, over everything else.
  let atelier
  async function paint(x,leave=goBack){
    leaving()
    const [{createAtelier},data]=await Promise.all([import('./atelier.js'),ateliers[x.id]()]).catch(e=>{
      // After an update of the website src/main.js loads the page again, which then opens this painting.
      history.replaceState(history.state,'','#art?paint='+x.id)
      throw e
    })
    if(!el.open||atelier)return
    atelier=createAtelier(data,leave)
    atelier.leave=leave
    atelier.work=x
    el.append(atelier)
    atelier.start().catch(e=>{console.error(e);leave()})
  }
  function leaveEasel(){
    atelier?.stop()
    atelier?.remove()
    atelier=null
  }

  // The slide show leads through everything on the wall, or starts at one work.
  let shown=[]
  function startSlides(x){
    shown=found.map(i=>i.x)
    if(x&&!shown.includes(x))shown=x.person.works
    slide=x?shown.indexOf(x):0
    slides.hidden=false
    playing=!x
    draw()
    slides.focus()
  }
  function draw(){
    const x=shown[slide],src=picture(x),figure=q('.slides figure'),img=src&&image(src,nameOf(x))
    figure.replaceChildren(img||initials(x))
    const credit=x.p||x.works?.[0]?.p,museum=data.museums[x.m]
    q('.slideText').replaceChildren(make('h2','',nameOf(x)),make('p','kicker',x.kind?dates(x):[x.known&&nameOf(x.person),yearText(x),museum&&t(...museum.n)+', '+t(...museum.c)].filter(Boolean).join(' · ')),make('p','',t(...x.t)),
      x.pieces?.length?make('p','',x.pieces.map(p=>nameOf(p)+' ('+yearText(p)+')').join(' · ')):'',credit?creditOf(credit,data.licences):'')
    q('.slideBar span').textContent=slide+1+' / '+shown.length
    q('[data-play]').replaceChildren(icon(playing?Pause:Play))
    q('[data-play]').setAttribute('aria-label',playing?t('Pause','Anhalten'):t('Play','Abspielen'))
    const next=shown[(slide+1)%shown.length]
    if(picture(next))image(picture(next))
    clearTimeout(timer)
    // Long texts stay longer.
    if(playing)timer=setTimeout(()=>turn(1),5000+45*t(...x.t).length)
  }
  function turn(by){
    slide=(slide+by+shown.length)%shown.length
    draw()
  }
  function endSlides(){
    if(slides.hidden)return
    clearTimeout(timer)
    playing=false
    slides.hidden=true
    // It leaves the reader at the work seen last.
    if(current&&shown[slide]!==current)show(shown[slide],true)
  }
  q('[data-slides]').onclick=()=>startSlides()
  q('[data-end]').onclick=endSlides
  q('[data-play]').onclick=()=>{playing=!playing;draw()}
  for(const b of slides.querySelectorAll('[data-by]'))b.onclick=()=>turn(+b.dataset.by)
  search.oninput=choice.onchange=()=>{filter();wall.scrollTop=0}
  const back=()=>{
    if(atelier)atelier.leave()
    else if(!slides.hidden)endSlides()
    else return false
    return true
  }
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('cancel',e=>{if(back())e.preventDefault()})
  el.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&back())e.preventDefault()
    if(slides.hidden||!['ArrowLeft','ArrowRight',' '].includes(e.key)||e.target.closest('button')&&e.key===' ')return
    e.preventDefault()
    if(e.key===' '){playing=!playing;draw()}
    else turn(e.key==='ArrowLeft'?-1:1)
  })
  el.addEventListener('close',()=>{
    leaveEasel()
    endSlides()
    for(const audio of one.querySelectorAll('audio'))audio.pause()
  })
  onLanguage(()=>{
    if(!data)return
    labels()
    drawWall()
    if(current)show(current,true)
    if(!slides.hidden)draw()
  })
  el.place=()=>{
    const was={mode,current,trail:[...trail],search:search.value,period:choice.value,work:atelier?.work,leave:atelier?.leave}
    return async()=>{
      mode=was.mode
      labels()
      search.value=was.search
      choice.value=was.period
      drawWall()
      trail=was.trail
      if(was.current)show(was.current,true)
      if(was.work)await paint(was.work,was.leave)
    }
  }
  /** Opens #art, #music, #art?paint=ID for the artist at work, #art?work=ID and #art?person=KEY, also with #music. */
  el.start=async link=>{
    if(!data){
      const [art,details]=await Promise.all([loadArt(),moreOnMusicians()])
      data=art
      for(const [key,more] of Object.entries(details))if(data.people[key])data.people[key].more=more
      collect()
    }
    const query=new URLSearchParams(link.split('?')[1]),person=data.people[query.get('person')],work=data.works.find(w=>w.id===query.get('work'))
    // ?show=artists opens the artists at once.
    mode=person?person.kind:link.startsWith('#music')?'musician':query.get('show')==='artists'?'artist':query.get('show')==='atelier'||ateliers[query.get('paint')]?'atelier':'works'
    current=null
    search.value=''
    labels()
    choice.value=''
    painters.restart()
    if(!el.open)el.showModal()
    overview()
    if(person||work)show(person||work)
    leaveEasel()
    if(ateliers[query.get('paint')])await paint({id:query.get('paint')},leaveEasel)
  }
  return el
}
