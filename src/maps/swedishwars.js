export default {
  id:'swedishwars',year:1657,group:'modern',label:['1563–1679 · Danish–Swedish wars and Gøngehøvdingen','1563–1679 · Schwedenkriege und Gøngehøvdingen'],
  author:'GSHHG · geoBoundaries · OpenHistoricalMap · MapHistory',credit:'GSHHG / geoBoundaries / OpenHistoricalMap / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#danish-swedish-wars',
  area:{id:'ĝ',name:['Danish–Swedish wars, Gøngehøvdingen','Schwedenkriege, Gøngehøvdingen'],view:[12.6,56.2,24],years:[1563,1679]},
  closeUps:[[7.9,54.35,16.9,57.95,8000]],
  span:[1563,1679],box:[4.5,50.5,36,71.2],routes:'swedishwars',
  related:['denmark','northern','thirty','louis','prussia','castles'],
  empire:'line',
  load:()=>import('../worldWarMap.js').then(m=>draw=>m.worldWarMap(draw,'swedishwars',1657,true))
}
