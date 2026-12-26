export default {
  id:'rome200',year:200,group:'ancient',label:['200 · Roman Empire','200 · Römisches Reich'],
  author:'Itiner-e · Pleiades · AWMC',credit:'Itiner-e · Pleiades · AWMC',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#roman-empire',
  overview:['#civilisations?civ=rome','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'R',name:['Roman world','Römische Welt'],view:[15,41,4]},
  // The ground plans of src/plans.js lie all over the Roman, Greek and Byzantine world and in Europe up to Helsinki.
  closeUps:[[-10,22.5,45,64,16000]],
  lead:1,span:[-91,374],box:[-9.5,22.9,43.1,55.1],routes:'rome',
  lineage:['rome','Consuls and emperors','Konsuln und Kaiser'],
  related:['greece','migrations','byzantium','caliphates','africa','britain'],
  load:()=>import('../romanMap.js').then(m=>m.romanMap)
}
