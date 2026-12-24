export default {
  id:'hittites',year:-1650,group:'ancient',label:['1950–700 BCE · Hittite Empire','1950–700 v. Chr. · Reich der Hethiter'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#hittite-empire',
  area:{id:'u',name:['Hittite Empire','Reich der Hethiter'],view:[35,38.2,7.5],years:[-1400,-1180]},
  // Ground plans need a closer zoom than towns do.
  closeUps:[[34.5,39.9,34.75,40.1,40000]],
  span:[-1950,-700],box:[25.4,28.1,48.7,42.4],routes:'hittites',
  related:['egypt','mesopotamia','phoenicia','greece','alexander','wrecks'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'hittites'))
}
