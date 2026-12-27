import {ASHLAR,EARTH,frame,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/kerak.js'

// Kerak on its ridge south of the town. Walls after our plan of the castle and OpenStreetMap (ODbL), rooms of the upper ward after the
// board at the entrance; heights read from a photograph of the eastern side. Level 0 is the ward beside the keep.
const town=flat(townOf(around))
const UP=[[-35.4,130.5],[-.3,139.6],[11.2,122.6],[16.7,94.1],[24.9,86.8],[37,40.5],[49,26.5],[52.7,7.6],[77.7,-23.6],[100.6,-48.2],[113.3,-56.1],[99.1,-69.6],[79,-93.1],[47.7,-98.5],[15,-112],[-7,-125],[-9.4,-131.9],[-26.4,-143.5],[-30.6,-106],[-17.5,-89.2],[-14.7,-72.7],[-15.5,4.5],[-19.5,25],[-24.1,55]]
const LOW=[[-35.4,130.5],[-38,134],[-59.8,133],[-83.8,131.5],[-83.8,119.1],[-78,77.7],[-72.8,70.8],[-73.3,55.4],[-67.5,48.5],[-62,3.1],[-57.3,-42.2],[-50.5,-43.2],[-40.3,-98.4],[-30.6,-106],[-17.5,-89.2],[-14.7,-72.7],[-15.5,4.5],[-19.5,25],[-24.1,55]]
const DITCH=[[-34,-150],[4,-147],[4.5,-143],[47,-116],[88.3,-95],[120,-66],[138,-80],[102.2,-106],[60,-127],[6.3,-157],[-34,-166]]
// Foot of the paved slope in the east, and the road along it.
const FOOT=[[-34,139],[-14,150],[8,151],[32,124],[45,82],[55,42],[70,18],[92,-8],[122,-44]],HEAD=[[-33,131],[-14,137],[-.3,141],[12.4,123.2],[25.8,88],[38.4,41.6],[53,9],[79,-23],[108,-50]],DEEP=[-30,-44,-46,-46,-44,-38,-32,-28,-24],HIGH=[-13,-13,-13,-10,-8.4,-8.4,-6,-4,-3.4]
const SLOPE=[...HEAD,...[...FOOT].reverse()]
const up=(x,z)=>12*Math.max(0,Math.min(1,(24-z)/95)),low=(x,z)=>-15+6*Math.max(0,Math.min(1,(24-z)/60))
// The corner bastion in the north-west and the outer line of the northern front; bare rock lies between it and the ditch.
const SPUR=[[-30.6,-106],[-26.4,-143.5],[-9.4,-131.9],[-7,-125],[-13.6,-104]],FRONT=[[-7,-125],[15,-112],[47.7,-98.5],[79,-93.1],[99.1,-69.6],[113.3,-56.1]]
const BANK=[[-9.4,-131.9],[4.5,-143],[47,-116],[88.3,-95],[120,-66],[113.3,-56.1],[99.1,-69.6],[79,-93.1],[47.7,-98.5],[15,-112],[-7,-125]]
const front=(x,z)=>Math.min(...FRONT.slice(1).map((b,i)=>{const a=FRONT[i],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)}))
export function land(x,z,natural){
  // Below the keep the land lies lower, or it would come through its walls.
  if(within(SPUR,x,z))return -26
  if(within(BANK,x,z))return -3.4-front(x,z)*.2
  if(within(UP,x,z)&&front(x,z)<8)return -5
  if(within(UP,x,z))return z>119+(x+27)*.3?-15:up(x,z)-(apart(UP,x,z)<4&&x>-12?3:0)
  if(within(LOW,x,z))return low(x,z)-(apart(LOW,x,z)<4?3:0)
  if(within(DITCH,x,z))return -8-Math.max(0,-x-6)*.3-Math.max(0,x-98)*.28
  const e=apart(SLOPE,x,z)
  if(within(SLOPE,x,z))return -47+Math.max(0,Math.min(20,(40-z)*.16))-2
  const d=Math.min(apart(UP,x,z),apart(LOW,x,z)),n=natural
  if(x>-34&&z>-62&&d<110&&(x>20||z>130)){const t=Math.max(0,Math.min(1,(e-4)/80)),b=Math.max(-46,Math.min(-24,-46+(110-z)*.135));return (x<20&&z>138?Math.max(b,-41):b)*(1-t)+n*t}
  if(z<-60&&x>-30&&(z<-90||x>118)){const g=apart(DITCH,x,z);return Math.min(Math.max(n,1-Math.max(0,x-60)*.03),3.4+Math.max(0,g-14)*.16)}
  const t=Math.min(1,d/46);return (low(x,z)-11-d*.5)*(1-t)+Math.min(n,-20)*t
}

