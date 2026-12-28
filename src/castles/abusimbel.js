import {BRICK,PLAIN} from './kit.js'
import {atlas,egyptian,figure,PAINT} from './egypt.js'
import {props} from './props.js'
import {southern} from './southern.js'
import {carveFront,cliff,mix,noise,place,smooth} from './abusimbelRock.js'
import {greatHalls,smallHalls} from './abusimbelHalls.js'

// The two temples of Abu Simbel, in metres around 31.62563 E, 22.33682 N, the threshold of the great temple. Level 0 is that threshold, 65 metres
// lower before 1968. The temples kept their places to each other when they were moved, so they stand still here and the land around them changes.
// Lengths come from the plans of Lepsius and of the Egyptian antiquities service and from a measured section; heights partly from photographs.
export const NEW=-1255,FOUND=1813,CLEARED=1910,TODAY=2024,OLD=[-1300,1000],WORN=[1001,1e4]
const RAISED=1968,WATER=-8.5
export const G=place(0,0,104),N=place(116.4,-85.3,146)
const ROCKS={rock:'#b98c62',cut:'#c69a6c'},STONE='#c59768',LIGHT='#cfa87b'
const GREAT={foot:12.3,lean:.496,top:37,edge:y=>18-3.6*y/(12.3/.369),wide:41,deep:58,wall:{half:y=>16-1.6*y/(12.3/.369),o:y=>-.127*y,top:12.3/.369},inks:ROCKS,seed:3}
const SMALL={foot:7.2,lean:.5,top:23,edge:y=>17.6-.14*y,wide:32,deep:38,wall:{half:y=>16.2-.04*y,o:y=>3-.2*y,top:14},inks:ROCKS,seed:8}

// ------------------------------------------------------------------ The land
const RIVER=[Math.sin(144*Math.PI/180),-Math.cos(144*Math.PI/180)],cliffs={G:cliff(GREAT),N:cliff(SMALL)}
/** The hill of one temple without its rough skin, [height, how much it counts]. */
function hill(F,how,C,x,z){
  const [u,o]=F.of(x,z),s=Math.abs(u),inner=how.wide-5
  if(s>inner+34||o>90||o<-how.deep-60)return [0,0]
  const own=smooth(inner+30,inner-2,s)*smooth(-how.deep-55,-how.deep+8,o)*smooth(58,30,o)
  // The floor before the front reaches a little way into the rock, which hides the step.
  const room=s<how.edge(0)+3.5&&o>-3.5,y=room?0:s<how.edge(0)+3.5?Math.min(C.y(o),(-3.5-o)*9):C.y(o+1.8)
  return [Math.max(0,y-(o>-how.deep+6&&s<inner?1.3:0)),own]
}
const drift=(x,z)=>{ // Sand of 1813 before the great temple: high in the north, where it came from.
  const [u,o]=G.of(x,z)
  if(o<-5||o>95||u<-60||u>80)return 0
  const high=mix(12.2,21.5,smooth(-15,17,u))+Math.max(0,u-17)*.16
  return Math.max(0,(high-Math.max(0,o+1)*.47)*smooth(-46,-19,u)*smooth(75,34,u))
}
function land(x,z,natural,year){
  const d=x*RIVER[0]+z*RIVER[1],t=x*.809-z*.588,rough=noise(x*.021+9,z*.021)*3+noise(x*.09,z*.09)*.8
  let y
  if(year<RAISED){
    // The valley of the Nile: cliffs, sand between them, the bank, the river 600 metres wide and the low eastern shore.
    const inland=natural+42,edge=16+noise(t*.013,2)*26-Math.max(0,Math.abs(t-70)-120)*.03,wild=Math.min((edge-d)/.6,38+rough+(edge-d)*.05)
    const west=mix(Math.max(0,wild),inland+rough,smooth(-150,-420,d))
    const sand=Math.max(0,Math.min(56,(8-d)*.31)),gap=smooth(46,24,Math.abs(t-64+d*.12))
    y=d>edge?0:mix(west,Math.min(sand+rough*.3,Math.max(sand*.8,west)),gap)
    y-=smooth(40,63,d)*8.4+smooth(58,82,d)*7
    if(d>600)y=mix(-15,1.5+rough*.7+Math.max(0,natural+9)*1.4+Math.max(0,d-900)*.004,smooth(625,730,d))
  }else y=natural<-7.5?natural-3:natural
  for(const [F,how,C] of [[G,GREAT,cliffs.G],[N,SMALL,cliffs.N]]){const [h,own]=hill(F,how,C,x,z);if(own>0)y=mix(y,h+(h>3?rough*.4:0),own)}
  // The level place before both temples.
  const [u,o]=G.of(x,z),[v,p]=N.of(x,z)
  if(year>=RAISED){const plain=smooth(85,45,Math.max(Math.abs(u-20)-15,o-12,-o+3))*(o>12||Math.abs(u)<20?1:0),other=smooth(60,30,Math.max(Math.abs(v),p-10))*(p>7?1:0);y=mix(y,Math.min(y,.0),Math.max(plain,other)*(o>10||p>7?1:0))}
  if(year<=FOUND&&year>1000)y=Math.max(y,drift(x,z))
  return y
}

