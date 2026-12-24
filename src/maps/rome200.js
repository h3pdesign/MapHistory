export default {
  id:'rome200',year:200,group:'ancient',label:['200 · Roman Empire','200 · Römisches Reich'],
  author:'Itiner-e · Pleiades · AWMC',credit:'Itiner-e · Pleiades · AWMC',source:'https://github.com/h3pdesign/MapHistory#roman-empire',
  area:{id:'R',name:['Roman world','Römische Welt'],view:[15,41,4]},
  load:()=>import('../romanMap.js').then(m=>m.romanMap)
}
