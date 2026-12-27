import {BRICK,CLOTH,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/dehaar.js'

// De Haar at Haarzuilens near Utrecht. Outlines from OpenStreetMap in metres around 4.9864 E, 52.1212 N.
// Heights from photographs fitted to the plan by the round towers and corners. Level 0 is the water of the moat.
const EDGE=434
const WATERS=[
  [[-199,-96],[-228,182],[-227,188],[-223,191],[-215,193],[-133,176],[-130,172],[-127,171],[-126,174],[50,152],[118,151],[113,183],[104,202],[104,215],[106,222],[119,235],[123,243],[122,258],[118,284],[95,315],[90,327],[90,333],[99,346],[98,354],[102,362],[104,373],[98,393],[99,406],[102,418],[109,418],[114,422],[115,434],[118,436],[170,436],[170,430],[160,414],[159,406],[169,395],[183,371],[181,362],[177,356],[167,349],[158,339],[151,335],[132,333],[127,327],[128,305],[137,277],[133,268],[134,260],[139,249],[132,230],[120,222],[113,212],[112,208],[124,179],[122,142],[112,101],[101,81],[100,64],[97,60],[87,60],[86,62],[91,70],[100,108],[108,121],[108,132],[103,135],[-120,160],[-126,162],[-128,161],[-212,184],[-216,183],[-219,180],[-217,161],[-219,159],[-212,103],[-209,103],[-199,-14],[-190,-91],[-197,-95],[-171,-349],[-167,-408],[-171,-405],[-179,-330]],
  [[-64,-113],[-65,-109],[-60,-99],[-46,-102],[-25,-101],[-20,-103],[-15,-70],[-48,-37],[-58,-41],[-57,-44],[-68,-41],[-87,-29],[-44,43],[31,33],[82,38],[82,48],[95,48],[93,36],[97,17],[95,3],[89,-9],[95,-17],[115,-20],[115,-31],[98,-31],[89,-35],[86,-77],[87,-115],[81,-115],[81,-109],[77,-107],[-49,-114],[-56,-117]],
  [[285,-26],[302,-27],[307,-31],[319,-48],[320,-59],[309,-77],[306,-111],[294,-109],[276,-89],[277,-83],[271,-77],[264,-81],[255,-92],[250,-93],[238,-89],[234,-84],[233,-78],[234,-66],[232,-62],[228,-62],[222,-69],[212,-72],[193,-75],[175,-70],[154,-56],[137,-35],[119,-31],[119,-20],[154,-13],[170,-6],[187,6],[209,10],[221,9],[232,6],[244,-4],[252,-15],[257,-37],[263,-41],[272,-37]],
  [[303,-436],[296,-419],[297,-408],[290,-396],[282,-388],[271,-380],[262,-380],[254,-368],[249,-357],[253,-340],[266,-325],[269,-317],[269,-314],[263,-306],[249,-304],[246,-301],[252,-288],[254,-275],[264,-277],[273,-289],[293,-303],[297,-320],[293,-333],[289,-338],[292,-345],[296,-339],[300,-340],[301,-345],[297,-349],[297,-356],[311,-366],[323,-368],[331,-362],[335,-362],[349,-382],[349,-403],[345,-415],[346,-425],[353,-436]],
  [[-12,-278],[-20,-275],[-29,-265],[-33,-248],[-27,-233],[-13,-224],[-15,-130],[-11,-130],[-11,-133],[0,-132],[0,-129],[4,-129],[6,-224],[19,-232],[27,-248],[22,-266],[16,-273],[7,-278],[9,-436],[-8,-436]],
  [[276,-243],[272,-270],[264,-274],[255,-272],[252,-202],[242,-178],[243,-167],[256,-147],[279,-143],[293,-113],[305,-114],[307,-119],[305,-138],[292,-160],[291,-200],[282,-218]],
  [[198,-398],[169,-370],[163,-361],[159,-346],[161,-338],[167,-332],[190,-319],[203,-309],[204,-303],[203,-296],[190,-270],[191,-265],[195,-263],[210,-270],[220,-278],[233,-292],[236,-303],[230,-312],[205,-324],[198,-331],[191,-347],[191,-358],[195,-370],[215,-402],[244,-436],[222,-436],[212,-417]],
  [[-122,-255],[-130,-282],[-116,-211],[-96,-138],[-97,-135],[-102,-135],[-103,-139],[-120,-141],[-125,-147],[-128,-147],[-131,-144],[-133,-136],[-139,-131],[-166,-125],[-164,-111],[-143,-114],[-137,-118],[-93,-130],[-92,-125],[-82,-122],[-82,-136],[-86,-140],[-116,-248]],
  [[81,-119],[87,-119],[93,-182],[105,-362],[102,-377],[95,-383]],
  [[-388,-379],[-375,-379],[-365,-371],[-273,-149],[-339,-119],[-339,-110],[-306,-36],[-244,-62],[-245,-64],[-306,-39],[-337,-112],[-336,-118],[-270,-146],[-265,-132],[-263,-133],[-359,-369],[-357,-372],[-346,-378],[-361,-373],[-372,-396],[-436,-368],[-436,-361]],
  [[-267,264],[-333,436],[-308,436],[-307,432],[-297,420],[-299,404],[-292,398],[-270,401],[-271,406],[-258,423],[-258,436],[-246,436],[-257,399],[-310,394],[-261,262],[-263,260]],
  [[-348,436],[-268,229],[-269,228],[-323,358],[-338,356],[-352,357],[-384,283],[-311,247],[-312,245],[-422,296],[-390,286],[-344,396],[-341,406],[-353,436]],
  [[300,392],[296,389],[291,436],[297,436],[300,395],[307,392],[365,436],[368,436],[306,388],[315,250],[341,255],[382,272],[386,275],[387,279],[377,436],[379,436],[390,283],[393,275],[371,263],[345,253],[330,247],[315,245],[313,248],[303,387],[305,390]],
  [[376,-337],[375,-328],[370,-314],[343,-275],[337,-262],[333,-248],[334,-229],[336,-230],[337,-254],[351,-282],[375,-318],[380,-335],[385,-341],[387,-361],[401,-368],[416,-384],[432,-383],[436,-378],[436,-382],[433,-385],[416,-386],[410,-384],[401,-371],[386,-367],[393,-436],[390,-435],[381,-343],[375,-339],[360,-340]],
  [[-150,-151],[-133,-148],[-131,-150],[-143,-164],[-141,-169],[-134,-174],[-131,-183],[-134,-194],[-143,-200],[-144,-207],[-148,-205],[-149,-185],[-159,-164],[-155,-155]],
  [[399,180],[381,173],[372,178],[364,188],[354,211],[345,221],[335,227],[329,238],[330,240],[436,284],[436,280],[410,271],[333,237],[337,228],[357,212],[368,187],[378,177],[394,184],[436,187],[436,182]],
  [[-276,-281],[-251,-293],[-297,-420],[-302,-418],[-256,-294],[-275,-287],[-277,-284]]
]
const ISLANDS=[
  [[66,-101],[71,-100],[77,-94],[76,-89],[70,-84],[75,-55],[74,-24],[37,-19],[38,-6],[72,-12],[79,-5],[86,17],[82,29],[79,31],[78,30],[32,28],[32,21],[26,18],[25,12],[32,5],[32,-1],[35,-5],[34,-18],[21,-40],[17,-42],[2,-33],[8,-24],[10,-13],[15,-14],[18,-12],[19,-8],[15,-3],[12,-3],[8,-8],[-20,-4],[-25,-11],[-31,-12],[-33,-17],[-31,-19],[-34,-24],[-26,-35],[-23,-32],[-12,-45],[-11,-54],[-4,-55],[-2,-52],[-1,-49],[-5,-45],[0,-38],[15,-46],[6,-74],[2,-102],[11,-105],[11,-101],[24,-101],[60,-94]],
  [[-351,361],[-337,359],[-324,361],[-338,395]]
]
// Paths of the park and the gardens.
const PATHS=[
  [[166,-220],[207,-246],[249,-272],[275,-279],[300,-294],[324,-308],[330,-315]],
  [[275,-279],[291,-259],[303,-239]],
  [[166,-220],[164,-231],[168,-257],[168,-281],[163,-300],[149,-330]],
  [[9,-120],[11,-220],[18,-221],[26,-230],[30,-236],[32,-248],[32,-257],[30,-263],[25,-271],[19,-277],[12,-281],[13,-330]],
  [[76,-117],[87,-330]],
  [[116,-119],[111,-141],[112,-155],[123,-173],[139,-192],[166,-220]],
  [[29,-119],[27,-206],[24,-213],[18,-221]],
  [[56,-81],[66,-90]],
  [[66,-90],[65,-92],[66,-95],[69,-96],[72,-95],[73,-93],[72,-90],[70,-88],[67,-89]],
  [[76,-117],[80,-117]],
  [[48,-60],[67,-58]],
  [[45,-66],[53,-83]],
  [[41,-56],[44,-56],[48,-59],[48,-62],[47,-65],[43,-66],[39,-64],[38,-61],[38,-60],[40,-57]],
  [[39,-64],[24,-77]],
  [[39,-58],[21,-48]],
  [[21,-48],[15,-44]],
  [[48,-37],[44,-56]],
  [[40,26],[36,24],[35,20],[35,-3],[37,-4],[34,-30],[35,-37]],
  [[24,38],[33,37],[41,37]],
  [[41,37],[40,36],[40,26]],
  [[40,26],[78,27],[85,17],[78,-3],[72,-9],[37,-4]],
  [[123,21],[107,39],[105,54]],
  [[117,-1],[132,0],[157,3],[165,3],[175,4],[203,11],[220,12],[232,10],[241,6],[247,0],[251,-8],[255,-14],[273,-26],[279,-25],[286,-23],[291,-23],[302,-25],[310,-28]],
  [[310,-28],[321,-44],[324,-52],[325,-60],[324,-68],[322,-74],[314,-85],[311,-90],[311,-97],[312,-113]],
  [[310,-28],[324,-29],[330,-28]],
  [[324,-308],[314,-282],[307,-257],[303,-239],[303,-189],[307,-173],[313,-160],[322,-145],[330,-134]],
  [[303,-239],[330,-229]],
  [[300,-294],[303,-305],[305,-317],[305,-330]],
  [[281,254],[270,280],[263,302],[258,323],[256,330]],
  [[227,330],[225,326],[214,308],[204,292],[198,278],[277,264]],
  [[130,158],[130,162],[131,168],[137,176],[147,185],[157,190],[162,196],[176,205],[202,225],[208,238],[211,242],[229,245],[245,250],[257,244],[278,251],[281,254]],
  [[294,220],[281,254]],
  [[330,245],[233,208],[199,193],[165,174],[143,164]],
  [[134,31],[137,53],[139,76],[143,89],[148,98],[157,116],[158,125],[156,136],[151,148]],
  [[137,53],[102,74],[87,76]],
  [[137,53],[105,54]],
  [[198,278],[171,245],[158,231],[147,222],[134,213],[105,199],[90,196],[37,187],[28,176],[19,169],[-42,176],[-52,184],[-69,187],[-74,190],[-80,203],[-84,215],[-94,226],[-92,245],[-93,272],[-100,275],[-105,298],[-98,320]],
  [[30,83],[87,76]],
  [[46,83],[72,103],[105,129]],
  [[87,76],[72,103]],
  [[77,42],[71,50]],
  [[105,54],[98,55],[74,51],[49,42],[41,37]],
  [[71,50],[46,81]],
  [[41,37],[46,83]],
  [[30,83],[24,38]],
  [[28,83],[27,80],[25,78],[23,77],[20,77],[17,49],[12,50],[10,46],[8,44],[5,43],[2,42]],
  [[2,42],[-2,43],[-5,46],[-6,49],[-7,52],[-11,52],[-8,81],[-11,82],[-13,84],[-14,86],[-14,89],[-13,91],[-11,93],[-9,94],[-6,94],[-3,123],[2,122],[3,125],[6,128],[9,129],[13,129],[18,127],[22,122],[22,120],[25,119],[22,91],[27,88],[28,83]],
  [[-5,97],[23,94]],
  [[-22,44],[-10,135],[36,129],[30,83]],
  [[-9,78],[19,75]],
  [[-19,89],[-32,91],[-47,94],[-63,82]],
  [[-37,49],[-24,140]],
  [[46,83],[53,132],[-74,146],[-138,94],[-142,90]],
  [[13,129],[14,136]],
  [[-142,299],[-134,295],[-125,194],[-127,179]],
  [[-123,56],[-110,52],[-106,56],[-103,58],[-99,58],[-92,57],[-88,53],[-86,44],[-53,33]],
  [[-94,58],[-93,62]],
  [[-146,63],[-123,56]],
  [[-142,90],[-169,95],[-169,103]],
  [[-135,134],[-158,140]],
  [[-158,140],[-171,115],[-179,114]],
  [[-179,114],[-178,109]],
  [[-179,114],[-198,113],[-202,118],[-207,161],[-203,167],[-195,170],[-153,157],[-158,140]],
  [[-248,186],[-238,148],[-220,-33]],
  [[-248,186],[-241,189]],
  [[-261,222],[-248,186]],
  [[-72,323],[-77,317],[-80,314],[-84,313],[-89,315],[-98,320]],
  [[-60,330],[-63,324],[-66,322],[-72,323],[-74,326],[-78,329]],
  [[-261,222],[-283,276],[-304,330]],
  [[-220,-33],[-330,-2]],
  [[-251,-10],[-296,5]],
  [[-247,-11],[-252,-24]],
  [[-165,-50],[-170,-74],[-180,-107],[-179,-115],[-177,-125],[-168,-140]],
  [[-151,-36],[-125,-44]],
  [[-156,7],[-139,2]],
  [[-123,56],[-156,-52]],
  [[-131,30],[-109,23]],
  [[-107,25],[-123,56]],
  [[-104,25],[-94,58]],
  [[-117,15],[-119,20],[-118,26],[-116,31],[-111,34],[-107,35],[-101,35],[-97,32],[-93,28],[-92,23],[-92,17],[-95,13],[-97,11],[-101,8],[-107,8],[-112,10],[-116,13]],
  [[-107,25],[-104,25],[-102,23],[-102,22],[-102,19],[-105,18],[-106,18]],
  [[-106,18],[-108,19],[-109,21],[-107,25]],
  [[-113,-4],[-106,18]],
  [[-112,-6],[-88,-13]],
  [[-114,-7],[-115,-6],[-114,-4],[-113,-4]],
  [[-139,2],[-109,20]],
  [[-139,2],[-115,-5]],
  [[-125,-44],[-114,-7]],
  [[-125,-44],[-101,-51]],
  [[-101,-51],[-88,-13]],
  [[-76,-58],[-93,-30]],
  [[-101,-51],[-76,-58]],
  [[-92,-32],[-53,33]],
  [[-88,-13],[-104,18]],
  [[-102,20],[-67,10]],
  [[-88,-13],[-72,40],[-102,23]],
  [[-53,33],[-45,47],[-22,44]],
  [[-22,44],[1,41]],
  [[1,41],[24,38]],
  [[-38,-52],[-20,-71],[-23,-91]],
  [[-110,-253],[-84,-152],[-78,-143]],
  [[-55,-80],[-59,-96],[-78,-96]],
  [[-110,-253],[-91,-272]],
  [[-141,-286],[-120,-291]],
  [[-84,-330],[-84,-304],[-109,-297],[-108,-294],[-81,-301]],
  [[-81,-295],[-111,-287],[-121,-330]],
  [[-81,-330],[-81,-301]],
  [[-109,-319],[-100,-320],[-100,-317],[-104,-317],[-100,-305],[-95,-306],[-95,-313]],
  [[-118,-325],[-90,-328],[-90,-308]],
  [[-98,-308],[-99,-315],[-95,-316],[-95,-325],[-113,-323],[-108,-303],[-105,-304],[-109,-322],[-97,-323],[-97,-318]],
  [[-120,-327],[-93,-330]],
  [[-87,-330],[-87,-306],[-110,-300],[-115,-322]],
  [[-108,-317],[-106,-317],[-102,-302]],
  [[-85,-298],[-109,-291],[-118,-327]],
  [[-120,-291],[-110,-253]],
  [[-91,-272],[-96,-291]],
  [[-91,-272],[-75,-293]],
  [[-81,-301],[-81,-295]],
  [[-92,-328],[-93,-307]],
  [[-74,-330],[-75,-293]],
  [[-75,-293],[-76,-189],[-78,-143]],
  [[-38,-251],[-75,-251]],
  [[-16,-330],[-17,-282],[-25,-277],[-31,-272],[-36,-262],[-38,-256],[-38,-247],[-36,-239],[-32,-232],[-23,-223],[-18,-221],[-21,-121]],
  [[-75,-296],[-46,-295],[-34,-294],[-29,-291],[-20,-280]],
  [[-131,-330],[-120,-291]],
  [[-145,-253],[-155,-238],[-164,-235]],
  [[-168,-140],[-157,-131],[-152,-131],[-144,-138],[-136,-142],[-132,-145],[-124,-157],[-119,-175],[-120,-189],[-124,-201],[-132,-210],[-138,-213],[-130,-223],[-128,-226],[-127,-232],[-127,-241],[-129,-246],[-131,-250],[-134,-253],[-140,-254],[-145,-253],[-147,-271],[-147,-275],[-141,-286]],
  [[-138,-213],[-146,-209],[-158,-205]],
  [[-168,-140],[-165,-146],[-164,-155],[-165,-161],[-157,-213],[-159,-222],[-168,-249],[-169,-256],[-168,-264],[-166,-270],[-163,-276],[-157,-280],[-150,-284],[-141,-286]],
  [[-220,-33],[-206,-187],[-203,-205],[-201,-226],[-201,-242],[-193,-330]]
]
const CASTLE=[[-29.6,-31.3],[-28,-29.7],[-33.6,-23.7],[-30.6,-19.3],[-32.7,-14.4],[-28.1,-11.4],[-24.7,-11.2],[-19.7,-3.8],[8.3,-7.7],[12,-3.2],[18.2,-5.3],[19.2,-8.5],[15.3,-13.9],[10,-12.6],[9,-19],[7.7,-22.2],[1.7,-33.2],[6.4,-35.9],[3.9,-40.5],[-4,-43.2],[-1.4,-48.7],[-4.1,-54.6],[-10.6,-53.9],[-11.9,-47.4],[-23,-32.4],[-25.8,-35.3]]
const BRIDGE=[[1,-32],[17,-41.6],[15,-46.4],[-2,-40]],FORT=[[-10.5,-88],[-17,-87],[-18,-99],[-10.5,-98]]
const mix=(a,b,t)=>a+(b-a)*t,box=r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]
const far=(r,x,z)=>{let d=1e9;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
const town=townOf(around),BOXES=WATERS.map(box),wet=(x,z)=>within(CASTLE,x,z)||within(BRIDGE,x,z)||within(FORT,x,z)||WATERS.some((r,i)=>{const [a,b,c,d]=BOXES[i];return x>a&&x<c&&z>b&&z<d&&within(r,x,z)})&&!ISLANDS.some(r=>within(r,x,z))
const shore=(x,z)=>{let d=1e9;for(let i=0;i<WATERS.length;i++){const [a,b,c,e]=BOXES[i];if(x>a-12&&x<c+12&&z>b-12&&z<e+12)d=Math.min(d,far(WATERS[i],x,z))}for(const r of ISLANDS)if(Math.abs(x)<100&&Math.abs(z)<130)d=Math.min(d,far(r,x,z));return d}
const Y=1.3
/** Flat land; the moats and the lake lie a little deeper. */
export function land(x,z,natural){
  if(Math.abs(x)>=EDGE||Math.abs(z)>=EDGE)return Math.max(1.1,Math.min(natural*.5,1.8))
  if(wet(x,z))return -2.2
  return .35+Math.min(Y-.35,shore(x,z)*.5)
}
const RED='#b39485',DARK='#997667',PALE='#c8ae9e',STONE='#c9bda6',ROOF='#5f646c',LEAD='#a3aab1',SHUT='#a92f2c',WHITE='#ece7dc',OAK='#4b3530',BOARD='#6d4037',BLACK='#2f3034',LEAF='#4d6536'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:ROOF,metal:'#35373a'}),{rows,block,arch,loose}=m,n=nordic(k,m,{brick:DARK,pale:STONE,copper:ROOF,tile:ROOF,gold:'#b99a4a'})
  const {up,put,slope}=fieldwork(k,m,n,{stone:RED,red:DARK}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),span=(a,b,c)=>Array.from({length:c},(_,i)=>mix(a,b,c>1?i/(c-1):0))
  const none={n:1,kind:'rect',over:false,sill:false,rim:0},tall={...none,w:1.25,h:3,frame:['#4d302b',.07],bars:[2,5,'#5d3d36'],deep:.3,shut:1.35},mean={...tall,w:1.05,h:2.1,bars:[2,3,'#5d3d36'],shut:1},small={...none,w:.7,h:1.1,frame:['#4d302b',.05],bars:[2,2,'#5d3d36'],deep:.25,shut:1.1},tiny={...none,w:.6,h:.75,back:'dark',deep:.3},plain={...mean,shut:0},green={...none,w:.95,h:1.9,kind:'round',frame:['#2f5a45',.08],bars:[2,3,'#2f5a45'],deep:.2},gothic={...none,w:.8,h:2.5,kind:'pointed',deep:.4,frame:[STONE,.12],bars:[2,4,'#6b6a66']},door=(w,h)=>({...none,w,h,kind:'round',back:'door',deep:.5})
  const brick=(ink,draw)=>k.using({ink,kind:BRICK},draw),beams=(list,w=.14,ink=OAK,h=w)=>loose(ink,WOOD,()=>{for(const [a,b] of list)k.beam(a,b,w,h)}),lead=(...p)=>loose(LEAD,PLAIN,()=>{for(let i=0;i<p.length-1;i++)k.beam(p[i],p[i+1],.15,.1)}),slates=(...q)=>slope(ROOF,SLATE,...q)
  /* Boards in red with white arrows, the colours of the family on every shutter. */
  const arrows=(f,u,y,w,h,o=.05,back=SHUT)=>{if(back)loose(back,PLAIN,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],o));const c=Math.max(1,Math.round(h/.5)),e=h/c;loose(WHITE,PLAIN,()=>{for(let i=0;i<c;i++){const v=y+i*e+e*.12;n.sheet(f,[[u-w*.38,v],[u,v+e*.42],[u,v+e*.72],[u-w*.38,v+e*.3]],o+.012);n.sheet(f,[[u,v+e*.42],[u+w*.38,v],[u+w*.38,v+e*.3],[u,v+e*.72]],o+.012)}})}
  const dress=(f,list)=>{for(const [y,us,o] of list)for(const u of us){const w=o.w;if(o.shut)for(const s of [-1,1])arrows(f,u+s*(w/2+.27),y+.02,.4,o.shut,.07);if(w>.65&&o.kind==='rect'){loose(STONE,PLAIN,()=>block(f,u-w/2-.12,u+w/2+.12,y-.16,y,.09,-.1));loose(DARK,PLAIN,()=>{const p=n.bow(u,y+o.h+.04,w+.3,.12,4),q=n.bow(u,y+o.h+.3,w+.42,.14,4);for(let i=0;i<4;i++)n.sheet(f,[p[i+1],p[i],q[i],q[i+1]].reverse(),.02)})}}}
  const worn=(f,u0,u1,y0,y1,list=[],every=.34)=>{const r=rows(f,list.map(([y,us,o])=>[y,us,{n:1,w:o.w+(o.shut?1.1:0),h:o.h,over:false,sill:false}]));n.patches(f,u0,u1,Math.max(y0,2),y1,Math.round((u1-u0)*(y1-y0)*every),r,{inks:[DARK,PALE,'#a57b6b','#8b6456','#b99686']});n.patches(f,u0,u1,.4,2.4,Math.round((u1-u0)*1.6),r,{inks:['#8b6a5c','#9f7d6e','#bda996']})}
  const walls=(ring,y0,y1,list=[],{ink=RED,skip=[]}={})=>{const f=facesOf(ring);brick(ink,()=>k.solid(ring,y0,y1,{under:false,openings:list.flatMap(([i,l])=>rows(f[i],l))}));f.forEach((g,i)=>{if(skip.includes(i))return;const own=list.filter(l=>l[0]===i).flatMap(l=>l[1]);worn(g,.1,g.long-.1,y0,y1-.2,own);dress(g,own)});return f}
  const front=(a,b,depth)=>{const f=face(a,b);return [a,b,f.at(f.long,-depth),f.at(0,-depth)]}
  const frieze=(f,y,u0=.1,u1=f.long-.1,every=.62)=>n.arches(f,u0,u1,y,{every,rise:.16,out:.16,thick:.13,foot:.22,ink:DARK}),strip=(f,y,h=.22,ink=STONE,out=.06)=>loose(ink,PLAIN,()=>block(f,0,f.long,y,y+h,out,-.05))
  const merlons=(ring,y,{thick=.45,w=1.1,gap=.6,h=.85,only}={})=>facesOf(ring).forEach((f,i)=>{if(only&&!only.includes(i))return;const c=Math.max(1,Math.round((f.long+gap)/(w+gap))),e=(f.long+gap)/c;brick(RED,()=>{for(let j=0;j<c;j++)k.solid([f.at(j*e,.1),f.at(j*e+e-gap,.1),f.at(j*e+e-gap,.1-thick),f.at(j*e,.1-thick)],y,y+h,{under:false})});loose(STONE,PLAIN,()=>{for(let j=0;j<c;j++)block(f,j*e-.04,j*e+e-gap+.04,y+h,y+h+.12,.16,.04-thick)})})
  const chimney=(x,z,y0,y1,{w=1,d=.75,ux=.99,uz=-.14}={})=>{const f={x,z,ux,uz};brick(RED,()=>{k.box(f,w,d,y0,y1);k.box(f,w+.22,d+.22,y1-.75,y1-.5);k.box(f,w+.22,d+.22,y1,y1+.2)});loose('#a89a6a',PLAIN,()=>{for(const s of [-.25,.25])k.cone(x+s*w*ux,z+s*w*uz,.18,.14,y1+.2,y1+.75,6)})}
  const spike=(x,z,y,h=1.6)=>n.vane(x,z,y,h)
  /* Roof over a rectangle: steep, with a flatter foot and lead on the hips. ridge: share of the length that stays level. */
  const hip=(ring,y,top,{over=.45,ridge=1,spikes=true}={})=>{const o=grow(ring,over),a=dist(ring[0],ring[1]),b=dist(ring[1],ring[2]),w=Math.min(a,b),q=grow(ring,-w*.13),c=[(ring[0][0]+ring[2][0])/2,(ring[0][1]+ring[2][1])/2],h=Math.max(.3,(Math.max(a,b)-w)/2*ridge+.3),d=a>=b?[(ring[1][0]-ring[0][0])/a,(ring[1][1]-ring[0][1])/a]:[(ring[2][0]-ring[1][0])/b,(ring[2][1]-ring[1][1])/b],e=[[c[0]-d[0]*h,c[1]-d[1]*h],[c[0]+d[0]*h,c[1]+d[1]*h]],T=a>=b?[e[0],e[1],e[1],e[0]]:[e[0],e[0],e[1],e[1]],y1=y+(top-y)*.17
    for(let i=0;i<4;i++){const j=(i+1)%4;slates(up(o[i],y-.05),up(o[j],y-.05),up(q[j],y1),up(q[i],y1));slates(up(q[i],y1),up(q[j],y1),up(T[j],top),up(T[i],top));lead(up(o[i],y),up(q[i],y1+.04),up(T[i],top+.03));lead(up(o[i],y-.02),up(o[j],y-.02))}lead(up(e[0],top+.04),up(e[1],top+.04));if(spikes)for(const p of e)loose(LEAD,PLAIN,()=>{k.cone(...p,.12,.03,top-.1,top+1,6);k.cone(...p,.16,.16,top+.35,top+.5,6)});return e}
  /* A stepped gable between two points, standing across a roof. */
  const steps=(a,b,y0,top,{thick=.55,c=6,ink=RED}={})=>{const f=face(a,b),w=f.long;for(let i=0;i<2*c;i++){const j=i<c?i:2*c-1-i,y=y0+.7+(top-y0)*(j+.45)/c,u=w*i/(2*c),q=[f.at(u,0),f.at(u+w/(2*c),0),f.at(u+w/(2*c),-thick),f.at(u,-thick)];brick(ink,()=>k.solid(q,y0-.4,y,{under:false}));loose('#a5996f',PLAIN,()=>k.solid(grow(q,.06),y,y+.13,{under:false}))}brick(ink,()=>k.box(f.frame(w/2,-thick/2),.7,.7,top,top+1.5))}
  const saddle=(ring,y,top,{over=.4,ends=[1,1],ink=ROOF,gable=[RED,BRICK]}={})=>{const f=facesOf(ring),a=(i,u,q,o)=>n.at(f[i],u,q,o),L=f[0].long,D=f[1].long,r=u=>a(0,u,top,-D/2),s=over*(top-y)/(D/2)*.7,x0=ends[0]?.25:0,x1=L+(ends[1]?.25:0);slope(ink,SLATE,a(0,-x0,y-s,over),a(0,x1,y-s,over),r(x1),r(-x0));slope(ink,SLATE,a(2,L-x1,y-s,over),a(2,L+x0,y-s,over),r(-x0),r(x1));lead(r(-x0),r(x1));k.using({ink:gable[0],kind:gable[1]},()=>{for(const [i,e] of [[1,ends[1]],[3,ends[0]]])if(e)put([a(i,0,y,0),a(i,D,y,0),a(i,D/2,top-.03,0)],[f[i].d?-f[i].d[1]:0,0,f[i].d?f[i].d[0]:0])})}
  /* Dormer with a steep little gable, white cheeks and a lead tip. o: how far behind the wall its front stands. */
  const dormer=(f,u,y,o,w=.62,h=.8)=>{const a=(du,q,d=0)=>n.at(f,u+du,y+q,o+d);loose('#d7d0c2',PLAIN,()=>k.polygon([a(-w/2,0),a(w/2,0),a(w/2,h),a(0,h+.75),a(-w/2,h)]));loose('#26282b',PLAIN,()=>k.polygon([a(-w*.3,.12,.03),a(w*.3,.12,.03),a(w*.3,h*.9,.03),a(-w*.3,h*.9,.03)]));for(const s of [-1,1]){slates(a(s*(w/2+.16),h-.12,.2),a(s*(w/2+.16),h-.12,-1.5),a(0,h+.95,-1.5),a(0,h+.95,.2));slates(a(s*w/2,0,0),a(s*w/2,0,-1.2),a(s*w/2,h,-1.2),a(s*w/2,h,0))}loose(LEAD,PLAIN,()=>k.beam(a(0,h+.9,.18),a(0,h+1.6,.18),.05))}
  const off=(p,o)=>p.map((q,i)=>{const e=p.length-1,N=j=>{const [a,b]=[p[j],p[j+1]],l=dist(a,b);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]};if(i===0||i===e){const v=N(i?e-1:0);return [q[0]+v[0]*o,q[1]+v[1]*o]}const v=N(i-1),w=N(i),s=o/(1+v[0]*w[0]+v[1]*w[1]);return [q[0]+(v[0]+w[0])*s,q[1]+(v[1]+w[1])*s]})
  /* Timber passage hung before a wall: boards, posts, brackets, a strip of slates above. */
  const gallery=(a,b,y,h,{out=.6,ink=BOARD,every=1.5,shields=false,roof=.55}={})=>{const f=face(a,b),L=f.long;k.using({ink,kind:WOOD},()=>k.solid([f.at(0,out),f.at(L,out),f.at(L,-.1),f.at(0,-.1)],y,y+h));const c=Math.max(2,Math.round(L/every));loose(OAK,WOOD,()=>{for(let i=0;i<=c;i++){const u=mix(.08,L-.08,i/c);block(f,u-.07,u+.07,y,y+h,out+.05,out-.05);k.beam(n.at(f,u,y-.75,0),n.at(f,u,y,out),.12)}for(const v of [0,h-.12])block(f,0,L,y+v,y+v+.12,out+.06,out-.05)});for(let i=0;i<c;i++)if(!shields?i%3===1:1){const u=mix(.08,L-.08,(i+.5)/c);i%2||!shields?arrows(f,u,y+h*.25,.5,h*.5,out+.02):shield(f,u,y+h*.25,.55,h*.55,out+.02)}if(roof)slates(n.at(f,0,y+h-.02,out+.15),n.at(f,L,y+h-.02,out+.15),n.at(f,L,y+h+roof,-.02),n.at(f,0,y+h+roof,-.02));return f}
  const shield=(f,u,y,w,h,o)=>loose(WHITE,PLAIN,()=>n.sheet(f,[[u,y],[u+w*.4,y+h*.35],[u+w/2,y+h],[u-w/2,y+h],[u-w*.4,y+h*.35]],o))
  const cone=(x,z,S,sides=10,turn=18)=>{const P=(i,[a,y])=>{const t=(i*360/sides+turn)/57.2958;return [x+a*Math.sin(t),y,z-a*Math.cos(t)]};n.turned(x,z,S,{n:sides,ink:ROOF,kind:SLATE,turn});loose(LEAD,PLAIN,()=>{for(let i=0;i<sides;i++){for(let j=0;j<S.length-1;j++)k.beam(P(i,S[j]),P(i,S[j+1]),.12,.09);k.beam(P(i,S[0]),P(i+1,S[0]),.12,.1)}})}
  const drum=(x,z,r,y0,y1,list=[],{foot=true,seg=36}={})=>{brick(RED,()=>{n.round(x,z,r,y0,y1,list,{n:seg,ink:RED})});if(foot)brick('#9c7a6b',()=>k.cone(x,z,r+.95,r+.04,-1.8,1.5,seg,{under:false}));for(const [b,own] of list)for(const [y,o] of own){const w=Math.max(...own.map(q=>q[1].w))+.3;dress(side(x,z,Math.sqrt(r*r-w*w/4),b,2),[[y,[1],o]])}
    for(let i=0,c=Math.round(r*(y1-y0)*2.2);i<c;i++){const b=k.roll()*360,y=.6+k.roll()*(y1-1.4);if(list.some(([q,own])=>Math.abs(((q-b+540)%360)-180)/57.3*r<1.6&&own.some(([v,o])=>y>v-.4&&y<v+o.h+.5)))continue;loose([DARK,PALE,'#a57b6b','#8b6456','#b99686'][Math.floor(k.roll()*5)],PLAIN,()=>n.sheet(side(x,z,r+.03,b,2),[[.6,y],[.85+k.roll()*.7,y],[1.3,y+.1],[.62,y+.1]],0))}}
  const lamp=(x,z,y)=>loose('#33363a',IRON,()=>{k.cone(x,z,.09,.05,y,y+3.1,6);k.cone(x,z,.16,.24,y+3.1,y+3.6,6);k.cone(x,z,.27,.02,y+3.6,y+3.9,6)})

  /* ---- Main castle: southern front ---- */
  const S=[[-25,-10.4],[-19.6,-4.4],[8.6,-8.3]],G=14.1,UP=18.3,TOP=23.8
  story(['Southern wing','Südflügel'],['Pierre Cuypers put the new walls on what was left of the ruin. A timber passage runs along the whole front, and above it lies a steep slate roof between stepped gables.','Pierre Cuypers setzte die neuen Mauern auf die Reste der Ruine. Ein hölzerner Gang läuft an der ganzen Front entlang, darüber liegt ein steiles Schieferdach zwischen Treppengiebeln.'],()=>{
    const I=off(S,-8.6),R=off(S,-4.3),ring=[...S,I[2],I[1],I[0]],sw=[[6.3,[2.6,6.7],tall],[12.1,[3.2,6.6],mean],[2.3,[4.6],tiny]],so=[[6.3,[1.7,7.4,13.6,16.2,20.1,22.7,25.4],tall],[12.1,[1.9,7,13.8,16.6,19.8,25.2],mean],[2.2,[2.4,6.4,9,13.2,17.6,21.6,24.4],tiny],[10.4,[4.6,18.4],{...tiny,w:.4,h:.7}]]
    walls(ring,-1.8,16.6,[[0,sw],[1,so]],{skip:[2,3,4,5]});for(let i=0;i<2;i++){gallery(S[i],S[i+1],G,2);const f=face(S[i],S[i+1]);frieze(f,G-.62);brick('#a78f7e',()=>put([n.at(f,-.4,-1.8,1.5),n.at(f,f.long+.4,-1.8,1.5),n.at(f,f.long,1.3,.03),n.at(f,0,1.3,.03)],[f.at(0,1)[0]-f.at(0)[0],.6,f.at(0,1)[1]-f.at(0)[1]]))}
    const T=off(S,-.35),J=off(S,-8.25);walls([...T,J[2],J[1],J[0]],16.4,UP,[[0,[[16.75,[2.2,4,5.8],{...small,shut:.8}]]],[1,[[16.75,[1.6,3,5.4,8.4,13.2,15.8,18.6,21.4,24.2],{...small,shut:.8}]]]],{skip:[2,3,4,5]})
    const E=off(S,.25),F=off(S,-8.85),y0=UP-.1;for(let i=0;i<2;i++){slates(up(E[i],y0),up(E[i+1],y0),up(R[i+1],TOP),up(R[i],TOP));slates(up(F[i+1],y0),up(F[i],y0),up(R[i],TOP),up(R[i+1],TOP));lead(up(E[i],y0),up(E[i+1],y0))}lead(up(R[0],TOP),up(R[1],TOP),up(R[2],TOP));lead(up(E[1],y0),up(R[1],TOP));loose(LEAD,PLAIN,()=>k.cone(...R[1],.14,.02,TOP,TOP+1.7,6))
    const f=face(S[1],S[2]),g=face(S[0],S[1]);steps(f.at(11.2,.1),f.at(11.2,-8.8),UP,TOP);steps(f.at(26.6,.1),f.at(26.6,-8.8),UP,TOP);steps(g.at(.6,.1),g.at(.6,-8.8),UP,TOP)
    for(const u of [3.4,7.6,14.2,17.2,20.2,23.4])dormer(f,u,20.1,-1.7);dormer(g,3,20.1,-1.7);dormer(g,5.6,20.1,-1.7);chimney(...f.at(6,-1.2),18,23.4);chimney(...f.at(20,-5.4),21,25.6);chimney(...f.at(11.4,-4.3),23,26.4,{w:.8})
    // Timber bay on a stone foot, with a spire.
    const o=11.6,P=(r,q)=>Array.from({length:5},(_,i)=>{const t=Math.PI*(i/4);return n.at(f,o-Math.cos(t)*r,q,Math.sin(t)*r*1.05)}),ringAt=r=>[...P(r,0).map(p=>[p[0],p[2]]),f.at(o+r,-.3),f.at(o-r,-.3)]
    for(const [a,b,ink] of [[[.12,9.4],[.5,10.4],STONE],[[.5,10.4],[.75,11.2],DARK],[[.75,11.2],[1.35,12],STONE]]){const q=P(...a),w=P(...b);k.using({ink,kind:PLAIN},()=>{for(let i=0;i<4;i++)put([q[i],q[i+1],w[i+1],w[i]],[f.at(o,1)[0]-f.at(o)[0],-.6,f.at(o,1)[1]-f.at(o)[1]])})}
    k.using({ink:BOARD,kind:WOOD},()=>k.solid(ringAt(1.35),12,16));const h=facesOf(ringAt(1.35));for(let i=0;i<4;i++){loose('#39444c',PLAIN,()=>n.sheet(h[i],[[.14,13],[h[i].long-.14,13],[h[i].long-.14,15],[.14,15]],.03));loose('#d8d0c0',PLAIN,()=>{block(h[i],h[i].long/2-.03,h[i].long/2+.03,13,15,.06,0);block(h[i],.1,h[i].long-.1,14.2,14.27,.06,0)});arrows(h[i],h[i].long/2,12.2,.6,.6,.03)}
    const q0=P(1.6,15.95),q1=P(1.1,17.2),q2=P(.75,19),tip=n.at(f,o,24.6,.3);for(let i=0;i<4;i++){slates(q0[i],q0[i+1],q1[i+1],q1[i]);k.using({ink:'#6b7178',kind:SLATE},()=>put([q1[i],q1[i+1],q2[i+1],q2[i]],[f.at(o,1)[0]-f.at(o)[0],0,f.at(o,1)[1]-f.at(o)[1]]));slates(q2[i],q2[i+1],tip,tip)}spike(tip[0],tip[2],24.3,1.6);loose(STONE,PLAIN,()=>{k.box(f.frame(9.6,.25),.7,.6,1.2,3.2);k.box(f.frame(9.6,.25),.4,.35,3.2,4.7)});beams([[n.at(f,9.6,4.8,.12),n.at(f,9.6,14,.12)]],.12,'#4c4f52')
  })
  story(['South-western tower','Südwestturm'],['The south-western tower carries a passage of painted boards under its slate cone. The slim bay with a lantern beside it hides a stair.','Der Südwestturm trägt unter seinem Schieferkegel einen Gang aus bemalten Brettern. Der schlanke Erker mit Laterne neben ihm verbirgt eine Treppe.'],()=>{
    const [x,z,r]=[-28.9,-15.4,3.1];drum(x,z,r,-1.8,19.2,[[240,[[5.6,{...small,h:1.7}],[9.4,small],[13,small],[16.4,{...small,shut:0}]]],[205,[[4.4,small],[8,small],[11.6,small],[15.6,{...small,shut:0}]]],[290,[[6.6,{...small,h:1.7}],[12.4,small]]]]);n.ringArches(x,z,r,18.3,26,{rise:.18,out:.4,thick:.14,foot:.3,ink:DARK});k.using({ink:BOARD,kind:WOOD},()=>k.cone(x,z,r+.75,r+.75,19.2,22.4,20));loose(OAK,WOOD,()=>{for(const y of [19.2,21.1,22.2])k.cone(x,z,r+.82,r+.82,y,y+.16,20)});for(let i=0;i<14;i++){const f=side(x,z,r+.77,i*25.7,1);arrows(f,.5,19.6,.5,1.2,.02,i%2?SHUT:'#7d3a34');if(i%2)loose('#1f2022',PLAIN,()=>n.sheet(f,[[.2,21.35],[.8,21.35],[.8,22.1],[.2,22.1]],.02))}
    cone(x,z,[[r+1.35,22.35],[r*.86,24.4],[.42,29],[.08,30.2]]);spike(x,z,30,2.6);for(const b of [200,260,320]){const f=side(x,z,2.4,b,1);dormer(f,.5,24.2,0,.5,.6)}
    const [a,b]=[-25.5,-10.9];drum(a,b,.75,.6,10,[],{foot:false,seg:14});k.using({ink:STONE,kind:PLAIN},()=>{k.cone(a,b,.75,1.5,9.6,11,14);k.cone(a,b,1.55,1.55,11,11.25,14)});drum(a,b,1.45,11.25,13.7,[[200,[[11.8,{...small,shut:0}]]]],{foot:false,seg:16});cone(a,b,[[1.85,13.65],[.95,14.9]],10,0);k.using({ink:'#6b7178',kind:SLATE},()=>k.cone(a,b,.95,.9,14.9,17.4,8));for(let i=0;i<8;i++)loose('#e2d6b6',PLAIN,()=>n.sheet(side(a,b,.95,i*45,.5),[[.08,15.4],[.42,15.4],[.42,16.9],[.08,16.9]],.02));cone(a,b,[[1.15,17.35],[.6,18.4],[.05,21.6]],8,22);spike(a,b,21.4,1.5)
  })
  story(['South-eastern tower','Südostturm'],['The black passage with white shields and red arrows marks the tower at the corner towards the chapel. The upper walls of the tower are new, the patches of darker brick below are older.','Der schwarze Gang mit weißen Schilden und roten Pfeilen kennzeichnet den Turm an der Ecke zur Kapelle. Die oberen Mauern des Turms sind neu, die dunkleren Ziegel darunter sind älter.'],()=>{
    const [x,z,r]=[13.6,-8.6,4.35];drum(x,z,r,-1.8,19,[[110,[[4.4,tiny],[8.2,{...small,h:1.6}],[13.6,small],[16.4,{...tiny,h:.6}]]],[175,[[5.8,{...small,h:1.7}],[12.6,small],[3,tiny]]],[60,[[6,{...small,h:1.6}],[11,small]]],[145,[[9.6,small],[16.2,{...tiny,h:.6}]]]],{seg:44});brick(DARK,()=>k.cone(x,z,r,r+1.1,18.2,19.2,24,{under:false}));loose(OAK,WOOD,()=>{for(let i=0;i<24;i++){const f=side(x,z,r,i*15,.4);k.beam(n.at(f,.2,17.6,0),n.at(f,.2,19.1,1.15),.16)}});k.using({ink:BLACK,kind:WOOD},()=>k.cone(x,z,r+1.2,r+1.2,19.1,21.5,12));loose('#8f8a80',PLAIN,()=>{for(const y of [19.05,21.3])k.cone(x,z,r+1.27,r+1.27,y,y+.14,12)});for(let i=0;i<24;i++){const f=side(x,z,(r+1.2)*.985,i*15+7.5,1.2);i%2?shield(f,.6,19.6,.85,1.35,.06):arrows(f,.6,19.6,.6,1.35,.06)}
    cone(x,z,[[r+1.75,21.4],[r*.98,23.4],[.1,32.8]],12,15);spike(x,z,32.5,2.8);chimney(...[x-1.6,z-2.8],20,28,{w:.95,d:.9,ux:.7,uz:.7});dormer(side(x,z,3.3,200,1),.5,23.4,0,.55,.6)
  })

  /* ---- Eastern front with the gate ---- */
  const E0=[6.6,-24.4],E1=[1.3,-33.4]
  story(['Eastern front','Ostfront'],['The entrance front looks towards the rose garden. An eight-sided stair turret, orange blinds under the eaves and red shutters break up the brick.','Die Eingangsfront blickt zum Rosengarten. Ein achteckiges Treppentürmchen, orangefarbene Läden unter der Traufe und rote Fensterläden gliedern den Backstein.'],()=>{
    const A=front(E0,E1,8.2),l=[[5.6,[1.5,4.7,8.1],tall],[11.4,[1.5,4.7,8.1],{...mean,h:2.3,w:1.25}],[2.3,span(.9,9.4,7),tiny],[.9,span(.9,9.4,7),{...tiny,h:.5}],[15.5,[1.5,4.7,8.1],{...plain,w:1.4,h:2.3}]],f=walls(A,-1.8,18.2,[[0,l]],{skip:[1,2,3]});frieze(f[0],14.3);for(const u of [1.5,4.7,8.1])for(const s of [-1,1])loose('#c26a2c',WOOD,()=>block(f[0],u+s*1.02-.24,u+s*1.02+.24,15.5,17.8,.1,0));merlons([f[0].at(0,.25),f[0].at(f[0].long,.25),f[0].at(f[0].long,-.2),f[0].at(0,-.2)],14.9,{h:.35,w:.4,gap:.35,thick:.2,only:[0]});saddle(A,18.2,22.8);for(const u of [1.8,4.7,7.6])dormer(f[0],u,19.5,-1.2);chimney(...f[0].at(8.7,-4.1),22,25)
    const [x,z]=[7.1,-24.5];brick(RED,()=>n.round(x,z,1.3,-1.8,20,[[85,[[5.8,{...small,h:1.7}],[9.3,small],[12.4,{...small,h:1.4}],[16.6,{...small,shut:0}]]],[30,[[17,{...small,shut:0}],[12.4,small]]],[135,[[17,{...small,shut:0}],[7.4,small]]]],{n:8,ink:RED}));loose(STONE,PLAIN,()=>{for(const y of [5,11,15.8,19.7])k.cone(x,z,1.42,1.42,y,y+.22,8)});cone(x,z,[[1.8,19.9],[1.1,21.3],[.06,24.8]],8,22);spike(x,z,24.6,1.6)
    // Lower house beside the south-eastern tower.
    const B=front([9.5,-12.4],[7.6,-23],7),g=walls(B,-1.8,15.4,[[0,[[5.8,[6,8.6],{...tall,h:2.6}],[10.6,[5.6,8.4],mean],[2.4,[5.4,7.4,9.2],tiny],[13.6,[8.6],small]]]],{skip:[1,2,3]});gallery(g[0].at(3.8),g[0].at(8),13.6,1.7,{out:.5});saddle(B,15.4,19.2);dormer(g[0],6,16.6,-1);dormer(g[0],8.6,16.6,-1);steps([9.1,-13.6],[2.4,-12.4],17.5,23,{c:6})
  })
  const gate=face([6.4,-35.7],[3.8,-40.5])
  story(['Gate tower','Torturm'],['The way in leads over a stone bridge with lions, a drawbridge and a portcullis under a pointed arch. The large window above lights the chamber over the gate.','Der Weg hinein führt über eine Steinbrücke mit Löwen, eine Zugbrücke und unter einem Fallgitter mit Spitzbogen hindurch. Das große Fenster darüber erhellt die Kammer über dem Tor.'],()=>{
    const L=gate.long,A=[gate.at(0),gate.at(L),gate.at(L,-7),gate.at(0,-7)],c=L/2,l=[[3.4,[c],{...none,w:3,h:6,kind:'pointed',back:'dark',deep:2.6}],[12.3,[c],{...none,w:2.3,h:2.9,frame:[STONE,.14],bars:[3,4,'#c6bba6'],deep:.35}],[16.8,[1.3,L-1.3],{...small,h:1.6,w:.9}]],sideWall=[[3.6,[2.6],{...none,w:2.6,h:5,kind:'pointed',back:'dark',deep:1.6}],[12,[1.8,4.6],mean],[16.8,[1.8,4.6],small]]
    const f=walls(A,-1.8,22.2,[[0,l],[3,sideWall.map(([y,us,o])=>[y,us.map(u=>7-u),o])],[1,[[6,[2],small],[12,[2],mean],[17,[2,4.6],small]]]],{skip:[2]});brick(RED,()=>k.solid(grow(A,.18),22.2,23.4,{under:false}));for(const g of facesOf(A))frieze(g,21.6);for(const s of [-1,1])loose(STONE,PLAIN,()=>{const P=(r,j)=>{const a=j*Math.PI/18;return [c+s*(r-1.5+(-1.5+3*Math.cos(a))),6.8+(r-1.5)*Math.sin(a)*1.4+3*Math.sin(a)]};for(let j=0;j<6;j++){const q=[P(1.52,j),P(1.86,j),P(1.86,j+1),P(1.52,j+1)].map(([u,y])=>[s>0?Math.max(c,u):Math.min(c,u),y]);n.sheet(gate,s>0?q:q.reverse(),.06)}});loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(gate,c+s*1.68-.17,c+s*1.68+.17,3.4,6.8,.06,0);for(let y=3.6;y<9;y+=1.1)for(const s of [-1,1])block(gate,c+s*1.95-.2,c+s*1.95+.2,y,y+.4,.07,0)});for(const y of [11.5,15.9])strip(gate,y);n.arches(gate,.8,L-.8,10.4,{every:.5,rise:.15,out:.3,thick:.12,foot:.35,ink:STONE})
    loose('#22262a',IRON,()=>{for(const u of span(c-1.3,c+1.3,8))k.beam(n.at(gate,u,6.6,-.4),n.at(gate,u,9.1,-.4),.07);for(const y of [7,7.6,8.2])k.beam(n.at(gate,c-1.4,y,-.4),n.at(gate,c+1.4,y,-.4),.06)});const e=hip(A,23.4,27.8,{over:.6,spikes:false}),x=(e[0][0]+e[1][0])/2,z=(e[0][1]+e[1][1])/2;cone(x,z,[[.75,27.6],[.45,28.4],[.4,30]],6,0);cone(x,z,[[.7,29.9],[.3,31],[.05,34]],6,0);spike(x,z,33.8,1.4)
    // Gabled house between gate and tower.
    const B=front([1.2,-39.4],[-3.8,-44.2],8),g=walls(B,-1.8,18,[[0,[[5.6,[2,4.9],{...tall,h:2.7}],[11.2,[2,4.9],{...mean,h:2.5}],[15,[3.4],{...plain,w:1.6}],[2.3,[2,3.4,4.8],tiny],[1,[2,3.4,4.8],{...tiny,h:.5}]]]],{skip:[1,2,3]});frieze(g[0],10.3,1.4,3.4);steps(g[0].at(.1,.05),g[0].at(g[0].long-.1,.05),18,21.8,{c:6});const p=(u,y,o)=>n.at(g[0],u,y,o),w=g[0].long;slates(p(0,18,-.4),p(0,18,-8),p(w/2,21.8,-8),p(w/2,21.8,-.4));slates(p(w,18,-8),p(w,18,-.4),p(w/2,21.8,-.4),p(w/2,21.8,-8))
  })
  story(['North-eastern tower','Nordostturm'],['The highest tower of the castle opens at the top in a timber gallery on white posts. Its cone rises to almost forty metres above the water.','Der höchste Turm des Schlosses öffnet sich oben in einer hölzernen Galerie auf weißen Pfosten. Sein Kegel ragt fast vierzig Meter über das Wasser.'],()=>{
    const [x,z,r]=[-7,-49.7,4.45];drum(x,z,r,-1.8,22.4,[[78,[[4.4,tiny],[9.6,{...small,h:1.7}],[16.2,{...small,h:1.7}]]],[30,[[6.6,{...small,h:1.6}],[13,{...small,h:1.7}],[19,small]]],[330,[[5.4,small],[10.4,small],[17,{...small,h:1.7}]]],[275,[[6,{...small,h:1.6}],[14.6,small]]]],{seg:44});loose(STONE,PLAIN,()=>{for(let i=0;i<30;i++){const f=side(x,z,r,i*12,.4);k.beam(n.at(f,.2,20.9,.05),n.at(f,.2,22.3,1),.2)}});for(let i=0;i<20;i++)arrows(side(x,z,r+.5,i*18+9,1),.5,21.1,.5,1.1,.1)
    k.using({ink:'#33302e',kind:WOOD},()=>{k.cone(x,z,r+1.05,r+1.05,22.3,22.6,20);k.cone(x,z,r-.1,r-.1,22.6,27,20)});loose('#59463d',WOOD,()=>{for(const y of [22.7,23.15,23.6])k.cone(x,z,r+1.02,r+1.02,y,y+.16,20,{over:false});k.cone(x,z,r+1.05,r+1.05,26.5,26.8,20)});loose(WHITE,PLAIN,()=>{for(let i=0;i<20;i++){const t=i*.31416,a=x+(r+1)*Math.sin(t),b=z-(r+1)*Math.cos(t);k.cone(a,b,.1,.1,22.6,26.6,5)}})
    cone(x,z,[[r+1.75,26.8],[r*.95,28.8],[.62,35.6]],12,15);cone(x,z,[[.95,35.5],[.5,36.5],[.42,37.6]],8,0);cone(x,z,[[.62,37.5],[.05,39.4]],8,0);spike(x,z,39.2,2.2);for(const b of [40,130,220,310])dormer(side(x,z,2.7,b,1),.5,30.2,0,.55,.7);const [a,b]=[x-3.6,z-2.4];n.round(a,b,.8,26.6,30.4,[],{n:8,ink:'#6b7178'});cone(a,b,[[1.1,30.3],[.05,33.4]],8,0);spike(a,b,33.2,1.1);chimney(x+2.4,z-2,27,34,{w:.9,d:.8})
  })

  /* ---- Western side towards the outer court ---- */
  const N=face([-11.4,-44.6],[-22.7,-32.8])
  story(['North-western front and keep','Nordwestfront und Wohnturm'],['A square tower with a steep roof stands in the middle of the front towards the outer court. Its back, which looks down on the roofs, is white.','In der Mitte der Front zum Vorhof steht ein quadratischer Turm mit steilem Dach. Seine Rückseite, die auf die Dächer blickt, ist weiß.'],()=>{
    const A=[N.at(0),N.at(8.4),N.at(8.4,-8),N.at(0,-8)],f=walls(A,-1.8,17.2,[[0,[[5.4,[2.2,4.6,7],{...tall,h:3.4}],[11,[1.6,3.4,5.2,7],mean],[2.4,[2,4,6],tiny],[15.2,[3,5.4],small]]]],{skip:[1,2,3]});gallery(f[0].at(0),f[0].at(8.4),13.4,1.4,{ink:BLACK,out:.7,every:1.2});saddle(A,17.2,22.2,{gable:[ROOF,SLATE]});dormer(f[0],3,18.8,-1.2);dormer(f[0],5.8,18.8,-1.2)
    const B=[N.at(8.4,.5),N.at(15.2,.5),N.at(15.2,-6.6),N.at(8.4,-6.6)],g=walls(B,-1.8,22.6,[[0,[[5.8,[1.6,5],small],[10,[1.6],{...small,h:1.5}],[13.2,[3.4],{...small,h:1.5}],[16.6,[1.8,5],small],[20.4,[3.4],{...small,shut:0}]]],[1,[[18.4,[2.6,4.8],small]]],[3,[[19,[2,4.6],small]]]],{skip:[2]});loose('#e6e2d8',PLAIN,()=>{const q=grow(B,.05);for(const i of [2]){const h=facesOf(q)[i];n.sheet(h,[[0,17],[h.long,17],[h.long,22.6],[0,22.6]],0)}});loose('#2b2d30',PLAIN,()=>{for(const u of [1.6,3.5,5.3])n.sheet(g[2],[[u-.35,20.4],[u+.35,20.4],[u+.35,21.4],[u-.35,21.4]],.08)});frieze(g[0],22);hip(B,22.6,28.6,{over:.6});chimney(...g[0].at(1.4,-1.6),23,29.4,{ux:.69,uz:-.72});chimney(...g[0].at(5.6,-5),23,29.4,{ux:.69,uz:-.72})
    const C=front([-25.3,-34.7],[-29.3,-30.9],4.6),h=walls(C,-1.8,17.6,[[0,[[5.6,[1.4,3.8],small],[9.8,[2.8],{...small,h:1.5}],[14.6,[1.6,4],small]]],[1,[[6,[2.2],small],[14.6,[2.2],small]]],[3,[[14.6,[2.2],small]]]],{skip:[2]});for(const q of h)frieze(q,17);hip(C,17.6,23.4,{over:.5});chimney(...h[0].at(4.6,-1),18,24.6,{ux:.72,uz:-.69});
  })
  story(['Western house','Westliches Haus'],['The lower house between the towers has a black timber passage with painted panels. Its roof ends in a stepped gable.','Das niedrigere Haus zwischen den Türmen hat einen schwarzen Holzgang mit bemalten Feldern. Sein Dach endet an einem Treppengiebel.'],()=>{
    const Q=[[-28,-29.3],[-33,-23.8],[-30.3,-18.6],[-23,-22.6]],f=walls(Q,-1.8,15.6,[[0,[[5.4,[1.8,5.4],{...tall,h:2.7}],[9.6,[1.6,3.7,5.8],mean],[2.4,[2,5],tiny]]],[1,[[5.6,[2.4],{...tall,h:2.7}],[9.8,[2.6],mean],[2.4,[2.6],tiny]]]],{skip:[2,3]});for(const i of [0,1]){gallery(f[i].at(-.3),f[i].at(f[i].long+.2),12.2,1.3,{ink:BLACK,out:.8,every:1,shields:true,roof:.4});for(const u of span(1.2,f[i].long-1.2,i?3:5))arrows(f[i],u,14.1,.5,1,.05);loose('#26282b',PLAIN,()=>{for(const u of span(1.8,f[i].long-1.8,i?2:4))n.sheet(f[i],[[u-.3,14.1],[u+.3,14.1],[u+.3,15.1],[u-.3,15.1]],.05)})}
    const O=grow(Q,.4),a=[-29.4,-23.4],b=[-25.4,-26.4],y=15.5,t=20.6;slates(up(O[0],y),up(O[1],y),up(a,t),up(b,t));slates(up(O[1],y),up(O[2],y),up(a,t),up(a,t));slates(up(O[2],y),up(O[3],y),up(b,t),up(a,t));slates(up(O[3],y),up(O[0],y),up(b,t),up(b,t));lead(up(O[1],y),up(a,t),up(b,t),up(O[0],y));lead(up(a,t),up(O[2],y));steps([-30.4,-20],[-23.6,-23.4],16,21,{c:5})
  })
  story(['Roofs of the great hall','Dächer der großen Halle'],['The old courtyard became a high hall with daylight from above. From the air its long roof and the lantern with green windows stand among the chimneys.','Aus dem alten Hof wurde eine hohe Halle mit Licht von oben. Aus der Luft liegen ihr langes Dach und die Laterne mit grünen Fenstern zwischen den Schornsteinen.'],()=>{
    const core=[[-24,-27],[-23,-19],[-18,-13],[4,-15.6],[3,-23],[-3,-32],[-6,-39],[-10,-40]];brick(RED,()=>k.solid(core,2,16.6,{under:false}));k.using({ink:ROOF,kind:SLATE},()=>k.lid(core,16.65))
    const u=[.99,-.14],v=[.14,.99],q=(a,b)=>[-10.4+a*u[0]+b*v[0],-23.4+a*u[1]+b*v[1]],H=[q(-8,-4.4),q(-8,4.4),q(8,4.4),q(8,-4.4)],h=facesOf(H);k.using({ink:'#4a5157',kind:PLAIN},()=>k.solid(H,16.6,19.4,{under:false}));loose('#9fb0b8',PLAIN,()=>{for(const i of [1,3])for(const c of span(1.4,14.6,8))n.sheet(h[i],[[c-.7,17.4],[c+.7,17.4],[c+.7,19],[c-.7,19]],.03)});const W=grow(H,.5),M=grow(H,-2.6);for(let i=0;i<4;i++){const j=(i+1)%4;slates(up(W[i],19.3),up(W[j],19.3),up(M[j],21.7),up(M[i],21.7));lead(up(W[i],19.3),up(M[i],21.7))}k.using({ink:'#737981',kind:SLATE},()=>k.lid(M,21.72))
    const P=[[-1.6,-24],[-.9,-18.9],[4.2,-19.6],[3.5,-24.7]],p=facesOf(P);k.using({ink:'#a59d92',kind:PLAIN},()=>k.solid(P,16.6,21.4,{under:false,openings:p.flatMap(f=>rows(f,[[18.6,[1.5,3.6],green]]))}));const e=hip(P,21.4,25.4,{over:.5});chimney((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,25,26.4,{w:.8,d:.8});for(const [x,z,y] of [[-16,-15.6,24.4],[-5,-14.6,24.2],[-14.4,-31,24.6],[-4.6,-33.4,24]])chimney(x,z,16,y)
  })

  /* ---- Way in: bridge with stairs, covered bridge ---- */
  story(['Bridge with lions','Löwenbrücke'],['Stone stairs guarded by lions lead up from the garden. The last piece before the gate is a drawbridge. The word for welcome is set into the paving.','Steinerne Stufen, von Löwen bewacht, führen aus dem Garten hinauf. Das letzte Stück vor dem Tor ist eine Zugbrücke. In das Pflaster ist das Wort für Willkommen eingelassen.'],()=>{
    const g=(o,s=0)=>gate.at(gate.long/2+s,o),y=3.4;n.vaulted(g(9.4),g(4.2),4.2,1,y-.05,.02,{sea:0,pier:1.2,foot:-1.8,spring:.4,ink:RED,edge:STONE});k.using({ink:'#6d5846',kind:WOOD},()=>k.solid([g(0,-1.6),g(0,1.6),g(4.4,1.6),g(4.4,-1.6)].reverse(),y-.25,y));k.using({ink:'#8d8e8e',kind:PAVING},()=>{for(let i=0;i<8;i++){const w=2.1+i*.24;k.solid([g(9.2+i*.5,-w),g(9.2+i*.5,w),g(9.9+i*.5+(i===7?1.5:0),w),g(9.9+i*.5+(i===7?1.5:0),-w)],.2,y-i*.26,{under:false})}})
    for(const s of [-1,1]){loose(STONE,PLAIN,()=>{for(const [a,b,h0,h1,w0,w1] of [[9,13.6,y+.7,2.2,2.3,4.2]])k.beam([...g(a,s*w0)].flatMap((c,i)=>i?[h0,c]:[c]),[...g(b,s*w1)].flatMap((c,i)=>i?[h1,c]:[c]),.5,.9)});loose('#b9b2a4',PLAIN,()=>{const [x,z]=g(10.6,s*2.95),f={x,z,ux:gate.at(0,1)[0]-gate.at(0)[0],uz:gate.at(0,1)[1]-gate.at(0)[1]},a=(o,h)=>[x+f.ux*o,h,z+f.uz*o];k.box(f,1.5,.5,3.4,4.05);k.cone(x+f.ux*.75,z+f.uz*.75,.42,.32,3.7,4.75,8);k.beam(a(1.1,4.35),a(.7,4.35),.34,.3);k.beam(a(.8,3.5),a(1.5,3.05),.24,.24);k.beam(a(-.8,3.9),a(-1.2,4.4),.09)});loose(SHUT,WOOD,()=>{for(const h of [.45,.95])k.beam(up(g(.2,s*1.6),y+h),up(g(4.2,s*1.6),y+h),.1,.14)});loose('#3a3b3b',IRON,()=>k.beam(up(g(.05,s*1.6),9.6),up(g(4,s*1.6),y+.1),.06))}
  })
  const boards=(a,b,w,y,eave,ridge,{posts=true}={})=>{const f=face(a,b),L=f.long,c=Math.max(2,Math.round(L/2.2));k.using({ink:'#7a6a58',kind:WOOD},()=>k.solid([f.at(0,w/2),f.at(L,w/2),f.at(L,-w/2),f.at(0,-w/2)],y-.25,y));for(const s of [1,-1]){loose(BLACK,WOOD,()=>{for(let i=0;i<=c;i++){const [x,z]=f.at(L*i/c,s*w/2);k.box({x,z,ux:f.d?f.d[0]:1,uz:f.d?f.d[1]:0},.2,.2,posts?-1.8:y,eave)}k.beam(n.at(f,0,eave,s*w/2),n.at(f,L,eave,s*w/2),.2,.22);k.beam(n.at(f,0,y+1.1,s*w/2),n.at(f,L,y+1.1,s*w/2),.12,.14)});loose('#33403a',WOOD,()=>k.beam(n.at(f,0,y+.5,s*w/2),n.at(f,L,y+.5,s*w/2),.06,.9));slates(n.at(f,-.2,eave-.05,s*(w/2+.5)),n.at(f,L+.2,eave-.05,s*(w/2+.5)),n.at(f,L+.2,ridge,0),n.at(f,-.2,ridge,0));for(let i=0;i<c;i++){const u=L*(i+.5)/c;loose('#4d7a58',PLAIN,()=>{k.beam(n.at(f,u-.75,eave-.7,s*w/2),n.at(f,u,eave-.12,s*w/2),.08,.12);k.beam(n.at(f,u,eave-.12,s*w/2),n.at(f,u+.75,eave-.7,s*w/2),.08,.12)})}}lead(n.at(f,-.2,ridge+.02,0),n.at(f,L+.2,ridge+.02,0))}
  story(['Covered bridge','Gedeckte Brücke'],['A roofed wooden bridge links the castle with the outer court, where kitchens, stables and guest rooms could be reached with dry feet.','Eine überdachte Holzbrücke verbindet das Schloss mit dem Vorhof, dessen Räume so trockenen Fußes zu erreichen waren.'],()=>{
    boards([-34.2,-48.4],[-21.6,-34.8],3,2.8,5.4,6.7);const Q=[[-36.4,-52],[-38.6,-49.7],[-35.8,-47],[-33.6,-49.3]];walls(Q,.2,5.4,[[0,[[2.6,[1.6],small]]],[2,[[2.6,[1.6],small]]]],{skip:[3]});hip(Q,5.4,8,{over:.5});boards([-38.2,-49.8],[-46.4,-42.4],2.8,1.7,4.6,6,{posts:false})
  })

  /* ---- Outer court ---- */
  const C=(t,e)=>[-59.5-t*.265+e*.964,-52.5-t*.964-e*.265],yard=(t0,t1,e0,e1)=>[C(t1,e0),C(t0,e0),C(t0,e1),C(t1,e1)],flipped=(L,list)=>list.map(([y,us,o])=>[y,us.map(u=>L-u),o])
  story(['Outer court','Vorhof'],['The long building with two square gate towers, a lantern and many bays stands on the bank opposite the castle. The staff of the castle worked here.','Der lange Bau mit zwei quadratischen Tortürmen, einer Laterne und vielen Erkern steht am Ufer gegenüber dem Schloss. Hier arbeitete das Personal.'],()=>{
    // Round tower at the moat.
    const [x,z]=[-49.4,-39.3];drum(x,z,2.9,-1.8,14,[[215,[[3.4,{...small,h:1.4}],[7.6,{...small,h:1.4}],[11.6,{...tiny,w:.4}]]],[160,[[3.4,{...small,h:1.4}],[7.6,{...small,h:1.4}]]],[110,[[5,small],[9.4,small]]]],{seg:30});for(const y of [2.6,6.6,9.6])n.ringArches(x,z,2.9,y,24,{rise:.14,out:.12,thick:.12,foot:.16,ink:DARK});brick(RED,()=>k.cone(x,z,3.05,3.05,9.9,14,30,{under:false}));loose(STONE,PLAIN,()=>k.cone(x,z,3.15,3.15,13.6,13.9,30));cone(x,z,[[3.6,13.95],[2.5,15.4],[.07,20.4]],10,0);spike(x,z,20.2,2)
    // House with bays, wing, stair lantern.
    const H=[[-57.6,-43.8],[-52.4,-38.4],[-46.8,-41],[-48.6,-46.6]];walls(H,-1.8,9.6,[[0,[[3.4,[2.4,5.4],small],[6.8,[2.4,5.4],{...small,h:1.5}]]],[2,[[3.2,[3],small],[6.8,[3],small]]]],{skip:[1,3]});const e=yard(-9.2,2.4,0,8.7),W=e.map(p=>p),L=11.6,f=walls(W,.4,9.6,[[0,[[2.7,[1.6,3.6,5.2,6.8,8.6],{...small,w:.9,h:1.8,shut:1.7}],[6.6,[1.6,8.8],{...small,w:1.1,h:1.4}],[1.2,[2.4,7],{...tiny,h:.5}]]],[2,[[2.6,[2,6,10],small],[6.8,[2,4.2,6.4,8.6,10.4],{...small,h:1.4}]]]],{skip:[1,3]});frieze(f[0],5.6);saddle(W,9.6,13.4);hip(H,9.6,13,{over:.4,spikes:false})
    const bay=C(-3.4,-.35);k.using({ink:STONE,kind:PLAIN},()=>k.cone(...bay,.3,1.35,4.9,6.2,8,{under:false}));k.using({ink:'#b8ab94',kind:PLAIN},()=>k.cone(...bay,1.3,1.3,6.2,9,8));for(const b of [230,275,320])loose('#3b454c',PLAIN,()=>{const s=side(...bay,1.24,b,1);n.sheet(s,[[.1,6.7],[.46,6.7],[.46,8.5],[.1,8.5]],.03);n.sheet(s,[[.54,6.7],[.9,6.7],[.9,8.5],[.54,8.5]],.03)});cone(...bay,[[1.65,8.95],[.7,10],[.35,11.2]],8,0);cone(...bay,[[.55,11.1],[.05,12.8]],8,0)
    const oct=[-57.7,-42.6];n.round(...oct,1.25,-.5,12.4,[[250,[[3,{...small,shut:0,h:1.6}],[6.8,{...small,shut:0,h:1.8}],[10,{...small,shut:0}]]],[205,[[3,{...small,shut:0,h:1.6}],[6.8,{...small,shut:0,h:1.8}]]],[295,[[6.8,{...small,shut:0,h:1.8}],[10,{...small,shut:0}]]]],{n:8,ink:RED});loose(STONE,PLAIN,()=>{for(const y of [2.4,5.4,9,12.2])k.cone(...oct,1.36,1.36,y,y+.25,8)});cone(...oct,[[1.7,12.4],[1,13.6],[.05,17]],8,0);spike(...oct,16.8,1.4)
    const wing=yard(2.4,15.9,.1,8.4),g=walls(wing,.4,9.9,[[0,[[3.4,[1.6,4.4,9.6],{...small,w:1,h:1.6}],[7.2,[1.4,5,8.4,11.6],{...small,w:1.1,h:1.4}],[1.2,[6,10],{...tiny,h:.6}]]],[2,[[1.4,[2,4.6,7.2],{...none,w:1.8,h:2,kind:'segment',back:'dark',deep:.6}],[4.4,[10.4,12.4],small]]]],{skip:[1,3]});saddle(wing,9.9,14);k.using({ink:'#6b4a3d',kind:WOOD},()=>k.solid([g[2].at(0,.25),g[2].at(8.6,.25),g[2].at(8.6,-.1),g[2].at(0,-.1)],6,9.6));for(const u of span(.8,7.8,7))arrows(g[2],u,7.2,.62,.95,.28);beams(span(0,8.6,9).map(u=>[n.at(g[2],u,6,.28),n.at(g[2],u,9.6,.28)]),.14);for(const u of [2,5,8,11])dormer(g[2],u,11,-.9);for(const u of [3,7,11])dormer(g[0],u,11,-.9)
    const s=C(6.2,7.6);n.round(...s,1.55,.4,14.4,[[75,[[5,{...small,shut:0}],[9,{...small,shut:0}],[12.4,{...tiny,h:.9}]]]],{n:8,ink:RED});loose(STONE,PLAIN,()=>{for(const y of [6,10.6,14.2])k.cone(...s,1.68,1.68,y,y+.25,8)});cone(...s,[[1.95,14.4],[1.25,15.2]],8,0);k.using({ink:'#c9bda2',kind:PLAIN},()=>k.cone(...s,1.15,1.1,15.2,17.6,8));for(let i=0;i<8;i++)loose('#3b454c',PLAIN,()=>n.sheet(side(...s,1.08,i*45+22.5,.8),[[.14,15.5],[.66,15.5],[.66,17],[.4,17.4],[.14,17]],.03));for(let i=0;i<8;i++){const t=i*.7854+.39,p=(r,y)=>[s[0]+r*Math.sin(t),y,s[1]-r*Math.cos(t)];loose('#8d8a80',PLAIN,()=>{k.beam(p(1.15,17.6),p(1.45,18.7),.1);k.beam(p(1.45,18.7),p(1.05,18),.08)})}cone(...s,[[1.35,17.6],[.7,18.8],[.07,22.4]],8,0);spike(...s,22.2,1.8)
    // Gate towers with the passage between them.
    const A=yard(15.9,21.1,-.5,4.7),a=walls(A,.4,14,[[0,[[3.2,[1.6],{...tiny,h:1.3,kind:'round'}],[3.2,[3],{...tiny,h:1.3,kind:'round'}],[7.6,[2.6],{...small,w:1.2,h:1.6}],[11,[2.6],{...tiny,h:1}]]],[1,[[11,[2.6],{...tiny,h:1}]]],[2,[[12.4,[1.6,3.6],{...tiny,h:.9}]]]]);for(const q of a){frieze(q,13.4);strip(q,10.2,.18)}hip(A,14,19,{over:.7});chimney(...C(17,4.1),13,19.4,{ux:.26,uz:.96});chimney(...C(20.4,.6),13,19.4,{ux:.26,uz:.96})
    const F=yard(14.6,21.1,4.7,9.5),q=walls(F,.4,11.4,[[2,[[1.4,[3.2],{...none,w:2.6,h:2.8,kind:'round',back:'dark',deep:.8}],[5.4,[2,4.4],{...small,w:1.3,h:1.9}],[8.6,[3.2],{...plain,w:1.8,h:1.8,frame:[STONE,.14]}]]]],{skip:[3]});merlons(F,11.4,{only:[1,2,3]});frieze(q[2],10.6);frieze(q[2],7.7)
    for(const r of [yard(21.1,22.5,0,9.3),yard(25.9,27.8,0,9.3)])walls(r,.4,5.4,[],{ink:RED,skip:[1,3]});const over=yard(21.1,27.8,0,9.3),o=walls(over,5.4,10,[[0,[[7.2,[3.4],{...small,w:1.2,h:1.5}]]],[2,[[5.9,[1.6,3.3,5],{...plain,h:1.7,w:1.1}]]]],{skip:[1,3]});for(const i of [0,2]){loose(STONE,PLAIN,()=>arch(o[i],i?3.1:3.6,1.2,3.6,1.7,.35,.06,12));brick(RED,()=>{const u=i?3.1:3.6;for(let j=0;j<8;j++){const t0=j*Math.PI/8,t1=t0+Math.PI/8,p=t=>[u+Math.cos(t)*1.7,3.6+Math.sin(t)*1.7];n.sheet(o[i],[p(t0),[p(t0)[0],5.45],[p(t1)[0],5.45],p(t1)],-.02)}})}
    const bal=yard(21.4,27.4,-1.9,0);brick(RED,()=>{k.solid(bal,5.9,8.8);for(const t of [21.4,26.6])k.solid(yard(t,t+.8,-1.9,0),.4,5.9,{under:false})});loose(STONE,PLAIN,()=>{const v=facesOf(bal)[0];block(v,0,v.long,5.7,6,.12,-.1);block(v,0,v.long,8.75,8.95,.12,-.5)});arrows(facesOf(bal)[0],3,6.8,.8,1.2,.05);merlons(bal,8.9,{h:.6,w:.8,gap:.5,only:[0,1,3]})
    k.using({ink:BOARD,kind:WOOD},()=>k.solid(yard(21.3,27.6,9.3,9.9),8,8.9));beams(span(.2,6.1,8).flatMap(u=>{const v=face(C(21.3,9.85),C(27.6,9.85));return [[n.at(v,u,8.9,0),n.at(v,u,11,0)]]}),.13,OAK);slates(up(C(21.2,10.3),10.9),up(C(27.7,10.3),10.9),up(C(27.7,6.4),12.2),up(C(21.2,6.4),12.2));slates(up(C(27.7,-.2),10),up(C(21.2,-.2),10),up(C(21.2,6.4),12.2),up(C(27.7,6.4),12.2))
    const B=yard(24.8,30,1.4,6.6),b=walls(B,.4,13.9,[[0,[[11.2,[1.4,3.8],{...tiny,h:1}]]],[2,[[12,[1.6,3.6],{...tiny,h:.9}]]]]);for(const v of b)frieze(v,13.3);hip(B,13.9,18.9,{over:.7});chimney(...C(29.4,5.8),13,19.4,{ux:.26,uz:.96})
    const gab=yard(27.6,33.2,.2,9.5),w=walls(gab,.4,8.4,[[0,[[3.4,[1.6,3.8],small],[6.4,[2.7],small]]],[2,[[1.4,[1.2],door(1,2)],[3.6,[3.2],{...none,w:2,h:2,kind:'segment',back:'dark',deep:.5}],[6.4,[1.8,2.8,3.8],{...gothic,h:1.4}]]]],{skip:[1,3]}),p=(u,y,o)=>n.at(w[2],u,y,o),V=w[2].long;brick(RED,()=>{put([p(0,8.4,0),p(V,8.4,0),p(V/2,14.2,0)],[1,0,-.27]);put([p(0,8.4,-9.3),p(V,8.4,-9.3),p(V/2,14.2,-9.3)],[-1,0,.27])});loose(STONE,PLAIN,()=>{for(const u of [2.1,2.8,3.5])n.sheet(w[2],[[u-.26,9.6],[u+.26,9.6],[u+.26,10.9],[u,11.3],[u-.26,10.9]],.03)});loose('#39434a',PLAIN,()=>{for(const u of [2.1,2.8,3.5])n.sheet(w[2],[[u-.17,9.7],[u+.17,9.7],[u+.17,10.8],[u,11.1],[u-.17,10.8]],.045)});slates(p(-.5,7.9,.7),p(-.5,7.9,-9.5),p(V/2,14.4,-9.5),p(V/2,14.4,.7));slates(p(V+.5,7.9,-9.5),p(V+.5,7.9,.7),p(V/2,14.4,.7),p(V/2,14.4,-9.5));beams([[p(-.5,7.9,.7),p(V/2,14.4,.7)],[p(V+.5,7.9,.7),p(V/2,14.4,.7)],[p(V/2-1.2,11.9,.7),p(V/2+1.2,11.9,.7)]],.16)
    // Northern end.
    const E=yard(33.2,41,.6,6.6),h=walls(E,.4,8.4,[[0,[[3.4,[2,5.6],small],[6.2,[2,5.6],small]]],[2,[[2.8,[2,5.4],small],[6,[1.6,4,6.2],small]]],[3,[[3,[3],small],[6.2,[3],small]]]],{skip:[1]});saddle(E,8.4,12);for(const u of [2.4,5.2]){dormer(h[2],u,9.6,-.8);dormer(h[0],u,9.6,-.8)}steps(h[3].at(0,.1),h[3].at(h[3].long,.1),8.4,12,{c:5});drum(-70,-92.9,1.95,.4,10.6,[[300,[[3.4,tiny],[7.6,tiny]]],[20,[[5,tiny],[8,tiny]]]],{foot:false,seg:20});n.ringArches(-70,-92.9,1.95,9.9,16,{rise:.14,out:.12,thick:.12,foot:.16,ink:DARK});cone(-70,-92.9,[[2.4,10.55],[1.5,11.8],[.06,15.2]],10,0);spike(-70,-92.9,15,1.4)
  })

  /* ---- Gatehouse in the moat ---- */
  const road=(list,w,ink='#9c9487',kind=PAVING)=>loose(ink,kind,()=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),c=Math.max(1,Math.ceil(f.long/5));for(let j=0;j<c;j++){const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.09,z]},a=f.long*j/c-(j?0:w/3),b=f.long*(j+1)/c+(j<c-1?0:w/3);k.quad(q(a,w/2),q(b,w/2),q(b,0),q(a,0));k.quad(q(a,0),q(b,0),q(b,-w/2),q(a,-w/2))}}}),rail=(a,b,y)=>{const f=face(a,b),c=Math.max(1,Math.round(f.long/2.4));loose(SHUT,WOOD,()=>{for(let i=0;i<=c;i++){const p=f.at(f.long*i/c);k.box({x:p[0],z:p[1],ux:1,uz:0},.16,.16,y,y+1.15)}});loose('#dba9a2',WOOD,()=>{for(const h of [.5,1])k.beam(up(a,y+h),up(b,y+h),.09,.16)})}
  story(['Dovecote gate','Taubentor'],['This gate with two round towers stands in the water between the garden and the outer court. A second small gate with a drawbridge guards the way from the park.','Dieses Tor mit zwei Rundtürmen steht im Wasser zwischen Garten und Vorhof. Ein zweites kleines Tor mit Zugbrücke schützt den Weg aus dem Park.'],()=>{
    const y=2.1,bx=(x0,x1,z0,z1)=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];brick(RED,()=>k.solid(bx(-16.4,-10.4,-99.2,-87.6),-1.8,.6,{under:false}));for(const [z0,z1] of [[-96.4,-95.1],[-91.9,-90.4]])walls(bx(-14.6,-11.2,z0,z1),.4,6.4);const top=bx(-14.6,-11.2,-96.4,-90.4),f=walls(top,6.4,10.2,[[0,[[7.3,[2,3,4],{...small,shut:0,h:1.3}]]],[2,[[7.3,[2,3,4],{...small,shut:0,h:1.4}]]]]);for(const i of [0,2]){const u=2.9;loose(STONE,PLAIN,()=>{arch(f[i],u,2.1,4.7,1.62,.4,.07,12);for(const h of [2.6,3.6,4.6,6.6,8.9])for(const s of [.3,5.7])block(f[i],s-.3,s+.3,h,h+.35,.05,0);block(f[i],0,6,6.7,6.9,.08,0)});brick(RED,()=>{for(let j=0;j<8;j++){const t0=j*Math.PI/8,t1=t0+Math.PI/8,p=t=>[u+Math.cos(t)*1.6,4.7+Math.sin(t)*1.6];n.sheet(f[i],[p(t0),[p(t0)[0],6.45],[p(t1)[0],6.45],p(t1)],-.02)}});frieze(f[i],9.3)}merlons(top,10.2,{h:.7,w:.8,gap:.45});chimney(-13.6,-91.2,10,13,{w:.7,d:.7});brick(DARK,()=>k.solid(bx(-14.6,-11.2,-95.1,-91.9),1.6,y))
    for(const [x,z,r,e] of [[-14.8,-97.1,1.55,11],[-14.2,-89.6,1.5,11.4]]){drum(x,z,r,-.6,e,[[60,[[4,tiny],[7,{...tiny,w:.4}]]],[330,[[5.4,tiny]]],[220,[[4,tiny],[7.4,tiny]]]],{foot:false,seg:20});brick(DARK,()=>k.cone(x,z,r+.5,r,-1.8,-.4,16,{under:false}));loose(STONE,PLAIN,()=>{for(const q of [2.4,4.4,6.4,8.8])for(let i=0;i<4;i++)n.sheet(side(x,z,r+.02,i*90+45,.7),[[.1,q],[.6,q],[.6,q+.3],[.1,q+.3]],0)});n.ringArches(x,z,r,8.2,14,{rise:.14,out:.14,thick:.12,foot:.18,ink:STONE});brick(RED,()=>k.cone(x,z,r+.16,r+.16,8.5,e,20,{under:false}));cone(x,z,[[r+.65,e-.05],[r*.8,e+1.1],[.06,e+4.6]],10,0);spike(x,z,e+4.4,1.3)}
    n.vaulted([2.6,-93.6],[-11.2,-93.6],3.4,3,y,.18,{sea:0,pier:1,foot:-1.8,spring:.1,ink:DARK,edge:'#8c7468'});n.vaulted([-14.6,-93.5],[-20.6,-92.6],3.4,1,y-.1,.05,{sea:0,pier:1,foot:-1.8,spring:.1,ink:DARK,edge:'#8c7468'});for(const s of [-1.75,1.75])rail([2.4,-93.6+s],[-11,-93.6+s],y);loose(SHUT,WOOD,()=>{for(const s of [-1.5,1.5])k.solid([[-14.2,-93.5+s-.05],[-14.2,-93.5+s+.05],[-12.4,-93.5+s+.05],[-12.4,-93.5+s-.05]],2.1,4.6)})
    // Small gate to the park.
    const [a,b]=[8.6,-102.7];brick(RED,()=>{for(const s of [-1,1])k.solid([[a+s*2.1-.45,b-1.6],[a+s*2.1-.45,b+1.6],[a+s*2.1+.45,b+1.6],[a+s*2.1+.45,b-1.6]],-1,4.6,{under:false})});const F=[face([a-2.55,b+1.5],[a+2.55,b+1.5]),face([a+2.55,b-1.5],[a-2.55,b-1.5])];for(const g of F){loose(STONE,PLAIN,()=>arch(g,2.55,1.4,3.4,1.5,.35,.07,12));brick(RED,()=>{for(let j=0;j<8;j++){const t0=j*Math.PI/8,t1=t0+Math.PI/8,p=t=>[2.55+Math.cos(t)*1.55,3.4+Math.sin(t)*1.55];n.sheet(g,[p(t0),[p(t0)[0],5.1],[p(t1)[0],5.1],p(t1)],0)}put([n.at(g,0,4.6,0),n.at(g,5.1,4.6,0),n.at(g,2.55,7.6,0)],[0,0,g===F[0]?1:-1])})}const e=(x,h,z)=>[a+x,h,b+z];for(const s of [-1,1])slope('#6b5148',TILES,e(s*3.1,4.1,2.1),e(s*3.1,4.1,-2.1),e(0,7.8,-2.1),e(0,7.8,2.1));beams([[e(-3.1,4.1,2.1),e(0,7.8,2.1)],[e(3.1,4.1,2.1),e(0,7.8,2.1)],[e(-3.1,4.1,-2.1),e(0,7.8,-2.1)],[e(3.1,4.1,-2.1),e(0,7.8,-2.1)]],.2)
    k.using({ink:'#83715d',kind:WOOD},()=>k.solid([[a-1.6,b-9.6],[a-1.6,b-1.4],[a+1.6,b-1.4],[a+1.6,b-9.6]],1.15,1.4));for(const s of [-1.6,1.6])rail([a+s,b-9.4],[a+s,b-2],1.4)
  })
  // Low brick walls along the moat.
  const bank=(p,h=.75,w=.5)=>{k.using({ink:'#a58d7e',kind:BRICK,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]);k.solid([f.at(-.2,w/2),f.at(f.long+.2,w/2),f.at(f.long+.2,-w/2),f.at(-.2,-w/2)],-1.8,Y+h,{under:false})}});loose('#8a7a68',PLAIN,()=>{for(let i=0;i<p.length-1;i++)k.beam(up(p[i],Y+h+.06),up(p[i+1],Y+h+.06),w+.16,.14)})}
  bank([[-46,-38.8],[-15.4,-70],[-19.6,-91.2]]);bank([[-20.4,-96.4],[-20.4,-103],[-25,-103],[-25,-101],[-60,-99]]);bank([[2.4,-96],[2,-102],[6,-102]]);bank([[11,-101],[24,-101],[60,-94],[62,-98],[66,-101],[71,-100],[75,-98],[77,-94],[76,-89],[70,-84],[75,-55],[73,-50],[74,-24],[37.6,-19]],.55);bank([[38.6,-6.2],[72,-12],[79,-5],[86,17],[81,28],[32,28],[32,21],[26,18],[25,12],[32,5],[32,-1],[34.6,-5]],.6)

  /* ---- Chapel ---- */
  const K=(a,b)=>[39.7+a*.999-b*.045,13.9+a*.045+b*.999],bay4=(a0,a1,b0,b1)=>[K(a0,b0),K(a0,b1),K(a1,b1),K(a1,b0)]
  story(['Chapel','Kapelle'],['The chapel is older than the castle one sees today. Records first name it around 1420. In 1703 a part of its roof fell in, and Baron Etienne van Zuylen later had it restored as chapel of the castle.','Die Kapelle ist älter als das heutige Schloss. Um 1420 wird sie zum ersten Mal genannt. 1703 stürzte ein Teil ihres Dachs ein, und Baron Etienne van Zuylen ließ sie später als Schlosskapelle wiederherstellen.'],()=>{
    const T=bay4(-1.9,2.5,-2.2,2.2),t=walls(T,.6,15.4,[[0,[[1.4,[2.2],{...door(1.5,2.8),kind:'pointed'}],[5.2,[2.2],{...gothic,w:1.4,h:3}],[9.4,[1.6,2.8],{...gothic,back:'stone',deep:.15,h:1.8}],[12.2,[1.5,2.9],{...gothic,h:2.2,back:'dark'}]]],...[1,2,3].map(i=>[i,[[9.4,[1.6,2.8],{...gothic,back:'stone',deep:.15,h:1.8}],[12.2,[1.5,2.9],{...gothic,h:2.2,back:'dark'}]]])]);for(const f of t){strip(f,4.8);strip(f,8.9);strip(f,11.8);frieze(f,14.7)}const o=grow(T,.5),c=K(.3,0);for(let i=0;i<4;i++){const j=(i+1)%4;slates(up(o[i],15.3),up(o[j],15.3),up(c,20.6),up(c,20.6));lead(up(o[i],15.3),up(c,20.6))}cone(...c,[[1.95,17.1],[1.6,19],[.1,27.8]],8,20);spike(...c,27.6,2.2)
    const l=[[3,[2.6,6.2,9.8],{...gothic,h:2.8,w:1.1}]],N1=bay4(2.5,16.5,-3.7,3.7);walls(N1,.6,6.8,[[1,l],[3,flipped(14,l)]],{skip:[0,2]});saddle([N1[1],N1[2],N1[3],N1[0]],6.8,11.4);const X=[K(15.8,6),K(21.2,6),K(21.2,-5.8),K(15.8,-5.8)],x=facesOf(X);walls(X,.6,6.8,[[0,[[2.8,[2.7],{...gothic,w:1.8,h:3.4}]]],[2,[[2.8,[2.7],{...gothic,w:1.8,h:3.4}]]]],{skip:[]});const v=(i,u,y,d)=>n.at(x[i],u,y,d);for(const [u,s] of [[-.4,1],[5.8,-1]])slates(v(0,u,6.4,.3),v(0,u,6.4,-12.1),v(0,2.7,11.2,-12.1),v(0,2.7,11.2,.3));brick(RED,()=>{for(const i of [0,2])put([v(i,0,6.8,0),v(i,5.4,6.8,0),v(i,2.7,11,0)],[0,0,i?-1:1])})
    const A=[K(21.2,-3.7),K(21.2,3.7),K(26,3.7),K(28.6,1.9),K(28.6,-1.9),K(26,-3.7)],a=walls(A,.6,6.8,[[2,[[2.8,[1.5],{...gothic,w:1,h:2.8}]]],[3,[[2.8,[1.9],{...gothic,w:1,h:2.8}]]],[4,[[2.8,[1.5],{...gothic,w:1,h:2.8}]]],[1,[[2.8,[2.4],{...gothic,w:1,h:2.8}]]]],{skip:[0]}),g=grow(A,.35),r=[K(16.5,0),K(25.4,0)].map(p=>up(p,11.4));slates(up(g[1],6.6),up(g[2],6.6),r[1],r[0]);slates(up(g[5],6.6),up(g[0],6.6),r[0],r[1]);for(const i of [2,3,4])slates(up(g[i],6.6),up(g[i+1],6.6),r[1],r[1]);lead(r[0],r[1]);const Z=bay4(21.4,28.6,6,11);walls(Z,.6,5,[[1,[[2,[2,5],{...gothic,h:1.8}]]],[2,[[2,[2.5],{...gothic,h:1.8}]]]],{skip:[3]});saddle([Z[1],Z[2],Z[3],Z[0]],5,8);brick(DARK,()=>{for(const q of [4.5,8.1,11.7])for(const s of [-1,1])k.box({x:K(q,s*4)[0],z:K(q,s*4)[1],ux:1,uz:0},.6,.9,.6,5.6);for(const q of [A[2],A[3],A[4],A[5]])k.box({x:q[0],z:q[1],ux:1,uz:0},.7,.7,.6,5.6)})
  })

  /* ---- Gardens ---- */
  const lift=(p,h,w,ink=LEAF)=>loose(ink,LEAVES,()=>{for(let i=0;i<p.length-1;i++)k.beam([p[i][0],Y+h/2-.05,p[i][1]],[p[i+1][0],Y+h/2-.05,p[i+1][1]],w,h)}),disc=(x,z,r0,r1,a0,a1,ink,y,kind=LEAVES,c=8)=>k.using({ink,kind,loose:true},()=>{for(let i=0;i<c;i++){const p=(r,j)=>{const a=(a0+(a1-a0)*j/c)/57.2958;return [x+r*Math.sin(a),y,z-r*Math.cos(a)]};put([p(r0,i),p(r1,i),p(r1,i+1),p(r0,i+1)],[0,1,0])}}),flat=(q,ink,kind,y)=>k.using({ink,kind,loose:true},()=>k.lid(q,y)),bush=(x,z,r=.8,h=1.3,ink='#4c6a3c')=>loose(ink,LEAVES,()=>{k.cone(x,z,r*.8,r,Y-.1,Y+h*.45,8,{under:false});k.cone(x,z,r,.1,Y+h*.45,Y+h,8,{under:false})}),yew=(x,z)=>loose('#3f5733',LEAVES,()=>k.cone(x,z,.62,.06,Y-.1,Y+2.6,7,{under:false})),GRAVEL='#c3b69c'
  story(['Rose garden','Rosengarten'],['The round garden before the gate was laid out by Hendrik Copijn, who also planned the park. Beds run from its middle like the spokes of a wheel.','Den runden Garten vor dem Tor legte Hendrik Copijn an, der auch den Park plante. Seine Beete laufen von der Mitte aus wie die Speichen eines Rades.'],()=>{
    const [x,z]=[43,-61];disc(x,z,21.6,25.8,0,360,GRAVEL,Y+.1,PAVING,40);for(let i=0;i<6;i++){const a=i*60+12;disc(x,z,8.5,16.5,a-2.6,a-.6,'#a3423d',Y+.32);disc(x,z,8.5,16.5,a+.6,a+2.6,'#a3423d',Y+.32);disc(x,z,17.6,19.2,a+8,a+52,'#a3423d',Y+.3);disc(x,z,5.6,7,a+6,a+54,'#b3524a',Y+.3);disc(x,z,19.6,20.2,a+4,a+56,'#5c7a42',Y+.45)}disc(x,z,0,2.6,0,360,'#a3423d',Y+.35);for(let i=0;i<12;i++){const a=i*30/57.3;bush(x+20.6*Math.sin(a),z-20.6*Math.cos(a),.8,1.2)}
    flat([[13.5,-41],[16.5,-46.6],[27,-52],[31,-46],[24,-39.6]],GRAVEL,PAVING,Y+.09);road([[2.6,-93.8],[9,-93.4],[18,-88],[27,-78]],4,GRAVEL);road([[8.6,-101],[8.8,-93.4]],3.4,GRAVEL);road([[34,-37.6],[33.6,-30],[35.4,-18.6],[36.6,-5.6]],2.4,GRAVEL)
  })
  story(['Roman garden','Römischer Garten'],['Paths meet in a round place with a fountain. Beside it lie two beds of scrolls in box and coloured gravel.','Wege treffen sich auf einem runden Platz mit Brunnen. Daneben liegen zwei Beete mit Ranken aus Buchs und farbigem Kies.'],()=>{
    for(const [x,z] of [[-133,-25],[-106.5,-28]]){const p=(a,b)=>[x+a*.955+b*.29,z-a*.29+b*.955],w=9.4,l=15.5,edge=(q)=>{const c=[[-w,-l],[-w*.86,-l*.4],[-w*1.02,0],[-w*.86,l*.4],[-w,l],[-w*.35,l*.9],[0,l*1.04],[w*.35,l*.9],[w,l],[w*.86,l*.4],[w*1.02,0],[w*.86,-l*.4],[w,-l],[w*.35,-l*.9],[0,-l*1.04],[-w*.35,-l*.9]];return c.map(([a,b])=>p(a*q,b*q))};flat(edge(1),'#8e5b4a',EARTH,Y+.1);flat(edge(.9),'#ddd0ae',PAVING,Y+.14)
      const curl=(a,b,r,s,t0)=>{const q=Array.from({length:17},(_,i)=>{const t=t0+s*i*.42,R=r*(1-i/18);const [X,Z]=p(a+R*Math.cos(t),b+R*Math.sin(t));return [X,Y+.26,Z]});loose('#4d5e38',LEAVES,()=>{for(let i=0;i<16;i++)k.beam(q[i],q[i+1],.34,.26)})};for(const s of [-1,1])for(const v of [-1,1]){curl(s*4.6,v*10.4,3,s*v,s>0?0:3.14);curl(s*4.8,v*4.4,2.8,-s*v,s>0?3.14:0);curl(s*1.8,v*7.4,1.6,s*v,1.57)}flat([p(-1.8,-2.2),p(-1.8,2.2),p(1.8,2.2),p(1.8,-2.2)],'#a3563f',LEAVES,Y+.3);for(const b of [-3,3])lift([p(-3,b),p(0,b*.5),p(3,b)],.3,.5,'#a3563f')}
    const [x,z]=[-105.4,21.6];k.using({ink:'#a9a294',kind:PLAIN},()=>{k.cone(x,z,1.7,1.7,Y,Y+.6,14);k.cone(x,z,.4,.25,Y+.6,Y+2.2,8);k.cone(x,z,.4,1,Y+2.2,Y+2.5,10);k.cone(x,z,.14,.1,Y+2.5,Y+3.6,6)});for(let i=0;i<8;i++){const a=(i*45+8)/57.3;disc(x,z,9.6,11.6,i*45+36,i*45+57,['#a3423d','#8a7a4c'][i%2],Y+.3,LEAVES,4);yew(x+16.5*Math.sin(a+.4),z-16.5*Math.cos(a+.4))}for(let i=0;i<9;i++){yew(-150+i*2.1,-44+i*7.4);yew(-84+i*4,-22+i*7)}
  })
  story(['Garden south of the moat','Garten südlich des Grabens'],['This garden follows the line of the castle front. A star and two striped ovals in red and white stand in the lawn.','Dieser Garten folgt der Achse der Schlossfront. Ein Stern und zwei rot-weiß gestreifte Ovale liegen im Rasen.'],()=>{
    const p=(a,b)=>[7.6+a*.993+b*.11,86-a*.11+b*.993];for(const b of [-30,33])for(let i=0;i<7;i++){const t=q=>Math.sqrt(Math.max(0,1-q*q)),y0=(i-3.5)/3.5,y1=(i-2.5)/3.5,q=[[-t(y0)*4.6,b+y0*5.4],[0,b+y0*5.4+1.2*t(y0)],[0,b+y1*5.4+1.2*t(y1)],[-t(y1)*4.6,b+y1*5.4]];for(const s of [1,-1])k.using({ink:i%2?'#e6e0d2':'#a3322f',kind:LEAVES,loose:true},()=>put(q.map(([a,c])=>up(p(a*s,c),Y+.25)),[0,1,0]))}
    flat([p(-6,-6),p(-6,6),p(6,6),p(6,-6)],'#ddd7c6',PAVING,Y+.12);flat(Array.from({length:12},(_,i)=>{const r=i%2?1.7:4.8,a=i*.5236;return p(r*Math.sin(a),-r*Math.cos(a))}),'#a3322f',LEAVES,Y+.28);for(const s of [-1,1]){for(const v of [-1,1])lift([p(s*11,v*3.6),p(s*16,v*3.6)],.7,.9,'#d9d2b8');lift([p(s*16,-3.6),p(s*18.4,0),p(s*16,3.6)],.7,.9,'#d9d2b8');for(const [a,b] of [[-36,-13],[13,38]])lift([p(s*11.4,a),p(s*11.4,b)],.6,1,'#6c7f45');for(let i=0;i<9;i++)yew(...p(s*22,-38+i*10))}
  })
  // Meadow trees, woods, people, swans.
  const near=[[[-66,-116],[90,-120],[88,42],[-45,47],[-62,-46]],[[-160,-56],[-74,-78],[-40,48],[-84,54],[-94,64],[-150,66]],[[-40,40],[44,36],[58,136],[-28,146]],[[-108,-97],[-68,-97],[-58,-44],[-96,-54]],[[96,-112],[240,-150],[250,40],[150,30],[118,-10],[96,-40]]],ways=[...PATHS.map(l=>[1.1,l]),...town.streets],lines=ways.filter(([,l])=>l.some(p=>Math.hypot(...p)<330)).map(([w,l])=>[w/2+1.4,l]),clearWay=(x,z)=>lines.every(([w,l])=>{for(let i=0;i<l.length-1;i++){const [a,b]=l[i],[c,d]=l[i+1],ex=c-a,ez=d-b,t=Math.max(0,Math.min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez||1)));if(Math.hypot(a+ex*t-x,b+ez*t-z)<w)return false}return true}),homes=town.houses.map(h=>h.rings[0]).filter(r=>Math.hypot(...r[0])<330)
  const INKS=['#4f6636','#5a713c','#66793f','#4a5e35','#6f7f45','#596b36'];for(let i=0;i<2600;i++){const a=k.roll()*6.2832,r=Math.sqrt(k.roll())*320,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)>330||near.some(q=>within(q,x,z)&&!(q===near[4]&&k.roll()<.08))||wet(x,z)||shore(x,z)<2.5||homes.some(q=>far(q,x,z)<5||within(q,x,z))||!clearWay(x,z))continue;tree(x,z,{h:11+k.roll()*8,y:ground(x,z)-.2,ink:INKS[i%6],kind:i%4?'round':'crown'})}
  for(const [x,z,h,kind] of [[-36,-70,5],[-30,-80,4.4],[-46,-60,3.6],[-54,-92,5],[20,-36,6,'fir'],[27,-28,9],[33,-14,8],[14,-86,8],[66,-34,9],[72,-68,5],[20,-98,4],[52,-92,4.6],[77,8,8],[72,24,8],[46,-10,7],[31,0,7],[-58,-34,12],[-66,-28,10],[-40,51,12],[-46,58,13]])if(!wet(x,z))tree(x,z,{h,y:ground(x,z)-.15,ink:INKS[Math.floor(k.roll()*6)],kind:kind||'round'})
  for(const l of PATHS){const c=[l[0]];for(let i=1;i<l.length;i++){if(wet(...l[i])&&wet(...l[i-1]))c.length=0;c.push(l[i])}if(c.length>1)road(c,Math.min(...l.map(p=>Math.hypot(...p)))>150?3:2.2,GRAVEL)}
  lift([[-22,-86],[-19,-73],[-46,-44]],1.1,1.1);lift([[-24,-99],[-57,-96.6]],1.1,1.1);for(const [x,z] of [[17,-48],[-3,-92],[33,-38],[-43,44],[37,34]])lamp(x,z,ground(x,z));road([[-20.5,-92.6],[-36,-87],[-53,-80.4]],3.2,'#aaa08e');road([[-66,-75.6],[-76,-73]],4,'#aaa08e');road([C(21.2,8),C(24,8),C(24,-3)],3,'#8f867a')
  const coats=['#8c3b33','#35507a','#d8d2c4','#4c6b4a','#b98a3c'],spots=[[12,-41.4],[14,-43],[30,-51],[24,-46],[46,-37],[60,-78],[8.6,-97],[-1,-93.6],[-30,-89],[-44,-84],[-38,-83],[0,42],[2,43],[20,40],[-52,20],[-60,8],[-70,-10],[-105,14],[-98,24],[-112,20],[12,63],[-8,76],[36,14],[36,20],[-28,46],[52,-84]];spots.forEach(([x,z],i)=>{const y=wet(x,z)?null:ground(x,z)+.1;if(y!==null)person(x,z,k.roll()*360,{coat:coats[i%5],y})})
  loose('#f0eee8',PLAIN,()=>{for(const [x,z,t] of [[-40,8,1],[-37,11,1.4],[-24,18,.4],[58,-104,2]]){const a=(o,h)=>[x+o*Math.cos(t),h,z+o*Math.sin(t)];k.box({x,z,ux:Math.cos(t),uz:Math.sin(t)},1,.5,0,.38);k.beam(a(.45,.3),a(.62,1),.12);k.beam(a(.6,1),a(.85,.95),.12)}})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:0,clear:(x,z)=>wet(x,z)||x>-21&&x<21&&z>-104&&z<-3,tree:(x,z,o)=>near.slice(0,3).some(q=>within(q,x,z))||tree(x,z,o),trees:260,street:'#a89d8a',roofs:[['#a4583f',TILES],['#5b5d61',SLATE],['#8a5a4a',TILES],['#6a6460',TILES]],walls:['#b58a72','#a87a62','#dcd6c8','#c3a288','#b39a84']})
}

