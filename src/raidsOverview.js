import {createElement,ChevronLeft,ChevronRight,LayoutGrid,MapPin,Play,Rotate3d,X} from 'lucide'
import {language} from './i18n.js'
import {sureMark} from './certainty.js'
import {personPage} from './personPage.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import {read} from './vectorMap.js'
import {dayText,forces} from './raidsMap.js'
import {planeOf,planePicture,planes} from './planeData.js'
import {className,classes,deadText,middle,raidFigures,ring,rings,round as rounded,shareText,toneOf} from './raidsScale.js'
import './ordersOverview.css'
import './raidsOverview.css'

// The towns of Germany in the bombing war side by side, the bombs month by month, the great raids, the aircraft as models, and a page for each town and aircraft.
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.filter(part=>part||part===0))
  return el
}
const press=(name,run,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:run})
const link=(text,href)=>Object.assign(make('a','',text+' ↗︎'),{href,target:'_blank',rel:'noopener'})
const number=n=>n.toLocaleString(language==='de'?'de':'en')
const round=n=>rounded(n,language==='de')
const tons=n=>t(`${round(n)} tonnes`,`${round(n)} Tonnen`)
const nameOf=c=>c.name||c.names[language==='de'?1:0]
const figure=c=>{const el=make('span','raidFigure');el.innerHTML=c.share===null?'':ring(c.share,c.exact);return el}
const monthName=(m,options)=>new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{timeZone:'UTC',...options}).format(Date.UTC(1940,m,1))

/** Bars for each month, British below and American above. Both are named under the chart. */
function monthChart(months,label,height=150){
  const from=Math.floor(months[0][0]/12)*12,to=64,most=Math.max(...months.map(([,a,b])=>a+b)),known=new Map(months.map(([m,a,b])=>[m,[a,b]]))
  const chart=make('div','raidMonths'),bars=make('div','raidBars'),axis=make('div','raidYears'),key=make('div','raidSides')
  bars.style.height=height+'px'
  for(let m=from;m<to;m++){
    const [a,b]=known.get(m)||[0,0],bar=make('span')
    if(a+b){
      const part=(value,force)=>{const i=make('i');i.style.cssText=`height:${value/most*100}%;background:${forces[force][0]}`;return i}
      bar.append(b?part(b,'A'):'',a?part(a,'B'):'')
      bar.title=`${monthName(m,{month:'long',year:'numeric'})}: ${tons(a+b)} (${t('British','britisch')} ${round(a)}, ${t('American','amerikanisch')} ${round(b)})`
    }
    if(m%12===0)bar.className='january'
    bars.append(bar)
  }
  for(let year=1940+from/12;year<1946;year++){const s=make('span','',String(year));s.style.flex=year===1945?4:12;axis.append(s)}
  for(const [id,en,de] of [['B','British','Britisch'],['A','American','Amerikanisch']]){const s=make('span','',t(en,de));s.style.setProperty('--tone',forces[id][0]);key.append(s)}
  bars.setAttribute('role','img')
  bars.setAttribute('aria-label',label+', '+t(`most in ${monthName(months.find(([,a,b])=>a+b===most)[0],{month:'long',year:'numeric'})} with ${tons(most)}`,`am meisten im ${monthName(months.find(([,a,b])=>a+b===most)[0],{month:'long',year:'numeric'})} mit ${tons(most)}`))
  chart.append(make('small','raidMost',t(`Highest bar: ${tons(most)} in a month`,`Höchster Balken: ${tons(most)} in einem Monat`)),bars,axis,key)
  return chart
}
const homes=c=>c.share===null?t('no comparable figure','keine vergleichbare Angabe'):shareText(c.share,c.exact)
/** The figure on the card of a town on the map. */
export function cityFigure(c,data,open){
  const lines=make('div','',c.share!==null&&make('p','',make('b','',homes(c)),' '+t('of dwellings destroyed','der Wohnungen zerstört')),
    c.inner!==null&&make('p','',make('b','',shareText(c.inner,c.core)),' '+t('in the inner city','in der Innenstadt')))
  return make('div','raidCard',figure(c),lines,press('followRoute',open,t('More on this city','Mehr zu dieser Stadt')))
}

