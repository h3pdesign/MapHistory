// Parts of the panel of History of the World: its pages, the rows of the layers and long lists.
const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
const most=10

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
export function layerRow(part,shows){
  const [heading,list,key]=part.children,toggle=list.firstElementChild
  const element=make('div'),label=make('label'),input=make('input'),body=make('div')
  input.type='checkbox'
  label.append(input,make('span',heading.textContent))
  body.className='layerBody'
  heading.remove()
  toggle.remove()
  body.append(list,key)
  list.hidden=!list.childElementCount
  element.append(label,body)
  const sync=()=>{
    input.checked=toggle.getAttribute('aria-pressed')==='true'
    body.hidden=!input.checked
  }
  input.onchange=()=>{toggle.click();sync()}
  sync()
  return {element,follow(years){body.classList.toggle('unseen',Boolean(years)&&!shows(years))}}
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
