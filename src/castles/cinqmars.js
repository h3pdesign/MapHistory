import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 64 m above the sea, the level of the two spurs. The bottom of the moat lies at -6, the inner court at 4.
const STONE='#d2cab4',TRIM='#ddd5c0',ROUGH='#bdb19a',CROWN='#aea38f',OLD='#b8ae98',SLATES='#59606a',DARK='#37322b'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-62,54],[-46,44],[-40,34],[-46,8],[-42,-6],[-30,8],[-6,-8],[14,-20],[26,-8],[4,18],[2,34],[14,64],[4,84],[-26,104],[-50,122],[-62,122],[-66,102],[-84,84],[-76,62]]]
const PATH=[[[-18,29],[-14,24],[6,8],[22,-8],[24,-5],[8,12],[-10,28],[-15,34]],[[-32,40],[-30,44],[-34,52],[-40,60],[-44,68],[-47,67],[-43,58],[-37,49]]]
// The edge of the moat and the island in it; between them the ground is flat.
const OUTER=[[-31,14.6],[-18.8,29.4],[-12.4,37.4],[-1.8,51],[7.4,63.6],[-8,76],[-24,87.6],[-40,99.4],[-55,109.8],[-63.6,101],[-72.4,91],[-81,81],[-76,56]],ISLE=[[-40,30],[-35.6,36.4],[-31,42.6],[-27,48.6],[-21.6,52],[-14.6,54.8],[-8.8,61.4],[-19,69],[-24.8,70.4],[-29,75.4],[-36,79],[-41.4,81.4],[-41,86.6],[-52.4,95.4],[-59.4,87.6],[-56,83.6],[-62,76],[-69,66],[-76,56]]
const within=(l,x,z)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>z!==l[j][1]>z&&x<(l[j][0]-l[i][0])*(z-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c}
const story=(name,text)=>({item:{name,text}})
const ringAt=(x,z)=>(q,a)=>[x+Math.sin(a/57.29578)*q,z-Math.cos(a/57.29578)*q]

function more(k,ground,p,data){PATH.forEach(r=>pave(data,r));k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#87929a'}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m)}
  south(kit);north(kit);moat(kit);bridge(kit);lodge(kit);stair(kit);garden(kit)
})}

function tools(k,m){
  const {loose,block}=m
  /** The wall of a round tower with straight places at the windows: list of [bearing, sill, width, height, kind, back]. */
  const drum=(r,x,z,q,thick,y0,y1,list,opt={})=>{
    const P=ringAt(x,z),half=w=>Math.asin((w+.5)/2/(q-thick))*57.29578,flat=list.map(([b,,w])=>[(b-half(w)+360)%360,(b+half(w))%360]),turn=[]
    const inside=a=>flat.some(([u,v])=>u<v?a>u-1.5&&a<v+1.5:a>u-1.5||a<v+1.5)
    for(let a=0;a<360;a+=9)if(!inside(a))turn.push(a)
    turn.push(...flat.flat());turn.sort((a,b)=>a-b)
    r.wall(turn.map(a=>P(q,a)),y1,{step:1.4,foot:y0,inner:[turn.map(a=>P(q-thick,a))],...opt,windows:list.map(([b,y,w,h,kind='rect',back='dark'])=>[...P(q*Math.cos(half(w)/57.3),b),y,w,h,kind,...back?[back,.8]:[]])})
  }
  /** Broken battlements: merlons of rough stone, some higher than others. */
  const teeth=(r,x,z,q,n,y,h,seed,wide=.55)=>{const P=ringAt(x,z),e=360/n;for(let i=0;i<n;i++){const a=i*e+4,b=a+e*wide;r.wall([P(q+.02,a),P(q+.02,(a+b)/2),P(q+.02,b),P(q-.65,b),P(q-.65,(a+b)/2),P(q-.65,a)],y+h*(1-.22*((i*7)%3)/2),{rag:.18,step:.55,foot:y-.05,seed:seed+i})}}
  /** A frame of pale stone and the stone cross in a window. */
  const frame=(f,y,w,h,{cross=true,t=.24}={})=>{const u=f.long/2;loose(TRIM,PLAIN,()=>{block(f,u-w/2-t,u-w/2,y,y+h,.07);block(f,u+w/2,u+w/2+t,y,y+h,.07);block(f,u-w/2-t,u+w/2+t,y+h,y+h+.32,.08);block(f,u-w/2-t-.05,u+w/2+t+.05,y-.24,y,.12);if(cross){block(f,u-.08,u+.08,y,y+h,-.12,-.32);block(f,u-w/2,u+w/2,y+h*.58,y+h*.58+.15,-.12,-.32)}})}
  return {drum,teeth,frame}
}

