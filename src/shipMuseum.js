import {exhibit,hall,hallPlan,showSize} from './museum.js'
import {sharper} from './sharper.js'
import {sharpName} from './sharpName.js'
import {arrangeHall,hallOf,shipHalls} from './shipHalls.js'
import './shipMuseum.css'

const make=(tag,name,...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
// The wings, which are the parts of the register: the colour of the wall and what is said in the lobby.
const wings={
  ships:['#24505e','From reed boats to container ships and nuclear submarines.','Vom Schilfboot bis zum Containerschiff und zum Atom-U-Boot.'],
  planes:['#4c7793','Pioneers, airliners, fighters and trials.','Pioniere, Verkehrsflugzeuge, Jäger und Versuche.'],
  airships:['#6b7f8c','The Zeppelins, from the first one on Lake Constance to the last.','Die Zeppeline, vom ersten am Bodensee bis zum letzten.'],
  cars:['#6b2f2b','Cars that everyone knows.','Autos, die jeder kennt.'],
  trains:['#3f4a3c','Steam, diesel and electric trains since 1825.','Züge mit Dampf, Diesel und Strom seit 1825.'],
  arms:['#565b3f','Siege engines, guns and armoured vehicles.','Belagerungsmaschinen, Geschütze und gepanzerte Fahrzeuge.'],
  ordnance:['#55504a','What was fired, dropped and laid.','Was verschossen, abgeworfen und gelegt wurde.'],
  units:['#7c2f2a','Painted figures from the hoplite to the soldier of the Cold War.','Bemalte Figuren vom Hopliten bis zum Soldaten des Kalten Kriegs.'],
  wonder:['#44464f','German weapons of the last years of the war, and what became of them.','Deutsche Waffen der letzten Kriegsjahre und was aus ihnen wurde.']
}
// The small pictures that have a sharp one, see scripts/sharp.mjs.
const sharp=new Set(__SHARP__)
// How many cards a drawer shows at once.
const step=48

/**
 * The register as a museum: a lobby with a hall for each wing, and in a wing the halls of src/shipHalls.js. The best known models of a hall
 * are displayed first, the others lie in drawers by nation. The look is that of src/museum.js, the pictures are those of the gallery.
 * r gives what the register knows: t, kinds, countries, parts, wonderGroups, nameOf, typeOf, span, picture, fame, alike, mark, inPart, show(model), enter(part), specials() and lobbyLinks().
 */
export function shipMuseum(r){
  const {t}=r,scroller=make('div','shipHalls'),plan=hallPlan(scroller,()=>t('Halls','Säle')),el=make('div','shipMuseum',plan.el,scroller)
  el.hidden=true
  // Drawers that stand open stay so when the halls are drawn again.
  const pulled=new Set
  // Where the slider makes the models larger than their small pictures, those in the main display get a sharp one as they come into view.
  const near=new IntersectionObserver(seen=>{
    for(const {isIntersecting,target} of seen)if(isIntersecting){
      near.unobserve(target)
      sharper(target,'./ships/large/'+sharpName(target.getAttribute('src')))
    }
  },{root:scroller,rootMargin:'200px'})
  function refine(){
    near.disconnect()
    if(showSize()>1)for(const img of scroller.querySelectorAll('.hallFloor img'))if(sharp.has(img.getAttribute('src'))&&img.width*devicePixelRatio>img.naturalWidth*1.1)near.observe(img)
  }
  addEventListener('museumsize',refine)
  const count=n=>n.toLocaleString(t('en','de')),models=n=>n===1?t('1 model','1 Modell'):t(`${count(n)} models`,`${count(n)} Modelle`)
  function shown(s,share=1){
    const img=Object.assign(new Image(432,288),{src:r.picture(s),alt:'',loading:'lazy',decoding:'async'}),b=exhibit({thing:img,label:[r.nameOf(s),`${r.span(s)} · ${t(...r.countries[s.c])}`,r.typeOf(s)],open:()=>r.show(s)})
    const count=r.stackName(s)
    if(count)b.lastChild.append(make('small','shipStack',count))
    const mark=r.mark(s)
    if(mark)b.lastChild.append(mark)
    b.dataset.ship=s.id
    b.style.setProperty('--share',share.toFixed(2))
    return b
  }
  // The longest model of a hall is the largest. The others are smaller, but not as much as they really were.
  function stands(list){
    const longest=Math.max(...list.map(s=>s.l||0))
    return list.map(s=>shown(s,s.l?Math.max(.66,Math.sqrt(s.l/longest)):longest?.8:.9))
  }
  function drawer(key,name,list){
    const inside=make('div',''),box=make('details','',make('summary','',make('span','',make('strong','',name),make('small','',count(list.length)))),inside)
    let drawn=0
    function draw(){
      inside.append(...list.slice(drawn,drawn+=step).map(s=>shown(s)))
      if(drawn<list.length)inside.append(Object.assign(make('button','drawerMore',t(`Show more, ${count(list.length-drawn)} left`,`Mehr zeigen, noch ${count(list.length-drawn)}`)),{type:'button',onclick(){const at=inside.childElementCount-1;this.remove();draw();inside.children[at].focus({preventScroll:true})}}))
    }
    box.ontoggle=()=>{
      pulled[box.open?'add':'delete'](key)
      if(box.open&&!drawn)draw()
    }
    if(pulled.has(key)){box.open=true;draw()}
    return box
  }
  const year=y=>y<0?t(`${-y} BCE`,`${-y} v. Chr.`):String(y)
  const years=list=>{const ys=list.map(s=>s.y),a=Math.min(...ys),b=Math.max(...ys);return a===b?year(a):`${year(a)} – ${year(b)}`}
  /** Draws the halls for the models found. part is the wing, plain is true without search and filters, lead stands before the halls. Gives the models in the order of the halls. */
  function draw(found,{part,plain,lead}){
    const drawn=[],order=[],lobby=!part&&plain
    const add=(title,wall,list,options)=>{
      const el=hall({number:options.number,title,wall,dates:`${models(list.length)} · ${years(list)}`,...options})
      drawn.push({el,number:options.number,title,wall})
      return el
    }
    if(lobby){
      const el=hall({title:t('Museum of ships, vehicles and armies','Museum der Schiffe, Fahrzeuge und Armeen'),wall:'#17443b',dates:`${models(found.length)} · ${years(found)}`,
        text:t('Choose a wing above or walk through the lobby. Every model can be turned in 3D. In a hall the longer models are larger, but not to scale; “Compare size” on the page of a model shows the true sizes.','Wählen Sie oben einen Flügel oder gehen Sie durch die Eingangshalle. Jedes Modell lässt sich in 3D drehen. In einem Saal sind längere Modelle größer, aber nicht maßstäblich; „Größe vergleichen“ auf der Seite eines Modells zeigt die wahren Größen.')})
      el.classList.add('lobby')
      el.firstChild.append(r.lobbyLinks())
      drawn.push({el})
      Object.keys(wings).forEach((id,i)=>{
        const list=found.filter(s=>r.inPart(s,id)),name=t(...r.parts[id][0]),[wall,...text]=wings[id]
        if(!list.length)return
        // The best known of each kind first, so that a wing shows what it holds.
        const first=(r.parts[id][1].length?r.parts[id][1]:['']).map(k=>list.filter(s=>!k||s.k===k)).filter(own=>own.length).map(own=>own.reduce((a,b)=>r.fame(b)>r.fame(a)?b:a))
        const {shown:some}=arrangeHall(list,{many:6,fame:s=>r.fame(s)+(first.includes(s)?1e4:0),alike:r.alike}),show=some.slice(0,6)
        order.push(...show)
        add(name,wall,list,{number:i+1,text:t(...text),standing:stands(show)}).firstChild.append(Object.assign(make('button','enterWing',t(`Enter: ${name}`,`Eintreten: ${name}`)),{type:'button',onclick:()=>r.enter(id)}))
      })
    }else if(part==='wonder')r.wonderGroups.forEach(([name,ids],i)=>{
      const list=ids.map(id=>found.find(s=>s.id===id)).filter(Boolean)
      if(!list.length)return
      order.push(...list)
      add(t(...name),['#44464f','#4d4a44','#3f4b52','#4b4252'][i],list,{number:i+1,standing:stands(list)})
    })
    else{
      const halls=part?shipHalls[part]:Object.keys(wings).flatMap(id=>shipHalls[id]||[]),rooms=new Map(halls.map(h=>[h,[]]))
      for(const s of found)rooms.get(hallOf(s,halls))?.push(s)
      let number=0
      for(const [h,list] of rooms){
        number++
        if(!list.length)continue
        const {shown:some,drawers}=arrangeHall(list,r),title=t(...h.title||r.kinds[h.k[0]])
        order.push(...some,...drawers.flatMap(d=>d[1]))
        const el=add(title,h.wall,list,{number,text:plain&&t(...h.text),standing:stands(some)})
        if(drawers.length)el.append(make('div','cabinet',...drawers.map(([c,own])=>drawer(`${h.k[0]} ${h.from||''} ${c}`,c?t(...r.countries[c]):t('Other nations','Weitere Nationen'),own))))
      }
      if(part==='ships'&&plain){
        const title=t('Ships cut open','Aufgeschnittene Schiffe'),wall='#3c4a5a',el=hall({number:++number,title,wall,text:t('Drawings of single ships with their decks, rooms and engines.','Zeichnungen einzelner Schiffe mit Decks, Räumen und Maschinen.'),hanging:r.specials().map(({name,cover,open})=>exhibit({thing:Object.assign(new Image(960,640),{src:cover,alt:'',loading:'lazy',decoding:'async',className:'plan'}),label:[name],open}))})
        drawn.push({el,number,title,wall})
      }
    }
    scroller.replaceChildren(...[lead,...drawn.map(d=>d.el),!drawn.length&&make('p','nothing',t('No model matches. Try fewer filters.','Kein Modell passt dazu. Versuchen Sie es mit weniger Filtern.'))].filter(Boolean))
    scroller.scrollTop=0
    // In the lobby the parts of the register above are the way to the wings.
    plan.el.hidden=!drawn.length
    plan.draw(lobby||drawn.length<2?[]:drawn)
    refine()
    return order
  }
  return {el,scroller,draw}
}
