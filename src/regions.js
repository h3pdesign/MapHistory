// kind sorts the landscapes in the gallery of old maps. made: year to sort by. maker is a name, or a text with a German version in de.json.
// sky: today is a satellite picture, and the files lie in public/regional/ID, built by scripts/regional_maps.py. inland: no sea to tint blue.
export const regions=[
  {id:'aarhus', name:'Aarhus Region', country:'Denmark', kind:'country', gain:12, maps:[
    {id:'aarhus',name:'Aarhus County',year:'c. 1900',made:1900,maker:'Frems Amtskort'},
    {id:'aarhus1922',name:'Aarhus Vandværk · 1875 survey',year:'1922',made:1922,maker:'O. Jørgensen',partial:true},
    {id:'aarhus62',name:'Århus · Army Map Service',year:'1962',made:1962,maker:'US Army Map Service'}
  ]},
  {id:'city',name:'Aarhus City Centre',country:'Denmark',kind:'city',gain:3, maps:[
    {id:'town',name:'Aarhus City Plan',year:'1873',made:1873,maker:'J. P. Trap'},
    {id:'city',name:'Aarhus Street Plan',year:'c. 1900',made:1900,maker:'Frems Amtskort'},
    {id:'city1915',name:'Aarhus By og Skove',year:'1915',made:1915,maker:'Aarhus nye Turistforening',webp:true},
    {id:'city1670',name:'Resen · Bird’s-eye view',year:'1670',made:1670,maker:'Peder Hansen Resen',partial:true},
    {id:'city1796',name:'Grundrids af Aarhuus',year:'1796',made:1796,maker:'Unknown maker',partial:true},
    {id:'city1858',name:'Aarhuus Kjøbstad',year:'1858',made:1858,maker:'A. Hecht',partial:true}
  ]},
  {id:'bryrup',name:'Bryrup',country:'Denmark',kind:'country',gain:10,maps:[{id:'bryrup',name:'Skanderborg County',year:'c. 1900',made:1900,maker:'Frems Amtskort'},{id:'bryrup58',name:'Viborg & Esbjerg · AMS',year:'1958',made:1958,maker:'US Army Map Service'}]},
  {id:'rugen',name:'Rügen',country:'Germany',kind:'coast',gain:20,maps:[{id:'rugen29',name:'Special Charte · Hagenow',year:'1829',made:1829,maker:'Friedrich von Hagenow'},{id:'rugen90',name:'Grosse Karte · Müller',year:'1890s–1900s',made:1895,maker:'Gustav Müller'}]},
  {id:'canyon',name:'Grand Canyon',country:'United States',kind:'mountain',gain:1.5,sky:true,inland:true,maps:[
    {id:'canyon/1903',name:'Bright Angel sheet',year:'1903',made:1903,maker:'François Matthes, US Geological Survey'},
    {id:'canyon/1886',name:'Kaibab sheet',year:'1886',made:1886,maker:'US Geological Survey'},
    {id:'canyon/1962',name:'Bright Angel sheet, in colour',year:'1962',made:1962,maker:'US Geological Survey'}
  ]},
  {id:'helens',name:'Mount St. Helens',country:'United States',kind:'mountain',gain:1.5,sky:true,inland:true,maps:[
    {id:'helens/1919',name:'Before the eruption',year:'1919',made:1919,maker:'US Geological Survey'},
    {id:'helens/1958',name:'Mountain and Spirit Lake',year:'1957–1958',made:1958,maker:'US Geological Survey'},
    {id:'helens/1983',name:'After the eruption',year:'1983–1984',made:1983,maker:'US Geological Survey'}
  ]},
  {id:'francisco',name:'San Francisco',country:'United States',kind:'city',gain:3,sky:true,maps:[
    {id:'francisco/1859',name:'Entrance to San Francisco Bay',year:'1859',made:1859,maker:'US Coast Survey'},
    {id:'francisco/1895',name:'Before the earthquake',year:'1895',made:1895,maker:'US Geological Survey'},
    {id:'francisco/1915',name:'With the world’s fair',year:'1915',made:1915,maker:'US Geological Survey'}
  ]},
  {id:'newyork',name:'New York',country:'United States',kind:'city',gain:2,sky:true,maps:[
    {id:'newyork/1775',name:'Plan de New-York',year:'1775',made:1775,maker:'John Montresor, Le Rouge',partial:true},
    {id:'newyork/1897',name:'Brooklyn sheet',year:'1897',made:1897,maker:'US Geological Survey',partial:true},
    {id:'newyork/1956',name:'Jersey City and Brooklyn sheets',year:'1955–1956',made:1956,maker:'US Geological Survey'}
  ]},
  {id:'montblanc',name:'Mont Blanc',country:'France',kind:'mountain',gain:1.5,sky:true,inland:true,maps:[
    {id:'montblanc/1866',name:'Staff map of Savoy',year:'c. 1865',made:1865,maker:'French General Staff'},
    {id:'montblanc/1950',name:'Map of France 1:50,000',year:'c. 1950',made:1950,maker:'IGN'}
  ]},
  {id:'saintmichel',name:'Mont-Saint-Michel',country:'France',kind:'coast',gain:4,sky:true,maps:[
    {id:'saintmichel/cassini',name:'Cassini’s map of France',year:'18th century',made:1770,maker:'Cassini'},
    {id:'saintmichel/1866',name:'Staff map of the bay',year:'1820–1866',made:1850,maker:'French General Staff'},
    {id:'saintmichel/1950',name:'Map of France 1:50,000',year:'c. 1950',made:1950,maker:'IGN'}
  ]},
  {id:'paris',name:'Paris',country:'France',kind:'city',gain:5,sky:true,inland:true,maps:[
    {id:'paris/cassini',name:'Cassini’s map of France',year:'after 1790',made:1791,maker:'Cassini'},
    {id:'paris/1824',name:'Around Paris 1:10,000',year:'1818–1824',made:1821,maker:'French General Staff'},
    {id:'paris/1950',name:'Map of France 1:50,000',year:'c. 1950',made:1950,maker:'IGN'}
  ]},
  {id:'giza',name:'Pyramids of Giza',country:'Egypt',kind:'country',gain:4,sky:true,inland:true,maps:[
    {id:'giza/1927',name:'Giza Pyramids and Abu Sir sheets',year:'1927',made:1927,maker:'Survey of Egypt',partial:true}
  ]},
  {id:'cairo',name:'Cairo',country:'Egypt',kind:'city',gain:3,sky:true,inland:true,maps:[
    {id:'cairo/1920',name:'General map 1:15,000',year:'1920',made:1920,maker:'Survey of Egypt',partial:true},
    {id:'cairo/1928',name:'Cairo sheet',year:'1928',made:1928,maker:'Survey of Egypt'}
  ]},
  {id:'alexandria',name:'Alexandria',country:'Egypt',kind:'city',gain:4,sky:true,maps:[
    {id:'alexandria/1908',name:'Baedeker’s plan',year:'1908',made:1908,maker:'Karl Baedeker',partial:true}
  ]},
  {id:'thebes',name:'Valley of the Kings',country:'Egypt',kind:'mountain',gain:1.5,sky:true,inland:true,maps:[
    {id:'thebes/1908',name:'Necropolis of Thebes',year:'1908',made:1908,maker:'Karl Baedeker',partial:true}
  ]},
  {id:'aswan',name:'Aswan and the First Cataract',country:'Egypt',kind:'country',gain:3,sky:true,inland:true,maps:[
    {id:'aswan/1940',name:'Aswan sheet',year:'1940',made:1940,maker:'Survey of Egypt'}
  ]},
  {id:'caura',name:'Río Caura',country:'Venezuela',kind:'country',gain:5,sky:true,inland:true,maps:[
    {id:'caura/draft',name:'Humboldt’s own draft',year:'before 1813',made:1812,maker:'Alexander von Humboldt'},
    {id:'caura/1813',name:'Fair copy for the engraver',year:'1813',made:1813,maker:'Alexander von Humboldt'}
  ]},
  {id:'mexico',name:'Valley of Mexico',country:'Mexico',kind:'mountain',gain:3,sky:true,inland:true,maps:[
    {id:'mexico/1807',name:'Humboldt’s map of the valley',year:'1804–1807',made:1807,maker:'Luis Martín, Jabbo Oltmanns, Alexander von Humboldt'}
  ]},
  {id:'quito',name:'Quito',country:'Ecuador',kind:'city',gain:1.5,sky:true,inland:true,maps:[
    {id:'quito/1875',name:'Plan by J. B. Menten',year:'1875',made:1875,maker:'J. B. Menten',partial:true}
  ]},
  {id:'vesuvius',name:'Vesuvius',country:'Italy',kind:'mountain',gain:2,sky:true,maps:[
    {id:'vesuvius/1912',name:'Baedeker’s map',year:'1912',made:1912,maker:'Karl Baedeker',partial:true}
  ]},
  {id:'berlin',name:'Berlin',country:'Germany',kind:'city',gain:3,sky:true,inland:true,maps:[
    {id:'berlin/1862',name:'Hobrecht’s building plan',year:'1862',made:1862,maker:'James Hobrecht'},
    {id:'berlin/1910',name:'Straube’s plan 1:4,000',year:'1910',made:1910,maker:'Julius Straube'},
    {id:'berlin/1928',name:'Aerial photographs',year:'1928',made:1928,maker:'City of Berlin'}
  ]},
  {id:'leipzig',name:'South of Leipzig',country:'Germany',kind:'country',gain:5,sky:true,inland:true,maps:[
    {id:'leipzig/1940',name:'Before the great pits',year:'1921–1940',made:1940,maker:'Reich survey, Saxony'},
    {id:'leipzig/1985',name:'Opencast mines',year:'1983–1985',made:1985,maker:'State survey of the GDR'}
  ]},
  {id:'troy',name:'Plain of Troy',country:'Turkey',kind:'coast',gain:4,sky:true,maps:[
    {id:'troy/1880',name:'Map of the Troad',year:'1840–1879',made:1879,maker:'Graves and Spratt, Émile Burnouf',partial:true}
  ]},
  {id:'athens',name:'Athens',country:'Greece',kind:'city',gain:2,sky:true,inland:true,maps:[
    {id:'athens/1909',name:'Baedeker’s plan 1:10,000',year:'1909',made:1909,maker:'Karl Baedeker',partial:true}
  ]}
]
// The files of a landscape and of a sheet, below public.
export const terrainFile=r=>r.sky?'regional/'+r.id+'/terrain.tif':r.id+'.tif'
export const todayFile=r=>r.sky?'regional/'+r.id+'/today.avif':r.id+'-modern.webp'
export const sheetFile=m=>m.id.includes('/')?'regional/'+m.id+'.avif':m.id+(m.partial||m.webp?'.webp':'.jpg')
export const smallFile=m=>'regional/'+(m.id.includes('/')?m.id:'small/'+m.id)+'-s.avif'
export const todaySmall=r=>'regional/small/today-'+r.id+'.avif'
// How the list and the museum of old maps can be narrowed down.
export const kinds=[['','All landscapes'],['mountain','Mountains'],['city','Cities'],['coast','Coasts and islands'],['country','Countryside']]
export const ages=[['Before 1800',0,1800],['19th century',1800,1900],['20th century',1900,2000]]
// The office rather than the person, where both are named.
export const makerOf=m=>m.maker.split(', ').at(-1)
export const byAge=(a,b)=>a.made-b.made
// Regions of the research view, by the file name of their data.
export const studyRegions={SJA:'Zealand',ALT:'Altmark',WES:'Wessex',ORK:'Orkney',FAL:'Falbygden',WDE:'Western German corridor',RUG:'Rügen'}