/** The southern tower of squared stone. */
function south({k,m,r,drum,teeth,frame}){
  const {loose,block}=m,x=-46.5,z=78,q=5.1,P=ringAt(x,z),at=(b,w=1.6)=>side(x,z,q*Math.cos(Math.asin(w/2/q)),b,w)
  k.using({...story(['South tower','Südturm'],['One of two towers left of four. It dates from the 13th century and is built of squared stone. In the 15th century a large window with a stone cross was put in. The upper floor is gone; the battlements are a later ornament.','Einer von zwei erhaltenen der einst vier Türme. Er stammt aus dem 13. Jahrhundert und ist aus behauenem Stein gebaut. Später bekam er ein großes Fenster mit steinernem Kreuz. Das oberste Geschoss fehlt, die Zinnen sind spätere Zierde.']),ink:STONE,kind:ASHLAR},()=>{
    const wins=[[232,13.2,1.55,2.5],[50,12.6,.8,1.4,'rect','dark'],[205,2.4,.35,1,'rect','dark'],[96,6.8,.9,2,'rect','dark']]
    drum(r,x,z,q,1.6,-2.2,17.6,wins,{rag:0,seed:3});k.cone(x,z,q+.55,q+.02,-3,1.2,44);k.solid(round(x,z,q-1.5,28),0,15.4,{top:['#8d8a72',CLOTH]});frame(at(232),13.2,1.55,2.5);frame(at(96,1),6.8,.9,2,{cross:false,t:.16})
    k.using({ink:CROWN,kind:RUBBLE},()=>{const s=[];for(let a=0;a<360;a+=9)s.push(P(q+.03,a));r.wall(s,18.6,{rag:.1,step:.8,foot:17.55,seed:4,inner:[Array.from({length:40},(_,i)=>P(q-.7,i*9))]});teeth(r,x,z,q+.03,15,18.6,1.3,30)})
    // Toothed stones where walls of the lost house were bonded in, and holes of its beams.
    loose('#a99d83',PLAIN,()=>{for(const b of [94,66])for(let i=0;i<22;i++){const f=side(x,z,q-.03,b+(i%2?1.8:-1.2),.62);block(f,0,.62,2.8+i*.46,3.06+i*.46,.3)}});loose(DARK,PLAIN,()=>{for(let i=0;i<46;i++){const b=(i*47)%360,y=2.6+(i*3.7)%13.5;if(wins.some(w=>Math.abs(w[0]-b)<16&&y>w[1]-.6&&y<w[1]+w[3]+.6))continue;const f=side(x,z,q-.01,b,.3);block(f,.05,.27,y,y+.24,.03)}})
    // Two slits beside the great window.
    loose(DARK,PLAIN,()=>{for(const [b,y,h] of [[222,11.4,.7],[251,2.2,1]]){const f=side(x,z,q-.01,b,.5);block(f,.1,.4,y,y+h,.03)}})
    // Broken lump of a wall on the side of the court.
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [a,b,y,o] of [[8,20,12.6,.9],[20,32,9.4,1.2],[32,46,5.6,1.5]])r.wall([P(q+o,a),P(q+o,b),P(q-.4,b),P(q-.4,a)],y,{rag:.9,step:.6,foot:-1,seed:a});r.line(P(q-.2,62),P(q+4.6,40),1.5,[[...P(q,62),4],[...P(q+2.4,48),2.6],[...P(q+4.6,40),4.4]],{rag:.6,step:.7,foot:-2,seed:51});r.line(P(q-.3,88),P(q+2.6,100),1.4,[[...P(q,88),3],[...P(q+2.6,100),.6]],{rag:.6,step:.6,foot:-2,seed:52})})
  })
}

