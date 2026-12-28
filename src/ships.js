import {geoDistance,geoInterpolate} from 'd3-geo'
import {edges,SHEET,SEA,airship,balloon,bathyscaphe,bismarck,boat,britishShip,canoe,capsule,dhow,dinghy,doubleCanoe,egyptian,galley,junk,longship,marks,near,plane,raft,reed,sailing,sketch,solid,steamer,submarine,walker,warship} from './shipArt.js'
import {shipStyle} from './shipSize.js'

// The vessels of the expeditions, drawn like the real ones where their look is known, otherwise like the type of their
// time. docs/expeditions.md#ships tells which is which.
const RED='#c1272d',portugal=marks.christ,spain=marks.cross(RED)
const flags={
  castile:[['#c1272d','#f3ead4'],{upright:true}],burgundy:[['#f7f3e6','#f7f3e6','#f7f3e6'],{saltire:RED}],portugal:[['#fff','#fff','#fff'],{cross:RED}],
  england:[['#fff','#fff','#fff'],{cross:RED}],france:[['#f4f0e2','#f4f0e2']],tricolore:[['#23408e','#fff','#d0312d'],{upright:true}],
  dutch:[['#d9682b','#fff','#23408e']],holland:[['#ae1c28','#fff','#21468b']],navy:[['#fff','#fff','#fff'],{cross:RED}],red:[['#c8202f','#c8202f']],
  russia:[['#fff','#fff','#fff'],{cross:'#2b4b9b'}],trade:[['#fff','#2b4b9b','#d0312d']],austria:[['#c8202f','#fff','#c8202f']],usa:[['#b22234','#fff','#b22234','#fff','#b22234'],{canton:'#2b3a6b'}],
  norway:[['#c8202f','#c8202f','#c8202f'],{cross:'#28407c'}],sweden:[['#1f5fa8','#1f5fa8','#1f5fa8'],{cross:'#f2c230'}],denmark:[['#c8202f','#c8202f','#c8202f'],{cross:'#fff'}],
  germany:[['#222','#fff','#c8202f']],belgium:[['#222','#f2c230','#c8202f'],{upright:true}],argentina:[['#74acdf','#fff','#74acdf']],japan:[['#fff','#d0312d','#fff']],
  federal:[['#222','#c8202f','#f2c230']],venice:[['#a3242b','#e0b545','#a3242b']],genoa:[['#fff','#fff','#fff'],{cross:RED}],ottoman:[['#b3242b','#3f7a4a','#b3242b']],poland:[['#fff','#d0312d']],canada:[['#c8202f','#c8202f']]
}

// Rigs. Masts are listed from stern to bow.
const lateens=(...tops)=>tops.map(([x,top,wide])=>({x,top,wide,lateen:true}))
const carrack=({mark=null,colour='#7a4a26',sign=flags.castile,bands=[[4,3,'#2a1a10'],[14,3,'#2a1a10']],tall=8,top=true,tint}={})=>sailing({build:'carrack',hull:{colour,bands},mark,colour:tint,jibs:0,sprit:[196,70],top:sign,
  masts:[{x:44,top:44,wide:44,lateen:true,mark:null},{x:94,top:tall,wide:66,square:top?2:1,nest:24,pole:12,belly:11},{x:146,top:34,wide:44,square:1,pole:10}]})
const galleon=({mark=null,colour='#80502a',bands=[[3,4,'#c8a23c'],[11,3,'#8f2a20']],sign,ports=7,hull={},build='galleon',tint}={})=>sailing({build,hull:{colour,bands,ports:ports&&{down:20,n:ports,size:4.6},...hull},mark,colour:tint,jibs:0,sprit:[198,84],flag:sign,top:sign,
  masts:[{x:36,top:34,wide:40,lateen:true,mark:null},{x:84,top:4,wide:62,square:3,nest:44},{x:138,top:16,wide:50,square:2,nest:36}]})
// Ships of the 18th and 19th centuries with three masts. The last mast of a bark has no square sails.
const full=({colour='#9a6a35',bands=[[1,5,'#2a1d14']],ports,sign,build='bark',mizzen=2,clear=44,n=3,funnels,top,hull={},tall=0,tint,jibs=3,mast})=>sailing({build,hull:{colour,bands,ports,...hull},funnels,colour:tint,jibs,flag:sign,top,masts:[
  mizzen?{x:42,top:24+tall,wide:36,gaff:true,square:mizzen,clear,wood:mast}:{x:42,top:28+tall,wide:40,gaff:true,topsail:true,wood:mast},{x:88,top:4+tall,wide:54,square:n,wood:mast},{x:136,top:12+tall,wide:48,square:n,wood:mast}]})
const warship3=({colour='#22201f',stripe='#e9dfc4',sign,...rest})=>full({colour,bands:[[6,8,stripe]],ports:{down:10,n:11,size:4.6},sign,...rest})
const twoMasts=({colour='#22201f',bands=[[5,6,'#e9dfc4']],sign,schooner,ports,hull={},...rest})=>sailing({build:'bark',hull:{colour,bands,ports,...hull},flag:sign,jibs:2,...rest,masts:schooner?
  [{x:74,top:18,wide:48,gaff:true,topsail:true},{x:128,top:14,wide:46,gaff:true,topsail:true}]:[{x:66,top:12,wide:52,gaff:true,square:3,clear:30},{x:126,top:12,wide:52,square:3}]})
// Barquentines carry square sails on the foremast alone, schooners with three masts on none.
const three=({colour='#1f2226',bands=[],sign,square=3,funnels,build='bark',hull={},tint,mast,extra,before})=>sailing({build,hull:{colour,bands,...hull},funnels,flag:sign,colour:tint,jibs:2,extra,before,masts:[
  {x:42,top:24,wide:34,gaff:true,topsail:true,wood:mast},{x:88,top:12,wide:42,gaff:true,topsail:true,wood:mast},square?{x:136,top:10,wide:48,square,wood:mast}:{x:136,top:14,wide:42,gaff:true,topsail:true,wood:mast}]})
const stack=(x,colour,h=30)=>[{x,colour,h,w:10}]
const windmill=(c,deck)=>{
  const [x,y]=[62,deck(62)]
  c.strokeStyle='#e9e4d6';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-26);c.stroke()
  for(let i=0;i<4;i++){c.save();c.translate(x,y-28);c.rotate(.5+i*Math.PI/2);c.fillStyle='#f4efe2';c.strokeStyle='#2a1c12';c.lineWidth=1;c.beginPath();c.rect(1,-3,16,6);c.fill();c.stroke();c.restore()}
}
const small=(colour,masts,sign,more={})=>sailing({build:'small',hull:{colour,...more.hull},sprit:more.sprit===undefined?[176,108]:more.sprit,jibs:more.jibs??1,masts,flag:sign,extra:more.extra,mark:more.mark,top:more.top})
// For src/shipFinds.js, which gives ships without a journey the same hulls and rigs.
export const rigs={flags,lateens,carrack,galleon,full,twoMasts}

