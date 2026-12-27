import {createElement,ArrowRight,Cake,Calendar,Coins,Crown,Flag,Hammer,Handshake,Hourglass,Landmark,Map as Realm,MapPin,Scale,Send,Skull,Sprout,Star,Swords,ThumbsDown,ThumbsUp,Users} from 'lucide'
import {fetch} from './files.js'
import {dated,kinship,spanText,yearOf} from './lineageData.js'
import {criteria,means,moment,place,score,views,yearsOf} from './rulerScore.js'
import {consulProfile} from './consulProfile.js'
import './rulerProfile.css'

// What the page of a ruler shows beside the dates of lineage.js: figures of the reign, a meter for how capable the ruler was,
// popularity, battles and a comparison. The marks are a judgement and stand in data/rulers, scripts/rulers.mjs builds the
// files and rulerScore.js is the model. Consuls have the same page with marks of their own, compared only with each other, and
// a few cards more from consulProfile.js.
const signs=[Swords,Scale,Coins,Handshake,Landmark,Sprout]
const titles=[['War','Krieg'],['Administration and law','Verwaltung und Recht'],['Finances','Finanzen'],['Politics','Politik'],['Buildings and culture','Bauten und Kultur'],['What came after','Nachfolge und Erbe']]
const short=[['War','Krieg'],['Law','Recht'],['Money','Geld'],['Politics','Politik'],['Culture','Kultur'],['Legacy','Erbe']]
const views2={even:['All alike','Alles gleich'],war:['War','Krieg'],peace:['Peace','Frieden'],legacy:['Lasting works','Bleibendes']}
const ends={natural:['Natural death','Natürlicher Tod'],murdered:['Murdered','Ermordet'],executed:['Put to death','Hingerichtet'],battle:['Fell in battle','In der Schlacht gefallen'],suicide:['Took their own life','Selbsttötung'],captivity:['Died in captivity','In Gefangenschaft gestorben'],accident:['Accident','Unfall'],disputed:['Disputed','Umstritten']}
const afters={deified:['Raised to the gods after death','Nach dem Tod vergöttlicht'],condemned:['Memory condemned after death','Andenken nach dem Tod geächtet'],both:['Raised to the gods and also condemned','Vergöttlicht und auch geächtet']}
const results={won:['Won','Gewonnen'],lost:['Lost','Verloren'],open:['Undecided','Unentschieden']}
const starts=[['very easy','sehr leicht'],['easy','leicht'],['normal','normal'],['hard','schwer'],['desperate','verzweifelt']]
const known=[['thin','dünn'],['fair','mittel'],['good','gut']]
const why={
  child:['No rating: a child or youth in whose name others governed.','Keine Wertung: ein Kind oder Jugendlicher, in dessen Namen andere regierten.'],
  others:['No rating: others governed in this ruler’s name.','Keine Wertung: In diesem Namen regierten andere.'],
  junior:['No rating: only a junior emperor, who never ruled alone.','Keine Wertung: nur Unterkaiser, der nie selbst regierte.'],
  short:['No rating: the rule was too short for a fair judgement.','Keine Wertung: Die Herrschaft war zu kurz für ein gerechtes Urteil.'],
  unknown:['No rating: too little is known about this rule.','Keine Wertung: Über diese Herrschaft ist zu wenig bekannt.']
}
const load=async path=>{
  const response=await fetch(path,{cache:'no-cache'})
  if(!response.ok)throw Error(path)
  return response.json()
}

