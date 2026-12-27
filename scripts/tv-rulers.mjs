// The pages of rulers and consuls for the TV app: figures, ratings, popularity, battles and the comparison, worked out as src/rulerProfile.js
// and src/consulProfile.js do it. TV/RulerTV.swift shows them. Called by scripts/tv-lineages.mjs.
import {readFile} from 'node:fs/promises'
import {dated,dateText,eventsNear,grouped,kinship,spanText,yearOf} from '../src/lineageData.js'
import {means,moment,place,score,views,yearsOf} from '../src/rulerScore.js'
import {afters,ends,feel,known as sourced,says,short,starts,titles,views2,why} from '../src/rulerWords.js'

const load=async path=>JSON.parse(await readFile('public/'+path+'.json','utf8')),FIRST=-509,LAST=541
const both=run=>['en','de'].map((l,i)=>run((en,de)=>i?de:en,l)),pair=(en,de)=>[en,de],date=year=>both((t,l)=>dateText(String(year),l))
const number=(n,l,digits=0)=>n.toLocaleString(l,{minimumFractionDigits:digits,maximumFractionDigits:digits}),nth=n=>['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th'
const round=n=>+n.toFixed(4)

export async function rulerPages(data,extra,known){
  const {people,groups}=data,rulers=await load('lineages/ratings/'+data.name),consuls=extra&&await load('lineages/ratings/consuls')
  const holders=[...people.values()].filter(p=>p.ruler),named=q=>pair(q.name[0],q.name[1]||q.name[0])
  const own=key=>rulers.people[key]||consuls?.people[key],isConsul=p=>Boolean(consuls)&&!p.ruler&&!rulers.people[p.key]
  const reign=p=>{
    const span=own(p.key)?.ruled
    if(span)return [span]
    if(isConsul(p))return p.terms.map(([,a,b])=>[a,b])
    const terms=(p.terms||[]).filter(([office])=>!['consul','suffect'].includes(office)),chief=terms.filter(([office])=>office!=='caesar')
    return (chief.length?chief:terms).map(([,a,b])=>[a,b])
  }
  const field=(ratings,all)=>{
    const rated=all.map(([key,one])=>({...one,key,years:yearsOf(one.ruled?[one.ruled]:reign(people.get(key)))}))
    for(const r of rated)r.results=Object.values(views).map(weights=>score(r,r.years,weights))
    return {ratings,rated,average:means(rated)}
  }
  const main=field(rulers,Object.entries(rulers.people)),second=consuls&&field(consuls,[...Object.entries(consuls.people),...Object.entries(consuls.share).map(([key,ruled])=>[key,{...rulers.people[key],ruled}])])
  const lengths=holders.map(p=>yearsOf(reign(p))),index=[]
  if(consuls){const {pages}=await load('history/manifest');for(let i=0;i<pages.length;i++)if(pages[i][0]<=LAST+5&&pages[i][1]>=FIRST-5)index.push(...await load('history/index-'+i))}
  // Only what eventsNear() looks at.
  const roman=index.filter(row=>row[2].includes('R')&&row[0]>=FIRST-6&&row[0]<=LAST+6)
  const linked=(year,en)=>{
    const id=known.get(year+en)
    if(!id)throw Error('No event for the pages of the rulers: '+year+' '+en)
    return id
  }
  const office=new Map(extra?.years.map(([year,first,then=[]])=>[year,[...first,...then]]))

  function page(p){
    const consul=isConsul(p),{ratings,rated}=consul?second:main,say=says[consul?'consul':'ruler'],one=rated.find(r=>r.key===p.key),terms=reign(p),years=yearsOf(terms)
    const held=(p.terms||[]).filter(([id])=>id==='shogun').map(([,a,b])=>[a,b]),apart=held.length>0&&years-yearsOf(held)>1.5
    const from=terms[0][0],to=terms.at(-1)[1],times=consul?extra.held.get(p.key):[],gens=consul?p.gens?.[0]:undefined,clan=gens&&extra.families.get(gens)||[]
    function tiles(){
      const list=[],tile=(tone,sign,value,label,note)=>list.push({tone,sign,value,label,note:note||undefined})
      if(!consul||one){
        const rank=p.ruler&&place(years,lengths),half=Math.round(yearsOf(held)*2)/2
        const long=both((t,l)=>years>=1.95?number(years<10?Math.round(years*2)/2:years,l,years<10&&Math.round(years*2)%2?1:0)+t(' years',' Jahre'):years>=.95?t('about 1 year','etwa 1 Jahr'):dated(from).month&&dated(to).month&&years>.12?Math.round(years*12)+t(' months',' Monate'):t('under a year','unter einem Jahr'))
        tile(consul?4:1,'hourglass',consul&&dated(from).about?pair('about '+long[0],'etwa '+long[1]):long,say.years,apart?both((t,l)=>number(half,l,half%1?1:0)+t(' of them as shogun',' davon als Shōgun')):rank&&rank<=lengths.length/2&&pair(`${rank}${nth(rank)} longest of ${lengths.length}`,`Platz ${rank} von ${lengths.length}`))
      }
      if(consul){
        const year=times[0],born=yearOf(p.born?.[0]),last=moment(String(times.at(-1)))-moment(String(year))+1
        if(born!==null&&year>born){const age=moment(String(year))-moment(String(born));tile(2,'birthday.cake',pair('about '+age,'etwa '+age),pair('years old as consul','Jahre alt als Konsul'),times.length>1&&pair('the first time','beim ersten Mal'))}
        tile(3,'building.columns',pair(times.length+'×',times.length+'×'),pair('consul','Konsul'),times.length>1&&pair(`over ${last} years`,`in ${last} Jahren`))
        if(!one){
          const founded=moment(String(year))+753
          tile(1,'calendar',pair('Year '+founded,'Jahr '+founded),pair('since the founding of Rome','seit der Gründung Roms'),pair('as the Romans counted','nach römischer Zählung'))
          if(clan.length>1)tile(5,'person.3',pair(''+clan.length,''+clan.length),pair(`consuls of the ${gens}`,`Konsuln der ${gens}`))
        }
      }else if(p.born){
        const exact=[p.born[0],from].every(d=>dated(d).month),age=Math.floor(moment(from)-moment(p.born[0])+1e-6),about=dated(p.born[0]).about||!exact
        tile(2,'birthday.cake',pair((about?'about ':'')+age,(about?'etwa ':'')+age),pair('years old at the start','Jahre alt beim Antritt'))
      }
      const often=(p.terms||[]).filter(([id])=>['consul','suffect'].includes(id)).length
      if(often&&!consul)tile(3,'building.columns',pair(often+'×',often+'×'),pair('consul','Konsul'))
      const size=ratings.size?.[p.key]
      if(size){
        const change=Math.round((size[1]/size[0]-1)*100),by=(change>0?'+':'−')+Math.abs(change)
        tile(4,'map',both((t,l)=>number(size[1]/1000,l,1)+t(' m km²',' Mio. km²')),pair('Empire at the end','Reich am Ende'),change?pair(by+' % since the start',by+' % seit dem Antritt'):pair('as large as at the start','so groß wie beim Antritt'))
      }
      const end=ratings.end[p.key]
      if(end){
        const same=holders.filter(h=>ratings.end[h.key]===end).length
        tile(end==='natural'?6:0,end==='natural'?'leaf':'heart.slash',ends[end],pair('how it ended','so endete es'),p.ruler&&end!=='disputed'&&pair(`like ${same} of ${holders.length}`,`wie ${same} von ${holders.length}`))
      }
      const after=ratings.after[p.key]
      if(after)tile(5,'star',{deified:['Divine','Vergöttlicht'],condemned:['Condemned','Geächtet'],both:['Contested','Zwiespältig']}[after],pair('memory after death','Andenken nach dem Tod'),after==='both'&&pair('divine and condemned','vergöttlicht und geächtet'))
      return list
    }
    const rating=()=>({
      plus:one.plus,minus:one.minus,
      results:one.results.map(({total,spread,ability,bonus,proof},v)=>{
        const sign=bonus>0?'+':bonus<0?'−':'',points=sign+Math.abs(bonus),level=ratings.scale.findIndex(([least])=>total>=least)
        return {total,low:Math.max(0,total-spread),high:Math.min(100,total+spread),level,rank:place(total,rated.map(r=>r.results[v].total)),steps:[
          pair(`The mean of the marks, weighted as chosen: ${Math.round(ability)} of 100.`,`Mittel der Noten, gewichtet wie gewählt: ${Math.round(ability)} von 100.`),
          both((t,l)=>`${t(...say.start)} ${t(...starts[one.start-1])}: ${points} ${t('points','Punkte')}.`),
          both((t,l)=>t(...say.short)+' '+t(`After ${number(one.years,l,1)} years ${Math.round(proof*100)} % of the distance to the middle (50) counts.`,`Nach ${number(one.years,l,1)} Jahren zählen ${Math.round(proof*100)} % des Abstands zur Mitte (50).`)),
          pair(`Result ${total}, give or take ${spread}, because the sources are ${sourced[one.sources-1][0]}.`,`Ergebnis ${total}, plus oder minus ${spread}, denn die Quellenlage ist ${sourced[one.sources-1][1]}.`)]}
      }),
      voices:one.voices.map(mark=>({mark,word:mark===null?['unknown','unbekannt']:feel(mark)})),after:afters[ratings.after[p.key]]
    })
    const battles=()=>(one?.battles||[]).map(([year,kind,led,en,de,onMap])=>({when:date(year),kind,led:!!led,name:pair(en,de),event:onMap?linked(year,en):undefined}))
    function life(){
      if(!p.born||!p.died)return undefined
      const a=moment(p.born[0]),end=Math.max(moment(p.died[0]),moment(to)),at=text=>round(Math.max(0,Math.min(1,(moment(text)-a)/(end-a)))),lanes=new Map(),first=consul?String(times[0]):from,begin=at(first),stop=at(to)
      const label=(at,value,text)=>({at,value:both((t,l)=>dateText(value,l)),text}),share=Math.round(years/(end-a)*100)
      return {
        reigns:(consul?times.map(year=>[String(year),String(year===-1?1:year+1)]):terms).map(([x,y])=>[at(x),at(y)]),offices:apart?held.map(([x,y])=>[at(x),at(y)]):undefined,
        dots:(one?.battles||[]).map(([year,kind])=>{const same=lanes.get(year)||0;lanes.set(year,same+1);return {at:round(Math.max(0,Math.min(1,((year<0?year+1:year)+.5-a)/(end-a)))),kind,up:same}}),
        labels:[label(0,p.born[0],['born','geboren']),label(begin,first,consul?['consul','Konsul']:['comes to power','kommt an die Macht']),...!consul&&stop<.96&&stop-begin>.45?[label(stop,to,['loses power','Ende der Macht'])]:[],label(1,p.died[0],['died','gestorben'])],
        note:consul?['The bars are the years as consul.','Die Balken sind die Jahre als Konsul.']:share?pair(`${share} % of this life was spent in power.`,`${share} % dieses Lebens an der Macht.`):['Less than one percent of this life was spent in power.','Weniger als ein Prozent dieses Lebens an der Macht.']}
    }
    function none(){
      if(consul)return pair(`No rating. The marks stand for the best known ${Object.keys(ratings.people).length} consuls only, because too little is known of most others.`,`Keine Wertung. Noten gibt es nur für die ${Object.keys(ratings.people).length} bekanntesten Konsuln, denn über die meisten anderen ist zu wenig bekannt.`)
      const age=p.born&&moment(to)-moment(p.born[0])
      return why[ratings.none[p.key]||(p.terms.every(([id])=>['caesar','consul','suffect'].includes(id))?'junior':age&&age<18?'child':years<.5&&dated(from).month?'short':'unknown')]
    }
    // What only consuls have.
    function career(){
      if(!one?.steps)return undefined
      const rows=times.map((year,i)=>{
        const others=office.get(year).filter(key=>key!==p.key).slice(0,2).map(key=>named(people.get(key))),n=i+1
        return {year,office:true,name:both((t,l)=>(times.length===1?t('Consul','Konsul'):t(`Consul for the ${n}${nth(n)} time`,`Zum ${n}. Mal Konsul`))+(others.length?t(', with ',', mit ')+others.map(o=>t(...o)).join(t(' and ',' und ')):''))}
      })
      return [...rows,...one.steps.map(([year,en,de,onMap])=>({year,name:pair(en,de),event:onMap?linked(year,en):undefined}))].sort((a,b)=>a.year-b.year).map(({year,...row})=>({when:date(year),...row}))
    }
    function places(){
      const all=[...(one?.battles||[]).filter(b=>b[5]).map(([year,kind,,en,de,,lon,lat])=>[year,en,de,lon,lat,kind]),...(one?.steps||[]).filter(s=>s[3]).map(([year,en,de,,lon,lat])=>[year,en,de,lon,lat,'event'])]
        .filter(([,,,lon,lat])=>lon>-11&&lon<88&&lat>20&&lat<56).sort((a,b)=>a[0]-b[0])
      if(all.length<2)return undefined
      const spots=all.map(item=>[Math.round((item[3]+11)*78),Math.round((56-item[4])*100),item]),xs=spots.map(s=>s[0]),ys=spots.map(s=>s[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),low=Math.max(...ys)
      const wide=Math.max(940,(right-left)*1.2,(low-top)*1.25*16/9),high=wide*9/16
      return {frame:[(left+right-wide)/2,(top+low-high)/2,wide,high].map(Math.round),spots:grouped(spots,wide/50*2.1).map(([x,y,items])=>({at:[x,y],kind:['lost','open','won'].find(kind=>items.some(i=>i[5]===kind))||'event',
        rows:items.map(([year,en,de])=>({when:date(year),name:pair(en,de),event:linked(year,en)}))}))}
    }
    function family(){
      const at=year=>round((moment(String(year))-moment(String(FIRST)))/(LAST-FIRST-1)),kin=[]
      for(const key of extra.order){const q=people.get(key),how=q!==p&&kinship(people,p,q);if(how)kin.push({key,how:both((t,l)=>t(...how)+', '+extra.held.get(key).map(y=>dateText(String(y),l)).slice(0,2).join(', '))})}
      if(clan.length<2&&!kin.length)return undefined
      const all=clan.flatMap(key=>extra.held.get(key).map(year=>[year,key])).sort((a,b)=>a[0]-b[0])
      return {kin,...clan.length>1&&{marks:all.map(([year])=>at(year)),own:times.map(at),axis:[-400,-200,1,200,400].map(year=>({at:at(year),value:date(year)})),
        text:both((t,l)=>{const [a,b]=[all[0][0],all.at(-1)[0]].map(y=>dateText(String(y),l));return t(`${clan.length} consuls with the family name of the ${gens} are listed here, the first in ${a}, the last in ${b}. Not all of them were related.`,`${clan.length} Konsuln mit dem Familiennamen der ${gens} stehen hier, der erste ${a}, der letzte ${b}. Nicht alle waren verwandt.`)})}}
    }
    function around(){
      const year=times[0],side=at=>({when:date(at),keys:(office.get(at)||[]).slice(0,4)})
      return [side(year===1?-1:year-1),side(year),side(year===-1?1:year+1)]
    }
    function meanwhile(){
      const seen=new Set(),rows=[]
      for(const year of times)for(const found of eventsNear(roman,year)){
        const id=found[0]+found[9]
        if(!seen.has(id)){seen.add(id);rows.push({when:date(found[0]),name:pair(found[9],found[10]),office:found[0]===year||undefined,event:linked(found[0],found[9])})}
      }
      return rows.length?rows:undefined
    }
    return {consul:consul||undefined,tiles:tiles(),rating:one?rating():undefined,none:one?undefined:none(),battles:battles(),life:life(),...consul&&{career:career(),places:places(),family:family(),...!one&&{around:around(),meanwhile:meanwhile()}}}
  }

  const list=({ratings,rated,average},say)=>({scale:ratings.scale.map(([,en,de])=>[en,de]),bounds:ratings.scale.map(([least])=>least),voices:ratings.voices,sources:ratings.sources.map(([label])=>label),average:average.map(round),
    count:rated.length,rated:rated.map(r=>({key:r.key,totals:r.results.map(x=>x.total),marks:r.marks,years:round(r.years),won:(r.battles||[]).filter(b=>b[1]==='won').length})),
    words:{rated:say.rated,long:say.long,marks:say.marks,quiet:say.quiet}})
  const pages={}
  for(const p of people.values())if(p.ruler||rulers.people[p.key]||(p.list&&consuls))pages[p.key]=page(p)
  // The shoguns in their order, each term of its own.
  let line
  if(data.name==='shoguns'){
    const all=holders.flatMap(h=>h.terms.map(([,a,b])=>({h,a,b}))).sort((x,y)=>moment(x.a)-moment(y.a)),low=moment(all[0].a),high=moment(all.at(-1).b),at=text=>round((moment(text)-low)/(high-low))
    line={terms:all.map(({h,a,b})=>({key:h.key,from:at(a),to:at(b),tone:groups.find(g=>g.id===h.group).color,when:both((t,l)=>spanText(a,b,l))})),axis:[1200,1300,1400,1500,1600,1700,1800].map(year=>({at:at(String(year)),value:pair(''+year,''+year)}))}
    for(const h of holders){
      const own=all.map((term,i)=>term.h===h?i:-1).filter(i=>i>=0),near=term=>{if(!term)return undefined;const kin=kinship(people,h,term.h);return {key:term.h.key,when:both((t,l)=>spanText(term.a,term.b,l)),kin:kin?pair('his '+kin[0],'sein '+kin[1]):undefined}}
      pages[h.key].heirs={before:near(all[own[0]-1]),after:near(all[own.at(-1)+1]),place:own.length>1?pair(`Shogun ${own.map(i=>i+1).join(' and ')} in the line`,`Shōgun Nummer ${own.map(i=>i+1).join(' und ')} der Reihe`):pair(`Shogun ${own[0]+1} in the line`,`Shōgun Nummer ${own[0]+1} der Reihe`)}
    }
  }
  // The app reads a page when it opens, so each one is packed as text of its own.
  for(const key in pages)pages[key]=JSON.stringify(pages[key])
  return {views:Object.values(views2),marks:titles,short,rulers:list(main,says.ruler),consuls:second&&list(second,says.consul),line,pages}
}
