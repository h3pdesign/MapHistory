import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,CLOTH,frame,grow,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs to the east, v to the south, as on the map.
// 0 is the court, 135 m above the sea; the road at the foot of the rock lies some 27 m lower.
const D=turned(0,0,90),{P,F,box,ring,bear}=D
/** The Longueville wing stands a little askew: s runs along its court front to the east, t from there to the south. */
const L=turned(-4.7,-8.3,87.2)
const STONE='#e4ddcb',TRIM='#eee7d6',KEEP='#dad3c3',SLATES='#5d636c',LEAD='#7b858f',BRICKS='#d2b9a0',WALL='#c9bca2',HEDGE='#44592f'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-54,-14],[-38,-32],[8,-36],[52,-36],[52,-8],[46,20],[34,46],[-7,56],[-46,40]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
/** An open path whose outer side lies to the right, for brackets. */
const left=(a,b)=>Object.assign([a,b],{left:true})
/** The same for the Longueville wing. */
const lsouth=(t,a,b)=>L.F(a,t,b,t),lnorth=(t,a,b)=>Object.assign(L.F(b,t,a,t),{c:s=>b-s})

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#b9b09c'}),t=tools(k,m,o),all=[k,m,o,t]
  keep(...all);chapel(...all);dunois(...all);block(...all);longueville(...all);stair(...all);outworks(...all);k.using({loose:true},()=>court(...all))
})}

function tools(k,m,o){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** A window with its frame, c its middle in the plan. */
  const win=(f,c,y,w,h,{n=w>1.05?2:1,bars=h>1.7?[.6]:[],kind='rect',panes=0,rim=.14,hood,sill=true,link=false}={})=>{const u=f.c?f.c(c):c;if(link)loose(TRIM,PLAIN,()=>{const e=.42,q=Math.max(1,Math.round(h/e)),d=h/q;for(let i=0;i<q;i++)for(const s of [-1,1]){const a=u+s*(w/2+.02),b=u+s*(w/2+(i%2?.6:.32));block(f,Math.min(a,b),Math.max(a,b),y+i*d+.01,y+(i+1)*d-.01,.035)}});return o.cross(f,u,y,w,h,{n:kind==='rect'?n:1,cross:kind==='rect'?bars:[],kind,rim:kind==='rect'?rim:0,panes,post:.12,deep:.3,sill,hood,ink:TRIM})}
  const hole=(f,c,y,w=.4,h=.7,back='dark')=>[f.at(f.c?f.c(c):c),y,'rect',w,h,.35,back]
  const door=(f,c,y,w,h,kind='segment')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.03,.18,.07,8));return [f.at(u),y,kind,w,h,.35,'door']}
  /** A chimney of brick with a rim. */
  const stack=(u,v,l,w,y0,y1,{ink=BRICKS,kind=BRICK,ribs=0}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink,kind},()=>k.box(g,l,w,y0,y1-.25));loose(ink,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.9,y1-.75);k.box(g,l+.26,w+.26,y1-.25,y1);if(ribs)for(const [L,W] of [[l,w]])for(let i=0;i<ribs;i++)for(const s of [-1,1]){const [a,b]=at(g,(i+.5)*L/ribs-L/2,s*W/2);k.box(frame(a,b,D.turn),.14,.14,y0+.5,y1-.9)}});loose('#33302c',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  /** Roof sides: lines [u, v, y] pairs from the eaves to the ridge. */
  const slope=(...rows)=>k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<rows.length-1;i++){const [a,b]=rows[i],[c,d]=rows[i+1],q=[p(...a),p(...b)];Math.hypot(c[0]-d[0],c[1]-d[1])<.01?o.up(...q,p(...c)):o.up(...q,p(...d),p(...c))}})
  const crest=(a,b)=>loose(LEAD,PLAIN,()=>k.beam(p(...a),p(...b),.26,.18))
  /** A roof over a box of the plan, its ridge along u or v; ends: [first, last] metres of hip, 0 for a gable. */
  const over=([u0,v0,u1,v1],y,top,{along='u',ends=[0,0],mid,out=.3,low=y}={})=>{
    const U=along==='u',a=U?u0:v0,b=U?u1:v1,c=U?v0:u0,d=U?v1:u1,h=mid??(c+d)/2,q=(s,t,e)=>U?[s,t,e]:[t,s,e],A=ends[0]?a-out:a,B=ends[1]?b+out:b,C=c-out,E=d+out,r=[q(a+ends[0],h,top),q(b-ends[1],h,top)],e1=y-out*.8,e2=low-out*.8
    slope([q(A,C,e1),q(B,C,e1)],r);slope([q(A,E,e2),q(B,E,e2)],r);if(ends[0])slope([q(A,C,e1),q(A,E,e2)],[r[0],r[0]]);if(ends[1])slope([q(B,C,e1),q(B,E,e2)],[r[1],r[1]]);crest(...r)
  }
  /** A pointed iron on a roof. */
  const vane=(u,v,y,h=1.6)=>{const [x,z]=P(u,v);loose('#33383c',PLAIN,()=>{k.cone(x,z,.06,.03,y,y+h,5);k.cone(x,z,.02,.15,y+h*.25,y+h*.35,6);k.cone(x,z,.15,.02,y+h*.35,y+h*.45,6);k.beam([x-.25,y+h*.7,z],[x+.25,y+h*.7,z],.05)})}
  /** A round tower: list [bearing in the plan, foot, w, h, lights or 0]. */
  const tower=(u,v,r,{y0,eaves,top,list=[],n=28,ink=STONE,kind=RUBBLE,lip=.35,flare=.16,foot=0}={})=>{
    const [x,z]=P(u,v),flat=new Map();for(const [b,,w] of list)flat.set(b,Math.max(flat.get(b)||0,w+.5))
    k.using({ink,kind},()=>k.solid(drum(x,z,r,[...flat].map(([b,w])=>[bear(b),w]),n),y0,eaves,{out:foot,openings:list.flatMap(([b,y,w,h,l])=>{const f=side(x,z,r,bear(b),flat.get(b));return l?win(f,f.long/2,y,w,h,{n:l,rim:.1}):[hole(f,f.long/2,y,w,h)]})}))
    if(top){loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.2,eaves-.25,eaves,n));const h=top-eaves;o.bell(x,z,[[r+lip,eaves-.12],[r*.84,eaves+h*flare],[.06,top]],{n});loose(LEAD,PLAIN,()=>k.cone(x,z,.16,.05,top-.6,top+.35,7));vane(u,v,top+.2,1.3)}
    return [x,z]
  }
  /** A tall window with a pointed arch and stone tracery. */
  const lancet=(f,c,y,w,h,{posts=1}={})=>{const u=f.c?f.c(c):c,s=y+h-w*.87;loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*(w/2+.09)-.09,u+e*(w/2+.09)+.09,y,s,.07);for(let i=0;i<5;i++){const q=j=>{const a=j/5*Math.PI/3;return o.spot(f,u+e*(Math.cos(a)*w-w/2)*1.06,.05,s+Math.sin(a)*w*1.03)};k.beam(q(i),q(i+1),.18,.14)}}for(let i=1;i<=posts;i++){const a=u-w/2+w*i/(posts+1);block(f,a-.05,a+.05,y,s+.2,-.12,-.3)}m.arch(f,u,s+w*.35,s+w*.35,w*.16,.07,-.12,7,0,360);for(let i=0;i<=posts;i++)m.arch(f,u-w/2+w*(i+.5)/(posts+1),s,s,w/(posts+1)/2-.05,.07,-.12,6);block(f,u-w/2-.25,u+w/2+.25,y-.22,y,.14)});return [f.at(u),y,'pointed',w,h,.35,'pane']}
  return {p,win,hole,door,stack,slope,crest,over,vane,tower,lancet}
}
/** The keep: a round tower of rubble without windows below, closed by a bell-shaped roof. */
function keep(k,m,o,t){
  const {loose}=m,[x,z]=P(7.4,33.6)
  k.using({...story(['Great tower','Großer Turm'],['The round keep of the 12th century, 31 metres high up to its roof. A few slits and small openings are all that breaks its wall; the twin windows near the top light its last storey.','Der runde Bergfried des 12. Jahrhunderts, bis zum Dach 31 Meter hoch. Nur wenige Schlitze und kleine Öffnungen durchbrechen die Mauer, die Zwillingsfenster weit oben erhellen das letzte Geschoss.']),ink:KEEP,kind:RUBBLE},()=>{
    const part=(r,y0,y1,list=[])=>{const flat=new Map();for(const [b,,w] of list)flat.set(b,Math.max(flat.get(b)||0,w+.4));k.solid(drum(x,z,r,[...flat],40),y0,y1,{openings:list.map(([b,y,w,h,kind='rect'])=>{const f=side(x,z,r,b,flat.get(b));return [f.at(f.long/2),y,kind,w,h,.8,kind==='segment'?'door':'dark']})})}
    part(8.75,-9,14.6,[[70,.2,1,2.1,'segment'],[62,8.6,.25,1.4],[96,9.8,.4,.9],[28,10.2,.45,1.1],[118,6.5,.2,1.3],[196,9.8,.4,.9],[222,6.9,.2,1.4],[160,9.6,.4,.9]])
    part(8.6,14.6,21.5,[[52,15.8,.75,1.9],[142,15.8,.75,1.9],[205,15.6,.6,1.8],[255,16,.7,1.7],[300,16,.6,1.6]])
    part(8.5,21.5,24.9,[[92,22.3,.5,.9],[180,22.2,.5,.8],[238,22.4,.4,.7],[30,22.4,.4,.8]])
    const gaps=Array.from({length:18},(_,i)=>[i*20+6,29.9,.8,.75]);part(8.4,24.9,31,[...[64,136,214,316].flatMap(b=>[[b-2.1,26.1,.42,1.5,'round'],[b+2.1,26.1,.42,1.5,'round']]).slice(0,0),...gaps])
    for(const b of [58,138,214,312])for(const s of [-.32,.32]){const f=side(x,z,8.42,b,1.6);loose('#2f2a25',PLAIN,()=>m.block(f,.8+s-.2,.8+s+.2,26,27.5,.03));loose(TRIM,PLAIN,()=>m.arch(f,.8+s,26,27.35,.2,.1,.05,6))}
    for(const [r,y] of [[8.6,14.6],[8.5,21.5],[8.4,24.9],[8.4,29.2]])loose('#b9ad95',PLAIN,()=>k.cone(x,z,r+.22,r+.02,y-.14,y+.16,40))
    o.bell(x,z,[[8.75,31],[6.7,32.8],[4.6,35.7],[2.7,39.3],[1.2,42.4],[.18,44.4]],{ink:'#5c6168',n:36});loose(LEAD,PLAIN,()=>{k.cone(x,z,.62,.2,43.2,45,10);k.cone(x,z,.3,.05,44.9,45.6,8)});t.vane(7.4,33.6,45,2.4)
  })
}

