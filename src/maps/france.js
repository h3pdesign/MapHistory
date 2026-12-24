export default {
  id:'france',year:1789,group:'modern',label:['1789–1799 · French Revolution','1789–1799 · Französische Revolution'],
  author:'Atlas de l’Ancien Régime · Natural Earth · OpenStreetMap',credit:'Atlas de l’Ancien Régime · © OpenStreetMap',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#french-revolution',
  area:{id:'0',name:['French Revolution','Französische Revolution'],view:[3.4,47,9],years:[1789,1799]},
  // The plan of Paris.
  rivers:[2.2,48.78,2.47,48.94,1500],closeUps:[[2.2,48.78,2.47,48.94,16000]],
  span:[1789,1799],box:[-24.5,22,60,71.2],routes:'france',
  related:['napoleon','louis','sevenyears','revolution'],
  empire:'line',
  load:()=>import('../franceMap.js').then(m=>m.franceMap)
}
