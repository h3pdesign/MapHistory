import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {arc,ASHLAR,BRICK,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the wings from the town in the west to the
// gardens in the east, v from the north side to the lawn in the south. Court, bridge and terraces lie at 1, the dry moat at -8.
const Q=turned(-8,-25,68.5),{P,F,box}=Q,TAN='#d3bb9b',GREY='#c2b8a8',STONE='#ebe4d2',TRIM='#f1ebdc',ROUGH='#b9ab91',SLATES='#59616c',LEAD='#7f8b99',REDS='#a17a69',GRAVEL='#cfc0a2'
const DEEP=-8.6,EAVE=16.8,WING=13.9,BIG=[14.1,16.8]
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-42,-48],[-24,-54],[-14,-58],[2,-62],[10,-46],[27,-14],[24,-2],[8,2],[-10,14],[-26,10],[-32,-14]]]
// The floor of the moat, a little wider than its walls: they are drawn before the slope of the ground.
const MOAT=[[-10,-82],[-52,-42.5],[-53.5,-25],[-49,-12],[-40,11],[-32.5,23],[-24,23],[-8,22.5],[5,18],[15,13],[31,5],[37.5,5.8],[47,7],[74,-5.5],[80,-9],[97,-32],[97.5,-37],[69.5,-23],[53.5,-18],[47.2,-21.8],[37,-20],[28,-17.5],[18,-17],[8,-22],[-2,-50],[-1,-62],[-4,-80]]
// Houses of the town near the castle: only these have windows.
const NEAR=[[-93,-78],[-82,-51],[-75,-26],[-67,-68],[-64,-44],[39,-104],[63,-109],[-80,30],[-120,46],[-107,55],[-116,39],[-68,-101],[-91,-23],[-83,-12],[-21,-124],[-21,-129],[59,-124],[62,-116],[55,-106],[47,-105],[-139,24],[-114,16],[-70,33],[-85,35],[-52,26],[-78,19],[-70,44],[-57,47],[-60,22],[-83,59],[-93,100],[-74,96],[-78,100],[-121,-40],[-126,-40],[-113,-53],[-72,-31],[-26,-127],[-124,40],[-105,39],[-114,61],[-80,-41],[-116,12],[-89,66],[-81,74],[-92,80],[-121,-49],[-72,6],[-129,41],[-125,44],[-117,67],[-116,74],[-74,-85],[-100,14],[-109,3],[-52,33],[-54,39],[-58,43],[-60,55],[-64,73],[-62,65],[-74,-94],[-19,153],[-109,49],[-33,74],[-87,-28],[-89,-48],[-80,-58],[-95,-28],[-67,-42],[-109,-27],[-103,-22],[-56,-56],[-66,35],[-64,84],[-95,20],[-117,1],[-64,36],[-61,36],[-59,38],[-49,30],[-82,46],[-88,55],[-61,49],[-65,90],[-91,87],[-93,92],[-83,88],[-108,-61],[-137,-26],[-58,112],[-54,24],[-72,-39],[-95,-40],[-58,-47],[-105,8],[-63,79],[-134,-29],[-57,23],[-83,51],[-75,-3],[-92,-7],[-50,-111],[26,-99],[20,-102],[32,-98]]
const story=(name,text)=>({item:{name,text}}),spin=(x,z,a,r)=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r]

