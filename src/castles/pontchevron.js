import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {CLOTH,PLAIN,SLATE} from './kit.js'
import {drum,side} from './facade.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the east, v towards the court
// in the south, whose ground lies at 0, 161 m above the sea; the ground behind the house is a metre lower.
const Q=turned(3.75,-2.4,93),{P,ring,bear,box}=Q
const BARE=[[[-22,-16],[30,-14],[30,10],[-22,12]]]
const WALL='#f1eadb',TRIM='#e9e0cc',ZINC='#aab4ba',A=22.7,N=-8.2,S=8.1,E=12.4

function more(k,ground,p,data){
  pave(data,ring(area4(-31,8,31,29)));pave(data,ring(area4(-23,-25,23,-7)));k.using({ink:WALL,kind:PLAIN},()=>house(k))
}
function house(k){
  const t=manor(k,Q,{wall:[WALL,PLAIN],trim:TRIM,slate:'#626b74'}),{loose,block,spot,m}=t
  const low={style:'arch',edge:.2,key:true,sill:false,rows:6},high={edge:.2,key:true,rows:5},all=[-20.2,-16.1,-11.4,-7.2,7.1,11.2,16.1,20.1],three=[-2.85,0,2.85]
  const grille=(f,u,y,w=1.9)=>loose('#4b5156',PLAIN,()=>{block(f,u-w/2,u+w/2,y+.78,y+.84,.2,.14);block(f,u-w/2,u+w/2,y+.02,y+.07,.2,.14);for(let i=0;i<=8;i++){const q=u-w/2+i*w/8;block(f,q-.018,q+.018,y,y+.8,.19,.15)}})
  k.using(story(['The house of Pont-Chevron','Das Haus Pont-Chevron'],['It looks like a palace of the 18th century, but was built from 1896 to 1900 by the architects Coulomb and Chauvet for the Count of Harcourt.','Es sieht aus wie ein Palais des 18. Jahrhunderts, wurde aber von 1896 bis 1900 von den Architekten Coulomb und Chauvet für den Grafen von Harcourt gebaut.']),()=>{
    const ends=[-5.7,-2,2,5.7],back=[[1.5,all,1.55,4.2,low],[7.2,all,1.3,3.4,high]],wall={ink:WALL,kind:PLAIN}
    const f=t.house(-A,N,A,S-.55,-2.4,E,{eaves:'bold',belts:[1.1,6.4],flat:ZINC,win:{n:back,s:[[1.5,[-11.4,-7.2,7.1,11.2],1.55,4.2,low],[7.2,[-11.4,-7.2,7.1,11.2],1.3,3.4,high]],w:[[1.5,ends,1.5,4.1,low],[7.2,ends,1.3,3.4,high]],e:[[1.5,ends,1.5,4.1,low],[7.2,ends,1.3,3.4,high]]}})
    const front=[[f.s,[-11.4,-7.2,7.1,11.2]]]
    for(const [a,b,us] of [[-A,-13.9,[-20.2,-16.1]],[13.9,A,[16.1,20.1]]]){const g=t.house(a,S-1.4,b,S,-2.4,E,{eaves:'bold',belts:[1.1,6.4],flat:ZINC,faces:['s','e','w'],win:{s:[[1.5,us,1.55,4.2,low],[7.2,us,1.3,3.4,high]]}});t.teeth(g.s,1.4,E-1,{w:.8,h:.5});front.push([g.s,us])}
    for(const [g,us] of front)for(const u of us){grille(g,g.c(u),7.2);grille(g,g.c(u),1.5)}for(const u of all)grille(f.n,f.n.c(u),7.2)
    // The middle with three arches above three arches, a balcony and a carved gable.
    const c=t.house(-5,S-1.4,5,S+.15,-2.4,E,{eaves:'bold',belts:[1.1,6.4],flat:ZINC,faces:['s','e','w'],win:{s:[[1.35,three,1.6,4.4,low],[7.2,three,1.4,3.5,low]]}});t.pediment(c.s,.2,9.8,E,2.3,{out:.34});t.teeth(c.s,1.4,E-1,{w:.8,h:.5})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++){const u=5+(i-4)*.75,[x,y,z]=spot(c.s,u,.25,E+.55+(.9-Math.abs(i-4)*.2));k.cone(x,z,.3,.08,y-.4,y+.15,6)}block(c.s,3.3,6.7,6.75,7.05,1.1);for(const q of [3.6,6.4])block(c.s,q-.15,q+.15,6,6.75,.9,-.1,.1)});const b=t.sides(-1.7,S,1.7,S+1.2);for(const g of [b.s,b.e,b.w])grille(g,g.long/2,7.05,g.long);for(const u of [-2.85,2.85])grille(c.s,c.s.c(u),7.2)
    // The rotunda towards the lake.
    const [x,z]=P(0,-5.6),R=4.9,bearings=[bear(-52),bear(0),bear(52)],open=bearings.flatMap(a=>{const g=side(x,z,R,a,2.6);grille(g,1.3,7.2);return [...t.win(g,1.3,1.4,1.7,4.4,low),...t.win(g,1.3,7.2,1.45,3.5,low)]});k.solid(drum(x,z,R,bearings.map(a=>[a,2.6]),36),-2.4,E+.2,{openings:open})
    loose(TRIM,PLAIN,()=>{for(const [y,q,h] of [[1.1,.1,.22],[6.4,.1,.22],[E-.6,.2,.2],[E-.3,.42,.25],[E-.05,.55,.25]])k.cone(x,z,R+q,R+q,y,y+h,36)});t.bell(x,z,[[4.9,E+.2],[4.75,13.4],[4.2,14.8],[3.3,16],[2.1,16.9],[1.5,17.1]],{n:36});loose('#8a949b',PLAIN,()=>{k.cone(x,z,1.7,1.6,17,17.35,24);k.cone(x,z,1.35,1.35,17.35,17.8,20);k.cone(x,z,1.6,.3,17.8,18.3,20);k.cone(x,z,.18,.3,18.3,18.8,8);k.cone(x,z,.3,.03,18.8,19.6,8)})
    // Mansard roof with round-headed dormers behind the balustrade.
    m.hood(box(-A+.7,N+.7,A-.7,S-1).reverse(),[[0,E],[.9,14.9]],{ink:'#626b74',kind:SLATE,seams:0,cap:false});t.hip([P(A-1.5,N+1.5),P(A-1.5,S-1.8),P(-A+1.5,S-1.8),P(-A+1.5,N+1.5)].reverse(),P(-15,0),P(15,0),14.85,15.4,{over:.12,ink:ZINC,kind:PLAIN,ridge:ZINC})
    const d={style:'bow',w:1.75,h:1.45,deep:1.6,out:-.75,glass:1.05,rise:.75,light:'low'};for(const g of [f.n,f.s])for(const u of all)t.dormer(g,u,E+.5,{...d,out:g===f.s&&Math.abs(u)<14?-.5:g===f.s?-.35:-.75});for(const g of [f.w,f.e])for(const v of [-4.4,0,4.4])t.dormer(g,v,E+.5,d)
    const rail=(g,a=.2,b=g.long-.2)=>t.balustrade(g,a,b,E,{h:.85,out:-.15,step:.36,every:2.6});rail(f.w);rail(f.e);for(const [g] of front.slice(1))rail(g);rail(f.s,9,17.5);rail(f.s,28,36.4);rail(f.n,.2,17.4);rail(f.n,28,45.2)
    for(const [u,v,l,w,y] of [[-20.2,-1.8,.8,1.5,16.7],[-16.7,-1.8,.8,1,16.4],[-13.2,-3.8,.8,2,16.9],[-4.6,-3.6,1,2.4,17],[4.6,-3.5,1,2.4,17],[13.3,-4.1,.8,1.6,16.9],[19.3,-2.3,1.4,.8,16.8],[-18.2,2.2,.8,1.8,17],[-10.2,.5,1.2,.7,16.3],[-7,.7,1.2,.7,16.3],[13.3,3.7,.8,1.8,17],[19.3,2.2,1.4,.8,16.8]])t.flue(u,v,l,w,14.6,y-.5,{pots:2})
    t.steps(c.s,5,8.8,1.35,0,{n:8,tread:.36});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){const g=box(s*4.6-.25,S+.1,s*4.6+.25,S+3.4);k.solid(g,-.4,1.3);const [X,Z]=P(s*4.6,S+3);m.vase(X,1.3,Z,1.1,{ink:TRIM})}})
    k.using({ink:'#c9c3b4',kind:PLAIN},()=>{for(let i=0;i<9;i++)k.cone(x,z,6.2+i*.34,6.2+i*.34,-2,1.2-i*.26,40)})
  })
  k.using(story(['Parterre','Parterre'],['Long lawns lead from the south to the court. Behind the house the ground falls to a lake.','Lange Rasenflächen führen von Süden auf den Hof zu. Hinter dem Haus fällt das Gelände zu einem See ab.']),()=>{
    for(const [a,b] of [[-21.5,-5.4],[5.4,21.5]])t.hedge(area4(a,9.6,b,9.7),0,{h:1,w:.9,closed:false})
    for(const s of [-1,1])for(const [u,v] of [[22,-24],[22,28],[31,26]])t.topiary(s*u,v,v<0?-1:.1,1.7,1)
  })
}

