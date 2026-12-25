const look={
  tints:{1:'#23466e',4:'#7fb0a6',5:'#c98f8f',6:'#7f9fc4',7:'#d8b96a',8:'#b79fc0'},
  names:{1:'#23466e',4:'#1f5a4e',5:'#7c3b3b',6:'#2f4f78',7:'#6b5216',8:'#5b4168'},
  keys:{5:['Danes','Dänen'],6:['Norwegians','Norweger'],7:['Svear and Götar, Sweden','Svear und Götar, Schweden'],4:['Norse lands overseas','Nordische Länder in Übersee'],8:['Rus’','Rus']},
  marks:['Places: ● trading town · ring: ring fort · ship: ship grave · stone: rune stone · mound: assembly (thing) · house: farm or hall · ■ fort or camp · ◆ hoard · ✚ monastery or church',
    'Orte: ● Handelsstadt · Ring: Ringburg · Schiff: Schiffsgrab · Stein: Runenstein · Hügel: Versammlung (Thing) · Haus: Hof oder Halle · ■ Burg oder Lager · ◆ Hortfund · ✚ Kloster oder Kirche'],
  main:1,most:6,lead:['baltic800','rus860','hastein892'],dots:[4,11,38,80],towns:true
}
export default {
  id:'vikings',year:965,group:'medieval',label:['750–1100 · Viking Age','750–1100 · Wikingerzeit'],
  author:'MapHistory after excavation reports and museums, borders after Cliopatria',credit:'Borders: Cliopatria (CC BY 4.0) · Places: see their cards',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#viking-age',
  area:{id:'V',name:['Viking Age','Wikingerzeit'],view:[8,58,7]},
  // From 750 to 1100 no other map shows the whole of Europe. Its lands in America end at the sea.
  fill:1,land:[-26,33,55,72],span:[750,1100],box:[-60,33,55,72],routes:'vikings',
  related:['normandy','medieval','sicily','byzantium','britain','denmark','russia','germany','gallia','netherlands','christianity','canada','arctic'],empire:'line',
  load:()=>import('../empireMap.js').then(m=>draw=>m.empireMap(draw,'vikings',965,look))
}
