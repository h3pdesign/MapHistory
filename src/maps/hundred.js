// England, France, Burgundy and Brittany.
const style={
  tints:{1:'#c0605a',2:'#6f8fc4',3:'#9a7bb5',4:'#8fae6e'},
  names:{1:'#7a1d17',2:'#1f3f7a',3:'#4f2f73',4:'#3d6433'},
  keys:{1:['England and its lands in France','England und seine Lande in Frankreich'],2:['France','Frankreich'],3:['Burgundy','Burgund'],4:['Brittany','Bretagne']},
  province:'#4a3a30'
}
export default {
  id:'hundred',year:1337,group:'medieval',label:['1337–1453 · Hundred Years’ War','1337–1453 · Hundertjähriger Krieg'],
  author:'Cliopatria · IGN · MapHistory',credit:'Cliopatria / IGN / MapHistory',source:'https://github.com/h3pdesign/MapHistory#hundred-years-war',
  area:{id:'h',name:['Hundred Years’ War','Hundertjähriger Krieg'],view:[1.2,48.2,9]},
  closeUps:[[-6,42,7.8,56,480]],
  span:[1337,1453],box:[-11,41.5,10,59],routes:'hundred',
  related:['medieval','britain','gallia','renaissance'],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'hundred',1429,style))
}