/** The Sainte-Chapelle with its choir, the oratory, the low rooms beside it and the belfry. */
function chapel(k,m,o,t){
  const {loose,block}=m,W=-9.5,N=16,S=24.7,Y=13.6
  k.using(story(['Sainte-Chapelle','Sainte-Chapelle'],['The chapel of the 15th century stands against the foot of the great tower. Twelve painted statues, life-size, line its walls inside, and a painting shows the Last Judgement. Its belfry carries a pointed roof and a chimney of brick.','Die Kapelle des 15. Jahrhunderts steht am Fuß des großen Turms. Zwölf bemalte, lebensgroße Statuen säumen innen ihre Wände, ein Wandbild zeigt das Jüngste Gericht. Ihr Glockenturm trägt ein spitzes Dach und einen Kamin aus Backstein.']),()=>{
    const plan=[[W,N],[11.2,N],[14.8,18.2],[14.8,22.5],[11.2,S],[W,S]],e=east(14.8,18.2,22.5),ne=F(14.8,18.2,11.2,N),se=F(11.2,S,14.8,22.5),s=south(S,W,11.2),n=north(N,W,11.2)
    k.solid(ring(plan).reverse(),-1,Y,{openings:[t.lancet(e,20.35,2.3,2.2,7,{posts:2}),...t.win(e,20.35,11.2,1.3,1.1,{bars:[]}),t.lancet(ne,ne.long/2,2.4,1.5,6.7),...t.win(ne,ne.long/2,11.2,1.1,1.1,{bars:[]}),t.lancet(se,se.long/2,2.4,1.5,6.7),...t.win(se,se.long/2,11.2,1.1,1.1,{bars:[]}),t.lancet(s,-1.6,2.4,1.9,6.6),t.lancet(s,-6.2,2.4,1.9,6.6),t.lancet(n,-2.6,4.4,1.7,5),...t.win(n,-.2,1.2,.9,1.6)]})
    for(const f of [e,ne,se,s,n]){o.lines(f,[[1.7,.2,.18],[13.1,.22,.16],[13.35,.32,.34]]);block(f,0,f.long,-.6,1,.18)}
    // Buttresses with their caps and points.
    for(const [u,v,b] of [[14.8,18.2,60],[14.8,22.5,120],[11.2,N,20],[11.2,S,160],[1.6,S,180],[-3.9,S,180]]){const [x,z]=P(u,v),f=side(x,z,.02,b,1);m.buttress(f,.5,.85,-.6,8.6,{out:.75,low:.95,cap:.5});m.buttress(f,.5,.7,8.8,13.6,{out:.5,low:.55,cap:.5});const [a,c]=f.at(.5,.25);loose(TRIM,PLAIN,()=>{k.box(frame(a,c,b),.55,.55,13.7,14.9)});o.pinnacle(a,14.8,c,1.3,.27)}
    t.slope([[W-2,N-.35,Y],[11.3,N-.35,Y]],[[W-3,20.3,20],[10.3,20.3,20]]);t.slope([[W-2,S+.35,Y],[11.3,S+.35,Y]],[[W-3,20.3,20],[10.3,20.3,20]]);const T=[10.3,20.3,20];for(const [a,b] of [[[11.3,N-.35],[15.2,18]],[[15.2,18],[15.2,22.7]],[[15.2,22.7],[11.3,S+.35]]])t.slope([[...a,Y],[...b,Y]],[T,T]);t.crest([W-3,20.3,20.03],T);t.vane(10.3,20.3,20,1)
    // Oratory to the court under a roof that leans against the chapel, and the room beside the great tower.
    const oe=east(12.6,12.2,N),on=north(12.2,7,12.6);k.solid(box(6.8,12.2,12.6,N+.2),-1,6.3,{openings:[t.lancet(oe,14,2.2,1.25,3.3),t.lancet(on,10.4,2.4,.8,2.8),t.lancet(on,8.2,2.4,.8,2.8)]});k.plate(oe.frame(oe.long/2,-.3),[[-1.9,6.2],[1.9,6.2],[-1.9,10.6]],[],.6);t.slope([[6.8,11.9,6.2],[12.4,11.9,6.2]],[[6.8,N,10.6],[12.4,N,10.6]]);for(const f of [oe,on]){o.lines(f,[[1.5,.18,.14],[6,.25,.18]]);block(f,0,f.long,-.6,.7,.2)}m.buttress(on,on.long,.8,-.6,5,{out:.6,low:.8});m.buttress(on,2.9,.7,-.6,5,{out:.5,low:.7})
    const ae=east(13.4,S,28.6);k.solid(box(8.6,S-.2,13.4,28.6),-1,5.9,{openings:[t.lancet(ae,26.6,2.1,1.3,3.3)]});k.solid(box(-1.2,S-.2,8.6,27.4),-1,5.6);t.slope([[13.7,S-.1,5.8],[13.7,29,5.8]],[[8.6,S-.1,11],[8.6,27,11]]);t.slope([[-1.4,27.4,5.6],[8.6,27.4,5.6]],[[-1.4,S,10.5],[8.6,S,10.5]]);o.lines(ae,[[1.6,.18,.14],[5.6,.25,.2]]);block(ae,0,ae.long,-.6,.8,.2);m.buttress(ae,.2,.8,-.6,4.8,{out:.6,low:.8})
    // Belfry.
    const b=[2.9,12.2,7.2,16.9],[x,z]=P(5.05,14.55),fs=[north(b[1],b[0],b[2]),east(b[2],b[1],b[3]),south(b[3],b[0],b[2]),west(b[0],b[1],b[3])];k.solid(box(...b),-1,16.6,{openings:[t.lancet(fs[0],2.15,2.6,.9,3),t.hole(fs[0],2.15,8.2,.4,1),t.hole(fs[0],2.15,13,.4,.9)]})
    const q=[3.15,12.45,6.95,16.65],g=[north(q[1],q[0],q[2]),east(q[2],q[1],q[3]),south(q[3],q[0],q[2]),west(q[0],q[1],q[3])];k.solid(box(...q),16.5,22.3,{openings:g.map(f=>[f.at(f.long/2),18.5,'round',1,2.6,.4,'dark'])})
    for(const f of g)loose('#6d5a48',WOOD,()=>{for(let i=0;i<6;i++)block(f,f.long/2-.48,f.long/2+.48,18.7+i*.4,18.85+i*.4,-.08,-.25)});for(const f of g)loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,18.5,20.6,.53,.16,.08,8));for(const f of fs){o.lines(f,[[4.9,.2,.14],[9.2,.2,.14],[13,.2,.14],[16.4,.26,.18]]);block(f,0,f.long,-.6,.8,.2)};for(const f of g)o.lines(f,[[18,.16,.1],[22,.35,.28]])
    for(const [u,v] of [[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]]){const [a,c]=P(u,v);loose(STONE,ASHLAR,()=>{k.box(frame(a,c,45),.8,.8,-.6,12.8);k.box(frame(a,c,45),.6,.6,12.8,17.4)});o.pinnacle(a,17.3,c,1.9,.24)}
    const c=[P(q[0]-.3,q[1]-.3),P(q[2]+.3,q[1]-.3),P(q[2]+.3,q[3]+.3),P(q[0]-.3,q[3]+.3)];o.hip(c,[x,z],[x,z],22.4,28.2,{over:.1});t.stack(6.2,15.2,1,.9,22.3,27.3);t.vane(5.05,14.55,28.2,1.2)
  })
}

