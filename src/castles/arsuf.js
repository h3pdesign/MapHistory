import {ASHLAR,EARTH,PAVING,PLAIN,RUBBLE,WOOD,grow,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,round,turn} from './crusader.js'

// Arsur Castle at Apollonia. Shore, cliff, walls and ditch are read from two satellite pictures, the meaning of the walls from the
// reports of the excavation, heights from photographs. Level 0 is the sea.
// Shore and upper edge of the cliff: x for each z.
const SHORE=[[-324,81],[-304,68],[-268,78],[-212,73],[-167,53],[-129,38],[-109,25],[-71,0],[-48,-20],[-23,-48],[-2,-56],[8,-67],[30,-69],[56,-71],[76,-63],[111,-68],[147,-81],[187,-99],[213,-111],[273,-112],[324,-124]]
const EDGE=[[-324,94],[-273,89],[-238,89],[-192,76],[-147,63],[-121,51],[-101,31],[-68,5],[-43,-15],[-25,-35],[-8,-44],[3,-51],[16,-56],[28,-56],[45,-54],[57,-56],[70,-51],[82,-53],[111,-57],[137,-71],[182,-89],[223,-90],[283,-89],[324,-93]]
const BANK=[[-324,32],[-200,32],[-121,30],[-104,20],[-70,20],[-40,19.5],[90,22],[130,26],[200,30],[324,31]]
const MAIN=[[-28.6,-14.5],[-22,-13],[-11,-9.4],[-9,-11.5],[-4,-12.5],[0,-10],[2,-3],[6,8],[7,17],[8,24],[7,31],[5,40],[1,50],[-4,53],[-9,51],[-30,49.4],[-41,47],[-42,38],[-38.8,26],[-38.8,15.5],[-32.6,2.8]]
const SCARP=[[-37,-20.6],[-30,-22.6],[-10,-21],[7,-16],[19,-3],[24,11],[24,26],[20,42],[9,55],[-10,59.4],[-34,59],[-56,55],[-58,20],[-52,2]]
const DITCH=[[-34,-44],[-10,-42],[0,-39],[18,-27],[27,-21],[35,-8],[40,7],[45,24],[48,40],[45,58],[28,71],[10,80],[-10,87.5],[-17,87.5],[-22,83.5],[-60,79],[-66,20]]
const ACCESS=[[4,25],[30,33],[63,47]]
const at=(L,z)=>{let i=1;while(i<L.length-1&&L[i][0]<z)i++;const [a,p]=L[i-1],[b,q]=L[i],t=Math.max(0,Math.min(1,(z-a)/(b-a)));return p+(q-p)*t}
const floor=x=>x<-10?10.4+(x+50)*.025:11.4+(x+10)*.072
const far=(P,x,z)=>{let m=1e9;for(let i=1;i<P.length;i++){const [a,b]=[P[i-1],P[i]],u=b[0]-a[0],w=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*w)/(u*u+w*w)));m=Math.min(m,Math.hypot(x-a[0]-u*t,z-a[1]-w*t))}return m}
const signed=(r,x,z)=>within(r,x,z)?-apart(r,x,z):apart(r,x,z)
function mound(x,z,natural){
  const b=at(BANK,z),bump=Math.sin(x*.31+z*.17)*Math.sin(z*.23-x*.11)*.5,out=Math.max(natural,b)+(natural>b-3?Math.max(0,3-Math.abs(natural-b))**2/12:0)+bump
  if(Math.hypot(x,z-20)>140)return out
  const d=signed(DITCH,x,z),f=floor(x);if(d>2.2)return Math.min(out,f+8+(d-2.2)*.75)
  const m=signed(MAIN,x,z);if(m<-1)return 23.4
  const s=signed(SCARP,x,z);let h=s<-1.6?(x<-28?19.6:21)-Math.max(0,m)*(x<-28?.32:.4)+bump*.5:f+bump*.2+Math.max(0,1.4-(s+1.6)*.3)
  const c=far(ACCESS,x,z);if(x>4)h=Math.max(h,23-Math.max(0,x-20)*-.05-Math.max(0,c-2.6)*1.05)
  return h
}
export function land(x,z,natural){
  if(Math.hypot(x,z)>=890&&natural<1)return -8
  if(Math.abs(z)>322||x>220)return natural<1?-1.6:natural
  const s=at(SHORE,z),e=at(EDGE,z);if(x<s)return -.7-Math.min(7,(s-x)*.1)
  const p=mound(x,z,natural);if(x>=e)return p
  const f=e-Math.min(8,(e-s)*.5),low=y=>.15+(y-s)*.13;if(x<=f)return low(x)+Math.sin(x*1.1+z*.7)*Math.sin(z*.9)*.12
  const t=(x-f)/(e-f);return low(f)+(p-low(f))*(t<.7?t*1.18:.826+(t-.7)*.58)+Math.sin(z*.8+x*.4)*Math.sin(z*.31)*.7*Math.sin(t*Math.PI)
}

