import {surveyed} from './survey.js'
import {isles} from './isles.js'
import {arc,at,CLOTH,frame,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'
import {face} from './facade.js'

// Bunratty Castle, drawn by hand on outlines from OpenStreetMap; heights are scaled from photographs, about one metre off. Level 0
// is the yard, about 6 m above the sea. In the frame of the tower house a runs north and b east.
const STONE='#b0ab9e',TRIM='#b9b3a3',ROOF='#6a6d70'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,sash,stack,door,rampart,gun,flag}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,loose}=m,u=k.using
  const f=frame(-.4,0,23.7),g=(a,b)=>at(f,a,b),box=(a0,a1,b0,b1)=>[g(a0,b0),g(a0,b1),g(a1,b1),g(a1,b0)]
  // The four sides of a box as walls seen from outside, N and S along b, E and W along a, u counted from the left.
  const sides=(a0,a1,b0,b1)=>({N:face(g(a1,b1),g(a1,b0)),S:face(g(a0,b0),g(a0,b1)),E:face(g(a0,b1),g(a1,b1)),W:face(g(a1,b0),g(a0,b0))})
  const light={n:1,w:.62,h:1.9,kind:'rect',back:'glass',deep:.35,over:false,sill:true,frame:[TRIM,.16],bars:[1,3,TRIM]},pair={...light,n:2,w:.6,h:2.7,gap:.16,bars:[1,3,TRIM]},slit={...light,w:.25,h:1.1,back:'dark',bars:undefined}
  /** Irish battlements: a breastwork from a to b, on it merlons that rise in two steps. */
  const crest=(e,y,{low=1.1,step=.85,wide=1.9,ends=true}={})=>{
    const n=Math.max(2,Math.round(e.long/(wide+.75))),w=e.long/n,bit=(a,b,y0,y1)=>k.solid([e.at(a,.04),e.at(b,.04),e.at(b,-.5),e.at(a,-.5)],y0,y1,{under:false});bit(0,e.long,y,y+low)
    loose(TRIM,PLAIN,()=>m.block(e,0,e.long,y-.32,y-.08,.14))
    for(let i=0;i<=n;i++){if(!ends&&(!i||i===n))continue;const c=i*w,h=wide/2,a=Math.max(0,c-h),b=Math.min(e.long,c+h),corner=!i||i===n;bit(a,b,y+low,y+low+step);bit(corner&&!i?0:c-h*.5,corner&&i?e.long:c+h*.5,y+low+step,y+low+step*2+(corner?.35:0))}
  }
  u({ink:STONE,kind:RUBBLE},()=>{
    u(story(['Corner towers','Ecktürme'],['Four square towers with six storeys of small rooms and stairs stand at the corners. The stepped battlements are typical of Irish tower houses and were made anew in the restoration of the 1950s.','Vier quadratische Türme mit sechs Geschossen kleiner Räume und Treppen stehen an den Ecken. Die gestuften Zinnen sind typisch für irische Wohntürme und entstanden bei der Wiederherstellung in den 1950er-Jahren neu.']),()=>{
      for(const n of [1,-1])for(const e of [1,-1]){
        const q=[n>0?6.9:-14,n>0?14:-6.9,e>0?3.2:-10.3,e>0?10.3:-3.2],s=sides(...q),r=box(...q),end=n>0?s.N:s.S,out=e>0?s.E:s.W,five=at_=>[[2.8,[at_],{...light,h:1.9}],[7.6,[at_],{...light,h:1.9}],[12.2,[at_],{...light,h:2.1}],[17.4,[at_],{...light,h:2.3}],[21.8,[at_],{...light,n:2,w:.55,gap:.12,h:1.25,bars:[1,2,TRIM]}]]
        k.solid(r,-2,24.4,{out:.55,top:['#8d897d',PAVING],openings:[...rows(end,five(end.long*.5)),...rows(out,five(out.long*(n*e>0?.42:.58)))]})
        for(const w of Object.values(s))crest(w,24.4)
        // A low roof with a stair head behind the battlements.
        const c=g((q[0]+q[1])/2,(q[2]+q[3])/2);u({ink:ROOF,kind:SLATE},()=>k.roof(frame(...c,23.7),4.6,4.6,24.5,1.5,{over:0,hip:2.2}))
      }
    })
    u(story(['Great Hall','Große Halle'],['Three storeys lie between the towers: a vaulted main guard below, above it the Great Hall of the earls of Thomond, about 8 m high up to the open timber roof, and cellars at the bottom.','Zwischen den Türmen liegen drei Geschosse: unten Keller, darüber der gewölbte Raum der Wache und oben die große Halle der Grafen von Thomond, etwa 8 m hoch bis zum offenen Dachstuhl.']),()=>{
      const q=[-10.2,10.2,-7.6,7.6],r=box(-10.2,10.2,-3.3,3.3),mid=box(-7,7,-7.6,7.6),s=sides(-7,7,-7.6,7.6),ends=sides(...q)
      k.solid(mid,-2,19.2,{out:.4,top:['#8d897d',PAVING],openings:[...rows(s.W,[[.1,[10.8],{...door,w:1.2,h:2.2}],[4.2,[9.8],{...pair,h:2.2}],[8,[11.2],slit],[12,[1.6,12.2],pair]]),...rows(s.E,[[4.4,[9],{...pair,h:2.2}],[7.6,[3,11],slit],[12,[3.4,10.6],pair]])]})
      crest(s.E,19.2,{ends:false});crest(s.W,19.2,{ends:false})
      k.solid(r,-2,19.2,{openings:[...rows(ends.N,[[2.6,[7.6],{...door,kind:'pointed',w:1.5,h:2.7,over:true}],[8.6,[7.6],pair]]),...rows(ends.S,[[1.2,[7.6],slit],[4.4,[7.6],{...pair,n:3,w:.5,h:3.8,bars:[1,2,TRIM]}],[12.2,[7.6],{...pair,n:1,w:1.7,h:4.6,kind:'pointed',over:true,frame:undefined,bars:[3,3,TRIM]}]])]})
      // The slate roof with its eight-sided vent, and the chimney of the hall.
      u({ink:ROOF,kind:SLATE},()=>k.roof(frame(...g(0,0),23.7),19.6,11.4,19.3,4.6,{over:0}))
      for(const n of [1,-1])loose(STONE,RUBBLE,()=>k.plate(frame(...g(n*9.6,0),113.7),[[-5.7,19.2],[5.7,19.2],[0,23.9]],[],.6))
      const c=g(-1.5,0);loose('#6e675b',WOOD,()=>k.solid(arc(...c,.85,22.5,382.5,8),23,25.6));u({ink:ROOF,kind:SLATE},()=>k.cone(...c,1.15,.05,25.5,28.2,8));stack(...g(-6.6,5.2),113.7,1.6,19.2,25)
    })
    // Stair turrets above two of the towers, the southern one with the Irish flag.
    for(const [a,b] of [[-8.3,8.9],[8.3,8.9]]){const q=[a-1.35,a+1.35,b-1.35,b+1.35];k.solid(box(...q),24.4,29);for(const w of Object.values(sides(...q)))crest(w,29,{low:.4,step:.45,wide:.9})}
    {const [x,z]=g(-8.3,8.9);loose('#e4e2da',PLAIN,()=>k.cone(x,z,.08,.05,29,35,7));['#2f8f5b','#f3f1ea','#e08a3c'].forEach((ink,i)=>loose(ink,CLOTH,()=>{const q=[[x+i*.8,33.4,z+i*.12],[x+.8+i*.8,33.4,z+.12+i*.12],[x+.8+i*.8,34.8,z+.12+i*.12],[x+i*.8,34.8,z+i*.12]];k.quad(...q);k.quad(...[...q].reverse())}))}
    u(story(['High arches','Hohe Bögen'],['On the north and the south a high arch joins the two towers and carries rooms at the level of the upper hall. Behind the northern one steps and a drawbridge led to the entrance.','Im Norden und im Süden verbindet ein hoher Bogen die beiden Türme und trägt Räume auf der Höhe der oberen Halle. Hinter dem nördlichen führten Stufen und eine Zugbrücke zum Eingang.']),()=>{
      for(const n of [1,-1]){
        const a=n>0?[9.9,13.75]:[-13.75,-9.9],s=sides(a[0],a[1],-3.3,3.3),e=n>0?s.N:s.S,c=(a[0]+a[1])/2
        k.solid(box(a[0],a[1],-3.3,3.3),19.4,24.1,{top:['#8d897d',PAVING],openings:rows(e,n>0?[[20.4,[1.7,4.9],{...light,w:.8,h:2.1}]]:[[21.3,[3.3],{...light,n:6,w:.55,gap:.1,h:1.4,bars:[1,2,TRIM]}]])});crest(e,24.1,{low:.8,step:.55,wide:1.3,ends:false})
        const curve=Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return [3.3*Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.8,17.2+1.9*Math.sin(t)]})
        k.plate(frame(...g(c,0),113.7),[[-3.3,19.5],[-3.3,17.2],...curve.slice(1,-1).reverse(),[3.3,17.2],[3.3,19.5]],[],3.85)
      }
    })
    // Timber stair and bridge to the northern door.
    u({ink:'#7b6850',kind:WOOD,...story(['Entrance','Eingang'],['Wooden steps lead up to the door behind the northern arch, as the drawbridge once did.','Holzstufen führen zur Tür hinter dem nördlichen Bogen, wie einst die Zugbrücke.'])},()=>{
      const [d0,d1]=[g(10.3,0),g(14.2,0)];k.beam([d0[0],2.5,d0[1]],[d1[0],2.5,d1[1]],2.6,.2)
      for(let i=0;i<13;i++){const [x,z]=g(14.4+i*.34,0),[v,w]=g(14.7+i*.34,0);k.beam([x,2.4-i*.2,z],[v,2.4-i*.2,w],2.2,.12)}
      for(const b of [-1.1,1.1]){const q=[g(10.4,b),g(14.4,b),g(18.8,b)],y=[2.6,2.6,.1];for(const h of [.5,1])for(let i=0;i<2;i++)k.beam([q[i][0],y[i]+h,q[i][1]],[q[i+1][0],y[i+1]+h,q[i+1][1]],.08,.1);for(const [a,b_] of [[10.4,2.6],[12.4,2.6],[14.4,2.6],[16.6,1.3],[18.8,.1]]){const [x,z]=g(a,b);k.beam([x,ground(x,z)-.2,z],[x,b_+1.05,z],.12)}}
    })
    // Low walls of the yard and the bawn, following the ground.
    u(story(['Yard walls','Hofmauern'],['Low walls enclose the yard and the grass around the tower house. The river Owenogarney, which the tide fills from the Shannon, once made the place almost an island.','Niedrige Mauern umgeben den Hof und den Rasen um den Wohnturm. Der Fluss Owenogarney, den die Flut vom Shannon her füllt, machte den Ort einst fast zur Insel.']),()=>{
      const wall=(line,h)=>{const pts=[];line.forEach((q,i)=>{const o=line[i+1];if(!o)return pts.push(q);const n=Math.max(1,Math.round(Math.hypot(o[0]-q[0],o[1]-q[1])/6));for(let j=0;j<n;j++)pts.push([q[0]+(o[0]-q[0])*j/n,q[1]+(o[1]-q[1])*j/n])});rampart(pts.map(([x,z])=>[x,z,ground(x,z)-1.2,Math.max(ground(x,z)+h*.75,h+Math.min(.4,ground(x,z)*.5))]),{thick:.6,batter:.08})}
      wall([[16.1,-8.4],[18.6,-7.1],[18.2,-4.5],[9.7,16.6],[6.9,21.5],[3.1,24.5],[-2.5,24.9],[-19.9,18],[-34.7,16.1]],1.7)
      wall([[-46.5,5.8],[-29.2,-25.6],[-14,-20.2],[-4.8,-17]],1.7);wall([[-14,-20.2],[-8.8,-32.9],[-1.8,-35.7]],1.7);wall([[.4,-36.5],[11,-40.2],[16,-36.6],[18.2,-14.5]],1.9)
    })
  })
  // The yellow inn by the old bridge.
  u({ink:'#dcb552',kind:PLAIN,...story(['Durty Nelly’s','Durty Nelly’s'],['An old inn beside the bridge below the castle, painted yellow.','Ein altes, gelb gestrichenes Gasthaus an der Brücke unterhalb der Burg.'])},()=>{
    const {house}=isles(k,ground,{stone:'#dcb552',trim:TRIM,roof:ROOF}),y=-4,pane={...sash,w:1,h:1.25,bars:[2,2,'#efe9da']},way={...door,w:1,h:2.1}
    house(22.4,17,209.9,34.5,6.8,y,1.6,4.6,{crow:'',R:[[-1.1,[3,7,14,18,25,31],pane],[-1.6,[10.5,21.6],way]],L:[[-1.1,[4,9],pane]],E:[[-1.1,[2,4.8],pane]],S:[[-1.1,[3.4],pane]]})
    house(28.4,31,209.9,13.6,9,y,1.2,4.9,{crow:'',L:[[-1.6,[2.4,6.8,11],pane]],E:[[-1.6,[2.4,6.6],pane]],S:[[-1.6,[2.4,6.6],pane]]});house(32.8,-4.5,298,7.7,4.2,y,.9,2.9,{crow:'',R:[[-1.3,[2,5.6],pane]],L:[[-1.3,[2,5.6],pane]]})
    for(const [x,z] of [[26.5,10],[20,21.2],[16,28]])stack(x,z,119.9,1.2,3,6);house(28.8,16.6,119.9,8,5.6,y,1.4,4.2,{crow:'',E:[[-1.3,[1.6,4],pane]]})
  })
  loose(TRIM,PLAIN,()=>{for(const [x,z] of [[-1.8,-35.7],[.4,-36.5]])k.solid(rect(frame(x,z,20),.9,.9),ground(x,z)-1,2.6)})
  gun(8.6,-21,24);gun(1.6,-24,24);flag(...g(12.8,-9),25.4,5);for(const q of [[4,-24],[5.4,-23.4],[-24,-8],[10,24],[26,-24]])p.person(...q)
}

