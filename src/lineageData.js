// People who followed each other in an office, as scripts/lineages.py writes them. This file knows no page.
// A date is text: year, year-month or year-month-day, with a minus before Christ and ~ for "about".
export const dated=text=>{
  const [,about,y,m,d]=/^(~?)(-?\d+)(?:-(\d\d))?(?:-(\d\d))?$/.exec(text)
  return {about:Boolean(about),year:+y,month:+m||0,day:+d||0}
}
export const yearOf=text=>text?dated(text).year:null
const era=(year,language,always)=>year<0?-year+(language==='de'?' v. Chr.':' BCE'):year<100||always?year+(language==='de'?' n. Chr.':' CE'):String(year)
/** The year alone, or with exact also day and month. */
export function dateText(text,language,exact=false){
  const {about,year,month,day}=dated(text),of=era(year,language)
  const start=exact&&month?new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{month:'long',day:day?'numeric':undefined,timeZone:'UTC'}).format(new Date(Date.UTC(2000,month-1,day||1)))+' ':''
  return (about?language==='de'?'um ':'c. ':'')+start+of
}
/** 27 BCE to 14 CE, 69 to 79 CE, 306–337, 268. */
export function spanText(first,last,language){
  const a=dated(first),b=dated(last),to=language==='de'?' bis ':' to '
  if(a.year===b.year)return dateText(a.about||b.about?'~'+a.year:String(a.year),language)
  const about=(d,text)=>(d.about?language==='de'?'um ':'c. ':'')+text
  if(a.year<0&&b.year<0)return about(a,String(-a.year))+'–'+dateText((b.about?'~':'')+b.year,language)
  if(a.year<0)return about(a,era(a.year,language))+to+about(b,era(b.year,language,true))
  return about(a,String(a.year))+'–'+about(b,b.year<100?era(b.year,language):String(b.year))
}
const born=p=>yearOf(p.terms?.[0][1]??p.born?.[0]??p.died?.[0])??9999
/** Who stands above a person in the tree: [key, 0 child, 1 through the mother, 2 adopted]. A father who held the office counts before an adoption. */
export function above(people,p){
  const has=key=>key&&people.has(key)
  if(has(p.father)&&people.get(p.father).ruler)return [p.father,0]
  if(has(p.adopted))return [p.adopted,2]
  if(has(p.father))return [p.father,0]
  return has(p.mother)?[p.mother,1]:null
}
/** Rows [key, parent, kind] for throneTree() in familyTree.js, in groups of people who belong together. Others stand between
 *  two holders of the office where they join them. Everybody comes after their parent. alone holds those without any relative here. */
export function forest(people,holders){
  const up=new Map(),kids=new Map()
  for(const key of holders)for(let at=key;at&&!up.has(at);){
    let line=above(people,people.get(at))
    // Nobody can stand above their own ancestor.
    for(let k=line?.[0];k;k=up.get(k)?.[0])if(k===at){line=null;break}
    up.set(at,line)
    if(line)kids.set(line[0],[...kids.get(line[0])||[],at])
    at=line?.[0]
  }
  const first=key=>Math.min(born(people.get(key)),...(kids.get(key)||[]).map(first)),trees=[],alone=[]
  for(let [root,line] of up){
    if(line)continue
    // Ancestors who lead to one person only are left out.
    while(!holders.has(root)&&kids.get(root)?.length===1)root=kids.get(root)[0]
    const rows=[],add=(key,parent,kind)=>{
      rows.push([key,parent,kind])
      for(const kid of [...kids.get(key)||[]].sort((a,b)=>first(a)-first(b)))add(kid,key,up.get(kid)[1])
    }
    add(root,null,0)
    rows.length>1?trees.push(rows):alone.push(root)
  }
  const start=rows=>Math.min(...rows.map(([key])=>holders.has(key)?born(people.get(key)):9999))
  return {trees:trees.sort((a,b)=>start(a)-start(b)),alone}
}
/** Joins the trees of forest() where a marriage or a parent who never ruled connects them: the rows between get the kind 3
 *  for a marriage. A tree hangs below the older one, because its first person has a place free above. */
