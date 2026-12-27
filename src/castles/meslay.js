import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,IRON,LEAVES,PLAIN,RUBBLE,TILES,WOOD} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the front, v towards the court in the east,
// which lies at 0, 83.5 m above the sea; the garden behind the house lies two metres higher.
const Q=turned(-26,0,7),{P,ring,box}=Q
const BARE=[[[-50,-20],[-22,-20],[-2,-22],[8,-75],[18,-75],[18,-12],[50,-6],[50,14],[10,14],[14,42],[42,44],[42,66],[-20,66],[-16,18],[-50,20]]]
const WALL='#e0d8c5',TRIM='#d3c9b2',SHUT='#d5d8da',M=1.35

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#5d626a',lead:'#80878e',brick:'#c7a998'})
  pave(data,ring(area4(-15,7,18,20)));pave(data,ring(area4(M-3.4,18,M+3.4,58)));pave(data,ring(area4(-15,44,18,56)))
  k.using({ink:WALL,kind:PLAIN},()=>{house(k,t);yards(k,t);garden(k,t,ground)})
}

function house(k,t){
  const {loose,block,spot}=t,E=12.6,A=-12.1,B=14.9,side=[-9.25,-5.65,8.35,11.95],mid=[-1.55,1.35,4.25],w={rows:6,edge:.16,shut:SHUT,sill:false}
  k.using(story(['The house of Meslay','Das Haus Meslay'],['Built from 1732 to 1735 for Jean-François de La Porte, who collected taxes for the king. The architect was Jules-Michel Hardouin, a nephew of the builder of Versailles.','Gebaut von 1732 bis 1735 für Jean-François de La Porte, der für den König Steuern einnahm. Architekt war Jules-Michel Hardouin, ein Neffe des Baumeisters von Versailles.']),()=>{
    const down=[[.7,[-9.25,11.95],1.2,1.5,{rows:3,edge:.12}],[.05,[-5.65,8.35],1.35,2.5,{style:'door',edge:.16}]],ends=[-5.4,-1.8,2.2,5]
    const f=t.house(A,-8.6,B,7.2,-1,E,{eaves:'bold',belts:[3.1,8.5,8.75],win:{s:[...down,[3.9,side,1.35,3.2,w],[9.05,side,1.35,2.6,{...w,rows:5}]],n:[[3.4,side,1.35,3.4,w],[9.05,side,1.35,2.6,{...w,rows:5}]],w:[[3.9,ends.slice(0,3),1.3,3.1,w],[9.05,ends.slice(0,3),1.3,2.5,w]],e:[[3.9,ends.slice(0,3),1.3,3.1,w],[9.05,ends.slice(0,3),1.3,2.5,w]]}})
    // The middle comes forward on both sides, with round windows on the main floor.
    for(const [a,b,n,low] of [[7,7.75,'s',true],[-9.4,-8.4,'n',false]]){const r=t.house(-3.7,a,6.4,b,-1,E,{faces:[n,'w','e'],eaves:'bold',belts:[3.1,8.5,8.75],win:{[n]:[...low?[[.5,mid,1.5,2.2,{rows:4,edge:.12}]]:[],[low?3.9:2.3,mid,1.4,low?3.4:4.8,{...w,style:'arch',rows:low?6:8}],[9.05,mid,1.35,2.6,{...w,rows:5}]]}})[n];t.teeth(r,.2,E-1,{w:.8,h:.46});if(low)loose('#31353a',IRON,()=>{for(const u of mid)for(let i=-3;i<4;i++)block(r,r.c(u)+i*.2-.02,r.c(u)+i*.2+.02,.5,2.7,.03)})
      loose(TRIM,PLAIN,()=>{for(const u of mid){const [x,y,z]=spot(r,r.c(u),.14,low?7.45:7.25);k.cone(x,z,.2,.3,y-.35,y+.1,7);k.cone(x,z,.3,.14,y+.1,y+.4,7)}})}
    for(const n of ['s','n','w','e'])t.teeth(f[n],.2,E-1,{w:.95,h:.46})
    // Broken roof with round-headed dormers of stone, a steeper roof over the middle and tall chimneys.
    t.roof(A,-8.6,B,7.2,E,19.3,{mansard:[1.15,16.2],ends:[5.2,5.2]});for(const s of [1,-1]){const a=s>0?0:-9.1,b=s>0?7.5:-1;t.m.hood(box(-3.9,a,6.6,b).reverse(),[[0,E-.05],[1,16.25]],{ink:'#5d626a',seams:0,cap:false});t.roof(-3,s>0?-1:-8.2,5.7,s>0?6.6:0,16.2,20,{along:'u',ends:[2.7,2.7],over:.12})}
    loose('#5f666c',IRON,()=>{const c=[[-.3,-.6],[3,-.6]];for(const [u] of c){const [x,z]=P(u,-.7);k.beam([x,20,z],[x,21.1,z],.06)}const [a,b]=[P(-.3,-.7),P(3,-.7)];for(const y of [20.3,21.1])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.05);for(let i=0;i<3;i++){const q=j=>[a[0]+(b[0]-a[0])*j/3,a[1]+(b[1]-a[1])*j/3],[c0,c1]=[q(i),q(i+1)];k.beam([c0[0],20.3,c0[1]],[c1[0],21.1,c1[1]],.04);k.beam([c0[0],21.1,c0[1]],[c1[0],20.3,c1[1]],.04)}})
    for(const u of side)for(const n of ['s','n'])t.dormer(f[n],u,E+.15,{w:1.9,h:2.6,deep:2.2,glass:1.1,style:'bow',rise:.6,out:.25});for(const [n,v] of [['s',7.75],['n',-9.4]]){const g=t.sides(-3.7,-9.4,6.4,7.75)[n];void v;for(const u of mid)t.dormer(g,u,E+.15,{w:1.9,h:2.6,deep:2.2,glass:1.1,style:'bow',rise:.6,out:-.15})}for(const n of ['w','e'])for(const v of [-4.6,.2,4.4])t.dormer(f[n],v,E+.15,{w:1.8,h:2.5,deep:2.2,glass:1.1,style:'bow',rise:.55,out:.25})
    for(const [u,v] of [[-6.9,2.3],[-3.4,4.6],[5.5,4.4],[7.9,1.4],[-3.8,-5.2],[5.8,-5.2]])t.flue(u,v,.9,1.9,16,v>2?22:21.4,{ink:'#d9cdb9',kind:ASHLAR});loose('#6a7076',PLAIN,()=>{for(const u of [-6,8.8]){const [x,z]=P(u,-.7);k.beam([x,19,z],[x,25.4,z],.05)}})
    // Curved steps down to the garden.
    k.using({ink:'#cfc6b1',kind:PLAIN},()=>{k.solid(box(-1.6,-11.6,4.3,-9.2),1,2.3);for(const s of [-1,1])for(let i=0;i<5;i++)k.solid(box(...(s<0?[-1.6-(i+1)*.42,-11.6,-1.6-i*.42,-9.6]:[4.3+i*.42,-11.6,4.3+(i+1)*.42,-9.6])),1,2.2-i*.17)})
  })
  // Orange trees in white boxes and clipped yews.
  for(const u of [-3.4,-.4,2.9,5.9]){const [x,z]=P(u,9.6);k.using({ink:'#ece8dc',kind:WOOD,loose:true},()=>k.solid(box(u-.65,8.95,u+.65,10.25),0,1.25));k.using({ink:'#71904c',kind:LEAVES,loose:true},()=>{k.cone(x,z,.5,1.15,1.5,2.4,9);k.cone(x,z,1.15,.3,2.4,3.3,9)})}
}

