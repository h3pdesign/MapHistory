// The pictures of the museums on the start page, public/start/<name>.webp: a lit room full of the best pieces, large and one behind the other, without words but for the titles on books.
//   npm install --no-save playwright && npx playwright install chromium
//   node scripts/museum-covers.mjs             draws all, or only those named, such as science
// The picture is 1600 x 1000. The large place on the start page cuts off 100 above and below, the phone 133 on each side,
// so every piece stands between 140 and 1460 across and 110 and 890 down. Art and old maps keep their own pictures.
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
let load=createRequire(import.meta.url)
try{load.resolve('playwright')}catch{load=createRequire('/')}
const {chromium}=load('playwright')

const stone='#e9e3d7'
// Each piece: what it is, where its middle stands, the height in the picture at which it stands, its own height, and the width of its plinth, whose
// middle is foot where an arm reaches out to one side. In a room with a
// table all pieces stand on that instead.
// kind and id name a model, start one of the header of the start page, animal one of the museum of biology, element one of the museum of chemistry, body the layers of its human body (only: some parts of them, on a stand), view is the angle, height and nearness from which it is seen; image is a picture with a transparent ground.
// What comes later stands in front. hang: on wires from the ceiling, top is then its lower edge; on: on the plinth of a piece before it; glow: the light it throws on the wall.
// painting fills the whole picture, at says which part is kept where it is too tall.
const rooms={
  science:{wall:['#2f5a68','#12262f'],floor:['#3c4a4e','#141c20'],plinth:stone,light:'#ffe9c4',table:true,pieces:[
    {kind:'invention',id:'telescope',view:[-30,7,1],x:345,top:808,high:560},
    {prism:true,x:800,top:800,high:390},
    {kind:'invention',id:'microscope',view:[24,7,1],x:1250,top:812,high:430}]},
  // The penny-farthing between the balloon of 1783, loom, Enigma and gramophone.
  inventions:{wall:['#a9764a','#3d2415'],floor:['#7a5434','#2c1a0f'],plinth:stone,light:'#fff0cf',pieces:[
    {kind:'invention',id:'balloon',view:[20,4,1],x:430,top:560,high:470,wide:310},
    {start:'jacquard',x:1165,top:560,high:430,wide:400},
    {start:'enigma',x:310,top:800,high:270,wide:340},
    {kind:'invention',id:'gramophone',view:[-28,10,1],x:1300,top:800,high:270,wide:380},
    {kind:'invention',id:'highwheel',view:[18,6,1],x:805,top:815,high:570,wide:620}]},
  // Two fighters of 1917 in the air, below them the Vasa between a locomotive and a racing car.
  register:{wall:['#5f8a92','#16303a'],floor:['#5d6a62','#1d2825'],plinth:stone,light:'#fff3d8',pieces:[
    {start:'air-camel',hang:true,x:400,top:310,high:215},
    {start:'air-dreidecker',hang:true,x:1225,top:320,high:215},
    {start:'rail-jupiter',x:405,top:600,high:230,wide:520},
    {start:'car-bugatti35',x:1245,top:600,high:210,wide:440},
    {kind:'ship',id:'vasa',year:1628,view:[20,7,1],x:810,top:815,high:600,wide:640}]},
  // Mont-Saint-Michel in a cloister, between a friar and a nun.
  orders:{wall:['#c2a878','#57411f'],floor:['#8f7750','#3a2a17'],plinth:stone,light:'#fff1cf',arches:[300,800,1300],pieces:[
    {habit:{habit:'#6e4c31',hood:'#6e4c31',girdle:'#e6dcc4',beard:true,hair:'#5a3d26',seed:3},view:[62,5,1],x:310,top:800,high:600,wide:270},
    {habit:{habit:'#e6dfd0',over:'#2f2b29',veil:'#2f2b29',wimple:'#f3efe7',hair:'#8a6a50',seed:2},view:[112,5,1],x:1290,top:800,high:600,wide:270},
    {image:'castles/tables/montsaintmichel.webp',x:800,top:810,high:620,wide:700}]},
  // Tyrannosaurus below the blue whale, with mammoth and human.
  biology:{wall:['#4c7a45','#12271a'],floor:['#5f5a3c','#201d11'],plinth:stone,light:'#fff3cf',pieces:[
    {animal:'bluewhale',view:[24,-4,1],hang:true,x:690,top:275,high:165},
    {animal:'mammoth',view:[30,6,1],x:400,top:590,high:330,wide:440},
    {body:['muscles'],view:[24,3,1],x:1320,top:800,high:570,wide:260},
    {animal:'trex',view:[32,4,1],x:740,top:800,high:420,wide:640}]},
  // His coronation, painted by David, behind eagle, hat and star.
  napoleon:{wall:['#2e6d4e','#0d2c1f'],floor:['#5b4a35','#1f170f'],plinth:stone,light:'#fff0c8',pieces:[
    {image:'napoleon/museum/large/coronation.avif',frame:true,x:800,top:105,high:500},
    {kind:'napoleon',id:'eagle',view:[66,6,1],x:315,top:790,high:560,wide:270},
    {kind:'napoleon',id:'star',view:[8,3,1],x:1290,top:790,high:500,wide:270},
    {kind:'napoleon',id:'hat',view:[70,8,1],x:800,top:810,high:390,wide:460}]},
  // Five gases that glow, before them gold, bismuth and sulphur.
  chemistry:{wall:['#33505f','#0c1519'],floor:['#4b5256','#14191b'],plinth:stone,light:'#dfeaff',pieces:[
    {element:'H',view:[24,8,1],glow:'#ff6ac0',x:800,top:570,high:430,wide:1180},
    {element:'N',view:[24,8,1],glow:'#a884ff',on:true,x:325,top:570,high:430},
    {element:'Ne',view:[24,8,1],glow:'#ff6a3a',on:true,x:560,top:570,high:430},
    {element:'Xe',view:[24,8,1],glow:'#6ea8ff',on:true,x:1040,top:570,high:430},
    {element:'Ar',view:[24,8,1],glow:'#b06aff',on:true,x:1275,top:570,high:430},
    {element:'Au',view:[26,12,1],x:375,top:795,high:250,wide:390},
    {element:'S',view:[26,12,1],x:1235,top:795,high:260,wide:410},
    {element:'Bi',view:[30,16,1],x:800,top:810,high:390,wide:500}]},
  // Goethe in the Campagna between Fontane and Austen, before them books of the museum.
  writers:{wall:['#3f5a4c','#14231d'],floor:['#5b4632','#20160e'],plinth:'#8a5f3c',light:'#ffedc8',table:true,pieces:[
    {image:'writers/people/fontane.webp',frame:true,x:288,top:170,high:300},
    {image:'writers/people/austen.webp',frame:true,x:1312,top:170,high:300},
    {image:'aufklaerung/large/campagna.avif',frame:true,x:800,top:95,high:490},
    {x:330,top:812,high:262,volumes:[
      {w:60,h:244,colour:'#5e2c18',label:'#3a0f0c',title:'Effi Briest',author:'Fontane'},{w:54,h:226,colour:'#1d3f58',title:'Der Stechlin',author:'Fontane',kind:'cloth'},{w:58,h:258,colour:'#23492f',label:'#5b1512',title:'Irrungen,/Wirrungen',author:'Fontane'},{w:52,h:232,colour:'#e0cfa6',title:'Reineke/Fuchs',author:'Goethe',kind:'vellum'},{w:62,h:250,colour:'#7c241c',label:'#17301f',title:'Wilhelm/Meister',author:'Goethe'}]},
    {x:800,top:822,high:200,lying:true,volumes:[{w:58,h:420,colour:'#6e3a1e',label:'#5b1512',title:'Faust'},{w:52,h:376,colour:'#22452f',label:'#57130f',title:'Italienische Reise',shift:10},{w:46,h:340,colour:'#4b1f35',label:'#1d1a18',title:'Werther',shift:-8}]},
    {x:1270,top:812,high:262,volumes:[
      {w:58,h:242,colour:'#24405e',title:'Emma',author:'Austen',kind:'cloth'},{w:62,h:258,colour:'#6a3319',label:'#5b1512',title:'Pride/and/Prejudice',author:'Austen'},{w:54,h:230,colour:'#245038',title:'Persuasion',author:'Austen',kind:'cloth'},
      {w:60,h:248,colour:'#4b1f2d',label:'#1d1a18',title:'Hamlet',author:'Shakespeare'},{w:58,h:236,colour:'#8a5a2c',label:'#23442f',title:'David/Copperfield',author:'Dickens'}]}]},
  // Joseph Wright’s painting of a lecture on the orrery, filling the picture.
  aufklaerung:{painting:'aufklaerung/large/orrery.avif',at:.15},
  // Photographs of both wars, and before them a soldier of 1916, the table model of the landing in Normandy and an aircraft of the first war in the air.
  'worldwars-museum':{wall:['#59656b','#171c1f'],floor:['#4a4a47','#171716'],plinth:stone,light:'#f4ead6',table:true,pieces:[
    {image:'worldwars/museum/chateauwood.webp',frame:true,x:355,top:190,high:270},
    {image:'worldwars/museum/coventry.webp',frame:true,x:800,top:160,high:330},
    {image:'worldwars/museum/dresden.webp',frame:true,x:1245,top:190,high:290},
    {image:'army/models/poilu.webp',x:355,top:812,high:280},
    {image:'battles/tables/dday.webp',x:800,top:826,high:215},
    {image:'aviation/planes/camel.webp',x:1240,top:806,high:190}]},
  // The space station above, the Saturn V in the middle, and around her Sputnik, the lunar module and Starship.
  spaceflight:{wall:['#2c4a78','#070d1a'],floor:['#3d4452','#0e1118'],plinth:stone,light:'#dfeaff',pieces:[
    {image:'spaceflight/iss.webp',x:370,top:520,high:330,wide:560},
    {image:'spaceflight/hubble.webp',x:1235,top:520,high:360,wide:480},
    {image:'spaceflight/apollo.webp',x:330,top:800,high:260,wide:400},
    {image:'spaceflight/curiosity.webp',x:1275,top:800,high:270,wide:400},
    {image:'spaceflight/shuttle.webp',x:800,top:822,high:700,wide:470}]},
  // The home of a metal worker in Birmingham between a Roman tenant and a family of 1960, behind them Tenochtitlan and Edo.
  // The harpsichord between the violin and the bronze bells, the sitar and the synthesiser
  instruments:{wall:['#7a4636','#24120f'],floor:['#60452f','#1c120b'],plinth:stone,light:'#ffe9c0',pieces:[
    {image:'instruments/bells.webp',x:420,top:545,high:330,wide:470},
    {image:'instruments/gamelan.webp',x:1200,top:545,high:330,wide:420},
    {image:'instruments/violin.webp',x:270,top:800,high:330,wide:230},
    {image:'instruments/minimoog.webp',x:1290,top:800,high:250,wide:400},
    {image:'instruments/harpsichord.webp',x:790,top:822,high:560,wide:600}]},
  everyday:{wall:['#56788a','#14232c'],floor:['#5a4636','#1c140d'],plinth:stone,light:'#ffeecb',pieces:[
    {image:'everyday/tenochtitlan.webp',x:400,top:545,high:330,wide:450},
    {image:'everyday/edo.webp',x:1200,top:545,high:330,wide:450},
    {image:'everyday/rome.webp',x:335,top:800,high:300,wide:420},
    {image:'everyday/flat1960.webp',x:1270,top:800,high:275,wide:440},
    {image:'everyday/birmingham.webp',x:800,top:822,high:620,wide:480}]},
  // The crown of the Empire between the sky disc of Nebra, the head of Barbarossa, a book of Gutenberg and a Trabant.
  germany:{wall:['#5b6a78','#141b22'],floor:['#5f4c3a','#1e1610'],plinth:stone,light:'#fff0d2',pieces:[
    {image:'countries/germany/large/nebra.avif',x:475,top:560,high:350,wide:330},
    {image:'countries/germany/large/barbarossa.avif',x:1130,top:560,high:430,wide:270},
    {image:'countries/germany/large/gutenberg.avif',x:315,top:790,high:255,wide:390},
    {image:'countries/germany/large/trabant.avif',x:1290,top:790,high:235,wide:400},
    {image:'countries/germany/large/crown.avif',x:800,top:790,high:520,wide:440}]},
  // Turner’s painting of the murder on the Zong between Diallo and Equiano, with books of their own words.
  slavetrade:{wall:['#46525c','#12171c'],floor:['#4a4038','#181410'],plinth:'#6b5642',light:'#f3efe4',table:true,pieces:[
    {image:'slavetrade/large/turner.avif',frame:true,x:800,top:110,high:440},
    {image:'slavetrade/diallo.webp',frame:true,x:300,top:165,high:320},
    {image:'slavetrade/equiano.webp',frame:true,x:1300,top:165,high:320},
    {x:345,top:810,high:250,volumes:[{w:62,h:246,colour:'#3b2a20',label:'#5b1512',title:'Omar/ibn Said',author:'1831'},{w:56,h:230,colour:'#24405e',title:'Baquaqua',author:'1854',kind:'cloth'},{w:58,h:238,colour:'#22452f',title:'Mary/Prince',author:'1831',kind:'cloth'}]},
    {x:800,top:815,high:165,lying:true,volumes:[{w:56,h:380,colour:'#5e2c18',label:'#3a0f0c',title:'Olaudah Equiano'},{w:48,h:336,colour:'#5b4a22',label:'#1d2a3d',title:'Ottobah Cugoano',shift:8}]},
    {x:1255,top:810,high:250,volumes:[{w:60,h:242,colour:'#4b1f2d',label:'#1d1a18',title:'Frederick/Douglass',author:'1845'},{w:54,h:228,colour:'#6b4a1f',label:'#1d2a3d',title:'Harriet/Jacobs',author:'1861'}]}]},
  // Laocoon between Victory, the krater of Euphronios, an altar from Mainz and the stone of Hegeso.
  antiquity:{wall:['#a4512f','#3a140c'],floor:['#6b4a35','#22140d'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'art/cut/large/ancient-winged-victory-of-samothrace.webp',x:480,top:570,high:455,wide:330},
    {image:'art/cut/large/euphronios-euphronios-krater.webp',x:1135,top:570,high:350,wide:330},
    {image:'countries/antiquity/large/mainz.avif',x:290,top:795,high:370,wide:300},
    {image:'countries/antiquity/large/hegeso.avif',x:1315,top:795,high:420,wide:300},
    {image:'art/cut/large/ancient-laocoon-and-his-sons.webp',x:800,top:800,high:620,wide:500}]},
  // Tutankhamun between Anubis, the gold Amun, the hippo of the Nile and the cat of Bastet.
  // The plague doctor before the iron lung, the inhaler of 1846 and a pharmacy jar.
  medicine:{wall:['#2f6a6a','#0f2428'],floor:['#5c4a38','#1f1712'],plinth:stone,light:'#fff3da',pieces:[
    {image:'countries/medicine/large/pharmacy.avif',x:440,top:560,high:380,wide:480},
    {image:'countries/medicine/large/lung.avif',x:1170,top:560,high:360,wide:460},
    {image:'countries/medicine/large/inhaler.avif',x:330,top:800,high:230,wide:380},
    {image:'countries/medicine/large/albarello.avif',x:1290,top:800,high:330,wide:230},
    {image:'countries/medicine/large/beak.avif',x:805,top:800,high:620,wide:380}]},
  egypt:{wall:['#2f5480','#0c1a30'],floor:['#7b6038','#2a1d0e'],plinth:stone,light:'#fff0c8',pieces:[
    {image:'countries/egypt/large/anubis.avif',x:500,top:570,high:430,wide:220},
    {image:'countries/egypt/large/amun.avif',x:1105,top:570,high:450,wide:200},
    {image:'countries/egypt/large/hippo.avif',x:310,top:795,high:260,wide:380},
    {image:'countries/egypt/large/cat.avif',x:1305,top:795,high:430,wide:290},
    {image:'countries/egypt/large/tut.avif',x:800,top:790,high:540,wide:430}]},
  // The scribe between the stone of Rosetta and the disc of Phaistos, in front a tablet with a complaint and an embroidered book of psalms.
  writing:{wall:['#5d4a63','#1c1424'],floor:['#6b5138','#20160e'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'countries/writing/large/rosetta.avif',x:490,top:570,high:430,wide:340},
    {image:'countries/writing/large/phaistos.avif',x:1115,top:560,high:300,wide:300},
    {image:'countries/writing/large/complaint.avif',x:290,top:795,high:380,wide:240},
    {image:'countries/writing/large/psalms.avif',x:1315,top:795,high:350,wide:300},
    {image:'countries/writing/large/scribe.avif',x:800,top:785,high:500,wide:400}]},
  // The owl of Athens between Jakob Fugger, a stone of Yap, the gold of Croesus and the double eagle of 1907.
  money:{wall:['#7c2f45','#2a0d18'],floor:['#5c4327','#1e140a'],plinth:stone,light:'#ffeec6',pieces:[
    {image:'countries/money/large/fugger.avif',frame:true,x:1160,top:130,high:390},
    {image:'countries/money/large/yap.avif',x:440,top:560,high:400,wide:400},
    {image:'countries/money/large/croesus.avif',x:320,top:800,high:250,wide:330},
    {image:'countries/money/large/eagle.avif',x:1275,top:800,high:300,wide:340},
    {image:'countries/money/large/owl.avif',x:800,top:800,high:430,wide:470}]},
  // Thor's hammer between Ra and the jar with Medusa, behind it Jupiter and Athena.
  myths:{wall:['#54407a','#1b1230'],floor:['#5f5140','#1f1812'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'countries/myths/large/jupiter.avif',x:500,top:560,high:410,wide:260},
    {image:'countries/myths/large/athena.avif',x:1110,top:560,high:440,wide:240},
    {image:'countries/myths/large/re.avif',x:300,top:795,high:420,wide:240},
    {image:'countries/myths/large/perseus.avif',x:1300,top:795,high:420,wide:290},
    {image:'countries/myths/large/hammer.avif',x:800,top:800,high:560,wide:480}]},
  // The Sun Stone between a head of the Olmecs and a bottle of the Wari, behind them the gold of Sicán.
  americas:{wall:['#1f6a62','#0a2422'],floor:['#7a5836','#281a0e'],plinth:stone,light:'#ffecc2',pieces:[
    {image:'countries/americas/large/tumi.avif',x:455,top:570,high:450,wide:230},
    {image:'countries/americas/large/sican.avif',x:1150,top:560,high:300,wide:420},
    {image:'countries/americas/large/olmechead.avif',x:285,top:795,high:350,wide:300},
    {image:'countries/americas/large/wari.avif',x:1325,top:795,high:420,wide:280},
    {image:'countries/americas/large/sunstone.avif',x:800,top:790,high:560,wide:590}]},
  // The astrolabe of a prince between the lion of incense, a lamp of a mosque, the brazier of a sultan and a cock of bronze.
  islam:{wall:['#1f6a70','#0a2230'],floor:['#7a5a36','#26180c'],plinth:stone,light:'#ffe9b8',pieces:[
    {image:'countries/islam/large/lamp.avif',x:490,top:570,high:420,wide:280},
    {image:'countries/islam/large/ewer.avif',x:1115,top:570,high:440,wide:230},
    {image:'countries/islam/large/lion.avif',x:300,top:800,high:470,wide:270},
    {image:'countries/islam/large/brazier.avif',x:1290,top:795,high:270,wide:350},
    {image:'countries/islam/large/astrolabe.avif',x:800,top:795,high:600,wide:400}]},
  // A samurai's armour between the kneeling archer and a horse of the Tang, behind them Guanyin and a dragon jar.
  chinajapan:{wall:['#8c332c','#30100f'],floor:['#5f4030','#1f120d'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'countries/chinajapan/large/guanyin.avif',x:505,top:570,high:400,wide:330},
    {image:'countries/chinajapan/large/dragonjar.avif',x:1110,top:570,high:310,wide:320},
    {image:'countries/chinajapan/large/archer.avif',x:290,top:795,high:440,wide:280},
    {image:'countries/chinajapan/large/horse.avif',x:1310,top:795,high:400,wide:400},
    {image:'countries/chinajapan/large/armour.avif',x:800,top:810,high:690,wide:300}]},
  // Aristotle between a cup of Rome, the star architect of Egypt, a healer of India and a telescope of Europe.
  cultures:{wall:['#35637f','#101f33'],floor:['#6b5138','#20160e'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'science/cut/large/charakas-book-of-the-healing-art.avif',x:480,top:560,high:330,wide:240},
    {image:'science/cut/large/reflecting-telescope.avif',x:1120,top:560,high:320,wide:250},
    {image:'science/cut/large/a-ceiling-full-of-stars-for-senenmut.avif',x:290,top:790,high:400,wide:260},
    {image:'science/cut/large/aristotle-opens-the-lyceum.avif',x:800,top:770,high:560,wide:400},
    {image:'science/cut/large/a-cup-that-changes-its-colour.avif',x:1310,top:790,high:380,wide:260}]},
  // The Sun Chariot between the Egg chair and the crown of Christian IV, behind them Absalon and the cauldron of Gundestrup.
  denmark:{wall:['#a23a3c','#3d1216'],floor:['#6b5038','#22160e'],plinth:stone,light:'#fff0d2',pieces:[
    {image:'countries/denmark/large/absalon.avif',x:470,top:560,high:400,wide:380},
    {image:'countries/denmark/large/gundestrup.avif',x:1130,top:560,high:270,wide:380},
    {image:'countries/denmark/large/eggchair.avif',x:280,top:795,high:370,wide:300},
    {image:'countries/denmark/large/crown4.avif',x:1310,top:795,high:330,wide:380},
    {image:'countries/denmark/large/sunchariot.avif',x:790,top:800,high:400,wide:680}]},
  battlefields:{wall:['#7d5a45','#2a1d1b'],floor:['#6b4a35','#22150f'],plinth:stone,light:'#fff0d2',pieces:[
    {image:'battles/tables/trafalgar.webp',x:410,top:560,high:215,wide:500},
    {image:'battles/tables/gettysburg.webp',x:1190,top:560,high:225,wide:500},
    {image:'battles/tables/austerlitz.webp',x:800,top:800,high:325,wide:720}]},
  castles:{wall:['#5d7187','#1c2733'],floor:['#5a5348','#1c1915'],plinth:stone,light:'#fff1d6',pieces:[
    {image:'castles/tables/krak.webp',x:410,top:560,high:330,wide:440},
    {image:'castles/tables/chambord.webp',x:1190,top:560,high:330,wide:440},
    {image:'castles/tables/neuschwanstein.webp',x:800,top:800,high:560,wide:660}]},
  // Ancient Rome before the Eiffel Tower, between Prague and Dresden.
  cities:{wall:['#5f6480','#1f2233'],floor:['#5a5348','#1c1915'],plinth:stone,light:'#fff1d6',pieces:[
    {image:'castles/tables/eiffeltower.webp',x:800,top:560,high:540,wide:420},
    {image:'cities/prague.webp',x:375,top:600,high:330,wide:500},
    {image:'cities/dresden.webp',x:1225,top:600,high:330,wide:500},
    {image:'cities/rome.webp',x:800,top:810,high:470,wide:740}]},
  // The lighthouse of Alexandria between Abu Simbel and Tikal.
  sites:{wall:['#b08a52','#3f2913'],floor:['#7b6038','#2a1d0e'],plinth:stone,light:'#fff2cc',pieces:[
    {image:'castles/tables/abusimbel.webp',x:390,top:580,high:380,wide:440},
    {image:'castles/tables/tikal.webp',x:1210,top:580,high:380,wide:440},
    {image:'castles/tables/pharos.webp',x:800,top:810,high:680,wide:680}]},
  // Augustus between Caesar, Septimius Severus, a shogun and Herodotus.
  rulers:{wall:['#a5493c','#3c1411'],floor:['#7c6457','#2b1c18'],plinth:stone,light:'#ffeccc',pieces:[
    {image:'lineages/cut/historians/caesar.webp',x:505,top:560,high:330,wide:240},
    {image:'lineages/cut/shoguns/yoshihide.webp',x:1120,top:560,high:285,wide:400},
    {image:'lineages/cut/rome/severus.webp',x:310,top:800,high:385,wide:390},
    {image:'lineages/cut/historians/herodotus.webp',x:1300,top:800,high:410,wide:260},
    {image:'art/cut/large/ancient-augustus-of-prima-porta.webp',x:775,foot:812,top:830,high:700,wide:320}]}
}
const named=process.argv.slice(2),{ships,classes}=JSON.parse(await readFile(new URL('../public/ships/details.json',import.meta.url),'utf8'))
const server=await createServer({server:{port:5396},logLevel:'error',optimizeDeps:{include:['three']}});await server.listen()
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function open(){
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/blank.html',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div id="host" style="width:1800px;height:1200px"></div></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'blank.html')
  return page
}
/** A model of the start page's header (src/startModelList.js) without its shadow. */
async function drawStart(id){
  const page=await open()
  const url=await page.evaluate(async id=>{
    const host=document.querySelector('#host'),{startStage}=await import('/src/startModels.js'),stage=startStage(host,{still:true})
    await stage.show(id)
    const {width:W,height:H}=stage.canvas,all=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=all.getContext('2d',{willReadFrequently:true})
    c.drawImage(stage.canvas,0,0);stage.dispose()
    const image=c.getImageData(0,0,W,H),{data}=image;let x0=W,x1=0,y0=H,y1=0
    for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>200){const x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}else if(data[i-1]+data[i-2]+data[i-3]<90)data[i]=0
    c.putImageData(image,0,0)
    const cut=Object.assign(document.createElement('canvas'),{width:x1-x0+1,height:y1-y0+1});cut.getContext('2d').drawImage(all,-x0,-y0)
    return cut.toDataURL()
  },id)
  await page.close()
  return url
}
/** A model cut out along its edges, with its stand. */
async function draw(piece){
  if(piece.start)return drawStart(piece.start)
  const page=await open(),ship=piece.kind==='ship'&&ships[piece.id],spec=ship&&(ship.model||classes[ship.as].model)
  const url=await page.evaluate(async({piece:{kind,id,year,habit,animal,element,body,only,view},spec})=>{
    const host=document.querySelector('#host'),W=1800,H=1200,{shipStage}=await import('/src/shipStage.js'),{planeStage}=await import('/src/planeStage.js')
    const build={invention:async()=>(await import('/src/inventions/index.js')).buildInvention(id),train:async()=>(await import('/src/trains/build.js')).buildTrain(id),plane:async()=>(await import('/src/earlyPlaneModel.js')).buildEarlyPlane(id),napoleon:async()=>(await import('/src/napoleonMuseum/models.js')).buildObject(id)}[kind]
    const model=habit?(await import('/scripts/museumCovers/habits.js')).buildHabit(habit):build&&await build(),beast=animal&&(await import('/src/biology/animalStage.js')).animalStage(host,{id:animal,still:true,ground:false}),sample=element&&(await import('/src/chemistry/elementStage.js')).elementStage(host,{sign:element,still:true}),person=body&&(await import('/src/biology/body.js')).bodyStage(host,{still:true,only})
    await person?.show(body)
    const stage=sample?{canvas:sample.canvas,view(...way){sample.view(...way);sample.paint(.2)},dispose:sample.dispose}:person?{canvas:person.canvas,view(...way){person.view(...way);person.paint()},dispose:person.dispose}:beast?{canvas:beast.canvas,view(angle,height){beast.view(angle,height);beast.paint(.7)},dispose:beast.dispose}:spec?shipStage(host,spec,{still:true,year}):planeStage(host,model,{still:true,year})
    await new Promise(done=>setTimeout(done,300))
    stage.view(...view)
    await new Promise(done=>setTimeout(done,900))
    const all=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=all.getContext('2d',{willReadFrequently:true})
    c.drawImage(stage.canvas,0,0,W,H);stage.dispose()
    // The model has a shadow of its own on the table, which is half transparent. The room gives it another one.
    const image=c.getImageData(0,0,W,H),{data}=image;let x0=W,x1=0,y0=H,y1=0
    for(let i=3,p=0;i<data.length;i+=4,p++)if(data[i]>150){const x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}else if(data[i]<75&&data[i-1]+data[i-2]+data[i-3]<60)data[i]=0
    c.putImageData(image,0,0)
    const cut=Object.assign(document.createElement('canvas'),{width:x1-x0+1,height:y1-y0+1});cut.getContext('2d').drawImage(all,-x0,-y0)
    if(only){
      // The great vessels are cut below the heart, where a stand of brass begins.
      const w=cut.width,h=cut.height*.6|0,foot=h*.3,out=Object.assign(document.createElement('canvas'),{width:w,height:h+foot}),d=out.getContext('2d'),g=d.createLinearGradient(w*.36,0,w*.64,0);g.addColorStop(0,'#5d4316');g.addColorStop(.35,'#f0d58c');g.addColorStop(1,'#4c3510')
      d.fillStyle=g;d.fillRect(w*.485,h*.6,w*.03,h*.62);d.beginPath();d.ellipse(w/2,h+foot*.86,w*.2,foot*.13,0,0,7);d.fill();d.drawImage(cut,0,0,w,h,0,0,w,h);return out.toDataURL()
    }
    return cut.toDataURL()
  },{piece,spec})
  await page.close()
  return url
}
const paint=await open()
for(const [name,room] of Object.entries(rooms)){
  if(named.length&&!named.includes(name))continue
  const pieces=await Promise.all((room.pieces||[]).map(async p=>({...p,url:p.image?'/'+p.image:p.prism||p.volumes?null:await draw(p)})))
  const url=await paint.evaluate(async room=>(await import('/scripts/museumCovers/room.js')).paintRoom(room),{...room,pieces})
  await writeFile(new URL(`../public/start/${name}.webp`,import.meta.url),Buffer.from(url.split(',')[1],'base64'))
  console.log(name,Math.round(url.length*.75/1024)+' KB')
}
await browser.close();await server.close()
