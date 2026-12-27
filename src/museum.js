import './museum.css'

const make=(tag,name,...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
/** Something on show, as a button. thing is a picture, drawing or canvas, label a list of lines, the first of them the title. */
export function exhibit({thing,label:[title,...lines],open}){
  thing.classList.add('exhibitThing')
  const el=make('button','exhibit',thing,make('span','exhibitLabel',make('strong','',title),...lines.filter(Boolean).map(line=>make('small','',line))))
  el.type='button'
  el.onclick=open
  return el
}
/** A room. hanging and standing are exhibits for the wall and for plinths. light is for pale walls. */
export function hall({number,title,dates,text,wall,light,hanging=[],standing=[]}){
  const el=make('section','hall'+(light?' light':''),
    make('header','hallHead',number&&make('span','hallNo',String(number)),make('h2','',title),dates&&make('small','',dates),text&&make('p','',text)),
    hanging.length&&make('div','hallWall',...hanging),standing.length&&make('div','hallFloor',...standing))
  if(wall)el.style.setProperty('--wall',wall)
  return el
}
/** The plan of the halls, which marks the one in view. draw takes [{el,number,title,wall}] and may be called again, hidden halls lose their button. */
export function hallPlan(scroller,label){
  const nav=make('nav','hallPlan')
  let halls=[],now
  function mark(){
    const line=scroller.getBoundingClientRect().top+scroller.clientHeight*.4
    const next=halls.findLast(h=>!h.el.hidden&&h.el.getBoundingClientRect().top<line)
    if(next===now)return
    now?.button.removeAttribute('aria-current')
    now=next
    if(!now)return
    now.button.setAttribute('aria-current','true')
    nav.scrollTo({left:now.button.offsetLeft-nav.offsetLeft-(nav.clientWidth-now.button.offsetWidth)/2,behavior:'smooth'})
  }
  let waiting
  scroller.addEventListener('scroll',()=>{waiting??=requestAnimationFrame(()=>{waiting=null;mark()})},{passive:true})
  return {el:nav,draw(list){
    if(list)nav.replaceChildren(...(halls=list.map(h=>{
      const button=make('button','',make('i','',String(h.number)),h.title)
      button.type='button'
      button.style.setProperty('--wall',h.wall)
      button.onclick=()=>h.el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
      return {...h,button}
    })).map(h=>h.button))
    nav.setAttribute('aria-label',label())
    for(const h of halls)h.button.hidden=h.el.hidden
    now=null
    mark()
  }}
}