export const vessels={
  egyptian:['Egyptian seagoing ship','Ägyptisches Seeschiff',egyptian],
  trader:['Ancient merchant ship','Antikes Handelsschiff',sailing({build:'round',hull:{colour:'#8b5a2c',bands:[[3,4,'#c79a4a']]},sprit:null,masts:[{x:94,top:18,wide:92,square:1,belly:13,pole:12},{x:152,top:62,wide:28,square:1,pole:8,rake:-12}]})],
  phoenician:['Phoenician ship','Phönizisches Schiff',galley({colour:'#6d3f20',horse:true,eye:true,sail:'#f0e0c0',mark:marks.stripes('#7b2d5b')})],
  corbita:['Roman merchant ship','Römisches Handelsschiff',sailing({build:'round',hull:{colour:'#7a4522',bands:[[3,4,'#a02a1f'],[11,3,'#d9b765']]},sprit:null,masts:[{x:92,top:14,wide:98,square:1,belly:14,pole:14},{x:156,top:58,wide:32,square:1,pole:8,rake:-14}]})],
  liburnian:['Roman war galley','Römische Kriegsgaleere',galley({colour:'#6a3a20',stripe:'#d9b765',eye:true,sail:'#c65a45'})],
  trireme:['Greek war galley','Griechische Kriegsgaleere',galley({colour:'#5c371d',eye:true,banks:3})],
  sewn:['Sewn ship of the Indian Ocean','Genähtes Schiff des Indischen Ozeans',dhow({masts:[[100,18,120]],colour:'#8a5b32'})],
  dhow:['Arab dhow','Arabische Dau',dhow()],
  embassy:['Japanese embassy ship','Japanisches Gesandtschaftsschiff',junk({masts:[[64,30,54],[138,40,50]],colour:'#b23a2a',tint:'#dcc48d',eye:false,flag:null})],
  redseal:['Japanese red-seal ship','Japanisches Rotsiegelschiff',junk({masts:[[44,48,38],[94,18,60],[146,40,44]],colour:'#6a4426',tint:'#e6d3a4',eye:false,flag:[['#fff','#d0312d','#fff']]})],
  bezaisen:['Japanese coastal trader','Japanisches Küstenschiff',sailing({build:'round',hull:{colour:'#b98a52',bands:[[3,5,'#6d4a26']]},sprit:null,masts:[{x:84,top:22,wide:74,square:1,belly:12}]})],
  junk:['Chinese junk','Chinesische Dschunke',junk()],
  treasure:['Treasure ship of Zheng He','Schatzschiff des Zheng He',junk({masts:[[24,46,30],[56,28,42],[98,6,58],[136,20,46],[168,42,32]],colour:'#8a4a24',tint:'#c4472f',flag:[['#f0c23b','#d9352b']]})],
  longship:['Viking longship','Wikinger-Langschiff',longship({beast:true,shields:true,mark:marks.stripes('#b3382a')})],
  knarr:['Norse cargo ship (knarr)','Nordisches Frachtschiff (Knorr)',longship({colour:'#8d6236',wide:.86,sail:'#e9d7b0'})],
  rusboat:['River boat of the Rus','Flussboot der Rus',longship({shields:true,wide:.78,colour:'#8a5a30',sail:'#e8dcc0'})],
  round:['Mediterranean merchant ship','Handelsschiff des Mittelmeers',sailing({build:'round',hull:{colour:'#855329',bands:[[4,3,'#3a2616'],[12,3,'#3a2616']]},sprit:null,top:flags.genoa,masts:lateens([62,30,74],[128,12,104])})],
  caravel:['Portuguese caravel','Portugiesische Karavelle',sailing({build:'caravel',hull:{colour:'#80502a',bands:[[4,3,'#2a1a10']]},sprit:null,mark:portugal,top:flags.portugal,masts:lateens([52,40,54],[118,10,108])})],
  roundcaravel:['Portuguese caravel with square sails','Portugiesische Karavelle mit Rahsegeln',sailing({build:'caravel',hull:{colour:'#7a4a26',bands:[[4,3,'#2a1a10']]},mark:portugal,top:flags.portugal,jibs:0,sprit:[194,82],masts:[...lateens([40,46,40],[86,14,72]),{x:142,top:22,wide:56,square:2}]})],
  santamaria:['Santa María','Santa María',carrack({mark:spain})],
  nina:['Niña','Niña',sailing({build:'caravel',hull:{colour:'#6f4323',bands:[[4,3,'#1f140c'],[12,2.5,'#1f140c']]},mark:spain,top:flags.castile,jibs:0,sprit:[196,84],masts:[{x:36,top:54,wide:34,lateen:true,mark:null},{x:86,top:12,wide:62,square:1,pole:18},{x:144,top:32,wide:46,square:1}]})],
  carrack:['Carrack','Karacke',carrack()],
  nau:['Portuguese carrack','Portugiesische Karacke',carrack({mark:portugal,sign:flags.portugal,colour:'#6d4122'})],
  saogabriel:['São Gabriel','São Gabriel',carrack({mark:portugal,sign:flags.portugal,colour:'#8a5429',bands:[[4,3,'#3a2414'],[13,4,'#c8a23c']]})],
  matthew:['Matthew','Matthew',sailing({build:'caravel',hull:{colour:'#94602f',bands:[[4,3,'#3a2414'],[12,3,'#3a2414']]},top:flags.england,jibs:0,sprit:[196,84],masts:[{x:38,top:50,wide:36,lateen:true},{x:88,top:10,wide:62,square:2,nest:30},{x:146,top:36,wide:44,square:1}]})],
  victoria:['Victoria','Victoria',carrack({colour:'#3a2a20',bands:[[4,3,'#8f6a3a'],[13,3,'#8f6a3a']],mark:spain,sign:flags.burgundy})],
  dauphine:['La Dauphine','La Dauphine',carrack({sign:[['#2b4b9b','#2b4b9b']],colour:'#7f4f29'})],
  englishcarrack:['English ship of the 16th century','Englisches Schiff des 16. Jahrhunderts',carrack({sign:flags.england,colour:'#77491f',bands:[[4,3,'#1f5a3a'],[10,3,'#f0ead8']]})],
  galleon:['Spanish galleon','Spanische Galeone',galleon({mark:spain,sign:flags.burgundy,colour:'#6d4222'})],
  goldenhind:['Golden Hind','Golden Hind',galleon({sign:flags.england,colour:'#8a5a30',bands:[[2,5,'#c8302a'],[7,5,'#e8bf45'],[14,2,'#2a1a10']]})],
  vasa:['Vasa','Vasa',galleon({hull:{...edges.vasa,ports:[{down:10.5,n:12,size:4},{down:18.5,n:12,size:4}]},sign:flags.sweden,colour:'#7a4526',bands:[[2,7,'#b5322c'],[9,2,'#e0b545'],[12,3,'#b5322c']]})],
  bautista:['San Juan Bautista','San Juan Bautista',galleon({sign:flags.burgundy,colour:'#5f3a20',bands:[[2,4,'#d6a03a'],[8,4,'#8f2a20']]})],
  gabriel:['Gabriel','Gabriel',small('#7a4a26',[{x:78,top:34,wide:50,lateen:true},{x:122,top:24,wide:52,square:2}],flags.england,{jibs:0})],
  halvemaen:['Halve Maen','Halve Maen',galleon({hull:edges.dutch,sign:flags.dutch,colour:'#a8743a',bands:[[2,5,'#2f7a4a'],[7,4,'#e8bf45'],[12,4,'#c8302a']],ports:4})],
  dutchship:['Dutch sailing ship','Niederländisches Segelschiff',galleon({hull:edges.dutch,sign:flags.holland,colour:'#96652f',bands:[[2,5,'#2f6a45'],[8,3,'#e0b545']],ports:5})],
  indiaman:['Dutch East Indiaman','Niederländischer Ostindienfahrer',galleon({hull:edges.indiaman,sign:flags.holland,colour:'#8a5a2c',bands:[[2,6,'#2f6a45'],[8,3,'#e8c45a'],[24,4,'#22180f']],ports:9})],
  duyfken:['Duyfken','Duyfken',galleon({hull:edges.dutch,sign:flags.holland,colour:'#8f6233',bands:[[2,5,'#2f5f8f'],[8,3,'#e8bf45']],ports:3})],
  englishship:['English sailing ship','Englisches Segelschiff',galleon({hull:edges.english,sign:flags.england,colour:'#7f5128',bands:[[2,5,'#23211f'],[8,3,'#e0b545']],ports:5})],
  koch:['Russian koch','Russische Kotsche',small('#8d6236',[{x:98,top:26,wide:70,square:1,belly:11}],null,{sprit:null,jibs:0,hull:{edge:[[40,112],[70,128],[130,128],[164,110]],bands:[[3,4,'#5f3f20']]}})],
  strug:['Russian river boat','Russisches Flussboot',boat({sail:'#e8dcc0',mast:1,colour:'#8d6236',band:'#5f3f20',crew:6})],
  frederik:['Holstein ship on the Volga','Holsteinisches Schiff auf der Wolga',boat({sail:'#efe3c6',mast:2,colour:'#94652f',band:'#2b4b9b',crew:6})],
  lineship:['HMS Centurion','HMS Centurion',full({build:'galleon',hull:edges.twodecker,colour:'#b07a35',bands:[[2,5,'#23211f'],[13,2,'#23211f'],[27,4,'#23211f']],ports:[{down:10,n:10,size:4.2},{down:19,n:11,size:5}],sign:flags.navy,clear:16,tall:-2})],
  stgabriel:['St Gabriel','St. Gabriel',small('#8a5a30',[{x:92,top:14,wide:62,square:2},{x:144,top:46,wide:34,lateen:true}],flags.russia,{jibs:1})],
  packet:['St Peter','St. Peter',twoMasts({colour:'#8a5a30',bands:[[2,5,'#23211f']],sign:flags.russia})],
  endeavour:['HMS Endeavour','HMS Endeavour',britishShip('endeavour')],
  resolution:['HMS Resolution','HMS Resolution',britishShip('resolution')],
  frenchship:['French expedition ship','Französisches Expeditionsschiff',full({colour:'#8f5f30',bands:[[1,5,'#23408e'],[7,3,'#e0b545'],[20,4,'#22180f']],ports:{down:13,n:8,size:4.4},sign:flags.france})],
  etoile:['Étoile','Étoile',full({build:'bluff',colour:'#8a5a2e',bands:[[1,5,'#23211f']],sign:flags.france})],
  corvette:['French corvette','Französische Korvette',warship3({sign:flags.tricolore})],
  spanishship:['Spanish corvette','Spanische Korvette',full({colour:'#8f5a2c',bands:[[1,5,'#23211f'],[7,8,'#e0b545']],ports:{down:11,n:9,size:4.6},sign:[['#c8202f','#f2c230','#c8202f']]})],
  bounty:['HMS Bounty','HMS Bounty',britishShip('bounty')],
  investigator:['HMS Investigator','HMS Investigator',full({colour:'#23211f',bands:[[6,7,'#e0b545']],ports:{down:9,n:8,size:4.4},sign:flags.navy})],
  discoverer:['HMS Discovery','HMS Discovery',full({colour:'#a8743a',bands:[[1,6,'#23211f'],[17,4,'#22180f']],ports:{down:12,n:6,size:4.4},sign:flags.navy})],
  ship:['Three-masted sailing ship','Dreimaster',full({colour:'#23211f',bands:[[6,5,'#ece3ca']]})],
  oldship:['Sailing ship of the 18th century','Segelschiff des 18. Jahrhunderts',full({colour:'#94632f',bands:[[1,5,'#23211f'],[17,4,'#22180f']]})],
  russianship:['Russian sailing ship','Russisches Segelschiff',warship3({sign:flags.russia})],
  rurik:['Brig Rurik','Brigg Rurik',twoMasts({sign:flags.russia})],
  brig:['Brig','Brigg',twoMasts({sign:flags.red})],
  hecla:['HMS Hecla','HMS Hecla',full({build:'bluff',colour:'#23211f',bands:[[6,7,'#e0b545']],sign:flags.navy})],
  victory:['Victory','Victory',sailing({hull:{colour:'#23211f',bands:[[6,5,'#e9dfc4']]},flag:flags.navy,jibs:2,funnels:stack(100,'#22201f',30),masts:[{x:70,top:20,wide:46,gaff:true,topsail:true},{x:130,top:14,wide:50,square:3}],extra:c=>near(c,()=>{c.beginPath();c.arc(98,137,15,Math.PI,0);c.closePath();c.fillStyle='#4a3a2a';c.fill()})})],
  beagle:['HMS Beagle','HMS Beagle',full({colour:'#23211f',bands:[[6,7,'#f1ead6']],ports:{down:9,n:6,size:4.4},sign:flags.navy,mizzen:0})],
  vincennes:['USS Vincennes','USS Vincennes',warship3({sign:flags.usa,stripe:'#f4f1e6'})],
  erebus:['HMS Erebus','HMS Erebus',full({build:'bluff',colour:'#1e1d1c',bands:[[6,6,'#e6c25a']],sign:flags.navy,mizzen:0})],
  erebus1845:['HMS Erebus','HMS Erebus',full({build:'bluff',colour:'#1e1d1c',bands:[[6,6,'#e6c25a']],sign:flags.navy,mizzen:0,funnels:stack(66,'#22201f',22)})],
  investigator1850:['HMS Investigator','HMS Investigator',full({build:'bluff',colour:'#1e1d1c',bands:[[6,6,'#f1ead6']],sign:flags.navy,funnels:stack(66,'#22201f',22)})],
  whaler:['Barque','Bark',full({colour:'#23211f',bands:[[6,5,'#ece3ca']],mizzen:0})],
  novara:['Frigate Novara','Fregatte Novara',warship3({sign:flags.austria,stripe:'#f4f1e6'})],
  tegetthoff:['Admiral Tegetthoff','Admiral Tegetthoff',full({colour:'#1f2226',bands:[[4,3,'#ece3ca']],mizzen:0,sign:flags.austria,funnels:stack(64,'#22201f')})],
  challenger:['HMS Challenger','HMS Challenger',full({colour:'#1f2226',bands:[[6,6,'#f1ead6']],ports:{down:9,n:9,size:4},sign:flags.navy,funnels:stack(112,'#22201f',34)})],
  alert:['HMS Alert','HMS Alert',full({colour:'#1f2226',bands:[[5,4,'#f1ead6']],mizzen:0,sign:flags.navy,funnels:stack(66,'#22201f')})],
  vega:['Vega','Vega',full({colour:'#1f2226',bands:[[3,3,'#ece3ca']],mizzen:0,sign:flags.sweden,funnels:stack(64,'#22201f')})],
  jeannette:['USS Jeannette','USS Jeannette',full({colour:'#1f2226',bands:[[3,3,'#ece3ca']],mizzen:0,sign:flags.usa,funnels:stack(64,'#22201f')})],
  proteus:['Proteus','Proteus',full({colour:'#1f2226',mizzen:0,sign:flags.red,funnels:stack(66,'#22201f',34)})],
  fram:['Fram','Fram',three({build:'bluff',colour:'#77858c',bands:[[1,6,'#f0ece0']],square:0,sign:flags.norway,funnels:stack(66,'#d9b45a',24)})],
  framdrift:['Fram','Fram',three({build:'bluff',colour:'#77858c',bands:[[1,6,'#f0ece0']],square:0,sign:flags.norway,extra:windmill})],
  belgica:['Belgica','Belgica',full({colour:'#9aa2a4',bands:[[1,4,'#f0ece0']],mizzen:0,sign:flags.belgium,funnels:stack(64,'#22201f')})],
  southerncross:['Southern Cross','Southern Cross',full({colour:'#1f2226',bands:[[3,3,'#ece3ca']],mizzen:0,sign:flags.red,funnels:stack(64,'#22201f')})],
  zarya:['Zarya','Sarja',full({colour:'#1f2226',bands:[[3,3,'#ece3ca']],mizzen:0,sign:flags.russia,funnels:stack(64,'#d9b45a')})],
  discovery:['RRS Discovery','RRS Discovery',full({colour:'#1b1c1e',bands:[[1,4,'#e8d6a4']],mizzen:0,sign:flags.navy,funnels:stack(64,'#d9a94e',32)})],
  gauss:['Gauss','Gauß',three({build:'bluff',colour:'#f0ede2',bands:[[2,3,'#b98a3a']],sign:flags.germany,funnels:stack(64,'#d9b45a')})],
  antarctic:['Antarctic','Antarctic',full({colour:'#1f2226',bands:[[3,3,'#ece3ca']],mizzen:0,sign:flags.sweden,funnels:stack(64,'#22201f')})],
  argentine:['Corvette Uruguay','Korvette Uruguay',full({colour:'#1f2226',bands:[[4,4,'#ece3ca']],mizzen:0,sign:flags.argentina,funnels:stack(64,'#d9b45a')})],
  scotia:['Scotia','Scotia',full({colour:'#f0ede2',bands:[[2,3,'#2b4b9b']],mizzen:0,sign:[['#2b5ba8','#2b5ba8','#2b5ba8'],{cross:'#fff'}],funnels:stack(64,'#d9b45a')})],
  francais:['Français','Français',three({colour:'#1f2226',bands:[[3,3,'#ece3ca']],square:2,sign:flags.tricolore,funnels:stack(64,'#d9b45a',24)})],
  pourquoipas:['Pourquoi-Pas?','Pourquoi-Pas?',full({colour:'#1f2226',bands:[[3,4,'#ece3ca']],mizzen:0,sign:flags.tricolore,funnels:stack(64,'#d9b45a',32)})],
  nimrod:['Nimrod','Nimrod',three({colour:'#1f2226',bands:[[3,3,'#ece3ca']],sign:flags.red,funnels:stack(64,'#22201f',32)})],
  kainan:['Kainan Maru','Kainan Maru',three({colour:'#2a2c30',bands:[[3,3,'#ece3ca']],square:2,sign:flags.japan,funnels:stack(64,'#22201f',20)})],
  deutschland:['Deutschland','Deutschland',full({colour:'#1f2226',bands:[[3,4,'#ece3ca']],mizzen:0,sign:flags.germany,funnels:stack(64,'#d9b45a')})],
  karluk:['Karluk','Karluk',twoMasts({colour:'#2a2c30',bands:[[3,3,'#ece3ca']],sign:flags.canada,funnels:stack(96,'#22201f',32)})],
  endurance:['Endurance','Endurance',three({colour:'#17181a',bands:[[2,2.5,'#d9b45a']],sign:flags.navy,funnels:stack(64,'#22201f',32),mast:'#e0b86a'})],
  aurora:['Aurora','Aurora',three({colour:'#1f2226',bands:[[3,3,'#ece3ca']],sign:flags.red,funnels:stack(64,'#22201f',34)})],
  maud:['Maud','Maud',three({build:'bluff',colour:'#8a5a30',bands:[[1,5,'#f0ece0']],square:0,sign:flags.norway})],
  gjoa:['Gjøa','Gjøa',small('#3f7257',[{x:104,top:10,wide:62,gaff:true,topsail:true}],flags.norway,{jibs:2,sprit:[186,104],hull:{bands:[[1,3.5,'#f0ece0']]}})],
  spray:['Spray','Spray',small('#f3f0e6',[{x:44,top:66,wide:22,gaff:true,rake:3},{x:120,top:14,wide:68,gaff:true}],flags.usa,{jibs:2,sprit:[184,106],hull:{bands:[[1,3,'#2f6a45']]}})],
  stroch:['St. Roch','St. Roch',twoMasts({schooner:true,colour:'#1f2a3a',bands:[[1,4,'#f0ece0']],sign:flags.red,extra:(c,deck)=>near(c,()=>{c.fillStyle='#f4f1e8';c.fillRect(38,deck(48)-13,24,15);c.fillStyle='#2b4356';for(const x of [42,50,57])c.fillRect(x,deck(48)-9,4,4)},6)})],
  schooner:['Schooner','Schoner',twoMasts({schooner:true,sign:flags.red})],
  gypsymoth:['Gipsy Moth IV','Gipsy Moth IV',small('#f7f7f3',[{x:62,top:52,wide:28,bermuda:true,wood:'#b98a4a'},{x:108,top:8,wide:44,bermuda:true,wood:'#b98a4a'}],flags.red,{sprit:[166,118],hull:{colour:'#f7f7f3',bands:[[3,2.5,'#23408e']]}})],
  suhaili:['Suhaili','Suhaili',small('#f3f0e6',[{x:64,top:50,wide:30,bermuda:true},{x:110,top:14,wide:44,bermuda:true}],flags.red,{jibs:2,sprit:[182,108],hull:{bands:[[1,4,'#8d5a2e']]}})],
  mazurek:['Mazurek','Mazurek',small('#f7f7f3',[{x:112,top:8,wide:54,bermuda:true,wood:'#c4cacf'}],flags.poland,{sprit:[166,118],hull:{bands:[[3,3,'#c8302a']]}})],
  steamer:['Steamship','Dampfschiff',steamer({stripe:'#ece3ca'})],
  sailsteamer:['Steamship with sails','Dampfschiff mit Segeln',steamer({stripe:'#ece3ca',sails:true,decks:[[62,108,70,9]],funnels:[{x:98,colour:'#22201f'}],masts:[50,148]})],
  paddler:['Paddle steamer','Raddampfer',steamer({colour:'#23282c',stripe:'#ece3ca',wheel:98,decks:[[52,106,44,10],[112,106,30,10]],funnels:[{x:104,colour:'#22201f',h:50,w:9}],masts:[48,152]})],
  nilesteamer:['Nile steamer','Nildampfer',steamer({colour:'#efe9da',wheel:88,decks:[[36,102,120,14],[46,88,96,13]],funnels:[{x:104,y:90,h:44,w:9,colour:'#22201f'}],masts:[166],edge:[[16,118],[60,120],[130,120],[184,114]]})],
  dahabeah:['Nile sailing boat','Nil-Segelboot',dhow({masts:[[126,12,122]],colour:'#a5702f',tint:'#f6efdc',band:'#2f6a8a'})],
  liner:['Ocean liner','Ozeandampfer',steamer({low:.76,stripe:'#ece3ca',decks:[[40,104,118,13],[52,92,94,11]],funnels:[{x:74,y:93,h:38},{x:98,y:93,h:38},{x:122,y:93,h:38}],masts:[32,166]})],
  icebreaker:['Icebreaking steamer Taimyr','Eisbrechender Dampfer Taimyr',steamer({colour:'#2b2f33',stripe:'#ece3ca',decks:[[58,102,72,14],[104,88,24,13]],funnels:[{x:86,colour:'#d9b45a',h:44,w:12}],masts:[42,150],sign:flags.russia,bow:[172,132]})],
  bowring:['Benjamin Bowring','Benjamin Bowring',steamer({colour:'#b3382a',decks:[[40,96,54,20],[50,80,34,15]],funnels:[{x:60,y:82,h:24,w:13,colour:'#f0ece0'}],masts:[128],sign:flags.red,foot:'#2a2320'})],
  polarstern:['Polarstern','Polarstern',steamer({colour:'#23408e',foot:'#b3382a',edge:[[12,110],[60,114],[120,112],[186,100]],decks:[[66,92,74,20],[76,72,58,20],[92,56,38,16]],funnels:[{x:72,y:93,h:46,w:15,colour:'#e3b04b',top:'#e3b04b',fume:0}],masts:[112],bow:[176,136],sign:flags.federal,extra:c=>{c.strokeStyle='#e3b04b';c.lineWidth=3;c.beginPath();c.moveTo(34,112);c.lineTo(28,76);c.lineTo(14,84);c.moveTo(152,104);c.lineTo(160,74);c.lineTo(176,84);c.stroke()}})],
  nautilus:['USS Nautilus','USS Nautilus',submarine],
  trieste:['Bathyscaphe Trieste','Bathyscaph Trieste',bathyscaphe],
  kontiki:['Kon-Tiki','Kon-Tiki',raft],
  ra:['Ra II','Ra II',reed({mark:marks.sun('#d9532c')})],
  tigris:['Tigris','Tigris',reed({masts:2,cabins:2,ends:74,mark:marks.pyramid})],
  triton:['USS Triton','USS Triton',submarine],
  hokulea:['Hōkūleʻa','Hōkūleʻa',doubleCanoe],
  brendan:['Brendan','Brendan',small('#6d4a2c',[{x:76,top:34,wide:62,square:1,belly:10},{x:132,top:58,wide:34,square:1}],null,{sprit:null,jibs:0,mark:marks.ringed,hull:{edge:[[36,104],[70,126],[130,126],[172,98]],stern:[0,144],bow:[174,142]}})],
  heretique:['L’Hérétique','L’Hérétique',dinghy],
  birch:['Birchbark canoe','Kanu aus Birkenrinde',canoe({})],
  dugout:['Dugout canoe','Einbaum',canoe({colour:'#7a4d2a',seams:false,dug:true,crew:['#efe9da','#8a5a30','#c8302a','#8a5a30']})],
  rowboat:['Rowing boat','Ruderboot',boat({})],
  whaleboat:['Whaleboat with sail','Walboot mit Segel',boat({sail:'#f3ead4',mast:1,crew:5})],
  launch:['Launch of the Bounty','Barkasse der Bounty',boat({sail:'#f3ead4',mast:2,crew:7,colour:'#a8743a',band:'#23211f',rowers:false})],
  caird:['James Caird','James Caird',boat({sail:'#efe6d0',mast:2,crew:2,colour:'#f3f0e6',band:'#8d5a2e',rowers:false,deck:'#d8cdb2'})],
  powell:['Emma Dean','Emma Dean',boat({crew:3,colour:'#d8c08a',band:'#2f6a45',deck:'#b98a4a'})],
  brigantine:['Brigantine','Brigantine',boat({sail:'#efe3c6',mast:2,crew:7,colour:'#8a5a2e',band:'#3a2414'})],
  ladyalice:['Lady Alice','Lady Alice',boat({sail:'#f3ead4',mast:1,crew:5,colour:'#c79a5a',band:'#5f3f20'})],
  ornen:['Balloon Örnen','Ballon Örnen',balloon({colour:'#c9ad78',gore:'#9a7c4a',sails:true})],
  orbiter:['Breitling Orbiter 3','Breitling Orbiter 3',balloon({colour:'#d5dade',gore:'#9aa4ab',basket:'#d0412f',long:true})],
  norge:['Airship Norge','Luftschiff Norge',airship({name:'NORGE',stripe:'#c8202f'})],
  italia:['Airship Italia','Luftschiff Italia',airship({name:'ITALIA',stripe:'#2f7a4a'})],
  zeppelin:['Graf Zeppelin','Graf Zeppelin',airship({name:'GRAF ZEPPELIN',cars:2,colour:'#d3d8dc'})],
  l59:['Airship L 59','Luftschiff L 59',airship({name:'L 59',cars:3,colour:'#77756e'})],
  lz126:['Airship LZ 126','Luftschiff LZ 126',airship({name:'LZ 126',cars:2,colour:'#c9cfd4'})],
  hindenburg:['Hindenburg','Hindenburg',airship({name:'HINDENBURG',cars:2,colour:'#dadee1',stripe:'#a3261f'})],
  vimy:['Vickers Vimy','Vickers Vimy',plane({colour:'#d8cba4',wings:'two',engines:2,nose:false,cabin:false,twinTail:true})],
  wal:['Dornier Wal N25','Dornier Wal N25',plane({colour:'#b8c0c6',floats:true,nose:false,letters:'N25'})],
  spirit:['Spirit of St. Louis','Spirit of St. Louis',plane({colour:'#c9cfd4',letters:'NYP'})],
  lockheed:['Lockheed Vega','Lockheed Vega',plane({colour:'#d97a2a'})],
  cruiser1924:['Douglas World Cruiser','Douglas World Cruiser',plane({colour:'#6b6a45',wing:'#d9b24a',wings:'two',cabin:false})],
  fokker:['Fokker Southern Cross','Fokker Southern Cross',plane({colour:'#2f5fa8',wing:'#c9cfd4',engines:2})],
  ford:['Ford Floyd Bennett','Ford Floyd Bennett',plane({colour:'#b4bcc2',engines:2})],
  jason:['Gipsy Moth Jason','Gipsy Moth Jason',plane({colour:'#2f6a45',wing:'#c9cfd4',wings:'two',cabin:false})],
  klemm:['Klemm aeroplane','Klemm-Flugzeug',plane({colour:'#d9dde0',wing:'#d9b45a',wings:'low',cabin:false})],
  polarstar:['Northrop Polar Star','Northrop Polar Star',plane({colour:'#c4cad0',wings:'low'})],
  electra:['Lockheed Electra','Lockheed Electra',plane({colour:'#c9cfd4',wings:'low',engines:2,nose:false,twinTail:true})],
  vostok:['Vostok 1','Wostok 1',capsule],
  // Ships of the voyages that play by day and hour.
  titanic:['Titanic','Titanic',steamer({colour:'#17181a',stripe:'#d9b45a',decks:[[36,106,130,12],[46,95,108,10]],low:.74,funnels:[56,82,108,134].map((x,i)=>({x,y:96,h:44,w:12,colour:'#d8963e',rake:4,fume:i<3?.8:0})),masts:[26,172]})],
  lusitania:['Lusitania','Lusitania',steamer({colour:'#17181a',stripe:'#e9e2d0',decks:[[34,106,130,12],[44,95,112,10]],low:.74,funnels:[56,80,104,128].map((x,i)=>({x,y:96,h:42,w:12,colour:'#c8402a',band:'#17181a',rake:4,fume:i<3?.8:.5})),masts:[24,168]})],
  andreadoria:['Andrea Doria','Andrea Doria',steamer({colour:'#17181a',stripe:'#e9e2d0',decks:[[38,106,118,12],[48,96,98,10],[60,87,74,9]],low:.74,funnels:[{x:98,y:88,h:30,w:18,colour:'#f1ede2',band:'#b8372c',rake:5}],masts:[122],bow:[184,136]})],
  stockholm:['Stockholm','Stockholm',steamer({colour:'#eeece2',decks:[[56,106,88,12],[70,96,58,10]],low:.72,funnels:[{x:98,y:97,h:26,w:15,colour:'#e2b33c',rake:4}],masts:[48,152],bow:[186,132]})],
  carpathia:['Carpathia','Carpathia',steamer({low:.76,colour:'#17181a',decks:[[58,102,76,14]],funnels:[{x:96,y:103,h:52,w:11,colour:'#c8402a',band:'#17181a'}],masts:[34,60,136,164]})],
  bismarck:['Bismarck','Bismarck',bismarck],
  battleship:['Battleship','Schlachtschiff',warship({colour:'#75818b'})],
  cruiser:['Cruiser','Kreuzer',warship({kind:'cruiser'})],
  carrier:['Aircraft carrier','Flugzeugträger',warship({kind:'carrier'})],
  destroyer:['Destroyer','Zerstörer',warship({kind:'destroyer',colour:'#8a959e'})],
  prinzeugen:['Prinz Eugen','Prinz Eugen',warship({camouflage:true,colour:'#8a959e'})],
  catalina:['Catalina flying boat','Flugboot Catalina',plane({colour:'#dfe4e6',floats:true,nose:false})]
}

