import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {names,sources,tones,wars} from './armiesData.js'
import {generals} from './armiesGenerals.js'
import {portraits} from './armiesPortraits.js'
import {landModels,landPicture} from './land/register.js'
import {battles as places} from './battles/index.js'
import './navies.css'
import './armies.css'

// The armies of four wars side by side, from the Seven Years' War to the Second World War: strength, soldiers and weapons as models, battles, generals and the dead. The look is that of navies.js.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const outward=(text,href)=>Object.assign(link('',href,text),{target:'_blank',rel:'noopener'})
const number=(n,digits=0)=>n.toLocaleString(language==='de'?'de':'en',{maximumFractionDigits:digits})
// A standing soldier with a shouldered musket or rifle. Only the hat changes with the war.
const hats={seven:'M2.6 4.3L5.5 1.4L8.4 4.3Z',napoleon:'M3.6 4V.2H7.4V4Z',1:'M3 4.2Q3 1.6 5.5 1.6T8 4.2Z',2:'M3 4.2Q3 1.6 5.5 1.6T8 4.2Z'}
const soldier=(war,hollow)=>`<svg viewBox="-.5 -.5 12 23" class="${hollow?'fallen':''}" aria-hidden="true"><path d="${hats[war]}M4 4.8H7V6.8H4ZM2.6 7.6H8.4L8 14.2H7.6L7.4 21.6H5.9L5.5 15L5.1 21.6H3.6L3.4 14.2H3ZM9.3 1.4H10V15H9.3Z"/></svg>`
const day=date=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'))
const middle=v=>Array.isArray(v)?(v[0]+v[1])/2:v
// Which army a model of the register belongs to, by its country. Saxons and Poles have no army of their own on this page.
const lands={germany:id=>id==='1'||id==='2'?'de':'pr',austria:id=>id==='1'?'at':'oe',britain:'uk',france:'fr',russia:id=>id==='2'?'su':'ru',usa:'us',japan:'jp',italy:'it',ottoman:'tr',china:'cn'}
const armyOf=(war,s)=>s.id==='sx-6'?undefined:typeof lands[s.c]==='function'?lands[s.c](war):lands[s.c]
/** The tanks, guns and soldiers of the register that belong to a war. */
export const modelsOf=war=>landModels.filter(s=>!/torpedo|mine|bomb|rocket|shell/.test(s.k)&&(s.k==='cannon'?s.a.includes(war.map):s.y>=war.models[0]&&s.y<=war.models[1]))

