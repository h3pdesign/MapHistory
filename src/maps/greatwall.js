export default {
  id:'greatwall',year:-214,group:'ancient',label:['656 BCE–1644 · Great Wall of China','656 v. Chr.–1644 · Chinesische Mauer'],
  author:'OpenStreetMap · MapHistory',credit:'© OpenStreetMap / MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#great-wall-of-china',
  area:{id:'w',name:['Great Wall of China','Chinesische Mauer'],view:[108,40,5],years:[1368,1644]},
  // Passes with ground plans need a closer zoom than the rest of the walls.
  closeUps:[[98.1,39.7,98.35,39.95,40000],[115.9,40.2,116.7,40.5,40000],[117.1,40.55,117.4,40.8,40000],[119.65,39.9,119.85,40.2,40000],[109.6,38.25,109.8,38.45,40000],[88,31.5,127,52,4000]],
  span:[-656,1644],box:[90,31.5,125.5,50.6],over:true,aqueducts:false,
  related:['china','mongols'],
  // src/greatWall.js draws the walls over every map of their time, so nothing is left to do here.
  load:()=>Promise.resolve(()=>({load:()=>Promise.resolve(),base(){},places(){}}))
}
