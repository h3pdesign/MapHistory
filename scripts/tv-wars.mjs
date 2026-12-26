// The World Wars for the TV app: the overview of src/worldWars.js and the comparison of the navies of src/navies.js.
// TV/WarsTV.swift and TV/NaviesTV.swift show them. The app draws the maps of the overview with src/tv/wars.js.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {sources as warSources,themes,toll} from '../src/worldWarsData.js'
import {between,classes,lost,names,navies,sources,wars} from '../src/naviesData.js'
import {startWars} from '../src/startWars.js'

const load=async file=>JSON.parse(await readFile('public/'+file,'utf8'))
/** Where an address of the website leads in the app: a kind, an id and the number of an event. Nothing for what the app lacks. */
function goal(href,known,area='A'){
  const [name,query]=href.slice(1).split('?'),asked=new URLSearchParams(query)
  if(name==='navies')return {kind:'navies'}
  if(name==='zeppelins')return null
  if(name!=='history')return {kind:'battle',id:name}
  if(asked.get('raids'))return {kind:'raids',id:asked.get('raids')}
  if(asked.get('area'))return {kind:'area',id:asked.get('area')}
  const title=asked.get('event'),cut=title.indexOf(' '),event=known.get(title.slice(0,cut)+title.slice(cut+1))
  if(!event)throw Error('The World Wars lead to an event that is not there: '+title)
  return {kind:'event',id:area,event}
}
export async function packWars({out,save,known}){
  const texts=await load('worldwars/overview.json'),maps=await Promise.all(['ww1','ww2'].map(id=>load(id+'/stages.json')))
  await mkdir(out+'/worldwars',{recursive:true})
  const cards=[]
  for(const {id,name,cards:row} of themes)cards.push({id,name,cards:(await Promise.all(row.map(async ([href,image,belongs,years,title,text])=>{
    const to=goal(href,known)
    if(!to)return
    const picture=image&&'worldwars/'+image.replaceAll('/','-')
    if(image)await copyFile('public/'+image,out+'/'+picture)
    return {goal:to,picture:picture||undefined,wars:belongs,years,name:title,text}
  }))).filter(Boolean)})
  await save('worldwars/index',{
    wars:maps.map(({sides,stages},i)=>({area:String(i+1),years:['1914–1918','1937–1945'][i],name:[['First World War','Erster Weltkrieg'],['Second World War','Zweiter Weltkrieg']][i],text:texts[i].text,
      sides:Object.entries(sides).filter(([side])=>side!=='-').map(([id,[tone,...name]])=>({id,tone,name})),
      stages:stages.map(([date,en,de,held])=>({date,name:[en,de],sides:Object.keys(sides).filter(side=>side!=='-'&&Object.values(held).some(([,holder,...parts])=>holder===side||parts.some(([part])=>part===side)))})),
      chapters:texts[i].chapters.map(({events,...chapter})=>({...chapter,events:events.map(([title,...name])=>({event:goal('#history?event='+title,known).event,name}))}))})),
    toll,themes:cards,sources:warSources.map(([name])=>name),
    start:startWars.map(([href,,years,...name])=>({goal:goal(href,known),years,name})).filter(s=>s.goal)
  })
  const page=await readFile('src/navies.js','utf8'),css=await readFile('src/navies.css','utf8')
  const part=(name,end)=>Function('return '+page.match(new RegExp(`^const ${name}=(\\{[\\s\\S]*?\\})\\n(?=${end})`,'m'))[1])()
  const kinds=part('kinds','const causes'),causes=part('causes','//'),hulls=part('hulls','const shipShape')
  const codes=Function('return '+page.match(/^  const codes=(\{.*\})$/m)[1])()
  const tone=id=>css.match(new RegExp(`--${id==='-'?'none':id}:light-dark\\((#\\w{6})`))[1]
  // The outlines have only straight lines, each with its goal in full.
  const outline=d=>{
    const points=[];let at=[0,0]
    for(const [,letter,rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)){
      const n=rest.trim()?rest.trim().split(/\s+/).map(Number):[]
      if(letter==='H')for(const x of n)points.push(at=[x,at[1]])
      else if(letter==='V')for(const y of n)points.push(at=[at[0],y])
      else if('ML'.includes(letter))for(let i=0;i<n.length;i+=2)points.push(at=[n[i],n[i+1]])
      else if(letter!=='Z')throw Error('Unknown outline of a ship: '+letter)
    }
    return points
  }
  const cite=ids=>ids.map(id=>sources[id][0]).join(' · ')
  await save('worldwars/navies',{
    navies:[...navies,'ot','-'].map(id=>({id,tone:tone(id),codes:Array.isArray(codes[id][0])?codes[id]:[codes[id],codes[id]],names:Array.isArray(names[id][0])?names[id]:[names[id],names[id]]})),
    kinds:Object.entries(kinds).map(([id,name])=>({id,name,wide:hulls[id][0],points:outline(hulls[id][1])})),
    causes:Object.entries(causes).map(([id,name])=>({id,name})),classes:classes.map((c,i)=>{const [wide,d]=hulls['bcrdu'[i]];return {name:c[1],wide,points:outline(d)}}),
    wars:wars.map((w,i)=>({years:w.years,name:w.name,fleetNote:w.fleetNote,
      fleets:w.fleets.map(f=>({navy:f.navy,strength:f.strength,lost:f.lost,source:cite(f.from)})),
      ships:lost[i],
      battles:w.battles.map(([date,name,winner,losers,text,target])=>({date,name,winner,losers:losers.split(' '),text,goal:target?goal('#'+target,known):undefined})),
      more:w.more.map(([navy,name,ships,tons,text,source])=>({navy:navy||'-',name,ships,tons,text,source:cite([source])})),
      uboats:w.uboats?.map(([navy,count])=>({navy,count})),
      dead:w.dead.map(([navy,count,missing,part,text,from])=>({navy,count,missing,part,text,source:cite(from)}))}))
  })
  // The rows of the table add up to the ships of the list.
  for(const i of [0,1])if([...navies,'ot'].flatMap(a=>[...navies,'ot','-'].map(b=>between(i,a,b).length)).reduce((a,b)=>a+b)!==lost[i].length)throw Error('A ship of the navies is missing')
}
