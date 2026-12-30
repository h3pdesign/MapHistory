import {createElement,ArrowLeft,ArrowRight,List,Network} from 'lucide'
import {language} from './i18n.js'
import {hall} from './museum.js'
import {load,openLineage} from './lineage.js'
import {dateText,spanText,yearOf} from './lineageData.js'
import {halls} from './rulersHalls.js'
import {button,hanging,make,of,onShow,plain,standing,t} from './rulersParts.js'

// The wing of Rome: busts on plinths, coins in showcases and the consuls of every year on marble tablets, like those that
// Augustus had put up at the Forum. The people come from lineage.js, which also shows the page of each.
// What the label need not say, because the thing itself shows it.
export const usual=/^(Ancient (portrait|bust|statue)|Coin with (this|his) portrait)$/
const SLAB=10
export const rome={
  id:'rome',tab:['Rome','Rom'],title:['Consuls and emperors of Rome','Konsuln und Kaiser Roms'],letters:'SENATVS POPVLVSQVE ROMANVS',
  text:['A walk through a thousand years, from the first consuls to Justinian. Busts stand on plinths, coins lie in the showcases, and marble tablets name the consuls of every year. A tap on a face or a name tells more.','Ein Gang durch tausend Jahre, von den ersten Konsuln bis Justinian. Büsten stehen auf Sockeln, Münzen liegen in den Vitrinen, und Marmortafeln nennen die Konsuln jedes Jahres. Ein Tipp auf ein Gesicht oder einen Namen erzählt mehr.'],
  note:['Many busts carry their name by tradition or by comparison with coins, not by an inscription. Where a name is known to be doubtful, the label says so. Coins of the Republic mostly show a god or an ancestor. Author and licence of each picture stand on the page of the person.','Viele Büsten tragen ihren Namen nach der Überlieferung oder dem Vergleich mit Münzen, nicht nach einer Inschrift. Wo ein Name als zweifelhaft bekannt ist, steht es auf dem Schild. Münzen der Republik zeigen meist einen Gott oder einen Ahnen. Urheber und Lizenz jedes Bildes stehen auf der Seite der Person.'],
  entrance:['caesar','augustus','trajan','hadrian','commodus','caracalla','constantius2'],
  ways:[['consuls',List,['Consuls as a list','Konsuln als Liste']],['tree',Network,['Family trees','Stammbäume']]],
  modes:[['',['All','Alle']],['emperors',['Emperors','Kaiser']],['consuls',['Consuls','Konsuln']]],
  open:(root,key)=>openLineage(root,'R',key),
  async load(shapes){
    const data=await load('rome'),words=new Map([...data.people.values()].map(p=>[p.key,plain([...p.name,...p.gens||[]].join(' '))]))
    return {has:key=>data.people.has(key),build:visit=>build(data,shapes,words,visit)}
  }
}

