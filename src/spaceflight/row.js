// The rockets that stand side by side at one scale, with their true heights in metres. Their pictures row-ID.webp come from scripts/spaceflight-pictures.mjs.
export const row=[
  {id:'a4',height:14,year:1944},{id:'r7',height:30,year:1957},{id:'saturnv',height:110.6,year:1967},{id:'shuttle',height:56,year:1981},{id:'falcon9',height:70,year:2010},{id:'sls',height:98,year:2022},{id:'starship',height:124,year:2023}
]
/** Distances above the ground in kilometres, for the ladder on which every step is ten times as far. */
export const heights=[
  {km:12,name:['Airliners','Verkehrsflugzeuge'],text:['about 12 km','etwa 12 km']},
  {km:100,name:['Space begins','Der Weltraum beginnt'],text:['by agreement at 100 km','nach Vereinbarung bei 100 km']},
  {km:400,name:['International Space Station','Internationale Raumstation'],text:['about 400 km','etwa 400 km'],to:'iss'},
  {km:547,name:['Hubble','Hubble'],text:['547 km in 2015, sinking slowly','547 km im Jahr 2015, sinkt langsam'],to:'hubble'},
  {km:35786,name:['Television satellites','Fernsehsatelliten'],text:['35,786 km, always above the same place','35.786 km, immer über demselben Ort']},
  {km:406771,name:['People, farthest','Menschen, am weitesten'],text:['406,771 km, Artemis II in 2026','406.771 km, Artemis II im Jahr 2026'],to:'orion'},
  {km:1.5e6,name:['James Webb Telescope','James-Webb-Teleskop'],text:['1.5 million km','1,5 Millionen km'],to:'webb'},
  {km:1.496e8,name:['The Sun','Die Sonne'],text:['150 million km','150 Millionen km']},
  {km:2.6e10,name:['Voyager 1','Voyager 1'],text:['26 billion km, a light-day','26 Milliarden km, ein Lichttag'],to:'voyager'},
  {km:4.01e13,name:['The nearest star','Der nächste Stern'],text:['40 trillion km, 4.2 light-years','40 Billionen km, 4,2 Lichtjahre']}
]
/** How far along the ladder a distance stands, from 0 at ten kilometres to 1. */
export const rung=km=>Math.log10(km/10)/Math.log10(heights.at(-1).km/10)
