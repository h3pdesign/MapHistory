import {visit as remember} from './visits.js'
import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ChevronLeft,Crown,Globe,Heart,Landmark,List,MapPin,Maximize,Minus,Plus,Users,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {areaGroups} from './maps.js'
import {macApp} from './app.js'
import {openLink} from './links.js'
import {goBack,leaving} from './trail.js'
import {onEscape} from './closeDetail.js'
import {box,couples,familyOf,rulersIn,tally,throneTree,yearOf} from './familyTree.js'
import './genealogy.css'
import {fetch} from './files.js'

const t=(en,de)=>language==='de'?de:en
const now=new Date().getFullYear(),first=324
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(p=>p||p===0))
  return el
}
const button=(name,action,...parts)=>{
  const b=make('button',name,...parts)
  b.type='button'
  b.onclick=action
  return b
}
const icon=createElement
// Boxes in the tree of a throne also name the husband or wife, and those of some rulers a lover.
const plain=76,tall=94
// Quiet colours that stay apart beside each other. No two houses of one throne share one before all are used.
const tones=['#116654','#a3402f','#2f5b9c','#a8761a','#6f4aaa','#2f7f94','#b0527c','#5d7a28','#8a5a34','#4a5568','#c0622d','#37489a']

export function createGenealogy(leave){
  const el=make('dialog')
  el.id='genealogy'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="rulerList"><div class="rulerYear"><label for="rulerYear"></label><div><input id="rulerYear" type="number" min="${first}" max="${now}" step="1"><button data-map></button></div><input type="range" min="${first}" max="${now}" step="1"></div>
      <input type="search"><div class="rulerRows"></div><small></small></div>
    <div class="treePane"><div class="treeTop"><button class="icon" data-list></button><button class="icon" data-trail></button><div class="treeName"><h2></h2><p></p></div><select></select></div>
      <div class="houseRow"></div>
      <div class="treeScroll" tabindex="0"><div class="treeSheet"><div class="treeDrawing"></div></div></div>
      <p class="treeKey"></p><div class="treeZoom"><button data-zoom="1.25"></button><button data-zoom=".8"></button><button data-zoom="0"></button></div></div>
    <article class="personCard" tabindex="-1" hidden></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),[number,slider]=el.querySelectorAll('.rulerYear input'),search=q('[type=search]')
  const rows=q('.rulerRows'),scroll=q('.treeScroll'),sheet=q('.treeSheet'),drawing=q('.treeDrawing'),choice=q('select'),card=q('.personCard')
  musicButton(header)
  languageButton(header)
  for(const [name,sign] of [['back',ArrowLeft],['trail',ChevronLeft],['list',List]])q(`[data-${name}]`).append(icon(sign))
  ;[Plus,Minus,Maximize].forEach((sign,i)=>q('.treeZoom').children[i].append(icon(sign)))
  let data,reigns,tone,names,index,portraits,arms
  // mode is 'throne' for all rulers of a throne, 'family' for the relatives of one person.
  let state={mode:'throne',throne:null,person:null},year=1700,scale=1,tree,trail=[]

  const load=async()=>{
    if(data)return
    const response=await fetch('./genealogy/genealogy.json',{cache:'no-cache'})
    if(!response.ok)throw Error(t('The family trees could not be loaded.','Die Stammbäume konnten nicht geladen werden.'))
    const read=await response.json()
    // The trees also work without pictures.
    const extra=(file,none)=>fetch(`./genealogy/${file}.json`,{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).catch(()=>none)
    ;[portraits,arms]=await Promise.all([extra('portraits',{people:{},licences:[]}),extra('arms',{houses:{},licences:[]})])
    reigns=new Map()
    tone=[]
    for(const throne of read.thrones){
      const used=[]
      for(const [person,from,to,name,house] of throne.rulers){
        if(!reigns.has(person))reigns.set(person,[])
        reigns.get(person).push({throne,from,to,name,house})
        if(house===null)continue
        tone[house]??=tones.reduce((best,c)=>count(used,c)<count(used,best)?c:best,tones[house%tones.length])
        if(!used.includes(house))used.push(house)
      }
    }
    function count(houses,c){return houses.filter(h=>tone[h]===c).length}
    names=new Map(areaGroups.flatMap(g=>g.areas).map(area=>[area.id,area]))
    index=Object.entries(read.people).map(([id,p])=>({id,rank:reigns.has(id)?0:1,born:yearOf(p.b)??9999,
      text:normalize([p.n,p.de||'',...p.l?.slice(1)||[],...(reigns.get(id)||[]).flatMap(r=>[r.name,...r.throne.name])].join(' '))})).sort((a,b)=>a.rank-b.rank||a.born-b.born)
    data=read
  }
  const name=id=>t(data.people[id].n,data.people[id].de||data.people[id].n)
  // The name in the language of the country, where it differs from the one that is shown.
  function native(id){
    const [lang,text]=data.people[id].l||[]
    if(!text||text===name(id))return
    const line=make('i','native',text)
    line.lang=lang
    return line
  }
  // The name without the land, for the overview.
  const brief=id=>name(id).replace(/(,| of | von | \(| de' | zu ).*/,'')
  const when=(from,to)=>!to?t('since ','seit ')+from:from===to?String(from):from+'–'+to
  const about=text=>{
    if(!text)return ''
    const [y,m,d]=text.replace('~','').split('-').map(Number)
    const label=m?new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{year:'numeric',month:'long',day:d?'numeric':undefined,timeZone:'UTC'}).format(new Date(Date.UTC(2000,m-1,d||1)).setUTCFullYear(y)):String(y)
    return (text[0]==='~'?t('c. ','um '):'')+label
  }
  const short=text=>text?(text[0]==='~'?t('c. ','um '):'')+yearOf(text):''
  function life({b,d}){
    if(b&&d)return short(b)===short(d)?short(b):short(b)+'–'+short(d)
    return b?t('born ','geb. ')+short(b):d?t('died ','gest. ')+short(d):''
  }
  const colour=id=>{
    const house=reigns.get(id)?.find(r=>r.house!==null)?.house
    return house===undefined?null:tone[house]
  }

  // The ring sign stands for a marriage in every family tree. It is drawn, because not every font has it.
  const rings=()=>{
    const sign=make('span','rings')
    sign.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="5.5"/></svg>'
    sign.title=t('married','verheiratet')
    sign.setAttribute('role','img')
    sign.setAttribute('aria-label',sign.title)
    return sign
  }
  const heart=()=>{
    const sign=make('span','heart',icon(Heart))
    sign.title=t('outside marriage','außerhalb der Ehe')
    sign.setAttribute('role','img')
    sign.setAttribute('aria-label',sign.title)
    return sign
  }
  // The number of children in a colour: gold in marriage, rose outside it, grey if that is not known.
  const childless=()=>t('no children known','keine Kinder bekannt')
  function told({married,outside,open,doubt}){
    const n=(count,en,de)=>count&&count+' '+t(en,de)
    return [n(married,'in marriage','in der Ehe'),n(outside,'outside marriage','außerhalb der Ehe'),
      n(open,'with the other parent or a marriage unknown','mit unbekanntem anderem Elternteil oder ungeklärter Ehe'),n(doubt,'disputed','umstritten')].filter(Boolean).join(', ')
  }
  function count(kind,number,doubt=0){
    const text=[number||!doubt?number||'–':'',doubt?doubt+'?':''].filter(Boolean).join('+'),pill=make('span','count '+kind,text)
    pill.title=number||doubt?t('Children: ','Kinder: ')+told({[kind]:number,doubt}):childless()
    pill.setAttribute('role','img')
    pill.setAttribute('aria-label',pill.title)
    return pill
  }
  // The number of one couple. Children of a marriage who were born before it are counted for themselves.
  function counts(id,group){
    const sum=tally(data.people,id,[group]),kind=group.married?'married':group.lover?'outside':'open'
    return [kind,...['married','outside','open'].filter(k=>k!==kind&&sum[k])].map((k,i)=>(sum[k]||!i)&&(sum[k]||i||sum.doubt||group.partner)&&count(k,sum[k],i?0:sum.doubt)).filter(Boolean)
  }
  // Marriages and lovers of a ruler for the box in the tree of a throne.
  function unions(id){
    // Pointing at a number tells it for each couple.
    const each=(pill,groups)=>{
      if(groups.length>1)pill.title+='\n'+groups.map(c=>name(c.partner)+': '+(told(tally(data.people,id,[c]))||'–')).join('\n')
      return pill
    }
    const all=couples(data.people,id),sum=tally(data.people,id),wives=all.filter(c=>c.partner&&c.married),lovers=all.filter(c=>c.partner&&c.lover&&c.children.length),rows=[]
    const row=(kind,sign,who,others,pill)=>rows.push(make('small',kind,sign,make('b','',who),others>0&&make('i','','+'+others),pill))
    // Disputed children stand with the lovers, or with the marriage if there are none.
    const loose=sum.outside+sum.doubt>0&&(sum.outside>0||lovers.length||all.some(c=>!c.partner&&c.children.some(k=>data.people[k].z)))
    if(wives.length)row('wed',rings(),name(wives[0].partner),wives.length-1,each(count('married',sum.married,loose?0:sum.doubt),wives))
    const unknown=data.people[id].s==='f'?t('father unknown','Vater unbekannt'):t('mother unknown','Mutter unbekannt')
    if(loose)row('love',heart(),lovers.length?name(lovers[0].partner):wives.length&&!all.some(c=>!c.partner&&c.children.some(k=>data.people[k].w||data.people[k].z))?t('before marriage','vor der Ehe'):unknown,lovers.length-1,each(count('outside',sum.outside,sum.doubt),lovers))
    else if(sum.open){
      const pair=all.find(c=>c.partner&&!c.married&&!c.lover)
      row('open','',pair?name(pair.partner):unknown,0,count('open',sum.open))
    }
    return rows
  }
  const picture=(id,small)=>portraits.people[id]&&Object.assign(new Image(),{className:small?'face':'',alt:'',decoding:'async',loading:'lazy',draggable:false,src:`./genealogy/portraits/${id}${small?'-s':''}.webp`})
  // Author, licence and origin of a picture.
  function credit(file,author,[name,address]){
    const link=(text,href)=>Object.assign(make('a','',text),{href,target:'_blank',rel:'noopener'}),page='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)
    return [author?author+' · ':'',link(/^Public domain$/.test(name)?t('Public domain','Gemeinfrei'):name==='No restrictions'?t('No restrictions','Ohne Einschränkung'):name,address||page),' · ',link('Wikimedia Commons ↗︎',page)]
  }
  function portrait(id){
    if(!portraits.people[id])return
    const [file,author,licence]=portraits.people[id],figure=make('figure'),image=picture(id)
    image.alt=t('Portrait: ','Bildnis: ')+data.people[id].n
    figure.append(enlargeable(image),make('figcaption','',...credit(file,author,portraits.licences[licence])))
    return figure
  }
  // The coat of arms of a house, for those that had one.
  function shield(house){
    const own=arms.houses[data.houses[house]?.[0]]
    return own&&Object.assign(new Image(),{className:'shield',alt:'',decoding:'async',draggable:false,src:`./genealogy/arms/${own[0]}.webp`,
      title:own[4]?t('Arms given to this house by later heralds','Wappen, das erst spätere Herolde diesem Haus gaben'):''})
  }

  // The list: who ruled in a year, or what a search finds.
  function line(id,title,detail,mark,action){
    const b=button('rulerRow',action,picture(id,true),make('span','',make('strong','',title),make('small','',detail)))
    if(mark)b.style.setProperty('--tone',mark)
    b.setAttribute('aria-current',id===state.person)
    return b
  }
  function list(){
    const words=normalize(search.value.trim()).split(/\s+/).filter(Boolean)
    if(words.length){
      const found=index.filter(p=>words.every(w=>p.text.includes(w)))
      rows.replaceChildren(...found.slice(0,80).map(({id})=>{
        const own=reigns.get(id)
        return line(id,name(id),[native(id)?.textContent,own&&[...new Set(own.map(r=>t(...r.throne.name)))].join(', '),life(data.people[id])].filter(Boolean).join(' · '),colour(id),()=>visit(id))
      }))
      if(found.length!==1)rows.prepend(make('p','',!found.length?t('Nobody found','Niemand gefunden'):found.length+t(' people',' Personen')+(found.length>80?t(', the first 80 shown',', die ersten 80 gezeigt'):'')))
      return
    }
    // One line for each ruler, also for one who held several thrones.
    const found=new Map()
    for(const throne of data.thrones)for(const [id,from,to,,house] of rulersIn(throne,year)){
      if(!found.has(id))found.set(id,{throne,house,lands:[],from,to})
      const own=found.get(id)
      own.lands.push(t(...throne.name))
      own.from=Math.min(own.from,from)
      own.to=own.to&&to&&Math.max(own.to,to)
    }
    rows.replaceChildren(...[...found].map(([id,{throne,house,lands,from,to}])=>
      line(id,name(id),[native(id)?.textContent,lands.join(', '),when(from,to)].filter(Boolean).join(' · '),tone[house],()=>show({mode:'throne',throne:throne===state.throne||!lands.includes(t(...state.throne?.name||['','']))?throne:state.throne,person:id}))))
  }
  function setYear(value){
    year=Math.max(first,Math.min(now,Math.round(value)||year))
    slider.value=year
    if(document.activeElement!==number)number.value=year
    slider.style.setProperty('--pct',(year-first)/(now-first)*100+'%')
    if(data&&!search.value.trim())list()
  }
  slider.oninput=()=>{search.value='';setYear(+slider.value);number.value=year}
  number.oninput=()=>{if(+number.value>=first&&+number.value<=now){search.value='';setYear(+number.value)}}
  number.onblur=()=>{number.value=year}
  search.oninput=()=>{list();rows.scrollTop=0}
  search.onkeydown=e=>{if(e.key==='Enter'&&search.value.trim())rows.querySelector('.rulerRow')?.click()}

  // A person of the drawn tree is chosen in place, anybody else opens with the own family.
  function visit(id){
    const own=reigns.get(id)
    if(state.mode==='throne'&&state.throne.tree.some(([p])=>p===id))return show({...state,person:id})
    if(own&&state.mode==='throne'&&search.value)return show({mode:'throne',throne:own[0].throne,person:id})
    show({mode:'family',throne:own?.[0].throne||state.throne,person:id})
  }
  function show(next,back=false){
    const same=next.mode===state.mode&&next.throne===state.throne&&(next.mode==='throne'||next.person===state.person)&&tree
    if(!back&&state.throne&&(next.person!==state.person||!same)){
      leaving()
      trail.push(state)
    }
    state=next
    const reign=reigns.get(next.person)?.find(r=>r.throne===next.throne)
    if(reign&&(year<reign.from||year>(reign.to??now)))setYear(reign.from)
    el.classList.remove('listing')
    // Whoever is chosen in the overview is shown close by.
    const near=same&&scale<overview
    if(near)size(.95)
    if(same)mark()
    else draw()
    list()
    describe()
    centre(!same,near)
    // An address that others can open.
    if(el.open){
      const address=`#genealogy?${state.mode==='throne'?'throne='+state.throne.id+'&':''}person=${state.person}`
      if(!macApp)history.replaceState(history.state,'',address)
      remember(address)
    }
    q('[data-trail]').disabled=!trail.length
  }
  q('[data-trail]').onclick=goBack
  q('[data-list]').onclick=()=>el.classList.toggle('listing')
  choice.onchange=()=>{
    const throne=data.thrones.find(({id})=>id===choice.value),[ruler]=rulersIn(throne,year)
    show({mode:'throne',throne,person:(ruler||throne.rulers[0])[0]})
  }

  function draw(){
    const {throne,mode,person}=state
    const ruled=mode==='throne'?new Map([...new Set(throne.rulers.map(([id])=>id))].map(id=>[id,unions(id)])):new Map(),high=id=>ruled.get(id)?.length>1?tall:plain
    tree=mode==='throne'?throneTree(throne,tall,high):familyOf(data.people,person)
    const {width,height,boxes,lines}=tree
    // A line has the colour of the house, also where it runs through people who did not rule.
    const inherited=new Map(),reigned=id=>reigns.get(id)?.find(r=>r.throne===throne&&r.house!==null)?.house
    if(mode==='throne')for(const [id,parent] of throne.tree)inherited.set(id,tone[reigned(id)]||inherited.get(parent))
    const paths=lines.map(({kind,points,to,lover})=>`<path class="${kind}${lover?' lover':''}"${to?` data-to="${to}"${inherited.get(to)?` style="--tone:${inherited.get(to)}"`:''}`:''} d="M${points.map(p=>p.join(' ')).join('L')}"/>`).join('')
    // Rings on the line between husband and wife, or just above a partner.
    const signs=lines.filter(l=>l.kind==='partner').map(({points:p})=>{
      const sign=rings(),[x,y]=p.length>2?[p.at(-1)[0],p.at(-1)[1]-11]:[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2]
      sign.style.cssText=`left:${x}px;top:${y}px`
      return sign
    })
    // In a family each partner of a ruler shows the number of their children.
    const near=new Map(mode==='family'?couples(data.people,person).filter(c=>c.partner).map(c=>[c.partner,c]):[]),outside=id=>mode==='family'&&(near.get(id)?.lover||data.people[person].c?.includes(id)&&data.people[id].w)
    const counted=id=>near.has(id)&&(reigns.has(person)||reigns.has(id))
    drawing.style.width=width+'px'
    drawing.style.height=height+'px'
    drawing.innerHTML=`<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${paths}</svg>`
    drawing.append(...signs,...boxes.map(({id,x,y})=>{
      const p=data.people[id],own=reigns.get(id),here=mode==='throne'?own?.filter(r=>r.throne===throne):own
      const small=make('small')
      if(here?.length)small.append(icon(Crown),make('b','',mode==='throne'?here.map(r=>when(r.from,r.to)).join(', '):t(...here[0].throne.name)+' '+when(here[0].from,here[0].to)))
      else small.append(life(p)||' ')
      const b=button('person'+(here?.length?' ruler':'')+(outside(id)?' outside':''),()=>mode==='throne'?show({...state,person:id}):visit(id),picture(id,true),
        make('div','',make('span','',name(id)),native(id),small,...ruled.get(id)||[]),make('em','',brief(id)),counted(id)&&make('div','counts',...counts(person,near.get(id))),mode==='family'&&data.people[person].c?.includes(id)&&data.people[id].z&&make('div','counts',count('outside',0,1)))
      b.dataset.id=id
      b.style.cssText=`left:${x}px;top:${y}px;width:${box.width}px;height:${mode==='throne'?high(id):box.height}px`
      const house=here?.find(r=>r.house!==null)?.house
      if(house!==undefined)b.style.setProperty('--tone',tone[house])
      b.title=[name(id),native(id)?.textContent].filter(Boolean).join(' · ')+(life(p)?' · '+life(p):'')
      if(ruled.has(id))b.title+='\n'+t('Children: ','Kinder: ')+(told(tally(data.people,id))||childless())
      return b
    }))
    headline()
    mark()
  }
  function headline(){
    const {throne,mode,person}=state,houses=q('.houseRow')
    const years=[throne?.rulers[0][1],throne?.rulers.at(-1)[2]]
    q('.treeName h2').textContent=mode==='throne'?t('Rulers of ','Herrscher: ')+t(...throne.name):t('Family of ','Familie von ')+name(person)
    q('.treeName p').textContent=mode==='throne'?when(...years)+' · '+new Set(throne.rulers.map(r=>r[0])).size+t(' rulers',' Herrscher'):t('Ancestors above, partners and children below','Vorfahren oben, Partner und Kinder unten')
    choice.value=mode==='throne'?throne.id:''
    houses.hidden=mode!=='throne'
    el.classList.toggle('family',mode==='family')
    houses.replaceChildren(...mode==='throne'?[...new Set(throne.rulers.map(r=>r[4]))].filter(h=>h!==null).map(house=>{
      const own=throne.rulers.filter(r=>r[4]===house),b=button('',()=>show({...state,person:own[0][0]}),shield(house),t(...data.houses[house]))
      b.dataset.house=house
      b.style.setProperty('--tone',tone[house])
      b.title=when(own[0][1],own.at(-1)[2])
      return b
    }):[])
    q('.treeKey').innerHTML=[['',t('child','Kind')],...mode==='throne'?[['mother',t('through the mother','über die Mutter')]]:[['partner',rings().outerHTML+t('marriage','Ehe')],['partner bond',t('no known marriage','ohne bekannte Ehe')]]]
      .map(([kind,label])=>`<span><i class="${kind}"></i>${label}</span>`).join('')+`<span>${t('Children:','Kinder:')}</span>`
      +[['married',3,t('in marriage','in der Ehe')],['outside',2,t('outside it','außerhalb')],['outside','1?',t('disputed','umstritten')],['open',1,t('unknown','unbekannt')]].map(([kind,n,label])=>`<span><b class="count ${kind}">${n}</b>${label}</span>`).join('')
  }
  function mark(){
    for(const b of drawing.querySelectorAll('.person'))b.setAttribute('aria-current',b.dataset.id===state.person)
    if(state.mode!=='throne')return
    // The descent of the chosen person stands out up to the founder.
    const {tree:people,rulers}=state.throne,up=new Map(people),descent=new Set()
    for(let id=state.person;id&&!descent.has(id);id=up.get(id))descent.add(id)
    for(const path of drawing.querySelectorAll('path'))path.classList.toggle('descent',descent.has(path.dataset.to))
    const own=rulers.filter(([id])=>id===state.person).map(r=>String(r[4]))
    for(const b of q('.houseRow').children)b.setAttribute('aria-current',own.includes(b.dataset.house))
  }
  // Zoom keeps the point under the fingers or the middle of the view in place.
  function zoom(next,x=scroll.clientWidth/2,y=scroll.clientHeight/2){
    next=Math.max(.2,Math.min(1.6,next))
    const px=(scroll.scrollLeft+x-pad())/scale,py=(scroll.scrollTop+y-pad())/scale
    size(next)
    scroll.scrollLeft=px*scale+pad()-x
    scroll.scrollTop=py*scale+pad()-y
  }
  const pad=()=>drawing.offsetLeft,overview=.55
  // Fingers and wheels report more often than the screen draws.
  let wanted=null
  function soon(next,x,y){
    if(!wanted)requestAnimationFrame(()=>{const [to,...at]=wanted;wanted=null;zoom(to,...at)})
    wanted=[next,x,y]
  }
  let gliding=0
  function glide(next){
    cancelAnimationFrame(gliding)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return zoom(next)
    const from=scale,begin=performance.now(),step=time=>{
      const k=Math.min(1,Math.max(0,time-begin)/200)
      zoom(from*(next/from)**(k*(2-k)))
      if(k<1)gliding=requestAnimationFrame(step)
    }
    gliding=requestAnimationFrame(step)
  }
  function size(next){
    scale=next
    // Far away only short names in large letters can be read. Lines keep a width that can be seen.
    drawing.classList.toggle('far',scale<overview)
    drawing.style.setProperty('--thick',Math.max(1,.75/scale))
    sheet.style.width=tree.width*scale+'px'
    sheet.style.height=tree.height*scale+'px'
    drawing.style.transform=`scale(${scale})`
  }
  const fit=()=>Math.min(1,(scroll.clientWidth-48)/tree.width,(scroll.clientHeight-48)/tree.height)
  function centre(fresh,at_once=fresh){
    const own=tree.boxes.filter(b=>b.id===state.person),at=state.mode==='family'?own.find(b=>tree.lines.length)||own[0]:own[0]
    if(fresh)size(state.mode==='family'?Math.max(innerWidth<760?.7:.75,Math.min(.95,(scroll.clientWidth-24)/tree.width)):Math.max(innerWidth<760?.85:.95,fit()))
    if(!at)return
    // On a tablet the card covers the right side. The padding lets the last boxes move out from under it.
    const cover=card.hidden?null:card.getBoundingClientRect(),pane=scroll.getBoundingClientRect(),covered=cover&&cover.top<pane.top?Math.max(0,pane.right-cover.left):0
    scroll.style.paddingRight=covered?covered+'px':''
    const x=pad()+(at.x+box.width/2)*scale-(scroll.clientWidth-covered)/2,y=sheet.offsetTop+(at.y+(state.mode==='throne'?tall:box.height)/2)*scale-scroll.clientHeight/2
    scroll.scrollTo({left:x,top:y,behavior:at_once||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  }
  for(const b of el.querySelectorAll('[data-zoom]'))b.onclick=()=>+b.dataset.zoom?glide(scale*b.dataset.zoom):(cancelAnimationFrame(gliding),size(fit()),scroll.scrollTo(0,0))
  const spot=(x,y)=>{const r=scroll.getBoundingClientRect();return [x-r.left,y-r.top]}
  scroll.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault()
    soon((wanted?.[0]||scale)*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.01),...spot(e.clientX,e.clientY))
  },{passive:false})
  let pinch=null
  const fingers=([a,b])=>({apart:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),at:spot((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)})
  scroll.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch={apart:fingers(e.touches).apart,scale}},{passive:true})
  scroll.addEventListener('touchmove',e=>{
    if(!pinch||e.touches.length!==2)return
    e.preventDefault()
    const {apart,at}=fingers(e.touches)
    soon(pinch.scale*apart/pinch.apart,...at)
  },{passive:false})
  scroll.addEventListener('touchend',()=>{pinch=null})
  // A mouse pulls the tree like a map. A finger scrolls it without help.
  let pull=null
  scroll.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&!e.button)pull={x:e.clientX,y:e.clientY,left:scroll.scrollLeft,top:scroll.scrollTop}
  })
  scroll.addEventListener('pointermove',e=>{
    if(!pull||!pull.on&&Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<5)return
    if(!pull.on){pull.on=true;scroll.setPointerCapture(e.pointerId);scroll.classList.add('pulled')}
    scroll.scrollTo(pull.left-e.clientX+pull.x,pull.top-e.clientY+pull.y)
  })
  const drop=()=>{pull=null;scroll.classList.remove('pulled')}
  scroll.addEventListener('pointerup',drop)
  scroll.addEventListener('pointercancel',drop)

  // What is known about a person, with ways to relatives, events and maps.
  const map=(area,from,to,extra='')=>openLink(`#history?area=${encodeURIComponent(area)}&years=${from}-${to}${extra}`)
  function link(id,detail){
    const b=button('relative',()=>visit(id),make('span','',name(id),native(id)),make('small','',detail??life(data.people[id])))
    if(portraits.people[id]){b.classList.add('pictured');b.prepend(picture(id,true))}
    if(colour(id)){b.classList.add('ruler');b.style.setProperty('--tone',colour(id))}
    return b
  }
  function describe(){
    const id=state.person,p=data.people[id],own=reigns.get(id)||[],parts=[]
    const block=(title,...rows)=>{
      const found=rows.flat().filter(Boolean)
      if(found.length)parts.push(make('h3','',title),make('div','block',...found))
    }
    const fact=(label,date,at)=>{
      const place=data.places[at]
      if(!date&&!place)return
      const row=make('div','fact',make('span','',label),make('span','',about(date)))
      if(place){
        const y=yearOf(date)??own[0]?.from,name=t(place[0],place[1])
        row.lastChild.append(date?', ':'',y>0?button('place',()=>map('A',Math.max(1,y-10),Math.min(now,y+10),`&at=${place[2]},${place[3]}`),icon(MapPin),name):name)
      }
      return row
    }
    const close=button('icon',()=>{card.hidden=true},icon(X))
    close.setAttribute('aria-label',t('Close','Schließen'))
    const houses=[...new Set(own.map(r=>r.house))].filter(h=>h!==null).map(h=>t(...data.houses[h]))
    const arm=own.map(r=>r.house).find(h=>shield(h))
    parts.push(make('div','cardTop',arm!==undefined&&shield(arm),make('div','',houses.length&&make('p','kicker',houses.join(' · ')),make('h2','',name(id)),native(id)),close))
    const shown=portrait(id)
    if(shown)parts.push(shown)
    const actions=make('div','actions')
    if(state.mode==='throne')actions.append(button('primary',()=>show({...state,mode:'family'}),icon(Users),t('Parents, partners, children','Eltern, Partner, Kinder')))
    else if(own.length)actions.append(button('primary',()=>show({mode:'throne',throne:own[0].throne,person:id}),icon(Crown),t('In the tree of ','Im Stammbaum: ')+t(...own[0].throne.name)))
    if(p.r)actions.append(button('',()=>openLink('#rulers?person='+p.r),icon(Landmark),t('In the museum of rulers','Im Museum der Herrscher')))
    if(actions.childElementCount)parts.push(actions)
    if(p.x)block(t('What is uncertain','Was unsicher ist'),make('p','dispute',t(...p.x)))
    if(own.length)block(t('Reigns','Herrschaft'),own.map(({throne,from,to})=>{
      const here=button('relative ruler',()=>show({mode:'throne',throne,person:id}),make('span','',t(...throne.name)),make('small','',when(from,to)))
      const globe=button('icon',()=>map('A',from,to??now,`&at=${encodeURIComponent(throne.area)}`),icon(Globe))
      globe.title=t('Show these years on the map','Diese Jahre auf der Karte zeigen')
      globe.setAttribute('aria-label',globe.title+' · '+t(...throne.name)+' '+when(from,to))
      here.style.setProperty('--tone',colour(id)||'var(--accent)')
      return make('div','reign',here,globe)
    }))
    block(t('Life','Leben'),fact(t('Born','Geboren'),p.b,p.p),fact(t('Died','Gestorben'),p.d,p.q))
    block(t('Parents','Eltern'),[p.f,p.m].filter(Boolean).map(x=>link(x)))
    const siblings=[...new Set([p.f,p.m].filter(Boolean).flatMap(x=>data.people[x].c||[]))].filter(x=>x!==id)
    // Married, with the years where they are known.
    const bond=c=>{
      if(!c.married)return
      const years=make('span','',c.first||c.last?when(c.first??'?',c.last??c.first):life(data.people[c.partner]))
      if(c.first||c.last)years.prepend(rings())
      return years
    }
    const all=couples(data.people,id),kin=x=>link(x,data.people[x].z?[life(data.people[x]),t('disputed','umstritten')].filter(Boolean).join(' · '):undefined)
    if(own.length&&all.length){
      const {married,outside,open,doubt}=tally(data.people,id),row=(kind,n,label)=>n>0&&make('div','sum',kind==='doubt'?count('outside',0,n):count(kind,n),label)
      const drawn=Object.values(p.y||{}).reduce((a,b)=>a+b,0)
      block(t('Number of children','Zahl der Kinder'),row('married',married,t('in marriage','in der Ehe')),row('outside',outside,t('outside marriage','außerhalb der Ehe')),row('open',open,t('other parent or marriage unknown','anderer Elternteil oder Ehe ungeklärt')),
        row('doubt',doubt,t('disputed','umstritten')),!(married+outside+open+doubt)&&make('p','note',childless()),
        drawn>0&&make('p','note',t(`${drawn} of them ${drawn>1?'have':'has'} no box here, mostly because they died young.`,`${drawn} davon ${drawn>1?'haben':'hat'} hier kein eigenes Feld, meist weil sie jung starben.`)))
    }
    for(const c of all){
      const both=c.partner&&link(c.partner,bond(c))
      if(both&&(own.length||reigns.has(c.partner)))both.append(...counts(id,c))
      if(both&&c.lover)both.classList.add('outside')
      block(!c.partner?t('Children, other parent unknown','Kinder, anderer Elternteil unbekannt'):c.lover?t('Outside marriage','Außerhalb der Ehe'):t('Partner and children','Partner und Kinder'),both,c.children.length&&make('div','children',...c.children.map(kin)))
    }
    block(t('Brothers and sisters','Geschwister'),siblings.map(x=>link(x)))
    const events=(p.e||[]).map(i=>data.events[i])
    block(t('Events','Ereignisse'),events.map(([y,en,de])=>button('relative event',()=>openLink(`#history?area=A&event=${encodeURIComponent(y+' '+en)}`),make('span','',t(en,de)),make('small','',y))))
    // Maps of the countries ruled, then the themes that share most events with this person.
    const themes=new Map(own.map(r=>[r.throne.area,99])),from=own[0]?.from??yearOf(p.b),to=own.length?Math.max(...own.map(r=>r.to??now)):yearOf(p.d)
    for(const [,,,areas] of events)for(const area of areas)if(!'AUMn9z'.includes(area))themes.set(area,(themes.get(area)||0)+1)
    if(from&&to)block(t('On the maps of these years','Auf den Karten dieser Jahre'),make('div','campaigns',...[...themes].filter(([area])=>names.has(area)).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([area])=>button('',()=>map(area,from,to),t(...names.get(area).name)))))
    const source=make('a','',t('Entry in Wikidata','Eintrag in Wikidata')+' ↗︎')
    Object.assign(source,{href:'https://www.wikidata.org/wiki/'+id,target:'_blank',rel:'noopener'})
    parts.push(make('p','source',source))
    if(arm!==undefined){
      const [,file,author,licence]=arms.houses[data.houses[arm][0]]
      parts.push(make('p','source arms',t('Arms: ','Wappen: '),...credit(file,author,arms.licences[licence])))
    }
    // The same headings for several couples appear once.
    parts.forEach((part,i)=>{if(part.tagName==='H3'&&parts.slice(0,i).some(x=>x.tagName==='H3'&&x.textContent===part.textContent))part.hidden=true})
    card.replaceChildren(...parts)
    card.scrollTop=0
    card.hidden=false
  }

  q('[data-back]').onclick=leave
  q('[data-map]').onclick=()=>map('A',Math.max(first,year-10),Math.min(now,year+10),'&at=U')
  function labels(){
    const title=t('Rulers and family trees','Herrscher und Stammbäume')
    el.setAttribute('aria-label',title)
    q('h1').textContent=title
    for(const [key,text] of [['back',t('Back to the History of the World','Zurück zur Weltgeschichte')],['trail',t('Back','Zurück')],['list',t('Rulers by year and search','Herrscher nach Jahr und Suche')],['zoom="1.25"',t('Zoom in','Vergrößern')],['zoom=".8"',t('Zoom out','Verkleinern')],['zoom="0"',t('Whole tree','Ganzer Stammbaum')]]){
      const b=q(`[data-${key}]`)
      b.title=text
      b.setAttribute('aria-label',text)
    }
    q('.rulerYear label').textContent=t('Who ruled in the year','Wer herrschte im Jahr')
    q('[data-map]').replaceChildren(icon(Globe),t('Map','Karte'))
    q('[data-map]').title=t('Show this year on the map','Dieses Jahr auf der Karte zeigen')
    slider.setAttribute('aria-label',t('Year','Jahr'))
    search.placeholder=t('King, queen or relative','König, Königin oder Verwandte')
    search.setAttribute('aria-label',search.placeholder)
    choice.setAttribute('aria-label',t('Throne','Thron'))
    scroll.setAttribute('aria-label',t('Family tree','Stammbaum'))
    q('.rulerList>small').innerHTML=`${t('People and dates:','Personen und Daten:')} <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>, CC0. ${t('Early dates are often estimates.','Frühe Daten sind oft geschätzt.')} <a href="https://github.com/h3pdesign/Orbiseum/blob/main/docs/history-of-the-world.md#rulers-and-family-trees" target="_blank" rel="noopener">${t('Sources and limits','Quellen und Grenzen')}</a>`
    if(!data)return
    choice.replaceChildren(Object.assign(new Option(t('Choose a throne','Thron wählen'),''),{disabled:true,hidden:true}),...data.thrones.map(({id,name})=>new Option(t(...name),id)))
    if(state.throne){
      const {scrollLeft,scrollTop}=scroll
      draw()
      size(scale)
      scroll.scrollTo(scrollLeft,scrollTop)
      describe()
    }
    list()
  }
  onLanguage(labels)
  el.place=()=>{
    if(!state.throne)return
    const was=state,before=[...trail],then=year,words=search.value,size_=scale,listing=el.classList.contains('listing'),closed=card.hidden
    return ()=>{
      search.value=words
      show(was,true)
      setYear(then)
      number.value=year
      size(size_)
      trail=before
      q('[data-trail]').disabled=!trail.length
      el.classList.toggle('listing',listing)
      card.hidden=closed
    }
  }
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),fresh=!data
    if(!el.open)el.showModal()
    // Without the header, as in the Mac app, the year would get the focus and stay empty.
    if(document.activeElement===number)number.blur()
    el.toggleAttribute('aria-busy',true)
    try{await load()}finally{el.removeAttribute('aria-busy')}
    if(fresh)labels()
    if(query.has('year'))setYear(+query.get('year'))
    else if(fresh)setYear(year)
    const person=data.people[query.get('person')]?query.get('person'):null,own=reigns.get(person)
    const asked=data.thrones.find(({id})=>id===query.get('throne'))
    if(person){
      const throne=asked?.tree.some(([id])=>id===person)?asked:own?.[0].throne
      return show(throne?{mode:asked?'throne':'family',throne,person}:{mode:'family',throne:data.thrones[0],person})
    }
    if(!asked&&!query.has('area')&&!query.has('year')&&!fresh)return
    const near=data.thrones.filter(r=>r.area===query.get('area')),ruled=r=>rulersIn(r,year).length
    const throne=asked||near.find(ruled)||near[0]||data.thrones.find(r=>r.id==='france'&&ruled(r))||data.thrones.find(ruled)
    show({mode:'throne',throne,person:(rulersIn(throne,year)[0]||throne.rulers[0])[0]})
    // On a phone the list comes first, the tree after a choice.
    el.classList.add('listing')
    card.hidden=innerWidth<760
  }
  // Escape closes the card before the view.
  onEscape(el,()=>!card.hidden&&(card.hidden=true))
  return el
}