function more(k,ground){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  towers(k,m,o,t);wings(k,m,o,t);east(k,m,o,t);porch(k,m,o,t);moat(k,m,o,t,ground);gardens(k,m,o,t,ground)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross}=o
  const slab=(f,pts,o1,o0)=>{const a=pts.map(([u,y])=>spot(f,u,o1,y)),b=pts.map(([u,y])=>spot(f,u,o0,y));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[j],a[i],b[i],b[j])}}
  const bow=(u,y,w,h,n=9)=>[[u-w/2,y],[u+w/2,y],...Array.from({length:n-1},(_,i)=>{const a=(i+1)/n*Math.PI;return [u+Math.cos(a)*w/2,y+Math.sin(a)*h]})]
  const disc=(f,u,y,r,out,n=12)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*r,out,y+Math.sin(i/n*6.2832)*r)))
  const ring=(f,u,y,r,t=.08,out=.1,n=10)=>m.arch(f,u,y,y,r,t,out,n,0,360)
  /** A tall window with a cross of stone. */
  const win=(f,u,y,w=1.8,h=3.4,own={})=>cross(f,u,y,w,h,{rim:.16,post:.17,cross:[.6],panes:5,sill:false,deep:.3,...own})
  /** A tall window of white wood. */
  const french=(f,u,y,w=1.55,h=3.6,own={})=>cross(f,u,y,w,h,{rim:0,post:.1,cross:h>2.6?[.72]:[],panes:Math.round(h/.6),sill:false,deep:.22,ink:'#f7f5ef',...own})
  /** A frame of flat pilasters around the windows of one bay, with carved fields between them. */
  function bay(f,u,w,ys,{fields=[]}={}){loose(TRIM,PLAIN,()=>{
    for(const [y,h] of ys){for(const s of [-1,1]){const a=u+s*(w/2+.38);block(f,a-.2,a+.2,y-.15,y+h+.15,.12,-.3);block(f,a-.28,a+.28,y+h+.12,y+h+.32,.2,-.3)}block(f,u-w/2-.72,u+w/2+.72,y+h+.32,y+h+.5,.24,-.3);block(f,u-w/2-.68,u+w/2+.68,y-.32,y-.14,.2,-.3)}
    for(const [y,h] of fields){block(f,u-w/2-.55,u+w/2+.55,y,y+h,.05,-.3);for(const s of [-1,0,1])ring(f,u+s*w*.38,y+h/2,Math.min(h,w*.5)*.3,.07,.12,7)}
  })}
  /** A bust in a round frame. */
  const medal=(f,u,y,r=.72)=>{loose(TRIM,PLAIN,()=>{ring(f,u,y,r,.18,.16,16);ring(f,u,y,r*.62,.08,.1,14);disc(f,u,y,r,.03,16)});loose('#d9cfba',PLAIN,()=>{const c=(a,b,q,w)=>{const [x,,z]=spot(f,u+a,.05,0);k.cone(x,z,q,w,y+b,y+b+r*.34,8)};c(0,-r*.42,r*.42,r*.22);c(0,-r*.05,r*.2,r*.26);c(0,r*.28,r*.26,r*.08)})}
  const candle=(p,h,r=.17)=>loose(TRIM,PLAIN,()=>{const [x,y,z]=p;for(const [a,b,c,d] of [[1,1,0,.2],[.6,1.25,.2,.42],[1.25,.5,.42,.5],[.55,.95,.5,.68],[.9,.35,.68,.78],[.55,.05,.78,1]])k.cone(x,z,r*a,r*b,y+h*c,y+h*d,6)})
  /** The scrolled gable over a dormer: a field with volutes, a small shell and candles. */
  function gableTop(g,w,T,h){const c=w/2;loose(TRIM,PLAIN,()=>{block(g,-.14,w+.14,T,T+.24,.26,-.5);const y=T+.24,b=h*.52
      slab(g,[[c-w*.34,y],[c+w*.34,y],[c+w*.25,y+b],[c-w*.25,y+b]],.1,-.4);for(const s of [-1,1]){slab(g,s>0?[[c+w*.34,y],[c+w*.52,y],[c+w*.28,y+b*.8]]:[[c-w*.34,y],[c-w*.28,y+b*.8],[c-w*.52,y]],.04,-.32);ring(g,c+s*w*.41,y+b*.2,b*.13,.07,.12,8)}
      ring(g,c,y+b*.48,b*.3,.09,.16,12);block(g,c-w*.31,c+w*.31,y+b,y+b+.16,.2,-.45);slab(g,bow(c,y+b+.16,w*.48,h*.2),.12,-.35)
      for(let i=1;i<5;i++){const a=i/5*Math.PI;k.beam(spot(g,c,.14,y+b+.18),spot(g,c+Math.cos(a)*w*.21,.14,y+b+.18+Math.sin(a)*h*.17),.06,.06)}});
    candle(spot(g,c,-.1,T+.38+h*.72),h*.36);for(const e of [.08,w-.08])candle(spot(g,e,-.08,T+.24),h*.42,.15)}
  /** The bay of a tower that rises through its crown into a dormer. */
  function lofty(x,z,R,b,{w=2.85,deep=4.2,y=13.05,low=13.95,mid=17.55,T=20.45,h=3,wide=1.75}={}){
    const g=side(x,z,R+.3,b,w),q=g.at,c=w/2
    k.using({ink:TRIM},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y,T,{openings:[...win(g,c,low,wide,2.45,{panes:4}),...win(g,c,mid,wide,2.5,{panes:4})]}))
    loose(TRIM,PLAIN,()=>{for(const e of [.2,w-.2]){block(g,e-.2,e+.2,y,T-.2,.12);for(const a of [16.6,T-.32])block(g,e-.27,e+.27,a,a+.2,.2)}block(g,-.1,w+.1,16.75,16.98,.2);block(g,-.1,w+.1,y-.1,y+.2,.22,-.8);for(const s of [-.42,.42])ring(g,c+s,17.24,.18,.07,.08,8)})
    gableTop(g,w,T,h);o.hip([q(-.1,-.35),q(-.1,-deep-1.6),q(w+.1,-deep-1.6),q(w+.1,-.35)],q(c,-.35),q(c,-deep-1.6),T+.15,T+1.35,{over:.06,gables:[1,1],ridge:SLATES})
  }
  /** A tall chimney with carved fields. top: 'plain' or 'points'. */
  function flue(x,z,turn,y0,y1,{l=1.5,w=1.05,ink=TRIM,kind=ASHLAR,top='plain',inlay='#d2bda3',lattice}={}){
    const g=frame(x,z,turn),R=(e)=>{const a=(l/2+e),b=(w/2+e),s=Math.sin(turn/57.2958),c=-Math.cos(turn/57.2958);return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([p,q])=>[x+s*p-c*q,z+c*p+s*q])},L=(e,a,b)=>k.solid(R(e),a,b)
    k.using({ink,kind},()=>L(0,y0,y1));loose(kind===BRICK?ink:TRIM,PLAIN,()=>{L(.14,y1-1.1,y1-.95);L(.16,y1-.4,y1-.2);L(.28,y1-.2,y1);const b=y0+(y1-y0)*.42;L(.12,b,b+.18)})
    for(const f of facesOf([...R(0)].reverse())){const b=y0+(y1-y0)*.42,c=f.long/2;loose(inlay,PLAIN,()=>{if(lattice){for(let y=y0+.4;y<y1-1.9;y+=.62)for(const s of [-1,1])k.beam(spot(f,c-s*c*.8,.02,y),spot(f,c+s*c*.8,.02,y+.62),.09,.06);return}
        for(const [p,q] of [[b+.4,y1-1.35]]){block(f,.22,f.long-.22,p,q,.02,0)}});if(!lattice)loose(TRIM,PLAIN,()=>{ring(f,c,b+(y1-1-b)*.52,Math.min(c*.5,.36),.08,.08,8)})}
    if(top==='points')loose(TRIM,PLAIN,()=>{for(const [i,j] of [[-1,-1],[0,-1],[1,-1],[1,1],[0,1],[-1,1]]){const [a,b]=[x+Math.sin(turn/57.2958)*i*l*.45+Math.cos(turn/57.2958)*j*w*.45,z-Math.cos(turn/57.2958)*i*l*.45+Math.sin(turn/57.2958)*j*w*.45];k.cone(a,b,.12,.07,y1,y1+.45,5);k.cone(a,b,.17,.03,y1+.45,y1+.8,5)}});else loose('#8a6a58',PLAIN,()=>{for(const s of [-.22,.22])k.cone(x+Math.sin(turn/57.2958)*l*s,z-Math.cos(turn/57.2958)*l*s,.13,.11,y1,y1+.45,7)})
  }
  /** A round window of stone standing in a roof. */
  const eye=(f,u,y,back)=>{const g=f.part(u-.75,u+.75,-back+.3);loose(TRIM,PLAIN,()=>{slab(g,[[.05,y-.7],[1.45,y-.7],[1.45,y+.1],...bow(.75,y+.1,1.4,.72).slice(2),[.05,y+.1]],.12,-1.5);block(g,-.1,1.6,y-.85,y-.68,.25);ring(g,.75,y,.4,.12,.22,14)});loose('#363e45',GLASS,()=>disc(g,.75,y,.4,.15));loose('#f7f5ef',PLAIN,()=>{for(const s of [-1,1])k.beam(spot(g,.75-s*.28,.17,y-.28),spot(g,.75+s*.28,.17,y+.28),.05,.05)})}
  /** A small dormer of stone: tri or bow above one window. */
  function dormer(f,u,y,{w=1.9,wide=1.1,high=1.7,deep=2.4,style='tri',back=.35}={}){const g=f.part(u-w/2,u+w/2,-back),q=g.at,c=w/2,T=y+high+.5
    k.using({ink:TRIM},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.4,T,{openings:french(g,c,y+.2,wide,high)}));loose(TRIM,PLAIN,()=>{block(g,-.14,w+.14,T,T+.18,.2,-.3);const Y=T+.18;if(style==='tri'){slab(g,[[-.1,Y],[w+.1,Y],[c,Y+.75]],.06,-.3);for(const s of [-1,1])k.beam(spot(g,c+s*(c+.18),0,Y+.04),spot(g,c,0,Y+.85),.4,.13)}else{slab(g,bow(c,Y,w*.96,.7),.06,-.3);ring(g,c,Y+.3,.2,.06,.12,8)}})
    o.hip([q(0,-.2),q(0,-deep-1.2),q(w,-deep-1.2),q(w,-.2)],q(c,-.2),q(c,-deep-1.2),T+.15,T+.85,{over:.06,gables:[1,1],ridge:SLATES})}
  /** The flat gable over a window: seg (a low bow) or tri, on two brackets. */
  const cap=(f,u,y,w,style)=>loose('#dcd1ba',PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2-.14)-.12,u+s*(w/2-.14)+.12,y-.42,y,.24);block(f,u-w/2-.08,u+w/2+.08,y,y+.2,.38);const Y=y+.2;if(style==='tri'){slab(f,[[u-w/2,Y],[u+w/2,Y],[u,Y+.62]],.14,-.05);for(const s of [-1,1])k.beam(spot(f,u+s*(w/2+.1),.15,Y+.03),spot(f,u,.15,Y+.72),.38,.13)}else if(style){slab(f,bow(u,Y,w,.62),.14,-.05);for(let i=0;i<7;i++){const p=j=>spot(f,u+Math.cos(j/7*Math.PI)*(w/2+.06),.15,Y+.03+Math.sin(j/7*Math.PI)*.68);k.beam(p(i),p(i+1),.38,.12)}}})
  const teeth=(f,u,dir,y0,y1,{w=.95,h=.5,out=.07}={})=>loose(TRIM,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.6:w;block(f,dir>0?u:u-l,dir>0?u+l:u,y,Math.min(y1,y+h)-.06,out)}})
  return {slab,bow,disc,ring,win,french,bay,medal,candle,lofty,flue,eye,dormer,cap,teeth,gableTop}
}

