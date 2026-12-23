import {createElement,ChevronLeft,ChevronRight,List} from 'lucide'
import {language} from './i18n.js'

// Several entries at one place open as a list. An entry keeps a way back to the list and steps
// to its neighbours. Each asynchronous note owns its own article, so a late response cannot
// overwrite a newer selection. Without a current entry the card starts with the list.
export function placeCard(card,items,current,label,select,render,line){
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
  picker.hidden=items.length<2
  picker.replaceChildren()
  function entry(){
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
    const rows=document.createElement('div')
    rows.className='placeList'
    for(const item of items){
      const b=document.createElement('button')
      if(line)line(b,item)
      else b.textContent=label(item)
      if(item===current)b.setAttribute('aria-current','true')
      b.onclick=()=>item===current?entry():select(item)
      rows.append(b)
    }
    position.textContent=items.length+(de?' Einträge hier':' entries here')
    picker.replaceChildren(position)
    body.replaceChildren(rows)
    body.scrollTop=0
    const marked=rows.querySelector('[aria-current]')
    if(marked)body.scrollTop=marked.offsetTop-rows.offsetTop-body.clientHeight/2
  }
  if(current)entry()
  else list()
}