/** The Dunois wing: plain to the court, with a walk on brackets to the garden. */
function dunois(k,m,o,t){
  const {loose,block}=m,N=-11,S=36.1
  k.using(story(['Dunois wing','Dunois-Flügel'],['Built from 1460 for Jean de Dunois, who had fought beside Joan of Arc. Towards the Loir it is still a fortress, with a walk on brackets; inside are large rooms with big windows.','Ab 1460 für Jean de Dunois gebaut, der an der Seite von Jeanne d’Arc gekämpft hatte. Zum Loir hin ist der Flügel noch Festung, mit einem Wehrgang auf Konsolen, innen liegen große Räume mit hohen Fenstern.']),()=>{
    // The west wall runs slightly askew.
    const wf=Object.assign(F(-22,N,-19.9,S),{c:v=>v-N}),e=east(-9.4,-8.6,16),e2=east(-7.6,24.7,S),s=south(S,-19.9,-7.6),W=[]
    for(const v of [-7.6,2.4,7.4,13.6,20.4,26.6]){const small=v===-7.6;W.push(...t.win(wf,v,8.2,small?1.1:1.7,small?2.2:3.4,{kind:'segment'}));if(v!==20.4)W.push(...t.win(wf,v,2.2,small?1.1:1.7,small?2.2:3.7,{kind:'segment'}))}for(const v of [-7.6,-4,2.4,13.6])W.push(...t.win(wf,v,-4.6,v===-4?.7:1.4,v===-4?1.1:2.6,{kind:v===-4?'rect':'segment'}));W.push(t.hole(wf,31.6,8.6,.45,1.2),t.hole(wf,20.4,-6.4),t.hole(wf,30,-6.4))
    const plan=ring([[-22,N],[-9.4,N],[-9.4,16],[-7.6,16],[-7.6,S],[-19.9,S]]).reverse()
    k.solid(plan,-12,14,{openings:[...W,...[-4.6,3.6].flatMap(v=>[...t.win(e,v,1.6,1.7,3.1,{kind:'segment'}),...t.win(e,v,7.2,1.7,3.3,{kind:'segment'})]),...t.win(s,-10.8,7.1,1.9,3.9,{kind:'segment'}),...t.win(s,-10.8,1.6,1.9,3.3,{kind:'segment'}),...t.win(s,-16.2,1.2,1,2.4,{kind:'segment'}),t.hole(s,-16.6,7.6,.5,1.2),t.hole(s,-15.8,11.4,.35,.8),t.lancet(e2,31,2.4,1.2,3).slice(0,0)].filter(q=>q.length)})
    for(const f of [wf,e,s]){o.lines(f,[[5.9,.2,.14],...(f===wf?[[-1,.2,.14],[-6.6,.25,.2]]:[])])}o.lines(e,[[13.6,.35,.26]]);block(e,0,e.long,-.4,.9,.12);for(const [f,list] of [[wf,[-4,.8,5.2]]])void f,list
    // Real crosses of stone before the arched windows.
    for(const [f,c,y,w,h] of [...[2.4,7.4,13.6,20.4,26.6].map(v=>[wf,v,8.2,1.7,3.4]),...[2.4,7.4,13.6,26.6].map(v=>[wf,v,2.2,1.7,3.7]),...[-4.6,3.6].flatMap(v=>[[e,v,1.6,1.7,3.1],[e,v,7.2,1.7,3.3]]),[s,-10.8,7.1,1.9,3.9],[s,-10.8,1.6,1.9,3.3]])cross(m,f,f.c(c),y,w,h)
    // Walk on brackets to the garden.
    k.corbels(left(P(-22,N),P(-19.9,S)),12.7,{closed:false,out:.55,high:.7,wide:.36,every:.95});const out=F(-22.55,N,-20.45,S+.3);k.solid([out.at(0),out.at(out.long),out.at(out.long,-.5),out.at(0,-.5)],13.35,15.4)
    for(let i=0;i<9;i++){const u=3.4+i*5;loose('#2f2a25',PLAIN,()=>block(out,u-.25,u+.25,14.3,15.05,.02));loose(TRIM,PLAIN,()=>{k.plate(out.frame(u,-.2),[[-.5,15.3],[.5,15.3],[0,16.1]],[],.5)});o.pinnacle(...o.spot(out,u,-.2,16),.7,.09)}
    // Roof, gables and chimneys.
    const a=-20.9,b=-9.1,r0=[-15.5,-12,21.9],r1=[-14.1,S-.3,21.9];t.slope([[a,N,14.4],[-18.9,S-.3,14.4]],[r0,r1]);t.slope([[b,N,13.9],[-8.4,S-.3,13.9]],[r0,r1]);t.crest(r0,r1)
    k.plate(s.frame(s.long/2,-.35),[[-6.15,13.9],[6.15,13.9],[6.15,14.6],[4.8,14.6],[-.4,22.6],[-5,14.9],[-6.15,14.9]],[],.7);loose(TRIM,PLAIN,()=>{k.beam(t.p(-18.7,S-.35,15),t.p(-14.15,S-.35,22.7),.85,.18);k.beam(t.p(-14.15,S-.35,22.7),t.p(-8.9,S-.35,14.7),.85,.18)});for(const [u,y,w,h] of [[-19,13.2,.7,.9],[-15.9,13.3,.5,1],[-12,13.2,.55,1.1]])loose('#2f2a25',PLAIN,()=>block(s,s.c(u)-w/2,s.c(u)+w/2,y,y+h,.02));t.vane(-14.15,S-.35,22.7,1.2)
    for(const [v,y] of [[2,24.9],[13.8,24.4]])t.stack(-15.6,v,4.4,1.1,14.5,y);t.stack(-13.5,22.1,2.2,1.1,17,25);t.stack(-13.3,29.6,2,1,17,24.6);t.stack(-14.6,32.4,1.4,1.1,18,24.6)
    // Dormers of slate to the garden, with leaves of lead on their gables.
    for(const v of [-6.4,-.6,5.4,10.8,18.6,24.6,31.4])slated(k,m,o,t,-20.3+(v-N)*.043,v,14.7,270)
    for(const v of [-4.6,3.6])lucarne(k,m,o,t,-9.2,v,13.9,90)
    // Waiting stones and the turret at the corners of the south gable.
    loose(STONE,PLAIN,()=>{for(let i=0;i<30;i++)if(i%2)block(s,0,.9,-9+i*.72,-8.4+i*.72,.35+(i%4)*.05)});turret(k,m,o,t,-7.7,S-.1,1.05,9.9,11.2,14,18.9,120)
    // Stair tower of eight sides in the corner to the chapel.
    const [x,z]=P(-7.6,12.2),r=2.75,eight=drum(x,z,r,Array.from({length:8},(_,i)=>[i*45,2*r*Math.tan(Math.PI/8)*.98]),16),f45=b=>side(x,z,r,b,1.7),op=[];for(const [b,y] of [[45,4.2],[90,8],[45,11.8],[0,6.2],[0,11.6]])op.push(t.hole(f45(b),.85,y,.55,b===45&&y<5?1.4:1));op.push(t.door(f45(45),.85,.1,1,2.2));k.solid(eight,-1,14.2,{openings:op})
    loose(TRIM,PLAIN,()=>{for(const y of [.9,5.9,9.4,13.9])k.cone(x,z,r+.26,r+.06,y,y+.24,8,{});for(let i=0;i<8;i++){const a=(i*45+22.5)/57.2958,q=r/Math.cos(Math.PI/8);k.box(frame(x+Math.sin(a)*q,z-Math.cos(a)*q,i*45+22.5),.4,.4,-.5,14.1)}});o.bell(x,z,[[r+.55,14.1],[r*.8,15.2],[.08,19.4]],{n:8});t.vane(-7.6,12.2,19.3,1.4)
  })
}
/** Bars of stone in an arched window. */
function cross(m,f,u,y,w,h){m.loose(TRIM,PLAIN,()=>{m.block(f,u-.07,u+.07,y,y+h-.12,-.05,-.28);for(const q of h>3?[.36,.7]:[.55])m.block(f,u-w/2,u+w/2,y+h*q-.06,y+h*q+.06,-.05,-.28);for(const s of [-1,1])m.block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,y+h-w*.2,.06);m.block(f,u-w/2-.25,u+w/2+.25,y+h+.08,y+h+.26,.13);m.block(f,u-w/2-.25,u+w/2+.25,y-.2,y,.13)})}
/** A round turret on a stem at a corner. */
function turret(k,m,o,t,u,v,r,y0,y1,y2,y3,b,n=14){const [x,z]=P(u,v),f=side(x,z,r,bear(b),.7);k.cone(x,z,r*.35,r+.05,y0,y1,n);k.solid(drum(x,z,r,[[bear(b),.7]],n),y1-.05,y2,{openings:[t.hole(f,.35,(y1+y2)/2,.35,.55)]});m.loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.16,r+.16,y1-.1,y1+.08,n);k.cone(x,z,r+.05,r+.2,y2-.2,y2,n)});o.bell(x,z,[[r+.3,y2],[r*.75,y2+(y3-y2)*.2],[.05,y3]],{n});t.vane(u,v,y3-.1,1.5)}
/** A pointed dormer of slate with leaves of lead. */
function slated(k,m,o,t,u,v,y,b){const [x,z]=P(u,v),f=side(x,z,0,bear(b),1.5);m.loose(SLATES,PLAIN,()=>{k.solid([f.at(0),f.at(1.5),f.at(1.5,-2.2),f.at(0,-2.2)],y-.4,y+1.5)});m.loose('#2c3036',PLAIN,()=>m.block(f,.42,1.08,y+.15,y+1.35,.03));const s=(a,c,h)=>o.spot(f,a,c,h),T=y+3.5;k.using({ink:SLATES,kind:SLATE},()=>{o.up(s(-.2,.3,y+1.3),s(.75,.3,T),s(.75,-3.2,T),s(-.2,-3.2,y+1.3));o.up(s(1.7,.3,y+1.3),s(.75,.3,T),s(.75,-3.2,T),s(1.7,-3.2,y+1.3))});m.loose(SLATES,PLAIN,()=>k.polygon([s(-.05,.1,y+1.45),s(1.55,.1,y+1.45),s(.75,.1,T-.2)]));m.loose(LEAD,PLAIN,()=>{for(let i=1;i<5;i++)for(const e of [-1,1]){const [a,h,c]=s(.75+e*.95*(1-i/5),.3,y+1.3+2.2*i/5);k.cone(a,c,.05,.13,h,h+.25,5)}});const [a,h,c]=s(.75,.2,T);m.loose('#33383c',PLAIN,()=>{k.cone(a,c,.07,.03,h-.2,h+1.9,5);k.cone(a,c,.02,.2,h+.5,h+.7,6);k.cone(a,c,.2,.02,h+.7,h+.9,6);k.cone(a,c,.02,.13,h+1.2,h+1.4,6)})}
/** A dormer of light stone with a pierced crest. */
function lucarne(k,m,o,t,u,v,y,b){const [x,z]=P(u,v),B=bear(b);o.lucarne(x,z,B,y,{w:1.9,h:3.1,rows:[[.6,2.1]],wide:1.15,crest:.9,deep:3,fancy:false,cross:[.5]});const f=side(x,z,0,B,1.9);for(const s of [.12,.95,1.78])o.pinnacle(...o.spot(f,s,.02,y+3.2),s===.95?2.3:1.8,.13);m.loose(TRIM,PLAIN,()=>{for(const s of [.12,1.78])m.block(f,s-.1,s+.1,y,y+3.3,.14);m.block(f,0,1.9,y+4,y+4.15,.06,-.1)})}