function yards(k,t){
  const roof={ink:'#9c7f68',kind:TILES,ridge:'#8a705c'},w={rows:5,edge:.14,shut:SHUT},small={rows:3,edge:.12},wall={ink:'#d8cdb6',kind:RUBBLE}
  k.using(story(['Outbuildings','Wirtschaftsgebäude'],['The long outbuildings hold a dovecote, a press room, a saddlery and a collection of horse-drawn carriages.','In den langen Wirtschaftsgebäuden finden sich ein Taubenhaus, ein Kelterraum, eine Sattlerei und eine Sammlung von Kutschen.']),()=>{
    for(const [a,b,c,d] of [[19.2,21.6,28,39.4],[-25,19.9,-15.7,37]]){
      t.house(a,b,c,d,-1,7,{...wall,win:{s:[[1,[(a+c)/2-1.9,(a+c)/2+1.9],1.2,2.2,w],[4.3,[(a+c)/2-1.9,(a+c)/2+1.9],1.2,1.9,w]],n:[[1,[(a+c)/2],1.2,2.2,w],[4.3,[(a+c)/2],1.2,1.9,w]],[a>0?'w':'e']:[[1,[b+3,b+7,b+11,b+15],1.2,2.2,w],[4.3,[b+3,b+7,b+11,b+15],1.2,1.9,w]]},eaves:'plain'});t.roof(a,b,c,d,7,12.2,{...roof,along:'v',ends:[4.2,4.2]});t.flue((a+c)/2,b+5.2,1,1.8,9,14,{ink:'#d9cdb9',kind:ASHLAR})}
    const wing=(a,b,c,d,e,top,o,win)=>{t.house(a,b,c,d,-1,e,{...wall,win});t.roof(a,b,c,d,e,top,{...roof,...o})}
    wing(28,22,70,30.6,5,9.4,{along:'u',ends:[0,0]},{s:[[.05,[34,46,58],2.4,3.4,{style:'gate',edge:.2}],[1.2,[30.5,38,42,50,54,62,66],1.1,1.6,small]],n:[[1.4,[32,40,48,56,64],1,1.4,small]]})
    wing(-48,20.4,-25,29,5,9.2,{along:'u',ends:[0,0]},{s:[[.05,[-30,-40],2.4,3.4,{style:'gate',edge:.2}],[1.2,[-35,-45],1.1,1.6,small]],n:[[1.4,[-44,-36,-28],1,1.4,small]]});wing(-59,14.6,-47.6,62,4.8,8.8,{along:'v',ends:[3,3]},{e:[[.05,[34,46,56],2.4,3.4,{style:'gate',edge:.2}],[1.2,[38,42,50],1.1,1.6,small]],w:[[1.4,[20,28,36,44,52],1,1.4,small]]})
  })
}

