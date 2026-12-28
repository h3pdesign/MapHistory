import {arc,at,CLOTH,EARTH,frame,PLAIN,PLASTER,rect,ROCK,WATER,WOOD} from './kit.js'
import {props} from './props.js'
import {chance} from './ruin.js'
import {LOOKS,maya,outside,soft} from './maya.js'

// Chichén Itzá, in metres around 88.569 W, 20.6815 N, 31 m above the sea. The buildings of the north stand turned by 17 to 22 degrees.
const TERRACE=[[-219,-243],[-52,-276],[281,-177],[396,44],[364,221],[156,265],[-104,166],[-229,22]]
const CENOTE=[132,-525],XTOLOC=[-10,294],BOX=[-620,-640,640,700]
const beyond=(x,z)=>Math.max(BOX[0]-x,x-BOX[2],BOX[1]-z,z-BOX[3])
const hole=(x,z,[a,b],r)=>soft(r+13,r+4,Math.hypot(x-a,z-b))
export function land(x,z,natural,year=1050){
  // Flat limestone. The forest of today is low, and the satellite sees a mixture of its crowns and the ground.
  const own=Math.max(-3,Math.min(2,(natural-3.5)*.4-1)),d=outside(TERRACE,x,z),flat=own*soft(-20,40,d)
  const y=flat-20*hole(x,z,CENOTE,29)-13*hole(x,z,XTOLOC,24)
  return year<=1400?y:y+(natural-1-y)*soft(-6,40,beyond(x,z))
}
const F={
  castillo:frame(37.3,1,21.8),court:frame(-113.5,-166,17.3),warriors:frame(197,-15,290),tables:frame(199,-79,290),osario:frame(-190,176,292),caracol:frame(-176,414,294),tower:frame(-177.5,406,277),
  skulls:frame(-42,-147,18),eagles:frame(-34.5,-115,18),venus:frame(71.6,-110,20),nunnery:frame(-249,540,9),wing:frame(-216,541,99),church:frame(-187,533,280),
  akab:frame(-68,525,287),red:frame(-263,315,284),deer:frame(-312,274,284),panels:frame(-170,488,203),xtoloc:frame(24,243,292),market:frame(222,205,20),bath:frame(321,191,290)
}
const NORTHGROUP=[[-190,-245],[-60,-268],[110,-215],[262,-120],[300,60],[288,215],[150,220],[110,70],[-10,62],[-120,-60],[-196,-120]]
const CLEAR=[NORTHGROUP,arc(...CENOTE,42,0,360,14),arc(...XTOLOC,33,0,360,12),[[62,-190],[84,-190],[106,-500],[84,-500]],[[-222,142],[-160,140],[-124,190],[-128,212],[-212,212]],[[-238,352],[-120,372],[-140,480],[-238,460]],[[-282,488],[-168,506],[-166,560],[-282,568]],[[-52,494],[-90,488],[-104,554],[-60,558]],[[-240,292],[-292,288],[-296,340],[-240,340]],[[-332,256],[-290,258],[-292,294],[-334,290]],[[4,218],[44,226],[36,266],[6,262]],[[-120,196],[-120,212],[10,254],[12,238]]]
const clearing=(x,z)=>Math.min(...CLEAR.map(r=>outside(r,x,z)))
// About 1843 cattle of a ranch grazed between the ruins.
const PASTURE=[[-200,-240],[-60,-262],[96,-120],[104,60],[-10,72],[-120,-40],[-200,-110]],SOUTHCLEAR=[...CLEAR.slice(5,7)]
const pasture=(x,z)=>Math.min(outside(PASTURE,x,z),outside(arc(...CENOTE,36,0,360,14),x,z),outside(arc(...XTOLOC,29,0,360,12),x,z),...SOUTHCLEAR.map(r=>outside(r,x,z)))