// Who travels on foot, over land and over ice. They are no vessels, so the register of ships leaves them out.
const figures={walker:walker({}),icewalker:walker({coat:'#2f5f8c',legs:'#33383f',pack:'#8c6239',hood:'#f4ead6'})}
export const onFoot=mode=>mode==='land'?'walker':mode==='polar'?'icewalker':null

// Which vessel each journey sails or flies in. @n: from its stop n on. river= and ice= are for those stretches alone,
// ice= for a ship that drifts with the ice. Journeys on foot or by sledge between voyages keep their own sign.
const lists={
  punt:'egyptian',colaeus:'trader',necho:'phoenician',hanno:'phoenician',pytheas:'trader',nearchus:'trireme',eudoxus:'trader','roman-polybius':'liburnian','roman-caesar':'liburnian','roman-gallus':'corbita river=rowboat','roman-balbus':'corbita','roman-juba':'corbita','roman-jutland':'liburnian','roman-germanicus':'liburnian','roman-taprobane':'corbita river=rowboat','roman-muziris':'corbita river=rowboat','roman-agricola':'liburnian','roman-cattigara':'corbita','roman-arrian':'liburnian','roman-china':'corbita','roman-theophilus':'corbita',
  faxian:'sewn',yijing:'sewn',jianzhen:'embassy',ennin:'embassy',
  'viking-isles':'longship','viking-iceland':'knarr','viking-seville':'longship','viking-seine':'longship','viking-med':'longship','viking-ottar':'knarr','viking-wulfstan':'knarr','viking-volga':'rusboat','viking-caspian':'rusboat','viking-greeks':'rusboat','viking-erik':'knarr','viking-bjarni':'knarr',vinland:'knarr','viking-karlsefni':'knarr','viking-svein':'longship','viking-cnut':'longship','viking-harald':'longship river=rusboat','viking-ingvar':'rusboat','viking-hardrada':'longship',
  khusraw:'dhow',tudela:'round',jubayr:'round',rubruck:'round',polo:'round',sauma:'round','polo-return':'junk round@5',odoric:'round dhow@5 junk@7','battuta-steppe':'round','battuta-china':'dhow junk@7',schiltberger:'round',clavijo:'carrack',zheng:'treasure','zheng-7':'treasure',conti:'dhow',
  cadamosto:'caravel',nikitin:'dhow river=strug',cao:'caravel',dias:'roundcaravel',covilha:'round dhow@8',columbus:'santamaria nina@5','columbus-2':'carrack nina@6',gama:'saogabriel',cabot:'matthew','columbus-3':'carrack',vespucci:'carrack',bastidas:'caravel',cabral:'nau','vespucci-2':'roundcaravel','columbus-4':'carrack',varthema:'round dhow@3 nau@13',ponce:'carrack',alvares:'junk',magellan:'carrack victoria@6',cortes:'carrack',verrazzano:'dauphine','bastidas-1525':'caravel','cortes-honduras':'carrack','pizarro-1524':'carrack','pizarro-1526':'carrack',pizarro:'carrack',heredia:'carrack',belalcazar:'brigantine',cartier:'dauphine','cartier-2':'dauphine','cortes-california':'carrack',
  pinto:'nau junk@4 nau@8',orellana:'brigantine',xavier:'nau junk@8 nau@13',cabrillo:'galleon',staden:'nau',willoughby:'englishcarrack',jenkinson:'strug',aguirre:'brigantine',urdaneta:'galleon',mendana:'galleon',rauwolf:'round river=rowboat',frobisher:'gabriel',drake:'goldenhind',yermak:'strug',fitch:'englishship nau@3 river=dugout englishship@10',barreto:'galleon',houtman:'dutchship',barentsz:'dutchship rowboat@4',noort:'dutchship',erauso:'galleon',quiros:'galleon','hudson-1609':'halvemaen',hudson:'englishship',coryat:'englishship',hasekura:'bautista galleon@4 bautista@13',dellavalle:'round dhow@8 round@10',lemaire:'dutchship',champlain:'birch',hartog:'indiaman',baffin:'englishship',olearius:'dutchship river=frederik',teixeira:'dugout',tasman:'indiaman',poyarkov:'strug','tasman-2':'dutchship',dezhnev:'koch',grueber:'round',evliya:'round river=dahabeah',marquette:'birch',dampier:'englishship',lasalle:'birch',kaempfer:'dutchship indiaman@6',vlamingh:'indiaman',merian:'indiaman',desideri:'nau',roggeveen:'indiaman',
  linnaeus:'oldship',condamine:'frenchship river=dugout',anson:'lineship',bering:'packet',niebuhr:'oldship dhow@4',baret:'etoile',endeavour:'endeavour',tupaia:'endeavour',godin:'dugout',benyovszky:'oldship',thunberg:'indiaman',resolution:'resolution',discovery:'resolution',kodayu:'bezaisen oldship@2',laperouse:'frenchship',bounty:'bounty','bounty-launch':'launch','bounty-pitcairn':'bounty',malaspina:'spanishship','mackenzie-1789':'birch',entrecasteaux:'frenchship',vancouver:'discoverer',humboldt:'spanishship ship@30 river=dugout',baudin:'corvette',bungaree:'investigator',balmis:'spanishship',krusenstern:'russianship',thompson:'birch',burckhardt:'ship river=dahabeah',stanhope:'ship',kotzebue:'rurik',martius:'ship river=dugout',parry:'hecla',bellingshausen:'russianship',csoma:'dhow','franklin-1819':'birch',weddell:'brig',caillie:'dugout','humboldt-russia':'rowboat paddler@27','ross-boothia':'victory rowboat@7 whaler@8',sturt:'whaleboat',biscoe:'brig',lander:'dugout brig@7',darwin:'beagle',durville:'corvette',wilkes:'vincennes','ross-antarctic':'erebus',stephens:'paddler ship@2',franklin:'erebus1845',
  pfeiffer:'whaler paddler@6','pfeiffer-2':'whaler paddler@9 river=paddler',mcclure:'investigator1850 whaler@6','burton-mecca':'dhow paddler@8',wallace:'schooner','burton-speke':'dhow',novara:'novara',speke:'ship river=dahabeah',baker:'sailsteamer river=dahabeah',tinne:'nilesteamer',vambery:'paddler',rohlfs:'dugout',garnier:'dugout sailsteamer@10','livingstone-last':'dhow',schweinfurth:'dhow river=dahabeah',nachtigal:'nilesteamer',powell:'powell',payer:'tegetthoff ice=tegetthoff ice=-@3 rowboat@5',challenger:'challenger',stanley:'dhow ladyalice@3',nares:'alert',brazza:'sailsteamer river=dugout',serpapinto:'steamer',bird:'steamer',vega:'vega',jeannette:'jeannette ice=jeannette ice=-@5 rowboat@6',greely:'proteus ice=- steamer@5',stevens:'steamer',bly:'liner',marsden:'rowboat',fram:'framdrift ice=framdrift',kingsley:'dugout',slocum:'spray',belgica:'belgica ice=belgica',eberhardt:'steamer',sverdrup:'fram',borchgrevink:'southerncross','hedin-1899':'rowboat',toll:'zarya','scott-discovery':'discovery',drygalski:'gauss ice=gauss ice=-@5',nordenskjold:'antarctic argentine@7',scotia:'scotia',gjoa:'gjoa ice=-',charcot:'francais','charcot-2':'pourquoipas',nimrod:'nimrod',shirase:'kainan',filchner:'deutschland ice=deutschland',karluk:'karluk ice=karluk ice=-@2',shackleton:'endurance rowboat@3 caird@4 ice=-',vilkitsky:'icebreaker','ross-sea':'aurora',maud:'maud ice=maud',karlin:'steamer',rasmussen:'schooner',rondon:'dugout',stinnes:'steamer','hedin-1933':'dugout',
  andree:'ornen',alcock:'vimy',n25:'wal',norge:'norge',lindbergh:'spirit','wilkins-arctic':'lockheed',italia:'italia','wilkins-antarctic':'lockheed',southerncross:'fokker',byrd:'ford',zeppelin:'zeppelin','l59-africa':'l59','lz126-atlantic':'lz126','graf-america':'zeppelin','graf-orient':'zeppelin','graf-brazil':'zeppelin','graf-arctic':'zeppelin',hindenburg:'hindenburg',johnson:'jason',beinhorn:'klemm steamer@5 klemm@6',ellsworth:'polarstar',earhart:'electra',breitling:'orbiter',gagarin:'vostok',
  scylax:'trireme',hyecho:'sewn',masudi:'dhow',zhoudaguan:'junk',marignolli:'round junk@7 dhow@10 round@12',eanes:'caravel',choebu:'junk',pinzon:'caravel',cortereal:'caravel',abreu:'nau junk@4',leo:'round',solis:'caravel',grijalva:'caravel',cabezadevaca:'carrack',seydi:'dhow',tensho:'nau',davis:'englishship',cavendish:'englishship',raleigh:'englishship river=rowboat',
  janszoon:'duyfken',paez:'dhow',munk:'englishship',pelsaert:'indiaman rowboat@2 dutchship@3',xuxiake:'junk',moskvitin:'strug',vries:'dutchship',raposo:'dugout',
  'bering-1728':'stgabriel river=strug',verendrye:'birch',wallis:'oldship',pike:'rowboat',fraser:'birch',mamiya:'rowboat',manjiro:'whaler',huc:'junk',mcclintock:'sailsteamer',mouhot:'ship river=dugout','stanley-1871':'dhow river=dugout',meyer:'dhow',marchand:'dugout',kawaguchi:'steamer',stefansson:'karluk',rosssmith:'vimy',worldflight:'cruiser1924',leahy:'schooner -@4 river=rowboat',triton:'triton',malama:'hokulea',
  'st-roch':'stroch','kon-tiki':'kontiki',bombard:'heretique',nautilus:'nautilus',trieste:'trieste',murphy:'steamer',chichester:'gypsymoth',knoxjohnston:'suhaili',ra:'ra',hokulea:'hokulea',chojnowska:'mazurek',brendan:'brendan',tigris:'tigris',transglobe:'bowring river=whaleboat rowboat@12 bowring@14',mosaic:'polarstern ice=polarstern'
}

