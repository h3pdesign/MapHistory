// The museum of the slave trade (src/slaveTradeMuseum) for the TV app: halls, pages, charts and the routes on the globe. TV/SlaveTradeTV.swift shows them.
// The charts are those of the website itself. Their SVG is taken apart into shapes with colours, and what the pointer finds there becomes a step for the remote.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {SEA,smooth} from '../src/curve.js'
import {language,setLanguage} from '../src/i18n.js'
import {amount,chart,drawable,legend,numbers} from '../src/slaveTradeMuseum/charts.js'
import {sides} from '../src/slaveTradeMuseum/figures.js'
import {flows} from '../src/slaveTradeMuseum/flows.js'
import {halls,pieces,ways} from '../src/slaveTradeMuseum/halls.js'
import {sources} from '../src/slaveTradeMuseum/sources.js'

// The colours of src/slaveTradeMuseum.css, on its light paper.
const paper='#faf6ec',ink='#22252a',quiet='#5d5a52',colours={atlantic:'#2a78d6',islamic:'#d06a10',sea:'#0d9a80',ink:'#5b6169'}
const pale=hex=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.24+parseInt(paper.slice(i,i+2),16)*.76).toString(16).padStart(2,'0')).join('')
const looks={
  stFill:side=>({fill:side}),stWash:side=>({fill:pale(side)}),stEdge:side=>({stroke:side,line:1.5}),
  stGrid:()=>({stroke:'#e1dbcc',line:1}),stBase:()=>({stroke:'#b9b2a2',line:1}),stLine:()=>({stroke:quiet,line:1.5,dash:[6,4]}),
  stDead:()=>({fill:ink}),stAlive:()=>({fill:'#c3bba9'}),stUnknown:()=>({stroke:'#a89f8d',line:1.2,dash:[3,2.5]}),stEmpty:()=>({stroke:'#a89f8d',line:1.2,dash:[3,2.5]}),
  stMen:()=>({fill:'#4d5a68'}),stWomen:()=>({fill:'#d2b98f'}),stDot:side=>({fill:side,stroke:paper,line:2})
}
const plain=text=>text.replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')
/** The shapes of a chart in the order in which they lie on each other, and the words of its marks. */
export function shapesOf(svg){
  const size=svg.match(/viewBox="0 0 (\S+) (\S+)"/).slice(1).map(Number),shapes=[],marks=[]
  let mark
  for(const [,end,tag,given,words] of svg.slice(svg.indexOf('</defs>')+7).matchAll(/<(\/?)(\w+)([^>]*)>([^<]*)/g)){
    if(end){if(tag==='g')mark=undefined;continue}
    const has=Object.fromEntries([...given.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]])),names=(has.class||'').split(' ').filter(Boolean)
    if(tag==='g'){mark=marks.push(plain(has['data-tip']))-1;continue}
    if(tag==='text'){
      const style=name=>names.includes(name)
      shapes.push({x:+has.x,y:+has.y,words:plain(words),size:style('small')?12:13.5,bold:style('value')||undefined,halo:style('halo')||undefined,fill:style('onDark')?'#ffffff':style('small')?quiet:ink,end:{middle:.5,end:1}[has['text-anchor']],mark});continue
    }
    if(has.fill==='transparent')continue
    const n=key=>+has[key]
    const d=tag==='path'?has.d:tag==='rect'?`M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}z`:tag==='circle'?`M${n('cx')-n('r')} ${n('cy')}A${n('r')} ${n('r')} 0 1 1 ${n('cx')+n('r')} ${n('cy')}A${n('r')} ${n('r')} 0 1 1 ${n('cx')-n('r')} ${n('cy')}z`:''
    const side=colours[names.find(name=>colours[name])],hatched=has.fill?.match(/-(\w+)\)$/)?.[1],look=looks[names.find(name=>looks[name])]
    if(!d||!hatched&&!look)throw Error('Unknown shape in a chart of the slave trade: '+tag+given)
    shapes.push({d,...(hatched?{fill:pale(colours[hatched]),hatch:colours[hatched]}:look(side)),opacity:has.opacity?+has.opacity:undefined,mark})
  }
  return {wide:size[0],high:size[1],shapes,marks}
}
// Enough of a page for legend() and numbers(), which build elements.
const element=()=>({className:'',parts:[],classList:{add(){}},append(...parts){this.parts.push(...parts)}})
const words=el=>typeof el==='object'?el.parts.map(words).join(''):String(el)
/** Runs once in English and once in German, with the language of the website set. */
export function inBoth(run){
  const was=globalThis.document,before=language
  globalThis.document={documentElement:{},createElement:element}
  try{return ['en','de'].map(l=>{setLanguage(l);return run()})}
  finally{setLanguage(before);if(was)globalThis.document=was;else delete globalThis.document}
}
// The width at which a chart is drawn, so that its lettering is large enough on the television.
const width={hundred:620,lanes:760,columns:640,years:680,grid:680}
export const chartOf=figure=>inBoth(()=>({...shapesOf(chart(figure,width[figure.kind]||600)),key:legend(figure)?.parts.map(({parts:[sign,name]})=>({sign:sign.className,name}))||[]}))
export const tableOf=figure=>{
  const [en,de]=inBoth(()=>numbers(figure)?.parts.map(part=>part.parts.map(row=>row.parts.map(words))))
  return en&&{head:en[0][0].map((word,i)=>[word,de[0][0][i]]),rows:en[1].map((row,j)=>row.map((word,i)=>[word,de[1][j][i]]))}
}

