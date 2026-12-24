export default {
  id:'colonies',year:1415,group:'modern',label:['1415–today · European colonies','1415–heute · Europäische Kolonien'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#european-colonies',
  area:{id:'ô',name:['European colonies','Europäische Kolonien'],view:[15,12,1.2],years:[1415,1913]},
  // The maps of the single empires and countries go into more detail, so this one never replaces them.
  span:[1415,2026],box:[-180,-57,180,84],over:true,routes:'colonies',
  related:['expansion','empire','gallia','germany','africa','denmark','russia','bolivar','pirates','natives','canada','usa','sevenyears','india','siam','modernchina','ottoman','mideast','ww1','ww2','coldwar'],
  load:()=>import('../colonialMap.js').then(m=>draw=>m.colonialMap(draw,'colonies'))
}
