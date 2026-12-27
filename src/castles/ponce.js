import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,BRICK,IRON,LEAVES,PLAIN,RUBBLE} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The front looks south: u runs to the right along the
// house, v towards the court, which lies at 0, 60.5 m above the sea. Behind the house the ground stands five metres higher.
const Q=turned(0,0,78),{P,ring,box}=Q
const HILL=[[-43.5,-27.6],[-26.5,-29.2]],EAST=[[-15.5,-39.6],[-6,-40.4],[3,-39],[10,-35.6]]
const BARE=[[[-23.7,-15.4],[15,-25.7],[23.1,-6.9],[69.8,-17.9],[76.5,13.4],[26,26.2],[-34.8,38.1],[-43.2,-1],[-22.6,-5.4]],[[-59.2,0.3],[-51.6,-2.3],[-40.2,-16],[-28.5,-18.5],[-18,-26.8],[1.2,-33],[6.6,-36.2],[5.4,-42],[-13.9,-46.1],[-27.2,-41.3],[-37,-30],[-48.2,-24.5],[-60.9,-7.5]],[[-75.8,-10.5],[-61.2,-13.6],[-57.8,2.1],[-72.5,5.2]]]
const WALL='#e9e1cd',TRIM='#dbd0b5',RED='#cf9a84',w={style:'cross',edge:.18,sill:false}

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#565d66',lead:'#747c84',brick:'#c4a192'})
  pave(data,ring(area4(-24,5,18,28)));pave(data,ring(area4(18,-2,21.5,30)))
  k.using({ink:WALL,kind:PLAIN},()=>{tower(k,t);main(k,t);wing(k,t);cloister(k,t);caroline(k,t);garden(k,t,ground)})
}
/** Bands across a face with flat pillars between them. */
const order=(t,f,bands,us)=>{t.belt(f,bands.flatMap(y=>[[y,.16,.1],[y+.5,.2,.16]]));t.loose(TRIM,PLAIN,()=>{for(let i=0;i<bands.length-1;i++)for(const u of us)t.block(f,u-.16,u+.16,bands[i]+.7,bands[i+1],.08)})}

function tower(k,t){
  const {loose,block}=t,E=21.6,a=[-4.1,-.6]
  k.using(story(['Stair tower','Treppenturm'],['The tower holds the great staircase. Its straight flights run under stone coffers, which carry the date 1542.','Im Turm liegt die große Treppe. Ihre geraden Läufe führen unter Kassetten aus Stein hindurch, die das Jahr 1542 tragen.']),()=>{
    const f=t.house(-5.8,-6.5,1.2,4.7,-.6,E,{eaves:'teeth',win:{s:[[3.9,[a[0]],1.35,2.7,w],[3.3,[a[1]],1.3,3.3,{style:'door',edge:.3,back:'dark'}],[9.1,a,1.35,2.6,w],[13.6,a,1.35,2.3,{...w,hood:'gable'}],[18.6,[-2.35],1.3,1.7,w]],n:[[6,[-3.9],1.35,2.7,w],[5.2,[-.7],1.2,2.6,{style:'door',edge:.3,hood:true}],[10.4,[-3.9,-.7],1.35,2.6,w],[15,[-3.9,-.7],1.35,2.2,w],[19,[-2.3],1.1,1.6,w]],w:[[19,[-2.6],1,1.5,{rows:3}]]}})
    order(t,f.s,[7.6,12.3,17],[.5,3.45,6.5]);order(t,f.n,[8.7,13.5,17.6],[.5,3.45,6.5]);t.roof(-5.8,-6.5,1.2,4.7,E,28.2,{along:'v',ends:[3.7,3.7],over:.45});for(const v of [-2.8,1])t.m.finial(...((p)=>[p[0],28,p[1]])(P(-2.3,v)),2.2)
    // The tall flues on the western side.
    t.flue(-6.3,-1.5,1.1,1.5,11,29.2);t.flue(-6.3,.4,1.1,1.5,11,28.6)
    // Steps from both sides up to the door.
    k.using({ink:'#cfc5ad',kind:PLAIN},()=>{k.solid(box(-3.8,4.6,1.2,6.9),-.6,3.2,{openings:t.rows(t.sides(-3.8,4.6,1.2,6.9).s,[[.6,[-2.2],.7,1.1,{style:'plain',edge:.12}]])});for(let i=0;i<15;i++){const y=3.2*(1-(i+1)/16);k.solid(box(-3.8-(i+1)*.3,4.6,-3.8-i*.3,6.9),-.6,y);k.solid(box(1.2+i*.3,4.6,1.2+(i+1)*.3,6.9),-.6,y)}})
    loose('#4a4f52',IRON,()=>{const b=t.sides(-3.8,4.6,1.2,6.8).s;for(let u=0;u<=5;u+=.5)block(b,u-.02,u+.02,3.2,4.1,.02,-.03);block(b,0,5,4.05,4.12,.03,-.04);for(const s of [-1,1]){const g=e=>t.spot(b,s<0?-e*4.5:5+e*4.5,0,4.08-e*3.1);k.beam(g(0),g(1),.05);for(let i=1;i<9;i++){const q=g(i/9);k.beam([q[0],q[1]-.9,q[2]],q,.04)}}})
  })
}

