// The halls of the museums of rulers and historians, of monks and nuns and of old maps for the TV app, from the lists and texts of the website.
// TV/MuseumTV.swift shows them. What stands in a hall leads to a page that the app has already.
import {copyFile,mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {add as addConsuls} from '../src/consuls.js'
import {spanText,yearOf} from '../src/lineageData.js'
import {figuresOf,days,hours,models,offices,orderOf,planOrders} from '../src/monasteryLife.js'
import {cities} from '../src/plans.js'
import {rooms,shapes} from '../src/regionStories.js'
import {ages,byAge,makerOf,regions,smallFile} from '../src/regions.js'
import {halls as romanHalls} from '../src/rulersHalls.js'

const load=async file=>JSON.parse(await readFile('public/'+file,'utf8')),both=run=>[run('en',(en,de)=>en),run('de',(en,de)=>de)]
// The pages of the website bring style sheets and maps along that nothing here needs.
const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:url.endsWith('/src/lineage.js')?{format:'module',source:'export const load=0,openLineage=0',shortCircuit:true}:next(url,context)})
const [{rome,usual},{shoguns,unlike,walls:scrolls},{historians,texts,walls:columns},{walls},{colours}]=await Promise.all(['rulersRome','rulersShoguns','rulersHistorians','ordersMuseum','mapHalls'].map(name=>import(`../src/${name}.js`)))
hooks.deregister()

/** pair gives an English text and its German one, families are those of src/ordersMap.js, paint draws an SVG text as a picture of the app. */
export async function packMuseums({out,save,pair,families,run,sips}){
  await Promise.all(['maps','rulers','plans'].map(name=>mkdir(out+'/museums/'+name,{recursive:true})))
  await save('museums/maps',await maps(out,pair))
  await save('museums/rulers',{title:['Rulers and historians','Herrscher und Historiker'],views:[await romans(out),await japanese(out),await writers(out)]})
  await save('museums/orders',await monasteries(out,families,run,sips))
}

async function maps(out,pair){
  const items=[]
  for(const r of regions)for(const [i,m] of r.maps.entries()){
    const picture='museums/maps/'+m.id.replace('/','-')+'.avif'
    await copyFile('public/'+smallFile(m),out+'/'+picture)
    items.push({r,m,item:{picture,ratio:shapes[m.id]||shapes[r.id],frame:m.made<1800?'gilt':m.made<1900?'walnut':'black',name:pair(m.name),go:['map',r.id,String(i)]}})
  }
  items.sort((a,b)=>byAge(a.m,b.m))
  const shown=(list,place)=>list.map(({r,m,item})=>({...item,lines:[place?pair(m.year).map((year,i)=>year+' · '+pair(r.name)[i]):pair(m.year),pair(m.maker)]}))
  const count=n=>n>1?[n+' maps',n+' Karten']:undefined,painted=groups=>groups.filter(g=>g.list.length).map(({list,wall,title,text,place,dates},i)=>({title,wall:wall||colours[i%colours.length],dates:dates||count(list.length),text,hanging:shown(list,place!==false)}))
  const makers=Map.groupBy(items,x=>makerOf(x.m)),single=items.filter(x=>makers.get(makerOf(x.m)).length===1)
  return {title:['Old maps','Alte Karten'],views:[
    {id:'place',tab:['By landscape','Nach Landschaft'],halls:painted(regions.map(r=>({title:pair(r.name),wall:rooms[r.id][0],text:rooms[r.id].slice(1,3),place:false,dates:pair(r.country).map((c,i)=>r.maps.length>1?c+' · '+count(r.maps.length)[i]:c),list:items.filter(x=>x.r===r)})))},
    {id:'age',tab:['By age','Nach Alter'],halls:painted(ages.map(([name,from,to])=>({title:pair(name),list:items.filter(({m})=>m.made>=from&&m.made<to)})))},
    {id:'maker',tab:['By maker','Nach Verfasser'],halls:painted([...[...makers].filter(([,own])=>own.length>1).sort((a,b)=>b[1].length-a[1].length).map(([name,list])=>({title:pair(name),list})),{title:pair('Other makers'),list:single}])}
  ]}
}

