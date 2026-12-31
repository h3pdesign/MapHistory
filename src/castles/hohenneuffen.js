import {builder,strip} from './upper.js'
import {beside,masonry,mix,on,round} from './ruin.js'
import {front,spot} from './timber.js'
import {pave,surveyed} from './survey.js'
import {apartFrom,CLOTH,COBBLE,PLAIN,PLASTER,ROCK,RUBBLE,TURF,within} from './kit.js'

// Drawn by hand after photographs. Outlines and heights of every wall were read in the elevation models and the aerial picture of
// Baden-Württemberg. Places are [x, z] in metres to the east and south of the fortress's middle, level 0 is 743 m above the sea, a little below the eastern lawn.
const STONE=['#cfc6b3','#c3b9a5','#d9d1c0','#b7ad9a','#c9bb9f'],GREY=['#b9b3a6','#aaa599','#c6c0b2','#a09b8f','#bdb39f'],PALE='#ddd5c4',CORE='#bdb3a0',ROCKS='#bfb29b',GRAVEL='#cbbfa9',GRASS='#738543',TILES='#824d42',SLAB='#a9a79f'
// Outer edge of the fortress on its rock, against the clock from the south-western corner.
const HULL=[[-50,14.6],[-46,23],[-43.6,32.8],[-37,36],[-27,45.4],[-17,44.9],[-11.4,48.6],[5.5,49.5],[10,55.6],[17,58.4],[24.6,55],[27.4,49.6],[36.5,41.5],[44,36.5],[50,31.8],[53,27],[52.6,24],[49.5,22.8],[40,16.5],[31,11.5],[26,8],[20.4,-12.2],[26,-15.2],[29,-22.6],[26,-30.4],[18.4,-33.4],[11,-30.6],[7.6,-24.4],[0,-23.6],[-26.6,-21.9],[-26.6,-25.4],[-32,-31.2],[-39.6,-30.9],[-46.6,-25.6],[-48.4,-20],[-49.8,-5],[-50.6,1]]
const WARD=[[36,-47],[30,-50],[-17,-51],[-25,-50],[-32,-44.6],[-39,-32],[-27,-26],[-3,-27],[4,-33],[16,-38],[25,-37],[37,-31],[42,-22],[46,-16],[52,-25],[45,-36]],LAWN=[[47,-15],[56.6,-20.4],[66.6,-3.8],[63,1],[55,9.6],[44,5],[34,-6],[31,-16],[38,-20]]
const TRACK=[[72,14],[66,4],[60,12],[58.4,22],[57,33],[48,44],[36,54],[24,62],[12,67.6],[0,68],[-10,67],[-20,64],[-30,59],[-40,51.4],[-48,43],[-52.6,33],[-55.4,22],[-57.6,10],[-55.6,-8],[-52.8,-22],[-47.6,-34],[-38.6,-46.6],[-28.6,-56],[-21,-59],[0,-57.6],[30,-57.4],[40,-54],[46.6,-42],[57,-28]]
const RAMP=[[47.4,-14.6,-28.2],[43,-19.4,-27.3],[38.6,-26,-26],[33.6,-31.4,-24.6],[26,-34.9,-23.2],[17,-35.7,-21.2],[9.6,-33.2,-19.6],[4.4,-29,-18.7],[-.6,-25.8,-17.4]]
const TREES=[[-24.6,20,12,-3.1],[-24,29,13,-3.1],[-8,17.4,10,-3.1],[-6,32.4,14,-3.1],[-13.4,36,11,-3.1],[4.4,37.6,12,-.4],[-1,4,11,-4],[1,-14.4,14,-7.7],[17.6,-26,11,-5.6],[20.4,-20,10,-5.6]]
const path=(line,w)=>[...beside(line,w/2),...beside(line,-w/2).reverse()]

