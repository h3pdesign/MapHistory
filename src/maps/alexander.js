export default {
  id:'alexander',year:-550,group:'ancient',label:['550–30 BCE · Persia, Alexander and his successors','550–30 v. Chr. · Persien, Alexander und seine Nachfolger'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#persia-and-alexander',
  area:{id:'P',name:['Persia and Alexander','Persien und Alexander'],view:[52,33,3.4]},
  span:[-560,-30],box:[18.7,10.4,90,47.6],routes:'alexander',
  related:['greece','india','phoenicia','rome200'],
  closeUps:[[51.5,29,54,30.8,40000]],
  load:()=>import('../persiaMap.js').then(m=>m.persiaMap)
}
