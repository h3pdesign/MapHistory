// The pictures of the museums on the start page, public/start/<name>.webp: a calm lit room with a few pieces on plinths, without words but for the titles on books.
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
// kind and id name a model, animal one of the museum of biology, element one of the museum of chemistry, body the layers of its human body (only: some parts of them, on a stand), view is the angle, height and nearness from which it is seen; image is a picture with a transparent ground.
const rooms={
  science:{wall:['#2f5a68','#12262f'],floor:['#3c4a4e','#141c20'],plinth:stone,light:'#ffe9c4',table:true,pieces:[
    {kind:'invention',id:'telescope',view:[-30,7,1],x:345,top:808,high:560},
    {prism:true,x:800,top:800,high:390},
    {kind:'invention',id:'microscope',view:[24,7,1],x:1250,top:812,high:430}]},
  inventions:{wall:['#a9764a','#4b2d1b'],floor:['#7a5434','#2c1a0f'],plinth:stone,light:'#fff0cf',table:true,pieces:[
    {kind:'invention',id:'press',view:[24,7,1],x:318,top:800,high:385},
    {kind:'invention',id:'highwheel',view:[14,6,1],x:806,top:826,high:520},
    {kind:'invention',id:'gramophone',view:[-22,8,1],x:1292,top:806,high:270}]},
  register:{wall:['#6f8f86','#26403c'],floor:['#5d6a62','#1d2825'],plinth:stone,light:'#fff3d8',table:true,pieces:[
    {kind:'train',id:'rail-adler',view:[24,8,1],x:310,top:800,high:205},
    {kind:'ship',id:'constitution',year:1812,view:[20,7,1],x:812,top:828,high:500},
    {kind:'plane',id:'fokkerd7',year:1918,view:[32,10,1],x:1300,top:806,high:275}]},
  orders:{wall:['#c2a878','#6b5232'],floor:['#8f7750','#3a2a17'],plinth:stone,light:'#fff1cf',arches:true,table:true,pieces:[
    {habit:{habit:'#3b3633',over:'#312d2a',hood:'#3b3633',hair:'#4b3020'},view:[62,5,1],x:345,top:806,high:590},
    {habit:{habit:'#e6dfd0',over:'#2f2b29',veil:'#2f2b29',wimple:'#f3efe7',hair:'#8a6a50',seed:2},view:[90,5,1],x:800,top:824,high:620},
    {habit:{habit:'#6e4c31',hood:'#6e4c31',girdle:'#e6dcc4',beard:true,hair:'#5a3d26',seed:3},view:[118,5,1],x:1255,top:806,high:590}]},
  biology:{wall:['#4c7a45','#1b3420'],floor:['#5f5a3c','#201d11'],plinth:stone,light:'#fff3cf',table:true,pieces:[
    {animal:'mammoth',view:[30,6,1],x:365,top:812,high:400},
    {body:['muscles'],view:[24,3,1],x:838,top:830,high:690},
    {body:['blood'],only:['heart','coronary','aorta','lungarteries','lungveins','cava'],view:[14,6,1],x:1245,top:812,high:440}]},
  napoleon:{wall:['#2e6d4e','#0d2c1f'],floor:['#5b4a35','#1f170f'],plinth:stone,light:'#fff0c8',table:true,pieces:[
    {kind:'napoleon',id:'eagle',view:[66,6,1],x:355,top:808,high:560},
    {kind:'napoleon',id:'hat',view:[70,8,1],x:815,top:828,high:500},
    {kind:'napoleon',id:'star',view:[8,3,1],x:1262,top:808,high:540}]},
  chemistry:{wall:['#4a6472','#182328'],floor:['#5b5f60','#1b2022'],plinth:stone,light:'#f2f6ff',table:true,pieces:[
    {element:'Ne',view:[24,8,1],x:330,top:806,high:600},
    {element:'Bi',view:[30,16,1],x:812,top:828,high:430},
    {element:'Br',view:[20,8,1],x:1275,top:806,high:470}]},
  // Theodor Fontane between Goethe and Austen, before them their books.
  writers:{wall:['#3f5a4c','#14231d'],floor:['#5b4632','#20160e'],plinth:'#8a5f3c',light:'#ffedc8',table:true,pieces:[
    {image:'writers/people/goethe.webp',frame:true,x:352,top:215,high:265},
    {image:'writers/people/fontane.webp',frame:true,x:800,top:160,high:400},
    {image:'writers/people/austen.webp',frame:true,x:1248,top:215,high:265},
    {x:372,top:806,high:225,volumes:[
      {w:56,h:222,colour:'#6e3a1e',label:'#5b1512',title:'Faust',author:'Goethe'},{w:46,h:204,colour:'#e0cfa6',title:'Reineke/Fuchs',author:'Goethe',kind:'vellum'},{w:52,h:216,colour:'#7c241c',label:'#17301f',title:'Wilhelm/Meister',author:'Goethe'},
      {w:44,h:198,colour:'#22452f',label:'#57130f',title:'Werther',author:'Goethe'},{w:54,h:210,colour:'#5a3a1f',label:'#1d2a3d',title:'West-/östlicher/Divan',author:'Goethe'}]},
    {x:800,top:810,high:150,lying:true,volumes:[{w:52,h:330,colour:'#5e2c18',label:'#3a0f0c',title:'Effi Briest'},{w:44,h:300,colour:'#1d3f58',title:'Der Stechlin',kind:'cloth',shift:8},{w:40,h:272,colour:'#23492f',label:'#5b1512',title:'Irrungen, Wirrungen',shift:-7}]},
    {x:1228,top:806,high:225,volumes:[
      {w:50,h:208,colour:'#24405e',title:'Emma',author:'Austen',kind:'cloth'},{w:54,h:220,colour:'#6a3319',label:'#5b1512',title:'Pride/and/Prejudice',author:'Austen'},{w:46,h:200,colour:'#245038',title:'Persuasion',author:'Austen',kind:'cloth'},
      {w:52,h:214,colour:'#4b1f2d',label:'#1d1a18',title:'Mansfield/Park',author:'Austen'},{w:50,h:204,colour:'#8a5a2c',label:'#23442f',title:'Sense and/Sensibility',author:'Austen'}]}]},
  // Schiller between Voltaire and Lessing, before them the books of the Encyclopédie.
  aufklaerung:{wall:['#4f5a86','#1b2040'],floor:['#5e4a38','#20170f'],plinth:'#8a6a44',light:'#ffe7b4',table:true,pieces:[
    {image:'art/people/voltaire.webp',frame:true,x:352,top:215,high:265},
    {image:'aufklaerung/schiller-graff.webp',frame:true,x:800,top:160,high:400},
    {image:'art/people/lessing.webp',frame:true,x:1248,top:215,high:265},
    {x:384,top:806,high:222,volumes:['I','II','III','IV','V','VI'].map(tome=>({w:50,h:220,colour:'#6b3a22',label:'#5b1512',title:'Encyclo-/pédie',author:'Tome '+tome}))},
    {x:812,top:810,high:150,lying:true,volumes:[{w:50,h:326,colour:'#6a2428',label:'#17301f',title:'Don Karlos'},{w:42,h:296,colour:'#243f58',label:'#5b1512',title:'Die Räuber',shift:7},{w:38,h:270,colour:'#7a6030',label:'#33271f',title:'Wallenstein',shift:-8}]},
    {x:1226,top:806,high:222,volumes:[
      {w:50,h:206,colour:'#24503a',label:'#5b1512',title:'Laokoon',author:'Lessing'},{w:54,h:220,colour:'#4b1f35',label:'#1d1a18',title:'Nathan/der Weise',author:'Lessing'},{w:46,h:200,colour:'#e0cfa6',title:'Emilia/Galotti',author:'Lessing',kind:'vellum'},
      {w:52,h:214,colour:'#6b4a1f',label:'#1d2a3d',title:'Minna von/Barnhelm',author:'Lessing'},{w:46,h:202,colour:'#7c241c',label:'#17301f',title:'Miß Sara/Sampson',author:'Lessing'}]}]},
  // Photographs of both wars, and before them a soldier of 1916, the table model of the landing in Normandy and an aircraft of the first war in the air.
  'worldwars-museum':{wall:['#59656b','#171c1f'],floor:['#4a4a47','#171716'],plinth:stone,light:'#f4ead6',table:true,pieces:[
    {image:'worldwars/museum/chateauwood.webp',frame:true,x:355,top:190,high:270},
    {image:'worldwars/museum/coventry.webp',frame:true,x:800,top:160,high:330},
    {image:'worldwars/museum/dresden.webp',frame:true,x:1245,top:190,high:290},
    {image:'army/models/poilu.webp',x:355,top:812,high:280},
    {image:'battles/tables/dday.webp',x:800,top:826,high:215},
    {image:'aviation/planes/camel.webp',x:1240,top:806,high:190}]},
  // Otto III, the parliament of 1848 and the open Wall, and before them the palace of Goslar, Cologne Cathedral and the Reichstag.
  germany:{wall:['#5d6b62','#1a211e'],floor:['#5f4c3a','#1e1610'],plinth:stone,light:'#fff0d2',table:true,pieces:[
    {image:'countries/germany/ottoiii.webp',frame:true,x:352,top:200,high:290},
    {image:'countries/germany/paulskirche.webp',frame:true,x:780,top:185,high:285},
    {image:'countries/germany/wallopen.webp',frame:true,x:1260,top:200,high:270},
    {image:'castles/tables/kaiserpfalz.webp',x:372,top:816,high:260},
    {image:'castles/tables/koelnerdom.webp',x:800,top:826,high:330},
    {image:'castles/tables/reichstag.webp',x:1235,top:816,high:260}]},
  // The homes of a Roman tenant, a metal worker in Birmingham and a family of 1960.
  everyday:{wall:['#a8703f','#2b1c12'],floor:['#5a3f2a','#1c130c'],plinth:'#6b4a30',light:'#ffe2b3',table:true,pieces:[
    {image:'everyday/rome.webp',x:300,top:815,high:335},
    {image:'everyday/birmingham.webp',x:800,top:835,high:570},
    {image:'everyday/flat1960.webp',x:1305,top:815,high:300}]},
  // Three who were enslaved and told of it: Diallo, Equiano, Jacobs, with books of their own words.
  slavetrade:{wall:['#46525c','#12171c'],floor:['#4a4038','#181410'],plinth:'#6b5642',light:'#f3efe4',table:true,pieces:[
    {image:'slavetrade/diallo.webp',frame:true,x:352,top:215,high:265},
    {image:'slavetrade/equiano.webp',frame:true,x:800,top:160,high:400},
    {image:'slavetrade/jacobs.webp',frame:true,x:1248,top:215,high:265},
    {x:372,top:806,high:225,volumes:[{w:56,h:222,colour:'#3b2a20',label:'#5b1512',title:'Omar/ibn Said',author:'1831'},{w:50,h:208,colour:'#24405e',title:'Baquaqua',author:'1854',kind:'cloth'}]},
    {x:800,top:810,high:150,lying:true,volumes:[{w:52,h:330,colour:'#5e2c18',label:'#3a0f0c',title:'Olaudah Equiano'},{w:42,h:290,colour:'#22452f',title:'Mary Prince',kind:'cloth',shift:8}]},
    {x:1240,top:806,high:225,volumes:[{w:54,h:216,colour:'#4b1f2d',label:'#1d1a18',title:'Frederick/Douglass',author:'1845'},{w:48,h:204,colour:'#6b4a1f',label:'#1d2a3d',title:'Harriet/Jacobs',author:'1861'}]}]},
  // The flag from heaven between Christian IV and an evening at Skagen, before them Haithabu, Kronborg and the redoubts of Dybbøl.
  // Augustus and Hegeso, and between them the altar that the guide to inscriptions explains.
  antiquity:{wall:['#a4512f','#43180f'],floor:['#6b4a35','#22140d'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'art/cut/large/ancient-augustus-of-prima-porta.webp',x:360,top:735,high:570,wide:270},
    {image:'countries/antiquity/large/mainz.avif',x:800,top:790,high:470,wide:390},
    {image:'countries/antiquity/large/hegeso.avif',x:1245,top:735,high:490,wide:350}]},
  // Djoser's precinct between the hippo of the Nile and a god of Thebes, before a wall of desert red.
  egypt:{wall:['#b5783a','#46250f'],floor:['#7b6038','#2a1d0e'],plinth:stone,light:'#fff0c8',pieces:[
    {image:'countries/egypt/large/hippo.avif',x:330,top:735,high:230,wide:300},
    {image:'castles/tables/saqqara.webp',x:800,top:800,high:520,wide:640},
    {image:'countries/egypt/large/amun.avif',x:1290,top:735,high:480,wide:230}]},
  // Aristotle between a cup of Rome, the star architect of Egypt, a healer of India and a telescope of Europe.
  cultures:{wall:['#35637f','#101f33'],floor:['#6b5138','#20160e'],plinth:stone,light:'#ffeccb',pieces:[
    {image:'science/cut/large/charakas-book-of-the-healing-art.avif',x:480,top:560,high:330,wide:240},
    {image:'science/cut/large/reflecting-telescope.avif',x:1120,top:560,high:320,wide:250},
    {image:'science/cut/large/a-ceiling-full-of-stars-for-senenmut.avif',x:290,top:790,high:400,wide:260},
    {image:'science/cut/large/aristotle-opens-the-lyceum.avif',x:800,top:770,high:560,wide:400},
    {image:'science/cut/large/a-cup-that-changes-its-colour.avif',x:1310,top:790,high:380,wide:260}]},
  denmark:{wall:['#a23a3c','#3d1216'],floor:['#6b5038','#22160e'],plinth:stone,light:'#fff0d2',table:true,pieces:[
    {image:'countries/denmark/christian4.webp',frame:true,x:330,top:170,high:300},
    {image:'countries/denmark/dannebrog.webp',frame:true,x:760,top:150,high:340},
    {image:'countries/denmark/skagen.webp',frame:true,x:1235,top:190,high:250},
    {image:'castles/tables/haithabu.webp',x:360,top:812,high:250},
    {image:'castles/tables/kronborg.webp',x:800,top:830,high:270},
    {image:'castles/tables/dybbol.webp',x:1240,top:812,high:250}]},
  battlefields:{wall:['#7d5a45','#2a1d1b'],floor:['#6b4a35','#22150f'],plinth:stone,light:'#fff0d2',pieces:[
    {image:'battles/tables/trafalgar.webp',x:410,top:560,high:215,wide:500},
    {image:'battles/tables/gettysburg.webp',x:1190,top:560,high:225,wide:500},
    {image:'battles/tables/austerlitz.webp',x:800,top:800,high:325,wide:720}]},
  castles:{wall:['#5d7187','#1c2733'],floor:['#5a5348','#1c1915'],plinth:stone,light:'#fff1d6',pieces:[
    {image:'castles/tables/krak.webp',x:410,top:560,high:330,wide:440},
    {image:'castles/tables/chambord.webp',x:1190,top:560,high:330,wide:440},
    {image:'castles/tables/neuschwanstein.webp',x:800,top:800,high:560,wide:660}]},
  cities:{wall:['#5f6480','#1f2233'],floor:['#5a5348','#1c1915'],plinth:stone,light:'#fff1d6',pieces:[
    {image:'cities/rome.webp',x:410,top:560,high:300,wide:500},
    {image:'cities/vienna-1913.avif',x:1190,top:560,high:300,wide:500},
    {image:'cities/paris-2026.avif',x:800,top:800,high:440,wide:720}]},
  sites:{wall:['#b08a52','#4d3319'],floor:['#7b6038','#2a1d0e'],plinth:stone,light:'#fff2cc',pieces:[
    {image:'castles/tables/tikal.webp',x:410,top:560,high:330,wide:440},
    {image:'castles/tables/haithabu.webp',x:1190,top:560,high:330,wide:440},
    {image:'castles/tables/giza.webp',x:800,top:800,high:560,wide:660}]},
  rulers:{wall:['#a5493c','#4a1a17'],floor:['#7c6457','#2b1c18'],plinth:stone,light:'#ffeccc',pieces:[
    {image:'lineages/shoguns/yoshimitsu.webp',scroll:true,x:1272,top:0,high:325,wide:0},
    {image:'lineages/cut/rome/severus.webp',x:322,top:690,high:330,wide:372},
    {image:'art/cut/large/ancient-augustus-of-prima-porta.webp',x:640,foot:682,top:820,high:680,wide:290},
    {image:'lineages/cut/historians/herodotus.webp',x:968,top:690,high:370,wide:250}]}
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
/** A model cut out along its edges, with its stand. */
async function draw(piece){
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
  const pieces=await Promise.all(room.pieces.map(async p=>({...p,url:p.image?'/'+p.image:p.prism||p.volumes?null:await draw(p)})))
  const url=await paint.evaluate(async room=>(await import('/scripts/museumCovers/room.js')).paintRoom(room),{...room,pieces})
  await writeFile(new URL(`../public/start/${name}.webp`,import.meta.url),Buffer.from(url.split(',')[1],'base64'))
  console.log(name,Math.round(url.length*.75/1024)+' KB')
}
await browser.close();await server.close()
