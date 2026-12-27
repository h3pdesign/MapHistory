import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf} from './valois.js'
import {ruins} from './ruin.js'
import {CLOTH,LEAVES,PLAIN,RUBBLE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 141 m above the sea; the keep stands at 2 on its mound, the valley of the Loir lies 50 m below.
const STONE='#bcae93',TRIM='#d8cfba',OLD='#ab9d83',MOSS='#8f8d5c'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-32,-26],[-14,-26],[8,-22],[12,-6],[24,6],[44,22],[62,22],[66,56],[40,60],[-2,58],[-14,40],[-4,34],[4,12],[-14,14],[-20,4],[-30,-6]]]
const PATH=[[[10,6],[13,5],[24,20],[34,30],[44,40],[54,44],[62,58],[78,74],[76,77],[60,64],[44,58],[20,56],[2,48],[-12,40],[-10,37],[6,42],[24,44],[30,36],[20,22]]]
const X=.7,Z=-8.3,R=8
const story=(name,text)=>({item:{name,text}})
const bow=(q,from,to,n,x=X,z=Z)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI/180;return [x+Math.sin(a)*q,z-Math.cos(a)*q]})
const shell=(q,thick,from,to,n=Math.max(2,Math.round((to-from)/7)))=>[...bow(q,from,to,n),...bow(q-thick,from,to,n).reverse()]
/** The same with straight places for windows: bearings from the first to the last, those near a flat place left out. */
const flats=(q,thick,from,to,list,every=6.2)=>{const b=[from];for(let a=from+every;a<to-every/2;a+=every)if(!list.some(([u,v])=>a>u-2&&a<v+2))b.push(a);b.push(to,...list.flat());b.sort((u,v)=>u-v);const at=(g,a)=>[X+Math.sin(a/57.29578)*g,Z-Math.cos(a/57.29578)*g];return [...b.map(a=>at(q,a)),...b.map(a=>at(q-thick,a)).reverse()]}
/** Bearing of a place as seen from the middle of the keep. */
const bearing=(x,z)=>(Math.atan2(x-X,Z-z)*180/Math.PI+360)%360

function more(k,ground,p,data){PATH.forEach(r=>pave(data,r));k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM}),kit={k,m,p,ground,r:ruins(k,ground)}
  keep(kit);stump(kit);walls(kit);camp(kit)
})}

