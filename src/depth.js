import {createElement as icon,ChevronLeft,ChevronRight,Download,Eye,RotateCcw,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {depthStage} from './depthStage.js'
import {download} from './export.js'
import './atelier.css'
import './depth.css'

const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const front={yaw:0,pitch:0,zoom:1,x:0,y:0,lens:1}
const plain={open:1,stretch:1,glow:1,clay:0,map:0,haze:0,even:0,walk:0,giant:0,lines:0,cone:0}
// Sliders: name, the words at both ends, least and most, the parameter of the stage and, in a list of numbers, the place.
const sliders={
  open:[['Depth','Tiefe'],['flat','flach'],['deep','tief'],0,1,'open'],stretch:[['Distance of the painter’s eye','Abstand des Malerauges'],['near','nah'],['far','weit'],.6,2,'stretch'],
  sun:[['Sun, around','Sonne, ringsum'],['left','links'],['right','rechts'],-80,80,'sun',0],height:[['Sun, height','Sonne, Höhe'],['low','tief'],['high','hoch'],5,75,'sun',1],
  haze:[['Haze','Dunst'],['clear','klar'],['fog','Nebel'],-1,2,'haze'],walk:[['Way of the hunters','Weg der Jäger'],['on the hill','auf dem Hügel'],['on the ice','auf dem Eis'],0,1,'walk'],
  aside:[['Candle, sideways','Kerze, seitlich'],['left','links'],['right','rechts'],-.4,.45,'candle',0],rise:[['Candle, height','Kerze, Höhe'],['low','tief'],['high','hoch'],-.45,.45,'candle',1],near:[['Candle, distance','Kerze, Entfernung'],['back','hinten'],['front','vorn'],-2.5,-1.55,'candle',2],glow:[['Flame','Flamme'],['out','aus'],['large','groß'],0,1.8,'glow'],
  past:[['Your place','Ihr Platz'],['in front','davor'],['at the edge','am Rand'],0,1]
}
const switches={clay:['Clay','Ton'],map:['Colours for distance','Farben für Entfernung'],even:['Even wall','Gleichmäßige Wand'],giant:['Keep their size','Größe behalten'],lines:['Lines','Linien'],cone:['Painter’s eye','Auge des Malers']}

/** A painting to step into: the stage, and beside it a lesson in steps with things to try. */
export function createDepth(data,close){
  const el=make('div','atelier depth'),{scene,steps}=data
  el.tabIndex=-1
  el.innerHTML=`<header><div><strong></strong><span></span></div><button data-close></button></header>
    <div class="easel"><p></p><button data-eye></button></div>
    <div class="tale"><div class="taleText" aria-live="polite"></div><div class="tries"></div></div>
    <div class="taleBar"><button data-by="-1"></button><button data-by="1"></button><div class="chapters" role="group"></div></div>`
  const q=s=>el.querySelector(s),host=q('.easel'),tries=q('.tries'),bar=q('.chapters')
  const ends=[languageButton(q('header'))]
  q('header').append(q('[data-close]'))
  q('[data-close]').onclick=()=>close()
  const at={x:.06,y:-.31}
  let stage,k=0,found=false,refresh=[],word=''

  const start=()=>({...plain,...scene.light?.sun&&{sun:scene.light.sun},...scene.light?.candle&&{candle:scene.light.candle},...steps[k].set})
  const only=(...parts)=>parts.flat().filter(Boolean),label=(b,sign,text,shown)=>{b.replaceChildren(icon(sign),...shown?[make('span','',text)]:[]);b.setAttribute('aria-label',text)}
  function slider(id){
    const [name,low,high,least,most,key,at]=sliders[id],input=Object.assign(document.createElement('input'),{type:'range',min:least,max:most,step:(most-least)/200})
    const value=()=>key?at===undefined?stage.now[key]:stage.now[key][at]:stage.view.yaw/scene.aside.yaw
    const show=()=>{if(document.activeElement!==input||!input.matches(':active'))input.value=value();input.style.setProperty('--pct',(input.value-least)/(most-least)*100+'%')}
    input.setAttribute('aria-label',t(...name))
    input.oninput=()=>{
      const v=+input.value
      if(!key)stage.aside(v)
      else stage.set({[key]:at===undefined?v:stage.now[key].map((old,i)=>i===at?v:old)})
      input.style.setProperty('--pct',(v-least)/(most-least)*100+'%')
    }
    refresh.push(show);show()
    return make('label','try',make('b','',t(...name)),make('span','ends',make('small','',t(...low)),input,make('small','',t(...high))))
  }
  function toggle(id){
    const b=make('button','',t(...switches[id])),show=()=>b.setAttribute('aria-pressed',stage.now[id]>.5)
    b.onclick=()=>stage.set({[id]:stage.now[id]>.5?0:1},450)
    refresh.push(show);show()
    return b
  }
  function writer(){
    const input=Object.assign(document.createElement('input'),{type:'text',maxLength:14,value:word,autocomplete:'off',spellcheck:false})
    input.oninput=()=>{word=input.value.trim();stage.write(word,at)}
    return make('label','try',make('b','',t('Your word','Ihr Wort')),input)
  }
  function write(){
    const s=steps[k]
    q('header strong').textContent=t(...data.title)
    q('header span').textContent=t(...data.artist)
    q('.taleText').replaceChildren(...only(make('p','kicker',t(...data.theme)+' · '+(k+1)+'/'+steps.length),make('h2','',t(...s.title)),make('p','',t(...s.text)),
      s.goal&&make('p','found',found?t(...s.done):''),...s.detail?[make('p','detail',make('b','',t('Good to know','Gut zu wissen')),t(...s.detail))]:[]))
    q('.easel p').textContent=scene.flat?t('Drag to walk past the picture','Ziehen Sie, um am Bild vorbeizugehen'):s.hold?t('Drag the flame, or the picture to look round','Ziehen Sie die Flamme, oder das Bild, um sich umzusehen'):t('Drag to look round. The depth is our reconstruction.','Ziehen Sie, um sich umzusehen. Die Tiefe ist unsere Rekonstruktion.')
    label(q('[data-eye]'),Eye,scene.flat?t('Back to the front','Wieder nach vorn'):t('Back to the painter’s eye','Zurück zum Auge des Malers'),true)
    label(q('[data-by="-1"]'),ChevronLeft,t('Previous','Zurück'));label(q('[data-by="1"]'),ChevronRight,t('Next','Weiter'));label(q('[data-close]'),X,t('Close','Schließen'))
    q('[data-by="-1"]').disabled=!k;q('[data-by="1"]').disabled=k===steps.length-1
    bar.setAttribute('aria-label',t('Steps','Schritte'))
    bar.replaceChildren(...steps.map((step,i)=>{
      const b=make('button','',make('i')),text=i+1+'. '+t(...step.title)
      b.firstChild.style.setProperty('--part',i<=k?1:0)
      b.setAttribute('aria-label',text);b.title=text
      if(i===k)b.setAttribute('aria-current','step')
      b.onclick=()=>go(i)
      return b
    }))
    if(!stage)return
    stage.canvas.setAttribute('aria-label',t(...data.title)+', '+t(...s.title)+'. '+t('Arrow keys look round.','Mit den Pfeiltasten sehen Sie sich um.'))
    refresh=[]
    const again=make('button');label(again,RotateCcw,t('Start again','Von vorn'),true);again.onclick=()=>go(k)
    const keep=s.save&&make('button','keep');if(keep){label(keep,Download,t('Save picture','Bild speichern'),true);keep.onclick=savePicture}
    tries.replaceChildren(...s.tools.filter(id=>sliders[id]).map(slider),...s.tools.includes('word')?[writer()]:[],make('div','switches',...s.tools.filter(id=>switches[id]).map(toggle),again,keep))
  }
  // The stage is clear around the scene, the picture gets the dark ground of the page.
  function savePicture(){
    const {canvas}=stage,sheet=Object.assign(document.createElement('canvas'),{width:canvas.width,height:canvas.height}),c=sheet.getContext('2d')
    c.fillStyle='#1d1814';c.fillRect(0,0,sheet.width,sheet.height);c.drawImage(canvas,0,0)
    sheet.toBlob(async blob=>blob&&download(await blob.arrayBuffer(),data.work+'.png','image/png'))
  }
  // After each frame: sliders follow, the way back shows, and the spot may be found.
  function turned(view){
    if(!stage)return
    for(const show of refresh)show()
    const {goal}=steps[k]
    q('[data-eye]').classList.toggle('away',Math.hypot(view.yaw,view.pitch)>1)
    if(!goal||found)return
    if(Math.hypot(view.yaw-goal.yaw,view.pitch-goal.pitch)<(goal.near||1.6)){
      found=true
      const p=q('.found');p.textContent=t(...steps[k].done);p.classList.add('now')
      if(scene.flat)stage.aside(1,500);else stage.look(front,400)
    }
  }
  function go(i){
    k=Math.max(0,Math.min(steps.length-1,i));found=false
    const s=steps[k]
    q('.taleText').scrollTop=0
    stage.set(start(),1500)
    if(scene.flat){word=s.word?t(...s.word):'';stage.write(word,at);stage.aside(s.aside||0,1800)}
    else stage.look({...front,...s.view},1800)
    write()
  }
  // The flame can be taken by hand. It moves in the plane where it stands.
  let hold
  const flame={
    start(at){
      if(!steps[k].hold)return false
      const [x,y]=stage.onScreen(stage.now.candle),{width,height}=stage.canvas.getBoundingClientRect()
      if(Math.hypot((x-at[0])*width,(y-at[1])*height)/2>44)return false
      hold=true;return true
    },
    move(at){
      const [x,y,z]=stage.meet(at,stage.now.candle[2]),within=(v,[,,,least,most])=>Math.max(least,Math.min(most,v))
      if(hold)stage.set({candle:[within(x,sliders.aside),within(y,sliders.rise),z]})
    },
    end(){hold=false}
  }
  q('[data-eye]').onclick=()=>scene.flat?stage?.aside(0,1200):stage?.look(front,1200)
  for(const b of el.querySelectorAll('[data-by]'))b.onclick=()=>stage&&go(k+Number(b.dataset.by))
  ends.push(onLanguage(write))
  el.start=async()=>{
    write()
    el.classList.add('loading')
    const made=await depthStage(host,data,{label:t(...data.title),turned}).catch(e=>{
      console.error(e)
      q('.easel p').textContent=/WebGL/.test(e?.message)?t('The picture could not be opened in 3D. It needs WebGL 2.','Das Bild ließ sich nicht in 3D öffnen. Es braucht WebGL 2.'):
        t('The picture could not be loaded in 3D. Check the connection and try again.','Das Bild konnte nicht in 3D geladen werden. Bitte die Verbindung prüfen und erneut versuchen.')
    })
    el.classList.remove('loading')
    if(!made)return
    // It may be closed again before all is there.
    if(!el.isConnected)return made.dispose()
    stage=made;stage.handle(scene.light?.candle&&flame);stage.set(start())
    el.stage=stage
    stage.canvas.focus({preventScroll:true})
    go(0)
  }
  el.stop=()=>{stage?.dispose();stage=null;for(const end of ends)end()}
  el.go=go
  return el
}