export const castle={
  id:'dehaar',name:['De Haar Castle','Kasteel de Haar'],place:['Netherlands','Niederlande'],spot:[4.9864,52.1212],zero:0,dem:'dehaar',usual:2025,seed:1892,reach:210,sea:{y:0,ink:'#41503f'},
  soil:{uGrass:'#6b8a40',uDry:'#84924c',uSoil:'#82765a',uRock:'#7f7768',uTree:'#465c2e'},sun:[150,42],air:['#8bb3d2','#dfe6e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The castle that Pierre Cuypers raised from a ruin between 1892 and 1912, with outer court, chapel, gatehouse and gardens.','Das Schloss, das Pierre Cuypers zwischen 1892 und 1912 aus einer Ruine erstehen ließ, mit Vorhof, Kapelle, Torhaus und Gärten.']]],
  home:[[-14,12,-24],212,15,104],cover:[[-14,13,-26],214,12,86],mini:{view:[[-20,8,-38],208,26,190],foot:-1.4},
  sights:[
    [['Gate and bridge','Tor und Brücke'],[1,12,-34],62,7,58],[['From the south','Von Süden'],[-8,12,-16],170,5,78],[['Across the moat from the west','Über den Graben von Westen'],[-26,12,-26],240,5,100],[['Outer court','Vorhof'],[-60,7,-66],268,10,62],
    [['Dovecote gate','Taubentor'],[-13,6,-93],80,9,30],[['Chapel','Kapelle'],[48,9,14],242,8,56],[['Castle from the air','Schloss aus der Luft'],[-16,4,-20],150,38,230],[['Roman garden','Römischer Garten'],[-108,2,-4],196,36,96]
  ],
  cuts:[],
  story:[
    ['A castle stood here in the Middle Ages. It came to the Van Zuylen family through the marriage of Josina van de Haar and Dirk van Zuylen, later stood empty and fell into ruin.','Schon im Mittelalter stand hier eine Burg. Durch die Ehe von Josina van de Haar und Dirk van Zuylen kam sie an die Familie Van Zuylen, stand später leer und verfiel zur Ruine.'],
    ['In 1887 Baron Etienne van Zuylen married Hélène de Rothschild, whom he had met at a masked ball in Paris. From 1892 the architect Pierre Cuypers built the castle anew for them on the old walls.','1887 heiratete Baron Etienne van Zuylen Hélène de Rothschild, die er auf einem Maskenball in Paris kennengelernt hatte. Ab 1892 baute der Architekt Pierre Cuypers für das Paar das Schloss auf den alten Mauern neu.'],
    ['The work ended in 1912. Hendrik Copijn laid out gardens and a landscape park around the castle.','1912 endeten die Arbeiten. Hendrik Copijn legte Gärten und einen Landschaftspark um das Schloss an.']
  ],
  themes:[],
  sources:[['Kasteel de Haar: the family','https://www.kasteeldehaar.nl/en/ontdek-de-haar/het-kasteel/familiegeschiedenis/'],['Kasteel de Haar: the chapel','https://www.kasteeldehaar.nl/en/the-chapel/'],['Kasteel de Haar: the gardens','https://www.kasteeldehaar.nl/en/castle-gardens-de-haar/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Castle, outer court, chapel, moats and paths follow the outlines in OpenStreetMap. Heights were worked out from photographs fitted to that plan. Expected error of the heights: one to two metres. Roofs in the middle of the castle, the patterns of the flower beds and the inner fronts are simplified, rooms inside are not shown. The woods of the park are drawn by rule, not tree by tree.','Schloss, Vorhof, Kapelle, Gräben und Wege folgen den Umrissen in OpenStreetMap. Höhen wurden aus Fotografien bestimmt, die an diesen Plan angepasst wurden. Erwarteter Fehler der Höhen: ein bis zwei Meter. Die Dächer in der Mitte des Schlosses, die Muster der Blumenbeete und die inneren Fronten sind vereinfacht, Innenräume sind nicht gezeigt. Die Wälder des Parks sind nach einer Regel gezeichnet, nicht Baum für Baum.'],
  land,build
}