/** The eastern tower of rough stone with its stair. */
function north({k,m,r,drum,teeth,frame}){
  const {loose,block}=m,x=-32.4,z=66.4,q=5.5,P=ringAt(x,z),at=(b,w=1.4)=>side(x,z,q*Math.cos(Math.asin(w/2/q)),b,w)
  k.using({...story(['East tower','Ostturm'],['This tower of rough stone stands with its foot in the moat. A slim stair tower leans against its northern side. Three windows, one above the other, look to the Loire.','Dieser Turm aus Bruchstein steht mit dem Fuß im Graben. An seiner Nordseite lehnt ein schlanker Treppenturm. Drei Fenster übereinander blicken zur Loire.']),ink:ROUGH},()=>{
    const wins=[[170,13.8,1.25,1.8],[170,6.4,1.4,2.7],[170,2,1.2,2],[76,14.6,.9,1.1,'rect','dark'],[92,.2,.3,1,'rect','dark'],[250,8,1.2,2,'rect','dark'],[300,3.4,1.2,2.2,'round','dark'],[215,11,.6,1,'rect','dark']]
    drum(r,x,z,q,1.8,2,18.2,wins.map(w=>w[1]<1.5?[0,-9,.3,.4,'rect','dark']:w),{rag:.05,seed:5});k.using({ink:'#c9bfa8'},()=>{k.cone(x,z,q+.06,q+.06,-1.6,2.4,44);k.cone(x,z,q+.75,q+.06,-6.8,-1.6,44)});k.solid(round(x,z,q-1.7,30),0,15.8,{top:['#8d8a72',CLOTH]})
    frame(at(170),6.4,1.4,2.7);frame(at(170),2,1.2,2);frame(at(170),13.8,1.25,1.8,{cross:false});frame(at(250),8,1.2,2);loose(DARK,PLAIN,()=>{const f=side(x,z,q+.04,92,.5);block(f,.12,.38,.1,1.2,.04);for(let i=0;i<40;i++){const b=(i*53)%330+10,y=3+(i*4.3)%14.2;if(b>318||wins.some(w=>Math.abs(w[0]-b)<16&&y>w[1]-.6&&y<w[1]+w[3]+.6))continue;const f=side(x,z,q-.01,b,.3);block(f,.06,.26,y,y+.22,.03)}})
    loose(OLD,PLAIN,()=>{const f=[];for(let i=0;i<7;i++)f.push(side(x,z,q-.02,60+i*7,.68));f.forEach((g,i)=>block(g,0,.68,9.2+(i%3)*.15,9.6+(i%2)*.2,.05))})
    k.using({ink:CROWN},()=>teeth(r,x,z,q+.02,15,18.2,1.35,60))
    // The stair tower.
    const [a,b,g]=[-33.6,59.6,1.75],S=round(a,b,g,22);r.wall(S,17.4,{rag:.12,step:.7,foot:-2,inner:[round(a,b,g-.55,14)],seed:7});k.solid(round(a,b,g-.5,14),0,16.2);k.solid([[-35.2,60],[-32,60],[-31,62.6],[-35.4,62.6]],-1,16.6);loose(DARK,PLAIN,()=>{for(const [d,y] of [[20,3],[70,7],[330,10.4],[40,13.4]]){const f=side(a,b,g-.01,d,.4);block(f,.1,.3,y,y+1,.03)}const f=side(a,b,g-.01,335,.95);block(f,.05,.9,1.8,3.9,.03)});teeth(r,a,b,g+.02,7,17.4,.8,80,.5)
  })
}

