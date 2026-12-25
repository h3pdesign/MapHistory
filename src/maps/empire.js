export default {
  id:'empire',year:1607,group:'modern',label:['1497–today · British expansion overseas','1497–heute · Britische Expansion in Übersee'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#british-expansion-overseas',
  area:{id:'e',name:['British expansion overseas','Britische Expansion in Übersee'],view:[20,20,1.3],years:[1497,1921]},
  span:[1497,2026],box:[-180,-57,180,75],land:[68,8,92,33],routes:'empire',
  related:['britain','expansion','revolution','sevenyears','india','africa','louis','napoleon','arctic','antarctica','ww1','ww2'],
  load:()=>import('../colonialMap.js').then(m=>draw=>m.colonialMap(draw,'empire',{leads:[42,-2,120,38]}))
}
