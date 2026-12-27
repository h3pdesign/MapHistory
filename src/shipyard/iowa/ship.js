// The hull and the rooms of the Iowa class in metres, measured on the Booklet of General Plans of her sister Missouri of 1944 (archive.org,
// bb63bogp1944, 1:192): inboard profile, main deck, third deck, platforms and hold. n is the frame, four feet apart, counted from the forward end
// of the waterline. All above the deck comes from src/iowa.js, which shows the ship as she was in 1944.
import {iowa,usGuns,usTurrets} from '../../iowa.js'
import {steelDraw} from '../steel/draw.js'
import {profile} from './profile.js'

const N=n=>264.3-1.2192*n,water=10.85,line=list=>list.map(([n,z])=>[N(n),z]).sort((a,b)=>a[0]-b[0])
const deck=[[-5,21.5],[6,20.1],[20,18.7],[28,18],[41,17.2],[50,16.7],[60,16.4],[85,16.35],[150,16.35],[170,16.5],[200,16.7],[216.8,17.3]]
const model={...iowa,sheer:deck.map(([n,z])=>[Math.min(1,Math.max(0,1-N(n)/iowa.L)),z-water-7])}
// Decks and platforms from the side
const second=[[216.5,14.7],[189,13.7],[166,13.25],[150,13.2],[50,13.75],[41,14.1],[28,14.7],[20,15.3],[12,16],[6,16.7],[-3,17.4]],third=[[216,12.2],[204,11.9],[189,11],[181,10.9],[166,10.4],[151,10],[50,10],[49,10.5],[41,10.9],[28,11.3],[20,11.9],[6,12.8],[0,13.4]]
const first=[[212,9.9],[204,9.4],[195,9],[181,8.3],[166,7.9],[165.9,6.9],[50,6.9],[49.9,8.1],[28,8.8],[20,9.1],[6,9.8]]
const rooms=list=>list.map(([id,a,b,z,z2,f,y,y2,name])=>[id,N(a),N(b),z,z2,f,y,y2,name])
const H=99
const holds=rooms([
  // The after end
  ['stores',216,209,12.5,14.5,'store',null,null,'Crane machinery'],['gasoline',209,204,9.4,11.9,'cold',-5,5,'Gasoline tanks'],['steering',204,195.5,9.4,11.7,'crew',0,4.3,'Steering gear'],['steering',204,195.5,9.4,11.7,'crew',-4.3,0,'Steering gear'],['stores',204,196,9.4,11.7,'store',4.4,H,'Unassigned'],['stores',196,189,9.2,11.3,'store',5.4,H,'Clothing and small stores'],['steering',195.5,189,9,11.2,'crew',0,5.2,'Steering power'],['steering',195.5,189,9,11.2,'crew',-5.2,0,'Steering power'],
  ['cold',189,185,8.6,10.9,'cold',-4.4,4.4,'Provisions'],['cold',185,181,8.4,10.8,'cold',-4.4,4.4,'Ice machinery'],['stores',189,181,8.4,10.8,'store',4.5,H,'Provisions'],['cold',181,173,8.2,10.6,'cold',0,4.4,'Fruit and vegetables'],['cold',181,173,8.2,10.6,'cold',-4.4,0,'Butter and eggs'],['cold',181,173,8.2,10.6,'cold',4.5,H,'Meats'],['cold',173,166,8,10.5,'cold',0,5.5,'Fruit and vegetables'],['cold',173,166,8,10.5,'cold',-5.5,0,'Fruit and vegetables'],['cold',173,166,8,10.5,'cold',5.6,H,'Fruit and vegetables'],
  ['stores',189,181,5.6,8,'store',null,null,'Provisions, cased'],['stores',181,173,5,7.8,'store',null,null,'Provisions, cased'],['stores',173,166,4,7.6,'store',null,null,'Provisions, bagged'],
  // Turret 3
  ['magazine',166,161.5,6.9,9.8,'magazine',5.9,H,'40 mm'],['magazine',161.5,151,6.9,9.8,'magazine',5.9,H,'16-inch powder'],['stores',155,151,6.9,9.8,'magazine',-5.8,5.8,'40 mm magazine'],['magazine',166,161.5,3.75,6.7,'magazine',5.9,H,'Small arms'],['magazine',161.5,151,3.75,6.7,'magazine',5.9,H,'16-inch powder'],['magazine',155.4,151,3.75,6.7,'magazine',-5.8,5.8,'16-inch powder'],
  ['shafts',166,151,1.9,3.6,'crew',2.6,6,'Shaft alley'],['stores',166,155.5,1.9,3.6,'store',-2.6,2.6,'Ordnance'],['generator',155.5,151,1.9,3.6,'generator',-2.6,2.6,'After diesel generators'],
  // Four pairs of engine and fire rooms
  ...[[151,143,'turbine','Engine room 4'],[143,135,'boiler','Fire room 4'],[135,127,'turbine','Engine room 3'],[127,119,'boiler','Fire room 3'],[119,111,'turbine','Engine room 2'],[111,103,'boiler','Fire room 2'],[103,95,'turbine','Engine room 1'],[95,87,'boiler','Fire room 1']].map(([a,b,f,name])=>[f,a,b,1.8,9.95,f,-H,H,name]),
  ['passage',151,87,10,12.45,'crew',-1.5,1.5,'Passage'],['crew',151,87,10,12.45,'crew',1.6,H,'Shops and quarters'],
  // Plotting rooms and the forward turrets
  ['plot',87,79.3,6.9,9.9,'plot',0,4.4,'Secondary battery plot'],['plot',87,79.3,6.9,9.9,'plot',-4.4,0,'Main battery plot'],['magazine',87,79.2,6.9,9.9,'magazine',4.5,H,'16-inch powder'],['generator',87,82,1.9,6.7,'generator',null,null,'Forward diesel generators'],['magazine',82,79,3.75,6.7,'magazine',null,null,'16-inch powder'],['stores',82,79,1.9,3.6,'store',null,null,''],
  ['radio',86,79,10.05,12.4,'radio',-4,4,'Radio central'],
  ['magazine',79.2,69,6.9,9.9,'magazine',6,H,'16-inch powder'],['magazine',79,69,3.75,6.7,'magazine',6,H,'16-inch powder'],['stores',79,69,1.9,3.6,'store',null,null,'Ordnance, wiring'],
  ['magazine',68.2,61.7,6.9,9.9,'magazine',null,null,'16-inch powder'],['magazine',68.2,61.7,3.75,6.7,'magazine',null,null,'16-inch powder'],['pumps',69,60,1.9,3.6,'pumps',null,null,'Pump room 3'],['sick',68,60.7,10.05,13.2,'cabin',null,null,'Sick bay, battle station'],
  ['magazine',60.7,51,6.9,9.9,'magazine',6,H,'Powder'],['magazine',60.7,51,3.75,6.7,'magazine',6,H,'Powder'],['stores',60,50,1.9,3.6,'store',null,null,'Ordnance, wiring'],
  // The bow
  ['stores',50,43,8.1,10.3,'store',null,null,'Ship’s store'],['stores',50,43,6.1,7.9,'store',null,null,'S. D. storeroom'],['stores',50,43,3.8,5.9,'store',null,null,'Trunks'],['stores',50,43,1.2,3.6,'store',null,null,'Marines’ stores'],['pumps',43,40,1.2,3.9,'pumps',null,null,'Pumps'],['stores',43,36,8.4,10.7,'store',null,null,'S. D. storeroom'],['stores',43,36,6.1,8.2,'store',null,null,'S. D. storeroom'],['stores',40,36,1.2,3.6,'store',null,null,'S. D. storeroom'],['stores',43,36,4,5.9,'store',null,null,'S. D. storeroom'],
  ...[[36,28,8.7,11,'S. D. storeroom'],[28,20,9.1,11.4,'S. D. storeroom'],[36,28,6.2,8.4,'S. D. storeroom'],[28,23,6.4,8.6,'S. D. storeroom'],[36,28,3.9,6,'S. D. storeroom'],[28,23,3.9,6.1,'Ordnance'],[36,28,1.2,3.7,'S. D. storeroom'],[28,23,1.2,3.7,'Ordnance']].map(([a,b,z,z2,t])=>['stores',a,b,z,z2,'store',null,null,t]),
  ['chain',23,20,1.9,8.8,'chain',null,null,'Chain locker'],...[[20,12,9.4,11.9,'Paints and oils'],[20,12,6.7,8.9,'Paints and oils'],[20,12,3.9,6.3,'S. D. storeroom'],[20,12,1.2,3.7,'S. D. storeroom'],[12,6,9.8,12.3,'S. D. storeroom'],[12,6,6.9,9.4,'S. D. storeroom']].map(([a,b,z,z2,t])=>['stores',a,b,z,z2,'store',null,null,t]),
  ['oil',12,6,.6,6.6,'oil',null,null,'Peak tank'],['oil',6,.8,.6,9.6,'oil',null,null,'Peak tank'],
  // Living spaces
  ['windlass',28,20,15.5,18.1,'store',null,null,'Windlass room'],['mess',189,166,13.9,16.2,'cabin',null,null,'Crew’s mess'],['cabins',209,189,14.2,16.4,'cabin',null,null,'Chief petty officers'],['laundry',204,189,11.9,14,'store',null,null,'Laundry, tailor, cobbler'],['galley',156,151,13.3,16.2,'store',null,null,'Galley'],['galley',151,143,13.3,16.2,'store',null,null,'Bakery'],['shops',135,127,13.3,16.2,'store',null,null,'Plumber, welder'],['shops',119,111,13.3,16.2,'store',null,null,'Tools']
])
const platforms=[['decks',line(second.filter(p=>p[0]>166||p[0]<50))],['decks',line(third)],['decks',line(first.filter(p=>p[0]>166))],['decks',line([[165.9,6.9],[151,6.9]])],['decks',line([[87,6.9],[50,6.9]])],['decks',line(first.filter(p=>p[0]<50))],['decks',line([[49.9,6.1],[28,6.1],[20,6.5],[12,6.7],[6,6.8]])],['decks',line([[166,3.75],[151,3.75]])],['decks',line([[82,3.75],[6,3.85]])],['decks',line([[166,12.5],[50,12.6]]),.4]]
const wall=(lean,to,list)=>({at:6.9,lean,to,list:list.map(([n,y])=>[N(n),y])})
const pit=(gun,name)=>({gun,name,r:gun===2?5.85:5.75,wall:.44,stalk:1.3,floors:[gun===1?19.8:gun?16.9:17.1,gun===1?16.6:13.8,gun===1?14.3:11.7,9.4,6.7],foot:3.8,shells:gun===1?[11.9,9.4]:[9.4,6.7],charges:[3.8]})
const uptake=(...p)=>p.map(([n,z])=>[N(n),z])
export const ship={model,profile,name:'Iowa',water,height:49,at:N(107),gunTypes:usGuns,turrets:usTurrets,ids:{u16:'turret',u38:'second',u40:'medium',u20:'light'},
  colours:{hull:'#71818f',house:'#a9b6c1',deck:'#7f91a1',roof:'#9fadb9',funnel:'#a9b6c1'},wood:false,bottom:'#8b4a3f',
  // Outline of the hull below the deck, from the inboard profile
  stern:[[0,17.3],[.35,15.3],[.8,13.4],[1.7,11.6],[2.7,10.5],[4.1,9.85],[5.35,9.4],[9.5,8.8],[15.6,7.75],[25.5,6.45],[33.9,5.2],[43.7,3.85],[53.3,2.55],[61.9,1.85],[70.6,.97],[80.7,.25],[89.7,0]],
  stem:[[262.8,0],[263.6,.2],[264.05,.7],[264.2,1.6],[264.35,10.8],[264.4,12.2],[264.6,13],[264.9,13.75],[265.45,14.6],[266.75,16],[268.85,18.2],[269.6,19.1],[270.05,20],[270.3,20.9],[270.4,21.5]],
  // Half breadths at the platforms and in the hold, from their plans
  cuts:[[N(212),[[9.3,.3],[10,2],[10.85,3.5]]],[N(204),[[7.75,.5],[8.4,3.5],[9.5,6.6],[10.85,7.8]]],[N(189),[[5.2,.8],[6,4.5],[6.6,6.9],[9,10.3],[10.85,13.2]]],[N(181),[[3.85,1],[4.6,5],[5.2,9.3],[8,12.2],[10.85,15]]],[N(173),[[2.55,2],[3,6.5],[4.2,11.6],[7.3,13.6],[10.85,15.9]]],[N(166),[[1.85,6],[2.4,11],[3.7,13.8],[6.9,14.75],[10.85,16.3]]],[N(151),[[0,9],[.5,12.8],[1.8,15.4],[3.7,15.8],[6.9,16.1],[10.85,16.4]]],
    [N(110),[[0,12.5],[.3,14.5],[1,15.7],[1.8,16.2],[3.7,16.45],[10.85,16.5]]],[N(87),[[0,10],[.4,12.6],[1.8,14.3],[3.7,14.7],[6.9,14.9],[10.85,15.5]]],[N(67),[[0,6],[.4,8.8],[1.8,11.1],[3.7,11.7],[6.9,12.4],[10.85,12.65]]],[N(50),[[0,3.2],[.4,5.6],[1.8,7.5],[3.7,8.3],[6.9,8.75],[10.85,8.9]]],[N(36),[[0,2.6],[.4,4.3],[1.8,5.4],[3.7,5.75],[6.9,5.75],[10.85,5.75]]],[N(28),[[0,2.4],[.4,3.8],[1.8,4.55],[3.7,4.5],[6.9,4.4],[10.85,4.3]]],[N(20),[[0,2],[.5,3.3],[1.8,3.9],[3.7,3.5],[6.9,2.9],[10.85,2.9]]],[N(12),[[0,1.5],[.5,2.7],[1.8,3.1],[3.5,2.6],[6.9,1.8],[10.85,1.7]]],[N(6),[[0,1],[.5,2],[1.8,2.5],[3,2.3],[5,1.4],[7,.9],[10.85,.9]]]],
  tank:[N(166),N(20),1.8],holds,platforms,bulkheadTop:13.2,
  bulkheads:[...[209,204,189,181,173].map(n=>[N(n),13.7]),...[166,151,143,135,127,119,111,103,95,87,79,69,60.7,50].map(N),...[43,36,28,20,12,6].map(n=>[N(n),14.6])],
  sections:[[N(166),N(151),'C'],[N(151),N(87),'B'],[N(87),N(20),'A']],place:x=>`Frame ${Math.round((264.3-x)/1.2192)}`,where:x=>{const n=Math.round((264.3-x)/1.2192);return [`Frame ${n}`,`Spant ${n}`]},
  // The skins in the side from inside to outside. The third is the lower belt.
  walls:[wall(.2,10,[[50,5.75],[67,7.4],[87,9.9],[110,11.2],[140,11.2],[151,11],[166,10.5]]),wall(.27,10,[[50,6.45],[67,9.2],[87,11.7],[110,12.9],[140,12.9],[151,12.6],[166,11.7]]),wall(.28,10,[[50,7.35],[67,10.4],[87,12.6],[110,14.1],[140,14.1],[151,13.6],[166,12.6]]),wall(.28,10,[[50,8.1],[67,11.2],[87,13.4],[110,15],[140,15],[151,14.6],[166,13.5]])],wallFill:['void','void','oil','oil'],torpedoWall:2,
  plates:[['belt',N(166),N(50),10,13.2,307,1.5,.55],['lowerBelt',N(166),N(50),1.8,10,307,3.55,1.5,'inner',41],['steeringBelt',N(204),N(166),8.6,11.2,343,1.2,.6]],
  deckPlates:[['upperDeck',N(166),N(50),16.33,38,null,'low'],['armourDeck',N(166),N(50),13.22,152],['splinterDeck',N(151),N(87),12.45,16,null,'low'],['aftDeck',N(204),N(189),11.3,157],['aftDeck',N(189),N(166),10.8,142]],
  endPlates:[['endBulkhead',N(50),1.8,13.2,287],['endBulkhead',N(166),1.8,13.2,287]],thick:{turret:'184-495',barbette:'295-439',torpedo:'41-307'},boxes:[['conning',N(86.2)-2.3,N(86.2)+2.3,18.45,29.65,439]],
  pits:[pit(0,'1'),pit(1,'2'),pit(2,'3')],
  shell:{r:.203,l:1.83,kinds:[[1.83,'#5d6b52'],[1.63,'#7a8d5f']],charge:[[.5,.19],[1,.19],[1.5,.19]]},
  uptakes:[uptake([141.5,13.2],[141.5,14],[138,16.6],[137.6,17.6],[134.3,20.6],[133.8,25],[127.4,25],[127.4,20.6],[125.5,18],[122,16.6],[120.5,14],[120.5,13.2],[124.8,13.2],[125,14.6],[128,18.2],[130.4,20],[133,18],[136,14.6],[136.4,13.2]),uptake([111,13.2],[111.4,16.5],[112,20.6],[112,25],[105.6,25],[105.4,21],[103,19.4],[97.6,17.2],[90,15.6],[90,13.2],[97.5,13.2],[98.4,14.8],[104.5,17.4],[106.3,16.8],[106,13.2])],
  shafts:[[[24.5,3],[N(150),2.7]],[[N(150),2.7],[N(103),2.6]]],
  screws:[{x:24.5,y:4.2,z:3,r:2.59,blades:5,shaft:16,rise:.3},{x:33.9,y:11.6,z:3.3,r:2.78,blades:4,shaft:20,rise:.7}],
  skegs:[[[27,4.2],[31,3.9],[36,.1],[88,0],[70.6,.97],[53.3,2.55],[43.7,3.85],[33.9,5.2],[28,6.1]]],
  rudders:[{x:14.5,x2:21.9,y:4.3,z:.1,z2:7.5,side:[[14.5,7.6],[21.9,6.9],[19.9,.1],[16.2,.1]]}],keels:[80,175,1.7],
  zones:[['conning',N(87.5),N(85),18,31,0],['tower',N(107),N(96),23,45],['bridge',N(115),N(82),25,30],['secondCon',N(145),N(140),25,31],['directors',N(153),N(138),27,37],['funnel',N(135),N(125.8),23,37],['funnel',N(113),N(104.8),23,37],['platforms',N(124),N(93),18.9,19.4,14]],
  thickNote:1,aerials:[[[N(105),54],[N(134.6),45]],[[N(105),52],[N(20),21.5]],[[N(134.6),44],[N(200),19]]],
  degauss:0,rails:[[2,N(166)-3],[N(46),L0()-2]],anchor:[[266.9,19]],man:N(30),breakwaters:[[[N(43.7),0],[N(46.3),8.2]]],capstans:[[N(22.7),1.9,N(6)]],hatches:[[N(31),0],[N(14),0],[N(38),3.3],[N(186),4],[N(195),0],[N(204),3]],
  strutId:(x,z,y)=>x<30?'crane':x<45&&z<20&&y>5?'catapult':'masts',
  levels:null,tones:{cold:'#d7e6ea',gasoline:'#e0b7a0',mess:'#efe6cd',steering:'#cfd8dc',generator:'#b9c9a8',pumps:'#cfd8dc'}}