/** Four round towers: a rough foot in the moat, two storeys, a crown on brackets and a slate cone. */
function towers(k,m,o,t){
  const {loose,block}=m,LOW=[1.9,3.45],HIGH=[7.75,3.5],bear=Q.bear
  function tower(u,v,r,{ink=TAN,kind=PLASTER,bays=[],medals=[],small=[],lofts=bays,R=r+.62,tip=25.6,bell,wide=1.8}={}){
    const [x,z]=P(u,v),flats=[...bays.map(b=>[bear(b),wide+.5]),...small.map(([b])=>[bear(b),.8])],open=[]
    for(const b of bays){const f=side(x,z,r,bear(b),wide+.5),c=f.long/2;open.push(...t.win(f,c,...[LOW[0],wide,LOW[1]]),...t.win(f,c,HIGH[0],wide,HIGH[1]));const g=side(x,z,r,bear(b),4);t.bay(g,2,wide,[LOW,HIGH],{fields:[[6.05,.72],[12.05,.7]]})}
    for(const [b,y,h=.9] of small){const f=side(x,z,r,bear(b),.8);open.push([f.at(.4),y,'rect',.5,h,.3,'pane']);loose(TRIM,PLAIN,()=>{block(f,.02,.78,y+h,y+h+.18,.06,-.2);block(f,.02,.78,y-.18,y,.06,-.2);for(const s of [.02,.65])block(f,s,s+.13,y,y+h,.06,-.2)})}
    for(const b of medals)for(const y of [4,9.6]){const f=side(x,z,r-.03,bear(b),2);t.medal(f,1,y)}
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,r+.5,r+.14,DEEP,1.35,40));k.using({ink,kind},()=>k.solid(drum(x,z,r,flats,40),1.3,BIG[0],{openings:open}))
    loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[1.25,.28,.2],[6.85,.2,.12],[5.75,.2,.12],[12.5,.24,.14]]){k.cone(x,z,r+e*.6,r+e,y,y+h,44)}})
    // The crown.
    const near=b=>lofts.some(a=>Math.abs(((bear(a)-b)%360+540)%360-180)<1.7/R*57.3),n=Math.round(r*6.2832/.82)
    k.using({ink:TRIM},()=>k.solid(arc(x,z,R,0,360,44),BIG[0],BIG[1]))
    loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++){const b=i*360/n;if(near(b))continue;for(let j=0;j<2;j++){const [a,c]=spin(x,z,b,r+j*.14+.05);k.box(frame(a,c,b),j*.28+.35,.42,13+j*.55,13.56+j*.55)}}
      for(const [y,h,e] of [[14.1,.18,.1],[15.15,.14,.07],[16.55,.28,.16]])k.cone(x,z,R+e*.5,R+e,y,y+h,44)
      const c=Math.round(R*6.2832/1.9);for(let i=0;i<c;i++){const b=(i+.5)*360/c;if(near(b))continue;t.ring(side(x,z,R-.02,b,1),.5,14.72,.2,.08,.08,8)}})
    {const c=Math.round(R*6.2832/1.9);for(let i=0;i<c;i++){const b=i*360/c;if(near(b))continue;const f=side(x,z,R,b,1);loose('#38393a',PLAIN,()=>block(f,.24,.76,15.55,16.15,.01,-.1));loose('#d8cdb6',PLAIN,()=>{block(f,.14,.86,16.15,16.27,.05);block(f,.14,.86,15.43,15.55,.05)})}}
    for(const b of lofts)t.lofty(x,z,R,bear(b),{deep:R>7.5?4.6:3.7,wide:wide-.08})
    if(bell){o.bell(x,z,[[R+.3,EAVE-.05],[R*.72,19.4],[R*.5,22],[R*.33,24.3],[1.75,25.7],[1.45,26.5]],{n:44});o.lantern(x,z,1.35,26.5,30.6,{tip:1.8})}
    else{o.bell(x,z,[[R+.3,EAVE-.05],[R*.5,EAVE+(tip-EAVE)*.5],[.12,tip]],{n:44});loose(LEAD,PLAIN,()=>k.cone(x,z,.62,.1,tip-.65,tip+.25,10))
      loose('#4b525b',IRON,()=>{k.cone(x,z,.16,.06,tip+.1,tip+2,7);k.cone(x,z,.06,.26,tip+.8,tip+1,8);k.cone(x,z,.26,.06,tip+1,tip+1.2,8);k.cone(x,z,.05,.03,tip+2,tip+4.6,5);for(const a of [0,90,180,270]){const [p,q]=spin(x,z,a,.75),[i,j]=spin(x,z,a,.55);k.beam([x,tip+2.7,z],[p,tip+2.75,q],.05,.05);k.beam([p,tip+2.75,q],[i,tip+3.15,j],.05,.05)}k.beam([x,tip+4,z],[x+.6,tip+4,z+.2],.03,.28)})}
    return [x,z]
  }
  const flue=(u,v,cu,cv,y0,y1,own)=>{const [x,z]=P(u,v);t.flue(x,z,Q.turn+Math.atan2(v-cv,u-cu)*57.2958+90,y0,y1,own)}
  k.using(story(['South-west tower','Südwestturm'],['Two storeys of tall windows in white frames, busts in round medallions, and a crown on brackets.','Zwei Geschosse mit hohen Fenstern in weißen Rahmen, Büsten in runden Medaillons und ein Kranz auf Konsolen.']),()=>{
    tower(-15.7,22.9,8.05,{bays:[270,183,108],medals:[158,312],small:[[236,3.6],[128,2.2],[296,9]]});flue(-18.7,28,-15.7,22.9,17.3,24.4);flue(-12.6,28.9,-15.7,22.9,17.3,24.4);flue(-20.9,19.4,-15.7,22.9,17.8,23.6)
    const [x,z]=P(-9.6,18.2);o.stair(x,z,1.75,11,17.4,23.2,{storeys:1})})
  k.using(story(['South-east tower','Südostturm'],['The slimmer pair of towers stands on the garden side. The medallions show heads in profile and in full relief.','Das schlankere Turmpaar steht auf der Gartenseite. Die Medaillons zeigen Köpfe im Profil und voll ausgearbeitet.']),()=>{
    tower(15.3,23.4,6.1,{tip:24.9,bays:[187,122,284],lofts:[187,284],medals:[218,155],small:[[95,9]]});flue(12.2,26,15.3,23.4,17.6,23.9);flue(18.2,25.8,15.3,23.4,17.6,23.9)})
  k.using(story(['North-west tower','Nordwestturm'],['Of white stone, with an open lantern on its curved roof. Its present shape dates from about 1910.','Aus weißem Stein, mit offener Laterne auf dem geschweiften Dach. Seine heutige Form stammt von etwa 1910.']),()=>{
    tower(-15.8,-22,8,{ink:STONE,kind:ASHLAR,bell:true,bays:[238,312,29],small:[[275,8.6],[350,3],[350,9],[205,9.4]]});flue(-21.4,-22.4,-15.8,-22,17.6,26.2,{top:'points',l:1.35});flue(-15.5,-28.4,-15.8,-22,17.6,25.6,{top:'points',l:1.35});flue(-9.6,-22,-15.8,-22,17.6,24.6,{top:'points',l:1.35})})
  k.using(story(['North-east tower','Nordostturm'],['The plainest of the four, with a carved panel and chimneys of red brick.','Der schlichteste der vier Türme, mit einer Relieftafel und Kaminen aus rotem Backstein.']),()=>{
    const [x,z]=tower(14.9,-25,6.1,{ink:GREY,tip:24.9,bays:[62],lofts:[],small:[[300,8.4,1.3],[300,3,1.2],[278,9],[20,8.6,1.3],[20,3,1.2]]});flue(17.8,-23.9,14.9,-25,17.8,23.4,{ink:REDS,kind:BRICK,l:1.3,lattice:1,inlay:'#7a4636'});flue(12.9,-23.4,14.9,-25,18.4,22.4,{ink:REDS,kind:BRICK,l:1.1,lattice:1,inlay:'#7a4636'})
    const f=side(x,z,6.12,bear(345),2.4);loose('#d8cfbd',PLAIN,()=>{block(f,0,2.4,8,10,.06,-.2);for(const [a,b,c,d] of [[-.12,2.52,9.9,10.15],[-.12,2.52,7.85,8.1],[-.1,.16,8.1,9.9],[2.24,2.5,8.1,9.9]])block(f,a,b,c,d,.2,-.2)});t.medal(f,1.2,9,.6)
  })
}

