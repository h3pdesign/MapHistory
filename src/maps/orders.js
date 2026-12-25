export default {
  id:'orders',year:1200,group:'medieval',label:['270 to today · Christian monastic orders','270 bis heute · Christliche Orden'],
  author:'Wikidata · MapHistory',credit:'Wikidata / Natural Earth / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#christian-monastic-orders',
  area:{id:'ú',name:['Christian monastic orders','Christliche Orden'],view:[8,47,5],years:[1050,1200]},
  // The houses lie over the maps of their time and never replace them.
  span:[270,2026],over:true,routes:'orders',aqueducts:false,
  related:['christianity','byzantium','medieval','crusades','templars','gallia','germany','britain','denmark','prussia','russia','renaissance','leonardo','expansion','colonies','japan','revolution','napoleon','egypt','usa','canada','ww2'],
  // The plans of monasteries need a closer zoom than towns do.
  closeUps:[[4.648,46.427,4.67,46.442,120000],[4.777,48.139,4.8,48.155,120000],[4.38,47.633,4.398,47.645,120000],[-1.522,48.629,-1.501,48.643,120000],[9.366,47.416,9.389,47.431,120000],[8.803,48.994,8.824,49.008,120000],[8.555,49.645,8.582,49.662,120000],[9.396,51.77,9.424,51.787,120000],[15.322,48.22,15.346,48.236,120000],[13.804,41.482,13.824,41.498,120000],[-4.159,40.581,-4.136,40.598,120000],[-1.596,54.101,-1.566,54.119,120000],[33.967,28.548,33.985,28.564,120000],[24.374,40.164,24.392,40.178,120000],[21.61,39.706,21.65,39.737,120000],[23.331,42.126,23.35,42.14,120000],[5.077,47.12,5.1,47.135,120000],[5.783,45.356,5.805,45.371,120000],[0.043,47.175,0.061,47.187,120000],[13.104,41.908,13.128,41.926,120000],[12.595,43.067,12.616,43.083,120000],[9.029,47.676,9.096,47.721,120000],[9.658,50.545,9.685,50.563,120000],[7.24,50.394,7.264,50.41,120000],[8.036,50.036,8.058,50.05,120000],[8.74,47.119,8.763,47.134,120000],[16.12,48.048,16.141,48.062,120000]],
  load:()=>import('../ordersMap.js').then(m=>draw=>m.ordersMap(draw))
}
