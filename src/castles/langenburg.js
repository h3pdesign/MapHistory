import {strip} from './upper.js'
import {chance} from './ruin.js'
import {pave,SIDE,surveyed} from './survey.js'
import {carpenter,F,front,leaves,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,DARK,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,TURF,WATER,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground and from the air; outlines, eaves, ridges and towers were read in the 3D survey, the surface
// model and the aerial picture of Baden-Württemberg. Places are [x, z] in metres to the east and south of the court, level 0 is its paving.
const WHITE='#eee8da',CREAM='#ece2c4',FIELD='#d8cba6',OCHRE='#c2a876',STONE='#b6a98f',GREY='#9f9580',PALE='#cdbf9f',TILE='#8b6654',NEW='#b0694c',SLATES='#565c66',BROWN='#4a3a2f',GRAVEL='#cbc2b0',LAWN='#6f8c46',HEDGE='#46662f'
/** Towers: middle and radius. */
const NE=[33.9,-29.1,7.1],SE=[33.5,18.5,6.5],SW=[-45.6,13.9,5.7],NW=[-48,-25.3,5.1],BELL=[15,-2.7,2.85],STAIR=[-27.9,-8.2,2.6],ORIEL=[.2,-11.5,1.75]
const COURT=[[-34.6,8.4],[9.6,4.9],[15.8,4.6],[15.6,-13.6],[-1.8,-11.2],[-26.1,-9.4],[-34.6,-6.4]],FORE=[[1.7,8.9],[28.2,6.2],[28.6,14.8],[27.1,19.2],[21,26.4],[13,22.6],[8,22.6],[3.6,17.6],[2.7,15.5]],NORTH=[[-43.4,-16.3],[-43.4,-26.4],[-41.6,-25.6],[-31,-25.2],[-11.6,-27.1],[-1.8,-28.2],[15.1,-30.4],[22.3,-30.6],[23.5,-33.5],[28.6,-33.5],[28,-24],[26.5,-22],[-5.4,-19.6],[-35.4,-17.1]],GARDEN=[[-17.6,16.6],[-17.9,22.3],[-15.9,26.8],[-10.2,31],[-2.4,33],[4.8,35.6],[8.3,36],[8.7,34.4],[21.3,35.6],[22.2,26],[13,22.6],[8,22.6],[3.6,17.6],[2.7,15.5]],BASTION=[[-56,-7.4],[-64.8,-6.3],[-68.2,-3],[-69.8,1.2],[-69.6,5.6],[-67,9.8],[-56,9]]
const MOAT=[[34.3,-21.5],[42.5,-34],[43.4,-44],[47.2,-42.4],[51.2,-31.3],[49.5,-11.9],[49.1,24],[52.4,35.2],[35,31.2],[40.4,20],[34.4,11]]
const TREES=[[58,-24,18],[66,-24,20],[62,-31,15],[70,-19,11],[60,-6,9],[66,-3.6,7],[70,-7,6.4],[55,21,5.6],[17.6,26.6,6.6],[118,-3,9.6],[129,-4,8],[141,-5,9.6],[153,-7,9.4],[165,-8,10.4],[84,-14,14],[92,-20,13],[100,-29,16]]
/** Ways between the bridges. */
const WAYS=[[[49.4,9.9],[56,10.4],[56,14],[59,17.4],[64,17.4],[66.6,14],[67,9.4],[72.4,8.9],[72.4,3.8],[66,3.2],[60,2],[57.4,-3],[56.4,-12],[55,-20],[52,-23],[52.4,-9],[52,1],[49.4,4.4]],[[60.6,17],[61.6,17],[63.4,25],[62.4,25]],[[88.6,8],[88.6,-1],[92,-1.6],[103,-5],[104,-19],[107,-21],[108,-14],[172,-20],[172,1.6]]]
/** The baroque garden lies level. */
const PARTERRE=[[91,9],[91,30.6],[168,28.6],[168,3]]
const mix=(a,b,t)=>a+(b-a)*t,on=(x,z,r,b)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r],P=([x,z],y)=>[x,y,z]
// Letters of the inscription below the eaves, each stroke from one point to another on a grid of two by four.
const ABC={A:'0014,1420,0222',C:'2414,1403,0301,0110,1020',D:'0004,0413,1322,2221,2110,1000',E:'2404,0400,0020,0212',G:'2414,1403,0301,0110,1021,2122',H:'0004,2024,0222',I:'1014',L:'0400,0020',M:'0004,0412,1224,2420',N:'0004,0420,2024',O:'1403,0301,0110,1021,2123,2314',P:'0004,0414,1423,2312,1202',R:'0004,0414,1423,2312,1202,1220',S:'2314,1403,0312,1221,2110,1001',T:'0424,1410',V:'0410,1024',X:'0024,0420',B:'0004,0414,1423,2312,1202,1221,2110,1000',F:'0004,0424,0212','.':'1011'}

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>!(x>-59&&x<54&&z>-47&&z<(x<-16?20.6:36)||x>50&&x<104&&z>-34&&z<44||x>92&&x<176&&z>-26&&z<31))
  data.around.areas=data.around.areas.filter(([n,[r]])=>n!==1&&n!==3||Math.hypot(...r[0])>180)
  // The gardens between the moats are lawns; the survey takes them for a yard, as walls enclose them.
  {const q=data.around.paved,n=Math.sqrt(q.length);for(let z=-50;z<44;z+=.5)for(let x=49;x<176;x+=.5)if(x<74||x>88&&x<100&&z<0||x>88&&z>9&&z<32)q[Math.floor((z/SIDE+.5)*n)*n+Math.floor((x/SIDE+.5)*n)]=0}
  for(const w of WAYS)pave(data,w)
  const m=carpenter(k,{stone:STONE,trim:OCHRE,roof:TILE,bar:'#e9e4d8'}),{loose,block,arch,pane}=m
  const {u,item,wall,roof:cover,up,tiers,quoins}=scrollwork(k,m,ground,{wall:WHITE,trim:OCHRE,tile:TILE,slate:SLATES})
  const roof=(list,ink=TILE)=>u({ink,kind:TILES,loose:'roof'},()=>list.forEach(q=>q.length===4?(up([q[0],q[1],q[2]]),up([q[0],q[2],q[3]])):up(q)))
  const plain=(ink,draw)=>loose(ink,PLAIN,draw),lid=(ring,y,ink,kind)=>u({ink,kind},()=>k.lid(ring,y)),grass=(ring,y,ink=LAWN)=>lid(ring,y,ink,TURF)
  const ridge=(list,ink='#7e503f')=>loose(ink,TILES,()=>{for(let i=1;i<list.length;i++)k.beam(list[i-1],list[i],.3,.2)})
  const lathe=(cx,cz,rows,n=12,turn=0)=>{const q=(i,[r,y])=>{const a=(i/n*360+turn)/57.2958;return [cx+Math.sin(a)*r,y,cz-Math.cos(a)*r]};for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)rows[j][0]<.02?k.polygon([q(i+1,rows[j-1]),q(i,rows[j-1]),q(i,rows[j])]):k.quad(q(i+1,rows[j-1]),q(i,rows[j-1]),q(i,rows[j]),q(i+1,rows[j]))}

  /* ---- Windows ---- */
  /** One window with a stone frame: kind 'rect' or 'segment', whose frame follows its curved head. */
  const win=(f,c,y,w=1.2,h=1.9,{kind='rect',ink=OCHRE,bars=[2,h>2.2?5:4],n=1,rim=.17}={})=>{
    if(kind==='rect')return pane(f,c,y,w,h,{ink,bars:[...bars],n,gap:.16,frame:rim})
    plain(ink,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.1)-.1,c+s*(w/2+.1)+.1,y-.05,y+h-w*.16,.08);block(f,c-w/2-.32,c+w/2+.32,y-.26,y-.05,.16);let a;for(let i=0;i<=6;i++){const t=i/3-1,e=spot(f,c+t*(w/2+.1),.03,y+h-w*.2*t*t+.08);if(a)k.beam(a,e,.12,.24);a=e}})
    return m.lights(f,c,y,{n:1,w,h,kind,deep:.3,back:'pane',over:false,sill:false,bars:[...bars,'#e9e4d8']})
  }
  const wins=(f,us,y,w,h,o)=>us.flatMap(c=>win(f,c,y,w,h,o)),twin=(f,us,y,w=.72,h=1.8,o)=>wins(f,us,y,w,h,{n:2,...o})
  const arched=(f,c,y,w,h,back='door',ink=OCHRE,deep=.6)=>{plain(ink,()=>arch(f,c,y,y+h-w/2,w/2,.3,.1,12));return [[f.at(c),y,'round',w,h,deep,back]]}
  const course=(f,y,ink=OCHRE,h=.2,o=.12,a=0,b=f.long)=>plain(ink,()=>block(f,a,b,y,y+h,o))
  const cornice=(f,y,ink='#a8946b',a=0,b=f.long)=>plain(ink,()=>{block(f,a-.05,b+.05,y-.5,y-.25,.16);block(f,a-.1,b+.1,y-.25,y,.34)})
  const pipe=(f,c,y0,y1)=>loose('#5b5349',IRON,()=>{const [x,z]=f.at(c,.16);k.cone(x,z,.07,.07,y0,y1,5)})
  /** A small dormer with a hipped hood on a slope: f runs along the eaves, the slope rises from e to t over run metres. */
  const hatch=(f,c,y,[e,t,run],w=1,ink=TILE)=>{const back=(y-e)/(t-e)*run,g=f.part(0,f.long,-back),d=.95/((t-e)/run);loose('#ded5c0',PLAIN,()=>block(g,c-w/2,c+w/2,y-.1,y+.9,.05,-d));loose('#3b434a',GLASS,()=>k.quad(spot(g,c-w*.3,.08,y+.12),spot(g,c+w*.3,.08,y+.12),spot(g,c+w*.3,.08,y+.76),spot(g,c-w*.3,.08,y+.76)));plain('#ece6d8',()=>{block(g,c-.03,c+.03,y+.12,y+.76,.1);block(g,c-w*.3,c+w*.3,y+.42,y+.47,.1)})
    const q=(a,o,v)=>spot(g,c+a,o,v),r=w/2+.2;roof([[q(-r,.3,y+.86),q(r,.3,y+.86),q(0,-.25,y+1.4)],[q(r,.3,y+.86),q(r,-d-.1,y+.92),q(0,-d*1.5,y+1.4),q(0,-.25,y+1.4)],[q(-r,-d-.1,y+.92),q(-r,.3,y+.86),q(0,-.25,y+1.4),q(0,-d*1.5,y+1.4)]],ink)}
  const stack=(x,z,y0,y1,w=.9,l=1.2,ink='#cfc6b2')=>{const q=[[x-w/2,z-l/2],[x-w/2,z+l/2],[x+w/2,z+l/2],[x+w/2,z-l/2]];u({ink,kind:PLASTER,loose:'roof'},()=>k.solid(q,y0,y1));plain('#8d8372',()=>k.solid(q.map(([a,b])=>[x+(a-x)*1.25,z+(b-z)*1.25]),y1,y1+.16))}
  const say=(f,text,a,b,y,h)=>{const n=text.length,s=(b-a)/n,w=Math.min(h*.62,s*.74);plain('#d9cda9',()=>[...text].forEach((l,i)=>ABC[l]?.split(',').forEach(t=>{const [x0,y0,x1,y1]=[...t].map(Number),q=(x,v)=>[a+(i+.5)*s+(x/2-.5)*w,y+v*h/4],[c,d]=q(x0,y0),[e,g]=q(x1,y1),r=Math.hypot(e-c,g-d)||1,o=-(g-d)/r*h*.07,j=(e-c)/r*h*.07;k.quad(spot(f,c-o,.09,d-j),spot(f,e-o,.09,g-j),spot(f,e+o,.09,g+j),spot(f,c+o,.09,d+j))})))}

  /** The foot of a roof along the face f, from half a metre before it to 0.6 behind, only between the gables: spans [[a, b]...]; it rises by s. */
  const skirt=(f,y,s,spans,ink)=>roof(spans.map(([a,b])=>[spot(f,a,.5,y-.02),spot(f,b,.5,y-.02),spot(f,b,-.62,y+.62*s),spot(f,a,-.62,y+.62*s)]),ink)

  /* ---- Galleries ---- */
  /** A breastwork of pierced stone, o metres before the face f, from a to b on the floor y. */
  const fret=(f,a,b,y,o,h=1.05)=>plain(PALE,()=>{block(f,a,b,y,y+.16,o+.1,o-.14);block(f,a,b,y+h-.16,y+h,o+.12,o-.16);const m=Math.max(1,Math.round((b-a)/2.5)),e=(b-a)/m;for(let i=0;i<=m;i++)block(f,Math.max(a,a+i*e-.14),Math.min(b,a+i*e+.14),y,y+h+.04,o+.13,o-.17)
    const q=(c,t,r)=>spot(f,c+Math.cos(t)*r,o-.02,y+h/2+Math.sin(t)*r),n=Math.max(1,Math.round((e-.28)/.78)),d=(e-.28)/n;for(let i=0;i<m;i++)for(let j=0;j<n;j++){const c=a+i*e+.14+(j+.5)*d;for(let s=0;s<6;s++)k.beam(q(c,s*1.0472,.25),q(c,s*1.0472+1.0472,.25),.13,.09);for(let s=0;s<4;s++)k.beam(q(c,.7854+s*1.5708,.24),q(c,.7854+s*1.5708,.47),.13,.09)}})
  /** Pairs of rolled brackets that carry a floor out metres before f. */
  const brackets=(f,a,b,y,out,every=1.75,ink=STONE)=>plain(ink,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;for(let i=0;i<n;i++){const c=a+(i+.5)*e;block(f,c-.2,c+.2,y-.42,y,out,-.1);block(f,c-.18,c+.18,y-.84,y-.42,out*.66,-.1);block(f,c-.16,c+.16,y-1.25,y-.84,out*.34,-.1);const [x,z]=f.at(c,out*.8);k.cone(x,z,.16,.2,y-.6,y-.42,6)}})
  const floor=(f,a,b,y,out)=>{u({ink:'#b3a78f',kind:PAVING,loose:true},()=>k.solid([f.at(a,-.1),f.at(b,-.1),f.at(b,out),f.at(a,out)].reverse().reverse(),y-.24,y))}
  const gallery=(f,a,b,y,out,every)=>{floor(f,a,b,y,out);brackets(f,a,b,y-.24,out,every);fret(f,a,b,y,out)}

  /* ---- Round towers ---- */
  /** A round tower in n flat faces; ops: [bearing, f, u] => openings, by bearings; rows: [[y0, y1, ink, kind]]. */
  function drum([x,z,r],n,parts,wanted=[]){
    const R=r/Math.cos(Math.PI/n),e=360/n;for(let i=0;i<n;i++){const b=(i+.5)*e,f=F(on(x,z,R,b+e/2),on(x,z,R,b-e/2)),list=wanted.filter(q=>Math.floor((((q[0]%360)+360)%360)/e)===i);for(const [y0,y1,ink,kind] of parts)wall(f,y1,list.flatMap(q=>q[1]>=y0&&q[1]<y1?q[2](f,f.long/2,q[1]):[]),{ink,kind,y0})}
  }
  /** Rough blocks that stand out of a round wall between y0 and y1 (a height or a function of the bearing). */
  const boss=([x,z,r],y0,y1,{share=.6,h=.52,free=[],out=.16,inks=[STONE,GREY,'#aca087']}={})=>{const lists=inks.map(()=>[]);for(let y=y0,j=0;y<(typeof y1==='number'?y1:99)&&j<60;y+=h,j++){const n=Math.round(r*6.28/1.15);for(let i=0;i<n;i++){const a=(i+(j%2)/2+.18*chance(i,j,2))*360/n,w=360/n*(.34+.1*chance(i,j)),top=typeof y1==='number'?y1:y1(a);if(y+h>top+.5*chance(i,j,5)||chance(j,i,7)*.5+.5>share||free.some(([b,c,d,e])=>Math.abs((a-b+540)%360-180)<e+w&&y+h>c&&y<d))continue;lists[Math.floor(Math.abs(chance(i,j,9))*.999*inks.length)].push([a,w,y,y+h*.86,out*(.7+.5*chance(j,i,3))])}}
    lists.forEach((l,i)=>plain(inks[i],()=>{for(const [a,w,y,t,o] of l){const q=(b,v,d)=>P(on(x,z,r+d,b),v),A=[q(a+w,y,.03),q(a-w,y,.03),q(a-w,t,.03),q(a+w,t,.03)],B=[q(a+w*.8,y+.07,o+.05),q(a-w*.8,y+.07,o+.05),q(a-w*.8,t-.06,o+.05),q(a+w*.8,t-.06,o+.05)];k.quad(...B);for(let s=0;s<4;s++){const e=(s+1)%4;k.quad(A[s],A[e],B[e],B[s])}}}))}
  const ring=([x,z,r],y,h=.2,out=.14,ink=OCHRE,n=32)=>plain(ink,()=>k.cone(x,z,r+out,r+out,y,y+h,n))
  /** An eight-sided lantern of slate with its hood and spike on top of a round tower. */
  const lantern=(x,z,y,r=2.5,h=2.3)=>{u({ink:'#4d525b',kind:SLATE,loose:'roof'},()=>lathe(x,z,[[r,y],[r,y+h]],8,22.5));for(let i=0;i<8;i++){const f=F(on(x,z,r,(i+.5)*45+22.5+22.5),on(x,z,r,(i+.5)*45));loose('#2b2622',DARK,()=>block(f,f.long/2-.36,f.long/2+.36,y+.75,y+h-.35,.04));plain('#5d4a3b',()=>{for(const s of [-1,1])block(f,f.long/2+s*.42-.06,f.long/2+s*.42+.06,y+.7,y+h-.3,.09)})}
    u({ink:SLATES,kind:SLATE,loose:'roof'},()=>{lathe(x,z,[[r+.62,y+h-.12],[r*.72,y+h+.85],[r*.5,y+h+1.15],[r*.46,y+h+1.9],[r*.17,y+h+2.7]],8,22.5);lathe(x,z,[[r*.17,y+h+2.7],[r*.27,y+h+2.8],[.07,y+h+5]],8,22.5)});plain('#4a4038',()=>k.cone(x,z,r+.6,r+.62,y+h-.3,y+h-.12,8));knob(x,y+h+4.9,z)}
  const knob=(x,y,z,h=2.4)=>plain('#54493f',()=>{k.cone(x,z,.05,.27,y,y+.22,8);k.cone(x,z,.27,.05,y+.22,y+.46,8);k.beam([x,y+.4,z],[x,y+h,z],.06)})
  /** Tiled roof of a round tower that curves in towards the top. */
  const bell=([x,z],rows,ink=TILE,n=32)=>u({ink,kind:TILES,loose:'roof'},()=>lathe(x,z,rows,n))

  item(['Main house','Hauptbau'],['The wide eastern wing faces the town. Medieval walls stand in its base; between 1756 and 1761 it was raised and got its calm Baroque front. It burned out in the night of 23 January 1963 and was rebuilt by 1966.','Der breite Ostflügel blickt zur Stadt. In seinem Sockel stecken mittelalterliche Mauern; zwischen 1756 und 1761 wurde er erhöht und erhielt seine ruhige barocke Front. In der Nacht zum 24. Januar 1963 brannte er aus und war bis 1966 wieder aufgebaut.'],mainHouse)
  item(['Gate wing','Torflügel'],['The way over the inner bridge leads through this wing into the outer court.','Der Weg über die innere Brücke führt durch diesen Flügel in den Vorhof.'],gateWing)
  item(['North-eastern gun tower','Nordöstlicher Geschützturm'],['Two mighty round towers with rough blocks guard the side of the town. In the 15th century they were made ready for cannons. This one, the Bed Tower, holds the Hall of the Four Seasons.','Zwei mächtige Rundtürme aus groben Buckelsteinen sichern die Stadtseite. Im 15. Jahrhundert wurden sie für Kanonen hergerichtet. In diesem, dem Bettenturm, liegt der Vier-Jahreszeiten-Saal.'],()=>gunTower(NE,-8.6,5.4,[-6,22,49,77,104,130],{high:4.6}))
  item(['South-eastern gun tower','Südöstlicher Geschützturm'],['The counterpart beside the bridge is plastered almost down to the moat.','Das Gegenstück neben der Brücke ist fast bis zum Graben verputzt.'],()=>gunTower(SE,-10,-.2,[50,102,154,206,258],{high:3.9,all:true}))
  item(['Bell tower','Glockenturm'],['The eight-sided stair tower of 1616 is called “Lug ins Land”. The stone stumps below its clock carried a walk with a wide view, until the main house grew too high beside it. Its weather vane bears the date 1616.','Der achteckige Treppenturm von 1616 heißt „Lug ins Land“. Die steinernen Kragsteine unter der Uhr trugen einen Umgang mit weiter Aussicht, bis der Hauptbau daneben zu hoch wurde. Seine Wetterfahne zeigt die Jahreszahl 1616.'],bellTower)
  item(['Balconies of the main house','Altane am Hauptbau'],['Three galleries of sandstone stand one above another beside the bell tower.','Drei Galerien aus Sandstein liegen neben dem Glockenturm übereinander.'],balconies)
  item(['Northern wing','Nordflügel'],['Count Philipp Ernst had the court rebuilt from 1610 to 1616, with scrolled gables and a gallery on brackets. A Latin inscription below the eaves names him and the six years of work. The great hall lies behind the upper windows.','Graf Philipp Ernst ließ den Hof von 1610 bis 1616 umbauen, mit Volutengiebeln und einer Galerie auf Konsolen. Eine lateinische Inschrift unter der Traufe nennt ihn und die sechs Jahre Bauzeit. Hinter den oberen Fenstern liegt der große Saal.'],northWing)
  item(['Stair towers','Treppentürme'],['Spiral stairs rise in the eight-sided tower in the corner and in the small one before the northern wing.','Im achteckigen Turm in der Ecke und im kleinen Turm vor dem Nordflügel steigen Wendeltreppen auf.'],stairTowers)
  item(['Western wing','Westflügel'],['It has a gable of its own over the court. A vaulted passage leads below its terrace to the bastion.','Er besitzt einen eigenen Giebel zum Hof. Unter seiner Terrasse führt ein gewölbter Durchgang zur Bastion.'],westWing)
  item(['Southern wing','Südflügel'],['The oldest arcades of the court carry a closed gallery with wide windows. Its great roof falls almost to the outer wall over the valley.','Die ältesten Arkaden des Hofes tragen einen geschlossenen Gang mit breiten Fenstern. Sein großes Dach reicht zum Tal hin fast bis auf die Außenmauer herab.'],southWing)
  item(['South house','Südbau'],['A house with four floors and a scrolled gable looks over the Jagst valley.','Ein viergeschossiges Haus mit Volutengiebel blickt über das Jagsttal.'],southHouse)
  item(['South-western tower','Südwestlicher Turm'],['The tall tower of rough blocks goes back to the Staufer period, when the castle was enlarged from 1235 on.','Der hohe Turm aus Buckelsteinen geht auf die Stauferzeit zurück, als die Burg ab 1235 erweitert wurde.'],southWest)
  item(['North-western tower and bastion','Nordwestlicher Turm und Bastion'],['A low round tower, a wall with a walk, and a bastion with a terrace close the castle towards the tip of the ridge.','Ein niedriger Rundturm, eine Mauer mit Wehrgang und eine Bastion mit Terrasse schließen das Schloss zur Spitze des Bergsporns ab.'],northWest)
  item(['Terraces and outer walls','Terrassen und Außenmauern'],['Retaining walls carry the garden before the south house and the walk north of the palace.','Stützmauern tragen den Garten vor dem Südbau und den Weg nördlich des Schlosses.'],terraces)
  item(['Bridges and moats','Brücken und Gräben'],['Stone bridges replaced wooden ones in the 18th century. Trophies crown the piers of the outer gate.','Im 18. Jahrhundert ersetzten steinerne Brücken die hölzernen. Trophäen krönen die Pfeiler des äußeren Tores.'],bridges)
  item(['Baroque garden','Barockgarten'],['The parterre above the valley was laid out again in 1994 after plans of the 18th century. Its beds change every year.','Das Parterre über dem Tal wurde 1994 nach Plänen des 18. Jahrhunderts neu angelegt. Die Bepflanzung wechselt.'],parterre)

  function mainHouse(){
    const E=F([33.7,5.6],[32.2,-22.2]),S=F([9.6,7.9],[28.3,6.2]),N=F([26.8,-22.4],[14.6,-21.6]),W=F([14.6,-21.6],[15.6,-5.2]),L=E.long,top=17.5,grey='#a5967a',ax=[3.4,6.55,9.7,12.85,16,19.15,22.3,25.4]
    // Front: smooth stone, a ground floor, and pale strips between the windows above.
    for(const [f,us,y0] of [[E,ax,-9.6]]){
      wall(f,.6,[2.2,8.4,14.6,21].flatMap(c=>pane(f,c,-1.6,.7,.55,{ink:STONE,bars:[2,1],frame:.12})),{ink:'#ada08a',kind:ASHLAR,y0});course(f,.6,OCHRE,.22,.16)
      wall(f,5.6,wins(f,us,1.8,1.2,2.15,{kind:'segment',ink:grey}),{ink:CREAM,y0:.7});course(f,5.55,OCHRE,.24,.2)
      wall(f,top,[...wins(f,us,6.75,1.2,2.2,{kind:'segment',ink:grey}),...wins(f,us,10.5,1.2,2.45,{kind:'segment',ink:grey}),...wins(f,us,14.3,1.2,1.75,{ink:grey})],{ink:CREAM,y0:5.6})
      u({ink:FIELD,kind:PLASTER,loose:true},()=>{const e=[1.8-.9,...us,L-.4+.9];for(let i=0;i<=us.length;i++){const a=e[i]+(i?.98:0),b=e[i+1]-(i===us.length?0:.98);if(b-a>.3)block(f,a,b,6.1,16.8,.035)}for(const c of us){block(f,c-.62,c+.62,9.35,10.15,.035);block(f,c-.62,c+.62,13.4,13.95,.035)}})
      cornice(f,top)
    }
    // Pediment with the year of the rebuilding.
    const c=(ax[3]+ax[4])/2,w=4.1,t=20.1,tri=o=>[spot(E,c-w,o,top),spot(E,c+w,o,top),spot(E,c,o,t)];u({ink:FIELD,kind:PLASTER},()=>k.polygon(tri(.3)));plain('#a8946b',()=>{for(const s of [-1,1])k.beam(spot(E,c+s*(w+.15),.32,top+.05),spot(E,c,.32,t+.1),.4,.3);block(E,c-1,c+1,top+.5,top+1.4,.42,.2)});roof([[spot(E,c-w-.1,.5,top+.1),spot(E,c,.5,t+.2),spot(E,c,-2.6,t+.2)],[spot(E,c,.5,t+.2),spot(E,c+w+.1,.5,top+.1),spot(E,c,-2.6,t+.2)]])
    const q=[2.6,6.9,11.2,15.6];wall(S,top,[...wins(S,q,1.4,1.05,1.7,{ink:OCHRE}),...wins(S,q,5.9,1.1,2,{ink:OCHRE}),...wins(S,q,10,1.1,2.1,{ink:OCHRE}),...wins(S,q,14.4,1.1,1.6,{ink:OCHRE})],{y0:-.8});cornice(S,top);pipe(S,.2,0,top-.5)
    wall(N,top,wins(N,[3,8.6],14.4,1.1,1.6),{y0:-3});cornice(N,top)
    // Side of the court, over the terrace.
    const v=[4.6,9.4,13.2];wall(W,top,[...twin(W,[3.4,8.9],14.1),...twin(W,[3.4,8.9],10.1),...twin(W,[2.8,8.9],5.7,.72,1.5),...arched(W,5.9,5.12,1.1,2.1)],{y0:-1});plain(STONE,()=>block(W,5.7,6.5,8.1,9.2,.08));cornice(W,top)
    // Roof with a hipped arm to the west.
    const e=17.4,A=[24.2,26,-17.2],B=[24.2,26,-1.2],se=[34.1,e,5.9],ne=[32.7,e,-22.5],nw=[14.2,e,-22],ws=[9.2,e,8.3],wn=[9.2,e,-3.1],C=[14.4,22.4,2.7],D=[24.2,22.45,2.2]
    roof([[se,ne,A,B],[nw,[15.3,e,7.6],B],[nw,B,A],[ne,nw,A],[[15.3,e,7.6],se,B]]);roof([[ws,[29,e,6.4],D,C],[wn,ws,C],[[16.4,e,-3.4],wn,C,D],[[16.4,e,-3.4],D,[24,e,-3]]])
    ridge([A,B]);ridge([C,D]);for(const [a,b] of [[A,ne],[A,nw],[B,se],[C,ws],[C,wn]])ridge([a,b])
    const H=[e,26,9];for(const [us,y] of [[[4,10.2,20.4,25.6],18.4],[[7,15.4,20.8],21.1],[[10.4,17.6],23.5]])for(const c of us)hatch(E,c,y,H);hatch(S,8.4,18.6,[e,22.4,5.2]);hatch(W,6,18.6,H);for(const [x,z,y0,y1] of [[24.4,-.8,24,27.6],[22,-17,23,26.6],[12,3.6,19,22.8],[16.4,-18.4,17,21]])stack(x,z,y0,y1)
    // Link to the north-eastern tower.
    const a=F([32.3,-22],[32.3,-24]),b=F([27.3,-26.4],[26.8,-22.2]);wall(a,top,[],{ink:CREAM,y0:-9});wall(b,top,wins(b,[2.2],14.4,1,1.6),{y0:-3});roof([[[32.8,e,-21],[32.8,e,-26],[29.8,19.9,-26],[29.8,19.9,-19.6]],[[26.4,e,-26],[26.3,e,-21.4],[29.8,19.9,-19.6],[29.8,19.9,-26]]]);ridge([[29.8,19.9,-19.6],[29.8,19.9,-25]])
  }
  function gateWing(){
    const E=F([33.9,12.4],[33.7,5.6]),W=F([28.3,6.2],[28.6,14.2]),top=17.5,g='#a5967a'
    wall(E,top,[[E.at(4.2),.3,'segment',3.3,3.7,5.3,'open'],...wins(E,[2.6],14.3,1.2,1.75,{ink:g}),...wins(E,[2.6],10.5,1.2,2.45,{kind:'segment',ink:g})],{ink:CREAM,y0:-9});plain(PALE,()=>{for(const s of [-1,1])block(E,4.2+s*2-.34,4.2+s*2+.34,.2,4.5,.35);block(E,1.7,6.7,4.5,5,.5);for(const s of [-1,1]){const [x,z]=E.at(4.2+s*2,.2);k.cone(x,z,.16,.34,5,5.5,8);k.cone(x,z,.34,.06,5.5,6,8)}});course(E,5.55,OCHRE,.24,.2);cornice(E,top)
    wall(W,top,[[W.at(2),0,'segment',3.4,4,.1,'open'],...wins(W,[3],14.3,1.2,1.75),...wins(W,[3],9.4,1.2,2.4,{kind:'segment'})],{y0:-.9});plain(OCHRE,()=>{for(const s of [-1,1])block(W,2+s*1.83-.18,2+s*1.83+.18,0,3.4,.08);for(let i=0;i<6;i++){const q=t=>spot(W,2+t*1.8,.02,4-.62*t*t);k.beam(q(i/3-1),q((i+1)/3-1),.2,.34)}});cornice(W,top);pipe(W,.25,0,top-.5);pipe(W,7.4,0,top-.5)
    lid([[28.4,6.4],[28.4,10],[33.9,9.9],[33.9,6.2]],.14,'#b5ab99',PAVING)
    const e=17.4,t=19.8;roof([[[34.4,e,13],[34.2,e,5],[31.1,t,3.6],[31.1,t,14]],[[27.8,e,6],[28,e,14.6],[31.1,t,14],[31.1,t,3.6]]]);ridge([[31.1,t,3.8],[31.1,t,14]]);hatch(E,3,18.1,[e,t,2.9]);loose('#d8d6cf',IRON,()=>k.cone(31.1,8.6,.07,.04,t,t+7,6))
  }
  function gunTower(T,foot,rough,tops,{high,all}){
    const [x,z]=T,w=(b,y,a=1.15,h=1.9)=>[b,y,(f,c,v)=>win(f,c,v,a,h)],low=tops.filter((_,i)=>all||i%2),list=[...tops.map(b=>w(b,14.75,1.15,1.75)),...low.map(b=>w(b,10.4,1.1,1.9)),...low.map(b=>w(b,6.3,1.05,2.5))]
    drum(T,26,[[foot-1,rough,'#a89c85',RUBBLE],[rough,17.3,all?WHITE:'#dccfb2',PLASTER]],list);ring(T,14.15,.2,.12);plain('#4c4138',()=>k.cone(x,z,T[2]+.5,T[2]+.62,17.1,17.4,26))
    boss(T,foot,b=>rough+(all?.5:1.3)+.8*chance(Math.round(b/9),1),{share:all?.7:.86,out:.2,free:low.map(b=>[b,6,9,7])});const slit=(b,y,h=1.3)=>{const f=F(on(x,z,T[2]+.08,b+1.4),on(x,z,T[2]+.08,b-1.4));loose('#2d2925',DARK,()=>block(f,0,f.long,y,y+h,.16))};if(!all)for(const [b,y,h] of [[40,2,1.6],[96,1,1.4],[150,2,1.4],[66,-4,1.6],[120,-5,1.3]])slit(b,y,h);else{const [b,y]=[232,2.1],f=F(on(x,z,T[2]+.02,b+7),on(x,z,T[2]+.02,b-7));plain(OCHRE,()=>arch(f,f.long/2,y,y,.42,.2,.1,14,0,360));loose('#2d2925',DARK,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,f.long/2+Math.cos(i*.4488)*.42,.06,y+Math.sin(i*.4488)*.42))));for(const [b,y] of [[60,-4],[110,-5],[150,-4]])slit(b,y)}
    bell(T,[[T[2]+.75,17.25],[T[2]-.7,18.7],[T[2]-2.2,20.3],[T[2]*.55-.4,21.7],[2.75,23],[2.45,23.5]],TILE,26);lantern(x,z,23.2)
  }
  function bellTower(){
    const [x,z,r]=BELL,e=29.3,st='#aea189',R=r/Math.cos(Math.PI/8);for(let i=0;i<8;i++){const b=i*45,f=F(on(x,z,R,b+22.5),on(x,z,R,b-22.5)),c=f.long/2,o=[];if(b>140&&b<340)for(const [y,h] of [[2.4,1.1],[6,1.2],[9.6,1.2],[13.4,1.3],[17,1.3],[20,1.2]])o.push(...win(f,c,y+(i%2)*.9,.75,h,{bars:[2,3],ink:OCHRE,rim:.12}));o.push(...win(f,c,24.1,.8,1.1,{bars:[2,3],rim:.12}));wall(f,e,o,{ink:st,kind:ASHLAR,y0:-1})
      // Stumps of the former walk, two on each side.
      plain(st,()=>{for(const s of [.22,.78]){const u0=f.long*s;block(f,u0-.18,u0+.18,22.4,22.9,.95,-.1);block(f,u0-.17,u0+.17,21.9,22.4,.6,-.1);block(f,u0-.16,u0+.16,21.4,21.9,.3,-.1)}});course(f,23.2,OCHRE,.18,.1);cornice(f,e,'#8f8268')
      if(i%2===0){const y=26.9;loose('#3d3a36',PLAIN,()=>k.polygon(Array.from({length:16},(_,j)=>spot(f,c+Math.cos(j*.3927)*.95,.06,y+Math.sin(j*.3927)*.95))));plain('#d8b45a',()=>{for(let j=0;j<12;j++)k.beam(spot(f,c+Math.cos(j*.5236)*.72,.09,y+Math.sin(j*.5236)*.72),spot(f,c+Math.cos(j*.5236)*.9,.09,y+Math.sin(j*.5236)*.9),.08,.04);k.beam(spot(f,c,.11,y),spot(f,c+.3,.11,y+.55),.08,.04);k.beam(spot(f,c,.11,y),spot(f,c-.62,.11,y+.32),.06,.04)})}}
    u({ink:SLATES,kind:SLATE,loose:'roof'},()=>{lathe(x,z,[[3.55,e-.05],[3.1,e+.45],[3.15,e+1.1],[2.95,e+2],[2.3,e+3],[1.5,e+3.7],[1.35,e+4.1]],16);lathe(x,z,[[1.75,e+6],[1.25,e+6.5],[1.3,e+7.1],[1.05,e+7.9],[.35,e+8.6],[.1,e+9]],12)});plain('#4b4f57',()=>{k.cone(x,z,1.5,1.5,e+4,e+4.25,8);for(let i=0;i<8;i++){const [a,b]=on(x,z,1.2,i*45+22.5);k.cone(a,b,.16,.16,e+4.2,e+5.9,6)}k.cone(x,z,1.5,1.7,e+5.75,e+6,8)});plain('#a8894a',()=>{k.cone(x,z,.3,.6,e+4.6,e+4.8,8);k.cone(x,z,.62,.25,e+4.5,e+5.4,8)})
    knob(x,e+8.9,z,2.7);plain('#8b6f3a',()=>{k.beam([x-.1,e+11,z],[x+1.2,e+11.1,z],.1,.5);k.cone(x,z,.18,.18,e+11.3,e+11.8,6)})
  }
  function balconies(){
    const W=F([9.6,-2.9],[9.6,7.9]),N=F([14,-2.9],[9.6,-2.9]),G=F([7.7,-2.8],[8.3,4.9]),q=F([10.2,-13.1],[12,-3]),top=17.5,w=[1.9,5.2]
    wall(W,top,[...twin(W,[1.7,3.7],14.2,.6,1.6),...twin(W,[3.4],10.4,.72,1.9),...arched(W,1.4,9,.95,2.1),...twin(W,[3.4],6,.72,1.8),...arched(W,1.4,5.1,.95,2.1)],{y0:-1,ink:'#e6dcc4'});wall(N,top,wins(N,[2],10.3,.9,1.7),{y0:-1,ink:'#e6dcc4'});for(const f of [W,N])cornice(f,top,'#5b4636')
    // Ground floor below the lowest gallery: a square window and a wide open arch with a stair.
    wall(G,5,[...win(G,1.5,2.5,.95,1.9),[G.at(5),0,'round',4,4.1,1.1,'dark']],{ink:'#c3b598',kind:RUBBLE,y0:-1});plain(PALE,()=>arch(G,5,0,2.1,2,.34,.1,14));wall(F([12,-2.9],[7.7,-2.8]),5,[],{ink:'#c3b598',kind:RUBBLE,y0:-1})
    lid([[7.55,-2.9],[8.15,5],[9.7,5],[9.7,-2.9]],5.14,'#b3a78f',PAVING);fret(G,0,G.long,5.1,.05);fret(F([12.4,-2.9],[7.7,-2.85]),0,4.7,5.1,.05)
    for(const [y,a,b] of [[9,.1,7.4],[12.9,.1,7.4]]){gallery(W,a,b,y,1.7,1.25);fret(F(W.at(a,0),W.at(a,1.7)),0,1.7,y,.05)}
    // Terrace before the main house.
    wall(q,5,[...arched(q,2.4,0,1.7,2.5),...win(q,4.8,2.6,.9,.6,{bars:[3,2]}),...arched(q,7.6,0,.9,2.1,'dark'),...arched(q,9.4,0,1.3,2.9,'dark')],{y0:-1});lid([[10,-13.2],[11.9,-2.8],[15.9,-2.8],[15.6,-14]],5.14,'#b3a78f',PAVING);floor(q,0,q.long,5.12,.9);brackets(q,0,q.long-1,4.88,.9);fret(q,0,q.long,5.1,.88)
  }
  function northWing(){
    const A=[[-26.1,-9.6],[-1.8,-11.2],[1,-12.1],[15.4,-13.7]],a=F(A[0],A[1]),b=F(A[1],A[3]),e=13.4,R=[[-39,17.7,-12.5],[-23,18,-14.8],[-5,18.1,-16.1],[15.2,17.9,-17.8]],out=[[-43.6,13.1,-16.6],[-35.4,13.1,-17.7],[-23.2,13.1,-18.6],[-5.4,13.1,-20.2],[15,13.4,-21.9]],G=[[a,5.1],[a,21.6],[b,10.2]]
    // Court side: doors below, a gallery on brackets, two floors with double windows, and the inscription.
    const la=[2.6,7.4,11.8,16.6,20.6];wall(a,e,[...twin(a,la,9.5),...twin(a,[2.6,7.4,11.8,20.6],5.9,.72,1.7),...arched(a,16.6,5.12,1.05,1.9),...arched(a,3,0,1.3,2.5),...[8.2,13.4].flatMap(c=>arched(a,c,0,2.2,2.1)),...arched(a,18.4,0,1.35,2.6),...win(a,21.7,2.7,.9,.9,{bars:[3,2]}),...win(a,10.9,2.6,.9,.9,{bars:[3,2]})],{y0:-1})
    wall(b,e,[...twin(b,[5.2,9,12.6],9.5),...twin(b,[5.2,9,12.6],5.9,.72,1.7),...twin(b,[5.2],2.4,.6,1),...arched(b,8.6,0,1.35,2.5),...win(b,11.4,2.4,.9,1)],{y0:-1})
    for(const [f,t] of [[a,'PHILIPPVS ERNESTVS COMES DE HOHENLOHE DOMINVS IN LANGENBVRG ET CRANICHFELD'],[b,'SPATIO A MDCX INCEPTVM ET MDCXVI FINITVM']]){loose('#5b4d3e',PLAIN,()=>block(f,0,f.long,12.35,12.95,.05));say(f,t,.4,f.long-.3,12.47,.36);cornice(f,e)}
    gallery(a,0,a.long,5.1,1.45);gallery(b,3.7,b.long-3.6,5.1,1.45);pipe(b,4.1,0,e-.4)
    for(const [f,c] of G){const w=4.5;tiers(f,c,[[w,e,15.6],[2.9,15.6,17.5]],{ink:WHITE,peak:.7,round:true,ops:[...twin(f,[c-1.7,c+1.7],13.85,.62,1.35),...twin(f,[c],15.95,.55,1.1)],posts:false,ends:urn})
      const g=(u0,o,y)=>spot(f,c+u0,o,y);roof([[g(4.6,-.5,13.5),g(4.6,-4.9,17.4),g(0,-5.4,17.9),g(0,-.5,17.9)],[g(-4.6,-4.9,17.4),g(-4.6,-.5,13.5),g(0,-.5,17.9),g(0,-5.4,17.9)]]);ridge([g(0,-.5,17.95),g(0,-5,17.95)])}
    {const v=f=>u0=>{const [x,z]=f.at(u0,-.6);return [x,e+.56,z]},i=v(a),j=v(b);roof([[[-34.6,14,-8.6],i(0),R[1],R[0]],[i(0),i(a.long),R[2],R[1]],[i(a.long),j(b.long),R[3],R[2]]]);skirt(a,e,.93,[[0,.6],[9.6,17.1]]);skirt(b,e,.93,[[0,5.7],[14.7,b.long]])}for(let i=1;i<5;i++)roof([[out[i],out[i-1],R[i-1],R[Math.min(3,i)]].filter((q,j,l)=>j<3||q!==l[2])].map(q=>i===4?[out[4],out[3],R[2],R[3]]:i===1?[out[1],out[0],R[0]]:i===2?[out[2],out[1],R[0],R[1]]:[out[3],out[2],R[1],R[2]]))
    ridge(R);for(const c of [11.8,14.2])hatch(a,c,14.2,[e,18,4.9],.95);hatch(b,5.6,14.2,[e,18,4.9],.95)
    // Outer side.
    const O=[[-43.4,-16.3],[-35.4,-17.2],[-23.2,-18.1],[-5.4,-19.7],[14.6,-21.6]].reverse();for(let i=1;i<O.length;i++){const f=F(O[i-1],O[i]),n=Math.max(2,Math.round(f.long/4.1)),us=Array.from({length:n},(_,j)=>(j+.5)*f.long/n);wall(f,13.2,[...twin(f,us,9.4),...twin(f,us,5.2),...wins(f,us.filter((_,j)=>j%2),1,.8,1)],{y0:-3});cornice(f,13.2)}
    for(const [x,z] of [[-35,-16],[-31,-16.4],[-20.6,-17.4],[-11.4,-18.2],[-2.4,-18.8],[6.6,-19.6],[13,-20.2]])stack(x,z,14,18.4,.8,1.1,'#a07058');for(const [x,z] of [[-23.6,-14.6],[-11.9,-15.6],[-2,-16.3]])stack(x,z,17,19.6,.8,.8)
  }
  function urn(f,c,y,h=1.1){plain(STONE,()=>{const [x,z]=f.at(c,-.25);k.cone(x,z,.18,.12,y,y+.2,6);k.cone(x,z,.12,.34,y+.2,y+.5,8);k.cone(x,z,.34,.05,y+.5,y+.95,8)})}
  function stairTowers(){
    const eight=([x,z,r],y0,y1,ops,o)=>{const R=r/Math.cos(Math.PI/8);for(let i=0;i<8;i++){const f=F(on(x,z,R,i*45+45),on(x,z,R,i*45));wall(f,y1,ops(f,f.long/2,i*45+22.5),{y0,...o});quoins(f,y0<0?0:y0,y1-.3,[0,1],PALE,.55);cornice(f,y1,'#4c4138')}}
    const [x,z]=STAIR,see=b=>b>90&&b<250;eight(STAIR,-1,15.8,(f,c,b)=>see(b)?[...win(f,c,11.3,.95,1.7),...win(f,c,7.3,.95,1.9)]:[]);u({ink:SLATES,kind:SLATE,loose:'roof'},()=>lathe(x,z,[[3.35,15.75],[2.9,16.2],[2.8,16.9],[2.3,17.8],[1.4,18.5],[.12,19]],8,0));knob(x,18.9,z,2.6)
    // Gallery around the tower, and the door to its stairs below.
    const d=F(on(x,z,2.86,180),on(x,z,2.86,135)),c=d.long/2;loose('#33291f',DARK,()=>{k.polygon([[-.55,0],[.55,0],[.55,1.75],[.39,2.14],[0,2.3],[-.39,2.14],[-.55,1.75]].map(([a,y])=>spot(d,c+a,.05,y)))});plain(PALE,()=>{arch(d,c,0,1.75,.55,.24,.1,8);block(d,.1,d.long-.1,3.3,3.55,.14)})
    for(const b of [112.5,157.5,202.5]){const f=F(on(x,z,2.86,b+22.5),on(x,z,2.86,b-22.5));floor(f,-.55,f.long+.55,5.1,1.35);brackets(f,0,f.long,4.86,1.35,1.1);fret(f,-.45,f.long+.45,5.1,1.3)}
    // Oriel tower before the northern wing.
    const [a,b]=ORIEL;u({ink:'#cdc0a2',kind:ASHLAR},()=>k.solid([[a-1.7,b+2],[a+1.7,b+1.9],[a+1.7,b-1.4],[a-1.7,b-1.4]],-1,5.05));const g=F([a-1.7,b+2],[a+1.7,b+1.9]);loose('#33291f',DARK,()=>k.polygon([[-.5,0],[.5,0],[.5,1.7],[.35,2.05],[0,2.2],[-.35,2.05],[-.5,1.7]].map(([v,y])=>spot(g,2.3+v,.04,y))));plain(PALE,()=>{arch(g,2.3,0,1.7,.5,.2,.1,8);block(g,-.1,g.long+.1,4.86,5.1,.12);for(const v of [.2,1.7,3.2])block(g,v-.16,v+.16,5.1,6.9,-.05,-.4);block(g,0,3.4,6.9,7.3,0,-3)});fret(g,0,3.4,5.05,0,.9)
    eight([a,b,1.65],7.1,15.9,(f,c,q)=>q>90&&q<270?[...win(f,c,7.9,.72,1.25,{bars:[2,3],rim:.12}),...win(f,c,10.7,.72,1.4,{bars:[2,3],rim:.12}),...win(f,c,13.9,.7,1.05,{bars:[2,3],rim:.12})]:[],{ink:'#d5c8ab'});for(let i=0;i<8;i++){const f=F(on(a,b,1.8,i*45+45),on(a,b,1.8,i*45));course(f,13.2,'#5b4636',.24,.22)}
    u({ink:SLATES,kind:SLATE,loose:'roof'},()=>lathe(a,b,[[2.2,15.85],[1.9,16.2],[1.8,16.6],[1.35,17.3],[.6,17.8],[.08,18]],8,0));knob(a,17.9,b,2)
    // Lean-to roof beside the porch.
    u({ink:'#6d6a66',kind:SLATE,loose:'roof'},()=>k.polygon([[a-3.8,7,b+.6],[a-1.6,7,b+1.7],[a-1.6,7.6,b-.3],[a-3.6,7.6,b-.6]]))
  }
  function westWing(){
    const e=14,E=F([-34.6,8.4],[-34.6,-6.6]),W=F([-44.1,-16.2],[-44,10.5]),g=F([-31.4,8.3],[-31.4,-4.2]),c=8.7
    wall(E,e,[...twin(E,[2.4,6.4,10.3],9.7),...twin(E,[2.4,6.4,10.3],5.9,.72,1.6)],{y0:4});loose('#5b4d3e',PLAIN,()=>block(E,0,12.4,12.75,13.35,.05));say(E,'PHILIPPVS ERNEST COMES DE HOHENLOHE',.4,12.2,12.87,.36);cornice(E,e);pipe(E,12.3,5,e-.4)
    const sh=(u0,y,w,h)=>{loose('#4e3627',WOOD,()=>block(E,u0-w/2,u0+w/2,y,y+h,.03));plain(OCHRE,()=>{for(const s of [-1,1])block(E,u0+s*(w/2+.1)-.1,u0+s*(w/2+.1)+.1,y-.15,y+h+.15,.08);block(E,u0-w/2-.2,u0+w/2+.2,y+h,y+h+.2,.08);block(E,u0-w/2-.2,u0+w/2+.2,y-.2,y,.1);block(E,u0-.06,u0+.06,y,y+h,.1)})};tiers(E,c,[[4.7,e,16.6],[2.8,16.6,18.6]],{peak:.8,round:true,posts:false,ends:urn});for(const s of [-1,1])sh(c+s*2.1,14.6,1.7,1.2);sh(c,16.95,1.4,1.1)
    const q=(v,o,y)=>spot(E,c+v,o,y);roof([[q(4.8,-.5,e+.1),q(4.8,-3.6,17.4),q(0,-4.6,18.4),q(0,-.5,18.4)],[q(-4.8,-3.6,17.4),q(-4.8,-.5,e+.1),q(0,-.5,18.4),q(0,-4.6,18.4)]]);ridge([q(0,-.5,18.45),q(0,-4.6,18.45)])
    // Terrace over the vaulted passage.
    wall(g,5,[[g.at(4.2),0,'round',3.6,3.6,3,'dark'],...arched(g,9.4,0,1.6,2.6,'dark')],{ink:'#b9ab90',kind:RUBBLE,y0:-1});plain(PALE,()=>arch(g,4.2,0,1.8,1.8,.36,.1,14));lid([[-34.8,-6.6],[-34.8,8.5],[-31.2,8.4],[-31.2,-4.2],[-29.6,-6.2]],5.14,'#b3a78f',PAVING);wall(F([-30.4,-6],[-31.4,-4.2]),5,[],{ink:'#b9ab90',kind:RUBBLE,y0:-1});fret(g,0,g.long,5.1,.1);course(g,4.8,PALE,.3,.2);wall(F([-30.8,-9.9],[-34.6,-6.6]),14,[],{y0:4.5})
    u({ink:'#6f7476',kind:SLATE,loose:'roof'},()=>k.polygon([[-34.9,13.4,-6.4],[-30.4,13.2,-5.8],[-29.4,13.6,-9.6],[-34.6,14.2,-9]]))
    const n=[-14,-10,-5.8,-1.6,3,7].map(z=>z+16.2);wall(W,13.5,[...twin(W,n.slice(0,3),9.6),...twin(W,n.slice(0,3),5.4),...twin(W,n.slice(0,3),1.6,.6,1.2)],{y0:-3});cornice(W,13.5)
    const A=[-39,17.8,-12.5],B=[-39,17.8,10.4];roof([[[-44.5,13.4,-16.7],[-44.5,13.4,10.6],B,A],[[-35.2,14.55,10.6],[-35.2,14.55,-8],A,B]]);skirt(E,e+.02,.9,[[-2,4],[13.4,E.long+1.4]]);ridge([A,B]);ridge([A,[-44.4,13.4,-16.7]]);for(const f of [F([-44,10.4],[-34.6,10.4])])u({ink:WHITE,kind:PLASTER},()=>front(k,f,[[0,3.4],[f.long,3.4],[f.long,14],[5,17.7],[0,13.5]]))
    // House between the western wing and the bastion.
    const H=[[-55.9,-1.1],[-55.4,8.4],[-44,8.3],[-44,-1.4]],f=[0,1,3].map(i=>F(H[i],H[(i+1)%4]));f.forEach((o,i)=>{wall(o,13.2,i===0?[...twin(o,[2.8,6.8],10.4),...wins(o,[4.8],8.3,1.1,2.1)]:i===1?twin(o,[3],10.2):[...twin(o,[4,8.6],9.8),...twin(o,[4,8.6],5.4),...arched(o,6.4,0,1.6,2.6)],{y0:i===2?-1:-4});cornice(o,13.2)})
    const C=[-51.6,19,3.4],D=[-41,19,3.4];roof([[[-56.4,13.1,-1.6],[-55.9,13.1,8.9],C],[[-55.9,13.1,8.9],[-43.6,13.1,8.8],D,C],[[-43.6,13.1,-1.9],[-56.4,13.1,-1.6],C,D]],NEW);ridge([C,D],'#9b5a41');for(const p0 of [[-56.4,13.1,-1.6],[-55.9,13.1,8.9]])ridge([C,p0],'#9b5a41');stack(-50,-.2,14,17.6)
  }
  function southWing(){
    const e=13.2,N=F([8.6,4.9],[-31.4,8.3]),L=N.long,at=x=>(8.6-x)*L/40,W=F([-34.6,11.4],[-34.6,18.75]),S=F([-41.1,18.3],[-17.4,19.8])
    // Court side: arcades, a gallery on columns, a closed walk with wide windows.
    const ar=[3.4,9.2,14.4,19.6,24.8,30,35.4];wall(N,5,ar.flatMap((c,i)=>i%3===1?arched(N,c,0,1.3,2.5,'door',PALE):[[N.at(c),0,'round',i%3?2.6:3.4,i%3?3.2:3.9,...i?[2.4,'dark']:[.6,'open']]]),{ink:'#bdb095',kind:ASHLAR,y0:-1});plain(PALE,()=>{ar.forEach((c,i)=>{if(i%3!==1)arch(N,c,0,i%3?1.9:2.2,i%3?1.3:1.7,.34,.1,12)});block(N,0,L,4.75,5.05,.22)})
    const B=F(N.at(0,-1.7),N.at(L,-1.7));wall(B,9,[2.6,8,13.4,18.8,24.2,29.6,35,38].flatMap((c,i)=>i%3===1?arched(B,c,5.12,1.05,2.1):twin(B,[c],6,.72,1.7)),{y0:4.8});lid([N.at(0,.1),N.at(L,.1),N.at(L,-1.8),N.at(0,-1.8)].reverse(),5.1,'#b3a78f',PAVING);fret(N,0,L,5.1,-.02)
    plain(PALE,()=>{const n=11;for(let i=0;i<=n;i++){const [x,z]=N.at(.3+(L-.6)*i/n,-.12);k.cone(x,z,.2,.2,6.1,6.3,8);k.cone(x,z,.15,.12,6.3,8.2,8);k.cone(x,z,.13,.24,8.2,8.45,8)}});loose('#6b513c',WOOD,()=>{block(N,0,L,8.45,8.8,.02,-.3);block(N,0,L,8.75,8.95,.12,-1.7);block(N,0,L,12.9,e,.22,-.2)})
    wall(N,12.95,Array.from({length:11},(_,i)=>i).flatMap(i=>pane(N,.3+(L-.6)*(i+.5)/11,10.3,.68,2,{n:3,gap:.14,bars:[2,4],ink:'#8a6d4d',frame:.12})),{ink:'#c9b48a',kind:WOOD,y0:8.8});loose('#8a6d4d',WOOD,()=>{for(let i=0;i<=22;i++){const c=.3+(L-.6)*i/22;block(N,c-.09,c+.09,8.9,i%2?9.9:12.9,.07)}block(N,0,L,9.95,10.1,.12);block(N,0,L,8.9,9.05,.1)})
    // The great roof, falling to the outer wall.
    const a=[-36.8,16,10.6],b=[-11.8,15.95,8.9],n0=[-31.4,e,7.9],y=6.3;roof([[[8.8,e,4.5],[-14,e,6.4],b,[8.6,15.4,6.4]],[[-14,e,6.4],[-34.8,e,8.2],a,b]]);roof([[[-35,6.35,19.2],[-17,6.25,20.3],[-19.6,13.4,12.4],[-35,14.2,11.9]],[[-35,14.2,11.9],[-19.6,13.4,12.4],[-15.6,13.4,12],b,a],[[-17,6.25,20.3],[-16.9,9.2,12.6],[-19.6,13.4,12.4]],[[-41,14.2,11.8],[-35,14.2,11.9],a,[-39,16.2,10.4]]],NEW);ridge([a,b,[8.6,15.4,6.4]],'#9b5a41');roof([[[1.4,13.3,9.3],[9.6,13.3,8.4],[8.6,15.4,6.4],[1.4,15.6,7]]],NEW)
    for(const [c] of [[at(-29)],[at(-23)],[at(-12.5)],[at(1.5)],[at(5)]])hatch(N,c,13.7,[e,15.9,2.5],1.1);stack(-19,11.6,12,16.4,1,1);stack(-6,6.8,14,18.4,.8,.8)
    u({ink:WHITE,kind:PLASTER},()=>front(k,W,[[0,2],[W.long,-9],[W.long,6.3],[0,14.2]],wins(W,[3.6],7.4,.8,1.1)));wall(F([-34.6,8.3],[-34.6,11.5]),14.2,[],{y0:-1})
    const s=[7.6,10.6,13.4,16.2,19,21.8];wall(S,-1.2,[],{ink:'#a99d87',kind:RUBBLE,y0:-10.5});wall(S,4.4,wins(S,[9,12.6,17,20.8],1.2,.85,1.2),{y0:-1.2});const t=F([-34.8,18.7],[-17.4,19.8]);wall(t,6.3,wins(t,[1.4,3.6,6.4,9,12.4,15.6],4.6,.75,1.05),{y0:4.3});plain(STONE,()=>block(S,0,6.4,4.4,4.6,.1,-.6));const E=F([-17.4,19.8],[-17.2,12]);u({ink:WHITE,kind:PLASTER},()=>front(k,E,[[0,-4],[E.long,-4],[E.long,9.2],[0,6.2]]));loose('#55752f',LEAVES,()=>{for(let i=0;i<70;i++)leaves(k,E,.6+(i*2.618%1)*(E.long-1),-1+(i*.618%1)*7.4,i)});lid([[-41,10.2],[-41,18.2],[-34.5,18.6],[-34.5,10.2]],3.9,'#9d927d',PAVING)
    // Gate between the outer and the inner court, below the narrow part.
    const G=F([1.7,8.9],[9.6,7.9]);wall(G,13.4,[[G.at(3.6),-.05,'round',3,3.7,2.9,'open'],...twin(G,[2.4,5.6],10.4)],{y0:-1});plain(OCHRE,()=>arch(G,3.6,0,2.2,1.5,.3,.1,12));cornice(G,13.4)
  }
  function southHouse(){
    const S=F([-16.3,16.9],[2.9,15.5]),E=F([2.9,15.5],[1.8,8]),W=F([-16.4,8.6],[-16.3,16.9]),e=13.3,us=[2.7,7.2,11.8,16.4],A=[-6.4,21.7,11.2],r=[[-16.8,e-.1,7],[-16.8,e-.1,17.4],[3.4,e-.1,15.9],[2.5,e-.1,6.2]],y0=-3
    wall(S,e,[...twin(S,us,10.2,.75,1.9),...twin(S,us,6.4,.75,1.9),...twin(S,us,2.6,.75,1.8),...wins(S,[4.8,9.4,14],-.6,1.1,1.5)],{y0});wall(E,e,[...twin(E,[2.4,5.4],10.2,.6,1.7),...wins(E,[2.4],6.6,.9,1.5)],{y0,ink:'#e4dabb'});wall(W,e,wins(W,[5.6],10.3,.9,1.6),{y0});for(const f of [S,E,W])cornice(f,e);quoins(S,-1.2,e-.5,[0,1],PALE)
    roof([[r[0],r[1],A],[r[2],r[3],A],[r[3],r[0],A],[[-15.5,14.1,16.2],[2.2,14.1,14.9],A]],NEW);skirt(S,e,1.4,[[-.5,3.5],[15.5,S.long+.4]],NEW);for(const q of r)ridge([q,A],'#9b5a41')
    const c=S.long/2-.1,g=(v,o,y)=>spot(S,c+v,o,y);tiers(S,c,[[6,e,16.2],[4.1,16.2,18.7],[1.7,18.7,20.2]],{peak:.8,round:true,ends:urn,ops:[...twin(S,[c-3.2,c,c+3.2],14,.65,1.45),...twin(S,[c-1.4,c+1.4],16.65,.6,1.35)],trim:PALE});roof([[g(6.1,-.5,13.4),g(3.8,-5.2,16.6),g(0,-5.2,20.5),g(0,-.5,20.5)],[g(-3.8,-5.2,16.6),g(-6.1,-.5,13.4),g(0,-.5,20.5),g(0,-5.2,20.5)]],NEW)
    hatch(E,3.6,15.4,[e,21.7,9],1,NEW);stack(-17,12.2,9,16.4,1.4,1.6,'#a9a08e')
  }
  function southWest(){
    const T=SW,[x,z,r]=T,w=(b,y,a=.95,h=1.35,n=1)=>[b,y,(f,c,v)=>win(f,c,v,n>1?.5:a,h,{n,bars:[2,3],ink:STONE,rim:.13})],o=(b,y)=>[b,y,(f,c,v)=>[[f.at(c),v,'round',1.05,1.35,.5,'pane']]]
    drum(T,24,[[-10.4,17.5,'#b3a68c',RUBBLE]],[o(150,15.7),o(190,15.7),o(232,15.7),o(280,15.7),w(172,11.6),w(218,11.6),w(262,11.4),w(140,9),w(190,8.4,.9,1.2,2),w(240,7.6),w(205,4.6,.7,.9)]);ring(T,-5.8,.3,.3,'#9d917a',24);ring(T,14.9,.18,.1,STONE,24);plain('#4c4138',()=>k.cone(x,z,r+.35,r+.5,17.3,17.6,24))
    boss(T,-7.4,9.6,{share:.74,out:.24,free:[[190,8,10,14],[240,7.3,9.4,9],[205,4.3,6,7],[140,8.6,11,9]]});boss(T,9.8,14.6,{share:.22,out:.1,free:[[172,11,13.4,9],[218,11,13.4,9],[262,11,13.2,9],[140,8.6,11,9]]})
    plain(STONE,()=>{for(const b of [160,200,250]){const f=F(on(x,z,r,b+2.4),on(x,z,r,b-2.4));block(f,0,.3,13.6,14,.7,-.1)}})
    bell(T,[[r+.75,17.45],[r-.9,19.1],[r-2.6,21],[1.2,23]],NEW,24);u({ink:SLATES,kind:SLATE,loose:'roof'},()=>lathe(x,z,[[1.35,22.9],[.7,24],[.08,25.8]],10));knob(x,25.6,z,1.8)
  }
  function northWest(){
    const T=NW,[x,z,r]=T,w=(b,y,h=1.1)=>[b,y,(f,c,v)=>win(f,c,v,.8,h,{bars:[2,3],ink:STONE,rim:.12})];drum(T,22,[[-11.5,9.7,'#aea28a',RUBBLE]],[w(20,6.6),w(330,6.6),w(280,6.6),w(240,6.6),w(0,1.6),w(300,1.6)]);boss(T,-9.4,5.6,{share:.5,out:.16,free:[[0,1.3,3,9],[300,1.3,3,9]]});plain('#4c4138',()=>k.cone(x,z,r+.3,r+.45,9.5,9.8,22));bell(T,[[r+.65,9.6],[r-1,11],[r-2.6,12.8],[.1,15.3]],NEW,22);knob(x,15.2,z,1.6)
    // Wall with a walk from the tower to the bastion.
    const solid=(q,y0,y1,ink='#b0a48d',kind=RUBBLE)=>u({ink,kind},()=>k.solid(q,y0,y1)),line=[[-50,-20.4],[-47.6,-13.2],[-49,-10.8],[-56.6,-8.2]],inn=[[-48.5,-20.8],[-46,-13],[-48,-9.4],[-56.2,-6.7]];for(let i=1;i<4;i++)solid([line[i-1],line[i],inn[i],inn[i-1]],-5,7.6);for(let i=1;i<4;i++){const f=F(line[i-1],line[i]);u({ink:'#a89c86',kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.45),f.at(0,-.45)],7.6,8.6))}
    solid([[-44.4,-16.2],[-43.3,-16.2],[-43,-22.6],[-44.2,-22.6]],-4,8.4);solid([[-44.6,-16.1],[-43.2,-16.1],[-42.9,-22.6],[-44.4,-22.6]],8.4,8.6,PALE,PLAIN);lid([[-48,-20.6],[-46,-13],[-48,-9.6],[-56,-6.8],[-55.8,-1],[-44,-1.3],[-44,-20.6]],.2,GRAVEL,PAVING)
    // The bastion.
    const B=BASTION,n=B.length;for(let i=0;i<n-1;i++){const f=F(B[i],B[i+1]);wall(f,7.7,i%2?[[f.at(f.long/2),3.4,'slit',.35,1.2,.8,'dark']]:[],{ink:'#aa9e87',kind:RUBBLE,y0:-9});u({ink:'#b3a78f',kind:RUBBLE},()=>k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long,-.5),f.at(0,-.5)],7.6,8.6));plain(PALE,()=>block(f,-.05,f.long+.05,8.6,8.74,.08,-.58));plain(PALE,()=>block(f,-.05,f.long+.05,7.3,7.55,.14))}
    solid([[-56,-7],[-56.1,-1],[-55.6,-1],[-55.5,-7]],-1,8.6);lid(B,7.86,'#b9b1a1',PAVING)
  }
  function terraces(){
    // North: a wall above the lawn, its walk rising to the east.
    const L=[[-43,-26.6],[-41.6,-25.7],[-31,-25.3],[-11.6,-27.2],[-1.8,-28.3],[15.1,-30.5],[22.3,-30.8],[23.5,-33.7],[28.8,-33.7]],Y=[-.6,-.5,-.1,.1,.2,.4,.8,1.1,1.2];for(let i=1;i<L.length;i++){const f=F(L[i],L[i-1]),y=(Y[i]+Y[i-1])/2;u({ink:'#a89c86',kind:RUBBLE},()=>k.solid([f.at(-.05),f.at(f.long+.05),f.at(f.long,-.5),f.at(0,-.5)],-11,y));plain(PALE,()=>block(f,-.05,f.long+.05,y,y+.14,.1,-.6))}
    lid(NORTH,(x,z)=>x<-10?-1.24:x<15?mix(-1.24,-.1,(x+10)/25):.2,'#8d9a63',TURF)
    // South: the garden over the valley, with its pool.
    const G=[[-17.6,17.4],[-18,22.3],[-16,26.9],[-10.2,31.2],[-2.4,33.2],[4.8,35.8],[8.4,36.3],[8.8,34.6],[21.4,35.9]];for(let i=1;i<G.length;i++){const f=F(G[i-1],G[i]),y=i<5?-.2:.1;u({ink:'#b1a58d',kind:RUBBLE},()=>k.solid([f.at(-.05),f.at(f.long+.05),f.at(f.long,-.55),f.at(0,-.55)],-13.5,y));plain(PALE,()=>block(f,-.05,f.long+.05,y,y+.14,.1,-.65))}
    u({ink:'#a4977f',kind:RUBBLE},()=>k.solid([[6.6,36.6],[9.2,36.6],[9.2,34.2],[6.6,34.2]],-13.5,-.6));lid(GARDEN,-1.24,LAWN,TURF);lid([[-15.8,16.8],[-14.6,26],[-1.8,26],[-1.2,16]],-1.17,'#d8d1c1',PAVING);const pool=[...arc(-10,21.9,2.4,180,360,8),[-2.6,19.5],[-2.6,24.3]];u({ink:'#e9e4d8',kind:PLAIN,loose:true},()=>k.solid([[-12.9,24.8],[-2.1,24.8],[-2.1,19],[-12.9,19]],-1.3,-1.08));loose('#4aa3c4',WATER,()=>k.lid(pool,-1.03))
    lid(FORE,-.04,GRAVEL,PAVING);lid(COURT,.06,'#b4aa9a',PAVING)
    for(let i=0;i<16;i++){const t=i/15,x=mix(1.2,10,t),z=mix(17.2,24.4,Math.sin(t*1.57));loose(HEDGE,LEAVES,()=>k.cone(x,z,1,.7,-1.3,.7+.2*(i%3),7))}
    // Tubs along the northern wing.
    for(const [x,z] of [[-23,-6.9],[-20.4,-7.1],[-9.4,-8],[-6,-8.2],[3,-9.6],[6,-10],[-25.4,-3.6],[13.4,-.2]]){plain('#b0623f',()=>k.cone(x,z,.3,.42,.05,.7,8));loose('#3f6134',LEAVES,()=>{k.cone(x,z,.5,.85,.7,1.4,7);k.cone(x,z,.85,.3,1.4,2.2,7)})}
    // Lower house with roofs of sheet metal beside the south-eastern tower.
    const tin='#a9b7bd',A=[[21.4,34.6],[27.6,35.4],[28.6,31.2],[34.9,31.8],[36,26],[28,20.6],[22.2,26]],B=[[21.4,35.9],[28,37.7],[48.3,42.4],[53.1,42.8],[53,35.4],[34.6,31.4],[28.6,31.2]];const ed=(R,list)=>list.map(i=>F(R[i],R[(i+1)%R.length]))
    ed(B,[0,1,2,3,4]).forEach((f,i)=>wall(f,i<3?1.5:.5,i===1?wins(f,[3,6.4,9.8,13.2,16.6],-2.2,.8,1.1):[],{ink:'#bfb299',kind:RUBBLE,y0:-13}));u({ink:tin,kind:IRON,loose:'roof'},()=>k.lid(B,(x,z)=>mix(.45,1.62,Math.max(0,Math.min(1,(z-31.4-(x-34.6)*.22)/7.4)))));ed(A,[0,1,2,3,5]).forEach((f,i)=>{const yard=i===2||i===3;wall(f,4.2,yard?wins(f,[1.4,3.6],1.4,.9,1.2):wins(f,[f.long/2],1.4,.9,1.2),{y0:-2,ink:yard?'#c8b69a':WHITE});if(yard)m.truss(f,.4,[[0,4.1],[f.long,4.1]],[.4,2.4],{step:1.2,ink:BROWN,free:[[.9,1.9,1.2,2.8],[3.1,4.1,1.2,2.8]]})});u({ink:tin,kind:IRON,loose:'roof'},()=>k.lid(A.map(([x,z])=>[x+(x-29)*.04,z+(z-29)*.04]),(x,z)=>4.75-Math.abs(x-29)*.09));stack(31,29,4,5.8,.6,.6)
  }
  function bridges(){
    const st='#b9ac92',W=(q,y0,y1,ink=st)=>u({ink,kind:ASHLAR},()=>k.solid(q,y0,y1))
    /** A stone bridge between two pairs of points with arches [place, half width, spring] and breastworks. */
    const span=(a,b,c,d,y,arches,foot)=>{for(const [p0,p1,s] of [[a,b,1],[c,d,1]]){const f=F(p0,p1);wall(f,y+1,arches.map(([t,w,h])=>[f.at(s>0&&p0===c?f.long-t*f.long:t*f.long),foot,'round',w*2,h-foot+w,2.8,'dark']),{ink:st,kind:ASHLAR,y0:foot-1.5});plain(PALE,()=>{for(const [t,w,h] of arches)arch(f,p0===c?f.long-t*f.long:t*f.long,foot,h,w,.4,.12,14);block(f,0,f.long,y-.1,y+.1,.14);block(f,-.05,f.long+.05,y+1,y+1.18,.12,-.5)});const g=F(f.at(f.long,-.4),f.at(0,-.4));wall(g,y+1,[],{ink:'#c4b79c',kind:ASHLAR,y0:y-.4})}lid([a,b,c,d],y,'#aba290',PAVING)}
    span([33.9,10.9],[49.4,9.8],[49.2,4.6],[33.7,5.6],.32,[[.5,3.6,-4.2]],-9.4);span([72.7,8.7],[90.6,7.4],[90.6,3.2],[72.7,3.9],1,[[.3,2.7,-3.6],[.68,2.7,-3.4]],-8.6)
    // Retaining walls of both moats.
    const run=(l,top,foot,t=.7,cope=true)=>{for(let i=1;i<l.length;i++){const f=F(l[i-1],l[i]);u({ink:'#a99d86',kind:RUBBLE},()=>k.solid([f.at(-.03),f.at(f.long+.03),f.at(f.long,-t),f.at(0,-t)],foot,top));if(cope)plain(PALE,()=>block(f,-.05,f.long+.05,top,top+.14,.08,-t-.08))}}
    run([[49.2,4.4],[49.5,-11.9],[51.2,-31.3],[47.2,-42.4],[41.8,-46.8]].reverse().reverse().map(q=>q),1.5,-10.5);run([[52.9,35],[50.4,24],[49.4,10]],.9,-11.5);run([[72.7,3.8],[72.2,-5],[74.6,-13],[74.6,-40],[70.8,-48.6]].reverse(),1.9,-10.5);run([[73.9,37],[73.4,24],[72.7,8.8]].reverse(),1,-10.5);run([[89,-34],[88.8,-14],[89.2,3.1]].reverse(),1.7,-10.5);run([[90.2,7.5],[90.6,30.6]].reverse(),.4,-10.5);run([[53.2,42.6],[68.6,37.2],[73.9,37]],-1.2,-13)
    // Sentry boxes at the inner bridge and piers with trophies at the outer gate.
    for(const [x,z,s] of [[49.3,3.9,1],[49.5,10.6,-1]]){W([[x-.75,z+.75],[x+.75,z+.75],[x+.75,z-.75],[x-.75,z-.75]],-1,2.7);const f=F([x-.75,z+s*.76],[x+.75,z+s*.76]);const g=s>0?f:F([x+.75,z-.76],[x-.75,z-.76]);loose('#5d5344',DARK,()=>k.polygon([[-.42,.35],[.42,.35],[.42,1.7],[.3,2],[0,2.12],[-.3,2],[-.42,1.7]].map(([a,y])=>spot(g,.75+a,.02,y))));plain(PALE,()=>{k.solid([[x-.95,z+.95],[x+.95,z+.95],[x+.95,z-.95],[x-.95,z-.95]],2.7,2.95);k.cone(x,z,.95,.3,2.95,3.6,8);k.cone(x,z,.16,.3,3.6,3.85,8);k.cone(x,z,.3,.05,3.85,4.2,8)})}
    for(const z of [3.2,9.3]){const x=72.6;W([[x-.75,z+.75],[x+.75,z+.75],[x+.75,z-.75],[x-.75,z-.75]],-9,4.6,'#bda985');plain(PALE,()=>{for(const [y,o] of [[1.1,.9],[4.4,.95],[4.65,1.1]])k.solid([[x-o,z+o],[x+o,z+o],[x+o,z-o],[x-o,z-o]],y,y+.24)});// A shield with a crown between lions and flags, much simplified.
      plain('#8f8263',()=>{k.cone(x,z,.8,.62,4.88,5.2,8);k.cone(x,z,.5,.42,5.2,6.6,8);for(const o of [-1,1]){const f=o>0?F([x+.5,z+.55],[x+.5,z-.55]):F([x-.5,z-.55],[x-.5,z+.55]);k.polygon([[.05,5.4],[.55,5.05],[1.05,5.4],[1.1,6.2],[.55,6.35],[0,6.2]].map(([a,y])=>spot(f,a,.06,y)));block(f,.4,.7,5.3,6.1,.12)
          const q=(a,y)=>[x+.1*o,y,z+o*a];k.beam(q(.62,5),q(.78,5.9),.4,.36);k.beam(q(.78,5.85),q(.6,6.35),.34,.34);k.beam(q(.5,6.2),q(1.05,7),.1,.1);k.beam(q(.62,6.5),q(1.1,6.75),.5,.05);k.beam(q(.7,5.1),q(1.05,5.3),.2,.2)}k.cone(x,z,.4,.5,6.6,6.85,8);k.cone(x,z,.46,.18,6.85,7.3,8);k.cone(x,z,.12,.2,7.3,7.5,6);k.cone(x,z,.2,.04,7.5,7.75,6)})}
    loose('#3a3a38',IRON,()=>{for(const [a,b] of [[4,6.2],[6.3,8.5]]){for(const y of [1.2,2.1,3.7])k.beam([72.6,y,a],[72.6,y,b],.07);for(let i=0;i<=14;i++){const z=mix(a,b,i/14);k.beam([72.6,1.05,z],[72.6,4.1-.35*Math.abs(i/7-1),z],.045)}}})
    // Pavilion with a red roof, the small tower at the corner.
    const R=[[68.9,17.4],[71.4,17.3],[71.2,12.6],[68.8,12.7]];for(let i=0;i<4;i++)wall(F(R[i],R[(i+1)%4]),2.4,[],{ink:'#c4b69a',y0:-1});roof([[[68.5,2.3,17.8],[71.8,2.3,17.7],[70.1,3.6,15.1]],[[71.8,2.3,17.7],[71.6,2.3,12.2],[70.1,3.6,15.1]],[[71.6,2.3,12.2],[68.4,2.3,12.3],[70.1,3.6,15.1]],[[68.4,2.3,12.3],[68.5,2.3,17.8],[70.1,3.6,15.1]]])
    const Q=[[65.9,32.9],[68.7,36.9],[73.7,35.3],[73.4,30.5],[68.8,29]];Q.forEach((q,i)=>{const f=F(q,Q[(i+1)%5]);wall(f,4.6,i%2?wins(f,[f.long/2],1.4,.8,1.3):[],{ink:'#b7aa90',kind:RUBBLE,y0:-12});plain(PALE,()=>block(f,0,f.long,4.2,4.5,.16));u({ink:'#b7aa90',kind:RUBBLE},()=>{const n=Math.round(f.long/1.3);for(let j=0;j<n;j++)k.solid([f.at((j+.2)*f.long/n),f.at((j+.8)*f.long/n),f.at((j+.8)*f.long/n,-.35),f.at((j+.2)*f.long/n,-.35)],4.55,5.3)})});lid(Q,4.5,'#c9c0ae',PAVING)
  }
  function parterre(){
    // Own axes: a along the garden from its fountain, b across towards the valley.
    const C=Math.cos(.068),S=Math.sin(.068),L=(a,b)=>[132.6+a*C+b*S,17.4-a*S+b*C],Y=()=>-.95,y=o=>o-.95,put=(pts,ink,o=.07,kind=TURF)=>{const r=pts.map(q=>L(...q));u({ink,kind,loose:true},()=>k.lid(r,y(o,r)))}
    const all=draw=>{for(const s of [-1,1])for(const t of [-1,1])draw((a,b)=>[a*s,b*t])},both=draw=>{for(const s of [-1,1])draw((a,b)=>[a*s,b])},bow=(c,d,r,q,from,to,n=8)=>Array.from({length:n+1},(_,i)=>{const t=mix(from,to,i/n)/57.2958;return [c+Math.cos(t)*r,d+Math.sin(t)*q]}),flower=(list,ink,h=.32,r=.34)=>loose(ink,LEAVES,()=>{for(const [a,b] of list){const [x,z]=L(a,b),v=Y(x,z);k.cone(x,z,r,r*.6,v,v+h,5)}})
    const frameRing=[[-36.5,-8.6],[-36.5,9.6],[36,9.6],[36,-8.6]];{const r=frameRing.map(q=>L(...q));u({ink:'#d8d0bd',kind:PAVING,loose:true},()=>k.lid(r,y(.02,r)))}
    both(q=>{const o=[...bow(30.2,0,0,0,0,0,0),[22.4,-7.8],[28.6,-7.8],[31,-4.5],[31.6,0],[31,4.5],[28.6,7.8],[22.4,7.8],[20.8,4],[20.4,0],[20.8,-4]].slice(1).map(v=>q(...v));put(o,LAWN);put(bow(26,0,1.5,1.1,0,330,11).map(v=>q(...v)),'#e6dfcc',.12,PLAIN);flower(bow(26,0,3.6,4.2,0,340,18).map(v=>q(...v)),'#9c4a36');flower(bow(26,0,.7,.4,0,300,5).map(v=>q(...v)),'#59702f',.9,.4)
      put([...bow(19.6,0,3.6,4.3,90,270)].map(v=>q(...v)),LAWN);put(bow(18.8,0,2,2.9,90,270).map(v=>q(...v)),'#6b4636',.12,PLAIN);flower(bow(18.2,0,1.2,2.4,100,260,9).map(v=>q(...v)),'#8f3f34',.4)
      // Fans of red flowers.
      put(bow(9.4,0,3.3,3.3,0,340,17).map(v=>q(...v)),'#ebe5d6',.05,PLAIN);for(let i=-2;i<3;i++){const t=i*.42,e=(l,w)=>q(12-Math.cos(t)*l+Math.sin(t)*w,Math.sin(t)*l+Math.cos(t)*w);put([e(.9,-.06),e(4.6,-.34),e(5,0),e(4.6,.34),e(.9,.06)],'#a8362c',.13+.004*(i+2),PLAIN)}})
    all(q=>{put([...bow(12.6,8.2,4.6,4.4,180,360,10)].map(v=>q(...v)),LAWN);put(bow(12.6,6.5,2,.75,0,330,11).map(v=>q(...v)),'#d9a897',.12,PLAIN);put([[17.9,7.8],[21.4,7.8],[19.9,5],[17.6,5]].map(v=>q(...v)),LAWN);put([[6.2,-.001],[6.4,2.6],[4.9,3.4],[5.6,.6]].map(v=>q(...v)),LAWN);put([[1.2,7.8],[7.4,7.8],[7.2,6],[5.8,4.6],[4.2,5],[1.2,6.1]].map(v=>q(...v)),LAWN);put([[13,2.6],[15.3,3.2],[16.8,4.6],[17,5.8],[14.6,4.1],[12.4,3.6]].map(v=>q(...v)),LAWN);flower([[3.4,7],[19.6,6.6]].map(v=>q(...v)),'#4b6b33',.8,.4)})
    flower(Array.from({length:44},(_,i)=>{const t=i*2.4,r=2.7+((i*7)%10)*.17;return [Math.cos(t)*r,Math.sin(t)*r]}).filter(v=>Math.abs(v[0])>.6),'#7c8b45',.42,.42);flower(Array.from({length:22},(_,i)=>[Math.cos(i*2.4)*3.5,Math.sin(i*2.4)*3.5]).filter(v=>Math.abs(v[0])>.6),'#d8c45e',.5,.2)
    {const [x,z]=L(0,0),v=Y(x,z);plain('#c9bda3',()=>k.cone(x,z,1.75,1.75,v,v+.42,18));loose('#5f7f7a',WATER,()=>k.cone(x,z,1.5,1.5,v+.3,v+.46,18));plain('#eef3f4',()=>{k.cone(x,z,.06,.12,v+.4,v+1.7,6);k.cone(x,z,.12,.02,v+1.7,v+2.1,6)})}
    // Walls towards the road and over the valley, and the clipped arbour at the western end.
    const line=(p0,p1,y0,y1,t=.6)=>{const f=F(p0,p1);u({ink:'#aba088',kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-t),f.at(0,-t)],y0,y1));plain(PALE,()=>block(f,0,f.long,y1,y1+.14,.08,-t-.08))};line([90.8,31],[140,30.2],-10,-.7);line([140,30.2],[168,29.4],-10,-.7);line([168,2.4],[130,5],-2,2.5,.5);line([130,5],[90.6,7.9],-2,1.9,.5)
    for(let b=-10;b<11;b+=1.7)if(Math.abs(b)>2.4){const [x,z]=L(-38.4,b);loose('#4d7034',LEAVES,()=>{k.cone(x,z,1.1,1.25,-1.2,.5,7);k.cone(x,z,1.25,.5,.5,1.7,7)})}else if(Math.abs(b)<1){const [x,z]=L(-38.4,b);plain('#8d8a80',()=>k.cone(x,z,.09,.09,-1,2.4,6));loose('#a9bcc4',PLAIN,()=>k.cone(x,z,2.6,.2,2.4,3.3,8))}
    // Hedges along both sides.
    loose(HEDGE,LEAVES,()=>{for(const [b,h] of [[10.6,.9],[-9.4,.6]])for(let a=-36;a<34;a+=2.2){const f=F(L(a,b),L(a+2,b)),v=Math.min(Y(...f.at(0)),Y(...f.at(f.long)));k.solid([f.at(0,.35),f.at(f.long,.35),f.at(f.long,-.35),f.at(0,-.35)],v-.4,v+h)}})
  }
  for(const [x,z,h] of TREES)p.tree(x,z,h)
}
export const castle=surveyed({
  id:'langenburg',name:['Langenburg Castle','Schloss Langenburg'],place:['Germany','Deutschland'],spot:[9.84343,49.25300],zero:429.9,survey:250,reach:250,park:170,office:'bw',more,
  sun:[150,42],
  level:[strip([[28.8,-33.7],[23.5,-33.7],[22.3,-30.8],[15.1,-30.5],[-1.8,-28.3],[-11.6,-27.2],[-31,-25.3],[-41.6,-25.7],[-43,-26.6]],3,4,-8.9),strip([[-41,20.2],[-17.8,20.6],[-18,22.3],[-16,26.9],[-10.2,31.2],[-2.4,33.2],[4.8,35.8],[8.4,36.3],[21.4,35.9],[28,37.7],[48.3,42.4],[53.2,42.7],[68.6,37.2],[73.9,37]],2.6,3.4,-9.4),
    strip([[51.2,-31.3],[49.5,-11.9],[49.2,4.4]],.4,3,-8.2),strip([[73.9,37],[73.4,24],[72.7,8.8],[72.7,3.8],[72.2,-5],[74.6,-13],[74.6,-40]],.4,3.2,-8.2),strip([[88.8,-30],[88.8,-14],[89.2,3.1],[90.2,7.5],[90.6,30.6]],.4,3.2,-8.2),strip([[90.8,31],[140,30.2],[168,29.4]],1.5,3,-8),
    [NORTH,-2.6],[COURT,-1.2],[FORE,-1.3],[GARDEN,-3],[[[-44.4,-22],[-44.4,10.6],[-34,20.4],[-17,20.4],[-17,16],[3,15.6],[28.6,14.6],[34,12],[33.4,-24],[26,-22.4],[-20,-18.4]],-2.6],[[[-56.4,-8.4],[-49,-10.6],[-47.6,-13.2],[-50,-20.4],[-44,-20.4],[-44,8.4],[-56,8.6]],-1.4],[BASTION,-3],[[[21.4,35.8],[53.2,42.8],[53,35.4],[34.6,31.4],[36,26],[28,20.6],[22,26]],-10.6],[PARTERRE,-1.12],[MOAT,(x,z,y)=>Math.min(y,-8.1)]],
  clear:(x,z)=>x>-60&&x<54&&z>-47&&z<36,
  look:{loose:true,windows:{wide:1,high:1.4,every:3.6,story:3.1},wall:['#ddd2bb',PLASTER],roof:['#9a614a',3],openings:(k,ground,data)=>{for(const b of data){const q=b.foot[0]||b.points.map(o=>[o[0],o[2]]),n=q.length,x=q.reduce((s,o)=>s+o[0]/n,0),z=q.reduce((s,o)=>s+o[1]/n,0);if(x>-72&&x<92&&z>-46&&z<44||x>=92&&x<164&&z>3&&z<33)b.skip=true}return []}},
  home:[[0,6,2],128,30,165],mini:{view:[[-4,2,0],128,34,225],foot:-30},table:[4,0,132,60],
  stages:[[2024,['Today','Heute'],['The palace after the rebuilding that followed the fire of 1963.','Das Schloss nach dem Wiederaufbau, der dem Brand von 1963 folgte.']]],
  sights:[[['Renaissance court','Renaissancehof'],[4,7,-5],262,10,34],[['Northern wing with its gables','Nordflügel mit seinen Giebeln'],[-10,8,-10],172,14,30],[['Stair tower','Treppenturm'],[-29,8,-7],112,8,26],[['Front to the town','Stadtseite'],[33,5,-6],84,8,66],[['Gate to the inner court','Tor zum inneren Hof'],[22,7,8],248,6,30],[['Rough blocks of the gun tower','Buckelsteine des Geschützturms'],[35,2,-27],62,4,34],[['South house over the valley','Südbau über dem Tal'],[-10,8,14],186,10,58],[['Tower on the south-west','Südwestlicher Turm'],[-46,6,12],222,4,44],[['Baroque garden','Barockgarten'],[132,0,17],178,38,58],[['The whole palace','Das ganze Schloss'],[-2,4,-2],158,42,150]],
  story:[['The castle stands at the tip of a narrow ridge high above the Jagst. A lord of Langenburg is named in 1201, castle and town in 1226. Soon after, the lords of Hohenlohe took it over and enlarged it from 1235 on.','Die Burg steht an der Spitze eines schmalen Bergrückens hoch über der Jagst. 1201 wird ein Herr von Langenburg genannt, 1226 werden es Burg und Stadt. Bald darauf übernahmen sie die Herren von Hohenlohe und bauten sie ab 1235 aus.'],
    ['In the 15th century it was made ready for cannons. When Count Philipp Ernst made it his home in 1610, he turned the fortress into a palace of the Renaissance. The gables, galleries and towers of the court were finished in 1616, the chapel in 1621.','Im 15. Jahrhundert wurde sie für Kanonen hergerichtet. Als Graf Philipp Ernst sie 1610 zu seinem Sitz machte, wurde aus der Festung ein Renaissanceschloss. Giebel, Galerien und Türme des Hofes waren 1616 fertig, die Kapelle 1621.'],
    ['In the 18th century the eastern wing got its Baroque front, the wooden bridges gave way to stone ones, and a garden was laid out before the gate.','Im 18. Jahrhundert erhielt der Ostflügel seine barocke Front, steinerne Brücken ersetzten die hölzernen, und vor dem Tor entstand ein Garten.'],
    ['In the night of 23 January 1963 a faulty chimney set the palace on fire. The eastern wing and part of the northern one burned out. To pay for the rebuilding the family sold Weikersheim Palace. Queen Elizabeth II and Prince Philip saw the works on 24 May 1965; a year later they were complete. The family still lives here and shows part of the rooms.','In der Nacht zum 24. Januar 1963 setzte ein schadhafter Kamin das Schloss in Brand. Der Ostflügel und ein Teil des Nordflügels brannten aus. Um den Wiederaufbau zu bezahlen, verkaufte die Familie Schloss Weikersheim. Königin Elisabeth II. und Prinz Philip besuchten die Baustelle am 24. Mai 1965; ein Jahr später war sie abgeschlossen. Die Familie wohnt noch heute hier und zeigt einen Teil der Räume.']],
  about:['Outlines, eaves, ridges, towers and ground come from the 3D survey, the surface model and the aerial picture of Baden-Württemberg. Fronts, gables, galleries and towers are drawn by hand after nine photographs from the ground and eleven from the air. Few photographs show the northern side, the outer side of the western wing and the southern side of the court closely, so windows there are partly estimated. Only parts of the inscription in the court could be read; the letters between them are filled in. The flower beds follow the aerial picture in a simplified form.','Umrisse, Traufen, Firste, Türme und Gelände stammen aus der 3D-Vermessung, dem Oberflächenmodell und dem Luftbild von Baden-Württemberg. Fassaden, Giebel, Galerien und Türme sind nach neun Fotografien vom Boden und elf aus der Luft von Hand gezeichnet. Die Nordseite, die Außenseite des Westflügels und die Südseite des Hofes zeigt kaum eine Fotografie aus der Nähe, daher sind Fenster dort teils geschätzt. Von der Inschrift im Hof waren nur Teile lesbar; die Buchstaben dazwischen sind ergänzt. Die Blumenbeete folgen vereinfacht dem Luftbild.'],
  sources:[['Langenburg Castle: history','https://schloss-langenburg.de/en/das-schloss/castle-history/'],['museum.de: inner courtyard of Langenburg Castle','https://www.museum.de/de/audioguide/71/4/EN/0'],['alleburgen.de: Langenburg (German)','https://www.alleburgen.de/bd.php?id=12735']]
})