function main(k,t){
  const {loose,block}=t,E=15.4,A=5.4,B=12.4,X=18.4
  k.using(story(['Great house','Großes Haus'],['The Renaissance house was built around 1542 for Jean de Chambray. Bands of stone tie its wide wall together, and tall dormers with scrolls stand on the eaves.','Das Renaissancehaus wurde um 1542 für Jean de Chambray gebaut. Steinbänder halten seine breite Wand zusammen, und hohe Gauben mit Voluten stehen auf der Traufe.']),()=>{
    const f=t.house(1.2,-6.3,X,4.4,-.6,E,{faces:['s','e','n'],eaves:'teeth',win:{s:[[0,[A],1.7,3,{style:'door',edge:.22,back:'dark'}],[1,[A+2.7],.8,1.6,{rows:3}],[0,[B],1.3,2.7,{style:'door',edge:.22,back:'dark'}],[5.3,[A],1.8,3.2,w],[5.3,[B],1.35,3.2,w],[10.3,[A],1.8,2.7,w],[10.3,[B],1.35,2.7,w],[11.2,[2.6],1,1.5,{rows:3}]],e:[[-.1,[-1],1.2,2.4,{style:'arch',back:'door',sill:false}],[5.3,[-1],1.6,3.2,w],[10.3,[-1],1.6,2.7,w],[10.6,[2],.7,1.4,{style:'plain',edge:.12}]],n:[[6,[5.6],1.6,2.8,w],[10.8,[5.6],1.6,2.4,w]]}})
    for(const n of ['s','e','n'])t.belt(f[n],[[4,.2,.12],[4.8,.2,.14],[8.9,.18,.1],[9.7,.22,.14],[13.7,.18,.1]]);t.roof(1.2,-6.3,X,4.4,E,25,{along:'u',ends:[4.6,4.4],over:.4});for(const u of [5.8,14])t.m.finial(...(q=>[q[0],24.8,q[1]])(P(u,-.95)),2)
    for(const [n,x,wd] of [['s',A,2.7],['s',B,2.2],['e',-1,2.6],['n',5.6,2.5]]){const g=f[n],u=g.c(x);t.dormer(g,x,E-.1,{w:wd,h:3.6,deep:4,out:-.05,light:'cross',glass:1.3,rise:1.1});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(g,u+s*(wd/2-.16)-.16,u+s*(wd/2-.16)+.16,E,E+3.4,.12);const [x0,y0,z0]=t.spot(g,u+s*wd/2,-.1,E+3.6);k.cone(x0,z0,.18,.03,y0,y0+1.3,6)}block(g,u-wd*.28,u+wd*.28,E+4.1,E+5.2,.1);t.m.arch(g,u,E+5.2,E+5.2,wd*.28,.2,.12,8)})}
    // The chimney with stone coffers.
    k.using({ink:'#cfc6b2',kind:PLAIN},()=>k.solid(box(9.8,-3.7,12.4,-2.1),19,29));loose('#b9ae97',PLAIN,()=>{for(const g of Object.values(t.sides(9.8,-3.7,12.4,-2.1))){const n=Math.max(2,Math.round(g.long/.55));for(let i=0;i<n;i++)for(let y=21.4;y<27.8;y+=.66)block(g,(i+.18)*g.long/n,(i+.82)*g.long/n,y,y+.48,.05);block(g,-.2,g.long+.2,28.4,29.1,.2)}})
  })
  k.using(story(['North-eastern pavilion','Nordostpavillon'],['A small pavilion under a steep hipped roof stands on the higher ground behind the house.','Ein kleiner Pavillon mit steilem Walmdach steht auf dem höheren Boden hinter dem Haus.']),()=>{
    const f=t.house(10.4,-14.2,18.2,-6.2,-.6,14.4,{faces:['n','w','e'],eaves:'plain',win:{w:[[10,[-8.4],.9,1.7,{rows:3}],[5.1,[-7.6],1,2.1,{style:'door',edge:.15}]],n:[[10,[12.4],.9,1.7,{rows:3}],[5.6,[12.4],.9,1.4,{rows:3}]],e:[[10.4,[-8.6],1.1,1.8,w],[6,[-8.6],1.1,1.8,w]]}});t.roof(10.4,-14.2,18.2,-6.2,14.4,21,{along:'v',ends:[3,1],over:.35});t.dormer(f.w,-10.4,14.5,{w:1,h:1.4,deep:1.6,style:'hip'});t.flue(18,-11,.8,1.4,8,19)
  })
}

