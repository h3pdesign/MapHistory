import {colonialMap} from './colonialMap.js'
import {realmsMap} from './realmsMap.js'
import {language} from './i18n.js'

// The East India Company: its posts, lands overseas, trade lanes, voyages and wars of src/colonialMap.js, built by
// scripts/eastindia.py, over the states of India of src/realmsMap.js, built by scripts/southasia.py.
const SPAN=[1600,1874]
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [1600,1634,'First ships for pepper','Erste Schiffe für Pfeffer',72,14,1.9],[1635,1685,'Madras, Bombay, St Helena','Madras, Bombay, St. Helena',60,12,2],
  [1686,1743,'Calcutta, cotton and tea','Kalkutta, Baumwolle und Tee',70,14,1.9],[1744,1763,'War with France, Plassey','Krieg mit Frankreich, Plassey',81,17,6],
  [1764,1792,'Lords of Bengal, war with Mysore','Herren über Bengalen, Krieg mit Mysore',80,18,5],[1793,1818,'Conquest of India','Eroberung Indiens',79,20,5],
  [1819,1842,'Opium and China','Opium und China',95,20,3],[1843,1857,'Greatest extent','Größte Ausdehnung',80,22,5],[1857,1874,'The rising and the end','Aufstand und Ende',79.5,24,6]
]
export const areas=[
  [['Whole world','Ganze Welt'],60,15,1.5],[['India','Indien'],79.5,21,5],[['Madras and Mysore','Madras und Mysore'],78.5,12.6,22],[['Bengal','Bengalen'],87.5,24,18],
  [['Bombay and Surat','Bombay und Surat'],73.5,19.8,18],[['Hindustan','Hindustan'],80,27,14],[['Malay Archipelago','Malaiischer Archipel'],106,0,5.5],
  [['Canton and Macau','Kanton und Macau'],113.5,22.7,90],[['Arabia and Persia','Arabien und Persien'],53,20,6.5],[['Cape and St Helena','Kap und St. Helena'],8,-24,4],[['London','London'],-.03,51.5,900]
]
// The states of India go on until today, this theme does not.
const during=view=>({...view,years:view.years?[Math.min(view.years[0],SPAN[1]),Math.min(view.years[1],SPAN[1])]:SPAN})
export const eastIndiaMap=draw=>{
  const company=colonialMap(draw,'eastindia'),states=realmsMap(draw,'southasia',12,false,1853)
  return {
    load:()=>Promise.all([company.load(),states.load()]),
    // Among all maps those of the empires show the same lands, and src/periodMap.js the voyages.
    base(ctx,view){
      if(view.together)return
      const now=during(view)
      states.base(ctx,now);company.base(ctx,now)
    },
    places(ctx,view,taken=[]){
      if(view.together)return
      const now=during(view)
      company.places(ctx,now,taken);states.places(ctx,now,taken)
    },
    controls(host,api){
      const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
      const list=make('div','campaigns'),views=make('div','campaigns'),key=make('div','campaignKey'),part=make('div','')
      const button=(parent,text,run)=>parent.append(Object.assign(make('button','',text),{onclick:run}))
      for(const [first,last,en,de,...view] of periods)button(list,`${first}–${last} · ${[en,de][german]}`,()=>{api.setYears(first,last);api.camera(...view)})
      for(const [name,...view] of areas)button(views,name[german],()=>api.camera(...view))
      for(const [tone,...name] of [['#c0504d','Company, and princes under it','Kompanie und Fürsten unter ihr'],['#c9a27e','Independent states, each in its own colour','Unabhängige Staaten, jeder in eigener Farbe']]){
        const sign=make('span','',name[german]);sign.style.setProperty('--tone',tone);key.append(sign)
      }
      company.controls(part,api)
      host.append(make('div','atlasHeading',german?'Zeitalter':'Periods'),list,make('div','atlasHeading',german?'Gebiete':'Areas'),views,key,part)
    }
  }
}
