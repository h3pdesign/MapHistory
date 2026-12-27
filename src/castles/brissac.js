import {pave,surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs east, v south; the entrance front looks east,
// the court lies in the west. 0 is 45 m above the sea.
const D=turned(0,0,88),{P,F,box,ring,bear}=D
const STONE='#e4d6b4',TRIM='#eadfc3',PLAST='#d8cbb0',WALL='#b3aa97',TOWER='#b6a587',BASE='#94866e',SLATES='#62666c',LEAD='#79828a',REDW='#8a5546',BRICKS='#c48a6c'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-35,-30],[36,-30],[36,30],[-35,30]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
// Cornice of the wings; floors: foot and height of the windows, then the band above them.
const E=21.2,ROWS=[[4.9,3.6],[10.4,3.7],[15.9,3.5]],BANDS=[9.7,15],YARD=4,DECK=3.4

/** The Aubance under the trees west of the castle: middle line and width. */
const RIVER=[[-53.5,-54],[-56,-40],[-57,-20],[-58,0],[-56.5,20],[-53,36],[-50,47]],bank=w=>{const side_=q=>RIVER.map(([x,z],i)=>{const a=RIVER[Math.max(0,i-1)],b=RIVER[Math.min(RIVER.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [x-(b[1]-a[1])/l*q,z+(b[0]-a[0])/l*q]});return [...side_(-w/2),...side_(w/2).reverse()]}
/** The drives of the park, seen on the aerial picture: [width, points]. */
const WAYS=[[8,[[24,-24],[40,-20],[60,-16],[80,-12],[100,-5],[112,3],[121,13]]],[6,[[8,-68],[10,-46],[18,-32],[28,-23]]],[5,[[60,-16],[57,-26],[60,-40],[70,-48],[88,-64]]],[3.4,[[-50,45.5],[-10,44.5],[20,42],[40,38.5],[90,28],[121,20]]],[5,[[35,-13.8],[41,-19]]]]
function more(k,ground,p,data){for(const [w,q] of WAYS)for(let i=0;i<q.length-1;i++){const f=face(q[i],q[i+1]);pave(data,[f.at(-w*.2,-w/2),f.at(f.long+w*.2,-w/2),f.at(f.long+w*.2,w/2),f.at(-w*.2,w/2)])}
k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  body(k,m,o,t);pavilion(k,m,o,t);corner(k,m,o,t);towers(k,m,o,t);chimneys(k,m,o,t);k.using({loose:true},()=>yard(k,m,o,t))
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,lines}=o
  /** A window with small panes in a wooden frame. */
  const win=(f,u,y,w,h,{arch,ink='#e6e3da',across=4,up=Math.round(h/.58),back='pane'}={})=>{if(h>2.4&&w>1.2)loose(ink,PLAIN,()=>{block(f,u-.07,u+.07,y,y+h-(arch?.25:0),-.18,-.3);block(f,u-w/2,u+w/2,y+h*.64,y+h*.64+.13,-.18,-.3)});return m.lights(f,u,y,{n:1,w,h,over:false,kind:arch?'round':'rect',deep:.34,sill:false,ink:TRIM,back,bars:back==='pane'?[across,up,ink]:undefined})}
  /** Long and short stones beside an opening or up a corner. */
  const jamb=(f,u,y0,y1,w,{l=.42,h=.52,out=.07}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((y1-y0)/h)),e=(y1-y0)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const d=i%2?l:l*1.75,a=u+s*w/2,b=a+s*d;block(f,Math.min(a,b),Math.max(a,b),y0+i*e+.02,y0+(i+1)*e-.03,out)}})
  /** A gable of mouldings: 'tri', 'round' or 'open' with a gap at the top; carved adds a shield. */
  const ped=(f,u,y,w,h,kind='tri',{out=.2,t=.2,carved=false,fill=true}={})=>{const p=(a,b,q=out/2)=>spot(f,u+a,q,y+b);loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+t*.8,out);if(kind==='round'){const n=8,q=i=>[Math.cos(i/n*Math.PI)*w/2*.97,t*.7+Math.sin(i/n*Math.PI)*(h-t*.7)];if(fill)k.polygon(Array.from({length:n+1},(_,i)=>p(...q(i),.03)));for(let i=0;i<n;i++)k.beam(p(...q(i)),p(...q(i+1)),out+.1,t)}else{const g=kind==='open'?.42:0;if(fill&&!g)k.polygon([p(-w/2,t*.6,.03),p(w/2,t*.6,.03),p(0,h,.03)]);for(const s of [-1,1])k.beam(p(s*w*.49,t*.6),p(s*w*g/2,t*.6+(h-t*.6)*(1-g)),out+.1,t)}
    if(carved){const r=Math.min(h*.3,w*.12);k.cone(...(([x,,z])=>[x,z])(spot(f,u,.08,0)),r,r*.5,y+t,y+t+r*2.2,7);for(const s of [-1,1])k.beam(p(s*r*1.1,t+r),p(s*r*3,t*1.1),.16,r*.7)}})}
  const circle=(f,u,y,a,b,t,out,n=16,from=0,to=1)=>{const p=i=>spot(f,u+Math.cos((from+(to-from)*i/n)*6.2832)*a,out,y+Math.sin((from+(to-from)*i/n)*6.2832)*b);for(let i=0;i<n;i++)k.beam(p(i),p(i+1),t,t)}
  const disc=(f,u,y,a,b,out,n=14)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*a,out,y+Math.sin(i/n*6.2832)*b)))
  /** A blind oval in a stone ring. */
  const eye=(f,u,y,a,b,dark=true)=>{loose(dark?'#4c4c48':'#c5b897',PLAIN,()=>disc(f,u,y,a,b,.03));loose(TRIM,PLAIN,()=>circle(f,u,y,a+.06,b+.06,.13,.06,12))}
  /** The great cornice with its row of small stones. */
  const cornice=(f,y=E,{from=0,to=f.long}={})=>{lines(f,[[y-1.05,.16,.12],[y-.32,.12,.4],[y-.2,.22,.55]],{from,to});loose(TRIM,PLAIN,()=>{const n=Math.round((to-from)/.5);for(let i=0;i<n;i++)block(f,from+(i+.22)*(to-from)/n,from+(i+.78)*(to-from)/n,y-.56,y-.32,.34)})}
  /**
   * A dormer of stone in the wall's plane from u0 to u1. wins: places of its windows; top: form of the gable; crest: its height.
   * blind: closed panels; ink: colour of the window frames.
   */
  const dorm=(f,u0,u1,wins,{y=E,h=3.9,wide=1.15,high=2.6,top='tri',crest=1.6,deep=4.6,ink,blind=[],carved=false,ground=STONE}={})=>{
    const w=u1-u0,d=f.part(u0,u1,-.12),q=d.at,T=y+h;k.using({ink:ground,kind:ASHLAR},()=>{k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,T,{openings:wins.flatMap(u=>win(d,u-u0,y+.75,wide,high,{ink}))});k.solid([q(0),q(w),q(w,-.45),q(0,-.45)],T-.02,T+.02)})
    for(const u of wins)loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(d,u-u0+s*(wide/2+.14)-.13,u-u0+s*(wide/2+.14)+.13,y+.6,T-.45,.08);block(d,u-u0-wide/2-.3,u-u0+wide/2+.3,y+.5,y+.72,.14)})
    lines(d,[[T-.3,.14,.12],[T-.16,.18,.24]]);for(const e of [0,1])lines(e?face(q(w),q(w,-deep)):face(q(0,-deep),q(0)),[[T-.16,.18,.2]])
    if(top==='tri')m.gable(d,T,T+crest,{thick:.4,copeWide:.22,cope:TRIM});if(top==='round')loose(STONE,PLAIN,()=>{const p=(i,b)=>spot(d,w/2+Math.cos(i/10*Math.PI)*w/2,b,T+Math.sin(i/10*Math.PI)*crest);k.polygon(Array.from({length:11},(_,i)=>p(i,.02)));k.polygon(Array.from({length:11},(_,i)=>p(10-i,-.4)))})
    if(top!=='flat')ped(d,w/2,T,w+.3,crest+.12,top,{out:.24,t:.24,carved,fill:false})
    if(top==='round')k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<8;i++){const p=(j,b)=>spot(d,w/2+Math.cos(j/8*Math.PI)*w*.48,b,T+Math.sin(j/8*Math.PI)*crest*.95);o.up(p(i,-.3),p(i+1,-.3),p(i+1,-deep),p(i,-deep))}})
    else o.hip([q(0,-.35),q(0,-deep-1.5),q(w,-deep-1.5),q(w,-.35)],q(w/2,-.35),q(w/2,-deep-1.5),T+.05,T+(top==='flat'?.3:crest),{over:.02,gables:[1,1],ridge:SLATES})
    for(const u of blind)loose('#bfb193',PLAIN,()=>block(d,u-u0-wide/2,u-u0+wide/2,y+.75,y+.75+high,.03))
  }
  /** Teeth of stone in three steps that carry a walk. */
  const teeth=(f,u,y0,y1,out)=>loose(TRIM,PLAIN,()=>{const h=(y1-y0)/3;for(let i=0;i<3;i++)block(f,u-.23,u+.23,y0+i*h,y0+(i+1)*h+.02,out*(i+1)/3,-.15,out*(i+.35)/3)})
  return {win,jamb,ped,circle,disc,eye,cornice,dorm,teeth}
}

