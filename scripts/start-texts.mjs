// The sentences beside the large pictures of the start page, taken from the data of each section, so nobody writes them twice.
// vite.config.js offers them as the module virtual:start-texts, which the page loads when the first picture comes into view.
import {readFileSync} from 'node:fs'
import {journeyGroups} from '../src/startJourneys.js'
import {startLineages} from '../src/startLineages.js'
import {startHistorians} from '../src/startHistorians.js'
import {startOrders} from '../src/startOrders.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/'+name+'.json',import.meta.url)))
/** [English, German] by kind and key: 'theme/R', 'journey/punt', 'rome/nero', 'shoguns/ieyasu', 'historian/livy', 'order/jesuits'. */
export function startTexts(){
  const texts={},add=(kind,key,text)=>{if(text?.[0])texts[kind+'/'+key]=text}
  for(const [area,{text}] of Object.entries(read('history/introductions')))add('theme',area,text)
  const {journeys}=read('expeditions/explorers')
  for(const [id] of journeyGroups.flatMap(g=>g.rows))add('journey',id,journeys[id]?.slice(1,3))
  for(const {file,people} of startLineages){
    const all=new Map(read('lineages/'+file).people.map(p=>[p.key,p.text]))
    for(const [key] of people)add(file,key,all.get(key))
  }
  const authors=new Map(read('historians/map').people.map(row=>[row[0],row.slice(8,10)]))
  for(const [key] of startHistorians)add('historian',key,authors.get(key))
  const orders=new Map(read('orders/overview').map(row=>[row[0],row[8]]))
  for(const [key] of startOrders)add('order',key,orders.get(key))
  return texts
}