/** The tall block at the north-west corner, on buttresses that rise from the foot of the rock. */
const CORNERS=[[-3.4,-28.2],[-19,-28],[-25.6,-25.8],[-31.6,-23],[-36,-19.2],[-36,-10.9]]
function block(k,m,o,t){
  const {loose}=m
  k.using(story(['North-west block','Nordwestblock'],['The end of the Dunois wing stands on buttresses that begin at the foot of the rock, some 40 metres below its walk. Turrets with pointed roofs sit on them.','Das Ende des Dunois-Flügels steht auf Strebepfeilern, die am Fuß des Felsens beginnen, rund 40 Meter unter dem Wehrgang. Darauf sitzen Türmchen mit spitzen Dächern.']),()=>{
    const plan=[[-3.4,-11.3],...CORNERS,[-22,-10.9]],n1=north(-28.1,-19,-3.4),n2=F(-19,-28,-25.6,-25.8),n3=F(-25.6,-25.8,-31.6,-23),n4=F(-31.6,-23,-36,-19.2),w=west(-36,-19.2,-10.9),s=south(-10.9,-36,-22),open=[],arched=(f,u,y,wd,h)=>{open.push(...t.win(f,u,y,wd,h,{kind:'segment'}));cross(m,f,u,y,wd,h)}
    for(const [y,h] of [[7.3,3.9],[.9,4],[-5.6,3.9]]){arched(n1,n1.c(-14.2),y,1.6,h);arched(n2,n2.long*.52,y,1.6,h)}for(const u of [-12,-6.4])open.push(t.hole(n1,u,-9.6,.45,1.4));open.push(t.hole(n2,3.4,-9.4,.45,1.4))
    for(const y of [8.8,2.4,-4.6])open.push(t.hole(n4,2.6,y,.6,1.3));for(const y of [9.4,3])open.push(t.hole(w,-15,y,.6,1))
    for(const [y,h] of [[8,2.9],[2.4,3.1],[-4.4,2.9]])arched(s,s.c(-29.8),y,1.6,h);arched(s,s.c(-24),2.4,1.4,2.7);open.push(...t.win(s,-24,7.4,.9,1.2),...t.win(s,-24,9.6,.9,1.1),...t.win(s,-24,-3.8,1.2,1.6),t.hole(s,-33.8,9.1,.6,.9),t.door(s,-26.6,-9,1,2.2))
    k.solid(ring(plan).reverse(),-28.5,14.1,{openings:open})
    const fs=[n1,n2,n3,n4,w,s];for(const f of fs)o.lines(f,[[5.6,.22,.16],[-.9,.22,.16],[-7.2,.25,.2]])
    // Walk on brackets.
    for(const f of [east(-3.4,-28.2,-23),...fs]){k.corbels(left(f.at(0),f.at(f.long)),12.7,{closed:false,out:.55,high:.7,wide:.36,every:1});const q=f.part(-.2,f.long+.2,.55);k.solid([q.at(0),q.at(q.long),q.at(q.long,-.5),q.at(0,-.5)],13.35,16);const c=Math.max(1,Math.floor(f.long/3));for(let i=0;i<c;i++)loose('#2f2a25',PLAIN,()=>m.block(q,(i+.5)*q.long/c-.25,(i+.5)*q.long/c+.25,14.6,15.4,.02))}
    // Buttresses and turrets.
    CORNERS.forEach(([u,v],i)=>{const b=[20,350,335,322,300,225][i],[x,z]=P(u,v),f=side(x,z,-.4,b,1.5);for(const [y0,y1,out,l,wd] of [[-28.5,-7.2,2.1,2.7,1.7],[-7.2,5.6,1.7,1.7,1.5],[5.6,11.6,1.2,1.2,1.3]])m.buttress(f,.75,wd,y0,y1,{out,low:l,cap:1.3});for(const y of [5.6,-.9,-7.2])loose(TRIM,PLAIN,()=>m.block(f,-.1,1.6,y,y+.22,y>0?1.35:1.85));if(i===3)return;const [a,c]=f.at(.75,.75);turret(k,m,o,t,a,c,1.45,11.4,13.2,17.2,22.4,b,12)})
    for(const [f,q] of [[n2,.12],[n3,.35],[n3,.8],[n1,.03]]){const g=f;m.buttress(g,g.long*q,1.2,-28.5,-.9,{out:1.1,low:1.7,cap:1.2});m.buttress(g,g.long*q,1,-.9,9,{out:.7,low:.8,cap:1})}
    for(const [f,c] of [[n1,2.2],[n1,n1.long-3.2],[n2,n2.long*.55]]){const q=f.at(c,.2);lucarne(k,m,o,t,q[0],q[1],15.1,f===n2?342:0)}
    {const q=n3.at(n3.long-.6,.5);lucarne(k,m,o,t,q[0],q[1],14.4,330)}
    // Three roofs with walls of stone between them.
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(-25.5,-26,-4.2,-9.4),13.9,14.6));t.over([-25.5,-26.6,-4,-16.9],14.6,22.2,{mid:-21.3,out:0});t.over([-16,-16.9,-4.6,-9.2],14.6,21,{mid:-12.6,out:0});t.slope([[-34.9,-18.6,14.4],[-31.4,-21.6,14.4]],[[-32.2,-15.8,20.8],[-30,-15.8,20.8]]);t.slope([[-31.4,-21.6,14.4],[-25.5,-24.6,14.4]],[[-30,-15.8,20.8],[-25.5,-15.8,20.8]]);t.slope([[-34.9,-11.6,14.4],[-22,-11.6,14.4]],[[-32.2,-15.8,20.8],[-22,-15.8,20.8]]);t.slope([[-34.9,-18.6,14.4],[-34.9,-11.6,14.4]],[[-32.2,-15.8,20.8],[-32.2,-15.8,20.8]]);t.slope([[-25.5,-21.3,14.6],[-16,-21.3,14.6]],[[-25.5,-15.8,20.8],[-16,-15.8,20.8]]);t.crest([-32.2,-15.8,20.85],[-20,-15.8,20.85]);t.vane(-32.2,-15.8,20.8,1.8)
    const gab=(u,a,b,h,top)=>{const f=east(u,a,b);k.plate(f.frame(f.long/2,-.3),[[-f.long/2,14],[f.long/2,14],[b-h-f.long/2,top]],[],.6);loose(TRIM,PLAIN,()=>{k.beam(t.p(u-.3,a,14.3),t.p(u-.3,h,top+.15),.75,.2);k.beam(t.p(u-.3,h,top+.15),t.p(u-.3,b,14.3),.75,.2)})};gab(-3.7,-26.8,-16.7,-21.3,22.6);gab(-25.4,-26.4,-16.4,-20.5,23);gab(-25.2,-23,-11.4,-15.8,21.4)
    for(const q of [[-9.9,-25.3,1.9,1.3,14,22.4],[-17.2,-21.6,1.2,3.6,16,24.2],[-16,-16.2,4.4,1.2,15,22.6],[-25.6,-18.4,1.1,4,16,24],[-28.8,-18.6,1.7,1.4,15,23.6]])t.stack(...q)
  })
}

