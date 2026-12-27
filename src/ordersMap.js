import {begin,crowded,course,free,read,slim,spots,strength,town,vectors,write} from './vectorMap.js'
import {placeLabel} from './placeLabel.js'
import {campaignMap} from './campaignMap.js'
import {unpack} from './megalithMap.js'
import {language} from './i18n.js'
import {leaving} from './trail.js'
import {orderColours} from './orderColours.js'

// Houses of the Christian orders, each with the sign of its family in the colour of its order. scripts/orders.py builds map.json with the orders and
// the best known houses, and sites.json with all others. Each has a level: how close one must be for it to show.
const paper='#fffaf0',serif='Georgia,"Times New Roman",serif'
// Colour, names and drawing of each family of orders. A drawing lies within 5 units around the middle.
export const groups={
  B:['#2b4a6f','Benedictines','Benediktiner','M-1-5H1V-2.4H3.6V-.4H1V5H-1V-.4H-3.6V-2.4H-1Z'],
  W:['#ad7500','Cistercians and Trappists','Zisterzienser und Trappisten','M0-5L4.4-1V4.6H1.4V1.4A1.4 1.4 0 0 0-1.4 1.4V4.6H-4.4V-1Z'],
  H:['#4f7a34','Hermits: Carthusians, Camaldolese and others','Eremiten: Kartäuser, Kamaldulenser und andere','M0-4.6L5 0H3.6V4.2H-3.6V0H-5ZM-1 4.2H1V1.2H-1Z'],
  A:['#7d4fa8','Canons: Augustinians, Premonstratensians and others','Chorherren: Augustiner, Prämonstratenser und andere','M-.9-5H.9V-3.6H2.6V-2H.9V-.4H4.2V1.4H.9V5H-.9V1.4H-4.2V-.4H-.9V-2H-2.6V-3.6H-.9Z'],
  F:['#8a4b2a','Franciscans, Capuchins and Poor Clares','Franziskaner, Kapuziner und Klarissen','M-4.4-4.4H4.4V-2H1.2V4.8H-1.2V-2H-4.4Z'],
  D:['#33333b','Dominicans','Dominikaner','M0-5L1.6-3.2 .8-1.2H1.2V-.8L3.2-1.6 5 0 3.2 1.6 1.2 .8V1.2H.8L1.6 3.2 0 5-1.6 3.2-.8 1.2H-1.2V.8L-3.2 1.6-5 0-3.2-1.6-1.2-.8V-1.2H-.8L-1.6-3.2Z'],
  C:['#6e6a1c','Carmelites','Karmeliten','M-5 4.2L-1.4-1H-.7V-2.4H-2V-3.7H-.7V-5H.7V-3.7H2V-2.4H.7V-1H1.4L5 4.2Z'],
  M:['#5c7480','Other friars: Augustinian friars, Servites, Minims and more','Andere Bettelorden: Augustiner-Eremiten, Serviten, Paulaner und mehr','M0-5C2.6-4 3.4-1.6 3.2 .6L4.6 4.8H-4.6L-3.2 .6C-3.4-1.6-2.6-4 0-5ZM0-2.8A1.7 2 0 0 0 0 1.4 1.7 2 0 0 0 0-2.8Z'],
  K:['#b3261e','Orders of knights and hospitals','Ritter- und Spitalorden','M0 0L-2.4-5 0-3.8 2.4-5ZM0 0L5-2.4 3.8 0 5 2.4ZM0 0L2.4 5 0 3.8-2.4 5ZM0 0L-5 2.4-3.8 0-5-2.4Z'],
  J:['#c8560e','Jesuits and other clerks regular','Jesuiten und andere Regularkleriker','M0-5A5 5 0 1 0 0 5 5 5 0 1 0 0-5ZM-.8-3.2H.8V-1.2H2.6V.3H.8V3.2H-.8V.3H-2.6V-1.2H-.8Z'],
  S:['#2a8078','Later congregations and teaching orders','Neuere Kongregationen und Schulorden','M-5-3.4C-3-4.2-1.2-4-.5-3V4C-1.2 3-3 2.8-5 3.6ZM5-3.4C3-4.2 1.2-4 .5-3V4C1.2 3 3 2.8 5 3.6Z'],
  O:['#1d6fa5','Orthodox monasteries','Orthodoxe Klöster','M-.8-5H.8V-4H2.2V-2.7H.8V-1.8H3.8V-.3H.8V1.6L2.6 2.6 2 3.8 .8 3.1V5H-.8V2.2L-2.6 1.2-2 0-.8 .7V-.3H-3.8V-1.8H-.8V-2.7H-2.2V-4H-.8Z'],
  E:['#a83e74','Eastern churches: Copts, Armenians, Syrians, Ethiopians','Kirchen des Ostens: Kopten, Armenier, Syrer, Äthiopier','M-2-5H2V-3.6H.8V-.8H3.6V-2H5V2H3.6V.8H.8V3.6H2V5H-2V3.6H-.8V.8H-3.6V2H-5V-2H-3.6V-.8H-.8V-3.6H-2Z'],
  P:['#5b8c1e','Protestant communities, beguines','Evangelische Gemeinschaften, Beginen','M0-5A5 5 0 1 0 0 5 5 5 0 1 0 0-5ZM0-2.6A2.6 2.6 0 1 1 0 2.6 2.6 2.6 0 1 1 0-2.6Z'],
  U:['#777777','No order, or not recorded','Ohne Orden oder nicht verzeichnet','M0-4.6L4.6 0 0 4.6-4.6 0Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
const periods=[
  [300,700,'The desert and the first rules','Die Wüste und die ersten Regeln',18,41,4],[700,1050,'Emperors, Cluny and Athos','Kaiser, Cluny und Athos',14,46,5],
  [1050,1200,'The age of Cîteaux','Die Zeit von Cîteaux',4,48,7],[1200,1350,'Friars in the towns','Bettelbrüder in den Städten',8,46.5,6],[1350,1530,'Reform before Luther','Reformen vor Luther',12,49,6],
  [1530,1780,'Jesuits and world mission','Jesuiten und Weltmission',-20,20,1.4],[1780,1850,'The great closures','Die großen Aufhebungen',9,47,6],[1850,2026,'Around the world today','Weltweit bis heute',15,25,1.4]
]
const places=[
  [['Burgundy','Burgund'],4.7,47.2,45],[['Rome','Rom'],12.48,41.895,1500],[['Assisi and Umbria','Assisi und Umbrien'],12.6,43.05,180],[['Yorkshire','Yorkshire'],-1.3,54.1,110],[['Ireland','Irland'],-7.8,53.2,50],
  [['Rhine and Moselle','Rhein und Mosel'],7.3,50.3,70],[['Lake Constance','Bodensee'],9.2,47.6,170],[['Catalonia','Katalonien'],1.7,41.7,90],[['Mount Athos','Athos'],24.25,40.22,900],[['Meteora','Meteora'],21.63,39.72,2500],
  [['Serbia','Serbien'],20.7,43.4,70],[['Moscow and the north','Moskau und der Norden'],38.5,57.5,18],[['Armenia','Armenien'],44.9,40.3,90],[['Egypt','Ägypten'],31.2,28.8,30],[['Holy Land','Heiliges Land'],35.2,32,90],[['Mexico','Mexiko'],-99,19.5,40]
]
// A house shows from its foundation, or once its order exists, and vanishes with its end. Among other maps only dated ones count.
export const alive=(first,last,known,years,together)=>!years||first<=years[1]&&(!last||last>=years[0])&&(!together||known)
export const dates=([year,precision,end,final]=[])=>[...(year?[['f',year,precision,0,'']]:[]),...(end?[['x',end,final,0,'']]:[])]
// Date in the list: 0, or year and precision of the foundation, then of the end, the first year 0 where only the end is known.
const span=date=>date?date.length===3?[0,0,date[1],date[2]]:date:[]
// The card of a house from the lists: its order with a few words on it, its dates, and where it is recorded.
export function house({orders,list,chunks},id,i){
  const chunk=chunks[id],n=chunk.from+i,[,en,de,,,,,,text]=orders[list.kind[n]],[first,second=first]=[list.name[n]].flat(),[lon,lat]=chunk.points.slice(i*2,i*2+2)
  return (chunk.places??=[])[i]??={names:[first,second],points:[lon,lat],
    record:[lon,lat,first,dates(span(list.date[n])),['',0,0,list.lands[list.land[n]]],[en,de],text,['https://www.wikidata.org/wiki/Q'+list.ref[n]]]}
}

// The buttons of the map, once they are there. The overview opens over them and answers to them.
let desk,arrive
const arrived=new Promise(done=>{arrive=done})
/** Opens the overview: 'cards', 'houses', 'day', 'tree', 'ways' or the key of an order. It needs no map. toMap() brings that once the overview leads to it. */
export async function openOverview(root,start,toMap){
  const [{openOrders},map]=await Promise.all([import('./ordersOverview.js'),facts()]),then=async act=>{await toMap();await arrived;act()}
  return openOrders(root,{map,groups,colours:orderColours(map.orders,groups),show:k=>then(()=>desk.show(k)),visit:item=>then(()=>desk.visit(item)),visitPlan:plan=>then(()=>desk.visitPlan(plan))},start)
}
const facts=()=>read('orders/map').then(data=>({total:data.total,dated:data.dated,orders:data.orders,best:data.best.map(([kind,first,last,lon,lat,name,german,text,about])=>({
  kind,first,last,spot:course([[lon,lat]]),
  place:{names:[name,german],points:[lon,lat],record:[lon,lat,name,[['f',first,9,about,''],...(last?[['x',last,9,0,'']]:[])],['',0,0,''],data.orders[kind].slice(1,3),text]}
}))}))
/** Shows the houses of one order alone, by its English name. For the Apple TV app, which has an overview of its own. */
export async function chooseOrder(name,move=true){
  await arrived
  desk.choose(desk.names.indexOf(name),move)
}
export function ordersMap(draw){
  const at=[0,0,0],from=[0,0,0],hidden=new Set(),pictures=new Map(),shapes={},routes=campaignMap(draw,'orders',4)
  let map,colours,loading,chosen=-1
  function load(){
    return loading??=Promise.all([facts(),routes.load()]).then(([found])=>{
      map=found
      colours=orderColours(map.orders,groups)
      read('orders/sites').then(list=>{
        map.list=list;map.chunks=unpack(list)
        // Where each house stands, for the lines from mother to daughter.
        map.spots=[...map.chunks.flatMap(({points})=>Array.from({length:points.length/2},(_,i)=>[points[i*2],points[i*2+1]])),...map.best.map(item=>item.place.points)]
        draw()
      }).catch(()=>{loading=null})
    }).catch(error=>{loading=null;throw error})
  }
  // Each sign is drawn once and then copied. A house without a known beginning has a pale one.
  // `colour` is that of the family unless an order gives its own.
  function picture(group,r,known=true,colour=groups[group][0]){
    const scale=Math.min(3,window.devicePixelRatio||1),key=group+colour+r+known+'/'+scale
    if(!pictures.has(key)){
      const wide=Math.ceil(r*2+4),sheet=Object.assign(document.createElement('canvas'),{width:wide*scale,height:wide*scale}),ctx=sheet.getContext('2d'),path=groups[group][3]
      ctx.scale(scale,scale);ctx.translate(wide/2,wide/2)
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI)
      ctx.fillStyle=known?colour:paper;ctx.fill()
      ctx.strokeStyle=known?paper:colour;ctx.lineWidth=r>6?1.5:1;ctx.stroke()
      if(r>4){
        ctx.scale(r/7.6,r/7.6);ctx.fillStyle=known?paper:colour
        ctx.fill(shapes[group]??=new Path2D(path),'evenodd')
      }
      pictures.set(key,{sheet,wide})
    }
    return pictures.get(key)
  }
  const sizes=(size,together)=>({small:size<14?3:size<60?4.2:size<250?5.5:7,large:together&&size<40?6:size<14?7:9})
  const shown=kind=>chosen<0?!hidden.has(map.orders[kind][0]):kind===chosen
  // Lines from the mother houses of the chosen order to their daughters.
  function family(ctx,view,place){
    const {years}=view,{pairs,kind,first,last}=map.list,count=kind.length
    const alive1=n=>n<count?alive(first[n],last[n],true,years):alive(map.best[n-count].first,map.best[n-count].last,true,years)
    const kindOf=n=>n<count?kind[n]:map.best[n-count].kind
    ctx.beginPath()
    for(let i=0;i<pairs.length;i+=2){
      const [mother,daughter]=[pairs[i],pairs[i+1]]
      if(kindOf(daughter)!==chosen||!alive1(mother)||!alive1(daughter))continue
      const line=(map.lines??=[])[i]??=course([map.spots[mother],map.spots[daughter]]),v=vectors(line,view.globe)
      place(v,0,from);place(v,v.length-3,at)
      if(from[2]<.05||at[2]<.05)continue
      const [x,y]=from,[u,w]=at
      ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+(w-y)*.12,(y+w)/2-(u-x)*.12,u,w)
    }
    ctx.strokeStyle=colours[chosen];ctx.lineWidth=1.4*slim(view.projection.scale()*Math.PI/180,1.4);ctx.globalAlpha*=.6;ctx.stroke()
  }
  function base(ctx,view){
    if(!map)return
    const {place,seen,size}=begin(ctx,view),{years,together,w,h}=view,{small,large}=sizes(size,together)
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    if(map.chunks){
      if(chosen>=0&&!together){ctx.save();family(ctx,view,place);ctx.restore()}
      // Among other maps fewer houses show. Those of one chosen order show from further away.
      const reach=together?size/2.5:chosen>=0?Math.max(size*8,60):size,r=together?Math.min(small,5.5):small,{kind,first,last,date}=map.list
      const signs=map.orders.map((order,k)=>shown(k)&&[picture(order[0],r,false,colours[k]),picture(order[0],r,true,colours[k])]),list=spots(view,r,(id,i)=>house(map,id,i))
      for(let id=map.chunks.length-1;id>=0;id--){
        const chunk=map.chunks[id]
        if(chunk.step>reach||!seen(chunk))continue
        const v=vectors(chunk,view.globe)
        for(let i=0,n=chunk.from;i<v.length;i+=3,n++){
          const known=Boolean(date[n]&&date[n][0]),sign=signs[kind[n]]
          if(!sign||!alive(first[n],last[n],known,years,together))continue
          place(v,i,at)
          const [x,y,front]=at
          if(front<.05||x<-9||y<-9||x>w+9||y>h+9||crowded(view,(map.seats??=[])[n]??={rank:1,points:map.spots[n]},size))continue
          const {sheet,wide}=sign[Number(known)]
          ctx.drawImage(sheet,x-wide/2,y-wide/2,wide,wide)
          list.push(x,y,id,i/3)
        }
      }
    }
    for(const item of map.best){
      item.at=null
      if(!shown(item.kind)||!alive(item.first,item.last,true,years,together)||crowded(view,item.spot,size))continue
      place(vectors(item.spot,view.globe),0,at)
      const [x,y,front]=at
      if(front<.05||x<-12||y<-12||x>w+12||y>h+12)continue
      const {sheet,wide}=picture(map.orders[item.kind][0],large,true,colours[item.kind])
      ctx.drawImage(sheet,x-wide/2,y-wide/2,wide,wide)
      item.at=[x,y]
      item.mark=town(view,item.place,x,y,large)
      item.mark.drawn=true
    }
    ctx.restore()
    if(!together)routes.base(ctx,view)
  }
  // Names of the best known houses, and close up those of the others. They take the space that is left.
  function names(ctx,view,taken=[]){
    if(!map)return
    if(!view.together)routes.places(ctx,view,taken)
    const {size}=begin(ctx,view),{large,small}=sizes(size,view.together),german=Number(language==='de'),{w,h}=view
    if(size<(view.together?40:7))return
    const signs=map.best.filter(item=>item.at)
    for(const {at:[x,y]} of signs)taken.push([x-large,y-large,x+large,y+large])
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    function label(text,x,y,r,type,colour){
      ctx.font=`600 ${type}px ${serif}`
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x+r+3,y],[x-r-3-wide,y],[x-wide/2,y-r-8],[x-wide/2,y+r+8]]){
        const area=[left-2,mid-7,left+wide+2,mid+7]
        if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(taken,area))continue
        taken.push(area)
        write(ctx,text,left,mid,colour,paper)
        return area
      }
    }
    for(const item of signs){
      const area=label(placeLabel(item.place.names[german]),...item.at,large,size<40?11:12.5,colours[item.kind])
      if(area)item.mark.box=area
    }
    const list=!view.together&&size>=(chosen<0?300:60)&&view.spots?.find(group=>group.theme===view.theme)?.list
    if(list){
      let count=0
      for(let i=list.length-4;i>=0&&count<70;i-=4){
        const n=map.chunks[list[i+2]].from+list[i+3],text=[map.list.name[n]].flat().at(german?-1:0)
        if(label(text.length>34?text.slice(0,32)+'…':text,list[i],list[i+1],small,11,colours[map.list.kind[n]]))count++
      }
    }
    ctx.restore()
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
    const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','stoneKey'),journeys=make('div',''),about=make('div','orderAbout')
    const button=(parent,text,run)=>{const b=Object.assign(make('button','',text),{onclick:run});parent.append(b);return b}
    for(const [first,last,en,de,...view] of periods)button(list,[en,de][german],()=>{api.setYears(first,last);api.camera(...view)})
    for(const [text,...view] of places)button(views,text[german],()=>api.camera(...view))
    const count=n=>n.toLocaleString(german?'de':'en'),known=map.orders.map((order,k)=>[order,k]).filter(([order])=>order[0]!=='U')
    const drawn=(sheet,wide)=>{
      const copy=Object.assign(document.createElement('canvas'),{width:sheet.width,height:sheet.height})
      copy.getContext('2d').drawImage(sheet,0,0)
      copy.style.width=copy.style.height=wide+'px'
      return copy
    }
    // The Apple TV app has these controls, but no page for the overview.
    const choices=new Map(),pages=Boolean(host.closest)
    // One order alone, with a few words on it. All other signs leave the map until all orders are shown again.
    function choose(k,move=true){
      chosen=k
      about.hidden=k<0
      for(const [one,b] of choices)b.setAttribute('aria-pressed',one===k)
      if(k>=0){
        const [family,,,year,place,lon,lat,,[en,de]]=map.orders[k],row=make('div','campaigns'),{sheet,wide}=picture(family,9,true,colours[k]),title=make('strong','',map.orders[k][1+german])
        title.prepend(drawn(sheet,wide))
        if(pages)button(row,german?'Mehr zu diesem Orden':'More on this order',()=>{leaving();overview(map.orders[k][1])})
        button(row,german?'Alle Orden zeigen':'Show all orders',()=>choose(-1))
        about.replaceChildren(title,make('p','',`${year>400||place?year+(place?', '+place:'')+'. ':''}${german?de:en}`),row)
        if(move&&place){api.setYears(year,2026);api.camera(lon,lat,5)}
      }
      draw()
    }
    const overview=async start=>{
      try{
        await (await import('./ordersOverview.js')).openOrders(host.closest('dialog')||document.body,{map,groups,colours,show:k=>desk.show(k),visit:item=>desk.visit(item),visitPlan:plan=>desk.visitPlan(plan)},start)
      }catch(error){console.error(error);all.textContent=german?'Übersicht nicht verfügbar':'Overview not available'}
    }
    const all=button(make('div'),german?'Museum der Mönche und Nonnen':'Museum of monks and nuns',()=>{leaving();overview('cards')})
    all.className='ordersOpen'
    for(const [id,[,en,de]] of Object.entries(groups)){
      const own=known.filter(([order])=>order[0]===id&&order[7]).sort(([a],[b])=>b[7]-a[7]),row=make('div','orderKeyRow'),b=button(row,'',()=>{
        if(!hidden.delete(id))hidden.add(id)
        b.setAttribute('aria-pressed',!hidden.has(id))
        choose(-1)
      })
      b.setAttribute('aria-pressed',!hidden.has(id))
      const {sheet,wide}=picture(id,9)
      b.append(drawn(sheet,wide),[en,de][german])
      key.append(row)
      // The orders of the family, each with its own colour.
      if(own.length>1){
        const list=make('div','orderKeyList'),more=button(row,String(own.length),()=>{list.hidden=!list.hidden;more.setAttribute('aria-expanded',!list.hidden)})
        more.className='orderKeyMore'
        more.setAttribute('aria-label',german?`${own.length} Orden dieser Familie`:`${own.length} orders of this family`)
        for(const [order,k] of own){
          const one=button(list,'',()=>choose(chosen===k?-1:k)),{sheet,wide}=picture(id,7,true,colours[k])
          choices.set(k,one)
          one.append(drawn(sheet,wide),make('span','',order[1+german]),make('small','',count(order[7])))
        }
        list.hidden=!own.some(([,k])=>k===chosen)
        more.setAttribute('aria-expanded',!list.hidden)
        key.append(list)
      }
    }
    all.hidden=!pages
    host.append(all,about,make('div','atlasHeading',german?'Zeitalter':'Periods'),list,
      make('div','atlasHeading',german?'Orden und ihre Farben':'Orders and their colours'),key,
      make('small','stoneNote',german?`Jeder Orden hat eine eigene Farbe, jede Familie ein eigenes Zeichen. ${count(map.total)} Häuser. Näher heran erscheinen mehr. Bei ${count(map.dated)} ist das Gründungsjahr bekannt. Die anderen haben ein blasses Zeichen und zeigen sich, sobald es ihren Orden gibt.`
        :`Each order has a colour of its own, each family a sign. ${count(map.total)} houses. More appear as you zoom in. For ${count(map.dated)} the year of foundation is known. The others have a pale sign and show once their order exists.`),
      journeys,make('div','atlasHeading',german?'Gebiete':'Areas'),views)
    choose(chosen,false)
    desk={choose,names:map.orders.map(order=>order[1]),
      show(k){choose(k);setTimeout(()=>about.scrollIntoView({block:'center'}),400)},
      visit(item){choose(item.kind,false);api.setYears(item.first,item.last||2026);api.camera(...item.place.points,400)},
      visitPlan({span:[first,last],usual,view}){choose(-1);api.setYears(Math.max(first,usual-100),Math.min(last,usual));api.camera(...view)}}
    arrive()
    routes.controls(journeys,api)
  }
  return {load,base,places:names,controls,settle:routes.settle,pick:routes.pick,voyage:routes.voyage}
}