const parsed=new Map()
export function shipsOf(id){
  if(!parsed.has(id))parsed.set(id,(Object.hasOwn(lists,id)?lists[id]:'').split(' ').filter(Boolean).map(token=>{
    const [,where='',name,from=1]=/^(?:(river|ice)=)?([\w-]+)(?:@(\d+))?$/.exec(token)
    return {where,name:name==='-'?null:name,from:Number(from)}
  }))
  return parsed.get(id)
}
export const listed=Object.keys(lists)
// The type of the time, for a journey that has no ship of its own yet.
const usual=(year,mode)=>mode==='air'?null:mode==='river'?'rowboat':year<500?'trader':year<1450?'round':year<1580?'carrack':year<1700?'galleon':year<1800?'oldship':year<1870?'ship':'steamer'
// The vessel on the way from a stop, counted from 1. Null on land, and where people left the ship to cross the ice.
export function vesselFor(id,mode,stop,year){
  if(mode==='land')return null
  const all=shipsOf(id),find=where=>all.findLast(s=>s.where===where&&s.from<=stop)
  if(mode==='polar')return find('ice')?.name||null
  return ((mode==='river'&&find('river'))||find('')||(all.length&&mode!=='air'?all.find(s=>!s.where):null))?.name||usual(year,mode)
}
export const vesselName=(name,language)=>vessels[name][language==='de'?1:0]