export const castle=surveyed({
  id:'bunratty',name:['Bunratty Castle','Bunratty Castle'],place:['Ireland','Irland'],spot:[-8.81203,52.69666],zero:6,survey:210,reach:150,office:'ie',seed:9,woods:[320,.02],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-17,10],[-7,-19],[17,-9],[29,-9],[38,-6],[38,26],[28,43],[6,34],[4,19]],"rise":[[0,0,0],[-16,-14,0],[16,-10,-0.4],[6,20,-0.2],[-20,10,0],[0,-26,-0.6],[12,-34,-1.2],[-30,-20,0.4],[-45,6,0.5],[-34,17,0.4],[4,32,-0.6],[24,-2,-1.8],[24,-28,-2.4],[16,-46,-2.8],[0,-42,-2.2],[-14,-36,-0.8],[36,2,-2.6],[26,22,-1.2],[40,-20,-4],[30,40,-3.4],[9,66,-3.4],[-21,87,-3.6],[62,18,-4.4],[60,40,-3.2],[60,66,-1],[62,-60,-4.4],[90,-106,-4.4],[116,-69,-4.4],[90,-10,-3.6],[-60,30,1],[-60,-40,1.4],[-40,-80,2],[20,-90,-1.6],[-20,60,-0.6],[0,48,-0.9],[-46,60,0.6]],"paving":[[[-6,-19],[4,-15],[8,-22],[3,-34],[-2,-34],[-8,-26]],[[-40,30],[-20,28],[6,36],[10,27],[2,26],[-20,20],[-38,19]]]},
  soil:{uGrass:'#64843f',uDry:'#8b9552',uSoil:'#7f755d',uRock:'#8b877c',uTree:'#4a6335',uPath:'#aaa28f'},air:['#86a9c9','#dfe6e8'],sun:[215,38],
  look:{wall:['#d8cfb6',PLAIN],roof:['#6d6a66',SLATE],trim:'#e8e2d2',eaves:.3,windows:{wide:1,high:1.4,every:3.2,story:2.8}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['A tower house of the 15th century with four corner towers beside a tidal river.','Ein Wohnturm des 15. Jahrhunderts mit vier Ecktürmen an einem Fluss mit Ebbe und Flut.']]],
  home:[[0,11,0],164,7,80],mini:{view:[[0,8,0],58,26,120],foot:-8},
  sights:[
    [['North arch and entrance','Nordbogen und Eingang'],[2,10,-8],24,5,52],[['West side','Westseite'],[-2,9,0],306,6,66],[['Across the inn','Über das Gasthaus hinweg'],[2,8,4],100,14,90],[['South arch','Südbogen'],[-2,9,8],204,6,56],
    [['Battlements and hall roof','Zinnen und Hallendach'],[0,21,0],70,28,44],[['Across the river','Über den Fluss'],[0,6,0],140,6,150],[['From above','Von oben'],[0,2,0],30,52,150]
  ],
  story:[
    ['Normans built the first castles here from about 1250, near an older Viking trading place. The MacNamara put up the present tower house around 1425. By 1475 it belonged to the O’Brien, who became earls of Thomond and laid out famous gardens and a deer park.','Normannen bauten hier ab etwa 1250 die ersten Burgen, nahe einem älteren Handelsplatz der Wikinger. Die MacNamara errichteten den heutigen Wohnturm um 1425. Um 1475 gehörte er den O’Brien, die Grafen von Thomond wurden und berühmte Gärten und einen Wildpark anlegten.'],
    ['In 1646 the castle was besieged and fell to the Irish Confederates. Later the Studdert family lived in it, then in a new house nearby, and the roof of the hall fell in. Lord Gort bought the ruin in 1954 and had it restored by the architect Percy le Clerc. Since 1960 it has been open to visitors.','1646 wurde die Burg belagert und fiel an die irischen Konföderierten. Später wohnte die Familie Studdert darin, dann in einem neuen Haus in der Nähe, und das Dach der Halle stürzte ein. Lord Gort kaufte die Ruine 1954 und ließ sie vom Architekten Percy le Clerc wiederherstellen. Seit 1960 ist sie für Besucher offen.']
  ],
  about:['Outlines come from OpenStreetMap. No open laser scan could be read for this place, so the heights of the tower house are scaled from photographs, about one metre off, and the ground close to it is estimated. Three sides follow photographs; most windows of the east side are estimated. Neighbouring houses are simple bodies with estimated heights and windows added by rule.','Die Umrisse stammen aus OpenStreetMap. Für diesen Ort ließ sich kein offener Laserscan lesen, daher sind die Höhen des Wohnturms aus Fotografien abgemessen, auf etwa einen Meter genau, und das Gelände ringsum ist geschätzt. Drei Seiten folgen Fotografien; die meisten Fenster der Ostseite sind geschätzt. Die Nachbarhäuser sind einfache Körper mit geschätzten Höhen und Fenstern nach Regeln.'],
  sources:[['Buildings of Ireland, Bunratty Castle','https://www.buildingsofireland.ie/buildings-search/building/20406204/bunratty-castle-bunratty-east-county-clare'],['Clare County Library, Earthworks and castle of Bunratty','https://clarelibrary.ie/eolas/coclare/archaeology/earthworks_and_castle_bunratty.htm']]
})