// ------------------------------------------------------------------ The fronts
const slab=(k,F,u0,u1,o0,o1,y0,y1)=>k.solid([[u0,o0],[u1,o0],[u1,o1],[u0,o1]].map(p=>F.at(...p)),y0,y1)
/** A surface of a frame: from left to right, foot to head. on(u, y) gives o. */
const upright=(F,u0,u1,y0,y1,on)=>(a,b)=>{const u=mix(u0,u1,a),y=mix(y0,y1,b);return F.p(u,y,on(y)+.05)}
/** The side of a block: along o from o0 to o1 at u, seen from the right hand side or, with s -1, from the left. */
const flank=(F,u,s,o0,o1,y0,y1)=>(a,b)=>F.p(u+s*.05,mix(y0,y1,b),s>0?mix(o1,o0,a):mix(o0,o1,a))
let shown=null
const named=(k,name,text,draw,more={})=>{shown={name,text};k.using({item:shown,...more},draw);shown=null}
/** Everything that changes with paint is drawn twice: once new, once bare. */
const twice=(k,draw)=>{for(const [span,painted] of [[OLD,true],[WORN,false]])k.using({span,...shown&&{item:shown}},()=>draw(painted))}
const broken=f=>(x,y,z)=>Math.max(f(x,y,z),(y-7.9-Math.sin(x*1.7)*.35-Math.max(0,-x-.3)*1.25-Math.sin(z*1.3)*.4)*.75)

