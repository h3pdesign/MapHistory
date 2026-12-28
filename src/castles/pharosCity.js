import {CLOTH,PAVING,PLAIN,PLASTER,ROCK,WOOD,arc,area,frame,rect,within} from './kit.js'
import {chance} from './ruin.js'
import {southern} from './southern.js'

// Alexandria around its lighthouse: the islet, the causeway, the island of Pharos, both harbours and the city. Shores, streets, walls and the
// places of the great buildings are those of data/plans/alexandria.txt, in metres from the middle of the tower, x to the east, z to
// the south. The houses are invented and fill the blocks between the streets.
const ISLET=[[-42,-38],[8,-46],[44,-34],[72,8],[84,60],[70,112],[30,132],[-16,124],[-46,84],[-54,20]]
const ISLAND=[[-2282,1707],[-1717,1076],[-1712,1002],[-1407,723],[-1300,711],[-1162,1028],[-902,996],[-769,878],[-676,699],[-772,559],[-855,513],[-865,400],[-811,318],[-584,243],[-298,272],[-212,222],[-150,250],[-120,330],[-170,520],[-140,805],[-85,945],[-200,1105],[-437,1315],[-725,1449],[-1741,1715],[-2013,1916],[-2243,1953]]
const MAIN=[[-12800,11400],[-5247,7591],[-4715,7591],[-3719,6625],[-2415,5441],[-1511,4511],[-1343,4498],[-1156,4048],[-804,3517],[-487,3313],[-562,2879],[-562,2584],[-459,2428],[-8,2314],[1180,1671],[1467,1482],[1798,1106],[2077,636],[2009,406],[1743,51],[1687,-123],[1741,-219],[1868,-168],[2239,319],[2413,450],[2545,418],[2892,229],[3016,206],[3200,-9],[3474,-151],[3514,-250],[3831,-449],[4279,-739],[4562,-1100],[12800,-6400],[12800,12800],[-12800,12800]]
const LAKE=[[-2771,6482],[-1438,5318],[-9,4686],[1229,4620],[2181,4376],[3133,3988],[4276,3932],[5419,3822],[6752,4154],[8276,5041],[9514,6482],[9990,8256],[9228,10252],[7323,11804],[4752,12580],[2181,12700],[-8000,12700],[-8866,12000],[-6961,11804],[-5247,9809],[-4009,7924]]
/** The sand that gathered along the causeway to the city, and the rock of the fort after the sea had taken the islet. */
const NECK=[[-620,1390],[-200,1105],[60,1500],[330,1980],[520,2060],[-200,2420],[-460,2300],[-520,1800]]
const FORT=[[-56,55],[-36,40],[-8,26],[28,0],[67,-1],[100,49],[113,93],[118,126],[100,153],[60,190],[-60,330],[-150,330],[-140,220],[-60,150]]
const ISLES=[[[1276,850],[1533,762],[1572,817],[1457,861],[1486,994],[1429,1005],[1391,884],[1295,917]],[[1810,1205],[1905,1127],[1705,806],[1629,695],[1553,728],[1648,895]]]
export const LANDS=[640,1400]
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},boxes=new Map()
/** Metres inside a shore, below zero outside. far: beyond that the exact distance does not matter. */
function inland(ring,x,z,far=150){
  let b=boxes.get(ring);if(!b)boxes.set(ring,b=[0,1].flatMap(i=>[Math.min(...ring.map(p=>p[i])),Math.max(...ring.map(p=>p[i]))]))
  if(x<b[0]-far||x>b[1]+far||z<b[2]-far||z>b[3]+far)return -far
  let d=far*far
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [ax,az]=ring[j],u=ring[i][0]-ax,v=ring[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v))),p=x-ax-u*t,q=z-az-v*t;d=Math.min(d,p*p+q*q)}
  return Math.sqrt(d)*(within(ring,x,z)?1:-1)
}
const bump=(x,z,a,b,r,h)=>h*Math.exp(-((x-a)**2+(z-b)**2)/r/r),beach=(d,slope,top)=>d<0?Math.max(-9,d*slope):Math.min(top,d*slope)
export function land(x,z,_,year=1e4){
  let y=-9
  const lay=v=>{if(v>y)y=v},R=Math.hypot(x,z)
  if(R<420){
    const rough=(.5*chance(Math.round(x/3),Math.round(z/3))+.5*Math.sin(x*.31+Math.sin(z*.2))*Math.sin(z*.27))*.35
    if(year<=LANDS[1])lay(beach(inland(ISLET,x,z,40),.34,1.7)+rough)
    else{lay(Math.min(3,beach(inland(FORT,x,z,60),.4,3))+(R<60?rough:0));if(R<64)lay(-2.6+rough*3-smooth(30,64,R)*4)}
  }
  const i=inland(ISLAND,x,z);lay(beach(i,.075,2.2)+(i>0?smooth(20,140,i)*4.6:0))
  if(year>LANDS[0]){const n=inland(NECK,x,z);lay(beach(n,.06,1.9))}
  for(const r of ISLES){if(year<=LANDS[0])lay(beach(inland(r,x,z,60),.2,1.6))}
  const m=inland(MAIN,x,z,260),lake=m>0&&z>3700?inland(LAKE,x,z,200):-200
  if(lake>-28)lay(Math.max(-4,-lake*.075))
  else lay(beach(m,.075,2.2)+(m>0?smooth(20,260,m)*(lake>-200?smooth(20,200,-lake):1)*5+bump(x,z,1076,3550,190,12)+bump(x,z,2010,2159,52,24):0))
  return y
}

