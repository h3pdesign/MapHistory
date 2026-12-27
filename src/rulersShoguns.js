import {createElement,Network} from 'lucide'
import {language} from './i18n.js'
import {hall} from './museum.js'
import {load,openLineage} from './lineage.js'
import {spanText,yearOf} from './lineageData.js'
import {hanging,of,plain,standing,t} from './rulersParts.js'

// The wing of the shoguns: hanging scrolls on the wall, wooden statues on plinths, one hall for each shogunate.
export const walls={kamakura:'#37505f',kenmu:'#6d5a2c',ashikaga:'#6e3a30',tokugawa:'#2f5a49'}
export const unlike=/Not a likeness|doubt|scholars|No portrait/
export const shoguns={
  id:'shoguns',tab:['Shoguns','Shōgune'],title:['The shoguns of Japan','Die Shōgune Japans'],letters:'征夷大将軍',
  text:['From Minamoto no Yoritomo to the last Tokugawa: almost 700 years in which generals ruled in the emperor’s name. They look down from hanging scrolls, or sit carved in wood with the tall cap of the court.','Von Minamoto no Yoritomo bis zum letzten Tokugawa: fast 700 Jahre, in denen Feldherren im Namen des Kaisers herrschten. Sie blicken von Rollbildern herab oder sitzen, in Holz geschnitzt, mit der hohen Hofkappe da.'],
  note:['The silk mounts are drawn for this museum. Most portraits were painted after the death of the shogun, for the temple that prayed for him. Author and licence of each picture stand on the page of the person.','Die Seidenrahmen sind für dieses Museum gezeichnet. Die meisten Bildnisse entstanden nach dem Tod des Shōguns für den Tempel, der für ihn betete. Urheber und Lizenz jedes Bildes stehen auf der Seite der Person.'],
  entrance:['yoritsune','yoshikazu','yoshitane','yoshihide','yoshiaki'],
  ways:[['tree',Network,['Family trees','Stammbäume']]],
  open:(root,key)=>openLineage(root,'t',key),
  async load(shapes){
    const data=await load('shoguns'),holders=[...data.people.values()].filter(p=>p.ruler)
    return {has:key=>data.people.has(key),build:visit=>data.groups.filter(g=>holders.some(p=>p.group===g.id)).map((group,i)=>{
      const own=holders.filter(p=>p.group===group.id).map(p=>({wing:'shoguns',key:p.key,shape:shapes[p.key],picture:`./lineages/shoguns/${p.key}.webp`,mount:'kakejiku',name:of(p.name),
        lines:[p.native,p.terms.map(([,a,b])=>spanText(a,b,language)).join(', '),!p.picture?t('No portrait is known','Kein Bildnis bekannt'):unlike.test(p.picture.caption[0])&&t('Not a certain likeness','Kein gesichertes Bildnis')],
        words:plain([...p.name,p.native].join(' ')),terms:p.terms.map(([,a,b])=>[yearOf(a),yearOf(b)]),open:()=>visit(p.key)}))
      const title=of(group.name),wall=walls[group.id],years=own.flatMap(one=>one.terms.flat())
      return {id:group.id,number:i+1,title,wall,people:own,parts:[],el:hall({number:i+1,title,dates:spanText(String(Math.min(...years)),String(Math.max(...years)),language),text:of(group.text),wall,light:false,hanging:hanging(own),standing:standing(own)})}
    })}
  }
}