/** The round keep: its north and east side stand to the top. */
function keep({k,m,r}){
  const {loose,block}=m
  k.using(story(['Round keep','Runder Bergfried'],['The round keep of flint was built around 1100. It is one of the oldest round keeps in France. In the Hundred Years’ War attackers dug under it, and around 1425 it was ruined for good. More than half of the ring still stands, up to twenty metres high.','Der runde Bergfried aus Feuerstein entstand um 1100. Er gehört zu den ältesten runden Bergfrieden Frankreichs. Im Hundertjährigen Krieg untergruben ihn Angreifer, um 1425 wurde er endgültig zur Ruine. Mehr als die Hälfte des Rings steht noch, bis zu zwanzig Meter hoch.']),()=>{
    const crown=(x,z)=>{const b=bearing(x,z);return b>300?20.4+(b>338?.4:-.8):b<60?21:b<120?21.6:22.2},on=(b,y,w,h,kind='rect',back)=>{const [x,z]=bow(R,b,b+1,1)[0];return [x,z,y,w,h,kind,...back?[back,.9]:[]]}
    // Lower storey, then a ledge inside for each floor.
    const low=[on(20,2.4,1.1,1.5,'round','dark'),on(62,3.2,.8,1.4,'rect','dark')],up=[on(24.5,10.2,1.3,2.7,'round'),on(66,12.4,1.3,1.7,'rect','dark'),on(108,11.4,.7,1.4,'rect','dark'),on(136,17.6,.6,1.1,'rect','dark')]
    r.wall(shell(R+.12,2.9,331,360+157,30),9.1,{rag:.02,step:1.4,foot:-1,seed:3,windows:low});r.wall(flats(R,2.3,331,360+157,[[375.5,393.5],[420,432],[463,473],[491,501]]),crown,{rag:.6,step:.8,foot:9.05,seed:4,windows:up});r.wall(shell(R+.75,2.6,329,360+159,28),(x,z)=>3.2+.3*Math.sin(x*2+z),{rag:.5,step:.8,foot:-1.5,seed:5})
    // The high southern end, split off by a crack with a torn window in it.
    r.wall(flats(R+.05,2.4,159.2,168.5,[],20),22.7,{rag:.6,step:.5,foot:-1,seed:6,windows:[on(163.8,17.8,.72,2.5,'round')]});for(const [u,v,y,c] of [[168.5,171,19.6,1],[171,173.6,15.6,2],[173.6,176.4,10.8,3],[176.4,180,6.2,4]])r.wall(shell(R+.05,2.4-c*.12,u,v,1),y,{rag:.9,step:.5,foot:-1,seed:60+c});r.wall(shell(R+.1,2.2,156.6,159.6,1),4.4,{rag:.6,step:.6,foot:-1,seed:7});r.wall(shell(R,2.2,156.6,159.6,1),17.2,{rag:.4,step:.6,foot:15.4,seed:8})
    // The narrow piece at the northern end, with its own crack.
    for(const [u,v,y,c] of [[313,316,9.6,1],[316,319.4,13.4,2],[319.4,327.6,17.4,3]])r.wall(shell(R+.1,2.2+c*.12,u,v,c>2?2:1),y,{rag:.8,step:.5,foot:-1,seed:64+c});r.wall(shell(R+.15,2.6,327,332,1),5.2,{rag:.7,step:.6,foot:-1,seed:10})
    // Stones around the openings.
    const rim=(b,y,w,h,arch)=>{const f=side(X,Z,R+.02,b,w+1.2),u=f.long/2;loose(TRIM,PLAIN,()=>{for(let i=0;i<h/.45;i++)for(const s of [-1,1]){const l=i%2?.42:.26;block(f,s<0?u-w/2-l:u+w/2,s<0?u-w/2:u+w/2+l,y+i*.45,y+i*.45+.41,.1)}if(arch)m.arch(f,u,y+h-w/2,y+h-w/2,w/2,.28,.1,8);else block(f,u-w/2-.35,u+w/2+.35,y+h,y+h+.32,.1)})};rim(24.5,10.2,1.3,2.2,true);rim(66,12.4,1.3,1.7);rim(53,12.6,1.1,2.4,true);rim(108,11.4,.7,1.4)
    // The holes of the scaffolds climb the wall in regular rows.
    loose('#40372c',PLAIN,()=>{for(let b=338;b<360+154;b+=13.5)for(let y=4.6,i=0;y<20.6;y+=1.55,i++){const c=b+(i%2)*1.2;if([[24.5,10,13.4],[66,12,14.8],[53,12.4,15.4],[108,11,13.4]].some(([a,u,v])=>Math.abs((c%360)-a)<7&&y>u-.6&&y<v))continue;const f=side(X,Z,R+.02+(y<9?.1:0),c,.3);block(f,.03,.27,y,y+.24,.04)}})
    // Inside: niches, ledges and rows of beam holes.
    const inner=(b,q,w)=>{const f=side(X,Z,q,b,w);return face(f.at(w),f.at(0))};loose('#40372c',PLAIN,()=>{for(let b=340;b<360+152;b+=7.5)for(const [y,q] of [[8.6,R-2.76],[13.6,R-2.28],[18,R-2.28]]){const f=inner(b,q,.4);block(f,.05,.35,y,y+.36,.06)}for(const [b,y,w,h] of [[40,5,1.2,1.7],[352,2.6,1,1.4],[82,2.8,1.4,1.8],[346,10.4,.8,1.6]]){const f=inner(b,R-(y>9?2.28:2.76),w);block(f,0,w,y,y+h,.12)}});loose(TRIM,PLAIN,()=>{for(const [b,y,w] of [[24.5,10,2.4],[346,11.9,1.5]]){const f=inner(b,R-2.26,w);m.arch(f,w/2,y,y+(w>2?2:.6),w/2-.3,.3,.1,8)}})
    // Moss and lichen on the crown.
    loose(MOSS,LEAVES,()=>{for(let b=336;b<360+154;b+=6){const [x,z]=bow(R-1,b,b+1,1)[0],y=crown(x,z)-.35;k.cone(x,z,.5,.25,y,y+.5,6)}})
  })
}

