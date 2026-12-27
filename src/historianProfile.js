import {createElement,ArrowRight,BookOpen,Eye,Hourglass,MapPin,Play,Quote,Route,Users} from 'lucide'
import {read} from './vectorMap.js'
import {years} from './people.js'
import {lifeMap} from './lifeMap.js'
import './rulerProfile.css'
import './historianProfile.css'

// What the page of a historian shows beside portrait and text: figures, a line of the life and of the years told, what is left
// of the works, the places of the life, the journey, who used whom and the passages. The cards have the looks of rulerProfile.js.
// Everything is counted from the data of scripts/historians.py, nothing here is a judgement.
const loaded=new Map()
const once=file=>{
  if(!loaded.has(file))loaded.set(file,read(file).catch(error=>{loaded.delete(file);throw error}))
  return loaded.get(file)
}
const FEW=8
/** Years between two years, without a year zero. */
export const length=(a,b)=>b-a-(a<0&&b>0?1:0)
/** Share of the years told that fall in the life, from 0 to 1. */
export const ownTime=([a,b],born,died)=>Math.max(0,length(Math.max(a,born),Math.min(b,died)))/(length(a,b)||1)
/** Books in the ranges that are left. */
export const booksLeft=ranges=>ranges.reduce((sum,[a,b])=>sum+b-a+1,0)
/** Round years for an axis with about five marks. */
export function marks(from,to){
  const step=[10,20,50,100,200,500,1000].find(n=>(to-from)/n<=6)||1000,found=[]
  for(let year=Math.ceil(from/step)*step;year<=to;year+=step)found.push(year||1)
  return found
}

