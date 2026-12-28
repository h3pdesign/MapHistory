import {createElement,ArrowRight,ChevronDown} from 'lucide'
import {byPeriod,dates} from '../catalogue.js'
import {button,make,of,t} from '../biology/parts.js'
import {amount,bars,choices,crowded,kinds,returned,tiles} from './charts.js'
import {timeline} from './timeline.js'
import {records} from './records.js'

// The statistics on the first page of the overview. Whatever a person chose in them stands in state, so that the way back leads to the same picture.
export const short=()=>[t('to 499','bis 499'),'500','1492','1600','1700','1800','1900']
// Records of which a portrait and a checked figure are at hand: [journey, big figure, words].
export const best=km=>[
  ['manjiro',km('manjiro')+' km',t('the longest route on the globe, on whalers and home again','der weiteste Weg auf dem Globus, auf Walfängern und wieder heim')],
  ['zheng',t('over 27,000','über 27.000'),t('people on 317 ships of the Ming fleet','Menschen auf 317 Schiffen der Ming-Flotte')],
  ['slocum',t('3 years 2 months','3 Jahre 2 Monate'),t('alone round the world under sail','allein unter Segeln um die Welt')],
  ['wallace',amount(125660),t('specimens of natural history, collected in eight years','Naturalien, in acht Jahren gesammelt')],
  ['amundsen',t('99 days','99 Tage'),t('to the South Pole and back','zum Südpol und zurück')],
  ['shackleton',t('28 of 28','28 von 28'),t('came home after the ice had crushed the ship','kamen heim, nachdem das Eis das Schiff zerdrückt hatte')],
  ['everest',t('8,849 m','8.849 m'),t('the highest point on Earth','der höchste Punkt der Erde')],
  ['trieste',t('10,916 m','10.916 m'),t('deep in the Mariana Trench, by the first count','tief im Marianengraben, nach der ersten Rechnung')]
]
// What is known of the stores below. One of them is counted in money.
export const stores={
  franklin:['Food for three years on Erebus and Terror.','Nahrung für drei Jahre auf Erebus und Terror.'],
  magellan:['The largest costs of the fleet of five ships, which came to 8,751,125 in all.','Die größten Kosten der Flotte von fünf Schiffen, die insgesamt 8.751.125 kostete.'],
  mawson:['One party of three men with dog sledges.','Eine Gruppe von drei Männern mit Hundeschlitten.'],
  leichhardt:['Supplies of ten people for the march through Australia.','Vorräte von zehn Menschen für den Marsch durch Australien.'],
  sacagawea:['Some of the stores of Lewis and Clark.','Ein Teil der Vorräte von Lewis und Clark.'],
  nansen:['Some of the load of two men on the way to the pole.','Ein Teil der Last von zwei Männern auf dem Weg zum Pol.']
}
export const finds=[['humboldt',0],['challenger',0],['darwin',1],['magellan',0],['anson',0],['bounty',0]]