function garden(k,t,ground){
  const {loose}=t
  // Lawns with rounded corners on both sides of the way, edged with low box and yews.
  for(const s of [-1,1]){const a=[[4.2,21],[13,21],[14.5,24],[14.5,40],[12,43],[4.2,43]].map(([u,v])=>[M+s*u,v]);t.hedge(s>0?a:[...a].reverse(),0,{h:.75,w:.45});loose('#3f5c37',LEAVES,()=>{for(const [u,v,h] of [[4.6,22,3.4],[4.6,42,3.4],[13.6,22,1.5],[13.6,42,1.5],...Array.from({length:6},(_,i)=>[4.4,25+i*2.7,1.5])]){const [x,z]=P(M+s*u,v);k.cone(x,z,h*.33,.06,0,h,9)}})}
  // Clipped hornbeam walks beside the house, and the edge of the terrace over the river.
  k.using({ink:'#5c7a42',kind:LEAVES,loose:true},()=>{for(const [a,b] of [[-44,-15.2],[17.6,29.5]])for(let u=a;u<b-1;u+=4.6){const e=Math.min(b,u+4.6),[x,z]=P((u+e)/2,-3.6),g=ground(x,z);k.solid(box(u,-9.6,e,2.6),g+2.4,g+9.4)}});k.using({ink:'#6d5a45',kind:WOOD,loose:true},()=>{for(const [a,b] of [[-44,-15.2],[17.6,29.5]])for(let u=a+1.6;u<b;u+=3.6)for(const v of [-7.6,-3.4,.8]){const [x,z]=P(u,v),g=ground(x,z);k.cone(x,z,.17,.15,g-.3,g+2.6,6)}})
  k.using(story(['Gate','Tor'],['Gates of wrought iron by the locksmith Puzin close the court.','Schmiedeeiserne Tore des Schlossers Puzin schließen den Hof ab.']),()=>{
    k.using({ink:'#d9cfba',kind:ASHLAR},()=>{for(const u of [M-3.3,M+3.3]){k.solid(box(u-.6,65.4,u+.6,66.6),-1,4.2);k.solid(box(u-.8,65.2,u+.8,66.8),4.2,4.5)}for(const [a,b] of [[-12,M-3.9],[M+3.9,15]])k.solid(box(a,65.8,b,66.2),-1,1)});loose('#2f353b',IRON,()=>{const f=t.sides(-12,65.9,15,66)['s'],bar=(u,a,b)=>t.block(f,u-.03,u+.03,a,b,.03);for(let u=.3;u<27;u+=.32)if(Math.abs(u-12-M)>3.9)bar(u,1,2.9);else if(Math.abs(u-12-M)<2.6)bar(u,.1,3.6);for(const [a,b,y] of [[0,9.4,2.7],[17.3,27,2.7],[M+9.4,M+14.6,3.3],[M+9.4,M+14.6,.4]])t.block(f,a,b,y,y+.08,.05)})
  })
}