/** The north wing, the main house with its fronts to east, south and court, and their roofs. */
function body(k,m,o,t){
  const {loose,block}=m,{lines,up}=o,N=-16.5,W=-25.9,M=-4.9,C=-5.8,S=21.3,X=20,open=[]
  // East front: three axes between tower and pavilion.
  k.using(story(['Entrance front','Eingangsfront'],['The front of the 17th century stands wedged between two towers of the older castle. The work stopped in 1621, so the second half with its wing is missing and the entrance is not in the middle.','Die Front des 17. Jahrhunderts steckt zwischen zwei Türmen der älteren Burg. 1621 blieb der Bau stehen, deshalb fehlt die zweite Hälfte samt Flügel und der Eingang liegt nicht in der Mitte.']),()=>{
    const f=east(X,-5,S),ax=[3.7,7.2,10.7];for(const v of ax)ROWS.forEach(([y,h],i)=>{const u=f.c(v);open.push(...t.win(f,u,y,1.45,h));t.jamb(f,u,y-.35,y+h+.25,1.55);loose(TRIM,PLAIN,()=>block(f,u-.95,u+.95,y-.55,y-.35,.14));if(i<2)t.ped(f,u,y+h+.32,2.5,.85,i?'open':v===7.2?'tri':'round',{carved:true,out:.24})})
    const a=f.c(14.5),b=f.c(1.6);for(const y of BANDS)lines(f,[[y,.18,.12],[y+.5,.16,.14]],{from:a,to:b});lines(f,[[3.5,.8,.12]],{from:a,to:b});t.cornice(f,E,{from:a,to:b});m.quoins(f,f.c(1.65),4.3,20,{w:.9,h:.52,out:.09})
    for(const v of [5.05,11.75])t.dorm(f,f.c(v+3.05),f.c(v-3.05),[f.c(v+1.68),f.c(v-1.68)],{wide:1.35,crest:1.75,carved:true})
    for(const v of [1.6,8.4])m.dormer(...P(18.1,v),90,26.6,{w:.7,h:.7,deep:1.6,ink:'#4b525a'})
  })
  k.using(story(['South front','Südfront'],['Three storeys and a storey of dormers stand on the rough foot of the old fortress. The castle counts seven storeys in all and is the tallest in France.','Drei Geschosse und ein Gaubengeschoss stehen auf dem rauen Sockel der alten Festung. Insgesamt zählt das Schloss sieben Geschosse, es ist das höchste Frankreichs.']),()=>{
    const f=south(S,M,X),ax=[-1.9,1.9,5.65,9.4,14.3],end=f.c(15.5);for(const u of ax)ROWS.forEach(([y,h],i)=>{const c=f.c(u);open.push(...t.win(f,c,y,1.4,h,{ink:'#d9cfc0'}));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*.88-.16,c+s*.88+.16,y-.3,y+h+.15,.07);block(f,c-1.1,c+1.1,y-.5,y-.3,.13);block(f,c-1.1,c+1.1,y+h+.12,y+h+.32,.14)});if(i<2)t.ped(f,c,y+h+.35,2.3,.7,'tri',{out:.18,t:.15})})
    for(const u of [0,3.8,7.5,11.9])ROWS.forEach(([y])=>t.eye(f,f.c(u),y+1.1,.24,.34,u>7));for(const y of BANDS)lines(f,[[y-.02,.18,.1]],{to:end});lines(f,[[3.7,.34,.24]],{to:end});t.cornice(f,E,{to:end});m.quoins(f,.02,4.1,20,{w:1,h:.52})
    const c=u=>f.c(u);t.dorm(f,c(-2.95),c(-.85),[c(-1.9)],{top:'round',crest:.75,h:3.6,ink:'#d9cfc0'});t.dorm(f,c(13.25),c(15.35),[c(14.3)],{top:'round',crest:.75,h:3.6});t.dorm(f,c(.7),c(10.7),[c(1.9),c(5.65),c(9.4)],{crest:2.6,h:3.8,wide:1.3})
    // An arched dormer stands in the wide gable.
    const d=f.part(c(4.6),c(6.7),.05);k.solid([d.at(0),d.at(2.1),d.at(2.1,-3),d.at(0,-3)],25.2,28.1,{openings:t.win(d,1.05,25.6,1.05,2,{arch:true})});t.ped(d,1.05,28.1,2.5,.9,'round',{out:.24});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(d,1.05+s*.82-.15,1.05+s*.82+.15,25.3,28.1,.1);k.beam(o.spot(d,1.05+s*1.15,-.1,27.4),o.spot(d,1.05+s*1.9,-.1,25.6),.34,.3)}})
    o.hip([d.at(-.1,-.2),d.at(-.1,-3.6),d.at(2.2,-3.6),d.at(2.2,-.2)],d.at(1.05,-.2),d.at(1.05,-3.6),28.2,29.1,{over:.02,gables:[1,1],ridge:SLATES})
  })
  k.using(story(['Court fronts','Hoffronten'],['Arches below, tall windows above and carved gables on the dormers look onto the court. The family of Cossé-Brissac has lived in the castle since 1502.','Unten Bögen, darüber hohe Fenster und geschmückte Gaubengiebel schauen auf den Hof. Die Familie Cossé-Brissac lebt seit 1502 im Schloss.']),()=>{
    // Court front of the main house: arches in the middle, plain axes at both ends.
    const f=west(M,C,S),mid=[1.5,4.6,7.7,10.8,13.9],rim=(c,y,w,h)=>loose(TRIM,PLAIN,()=>{m.arch(f,c,y,y+h-w/2,w/2+.04,.26,.12,10);block(f,c-.2,c+.2,y+h+.02,y+h+.42,.2)})
    for(const v of mid)ROWS.forEach(([y,h],i)=>{const c=f.c(v),a=i?h:4;if(!i&&v===7.7){open.push([f.at(c),YARD+.25,'round',1.9,4.1,.5,'door']);rim(c,YARD+.25,1.9,4.1);return}open.push(...t.win(f,c,i?y:y-.35,i?1.6:1.9,a,{arch:true}));rim(c,i?y:y-.35,i?1.6:1.9,a)})
    for(const v of [-3,18.4])ROWS.forEach(([y,h],i)=>{const c=f.c(v);open.push(...t.win(f,c,y,1.4,h));t.jamb(f,c,y-.3,y+h+.2,1.5,{l:.35});if(i<2)t.ped(f,c,y+h+.3,2.6,.95,i?'tri':'open',{out:.24,carved:!i})})
    for(const v of [-.6,16.1])for(const [y0,y1] of [[4.2,9.6],[10.1,14.9],[15.6,20]])o.strips(f,[f.c(v)],y0,y1,{w:.7});for(const v of [3.05,6.15,9.25,12.35])for(const [y0,y1] of [[4.2,9.6],[10.1,14.9],[15.6,20]])o.strips(f,[f.c(v)],y0,y1,{w:.45})
    for(const y of BANDS)lines(f,[[y,.2,.16],[y+.4,.16,.12]]);t.cornice(f);m.quoins(f,f.long-.02,4.1,20,{w:1,h:.52})
    t.dorm(f,f.c(2.9),f.c(12.5),[f.c(4.6),f.c(7.7),f.c(10.8)],{crest:2.3,h:3.8,wide:1.3,carved:true});for(const v of [-.2,15.6,19])t.dorm(f,f.c(v)-1.15,f.c(v)+1.15,[f.c(v)],{top:'round',crest:.8,h:3.5})
    // Court front of the north wing: seven axes.
    const g=south(C,W,M),ax=i=>g.c(-24.3+i*2.95);for(let i=0;i<7;i++){const c=ax(i);open.push(...i===3?[[g.at(c),YARD+.2,'round',1.7,3.9,.45,'door']]:t.win(g,c,YARD+.6,1.7,3.5,{arch:true}));loose(TRIM,PLAIN,()=>{m.arch(g,c,YARD+.2,7.25,.9,.24,.1,10);block(g,c-.18,c+.18,8.1,8.6,.18)})
      for(const j of [1,2]){const [y,h]=ROWS[j];open.push(...t.win(g,c,y,1.4,h));loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(g,c+s*.86-.14,c+s*.86+.14,y-.3,y+h+.1,.07);block(g,c-1.05,c+1.05,y-.48,y-.3,.13)});if(j===1)t.ped(g,c,y+h+.12,2.2,.7,'tri',{out:.18,t:.15})}}
    for(const y of BANDS)lines(g,[[y,.18,.14]]);lines(g,[[14.95,.18,.14]]);t.cornice(g);m.quoins(g,.02,4.1,20,{w:.9,h:.52})
    for(const [a,b] of [[0,1],[5,6]])t.dorm(g,ax(a)-1.05,ax(b)+1.05,[ax(a),ax(b)],{top:'round',crest:1.05,h:3.4,high:2.1})
    t.dorm(g,ax(2)-1.05,ax(4)+1.05,[ax(2),ax(4)],{top:'round',crest:2.4,h:3.4,high:2.1});{const d=g.part(ax(3)-1.3,ax(3)+1.3,.05);loose(TRIM,PLAIN,()=>{t.circle(d,1.3,E+3.3,1.05,1.3,.22,.1,16);t.circle(d,1.3,E+3.3,.75,.95,.14,.08,14);k.beam(o.spot(d,1.3,.1,E+2.5),o.spot(d,1.3,.1,E+4.1),.5,.3)})}
  })
  // North front and west end of the wing: rough walls with stone frames.
  {const f=north(N,-12.2,12),g=west(W,-14.2,C);for(const u of [8.9,5.5,2,-1.5,-5,-8.6])[...ROWS,[-1.6,2.2]].forEach(([y,h],i)=>{const c=f.c(u);open.push(...t.win(f,c,y,i===3?1:1.4,h,{ink:'#c9bfae'}));t.jamb(f,c,y-.25,y+h+.2,i===3?1.1:1.5,{l:.3})});for(const y of [...BANDS,3.5])lines(f,[[y,.3,.12]]);t.cornice(f)
    for(const u of [7.3,.4,-3.2,-10])t.dorm(f,f.c(u)-1.2,f.c(u)+1.2,[f.c(u)],{crest:1,h:3.6});for(const [y,h] of ROWS){open.push(...t.win(g,4,y,1.4,h,{ink:REDW}));t.jamb(g,4,y-.25,y+h+.2,1.5,{l:.3})}for(const y of BANDS)lines(g,[[y,.3,.12]]);t.cornice(g);t.dorm(g,2.4,6,[4.2],{top:'round',crest:1.1,h:3.4})}
  const shell=n=>ring([[W,n],[12,n],[17,-9.7],[X,-5],[X,S],[M,S],[M,C],[W,C]]),rough=q=>D_v(q[0])<N+.1,D_v=([x,z])=>{const [a,b]=P(0,0),[c,d]=P(0,1);return (x-a)*(c-a)+(z-b)*(d-b)}
  k.using({ink:PLAST,kind:PLASTER},()=>k.solid(shell(N+1),YARD-.5,E,{openings:open.filter(q=>q[1]>YARD&&!rough(q))}))
  k.using({ink:WALL,kind:RUBBLE},()=>{k.solid(shell(N+1),-10,YARD-.48);k.solid(box(W,N,12,N+1.05),-10,E-.02,{openings:open.filter(rough)});k.solid(ring([[11.9,N+.01],[14,-13],[17.4,-9.9],[16,-8.5],[11,-15]]),-10,E-.02)})
  // Roofs: the wing, then the high ridges round a hollow over the main house.
  o.hip(box(W+.6,N+.6,12,C-.6),P(W+4.6,-11.1),P(9,-11.1),E+.15,29.3,{over:.02});loose(LEAD,PLAIN,()=>{k.solid(box(W-.45,N-.45,12,C+.45),E,E+.12);k.solid(box(M-.45,C-3,X+.45,S+.45),E,E+.12)})
  const p=(u,v,y)=>at(P(u,v),y),A=[1.1,-3.3,31],B=[1.1,14.7,33.2],G=[14.2,14.7,33.2],H=[14.2,-3.3,31.6],e=-.6,a=[M-e,-9,E+.1],b=[M-e,S+e,E+.1],c=[X+e,S+e,E+.1],d=[X+e,-9,E+.1],i=[[8,3],[8,10.5],[10,10.5],[10,3]].map(q=>[...q,25.6])
  k.using({ink:SLATES,kind:SLATE},()=>{for(const q of [[a,b,B,A],[b,c,G,B],[c,d,H,G],[d,a,A,H],[A,B,i[1],i[0]],[B,G,i[2],i[1]],[G,H,i[3],i[2]],[H,A,i[0],i[3]],i])up(...q.map(z=>p(...z)))});loose(LEAD,PLAIN,()=>{for(const [q,r] of [[A,B],[B,G],[G,H],[b,B],[c,G]])k.beam(p(q[0],q[1],q[2]+.05),p(r[0],r[1],r[2]+.05),.26,.22)});for(const q of [B,G])m.finial(...p(...q),1.6)
}

