import {at,CLOTH,DARK,EARTH,frame,PAVING,PLAIN,PLASTER,rect,WATER,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance} from './ruin.js'
import {LOOKS,maya,outside,soft} from './maya.js'

// Palenque, in metres around the Palace, 92.0456 W, 17.4838 N, 145 m above the sea. South of it a steep, wooded ridge begins; north the land falls to the plain.
// The satellite sees the tops of the trees. The ground lies 18 metres lower, and at the buildings at the heights given here: [x, z, height].
const KNOWN=[[-60,-60,1],[-100,-60,2],[-150,-60,3.5],[0,-75,0],[0,-110,-1],[0,-140,-2],[50,-60,0],[62,-20,.4],[90,-40,0],[-60,0,1],[-70,22,1],[-110,14,3],[-145,2,4.4],[-172,-10,5],[10,62,2.6],[-30,58,2.4],[62,-163,-3],[115,-175,-4],[115,-150,-3.4],[98,-95,-2.6],[60,-100,-1],[150,-120,-4],
  [70,165,11],[90,160,11.4],[58,150,11],[46,120,10],[60,104,8.6],[78,112,9],[36,137,11],[25,146,12],[104,130,14],[116,140,15],[118,200,21],[100,192,14],[62,242,20],[18,313,28],[16,298,26.4],[-8,262,22],[8,207,17],[-10,110,8],[22,84,5.4],[30,100,7.4],
  [-90,82,18],[-60,85,13],[-112,66,15],[-112,42,8],[-138,30,9],[-168,18,8],[-120,110,32],[-60,122,25],[-180,40,20]]