/** Walls that hold the island and its two spurs above the moat. */
function moat({k,m,r,ground}){
  const {loose,block}=m,run=(l,t,seed,y,thick=1.3)=>{for(let i=0;i<l.length-1;i++)r.line(l[i],l[i+1],thick,(x,z)=>y??t(x,z),{rag:.22,step:1.6,foot:-7.4,seed:seed+i})}
  k.using({...story(['Spurs and moat','Vorsprünge und Graben'],['The deep dry moat was remade in the 16th century. Pointed outworks reach into it, so that the defenders could see along the walls.','Der tiefe trockene Graben wurde im 16. Jahrhundert neu angelegt. Spitze Vorwerke ragen hinein, damit die Verteidiger an den Mauern entlang sehen konnten.']),ink:OLD},()=>{
    run([[-35.6,36.4],[-31,42.6]],null,101,3.6);run([[-31,42.6],[-27,48.6],[-21.6,52]],null,102,.6);run([[-21.6,52],[-14.6,54.8],[-8.8,61.4]],null,104,.3);run([[-8.8,61.4],[-19,69],[-24.8,70.4]],null,106,.2);run([[-39.4,75],[-41.6,81.4],[-41,86.6]],null,108,.2);run([[-41,86.6],[-52.4,95.4],[-59.4,87.6],[-56,83.6]],null,110,.3);run([[-56,83.6],[-62,76],[-69,66],[-76,56]],null,113,2.4)
    // Watch turret on the tip of the spur.
    const [x,z]=[-9.4,61.4];k.cone(x,z,1.35,1.35,-7,1.6,18);loose(TRIM,PLAIN,()=>k.cone(x,z,1.45,1.45,-.1,.12,18))
  })
  k.using({...story(['Outer side of the moat','Außenseite des Grabens'],['The outer wall of the moat is up to ten metres high, with a rounded band of stone.','Die äußere Grabenmauer ist bis zu zehn Meter hoch und trägt ein gerundetes Steinband.']),ink:STONE},()=>{
    const out=[[-43,-3],[-30,15.4],[-18.8,29.4],[-12.4,37.4],[-1.8,51],[7.4,63.6]],se=[[7.4,63.6],[-8,76],[-24,87.6],[-40,99.4],[-55,109.8]],sw=[[-55,109.8],[-63.6,101],[-72.4,91],[-81,81]]
    run(out,(x,z)=>ground(x+1.6,z-1.2)+.3,120);run(se,(x,z)=>Math.max(-2.2,ground(x+1.4,z+1.8)+.3),130);run(sw,(x,z)=>ground(x-2,z+2)+.4,140)
    loose(TRIM,PLAIN,()=>{for(const [l,y] of [[out,2.2],[se,-2.6]])for(let i=1;i<l.length-1;i++){const f=face(l[i+1],l[i]);block(f,0,f.long,y,y+.28,.85,.6)}})
  })
}

/** The stone bridge with three arches. */
function bridge({k,m}){
  const {loose,block}=m,A=[-31.6,41.8],B=[-17.6,31.6],f=face(A,B),L=f.long,y=4.5
  k.using({...story(['Bridge','Brücke'],['A fixed bridge with three arches took the place of the drawbridge.','Eine feste Brücke mit drei Bogen trat an die Stelle der Zugbrücke.']),ink:STONE,kind:ASHLAR},()=>{
    const pts=[[-L/2,-7.4]],e=L/3,w=e*.5-.55,h=[];for(let i=0;i<3;i++){const c=-L/2+e*(i+.5);h.push([c-w,-7.4]);for(let j=0;j<=12;j++){const t=Math.PI*(1-j/12);h.push([c+Math.cos(t)*w,1+Math.sin(t)*w])}h.push([c+w,-7.4])}
    k.plate(f.frame(L/2,1.9),[...pts,...h,[L/2,-7.4],[L/2,y],[-L/2,y]],[],3.8)
    k.using({kind:PLAIN,ink:'#c9bd9f'},()=>k.solid([f.at(0,1.6),f.at(L,1.6),f.at(L,-1.6),f.at(0,-1.6)],y-.05,y+.06));for(const o of [1.9,-1.55])k.solid([f.at(-1.4,o),f.at(L+1.4,o),f.at(L+1.4,o-.35),f.at(-1.4,o-.35)],y-.1,y+.85)
    loose(TRIM,PLAIN,()=>{block(f,-.4,L+.4,y-.35,y-.12,2.05,1.8);for(let i=1;i<3;i++)block(f,e*i-.62,e*i+.62,.7,.95,2.02,1.6);for(let i=0;i<3;i++)m.arch(f,e*(i+.5),1,1,w,.3,1.96,14)})
  })
}

