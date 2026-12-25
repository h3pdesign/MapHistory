import {cathedrals} from '../cathedralPlans.js'

export default {
  id:'gothic',year:1250,theme:'culture',group:'medieval',label:['1135–1550 · Gothic cathedrals','1135–1550 · Gotische Kathedralen'],
  author:'MapHistory',credit:'MapHistory / Natural Earth',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#gothic-cathedrals',
  area:{id:'ï',name:['Gothic cathedrals','Gotische Kathedralen'],view:[5,48.5,9],years:[1135,1550]},
  // The churches lie over the maps of their time and never replace them.
  span:[1135,1550],remains:2026,box:[-10,34.5,34,64],over:true,routes:'gothic',aqueducts:false,
  related:['medieval','orders','gallia','britain','germany','hanse','christianity','hundred','renaissance','leonardo','crusades','reformation','prussia','denmark','netherlands','habsburg','venice','normandy'],
  // The piers of a church need a closer zoom than towns do.
  closeUps:cathedrals.map(({box})=>[...box,120000]),
  load:()=>import('../gothicMap.js').then(m=>draw=>m.gothicMap(draw))
}
