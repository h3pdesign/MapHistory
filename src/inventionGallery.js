import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,X} from 'lucide'
import './inventionGallery.css'
import {fetch} from './files.js'

// Joins the events with public/inventions/browse.json by year and English title.
// The page shows the sharp drawing, not its WebP copy.
function withPictures(rows,inventions,normalize){
  const known=new Map(rows.filter(r=>r[2].includes('9')).map(row=>[row[0]+row[9],row]))
  return inventions.flatMap(([year,name,file,subject,names])=>{
    const row=known.get(year+name)
    return row?[{row,subject,words:row.text+' '+normalize(names),src:'./inventions/'+(/^us\d/.test(file)?file:file.replace('.webp','.svg'))}]:[]
  })
}
// All inventions as a wall of drawings. One opens large, with its text, and leads to the next.
export function inventionGallery(host,{records,t,make,title,date,place,normalize,note,show}){
  const el=make('dialog')
  el.className='inventionGallery'
  el.tabIndex=-1
  el.innerHTML=`<header><button data-all></button><h2></h2><span role="status"></span><button data-close></button></header>
    <div class="galleryTools"><input type="search"><select></select><div class="campaigns" role="group"></div></div>
    <div class="galleryWall"></div>
    <div class="galleryOne placeBody" tabindex="-1" hidden><section></section></div>
    <footer hidden><button data-by="-1"></button><button data-map></button><button data-by="1"></button></footer>`
  host.append(el)
  const q=s=>el.querySelector(s),wall=q('.galleryWall'),one=q('.galleryOne'),foot=q('footer'),search=q('input'),chips=q('.campaigns'),subject=q('select'),status=q('[role=status]')
  let items,subjects,periods,found=[],current=null,period=null,language=null
  function filter(){
    const terms=normalize(search.value.trim()).split(/\s+/)
    found=items.filter(({row,tile,words,subject:id})=>!(tile.hidden=!((!period||row[0]>=(period[0]??-Infinity)&&row[0]<=(period[1]??Infinity))&&(!subject.value||id===subject.value)&&terms.every(w=>words.includes(w)))))
    status.textContent=found.length+' '+t('inventions','Erfindungen')
  }
  function labels(){
    q('h2').textContent=t('All inventions','Alle Erfindungen')
    search.placeholder=t('Search','Suchen')
    search.setAttribute('aria-label',t('Invention, person or place','Erfindung, Person oder Ort'))
    const chosen=subject.value
    subject.setAttribute('aria-label',t('Subject','Gebiet'))
    subject.replaceChildren(new Option(t('All subjects','Alle Gebiete'),''),...subjects.map(([id,...names])=>new Option(t(...names)+' · '+items.filter(i=>i.subject===id).length,id)))
    subject.value=chosen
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
    q('[data-all]').replaceChildren(createElement(LayoutGrid),t('All','Alle'))
    q('[data-map]').replaceChildren(createElement(MapPin),t('Show on the map','Auf der Karte zeigen'))
    q('[data-by="-1"]').replaceChildren(createElement(ChevronLeft),t('Previous','Zurück'))
    q('[data-by="1"]').replaceChildren(t('Next','Weiter'),createElement(ChevronRight))
    q('[data-close]').replaceChildren(createElement(X))
    q('[data-close]').setAttribute('aria-label',t('Close','Schließen'))
    wall.replaceChildren(...items.map(item=>{
      const b=item.tile=make('button'),img=Object.assign(new Image(),{loading:'lazy',decoding:'async',alt:'',width:240,height:150})
      img.src=item.src
      b.append(img,make('strong',title(item.row)),make('small',date(item.row)+' · '+place(item.row)))
      b.onclick=()=>open(item)
      return b
    }))
    filter()
  }
  function open(item){
    if(!item)return
    current=item
    const i=found.indexOf(item)
    q('.galleryTools').hidden=wall.hidden=true
    one.hidden=foot.hidden=q('[data-all]').hidden=false
    status.textContent=i+1+' / '+found.length
    q('[data-by="-1"]').disabled=!i
    q('[data-by="1"]').disabled=i===found.length-1
    one.scrollTop=0
    // A fresh section, so that a slow answer for the one before cannot end up here.
    const section=make('section')
    one.replaceChildren(section)
    note(section,item.row)
    one.focus({preventScroll:true})
  }
  function overview(){
    const last=current?.tile
    current=null
    q('.galleryTools').hidden=wall.hidden=false
    one.hidden=foot.hidden=q('[data-all]').hidden=true
    one.replaceChildren()
    filter()
    last?.scrollIntoView({block:'center'})
    last?.focus({preventScroll:true})
  }
  search.oninput=subject.onchange=()=>{filter();wall.scrollTop=0}
  q('[data-all]').onclick=overview
  q('[data-close]').onclick=()=>el.close()
  q('[data-map]').onclick=()=>show(current.row)
  const step=by=>open(found[found.indexOf(current)+by])
  for(const b of el.querySelectorAll('[data-by]'))b.onclick=()=>step(+b.dataset.by)
  el.onkeydown=e=>{
    // Escape leads back to the wall first. Left to the browser, it can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault()
      if(current)overview()
      else el.close()
      return
    }
    if(!current||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  }
  // So does the back button of a phone.
  el.addEventListener('cancel',e=>{
    if(!current)return
    e.preventDefault()
    overview()
  })
  return {
    close:()=>el.close(),
    async open(now){
      if(!items){
        const [rows,data]=await Promise.all([records(),fetch('./inventions/browse.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('inventions');return r.json()})])
        ;({subjects,periods}=data)
        items=withPictures(rows,data.inventions,normalize)
      }
      if(language!==now){language=now;labels()}
      if(!el.open)el.showModal()
      // The keys belong to the gallery now. A focus on the search would open the keyboard of a phone.
      el.focus()
      // Coming back from the map, the wall stands where it was.
      overview()
    }
  }
}