/** The long house beside the entrance. */
function lodge({k,m,o,p}){
  const {loose,block}=m,c=[1.4,5.6],t=48.7,d=[Math.sin(t/57.29578),-Math.cos(t/57.29578)],n=[-d[1],d[0]],L=40,W=6.6,Q=(u,v)=>[c[0]+d[0]*u+n[0]*v,c[1]+d[1]*u+n[1]*v],Y=10.2
  k.using(story(['Guard house','Wachhaus'],['The house outside the moat goes back to a guard house of the 15th century. Its fronts were changed in the 18th and 19th centuries. It is lived in today.','Das Haus außerhalb des Grabens geht auf ein Wachhaus des 15. Jahrhunderts zurück. Seine Fassaden wurden im 18. und 19. Jahrhundert verändert. Es ist heute bewohnt.']),()=>{
    const ring=[Q(-L/2,-W/2),Q(L/2,-W/2),Q(L/2,W/2),Q(-L/2,W/2)],a=face(Q(-L/2,W/2),Q(L/2,W/2)),b=face(Q(L/2,-W/2),Q(-L/2,-W/2)),open=[];for(const f of [a,b])for(let i=0;i<11;i++){const u=2.2+i*3.56;open.push([f.at(u),i%4===2?5.1:5.9,'rect',i%4===2?1.2:1,i%4===2?2.3:1.5,.2,i%4===2?'door':'glass'],[f.at(u),8.1,'rect',1,1.4,.2,'glass'])}
    k.solid(ring,3,Y,{openings:open});loose(TRIM,PLAIN,()=>{for(const f of [a,b]){block(f,0,L,Y-.3,Y,.16);block(f,0,L,7.55,7.7,.06);for(let i=0;i<11;i++){const u=2.2+i*3.56;for(const [y,h] of [[8.1,1.4],i%4===2?[5.1,2.3]:[5.9,1.5]]){block(f,u-.68,u-.5,y,y+h,.04);block(f,u+.5,u+.68,y,y+h,.04);block(f,u-.72,u+.72,y+h,y+h+.2,.05)}}}})
    loose('#7a7f84',SLATE,()=>k.roof({x:c[0],z:c[1],ux:d[0],uz:d[1],turn:t},L,W,Y,3.2,{over:.3,gable:{ink:STONE,kind:RUBBLE}}));loose('#b98a72',PLAIN,()=>{for(const u of [-14,-3,8,18.6])k.solid([Q(u-.6,-.4),Q(u+.6,-.4),Q(u+.6,.4),Q(u-.6,.4)],Y+1.5,Y+4.4)})
    for(const [u,w,l] of [[6,3,7],[-13,3.6,8]]){const g=[Q(u-l/2,W/2-.1),Q(u+l/2,W/2-.1),Q(u+l/2,W/2+w),Q(u-l/2,W/2+w)];k.solid(g,3,7);k.using({ink:'#7a7f84',kind:SLATE},()=>k.solid([Q(u-l/2-.2,W/2),Q(u+l/2+.2,W/2),Q(u+l/2+.2,W/2+w+.2),Q(u-l/2-.2,W/2+w+.2)],7,7.25))}
    for(const u of [-L/2-.6,L/2+.4]){const [x,z]=Q(u,-1.2);k.cone(x,z,2.3,2.3,2.5,11.6,28);loose(TRIM,PLAIN,()=>k.cone(x,z,2.42,2.42,11.3,11.6,28));loose('#7a7f84',SLATE,()=>k.cone(x,z,2.65,.08,11.6,17.4,28));loose('#59616b',IRON,()=>k.cone(x,z,.06,.02,17.3,18.6,6));loose('#39424a',PLAIN,()=>{const f=side(x,z,2.29,170,.8);block(f,.1,.7,8,9.2,.04);const g=side(x,z,2.29,300,.8);block(g,.1,.7,6,7.2,.04)})}
  })
}

/** The low round tower above the priory. */
function stair({k,m,r,drum,frame}){
  const x=-54.4,z=117,q=2.9
  k.using({...story(['Stair tower','Treppenturm'],['This round tower of the 15th century held a winding stair of stone. It linked the castle with the priory beside the church below.','In diesem runden Turm des 15. Jahrhunderts führte eine steinerne Wendeltreppe von der Burg hinab zum Priorat neben der Kirche.']),ink:STONE,kind:ASHLAR},()=>{
    drum(r,x,z,q,.8,-14,-.8,[[165,-3.6,.95,1.6,'rect','dark'],[232,-3.6,.95,1.6,'rect','dark']],{rag:.04,seed:9});k.solid(round(x,z,q-.7,18),-13,-1.6);m.loose(TRIM,PLAIN,()=>k.cone(x,z,q+.05,q+.3,-1.1,-.75,30));for(const b of [165,232])frame(side(x,z,q-.04,b,1.1),-3.6,.95,1.6,{cross:false,t:.18})
    m.loose('#5d6f3f',LEAVES,()=>{for(const [b,y,h] of [[190,-9,5],[205,-9,3.4],[120,-9,4.4],[270,-8,4]]){const f=side(x,z,q+.05,b,1.6),[a,c]=f.at(.8);k.cone(a,c,.7,.5,y,y+h*.6,7);k.cone(a,c,.5,.1,y+h*.6,y+h,7)}})
  })
}