function wing(k,t){
  k.using(story(['Western wing','Westflügel'],['The plainer western wing is a work of the 19th century.','Der schlichtere Westflügel stammt aus dem 19. Jahrhundert.']),()=>{
    const u=[-16.4,-12.3,-8.2],s={rows:5,edge:.03},A=-18.5
    const f=t.house(A,-6.4,-5.8,4.7,-.6,12.7,{faces:['n','s','w'],kind:PLAIN,win:{s:[[.6,[-8.4],1.35,2.4,s],[0,[-12.3,-16.4],1.1,2.5,{style:'door',edge:.05}],[5,u,1.25,2.6,s],[9.4,u,1.2,2,s]],n:[[5.3,[-14.6,-9.6],1.35,2.7,s],[9.5,[-14.6,-9.6],1.2,2,s]],w:[[5,[-3.4,1.6],1.3,2.6,s],[9.4,[-3.4],1.2,2,s],[9.7,[1.6],.8,1.3,{style:'low',rows:3,edge:.1}],[.6,[1.6,-3.4],1.2,2.2,s]]}})
    t.roof(A,-6.4,-5.8,4.7,12.7,18,{along:'u',ends:[5.4,.01],over:.35});t.flue(-14.4,-5.2,1.5,.8,12,18.6,{ink:'#ccb3a6'});t.flue(-17.7,.8,.8,1.8,12,18.6,{ink:'#ccb3a6'})
    // Vine on the walls.
    t.loose('#5d7a45',LEAVES,()=>{for(const [g,a,b,y] of [[f.w,.2,11,8.2],[f.s,.1,3.4,4.6]])for(let q=a;q<b;q+=.9)for(let h=.2;h<y;h+=.9){const j=Math.sin(q*7+h*3);if(h>y-2&&j<.2)continue;t.block(g,q-.1,q+.95,h,h+1,.14+.1*j)}})
  })
}