function greatFront(k){
  const e=egyptian(k),wall=GREAT.wall.o,p=2.4
  named(k,['Great Temple of Ramesses II','Großer Tempel Ramses’ II.'],['Four seated figures of the king, over 20 metres high with their crowns and the base, were carved from the living rock. The front is 38 metres wide and more than 30 metres high.','Vier Sitzbilder des Königs, mit Krone und Sockel über 20 Meter hoch, wurden aus dem gewachsenen Fels gehauen. Die Front ist 38 Meter breit und mehr als 30 Meter hoch.'],()=>carveFront(k,G,{...GREAT,holes:[[-1.35,1.35,0,6.3,()=>-1.6,'#4a3a2b'],[-1.3,1.3,11.6,19.6,y=>wall(y)-1.5]]}))
  const colossi=[[-12.1,'double',1],[-5.75,'double',0],[5.75,'double',0],[12.1,'double',0]]
  named(k,['Thrones and bases','Throne und Sockel'],['Bound prisoners kneel along the way to the door: people of Kush in the south, of Syria in the north. On the sides of the thrones two Nile gods tie the plants of Upper and Lower Egypt together.','Am Weg zur Tür knien gefesselte Gefangene: Menschen aus Kusch im Süden, aus Syrien im Norden. An den Seiten der Throne binden zwei Nilgötter die Pflanzen Ober- und Unterägyptens zusammen.'],()=>k.using({ink:STONE,kind:PLAIN},()=>{
    for(const s of [-1,1])slab(k,G,s>0?2.7:-15.6,s>0?15.6:-2.7,-2,11.2,-.5,p)
    for(const [u] of colossi){slab(k,G,u-2.95,u+2.95,-2,7,p,p+5.6);slab(k,G,u-1.2,u+1.2,6.9,7.6,p,p+4.4);slab(k,G,u-2.95,u+2.95,-2.4,1.5,p+5.6,p+7.4)}
    // Pillars at the backs of the figures, against the leaning wall.
    k.using({span:OLD},()=>{for(const [u] of colossi)slab(k,G,u-1.7,u+1.7,-3.4,2.1,p+7.4,p+16)})
    k.using({span:WORN},()=>{for(const [u] of colossi)if(u!==-5.75)slab(k,G,u-1.7,u+1.7,-3.4,2.1,p+7.4,p+15.6);slab(k,G,-8.2,-4.6,-3.4,1.4,p+7.4,p+9.8);slab(k,G,-8.4,-6.1,-3.4,.7,p+9.8,p+12.6);slab(k,G,-7.6,-6.4,-3.4,-.4,p+12.6,p+15.2)})
  }))
  const hide=([x,,z])=>{const [,o]=G.of(x,z);return o<1.3}
  named(k,['Colossi of Ramesses II','Kolosse Ramses’ II.'],['Each shows the king with the double crown, his hands on his knees. The second from the south lost its upper half in an earthquake, still in the reign of Ramesses. Head and shoulders lie where they fell.','Jeder zeigt den König mit der Doppelkrone, die Hände auf den Knien. Der zweite von Süden verlor seine obere Hälfte bei einem Erdbeben noch zu Lebzeiten Ramses’. Kopf und Schultern liegen, wo sie hinfielen.'],()=>{
    const at=u=>G.p(u,p,1.9),look={coarse:1.8,finer:1.3}
    twice(k,painted=>{for(const [u,,whole] of colossi){
      if(!painted&&u===-5.75){e.statue(figure('seated',{coarse:1.7,bare:true,shape:broken,key:'broken'}),at(u),G.turn,1,{ink:LIGHT,hide});continue}
      e.statue(figure('seated',{...look,crown:painted||whole?'double':'red'}),at(u),G.turn,1,{hide,...!painted&&{ink:LIGHT}})
    }})
    k.using({span:WORN},()=>{ // The fallen head and shoulders.
      // Turned on the side, then laid down; `mid` is the middle of the piece in the metres of the statue.
      const roll=78*Math.PI/180,tilt=97*Math.PI/180,mid=[0,12.4,1.4],fall=([u,y,o])=>{const a=u*Math.cos(roll)+o*Math.sin(roll),c=o*Math.cos(roll)-u*Math.sin(roll);return [a*.8+(y*Math.sin(tilt)+c*Math.cos(tilt))*-.6,y*Math.cos(tilt)-c*Math.sin(tilt),a*.6+(y*Math.sin(tilt)+c*Math.cos(tilt))*.8]}
      const lean=v=>{const [u,y,o]=fall([v[0]*G.side[0]+v[2]*G.side[1],v[1],v[0]*G.out[0]+v[2]*G.out[1]]);return [G.side[0]*u+G.out[0]*o,y,G.side[1]*u+G.out[1]*o]},m=fall(mid)
      e.statue(figure('seated',{coarse:1.7,crown:'red',shape:f=>(x,y,z)=>Math.max(f(x,y,z),9.6-y+Math.sin(x*2)*.4,Math.abs(x+.3)-2.4+Math.sin(y*1.9)*.3),key:'fallen'}),G.p(-7.2-m[0],1-m[1],15.6-m[2]),G.turn,1,{ink:LIGHT,lean,hide:([,y])=>y<-.6})
    })
  })
  named(k,['Family of the king','Familie des Königs'],['Beside and between the legs stand queens, sons and daughters of the king, among them Nefertari and his mother Tuya. They look small only next to him: the tallest measure well over three metres.','Neben und zwischen den Beinen stehen Königinnen, Söhne und Töchter des Königs, darunter Nefertari und seine Mutter Tuja. Klein wirken sie nur neben ihm: Die größten messen weit über drei Meter.'],()=>twice(k,painted=>{
    const queen=figure('standing',{coarse:2.4,crown:'plumes',cloth:'wig',beard:false,skin:PAINT.woman,dress:PAINT.white}),child=figure('standing',{coarse:3,crown:'none',cloth:'wig',beard:false,skin:PAINT.woman,dress:PAINT.white}),how=painted?{}:{ink:LIGHT}
    for(const [u] of colossi){for(const s of [-1,1])e.statue(queen,G.p(u+s*2.75,p,7.5),G.turn,.34,how);e.statue(child,G.p(u,p,8.2),G.turn,.21,how)}
  }))
  named(k,['Re-Horakhty above the door','Re-Harachte über der Tür'],['The god of the rising sun steps out of the wall. In his hands he holds the signs User and Maat; with the sun on his head they spell the throne name of Ramesses: Usermaatre.','Der Gott der aufgehenden Sonne tritt aus der Wand. In den Händen hält er die Zeichen User und Maat; mit der Sonne auf dem Kopf ergeben sie den Thronnamen Ramses’: Usermaatre.'],()=>twice(k,painted=>{
    e.statue(figure('standing',{coarse:1.8,falcon:true,crown:'disc'}),G.p(0,11.65,wall(12)-.75),G.turn,.57,painted?{}:{ink:LIGHT})
    for(const s of [-1,1]){e.figure(upright(G,s>0?1.7:-6.7,s>0?6.7:-1.7,13.6,18.6,wall),'king',{painted,mirror:s>0,ink:painted?PAINT.white:STONE})}
  }))
  named(k,['Cornice and frieze','Hohlkehle und Fries'],['The names of the king run across the whole front, in the frieze and again on the cornice above it, between rearing cobras.','Die Namen des Königs laufen über die ganze Front, im Fries und noch einmal auf der Hohlkehle darüber, zwischen aufgerichteten Kobras.'],()=>twice(k,painted=>{
    const ink=painted?PAINT.white:STONE,half=15
    e.text(upright(G,-half,half,23.6,25.7,wall),14,1,{painted,lines:true,ink,seed:21})
    e.text(upright(G,-half,half,21.3,23.3,wall),15,1,{painted,lines:true,ink,seed:3})
    // A cornice that swings forward, painted with cobras and names.
    const swing=[[0,0],[.05,.9],[.3,1.7],[.85,2.3],[1.3,2.5],[1.3,3]],curve=(a,b)=>{const y=26+b*2.5,i=swing.findIndex((q,i)=>i&&q[1]>=b*2.5),[p0,p1]=[swing[i-1],swing[i]],f=(b*2.5-p0[1])/(p1[1]-p0[1]);return G.p(mix(-half,half,a),y,wall(26)+.35+mix(p0[0],p1[0],f))}
    k.using({ink:painted?PAINT.white:STONE,kind:PLAIN,loose:true},()=>{
      for(let i=1;i<swing.length;i++){const q=(u,j)=>G.p(u,26+swing[j][1],wall(26)+.35+swing[j][0]);k.quad(q(-half,i-1),q(half,i-1),q(half,i),q(-half,i));for(const s of [-1,1]){const c=[q(s*half,i-1),q(s*half,i),G.p(s*half,26+swing[i][1],-5),G.p(s*half,26+swing[i-1][1],-5)];s>0?k.quad(c[0],c[3],c[2],c[1]):k.quad(...c)}}
      const y=29;k.quad(G.p(-half,y,wall(26)+1.65),G.p(half,y,wall(26)+1.65),G.p(half,y,-6),G.p(-half,y,-6))
    })
    const tile=(name,from,wide,times)=>{const f=(a,b)=>{const c=curve(from+a*wide,b*.96);return [c[0]+G.out[0]*.12,c[1],c[2]+G.out[1]*.12]};for(let j=0;j<5;j++)e.part(f,name,j/5,(j+1)/5,{painted,times,ink})}
    for(let i=0;i<9;i++){tile('uraei',i/9,.042,1);tile(i%2?'ramessu':'usermaatre',i/9+.042,.069,1)}
    // Round mouldings at the corners of the front.
    k.using({ink:painted?PAINT.yellow:STONE,kind:PLAIN,loose:true},()=>{for(const s of [-1,1])k.beam(G.p(s*15.55,0,.15),G.p(s*14.75,26,wall(26)+.2),.55,.55)})
  }))
  named(k,['Baboons greeting the sun','Paviane begrüßen die Sonne'],['A row of 22 baboons looks to the east with raised arms. Baboons chatter at daybreak, so the Egyptians thought that they welcomed the sun god.','Eine Reihe von 22 Pavianen blickt mit erhobenen Armen nach Osten. Paviane kreischen bei Tagesanbruch, darum glaubten die Ägypter, sie begrüßten den Sonnengott.'],()=>twice(k,painted=>{
    const ape=figure('baboon',{coarse:1.35})
    for(let i=0;i<22;i++)if(painted||![7,12,13,14,15].includes(i))e.statue(ape,G.p(-13.9+i*27.8/21,29,-3.4),G.turn,.21,{...!painted&&{ink:LIGHT},hide:([x,,z])=>G.of(x,z)[1]<-3.75})
  }))
  k.using({span:OLD},()=>{for(const [a,b,y0,y1] of [[-15.5,15.4,19.7,26],[-15.8,-1.4,2.4,19.7],[1.4,15.6,2.4,19.7],[-1.4,1.4,6.3,11.6]])e.ground(upright(G,a,b,y0,y1,y=>wall(y)-.04))})
  twice(k,painted=>{
    const ink=painted?PAINT.white:STONE,face=()=>11.2,side=s=>s>0?'asiatics':'nubians'
    for(const s of [-1,1]){
      e.text(upright(G,s>0?2.8:-15.5,s>0?15.5:-2.8,.25,2.25,face),13,2,{painted,lines:true,ink})
      e.figure(flank(G,s*2.7,-s,-.2,10.6,0,2.35),side(s),{painted,times:4,mirror:s>0,ink})
      e.figure(flank(G,s*2.8,-s,.4,5.8,p+.2,p+5.4),'hapi',{painted,ink})
      e.text(flank(G,s*2.8,-s,5.8,6.95,p+.2,p+5.4),1,5,{painted,ink})
      for(const u of [5.75,12.1])e.text(upright(G,s*u-.5,s*u+.5,p+.3,p+4.3,()=>7.6),1,4,{painted,ink})
    }
    // The frame of the door.
    e.figure(upright(G,-3,3,7.1,8.9,o=>wall(o)+.2),'winged',{painted,ink});e.text(upright(G,-3,3,6.3,7.1,wall),7,1,{painted,lines:true,ink})
  })
  named(k,['Statues on the terrace','Statuen auf der Terrasse'],['Falcons and small figures of the king stand in turn on the low wall before the great figures.','Falken und kleine Figuren des Königs stehen abwechselnd auf der niedrigen Mauer vor den großen Statuen.'],()=>{
    k.using({ink:STONE,kind:PLAIN},()=>{for(const s of [-1,1])slab(k,G,s>0?2.4:-15.8,s>0?15.8:-2.4,12.6,13.5,-.4,.75)})
    twice(k,painted=>{for(const s of [-1,1])for(let i=0;i<8;i++){if(!painted&&(i*7+(s>0?3:0))%5===0)continue;const how=painted?{}:{ink:LIGHT},q=G.p(s*(3.2+i*1.7),.75,13.05);i%2?e.statue(figure('osiris',{coarse:3.4,crown:'double'}),q,G.turn,.16,how):e.statue(figure('falcon',{coarse:1.5}),q,G.turn,.17,how)}})
  })
  named(k,['Chapel of the sun','Sonnenkapelle'],['A small open court in the north held an altar with obelisks, baboons and the gods of the sun at its rising. Its stones are now in the Nubian Museum in Aswan.','Ein kleiner offener Hof im Norden trug einen Altar mit Obelisken, Pavianen und den Göttern der aufgehenden Sonne. Seine Figuren stehen heute im Nubischen Museum in Assuan.'],()=>{
    k.using({ink:STONE,kind:PLAIN},()=>{const w=(a,b,c,d,h)=>slab(k,G,a,b,c,d,-.5,h);w(19.6,20.2,9.5,15.5,3.4);w(24.6,25.2,6,15.5,3.4);w(20.2,21.6,14.9,15.5,3.4);w(23.2,24.6,14.9,15.5,3.4);w(21.2,23.6,9.4,10.8,1.5)})
    k.using({ink:LIGHT,kind:PLAIN,span:OLD},()=>{for(const u of [21.5,23.3]){const [x,z]=G.at(u,10.1);k.solid([[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]].map(([a,b])=>[x+a,z+b]),1.5,3.4);k.cone(x,z,.2,0,3.4,3.7,4)}})
  })
  named(k,['Walls of mud brick','Mauern aus Lehmziegeln'],['Walls of mud brick closed the terrace to both sides and kept back the drifting sand.','Mauern aus Lehmziegeln schlossen die Terrasse zu beiden Seiten und hielten den Flugsand ab.'],()=>{
    const run=(s,u,h,to)=>{for(let i=0;i<6;i++)slab(k,G,s>0?u:u-1.7,s>0?u+1.7:u,14+i*(to-14)/6-(i?0:4),14+(i+1)*(to-14)/6,-1.5,h(i))}
    k.using({ink:'#a98a66',kind:BRICK,span:OLD},()=>{for(const s of [-1,1])run(s,s*26,()=>5.2,40)})
    k.using({ink:'#a98a66',kind:BRICK,span:[CLEARED-100,1e4]},()=>{run(1,26,i=>[3.6,3,2.6,2.8,2.1,1.4][i],36);run(-1,-26,i=>[3,2.6,2.2,2.4,1.6,1][i],32)})
  })
}

