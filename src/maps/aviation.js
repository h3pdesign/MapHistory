export default {
  id:'aviation',year:1933,theme:'technology',group:'modern',label:['Early aviation · first flights to 1939','Frühe Luftfahrt · erste Flüge bis 1939'],
  author:'MapHistory',credit:'MapHistory',
  source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/aviation.md',
  area:{id:'ă',name:['Early aviation','Frühe Luftfahrt'],view:[10,38,2],years:[1903,1939]},
  // Fields, works and air lines lie over the borders of their time.
  span:[1783,1939],over:true,routes:'aviation',
  related:['inventions','inventors','zeppelins','liners','ww1','ww2','bombing','usa','gallia','germany','empire','netherlands','australia','russia','japan','depression','arctic'],
  load:()=>import('../aviationMap.js').then(m=>draw=>m.aviationMap(draw))
}