export const castle=surveyed({
  id:'pontchevron',name:['Château de Pont-Chevron','Schloss Pont-Chevron'],place:['Ouzouer-sur-Trézée, France','Ouzouer-sur-Trézée, Frankreich'],spot:[2.7699,47.6898],zero:161,survey:200,office:'fr',park:150,reach:230,woods:[90,.2],themes:[['6',['Baroque revival','Neubarock']]],
  clear:clearOf([...BARE,ring(area4(-33,-26,33,34))]),
  look:{loose:true,wall:['#e4dac6',6],trim:'#d9cfba',windows:{wide:1,high:1.6,every:4.5,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the house, its roof, dome and chimneys. The court front is drawn by hand after two old postcards taken straight before it, window by window. No photograph of the garden front was found: its rotunda is measured, but its windows and those of the short sides are estimated after the court front. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Hauses, sein Dach, die Kuppel und die Kamine. Die Hoffront ist von Hand nach zwei alten Postkarten gezeichnet, die gerade von vorn aufgenommen sind, Fenster für Fenster. Von der Gartenfront fand sich keine Fotografie: Ihre Rotunde ist gemessen, ihre Fenster und die der Schmalseiten sind nach der Hoffront geschätzt. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house between its lawns and the lake.','Das Haus zwischen seinen Rasenflächen und dem See.']]],
  mini:{view:[[3,5,-2],205,30,110],foot:-3},home:[[3,5,2],208,13,74],cover:[[3,5,0],206,13,66],
  sights:[[['Court front','Hoffront'],[4,6,4],bear(180),5,60],[['Middle and balcony','Mitte und Balkon'],[4,7,6],bear(195),6,26],[['Garden front','Gartenfront'],[4,5,-6],bear(-22),9,58],[['Rotunda','Rotunde'],[4,7,-9],bear(12),10,34],[['From above','Von oben'],[4,2,0],200,45,120]],
  story:[['A medieval castle stood on a small island in the pond; a stone bridge with two arches is all that is left of it. It was pulled down in the 19th century.','Eine mittelalterliche Burg stand auf einer kleinen Insel im Teich; nur eine steinerne Brücke mit zwei Bögen ist davon übrig. Im 19. Jahrhundert wurde sie abgerissen.'],
    ['The present house was begun in 1896 and finished in 1900, after plans by the architects Coulomb and Chauvet for the Harcourt family. Its style is that of the time of Louis XVI.','Das heutige Haus wurde 1896 begonnen und 1900 vollendet, nach Plänen der Architekten Coulomb und Chauvet für die Familie Harcourt. Sein Stil ist der der Zeit Ludwigs XVI.'],
    ['While it was built, workers came upon a Roman bath with mosaics, which are kept in the outbuildings. Fronts, roofs and some rooms have been a listed monument since 1987.','Beim Bau stieß man auf ein römisches Bad mit Mosaiken, die in den Nebengebäuden aufbewahrt werden. Fronten, Dächer und einige Räume stehen seit 1987 unter Denkmalschutz.']],
  sources:[['French Ministry of Culture, Mérimée PA00098982','https://pop.culture.gouv.fr/notice/merimee/PA00098982'],['Anecdotrip: Pont-Chevron castle','https://en.anecdotrip.com/a-little-history-of-pont-chevron-castle-by-vinaigrette']]
})
