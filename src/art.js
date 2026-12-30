import {createElement,ArrowLeft,ArrowUpRight,Box,ChevronLeft,ChevronRight,Landmark,MapPin,Paintbrush,Pause,Play,X,ZoomIn,ZoomOut} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {music,setMusic} from './music.js'
import {openLink} from './links.js'
import {goBack,leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {creditOf,loadArt,yearText} from './artData.js'
import {moreOnMusicians} from './details.js'
import {ateliers} from './ateliers/index.js'
import {depths} from './depths/index.js'
import {paintersAtWork} from './paintersAtWork.js'
import {personPage} from './personPage.js'
import {display,exhibit,hall,hallPlan,museumNav,pale,showSize} from './museum.js'
import {pictureZoom} from './pictureZoom.js'
import {trueSize} from './trueSize.js'
import {artModels,modelView} from './artModels.js'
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
// The colour is that of the wall on which the portraits of this period hang.
const periods=[
  ['antiquity',['Antiquity','Antike'],'#8a3a2d'],['medieval',['Middle Ages','Mittelalter'],'#2c3b59'],['renaissance',['Renaissance','Renaissance'],'#4b6352'],['baroque',['Baroque','Barock'],'#5f2136'],
  ['enlightenment',['18th century','18. Jahrhundert'],'#58797d'],['romanticism',['Romanticism','Romantik'],'#3c5069'],['realism',['Realism','Realismus'],'#6d6456']
]
const modes=[
  ['works',['Artworks','Kunstwerke']],['artist',['Artists','Künstler']],['atelier',['At the easel','An der Staffelei']],['depth',['Into the depth','In die Tiefe']],['musician',['Musicians','Musiker']]
]
const bornIn=p=>{
  const year=+(/\d+/.exec(p.b[0])||[-600])[0]
  return /BCE/.test(p.b[0])?-year:year
}

// Freestanding exhibits: statues, and small things under glass.
const stands=x=>x.k==='o'||x.k==='c'
/** Width and height of a work on the wall in pixels. The larger work is the larger picture, but evened out: at one scale the Mona Lisa would be a stamp beside the Wedding at Cana. */
export function onTheWall({k,cm:[height,width],s,cut}){
  const [w,h]=cut||s,ratio=w/h
  // A building would push all others off the floor.
  if(k==='o'||k==='c'){const tall=Math.min(32*height**.36,430/ratio);return [tall*ratio,tall]}
  const side=27*Math.sqrt(height*(width||height*ratio))**.38
  return [side*Math.sqrt(ratio),side/Math.sqrt(ratio)]
}

/** The sections Art and Music: a museum with halls of works or people, one of them in detail, and a slide show of what the halls hold. */
export function createArt(leave){
  const el=make('dialog')
  el.id='art'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="artTools"><div class="artModes" role="group"></div><input type="search"><select></select><span role="status"></span><button class="primary" data-slides></button></div>
    <div data-plan></div>
    <div class="artWall"></div>
    <article class="artOne" tabindex="-1" hidden></article>
    <div class="slides" tabindex="-1" hidden><figure></figure><div class="slideText"></div><div class="slideBar"><button data-by="-1"></button><button data-play></button><button data-by="1"></button><span></span><button data-zoom></button><button data-end></button></div></div>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),wall=q('.artWall'),one=q('.artOne'),search=q('input'),choice=q('select'),slides=q('.slides'),tools=q('.artTools')
  let nav=museumNav('art')
  header.after(nav)
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  let data,items=[],found=[],mode='works',current=null,trail=[],slide=0,timer=0,playing=false,drawn=''

  // The painters at work above the works and the artists. Vermeer opens the row.
  const painters=paintersAtWork({first:'vermeer-girl-with-a-pearl-earring',open:id=>id?paint({id}):mode==='atelier'||choose('atelier')})

  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  q('[data-plan]').replaceWith(plan.el)
  const zoomSign=on=>{
    q('[data-zoom]').replaceChildren(icon(on?ZoomOut:ZoomIn))
    q('[data-zoom]').setAttribute('aria-label',on?t('Whole picture','Ganzes Bild'):t('Enlarge','Vergrößern'))
  }
  const zoom=pictureZoom(q('.slides figure'),on=>{
    zoomSign(on)
    // Whoever looks at a detail is not hurried on.
    if(on&&playing){playing=false;draw(true)}
  })

  const nameOf=x=>t(...x.n)
  const dates=p=>p.b[0]?t(...p.b)+' – '+t(...p.d):''
  const facePath=p=>p.p?'artists/'+p.key:null
  // Someone without a known likeness shows the first work instead.
  const picture=x=>x.kind?facePath(x)||(x.works[0]&&'works/'+x.works[0].id):'works/'+x.id
  // The sharp picture, without its background where the work stands free.
  const largest=x=>x.cut?'cut/large/'+x.id:picture(x)
  const initials=x=>make('div','noFace',x.n[0].split(' ').filter(w=>/^\p{Lu}/u.test(w)).map(w=>w[0]).filter((_,i,all)=>!i||i===all.length-1).join(''))
  function collect(){
    for(const [key,p] of Object.entries(data.people)){
      p.key=key
      p.works=data.works.filter(w=>w.by===key)
      p.pieces=data.pieces.filter(w=>w.by===key)
    }
    data.halls.forEach((room,i)=>{
      room.number=i+1
      room.w=room.w.map(id=>data.works.find(w=>w.id===id))
      for(const w of room.w)w.hall=room
    })
  }
  // Modes that show works in the halls: all, those that can be watched being painted, those one can step into.
  const inHalls=()=>mode==='works'||mode==='atelier'||mode==='depth',chosenFor=w=>mode==='works'||(mode==='depth'?depths:ateliers)[w.id]
  function list(){
    const order=x=>periods.findIndex(([id])=>id===(x.kind?x:x.person).period)
    const all=inHalls()?data.halls.flatMap(room=>room.w).filter(chosenFor):Object.values(data.people).filter(p=>p.kind===mode&&!p.key.startsWith('anon-')).sort((a,b)=>order(a)-order(b)||bornIn(a)-bornIn(b))
    return all.map(x=>{
      const museum=data.museums[x.m]
      const words=x.kind?[...x.n,...x.t,...[...x.works,...x.pieces].flatMap(w=>w.n)]:[...x.n,...x.person.n,...x.t,...museum?[...museum.n,...museum.c]:[],String(Math.abs(x.y))]
      return {x,period:(x.kind?x:x.person).period,words:normalize(words.join(' '))}
    })
  }
  // Pictures of paintings that can be watched at the easel carry a brush.
  const easelMark=()=>make('i','easelMark',icon(Paintbrush)),watch=(x,name)=>ateliers[x.id]&&button(name,()=>paint(x),icon(Paintbrush),t('Watch it being painted','Beim Malen zusehen'))
  const stepInto=(x,name)=>depths[x.id]&&button(name,()=>enter(x),icon(Box),t('Step into the picture','Ins Bild hineingehen'))
  const faceTile=p=>button('faceTile',()=>show(p),picture(p)?image(picture(p)+'-s','',true):initials(p),make('span','',make('strong','',nameOf(p)),make('small','',dates(p))))
  /** The preview is too small for the largest works on a sharp screen. */
  function sharpEnough(picture,x){
    const size=onTheWall(x).map(side=>side*showSize()),[w,h]=x.cut||x.s
    if(Math.max(...size)<=(x.cut?430:300))return
    picture.sizes=`(max-width:700px) ${Math.round(size[0]*.68)}px, ${Math.round(size[0])}px`
    picture.srcset||=x.cut?`./art/cut/${x.id}.webp ${w}w, ./art/cut/large/${x.id}.webp ${w*2}w`:`./art/works/${x.id}-s.webp ${Math.round(w*Math.min(1,800/w,480/h))}w, ./art/works/${x.id}.webp ${w}w`
  }
  addEventListener('museumsize',()=>{for(const {x,tile} of items)if(!x.kind)sharpEnough(tile.querySelector('img'),x)})
  /** A work in its frame or free of its background. On the wall it has a size of its own, large it fills the place. */
  function framed(x,large){
    const box=make('span','work kind-'+x.k+' frame-'+x.hall.f),cut=x.cut
    const picture=image(large?largest(x):cut?'cut/'+x.id:'works/'+x.id+'-s',nameOf(x),!large)
    const [w,h]=cut?x.cut:x.s
    picture.width=w;picture.height=h
    if(!large){
      const size=onTheWall(x)
      box.style.setProperty('--w',size[0].toFixed(1))
      box.style.setProperty('--ratio',(w/h).toFixed(3))
      sharpEnough(picture,x)
    }
    box.append(picture)
    return box
  }
  const label=x=>[nameOf(x),...x.kind?[dates(x)]:[x.known&&nameOf(x.person),yearText(x)]]
  function onShow(i){
    const {x}=i
    let thing
    if(x.kind){
      const src=picture(x)
      thing=make('span','work face',src?image(src+'-s','',true):initials(x))
    }else{
      thing=framed(x)
      if(ateliers[x.id]&&mode!=='atelier'&&mode!=='depth')thing.append(easelMark())
    }
    return i.tile=exhibit({thing,cased:x.k==='c',open:()=>mode==='atelier'?paint(x):mode==='depth'?enter(x):show(x),label:label(x)})
  }
  // Works hang in the halls of the museum, portraits in one hall for each period.
  const rooms=()=>inHalls()?data.halls.map(room=>({number:room.number,title:t(...room.n),dates:t(...room.d),text:t(...room.t),wall:room.c,items:items.filter(i=>i.x.hall===room)})):
    periods.map(([id,name,wall])=>({title:t(...name),wall,items:items.filter(i=>i.period===id)})).filter(room=>room.items.length).map((room,i)=>({number:i+1,...room}))
  function drawWall(){
    const state=mode+language
    if(drawn!==state){
      drawn=state
      items=list()
      const shown=rooms().filter(room=>room.items.length).map(room=>{
        const standing=room.items.filter(i=>stands(i.x)),el=hall({...room,hanging:room.items.filter(i=>!stands(i.x)).map(onShow),standing:standing.map(onShow)})
        for(const i of room.items)i.section=el
        return {...room,el}
      })
      const next=museumNav('art');nav.replaceWith(next);nav=next
      wall.replaceChildren(...mode==='musician'||mode==='depth'?[]:[painters.el],...shown.map(room=>room.el))
      painters.el.classList.toggle('all',mode==='atelier')
      if(mode!=='musician')painters.render()
      wall.scrollTop=0
      plan.draw(shown)
    }
    filter()
  }
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/)
    found=items.filter(i=>!(i.tile.hidden=!((!choice.value||choice.value===i.period)&&terms.every(w=>i.words.includes(w)))))
    for(const section of wall.children)if(section===painters.el)section.hidden=!!(choice.value||search.value.trim())
    else if(section.tagName==='SECTION')section.hidden=!found.some(i=>i.section===section)
    wall.classList.toggle('searched',!!search.value.trim())
    plan.draw()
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
    const chosen=choice.value,used=new Set(inHalls()?data.works.filter(chosenFor).map(w=>w.person.period):Object.values(data.people).filter(p=>p.kind===mode).map(p=>p.period))
    choice.setAttribute('aria-label',t('Period','Epoche'))
    choice.replaceChildren(new Option(t('All periods','Alle Epochen'),''),...periods.filter(([id])=>used.has(id)).map(([id,name])=>new Option(t(...name),id)))
    choice.value=used.has(chosen)?chosen:''
    q('.artModes').setAttribute('aria-label',t('Show','Zeigen'))
    q('.artModes').replaceChildren(...modes.filter(([id])=>['works','atelier','depth'].includes(id)||Object.values(data.people).some(p=>p.kind===id)).map(([id,name])=>{
      const b=button('',()=>choose(id),t(...name))
      b.setAttribute('aria-pressed',id===mode)
      return b
    }))
    q('[data-slides]').replaceChildren(icon(Play),make('span','',t('Slide show','Präsentation')))
    q('[data-slides]').setAttribute('aria-label',t('Slide show','Präsentation'))
    zoomSign(false)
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
    noModel()
    current=null
    trail=[]
    one.hidden=true
    one.replaceChildren()
    wall.hidden=nav.hidden=tools.hidden=plan.el.hidden=false
    one.classList.remove('onWall')
    drawWall()
    plan.draw()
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
  const strip=(title,works)=>works.length&&make('section','more',make('h3','',title),display(works.map(w=>{
    const thing=framed(w)
    if(ateliers[w.id])thing.append(easelMark())
    return exhibit({thing,cased:w.k==='c',standing:stands(w),open:()=>show(w),label:label(w)})
  })))
  // Height and width, where a museum gives them for what the picture shows.
  function measures(x){
    if(x.about)return
    const [h,w]=x.cm,number=v=>v.toLocaleString(language==='de'?'de-DE':'en-GB')
    return w?number(h)+' × '+number(w)+' cm':t('Height ','Höhe ')+number(h)+' cm'
  }
  function beside(x){
    const [height,width]=x.cm
    if(x.about||x.k==='v'||x.k==='b'||x.k==='t'&&!width)return
    const [w,h]=x.cut||x.s
    return make('div','besideYou',trueSize({height,width:width||height*w/h,stands:stands(x),src:'./art/'+(x.cut?'cut/'+x.id:'works/'+x.id+'-s')+'.webp'}),
      make('small','',Math.max(height,width||0)<45?t('In true proportion to a hand','Im wahren Verhältnis zu einer Hand'):t('In true proportion to a visitor 1.70 m tall','Im wahren Verhältnis zu einem Besucher von 1,70 m')))
  }
  function credit(x){
    const line=creditOf(x.p||x.works[0].p,data.licences)
    if(artModels[x.id])line.prepend(t('Shown as a model. Photograph: ','Als Modell gezeigt. Fotografie: '))
    else if('ocn'.includes(x.k))line.append(' · '+t('Cut out of the photograph','Aus der Fotografie ausgeschnitten'))
    return line
  }
  let model
  const noModel=()=>{model?.dispose();model=null}
  function inTheRound(x){
    model=modelView(x.id,{still:image(largest(x),nameOf(x)),photo:image('works/'+x.id,nameOf(x),true),name:nameOf(x),credit:creditOf(x.p,data.licences)})
    return make('figure','',model.el)
  }
  function workPage(x){
    const museum=data.museums[x.m],frame=!artModels[x.id]&&exhibit({thing:framed(x,true),cased:x.k==='c',standing:stands(x),open:()=>startSlides(x),label:label(x)})
    if(frame)frame.setAttribute('aria-label',t('Large view','Große Ansicht'))
    const others=x.person.works.filter(w=>w!==x)
    return [frame?make('figure','',display([frame],true),watch(x,'primary watch'),stepInto(x,'primary watch'),credit(x)):inTheRound(x),make('div','artText',
      make('p','kicker',[yearText(x),measures(x)].filter(Boolean).join(' · ')),make('h2','',nameOf(x)),
      x.known&&button('byLine',()=>show(x.person),facePath(x.person)&&image(facePath(x.person)+'-s'),make('span','',make('strong','',nameOf(x.person)),make('small','',dates(x.person)))),
      make('p','',t(...x.t)),
      museum&&make('div','museum',icon(Landmark),make('div','',make('small','',t('Today','Heute')),make('strong','',t(...museum.n)),make('span','',t(...museum.c)))),
      make('div','artLinks',toMap(x),museum&&(x.url||museum.url)&&outward(x.url?t('Page of the museum','Seite des Museums'):t('Museum website','Website des Museums'),x.url||museum.url),google(x)),beside(x)),
      strip(x.known?t('More by ','Mehr von ')+nameOf(x.person):t('More from this time','Mehr aus dieser Zeit'),others.slice(0,x.known?9:6)),
      strip(t(`Also in hall ${x.hall.number}, `,`Auch in Saal ${x.hall.number}, `)+t(...x.hall.n),x.hall.w.filter(w=>w!==x&&w.by!==x.by).slice(0,9))]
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
        return {year:yearText(w),title:nameOf(w),text:t(...w.t),image:image('works/'+w.id+'-s','',true),open:()=>show(w),watch:ateliers[w.id]&&(()=>paint(w)),mark:ateliers[w.id]&&easelMark(),note:museum&&t(...museum.n)+', '+t(...museum.c),links:[watch(w,'mapLink'),stepInto(w,'mapLink'),toMap(w)].filter(Boolean)}
      }),...[...p.pieces,...p.more?.works||[]].sort((a,b)=>a.y-b.y).map(x=>({year:yearText(x),title:nameOf(x),text:t(...x.t),links:p.pieces.includes(x)?[toMap(x)]:[]}))],
      extra:[p.listen&&make('section','',make('h3','',t('Listen','Anhören')),...p.listen.map(listen))],
      links:[google(p),p.src&&outward(t('Source: ','Quelle: ')+new URL(p.src).hostname.replace('www.',''),p.src)].filter(Boolean)
    }),near.length&&make('section','more',make('h3','',t('From the same time','Aus derselben Zeit')),make('div','faces',...near.map(faceTile)))]
  }
  function show(x,returning){
    noModel()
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
    // The page of a work has the wall of its hall.
    one.classList.toggle('onWall',!x.kind)
    one.classList.toggle('light',!x.kind&&pale(x.hall.c))
    if(!x.kind)one.style.setProperty('--wall',x.hall.c)
    one.replaceChildren(bar,make('div',x.kind?'personPage':'artPage',...x.kind?aboutPerson(x):workPage(x)))
    wall.hidden=nav.hidden=tools.hidden=plan.el.hidden=true
    one.hidden=false
    one.scrollTop=0
    one.focus({preventScroll:true})
  }

  // The artist at work on this picture, or the picture to step into, over everything else.
  let atelier
  const paint=(x,leave=goBack)=>over(x,leave,'paint',()=>Promise.all([import('./atelier.js').then(m=>m.createAtelier),ateliers[x.id]()]))
  const enter=(x,leave=goBack)=>over(x,leave,'depth',()=>Promise.all([import('./depth.js').then(m=>m.createDepth),depths[x.id]()]))
  async function over(x,leave,kind,load){
    leaving()
    const [create,data]=await load().catch(e=>{
      // After an update of the website src/main.js loads the page again, which then opens this painting.
      history.replaceState(history.state,'','#art?'+kind+'='+x.id)
      throw e
    })
    if(!el.open||atelier)return
    atelier=create(data,leave)
    atelier.leave=leave
    atelier.work=x
    atelier.again=kind==='paint'?paint:enter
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
  function draw(same){
    const x=shown[slide],src=picture(x),figure=q('.slides figure')
    if(!same){
      const seen=x.kind?src?image(src,nameOf(x)):initials(x):framed(x,true)
      for(const img of [seen,...seen.children])img.draggable=false
      figure.replaceChildren(seen)
      slides.style.setProperty('--wall',x.kind?'#33403c':x.hall.c)
      zoom.reset()
    }
    const museum=data.museums[x.m]
    q('.slideText').replaceChildren(make('h2','',nameOf(x)),make('p','kicker',x.kind?dates(x):[x.known&&nameOf(x.person),yearText(x),museum&&t(...museum.n)+', '+t(...museum.c)].filter(Boolean).join(' · ')),make('p','',t(...x.t)),
      x.pieces?.length?make('p','',x.pieces.map(p=>nameOf(p)+' ('+yearText(p)+')').join(' · ')):'',x.p||x.works?.[0]?credit(x):'')
    q('.slideBar span').textContent=slide+1+' / '+shown.length
    q('[data-play]').replaceChildren(icon(playing?Pause:Play))
    q('[data-play]').setAttribute('aria-label',playing?t('Pause','Anhalten'):t('Play','Abspielen'))
    const next=shown[(slide+1)%shown.length]
    if(picture(next))image(largest(next))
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
  q('[data-play]').onclick=()=>{playing=!playing;draw(true)}
  q('[data-zoom]').onclick=zoom.toggle
  for(const b of slides.querySelectorAll('[data-by]'))b.onclick=()=>turn(+b.dataset.by)
  search.oninput=choice.onchange=()=>{filter();wall.scrollTop=0}
  const back=()=>{
    if(atelier)atelier.leave()
    else if(!slides.hidden)endSlides()
    else if(!model?.close())return false
    return true
  }
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('cancel',e=>{if(back())e.preventDefault()})
  el.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&back())e.preventDefault()
    if(slides.hidden||!['ArrowLeft','ArrowRight',' '].includes(e.key)||e.target.closest('button')&&e.key===' ')return
    e.preventDefault()
    if(e.key===' '){playing=!playing;draw(true)}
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
    const was={mode,current,trail:[...trail],search:search.value,period:choice.value,work:atelier?.work,again:atelier?.again,leave:atelier?.leave}
    return async()=>{
      mode=was.mode
      labels()
      search.value=was.search
      choice.value=was.period
      drawWall()
      trail=was.trail
      if(was.current)show(was.current,true)
      if(was.work)await was.again(was.work,was.leave)
    }
  }
  /** Opens #art, #music, #art?paint=ID for the artist at work, #art?depth=ID for a picture to step into, #art?work=ID and #art?person=KEY, also with #music. */
  el.start=async link=>{
    if(!data){
      const [art,details]=await Promise.all([loadArt(),moreOnMusicians()])
      data=art
      for(const [key,more] of Object.entries(details))if(data.people[key])data.people[key].more=more
      collect()
    }
    const query=new URLSearchParams(link.split('?')[1]),person=data.people[query.get('person')],work=data.works.find(w=>w.id===query.get('work'))
    // ?show=artists opens the artists at once.
    mode=person?person.kind:link.startsWith('#music')?'musician':query.get('show')==='artists'?'artist':query.get('show')==='atelier'||ateliers[query.get('paint')]?'atelier':query.get('show')==='depth'||depths[query.get('depth')]?'depth':'works'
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
    else if(depths[query.get('depth')])await enter({id:query.get('depth')},leaveEasel)
  }
  closeButton({name:'art',view:el,watch:[one],open:()=>current&&'work',close:overview})
  return el
}