export function build(k,ground){
  const G=(x,z)=>ground(x,z,1050),W=(x,z)=>ground(x,z,2025),m=maya(k,G),own=props(k,G),{person,tree}=own,{pyramid,stair,mask,palace,hut,palm,mound,way,tiles,loose,paint,spot,strip,serpent,serpentColumn,chacmool,columns,merlons,rainmask,stela}=m
  const during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const EARLY=[0,980],CITY=[980,1400],OLD=[0,1400],WILD=[1400,1920],RUIN=[1400,1e4],NOW=[1920,1e4],{red,cream}=LOOKS,pale=(o,by)=>({...o,...by}),today=pale(LOOKS.today,{body:'#b3aa98',trim:'#bdb4a2',comb:'#a39b8a',stair:'#b5ad9c',high:'#c4bcab',skin:'#a89f8e',floor:'#aaa288'}),lost=pale(LOOKS.lost,{body:'#aaa18e',trim:'#b5ac99',comb:'#9b9382'})
  const box=(look,f,...q)=>paint(look.body,look.kind,()=>m.box(f,...q)),trim=(look,f,...q)=>paint(look.trim,look.kind,()=>m.box(f,...q))
  /** A flat-roofed temple as in the north of the city: a sloping foot, walls, three bands with panels above. doors: [bearing from the front, places across, width]. */
  function temple(f,l,w,y,{h=3.4,up=2.6,look=red,doors=[[0,[0],2]],crest=true,worn=0,open=1.6}={}){
    const holes=doors.flatMap(([t,places,wide])=>places.map(b=>{const g=frame(f.x,f.z,f.turn+t);return [at(g,(t%180?w:l)/2,b),y+.35,'rect',wide,Math.min(2.5,h-.7),open,'dark']})),ring=e=>rect(f,l+2*e,w+2*e),top=[look.floor,look.kind]
    trim(look,f,0,0,l+.8,w+.8,y-.3,y+.3,{top});paint(look.body,look.kind,()=>{k.solid(ring(0),y+.28,y+h,{openings:holes});k.solid(ring(-.12),y+h+.28,y+h+up-.25)})
    paint(look.trim,look.kind,()=>{k.solid(ring(.25),y+h-.02,y+h+.3);k.solid(ring(.28),y+h+up-.28,y+h+up,{top})})
    for(let i=0;i<4;i++){const g=frame(f.x,f.z,f.turn+i*90),a=(i%2?w:l)/2-.1,wide=(i%2?l:w),n=Math.max(1,Math.round(wide/4.4)),p=spot(g);loose(look.comb,PLAIN,()=>{for(let j=0;j<n;j++){const b=(j+.5)*wide/n-wide/2,e=wide/n*.4,v=y+h+.3+(up-.55)/2,t=(up-.9)/2;strip(g,p(a,b-e,v+t),p(a,b+e,v+t),.2,.16);strip(g,p(a,b-e,v-t),p(a,b+e,v-t),.2,.16);strip(g,p(a,b-e,v-t),p(a,b-e,v+t),.2,.16);strip(g,p(a,b+e,v-t),p(a,b+e,v+t),.2,.16)}})}
    if(crest)merlons(f,l+.3,w+.3,y+h+up,look,2.2,.95)
    return y+h+up
  }

  /* ---- The Castillo ---- */
  const JAGUAR=(f,a,b,y)=>{const p=spot(f);k.using({ink:'#a8281c',kind:PLAIN,part:'room'},()=>{m.box(f,a,b,1.1,.46,y+.42,y+.74);for(const u of [-.42,.42])for(const v of [-.16,.16])m.box(f,a+u,b+v,.16,.14,y,y+.44);m.box(f,a+.66,b,.42,.36,y+.5,y+.9);k.using({ink:'#3f9a78'},()=>{for(const u of [-.3,0,.3])m.box(f,a+u,b,.1,.48,y+.55,y+.65)})})}
  function castillo(look,era){
    const f=F.castillo,r=era==='ruin',n=9,H=24,foot=27.65,step=2.02,w=9.2,worn=r?.22:0
    pyramid(f,{base:[-foot,foot,foot],top:[-foot+step*8,foot-step*8,foot-step*8],y0:0,y1:H,n,c:1.6,corner:'round',look,apron:.12,share:.6,worn})
    for(let i=0;i<4;i++){
      const g=frame(f.x,f.z,f.turn+i*90),p=spot(g);stair(g,32.6,0,10.4,H,w,{look:r?today:cream,rise:H/91,ramps:1.25,worn:r?(i===1||i===2?.34:.04):0,back:.8})
      // Every terrace has sunken panels; the nine terraces halved by the stair make eighteen, the months of the calendar.
      loose(look.comb,look.kind,()=>{for(let j=0;j<n;j++){const a=foot-step*j-.42,y=j*H/n+1.05,b0=w/2+2.1,b1=a-1.8,c=j>7?1:j>5?2:3;for(const s of [-1,1])for(let q=0;q<c;q++){const u=b0+(b1-b0)*(q+.12)/c,v=b0+(b1-b0)*(q+.88)/c;if(v-u>.6)strip(g,p(a,s*u,y-.05),p(a,s*v,y-.05),1.1,.34)}}})
      if(!i)for(const s of [-1,1])serpent(g,32.4,s*(w+1.25)/2,.1,1.5,r?today:{...red,skin:'#4f8a5c'})
    }
    temple(f,13.4,16,H,{h:3.5,up:2.9,look,doors:[[0,[-2.5,0,2.5],1.7],[90,[0],1.8],[180,[0],1.8],[270,[0],1.8]],crest:!r});for(const b of [-1.25,1.25])serpentColumn(f,7,b,H+.3,2.4,r?today:cream,.62)
    k.using({ink:'#d8ccb2',kind:PLASTER},()=>{k.vault(frame(...at(f,4.7,0),f.turn+90),12.4,1.9,H+.32,H+2.6,H+5,{});k.vault(frame(...at(f,.6,0),f.turn+90),8,3.6,H+.32,H+2.5,H+4.9,{});k.vault(frame(...at(f,-4.8,0),f.turn+90),12.4,1.8,H+.32,H+2.6,H+5,{})})
  }
  // The older pyramid inside, seen as a thin gap where the Castillo is cut open, with its chamber.
  function inner(){
    const f=F.castillo,n=9,H=17,out=[],steps=d=>{const q=[[-16.5+d,0]];for(let i=0;i<n;i++)q.push([-16.5+d+i*1.25,(i+1)*H/n-d],[-16.5+d+(i+1)*1.25,(i+1)*H/n-d]);return [...q,...q.slice().reverse().map(([a,y])=>[-a,y])]}
    out.push(...steps(.32).reverse(),...steps(0));k.using({part:'room',ink:'#c65a40',kind:PLASTER},()=>{k.plate(f,out.map(([a,y])=>[a,y+.05]),[],32)})
    k.using({ink:'#d0a58a',kind:PLASTER},()=>k.vault(frame(...at(f,1.6,0),f.turn+90),8,1.9,H+.1,H+2.2,H+4.4,{floor:['#a8553f',PLASTER]}));k.using({ink:'#d8ccb2',kind:PLASTER},()=>k.vault(frame(...at(f,-1.4,0),f.turn+90),4.4,2.1,H+.1,H+2.2,H+4.4,{floor:['#a8553f',PLASTER]}))
    JAGUAR(f,-1.5,0,H+.12);k.using({part:'room',ink:'#c9bd9f',kind:PLAIN},()=>{m.box(f,1.7,0,.7,1.4,H+.12,H+.5);m.box(f,1.7,-.5,.3,.3,H+.5,H+1.05)})
  }
  const KUKULKAN=[['El Castillo, Temple of Kukulkan','El Castillo, Tempel des Kukulkan'],['A calendar in stone: four stairs of 91 steps and one more make 365. At the equinoxes the edges of the terraces throw a shadow down the north stair that ends in the head of a feathered serpent. It is 30 metres high and stands over two older pyramids.','Ein Kalender aus Stein: Vier Treppen mit je 91 Stufen und eine letzte ergeben 365. Zur Tagundnachtgleiche werfen die Kanten der Terrassen einen Schatten auf die Nordtreppe, der im Kopf einer gefiederten Schlange endet. Die Pyramide ist 30 Meter hoch und steht über zwei älteren.']]

  /* ---- The Great Ball Court ---- */
  function court(look,era){
    const f=F.court,r=era!=='city',worn=r?.2:0,wall=r?lost:look
    story(['Great Ball Court','Großer Ballspielplatz'],['The largest in Mesoamerica. Two walls 8 metres high stand 30 metres apart, and two stone rings hang 6 metres up. Reliefs on the benches show two teams, and a player who has lost his head.','Der größte in Mesoamerika. Zwei 8 Meter hohe Mauern stehen 30 Meter auseinander, zwei Steinringe hängen in 6 Metern Höhe. Reliefs auf den Bänken zeigen zwei Mannschaften und einen Spieler ohne Kopf.'],()=>{
      for(const s of [-1,1]){
        const g=frame(...at(f,0,s*19),f.turn-s*90),p=spot(g)
        paint(wall.body,wall.kind,()=>{k.solid(rect(g,8,96),-.6,8,{out:.3,top:[wall.floor,wall.kind]});k.plate(g,[[3.5,-.6],[6.6,-.6],[6.6,.8],[5.2,2],[3.5,2]],[],96)});trim(wall,g,3.7,0,1,96.2,7.5,8.15);trim(wall,g,-3.7,0,1,96.2,7.5,8.15)
        // The rings, and the carved benches in the middle and at both ends.
        loose(r?'#8f897b':'#3f7f62',PLAIN,()=>{for(let i=0;i<14;i++){const e=t=>p(4.75+Math.cos(t/14*6.283)*.5,0,6+Math.sin(t/14*6.283)*.5);k.beam(e(i),e(i+1),.34,.26)}});loose(wall.deep,PLAIN,()=>{for(const b of [-38,0,38]){strip(g,p(5.95,b-6,1.42),p(5.95,b+6,1.42),1.1,.12)}});loose(wall.comb,PLAIN,()=>{for(const b of [-38,0,38])for(let i=0;i<14;i++)strip(g,p(6.06,b-5.6+i*.86,1),p(6.06,b-5.6+i*.86,1.85),.36,.1)})
        for(let i=0;i<3;i++)stair(frame(g.x,g.z,g.turn+180),10,0,4.2,8,6,{look:r?today:cream,rise:.34,b:(i-1)*36})
      }
    })
    story(['Temple of the Jaguars','Tempel der Jaguare'],['The upper room looks over the court between two serpent columns; paintings of a battle covered its walls. In the lower one, open to the great square, stands a throne in the shape of a jaguar.','Der obere Raum blickt zwischen zwei Schlangensäulen über den Platz; Bilder einer Schlacht bedeckten seine Wände. Im unteren, zum großen Platz hin offenen Raum steht ein Thron in Gestalt eines Jaguars.'],()=>{
      const g=frame(...at(f,-41,20),f.turn-90),low=frame(...at(f,-41,27),f.turn+90);box(wall,g,-1,0,10,14,7,8.6,{out:.2});temple(g,7,12,8.6,{h:3.2,up:3.4,look:wall,doors:[[0,[-2.4,0,2.4],1.8]],crest:!r});for(const b of [-1.2,1.2])serpentColumn(g,3.9,b,8.8,2.4,r?today:cream,.62)
      temple(low,6,12,0,{h:3.2,up:2,look:wall,doors:[[0,[-2.6,0,2.6],2]],crest:false,open:2.6});loose(wall.skin,PLAIN,()=>{m.box(low,2.6,0,.5,1.2,.3,.5);m.box(low,2.6,0,.4,1,.75,1.05);m.box(low,2.6,.62,.36,.36,.8,1.2);for(const b of [-.4,.4])m.box(low,2.6,b,.3,.16,.4,.8)})
    })
    for(const [a,t,w,y] of [[78,180,13,3.4],[-79,0,25,2]]){const g=frame(...at(f,a,0),f.turn+t);box(wall,g,-1,0,9,w+4,-.5,y,{out:.4,top:[wall.floor,wall.kind]});stair(g,3.6+y*1.1,0,3.6,y,5,{look:r?today:cream,rise:.3});temple(g,6,w,y,{h:2.9,up:2,look:wall,doors:[[0,w>20?[-9,-6,-3,0,3,6,9]:[-2.2,0,2.2],1.7]],crest:!r});for(const s of [-1,1])box(wall,g,-1,s*(w/2+2+(26-w/2)/2),1.6,26-w/2,-.4,2.6)}
  }

  /* ---- Low platforms on the square ---- */
  function platform(f,s,h,look,{heads=true}={}){box(look,f,0,0,s,s,-.4,h*.55,{out:.35});trim(look,f,0,0,s+.1,s+.1,h*.55,h,{top:[look.floor,look.kind]});for(let i=0;i<4;i++){const g=frame(f.x,f.z,f.turn+i*90),p=spot(g);stair(g,s/2+h*1.1,0,s/2-.3,h,s*.36,{look:look===red?cream:look,rise:.27,ramps:.42,sink:.4,back:.4});if(heads)for(const e of [-1,1])serpent(g,s/2-.4,e*(s*.18+.2),h-.05,.66,look);loose(look.comb,PLAIN,()=>{for(const e of [-1,1])strip(g,p(s/2+.02,e*s*.25,h*.77),p(s/2+.02,e*s*.46,h*.77),h*.34,.12)})}}
  function skulls(look,racks){
    const f=F.skulls,p=spot(f);box(look,f,0,0,58,12.4,-.4,1.1,{out:.3});trim(look,f,0,0,58.2,12.6,1.08,1.7,{top:[look.floor,look.kind]});box(look,f,0,12.2,17,12.4,-.4,1.1,{out:.3});trim(look,f,0,12.2,17.2,12.6,1.08,1.7,{top:[look.floor,look.kind]});stair(frame(...at(f,0,18),f.turn+90),3,0,.2,1.7,6,{look,rise:.28})
    // Four rows of carved skulls run around it.
    for(const [g,len,a] of [[frame(f.x,f.z,f.turn+90),56,6.35],[frame(f.x,f.z,f.turn-90),56,6.35],[f,11,29.15],[frame(f.x,f.z,f.turn+180),11,29.15]]){const q=spot(g),n=Math.round(len/1.25);loose(look.comb,PLAIN,()=>{for(let i=0;i<n;i++)for(let j=0;j<2;j++){const b=(i+.5+(j?.25:0))*len/n-len/2;if(Math.abs(b)>len/2-.4||a<7&&g.turn===f.turn+90&&Math.abs(b)<9)continue;strip(g,q(a+.03,b,.35+j*.62),q(a+.03,b,.8+j*.62),.5,.1)}})}
    if(racks)for(let i=0;i<9;i++){const a=-26+i*6.5;loose('#7d6243',WOOD,()=>{for(const b of [-4.6,0,4.6])k.beam(p(a,b,1.6),p(a,b,4.6),.16);for(let j=0;j<3;j++)k.beam(p(a,-5,2.4+j*.9),p(a,5,2.4+j*.9),.09)});loose('#e2d9c4',PLAIN,()=>{for(let j=0;j<3;j++)for(let b=-4;b<=4;b+=1.1)if(Math.abs(chance(a+b,j))<.8)m.box(frame(...at(f,a,0),f.turn),0,b+.3,.22,.2,2.27+j*.9,2.55+j*.9)})}
  }

  /* ---- Temple of the Warriors and the thousand columns ---- */
  function warriors(look,era){
    const f=F.warriors,r=era!=='city',worn=r?.3:0,H=11.4
    pyramid(f,{base:[-20,18,20],top:[-14.6,12.6,14.6],y0:0,y1:H,n:4,c:0,corner:'plain',look,apron:.18,share:.55,worn});stair(f,26.5,0,12,H,9,{look:r?today:cream,rise:.32,ramps:1.1})
    loose(look.comb,PLAIN,()=>{for(let i=0;i<4;i++){for(const s of [0,90,270]){const g=frame(f.x,f.z,f.turn+s),p=spot(g),a=(s?20:18)-i*1.8-.1,y=(i+.27)*H/4;for(let j=0;j<6;j++){const b=(j-2.5)*5.2;if(!s&&Math.abs(b)<6.4||Math.abs(b)>a-1)continue;strip(g,p(a+.12,b-1.7,y),p(a+.12,b+1.7,y),1,.16)}}}})
    if(r){for(const s of [-1,1]){box(look,f,-1.5,s*9.6,20,1.6,H,H+4);trim(look,f,-1.5,s*9.6,20.2,1.9,H+3.9,H+4.4);box(look,f,8.4,s*6.6,1.6,6.6,H,H+4);trim(look,f,8.4,s*6.6,1.9,7,H+3.9,H+4.4)}columns(frame(...at(f,-1.5,0),f.turn),5,5,3.2,3.2,H,2.6,{look,roof:false,round:false})}
    else temple(frame(...at(f,-1.4,0),f.turn),21,21,H,{h:4,up:3,look,doors:[[0,[-3,0,3],2.1]]})
    for(const s of [-1,1]){serpentColumn(f,9.6,s*1.6,H+.2,3.1,r?today:cream,.8);rainmask(f,9.4,s*6.4,H+1,2.6,2.2,look);stela(...at(f,12.2,s*5.6),f.turn,1.6,{y:H,look,altar:false})}chacmool(f,11.2,0,H,r?today:red)
    // The colonnades: along the front, and around the square behind.
    const o={look,roof:!r},hall=frame(...at(f,31,-26),f.turn);box(r?today:cream,hall,0,0,14.5,100,-.5,.75,{top:[look.floor,look.kind]});columns(hall,4,28,3.4,3.5,.75,2.7,{...o,round:!r&&false})
    for(const b of [-26,26])stair(frame(...at(hall,0,b),hall.turn),8.6,0,7.1,.75,8,{look:r?today:cream,rise:.25,sink:.4,back:.3})
    const north=frame(...at(f,-22,-27),f.turn-90);columns(north,4,24,3.5,3.7,.4,2.8,{...o,round:true});const east=frame(292,60,292);columns(east,3,18,3.6,3.7,.4,2.8,{...o,round:true})
  }
  function tables(look,r){const f=F.tables;pyramid(f,{base:[-15,13,14.4],top:[-10.6,8.8,10.2],y0:0,y1:7.4,n:4,c:0,corner:'plain',look,apron:.16,share:.55,worn:r?.35:0});stair(f,19.4,0,8.2,7.4,6.4,{look:r?today:cream,rise:.32,ramps:.8});temple(frame(...at(f,-1,0),f.turn),13,16.4,7.4,{h:3.2,up:r?.8:2.4,look,doors:[[0,[-2.6,0,2.6],1.8]],crest:!r})}
  function market(look,r){
    const f=F.market;box(r?today:cream,f,0,0,13,76,-.5,1.3,{top:[look.floor,look.kind]});stair(f,9.4,0,6.4,1.3,9,{look:r?today:cream,rise:.26,sink:.4});box(look,f,-6,0,1.2,76,1.2,r?3:4.6);columns(frame(...at(f,2.2,0),f.turn),2,20,3.6,3.8,1.3,2.9,{look,roof:!r,round:true});if(!r)trim(look,f,-3,0,8,76,4.5,5.2,{top:[look.floor,look.kind]})
    // Behind it a court with tall slim columns.
    const c=frame(...at(f,-19,0),f.turn);loose(look.body,look.kind,()=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++){if(i%6&&j%6)continue;const p=at(c,(i-3)*2.6,(j-3)*2.6),h=r&&chance(...p)>.4?1.6:4.8;k.cone(...p,.33,.33,0,h,8,{under:false})}});if(!r){for(const [a,b,l,w] of [[8.4,0,3.4,20],[-8.4,0,3.4,20],[0,8.4,14,3.4],[0,-8.4,14,3.4]])k.using({loose:true},()=>paint('#9c875c',CLOTH,()=>m.box(c,a,b,l,w,4.8,5.3)))}
    const b=F.bath;box(look,b,0,0,10,8,-.4,r?1.6:3.2);if(!r)trim(look,b,0,0,10.4,8.4,3.1,3.6,{top:[look.floor,look.kind]});columns(frame(...at(b,8,0),b.turn),2,4,2.6,2.6,0,2.4,{look,roof:!r,round:true})
  }

  /* ---- The south: Osario, observatory, Nunnery ---- */
  function osario(look,r){
    const f=F.osario;pyramid(f,{base:[-12.6,12.6,12.6],top:[-6.6,6.6,6.6],y0:0,y1:9,n:7,c:1.2,corner:'round',look,apron:.12,share:.55,worn:r?.3:0});for(let i=0;i<4;i++){const g=frame(f.x,f.z,f.turn+i*90);stair(g,17,0,7,9,4.4,{look:r?today:cream,rise:.3,ramps:.7});for(const s of [-1,1])serpent(g,16.8,s*2.55,.05,.95,r?today:red)}
    if(!r)temple(f,9,9.6,9,{h:3,up:2.4,look,doors:[[0,[-1.6,1.6],1.5]]});else{for(const a of [-3,3])for(const b of [-3,3])if(a+b)box(look,f,a,b,.8,.8,9,11.4)}
    platform(frame(-146,193,22),7.4,1.3,look);platform(frame(-134.6,198,22),8,1.2,look,{heads:false});paint(look.body,look.kind,()=>k.solid(arc(-157,188,4.2,0,360,20),-.3,1.1,{top:[look.floor,look.kind]}));const x=F.xtoloc;box(look,x,0,0,17,12,-1.4,1.6,{out:.4});stair(x,12.5,-.4,8.2,1.6,5,{look:r?today:cream,rise:.3});temple(frame(...at(x,-1,0),x.turn),9,9,1.6,{h:2.8,up:r?.7:2,look,doors:[[0,[-1.8,1.8],1.4]],crest:!r})
  }
  function caracol(look,r){
    const f=F.caracol,t=F.tower,y=6,Y=9.6,worn=r?.3:0
    pyramid(f,{base:[-26,24,38],top:[-25.4,23.4,37.4],y0:-1,y1:y,n:1,c:2,corner:'round',look:r?lost:cream,worn,apron:.3,share:.8});stair(f,33.5,-.5,23.4,y,14,{look:r?today:cream,rise:.33,ramps:1.2});for(const s of [-1,1])serpent(f,33.2,s*7.6,-.3,1,r?today:red)
    box(r?lost:cream,t,0,0,24,22,y-.3,Y,{out:.5,top:[look.floor,look.kind]});trim(look,t,0,0,24.4,22.4,Y-.4,Y+.05,{top:[look.floor,look.kind]});stair(t,17,y,11.4,Y,9,{look:r?today:cream,rise:.32,ramps:.8,sink:.6})
    const ring=(q,n=32)=>arc(t.x,t.z,q,0,360,n);trim(look,t,0,0,.1,.1,Y,Y+.1)
    paint(look.trim,look.kind,()=>k.solid(ring(7.6),Y-.1,Y+.7,{top:[look.floor,look.kind]}));paint(look.body,look.kind,()=>{k.solid(ring(5.6),Y+.68,Y+4,{openings:[7,97,187,277].map(b=>[b,Y+.8,'rect',1.5,2.2,1.4,'dark'])});k.solid(ring(5.5),Y+5,Y+7.6,{out:r?.2:0})})
    paint(look.trim,look.kind,()=>{for(const [q,v,h] of [[5.95,4,.34],[6.15,4.32,.34],[5.9,4.64,.38],[5.9,7.55,.36]])k.solid(ring(q),Y+v-.02,Y+v+h,{top:[look.floor,look.kind]})});for(const b of [7,97,187,277])rainmask(frame(t.x,t.z,b),5.5,0,Y+5.1,2.6,2.2,look)
    // The upper turret, with narrow shafts through which one could watch Venus set.
    if(r)paint(look.body,look.kind,()=>{k.cone(t.x,t.z,5.4,3.6,Y+7.8,Y+9.4,20);k.solid(ring(2.7,18).map(([a,b])=>[a+chance(a,b)*.25,b+chance(b,a)*.25]),Y+9.3,Y+12,{openings:[[277,Y+10.2,'rect',.5,.9,1,'dark'],[200,Y+10.2,'rect',.5,.9,1,'dark']]})});else{paint(look.body,look.kind,()=>k.solid(ring(3.1,24),Y+7.85,Y+11.4,{openings:[277,247,187].map(b=>[b,Y+9,'rect',.5,1,1,'dark'])}));paint(look.trim,look.kind,()=>k.solid(ring(3.4,24),Y+11.4,Y+11.8));paint(look.comb,look.kind,()=>k.cone(t.x,t.z,3.2,1.2,Y+11.78,Y+13,24))}
    k.using({ink:'#d8ccb2',kind:PLASTER},()=>k.vault(frame(t.x,t.z,t.turn),1.6,1.6,Y+.75,Y+3,Y+3.8,{}))
  }
  function nunnery(look,r){
    const f=F.nunnery,o={look,steps:false,sink:.5,worn:r?.15:0};pyramid(f,{base:[-9.6,9.6,17.4],top:[-9.2,9.2,17],y0:-.8,y1:9.6,n:1,c:1.6,corner:'round',look,apron:.3,share:.88,worn:r?.3:0});stair(f,25.5,-.6,9,9.6,15,{look:r?today:cream,rise:.34,ramps:.6});palace(frame(...at(f,-1.5,0),f.turn),7.4,27,9.6,{...o,doors:5,wall:3,upper:1.6});stair(frame(...at(f,2.2,0),f.turn),5.4,9.7,0,14.4,6,{look:r?today:cream,rise:.36,sink:.2});palace(frame(...at(f,-2.4,0),f.turn),4.6,9.4,14.5,{...o,doors:1,wall:2.6,upper:r?.9:1.6,panels:!r})
    const g=F.wing;palace(g,11,25,-.8,{look,steps:false,doors:5,backs:true,wall:3.4,upper:2.8,plinth:.5,worn:r?.12:0,panels:false});const e=frame(...at(g,0,0),g.turn);for(let j=0;j<6;j++)rainmask(e,5.1,(j-2.5)*4.1,2.9+.2,3,2.2,look);for(const b of [-9.8,9.8,-5.2,5.2])rainmask(e,5.6,b,.2,2.5,2.4,look)
    // The Church: a small building that is almost all frieze and comb.
    const c=F.church;palace(c,6.4,11.4,-.6,{look,steps:false,doors:1,wall:2.9,upper:3.2,plinth:.5,panels:false,worn:r?.12:0});for(const s of [0,90,180,270]){const q=frame(c.x,c.z,c.turn+s),a=(s%180?5.7:3.2)-.35;for(const b of s%180?[0]:[-4.1,0,4.1])rainmask(q,a,b,3.2,2.7,2.5,look)}m.comb(c,-.6,.6,6,[[10.6,1.7],[r?7:10.2,1.5]],look,{art:'bands',holes:true,worn:r?.2:0})
    palace(F.akab,14,48,-.9,{look,steps:false,doors:7,backs:true,wall:3,upper:2.2,plinth:.5,panels:false,worn:r?.25:0})
    for(const [q,l,w,h] of [[F.red,22,23,4.6],[F.deer,17,22,3.4]]){box(look,q,0,0,l,w,-1,h,{out:.8,top:[look.floor,look.kind]});stair(q,l/2+h*1.1,-.7,l/2-.4,h,7,{look:r?today:cream,rise:.32});palace(frame(...at(q,-3,0),q.turn),8,w-7,h,{...o,doors:3,wall:2.8,upper:1.9});m.comb(frame(...at(q,-3,0),q.turn),-1,.2,h+5.4,[[w-9,1.6]],look,{art:'bands',holes:true,worn:r?.3:0})}
    const v=F.panels;box(look,v,0,0,17,26,-1,3,{out:.5});stair(v,12,-.6,8.2,3,7,{look:r?today:cream,rise:.3});temple(v,8,17,3,{h:3,up:r?.7:2,look,doors:[[0,[-3,0,3],1.8]],crest:!r})
  }
  const STAR=[['El Caracol, the observatory','El Caracol, die Sternwarte'],['A round tower, rare among the Maya, with a winding passage inside that gave it the name “snail”. Narrow shafts in the upper room seem to point to where Venus sets farthest north and south.','Ein runder Turm, bei den Maya selten, mit einem gewundenen Gang im Inneren, daher der Name „Schnecke“. Schmale Schächte im oberen Raum weisen offenbar auf die Stellen, an denen die Venus am weitesten nördlich und südlich untergeht.']]
  const NUNS=[['Nunnery and Church','Nonnenhaus und Kirche'],['The Spanish chose the names. These palaces of the 9th century are older than the Castillo. Masks of the rain god Chaak with long hooked noses cover the fronts.','Die Namen gaben die Spanier. Diese Paläste des 9. Jahrhunderts sind älter als der Castillo. Masken des Regengottes Chaak mit langen Hakennasen bedecken die Fronten.']]
  const HEROES=[['Temple of the Warriors','Tempel der Krieger'],['Carved warriors stand on the pillars before it. At the top a reclining figure, a chacmool, holds a bowl for offerings between two serpent columns. Halls with hundreds of columns surround the square behind.','Auf den Pfeilern davor stehen gemeißelte Krieger. Oben hält eine liegende Figur, ein Chacmool, zwischen zwei Schlangensäulen eine Schale für Opfergaben. Hallen mit Hunderten Säulen umgeben den Platz dahinter.']]
  const RACK=[['Skull rack','Schädelgerüst'],['Rows of skulls are carved around this long platform, the Tzompantli. Wooden racks with the heads of prisoners and the sacrificed probably stood on it.','Rings um diese lange Plattform, das Tzompantli, laufen gemeißelte Schädelreihen. Darauf standen wahrscheinlich Holzgerüste mit den Köpfen von Gefangenen und Geopferten.']]
  const PRIEST=[['Osario, the High Priest’s Grave','Osario, das Grab des Hohepriesters'],['A smaller sister of the Castillo, with serpents on all four stairs. A shaft leads from its top through the pyramid into a cave with graves.','Eine kleinere Schwester des Castillo mit Schlangen an allen vier Treppen. Ein Schacht führt von oben durch die Pyramide in eine Höhle mit Gräbern.']]
  during(EARLY,()=>{
    const f=F.castillo;story(['The older pyramid','Die ältere Pyramide'],['It still stands whole inside the Castillo. It had one stair, on the north side, and on top a room with a throne: a red jaguar with spots of jade.','Sie steht noch heute vollständig im Castillo. Sie hatte nur eine Treppe, im Norden, und oben einen Raum mit einem Thron: ein roter Jaguar mit Flecken aus Jade.'],()=>{
      pyramid(f,{base:[-16.5,16.5,16.5],top:[-6.6,6.6,6.6],y0:0,y1:17,n:9,c:1.4,corner:'round',look:red,apron:.12,share:.6});stair(f,21.5,0,6.2,17,6.6,{look:cream,rise:.33,ramps:.8});temple(f,9.4,11.4,17,{h:3,up:2.6,look:red,doors:[[0,[0],1.9]]})})
    for(const [x,z,t,l] of [[-40,-100,110,40],[90,-70,290,46],[-20,60,20,34],[150,60,290,30]])palace(frame(x,z,t),8,l,0,{look:cream})
  })
  during(OLD,()=>{story(...STAR,()=>caracol(red,false));story(...NUNS,()=>nunnery(cream,false))})
  during(CITY,()=>{
    story(...KUKULKAN,()=>castillo(red,'city'));court(red,'city');story(...HEROES,()=>warriors(red,'city'));tables(red,false);market(cream,false);story(...PRIEST,()=>osario(red,false));story(...RACK,()=>skulls(red,true))
    story(['Platforms on the square','Plattformen auf dem Platz'],['On the Platform of Venus a feathered serpent with a human face stands for the planet. The smaller one shows eagles and jaguars that hold human hearts. They served dances and rites.','Auf der Venusplattform steht eine gefiederte Schlange mit Menschengesicht für den Planeten. Die kleinere zeigt Adler und Jaguare, die menschliche Herzen halten. Sie dienten Tänzen und Riten.'],()=>{platform(F.eagles,9.4,1.6,red);platform(F.venus,15.6,1.9,red)})
  })
  during(RUIN,()=>{story(...KUKULKAN,()=>castillo(today,'ruin'));court(today,'ruin');story(...STAR,()=>caracol(today,true));story(...NUNS,()=>nunnery(today,true))})
  during(NOW,()=>{story(...HEROES,()=>warriors(today,'ruin'));tables(today,true);market(today,true);story(...PRIEST,()=>osario(today,true));story(...RACK,()=>skulls(today,false));platform(F.eagles,9.4,1.6,today);platform(F.venus,15.6,1.9,today)})
  during([980,1e4],inner)

  /* ---- Ground, roads, sinkholes ---- */
  const well=(c,r,depth,water)=>{
    // The steep rock around the water, in layers.
    const [x,z]=c,n=30,ring=(q,s)=>Array.from({length:n},(_,i)=>{const e=i/n*6.2832,w=q*(1+.05*chance(i,s)+.04*chance(i,s+7));return [x+Math.sin(e)*w,z-Math.cos(e)*w]}),y=(i,h)=>h===0?W(...ring(r+17,0)[i%n])+.1:-depth*h,rows=[[r+17,0,0],[r-.5,1,.02],[r-1.2,2,.3],[r-.4,3,.34],[r-1.6,4,.7],[r-.8,5,1.05]].map(([q,s,h])=>ring(q,s).map(([a,b],i)=>[a,y(i,h)+(h>.1&&h<1?chance(i,s)*.6:0),b]))
    for(let j=1;j<rows.length;j++)loose(j===1?'#84854f':['#b9ad8d','#a89c7e','#c2b596','#9a8f73'][j%4],j===1?EARTH:ROCK,()=>{for(let i=0;i<n;i++){const e=(i+1)%n,q=[rows[j-1][i],rows[j-1][e],rows[j][e],rows[j][i]];k.quad(...q.reverse())}});k.using({ink:'#55703f',kind:WATER,loose:true},()=>k.lid(arc(x,z,r,0,360,30).reverse(),water))
  }
  story(['Sacred Cenote','Heiliger Cenote'],['A sinkhole 60 metres wide, with green water some 20 metres below its rim. For centuries pilgrims threw in gold, jade, incense and also people, to ask the rain god for water.','Eine eingestürzte Höhle, 60 Meter weit, mit grünem Wasser rund 20 Meter unter dem Rand. Jahrhundertelang warfen Pilger Gold, Jade, Weihrauch und auch Menschen hinein, um den Regengott um Wasser zu bitten.'],()=>{well(CENOTE,29.5,20,-19);k.using({ink:'#a9a088',kind:PLAIN},()=>m.box(frame(126,-489,185),0,0,5,7,-1,1.8,{out:.2}))})
  well(XTOLOC,24.5,13,-12.2)
  for(const [[x,z],r,n] of [[CENOTE,30,44],[XTOLOC,25,34]])for(let i=0;i<n;i++){const e=i*2.4,q=r+3+Math.abs(chance(i,r))*12,a=x+Math.sin(e)*q,b=z-Math.cos(e)*q;if(r===30&&Math.abs(a-126)<9&&b>z)continue;if(i%3)tree(a,b,{y:W(a,b)-.3,h:1.6+Math.abs(chance(i,3))*2.6,kind:'bush',ink:['#5a7636','#6f8a45','#8a8f4c'][i%3]});else m.jungle(a,b,W(a,b)-.3,6+Math.abs(chance(i,4))*5,['#5a7636','#688340'][i%2])}
  const NORTHWAY=[[73,-196],[80,-300],[93,-462]],WAYS=[[NORTHWAY,9],[[[-128,200],[-50,226],[12,242]],7],[[[-106,166],[-150,240],[-168,300],[-186,360]],9]]
  during(OLD,()=>{for(const [l,w] of WAYS)story(['White road','Weiße Straße'],['Sacbeob, raised roads covered with white plaster, join the groups of buildings. This is one of about ninety known around the city.','Sacbeob, erhöhte und weiß verputzte Straßen, verbinden die Gebäudegruppen. Rund um die Stadt sind etwa neunzig bekannt.'],()=>way(l,w,{lift:.6,every:20,edge:.25}));tiles(TERRACE,'#dbd0b6',.1,16);tiles(NORTHGROUP,'#e3d9c2',.24,16,PLASTER,G,'floor');for(let i=0;i<70;i++){const x=40+chance(i,11)*240,z=-20+chance(i,12)*230,q=rect(frame(x,z,20),14+chance(i,13)*8,18+chance(i,14)*10);if(q.every(p=>outside(NORTHGROUP,...p)<-2))tiles(q,['#d3c6a8','#cdbf9f','#ece3cf','#d9cbb0'][i%4],.29+i%5*.012,40)};for(const r of [CLEAR[4],CLEAR[5],CLEAR[6],CLEAR[7]])tiles(r,'#dbd0b6',.14,12)})

  /* ---- People, houses and gardens ---- */
  const folk=(...q)=>m.folk(person,...q)
  during(CITY,()=>{
    const f=F.castillo;for(let i=0;i<20;i++)folk(...at(f,40+i*2.2,i%2?1.1:-1.1),f.turn+180,i,i%5===0);folk(...at(f,8.6,0),f.turn,1,true,24.35);for(const b of [-3.4,3.4])folk(...at(f,8.4,b),f.turn,b+4,false,24.35)
    const c=F.court;for(let i=0;i<12;i++)folk(...at(c,chance(i,1)*30,chance(i,2)*11),chance(i,3)*180,i%2?2:4);for(const s of [-1,1])for(let i=0;i<14;i++)folk(...at(c,-42+i*6.4,s*(18+Math.abs(chance(i,4))*3)),c.turn-s*90,i,i%4===0,8.1)
    loose('#3c3226',PLAIN,()=>{const [x,z]=at(c,2,1.5);k.cone(x,z,.04,.13,1.1,1.2,8);k.cone(x,z,.13,.04,1.2,1.32,8)})
    for(let i=0;i<46;i++){const x=-20+chance(i,5)*70+30,z=-110+chance(i,6)*70;if(Math.hypot(x-37,z-1)<46||outside(rect(F.skulls,62,40),x,z)<1||Math.hypot(x-71,z+110)<13||Math.hypot(x+34,z+115)<9)continue;folk(x,z,chance(i,7)*180,i)}for(let i=0;i<34;i++){const f=frame(206+chance(i,15)*62,96+chance(i,16)*62,20+i%4*90),[x,z]=[f.x,f.z];if(outside(NORTHGROUP,x,z)>-8||outside(rect(F.market,60,90),x,z)<0)continue
      loose('#7d6243',WOOD,()=>{for(const a of [-1.4,1.4])for(const b of [-1.9,1.9])k.beam([at(f,a,b)[0],.2,at(f,a,b)[1]],[at(f,a,b)[0],2.5,at(f,a,b)[1]],.1)});loose(['#e6dcc4','#b9553c','#d9b25e','#9c875c'][i%4],CLOTH,()=>m.box(f,0,0,3.6,4.6,2.45,2.55));loose(['#c9a35a','#a8452f','#7c8f45','#e2d2ae'][(i>>2)%4],PLAIN,()=>{for(let j=0;j<5;j++)m.box(f,.3+j%2*.7,-1.5+j*.75,.5,.55,.2,.5+j%3*.12)});folk(...at(f,-.6,0),f.turn,i);if(i%2)folk(...at(f,2.4,.5),f.turn+180,i+3)}
    for(let i=0;i<9;i++)folk(...at(frame(110,-486,0),chance(i,8)*4,i*3-6),4,i,i%4===0)
  })
  const near=[...CLEAR.slice(0,-1),TERRACE],built=(x,z,d)=>near.some(r=>outside(r,x,z)<d)||WAYS.some(([l])=>l.some(([a,b])=>Math.hypot(a-x,b-z)<34))
  during(OLD,()=>{
    let n=0;for(let i=0;i<700&&n<96;i++){const x=chance(i,21)*600,z=20+chance(i,22)*600;if(built(x,z,26))continue;n++;const t=18+chance(i,23)*12,f=frame(x,z,t);k.using({span:n<60?OLD:CITY},()=>{
      [[8.5,0,180],[-8.5,0,0],[0,-9.5,90]].forEach(([u,v,s],j)=>{if(j&&chance(i+j,24)<-.2)return;const [hx,hz]=at(f,u,v);hut(hx,hz,t+s+90,7.4+chance(i,j)*1.4,4.4)});for(let j=0;j<2;j++){const e=chance(i,j+31)*3.14,r=17+j*3;palm(x+Math.cos(e)*r,z+Math.sin(e)*r,7+chance(i,j)*2)}
      // A low wall of rough stones around each yard.
      loose('#b7ac92',PLAIN,()=>{const c=arc(x,z,24,20,330,9);k.band(c,0,k.lengthOf(c,false),-.3,.3,G(x,z)-.6,G(x,z)+.9,{closed:false})})})}
    for(let i=0;i<150;i++){const x=chance(i,41)*610,z=20+chance(i,42)*620;if(built(x,z,24))continue;tiles(rect(frame(x,z,18+chance(i,43)*20),30+chance(i,44)*8,20),['#7f8c42','#98934f','#6d7f3c','#a08d5c'][i%4],.1,16,EARTH)}
    for(let i=0,c=0;i<14000&&c<(k.trees?5200:1000);i++){const x=chance(i,51)*760,z=20+chance(i,52)*760;if(built(x,z,10))continue;c++;m.jungle(x,z,G(x,z)-.3,5+Math.abs(chance(i,53))*7,['#5b7737','#6a8440','#4e6b30','#7b8d48'][i%4])}
  })

  /* ---- 1843 and today ---- */
  const LOW=['#5a7636','#688340','#4d682f','#788f47','#5f7a3a'],forest={h:10.5,step:12,size:13,rim:60,inks:LOW}
  during(RUIN,()=>m.woods(BOX,(x,z)=>Math.min(clearing(x,z),pasture(x,z)),W,forest))
  during(WILD,()=>{
    if(k.trees)m.woods([-200,-280,310,270],(x,z)=>Math.min(pasture(x,z),10-clearing(x,z)),W,{...forest,rim:0});else m.canopy([-200,-280,310,270],13,(x,z)=>Math.min(pasture(x,z),10-clearing(x,z)),(x,z)=>W(x,z)+10)
    for(const [f,a,b,h] of [[F.warriors,22,22,12],[F.tables,16,16,9],[F.osario,14,14,9.5],[F.skulls,29,8,1.6],[F.eagles,7,7,1.8],[F.venus,10,10,2.2]])mound(f,a,b,-.4,h,{seed:h,tip:.34})
    const f=F.castillo;for(const [a,b,y,h] of [[14,12,15,4],[-18,9,11,5],[9,-20,9,5],[25,14,3,5],[-9,-17,13.4,4],[3,5,30.2,3],[-4,-6,30.2,2.6]]){const [x,z]=at(f,a,b);tree(x,z,{y:y-.3,h,kind:'bush',ink:LOW[Math.round(h)%5]})}mound(frame(...at(f,-24,0),f.turn+180),10,9,-.4,15,{seed:4,tip:.12});mound(frame(...at(f,0,24),f.turn+90),10,9,-.4,14,{seed:6,tip:.12})
    for(let i=0;i<90;i++){const x=-60+chance(i,61)*130,z=-100+chance(i,62)*150;if(outside(PASTURE,x,z)>-3||outside(rect(f,72,72),x,z)<0||outside(rect(F.court,170,66),x,z)<0)continue;tree(x,z,{h:1.2+Math.abs(chance(i,63))*3,kind:'bush',ink:LOW[i%5]})}
    story(['Cattle and travellers','Vieh und Reisende'],['The land belonged to a cattle ranch. John Lloyd Stephens and Frederick Catherwood came in March 1842, measured the ruins and drew them. Their book made Chichén Itzá known. The scene is invented.','Das Land gehörte zu einer Viehranch. John Lloyd Stephens und Frederick Catherwood kamen im März 1842, vermaßen die Ruinen und zeichneten sie. Ihr Buch machte Chichén Itzá bekannt. Die Szene ist erfunden.'],()=>{
      for(const [x,z,t,c] of [[62,-62,200,'#3b3a40'],[64.4,-60,220,'#d8d2c0'],[70,-66,190,'#e2dcc8'],[58,-70,30,'#cfc4a8']])person(x,z,t,{coat:c});own.horse(74,-63,250,{ink:'#5b4634',saddle:'#7a3a2a'});own.horse(76.5,-66,230,{ink:'#8a7a63'})
      loose('#6b5135',WOOD,()=>{for(const e of [0,2.1,4.2])k.beam([62.8,1.4,-63.2],[62.8+Math.cos(e)*.6,0,-63.2+Math.sin(e)*.6],.05)});loose('#efe8d8',PLAIN,()=>m.box(frame(62.8,-63.2,200),0,0,.06,.8,1.2,1.75))
      for(let i=0;i<14;i++){const x=-40+chance(i,71)*70,z=-60+chance(i,72)*50;if(outside(PASTURE,x,z)>-6||outside(rect(f,72,72),x,z)<0)continue;const t=chance(i,73)*180,g=frame(x,z,t),p=spot(g);loose(['#6b4630','#c9b79a','#3d3029'][i%3],CLOTH,()=>{k.beam(p(-.8,0,1.05),p(.75,0,1.1),.62,.66);k.beam(p(.75,0,1.15),p(1.35,0,.75),.3,.34);for(const [a,b] of [[-.65,.2],[-.65,-.2],[.6,.2],[.6,-.2]])k.beam(p(a,b,0),p(a,b,.9),.15)})}
    })
  })
  during(NOW,()=>{
    for(let i=0;i<70;i++){const x=30+chance(i,91)*120,z=-80+chance(i,92)*110;if(outside(NORTHGROUP,x,z)>-4||outside(rect(F.castillo,68,68),x,z)<1||outside(rect(F.skulls,62,40),x,z)<1||outside(rect(F.warriors,90,130),x,z)<1||Math.hypot(x-71,z+110)<13||Math.hypot(x+34,z+115)<9)continue;person(x,z,chance(i,93)*180,{coat:['#4d7fa8','#c94f3f','#e4e0d6','#5c8a57','#d9a53f','#3b3f49'][i%6]})}
    for(const [r,ink] of [[[[-104,-52],[-58,-34],[6,-52],[72,-42],[92,-52],[74,-54],[4,-62],[-56,-46],[-100,-62]].slice(0,9),'#c9b48d'],[[[56,-50],[70,-50],[76,-98],[72,-98]],'#c9b48d'],[[[68,-122],[76,-122],[77,-196],[69,-196]],'#c9b48d']])tiles(r,ink,.07,12)
    way(NORTHWAY,7,{lift:.2,every:20,edge:0,ink:'#cbbd9f'})
    for(const [x,z,h] of [[118,40,12],[4,-70,10],[-62,-60,11],[126,-150,11],[-160,166,10],[-150,400,9],[-214,520,10],[-60,40,12]])tree(x,z,{h,kind:'round',ink:LOW[h%5]})
  })
}

