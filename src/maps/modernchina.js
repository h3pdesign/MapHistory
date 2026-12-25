export default {
  id:'modernchina',year:1932,theme:'countries',group:'modern',label:['1839–today · Modern China','1839–heute · Das moderne China'],
  author:'Cliopatria · Natural Earth',credit:'Cliopatria · MapHistory',source:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#modern-china',
  area:{id:'ø',name:['Modern China','Modernes China'],view:[106,34.5,2.4]},
  span:[1839,2026],box:[73,17.5,136,54],land:[73,17.5,136,54],routes:'modernchina',
  related:['china','greatwall','depression','korea','japan','empire','russia','ww2','coldwar'],
  load:()=>import('../realmsMap.js').then(m=>draw=>m.realmsMap(draw,'modernchina',12))
}