/** The loose western piece and the blocks that fell. */
function stump({k,r}){
  k.using(story(['Western piece','Westliches Stück'],['This part of the ring stands alone. Other blocks of the keep lie in the grass.','Dieser Teil des Rings steht allein. Andere Blöcke des Bergfrieds liegen im Gras.']),()=>{
    for(const [u,v,y,c] of [[251,256,6.4,1],[256,262,9.4,2],[262,285,11.2,3],[285,290,9,4],[290,294,5.6,5]])r.wall(shell(R+.35,2.9-(c%2)*.25,u,v),y,{rag:.7,step:.6,foot:-1.5,seed:20+c});r.wall(shell(R+1.1,3.6,250,295,8),2.6,{rag:.7,step:.7,foot:-2,seed:22});r.wall(shell(R,2.6,179,250,10),1.5,{rag:.35,step:.9,foot:-2,seed:23});r.wall(shell(R,2.6,295,314,3),1.7,{rag:.4,step:.8,foot:-2,seed:24})
    k.using({ink:OLD},()=>{for(const [x,z,a,b,t,y0,y1] of [[-6.6,1.8,2.1,1.4,30,.2,3],[-9.6,3.6,1.2,1,70,-.6,1.2],[-13.6,6.6,1.8,1.3,10,-2,.9],[-13.4,-18,1.4,1,40,-1.6,.4],[-8.4,-18,1.1,.9,0,-.8,1],[3.2,9.6,1.6,1.1,60,1,3.2],[12,3.4,1.5,1,130,1.8,3.8],[-16,-13.4,1.2,1,0,-4,-2.2]])r.crag(x,z,a,b,t,y0-.6,y1,{lean:.4,n:9,rows:4,tip:.3})})
  })
}

/** Remains of the two outer walls, under ivy. */
function walls({k,m,r,ground}){
  const {loose,block}=m
  const wall=(l,h,seed)=>{for(let i=0;i<l.length-1;i++)r.line(l[i],l[i+1],1.5,(x,z)=>ground(x,z)+h+.5*Math.sin(x*.7+z*.4),{rag:.6,step:1,sink:2.2,seed:seed+i})},ivy=(a,b,h,out)=>loose('#4c5f33',LEAVES,()=>{const f=face(a,b);for(let u=.6;u<f.long;u+=1.25){const [x,z]=f.at(u,out),y=ground(x,z),q=.8+.3*Math.sin(u*3),t=h*(.75+.25*Math.sin(u*1.7));k.cone(x,z,q*.7,q,y,y+t*.6,7);k.cone(x,z,q,q*.4,y+t*.6,y+t+.3,7)}})
  k.using({...story(['Shell around the keep','Mantelmauer'],['A wall wrapped the keep like a shirt. A second wall and a deep curved ditch protected the plateau. Only overgrown pieces are left.','Eine Mauer umhüllte den Bergfried wie ein Hemd. Eine zweite Mauer und ein tiefer gebogener Graben schützten die Hochfläche. Nur überwachsene Stücke sind übrig.']),ink:OLD},()=>{
    wall(bow(27,112,168,6),2.6,31);ivy(bow(27,112,121,1)[0],bow(27,112,121,1)[1],2.4,.9);ivy(bow(27,140,152,1)[0],bow(27,140,152,1)[1],2.8,.9);wall(bow(25,214,250,4),1.1,41)
  })
  k.using({...story(['Outer gate','Äußeres Tor'],['The path from the plateau passes between two pieces of the outer wall.','Der Weg von der Hochfläche führt zwischen zwei Stücken der äußeren Mauer hindurch.']),ink:OLD},()=>{wall([[55.4,64.6],[49,67.6],[42,67.4]],3.4,51);wall([[62.4,56.6],[67.6,50],[70,42]],3.6,56);ivy([62.4,56.6],[67.6,50],3,-1);ivy([55.4,64.6],[49,67.6],2.8,1);loose('#7a6248',WOOD,()=>{const [x,z]=[52.6,60.6],y=ground(x,z);for(const d of [0,1.4])k.beam([x+d,y-.2,z],[x+d,y+2,z],.12);k.beam([x-.2,y+2.1,z],[x+1.6,y+2.1,z],.14,.5)})})
}