export function historianProfile(i,{data,t,make,press,link,chips,name,short,picture,users,visit,play,allJourneys,quoteLink}){
  const {people,places,meetings,passages}=data,[key,,,,,,born,died,,,homes,{covers,works,used,journey}]=people[i],[a,b,...what]=covers
  const own=passages.filter(p=>p[5]===i),lives=meetings.filter(m=>m[1].includes(i)),later=users(i),icon=node=>createElement(node,{'aria-hidden':'true'})
  const inLife=year=>year>=born&&year<=died,near=own.filter(p=>inLife(p[0])).length,number=n=>n.toLocaleString(t('en','de'))
  const card=(kind,title,...parts)=>make('section','rulerCard '+kind,make('h3','',title),...parts.flat())
  const quiet=text=>make('p','rulerQuiet',text)
  // Fills a card once its drawing has come. Without the drawing the card shows what else it has.
  const drawn=(el,file,fill)=>{once(file).then(found=>fill(found)).catch(error=>{console.error(error);el.classList.add('noDrawing')});return el}

  function tiles(){
    const list=make('ul','rulerTiles'),tile=(color,sign,value,label,note)=>list.append(make('li','c'+color,icon(sign),make('strong','',value),make('span','',label),note&&make('small','',note)))
    const counted=works.filter(work=>work[5]),total=counted.reduce((sum,work)=>sum+work[5][0],0),left=counted.reduce((sum,work)=>sum+booksLeft(work[5][1]),0)
    tile(1,Hourglass,number(length(a,b))+t(' years',' Jahre'),t('of history told','Geschichte erzählt'),years(a,b))
    if(total)tile(2,BookOpen,left===total?t(`all ${total}`,`alle ${total}`):left?t(`${left} of ${total}`,`${left} von ${total}`):t(`none of ${total}`,`keins von ${total}`),t('books are left','Büchern erhalten'))
    if(own.length)tile(4,Quote,String(own.length),own.length===1?t('passage on the map','Textstelle auf der Karte'):t('passages on the map','Textstellen auf der Karte'),near>0&&t(`${near} from his lifetime`,`${near} aus seiner Lebenszeit`))
    if(later.length)tile(3,Users,String(later.length),later.length===1?t('later writer here used him','späterer Autor hier benutzte ihn'):t('later writers here used him','spätere Autoren hier benutzten ihn'))
    if(journey)tile(5,Route,t('Traveller','Reisender'),t('his journey is on the map','seine Reise ist auf der Karte'))
    return list
  }

  // The years told of and the life on one scale, with the events that have a passage.
  function time(){
    const from=Math.min(a,born),to=Math.max(b,died),pad=(to-from)*.03,low=from-pad,span=to+pad-low,at=year=>(year-low)/span*100
    const bar=(kind,x,y)=>{const el=make('i',kind);el.style.cssText=`left:${at(x)}%;width:${at(y)-at(x)}%`;return el}
    const stacks=new Map(),dots=own.map(p=>{
      const dot=make('i','dot'+(inLife(p[0])?' own':'')),slot=Math.round(at(p[0])/1.6),up=stacks.get(slot)||0
      stacks.set(slot,up+1)
      dot.style.cssText=`left:${at(p[0])}%;--up:${up}`
      dot.title=years(p[0])+': '+t(p[1],p[2])
      return dot
    })
    const axis=make('div','axis',...marks(low,low+span).map(year=>{const el=make('span','',year===1?t('1 CE','1 n. Chr.'):years(year));el.style.left=at(year)+'%';return el}))
    const line=make('div','toldLine',dots.length>0&&make('div','dots',...dots),make('div','lane',bar('tells',a,b)),make('div','lane',bar('life',born,died)),axis)
    line.style.setProperty('--high',Math.max(0,...stacks.values()))
    line.setAttribute('aria-hidden','true')
    const share=ownTime([a,b],born,died),percent=Math.round(share*100)
    const words=share>=.995?t('All of it falls in his own lifetime.','Alles davon fällt in seine eigene Lebenszeit.')
      :b<=born?t(`All of it lies before his birth, the last of it ${Math.max(1,length(b,born))} years.`,`Alles davon liegt vor seiner Geburt, das Letzte ${Math.max(1,length(b,born))} Jahre.`)
      :percent<1?t('Less than one percent of these years falls in his own lifetime.','Weniger als ein Prozent dieser Jahre fällt in seine eigene Lebenszeit.')
      :t(`About ${percent} % of these years fall in his own lifetime.`,`Etwa ${percent} % dieser Jahre fallen in seine eigene Lebenszeit.`)
    return card('told',t('The years he tells of','Die Jahre, von denen er erzählt'),make('p','toldWhat',`${t(...what)}, ${years(a,b)}. ${words}`),line,
      make('p','toldKey',make('span','',make('i','tells'),t('Years told','Erzählte Jahre')),make('span','',make('i','life'),t('His life, often only roughly known','Sein Leben, oft nur ungefähr bekannt')),
        own.length>0&&make('span','',make('i','dot'),t('Event with a passage','Ereignis mit Textstelle')),near>0&&make('span','',make('i','dot own'),t('In his lifetime','Zu seiner Lebenszeit'))))
  }

  function shelf(){
    const row=([title,titel,text,wort,url,books])=>{
      const li=make('li','',make('strong','',t(title,titel)),make('p','',t(text,wort)))
      if(books){
        const [total,left]=books,rolls=make('div','rolls'+(total>50?' many':''))
        for(let n=1;n<=total;n++)rolls.append(make('i',left.some(([x,y])=>n>=x&&n<=y)?'':'lost'))
        rolls.setAttribute('role','img')
        rolls.setAttribute('aria-label',t(`${booksLeft(left)} of ${total} books are left`,`${booksLeft(left)} von ${total} Büchern erhalten`))
        li.append(rolls)
      }
      if(url)li.append(make('div','personLinks',link(t('Read in English','Auf Englisch lesen'),url)))
      return li
    }
    return card('works'+(works.length>4?' wide':''),t('Works','Werke'),make('ul','workShelf'+(works.length>4?' columns':''),...works.map(row)),
      works.some(work=>work[5])&&quiet(t('Each scroll is one book. The pale ones are lost, or only fragments and excerpts are left. The strong ones survive whole or in large part.','Jede Rolle ist ein Buch. Die blassen sind verloren oder nur in Bruchstücken und Auszügen erhalten. Die kräftigen sind ganz oder zum großen Teil erhalten.')))
  }

  function home(){
    const el=make('section','rulerCard homes')
    return drawn(el,'historians/lives',maps=>{
      el.replaceChildren(...lifeMap(homes.map(([place])=>['',...places[place].slice(2),'','']),maps[key]).childNodes)
      el.querySelectorAll('li small').forEach((small,n)=>{const [,c,d,guess]=homes[n];small.textContent=(guess?t('c. ','um '):'')+years(c,d)})
    })
  }

  function way(){
    if(!journey)return null
    const el=card('way',t('Journey','Reise')),links=make('div','personLinks',press('primary',play(key),icon(Play),t('Follow the journey','Reise verfolgen')),press('',allJourneys,icon(Route),t('All journeys on one map','Alle Reisen auf einer Karte')))
    el.append(links)
    return drawn(el,'historians/travels',({land,travels})=>{
      const [,dates,en,de,about,kurz,path,stops]=travels[key],xs=stops.map(s=>s[0]),ys=stops.map(s=>s[1])
      // The frame holds all stops, at least 12 degrees wide and in the shape 16 to 9.
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),low=Math.max(...ys),wide=Math.max(940,(right-left)*1.2,(low-top)*1.25*16/9),high=wide*9/16,r=wide/54
      const box=[(left+right-wide)/2,(top+low-high)/2,wide,high].map(Math.round).join(' ')
      const map=make('div','wayMap')
      map.innerHTML=`<svg viewBox="${box}" role="img" aria-label="${t('Map of the journey','Karte der Reise')}"><path class="land" d="${land}"/><path class="halo" d="${path}"/><path class="line" d="${path}"/>${stops.map(([x,y],n)=>`<g transform="translate(${x} ${y})"><circle r="${r.toFixed(0)}"/><text y="${(r*.38).toFixed(0)}" font-size="${(r*1.12).toFixed(0)}">${n+1}</text></g>`).reverse().join('')}</svg>`
      el.querySelector('h3').after(make('p','wayTitle',make('strong','',t(en,de)),make('span','',t(dates,dates.replace('BCE','v. Chr.').replace('c. ','um ')))),make('p','',t(about,kurz)),
        make('div','wayBody',map,make('ol','wayStops',...stops.map(([,,name,wort])=>make('li','',t(name,wort))))))
    })
  }

  // Whom he used, he himself, and who used him.
  function chain(){
    if(!used.length&&!later.length)return null
    const side=(title,list,none)=>make('div','side',make('h4','',title),list.length?chips(list):quiet(none))
    return card('chain',t('How the knowledge was handed on','Wie das Wissen weitergegeben wurde'),make('div','links',
      side(t('He used or continued','Er benutzte oder setzte fort'),used,t('Nobody of those shown here is known.','Von den hier Gezeigten ist niemand bekannt.')),icon(ArrowRight),make('div','self',picture(i),make('strong','',short(i))),icon(ArrowRight),
      side(t('Used by','Benutzt von'),later,t('Nobody of those shown here is known.','Von den hier Gezeigten ist niemand bekannt.'))))
  }

  const entry=(year,title,act,...text)=>make('li',inLife(year)?'own':'',make('span','year',years(year)),press('',act,title,icon(MapPin)),make('p','',...text))
  const life=()=>lives.length?card('fromLife',t('From the life','Aus dem Leben'),make('ul','toldList',...lives.map(([year,,,,en,de,text,wort])=>entry(year,t(en,de),visit(year,en),t(text,wort))))):null

  function told(){
    if(!own.length)return null
    const rows=own.map(p=>{
      const li=entry(p[0],t(p[1],p[2]),visit(p[0],p[1]),t(p[9],p[10])+' ',quoteLink(p))
      if(inLife(p[0]))li.querySelector('.year').append(Object.assign(make('em','',icon(Eye)),{title:t('In his lifetime','Zu seiner Lebenszeit')}))
      return li
    }),list=make('ul','toldList columns',...rows),el=card('passages',t(`Events with a passage (${own.length})`,`Ereignisse mit Textstelle (${own.length})`),list)
    if(own.length>FEW+2){
      const more=press('moreToggle',()=>{
        const all=more.getAttribute('aria-expanded')!=='true'
        rows.slice(FEW).forEach(row=>{row.hidden=!all})
        more.setAttribute('aria-expanded',String(all))
        more.textContent=all?t('Show fewer','Weniger zeigen'):t(`Show all ${own.length}`,`Alle ${own.length} zeigen`)
        if(all)rows[FEW].querySelector('button').focus()
      })
      more.setAttribute('aria-expanded','true')
      more.click()
      el.append(more)
    }
    if(near)el.append(make('p','rulerQuiet eye',icon(Eye),t('This happened in his lifetime. It does not mean that he saw it himself.','Das geschah zu seiner Lebenszeit. Es heißt nicht, dass er es selbst sah.')))
    return el
  }
  // A short list of works leaves space for the life below it, beside the map.
  const few=works.length<=4,beside=make('div','rulerSide',few&&shelf(),life())
  return {intro:[tiles()],board:make('div','rulerBoard toldBoard',time(),!few&&shelf(),beside.children.length>0&&beside,home(),way(),chain(),told())}
}
