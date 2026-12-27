import {enlargeable} from './enlarge.js'
import {language} from './i18n.js'

// The people of a theme beside its map: portrait, life, homes, meetings, and the others they met. A script such as
// scripts/weimar.py builds the data: groups [colour,en,de], people [key,group,short en,short de,name en,name de,born,
// died,text en,text de,homes], places [lon,lat,en,de], meetings [year,people,lon,lat,en,de,text en,text de,credit,url]
// and pictures {key:[file on Commons,author,licence,its address]}. Homes are [place,first year,last year]. Optional are
// dates {dates:[en,de]} at the end of a person, a fourth value 1 at a home with guessed years, what a picture shows [en,de] at its end, and
// stories [year,people,1 for about that year + 2 for only told,en,de,text en,text de,credit,url].
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
const link=(text,href)=>Object.assign(make('a','',text),{href,target:'_blank',rel:'noopener'})
const year=y=>y<0?-y+t(' BCE',' v. Chr.'):String(y)
/** Years as text. Those before the common era are negative numbers. */
export const years=(a,b=a)=>a===b?year(a):b<0?-a+'–'+year(b):a<0?year(a)+'–'+b+t(' CE',' n. Chr.'):a+'–'+b

// Everybody a person met, with the number of meetings, the most frequent first.
export function company(meetings,i){
  const found=new Map()
  for(const [,who] of meetings)if(who.includes(i))for(const other of who)if(other!==i)found.set(other,(found.get(other)||0)+1)
  return [...found].sort((a,b)=>b[1]-a[1]||a[0]-b[0])
}
function face(data,i,{act,large=false}={}){
  const [key,group,en,de]=data.people[i],host=make(large?'span':'button',large?'lifeFace':'lifeFace small')
  host.style.setProperty('--tone',data.groups[group][0])
  const letters=()=>host.classList.add('plain')
  if(data.pictures[key]){
    const image=Object.assign(new Image(),{alt:'',decoding:'async',loading:'lazy',draggable:false,src:'./art/people/'+key+'.webp'})
    image.onerror=()=>{image.remove();letters()}
    if(large){image.alt=t(data.people[i][4],data.people[i][5]);enlargeable(image)}
    host.append(image)
  }else letters()
  if(!large){
    host.type='button'
    host.append(make('span','',t(en,de)))
    host.onclick=act
  }
  return host
}
const headings=[['Met','Begegnungen'],['Meetings and events','Begegnungen und Ereignisse'],['Homes','Wohnorte']]
// chosen is the position of a person or null. choose(i) tells the map, visit(meeting) shows one on it.
// words replaces the headings for the people met, the meetings and the homes. more(i) gives further elements for a person.
// Returns the function that opens a person.
export function peoplePanel(host,data,{title,first,chosen,choose,visit,home,words:[met,meetings,stays]=headings,more}){
  const heading=make('div','atlasHeading',t(...title)),select=make('select'),body=make('div','lifeBody')
  select.setAttribute('aria-label',t(...title))
  select.append(new Option(t('Choose a person','Person wählen'),''))
  data.groups.forEach(([,en,de],group)=>{
    const part=Object.assign(document.createElement('optgroup'),{label:t(en,de)})
    part.append(...data.people.map((p,i)=>[p,i]).filter(([p])=>p[1]===group).map(([p,i])=>new Option(t(p[4],p[5]),i)))
    select.append(part)
  })
  const faces=list=>{
    const row=make('div','lifeFaces')
    row.append(...list.map(([i,text])=>{
      const button=face(data,i,{act:()=>open(i)})
      button.title=t(data.people[i][4],data.people[i][5])+(text?' · '+text:'')
      return button
    }))
    return row
  }
  const entry=(year,title,text,credit,url,shown)=>{
    const item=make('details'),head=make('summary'),about=make('p','',text+' ')
    head.append(make('b','',year),make('span','',title))
    about.append(link(credit+' ↗︎',url))
    item.append(head,about)
    item.ontoggle=()=>{
      if(!item.open)return
      for(const other of item.parentElement.children)if(other!==item)other.open=false
      shown?.()
    }
    return item
  }
  const tale=([year,,sure,name,titel,text,wort,credit,url])=>
    entry((sure&1?t('c. ','um '):'')+years(year),t(name,titel),t(text,wort)+(sure&2?t(' (Told later, not certain.)',' (Später erzählt, nicht gesichert.)'):''),credit,url)
  // One story at a time while nobody is chosen.
  function storyOf(host,at){
    const story=data.stories[at],shown=tale(story),more=make('button','lifeAll',t('Another story','Andere Geschichte')),list=make('div','lifeList')
    shown.open=true
    more.type='button'
    more.onclick=()=>storyOf(host,(at+1+Math.floor(Math.random()*(data.stories.length-1)))%data.stories.length)
    list.append(shown)
    host.replaceChildren(make('h4','',t('A story','Eine Geschichte')),list,faces(story[1].map(i=>[i])),more)
  }
  function open(i,tell=true){
    chosen=i
    select.value=i??''
    body.replaceChildren()
    if(tell)choose(i)
    if(i===null){
      body.append(faces(first.map(key=>[data.people.findIndex(p=>p[0]===key)])))
      if(data.stories?.length){
        const host=make('div','lifeBody')
        body.append(host)
        storyOf(host,Math.floor(Math.random()*data.stories.length))
      }
      return
    }
    const [key,group,,,en,de,born,died,english,german,homes,known]=data.people[i],top=make('div','lifeTop'),words=make('div')
    const all=make('button','lifeAll',t('All people','Alle Personen'))
    all.type='button'
    all.onclick=()=>open(null)
    words.append(make('strong','',t(en,de)),make('span','',(known?.dates?t(...known.dates):years(born,died))+' · '+t(...data.groups[group].slice(1))),make('p','',t(english,german)),all)
    top.append(face(data,i,{large:true}),words)
    body.append(top)
    const others=company(data.meetings,i)
    if(others.length)body.append(make('h4','',t(...met)),faces(others.map(([j,n])=>[j,n>1?n+'×':''])))
    const tales=make('div','lifeList'),list=make('div','lifeList')
    tales.append(...(data.stories||[]).filter(s=>s[1].includes(i)).map(tale))
    if(tales.children.length)body.append(make('h4','',t('Stories','Geschichten')),tales)
    for(const meeting of data.meetings.filter(m=>m[1].includes(i))){
      const [year,,,,name,wann,text,wort,credit,url]=meeting
      list.append(entry(years(year),t(name,wann),t(text,wort),credit,url,()=>visit(meeting)))
    }
    if(list.children.length)body.append(make('h4','',t(...meetings)),list)
    const stations=make('div','campaigns')
    stations.append(...homes.map(([place,a,b,guess])=>{
      const [lon,lat,name,ort]=data.places[place],button=make('button','',(guess?t('c. ','um '):'')+years(a,b)+' '+t(name,ort))
      button.type='button'
      button.onclick=()=>home(lon,lat,a,b)
      return button
    }))
    body.append(make('h4','',t(...stays)),stations,...more?.(i)||[])
    if(data.pictures[key]){
      const [file,author,licence,address,...shows]=data.pictures[key],credit=make('small'),page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
      credit.append(t('Portrait: ','Bildnis: ')+(shows.length?t(...shows)+' · ':'')+(author?author+' · ':''),link(licence==='Public domain'?t(licence,'Gemeinfrei'):licence,address||page),' · ',link('Wikimedia Commons ↗︎',page))
      body.append(credit)
    }
  }
  select.onchange=()=>open(select.value===''?null:+select.value)
  host.append(heading,select,body)
  open(chosen,false)
  return open
}