/** Tents, sheds and beds of a medieval camp, as the aerial picture shows them. */
function camp({k,m,ground}){
  const {loose}=m
  k.using(story(['Camp below the keep','Lager unter dem Bergfried'],['The aerial picture shows two round tents, sheds and garden beds on the plateau south of the keep.','Das Luftbild zeigt zwei Rundzelte, Schuppen und Gartenbeete auf der Fläche südlich des Bergfrieds.']),()=>{
    for(const [x,z,c] of [[27,25,'#c9c4b8'],[41,35,'#8d6a5c']]){const y=ground(x,z);for(let i=0;i<16;i++){const a=i*22.5,q=bow(3,a,a+22.5,1,x,z),t=bow(.12,a,a+22.5,1,x,z),v=([u,w],h)=>[u,h,w];loose(i%2?'#ece8dd':c,CLOTH,()=>{k.quad(v(q[1],y-.2),v(q[0],y-.2),v(q[0],y+1.7),v(q[1],y+1.7));k.quad(v(q[1].map((d,e)=>d+(d-[x,z][e])*.08),y+1.6),v(q[0].map((d,e)=>d+(d-[x,z][e])*.08),y+1.6),v(t[0],y+4.5),v(t[1],y+4.5))})}loose('#c4473d',CLOTH,()=>k.cone(x,z,.12,.03,y+4.4,y+5.3,6))}
    const hut=(x,z,l,w,h,t,ink='#8f7a62')=>{const y=ground(x,z),f={x,z,ux:Math.sin(t/57.3),uz:-Math.cos(t/57.3),turn:t};loose('#7f6a50',WOOD,()=>k.box(f,l,w,y-.4,y+h));loose(ink,TILES,()=>k.roof(f,l+.3,w+.2,y+h,w*.35,{over:.3,gable:{ink:'#7f6a50',kind:WOOD}}))};hut(-1.6,41.6,5.6,2.4,2,120,'#b98a5c');hut(14.6,42.4,5,3,2.1,115,'#6f6250');hut(20.4,40.6,3.6,2.8,2.1,115,'#6f6250');hut(-12,37.4,3,1.8,1.7,40);hut(2.6,55.6,1.6,1.4,1.6,10);hut(7.6,55.6,2,1.6,1.7,5,'#9a5d52');hut(13,55.8,2,1.6,1.7,5);hut(18,54.6,3,2.4,1.9,5,'#4f4a40');hut(22,16.6,2.2,1.6,1.8,130)
    k.using({ink:'#7b6549',kind:LEAVES,loose:true},()=>{for(let i=0;i<4;i++)for(const [x,z] of [[36+i*2.2,42+i*.6],[45+i*2.2,45.4+i*.6]]){const y=ground(x,z),f={x,z,ux:Math.sin(2.75),uz:-Math.cos(2.75),turn:157.5};k.box(f,4.6,1.3,y-.3,y+.22)}})
    loose('#6d5a44',WOOD,()=>{for(let i=0;i<26;i++){const [x,z]=bow(13.5,150+i*7.4,151,1)[0],y=ground(x,z);k.beam([x,y-.2,z],[x,y+1,z],.1)}})
  })
}

