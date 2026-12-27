import {ASHLAR,EARTH,PAVING,PLAIN,RUBBLE,WOOD,grow,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,point,round,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/montreal.js'

// Montreal (Shobak) on its cone of limestone. Plan read from a satellite picture and OpenStreetMap (ODbL); heights from the Copernicus
// model and photographs. M turns a place of the picture into metres of the model; level 0 is about the road at the entrance.
const M=(x,z)=>[x-10,z-2],MM=l=>l.map(p=>M(...p)),town=flat(townOf(around))
// Upper walls and the lower ward in the south-east.
const UPPER=MM([[3,-81],[13,-83],[22,-75],[28,-72],[36,-44],[45,-28],[54,-20],[59,-15],[62,-5],[63,4],[61,14],[59,26],[54,34],[50,47],[48,58],[40,67],[30,73],[16,76],[0,71],[-9,59],[-13,52],[-20,34],[-20,25],[-21,0],[-25.6,-19.6],[-31,-20],[-27,-38],[-21,-55],[-17,-62],[-11,-61]])
const LOWER=MM([[16,75],[30,72],[41,66],[49,57],[51,47],[62,46],[68,50],[63,68],[56,79],[45,87],[32,91],[14,94],[-6,89],[0,71]]),TOWER=MM([[65,-20],[74,-23],[78,-6],[68,-3]])
const SPOTS=[[15,-15,14],[8,-20,12.6],[22,-8,13],[14,-2,11.4],[2,-14,11],[28,-18,11],[14,-30,10.6],[-6,-14,8.8],[34,-14,8.6],[14,9,9],[30,4,8.4],[14,-40,8.4],[0,-36,8.2],[28,-36,7.4],[8,-50,7.4],[18,-60,7],[10,-74,5.6],[0,-66,6],[-12,-50,6.8],[-20,-36,7],[-14,-20,8],[-15,-4,8.2],[-14,12,8],[-13,28,7.4],[-8,42,6.2],[0,56,4.6],[8,66,3.4],[42,-24,7],[52,-12,6.6],[56,2,6.6],[54,12,6.6],[44,22,6.5],[30,20,7.6],[14,24,8.8],[22,40,7],[12,44,6.6],[16,60,4.4],[30,56,4.4],[40,48,4.8],[46,36,5.4],[36,64,3],[24,68,3],
  [56,52,.4],[62,50,-.4],[58,64,-1.4],[50,72,-1.6],[40,80,-1.6],[24,84,-.6],[8,82,.4],
  [-36,-38,-3.6],[-38,-22,-3.4],[-32,-6,-2.6],[-28,8,-3],[-29,28,-4.4],[-22,46,-6],[-14,62,-8],[-12,78,-11],[-22,92,-15],[-4,101,-15.6],[14,101,-13],[34,97,-10],[52,90,-9],[64,78,-8],[72,60,-5.4],[-26,-62,-5],[-12,-74,-6],[2,-90,-7.6],[18,-90,-6.4],[32,-80,-4],[42,-52,-1.6],[52,-32,-.6],[62,-26,-1],[46,-84,-6],[58,-60,-2.4],[68,-44,-1.8],[78,-32,-1.6],[88,-16,-1.2],[85,0,-.4],[76,4,.2],[68,4,.4],[68,16,.6],[70,28,.8],[70,38,.6]].map(([x,z,h])=>[...M(x,z),h])
const inside=(x,z)=>within(UPPER,x,z)||within(LOWER,x,z)||within(TOWER,x,z),HIGH=SPOTS.filter(([x,z])=>inside(x,z)),FOOT=SPOTS.filter(([x,z])=>!inside(x,z)),RIM=Array.from({length:12},(_,i)=>[Math.cos(i*.5236)*2.3,Math.sin(i*.5236)*2.3])
// The step in the land lies inside the walls.
const upon=(x,z)=>within(UPPER,x,z)||within(LOWER,x,z),high=(x,z)=>RIM.every(([a,b])=>upon(x+a,z+b))
export function land(x,z,natural){
  const d=inside(x,z)?0:Math.min(apart(UPPER,x,z),apart(LOWER,x,z),apart(TOWER,x,z));if(d>46)return natural
  let s=0,w=0;for(const [a,b,h] of high(x,z)?HIGH:FOOT){const v=1/((x-a)**2+(z-b)**2+1)**1.7;s+=v*h;w+=v}
  const g=s/w+(d?0:.28*Math.sin(x*.71+z*.33)*Math.sin(z*.57-x*.21)),t=Math.min(1,Math.max(0,(d-7)/39));return g+(natural-g)*t*t*(3-2*t)
}

export function build(k,ground){
  const STONE='#cdb486',PALE='#dccaa2',DARK='#b0956a',WARM='#c9a877',c=crusader(k,ground,{stone:STONE,trim:PALE,roof:'#c6b48f',dark:'#9a8a6c'}),{named,made,R,sides,on,slits,mass,wedges,hall,block,loose,hole,fallen,path,person,tree,rock,wall,line,rooms,roll}=c
  const G=(x,z)=>ground(...M(x,z)),F=(a,b)=>face(M(...a),M(...b)),L=(a,b,t,top,o)=>line(M(...a),M(...b),t,top,o),up=h=>(x,z)=>ground(x,z)+h,WALK=['#cbbb97',PAVING]
  /** Courses of rough bosses on a face. free: places without them, [from, to, low, high]. */
  const boss=(f,y0,y1,n=.6,free=[])=>{for(let y=y0,j=0;y+.45<y1;y+=.56,j++)for(let v=.1+(j%2)*.45;v+.5<f.long;){const l=Math.min(f.long-v-.05,.6+roll()*.6);if(roll()<n&&!free.some(([a,b,p,q])=>v+l>a&&v<b&&y+.5>p&&y<q)){const o=.05+roll()*.12;loose([PALE,'#bfa67a',DARK,WARM][Math.floor(roll()*4)],ASHLAR,()=>block(f,v+.03,v+l-.03,y+.03,y+.5,o))}v+=l}}
  const rail=P=>loose('#8d7a60',WOOD,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.max(1,Math.round(f.long/2.4)),p=v=>{const [x,z]=f.at(v);return [x,ground(x,z),z]};for(let j=0;j<n;j++){const a=p(f.long*j/n),b=p(f.long*(j+1)/n);k.beam(a,[a[0],a[1]+1.15,a[2]],.13);for(const h of [.5,1.02])k.beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.09)}}})
  /** The retaining wall of the hill: it holds the ground inside and its broad top is a walk. crest: height over the ground inside. */
  const bank=(P,foot,{thick=3,crest=.3,n=.35,free=[]}={})=>{for(let i=1;i<P.length;i++){
    const f=F(P[i-1],P[i]),m=Math.max(1,Math.round(f.long/5));for(let j=0;j<m;j++){const a=f.long*j/m,b=f.long*(j+1)/m,[x,z]=f.at((a+b)/2,-thick-1);made(()=>k.solid(R(f,a,b,-thick,0),foot-4,ground(x,z)+crest,{top:WALK}),[STONE,'#c8af82','#d2ba8e'][(i+j)%3])}
    const [x,z]=f.at(f.long/2,-thick-1),y=ground(x,z)+crest;boss(f,foot+.5,y-.6,n,free);made(()=>line(f.at(0,-.4),f.at(f.long,-.4),.7,(a,b)=>y+.35+.25*Math.sin(a+b),{rag:.35,step:1.3,foot:y-1.4}))
  }}
  /** A wall with one pointed gate in it, thick metres deep. tops: heights along the wall from its left end. */
  const portal=(a,b,y,w,h,tops,{thick=1.2,at:v,wide=.45,ink=STONE,low=y-1.2}={})=>{const f=F(a,b),l=f.long,m=v??l/2,n=tops.length-1;made(()=>k.plate(f.frame(l/2,-thick/2),[[-l/2,low],[m-l/2-w/2,low],[m-l/2-w/2,y+h-w*.866],...point(m-l/2,w/2,y+h-w*.866,y+h).slice(1,-1),[m-l/2+w/2,y+h-w*.866],[m-l/2+w/2,low],[l/2,low],...tops.map((t,i)=>[l/2-l*i/n,t]).filter((p,i,q)=>i<q.length)],[],thick),ink);wedges(f,m,y,w,h,{wide,out:.07,legs:false});return f}

  named(['Entrance tower','Torturm'],['The square tower stands outside the wall, above the road by which every visitor comes. A band with a large Arabic inscription runs around it, and brackets at the top once carried a gallery. Sultan Lajin of Egypt had the towers renewed in 1297 and 1298.','Der viereckige Turm steht vor der Mauer über der Straße, auf der alle Besucher ankommen. Um ihn läuft ein Band mit einer großen arabischen Inschrift, und Kragsteine am oberen Rand trugen einst einen Wehrgang. Sultan Ladschin von Ägypten ließ die Türme 1297 und 1298 erneuern.'],()=>{
    const y=11.4,r=turn(TOWER),S=sides(r);mass(r,-9,y,{ink:WARM,high:.5,rag:.5,thick:1.3,top:WALK,openings:S.map(f=>[f.at(f.long/2),3.6,'rect',.24,1.8,1,'dark'])})
    for(const f of S){boss(f,-5,7.4,.85,[[f.long/2-.5,f.long/2+.5,3.2,5.8]]);boss(f,8.7,y-.5,.8)
      loose('#d8c193',PLAIN,()=>block(f,.1,f.long-.1,7.5,8.6,.08));loose('#6b5637',PLAIN,()=>{for(let v=.5;v<f.long-.6;v+=.42+roll()*.2){const h=roll();block(f,v,v+.09,7.72,h<.55?8.42:8.1,.12);if(h>.3)block(f,v,v+.34,7.72,7.82,.12);if(h>.75)block(f,v+.2,v+.32,7.95,8.07,.12)}})
      loose(DARK,ASHLAR,()=>{for(let v=.6;v<f.long-.4;v+=1.15)if(roll()<.8)for(let j=0;j<3;j++)block(f,v,v+.42,y-.55+j*.24,y-.28+j*.24,.22+j*.26)})}
    // The open well of the stairs on the platform, and the wall that ties the tower to the castle.
    loose('#2e271d',PLAIN,()=>k.lid(turn(MM([[72.4,-13],[74,-13.4],[75.2,-6.6],[73.4,-6]])),y+.04));made(()=>{wall(turn(MM([[71.6,-13.6],[74.6,-14.4],[76,-6],[73,-5.2]])),y+1.1,{rag:.3,step:1.2,inner:[grow(turn(MM([[71.6,-13.6],[74.6,-14.4],[76,-6],[73,-5.2]])),-.6)],foot:y-.4})})
    made(()=>k.solid(turn(MM([[53,-21],[65.6,-19.4],[65.8,-16.4],[53.6,-17]])),-6,7.2,{top:WALK,openings:[[M(60,-19),-.4,'pointed',2,3,1.4,'dark']]}),'#c8af82')
  })
  named(['Entrance and eastern wall','Eingang und Ostmauer'],['The way in runs beside the eastern wall. It holds up the hill like the wall of a terrace, about seven metres high on this side; the church stands directly on top. Baldwin I, king of Jerusalem, had the castle built in 1115, according to the chronicles in only eighteen days.','Der Weg hinein führt an der Ostmauer entlang. Sie stützt den Berg wie die Mauer einer Terrasse, auf dieser Seite etwa sieben Meter hoch; gleich darauf steht die Kirche. Balduin I., König von Jerusalem, ließ die Burg 1115 bauen, nach den Chroniken in nur achtzehn Tagen.'],()=>{
    bank([[54,34],[59,26],[61,14],[63,4],[62,-5],[59,-15],[54,-20]],.4,{thick:3.3,n:.3,crest:.5})
    // Lower outer gate with its vault, and the free-standing gate on the walk above.
    hall(M(69,37),M(61,39.6),4.6,{y:.3,high:4.2,crown:3.3,spring:1.3,rough:.5});
    const y=G(51,-4);portal([48.6,-1.4],[56.6,-3.4],y,2.9,3.9,[y+5,y+5,y+5,y+4.9,y+4.8],{at:4.6,thick:1.6});portal([55.6,.8],[48.2,2.4],y,2.9,3.9,[y+3.4,y+4.6,y+5,y+4.4,y+2.6],{at:3.5,thick:1});made(()=>{L([48.8,-1.4],[48.6,2.4],1.3,up(4),{rag:.9});L([56.4,-3],[55.6,.6],1.1,up(3.2),{rag:.8})})
    fallen(26,()=>M(44+roll()*7,-10+roll()*12),{size:[.25,.7]})
  })
  named(['Church of Saint Mary','Marienkirche'],['A church with three aisles, consecrated in 1118, three years after the castle was begun. Its apse was built into a tower of the wall. Two bays at the western end still carry pointed arches and a piece of the vault; below them runs a vaulted corridor.','Eine Kirche mit drei Schiffen, 1118 geweiht, drei Jahre nach Baubeginn der Burg. Ihre Apsis steckt in einem Turm der Mauer. Zwei Joche am westlichen Ende tragen noch Spitzbögen und ein Stück des Gewölbes; darunter verläuft ein gewölbter Gang.'],()=>{
    const y=6.7,P=[[26,10.4],[48,13],[47.6,26.8],[24.4,24.4]],r=turn(P);made(()=>k.solid(r,1,y,{top:['#ddd0b2',PAVING],openings:[[[24.8,20],1.4,'pointed',2,3,2,'dark']]}))
    const f=(a,b)=>face(a,b),S=f(P[3],P[2]),N=f(P[1],P[0]),E=f(P[2],P[1]),W=f(P[0],P[3])
    const at=(q,v)=>q.at(v,-.6);made(()=>{
      line(at(S,0),at(S,S.long),1.2,[[24.4,24.4,y+4.6],[30,25,y+5.2],[34,25.4,y+3],[42,26.2,y+2.4],[47,26.8,y+4.4]],{rag:.7,step:1,foot:y-1});line(at(N,0),at(N,N.long),1.2,[[48,13,y+4.8],[42,12.2,y+3],[34,11.2,y+1.8],[26,10.4,y+3]],{rag:.8,step:1,foot:y-1})
      line(at(W,0),at(W,W.long),1.2,[[26,10.4,y+3],[25.4,16,y+4.4],[24.4,24.4,y+5]],{rag:.7,step:1,foot:y-1,windows:[[...at(W,7),y,1.7,2.8,'pointed']]})})
    // Apse with two side apses.
    for(const [v,rr,h] of [[2.6,1.5,3],[6.9,2.6,4.6],[11.2,1.5,2.8]]){const [x,z]=E.at(v,-.2),a=Math.atan2(E.n[1],E.n[0]),p=(q,s)=>[x+Math.cos(a+q)*s,z+Math.sin(a+q)*s];for(let i=0;i<7;i++){const q0=-1.57+i*.449,q1=q0+.46;made(()=>k.solid(turn([p(q0,rr),p(q1,rr),p(q1,rr+1.2),p(q0,rr+1.2)]),y-6,y+h+roll()*.9,{top:WALK}))}}
    // Piers of the arcades; the western bays stand to the springing of the vault and above.
    const p=(u,v)=>{const a=S.at(u),b=N.at(N.long-u);return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]},pier=(u,v,h,s=.75)=>{const [x,z]=p(u,v);made(()=>{k.solid(turn([[x-s,z-s],[x-s,z+s],[x+s,z+s],[x+s,z-s]]),y-.3,y+.4);k.solid(turn([[x-s*.8,z-s*.8],[x-s*.8,z+s*.8],[x+s*.8,z+s*.8],[x+s*.8,z-s*.8]]),y+.3,y+h)},PALE)}
    for(const v of [.33,.67])for(const [u,h] of [[5.6,4.6],[11,v<.5?4.6:1.6],[16.4,1.2]])pier(u,v,h)
    const span=(a,b,h,t=1)=>{const q=face(a,b),l=q.long,w=l-1.4;made(()=>k.plate(q.frame(l/2,t/2),[[-l/2,y+2.6],[-w/2,y+2.6],...point(0,w/2,y+2.7,y+2.7+Math.min(w*.8,h-3.3)),[w/2,y+2.6],[l/2,y+2.6],[l/2,y+h-.5],[l*.2,y+h+.4],[-l*.15,y+h],[-l/2,y+h-.8]],[],t),'#c8a878')}
    span(p(.6,.33),p(5.6,.33),6.4);span(p(5.6,.33),p(11,.33),6.6);span(p(5.6,.05),p(5.6,.33),6);span(p(11,.05),p(11,.33),5.6);span(p(5.6,.33),p(5.6,.67),7)
    // What is left of the vault over the south-western bay.
    made(()=>{const a=p(1,.04),b=p(5.6,.04),e=p(5.6,.33),g=p(1,.33);k.solid(turn([a,b,e,g]),y+5.2,y+6.1,{top:['#a8946c',EARTH]})},'#b79a6c',RUBBLE);fallen(30,()=>p(3+roll()*18,roll()),{size:[.2,.6],y})
  })
  named(['Summit','Gipfel'],['The highest part of the hill is a mound of fallen walls. Families from the village of Shobak lived in the castle into the 20th century and used the old stones for their houses. A single wall with an arched window still stands out above it.','Der höchste Teil des Bergs ist ein Hügel aus eingestürzten Mauern. Familien aus dem Dorf Schobak lebten bis ins 20. Jahrhundert in der Burg und bauten ihre Häuser aus den alten Steinen. Eine einzelne Mauer mit einem Bogenfenster ragt noch daraus hervor.'],()=>{
    // Ring of rough walls around the mound, houses without roofs on it.
    const ring=Array.from({length:30},(_,i)=>{const a=i/30*6.283;return [14+Math.cos(a)*(17.6+Math.sin(a*2)),-14+Math.sin(a)*(20+Math.cos(a*3))]});for(let i=0;i<30;i++)if(i%7!==3)made(()=>L(ring[i],ring[(i+1)%30],1,up(1.5),{rag:.8,step:1.1,sink:2}),[STONE,'#bfa67a','#c6ae84'][i%3],RUBBLE)
    const box=(x,z,w,d,t)=>{const a=t/57.3,s=Math.sin(a),q=Math.cos(a);return MM([[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>[x+u*q-v*s,z+u*s+v*q]))}
    for(const [x,z,w,d,t,h] of [[8,-24,3,2.4,20,1.8],[15,-26,2.6,2.6,5,2.2],[22,-23,3,2.2,-15,1.6],[6,-15,2.6,3,10,1.5],[13,-17,3,2.6,-8,2.4],[20,-15,2.6,2.6,12,2],[26,-13,2.2,3,0,1.4],[9,-7,3,2.2,14,1.6],[17,-7,3,2.4,-10,1.9],[23,-4,2.4,2,-20,1.4],[12,1,3,2,6,1.2]])rooms([[box(x,z,w,d,t),h]],{thick:.75,rag:1,step:.9})
    const y=G(15,-12);portal([9.6,-10.6],[17.4,-12.6],y+1.8,1.3,2,[y+2.2,y+5,y+5.5,y+4.3,y+3.6,y+1.6],{thick:1.2,ink:PALE,low:y-1,wide:.35});fallen(260,()=>{const a=roll()*6.283,r=Math.sqrt(roll());return M(14+Math.cos(a)*17*r,-14+Math.sin(a)*20*r)},{size:[.2,.75]})
  })
  named(['Reception hall of the sultans','Empfangssaal der Sultane'],['After a siege of more than a year the castle surrendered in 1189 to Saladin. His family built this palace between about 1190 and 1212: a court with a high pointed arch on either side, each between two small ones. The holes in the outer wall held beams.','Nach einer Belagerung von mehr als einem Jahr ergab sich die Burg 1189 Saladin. Seine Familie baute zwischen etwa 1190 und 1212 diesen Palast: einen Hof mit einem hohen Spitzbogen auf jeder Seite, jeweils zwischen zwei kleinen. In den Löchern der Außenmauer steckten Balken.'],()=>{
    // u runs along the court, v across it.
    const o=[3,-52],P=(u,v)=>[o[0]+u*.78-v*.62,o[1]+u*.62+v*.78],y=7.95,floor=turn(MM([P(-1,-11.5),P(-1,11.5),P(13,11.5),P(13,-11.5)]));made(()=>k.solid(floor,2,y,{top:['#ded3b9',PAVING]}))
    for(const s of [-1,1]){
      const a=s>0?P(.2,4.4*s):P(12.6,4.4*s),b=s>0?P(12.6,4.4*s):P(.2,4.4*s),f=F(b,a),l=f.long,arch=(m,w,h)=>[[m-w/2,y-.3],[m-w/2,y+h-w*.866],...point(m,w/2,y+h-w*.866,y+h).slice(1,-1),[m+w/2,y+h-w*.866],[m+w/2,y-.3]],far=s>0
      made(()=>k.plate(f.frame(l/2,-.55),[[-l/2,y-.3],...arch(-4.3,1.7,3.4),...arch(0,4,5.2),...arch(4.3,1.7,3.4),[l/2,y-.3],[l/2,y+(far?3.2:5)],[4,y+(far?4.4:5.8)],[2,y+6.4],[-1.6,y+6.7],[-4,y+6],[-l/2,y+4.8]],[],1.1));wedges(f,l/2,y,4,5.2,{wide:.5,legs:false});for(const m of [-4.3,4.3])wedges(f,l/2+m,y,1.7,3.4,{wide:.32,legs:false})
      loose(PALE,ASHLAR,()=>{for(const m of [-5.6,-2.7,2.7,5.6]){block(f,l/2+m-.32,l/2+m+.32,y,y+3.1,.32);block(f,l/2+m-.42,l/2+m+.42,y,y+.35,.44);block(f,l/2+m-.42,l/2+m+.42,y+3,y+3.25,.42)}})
      // Vaulted bay behind the high arch, rooms beside it, all with broken backs.
      hall(f.at(l/2,-1),f.at(l/2,-6.6),5.6,{y,high:far?6.1:6.7,crown:5.2,spring:1.75,inner:.715,ink:'#c4ab7e',rough:.8});for(const m of [-4.4,4.4])made(()=>{const q=R(f,l/2+m-1.7,l/2+m+1.7,-6.4,-1);wall(q,y+(far?3.6:4.8),{rag:.8,step:1,inner:[grow(turn(q),-.8)],foot:y-1})},'#c4ab7e',RUBBLE)
      const g=face(f.at(l,-6.9),f.at(0,-6.9));made(()=>line(g.at(0,-.4),g.at(g.long,-.4),1,(x,z)=>y+(far?3.6:5.6),{rag:1,step:1.2,foot:1.6}),STONE);loose('#40352a',PLAIN,()=>{for(let i=0;i<9;i++){const v=1+roll()*(g.long-2),q=y+1+roll()*2.2;block(g,v,v+.3,q,q+.3,.13)}})
    }
    const e=portal(P(12.9,4.6),P(12.9,-4.6),y,1.7,3.1,[y+4,y+4.1,y+4,y+4.1,y+4],{thick:.9,wide:.35});for(const [u,v] of [[4,0],[9.5,.8]]){const [x,z]=M(...P(u,v));loose('#4b463d',PLAIN,()=>k.lid(round(x,z,.6,12),y+.05))}
    fallen(24,()=>M(...P(roll()*12,(roll()<.5?-1:1)*(5+roll()*7))),{size:[.2,.6]})
  })
  named(['Vaulted corridor and lower halls','Gewölbter Gang und untere Säle'],['A corridor with a pointed vault, broken open in places, leads down along the western side between small chambers. It belongs to the palace of the crusaders, which later rulers went on using.','Ein Gang mit spitzem Gewölbe, stellenweise aufgebrochen, führt an der Westseite zwischen kleinen Kammern hinab. Er gehört zum Palast der Kreuzfahrer, den spätere Herrscher weiter nutzten.'],()=>{
    const A=[1.6,30],B=[13.4,57],f=F(A,B),l=f.long,y=v=>6-v*.085;for(const [a,b] of [[0,8.6],[10.4,15.6],[18.4,l]])hall(f.at(a),f.at(b),4.6,{y:y((a+b)/2),high:3.9,crown:3.1,spring:1.5,inner:.6,rough:.35});made(()=>{for(const o of [-1.9,1.9])line(f.at(0,o),f.at(l,o),.9,(x,z)=>y(Math.hypot(x-f.at(0)[0],z-f.at(0)[1]))+2.4,{rag:.7,step:1.2,foot:1})});made(()=>{for(const v of [9.3,17])k.solid(R(f,v,v+.7,-2,2),y(v)+2.9,y(v)+3.7)},PALE)
    // Chambers between the corridor and the outer wall, those behind the church.
    for(let i=0;i<6;i++){const v=1.6+i*4.6;rooms([[R(f,v,v+4.2,2.7,7.6+roll()*2.6),1.4+roll()*2.2]],{thick:.8,rag:.8,step:1.1})}for(const [a,b,o] of [[4,8.4,7.6],[12,18.6,9],[21,25,7]])rooms([[R(f,a,b,-o,-2.8),1.2+roll()*1.6]],{thick:.8,rag:.9,step:1.1})
    const q=G(20,18);for(const [x,z,w,d,h] of [[13,14,2.8,4,2.2],[20,16,3,4,3],[13,22,3,2.6,1.6],[21,26,3.2,3,2.6],[22,36,3.6,3,1.6],[32,34,2.6,3.6,2.4],[30,45,3,2.6,1.4],[40,42,2.6,3,1.6],[38,54,3,2.4,1.4],[26,60,3,2.4,1.6],[19,49,2.6,2.6,1.8]])rooms([[turn(MM([[x-w,z-d],[x+w,z-d+.6],[x+w-.4,z+d],[x-w-.2,z+d-.5]])),h]],{thick:.85,rag:1,step:1})
    hall(M(24,3),M(24.6,11),5.4,{y:q+.2,high:4.2,crown:3.2,spring:.9,rough:.9});hall(M(30,2.6),M(30.6,10.4),4,{y:q+.2,high:3.7,crown:2.9,spring:.9,rough:.9});fallen(150,()=>M(6+roll()*40,12+roll()*52),{size:[.2,.7]})
  })
  named(['Western walls','Westmauern'],['Towards the valley the castle shows a wall of ten metres and more, first of the crusaders, then largely rebuilt by the Mamluks. Its towers have bands with inscriptions. The long bastion in the north-west and the small round tower break its line.','Zum Tal hin zeigt die Burg eine Mauer von zehn Metern und mehr, zuerst von den Kreuzfahrern, dann zum großen Teil von den Mamluken neu gebaut. Ihre Türme tragen Bänder mit Inschriften. Die lange Bastion im Nordwesten und der kleine Rundturm gliedern sie.'],()=>{
    bank([[-26,-22],[-21,0],[-20,25]],-3.6,{thick:3.4});bank([[-20,34],[-13,52],[-9,59],[0,71]],-7.4,{thick:3.3});bank([[-11,-61],[0,-72],[3,-81]],-6.4,{thick:4.0});bank([[3,-81],[13,-83],[22,-75],[28,-72]],-6.6,{thick:3.3,n:.2})
    // North-western bastion with the vaults that were in it.
    const r=MM([[-31,-20],[-27,-38],[-21,-55],[-17,-62],[-11,-61],[-10,-57],[-15,-42],[-19,-28],[-20,-18]]),y=7.6,S=sides(r);mass(r,-9,y,{ink:'#c8ad7e',high:.6,rag:.6,thick:1.4,top:WALK,openings:[[M(-30,-29),2.6,'rect',.24,1.8,1,'dark'],[M(-24,-47),2.6,'rect',.24,1.8,1,'dark']]});for(const f of S)if(f.long>6&&f.n[0]<.3)boss(f,-3.6,7.2,.7,[[f.long/2-1.6,f.long/2+1.6,2.2,4.8]])
    loose('#dcc89c',PLAIN,()=>{for(const f of S.slice(0,8))if(f.long>8&&f.n[0]<-.5)block(f,.2,f.long-.2,5.2,5.9,.16)});rooms([[MM([[-25,-43],[-20,-55],[-15.6,-53],[-20,-41]]),3.2,y],[MM([[-28.6,-22],[-27,-31],[-21.6,-30],[-22.6,-21]]),1.6,y]],{thick:1,rag:1.2,step:1.1});loose('#2e271d',PLAIN,()=>k.lid(round(...M(-17,-38),1.1,16),y+.05));made(()=>{const q=round(...M(-17,-38),1.7,16);wall(q,y+.7,{rag:.15,step:.7,inner:[grow(q,-.55)],foot:y-.4})},PALE)
    const t=round(...M(-19.8,29.6),4.6,24);mass(t,-10,8.4,{ink:'#c4a878',high:.7,rag:.6,thick:1.2,top:WALK});for(const f of sides(t))if(f.n[0]<.2)loose('#dcc89c',PLAIN,()=>block(f,0,f.long,5.8,6.4,.07));slits(sides(t).reduce((a,b)=>b.n[0]<a.n[0]?b:a),2.6,[.6],1.8,.2)
    portal([-9,-34],[-3,-35.6],G(-6,-34),1.9,3,[10.8,12,12.4,11.6,10],{thick:1.2,wide:.35})
    rail(MM([[-16.6,-14],[-16.8,0],[-15.8,20]]));rail(MM([[-15.6,38],[-9.4,50],[-5,57]]))
  })
  named(['North-eastern wall','Nordostmauer'],['The gentlest approach leads to the northern end, and there little of the wall is left above the ground. A path runs along its top.','Am nördlichen Ende ist der Anstieg am sanftesten, und dort steht von der Mauer über dem Boden nur noch wenig. Auf ihrer Krone verläuft ein Weg.'],()=>{
    bank([[54,-20],[45,-28],[38,-39],[33,-55],[28,-72]],-1.6,{thick:3.3,n:.25});made(()=>{const y=1.2;k.solid(turn(MM([[40,-43],[47,-46],[52,-38],[44,-33]])),-6,y,{top:WALK});wall(turn(MM([[40,-43],[47,-46],[52,-38],[44,-33]])),3.2,{rag:.9,step:1.3,inner:[grow(turn(MM([[40,-43],[47,-46],[52,-38],[44,-33]])),-1.1)],foot:0})},'#c1a87c',RUBBLE)
    made(()=>L([40,-58],[34,-74],1.3,up(1.8),{rag:.9}),'#c1a87c',RUBBLE);rail(MM([[50,-20],[42,-28.6],[35,-40],[30,-56],[25.6,-69]]));fallen(60,()=>M(4+roll()*24,-78+roll()*26),{size:[.2,.6]})
  })
  named(['South-western tower','Südwestturm'],['The largest tower guards the corner above the valley. A steep stone slope strengthens its foot, so that no ladder and no ram could come close. Behind it lay a large public building of the Mamluks.','Der größte Turm sichert die Ecke über dem Tal. Eine steile Böschung aus Stein verstärkt seinen Fuß, damit weder Leiter noch Rammbock herankamen. Dahinter lag ein großer öffentlicher Bau der Mamluken.'],()=>{
    const Q=MM([[0,71],[-6,89],[15,93.6],[17,75.6]]),y=5.6,r=turn(Q),S=sides(r);mass(r,-20,y,{ink:'#cdb083',high:1.1,rag:.8,thick:1.6,top:WALK,openings:[[M(-3.4,81),0,'rect',.3,2,1.2,'dark'],[M(4,91.4),0,'rect',.3,2,1.2,'dark'],[M(10,92.6),0,'rect',.3,2,1.2,'dark']]})
    for(const f of S)if(f.long>15&&(f.n[1]>.5||f.n[0]<-.5))boss(f,-9.4,y-.2,.75,[[3,f.long-3,-.4,2.4]])
    // The battered foot on the two outer sides.
    const [a,b,e]=[[0,71],[-6,89],[15,93.6]].map(p=>M(...p)),[a1,b1,e1]=[[-4,71.6],[-19.6,97.4],[17,98.6]].map(p=>M(...p));loose('#d6bd90',ASHLAR,()=>{const t=-7.4,q=(p,s)=>[p[0],s,p[1]];for(const [u,v,u1,v1] of [[a,b,a1,b1],[b,e,b1,e1]]){const n=8,m=(p,o,i)=>[p[0]+(o[0]-p[0])*i/n,p[1]+(o[1]-p[1])*i/n];for(let i=0;i<n;i++){const h=t-10*i/n,h1=t-10*(i+1)/n;k.quad(q(m(u,u1,i+1),h1),q(m(v,v1,i+1),h1),q(m(v,v1,i),h),q(m(u,u1,i),h))}}})
    rooms([[MM([[3,75],[1,86],[9,87.6],[11,77]]),2.2,y]],{thick:1.1,rag:1.1,step:1.2});fallen(30,()=>M(roll()*13,76+roll()*14),{size:[.2,.6],y})
    // Halls with new flat roofs, cut from the shadows in the satellite picture.
    for(const [q,h] of [[[[18,84],[19,92.4],[28.4,91.4],[26.6,83.4]],3.4],[[[33,79],[44,73.4],[50,79.6],[40,86.4]],3.8]]){const f=turn(MM(q));made(()=>k.solid(f,-6,h,{top:['#e0d2ad',PAVING],openings:[[sides(f)[0].at(sides(f)[0].long/2),-.6,'segment',1.6,2.6,1,'dark']]}))}
    bank([[15,93.4],[32,91],[45,87],[56,79],[63,68],[68,50]],-8.6,{thick:3.3,n:.2});bank([[44,62.5],[48,58],[50,47],[54,34]],-1.2,{thick:3.3,n:.2});bank([[17,76],[30,73],[40,67]],-.6,{thick:3.3,n:.2});made(()=>L([68,50],[60,44.6],1.5,up(2.2),{rag:.8}));for(const [x,z,w,d] of [[55,60,3,2.6],[51,69,3,3],[59,52,2.6,2]])rooms([[turn(MM([[x-w,z-d],[x+w,z-d+1],[x+w-1,z+d],[x-w-.4,z+d-.6]])),1.6]],{thick:.8,rag:.9,step:1})
  })
  // Road, turning place with cars, paths.
  path(MM([[44,-112],[44,-98],[47,-84],[52,-72],[58,-60],[64,-50],[70,-41],[77,-33],[84,-24],[87,-14],[86,-4],[80,4],[72,9]]),5,{ink:'#9a968d'});loose('#cfc3a8',EARTH,()=>{const g=(x,z)=>{const [a,b]=M(x,z);return [a,ground(a,b)+.12,b]};for(let i=0;i<8;i++)for(let j=0;j<6;j++){const x=64.4+j*2,z=4+i*4.6;k.quad(g(x,z+4.6),g(x+2,z+4.6),g(x+2,z),g(x,z))}})
  path(MM([[70,28],[71,36],[62,39.4],[56,46],[53,56],[46,65],[41,64],[36,62],[24,66]]),2.4,{ink:'#d8ccb0'});path(MM([[50,-6],[40,-16],[36,-26],[31,-38],[24,-52],[14,-66],[2,-60],[-6,-46],[-10,-30],[-12,-10],[-12,14],[-10,32],[-3,48],[6,64]]),2.4,{ink:'#d8ccb0'});path(MM([[50,-6],[42,6],[30,12],[16,11],[4,8],[-6,0],[-11,-10]]),2.2,{ink:'#d8ccb0'})
  for(const [x,z,ink] of [[68,26,'#e8e6e0'],[70,34,'#45566a']]){const [a,b]=M(x,z),y=ground(a,b);loose(ink,PLAIN,()=>k.solid(turn([[a-2.1,b-.85],[a-2.1,b+.85],[a+2.1,b+.85],[a+2.1,b-.85]]),y+.35,y+.95));loose('#2c3238',PLAIN,()=>k.solid(turn([[a-1.2,b-.75],[a-1.2,b+.75],[a+.9,b+.75],[a+.9,b-.75]]),y+.95,y+1.5));loose('#222',PLAIN,()=>{for(const [u,v] of [[-1.3,.75],[1.3,.75],[-1.3,-.75],[1.3,-.75]])k.solid(turn([[a+u-.33,b+v-.12],[a+u-.33,b+v+.12],[a+u+.33,b+v+.12],[a+u+.33,b+v-.12]]),y+.02,y+.6)})}
  for(const [x,z] of [[50,-7],[52,-9],[44,20],[41,19],[8,-49],[9,-50],[24,-54],[-12,-6],[-11,-8],[-12,16],[-3,47],[66,10],[67,12],[58,18],[33,-34],[7,66],[5,83],[-8,-40]])person(...M(x,z),roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0','#2f3136','#c9824a'][Math.floor(roll()*5)]})
  // Rocks, stones and low scrub on the bare hill.
  for(let i=0;i<2100;i++){const a=roll()*6.283,r=40+roll()**1.3*200,x=5+Math.cos(a)*r,z=Math.sin(a)*r*1.15;if(inside(x,z)||(x>52&&x<78&&z>-30&&z<44)||Math.min(apart(UPPER,x,z),apart(LOWER,x,z),apart(TOWER,x,z))<4)continue;if(i%3)tree(x,z,{h:.8+roll()*.9,kind:'bush',ink:['#8c8560','#7d7a55','#99906a'][i%3]});else rock(x,z,.5+roll()**2*1.6,['#cfc1a0','#bdae8c','#ddd0b2'][Math.floor(roll()*3)],.1+roll()*.6)}
  for(let i=0;i<120;i++){const [x,z]=M(-16+roll()*64,-70+roll()*134);if(within(UPPER,x,z))tree(x,z,{h:.5+roll()*.6,kind:'bush',ink:['#8c8a5c','#7f8152','#a39a6c'][i%3]})}
  for(const [x,z,h] of [[59,48,4.4],[62,54,3.6],[34,38,2.6],[36,40,2.2]])tree(...M(x,z),{h,ink:'#5f7046'})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-900,clear:(x,z)=>within(UPPER,x,z)||within(LOWER,x,z)||Math.min(apart(UPPER,x,z),apart(LOWER,x,z),apart(TOWER,x,z))<16,tree,trees:10,ground:'#cbbd9d',street:'#9a968d',walls:['#d8c8a4','#cdbb94','#e0d4b8'],roofs:[['#cfc3a8',PLAIN]],flat:[['#cfc3a8',PLAIN],['#bfb296',PLAIN]]})
}