// The grid of the city: a metres along the Canopic Way, b across it to the north, from the crossing with the Street of the Soma.
const P=(a,b)=>[1533+.9085*a-.4179*b,2048-.4179*a-.9085*b],WAY=65.3
const WALL=[[-2150,330],[-2260,150],[-2250,-550],[-1900,-950],[-1400,-1360],[-900,-1440],[-350,-1240],[700,-980],[1900,-720],[2820,-520],[2840,0],[2740,870]],LATER=[[-1320,330],[-1500,-250],[-1150,-560],[200,-640],[1100,-420],[1400,0],[1330,700],[0,520]]
const HOUSE=['#d9cdb3','#e2d8c2','#cfc0a3','#ddd0ba','#d5c4a6','#e6decb'],MARBLE='#e8e3d6',ROOF='#b98663'
/** Kept free of houses: [a, b, half as long, half as wide]. */
const OPEN=[[495,417,125,95],[165,139,65,65],[165,412,85,65],[810,690,70,70],[495,-139,110,80],[-990,-1180,95,60],[700,-330,95,95],[-300,360,130,50],[1500,700,60,60]]

export function city(k,ground){
  const {palm}=southern(k,ground),u=k.using,{roll}=k,loose=(ink,kind,draw)=>u({ink,kind,loose:true},draw)
  /** A plain block without a floor: 10 triangles. */
  const cube=(c,y0,y1)=>{if(area(c)<0)c=[...c].reverse();c.forEach((p,i)=>{const q=c[(i+1)%4];k.quad([q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]])});k.quad(...[...c].reverse().map(([x,z])=>[x,y1,z]))}
  const slab=(x,z,t,l,w,y0,y1)=>cube(rect(frame(x,z,t),l,w),y0,y1)
  /** A temple seen from afar: steps, hall, columns all around and a gabled roof. */
  const temple=(x,z,turn,l,w,h,{cols=[6,11],base=2}={})=>{
    const y=ground(x,z),f=frame(x,z,turn),at=(a,b)=>[x+a*f.ux-b*f.uz,z+a*f.uz+b*f.ux],top=y+base+h*.72
    loose(MARBLE,PLAIN,()=>{slab(x,z,turn,l+4,w+4,y-2,y+base*.6);slab(x,z,turn,l+1.6,w+1.6,y,y+base);slab(x,z,turn,l*.74,w*.6,y+base,top);slab(x,z,turn,l,w,top,top+h*.12)
      const r=w/cols[0]*.2,post=(a,b)=>{const [p,q]=at(a,b);k.cone(p,q,r,r*.82,y+base,top,6,{under:false,over:false})},L=l/2-r*1.3,W=w/2-r*1.3
      for(let i=0;i<cols[0];i++)for(const s of [-1,1])post(s*L,-W+2*W*i/(cols[0]-1));for(let i=1;i<cols[1]-1;i++)for(const s of [-1,1])post(-L+2*L*i/(cols[1]-1),s*W)})
    loose(ROOF,PLAIN,()=>k.roof(f,l+.6,w,top+h*.12,h*.17,{over:.6,gable:{ink:MARBLE,kind:PLAIN}}))
  }
  /** Four covered walks around a court. */
  const court=(x,z,turn,l,w,h=8,d=8)=>{const f=frame(x,z,turn),at=(a,b)=>[x+a*f.ux-b*f.uz,z+a*f.uz+b*f.ux],y=ground(x,z);loose(MARBLE,PLAIN,()=>{for(const s of [-1,1]){slab(...at(0,s*(w-d)/2),turn,l,d,y-2,y+h);slab(...at(s*(l-d)/2,0),turn,d,w-2*d,y-2,y+h)}});loose(ROOF,PLAIN,()=>{for(const s of [-1,1])k.roof(frame(...at(0,s*(w-d)/2),turn),l,d,y+h,2,{over:.4,hip:3})})}
  const named=(name,text,span,draw)=>u({item:{name,text},...span&&{span}},draw)

  // ------------------------------------------------------------------ Houses, block by block
  const step=62,deep=44,house=(a,b,l,w,h)=>{const [x,z]=P(a,b),y=ground(x,z);if(y<1.5)return;slab(x,z,WAY,l,w,y-1.5,y+h)}
  const blocks=later=>{let n=0
    for(let a=-2220;a<2800;a+=step)for(let b=-1420;b<1500;b+=deep){
      const c=a+step/2,d=b+deep/2+(b>=-20?14:-14);if(Math.abs(d)<34&&Math.abs(d)<deep/2+12)continue
      if(within(LATER,c,d)!==later||!later&&d<330&&!within(WALL,c,d)||OPEN.some(([p,q,l,w])=>Math.abs(c-p)<l+16&&Math.abs(d-q)<w+12)||Math.abs((c+2000)%331-165)>150&&Math.abs(c)<20)continue
      const [x,z]=P(c,d);if(inland(MAIN,x,z,60)<34||Math.hypot(x-2010,z-2159)<85)continue
      const v=chance(c,d),h=6.5+v*2.6;n++
      loose(HOUSE[Math.floor((v+1)*3)%6],PLAIN,()=>house(c-(v>0?8:-9),d,step-30,deep-9,h));loose(HOUSE[Math.floor((chance(d,c)+1)*3)%6],PLAIN,()=>house(c+(v>0?17:-17),d+v*3,17,deep-11,h+2.6*chance(d,c,4)+1.4))
    }return n}
  named(['City of Alexandria','Stadt Alexandria'],['Alexander the Great founded the city in 331 BCE. Its streets crossed at right angles, the Canopic Way ran through it for more than five kilometres. Streets and shores follow the city plan of this site, the houses are invented.','Alexander der Große gründete die Stadt 331 v. Chr. Ihre Straßen kreuzten sich im rechten Winkel, die Kanopische Straße durchzog sie auf mehr als fünf Kilometern. Straßen und Ufer folgen dem Stadtplan dieser Website, die Häuser sind erfunden.'],null,()=>{blocks(true);u({span:[-1e4,879]},()=>blocks(false))})
  const walls=(line,h)=>loose('#d2c6ab',PLAIN,()=>{for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/90);for(let j=0;j<n;j++){const at=t=>P(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t),[a,b]=[at(j/n),at((j+1)/n)],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],y=ground(...m),t=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;slab(...m,t,l/n,4,y-3,y+h);slab(...a,t,9,10,y-3,y+h+4)}}})
  u({span:[-1e4,879]},()=>walls(WALL,9));u({span:[880,1e4]},()=>walls([...LATER,LATER[0]],9))

  // ------------------------------------------------------------------ Great buildings, as in the plan
  named(['Museum and Library','Museion und Bibliothek'],['Scholars lived and worked here at the king’s expense, with the greatest library of the ancient world. Its place in the city is assumed.','Hier lebten und arbeiteten Gelehrte auf Kosten des Königs, mit der größten Bibliothek der Antike. Ihr Platz in der Stadt ist angenommen.'],[-290,272],()=>{court(...P(495,417),WAY,230,170,11,16);temple(...P(495,417),WAY,46,24,17)})
  named(['Tomb of Alexander','Grab Alexanders'],['The body of Alexander the Great lay here until at least the 3rd century. Nobody has found the place.','Hier lag der Leichnam Alexanders des Großen bis mindestens ins 3. Jahrhundert. Niemand hat den Ort gefunden.'],[-290,272],()=>{court(...P(165,139),WAY,110,110,8,8);const [x,z]=P(165,139),y=ground(x,z);loose(MARBLE,PLAIN,()=>{slab(x,z,WAY,34,34,y-1,y+12);for(let i=0;i<8;i++)slab(x,z,WAY,32-i*3.8,32-i*3.8,y+12+i*2,y+14+i*2)})})
  u({span:[-280,640]},()=>{court(...P(495,-139),WAY,200,140,9,12);const [x,z]=P(810,690),y=ground(x,z);loose(MARBLE,PLAIN,()=>{for(let i=0;i<5;i++)k.band(arc(x,z,28+i*7,65,245,18),0,1e3,0,7,y-1,y+3+i*3,{closed:false})})})
  named(['Caesareum','Caesareum'],['A temple begun by Cleopatra and finished for Augustus. Two obelisks from Heliopolis stood before it; today they stand in London and New York.','Ein Tempel, den Kleopatra begann und den man für Augustus vollendete. Vor ihm standen zwei Obelisken aus Heliopolis, heute in London und New York.'],[-30,912],()=>{court(...P(165,412),335.3,150,110,9,10);temple(...P(165,397),335.3,60,32,22);loose('#b98d7c',PLAIN,()=>{for(const a of [140,190]){const [x,z]=P(a,505),y=ground(x,z);k.cone(x,z,1.7,1.1,y,y+20,4);k.cone(x,z,1.1,0,y+20,y+22,4)}})})
  named(['Serapeum','Serapeum'],['The temple of Serapis stood on a hill above the old quarter of Rhakotis. It was destroyed in 391.','Der Tempel des Serapis stand auf einem Hügel über dem alten Viertel Rhakotis. 391 wurde er zerstört.'],[-246,391],()=>{court(1076,3575,155,174,77,9,8);temple(1057,3549,155,40,24,20)})
  named(['Pompey’s Pillar','Pompeiussäule'],['A column of red granite, 27 metres high, set up for Emperor Diocletian. It still stands.','Eine 27 Meter hohe Säule aus rotem Granit, für Kaiser Diokletian errichtet. Sie steht noch heute.'],[298,1e4],()=>{const y=ground(1081,3574);loose('#b07f6e',PLAIN,()=>{slab(1081,3574,20,4,4,y-1,y+4);k.cone(1081,3574,1.35,1.15,y+4,y+24.5,10);slab(1081,3574,20,3.4,3.4,y+24.5,y+27)})})
  named(['Palaces of the Ptolemies','Paläste der Ptolemäer'],['The royal quarter lay along the eastern shore of the Great Harbour and on two islands. Earthquakes sank it into the sea, where divers have mapped its quays.','Das Königsviertel lag am Ostufer des Großen Hafens und auf zwei Inseln. Erdbeben ließen es im Meer versinken, wo Taucher seine Kais vermessen haben.'],[-300,365],()=>{
    court(2086,296,140,130,50,13,12);court(2086,468,152,110,60,12,12);court(2038,822,155,80,44,12,12);temple(1748,1000,150,40,22,17);court(1470,812,70,90,34,11,9);temple(1531,797,160,26,14,12)
    loose('#cdbf9f',PLAIN,()=>{for(let i=0;i<34;i++){const x=1800+roll()*260,z=350+roll()*900;if(inland(MAIN,x,z,60)>30)slab(x,z,152+90*(i%2),26+roll()*22,14+roll()*8,0,ground(x,z)+8+roll()*7)}})})
  // The causeway to the island, seven stadia long, with a bridge at each end.
  named(['Heptastadion','Heptastadion'],['A dam seven stadia long, about 1.2 kilometres, joined the island to the city and parted the harbour in two. Ships passed under a bridge at each end. Sand gathered along it, and today it carries a whole quarter.','Ein sieben Stadien langer Damm, rund 1,2 Kilometer, verband die Insel mit der Stadt und teilte den Hafen in zwei. Unter einer Brücke an jedem Ende fuhren Schiffe hindurch. Sand lagerte sich an, und heute trägt er ein ganzes Stadtviertel.'],[-1e4,1e4],()=>loose('#cfc3a8',PLAIN,()=>{const A=P(-1320,330),B=P(-1320,1500),t=Math.atan2(B[0]-A[0],A[1]-B[1])*57.2958,at=v=>[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v];for(const [a,b,y] of [[0,.13,-4],[.13,.16,2.6],[.16,.84,-4],[.84,.87,2.6],[.87,1,-4]])slab(...at((a+b)/2),t,1170*(b-a),30,y,3.4)}))
  // Breakwaters and quays.
  loose('#c3b79c',PLAIN,()=>{const pier=(p,q,w=9)=>slab((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958,Math.hypot(q[0]-p[0],q[1]-p[1]),w,-5,2.1);u({span:[-280,640]},()=>{pier([1700,-110],[1330,-20],14);pier([1330,-20],[1215,40],14);pier([1640,700],[1500,640]);pier([1290,1560],[1180,1430]);pier([780,1880],[700,1750]);pier([-140,800],[60,860],12)})})

  // ------------------------------------------------------------------ The island
  named(['Village on Pharos','Dorf auf Pharos'],['In Caesar’s time a village as large as a town stood on the island, with tall towers of its own. Caesar’s men stormed it in 47 BCE.','Zu Caesars Zeit stand auf der Insel ein Dorf, so groß wie eine Stadt, mit eigenen hohen Türmen. Caesars Männer erstürmten es 47 v. Chr.'],null,()=>{for(let i=0;i<150;i++){const x=-880+roll()*760,z=300+roll()*1000,v=roll();if(inland(ISLAND,x,z,60)<30||Math.hypot(x+152,z-440)<85||x+z*.2<-640&&z<560)continue;const y=ground(x,z);loose(HOUSE[i%6],PLASTER,()=>{slab(x,z,20+v*25,14+v*9,10+v*5,y-1,y+5+v*3);if(i%3)slab(x+4,z+3,20+v*25,6,6,y,y+9+v*4)})}})
  named(['Temple of Isis Pharia','Tempel der Isis Pharia'],['Isis of Pharos watched over the sailors. Coins show her with a billowing sail beside the lighthouse. Where her temple stood is not known.','Isis von Pharos wachte über die Seeleute. Münzen zeigen sie mit geblähtem Segel neben dem Leuchtturm. Wo ihr Tempel stand, ist nicht bekannt.'],[-280,391],()=>{temple(-207,456,33,36,20,14,{cols:[6,9]});court(-207,456,33,78,48,6,6)})
  for(let i=0;i<60;i++){const x=-700+roll()*600,z=290+roll()*800;if(inland(ISLAND,x,z,60)>14)palm(x,z,8+roll()*5)}

  // ------------------------------------------------------------------ Ships
  const p3=(f,a,b,y)=>[f.x+a*f.ux-b*f.uz,y,f.z+a*f.uz+b*f.ux]
  /** A ship on the water, its bow along turn. oars: pairs of them; ram: a galley. */
  function ship(x,z,turn,{l=24,w=7,side=1.8,sail='#e3d8bf',set=true,oars=0,ink='#6a4a30',ram=false}={}){
    const f=frame(x,z,turn),at=[-.5,-.44,-.3,-.1,.12,.3,.43,.5],rows=at.map((t,i)=>{const b=w/2*Math.sqrt(Math.max(.012,1-(Math.abs(t)*2)**(ram?5:2.6))),up=side+(ram?.9:1.7)*(Math.abs(t)*2)**4*(t<0?1.4:1);return [[-b,up],[-b*.92,.35],[-b*.45,-.6],[b*.45,-.6],[b*.92,.35],[b,up],[b*.86,up-.3],[-b*.86,up-.3]].map(([c,y])=>p3(f,t*l,c,y))})
    loose(ink,WOOD,()=>{k.sweep(rows);const s=side+1.6;k.beam(p3(f,-l*.49,0,s),p3(f,-l*(ram?.5:.53),0,s+2.2),.4);k.beam(p3(f,-l*(ram?.5:.53),0,s+2.2),p3(f,-l*.44,0,s+3),.3);if(ram)k.beam(p3(f,l*.44,0,.1),p3(f,l*.57,0,.15),.6);else slab(...p3(f,-l*.33,0,0).filter((_,i)=>i!==1),turn,l*.16,w*.5,side,side+1.9)})
    const m=l*(ram?.62:.8);loose('#6d5233',WOOD,()=>{k.beam(p3(f,.04*l,0,0),p3(f,.04*l,0,m),.36);k.beam(p3(f,.06*l,-m*.36,m*.86),p3(f,.06*l,m*.36,m*.86),.26)})
    if(set)loose(sail,CLOTH,()=>{const q=(b,v)=>p3(f,.06*l+Math.sin(v*Math.PI)*m*.13+.3,b*m*.34*(1-.1*v),m*(.86-v*.58));for(let i=0;i<4;i++)for(let j=0;j<2;j++){const c=[q(j-1,(i+1)/4),q(j,(i+1)/4),q(j,i/4),q(j-1,i/4)];k.quad(...c);k.quad(...c.reverse())}});else loose(sail,CLOTH,()=>k.beam(p3(f,.07*l,-m*.34,m*.82),p3(f,.07*l,m*.34,m*.82),.55))
    if(oars)loose('#a98a5e',WOOD,()=>{for(let i=0;i<oars;i++)for(const s of [-1,1]){const a=-.34*l+.7*l*i/oars,c=[p3(f,a,s*w*.46,side*.72),p3(f,a+.16,s*w*.46,side*.72),p3(f,a-.7,s*(w*.5+3.4),-.1),p3(f,a-1,s*(w*.5+3.4),-.1)];k.quad(...c);k.quad(...c.reverse())}})
  }
  u({item:{name:['Ships','Schiffe'],text:['Grain ships and galleys enter the Great Harbour past the lighthouse. The passage was narrow, with rocks on both sides.','Getreideschiffe und Galeeren laufen am Leuchtturm vorbei in den Großen Hafen ein. Die Einfahrt war eng, mit Felsen auf beiden Seiten.']},span:[-1e4,640]},()=>{
    ship(165,-60,150,{l:30,w:8.5});ship(255,60,162,{l:35,w:5.4,ram:true,oars:26,side:1.6,sail:'#c9b28a',ink:'#5b3b28'});ship(330,-210,195,{l:26,w:7.5,sail:'#d8bb8a'});ship(-230,-190,75,{l:28,w:8});ship(480,330,120,{l:24,w:7,set:false});ship(620,250,170,{l:33,w:5.2,ram:true,oars:24,side:1.6,sail:'#b9674a',ink:'#5b3b28'})
    for(let i=0;i<16;i++)ship(700+roll()*480,520+roll()*950,roll()*360,{l:18+roll()*12,w:6+roll()*2,set:i%4===0});for(let i=0;i<5;i++)ship(-900+roll()*500,1750+roll()*500,roll()*360,{l:20+roll()*8,set:i%2===0});ship(95,118,35,{l:13,w:4,side:1.1,set:false});ship(-60,92,20,{l:11,w:3.6,side:1,set:false})
  })
  u({span:[641,1e4]},()=>{ship(190,-40,155,{l:26,w:8,sail:'#e8e0cc'});ship(300,140,140,{l:24,w:7.6,sail:'#d8c7a4'});for(let i=0;i<9;i++)ship(500+roll()*600,400+roll()*900,roll()*360,{l:17+roll()*9,set:i%3===0});for(let i=0;i<7;i++)ship(-900+roll()*350,1500+roll()*600,roll()*360,{l:20+roll()*9,set:i%2===0})})

  // ------------------------------------------------------------------ The causeway from the island and its gate
  const LINE=[[0,83],[0,96],[-14,122],[-150,334]],way=(path,w,ink,y)=>u({ink,kind:PAVING},()=>k.band(path,0,k.lengthOf(path,false),-w/2,w/2,y,3,{closed:false}))
  named(['Causeway to the island','Damm zur Insel'],['Al-Balawi measured a walkway 600 cubits long, 20 cubits wide and three cubits above the sea in 1165. At high water the waves washed over it.','Al-Balawi maß 1165 einen Weg von 600 Ellen Länge und 20 Ellen Breite, drei Ellen über dem Meer. Bei Hochwasser spülten die Wellen darüber.'],[-1e4,1476],()=>{way(LINE,10,'#cdbf9f',-6);loose('#a89a80',ROCK,()=>{for(let i=0;i<120;i++){const t=.1+.88*roll(),s=i%2?1:-1,x=-14-136*t+s*(6.6+roll()*3)*.84,z=122+212*t+s*(6.6+roll()*3)*.54;slab(x,z,roll()*90,1.4+roll()*1.8,1.2+roll(),-3,.2+roll()*1.1)}})})
  named(['Gate in the Egyptian style','Tor in ägyptischem Stil'],['Divers found blocks of a gate that Greek builders had put together in the Egyptian style, and dozens of sphinxes and pieces of obelisks brought from Heliopolis. Where the gate stood and how it looked is assumed here.','Taucher fanden Blöcke eines Tores, das griechische Bauleute in ägyptischem Stil errichtet hatten, dazu Dutzende Sphingen und Teile von Obelisken aus Heliopolis. Wo das Tor stand und wie es aussah, ist hier angenommen.'],[-280,1302],()=>{
    const f=frame(-139,317,32.7),at=(a,b)=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux]
    u({ink:'#dccfae'},()=>{for(const s of [-1,1]){const r=rect(frame(...at(0,s*9.4),32.7),4.4,10);k.solid(r,-1,17,{out:.9});k.solid(rect(frame(...at(0,s*9.4),32.7),5.4,11),17,17.9)}k.solid(rect(f,3.4,9),10.4,13)})
    loose('#a63f2c',CLOTH,()=>{for(const s of [-1,1])for(const e of [-2.4,2.4]){const [x,z]=at(3.4,s*9.4+e);k.cone(x,z,.18,.1,2,23,5);k.beam([x,21.6,z],[x+2.4,21.2,z+.9],.05,1.5)}})
    loose('#b98d7c',PLAIN,()=>{for(const s of [-1,1]){const [x,z]=at(9,s*7.4);slab(x,z,32.7,2.6,2.6,-2,4);k.cone(x,z,1.25,.8,4,15,4);k.cone(x,z,.8,0,15,16.2,4)}})
    loose('#a88a78',PLAIN,()=>{for(let i=0;i<6;i++)for(const s of [-1,1]){const g=frame(...at(18+i*7,s*6.1),32.7-s*90),q=(a,b,y)=>p3(g,a,b,y);slab(g.x,g.z,g.turn,3.8,1.5,-2,3.3);k.beam(q(-1.5,0,3.8),q(.7,0,3.95),1,1);for(const e of [-.38,.38])k.beam(q(.3,e,3.5),q(1.8,e,3.5),.34,.4);k.beam(q(.9,0,4),q(1.05,0,5.1),.7,.62);k.beam(q(1,0,4.9),q(1.08,0,5.6),.74,.66)}})
  })
  return {cube,slab,ship,palm,temple}
}