// Nobody taps on a television.
const chosen=[[/A tap on a face or a name tells more\./,'Choose a face to learn more.'],[/Ein Tipp auf ein Gesicht oder einen Namen erzählt mehr\./,'Wählen Sie ein Gesicht, um mehr zu erfahren.'],[/A tap opens/,'Choose a writer to open'],[/Ein Tipp öffnet/,'Wählen Sie einen Autor und öffnen Sie']]
const wing=({id,tab,title,text,note})=>({id,tab,title,note,text:text.map(words=>chosen.reduce((words,[from,to])=>words.replace(from,to),words))})
/** Something on show for a person. shape is that of public/lineages/cut/museum.json. */
async function person(out,folder,key,shape,panel){
  if(!shape)return {}
  const [kind,width,height]=shape,ratio=Math.round(width/height*1000)/1000
  if(kind==='panel')return {kind,picture:panel,ratio}
  const picture=`museums/rulers/${folder}-${key}.webp`
  await copyFile(`public/lineages/cut/${folder}/${key}.webp`,out+'/'+picture)
  return {kind,picture,ratio}
}
const placed=(people,frame)=>{
  const of=test=>people.filter(({kind})=>test(kind)).map(({kind,first,...item})=>item)
  return {hanging:of(kind=>kind==='panel').map(item=>({...item,frame})),standing:of(kind=>!kind||kind==='bust'),coins:of(kind=>kind==='coin')}
}
async function romans(out){
  const data=await load('lineages/rome.json'),{fetch}=globalThis
  data.people=new Map(data.people.map(p=>[p.key,Object.assign(p,{folder:'rome',ruler:Boolean(p.terms)&&p.group!=='-'})]))
  // consuls.js reads its data as the website does.
  globalThis.fetch=async url=>new Response(await readFile('public/'+url.replace('./','')))
  await addConsuls(data).finally(()=>{globalThis.fetch=fetch})
  const {people,groups,offices}=data,{rome:cut}=await load('lineages/cut/museum.json'),rooms=new Map(romanHalls.map(room=>[room.id,[]]))
  // The office somebody is here for, and when, as in src/rulersRome.js.
  const held=(p,l,t)=>{
    const id=Object.keys(offices).find(id=>p.terms.some(term=>term[0]===id)),years=p.terms.filter(term=>term[0]===id).map(([,a,b])=>spanText(a,b,l)),era=text=>/\D+$/.exec(text)?.[0]
    return `${t(...offices[id])} ${years.slice(0,4).map((text,i,all)=>era(text)&&all[i+1]&&era(all[i+1])===era(text)?text.slice(0,-era(text).length):text).join(', ')}${years.length>4?' …':''}`
  }
  for(const p of people.values()){
    const {ruler}=p
    if(!p.terms||!ruler&&!cut[p.key])continue
    const first=yearOf(p.terms[0][1]),room=romanHalls.find(room=>ruler?room.groups?.includes(p.group):room.years&&first>=room.years[0]&&first<=room.years[1])
    if(!room)continue
    const caption=p.picture?!usual.test(p.picture.caption[0])&&p.picture.caption:['No portrait is known','Kein Bildnis bekannt']
    rooms.get(room.id).push({first,...await person(out,'rome',p.key,cut[p.key],`lineages/${p.folder}/${p.key}.webp`),name:[p.name[0],p.name[1]||p.name[0]],lines:[both((l,t)=>held(p,l,t)),caption].filter(Boolean),go:['rome',p.key]})
  }
  return {...wing(rome),halls:romanHalls.map(room=>{
    const own=(room.groups||[]).map(id=>groups.find(g=>g.id===id)),named=own[0]?.name.map(name=>name.split(/, (?=\d)/))
    return {title:room.name||named.map(n=>n[0]),dates:room.dates||named.map(n=>n[1]),wall:room.wall,text:room.text||[0,1].map(i=>own.map(g=>g.text[i]).join(' ')),consuls:room.years?true:undefined,...placed(rooms.get(room.id).sort((a,b)=>a.first-b.first),'panel')}
  })}
}
async function japanese(out){
  const {people,groups}=await load('lineages/shoguns.json'),{shoguns:cut}=await load('lineages/cut/museum.json'),halls=[]
  for(const group of groups){
    const own=[],years=[]
    for(const p of people)if(p.terms&&p.group===group.id){
      const note=!p.picture?['No portrait is known','Kein Bildnis bekannt']:unlike.test(p.picture.caption[0])&&['Not a certain likeness','Kein gesichertes Bildnis']
      own.push({...await person(out,'shoguns',p.key,cut[p.key],`lineages/shoguns/${p.key}.webp`),name:[p.name[0],p.name[1]||p.name[0]],lines:[p.native&&[p.native,p.native],both(l=>p.terms.map(([,a,b])=>spanText(a,b,l)).join(', ')),note].filter(Boolean),go:['shoguns',p.key]})
      years.push(...p.terms.flatMap(([,a,b])=>[yearOf(a),yearOf(b)]))
    }
    if(own.length)halls.push({title:group.name,wall:scrolls[group.id],dates:both(l=>spanText(String(Math.min(...years)),String(Math.max(...years)),l)),text:group.text,...placed(own,'scroll')})
  }
  return {...wing(shoguns),halls}
}
async function writers(out){
  const {groups,people,pictures}=await load('historians/map.json'),{historians:cut}=await load('lineages/cut/museum.json')
  return {...wing(historians),halls:await Promise.all(groups.map(async([,...name],group)=>{
    const own=[],quotes=[]
    for(const [key,of,short,kurz,en,de,,,,,,{dates,quote}] of people)if(of===group){
      own.push({...await person(out,'historians',key,cut[key],`art/people/${key}.webp`),name:[en,de],lines:[dates,pictures[key]?.slice(4,6)||['No portrait is known','Kein Bildnis bekannt']],go:['historian',key]})
      if(quote&&quotes.length<3)quotes.push({text:quote.slice(0,2),from:[short+', '+quote[2],kurz+', '+quote[3]]})
    }
    return {title:name.slice(0,2),wall:columns[group],text:texts[group],quotes,...placed(own,'panel')}
  }))}
}

