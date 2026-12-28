import {ShapeUtils,Vector2} from 'three'
import {surveyed} from './survey.js'
import {ASHLAR,DARK,GLASS,grow,PAVING,PLAIN,WATER,within} from './kit.js'
import {face} from './facade.js'
import {barbarossa,battle,guardians,letters,mask,michael,stand,virtues} from './leipzigfigures.js'

// Drawn by hand after photographs, on lines and heights read from the survey. L(u, v): metres from the middle of the monument, v to the
// back, so that the front with its basin lies at negative v, u to the side. Both halves are alike, and so are the four sides of the tower.
const A=-.86857,C=Math.cos(A),S=Math.sin(A),CX=3.149,CZ=2.455,L=(u,v)=>[CX+u*C-v*S,CZ+u*S+v*C],W=ring=>ring.map(q=>L(...q)),box=(u0,v0,u1,v1)=>W([[u0,v1],[u1,v1],[u1,v0],[u0,v0]])
const STONE='#a18e81',ROUGH='#958376',SMOOTH='#a59488',WARM='#ad9a8c',PATH='#a2978b',PALE='#cfc4b0',LIGHT='#e0d8c8',GREY='#b9ae9d'
/** The place (u, v) of the front, on the side q quarter turns on. */
const quarter=(q,[u,v])=>{for(let i=0;i<q;i++)[u,v]=[-v,u];return [u,v]},Q=(q,u,v)=>L(...quarter(q,[u,v])),part=(q,u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(p=>Q(q,...p))
const round=(r,n=64,b=2.8125)=>Array.from({length:n},(_,i)=>{const a=-(i*360/n+b)/57.2958;return L(Math.sin(a)*r,-Math.cos(a)*r)})
const corners=ring=>[0,3,2,1].flatMap(q=>ring.map(p=>Q(q,...p)))
/** The tower: broad sides and stepped corners, h metres from the middle to each side. */
const plan=h=>{const a=h-4.6,b=h-1.1,c=h-2.4;return corners([[h,-a],[b,-a],[b,-c],[c,-c],[c,-b],[a,-b],[a,-h]])}
const story=(name,text)=>({item:{name,text}}),FRONT=-29.7,YARD=5.05,LOWER=12.65,TERRACE=22.95
const lean=y=>-38+(y-YARD)*.184

function more(k,ground,p,data){
  const u=k.using,loose=(ink,kind,draw)=>u({ink,kind,loose:true},draw)
  /** The stones here are twice as large as those the shader paints. */
  const large=(draw,by=.5)=>{const from=new Map([...k.sheets.values()].map(s=>[s,s.n]));draw();for(const s of k.sheets.values())for(let i=(from.get(s)||0)*2;i<s.n*2;i++)s.uv[i]*=by}
  const stone=(ink,draw,kind=ASHLAR)=>large(()=>u({ink,kind},draw))
  /**
   * A body around the halls. Its level faces are open where the hollow of halls() passes through them, else they would lie across it like
   * floors. joint: where the next layer goes on without a face between them. The next body begins below the top of the last one and has the same hole there, so that together they stay closed.
   */
  const body=(ring,y0,y1,{out=0,joint=[],...o}={})=>{
    const before=new Map([...k.sheets.values()].map(s=>[s,s.n])),gone=[y0,y1].filter(y=>joint.includes(y)||y>21.9&&y<84.6);k.solid(ring,y0,y1,{out,...o});if(!gone.length)return
    for(const s of k.sheets.values()){
      let to=before.get(s)||0
      for(let i=to;i<s.n;i+=3){const y=s.at[i*3+1];if(gone.some(g=>[y,s.at[i*3+4],s.at[i*3+7]].every(v=>Math.abs(v-g)<.02)))continue;for(const [list,w] of [[s.at,3],[s.normal,4],[s.uv,2],[s.colour,4]])list.copyWithin(to*w,i*w,(i+3)*w);to+=3}
      s.n=to
    }
    for(const y of gone)if(!joint.includes(y))k.lid(y===y1?ring:grow(ring,out),y,[round(y<62?13.2:y<75?10.4:6.6).reverse()],y===y0)
  }
  /** Layers of one outline: [[height, how far it stands out there]...]. */
  const layers=(ring,steps,on=grow,fit=1)=>steps.slice(1).forEach(([y,d],i,all)=>{const [y0,d0]=steps[i];body(on(ring,d),y0,y,{out:(d0-d)*fit,joint:[...i?[y0]:[],...i<all.length-1?[y]:[]]})})
  const turned=steps=>layers(null,steps,(_,r)=>round(r),Math.cos(Math.PI/64))
  /** The way out from the middle on the side q, and there at the angle b. */
  const out=(q,b=0)=>{const a=b/57.2958,[x,z]=quarter(q,[Math.sin(a),-Math.cos(a)]);return [x*C-z*S,x*S+z*C]}

  // ------------------------------------------------------------------ The basin
  const pool=W([[30.3,-74.6],[-30.3,-74.6],[-39.2,-224],[-38.4,-229],[-35.6,-232.6],[-31.5,-234.6],[31.5,-234.6],[35.6,-232.6],[38.4,-229],[39.2,-224]])
  if(data.around)data.around.areas=[...data.around.areas.filter(([kind,[r]])=>kind!==1||!r.some(q=>within(pool,...q))),[1,[pool]]]
  u(story(['Basin','Wasserbecken'],['The water in front of the monument is 162 metres long and 79 metres wide. It mirrors the monument and is often called the Lake of Tears for the dead of 1813.','Das Wasser vor dem Denkmal ist 162 Meter lang und 79 Meter breit. Es spiegelt das Denkmal und heißt oft See der Tränen, nach den Toten von 1813.']),()=>{
    stone(WARM,()=>pool.forEach((a,i)=>{const f=face(a,pool[(i+1)%pool.length]);k.solid([f.at(-.2,.1),f.at(f.long+.2,.1),f.at(f.long+.2,-1),f.at(-.2,-1)],-.6,1.55)}),PLAIN)
    stone(PATH,()=>{for(let i=0;i<9;i++)k.solid(box(-18.4,-72.6+i*1.05,18.4,-62.4),0,1.32+(i+1)*.42)},PAVING)
    for(const s of [-1,1])stone(ROUGH,()=>{k.solid(box(...s>0?[18.4,-70.6,25.6,-62.4]:[-25.6,-70.6,-18.4,-62.4]),0,5.1);k.solid(box(...s>0?[18.6,-70.4,25.4,-63]:[-25.4,-70.4,-18.6,-63]),5.1,5.35)})
  })

  // ------------------------------------------------------------------ Forecourt, walls and stairs
  u(story(['Forecourt and stairs','Vorplatz und Treppen'],['Two flights of steps climb behind the walls, past two heads of Emperor Barbarossa, to the terrace at the foot of the tower. From the crypt to the top 364 more steps wait inside.','Zwei Treppen steigen hinter den Mauern, vorbei an zwei Köpfen des Kaisers Barbarossa, zur Terrasse am Fuß des Turmes. Von der Krypta bis oben warten im Innern weitere 364 Stufen.']),()=>{
    stone(PATH,()=>k.solid(box(-54.4,-62.5,54.4,-36),1,YARD),PAVING)
    for(const s of [-1,1]){
      const b=(a,c,d,e)=>box(...s>0?[a,c,d,e]:[-d,c,-a,e])
      stone(ROUGH,()=>{k.solid(b(22.6,-43.7,57.6,-41.4),1,13.1);k.solid(b(54.4,-77,57.6,-41.4),1,13.1)})
      stone(SMOOTH,()=>{k.solid(b(22.4,-43.9,57.8,-41.2),13.1,13.75);k.solid(b(54.2,-77.2,57.8,-41.2),13.1,13.75)})
      stone(PATH,()=>k.solid(b(29.4,-41.4,57,-29.4),2,LOWER),PAVING)
      loose(PATH,PLAIN,()=>k.stairs([...L(s*17.4,-39.6),YARD],[...L(s*29.5,-39.6),LOWER],3.6,{solidTo:3,tread:.44}))
      loose(PATH,PLAIN,()=>k.stairs([...L(s*30.2,-31.6),LOWER],[...L(s*7,-31.6),TERRACE],3.4,{solidTo:3,tread:.5}))
      stone(ROUGH,()=>{k.solid(b(20,-46,24.4,-41.5),2,7.4,{out:.12});k.solid(b(20.4,-45.6,24.4,-41.6),7.4,8.3)})
      const [x,z]=L(s*22.3,-43.3);loose(STONE,PLAIN,()=>stand(k,barbarossa,[x,8.3,z],out(0),{size:.9}))
    }
    stone(ROUGH,()=>k.solid(box(-7.4,-33.6,7.4,-29),2,TERRACE,{top:[PATH,PAVING]}))
    stone(ROUGH,()=>{for(const b of [[-32.6,-9,-29,32.6],[29,-9,32.6,32.6],[-29,29,29,32.6]])k.solid(box(...b),18,TERRACE,{top:[PATH,PAVING]})})
  })

  // ------------------------------------------------------------------ The relief
  const wall=(u0,u1,y0,y1,back)=>{const row=w=>[[lean(y0),y0],[lean(y1),y1],[back,y1],[back,y0]].map(([v,y])=>{const [x,z]=L(w,v);return [x,y,z]});k.sweep([row(u0),row(u1)])}
  const at=(w,y,h=0)=>{const [x,z]=L(w,lean(y)-h);return [x,y,z]}
  u(story(['Battle relief','Schlachtrelief'],['The relief by Christian Behrens is 19 metres high and shows the horror of the battle: furies race over the field, eagles bring the news of freedom, and the fallen lie at the foot. More than 600,000 soldiers fought around Leipzig from 16 to 19 October 1813, and about 100,000 were killed or wounded.','Das Relief von Christian Behrens ist 19 Meter hoch und zeigt das Grauen der Schlacht: Furien rasen über das Feld, Adler tragen die Botschaft der Freiheit, und am Fuß liegen die Gefallenen. Mehr als 600.000 Soldaten kämpften vom 16. bis 19. Oktober 1813 um Leipzig, rund 100.000 wurden getötet oder verwundet.']),()=>{
    stone(STONE,()=>{
      for(const s of [-1,1])for(const [a,b,top] of [[2.7,13.5,24],[13.5,19.6,20.4],[19.6,25,17.6],[25,29.6,14.8]])wall(s*a,s*b,2,top,-33.3)
      wall(-2.7,2.7,2,8.2,-33.3);wall(-2.7,2.7,21.6,24,-33.3);k.solid(box(-2.7,-34,2.7,-33.3),8,22)
    })
    // The niche, its rounded cheeks, and rough courses along the steps of the top.
    large(()=>loose(STONE,ASHLAR,()=>{const q=(i,y)=>{const a=i/12*Math.PI,[x,z]=L(Math.cos(a)*2.7,lean(y)+Math.sin(a)*(-33.9-lean(y)));return [x,y,z]};for(let i=0;i<12;i++)for(const [a,b] of [[8.2,15],[15,21.6]])k.quad(q(i+1,a),q(i,a),q(i,b),q(i+1,b),[[-i*.6,a],[.6-i*.6,a],[.6-i*.6,b],[-i*.6,b]])}))
    loose(SMOOTH,PLAIN,()=>{for(const s of [-1,1]){const rows=[];for(let i=0;i<=10;i++){const y=8.4+i*1.18,bend=i>6?(i-6)**2*.09:0;rows.push([[2.45,-.1],[2.5,.45],[2.95,.75],[3.4,.4],[3.45,-.1]].map(([a,b])=>at(s*(a+bend),y,b)))}k.sweep(rows)}})
    stone(ROUGH,()=>{for(const s of [-1,1]){let w=0,i=0;while(w<28.4){const d=Math.min(29.4-w,2.1+(i*7%5)*.28),o=.45+(i*5%4)*.1;const row=q=>[[lean(2)-o-.55,2],[lean(7.1)-o,6.9],[lean(7.1)-o+.15,7.15],[-36,7.15],[-36,2]].map(([v,y])=>{const [x,z]=L(s*q,v);return [x,y,z]});k.sweep([row(w+.03),row(w+d-.03)]);w+=d;i++}}},PLAIN)
    for(const s of [-1,1])for(const [a,b,top] of [[0,13.5,24],[13.5,19.6,20.4],[19.6,25,17.6],[25,29.6,14.8]])stone(ROUGH,()=>{for(const [y0,y1,o] of a<13?[[23.75,24.15,.12]]:[[top-.95,top+.12,.22]]){const row=w=>[[lean(y0)-o*.6,y0],[lean((y0+y1)/2)-o,(y0+y1)/2],[lean(y1)-o*.4,y1],[-33.1,y1],[-33.1,y0]].map(([v,y])=>{const [x,z]=L(w,v);return [x,y,z]});k.sweep([row(s*a),row(s*b)])}})
    // The hilt of a sword under the archangel.
    loose(SMOOTH,PLAIN,()=>{for(const [a,b,y0,y1,o] of [[-6.6,6.6,7.35,8.15,1.1],[-8.9,-6.5,7.1,8.9,1.5],[6.5,8.9,7.1,8.9,1.5],[-10,-8.8,7.5,8.4,1],[8.8,10,7.5,8.4,1]]){const row=w=>[[0,y0],[o*.8,y0],[o,y0+.25],[o,y1-.35],[o*.7,y1],[0,y1]].map(([h,y])=>at(w,y,h));k.sweep([row(a),row(b)])}})
    large(()=>loose(STONE,ASHLAR,()=>{for(const s of [-1,1])battle(k,at,s)}))
    loose(SMOOTH,PLAIN,()=>letters(k,'GOTT MIT UNS',(w,y)=>at(-w,22.2+y,.14),1.3,.27))
  })
  u(story(['Archangel Michael','Erzengel Michael'],['The patron of soldiers, about 12 metres tall, in armour with sword and shield. Above him stand the words “God with us”.','Der Schutzpatron der Soldaten, rund 12 Meter hoch, in Rüstung mit Schwert und Schild. Über ihm stehen die Worte „Gott mit uns“.']),()=>u({ink:WARM,kind:PLAIN},()=>stand(k,michael,[...((x,z)=>[x,8.6,z])(...L(0,lean(12)+.1))],out(0),{size:1.02})))

  // ------------------------------------------------------------------ Steps and doors at the foot of the tower
  u(story(['Stepped base','Stufensockel'],['Under the mound 65 pillars of concrete reach down to firm ground. They carry a slab of 70 by 80 metres on which the monument stands. The middle doors lead to the crypt, the stairs beside them to the Hall of Fame.','Unter dem Hügel reichen 65 Betonpfeiler bis auf festen Grund. Sie tragen eine Platte von 70 mal 80 Metern, auf der das Denkmal steht. Die mittleren Türen führen in die Krypta, die Treppen daneben in die Ruhmeshalle.']),()=>{
    const foot=h=>corners([[h,-h],[7.3,-h],[7.3,-19],[-7.3,-19],[-7.3,-h]])
    stone(ROUGH,()=>{for(const [h,y0,y1] of [[29.5,2,26.2],[25.3,26,29],[21.8,28.8,31.9]]){const e=y1-1.35;layers(foot(h),[[y0,0],[e,0]]);layers(foot(h),[[e,.12],[e+.2,.4],[e+.85,.42],[e+1.2,.2],[y1,-.15]])}})
    const inner=corners([[19.2,-19.2]]),doors=[0,1,2,3].flatMap(q=>[-1,1].map(s=>[Q(q,s*5.6,-19.2),28.35,'rect',2.3,3.1,1,'dark']))
    stone(STONE,()=>body(inner,25,32.2,{openings:doors}))
    for(let q=0;q<4;q++){
      stone(PATH,()=>k.solid(part(q,-7.35,-29.4,7.35,-19),2,TERRACE),PAVING)
      stone(STONE,()=>{for(const s of [-1,1])for(const [a,b,y] of [[-29.2,-27.1,25.4],[-27.1,-24.6,28],[-24.6,-22.5,30.4]])k.solid(part(q,...s>0?[1.7,a,3.9,b]:[-3.9,a,-1.7,b]),20,y);k.solid(part(q,-3.9,-22.5,3.9,-19),20,31,{openings:[[Q(q,0,-22.5),TERRACE,'rect',2.7,4.4,1.4,'dark']]})})
      for(const s of [-1,1]){loose(PATH,PLAIN,()=>k.stairs([...Q(q,s*5.6,-28.9),TERRACE],[...Q(q,s*5.6,-20.4),28.35],3.4,{solidTo:20,tread:.5}));stone(PATH,()=>k.solid(part(q,...s>0?[3.9,-20.5,7.3,-19]:[-7.3,-20.5,-3.9,-19]),20,28.35),PAVING)}
    }
  })

  // ------------------------------------------------------------------ The tower
  u(story(['Tower','Turm'],['Behind the four great arches lies the Hall of Fame. The monument is 91 metres high and weighs about 300,000 tonnes. Nine tenths of it are concrete, faced with 26,500 blocks of granite porphyry from Beucha near Leipzig.','Hinter den vier großen Bögen liegt die Ruhmeshalle. Das Denkmal ist 91 Meter hoch und wiegt rund 300.000 Tonnen. Es besteht zum größten Teil aus Beton, verkleidet mit 26.500 Blöcken aus Granitporphyr aus Beucha bei Leipzig.']),()=>{
    const H=18,LOW=33.9,HIGH=52.6,OUT=1.3,front=y=>-H-OUT*(HIGH-y)/(HIGH-LOW),open=[]
    stone(SMOOTH,()=>layers(plan(H+OUT),[[31.8,.3],[32.2,.62],[32.8,.72],[33.4,.6],[33.8,.25],[34.1,.02]]))
    for(let q=0;q<4;q++){open.push([Q(q,0,front(38)),34.35,'round',14.8,7.45,2,'pane']);for(const w of [-5.8,0,5.8])open.push([Q(q,w,front(50)),49,'rect',2.3,2.4,1.1,'pane'])}
    stone(ROUGH,()=>body(plan(H),LOW,HIGH,{out:OUT,openings:open}))
    for(let q=0;q<4;q++){
      const spot=(w,y,h=0)=>{const [x,z]=Q(q,w,front(y)-h);return [x,y,z]},bar=(w0,w1,y0,y1,h0,h1)=>k.sweep([w0,w1].map(w=>[[y0,h0],[y0,h1],[y1,h1],[y1,h0]].map(([y,h])=>spot(w,y,h))))
      // Long wedges around the arch.
      stone(STONE,()=>{const n=29;for(let i=0;i<n;i++){const a0=Math.PI*i/n+.006,a1=Math.PI*(i+1)/n-.006,m=(a0+a1)/2,r=Math.min(12.6/Math.abs(Math.cos(m)),12.7/Math.sin(m),9.6+3.1*Math.sin(m)**2+(i%2)*.9),h=.1+(i*7%4)*.05,c=(a,e,d)=>spot(Math.cos(a)*e,34.35+Math.sin(a)*e,d);k.sweep([[c(a0,7.3,-.5),c(a0,7.3,h),c(a1,7.3,h),c(a1,7.3,-.5)],[c(a0,r,-.5),c(a0,r,h),c(a1,r,h),c(a1,r,-.5)]])}},PLAIN)
      loose(SMOOTH,PLAIN,()=>{
        for(const w of [-3.4,3.4])k.sweep([34.35,34.35+Math.sqrt(54-w*w)-.2].map(y=>[-.8,-.27,.27,.8].flatMap((a,i)=>i===0?[spot(w+a,y,-1.9),spot(w+a,y,-1.3)]:i===3?[spot(w+a,y,-1.3),spot(w+a,y,-1.9)]:[spot(w+a,y,-.75)])))
        for(const w of [-6.1,-5.1,-1.85,-.62,.62,1.85,5.1,6.1])bar(w-.2,w+.2,34.35,34.35+Math.sqrt(54-w*w)-.1,-2,-1.45)
        bar(-7.3,7.3,34.35,35.3,-2,-1.1)
      })
      stone(SMOOTH,()=>{for(const [a,b] of [[-13.2,-7.2],[-4.4,-1.4],[1.4,4.4],[7.2,13.2]])bar(a,b,a>-8&&b<8?48.7:51.3,52.2,-.4,.28);bar(-7.3,7.3,51.45,52.25,-.4,.1)},PLAIN)
    }
    stone(SMOOTH,()=>{layers(plan(H),[[52,.1],[52.35,.4],[52.8,.68],[53.3,.72],[53.75,.5],[53.9,.18]]);layers(plan(H),[[53.9,.42],[57.4,.1],[57.8,-.1],[58.05,-.45]])},PLAIN)
    // Blocks on the four corners, with a way through.
    stone(SMOOTH,()=>{for(let q=0;q<4;q++){k.solid(part(q,8.6,-16.5,16.5,-8.6),57.5,60.3,{out:.12});k.solid(part(q,9.9,-15.3,15.3,-9.9),60.3,62.9,{out:.12})}},PLAIN)
    loose('#2a221b',DARK,()=>{for(let q=0;q<4;q++)for(const [a,b] of [[[11.8,-15.47],[13,-15.47]],[[15.47,-13],[15.47,-11.8]]]){const f=face(Q(q,...b),Q(q,...a)),v=(w,y)=>{const [x,z]=f.at(w,.03);return [x,y,z]};k.quad(v(0,60.4),v(f.long,60.4),v(f.long,62.3),v(0,62.3))}})
    loose(SMOOTH,PLAIN,()=>letters(k,'18. OKTOBER 1813',(w,y)=>{const [x,z]=L(-w,-H-.4+(1.1+y)*.09);return [x,55+y,z]},1.15,.2))
  })

  // ------------------------------------------------------------------ The dome
  u(story(['Dome and viewing platform','Kuppel und Aussichtsplattform'],['The outer dome carries a square platform. From here one looks over the whole battlefield and the city of Leipzig.','Die äußere Kuppel trägt eine viereckige Plattform. Von hier blickt man über das ganze Schlachtfeld und die Stadt Leipzig.']),()=>{
    stone(SMOOTH,()=>turned([[57.5,17],[58.6,16.95],[60.2,16.7],[61.8,16.25],[63.3,15.65],[64.4,15],[65,14.3],[65.3,13.2]]),PLAIN)
    const slots=Array.from({length:12},(_,i)=>{const b=i*30/57.2958;return [L(Math.sin(b)*11.9,-Math.cos(b)*11.9),66,'rect',1.7,3.3,.8,'pane']})
    stone(STONE,()=>body(round(12,24,7.5),64.8,79,{openings:slots}))
    stone(SMOOTH,()=>{turned([[69.7,12.4],[70,13.05],[70.6,13.35],[71.2,13.3],[71.7,12.95],[72,12.3]]);turned([[78,11.6],[79.2,11.5],[80.1,11],[80.4,10.3],[81.2,9.5],[82.2,8.5],[83.2,7.7],[84,7.15],[84.5,6.95],[87.1,6.95]])},PLAIN)
    stone(SMOOTH,()=>{for(let i=0;i<12;i++){const a=(15+i*30)/57.2958,q=(w,r)=>L(Math.sin(a)*r+Math.cos(a)*w,-Math.cos(a)*r+Math.sin(a)*w),r=(w,r0,r1)=>[q(-w,r0),q(w,r0),q(w,r1),q(-w,r1)];k.solid(r(1.75,10.6,12.9),64.8,78.2);k.solid(r(1.45,9,12.2),78.2,79.7)}},PLAIN)
    stone(SMOOTH,()=>{k.solid(box(-5.35,-5.35,5.35,5.35),86.9,91.2,{holes:[box(-4.5,-4.5,4.5,4.5)]});k.solid(box(-4.6,-4.6,4.6,4.6),86.95,89.6,{top:[PATH,PAVING]})},PLAIN)
    // Dark recesses under the corners of the platform.
    loose('#2a221b',DARK,()=>{for(let q=0;q<4;q++){const f=face(Q(q,6.1,-3.9),Q(q,3.9,-6.1)),v=(w,y)=>{const [x,z]=f.at(w,.05);return [x,y,z]};k.quad(v(.1,84.9),v(f.long-.1,84.9),v(f.long-.1,86.4),v(.1,86.4))}})
  })
  u(story(['Guardians of freedom','Freiheitswächter'],['Twelve warriors by Franz Metzner stand around the dome with their hands on their swords. Each is about 12 metres tall and was built up from blocks of stone.','Zwölf Krieger von Franz Metzner stehen mit den Händen auf dem Schwert um die Kuppel. Jeder ist rund 12 Meter hoch und aus einzelnen Steinblöcken zusammengesetzt.']),()=>u({ink:WARM,kind:PLAIN},()=>{
    for(let i=0;i<12;i++){const b=15+i*30,a=b/57.2958,[x,z]=L(Math.sin(a)*13.9,-Math.cos(a)*13.9);stand(k,guardians[i%2],[x,65,z],out(0,b),{mirror:i%4>1,size:1.02})}
  }))

  halls(k,{u,loose,out})
}

/** Crypt, Hall of Fame, singers' gallery and the inner dome: one hollow body, drawn where the monument is cut open. */
function halls(k,{u,loose,out}){
  const n=64,dome=y=>10.2*Math.sqrt(Math.max(0,1-((y-56.5)/27)**2)),rows=Array.from({length:12},(_,i)=>57+i*1.95)
  const shape=[[0,21.95],[11.6,21.95,PAVING,'#7f7b75'],[11.6,27.3,ASHLAR,GREY],[9.1,27.3,PLAIN,GREY],[8.9,28.4,PLAIN,PALE],[13.1,28.4,PAVING,GREY],[13.1,38.5,ASHLAR,PALE],[12.7,41,ASHLAR,PALE],[11.7,43.4,ASHLAR,PALE],[10.3,45,ASHLAR,PALE],[9.7,45.4,PLAIN,PALE],[9.7,46.8,PLAIN,PALE],[12.3,46.8,PAVING,GREY],[12.3,51.5,ASHLAR,GREY],[11.2,53.5,PLAIN,PALE],[10.2,54.3,PLAIN,PALE],[10.2,57,PLAIN,LIGHT],...rows.slice(1).map(y=>[dome(y),y,PLAIN,LIGHT]),[4,81.3,PLAIN,LIGHT],[2.4,82.6,PLAIN,LIGHT],[1.2,83,PLAIN,LIGHT],[1.2,84.6,DARK,'#2a221b'],[0,84.6,DARK,'#2a221b']]
  const spot=(i,r,y)=>{const a=i*2*Math.PI/n,[x,z]=L(Math.sin(a)*r,-Math.cos(a)*r);return [x,y,z]}
  u({part:'room'},()=>shape.slice(1).forEach(([r1,y1,kind,ink],j)=>{
    const [r0,y0]=shape[j],l=Math.hypot(r1-r0,y1-y0),up=(r1-r0)/l,side=-(y1-y0)/l
    u({ink,kind},()=>{for(let i=0;i<n;i++){
      const q=[spot(i,r0,y0),spot(i+1,r0,y0),spot(i+1,r1,y1),spot(i,r1,y1)],m=[i,i+1,i+1,i].map(e=>{const [x,z]=out(0,e*360/n);return [x*side,up,z*side]}),w=Math.max(r0,r1)*2*Math.PI/n,t=kind===PAVING?q.map(p=>[p[0]*.6,p[2]*.6]):[[i*w*.5,y0*.5],[(i+1)*w*.5,y0*.5],[(i+1)*w*.5,y1*.5+(y0===y1?r1*.5:0)],[i*w*.5,y1*.5+(y0===y1?r1*.5:0)]]
      if(r0>.01)k.tri(q[0],q[1],q[2],[t[0],t[1],t[2]],[m[0],m[1],m[2]]);if(r1>.01)k.tri(q[0],q[2],q[3],[t[0],t[2],t[3]],[m[0],m[2],m[3]])
    }})
  }))
  const core=(ink,kind,draw)=>u({ink,kind,part:'core',loose:true},draw),ring=(steps,m=64)=>{for(let i=0;i<m;i++){const q=[i,i+1].map(e=>steps.map(([r,y])=>{const a=e*2*Math.PI/m,[x,z]=L(Math.sin(a)*r,-Math.cos(a)*r);return [x,y,z]}));for(let j=0;j<steps.length-1;j++)k.quad(q[0][j],q[1][j],q[1][j+1],q[0][j+1])}}
  // Crypt: a floor in black and white, and eight masks with sixteen guards.
  const flat=(a,r,y)=>{const [x,z]=L(Math.sin(a)*r,-Math.cos(a)*r);return [x,y,z]},zig=(r,i)=>r+(i%2?.75:-.35)
  core('#23262b',PLAIN,()=>{for(const [r0,r1] of [[1.1,2.2],[3.6,4.5],[6,6.8]])for(let i=0;i<16;i++){const a=i*Math.PI/8,b=a+Math.PI/8,s=r0>1.2?1:.4;k.quad(flat(a,r0+(zig(0,i))*s,21.99),flat(a,r1+zig(0,i)*s,21.99),flat(b,r1+zig(0,i+1)*s,21.99),flat(b,r0+zig(0,i+1)*s,21.99))}})
  const inward=b=>out(0,b+180)
  u(story(['Crypt','Krypta'],['The symbolic grave of the fallen. Eight pillars have the shape of masks of dying warriors, and before each two guards with bowed heads keep watch.','Das symbolische Grab der Gefallenen. Acht Pfeiler haben die Form von Masken sterbender Krieger, und vor jedem halten zwei Wächter mit gesenktem Haupt die Totenwache.']),()=>core(PALE,PLAIN,()=>{for(let i=0;i<8;i++){const b=22.5+i*45,[x,z]=L(Math.sin(b/57.2958)*9.7,-Math.cos(b/57.2958)*9.7);stand(k,mask,[x,21.95,z],inward(b),{size:.965})}}))
  // Hall of Fame: balustrade, four windows and four giants.
  core(PALE,PLAIN,()=>ring([[8.9,28.2],[8.8,28.9],[8.95,29.3],[9.4,29.35],[9.6,29],[9.6,28.4]]))
  for(let q=0;q<4;q++){
    const on=(w,y,r=13)=>{const a=w/13+q*Math.PI/2,[x,z]=L(Math.sin(a)*r,-Math.cos(a)*r);return [x,y,z]},R=5.4,sill=34.3,top=w=>sill+Math.sqrt(Math.max(0,R*R-w*w)),m=24
    core('#fff3cf',PLAIN,()=>{for(let i=0;i<m;i++){const a=-R+2*R*i/m,b=a+2*R/m;k.quad(on(b,sill,12.98),on(a,sill,12.98),on(a,top(a),12.98),on(b,top(b),12.98))}})
    core(GREY,PLAIN,()=>{
      for(const [r,d] of [[R+.05,12.75],[R+.75,12.45],[R+1.45,12.15]])for(let i=0;i<20;i++){const c=(t,e,g)=>on(-Math.cos(t)*e,sill+Math.sin(t)*e,g),s=Math.PI*i/20,t=Math.PI*(i+1)/20;k.quad(c(s,r,d),c(s,r+.72,d),c(t,r+.72,d),c(t,r,d));k.quad(c(t,r,d),c(t,r,d+.4),c(s,r,d+.4),c(s,r,d))}
      for(const w of [-4.1,-3.4,-.95,0,.95,3.4,4.1])k.beam(on(w,sill,12.8),on(w,top(w),12.8),.24,.3)
    })
    // Two pillars with small figures one above the other.
    core(PALE,PLAIN,()=>{for(const w of [-2.2,2.2]){for(let y=28.4;y<top(w)-.6;y+=1.15){k.beam(on(w,y,12.55),on(w,y+.95,12.55),.62);k.beam(on(w,y+.95,12.5),on(w,y+1.15,12.5),.82)}}})
    core('#3a332d',PLAIN,()=>{for(const w of [-4,4]){k.quad(on(w+.9,28.42,12.95),on(w-.9,28.42,12.95),on(w-.9,31.3,12.95),on(w+.9,31.3,12.95))}})
  }
  const who=[[['Strength of the people','Volkskraft'],['A mother feeds two children, for the strength of the people. The four seated figures in the Hall of Fame are nearly 10 metres high.','Eine Mutter nährt zwei Kinder, als Bild der Volkskraft. Die vier Sitzfiguren der Ruhmeshalle sind fast 10 Meter hoch.']],[['Readiness for sacrifice','Opferbereitschaft'],['Two figures hold each other, for the readiness to give one\'s life for others.','Zwei Gestalten halten einander, als Bild der Bereitschaft, sein Leben für andere zu geben.']],[['Bravery','Tapferkeit'],['A strong man sits upright with his hands on his knees, for bravery.','Ein starker Mann sitzt aufrecht, die Hände auf den Knien, als Bild der Tapferkeit.']],[['Strength of faith','Glaubensstärke'],['A man lays his hand on his breast, for the strength of faith.','Ein Mann legt die Hand auf die Brust, als Bild der Glaubensstärke.']]]
  who.forEach(([name,text],i)=>u(story(name,text),()=>core(PALE,PLAIN,()=>{const b=45+i*90,[x,z]=L(Math.sin(b/57.2958)*11.4,-Math.cos(b/57.2958)*11.4);stand(k,virtues[i],[x,28.4,z],inward(b),{size:.94,deep:.72})})))
  // The gallery for singers, and 324 riders in the dome.
  core(PALE,PLAIN,()=>ring([[9.7,46.7],[9.6,47.9],[9.95,48],[10.05,46.8]]))
  const horse=[[-.42,0],[-.34,0],[-.32,.3],[-.2,.42],[.08,.4],[.2,.12],[.34,.2],[.28,.4],[.34,.55],[.42,.8],[.56,.7],[.6,.78],[.44,1],[.3,.92],[.2,.7],[.12,.72],[.16,1.05],[.08,1.2],[.03,1.36],[-.07,1.34],[-.06,1.2],[-.16,1.08],[-.14,.72],[-.36,.68],[-.5,.42],[-.52,.2],[-.44,.4]]
  const faces=ShapeUtils.triangulateShape(horse.map(q=>new Vector2(...q)),[]),rider=place=>{for(const t of faces)k.tri(...t.map(i=>place(...horse[i])),t.map(i=>horse[i]))}
  u(story(['Dome of the riders','Reiterkuppel'],['Inside the dome 324 riders in eleven rows come home from the war, almost life-size. The dome is known for its echo, and choirs sing on the gallery below it.','Im Innern der Kuppel kehren 324 Reiter in elf Reihen aus dem Krieg heim, fast lebensgroß. Die Kuppel ist für ihren Nachhall bekannt, und auf der Galerie darunter singen Chöre.']),()=>{
    ;[36,36,34,33,32,31,29,27,25,22,19].forEach((many,j)=>{
      const y0=rows[j]+.2,y1=rows[j+1],r0=dome(rows[j]),r1=dome(y1),s=Math.min(1.25,2*Math.PI*r1/many*.86),R=y=>r0+(r1-r0)*(y-rows[j])/(y1-rows[j])
      core('#c3b8a4',PLAIN,()=>{ring([[r0+.02,rows[j]-.02],[r0-.16,rows[j]+.02],[r0-.16,rows[j]+.1],[r0+.02,rows[j]+.14]],48);for(let i=0;i<many;i++){const a=(i+(j%2)/2)/many*2*Math.PI;rider((w,h)=>{const y=y0+h*s,r=R(y)-.09,b=a-w*s/r,[x,z]=L(Math.sin(b)*r,-Math.cos(b)*r);return [x,y,z]})}})
    })
    core('#ffffff',PLAIN,()=>{for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/6,y0=rows[5]+.3,y1=rows[7]+.4,q=(s,y)=>{const r=dome(y)-.14,b=a+s*.32/r,[x,z]=L(Math.sin(b)*r,-Math.cos(b)*r);return [x,y,z]},m=(y0+y1)/2;for(const [c,d] of [[y0,m],[m,y1]])k.quad(q(1,c),q(-1,c),q(-1,d),q(1,d))}})
  })
}