/** The rich pavilion of the entrance under its dome of slate. */
function pavilion(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o,L=8.3,R=20.6,A=-7.5,B=1.6,T=33.3,C=4.55
  k.using(story(['Domed pavilion','Kuppelpavillon'],['The heart of the front: a tower of windows between pilasters, niches with statues and broken gables, five storeys high under a dome. The architect was Jacques Corbineau.','Das Herz der Front: ein Turm aus Fenstern zwischen Pilastern, Nischen mit Statuen und gesprengten Giebeln, fünf Geschosse hoch unter einer Haube. Architekt war Jacques Corbineau.']),()=>{
    const f=east(R,A,B),s=south(B,L,R),n=north(A,L,R),w=west(L,A,B),open=[],LEV=[[4,4.2],[10.5,3.8],[15.9,3.5],[21.8,2.9],[26.6,3.9]]
    LEV.forEach(([y,h],i)=>{if(!i)open.push([f.at(C),DECK+.1,'round',2,4.8,.45,'door']);else open.push(...t.win(f,C,y,2,h,{arch:true,across:6}));const y0=i?y:DECK+.1,top=i?y+h:DECK+4.9;loose(TRIM,PLAIN,()=>{m.arch(f,C,y0,top-1,1.05,.3,.16,12);block(f,C-.24,C+.24,top-.05,top+.5,.26);for(const q of [-1,1])block(f,C+q*1.2-.22,C+q*1.2+.22,top-1.1,top-.9,.2)})
      for(const q of [-1,1]){const u=C+q*2.87;if(!i){open.push(...t.win(f,u,4.2,.8,2.2,{arch:true,across:2}));t.eye(f,u,7.6,.28,.42)}else if(i<3){open.push([f.at(u),y+.2,'round',.95,2.3,.55,'stone']);const [x,z]=f.at(u,-.22);m.figure(x,y+.35,z,1.65,{ink:'#d9ccab',turn:bear(90),n:6});t.eye(f,u,y+3.15,.26,.36)}else open.push(...t.win(f,u,y+.1,.85,2.1,{arch:true,across:2}));if(i)loose(TRIM,PLAIN,()=>{m.arch(f,u,y+.15,y+(i<3?2.05:1.8),.5,.16,.1,8);block(f,u-.72,u+.72,y-.1,y+.08,.16)})
        if(i===4){open.push([f.at(u),31.5,'rect',.9,.75,.35,'pane']);loose(TRIM,PLAIN,()=>{block(f,u-.62,u+.62,31.3,31.46,.12);k.beam(spot(f,u-.6,.08,29.8),spot(f,u+.6,.08,29.8),.2,.55)})}}})
    k.solid(box(L,A,R,B),0,T,{openings:open.concat([[s.at(s.c(16.9)),27.5,'rect',.7,1.3,.35,'pane'],[s.at(s.c(16.9)),31.5,'rect',.7,.7,.35,'pane']])})
    // Bands of rusticated stone on the three lower storeys, smooth pilasters above.
    for(const u of [.42,2.86,6.24,8.68]){loose(TRIM,PLAIN,()=>{for(const [a,b] of [[3.5,9.5],[10.3,14.8],[15.6,17.6]]){const n=Math.round((b-a)/.55),e=(b-a)/n;for(let i=0;i<n;i++)block(f,u-.34,u+.34,a+i*e+.03,a+(i+1)*e-.05,.24)}block(f,u-.32,u+.32,17.6,20,.18)});for(const [a,b] of [[21.4,25.2],[26.3,30.8],[31.1,32.6]])o.strips(f,[u],a,b,{w:.52})}
    for(const g of [f,s,n,w]){for(const y of [9.7,15,20.1])lines(g,[[y,.22,.24],[y+.45,.18,.18]]);lines(g,[[21,.24,.55],[25.4,.2,.2],[25.85,.26,.45],[30.95,.16,.14],[32.5,.18,.25],[32.85,.4,.65]]);if(g!==f)o.strips(g,g.long>10?[.4,2.6,g.long-2.6,g.long-.4]:[.4,g.long-.4],26.3,32.5,{w:.5})}
    // Coat of arms over the door, broken gables, scrolls at the foot of the upper storeys.
    t.ped(f,C,8.95,5,1.5,'open',{out:.4,t:.26});loose('#cbbd9b',PLAIN,()=>{const [x,z]=f.at(C,.2);k.cone(x,z,.5,.75,9.1,9.9,9);k.cone(x,z,.75,.15,9.9,10.35,9);for(const q of [-1,1])k.beam(spot(f,C+q*.7,.2,9.3),spot(f,C+q*1.6,.2,9.2),.24,.45)});t.ped(f,C,14.35,3.4,1.2,'tri',{out:.32,carved:true,t:.22});t.ped(f,C,25.7,6.8,1.7,'open',{out:.45,t:.28});t.circle(f,C,20.2,.5,.55,.24,.2,10)
    loose(TRIM,PLAIN,()=>{for(const q of [-1,1])for(const [y,r] of [[21.9,.45],[22.6,.28]])t.circle(f,C+q*4.75,y,r,r,.3,-.1,9)})
    // The dome with a blind dormer, the black stump of the lantern on top.
    m.hood([...box(L-.4,A-.4,R+.4,B+.4)].reverse(),[[0,T-.05],[.35,T+.2],[.42,T+1],[.7,T+2],[1.35,T+3],[2.4,T+3.85],[3.5,T+4.4],[4.1,T+4.9]],{ink:SLATES,kind:SLATE,seams:0})
    const [x,z]=P((L+R)/2,(A+B)/2);k.using({ink:'#454d55',kind:PLAIN},()=>{k.cone(x,z,2.4,1.95,T+4.3,T+4.75,8);k.cone(x,z,1.9,1.9,T+4.7,T+5.7,8);k.cone(x,z,2.1,1.75,T+5.7,T+6.1,8)});loose('#5d666f',PLAIN,()=>{for(let i=0;i<8;i++){const a=i/8*6.2832;k.cone(x+Math.sin(a)*1.88,z-Math.cos(a)*1.88,.12,.12,T+4.7,T+5.75,5)}})
    const lug=(g,c,w,h)=>{const d=g.part(c-w/2,c+w/2,-.3),q=d.at;k.solid([q(0),q(w),q(w,-2.6),q(0,-2.6)],T,T+h);lines(d,[[T+.3,.18,.12],[T+h-.3,.16,.12]]);loose('#d8caa8',PLAIN,()=>block(d,w*.2,w*.8,T+.7,T+h-.5,.05));m.gable(d,T+h,T+h+w*.3,{thick:.4,copeWide:.2});t.ped(d,w/2,T+h,w+.5,w*.3+.1,'tri',{out:.26,fill:false,t:.2});o.hip([q(0,-.35),q(0,-3.4),q(w,-3.4),q(w,-.35)],q(w/2,-.35),q(w/2,-3.4),T+h,T+h+w*.3,{over:.03,gables:[1,1],ridge:SLATES});loose(TRIM,PLAIN,()=>{for(const s_ of [-1,1]){t.circle(d,w/2+s_*(w/2+.35),T+.45,.32,.4,.28,-.1,9);k.beam(spot(d,w/2+s_*(w/2+.3),-.1,T+.8),spot(d,w/2+s_*(w/2+.02),-.1,T+h-.5),.3,.3)}})}
    lug(f,C,2.9,2.4);lug(s,s.c(17),1.7,1.5)
  })
}

