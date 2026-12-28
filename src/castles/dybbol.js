import {at,BRICK,CLOTH,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,SLATE,THATCH,TILES,TIMBER,within,WOOD} from './kit.js'
import {blend} from './bastion.js'
import {chance,near} from './viking.js'
import {depth,earthworks,inside,redoubt} from './earthworks.js'
import data from './dybbolLand.js'

// The Danish redoubts of Dybbøl in 1864 and today, in metres around 9.7560 E, 54.9085 N. Level 0 is the sea. Lines and places are in
// dybbolLand.js, field works in earthworks.js. The three moments of 1864 count as 1864, 1865 and 1866, for a building stage needs a whole number.
const BEFORE=1864,FIRE=1865,STORM=1866,NOW=2026
const lines=text=>text.split('|').map(l=>l.split(' ').map(p=>p.split(',').map(Number))),table=text=>text.split('|').map(r=>r.split(' ').map((v,i)=>isNaN(v)?v:+v))
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}

/* ---- The ground ---- */
const WEST=-2700,NORTH=-2460,CELL=60,COLS=91,ROWS=83,high=data.ground.split('\n').map(r=>r.match(/../g).map(v=>parseInt(v,36)/10)),SEA=lines(data.sea)
const weights=t=>[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]
/* How far a place lies from the shore, below 0 in the sea, on a grid of 30 m. */
const SW=182,SH=166,shore=(()=>{
  const out=new Float32Array(SW*SH),edges=SEA.flatMap(r=>r.map((a,i)=>[...a,...r[(i+1)%r.length]])).filter(([a,b,c,d])=>!(Math.abs(a-c)<1&&Math.abs(a)>2600||Math.abs(b-d)<1&&Math.abs(b)>2400))
  for(let j=0;j<SH;j++)for(let i=0;i<SW;i++){const x=WEST+i*30,z=NORTH+j*30;let d=1e9;for(const [a,b,c,e] of edges){const u=c-a,v=e-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));d=Math.min(d,(a+u*t-x)**2+(b+v*t-z)**2)}out[j*SW+i]=Math.sqrt(d)*(SEA.some(r=>within(r,x,z))?-1:1)}
  return (x,z)=>{const u=Math.max(0,Math.min(SW-1.001,(x-WEST)/30)),v=Math.max(0,Math.min(SH-1.001,(z-NORTH)/30)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=j*SW+i;return (out[q]*(1-a)+out[q+1]*a)*(1-b)+(out[q+SW]*(1-a)+out[q+SW+1]*a)*b}
})()
/** The land without any works. */
const G=(x,z,natural)=>{
  const u=Math.max(0,Math.min(COLS-1.001,(x-WEST)/CELL)),v=Math.max(0,Math.min(ROWS-1.001,(z-NORTH)/CELL)),i=Math.floor(u),j=Math.floor(v),p=weights(u-i),q=weights(v-j);let h=0
  for(let b=0;b<4;b++){const row=high[Math.max(0,Math.min(ROWS-1,j+b-1))];for(let a=0;a<4;a++)h+=row[Math.max(0,Math.min(COLS-1,i+a-1))]*p[a]*q[b]}
  const d=shore(x,z),y=d<0?-Math.min(4,.3-d*.06):Math.max(.25+Math.min(d,30)*.04,Math.min(h,.4+d*.42))
  if(natural===undefined)return y
  const e=soft(Math.max(WEST+60-x,x-(WEST+(COLS-2)*CELL),NORTH+60-z,z-(NORTH+(ROWS-2)*CELL)),-150,0);return e?y*(1-e)+(natural<.5?-2:natural)*e:y
}

/* ---- The ten works: number, bearing of the front, guns, blockhouse [along, right of the middle, bearing, length, width], magazines, open at the back ---- */
const ring=lines(data.works),W=[['I',300,7,[0,0,12,14,6.2],1],['II',262,10,[2,2,112,18.8,6.4],2],['III',285,9,null,1,true],['IV',282,12,[3,0,8,24,6.6],2],['V',272,7,[2,0,4,10,5.4],1],['VI',290,12,[0,2,20,15,6.4],2],['VII',230,4,null,0,true],['VIII',285,13,[2,2,8,16,6.4],2],['IX',290,10,[2,0,14,15,6.8],2],['X',345,9,[0,0,98,15,6.8],2]]
  .map(([name,front,guns,house,stores,open],i)=>({name,house,stores,...redoubt(ring[i],{front,guns,open,G})}))
const FORTS=lines(data.german).slice(2).map(r=>r.slice(0,-1)).map(r=>{const m=r.reduce(([a,b],p)=>[a+p[0]/r.length,b+p[1]/r.length],[0,0]);return redoubt(r,{front:270,G:(x,z)=>G(x,z),mid:m})})
const LEFT=[0,1,3,6,7,9].map(i=>W[i])
const press=(all,reach,deep)=>{const boxes=all.map(w=>{const xs=w.ring.map(p=>p[0]),zs=w.ring.map(p=>p[1]);return [Math.min(...xs)-reach,Math.max(...xs)+reach,Math.min(...zs)-reach,Math.max(...zs)+reach,w.ring]});return (x,z)=>boxes.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&inside(b[4],x,z)>-reach)?deep:0}
const then=press(W,3,7),fort=press(FORTS,2,5),trace=press(LEFT,1,1.7)
/** The land: pressed down where a redoubt is drawn with its ditch. */
export const land=(x,z,natural,year=STORM)=>G(x,z,natural)-(year<=STORM?then(x,z):Math.max(fort(x,z),trace(x,z)))

const SIEGE=[-1e4,STORM],CALM=[-1e4,BEFORE],SHOT=[FIRE,STORM],FIRED=[FIRE,FIRE],AFTER=[STORM,STORM],TODAY=[1900,1e4]
const DANE={coat:'#262d3d',legs:'#7d93ae',cap:'#232a3a',band:'#8c2f2c'},PRUSSIAN={coat:'#232c4a',legs:'#3f4146',cap:'#232c4a',band:'#b23a34'}
/* Cross-sections of a redoubt: [metres from the outer edge of the ditch, height, colour, part]. */
const PROFILE=[[24,-.6,'#87935a'],[19.5,.07,'#87935a'],[12,.2,'#828f54'],[6,.5,'#7f8a50'],[1.2,.62,'#8a8a50'],[0,.35,'#94835a'],[-1.6,-3,'#8c7350','ditch'],[-4.3,-3.2,'#7d6746','ditch'],[-6.2,.05,'#8f7a53'],[-7,.3,'#7c8a4a'],[-9.6,2.75,'#74884a','top'],[-13.6,3.25,'#7b8c4c','top'],[-14.4,2,'#93805a','bank'],[-16.6,1.95,'#a08b64','bank'],[-19,.4,'#a08c66','bank'],[-20,.35,'#a08c66']]
const FORT=[[23,-.6,'#87935a'],[18.5,.07,'#87935a'],[2,.35,'#828f54'],[-3.2,-1.7,'#6d8346'],[-5,-1.7,'#6a8044'],[-9.5,1.5,'#789049'],[-12,2.1,'#80954d'],[-14.5,1.9,'#80954d'],[-19,.1,'#87935a']]
const REST=[[23,-.6,'#87935a'],[18.5,.07,'#87935a'],[1,.1,'#828f54'],[-3,-.55,'#6d8346'],[-6.5,-.05,'#87935a'],[-10.5,.85,'#7d944c'],[-14,.9,'#80954d'],[-19,.12,'#87935a']]
const LINE=[[-3.8,.02,'#7f8a50'],[-3,.6,'#7e8a4c'],[-2.2,.5,'#8c7a53'],[-1.7,.12,'#77603f'],[-.1,.12,'#77603f'],[.2,.55,'#8f7a53'],[.7,.6,'#8f7a53'],[1,1.45,'#8c8450'],[2.2,1.4,'#8a8652'],[5,.02,'#8f8d5c']]
const PARALLEL=[[-4.4,.02,'#87894f'],[-3.5,.7,'#9c8459'],[-2.6,.55,'#9a8157'],[-2.1,.13,'#7a6341'],[1.1,.13,'#7a6341'],[1.4,.5,'#8d754e'],[2,.5,'#a08a60'],[2.3,1.35,'#987f55'],[3.6,1.3,'#9f885c'],[6.6,.02,'#87894f']]