/** The two wings between the towers, with the south front of the Renaissance and the older north front. */
function wings(k,m,o,t){
  const {loose,block}=m,{spot}=o,a=-15.5,b=13
  k.using(story(['South front','Südfront'],['Busts in round frames, pilasters and shells: the south front follows the taste of the early Renaissance.','Büsten in runden Rahmen, Pilaster und Muscheln: Die Südfront folgt dem Geschmack der frühen Renaissance.']),()=>{
    const f=F(a,19.7,b,19.7),su=u=>u-a,ax=[-5.9,.7,7.4],open=[]
    for(const u of ax){open.push(...t.win(f,su(u),1.9,1.75,3.45),...t.win(f,su(u),7.75,1.75,3.45));t.bay(f,su(u),1.75,[[1.9,3.45],[7.75,3.45]],{fields:[[6.05,.72]]})}
    k.using({ink:TAN,kind:PLASTER},()=>k.solid(box(a,13.3,b,19.7),DEEP,12,{openings:open}));k.using({ink:TRIM},()=>k.solid(box(a,13.3,b,19.7),11.99,WING+.4))
    o.lines(f,[[1.3,.25,.16],[5.75,.2,.12],[6.85,.2,.12],[12,.26,.22],[13.05,.2,.16],[14.05,.28,.3]],{from:4});loose(TRIM,PLAIN,()=>{for(const [n,y,r] of [[13,12.66,.2],[9,13.65,.24]])for(let i=0;i<n;i++)t.ring(f,su(-7.6+i*(16/(n-1))),y,r,.08,.1,8)})
    for(const u of [-2.6,4.05])for(const y of [4,9.6])t.medal(f,su(u),y,.8)
    for(const u of ax){const w=2.7,g=f.part(su(u)-w/2,su(u)+w/2,.06),q=g.at;k.using({ink:TRIM},()=>k.solid([q(0),q(w),q(w,-4),q(0,-4)],12.6,16.1,{openings:t.win(g,w/2,13.35,1.7,2.3,{panes:4})}));loose(TRIM,PLAIN,()=>{for(const e of [.2,w-.2]){block(g,e-.2,e+.2,12.8,15.9,.12);block(g,e-.27,e+.27,15.7,15.9,.2)}block(g,-.12,w+.12,16.1,16.32,.26,-.4);t.slab(g,t.bow(w/2,16.32,w*.82,.95),.08,-.35);for(let i=0;i<8;i++){const p=j=>spot(g,w/2+Math.cos(j/8*Math.PI)*w*.43,0,16.34+Math.sin(j/8*Math.PI)*1.05);k.beam(p(i),p(i+1),.4,.14)}for(let i=1;i<7;i++){const s=i/7*Math.PI;k.beam(spot(g,w/2,.1,16.4),spot(g,w/2+Math.cos(s)*w*.36,.1,16.4+Math.sin(s)*.82),.07,.06)}})
      t.candle(spot(g,w/2,-.05,17.35),1.1);for(const e of [.08,w-.08])t.candle(spot(g,e,-.05,16.32),1.15,.14);o.hip([q(0,-.3),q(0,-5.6),q(w,-5.6),q(w,-.3)],q(w/2,-.3),q(w/2,-5.6),16.25,17.2,{over:.06,gables:[1,1],ridge:SLATES})}
  })
  k.using(story(['North front','Nordfront'],['The oldest parts stand here above the moat. The pointed arches below carry a balcony. A rider is carved between the windows.','Hier über dem Graben stehen die ältesten Teile. Die spitzen Bögen unten tragen einen Balkon. Zwischen den Fenstern ist ein Reiter in Stein gehauen.']),()=>{
    const f=F(b,-15.3,-14.5,-15.3),n=u=>b-u,open=[],hi=[[8.3,.95],[6,1.75],[2.5,1.75,1],[-1.2,.95],[-4.6,1.75,1],[-7.4,1.3]],lo=[[8.3,.95],[6,1.75],[-7.2,1.5]]
    const edge=(u,y,w,h)=>loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<Math.floor(h/.42);i++){const l=i%2?.3:.55,q=n(u)+s*(w/2+.12);block(f,s>0?q:q-l,s>0?q+l:q,y+i*.42,y+i*.42+.39,.05)}block(f,n(u)-w/2-.6,n(u)+w/2+.6,y+h+.2,y+h+.4,.2);block(f,n(u)-w/2-.5,n(u)+w/2+.5,y-.25,y-.05,.18)})
    for(const [u,w,bal] of hi){open.push(...t.win(f,n(u),8,w,2.9,{n:w>1.5?2:1,rim:.12}));edge(u,8,w,2.9);if(bal){loose(TRIM,PLAIN,()=>{for(let i=0;i<3;i++)block(f,n(u)-.45-i*.35,n(u)+.45+i*.35,6.6+i*.35,6.96+i*.35,.35+i*.35);block(f,n(u)-1.4,n(u)+1.4,7.62,7.8,1.15)});m.balustrade(f,n(u)-1.35,n(u)+1.35,7.8,{h:.85,out:1,every:9,step:.3})}}
    for(const [u,w] of lo){open.push(...t.win(f,n(u),2.1,w,3.3,{n:w>1.4?2:1,rim:.12}));edge(u,2.1,w,3.3)}
    k.using({ink:GREY,kind:PLASTER},()=>k.solid(box(-14.5,-15.3,b,-13),DEEP,WING-.5,{openings:open}))
    // The cornice on brackets with a low crown above it.
    loose(TRIM,PLAIN,()=>{for(let u=3;u<23;u+=.72)for(let j=0;j<2;j++)block(f,u,u+.34,12.2+j*.35,12.56+j*.35,.18+j*.2);block(f,2,24,12.9,13.15,.5,-.3);block(f,2,24,13.15,14.2,.36,-.2);block(f,2,24,14.2,14.36,.46,-.3);for(let u=2.4;u<23;u+=1.44)block(f,u,u+.72,13.35,14,.42)})
    // The rider in his frame.
    {const c=n(-1.2);loose(TRIM,PLAIN,()=>{block(f,c-1.2,c+1.2,3,3.3,.35);for(const s of [-1,1])block(f,c+s*1.05-.16,c+s*1.05+.16,3.3,6,.22);m.arch(f,c,3.3,4.9,.86,.16,.22,10);t.slab(f,[[c-.95,6],[c+.95,6],[c,7.2]],.16,-.05);block(f,c-1.25,c+1.25,5.95,6.1,.26)
        k.beam(spot(f,c-.4,.12,4.15),spot(f,c+.35,.12,4.2),.22,.3);for(const s of [-.36,-.24,.22,.34])k.beam(spot(f,c+s,.12,4.1),spot(f,c+s*1.25,.12,3.45),.09,.09);k.beam(spot(f,c+.32,.12,4.25),spot(f,c+.6,.12,4.7),.14,.18);k.beam(spot(f,c+.55,.12,4.72),spot(f,c+.78,.12,4.55),.12,.14);const [x,,z]=spot(f,c-.02,.14,0);k.cone(x,z,.16,.12,4.3,4.8,7);k.cone(x,z,.09,.08,4.82,5.05,7)});for(const s of [-1,1])t.candle(spot(f,c+s*1.05,.1,6.05),1.1,.11);t.candle(spot(f,c,.06,7),.8,.1)}
    for(const u of [2.5,-4.6]){const w=2.5,g=f.part(n(u)-w/2,n(u)+w/2,.1),q=g.at;k.using({ink:TRIM},()=>k.solid([q(0),q(w),q(w,-4.4),q(0,-4.4)],12.8,17.6,{openings:t.win(g,w/2,14.9,1.45,2.2,{panes:4,rim:.1})}));loose(TRIM,PLAIN,()=>{for(const e of [.05,w-.05])block(g,e-.2,e+.2,13,18,.2);t.slab(g,[[0,17.6],[w,17.6],[w/2,20.4]],.02,-.4);for(const s of [-1,1]){k.beam(spot(g,w/2+s*(w/2+.1),0,17.6),spot(g,w/2,0,20.6),.45,.16);for(const e of [.25,.5,.75]){const [x,,z]=spot(g,w/2+s*(w/2)*(1-e),.05,0);k.cone(x,z,.07,.16,17.75+e*2.85,18.05+e*2.85,5)}}m.arch(g,w/2,17.6,17.9,.7,.12,.12,8);const [x,,z]=spot(g,w/2,-.1,0);k.cone(x,z,.13,.09,20.4,21.8,6);k.beam(spot(g,w/2-.42,-.1,21.3),spot(g,w/2+.42,-.1,21.3),.16,.16);k.cone(x,z,.17,.04,21.7,22.1,6)});for(const e of [.05,w-.05])o.pinnacle(...spot(g,e,.02,18),2.2,.17);o.hip([q(0,-.3),q(0,-5),q(w,-5),q(w,-.3)],q(w/2,-.3),q(w/2,-5),17.6,19.4,{over:.06,gables:[1,1],ridge:SLATES})}
    for(const u of [8.6,-8.4]){const g=f.part(n(u)-.55,n(u)+.55,-1),q=g.at;loose('#5d4c40',PLAIN,()=>{k.solid([q(0),q(1.1),q(1.1,-2),q(0,-2)],14.6,16.3,{openings:[[g.at(.55),15,'rect',.62,1.05,.15,'pane']]});t.slab(g,[[-.12,16.3],[1.22,16.3],[.55,17.5]],.15,-2)})}
    for(const [u,y] of [[4.75,24.3],[-.95,24.6]]){const [x,z]=P(u,-12.9);t.flue(x,z,Q.turn,15,y,{l:1.75,w:1.15,ink:REDS,kind:BRICK,lattice:1,inlay:'#7a4636'})}
  })
  k.using(story(['Court','Hof'],['White stone and tall windows around three sides, closed in the west by the portico with its terrace.','Weißer Stein und hohe Fenster an drei Seiten, im Westen geschlossen vom Portikus mit seiner Terrasse.']),()=>{
    const north=F(a,-6.2,b,-6.2),south=F(b,7,a,7),axes=[-7,-2.6,1.8,6.2,10.4],no=[],so=[];for(const u of [-12,...axes]){for(const [f,q,open] of [[north,u-a,no],[south,b-u,so]]){if(u!==-12){open.push(...t.french(f,q,u===1.8?1.05:1.5,1.4,u===1.8?3.7:3.2));t.cap(f,q,5.5,2.1,'tri')}open.push(...t.french(f,q,u===-12?7.15:7.9,1.4,u===-12?3.6:2.9));t.cap(f,q,11.2,2,0)}}
    const nw=F(a,-13,a,-6.2),sw=F(a,7,a,13.3),w=[[nw,2.7,no],[sw,4,so]];for(const [f,c,open] of w){open.push(...t.french(f,c,1.4,1.5,3.5),...t.french(f,c,7.6,1.5,3.5));t.cap(f,c,5.75,2.5,'tri');t.cap(f,c,11.7,2.4,0)}
    k.solid(box(a,-13,b,-6.2),DEEP,WING,{openings:no});k.solid(box(a,7,b,13.3),DEEP,WING,{openings:so})
    for(const f of [north,south,nw,sw]){o.lines(f,[[1.2,.2,.1],[6.2,.22,.14],[7,.16,.1],[12.75,.18,.14],[13.35,.2,.24],[13.55,.32,.42]])}for(const [f,u,d] of [[nw,nw.long,-1],[sw,0,1],[north,0,1],[south,south.long,-1]])t.teeth(f,u,d,1.4,12.7)
    // Roofs with a small high end to the west.
    o.hip([...box(a-.2,-15.4,b+3.4,-6)],P(-11.8,-10.9),P(b+3.4,-10.9),WING+.35,19.3,{over:.12,gables:[0,1]});o.hip([...box(a-.2,6.8,b+3.4,19.6)],P(-11.8,13.4),P(b+3.4,13.4),WING+.35,19.8,{over:.12,gables:[0,1]})
    for(const [v,y] of [[-10.9,19.3],[13.4,19.8]]){const [x,z]=P(-11.8,v);m.finial(x,y,z,1.8)}t.eye(nw,2.7,15.9,.7);t.eye(sw,4,15.9,.7)
    for(const u of [-7,-2.6,1.8,6.2]){t.dormer(north,u-a,14.35,{style:u===-2.6?'bow':'tri'});t.dormer(south,b-u,14.35,{style:u===-2.6?'bow':'tri'})}
    for(const [u,v,y] of [[-8.6,14.2,23],[-2.2,14.6,22.4],[4.2,12.4,22.6],[9.6,14.4,22.4]]){const [x,z]=P(u,v);t.flue(x,z,Q.turn,17.4,y,{l:1.5,w:1})}{const [x,z]=P(-9.2,-12);t.flue(x,z,Q.turn+90,17,22.4,{l:1.3,w:1,ink:REDS,kind:BRICK,lattice:1,inlay:'#7a4636'})}
  })
}