export const castle={
  id:'montreal',name:['Montreal (Shobak)','Montreal (Schobak)'],place:['Shobak, Jordan','Schobak, Jordanien'],spot:[35.5608,30.5315],zero:1360,dem:'montreal',usual:2020,seed:115,reach:430,
  soil:{uGrass:'#b7a67e',uDry:'#cdb890',uSoil:'#c3aa80',uRock:'#cdbf9f',uTree:'#8c8560'},sun:[128,38],air:['#4a8bd8','#e9e3d3'],haze:.0001,
  stages:[[2020,['About 2020','Um 2020'],['The ruin as photographs of the years 2010 to 2020 and a satellite picture show it.','Die Ruine, wie Fotografien der Jahre 2010 bis 2020 und ein Satellitenbild sie zeigen.']]],
  home:[[6,2,4],118,20,196],cover:[[8,2,4],116,14,168],mini:{view:[[4,2,4],118,34,290],foot:-14},table:[5,4,112,118],
  sights:[
    [['From the road','Von der Straße'],[52,6,4],128,4,52],[['Entrance tower','Torturm'],[61,4,-14],76,2,40],[['Church of Saint Mary','Marienkirche'],[34,9,19],150,16,34],[['Reception hall','Empfangssaal'],[-2,10,-48],306,30,34],[['Vaulted corridor','Gewölbter Gang'],[-3,6,42],196,38,48],[['Summit','Gipfel'],[5,13,-15],110,20,52],[['South-western tower','Südwestturm'],[-4,-2,80],222,6,70],[['Western walls','Westmauern'],[-26,2,-10],274,8,110],[['From above','Von oben'],[6,4,2],180,62,190]
  ],
  cuts:[],
  story:[['Montreal, the royal mountain, was the first castle of the crusaders beyond the Jordan. King Baldwin I had it built in 1115 on a cone of limestone above the road from Damascus to Egypt and Mecca. A stepped tunnel led deep down to a spring. In 1142 Kerak became the seat of the lord of the land; Raynald of Châtillon later ruled both and attacked the caravans. Saladin besieged Montreal for more than a year until it surrendered in the spring of 1189. His successors built a palace here, and Mamluk sultans renewed the towers after 1290. Until the last century a village lived within the walls. Archaeologists from Florence have studied the castle since the 1980s.','Montreal, der königliche Berg, war die erste Burg der Kreuzfahrer jenseits des Jordans. König Balduin I. ließ sie 1115 auf einem Kegel aus Kalkstein über der Straße von Damaskus nach Ägypten und Mekka bauen. Ein Tunnel mit Stufen führte tief hinab zu einer Quelle. 1142 wurde Kerak Sitz des Herrn des Landes; Rainald von Châtillon herrschte später über beide und überfiel die Karawanen. Saladin belagerte Montreal mehr als ein Jahr, bis es sich im Frühjahr 1189 ergab. Seine Nachfolger bauten hier einen Palast, und mamlukische Sultane erneuerten die Türme nach 1290. Bis ins vorige Jahrhundert lebte ein Dorf in den Mauern. Archäologen aus Florenz erforschen die Burg seit den 1980er Jahren.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['No measured plan was at hand. The outline, the towers and the larger walls were read from a satellite picture and are good to about three metres. The gates, the church, the reception hall and the corridor follow photographs; their exact places and heights are estimates. The small ruined rooms on the hill are placed freely where the picture shows rubble. The tunnel to the spring, the prison and most vaults below ground are not drawn. Signs in the bands of inscriptions are only hinted at and cannot be read.','Ein vermessener Plan lag nicht vor. Umriss, Türme und größere Mauern wurden aus einem Satellitenbild abgelesen und stimmen auf etwa drei Meter. Tore, Kirche, Empfangssaal und Gang folgen Fotografien; ihre genaue Lage und Höhe sind geschätzt. Die kleinen verfallenen Räume auf dem Berg sind frei verteilt, wo das Bild Schutt zeigt. Der Tunnel zur Quelle, das Gefängnis und die meisten Gewölbe unter der Erde sind nicht gezeichnet. Die Zeichen in den Schriftbändern sind nur angedeutet und nicht lesbar.'],
  sources:[['University of Florence: Shobak Castle','https://shobak.unifi.it/'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/30.5315/35.5608'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Shobak_Castle']],
  land,build
}
