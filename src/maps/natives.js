export default {
  id:'natives',year:1750,theme:'countries',group:'modern',label:['Ice Age–today · Native peoples of North America','Eiszeit–heute · Indigene Völker Nordamerikas'],
  author:'Royce · MapHistory',credit:'C. C. Royce / US Forest Service · Wovoka.org · Crown-Indigenous Relations Canada · Natural Resources Canada · US Census Bureau · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#native-peoples-of-north-america',
  area:{id:'l',name:['Native peoples of North America','Indigene Völker Nordamerikas'],view:[-98,47,2.3],years:[1492,1763]},
  closeUps:[[-170,24,-52,75,300]],
  span:[-22000,2026],box:[-180,25,-50,84],land:[-168,25,-53,72],routes:'natives',
  related:['maya','aztec','megaliths','arctic','vikings','expansion','empire','sevenyears','revolution','civilwar','usa','canada'],
  load:()=>import('../nativesMap.js').then(m=>m.nativesMap)
}
