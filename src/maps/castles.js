import {castleCloseUps} from '../castlePlans.js'

export default {
  id:'castles',year:1400,theme:'culture',group:'medieval',label:['860 to today · Castles and palaces','860 bis heute · Burgen und Schlösser'],
  author:'Orbiseum',credit:'Orbiseum / Overture Maps / OpenStreetMap / Natural Earth',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#castles-and-palaces',
  area:{id:'ã',name:['Castles and palaces','Burgen und Schlösser'],view:[9,48,8],years:[1000,1900]},
  // The castles lie over the maps of their time and never replace them.
  span:[860,2026],box:[-10,31,45,64],over:true,aqueducts:false,
  related:['medieval','crusades','templars','gallia','hundred','renaissance','leonardo','louis','germany','prussia','habsburg','denmark','britain','roses','stuart','normandy','netherlands','switzerland','gothic','thirty','russia'],
  overview:['#castles','Museum of castles and palaces','Museum der Burgen und Schlösser'],
  // The plans need a closer zoom than towns do.
  closeUps:castleCloseUps,
  load:()=>import('../castlesMap.js').then(m=>draw=>m.castlesMap(draw))
}