/** The Longueville wing with its balustrade, high windows and late Gothic trim. */
function longueville(k,m,o,t){
  const {loose,block}=m,E=53.6,B=-14.1,f=lsouth(0,0,E),n=lnorth(B,0,E),open=[],list=[[3,1.6],[7.4,1.6],[17.1,1.8],[22.3,1.8],[31.2,1.9],[48.6,2.1]]
  k.using(story(['Longueville wing','Longueville-Flügel'],['Added in the 16th century by the family of Longueville, the heirs of Dunois. Late Gothic lace of stone runs under the balustrade, and the windows already open wide to the court and the valley.','Im 16. Jahrhundert von der Familie Longueville angefügt, den Erben von Dunois. Unter der Balustrade läuft spätgotische Spitze aus Stein, und die Fenster öffnen sich schon weit zum Hof und zum Tal.']),()=>{
    for(const [s,w] of list){open.push(...t.win(f,s,1.25,w,4.4,{bars:[.33,.68],rim:.26}),...t.win(f,s,7.5,w,4.3,{bars:[.33,.68],rim:.26}));loose(TRIM,PLAIN,()=>{for(const y of [5.95,12.1]){for(let i=0;i<5;i++){const a=s+(i-2)*(w+.7)/5;m.arch(f,a,y,y,(w+.7)/10-.05,.07,.16,5)}block(f,s-w/2-.45,s+w/2+.45,y+.24,y+.42,.26);for(const e of [-1,1])block(f,s+e*(w/2+.42)-.12,s+e*(w/2+.42)+.12,y-.55,y+.3,.2)}})}
    // Door with its points and curved hood.
    open.push(t.door(f,12.2,.25,1.15,2.6));loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(f,12.2+s*1.15-.1,12.2+s*1.15+.1,.1,8.2,.16);for(let i=0;i<4;i++){const q=[[.8,3.2],[.72,4.2],[.3,5],[.08,5.9],[0,7]];k.beam(o.spot(f,12.2+s*q[i][0],.1,q[i][1]),o.spot(f,12.2+s*q[i+1][0],.1,q[i+1][1]),.2,.16)}}m.arch(f,12.2,7.1,7.1,.75,.12,.12,8);block(f,11.4,13,2.9,3.1,.12)});for(const s of [-1.15,1.15])o.pinnacle(...o.spot(f,12.2+s,.08,8),1.5,.12);o.pinnacle(...o.spot(f,12.2,.1,7),2,.13)
    const N=[],up=[25.2,18.9,8.3,2];for(const s of up)N.push(...t.win(n,s,7.4,1.8,4.5,{bars:[.33,.68]}),...t.win(n,s,1.3,1.8,4.3,{bars:[.33,.68]}));for(const s of [36.6,26.8,14.3])N.push(...t.win(n,s,-5.4,1.6,2.8,{bars:[.55]}))
    // The open landings of the stair to the river.
    for(const y of [.9,7.2])N.push([n.at(n.c(36.4)),y,'segment',2.2,5.3,1.8,'stone'])
    k.solid([[0,0],[37.05,0],[37.05,-3.3],[44.55,-3.3],[44.55,0],[E,0],[E,B],[0,B]].map(q=>L.P(...q)).reverse(),-9,13.2,{openings:[...open,...N.filter(q=>q[1]>-8)]});k.using({ink:'#a39a87',kind:RUBBLE},()=>k.solid([[-1,-3],[E,-3],[E,B-.15],[-1,B-.15]].map(q=>L.P(...q)).reverse(),-28.5,-9))
    loose(TRIM,PLAIN,()=>{for(const y of [.9,7.2]){const c=n.c(36.4);block(n,c-1.3,c+1.3,y-.1,y+1,.15,-.1);for(const e of [-1.35,1.35])block(n,c+e-.25,c+e+.25,y,y+6,.35);block(n,c-1.6,c+1.6,y+5.5,y+5.9,.35)}})
    // Brick at the unfinished east end of the river front, and the marks of the vaults that were to follow.
    loose('#c99a88',BRICK,()=>{const a=n.c(E),b=n.c(44.5);block(n,a+.9,b,.6,12.6,.05);block(n,a+.9,b-1.4,-1,.6,.05)});for(const [s,y] of [[50.8,2],[47.3,2.2],[50.8,8],[47.3,8.2]]){const c=n.c(s);loose('#2f3438',PLAIN,()=>block(n,c-.4,c+.4,y+.4,y+2.2,.09));loose(TRIM,PLAIN,()=>{for(const e of [-.6,.6])block(n,c+e-.2,c+e+.2,y+.2,y+2.4,.1);block(n,c-.8,c+.8,y+2.2,y+2.5,.12)})}
    for(const y of [.3,6.7])loose(TRIM,PLAIN,()=>{for(const s of [42.6,39.8])m.arch(n,n.c(s),y,y+3.4,1.05,.3,.35,8)});for(const y of [1.6,7.9])loose('#2f3438',PLAIN,()=>block(n,n.c(42.6)-.4,n.c(42.6)+.4,y,y+2.6,.03));m.buttress(n,n.c(45),1.2,-9,13,{out:.9,low:1.6})
    // Mouldings, cornice with small arches, balustrade.
    o.lines(f,[[6.5,.22,.16],[12.9,.22,.2],[13.1,.34,.5]]);loose(TRIM,PLAIN,()=>block(f,0,E,-.4,.7,.14));m.frieze(f,.3,35.2,12.95,{every:.85,drop:.5,out:.14,top:.05});m.frieze(f,46.4,E,12.95,{every:.85,drop:.5,out:.14,top:.05});for(const [a,b] of [[.2,35.3],[46.4,E-.3]])m.balustrade(f,a,b,13.35,{h:1.15,out:.32,step:.42,every:3.4});for(let i=0;i<9;i++){const s=2+i*3.9;if(s<35)loose('#b5ac99',PLAIN,()=>k.beam(o.spot(f,s,.3,13.1),o.spot(f,s,1.3,13.3),.2,.22))}
    o.lines(n,[[6.5,.22,.16],[-.9,.22,.16],[-7,.22,.2],[12.9,.35,.42]]);k.corbels(left(n.at(0),n.at(n.long)),12.4,{closed:false,out:.4,high:.5,wide:.3,every:.9});m.quoins(f,E,-.4,12.6,{w:.9})
    // Roof between two gables with leaves along their edges.
    const q=(s,v,y)=>{const [x,z]=L.P(s,v);return [x,y,z]},R=-8.2,Y=23.4;k.using({ink:SLATES,kind:SLATE},()=>{o.up(q(.3,-1,13.2),q(E-.4,-1,13.2),q(E-.4,R,Y),q(.3,R,Y));o.up(q(.3,B-.3,13.1),q(E-.4,B-.3,13.1),q(E-.4,R,Y),q(.3,R,Y))});loose(LEAD,PLAIN,()=>k.beam(q(.3,R,Y+.04),q(E-.4,R,Y+.04),.28,.2))
    for(const s of [E,.5]){const g=L.F(s,0,s,B),h=g.long/2;k.plate(g.frame(h,-.3),[[-h,13],[h,13],[h,13.4],[-R-h,Y+.7],[.9-h,13.9],[-h,13.9]],[],.6);loose(TRIM,PLAIN,()=>{const w=(v,y)=>q(s-.3,v,y);k.beam(w(-.9,13.9),w(R,Y+.8),.8,.22);k.beam(w(R,Y+.8),w(B,13.4),.8,.22);if(s===E)for(let i=1;i<11;i++)for(const [a,b] of [[-.9,13.9],[B,13.4]]){const e=i/11,v=a+(R-a)*e,y=b+(Y+.8-b)*e;const c=w(v,y);k.box(frame(c[0],c[2],87),.5,.45,y+.1,y+.45)}const c=w(R,Y+.8);k.cone(c[0],c[2],.16,.3,Y+.8,Y+1.5,8)})}
    // Big chimneys of brick with blind arches.
    const pile=(s,v,l,w,y0,y1)=>{const [x,z]=L.P(s,v),g=frame(x,z,L.turn),I='#c9a08c';k.using({ink:I,kind:BRICK},()=>k.box(g,l,w,y0,y1-.3));loose(I,PLAIN,()=>{for(const y of [y0+.2,(y0+y1)/2,y1-.45,y1-.25])k.box(g,l+.3,w+.3,y,y+.2);for(let j=0;j<2;j++){const a=j?(y0+y1)/2+.2:y0+.5,b=j?y1-.5:(y0+y1)/2;const n1=Math.max(2,Math.round(l/.55)),n2=Math.max(2,Math.round(w/.55));for(let i=0;i<=n1;i++)for(const e of [-1,1]){const [c,d]=at(g,(i/n1-.5)*l,e*w/2);k.box(frame(c,d,L.turn),.18,.2,a,b)}for(let i=1;i<n2;i++)for(const e of [-1,1]){const [c,d]=at(g,e*l/2,(i/n2-.5)*w);k.box(frame(c,d,L.turn),.2,.18,a,b)}}});loose('#33302c',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.02))}
    pile(28.7,-7.2,2.6,1.7,19.5,26.8);pile(51.6,-7.4,1.6,2.2,17.6,28.4);pile(1.5,-4.2,1.7,2,15.6,24.8);pile(1.1,-8.6,1.3,2.4,17,26.4);pile(37.2,-8.9,1.4,3,21,27.6);{const [x,z]=L.P(43.3,-13.2),g=frame(x,z,L.turn);k.box(g,1.7,1.3,13,22.6);loose('#d9cfba',PLAIN,()=>k.box(g,1.9,1.5,22.4,22.7))}
  })
}