// The office somebody is here for, and when.
export function held(data,p){
  const id=Object.keys(data.offices).find(id=>p.terms.some(term=>term[0]===id)),years=p.terms.filter(term=>term[0]===id).map(([,a,b])=>spanText(a,b,language))
  // 107, 104, 103 BCE and not the era after each year.
  const era=text=>/\D+$/.exec(text)?.[0],shown=years.slice(0,4).map((text,i,all)=>era(text)&&all[i+1]&&era(all[i+1])===era(text)?text.slice(0,-era(text).length):text)
  return `${of(data.offices[id])} ${shown.join(', ')}${years.length>4?' …':''}`
}
function build(data,shapes,words,visit){
  const name=p=>of(p.name),date=year=>dateText(String(year),language)
  const one=p=>{
    const caption=p.picture&&!usual.test(p.picture.caption[0])&&of(p.picture.caption)
    return {wing:'rome',key:p.key,emperor:p.ruler,shape:shapes[p.key],picture:`./lineages/${p.folder}/${p.key}.webp`,name:name(p),lines:[held(data,p),caption||!p.picture&&t('No portrait is known','Kein Bildnis bekannt')],
      first:yearOf(p.terms[0][1]),words:words.get(p.key),terms:p.terms.map(([,a,b])=>[yearOf(a),yearOf(b)]),open:()=>visit(p.key)}
  }
  // Emperors stand with their dynasty, consuls with a picture in the hall of their first year.
  const people=new Map(halls.map(room=>[room.id,[]]))
  for(const p of data.people.values()){
    if(!p.terms||!p.ruler&&!shapes[p.key])continue
    const first=yearOf(p.terms[0][1]),room=halls.find(room=>p.ruler?room.groups?.includes(p.group):room.years&&first>=room.years[0]&&first<=room.years[1])
    if(room)people.get(room.id).push(one(p))
  }

  // The marble tablets of a hall, ten years on each.
  function tablets(years){
    const rail=make('div','slabs'),title=make('h3','',t('The consuls of every year','Die Konsuln jedes Jahres')),steps=[-1,1].map(step=>{
      const b=button('icon',()=>rail.scrollBy({left:step*Math.max(320,rail.clientWidth*.85),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),createElement(step<0?ArrowLeft:ArrowRight))
      b.setAttribute('aria-label',step<0?t('Earlier years','Frühere Jahre'):t('Later years','Spätere Jahre'))
      return b
    })
    rail.tabIndex=0
    rail.setAttribute('role','group')
    rail.setAttribute('aria-label',title.textContent)
    const own=data.extra.years.filter(([y])=>y>=years[0]&&y<=years[1])
    const who=key=>{
      const p=data.people.get(key)
      return button('named'+(p.picture?' faced':p.text?' told':''),()=>visit(key),name(p))
    }
    const line=([y,first,second=[],note])=>{
      const names=make('dd','',first.map(who),note!==undefined&&make('small','',of(data.extra.notes[note])))
      if(second.length){
        const more=button('later',()=>more.replaceWith(make('small','',t('then','danach')),...second.map(who)),t(`+ ${second.length} later that year`,`+ ${second.length} später im Jahr`))
        names.append(more)
      }
      return make('div','',make('dt','',date(y)),names)
    }
    let state
    return {el:make('div','fasti',make('div','fastiHead',title,...steps),rail),unit:['years','Jahre'],
      update({names,number,mode}){
        const fits=mode==='emperors'?[]:own.filter(([y,a,b=[]])=>(!number||Math.abs(y)===number)&&(!names.length||[...a,...b].some(key=>names.every(w=>words.get(key).includes(w))))),next=fits.map(([y])=>y).join()
        if(next!==state){
          state=next
          const slabs=[]
          for(let i=0;i<fits.length;i+=SLAB){
            const part=fits.slice(i,i+SLAB),[from,to]=[part[0][0],part.at(-1)[0]]
            slabs.push(make('section','slab',make('h4','',spanText(String(from),String(to),language)),make('dl','',part.map(line))))
          }
          rail.replaceChildren(...slabs)
          rail.scrollLeft=0
          for(const b of steps)b.hidden=slabs.length<2
        }
        return fits.length
      }}
  }
  return halls.map((room,i)=>{
    const own=people.get(room.id).sort((a,b)=>a.first-b.first),groups=(room.groups||[]).map(id=>data.groups.find(g=>g.id===id))
    // The name of a dynasty ends with its dates, which stand on a line of their own here.
    const [title,dates]=room.name?[of(room.name),of(room.dates)]:of(groups[0].name).split(/, (?=\d)/)
    const el=hall({number:i+1,title,dates,text:room.text?of(room.text):groups.map(g=>of(g.text)).join(' '),wall:room.wall,light:false,hanging:hanging(own),standing:standing(own)}),parts=[]
    const coins=own.filter(({shape})=>shape?.[0]==='coin')
    if(coins.length)parts.push({el:make('div','coinCase',coins.map(onShow)),update:()=>coins.filter(({tile})=>!tile.hidden).length})
    if(room.years)parts.push(tablets(room.years))
    return {id:room.id,number:i+1,title,wall:room.wall,el,people:own,parts}
  })
}
