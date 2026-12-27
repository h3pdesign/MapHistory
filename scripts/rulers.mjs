// Ratings, battles and ends of the rulers for their pages: node scripts/rulers.mjs
// Reads data/rulers/NAME.txt, whose first lines explain the format, and writes public/lineages/ratings/NAME.json.
// Titles of battles must be events of the map or be given in both languages. For Rome it adds how large the Empire was before
// and at the end of each rule, measured on the map of public/rome/phases.json. For consuls it adds the places of battles and events. src/rulerProfile.js shows it all.
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {dated} from '../src/lineageData.js'

const root=new URL('../',import.meta.url),json=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'))
const {pages}=await json('public/history/manifest.json'),events=new Map()
for(const i of pages.keys())for(const row of await json(`public/history/index-${i}.json`))events.set(row[0]+' '+row[9],[row[10],row[5],row[6]])
const pair=(text,size=2)=>{
  const parts=text.split('|').map(part=>part.trim())
  if(parts.length!==size||!parts.every(Boolean))throw Error(size+' parts expected: '+text)
  return parts
}
const marks=text=>text.trim().split(/\s+/).map(mark=>{
  if(mark==='-')return null
  if(!/^(\d|10)$/.test(mark))throw Error('no mark: '+mark)
  return +mark
})

/** Size of the Empire in thousands of square kilometres in a year, without the parts that others ruled. */
async function empire(){
  const {units,areas,rulers}=await json('public/rome/phases.json'),rad=Math.PI/180
  const sizes=areas.map(rings=>{
    let sum=0
    for(const ring of rings){
      const points=[]
      let x=0,y=0
      for(let i=0;i<ring.length;i+=2)points.push([(x+=ring[i])/1000*rad,Math.sin((y+=ring[i+1])/1000*rad)])
      points.forEach(([x,y],i)=>{const [u,v]=points[(i+1)%points.length];sum+=(u-x)*(y+v)/2})
    }
    return Math.abs(sum)*6371**2/1000
  })
  return year=>{
    if(year<-91||year>395)return null
    const at=rows=>rows.filter(([from,to])=>from<=year&&year<=to),own=new Set(at(units).filter(unit=>unit[2]==='r').flatMap(unit=>unit[7]))
    for(const row of at(rulers))for(const area of row[5])own.delete(area)
    return Math.round([...own].reduce((sum,area)=>sum+sizes[area],0))
  }
}

await mkdir(new URL('public/lineages/ratings/',root),{recursive:true})
for(const file of (await readdir(new URL('data/rulers/',root))).filter(file=>file.endsWith('.txt'))){
  // The consuls have ratings of their own, beside the emperors of the same lineage.
  const name=file.slice(0,-4),lineage=name==='consuls'?'rome':name,{people}=await json(`public/lineages/${lineage}.json`),keys=new Map(people.map(p=>[p.key,p]))
  if(lineage==='rome')for(const p of (await json('public/lineages/rome-consuls.json')).people)keys.set(p.key,p)
  const data={scale:[],voices:[],sources:[],end:{},after:{},none:{},people:{}}
  let one
  for(const [i,line] of (await readFile(new URL('data/rulers/'+file,root),'utf8')).split('\n').entries())try{
    if(!line.trim()||line[0]==='#')continue
    const head=/^\[(\w+)\] (.+)$/.exec(line)
    if(head){
      const [,key,rest]=head,[a,b,start,sources]=pair(rest,4)
      if(!keys.has(key)||data.people[key])throw Error('unknown or twice: '+key)
      one=data.people[key]={marks:marks(a),voices:marks(b),start:+start,sources:+sources}
      if(one.marks.length!==6||one.voices.length!==4||!(start>=1&&start<=5&&sources>=1&&sources<=3))throw Error('marks')
      continue
    }
    const share=/^share (\w+): (.+) to (.+)$/.exec(line)
    if(share){(data.share??={})[share[1]]=share.slice(2);continue}
    const [,kind,which,value]=/^(\w+)(?: (\w+))?: (.+)$/.exec(line)
    if(kind==='scale'){const [from,...words]=pair(value,3);data.scale.push([+from,...words])}
    else if(kind==='voice')data.voices.push(pair(value,3).slice(1))
    else if(kind==='source')data.sources.push(pair(value))
    else if(['end','after','none'].includes(kind))for(const key of value.split(' ')){
      if(!keys.has(key)||data[kind][key])throw Error('unknown or twice: '+key)
      data[kind][key]=which
    }else if(kind==='ruled')one.ruled=value.split(' to ')
    else if(kind==='plus'||kind==='minus')one[kind]=pair(value)
    else if(kind==='battle'){
      const [,year,result,by,title]=/^(-?\d+) (won|lost|open) (led|sent) (.+)$/.exec(value),known=events.get(year+' '+title)
      const words=known?[title,known[0]]:pair(title)
      ;(one.battles??=[]).push([+year,result,by==='led'?1:0,...words,known?1:0,...known&&name==='consuls'?known.slice(1):[]])
    }else if(kind==='post'){
      const [year,...words]=pair(value,3)
      ;(one.steps??=[]).push([+year,...words,0])
    }else if(kind==='event'){
      const [,year,title]=/^(-?\d+) (.+)$/.exec(value),known=events.get(year+' '+title)
      if(!known)throw Error('no event of the map: '+value)
      ;(one.steps??=[]).push([+year,title,known[0],1,...known.slice(1)])
    }else throw Error('unknown line')
  }catch(error){throw Error(`${file}:${i+1}: ${error.message}`)}
  if(name==='rome'){
    const size=await empire()
    for(const p of keys.values()){
      // Rulers of a part of the Empire and those of less than three years are left out.
      const terms=p.key==='caesar'?[['',...data.people.caesar.ruled]]:p.group!=='-'&&(p.terms||[]).filter(([office])=>office==='emperor')
      if(!terms?.length)continue
      const from=Math.min(...terms.map(term=>dated(term[1]).year)),to=Math.max(...terms.map(term=>dated(term[2]).year)),sizes=[size(from===1?-1:from-1),size(to)]
      if(to-from>2&&sizes.every(Boolean))(data.size??={})[p.key]=sizes
    }
  }
  for(const one of Object.values(data.people)){one.battles?.sort((a,b)=>a[0]-b[0]);one.steps?.sort((a,b)=>a[0]-b[0])}
  const text=JSON.stringify(data)
  await writeFile(new URL(`public/lineages/ratings/${name}.json`,root),text)
  console.log(name,Object.keys(data.people).length,'rated,',Math.round(text.length/1000),'KB')
}