/** The Longueville stair: four storeys of open landings between two turrets. */
function stair(k,m,o,t){
  const {loose,block}=m,a=36,b=45.6,c=(a+b)/2,f=lsouth(.35,a,b),u=s=>s-a,open=[],tiers=[[.1,5.6],[7.7,3.9],[13.9,3.3],[18.2,2.9]],bays=[38.9,42.7]
  k.using(story(['Longueville stair','Longueville-Treppe'],['The stair of the 16th century looks out on the court through two rows of four open bays. Lace of late Gothic stone frames them, behind it the ornament of the Renaissance begins.','Die Treppe des 16. Jahrhunderts blickt durch zwei Reihen von je vier offenen Bögen auf den Hof. Spätgotisches Maßwerk rahmt sie, dahinter beginnt der Schmuck der Renaissance.']),()=>{
    for(const s of bays)for(const [y,h] of tiers)open.push([f.at(u(s)),y+.02,y>18?'rect':'segment',2.5,h,3,'stone'])
    k.solid([[a+1,.35],[b-1,.35],[b-1,-9],[a+1,-9]].map(q=>L.P(...q)).reverse(),-1,21.6,{openings:open})
    for(const s of bays)for(const [y,h] of tiers){const v=u(s);loose(TRIM,PLAIN,()=>{
      // Lace of small hanging arches in front of the bigger one.
      const R=1.45;for(let i=0;i<8;i++){const p=j=>{const e=j/8*Math.PI;return [v-Math.cos(e)*R,y+h-.75+Math.sin(e)*(y>18?.55:.85)]},[x0,y0]=p(i),[x1,y1]=p(i+1);k.beam(o.spot(f,x0,.12,y0+.1),o.spot(f,x1,.12,y1+.1),.2,.18);k.beam(o.spot(f,(x0+x1)/2,.1,(y0+y1)/2),o.spot(f,(x0+x1)/2+(v-(x0+x1)/2)*.12,.08,(y0+y1)/2-.34),.14,.12)}
      if(y>1){block(f,v-1.25,v+1.25,y-.28,y,.16);block(f,v-.45,v+.45,y-1.25,y-.45,.1)}})
      if(y<1){loose(TRIM,PLAIN,()=>block(f,v-1.24,v+1.24,2.9,3.2,-1.1,-3));m.balustrade(f,v-1.2,v+1.2,3.2,{h:.95,out:-1.3,step:.32,every:9});loose('#5f554a',WOOD,()=>block(f,v-.6,v+.6,.1,2.3,-2.85,-2.98))}
      else{loose('#3a342e',PLAIN,()=>block(f,v+.1,v+1.1,y+.05,y+h*.7,-2.8,-2.98));loose(TRIM,PLAIN,()=>block(f,v-.25,v,y,y+h*.75,-1.6,-2))}}
    // Clustered piers with canopies and points.
    for(const [s,w] of [[a+1.2,1.2],[c,.75],[b-1.2,1.2]]){const v=u(s);loose(TRIM,PLAIN,()=>{for(const [y0,y1,q] of [[-.4,.9,.55],[.9,6.3,.4],[6.3,13.2,.34],[13.2,17.8,.3],[17.8,22.4,.26]]){block(f,v-w/2,v+w/2,y0,y1,q);for(const e of [-1,0,1])block(f,v+e*w*.36-.07,v+e*w*.36+.07,y0,y1,q+.14)}for(const [y,h] of [[5,1.6],[11.4,2.2],[16.2,1.6]]){for(let i=0;i<3;i++)block(f,v-w*.62+i*.05,v+w*.62-i*.05,y+i*h/3,y+(i+.7)*h/3,.62-i*.08);for(const e of [-1,1])k.cone(...(([x,z])=>[x,z])(f.at(v+e*w*.45,.6)),.05,.14,y-.4,y,5)}})
      for(const y of [6.6,13.4,18])for(const e of w>1?[-1,1]:[0])o.pinnacle(...o.spot(f,v+e*w*.36,.5,y),1.7,.12)}
    o.lines(f,[[21.1,.25,.25],[21.4,.3,.42]],{from:1,to:8.6});m.balustrade(f,1.3,8.3,21.7,{h:1.15,out:.25,step:.42,every:3.5})
    // Turrets on brackets.
    for(const s of [a,b]){const [x,z]=L.P(s,.1),r=1.42,w=[[180,15],[180,17.8],[180,21.4],[s===a?235:125,15],[s===a?235:125,21.4]],fs=[180,s===a?235:125];const T=s===a?22.6:23.4;k.cone(x,z,.5,r+.15,11.7,13.5,16);k.solid(drum(x,z,r,fs.map(e=>[e,.95]),18),13.4,T,{openings:w.flatMap(([e,y])=>{const g=side(x,z,r,e,.95);return o.cross(g,.475,y,.5,.95,{n:1,cross:[],rim:.12,panes:0,sill:false})})});loose(TRIM,PLAIN,()=>{for(const y of [13.4,16.9,20.2,T-.25])k.cone(x,z,r+.05,r+.2,y,y+.24,18);for(const e of [0,1,2])k.cone(x,z,.75+e*.3,.95+e*.3,11.9+e*.5,12.2+e*.5,14)});o.bell(x,z,[[r+.42,T],[r*.8,T+.7],[.1,T+3.7]],{n:20});loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.06,T+3.2,T+4.4,7);k.cone(x,z,.05,.03,T+4.2,T+5.4,5);k.cone(x,z,.03,.2,T+4.7,T+4.85,6)})}
    // Steep roof with two iron points.
    o.hip([[a+.9,-.6],[b-.9,-.6],[b-.9,-9],[a+.9,-9]].map(q=>L.P(...q)).slice(1).concat([L.P(a+.9,-.6)]),L.P(c,-3.6),L.P(c,-5.4),21.6,30.2,{over:.12});for(const v of [-3.6,-5.4]){const [x,z]=L.P(c,v);loose('#33383c',PLAIN,()=>{k.cone(x,z,.07,.03,30.2,v>-4?33.8:33,5);k.cone(x,z,.03,.22,31.3,31.5,6);k.beam([x,33,z],[x+.7,33,z],.05,.35)})}
  })
  // The older stair of Dunois in the corner of the court.
  k.using(story(['Dunois stair','Dunois-Treppe'],['A stair of the 15th century in the corner of the court, behind a front of slim piers, pointed doors and leafy gables.','Eine Treppe des 15. Jahrhunderts in der Ecke des Hofs, hinter einer Front aus schlanken Pfeilern, spitzen Türen und Giebeln mit Blattwerk.']),()=>{
    const f=south(-8.1,-9.4,-4.6),O=[];for(const v of [1.45,3.4]){O.push([f.at(v),.05,'pointed',1.2,3.6,1.6,'dark'],[f.at(v),5.6,'pointed',1.1,4,1.4,'stone'],[f.at(v),11,'rect',.8,1.9,.5,'pane']);loose(TRIM,PLAIN,()=>{for(const [y,h] of [[2.65,1.7],[8.6,1.8],[12.9,3]])for(const s of [-1,1]){k.beam(o.spot(f,v+s*.8,.2,y),o.spot(f,v+s*.28,.2,y+h*.55),.2,.16);k.beam(o.spot(f,v+s*.28,.2,y+h*.55),o.spot(f,v,.2,y+h),.18,.16)}block(f,v-.6,v+.6,5.4,5.75,.12);block(f,v-.6,v+.6,10.5,10.8,.12);block(f,v-.05,v+.05,5.7,8.8,-.2,-.4);block(f,v-.55,v+.55,7.4,7.55,-.2,-.4)});o.pinnacle(...o.spot(f,v,.15,15.6),2.6,.16);k.plate(f.frame(v,-.2),[[-.85,12.8],[.85,12.8],[0,15.7]],[],.35)}
    k.solid(box(-9.4,-12,-4.6,-8.1),-1,13.2,{openings:O});loose(TRIM,PLAIN,()=>{for(const v of [.3,2.42,4.6]){for(const [y0,y1,q] of [[-.4,5,.5],[5,10.4,.42],[10.4,14.2,.34]]){block(f,v-.24,v+.24,y0,y1,q);block(f,v-.09,v+.09,y0,y1,q+.14)}for(const y of [4.6,10])block(f,v-.34,v+.34,y,y+.8,.7)}});for(const v of [.3,2.42,4.6]){o.pinnacle(...o.spot(f,v,.2,14.1),3.6,.22);for(const y of [5.2,10.6])o.pinnacle(...o.spot(f,v,.5,y),1.9,.12)}o.lines(f,[[4.9,.2,.16],[10.4,.2,.16],[12.9,.3,.24]])
  })
}