/** The east front of 1787 with its court side. */
function east(k,m,o,t){
  const {loose,block}=m,{spot}=o,a=13,b=21.5,c=23.4,HI=16.4
  k.using(story(['East front','Ostfront'],['Vincent Barré joined the towers with this front in 1787. Its three blocks and the pediment with the arms look to the river.','Vincent Barré verband 1787 die Türme mit dieser Front. Ihre drei Baukörper und der Giebel mit dem Wappen blicken zum Fluss.']),()=>{
    const side3=(f,xs)=>{const open=[];xs.forEach((u,i)=>{open.push(...t.french(f,u,.75,1.55,3.95),...t.french(f,u,7.3,1.55,3.9),...t.french(f,u,13,1.4,2.15));if(i!==1)t.cap(f,u,5.55,2.7,'seg');else loose(TRIM,PLAIN,()=>block(f,u-1.05,u+1.05,4.95,5.15,.18));loose(TRIM,PLAIN,()=>{block(f,u-1.1,u+1.1,12.68,12.86,.2);for(const s of [-1,1])for(const [y,h] of [[.75,3.95],[7.3,3.9]])block(f,u+s*.93-.13,u+s*.93+.13,y,y+h,.05);block(f,u-1.06,u+1.06,11.35,11.6,.09)})});return open}
    const bands=f=>{o.lines(f,[[.35,.25,.12],[6.75,.24,.14],[7,.14,.08],[12.35,.16,.08],[HI-.45,.2,.18],[HI-.25,.2,.34],[HI-.05,.22,.5]]);t.teeth(f,0,1,.8,15.7,{w:1,h:.56});t.teeth(f,f.long,-1,.8,15.7,{w:1,h:.56})}
    const s=F(b,20.2,b,9.2),n=F(b,-9.2,b,-20.6),e=F(c,9.2,c,-9.2),open=side3(e,[5.75,9.2,12.65])
    for(const [f,v0,v1] of [[s,9.2,20.2],[n,-20.6,-9.2]]){const xs=f===s?[2.5,5.6,8.7]:[2.4,5.5,8.7];k.solid(box(a,v0,b,v1),f===n?DEEP:-2,HI,{openings:side3(f,xs)});bands(f)
      const mid=17.2,p=v0+3.5,q=v1-3.5;o.hip([P(b+.35,v0-.2),P(b+.35,v1+.2),P(a-.35,v1+.2),P(a-.35,v0-.2)],P(mid,p),P(mid,q),HI+.2,24.2,{over:.1});for(const v of [p,q]){const [x,z]=P(mid,v);m.finial(x,24.1,z,1.4)}loose(LEAD,PLAIN,()=>k.beam([...P(mid,p)].flatMap((g,i)=>i?[24.35,g]:[g]),[...P(mid,q)].flatMap((g,i)=>i?[24.35,g]:[g]),.6,.35))
      t.dormer(f,xs[1],HI+.55,{style:'tri',w:2.1,wide:1.15,high:1.7,deep:2,back:.15});t.eye(f,xs[0]-.1,HI+1.75,.6);t.eye(f,xs[2]+.1,HI+1.75,.6)}
    // The middle block with niches, ovals and the great pediment.
    for(const u of [3,15.4]){for(const y of [1.8,8]){open.push([e.at(u),y,'round',.95,2.3,.32,'stone']);loose(TRIM,PLAIN,()=>block(e,u-.75,u+.75,y-.22,y-.04,.2))}loose('#d2c6ab',PLAIN,()=>{const q=j=>spot(e,u+Math.cos(j/14*6.2832)*.62,.1,14+Math.sin(j/14*6.2832)*.85);for(let i=0;i<14;i++)k.beam(q(i),q(i+1),.2,.2);k.polygon(Array.from({length:12},(_,i)=>spot(e,u+Math.cos(i/12*6.2832)*.34,.14,14+Math.sin(i/12*6.2832)*.5)));block(e,u-.3,u+.3,14.9,15.15,.2)})}
    k.solid(box(17,-9.2,c,9.2),-2,HI,{openings:open});k.solid(box(a,-9.2,17.1,9.2),-2,14.1,{openings:court(k,m,o,t)});bands(e);m.gable(e,HI+.15,20,{thick:.6,cope:TRIM,copeWide:.42,over:.25})
    o.hip(box(17,-9.3,c-.5,9.3),P(17,0),P(c-.5,0),HI+.2,19.9,{over:.05,gables:[1,1]})
    loose('#d2c6ab',PLAIN,()=>{const u=9.2;t.ring(e,u,18,.75,.2,.3,14);t.disc(e,u,18,.75,.14);block(e,u-.45,u+.45,18.95,19.25,.3);for(const d of [-1,1]){let l=null;for(let i=0;i<=8;i++){const p=spot(e,u+d*(.95+i*.5),.12,17.75-Math.sin(i/8*Math.PI)*.45-i*.03);if(l)k.beam(l,p,.26,.3-i*.015);l=p}k.beam(spot(e,u+d*1,.14,18.5),spot(e,u+d*2,.14,18.05),.2,.26);k.beam(spot(e,u+d*4.95,.12,17.55),spot(e,u+d*5.05,.12,16.95),.2,.22)}
      loose('#fbf7ec',PLAIN,()=>{for(let i=0;i<3;i++)k.beam(spot(e,u-.35+i*.35,.18,17.6),spot(e,u-.35+i*.35,.18,18.4),.1,.06)})})
    // The roof with iron flowers along its flat top.
    const top=21.6;k.using({ink:SLATES,kind:SLATE},()=>{const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},A=v=>q(a-.45,v,14.05),B=v=>q(c-.7,v,HI+.2),C=v=>q(16.4,v,top),D=v=>q(18.8,v,top),n=-9.4,s=9.4,i=-5.6,j=5.6;o.up(A(n),A(s),C(j));o.up(A(n),C(j),C(i));o.up(B(n),B(s),D(j));o.up(B(n),D(j),D(i));o.up(C(i),C(j),D(j));o.up(C(i),D(j),D(i));for(const [v,w] of [[n,i],[s,j]]){o.up(A(v),B(v),D(w));o.up(A(v),D(w),C(w))}});const r=[P(16.4,-5.6),P(18.8,-5.6),P(18.8,5.6),P(16.4,5.6)]
    loose(LEAD,PLAIN,()=>r.forEach(([x,z],i)=>{const [p,q]=r[(i+1)%4];k.beam([x,top+.08,z],[p,top+.08,q],.35,.3)}))
    for(const u of [16.5,18.7]){const f=F(u,5.6,u,-5.6);loose('#434a52',IRON,()=>{for(const [y,h] of [[top+.2,.07],[top+.75,.05]])block(f,0,f.long,y,y+h,.03,-.03);for(let i=0;i<=16;i++){const q=i*.7,h=i%2?1.05:1.45,p=(d,y)=>spot(f,q+d,0,top+y);k.beam(p(0,.2),p(0,h),.05,.05);const [x,,z]=p(0,0);k.cone(x,z,.03,.14,top+h-.05,top+h+.1,5);k.cone(x,z,.14,.02,top+h+.1,top+h+.35,5);if(i<16){k.beam(p(.02,.25),p(.35,.7),.04,.04);k.beam(p(.35,.7),p(.68,.25),.04,.04)}}})}
    for(const v of [-5.6,5.6]){const [x,z]=P(17.6,v);m.finial(x,top+.1,z,4)}
    for(const [u,v] of [[18.6,8.7],[18.6,-8.7]]){const [x,z]=P(u,v);k.using({ink:'#e2d6c0'},()=>k.solid(rectAt(x,z,.6,.75),HI,23.2));loose(REDS,PLAIN,()=>{for(let y=17.6;y<22.6;y+=.62)k.solid(rectAt(x,z,.63,.5),y,y+.34)});loose(TRIM,PLAIN,()=>k.solid(rectAt(x,z,.75,.9),23.2,23.45))}
  })
}
const rectAt=(x,z,a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([p,q])=>[x+p*.9304+q*.3665,z-p*.3665+q*.9304])
function court(k,m,o,t){
  const {loose,block}=m,f=F(13,-6.2,13,7),open=[],L=f.long;for(const u of [3.1,L-3.1]){open.push(...t.french(f,u,1.35,1.5,3.5),...t.french(f,u,7.8,1.5,3.3));t.cap(f,u,5.6,2.3,0);t.cap(f,u,11.7,2.5,'tri');t.dormer(f,u,14.6,{style:'bow',w:2.2,wide:1.3,high:1.9,back:.3})}
  open.push(...t.french(f,L/2,1.05,1.7,3.9),...t.french(f,L/2,7.8,1.5,3.3));o.lines(f,[[1.2,.2,.1],[6.3,.22,.14],[13.2,.22,.2],[13.9,.3,.4]])
  // The clock between the dormers.
  loose(TRIM,PLAIN,()=>{const c=L/2;block(f,c-2,c+2,14.2,16.2,.2,-.8);block(f,c-2.1,c+2.1,16.2,16.45,.35,-.8);t.slab(f,[[c-.95,16.45],[c+.95,16.45],[c+.75,18.6],[c-.75,18.6]],.2,-.8);block(f,c-1,c+1,18.6,18.85,.35,-.85);t.slab(f,t.bow(c,18.85,1.5,.7),.2,-.6);t.ring(f,c,17.5,.55,.14,.34,14)});loose('#3a4650',PLAIN,()=>t.disc(f,L/2,17.5,.52,.26,16));t.candle(o.spot(f,L/2,-.1,19.4),1.5)
  return open
}

