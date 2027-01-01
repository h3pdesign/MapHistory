import {createElement,ArrowLeft,ArrowRight,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {between,lost,names,sources,wars} from './naviesData.js'
import './navies.css'

// The navies of four wars side by side, from the Seven Years' War to the Second World War: fleets and losses, every large warship lost, who sank whom, battles and the dead.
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
// Ships under sail, bow to the right, with a row of ports for each gun deck: kind, decks, size of the sails.
for(const [kind,decks,size] of [['d',3,.9],['l',2,.95],['h',2,.82],['q',1,.78]]){
  const top=29-decks*2.6,sail=(x,y,wide,high)=>`M${x-wide/2} ${y+high}Q${x-wide/2+2} ${y+high/2} ${x-wide/2+1} ${y}H${x+wide/2-1}Q${x+wide/2+2.4} ${y+high/2} ${x+wide/2+1} ${y+high}Z`
  const mast=(x,scale)=>[[9.5,11],[7.2,8.6],[4.4,5.6]].reduce(([y,path],[high,wide])=>[y-high*scale-.7,path+sail(x,y-high*scale,wide*scale,high*scale)],[top-1.2,''])[1]
  const ports=Array.from({length:decks},(_,row)=>Array.from({length:11},(_,i)=>`M${8.5+i*2.9} ${top+1.4+row*2.5}v1.1h1.2v-1.1Z`).join('')).join('')
  hulls[kind+'Sail']=[52,`M3 ${top-2}L8 ${top-.6}H40L43 ${top-1.4}L52 ${top-5.2}L44 ${top+1}L41.5 33H7Z${ports}${mast(12,size*.78)}${mast(23.5,size)}${mast(34.5,size*.92)}M40 ${top-2.4}L48.5 ${top-5}L38.5 ${top-18*size}Z`,34]
}
const shipShape=kind=>{
  const [wide,path,high=19]=hulls[kind]
  return `<svg viewBox="0 0 ${wide} ${high}" width="${wide}" height="${high}" aria-hidden="true"><path fill-rule="evenodd" d="${path}"/></svg>`
}
// A date can be a day, a month or a year.
const day=date=>{
  const [,month,day]=date.split('-')
  return month?new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:day&&'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${date}${day?'':'-01'}T00:00Z`)):date
}
// The wars in the order of time. The two World Wars keep their places in the list, 0 and 1.
const inTime=wars.map((w,i)=>i).sort((a,b)=>wars[a].years.localeCompare(wars[b].years))

export function createNavies(leave){
  const el=make('dialog')
  el.id='navies'
  const back=button('icon',()=>leave(war>1),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','navyPage'),tip=make('div','navyTip')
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
  // Under sail, most ships were taken and not sunk.
  const sail=()=>war>1,shapeOf=kind=>shipShape(sail()?kind+'Sail':kind)
  const others=()=>lost[war].some(s=>s.navy==='ot'||s.by==='ot')?['ot']:[]
  const codes={de:['GER','DE'],uk:['GB','GB'],fr:['FRA','FR'],ru:[['RUS','RU'],['USSR','SU']],us:['USA','US'],jp:['JPN','JP'],es:['ESP','ES'],nl:['NED','NL'],dk:['DEN','DK'],se:['SWE','SE'],ot:['Other','And.'],'-':['Own','Eig.']}
  const code=id=>id==='-'&&sail()?t('Sea','See'):of(Array.isArray(codes[id][0])?codes[id][war===1?1:0]:codes[id])
  const key=ids=>make('p','navyKey',ids.map(id=>make('span','',flag(id),nameOf(id))))
  const nameOf=id=>{const name=names[id];return id==='-'&&sail()?t('Storm, wreck or fire','Sturm, Strandung, Feuer'):of(Array.isArray(name[0])?name[war===1?1:0]:name)}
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

  // One panel for each class, all navies side by side. The strength at the start stands above the water, the losses of the
  // whole war hang below it. Each panel has its own scale. A narrow screen shows one panel, chosen by a row of buttons.
  function fleets(){
    const {fleets,fleetNote,classes,navies}=wars[war],shown=classes.map((c,i)=>i)
    const height=264
    const panels=make('div','navyFleets',shown.map(i=>{
      const known=fleets[0].strength[i]!==null,up=Math.max(...fleets.map(f=>f.strength[i])),down=Math.max(...fleets.map(f=>f.lost[i])),scale=height/(up+down),plot=make('div','navyPlot'),shape=make('i','navyShape'),name=of(classes[i][1])
      shape.innerHTML=shapeOf(classes[i][3])
      plot.style.setProperty('--water',24+up*scale+'px')
      plot.append(...fleets.map(f=>{
        const bar=button('navyBar',null,known?make('span','above',make('b','',number(f.strength[i]))):null,make('span','below',make('b','',number(f.lost[i]))),make('small','',code(f.navy)))
        bar.style.setProperty('--navy',`var(--${f.navy})`)
        bar.style.setProperty('--up',f.strength[i]*scale+'px')
        bar.style.setProperty('--down',f.lost[i]*scale+'px')
        const text=known?t(`${number(f.strength[i])} at the start, ${number(f.lost[i])} lost`,`${number(f.strength[i])} zu Beginn, ${number(f.lost[i])} verloren`):t(`${number(f.lost[i])} lost`,`${number(f.lost[i])} verloren`)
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
      make('tbody','',fleets.map(f=>make('tr','',make('th','',nameOf(f.navy)),...shown.map(i=>make('td','',`${f.strength[i]===null?'–':number(f.strength[i])} / ${number(f.lost[i])}`)),make('td','',cite(f.from))))))
    return section('navyFleets',t('Fleets and losses','Flotten und Verluste'),sail()?t('Above the water: the ships of the line at the start. Below it: the ships lost in the whole war. For the smaller classes we show only the losses. Each class has its own scale.','Über dem Wasser: die Linienschiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Für die kleineren Klassen zeigen wir nur die Verluste. Jede Klasse hat ihren eigenen Maßstab.'):t('Above the water: the ships at the start. Below it: the ships lost in the whole war. New ships joined every fleet, so it could lose more than it started with. Each class has its own scale.','Über dem Wasser: die Schiffe zu Beginn. Darunter: die Verluste im ganzen Krieg. Neue Schiffe kamen hinzu, daher konnte eine Flotte mehr verlieren, als sie anfangs hatte. Jede Klasse hat ihren eigenen Maßstab.'),
      key(navies),tabs,panels,make('details','',make('summary','',t('All numbers and sources','Alle Zahlen und Quellen')),make('p','navyNote',of(fleetNote)),make('div','navyScroll',table)))
  }
  function shipMark(s){
    const {kinds,causes}=wars[war],mark=button('navyShip'),kind=of(kinds[s.kind])+(s.guns?t(`, ${s.guns} guns`,`, ${s.guns} Kanonen`):'')
    mark.innerHTML=shapeOf(s.kind)
    mark.style.setProperty('--navy',`var(--${s.by==='-'?'none':s.by})`)
    const facts=`${day(s.date)}, ${of(s.place)}`,how=`${of(causes[s.cause])}${s.by==='-'?'':' · '+nameOf(s.by)}`
    mark.setAttribute('aria-label',`${of(s.name)}, ${kind}, ${facts}, ${how}`)
    return card(mark,()=>[make('strong','',of(s.name)),make('span','',`${kind} · ${day(s.date)}`),make('span','',of(s.place)),make('span','',how)])
  }
  function ships(){
    const {navies,kinds,groups,counts,from}=wars[war],order=Object.keys(kinds).join('')
    const box=section('navyShips',t('Every large warship lost','Jedes verlorene große Kriegsschiff'),sail()?t('Each shape is one ship of 50 guns or more. Its colour shows which navy took or destroyed it. Choose a ship for its name, guns, date and place.','Jede Figur ist ein Schiff mit 50 oder mehr Kanonen. Die Farbe zeigt, welche Marine es eroberte oder zerstörte. Wählen Sie ein Schiff für Name, Kanonen, Datum und Ort.'):t('Each shape is one battleship, carrier or cruiser. Its colour shows which navy or country sank it. Choose a ship for its name, date and place.','Jede Figur ist ein Schlachtschiff, Träger oder Kreuzer. Die Farbe zeigt, welches Land es versenkte. Wählen Sie ein Schiff für Name, Datum und Ort.'))
    const rows=make('div','navyRows'),chosen=pair&&between(war,...pair)
    box.append(key([...navies,...others(),'-']))
    if(chosen)box.append(button('navyClear',()=>choose(null),createElement(X),pair[1]==='-'?sail()?`${nameOf(pair[0])}: ${nameOf('-')}`:t(`${nameOf(pair[0])}: lost by accident or own crew`,`${nameOf(pair[0])}: Verlust durch Unfall oder eigene Hand`):sail()?t(`Lost by: ${nameOf(pair[0])}, taken or destroyed by: ${nameOf(pair[1])}`,`Verlust: ${nameOf(pair[0])}, erobert oder zerstört durch: ${nameOf(pair[1])}`):t(`Lost by: ${nameOf(pair[0])}, sunk by: ${nameOf(pair[1])}`,`Verlust: ${nameOf(pair[0])}, versenkt durch: ${nameOf(pair[1])}`)))
    for(const id of pair?[pair[0]]:[...navies,...others()]){
      const mine=(chosen||lost[war]).filter(s=>s.navy===id),by=[...navies,...others(),'-'].map(who=>mine.filter(s=>s.by===who).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.date.localeCompare(b.date))).filter(list=>list.length).sort((a,b)=>b.length-a.length)
      if(!mine.length)continue
      const few=groups.map(([group,...word])=>[mine.filter(s=>group.includes(s.kind)).length,word]).filter(([n])=>n).map(([n,word])=>`${n} ${of(word)[n===1?0:1]}`).join(', ')
      rows.append(make('div','navyRow',make('div','',make('h3','',nameOf(id)),make('strong','',number(mine.length)),make('span','',few)),make('div','navyHarbour',by.map(list=>{
        const group=make('div','navyGroup',make('small','',flag(list[0].by),`${nameOf(list[0].by)} ${list.length}`),make('div','',list.map(shipMark)))
        return group
      }))))
    }
    box.append(rows,make('details','',make('summary','',t('What counts, and sources','Was zählt, und Quellen')),make('p','navyNote',of(counts)),cite(from)))
    return box
  }
  function choose(next){
    leaving()
    pair=next
    renderShips()
    page.scrollTo({top:page.querySelector('#navyShips').offsetTop-page.querySelector('.navyNav').offsetHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  const renderShips=()=>{hide();page.querySelector('#navyShips').replaceWith(ships())}
  const who=()=>sail()?t('Who took whose ships','Wer nahm wem Schiffe'):t('Who sank whom','Wer versenkte wen')
  function matrix(){
    const {navies}=wars[war],rows=[...navies,...others()],columns=[...rows,'-'],most=Math.max(...rows.flatMap(a=>columns.map(b=>between(war,a,b).length)))
    const body=rows.map(a=>make('tr','',Object.assign(make('th','',nameOf(a)),{scope:'row'}),columns.map(b=>{
      const n=between(war,a,b).length
      if(!n)return make('td')
      const dot=button('navyDot',()=>choose([a,b]),number(n)),size=Math.round(24+40*Math.sqrt(n/most))
      dot.style.cssText=`--navy:var(--${b==='-'?'none':b});--big:${size}px;--small:${Math.round(20+16*Math.sqrt(n/most))}px`
      dot.setAttribute('aria-label',sail()?`${nameOf(a)} → ${nameOf(b)}: ${n}`:b==='-'?t(`${nameOf(a)} lost ${n} through accident or own crew`,`${nameOf(a)} verlor ${n} durch Unfall oder eigene Hand`):t(`${nameOf(b)} sank ${n} of ${nameOf(a)}`,`${nameOf(b)} versenkte ${n} von ${nameOf(a)}`))
      return make('td','',dot)
    })))
    const sums=make('tr','navySums',Object.assign(make('th','',t(sail()?'In all':'Sunk in all','Zusammen')),{scope:'row'}),columns.map(b=>make('td','',number(lost[war].filter(s=>s.by===b).length))))
    const table=make('table','navyMatrix',make('thead','',make('tr','',make('th','',sail()?t('Lost by ↓ to →','Verlust ↓ an →'):t('Lost by ↓ sunk by →','Verlust ↓ versenkt durch →')),columns.map(b=>Object.assign(make('th','',flag(b),make('span','long',nameOf(b)),make('span','short',code(b))),{scope:'col'})))),make('tbody','',body,sums))
    return section('navyWho',who(),sail()?t('Ships of 50 guns and more, taken or destroyed. Choose a number to see the ships.','Schiffe mit 50 und mehr Kanonen, erobert oder zerstört. Wählen Sie eine Zahl, um die Schiffe zu sehen.'):t('Battleships, carriers and cruisers. Choose a number to see the ships.','Schlachtschiffe, Träger und Kreuzer. Wählen Sie eine Zahl, um die Schiffe zu sehen.'),make('div','navyScroll',table))
  }
  function battles(){
    const list=wars[war].battles
    return section('navyBattles',t('Great battles','Große Schlachten'),t('A choice of the best known battles, with the side that won.','Eine Auswahl der bekanntesten Schlachten mit der siegreichen Seite.'),
            make('ol','navyBattles',list.map(([date,name,winner,losers,text,target,other])=>{
        const side=id=>id==='ot'?of(other):id==='us'||id==='ru'&&war===1?(language==='en'?'the ':'')+nameOf(id):nameOf(id)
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
  function trade(){
    // The tonnage of merchant ships under sail is hardly known, so there the bars compare their number.
    const {more,uboats}=wars[war],size=m=>sail()?m[2]:m[3],most=Math.max(...more.map(size)),million=n=>n>=1e6?t(`${(n/1e6).toLocaleString(language,{maximumFractionDigits:1})} million tons`,`${(n/1e6).toLocaleString('de',{maximumFractionDigits:1})} Mio. Tonnen`):t(number(n)+' tons',number(n)+' Tonnen')
    const box=section('navyTrade',t('War on trade','Krieg gegen den Handel'),sail()?t('Privateers and frigates hunted merchant ships all through the war. The bars compare the number of ships.','Freibeuter und Fregatten jagten im ganzen Krieg Handelsschiffe. Die Balken vergleichen die Zahl der Schiffe.'):t('Most ships sunk were not warships. The bars compare the tonnage of merchant ships.','Die meisten versenkten Schiffe waren keine Kriegsschiffe. Die Balken vergleichen die Tonnage der Handelsschiffe.'),
      make('div','navyTrade',more.map(entry=>{
        const [navy,what,ships,tons,text,source]=entry
        const bar=make('div','navyLength')
        bar.style.cssText=`--navy:var(--${navy||'none'});--share:${Math.max(.4,size(entry)/most*100)}%`
        return make('div','',make('h3','',of(what)),make('p','navyBig',make('strong','',number(ships)),t(' ships',' Schiffe'),tons?', '+million(tons):null),bar,make('p','',of(text)),cite([source]))
      })))
    if(uboats){
      const sum=uboats.reduce((n,u)=>n+u[1],0)
      box.append(make('h3','',t(`Who sank the ${sum} German U-boats`,`Wer die ${sum} deutschen U-Boote versenkte`)),make('div','navyStack',uboats.map(([id,n])=>{const part=make('span');part.style.cssText=`--navy:var(--${id==='-'?'none':id});flex-grow:${n}`;return part})),
        make('p','navyKey',uboats.map(([id,n])=>make('span','',flag(id),`${id==='-'?t('Shared, mines, accidents, unknown','Gemeinsam, Minen, Unfälle, unbekannt'):nameOf(id)} ${n}`))),cite(['roskill']))
    }
    return box
  }
  function dead(){
    const {dead,unknown}=wars[war]
    return section('navyDead',t('The dead','Die Toten'),sail()?t('Each full point stands for 1,000 dead sailors, each hollow one for 1,000 men in the second number.','Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Mann der zweiten Zahl.'):t('Each full point stands for 1,000 dead sailors, each hollow one for 1,000 missing or captured.','Jeder volle Punkt steht für 1.000 tote Seeleute, jeder hohle für 1.000 Vermisste oder Gefangene.'),
      make('div','navyDead',dead.map(([id,n,missing,part,text,from,label])=>{
        const full=Math.max(1,Math.round(n/1000)),dots=make('div','navyDots',Array.from({length:full+Math.round(missing/1000)},(_,i)=>make('i',i<full?'':'missing')))
        dots.setAttribute('aria-hidden','true')
        const box=make('div','',make('h3','',flag(id),nameOf(id)),make('strong','',part?t('at least ','mindestens ')+number(n):number(n)),missing?make('span','navyMissing',label?t(`and ${number(missing)} `,`und ${number(missing)} `)+of(label):t(`and ${number(missing)} missing${id==='uk'||id==='fr'?'':' or captured'}`,`und ${number(missing)} Vermisste${id==='uk'||id==='fr'?'':' oder Gefangene'}`)):null,dots,make('p','',of(text)+'.'),cite(from))
        box.style.setProperty('--navy',`var(--${id})`)
        return box
      })),unknown?make('p','navyNote',of(unknown)):null)
  }
  function setWar(next){
    if(next===war)return
    leaving()
    war=next;pair=null;fleetClass=0
    render()
    el.dispatchEvent(new CustomEvent('warchange',{detail:wars[war].id}))
  }
  const jump=id=>page.scrollTo({top:page.querySelector('#'+id).offsetTop-page.querySelector('.navyNav').offsetHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  function render(){
    const {navies,hero,scene:horizon,map,name:warName}=wars[war]
    hide()
    title.textContent=t('The navies compared','Die Flotten im Vergleich')
    el.setAttribute('aria-label',title.textContent)
    el.classList.toggle('second',war===1)
    el.classList.toggle('sail',sail())
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    const switcher=make('div','navyWars',inTime.map(i=>{const w=wars[i],b=button('',()=>setWar(i),make('small','',w.years),make('strong','',of(w.name)));b.setAttribute('aria-pressed',String(i===war));return b}))
    switcher.setAttribute('role','group')
    switcher.setAttribute('aria-label',t('War','Krieg'))
    const nav=make('nav','navyNav',make('div','',[['navyFleets','Fleets','Flotten'],['navyShips','Ships lost','Verluste'],['navyWho',who(),who()],['navyBattles','Battles','Schlachten'],['navyTrade','Trade','Handel'],['navyDead','The dead','Tote']].map(([id,...name])=>button('',()=>jump(id),t(...name)))))
    nav.setAttribute('aria-label',t('On this page','Auf dieser Seite'))
    const six=lost[war].filter(s=>s.navy!=='ot').length
    // Ships on the horizon, and for each navy its large ships lost against those it sank.
    const scene=make('div','navyScene',horizon.map(([id,kind])=>{const i=make('i');i.innerHTML=shapeOf(kind);i.style.setProperty('--navy',`var(--${id})`);return i}))
    scene.setAttribute('aria-hidden','true')
    const score=navies.map(id=>[id,lost[war].filter(s=>s.navy===id).length,lost[war].filter(s=>s.by===id).length]),top=Math.max(...score.flat().filter(Number.isInteger))
    const bar=(name,n,label)=>{const row=make('div',name,make('b','',number(n)),make('span','',label),make('i'));row.style.setProperty('--share',n/top*100+'%');return row}
    const scores=make('div','navyScore',score.map(([id,gone,sank])=>{const box=make('div','',make('h3','',flag(id),nameOf(id)),bar('gone',gone,t('lost','verloren')),bar('sank',sank,sail()?t('taken or destroyed','erobert, zerstört'):t('sunk','versenkt')));box.style.setProperty('--navy',`var(--${id})`);return box}))
    scores.style.setProperty('--count',navies.length)
    page.replaceChildren(make('div','navyHero',make('div','',sail()?link('navyUp','#history?area='+map,createElement(ArrowLeft),t(`Map: ${warName[0]}`,`Karte: ${warName[1]}`)):link('navyUp','#worldwars?war='+map,createElement(ArrowLeft),t('The World Wars','Die Weltkriege')),make('h2','',t('The navies compared','Die Flotten im Vergleich')),
      make('p','',hero?of(hero):war?t(`Together, Germany, Britain, France, the Soviet Union, the United States and Japan lost ${six} battleships, carriers and cruisers from 1939 to 1945.`,`Von 1939 bis 1945 verloren Deutschland, Großbritannien, Frankreich, die Sowjetunion, die USA und Japan zusammen ${six} Schlachtschiffe, Träger und Kreuzer.`):t(`Together, Germany, Britain, France, Russia, the United States and Japan lost ${six} battleships, seaplane carriers and cruisers from 1914 to 1918.`,`Von 1914 bis 1918 verloren Deutschland, Großbritannien, Frankreich, Russland, die USA und Japan zusammen ${six} Schlachtschiffe, Flugzeugmutterschiffe und Kreuzer.`)),switcher),scene,make('div','navyDeep',make('div','',make('p','',sail()?t('Ships of 50 guns and more, lost and taken','Schiffe mit 50 und mehr Kanonen, verloren und erobert'):t('Large warships lost and sunk','Große Kriegsschiffe, verloren und versenkt')),scores))),
      nav,fleets(),ships(),matrix(),battles(),trade(),dead(),
      make('section','navyMethod',make('h2','',t('What the numbers count','Was die Zahlen zählen')),make('p','',sail()?t('Old naval histories differ in dates, in the number of guns and in what they call a ship of the line. We follow the lists of Clowes and compared them with the totals of William James. ','Alte Seekriegsgeschichten unterscheiden sich in Daten, Kanonenzahl und darin, was sie Linienschiff nennen. Wir folgen den Listen von Clowes und haben sie mit den Summen von William James verglichen. '):t('Britain includes the navies of Australia, Canada, India and New Zealand. Sources differ by whether they count ships raised again, scuttled ships and ships damaged beyond repair, so other lists can give slightly different numbers. ','Zu Großbritannien zählen die Marinen von Australien, Indien, Kanada und Neuseeland. Quellen unterscheiden sich darin, ob sie gehobene, selbst versenkte und nicht mehr reparierte Schiffe zählen. Andere Listen können daher etwas abweichen. '),outward(t('Method and limits','Methode und Grenzen'),'https://github.com/h3pdesign/Orbiseum/blob/main/docs/ships.md#the-navies-compared')),
        make('p','navyLinks',sail()?link('','#battles',t('Sea battles in 3D','Seeschlachten in 3D'),createElement(ArrowRight)):link('','#history?area=ŭ',t('U-boats of both wars','U-Boote beider Kriege'),createElement(ArrowRight)),link('','#armies?war='+['1','2','seven','napoleon'][war],t('The armies compared','Die Armeen im Vergleich'),createElement(ArrowRight)),link('','#ships',t('Register of ships and armies','Register der Schiffe und Armeen'),createElement(ArrowRight)),link('','#history?area='+map,t('Map of the war','Karte des Krieges'),createElement(ArrowRight)))))
  }
  page.addEventListener('scroll',hide,{passive:true})
  el.addEventListener('close',hide)
  onLanguage(()=>{if(el.open)render()})
  el.place=()=>{
    const was=[war,pair,fleetClass]
    return ()=>{[war,pair,fleetClass]=was;render();el.dispatchEvent(new CustomEvent('warchange',{detail:wars[war].id}))}
  }
  el.start=async address=>{
    const asked=new URLSearchParams(address.split('?')[1]).get('war')
    war=wars.findIndex(w=>w.id===asked)
    if(war<0)war=1
    fleetClass=0
    pair=null
    render()
    if(!el.open)el.showModal()
    page.scrollTo({top:0,behavior:'instant'})
  }
  return el
}
