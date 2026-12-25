// The standing of the Christians in each realm, then sees, monasteries and communities.
const look={
  tints:{1:'#3f6fb8',2:'#c58a3d',3:'#8a5f9e',4:'#d8c48c',5:'#b8574c',6:'#6b9a62'},
  names:{1:'#27466f',2:'#6e440c',3:'#54306a',4:'#66521c',5:'#7a1d17',6:'#2f5527'},
  keys:{1:['Christian rulers, church of the empire','Christliche Herrscher, Reichskirche'],2:['Arian kings','Arianische Könige'],3:['Christian rulers, churches of their own','Christliche Herrscher, eigene Kirchen'],
    4:['Christians tolerated or unnoticed','Christen geduldet oder unbeachtet'],5:['Christianity forbidden or persecuted','Christentum verboten oder verfolgt'],6:['Muslim rule','Muslimische Herrschaft']},
  marks:['Places: ● patriarch or main see · ✚ church or community · ■ monastery','Orte: ● Patriarch oder Hauptsitz · ✚ Kirche oder Gemeinde · ■ Kloster'],
  main:1,most:6,dots:[4,9,22,45],
  // Among other maps only the places and journeys appear, because the maps of these years draw the realms.
  own:()=>false,towns:true
}
export default {
  id:'christianity',year:600,theme:'culture',group:'ancient',label:['30–1054 · Establishing of Christianity','30–1054 · Ausbreitung des Christentums'],
  author:'Cliopatria · MapHistory',credit:'Cliopatria / Natural Earth / Fousek et al. 2018 / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#establishing-of-christianity',
  area:{id:'ê',name:['Establishing of Christianity','Ausbreitung des Christentums'],view:[20,42.5,5]},
  span:[-6,1054],box:[-25,8,110,71],over:true,routes:'christianity',
  related:['rome200','byzantium','migrations','medieval','britain','gallia','germany','africa','iran','caliphates','vikings','denmark','russia','crusades','templars','china'],
  empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'christianity',600,look))
}
