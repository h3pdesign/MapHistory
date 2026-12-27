import {createElement,Clock,Quote,Route} from 'lucide'
import {fetch} from './files.js'
import {openLink} from './links.js'
import {hall} from './museum.js'
import {openHistorians} from './historians.js'
import {button,hanging,make,of,plain,standing,t} from './rulersParts.js'

// The wing of the Greek and Roman historians: their busts and later portraits, a sentence of theirs on papyrus, and a shelf
// with the scrolls of their works. Their pages are those of historians.js.
export const walls=['#7d5320','#28605b','#7f3227','#30527f','#63386d']
const halls=['classical','hellenistic','romans','empire','late']
export const texts=[
  ['They were the first to ask why things happened and to weigh what witnesses told them. Herodotus travelled for his answers, and Thucydides wrote of a war that he had fought in himself.','Sie fragten als Erste, warum etwas geschah, und wogen ab, was Zeugen berichteten. Herodot reiste für seine Antworten, und Thukydides schrieb über einen Krieg, in dem er selbst gekämpft hatte.'],
  ['Alexander’s campaigns opened Egypt, Babylonia and India to Greek readers. Most works of this age are lost and known only from later writers who quoted them.','Alexanders Feldzüge öffneten griechischen Lesern Ägypten, Babylonien und Indien. Die meisten Werke dieser Zeit sind verloren und nur aus Zitaten späterer Autoren bekannt.'],
  ['Many of them had been senators, officers or officials and knew power from within. The earliest still wrote in Greek.','Viele von ihnen waren Senatoren, Offiziere oder Beamte und kannten die Macht von innen. Die frühesten schrieben noch Griechisch.'],
  ['Under Roman rule, writers from the Greek East explained Rome to the Greeks, and their own past to the Romans.','Unter römischer Herrschaft erklärten Autoren aus dem griechischen Osten den Griechen Rom und den Römern ihre eigene Vergangenheit.'],
  ['The last historians of antiquity saw the Empire turn Christian and its West fall away.','Die letzten Historiker der Antike erlebten, wie das Reich christlich wurde und sein Westen verloren ging.']
]
const actions={play:key=>openLink('#forster?route='+encodeURIComponent(key)),visit:key=>openLink('#history?area=ģ&event='+encodeURIComponent(key)),show:key=>openLink('#history?area=ģ&home='+key)}
export const historians={
  id:'historians',tab:['Historians','Historiker'],title:['The historians of Greece and Rome','Die Historiker Griechenlands und Roms'],letters:'ΙΣΤΟΡΙΗΣ ΑΠΟΔΕΞΙΣ',
  text:['49 writers from Hecataeus to Procopius, to whom we owe most of what is known of the ancient world. Their books lie on the shelves as scrolls. A tap opens life, works and journeys.','49 Autoren von Hekataios bis Prokop, denen wir das meiste verdanken, was man über die antike Welt weiß. Ihre Bücher liegen als Schriftrollen in den Regalen. Ein Tipp öffnet Leben, Werke und Reisen.'],
  note:['Few of these faces go back to antiquity. Most were invented by engravers and painters of later centuries, and the labels say so. The scrolls are drawn for this museum.','Nur wenige dieser Gesichter gehen auf die Antike zurück. Die meisten erfanden Kupferstecher und Maler späterer Jahrhunderte, und die Schilder sagen es. Die Schriftrollen sind für dieses Museum gezeichnet.'],
  entrance:['herodotus','thucydides','xenophon','ptolemy','posidonius','caesar'],
  ways:[['time',Clock,['Timeline','Zeitleiste']],['journeys',Route,['Journeys','Reisen']],['references',Quote,['Passages','Textstellen']]],
  open:(root,key)=>openHistorians(root,actions,key),
  async load(shapes){
    const response=await fetch('./historians/map.json',{cache:'no-cache'})
    if(!response.ok)throw Error('historians')
    const {groups,people,pictures}=await response.json()
    return {has:key=>people.some(p=>p[0]===key),build:visit=>groups.map(([,...names],group)=>{
      const own=people.filter(p=>p[1]===group).map(p=>{
        const [key,,,,en,de,born,died]=p,{dates,works,quote}=p[11],image=pictures[key]
        return {wing:'historians',key,shape:shapes[key],picture:`./art/people/${key}.webp`,name:t(en,de),short:t(p[2],p[3]),lines:[of(dates),image?t(image[4],image[5]):t('No portrait is known','Kein Bildnis bekannt')],
          works,quote,words:plain([...p.slice(2,6),...works.flatMap(w=>w.slice(0,2))].join(' ')),terms:[[born,died]],open:()=>visit(key)}
      })
      const title=of(names),wall=walls[group],said=own.filter(one=>one.quote).slice(0,3)
      const el=hall({number:group+1,title,text:of(texts[group]),wall,light:false,hanging:hanging(own),standing:standing(own)})
      const sheets=said.map(one=>button('papyrus',one.open,make('q','',of(one.quote)),make('small','',one.short+', '+t(one.quote[2],one.quote[3]))))
      const rolls=own.flatMap(one=>one.works.map(([en,de])=>[one,button('roll',one.open,make('i'),make('span','',make('strong','',t(en,de)),make('small','',one.short)))]))
      const parts=[]
      if(said.length)parts.push({el:make('div','papyri',sheets),update(){sheets.forEach((sheet,i)=>{sheet.hidden=said[i].tile.hidden});return sheets.some(sheet=>!sheet.hidden)}})
      parts.push({el:make('div','shelf',make('h3','',t('Their works','Ihre Werke')),make('div','',rolls.map(([,roll])=>roll))),update(){for(const [one,roll] of rolls)roll.hidden=one.tile.hidden;return rolls.some(([,roll])=>!roll.hidden)}})
      return {id:halls[group],number:group+1,title,wall,el,people:own,parts}
    })}
  }
}