export function build(k,ground){
  const OCHRE='#c8ab7c',PALE='#dccba8',GREY='#ad9c7e',c=crusader(k,ground,{stone:OCHRE,trim:'#dac394',roof:'#bfae8a',}),{u,named,made,loose,block,wall,line,breast,mass,wedges,hole,R,sides,on,slits,fallen,person,tree,rock,roll,chance,rooms}=c,TOP=['#b7a987',EARTH]
  const patch=(f,y0,y1,ink,out=.04)=>{const n=Math.max(2,Math.round(f.long/1.6)),e=(y,h,s)=>Array.from({length:n+1},(_,i)=>[f.long*(i/n-.5)*.99,y+h*chance(f.at(i)[0],i,s)]);loose(ink,ASHLAR,()=>k.plate(f.frame(f.long/2,out/2),[...e(y0,(y1-y0)*.12,1),...e(y1-(y1-y0)*.16,(y1-y0)*.14,2).reverse()],[],out))}

  named(['Keep','Wohnturm'],['The keep closes the southern end, where the ridge goes on and attackers could set up their machines. It is generally held to be the work begun by the Mamluk sultan Baybars after he took Kerak in 1263, with a wall more than five metres thick towards the enemy. Behind it lie vaulted rooms on several floors that open to the ward through high arches.','Der Wohnturm schließt das südliche Ende ab, wo der Bergrücken weitergeht und Angreifer ihre Maschinen aufstellen konnten. Er gilt als das Werk, das der Mamlukensultan Baibars nach der Einnahme Keraks 1263 begann, mit einer über fünf Meter starken Mauer zum Feind hin. Dahinter liegen gewölbte Räume auf mehreren Stockwerken, die sich mit hohen Bögen zum Hof öffnen.'],()=>{
    const S=face([-34.6,129.4],[-.9,139.6]),E=face([-.9,139.6],[11.4,122.4]),N=face([8.6,118.6],[-27.4,112.6]),W=face([-27.4,112.6],[-34.6,129.4])
    made(()=>{line(S.at(0,-2.8),S.at(S.long,-2.8),5.6,[[-34,128,12.4],[-26,130,14.4],[-14,133,15],[-6,135,14],[-1,138,15.6]],{rag:.7,step:1.5,foot:-15});line(E.at(.4,-2),E.at(E.long,-2),4,[[-1,138,15.4],[5,131,14.6],[11,122,12.6]],{rag:.6,step:1.3,foot:-15})})
    // Rooms inside, with a flat broken roof.
    made(()=>k.solid(turn([S.at(1,-4.6),S.at(S.long-3,-4.6),E.at(E.long-1,-3),N.at(.4,-3),N.at(N.long-.4,-3)]),-15.5,9.4,{top:TOP}),GREY,RUBBLE)
    // The side to the ward: tall arches, and small windows above each other.
    const n=(v,y,w,h,d=2.6)=>[N.at(v),y,'pointed',w,h,d],list=[n(5,.05,1.2,2.2),n(9.4,.05,1.2,2.2),n(14.4,.05,1.1,2.4),n(14.4,4.4,1.1,2.6),n(14.4,8.8,1.1,2.2),n(22.6,.05,2.2,4.6,3),n(23.4,6,1.4,2.6),n(28.4,5.8,2.8,6.2,3.4),n(32.6,.05,1.6,2.8)]
    made(()=>{k.solid(R(N,3,N.long,-3.2,0),-4,12.6,{openings:list.filter(o=>N.at(3)[0]>o[0][0]-.1),top:TOP});k.solid(R(N,0,N.long*.22+4,-3,.6),-4,4.4,{openings:[[N.at(4,.6),.05,'pointed',1.2,2.2,2],[N.at(8.4,.6),.05,'pointed',1.2,2.2,2]],top:TOP})})
    made(()=>{line(N.at(3,-1.5),N.at(17,-1.5),3,(x)=>x>-3?11.6+(x-8)*-.2:13.8,{rag:.7,step:1.1,foot:9});line(N.at(17,-1.5),N.at(N.long,-1.5),3,14,{rag:.6,step:1.3,foot:12});line(W.at(0,-1.4),W.at(W.long,-1.4),2.8,[[-28,114,13.6],[-34,128,10.6]],{rag:.8,step:1.2,foot:-14})})
    made(()=>k.solid(R(N,17.4,26,-.2,1.5),-3,12.7));for(const [v,y,w,h] of [[22.6,.05,2.2,4.6],[28.4,5.8,2.8,6.2]])if(v>26)wedges(N,v,y,w,h,{wide:.4,n:5})
    slits(S,2,[6,13,20,27],1.4);slits(S,8,[9,16.5,24],1.4);slits(E,3,[6,14],1.4);patch(S,-17,9,'#bb9c6c');patch(E,-17,8,'#bd9f70')
    u({ink:'#cdb78e',kind:ASHLAR},()=>{const t=Math.atan2(33,10)*57.2958;k.vault(frame(-13,125.4,t),26,7,.1,2.2,5);k.vault(frame(-13,125.4,t),26,7,5.6,7,9.2,{groin:true,ribs:4})})
    // Lower eastern part of the keep.
    const P=turn([[11.4,122.4],[16.9,95.6],[9.6,96.6],[4.6,117.6]]);mass(P,-13,7.4,{left:[[14,96,9],[13,104,11.2],[11,116,9.6],[7,117,8.6],[10,97,8.4]],rag:.9,openings:[[[8,102],.05,'pointed',1.8,3,2],[[6,110],.05,'pointed',1.8,3,2]],top:TOP});patch(face([11.4,122.4],[16.9,95.6]),-10,6,'#bd9f70')
  })
  named(['Glacis','Glacis'],['The slope below the eastern wall was paved with smooth stones. Nobody could climb it, and stones dropped from the wall rolled down on attackers with full force. Much of the paving has been renewed.','Der Hang unter der Ostmauer wurde mit glatten Steinen gepflastert. Niemand konnte ihn erklimmen, und von der Mauer geworfene Steine rollten mit voller Wucht auf die Angreifer. Vieles vom Pflaster ist erneuert.'],()=>{
    const p=(i,t,s)=>{const a=[0,1].map(e=>HEAD[i][e]+(HEAD[i+1][e]-HEAD[i][e])*t),b=[0,1].map(e=>FOOT[i][e]+(FOOT[i+1][e]-FOOT[i][e])*t),y=HIGH[i]+(HIGH[i+1]-HIGH[i])*t,q=DEEP[i]+(DEEP[i+1]-DEEP[i])*t;return [a[0]+(b[0]-a[0])*s,y+(q-y)*s**.92,a[1]+(b[1]-a[1])*s]}
    const N=6;for(let i=0;i<HEAD.length-1;i++)for(let j=0;j<N;j++)for(let r=0;r<5;r++)loose(i<1?'#b19f80':i>1&&i<4&&r<3?'#d3c4a2':'#cdbd9a',i<1?PLAIN:RUBBLE,()=>k.quad(p(i,j/N,(r+1)/5),p(i,(j+1)/N,(r+1)/5),p(i,(j+1)/N,r/5),p(i,j/N,r/5)))
    for(const [i,t] of [[0,0],[HEAD.length-2,1]])for(let r=0;r<5;r++){const a=p(i,t,r/5),b=p(i,t,(r+1)/5),q=[a,b,[b[0],-52,b[2]],[a[0],-52,a[2]]];loose('#b19f80',RUBBLE,()=>k.quad(...i?q.reverse():q))}
    for(let n=0;n<70;n++){const i=1+Math.floor(roll()*7),t=roll()*.8,s=.04+roll()*.7,w=.08+roll()*.2,h=.05+roll()*.16,o=([x,y,z])=>[x+.05,y+.1,z],q=Array.from({length:9},(_,e)=>{const a=e/9*6.283,m=.6+roll()*.4;return o(p(i,Math.max(0,Math.min(1,t+w/2+Math.cos(a)*w*m)),Math.max(.01,Math.min(.98,s+h/2+Math.sin(a)*h*m))))});loose(['#dccfb1','#c2b08a','#d8caaa','#bba981'][n%4],RUBBLE,()=>k.polygon(q.reverse()))}
    // Ribs of masonry down the slope and terrace walls in the northern half.
    made(()=>{for(const [i,t] of [[2,.7],[4,.1],[5,.05]])for(let r=0;r<8;r++){const a=p(i,t,r/8),b=p(i,t,(r+1)/8);k.beam([a[0],a[1],a[2]],[b[0],b[1],b[2]],.7,.5)}},GREY,RUBBLE)
    const T=(s,h,i0=5,w=1.4)=>{for(let i=i0;i<HEAD.length-1;i++)for(let j=0;j<2;j++){const a=p(i,j/2,s),b=p(i,(j+1)/2,s);made(()=>line([a[0],a[2]],[b[0],b[2]],w,Math.max(a[1],b[1])+h,{rag:.15,step:3,foot:Math.min(a[1],b[1])-4}),GREY,RUBBLE)}};T(.3,1.6);T(.62,1.4,6);
    for(let i=0;i<150;i++){const j=1+Math.floor(roll()*7),[x,y,z]=p(j,roll(),.05+roll()*.9);tree(x,z,{h:.4+roll()*.9,kind:'bush',ink:['#8d9152','#77824a','#a39d61'][i%3],y})}
  })
  named(['Eastern wall and towers','Ostmauer und Türme'],['The crusaders built this wall soon after 1142 from rough black and yellow stones; later masters repaired it with better blocks. Square towers stand out from it far down the slope.','Die Kreuzfahrer bauten diese Mauer bald nach 1142 aus groben Steinen; spätere Herren besserten sie mit besseren Blöcken aus. Viereckige Türme treten weit auf den Hang hinaus.'],()=>{
    const P=[[16.6,95],[24.2,86.6],[36.2,40.4],[48.2,26.4],[51.8,7.6],[77,-24],[100,-48.6]],top=(x,z)=>z>38?.5:z>20?2.4:2.2+(20-z)*.13;made(()=>{for(let i=1;i<P.length;i++)line(P[i-1],P[i],2.4,top,{rag:.28,step:2,foot:-14})},GREY,RUBBLE)
    for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]).part(0,Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),1.2);patch(f,i>3?-6:-8,i>3?4:-1.6,i%2?'#bfa273':'#b59b70');if(i>2)slits(f,i>3?2.4+i*.5:-.6,Array.from({length:Math.floor(f.long/7)},(_,j)=>4+j*7),1.2)}
    const tow=(r,y0,y,o={})=>{mass(r,y0,y,{high:.7,rag:.4,ink:o.ink||OCHRE,kind:RUBBLE,top:TOP,...o});for(const f of sides(r))if(f.n[0]>-.3)patch(f,y0+3,y-1.6,'#b99a6a')}
    tow([[25.9,95.6],[16.2,91.1],[18.3,83.7],[28.4,87.4]],-15,.8);tow([[44.8,45],[35.1,37.6],[44.2,23.6],[55.4,29.6]],-30,9.6,{openings:[[[49.6,26.6],2.4,'slit',.2,1.6,1],[[49,38],5.4,'slit',.2,1.6,1]]})
    tow([[62.6,2.6],[54.4,4.4],[56,-6.4],[66.6,-6]],-22,-1.4);tow([[86,-17],[76.4,-20.6],[82.6,-31.4],[93,-26.6]],-20,7.6)
    // Railing along the wall walk.
    loose('#5a5148',IRON,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.ceil(f.long/3);for(let j=0;j<n;j++){const a=f.at(j*f.long/n,-1.5),b=f.at((j+1)*f.long/n,-1.5),h=top(...a),g=top(...b);k.beam([a[0],h-.3,a[1]],[a[0],h+1.05,a[1]],.06);k.beam([a[0],h+1,a[1]],[b[0],g+1,b[1]],.05)}}})
  })
  named(['North-eastern tower','Nordostturm'],['The highest ruin of the castle stands at the corner towards the town. Its outer side has fallen, so that the arches of its rooms lie open.','Die höchste Ruine der Burg steht an der Ecke zur Stadt. Ihre Außenseite ist eingestürzt, sodass die Bögen ihrer Räume offen liegen.'],()=>{
    const A=[113.8,-56.6],B=[105.4,-46.4],C=[93.6,-56.6],D=[100.4,-69.4],e=face(B,A),y=6;made(()=>{k.solid(turn([A,B,C,D]),-12,7,{top:TOP});line([112.7,-55.4],[99.3,-68.2],3.2,[[113,-57,19.4],[107,-63,20.6],[100,-68,17]],{rag:1.1,step:1,foot:5});line([99.4,-67.6],[94.9,-57.2],2.6,[[100,-67,17.4],[95,-57,22]],{rag:.9,step:1,foot:5,windows:[[97.6,-62.4,8,1.4,2.6,'pointed']]});line([95,-57],[104.6,-48.4],2.8,[[95,-57,22.4],[100,-52,20],[105,-48,17.4]],{rag:1,step:1,foot:5});line([111,-58],[108.4,-54.6],2.6,[[111,-58,18.6],[108,-54,14]],{rag:.9,step:.8,foot:5})})
    // The hollow with the remains of a vault.
    const f=face([103,-52],[106.4,-60]);made(()=>{wedges(f,4.4,8.6,3,3.4,{wide:.7,n:5});k.solid(turn([[98,-60],[103,-54],[107,-59],[102,-64]]),6.5,9.4,{top:TOP})},GREY,RUBBLE);void e;void y
    slits(face(D,A),0,[4,9,14],1.5);patch(face(D,A),-8,8,'#bc9e6e')
  })
  named(['Northern front','Nordfront'],['Towards the town lies the strongest wall of the crusaders, more than 20 metres high above a ditch cut into the rock. Two long galleries with arrow slits run inside it. The rough blocks were hardly trimmed.','Zur Stadt hin liegt die stärkste Mauer der Kreuzfahrer, über 20 Meter hoch über einem in den Fels gehauenen Graben. In ihr laufen zwei lange Gänge mit Schießscharten. Die groben Blöcke wurden kaum behauen.'],()=>{
    const P=[[-7,-124.6],[15,-111.6],[47.7,-98],[79,-92],[99.1,-70.6]];for(let i=1;i<P.length;i++){const f=face(P[i],P[i-1]),t=(x,z)=>x<20?15.6:x<60?16.6:x<82?14.4:13;made(()=>k.solid(R(f,0,f.long,-6,0),-4.6,12.4,{top:TOP}));made(()=>line(f.at(0,-1.2),f.at(f.long,-1.2),2.4,t,{rag:.8,step:1.8,foot:12}));slits(f,1.4,Array.from({length:Math.floor(f.long/5.4)},(_,j)=>3+j*5.4),1.5,.2);slits(f,7.6,Array.from({length:Math.floor(f.long/7)},(_,j)=>4.6+j*7),1.3,.18);patch(f,-3,10,i%2?'#b99a69':'#c0a171')
      // Loose courses stand out a little here and there.
      for(let j=0;j<f.long/1.5;j++){const v=roll()*(f.long-1.6),y=-3+roll()*14;loose(['#b39767','#d2b988','#a58c62'][j%3],PLAIN,()=>block(f,v,v+.5+roll()*.9,y,y+.38,.09))}
      u({ink:'#c7ad80',kind:RUBBLE},()=>{const m=f.at(f.long/2,-3.2);for(const [y,s,h] of [[.3,1.8,3.4],[6.6,8,9.8]])k.vault(frame(...m,f.turn),f.long-1.4,2.6,y,s,h)})}
    for(const [x,z,t] of [[13,-113,1],[80,-92.5,1]])mass([[x-4,z-3.4],[x+4.4,z-1.4],[x+3.2,z+4],[x-5,z+2]],-6,13.4,{high:1.2,rag:.8,top:TOP});
    c.cliff([[122,-62],[99.6,-69.2],[79.6,-92.6],[47.9,-98.7],[14.8,-112.4],[-7.6,-125.4]].reverse().slice().reverse(),-3.8,-10,{ink:['#b49c72','#a58f69','#c0a87d'],rough:1.5,rows:4,lip:2});c.cliff([[-20,-164],[6.6,-155],[60,-125.6],[101.4,-105],[134,-79]].slice(),(x,z)=>Math.min(6,Math.max(ground(x+3,z-6),0))+.05,-12,{ink:['#b49c72','#a58f69','#c0a87d'],rough:1.2,rows:4,cap:'#b3a272',lip:2})
  })
  named(['Halls behind the northern front','Säle hinter der Nordfront'],['Long barrel vaults served as stables, barracks and stores. A stair leads down into them, and light falls through holes in the roof.','Lange Tonnengewölbe dienten als Ställe, Unterkünfte und Lager. Eine Treppe führt hinab, und Licht fällt durch Löcher in der Decke.'],()=>{
    const f=face([-1,-100.6],[88,-61.6]),y=12;made(()=>k.solid(R(f,2,f.long-8,0,9),4,y+2.4,{openings:[8,18,30,42,54,66,78].map((v,i)=>[f.at(v,9),y-.2+.2,'pointed',i%3?1.4:2.4,i%3?1.9:2.1,2.4]).map(o=>[f.at(((o[0][0]-f.at(0,9)[0])*f.d[0]+(o[0][1]-f.at(0,9)[1])*f.d[1]),9),...o.slice(1)]),top:TOP}),GREY,RUBBLE)
    loose('#2e2822',PLAIN,()=>{for(const v of [14,30,46,62,78]){const [x,z]=f.at(v,4.5);k.lid(turn([[x-.5,z-.5],[x+.5,z-.5],[x+.5,z+.5],[x-.5,z+.5]]),y+2.43)}});u({ink:'#c7ad80',kind:RUBBLE},()=>k.vault(frame(...f.at(f.long/2-3,4.4),f.turn-90+90),f.long-14,6.6,6.4,8.6,13.2))
    rooms([[[[27,-84],[40,-78.6],[37,-71],[24,-76.6]],2.6],[[[42,-77.6],[54,-72.8],[51.4,-66],[39.4,-70.8]],2],[[[58,-70],[75,-63],[71.6,-55],[54.8,-62]],3],[[[64,-49],[78,-43],[73,-31],[59,-37]],2.4]],{thick:1,ink:GREY})
    c.hall([80,-52],[96,-45],7.4,{y:12,high:4,crown:3.4,spring:.8});c.hall([62,-27],[74,-22],6.4,{y:11,high:3.6,crown:3,spring:.8})
  })
  named(['North-western gate','Nordwesttor'],['Today a footbridge over the ditch leads to this corner. The first gate of the crusaders was a narrow door hidden behind the corner of the wall.','Heute führt ein Steg über den Graben zu dieser Ecke. Das erste Tor der Kreuzfahrer war eine schmale Tür, die sich hinter der Mauerecke verbarg.'],()=>{
    const T=[[-30.4,-106.4],[-26.4,-143.5],[-9.4,-131.9],[-13.6,-104]];made(()=>k.solid(turn(T),-24,3.6,{top:['#cbbd9d',PAVING]}),GREY,RUBBLE);made(()=>{line([-29,-107],[-25.4,-141.6],2,(x,z)=>z<-130?9.4:6,{rag:.6,step:1.6,foot:2});line([-25.8,-142],[-10.4,-131.4],2.2,[[-26,-142,9.6],[-10,-131,8.4]],{rag:.6,step:1.4,foot:2,windows:[[-14.6,-134.6,3.65,1.9,3,'pointed']]});line([-10,-131],[-14,-105],2,[[-10,-130,8],[-14,-105,11]],{rag:.7,step:1.5,foot:2})})
    // Footbridge of green steel.
    const a=[-13.6,3.8,-135.8],b=[12,3.4,-158.6],f=face([a[0],a[2]],[b[0],b[2]]),p=(v,o,y)=>{const [x,z]=f.at(v,o);return [x,y,z]};loose('#8b8d88',IRON,()=>{k.solid(R(f,0,f.long,-1.3,1.3),3.3,3.62)});made(()=>{for(const v of [11,23])k.solid(R(f,v-.7,v+.7,-1.1,1.1),-15,3.4)});loose('#6d9a93',IRON,()=>{for(const o of [-1.25,1.25]){for(const h of [.55,1.1])k.beam(p(0,o,3.6+h),p(f.long,o,3.6+h),.06);for(let v=0;v<=f.long;v+=2)k.beam(p(v,o,3.5),p(v,o,4.7),.05)}});for(let i=0;i<8;i++){const [x,z]=f.at(3+roll()*28,(roll()-.5)*1.6);person(x,z,roll()*360,{y:3.62,coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
    c.flag(-14,-128,8,6,[['#22211f',.0,.33],['#eeece4',.33,.66],['#2f7a4a',.66,1]],[1.9,.95])
  })
  named(['Chapel','Kapelle'],['Only the lower walls of the castle’s church remain, with its apse in the east. It was about 30 metres long.','Von der Kirche der Burg stehen nur noch die unteren Mauern mit der Apsis im Osten. Sie war etwa 30 Meter lang.'],()=>{
    made(()=>{wall(turn([[-1.4,32.6],[4.6,19.4],[33.8,31.6],[34.6,37],[31.4,42.4],[27.6,44.2]]),[[-1,33,4.4],[5,20,3.6],[20,26,2.4],[34,33,4.8],[28,44,5],[12,38,3]],{rag:.7,step:1.2,inner:[turn([[1.1,32],[5.4,22],[31,32.8],[31.8,36.6],[29.4,40.2],[27,41.8]])],foot:-2,windows:[[2,26,.05,1.5,2.6,'pointed'],[14,39.4,.05,1.2,2.2,'pointed']]})})
    c.hall([36,20],[24,15],8,{y:0,high:4.6,crown:3.9,spring:1})
  })
  named(['Palace','Palast'],['Sunken into the ward lies the great reception hall of a Muslim palace. Two large vaulted rooms and two niches open to a small square court. Older books date it to 1311, under the Mamluk sultan an-Nasir Muhammad. The latest study thinks it more likely belonged to the palace of Prince an-Nasir Dawud, who ruled here in the years after 1229.','Im Boden des Hofs versenkt liegt der große Empfangssaal eines muslimischen Palastes. Zwei große gewölbte Räume und zwei Nischen öffnen sich zu einem kleinen quadratischen Hof. Ältere Bücher datieren ihn auf 1311, unter den Mamlukensultan an-Nasir Muhammad. Die neueste Untersuchung hält ihn eher für einen Teil des Palastes von Fürst an-Nasir Dawud, der hier in den Jahren nach 1229 herrschte.'],()=>{
    rooms([[[[-13,100],[-2,102],[0,90],[-11,88]],3],[[[-10,87],[1,89],[2.4,80],[-8.6,78]],3.6],[[[3,90],[11,91.4],[13,78],[5,76.6]],2.4],[[[-8,76],[3,78],[4.4,68],[-6.6,66]],3],[[[6,75],[17,77],[21,58],[10,56]],2.2],[[[-13,64],[-2,66],[0,54],[-11,52]],1.6]],{thick:1.2,ink:GREY});c.hall([-9.4,83],[-15.4,82],6,{high:4.6,crown:3.9,spring:1.2});c.hall([1.6,84.6],[6,85.4],5,{high:4.4,crown:3.7,spring:1.2})
    loose('#d5c6a4',PAVING,()=>k.lid(turn([[-8.8,85.6],[-.2,87],[1,81.4],[-7.4,80]]),.08));c.hall([12,50],[-4,47],6.4,{high:3.4,crown:2.7,spring:.6,ink:GREY})
  })
  named(['Upper ward','Oberer Hof'],['Most of the upper ward is still unexcavated ground. Vaulted cellars lie under the grass.','Der größte Teil des oberen Hofs ist noch nicht ausgegraben. Unter dem Gras liegen gewölbte Keller.'],()=>{
    rooms([[[[-12.6,8],[-3,8],[-3,-8],[-12.6,-8]],1.8],[[[-12.6,-10],[-4,-10],[-4,-24],[-12.6,-24]],2.4],[[[-12.6,-26],[-3,-26],[-3,-44],[-12.6,-44]],1.6],[[[-12.6,-46],[-4,-46],[-4,-60],[-12.6,-60]],2.2],[[[2,-6],[4,-6],[4,-46],[2,-46]],1.2]],{thick:.9,ink:GREY})
    c.path([[-14,-104],[-9,-84],[-2,-66],[8,-40],[14,-8],[12,14],[-8,36],[-14,60],[-18,92],[-14,108]],3,{ink:'#cfbf9b',kind:EARTH});c.path([[8,-40],[40,-34],[70,-34]],2.4,{ink:'#cfbf9b',kind:EARTH})
    fallen(150,()=>[-10+roll()*70,-76+roll()*180],{size:[.25,.7]})
    for(let i=0;i<420;i++){const x=-14+roll()*120,z=-96+roll()*200;if(!within(UP,x,z)||apart(UP,x,z)<5)continue;tree(x,z,{h:.3+roll()*.8,kind:'bush',ink:['#a39d61','#b3a567','#8d9152'][i%3]})}
  })
  named(['Lower ward','Unterer Hof'],['This long ward on the western side, about 15 metres below the older castle, was added after the crusaders had lost Kerak in 1188, most likely by the family of Saladin. A thick wall with a row of vaulted niches for archers looks far across the valley to the Dead Sea.','Dieser lange Hof auf der Westseite, etwa 15 Meter tiefer als die ältere Burg, kam hinzu, nachdem die Kreuzfahrer Kerak 1188 verloren hatten, wahrscheinlich durch die Familie Saladins. Eine dicke Mauer mit einer Reihe gewölbter Nischen für Schützen blickt weit über das Tal bis zum Toten Meer.'],()=>{
    // Western wall: niches to the court, slits outside, broken merlons.
    const P=[[-57.3,-42.2],[-62,3.1],[-67.5,48.5],[-73.3,55.4],[-72.8,70.8],[-78,77.7],[-83.8,119.1],[-83.8,131.5]];for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),g=face(P[i],P[i-1]),n=Math.max(1,Math.floor((f.long-1)/5.2)),y=(low(...P[i-1])+low(...P[i]))/2;made(()=>k.solid(R(g,0,g.long,0,5),-46,y+6.2,{openings:Array.from({length:n},(_,j)=>[g.at((j+.5)*g.long/n,5),y+.05,'pointed',3.2,3.9,3.6]),top:TOP}),OCHRE,RUBBLE);for(let j=0;j<n;j++){hole(f,(j+.5)*f.long/n,y+1.2,.2,1.3);wedges(face(g.at(0,5),g.at(g.long,5)),(j+.5)*g.long/n,y+.05,3.2,3.9,{wide:.4,n:4,legs:false})}made(()=>breast([f.at(0,-.1),f.at(f.long,-.1)],y+6.2,{thick:.9,high:1.9,low:.7,wide:1.8,gap:1.1}),OCHRE,RUBBLE);patch(f,-30,y+3,'#b99c6d')}
    mass([[-84.6,85],[-73,83.4],[-71.6,63],[-82.4,61]],-48,-7,{high:1,rag:.7,kind:RUBBLE,top:TOP})
    // Southern side with the rooms by the great gate, and the wall below the older castle.
    mass([[-83,132.6],[-38,134.4],[-37.4,126.6],[-60,125.6],[-60.6,118],[-72,118],[-72.4,125],[-82.8,124.6]],-44,-7.6,{high:1,rag:.7,kind:RUBBLE,top:TOP,openings:[[[-49,126],-14.95,'pointed',2.6,4,2.4],[[-66,118],-14.95,'pointed',1.8,3,2]]})
    made(()=>{const Q=[[-15.5,3],[-19.5,25],[-24.1,55],[-29,90],[-33.6,121]];for(let i=1;i<Q.length;i++)line(Q[i-1],Q[i],2.4,[[-15,3,2.6],[-20,25,1.6],[-24,55,-1.4],[-29,90,-.8],[-34,121,2]],{rag:.7,step:1.8,foot:-19});line([-14.8,-72],[-15.6,3.4],2.2,(x,z)=>up(x,z)+.9+.8*chance(Math.round(z/8),1),{rag:.6,step:2,foot:-14});line([-17.8,-89],[-14.8,-72],2.2,12.4,{rag:.6,foot:-4});line([-41,-97],[-31,-105],2.2,-3,{rag:.6,foot:-28});line([-50,-44],[-40.8,-97],2.2,(x,z)=>-3.6+.8*chance(Math.round(z/6),2),{rag:.7,step:1.8,foot:-34})},GREY,RUBBLE)
    // Terrace above the vaults of the northern end, with an arcade.
    const T=turn([[-57,-41],[-61.4,1.6],[-46.8,1],[-44.6,-39.6]]),t=face([-44.6,-39.6],[-46.8,1]),w=face([-61.2,.4],[-57,-40]),e=face(w.at(0,3.4),w.at(w.long,3.4));void T;void t;made(()=>k.solid(turn([[-52.4,-41],[-56.4,1.2],[-46.8,1],[-44.6,-39.6]]),-20,-3.4,{openings:[[[-46.2,-8],-9.4,'pointed',2,3.4,2],[[-45.4,-26],-9.4,'pointed',2,3.4,2]],top:['#d4c7a9',PAVING]}))
    made(()=>k.plate(e.frame(e.long/2,-.5),[[-20,-3.5],...[-16,-8,0,8,16].flatMap(x=>[[x-2.7,-3.5],[x-2.7,-1.8],[x-2.1,-.2],[x-1.1,.7],[x,1.1],[x+1.1,.7],[x+2.1,-.2],[x+2.7,-1.8],[x+2.7,-3.5]]),[20,-3.5],[20,2.6],[12,3],[3,2.4],[-8,2.8],[-20,2]],[],1.1))
    made(()=>{k.stairs([-26,18,-13.4],[-21,-12,-1.6],4.6,{solidTo:-19});k.stairs([-42,30,-15],[-40,8,-9.6],5,{solidTo:-19})},'#cbbb98');loose('#cdbd98',PAVING,()=>k.lid(turn([[-47,1],[-42,-40],[-38,-40],[-36,0],[-34,30],[-42,60],[-58,60],[-56,8]]),-8.9+0))
    c.path([[-30,-60],[-34,-20],[-38,6]],3,{ink:'#cfbf9b',kind:EARTH});c.path([[-46,14],[-54,50],[-58,80],[-60,112]],4,{ink:'#d2c3a0',kind:EARTH})
    // The museum of the site and trees by it.
    for(let i=0;i<14;i++)tree(-52+roll()*20,20+roll()*96,{h:1+roll()*2.4,kind:i%2?'bush':undefined,ink:['#6f7d4a','#7d8955'][i%2]})
  })
  named(['Southern ditch and cistern','Südgraben und Zisterne'],['A deep cut separates the castle from the hill behind it. A great basin there collected water.','Ein tiefer Einschnitt trennt die Burg vom Berg dahinter. Dort sammelte ein großes Becken Wasser.'],()=>{
    const B=[[-81,169],[-71.8,148.2],[-9,167.4],[-13,180]],y=Math.max(...B.map(p=>ground(...p)));made(()=>wall(turn(B),(x,z)=>ground(x,z)+2.4,{rag:.5,step:2.2,inner:[turn(B.map(([x,z])=>[-43+(x+43)*.93,166+(z-166)*.78]))],sink:8}),GREY,RUBBLE);void y
  })

  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-400,clear:(x,z)=>within(UP,x,z)||within(LOW,x,z)||within(SLOPE,x,z)||within(DITCH,x,z)||Math.min(apart(UP,x,z),apart(LOW,x,z),apart(DITCH,x,z))<7,tree,trees:200,ground:'#b9ab8d',street:'#8d8880',walls:['#ddd2b8','#cfbf9c','#e4ddcc','#d3c4a4','#c8b48e','#e0d6bf'],roofs:[['#cfc3a8',PLAIN],['#c0b294',PLAIN],['#d8cfba',PLAIN]],flat:[['#cfc3a8',PLAIN],['#bfb296',PLAIN],['#d6ccb6',PLAIN]]})
  // Dry slopes with bushes, a pine wood in the south-west, olive trees in the valley.
  const D=['#8f8c55','#a39b62','#77804c','#9c8f5a'],P=['#4d6638','#56703d']
  for(let i=0;i<1500;i++){const a=roll()*6.283,d=8+roll()**1.6*300,p=[UP,LOW,FOOT][i%3],[u0,v0]=p[Math.floor(roll()*p.length)],x=u0+Math.cos(a)*d,z=v0+Math.sin(a)*d;if([UP,LOW,DITCH,SLOPE].some(r=>within(r,x,z)||apart(r,x,z)<4)||z<-120)continue;tree(x,z,{h:.8+roll()*2,kind:'bush',ink:D[i%4]})}
  for(let i=0;i<260;i++){const x=-150+roll()*110,z=190+roll()*170;tree(x,z,{h:5+roll()*4,ink:P[i%2]})}
  for(let i=0;i<120;i++){const x=70+roll()*110,z=20+roll()*130;if(within(SLOPE,x,z)||apart(SLOPE,x,z)<8)continue;tree(x,z,{h:3+roll()*3,ink:['#6b7a4c','#7c8858'][i%2]})}
  for(let i=0;i<90;i++){const p=LOW[4+i%6],x=p[0]-3-roll()*16,z=p[1]+(roll()-.5)*50;if(within(LOW,x,z)||apart(LOW,x,z)<1.5)continue;rock(x,z,.8+roll()*2.4,['#a8946f','#b8a680','#97845f'][i%3])}
  for(let i=0;i<24;i++)person((i%2?-52:-6)+roll()*10,(i%2?20:20)+roll()*80,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#54603f','#a44b3c'][i%5]})
}

