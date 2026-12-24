export default {
  id:'migrations',year:376,group:'ancient',label:['375–568 · Migrations','375–568 · Völkerwanderung'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#migration-period',
  area:{id:'O',name:['Migration period','Völkerwanderung'],view:[13,46,3.6]},
  span:[375,568],box:[-9.5,24,55,57.8],routes:'migrations',
  related:['byzantium','medieval','britain'],
  load:()=>import('../migrationsMap.js').then(m=>m.migrationsMap)
}