/** Reads the ratings beside the people of a lineage. data is what load() in lineage.js gives. */
export async function openProfiles(data){
  const [rulers,shapes,consuls]=await Promise.all([load(`./lineages/ratings/${data.name}.json`),load('./lineages/cut/museum.json'),data.extra&&load('./lineages/ratings/consuls.json')])
  const holders=[...data.people.values()].filter(p=>p.ruler)
  // Sulla and Caesar are judged beside the emperors on their own pages and lend their marks to the comparison of the consuls.
  const own=key=>rulers.people[key]||consuls?.people[key],isConsul=p=>Boolean(consuls)&&!p.ruler&&!rulers.people[p.key]
  const reign=p=>{
    const span=own(p.key)?.ruled
    if(span)return [span]
    if(isConsul(p))return p.terms.map(([,a,b])=>[a,b])
    const terms=(p.terms||[]).filter(([office])=>!['consul','suffect'].includes(office)),chief=terms.filter(([office])=>office!=='caesar')
    return (chief.length?chief:terms).map(([,a,b])=>[a,b])
  }
  const field=(ratings,all)=>{
    const rated=all.map(([key,one])=>({...one,key,years:yearsOf(one.ruled?[one.ruled]:reign(data.people.get(key)))}))
    return {ratings,rated,average:means(rated)}
  }
  const main=field(rulers,Object.entries(rulers.people)),second=consuls&&field(consuls,[...Object.entries(consuls.people),...Object.entries(consuls.share).map(([key,ruled])=>[key,{...rulers.people[key],ruled}])])
  const lengths=holders.map(p=>yearsOf(reign(p)))
  let weights='even',other=''

  const has=p=>p.ruler||Boolean(rulers.people[p.key])||Boolean(p.list&&consuls)
  /** The cut-out of a bust or coin that the museum has, or nothing. */
  const cut=p=>['bust','coin'].includes(shapes[data.name]?.[p.key]?.[0])&&`./lineages/cut/${data.name}/${p.key}.webp`

  function page(p,tools){
    const {t,make,press,words,name,face,date,visit,event}=tools,consul=isConsul(p),{ratings,rated,average}=consul?second:main
    const german=t(0,1)===1,number=(n,digits=0)=>n.toLocaleString(german?'de':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits})
    const icon=node=>createElement(node,{'aria-hidden':'true'}),one=rated.find(r=>r.key===p.key),terms=reign(p),years=yearsOf(terms)
    const card=(kind,title,...parts)=>make('section','rulerCard '+kind,make('h3','',title),...parts.flat())
    const office=(p.terms||[]).filter(([id])=>id==='shogun').map(([,a,b])=>[a,b]),apart=office.length>0&&years-yearsOf(office)>1.5
    const more=p.list&&data.extra?consulProfile(p,one,data,{...tools,card}):null
    const about=text=>dated(text).about,from=terms[0][0],to=terms.at(-1)[1]

    // Nobody ruled as a consul: what counts there is the time from the first high command or office to the last.
    const say=consul?{
      years:['in public life','im öffentlichen Leben'],long:['Years in public life','Jahre im öffentlichen Leben'],rated:['rated consuls','bewerteten Konsuln'],
      short:['A short career proves little.','Eine kurze Laufbahn beweist wenig.'],start:['The times were','Die Zeiten waren'],
      marks:['The line marks the mean of all rated consuls.','Der Strich zeigt das Mittel aller bewerteten Konsuln.'],quiet:['No great battle under this command is known.','Unter diesem Befehl ist keine große Schlacht bekannt.'],
      strip:['Every rated consul by result, with Sulla and Caesar. A tap on a face opens the page.','Alle bewerteten Konsuln nach Ergebnis, dazu Sulla und Caesar. Ein Tipp auf ein Gesicht öffnet die Seite.']
    }:{
      years:['in power','an der Macht'],long:['Years in power','Jahre an der Macht'],rated:['rated rulers','bewerteten Herrschern'],
      short:['A short rule proves little.','Eine kurze Herrschaft beweist wenig.'],start:['Conditions at the start were','Die Lage beim Antritt war'],
      marks:['The line marks the mean of all rated rulers.','Der Strich zeigt das Mittel aller bewerteten Herrscher.'],quiet:['No great battle is known from this rule.','Aus dieser Herrschaft ist keine große Schlacht bekannt.'],
      strip:['Every rated ruler by result. A tap on a face opens the page.','Alle bewerteten Herrscher nach Ergebnis. Ein Tipp auf ein Gesicht öffnet die Seite.']
    }

    // The figures of the reign.
    function tiles(){
      const list=make('ul','rulerTiles'),tile=(color,sign,value,label,note)=>list.append(make('li','c'+color,icon(sign),make('strong','',value),make('span','',label),note&&make('small','',note)))
      const long=years>=1.95?number(years<10?Math.round(years*2)/2:years,years<10&&Math.round(years*2)%2?1:0)+t(' years',' Jahre'):years>=.95?t('about 1 year','etwa 1 Jahr'):dated(from).month&&dated(to).month&&years>.12?Math.round(years*12)+t(' months',' Monate'):t('under a year','unter einem Jahr')
      const rank=p.ruler&&place(years,lengths)
      // Some shoguns held the power before or after their years in the office.
      const held=apart?Math.round(yearsOf(office)*2)/2:0,inOffice=apart&&t(`${number(held,held%1?1:0)} of them as shogun`,`${number(held,held%1?1:0)} davon als Shōgun`)
      if(!consul||one)tile(consul?4:1,Hourglass,(consul&&about(from)?t('about ','etwa '):'')+long,words(say.years),inOffice||rank&&rank<=lengths.length/2&&t(`${rank}${['th','st','nd','rd'][rank%100>10&&rank%100<14?0:rank%10]||'th'} longest of ${lengths.length}`,`Platz ${rank} von ${lengths.length}`))
      if(consul)for(const [color,kind,...rest] of more.tiles())tile(color,{age:Cake,office:Landmark,year:Calendar,gens:Users}[kind],...rest)
      else if(p.born){
        // Where only the year is known, the age is the difference of the years and may be one too high.
        const exact=[p.born[0],from].every(d=>dated(d).month),age=Math.floor(moment(from)-moment(p.born[0])+1e-6)
        tile(2,Cake,(about(p.born[0])||!exact?t('about ','etwa '):'')+age,t('years old at the start','Jahre alt beim Antritt'))
      }
      const times=(p.terms||[]).filter(([office])=>['consul','suffect'].includes(office)).length
      if(times&&!consul)tile(3,Landmark,times+'×',t('consul','Konsul'))
      const size=ratings.size?.[p.key]
      if(size){
        const change=Math.round((size[1]/size[0]-1)*100)
        tile(4,Realm,number(size[1]/1000,1)+t(' m km²',' Mio. km²'),t('Empire at the end','Reich am Ende'),change?(change>0?'+':'−')+Math.abs(change)+t(' % since the start',' % seit dem Antritt'):t('as large as at the start','so groß wie beim Antritt'))
      }
      const end=ratings.end[p.key]
      if(end){
        const same=holders.filter(h=>ratings.end[h.key]===end).length
        tile(end==='natural'?'n':0,end==='natural'?Sprout:Skull,words(ends[end]),t('how it ended','so endete es'),p.ruler&&end!=='disputed'&&t(`like ${same} of ${holders.length}`,`wie ${same} von ${holders.length}`))
      }
      const after=ratings.after[p.key]
      if(after)tile(5,Star,words({deified:['Divine','Vergöttlicht'],condemned:['Condemned','Geächtet'],both:['Contested','Zwiespältig']}[after]),t('memory after death','Andenken nach dem Tod'),after==='both'&&t('divine and condemned','vergöttlicht und geächtet'))
      return list
    }

    // Everything that depends on the chosen weights is drawn again when they change.
    const result=r=>score(r,r.years,views[weights]),level=total=>ratings.scale.findIndex(([least])=>total>=least)
    const word=total=>words(ratings.scale[level(total)].slice(1))
    const meter=make('div','rulerMeter'),strip=make('div','rulerStrip'),duel=make('div','rulerDuel')
    function drawMeter(){
      const {total,spread,ability,bonus,proof}=result(one),point=(value,r)=>{const a=Math.PI*(1-value/100);return `${(100+r*Math.cos(a)).toFixed(2)} ${(100-r*Math.sin(a)).toFixed(2)}`}
      const arc=(a,b,r)=>`M${point(a,r)}A${r} ${r} 0 0 1 ${point(b,r)}`,bounds=[...ratings.scale.map(([least])=>least)].reverse(),dial=make('div','rulerDial')
      dial.innerHTML=`<svg viewBox="0 0 200 112" role="img" aria-label="${total} ${t('of','von')} 100">${bounds.map((least,i)=>{const next=bounds[i+1]??100;return `<path class="l${4-i}${total>=least&&(total<next||next===100)?' on':''}" d="${arc(least+(i?.7:0),next-(next===100?0:.7),84)}"/>`}).join('')}
        <path class="range" d="${arc(Math.max(0,total-spread),Math.min(100,total+spread),68)}"/><path class="needle" d="M${point(total,74)}L${point(total,94)}"/></svg>`
      dial.append(make('strong','',String(total)),make('span','',word(total)))
      const n=(value,digits=0)=>(value>0?'+':value<0?'−':'')+number(Math.abs(value),digits)
      const steps=make('details','rulerSums',make('summary','',t('How this is worked out','So wird gerechnet')),make('ol','',
        make('li','',t(`The mean of the marks, weighted as chosen: ${number(ability)} of 100.`,`Mittel der Noten, gewichtet wie gewählt: ${number(ability)} von 100.`)),
        make('li','',`${words(say.start)} ${words(starts[one.start-1])}: ${n(bonus)||0} ${t('points','Punkte')}.`),
        make('li','',words(say.short)+' '+t(`After ${number(one.years,1)} years ${Math.round(proof*100)} % of the distance to the middle (50) counts.`,`Nach ${number(one.years,1)} Jahren zählen ${Math.round(proof*100)} % des Abstands zur Mitte (50).`)),
        make('li','',t(`Result ${total}, give or take ${spread}, because the sources are ${known[one.sources-1][0]}.`,`Ergebnis ${total}, plus oder minus ${spread}, denn die Quellenlage ist ${known[one.sources-1][1]}.`))),
        make('p','',data.name==='rome'?t('The marks are our own judgement after ancient writers and modern reference works, no measurement. Ancient writers were mostly senators and often took sides.','Die Noten sind unser eigenes Urteil nach antiken Autoren und modernen Nachschlagewerken, keine Messung. Antike Autoren waren meist Senatoren und oft Partei.')
          :t('The marks are our own judgement after works of reference, no measurement.','Die Noten sind unser eigenes Urteil nach Nachschlagewerken, keine Messung.')),
        make('p','rulerSources',t('To read on: ','Zum Weiterlesen: '),...ratings.sources.flatMap(([label,href],i)=>[i?' · ':'',Object.assign(make('a','',label),{href,target:'_blank',rel:'noopener'})])))
      steps.open=meter.querySelector('details')?.open||false
      const all=rated.map(r=>result(r).total),rank=place(total,all)
      meter.replaceChildren(dial,make('p','rulerRank',`${t(`Place ${rank} of`,`Platz ${rank} von`)} ${all.length} ${words(say.rated)}`),make('p','rulerMay',t(`Likely between ${Math.max(0,total-spread)} and ${Math.min(100,total+spread)}`,`Wahrscheinlich zwischen ${Math.max(0,total-spread)} und ${Math.min(100,total+spread)}`)),steps)
    }
    function marks(){
      const list=make('ul','rulerMarks')
      one.marks.forEach((mark,i)=>{
        const bar=make('i','rulerBar',make('b'),make('em'))
        bar.style.setProperty('--at',(mark??0)*10+'%')
        bar.style.setProperty('--mean',average[i]*10+'%')
        list.append(make('li','c'+i+(mark===null?' none':''),icon(signs[i]),make('span','',words(titles[i])),make('strong','',mark===null?'–':String(mark)),bar))
      })
      return [list,make('p','rulerKey',make('i'),t('Marks from 0 to 10, our own judgement and no measurement. ','Noten von 0 bis 10, unser eigenes Urteil und keine Messung. ')+words(say.marks))]
    }
    function choice(){
      const group=make('div','rulerWeights',make('span','',t('What counts most?','Was zählt am meisten?')))
      group.setAttribute('role','group')
      group.setAttribute('aria-label',t('What counts most?','Was zählt am meisten?'))
      for(const [id,title] of Object.entries(views2)){
        const b=Object.assign(press('',()=>{
          weights=id
          for(const each of group.querySelectorAll('button'))each.setAttribute('aria-pressed',String(each===b))
          drawMeter();drawStrip();drawDuel()
        },words(title)),{value:id})
        b.setAttribute('aria-pressed',String(id===weights))
        group.append(b)
      }
      return group
    }

    function popularity(){
      const feel=mark=>words(mark<=1?['hated','verhasst']:mark<=3?['disliked','unbeliebt']:mark<=6?['divided','geteilt']:mark<=8?['liked','beliebt']:['revered','verehrt'])
      const list=make('ul','rulerVoices',...one.voices.map((mark,i)=>{
        const bar=make('i','rulerLean',make('b'))
        if(mark!==null){
          bar.style.setProperty('--from',Math.min(mark,5)*10+'%')
          bar.style.setProperty('--wide',Math.max(1.5,Math.abs(mark-5)*10)+'%')
        }
        return make('li',mark===null?'none':mark<5?'cold':'warm',make('span','',words(ratings.voices[i])),bar,make('strong','',mark===null?t('unknown','unbekannt'):feel(mark)))
      })),after=ratings.after[p.key]
      return card('popular',t('How popular?','Wie beliebt?'),make('p','rulerPoles',icon(ThumbsDown),make('span'),icon(ThumbsUp)),list,after&&make('p','rulerAfter',icon(Star),words(afters[after])+'.'),
        make('p','rulerQuiet',t('Our own judgement from general knowledge, no survey or measurement.','Unser eigenes Urteil nach allgemeinem Wissen, keine Umfrage oder Messung.')))
    }

    function battles(){
      const all=one.battles
      if(!all)return card('fought',t('Battles','Schlachten'),make('p','rulerQuiet',words(say.quiet)))
      const count=kind=>all.filter(b=>b[1]===kind).length,kinds=['won','open','lost'].filter(count)
      const tally=make('div','rulerTally',...kinds.map(kind=>{const part=make('span',kind,make('strong','',String(count(kind))),words(results[kind]));part.style.flexGrow=count(kind);return part}))
      return card('fought',t('Battles and campaigns','Schlachten und Feldzüge'),tally,make('ol','rulerBattles',...all.map(([year,kind,led,en,de,linked])=>{
        const who=make('small','',icon(led?Crown:Send),led?t('in person','selbst dabei'):t('through others','durch andere')),title=t(en,de)
        return make('li',kind,make('i'),make('span','year',date(String(year))),linked?press('',()=>event(year,en),title,icon(MapPin)):make('span','title',title),make('b','',words(results[kind])),who)
      })),make('p','rulerQuiet',t('The best known ones, not all. Those with a pin name their source on the map. The choice, the other results and who commanded are our own judgement.','Die bekanntesten, nicht alle. Die mit Nadel nennen ihre Quelle auf der Karte. Auswahl, übrige Ergebnisse und Führung sind unser eigenes Urteil.')))
    }

    function life(){
      if(!p.born||!p.died)return null
      const a=moment(p.born[0]),end=Math.max(moment(p.died[0]),moment(to)),at=text=>Math.max(0,Math.min(100,(moment(text)-a)/(end-a)*100)),line=make('div','rulerLife'),bar=make('div','lane')
      // Aelius Caesar was the emperor's heir besides, a term with days that is no year as consul.
      const held=consul&&p.terms.filter(([id])=>['consul','suffect'].includes(id))
      for(const [x,y] of consul?held.map(([,a,b])=>[a,String(+b===-1?1:+b+1)]):terms){
        const part=make('i','reign')
        part.style.cssText=`left:${at(x)}%;width:${Math.max(.8,at(y)-at(x))}%`
        bar.append(part)
      }
      if(apart)for(const [x,y] of office){
        const part=make('i','inOffice')
        part.style.cssText=`left:${at(x)}%;width:${Math.max(.8,at(y)-at(x))}%`
        bar.append(part)
      }
      const lanes=new Map()
      for(const [year,kind,,en,de] of one?.battles||[]){
        // The dot stands in the middle of its year, a second one of the same year above it.
        const dot=make('i','dot '+kind),same=lanes.get(year)||0
        lanes.set(year,same+1)
        dot.style.cssText=`left:${Math.max(0,Math.min(100,((year<0?year+1:year)+.5-a)/(end-a)*100))}%;--up:${same}`
        dot.title=`${date(String(year))}: ${t(en,de)}`
        bar.append(dot)
      }
      const label=(text,value,where,kind='')=>{const el=make('span',kind+(where>78?' last':where<22?' first':''),make('b','',value),text);el.style.left=where+'%';return el}
      const first=consul?held[0][1]:from,begin=at(first),stop=at(to),marks=[label(t('born','geboren'),date(p.born[0]),0)]
      marks.push(label(consul?t('consul','Konsul'):t('comes to power','kommt an die Macht'),date(first),begin,'mid'))
      if(!consul&&stop<96&&stop-begin>45)marks.push(label(t('loses power','Ende der Macht'),date(to),stop,'mid'))
      marks.push(label(t('died','gestorben'),date(p.died[0]),100))
      line.style.setProperty('--high',Math.max(0,...lanes.values()))
      line.append(bar,make('div','ages',...marks))
      const share=Math.round(years/(end-a)*100)
      return card('lived',consul?t('Life and office','Leben und Amt'):t('Life and rule','Leben und Herrschaft'),line,make('p','rulerQuiet',consul?t('The bars are the years as consul.','Die Balken sind die Jahre als Konsul.'):share?t(`${share} % of this life was spent in power.`,`${share} % dieses Lebens an der Macht.`):t('Less than one percent of this life was spent in power.','Weniger als ein Prozent dieses Lebens an der Macht.'),apart&&' '+t('The light line marks the years as shogun.','Die helle Linie zeigt die Jahre als Shōgun.'),one?.battles&&' '+t('The dots are battles.','Die Punkte sind Schlachten.')))
    }

    // All rated rulers by their result, as faces stacked on a scale.
    function drawStrip(){
      const step=matchMedia('(max-width:700px)').matches?5:3,low=10,stacks=new Map(),field=make('div','field')
      for(const r of [...rated].sort((a,b)=>(a.key===p.key?-1:0)-(b.key===p.key?-1:0))){
        const {total}=result(r),slot=Math.min(Math.floor((Math.max(low,total)-low)/step),Math.floor((99-low)/step)),up=stacks.get(slot)||0,who=data.people.get(r.key)
        stacks.set(slot,up+1)
        const b=press(r.key===p.key?'self':r.key===other?'rival':'',()=>r.key===p.key||visit(r.key),face(who))
        b.style.cssText=`left:${slot*step/(100-low)*100}%;--up:${up}`
        b.title=`${name(who)}: ${total}`
        b.setAttribute('aria-label',b.title)
        field.append(b)
      }
      field.style.setProperty('--high',Math.max(...stacks.values()))
      strip.replaceChildren(field,make('div','axis',...[20,40,60,80,100].map(n=>{const s=make('span','',String(n));s.style.left=(n-low)/(100-low)*100+'%';return s})))
    }
    function drawDuel(){
      // The one before is the most natural rival, unless somebody was chosen.
      const order=rated.map(r=>r.key),own=order.indexOf(p.key),key=other&&other!==p.key?other:order[own-1]||order[own+1],rival=rated.find(r=>r.key===key),q=data.people.get(key)
      const spot=(value,i,r=78)=>{const a=-Math.PI/2+i*Math.PI/3;return [(120+value/10*r*Math.cos(a)).toFixed(1),(108+value/10*r*Math.sin(a)).toFixed(1)]}
      const shape=(r,name)=>`<polygon class="${name}" points="${r.marks.map((mark,i)=>spot(mark??0,i).join()).join(' ')}"/>${r.marks.map((mark,i)=>mark===null?'':`<circle class="${name}" cx="${spot(mark,i)[0]}" cy="${spot(mark,i)[1]}" r="3.4"/>`).join('')}`
      const radar=make('div','rulerRadar')
      radar.innerHTML=`<svg viewBox="0 0 240 216" aria-hidden="true">${[2.5,5,7.5,10].map(v=>`<polygon class="grid" points="${criteria.map((_,i)=>spot(v,i).join()).join(' ')}"/>`).join('')}${criteria.map((_,i)=>`<path class="grid" d="M120 108L${spot(10,i).join(' ')}"/>`).join('')}${shape(rival,'theirs')}${shape(one,'ours')}${short.map((title,i)=>{const [x,y]=spot(12,i);return `<text x="${x}" y="${+y+4}" text-anchor="${i%3===0?'middle':i<3?'start':'end'}">${words(title)}</text>`}).join('')}</svg>`
      const list=make('select')
      list.setAttribute('aria-label',t('Compare with','Vergleichen mit'))
      list.append(...rated.filter(r=>r.key!==p.key).map(r=>new Option(name(data.people.get(r.key)),r.key)))
      list.value=key
      list.onchange=()=>{other=list.value;drawDuel();drawStrip()}
      const head=(who,kind,...parts)=>make('th',kind,face(who),...parts),open=press('',()=>visit(key),t('Open page','Seite öffnen'))
      const row=(title,a,b,digits=0)=>{
        const cell=(value,more)=>make('td',more?'more':'',value===null?'–':number(value,digits))
        return make('tr','',make('th','',title),cell(a,a!==null&&b!==null&&a>b),cell(b,a!==null&&b!==null&&b>a))
      }
      const won=r=>(r.battles||[]).filter(b=>b[1]==='won').length
      duel.replaceChildren(radar,make('div','rulerTable',make('table','',make('thead','',make('tr','',make('td','',t('Compare with','Vergleichen mit')),head(p,'ours',make('span','',name(p))),head(q,'theirs',list,open))),
        make('tbody','',row(t('Result','Ergebnis'),result(one).total,result(rival).total),...titles.map((title,i)=>row(words(title),one.marks[i],rival.marks[i])),
          row(words(say.long),one.years,rival.years,1),row(t('Battles won (of those listed)','Gewonnene Schlachten (der genannten)'),won(one),won(rival))))))
    }

    // Who held the office before and after, and the terms of all on one line. A second term counts of its own.
    function succession(){
      if(data.name!=='shoguns'||!p.terms)return null
      const all=holders.flatMap(h=>h.terms.map(([,a,b])=>({who:h,a,b}))).sort((x,y)=>moment(x.a)-moment(y.a)),own=all.map((term,i)=>term.who===p?i:-1).filter(i=>i>=0)
      const low=moment(all[0].a),high=moment(all.at(-1).b),at=text=>(moment(text)-low)/(high-low)*100,line=make('div','officeLine'),group=h=>data.groups.find(g=>g.id===h.group)
      const next=(term,title)=>{
        if(!term)return make('div','heir none',make('small','',title),make('p','rulerQuiet',t('Nobody','Niemand')))
        const kin=kinship(data.people,p,term.who)
        return make('div','heir',make('small','',title),press('',()=>visit(term.who.key),face(term.who),make('span','',make('strong','',name(term.who)),make('span','',spanText(term.a,term.b,german?'de':'en')),kin&&make('em','',(german?'sein ':'his ')+words(kin)))))
      }
      const self=make('div','heir self',make('small','',t('in between','dazwischen')),make('div','',face(p),make('span','',make('strong','',name(p)),make('span','',own.map(i=>spanText(all[i].a,all[i].b,german?'de':'en')).join(', ')))))
      self.firstChild.textContent=own.length>1?t(`Shogun ${own.map(i=>i+1).join(' and ')} in the line`,`Shōgun Nummer ${own.map(i=>i+1).join(' und ')} der Reihe`):t(`Shogun ${own[0]+1} in the line`,`Shōgun Nummer ${own[0]+1} der Reihe`)
      for(const {who,a,b} of all){
        const part=who===p?make('i','self'):press('',()=>visit(who.key))
        part.style.cssText=`left:${at(a)}%;width:${Math.max(.3,at(b)-at(a))}%;--tone:${group(who).color}`
        part.title=`${name(who)}, ${spanText(a,b,german?'de':'en')}`
        // Everybody is reached with the buttons at the foot too, so the narrow parts stay out of the way of the keyboard.
        if(who!==p){part.tabIndex=-1;part.setAttribute('aria-hidden','true')}
        line.append(part)
      }
      const axis=make('div','axis',...[1200,1300,1400,1500,1600,1700,1800].map(year=>{const el=make('span','',String(year));el.style.left=at(String(year))+'%';return el}))
      return card('heirs',t('From hand to hand','Von Hand zu Hand'),make('div','handed',next(all[own[0]-1],t('Before','Davor')),icon(ArrowRight),self,icon(ArrowRight),next(all[own.at(-1)+1],t('After','Danach'))),
        line,axis,make('p','officeKey',...data.groups.filter(g=>g.id!=='-').map(g=>{const el=make('span',g.id===p.group?'own':'',make('i'),words(g.name));el.style.setProperty('--tone',g.color);return el})))
    }

    function none(){
      const age=p.born&&moment(to)-moment(p.born[0]),kind=ratings.none[p.key]||(p.terms.every(([office])=>['caesar','consul','suffect'].includes(office))?'junior':age&&age<18?'child':years<.5&&dated(from).month?'short':'unknown')
      return card('unrated',t('How capable?','Wie fähig?'),make('p','',consul?t(`No rating. The marks stand for the best known ${Object.keys(ratings.people).length} consuls only, because too little is known of most others.`,`Keine Wertung. Noten gibt es nur für die ${Object.keys(ratings.people).length} bekanntesten Konsuln, denn über die meisten anderen ist zu wenig bekannt.`):words(why[kind])))
    }
    const board=make('div','rulerBoard'),line=succession()
    if(line)board.append(line)
    if(one){
      drawMeter();drawStrip();drawDuel()
      // A short list of battles goes over the whole width, below the two cards.
      board.append(card('ability',t('How capable?','Wie fähig?'),choice(),make('div','rulerAbility',meter,make('div','',...marks()))),...(one.battles?.length>3?[make('div','rulerSide',...[popularity(),life()].filter(Boolean)),battles()]:[popularity(),life(),battles()].filter(Boolean)),
        ...[more?.career(),more?.places()].filter(Boolean),
        card('against',t('In comparison','Im Vergleich'),make('p','rulerQuiet',words(say.strip)),strip,duel),...[more?.family()].filter(Boolean))
    }else if(consul)board.append(...[none(),life(),more.meanwhile(),more.around(),more.family()].filter(Boolean))
    else board.append(none(),...[life()].filter(Boolean))
    const sides=one&&make('ul','rulerSides',make('li','plus',icon(ThumbsUp),make('span','',words(one.plus)+'.')),make('li','minus',icon(ThumbsDown),make('span','',words(one.minus)+'.')))
    return {intro:[tiles(),sides].filter(Boolean),board}
  }
  return {has,cut,page}
}