export const castle=surveyed({
  id:'meslay',name:['Château de Meslay','Schloss Meslay'],place:['Meslay, France','Meslay, Frankreich'],spot:[1.0967,47.8168],zero:83.5,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['6',['Baroque','Barock']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#ddd3bf',6],trim:'#cfc4ad',windows:{wide:1,high:1.4,every:5,story:3},parts:[]},
  more,
  about:['The ground, trees and further houses come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The court front of the house is drawn by hand after photographs, window by window. The garden front follows a description with round windows, carved heads and curved steps, for want of a good photograph. The sides, the outbuildings and the gate are estimated.','Gelände, Bäume und weitere Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen aller Gebäude. Die Hoffront des Hauses ist von Hand nach Fotografien gezeichnet, Fenster für Fenster. Die Gartenfront folgt einer Beschreibung mit Rundbogenfenstern, gemeißelten Köpfen und geschwungener Treppe, weil ein gutes Foto fehlt. Seiten, Wirtschaftsgebäude und Tor sind geschätzt.'],
  stages:[[2026,['Today','Heute'],['The house between its long outbuildings, still lived in by the family.','Das Haus zwischen seinen langen Wirtschaftsgebäuden, noch immer von der Familie bewohnt.']]],
  mini:{view:[[P(M,8)[0],5,P(M,8)[1]],Q.bear(204),30,120],foot:-1},home:[[P(M,14)[0],6,P(M,14)[1]],Q.bear(186),19,66],cover:[[P(M,4)[0],8,P(M,4)[1]],Q.bear(196),11,62],
  sights:[[['Court front','Hoffront'],[P(M,7)[0],9,P(M,7)[1]],Q.bear(180),4,44],[['Court with yews','Hof mit Eiben'],[P(M,20)[0],5,P(M,20)[1]],Q.bear(168),14,60],[['Garden front','Gartenfront'],[P(M,-9)[0],9,P(M,-9)[1]],Q.bear(16),9,42],[['Outbuildings','Wirtschaftsgebäude'],[P(24,30)[0],4,P(24,30)[1]],Q.bear(238),14,52],[['From above','Von oben'],[P(M,20)[0],0,P(M,20)[1]],Q.bear(190),52,170]],
  story:[['The lords of Meslay are named from the 11th century on. King Henry IV stayed in their fortified house in November 1589.','Die Herren von Meslay sind seit dem 11. Jahrhundert bezeugt. König Heinrich IV. wohnte im November 1589 in ihrem festen Haus.'],
    ['Jean-François de La Porte, a tax farmer of the king, had the old house pulled down and the village moved, and built the present one from 1732 to 1735.','Jean-François de La Porte, ein Steuerpächter des Königs, ließ das alte Haus abreißen und das Dorf verlegen und baute von 1732 bis 1735 das heutige.'],
    ['He also set up a cotton works, whose cloth was sold at the court of Versailles. The house has stayed in the family for eleven generations and has been a listed monument with its outbuildings since 2017.','Er gründete auch eine Baumwollmanufaktur, deren Stoffe am Hof von Versailles verkauft wurden. Das Haus blieb elf Generationen in der Familie und steht mit seinen Nebengebäuden seit 2017 unter Denkmalschutz.']],
  sources:[['Loire Valley tourism: Château de Meslay','https://www.valdeloire-france.com/site-culturel/chateau-de-meslay/'],['Conflits: Le château de Meslay','https://www.revueconflits.com/chateau-de-meslay-patrimoine-charles-de-boisfleury/']]
})
