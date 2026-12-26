// Parts of the panel of History of the World: its pages, the rows of the layers and long lists.
const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
const most=10
export const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')

// One page of the panel at a time, each a child with data-pane. names() gives [id, name] in the language in use.
export function tabs(panel,title,names){
  const bar=panel.querySelector('.historyTabs'),panes=[...panel.querySelectorAll(':scope>[data-pane]')]
  bar.setAttribute('role','tablist')
  const buttons=panes.map(pane=>{
    const id=pane.dataset.pane,button=make('button')
    Object.assign(button,{id:id+'Tab',type:'button'})
    button.setAttribute('role','tab')
    button.setAttribute('aria-controls',pane.id=id+'Pane')
    pane.setAttribute('role','tabpanel')
    pane.setAttribute('aria-labelledby',button.id)
    button.onclick=()=>open(id)
    return button
  })
  bar.append(...buttons)
  const scroller=()=>panel.parentElement
  function open(id){
    panes.forEach((pane,i)=>{
      const on=pane.dataset.pane===id
      pane.hidden=!on
      buttons[i].setAttribute('aria-selected',String(on))
      buttons[i].tabIndex=on?0:-1
    })
    // A page starts at its top. The bar itself stays where it is.
    const box=scroller(),over=panes.find(pane=>!pane.hidden).getBoundingClientRect().top-bar.getBoundingClientRect().height-box.getBoundingClientRect().top-10
    if(over<0)box.scrollTop+=over
  }
  bar.onkeydown=e=>{
    const at=buttons.indexOf(e.target),to={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:buttons.length-1}[e.key]
    if(at<0||to===undefined)return
    e.preventDefault()
    const next=(to+buttons.length)%buttons.length
    open(panes[next].dataset.pane)
    buttons[next].focus()
  }
  open(panes[0].dataset.pane)
  return {open,
    label(){
      bar.setAttribute('aria-label',title())
      names().forEach(([id,name])=>{buttons[panes.findIndex(pane=>pane.dataset.pane===id)].textContent=name})
    },
    // Scrolls the panel, and nothing around it, so that a part of the open page can be seen.
    reveal(part){
      if(!part?.offsetParent)return
      const box=scroller().getBoundingClientRect(),{top,bottom}=part.getBoundingClientRect(),high=bar.getBoundingClientRect().height+8
      const foot=panel.parentElement.querySelector('.baseMap')?.offsetHeight||0
      if(top<box.top+high)scroller().scrollTop+=top-box.top-high
      else if(bottom>box.bottom-foot)scroller().scrollTop+=Math.min(bottom-box.bottom+foot+8,top-box.top-high)
    }}
}

// Turns a part that begins with a heading into one that opens at a click.
export function fold(part){
  const [heading,...rest]=part.children,box=make('details')
  box.append(make('summary',heading.textContent),...rest)
  part.replaceChildren(box)
}

// The buttons of a monument, such as the aqueducts, as a row with a switch. `part` holds a heading, a list whose first
// button shows or hides it, and a key. shows(years) tells whether the map has any of it in these years.
export function layerRow(part,shows,t){
  const [heading,list,key]=part.children,toggle=list.firstElementChild
  const element=make('div'),label=make('label'),input=make('input'),body=make('div')
  input.type='checkbox'
  label.append(input,make('span',heading.textContent))
  body.className='layerBody'
  heading.remove()
  toggle.remove()
  // The places and the key open at a click, so that the switches stay together.
  const box=make('details'),places=list.childElementCount
  box.className='layerFold'
  box.append(make('summary',places?t(`Places · ${places} and key`,`Orte · ${places} und Zeichen`):t('Key','Zeichen')),list,key)
  body.append(box)
  list.hidden=!places
  element.append(label,body)
  const sync=()=>{
    input.checked=toggle.getAttribute('aria-pressed')==='true'
    body.hidden=!input.checked
  }
  input.onchange=()=>{toggle.click();sync()}
  sync()
  return {element,follow(years){
    const unseen=Boolean(years)&&!shows(years)
    body.classList.toggle('unseen',unseen)
    box.hidden=unseen&&!places
  }}
}

// Long lists of buttons begin short. A map can build its lists again at any time, so this keeps watch.
export function shorten(host,t){
  const cut=()=>{
    for(const list of host.querySelectorAll('.campaigns')){
      const count=list.childElementCount
      if(count<=most+4||list.nextElementSibling?.classList.contains('moreButtons'))continue
      const more=make('button'),show=short=>{
        list.classList.toggle('short',short)
        more.textContent=short?t(`Show all ${count}`,`Alle ${count} zeigen`):t('Show fewer','Weniger zeigen')
        more.setAttribute('aria-expanded',String(!short))
      }
      more.className='moreButtons'
      more.onclick=()=>show(!list.classList.contains('short'))
      show(true)
      list.after(more)
    }
  }
  cut()
  new MutationObserver(cut).observe(host,{childList:true,subtree:true})
}