// Pictures of the vessels with a light edge and a soft shadow, so that they stand out from every map. Kept by size.
const EDGE=7,pictures=new Map()
export const SHIP=[SHEET[0]+EDGE*2,SHEET[1]+EDGE*2]
// The point of a picture that lies on the course, as parts of its width and height. It is a little below the water,
// so that the marker of a stop shows under the ship.
export const KEEL=[.5,(SEA+16+EDGE)/SHIP[1]]
const inAir=new Set(['ornen','orbiter','norge','italia','zeppelin','l59','lz126','hindenburg','vimy','wal','spirit','lockheed','fokker','ford','jason','klemm','polarstar','electra','vostok','catalina','cruiser1924'])
export const flies=name=>inAir.has(name)
export const keel=name=>inAir.has(name)?[.5,.5]:KEEL
// Aeroplanes and balloons are drawn with depth in both styles, people on foot are flat in both.
const still=new Set(['walker','icewalker','ornen','orbiter','vimy','wal','spirit','lockheed','fokker','ford','jason','klemm','polarstar','electra','vostok','catalina','cruiser1924'])
export function shipPicture(name,wide,left=false,style=shipStyle()){
  const deep=style==='solid'&&!still.has(name),key=name+wide+left+deep
  if(pictures.has(key))return pictures.get(key)
  const paint=figures[name]||vessels[name][2],scale=wide/SHIP[0],sheet=()=>Object.assign(document.createElement('canvas'),{width:Math.ceil(wide),height:Math.ceil(SHIP[1]*scale)})
  const art=sheet(),c=art.getContext('2d')
  if(left){c.translate(art.width,0);c.scale(-1,1)}
  c.scale(scale,scale);c.translate(EDGE,EDGE);c.lineJoin=c.lineCap='round'
  const air=sheet()
  sketch(scale,air.getContext('2d'),()=>{
    if(!deep)return paint(c)
    // What lies behind the masts and the water go below the rest.
    const far=sheet(),sea=sheet()
    solid(paint,c,far.getContext('2d'),sea.getContext('2d'),Math.max(1,.5/scale))
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-over'
    c.drawImage(far,0,0);c.drawImage(sea,0,0)
  })
  // A thin dark line parts pale sails from the light edge around them. On the smallest pictures it would hide the ship.
  const line=Math.max(.45,1.1*scale),turns=scale<.5?8:16,ring=(colour,reach)=>{
    const shape=sheet(),s=shape.getContext('2d'),wider=sheet(),w=wider.getContext('2d')
    s.drawImage(art,0,0);s.globalCompositeOperation='source-in';s.fillStyle=colour;s.fillRect(0,0,shape.width,shape.height)
    for(let i=0;i<turns;i++)w.drawImage(shape,Math.cos(i*2*Math.PI/turns)*reach,Math.sin(i*2*Math.PI/turns)*reach)
    return wider
  }
  const done=sheet(),d=done.getContext('2d')
  d.shadowColor='#04161ecc';d.shadowBlur=3.4*scale;d.shadowOffsetY=1.4*scale
  d.drawImage(ring('#fffdf4',line+Math.max(.95,1.7*scale)),0,0)
  d.shadowColor='transparent'
  for(const layer of [ring(wide<26?'#3a302959':'#3a3029',line),air,art])d.drawImage(layer,0,0)
  pictures.set(key,done)
  return done
}
// While the map moves, the picture at hand is good enough. At rest it is drawn in its own size and on whole pixels, so that
// it is sharp. Tells what became of it: 1 a new picture was made, 0 it was there, -1 the one at hand has another size.
const latest=new Map()
export function drawShip(ctx,name,x,y,wide,left,dpr=1,moving=false){
  const key=name+left+shipStyle(),size=Math.max(8,Math.round(wide*dpr/4)*4)
  let picture=latest.get(key),made=0
  if(!picture||!moving&&picture.width!==size){latest.set(key,picture=shipPicture(name,size,left));made=1}
  const w=picture.width===size?size/dpr:wide,tall=w*SHIP[1]/SHIP[0],[u,v]=keel(name),whole=at=>moving?at:Math.round(at*dpr)/dpr
  ctx.drawImage(picture,whole(x-w*u),whole(y-tall*v),w,picture.width===size?picture.height/dpr:tall)
  return picture.width===size?made:-1
}