export const castle=surveyed({
  id:'voelkerschlachtdenkmal',name:['Monument to the Battle of the Nations','Völkerschlachtdenkmal'],place:['Germany','Deutschland'],spot:[12.41325,51.31236],zero:140,survey:240,reach:240,office:'sn',sun:[268,40],
  look:{loose:true,wall:['#d9d2c4'],roof:null,windows:null,eaves:.3,chimneys:false,without:box(-75,-90,75,60)},
  more,level:[[box(-28,-28,28,28),18],[box(-28.5,-43,28.5,-27),4],[box(-56.3,-62,56.3,-36),4],[box(-26,-71.5,26,-60),1],[box(-41,-240,41,-72.6),(x,z,n)=>n<1.05?.75:n]],
  clear:(x,z)=>{const a=x-CX,b=z-CZ,u=a*C+b*S,v=b*C-a*S;return Math.abs(u)<56&&v>-262&&v<48},
  woods:[260,.12],home:[[2,40,2],318,7,235],mini:{view:[[0,38,0],325,16,300],foot:3},table:[-14,-10,92,318],
  cuts:[[['Halls one above the other','Hallen übereinander'],[-.6458,.7635],.2,[[0,51,0],220,5,128]],[['Crypt and Hall of Fame','Krypta und Ruhmeshalle'],[-.7635,-.6458],-3.99,[[0,32,0],310,6,44]],[['Dome of the riders','Reiterkuppel'],[-.7635,-.6458],-3.95,[[0,69,0],310,-3,42]]],
  stages:[[2025,['Today','Heute'],['The monument as it was dedicated in 1913, after the restoration of 2003 to 2013.','Das Denkmal, wie es 1913 eingeweiht wurde, nach der Sanierung von 2003 bis 2013.']]],
  sights:[[['Across the basin','Über das Becken'],[0,36,0],311,1,232],[['Battle relief and Michael','Schlachtrelief und Michael'],[-10,14,-8],311,5,64],[['Archangel Michael','Erzengel Michael'],[-25,15.5,-21],304,1,17],[['Barbarossa at the stairs','Barbarossa an der Treppe'],[-15.5,11.5,-42.5],302,4,19],[['Doors and stairs','Türen und Treppen'],[-14,29,-12],318,18,46],[['Great arch','Großer Bogen'],[0,43,0],296,3,74],[['Guardians of freedom','Freiheitswächter'],[0,71,0],290,-2,48],[['Viewing platform','Aussichtsplattform'],[0,86,0],330,30,46],[['From the park behind','Vom Park dahinter'],[0,38,0],172,10,170]],
  about:['Walls, stairs, relief, figures and halls are drawn by hand after photographs. Outlines and heights follow the official 3D survey and the surface model of today. The figures are simplified, above all the scenes of the relief. The plan and heights of the halls inside are partly estimated from photographs and printed measures. Trees follow the survey, the houses nearby have no windows.','Mauern, Treppen, Relief, Figuren und Hallen sind nach Fotografien von Hand gezeichnet. Umrisse und Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell von heute. Die Figuren sind vereinfacht, vor allem die Szenen des Reliefs. Grundriss und Höhen der Hallen im Innern sind zum Teil nach Fotografien und gedruckten Maßen geschätzt. Die Bäume folgen der Vermessung, die Häuser der Umgebung haben keine Fenster.'],
  story:[['From 16 to 19 October 1813 the armies of Austria, Prussia, Russia and Sweden defeated Napoleon at Leipzig. A year later the writer Ernst Moritz Arndt called for a great monument on the battlefield. Nothing came of it for eighty years. In 1894 the Leipzig architect Clemens Thieme founded an association that collected donations and ran a lottery.','Vom 16. bis 19. Oktober 1813 schlugen die Heere Österreichs, Preußens, Russlands und Schwedens Napoleon bei Leipzig. Ein Jahr später forderte der Schriftsteller Ernst Moritz Arndt ein großes Denkmal auf dem Schlachtfeld. Achtzig Jahre lang wurde nichts daraus. 1894 gründete der Leipziger Architekt Clemens Thieme einen Verein, der Spenden sammelte und eine Lotterie veranstaltete.'],
    ['Bruno Schmitz designed the building, and ground was broken on 18 October 1898. Christian Behrens began the sculptures; after his death in 1905 Franz Metzner made the guardians and the giants inside. On 18 October 1913, a hundred years after the battle, Emperor William II and King Frederick Augustus III of Saxony attended the dedication.','Bruno Schmitz entwarf den Bau, der erste Spatenstich war am 18. Oktober 1898. Christian Behrens begann die Skulpturen; nach seinem Tod 1905 schuf Franz Metzner die Wächter und die Riesen im Innern. Am 18. Oktober 1913, hundert Jahre nach der Schlacht, nahmen Kaiser Wilhelm II. und König Friedrich August III. von Sachsen an der Einweihung teil.'],
    ['Every regime since has used the monument for its own ends: the German Empire, the National Socialists and the GDR. In April 1945 German troops made it their last stand in Leipzig, and American shells damaged it. Today it is a memorial for peace, with the museum Forum 1813 beside it.','Jede Zeit nutzte das Denkmal seither für sich: das Kaiserreich, die Nationalsozialisten und die DDR. Im April 1945 verschanzten sich hier die letzten deutschen Truppen in Leipzig, und amerikanische Granaten beschädigten es. Heute ist es ein Mahnmal für den Frieden, daneben liegt das Museum Forum 1813.']],
  sources:[['Bildlexikon Leipzig: Völkerschlachtdenkmal','https://bildlexikon-leipzig.de/leipziger-denkmale/voelkerschlachtdenkmal-in-leipzig/'],['City of Leipzig: Monument to the Battle of the Nations','https://english.leipzig.de/leisure-culture-and-tourism/tourism/leipzigs-tourist-attractions/monument-to-the-battle-of-the-nations'],['Leipziger Zeitung: Entstehung des Völkerschlachtdenkmals','https://www.l-iz.de/bildung/zeitreise/2024/10/zum-18-oktober-einiges-ueber-die-entstehung-des-voelkerschlachtdenkmals-606180'],['Planet Wissen: Die Völkerschlacht bei Leipzig','https://www.planet-wissen.de/kultur/ostdeutschland/leipzig/pwiedievoelkerschlachtbeileipzig100.html'],['JH-Reisen: Fotografien des Denkmals','https://jh-reisen.de/Fotos/Deutschland/D%20-%20Schlachtfelder/1813-10-16%20-%20Voelkerschlacht%20bei%20Leipzig/Voelkerschlachtsdenkmal.htm']],
  themes:[['N',['Napoleonic Europe','Europa unter Napoleon']],['A',['Germany','Deutschland']]]
})