function smallFront(k){
  const e=egyptian(k),wall=SMALL.wall.o,back=y=>-.6-.1*y,niches=[-10.4,-6.65,-2.85,2.85,6.65,10.4],who=['king','queen','king','king','queen','king'],w=1.32,head=11.3
  named(k,['Temple of Hathor and Nefertari','Tempel der Hathor und der Nefertari'],['Ramesses gave this temple to the goddess Hathor and to his wife Nefertari, “for whom the sun rises”. The queen stands here as tall as the king, which is very rare in Egypt.','Ramses weihte diesen Tempel der Göttin Hathor und seiner Gemahlin Nefertari, „für die die Sonne aufgeht“. Die Königin steht hier so groß wie der König, was in Ägypten sehr selten ist.'],()=>carveFront(k,N,{...SMALL,step:.95,holes:[[-.75,.75,0,3.5,()=>-1.4,'#4a3a2b'],...niches.map(u=>[u-w,u+w,0,head,back])]}))
  named(k,['Six standing figures','Sechs Standbilder'],['Four times the king and twice the queen, about ten metres high. Nefertari wears the horns, sun and plumes of Hathor. Princes and princesses stand at their knees.','Viermal der König und zweimal die Königin, etwa zehn Meter hoch. Nefertari trägt Hörner, Sonne und Federn der Hathor. An ihren Knien stehen Prinzen und Prinzessinnen.'],()=>twice(k,painted=>{
    const how=painted?{}:{ink:LIGHT},hide=([x,,z])=>N.of(x,z)[1]<-.35,size=.83,crowns=['double','','double','white','','plumes']
    const queen=figure('standing',{coarse:1.7,finer:1.3,crown:'queen',cloth:'wig',beard:false,skin:PAINT.woman,dress:PAINT.white}),boy=figure('standing',{coarse:3.2,crown:'none',cloth:'wig',beard:false})
    niches.forEach((u,i)=>{
      e.statue(who[i]==='queen'?queen:figure('standing',{coarse:1.7,finer:1.3,crown:crowns[i]}),N.p(u,.35,.3),N.turn,size,{...how,hide,mirror:i>2})
      for(const s of [-1,1])e.statue(boy,N.p(u+s*.92,.35,.35),N.turn,who[i]==='queen'?.3:.22,how)
    })
  }))
  k.using({ink:STONE,kind:PLAIN},()=>{for(const u of niches)slab(k,N,u-w-.02,u+w+.02,-1.2,2.9,-.3,.35)})
  named(k,['Buttresses with script','Pfeiler mit Inschriften'],['The deep signs name the king and say that he had this temple cut into the pure rock of Nubia for the queen.','Die tief geschnittenen Zeichen nennen den König und berichten, dass er diesen Tempel für die Königin in den reinen Fels Nubiens schlagen ließ.'],()=>twice(k,painted=>{
    const ink=painted?PAINT.white:STONE,edges=[...niches.flatMap(u=>[u-w,u+w])],gaps=[[-15.6,edges[0]],[edges[1],edges[2]],[edges[3],edges[4]],[edges[7],edges[8]],[edges[9],edges[10]],[edges[11],15.6]]
    if(painted){e.ground(upright(N,-15.9,15.6,11.35,13.6,y=>wall(y)-.03));for(const [a,b] of [...gaps,[edges[5],-.75],[.75,edges[6]]])e.ground(upright(N,a,b,0,11.35,y=>wall(y)-.03));e.ground(upright(N,-.75,.75,3.5,11.35,y=>wall(y)-.03))}
    for(const [a,b] of gaps){const c=(a+b)/2,n=Math.min(1.7,(b-a)*.92);e.text(upright(N,c-n/2,c+n/2,.4,11.2,wall),1,Math.round(10.8/n),{painted,ink})}
    e.text(upright(N,-15.2,15.2,11.5,13.1,wall),19,1,{painted,lines:true,ink,seed:30})
    const d=edges[6]-.06
    e.text(upright(N,-d,-.85,.4,3.5,wall),1,5,{painted,ink});e.text(upright(N,.85,d,.4,3.5,wall),1,5,{painted,ink})
    e.figure(upright(N,-d,d,3.7,4.4,wall),'uraei',{painted,times:4,ink});e.text(upright(N,-d,d,4.5,7.4,wall),3,3,{painted,ink});e.figure(upright(N,-1.35,0,7.6,10.3,wall),'usermaatre',{painted,ink});e.figure(upright(N,0,1.35,7.6,10.3,wall),'nefertari',{painted,ink})
  }))
}