/** The tall pavilion at the north-west corner. */
function corner(k,m,o,t){
  const {loose,block}=m,{lines}=o,W=-30.5,R=-12.2,N=-27,S=-14.2,T=26.3,LEV=[[-4.6,3.3],[.9,2.6],[5.6,3.3],[10.9,3.9],[16,3.6],[21.6,3]]
  k.using(story(['North-west pavilion','Nordwestpavillon'],['Six rows of windows rise from the bank of the Aubance to a steep roof with tall chimneys, some of them held by iron rods.','Sechs Fensterreihen steigen vom Ufer der Aubance zu einem steilen Dach mit hohen Kaminen auf, einige davon halten Eisenstangen.']),()=>{
    const e=east(R,N,S),n=north(N,W,R),w=west(W,N,S),s=south(S,W,R),open=[],put=(f,u,blind)=>LEV.forEach(([y,h],i)=>{if(f===s&&u>4)return;if(blind&&i>2){loose('#c2b497',PLASTER,()=>block(f,u-.72,u+.72,y,y+h,.04))}else open.push(...t.win(f,u,y,1.45,h,{ink:REDW}));t.jamb(f,u,y-.25,y+h+.2,1.55,{l:.32})})
    put(e,e.c(-24.3));for(const u of [3.4,9.15,14.9])put(n,u,u===9.15);put(w,w.c(-24),true);put(w,w.c(-17.4));put(s,2.4)
    // Narrow axis of the east front with low windows of the floors between.
    {const u=e.c(-18.4);for(const [y,h,q] of [[-3.4,1.5,1.2],[1.2,1.4,1.4],[4.2,.9,1.4],[6,1,1.4],[7.7,.6,1.4],[10.9,1.3,1.5],[13,.6,1.4],[16.2,1.4,1.5],[18.7,.7,1.5],[22.3,1.5,1.5]])open.push(...t.win(e,u,y,q,h,{ink:REDW,up:h>1?3:1}));t.jamb(e,u,-3,24.6,1.75,{l:.35})}
    k.using({ink:WALL,kind:RUBBLE},()=>k.solid(box(W,N,R,S),-11,T,{openings:open}))
    for(const f of [e,n,w,s]){for(const y of [3.7,9.7,15.2,20.6])lines(f,[[y,.32,.12]]);lines(f,[[-.1,.3,.2]]);t.cornice(f,T);for(const u of [.02,f.long-.02])m.quoins(f,u,.2,T-1.1,{w:1.05,h:.52,out:.09})}
    k.using({ink:BASE,kind:RUBBLE},()=>m.hood([...box(W,N,R,S)].reverse(),[[-1,-11],[-.05,-4.9]],{ink:BASE,kind:RUBBLE,seams:0,cap:false}))
    o.hip(box(W+.6,N+.6,R-.6,S-.6),P(-26.4,-20.4),P(-16.3,-20.4),T+.15,38.2,{over:.02});loose(LEAD,PLAIN,()=>k.solid(box(W-.45,N-.45,R+.45,S+.45),T,T+.12))
    for(const v of [-24.3,-18.4])t.dorm(e,e.c(v)-1.25,e.c(v)+1.25,[e.c(v)],{y:T,h:3.5,crest:1,ink:REDW,ground:'#d2c5a8'})
    t.dorm(w,2,10.8,[9.6],{y:T,h:3.4,crest:2.4,blind:[3.2],wide:1.5,ink:REDW,ground:'#d2c5a8'});loose(TRIM,PLAIN,()=>{t.circle(w,6.4,T+2.6,1.2,1.4,.24,.06,16);t.circle(w,6.4,T+2.6,.7,.85,.2,.06,12)})
    t.dorm(n,5.4,12.9,[7.3,11],{y:T,h:3.5,crest:2,wide:1.4,ink:REDW,ground:'#d2c5a8'});for(const u of [2.4,15.9])t.dorm(n,u-1.2,u+1.2,[u],{y:T,h:3.2,crest:.9,ink:REDW,ground:'#d2c5a8'});t.dorm(s,1.2,3.8,[2.5],{y:T,h:3.2,crest:.9,ink:REDW})
  })
}