function L0(){return iowa.L}
const w=(id,a,b,y,y2,name)=>[id,N(a),N(b),y,y2,name],twin=(a,b,y,y2,list,id='cabins')=>list.map((t,i)=>{const s=(a-b)/list.length;return w(id,a-i*s,a-(i+1)*s,y,y2,t)}),port=(...q)=>q.flat()
const at=y=>iowa.forms.filter(f=>f[3]==='slab'&&Math.abs(f[0]+f[1]-y)<.01).sort((a,b)=>Math.max(...b[2].map(p=>p[1]))-Math.max(...a[2].map(p=>p[1])))[0][2].map(([f,h])=>[iowa.L*(1-f),h]).sort((a,b)=>a[0]-b[0])
ship.levels=[
  [{name:'Second superstructure deck',id:'house',z:20.95,edge:at(10.1),rooms:[...twin(109,103.6,3.3,7.2,['W. R. 0210','W. R. 0208','W. R. 0206']),...twin(109,103.6,-7.2,-3.3,['W. R. 0209','W. R. 0207','W. R. 0205']),w('uptake',112.5,109.2,-2.4,2.4,'Air intake'),w('uptake',109.2,102.8,-2.4,2.4,'Uptake'),w('admiral',99.4,95.2,3,6.5,'War plans officer'),w('admiral',99.4,95.2,0,3,'Admiral’s pantry'),w('admiral',99.4,95.2,-6.5,-3,'Admiral’s stateroom'),w('admiral',99.4,95.2,-3,0,'Lobby'),w('admiral',95.2,90.6,0,7.3,'Guests’ cabin'),w('admiral',95.2,88.8,-7.3,0,'Admiral’s cabin'),w('admiral',90.6,88.8,.2,6,'Guests’ stateroom')]}],
  [{name:'First superstructure deck',id:'house',z:18.45,edge:at(7.6),rooms:[...twin(135,131.4,3,8,['W. R. 0140','Chaplain']),...twin(127.6,119.4,3,8,['W. R. 0136','W. R. 0134','W. R. 0132','W. R. 0130']),...twin(127.6,119.4,-8,-3,['W. R. 0135','W. R. 0133','W. R. 0131','W. R. 0129']),w('uptake',137,130.8,-2.4,2.4,'Uptake'),w('uptake',130.8,128,-2.4,2.4,'Air intake'),w('uptake',128,124.6,-2.4,2.4,'Uptake'),w('service',124.6,119.6,-2.4,2.4,'Washrooms'),w('cabins',119.4,115.6,3,8,'W. R. 0128'),w('cabins',119.4,115.6,-8,-3,'W. R. 0127'),w('service',119.6,115.6,-2.4,2.4,'Officers’ bunkroom'),w('service',115.4,111.7,-2.4,2.4,'Fan room'),w('uptake',109.7,102,-2.4,2.4,'Uptake'),...twin(111.4,103.6,3,8,['W. R. 0122','Assistant gunnery officer','W. R. 0118','W. R. 0116']),...twin(111.4,103.6,-8,-3,['W. R. 0121','Assistant engineer','W. R. 0117','W. R. 0115']),w('cabins',145,141,2.8,6,'W. R. 0148'),w('cabins',145,141,-6,-2.8,'W. R. 0143'),w('cabins',141,137,2.8,8,'W. R. 0146, 0144'),w('cabins',141,136,-8,-2.8,'Warrant officers’ bunkroom'),w('service',145,141,-2.4,2.4,'Washroom'),w('service',149,145,-2,2,'Fan room, barber'),
    ...[[134.2,1],[134.2,-1],[113.6,1],[113.6,-1]].map(([n,s])=>w('second',n+1.8,n-1.8,s*9.2-1.9,s*9.2+1.9,'5-inch handling room')),w('captain',101,95,-6.3,0,'Captain’s cabin')]}],
  [{name:'Third deck',id:'decks',hull:1,z:10.05,rooms:[...[143,127,111,95].map(n=>w('boiler',n-1,n-7,-8.8,-1.7,'Over the boilers')),...[143,127,111,95].map(n=>w('boiler',n-1,n-7,1.7,8.8,'Over the boilers')),w('passage',151,87,-1.5,1.5,'Passage'),...[['Evaporators, shops',151,143],['Machine shop',135,127],['Quarters',119,111],['Quarters',103,95]].flatMap(([t,a,b])=>[w('crew',a,b,1.7,10,t),w('crew',a,b,-10,-1.7,t)]),w('radio',84,79.4,-4,4,'Radio central'),w('crew',86.8,84,-6,6,'Central station'),w('crew',87,79,6,10,'Quarters'),w('crew',87,79,-10,-6,'Quarters'),w('sick',68.6,60.8,-6,6,'Sick bay'),w('crew',50,43,-8,8,'Mess attendants'),w('crew',43,36,-6,6,'Quarters'),w('stores',36,28,-5,5,'Main issue room'),w('stores',28,20,-4,4,'Canvas and awnings'),w('stores',20,12,-3,3,'Paint mixing'),w('stores',12,6,-2,2,'Stores'),w('crew',181,166,-13,13,'Crew’s quarters'),w('laundry',204,196,-9,9,'Laundry'),w('laundry',196,189,-10,10,'Tailor, cobbler'),w('stores',209,204,-6,6,'Aviation stores'),w('crew',189,181,-12,12,'Crew’s quarters')]}],
  [{name:'First platform',id:'decks',hull:1,z:6.95,from:N(212)}],[{name:'Second platform',id:'decks',hull:1,z:3.8,from:N(178)}],[{name:'Hold',id:'decks',hull:1,z:1.95,from:N(166)}]]
export const {draw,hull,kit}=steelDraw(ship)