/** The portico of three arches with its terrace, the forecourt and the bridge to the town. */
function porch(k,m,o,t){
  const {loose,block}=m,W=-14.2,E=-9.8
  k.using(story(['Portico','Portikus'],['Three arches lead from the bridge into the court. Vincent Barré placed them between the wings after 1785.','Drei Bögen führen von der Brücke in den Hof. Vincent Barré setzte sie nach 1785 zwischen die Flügel.']),()=>{
    const V=[-3.95,.4,4.75],arcs=f=>V.map(v=>[f(v),1.02,'round',2.9,4.5,.5,'open']);for(const [u0,u1] of [[W,W+.95],[E-.95,E]]){const w=F(u0,-6.2,u0,7),e=F(u1,7,u1,-6.2);k.solid(box(u0,-6.21,u1,7.01),0,6.6,{openings:[...arcs(v=>w.at(v+6.2)),...arcs(v=>e.at(7-v))]});for(const [f,q] of [[w,v=>v+6.2],[e,v=>7-v]]){loose(TRIM,PLAIN,()=>{for(const v of V){m.arch(f,q(v),1.1,4.07,1.45,.24,.07,12);block(f,q(v)-.17,q(v)+.17,5.5,6.1,.16)}});o.lines(f,[[6.15,.18,.14],[6.42,.26,.34]])}}
    k.solid(box(W+.02,-6.2,E-.02,7),6.58,6.95);for(const f of [F(W+.2,-6.2,W+.2,7),F(E-.2,7,E-.2,-6.2)])m.balustrade(f,0,f.long,6.95,{h:1,step:.38,every:3.3})
  })
  k.using({ink:GRAVEL,kind:PAVING},()=>k.solid(box(-15.6,-6.3,13.1,7.1),0,1))
  k.using(story(['Bridge','Brücke'],['The way from the town crosses the dry moat here.','Hier führt der Weg von der Stadt über den trockenen Graben.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{const f=F(-21.5,3,-39.5,3),b=F(-39.5,-2.2,-21.5,-2.2);k.solid(box(-22,-10.5,-15.4,11.5),DEEP,.8);k.solid(box(-40.8,-2.2,-21.9,3),DEEP,.8,{openings:[[f.at(6),-8.2,'round',4.4,6.4,4,'dark'],[b.at(f.long-6),-8.2,'round',4.4,6.4,4,'dark']]});loose(STONE,PLAIN,()=>{m.arch(f,6,-8.2,-4,2.2,.4,.08,12);m.arch(b,f.long-6,-8.2,-4,2.2,.4,.08,12)})})
    k.using({ink:GRAVEL,kind:PAVING},()=>{k.solid(box(-41.2,-2.2,-21.9,3),.79,1);k.solid(box(-22,-10.5,-15.4,11.5),.79,1)})
    for(const [a,b,c,d] of [[-22,2.8,-41,2.8],[-41,-2,-22,-2],[-21.8,-10.3,-21.8,-2],[-21.8,2.8,-21.8,11.3]]){const f=F(a,b,c,d);m.balustrade(f,0,f.long,1,{h:.95,step:.42,every:3})}
  })
}

/** Walls of the moat, the terraces before both fronts and the bridge to the gardens. */
function moat(k,m,o,t,ground){
  const {loose,block}=m
  // A wall along a line; the high ground lies to its left. It reaches back over the drawn slope of the ground.
  const bank=(line,{ink=ROUGH,lid=GRAVEL,back=4.9,rail,wall,y:own,low=DEEP}={})=>{const n=line.length,off=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}),far=line.map((p,i)=>[p[0]+off[i][0]*back,p[1]+off[i][1]*back]),ys=line.map((p,i)=>own?own[i]:ground(...far[i])+.04)
    for(let i=0;i<n-1;i++){const [a,b]=[line[i],line[i+1]],[c,d]=[far[i],far[i+1]],v=(p,y)=>[p[0],y,p[1]],two=(...q)=>{k.polygon(q);k.polygon([...q].reverse())};k.using({ink,kind:RUBBLE},()=>two(v(a,low),v(b,low),v(b,ys[i+1]),v(a,ys[i])));loose(lid,PLAIN,()=>two(v(a,ys[i]),v(b,ys[i+1]),v(d,ys[i+1]),v(c,ys[i])))
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]),parts=Math.max(1,Math.round(l/8));if(rail)for(let j=0;j<parts;j++){const q=e=>[a[0]+(b[0]-a[0])*e/parts+off[i][0]*.3,a[1]+(b[1]-a[1])*e/parts+off[i][1]*.3],y=ys[i]+(ys[i+1]-ys[i])*(j+.5)/parts,[A,B]=[q(j+1),q(j)],f=F0(A,B);m.balustrade(f,0,f.long,y-.05,{h:.95,step:.5,every:4})}
      if(wall)k.using({ink,kind:RUBBLE},()=>{const w=off[i],g=p=>[p[0]+w[0]*.5,p[1]+w[1]*.5],[A,B]=[g(a),g(b)],h=1.1;two(v(a,ys[i]),v(b,ys[i+1]),v(b,ys[i+1]+h),v(a,ys[i]+h));two(v(A,ys[i]),v(B,ys[i+1]),v(B,ys[i+1]+h),v(A,ys[i]+h));two(v(a,ys[i]+h),v(b,ys[i+1]+h),v(B,ys[i+1]+h),v(A,ys[i]+h))})}}
  k.using(story(['Dry moat','Trockener Graben'],['The moat is older than the present fronts. Its eastern part was filled in when the new front was built.','Der Graben ist älter als die heutigen Fronten. Sein östlicher Teil wurde beim Bau der neuen Front zugeschüttet.']),()=>{
    bank([[-46.6,-13.6],[-50,-25],[-48,-41],[-12,-79]],{wall:true});bank([[-26,25],[-30,21],[-37,10],[-43.6,-7]].slice(0),{wall:true})
    bank([[17,-12.4],[21,-13],[28,-14.2],[32.4,-11.8]],{y:[.5,.4,.3,.3]});bank([[72.5,-9.3],[46,4],[40.2,2.6]],{lid:'#b8b48a',rail:true,y:[-.7,-.1,.2]});bank([[36.2,-14],[38,-18],[47,-20.2],[53,-16.2],[70,-21.5],[98,-35]],{lid:'#b8b48a',y:[.4,.1,-.4,-.6,-1,-1.6]})
    const s=[[34.8,9.8],[12,18.4],[0,24.6],[-13,29],[-24,28.4]];for(let i=0;i<4;i++){const a=s[i],b=s[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/8));for(let j=0;j<n;j++){const q=e=>[a[0]+(b[0]-a[0])*e/n,a[1]+(b[1]-a[1])*e/n],f=F0(q(j+1),q(j)),y=.55-f.at(f.long/2)[0]*.013;loose(STONE,PLAIN,()=>block(f,0,f.long,y-1.6,y,.25,-.25));m.balustrade(f,0,f.long,y,{h:.95,step:.5,every:4})}}
  })
  // Terrace on three round arches before the south front, balcony on four pointed ones before the north front.
  k.using(story(['South terrace','Südterrasse'],['Three round arches carry the terrace over the moat.','Drei Rundbögen tragen die Terrasse über dem Graben.']),()=>{
    const f=F(-9,22.6,10.4,22.6);k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(-9,19.6,10.4,22.6),DEEP,.75,{openings:[4.9,9.7,14.5].map(u=>[f.at(u),-8.3,'round',3.9,7.7,2.6,'dark'])}));loose(STONE,PLAIN,()=>{for(const u of [4.9,9.7,14.5])m.arch(f,u,-8.3,-2.55,1.95,.42,.08,14)});loose(GRAVEL,PLAIN,()=>k.solid(box(-9,19.6,10.4,22.7),.74,1));o.lines(f,[[.62,.3,.2]]);m.balustrade(f,1,18.2,1,{h:.95,step:.38,every:3})
    for(const u of [-2.6,4.4]){const [x,z]=P(u,21.6);loose('#f2eee4',PLAIN,()=>k.solid(rectAt(x,z,.3,.3),1,1.6));m.figure(x,1.6,z,1.7,{ink:'#f6f3ea',turn:Q.bear(180)})}})
  k.using(story(['Pointed arches','Spitzbögen'],['Four tall pointed arches carry the balcony over the moat.','Vier hohe Spitzbögen tragen den Balkon über dem Graben.']),()=>{
    const f=F(10,-18.6,-9,-18.6),xs=[4,7.7,11.4,15.1];const g=F(-9,-17.5,10,-17.5);k.using({ink:STONE,kind:PLASTER},()=>k.solid(box(-9,-18.6,10,-17.5),DEEP,1.1,{openings:xs.flatMap(u=>[[f.at(u),-8.4,'pointed',2.9,8.3,.55,'open'],[g.at(19-u),-8.4,'pointed',2.9,8.3,.55,'open']])}));k.using({ink:'#8f8371',kind:RUBBLE},()=>k.solid(box(-9,-17.3,10,-15.2),DEEP,1.09));loose(TRIM,PLAIN,()=>{for(const u of [2.15,5.85,9.55,13.25,16.95]){block(f,u-.42,u+.42,DEEP,-5,.55,-.1);block(f,u-.42,u+.42,-5,-4.5,.1,-.1,.55);block(f,u-.2,u+.2,-4.5,-2.6,.14)}block(f,1,18.2,1.1,1.4,.3)});m.balustrade(f,1.2,18,1.4,{h:.9,step:.34,every:3.7})})
  // Bridge to the lawn.
  k.using({ink:ROUGH,kind:RUBBLE},()=>{const r=[[32,-13.5],[36.3,-14.5],[40.4,3.4],[35.4,4.2]],y=.3;k.solid(r,DEEP,y);loose(GRAVEL,PLAIN,()=>k.solid(r,y-.01,y+.12));for(const [a,b] of [[r[1],r[2]],[r[3],r[0]]]){const f=F0(b,a);m.balustrade(f,0,f.long,y+.1,{h:.95,step:.5,every:3.6,out:-.25})}const f=F0(r[2],r[1]),g=F0(r[0],r[3]);for(const q of [f,g]){loose('#2f2a24',PLAIN,()=>k.polygon([[7,-8.2],[11.6,-8.2],...t.bow(9.3,-4.6,4.6,2.3).slice(2)].map(([u,y])=>o.spot(q,u,.05,y))));loose(STONE,PLAIN,()=>m.arch(q,9.3,-8.2,-4.6,2.3,.4,.1,12))}})
}
const F0=(a,b)=>facesOf([a,b])[0]

