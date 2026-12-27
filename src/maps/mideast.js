const look={
  main:1,most:9,
  tints:{1:'#c39a3f',2:'#b8606b',3:'#5f7fb8',4:'#8c5f9c',5:'#5c5c66',6:'#dcd9cc'},
  shades:{1:['#c39a3f','#8fa45a','#c98456','#6fa39a']},
  names:{1:'#4f3a12',2:'#6e2730',3:'#24406f',4:'#4e2a5c',5:'#2f2f38',6:'#4b4a42'},
  keys:{1:['Independent state','Unabhängiger Staat'],2:['Under British rule','Unter britischer Herrschaft'],3:['French mandate','Französisches Mandat'],
    4:['Occupied, annexed or disputed','Besetzt, annektiert oder umstritten'],5:['Self-governing or held by armed groups','Selbstverwaltet oder unter bewaffneten Gruppen'],
    6:['Buffer zone of the United Nations','Pufferzone der Vereinten Nationen']},
  // Among the other maps of these years, neighbours are left to their own themes.
  own:true,
  // The years, the names and the year of the borders.
  eras:[
    [1918,1938,'Mandates and kingdoms','Mandate und Königreiche',1930],[1939,1947,'War and independence','Krieg und Unabhängigkeit',1947],
    [1948,1957,'Israel, Nasser and Suez','Israel, Nasser und Sues',1957],[1958,1966,'Arab republics','Arabische Republiken',1960],
    [1967,1978,'Six-Day War to Camp David','Sechstagekrieg bis Camp David',1968],[1979,1989,'Iran, Iraq and Lebanon','Iran, Irak und Libanon',1985],
    [1990,2002,'Gulf War and Oslo','Golfkrieg und Oslo',1995],[2003,2010,'Iraq War','Irakkrieg',2005],
    [2011,2022,'Arab Spring and civil wars','Arabischer Frühling und Bürgerkriege',2015],[2023,2026,'War since October 2023','Krieg seit Oktober 2023',2026]
  ]
}
export default {
  id:'mideast',year:1920,group:'modern',label:['1918 to today · Modern Middle East','1918 bis heute · Moderner Naher Osten'],
  author:'Natural Earth · OpenStreetMap · MapHistory',credit:'© OpenStreetMap · Natural Earth · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#modern-middle-east',
  area:{id:'å',name:['Modern Middle East','Moderner Naher Osten'],view:[44,29.5,4.6],years:[1948,1957]},
  span:[1918,2026],box:[19,8,71,47],land:[25,12,63,42],routes:'mideast',
  closeUps:[[34,29.4,36.8,34.8,4000],[32,27.5,35,31.5,1200],[43,29,49,34,1200],[44.28,33.26,44.49,33.43,16000],[54.2,24.3,55.5,25.4,16000]],
  related:['ww1','ww2','usa','iran','ottoman','empire','russia','gallia','egypt','mesopotamia','caliphates','naval'],
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'mideast',1950,look))
}