export const castle={
  id:'kerak',name:['Kerak Castle','Burg Kerak'],place:['Al-Karak, Jordan','Kerak, Jordanien'],spot:[35.7015,31.1805],zero:1004,dem:'kerak',usual:2026,seed:59,reach:420,
  soil:{uGrass:'#a49a68',uDry:'#c0aa7a',uSoil:'#b79a70',uRock:'#a8957a',uTree:'#77804f'},sun:[118,42],air:['#5f97d6','#e9e4d6'],haze:.0001,
  stages:[[2026,['Today','Heute'],['The ruin of today, after photographs from 1987 to 2023.','Die Ruine von heute, nach Fotografien von 1987 bis 2023.']]],
  home:[[20,-8,30],112,9,270],cover:[[18,-10,40],122,10,235],mini:{view:[[10,-10,10],120,30,390],foot:-50},table:[8,2,152,118],
  sights:[
    [['From the east','Von Osten'],[30,-10,34],105,5,290],[['Keep and glacis','Wohnturm und Glacis'],[8,-10,110],112,6,110],[['Keep from the ward','Wohnturm vom Hof aus'],[-10,6,112],8,10,46],[['Northern front','Nordfront'],[42,2,-100],352,24,78],[['Lower ward','Unterer Hof'],[-58,-8,60],18,26,84],[['Terrace with arcade','Terrasse mit Arkade'],[-54,-3,-18],100,26,40],[['Chapel and upper ward','Kapelle und oberer Hof'],[14,2,30],330,34,80],[['The whole ridge','Der ganze Bergrücken'],[0,-6,0],150,34,440]
  ],
  cuts:[[['Through the keep','Durch den Wohnturm'],[1,0],-12,[[-12,2,122],100,8,80]]],
  story:[['Pagan the Butler, lord of the land beyond the Jordan, began the castle in 1142. From here the crusaders controlled the road from Damascus to Egypt and Mecca. Its last lord, Raynald of Châtillon, attacked caravans in times of truce. Saladin besieged Kerak in 1183 while a wedding was being held inside, and again in 1184. After his victory at Hattin the castle was starved out in 1188. Saladin’s family enlarged it and lived here as princes. The Mamluk sultan Baybars took it in 1263 and began the great keep.','Paganus der Mundschenk, Herr des Landes jenseits des Jordans, begann die Burg 1142. Von hier beherrschten die Kreuzfahrer die Straße von Damaskus nach Ägypten und Mekka. Ihr letzter Herr, Rainald von Châtillon, überfiel Karawanen mitten im Waffenstillstand. Saladin belagerte Kerak 1183, während drinnen Hochzeit gefeiert wurde, und noch einmal 1184. Nach seinem Sieg bei Hattin wurde die Burg 1188 ausgehungert. Saladins Familie vergrößerte sie und lebte hier als Fürsten. Der Mamlukensultan Baibars nahm sie 1263 ein und begann den großen Wohnturm.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin of today, nothing was completed. The walls follow our plan of the castle, rooms in the upper ward follow the board at the entrance, simplified. Heights were read from one photograph of the eastern side and may be two to three metres off; the western side and the lower ward are less certain. Of the many vaults under the ground only a few are drawn. In the town, outlines of houses are from the map, their heights mostly estimated.','Das Modell zeigt die Ruine von heute, nichts wurde ergänzt. Die Mauern folgen unserem Plan der Burg, Räume im oberen Hof folgen vereinfacht der Tafel am Eingang. Die Höhen wurden aus einer Fotografie der Ostseite abgelesen und können zwei bis drei Meter abweichen; Westseite und unterer Hof sind unsicherer. Von den vielen Gewölben unter der Erde sind nur wenige gezeichnet. In der Stadt stammen die Umrisse der Häuser aus der Karte, ihre Höhen sind meist geschätzt.'],
  sources:[['Robin M. Brown: The Middle Islamic palace at Karak Castle, 2013','https://publication.doa.gov.jo/uploads/publications/26/ADAJ_2013_57-309-335.pdf'],['Kerak Castle, Sacred Destinations','https://www.sacred-destinations.com/jordan/kerak-castle'],['OpenStreetMap','https://www.openstreetmap.org/#map=17/31.1805/35.7015'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Karak_castle']],
  land,build
}