/** Rose garden on the spur, the round basin, the long lower garden and the lawn. */
function gardens(k,m,o,t,ground){
  const {loose,block}=m,green='#46602f'
  const drape=(ink,ring,up=.06)=>loose(ink,PLAIN,()=>k.lid(ring,(x,z)=>ground(x,z)+up)),circle=(x,z,r,n=20)=>arc(x,z,r,0,360,n)
  const strip=(a,b,w,ink=GRAVEL)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];drape(ink,[[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]])}
  // Lawns over the ground, in a grid between four corners: the aerial picture was taken in a dry summer.
  const lawn=(a,b,c,d,n,l)=>loose('#5f7340',PLAIN,()=>{const p=(i,j)=>{const u=i/n,v=j/l,q=[0,1].map(e=>(a[e]*(1-u)+b[e]*u)*(1-v)+(d[e]*(1-u)+c[e]*u)*v);return [q[0],ground(...q)+.2,q[1]]};for(let i=0;i<n;i++)for(let j=0;j<l;j++)k.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j))})
  lawn([2,32],[66.5,3],[72,50],[8,58],16,10);lawn([8,58],[72,50],[87.5,146],[24,146],16,18);lawn([84.5,-1],[104.5,-3],[124.5,140],[104.5,144],5,28)
  const hedge=(pts,wide,high,closed)=>loose(green,LEAVES,()=>pts.forEach((p,i)=>{if(!closed&&i===pts.length-1)return;const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/7));for(let j=0;j<n;j++){const s=(j+.5)/n,x=p[0]+(q[0]-p[0])*s,z=p[1]+(q[1]-p[1])*s;k.box(frame(x,z,Math.atan2(q[0]-p[0],p[1]-q[1])*57.2958),l/n+.02,wide,ground(x,z)-.4,ground(x,z)+high)}}))
  const ball=(x,z,r)=>{const y=ground(x,z);loose(green,LEAVES,()=>{k.cone(x,z,r*.55,r,y-.1,y+r*.6,10);k.cone(x,z,r,r*.8,y+r*.6,y+r*1.3,10);k.cone(x,z,r*.8,r*.2,y+r*1.3,y+r*1.75,10)})},yew=(x,z,r,h)=>{const y=ground(x,z);loose('#3b542b',LEAVES,()=>{k.cone(x,z,r,r*.55,y-.1,y+h*.5,9);k.cone(x,z,r*.55,.08,y+h*.5,y+h,9)})}
  k.using(story(['Rose garden','Rosengarten'],['Augustin d’Ursel laid out this garden on the spur in the 1990s.','Augustin d’Ursel legte diesen Garten auf dem Sporn in den 1990er Jahren an.']),()=>{
    const C=[61.5,-36],out=[[43,-29.4],[46.6,-34.6],[59.5,-41],[73,-46.4],[79.8,-43.6],[79.6,-32.6],[72,-26.2],[60,-21.6],[51.5,-21.8]]
    out.forEach((p,i)=>strip(p,out[(i+1)%out.length],1.3));for(const p of [[43,-29.4],[59.5,-41],[79.8,-43.6],[79.6,-32.6],[72,-26.2],[67.4,-24.4],[61,-21.6],[51.5,-21.8]])strip(C,p,1.2);drape(GRAVEL,circle(...C,3.3),.08);loose(green,LEAVES,()=>{k.cone(...C,1.5,1.4,ground(...C)-.2,ground(...C)+.45,14)})
    hedge([[41,-29.5],[45.2,-36.2],[59,-43],[72.6,-49],[82.6,-47.2]],.8,1.15);hedge([[82.2,-44.4],[82.2,-31.8]],.6,.7);hedge([[40.4,-26.6],[48.8,-20.4]],.7,.7)
    {const y=ground(...C);loose(STONE,PLAIN,()=>{k.cone(...C,.62,.5,y+.2,y+.75,10);k.cone(...C,.26,.22,y+.75,y+2.1,10);k.cone(...C,.24,.45,y+2.1,y+2.35,10);k.cone(...C,.45,.45,y+2.35,y+2.5,10)})}
    const inks=['#b8747c','#d3a9ab','#e2d8cf','#a5606a'];let n=0;for(let i=0;i<620&&n<260;i++){const x=43+k.roll()*38,z=-47+k.roll()*26;if(!within(out,x,z)||Math.hypot(x-C[0],z-C[1])<4)continue;if([[43,-29.4],[59.5,-41],[79.8,-43.6],[79.6,-32.6],[72,-26.2],[67.4,-24.4],[61,-21.6],[51.5,-21.8]].some(p=>{const dx=p[0]-C[0],dz=p[1]-C[1],l=Math.hypot(dx,dz),a=((x-C[0])*dx+(z-C[1])*dz)/l;return a>0&&Math.abs((x-C[0])*dz-(z-C[1])*dx)/l<1.1}))continue;n++;const y=ground(x,z),r=.35+k.roll()*.4;loose(n%3?'#5d7a40':inks[n%4],LEAVES,()=>k.cone(x,z,r,r*.35,y-.1,y+.4+r,6))}
    // Two lawns with a round bed beside the roses.
    strip([33,-42],[78,-61],1.6);drape(GRAVEL,circle(55,-52,3.6),.08);loose(green,LEAVES,()=>k.cone(55,-52,1.9,1.7,ground(55,-52)-.1,ground(55,-52)+.6,14))
  })
  // Clipped yews before the east front.
  for(const v of [12.2,6.4,-6.4,-11.6,-15.2]){const [x,z]=P(27.2,v);yew(x,z,1,3.1)}hedge([P(29,19),P(29,3)],1.1,1.2);hedge([P(29,-3),P(29,-19)],1.1,1.2)
  k.using(story(['Lower garden','Unterer Garten'],['The long garden beside the Loir begins with a round basin. Édouard André redesigned the gardens about 1900.','Der lange Garten am Loir beginnt mit einem runden Becken. Édouard André gestaltete die Gärten um 1900 neu.']),()=>{
    const C=[94,-11.5],y=ground(...C);drape(GRAVEL,circle(...C,8,28),.06);drape('#7f8f58',circle(...C,5.6,24),.1);loose(STONE,PLAIN,()=>k.cone(...C,4.1,4.1,y-.2,y+.3,28));k.water(circle(...C,3.8,24),y+.34);hedge(Array.from({length:15},(_,i)=>spin(...C,-85+i*170/14,10.6)),1,1)
    strip([80,-6],[108,146],2.4);strip([107,-14],[128,140],2.4);for(const [x,z] of [[91,3],[102.5,1.5],[89.5,22],[109,19.5],[114,50.5],[93.5,53.5],[101,73.5],[112.5,71.5],[98,84],[118,81.5],[115.5,92.5],[104,94],[122.5,111.5],[102.5,114.5],[107,144.5]])ball(x,z,1.15);for(const [x,z] of [[99.5,17.5],[102,37],[104.5,55],[112.5,108.5],[114.8,126.5],[117,145]])yew(x,z,1.7,4.6)
    const p=[[103.5,77],[106,74.6],[109.5,75.4],[111.5,78],[113,87.4],[111,91.2],[107.4,92],[104.6,89.6]],w=ground(107,83);loose(STONE,PLAIN,()=>p.forEach((a,i)=>{const b=p[(i+1)%8];k.beam([a[0],w+.2,a[1]],[b[0],w+.2,b[1]],.5,.4)}));k.water(p,w+.22)
  })
  // The wall and balustrade along the great lawn, high above the lower garden, with clipped box beside the walk.
  k.using(story(['Great terrace','Große Terrasse'],['A long balustrade ends the lawn high above the lower garden and the river Loir.','Eine lange Balustrade schließt den Rasen hoch über dem unteren Garten und dem Loir ab.']),()=>{
    const a=[72.4,-8.8],b=[94.5,146],n=18,q=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];for(let i=0;i<n;i++){const f=F0(q(i+1),q(i)),y=Math.max(ground(...f.at(1,-2)),ground(...f.at(f.long-1,-2)));k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.55),f.at(0,-.55)],y-6.5,y+.05));loose(GRAVEL,PLAIN,()=>k.solid([f.at(0,-.5),f.at(f.long,-.5),f.at(f.long,-2.6),f.at(0,-2.6)],y-1.5,y+.03));m.balustrade(f,0,f.long,y+.05,{h:.95,step:.62,every:4.3,out:-.28})}
    for(const [x,z] of [[67.5,11.5],[69,23],[71,36.5],[73,50],[74.2,58.5],[83,116],[84,124],[86,137.5]]){const y=ground(x,z);loose(green,LEAVES,()=>k.box(frame(x,z,82),2,2,y-.2,y+1.5))}for(const [x,z] of [[73.8,54],[83.2,120]]){const y=ground(x,z);loose(STONE,PLAIN,()=>k.box(frame(x,z,82),.9,.9,y-.1,y+1.4));m.vase(x,y+1.4,z,1.5,{ink:'#f1ede2'})}
  })
}

