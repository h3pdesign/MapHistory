import {habit} from './habits.js'
import {exhibit,hall} from './museum.js'
import {days,figuresOf,hours,models,offices,orderOf,partAt,planOrders} from './monasteryLife.js'
import {castleOf} from './castles/index.js'
import {openLink} from './links.js'
import {cities} from './plans.js'
import './ordersMuseum.css'

// The museum of monks and nuns in the overview of the Christian orders: a hall for each family with its monks and nuns on
// plinths and its monasteries on the wall, model plans with all 70 ground plans, and the day by the hour.
// The overview passes its small tools: t, make, press and more, see ordersOverview.js.
export const walls={E:'#8a4a5e',O:'#355f7c',B:'#33465f',H:'#4e6343',W:'#8c6a2f',A:'#5f4a78',D:'#4a4744',K:'#7c332c',M:'#50646d',C:'#66602e',F:'#6f4a34',J:'#8a5230',S:'#2f655f',P:'#5a7040'}
const plans=cities.filter(c=>c.region==='monasteries')
const planOf=new Map(plans.map(plan=>[plan.id,plan]))

export function museumViews({t,make,press,tone,sign,ways,orders,groups,name,span,visitPage,showPlan}){
  const svg=(text,cls)=>{const el=make('span',cls);el.innerHTML=text;return el}
  const place=new Map(ways.map((way,k)=>[way[0],k]))
  const planName=plan=>t(...plan.name)
  /** A ground plan in its frame. */
  function framed(plan,order){
    const img=Object.assign(new Image(320,240),{src:`./orders/plans/${plan.id}.svg`,alt:'',loading:'lazy',decoding:'async'})
    return exhibit({thing:make('span','planFrame',img),label:[planName(plan),order,t(`As in ${plan.usual}`,`Stand ${plan.usual}`)],open:()=>showPlan(plan)})
  }
  /** The monasteries among these plans that can be seen in 3D, each on its table. */
  const solid=list=>list.map(plan=>castleOf(plan.id)).filter(Boolean).map(c=>exhibit({thing:Object.assign(new Image(640,600),{src:c.table,alt:'',loading:'lazy',decoding:'async',className:'solidHouse'}),label:[t(...c.name),t(...c.place),t('Open in 3D','In 3D öffnen')],open:()=>openLink(c.link)}))
  const plansOf=key=>(planOrders[key]||[]).map(id=>planOf.get(id))
  // The room of a family. own are its orders that fit the choices.
  function room(number,family,own,text,houses){
    const standing=[],bare=[]
    for(const k of own){
      const figures=figuresOf(ways[k],family)
      if(!figures.length)bare.push(k)
      for(const [who,spec] of figures)standing.push(exhibit({thing:tone(svg(habit(spec,ways[k][5]),'orderFigure'),k),label:[name(k),t(...who),span(k)],open:()=>visitPage(k)}))
    }
    const hanging=own.flatMap(k=>plansOf(ways[k][0]).map(plan=>framed(plan,name(k)))).slice(0,3)
    const title=t(...groups[family].slice(1,3)),el=hall({number,title,dates:houses,text,wall:walls[family],light:false,hanging,standing})
    if(bare.length){
      const chips=make('div','hallChips',make('small','',standing.length?t('Also of this family','Auch in dieser Familie'):t('In this family','In dieser Familie')),...bare.map(k=>press('orderChip',()=>visitPage(k),sign(k),make('span','',name(k),make('small','',span(k))))))
      el.querySelector('.hallHead').after(chips)
    }
    el.classList.toggle('empty',!standing.length&&!hanging.length)
    el.setAttribute('aria-label',title)
    return {el,number,title:title.split(':')[0],wall:walls[family]}
  }

  // Model plans: a tap on a room or its name tells what it was for.
  const fills={h:'#7fb0b3',o:'#a9bd83',A:'#cfd6a4',x:'#a88a62',t:'#b04a33',f:'#77675a'}
  const rank=([kind])=>kind==='t'?0:kind==='o'?2:1
  /** The rooms in the order of their numbers: the church first, the gardens last. */
  const numbered=rooms=>rooms.filter(r=>r[3]).sort((a,b)=>rank(a)-rank(b))
  function model({id,path,rooms}){
    const shape=(kind,d,more='')=>typeof d==='string'?`<path class="k${kind}" fill="${fills[kind]}" fill-rule="evenodd" d="${d}"${more}/>`:`<rect class="k${kind}" fill="${fills[kind]}" x="${d[0]}" y="${d[1]}" width="${d[2]}" height="${d[3]}"${more}/>`
    const drawn=rooms.map(([kind,d,at,name,,extra])=>{
      const i=1+numbered(rooms).findIndex(r=>r[3]===name),own=shape(kind,d)+(extra==='walk'?`<rect class="walk" x="${d[0]+4}" y="${d[1]+4}" width="${d[2]-8}" height="${d[3]-8}"/>`:'')
      return i?`<g data-room="${i}">${own}</g>`:own
    }).join('')
    const numbers=numbered(rooms).map(([,,[x,y]],i)=>`<g data-room="${i+1}" class="no"><circle cx="${x}" cy="${y}" r="7"/><text x="${x}" y="${y+3}">${i+1}</text></g>`).join('')
    return svg(`<svg viewBox="0 0 400 300" aria-hidden="true"><path class="ground" d="M0 0H400V300H0Z"/><path class="yard" d="${path}"/>${drawn}${numbers}<path class="north" d="M22 34V18M17 24L22 17 27 24"/></svg>`,'modelPlan model-'+id)
  }
  function lesson(){
    const box=make('section','modelBox'),choice=make('div','segments'),stage=make('div','modelStage')
    choice.setAttribute('role','group')
    choice.setAttribute('aria-label',t('Kind of monastery','Art des Klosters'))
    function show(one){
      for(const b of choice.children)b.setAttribute('aria-pressed',b.value===one.id)
      const rooms=numbered(one.rooms),drawn=model(one),list=make('ol','roomList'),words=make('div','roomText')
      words.setAttribute('role','status')
      const pick=n=>{
        for(const el of drawn.querySelectorAll('[data-room]'))el.classList.toggle('on',+el.dataset.room===n)
        ;[...list.children].forEach((li,i)=>li.firstChild.setAttribute('aria-pressed',i+1===n))
        const [,,,title,text]=rooms[n-1]
        words.replaceChildren(make('h4','',t(...title)),make('p','',t(...text)))
      }
      list.append(...rooms.map((r,i)=>make('li','',press('',()=>pick(i+1),make('i','',String(i+1)),t(...r[3])))))
      drawn.onclick=e=>{const room=e.target.closest('[data-room]');if(room)pick(+room.dataset.room)}
      stage.replaceChildren(make('div','modelLeft',drawn,words),make('div','modelRight',make('p','',t(...one.about)),list))
      pick(1)
    }
    choice.append(...models.map(one=>Object.assign(press('',()=>show(one),t(...one.name)),{value:one.id})))
    box.append(choice,stage)
    show(models[0])
    return box
  }
  function houses(){
    const order=[...'EOBHWADKMF'],by=order.map(family=>[family,plans.filter(plan=>orderOf[plan.id]&&orders[place.get(orderOf[plan.id])][0]===family)])
    const wall=(title,colour,list)=>{const el=hall({title,wall:colour,light:false,dates:t(`${list.length} ground plans`,`${list.length} Grundrisse`),hanging:list.map(plan=>framed(plan,orderOf[plan.id]&&name(place.get(orderOf[plan.id]))))});el.classList.add('planHall');return el}
    return [make('h3','overviewHeading',t('How a monastery was built','Wie ein Kloster gebaut war')),make('p','overviewLead',t('Three patterns, drawn for this page. No house looked exactly like this. Tap a room to learn what it was for.','Drei Muster, für diese Seite gezeichnet. Kein Haus sah genau so aus. Tippen Sie auf einen Raum, um zu erfahren, wozu er diente.')),lesson(),
      make('h3','overviewHeading',t('Monasteries in 3D','Klöster in 3D')),make('p','overviewLead',t('Rebuilt from surveys and photographs, with every wing, roof and tower. Walk around them in 3D.','Nachgebaut nach Vermessungen und Fotografien, mit jedem Flügel, Dach und Turm. In 3D können Sie um sie herumgehen.')),
      hall({title:t('Models on the table','Modelle auf dem Tisch'),wall:'#6a5a78',light:false,standing:solid(plans)}),
      make('h3','overviewHeading',t(`${plans.length} monasteries from above`,`${plans.length} Klöster von oben`)),make('p','overviewLead',t('Churches are red, other buildings brown, north is at the top. Each opens on the map, where it grows through the years.','Kirchen sind rot, andere Gebäude braun, Norden ist oben. Jeder Plan öffnet sich auf der Karte, wo das Kloster durch die Jahre wächst.')),
      ...by.filter(([,list])=>list.length).map(([family,list])=>wall(t(...groups[family].slice(1,3)),walls[family],list)),
      wall(t('Early monasteries of Ireland and Britain','Frühe Klöster Irlands und Britanniens'),'#5b6b66',plansOf(''))]
  }

  const clock=hour=>{const minutes=Math.round(hour*4)*15%1440;return `${Math.floor(minutes/60)}:${String(minutes%60).padStart(2,'0')}`}
  let now=9
  function day(){
    const slider=Object.assign(make('input'),{type:'range',min:0,max:23.75,step:.25,value:now}),time=make('output'),rows=days.map(one=>{
      const [key,second]=one.figure,k=place.get(key),[,spec]=figuresOf(ways[k],orders[k][0])[second],thing=make('div','dayFigure'),what=make('strong'),sort=make('small')
      const bar=make('div','dayBar',...one.parts.map(([from,kind],i)=>{
        const el=make('i')
        el.style.cssText=`left:${from/.24}%;width:${((one.parts[i+1]?.[0]??24)-from)/.24}%;background:${hours[kind][2]}`
        return el
      }),make('b'))
      bar.onclick=e=>{const {left,width}=bar.getBoundingClientRect();now=Math.max(0,Math.min(23.75,Math.round((e.clientX-left)/width*96)/4));slider.value=now;set()}
      let shown
      const set=()=>{
        const part=partAt(one,now),[,kind,en,de]=part
        bar.lastChild.style.left=now/.24+'%'
        if(part===shown)return
        shown=part
        // Nuns pray with a candle, all read from a book and eat from a bowl.
        thing.innerHTML=habit(spec,{p:'c',r:'t',m:'n'}[kind]||'')
        thing.classList.toggle('asleep',kind==='s')
        what.textContent=t(en,de)
        sort.textContent=t(...hours[kind])
        sort.style.setProperty('--tone',hours[kind][2])
      }
      const el=make('section','dayRow',thing,make('div','',make('h3','',t(...one.name)),make('p','',t(...one.about)+'.'),make('div','dayNow',sort,what),bar))
      return {el,set}
    })
    const box=make('div','dayBox')
    function set(){
      time.textContent=clock(now)
      slider.setAttribute('aria-valuetext',clock(now))
      // By night the page is dark blue, by day like paper.
      box.classList.toggle('night',now<6||now>=19)
      for(const row of rows)row.set()
    }
    slider.oninput=()=>{now=+slider.value;set()}
    slider.setAttribute('aria-label',t('Time of day','Uhrzeit'))
    const key=make('div','dayKey',...Object.values(hours).map(([en,de,colour])=>{const i=make('i');i.style.background=colour;return make('span','',i,t(en,de))}))
    box.append(make('div','dayTime',time,slider),...rows.map(row=>row.el),key)
    set()
    return [make('h3','overviewHeading',t('A day in the monastery','Ein Tag im Kloster')),make('p','overviewLead',t('Move the clock and see what monks and nuns were doing. Bells divided the day, and hours were counted from sunrise, so all times are approximate and differed from house to house.','Bewegen Sie die Uhr und sehen Sie, was Mönche und Nonnen gerade taten. Glocken teilten den Tag, und man zählte die Stunden ab Sonnenaufgang. Alle Zeiten sind daher ungefähr und waren von Haus zu Haus verschieden.')),box,
      make('h3','overviewHeading',t('Who did what','Wer was tat')),make('div','officeGrid',...offices.map(([en,de,text,wort])=>make('section','',make('h4','',t(en,de)),make('p','',t(text,wort))))),
      make('small','overviewNote',t('After the Rule of Benedict, F. A. Gasquet, English Monastic Life (1904), and the Catholic Encyclopedia (1908).','Nach der Regel Benedikts, F. A. Gasquet, English Monastic Life (1904), und der Catholic Encyclopedia (1908).'))]
  }
  return {room,houses,day,framed,solid,plansOf}
}
