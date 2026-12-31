export default {
  id:'archaeology',year:-2500,theme:'culture',group:'ancient',label:['Archaeological sites','Archäologische Stätten'],
  author:'UNESCO · OpenStreetMap',credit:'© OpenStreetMap / Orbiseum',
  source:'https://github.com/h3pdesign/Orbiseum/blob/main/docs/historical-maps.md#archaeological-sites',
  span:[-71000,1600],
  area:{id:'ű',name:['Archaeological sites','Archäologische Stätten'],view:[45,30,1.6],years:[-9500,1600]},
  // The sites with a plan of their own.
  closeUps:[[59.56,52.643,59.583,52.656,60000],[17.722,52.781,17.755,52.797,60000],[11.785,51.99,11.812,52.003,60000],[23.16,38.472,23.205,38.495,60000],[-77.532,-10.902,-77.51,-10.883,60000],[-68.692,-16.567,-68.66,-16.543,60000],[30.922,-20.283,30.947,-20.26,60000],[80.743,7.945,80.772,7.968,60000],[110.482,-7.762,110.501,-7.737,60000],[110.194,-7.617,110.213,-7.599,60000],[29.115,37.917,29.137,37.938,60000],[9.211,36.417,9.226,36.429,60000],[-102.83,22.45,-102.815,22.468,60000],[-71.728,-13.621,-71.708,-13.605,60000],[-1.094,51.35,-1.07,51.363,60000],[89.05,42.942,89.078,42.962,60000],[16.482,56.2935,16.49,56.298,60000],[-9.773,53.1225,-9.761,53.13,60000]],
  only:['sites','egypt','mesopotamia','persia','maya','mexico','inca'],
  // It draws nothing of its own. It is there so that the plans of the sites and cities show.
  over:true,joined:true,aqueducts:false,
  load:()=>Promise.resolve(()=>({load:async()=>{},base(){},places(){}})),
  related:['megaliths','wrecks','egypt','mesopotamia','india','china','greece','rome200','africa','inca','maya','natives']
}
