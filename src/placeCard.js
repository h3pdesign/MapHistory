import {language} from './i18n.js'

// Keep the picker in place while changing entries. Each asynchronous note owns
// its own article, so a late response cannot overwrite a newer selection.
export function placeCard(card,items,current,label,select,render){
  const de=language==='de'
  const picker=card.querySelector('.placePicker'),body=card.querySelector('.placeBody')
  picker.hidden=items.length<2
  picker.replaceChildren()
  function show(rows){
    body.replaceChildren()
    for(const row of rows){
      const section=document.createElement('section')
      body.append(section)
      render(section,row)
    }
    card.scrollTop=0
  }
  if(!picker.hidden){
    const choices=document.createElement('select')
    choices.setAttribute('aria-label',de?'Eintrag auswählen':'Choose an entry')
    items.forEach((item,i)=>choices.add(new Option((i+1)+' · '+label(item),String(i))))
    const summary=new Option(de?'Alle Einträge':'All entries','all')
    summary.disabled=true
    summary.hidden=true
    choices.add(summary)
    choices.value=String(items.indexOf(current))
    const all=document.createElement('button')
    all.textContent=(de?'Alle zeigen':'Show all')+' ('+items.length+')'
    all.onclick=()=>{
      choices.value='all'
      all.setAttribute('aria-pressed','true')
      show(items)
    }
    choices.onchange=()=>{
      const item=items[choices.selectedIndex]
      if(item!==current)return select(item)
      all.removeAttribute('aria-pressed')
      show([item])
    }
    picker.append(choices,all)
  }
  show([current])
}