function garden({p}){
  for(const [x,z,h,kind] of [[-52,64,7,'round'],[-58,60,9,'round'],[-50,56,8,'round'],[-62,66,8,'round'],[-40,50,7,'cone'],[-46,62,3,'cone'],[-38,58,3,'cone'],[-56,70,6,'round'],[-22,58,2.4,'round'],[-16,62,2,'round'],[-50,88,2.4,'round'],[-66,74,6,'round'],[-26,26,7,'round'],[-36,14,9,'round'],[-2,36,3,'round'],[10,54,8,'round'],[-46,110,5,'round'],[-60,112,6,'round'],[-64,118,6,'round']])p.tree(x,z,{kind,h,ink:kind==='cone'?'#3f5a38':['#54713a','#5f7a42','#68824a'][h%3]})
}

export const castle=surveyed({
  id:'cinqmars',name:['Castle of Cinq-Mars','Burg Cinq-Mars'],place:['Cinq-Mars-la-Pile, France','Cinq-Mars-la-Pile, Frankreich'],spot:[.4635,47.3494],zero:64,survey:200,office:'fr',park:110,reach:150,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>within(OUTER,x,z)&&!within(ISLE,x,z)?Math.min(y,-5.9):y,
  woods:[250,.03],look:{loose:true,wall:['#e2dac8',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:12,story:3.6},parts:[]},
  more,
  about:['Ground, moats and houses come from the laser survey of the French mapping agency, and so do the places and heights of the two towers. Their windows, scars and battlements are drawn by hand after a recent photograph from the south-west and three old ones from the east and south. Estimated are the sides towards the court, the exact place of the bridge, the guard house and the stair tower. Tall trees hide much of the site; around the towers they are left out here.','Gelände, Gräben und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe der beiden Türme. Ihre Fenster, Narben und Zinnen sind von Hand nach einer neueren Fotografie aus Südwesten und drei alten aus Osten und Süden gezeichnet. Geschätzt sind die Seiten zum Hof, die genaue Lage der Brücke, das Wachhaus und der Treppenturm. Hohe Bäume verdecken vieles; rund um die Türme sind sie hier weggelassen.'],
  stages:[[2026,['Today','Heute'],['Two of four towers behind the deep moat.','Zwei von vier Türmen hinter dem tiefen Graben.']]],
  mini:{view:[[-38,8,72],110,14,70],foot:-6},home:[[-38,7,70],112,9,72],
  sights:[[['Two towers from the east','Zwei Türme von Osten'],[-36,8,69],92,4,50],[['South tower and its window','Südturm mit Kreuzfenster'],[-44,9,76],222,4,48],[['Bridge over the moat','Brücke über den Graben'],[-24,1,37],138,8,38],[['Towers from the court','Türme vom Hof'],[-40,9,70],330,10,52],[['Guard house','Wachhaus'],[-3,8,9],158,10,40],[['From above','Von oben'],[-34,0,58],160,48,150]],
  story:[['The first lord known by name lived around 1050. The two towers date from the late 12th and the 13th century; once there were four. In the 15th and 16th centuries the castle was altered, and the moat with its bridge was remade.','Der erste namentlich bekannte Herr lebte um 1050. Die beiden Türme stammen aus dem späten 12. und dem 13. Jahrhundert; einst waren es vier. Im 15. und 16. Jahrhundert wurde die Burg umgebaut, Graben und Brücke wurden neu angelegt.'],
    ['Henri d’Effiat, marquis of Cinq-Mars, was a favourite of King Louis XIII. He plotted against Cardinal Richelieu and was beheaded in 1642. The castle was then ordered to be razed, and the towers lost their upper floors. The site has been protected as a monument since 1976.','Henri d’Effiat, Marquis von Cinq-Mars, war ein Günstling König Ludwigs XIII. Er verschwor sich gegen Kardinal Richelieu und wurde 1642 enthauptet. Danach sollte die Burg geschleift werden, die Türme verloren ihre oberen Geschosse. Seit 1976 steht die Anlage unter Denkmalschutz.']],
  sources:[['French Ministry of Culture: Ancien château, Cinq-Mars-la-Pile (PA00097698)','https://pop.culture.gouv.fr/notice/merimee/PA00097698'],['Monumentum: Ancien château, Cinq-Mars-la-Pile','https://monumentum.fr/monument-historique/pa00097698/cinq-mars-la-pile-ancien-chateau'],['Loire Valley: Château and park of Cinq-Mars','https://www.loirevalley-france.co.uk/cultural-sites/chateau-and-park-of-cinq-mars']]
})
