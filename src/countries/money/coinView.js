import {createElement,RotateCw,ZoomIn,ZoomOut} from 'lucide'
import {button,make,of,t} from '../../biology/parts.js'
import {coins} from './coins.js'
import {halls} from './halls.js'
import {works} from './works.js'
import outlines from './outlines.json' with {type:'json'}

// The coins of the museum: in a box on the wall, on the tray of the entrance, where a tap turns them over, and large in 3D on their page.
const urls=id=>[`./countries/money/large/${id}.avif`,`./countries/money/back/${id}.avif`]
const names=new Map(works.map(w=>[w.id,w])),order=halls.flatMap(h=>[...h.hang,...h.stand])
export const isCoin=id=>!!coins[id]
/** A coin in a hall, in a shallow box lined with cloth. */
export function boxed(id){
  return make('span','mnBox',Object.assign(new Image(400,400),{src:`./countries/money/${id}.webp`,alt:'',loading:'lazy',decoding:'async'}))
}
/** All coins in the order of the halls, at one scale. Beside them lies a blank disc as large as a coin of one euro. */
export function tray(visit){
  const say=make('p','mnSaid');say.setAttribute('aria-live','polite')
  const scale=make('li','mnScale',make('span','mnDisc'),make('span','',t('1 euro','1 Euro')))
  const list=order.filter(isCoin).map(id=>{
    const own=names.get(id),coin=coins[id],[front,back]=urls(id)
    let over=false
    const faces=[`./countries/money/${id}.webp`,back].map((src,i)=>Object.assign(new Image(400,400),{src,alt:'',className:i?'mnBack':'',loading:'lazy',decoding:'async'}))
    const flip=button('mnFlip',()=>{
      over=!over;flip.classList.toggle('over',over);flip.setAttribute('aria-pressed',over)
      say.textContent=(over?t('Back: ','Rückseite: '):t('Front: ','Vorderseite: '))+of(coin.sides[+over])
    },make('span','mnFaces',...faces))
    flip.setAttribute('aria-pressed',false);flip.setAttribute('aria-label',t('Turn over: ','Umdrehen: ')+of(own.name));flip.title=t('Turn over','Umdrehen')
    const el=make('li','',flip,button('mnName',()=>visit(id),of(own.name)))
    el.style.setProperty('--mm',coin.mm)
    return el
  })
  scale.style.setProperty('--mm',23.25)
  return make('div','mnTray',make('h3','',t('Turn them over','Drehen Sie sie um')),make('p','',t(`${list.length} coins in the order of their age, all at the same scale. Tap a coin to see its back, or its name to take it in your hand.`,`${list.length} Münzen nach ihrem Alter, alle im selben Maßstab. Tippen Sie auf eine Münze, um ihre Rückseite zu sehen, oder auf ihren Namen, um sie in die Hand zu nehmen.`)),make('ul','mnCoins',...list,scale),say)
}
/** The coin on its own page. Until the 3D view stands, and where there is none, the two photographs lie side by side. */
export function show(own){
  if(!isCoin(own.id))return
  const coin=coins[own.id],host=make('div','mnHost'),pair=make('div','mnPair',...urls(own.id).map((src,i)=>Object.assign(new Image(640,640),{src,alt:of(coin.sides[i])})))
  const said=make('p','mnSaid'),keys=make('div','mnKeys'),el=make('div','mnStage',host,said,keys)
  said.setAttribute('aria-live','polite')
  host.append(pair)
  const caption=i=>said.replaceChildren(make('strong','',i?t('Back','Rückseite'):t('Front','Vorderseite')),' ',of(coin.sides[i]))
  said.textContent=t('Front on the left, back on the right','Links die Vorderseite, rechts die Rückseite')
  setTimeout(async()=>{
    try{
      const {coinStage}=await import('./coinStage.js')
      if(!el.isConnected)return
      const label=of(own.name)+'. '+t('Coin to turn: drag it, or use the arrow keys.','Münze zum Drehen: ziehen Sie daran oder nehmen Sie die Pfeiltasten.')
      const stage=await coinStage(host,{urls:urls(own.id),outline:outlines[own.id],coin,label,onSide:caption})
      pair.remove()
      if(!el.isConnected)return stage.dispose()
      const key=(name,icon,action)=>Object.assign(button('icon',action,createElement(icon)),{title:name,ariaLabel:name})
      keys.append(button('cmLink mnTurn',stage.turn,createElement(RotateCw),t('Turn over','Umdrehen')),key(t('Closer','Näher'),ZoomIn,()=>stage.zoom(1.25)),key(t('Further away','Weiter weg'),ZoomOut,()=>stage.zoom(.8)))
      el.stage=stage
    }catch(error){console.error(error)}
  },20)
  return el
}