export function build(k){
  const e=earthworks(k,(x,z)=>G(x,z)),{loose,both,strip,way,heap,soldier,gun}=e,during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const p3=(f,y)=>(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]}
  const TRENCH=[...lines(data.trenches),...lines(data.head)],SECOND=lines(data.second),PARA=lines(data.parallels),ROADS=lines(data.roads),FARMS=table(data.farms),BATTERY=table(data.batteries)
  const inWork=(x,z,by=2)=>W.some(w=>Math.abs(x-w.mid[0])<70&&Math.abs(z-w.mid[1])<70&&inside(w.ring,x,z)>-by)

  /* ---- The redoubts of 1864 ---- */
  const brown=['#8f7750','#a08a60','#85704b','#968057'],pit=(x,z)=>{const s=Math.sin(x*.83+z*.31)+Math.sin(z*.97-x*.42)+Math.sin(x*.29+z*.53);return s*.22}
  const worn=(x,z,h,ink,d)=>[h>1?h*(.86+.12*Math.min(1,Math.max(-1.6,pit(x,z)*2.2))):h<-1?h*(.86+pit(x,z)*.12):h+pit(x,z)*(d>16?0:.35),blend(ink,brown[Math.floor(chance(x*3+z)*4)],d<0?1:1.25-d/15+pit(x,z)*.6)]
  const dirt={whole:'#7c8a4e',hit:'#927b54',burnt:'#6b5a42'}
  const notes={I:['Closed work of five sides at the shore of Vemmingbund, with seven guns, a blockhouse and one powder magazine. From 15 March it lay under fire from Broager across the bay. Taken on 18 April 1864 at about 10:06.','Geschlossenes Werk mit fünf Seiten am Ufer des Wenningbunds, mit sieben Geschützen, einem Blockhaus und einem Pulvermagazin. Ab 15. März lag es unter Feuer von Broacker über die Bucht. Am 18. April 1864 gegen 10:06 Uhr genommen.'],
    II:['The key of the left wing, with ten guns, a blockhouse of heavy beams, magazines and a well. Lieutenant Anker kept firing here for weeks. The blockhouse burnt on 17 April. Taken at about 10:10.','Der Schlüssel des linken Flügels, mit zehn Geschützen, einem Blockhaus aus schweren Balken, Magazinen und einem Brunnen. Leutnant Anker schoss hier wochenlang weiter. Das Blockhaus brannte am 17. April. Gegen 10:10 Uhr genommen.'],
    III:['A small work, closed at the back by a palisade. Only 19 men were left in it when the assault came. Taken at about 10:05. The number of guns is an estimate.','Ein kleines Werk, hinten nur durch eine Palisade geschlossen. Beim Sturm standen noch 19 Mann darin. Gegen 10:05 Uhr genommen. Die Zahl der Geschütze ist geschätzt.'],
    IV:['The largest work, on the road from Flensburg, with twelve guns, a long blockhouse and two magazines. It held out longest of the first six and fell at about 10:13.','Das größte Werk, an der Straße von Flensburg, mit zwölf Geschützen, einem langen Blockhaus und zwei Magazinen. Es hielt sich von den ersten sechs am längsten und fiel gegen 10:13 Uhr.'],
    V:['A small closed work beside the road, taken at about 10:05. Guns and inside are an estimate.','Ein kleines geschlossenes Werk neben der Straße, gegen 10:05 Uhr genommen. Geschütze und Inneres sind geschätzt.'],
    VI:['Here the pioneer Carl Klinke died while the palisade was blown up, later a legend in Prussia. Taken at about 10:05. The number of guns is an estimate.','Hier starb der Pionier Carl Klinke beim Sprengen der Palisade, später in Preußen eine Legende. Gegen 10:05 Uhr genommen. Die Zahl der Geschütze ist geschätzt.'],
    VII:['A small open work behind the first line, with four guns. A palisade closed it at the back.','Ein kleines offenes Werk hinter der ersten Linie, mit vier Geschützen. Hinten schloss es eine Palisade.'],
    VIII:['It held on until Raven’s brigade came from behind, within ten minutes. The number of guns is an estimate.','Es hielt sich, bis die Brigade Raven von hinten kam, dann fiel es in zehn Minuten. Die Zahl der Geschütze ist geschätzt.'],
    IX:['Closed work of the right wing with ten guns, a blockhouse and two magazines. Taken from behind around noon.','Geschlossenes Werk des rechten Flügels mit zehn Geschützen, einem Blockhaus und zwei Magazinen. Gegen Mittag von hinten genommen.'],
    X:['The northernmost work, above Als Sund, with nine guns. The Danes spiked them and left on order.','Das nördlichste Werk, über dem Alsensund, mit neun Geschützen. Die Dänen vernagelten sie und zogen auf Befehl ab.']}
  const spotOf=(w,i,t,d)=>{const [x,z]=w.spot(i,t,d*w.k);return [x,z,w.base(x,z,d*w.k)]}
  function works(w,n){
    const g=w.sides[w.back],F=w.floor(...w.mid),deck=spotOf(w,w.back,.5,-3),out=g.out
    during(CALM,()=>e.body(w,PROFILE,{grown:r=>r<6||r>8&&r<12}));during(SHOT,()=>e.body(w,PROFILE,{worn,floor:'#8f7950'}))
    // Palisade in the ditch, or across the open back.
    const line=[];for(let i=0;i<w.n;i++){const [x,z]=spotOf(w,i,0,w.open&&(i===w.back||(i+w.n-1)%w.n===w.back)?-3.4:-3.3);line.push([x,w.base(x,z,-3*w.k)-3.15,z])}
    const own=line.map((p,i)=>[p,line[(i+1)%w.n]]);own.forEach(([a,b],i)=>{
      if(w.open&&i===w.back){const [u,v]=[0,1].map(t=>spotOf(w,i,t,-7)),L=Math.hypot(v[0]-u[0],v[1]-u[1]),on=t=>{const x=u[0]+(v[0]-u[0])*t,z=u[1]+(v[1]-u[1])*t;return [x,G(x,z)+.3,z]};during(CALM,()=>{e.palisade([on(0),on(.25),on(.5-1.6/L)]);e.palisade([on(.5+1.6/L),on(.75),on(1)])});during(SHOT,()=>e.palisade([on(0),on(.3),on(.5-1.6/L)],{missing:c=>chance(c+n)<.4}));return}
      const s=[0,.33,.67,1].map(t=>{const x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;return [x,w.base(x,z,-3*w.k)-3.15*(w.open&&t>.9&&(i+1)%w.n===w.back||w.open&&t<.1&&i===(w.back+1)%w.n?.4:1),z]})
      during(CALM,()=>e.palisade(s));during(SHOT,()=>e.palisade(s,{ink:'#84725a',missing:c=>chance(c*1.7+i+n*9)<.38}))
    })
    const f=frame(deck[0],deck[1],out),y=deck[2]
    if(!w.open){
      const b=(a,c,h)=>{const [u,v]=at(f,a,c);return [u,y+h,v]},wide=6.4*w.k+3.4
      const bridge=(broken)=>loose('#8a7453',WOOD,()=>{for(let i=0,m=Math.round(wide/.42);i<m;i++)if(!broken||chance(i+n)>.3)k.box(frame(...at(f,-wide/2+(i+.5)*.42,0),out),.38,3.4,y+.44,y+.56);for(const s of [-1,1]){k.beam(b(-wide/2,s*1.3,.32),b(wide/2,s*1.3,.32),.28);k.beam(b(-wide/2,s*1.65,1.45),b(wide/2,s*1.65,1.45),.1);for(let a=-wide/2;a<=wide/2+.1;a+=wide/4)k.beam(b(a,s*1.65,.4),b(a,s*1.65,1.45),.12)}for(const a of [-1.2,1.2]){for(const s of [-1,1])k.beam(b(a,s*1.7,-3.1),b(a,s*1.1,.3),.26);k.beam(b(a,-1.6,.2),b(a,1.6,.2),.26)}})
      during(CALM,()=>bridge(false));during(SHOT,()=>bridge(true))
      // The barrier gate behind the bridge.
      during(CALM,()=>loose('#7d6a50',WOOD,()=>{for(const s of [-1,1]){k.beam(b(-wide/2-2,s*2,0),b(-wide/2-2,s*2,3),.34);k.beam(b(-wide/2-2,s*2,1.4),b(-wide/2-4,s*2.2,1.4),.2);for(let i=0;i<6;i++)k.beam(b(-wide/2-2-i*.34,s*2,.3),b(-wide/2-2-i*.34,s*2.03,2.5),.2)}}))
    }
    // Guns behind their embrasures on platforms of planks, baskets of earth at their sides and banks between them.
    w.places.forEach(([i,t],j)=>{
      const [x,z]=spotOf(w,i,t,-17.4),c=spotOf(w,i,t,-15),b=w.sides[i].out,gf=frame(x,z,b),h=w.base(x,z,-17)+1.98,iron=j%3===0
      loose('#8f7a58',WOOD,()=>k.box(gf,4.6,3.2,h-.12,h+.06,{under:false}))
      for(const [span,ink] of [[CALM,'#a08b64'],[SHOT,'#8f7950']])during(span,()=>heap(frame(...at(gf,-.6,0),b),4.4,3.6,h-1.7,h-.1,{ink,out:1.1,sink:.3}))
      const lost=j%5===3
      during(lost?CALM:SIEGE,()=>gun(...at(gf,1.2,0),h+.06,b,{ink:'#7b2f28',iron:iron?'#2b2d2e':'#6d5a34',size:iron?1.18:1}))
      if(lost)during(SHOT,()=>loose('#5f3a2c',WOOD,()=>{for(let m=0;m<6;m++){const q=p3(gf,h);k.beam(q((chance(m+j)-.5)*3,(chance(m*3+j)-.5)*2.4,.12),q((chance(m*5+j)-.5)*3.4,(chance(m*7+j)-.5)*3,.2+chance(m)*.5),.14)}}))
      for(const s of [-1,1])e.gabion(...at(gf,2.4,s*1.7),h+.1,1.1)
      if(j%3===2){const a=spotOf(w,i,Math.min(.97,t+3.1/w.sides[i].long),-18.4),q=frame(a[0],a[1],b);for(const [span,ink] of [[CALM,dirt.whole],[SHOT,dirt.hit]])during(span,()=>heap(q,4.2,1.1,h-1.7,h+1,{ink,out:1.1}))}
      if(j%2===0)during([-1e4,FIRE],()=>{soldier(...at(gf,-.9,1.05),b+80,{y:h+.06,...DANE});soldier(...at(gf,-1.3,-.9),b-20,{y:h+.06,...DANE})})
      void c
    })
    if(w.house){const [a,b,turn,l,wd]=w.house,q=frame(w.mid[0]+a,w.mid[1]+b,turn),size=Math.min(1,depth(w.ring)/27),make=state=>e.blockhouse(q,l*size,wd*size,F-.15,{state,earth:dirt[state]})
      if(n===1||n===3){during(CALM,()=>make('whole'));during(SHOT,()=>make(n===1?'burnt':'hit'))}else for(const [span,ink] of [[CALM,dirt.whole],[SHOT,dirt.hit]])during(span,()=>e.blockhouse(q,l*size,wd*size,F-.15,{earth:ink}))}
    const place=[[w.back,.14],[(w.back+w.n-1)%w.n,.62]];for(let i=0;i<w.stores;i++){const [x,z]=spotOf(w,...place[i],-21.5),q=frame(x,z,Math.atan2(w.mid[0]-x,z-w.mid[1])*57.3);for(const [span,ink] of [[CALM,dirt.whole],[SHOT,dirt.hit]])during(span,()=>e.magazine(q,w.floor(x,z)-.3,{ink,l:5.6*w.k,w:4.8*w.k,h:2.4*w.k}))}
    // Infantry on the step, the flag, and after the storm Prussians on the bank.
    const pole=spotOf(w,w.back,.8,-17),py=w.base(pole[0],pole[1],-17)+1.9
    during([-1e4,FIRE],()=>e.dannebrog(pole[0],pole[1],py,{high:8}));if(n<9||n===9)during(AFTER,()=>e.prussian(pole[0],pole[1],py,{high:8,wind:62}))
    const stand=(m,d,h,look,o,seed)=>{for(let i=0;i<m;i++){const s=Math.floor(chance(i+seed)*w.n);if(w.open&&s===w.back)continue;const t=.08+chance(i*3+seed)*.84,[x,z]=spotOf(w,s,t,d);if(w.places.some(([a,u])=>a===s&&Math.abs(u-t)*w.sides[s].long<2.6)||s===w.back&&Math.abs(t-.5)*w.sides[s].long<4)continue;soldier(x,z,look(s,i),{y:w.base(x,z,d*w.k)+h,...o(i)})}}
    during(CALM,()=>stand(9,-15.4,1.98,s=>w.sides[s].out,()=>DANE,n*5));during(FIRED,()=>stand(7,-15.4,1.75,s=>w.sides[s].out,i=>({...DANE,ready:i%2===0}),n*7))
    during(AFTER,()=>{stand(n<6?20:11,-12.4,2.65,(s,i)=>70+chance(i)*70,i=>({...PRUSSIAN,ready:i%4===0}),n*11);for(let i=0;i<9;i++){const a=chance(i+n)*6.28,r=6+chance(i*2+n)*5,x=w.mid[0]+Math.cos(a)*r,z=w.mid[1]+Math.sin(a)*r;if(!w.house||Math.abs(at(frame(0,0,-w.house[2]),x-w.mid[0],z-w.mid[1])[0])>5)soldier(x,z,chance(i)*360,{y:F,...i<3?{...DANE,rifle:false}:PRUSSIAN})}
      // Boards and ladders over the ditch where the columns came in.
      if(n<6)for(const t of [.3,.55])w.sides.forEach((s,i)=>{if(i===w.back||Math.abs((s.out-w.front+540)%360-180)>75)return;const [x,z]=w.spot(i,t,-3.2*w.k),q=p3(frame(x,z,s.out),w.base(x,z,-3)+.3);loose('#a08a63',WOOD,()=>{for(const o of [-.35,.35])k.beam(q(4.4,o,.25),q(-4.4,o,.5),.12);for(let a=-4;a<4;a+=.6)k.beam(q(a,-.4,.38),q(a,.4,.38),.07)})})})
  }
  W.forEach((w,n)=>story([`Redoubt ${w.name}`,`Schanze ${w.name}`],notes[w.name],()=>during(SIEGE,()=>works(w,n))))

  /* ---- Trenches and the ground of the siege ---- */
  const free=(x,z)=>inWork(x,z,1),wayside=(x,z)=>near(ROADS[0],x,z)<5
  during(SIEGE,()=>{
    story(['Danish trenches','Dänische Laufgräben'],['Trenches tied the redoubts together, with cover for the reserves behind them. Their lines follow the Prussian survey of 1864, their section is an estimate.','Laufgräben verbanden die Schanzen, dahinter lagen Deckungen für die Reserven. Ihr Verlauf folgt der preußischen Aufnahme von 1864, ihr Querschnitt ist geschätzt.'],()=>TRENCH.slice(0,-4).forEach(l=>strip(l,LINE,{front:l[0][1]<-1190&&l[0][0]>0?345:275,skip:(x,z)=>free(x,z)||wayside(x,z)})))
    story(['Bridgehead','Brückenkopf'],['The last line before the two floating bridges to Als, held until about 2 pm on 18 April so that the army could cross.','Die letzte Linie vor den beiden Schiffbrücken nach Alsen, am 18. April bis etwa 14 Uhr gehalten, damit das Heer übersetzen konnte.'],()=>lines(data.head).forEach(l=>strip(l,LINE.map(([o,h,c])=>[o*1.3,h*1.45,c]),{front:268,skip:(x,z)=>shore(x,z)<9||ROADS.some(l=>near(l,x,z)<6)})))
  })
  during(SHOT,()=>{
    story(['Second line with lunettes','Zweite Linie mit Lünetten'],['Dug under fire in April behind the left wing, because the redoubts could hardly be held any more. It was not finished when the assault came.','Im April unter Beschuss hinter dem linken Flügel ausgehoben, weil die Schanzen kaum noch zu halten waren. Beim Sturm war sie nicht fertig.'],()=>SECOND.forEach(l=>strip(l,LINE.map(([o,h,c],i)=>[o,h,i>6?'#8f7b52':c]),{front:262,skip:(x,z)=>free(x,z)||wayside(x,z)})))
    story(['Prussian parallels','Preußische Parallelen'],['The Prussians dug their way forward by night: the first parallel on 30 March about 900 metres away, the third on 14 and 15 April some 250 to 400 metres from the redoubts. From it six columns started at 10 am on 18 April.','Nachts gruben sich die Preußen heran: die erste Parallele am 30. März etwa 900 Meter entfernt, die dritte am 14. und 15. April rund 250 bis 400 Meter vor den Schanzen. Aus ihr brachen am 18. April um 10 Uhr sechs Sturmkolonnen los.'],()=>PARA.forEach(l=>{const flat=Math.abs(l[0][0]-l.at(-1)[0])>Math.abs(l[0][1]-l.at(-1)[1]);strip(l,PARALLEL.map(([o,h,c])=>flat?[o*.75,h*.8,c]:[o,h,c]),{front:flat?(l.at(-1)[1]>300?170:10):92,skip:(x,z)=>wayside(x,z)&&!flat})}))
    PARA.forEach((l,n)=>{if(Math.min(...l.map(p=>p[0]))<-1300)return;e.walk(l,25,92).forEach((r,i)=>{if(chance(i+n*7)>.75)return;const x=r[0]+r[2]*-.4,z=r[1]+r[3]*-.4;soldier(x,z,70+chance(i)*50,{y:G(x,z)+.13,...PRUSSIAN,ready:false,pick:i%6===5})})})
    for(let i=0,m=0;i<4200&&m<620;i++){const x=-640+chance(i+.3)*760,z=-1130+chance(i+.7)*2330,d=Math.min(...W.map(w=>Math.hypot(x-w.mid[0],z-w.mid[1])));if(chance(i+.11)>Math.exp(-Math.max(0,d-35)/70)||inWork(x,z,21)||shore(x,z)<4||near(ROADS[0],x,z)<4||TRENCH.some(l=>near(l,x,z)<7)||SECOND.some(l=>near(l,x,z)<7))continue;e.crater(x,z,.8+chance(i+.5)**2*2.2,m++)}
  })
  // Prussian companies on their way up behind the storming columns, others beyond the works.
  during(AFTER,()=>[[-560,470,72],[-520,250,84],[-470,60,88],[-545,620,66],[-440,820,70],[-90,120,95],[-40,330,85],[-120,560,95]].forEach(([x,z,t],n)=>{const f=frame(x,z,t);for(let i=0;i<30;i++){const [a,b]=at(f,-Math.floor(i/6)*1.5+chance(i+n)*.5,(i%6-2.5)*1.1+chance(i*3+n)*.3);if(!inWork(a,b,3))soldier(a,b,t+(chance(i)-.5)*14,PRUSSIAN)}e.prussian(...at(f,1.5,0),G(x,z),{high:3.4,wide:1.5,wind:60})}))
  // The wire and the harrows before the front, down the slope.
  story(['Wire fence','Drahtzaun'],['Wire stretched between low posts before redoubts I to VI, with harrows and pointed stakes, was meant to hold the attackers under canister fire. The Austrian staff history doubts its use: much of it had been shot down. Its place is an estimate.','Draht zwischen niedrigen Pfählen vor den Schanzen I bis VI, dazu Eggen und spitze Pfähle, sollte die Angreifer im Kartätschfeuer festhalten. Das österreichische Generalstabswerk zweifelt am Nutzen: Vieles war zerschossen. Seine Lage ist geschätzt.'],()=>during(SIEGE,()=>{
    const r=e.walk([[-392,1168],[-410,1010],[-425,830],[-398,660],[-366,470],[-385,330],[-418,215],[-452,60],[-452,-110],[-420,-185]],8,270);for(let i=1;i<r.length;i++){const [a,b]=[r[i-1],r[i]];if(near(ROADS[0],b[0],b[1])<9)continue;during(chance(i)<.45?CALM:SIEGE,()=>loose('#75664e',WOOD,()=>{e.bar([b[0],G(b[0],b[1])-.2,b[1]],[b[0],G(b[0],b[1])+1.05,b[1]],.13);for(const h of [.5,.95])e.bar([a[0],G(a[0],a[1])+h,a[1]],[b[0],G(b[0],b[1])+h,b[1]],.035)}))}
  }))
  for(const [kind,name,x,z,t] of BATTERY){
    if(kind==='c0'||kind[0]==='c')during(SHOT,()=>story(['Danish battery on Als','Dänische Batterie auf Alsen'],['Danish guns on Als. They reached the Prussian works and covered the wing at Als Sund.','Dänische Geschütze auf Alsen. Sie erreichten die preußischen Werke und deckten den Flügel am Alsensund.'],()=>e.battery(x,z,t,{guns:3,green:true})))
    else{const mortars=name>=18&&name<=21;during(SHOT,()=>story([`Prussian battery ${name}`,`Preußische Batterie ${name}`],mortars?['One of four mortar batteries behind the half-parallel, each with four 25-pounder mortars.','Eine von vier Mörserbatterien hinter der Halbparallele, mit je vier 25-pfündigen Mörsern.']:['One of about thirty Prussian batteries. Rifled guns hit the redoubts from distances that most Danish guns could not answer. Place after the survey of 1864, form after photographs.','Eine von rund dreißig preußischen Batterien. Gezogene Geschütze trafen die Schanzen aus Entfernungen, auf die die meisten dänischen nicht antworten konnten. Lage nach der Aufnahme von 1864, Form nach Fotografien.'],()=>e.battery(x,z,t,{guns:4,mortars,men:Math.hypot(x,z)<1500&&name%2===0&&PRUSSIAN})))}
  }

  /* ---- Houses and ways of 1864 ---- */
  const wall=(f,l,w,y0,y1,ink,kind=PLASTER)=>loose(ink,kind,()=>k.solid(rect(f,l,w),y0,y1,{under:false,over:false}))
  const roof=(f,l,w,y,rise,ink,kind,gable)=>{const q=p3(f,y),a=l/2+.3,b=w/2+.5,d=-.5*rise/(w/2),s=Math.hypot(b,rise-d);loose(ink,kind,()=>{k.quad(q(-a,b,d),q(a,b,d),q(a,0,rise),q(-a,0,rise),[[0,0],[2*a,0],[2*a,s],[0,s]]);k.quad(q(a,-b,d),q(-a,-b,d),q(-a,0,rise),q(a,0,rise),[[0,0],[2*a,0],[2*a,s],[0,s]])});loose(gable,PLASTER,()=>{for(const o of [-1,1]){const t=[q(o*l/2,-w/2,0),q(o*l/2,w/2,0),q(o*l/2,0,rise)],uv=[[0,0],[w,0],[w/2,rise]];o>0?k.tri(...t,uv):k.tri(t[1],t[0],t[2],uv)}})}
  const windows=(f,l,w,y,every=3)=>loose('#3a3f45',DARK,()=>{const q=p3(f,y);for(const s of [-1,1])for(let a=-l/2+1.6;a<l/2-1;a+=every)both(q(a,s*(w/2+.03),1),q(a+.9,s*(w/2+.03),1),q(a+.9,s*(w/2+.03),2.1),q(a,s*(w/2+.03),2.1))})
  const LIME=['#e6dfcf','#d9c9a4','#cfb890','#e9e4d8','#c98f6a'],REED=['#8a7a58','#7f7152','#94835f']
  const house=(f,l,w,h,i,{tiled=false}={})=>{const y=Math.min(G(...at(f,l/2,0)),G(...at(f,-l/2,0)));wall(f,l,w,y-1,y+h,LIME[i%5]);roof(f,l,w,y+h,w*(tiled?.5:.56),tiled?['#9a5038','#a65a3e','#8d4a36'][i%3]:REED[i%3],tiled?TILES:THATCH,LIME[i%5]);windows(f,l,w,y)}
  const ruin=(f,l,w,i)=>{const y=G(f.x,f.z),q=p3(f,y);loose('#8a7f70',PLASTER,()=>{for(const [a,b,c,d] of [[-l/2,-w/2,l/2,-w/2],[l/2,-w/2,l/2,w/2],[l/2,w/2,-l/2,w/2],[-l/2,w/2,-l/2,-w/2]])for(let j=0;j<4;j++){const s=j/4,t=(j+1)/4,h=1+chance(i+j+a)*1.6,g=.6+chance(i*2+j+b)*1.8,u=r=>[a+(c-a)*r,b+(d-b)*r];both(q(...u(s),-.5),q(...u(t),-.5),q(...u(t),g),q(...u(s),h))}});loose('#2c2622',WOOD,()=>{for(let j=0;j<5;j++)k.beam(q((chance(i+j)-.5)*l,(chance(i*3+j)-.5)*w,.1),q((chance(i*5+j)-.5)*l,(chance(i*7+j)-.5)*w,.4+chance(j+i)*1.6),.22)});loose('#9a8f7c',BRICK,()=>k.box(frame(...at(f,l*.15,0),f.turn),1,1,y,y+3.6))}
  const crown=(x,z,h,kind='crown',seed=x)=>treeOf(x,z,h,kind,['#56693a','#5f7340','#6b7a42','#4c6234'][Math.floor(chance(seed)*4)])
  const treeOf=(x,z,h,kind,ink)=>{const y=G(x,z)-.2;if(k.plant({x,y,z,h:h*(kind==='bush'?.72:1),kind,ink},0))return;loose(ink,LEAVES,()=>{k.cone(x,z,h*.2,h*.28,y+h*.12,y+h*.5,5,{under:false,over:false});k.cone(x,z,h*.28,0,y+h*.5,y+h,5,{under:false})})}
  during(SIEGE,()=>{
    loose('#a8946b',PLASTER,()=>ROADS.forEach((l,i)=>way(l,i<2?7:4.5,{lift:.16})))
    FARMS.forEach(([kind,x,z,turn,l,w,burnt],i)=>{
      const f=frame(x,z,turn),draw=mode=>{
        const one=(a,b,t,L,B,j)=>{const g=frame(...at(f,a,b),turn+t);mode==='ruin'&&chance(i+j)<.85?ruin(g,L,B,i+j):house(g,L,B,2.7,i+j)}
        if(l<34||w<30){one(0,0,0,Math.min(26,l*.8),Math.min(8.5,w*.7),0);return}
        const D=Math.min(17,w/2-5);one(0,-D,0,28,8,0);one(0,D,0,28,8,1);one(-18,0,90,2*D-9,7.5,2);if(chance(i)<.6)one(18,0,90,2*D-9,7.5,3);if(l>90)one(l*.36,0,90,16,7.5,4)
        for(let j=0;j<4;j++)if(mode!=='ruin')crown(...at(f,(chance(i+j)-.5)*l,(j%2?1:-1)*(w/2+2)),8+chance(j+i)*5)
      }
      if(kind===1){if(ROADS.some(r=>near(r,x,z)<10))return;const g=frame(x,z,turn),y=G(x,z);story(['Barracks camp','Barackenlager'],['Wooden huts for the reserves behind the hill. Their places follow the survey of 1864.','Holzbaracken für die Reserven hinter dem Hügel. Ihre Lage folgt der Aufnahme von 1864.'],()=>{wall(g,l-3,8,y-1.4,y+2.3,'#9b8462',WOOD);roof(g,l-3,8,y+2.3,2.6,'#6f624c',WOOD,'#9b8462');if(i%3===0)during(CALM,()=>{for(let j=0;j<3;j++)soldier(...at(g,-9+j*8+chance(i+j)*4,7.5+chance(j)*2),chance(i*j)*360,DANE)})});return}
      if(kind===2){const m=Math.max(1,Math.floor(l/9.5)),two=w>21,hit=chance(i*1.7)<.3;for(let j=0;j<m;j++)for(const s of two?[-1,1]:[0]){const c=at(f,-l/2+(j+.5)*l/m,s*(w/2-5));if(shore(...c)<3)continue;const g=frame(...c,turn+90*(chance(i+j)<.4)),y=G(...c),n=i+j,h=3.4+chance(n)*2.6,own=(a)=>{wall(g,8.6,9,y-1,y+h,LIME[n%5]);if(a!=='ruin')roof(g,8.6,9,y+h,4.4,['#9a5038','#a65a3e','#8d4a36'][n%3],TILES,LIME[n%5]);else loose('#2f2a26',DARK,()=>k.lid(rect(g,8.4,8.8),y+h-.6))}
          during(CALM,()=>own());during(SHOT,()=>own(hit&&chance(n*3)<.7?'ruin':''))}return}
      if(burnt){during(CALM,()=>draw());during(SHOT,()=>draw('ruin'))}else draw()
    })
    // Hedges on banks around the fields. The Danes had cleared the ground before their guns.
    const lattice=(from,to,top,low,lean,cw,ch,seed)=>{const c=Math.cos(lean),s=Math.sin(lean);for(let i=0;i*cw<to-from;i++)for(let j=0;j*ch<low-top;j++)for(const across of [0,1]){
      const u=v=>[from+(i+chance(i*7+j+seed+(across&&v?1:0)*0)*.28+(across?v:0))*cw,top+(j+chance(i+j*5+seed)*.28+(across?0:v))*ch],a=u(0),b=u(1),p=a=>[a[0]*c-a[1]*s,a[0]*s+a[1]*c],q=p(a),r=p(b),m=[(q[0]+r[0])/2,(q[1]+r[1])/2]
      if(chance(i*3+j*11+across*5+seed)<.3||[0,.17,.33,.5,.67,.83,1].map(t=>[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t]).some(([x,z])=>shore(x,z)<25||x>-900&&x<-150&&z>-420||x>-560&&x<140&&z>-1330||PARA.some(l=>near(l,x,z)<40)||BATTERY.some(t=>Math.hypot(t[2]-x,t[3]-z)<60)||FARMS.some(t=>Math.hypot(t[1]-x,t[2]-z)<t[4]*.6)||TRENCH.some(l=>near(l,x,z)<25)||SECOND.some(l=>near(l,x,z)<25)||ROADS.some(l=>near(l,x,z)<14)))continue
      const ink=['#7d8f4d','#879853','#74874a'][(i+j)%3],h=1.7+chance(i+j)*.9;strip([q,m,r],[[-1.7,.02,'#6f8445'],[-1,h*.8,ink],[0,h,ink],[1,h*.75,ink],[1.7,.02,'#6f8445']],{step:24});if(chance(i*5+j)<.35)crown(m[0],m[1],7+chance(i)*5)
    }}
    lattice(-2300,-500,-1700,900,.08,190,150,1);lattice(200,1450,-1100,700,-.12,170,130,2);lattice(-900,300,-2300,-1250,.2,180,150,3);lattice(1700,2600,-1500,900,.1,200,170,4)
  })

  /* ---- The mill ---- */
  const MX=128,MZ=176.2,my=G(MX,MZ),sails=(y,r,turn,pitch,cloth,ink)=>{const f=frame(MX,MZ,turn),q=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]};for(let i=0;i<4;i++){const t=(pitch+i*90)/57.2958,c=Math.cos(t),s=Math.sin(t),p=(d,o,b=4.6)=>q(b,d*c-o*s,d*s+o*c);loose(ink,WOOD,()=>{k.beam(p(0,0),p(r,0),.32,.26);for(let d=2;d<=r;d+=1.1)k.beam(p(d,0),p(d,1.75),.07);k.beam(p(2,1.75),p(r,1.75),.08);k.beam(p(2,.9),p(r,.9),.06)});if(cloth)loose(cloth,CLOTH,()=>both(p(2.2,.1,4.7),p(r-.2,.1,4.7),p(r-.2,1.7,4.7),p(2.2,1.7,4.7)))}loose(ink,WOOD,()=>k.beam(q(1,0,0),q(4.8,0,.15),.5))}
  const cap=(y,ink)=>loose(ink,SLATE,()=>{k.cone(MX,MZ,3.5,3.6,y,y+.7,16);k.cone(MX,MZ,3.6,2.9,y+.7,y+2.1,16,{under:false});k.cone(MX,MZ,2.9,1.4,y+2.1,y+3.2,16,{under:false});k.cone(MX,MZ,1.4,0,y+3.2,y+3.8,16,{under:false})})
  const holes=(y,h,r0,r1)=>loose('#33373b',DARK,()=>{for(const [t,v] of [[90,.4],[270,1.2],[200,4.4],[20,4.4],[110,4.6],[250,7.6],[60,7.8]]){const r=r0+(r1-r0)*v/h+.04,a=t/57.2958,w=.5,q=(s,e)=>{const g=a+s*w/r;return [MX+Math.sin(g)*(r+(v<1.3?.03:0)),y+e,MZ-Math.cos(g)*r]};both(q(-1,v),q(1,v),q(1,v+(v<1.3?2:1.1)),q(-1,v+(v<1.3?2:1.1)))}})
  story(['Dybbøl Mill','Düppeler Mühle'],['The mill on the hilltop was both landmark and lookout. It had burnt in 1848 and 1849, and on 10 April 1864 it collapsed under Prussian shells at about 2 pm. The present mill dates from 1936 and is a national symbol of Denmark.','Die Mühle auf dem Hügel war Landmarke und Ausguck. 1849 war sie schon einmal abgebrannt, am 10. April 1864 gegen 14 Uhr brach sie unter preußischen Granaten zusammen. Die heutige Mühle stammt von 1936 und ist ein Wahrzeichen Dänemarks.'],()=>{
    const yard=(ink,kind,now)=>[[139.2,149.9,28,21.8,8.8],[145.5,179.4,100,23.2,8.4]].forEach(([x,z,t,l,w],i)=>{const f=frame(x,z,t),y=G(x,z);wall(f,l,w,y-1,y+2.9,'#eeebe2');roof(f,l,w,y+2.9,4.2,ink,kind,'#eeebe2');windows(f,l,w,y,now?2.6:3.4);void i})
    during(CALM,()=>{loose('#b48a6c',BRICK,()=>k.cone(MX,MZ,5,3.4,my-1,my+10.8,20,{under:false}));holes(my,11.8,5,3.4);cap(my+10.8,'#5a4c3c');sails(my+12.6,10.6,262,28,'#cfc4a8','#6d5b44');yard(REED[0],THATCH)})
    during(SHOT,()=>{loose('#a07c62',BRICK,()=>{const n=18,q=(j,h,r)=>{const t=j/n*6.2832;return [MX+Math.sin(t)*r,my+h,MZ-Math.cos(t)*r]},top=j=>1+(j%n>10&&j%n<15?4.6:0)+chance(j%n+3)*1.9;for(let j=0;j<n;j++)both(q(j+1,-1,5),q(j,-1,5),q(j,top(j),5-top(j)*.14),q(j+1,top(j+1),5-top(j+1)*.14))})
      for(let i=0;i<70;i++){const a=chance(i)*6.283,r=1+chance(i*3)*9,x=MX+Math.cos(a)*r,z=MZ+Math.sin(a)*r;loose(i%3?'#a07c62':'#8d8372',BRICK,()=>k.box(frame(x,z,chance(i*5)*180),.5+chance(i)*1.2,.5+chance(i*7)*.7,G(x,z)-.2,G(x,z)+.3+chance(i*2)*.7,{under:false}))}
      loose('#3a3028',WOOD,()=>{for(let i=0;i<9;i++)k.beam([MX-6+chance(i)*12,my+.3,MZ-6+chance(i*3)*12],[MX-7+chance(i*5)*14,my+.6+chance(i*7)*2.4,MZ-7+chance(i*9)*14],.3)});for(const [x,z,t] of [[139.2,149.9,28],[145.5,179.4,100]])ruin(frame(x,z,t),21,8.6,x)})
    during(TODAY,()=>{loose('#f0eee7',PLASTER,()=>k.cone(MX,MZ,5.6,3.4,my-1,my+12,24,{under:false}));holes(my,13,5.6,3.4);cap(my+12,'#34363a');sails(my+13.8,11,258,28,'#b8413a','#e9e6de');yard('#8f4a37',TILES,true)})
  })

  /* ---- The sound ---- */
  const G0=(x,z)=>Math.max(.4,G(x,z))
  during(SIEGE,()=>story(['Floating bridges','Schiffbrücken'],['Two floating bridges, the only way back to Als. After the defeat the Danes broke off the northern one first. The last troops crossed the southern one at about 2 pm.','Zwei Schiffbrücken, der einzige Weg zurück nach Alsen. Nach der Niederlage brachen die Dänen zuerst die nördliche ab. Über die südliche gingen gegen 14 Uhr die letzten Truppen.'],()=>lines(data.bridges).forEach(([a,b],n)=>{
    const f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958),l=Math.hypot(b[0]-a[0],b[1]-a[1])+14,m=Math.round(l/7),draw=(from,to)=>{for(let i=from;i<to;i++){const c=at(f,-l/2+(i+.5)*l/m,0),wet=shore(...c)<0,g=frame(...c,f.turn+90),y=wet?1:Math.max(1,G(...c)+.2);loose('#4d4236',WOOD,()=>{if(wet)k.solid([[-6,0],[-4,-1.3],[4,-1.3],[6,0],[4,1.3],[-4,1.3]].map(q=>at(g,...q)),-.4,.8,{out:-.3})});loose('#94805f',WOOD,()=>{k.box(frame(...c,f.turn),l/m+.05,4.4,y,y+.18);for(const s of [-1,1])k.beam((([x,z])=>[x,y+.9,z])(at(f,-l/2+i*l/m,s*2.1)),(([x,z])=>[x,y+.9,z])(at(f,-l/2+(i+1)*l/m,s*2.1)),.08)})}}
    if(n)draw(0,m);else{during([-1e4,FIRE],()=>draw(0,m));during(AFTER,()=>{draw(0,3);draw(m-9,m)})}
  })))
  during(AFTER,()=>{for(let i=0;i<46;i++){const t=i/46,s=lines(data.bridges)[1],x=s[0][0]+(s[1][0]-s[0][0])*t+chance(i)*2,z=s[0][1]+(s[1][1]-s[0][1])*t+(chance(i*3)-.5)*2.6;soldier(x,z,64,{y:shore(x,z)<0?1.18:Math.max(1.18,G(x,z)+.38),...DANE})}for(let i=0;i<40;i++){const x=1470+chance(i)*170,z=-235+(chance(i*3)-.5)*46;if(shore(x,z)>4)soldier(x,z,85+chance(i*5)*20,DANE)}})
  // The ironclad Rolf Krake in Vemmingbund.
  during(AFTER,()=>story(['Rolf Krake','Rolf Krake'],['Denmark’s ironclad with two turrets. During the assault it steamed into Vemmingbund and fired canister at the Prussians on the slope. Simplified here.','Dänemarks Panzerschiff mit zwei Türmen. Während des Sturms lief es in den Wenningbund ein und beschoss die Preußen am Hang mit Kartätschen. Hier vereinfacht.'],()=>{
    const f=frame(210,1395,75),hull=s=>[[-28,0],[-26,-3.6],[-18,-5.6],[14,-5.6],[24,-3],[28.5,0],[24,3],[14,5.6],[-18,5.6],[-26,3.6]].map(([a,b])=>at(f,a*s,b*s)),q=p3(f,0)
    loose('#23262a',PLAIN,()=>k.solid(hull(1),-.6,1.25,{under:false}));loose('#8b7a5e',WOOD,()=>k.lid(hull(.985),1.3));for(const a of [-9,9]){const [x,z]=at(f,a,0);loose('#2b2f33',PLAIN,()=>k.cone(x,z,3.6,3.6,1.3,3.5,16,{under:false}));loose('#15171a',DARK,()=>{for(const s of [-.9,.9])k.beam(q(a,s-3,2.4),q(a,s-5.4,2.5),.5)})}
    const [x,z]=at(f,0,0);loose('#1f2225',PLAIN,()=>{k.cone(x,z,1.1,1,1.3,8.6,12);k.box(f,3.4,2.4,1.3,3.4)});loose('#8f7a57',WOOD,()=>{for(const a of [-19,-4,17]){const [u,v]=at(f,a,0);k.cone(u,v,.28,.12,1,19,6);k.beam(q(a,-4.5,12),q(a,4.5,12),.16)}});e.dannebrog(...at(f,-27,0),1.2,{high:6,wide:4,wind:75})
  }))

  /* ---- Sønderborg ---- */
  story(['Sønderborg Castle','Schloss Sonderburg'],['The old royal castle at the sound served as barracks and hospital in the war. It has a model of its own; here it is only an outline.','Das alte Königsschloss am Sund diente im Krieg als Kaserne und Lazarett. Es hat ein eigenes Modell, hier steht nur sein Umriss.'],()=>{const f=frame(1791,179,166.5),y=G0(1791,179),R='#9c4c38',r='#8c4a38';for(const [a,b,t,l,w] of [[0,-25,0,66,12],[0,25,0,66,12],[-27,0,90,40,12],[27,0,90,40,12]]){const g=frame(...at(f,a,b),f.turn+t);wall(g,l,w,y-2,y+15,R,BRICK);roof(g,l,w,y+15,6.5,r,TILES,R);for(const h of [4,8,12])windows(g,l,w,y+h-1.4,6)}})
  {const f=frame(1987,-321,90),y=G0(1987,-321);wall(f,42,17,y-2,y+9,'#e8e2d4');roof(f,42,17,y+9,10,'#8c4a38',TILES,'#e8e2d4');loose('#6b7a72',SLATE,()=>k.cone(...at(f,-4,0),2.2,0,y+18,y+33,8))}
  {const f=frame(-2061,-1271,90),y=G(-2061,-1271);wall(f,30,9.5,y-1,y+6,'#eeeae0');roof(f,30,9.5,y+6,6,'#7d4a3a',TILES,'#eeeae0');const g=frame(...at(f,-18,0),90);wall(g,8,8,y-1,y+15,'#eeeae0');roof(g,8,8,y+15,5,'#7d4a3a',TILES,'#eeeae0')}

  /* ---- Today ---- */
  during(TODAY,()=>{
    const grass=(x,z,h,ink)=>[h+pit(x,z)*.12,ink]
    story(['Prussian fort','Preußisches Fort'],['After the victory Prussia built its own, larger forts on the hill from 1865 to 1871 and gave them up around 1883 to 1885. The King’s Redoubt on the works V and VI is the best kept. Outlines are measured, heights estimated.','Nach dem Sieg baute Preußen von 1865 bis 1871 auf dem Hügel eigene, größere Forts und gab sie um 1883 bis 1885 auf. Am besten erhalten ist die Königsschanze über den Werken V und VI. Die Umrisse sind gemessen, die Höhen geschätzt.'],()=>FORTS.forEach(w=>e.body({...w,k:Math.min(1.5,w.k)},FORT,{worn:grass,gate:false,floor:'#87935a',grown:()=>true})))
    LEFT.forEach(w=>story([`Redoubt ${w.name} today`,`Schanze ${w.name} heute`],['Only low banks and shallow hollows remain. White kerbstones mark the outline of the Danish work of 1864.','Geblieben sind niedrige Wälle und flache Mulden. Weiße Randsteine zeichnen den Umriss des dänischen Werks von 1864 nach.'],()=>e.body(w,REST,{worn:grass,gate:false,floor:'#87935a',grown:()=>true})))
    // The outlines of the Danish works in white stones.
    loose('#e6e3da',PLAIN,()=>W.forEach((w,n)=>{if([2,4,5,8].includes(n))return;const r=grow(w.ring,-12*w.k);r.forEach((a,i)=>{const b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<l;d+=2){const x=a[0]+(b[0]-a[0])*d/l,z=a[1]+(b[1]-a[1])*d/l;k.box(frame(x,z,Math.atan2(b[0]-a[0],a[1]-b[1])*57.3),1.5,.4,w.base(x,z,-12)+.6,w.base(x,z,-12)+1.12,{under:false})}})}))
    const iv=W[3],a=iv.spot(0,.4,-15);void a
    story(['Blown-up monument','Gesprengtes Denkmal'],['On Redoubt IV Prussia put up a victory monument in 1872. It was blown up in May 1945 after the liberation of Denmark. Two guns stand here today.','Auf Schanze IV errichtete Preußen 1872 ein Siegesdenkmal. Im Mai 1945, nach der Befreiung Dänemarks, wurde es gesprengt. Heute stehen hier zwei Geschütze.'],()=>{const [x,z]=iv.mid,y=iv.base(x,z,-20);for(let i=0;i<9;i++)loose('#a9a293',PLAIN,()=>k.box(frame(x+(chance(i)-.5)*13,z+(chance(i*3)-.5)*13,chance(i*7)*180),1.2+chance(i)*2,1+chance(i*5)*1.4,y-.3,y+.5+chance(i*9)*1.1));for(const s of [-1,1])gun(x-10,z+s*7,y+.3,282,{ink:'#5b4a3c',iron:'#2b2d2e'})})
    // The history centre with its rebuilt redoubt.
    story(['History centre and rebuilt redoubt','Geschichtszentrum und nachgebaute Schanze'],['The history centre of 1992 tells of 1864 in a white building. Beside it stand a blockhouse, huts, a bridge and a piece of redoubt built as in 1864. Outlines are measured, heights and rampart estimated from photographs.','Das Geschichtszentrum von 1992 erzählt in einem weißen Bau von 1864. Daneben stehen ein Blockhaus, Baracken, eine Brücke und ein Stück Schanze wie 1864. Die Umrisse sind gemessen, Höhen und Wall nach Fotos geschätzt.'],()=>{
      const y=G(-88,207),f=frame(-87.8,206.9,24);loose('#eeece6',PLASTER,()=>{k.box(frame(...at(f,-9,0),24),22,29,y-2,y+4.6,{under:false});k.box(frame(...at(f,11,-3),36),18,20,y-2,y+6.2,{under:false})});loose('#3d4247',DARK,()=>{const q=p3(frame(...at(f,-9,0),24),y);for(const s of [-1,1])both(q(-9,s*14.55,.4),q(9,s*14.55,.4),q(9,s*14.55,3),q(-9,s*14.55,3))})
      const b=frame(-56.8,159.5,49);e.blockhouse(b,22,8.6,G(-57,160)+.1,{ink:'#7a6650'})
      for(const [x,z,t,l,w] of [[-57.4,184.9,158,6.9,5.5],[-55.1,200.3,160,6.5,5.5],[-63.1,200,160,12.4,5.9],[-60.7,173.6,158,6.6,5.1],[-70.4,201.3,160,9.7,5.2],[-72.4,184.7,70,12.9,7.2],[-119.1,164.1,108,7.1,6.6]]){const g=frame(x,z,t),h=G(x,z);wall(g,l,w,h-.6,h+2.4,'#8f7a5b',WOOD);roof(g,l,w,h+2.4,1.9,'#6b5c48',WOOD,'#8f7a5b')}
      const bank=[[-86,176],[-90,156],[-78,138],[-58,130],[-40,133]];strip(bank,[[-6.5,.02,'#87935a'],[-3.4,1.4,'#93805a'],[-2.2,1.4,'#93805a'],[-1.6,2.7,'#8f7a53'],[1.6,2.6,'#7f8a50'],[5.4,.12,'#7c8a4a'],[6.4,.1,'#6d5a3e'],[10.6,.1,'#6d5a3e'],[11.8,.5,'#7f8a50'],[17,.02,'#87935a']],{front:325,step:4});e.palisade(e.walk(bank,8,325).map(r=>{const x=r[0]+r[2]*8.6,z=r[1]+r[3]*8.6;return [x,G(x,z)+.1,z]}));gun(-74.5,146,G(-74,146)+1.5,318,{ink:'#7b2f28'});gun(-61,137.5,G(-61,137)+1.5,340,{ink:'#7b2f28'})
      loose('#8a7453',WOOD,()=>k.box(frame(-33.5,131.5,-10),13,3.2,G(-31,138)+.35,G(-31,138)+.6));for(let i=0;i<4;i++)e.dannebrog(-104+i*9,232+i*4,G(-104+i*9,232+i*4),{high:10,wide:2.6});for(let i=0;i<5;i++)soldier(-68+chance(i)*16,166+chance(i*3)*20,chance(i*5)*360,DANE)
    })
    // Woods, ways and houses.
    const WAYS=data.ways.split(';').map(lines),WOODS=lines(data.woods);loose('#77756f',PLASTER,()=>{WAYS[0].forEach(l=>way(l,9,{lift:.24,step:16}));WAYS[1].forEach(l=>way(l,5.6,{lift:.2,step:18}))});loose('#b3a586',PLASTER,()=>WAYS[2].forEach(l=>{if(l.length>1&&near(l,0,0)<1200)way(l,2,{lift:.17,step:12,skip:(x,z)=>near([[-86,176],[-90,156],[-78,138],[-58,130],[-40,133]],x,z)<19})}))
    for(let i=0,n=data.houses.length/11;i<n;i++){
      const s=data.houses.slice(i*11,i*11+11),v=(a,b)=>parseInt(s.slice(a,b),36),x=v(0,3)-2700,z=v(3,6)-2700,f=frame(x,z,v(6,7)*5),l=v(7,9)/5,w=v(9,11)/5,y=G0(x,z);if(shore(x,z)<-4)continue
      if(w>15||l>45){loose(['#cfcbc2','#b9aa9a','#a8a59e','#d9d4c8'][i%4],PLASTER,()=>k.solid(rect(f,l,w),y-2.5,y+(l*w>900?7.5:6),{under:false,top:['#8a8883',PLAIN]}));continue}
      const old=chance(i),tint=['#b3694c','#d8cfbd','#c08a62','#e6e1d5','#a85f48','#cbb891'][i%6];wall(f,l,w,y-1.5,y+2.8,tint,i%3?PLASTER:BRICK);roof(f,l,w,y+2.8,w*.36,old<.55?'#8a4836':old<.8?'#4b4c50':'#6d5a50',TILES,tint)
    }
    let t=0;WOODS.forEach((r,n)=>{const xs=r.map(p=>p[0]),zs=r.map(p=>p[1]),a=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)],m=Math.min(70,(a[1]-a[0])*(a[3]-a[2])/330);for(let i=0;i<m&&t<900;i++){const x=a[0]+chance(i+n*3.1)*(a[1]-a[0]),z=a[2]+chance(i*3+n)*(a[3]-a[2]);if(within(r,x,z)&&!inWork(x,z,-4)){crown(x,z,8+chance(i)*8);t++}}})
    for(let i=0;i<70;i++){const x=1500+chance(i+.2)*60,z=-470+chance(i+.6)*420;if(shore(x,z)>8)crown(x,z,11+chance(i)*8)}
    for(let i=0;i<34;i++){const x=-420+chance(i+.4)*110,z=-70+chance(i+.9)*170;loose('#ddd6c6',CLOTH,()=>{const q=p3(frame(x,z,chance(i)*360),FORTS[1]?G(x,z)+(inside(FORTS[1].ring,x,z)>-3?.6:0):G(x,z));k.beam(q(-.45,0,.62),q(.4,0,.65),.42,.44);k.beam(q(.42,0,.7),q(.72,0,.78),.2,.24);for(const u of [-.35,.3])k.beam(q(u,0,0),q(u,0,.5),.22)})}
  })
}