// Collects the links of a map to pages of their own as rows of one list. A map can build its links again at any time.
export function gatherLinks(theme,list){
  const gather=()=>{
    for(const link of theme.querySelectorAll('.ordersOpen,.overviewLink')){
      const same=[...list.children].find(other=>other.textContent===link.textContent)
      if(same)same.replaceWith(link)
      else list.append(link)
    }
  }
  gather()
  new MutationObserver(gather).observe(theme,{childList:true,subtree:true})
}

// The choice of the theme: a button that opens a list with a search field and the groups in their colours. The hidden
// select keeps the value, and its change event tells the rest of the page.
export function themeChooser(select,groups,{t,spanText}){
  const panel=select.parentElement,button=make('button'),box=make('div'),field=make('input'),list=make('div')
  button.id='themeButton'
  button.type='button'
  button.setAttribute('aria-expanded','false')
  button.setAttribute('aria-controls',box.id='themeList')
  box.hidden=true
  field.type='search'
  list.className='themeGroups'
  box.append(field,list)
  select.after(button,box)
  const groupOf=id=>groups().find(g=>g.areas.some(area=>area.id===id))
  const row=(area,years)=>{
    const b=make('button',t(...area.name))
    b.type='button'
    if(years)b.append(make('small',spanText(years)))
    if(area.id===select.value)b.setAttribute('aria-current','true')
    b.onclick=()=>{
      close(true)
      if(area.id===select.value)return
      select.value=area.id
      select.dispatchEvent(new Event('change',{bubbles:true}))
    }
    return b
  }
  function fill(){
    const terms=normalize(field.value.trim()).split(/\s+/).filter(Boolean),own=groupOf(select.value)
    const parts=groups().flatMap(group=>{
      const rows=group.areas.map((area,i)=>[area,group.spans?.[i]]).filter(([area])=>terms.every(w=>normalize(area.name.join(' ')).includes(w)))
      if(!rows.length)return []
      const part=make('details'),head=make('summary',t(...group.name))
      head.append(make('small',rows.length))
      part.style.setProperty('--tone',group.tone||'transparent')
      // One group at a time, all of them while a search narrows the list.
      if(!terms.length)part.name='themes'
      part.open=terms.length>0||group===own
      part.append(head,...rows.map(([area,years])=>row(area,years)))
      return [part]
    })
    list.replaceChildren(...parts.length?parts:[make('p',t('No theme has this name.','Kein Thema trägt diesen Namen.'))])
  }
  function open(){
    field.value=''
    field.placeholder=t('Search','Suche in')+' '+groups().reduce((n,g)=>n+g.areas.length,0)+t(' themes',' Themen')
    field.setAttribute('aria-label',field.placeholder)
    fill()
    box.hidden=false
    panel.classList.add('choosing')
    button.setAttribute('aria-expanded','true')
    // On a touch screen the keyboard would cover the list.
    if(matchMedia('(hover:hover)').matches)field.focus({preventScroll:true})
  }
  function close(focus){
    if(box.hidden)return
    box.hidden=true
    panel.classList.remove('choosing')
    button.setAttribute('aria-expanded','false')
    if(focus)button.focus({preventScroll:true})
  }
  button.onclick=()=>box.hidden?open():close(true)
  field.oninput=fill
  field.onkeydown=e=>{
    if(e.key!=='Enter'||!field.value.trim())return
    // The same key would press the button that has the focus next.
    e.preventDefault()
    list.querySelector('button')?.click()
  }
  panel.addEventListener('keydown',e=>{
    // Left to the browser, Escape can close the map behind as well.
    if(e.key!=='Escape'||box.hidden)return
    e.preventDefault()
    e.stopPropagation()
    close(true)
  })
  return {
    focus:()=>button.focus({preventScroll:true}),
    // Follows a theme that was chosen elsewhere, and the language.
    sync(){
      close()
      const group=groupOf(select.value),area=group?.areas.find(({id})=>id===select.value)
      if(!area)return
      button.textContent=t(...area.name)
      button.ariaLabel=t('Civilisation & region','Kulturraum & Region')+': '+button.textContent
      button.style.setProperty('--tone',group.tone||'transparent')
    }
  }
}
