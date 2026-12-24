export default {
  id:'renaissance',year:1494,group:'modern',label:['1494 · Renaissance Europe','1494 · Europa in der Renaissance'],
  author:'Cliopatria',credit:'Cliopatria',source:'https://github.com/h3pdesign/MapHistory#renaissance-europe',
  area:{id:'5',name:['Renaissance','Renaissance'],view:[11,46,5]},
  load:()=>import('../renaissanceMap.js').then(m=>m.renaissanceMap)
}
