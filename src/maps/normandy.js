const look={
  tints:{1:'#b3402f',2:'#d98f6c',3:'#d8ab4e',4:'#7d97c6',5:'#6d8f8a',6:'#8fae72',7:'#b79fc0'},
  names:{1:'#7a1d17',2:'#7c3f22',3:'#6f4c08',4:'#28457e',5:'#22504a',6:'#3a5a22',7:'#5b4168'},
  keys:{1:['Normandy','Normandie'],2:['Other lands of its dukes','Weitere Länder ihrer Herzöge'],3:['Lands of the house of Anjou','Länder des Hauses Anjou'],4:['Franks and crown of France','Franken und Krone Frankreichs'],
    5:['Vikings','Wikinger'],6:['Brittany','Bretagne'],7:['Anglo-Saxon England','Angelsächsisches England']},
  marks:['Places: red ● seat of the dukes · ■ castle · ✚ abbey · dark red ● Viking camp · ○ town or battlefield','Orte: rotes ● Sitz der Herzöge · ■ Burg · ✚ Abtei · dunkelrotes ● Lager der Wikinger · ○ Stadt oder Schlachtfeld'],
  main:1,most:4,lead:['seine841','rollo','britain-conquest1066','gallia-normandy1204'],dots:[5,14,26,48],
  // Among other maps only the places appear, because the maps of these years draw the realms.
  own:()=>false,towns:true
}
export default {
  id:'normandy',year:1075,group:'medieval',label:['799–1204 · Normandy and the Norman Conquest','799–1204 · Normandie und normannische Eroberung'],
  author:'Atlas de l’Ancien Régime · Cliopatria · MapHistory',credit:'T. Fressin (CC BY-SA 4.0) · Cliopatria (CC BY 4.0) · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#normandy-and-the-norman-conquest',
  area:{id:'ù',name:['Normandy','Normandie'],view:[-.3,50,30]},
  span:[799,1204],box:[-11,42.2,9.2,59.6],routes:'normandy',
  related:['vikings','sicily','britain','gallia','medieval','crusades','christianity','orders','hundred'],empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'normandy',1075,look))
}
