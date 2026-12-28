import {createElement,ArrowLeft,ArrowRight,Building2,Car,Castle,Cog,ExternalLink,Palette,Pickaxe,Plane,Shapes,Ship,Swords,ThumbsUp,UserRound,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {museums} from './museums.js'
import {museumNav} from './museum.js'
import {normalize} from './historyPanel.js'
import {search,termsOf} from './searchRank.js'
import {issueLink,issuePage,kinds,limits,loadRequests,steps} from './requestData.js'
import {donations} from './donations.js'
import {fetch} from './files.js'
import './request.css'

// The page where visitors ask for a new exhibit. It says while they type what the site has already and what others asked for.
const symbols={vehicle:Car,ship:Ship,aircraft:Plane,city:Building2,castle:Castle,site:Pickaxe,object:Cog,art:Palette,person:UserRound,battle:Swords,other:Shapes}
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const outside=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href,target:'_blank',rel:'noopener'})
const kindOf=id=>kinds.find(k=>k.id===id)
const asked=n=>n===1?t('request','Wunsch'):t('requests','Wünsche')

export function createRequest(leave){
  const el=make('dialog')
  el.id='request'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','askPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // What the visitor has written stays when the language changes.
  const draft={kind:'vehicle',museum:'ships',name:'',place:'',years:'',why:'',sources:''}
  let only='',data=null,failed=false,read=0,chosen=false,index,turn=0
  const entries=new Map()
  const sums=make('dl','askSums')
  let known=()=>{},list=()=>{},choose=()=>{}

  async function load(){
    if(data&&Date.now()-read<300000)return
    try{data=await loadRequests(fetch);read=Date.now();failed=false}
    catch(error){console.error(error);failed=true}
    list()
    known()
  }
  async function loadSite(){
    try{index??=await import('./searchIndex.js')}catch(error){return console.error(error)}
    for(const {id,load} of index.sources){
      if(entries.has(id))continue
      entries.set(id,[])
      load().then(found=>{entries.set(id,found);known()},error=>{console.error(error);entries.delete(id)})
    }
  }
  const join=r=>outside('askJoin',r.link,createElement(ThumbsUp),t('I want this too','Das wünsche ich mir auch'))
  // How far a request has come: its name, and a bar with one part for each step.
  const status=r=>{
    const at=steps.findIndex(s=>s.id===r.status),bar=make('i','',steps.map((s,i)=>make('b',i<=at?'on':'')))
    bar.setAttribute('aria-hidden','true')
    return make('span','askStatus '+r.status,of(steps[at].name),bar)
  }
  const tally=r=>make('span','askCount',make('b','',r.count.toLocaleString(language)),asked(r.count))

  function field(id,label,{area,required,hint}={}){
    const input=make(area?'textarea':'input'),box=make('label','askField',make('span','',label,required?'':make('small','',t('optional','freiwillig'))),input)
    Object.assign(input,{name:id,value:draft[id],maxLength:limits[id],required:!!required,autocomplete:'off',placeholder:hint||''})
    if(area)input.rows=area
    else input.type='text'
    input.oninput=()=>{draft[id]=input.value}
    return [box,input]
  }
  function form(){
    const box=make('form','askForm'),picks=make('div','askKinds'),found=make('div','askKnown')
    picks.setAttribute('role','radiogroup')
    picks.setAttribute('aria-label',t('What is it?','Was ist es?'))
    const [nameBox,name]=field('name',t('Name','Name'),{required:true}),[placeBox]=field('place',t('Where','Wo'),{hint:t('Country, town or sea','Land, Ort oder Meer')}),[yearsBox]=field('years',t('When','Wann'),{hint:t('Year or period','Jahr oder Zeitraum')})
    const [whyBox]=field('why',t('What should it show?','Was soll zu sehen sein?'),{area:4,hint:t('A certain year, a version, a detail, or why it matters','Ein bestimmtes Jahr, eine Ausführung, ein Detail oder warum es wichtig ist')}),[sourcesBox]=field('sources',t('Sources, plans or pictures','Quellen, Pläne oder Bilder'),{area:2,hint:t('Links or titles of books','Links oder Buchtitel')})
    const halls=make('select')
    halls.name='museum'
    halls.append(new Option(t('Not sure','Noch offen'),''),...museums.map(m=>new Option(of(m.name),m.id)))
    halls.onchange=()=>{draft.museum=halls.value;chosen=true}
    const radios=kinds.map(k=>{
      const input=Object.assign(make('input'),{type:'radio',name:'kind',value:k.id})
      input.onchange=()=>{
        draft.kind=k.id
        if(!chosen)draft.museum=k.museum||''
        choose()
      }
      picks.append(make('label','',input,createElement(symbols[k.id]),make('span','',of(k.name))))
      return input
    })
    choose=()=>{
      for(const input of radios)input.checked=input.value===draft.kind
      halls.value=draft.museum
      name.placeholder=t('For example ','Zum Beispiel ')+of(kindOf(draft.kind).example)
    }
    found.setAttribute('aria-live','polite')
    known=()=>{
      const terms=termsOf(draft.name)
      if(terms.join('').length<3)return found.replaceChildren()
      const named=e=>{const names=e.names.map(normalize);return names.some(n=>terms.every(term=>n.includes(term)))}
      const same=(data?.listed||[]).filter(r=>terms.every(term=>normalize(r.name).includes(term))).slice(0,3)
      const there=(index?.sources||[]).flatMap(s=>search(entries.get(s.id)||[],terms,3,language).best.filter(named)).slice(0,6)
      found.replaceChildren(...[
        same.length&&make('div','',make('h3','',t('Already requested','Schon gewünscht')),make('ul','',same.map(r=>make('li','',make('strong','',r.name),status(r),tally(r),r.status!=='done'&&join(r))))),
        there.length&&make('div','',make('h3','',t('On the site already','Schon auf der Seite')),make('ul','',there.map(e=>make('li','',Object.assign(make('a','',make('strong','',of(e.names)),make('small','',of(e.note)),createElement(ArrowRight)),{href:e.to})))),
          make('p','',t('Something missing there? Say below what you would like to see.','Fehlt dort etwas? Schreiben Sie unten, was Sie sich wünschen.')))
      ].filter(Boolean))
    }
    name.addEventListener('focus',loadSite)
    name.addEventListener('input',()=>{const now=++turn;loadSite();setTimeout(()=>{if(now===turn)known()},150)})
    const send=make('button','primary',t('Continue on GitHub','Weiter auf GitHub'),createElement(ExternalLink))
    const museumBox=make('label','askField',make('span','',t('Museum','Museum')),halls)
    box.append(make('h2','',t('Your request','Ihr Wunsch')),picks,nameBox,found,make('div','askRow',placeBox,yearsBox),museumBox,whyBox,sourcesBox,
      make('div','askSend',send,make('p','',t('GitHub opens with your text filled in. You send it there with a free account. Requests are public, so leave out personal details.','GitHub öffnet sich mit Ihrem ausgefüllten Text. Dort senden Sie ihn mit einem kostenlosen Konto ab. Wünsche sind öffentlich, lassen Sie persönliche Angaben weg.'))))
    box.onsubmit=e=>{
      e.preventDefault()
      if(!draft.name.trim()){
        name.value=draft.name=''
        return name.reportValidity()
      }
      const address=issueLink({...draft,museum:museums.find(m=>m.id===draft.museum)?.name[0]})
      open(address,'_blank','noopener')
      thank(address)
    }
    choose()
    known()
    return box
  }
  // Waits here while the visitor sends the request on GitHub, and is seen on the way back.
  const thanks=make('dialog','askThanks')
  let sent=''
  el.append(thanks)
  thanks.onclick=e=>{if(e.target===thanks)thanks.close()}
  function thank(address=sent){
    sent=address
    const close=button('icon',()=>thanks.close(),createElement(X)),head=make('h2','',t('Thank you for your request','Vielen Dank für Ihren Wunsch'))
    head.id='askThanks'
    thanks.setAttribute('aria-labelledby',head.id)
    close.title=t('Close','Schließen')
    close.setAttribute('aria-label',close.title)
    const another=button('',()=>{
      Object.assign(draft,{name:'',place:'',years:'',why:'',sources:''})
      thanks.close()
      render()
      page.querySelector('[name=name]').focus()
    },t('Write another request','Noch einen Wunsch schreiben'))
    thanks.replaceChildren(make('div','',close,head,
      make('p','',t('It is complete once you have sent it on the GitHub page that has just opened. ','Er ist vollständig, sobald Sie ihn auf der eben geöffneten GitHub-Seite abgeschickt haben. '),outside('',sent,t('Open that page again','Seite noch einmal öffnen'))),
      make('h3','',t('What happens now','Wie es weitergeht')),
      make('ol','askTrack',steps.map(s=>make('li','',of(s.name)))),
      make('p','',t('Requests are read once a month. After that you see the status of yours on this page, and GitHub sends you a message at every step. What is chosen gets built with the help of Claude, an AI.','Wünsche werden einmal im Monat gelesen. Danach sehen Sie den Status auf dieser Seite, und GitHub schickt Ihnen bei jedem Schritt eine Nachricht. Was ausgewählt wird, entsteht mit Hilfe der KI Claude.')),
      make('div','askGive',make('h3','',t('Support Orbiseum','Orbiseum unterstützen')),
        make('p','',t('The site is free and has no ads. Building a new exhibit takes research, drawing and checking. A donation helps with that. It is voluntary, and your request counts just the same without one.','Die Seite ist kostenlos und werbefrei. Ein neues Exponat braucht Recherche, Zeichnung und Prüfung. Eine Spende hilft dabei. Sie ist freiwillig, und Ihr Wunsch zählt ohne sie genauso.')),
        make('ul','',donations.map(([name,icon,href])=>make('li','',outside('',href,createElement(icon),name))))),
      make('div','askAgain',another)))
    if(!thanks.open)thanks.showModal()
  }
  function requests(){
    const box=make('section','askList'),head=make('h2','',t('What others ask for','Was andere sich wünschen')),chips=make('div','askChips'),rows=make('ol'),note=make('p','askNote')
    list=()=>{
      const all=(data?.listed||[]).toSorted((a,b)=>(a.status==='done')-(b.status==='done')||b.count-a.count||b.number-a.number),sum=rs=>rs.reduce((n,r)=>n+r.count,0),used=kinds.filter(k=>all.some(r=>r.kind===k.id))
      if(!used.some(k=>k.id===only))only=''
      const chip=(id,name,rs)=>{
        const b=button('',()=>{only=id;list();chips.querySelector('[aria-pressed=true]').focus()},name,make('span','',sum(rs).toLocaleString(language)))
        b.setAttribute('aria-pressed',String(only===id))
        return b
      }
      chips.replaceChildren(...used.length>1?[chip('',t('All','Alle'),all),...used.map(k=>chip(k.id,of(k.name),all.filter(r=>r.kind===k.id)))]:[])
      rows.replaceChildren(...all.filter(r=>!only||r.kind===only).map(r=>make('li','',tally(r),
        make('div','',make('strong','',outside('',r.link,r.name)),make('small','',createElement(symbols[r.kind]),of(kindOf(r.kind).name)),status(r)),
        r.status!=='done'&&join(r))))
      sums.replaceChildren(...all.length?[[t('Requested','Gewünscht'),all.length],...steps.slice(1).map(s=>[of(s.name),all.filter(r=>r.status===s.id).length])].map(([name,n])=>make('div','',make('dt','',name),make('dd','',n.toLocaleString(language)))):[])
      const waiting=data?.waiting||0
      note.replaceChildren(...failed&&!data?[t('The requests could not be loaded. ','Die Wünsche konnten nicht geladen werden. '),outside('',issuePage+'?q=label%3Arequest',t('See them on GitHub','Auf GitHub ansehen'))]
        :!data?[t('Loading requests …','Wünsche werden geladen …')]
        :[all.length?t('A request and each thumbs-up on GitHub count as one. ','Ein Wunsch und jeder Daumen hoch auf GitHub zählen je einmal. '):t('No request is listed yet. Yours can be the first. ','Noch ist kein Wunsch gelistet. Ihrer kann der erste sein. '),
          waiting?waiting===1?t('One new request is waiting to be read.','Ein neuer Wunsch wartet darauf, gelesen zu werden.'):t(`${waiting} new requests are waiting to be read.`,`${waiting} neue Wünsche warten darauf, gelesen zu werden.`):''])
    }
    box.append(head,chips,rows,note,make('h3','',t('The way of a request','Der Weg eines Wunsches')),make('ol','askSteps',steps.map(s=>make('li',s.id,make('strong','',of(s.name)),make('span','',of(s.text))))),
      make('p','askNote',t('New requests are read once a month, and GitHub tells you when the status of yours changes. What many ask for, and what has good plans and sources, has the best chance.','Neue Wünsche werden einmal im Monat gelesen, und GitHub meldet Ihnen, wenn sich der Status ändert. Was sich viele wünschen und wofür es gute Pläne und Quellen gibt, hat die besten Aussichten.')))
    list()
    return box
  }
  function render(){
    title.textContent=t('Request an exhibit','Exponat wünschen')
    el.setAttribute('aria-label',title.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    page.replaceChildren(museumNav('request'),make('div','askHero',make('div','',make('h2','',t('What should the museums show next?','Was sollen die Museen als Nächstes zeigen?')),
      make('p','',t('Ask for a vehicle, a city, a castle, a historic site, an object or anything else that is missing, or join a request of others.','Wünschen Sie sich ein Fahrzeug, eine Stadt, eine Burg, eine historische Stätte, einen Gegenstand oder was sonst fehlt, oder schließen Sie sich einem Wunsch an.')),sums)),
      make('div','askBody',form(),requests()))
    if(thanks.open)thank()
  }
  onLanguage(render)
  return Object.assign(el,{
    async start(link=''){
      const museum=new URLSearchParams(link.split('?')[1]).get('museum')
      if(museums.some(m=>m.id===museum)){
        draft.museum=museum
        chosen=true
        draft.kind=kinds.find(k=>k.museum===museum)?.id||draft.kind
        choose()
      }
      el.showModal()
      load()
    },
    // The form keeps what was written by itself.
    place(){
      const was=only
      return ()=>{only=was;el.showModal();list();load()}
    }
  })
}