export function build(k,ground){
  const {named,made,R,mass,block,loose,fallen,path,person,tree,palm,rock,wall,line,rooms,patch,hall,tooth,cliff,flag,roll}=crusader(k,ground,{stone:'#cdb083',trim:'#dcc59c',roof:'#cdb78c',dark:'#a98f66'})
  const F=23.4,OLD='#c1a478',PALE='#d8c096',TONE=['#dcc59c','#b8976a','#a5805c','#cdae80','#b98f6c'],up=(h,o={})=>[(x,z)=>ground(x,z)+h,{rag:.7,step:1.1,sink:3,...o}]
  const flank=(a,b,wide,tops,o={})=>line(a,b,wide,tops,{rag:.7,step:1,foot:F-1,...o}),capsule=(x0,x1,z0,z1)=>{const r=(z1-z0)/2,z=(z0+z1)/2;return [[x0,z0],...Array.from({length:11},(_,i)=>{const t=-Math.PI/2+Math.PI*i/10;return [x1-r+Math.cos(t)*r,z+Math.sin(t)*r]}),[x0,z1]]}
  const balls=(x,z,y,r,n=5)=>loose('#d9d0bb',PLAIN,()=>{for(let l=0;l<n;l++)for(let i=0;i<=(n-l)*3;i++){const a=i*2.399+l,q=(n-l)/n*r*Math.sqrt((i+.5)/((n-l)*3+1)),s=.17+roll()*.05,cx=x+Math.cos(a)*q,cz=z+Math.sin(a)*q,cy=y+l*.27+s*.8;const ring=(e,h)=>Array.from({length:6},(_,j)=>[cx+Math.cos(j*1.047)*e,cy+h,cz+Math.sin(j*1.047)*e]),o=ring(s,-s*.2),u=ring(s*.72,s*.62);for(let j=0;j<6;j++){const n=(j+1)%6;k.quad(o[n],o[j],u[j],u[n]);k.tri(u[n],u[j],[cx,cy+s,cz],[[0,0],[1,0],[.5,1]])}}})

  named(['Gate between two rounded halls','Tor zwischen zwei gerundeten Hallen'],['The way in led from the east between two long halls with rounded ends, each about twelve metres long and four and a half wide inside; from the ditch they looked like towers. The passage narrows to 3.1 metres. Grooves for a portcullis, stone benches and the sockets of the door wings were found. The southern hall shows traces of the fire of 1265.','Der Weg hinein führte von Osten zwischen zwei langen Hallen mit gerundeten Enden hindurch, innen je etwa zwölf Meter lang und viereinhalb breit; vom Graben aus wirkten sie wie Türme. Der Durchgang verengt sich auf 3,1 Meter. Man fand Rillen für ein Fallgitter, steinerne Bänke und die Pfannen der Torflügel. Die südliche Halle zeigt Spuren des Brandes von 1265.'],()=>{
    for(const [z0,z1,h] of [[11.8,19.8,3.3],[24.2,32.2,2.6]]){const o=turn(capsule(-10.6,5.4,z0,z1)),i=turn(capsule(-8.9,3.7,z0+1.7,z1-1.7));made(()=>wall(o,(x,z)=>F+h+(x<-4?.9:0)-(x>2?1:0),{rag:.8,step:1,inner:[i],foot:F-5.4,windows:[[-10,z0<15?z1-3.2:z0+3.2,F+.1,1.3,2.2]]}),PALE,ASHLAR)
      const n=o.length;for(let j=0;j<n;j++){const f=face(o[j],o[(j+1)%n]);if(f.long>1)patch(f,ground(...f.at(f.long/2,1.2))+.1,F+h-1.2,.45,[],TONE)}
      loose('#c9b48c',PAVING,()=>k.lid(i,F+.12))}
    // Passage: slabs, benches, stubs that narrow it, groove of the portcullis.
    loose('#d6c6a2',PAVING,()=>k.lid(turn([[-10.6,19.8],[7,19.8],[7,24.2],[-10.6,24.2]]),F+.14));made(()=>{k.solid(turn([[-1,19.7],[.6,19.7],[.6,20.45],[-1,20.45]]),F-.5,F+2.3);k.solid(turn([[-1,23.55],[.6,23.55],[.6,24.3],[-1,24.3]]),F-.5,F+1.7);k.solid(turn([[-8.6,19.7],[-2.4,19.7],[-2.4,20.2],[-8.6,20.2]]),F-.5,F+.55);k.solid(turn([[-8.6,23.8],[-2.4,23.8],[-2.4,24.3],[-8.6,24.3]]),F-.5,F+.55)},'#d5bd92',ASHLAR);loose('#8d7a5c',PLAIN,()=>block(face([.6,20.45],[-1,20.45]),.7,.85,F+.2,F+2.2,.03))
    // Five small basins in the southern hall.
    made(()=>{for(let i=0;i<5;i++)k.solid(turn([[-7.8+i*2,28.6],[-6.4+i*2,28.6],[-6.4+i*2,29.9],[-7.8+i*2,29.9]]),F-.2,F+.5,{top:['#b9a47c',PLAIN]})},'#c8aa80',RUBBLE)
  })
  named(['Main tower (donjon)','Hauptturm (Donjon)'],['On the sea side of the court stood the strongest tower. It was first built with many corners and later made square, with walls up to 3.4 metres thick. The excavators estimate its height at twelve to sixteen metres; its upper storeys fell towards the sea. Today only the ground floor is left.','An der Seeseite des Hofes stand der stärkste Turm. Er war zuerst vieleckig und wurde später viereckig umgebaut, mit bis zu 3,4 Meter dicken Mauern. Die Ausgräber schätzen seine Höhe auf zwölf bis sechzehn Meter; die oberen Geschosse stürzten zum Meer hin. Heute steht nur noch das Erdgeschoss.'],()=>{
    const o=turn([[-38.4,15.6],[-22.4,17.4],[-22.4,29.6],[-38.4,27.4]]),i=grow(o,-2.9);made(()=>wall(o,[[-38.4,15.6,F+1.6],[-30,16.5,F+2.6],[-22.4,17.4,F+4.2],[-22.4,23,F+3.2],[-22.4,29.6,F+3.8],[-30,28.6,F+2.4],[-38.4,27.4,F+1.5]],{rag:.9,step:1,inner:[i],foot:F-6,windows:[[-22.8,23.6,F+.1,1.5,2.3]]}),'#c9a97c',ASHLAR);for(const f of [face(o[0],o[1]),face(o[1],o[2]),face(o[2],o[3]),face(o[3],o[0])])patch(f,F+.1,F+1.9,.5,[],TONE)
    loose('#c2a77d',PAVING,()=>k.lid(i,F+.1))
    // The many-cornered foot of the first tower on the court side, and the flight of stairs in the south.
    made(()=>k.solid(turn([[-22.5,18.6],[-20.2,20],[-19.2,23.4],[-20.2,27],[-22.5,28.6]]),F-.4,F+.75,{top:['#d2bd95',PAVING]}),'#c6a97c',ASHLAR);made(()=>{for(let s=0;s<7;s++)k.solid(turn([[-31+s*.55,29.2],[-30.45+s*.55,29.2],[-30.45+s*.55,31.6],[-31+s*.55,31.6]]),F-.4,F+.28*(s+1),{top:['#d6c39c',PAVING]})},'#cbb086',ASHLAR)
    fallen(26,()=>[-36+roll()*11,19+roll()*8],{size:[.2,.55],y:F})
  })
  named(['Court and well-worn halls','Hof und Hallen'],['The narrow court, 28 by 10 metres, was the heart of the castle. Halls with vaults ran around it on all sides. In the kitchen in the north-west five ovens stood side by side. A thick layer of ash and many stone balls of the Mamluk siege engines lay on the floors.','Der schmale Hof, 28 mal 10 Meter, war das Herz der Burg. Gewölbte Hallen umgaben ihn auf allen Seiten. In der Küche im Nordwesten standen fünf Öfen nebeneinander. Auf den Böden lagen eine dicke Ascheschicht und viele Steinkugeln der mamlukischen Wurfmaschinen.'],()=>{
    loose('#d2bd92',EARTH,()=>k.lid(grow(turn(MAIN),-1.6),F+.05));loose('#dccdab',PAVING,()=>k.lid(turn([[-18.4,3.6],[-9.4,3.6],[-10.8,11.8],[-10.8,32.2],[-18.6,31.4]]),F+.09))
    made(()=>{
      // North range.
      flank([-29,-5],[-12,-1],1.7,[[-29,-5,F+2],[-23,-3.6,F+3.4],[-17,-2.2,F+2.6],[-12,-1,F+1.4]],{windows:[[-20.6,-3,F+.1,1.3,2.1]]});flank([-23.4,-11.4],[-22,-3.6],1.4,F+2);flank([-13,-8.6],[-11.8,-1],1.4,F+1.8);flank([-31.6,3.2],[-19.4,5.6],1.6,[[-31.6,3.2,F+2.4],[-25,4.4,F+2.9],[-19.4,5.6,F+1.6]]);flank([-19.4,5.6],[-20.2,17.6],1.4,[[-19.4,5.6,F+1.6],[-19.8,11,F+2.4],[-20.2,17.6,F+1.8]],{windows:[[-19.7,9.4,F+.1,1.3,2]]});flank([-20.6,-2.8],[-19.4,5.4],1.3,F+1.7,{windows:[[-20.1,1.6,F+.1,1.2,1.5]]})
      // East side: small rooms.
      flank([-9.2,.6],[1.6,.2],1.3,F+2.1);flank([-9.2,.4],[-10,11.8],1.3,[[-9.2,.4,F+2.6],[-9.6,6,F+1.7],[-10,11.8,F+2.6]],{windows:[[-9.6,5.4,F+.1,1.2,1.5]]});flank([-3.4,.6],[-3.4,11.6],1,F+1.3);flank([-9.4,6.2],[-3.4,6],.9,F+1.1)
      // South range.
      flank([-38.4,35.4],[-21.4,36.6],1.6,[[-38.4,35.4,F+1.5],[-30,36,F+2.6],[-21.4,36.6,F+1.9]],{windows:[[-26,36.3,F+.1,1.3,1.8]]});flank([-21.4,31.8],[-21.4,41],1.4,F+1.9);flank([-40,41.6],[-21.4,41.6],1.2,F+1.2);flank([-30.4,36],[-30.4,48],1.1,F+1.1);flank([-20.4,34.6],[-10.6,34.6],1.4,[[-20.4,34.6,F+1.6],[-10.6,34.6,F+2.5]],{windows:[[-15.6,34.6,F+.1,1.4,1.4]]});flank([-10.6,32.4],[-10.6,47],1.4,F+1.7,{windows:[[-10.6,40,F+.1,1.3,1.4]]});flank([-21,41.4],[-10.6,42.4],1.1,F+1);flank([-15.6,42],[-15.6,50],1,F+.9)
    },'#c8a87b',RUBBLE)
    // Niche of the kitchen with its broken vault and the ovens.
    hall([-28.4,-1.7],[-28.4,.7],3.4,{y:F,high:2.5,crown:1.9,spring:.6,ink:'#c09a70',rough:.5});for(let i=0;i<4;i++)made(()=>wall(round(-25.4+i*1.35,.9+i*.3,.6,9),F+.7,{rag:.2,step:.6,inner:[round(-25.4+i*1.35,.9+i*.3,.38,9)],foot:F-.2}),'#a5714f',RUBBLE)
    for(const [x,z,r] of [[-25.4,8.4,1],[-13.6,7.4,.8],[-6.6,9.2,.75],[-17.4,29.6,.9]])balls(x,z,F+.05,r)
    fallen(150,()=>[-39+roll()*42,-8+roll()*56],{size:[.15,.45],y:F,inks:['#c8ae84','#b3946a','#dccba6']});loose('#bdb9ae',PLAIN,()=>{for(const [x,z,t,l] of [[-15.5,25.6,20,2.2],[-12.4,29,100,1.6],[-24,33.6,60,1.8]]){const c=Math.cos(t/57.3)*l/2,s=Math.sin(t/57.3)*l/2;k.beam([x-c,F+.28,z-s],[x+c,F+.28,z+s],.26)}})
  })
  named(['Main wall and towers','Hauptmauer und Türme'],['The inner wall was up to four metres thick. Rounded towers stood at the eastern corners, square ones above the sea. When the Mamluks had taken the castle after three days in April 1265, Sultan Baybars had it torn down, so that no crusader could come back.','Die innere Mauer war bis zu vier Meter dick. Runde Türme standen an den östlichen Ecken, viereckige über dem Meer. Als die Mamluken die Burg im April 1265 nach drei Tagen genommen hatten, ließ Sultan Baibars sie niederreißen, damit kein Kreuzfahrer zurückkehren konnte.'],()=>{
    made(()=>{
      line([-29.6,-13],[-33.4,3],3,[[-29.6,-13,F+2],[-31,-6,F+1.1],[-33.4,3,F+2.4]],{rag:.8,step:1,foot:14});line([-33.4,3],[-39,15.4],3,[[-33.4,3,F+2.4],[-36,9,F+1.2],[-39,15.4,F+2]],{rag:.8,step:1,foot:14})
      line([-24,-12.2],[-10.4,-8.2],2.8,[[-24,-12.2,F+1.6],[-17,-10,F+2.8],[-10.4,-8.2,F+1.8]],{rag:.8,step:1,foot:17});line([.6,-2.4],[5,9],2.8,[[.6,-2.4,F+1.8],[3,4,F+2.9],[5,9,F+1.6]],{rag:.8,step:1,foot:17});line([5,9],[5.4,12.4],2.6,F+1.4,{rag:.6,step:1,foot:17});line([5,31.6],[1.6,41],2.8,[[5,31.6,F+1.6],[3,37,F+2.3],[1.6,41,F+1.4]],{rag:.8,step:1,foot:17});line([-9,49.6],[-39.4,46.4],2.6,[[-9,49.6,F+1.3],[-22,48.2,F+.8],[-39.4,46.4,F+1.4]],{rag:.7,step:1.1,foot:15});line([-40,28.4],[-41,46],2.6,[[-40,28.4,F+1.3],[-41.4,38,F+.6],[-41,46,F+1.4]],{rag:.7,step:1,foot:14})
    },'#cbad80',ASHLAR)
    for(const [x,z,h] of [[-4.6,-6,2.5],[-3.6,46.6,1.6]]){const o=round(x,z,6.4,22);made(()=>wall(o,(a,b)=>F+h+Math.sin(a*.8)*.5,{rag:.8,step:1,inner:[round(x,z,4.2,22)],foot:16.6}),PALE,ASHLAR);loose('#c9b48c',PAVING,()=>k.lid(round(x,z,4.3,22),F+.13))}
    // Square corner towers above the sea.
    const n=[[-36.4,-19.6],[-25.6,-17.6],[-26.4,-10.6],[-35,-12]];mass(n,12,20.6,{ink:'#c8aa7d',high:1.6,rag:1,thick:2,top:['#c0ac7c',PAVING]});const s=[[-48,18.2],[-39.4,17.4],[-39.4,29],[-48,29.4]];mass(s,9,20.4,{ink:'#d0b386',high:1.7,rag:1,thick:2.2,top:['#d1bc92',PAVING]})
    for(const q of [n,s]){const t=turn(q);t.forEach((p,i)=>{const f=face(p,t[(i+1)%4]);patch(f,ground(...f.at(f.long/2,1))+.2,20.4,.4,[],TONE)})}
    // Foot of the wall towards the sea, course after course.
    for(const [a,b] of [[[-34.9,3.3],[-31.1,-13.3]],[[-40.5,15.8],[-34.9,3.3]]]){const f=face(b,a);patch(f,17.6,F+.6,.5,[],TONE)}
  })
  named(['Vaults on the cliff','Gewölbe an der Klippe'],['Below the castle long vaulted halls leaned against the cliff, among them a stable with stone mangers; from the middle one a ramp ran down to the harbour. The sea has eaten away the rock beneath them. What still hangs on the edge are scraps of walls.','Unterhalb der Burg lehnten lange gewölbte Hallen an der Klippe, darunter ein Stall mit steinernen Futtertrögen; aus der mittleren führte eine Rampe zum Hafen hinab. Das Meer hat den Fels unter ihnen weggefressen. Was noch am Rand hängt, sind Mauerfetzen.'],()=>{
    made(()=>{line([-45.4,-6],[-50.4,5],2,[[-45.4,-6,14.8],[-48,0,17],[-50.4,5,15]],{rag:1.4,step:.9,foot:6});line([-52,30.6],[-51.4,44],2.2,[[-52,30.6,17],[-51.8,37,15.6],[-51.4,44,17.4]],{rag:1.3,step:.9,foot:6});line([-51.4,44],[-44,45.6],1.8,[[-51.4,44,17.4],[-44,45.6,18.4]],{rag:1,step:.9,foot:9});line([-50.4,5],[-44.6,6.6],1.8,[[-50.4,5,15],[-44.6,6.6,18.6]],{rag:1,step:.9,foot:9})},'#bfa079',RUBBLE)
    hall([-52.6,12],[-47.4,12],4.6,{y:12.4,high:4.6,crown:3.6,spring:1.4,ink:'#c4a67d',rough:.9});hall([-52.4,36.6],[-47.4,36.9],4,{y:12.6,high:4.3,crown:3.3,spring:1.2,ink:'#c4a67d',rough:.8})
    // The tooth that stands out against the sea.
    tooth([-53.6,24.6],[-53.2,28],11.6,[4.6,6.6,7.2,5.6],1.3,'#bd9d74');tooth([-53,28.6],[-52.4,30.4],11.6,[2.6,4.2,3.2],1.2,'#b5956c')
    fallen(110,()=>{const z=-14+roll()*76;const s=at(SHORE,z),e=at(EDGE,z);return [s+(e-s)*(.05+roll()*.5),z]},{size:[.3,1.1],inks:['#c4a97f','#b0936a','#d3bd94']})
  })
  named(['Outer wall','Äußere Mauer'],['A second wall ran around the castle some metres lower, on the inner side of the ditch, with rounded towers that jutted forward. Stumps of it look out of the scrub on the slope. Where each tower stood is known only in part; we have set them by the report of the excavation.','Einige Meter tiefer umgab eine zweite Mauer die Burg an der Innenseite des Grabens, mit vorspringenden runden Türmen. Stümpfe davon ragen am Hang aus dem Gestrüpp. Wo jeder Turm stand, ist nur zum Teil bekannt; wir haben sie nach dem Grabungsbericht gesetzt.'],()=>{
    const P=SCARP.slice(0,12),low=[17.6,18,16.4,17.2,16.6,17.4,17.8,16.8,17.4,16.6,17.8,16];made(()=>{for(let i=1;i<12;i++){if(i===6)continue;const f=face(P[i],P[i-1]),a=f.at(0,-1.5),b=f.at(f.long,-1.5);line(a,b,3,[[...a,low[i]],[...b,low[i-1]]],{rag:1.1,step:1.4,foot:Math.min(floor(a[0]),floor(b[0]))-1.5})}},'#c5a678',ASHLAR)
    for(let i=1;i<12;i++){if(i===6)continue;patch(face(P[i-1],P[i]),floor(P[i][0])+.2,15.4,.3,[],TONE)}
    for(const [x,z,r,h] of [[-10,-20,4.4,17.4],[13,-9.6,4.6,16.6],[23.4,17,4.4,17.6],[13.4,50,4.6,17],[-20,57.8,4.6,18]]){const o=round(x,z,r,16);made(()=>wall(o,(a,b)=>h+Math.sin(a+b)*.8,{rag:1.2,step:1.1,inner:[round(x,z,r-1.8,16)],foot:9}),OLD,ASHLAR)}
    fallen(90,i=>{const t=roll()*10.99,j=Math.floor(t),s=t-j,a=P[j],b=P[j+1];return [a[0]+(b[0]-a[0])*s+(roll()-.5)*9,a[1]+(b[1]-a[1])*s+(roll()-.5)*9]},{size:[.3,1],inks:['#c4a97f','#b0936a','#d3bd94']})
  })
  named(['Ditch and bridge','Graben und Brücke'],['A ditch up to thirty metres wide and about fourteen metres deep closed the castle off from the town. Its outer side is lined with masonry to this day. Piers of a stone bridge stand on its floor, and huge pieces of fallen vault lie beside them.','Ein bis zu dreißig Meter breiter und etwa vierzehn Meter tiefer Graben trennte die Burg von der Stadt. Seine Außenseite ist bis heute mit Mauerwerk verkleidet. Auf seinem Grund stehen Pfeiler einer steinernen Brücke, und daneben liegen riesige Brocken herabgestürzter Gewölbe.'],()=>{
    const P=[[-11,-42.2],...DITCH.slice(2,15),[-47,79.4]].reverse();for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],f=face(a,b);const g=face(b,a),n=within(DITCH,...g.at(g.long/2,.6))?g:f,p=g.at(0,g===n?-1.2:1.2),q=g.at(g.long,g===n?-1.2:1.2);
      made(()=>line(p,q,4,(x,z)=>floor(x)+8.8+Math.sin(x*.7+z*.5)*.3,{rag:.35,step:1.6,foot:Math.min(floor(p[0]),floor(q[0]))-1.4}),i%2?'#b9966c':'#b48f66',ASHLAR);patch(face(n.at(0,.8),n.at(n.long,.8)),Math.max(floor(p[0]),floor(q[0]))+.2,floor((p[0]+q[0])/2)+7.4,.34,[],['#c9a67b','#a67f58','#9a7350','#bd9870'])}
    for(const [x,z,h,t] of [[1.6,66.4,3.6,.3],[6.2,68.2,3.2,.3],[4.6,73.6,2.6,.25],[9.8,74.6,3,.3]]){const c=Math.cos(t),s=Math.sin(t),r=turn([[-1.3,-1.8],[1.3,-1.8],[1.3,1.8],[-1.3,1.8]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]));made(()=>{k.solid(grow(r,.15),8,ground(x,z)+1.1);wall(r,ground(x,z)+h,{rag:.8,step:.8,foot:ground(x,z)+.6})},'#cdb087',ASHLAR)}
    // Blocks of fallen vaults.
    for(const [x,z,r,h,t] of [[-14,66,3,2.4,.5],[-24,72.6,2.8,2,1.1],[-8,71,1.8,1.6,.2],[-33,70,1.7,1.3,.8],[16,66,1.6,1.4,.4]])loose('#bfa27a',RUBBLE,()=>{const p=Array.from({length:7},(_,i)=>{const a=t+i*.8976,q=r*(.7+roll()*.45);return [x+Math.cos(a)*q,z+Math.sin(a)*q*.75]});k.solid(turn(p),ground(x,z)-.6,ground(x,z)+h,{out:r*.2})})
    fallen(80,()=>[-46+roll()*70,60+roll()*20],{size:[.2,.8]})
  })
  named(['Harbour below the castle','Hafen unter der Burg'],['Two breakwaters and a wall of masonry enclosed a small basin of about eighty by thirty-three metres at the foot of the cliff. Boats could bring supplies to the besieged. Of the northern arm a stretch with its courses still stands in the surf; the rest lies under water.','Zwei Molen und eine Mauer umschlossen am Fuß der Klippe ein kleines Becken von etwa achtzig mal dreiunddreißig Metern. Boote konnten den Belagerten Nachschub bringen. Vom nördlichen Arm steht noch ein Stück mit seinen Steinlagen in der Brandung; der Rest liegt unter Wasser.'],()=>{
    made(()=>{line([-56.6,-19.4],[-73,-35.4],3.4,[[-56.6,-19.4,2.6],[-62,-24.6,1.7],[-67,-29.6,1.4],[-73,-35.4,.7]],{rag:.7,step:1.2,foot:-3});line([-57,-12.6],[-58,-9],3,2.2,{rag:.8,step:1.2,foot:-2})},'#a5875e',ASHLAR)
    for(const [x,z,r] of [[-90,-8,2.2],[-92,4,1.6],[-91,18,2.4],[-89,30,1.8],[-78,57,1.6],[-84,58,2],[-91,57,1.5],[-98,56,1.3],[-80,-37,1.6],[-86,-26,1.4]])rock(x,z,r,'#7a6a48')
  })

  // Living rock and boulders at the foot of the cliff.
  for(let i=0;i<360;i++){const z=-320+roll()*640,s=at(SHORE,z),x=s+(roll()-.45)*(i%3?7:12);rock(x,z,.4+roll()**2*2,['#8f8059','#a8946a','#6f6a48','#b8a67e'][i%4])}
  // Boards for visitors, rope posts, flag, paths.
  flag(-23.6,18.6,F+4,6,[['#2f5fa8',0,1]],[1.6,1]);loose('#6d5a42',WOOD,()=>{for(let i=1;i<ACCESS.length;i++)for(const o of [-1.7,1.7]){const f=face(ACCESS[i-1],ACCESS[i]);for(let v=i===1?5:0;v<f.long;v+=3){const [x,z]=f.at(v,o),y=ground(x,z);k.beam([x,y-.2,z],[x,y+1,z],.07);const [a,b]=f.at(Math.min(f.long,v+3),o);k.beam([x,y+.95,z],[a,ground(a,b)+.95,b],.025)}}})
  const way={ink:'#dccba3',kind:PAVING,lift:.16},sand={ink:'#d8bd8e',kind:PLAIN,lift:.18}
  path([[6.4,24],[18,28.8],[30,33],[63,47]],3.2,way);path([[63,47],[61,61],[30,90],[8,100],[-15,107],[-35,125],[-48,147]],2.6,way);path([[63,47],[73,20],[74,-4]],3.4,way);path([[74,20],[83,20],[81,66],[51,111],[18,136],[5,150],[5,187],[20,248],[35,318]],4,way);path([[-48,147],[-25,172],[-5,223],[13,283]],2.2,way);path([[-46,152],[-32,150],[-20,158],[-6,150],[5,147]],2,way);path([[66,-13],[40,-36],[15,-56],[30,-64],[46,-68]],2.2,sand);path([[134,-318],[111,-248],[91,-182],[78,-149],[106,-106],[137,-56],[175,-8],[215,18]],4,sand);path([[78,-149],[110,-122],[146,-108],[190,-112],[219,-128]],4.6,sand);path([[45,38],[38,46],[20,48.6],[20,58],[7,63],[5,71],[-14,76],[-44,70]],1.6,sand);path([[81,66],[104,160],[112,220],[134,252],[160,262],[215,190]],3.4,sand)
  loose('#d9c69c',PLAIN,()=>k.lid(turn([[66,-14],[80,-16],[82,16],[68,18]]),Math.max(ground(74,0),ground(80,14),ground(67,-12))+.2));for(const z of [-8,-3])made(()=>k.solid(turn([[62,z-1.6],[66,z-1.6],[66,z+1.6],[62,z+1.6]]),ground(64,z)-.4,ground(64,z)+2.6),'#b7a27c',WOOD)
  named(['Roman villa','Römische Villa'],['Long before the crusaders this was the port of Apollonia. A large house of the first century with an inner court looked out over the sea; an earthquake brought it down. Its low walls are uncovered.','Lange vor den Kreuzfahrern lag hier die Hafenstadt Apollonia. Ein großes Haus des 1. Jahrhunderts mit Innenhof blickte über das Meer; ein Erdbeben brachte es zum Einsturz. Seine niedrigen Mauern sind freigelegt.'],()=>{
    const q=(a,b,c,d)=>[[-22+a*.96+c*.2,122-a*-.12+c],[-22+b*.96+c*.2,122+b*.12+c],[-22+b*.96+d*.2,122+b*.12+d],[-22+a*.96+d*.2,122+a*.12+d]];rooms([[q(0,20,0,19),1.1],[q(5,15,5,14),.9],[q(0,5,0,5),1],[q(5.4,10,0,4.6),.9],[q(10.4,15,0,4.6),1],[q(0,4.6,5.4,10),.8],[q(15.4,20,5,12),.9],[q(3,9,14.4,19),1]],{ink:'#cdb387',thick:.6})
  })
  // Scrub of the coast: thick in the ditch and on the slopes.
  const INK=['#6b7443','#7d8049','#5b6a3a','#8a854e'],clear=(x,z)=>{const m=signed(MAIN,x,z);return m<1.5||x<at(EDGE,z)+1||far(ACCESS,x,z)<3||within([[-46,60],[10,60],[14,76],[-14,84],[-46,78]],x,z)&&roll()<.8||within([[62,-18],[84,-18],[84,20],[62,20]],x,z)||within([[-25,118],[2,118],[4,145],[-22,145]],x,z)}
  const bush=(n,[x0,x1,z0,z1],h)=>{for(let i=0;i<n;i++){const x=x0+roll()*(x1-x0),z=z0+roll()*(z1-z0);if(!clear(x,z))tree(x,z,{h:h*(.6+roll()*.8),kind:'bush',ink:INK[i%4]})}}
  bush(900,[-54,46,-44,60],1.9);bush(330,[-50,62,78,118],2.2);bush(260,[28,62,-40,78],2.2);bush(520,[30,215,-318,-60],2.4);bush(620,[40,215,-60,320],2.9);bush(260,[-86,40,150,318],2)
  for(let i=0;i<70;i++){const x=95+roll()*118,z=-20+roll()*330;tree(x,z,{h:4+roll()*4.5,kind:'round',ink:INK[i%3]})}
  loose('#c9b13f',PLAIN,()=>{for(let i=0;i<900;i++){const x=-48+roll()*92,z=52+roll()*30;if(signed(SCARP,x,z)<0||clear(x,z))continue;const y=ground(x,z)+.35,r=.05+roll()*.07;k.quad([x-r,y,z-r],[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r])}})
  for(const [x,z,h] of [[-52,142,6],[-43,152,7]])palm(x,z,h)
  for(const [x,z] of [[-14,12],[-12.6,22],[-16,30],[14,27.4],[40,37],[-26,38.6],[-6,3],[62,54],[-48,145],[71,0],[-20,74],[-66,44]])person(x,z,roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0','#c9824a'][Math.floor(roll()*4)]})
}