export const castle=surveyed({
  id:'lelude',name:['Château du Lude','Schloss Le Lude'],place:['Le Lude, France','Le Lude, Frankreich'],spot:[0.159,47.6473],zero:45,survey:135,office:'fr',park:72,reach:210,woods:[130,.3],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,[[-47,-14],[-30,-19],[-20,8],[8,-2],[30,-14],[33,3],[0,20],[-26,22],[-41,0]],[[20,-50],[36,-50],[82,-66],[98,-36],[70,-20],[36,-14],[20,-14]],[[38,3],[72,-10],[96,146],[36,146],[30,60],[4,30]],[[78,-10],[108,-22],[130,146],[104,146]],[[-50,-26],[-47,-41],[-12,-78],[-8,-60],[-24,-44],[-40,-28]]]),
  level:[[MOAT,-8]],
  look:{loose:true,wall:['#ddd3bf',6],trim:'#e8dfcb',eaves:0,windows:null,parts:NEAR.map(([x,z])=>[x,z,{windows:{wide:1.1,high:1.6,every:6,story:3.3,sill:false}}])},
  more,
  about:['The ground, trees, houses around and the outline of the gardens come from the laser survey and the aerial pictures of the French mapping agency, and so do the outline of the castle and the heights of its roofs. The outline is drawn with right angles. Fronts, towers, dormers and chimneys are drawn by hand after photographs, to about half a metre. Estimated are the long sides of the court, the arches of both bridges and the north-east tower, which trees hide in most photographs. Busts, reliefs and carved frames are simplified, plants in the gardens are only suggested, windows are set by rule and only on the nearer houses around, and the inside is not shown.','Gelände, Bäume, umliegende Häuser und der Umriss der Gärten stammen aus der Laservermessung und den Luftbildern des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Dächer. Der Umriss ist rechtwinklig gezeichnet. Fronten, Türme, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Längsseiten des Hofes, die Bögen beider Brücken und der Nordostturm, den auf den meisten Fotografien Bäume verdecken. Büsten, Reliefs und geschnitzte Rahmen sind vereinfacht, die Pflanzen in den Gärten nur angedeutet, Fenster haben nur die näheren Häuser ringsum, nach einer Regel gesetzt, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle after the work of the 19th and early 20th centuries, with its gardens beside the Loir.','Das Schloss nach den Arbeiten des 19. und frühen 20. Jahrhunderts, mit seinen Gärten am Loir.']]],
  mini:{view:[[-8,6,-24],196,24,104],foot:0},table:[-4,-16,56,176],home:[[-3,8,-22],163,13,86],cover:[[-2,8.5,-22],170,12,76],
  sights:[[['South front','Südfront'],[-1,8.5,-8],160,5,60],[['Bridge and portico','Brücke und Portikus'],[-20,8,-22],252,7,52],[['North front','Nordfront'],[-12,6,-40],340,8,44],[['East front','Ostfront'],[12,9,-32],70,6,56],[['Court','Hof'],[-6,7,-26],250,34,44],[['Rose garden','Rosengarten'],[60,0,-36],120,28,52],[['From above','Von oben'],[24,0,-10],165,40,190]],
  story:[['The English took the fortress in the 1420s, and Ambroise de Loré and Gilles de Rais won it back in 1427. Jean de Daillon bought the estate in 1457. From the late 1470s he had the old castle rebuilt; the mason Jean Gendrot worked on the northern part in 1479.','In den 1420er Jahren nahmen die Engländer die Festung ein, 1427 eroberten Ambroise de Loré und Gilles de Rais sie zurück. Jean de Daillon kaufte das Gut 1457. Ab den späten 1470er Jahren ließ er die alte Burg umbauen; am nördlichen Teil arbeitete 1479 der Maurermeister Jean Gendrot.'],
    ['Jacques de Daillon went on building in the early 16th century, above all on the south wing in the new taste of the Renaissance. A small room painted about 1560 for Guy de Daillon and Jacqueline de La Fayette survives inside.','Jacques de Daillon baute im frühen 16. Jahrhundert weiter, vor allem am Südflügel im neuen Geschmack der Renaissance. Im Inneren ist ein kleiner Raum erhalten, der um 1560 für Guy de Daillon und Jacqueline de La Fayette ausgemalt wurde.'],
    ['In 1752 Joseph Julien Develaer bought the castle. From 1785 the architect Vincent Barré added the portico in the west and the new front in the east, and part of the moat was filled in. From about 1850 the Talhouët-Roy family had the older parts restored and richly decorated. The castle is privately owned.','1752 kaufte Joseph Julien Develaer das Schloss. Ab 1785 fügte der Architekt Vincent Barré im Westen den Portikus und im Osten die neue Front an, und ein Teil des Grabens wurde zugeschüttet. Ab etwa 1850 ließ die Familie Talhouët-Roy die älteren Teile restaurieren und reich verzieren. Das Schloss ist in Privatbesitz.']],
  sources:[['Heritage inventory of the Pays de la Loire: Château du Lude (Christine Toulier, 2009)','https://gertrude.paysdelaloire.fr/dossier/pdf/281d29cd-100b-4d6a-8791-88e66982f913/chateau-du-lude.pdf']]
})
