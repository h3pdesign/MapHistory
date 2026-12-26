import {createElement,ArrowLeft,ArrowRight,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {between,classes,lost,names,navies,sources,wars} from './naviesData.js'
import './navies.css'

// Six navies in both World Wars side by side: fleets and losses, every large warship lost, who sank whom, battles and the dead.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const number=n=>n.toLocaleString(language==='de'?'de':'en')
const kinds={b:['Battleship','Schlachtschiff'],k:['Battlecruiser','Schlachtkreuzer'],c:['Aircraft carrier','Flugzeugträger'],e:['Escort carrier','Geleitträger'],r:['Cruiser','Kreuzer']}
const causes={g:['Ships','Schiffe'],s:['Submarine','U-Boot'],a:['Aircraft','Flugzeuge'],m:['Mine','Mine'],t:['Torpedo craft or frogmen','Torpedoboote oder Kampfschwimmer'],c:['Coast guns','Küstengeschütze'],x:['Explosion on board','Explosion an Bord'],w:['Wreck or collision','Strandung oder Kollision'],o:['Own crew','Eigene Besatzung']}
// Side views, bow to the right, on a waterline at 18.
const hulls={
  b:[66,'M1 13H6V11H12V9L19 8V10H23V7H27V3H30V0H31V3H33V7H36V4H39V7H43V10L49 8V9H54V11H58L65 10L61 18H4Z'],
  k:[70,'M1 13H8V11L15 9V11H22V7H25V4H28V7H32V2H34V0H35V2H37V7H40V4H43V8H47V11L54 9V11H60L69 10L64 18H4Z'],
  c:[72,'M1 8H38V4H41V1H42V4H46V6H48V8H71L66 12H64L62 18H7L5 12H1Z'],
  e:[50,'M1 9H29V5H31V3H32V5H34V9H49L46 12L44 18H6L4 12H1Z'],
  r:[54,'M1 13H6L11 11V12H16V9H19V5H21V9H25V5H27V1H28V5H30V9H34V11L39 10V12H45L53 11L49 18H4Z'],
  d:[44,'M1 14H8V12H12V14H15V10H18V14H21V10H24V14H26V8H28V4H29V8H32V11H34V13H37L43 11L40 18H3Z'],
  u:[48,'M1 14H18V9H20V5H21V9H28V14H33V12H35V14L47 13L43 18H5Z']
}
const shipShape=kind=>`<svg viewBox="0 0 ${hulls[kind][0]} 19" width="${hulls[kind][0]}" height="19" aria-hidden="true"><path d="${hulls[kind][1]}"/></svg>`
const day=date=>date.length===4?date:new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00Z'))

export function createNavies(leave){
  const el=make('dialog')
  el.id='navies'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','navyPage'),tip=make('div','navyTip')
  back.dataset.back=''
  page.tabIndex=-1
  tip.hidden=true
  tip.setAttribute('role','status')
  el.append(header,page,tip)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // The war, and the pair of navies chosen in the table: [lost by, sunk by].
  let war=1,pair=null,fleetClass=0
  const codes={de:['GER','DE'],uk:['GB','GB'],fr:['FRA','FR'],ru:[['RUS','RU'],['USSR','SU']],us:['USA','US'],jp:['JPN','JP'],ot:['Other','And.'],'-':['Own','Eig.']}
  const code=id=>of(Array.isArray(codes[id][0])?codes[id][war]:codes[id])
  const key=ids=>make('p','navyKey',ids.map(id=>make('span','',flag(id),nameOf(id))))
  const nameOf=id=>{const name=names[id];return of(Array.isArray(name[0])?name[war]:name)}
  const cite=ids=>make('small','navySource',t('Source: ','Quelle: '),...ids.flatMap((id,i)=>[i?' · ':'',outward(...sources[id])]))
  const outward=(text,href)=>Object.assign(link('',href,text),{target:'_blank',rel:'noopener'})
  const flag=id=>{const i=make('i','navyMark');i.style.setProperty('--navy',`var(--${id==='-'?'none':id})`);return i}
  const section=(id,heading,text,...parts)=>{const box=make('section','',make('h2','',heading),make('p','navyLead',text),...parts);box.id=id;return box}
  function show(at,...parts){
    tip.replaceChildren(...parts)
    tip.hidden=false
    const a=at.getBoundingClientRect(),b=tip.getBoundingClientRect()
    tip.style.left=Math.max(8,Math.min(innerWidth-b.width-8,a.left+a.width/2-b.width/2))+'px'
    tip.style.top=(a.top-b.height-8<60?a.bottom+8:a.top-b.height-8)+'px'
  }
  const hide=()=>{tip.hidden=true}
  // Shows a card at a mark for the mouse, the keyboard and a tap.
  const card=(mark,parts)=>{
    mark.onpointerenter=mark.onfocus=mark.onclick=()=>show(mark,...parts())
    mark.onpointerleave=e=>{if(e.pointerType==='mouse')hide()}
    mark.onblur=hide
    return mark
  }

  // One panel for each class, all six navies side by side. The strength at the start stands above the water, the losses of the
  // whole war hang below it. Each panel has its own scale. A narrow screen shows one panel, chosen by a row of buttons.
  function fleets(){
    const {fleets,fleetNote}=wars[war],shown=classes.map((c,i)=>i).filter(i=>war||i!==1),shapes=['b','c','r','d','u']
    const height=264
    const panels=make('div','navyFleets',shown.map(i=>{
      const up=Math.max(...fleets.map(f=>f.strength[i])),down=Math.max(...fleets.map(f=>f.lost[i])),scale=height/(up+down),plot=make('div','navyPlot'),shape=make('i','navyShape'),name=of(classes[i][1])
      shape.innerHTML=shipShape(shapes[i])
      plot.style.setProperty('--water',24+up*scale+'px')
      plot.append(...fleets.map(f=>{
        const bar=button('navyBar',null,make('span','above',make('b','',number(f.strength[i]))),make('span','below',make('b','',number(f.lost[i]))),make('small','',code(f.navy)))
        bar.style.setProperty('--navy',`var(--${f.navy})`)
        bar.style.setProperty('--up',f.strength[i]*scale+'px')
        bar.style.setProperty('--down',f.lost[i]*scale+'px')
        const text=t(`${number(f.strength[i])} at the start, ${number(f.lost[i])} lost`,`${number(f.strength[i])} zu Beginn, ${number(f.lost[i])} verloren`)
        bar.setAttribute('aria-label',`${nameOf(f.navy)}, ${name}: ${text}`)
        return card(bar,()=>[make('strong','',nameOf(f.navy)),make('span','',name),make('span','',text)])
      }))
      const panel=make('div','navyFleet',make('h3','',shape,name),plot)
      panel.classList.toggle('chosen',i===fleetClass)
      return panel
    }))
    const tabs=make('div','navyTabs',shown.map(i=>{
      const b=button('',()=>{
        fleetClass=i
        hide()
        ;[...tabs.children].forEach((x,at)=>x.setAttribute('aria-pressed',String(shown[at]===i)))
        ;[...panels.children].forEach((x,at)=>x.classList.toggle('chosen',shown[at]===i))
      },of(classes[i][1]))
      b.setAttribute('aria-pressed',String(i===fleetClass))
      return b
    }))
    tabs.setAttribute('role','group')
    tabs.setAttribute('aria-label',t('Class of ship','Schiffsklasse'))
    const table=make('table','',make('thead','',make('tr','',make('th','',t('Navy','Marine')),...shown.map(i=>make('th','',of(classes[i][1]))),make('th','',t('Source','Quelle')))),
      make('tbody','',fleets.map(f=>make('tr','',make('th','',nameOf(f.navy)),...shown.map(i=>make('td','',`${number(f.strength[i])} / ${number(f.lost[i])}`)),make('td','',cite(f.from))))))
    return section('navyFleets',t('Fleets and losses','Flotten und Verluste'),t('Above the water: the ships at the start. Below it: the ships lost in the whole war. New ships joined every fleet, so it could lose more than it started with. Each class has its own scale.','Über dem Wasser: die Schiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Neue Schiffe kamen hinzu, daher konnte eine Flotte mehr verlieren, als sie anfangs hatte. Jede Klasse hat ihren eigenen Maßstab.'),
      key(navies),tabs,panels,make('details','',make('summary','',t('All numbers and sources','Alle Zahlen und Quellen')),make('p','navyNote',of(fleetNote)),make('div','navyScroll',table)))
  }
  function shipMark(s){
    const mark=button('navyShip')
    mark.innerHTML=shipShape(s.kind)
    mark.style.setProperty('--navy',`var(--${s.by==='-'?'none':s.by})`)
    const facts=`${day(s.date)}, ${of(s.place)}`,how=`${of(causes[s.cause])}${s.by==='-'?'':' · '+nameOf(s.by)}`
    mark.setAttribute('aria-label',`${of(s.name)}, ${of(kinds[s.kind])}, ${facts}, ${how}`)
    return card(mark,()=>[make('strong','',of(s.name)),make('span','',`${of(kinds[s.kind])} · ${day(s.date)}`),make('span','',of(s.place)),make('span','',how)])
  }
  const order='bkcer'
  function ships(){
    const box=section('navyShips',t('Every large warship lost','Jedes verlorene große Kriegsschiff'),t('Each shape is one battleship, carrier or cruiser. Its colour shows which navy or country sank it. Choose a ship for its name, date and place.','Jede Figur ist ein Schlachtschiff, Träger oder Kreuzer. Die Farbe zeigt, welches Land es versenkte. Wählen Sie ein Schiff für Name, Datum und Ort.'))
    const rows=make('div','navyRows'),chosen=pair&&between(war,...pair)
    box.append(key([...navies,'ot','-']))
    if(chosen)box.append(button('navyClear',()=>choose(null),createElement(X),pair[1]==='-'?t(`${nameOf(pair[0])}: lost by accident or own crew`,`${nameOf(pair[0])}: Verlust durch Unfall oder eigene Hand`):t(`Lost by: ${nameOf(pair[0])}, sunk by: ${nameOf(pair[1])}`,`Verlust: ${nameOf(pair[0])}, versenkt durch: ${nameOf(pair[1])}`)))
    for(const id of pair?[pair[0]]:[...navies,'ot']){
      const mine=(chosen||lost[war]).filter(s=>s.navy===id),by=[...navies,'ot','-'].map(who=>mine.filter(s=>s.by===who).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.date.localeCompare(b.date))).filter(list=>list.length).sort((a,b)=>b.length-a.length)
      if(!mine.length)continue
      const few=['bk','ce','r'].map((group,i)=>[mine.filter(s=>group.includes(s.kind)).length,[[['battleship','battleships'],['Schlachtschiff','Schlachtschiffe']],[['carrier','carriers'],['Träger','Träger']],[['cruiser','cruisers'],['Kreuzer','Kreuzer']]][i]]).filter(([n])=>n).map(([n,word])=>`${n} ${of(word)[n===1?0:1]}`).join(', ')
      rows.append(make('div','navyRow',make('div','',make('h3','',nameOf(id)),make('strong','',number(mine.length)),make('span','',few)),make('div','navyHarbour',by.map(list=>{
        const group=make('div','navyGroup',make('small','',flag(list[0].by),`${nameOf(list[0].by)} ${list.length}`),make('div','',list.map(shipMark)))
        return group
      }))))
    }
    box.append(rows,make('details','',make('summary','',t('What counts, and sources','Was zählt, und Quellen')),make('p','navyNote',t('The list holds ships that were finished and in service, also those raised and used again by others. A ship sunk by its own crew after enemy damage counts for the enemy. “Other navies” holds only losses of Italy, Austria-Hungary, Turkey and the Netherlands in these battles.','Die Liste enthält fertige Schiffe im Dienst, auch wenn andere sie später hoben und nutzten. Versenkte die eigene Besatzung ein Schiff nach feindlichen Treffern, zählt es für den Gegner. „Andere Marinen“ enthält nur Verluste Italiens, Österreich-Ungarns, der Türkei und der Niederlande in diesen Kämpfen.')),cite(war?['roskill','roskillIt','janac','king','toulon','kriv2']:['annual','nhfr','nhjp','nhus','kriv1'])))
    return box
  }
  function choose(next){
    leaving()
    pair=next
    renderShips()
    page.scrollTo({top:page.querySelector('#navyShips').offsetTop-page.querySelector('.navyNav').offsetHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  const renderShips=()=>{hide();page.querySelector('#navyShips').replaceWith(ships())}
  function matrix(){
    const rows=[...navies,'ot'],columns=[...navies,'ot','-'],most=Math.max(...rows.flatMap(a=>columns.map(b=>between(war,a,b).length)))
    const body=rows.map(a=>make('tr','',Object.assign(make('th','',nameOf(a)),{scope:'row'}),columns.map(b=>{
      const n=between(war,a,b).length
      if(!n)return make('td')
      const dot=button('navyDot',()=>choose([a,b]),number(n)),size=Math.round(24+40*Math.sqrt(n/most))
      dot.style.cssText=`--navy:var(--${b==='-'?'none':b});--big:${size}px;--small:${Math.round(20+16*Math.sqrt(n/most))}px`
      dot.setAttribute('aria-label',b==='-'?t(`${nameOf(a)} lost ${n} through accident or own crew`,`${nameOf(a)} verlor ${n} durch Unfall oder eigene Hand`):t(`${nameOf(b)} sank ${n} of ${nameOf(a)}`,`${nameOf(b)} versenkte ${n} von ${nameOf(a)}`))
      return make('td','',dot)
    })))
    const sums=make('tr','navySums',Object.assign(make('th','',t('Sunk in all','Zusammen')),{scope:'row'}),columns.map(b=>make('td','',number(lost[war].filter(s=>s.by===b).length))))
    const table=make('table','navyMatrix',make('thead','',make('tr','',make('th','',t('Lost by ↓ sunk by →','Verlust ↓ versenkt durch →')),columns.map(b=>Object.assign(make('th','',flag(b),make('span','long',nameOf(b)),make('span','short',code(b))),{scope:'col'})))),make('tbody','',body,sums))
    return section('navyWho',t('Who sank whom','Wer versenkte wen'),t('Battleships, carriers and cruisers. Choose a number to see the ships.','Schlachtschiffe, Träger und Kreuzer. Wählen Sie eine Zahl, um die Schiffe zu sehen.'),make('div','navyScroll',table))
  }
  function battles(){
    const list=wars[war].battles,won=[...navies,'ot'].map(id=>[id,list.filter(b=>b[2]===id).length]).filter(([,n])=>n)
    return section('navyBattles',t('Great battles','Große Schlachten'),t('A choice of the best known battles, with the side that won.','Eine Auswahl der bekanntesten Schlachten mit der siegreichen Seite.'),
            make('ol','navyBattles',list.map(([date,name,winner,losers,text,target])=>{
        // The other navies of the battles: Turkey in the first war, Italy and the Netherlands in the second.
        const side=id=>id==='ot'?war?losers==='ot'?t('Italy','Italien'):t('the Netherlands','Niederlande'):t('Turkey','Türkei'):id==='us'||id==='ru'&&war?t('the ','')+nameOf(id):nameOf(id)
        const against=losers.split(' ').map(side).join(', ')
        const item=make('li','',make('div','',make('time','',day(date)),make('strong','',of(name)),make('span','navyWinner',winner?t(`Won by ${side(winner)} against ${against}`,`Sieger: ${side(winner)}, Gegner: ${against}`):t('No clear winner','Kein klarer Sieger')),make('p','',of(text))))
        item.style.setProperty('--navy',`var(--${winner||'none'})`)
        if(target){
          const map=target.startsWith('history'),image=Object.assign(make('img'),{src:map?'ships/bismarck/feature.webp':`battles/${target}-thumb.webp`,alt:'',loading:'lazy'})
          item.append(Object.assign(link('',encodeURI('#'+target),image,make('span','',map?t('Map','Karte'):'3D',createElement(ArrowRight))),{ariaLabel:map?t(`${name[0]}: follow on the map`,`${name[1]}: auf der Karte verfolgen`):t(`${name[0]}: open the battle in 3D`,`${name[1]}: Schlacht in 3D öffnen`)}))
        }
        return item
      })))
  }
  function others(){
    const {more,uboats}=wars[war],most=Math.max(...more.map(m=>m[3])),million=n=>n>=1e6?t(`${(n/1e6).toLocaleString('en',{maximumFractionDigits:1})} million tons`,`${(n/1e6).toLocaleString('de',{maximumFractionDigits:1})} Mio. Tonnen`):t(number(n)+' tons',number(n)+' Tonnen')
    const box=section('navyTrade',t('War on trade','Krieg gegen den Handel'),t('Most ships sunk were not warships. The bars compare the tonnage of merchant ships.','Die meisten versenkten Schiffe waren keine Kriegsschiffe. Die Balken vergleichen die Tonnage der Handelsschiffe.'),
      make('div','navyTrade',more.map(([navy,what,ships,tons,text,source])=>{
        const bar=make('div','navyLength')
        bar.style.cssText=`--navy:var(--${navy||'none'});--share:${Math.max(.4,tons/most*100)}%`
        return make('div','',make('h3','',of(what)),make('p','navyBig',make('strong','',number(ships)),t(' ships, ',' Schiffe, '),million(tons)),bar,make('p','',of(text)),cite([source]))
      })))
    if(uboats){
      const sum=uboats.reduce((n,u)=>n+u[1],0)
      box.append(make('h3','',t(`Who sank the ${sum} German U-boats`,`Wer die ${sum} deutschen U-Boote versenkte`)),make('div','navyStack',uboats.map(([id,n])=>{const part=make('span');part.style.cssText=`--navy:var(--${id==='-'?'none':id});flex-grow:${n}`;return part})),
        make('p','navyKey',uboats.map(([id,n])=>make('span','',flag(id),`${id==='-'?t('Shared, mines, accidents, unknown','Gemeinsam, Minen, Unfälle, unbekannt'):nameOf(id)} ${n}`))),cite(['roskill']))
    }
    return box
  }
  function dead(){
    return section('navyDead',t('The dead','Die Toten'),t('Each full point stands for 1,000 dead sailors, each hollow one for 1,000 missing or captured.','Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Vermisste oder Gefangene.'),
      make('div','navyDead',wars[war].dead.map(([id,n,missing,part,text,from])=>{
        const full=Math.max(1,Math.round(n/1000)),dots=make('div','navyDots',Array.from({length:full+Math.round(missing/1000)},(_,i)=>make('i',i<full?'':'missing')))
        dots.setAttribute('aria-hidden','true')
        const box=make('div','',make('h3','',flag(id),nameOf(id)),make('strong','',part?t('at least ','mindestens ')+number(n):number(n)),missing?make('span','navyMissing',t(`and ${number(missing)} missing${id==='uk'||id==='fr'?'':' or captured'}`,`und ${number(missing)} Vermisste${id==='uk'||id==='fr'?'':' oder Gefangene'}`)):null,dots,make('p','',of(text)+'.'),cite(from))
        box.style.setProperty('--navy',`var(--${id})`)
        return box
      })))
  }
  function setWar(next){
    if(next===war)return
    leaving()
    war=next;pair=null;fleetClass=0
    render()
    el.dispatchEvent(new CustomEvent('warchange',{detail:war+1}))
  }
  const jump=id=>page.scrollTo({top:page.querySelector('#'+id).offsetTop-page.querySelector('.navyNav').offsetHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  function render(){
    hide()
    title.textContent=t('The navies compared','Die Flotten im Vergleich')
    el.setAttribute('aria-label',title.textContent)
    el.classList.toggle('second',war===1)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const switcher=make('div','navyWars',wars.map((w,i)=>{const b=button('',()=>setWar(i),make('small','',w.years),make('strong','',of(w.name)));b.setAttribute('aria-pressed',String(i===war));return b}))
    switcher.setAttribute('role','group')
    switcher.setAttribute('aria-label',t('War','Krieg'))
    const nav=make('nav','navyNav',make('div','',[['navyFleets','Fleets','Flotten'],['navyShips','Ships lost','Verluste'],['navyWho','Who sank whom','Wer versenkte wen'],['navyBattles','Battles','Schlachten'],['navyTrade','Trade','Handel'],['navyDead','The dead','Tote']].map(([id,...name])=>button('',()=>jump(id),t(...name)))))
    nav.setAttribute('aria-label',t('On this page','Auf dieser Seite'))
    const six=lost[war].filter(s=>s.navy!=='ot').length
    // Six ships on the horizon, and for each navy its large ships lost against those it sank.
    const scene=make('div','navyScene',[['uk','b'],['us','c'],['de','b'],['jp','k'],['fr','r'],['ru','d']].map(([id,kind])=>{const i=make('i');i.innerHTML=shipShape(kind);i.style.setProperty('--navy',`var(--${id})`);return i}))
    scene.setAttribute('aria-hidden','true')
    const score=navies.map(id=>[id,lost[war].filter(s=>s.navy===id).length,lost[war].filter(s=>s.by===id).length]),top=Math.max(...score.flat().filter(Number.isInteger))
    const bar=(name,n,label)=>{const row=make('div',name,make('b','',number(n)),make('span','',label),make('i'));row.style.setProperty('--share',n/top*100+'%');return row}
    const scores=make('div','navyScore',score.map(([id,gone,sank])=>{const box=make('div','',make('h3','',flag(id),nameOf(id)),bar('gone',gone,t('lost','verloren')),bar('sank',sank,t('sunk','versenkt')));box.style.setProperty('--navy',`var(--${id})`);return box}))
    page.replaceChildren(make('div','navyHero',make('div','',link('navyUp','#worldwars?war='+(war+1),createElement(ArrowLeft),t('The World Wars','Die Weltkriege')),make('h2','',t('The navies compared','Die Flotten im Vergleich')),
      make('p','',war?t(`Together, Germany, Britain, France, the Soviet Union, the United States and Japan lost ${six} battleships, carriers and cruisers from 1939 to 1945.`,`Von 1939 bis 1945 verloren Deutschland, Großbritannien, Frankreich, die Sowjetunion, die USA und Japan zusammen ${six} Schlachtschiffe, Träger und Kreuzer.`):t(`Together, Germany, Britain, France, Russia, the United States and Japan lost ${six} battleships, seaplane carriers and cruisers from 1914 to 1918.`,`Von 1914 bis 1918 verloren Deutschland, Großbritannien, Frankreich, Russland, die USA und Japan zusammen ${six} Schlachtschiffe, Flugzeugmutterschiffe und Kreuzer.`)),switcher),scene,make('div','navyDeep',make('div','',make('p','',t('Large warships lost and sunk','Große Kriegsschiffe, verloren und versenkt')),scores))),
      nav,fleets(),ships(),matrix(),battles(),others(),dead(),
      make('section','navyMethod',make('h2','',t('What the numbers count','Was die Zahlen zählen')),make('p','',t('Britain includes the navies of Australia, Canada, India and New Zealand. Sources differ by whether they count ships raised again, scuttled ships and ships damaged beyond repair, so other lists can give slightly different numbers. ','Zu Großbritannien zählen die Marinen von Australien, Indien, Kanada und Neuseeland. Quellen unterscheiden sich darin, ob sie gehobene, selbst versenkte und nicht mehr reparierte Schiffe zählen. Andere Listen können daher etwas abweichen. '),outward(t('Method and limits','Methode und Grenzen'),'https://github.com/h3pdesign/MapHistory/blob/main/docs/ships.md#the-navies-compared')),
        make('p','navyLinks',link('','#history?area=ŭ',t('U-boats of both wars','U-Boote beider Kriege'),createElement(ArrowRight)),link('','#ships',t('Register of ships','Schiffsregister'),createElement(ArrowRight)),link('','#history?area='+(war+1),t('Map of the war','Karte des Krieges'),createElement(ArrowRight)))))
  }
  page.addEventListener('scroll',hide,{passive:true})
  el.addEventListener('close',hide)
  onLanguage(()=>{if(el.open)render()})
  el.place=()=>{
    const was=[war,pair,fleetClass]
    return ()=>{[war,pair,fleetClass]=was;render();el.dispatchEvent(new CustomEvent('warchange',{detail:war+1}))}
  }
  el.start=async address=>{
    const asked=new URLSearchParams(address.split('?')[1]).get('war')
    war=asked==='1'?0:1
    fleetClass=0
    pair=null
    render()
    if(!el.open)el.showModal()
    page.scrollTo({top:0,behavior:'instant'})
  }
  return el
}
