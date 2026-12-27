const look={
  main:1,most:9,fine:true,
  tints:{1:'#8f5aa0',2:'#c08bab',3:'#b9a06a',4:'#b7a5cf'},
  names:{1:'#4f2162',2:'#7d3f62',3:'#6b5320',4:'#5a4580'},
  keys:{1:['Persian empire','Persisches Reich'],2:['Iranian dynasty','Iranische Dynastie'],3:['Other rulers of Iran','Andere Herrscher Irans'],4:['Dependent kingdom','Abhängiges Königreich']},
  // Among other maps, Alexander's draws these lands from 560 to 30 BCE, and those of the caliphs and the Mongols from 637 to 1507.
  own:(kind,{year})=>kind&&!(year>=-560&&year<=-30)&&(year<637||year>1507||kind===1),
  // The years, the names and the year of the borders, because the last ones of an age show its fall.
  eras:[
    [-700,-551,'Medes and Elam','Meder und Elam',-650],[-550,-331,'Achaemenids','Achämeniden',-500],
    [-330,-248,'Alexander and Seleucids','Alexander und Seleukiden',-303],[-247,223,'Parthians','Parther',20],
    [224,650,'Sasanians','Sasaniden',570],[651,869,'Caliphate','Kalifat'],
    [870,1054,'Saffarids to Buyids','Saffariden bis Buyiden',1010],[1055,1220,'Seljuks and Khwarazm','Seldschuken und Choresmien',1080],
    [1221,1379,'Mongols','Mongolen',1300],[1380,1500,'Timurids and Turkmens','Timuriden und Turkmenen',1400],
    [1501,1722,'Safavids','Safawiden',1615],[1723,1747,'Afghans and Nader Shah','Afghanen und Nader Schah',1740],
    [1748,1794,'Zand','Zand',1775],[1795,1925,'Qajars','Kadscharen',1820]
  ]
}
export default {
  id:'iran',year:-500,theme:'countries',group:'ancient',label:['700 BCE–1925 · Persian empires','700 v. Chr.–1925 · Persische Reiche'],
  author:'Cliopatria · Natural Earth · MapHistory',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#persian-empires',
  overview:['#civilisations?civ=persia','Compare with other civilisations','Mit anderen Kulturen vergleichen'],
  area:{id:'4',name:['Persian empires','Persische Reiche'],view:[53,33,4],years:[-700,1925]},
  closeUps:[[51.32,35.6,51.52,35.77,16000]],
  // land is Iran itself, so that maps of its neighbours stay.
  span:[-700,1925],box:[18.7,8,90,49],land:[44,25,66,40],routes:'iran',
  empire:false,
  related:['alexander','seleucids','mesopotamia','greece','rome200','byzantium','caliphates','mongols','ottoman','india','russia'],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'iran',-500,look))
}
