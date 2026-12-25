export default {
  id:'gallia',year:987,theme:'countries',group:'medieval',label:['French history · France through the ages','Französische Geschichte · Frankreich im Wandel der Zeit'],
  author:'OpenHistoricalMap · Atlas de l’Ancien Régime · Cliopatria · Verdier et al.',credit:'OpenHistoricalMap / Atlas Ancien Régime / Seshat / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#french-history',
  area:{id:'f',name:['French history','Französische Geschichte'],view:[2.6,46.7,8.5]},
  closeUps:[[-6,41,10.5,52.6,480]],
  span:[-600,2026],box:[-6,41,10.5,52.6],routes:'gallia',
  related:['phoenicia','rome200','migrations','caliphates','vikings','medieval','hundred','renaissance','expansion','thirty','louis','sevenyears','pirates','revolution','france','napoleon','britain','germany','prussia','russia','denmark','africa','india','empire','ww1','ww2'],
  empire:'line',load:()=>import('../galliaMap.js').then(m=>draw=>m.galliaMap(draw))
}
