export default {
  id:'technology',year:-3200,theme:'technology',group:'ancient',label:['8500 BCE–1613 · Technology of the civilisations','8500 v. Chr.–1613 · Technik der Kulturen'],
  author:'MapHistory',credit:'MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#civilisations-compared',
  overview:['#civilisations','Compare the civilisations','Die Kulturen vergleichen'],
  area:{id:'ń',name:['Technology of the civilisations','Technik der Kulturen'],view:[60,28,1.4],years:[-8500,1613]},
  // The ways lie over the maps of their time and never replace them.
  span:[-6900,1543],over:true,aqueducts:false,routes:'technology',
  related:['inventions','science','mesopotamia','hittites','phoenicia','iran','egypt','africa','minoans','greece','rome200','medieval','caliphates','india','china','korea','japan','siam','aztec','maya','inca','tahiti','megaliths'],
  load:()=>import('../campaignMap.js').then(m=>draw=>m.campaignMap(draw,'technology'))
}
