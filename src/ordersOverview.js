import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,X} from 'lucide'
import {language,languageButton,onLanguage} from './i18n.js'
import {read} from './vectorMap.js'
import {habit} from './habits.js'
import {hallPlan,museumNav} from './museum.js'
import {figuresOf} from './monasteryLife.js'
import {musicButton} from './musicSwitch.js'
import {sectionTabs} from './sections.js'
import {links,openLink} from './links.js'
import {museumViews} from './ordersMuseum.js'
import {personPage} from './personPage.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import './ordersOverview.css'

// All Christian orders side by side: as a museum with a hall for each family, as a family tree through time, by rule and way
// of life, and each on a page of its own. ordersMuseum.js adds the halls, the monasteries and the day of monks and nuns. scripts/orders.py builds the data. Every order has the colour that it has on the map.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(part=>part||part===0))
  return el
}
const press=(name,run,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:run})
const link=(text,href)=>Object.assign(make('a','',text+' ↗︎'),{href,target:'_blank',rel:'noopener'})
const first=270,last=2026,at=year=>(year-first)/(last-first)*100
const rules={
  B:['Benedict','Benedikt','One monastery for life, with prayer, work and reading','Ein Kloster fürs Leben, mit Gebet, Arbeit und Lesung'],
  A:['Augustine','Augustinus','Common life without property, short and open to many tasks','Gemeinsames Leben ohne Besitz, kurz und offen für viele Aufgaben'],
  F:['Francis and Clare','Franziskus und Klara','Poverty, for friars together with preaching','Armut, bei den Brüdern verbunden mit der Predigt'],
  C:['Carmel','Karmel','Silence and prayer, written for the hermits on Mount Carmel','Stille und Gebet, geschrieben für die Einsiedler auf dem Karmel'],
  S:['Basil and the desert fathers','Basilius und die Wüstenväter','Advice and custom of the Eastern monks','Ratschläge und Bräuche der Mönche des Ostens'],
  O:['A rule of its own','Eigene Regel','Rules or constitutions written for this order','Regeln oder Satzungen, die für diesen Orden entstanden']
}
const lives={
  c:['Prayer in the cloister','Gebet im Kloster'],h:['Solitude','Einsamkeit'],p:['Preaching and parishes','Predigt und Seelsorge'],k:['Armed service','Waffendienst'],
  n:['Nursing and care','Pflege und Fürsorge'],t:['Schools and learning','Schule und Bildung'],m:['Mission','Mission'],r:['Freeing captives','Freikauf von Gefangenen']
}
const members={m:['Men','Männer'],w:['Women','Frauen'],mw:['Men and women','Männer und Frauen']}
// What sets each family apart. The order of the list puts families that grew from one another side by side.
const families={
  E:['The oldest houses of all. Monks lived alone or together in the desert, on cliffs and on islands, each church by its own customs.','Die ältesten Klöster überhaupt. Mönche lebten allein oder gemeinsam in der Wüste, auf Felsen und Inseln, jede Kirche nach eigenem Brauch.'],
  O:['No separate orders. Each monastery has its own customs, and most follow the advice of Basil the Great.','Keine getrennten Orden. Jedes Kloster hat eigene Bräuche, die meisten folgen den Ratschlägen Basilius’ des Großen.'],
  B:['Monks who stay in one monastery for life and share the day between prayer, work and reading. Later branches wanted the same rule kept more strictly.','Mönche, die ein Leben lang in einem Kloster bleiben und den Tag zwischen Gebet, Arbeit und Lesung teilen. Spätere Zweige wollten dieselbe Regel strenger halten.'],
  H:['Life in silence. Each lives in a cell or hut of their own and meets the others mostly in church.','Ein Leben in der Stille. Jeder wohnt in einer eigenen Zelle oder Hütte und trifft die anderen vor allem in der Kirche.'],
  W:['Benedictines who went back to a plain life: remote valleys, bare churches, work with their own hands.','Benediktiner, die zum einfachen Leben zurückkehrten: abgelegene Täler, schmucklose Kirchen, Arbeit mit den eigenen Händen.'],
  A:['Priests who live together like monks but also serve parishes, schools and hospitals.','Priester, die wie Mönche zusammenleben, aber auch Pfarreien, Schulen und Spitäler versorgen.'],
  D:['Learned preachers in the towns, at home at the universities.','Gelehrte Prediger in den Städten, zu Hause an den Universitäten.'],
  K:['Brothers and sisters who nursed the sick, some of whom also took up arms to protect pilgrims.','Brüder und Schwestern, die Kranke pflegten. Manche griffen auch zu den Waffen, um Pilger zu schützen.'],
  M:['Friars like the Franciscans, bound to an order and not to one house. Some freed captives.','Bettelbrüder wie die Franziskaner, gebunden an einen Orden und nicht an ein Haus. Manche kauften Gefangene frei.'],
  C:['Once hermits on Mount Carmel, then friars in Europe. Known for silence and inner prayer.','Einst Einsiedler auf dem Karmel, dann Bettelbrüder in Europa. Bekannt für Stille und inneres Gebet.'],
  F:['Brothers and sisters of the poor in the middle of the towns. Their branches argued over how strict poverty must be.','Brüder und Schwestern der Armen mitten in den Städten. Ihre Zweige stritten, wie streng die Armut sein muss.'],
  J:['Priests with vows but without cloister and mostly without a habit, sent wherever they are needed.','Priester mit Gelübden, aber ohne Klausur und meist ohne Ordenskleid, gesandt, wohin man sie braucht.'],
  S:['Founded for one task: schools, care for the poor, mission. Many of them are women who work outside the cloister.','Gegründet für eine Aufgabe: Schule, Armenpflege, Mission. Viele sind Frauen, die außerhalb der Klausur arbeiten.'],
  P:['Common life without lifelong vows, or in the churches of the Reformation.','Gemeinsames Leben ohne lebenslange Gelübde oder in den Kirchen der Reformation.']
}
// The orders that stand for the great differences, in the table.
const main=['benedictines','cistercians','carthusians','canons','premonstratensians','knightstemplar','hospitallers','teutonic','franciscans','clares','dominicans','carmelites','jesuits','charitydaughters','salesians','orthodox']