const sorts={
  share:['Most destroyed','Am stärksten zerstört',(a,b)=>middle(b.share,b.exact)-middle(a.share,a.exact)||b.people-a.people],
  bombs:['Most bombs','Meiste Bomben',(a,b)=>b.raf+b.us-a.raf-a.us],
  people:['Largest','Größte',(a,b)=>b.people-a.people],
  name:['By name','Nach Namen',(a,b)=>nameOf(a).localeCompare(nameOf(b),language)]
}
const sizes={100:['Over 100,000 people','Über 100.000 Einwohner'],20:['Over 20,000 people','Über 20.000 Einwohner'],0:['All towns','Alle Städte']}
/** Opens the overview. start is a view, the German name of a town, the id of an aircraft, or what place() kept. */
export async function openRaidsOverview(root,data,options,start='cities'){
  const {cities,raids,months}=data,{visit,play,visitRaid}=options,rated=cities.filter(c=>c.share!==null)
  const el=make('dialog','ordersOverview raidsOverview'),tabs=make('div','overviewTabs'),body=make('div','overviewBody'),foot=make('footer'),heading=make('h2'),total=make('span')
  const backText=make('span'),back=press('overviewBack',()=>{leaving();choose(view)},createElement(LayoutGrid),backText),close=press('icon',()=>{if(shut())return;leaving();el.close()},createElement(X))
  let view='cities',open=null,stage=null,turn=0,sort='share',size='100',scrolled=0
  el.tabIndex=body.tabIndex=-1
  heading.id='raidsTitle'
  el.setAttribute('aria-labelledby',heading.id)
  close.setAttribute('aria-label',t('Close','Schließen'))
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label',t('View','Ansicht'))
  total.setAttribute('role','status')
  const views={cities:['Cities','Städte',grid],months:['Month by month','Monat für Monat',overTime],raids:['Great raids','Große Angriffe',()=>list()],aircraft:['Aircraft','Flugzeuge',()=>hangar()]}
  for(const [id,[en,de]] of Object.entries(views))tabs.append(Object.assign(press('',()=>{leaving();scrolled=0;choose(id)},t(en,de)),{value:id}))
  const steps=[press('',()=>step(-1),createElement(ChevronLeft),make('span')),press('onMap',()=>{leaving();el.close();visit(open)},createElement(MapPin),t('Show on the map','Auf der Karte zeigen')),press('',()=>step(1),make('span'),createElement(ChevronRight))]
  foot.append(...steps)
  el.append(make('div','overviewHead',backButton(),back,heading,total,close),tabs,body,foot)
  const listed=()=>rated.filter(c=>c.people>=+size).sort(sorts[sort][2])
  function choose(id){
    if(!open&&id===view)scrolled=body.scrollTop
    quiet()
    open=null;view=id
    back.hidden=foot.hidden=true
    tabs.hidden=false
    heading.textContent=t('Bombing of Germany','Bombenkrieg über Deutschland')
    total.textContent=''
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.value===view)
    body.replaceChildren(...views[view][2]())
    body.scrollTop=scrolled
  }
  const key=()=>{
    const el=make('div','raidKey')
    for(const [from,colour] of classes){const s=make('span','',className(from));s.style.setProperty('--tone',colour);el.append(s)}
    return el
  }
  function grid(){
    const wall=make('div','raidCities'),select=(label,choices,value,change)=>{
      const box=make('select')
      box.setAttribute('aria-label',label)
      box.append(...Object.entries(choices).map(([id,names])=>new Option(t(...names),id)))
      box.value=value
      box.onchange=()=>{change(box.value);fill()}
      return box
    }
    const fill=()=>{
      const own=listed()
      wall.replaceChildren(...own.map(c=>{
        const b=press('raidCity',()=>visitPage(c),figure(c),make('span','',make('strong','',nameOf(c)),c.inner!==null&&make('span','',t('Inner city ','Innenstadt ')+shareText(c.inner,c.core)),make('span','',tons(c.raf+c.us)+t(' of bombs',' Bomben'))))
        b.style.setProperty('--tone',toneOf(c.exact||c.share))
        return b
      }))
      total.textContent=t(`${own.length} of ${rated.length} towns`,`${own.length} von ${rated.length} Städten`)
    }
    fill()
    return [make('p','overviewLead',t('The ring shows how many of a city’s dwellings were destroyed by the end of the war. In most cities the old centre suffered far more than the outskirts.','Der Ring zeigt, wie viele Wohnungen einer Stadt bis Kriegsende zerstört wurden. In den meisten Städten traf es das alte Zentrum viel schwerer als die Außenviertel.')),key(),
      make('div','overviewTools',select(t('Order','Reihenfolge'),sorts,sort,v=>{sort=v}),select(t('Size','Größe'),sizes,size,v=>{size=v})),wall,
      make('small','overviewNote',t('Figures without a range are exact. The others are known only within ten percent. On the Rhine and in the east part of the damage comes from fighting on the ground.','Zahlen ohne Spanne sind genau. Die anderen sind nur auf zehn Prozent bekannt. Am Rhein und im Osten stammt ein Teil der Schäden aus Kämpfen am Boden.'))]
  }
  const facts=list=>make('div','raidFacts',...list.map(([value,...words])=>make('div','',make('strong','',value),make('span','',t(...words)))))
  function overTime(){
    const sum=months.reduce((all,[,a,b])=>all+a+b,0),late=months.reduce((all,[m,a,b])=>all+(m>=54?a+b:0),0)
    return [make('p','overviewLead',t('In the first years few bombs reached their targets. Most fell when Germany had already lost the war: the last ten months brought more than all the years before.','In den ersten Jahren trafen nur wenige Bomben ihr Ziel. Die meisten fielen, als Deutschland den Krieg schon verloren hatte: Die letzten zehn Monate brachten mehr als alle Jahre davor.')),
      facts([[t('300,000 to 400,000','300.000 bis 400.000'),'civilians killed or even more, by different counts','getötete Zivilisten oder noch mehr, je nach Zählung'],[tons(sum),'of bombs on Germany in the lists of missions','Bomben auf Deutschland in den Einsatzlisten'],[Math.round(late/sum*100)+' %','of them from July 1944 on','davon ab Juli 1944'],[t('13 million','13 Millionen'),'people without a home','Menschen ohne Wohnung'],[t('400 million m³','400 Mio. m³'),'of rubble','Trümmer']]),
      make('h3','overviewHeading',t('Bombs on Germany in each month','Bomben auf Deutschland in jedem Monat')),make('p','raidMarksNote',t('Each circle is a great raid. The more bombs fell, the larger it is. Violet ones were flown by both air forces. Choose one to read about it.','Jeder Kreis ist ein großer Angriff. Je mehr Bomben fielen, desto größer ist er. Violette flogen beide Luftwaffen gemeinsam. Wähle einen, um mehr zu lesen.')),raidMarks(),monthChart(months,t('Bombs on Germany in each month','Bomben auf Deutschland in jedem Monat'),260),
      make('p','raidPlayRow',press('raidPlayButton',()=>{leaving();el.close();play()},createElement(Play),t('Play the air war on the map','Luftkrieg auf der Karte abspielen'))),
      make('p','raidBefore',t('Germany had bombed cities before: Warsaw in 1939, Rotterdam, London and Coventry in 1940. Over 43,500 civilians died in the raids on Britain by May 1941.','Deutschland hatte schon zuvor Städte bombardiert: 1939 Warschau, 1940 Rotterdam, London und Coventry. Bis Mai 1941 starben bei den Angriffen auf Großbritannien über 43.500 Zivilisten.')),
      sources()]
  }
  const sources=()=>make('div','personLinks',link('Hohn, Erdkunde 1990','https://www.erdkunde.uni-bonn.de/article/download/2216/2205/2219'),link(t('National Atlas, volume 5','Nationalatlas, Band 5'),'https://archiv.nationalatlas.de/wp-content/art_pdf/Band5_88-91_archiv.pdf'),
    link('Bode, Europa Regional 1995','https://nbn-resolving.org/urn:nbn:de:0168-ssoar-48554-2'),link('US Strategic Bombing Survey','https://www.anesi.com/ussbs02.htm'),link(t('bpb: end of the bombing war','bpb: Das Ende des Bombenkriegs'),'https://www.bpb.de/shop/zeitschriften/apuz/archiv/537322/das-ende-des-bombenkriegs-ein-militaergeschichtlicher-rueckblick/'),
    link(t('Method and data','Methode und Daten'),'https://github.com/h3pdesign/Orbiseum/blob/main/docs/historical-maps.md#bombing-of-germany'))
  const craftOf=r=>[...r.craft.bombers,...r.craft.escorts].map(planeOf)
  const image=(p,alt='')=>Object.assign(make('img'),{src:planePicture(p.id),alt,loading:'lazy',width:528,height:352})
  const raidRow=(r,named=true)=>{
    const german=language==='de',known=raidFigures(r,german),figures=make('div','raidFigures')
    // The people come first. Where the sources give no number, the row says so.
    if(r.dead)figures.append(make('strong','',deadText(r.dead,german)),make('span','',t('people killed','Tote')))
    else figures.append(make('span','raidUncounted',t('No count of the dead in our sources','Keine Zahl der Toten in unseren Quellen')))
    if(r.tons){const bar=make('i');bar.style.width=Math.max(1.5,r.tons/heaviest*100)+'%';figures.append(make('span','raidWeight',bar))}
    figures.append(make('small','',known.slice(r.dead?1:0).join(' · ')))
    const row=make('li','raidRow',make('time','',dayText(r.day)),make('div','',named?press('raidTown',()=>visitPage(r.town),nameOf(r.town)):'',make('strong','',t(...r.names)),make('p','',t(...r.text)),
      make('div','raidMore',press('',()=>{leaving();el.close();visitRaid(r)},createElement(MapPin),t('On the map','Auf der Karte')),link(r.book,r.url),r.proof&&link(t('Number of dead: ','Zahl der Toten: ')+r.proof[0],r.proof[1]))),
      figures,make('div','raidCraft',...craftOf(r).map(p=>press('',()=>visitPlane(p),image(p),make('span','',p.name)))))
    row.style.setProperty('--tone',forces[r.force][0])
    row.raid=r
    return row
  }
  const heaviest=Math.max(...raids.map(r=>r.tons)),sides=()=>make('div','raidSides',...Object.values(forces).map(([colour,...names])=>{const s=make('span','',t(...names));s.style.setProperty('--tone',colour);return s}))
  /** The great raids as circles over the months in which they fell, on the same scale as the bars below. */
  function raidMarks(){
    const lane=make('div','raidMarks'),columns=Array.from({length:64},()=>make('span'))
    for(const r of raids){
      const day=new Date(Date.UTC(1940,0,1+r.day)),name=`${nameOf(r.town)}, ${dayText(r.day)}: ${t(...r.names)}`
      const b=press('',()=>{leaving();choose('raids');const row=[...body.querySelectorAll('.raidRow')].find(row=>row.raid===r);row.scrollIntoView({block:'center'});row.classList.add('found')},make('i'))
      b.title=name;b.setAttribute('aria-label',name)
      b.style.cssText=`--tone:${forces[r.force][0]};--size:${Math.max(.34,Math.sqrt(r.tons/heaviest))}`
      columns[(day.getUTCFullYear()-1940)*12+day.getUTCMonth()].append(b)
    }
    lane.append(...columns)
    return lane
  }
  // The raids follow the chapters of the theme, each with its own introduction and the bombs of its years.
  function list(){
    const lead=make('p','overviewLead',t('Raids that destroyed a city or changed the course of the air war. The bar shows the weight of the bombs, its colour who came. The numbers of dead are those of the sources named, and most are estimates.','Angriffe, die eine Stadt zerstörten oder den Luftkrieg veränderten. Der Balken zeigt das Gewicht der Bomben, seine Farbe, wer kam. Die Zahlen der Toten stammen aus den genannten Quellen, die meisten sind geschätzt.'))
    const parts=[1940,1942,1943,1944,1945].map((from,i,all)=>{
      const to=(all[i+1]||1946)-1,own=raids.filter(r=>{const year=+dayText(r.day,{year:'numeric'});return year>=from&&year<=to}),sum=months.reduce((n,[m,a,b])=>m>=(from-1940)*12&&m<(to-1939)*12?n+a+b:n,0)
      const title=make('h3'),text=make('p')
      return {from,title,text,el:make('section','raidChapter',make('div','raidIntro',make('span','raidYear',from===to?String(from):from+'–'+String(to).slice(2)),title,text,make('small','',tons(sum)+t(' of bombs on Germany',' Bomben auf Deutschland'))),make('ol','raidList',...own.map(r=>raidRow(r))))}
    })
    Promise.all([read('history/introductions'),import('./introductionTexts.js')]).then(([all])=>{
      for(const {from,title,text} of parts){
        const chapter=all['ĉ'].chapters.find(({years:[lo,hi]})=>from>=lo&&from<=hi)
        title.textContent=t(...chapter.name);text.textContent=t(...chapter.text)
      }
    }).catch(error=>console.warn('The chapters stay without their introductions.',error))
    return [lead,sides(),...parts.map(part=>part.el)]
  }
  const hangar=()=>[make('p','overviewLead',t('The bombers that came, the fighters that escorted them and those that met them. Choose one to turn its model.','Die Bomber, die kamen, die Jäger, die sie begleiteten, und jene, die ihnen entgegenflogen. Wähle ein Flugzeug, um sein Modell zu drehen.')),
    ...[['B','British bombers','Britische Bomber'],['A','American bombers and escorts','Amerikanische Bomber und Begleitjäger'],['D','German fighters and a bomber of the first years','Deutsche Jäger und ein Bomber der ersten Jahre']].flatMap(([side,...names])=>[make('h3','overviewHeading',t(...names)),
      make('div','planeTiles',...planes.filter(p=>p.side===side).map(p=>press('planeTile',()=>visitPlane(p),image(p),make('strong','',p.name),make('small','',t(...p.role)),make('small','',wingspan(p)))))]),
    make('small','overviewNote',t('The shapes are simplified and follow the measures of each type. Paint and letters show a typical aircraft. The swastikas on German tails are left out.','Die Formen sind vereinfacht und folgen den Maßen jedes Typs. Anstrich und Buchstaben zeigen ein typisches Flugzeug. Die Hakenkreuze an deutschen Leitwerken fehlen.'))]
  const metres=n=>n.toLocaleString(language==='de'?'de':'en')+' m',wingspan=p=>t(`${metres(p.span)} span`,`${metres(p.span)} Spannweite`)
  const visitPlane=p=>{leaving();planePage(p)}
  function quiet(){leaveFullScreen();stage?.dispose();stage=null;turn++}
  // What pages of towns and aircraft share. all is the row that the buttons at the foot leaf through.
  function show(what,about){
    quiet()
    if(!open)scrolled=body.scrollTop
    open=what
    body.replaceChildren(about)
    body.scrollTop=0
    tabs.hidden=true
    back.hidden=foot.hidden=false
    backText.textContent=view==='aircraft'?t('All aircraft','Alle Flugzeuge'):view==='raids'?t('Great raids','Große Angriffe'):t('All cities','Alle Städte')
    steps[1].hidden=Boolean(what.id)
    heading.textContent='';total.textContent=t('Bombing of Germany','Bombenkrieg über Deutschland')
    const all=order(),place=all.indexOf(what)
    for(const [b,by] of [[steps[0],-1],[steps[2],1]]){
      b.disabled=!all[place+by]
      b.querySelector('span').textContent=all[place+by]?nameOf(all[place+by]):''
    }
    body.focus({preventScroll:true})
  }
  function planePage(p){
    const flown=raids.filter(r=>craftOf(r).includes(p)),host=make('div','planeStage',image(p,t(`Model of the ${p.name}`,`Modell der ${p.name}`)))
    const hint=make('figcaption','',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer. Close up, two fingers or the right mouse button move it.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen. Aus der Nähe verschieben es zwei Finger oder die rechte Maustaste.'))
    const about=make('div','personPage orderPage planePage')
    hint.hidden=true
    about.append(...personPage({portrait:[host,hint],dates:t(...p.role)+(p.since?t(' · in service from ',' · im Einsatz ab ')+p.since:''),name:p.name,text:t(...p.text),
      facts:[[t('Crew','Besatzung'),String(p.crew)],[t('Wing span','Spannweite'),metres(p.span)],[t('Length','Länge'),metres(p.length)],[t('Engines','Motoren'),t(...p.engine)],p.arms&&[t('Guns','Bewaffnung'),t(...p.arms)],
        p.bombs&&[t('Bombs','Bomben'),t('up to ','bis ')+number(p.bombs)+' kg'],p.speed&&[t('Top speed','Höchstgeschwindigkeit'),t('about ','etwa ')+number(p.speed)+' km/h'],p.range&&[t('Range','Reichweite'),t('about ','etwa ')+number(p.range)+' km'],p.built&&[t('Built','Gebaut'),t(...p.built)]].filter(Boolean),
      extra:[flown.length&&make('section','',make('h3','',t('Great raids of its time','Große Angriffe seiner Zeit')),make('div','planeRaids',...flown.map(r=>press('',()=>visitPage(r.town),make('strong','',nameOf(r.town)),make('small','',dayText(r.day,{month:'short',year:'numeric'}))))),
        p.side==='B'&&make('small','planeNote',t('The lists of missions do not tell the British types apart. This shows the raids of the months in which it flew with the heavy bombers.','Die Einsatzlisten unterscheiden die britischen Typen nicht. Gezeigt sind die Angriffe der Monate, in denen das Flugzeug dabei war.')))].filter(Boolean),
      links:p.links.map(([name,url])=>link(Array.isArray(name)?t(...name):name,url))}))
    show(p,about)
    const own=turn
    import('./airRegister.js').then(({planeSure})=>about.querySelector('h2').after(sureMark(...planeSure(p.id))))
    Promise.all([import('./modelTools.js'),import('./motors.js'),import('./planeStage.js'),import('./planeModel.js')]).then(([{modelTools},{motorOf},{planeStage},{buildPlane}])=>{
      if(own!==turn||!host.isConnected)return
      stage=planeStage(host,buildPlane(p.id),{title:p.name,sub:`${t(...p.role)} · ${metres(p.span)}`,label:t(`Model of the ${p.name}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell der ${p.name}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.`)})
      host.append(modelTools(stage,{id:'air-'+p.id,drive:motorOf('air-'+p.id),full:fullScreenButton(host)}));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
  }
  const visitPage=c=>{leaving();page(c)}
  function page(c){
    const own=raids.filter(r=>r.town===c),share=c.share===null?null:shareText(c.share,c.exact)
    const both=share&&c.inner!==null,twin=make('span','raidFigure')
    if(both)twin.innerHTML=rings(c.share,c.exact,c.inner,c.core)
    const about=make('div','personPage orderPage raidPage')
    about.style.setProperty('--tone',c.share===null?'#6d6a66':toneOf(c.exact||c.share))
    about.append(...personPage({portrait:[both?twin:figure(c),make('figcaption','',both?t('Dwellings destroyed by the end of the war. Outer ring: the whole city. Inner ring: the inner city.','Bis Kriegsende zerstörte Wohnungen. Äußerer Ring: die ganze Stadt. Innerer Ring: die Innenstadt.'):share?t('Dwellings destroyed by the end of the war','Bis Kriegsende zerstörte Wohnungen'):t('No figure that can be compared with other cities.','Keine Angabe, die sich mit anderen Städten vergleichen lässt.'))],
      dates:'1940–1945',name:nameOf(c),text:[],
      facts:[[t('Whole city','Ganze Stadt'),homes(c)],c.inner!==null&&[t('Inner city','Innenstadt'),shareText(c.inner,c.core)],c.people&&[t('People in 1939','Einwohner 1939'),t('about ','etwa ')+number(c.people*1000)],
        // The lists of missions lack part of the raids that show no tonnes.
        [t('Bombs','Bomben'),(own.some(r=>!r.tons)?t('at least ','mindestens '):t('about ','etwa '))+tons(c.raf+c.us)],[t('British','Britisch'),tons(c.raf)],[t('American','Amerikanisch'),tons(c.us)],[t('Days with raids','Tage mit Angriffen'),number(c.raids)+t(' with 20 tonnes or more',' mit 20 Tonnen oder mehr')]].filter(Boolean),
      extra:[c.months.length&&make('section','',make('h3','',t('Bombs in each month','Bomben in jedem Monat')),monthChart(c.months,t('Bombs in each month','Bomben in jedem Monat'))),
        own.length&&make('section','',make('h3','',t('Great raids','Große Angriffe')),make('ol','raidList',...own.map(r=>raidRow(r,false))))].filter(Boolean),
      links:[...sources().children]}))
    show(c,about)
  }
  // Leafing follows the list of the cards. A town that is not on it opens the list of all.
  const order=()=>{if(open?.id)return planes;const own=listed();return own.includes(open)?own:[...cities].sort(sorts.name[2])}
  const step=by=>{const all=order(),next=all[all.indexOf(open)+by];if(next)(next.id?planePage:page)(next)}
  const shut=detailPage({name:'raids',view:el,open:()=>!back.hidden&&'page',close:()=>choose(view)})
  el.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()||goBack()}
    else if(open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  el.addEventListener('cancel',e=>{e.preventDefault();shut()||goBack()})
  el.addEventListener('close',()=>{quiet();el.remove()})
  // What the way back shows again.
  el.place=()=>{
    const was={view,open:open?.id||open?.names?.[1],sort,size,scrolled:open?scrolled:body.scrollTop,top:body.scrollTop}
    return ()=>openRaidsOverview(root,data,options,was)
  }
  if(root.tagName==='DIALOG'&&!root.open)return
  root.querySelector('.ordersOverview')?.remove()
  root.append(el)
  if(start.view)({view,sort,size,scrolled}=start)
  else if(views[start])view=start
  else if(planeOf(start))view='aircraft'
  choose(view)
  el.showModal()
  const wanted=start.view?start.open:start,craft=planeOf(wanted),first=cities.find(c=>c.names[1]===wanted)
  body.scrollTop=scrolled
  if(craft)planePage(craft)
  else if(first)page(first)
  else el.focus()
  if(start.view)body.scrollTop=start.top
}