export function statistics({data,state,open,leaderOf,titleOf,portrait,wall,km,watch,list}){
  const {rows,byId}=data,icon=(i,size=15)=>createElement(i,{width:size,height:size})
  const panel=(name,title,text,...parts)=>make('section','elPanel '+name,make('h3','',title),text&&make('p','elAside',text),...parts)
  const counted=Object.entries(records).filter(([id])=>byId.has(id)).map(([id,r])=>({id,row:byId.get(id),...r}))
  const when=row=>dates(row.years)
  // A chart below its choices, drawn again for each of them.
  const chosen=(name,options,label,draw)=>{
    const box=make('div','elChosen'),show=()=>box.replaceChildren(...[draw(state[name])].flat().filter(Boolean))
    show()
    return [choices(options,state[name],label,value=>{state[name]=value;show()}),box]
  }

  const all=timeline({rows:rows.filter(km),periods:byPeriod(rows).map((p,i)=>({...p,short:short()[i]})),km,state,watch,open,
    words:row=>({name:leaderOf(row),title:titleOf(row),note:when(row)+' · '+amount(km(row))+' km'}),portrait,wall})

  const records8=best(id=>amount(km(byId.get(id)))).filter(([id])=>byId.has(id)).map(([id,big,words])=>{
    const row=byId.get(id),el=button('elRecord',open(id),make('span','elStage',portrait(row)),make('span','elRecordText',make('b','',big),make('span','',words),make('small','',leaderOf(row)+', '+when(row))))
    el.style.setProperty('--wall',wall(row))
    return el
  })

  const longest=panel('',t('The longest routes','Die weitesten Wege'),t('Kilometres of the line drawn on the globe.','Kilometer der Linie auf dem Globus.'),
    ...chosen('far',Object.entries(kinds).map(([id,name])=>[id,of(name)]),t('Way of travel','Art der Reise'),kind=>
      bars(rows.filter(r=>km(r)&&r.kind===kind).sort((a,b)=>km(b)-km(a)).slice(0,9).map(r=>({name:leaderOf(r),note:when(r),value:km(r),kind,open:open(r.id)})))))

  const store=panel('elStore',t('What they loaded','Was sie luden'),'',
    ...chosen('store',Object.keys(stores).filter(id=>byId.has(id)).map(id=>[id,id==='sacagawea'?'Lewis & Clark':leaderOf(byId.get(id)).split(' ').at(-1)]),t('Expedition','Expedition'),id=>{
      const r=records[id],own=r.load||r.costs,sum=own.reduce((s,[n])=>s+n,0),unit=r.load?'kg':of(r.costUnit)
      return [make('p','elSum',make('b','',amount(sum)+' '+unit),make('span','',when(byId.get(id))+'. '+of(stores[id]))),
        tiles(own.map(([value,en,de])=>({name:t(en,de),value})),unit),
        button('elMore',open(id),t('To the expedition','Zur Expedition'),icon(ArrowRight))]
    }))

  const home=counted.filter(r=>typeof r.out==='number'&&r.out>1&&(r.back!==undefined||r.lost!==undefined)).map(r=>({id:r.id,name:leaderOf(r.row),year:when(r.row),at:r.row.year,out:r.out,back:r.back??r.out-r.lost,open:open(r.id)}))
  // Nansen and Johansen are among the 13 of the Fram already.
  const once=home.filter(r=>r.id!=='nansen'),out=once.reduce((s,r)=>s+r.out,0),back=once.reduce((s,r)=>s+r.back,0)
  const orders={worst:(a,b)=>a.back/a.out-b.back/b.out||b.out-a.out,time:(a,b)=>a.at-b.at,large:(a,b)=>b.out-a.out}
  const whole=make('span','elWhole',make('i','elBack'),make('i','elLost'));whole.firstChild.style.flexGrow=back;whole.lastChild.style.flexGrow=out-back
  const returnedPanel=panel('elWide elHome',t('Who came back','Wer zurückkam'),'',
    make('div','elBalance',
      make('p','',make('b','',amount(back)),t('came back','kamen zurück')),make('p','',make('b','',amount(out-back)),t('died or did not return','starben oder kehrten nicht zurück')),whole),
    make('p','elAside',t(`${amount(out)} people set out on these ${once.length} journeys. Only journeys for which a source gives both numbers are counted, so this is no average of all. The page of each tells who is counted.`,`${amount(out)} Menschen brachen zu diesen ${once.length} Reisen auf. Gezählt sind nur Reisen, für die eine Quelle beide Zahlen nennt, es ist also kein Durchschnitt aller. Auf der Seite jeder Reise steht, wer gezählt ist.`)),
    ...chosen('order',[['worst',t('Hardest first','Schwerste zuerst')],['large',t('Largest first','Größte zuerst')],['time',t('By time','Nach Zeit')]],t('Order','Reihenfolge'),order=>{
      const sorted=home.toSorted(orders[order]),rest=sorted.length-12
      const bar=n=>returned(sorted.slice(0,n))
      if(state.every||rest<=0)return bar()
      const first=bar(12),more=button('elMore',()=>{state.every=true;first.replaceWith(bar());more.remove()},t(`Show all ${sorted.length}`,`Alle ${sorted.length} zeigen`),icon(ChevronDown))
      return [first,more]
    }))

  const beasts=counted.filter(r=>r.animals).sort((a,b)=>b.animals[0]-a.animals[0])
  const animals=panel('',t('Animals that came along','Tiere, die mitzogen'),t('One dot for each animal.','Ein Punkt für jedes Tier.'),crowded(beasts.map(r=>({name:leaderOf(r.row),note:when(r.row),value:r.animals[0],what:t(r.animals[1],r.animals[2]),open:open(r.id)}))))
  const brought=panel('',t('What they brought home','Was sie heimbrachten'),'',make('div','elFinds',finds.filter(([id])=>byId.has(id)).map(([id,i])=>{
    const [n,en,de]=records[id].brought[i],row=byId.get(id),el=button('',open(id),make('span','elThumb',portrait(row)),make('span','',make('b','',amount(n)),make('span','',t(en,de)),make('small','',leaderOf(row)+', '+when(row))))
    el.style.setProperty('--wall',wall(row))
    return el
  })))

  return make('section','elStats',make('h2','',t('In numbers','In Zahlen')),
    make('div','elPanels',
      panel('elWide elTimeline',t('All journeys on one line of time','Alle Reisen auf einer Zeitachse'),t('Each circle is a journey. The larger it is, the longer the route. Point at one or tap it to see who it was.','Jeder Kreis ist eine Reise. Je größer er ist, desto weiter der Weg. Zeigen oder tippen Sie auf einen, um zu sehen, wer es war.'),
        ...all,button('elMore',list,t('To the list of all leaders','Zur Liste aller Leiter'),icon(ArrowRight))),
      make('section','elWide elRecords',make('h3','',t('Farthest, highest, deepest','Am weitesten, höchsten, tiefsten')),make('div','',records8)),
      longest,store,returnedPanel,animals,brought))
}