/** The rows of the family tree: families in turn, each order below the one it grew from. Gives [position, depth] or a family. */
export function treeRows(orders,ways){
  const rows=[]
  for(const family of Object.keys(families)){
    const own=ways.map((_,k)=>k).filter(k=>orders[k][0]===family).sort((a,b)=>orders[a][3]-orders[b][3]),parent=new Map()
    for(const k of own)parent.set(k,ways[k][1].map(([p])=>p).find(p=>orders[p][0]===family&&orders[p][3]<=orders[k][3])??-1)
    rows.push(family)
    const add=(k,depth)=>{rows.push([k,depth]);for(const child of own)if(parent.get(child)===k)add(child,depth+1)}
    for(const k of own)if(parent.get(k)<0)add(k,0)
  }
  return rows
}
let data
/** Opens the overview. start is a view, the key or English name of an order, or what place() kept. show(k) shows the houses of an order on the map, visit(house) one house, visitPlan(plan) one ground plan. */
export async function openOrders(root,options,start='cards'){
  const {map,groups,colours,show,visit,visitPlan}=options
  const ways=await (data??=read('orders/overview').catch(error=>{data=null;throw error}))
  const {orders}=map,name=k=>orders[k][language==='de'?2:1],number=n=>n.toLocaleString(language)
  const lands=new Intl.DisplayNames([language],{type:'region'}),land=code=>{try{return lands.of(code)}catch{return code}}
  const tone=(el,k)=>{el.style.setProperty('--tone',typeof k==='string'?groups[k][0]:colours[k]);return el}
  const sign=k=>{
    const el=tone(make('span','orderSign'),k)
    el.innerHTML=`<svg viewBox="-7.6 -7.6 15.2 15.2" aria-hidden="true"><path fill-rule="evenodd" d="${groups[typeof k==='string'?k:orders[k][0]][3]}"/></svg>`
    return el
  }
  const until=k=>{
    const [year,sort]=ways[k][3]
    return sort===1?String(year):sort===2?t(`${year/100+.1}th century`,`${year/100+.1}. Jahrhundert`):''
  }
  const span=k=>{
    const [,sort]=ways[k][3],from=(early(k)?t('c. ','um '):'')+orders[k][3]
    return sort===0?t(`${from} to today`,`${from} bis heute`):sort===3?t(`from ${from}`,`ab ${from}`):`${from}–${until(k)}`
  }
  // The Eastern churches have no year of foundation, only a time from which their monasteries are known.
  function early(k){return 'EO'.includes(orders[k][0])&&orders[k][3]<=500}
  const doing=k=>[...ways[k][5]].map(id=>t(...lives[id])).join(', ')
  const figure=k=>{
    const el=tone(make('span','habitFigure'),k)
    if(ways[k][7])el.innerHTML=habit(ways[k][7],ways[k][5])
    else el.append(sign(k))
    return el
  }
  const el=make('dialog','ordersOverview ordersMuseum'),tabs=make('div','overviewTabs'),body=make('div','overviewBody'),foot=make('footer'),heading=make('h2'),count=make('span')
  const back=press('overviewBack',()=>{leaving();choose(view)},createElement(LayoutGrid),t('All orders','Alle Orden'))
  const close=press('icon',()=>{if(shut())return;leaving();el.close()},createElement(X))
  let view='cards',open=-1,rule='',life='',alive=false,scrolled=0
  el.tabIndex=-1
  body.tabIndex=-1
  heading.id='ordersTitle'
  el.setAttribute('aria-labelledby',heading.id)
  close.setAttribute('aria-label',t('Close','Schließen'))
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t('View','Ansicht'))
  count.setAttribute('role','status')
  const views={cards:['Monks and nuns','Mönche und Nonnen',cards],houses:['Monasteries','Klöster',()=>museum.houses()],day:['Daily life','Alltag',()=>museum.day()],tree:['Family tree','Stammbaum',tree],ways:['Differences','Unterschiede',differences]}
  for(const [id,[en,de]] of Object.entries(views))tabs.append(Object.assign(press('',()=>{leaving();scrolled=0;choose(id)},t(en,de)),{value:id}))
  const steps=[press('',()=>step(-1),createElement(ChevronLeft),make('span')),press('onMap',()=>{leaving();el.close();show(open)},createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),press('',()=>step(1),make('span'),createElement(ChevronRight))]
  foot.append(...steps)
  const nav=museumNav('orders')
  // The dialog would stay in front of the next museum.
  nav.onclick=e=>{if(e.target.closest('a'))el.close()}
  const plan=hallPlan(body,()=>t('Halls','Säle'))
  // Without the globe behind it, the museum is a page like the others, with the site's name and tabs. The Mac app has its own toolbar.
  const brand=root.matches('.pageOnly')&&root.querySelector('.brand')
  if(brand){
    const bar=make('header','',backButton(),brand.cloneNode(true),sectionTabs(id=>openLink(links[id])),make('div','spacer'))
    musicButton(bar)
    const quiet=[languageButton(bar)]
    let ready=false
    // Opened anew in the other language, once every view has heard of it.
    quiet.push(onLanguage(()=>{if(ready)setTimeout(()=>{if(el.isConnected)el.place()()})}))
    ready=true
    el.addEventListener('close',()=>quiet.forEach(stop=>stop()))
    el.classList.add('page')
    el.append(bar)
  }
  el.append(nav,make('div','overviewHead',backButton(),back,heading,count,close),tabs,body,foot)

  const fits=k=>(!rule||ways[k][4]===rule)&&(!life||ways[k][5].includes(life))&&(!alive||!ways[k][3][1])
  const listed=treeRows(orders,ways).filter(row=>typeof row!=='string').map(([k])=>k)
  function choose(id){
    if(open<0&&id===view)scrolled=body.scrollTop
    open=-1;view=id
    back.hidden=foot.hidden=true
    tabs.hidden=false
    heading.textContent=t('Museum of monks and nuns','Museum der Mönche und Nonnen')
    count.textContent=t(`${ways.length} orders, ${number(map.total)} houses on the map`,`${ways.length} Orden, ${number(map.total)} Häuser auf der Karte`)
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===view)
    el.classList.toggle('halls',view==='cards')
    nav.hidden=false
    body.replaceChildren(...views[view][2]())
    body.scrollTop=scrolled
  }
  const museum=museumViews({t,make,press,tone,sign,ways,orders,groups,name,span,visitPage:k=>visitPage(k),showPlan:plan=>{leaving();el.close();visitPlan(plan)}})
  // A hall for each family, with choices for the rule, the way of life and orders of today.
  function cards(){
    const tools=make('div','overviewTools'),grid=make('div','orderHalls'),none=make('p','overviewNone',t('No order fits all choices.','Kein Orden passt zu allen Angaben.'))
    const select=(label,all,list,value,change)=>{
      const box=make('select')
      box.setAttribute('aria-label',label)
      box.append(new Option(all,''),...Object.entries(list).map(([id,names])=>new Option(t(...names),id)))
      box.value=value
      box.onchange=()=>{change(box.value);fill()}
      return box
    }
    const today=Object.assign(make('input'),{type:'checkbox',checked:alive,onchange:()=>{alive=today.checked;fill()}})
    tools.append(select(t('Rule','Regel'),t('Every rule','Alle Regeln'),rules,rule,v=>{rule=v}),select(t('Way of life','Lebensweise'),t('Every way of life','Alle Lebensweisen'),lives,life,v=>{life=v}),
      make('label','',today,t('Still exist','Bestehen noch')))
    function fill(){
      let room=0
      const halls=Object.keys(families).map(family=>{
        const own=listed.filter(k=>orders[k][0]===family&&fits(k)),all=orders.filter(order=>order[0]===family),houses=number(all.reduce((sum,o)=>sum+o[7],0))
        return own.length&&museum.room(++room,family,own,t(...families[family]),t(`${houses} houses on the map`,`${houses} Häuser auf der Karte`))
      }).filter(Boolean)
      grid.replaceChildren(...halls.length?halls.map(h=>h.el):[none])
      plan.draw(halls)
      count.textContent=t(`${listed.filter(fits).length} of ${ways.length} orders`,`${listed.filter(fits).length} von ${ways.length} Orden`)
    }
    fill()
    return [tools,plan.el,grid]
  }
  // A bar for each order from its foundation to its end. Lines lead down from an older order in the year of the new one.
  function tree(){
    const rows=treeRows(orders,ways),place=new Map(rows.map((row,i)=>[row[0],i])),lanes=make('div','treeRows'),lines=[]
    const most=Math.log(1+Math.max(...ways.map((_,k)=>orders[k][7])))
    for(const row of rows){
      if(typeof row==='string'){lanes.append(tone(make('div','treeFamily',sign(row),make('h3','',t(...groups[row].slice(1,3)))),row));continue}
      const [k,depth]=row,[end,sort]=ways[k][3],bar=make('i','treeBar '+(sort===3?'fading':sort===2?'about':'')),b=tone(press('treeRow',()=>visitPage(k),make('span','',name(k)),make('span','lane',bar)),k)
      const from=at(orders[k][3])
      bar.style.cssText=`left:${from}%;width:${at(end||last)-from}%;height:${(4+9*Math.log(1+orders[k][7])/most).toFixed(1)}px`
      b.style.setProperty('--depth',Math.min(depth,3))
      b.setAttribute('aria-label',`${name(k)}, ${span(k)}, ${t(`${number(orders[k][7])} houses`,`${number(orders[k][7])} Häuser`)}`)
      b.dataset.order=k
      lanes.append(b)
      for(const [older,model] of ways[k][1])lines.push([older,k,model])
    }
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox',`0 0 100 ${rows.length}`)
    svg.setAttribute('preserveAspectRatio','none')
    svg.setAttribute('class','treeLines')
    svg.setAttribute('aria-hidden','true')
    svg.innerHTML=lines.map(([a,b,model])=>`<path data-line="${a} ${b}" class="${model?'model':''}" style="--tone:${colours[a]}" vector-effect="non-scaling-stroke" d="M${at(orders[b][3]).toFixed(2)} ${place.get(a)+.5}V${place.get(b)+.5}"/>`).join('')
    // Pointing at an order brings out what it grew from and what grew from it.
    const kin=k=>{
      const found=new Set([k]),up=i=>{for(const [p] of ways[i][1])if(!found.has(p)){found.add(p);up(p)}},down=i=>ways.forEach(([,older],j)=>{if(!found.has(j)&&older.some(([p])=>p===i)){found.add(j);down(j)}})
      up(k)
      const before=new Set(found)
      down(k)
      return {found,line:(a,b)=>before.has(a)&&before.has(b)||!before.has(b)&&found.has(a)&&found.has(b)&&(a===k||!before.has(a))}
    }
    const point=k=>{
      const own=k===undefined?null:kin(+k)
      lanes.classList.toggle('pointed',Boolean(own))
      for(const b of lanes.querySelectorAll('[data-order]'))b.classList.toggle('kin',Boolean(own?.found.has(+b.dataset.order)))
      for(const line of svg.children){const [a,b]=line.dataset.line.split(' ').map(Number);line.classList.toggle('kin',Boolean(own?.line(a,b)))}
    }
    lanes.onpointerover=e=>{if(e.pointerType==='mouse')point(e.target.closest('[data-order]')?.dataset.order)}
    lanes.onpointerleave=()=>point()
    lanes.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))point(e.target.dataset.order)})
    lanes.addEventListener('focusout',()=>point())
    const axis=make('div','treeAxis',make('div','lane',...[400,600,800,1000,1200,1400,1600,1800,2000].map(year=>{const tick=make('span','',String(year));tick.style.left=at(year)+'%';return tick})))
    axis.setAttribute('aria-hidden','true')
    const grid=make('div','treeGrid',...[400,600,800,1000,1200,1400,1600,1800,2000].map(year=>{const tick=make('i');tick.style.left=at(year)+'%';return tick}))
    lanes.append(grid,svg)
    lanes.style.setProperty('--rows',rows.length)
    return [make('p','overviewLead',t('Each bar runs from the foundation of an order to its end. The more houses on the map, the thicker it is. A line leads down from an older order to one that grew from it, a dotted line to one that took it as a model.','Jeder Balken reicht von der Gründung eines Ordens bis zu seinem Ende. Je mehr Häuser die Karte zeigt, desto dicker ist er. Eine Linie führt von einem älteren Orden hinab zu dem, der aus ihm hervorging, eine gepunktete zu einem, der ihn zum Vorbild nahm.')),
      make('div','orderTree',axis,lanes)]
  }
  const chip=k=>{const b=press('orderChip',()=>visitPage(k),sign(k),name(k));return b}
  function table(name,head,rows){
    const el=make('table',name,make('thead','',make('tr','',...head.map(cell=>Object.assign(make('th','',cell),{scope:'col'})))),make('tbody','',...rows.map(([head,...cells])=>make('tr','',Object.assign(make('th','',...head),{scope:'row'}),...cells.map(cell=>make('td','',...[cell].flat()))))))
    return Object.assign(make('div','tableScroll',el),{tabIndex:0})
  }
  // All orders by rule and main task, then the best known ones in a table.
  function differences(){
    const field=(r,l)=>listed.filter(k=>ways[k][4]===r&&ways[k][5][0]===l).map(k=>{
      const b=press('orderDot',()=>visitPage(k),sign(k))
      b.title=name(k)
      b.setAttribute('aria-label',name(k))
      return b
    })
    const grid=table('ruleTable',[t('Rule','Regel'),...Object.values(lives).map(words=>t(...words))],Object.entries(rules).map(([id,[en,de,about,wort]])=>[[make('strong','',t(en,de)),make('small','',t(about,wort))],...Object.keys(lives).map(l=>field(id,l))]))
    const best=main.map(key=>ways.findIndex(way=>way[0]===key))
    const compare=table('mainTable',[t('Order','Orden'),t('Time','Zeit'),t('Rule','Regel'),t('Way of life','Lebensweise'),t('Habit','Ordenskleid'),t('At its height','Zur Blütezeit'),t('On the map','Auf der Karte')],
      best.map(k=>[[chip(k)],span(k),t(...rules[ways[k][4]]),doing(k),ways[k][7]?make('span','habitCell',figure(k),make('span','',t(...ways[k][8]))):'–',ways[k][10]?t(...ways[k][10]):'–',number(orders[k][7])]))
    return [make('h3','overviewHeading',t('Rule and main task','Regel und wichtigste Aufgabe')),make('p','overviewLead',t('Every order stands once, by the rule it follows and the task that comes first. Tap a sign for its name and history.','Jeder Orden steht einmal, nach seiner Regel und der Aufgabe, die an erster Stelle steht. Ein Zeichen antippen zeigt Namen und Geschichte.')),grid,
      make('h3','overviewHeading',t('The best known orders compared','Die bekanntesten Orden im Vergleich')),compare]
  }
  const visitPage=k=>{leaving();page(k)}
  function page(k){
    if(open<0)scrolled=body.scrollTop
    open=k
    const [,older,founder,,ruleId,,who,spec,words,source,size,centuries,places]=ways[k],[,,,,centre,,,houses,[en,de,url]]=orders[k]
    const younger=model=>ways.map((_,i)=>i).filter(i=>ways[i][1].some(([p,sort])=>p===k&&sort===model)),end=until(k),shown=figuresOf(ways[k],orders[k][0]),credit=make('figcaption','')
    const picture=make('div','habitLarge',shown.length?tone(make('div','habitFigure habitPair',...shown.map(([,spec])=>{const one=make('span');one.innerHTML=habit(spec,ways[k][5]);return one})),k):figure(k))
    if(words){
      const said=shown.length?shown.map(([,,text,from])=>[text,from]):[[words,source]]
      credit.append(...said.map(([text,from])=>make('p','',t(...text)+'. ',from?link(from[0],from[1]):link(t('Source','Quelle'),url))))
      if(spec)credit.append(make('small','',t('Drawn for this page after the descriptions, not from real people. What the hands hold stands for the way of life.','Für diese Seite nach den Beschreibungen gezeichnet, keine wirklichen Menschen. Was die Hände halten, steht für die Lebensweise.')))
    }else credit.append(t('The sources used here do not describe a habit.','Die benutzten Quellen beschreiben kein Ordenskleid.'))
    const chips=list=>make('div','orderChips',...list.map(chip)),facts=[
      [t('Founder','Gründung'),t(...founder)],[t('Rule','Regel'),`${t(...rules[ruleId])}. ${t(...rules[ruleId].slice(2))}.`],[t('Way of life','Lebensweise'),doing(k)],[t('Members','Mitglieder'),t(...members[who])],
      centre&&[t('First centre','Erstes Zentrum'),centre],size&&[t('At its height','Zur Blütezeit'),t(...size)],
      end?[t('End','Ende'),end]:ways[k][3][1]===3&&[t('End','Ende'),t('Lost its old form. The sources used here give no year.','Verlor seine alte Form. Die benutzten Quellen nennen kein Jahr.')],
      older.length&&[t('Grew from','Hervorgegangen aus'),chips(older.filter(([,model])=>!model).map(([p])=>p))],older.some(([,model])=>model)&&[t('Modelled on','Nach dem Vorbild'),chips(older.filter(([,model])=>model).map(([p])=>p))],
      [t('Grew into','Daraus entstanden'),chips(younger(0))],[t('Model for','Vorbild für'),chips(younger(1))]
    ].filter(fact=>fact&&!(fact[1] instanceof Element&&!fact[1].children.length))
    const extra=[],dated=centuries.reduce((sum,[,n])=>sum+n,0)
    if(dated>=5){
      const top=Math.max(...centuries.map(([,n])=>n)),from=centuries[0][0],bars=make('div','centuryBars'),many=new Map(centuries)
      for(let c=from;c<=21;c++){
        const n=many.get(c)||0,bar=make('i')
        bar.style.height=n?Math.max(3,n/top*74)+'px':'0'
        bars.append(make('span','',make('b','',n?number(n):''),bar,make('small','',c+(language==='de'?'.':''))))
      }
      bars.setAttribute('role','img')
      bars.setAttribute('aria-label',centuries.map(([c,n])=>t(`century ${c}: ${n}`,`${c}. Jahrhundert: ${n}`)).join(', '))
      extra.push(make('section','',make('h3','',t('Houses founded in each century','Gegründete Häuser nach Jahrhundert')),bars,make('small','overviewNote',t(`${number(dated)} of ${number(houses)} houses on the map have a known year.`,`Bei ${number(dated)} von ${number(houses)} Häusern auf der Karte ist das Jahr bekannt.`)+(from<Math.ceil(orders[k][3]/100)?t(' Some are older than the order and joined it later.',' Manche sind älter als der Orden und schlossen sich ihm später an.'):''))))
    }
    if(places.length>1)extra.push(make('section','',make('h3','',t('Where its houses stand on the map','Wo die Häuser auf der Karte stehen')),make('p','landList',places.map(([code,n])=>`${land(code)} ${number(n)}`).join(' · '))))
    const drawn=museum.plansOf(ways[k][0])
    if(drawn.length)extra.push(make('section','',make('h3','',t('Ground plans','Grundrisse')),make('div','planRow',...drawn.map(plan=>museum.framed(plan)))))
    const solid=museum.solid(drawn)
    if(solid.length)extra.push(make('section','',make('h3','','In 3D'),make('div','planRow',...solid)))
    const best=map.best.filter(item=>item.kind===k)
    if(best.length)extra.push(make('section','',make('h3','',t('Best known houses','Bekannteste Häuser')),make('div','personLinks',...best.map(item=>press('',()=>{leaving();el.close();visit(item)},createElement(MapPin),`${item.place.names[language==='de'?1:0].split(' · ').at(-1)}, ${item.first}`)))))
    const about=tone(make('div','personPage orderPage'),k)
    about.append(...personPage({portrait:[picture,credit],dates:span(k),name:name(k),text:t(en,de),facts,extra,links:[link(t('Source of the history','Quelle der Geschichte'),url)]}))
    body.replaceChildren(about)
    body.scrollTop=0
    tabs.hidden=nav.hidden=true
    el.classList.remove('halls')
    back.hidden=foot.hidden=false
    heading.textContent=''
    count.textContent=t(...groups[orders[k][0]].slice(1,3))
    const place=listed.indexOf(k)
    for(const [b,by] of [[steps[0],-1],[steps[2],1]]){
      b.disabled=!(place+by in listed)
      b.querySelector('span').textContent=place+by in listed?name(listed[place+by]):''
    }
    body.focus({preventScroll:true})
  }
  const step=by=>{const next=listed[listed.indexOf(open)+by];if(next!==undefined)page(next)}
  const shut=detailPage({name:'orders',view:el,open:()=>!back.hidden&&'page',close:()=>choose(view)})
  el.onkeydown=e=>{
    // Escape leads back. Left to the browser, it can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation()
      shut()||goBack()
    }else if(open>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  el.addEventListener('cancel',e=>{e.preventDefault();shut()||goBack()})
  el.addEventListener('close',()=>el.remove())
  // What the way back shows again.
  el.place=()=>{
    const was={view,open,rule,life,alive,scrolled:open<0?body.scrollTop:scrolled,top:body.scrollTop}
    return ()=>openOrders(root,options,was)
  }
  // A view that closed while the data loaded must not lie over the next one.
  if(root.tagName==='DIALOG'&&!root.open)return
  root.querySelector('.ordersOverview')?.close()
  root.append(el)
  if(start.view)({view,rule,life,alive,scrolled}=start)
  else if(views[start])view=start
  open=0
  choose(view)
  el.showModal()
  const first=start.view?start.open:ways.findIndex((way,k)=>way[0]===start||orders[k][1]===start)
  body.scrollTop=scrolled
  if(first>=0)page(first)
  else el.focus()
  if(start.view)body.scrollTop=start.top
}