export function createArmies(leave){
  const el=make('dialog')
  el.id='armies'
  const back=button('icon',()=>leave(war<2),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','navyPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  let war=3
  const colour=id=>`var(--${tones[id]||id})`
  const paint=(node,id)=>{node.style.setProperty('--navy',colour(id));return node}
  const flag=id=>paint(make('i','navyMark'),id)
  const cite=ids=>make('small','navySource',t('Source: ','Quelle: '),...ids.flatMap((id,i)=>[i?' · ':'',outward(...sources[id])]))
  const section=(id,heading,text,...parts)=>{const box=make('section','',make('h2','',heading),make('p','navyLead',text),...parts);box.id=id;return box}
  const million=n=>n>=1e6?t(`${number(n/1e6,2)} million`,`${number(n/1e6,2)} Millionen`):number(n)

  function strength(){
    const w=wars[war]
    if(w.years7)return years()
    return section('armyStrength',t('The armies','Die Heere'),of(w.strengthText),make('div','armyRanks',[...w.strength].sort((a,b)=>b[1]-a[1]).map(([id,men,note,from,dead=0])=>{
      const all=Math.round(men/w.each),fallen=Math.round(dead/w.each),ranks=make('div','armyRank')
      ranks.innerHTML=Array.from({length:all},(_,i)=>soldier(w.id,i>=all-fallen)).join('')
      ranks.setAttribute('aria-hidden','true')
      return paint(make('div','',make('div','',make('h3','',flag(id),of(names[id])),make('strong','',million(men)),make('span','',of(note)),dead?make('span','',t(`${number(dead/men*100)} in 100 died`,`${number(dead/men*100)} von 100 starben`)):null,cite(from)),ranks),id)
    })))
  }
  // One small chart for each country, all with the same scale.
  function years(){
    const w=wars[war],most=Math.max(...w.years7.flatMap(([,list])=>list)),unit=n=>number(n/1000,1)
    const charts=make('div','armyYears',w.years7.map(([id,list])=>{
      const top=Math.max(...list),plot=make('div','armyPlot',list.map((n,i)=>{
        const bar=make('div',n===top?'top':'',n?make('b','',unit(n)):null,make('i'),make('small','','’'+(w.from+i)%100))
        bar.style.setProperty('--share',(n||0)/most*100+'%')
        return bar
      }))
      plot.setAttribute('role','img')
      plot.setAttribute('aria-label',list.map((n,i)=>n&&`${w.from+i}: ${unit(n)}`).filter(Boolean).join(', '))
      return paint(make('div','',make('h3','',flag(id),of(names[id])),plot),id)
    }))
    const made=make('div','armyMade',w.made.map(([,name,list])=>{
      const top=Math.max(...Object.values(list))
      return make('div','',make('h3','',of(name)),Object.entries(list).map(([id,n])=>{const row=paint(make('div','',make('span','',of(names[id])),make('i'),make('b','',number(n))),id);row.style.setProperty('--share',n/top*100+'%');return row}))
    }))
    return section('armyStrength',t('The forces, year by year','Die Streitkräfte, Jahr für Jahr'),of(w.yearsNote),charts,make('h3','armyMadeTitle',t('Weapons made','Gebaute Waffen')),make('p','navyNote',of(w.madeNote)),made,cite(['harrison']))
  }
  function models(){
    const w=wars[war],mine=modelsOf(w),order=[...w.armies,undefined],at=s=>{const i=order.indexOf(armyOf(w.id,s));return i<0?order.length:i}
    const row=(heading,list,address)=>list.length?[make('h3','',link('',address,heading,createElement(ArrowRight))),make('ul','armyModels',list.sort((a,b)=>at(a)-at(b)||a.y-b.y).map(s=>{
      const id=armyOf(w.id,s),tile=link('','#ships?ship='+s.id,Object.assign(make('img'),{src:landPicture(s.id),alt:'',loading:'lazy',width:528,height:352}),make('strong','',of(s.n)),make('small','',names[id]&&flag(id),of(s.type)))
      return make('li','',tile)
    }))]:[]
    const tanks=mine.filter(s=>s.k==='tank'),guns=mine.filter(s=>s.k==='cannon'),men=mine.filter(s=>s.k!=='tank'&&s.k!=='cannon')
    return section('armyModels',t('Soldiers and weapons','Soldaten und Waffen'),t('Every picture opens a model that you can turn, with strength, equipment and sources.','Jedes Bild öffnet ein Modell zum Drehen, mit Stärke, Ausrüstung und Quellen.'),
      ...row(t('Soldiers','Soldaten'),men,'#ships?part=units'),...row(t('Tanks','Panzer'),tanks,'#ships?type=tank'),...row(t('Cannons','Kanonen'),guns,'#ships?type=cannon'))
  }
  function battles(){
    const w=wars[war],most=Math.max(...w.battles.flatMap(b=>b.sides.flatMap(s=>[middle(s.strength),middle(s.losses)])))
    const men=v=>Array.isArray(v)?`${number(v[0]*1000)}–${number(v[1]*1000)}`:number(v*1000)
    const list=make('ol','armyBattles',w.battles.map(b=>{
      const other=b.other?of(b.other).split(' | '):[],whole=[...other]
      const side=(s,i)=>{
        const who=s.who.map(id=>id==='ot'?(whole.length>1?whole[i]:whole[0]):of(names[id])).join(', ')
        const bar=(name,v,label)=>{
          if(v===null)return make('div',name+' unknown',make('i'),make('span','',`${label}: ${t('no number','keine Zahl')}`))
          const row=make('div',name,make('i'),make('span','',make('b','',men(v)),' '+label));row.style.setProperty('--share',middle(v)/most*100+'%');return row
        }
        return paint(make('div','armySide'+(b.winner===i?' won':''),make('strong','',who,b.winner===i?make('small','',t('won','Sieger')):null),bar('strong',s.strength,t('men','Mann')),bar('lost',s.losses,t('lost','Verluste'))),s.who[0]==='ot'?'none':s.who[0])
      }
      const place=b.target?.startsWith('#')&&places.find(p=>'#'+p.id===b.target)
      const to=place?b.target:b.target?'#history?event='+encodeURIComponent(b.target):null
      const item=make('li','',make('div','armyBattle',make('time','',day(b.date)),make('h3','',of(b.name)),b.winner===null?make('span','navyWinner',t('No clear winner','Kein klarer Sieger')):null,make('div','armySides',b.sides.map(side)),make('p','',of(b.text)),
        make('div','armyFoot',to&&link('',to,place?t('Follow the battle in 3D','Schlacht in 3D verfolgen'):t('Show on the map','Auf der Karte zeigen'),createElement(ArrowRight)),b.source?cite(b.source.split(' ')):make('small','navySource',t('Sources on the page of the battle','Quellen auf der Seite der Schlacht')))))
      item.id='battle-'+b.id
      if(place)item.prepend(Object.assign(make('img'),{src:`battles/${place.id}-thumb.webp`,alt:'',loading:'lazy'}))
      return item
    }))
    return section('armyBattles',t('Great land battles','Große Landschlachten'),t('Full bars show the men on each side, hatched ones the dead, wounded, missing and captured. All battles of a war share one scale. In long battles new troops kept arriving, so an army could lose more men than it had on one day.','Volle Balken zeigen die Soldaten jeder Seite, schraffierte die Toten, Verwundeten, Vermissten und Gefangenen. Alle Schlachten eines Krieges haben denselben Maßstab. In langen Schlachten kamen neue Truppen nach, daher konnte ein Heer mehr Soldaten verlieren, als es an einem Tag hatte.'),list)
  }
  const jump=id=>page.scrollTo({top:page.querySelector('#'+id).offsetTop-page.querySelector('.navyNav').offsetHeight-8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  function people(){
    const w=wars[war],all=generals[w.id]
    const box=section('armyGenerals',t('The generals','Die Generale'),t('A choice of the best known commanders. Tap a battle to see it above.','Eine Auswahl der bekanntesten Befehlshaber. Ein Tipp auf eine Schlacht zeigt sie weiter oben.'))
    for(const id of w.armies)box.append(paint(make('div','armyPeople',make('h3','',flag(id),of(names[id])),make('div','',all[id].map(g=>make('article','',enlargeable(Object.assign(make('img'),{src:`army/generals/${g.id}.webp`,alt:of(g.name),loading:'lazy',width:200,height:240})),
      make('div','',make('strong','',of(g.name)),make('small','',`${g.born}–${g.died}`),make('p','',of(g.text)),g.battles.length?make('p','armyChips',g.battles.map(b=>button('',()=>{leaving();jump('battle-'+b)},of(w.battles.find(x=>x.id===b).name).split(',')[0]))):null))))),id))
    const credits=w.armies.flatMap(id=>all[id]).map(g=>{const [file,author,licence,address]=portraits[g.id];return make('li','',of(g.name)+': ',outward(file.replace(/\.\w+$/,''),'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_'))),author&&', '+author,', ',address?outward(licence,address):licence)})
    box.append(make('details','',make('summary','',t('Sources of the portraits','Quellen der Bildnisse')),make('p','navyNote',t('All from Wikimedia Commons, cut to the head.','Alle von Wikimedia Commons, auf den Kopf zugeschnitten.')),make('ul','armyCredits',credits)))
    return box
  }
  function dead(){
    const w=wars[war]
    return section('navyDead',t('The dead','Die Toten'),of(w.deadText),make('div','navyDead',w.dead.map(([id,n,text,from,label])=>{
      const dots=make('div','navyDots',Array.from({length:Math.max(1,Math.round(n/w.dot))},()=>make('i')))
      dots.setAttribute('aria-hidden','true')
      return paint(make('div','',make('h3','',flag(id),of(label||(id==='es'&&w.id==='napoleon'?['Spain, Portugal','Spanien, Portugal']:names[id]))),make('strong','',number(n)),dots,make('p','',of(text)+'.'),cite(from)),id)
    })),w.unknown?make('p','navyNote',of(w.unknown)):null)
  }
  function setWar(next){
    if(next===war)return
    leaving()
    war=next
    render()
    el.dispatchEvent(new CustomEvent('warchange',{detail:wars[war].id}))
  }
  function render(){
    const w=wars[war],world=war>1
    title.textContent=t('The armies compared','Die Armeen im Vergleich')
    el.setAttribute('aria-label',title.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const switcher=make('div','navyWars',wars.map((x,i)=>{const b=button('',()=>setWar(i),make('small','',x.years),make('strong','',of(x.name)));b.setAttribute('aria-pressed',String(i===war));return b}))
    switcher.setAttribute('role','group')
    switcher.setAttribute('aria-label',t('War','Krieg'))
    const nav=make('nav','navyNav',make('div','',[['armyStrength','Strength','Stärke'],['armyModels','Soldiers and weapons','Soldaten und Waffen'],['armyBattles','Battles','Schlachten'],['armyGenerals','Generals','Generale'],['navyDead','The dead','Tote']].map(([id,...name])=>button('',()=>jump(id),t(...name)))))
    nav.setAttribute('aria-label',t('On this page','Auf dieser Seite'))
    const scene=make('div','armyScene',w.picture.map(id=>Object.assign(make('img'),{src:landPicture(id),alt:'',width:528,height:352})))
    scene.setAttribute('aria-hidden','true')
    page.replaceChildren(make('div','navyHero armyHero',make('div','',world?link('navyUp','#worldwars?war='+w.map,createElement(ArrowLeft),t('The World Wars','Die Weltkriege')):link('navyUp','#history?area='+w.map,createElement(ArrowLeft),t(`Map: ${w.name[0]}`,`Karte: ${w.name[1]}`)),make('h2','',title.textContent),make('p','',of(w.hero)),switcher),scene),
      nav,strength(),models(),battles(),people(),dead(),
      make('section','navyMethod',make('h2','',t('What the numbers count','Was die Zahlen zählen')),make('p','',t('Sources differ, often by a third or more, by who is counted and on which day. Each number here comes from the source beside it, and where we found none, the page says so. A battle of several days stands at the last day the source counts; Gorlice, the Brusilov offensive, Caporetto and the landing in Normandy stand at their first. Portraits and texts on the generals are a choice, not a ranking. ','Die Quellen weichen oft um ein Drittel und mehr voneinander ab, je nachdem, wer an welchem Tag gezählt wird. Jede Zahl stammt aus der Quelle daneben, und wo wir keine fanden, sagt es die Seite. Eine Schlacht über mehrere Tage steht beim letzten Tag, den die Quelle zählt, Gorlice, die Brussilow-Offensive, Karfreit und die Landung in der Normandie beim ersten. Die Auswahl der Generale ist keine Rangliste. '),outward(t('Method and limits','Methode und Grenzen'),'https://github.com/h3pdesign/Orbiseum/blob/main/docs/armies.md#the-armies-compared')),
        make('p','navyLinks',link('','#navies?war='+w.id,t('The navies compared','Die Flotten im Vergleich'),createElement(ArrowRight)),link('','#history?area='+w.map,t('Map of the war','Karte des Krieges'),createElement(ArrowRight)),link('','#ships',t('Register of ships, vehicles and armies','Register der Schiffe, Fahrzeuge und Armeen'),createElement(ArrowRight)),w.id==='napoleon'?link('','#battles',t('Battles in 3D','Schlachten in 3D'),createElement(ArrowRight)):null)))
  }
  onLanguage(()=>{if(el.open)render()})
  el.place=()=>{
    const was=war
    return ()=>{war=was;render();el.dispatchEvent(new CustomEvent('warchange',{detail:wars[war].id}))}
  }
  el.start=async address=>{
    const asked=wars.findIndex(w=>w.id===new URLSearchParams(address.split('?')[1]).get('war'))
    war=asked<0?wars.length-1:asked
    render()
    if(!el.open)el.showModal()
    page.scrollTo({top:0,behavior:'instant'})
  }
  return el
}
