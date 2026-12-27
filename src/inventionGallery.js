import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,X} from 'lucide'
import './inventionGallery.css'
import {fetch} from './files.js'
import {personPage} from './personPage.js'
import {sharper} from './sharper.js'
import {platesOf} from './plates.js'
import {livesOfInventors} from './details.js'
import {backButton,goBack,leaving} from './trail.js'
import {enginePage,running,specialHeads,specialItems,specialPage} from './specials.js'

// Joins the events with public/inventions/browse.json by year and English title.
// The page shows the sharp drawing, not its WebP copy.
function withPictures(rows,inventions,normalize){
  const known=new Map(rows.filter(r=>r[2].includes('9')).map(row=>[row[0]+row[9],row]))
  return inventions.flatMap(([year,name,file,subject,names])=>{
    const row=known.get(year+name)
    return row?[{row,subject,names:[row[9],row[10]],words:row.text+' '+normalize(names),src:'./inventions/'+(/^us\d/.test(file)?file:file.replace('.webp','.svg'))}]:[]
  })
}
const json=name=>fetch('./'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(name);return r.json()})
const commons=file=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
// Titles of the four walls, and what stands beside their number.
const walls={
  inventions:['Inventions','Erfindungen','inventions','Erfindungen'],
  inventors:['Inventors','Erfinder','inventors and industrialists','Erfinder und Industrielle'],
  fairs:['World’s fairs','Weltausstellungen','world’s fairs','Weltausstellungen'],
  specials:['Steam, diesel, rockets','Dampf, Diesel, Raketen','machines','Maschinen']
}
// Inventions as a wall of drawings, inventors as one of portraits, the world's fairs as one of views and the steam engine,
// diesel engine and rockets as one of technical drawings. An item opens
// large, with its text, and leads to the next and to items of the other walls.
export function inventionGallery(host,{records,t,make,title,date,place,line,normalize,note,show,person}){
  const el=make('dialog')
  el.className='inventionGallery'
  el.tabIndex=-1
  el.innerHTML=`<header><button data-all></button><h2></h2><span role="status"></span><button data-close></button></header>
    <div class="campaigns galleryTabs" role="group"></div>
    <div class="galleryTools"><input type="search"><select></select><div class="campaigns" role="group"></div></div>
    <div class="galleryWall"></div>
    <div class="galleryOne placeBody" tabindex="-1" hidden><section></section></div>
    <footer hidden><button data-by="-1"></button><button data-map></button><button data-by="1"></button></footer>`
  host.append(el)
  el.querySelector('header').prepend(backButton())
  const q=s=>el.querySelector(s),wall=q('.galleryWall'),one=q('.galleryOne'),foot=q('footer'),search=q('input'),tabs=q('.galleryTabs'),chips=q('.galleryTools .campaigns'),subject=q('select'),status=q('[role=status]')
  let rows,wallOf='inventions',items,subjects,periods,found=[],current=null,period=null,language=null,ready={}
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/)
    found=items.filter(({row,tile,words,subject:id})=>!(tile.hidden=!((!period||row[0]>=(period[0]??-Infinity)&&row[0]<=(period[1]??Infinity))&&(!subject.value||id===subject.value)&&terms.every(w=>words.includes(w)))))
    for(const head of wall.querySelectorAll('.specialHead'))head.hidden=!found.some(item=>item.subject===head.dataset.subject)
    status.textContent=found.length+' '+t(...walls[wallOf].slice(2))
  }
  function labels(){
    q('h2').textContent=t(...walls[wallOf])
    tabs.setAttribute('aria-label',t('Inventions and inventors','Erfindungen und Erfinder'))
    tabs.replaceChildren(...Object.entries(walls).map(([id,name])=>{
      const b=make('button',t(...name))
      b.setAttribute('aria-pressed',id===wallOf)
      b.onclick=()=>{leaving();enter(id).then(overview).catch(console.error)}
      return b
    }))
    search.placeholder=t('Search','Suchen')
    search.setAttribute('aria-label',t('Invention, person or place','Erfindung, Person oder Ort'))
    const chosen=subject.value
    subject.setAttribute('aria-label',t('Subject','Gebiet'))
    subject.replaceChildren(new Option(t('All subjects','Alle Gebiete'),''),...subjects.map(([id,...names])=>new Option(t(...names)+' · '+items.filter(i=>i.subject===id).length,id)))
    subject.value=chosen
    subject.hidden=!subjects.length
    chips.hidden=!periods.length
    chips.setAttribute('aria-label',t('Period','Zeitraum'))
    chips.replaceChildren(...[null,...periods].map(p=>{
      const b=make('button',p?t(p[2],p[3]):t('All years','Alle Jahre'))
      b.setAttribute('aria-pressed',p===period)
      b.onclick=()=>{
        period=p
        for(const other of chips.children)other.setAttribute('aria-pressed',other===b)
        filter()
        wall.scrollTop=0
      }
      return b
    }))
    q('[data-map]').replaceChildren(createElement(MapPin),t('Show on the map','Auf der Karte zeigen'))
    q('[data-by="-1"]').replaceChildren(createElement(ChevronLeft),t('Previous','Zurück'))
    q('[data-by="1"]').replaceChildren(t('Next','Weiter'),createElement(ChevronRight))
    q('[data-close]').replaceChildren(createElement(X))
    q('[data-close]').setAttribute('aria-label',t('Close','Schließen'))
    wall.replaceChildren(...items.map(item=>{
      const b=item.tile=make('button'),img=item.src?Object.assign(new Image(),{loading:'lazy',decoding:'async',alt:'',width:240,height:150}):make('span')
      if(item.src)img.src=item.src
      else img.className='noPicture'
      b.append(img,make('strong',t(...item.names)),make('small',item.about?item.about():date(item.row)+' · '+place(item.row)))
      b.onclick=()=>{leaving();open(item)}
      return b
    }))
    if(wallOf==='specials')for(const head of specialHeads(ready.specials.data,{t,make}))items.find(item=>item.subject===head.dataset.subject)?.tile.before(head)
    wall.className='galleryWall '+wallOf
    filter()
  }
  // The inventors with their life, and the fairs with their events. scripts/inventors.py builds both.
  const load={
    async inventions(){
      const data=await json('inventions/browse')
      return {subjects:data.subjects,periods:data.periods,items:withPictures(rows,data.inventions,normalize)}
    },
    async inventors(){
      ready.inventions??=await load.inventions()
      const data=await json('inventors/map'),list=data.people.map((p,i)=>({row:[p[6]],i,person:p,subject:String(p[1]),names:p.slice(4,6),
        about:()=>p[6]+'–'+p[7]+' · '+t(...data.groups[p[1]].slice(1)),
        src:data.pictures[p[0]]&&'./art/people/'+p[0]+'.webp',
        words:normalize([...p.slice(4,10),...data.works.filter(w=>w[9].includes(i)).flatMap(w=>w.slice(7,9)),...p[10].flatMap(([at])=>data.places[at].slice(2))].join(' '))}))
      return {data,subjects:data.groups.map(([,...names],i)=>[String(i),...names]),periods:[],items:list}
    },
    async fairs(){
      const known=new Map(rows.map(row=>[row[0]+row[9],row]))
      return {subjects:[],periods:[],items:(await json('inventors/fairs')).flatMap(([year,name,en,de,first,last,millions,picture])=>{
        const row=known.get(year+name)
        return row?[{row,names:[en,de],first,last,millions,picture,src:picture&&'./inventors/'+picture[0]+'.webp',words:row.text+' '+normalize(en+' '+de),
          about:()=>millions?t(millions+' million visits',String(millions).replace('.',',')+' Mio. Besuche'):place(row)}]:[]
      })}
    },
    async specials(){
      const data=await json('specials/specials')
      return {data,subjects:[running,...data].map(([id,,en,de])=>[id,en,de]),periods:[],items:specialItems(data,new Map(rows.map(row=>[row[0]+row[9],row])),normalize,date)}
    }
  }
  async function enter(id){
    rows??=await records()
    const next=ready[id]??=await load[id]()
    if(items===next.items)return
    wallOf=id
    ;({items,subjects,periods}=next)
    period=null
    search.value=''
    labels()
    subject.value=''
    filter()
    wall.scrollTop=0
  }
  const link=(text,href)=>Object.assign(make('a',text),{href,target:'_blank',rel:'noopener'})
  function figure(src,credit,name,large){
    const [file,author,licence,address]=credit,box=make('figure'),words=make('figcaption'),img=Object.assign(new Image(),{alt:name,src})
    if(large)sharper(img,'./inventors/large/'+large+'.avif')
    box.className='inventionDrawing galleryPhoto'
    words.append(author?author+' · ':'',link(licence==='Public domain'?t(licence,'Gemeinfrei'):licence,address||commons(file)),' · ',link('Wikimedia Commons ↗︎',commons(file)))
    box.append(img,words)
    return box
  }
  // Leads to an item of any wall, or shows an event without a picture on the map.
  async function follow(id,find,row){
    if(row&&!row[2].includes(id==='inventions'?'9':'ŷ'))return show(row)
    leaving()
    await enter(id)
    const item=items.find(find)
    if(!item)return row&&show(row)
    open(item)
  }
  const followRow=row=>follow(row[2].includes('9')?'inventions':'fairs',item=>item.row===row,row)
  // The page of a person, laid out by personPage as those of artists and musicians, with the original drawings of the inventions.
  async function life(section,{i,person:[key,group,,,en,de,born,died,english,german,homes]}){
    const {data}=ready.inventors,name=t(en,de),known=new Map(rows.map(row=>[row[0]+row[9],row])),drawings=new Map(ready.inventions.items.map(item=>[item.row,item.src]))
    const mine=data.meetings.filter(m=>m[1].includes(i)),events=mine.filter(m=>known.has(m[0]+m[4])),others=mine.filter(m=>!known.has(m[0]+m[4]))
    const [lives,...drawn]=await Promise.all([livesOfInventors(),...events.map(m=>platesOf(m[0],m[4]))]),plates=drawn.flat()
    if(!section.isConnected)return
    const button=(words,icon,act)=>{
      const b=make('button')
      b.append(createElement(icon),words)
      b.onclick=act
      return b
    }
    const part=(head,className,children)=>{
      if(!children.length)return
      const box=make('section')
      box.className=className
      box.append(make('h3',head),...children)
      return box
    }
    section.className='personPage lifePage'
    section.append(...personPage({
      portrait:data.pictures[key]?[...figure('./art/people/'+key+'.webp',data.pictures[key],name,data.large.includes(key)&&key).childNodes]:[make('small',t('No portrait with a clear licence was found.','Kein Bildnis mit klarer Lizenz gefunden.'))],
      dates:born+' – '+died,name,text:[[english,german],lives[key]].filter(Boolean).map(text=>t(...text)),
      facts:[[t('Field','Gebiet'),t(...data.groups[group].slice(1))],...homes.length?[[t('Stations','Stationen'),...homes.map(([at,a,b])=>make('div',t(...data.places[at].slice(2))+' · '+(a===b?a:a+'–'+b)))]]:[]],
      heading:t('Inventions and events','Erfindungen und Ereignisse'),
      works:events.map(m=>{
        const row=known.get(m[0]+m[4]),drawn=drawings.get(row)
        return {year:m[0],title:t(m[4],m[5]),text:t(m[6],m[7]),image:drawn&&Object.assign(new Image(),{loading:'lazy',alt:'',src:drawn}),open:drawn?()=>followRow(row):()=>show(row),
          links:[drawn?button(t('About the invention','Zur Erfindung'),ChevronRight,()=>followRow(row)):button(t('Show on the map','Auf der Karte zeigen'),MapPin,()=>show(row))]}
      }),
      extra:[
        part(t('Original drawings','Originalzeichnungen'),'lifeDrawings',plates),
        part(t('Workshops, works and laboratories','Werkstätten, Werke und Labore'),'lifeWorks',data.works.filter(w=>w[9].includes(i)).map(w=>{
          const box=make('div'),b=button(t('Show on the map','Auf der Karte zeigen'),MapPin,()=>person(key,w)),links=make('div')
          links.className='personLinks'
          links.append(b)
          box.append(make('strong',t(w[7],w[8])),make('small',w[2]+(w[3]?'–'+w[3]:' –')),make('p',t(w[10],w[11])),links)
          return box
        })),
        part(t('Linked with','Verbunden mit'),'lifeLinks',others.map(m=>{
          const other=data.people[m[1].find(n=>n!==i)],b=make('button'),words=make('span'),src=data.pictures[other[0]]
          words.append(make('strong',t(other[4],other[5])),make('small',t(m[4],m[5]).split(' · ').at(-1)+' · '+m[0]),make('small',t(m[6],m[7])))
          b.append(src?Object.assign(new Image(),{loading:'lazy',alt:'',src:'./art/people/'+other[0]+'.webp'}):make('i'),words)
          b.onclick=()=>follow('inventors',item=>item.person===other)
          return b
        })),
        part(t('Sources','Quellen'),'lifeSources',data.sources[key].map(([words,url])=>url?link(words+' ↗︎',url):make('small',words)))
      ]
    }))
  }
  async function fair(section,item){
    await note(section,item.row,followRow)
    if(!section.isConnected)return
    const day=value=>new Date(value+'T12:00').toLocaleDateString(t('en-GB','de-DE'),{day:'numeric',month:'long',year:'numeric'})
    section.querySelector('h2').after(make('small',day(item.first)+' – '+day(item.last)+(item.millions?' · '+item.about():'')))
    if(item.picture)section.querySelector('p').before(figure(item.src,item.picture.slice(1),t(...item.names),item.picture[5]&&item.picture[0]))
  }
  function open(item){
    if(!item)return
    current=item
    const i=found.indexOf(item)
    tabs.hidden=q('.galleryTools').hidden=wall.hidden=true
    q('[data-all]').replaceChildren(createElement(LayoutGrid),t('All','Alle'))
    one.hidden=foot.hidden=q('[data-all]').hidden=false
    status.textContent=i+1+' / '+found.length
    q('[data-by="-1"]').disabled=!i
    q('[data-by="1"]').disabled=i===found.length-1
    one.scrollTop=0
    // A fresh section, so that a slow answer for the one before cannot end up here.
    const section=make('section')
    one.replaceChildren(section)
    if(item.person)life(section,item).catch(console.error)
    else if(item.engine)enginePage(section,item,{t,make,drawing(){
      const other=items.find(other=>other.special.file===item.engine.drawing)
      if(!other)return followRow(item.row)
      leaving()
      open(other)
    }}).catch(console.error)
    else if(item.special)specialPage(section,item,{t,make,date,place,note:(host,row)=>note(host,row,followRow),person:key=>follow('inventors',other=>other.person[0]===key),event:()=>followRow(item.row),engine:()=>{leaving();open(items.find(other=>other.engine?.drawing===item.special.file))}})
    else if(item.first)fair(section,item).catch(console.error)
    else note(section,item.row,followRow)
    one.focus({preventScroll:true})
  }
  function overview(){
    const last=current?.tile
    current=null
    tabs.hidden=q('.galleryTools').hidden=wall.hidden=false
    one.hidden=foot.hidden=q('[data-all]').hidden=true
    one.replaceChildren()
    filter()
    last?.scrollIntoView({block:'center'})
    last?.focus({preventScroll:true})
  }
  search.oninput=subject.onchange=()=>{filter();wall.scrollTop=0}
  q('[data-all]').onclick=()=>{leaving();overview()}
  q('[data-close]').onclick=()=>{leaving();el.close()}
  q('[data-map]').onclick=()=>current.person?person(current.person[0]):show(current.row)
  const step=by=>open(found[found.indexOf(current)+by])
  for(const b of el.querySelectorAll('[data-by]'))b.onclick=()=>step(+b.dataset.by)
  el.onkeydown=e=>{
    // Left to the browser, Escape can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault()
      goBack()
      return
    }
    if(!current||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  }
  // So does the back button of a phone.
  el.addEventListener('cancel',e=>{
    e.preventDefault()
    goBack()
  })
  return {
    close:()=>el.close(),
    // The wall or item in view for the way back, or nothing while the gallery is closed.
    place(){
      if(!el.open)return
      const was={wallOf,current,period,search:search.value,subject:subject.value}
      return async()=>{
        await enter(was.wallOf)
        period=was.period
        search.value=was.search
        labels()
        subject.value=was.subject
        filter()
        if(!el.open)el.showModal()
        el.focus()
        if(was.current)open(was.current)
        else overview()
      }
    },
    // key is a person, a special or the event of a machine.
    async open(now,id='inventions',key=''){
      if(el.open&&current)return follow(id,item=>item.row===key&&!item.engine||item.special?.file===key)
      await enter(id)
      if(language!==now){language=now;labels()}
      // The person may have left while it loaded.
      if(!host.open||!host.classList.contains('historical'))return
      if(!el.open)el.showModal()
      // The keys belong to the gallery now. A focus on the search would open the keyboard of a phone.
      el.focus()
      // Coming back from the map, the wall stands where it was.
      overview()
      if(subjects.some(([subject])=>subject===key)&&id==='specials'){subject.value=key;filter();wall.scrollTop=0}
      else if(key)open(items.find(item=>item.person?.[0]===key||item.row===key&&!item.engine||item.special?.file===key))
    }
  }
}
