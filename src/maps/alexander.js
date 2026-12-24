export default {
  id:'alexander',year:-550,group:'ancient',label:['550–30 BCE · Persia, Alexander and his successors','550–30 v. Chr. · Persien, Alexander und seine Nachfolger'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory#persia-and-alexander',
  area:{id:'P',name:['Persia and Alexander','Persien und Alexander'],view:[52,33,3.4]},
  load:()=>import('../persiaMap.js').then(m=>m.persiaMap)
}