function cloister(k,t){
  k.using(story(['Arcade','Arkadengang'],['A vaulted arcade opens to the sunken garden behind the house and carries a terrace.','Ein gewölbter Arkadengang öffnet sich zum tiefer liegenden Garten hinter dem Haus und trägt eine Terrasse.']),()=>{
    const a=[-14.6,-9.2,-3,-6.4],f=t.sides(...a),at=Array.from({length:6},(_,i)=>-13.4+i*1.9);k.solid(box(...a),-.6,5,{openings:[...t.rows(f.n,[[0,at,1.45,3.4,{style:'gate',edge:.16}]]),...t.rows(f.w,[[0,[-7.8],1.4,3.2,{style:'gate',edge:.16}]])]});t.belt(f.n,[[3.9,.14,.1],[4.7,.3,.2]]);t.belt(f.w,[[4.7,.3,.2]])
    k.using({ink:'#b9b1a0',kind:RUBBLE},()=>{k.solid(box(-14.6,-9.3,-3,-9),5,5.9);k.solid(box(-14.7,-9.3,-14.4,-6.4),5,5.9);k.solid(box(-3.3,-15.6,-3,-9),-.6,5.9);k.solid(box(-3.3,-15.9,1.6,-15.6),-.6,5.9)})
  })
}

function caroline(k,t){
  const {loose,block}=t
  k.using(story(['Terrasse Caroline','Terrasse Caroline'],['In 1830 Amédée de Nonant gave his wife Caroline this mock castle of brick and stone. About 80 metres long, it climbs the hill in three levels with pointed arches and battlements. Its middle part collapsed around 1980.','1830 schenkte Amédée de Nonant seiner Frau Caroline diese Scheinburg aus Backstein und Stein. Etwa 80 Meter lang steigt sie in drei Stufen mit Spitzbögen und Zinnen den Hang hinauf. Ihr Mittelteil stürzte um 1980 ein.']),()=>{
    const run=(path,y0,y1,{ink=RED,kind=BRICK,step=4.4,wd=2,h=4,sill=y0+.6,back='dark',thick=1.4,deep=.7,merlon=false,style='pointed',foot=4})=>path.slice(1).forEach((q,i)=>{
      const f=Q.F(...path[i],...q),n=Math.max(1,Math.floor(f.long/step)),e=[f.at(0,0),f.at(f.long,0),f.at(f.long,-thick),f.at(0,-thick)],open=[];for(let j=0;j<n;j++)open.push(...t.win(f,(j+.5)*f.long/n,sill,wd,h,{style,edge:.3,ink:TRIM,deep,back,sill:false}))
      k.using({ink,kind},()=>k.solid(e,y0-foot,y1,{openings:open}));t.belt(f,[[y1-.45,.45,.22]]);loose(TRIM,PLAIN,()=>{for(let j=0;j<=n;j++){const u=j*f.long/n;block(f,Math.max(0,u-.3),Math.min(f.long,u+.3),y0,y1-.45,.22)}});if(merlon)k.using({ink:'#d8d0bd',kind:PLAIN},()=>{const m=Math.round(f.long/1.7);for(let j=0;j<m;j++)k.solid([f.at(j*f.long/m,.2),f.at((j+.58)*f.long/m,.2),f.at((j+.58)*f.long/m,-thick),f.at(j*f.long/m,-thick)],y1,y1+.8)})})
    run([[-34,-19.5],[-16,-19.8],[-7,-26],[0,-28.8],[9,-28.4]],3.4,10.2,{ink:'#cfc0a6',kind:RUBBLE,wd:1.5,h:2.6,step:6})
    for(const l of [HILL,EAST]){run(l,10,21.6,{h:6,sill:13.2,wd:2.7,step:4.8});run(l,21.6,25.8,{ink:'#ddd5c2',kind:PLAIN,back:'open',step:3,wd:1.7,h:2.9,sill:22.2,thick:.7,merlon:true,foot:0})}
  })
}

function garden(k,t,ground){
  const g=(u,v)=>ground(...P(u,v)),bed=(a,b,c,d)=>t.hedge(area4(a,b,c,d),Math.min(g(a,b),g(c,d))-.2,{h:1,w:.8})
  for(let i=0;i<3;i++)for(const [b,d] of [[-.5,12],[14,26]])bed(23.5+i*16,b,37.5+i*16,d);bed(-39,-7,-26.5,16);for(const [u,v] of [[25,1],[36,1],[25,24.5],[-37.6,14.6],[-28,14.6],[-28,-5.6]])t.topiary(u,v,g(u,v),2,.9)
  // Round dovecote among the trees in the west.
  k.using(story(['Dovecote','Taubenhaus'],['The large round dovecote was built in the 17th century.','Das große runde Taubenhaus wurde im 17. Jahrhundert gebaut.']),()=>{const y=g(-64.5,-16);t.tower(-64.5,-16,3.9,y-1,12.6,{kind:RUBBLE,ink:'#d6cab0',win:[[Q.bear(150),y,1,2,{style:'door'}]],cap:[[4.4,12.6],[.2,17.6]],capInk:'#b88f78',belts:[8],point:.8})})
}