/** The two round towers of the 15th century. */
function towers(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o,r=6.25,walk=r+.72
  /** main: bearing of the dormers in the walk and on the drum, more_: a second pair; holes: openings of the shaft [bearing, wide, draw]. */
  const tower=(u,v,foot,tip,main,holes,gap)=>{
    const [x,z]=P(u,v),open=[],flats=[];for(const [b,w,draw] of holes){flats.push([bear(b),w+1]);const f=side(x,z,r,bear(b),w+1);open.push(...draw(f,f.long/2))}
    k.using({ink:TOWER,kind:RUBBLE},()=>{k.solid(drum(x,z,r,flats,56),foot+2,18.06,{openings:open});k.cone(x,z,r+.55,r+.02,foot-1.5,foot+3.5,56)})
    // The walk on three-stepped stones, its breastwork of carved panels with small square openings.
    const N=54;for(let i=0;i<N;i++){const b=i*360/N;if(gap&&Math.abs((b-gap+540)%360-180)<11)continue;t.teeth(side(x,z,r-.02,bear(b),.4),.2,16.5,18.1,.7)}
    const small=Array.from({length:14},(_,i)=>i*360/14+8).filter(b=>!main.some(q=>Math.abs((b-q+540)%360-180)<14));k.solid(drum(x,z,walk,small.map(b=>[bear(b),.9]),56),18.05,20.6,{openings:small.map(b=>[side(x,z,walk,bear(b),.9).at(.45),19.35,'rect',.55,.55,.35,'dark'])})
    loose(TRIM,PLAIN,()=>{for(const [y,h,q] of [[18.05,.18,.12],[19,.12,.1],[20.42,.24,.24]])k.cone(x,z,walk+q*.6,walk+q,y,y+h,56);for(let i=0;i<42;i++){const b=i*360/42;if(small.some(q=>Math.abs((b-q+540)%360-180)<3.5))continue;if(main.some(q=>Math.abs((b-q+540)%360-180)<11))continue;const f=side(x,z,walk-.02,bear(b),.4);block(f,.08,.32,19.1,20.42,.1)}})
    o.bell(x,z,[[walk+.32,20.62],[4.7,22.2]],{ink:'#5a616b',n:48})
    // The drum above, the tall cone and its Gothic dormers.
    const q=4.85,dw=main.map(b=>side(x,z,q,bear(b),1.7));k.using({ink:TOWER,kind:RUBBLE},()=>k.solid(drum(x,z,q,main.map(b=>[bear(b),1.7]),44),20.8,25.6,{openings:dw.flatMap(f=>t.win(f,.85,22.9,.9,1.9,{ink:REDW,across:2}))}));for(const f of dw)t.jamb(f,.85,22.7,25,1,{l:.26,h:.45});loose(TRIM,PLAIN,()=>k.cone(x,z,q+.05,q+.22,25.4,25.66,44))
    o.bell(x,z,[[q+.4,25.6],[q-.1,26.9],[3.75,29],[2.3,32.4],[.08,tip]],{n:44});m.finial(x,tip-.1,z,1.5)
    for(const b of main){
      // Dormer of the walk under a curved gable.
      const f=side(x,z,walk+.34,bear(b),2.3),a=f.at;k.solid([a(0),a(2.3),a(2.3,-2.4),a(0,-2.4)],18.9,22.5,{openings:o.cross(f,1.15,19.7,1.3,2,{n:2,cross:[.62],rim:.14,ink:TRIM,panes:3})});lines(f,[[19.2,.16,.12],[22.35,.24,.24]]);o.strips(f,[.2,2.1],19.4,22.35,{w:.28});t.ped(f,1.15,22.55,2.5,.95,'round',{out:.26});k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<8;i++){const p=(j,d)=>spot(f,1.15+Math.cos(j/8*Math.PI)*1.15,d,22.5+Math.sin(j/8*Math.PI)*.9);o.up(p(i,0),p(i+1,0),p(i+1,-2.7),p(i,-2.7))}})
      // The Gothic dormer: a steep gable with leaves, slim points at both sides.
      const g=side(x,z,q+.12,bear(b),2.1),h=g.at,c=1.05;k.solid([h(0),h(2.1),h(2.1,-2.6),h(0,-2.6)],25.2,29.4,{openings:o.cross(g,c,26.5,.95,2,{n:1,cross:[.5],rim:.13,panes:2,ink:TRIM})});lines(g,[[26,.16,.14],[29.2,.2,.16]]);m.gable(g,29.4,32,{thick:.35,copeWide:.18});o.hip([h(0,-.3),h(0,-4),h(2.1,-4),h(2.1,-.3)],h(c,-.3),h(c,-4),29.5,31.4,{over:.05,gables:[1,1],ridge:SLATES})
      loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<6;i++){const p=spot(g,c+s*1.1*(1-i/6),-.12,29.5+2.6*i/6);k.cone(p[0],p[2],.13,.05,p[1],p[1]+.32,5)}});for(const s of [.05,2.05])for(const [d,y,l] of [[.08,25.6,5.6],[-1.5,27,4.4]])o.pinnacle(...spot(g,s,d,y),l,.2);o.pinnacle(...spot(g,c,-.1,31.8),1.8,.16)
    }
  }
  k.using(story(['North tower','Nordturm'],['One of the two towers left from the 15th-century castle of Pierre de Brézé. The new building was to replace them, but it was never finished.','Einer der beiden Türme, die von der Burg des Pierre de Brézé aus dem 15. Jahrhundert blieben. Der Neubau sollte sie ersetzen, wurde aber nie fertig.']),()=>tower(16.75,-9.7,-1.2,37.4,[74],[[74,1.9,(f,c)=>{t.jamb(f,c,11.4,14.9,1.9,{l:.4});return [...o.cross(f,c,11.9,1.6,2.5,{n:2,ink:TRIM,panes:4}),...t.win(f,c,16.55,1.35,1.2,{ink:REDW,up:3})]}],[28,1.4,(f,c)=>{t.jamb(f,c,4.9,8.3,1.5,{l:.3});return t.win(f,c,5.2,1.3,2.8,{ink:'#cfc6b5'})}]],74))
  k.using(story(['South tower','Südturm'],['A tall window with a pointed arch and tracery lights the chapel in the tower.','Ein hohes Spitzbogenfenster mit Maßwerk erhellt die Kapelle im Turm.']),()=>tower(21.3,19.65,-5.6,38.6,[72,196],[[74,2.4,(f,c)=>{const y=12.1;loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*1.22-.2,c+s*1.22+.2,y-.3,y+1.9,.09);const p=i=>{const a=i/5*Math.PI/3;return spot(f,c+s*(1.04-2.08*(1-Math.cos(a))),.06,y+1.8+Math.sin(a)*2.08)};for(let i=0;i<5;i++)k.beam(p(i),p(i+1),.3,.34)}block(f,c-1.5,c+1.5,y-.55,y-.28,.16);for(const s of [-.32,.32])k.beam(spot(f,c+s,-.12,y),spot(f,c+s,-.12,y+2.2),.09,.1);for(const [a,b,q] of [[-.32,2.55,.26],[.32,2.55,.26],[0,3.05,.26]])t.circle(f,c+a,y+b,q,q,.07,-.12,9)});return [[f.at(c),y,'pointed',1.95,3.5,.4,'pane'],...small(f,c,6.4)]}],[36,1.6,(f,c)=>{loose(TRIM,PLAIN,()=>{m.arch(f,c,12.4,14.6,.62,.3,.1,8)});return [[f.at(c),12.4,'round',1.2,2.8,.3,'stone']]}],[196,1.1,(f,c)=>[...small(f,c,11.7),...small(f,c,-1)]],[218,1.1,(f,c)=>small(f,c,6.3)]]))
  function small(f,c,y){t.jamb(f,c,y-.25,y+1.75,.9,{l:.26,h:.4});return t.win(f,c,y,.8,1.5,{across:2,ink:REDW})}
}