// ------------------------------------------------------------------ Life around the temples
function around(k,ground){
  const p=props(k,ground),{palm}=southern(k,ground),{roll}=k,at=(u,o)=>G.at(u,o)
  const bank=(t,d)=>[RIVER[0]*d+.809*t,RIVER[1]*d-.588*t],crowd=(n,F,u0,u1,o0,o1,looks)=>{for(let i=0;i<n;i++)p.person(...F.at(mix(u0,u1,roll()),mix(o0,o1,roll())),undefined,looks(i))}
  k.using({span:OLD},()=>{
    for(let i=0;i<22;i++){const t=-380+i*36+roll()*20,q=bank(t,44+roll()*9);if(Math.abs(t-20)>30)palm(...q,7+roll()*5)}
    crowd(12,G,-14,14,16,34,i=>({coat:['#ece3cd','#e2d6ba','#d8c8a4'][i%3],skin:'#7d4c33'}));crowd(7,N,-12,12,9,20,()=>({coat:'#ece3cd',skin:'#7d4c33'}))
    named(k,['Ship of the king','Schiff des Königs'],['Everything came by the river: masons, grain and beer, and once the king with Nefertari for the dedication.','Alles kam über den Fluss: Steinmetze, Korn und Bier, und einmal der König mit Nefertari zur Weihe.'],()=>{p.boat(...bank(36,92),WATER,58,{long:22,sail:'#ece3cd'});p.boat(...bank(-40,130),WATER,52,{long:12,sail:'#d8c39a'});p.boat(...bank(95,84),WATER,20,{long:8})})
  })
  k.using({span:[1001,RAISED-1]},()=>{for(let i=0;i<24;i++){const t=-420+i*36+roll()*20,q=bank(t,46+roll()*8);if(Math.abs(t-20)>24)palm(...q,6+roll()*6)}})
  k.using({span:[1001,CLEARED-1]},()=>{const q=at(6,44);p.person(...q,284,{coat:'#e8dcc4',cloak:'#8c6a48'});p.person(...at(10,46),290,{coat:'#c9b189'});p.horse(...at(13,48),20,{ink:'#b08a5c'});p.boat(...bank(30,84),WATER,60,{long:12,sail:'#e9dfc8'})})
  k.using({span:[CLEARED,RAISED-1]},()=>{crowd(9,G,-14,14,15,32,i=>({coat:['#e8dcc4','#6f6a5c','#cdbb98'][i%3]}));p.boat(...bank(24,86),WATER,54,{long:26,sail:'#e9dfc8'})})
  k.using({span:[RAISED,1e4]},()=>{
    crowd(34,G,-16,18,16,42,i=>({coat:['#c94f3d','#3f6fa8','#e9e4d8','#4c8a5c','#d9a83c','#7a5a8c'][i%6]}));crowd(16,N,-14,14,9,26,i=>({coat:['#3f6fa8','#e9e4d8','#c94f3d','#444'][i%4]==='#444'?'#4a4a4a':['#3f6fa8','#e9e4d8','#c94f3d'][i%3]}))
    for(const [u,o] of [[46,30],[50,33],[44,37],[-36,34],[-39,38]])palm(...at(u,o),6+roll()*3)
  })
}