function more(k,ground,p,data){
  const B=builder(k,ground,{stone:PALE,trim:'#d8cfbd',roof:TILES,white:'#cfc5b3',bar:'#e9e6de'}),{u,item,loose,block,F}=B
  const {run:lay,flags,grass,stairs,rail,cliff,mould}=masonry(k,ground,B,{red:STONE,mix:STONE,pale:PALE,core:CORE,rocks:ROCKS,flag:GRAVEL,turf:GRASS})
  const run=(l,o)=>lay(l,{high:.44,wide:.92,out:.05,reach:(o.thick||1)+.5,...o}),dark='dark'
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!(x>-74&&x<78&&z>-76&&z<82))
  pave(data,path(TRACK,2.6))
  const plan=(ring,y,ink=GRAVEL,kind=PLASTER)=>u({ink,kind},()=>k.lid(ring,y))
  /** A strip of road along [[x, z, y]] ... */
  const way=(line,w,ink=GRAVEL,kind=PLASTER)=>{const a=beside(line,w/2),b=beside(line,-w/2),q=([x,z],i)=>[x,line[i][2],z];u({ink,kind},()=>{for(let i=1;i<line.length;i++)k.quad(q(a[i-1],i-1),q(a[i],i),q(b[i],i),q(b[i-1],i-1))})}
  /** Ground of rock between the foot of one cliff and the rim of the next. */
  const shelf=(rim,inner,ink=ROCKS)=>u({ink,kind:ROCK},()=>{for(let i=1;i<rim.length;i++){const q=([x,z,y])=>[x,y,z];k.quad(q(rim[i-1]),q(rim[i]),q(inner[i]),q(inner[i-1]))}})
  const fence=line=>rail(line,1.1)

  item(['Shield wall and inner castle','Schildmauer und Kernburg'],['The oldest part, from the 12th century. A wall more than three metres thick covered the houses against the side where the mountain joins the ridge of the Swabian Jura.','Der älteste Teil aus dem 12. Jahrhundert. Eine über drei Meter dicke Mauer deckte die Wohnbauten gegen die Seite, auf der der Berg mit der Schwäbischen Alb zusammenhängt.'],()=>{
    // The thick wall to the east with a wall walk behind its parapet.
    run([[14.7,39.1,8.9],[14.8,34.6,8.3],[14.85,33,6.4],[14.85,31,5.9],[14.8,27,6.2],[12.6,21.6,6.4],[11.4,18.8,7],[10.6,17,6.1],[8.1,11.6,5.6]],{thick:.8,foot:-3.6,base:[1,4.9],rag:.12,ops:[[14.85,29.6,2.4,.5,.9,'rect',dark],[13.2,23.2,3,.4,.8,'rect',dark],[10,15.6,2.6,.4,.8,'rect',dark]]})
    run([[5,12.8,5],[8.4,20.4,5.1],[11.3,27.6,5.1],[11.2,37.4,5.2]],{thick:.7,foot:-4,base:[-3,false],rag:.05,ops:[[6.8,16.8,-3,1,1.9,'segment',dark],[11.25,33,-.3,.9,1.8,'segment',dark]]})
    flags([[5.4,12.9],[7.9,12],[14.1,27.2],[14,38.6],[11.2,37.4],[11.3,27.6]],5,'#b9ae99',COBBLE)
    // Passage between the lawn and the courts.
    run([[8.1,11.6,4.7],[7.2,9,4.7],[4,9.9,4.6]],{thick:.8,foot:-8,base:[(x,z)=>z<9.9?-5:1,-4],rag:.1});run([[4,9.9,4.6],[5,12.8,4.7]],{thick:.7,foot:-6,base:[-4,-4],rag:.1,ops:[[4.5,11.3,-3.6,1.2,2.1,'segment',dark]]});grass([[4.2,10],[7.3,9.2],[8,11.6],[5.2,12.7]],4.4)
    run([[12.4,8,2.3],[8.2,9.7,2.4]].reverse(),{thick:.7,foot:-1,base:[1,false],rag:.1,ops:[[10,8.9,1,1.1,1.25,'round',dark]]})
    // The corner in the south-east, the highest of all, with the flag.
    run([[2.7,46.6,6.6],[7.4,44.1,6.9],[8.8,43.2,8.8],[14.7,39.1,8.9]],{thick:1.1,foot:-4,base:[-2,-3],rag:.1,ops:[[11.6,41.4,5.4,.7,1.2,'rect']]});run([[4,43.6,8],[11.2,37.4,8.4]].reverse(),{thick:.7,foot:-4,base:[false,-3],rag:.15});flags([[4.4,43.6],[7.8,43.3],[14,38.8],[13.6,37.2],[11.3,37.2]],7.6,'#b9ae99',COBBLE);B.flags(12.6,39,7.6,8,['#23211f','#f0c22e'],250,2.4,1.6)
    // Round the south: broken walls on the rock.
    run([[-32,37.8,.6],[-30.6,39.2,2.2],[-29,40.9,3.5],[-28,42.1,5.7],[-26.4,43.9,5],[-22,43.6,4.6],[-20,43.4,5.5],[-17.6,43.3,6.7],[-14.6,43.9,7.2],[-10.8,47.1,7],[-9.4,47.3,7.2],[-1.4,47.5,6.6],[2.7,46.6,6.6]],{thick:1.1,foot:-4,base:[-2,-3],rag:.25,ops:[[-4.6,47.45,.6,1.7,1.9,'segment'],[-27,43.2,1.6,.7,.8,'rect'],[-23.6,43.7,.8,.7,.8,'rect'],[-12.6,45.6,3,.5,.8,'rect',dark]]})
    loose(TILES,PLAIN,()=>{const l=[[-10.6,47.1],[-1.4,47.5],[2.7,46.6],[7.2,44.2]];for(let i=1;i<l.length;i++){const f=F(l[i-1],l[i]);k.quad(spot(f,0,.22,5.2),spot(f,f.long,.22,5.2),spot(f,f.long,-.02,5.55),spot(f,0,-.02,5.55));block(f,0,f.long,5.05,5.2,.22,-.02)}})
    // Upper court.
    plan([[-29,14.2],[-5,10.6],[5,12.8],[11.3,27.6],[11.2,37.4],[4,43.6],[-1.5,46.4],[-10.4,46],[-14,42.8],[-17.5,42.2],[-25.8,42.8],[-28.6,39],[-30.8,29],[-31,25.2],[-26.2,23.4]],-3.1);grass([[.3,30],[10.6,28],[10.6,37],[5.4,41.4],[.5,32.3]],-.4);run([[.2,28.9,.1],[.1,32.3,.1],[5.3,42,.1]],{thick:.5,foot:-4,base:[-3.1,-.4],rag:.1});run([[11.2,28,.1],[.2,28.9,.1]],{thick:.5,foot:-4,base:[-3.1,-.4],rag:.1});stairs([-1.6,30.6],[.3,30.6],1.4,-3.1,-.4,1)
    grass([[-28,38.4],[-28,35],[-21,34],[-15,37.6],[-15,41.6],[-25.6,42.4]],-3.04)
    // Kiosk.
    B.house([[4.7,25.9],[9.7,24.2],[6.6,16.8],[1.7,18.7]],-.6,[[3.1,22.2],[8.3,20.4],.9],{gables:{1:'plain',3:'plain'},ink:'#a08468',y0:-4,over:.3,roofInk:'#7f6a5a',ops:{3:f=>B.pane(f,3.6,-2.2,3.6,1.2,{bars:[3,1]})}})
  })

  item(['West terrace','Westterrasse'],['The rock falls away more than 25 metres here. Guests of the restaurant look over the Neuffen valley and the vineyards below the castle.','Hier fällt der Fels mehr als 25 Meter tief ab. Die Gäste der Burgschenke blicken über das Neuffener Tal und die Weinberge unter der Burg.'],()=>{
    run([[-40.9,6.3,3.4],[-43.4,9.2,3.2],[-45.6,11.7,3.1],[-46.6,12.8,2.2],[-48,14.3,1.8],[-49.1,15.4,.3]],{thick:1,foot:-10,base:[-7,-.8],rag:.15,ops:[[-43.6,9.4,.6,.7,1,'rect'],[-46.4,12.6,.2,.6,.9,'rect']]})
    run([[-49.1,15.4,.2],[-48.2,18.6,.1],[-45,22,.2],[-42.4,28.8,.4],[-43.5,29.5,.5],[-42.6,32.4,.4],[-40.7,31.8,.4],[-35.7,35.1,.5],[-32,37.8,.6]],{thick:.7,foot:-6,base:[-3,-.8],rag:.12})
    plan([[-40.8,7],[-48.4,15.6],[-47.6,18.4],[-44.4,21.8],[-41.8,28.4],[-42,31.4],[-40.4,31.2],[-31,38],[-28.6,38.8],[-31.2,28.7],[-30.4,25.2],[-32.8,25.6],[-36,15.8],[-38.8,6]],-.8,'#b8b2a6',PLASTER)
    run([[-28.4,39,.1],[-31,28.8,.1],[-29,27.4,.1]],{thick:.5,foot:-4,base:[false,-3.1],rag:.05});fence([[-28.9,38.4,-.8],[-31.2,29,-.8]])
    const sun=(x,z,w,y,h,ink)=>{loose('#8a8780',PLAIN,()=>k.cone(x,z,.07,.07,y,y+h,6));loose(ink,CLOTH,()=>{const c=[x,y+h+.75,z],q=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+a*w,y+h,z+b*w]);q.forEach((a,i)=>{k.polygon([a,q[(i+1)%4],c]);k.polygon([q[(i+1)%4],a,[x,y+h+.7,z]])})})}
    sun(-40.6,17,3,-.8,2.6,'#efece4');sun(-38.6,24,1.9,-.8,2.4,'#efece4');sun(-36.4,30.6,1.9,-.8,2.4,'#d9552f');sun(1,15.4,1.9,-3.1,2.5,'#efece4');sun(-11.4,25.2,1.8,-3.1,2.5,'#efece4');sun(-26,34.6,2,-3.1,2.5,'#8d3b41')
    loose('#8a6a4a',PLAIN,()=>{const set=(x,z,t,y)=>{const f=F([x-Math.cos(t)*.9,z-Math.sin(t)*.9],[x+Math.cos(t)*.9,z+Math.sin(t)*.9]);block(f,0,1.8,y+.68,y+.75,.36,-.36);for(const s of [-1,1])block(f,0,1.8,y+.38,y+.44,s*.62+.14,s*.62-.14);for(const c of [.2,1.5])block(f,c,c+.08,y,y+.68,.3,-.3)};for(const [x,z] of [[-44.6,13],[-42.8,11.4],[-46,16.6],[-43.8,19.6],[-41.6,23],[-40.4,26.4],[-38.8,28.8],[-34.4,33],[-32.8,35]])set(x,z,2.2,-.8);for(const [x,z] of [[-4,14.6],[-2,17],[-12,27.4],[-9.6,23.4],[-15.4,21],[-17.6,24.4],[-19,33],[-16,29.6],[2,23.8]])set(x,z,.3,-3.1)})
  })

  item(['Restaurant','Burgschenke'],['The long house between the two courts has served visitors since the ruin became a goal for outings. On 2 August 1948 politicians of the three south-western German states met here and first spoke about joining them.','Das lange Haus zwischen den beiden Höfen bewirtet Besucher, seit die Ruine Ausflugsziel ist. Am 2. August 1948 trafen sich hier Politiker der drei südwestdeutschen Länder und sprachen erstmals über ihren Zusammenschluss.'],()=>{
    const pane=(f,c,y,w,h,o)=>B.pane(f,c,y,w,h,o),shut=(f,c,y,w,h)=>loose('#7f8f7a',PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.36)-.24,c+s*(w/2+.36)+.24,y,y+h,.08,.01)})
    const fs=B.house([[-35.9,15.7],[-3.5,7],[-6,-2.4],[-38.6,5.9]],[.9,.9,1.8,1.8],[[-37.3,10.5],[-4.7,1.8],5.7],{gables:{1:'plain',3:'plain'},ink:'#cdc3b0',kind:RUBBLE,y0:-10,over:.4,ops:{
      0:f=>[7,9.4,11.8,14.2,16.6].flatMap(c=>pane(f,c,-2,1.5,1.9)).concat(pane(f,19.6,-3,1.3,2.3)),
      1:f=>[...pane(f,5,2.2,.9,1.1),...pane(f,2.6,-1.4,1,1.4)],
      2:f=>[17.4,19.9,22.4,24.9].flatMap(c=>pane(f,c,-1.1,.95,1.5)).concat(pane(f,28.8,-1.1,1.6,1.3,{bars:[2,2]})),
      3:f=>[...pane(f,5.2,2.4,.7,.8),...pane(f,7.4,-.4,.9,1.3)]}})
    shut(fs[2],28.8,-1.1,1.6,1.3)
    // Timber gallery on the side of the lower court under a lengthened roof.
    const g=fs[2],a=3.6,b=14.4;u({ink:TILES,kind:PLAIN},()=>{for(const s of [0,.1])k.quad(...(s?[1,0,3,2]:[0,1,2,3]).map(i=>[spot(g,a-.3,2.5,.2-s),spot(g,b+.3,2.5,.2-s),spot(g,b+.3,.3,1.95-s),spot(g,a-.3,.3,1.95-s)][i]))})
    loose('#4a3629',PLAIN,()=>{block(g,a,b,-3.1,-2.85,2,0);block(g,a,b,-2.85,-2,2,1.92);for(let c=a;c<=b+.01;c+=1.8){block(g,c-.08,c+.08,-3.1,.35,2.02,1.86);k.beam(spot(g,c,1.8,-3.05),spot(g,c,.05,-4.5),.16)}block(g,a,b,.2,.4,2.05,1.86);for(const c of [a,b])block(g,c-.05,c+.05,-3,.6,1.9,0)});loose('#39434a',PLAIN,()=>block(g,a+.05,b-.05,-2,.25,1.88,1.8))
    // Glass roof towards the upper court.
    const s=fs[0];u({ink:'#8fa3a8',kind:PLAIN},()=>{for(const d of [0,.06])k.quad(...(d?[1,0,3,2]:[0,1,2,3]).map(i=>[spot(s,8,3.6,-.2-d),spot(s,31,3.6,-.2-d),spot(s,31,0,.6-d),spot(s,8,0,.6-d)][i]))});loose('#6d5a49',PLAIN,()=>{for(let c=8;c<=31.1;c+=2.875){block(s,c-.06,c+.06,-3.1,-.25,3.6,3.48);k.beam(spot(s,c,3.6,-.3),spot(s,c,.02,.5),.09)}})
    // Dormer, skylight and chimney.
    const n=(c,y)=>spot(g,c,-(y-1.8)/3.9*4.3,y);loose('#7f4138',PLAIN,()=>{const d=F(g.at(16,-1.6),g.at(17.8,-1.6));block(d,0,1.8,2.9,4.6,.1,-2.4)});loose('#e9e6de',PLAIN,()=>block(F(g.at(16.2,-1.6),g.at(17.6,-1.6)),0,1.4,3.4,4.3,.13,.05));loose('#3a4247',PLAIN,()=>{const q=n(11,3.2),r=n(11,4.1);k.beam([q[0],q[1]+.06,q[2]],[r[0],r[1]+.06,r[2]],.7,.08)});B.stack(-16.2,1.7,75,4,7,.9,.8,'#d8d2c6')
    // Low wing towards the terrace.
    B.house([[-32.7,25.6],[-26.1,23.4],[-29,14.2],[-35.8,16.2]],[1.2,.7,.7,1.2],[[-30.4,24.8],[-33.6,14.4],3.5],{gables:{0:'plain',2:'plain'},y0:-4,over:.3,ink:'#e4ded2',ops:{0:f=>[...pane(f,2.4,-.6,1,1.3),...pane(f,4.6,-.8,1.6,1.4)],1:f=>[2,4.4,6.8].flatMap(c=>pane(f,c,-1.8,1.3,1.6)),3:f=>[2.4,5,7.6].flatMap(c=>pane(f,c,-.5,.9,1.2))}})
    // House with a flat roof in the lower court.
    const L=[[-39.6,4.6],[-27.5,1.4],[-28.7,-6.4],[-41.1,-5.8]];L.forEach((q,i)=>{const f=F(q,L[(i+1)%4]);B.wall(f,-3,i===2?[2,4.6,7.2,9.8].flatMap(c=>pane(f,c,-8,1.1,1.5)):i===1?[...pane(f,2,-8.6,1.1,2.1),...pane(f,5,-7,1.6,1.4)]:[],{ink:'#c9c2b4',kind:PLASTER,y0:-13})});plan(L,-3.1,'#8d7a58',TURF);loose('#7d7a74',PLAIN,()=>L.forEach((q,i)=>{const f=F(q,L[(i+1)%4]);block(f,0,f.long,-3.35,-2.75,.12,-.3)}))
  })

  item(['Lower court','Unterer Hof'],['Barracks, a smithy and stables once stood here. Of the walls towards the north only the windows and broken battlements are left.','Hier standen einst Kaserne, Schmiede und Ställe. Von den Mauern nach Norden blieben die Fenster und zerbrochene Zinnen.'],()=>{
    // North wall between the great tower and the Black Gate.
    const A=[7.4,-22.9],Z=[-43.8,-18.5],at=x=>[x,-22.9+(7.4-x)/51.2*4.4],line=[];for(const [a,b,y] of [[7.4,1.4,-4.5],[1.4,-.4,-5.4],[-.4,-3,-4.2],[-3,-3.9,-5.4],[-3.9,-7.6,-4.2],[-7.6,-8.5,-5.4],[-8.5,-11.6,-4],[-11.6,-12.5,-5.4],[-12.5,-14.6,-4.3],[-14.6,-17.9,-5.5],[-17.9,-20.4,-4.2],[-20.4,-21.6,-5.4],[-21.6,-24.4,-4],[-24.4,-25.2,-5.4],[-25.2,-27.4,-5.2],[-27.4,-30.6,-3.9],[-30.6,-32,-4.7],[-32,-39.6,-3.9],[-39.6,-41,-4.8],[-41,-43.8,-3.3]])line.push([...at(a-.05),y],[...at(b+.05),y])
    const win=[[-2,-7.3],[-7.4,-7.3],[-11.4,-7.2],[-15.4,-7.2],[-19,-7.2],[-23.6,-7.4],[-26.2,-7.2]].map(([x,y])=>[...at(x),y,.75,.95,'rect'])
    run(line,{thick:1.5,foot:-18,base:[(x)=>x>-26?-16.4+(-x)*.08:-12.4,(x)=>x>-28?-8.6:-11.6],rag:.16,step:.8,inks:GREY,high:.4,wide:.8,ops:[...win,[...at(-2.4),-10.8,.9,1.1,'rect',dark],[...at(-9.2),-10.6,.7,1,'rect',dark],[...at(-17.6),-11,.6,.7,'rect',dark],[...at(-24.6),-10.4,.7,.9,'rect',dark],[...at(-34.6),-7.4,1.3,1.5,'segment'],[...at(-31),-9.2,.7,.9,'rect'],[...at(-40.2),-12,2.5,3.1,'segment']]})
    // West wall with its empty windows.
    run([[-43.8,-18.5,-3.4],[-43.7,-15.6,-3.3],[-43.6,-13,-2.9],[-43.55,-11.6,-2.6],[-43.5,-10,-3.4],[-43.4,-8.6,-4.4],[-43.3,-6.8,-4.5],[-43.25,-6,-2.7],[-43.2,-4.4,-1.9],[-43.1,-3.4,-4.2],[-42.9,-2,-3],[-42.4,1,-1.4],[-41.6,4.6,-1],[-40.9,6.3,3.3]],{thick:1.4,foot:-15,base:[(x,z)=>z<-5?-11.8:-9,(x,z)=>-11.4],rag:.3,step:.7,ops:[[-43.7,-16,-6.4,.9,1.6,'segment'],[-43.6,-12.9,-6.3,1,1.7,'segment'],[-43.4,-9.4,-6.6,.8,1.1,'rect'],[-43.2,-4.9,-5.2,.8,1.3,'segment'],[-42.7,-1,-4.8,.7,1,'rect',dark],[-42,2.8,-4,.8,1.2,'segment',dark],[-43.5,-10.4,-10.2,.8,1.1,'rect',dark]]})
    // What is left of the barracks, and the way that bends up into the court.
    run([[-28.4,-18.2,-5],[-28.2,-16.4,-4.2],[-28,-14,-3.7],[-27.8,-12.4,-5.2],[-27.5,-9.7,-6.6]].reverse(),{thick:1,foot:-13,base:[-8.6,-10],rag:.4,step:.6,ops:[[-28.1,-14.6,-7,1.1,1.4,'segment']]})
    run([[-31.2,-14.8,-8.8],[-34.6,-14.6,-8.9],[-36.4,-13.6,-8.9],[-35.4,-12.4,-8.9],[-32.6,-11.2,-8.9],[-27.6,-9.3,-8.2],[-21.4,-7.8,-7.6]],{thick:.6,foot:-13,base:[-11.6,false],rag:.06});grass([[-31.2,-15.1],[-28.4,-15.2],[-27.8,-9.6],[-32.6,-11.6],[-35.2,-12.8],[-35.8,-13.6]].reverse(),-9);stairs([-26.6,-12],[-23,-11],1.2,-8.8,-8.4,1)
    plan([[-42.2,-17.2],[-42,-5],[-41,-5.8],[-28.6,-6.4],[-28,-9.6],[-28.6,-18.2]],x=>-11.8+(x+42.2)*.17,'#b5aea2',PLASTER)
    plan([[-28.6,-18.2],[-28.6,-6.4],[-27.5,2.8],[-6,-2.4],[0,-4.7],[5.9,-4.7],[6,-12.4],[7,-21]],x=>-9.3+(x+28.6)*.05)
    const up=(x,z)=>z<-2?-8+x*.03:-7.4+(z+4.7)*.23;plan([[-6,-2.4],[-3.5,7],[6.5,9.4],[11,7.6],[5.9,-4.7],[0,-4.7]],up);plan([[-3.5,7],[-5,10.7],[5,12.8],[6.5,9.4]],(x,z)=>z>10?-3.08:up(x,z));grass([[1.4,-20.4],[-4,-20],[-5,-10],[1,-7.6],[5.6,-11.6],[6.6,-20.8]],-7.4)
    fence([[-26.6,-18.2,-8.9],[-27.2,-10.2,-8.9]])
  })

  item(['Eastern lawn','Östliche Terrasse'],['Dukes of Württemberg raised this terrace for guns in front of the medieval shield wall. Today people sit here above the forest.','Herzöge von Württemberg ließen diese Terrasse für Geschütze vor der mittelalterlichen Schildmauer aufschütten. Heute sitzt man hier über dem Wald.'],()=>{
    const E=[[21.4,46.3],[41.8,33.2],[42.4,29.6],[32.7,21.1],[24,14.2],[20.6,8.4],[17.9,-6.9],[16.7,-14.4],[15.4,-22],[10.6,-22.2],[6,-12.5],[5.9,-4.7],[11.2,7.8]],y=[3,3,2.9,2.6,2.3,2,1.5,1.1,.7,.6,.5,.6,1.4]
    run(E.map((q,i)=>[...q,y[i]]),{thick:.7,foot:-10,base:[(x,z)=>x<8.5?-7.9:z<-12?-5.8:z>33?-2.2:-4.8,false],rag:.05,high:.46,ops:[[30,40.6,-1.4,.5,.6,'rect',dark]]});fence(E.slice(0,-2).map((q,i)=>[...q,y[i]]));fence([[5.9,-4.7,.5],[11.2,7.8,1.3]])
    run([[14.8,40.2,1.8],[18,42.2,2],[21.4,46.3,2.4]],{thick:.7,foot:-4,base:[-1.4,false],rag:.1,ops:[[17,41.6,-1.2,1.1,1.7,'round',dark]]})
    grass([[6.2,-12.4],[6.1,-4.7],[11.4,7.7],[17.7,-6.9],[16.4,-14.4]],(x,z)=>.35+(z+14)*.025);grass([[6.2,-12.4],[16.4,-14.4],[15.2,-21.8],[10.8,-22]],.33);grass([[17.7,-6.9],[11.4,7.7],[14.8,27],[23.6,14.6],[20.2,8.6]],(x,z)=>.55+(z+7)*.028);grass([[23.6,14.6],[14.8,27],[14.8,40],[18,42],[21.5,45.9],[41.5,33],[42,29.7],[32.4,21.3]],(x,z)=>1.15+(z-14.6)*.035)
    way([[11.4,8.6,1.02],[14.4,13.6,1.24],[17.2,21,1.5],[16.6,27,1.72],[18.4,33,1.94],[18,40.6,2.2]],1.7,'#d6cbb4',PLASTER)
    loose('#7a5f45',PLAIN,()=>{for(const [x,z] of [[10,-4],[10.8,-2],[11.4,0],[12,2]]){const q=F([x-.9,z],[x+.9,z-.4]);block(q,0,1.8,1.05,1.15,.4,-.4);for(const s of [-1,1])block(q,0,1.8,.78,.84,s*.7+.14,s*.7-.14);for(const c of [.2,1.5])block(q,c,c+.1,.3,1.05,.35,-.35)}for(let i=0;i<9;i++){const z=20+i*2.3,q=F([20.4,z],[20.6,z+1.8]);block(q,0,1.8,1.95+i*.075,2.02+i*.075,.2,-.2);for(const c of [.2,1.5])block(q,c,c+.08,1.2,1.95+i*.075,.15,-.15)}})
  })

  item(['Casemates and south-eastern tower','Kasematten und Südostturm'],['Vaulted gun rooms stand below the eastern lawn, in walls stepped down the slope to a slender round tower.','Unter der östlichen Terrasse liegen gewölbte Geschützkammern in Mauern, die zum schlanken Rundturm am Hang abgetreppt sind.'],()=>{
    const V=[[25.6,8.2,-4.2],[20.4,-12.3,-4.6]],O=[[48,23.6,-6.6],[40,16.4,-6.7],[31,11.6,-6.2],[25.6,8.2,-4.2]],M=[[46.2,27,-3.8],[33.2,17.4,-3.8],[24.6,11.4,-4.1]],f=F(O[0],O[1]),g=F(O[1],O[2])
    run(V,{thick:1.1,foot:-26,base:[-15,-4.8],rag:.12,ops:[[24.2,2.4,-7.4,.9,.9,'segment',dark],[22.2,-5.4,-7.4,.9,.9,'segment',dark]]});run(O,{thick:1.1,foot:-33,base:[(x)=>x>38?-20.5:-14,-7.3],rag:.2,ops:[...[3,7.6].map(c=>[...f.at(c),-9.6,1.7,1.5,'segment',dark,1.2]),...[2.4,6.6].map(c=>[...g.at(c),-9.4,1.6,1.4,'segment',dark,1.2])]})
    run(M,{thick:.6,foot:-9,base:[-7.4,false],rag:.12,ops:[[40,22.4,-7.2,1.1,1.8,'segment',dark]]})
    grass([[26,9],[31,12.2],[40,17.2],[47.4,24.2],[46,27],[33.2,17.4],[24.6,11.4]],-7.2);grass([[24.2,10.6],[33.2,17.4],[46.2,27],[44.6,31.6],[42.2,30],[32.6,21.2],[23.8,14.4],[20.5,8.6],[18,-7],[17,-13],[20.4,-12],[25,7]],-4.6)
    // The tower.
    const c=[50.3,26.2],R=[[49.8,31.7,-1.5],[52.4,28.2,-1.5],...round(...c,3.05,124,-52,-1.5),[45.4,27.4,-1.5]];run(R,{closed:true,thick:.6,foot:-33,base:[(x,z)=>-24,-2.1],rag:.03,share:.84,ops:[[...on(...c,3.05,60),-6.5,.5,.8,'rect',dark],[...on(...c,3.05,10),-9.5,.6,.7,'rect',dark],[...on(...c,3.05,95),-12.4,.5,.8,'rect',dark],[...on(...c,3.05,20),-4.4,.6,.7,'rect',dark]]});plan(R.map(q=>[q[0],q[1]]),-2.1,'#b9ae99',COBBLE)
    // Wall and walk in the south, up to the southern tower.
    const S=[[27.2,50,-.5],[31,45.6,-1],[36.4,41.4,-1.5],[43.8,36.4,-1.9],[49.8,31.7,-1.8]];run(S,{thick:.7,foot:-13,base:[-9.5,false],rag:.1,ops:[[40,39,-3.2,.5,.6,'rect',dark],[33.6,43.6,-3,.5,.6,'rect',dark]]});fence(S)
    way([[24.6,47.3,-1.1],[29.6,43.6,-1.5],[35.4,39.6,-2],[42.4,34.8,-2.5],[46.8,31.4,-2.6]],5.4,'#cbbfa9',PLASTER)
  })

  item(['Southern round tower','Südlicher Rundturm'],['Duke Ulrich had the medieval castle turned into a fortress from about 1543. Round towers for cannon rose from the foot of the rock to the height of the courts.','Herzog Ulrich ließ die mittelalterliche Burg ab etwa 1543 zur Festung ausbauen. Runde Geschütztürme wuchsen vom Fuß des Felsens bis auf die Höhe der Höfe.'],()=>{
    const c=[17,48.2],r=10.2,T=round(...c,r,263,98,-.5);run(T,{thick:1.2,foot:-27,base:[-21.6,-1.2],rag:.05,share:.84,ops:[[230,-5],[200,-8],[170,-5],[140,-8.5],[185,-13],[215,-14]].map(([b,y])=>[...on(...c,r,b),y,.55,.7,'rect',dark])});mould(round(...c,r+.05,263,98,0),-1.8,.24,.14);fence(round(...c,r-1.5,250,100,-1.1,16))
    run([[2.7,46.6,.3],[6.9,49.4,.2]],{thick:.9,foot:-20,base:[-15,-1.4],rag:.1});run([[27.1,49.6,-.5],[27.2,50,-.5]],{thick:.8,foot:-24,base:[-18,false],rag:.05})
    grass([[2.9,46.2],[7.6,49.4],[8.4,52],[11,55.4],[17,57.4],[22.8,55.6],[26,52],[27,49.4],[24.6,45],[21.5,46],[18,42],[14.8,40.2],[8,44.2]],-1.25);way([[5,46.8,-1.2],[9.4,47,-1.2],[13,50.6,-1.2],[18.4,50.4,-1.2],[23,47.6,-1.15]],2,'#d6cbb4',PLASTER)
  })

  item(['Great northern round tower','Großer nördlicher Rundturm'],['More than 20 metres across: every visitor walks around its foot on the way up. Trees grow inside today.','Über 20 Meter Durchmesser: Jeder Besucher geht auf dem Weg nach oben um seinen Fuß herum. Im Innern wachsen heute Bäume.'],()=>{
    const c=[18.3,-22.8],r=10.6,top=b=>b>138&&b<168?-2.7:b>262&&b<282?-3:b>6&&b<24?-3.3:-4.5
    run(round(...c,r,170,-90,top,84),{thick:1.6,foot:-28,base:[(x,z)=>x>24?-24.5:z>-18?-14:-21.4,-5.6],rag:.08,share:.86,step:.7,ops:[...[[100,-9],[60,-12],[20,-9.5],[-30,-12],[-60,-9.5],[40,-16.4]].map(([b,y])=>[...on(...c,r,b),y,.55,.75,'rect',dark]),[...on(...c,r,153),-4.4,.7,.9,'rect'],[...on(...c,r,-84),-4.8,.6,.8,'rect']]});mould(round(...c,r+.05,170,-90,0),-5.6,.24,.15)
    grass([...round(...c,r-1.5,168,-90,0,40).map(q=>[q[0],q[1]]),[9,-20],[11,-22],[15.4,-21.8],[16.6,-14.4],[17.4,-13]],-5.6);fence(round(...c,r-1.7,135,30,-5.6,16));run([[20.4,-12.3,-3],[17.2,-12.9,-1.6]].reverse(),{thick:.9,foot:-14,base:[-6,-5.6],rag:.2})
  })

  item(['Way up and Black Gate','Auffahrt und Schwarzes Tor'],['The road leaves a tunnel under the outer works, bends around the great round tower and crosses a bridge to a second tower. There the Black Gate opens into the lower court.','Die Straße kommt aus einem Tunnel unter den Vorwerken, umrundet den großen Rundturm und führt über eine Brücke zu einem zweiten Turm. Dort öffnet sich das Schwarze Tor in den unteren Hof.'],()=>{
    way(RAMP,5.2,SLAB)
    const W=[[37,-31.3,-24.4],[33,-33.2,-23.6],[24,-37.3,-21.8],[20,-37.9,-21],[16.4,-37.8,-20.2],[13,-37.2,-19.8],[10,-35.7,-19.2],[4.6,-32.1,-17.9]];run(W,{thick:.7,foot:-33,base:[false,false],rag:.02,ink:'#bfb9ab'});run([[4.6,-32.1,-17.9],[-1.5,-27.9,-16.6],[-1.2,-22.6,-16.4]],{thick:.6,foot:-30,base:[-21,false],rag:.02,inks:GREY})
    run([[4.3,-33.4,-20.9],[-2.8,-31.5,-20.9],[-1.6,-27.6,-20.9]],{thick:.7,foot:-33,base:[-27.6,false],rag:.03,inks:GREY,ink:'#a39f94'});grass([[4.4,-32.3],[4,-33.2],[-2.5,-31.3],[-1.5,-27.9]].reverse(),-21.3)
    // Concrete bridge over the ditch.
    const a=[-1.2,-25.2],b=[-26.8,-23],y=t=>mix(-17.5,-12.6,t),f=F(a,b);u({ink:SLAB,kind:PLASTER},()=>k.quad(spot(f,0,-1.7,y(0)),spot(f,0,1.7,y(0)),spot(f,f.long,1.7,y(1)),spot(f,f.long,-1.7,y(1))));u({ink:'#a8a396',kind:PLASTER},()=>{for(const s of [-1,1]){const o=s*1.7,i=s*1.95,q=(t,e,d)=>spot(f,f.long*t,e,y(t)+d),Q=(...v)=>k.quad(...(s>0?v:v.reverse()));Q(q(0,i,-1.3),q(1,i,-1.3),q(1,i,1),q(0,i,1));Q(q(1,o,0),q(0,o,0),q(0,o,1),q(1,o,1));Q(q(0,i,1),q(1,i,1),q(1,o,1),q(0,o,1))}k.quad(spot(f,0,-1.95,y(0)-1.3),spot(f,f.long,-1.95,y(1)-1.3),spot(f,f.long,1.95,y(1)-1.3),spot(f,0,1.95,y(0)-1.3))})
    // Tower at the end of the bridge, with a platform.
    const c=[-40.1,-22.6],r=8.25,N=[[-26.8,-21.6,-12.4],[-26.7,-22,-11.4],[-26.6,-25.4,-11.4],[-31.8,-31.1,-11.6],[-33.4,-28.9,-11],...round(...c,r,46,-88,-10.8),[-48.4,-14,-10.6],[-48.5,-10,-11.6],[-48.6,-8,-10.4],[-48.7,-5,-10.2]];run(N,{thick:.8,foot:-34,base:[(x,z)=>x>-34?-27.4:-26.5,-12],rag:.07,share:.84,ops:[[...on(...c,r,-20),-16.4,.5,.7,'rect',dark],[...on(...c,r,20),-19.4,.5,.7,'rect',dark],[...on(...c,r,-60),-17.6,.5,.7,'rect',dark]]});mould(round(...c,r+.05,46,-88,0),-12.2,.22,.13)
    plan([[-26.7,-19.9],[-26.7,-25.3],[-31.8,-30.9],[-33.4,-28.7],...round(...c,r-.2,46,-88,0,12).map(q=>[q[0],q[1]]),[-48.3,-14],[-43.8,-14],[-43.8,-18.6]],-12,SLAB,PLASTER);grass([[-48.4,-5],[-43.3,-5],[-43.8,-14],[-48.3,-14]],(x,z)=>-12+(z+14)*.05)
    // Small square tower beside it, open above.
    const s=[[-50.1,.8,-9.6],[-44.3,1.1,-10],[-43.9,-4.8,-9.5],[-49.8,-5.1,-9.3]];run(s,{closed:true,thick:.75,foot:-34,base:[(x,z)=>x<-48?-15:-11.6,-13.4],rag:.3,ops:[[-50,-2,-12.4,1,1.5,'segment'],[-46.6,-4.95,-11.4,1.1,1.6,'round']]});plan(s.map(q=>[q[0],q[1]]),-13.5);u({ink:ROCKS,kind:ROCK},()=>k.lid([[-51,1],[-50.9,8],[-50.1,15],[-49.2,15.2],[-41,6.2],[-43,-4],[-44.4,1.2]],(x,z)=>-12.5+Math.max(0,z-1)*.7))
    // Tunnel through the outer works: both mouths.
    run([[41.8,-10.6,-25.6],[44,-12.2,-24.4],[48.9,-15.8,-24.4],[50.6,-17,-25.4]].reverse(),{thick:1,foot:-33,base:[-28.4,-25.2],rag:.05,ops:[[46.4,-14,-28.2,3.2,3.1,'round',dark,.9]]});run([[60.4,4,-24.4],[62.2,2.1,-24.2],[65,-.4,-24.2],[66.6,-1.6,-24.4]],{thick:1,foot:-38,base:[-33.2,-25],rag:.05,ops:[[63.6,.9,-32.9,3.2,3.2,'round',dark,.9]]})
    stairs([41,-13.4],[43.2,-10.8],1.6,-28,-25.4,1)
  })

  item(['Outer ward','Zwinger'],['A wall with two small round towers encloses the lawn at the foot of the rock. In 1525 rebellious peasants besieged the fortress in vain.','Eine Mauer mit zwei kleinen Rundtürmen umgibt die Wiese am Fuß des Felsens. 1525 belagerten aufständische Bauern die Festung vergeblich.'],()=>{
    const a=[33.8,-51.2],b=[-22,-53.2],o={thick:1.7,foot:-36,base:[-32.8,-27.9],rag:.07,inks:GREY,share:.76}
    run([[53.9,-25.9,-21.6],[51,-30,-21],[46.2,-37.2,-21.2],[44.7,-36.9,-23.4],[41.4,-42.4,-24.3],[37.4,-48.2,-24]],{...o,thick:1.3,ops:[[41,-42.9,-26.6,.8,.9,'rect'],[49.6,-32.1,-24.4,.8,1,'rect']]});run(round(...a,3.95,140,-88,-24.4),{...o,rag:.04,ops:[[...on(...a,3.95,30),-26.8,.7,.6,'rect',dark],[...on(...a,3.95,-30),-26.8,.7,.6,'rect',dark],[...on(...a,3.95,80),-26.8,.7,.6,'rect',dark]]})
    run([[29.7,-51.2,-24.4],[8,-51.8,-24.9],[-17.9,-52.4,-25.6]],{...o,ops:[22,13.6,5,-4,-12].map(x=>[x,-51.8,-27,.85,.95,'rect'])});run(round(...b,4.05,80,-116,-26.1),{...o,foot:-36,rag:.04,ops:[[...on(...b,4.05,20),-28.6,.7,.6,'rect',dark],[...on(...b,4.05,-50),-28.6,.7,.6,'rect',dark]]})
    run([[-25.7,-51.4,-24.4],[-33.1,-45.6,-24.1],[-34.4,-43.4,-24.8],[-41.8,-31.2,-24.7]],{...o,thick:1.5,ops:[[-35.2,-42,-27,.8,1,'rect'],[-29,-48.9,-27,.8,.9,'rect']]})
    // Ruined guard house beside the way.
    run([[53.9,-25.9,-22.2],[50.7,-24.3,-24.4],[43.9,-22.9,-25]].reverse(),{thick:.8,foot:-31,base:[-27.4,-26.6],rag:.3,step:.6});run([[45.6,-36.6,-23.6],[38.3,-33.7,-24.6],[43.9,-22.9,-25]],{thick:.8,foot:-30,base:[-26.6,-26.4],rag:.3,step:.6,ops:[[41,-28.4,-26.4,1.1,1.4,'segment',dark]]});grass([[38.6,-33.6],[43.9,-23.3],[50.6,-24.6],[53,-26.2],[45.6,-36.2]],-26.3)
    // Terrace above the tunnel.
    run([[54.4,10,-24.6],[60.4,4,-24.4]],{thick:.9,foot:-36,base:[-30,-25],rag:.12});run([[66.6,-1.6,-24.4],[68.6,-3.8,-24.4],[62,-14,-24.4],[56.9,-21.3,-26.6],[50.6,-17.4,-25.6]],{thick:1,foot:-38,base:[-32,-26],rag:.15});loose('#6d6a63',PLAIN,()=>block(F([-2,-38],[.4,-37.8]),0,2.4,-27.9,-27.1,.6,-.6))
  })

  item(['Rock of the castle','Burgfelsen'],['Limestone of the Swabian Jura, laid down on the floor of a warm sea in the Jurassic period. It drops almost straight on the south and west.','Kalkstein der Schwäbischen Alb, abgelagert auf dem Grund eines warmen Meeres der Jurazeit. Nach Süden und Westen fällt er fast senkrecht ab.'],()=>{
    cliff([[-48.9,-21,-25,-34],[-49.6,-13,-19,-34],[-50.4,-5,-14,-34],[-51,1,-12.5,-34],[-50.8,8,-7.5,-34],[-50,15,-2.6,-34],[-49,19,-2,-34],[-45.8,22.6,-2,-34],[-43.4,28.6,-1.8,-34],[-44.2,29.4,-1.8,-33],[-43.4,33.2,-1.8,-26],[-40.6,32.8,-1.7,-24],[-36,36,-1.6,-20],[-29.4,41.8,-1.4,-19],[-26.8,45,-1.2,-19],[-17.6,44.4,-.9,-19],[-15,45,-.9,-19],[-11.2,48.2,-.9,-19],[-1.2,48.6,-1,-19],[3,47.6,-1.2,-19.4],[7,50.6,-13,-20]],{seed:4,every:.8,rows:1.5,lean:.075,rough:1.7})
    const B2=[[-47.4,30.4,-24,-34],[-46,36,-20,-34],[-39,42.4,-18.6,-34],[-31.6,48.6,-18,-34],[-26,54,-18,-34],[-19,57.6,-18.6,-33.6],[-10.6,58.6,-18.8,-33],[-3,55.6,-18.4,-32],[1,57.6,-18.8,-31],[4,62,-20,-30],[9.4,63.6,-21.2,-28]];cliff(B2,{seed:13,every:.85,rows:1.5,lean:.05,rough:1.9});const I=[[-44,30,-19],[-42,32.4,-18.6],[-36,35.6,-18],[-29.4,41.6,-17.6],[-26.6,44.6,-17.4],[-17.6,44,-17.6],[-11.2,47.6,-17.4],[-1.4,48,-17.4],[3,47.6,-17.6],[7.4,50.4,-18.6],[11,55,-20.6]];shelf(B2,I,'#999a72')
    // Rock in the ditch, below the lower court.
    cliff([[8.6,-25.4,-18.4,-31],[2,-24.2,-17.2,-31],[-6,-23.6,-16,-31],[-14,-22.9,-15.2,-31],[-22,-22.2,-14.4,-31],[-26.4,-21.8,-13.6,-31]],{seed:31,every:.9,rows:1.3,lean:.1,rough:1.3});shelf([[2,-24.2,-17.2],[-26.4,-21.8,-13.6]],[[2,-22,-17],[-26.4,-19.4,-13.4]])
    // Rock below the eastern walls.
    cliff([[52,31.6,-20,-29],[47.4,34.4,-9.5,-28],[44.2,37.2,-9,-27],[36.8,42.2,-9,-27],[31.4,46.4,-9.4,-26],[28.4,50.2,-16,-26]].reverse(),{seed:41,every:.9,rows:1.4,lean:.09,rough:1.5});cliff([[49.4,21.4,-19.6,-30],[40.6,15.6,-17.6,-30],[31.6,10.8,-13.4,-29],[26.4,7.4,-13.4,-29],[23.6,-3,-13.6,-29],[21,-12.6,-13.6,-28.6],[25,-15.8,-14.6,-28.4],[29,-19.4,-19.4,-28]],{seed:51,every:.9,rows:1.4,lean:.16,rough:1.7})
  })

  const inks=['#4f6a34','#5d7540','#46602d','#6b8046'],ink=()=>inks[Math.floor(k.roll()*4)];for(const [x,z,h,y] of TREES)p.tree(x,z,{kind:'round',h,y,ink:ink()})
  for(const [x,z,h,y] of [[27.6,13,3,-7.2],[36,18.4,3.4,-7.2],[42,22,3,-7.2],[30.6,16.6,2.6,-4.6],[-37,-9,2.4,-10],[22.6,4,2.4,-4.6],[2,-31.8,2,-21.3]])p.tree(x,z,{kind:'round',h,y,ink:ink()})
  // Beech wood on all slopes.
  const taken=[],track=path(TRACK,2.6);for(let i=0;i<1500;i++){const x=-78+k.roll()*160,z=-78+k.roll()*164,near=Math.min(...[HULL,WARD,LAWN,path(RAMP,6)].map(r=>within(r,x,z)?0:apartFrom(r,x,z,true)));if(near<3.4||[[33.8,-51.2],[-22,-53.2]].some(([a,b])=>Math.hypot(x-a,z-b)<7.4)||within(track,x,z)||apartFrom(track,x,z,true)<1.2||z>44&&z<62&&x>-46&&x<12&&near<16||taken.some(([a,b])=>Math.hypot(x-a,z-b)<5.4))continue;taken.push([x,z]);p.tree(x,z,{kind:'round',h:near<9?5+k.roll()*4:11+k.roll()*9,ink:ink()})}
  for(const [x,z,t,coat,y] of [[-43,14.6,220,'#8a5a4a',-.8],[-42.4,15.4,40,'#5a5f7a',-.8],[-37,28,120,'#a04a40',-.8],[-14,24,30,'#4f6a86',-3.1],[-3,20,200,'#6d5a4a',-3.1],[14,4,80,'#e0dccf',.85],[30,30,130,'#7a5f86',1.75],[31,30.6,300,'#4a5f4a',1.75],[37,30,100,'#8a5a4a',1.75],[-10,-14,60,'#a08a5a',-8.4],[-41,-25,340,'#4f6a86',-12],[-38,-26,20,'#a04a40',-12],[33.6,-31.4,250,'#5a5f7a',-24.6],[18,-35.7,90,'#8a5a4a',-21.4],[17,52,170,'#a08a5a',-1.2],[-14,-44,20,'#6d5a4a']])p.person(x,z,t,{coat,...y!==undefined&&{y}})
}

