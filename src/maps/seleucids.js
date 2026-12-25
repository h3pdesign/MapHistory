const look={
  main:1,most:9,fine:true,
  tints:{1:'#2f8f80',2:'#a3bf8d',3:'#d9b25a',4:'#9a8fc0',5:'#c0605a'},
  names:{1:'#0f4f45',2:'#3d6433',3:'#6d4c00',4:'#443a75',5:'#7a1d17'},
  keys:{1:['Seleucid Empire','Seleukidenreich'],2:['Broke away','Abgefallen'],3:['Ptolemies','Ptolemäer'],4:['Other successors','Andere Diadochen'],5:['Rome and its provinces','Rom und seine Provinzen']},
  // The rulers, with the years of their wars.
  eras:[
    [-312,-281,'Seleucus I','Seleukos I.'],[-280,-247,'Antiochus I and II','Antiochos I. und II.'],
    [-246,-224,'Seleucus II and III','Seleukos II. und III.'],[-223,-187,'Antiochus III, the Great','Antiochos III. der Große',-195],
    [-186,-164,'Seleucus IV, Antiochus IV','Seleukos IV., Antiochos IV.'],[-163,-126,'Demetrius I to Antiochus VII','Demetrios I. bis Antiochos VII.',-146],
    [-125,-84,'Rival kings','Rivalisierende Könige',-115],[-83,-63,'Tigranes and Pompey','Tigranes und Pompeius']
  ]
}
export default {
  id:'seleucids',year:-281,group:'ancient',label:['312–63 BCE · Seleucid Empire','312–63 v. Chr. · Seleukidenreich'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#seleucid-empire',
  area:{id:'q',name:['Seleucid Empire','Seleukidenreich'],view:[47,34.5,4],years:[-312,-63]},
  // In the view of all maps, Alexander's map shows these borders and campaigns.
  joined:true,
  span:[-312,-63],box:[18.7,8,90,49],routes:'seleucids',
  related:['alexander','iran','rome200','greece','phoenicia','mesopotamia'],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'seleucids',-281,look))
}