const known=between(KNOWN)
const BOX=[-620,-560,620,560],beyond=(x,z)=>Math.max(BOX[0]-x,x-BOX[2],BOX[1]-z,z-BOX[3])
// The Otulum: open above the squares, under a vault beside them, and open again on its way down to the falls.
const OTULUM=[[[-52,190],[-32,151],[0,112],[18,84],[21,62]],[[92,-50],[101,-60],[119,-68],[141,-73],[152,-83],[184,-98],[215,-95],[235,-115],[277,-119],[305,-136],[324,-156],[336,-178],[336,-208],[341,-275]]],DRAIN=[[21,58],[34,36],[46,24],[62,4],[70,-18],[82,-42],[94,-52]]
const line=(l,x,z)=>{let d=1e9;for(let i=1;i<l.length;i++){const [ax,az]=l[i-1],ex=l[i][0]-ax,ez=l[i][1]-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const brook=(x,z)=>Math.min(...OTULUM.map(l=>line(l,x,z)))
const bare=(x,z,natural)=>{let d=1e9;for(const [a,b] of KNOWN)d=Math.min(d,Math.hypot(a-x,b-z));const own=natural-18,w=soft(120,36,d);return (w?own+(known(x,z)-own)*w:own)-2.3*soft(7,2.4,brook(x,z))}
export function land(x,z,natural,year=730){const y=bare(x,z,natural);return year<=1000?y:y+(natural-1-y)*soft(-6,40,beyond(x,z))}
const F={
  palace:frame(3,1,20),writing:frame(-83,61.5,30),queen:frame(-113,42,32),skull:frame(-166,11,30),twelve:frame(-138,26,30),cross:frame(106,127,211),leaf:frame(114,197,301),sun:frame(32,137,125),fourteen:frame(45,120,125),fifteen:frame(59,103,301),
  seventeen:frame(62,242,30),nineteen:frame(18,314,22),twenty:frame(-8,262,20),twentyone:frame(8,207,24),count:frame(62,-163,106),north:frame(114,-181,194.5),ten:frame(0,-140,196),ball:frame(98,-94,102),court:frame(...at(frame(3,1,20),8,10),20)
}
const GREAT=[[-172,-88],[-150,16],[-104,22],[-56,44],[-34,40],[-4,40],[14,-50],[24,-60],[60,-46],[56,-140],[-11,-122]],CROSS=[[40,146],[54,122],[84,142],[106,160],[98,184],[70,196],[44,172]],EAST=[[64,-30],[82,-120],[152,-120],[150,-160],[40,-150],[30,-70]]
const CLEAR=[[[-190,-92],[-196,30],[-110,72],[-40,92],[30,66],[70,-20],[104,-70],[166,-110],[160,-200],[70,-204],[36,-186],[-30,-164]],[[14,120],[8,156],[60,206],[104,226],[142,196],[146,124],[100,88],[56,80]],[[44,226],[36,250],[70,264],[86,236]],[[-22,194],[-28,280],[10,284],[30,200]],[[2,290],[-4,328],[36,336],[42,298]]]
const clearing=(x,z)=>Math.min(...CLEAR.map(r=>outside(r,x,z)))
// In 1840 only what Stephens and Catherwood had cut free could be seen.
const HACKED=[rect(frame(3,1,20),104,92),rect(frame(-77,51,30),60,50),rect(F.cross,34,28),rect(F.sun,26,22),rect(F.leaf,26,22)],hacked=(x,z)=>Math.min(...HACKED.map(r=>outside(r,x,z)))

export function build(k,ground){
  const G=(x,z)=>ground(x,z,730),W=(x,z)=>ground(x,z,2025),m=maya(k,G),own=props(k,G),{person,tree}=own,{pyramid,stair,ruler,mask,scroll,court,stela,hut,palm,mound,way,tiles,loose,paint,spot,strip}=m
  const during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const PAKAL=[0,1000],HIGH=[680,1000],WILD=[1000,1920],RUIN=[1000,1e4],NOW=[1920,1e4],pale=(o,by)=>({...o,...by})
  const red=pale(LOOKS.red,{body:'#9c3226',deep:'#3f7d78',stair:'#cdbda0',floor:'#d8c8ac'}),white=pale(LOOKS.today,{body:'#c3bdad',trim:'#b8b1a0',comb:'#aaa392',floor:'#a5a08a'}),today=pale(LOOKS.today,{body:'#a29c8a',stair:'#b0a994',floor:'#8d9466'}),lost=LOOKS.lost
  const box=(look,f,...q)=>paint(look.body,look.kind,()=>m.box(f,...q)),trim=(look,f,...q)=>paint(look.trim,look.kind,()=>m.box(f,...q))
  /** The open lattice on the ridge of a roof: posts and beams in tiers, light enough for the thin walls below. */
  function lattice(f,y,w,tiers,look,worn=0){
    let v=y-.1,l=w
    tiers.forEach((h,t)=>{
      const n=Math.max(3,Math.round(l/1.35)),e=.62-t*.12
      for(const s of [-1,1])loose(look.comb,look.kind,()=>{for(let i=0;i<=n;i++){const top=worn&&Math.abs(chance(i,t+w))<worn?.3+Math.abs(chance(i,t))*.4:1;m.box(f,s*e,-l/2+l*i/n,.3,.36,v,v+h*top)}if(!worn||t===0)m.box(f,s*e,0,.32,l+.3,v+h*.46,v+h*.46+.24);trim(look,f,s*e,0,.42,l+(worn?-l*.2:.5),v+h-.3,v+h)})
      if(!worn){const p=spot(f);if(t===0)ruler(f,e+.2,0,v+.1,h*1.5,look);loose(look.high,PLAIN,()=>{for(const s of [-1,1])for(const u of [.24,.4])scroll(f,(b,q)=>p(e+.2,b,q),s*u*l,v+h*.5,h*.3,s,.14,.12)})}
      v+=h;l*=.84
    })
    return v
  }
  /** A house of Palenque: thin pillars with wide doors between, broad eaves, a roof that slopes on all sides. Returns the height of its ridge. */
  function house(f,deep,long,y,{doors=Math.max(1,Math.round(long/3.6)),backs=false,crest,figures=false,wall=2.9,roof=2.7,plinth=.8,look=red,worn=0,sink=1.2,rooms=false,adorn=true,open=1.8}={}){
    const y0=y+plinth,y1=y0+wall,y2=y1+roof,gap=(long-.9)/doors,w=Math.min(2.3,gap*.56),slope=Math.min(deep*.24,2.1),ring=o=>rect(f,deep+2*o,long+2*o),top=[look.floor,look.kind],holes=[]
    for(let i=0;i<doors;i++){const b=(i-(doors-1)/2)*gap;holes.push([at(f,deep/2,b),y0+.05,'rect',w,Math.min(2.3,wall-.45),open,'dark']);if(backs)holes.push([at(f,-deep/2,b),y0+.05,'rect',w,Math.min(2.3,wall-.45),open,'dark'])}
    trim(look,f,0,0,deep+1.6,long+1.6,y-sink,y0,{out:.15,top});paint(look.body,look.kind,()=>{k.solid(ring(0),y0-.02,y1,{openings:holes});k.solid(ring(-slope),y1+.26,y2-.3,{out:slope+.12})})
    paint(look.trim,look.kind,()=>{k.solid(ring(.75),y1-.02,y1+.3,{top});k.solid(ring(.26-slope),y2-.32,y2,{top})})
    if(rooms)k.using({ink:look===red?'#e0d5bc':'#a29c8b',kind:PLASTER},()=>{for(const s of [-1,1])k.vault(frame(...at(f,s*deep*.245,0),f.turn+90),long-2.6,deep*.36,y0+.02,y0+wall*.7,y1+roof*.66,{floor:[look.floor,PLASTER]})})
    if(figures)for(let i=0;i<=doors;i++)ruler(f,deep/2+.02,(i-doors/2)*gap*(i%doors?1:.985),y0+.12,wall-.35,look)
    if(adorn){const p=spot(f),h=roof-1,z=(u,v)=>p(deep/2-slope*(v-y1-.26)/(roof-.56)+.12,u,v);for(let i=0;i<doors;i++){const b=(i-(doors-1)/2)*gap;if(i*2===doors-1)mask(f,deep/2-slope*.62,b,y1+.45,Math.min(gap,h*1.5),h,look);else loose(i%2?look.high:look.deep,PLAIN,()=>{for(const s of [-1,1])scroll(f,z,b+s*h*.36,y1+.45+h/2,h*.36,s,h*.13,.2)})}}
    return crest?lattice(f,y2,long*.72,crest,look,worn):y2
  }
  /** A temple on its stepped base. a, b: half its depth and width at the foot; back: that it leans on the hill. */
  function temple(f,look,{a=13,b=14,y=0,h=10,n=5,deep=7,long=12,doors=3,wide=6,crest=[2,1.8],shift=0,walls=true,worn=0,foot=y}={}){
    pyramid(f,{base:[-a,a,b],top:[-deep/2-1.6+shift,deep/2+1.8+shift,long/2+1.8],y0:y,y1:y+h,n,c:.9,corner:'step',look:walls?look:today,apron:.14,share:.75,worn,sink:4});stair(f,a+h*.36,foot,deep/2+1.6+shift,y+h,wide,{look,rise:.33,ramps:.7,worn:worn?.12:0,sink:3})
    if(walls)house(frame(...at(f,shift,0),f.turn),deep,long,y+h,{doors,crest,look:look===today?white:look,worn:worn?.35:0,figures:look===red})
    else for(const [u,v,l,w] of [[-deep/2,0,1,long],[0,-long/2,deep,1],[0,long/2,deep,1],[deep/2,-long*.32,1,long*.26],[deep/2,long*.32,1,long*.26],[0,0,.9,long*.8]])box(look,f,u+shift,v,l,w,y+h-.2,y+h+.7+Math.abs(chance(u,v))*1.4)
  }

  /* ---- The Palace ---- */
  const TOWER=(look,r)=>{
    const f=frame(...at(F.palace,-14.6,-11.5),F.palace.turn),y=8.6;box(look,f,0,0,8,8,y-.2,y+3.4,{out:.1})
    for(let i=0;i<3;i++){const v=y+3.4+i*4.1,s=7.2-i*.3;trim(look,f,0,0,s+1.3,s+1.3,v-.02,v+.4,{top:[look.floor,look.kind]});paint(look.body,look.kind,()=>k.solid(rect(f,s,s),v+.38,v+3.7,{openings:[0,90,180,270].map(t=>[at(frame(f.x,f.z,f.turn+t),s/2,0),v+.9,'rect',2.5,2.2,2.3,'dark'])}));trim(look,f,0,0,s+.5,s+.5,v+3.68,v+4.12)}
    const v=y+3.4+12.3;trim(look,f,0,0,8,8,v-.02,v+.35,{top:[look.floor,look.kind]});paint(look.body,look.kind,()=>k.solid(rect(f,3.6,3.6),v+.33,v+2.7,{out:1.6}));trim(look,f,0,0,4,4,v+2.68,v+3,{top:[look.floor,look.kind]})
  }
  function palace(look,era){
    const f=F.palace,r=era==='ruin',y=8.6,on=(a,b,t=0)=>frame(...at(f,a,b),f.turn+t),H=r?white:look,o={look:H,backs:true,plinth:1.1,adorn:!r,worn:r?.5:0}
    pyramid(f,{base:[-44,44.5,37],top:[-41.6,41.4,33.8],y0:0,y1:y,n:4,c:1,corner:'plain',look:r?today:look,apron:.22,share:.62,worn:r?.35:0,sink:3})
    stair(f,53,0,41,y,34,{look:r?today:look,rise:.27,ramps:1.1,worn:r?.1:0});stair(on(-6,0,-90),44.6,.6,33.6,y,19,{look:r?today:look,rise:.32,ramps:1,worn:r?.08:0})
    story(['House A and the East Court','Haus A und der Ostplatz'],['Stucco portraits of rulers stand between the doors. Beside the steps to the court kneel captives carved in large slabs, enemies whom Pakal had defeated.','Zwischen den Türen stehen Herrscherbilder aus Stuck. Neben den Stufen zum Hof knien in große Platten gemeißelte Gefangene, Feinde, die Pakal besiegt hatte.'],()=>{
      house(on(4,26.4,91),8,r?52:62,y,{...o,doors:r?13:16,figures:!r});stair(on(9,21,-90),2,y,0,y+1.1,14,{look:r?today:look,rise:.28,sink:.3});for(const s of [-1,1])for(let i=0;i<4;i++)stela(...at(f,9+s*(8.6+i*1.8),20.4),f.turn-90,2.4,{y,look:r?today:look,altar:false})
    })
    house(on(8.5,-5.6,-90),7,33,y,{...o,doors:7,crest:r?[1.8]:[2.2,1.6]});house(on(-13,10,0),7,20,y,{...o,doors:5,crest:r?[1.7]:[2,1.5]})
    story(['House D','Haus D'],['The western front, towards the Great Plaza. Its pillars show dances and sacrifices of the kings in stucco that was once brightly painted.','Die Westseite zum Großen Platz. Ihre Pfeiler zeigen Tänze und Opfer der Könige in Stuck, der einst bunt bemalt war.'],()=>house(on(-7,-27.4,-90),7.6,r?62:74,y,{...o,doors:r?15:18,figures:!r}))
    story(['House E, the throne house','Haus E, das Thronhaus'],['The only house painted white, with rows of flowers. An oval stone in it shows Pakal receiving the crown from his mother, Sak K’uk’, in 615, when he was twelve.','Das einzige weiß bemalte Haus, mit Blütenreihen. Ein ovaler Stein darin zeigt, wie Pakal 615 mit zwölf Jahren von seiner Mutter Sak K’uk’ die Krone erhält.'],()=>house(on(-22,4.6,90),7,21,y,{...o,look:r?white:pale(red,{body:'#e6dcc8',trim:'#d9cbb0'}),doors:4,crest:r?null:[1.8]}))
    if(!r)house(on(35.4,-2,0),8,56,y,{...o,doors:14,figures:true});else{for(let i=0;i<13;i++)box(white,on(35.4+(i%2)*3.6,-26+i*4),0,0,1,2,y-.1,y+1+Math.abs(chance(i,3))*2.4);trim(today,on(35.4,-2),0,0,8.6,56,y-.2,y+.9,{top:[today.floor,today.kind]})}
    for(const [a,b,l] of [[-34,-12,20],[-34,16,18],[-39,-4,14]]){if(r)for(let i=0;i<5;i++)box(white,on(a+(i%2)*2.8,b-l/2+i*l/4),0,0,1,2.4,y-.1,y+.8+Math.abs(chance(i,a))*2);else house(on(a,b,180),5.6,l,y,{...o,figures:false,doors:Math.round(l/3.6)})}
  }
  const HOME=[['The Palace','Der Palast'],['Kings enlarged it for two hundred years on a platform almost as big as a football field: houses with vaulted galleries around four courts, steam baths, latrines and an aqueduct beside them.','Zweihundert Jahre lang bauten Könige daran, auf einer Plattform, fast so groß wie ein Fußballfeld: Häuser mit gewölbten Galerien um vier Höfe, Dampfbäder, Latrinen und daneben eine Wasserleitung.']]
  const LOOKOUT=[['The Tower','Der Turm'],['Four storeys around a narrow stair, unique in the cities of the Maya. It probably served to watch the sky or the plain. On a landing the sign for Venus is painted.','Vier Stockwerke um eine enge Treppe, einmalig in den Städten der Maya. Er diente wohl der Beobachtung des Himmels oder der Ebene. Auf einem Absatz ist das Zeichen der Venus gemalt.']]

  /* ---- The Temple of the Inscriptions ---- */
  function writing(look,r){
    const f=F.writing,y=1,H=23.4;pyramid(f,{base:[-9,24,24],top:[-6.6,7,13.4],y0:y,y1:H,n:8,c:2,corner:'step',look:r?today:look,apron:.1,share:.7,worn:r?.3:0,sink:4})
    // The heavy lower steps were laid against the pyramid soon after it was built.
    stair(f,29,y,6.8,H,9.4,{look:r?today:look,rise:.33,ramps:1.2,worn:r?.06:0});house(frame(...at(f,.2,0),f.turn),9.4,23.6,H,{doors:5,look:r?white:look,wall:3.3,roof:3.1,plinth:.9,rooms:true,figures:true&&!r,adorn:!r,crest:r?[.9]:[2.2,1.8],worn:r?.6:0,sink:.6})
  }
  function tomb(){
    const f=F.writing,a=-2.1;k.using({ink:'#cfc3a8',kind:PLASTER},()=>{
      const step=(b,y,l=1.02)=>k.vault(frame(...at(f,a,b),f.turn+90),l,1.9,y,y+1.35,y+2.7,{floor:['#a89a7c',PAVING]});for(let i=0;i<17;i++)step(3-i*.9,23.4-i*.95);step(-12.6,7.2,2.2);for(let i=0;i<9;i++)step(-11-0+i*.98,6.3-i*.9);step(-2.55,-1,1.2)
      k.vault(frame(...at(f,2.1,0),f.turn),9.6,4.2,-1.6,1.8,5.4,{floor:['#b5a888',PAVING]})
    })
    k.using({part:'room'},()=>{const p=(u,b,l,w,y0,y1,ink,kind=PLAIN)=>k.using({ink,kind},()=>m.box(f,u,b,l,w,y0,y1)),s=2.5;for(const u of [-1.4,1.4])for(const b of [-.8,.8])p(s+u,b,.4,.4,-1.58,-1.1,'#b7a988');p(s,0,3.1,2.1,-1.12,-.05,'#cdbf9f');p(s,0,3.8,2.2,-.05,.2,'#d9cdb0')
      // The carved lid: Pakal rises from the jaws of the underworld, and above him stands the world tree.
      p(s,0,3.5,.16,.2,.27,'#b8a98a');p(s-.9,0,.18,1.2,.2,.27,'#b8a98a');p(s+.5,0,.5,.9,.2,.3,'#a8553f');p(s+1.3,0,.36,1.5,.2,.27,'#b8a98a');for(const b of [-1.02,1.02])p(s,b,3.5,.07,.2,.25,'#a8553f')
      for(const b of [-2,2])for(const u of [-.6,2,4.6])k.using({ink:'#a8553f',kind:PLAIN},()=>m.box(f,u,b*1.02,.7,.12,.2,1.7))})
  }
  const TEXTS=[['Temple of the Inscriptions','Tempel der Inschriften'],['Pakal the Great ruled from 615 to 683 and lies beneath it. 617 signs on three slabs tell the history of his family. In 1952 Alberto Ruz lifted a stone in the floor and, after four seasons of clearing the stair, found the tomb and the king’s mask of jade.','Pakal der Große regierte von 615 bis 683 und liegt darunter. 617 Zeichen auf drei Tafeln erzählen die Geschichte seiner Familie. 1952 fand Alberto Ruz unter einer Bodenplatte, nach vier Jahren Räumarbeit in der Treppe, das Grab und die Jademaske des Königs.']]
  const QUEEN=[['Temple XIII, tomb of the Red Queen','Tempel XIII, Grab der Roten Königin'],['In 1994 archaeologists found a woman here in a stone coffin, covered with red cinnabar and more than a thousand pieces of jade. She was probably Ix Tz’akbu Ajaw, Pakal’s wife.','1994 fanden Archäologen hier eine Frau in einem Steinsarg, bedeckt mit rotem Zinnober und über tausend Stücken Jade. Wahrscheinlich war sie Ix Tz’akbu Ajaw, Pakals Frau.']]
  const SKULL=[['Temple of the Skull','Tempel des Schädels'],['Named after a stucco rabbit skull at the foot of a pillar. Traces of red and blue paint are left on it.','Benannt nach einem Kaninchenschädel aus Stuck am Fuß eines Pfeilers. An ihm haften noch Reste von Rot und Blau.']]
  const HOLY=[['Temple of the Cross','Kreuztempel'],['The largest of three temples that Pakal’s son Kan Bahlam dedicated in 692 to the three gods of the city. Its “cross” is the world tree, which joins underworld, earth and sky.','Der größte von drei Tempeln, die Pakals Sohn Kan Bahlam 692 den drei Göttern der Stadt weihte. Sein „Kreuz“ ist der Weltenbaum, der Unterwelt, Erde und Himmel verbindet.']]
  const SUN=[['Temple of the Sun','Sonnentempel'],['The best preserved of the three, with most of its roof comb. The panel inside shows a shield with the face of the jaguar god, the sun at night.','Der am besten erhaltene der drei, mit dem größten Teil seines Dachkamms. Die Tafel im Inneren zeigt einen Schild mit dem Gesicht des Jaguargottes, der Sonne der Nacht.']]
  const LEAF=[['Temple of the Foliated Cross','Tempel des Blattkreuzes'],['Here the world tree is a maize plant whose cobs are human heads: people were made of maize. The front of the temple has fallen, so today one looks straight into its vaults.','Hier ist der Weltenbaum eine Maispflanze, deren Kolben Menschenköpfe sind: Die Menschen wurden aus Mais geschaffen. Die Vorderseite ist eingestürzt, so blickt man heute direkt in die Gewölbe.']]
  const COUNT=[['Temple of the Count','Tempel des Grafen'],['Built about 647, one of the oldest standing buildings. The name recalls Jean-Frédéric Waldeck, who called himself a count and drew the ruins in 1832. He is said to have lived in it, but he built himself a hut near the Temple of the Cross.','Um 647 erbaut, eines der ältesten erhaltenen Gebäude. Der Name erinnert an Jean-Frédéric Waldeck, der sich Graf nannte und 1832 die Ruinen zeichnete. Er soll darin gewohnt haben, baute sich aber eine Hütte beim Kreuztempel.']]
  function west(look,r){
    const o={worn:r?.4:0};story(...QUEEN,()=>temple(F.queen,look,{...o,a:12.5,b:15.6,y:2.4,h:10,n:4,deep:7,long:13,shift:-3,doors:3,walls:!r}));temple(F.twelve,look,{...o,a:10,b:13,y:3.8,h:7,n:3,deep:6,long:11,shift:-2,walls:!r,crest:null})
    story(...SKULL,()=>temple(F.skull,look,{...o,a:10.6,b:17,y:4.4,h:8.4,n:4,deep:7.4,long:14.4,shift:-2,doors:5,crest:r?null:[2,1.6]}))
  }
  const count=(look,r)=>story(...COUNT,()=>temple(F.count,look,{a:12,b:11.4,y:-3,h:8.6,n:5,deep:6.8,long:10.4,doors:3,shift:-2,worn:r?.3:0,crest:r?null:[1.8,1.4]}))
  function cross(look,r){
    const o={worn:r?.4:0};story(...HOLY,()=>temple(F.cross,look,{...o,a:20,b:20,y:12,h:13,n:7,deep:11,long:15.6,shift:-2.4,wide:9,crest:r?[2.6,2.2]:[3,2.6],foot:11}));story(...SUN,()=>temple(F.sun,look,{...o,a:11,b:11.4,y:11,h:7.4,n:4,deep:8.2,long:12.4,shift:-1,crest:r?[2.2,1.9]:[2.3,2]}))
    story(...LEAF,()=>{const f=F.leaf;temple(f,look,{...o,a:13,b:13,y:14,h:10,n:5,deep:r?5:8.6,long:12.6,shift:r?-3.4:-2,crest:r?null:[2.4,2],wide:6.6});if(r)loose('#26221c',DARK,()=>{const p=spot(f);for(const b of [-3.9,0,3.9])k.quad(p(-.86,b-1.3,24.9),p(-.86,b+1.3,24.9),p(-.86,b+.35,29.2),p(-.86,b-.35,29.2))})})
    temple(F.fourteen,look,{...o,a:7.4,b:9.4,y:10,h:5.6,n:3,deep:6,long:10.4,shift:-1,crest:r?[1.4]:[1.8,1.4],wide:4.4});temple(F.fifteen,look,{...o,a:8,b:10,y:8.4,h:4.6,n:3,deep:6,long:11,walls:!r,crest:[1.7]})
  }
  function outer(look,r){
    const o={worn:r?.5:0,walls:!r};story(['Temples XVII to XXI','Tempel XVII bis XXI'],['Later kings built these on the slopes. Under Temple XX lies a painted tomb, older than Pakal, that was entered only in 2012.','Spätere Könige errichteten sie an den Hängen. Unter Tempel XX liegt ein bemaltes Grab, älter als Pakal, das erst 2012 betreten wurde.'],()=>{temple(F.seventeen,look,{...o,a:8,b:9,y:19.6,h:4.6,n:3,deep:6,long:10,crest:[1.8]});temple(F.nineteen,look,{...o,a:8,b:10.4,y:27,h:3.4,n:2,deep:8,long:14,crest:[1.8]});temple(F.twenty,look,{...o,a:9,b:9,y:21,h:7,n:4,deep:6,long:10,crest:[1.8]});temple(F.twentyone,look,{...o,a:7,b:9,y:16.6,h:3,n:2,deep:6.4,long:12,crest:null})})
  }
  function north(look,r){
    const f=F.north,o={look:r?white:look,worn:r?.4:0,adorn:!r};story(['North Group','Nordgruppe'],['Five small temples share one long base. Beside it lies the ball court.','Fünf kleine Tempel teilen sich einen langen Sockel. Daneben liegt der Ballspielplatz.'],()=>{
      pyramid(f,{base:[-8,9,32],top:[-6.4,5.4,30.6],y0:-4,y1:2,n:4,c:.6,corner:'plain',look:r?today:look,apron:.12,share:.75,worn:r?.3:0});stair(f,13,-4,5.2,2,16,{look:r?today:look,rise:.32,ramps:.7,worn:r?.1:0})
      for(const [b,l,d,c] of [[-22,12.4,3,null],[-8.8,6,1,null],[2.2,13,3,null],[17,9,1,null],[25.8,9.4,3,[1.8]]])if(r&&(b===-8.8||b===17))box(white,f,-1,b,5,l,1.8,2.9);else house(frame(...at(f,-1,b),f.turn),6.4,l,2,{...o,doors:d,crest:c&&!r?c:null,plinth:.4,sink:.3})})
    const g=F.ball;for(const s of [-1,1])court(frame(...at(g,s*9,0),g.turn+(s>0?180:0)),8.6,27,3.4,-2.6,{look:r?today:look});const t=F.ten;box(r?today:look,t,0,0,22,24,-4,.6,{out:.4,top:[(r?today:look).floor,(r?today:look).kind]});stair(t,13.4,-2,10.8,.6,12,{look:r?today:look,rise:.3});if(!r)house(t,6,16,.6,{doors:5,look,plinth:.5,sink:.3})
  }
  during(PAKAL,()=>{story(...HOME,()=>palace(red,'city'));count(red,false)})
  during(HIGH,()=>{story(...LOOKOUT,()=>TOWER(red,false));story(...TEXTS,()=>writing(red,false));west(red,false);cross(red,false);outer(red,false);north(red,false)})
  during(RUIN,()=>{story(...HOME,()=>palace(today,'ruin'));story(...LOOKOUT,()=>TOWER(white,true));story(...TEXTS,()=>writing(today,true));cross(today,true);count(today,true)})
  during(NOW,()=>{west(today,true);outer(today,true);north(today,true)})
  during([680,1e4],tomb)

  /* ---- Water, squares, houses ---- */
  for(const [i,l] of OTULUM.entries())story(['Otulum','Otulum'],['The stream was led past the Palace in a vaulted channel, three metres high. The city once called itself Lakamha’, “big water”.','Der Bach wurde in einem gewölbten, drei Meter hohen Kanal am Palast vorbeigeführt. Die Stadt nannte sich einst Lakamha’, „großes Wasser“.'],()=>way(l,i?3.4:2.8,{lift:.45,ink:'#5b7a72',kind:WATER,edge:0,every:5,y:(x,z)=>G(x,z)-.35}))
  during(PAKAL,()=>{way(DRAIN,4.4,{lift:.24,ink:'#cdbf9f',edge:0,every:8});tiles(GREAT,'#e0d4bb',.2,9,PLASTER,G,'floor');tiles(EAST,'#d9ccb0',.12,9)});during(HIGH,()=>tiles(CROSS,'#e0d4bb',.22,7))
  during(NOW,()=>way(DRAIN,3.4,{lift:.2,ink:'#a8a28c',edge:0,every:8}))
  const folk=(...q)=>m.folk(person,...q),steep=(x,z)=>Math.hypot(G(x+6,z)-G(x-6,z),G(x,z+6)-G(x,z-6))/12,taken=(x,z,d)=>clearing(x,z)<d||brook(x,z)<d*.4+5
  during(HIGH,()=>{
    const f=F.writing;for(let i=0;i<20;i++)folk(...at(f,33+i*2.1,i%2?1:-1),f.turn+180,i,i%5===0);folk(...at(f,6.4,0),f.turn,1,true,24.3);for(const b of [-4.4,4.4])folk(...at(f,6.2,b),f.turn,b,false,24.3)
    for(let i=0;i<70;i++){const x=-65+chance(i,5)*100,z=-60+chance(i,6)*76;if(outside(GREAT,x,z)>-3||outside(rect(F.palace,112,94),x,z)<0||outside(rect(F.writing,76,56),x,z)<0)continue;folk(x,z,chance(i,7)*180,i)}
    for(let i=0;i<16;i++){const x=72+chance(i,8)*24,z=164+chance(i,9)*22;if(outside(CROSS,x,z)<-3)folk(x,z,chance(i,7)*180,i,i%6===0)}for(let i=0;i<7;i++)folk(...at(F.ball,chance(i,3)*3,chance(i,4)*11),chance(i,2)*180,i%2?2:4)
    const p=F.palace;for(let i=0;i<10;i++)folk(...at(p,2+chance(i,1)*16,9+chance(i,2)*7),chance(i,3)*180,i,i%4===0,8.7);for(let i=0;i<9;i++)folk(...at(p,46+i%3*2.6,-13+i*3.2),p.turn,i,i%4===0,6.3-i%3*1.85)
  })
  during(PAKAL,()=>{
    let n=0;for(let i=0;i<1500&&n<74;i++){const x=chance(i,21)*480,z=-10+chance(i,22)*430;if(taken(x,z,22)||steep(x,z)>.3)continue;n++;const t=20+chance(i,23)*16,f=frame(x,z,t);k.using({span:n<46?PAKAL:HIGH},()=>{[[8.4,0,180],[-8.4,0,0],[0,-9.4,90]].forEach(([u,v,s],j)=>{if(j&&chance(i+j,24)<-.1)return;const [hx,hz]=at(f,u,v);hut(hx,hz,t+s+90,7.4+chance(i,j)*1.4,4.4,{platform:.8})});for(let j=0;j<2;j++){const e=chance(i,j+31)*3.14,r=17+j*3;palm(x+Math.cos(e)*r,z+Math.sin(e)*r,8+chance(i,j)*2)}})}
    for(let i=0;i<110;i++){const x=chance(i,41)*520,z=-60+chance(i,42)*460;if(taken(x,z,20)||steep(x,z)>.26)continue;tiles(rect(frame(x,z,18+chance(i,43)*20),28+chance(i,44)*8,18),['#7f8c42','#98934f','#6d7f3c','#a08d5c'][i%4],.15,9,EARTH)}
    for(let i=0,c=0;i<14000&&c<(k.trees?4800:1200);i++){const x=chance(i,51)*700,z=chance(i,52)*640;if(taken(x,z,8)||steep(x,z)<.2&&i%3)continue;c++;m.jungle(x,z,G(x,z)-.3,9+Math.abs(chance(i,53))*12,['#4e6b30','#5b7737','#456129','#6a8440'][i%4])}
  })

  /* ---- 1840 and today ---- */
  const GREEN=['#4a672f','#567335','#3f5a2a','#66833f','#527038'],forest={h:18,step:14,size:12,rim:60,inks:GREEN}
  during(RUIN,()=>m.woods(BOX,(x,z)=>Math.min(clearing(x,z),hacked(x,z)),W,forest))
  during(WILD,()=>{
    const free=(x,z)=>Math.min(hacked(x,z),12-clearing(x,z));m.woods([-200,-210,170,340],free,W,{...forest,rim:0,count:260})
    for(const [f,a,b,y,h] of [[F.queen,12,15,2,12],[F.skull,11,17,4,11],[F.twelve,10,13,4,8],[F.north,9,32,-5,8],[F.fourteen,8,10,9,8],[F.fifteen,8,10,8,6]])mound(f,a,b,y,h,{seed:h,tip:.34})
    const p=F.palace;mound(frame(...at(p,49,0),p.turn),9,34,-1,8,{seed:3,tip:.2});mound(frame(...at(p,-6,-39),p.turn),36,8,-1,8,{seed:4,tip:.2});mound(frame(...at(F.writing,20,0),F.writing.turn),9,22,0,9,{seed:5,tip:.15})
    for(let i=0;i<44;i++){const [x,z]=at(p,chance(i,61)*42,chance(i,62)*35);if(i%5===0&&Math.hypot(x-F.court.x,z-F.court.z)<27)continue;tree(x,z,{y:8.4,h:i%5?1.5+Math.abs(chance(i,63))*2:9+Math.abs(chance(i,63))*6,kind:i%5?'bush':'round',ink:GREEN[i%5]})}
    for(const [f,a,b,y,h] of [[F.writing,1,-7,30.4,6],[F.writing,-2,6,30.4,8],[F.writing,14,14,11,8],[F.writing,10,-16,11,9],[F.cross,-3,4,30.6,5],[F.cross,12,-9,18,9],[F.sun,-2,-4,24.6,4],[F.sun,6,6,14,7],[F.leaf,-4,3,29.6,6],[F.leaf,8,-8,18,8]]){const [x,z]=at(f,a,b);tree(x,z,{y:y-.3,h,ink:GREEN[Math.round(h)%5]})}
    story(['Stephens and Catherwood','Stephens und Catherwood'],['In May 1840 John Lloyd Stephens and Frederick Catherwood camped in the Palace for three weeks, among mosquitoes and rain, and drew plans and reliefs. The scene is invented.','Im Mai 1840 lagerten John Lloyd Stephens und Frederick Catherwood drei Wochen lang im Palast, bei Mücken und Regen, und zeichneten Pläne und Reliefs. Die Szene ist erfunden.'],()=>{
      const q=(a,b)=>at(p,a,b),y=8.7;for(const [a,b,t,c] of [[6,8,300,'#3b3a40'],[4,10.6,280,'#d8d2c0'],[14,13,200,'#e2dcc8'],[16,9,60,'#cfc4a8']])person(...q(a,b),t,{y,coat:c})
      const [x,z]=q(7.4,6.6);loose('#6b5135',WOOD,()=>{for(const e of [0,2.1,4.2])k.beam([x,y+1.4,z],[x+Math.cos(e)*.6,y,z+Math.sin(e)*.6],.05)});loose('#efe8d8',PLAIN,()=>m.box(frame(x,z,200),0,0,.06,.8,y+1.2,y+1.75));loose('#5b5148',PLAIN,()=>{for(let i=0;i<6;i++)m.box(frame(...q(18,14),i*60),.4,0,.4,.3,y,y+.25)});loose('#8a7355',WOOD,()=>{for(let i=0;i<5;i++)k.beam([q(-2+i*3,16)[0],y+.2,q(-2+i*3,16)[1]],[q(1+i*3,12)[0],y+.25,q(1+i*3,12)[1]],.3)})
    })
  })
  during(NOW,()=>{
    for(let i=0;i<70;i++){const x=-60+chance(i,91)*110,z=-60+chance(i,92)*80;if(clearing(x,z)>-5||outside(rect(F.palace,112,94),x,z)<0||outside(rect(F.writing,80,56),x,z)<0||outside(rect(F.queen,44,34),x,z)<0)continue;person(x,z,chance(i,93)*180,{coat:['#4d7fa8','#c94f3f','#e4e0d6','#5c8a57','#d9a53f','#3b3f49'][i%6]})}
    for(const l of [[[-178,-40],[-120,-16],[-78,4],[-56,20]],[[-56,20],[-52,50],[-20,66],[20,72],[52,86],[70,120],[72,160]],[[-78,4],[-50,-60],[10,-74],[60,-60],[98,-66],[110,-120]]])way(l,2.6,{lift:.14,ink:'#cfc0a2',edge:0,every:5})
    for(const [x,z,h] of [[-60,-100,16],[-130,-70,18],[20,-100,15],[70,-60,17],[70,-20,14],[-20,78,16],[40,86,18],[90,96,17],[124,166,18],[60,196,19],[30,-150,16],[130,-140,15],[-150,-30,17]])tree(x,z,{h,kind:'round',ink:GREEN[h%5]})
  })
}

export const castle={
  id:'palenque',name:['Palenque','Palenque'],place:['Chiapas, Mexico','Chiapas, Mexiko'],spot:[-92.0456,17.4838],zero:145,dem:'palenque',usual:730,seed:683,reach:150,wide:12,grid:{step:2.4,till:640},fields:.2,field:[-10,0,360,360],shade:[-10,20,230],farthest:1700,
  soil:{uGrass:'#5f7f38',uDry:'#7c8a48',uSoil:'#a08a62',uRock:'#a79f86',uTree:'#3f5a2a',uPath:'#d8cdb0'},sun:[318,46],air:['#6ea4d8','#e2e9e6'],haze:.00018,lands:[680,1000,1920],
  stages:[
    [660,['Pakal’s Palace','Pakals Palast'],['King Pakal has been ruling for more than forty years and enlarges the Palace. The great temples do not stand yet.','König Pakal regiert seit über vierzig Jahren und baut den Palast aus. Die großen Tempel stehen noch nicht.']],
    [730,['At its height','Auf dem Höhepunkt'],['Pakal rests under his pyramid, and his sons have built the three temples of the Cross and the tower. All buildings were painted, most of them red.','Pakal ruht unter seiner Pyramide, seine Söhne haben die drei Kreuztempel und den Turm errichtet. Alle Gebäude waren bemalt, die meisten rot.']],
    [1840,['Lost in the forest','Im Wald verloren'],['Trees grow on the roofs. John Lloyd Stephens and Frederick Catherwood have cut a few temples free to draw them.','Auf den Dächern wachsen Bäume. John Lloyd Stephens und Frederick Catherwood haben einige Tempel freigeschlagen, um sie zu zeichnen.']],
    [2025,['Today','Heute'],['World Heritage since 1987. Only a small part of about 1,400 known buildings has been excavated; the others lie under the forest.','Seit 1987 Welterbe. Von rund 1400 bekannten Gebäuden ist erst ein kleiner Teil ausgegraben; die übrigen liegen unter dem Wald.']]
  ],
  home:[[-34,8,26],336,19,168],cover:[[-46,9,34],338,16,124,730],mini:{view:[[-20,12,20],336,26,160],foot:-1},table:[-20,20,90,336],
  sights:[
    [['Temple of the Inscriptions','Tempel der Inschriften'],[-77,13,51],14,9,80,730],[['The Palace','Der Palast'],[0,11,4],318,17,116,730],[['The Tower','Der Turm'],[-13,16,10],285,11,56,730],[['House A and the East Court','Haus A und der Ostplatz'],[18,10,-2],250,32,58,730],[['Temples of the Cross Group','Tempel der Kreuzgruppe'],[74,17,152],255,17,116,730],[['Temple of the Sun','Sonnentempel'],[33,20,138],118,9,48,730],
    [['Pakal builds','Pakal baut'],[-10,8,10],330,20,180,660],[['Camp in the Palace','Lager im Palast'],[16,9.5,-3],205,30,34,1840],[['Inscriptions today','Tempel der Inschriften heute'],[-77,13,51],350,8,84,2025],[['Cross Group today','Kreuzgruppe heute'],[74,17,152],250,20,130,2025],[['From above','Von oben'],[0,5,40],340,36,420,2025]
  ],
  cuts:[[['Stair to Pakal’s tomb','Treppe zu Pakals Grab'],[-.5,.866],96.8,[[-84,12,63],206,5,64]]],
  story:[
    ['Palenque stands where the hills of Chiapas fall to the plain of the Gulf. Springs rise all over the city, and its builders led them through walled and vaulted channels.','Palenque liegt dort, wo das Bergland von Chiapas zur Ebene am Golf abfällt. Überall in der Stadt entspringen Quellen; ihre Erbauer leiteten sie durch gemauerte und überwölbte Kanäle.'],
    ['The enemy city of Calakmul plundered it in 599 and 611. Four years later Pakal became king at the age of twelve and ruled for 68 years. He and his sons Kan Bahlam and K’an Joy Chitam built most of what can be seen.','Die feindliche Stadt Calakmul plünderte es 599 und 611. Vier Jahre später wurde Pakal mit zwölf Jahren König und regierte 68 Jahre. Er und seine Söhne Kan Bahlam und K’an Joy Chitam erbauten das meiste, was zu sehen ist.'],
    ['The last dated inscription is from 799. The long texts of Palenque helped much in reading the writing of the Maya: at a meeting here in 1973 the names of its kings were put in order for the first time.','Die letzte datierte Inschrift stammt von 799. Die langen Texte von Palenque halfen sehr, die Schrift der Maya zu lesen: Bei einem Treffen hier wurden 1973 erstmals die Namen seiner Könige geordnet.']
  ],
  themes:[['Y',['The Maya','Die Maya']]],
  about:['Outlines and places follow OpenStreetMap. Published are the size of the Palace platform and its steps, the nine levels and 69 steps of the Temple of the Inscriptions and the size of the coffin lid. The course of the inner stair, heights of the other temples, lost houses of the Palace, roof combs and reliefs are simplified and estimated after photographs and old drawings. That the buildings were red is known; the colours of the reliefs are assumed. The ground comes from satellite heights with 18 metres of forest taken off, so it may be wrong by several metres. Houses, fields, people and the scene of 1840 are invented. Many groups in the forest are not drawn.','Umrisse und Lage folgen OpenStreetMap. Veröffentlicht sind die Größe der Palastplattform und ihre Stufen, die neun Absätze und 69 Stufen des Tempels der Inschriften und die Größe der Sargplatte. Der Verlauf der inneren Treppe, die Höhen der übrigen Tempel, verlorene Häuser des Palasts, Dachkämme und Reliefs sind vereinfacht und nach Fotografien und alten Zeichnungen geschätzt. Dass die Gebäude rot waren, ist bekannt; die Farben der Reliefs sind angenommen. Der Boden folgt Satellitenhöhen, von denen 18 Meter Wald abgezogen sind, er kann um mehrere Meter falsch sein. Häuser, Felder, Menschen und die Szene von 1840 sind erfunden. Viele Gruppen im Wald sind nicht gezeichnet.'],
  sources:[['INAH: Palenque','https://lugares.inah.gob.mx/en/node/4529'],['World History Encyclopedia: Palenque','https://www.worldhistory.org/palenque/'],['Mesoweb: Early Travelers to Palenque','https://www.mesoweb.com/mesoweb/htdocs/pari/publications/RT01/EarlyTravelers.pdf'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
