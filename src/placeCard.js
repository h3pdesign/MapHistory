import {createElement,ChevronLeft,ChevronRight,List} from 'lucide'
import {language} from './i18n.js'

// Several entries at one place open as a list. An entry keeps a way back to the list and steps
// to its neighbours. Each asynchronous note owns its own article, so a late response cannot
// overwrite a newer selection. Without a current entry the card starts with the list.
// A place far away can hold thousands of entries. So the rows come only as they scroll into view, and
// parts(items) may divide a long list into [name, items], which open one by one.
const STEP=40
export function placeCard(card,items,current,label,select,render,line,parts){
  const de=language==='de'
  const picker=card.querySelector('.placePicker'),body=card.querySelector('.placeBody')
  const button=(icon,name,action)=>{
    const b=document.createElement('button')
    b.append(createElement(icon))
    b.title=name
    b.setAttribute('aria-label',name)
    b.onclick=action
    return b
  }
  const position=document.createElement('span')
  let coming
  picker.hidden=items.length<2
  picker.replaceChildren()
  function entry(){
    coming?.disconnect()
    const i=items.indexOf(current),section=document.createElement('section')
    const all=button(List,de?'Liste zeigen':'Show the list',list)
    all.className='placeAll'
    all.append((de?'Alle ':'All ')+items.length)
    const back=button(ChevronLeft,de?'Vorheriger Eintrag':'Previous entry',()=>select(items[i-1]))
    const next=button(ChevronRight,de?'Nächster Eintrag':'Next entry',()=>select(items[i+1]))
    back.disabled=!i
    next.disabled=i===items.length-1
    position.textContent=(i+1)+' / '+items.length
    picker.replaceChildren(all,back,position,next)
    body.replaceChildren(section)
    render(section,current)
    body.scrollTop=0
  }
  function list(){
    const rows=document.createElement('div'),divided=parts?.(items)
    rows.className='placeList'
    coming?.disconnect()
    const grow=new Map()
    coming=new IntersectionObserver(seen=>{
      for(const {isIntersecting,target} of seen)if(isIntersecting)grow.get(target)()
    },{root:body,rootMargin:'400px'})
    if(divided)rows.append(...divided.map(([name,items])=>{
      const part=document.createElement('details'),head=document.createElement('summary'),count=document.createElement('small')
      count.textContent=items.length
      head.append(name,count)
      part.append(head)
      part.open=items.includes(current)
      fill(part,items,grow,part.open)
      return part
    }))
    else fill(rows,items,grow,true)
    position.textContent=items.length+(de?' Einträge hier':' entries here')
    picker.replaceChildren(position)
    body.replaceChildren(rows)
    body.scrollTop=0
    const marked=rows.querySelector('[aria-current]')
    if(marked)body.scrollTop=marked.offsetTop-rows.offsetTop-body.clientHeight/2
  }
  // The first rows at once where they are in view, at least up to the current entry, and more as the end comes near.
  function fill(box,items,grow,now){
    const end=document.createElement('i')
    let next=0
    end.className='placeMore'
    const more=(to=next+STEP)=>{
      coming.unobserve(end)
      end.before(...items.slice(next,to).map(row))
      next=to
      if(next<items.length)coming.observe(end)
      else end.remove()
    }
    box.append(end)
    grow.set(end,()=>more())
    if(now)more(Math.max(0,items.indexOf(current))+STEP)
    else coming.observe(end)
  }
  function row(item){
    const b=document.createElement('button')
    if(line)line(b,item)
    else b.textContent=label(item)
    if(item===current)b.setAttribute('aria-current','true')
    b.onclick=()=>item===current?entry():select(item)
    return b
  }
  if(current)entry()
  else list()
}