export const castle=surveyed({
  id:'freteval',name:['Castle of Fréteval','Burg Fréteval'],place:['Fréteval, France','Fréteval, Frankreich'],spot:[1.2114,47.8853],zero:141,survey:200,office:'fr',park:110,reach:140,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),land:(x,z,y)=>y,
  woods:[250,.02],look:{loose:true,wall:['#ddd4c0',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:12,story:3.4},parts:[]},
  more,
  about:['Ground, trees and houses come from the laser survey of the French mapping agency, and so do the outline and the height of the keep. Its openings, cracks and rows of holes are drawn by hand after photographs from the west, south and east; their exact places are estimated. The outer walls are hidden under trees and ivy: their course here is an estimate. Tents and sheds follow the aerial picture.','Gelände, Bäume und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umriss und Höhe des Bergfrieds. Seine Öffnungen, Risse und Lochreihen sind von Hand nach Fotografien aus Westen, Süden und Osten gezeichnet; ihre genaue Lage ist geschätzt. Die äußeren Mauern liegen unter Bäumen und Efeu verborgen: Ihr Verlauf ist hier geschätzt. Zelte und Schuppen folgen dem Luftbild.'],
  stages:[[2026,['Today','Heute'],['The broken ring of the keep above the valley.','Der zerbrochene Ring des Bergfrieds über dem Tal.']]],
  mini:{view:[[0,9,-8],235,16,60],foot:.5},home:[[0,9,-7],296,9,46],
  sights:[[['Broken keep from the west','Offener Bergfried von Westen'],[0,11,-8],288,5,38],[['Outside from the south-east','Außenseite von Südosten'],[1,11,-8],150,2,44],[['From the outer gate','Vom äußeren Tor'],[14,8,8],135,4,66],[['Camp and keep','Lager und Bergfried'],[18,5,20],170,18,70],[['Into the ring','Blick in den Ring'],[1,7,-8],222,38,36],[['From above','Von oben'],[4,0,8],200,46,130]],
  story:[['Nivelon I, an official of the count of Blois, built the castle in the first half of the 11th century on a headland over the Loir. The lords of Meslay kept it until the end of the 13th century. In 1170 Henry II of England met Thomas Becket here. In 1194 Richard the Lionheart beat King Philip II Augustus nearby and took his baggage with the royal seal.','Nivelon I., ein Amtmann des Grafen von Blois, baute die Burg in der ersten Hälfte des 11. Jahrhunderts auf einem Vorsprung über dem Loir. Bis zum Ende des 13. Jahrhunderts hielten sie die Herren von Meslay. 1170 traf Heinrich II. von England hier Thomas Becket. 1194 schlug Richard Löwenherz in der Nähe König Philipp II. August und erbeutete seinen Tross mit dem königlichen Siegel.'],
    ['English troops attacked the castle twice in 1418. At the end of the 14th century a bread oven had been put into the keep; it was used until the keep fell to ruin around 1425. People still lived in the castle until 1487, then it served as a quarry. Digs and repairs began in 1968.','1418 griffen englische Truppen die Burg zweimal an. Ende des 14. Jahrhunderts war im Bergfried ein Brotofen eingebaut worden; er diente, bis der Turm um 1425 zur Ruine wurde. Bis 1487 lebten noch Menschen in der Burg, danach war sie Steinbruch. 1968 begannen Grabungen und Sicherungen.']],
  sources:[['Castles.nl: Fréteval Castle','https://castles.nl/freteval-castle'],['Ancient History Sites: Château de Fréteval','https://www.ancient-history-sites.com/sites/chateau-de-freteval/']]
})