export function joined(people,{trees,alone}){
  const all=[...trees,...alone.map(key=>[[key,null,0]])],born=p=>yearOf(p.terms?.[0][1])??9999
  const start=rows=>Math.min(...rows.map(([key])=>people.get(key).ruler?born(people.get(key)):9999))
  all.sort((a,b)=>start(a)-start(b))
  const home=new Map(all.flatMap(rows=>rows.map(([key])=>[key,rows])))
  for(const rows of [...all]){
    // The shortest way up from the first person, through one marriage at most and past nobody who has a box already.
    const root=rows[0][0],seen=new Set([root]),ways=[[root,[],false]]
    for(const [at,way,married] of ways){
      const other=home.get(at)
      if(other&&other!==rows){
        rows[0]=way[0]
        other.push(...way.slice(1).reverse(),...rows)
        for(const [key] of [...way,...rows])home.set(key,other)
        all.splice(all.indexOf(rows),1)
        break
      }
      if(way.length>3||other&&at!==root)continue
      const p=people.get(at)
      for(const [key,kind] of [[p.father,0],[p.mother,1],[p.adopted,2],...married?[]:(p.partners||[]).map(key=>[key,3])]){
        if(!people.has(key)||seen.has(key))continue
        seen.add(key)
        ways.push([key,[...way,[at,key,kind]],married||kind===3])
      }
    }
  }
  return {trees:all.filter(rows=>rows.length>1),alone:all.filter(rows=>rows.length===1).map(([[key]])=>key)}
}
/** What q was to p, by father and adoption: [English, German], or null where they show no near kinship. All words are for men. */
export function kinship(people,p,q){
  const father=one=>one&&people.get(one.father),adopted=one=>one&&people.get(one.adopted)
  const f=father(p),g=father(q)
  if(f===q)return ['father','Vater']
  if(g===p)return ['son','Sohn']
  if(adopted(p)===q&&f&&f===g)return ['brother, who adopted him','Bruder, der ihn adoptierte']
  if(adopted(q)===p&&f&&f===g)return ['brother, whom he adopted','Bruder, den er adoptierte']
  if(adopted(p)===q)return ['adoptive father','Adoptivvater']
  if(adopted(q)===p)return ['adopted son','Adoptivsohn']
  if(f&&f===g)return ['brother','Bruder']
  if(father(f)===q)return ['grandfather','Großvater']
  if(father(g)===p)return ['grandson','Enkel']
  if(father(f)&&father(f)===g)return ['uncle','Onkel']
  if(father(g)&&father(g)===f)return ['nephew','Neffe']
  if(father(f)&&father(f)===father(g))return ['cousin','Vetter']
  return null
}
/** Rows of the event index for a Roman year, the most important first, or those of the nearest years where it has none. */
export function eventsNear(rows,year,reach=5){
  // 1 BCE is 0 here, so that no year is missing. Wrecks are dated to a round year and journeys have a list of their own.
  const roman=rows.filter(row=>row[2].includes('R')&&row[3]!=='x'&&!/^Wreck/.test(row[9])),line=y=>y<0?y+1:y,gap=row=>Math.abs(line(row[0])-line(year))
  const least=Math.min(...roman.map(gap))
  return least>reach?[]:roman.filter(row=>gap(row)===least).sort((a,b)=>a[0]-b[0]||b[4]-a[4]).slice(0,6)
}
/** Points closer than a gap go into one group: [[x, y, items]]. */
export function grouped(points,gap){
  const found=[]
  for(const [x,y,item] of points){
    const near=found.find(g=>Math.hypot(g[0]-x,g[1]-y)<gap)
    near?near[2].push(item):found.push([x,y,[item]])
  }
  return found
}
