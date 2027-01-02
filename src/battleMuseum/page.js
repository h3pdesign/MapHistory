import {modelSound} from '../modelSound.js'
import {createElement,ArrowLeft,ArrowRight,ExternalLink,Globe,Landmark,Map as MapIcon,Rotate3d,Ship,Swords} from 'lucide'
import {battles,battleOf,loadBattle} from '../battles/index.js'
import {openLink} from '../links.js'
import {growInto} from '../grow.js'
import {language,t as shared} from '../i18n.js'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts,unfold} from '../museum.js'
import {hallOf,memorials,moments,voyages} from './halls.js'
import stills from './stills.json'

export const still=({id},loading='lazy')=>Object.assign(new Image(...stills[id]),{src:`./battles/tables/${id}.webp`,alt:'',loading,decoding:'async'})

/** The page of a battle with its table to turn. visit(id) goes to another, home() back to its hall. */
export function battlePage(id,{visit,home}){
  const own=battles.find(b=>b.id===id),room=hallOf(id),at=room.battles.indexOf(own),title=of(own.name)
  const host=make('div','bfStage'),wait=make('p','bfWait',still(own,'eager')),keys=make('div','bfKeys'),story=make('div','bfStory')
  host.append(wait)
  const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
  const link=(href,icon,...words)=>Object.assign(make('a','bfLink',createElement(icon),...words),{href})
  const told=make('div','bfTold',make('div','bfWays',button('bfHome',home,make('i','',String(room.number)),of(room.title)),make('span','spacer'),modelSound(own.sea?'naval':'battle',()=>pick&&pick.value!=='-1'?id+'-'+pick.value:id),step(room.battles[at-1],ArrowLeft),step(room.battles[at+1],ArrowRight)),
    make('h2','',title),keyFacts([t('When','Wann'),of(own.date)],[t('Where','Wo'),of(own.place)],[t('Who','Wer'),of(own.sides)]),make('p','bfOutcome',of(own.outcome)),
    make('div','bfLinks',link(`#${id}-3d`,Rotate3d,own.sea?t('The battle in 3D','Die Schlacht in 3D'):t('The battlefield in 3D','Das Schlachtfeld in 3D')),link('#'+id,MapIcon,t('Plan, phase by phase','Plan, Phase für Phase')),button('bfLink',onMap,createElement(Globe),t('On the world map','Auf der Weltkarte')),voyages[id]?link(voyages[id],Ship,t('The fleets on the map, day by day','Die Flotten auf der Karte, Tag für Tag')):'',memorials[id]?link('#castles?castle='+memorials[id][0],Landmark,of(memorials[id][1])):''),
    story)
  const el=make('article','bfBattle',make('div','bfShow',host,keys),told)
  el.style.setProperty('--wall',room.wall)
  // Of several events at the place of the battle the weightiest one is that of the battle.
  async function onMap(){
    const {records}=await import('../records.js'),rows=await records().catch(()=>[]),[row]=rows.filter(row=>battleOf(row)?.id===id).sort((a,b)=>b[4]-a[4])
    if(row)openLink('#history?event='+encodeURIComponent(row[0]+' '+row[9]))
  }
  let stage,model,redraw=()=>{},ended=false,chosen
  const data=loadBattle(id).then(d=>{if(!ended)tell(d);return d})
  function tell(d){
    const say=text=>typeof text!=='string'?text:language==='de'?d.de?.[text]??shared(text):text
    const row=(name,strength,losses,i)=>make('div','bfSide',colour(d.colours[i]),make('strong','',say(name)),make('span','',make('small','',t('Strength','Stärke')),say(strength)),make('span','',make('small','',t('Losses','Verluste')),say(losses)))
    const colour=c=>{const i=make('i');i.style.background=c;return i}
    const course=make('ol','bfCourse',...d.phases.map(([time,name,note],i)=>{
      const head=button('',()=>show(i),make('time','',say(time)),make('b','',say(name)),i===moments[id]&&make('em','',t('The turning point','Die Entscheidung')))
      return make('li','',head,make('p','',say(note)))
    }))
    const section=(name,...parts)=>make('section','',make('h3','',name),...parts)
    const plan=Object.assign(make('a','bfPlan',Object.assign(new Image(),{src:`./battles/${id}-thumb.webp`,alt:say(d.plan.alt),loading:'lazy',decoding:'async'}),make('small','',say(d.plan.alt))),{href:'#'+id})
    story.replaceChildren(section(t('Course of the battle','Verlauf der Schlacht'),make('p','bfHint',t('Choose a moment, and the table shows it.','Wählen Sie einen Moment, und der Tisch zeigt ihn.')),course),
      unfold(t('Both sides','Beide Seiten'),make('div','bfSides',...(d.totals||[]).map(([name,strength,losses],i)=>row(name,strength,losses,i))),make('p','bfHint',t('Commanders: ','Befehlshaber: ')+d.commands.map(say).join(', '))),
      make('section','bfArms'),unfold(t('Plan','Plan'),plan),
      unfold(t('Sources and method','Quellen und Methode'),make('p','bfSource',own.sea?t('The ships stand closer together than they did, or they would be too small to see.','Die Schiffe stehen enger beieinander als damals, sonst wären sie zu klein.'):t('Heights are measured and raised to be seen on a table. A few tin figures stand for each formation.','Die Höhen sind gemessen und für den Tisch überhöht. Für jeden Verband stehen einige Zinnfiguren.'),' ',
        t('Positions follow the accounts below and are partly reconstructed.','Die Aufstellung folgt den Berichten unten und ist teilweise rekonstruiert.'),make('br'),...(d.links||[]).flatMap(([name,href],i)=>[i?' · ':'',Object.assign(make('a','',say(name),createElement(ExternalLink)),{href,target:'_blank',rel:'noopener'})]))))
    mark();arms(d,say).catch(console.error)
  }
  /** Ships by name, guns, tanks and soldiers with their own pages */
  async function arms(d,say){
    const box=story.querySelector('.bfArms'),all=link('#ships?battle='+id,d.sea?Ship:Swords,d.sea?t('All ships of this battle','Alle Schiffe dieser Schlacht'):t('All weapons and soldiers','Alle Waffen und Soldaten'))
    let rows=[]
    if(d.sea){
      // Flagships first, then the ships whose captains are known
      const rank=s=>(s.flag?2:0)+(d.records[s.name]?.[1]?1:0),named=d.sea.ships.filter(s=>s.kind!=='fort'&&!/\d$/.test(s.name)&&rank(s)).sort((a,b)=>rank(b)-rank(a))
      const pick=[0,1,2,3].flatMap(army=>named.filter(s=>s.army===army).slice(0,4)).slice(0,8)
      rows=pick.map(s=>Object.assign(make('a','bfShip',make('b','',say(s.name)),make('small','',say(d.records[s.name]?.[1]||''))),{href:`#ships?battle=${id}&name=${encodeURIComponent(s.name)}`}))
    }else{
      const {landModels,landPicture}=await import('../land/register.js')
      rows=landModels.filter(s=>s.land.battles?.includes(id)).map(s=>Object.assign(make('a','bfArm',Object.assign(new Image(432,288),{src:landPicture(s.id),alt:'',loading:'lazy',decoding:'async'}),make('b','',of(s.n))),{href:'#ships?ship='+s.id}))
    }
    if(ended)return box.remove()
    box.append(make('h3','',d.sea?t('Ships that fought here','Schiffe, die hier kämpften'):t('Weapons and soldiers','Waffen und Soldaten')),make('div',d.sea?'bfShips':'bfArmed',...rows),all)
  }
  function mark(){
    story.querySelectorAll('.bfCourse button').forEach((b,i)=>{if(i===chosen)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
    story.querySelectorAll('.bfCourse li').forEach((li,i)=>li.classList.toggle('on',i===chosen))
  }
  let label,hidden,pick
  function unitPicker(d){
    const say=text=>language==='de'?d.de?.[text]??shared(text):text
    const name=t('Unit miniatures','Zinnfiguren der Einheiten')
    pick=make('select','bfUnits',new Option(t(`Battle table · ${d.units.length} units`,`Schlachttisch · ${d.units.length} Einheiten`),'-1'))
    pick.setAttribute('aria-label',name)
    d.commands.forEach((army,a)=>{
      const group=Object.assign(make('optgroup'),{label:say(army)})
      d.units.forEach(([side,type,title],i)=>{
        if(side===a)group.append(new Option(`${say(title)} · ${say(type)}`,String(i)))
      })
      if(group.children.length)pick.append(group)
    })
    const back=button('bfSheet',()=>{pick.value='-1';pick.onchange();pick.focus()},createElement(ArrowLeft),t('Battle table','Schlachttisch'))
    const info=make('p'),unitKeys=make('div','bfKeys',back,info)
    info.setAttribute('role','status')
    unitKeys.hidden=true
    host.after(pick,unitKeys)
    pick.onchange=()=>{
      const i=Number(pick.value)
      model.unit(i)
      keys.hidden=i>=0;unitKeys.hidden=i<0
      if(i>=0){
        const [army,type,title]=d.units[i]
        info.replaceChildren(make('small','',`${say(d.commands[army])} · ${say(type)}`),make('b','',say(title)))
      }
      stage.canvas.setAttribute('aria-label',i<0?title:`${name} · ${info.textContent}`)
      redraw()
    }
  }
  async function show(i){
    const d=await data
    if(!model||ended||i<0||i>=d.phases.length)return
    if(pick&&pick.value!=='-1'){pick.value='-1';pick.onchange()}
    chosen=i;model.phase(i);redraw();mark();caption(d)
  }
  function caption(d){
    const say=text=>language==='de'?d.de?.[text]??shared(text):text
    label.replaceChildren(make('small','',`${chosen+1} / ${d.phases.length} · ${say(d.phases[chosen][0])}`),make('b','',say(d.phases[chosen][1])))
    keys.firstChild.disabled=!chosen;keys.children[2].disabled=chosen===d.phases.length-1
    hidden.textContent=model.hidden>0?t(`${model.hidden} more ships fought outside this table.`,`${model.hidden} weitere Schiffe kämpften außerhalb dieses Tisches.`):''
  }
  // A frame first, so that the page is there before the table is built.
  const grown=growInto(host,'contain')
  setTimeout(async()=>{
    try{
      const [{diorama},{artStage}]=await Promise.all([import('./diorama.js'),import('../artStage.js'),grown])
      const made=await diorama(id,{text:()=>[title,of(own.date)]})
      if(ended)return made.dispose()
      model=made;model.ready=draw=>{redraw=draw};stage=artStage(host,model,{label:title+'. '+t('Table model to turn','Tischmodell zum Drehen')})
      wait.remove();stage.canvas.addEventListener('pointerdown',()=>stage.free(true),{once:true})
      const arrow=(icon,by,words)=>Object.assign(button('icon',()=>show(chosen+by),createElement(icon)),{ariaLabel:words,title:words})
      label=make('p');label.setAttribute('role','status');hidden=make('span','bfHidden');chosen=model.first
      keys.append(arrow(ArrowLeft,-1,t('Earlier','Früher')),label,arrow(ArrowRight,1,t('Later','Später')))
      if(model.sheet){
        const map=button('bfSheet',async()=>{const on=map.getAttribute('aria-pressed')!=='true';map.setAttribute('aria-pressed',String(on));await model.sheet(on);if(!ended)redraw()},createElement(MapIcon),t('Old map','Alte Karte'));map.setAttribute('aria-pressed','false');keys.append(map)
      }
      keys.append(hidden)
      const d=await data;if(!ended){caption(d);mark();if(model.unit)unitPicker(d)}
    }catch(error){
      console.error(error)
      if(!ended)keys.replaceChildren(make('p','',t('The table model could not be opened.','Das Tischmodell ließ sich nicht öffnen.')))
    }
  },30)
  return {el,dispose(){ended=true;stage?.dispose()}}
}
