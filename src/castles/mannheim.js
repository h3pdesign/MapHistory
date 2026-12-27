import {inValley} from './valley.js'
import town from './towns/mannheim.js'
import {builder} from './upper.js'
import {ASHLAR,PAVING,PLAIN,PLASTER,SLATE,within} from './kit.js'

// Mannheim Palace in its own axes: p runs along the river front to the south-east, q from the river to the town, in metres from the middle pavilion.
// Plan and heights follow the surface model of the state survey, the fronts are drawn by hand after photographs. The river wing stands 1.5 degrees askew to the rest.
const RED='#ad7362',DEEP='#9c6250',YELLOW='#e4cc9d',SLATES='#51565d',PANE='#ece9e1',BRONZE='#4f7a68',T=30.6/57.2958,C=Math.cos(T),S=Math.sin(T)
const at=(p,q)=>[-83.3+p*C+q*S,47.3+p*S-q*C],main=(p,q)=>at(p+q*.0257,q-p*.0257),box=(p0,p1,q0,q1,to=at)=>[to(p1,q1),to(p0,q1),to(p0,q0),to(p1,q0)]
const OUTLINE=[[-84,-13],[-20,-10],[-18,-18],[20,-18],[24,-11],[83,-15],[83,10],[70,14],[71,108],[98,108],[97,46],[215,45],[215,128],[229,128],[229,150],[66,153],[66,132],[44,132],[41,70],[43,16],[22,30],[-22,30],[-44,18],[-43,132],[-65,133],[-65,153],[-222,154],[-222,130],[-88,125],[-88,109],[-69,109],[-70,12],[-84,12]].map(v=>at(...v))
function more(k,ground,p,data){
  const B=builder(k,ground,{stone:RED,roof:SLATES,white:YELLOW,trim:RED,bar:PANE}),{m,R,u:use,item,P,wall,house,flags,pane,loose,block,F,spot,sides,grow}=B
  const hole=(f,u,y,w,h,back='door',kind='round',deep=.7)=>[[f.at(u),y,kind,w,h,deep,back]],win=(f,u,y,w,h,o)=>pane(f,u,y,w,h,{ink:RED,bars:[w>1.5?3:2,Math.round(h/.8)],...o})
  // The hood of a window: an arc, a gable or two broken bows with a mask between them.
  const hat=(f,u,y,w,kind)=>{const a=w/2+.42;loose(RED,PLAIN,()=>{block(f,u-a+.12,u+a-.12,y,y+.22,.1);if(kind==='flat')return block(f,u-a,u+a,y+.2,y+.42,.26);const n=kind==='tri'?2:6,h=i=>kind==='tri'?.75*(1-Math.abs(i-1)):.72*Math.sin(i/n*Math.PI);for(let i=0;i<n;i++)if(kind!=='broken'||i<2||i>3)k.beam(spot(f,u-a+2*a*i/n,.16,y+.36+h(i)),spot(f,u-a+2*a*(i+1)/n,.16,y+.36+h(i+1)),.24,.3);block(f,u-a,u+a,y+.2,y+.36,.24);if(kind!=='tri')block(f,u-.2,u+.2,y+.4,y+.85,.14)})}
  const pil=(f,u,y0,y1,w=1.05)=>loose(RED,PLAIN,()=>{block(f,u-w/2,u+w/2,y0,y1,.2);block(f,u-w/2-.12,u+w/2+.12,y0,y0+.7,.3);block(f,u-w/2-.14,u+w/2+.14,y1-.75,y1,.34)})
  const belt=(f,y,h=.4,o=.24,a=0,b=f.long)=>loose(RED,PLAIN,()=>block(f,a-(a?0:o),b+(b===f.long?o:0),y,y+h,o))
  /** A front of three storeys or, as a pavilion, four. n: axes; ground: 'arcade', 'plain' or 'none'; pilasters between all axes with `all`; quiet: without hoods, for the courts. */
  const front=(f,n,{top=17.5,ground='plain',tall=false,all=false,quiet=false,hood='tri',skip=()=>false,ends=true,low=false}={})=>{
    const L=f.long,e=ends?1.5:0,s=(L-2*e)/n,U=Array.from({length:n},(_,i)=>e+(i+.5)*s).filter(u=>!skip(u)),w=Math.min(1.55,s*.46),out=[]
    if(ends)for(const u of [.55,L-.55])pil(f,u,.2,tall?22.6:top-.7,1.1);if(all)for(let i=1;i<n;i++)pil(f,e+i*s,.2,tall?22.6:top-.7,.85)
    if(low){for(const u of U)out.push(...win(f,u,1.2,w,2.2,{bars:[2,3]}),...win(f,u,5.6,w,2.7,{bars:[2,3]}),...win(f,u,10.6,w,1.7,{bars:[2,2]}));belt(f,4.5,.3,.14);belt(f,top-.6,.6,.35);return out}
    for(const u of U){
      if(ground==='arcade')out.push(...hole(f,u,.1,s*.66,4.9,'dark','round',1.6));else if(ground==='plain')out.push(...win(f,u,1.5,w,3,{bars:[2,4]}))
      out.push(...win(f,u,7.4,w,3.6));if(!quiet){hat(f,u,11.25,w,hood);loose(DEEP,PLAIN,()=>block(f,u-w/2-.15,u+w/2+.15,6.25,7.2,.07))}
      out.push(...win(f,u,13.3,w,1.9,{bars:[2,3]}));if(tall){out.push(...win(f,u,17.4,w,3.1));hat(f,u,20.75,w,'arc')}
    }
    belt(f,5.75,.42,.22);loose(DEEP,PLAIN,()=>block(f,0,L,-.4,.75,.14));if(ground==='arcade')loose(RED,PLAIN,()=>{for(let i=0;i<=n;i++)block(f,Math.max(0,e+i*s-s*.13),Math.min(L,e+i*s+s*.13),.1,5.7,.08);for(const u of U)m.arch(f,u,.1,5-s*.33,s*.33,.22,.1,8)})
    if(tall){belt(f,16.2,.35,.18);belt(f,22.5,.45,.3);belt(f,22.95,.45,.55)}else{belt(f,top-.75,.35,.25);belt(f,top-.4,.4,.5)}
    return out
  }
  const crown=(r,y,h=1.25)=>sides(r).forEach(f=>m.balustrade(f,0,f.long,y,{h,every:4.4,step:.62,out:-.2,ink:RED,pier:.7}))
  const lid=(r,y,ink='#6f7274')=>use({ink,kind:PLAIN},()=>k.polygon(r.map(q=>P(q,y))))
  /** A pavilion of four storeys under a flat roof; n: axes of its sides. */
  const pavilion=(r,n,skip=[],o={})=>{sides(r).forEach((f,i)=>wall(f,23.4,skip.includes(i)?[]:front(f,n[i%2],{tall:true,hood:'broken',...o}),{y0:-1}));lid(r,23.4);crown(r,23.4)}
  const loft=(f,us,y,run)=>{for(const u of us)R.gaube(f,u,y,1.4,.8,run,1)}
  const places=(L,n,e=4)=>Array.from({length:n},(_,i)=>e+(L-2*e)*i/(n-1))

  item(['River wing','Rheinflügel'],['The state rooms lie here in one line on the first floor. Elector Charles Theodore finished the palace in 1760. In the 19th century Stéphanie de Beauharnais, whom Napoleon had adopted, lived in this wing as grand duchess of Baden.','Hier liegen die Prunkräume im ersten Stock in einer Reihe. Kurfürst Karl Theodor vollendete das Schloss 1760. Im 19. Jahrhundert wohnte in diesem Flügel Stéphanie de Beauharnais, die Napoleon adoptiert hatte, als Großherzogin von Baden.'],()=>{
    for(const s of [-1,1]){
      const r=s<0?box(-63,-14,-5.5,14.2,main):box(14,63,-5.5,14.2,main),[N,,D]=sides(r),inner=u=>s<0?u:N.long-u
      wall(D,17.5,front(D,13,{all:false,hood:'flat',skip:u=>(s<0?D.long-u:u)<4}),{y0:-1});wall(N,17.5,front(N,12,{all:true,hood:'broken',skip:u=>inner(u)<5.5||inner(u)>46.5}),{y0:-1})
      // Mansard roof with a flat top, two rows of dormers.
      const o=grow(r,.6),g=(d,e)=>{const [a,b]=s<0?[-63+e,-14-e]:[14+e,63-e];return box(a,b,-5.5+d,14.2-d,main)},A=g(1.7,1.1),K=g(8.6,8.5)
      use({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;R.up([P(o[i],17.35),P(o[j],17.35),P(A[j],22.2),P(A[i],22.2)]);R.up([P(A[i],22.2),P(A[j],22.2),P(K[j],27.9),P(K[i],27.9)])}});use({ink:'#8fa0a4',kind:PLAIN},()=>k.polygon(K.map(q=>P(q,27.9))))
      loose('#3f444a',PLAIN,()=>{for(let i=0;i<4;i++)k.beam(P(A[i],22.2),P(A[(i+1)%4],22.2),.22,.16)})
      for(const f of [N,D])for(const u of places(f.long,6,5)){loose(SLATES,PLAIN,()=>block(f,u-.75,u+.75,18.3,20.9,-.15,-1.6));loose('#e6e2d8',PLAIN,()=>{block(f,u-.62,u+.62,18.4,20.5,-.06,-.3);m.arch(f,u,20.2,20.2,.55,.16,0,6)});loose('#4e5a62',PLAIN,()=>{for(const e of [-1,1])for(const y of [18.6,19.55])block(f,u+e*.27-.22,u+e*.27+.22,y,y+.8,-.03,-.1)})}
      const f1=F(A[0],A[1]),f2=F(A[2],A[3]);for(const f of [f1,f2])loft(f,places(f.long,5,9),24,[22.2,27.9,6.9])
      pavilion(s<0?box(-82,-62,-10.2,8.7,main):box(61.5,81,-10.2,8.9,main),[4,4])
    }
  })
  item(['Middle pavilion','Mittelpavillon'],['The Knights’ Hall fills the pavilion towards the river. Towards the town a porch leads to the great staircase, and the arms of the electors crown its front. Both rooms were rebuilt after the Second World War.','Der Rittersaal füllt den Pavillon zum Rhein hin. Zur Stadt führt ein Vorbau zum großen Treppenhaus, und das Wappen der Kurfürsten krönt seine Front. Beide Räume wurden nach dem Zweiten Weltkrieg wieder aufgebaut.'],()=>{
    // Tall body with round corners.
    const p0=-15.6,p1=14.2,q0=-11.2,q1=9.4,R0=5.4,ring=[];for(const [a,b,t] of [[p1-R0,q1-R0,0],[p0+R0,q1-R0,90],[p0+R0,q0+R0,180],[p1-R0,q0+R0,270]])for(let i=0;i<=4;i++){const v=(t+i*22.5)/57.2958;ring.push(main(a+Math.cos(v)*R0,b+Math.sin(v)*R0))}
    const f=sides(ring);f.forEach((e,i)=>{const big=e.long>6,U=big?Array.from({length:4},(_,j)=>e.long*(j+.5)/4):i%5===1?[e.long/2]:i%5===2?[e.long/2]:[],w=big?1.6:1.15,river=i>=9&&i<=15,ops=[]
      for(const u of U){if(river||big&&i===14)ops.push(...win(e,u,7.8,w,3.6),...win(e,u,13.3,w,1.9,{bars:[3,3]}));ops.push(...win(e,u,19.4,w,3.6),...win(e,u,25.1,w,2.3,{bars:[3,4]}));hat(e,u,23.2,w,'broken');if(river)hat(e,u,11.6,w,'arc')}
      wall(e,30,ops,{y0:-1});loose(RED,PLAIN,()=>{for(const [y,h,o] of [[17,.4,.24],[17.4,.45,.45],[28.4,.4,.25],[28.8,.5,.4],[29.3,.7,.65]])block(e,-o*.2,e.long+o*.2,y,y+h,o)});if(big)for(let j=0;j<=4;j++)pil(e,Math.min(e.long-.5,Math.max(.5,e.long*j/4)),7,28.6,.9);else if(i%2)pil(e,e.long/2+(e.long/2-.3),7,28.6,.7)})
    lid(ring,30);crown(ring,30,1.2);use({ink:'#8b8d8c',kind:PLASTER},()=>{const g=box(-5,-.6,-1.5,3,main);k.solid(g,30,32.2)});flags(...main(-3,1),32,9,['#2a2a2a','#e5c33a'],30,3,2.2)
    // Terrace on arches towards the river.
    const T0=[];for(let i=0;i<=14;i++){const v=Math.PI+Math.PI*i/14;T0.push(main(-.7+Math.cos(v)*20.5,-5.2+Math.sin(v)*11))}for(let i=0;i<14;i++){const e=F(T0[i],T0[i+1]);wall(e,6.2,e.long>2.6?hole(e,e.long/2,-.2,Math.min(3,e.long-1.1),4.9,'dark','round',1.4):[],{ink:RED,kind:ASHLAR,y0:-1.4});belt(e,5.6,.5,.28);m.balustrade(e,0,e.long,6.2,{h:.95,every:9,step:.5,out:-.2,ink:RED,pier:.5})}use({ink:'#a79f92',kind:PAVING},()=>k.polygon(T0.map(q=>P(q,6.2))))
    // Porch towards the court.
    const g=box(-19.6,18.6,8.6,27.8,main),[N,W,,E]=sides(g),L=N.long,mid=L/2
    for(const e of [W,E]){wall(e,18.4,front(e,4,{top:18.4,all:true,hood:'arc',skip:u=>(e===W?u>13.4:u<e.long-13.4)}),{y0:-1})}
    const xs=[mid-14.6,mid-9.4,mid+9.4,mid+14.6];wall(N,18.4,[...xs.flatMap(u=>[...win(N,u,7.4,1.75,3.9),...win(N,u,13.4,1.75,2.2,{bars:[3,3]}),...hole(N,u,.3,2.1,4.3)]),...win(N,mid,7.3,2.4,4.6,{bars:[4,6]}),...hole(N,mid,.3,3.6,5,'dark','round',2)],{y0:-1})
    for(const u of xs)hat(N,u,11.7,1.75,'arc');for(const u of [.6,mid-12,mid-6.4,mid+6.4,mid+12,L-.6])pil(N,u,.3,17.3,1.15);belt(N,5.75,.42,.22);belt(N,17.4,.4,.3);belt(N,17.8,.6,.6);loose(DEEP,PLAIN,()=>block(N,0,L,-.4,.8,.16))
    // Portal with its balcony, a deep arch above it, and the arms in bronze.
    loose(RED,PLAIN,()=>{for(const s of [-1,1]){block(N,mid+s*3.6-1,mid+s*3.6+1,0,5.6,2.6,0);for(const v of [2.35,3.6]){const [x,z]=N.at(mid+s*v,.55);k.cone(x,z,.42,.34,6.9,12.4,12);k.cone(x,z,.34,.55,12.4,13.1,8)}block(N,mid+s*3-1.05,mid+s*3+1.05,13.1,13.6,1)}block(N,mid-4.6,mid+4.6,5.6,6.3,2.8,0);m.arch(N,mid,13.6,13.7,2.5,.55,.6,12);block(N,mid-3.7,mid+3.7,16.6,17.4,.5)});loose(DEEP,PLAIN,()=>k.polygon(Array.from({length:13},(_,i)=>{const v=i/12*Math.PI;return spot(N,mid+Math.cos(v)*2.4,.05,13.3+Math.sin(v)*2.6)})))
    m.balustrade(N,mid-4.5,mid+4.5,6.3,{h:.95,every:3,step:.35,out:2.55,ink:RED,pier:.4});lid(g,18.4);crown(g,18.4,1.5)
    loose(BRONZE,PLAIN,()=>{const c=(u,y,r,h,o=.5)=>{const [x,z]=N.at(mid+u,o);k.cone(x,z,r*.6,r,y,y+h*.5,9);k.cone(x,z,r,r*.45,y+h*.5,y+h,9)};c(0,17.2,1.25,2.6);c(0,19.6,1,1.4);c(0,21,.7,.8);c(-1.6,17.2,.8,2.4,.4);c(1.6,17.2,.8,2.4,.4);c(-1.7,19.4,.42,.9,.4);c(1.7,19.4,.42,.9,.4);const [x,z]=N.at(mid,.5);k.cone(x,z,.24,.24,21.8,22.3,8)});loose('#c79a43',PLAIN,()=>block(N,mid-.45,mid+.45,18.2,19.5,1.85,1.2))
    for(const u of [0,L*.25,L*.75,L])m.vase(...spot(N,Math.min(L-.3,Math.max(.3,u)),-.2,19.9),1.5,{ink:RED})
  })
  item(['Wings of the court','Flügel am Ehrenhof'],['Two wings frame the Court of Honour, the largest square of the palace. Arcades run along their ground floors. The university of Mannheim has lecture rooms and offices here.','Zwei Flügel fassen den Ehrenhof ein, den größten Platz des Schlosses. In ihren Erdgeschossen ziehen sich Arkaden entlang. Die Universität Mannheim hat hier Hörsäle und Büros.'],()=>{
    for(const [a,b,c,d,s] of [[-65.5,-48.6,-67.4,-45.2,-1],[46.8,65.6,43.6,68.6,1]]){
      const r=box(a,b,11,112.5),i=s<0?3:1,mid=(a+b)/2,f=house(r,17.5,[at(mid,9),at(mid,113),21.6],{own:[1,1,0,0],gables:{0:'plain',2:'plain'},bare:[0,2],over:.5,y0:-1,ops:{[i]:e=>front(e,24,{ground:'arcade',ends:false,skip:u=>{const q=s<0?11+u:112.5-u;return q<15||q>47&&q<73}}),[4-i]:e=>front(e,24,{ends:false,quiet:true,skip:u=>{const q=s<0?112.5-u:11+u;return q<15||q>47&&q<73}})}})
      for(const e of [f[1],f[3]])loft(e,places(e.long,14,7),19.4,[17.5,21.6,8.6])
      // The middle part swings out on both sides.
      const h=box(c,d,49,71.5),t=[[d-(s<0?0:3),75],[c+(s<0?2:0),75]];for(const j of [1,3]){const e=sides(h)[j],near=(j===3)===(s<0),n=7;wall(e,17.5,front(e,n,near?{ground:'arcade',hood:'arc'}:{quiet:true}),{y0:-1});const z=j===3?[[d,71.5],[b,75.5],[b,45],[d,49]]:[[c,49],[a,45],[a,75.5],[c,71.5]];for(const [u,v] of [[0,1],[2,3]]){const w=j===3?F(at(...z[v]),at(...z[u])):F(at(...z[v]),at(...z[u])),g=(w.n[0]*(at(j===3?d:c,60)[0]-at(mid,60)[0])+w.n[1]*(at(j===3?d:c,60)[1]-at(mid,60)[1]))>0?w:F(at(...z[u]),at(...z[v]));wall(g,17.5,[],{y0:-1});belt(g,16.75,.75,.4);belt(g,5.75,.42,.2)}}
      use({ink:SLATES,kind:SLATE},()=>{for(const [x,y] of [[c-.4,-1],[d+.4,1]]){const w=y<0?a:b,A=at(x,48.6),Bq=at(x,71.9),I=at(mid+y*2,52),J=at(mid+y*2,68.5);R.up([P(A,17.4),P(Bq,17.4),P(J,21),P(I,21)]);R.up([P(at(w+y*.5,44.6),17.4),P(A,17.4),P(I,21)]);R.up([P(Bq,17.4),P(at(w+y*.5,75.9),17.4),P(J,21)])}})
      pavilion(s<0?box(-65.7,-46,112,131):box(47,66.8,111.4,130.6),[4,4])
    }
  })
  item(['Palace Church and library','Schlosskirche und Bibliothek'],['Two fronts with gables face each other over the court. Behind the western one lies the Palace Church, behind the eastern one lay the library of the electors, whose hall burnt in the Second World War.','Zwei Giebelfronten blicken sich über den Hof hinweg an. Hinter der westlichen liegt die Schlosskirche, hinter der östlichen lag die Bibliothek der Kurfürsten, deren Saal im Zweiten Weltkrieg verbrannte.'],()=>{
    for(const s of [-1,1]){
      const a=house(s<0?box(-84.6,-66,111,132):box(67,86.6,110,132),17.5,[at(s*76,121),at(s*76,141),22],{own:[1,1,0,0],gables:{0:'plain'},bare:[0],over:.5,y0:-1,ops:{1:f=>front(f,4,{quiet:s>0}),2:f=>front(f,4,{quiet:true}),3:f=>front(f,4,{quiet:s<0,skip:u=>s<0&&u>0})}})
      loft(a[2],[6,12],19.6,[17.5,22,10])
      // Gable front.
      const r=s<0?box(-98,-67,126.6,151.6):box(69,102,126.2,150.4),f=sides(r)[s<0?3:1],L=f.long,h0=s<0?L-10.6:10.6,W=9.8
      house(r,17.5,s<0?[at(-98,141),at(-67,141),22.6]:[at(69,140),at(102,140),22.6],{own:s<0?[1,0,0,1]:[1,0,0,1],gables:{1:'plain',3:'plain'},bare:[1,3],over:.5,y0:-1,ops:{0:e=>front(e,7,{hood:'arc'}),2:e=>front(e,7,{quiet:true,skip:u=>s<0?u>14:u<18})}})
      wall(f,17.5,[...[-6.6,6.6].flatMap(d=>[...win(f,h0+d,2,2,8.6,{kind:'round',bars:[4,12]}),...win(f,h0+d,13.4,1.6,1.6,{kind:'round',bars:[2,2]})]),...hole(f,h0,.6,2.6,4.6,'door','rect',1),...win(f,h0,7.6,2.4,5,{kind:'round',bars:[4,7]}),...hole(f,h0,14,1.7,1.7,'pane')],{y0:-1,top:[[L,17.5],[h0+W+.4,17.5],[h0,22.4],[h0-W-.4,17.5],[0,17.5]].filter(([u],i)=>!(i===1&&u>=L)&&!(i===3&&u<=0))})
      loose(RED,PLAIN,()=>{for(const d of [-W,-3.7,3.7,W])block(f,Math.max(.05,h0+d-.75),Math.min(L-.05,h0+d+.75),0,16.7,.3);block(f,h0-3.7,h0+3.7,5.9,6.8,.9);for(const d of [-2.4,2.4]){m.pillar(f,h0+d,.75,.42,.4,5.9,{ink:RED});m.pillar(f,h0+d,.7,.36,7,12.6,{ink:RED})}block(f,h0-3.2,h0+3.2,12.6,13.3,1);k.beam(spot(f,h0-3.1,.6,13.4),spot(f,h0-1.4,.6,14.6),.4);k.beam(spot(f,h0+3.1,.6,13.4),spot(f,h0+1.4,.6,14.6),.4);block(f,0,L,16.7,17.6,.55);for(const d of [-1,1])k.beam(spot(f,h0+d*(W+.7),.35,17.7),spot(f,h0,.35,22.9),.75,.6)})
      // Relief of the gable.
      loose('#dcd6ca',PLAIN,()=>{k.polygon([spot(f,h0-W+1.6,.06,17.9),spot(f,h0+W-1.6,.06,17.9),spot(f,h0,.06,21.9)]);for(let i=0;i<34;i++){const v=(i*.618)%1*2-1,y=18.1+((i*.382)%1)*3.1*(1-Math.abs(v)),[x,z]=f.at(h0+v*(W-2.4),.12);k.cone(x,z,.34,.16,y,y+.55,6)}})
    }
  })
  item(['Front to the town','Stadtfront'],['The whole front measures some 440 metres. The western wing with the court opera burnt on 21 November 1795, when Austrian guns fired on the French in the town. Its ruins stood for decades.','Die ganze Front misst rund 440 Meter. Der westliche Flügel mit der Hofoper brannte am 21. November 1795 ab, als österreichische Kanonen die Franzosen in der Stadt beschossen. Seine Ruinen standen noch Jahrzehnte.'],()=>{
    const long=(p0,p1,q0,q1,ridge,n,back)=>{const f=house(box(p0,p1,q0,q1),17.5,[at(p0,ridge),at(p1,ridge),22.4],{own:[1,0,0,1],gables:{1:'plain',3:'plain'},bare:[1,3],over:.5,y0:-1,ops:{0:e=>front(e,n,{ends:false}),2:e=>front(e,n,{ends:false,quiet:true,...back})}});for(const e of [f[0],f[2]])loft(e,places(e.long,Math.round(e.long/8),5),19.6,[17.5,22.4,10])}
    long(-202,-115,128.6,150.4,142,22);long(118,209,132,149.2,140.6,23);pavilion(box(-115.6,-97.8,132.6,151),[4,4],[1,3]);pavilion(box(101,118.8,131.6,150),[4,4],[1,3]);pavilion(box(-219.4,-201.4,133.4,151.6),[4,4]);pavilion(box(208.6,226.6,129.8,148),[4,4]);wall(sides(box(-115,-98,128.6,133))[2],17.5,[],{y0:-1});lid(box(-115,-98,128.6,133),17.5,SLATES)
  })
  item(['Snail Court','Schneckenhof'],['The stables and service rooms stood around this inner court. Students call it Schneckenhof and hold their parties here.','Um diesen inneren Hof lagen Stallungen und Wirtschaftsräume. Die Studenten nennen ihn Schneckenhof und feiern hier ihre Feste.'],()=>{
    const wing=(r,ridge,n,skip={},own)=>{const f=house(r,14.2,ridge,{own,gables:Object.fromEntries((own[1]===own[2]?[1,3]:[0,2]).map(i=>[i,'plain'])),bare:own[1]===own[2]?[1,3]:[0,2],over:.45,y0:-1,ops:Object.fromEntries((own[1]===own[2]?[0,2]:[1,3]).map(i=>[i,e=>front(e,n,{low:true,top:14.2,ends:false,skip:skip[i]})]))});for(const e of f.filter((_,i)=>(own[1]===own[2]?[0,2]:[1,3]).includes(i)))loft(e,places(e.long,Math.max(3,Math.round(e.long/11)),6),16.4,[14.2,ridge[2],8.4])}
    const V=[1,1,0,0],H=[1,0,0,1];wing(box(100.6,117.2,66,133),[at(108.8,66),at(108.8,133),20.8],17,{},V);wing(box(193.2,212.8,65,133),[at(203.6,65),at(203.6,133),20.8],17,{},V);wing(box(110,204,106.6,123.4),[at(110,115),at(204,115),20.6],23,{0:u=>u<11||u>86.4,2:u=>u<7.4||u>83},H);wing(box(117,193.4,49.6,66.4),[at(117,58),at(193.4,58),20.4],19,{},H)
    const c=box(157,171,122.6,133);for(const i of [1,3]){const f=sides(c)[i];wall(f,17.4,front(f,2,{low:true,top:17.4,ends:false}),{y0:-1})}lid(c,17.4,SLATES)
    pavilion(box(99.4,118.2,49.4,67.6),[4,4],[],{hood:'arc'});pavilion(box(192.4,212.2,47.8,66.6),[4,4],[],{hood:'arc'})
  })
  item(['Court of Honour','Ehrenhof'],['Bronze statues of Elector Charles Louis and Grand Duke Charles Frederick stand before the porch. The street that begins at the court leads in a straight line through the squares of the town.','Vor dem Vorbau stehen Bronzestatuen von Kurfürst Karl Ludwig und Großherzog Karl Friedrich. Die Straße, die am Hof beginnt, führt schnurgerade durch die Quadrate der Stadt.'],()=>{
    use({ink:'#8d867b',kind:PAVING,loose:true},()=>{const g=(p0,p1,q0,q1)=>{const n=8;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=[[0,1],[1,1],[1,0],[0,0]].map(([a,b])=>at(p0+(p1-p0)*(i+a)/n,q0+(q1-q0)*(j+b)/n));k.polygon(c.map(q=>P(q,Math.max(.06,ground(...q)+.05))).reverse())}};g(-48.5,46.7,14,112);g(-46,47,112,172)})
    for(const s of [-1,1]){const [x,z]=main(s*13,36.5),g=B.frame(x,z,30.6);loose('#8f5847',PLAIN,()=>{for(const [w,y,h] of [[5.4,.05,.35],[4.4,.4,.35],[3.4,.75,.35],[2.3,1.1,.5],[1.8,1.6,2.2],[2.2,3.8,.35]])k.box(g,w,w,y,y+h)});p.person(x,z,s<0?20:40,{y:4.15,coat:BRONZE,cloak:BRONZE,skin:BRONZE,size:1.9})}
    for(const s of [-1,1])for(let i=0;i<5;i++)for(const q of [136,144])p.tree(...at(s*(18+i*7.4),q),.72)
    for(const [a,b,t,c] of [[4,60,20,'#5b6f88'],[6,61,200,'#8a4a42'],[-14,90,100,'#6a7a4a'],[22,100,300,'#6b5b50'],[-30,70,30,'#46607a'],[2,120,30,'#7a6a42'],[-8,44,80,'#4a4a55'],[150,80,40,'#5b6f88'],[153,81,220,'#a2543f']])p.person(...at(a,b),t,{coat:c})
  })
}
export const castle=inValley(town,{river:-9.6},{
  id:'mannheim',name:['Mannheim Palace','Schloss Mannheim'],place:['Mannheim, Germany','Mannheim, Deutschland'],spot:[8.46287,49.48333],zero:98.1,survey:246,office:'bw',themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#ddd5c6',PLASTER],trim:'#b3a896',roof:['#5a5e64',SLATE],finial:0,loose:true,without:OUTLINE},
  clear:(x,z)=>within(OUTLINE,x,z)||within([[-47,10],[47,10],[47,176],[-47,176]].map(v=>at(...v)),x,z),
  mini:{view:[[-40,8,-20],70,30,420],foot:0},table:[-22,-24,232,205],
  more(k,ground,p,data){
    const own=(x,z)=>within(OUTLINE,x,z)||within([[-60,10],[62,10],[62,176],[-60,176]].map(v=>at(...v)),x,z);data.around.trees=data.around.trees.filter(([x,z])=>!own(x,z));data.around.areas=data.around.areas.filter(([t,[r]])=>t<3||!own(...r[0]))
    // The outline of the palace is so large that the valley would leave out all trees beside it: they are drawn here.
    data.around.trees.forEach(([x,z,h],i)=>{const far=Math.hypot(x+30,z)>150;p.tree(x,z,{kind:far?'crown':'round',h,ink:['#4d6635','#5c7340','#435b2f','#677c46'][i%4]})});data.around.trees=[]
    more(k,ground,p,data)
  },
  about:['Outlines and heights come from the surface model and aerial pictures of the state survey, the fronts are drawn by hand after photographs, to about half a metre. The windows of the backs and of the Snail Court are counted by rule, and carvings and arms are simplified. The rooms are not shown.','Umrisse und Höhen stammen aus dem Oberflächenmodell und den Luftbildern der Landesvermessung, die Fronten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Fenster der Rückseiten und des Schneckenhofs sind nach Regel verteilt, Schmuck und Wappen sind vereinfacht. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The rebuilt palace, used by the university, the church, the court and the palace museum.','Das wieder aufgebaute Schloss, genutzt von Universität, Kirche, Gericht und Schlossmuseum.']]],
  home:[[at(0,50)[0],6,at(0,50)[1]],31,20,250],
  sights:[[['Porch with the arms','Vorbau mit dem Wappen'],[0,9,27],14,5,46],[['Library front and pavilion','Bibliotheksfront und Pavillon'],[62,10,128],-28,6,72],[['River front','Rheinfront'],[0,13,-10],196,9,110],[['Snail Court','Schneckenhof'],[155,8,88],200,38,110],[['From above','Von oben'],[0,0,70],211,52,430]].map(([n,[a,y,b],...r])=>{const [x,z]=at(a,b);return [n,[x,y,z],...r]}),
  story:[
    ['Elector Charles Philip quarrelled with the citizens of Heidelberg over the Church of the Holy Spirit. In 1720 he moved his court to Mannheim and laid the foundation stone of the new palace. The architect Jean Clemens Froimon drew the first plans.','Kurfürst Karl Philipp stritt mit den Bürgern von Heidelberg um die Heiliggeistkirche. 1720 verlegte er seinen Hof nach Mannheim und legte den Grundstein des neuen Schlosses. Der Architekt Jean Clemens Froimon zeichnete die ersten Pläne.'],
    ['Under Elector Charles Theodore the palace was finished in 1760. His court orchestra was among the best in Europe. In 1778 he inherited Bavaria and moved to Munich, and the palace lost its court.','Unter Kurfürst Karl Theodor wurde das Schloss 1760 vollendet. Sein Hoforchester gehörte zu den besten in Europa. 1778 erbte er Bayern und zog nach München, und das Schloss verlor seinen Hof.'],
    ['In the Second World War bombs destroyed almost the whole palace. It was rebuilt, and in 1955 the later university moved in. The river wing got back its mansard roof only in 2006.','Im Zweiten Weltkrieg zerstörten Bomben fast das ganze Schloss. Es wurde wieder aufgebaut, und 1955 zog die spätere Universität ein. Sein Mansarddach erhielt der Rheinflügel erst 2006 zurück.']],
  sources:[['University of Mannheim: historical data at a glance','https://www.uni-mannheim.de/en/about/profile/history/historical-data-at-a-glance/'],['Staatliche Schlösser und Gärten: Zerstörung des Schlossflügels 1795','https://www.schloesser-und-gaerten.de/fileadmin/Presse/pressemeldungen/26_mannheim/ssg_schloss-mannheim_pm_zerstoerung-schlossfluegel-1795_201121.pdf'],['Staatliche Schlösser und Gärten Baden-Württemberg: Barockschloss Mannheim','https://www.schloss-mannheim.de/fileadmin/Broschueren/monumentflyer_2025-26_deutsch/ssg_barockschloss-mannheim_monumentbroschuere-D_2025.pdf'],['Universität Mannheim: Schloss Mannheim','https://www.uni-mannheim.de/campus/schloss-mannheim/']]
})