/** Terraces and walls on the rock. */
function outworks(k,m,o,t){
  const {loose,block}=m
  k.using({...story(['Terraces above the Loir','Terrassen über dem Loir'],['Walls and buttresses carry the garden below the Dunois wing and the platform at the end of the Longueville wing, where building stopped.','Mauern und Strebepfeiler tragen den Garten unter dem Dunois-Flügel und die Plattform am Ende des Longueville-Flügels, wo der Bau abbrach.']),ink:STONE,kind:ASHLAR},()=>{
    // North-east platform.
    const n=north(-33.4,35,48.3);k.solid(ring([[30.4,-22],[30.4,-28.2],[35,-28.2],[35,-33.4],[48.3,-33.4],[48.3,-22]]),-28.5,.9);for(const f of [n,north(-28.2,30.4,35),west(35,-33.4,-28.2),east(48.3,-33.4,-22)]){o.lines(f,[[.6,.35,.3],[-5.4,.22,.16]]);m.balustrade(f,.1,f.long-.1,.9,{h:.7,out:0,step:9,every:4,pier:.5})}for(const u of [35.6,41.6,47.8])m.buttress(n,n.c(u),1.4,-28.5,-1.6,{out:1.2,low:1.9,cap:1});loose('#5a5249',PLAIN,()=>block(north(-28.2,30.4,35),1.3,3.3,-5,-.7,.03));loose(TRIM,PLAIN,()=>m.arch(north(-28.2,30.4,35),2.3,-5,-1.4,1,.3,.2,8))
    // Ruined building on the rock below the first windows.
    const r=north(-30,-3.4,5);k.solid(ring([[-3.4,-22],[-3.4,-30],[5,-28.6],[5.6,-22]]),-28.5,-1.4,{openings:[t.hole(F(5,-28.6,-3.4,-30),4.2,-6,.7,3.2),t.hole(F(5,-28.6,-3.4,-30),4.2,-9.4,.5,1)]});void r;k.using({ink:'#b8ad98',kind:RUBBLE},()=>{for(let i=0;i<7;i++){const e=.6+k.roll()*.9;k.solid(box(-3.2+i*1.15,-29.6+i*.18,-2.1+i*1.15,-28.6+i*.18),-1.45,-1.4+e)}})
    // Garden wall with its buttresses, on the map.
    const w=[[-36.6,-13],[-49.4,-8.6],[-47.6,6],[-45,20],[-42,30],[-40.6,36.4],[-20.4,36.6]];k.using({ink:WALL,kind:RUBBLE},()=>{for(let i=0;i<w.length-1;i++){const f=F(...w[i],...w[i+1]);k.solid([f.at(-.1,0),f.at(f.long+.1,0),f.at(f.long+.1,-1.1),f.at(-.1,-1.1)],-29,i>4?-6.9:-7.9,{});if(i<1||i>5)continue;m.buttress(f,f.long*.78,2.2,-29,-10.6,{out:1.6,low:3,cap:.3});if(i<3)m.buttress(f,f.long*.2,2.2,-29,-10.6,{out:1.6,low:3,cap:.3});for(let j=0;j<3;j++)loose('#efe7d6',PLAIN,()=>block(f,f.long*(j+.5)/3-.3,f.long*(j+.5)/3+.3,-8.9,-8.2,.03))}k.solid(box(-42,29.4,-20.6,36),-12,-7);const [x,z]=P(-48.2,-9);k.solid(box(-50.2,-11,-46.2,-7),-29,-5.2,{openings:[t.hole(west(-50.2,-11,-7),2,-7.4,.8,1)]});o.hip([P(-50.4,-11.2),P(-46,-11.2),P(-46,-6.8),P(-50.4,-6.8)],[x,z],[x,z],-5.2,-3.2,{over:.2})})
    // Wall and steps from the great tower to the edge of the garden.
    k.using({ink:WALL,kind:RUBBLE},()=>{k.solid(box(-8.2,42,-6.9,49),-10,.9);k.solid(box(-8.2,48.4,16.5,49.4),-4,.8)})
  })
}

