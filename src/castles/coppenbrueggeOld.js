import {ASHLAR,FIELD,GLASS,IRON,LEAVES,PLAIN,PLASTER,TILES,within,WOOD} from './kit.js'

// Coppenbrügge in the 18th century: gatehouse and palace after a drawing of their front, dated to about 1700. The width of the gate,
// which still stands, gives its scale: 45 parts of the drawing are a metre. Depth, back and colours are guesses.
const OLD=[-1e4,1784],LIME='#e9e1cf',OAK='#5f4433',TILE='#9c5742',STONE='#a59c89',PALE='#bdb39d'
export function earlier({k,m,p,ground,GF,AX,F,front,spot,stone,item,tiled,ringed,NORTH,WEST,R,r,HOUSE,MOAT}){
  const {block,loose,arch}=m,up=([x,z],y)=>[x,y,z],[ax,az]=AX(0),[bx,bz]=GF.at(0),c=(ax-bx)*GF.d[0]+(az-bz)*GF.d[1]
  const both=(...q)=>{k.quad(...q);k.quad(...[...q].reverse())}
  /** Windows with a wooden cross and small panes. */
  const win=(f,list,y,w=1,h=1.8)=>list.flatMap(u=>{loose(LIME,PLAIN,()=>{block(f,u-.05,u+.05,y,y+h,.02,-.12);block(f,u-w/2,u+w/2,y+h*.58,y+h*.58+.09,.02,-.12)});return m.lights(f,u,y,{n:1,w,h,kind:'rect',deep:.16,over:false,sill:false,frame:[OAK,.1],bars:[4,6,LIME]})})
  /** One storey: sill, plate, posts, rails, and struts [from, to] that rise from left to right. */
  const storey=(f,a,b,y0,y1,posts,rails,struts=[],free=[])=>loose(OAK,PLAIN,()=>{
    block(f,a,b,y0,y0+.24,.08,-.03);block(f,a,b,y1-.22,y1,.08,-.03);const all=[a,...posts,b]
    for(const u of all)block(f,Math.max(a,u-.1),Math.min(b,u+.1),y0+.2,y1-.2,.05,-.03)
    for(let i=1;i<all.length;i++)for(const y of rails){const u=(all[i]+all[i-1])/2;if(!free.some(q=>u>q[0]&&u<q[1]&&y>q[2]&&y<q[3]))block(f,all[i-1],all[i],y-.08,y+.08,.045,-.03)}
    for(const [u,v] of struts)k.beam(spot(f,u,.02,y0+.22),spot(f,v,.02,y1-.2),.17,.06)
  })
  const hole=(list,y,w,h)=>list.map(u=>[u-w/2,u+w/2,y-.05,y+h+.05])
  /** A plastered wall between timbers with its windows. */
  const wall=(f,ring,open)=>k.using({ink:LIME,kind:PLASTER},()=>front(k,f,ring,open))

  k.using({span:OLD},()=>{
    item(['Gatehouse of the counts','Torhaus der Grafen'],['Above the gate rose a tall house with a clock in its gable and an open lantern. It was pulled down in the 19th century, only the lowest storey is left.','Über dem Tor stand ein hohes Haus mit einer Uhr im Giebel und einer offenen Laterne. Im 19. Jahrhundert wurde es abgerissen, nur das unterste Geschoss ist geblieben.'],()=>{
      const A=c-6.1,B=c+3.3,W=B-A,D=10,mid=W/2,f=F(GF.at(A,.02),GF.at(B,.02)),back=F(f.at(W,-D),f.at(0,-D)),left=F(f.at(0,-D),f.at(0)),right=F(f.at(W),f.at(W,-D))
      const g=u=>c+u-A,four=[g(-4.4),g(-2.45),g(-.43),g(1.6)],arched=[g(-4.1),g(-2.3),g(-.5),g(1.3)]
      stone(()=>{front(k,f,[[0,8.4],[W,8.4],[W,10.8],[0,10.8]],[...m.lights(f,g(-2.67),8.95,{n:1,w:1,h:1.2,kind:'rect',deep:.4,over:false,frame:[PALE,.16],bars:[4,4,LIME]}),...m.lights(f,g(.3),8.95,{n:1,w:1,h:1.2,kind:'rect',deep:.4,over:false,frame:[PALE,.16],bars:[4,4,LIME]})]);for(const e of [left,back,right])front(k,e,[[0,7.2],[e.long,7.2],[e.long,10.8],[0,10.8]])},STONE)
      stone(()=>k.quad(up(f.at(4,-.6),8.4),up(f.at(8,-.6),8.4),up(f.at(8,0),8.4),up(f.at(4,0),8.4)),STONE)
      loose(PALE,ASHLAR,()=>{for(let i=0;i<5;i++)for(const [e,u] of [[1,0],[-1,W]]){const l=i%2?.45:.75;block(f,e>0?u-.04:u-l,e>0?u+l:u+.04,8.5+i*.46,8.5+i*.46+.4,.07)}})
      wall(f,[[0,10.8],[W,10.8],[W,14.4],[0,14.4]],win(f,four,11.75,1,1.95));for(const e of [left,right])wall(e,[[0,10.8],[e.long,10.8],[e.long,14.4],[0,14.4]],win(e,[2,4.8,7.6],11.75,1,1.95))
      const step=1.25,B0=14.4,B1=18.35,T=22.1,gable=[[0,B0],[W,B0],[W-step,B1],[mid,T],[step,B1]]
      wall(f,gable,arched.flatMap(u=>m.lights(f,u,15.45,{n:1,w:.8,h:2,kind:'round',deep:.18,over:false,sill:false,bars:[2,5,LIME]})));wall(back,gable,win(back,[2.6,4.7,6.8],15.5,.9,1.5));wall(back,[[0,10.8],[W,10.8],[W,14.4],[0,14.4]],win(back,[1.8,4.7,7.6],11.75,1,1.95))
      const posts=four.flatMap(u=>[u-.62,u+.62]);storey(f,0,W,10.8,14.4,posts,[11.6,12.7],[[1,.15],[W-1.1,W-.15]],hole(four,11.75,1,1.95))
      for(const [e,q] of [[left,[2,4.8,7.6]],[right,[2,4.8,7.6]],[back,[1.8,4.7,7.6]]])storey(e,0,e.long,10.8,14.4,q.flatMap(u=>[u-.62,u+.62]),[11.6,12.7],[],hole(q,11.75,1,1.95))
      // Hoods over the arched windows, their sills, the clock and the mouldings of the gable.
      loose(PALE,PLAIN,()=>{for(const u of arched){for(const e of [-1,1]){block(f,u+e*.5-.09,u+e*.5+.09,15.35,17.2,.12);k.beam(spot(f,u+e*.62,.08,15.4),spot(f,u+e*.8,.08,15.75),.14,.14)}for(let i=0;i<8;i++){const a=j=>{const t=2.55-j/8*1.96;return spot(f,u+Math.cos(t)*.92,.14,16.95+Math.sin(t)*.72)};k.beam(a(i),a(i+1),.3,.16)}block(f,u-.72,u+.72,15.2,15.36,.18)}
        block(f,-.1,W+.1,14.3,14.52,.2);block(f,step-.35,W-step+.35,18.25,18.47,.22);arch(f,mid,19.3,19.75,.5,.14,.1,10);block(f,mid-.75,mid+.75,18.95,19.1,.16)})
      {const q=(a,n)=>spot(f,mid+Math.cos(a)*n,.07,19.75+Math.sin(a)*n);loose('#28303a',PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>q(i*.349,.46))));loose('#d2ab52',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(spot(f,mid+Math.cos(i*.5236)*.34,.09,19.75+Math.sin(i*.5236)*.34),spot(f,mid+Math.cos(i*.5236)*.42,.09,19.75+Math.sin(i*.5236)*.42),.04,.03);k.beam(spot(f,mid,.1,19.75),spot(f,mid-.1,.1,20.08),.05,.03);k.beam(spot(f,mid,.1,19.75),spot(f,mid+.22,.1,19.68),.05,.03)})}
      const P=(u,o,y)=>up(f.at(u,-o),y),o0=-.4,o1=D+.4
      for(const [a,b,y0,y1] of [[-.42,step-.08,B0-.1,B1+.05],[step-.34,mid,B1-.12,T+.12]]){tiled(P(a,o1,y0),P(a,o0,y0),P(b,o0,y1),P(b,o1,y1),TILE);tiled(P(W-a,o0,y0),P(W-a,o1,y0),P(W-b,o1,y1),P(W-b,o0,y1),TILE)}
      loose('#8a4a38',PLAIN,()=>k.beam(P(mid,o0,T+.18),P(mid,o1,T+.18),.3,.18))
      // The lantern: a slated foot, eight posts, a bell-shaped hood and the vane of the counts.
      const [x,z]=f.at(mid,-1),dark='#4a5054',turned=(list,n=8)=>{for(let i=1;i<list.length;i++)k.cone(x,z,list[i-1][0],list[i][0],list[i-1][1],list[i][1],n,{under:false})}
      loose(dark,PLAIN,()=>{k.cone(x,z,.72,.62,21,22.9,8);k.cone(x,z,.78,.78,22.9,23.04,8);k.cone(x,z,.62,.82,24.35,24.6,8);turned([[.86,24.6],[.8,24.8],[.5,25.2],[.42,25.6],[.4,25.85],[.2,26.2],[.07,26.6],[.05,28.6]])})
      loose(OAK,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.785+.39;k.cone(x+Math.cos(a)*.52,z+Math.sin(a)*.52,.06,.06,23,24.4,6)}});loose('#c9a24a',IRON,()=>{turned([[.05,27.1],[.17,27.25],[.05,27.42]]);const e=(u,y)=>spot(f,mid+u,-1,y);both(e(.05,27.9),e(.95,28),e(.8,28.25),e(.05,28.45))})
      loose('#8d3f34',PLAIN,()=>k.cone(x,z,.16,.24,23.4,23.75,8))
    })

    item(['Palace on the rampart','Schloss auf dem Wall'],['The house of Nassau-Orange lived in this half-timbered palace when they came to Coppenbrügge. The kingdom of Hanover bought it in 1822 and had it pulled down later.','In diesem Fachwerkschloss wohnte das Haus Nassau-Oranien, wenn es nach Coppenbrügge kam. Das Königreich Hannover kaufte es 1822 und ließ es später abreißen.'],()=>{
      const S=[-.35,3.4],Q=[-.687,.7266],L=26.1,D=9.4,J=8.6,f=F(S,[S[0]+Q[0]*L,S[1]+Q[1]*L]),back=F(f.at(L,-D),f.at(0,-D)),end=F(f.at(L),f.at(L,-D)),P=(u,o,y)=>up(f.at(u,-o),y)
      const base=8.35,E1=14.25,E2=15.8,M=18.3,T=20.1
      stone(()=>{front(k,f,[[0,6.2],[L,6.2],[L,base],[0,base]]);front(k,end,[[0,6.2],[D,6.2],[D,base],[0,base]]);front(k,back,[[0,5.6],[L,5.6],[L,base],[0,base]])},STONE)
      // Fronts: the lower wing beside the gate and the higher one behind it.
      const a1=[2.2,4.6,6.8],top=[10.5,15.1,16.65,19.65,22.6,24.1],low=[13.5,16.65,19.65,22.6,24.1],door=9.35
      wall(f,[[0,base],[L,base],[L,E2],[J,E2],[J,E1],[0,E1]],[...win(f,a1,8.95,1,1.75),...win(f,a1,12.05,1,1.65),...win(f,low,9.75,1.15,1.75),...win(f,top,13.25,1.25,2),...m.pane(f,door,8.4,.95,2.05,{back:'door',bars:null,frame:0,deep:.2})])
      const p1=a1.flatMap(u=>[u-.6,u+.6]),p2=[9.95,...low.flatMap(u=>[u-.68,u+.68])].filter((u,i,l)=>!i||u-l[i-1]>.3),p3=top.flatMap(u=>[u-.74,u+.74]).filter((u,i,l)=>!i||u-l[i-1]>.3)
      storey(f,0,J,base,11.1,p1,[9.7],[[3.75,3],[7.5,8.4]],hole(a1,8.95,1,1.75));storey(f,0,J,11.1,E1,p1,[12,13],[[3.75,3],[7.5,8.4]],hole(a1,12.05,1,1.65))
      storey(f,J,L,base,12,p2,[9.55,10.7],[[11.2,12.7],[15.8,14.3],[17.5,18.8],[21.8,20.5],[24.9,25.95]],[...hole(low,9.75,1.15,1.75),[8.8,9.9,8.3,10.5]]);storey(f,J,L,12,E2,p3,[13.05,14.4],[[9.7,8.7],[12.6,13.9],[18.9,17.5],[21.8,20.5],[24.9,25.95]],hole(top,13.25,1.25,2))
      // The end and the back are not on the drawing.
      const e1=[1.7,4.7,7.7],b1=[2,5,8,11,14,18.6,21.2,23.6];wall(end,[[0,base],[D,base],[D,E2],[0,E2]],[...win(end,e1,9.75,1.1,1.75),...win(end,e1,13.25,1.1,2)]);wall(back,[[0,base],[L,base],[L,E1],[L-J,E1],[L-J,E2],[0,E2]],[...win(back,b1.slice(0,5),9.75,1.1,1.75),...win(back,b1.slice(0,5),13.25,1.1,2),...win(back,b1.slice(5),9,1,1.7),...win(back,b1.slice(5),12.05,1,1.65)])
      for(const [q,l,x0,x1] of [[end,e1,0,D],[back,b1.slice(0,5),0,L-J]]){const o=l.flatMap(u=>[u-.66,u+.66]);storey(q,x0,x1,base,12,o,[9.55,10.7],[],hole(l,9.75,1.1,1.75));storey(q,x0,x1,12,E2,o,[13.05,14.4],[],hole(l,13.25,1.1,2))}
      {const l=b1.slice(5),o=l.flatMap(u=>[u-.6,u+.6]);storey(back,L-J,L,base,11.1,o,[9.9],[],hole(l,9,1,1.7));storey(back,L-J,L,11.1,E1,o,[12,13],[],hole(l,12.05,1,1.65))}
      wall(F(f.at(0,-D),f.at(0)),[[0,7.5],[D,7.5],[D,E1],[D-1.35,M],[D/2,T],[1.35,M],[0,E1]],[])
      // A mansard roof: the steep lower slope starts deeper over the low wing. The free end is hipped.
      const i=1.35,h=D/2,z=.45
      for(const [u0,u1,y] of [[-.2,J,E1],[J,L,E2]]){const e=u1===L?z:0,g=u1===L?i:0;tiled(P(u0,-z,y-.15),P(u1+e,-z,y-.15),P(u1-g,i,M),P(u0,i,M),TILE);tiled(P(u1+e,D+z,y-.15),P(u0,D+z,y-.15),P(u0,D-i,M),P(u1-g,D-i,M),TILE)}
      tiled(P(L+z,-z,E2-.15),P(L+z,D+z,E2-.15),P(L-i,D-i,M),P(L-i,i,M),TILE);tiled(P(-.2,i-.25,M-.08),P(L-i+.25,i-.25,M-.08),P(L-h+.6,h,T),P(-.2,h,T),TILE);tiled(P(L-i+.25,D-i+.25,M-.08),P(-.2,D-i+.25,M-.08),P(-.2,h,T),P(L-h+.6,h,T),TILE)
      k.using({ink:TILE,kind:TILES,loose:'roof'},()=>k.tri(P(L-i+.25,i-.25,M-.08),P(L-i+.25,D-i+.25,M-.08),P(L-h+.6,h,T),[[0,0],[D-2*i,0],[(D-2*i)/2,3.4]]))
      k.using({ink:LIME,kind:PLASTER},()=>{for(const [o,s] of [[-.02,1],[D+.02,-1]]){const q=[P(J,o,E1-.1),P(J,o,E2),P(J,o+s*1.75,M-.05),P(J,o+s*1.75,E1-.1)];both(...q)}})
      loose(PALE,PLAIN,()=>{block(f,-.1,J,E1-.12,E1+.1,.2);block(f,J-.1,L+.15,E2-.12,E2+.1,.2);block(end,-.1,D+.1,E2-.12,E2+.1,.2);k.beam(P(-.2,i-.2,M+.02),P(L-i+.2,i-.2,M+.02),.26,.2)})
      // Small dormers with sloping roofs, and four chimneys.
      for(const [u,y] of [[1.9,15.5],[5.2,15.5],[10,16.75],[17.1,16.75],[23.8,16.75]]){const eave=u<J?E1:E2,o=(y-eave)/(M-eave)*(i+z)-z,g=F(f.at(u-.55,-o+.12),f.at(u+.55,-o+.12));loose(OAK,WOOD,()=>k.solid([g.at(0),g.at(1.1),g.at(1.1,-1.1),g.at(0,-1.1)],y-.1,y+.85));loose('#39424a',GLASS,()=>block(g,.25,.85,y+.12,y+.68,.03,0));tiled(spot(g,-.12,.2,y+.8),spot(g,1.22,.2,y+.8),spot(g,1.22,-1.3,y+1.28),spot(g,-.12,-1.3,y+1.28),TILE)}
      for(const u of [1.2,6.4,12.6,23]){const w=f.frame(u,-h);k.using({ink:'#8f5a47',kind:PLASTER},()=>{k.box(w,1,.75,T-1,T+.9);k.box(w,1.25,1,T+.72,T+.95)})}
      // Clipped trees in a row before the house.
      for(let j=0;j<8;j++){const [x,q]=f.at(10.6+j*2.3,1.5),y=ground(x,q);loose('#6a5540',WOOD,()=>k.cone(x,q,.05,.04,y-.1,y+.55,6));loose('#54703c',LEAVES,()=>{k.cone(x,q,.36,.3,y+.45,y+.8,8);k.cone(x,q,.3,0,y+.8,y+1.45,8)})}
    })

    // The older ground floor under the later courthouse shut the court.
    stone(()=>{const f=F(HOUSE[0],HOUSE[1]);front(k,f,[[0,1.5],[f.long,1.5],[f.long,8.1],[0,8.1]]);k.quad(up(f.at(0),8.1),up(f.at(f.long),8.1),up(f.at(f.long,-.8),8.1),up(f.at(0,-.8),8.1));k.quad(up(f.at(f.long,-.8),7),up(f.at(0,-.8),7),up(f.at(0,-.8),8.1),up(f.at(f.long,-.8),8.1))},STONE)
    loose('#66793f',LEAVES,()=>{const f=F(HOUSE[0],HOUSE[1]);k.quad(up(f.at(-1,-.7),7.9),up(f.at(f.long+1,-.7),7.9),up(f.at(f.long+1,-9.4),7.9),up(f.at(-1,-9.4),7.9))})
    // Loopholes for guns: a slot above a round hole.
    loose('#14110f',PLAIN,()=>{for(const [q,e,l] of [[NORTH,R+.12,[[300,6.5],[20,6.5]]],[WEST,r+.12,[[299,5.6],[340,5.6]]]])for(const [b,y] of l){const a=b/57.2958,n=[Math.sin(a),-Math.cos(a)],o=[q[0]+n[0]*e,q[1]+n[1]*e],at=(u,v)=>[o[0]-n[1]*-u,v,o[1]-n[0]*u];k.polygon(Array.from({length:14},(_,i)=>at(Math.cos(i*.4488)*.33,y+Math.sin(i*.4488)*.33)));k.polygon([at(-.1,y),at(.1,y),at(.1,y+1.05),at(-.1,y+1.05)])}})

    item(['Wooden bridge','Holzbrücke'],['Until the 1780s a bridge of timber led over the moat. Its last piece before the gate could be raised.','Bis in die 1780er Jahre führte eine Brücke aus Holz über den Graben. Ihr letztes Stück vor dem Tor ließ sich hochziehen.'],()=>{
      const y=t=>2.6-.4*Math.min(1,t/16),q=(t,o,h)=>up(AX(-t,o),h);loose('#7d6248',WOOD,()=>{for(let t=.1;t<27;t+=.34)k.beam(q(t,-1.6,y(t)),q(t,1.6,y(t)),.3,.1)})
      loose('#5f4836',WOOD,()=>{for(const o of [-1.45,1.45]){k.beam(q(5,o,2.35),q(27,o,2.1),.26,.26);for(let t=5.2;t<27;t+=2.7){k.beam(q(t,o,within(MOAT,...AX(-t,o))?-.5:1.4),q(t,o,3.35),.2,.2)}for(const h of [.55,1.05])k.beam(q(5.2,o,y(5)+h),q(26.9,o,y(26)+h),.11,.13)}for(let t=5.2;t<27;t+=2.7)k.beam(q(t,-1.6,1.95),q(t,1.6,1.95),.24,.24)})
      loose('#3a3d3f',IRON,()=>{for(const o of [-1.3,1.3])k.beam(q(4.8,o,2.6),q(-.1,o,6.3),.05,.05)})
    })
  })
}