export const castle=surveyed({
  id:'ponce',name:['Château de Poncé','Schloss Poncé'],place:['Loir en Vallée, France','Loir en Vallée, Frankreich'],spot:[.659,47.7626],zero:60.5,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The hill, the trees and the houses come from the laser survey of the French mapping agency, and so do the outlines and heights of the castle. All four sides of the house are drawn by hand after photographs. The Terrasse Caroline follows its measured line, but the number and shape of its arches are estimated, and so is the inner side of the arcade.','Der Hügel, die Bäume und die Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen des Schlosses. Alle vier Seiten des Hauses sind von Hand nach Fotografien gezeichnet. Die Terrasse Caroline folgt ihrer gemessenen Linie, doch Zahl und Form ihrer Bögen sind geschätzt, ebenso die Innenseite des Arkadengangs.'],
  stages:[[2026,['Today','Heute'],['The Renaissance house with its later wing, the gardens and the folly on the hill.','Das Renaissancehaus mit seinem späteren Flügel, den Gärten und der Zierburg am Hang.']]],
  mini:{view:[[P(0,-8)[0],6,P(0,-8)[1]],Q.bear(150),26,130],foot:-2},home:[[P(0,-3)[0],9,P(0,-3)[1]],Q.bear(145),14,66],cover:[[P(1,0)[0],11,P(1,0)[1]],Q.bear(148),9,52],
  sights:[[['Garden front','Gartenfront'],[P(2,4)[0],10,P(2,4)[1]],Q.bear(176),6,42],[['Steps and tower','Freitreppe und Turm'],[P(-2,5)[0],8,P(-2,5)[1]],Q.bear(190),4,24],[['Arcade behind the house','Arkadengang hinter dem Haus'],[P(-5,-7)[0],5,P(-5,-7)[1]],Q.bear(-28),20,17],[['Terrasse Caroline','Terrasse Caroline'],[P(-20,-32)[0],13,P(-20,-32)[1]],Q.bear(185),24,62],[['From above','Von oben'],[P(-4,-6)[0],4,P(-4,-6)[1]],Q.bear(165),48,140]],
  story:[['The house was built around 1542 for Jean de Chambray. It is one of the finest works of the early Renaissance in the valley of the Loire.','Das Haus wurde um 1542 für Jean de Chambray gebaut. Es gehört zu den schönsten Werken der frühen Renaissance im Loiretal.'],
    ['Terraced gardens are known from 1775. In 1830 Amédée de Nonant added the Terrasse Caroline, one of the early works of the troubadour style.','Terrassengärten sind seit 1775 bekannt. 1830 fügte Amédée de Nonant die Terrasse Caroline hinzu, ein frühes Werk des Troubadourstils.'],
    ['Dr Latron and the family restored the castle in the early 20th century and opened it to visitors. The garden in the Italian manner was laid out in 1930.','Dr. Latron und die Familie erneuerten das Schloss im frühen 20. Jahrhundert und öffneten es für Besucher. Der Garten nach italienischer Art wurde 1930 angelegt.']],
  sources:[['French Ministry of Culture, Mérimée: Château de Poncé','https://pop.culture.gouv.fr/notice/merimee/PA00109911'],['Comité des parcs et jardins de France: Terrasse Caroline, 2022','https://www.parcsetjardins.fr/data/uploads/FHS/Prix%20FHS%202022%20Terrasse%20Caroline%20ch%C3%A2teau%20de%20Ponc%C3%A9%20%20-%20CPJF%20FHS%202022%20site%20internet.pdf']]
})
