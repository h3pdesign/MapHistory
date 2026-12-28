import {brickwork} from './brickgothic.js'
import {PLAIN,SLATE,TILES} from './kit.js'

// The three great brick churches of Wismar with the parts of brickgothic.js: walls and heights by the survey and the surface model, windows and gables by scale from photographs.
// u runs along a church to its choir in the east, v to the south, in metres; heights are above the sea.
const TURN=-2.4,A=Math.cos(TURN/57.29578),B=Math.sin(TURN/57.29578),frameAt=(x,z)=>(u,v)=>[x+u*A-v*B,z+u*B+v*A],COPPER={ink:'#8fae9d',kind:PLAIN},LEAD={ink:'#77706d',kind:SLATE}

export function churches(k){
  const item=(name,text,draw)=>k.using({item:{name,text}},draw)
  item(['St Nicholas','St. Nikolai'],['The church of the sailors and fishermen was built from 1381 to 1487. Its nave is 37 metres high inside, one of the highest in Germany. A storm threw the spire onto the nave in 1703.','Die Kirche der Seefahrer und Fischer entstand von 1381 bis 1487. Ihr Mittelschiff ist innen 37 Meter hoch, eines der höchsten in Deutschland. 1703 warf ein Sturm den Turmhelm auf das Langhaus.'],nicholas)
  item(['St George','St. Georgen'],['The largest of the three churches was planned even larger: the low choir of the 14th century was never replaced, and the tower stayed a stump. Bombed in April 1945, it stood as a ruin until it was rebuilt from 1990 to 2010.','Die größte der drei Kirchen war noch größer geplant: Der niedrige Chor des 14. Jahrhunderts wurde nie ersetzt, der Turm blieb ein Stumpf. Im April 1945 von Bomben getroffen, stand sie als Ruine, bis sie von 1990 bis 2010 wieder aufgebaut wurde.'],george)
  item(['Tower of St Mary','Turm von St. Marien'],['Only the tower, a little over 80 metres high, is left of the main church of the town council. The nave was badly damaged in April 1945 and blown up in 1960. The brick outline on the ground shows where it stood.','Von der Hauptkirche des Rates blieb nur der gut 80 Meter hohe Turm. Das Langhaus wurde im April 1945 schwer beschädigt und 1960 gesprengt. Ein gemauerter Grundriss zeigt, wo es stand.'],mary)

  /** High walls and aisles from u0 to u1: h half the width inside the high walls, a that of the aisles. */
  function nave(b,{u0,u1,h,a,low,eave,ridge,aisle,top,bays,skip=[],tile,aisles=[1,-1],back=0,discs=0}){
    const {side,wall,window,frieze,buttress,flyer,roof}=b,step=(u1-u0)/bays,at=Array.from({length:bays},(_,i)=>u0+(i+.5)*step),along=(v,s)=>{const f=s>0?side([u0,v],[u1,v]):side([u1,-v],[u0,-v]);f.on=u=>s>0?u-u0:u1-u;return f}
    for(const s of [1,-1]){
      const hi=along(h,s);wall(hi,top-2,eave,at.map(u=>window(hi,hi.on(u),top+.6,2.6,eave-top-2.4,{n:3,steps:1,hood:false,sill:false})));frieze(hi,eave-.8,{every:1.9,h:.6});if(discs)b.loose('#e6dfd0',()=>{for(let i=0;i<discs;i++)k.polygon(b.disc(.62,8).map(([p,q])=>b.P(hi,(i+.5)*(u1-u0)/discs+p,eave-2.9+q,.04)))})
      if(!aisles.includes(s))continue
      const lo=along(a,s),free=u=>!skip.some(([p,q,t])=>t===s&&u>p&&u<q);wall(lo,low-2,aisle,at.filter(free).map(u=>window(lo,lo.on(u),low+3.6,3,aisle-low-6.2,{n:3,steps:1,hood:false})));frieze(lo,aisle-.8,{every:1.9,h:.6})
      roof([[u0,s*(a+.4),aisle-.1],[u1,s*(a+.4),aisle-.1],[u1,s*h,top],[u0,s*h,top]],tile)
      for(let i=1;i<bays;i++){const u=u0+i*step;if(!free(u))continue;buttress(lo,lo.on(u),1.1,[[low-2,low+7,1.2],[low+7,aisle-1,.8]]);if(back)flyer([u,s*h],[u,s*(a-1)],[eave-3,aisle+4.6],[eave-6,aisle+1],[a-1-h-.8,a-1-h+.8],aisle-1,{w:.8})}
    }
    for(const s of [1,-1])roof([[u0,s*(h+.4),eave-.2],[u1,s*(h+.4),eave-.2],[u1,0,ridge],[u0,0,ridge]],tile);b.ridge([u0,0,ridge],[u1,0,ridge],tile?.ink)
  }
  /** Walls of a polygon at the end of a choir, open to the west, and a roof up to a point. */
  function apse(b,ring,y0,y1,tip,{w=2.2,from=y0+4,tile}={}){
    const {side,wall,window,frieze,buttress,roof}=b;for(let i=1;i<ring.length;i++){const [p,q]=[ring[i-1],ring[i]],f=side(p,q);wall(f,y0-2,y1,f.long>3.4?[window(f,f.long/2,from,Math.min(w,f.long-1.6),y1-from-2,{n:2,steps:1,hood:false})]:[]);frieze(f,y1-.8,{every:1.9,h:.6});roof([[...p,y1-.1],[...q,y1-.1],tip],tile);buttress(f,.1,.9,[[y0-2,y1-2.5,1.2]])}
  }
  /** A square tower or arm under a saddle roof with gables; along: the ridge runs along u. */
  function saddle(b,[u0,u1,v0,v1],y0,eave,ridge,openings,{along=true,tile=COPPER,friezes=[],roofed=true}={}){
    const {sides,wall,gabled,frieze,coping,roof}=b,um=(u0+u1)/2,vm=(v0+v1)/2
    sides([[u0,v1],[u1,v1],[u1,v0],[u0,v0]]).forEach((f,i)=>{const end=!roofed||along===(i%2===1),ops=openings(f,i,end)||[];if(end){wall(f,0,0,ops,{ring:gabled(f,y0,eave,ridge)});coping(f,eave,ridge+.15,{w:.5})}else wall(f,y0,eave,ops);for(const y of [...friezes,eave-1])frieze(f,y,{every:1.9,h:.7})})
    if(roofed)along?[[v1,1],[v0,-1]].forEach(([v,s])=>roof([[u0,v+s*.35,eave-.2],[u1,v+s*.35,eave-.2],[u1,vm,ridge],[u0,vm,ridge]],tile)):[[u1,1],[u0,-1]].forEach(([u,s])=>roof([[u+s*.35,v0,eave-.2],[u+s*.35,v1,eave-.2],[um,v1,ridge],[um,v0,ridge]],tile))
  }

  function nicholas(){
    const D=frameAt(139.6,-321.9),b=brickwork(k,{D,turn:TURN,fine:false,brick:'#a06a55',tile:'#935f4b'}),{window,niche,portal,spire,loose,strip}=b,Y=3.6
    nave(b,{u0:-26,u1:25.6,h:7,a:21.5,low:Y,eave:39.6,ridge:50.9,aisle:22,top:30,bays:7,skip:[[-14,2,1],[-14,2,-1]],back:1})
    // The choir: seven sides inside a low walk with chapels.
    apse(b,[[25.6,7],[29.6,2.9],[29.6,-2.9],[25.6,-7]],28,39.6,[25.6,0,50.9],{from:31})
    const low=[[25.6,21.5],[31,17],[36.5,13.5],[40.6,7.5],[42,0],[40.6,-7.5],[36.5,-13.5],[31,-17],[25.6,-21.5]],in_=([u,v])=>{const a=Math.atan2(v,u-25.6);return [25.6+Math.min(4,7*Math.cos(a)),7*Math.sin(a)]}
    for(let i=1;i<low.length;i++){const [p,q]=[low[i-1],low[i]],f=b.side(p,q);b.wall(f,Y-2,21,[window(f,f.long/2,Y+3.6,2.6,12,{n:2,steps:1,hood:false})]);b.frieze(f,20.2,{every:1.9,h:.6});b.buttress(f,.1,1,[[Y-2,17,1.5]]);b.roof([[...p,20.9],[...q,20.9],[...in_(q),30],[...in_(p),30]])}
    // The arms with their famous gables of glazed bricks and figures: a rose and rows of narrow niches.
    for(const s of [1,-1])saddle(b,[-13.6,1.2,s>0?20:-29,s>0?29:-20],Y-2,s>0?25.5:22,s>0?35.5:29,(f,i,end)=>{
      if(!end||(i===0)!==(s>0))return []
      const m=f.long/2,y=s>0?25.6:22,rise=s>0?10:7,half=v=>(m-.9)*(1-v/rise)
      // Rows of figures in dark glazed brick under a rose of twelve petals, with a white band below.
      if(s>0){for(const [v,h] of [[.5,1.3],[2.1,1.2],[3.6,1]]){b.block(f,m-half(v+h),m+half(v+h),y+v,y+v+h,.1);loose('#454d48',()=>{for(let u=m-half(v+h)+.3;u<m+half(v+h)-.3;u+=.62)b.block(f,u,u+.36,y+v+.12,y+v+h-.12,.2)})}
        loose('#454d48',()=>k.polygon(b.disc(1.75,20).map(([p,q])=>b.P(f,m+p,y+4.75+q,.12))));loose('#ddd6c4',()=>{for(let j=0;j<12;j++){const t=j*.5236,w=.17,P=(r,e)=>b.P(f,m+r*Math.cos(t+e),y+6.5+r*Math.sin(t+e),.16);k.quad(P(.4,-w),P(1.5,-w*.8),P(1.5,w*.8),P(.4,w))}})}
      loose('#ddd6c4',()=>{for(let j=0;j<22;j++){const u=.9+j*(f.long-1.8)/21;b.block(f,u-.17,u+.17,y-1.5,y-.7,.12)}})
      const tall=v=>window(f,m+v,Y+4.6,2.3,s>0?14.4:11,{n:3,steps:1})
      return s>0?[-5,-2.1,2.1,5].map(tall):[portal(f,m,Y+.1,2.4,6,{steps:3}),...[-4.2,4.2].map(tall),...[-3,-1.5,0,1.5,3].map(v=>niche(f,m+v,y+.3,.8,5-Math.abs(v)))]
    },{along:false,tile:{ink:'#935f4b',kind:TILES}})
    // The tower, in even storeys with narrow windows, under a saddle roof of copper.
    saddle(b,[-40.2,-26,-7,7],Y-2,58.6,66.8,(f,i,end)=>{const m=f.long/2,on=i===1?31:Y+12;return [...[on,41,49].filter((y,j,l)=>y>=on&&l.indexOf(y)===j).flatMap(y=>[-2.2,2.2].map(v=>window(f,m+v,y,1.7,y===on&&i!==1?17:y>45?7.4:6,{n:2,steps:1,hood:false,panel:y!==41||v>0?undefined:'#d9cdb8'}))),...i===3?[portal(f,m,Y+.1,3,8,{steps:4})]:[],...end?[-3.4,-1.7,0,1.7,3.4].map(v=>niche(f,m+v,59.4,.9,5-Math.abs(v)*1.25)):[]]},{along:false,friezes:[31.6,39.4,47.4]})
    // Side rooms of the tower.
    for(const s of [1,-1]){const v=[s*7,s*21.5],[p,q]=s>0?[[-40.2,v[1]],[-26,v[1]]]:[[-26,v[1]],[-40.2,v[1]]],f=b.side(p,q),w=s>0?b.side([-40.2,7],[-40.2,21.5]):b.side([-40.2,-21.5],[-40.2,-7]);b.wall(f,Y-2,22,[window(f,7,Y+4,2.6,12,{n:2,steps:1,hood:false})]);b.wall(w,0,0,[window(w,s>0?8:6.5,Y+4,2.6,12,{n:2,steps:1,hood:false}),...[1.5,3.1,4.7,6.3,7.9].map(v=>niche(w,s>0?v:14.5-v,21.2,.8,8.6-(v+.6)*.63))],{ring:s>0?[[0,Y-2],[14.5,Y-2],[14.5,22],[0,30]]:[[0,Y-2],[14.5,Y-2],[14.5,30],[0,22]]});b.roof([[-40.2,s*21.9,21.9],[-26,s*21.9,21.9],[-26,s*7,30],[-40.2,s*7,30]])}
    b.prism(6,0,[[.9,50],[.9,53]],{n:8,ink:'#8fae9d',kind:PLAIN});spire(6,0,.95,53,61.5,{ink:'#8fae9d'})
  }

  function george(){
    const D=frameAt(-196.8,225),b=brickwork(k,{D,turn:TURN,fine:false,brick:'#a5705a',tile:'#935f4b'}),{window,niche,portal,spire}=b,Y=11.8
    nave(b,{u0:-28,u1:15.2,h:7.8,a:21.8,low:Y,eave:47,ridge:56.3,aisle:30.4,top:38.6,bays:6,skip:[[-9,9.5,1],[-9,9.5,-1]],tile:LEAD,discs:16})
    for(const s of [1,-1])saddle(b,[-8,7.6,s>0?7:-28.6,s>0?28.6:-7],Y-2,47,56.2,(f,i,end)=>{
      const m=f.long/2;if(!end)return [window(f,i===1?(s>0?17:4.6):(s>0?4.6:17),30,2.6,14,{n:3,steps:1,hood:false})]
      return (i===0)===(s>0)?[window(f,m,24,5,19,{n:4,steps:1}),portal(f,m,Y+.1,2.8,8,{steps:4}),]:[]
    },{along:false,tile:LEAD})
    for(const s of [1,-1]){const f=s>0?b.side([-8,28.6],[7.6,28.6]):b.side([7.6,-28.6],[-8,-28.6]),m=f.long/2;b.loose('#e6dfd0',()=>{for(const v of [-1.75,1.75])for(let j=0;j<12;j++){const t=j*.5236,P=(r,e)=>b.P(f,m+v+r*Math.cos(t+e),49.7+r*Math.sin(t+e),.12);k.quad(P(.3,-.2),P(1.55,-.2),P(1.55,.2),P(.3,.2))}for(const v of [-4.7,4.7])k.polygon(b.disc(.85,12).map(([p,q])=>b.P(f,m+v+p,43.6+q,.06)));for(let j=0;j<18;j++){const u=1+j*(f.long-2)/17;b.block(f,u-.2,u+.2,46.9,47.6,.08)}for(const [h,y] of [[1.7,51.9],[.8,53.6]])for(let u=-h;u<=h;u+=.55)b.block(f,m+u-.14,m+u+.14,y,y+.8,.08)})}
    for(const s of [1,-1])for(const u of [-8.2,7.8]){const [x,z]=[u,s*28.6];b.prism(x,z,[[1.2,Y-2],[1.2,48],[1.35,48.1],[1.35,49]]);spire(x,z,1.35,49,62.5,{ink:'#5d6466',ball:.16,mast:.8})}
    // The old choir, lower and with a straight end.
    nave(b,{u0:15.2,u1:35.4,h:6.4,a:15.4,low:Y+1,eave:38.4,ridge:47.4,aisle:28.6,top:32,bays:3,skip:[]})
    const E=b.side([35.4,15.4],[35.4,-15.4]);b.wall(E,0,0,[window(E,15.4,Y+7,5,16,{n:4,steps:1}),window(E,4.4,Y+5,2.6,10,{n:2,steps:1}),window(E,26.4,Y+5,2.6,10,{n:2,steps:1}),...[-3,-1.5,0,1.5,3].map(v=>niche(E,15.4+v,39.2,.9,6-Math.abs(v)*1.3))],{ring:[[0,Y-2],[30.8,Y-2],[30.8,28.6],[21.8,32],[21.8,38.4],[15.4,47.4],[9,38.4],[9,32],[0,28.6]]});b.coping({...E,at:(u,o)=>E.at(u+9,o),long:12.8},38.4,47.5,{w:.5})
    b.wall(b.side([15.2,7.8],[15.2,-7.8]),0,0,[],{ring:[[0,38],[15.6,38],[15.6,47],[7.8,56.2],[0,47]]})
    // The stump of the tower with its glass platform.
    const [S,,N,W]=b.sides([[-43.6,8.4],[-28,8.4],[-28,-8.4],[-43.6,-8.4]]);for(const f of [S,N])b.wall(f,Y-3,48.2,[window(f,7.8,33,2.6,11,{n:2,steps:1})]);b.wall(b.side([-28,8.4],[-28,-8.4]),36,51,[]);b.wall(W,Y-3,48.2,[portal(W,8.4,Y-1,3.6,10,{steps:5}),window(W,8.4,25,3.4,14,{n:3,steps:1}),niche(W,3.6,25,1.6,12),niche(W,13.2,25,1.6,12)])
    b.roof([[-43.6,8.4,48],[-28,8.4,48],[-28,-8.4,48],[-43.6,-8.4,48]],LEAD);b.loose('#9fb4bd',()=>k.solid([[-41,-5],[-31,-5],[-31,5],[-41,5]].map(q=>D(...q)).reverse(),48,51,{}));for(const f of b.sides([[-43.4,8.2],[-28.2,8.2],[-28.2,-8.2],[-43.4,-8.2]]))b.loose('#5d666b',()=>{for(const y of [48.7,49.3])b.block(f,0,f.long,y,y+.07,.05,-.02)})
    for(const s of [1,-1]){const f=s>0?b.side([-43.6,21.8],[-28,21.8]):b.side([-28,-21.8],[-43.6,-21.8]),w=s>0?b.side([-43.6,8.4],[-43.6,21.8]):b.side([-43.6,-21.8],[-43.6,-8.4]);b.wall(f,Y-3,30.4,[window(f,7.8,Y+4,3,12,{n:3,steps:1})]);b.wall(w,0,0,[window(w,6.7,Y+4,3,12,{n:3,steps:1})],{ring:s>0?[[0,Y-3],[13.4,Y-3],[13.4,30.4],[0,38.6]]:[[0,Y-3],[13.4,Y-3],[13.4,38.6],[0,30.4]]});b.roof([[-43.6,s*22.2,30.3],[-28,s*22.2,30.3],[-28,s*8.4,38.6],[-43.6,s*8.4,38.6]])}
    b.prism(0,0,[[1.1,55.4],[1.1,58.4]],{n:8,ink:'#8b8f90',kind:PLAIN});spire(0,0,1.15,58.4,70,{ink:'#5d6466'})
  }

  function mary(){
    const D=frameAt(-49.6,166.7),b=brickwork(k,{D,turn:TURN,fine:false,brick:'#9c6650',tile:'#935f4b'}),{window,niche,portal,clock}=b,Y=14.4,F=[33,45,57,69]
    saddle(b,[-7.2,7.2,-8.2,8.2],Y-2,81.6,93.8,(f,i,end)=>{const m=f.long/2;return [...F.flatMap((y,j)=>i===1&&j===0?[]:[-2.5,2.5].map(v=>window(f,m+v,y+1,j===3?2.1:1.9,j===3?9:7.6,{n:2,steps:1,hood:false,panel:j===3||(i+j)%2?undefined:'#c9b7a0'}))),...i===3?[portal(f,m,Y+.1,3.2,9,{steps:5})]:[],]},{friezes:[31.6,43.6,55.6,67.6],roofed:false})
    // Four gables with clocks carry a crossed roof; pale stones mark the corners.
    for(const f of b.sides([[-7.2,8.2],[7.2,8.2],[7.2,-8.2],[-7.2,-8.2]])){clock(f,f.long/2,85,2.35,.24);b.loose('#d8cdb4',()=>b.strip(f,b.disc(2.5,20).map(([p,q])=>[f.long/2+p,82.5+q]).concat([[f.long/2,82.5]]),.2,.26));b.loose('#cfc4ae',()=>{for(let y=33,i=0;y<80;y+=1.5,i++)for(const u of [.45,f.long-.45])b.block(f,u-.45+(i%2)*.1,u+.45-(i%2)*.1,y,y+.55,.07,-.02)})}
    for(const p of [-1,1])for(const q of [-1,1])for(const G of [[p*7.4,0,93.8],[0,q*8.4,93.8]])b.roof([[p*7.4,q*8.4,81.4],G,[0,0,93.8]],{ink:'#67806f',kind:PLAIN})
    // Rooms beside the tower, once the west end of the aisles.
    for(const s of [1,-1]){const O=19.4,f=s>0?b.side([-7.2,O],[7.2,O]):b.side([7.2,-O],[-7.2,-O]);b.wall(f,Y-2,31.2,[window(f,3.8,Y+4,2.4,10,{n:2,steps:1}),window(f,10.6,Y+4,2.4,10,{n:2,steps:1})]);b.frieze(f,30.2,{every:1.9,h:.7})
      for(const e of [1,-1]){const w=(e>0)===(s>0)?b.side([e*7.2,s*O],[e*7.2,s*8.2]):b.side([e*7.2,s*8.2],[e*7.2,s*O]),out=(e>0)===(s>0);b.wall(w,0,0,e<0?[window(w,5.6,Y+4,2.6,10,{n:2,steps:1})]:[],{ring:out?[[0,Y-2],[11.2,Y-2],[11.2,39],[0,31.2]]:[[0,Y-2],[11.2,Y-2],[11.2,31.2],[0,39]]})}
      b.roof([[-7.2,s*(O+.4),31],[7.2,s*(O+.4),31],[7.2,s*8.2,39],[-7.2,s*8.2,39]])}
    // The outline of the lost nave and choir in low walls of brick.
    b.paint('#9c6650',()=>{const wall=[[7.5,19.4],[42,19.4],[56,12],[62,0],[56,-12],[42,-19.4],[7.5,-19.4]];wall.slice(1).forEach((q,i)=>k.beam(b.at([...wall[i],Y+.35]),b.at([...q,Y+.35]),.9,.9));for(const s of [1,-1])for(let i=0;i<6;i++){const [x,z]=D(12+i*6,s*7);k.cone(x,z,.9,.9,Y-1,Y+.7,8)}})
  }
}
export const isChurch=(x,z)=>[[139,-320],[-200,225],[-49,167]].some(([a,b])=>Math.hypot(a-x,b-z)<4)