export function build(k,ground){
  greatFront(k);smallFront(k);greatHalls(k,G,egyptian(k),{named});smallHalls(k,N,egyptian(k),{named});around(k,ground)
}
export const castle={id:'abusimbel',name:['Abu Simbel','Abu Simbel'],place:['Nubia, Egypt','Nubien, Ägypten'],spot:[31.62563,22.33682],zero:183,dem:'abusimbel',usual:TODAY,seed:22,reach:150,wide:26,lands:[1000,FOUND,RAISED-1],shade:[40,-30,170],signs:atlas,underground:.8,land,build,
  sun:[128,46],sea:{y:WATER,ink:'#2f5f73'},soil:{uGrass:'#d6ad78',uDry:'#dfbb88',uSoil:'#cfa26c',uRock:'#a97c55',uTree:'#c99f6c'},fields:0,farthest:1200,
  home:[[52,9,-36],126,8,215],cover:[[10,14,-6],116,5,100],mini:{view:[[52,10,-40],126,22,330],foot:-3},table:[50,-36,95,126],
  stages:[
    [NEW,['New and painted','Neu und bemalt'],['The temples soon after their dedication, white and brightly coloured above the Nile. All four seated figures are whole.','Die Tempel bald nach ihrer Weihe, weiß und leuchtend bunt über dem Nil. Alle vier Sitzbilder sind unversehrt.']],
    [FOUND,['Buried in sand','Im Sand begraben'],['As Johann Ludwig Burckhardt found them on 22 March 1813. Sand from the desert covers the great temple up to the heads of the king.','So fand sie Johann Ludwig Burckhardt am 22. März 1813. Sand aus der Wüste bedeckt den großen Tempel bis zu den Köpfen des Königs.']],
    [CLEARED,['Dug free','Freigelegt'],['Giovanni Battista Belzoni opened the door in 1817. Only in 1909 and 1910 was the front cleared down to its foot. Both temples still stand by the river.','Giovanni Battista Belzoni öffnete 1817 die Tür. Erst 1909 und 1910 wurde die Front bis zum Fuß freigelegt. Beide Tempel stehen noch am Fluss.']],
    [TODAY,['Moved above the lake','Über den See versetzt'],['Since 1968 the temples have stood 65 metres higher and about 200 metres further back, in hills made for them. Lake Nasser covers the old place.','Seit 1968 stehen die Tempel 65 Meter höher und etwa 200 Meter weiter landeinwärts, in eigens gebauten Hügeln. Den alten Platz bedeckt der Nassersee.']]
  ],
  sights:[
    [['Colossi of Ramesses','Kolosse Ramses’'],[0,15,0],104,3,74],
    [['Face to face','Von Angesicht zu Angesicht'],[8,15,-7],118,0,27],
    [['The broken colossus','Der zerbrochene Koloss'],[8,5,8],98,13,36,TODAY],
    [['Names, cobras and baboons','Namen, Kobras und Paviane'],[-2,25,0],112,-6,38],
    [['Bright as a picture book','Bunt wie ein Bilderbuch'],[0,14,0],108,5,60,NEW],
    [['Head above the sand','Ein Kopf über dem Sand'],[4,14,4],118,6,66,FOUND],
    [['Sunrise','Sonnenaufgang'],[0,14,0],96,4,92,NEW,[104,9]],
    [['Temple of Nefertari','Tempel der Nefertari'],[116,7,-85],143,3,46],
    [['The painted queen','Die bemalte Königin'],[111.5,6.8,-81],152,1,20,NEW],
    [['By ship to the temples','Mit dem Schiff zu den Tempeln'],[60,10,-34],138,7,250,NEW],
    [['Between the two hills','Zwischen den beiden Hügeln'],[58,8,-40],96,24,170,TODAY]
  ],
  cuts:[
    [['Halls of the great temple','Hallen des großen Tempels'],[-.2419,.9703],.05,[[-22,9,-5.5],194,5,72]],
    [['Between the figures of Osiris','Zwischen den Osirisfiguren'],[.9703,.2419],-6.2,[[-23,3.7,-5.8],104,1,18]],
    [['Battle of Kadesh','Schlacht bei Kadesch'],[-.2419,.9703],-5.95,[[-12.8,3.9,-9.5],194,2,19]],
    [['The four gods','Die vier Götter'],[.9703,.2419],-41,[[-45.6,2.1,-11.4],104,2,8]],
    [['Temple of Nefertari','Tempel der Nefertari'],[.829,-.5592],144.2,[[111,4.5,-93.4],56,4,36]]
  ],
  story:[
    ['Around 1264 BCE Ramesses II had two temples cut into the sandstone cliffs of Nubia, 280 kilometres south of the first cataract. The great one was for the gods of the state and for himself, the small one for Hathor and his queen Nefertari. Whoever came down the Nile from the south saw at once who ruled here. The work took about twenty years.','Um 1264 v. Chr. ließ Ramses II. zwei Tempel in die Sandsteinfelsen Nubiens schlagen, 280 Kilometer südlich des ersten Katarakts. Der große galt den Göttern des Reiches und ihm selbst, der kleine der Hathor und seiner Königin Nefertari. Wer aus dem Süden den Nil herabkam, sah sofort, wer hier herrschte. Die Arbeit dauerte etwa zwanzig Jahre.'],
    ['The desert took the temples back. In 1813 the Swiss traveller Johann Ludwig Burckhardt had already seen the small temple and was about to leave when he came upon four giant heads in the sand. Belzoni dug his way to the door and entered on 1 August 1817.','Die Wüste holte sich die Tempel zurück. 1813 hatte der Schweizer Reisende Johann Ludwig Burckhardt den kleinen Tempel schon gesehen und wollte gehen, als er im Sand auf vier riesige Köpfe stieß. Belzoni grub sich bis zur Tür durch und trat am 1. August 1817 ein.'],
    ['The High Dam at Aswan would have drowned both temples. From 1964 to 1968 workers from many countries sawed them into more than a thousand blocks of up to 30 tonnes and put them together again above the lake. Domes of concrete carry the new hills. The rescue led to the World Heritage Convention of 1972.','Der Hochdamm von Assuan hätte beide Tempel überflutet. Von 1964 bis 1968 zersägten Arbeiter aus vielen Ländern sie in mehr als tausend Blöcke von bis zu 30 Tonnen und setzten sie über dem See wieder zusammen. Kuppeln aus Beton tragen die neuen Hügel. Die Rettung führte 1972 zur Welterbekonvention.']
  ],
  themes:[['E',['Ancient Egypt','Altes Ägypten']]],
  about:['Plans and widths of both temples follow survey plans, the front of the great temple a measured section. The heights of the inner rooms, the side rooms and the small temple are read from photographs or estimated; guidebooks give the figures in the first hall ten metres, the section leaves room for about seven and a half. Statues and reliefs are drawn anew and simplified. The hieroglyphs are real signs, but only the names in the ovals can be read. Which colour stood where on the fronts is a guess after traces and other temples. The halls keep their colours in every year here. The valley before 1964 is reconstructed from old photographs, today’s hills are simplified.','Grundrisse und Breiten beider Tempel folgen Aufnahmeplänen, die Front des großen Tempels einem vermessenen Schnitt. Die Höhen der inneren Räume, der Nebenräume und des kleinen Tempels sind aus Fotografien abgelesen oder geschätzt; Reiseführer geben den Figuren der ersten Halle zehn Meter, der Schnitt lässt nur etwa siebeneinhalb zu. Statuen und Reliefs sind neu gezeichnet und vereinfacht. Die Hieroglyphen sind echte Zeichen, lesbar sind aber nur die Namen in den Ovalen. Welche Farbe wo auf den Fronten saß, ist nach Resten und anderen Tempeln vermutet. Die Hallen behalten hier in jedem Jahr ihre Farben. Das Tal vor 1964 ist nach alten Fotografien rekonstruiert, die heutigen Hügel sind vereinfacht.'],
  sources:[['Madain Project: Abu Simbel temples','https://madainproject.com/abu_simbel_temples'],['Abu Simbel: history and relocation','https://abusimbel.org/'],['UNESCO World Heritage: Nubian Monuments','https://whc.unesco.org/en/list/88/'],['Copernicus DEM GLO-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['Noto Sans Egyptian Hieroglyphs, SIL Open Font License 1.1','https://fonts.google.com/noto/specimen/Noto+Sans+Egyptian+Hieroglyphs']]
}
