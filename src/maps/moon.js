export default {
  id:'moon',year:1969,theme:'technology',group:'modern',label:['1957–2026 · Launch sites and first space flights','1957–2026 · Startplätze und erste Raumflüge'],
  author:'MapHistory · NASA',credit:'MapHistory / NASA',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/moon.md',
  area:{id:'ŏ',name:['Moon missions and first satellites','Mondflüge und erste Satelliten'],view:[-30,24,.95],years:[1957,2026]},
  // Launch sites and tracks lie over the borders of their time.
  span:[1957,2026],over:true,
  related:['rockets','coldwar','usa','modernchina','japan'],
  load:()=>import('../moonMap.js').then(m=>draw=>m.moonMap(draw))
}