export const castle={
  id:'arsuf',name:['Arsuf (Arsur Castle), Apollonia','Arsuf (Burg Arsur), Apollonia'],place:['Coast near Herzliya, Israel','Küste bei Herzlia, Israel'],spot:[34.8067,32.1955],zero:0,dem:'arsuf',usual:2018,seed:265,reach:520,
  soil:{uGrass:'#85834f',uDry:'#a3905f',uSoil:'#bfa679',uRock:'#c4ab80',uTree:'#5f6c3c'},sun:[215,40],air:['#6aa5dd','#e2eaee'],haze:.00009,sea:{y:0,ink:'#1b6076',surf:1},
  stages:[[2018,['About 2018','Um 2018'],['The excavated ruin as photographs from 2008 to 2026 and a satellite picture show it.','Die ausgegrabene Ruine, wie Fotografien von 2008 bis 2026 und ein Satellitenbild sie zeigen.']]],
  home:[[-22,18,22],238,22,150],cover:[[-20,19,22],236,22,140],mini:{view:[[-20,16,24],225,42,280],foot:-2},table:[-16,24,82,225],
  sights:[
    [['Gate between two rounded halls','Tor zwischen zwei gerundeten Hallen'],[-1,24,22],84,20,38],[['Court and main tower','Hof und Hauptturm'],[-20,24,20],66,34,40],[['Kitchen and northern halls','Küche und nördliche Hallen'],[-24,24,-1],150,38,30],[['Vaults on the cliff','Gewölbe an der Klippe'],[-48,14,22],262,8,62],[['Ditch and bridge piers','Graben und Brückenpfeiler'],[-14,12,69],84,8,42],[['From the north','Von Norden'],[-20,18,0],18,14,110],[['Harbour in the surf','Hafen in der Brandung'],[-60,2,-14],300,16,80],[['Roman villa','Römische Villa'],[-12,25,132],140,34,48],[['The coast from the south','Die Küste von Süden'],[-40,14,50],196,9,230]
  ],
  cuts:[],
  story:[['The lord of Arsur began the castle in 1241 on a cliff above the sea, beside the walled town, as one of the most modern of its time: one ring of walls inside the other. In 1261 the family gave town and castle to the Knights Hospitaller, because it could no longer pay for them.','1241 begann der Herr von Arsur die Burg auf einer Klippe über dem Meer, neben der ummauerten Stadt, als eine der modernsten ihrer Zeit: ein Mauerring im anderen. 1261 überließ die Familie Stadt und Burg den Johannitern, weil sie die Kosten nicht mehr tragen konnte.'],['In spring 1265 Sultan Baybars besieged the town for forty days. After it had fallen, the castle held out for three more days. He had it torn down, and nobody lived here again. Archaeologists have uncovered it since 1977 and found thousands of stone balls, arrowheads and a layer of ash.','Im Frühjahr 1265 belagerte Sultan Baibars die Stadt vierzig Tage lang. Nach ihrem Fall hielt sich die Burg noch drei Tage. Er ließ sie niederreißen, und niemand wohnte mehr hier. Seit 1977 legen Archäologen sie frei; sie fanden Tausende Steinkugeln, Pfeilspitzen und eine Ascheschicht.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Shore, cliff, ditch and the main walls are read from satellite pictures and good to one or two metres; which wall was what comes from the reports of the excavators. Heights are estimated from photographs. The towers of the outer wall and the small walls inside the southern halls are placed only roughly. The awning of the excavation is left out. Nothing lost has been rebuilt. Plants, loose stones and people are placed freely.','Ufer, Klippe, Graben und die großen Mauern sind aus Satellitenbildern gelesen und auf ein bis zwei Meter genau; welche Mauer was war, sagen die Berichte der Ausgräber. Die Höhen sind nach Fotografien geschätzt. Die Türme der äußeren Mauer und die kleinen Mauern in den südlichen Hallen stehen nur ungefähr an ihrem Platz. Das Zeltdach der Grabung ist weggelassen. Verlorenes ist nicht ergänzt. Pflanzen, lose Steine und Menschen sind frei verteilt.'],
  sources:[['Tel Aviv University: Apollonia-Arsuf Excavation Project','https://en-humanities.tau.ac.il/apollonia-arsuf-excavation-project'],['Biblical Archaeology Society Library: Apollonia-Arsuf','https://library.biblicalarchaeology.org/?p=71932'],['Jewish Virtual Library: Apollonia-Arsuf','https://www.jewishvirtuallibrary.org/apollonia-arsuf'],['Mapbox satellite picture','https://www.mapbox.com/'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/32.1955/34.8067'],['Photographs of the site on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Apollonia%E2%80%93Arsuf']],
  land,build
}