export async function packSlaveTrade({out,save,known}){
  const folder='museums/slavetrade/',pictures=JSON.parse(await readFile('src/slaveTradeMuseum/pictures.json','utf8')),all=[...pieces.values()]
  await mkdir(out+'/'+folder+'large',{recursive:true})
  const own=all.filter(p=>p.kind!=='figure'),copy=file=>copyFile('public/slavetrade/'+file,out+'/'+folder+file)
  await Promise.all([copy('flows.webp'),...own.map(p=>copy(p.id+'.webp')),...own.filter(p=>p.kind==='work').map(p=>copy(`large/${p.id}.avif`))])
  const ships={fredensborg:'Fredensborg',whydah:'Whydah'}
  const link=ref=>{
    const [what,to]=ref.split(':')
    if(what==='piece')return {name:pieces.get(to).name,go:['slavetrade',to]}
    if(what==='ship')return {name:[ships[to],ships[to]],go:['unit',to]}
    const [href,name]=ways[to],[page,query='']=href.slice(1).split('?'),asked=new URLSearchParams(query)
    if(page==='napoleon')return {name,go:['napoleon',asked.get('piece')]}
    if(page==='history'&&asked.has('area'))return {name,go:['area',asked.get('area')]}
    const event=asked.get('event')||'',cut=event.indexOf(' '),number=known.get(event.slice(0,cut)+event.slice(cut+1))
    if(page!=='history'||!number)throw Error('No page for the museum of the slave trade: '+href)
    return {name,go:['event','A',String(number)]}
  }
  const quote=([text,who])=>({text,from:[who[0],who[1]||who[0]]})
  const item=ref=>{
    if(ref.startsWith('ship:')){const id=ref.slice(5);return {picture:`ships/${id}.webp`,ratio:1.5,name:[ships[id],ships[id]],lines:[['Slave ship, model in 3D','Sklavenschiff, Modell in 3D']],go:['unit',id]}}
    const p=pieces.get(ref),go=['slavetrade',ref]
    if(p.kind==='figure')return p.figure.kind==='map'?{picture:folder+'flows.webp',ratio:1.333,frame:'dark',name:p.name,lines:[p.what],go}:{sheet:ref,ratio:1.4,name:p.name,lines:[p.what],go}
    const [w,h]=pictures[ref]
    return {picture:folder+ref+'.webp',ratio:+(w/h).toFixed(3),frame:'dark',name:p.name,lines:p.kind==='person'?[p.years,p.role]:[p.painter,p.year],go}
  }
  await save('museums/slavetrade',{title:['Museum of the slave trade','Museum des Sklavenhandels'],views:[{
    id:'halls',tab:['Halls','Säle'],title:['Sold across desert and sea','Verkauft über Wüste und Meer'],
    text:['For more than a thousand years people from Africa, and from Europe and Asia too, were hunted, sold and carried off. This museum shows the trade over the Atlantic and the trades to the Islamic world by the same measures: what is counted, what is estimated, and what those told who lived through it. Pictures and quotations here show violence and use the words of their time.','Mehr als tausend Jahre lang wurden Menschen aus Afrika, aber auch aus Europa und Asien gejagt, verkauft und verschleppt. Dieses Museum zeigt den Handel über den Atlantik und den in die islamische Welt nach denselben Maßstäben: was gezählt ist, was geschätzt ist, und was die erzählten, die es erlebten. Bilder und Zitate zeigen Gewalt und verwenden Worte ihrer Zeit.'],
    ways:[[['Compare both','Beide vergleichen'],'yardstick'],[['The routes on the globe','Die Wege auf dem Globus'],'flows'],[['Of a hundred people','Von hundert Menschen'],'hundred'],[['The long end','Das lange Ende'],'ends']].map(([name,id])=>({name,go:['slavetrade',id]})),
    note:['Every chart names its sources on its page. The numbers of the Atlantic trade go back to the lists of SlaveVoyages, as published in tables and studies. For the other trades there are only estimates of single historians. No religion and no people is on trial here. Dealers, buyers and victims were found in many countries, and so were those who resisted.','Jedes Diagramm nennt auf seiner Seite seine Quellen. Die Zahlen zum Atlantikhandel gehen auf die Listen von SlaveVoyages zurück, wie sie in Tabellen und Studien veröffentlicht sind. Für die anderen Wege gibt es nur Schätzungen einzelner Historiker. Hier steht keine Religion und kein Volk vor Gericht. Händler, Käufer und Opfer gab es in vielen Ländern, und Menschen, die Widerstand leisteten, auch.'],
    halls:halls.map(({title,dates,text,wall,hang,stand,voice,more,links})=>({title,dates:dates?[dates,dates]:undefined,text,more,wall,quotes:voice&&[quote(voice)],links:links.map(link),hanging:hang.map(item),standing:stand.map(item)}))
  }]})
  await save('museums/slavetrade-pieces',all.map(p=>{
    const {figure}=p,base={id:p.id,hall:[p.hall.number,p.hall.title],wall:p.hall.wall,name:p.name,text:p.text,links:p.links.map(link)}
    const cited=p.from.map(id=>sources.get(id).name),sourced=cited.length?['Sources: '+cited.join('; '),'Quellen: '+cited.join('; ')]:undefined
    if(figure)return {...base,kind:figure.kind,about:[p.what],sources:sourced,chart:drawable(figure)?chartOf(figure):undefined,table:figure.kind==='table'?{head:figure.head,rows:figure.rows}:figure.kind==='lanes'?tableOf(figure):undefined,tiles:figure.tiles}
    const [w,h,,author,licence]=pictures[p.id],by=p.author||author,free=/^(Public domain|No restrictions)$/.test(licence)
    return {...base,kind:p.kind,picture:folder+(p.kind==='work'?`large/${p.id}.avif`:p.id+'.webp'),ratio:+(w/h).toFixed(3),about:p.kind==='person'?[p.years,p.role]:[p.painter.map((name,i)=>name+', '+p.year[i]),p.where].filter(Boolean),
      quote:p.quote&&quote([p.quote,p.name]),sources:sourced,credit:[`Picture: ${by?by+', ':''}${free?'public domain':licence}, Wikimedia Commons`,`Bild: ${by?by+', ':''}${free?'gemeinfrei':licence}, Wikimedia Commons`]}
  }))
  // Each band as longitude and latitude of its bent course. three marks one of the ways through the Sahara, which share a number.
  await save('museums/slavetrade-flows',{sides:Object.entries(sides).map(([id,name])=>({id,name,colour:colours[id]})),flows:flows.map(f=>({
    id:f.id,side:f.side,name:f.name,label:f.at&&(f.label||f.name),at:f.at,end:{start:0,middle:.5,end:1}[f.to]??0,people:((f.low+(f.high||f.low))/2)/(f.share||1),
    words:inBoth(()=>amount(f)),three:f.share?true:undefined,way:smooth(f.way.flat(),SEA).map(n=>+n.toFixed(3))
  }))})
}
