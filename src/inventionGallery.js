import {sharper} from './sharper.js'
import {drawingId,technicalId,engineId,study} from './inventions/catalogue.js'
import {modelSound} from './modelSound.js'
import {enlargeable} from './enlarge.js'
import {placeLabel} from './placeLabel.js'
import {createElement,ChevronLeft,ChevronRight,FlaskConical,Landmark,Map as MapIcon,MapPin,Play,Pointer,Square,Rotate3d,X} from 'lucide'
import './inventionGallery.css'
import {fetch} from './files.js'
import {exhibit,hall,hallPlan,keyFacts,museumNav} from './museum.js'
import {exhibits} from './exhibits.js'
import {fairHalls,halls,machineWalls} from './halls.js'
import {personPage} from './personPage.js'
import {platesOf} from './plates.js'
import {livesOfInventors} from './details.js'
import {backButton,goBack,leaving} from './trail.js'
import {detailPage} from './closeDetail.js'
import {growInto} from './grow.js'
import {languageButton,onLanguage} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {enginePage,running,specialItems,specialPage} from './specials.js'
import {engines} from './engines/list.js'
import {links,openLink} from './links.js'
import {sectionTabs} from './sections.js'

// Joins the events with public/inventions/browse.json by year and English title, and with the photographs, original drawings,
// models and running machines of the same invention. The page shows the sharp drawing, not its WebP copy.
function withPictures(rows,inventions,photos,normalize){
  const known=new Map(rows.filter(r=>r[2].includes('9')).map(row=>[row[0]+row[9],row])),working=new Map(engines.map(e=>[e.event,e]))
  return inventions.flatMap(([year,name,file,subject,names])=>{
    const row=known.get(year+name),key=year+' '+name
    return row?[{row,subject,drawing:file,photo:photos[key],model:exhibits[key]||study(drawingId(year,name,file)),machine:working.get(year+name),names:[row[9],row[10]],words:row.text+' '+normalize(names+' '+(working.get(year+name)?.words||'')),src:'./inventions/'+(/^us\d/.test(file)?file:file.replace('.webp','.svg'))}]:[]
  })
}
const json=name=>fetch('./'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(name);return r.json()})
const commons=file=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
// Titles of the four walls, and what stands beside their number.
const walls={
  inventions:['Inventions','Erfindungen','inventions','Erfindungen','invention','Erfindung'],
  inventors:['Inventors','Erfinder','inventors and industrialists','Erfinder und Industrielle'],
  fairs:['World’s fairs','Weltausstellungen','world’s fairs','Weltausstellungen'],
  specials:['Machines','Maschinen','machines','Maschinen']
}
// What stands in the entrance hall.
const entrance=['1450 Gutenberg’s printing workshop','1800 Volta describes the electric battery','1825 Stockton and Darlington Railway opens',"1876 Bell's telephone",'1877 Phonograph',"1879 Edison's light bulb",'1886 Benz presents a motor car',"1903 Wright brothers' powered flight"]
// A museum with four wings: the inventions in halls by subject, the inventors as portraits, the world's fairs, and the machines
// with their technical drawings. In a hall models stand on plinths, the most important inventions hang on the wall and the rest
// lies in drawers by period. A search shows what it finds, hall by hall. An exhibit opens large, with its text and model, and
// leads to the next and to exhibits of the other wings. The look of halls and labels is that of src/museum.js.
export function inventionGallery(host,{records,t,make,title,date,place,line,normalize,note,show,person}){
  const el=make('dialog')
  el.className='inventionGallery'
  el.tabIndex=-1
  el.innerHTML=`<header><button data-all></button><h2></h2><span role="status"></span><button data-close></button></header>
    <div class="galleryTools"><div class="campaigns galleryTabs" role="group"></div><input type="search"><div class="campaigns" role="group"></div></div>
    <div class="galleryWall"></div>
    <div class="galleryOne placeBody" tabindex="-1" hidden><section></section></div>
    <footer hidden><button data-by="-1"></button><button data-map></button><button data-by="1"></button></footer>`
  host.append(el)
  // The site's name and tabs, as every view has them. The Mac app has its own toolbar.
  const bar=el.querySelector('header'),brand=host.querySelector('.brand')
  bar.prepend(backButton(),...brand?[brand.cloneNode(true),sectionTabs(id=>id==='history'&&!host.classList.contains('pageOnly')?q('[data-close]').click():openLink(links[id]))]:[])
  const q=s=>el.querySelector(s),wall=q('.galleryWall'),one=q('.galleryOne'),foot=q('footer'),search=q('input'),tabs=q('.galleryTabs'),chips=q('.galleryTabs~.campaigns'),status=q('[role=status]')
  if(brand){musicButton(bar);languageButton(bar)}
  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  let nav=museumNav('inventions')
  bar.after(nav)
  wall.before(plan.el)
  let rows,wallOf='inventions',items,rooms,periods,found=[],current=null,period=null,language=null,ready={},top=0,sections=new Map(),stage=null
  const count=n=>n.toLocaleString(t('en','de')),inPeriod=(row,p)=>row[0]>=(p[0]??-Infinity)&&row[0]<=(p[1]??Infinity)
  // A picture behind glass. Its sides follow the picture, all pictures cover about the same area.
  function framed(src,w,h,kind='',area=38000){
    const box=make('span'),img=Object.assign(new Image(),{loading:'lazy',decoding:'async',alt:'',src}),k=Math.min(Math.sqrt(area/w/h),290/w,250/h)
    box.className='framed '+kind
    box.style.cssText=`--w:${Math.round(w*k)};--h:${Math.round(h*k)}`
    if(src)box.append(img)
    return box
  }
  function thing(item,small){
    if(small)return framed(item.src,240,150,'paper',13000)
    if(item.photo)return framed('./'+item.photo[0],item.photo[1],item.photo[2],/plates/.test(item.photo[0])?'paper':'')
    if(item.machine||item.engine)return framed((item.machine||item.engine).picture,3,2,'screen',42000)
    if(item.person)return framed(item.src||'',4,5,item.src?'portrait':'portrait blank',24000)
    if(item.first)return framed(item.src||'',3,2,item.src?'':'blank',42000)
    return framed(item.src,240,150,'paper',item.row[4]===2?42000:26000)
  }
  function shown(item,small){
    const b=exhibit({thing:thing(item,small),label:[t(...item.names),item.about?item.about():date(item.row)+' · '+place(item.row)],open:()=>{leaving();open(item)}})
    if(item.machine||item.engine){const sign=make('i');sign.append(createElement(Play));b.querySelector('.framed')?.append(sign)}
    return b
  }
  function stands(item){
    const b=exhibit({thing:Object.assign(new Image(),{loading:'lazy',decoding:'async',alt:'',width:528,height:352,src:item.model.picture}),label:[t(...item.names),date(item.row)+' · '+place(item.row)],open:()=>{leaving();open(item)}}),sign=make('small')
    sign.append(...item.model.used?[createElement(Pointer),t('Try it','Ausprobieren')]:[createElement(Rotate3d),t('3D model','3D-Modell')])
    b.lastChild.append(sign)
    b.classList.add('turns')
    return b
  }
  // Drawers of a cabinet, one for each period. The cards are drawn when a drawer is pulled out.
  function cabinet(rest){
    const el=make('div')
    el.className='cabinet'
    for(const p of periods){
      const cards=rest.filter(item=>inPeriod(item.row,p))
      if(!cards.length)continue
      const drawer=make('details'),label=make('summary'),name=make('span'),inside=make('div')
      name.append(make('strong',t(p[2],p[3])),make('small',count(cards.length)))
      label.append(name)
      drawer.append(label,inside)
      drawer.ontoggle=()=>{if(drawer.open&&!inside.childElementCount)inside.append(...cards.map(item=>item.model?stands(item):shown(item,true)))}
      el.append(drawer)
    }
    return el
  }
  // Keep the original working exhibits and a selection of distinct studies on display. The drawers retain every entry.
  function choose(list){
    const standing=list.filter(item=>item.model&&!item.model.id),seen=new Set()
    const samples=list.filter(item=>item.model?.id).sort((a,b)=>b.row[4]-a.row[4]||a.row[0]-b.row[0])
      .filter(item=>!seen.has(item.model.id)&&seen.add(item.model.id)).slice(0,12)
    standing.push(...samples)
    standing.sort((a,b)=>a.row[0]-b.row[0])
    const out=new Set(standing)
    return {standing,hanging:[],rest:list.filter(item=>!out.has(item))}
  }
  const many=n=>count(n)+' '+t(...walls[wallOf].slice(n===1?4:2))
  // Draws the halls with what the search and the period leave.
  function draw(){
    const words=normalize(search.value.trim()),terms=words.split(/\s+/),inventions=wallOf==='inventions',all=!words&&!period
    found=items.filter(({row,words})=>(!period||inPeriod(row,period))&&terms.every(w=>words.includes(w)))
    status.textContent=many(found.length)
    sections=new Map()
    const drawn=[]
    if(inventions&&all){
      const el=hall({title:t('Museum of inventions','Museum der Erfindungen'),dates:t(`${count(items.length)} inventions in ${rooms.length} halls, from 8500 BCE to today`,`${count(items.length)} Erfindungen in ${rooms.length} Sälen, von 8500 v. Chr. bis heute`),wall:'#17443b',
        text:t('Walk through the halls or jump to one with the plan above. Models on plinths can be turned, machines with a play sign run, and the drawers hold everything else, sorted by time.','Gehen Sie durch die Säle oder springen Sie mit dem Plan oben in einen. Modelle auf Sockeln lassen sich drehen, Maschinen mit Startzeichen laufen, und in den Schubladen liegt alles Übrige, nach Zeit geordnet.'),
        standing:entrance.map(key=>items.find(({row})=>row[0]+' '+row[9]===key)).filter(Boolean).map(stands)})
      el.classList.add('entrance')
      drawn.push({el,number:'·',title:t('Entrance','Eingang'),wall:'#17443b'})
    }
    rooms.forEach(room=>{
      const list=found.filter(item=>item.subject===room.id)
      if(!list.length)return
      const years=list.map(item=>item.row[0]),{standing,hanging,rest}=inventions&&all?choose(list):{standing:list.filter(item=>item.model),hanging:list.filter(item=>!item.model),rest:[]}
      const el=hall({number:room.number,title:t(...room.title),wall:room.wall,text:all&&room.text&&t(...room.text),
        dates:many(list.length)+(room.dates===false?'':' · '+(Math.min(...years)===Math.max(...years)?fmt(years[0]):fmt(Math.min(...years))+' – '+fmt(Math.max(...years)))),
        hanging:hanging.map(item=>shown(item,inventions&&!all)),standing:standing.map(stands)})
      if(rest.length)el.append(cabinet(rest))
      sections.set(room.id,el)
      drawn.push({el,number:room.number,title:t(...room.title),wall:room.wall})
    })
    wall.className='galleryWall '+wallOf
    wall.replaceChildren(...drawn.length?drawn.map(d=>d.el):[make('p',t('Nothing found. Try another word or period.','Nichts gefunden. Versuchen Sie ein anderes Wort oder einen anderen Zeitraum.'))])
    plan.el.hidden=!drawn.length
    plan.draw(drawn.length<2?[]:drawn)
  }
  const fmt=year=>year<0?t(-year+' BCE',-year+' v. Chr.'):String(year)
  function labels(){
    q('h2').textContent=t(...walls[wallOf])
    const next=museumNav('inventions')
    nav.replaceWith(next)
    nav=next
    tabs.setAttribute('aria-label',t('Wings of the museum','Flügel des Museums'))
    tabs.replaceChildren(...Object.entries(walls).map(([id,name])=>{
      const b=make('button',t(...name))
      b.setAttribute('aria-pressed',id===wallOf)
      b.onclick=()=>{leaving();enter(id).then(overview).catch(console.error)}
      return b
    }))
    search.placeholder=t('Search','Suchen')
    search.setAttribute('aria-label',t('Invention, person or place','Erfindung, Person oder Ort'))
    chips.hidden=!periods.length
    chips.setAttribute('aria-label',t('Period','Zeitraum'))
    chips.replaceChildren(...[null,...periods].map(p=>{
      const b=make('button',p?t(p[2],p[3]):t('All years','Alle Jahre'))
      b.setAttribute('aria-pressed',p===period)
      b.onclick=()=>{
        period=p
        for(const other of chips.children)other.setAttribute('aria-pressed',other===b)
        draw()
        wall.scrollTop=0
      }
      return b
    }))
    q('[data-map]').replaceChildren(createElement(MapPin),t('Show on the map','Auf der Karte zeigen'))
    q('[data-by="-1"]').replaceChildren(createElement(ChevronLeft),t('Previous','Zurück'))
    q('[data-by="1"]').replaceChildren(t('Next','Weiter'),createElement(ChevronRight))
    q('[data-close]').replaceChildren(createElement(X))
    q('[data-close]').setAttribute('aria-label',t('Close','Schließen'))
    draw()
  }
  // The inventors with their life, and the fairs with their events. scripts/inventors.py builds both.
  const load={
    async inventions(){
      const [data,museum]=await Promise.all([json('inventions/browse'),json('inventions/museum')]),names=new Map(data.subjects.map(([id,...title])=>[id,title])),way=Object.keys(halls)
      return {museum,rooms:way.map((id,i)=>({id,number:i+1,title:names.get(id),wall:halls[id][0],text:halls[id].slice(1)})),periods:data.periods,
        items:withPictures(rows,data.inventions,museum.pictures,normalize).sort((a,b)=>way.indexOf(a.subject)-way.indexOf(b.subject)||a.row[0]-b.row[0])}
    },
    async inventors(){
      ready.inventions??=await load.inventions()
      const data=await json('inventors/map'),list=data.people.map((p,i)=>({row:[p[6]],i,person:p,subject:String(p[1]),names:p.slice(4,6),
        about:()=>p[6]+'–'+p[7]+' · '+t(...data.groups[p[1]].slice(1)),
        src:data.pictures[p[0]]&&'./art/people/'+p[0]+'.webp',
        words:normalize([...p.slice(4,10),...data.works.filter(w=>w[9].includes(i)).flatMap(w=>w.slice(7,9)),...p[10].flatMap(([at])=>data.places[at].slice(2))].join(' '))}))
      return {data,rooms:data.groups.map(([wall,...title],i)=>({id:String(i),number:i+1,title,wall:'#'+[1,3,5].map(i=>Math.round(parseInt(wall.slice(i,i+2),16)*.6+16).toString(16)).join(''),dates:false})),periods:[],items:list.sort((a,b)=>a.subject-b.subject)}
    },
    async fairs(){
      const known=new Map(rows.map(row=>[row[0]+row[9],row]))
      return {rooms:fairHalls.map(([from,to,wall,en,de,...text],i)=>({id:String(from),number:i+1,title:[en,de],wall,text})),periods:[],items:(await json('inventors/fairs')).flatMap(([year,name,en,de,first,last,millions,picture])=>{
        const row=known.get(year+name)
        return row?[{row,subject:String(fairHalls.findLast(([from])=>year>=from)[0]),names:[en,de],first,last,millions,picture,src:picture&&'./inventors/'+picture[0]+'.webp',words:row.text+' '+normalize(en+' '+de),
          about:()=>millions?t(millions+' million visits',String(millions).replace('.',',')+' Mio. Besuche'):place(row)}]:[]
      })}
    },
    async specials(){
      const data=await json('specials/specials')
      return {data,rooms:[running,...data].map(([id,,en,de,...text],i)=>({id,number:i+1,title:[en,de],wall:machineWalls[id],text:text.slice(0,2)})),periods:[],items:specialItems(data,new Map(rows.map(row=>[row[0]+row[9],row])),normalize,date).map(item=>({...item,model:study(item.engine?engineId(item.engine.id):technicalId(item.special.file))}))}
    }
  }
  async function enter(id){
    rows??=await records()
    const next=ready[id]??=await load[id]()
    if(items===next.items)return
    wallOf=id
    ;({items,rooms,periods}=next)
    period=null
    search.value=''
    labels()
    top=0
  }
  const link=(text,href)=>Object.assign(make('a',text),{href,target:'_blank',rel:'noopener'})
  function figure(src,credit,name,large){
    const [file,author,licence,address]=credit,box=make('figure'),words=make('figcaption'),img=Object.assign(new Image(),{alt:name,src})
    if(large)sharper(img,'./inventors/large/'+large+'.avif')
    enlargeable(img)
    box.className='inventionDrawing galleryPhoto'
    words.append(author?author+' · ':'',link(licence==='Public domain'?t(licence,'Gemeinfrei'):licence,address||commons(file)),' · ',link('Wikimedia Commons ↗︎',commons(file)))
    box.append(img,words)
    return box
  }
  // Leads to an item of any wall, or shows an event without a picture on the map.
  async function follow(id,find,row){
    if(row&&!row[2].includes(id==='inventions'?'9':'ŷ'))return show(row)
    leaving()
    await enter(id)
    const item=items.find(find)
    if(!item)return row&&show(row)
    open(item)
  }
  const followRow=row=>follow(row[2].includes('9')?'inventions':'fairs',item=>item.row===row,row)
  // The page of a person, laid out by personPage as those of artists and musicians, with the original drawings of the inventions.
  async function life(section,{i,person:[key,group,,,en,de,born,died,english,german,homes]}){
    const {data}=ready.inventors,name=t(en,de),known=new Map(rows.map(row=>[row[0]+row[9],row])),drawings=new Map(ready.inventions.items.map(item=>[item.row,item.src]))
    const mine=data.meetings.filter(m=>m[1].includes(i)),events=mine.filter(m=>known.has(m[0]+m[4])),others=mine.filter(m=>!known.has(m[0]+m[4]))
    const [lives,...drawn]=await Promise.all([livesOfInventors(),...events.map(m=>platesOf(m[0],m[4]))]),plates=drawn.flat()
    if(!section.isConnected)return
    const button=(words,icon,act)=>{
      const b=make('button')
      b.append(createElement(icon),words)
      b.onclick=act
      return b
    }
    const part=(head,className,children)=>{
      if(!children.length)return
      const box=make('section')
      box.className=className
      box.append(make('h3',head),...children)
      return box
    }
    section.className='personPage lifePage'
    section.append(...personPage({
      portrait:data.pictures[key]?[...figure('./art/people/'+key+'.webp',data.pictures[key],name,data.large.includes(key)&&key).childNodes]:[make('small',t('No portrait with a clear licence was found.','Kein Bildnis mit klarer Lizenz gefunden.'))],
      dates:born+' – '+died,name,text:[[english,german],lives[key]].filter(Boolean).map(text=>t(...text)),
      facts:[[t('Field','Gebiet'),t(...data.groups[group].slice(1))],...homes.length?[[t('Stations','Stationen'),...homes.map(([at,a,b])=>make('div',t(...data.places[at].slice(2))+' · '+(a===b?a:a+'–'+b)))]]:[]],
      heading:t('Inventions and events','Erfindungen und Ereignisse'),
      works:events.map(m=>{
        const row=known.get(m[0]+m[4]),drawn=drawings.get(row)
        return {year:m[0],title:t(m[4],m[5]),text:t(m[6],m[7]),image:drawn&&Object.assign(new Image(),{loading:'lazy',alt:'',src:drawn}),open:drawn?()=>followRow(row):()=>show(row),
          links:[drawn?button(t('About the invention','Zur Erfindung'),ChevronRight,()=>followRow(row)):button(t('Show on the map','Auf der Karte zeigen'),MapPin,()=>show(row))]}
      }),
      extra:[
        part(t('Original drawings','Originalzeichnungen'),'lifeDrawings',plates),
        part(t('Workshops, works and laboratories','Werkstätten, Werke und Labore'),'lifeWorks',data.works.filter(w=>w[9].includes(i)).map(w=>{
          const box=make('div'),b=button(t('Show on the map','Auf der Karte zeigen'),MapPin,()=>person(key,w)),links=make('div')
          links.className='personLinks'
          links.append(b)
          box.append(make('strong',t(w[7],w[8])),make('small',w[2]+(w[3]?'–'+w[3]:' –')),make('p',t(w[10],w[11])),links)
          return box
        })),
        part(t('Linked with','Verbunden mit'),'lifeLinks',others.map(m=>{
          const other=data.people[m[1].find(n=>n!==i)],b=make('button'),words=make('span'),src=data.pictures[other[0]]
          words.append(make('strong',t(other[4],other[5])),make('small',placeLabel(t(m[4],m[5]))+' · '+m[0]),make('small',t(m[6],m[7])))
          b.append(src?Object.assign(new Image(),{loading:'lazy',alt:'',src:'./art/people/'+other[0]+'.webp'}):make('i'),words)
          b.onclick=()=>follow('inventors',item=>item.person===other)
          return b
        })),
        part(t('Sources','Quellen'),'lifeSources',data.sources[key].map(([words,url])=>url?link(words+' ↗︎',url):make('small',words)))
      ]
    }))
  }
  async function fair(section,item){
    await note(section,item.row,followRow)
    if(!section.isConnected)return
    const day=value=>new Date(value+'T12:00').toLocaleDateString(t('en-GB','de-DE'),{day:'numeric',month:'long',year:'numeric'})
    section.querySelector('h2').after(make('small',day(item.first)+' – '+day(item.last)+(item.millions?' · '+item.about():'')))
    if(item.picture)section.querySelector('p').before(figure(item.src,item.picture.slice(1),t(...item.names),item.picture[5]&&item.picture[0]))
  }
  /** What moves a vehicle, ship or missile, as in the register. */
  async function engineOf({tools,ship}){
    const {driveOf,motorOf}=await import('./motors.js')
    if(ship){const [list,details]=await Promise.all([json('ships/index'),json('ships/details')]);return driveOf(list.find(s=>s.id===ship),{...details.classes[details.ships[ship].as],...details.ships[ship]})}
    if(/^(car|rail|air)-/.test(tools))return motorOf(tools)
    const row=(await import('./land/register.js')).landModels.find(s=>s.id===tools)
    return row&&driveOf(row)
  }
  // The model of an invention on its stand. The picture stays until the model stands, and for good where there is no WebGL.
  async function turn(box,item){
    const {model,row}=item,name=t(...item.names),small=innerWidth<=900,still=box.firstChild,grown=growInto(box,'contain')
    const label=t(`Model: ${name}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${name}. Mit den Pfeiltasten drehen, mit Plus und Minus näher heran oder weiter weg, mit Umschalt und Pfeiltasten verschieben.`)
    try{
      let made
      await grown
      const drive=model.tools&&await engineOf(model),stand=()=>({title:name,sub:date(row),year:row[0],label,...drive?.arms&&{arms:drive.arms}})
      if(model.ship){
        const [{shipStage},details]=await Promise.all([import('./shipStage.js'),json('ships/details')])
        if(current!==item||!box.isConnected)return
        const own=details.ships[model.ship];made=shipStage(box,own.model,{...stand(),arms:{weapons:details.arms[own.arms]?.w,count:own.guns}})
        made.view(28,9,1)
      }else{
        const [{planeStage},built]=await Promise.all([import('./planeStage.js'),model.build()])
        if(current!==item||!box.isConnected)return built.dispose()
        // Most machines can be used, with controls below the model. The others only move.
        const use=built.use&&await import('./inventions/use.js'),bench=use?.bench(box,label)
        if(current!==item||!box.isConnected){bench?.dispose();return built.dispose()}
        made=planeStage(bench?.screen||box,built,stand())
        made.view(...built.look||[34,small?12:14,1.02])
        if(bench){
          use.start(bench,built,made)
          const {dispose}=made
          made.dispose=()=>{bench.dispose();dispose()}
        }else if(built.run&&built.motion&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
          const b=make('button'),say=on=>{b.replaceChildren(createElement(on?Square:Play),t(...on?['Stop','Anhalten']:built.motion));b.setAttribute('aria-pressed',on)}
          let on=false
          say(on)
          b.className='setGoing'
          b.onclick=()=>{on=!on;made.drive(on);say(on)}
          box.append(b)
        }
      }
      if(model.tools||model.ship){
        const {modelTools}=await import('./modelTools.js')
        if(current!==item||!box.isConnected)return made.dispose()
        box.append(modelTools(made,{id:model.ship||model.tools,drive,guns:true}))
      }
      stage=made
      box.classList.add('ready')
    }catch(e){
      console.warn(e)
      box.classList.remove('inUse')
      box.replaceChildren(still)
    }
  }
  // Keep the source alongside the turnable model. Reopening the model
  // disposes a machine that was running in the previous view.
  function displayModel(show,item){
    const box=make('div'),menu=make('div'),image=make('div')
    box.className='onStand'
    image.className='studySource'
    menu.className='studyMenu'
    image.hidden=true
    box.append(Object.assign(new Image(),{alt:t(...item.names),src:item.model.picture}))
    show.append(box,image,menu)
    const options=[]
    function choice(name,action){
      const b=make('button',name)
      b.type='button'
      b.onclick=()=>{
        if(action===true)return open(item,true)
        for(const other of options)other.setAttribute('aria-pressed',String(other===b))
        box.hidden=!!action
        image.hidden=!action
        show.classList.toggle('archiveView',!!item.photo&&action==='./'+item.photo[0])
        if(action){
          image.replaceChildren(Object.assign(new Image(),{src:action,alt:t(...item.names)}))
          enlargeable(image.firstChild)
        }
      }
      if(action!==true){
        options.push(b)
        b.setAttribute('aria-pressed',String(!action))
      }
      menu.append(b)
    }
    choice(t('3D model','3D-Modell'),null)
    choice(item.engine?t('Working drawing','Animation'):t('2D drawing','2D-Zeichnung'),item.special?true:item.src)
    if(item.photo)choice(t('Archive image','Archivbild'),'./'+item.photo[0])
    turn(box,item)
  }
  async function invention(show,section,item){
    const {photo,model,machine}=item,room=rooms.find(r=>r.id===item.subject)
    show.style.setProperty('--wall',room.wall)
    displayModel(show,item)
    if(photo?.[3]){
      const licences=ready.inventions.museum.licences,words=make('p'),[file,,,original,author,licence]=photo
      words.className='showCredit'
      words.append(link(original.replace(/\.\w+$/,''),commons(original.replaceAll(' ','_'))),author?' · '+author:'',' · ',licences[licence][1]?link(licences[licence][0],licences[licence][1]):t('Public domain','Gemeinfrei'))
      show.querySelector('.studySource').after(words)
    }
    await note(section,item.row,followRow)
    if(!section.isConnected)return
    section.querySelector(':scope>h2')?.after(keyFacts([t('When','Wann'),date(item.row)],[t('Where','Wo'),place(item.row)],[t('Field','Gebiet'),t(...room.title)]))
    section.querySelector(':scope>small:first-child')?.remove()
    // The drawing is available at full size in the model controls.
    const drawn=section.querySelector(':scope>.inventionDrawing')
    if(drawn)drawn.remove()
    const plate=section.querySelector(':scope>.technicalDrawing')
    if(plate){
      const details=make('details')
      plate.before(details)
      details.append(make('summary',t('Technical drawing','Technische Zeichnung')),plate)
    }
    // An experiment of the science museum that belongs to it, such as a cipher machine to type on
    const lab=(await import('./scienceLabs.js')).labOf(item.row[0]+' '+item.row[9])
    if(!section.isConnected)return
    if(model||lab){
      const links=make('div'),opens=(href,icon,words)=>{
        const a=Object.assign(make('a'),{href})
        a.append(createElement(icon),words)
        a.onclick=e=>{e.preventDefault();leaving();openLink(href)}
        return a
      }
      links.className='battleLinks'
      // These exhibits have no sound of their own when operated.
      if(['leo-spindle','leo-weather','microscope','telescope','reflector','fakhri','bicycle','highwheel'].includes(model?.own))links.append(modelSound('machine',model.own))
      if(machine){
        const run=make('button',t('Working drawing','Animation'))
        run.onclick=()=>follow('specials',other=>other.engine===machine)
        links.append(run)
      }
      if(lab)links.append(opens('#science?lab='+lab.id,FlaskConical,t('Try it: ','Ausprobieren: ')+t(...lab.title)))
      if(model?.own)links.append(Object.assign(make('small',t(...(await import('./inventions/index.js')).looks[model.own])),{className:'modelNote'}))
      else if(model?.id)links.append(Object.assign(make('small',t('Illustrative 3D reconstruction. Depth, finishes and hidden parts are estimated from the drawing.','Anschauliche 3D-Rekonstruktion. Tiefen, Materialien und verdeckte Teile sind nach der Zeichnung geschätzt.')),{className:'modelNote'}))
      else if(model)links.append(opens(model.link,Rotate3d,t('More about this model','Mehr zu diesem Modell')))
      // Leonardo's machines: the sheet, the purpose, whether it was ever built and whether it would work
      const sheet=model?.own?.startsWith('leo-')&&(await import('./inventions/leonardoSheets.js')).sheets[model.own]
      if(sheet){
        const facts=make('dl')
        facts.className='sheetFacts'
        ;[['Drawing','Zeichnung'],['What for','Wozu'],['Built then?','Damals gebaut?'],['Would it work?','Würde es gehen?']].forEach((name,i)=>facts.append(make('dt',t(...name)),make('dd',t(...sheet[i]))))
        links.prepend(facts,opens('#history?area=ó',MapIcon,t('Leonardo and his time','Leonardo und seine Zeit')))
      }
      section.querySelector(':scope>p')?.after(links)
    }
  }
  function quiet(){
    stage?.dispose()
    stage=null
  }
  function open(item,reference=false){
    if(!item)return
    if(!wall.hidden)top=wall.scrollTop
    quiet()
    current=item
    if(!found.includes(item)){period=null;search.value='';labels()}
    const i=found.indexOf(item)
    q('.galleryTools').hidden=nav.hidden=wall.hidden=plan.el.hidden=true
    q('[data-all]').replaceChildren(createElement(Landmark),t('To the halls','Zu den Sälen'))
    one.hidden=foot.hidden=q('[data-all]').hidden=false
    el.classList.add('near')
    status.textContent=count(i+1)+' / '+count(found.length)
    q('[data-by="-1"]').disabled=!i
    q('[data-by="1"]').disabled=i===found.length-1
    // A fresh section, so that a slow answer for the one before cannot end up here.
    const section=make('section')
    one.replaceChildren(section)
    const studyPage=!!item.special&&!reference
    one.classList.toggle('exhibited',wallOf==='inventions'||studyPage)
    if(studyPage){
      const show=make('div')
      show.className='onShow'
      show.style.setProperty('--wall',rooms.find(r=>r.id===item.subject).wall)
      section.before(show)
      displayModel(show,item)
    }
    if(reference){
      const back=make('button',t('Back to 3D model','Zurück zum 3D-Modell'))
      back.className='studyBack'
      back.onclick=()=>open(item)
      section.before(back)
    }
    if(item.person)life(section,item).catch(console.error)
    else if(item.engine&&studyPage){
      section.append(make('small',date(item.row)+' · '+place(item.row)),make('h2',t(...item.names)),make('p',t(...item.engine.kind)))
      const run=make('button',t('Explore the working drawing','Animation erkunden'))
      run.className='studyBack'
      run.onclick=()=>open(item,true)
      section.append(run)
    }
    else if(item.engine)enginePage(section,item,{t,make,drawing(){
      const other=items.find(other=>other.special.file===item.engine.drawing)
      if(!other)return followRow(item.row)
      leaving()
      open(other,true)
    }}).catch(console.error)
    else if(item.special)specialPage(section,item,{reference,t,make,date,place,note:(host,row)=>note(host,row,followRow),person:key=>follow('inventors',other=>other.person[0]===key),event:()=>followRow(item.row),engine:()=>{leaving();open(items.find(other=>other.engine?.drawing===item.special.file),true)}})
    else if(item.first)fair(section,item).catch(console.error)
    else{
      const show=make('div')
      show.className='onShow'
      section.before(show)
      invention(show,section,item).catch(console.error)
    }
    one.scrollTop=0
    one.focus({preventScroll:true})
  }
  function overview(){
    quiet()
    const last=current
    current=null
    el.classList.remove('near')
    q('.galleryTools').hidden=nav.hidden=wall.hidden=false
    one.hidden=foot.hidden=q('[data-all]').hidden=true
    one.replaceChildren()
    status.textContent=many(found.length)
    plan.el.hidden=plan.el.childElementCount<2
    // Back where the person stood, or from a link into the hall of the exhibit
    if(top||!last)wall.scrollTop=top
    else sections.get(last.subject)?.scrollIntoView()
  }
  search.oninput=()=>{draw();wall.scrollTop=0}
  q('[data-all]').onclick=()=>{leaving();overview()}
  const shut=detailPage({name:'gallery',view:el,open:()=>current&&'item',close:overview})
  q('[data-close]').onclick=()=>{if(shut())return;leaving();el.close()}
  el.addEventListener('close',()=>{
    quiet()
    if(location.hash.startsWith(links.history+'?'))history.replaceState(history.state,'',links.history)
  })
  q('[data-map]').onclick=()=>current.person?person(current.person[0]):show(current.row)
  const step=by=>open(found[found.indexOf(current)+by])
  for(const b of el.querySelectorAll('[data-by]'))b.onclick=()=>step(+b.dataset.by)
  el.onkeydown=e=>{
    // Left to the browser, Escape can close the map behind as well.
    if(e.key==='Escape'){
      e.preventDefault()
      shut()||goBack()
      return
    }
    if(!current||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    step(e.key==='ArrowLeft'?-1:1)
  }
  // So does the back button of a phone.
  el.addEventListener('cancel',e=>{
    e.preventDefault()
    shut()||goBack()
  })
  const api={
    close:()=>el.close(),
    // The wall or item in view for the way back, or nothing while the gallery is closed.
    place(){
      if(!el.open)return
      const was={wallOf,current,period,search:search.value,top:current?top:wall.scrollTop}
      return async()=>{
        await enter(was.wallOf)
        period=was.period
        search.value=was.search
        labels()
        if(!el.open)el.showModal()
        el.focus()
        top=was.top
        if(was.current)open(was.current)
        else overview()
        top=was.top
      }
    },
    // key is a person, a special, the event of a machine, or year and English title of an invention.
    async open(now,id='inventions',key=''){
      if(el.open&&current)return follow(id,item=>(item.row===key||!item.special&&item.row&&item.row[0]+' '+item.row[9]===key)&&!item.engine||item.special?.file===key)
      await enter(id)
      if(language!==now){language=now;labels()}
      // The person may have left while it loaded.
      if(!host.open||!host.matches('.historical,.pageOnly'))return
      if(!el.open)el.showModal()
      // The keys belong to the gallery now. A focus on the search would open the keyboard of a phone.
      el.focus()
      // Coming back from the map, the wall stands where it was.
      overview()
      if(key&&sections.has(key))sections.get(key).scrollIntoView()
      else if(key)open(items.find(item=>item.person?.[0]===key||(item.row===key||!item.special&&item.row[0]+' '+item.row[9]===key)&&!item.engine||item.special?.file===key))
    }
  }
  // The button in the header changes the language of what is open.
  onLanguage(()=>{if(rows)api.place()?.().then(()=>{language=null}).catch(console.error)})
  return api
}