function chimneys(k,m,o,t){
  const {loose}=m
  // [u, v, length, width, foot, top, kind]: 'check' is pale stone chequered with brick, 'brick' stands on a pale foot.
  for(const [u,v,l,w,y0,y1,kind,mid] of [[-28.3,-19.9,1.9,1.5,28,38.2,'check'],[-22.5,-15,1.9,1.4,24,39.3,'check'],[-15.4,-21.3,1.5,2.1,28,38.8,'check'],[-25,-23.6,1.3,1.3,30,36,'check'],[-8,-14.9,1.9,1.3,20,34.6,'check'],[4.5,-14.9,1.7,1.3,20,33,'brick',24.8],[.8,-7.6,2.3,1.3,24,33.4,'check'],[1.1,1.3,1.5,2,28,36.3,'check'],[2.2,12.9,1.6,1.9,28,37,'check'],[2.3,18.3,1.7,1.4,21,37,'check',26.4],[9.5,14.6,1.3,1.8,28,35.6,'check'],[14.1,18.6,1.7,1.4,21,37,'check',26.4],[18.2,20.2,1.5,2.1,20,36.4,'brick',28],[14.5,1.9,2.1,1.5,30,40.4,'check',36],[14.4,-7.9,2,1.8,30,40.6,'check',36],[16.4,-12.8,2,2.1,24,38.6,'brick',32.4],[8.7,-10.4,1.3,1.7,26,34.6,'check']]){
    const [x,z]=P(u,v),g=frame(x,z,D.turn),c=mid||y0+1.4,q=(a,b)=>[g.x+a*g.ux-b*g.uz,g.z+a*g.uz+b*g.ux],r=[q(-l/2,-w/2),q(l/2,-w/2),q(l/2,w/2),q(-l/2,w/2)].reverse()
    k.box(g,l+.45,w+.45,y0,c-.4);loose(TRIM,PLAIN,()=>{k.box(g,l+.7,w+.7,c-.4,c-.15);k.box(g,l+.25,w+.25,c-.15,c)});k.using({ink:kind==='brick'?BRICKS:'#d9cdb2',kind:kind==='brick'?BRICK:ASHLAR},()=>k.box(g,l,w,c-.1,y1-.5));loose(TRIM,PLAIN,()=>{k.box(g,l+.22,w+.22,y1-.55,y1-.38);k.box(g,l+.45,w+.45,y1-.38,y1-.1);k.box(g,l+.2,w+.2,y1-.1,y1)});loose('#2f2d29',PLAIN,()=>k.box(g,l-.4,w-.4,y1-.05,y1+.02))
    if(kind==='check')loose('#c08d78',PLAIN,()=>{for(const f of facesOf(r)){const n=Math.round((y1-.6-c)/.42),e=(y1-.6-c)/n;for(let i=0;i<n;i++){const a=f.long/4,y=c+i*e;for(const j of i%2?[0,2]:[1,3])k.polygon([[j*a+.03,y+.03],[(j+1)*a-.03,y+.03],[(j+1)*a-.03,y+e-.03],[j*a+.03,y+e-.03]].map(([s,h])=>o.spot(f,s,.025,h)))}}})
  }
  loose('#33363a',IRON,()=>{for(const [a,b,y] of [[[-28.3,-19.9],[-22.5,-15],36],[[-22.5,-15],[-15.4,-21.3],36.4],[[-28.3,-19.9],[-15.4,-21.3],35],[[-8,-14.9],[-15.4,-21.3],33],[[-8,-14.9],[4.5,-14.9],32],[[2.3,18.3],[2.2,12.9],35.4],[[14.1,18.6],[9.5,14.6],34]])k.beam(at(P(...a),y),at(P(...b),y),.07)})
}

