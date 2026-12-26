export default {
  id:'historians',year:-430,theme:'culture',group:'ancient',label:['550 BCE–565 CE · Greek and Roman historians','550 v. Chr.–565 n. Chr. · Griechische und römische Historiker'],
  author:'MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#greek-and-roman-historians',
  area:{id:'ģ',name:['Greek and Roman historians','Griechische und römische Historiker'],view:[24,38,9],years:[-484,-354]},
  // The people lie over the maps of their time and never replace them.
  span:[-550,565],over:true,
  related:['greece','peloponnesian','iran','alexander','seleucids','rome200','phoenicia','christianity','byzantium','gothicwar','egypt','culture'],
  load:()=>import('../historiansMap.js').then(m=>(draw,others)=>m.historiansMap(draw,others))
}