// Land below the fortress lies deep near its edge, and just outside no higher than the foot of its walls, so that no slope of the terrain model bulges through.
const under=(x,z,y)=>{const d=apartFrom(HULL,x,z,true),low=x>18&&z<20?-29:z<-18&&x>-28?-29:-34;return d<4.5?Math.min(y,low):Math.min(y,low+(d-4.5)*3,-15)}
const foot=(x,z,y)=>Math.min(y,x>5&&z>46?-21.8:x>28&&z>22?-22:x>19?(z<-14?-25:z<8?-13.8:-14-(x-26)*.5):x>-30&&z<-20?-28.2:-33)
export const castle=surveyed({
  id:'hohenneuffen',office:'bw',name:['Hohenneuffen Castle','Burg Hohenneuffen'],place:['above Neuffen','über Neuffen'],spot:[9.392543,48.555764],zero:743,survey:250,reach:250,park:120,sun:[225,42],
  stages:[[2024,['Today','Heute'],['The ruin of the fortress, taken down from 1801 and repaired in 1966 and 1967.','Die Ruine der ab 1801 abgebrochenen Festung, 1966 und 1967 instand gesetzt.']]],
  home:[[0,-8,0],325,30,170],mini:{view:[[0,-9,0],325,26,185],foot:-36},
  sights:[
    [['Rock in the south','Fels im Süden'],[-8,-10,46],205,16,105],
    [['Way up and towers','Auffahrt und Türme'],[-8,-14,-26],345,22,80],
    [['Black Gate and lower court','Schwarzes Tor und unterer Hof'],[-22,-8,-10],20,42,58],
    [['Upper court','Oberer Hof'],[-10,0,26],165,46,72],
    [['West terrace','Westterrasse'],[-40,-1,20],255,24,46],
    [['Eastern lawn and casemates','Östliche Terrasse und Kasematten'],[34,-3,18],70,24,74],
    [['Outer ward','Zwinger'],[4,-26,-46],10,24,90],
    [['The whole fortress','Die ganze Festung'],[0,-6,0],150,38,180]],
  story:[
    ['Mangold of Sulmetingen probably had the first castle built between 1100 and 1120 on a spur of the Swabian Jura, 743 metres above the sea. His descendants called themselves after Neuffen. One of them, Gottfried, wrote love songs in the 13th century.','Mangold von Sulmetingen ließ die erste Burg wahrscheinlich zwischen 1100 und 1120 auf einem Vorsprung der Schwäbischen Alb bauen, 743 Meter über dem Meer. Seine Nachkommen nannten sich nach Neuffen. Einer von ihnen, Gottfried, dichtete im 13. Jahrhundert Minnelieder.'],
    ['In 1301 the castle was sold to the counts of Württemberg. It surrendered to the Swabian League in 1519, but withstood the peasants in 1525. From about 1543 it became one of the fortresses of the duchy, with round towers for cannon.','1301 wurde die Burg an die Grafen von Württemberg verkauft. 1519 ergab sie sich dem Schwäbischen Bund, 1525 hielt sie den Bauern stand. Ab etwa 1543 wurde sie zu einer der Landesfestungen des Herzogtums mit runden Geschütztürmen.'],
    ['Imperial troops surrounded it in September 1634. After fourteen months the garrison gave up. Duke Karl Alexander began to modernise the fortress in 1735, but he died in 1737 and work stopped in 1742. It also served as a prison of the state.','Kaiserliche Truppen schlossen sie im September 1634 ein. Nach vierzehn Monaten gab die Besatzung auf. Herzog Karl Alexander begann 1735 mit einem Umbau, doch er starb 1737, und 1742 endeten die Arbeiten. Die Festung diente auch als Staatsgefängnis.'],
    ['From 1801 people were allowed to take its stones. On 2 August 1948 the heads of three small states met in the ruin and talked about joining them. Four years later Baden-Württemberg was founded.','Ab 1801 durfte man ihre Steine holen. Am 2. August 1948 trafen sich in der Ruine Vertreter dreier kleiner Länder und sprachen über einen Zusammenschluss. Vier Jahre später entstand Baden-Württemberg.']],
  about:['Every wall and tower is drawn by hand after photographs from the ground and from the air; outlines and heights come from the elevation models and the aerial picture of the state survey. The stones are drawn one by one, but not each at its real size. Estimated: windows on sides that no photograph shows closely, the walls of the upper court under the trees, the casemates in the east, which bushes hide, and the shape of the rocks. Only the two mouths of the tunnel are drawn.','Jede Mauer und jeder Turm ist nach Fotografien vom Boden und aus der Luft von Hand gezeichnet, Umrisse und Höhen stammen aus den Höhenmodellen und dem Luftbild der Landesvermessung. Die Steine sind einzeln gezeichnet, aber nicht jeder in seiner wirklichen Größe. Geschätzt sind Fenster an Seiten, die keine Fotografie nah zeigt, die Mauern des oberen Hofs unter den Bäumen, die von Büschen verdeckten Kasematten im Osten und die Form der Felsen. Vom Tunnel sind nur die beiden Öffnungen gezeichnet.'],
  sources:[['State Palaces and Gardens of Baden-Württemberg: Hohenneuffen Fortress Ruins (PDF)','https://www.schloesser-und-gaerten.de/fileadmin/Broschueren/monumentflyer_2025-26_englisch/SSG_Hohenneuffen_monumentbroschuere_GB_2025_26_BF.pdf'],['burgenwelt.org: Hohenneuffen (PDF)','https://www.burgenwelt.org/deutschland/hohenneuffen/burgenwelt-hohenneuffen-deutschland.pdf'],['alleburgen.de: Hohenneuffen','https://www.alleburgen.de/bd.php?id=11139']],
  fields:0,soil:{uGrass:'#64763f',uDry:'#83834f',uSoil:'#94836a',uRock:'#b9ad97',uTree:'#435f36'},
  level:[[HULL,under],[[[-3.6,-33.8],[5,-35.4],[10,-37.6],[16,-39.4],[24,-38.8],[25,-33],[16,-33.6],[8,-30],[2,-24],[-2,-24]].reverse(),-28.6],[[[2,-23],[-27,-21],[-27.4,-26.6],[-2.4,-28.4]],-28.2],[beside(HULL,3.2,true),foot],[path(RAMP,5),(x,z,y)=>Math.min(y,-20-Math.max(0,(x-4)*.24))-1.4],[[[-46,33],[-39,42],[-26,53],[-19,57],[-3,55],[4,61],[9,63],[11,56],[5,50],[-11,49],[-27,46],[-37,37]],-34],strip([[-41.8,-31.2],[-33,-45.8],[-26,-52]].reverse(),.8,2.4,-33),strip([[-17,-52.6],[30,-51.4]].reverse(),.8,2.4,-33),[WARD,(x,z,y)=>y-.02]],
  clear:(x,z)=>x>-74&&x<78&&z>-76&&z<82,
  look:{loose:true,wall:['#e6e0d4',6],roof:['#8d5a46',4],openings:(k,ground,data)=>{for(const b of data){const [x,z]=b.foot[0]?.[0]||[b.points[0][0],b.points[0][2]];if(x>-80&&x<84&&z>-84&&z<90)b.skip=true}return []}},more
})