export const castle={
  id:'dybbol',name:['Dybbøl Redoubts (Dybbøl Skanser)','Düppeler Schanzen'],place:['Denmark','Dänemark'],spot:[9.7560,54.9085],zero:0,dem:'dybbol',usual:FIRE,seed:64,reach:1240,wide:46,grid:{step:11,till:2350},lands:[STORM],shade:[-200,0,1300],
  soil:{uGrass:'#87935a',uDry:'#8f9459',uSoil:'#8c7b56',uRock:'#7f7d58',uTree:'#64783f',uPath:'#a3967c',uWater:'#46605c'},sun:[214,36],air:['#86acd2','#dde5e6'],haze:.00005,sea:{y:0,ink:'#4a6a6e'},fade:[2150,2900],pan:[-2000,-1700,2050,1700],fields:.75,farthest:3200,
  stages:[[BEFORE,['Before the siege','Vor der Belagerung'],['On 6 February the Danish army fell back from the Danevirke to this hill. Ten redoubts of 1861 and 1862, joined by trenches, block the way to Als. The grass is still whole and the mill still stands.','Am 6. Februar ging das dänische Heer vom Danewerk auf diesen Hügel zurück. Zehn Schanzen von 1861 und 1862, durch Gräben verbunden, sperren den Weg nach Alsen. Noch ist das Gras heil, noch steht die Mühle.'],['Feb 1864','Feb. 1864']],
    [FIRE,['Under bombardment','Unter Beschuss'],['The Prussians have dug three parallels and set up some thirty batteries. The mill has fallen, palisades and blockhouses are smashed. Only 74 guns and 11 mortars can still fire. Damage is drawn by example.','Die Preußen haben drei Parallelen gegraben und rund dreißig Batterien aufgestellt. Die Mühle ist gefallen, Palisaden und Blockhäuser sind zerschossen. Nur 74 Geschütze und 11 Mörser sind noch einsatzfähig. Die Schäden sind beispielhaft gezeichnet.'],['17 Apr 1864','17. Apr. 1864']],
    [STORM,['After the storming','Nach dem Sturm'],['At 10 am six columns ran from the third parallel. By 10:13 redoubts I to VI had fallen, by early afternoon the whole hill. About 4,800 Danes and 1,200 Prussians were killed, wounded or captured. The last Danes cross to Als at about 2 pm.','Um 10 Uhr stürmten sechs Kolonnen aus der dritten Parallele. Bis 10:13 Uhr waren die Schanzen I bis VI gefallen, bis zum frühen Nachmittag der ganze Hügel. Rund 4.800 Dänen und 1.200 Preußen wurden getötet, verwundet oder gefangen. Gegen 14 Uhr gehen die letzten Dänen nach Alsen.'],['18 Apr 1864','18. Apr. 1864']],
    [NOW,['The hill today','Der Hügel heute'],['Sheep graze on the remains. Prussia built larger forts over some of the redoubts, white stones mark others. The hill is a national memorial with the rebuilt mill and a history centre.','Schafe weiden auf den Resten. Über einigen Schanzen baute Preußen größere Forts, andere sind mit weißen Steinen markiert. Der Hügel ist eine nationale Gedenkstätte mit der wieder aufgebauten Mühle und einem Geschichtszentrum.']]],
  home:[[-150,52,430],243,16,330],cover:[[-326,47,826],238,20,158],mini:{view:[[133,73,170],215,14,70],foot:62,year:1864,loose:true},table:[-328,814,74,238],
  sights:[
    [['All ten redoubts','Alle zehn Schanzen'],[-230,40,0],262,32,1750],[['Redoubt II','Schanze II'],[-327,50,815],232,26,150],[['Behind the guns of Redoubt IV','Hinter den Geschützen der Schanze IV'],[-140,62,370],112,14,75],[['Ditch and palisade','Graben und Palisade'],[-352,50,815],200,11,42,BEFORE],
    [['Third parallel','Dritte Parallele'],[-600,45,400],255,13,190,FIRE],[['Prussian battery','Preußische Batterie'],[-1350,40,440],250,15,95,FIRE],[['Mortars','Mörser'],[-1097,42,382],235,18,55,FIRE],[['Fallen mill','Gefallene Mühle'],[133,64,170],215,14,75,FIRE],
    [['Redoubt II after the storm','Schanze II nach dem Sturm'],[-330,50,812],258,22,165,STORM],[['Bridgehead and bridges','Brückenkopf und Schiffbrücken'],[1640,3,-230],262,17,430],[['Rolf Krake','Rolf Krake'],[210,3,1395],170,12,120,STORM],
    [['King’s Redoubt, today','Königsschanze, heute'],[-380,52,10],240,28,330,NOW],[['Dybbøl Mill, today','Düppeler Mühle, heute'],[128,70,176],235,9,75,NOW],[['Rebuilt redoubt, today','Nachgebaute Schanze, heute'],[-66,62,165],328,20,100,NOW]
  ],
  cuts:[],
  story:[
    ['Denmark had begun the works in 1861 to guard the crossing to the island of Als. When war came in February 1864 they were unfinished: too few shelters, open slopes, and Broager across the bay left without defence. From there Prussian rifled guns opened fire on 15 March, two kilometres away, into the flank of the left wing.','Dänemark hatte die Werke 1861 begonnen, um den Übergang zur Insel Alsen zu sichern. Als im Februar 1864 der Krieg kam, waren sie unfertig: zu wenige Unterstände, offene Hänge und die Halbinsel Broacker jenseits der Bucht ohne Verteidigung. Von dort eröffneten preußische gezogene Geschütze am 15. März das Feuer, aus zwei Kilometern in die Flanke des linken Flügels.'],
    ['From 2 April thousands of shells fell every day. The Danish command wanted to leave the hill, the government in Copenhagen wanted to hold it. On 18 April, after six hours of the heaviest fire, about 10,000 Prussians attacked. The counterattack of the 8th Brigade won time for the retreat and cost it nearly half its men.','Ab 2. April fielen täglich Tausende Granaten. Die dänische Führung wollte den Hügel räumen, die Regierung in Kopenhagen ihn halten. Am 18. April griffen nach sechs Stunden schwersten Feuers rund 10.000 Preußen an. Der Gegenangriff der 8. Brigade gewann Zeit für den Rückzug und kostete sie fast die Hälfte ihrer Männer.'],
    ['Denmark lost Schleswig, Holstein and Lauenburg. North Schleswig voted to return in 1920, and on 11 July of that year Christian X celebrated here on the King’s Redoubt. Danish and German soldiers have marked the anniversary together for years.','Dänemark verlor Schleswig, Holstein und Lauenburg. Nordschleswig stimmte 1920 für die Rückkehr, und am 11. Juli desselben Jahres feierte Christian X. sie hier auf der Königsschanze. Seit Jahren begehen dänische und deutsche Soldaten den Jahrestag gemeinsam.']
  ],
  themes:[],
  sources:[['Waldersee, Der Krieg gegen Dänemark im Jahre 1864, with Plan VIII','https://archive.org/details/derkrieggegend00wald'],['Austrian general staff, Der Krieg in Schleswig und Jütland 1864','https://archive.org/details/10618593bsb'],['Trap Danmark: Danske Skanse II','https://trap.lex.dk/Danske_Skanse_II'],['Trap Danmark: Danske Skanse IV','https://trap.lex.dk/Danske_Skanse_IV'],['Trap Danmark: Danske Skanse IX','https://trap.lex.dk/Danske_Skanse_IX'],['Forsvar og forter: Dybbøl','https://forsvarogforter.dk/index.php/skanser-og-forter-paa-dybboel/'],['Danish Nature Agency: Dybbøl Heights','https://eng.naturstyrelsen.dk/experience-nature/in-the-countryside/dybboel-heights/attractions'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['Overture Maps and OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Redoubts, trenches, batteries, bridges, roads and farms of 1864 stand where the Prussian survey of that year puts them, good to about 5 to 15 metres. Heights come from space, good to about two metres. The size of the ditches, the number of guns in I, II, IV, VII, IX and X and the size of the blockhouses in I, II, IV, IX and X follow the staff histories, the memoir of Christian Christensen and excavations. Guns in III, V, VI and VIII are shared out so that all ten have about 93. Cross-sections, the exact place of each gun, the insides, palisades and damage follow photographs of April 1864 and works of the same engineers, not one by one the real ones. Hedges, houses, people and shell holes are invented by example. Woods and houses of today come from open map data, with heights estimated.','Schanzen, Gräben, Batterien, Brücken, Straßen und Höfe von 1864 stehen dort, wo die preußische Aufnahme jenes Jahres sie zeigt, auf etwa 5 bis 15 Meter genau. Die Höhen stammen aus dem All, auf etwa zwei Meter genau. Größe der Gräben, Zahl der Geschütze in I, II, IV, VII, IX und X und Größe der Blockhäuser in I, II, IV, IX und X folgen den Generalstabswerken, den Erinnerungen von Christian Christensen und Grabungen. Die Geschütze in III, V, VI und VIII sind so verteilt, dass alle zehn zusammen etwa 93 haben. Querschnitte, genaue Plätze der Geschütze, Inneres, Palisaden und Schäden folgen Fotografien vom April 1864 und Werken derselben Ingenieure, nicht Stück für Stück den echten. Hecken, Häuser, Menschen und Granattrichter sind beispielhaft erfunden. Wälder und Häuser von heute stammen aus offenen Kartendaten, ihre Höhen sind geschätzt.'],
  land,build
}
