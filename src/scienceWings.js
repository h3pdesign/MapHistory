import {links} from './links.js'

const line=(...d)=>d.map(one=>`<path d="${one}"/>`).join('')
const spokes=(n,x,y,a,b)=>Array.from({length:n},(_,i)=>{const c=Math.cos(i/n*2*Math.PI),s=Math.sin(i/n*2*Math.PI);return `M${(x+a*c).toFixed(1)} ${(y+a*s).toFixed(1)}L${(x+b*c).toFixed(1)} ${(y+b*s).toFixed(1)}`}).join('')
const star=(x,y,r)=>line(Array.from({length:16},(_,i)=>{const l=i%2?r*.72:r;return `${i?'L':'M'}${(x+l*Math.cos(i*Math.PI/8)).toFixed(1)} ${(y+l*Math.sin(i*Math.PI/8)).toFixed(1)}`}).join('')+'Z')
// For each culture: the colour of its walls, one tile of its frieze [width, drawing] 24 high, the shape of its gate (style sheet), the piece that
// stands in the gate (title of an entry, or a picture of the site) and ways into the other museums [museum, address, name in English and German].
export const wings={
  greek:{wall:'#2f5f8f',frieze:[24,line('M0 21H20V3H4V15H12V9M20 21H24')],piece:'Aristotle opens the Lyceum',
    ways:[['antiquity','#antiquity?hall=thinkers','Those who asked why','Die nach dem Warum fragten'],['cities','#athens-3d','Walk through Athens','Durch Athen gehen'],['rulers','#rulers?wing=historians','Greek historians','Griechische Historiker'],['sites','#sites?hall=greeks','Sanctuaries and colonies','Heiligtümer und Kolonien']]},
  roman:{wall:'#98402f',frieze:[32,line('M3 3V9A10 12 0 0 0 23 9V3','M8 3V8A5 7 0 0 0 18 8V3','M28 3V21M24.5 15L28 21L31.5 15')],piece:'A cup that changes its colour',
    ways:[['antiquity','#antiquity?hall=towns','Life in Roman towns','Leben in römischen Städten'],['cities','#rome-3d','Walk through ancient Rome','Durch das antike Rom gehen'],['rulers','#rulers?show=emperors','The emperors','Die Kaiser'],['sites','#sites?hall=romans','Cities of the Empire','Städte des Reiches']]},
  egyptian:{wall:'#9c7434',frieze:[36,line('M18 23V13C9 13 7 7 7 2C12 3 16 7 18 13C20 7 24 3 29 2C29 7 27 13 18 13V1','M0 10C3 15 3 19 0 23M36 10C33 15 33 19 36 23','M0 23H36')],piece:'A ceiling full of stars for Senenmut',
    ways:[['egypt','#egypt?hall=mastaba','From the mastaba to the pyramid','Von der Mastaba zur Pyramide'],['sites','#sites?hall=nile','Along the Nile','Am Nil'],['art','#art','Art of the Egyptians','Kunst der Ägypter'],['biology','#biology?part=body','The human body','Der menschliche Körper']]},
  mesopotamian:{wall:'#2c4389',frieze:[28,`<circle cx="14" cy="12" r="9.5"/><circle cx="14" cy="12" r="2.4"/>`+line(spokes(8,14,12,3.6,9))+line('M0 23H28M0 1H28')],piece:'The Venus tablet of Ammisaduqa',
    ways:[['sites','#sites?hall=rivers','Cities between the rivers','Städte zwischen den Strömen'],['science','#science?astronomers','The great astronomers','Die großen Astronomen']]},
  persian:{wall:'#1f7480',frieze:[32,star(16,12,10.5)+line('M0 6L6 12L0 18M32 6L26 12L32 18')],piece:'Ulugh Beg’s observatory',
    ways:[['sites','#sites?hall=rivers','Persepolis and its neighbours','Persepolis und seine Nachbarn'],['science','#science?astronomer=ulughbeg','Ulugh Beg’s life','Ulugh Begs Leben'],['science','#science?field=mathematics','Hall of mathematics','Saal der Mathematik']]},
  indian:{wall:'#a5582a',frieze:[30,line('M0 22C0 10 7 6 15 1C23 6 30 10 30 22','M7 22C7 14 11 11 15 8C19 11 23 14 23 22','M0 22H30')],piece:/^Charaka/,
    ways:[['sites','#sites?hall=asia','Sites of southern Asia','Stätten Südasiens'],['science','#science?field=mathematics','Hall of mathematics','Saal der Mathematik'],['biology','#biology?part=body','The human body','Der menschliche Körper']]},
  chinese:{wall:'#7a2331',frieze:[28,line('M2 22V2H26V22H8V8H20V16H14V13','M0 22H2M26 22H28')],piece:/^Liu Hui/,
    ways:[['inventions',links.inventions,'Museum of inventions','Museum der Erfindungen'],['science','#science?field=astronomy','Hall of astronomy','Saal der Astronomie'],['rulers','#rulers?wing=shoguns','The shoguns next door','Die Shōgune nebenan']]},
  islamic:{wall:'#1f6148',frieze:[28,line('M14 2L24 12L14 22L4 12Z','M7 5H21V19H7Z','M0 12H4M24 12H28')],piece:/^Al-Khwarizmi/,
    ways:[['science','#science?field=mathematics','Hall of mathematics','Saal der Mathematik'],['chemistry','#chemistry?part=lab','The laboratory','Das Labor'],['castles',links.castles+'?castle=alhambra','The Alhambra','Die Alhambra']]},
  maya:{wall:'#4a6b36',frieze:[32,line('M0 22H28V16H22V10H16V4H4V16H10V11','M28 22H32')],piece:'castles/tables/chichen.webp',
    ways:[['sites','#sites?hall=mesoamerica','The Maya and Mexico','Die Maya und Mexiko'],['science','#science?astronomers','The great astronomers','Die großen Astronomen']]},
  european:{wall:'#4d4a74',frieze:[40,line('M0 12C10 -4 30 28 40 12','M0 12C10 28 30 -4 40 12')+'<circle cx="20" cy="12" r="2.5"/><circle cx="0" cy="12" r="2.5"/><circle cx="40" cy="12" r="2.5"/>'],piece:/reflect/i,
    ways:[['enlightenment','#aufklaerung','The Enlightenment','Die Aufklärung'],['inventions',links.inventions,'Inventions with models','Erfindungen mit Modellen'],['chemistry','#chemistry','All 118 elements','Alle 118 Elemente'],['biology','#biology','Animals and the human body','Tiere und der menschliche Körper']]},
  american:{wall:'#3b6174',frieze:[36,line('M0 21L8 21V15H13V9H18V3V9H23V15H28V21H36','M18 21V15')],piece:'Tyrannosaurus rex comes to light',
    ways:[['biology','#biology?hall=dinosaurs','Dinosaurs as models','Dinosaurier als Modelle'],['inventions',links.inventions,'Inventions with models','Erfindungen mit Modellen'],['moon','#moon','Fly to the Moon','Zum Mond fliegen'],['sites','#sites?hall=andes','The Andes','Die Anden']]},
  african:{wall:'#8d4c22',frieze:[24,line('M0 22L12 2L24 22','M6 22L12 12L18 22')],piece:'The child of Taung',
    ways:[['biology','#biology','Famous animals','Berühmte Tiere'],['sites','#sites?hall=asia','Zimbabwe’s stone walls','Die Steinmauern Simbabwes'],['slavetrade','#slavetrade','The slave trade','Der Sklavenhandel']]},
  other:{wall:'#53655c',frieze:[36,line('M0 12H36M18 1V23M6 1C12 8 12 16 6 23M30 1C24 8 24 16 30 23')],piece:/observatory$/,
    ways:[['science','#science','Halls of the nine fields','Säle der neun Gebiete'],['chemistry','#chemistry?hall=rays','Radioactive elements','Radioaktive Elemente'],['maps','#maps?all','Old maps','Alte Karten']]}
}
