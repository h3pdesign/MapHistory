export default {
  id:'bombing',year:1943,group:'modern',label:['1940–1945 · Bombing of Germany','1940–1945 · Bombenkrieg über Deutschland'],
  author:'Hohn · Nationalatlas · THOR · MapHistory',credit:'U. Hohn / Nationalatlas / US DoD THOR / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#bombing-of-germany',
  area:{id:'ĉ',name:['Bombing of Germany','Bombenkrieg über Deutschland'],view:[10.6,51.2,12],years:[1940,1945],clear:[5.5,47,20.7,55.2]},
  // The raids and ruins lie over the map of the Second World War.
  span:[1940,1945],box:[-3,46.5,22,56],over:true,aqueducts:false,
  overview:['#worldwars','Overview of the World Wars','Überblick über die Weltkriege'],
  related:['ww2','britain','germany','ideologies','inventors'],
  load:()=>import('../raidsMap.js').then(m=>draw=>m.raidsMap(draw))
}