// Places along a journey where its ship may stand while the whole route is shown: the middle of each stretch by water
// or air first. stops are the places of the journey in order.
export function moorings(geometry,stops,id,year){
  const points=geometry.type==='LineString'?geometry.coordinates:geometry.coordinates.flat(),found=[]
  let at=0
  const reached=stops.map(([lon,lat])=>{
    while(at<points.length&&(points[at][0]!==lon||points[at][1]!==lat))at++
    return at++
  })
  const modes=geometry.modes||[{start:0,mode:'sea'}]
  for(const [i,{start,mode}] of modes.entries()){
    const end=modes[i+1]?.start??points.length-1,bounds=[start,...reached.filter(s=>s>start&&s<end),end]
    for(const [k,to] of bounds.slice(1).entries()){
      const from=bounds[k],name=vesselFor(id,mode,reached.findLastIndex(s=>s<=from)+1,year),long=[0]
      if(!name)continue
      for(let j=from+1;j<=to;j++)long.push(long.at(-1)+geoDistance(points[j-1],points[j]))
      if(!long.at(-1))continue
      for(const part of [.5,.3,.7]){
        const way=long.at(-1)*part,j=long.findIndex(l=>l>way),share=(way-long[j-1])/(long[j]-long[j-1])
        found.push({name,at:geoInterpolate(points[from+j-1],points[from+j])(share),next:points[from+j],rank:long.at(-1)*(1-Math.abs(part-.5))})
      }
    }
  }
  return found.sort((a,b)=>b.rank-a.rank).slice(0,12)
}
// Ships of the campaigns that play by day and hour, by their English names.
const fleet={Bismarck:'bismarck','Prinz Eugen':'prinzeugen',Hood:'battleship','Prince of Wales':'battleship',Suffolk:'cruiser',Norfolk:'cruiser','King George V':'battleship',Victorious:'carrier',Rodney:'battleship','Ark Royal and Renown (Force H)':'carrier','Cossack and Vian’s destroyers':'destroyer',Dorsetshire:'cruiser','Catalina flying boat':'catalina',Titanic:'titanic',Carpathia:'carpathia',Lusitania:'lusitania','Andrea Doria':'andreadoria',Stockholm:'stockholm','Île de France':'liner'}
export const sailingIn=name=>Object.hasOwn(fleet,name)?fleet[name]:null