function court(k,m,o,t){
  const {loose}=m,Y=.12
  loose('#dcc7a6',CLOTH,()=>k.lid(ring([[-9.2,-8.2],[48.5,-10.6],[50,4],[50,34],[43,34],[41,31],[22.5,19.6],[15.4,24],[12.6,12],[-5,12],[-9.2,9]]),Y));loose('#cfc8bb',PAVING,()=>{k.lid(ring([[-9.2,-.8],[13,-.8],[13.4,6],[49,29.6],[46.4,32],[12.6,9.2],[7,11.9],[-4.8,11.9],[-9.2,9]]),Y+.04)})
  loose('#7c9150',LEAVES,()=>k.lid(ring([[17.4,24.6],[22.6,20.6],[40.4,31.6],[40.4,44.4],[30,46],[16.4,47],[17.6,34]]),.14));loose('#66753f',LEAVES,()=>{for(const [a,b] of [[[22.4,19.9],[41,31.2]],[[17,24],[22.4,19.9]]])k.beam(t.p(...a,.4),t.p(...b,.4),.7,.6)})
  for(const [u,v,h] of [[18.6,22.4,2.6],[20,20.8,3],[21.8,19.4,2.6]]){const [x,z]=P(u,v);loose(HEDGE,LEAVES,()=>k.cone(x,z,h*.42,.06,.1,h,12))}
  // Vines along the foot of the wing, tubs with oleander.
  loose('#6f8447',LEAVES,()=>{for(let i=0;i<44;i++){const s=1+i*1.2;if(s>10.6&&s<13.8||s>35.4&&s<46.4)continue;const [x,z]=L.P(s,.45);k.cone(x,z,.62,.3,.1,.7+k.roll()*.4,6)}});for(const s of [10.4,14,34.6,46.8]){const [x,z]=L.P(s,1.4);loose('#c0714d',PLAIN,()=>k.cone(x,z,.3,.42,.1,.8,10));loose('#5f7a45',LEAVES,()=>k.cone(x,z,.5,.7,.8,1.6,8))}
  // Beds of the garden below.
  loose('#77894d',LEAVES,()=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++)k.solid(box(-43+i*6.6+j*.3,-4+j*7.6,-38+i*6.6+j*.3,1.6+j*7.6),-9.1,-8.7)});loose(HEDGE,LEAVES,()=>{for(const [u,v] of [[-40.5,-8.6],[-36.5,-7.4],[-32,-7.6]]){const [x,z]=P(u,v);k.cone(x,z,1.3,1.8,-7.6,-6,8);k.cone(x,z,1.8,.4,-6,-4,8)}});void grow;void round
}

export const castle=surveyed({
  id:'chateaudun',name:['Château de Châteaudun','Schloss Châteaudun'],place:['Châteaudun, France','Châteaudun, Frankreich'],spot:[1.32353,48.07081],zero:135,survey:150,office:'fr',woods:[110,.3],park:60,reach:170,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,box(-60,-46,10,-28)]),
  level:[[ring([[-9,-8],[49,-10],[52,30],[44,46],[17,47],[-6,40],[-7,26]]),(x,z,h)=>Math.max(-1,Math.min(h,.02))],[box(-46.5,-9,-23.5,28),-9.1],[box(-38,-44,49,-30.5),(x,z,h)=>Math.min(h,-26)]],
  look:{loose:true,wall:['#e2d8c2',6],trim:'#ebe3d2',windows:{wide:.9,high:1.5,every:30,story:4},eaves:(x,y,z)=>Math.hypot(x,z)<105?0.32:0,chimneys:false,parts:[]},
  more,
  about:['The ground, trees and the houses of the town come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its walls and roofs. Fronts, windows, dormers, turrets and chimneys are drawn by hand after photographs, to about half a metre. The tips of the roofs are measured in photographs. Estimated are the windows of the Dunois wing behind the garden wall, the south side of the chapel behind the great tower and the feet of the buttresses, which trees hide. The lace of late Gothic stone is simplified. The rooms are not shown.','Gelände, Bäume und die Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Mauern und Dächer. Fronten, Fenster, Gauben, Türmchen und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Dachspitzen sind in Fotografien gemessen. Geschätzt sind die Fenster des Dunois-Flügels hinter der Gartenmauer, die Südseite der Kapelle hinter dem großen Turm und die von Bäumen verdeckten Füße der Strebepfeiler. Das spätgotische Maßwerk ist vereinfacht. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle on its rock above the Loir.','Das Schloss auf seinem Felsen über dem Loir.']]],
  mini:{view:[[0,0,0],150,24,170],foot:-10},home:[[12,14,4],112,11,98],cover:[[12,14,4],112,11,98],
  sights:[[['Court','Hof'],[8,10,0],132,12,70],[['Longueville stair','Longueville-Treppe'],[36,12,-11],160,2,42],[['Great tower and chapel','Großer Turm und Kapelle'],[6,14,24],75,6,62],[['River front','Flussfront'],[2,0,-24],352,3,115],[['Garden side','Gartenseite'],[-20,4,6],232,4,80],[['From above','Von oben'],[2,0,2],150,50,150]],
  story:[['The castle began as a fortress of the counts of Blois above the river Loir. Its round keep dates from the 12th century.','Das Schloss begann als Festung der Grafen von Blois über dem Fluss Loir. Sein runder Bergfried stammt aus dem 12. Jahrhundert.'],
    ['Jean de Dunois, a companion of Joan of Arc, had a new residence built here in 1460, with a chapel and a wing towards the river.','Jean de Dunois, ein Gefährte der Jeanne d’Arc, ließ hier 1460 eine neue Residenz errichten, mit einer Kapelle und einem Flügel zum Fluss.'],
    ['The Longueville wing followed in the 16th century. Its stair shows the change from Gothic to Renaissance. The castle belongs to the state and can be visited.','Im 16. Jahrhundert folgte der Longueville-Flügel. Seine Treppe zeigt den Übergang von der Gotik zur Renaissance. Das Schloss gehört dem Staat und kann besichtigt werden.']],
  sources:[['Ministry of Culture: Château de Châteaudun','https://www.culture.gouv.fr/en/Documentation-space/Inventory-of-Information-Resources/Monuments-nationaux/Chateau-de-Chateaudun'],['Chartres Tourisme: Château de Châteaudun','https://www.chartres-tourisme.com/en/explore/tours-and-visits/chateau-de-chateaudun-1644123']]
})
