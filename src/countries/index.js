// The museums of a country's history. Each is a page of its own at #ID, all built by src/countryMuseum.js from a folder with halls.js, works.js and
// pictures.json. docs/country-museums.md tells how to add one. title is the name of the tab, scene the region and years that choose the music.
export const countries={
  germany:{title:['Museum of German history','Museum der deutschen Geschichte'],scene:['d',1700,1850],load:()=>import('./germany/index.js')},
  denmark:{title:['Museum of Danish history','Museum der dänischen Geschichte'],scene:['6',1588,1648],load:()=>import('./denmark/index.js')},
  antiquity:{title:['Roman and Greek museum','Römisch-griechisches Museum'],scene:['R',14,117],load:()=>import('./antiquity/index.js')},
  egypt:{title:['Egyptian museum','Ägyptisches Museum'],scene:['E',-1450,-1300],load:()=>import('./egypt/index.js')},
  writing:{title:['Museum of writing and books','Museum der Schrift und der Bücher'],scene:['5',1440,1470],load:()=>import('./writing/index.js')},
  money:{title:['Museum of money and trade','Museum des Geldes und des Handels'],scene:['ť',1602,1720],load:()=>import('./money/index.js')},
  myths:{title:['Museum of myths and gods','Museum der Mythen und Götter'],scene:['G',-480,-404],load:()=>import('./myths/index.js')},
  medicine:{title:['Museum of medicine','Museum der Medizin'],scene:['ś',1846,1900],load:()=>import('./medicine/index.js')},
  americas:{title:['Museum of the Maya, Aztecs and Inca','Museum der Maya, Azteken und Inka'],scene:['Z',1428,1521],load:()=>import('./americas/index.js')},
  islam:{title:['Museum of the Islamic world','Museum der islamischen Welt'],scene:['L',762,900],load:()=>import('./islam/index.js')},
  chinajapan:{title:['Museum of China and Japan','Museum Chinas und Japans'],scene:['C',618,907],load:()=>import('./chinajapan/index.js')}
}