async function monasteries(out,families,run,sips){
  const {orders}=await load('orders/map.json'),ways=await load('orders/overview.json'),{habit}=await import('../src/habits.js'),place=new Map(ways.map((way,k)=>[way[0],k])),plans=cities.filter(c=>c.region==='monasteries'),numbers=n=>n.toLocaleString('en')
  const paint=async(svg,file,wide,high,...how)=>{
    const from=out+'/museums/'+file+'.svg'
    await writeFile(from,svg.replace('fill="#0002"','fill="#000" fill-opacity=".13"').replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" `))
    await run(sips,['-s','format',...how,from,'--out',out+'/museums/'+file+(how[0]==='png'?'.png':'.jpg')])
    await run('/bin/rm',[from])
  }
  // sips does not know that the light edge of a text lies below it.
  const work=(await readdir('public/orders/plans')).filter(f=>f.endsWith('.svg')).map(file=>async()=>paint((await readFile('public/orders/plans/'+file,'utf8')).replace(/ xmlns="[^"]*"/,'').replace(/ stroke="[^"]*" stroke-width="\d+" paint-order="stroke"/g,''),'plans/'+file.slice(0,-4),640,480,'jpeg','-s','formatOptions','70'))
  // The width of each picture in metres, from its scale.
  const wide=new Map(await Promise.all(plans.map(async({id})=>{
    const found=/viewBox="0 0 (\d+) .* d="M12 226v4h([\d.]+)v-4"\/><text[^>]*>([\d,]+) m</.exec(await readFile(`public/orders/plans/${id}.svg`,'utf8'))
    if(!found)throw Error('No scale in the plan '+id)
    return [id,Math.round(found[1]/found[2]*found[3].replace(',',''))]
  })))
  const second=[],own=families=>orders.map((o,k)=>k).filter(k=>orders[k][0]===families)
  const span=k=>{
    const year=orders[k][3],[end,sort]=ways[k][3],early=['E','O'].includes(orders[k][0])&&year<=500
    return both((l,t)=>{const from=(early?t('c. ','um '):'')+year;return sort===0?t(from+' to today',from+' bis heute'):sort===3?t('from '+from,'ab '+from):from+'–'+(sort===1?end:t((Math.floor(end/100)+1)+'th century',(Math.floor(end/100)+1)+'. Jahrhundert'))})
  }
  const nameOf=k=>orders[k].slice(1,3),framed=(plan,k)=>({picture:`museums/plans/${plan.id}.jpg`,ratio:4/3,frame:'plan',name:plan.name,lines:[k===undefined?undefined:nameOf(k),['As in '+plan.usual,'Stand '+plan.usual]].filter(Boolean),
    go:['plan',plan.id],at:(['meteora','subiaco'].includes(plan.id)?plan.also[0].slice(2):plan.view).slice(0,2),wide:wide.get(plan.id),years:[Math.max(plan.span[0],plan.usual-100),Math.min(plan.span[1],plan.usual)]})
  const planOf=new Map(plans.map(plan=>[plan.id,plan])),named=family=>families[family].slice(1,3)
  const halls=Object.keys(walls).map(family=>{
    const standing=[],bare=[],houses=own(family).reduce((sum,k)=>sum+orders[k][7],0)
    for(const k of own(family)){
      const figures=figuresOf(ways[k],family)
      if(!figures.length)bare.push({name:nameOf(k),lines:[span(k)],go:['order',ways[k][0]]})
      figures.forEach(([who,spec],i)=>{
        const first=i===0&&ways[k][7],picture=first?`orders/${ways[k][0]}.png`:`museums/plans/${ways[k][0]}-${i}.png`
        if(!first)second.push([spec,ways[k][5],picture.slice(8,-4)])
        standing.push({picture,ratio:52/111,name:nameOf(k),lines:[who,span(k)],go:['order',ways[k][0]]})
      })
    }
    const hanging=own(family).flatMap(k=>(planOrders[ways[k][0]]||[]).map(id=>framed(planOf.get(id),k))).slice(0,3)
    return {title:named(family),wall:walls[family],dates:[numbers(houses)+' houses',houses.toLocaleString('de')+' Häuser'],hanging,standing,others:bare}
  })
  const above=[...'EOBHWADKMF'].map(family=>({title:named(family),wall:walls[family],list:plans.filter(plan=>orderOf[plan.id]&&orders[place.get(orderOf[plan.id])][0]===family)}))
  above.push({title:['Early monasteries of Ireland and Britain','Frühe Klöster Irlands und Britanniens'],wall:'#5b6b66',list:planOrders[''].map(id=>planOf.get(id))})
  // Who prays holds a candle, who reads a book, and at meals there is a bowl.
  const held={p:'c',r:'t',m:'n'},life=days.map(({name,about,figure:[key,which],parts},i)=>{
    const spec=figuresOf(ways[place.get(key)],orders[place.get(key)][0])[which][1]
    for(const prop of ['','c','t','n'])second.push([spec,prop,`plans/day-${i}${prop}`])
    return {name,about,parts:parts.map(([from,kind,...what])=>({from,kind,what,picture:`museums/plans/day-${i}${held[kind]||''}.png`}))}
  })
  work.push(...second.map(([spec,prop,file])=>()=>paint(habit(spec,prop),file,260,555,'png')))
  await Promise.all(Array.from({length:6},async()=>{for(let next;next=work.pop();)await next()}))
  return {title:['Monks and nuns','Mönche und Nonnen'],views:[
    {id:'halls',tab:['Halls','Säle'],halls},
    {id:'houses',tab:['Monasteries','Klöster'],title:[plans.length+' monasteries from above',plans.length+' Klöster von oben'],text:['Churches are red, other buildings brown, north is at the top. Each opens on the map, where it grows through the years.','Kirchen sind rot, andere Gebäude braun, Norden ist oben. Jeder Plan öffnet sich auf der Karte, wo das Kloster durch die Jahre wächst.'],
      halls:above.filter(({list})=>list.length).map(({title,wall,list})=>({title,wall,dates:list.length>1?[list.length+' ground plans',list.length+' Grundrisse']:['1 ground plan','1 Grundriss'],hanging:list.map(plan=>framed(plan,place.get(orderOf[plan.id])))}))},
    {id:'built',tab:['How they were built','Wie sie gebaut waren'],halls:[]},{id:'day',tab:['Daily life','Alltag'],halls:[]}
  ],models:models.map(({rooms,...model})=>({...model,rooms:rooms.map(([kind,d,at,name,text])=>({kind,path:typeof d==='string'?d:`M${d[0]} ${d[1]}H${d[0]+d[2]}V${d[1]+d[3]}H${d[0]}Z`,at,name,text}))})),
    days:life,hours:Object.entries(hours).map(([id,[en,de,tone]])=>({id,name:[en,de],tone})),offices:offices.map(([en,de,text,wort])=>({name:[en,de],text:[text,wort]}))}
}
