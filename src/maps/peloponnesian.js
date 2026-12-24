export default {
  id:'peloponnesian',year:-431,group:'ancient',label:['431–404 BCE · Peloponnesian War','431–404 v. Chr. · Peloponnesischer Krieg'],
  author:'Natural Earth · MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#peloponnesian-war',
  area:{id:'ü',name:['Peloponnesian War','Peloponnesischer Krieg'],view:[22.4,38.4,14],years:[-431,-404]},
  // The siege of Syracuse needs a closer zoom than the war.
  closeUps:[[15.0,36.8,15.45,37.3,40000]],
  span:[-435,-403],box:[11.5,34.3,33,42.8],routes:'peloponnesian',
  related:['greece','phoenicia','alexander','iran','naval','wrecks'],
  load:()=>import('../peloponnesianMap.js').then(m=>m.peloponnesianMap)
}
