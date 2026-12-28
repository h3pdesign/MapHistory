import {arc,at,CLOTH,DARK,frame,IRON,LEAVES,PLAIN,PLASTER,SOIL,THATCH,WATTLE,WOOD} from './kit.js'
import {chance} from './viking.js'

// What fills the town of Hedeby: things in the yards, workshops, goods on the quay, and the museum of today. Used by haithabuTown.js and haithabu.js.
// Places are frames (kit.js): a runs along the frame, b to its right, h is the height above the ground there.
export function life(k,G,own,t){
  const {loose,both,house,beast,fence,mound}=t,{person,barrel}=own,Y=f=>G(f.x,f.z)+.16
  const place=(f,y=Y(f))=>(a,b,h)=>{const [x,z]=at(f,a,b);return [x,y+h,z]},wood=(draw,ink='#75624a')=>loose(ink,WOOD,draw)
  const box=(f,a,b,l,w,h0,h1,y=Y(f),turn=0)=>k.box(frame(...at(f,a,b),f.turn+turn),l,w,y+h0,y+h1),drum=(f,a,b,r0,r1,h0,h1,n=8,y=Y(f))=>k.cone(...at(f,a,b),r0,r1,y+h0,y+h1,n,{under:false})
  const man=(f,a,b,turn,look={},h=0)=>person(...at(f,a,b),f.turn+turn,{y:Y(f)+h,...look})
  /** A line of posts with a bar, from it hang cloths or fish. */
  const rack=(f,l,what,i=0,h=1.7)=>{const c=place(f);wood(()=>{for(const s of [-1,1])k.beam(c(s*l/2,0,-.3),c(s*l/2,0,h+.1),.1);for(const e of what==='fish'?[.55,1]:[1])k.beam(c(-l/2-.2,0,h*e),c(l/2+.2,0,h*e),.07)})
    if(what==='fish')loose('#a89f8c',CLOTH,()=>{for(const e of [.55,1])for(let u=-l/2+.25;u<l/2-.1;u+=.3)both(c(u,.04,h*e-.55),c(u+.15,.04,h*e-.55),c(u+.12,.04,h*e),c(u+.03,.04,h*e))})
    else if(what==='net')loose('#8d8266',WATTLE,()=>{for(let j=0;j<4;j++){const e=v=>[-l/2+l*v/4,h-.1-.35*Math.sin(v/4*3.14)];const [a,p]=e(j),[b,q]=e(j+1);both(c(a,.05,p-1.15),c(b,.05,q-1.15),c(b,.05,q),c(a,.05,p))}})
    else for(let j=0;j<3;j++)loose(['#b5573f','#d6cbb0','#5b7386','#c69a3f','#7c8052'][(i+j)%5],CLOTH,()=>{const u=-l/2+.3+j*(l-.4)/3,w=(l-.4)/3-.2;both(c(u,.06,h-1.05-chance(i+j)*.3),c(u+w,.06,h-1.05-chance(i+j)*.3),c(u+w,.03,h+.02),c(u,.03,h+.02))})}
  /** Beds of cabbage, beans or herbs within wattle. */
  const bed=(f,l,w,i=0)=>{const c=place(f),q=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]];loose('#8a7050',WATTLE,()=>q.forEach((p,j)=>{const r=q[(j+1)%4],L=Math.hypot(r[0]-p[0],r[1]-p[1]);both(c(...p,-.1),c(...r,-.1),c(...r,.26),c(...p,.26),)}));loose('#574632',SOIL,()=>k.quad(c(-l/2,w/2,.2),c(l/2,w/2,.2),c(l/2,-w/2,.2),c(-l/2,-w/2,.2)))
    loose(['#6f8f45','#8aa04c','#5c7d4a'][i%3],LEAVES,()=>{for(let r=0;r<2;r++)for(let u=-l/2+.3;u<l/2-.1;u+=.42)drum(f,u,(r-.5)*w*.46,.19,.03,.16,.5+chance(u+i)*.2,5)})}
  const hay=(f,r=1.2,h=2.3)=>{loose('#b09a58',THATCH,()=>{drum(f,0,0,r*.85,r,0,h*.45,9);drum(f,0,0,r,0,h*.45,h,9)});wood(()=>{const c=place(f);k.beam(c(0,0,h-.2),c(0,0,h+.4),.08)})}
  /** An oven of clay with its fire. */
  const oven=(f,r=.62)=>{loose('#b08a5c',PLASTER,()=>{drum(f,0,0,r,r*.92,-.1,r*.6,9);drum(f,0,0,r*.92,r*.5,r*.6,r*1.1,9);drum(f,0,0,r*.5,.1,r*1.1,r*1.28,9)});const c=place(f);loose('#1a1411',DARK,()=>k.quad(c(r+.02,.2,.02),c(r+.02,-.2,.02),c(r*.94,-.16,.36),c(r*.94,.16,.36)));loose('#ffb14a',PLAIN,()=>k.quad(c(r+.04,.13,.03),c(r+.04,-.13,.03),c(r+.02,-.05,.15),c(r+.02,.05,.15)))}
  /** An upright loom, its cloth half done, the warp drawn tight by weights. */
  const loom=(f,i=0,l=1.6)=>{const c=place(f);wood(()=>{for(const s of [-1,1])k.beam(c(s*l/2,.35,0),c(s*l/2,0,2),.1);k.beam(c(-l/2-.2,0,1.96),c(l/2+.2,0,1.96),.13);k.beam(c(-l/2,.22,.75),c(l/2,.22,.75),.07)})
    loose(['#a5453a','#4f6a85','#c39a42','#6f7c4d'][i%4],CLOTH,()=>both(c(-l/2+.15,.12,1.25),c(l/2-.15,.12,1.25),c(l/2-.15,.02,1.95),c(-l/2+.15,.02,1.95)));loose('#d9d0ba',CLOTH,()=>{for(let u=-l/2+.18;u<l/2-.1;u+=.16)both(c(u,.27,.3),c(u+.05,.27,.3),c(u+.05,.12,1.25),c(u,.12,1.25))});loose('#9a6f4d',PLAIN,()=>k.beam(c(-l/2+.15,.28,.25),c(l/2-.15,.28,.25),.12,.13))}
  const logs=(f,l=1.6,n=3,ink='#8b7250')=>wood(()=>{for(let r=0;r<n;r++)for(let j=0;j<n-r;j++){const c=place(f),b=(j-(n-r-1)/2)*.27;k.beam(c(-l/2+chance(r+j)*.15,b,.12+r*.22),c(l/2-chance(r+j+.5)*.15,b,.12+r*.22),.23)}},ink)
  const block=f=>{wood(()=>drum(f,0,0,.3,.28,0,.5,7),'#9a8158');const c=place(f);wood(()=>{k.beam(c(.05,0,.5),c(.45,.12,.95),.05);for(let i=0;i<4;i++)k.beam(c(.5+chance(i)*.3,-.5+i*.3,.07),c(.95+chance(i+.3)*.2,-.4+i*.3,.07),.13)},'#a98d62')}
  const hens=(f,i)=>{for(let j=0;j<4;j++){const g=frame(...at(f,(chance(i+j)-.5)*2.4,(chance(i+j+.5)-.5)*2),chance(i+j*.7)*360),c=place(g);loose(['#b5652f','#e2d9c4','#5a4331','#8c4a2a'][(i+j)%4],CLOTH,()=>{k.beam(c(-.17,0,.2),c(.12,0,.2),.17,.2);k.beam(c(.1,0,.25),c(.2,0,.4),.07,.09)})}}
  const quern=f=>loose('#77746e',PLAIN,()=>{drum(f,0,0,.36,.34,0,.22,9);drum(f,0,0,.3,.28,.22,.36,9);wood(()=>{const c=place(f);k.beam(c(.2,0,.34),c(.2,0,.62),.05)})})
  /** A shed: a slope of thatch on posts, high in front, where a is greatest. */
  const shed=(f,l,w,hi=2.7,lo=1.7,reed='#8b7f69')=>{const c=place(f),o=.4,d=(hi-lo)/l*o;wood(()=>{for(const a of l>5?[-1,0,1]:[-1,1])for(const s of [-1,1])k.beam(c(a*l/2,s*w/2,-.4),c(a*l/2,s*w/2,(hi+lo)/2+a*(hi-lo)/2),.16);for(const a of [-1,1])k.beam(c(a*l/2,-w/2-.2,(hi+lo)/2+a*(hi-lo)/2),c(a*l/2,w/2+.2,(hi+lo)/2+a*(hi-lo)/2),.16)})
    loose(reed,THATCH,()=>{const q=[c(l/2+o,-w/2-o,hi+d),c(-l/2-o,-w/2-o,lo-d),c(-l/2-o,w/2+o,lo-d),c(l/2+o,w/2+o,hi+d)].reverse(),up=q.map(([x,y,z])=>[x,y+.26,z]),uv=[[0,l],[0,0],[w,0],[w,l]].reverse();k.quad(...up,uv);k.quad(...[...q].reverse(),[...uv].reverse());for(let i=0;i<4;i++)k.quad(q[i],q[(i+1)%4],up[(i+1)%4],up[i],[[0,0],[w,0],[w,.26],[0,.26]])})}
  const wall=(f,a0,b0,a1,b1,h0,h1,ink='#8a7050',kind=WATTLE)=>{const c=place(f),l=Math.hypot(a1-a0,b1-b0),q=[c(a0,b0,h0),c(a1,b1,h0),c(a1,b1,h1),c(a0,b0,h1)],uv=[[0,h0],[l,h0],[l,h1],[0,h1]];loose(ink,kind,()=>{k.quad(...q,uv);k.quad(q[1],q[0],q[3],q[2],[uv[1],uv[0],uv[3],uv[2]])})}
  const fire=(f,a=0,b=0,r=.4)=>{const c=place(f);loose('#8d867a',PLAIN,()=>{for(let i=0;i<7;i++){const e=i*.898;box(f,a+Math.cos(e)*r,b+Math.sin(e)*r,.24,.2,0,.17,Y(f),i*51)}});loose('#ff9a35',PLAIN,()=>drum(f,a,b,r*.5,.02,.05,.42,5));wood(()=>{for(let i=0;i<3;i++){const e=i*1.05+.3;k.beam(c(a-Math.cos(e)*r*.8,b-Math.sin(e)*r*.8,.08),c(a+Math.cos(e)*r*.8,b+Math.sin(e)*r*.8,.12),.1)}},'#3b2c20')}

  /** Two things of a household in a yard: f its frame, d the edge of the house, wide the plot. */
  const clutter=(f,d,plot,i)=>{for(const s of [-1,1]){
    const n=Math.floor(chance(i+s*.31)*13),e=i+s*7,g=frame(...at(f,d+2.5,s*plot*.24),f.turn+90)
    if(n<3)bed(g,2.5,1.3,Math.floor(e));else if(n===3)rack(g,2.5,'cloth',Math.floor(Math.abs(e)));else if(n===4)rack(g,2.2,'fish');else if(n===5)hay(g,.95,1.9);else if(n===6)oven(frame(g.x,g.z,f.turn+180));else if(n===7){t.beast(g.x,g.z,chance(e)*360,.62,'#b98b78');wood(()=>box(g,.9,.3,1,.32,0,.28))}
    else if(n===8)hens(g,Math.abs(Math.floor(e)));else if(n===9){block(g);logs(frame(...at(g,0,-1),g.turn),1.4)}else if(n===10)loom(g,Math.abs(Math.floor(e)));else if(n===11)quern(g);else logs(g,2,4)
  }}

  /* ---- Workshops. Each needs a free place of about 9 by 8 metres. ---- */
  const smithy=f=>{
    const c=place(f);shed(frame(...at(f,-1.5,0),f.turn),4.2,6,3.1,2);wall(f,-3.6,-3,-3.6,3,-.2,1.9);
    loose('#87796a',PLAIN,()=>box(f,-2,-1.5,1.3,1.5,-.1,.75));loose('#ff8a2a',PLAIN,()=>drum(f,-2,-1.5,.36,.05,.75,1,7));loose('#231d19',DARK,()=>drum(f,-2,-1.5,.55,.36,.74,.79,8))
    // Bellows of leather, anvil on its block, a barrel to quench, bars and slag.
    loose('#7a4c30',CLOTH,()=>{for(const b of [-2.55,-2.95])k.beam(c(-2,b+.1,.85),c(-2.9,b,.95),.34,.42)});wood(()=>{box(f,-.2,-.8,.5,.5,0,.58);k.beam(c(.3,.4,.75),c(1.7,.4,.75),.7,.08);for(const a of [.4,1.6])k.beam(c(a,.4,0),c(a,.4,.72),.1)});loose('#565a5c',IRON,()=>{box(f,-.2,-.8,.44,.2,.58,.78);for(let i=0;i<5;i++)k.beam(c(.45+i*.2,.2,.82),c(.5+i*.2,.65,.82),.05);for(let i=0;i<4;i++)k.beam(c(2.2,1.6+i*.16,.1),c(3.4,1.65+i*.16,.1),.09)});loose('#ff7a22',PLAIN,()=>k.beam(c(-.45,-.8,.8),c(.15,-.8,.8),.06,.05))
    barrel(...at(f,.7,-2),Y(f));loose('#2e2925',PLAIN,()=>drum(f,3,-2.4,.9,.15,0,.5,8));man(f,.5,-.8,270,{coat:'#6a4a34'});man(f,-2.9,-2,60,{coat:'#8a7a66'},0);man(f,3,1.1,250,{coat:'#39506b',cloak:'#7d2f2a'})
  }
  const beads=f=>{
    const c=place(f);shed(frame(...at(f,-1.4,0),f.turn),3.8,6,2.7,1.8,'#94866c');wall(f,-3.3,-3,-3.3,3,-.2,1.7);oven(frame(...at(f,-.4,-1.6),f.turn),.5);wood(()=>{k.beam(c(-.4,.3,.72),c(-.4,2.6,.72),.8,.07);for(const b of [.4,2.5])k.beam(c(-.4,b,0),c(-.4,b,.7),.1);k.beam(c(1.9,-.8,.42),c(1.9,.8,.42),.35,.07);for(const b of [-.7,.7])k.beam(c(1.9,b,0),c(1.9,b,.42),.08)})
    ;['#2f6fb0','#d9a12b','#b8372f','#3e8f5a','#e8e2cf','#d9a12b'].forEach((ink,i)=>loose(ink,PLAIN,()=>{for(let j=0;j<3;j++)drum(f,-.65+j*.24,.55+i*.36,.055,.05,.76,.84,5)}));loose('#c98a2c',PLAIN,()=>{for(let i=0;i<5;i++)drum(f,1.8+chance(i)*.25,-.6+i*.28,.09,.03,.46,.56,5)})
    loose('#8f6a4c',PLASTER,()=>{for(let i=0;i<5;i++)drum(f,-2.7,-1+i*.6,.13,.17,0,.24,7)});man(f,.5,-1.6,270,{coat:'#9a7a3c'});man(f,.5,1.4,270,{coat:'#5b7386'});man(f,2.7,.3,260,{coat:'#7d2f2a',cloak:'#c9b790'})
  }
  const combs=f=>{
    const c=place(f);shed(frame(...at(f,-1.4,0),f.turn),3.8,6,2.7,1.8,'#81745f');wall(f,-3.3,-3,-3.3,3,-.2,1.7,'#a08a68',WOOD);wood(()=>{k.beam(c(-.2,-2.3,.74),c(-.2,.2,.74),.85,.09);for(const b of [-2.2,.1])k.beam(c(-.2,b,0),c(-.2,b,.7),.12);k.beam(c(1.6,1.2,.45),c(1.6,2.4,.45),.4,.08);drum(f,1.6,1.8,.22,.2,0,.42,6)})
    // Antlers in a heap, combs and plates on the bench, leather over a trestle.
    loose('#d8ccb0',PLAIN,()=>{for(let i=0;i<9;i++){const e=chance(i)*6.28,a=2.3+chance(i+.2)*.8,b=-2+chance(i+.4)*1.1,h=.08+(i%3)*.14,p=c(a+Math.cos(e)*.5,b+Math.sin(e)*.5,h+.12);k.beam(c(a,b,h),p,.05);k.beam(p,c(a+Math.cos(e+.7)*.8,b+Math.sin(e+.7)*.8,h+.32),.04);k.beam(p,c(a+Math.cos(e-.5)*.75,b+Math.sin(e-.5)*.75,h+.1),.04)}for(let i=0;i<6;i++)k.beam(c(-.4+(i%2)*.35,-2+i*.36,.81),c(-.22+(i%2)*.35,-1.98+i*.36,.81),.07,.03)})
    loose('#8a5a38',CLOTH,()=>{both(c(-1.6,1.4,.3),c(-1.6,2.7,.3),c(-1.9,2.7,1.1),c(-1.9,1.4,1.1));for(let i=0;i<4;i++)k.beam(c(-.3,.6+i*.3,.05),c(-.04,.62+i*.3,.05),.1,.1)});man(f,.6,-1.2,270,{coat:'#6d6a3e'});man(f,1.1,1.8,280,{coat:'#8a5a45'});man(f,3.1,.2,265,{coat:'#c9b790'});hens(frame(...at(f,3,2.4),0),3)
  }
  /** A house with one slope of its roof left off: hearth, benches, bed, loom, stores. */
  const hall=(f,l=13,w=5.8)=>{
    house(f.x,f.z,f.turn,l,w,7003,{bare:true,doors:[[2,-3.6]],gables:'board',moss:false});const c=place(f),b=w/2-.75
    for(const s of [-1,1])wood(()=>box(f,s>0?1.2:.4,s*b,s>0?7:9,1.1,.02,.42));['#9b8468','#5d4a3a','#c9bda4','#7a5d42','#b3a184'].forEach((ink,i)=>loose(ink,CLOTH,()=>box(f,-3.2+i*1.7,i%2?b:-b,1.15,.95,.42,.5,Y(f),(chance(i)-.5)*14)))
    fire(f,.4,0,.62);wood(()=>{k.beam(c(.4,-.8,0),c(.4,0,2),.07);k.beam(c(.4,.8,0),c(.4,0,2),.07);k.beam(c(-.2,0,0),c(.4,0,2),.07);for(const a of [-l/6,l/6])for(const v of [-1.25,1.25])k.beam(c(a,v,0),c(a,v,3.1),.18)},'#5f4d39');loose('#3c3a38',IRON,()=>{k.beam(c(.4,0,1.95),c(.4,0,1.05),.03);drum(f,.4,0,.18,.29,.72,1.05,9)})
    // Bed with its boards, loom by the light of the smoke hole, table, chest, sacks and pots.
    wood(()=>{const e=l/2-1.35;for(const v of [-.1,-2.2])k.beam(c(e-1,v,.55),c(e+1,v,.55),.07,.4);for(const a of [-1,1])k.beam(c(e+a,-2.2,.62),c(e+a,-.1,.62),.07,.6);for(const a of [-1,1])for(const v of [-2.2,-.1])k.beam(c(e+a,v,0),c(e+a,v,1.25),.11);k.beam(c(-3.6,-.45,.72),c(-1.7,-.45,.72),.75,.07);for(const a of [-3.4,-1.9])k.beam(c(a,-.45,0),c(a,-.45,.7),.12);box(f,-5.3,-1.7,1.1,.6,0,.55)},'#6d5943');loose('#a5453a',CLOTH,()=>box(f,l/2-1.35,-1.15,1.9,2,.4,.68));loose('#e0d7c2',CLOTH,()=>box(f,l/2-.8,-1.15,.6,1.6,.68,.8))
    loom(frame(...at(f,-4.2,1.2),f.turn+180),1,1.9);loose('#b3a27f',CLOTH,()=>{for(let i=0;i<4;i++)drum(f,4.4+(i%2)*.6,1.1+(i>1?.55:0),.26,.13,0,.6,7)});loose('#8f5f43',PLASTER,()=>{for(let i=0;i<4;i++){drum(f,-3.3+i*.42,-.45,.06,.09,.76,.9,6);drum(f,-5.8+i*.4,-2.4,.13,.2,0,.34,7)}})
    ;['#b5443a','#d9b04a'].forEach((ink,i)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:12},(_,j)=>c(-1+i*2.6+Math.cos(j*.5236)*.42,-w/2+.17,1.35+Math.sin(j*.5236)*.42)).reverse())));man(f,1.6,-.5,250,{coat:'#8a5a45',size:.95});man(f,-4.2,.2,180,{coat:'#5b7386',size:.95});man(f,-2.6,.6,0,{coat:'#9a7a3c'});man(f,2.3,.9,300,{coat:'#c9b790',size:.62})
  }
  /** A house being built: posts, wattle, the first clay and the first reed. */
  const site=(f,l=11,w=5.4)=>{
    const c=place(f),E=2,T=5,a=l/2,b=w/2;wood(()=>{for(let i=0;i<=5;i++){const u=-a+l*i/5;for(const s of [-1,1]){k.beam(c(u,s*b,-.4),c(u,s*b,E),.17);k.beam(c(u,s*(b+.5),E-.5),c(u,-s*.12,T+.15),.13)}k.beam(c(u,-b,E+.05),c(u,b,E+.05),.15)}for(const s of [-1,1])k.beam(c(-a-.2,s*b,E),c(a+.2,s*b,E),.18);k.beam(c(-a-.3,0,T),c(a+.3,0,T),.17);for(const s of [-1,1])for(const e of [.2,.45,.7])k.beam(c(-a,s*b*(1-e),E+3*e+.12),c(a,s*b*(1-e),E+3*e+.12),.06)},'#a88c62')
    wall(f,-a,-b,a,-b,-.2,1.9);wall(f,-a,-b,-a,b,-.2,1.9);wall(f,-a,b,-a+l*.4,b,-.2,1.9);wall(f,-a+l*.4,b,-a+l*.6,b,-.2,.8);wall(f,-a,-b-.06,-a+l*.55,-b-.06,-.2,1.7,'#a97f4e',PLASTER);wall(f,-a-.06,-b,-a-.06,.4,-.2,1.5,'#a97f4e',PLASTER)
    loose('#b8a677',THATCH,()=>{const e=l*.42;for(const s of [-1,1]){const q=[c(-s*a-(s>0?.35:-e+l),s*(b+.5),E-.42),c(s>0?-a+e:-a-.35,s*(b+.5),E-.42),c(s>0?-a+e:-a-.35,s*b*.42,E+1.95),c(s>0?-a-.35:-a+e,s*b*.42,E+1.95)];both(...q,);}})
    // Reed in bundles, clay in its pit, timber, a ladder.
    loose('#bda972',THATCH,()=>{for(let i=0;i<9;i++)k.beam(c(a+1.2+(i%3)*.5,-1.9,.24+Math.floor(i/3)*.42),c(a+1.2+(i%3)*.5,-.1,.24+Math.floor(i/3)*.42),.44)});loose('#8f6a40',SOIL,()=>k.polygon(arc(...at(f,-1,b+2),1.1,0,360,10).map(([x,z])=>[x,Y(f)+.04,z]).reverse()));logs(frame(...at(f,a+1.6,1.6),f.turn+90),3,3,'#b0956a');wood(()=>{for(const s of [-.22,.22])k.beam(c(2+s,-b-1.7,0),c(2+s,-b-.35,2.9),.07);for(let i=1;i<7;i++)k.beam(c(1.78,-b-1.7+i*.193,i*.41),c(2.22,-b-1.7+i*.193,i*.41),.05)},'#b0956a')
    man(f,-1,b+1.4,180,{coat:'#8a7a66'});man(f,-2.2,b+.5,200,{coat:'#6d6a3e'});man(f,2,-b-1.35,90,{coat:'#7d2f2a'},.95);man(f,a+1.4,.6,300,{coat:'#39506b'})
  }
  /** A small church of staves with a chancel, its bell in a frame. */
  const church=f=>{
    house(f.x,f.z,f.turn,10,6,7101,{wall:'stave',rise:4.6,eaves:2.6,doors:[[0,0]],moss:false,ink:'#6f5a42'});const n=frame(...at(f,6.9,0),f.turn);house(n.x,n.z,f.turn,4,4.2,7102,{wall:'stave',rise:3.1,eaves:2.1,doors:[],moss:false});const c=place(f)
    wood(()=>{for(const [a,h] of [[-5.45,8.05],[9.3,5.9]]){k.beam(c(a,0,h-1),c(a,0,h+.6),.11);k.beam(c(a,-.36,h+.2),c(a,.36,h+.2),.11)}const q=(a,b,h)=>c(-3+a,6+b,h);for(const s of [-1,1]){k.beam(q(0,s*.75,-.3),q(0,s*.75,2.9),.18);k.beam(q(-.8,s*.75,0),q(0,s*.75,1.7),.12);k.beam(q(.8,s*.75,0),q(0,s*.75,1.7),.12)}k.beam(q(0,-1,2.85),q(0,1,2.85),.18)},'#6b573f')
    loose('#8a7a45',PLAIN,()=>{drum(f,-3,6,.24,.19,2.2,2.36,10);drum(f,-3,6,.19,.13,2.36,2.62,10);drum(f,-3,6,.13,.04,2.62,2.74,10)});for(let i=0;i<6;i++)mound(...at(f,-2+i*2.1,-5.6-chance(i)*1.2),1.1,.4);man(f,-7,.6,90,{coat:'#4a4038',cloak:'#4a4038'});man(f,-3,7.2,180,{coat:'#8a7a66'});fence([at(f,-6.6,8),at(f,10,8),at(f,10,-8),at(f,-8.5,-8),at(f,-8.5,4)],{h:.9})
  }
  /** Al-Tartushi's poles: the beast given to the gods hangs before the yard. */
  const offering=f=>{const c=place(f);fence([at(f,-3,-3),at(f,-3,-.9)]);fence([at(f,-3,.9),at(f,-3,3)]);wood(()=>{for(const s of [-1,1])k.beam(c(-3,s*.9,-.3),c(-3,s*.9,2.6),.16);k.beam(c(-3,-1.1,2.55),c(-3,1.1,2.55),.16);k.beam(c(-1.2,0,-.3),c(-1.2,0,3.4),.13);k.beam(c(-1.2,0,3.2),c(-.3,0,3.35),.1)});loose('#cfc4ae',CLOTH,()=>{k.beam(c(-.35,0,3.1),c(-.35,0,2.1),.32,.42);k.beam(c(-.35,0,2.15),c(-.15,0,1.75),.2,.22);for(const [a,b] of [[-.5,.1],[-.5,-.1],[-.2,.1],[-.2,-.1]])k.beam(c(a,b,3.05),c(a,b,3.5),.07)})
    man(f,.8,-.9,280,{coat:'#c9b790',cloak:'#7d2f2a'});man(f,1.1,.5,265,{coat:'#5b7386'});man(f,2.2,-.2,270,{coat:'#6d6a3e'});fire(f,.3,2)}
  /** A ship on the slip: keel, stems and ribs stand, the lowest strakes are on. */
  const slip=(f,l=15,w=3.6)=>{
    const c=place(f),H=.55,rows=i=>{const e=-1+2*i/12,v=w/2*(1-Math.abs(e)**2.6),lift=1.5*Math.abs(e)**4;return [[0,H+lift*.7],[v*.6,H+.18+lift*.8],[v*.93,H+.75+lift*.8],[v,H+1.45+lift*.6]].map(([b,h])=>[e*l/2,b,h])}
    wood(()=>{k.beam(c(-l*.44,0,H),c(l*.44,0,H),.2,.24);for(const s of [-1,1]){k.beam(c(s*l*.44,0,H),c(s*l*.5,0,H+1),.16,.22);k.beam(c(s*l*.5,0,H+1),c(s*l*.515,0,H+2.3),.14,.2)}for(let i=1;i<12;i++)for(const s of [-1,1]){const r=rows(i);for(let j=1;j<4;j++)k.beam(c(r[j-1][0],s*r[j-1][1],r[j-1][2]),c(r[j][0],s*r[j][1],r[j][2]),.09,.1)}},'#ab8d60')
    loose('#93734c',WOOD,()=>{for(let i=1;i<11;i++)for(let j=0;j<2;j++)for(const s of [-1,1]){if(j&&(i>7||s<0&&i>5))continue;const p=rows(i),q=rows(i+1),g=[p[j],q[j],q[j+1],p[j+1]].map(([a,b,h])=>c(a,s*(b+.05),h-.05)),uv=[[p[j][0],j*.6],[q[j][0],j*.6],[q[j][0],j*.6+.6],[p[j][0],j*.6+.6]];k.quad(...g,uv);k.quad(g[1],g[0],g[3],g[2],[uv[1],uv[0],uv[3],uv[2]])}})
    wood(()=>{for(const a of [-.32,-.1,.12,.33]){box(f,a*l,0,.35,1.2,-.2,H-.12);for(const s of [-1,1])k.beam(c(a*l,s*(w/2+.9),-.1),c(a*l,s*w*.44,1.2),.1)}},'#75624a');logs(frame(...at(f,-1,w/2+3),f.turn),5,3,'#a98c60');wood(()=>{for(let i=0;i<6;i++)k.beam(c(2.5,w/2+2.4+i*.3,.1+i*.02),c(7,w/2+2.5+i*.3,.1+i*.02),.27,.05)},'#b99c6d');loose('#cdb88a',SOIL,()=>k.polygon(arc(...at(f,1,w/2+1.6),1.5,0,360,9).map(([x,z])=>[x,Y(f)+.03,z]).reverse()))
    const g=frame(...at(f,-5,w/2+2.2),0);fire(g,0,0,.35);loose('#2c2a28',IRON,()=>drum(g,0,0,.2,.3,.4,.75,8));man(f,1.4,w/2+1.4,200,{coat:'#8a7a66'});man(f,4,w/2+1.6,100,{coat:'#7d2f2a'});man(f,-4,w/2+2.4,270,{coat:'#6d6a3e'});man(f,-1.6,-w/2-1.2,0,{coat:'#39506b'})
  }

  /* ---- Goods ---- */
  /** What lay on the quay, kind by kind. y: the deck. */
  const goods=(x,z,turn,n,y)=>{const f=frame(x,z,turn),c=place(f,y),b=(...q)=>box(f,...q,y),d=(a,e,r0,r1,h0,h1,m=8)=>drum(f,a,e,r0,r1,h0,h1,m,y)
    if(n===0)['#a58d66','#8f7a58','#b49b72','#9a7b52'].forEach((ink,i)=>loose(ink,CLOTH,()=>b(i<3?(i-1)*.95:-.4,0,.85,.7,i<3?0:.5,i<3?.5:.95)))
    else if(n===1)loose('#7a7f80',PLAIN,()=>{for(let i=0;i<4;i++)d(-.5+(i>2?1:0),0,.44,.44,(i%3)*.17,(i%3)*.17+.15,10)})
    else if(n===2)wood(()=>{for(let i=0;i<3;i++)k.beam(c(-.5,(i-1)*.62,.31),c(.6,(i-1)*.62,.31),.56)},'#8a6340')
    else if(n===3)loose('#55595b',IRON,()=>{for(let r=0;r<3;r++)for(let i=0;i<4;i++)r%2?k.beam(c(-.35+i*.22,-.4,.06+r*.1),c(-.35+i*.22,.4,.06+r*.1),.09):k.beam(c(-.55,-.33+i*.22,.06+r*.1),c(.55,-.33+i*.22,.06+r*.1),.09)})
    else if(n===4)['#6b4a30','#c9bba0','#3f3129','#a2683c'].forEach((ink,i)=>loose(ink,CLOTH,()=>box(f,(i%2-.5)*.4,0,1.05,.8,i*.09,i*.09+.09,y,i*17)))
    else if(n===5)loose('#9a6242',PLASTER,()=>{for(let i=0;i<6;i++){const a=-.6+(i%3)*.55,e=(i>2?1:-1)*.28;d(a,e,.12,.24,0,.3,7);d(a,e,.24,.12,.3,.52,7)}})
    else if(n===6)loose('#c2b189',CLOTH,()=>{for(let i=0;i<5;i++)d(-.6+(i%3)*.6,i>2?.4:-.2,.28,.14,0,.62,7)})
    else if(n===7)loose('#8c8f88',PLAIN,()=>{for(let i=0;i<5;i++)d(-.6+(i%3)*.55,i>2?.4:-.15,.16,.25,0,.2,8);for(let i=0;i<5;i++)k.beam(c(.9,-.4+i*.17,.05),c(1.35,-.4+i*.17,.05),.08)})
    else logs(frame(x,z,turn),3,3,'#a08860')
  }
  const plank=(a,b,w=.7)=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]),o=[-(b[2]-a[2])/l*w/2,(b[0]-a[0])/l*w/2],p=(q,s)=>[q[0]+o[0]*s,q[1],q[2]+o[1]*s];loose('#a08a66',WOOD,()=>both(p(a,1),p(b,1),p(b,-1),p(a,-1)))}
  const rope=(a,b)=>loose('#b3a27c',PLAIN,()=>{const m=a.map((v,i)=>(v+b[i])/2);m[1]-=.25;k.beam(a,m,.05);k.beam(m,b,.05)})

  /* ---- Today ---- */
  /** A hall of the museum: a plan like a boat, walls of slanting boards, a roof of zinc like a hull turned over. */
  const pavilion=(x,z,turn,y,l=20.6,w=12)=>{
    const f=frame(x,z,turn),p=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]},half=[[l/2,2.6],[l/6,w/2],[-l/6,w/2],[-l/2,2.6]],ring=[...half,...half.map(([a,b])=>[-a,-b])],n=ring.length
    loose('#b5aa96',WOOD,()=>ring.forEach((q,i)=>{const r=ring[(i+1)%n],L=Math.hypot(r[0]-q[0],r[1]-q[1]);k.quad(p(...r,-1),p(...q,-1),p(...q,3.7),p(...r,3.7),[[-1,L+3],[-1,3],[3.7,0],[3.7,L]])}))
    loose('#2a2f33',DARK,()=>ring.forEach((q,i)=>{const r=ring[(i+1)%n],e=(t,h)=>{const L=Math.hypot(r[0]-q[0],r[1]-q[1]),o=[-(r[1]-q[1])/L*-.05,(r[0]-q[0])/L*-.05];return p(q[0]+(r[0]-q[0])*t+o[0],q[1]+(r[1]-q[1])*t+o[1],h)};if(i%2===0)k.quad(e(.62,3),e(.38,3),e(.38,3.55),e(.62,3.55))}))
    loose('#949b9c',WOOD,()=>{const s=1.055,e=l*.27,ridge=a=>Math.max(-e,Math.min(e,a));ring.forEach((q,i)=>{const r=ring[(i+1)%n],a=p(q[0]*s,q[1]*s,3.62),b=p(r[0]*s,r[1]*s,3.62),c=p(ridge(r[0]),0,6.5),d=p(ridge(q[0]),0,6.5),L=Math.hypot(r[0]-q[0],r[1]-q[1]);Math.abs(ridge(r[0])-ridge(q[0]))>.1?k.quad(b,a,d,c,[[0,L*.45],[0,0],[1.5,0],[1.5,L*.45]]):k.tri(b,a,c,[[0,L*.45],[0,0],[1.5,L*.22]]);k.quad(p(r[0]*s,r[1]*s,3.42),p(q[0]*s,q[1]*s,3.42),a,b)})})
    loose('#c4c9c8',PLAIN,()=>k.beam(p(-l*.27,0,6.52),p(l*.27,0,6.52),.18))
  }
  return {place,rack,bed,hay,oven,loom,logs,block,hens,quern,shed,wall,fire,clutter,smithy,beads,combs,hall,site,church,offering,slip,goods,plank,rope,pavilion,man,box,wood}
}