export const castle={
  id:'chichen',name:['Chichén Itzá','Chichén Itzá'],place:['Yucatán, Mexico','Yucatán, Mexiko'],spot:[-88.569,20.6815],zero:31,dem:'chichen',usual:1050,seed:365,reach:150,wide:13,grid:{step:2.8,till:760},fields:.3,field:[30,-60,460,460],shade:[20,-60,250],farthest:1700,
  soil:{uGrass:'#77884a',uDry:'#a39a62',uSoil:'#b59674',uRock:'#b5ab92',uTree:'#4a6430',uPath:'#d8cdb0'},sun:[300,40],air:['#5f9ede','#e4ebe8'],haze:.00013,lands:[980,1400,1920],
  stages:[
    [900,['City of the rain god','Stadt des Regengottes'],['The palaces of the south and the round tower stand already. On the square in the north rises a pyramid with a single stair.','Die Paläste im Süden und der runde Turm stehen bereits. Auf dem Platz im Norden erhebt sich eine Pyramide mit nur einer Treppe.']],
    [1050,['City of the feathered serpent','Stadt der gefiederten Schlange'],['The most powerful city of the Maya. Its buildings share serpents, warriors and skull racks with Tula, more than a thousand kilometres away. The colours are assumed after traces of paint.','Die mächtigste Stadt der Maya. Schlangen, Krieger und Schädelgerüste verbinden ihre Bauten mit dem über tausend Kilometer entfernten Tula. Die Farben sind nach Farbresten angenommen.']],
    [1842,['Among cattle and thorns','Zwischen Vieh und Dornen'],['Long abandoned, but never forgotten by the Maya around it. A cattle ranch keeps part of the square open.','Längst verlassen, von den Maya der Umgebung aber nie vergessen. Eine Viehranch hält einen Teil des Platzes offen.']],
    [2025,['Today','Heute'],['Excavated and rebuilt in part from the 1920s on. More than two million people come each year. Climbing the Castillo is no longer allowed.','Seit den 1920er Jahren ausgegraben und teilweise wieder aufgebaut. Mehr als zwei Millionen Menschen kommen jedes Jahr. Den Castillo darf niemand mehr besteigen.']]
  ],
  home:[[44,9,-22],326,15,150],cover:[[40,10,-6],336,17,112,1050],mini:{view:[[37,14,1],338,28,150],foot:-1},table:[34,-20,90,338],
  sights:[
    [['Stair of the serpents','Treppe der Schlangen'],[42,9,-14],8,7,74,1050],[['Great Ball Court','Großer Ballspielplatz'],[-114,4,-160],204,17,120,1050],[['Temple of the Warriors','Tempel der Krieger'],[186,8,-12],300,15,96,1050],[['Skull rack','Schädelgerüst'],[-40,2,-147],120,16,46,1050],[['A thousand columns','Tausend Säulen'],[220,4,40],250,30,190,1050],[['Sacred Cenote','Heiliger Cenote'],[130,-10,-520],192,30,110,1050],
    [['Observatory','Sternwarte'],[-178,10,408],300,17,86,900],[['Nunnery and Church','Nonnenhaus und Kirche'],[-222,5,530],30,18,86,900],[['Catherwood’s view','Catherwoods Blick'],[40,10,-6],20,8,96,1842],[['Castillo today','Der Castillo heute'],[37,11,-2],352,9,96,2025],[['From above','Von oben'],[40,0,20],340,34,480,2025]
  ],
  cuts:[[['Pyramid within the pyramid','Pyramide in der Pyramide'],[.9285,.3714],35.7,[[37,13,1],112,7,74]]],
  story:[
    ['Northern Yucatán has no rivers. Rain sinks into the limestone, and only where caves have fallen in, in the cenotes, does the water lie open. The city took its name from them: at the mouth of the well of the Itzá.','Der Norden Yucatáns hat keine Flüsse. Der Regen versickert im Kalkstein, und nur wo Höhlen eingestürzt sind, in den Cenotes, liegt das Wasser offen. Von ihnen hat die Stadt ihren Namen: am Brunnenrand der Itzá.'],
    ['While the cities of the south were given up in the 9th century, Chichén Itzá grew. Around 1000 it ruled much of the north and traded along the coasts, with gold from Panama and turquoise from the far north-west.','Während die Städte des Südens im 9. Jahrhundert verlassen wurden, wuchs Chichén Itzá. Um 1000 beherrschte es große Teile des Nordens und trieb Handel entlang der Küsten, mit Gold aus Panama und Türkis aus dem fernen Nordwesten.'],
    ['Its power ended before 1200, probably with war and drought. Pilgrims kept coming to the Sacred Cenote until after the Spanish had arrived.','Vor 1200 endete seine Macht, wahrscheinlich durch Krieg und Dürre. Zum Heiligen Cenote kamen Pilger noch, als die Spanier schon im Land waren.']
  ],
  themes:[['Y',['The Maya','Die Maya']]],
  about:['Outlines and places follow OpenStreetMap. Published are the size, height and steps of the Castillo and the height and distance of the walls of the ball court; sources give between 150 and 168 metres for its length. Other heights, the number of columns, reliefs and the inside are simplified and estimated after photographs. The pyramid within is drawn at its known size of about 33 by 17 metres; its place inside is approximate. Paint is assumed after traces of red, green and yellow. When each building was raised is debated. Houses, gardens, people, racks on the skull platform and the scene of 1842 are invented.','Umrisse und Lage folgen OpenStreetMap. Veröffentlicht sind Größe, Höhe und Stufen des Castillo sowie Höhe und Abstand der Mauern des Ballspielplatzes; für dessen Länge nennen Quellen zwischen 150 und 168 Meter. Andere Höhen, die Zahl der Säulen, Reliefs und das Innere sind vereinfacht und nach Fotografien geschätzt. Die innere Pyramide ist in ihrer bekannten Größe von etwa 33 mal 17 Metern gezeichnet; ihre Lage darin ist ungefähr. Die Bemalung ist nach Resten von Rot, Grün und Gelb angenommen. Wann welches Gebäude entstand, ist umstritten. Häuser, Gärten, Menschen, die Gerüste auf der Schädelplattform und die Szene von 1842 sind erfunden.'],
  sources:[['INAH: Chichén Itzá','https://lugares.inah.gob.mx/en/node/4335'],['CyArk: Chichén Itzá in depth','https://cyark.org/projects/chichen-itza/in-depth'],['Live Science: Chichén Itzá','https://www.livescience.com/23262-chichen-itza.html'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
