import {modelsOf} from './unitModels.js'

// What sets the small figures of a unit in the 3D view apart from the dress of its army in scenes.js, by the model that stands for it.
// The coat keeps the colour of the army on the map, except where the troops were known for another one. A model without a line wears the dress of its army.
const steel='#a9adb0',bare='#c99b78',dark='#6b4630',brown='#8f6244',green='#2f4a37'
const lancer={lance:true},armoured={horse:'crest',cuirass:steel},helmeted={horse:'crest'},tall={foot:'bearskin',horse:'bearskin'},shots={pikes:false}
export const unitLooks={
  'saka-axeman':{foot:'hood',arms:'sword',shield:null,tunic:'#7a4a35',legs:'#b08a4a'},
  gaul:{foot:'nasal',tunic:bare,legs:'#7a5a3a'},libyan:{arms:'spear',skin:brown},'iberian-scutarius':{foot:'hood'},'balearic-slinger':{foot:'hood',shield:null,tunic:'#9a5a3a'},numidian:{horse:'hood',tunic:'#cdbb95',legs:brown,skin:brown},
  triarius:{arms:'spear'},veles:{arms:'spear',shield:'round',tunic:'#e0d8c4'},eques:lancer,
  fyrdman:{foot:'hood',shield:'round',tunic:'#8a7350'},
  'se-musketeer':shots,'imperial-musketeer':shots,'dragoon-1632':shots,'imperial-cuirassier':{horse:'bascinet',cuirass:'#55595c',legs:'#5a5d60'},arquebusier:{cuirass:'#8f9496'},croat:{horse:'bearskin',legs:'#8a2f28'},
  'fr-egypt':{foot:'kepi'},'fr-line-grenadier':tall,'old-guard':tall,'fr-light':{legs:'#2c3350'},cuirassier:armoured,'fr-dragoon':helmeted,'guard-horse-grenadier':tall,'guard-chasseur':tall,'polish-lancer':lancer,
  'at-fusilier-1796':{foot:'shako'},'at-line':{foot:'shako'},'at-grenadier':tall,grenzer:{foot:'shako',tunic:'#5a4030',legs:'#5f86b5'},'at-hussar':{horse:'shako'},'at-uhlan':{horse:'shako',lance:true},'at-cuirassier':armoured,
  'bedouin-rider':{lance:true,tunic:'#e0d8c4',skin:brown},'embabeh-foot':{skin:brown},
  'ru-jager':{legs:green},'ru-chevalier-guard':armoured,'ru-dragoon':helmeted,'ru-cossack-1812':{horse:'bearskin',lance:true},
  landwehr:{foot:'kepi'},'pr-uhlan-1815':lancer,'saxon-1806':{foot:'bicorne'},'baden-1809':{foot:'crest'},
  cacador:{tunic:'#6b4a32',legs:'#6b4a32'},rifles:{tunic:green,legs:green},'nassau-1815':{tunic:green,legs:green},'highlander-1815':{foot:'bearskin',skirt:'#2c4a3c',legs:bare},
  'scots-greys':tall,'gb-heavy-1812':{horse:'bicorne'},'life-guard':helmeted,'gb-hussar':tall,'portuguese-dragoon':helmeted,
  'zouave-union':{foot:'fez',legs:'#a8382e'},'iron-brigade':{foot:'broad'},usct:{skin:dark},
  'bavarian-1870':{foot:'crest',tunic:'#6f93bd',legs:'#6f93bd'},'uhlan-1870':{horse:'shako',lance:true},'fr-cuirassier-1870':armoured,'fr-marine-1870':{legs:'#7f8ea6'},'turco-1870':{foot:'fez',tunic:'#7da3c8',legs:'#e0dccf',skin:brown},
  commando:{foot:'beret'}
}
/**
 * The dress of every kind of troops in a battle: first that of each army, then the special ones, and for each unit the numbers of those its figures wear.
 * @returns {{dress:object[],armies:number[],worn:number[][]}} armies names the army of each dress
 */
export function dressesOf(battle,units,base,count){
  const dress=Array.from({length:count},(_,a)=>base[a]||base[0]),armies=dress.map((_,a)=>a),known=new Map()
  const worn=units.map(unit=>{
    const [army,type]=unit,list=modelsOf(battle,unit).map(id=>{
      const own=type!=='Artillery'&&unitLooks[id]
      if(!own)return army
      const key=army+id
      // Few units wear it, so that it needs less room than the dress of a whole army.
      if(!known.has(key)){known.set(key,dress.length);dress.push({...dress[army],...own,room:700});armies.push(army)}
      return known.get(key)
    })
    return list.length?list:[army]
  })
  return {dress,armies,worn}
}