/** The court on its high wall, the platform before the entrance and the park. */
function yard(k,m,o,t){
  const {loose,block}=m,W=-25.6,S=18.4
  k.using({ink:BASE,kind:RUBBLE},()=>{k.solid(box(W,-6,-4.6,S),-10,YARD-.02);m.hood([...box(W,-6,-3,S)].reverse(),[[-1,-10],[0,YARD-.3]],{ink:BASE,kind:RUBBLE,seams:0,cap:false});m.hood([...box(-5,8,15.6,21.35)].reverse(),[[-1.6,-9],[0,3.75]],{ink:BASE,kind:RUBBLE,seams:0,cap:false})})
  {const s=south(S,W,-5),w=west(W,-5.8,S);loose(TRIM,PLAIN,()=>block(s,0,s.long,YARD-.3,YARD,.16));m.balustrade(s,0,s.long,YARD,{h:.95,step:.42,every:3.4,out:-.35});k.using({ink:BASE,kind:RUBBLE},()=>k.solid(box(W,-5.8,W+.5,S),YARD-.1,YARD+.85));loose(TRIM,PLAIN,()=>block(w,0,w.long,YARD+.85,YARD+1,.08,-.6));loose('#6d6a60',PLAIN,()=>block(w,9,10.6,-9,-4,.35))}
  loose('#ddd4be',CLOTH,()=>k.lid(box(W+.4,-5.7,-4.95,S-.3),YARD));loose('#7f9150',PLAIN,()=>k.lid(box(-22.7,-.7,-6.9,16.2),YARD+.04));const [x,z]=P(-14.9,7.6),oct=(r)=>round(x,z,r,8,D.turn+22.5);loose('#ddd4be',CLOTH,()=>k.lid(oct(4),YARD+.07));loose('#4f6a34',LEAVES,()=>k.band([...oct(3.3)].reverse(),0,k.lengthOf(oct(3.3)),-.4,0,YARD,YARD+.4));loose('#c9bfa8',PLAIN,()=>k.band([...oct(2.2)].reverse(),0,k.lengthOf(oct(2.2)),-.35,0,YARD,YARD+.5));k.water(oct(1.9),YARD+.36);loose('#a9a08c',PLAIN,()=>k.cone(x,z,.3,.15,YARD,YARD+1.1,8))
  for(const u of [-22,-7.6])for(const v of [-2.6,17.2]){const [a,b]=P(u,v);m.vase(a,YARD,b,1.1,{ink:'#b8805f',fill:'#5c7a3c'})}
  // The platform in front of the entrance with its wall under ivy.
  k.using(story(['Terrace of the entrance','Terrasse am Eingang'],['Steps lead up at the side to a platform between the towers. Its wall is green with ivy.','Seitlich führen Stufen auf eine Plattform zwischen den Türmen. Ihre Mauer ist grün von Efeu.']),()=>{
    k.using({ink:BASE,kind:RUBBLE},()=>k.solid(ring([[17,-12.4],[30.4,-12.4],[30.4,.6],[27.9,.6],[27.9,14],[17,14]]),-6,DECK-.02));loose('#d8cdb4',CLOTH,()=>k.lid(ring([[17,-12.4],[30.4,-12.4],[30.4,.6],[27.9,.6],[27.9,14],[17,14]]),DECK))
    k.using({ink:'#4f6b33',kind:LEAVES},()=>{for(const [a,b,c,d,h] of [[30.2,-10.6,31.2,1.5,4.35],[27.8,.55,31.2,1.5,4.3],[27.7,1.4,28.7,14.6,4.25]])k.solid(box(a,b,c,d),-5,h);for(const [u,v,r,h] of [[31.9,-9.7,1.1,1.5],[33,-11.4,.9,1.1],[32.6,-15.8,1,1.3],[30.8,-15.9,1.1,2.3],[24.6,-14.6,1,3.9],[26.6,-15.4,.9,3.6]]){const [x,z]=P(u,v);k.cone(x,z,r*.7,r,-1.5,h*.45,9);k.cone(x,z,r,r*.3,h*.45,h,9)}});k.using({ink:'#a99f33',kind:LEAVES},()=>{const [x,z]=P(32.2,-10.6);k.cone(x,z,.9,.5,-.5,1.9,8)})
    k.using({ink:'#a59a86',kind:PAVING},()=>{k.stairs([...P(35.6,-13.7),-.4],[...P(31.8,-13.7),1.5],2.6,{solidTo:-3,tread:.34});k.solid(box(30.4,-15,31.8,-12.4),-3,1.5);k.stairs([...P(30.5,-13.7),1.5],[...P(27.2,-13.7),DECK],2.6,{solidTo:-3,tread:.34});k.solid(box(22,-15,27.2,-12.3),-3,DECK)});k.using({ink:BASE,kind:RUBBLE},()=>{k.solid(box(24,-15.6,31.8,-15),-3,DECK+.8);k.solid(box(30.2,-12.4,31.8,-11.8),-3,DECK+.4)})
    k.using({ink:'#a59a86',kind:PAVING},()=>{k.solid(box(20,-5.4,22,-.4),DECK,DECK+.12)});for(const v of [-4.7,-1.2]){const [x,z]=P(21.6,v);loose('#b06a4a',PLAIN,()=>k.cone(x,z,.3,.42,DECK+.1,DECK+.75,10));loose('#4c6a35',LEAVES,()=>{k.cone(x,z,.05,.05,DECK+.7,DECK+1.7,5);k.cone(x,z,.25,.5,DECK+1.6,DECK+1.9,8);k.cone(x,z,.5,.15,DECK+1.9,DECK+2.4,8)})}
  })
  // The river and the foot bridge in the park.
  k.using(story(['Aubance','Aubance'],['The little river runs past the foot of the castle through the English park.','Der kleine Fluss läuft am Fuß des Schlosses durch den englischen Park.']),()=>{k.water(bank(8.6),-10.15)
    const g=frame(-51,44.8,90);k.using({ink:'#b3a88f',kind:PAVING},()=>k.box(g,15,3.4,-9.9,-8.4));k.using({ink:'#7a6a50',kind:PLAIN},()=>{for(const q of [-1.6,1.6]){k.beam([-58.5,-7.4,44.8+q],[-43.5,-7.4,44.8+q],.12);for(let i=0;i<=6;i++)k.beam([-58.5+i*2.5,-8.4,44.8+q],[-58.5+i*2.5,-7.4,44.8+q],.12)}})})
  // Old well on the drive.
  {const [x,z]=P(41,-21);k.using({ink:'#c0b59d',kind:ASHLAR},()=>k.band([...round(x,z,1.35,18)].reverse(),0,k.lengthOf(round(x,z,1.35,18)),-.35,0,-2,.55));loose('#2b2b28',PLAIN,()=>k.lid(round(x,z,1.05,14),.1))}
}

