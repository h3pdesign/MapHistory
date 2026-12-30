import {language} from './i18n.js'

const t=(en,de)=>language==='de'?de:en
const number=n=>n.toLocaleString(language==='de'?'de':'en')
/** The heading for a year: the age before 1500, of which there are few models, and then the century. */
export const century=year=>{
  if(year<500)return t('Antiquity','Antike')
  if(year<1500)return t('Middle Ages','Mittelalter')
  const n=Math.floor(year/100)+1
  return t(`${n}${n===21?'st':'th'} century`,`${n}. Jahrhundert`)
}
/** Sorts items into groups of one key or, where keyOf gives a list, of several. order lists the keys, those of unknown keys are left out. Without it the keys come as they are met. */
export function grouped(items,keyOf,order=[...new Set(items.flatMap(item=>keyOf(item)))]){
  const groups=new Map(order.map(key=>[key,[]]))
  for(const item of items)for(const key of [keyOf(item)].flat())groups.get(key)?.push(item)
  return [...groups].filter(([,list])=>list.length)
}
/**
 * The tiles of the ships register and of the overview of all models. host is their grid, root the part that scrolls,
 * more the button below and tile(item) gives a tile.
 * groups() shows the first tiles of each group below a heading, list() all items in steps, with headings from headOf(item).
 */
export function tileWall({host,root,more,tile,step=90}){
  let items=[],shown=0,headOf,head,rows=[]
  const heading=(title,count,open)=>{
    const box=document.createElement('div'),h=document.createElement('h2')
    box.className='wallHead'
    h.textContent=title
    if(count)h.append(Object.assign(document.createElement('small'),{textContent:number(count)}))
    box.append(h)
    if(open)box.append(Object.assign(document.createElement('button'),{type:'button',textContent:t('Show all','Alle zeigen'),onclick:open,ariaLabel:t(`Show all: ${title}`,`Alle zeigen: ${title}`)}))
    return box
  }
  function draw(){
    const next=items.slice(shown,shown+step)
    shown+=next.length
    host.append(...next.flatMap(item=>{
      const now=headOf?.(item),fresh=now&&now!==head
      head=now
      return fresh?[heading(now),tile(item)]:[tile(item)]
    }))
    more.hidden=shown>=items.length
  }
  function clear(){
    host.replaceChildren()
    root.scrollTop=0
    items=[];rows=[];shown=0;head=headOf=null
    more.hidden=true
  }
  const inRow=()=>{const columns=host.clientWidth?getComputedStyle(host).gridTemplateColumns.split(' ').length:6;return columns<5?columns*2:columns}
  // A gallery can be filtered while hidden or resized after it opens.
  // Read the actual grid tracks again without rebuilding focused tiles.
  function refit(){
    if(!rows.length||!host.clientWidth)return
    const many=inRow()
    for(const {g,row,button} of rows){
      button.hidden=!g.count&&g.items.length<=many
      if(row.length===Math.min(many,g.items.length))continue
      for(const old of row.splice(many))old.remove()
      const next=g.items.slice(row.length,many).map(tile)
      if(next.length){
        row.at(-1).after(...next)
        row.push(...next)
      }
    }
  }
  new ResizeObserver(refit).observe(host)
  more.onclick=draw
  // More tiles follow before the end of the wall is in view.
  new IntersectionObserver(([e])=>{if(e.isIntersecting&&shown&&!more.hidden)draw()},{root,rootMargin:'600px'}).observe(more)
  return {
    get shown(){return shown},
    draw,
    list(all,heads){clear();items=all;headOf=heads;draw()},
    /** Each group is {title,items,open}. One row, or two on a narrow screen, stands for the group, and open shows all of it. Without open all tiles stand there. */
    groups(all){
      clear()
      const many=inRow()
      for(const g of all){
        const few=g.items.length>many
        const row=(g.open?g.items.slice(0,many):g.items).map(tile)
        const title=heading(g.title,g.count||g.items.length,g.open)
        host.append(title,...row)
        if(g.open&&row.length){
          const button=title.lastElementChild
          button.hidden=!few&&!g.count
          rows.push({g,row,button})
        }
      }
    },
    refit
  }
}
