// The museums of a country's history. Each is a page of its own at #ID, all built by src/countryMuseum.js from a folder with halls.js, works.js and
// pictures.json. docs/country-museums.md tells how to add one. title is the name of the tab, scene the region and years that choose the music.
export const countries={
  germany:{title:['Museum of German history','Museum der deutschen Geschichte'],scene:['d',1700,1850],load:()=>import('./germany/index.js')},
  denmark:{title:['Museum of Danish history','Museum der dänischen Geschichte'],scene:['6',1588,1648],load:()=>import('./denmark/index.js')},
  antiquity:{title:['Roman and Greek museum','Römisch-griechisches Museum'],scene:['R',14,117],load:()=>import('./antiquity/index.js')},
  egypt:{title:['Egyptian museum','Ägyptisches Museum'],scene:['E',-1450,-1300],load:()=>import('./egypt/index.js')},
  americas:{title:['Museum of the Maya, Aztecs and Inca','Museum der Maya, Azteken und Inka'],scene:['Z',1428,1521],load:()=>import('./americas/index.js')}
}