export const castle=surveyed({
  id:'brissac',name:['Château de Brissac','Schloss Brissac'],place:['Brissac-Quincé, France','Brissac-Quincé, Frankreich'],spot:[-.44995,47.35284],zero:45,survey:120,office:'fr',park:130,reach:170,themes:[['5',['Renaissance','Renaissance']],['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,bank(11),box(-33,-29,-10,20),box(-28,18,40,28)]),
  level:[[bank(8),-11.3],[box(16,-12,33,1.5),-.9],[box(16,1.5,30.5,16),-2.6]],
  look:{loose:true,wall:['#d8ccb2',6],trim:'#e4d9c0',windows:{wide:.95,high:1.6,every:3.6,story:3.1},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs, towers and terraces. Fronts, dormers, chimneys and carvings are drawn by hand after photographs, to about half a metre. Estimated are most of the north front, the ground floor to the court and the north side of the corner pavilion, for which there was no clear picture. Statues and carvings are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Dächer, Türme und Terrassen. Fronten, Gauben, Kamine und Schmuck sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind der größte Teil der Nordfront, das Erdgeschoss zum Hof und die Nordseite des Eckpavillons, von denen es kein klares Bild gab. Statuen und Bildhauerarbeiten sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The unfinished palace between its two medieval towers.','Der unvollendete Palast zwischen seinen beiden mittelalterlichen Türmen.']]],
  mini:{view:[[0,14,-2],62,24,150],foot:-8},home:[[2,13,-1],58,13,104],cover:[[3,16,-1],62,9,96],
  sights:[[['Entrance front','Eingangsfront'],[18,17,2],64,3,72],[['Domed pavilion','Kuppelpavillon'],[19,22,-2],72,1,52],[['South front','Südfront'],[2,14,14],192,4,86],[['Court','Hof'],[-7,10,3],228,34,62],[['North-west pavilion','Nordwestpavillon'],[-14,16,-16],42,4,84],[['From above','Von oben'],[0,8,0],130,48,130]],
  story:[['René de Cossé bought Brissac on 26 May 1502, and his family lives here to this day. Two round towers remain from the castle that the minister Pierre de Brézé had built in the 15th century.','René de Cossé erwarb Brissac am 26. Mai 1502, seine Familie lebt bis heute hier. Von der Burg, die der Minister Pierre de Brézé im 15. Jahrhundert bauen ließ, stehen noch zwei runde Türme.'],
    ['From 1600 Charles de Cossé, the first duke, had a new palace built by the architect Jacques Corbineau. The old castle was to come down piece by piece as the new one grew. When the duke died in 1621 the work stopped for good, with the two towers still in place.','Ab 1600 ließ Charles de Cossé, der erste Herzog, vom Architekten Jacques Corbineau einen neuen Palast bauen. Die alte Burg sollte Stück für Stück weichen, während der neue Bau wuchs. Als der Herzog 1621 starb, blieb die Arbeit für immer liegen, die beiden Türme stehen noch.'],
    ['With seven storeys and 48 metres it is the tallest castle in France and is called the Giant of the Loire Valley. It has 205 rooms and a small theatre from the end of the 19th century, set up by Jeanne Say.','Mit sieben Geschossen und 48 Metern ist es das höchste Schloss Frankreichs und heißt der Riese des Loiretals. Es hat 205 Räume und ein kleines Theater vom Ende des 19. Jahrhunderts, eingerichtet von Jeanne Say.']],
  sources:[['Château de Brissac: guide for visitors (PDF)','https://brissac.net/wp-content/uploads/2016/07/chateau-brissac-parcours-visite.pdf'],['France.fr: Schloss Brissac','https://www.france.fr/de/artikel/chateau-brissac/']]
})
