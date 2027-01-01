import {fetch} from './files.js'
import {forest} from './lineageData.js'

// The consuls of Rome year by year, beside the emperors of lineage.js. scripts/consuls.py builds the data: people like those
// of a lineage and years as [year, consuls, consuls who took over during the year, note].
const color='#8a5a34'
/** Adds the consuls to the people of data and gives lineage.js one more view with its own order, facts and words. */
export async function add(data){
  const response=await fetch('./lineages/rome-consuls.json',{cache:'no-cache'})
  if(!response.ok)throw Error('rome-consuls')
  const {people,years,notes}=await response.json(),all=data.people,order=[],held=new Map()
  for(const p of people)all.set(p.key,Object.assign(p,{folder:'rome-consuls',color}))
  for(const [year,first,second=[]] of years)for(const [list,office] of [[first,'consul'],[second,'suffect']])for(const key of list){
    const p=all.get(key)
    if(!held.has(key)){
      held.set(key,[])
      order.push(key)
      // Who also ruled keeps the place among the emperors.
      p.list=!p.ruler
    }
    held.get(key).push(year)
    p.terms=[...p.terms||[],[office,String(year),String(year)]]
  }
  const families=new Map()
  for(const key of order)for(const gens of all.get(key).gens||[])families.set(gens,[...families.get(gens)||[],key])
  let search='',family='',year=-509
  const first=years[0][0],last=years.at(-1)[0],row=new Map(years.map(entry=>[entry[0],entry]))
  const beside=(p,at)=>{const [,a,b=[]]=row.get(at);return [...a,...b].filter(key=>key!==p.key)}

  function view(ui){
    const {t,make,press,words,name,face,date,tone,plain,body,say,visit,drawing}=ui
    const tools=make('div','overviewTools'),rows=make('div','consulYears'),find=Object.assign(make('input'),{type:'search',value:search,placeholder:t('Search a name or year','Name oder Jahr suchen')})
    const list=make('select'),slider=Object.assign(make('input'),{type:'range',min:first,max:last,step:1,value:year}),shown=make('output')
    find.setAttribute('aria-label',find.placeholder)
    list.setAttribute('aria-label',t('Family','Familie'))
    slider.setAttribute('aria-label',t('Year','Jahr'))
    list.append(new Option(t('All families','Alle Familien'),''),...[...families].filter(([,keys])=>keys.length>2).sort(([a],[b])=>a.localeCompare(b)).map(([gens,keys])=>new Option(`${gens} (${keys.length})`,gens)))
    list.value=family
    const one=key=>{
      const p=all.get(key)
      return tone(press('consul',()=>visit(key),p.picture&&face(p),name(p)),p)
    }
    const century=y=>y<0?-Math.ceil(-y/100):Math.ceil(y/100)
    function lines(){
      const asked=plain(search.trim()).split(/\s+/).filter(Boolean),own=family&&new Set(families.get(family)),number=/^-?\d+$/.test(asked[0])?+asked.shift():null
      const text=key=>plain(all.get(key).name.join(' '))
      const some=years.filter(([y,a,b=[]])=>(number===null||Math.abs(y)===Math.abs(number))&&(!own||[...a,...b].some(key=>own.has(key)))&&asked.every(word=>[...a,...b].some(key=>text(key).includes(word))))
      const parts=[]
      let at,box
      for(const [y,a,b=[],note] of some){
        if(century(y)!==at){
          at=century(y)
          box=make('section','consulCentury',make('h3','',y<0?t(`${-at}${['th','st','nd','rd'][-at]||'th'} century BCE`,`${-at}. Jahrhundert v. Chr.`):t(`${at}${['th','st','nd','rd'][at]||'th'} century CE`,`${at}. Jahrhundert n. Chr.`)))
          parts.push(box)
        }
        const el=make('div','consulYear',make('b','',date(String(y))),make('div','',...a.map(one),b.length>0&&make('span','',t('then: ','danach: ')),...b.map(one),note!==undefined&&make('small','',words(notes[note]))))
        el.dataset.year=y
        box.append(el)
      }
      rows.classList.toggle('few',some.length<120)
      rows.replaceChildren(...own?[...tree()]:[],...parts.length?parts:[make('p','overviewNone',t('Nothing found.','Nichts gefunden.'))])
      say(`${some.length} ${t('years','Jahre')}`)
    }
    // How the consuls of one family descend from each other, as far as their fathers are known.
    function tree(){
      const {trees}=forest(all,new Set(families.get(family)))
      return trees.length?[make('p','overviewLead',t('Lines lead from a father to his child. Where nothing is known of a father, the consul stands only in the list below.','Linien führen vom Vater zum Kind. Ist über den Vater nichts bekannt, steht der Konsul nur in der Liste darunter.')),drawing(trees.flat())]:[]
    }
    const show=()=>{shown.textContent=date(String(year));slider.value=year}
    const go=()=>{
      let best
      for(const el of rows.querySelectorAll('[data-year]'))if(+el.dataset.year<=year)best=el
      best?.scrollIntoView({block:'start'})
    }
    slider.oninput=()=>{year=+slider.value||1;show();go()}
    find.oninput=()=>{search=find.value;lines();body.scrollTop=0}
    list.onchange=()=>{family=list.value;lines();body.scrollTop=0}
    tools.append(find,list,make('label','consulSlider',slider,shown))
    tools.classList.add('fixed')
    show()
    lines()
    return [make('p','overviewLead',t('Two consuls led Rome each year and gave the year its name. Under the emperors others took over after some months; of these the list has only those whose year is known. For the first two centuries of the Republic the ancient lists themselves are uncertain.','Zwei Konsuln führten Rom jeweils ein Jahr lang und gaben dem Jahr seinen Namen. Unter den Kaisern übernahmen nach einigen Monaten andere; von ihnen nennt die Liste nur die, deren Jahr bekannt ist. Für die ersten zwei Jahrhunderte der Republik sind schon die antiken Listen unsicher.')),tools,rows]
  }
  return {
    id:'consuls',name:['Consuls','Konsuln'],rulers:['Emperors','Kaiser'],order,years,notes,held,families,view,
    about(p,{t}){
      const ys=held.get(p.key),n=ys.length,gens=p.gens?.[0]
      return [gens&&t(`From the ${gens} family.`,`Aus der Familie der ${gens}.`),n>2?t(`Consul ${n} times.`,`${n}-mal Konsul.`):n>1?t('Consul twice.','Zweimal Konsul.'):t('Consul.','Konsul.'),t('The lists of consuls tell no more about this person.','Mehr berichten die Listen der Konsuln über diese Person nicht.')].filter(Boolean).join(' ')
    },
    facts(p,{t,make,chip,date}){
      return held.get(p.key).map(year=>{const keys=beside(p,year);return keys.length&&[t('With ','Mit ')+date(String(year)),make('div','orderChips',...keys.slice(0,8).map(key=>chip(all.get(key))))]}).filter(Boolean)
    },
    keep:()=>({search,family,year}),
    restore(was){if(was)({search,family,year}=was)}
  }
}
