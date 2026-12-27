import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,CLOTH,PLAIN} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the south-east, v towards
// the court with the free columns in the south-west. The ground lies at 0, 42.4 m above the sea.
const Q=turned(1,5.6,158.4),{ring,bear}=Q
const BARE=[[[-15,-6],[6,-14],[17,15],[-5,24]]]
const WALL='#f3ebd6',STONE='#e9dfc6',GREY='#c3bfb3',A=12.7,N=-8.4,S=8.6,E=12

function more(k,ground,p,data){
  pave(data,ring(area4(-22,-20,22,24)));for(const s of [-1,1])pave(data,ring(area4(s*33-10,-21,s*33+10,20)))
  k.using({ink:WALL,kind:PLAIN},()=>house(k))
}
function house(k){
  const t=manor(k,Q,{wall:[WALL,PLAIN],trim:STONE}),{loose,block,spot,P,F,box}={...t,...Q}
  k.using(story(['The house of Pignerolle','Das Haus Pignerolle'],['Built in 1776 for Marcel Avril de Pignerolle, head of the riding academy of Angers, on the model of the Petit Trianon at Versailles. Four free columns stand before the court front.','1776 für Marcel Avril de Pignerolle gebaut, den Leiter der Reitakademie von Angers, nach dem Vorbild des Petit Trianon in Versailles. Vor der Hoffront stehen vier freie Säulen.']),()=>{
    const side=[-10.2,-6.7,6.6,10.15],mid=[-2.85,0,2.85],long={rows:7,edge:.2,hood:'gable'},high={rows:4,edge:.24},end=[-6.6,-3.3,0,3.3,6.6]
    const main=t.house(-A,N,A,S,-1,E,{eaves:'bold',belts:[1.25,10.5],flat:'#aeb6ba',win:{
      s:[[1.85,side,1.4,3.7,long],[7.45,side,1.25,2.1,high],[1.5,mid,1.4,4,{rows:7,sill:false}],[7.45,mid,1.2,2.1,high]],
      n:[[1.85,side,1.4,3.7,long],[7.45,side,1.25,2.1,high],[.35,[-6.7,-10.2,6.6,10.15],1.2,.6,{rows:2,sill:false,edge:0}]],
      w:[[1.85,end,1.3,3.7,{rows:7,hood:true}],[7.45,end,1.2,2.1,high],[.35,end,1.1,.6,{rows:2,sill:false,edge:0}]],
      e:[[1.85,end,1.3,3.7,{rows:7,hood:true}],[7.45,end,1.2,2.1,high],[.35,end,1.1,.6,{rows:2,sill:false,edge:0}]]}})
    // The middle of the garden front stands out a little, with four fluted pilasters.
    const g=t.sides(-5.4,N-.45,5.4,N+.3),open=t.rows(g.n,[[1.5,mid,1.4,4,{rows:7,sill:false}],[7.45,mid,1.2,2.1,high]]);k.solid(box(-5.4,N-.45,5.4,N+.1),-1,E,{openings:open,top:['#aeb6ba',CLOTH]});t.cornice(g.n,E,'bold');t.belt(g.n,[[1.25,.22,.1],[10.5,.22,.1]])
    const flutes=(f,u)=>loose(STONE,PLAIN,()=>{block(f,u-.55,u+.55,1.3,2.5,.34);block(f,u-.42,u+.42,2.5,9.7,.2);for(let i=0;i<4;i++)block(f,u-.36+i*.2,u-.24+i*.2,2.8,9.6,.27);block(f,u-.6,u+.6,9.7,10.4,.36,-.1,.24)})
    for(const u of [-4.4,-1.45,1.45,4.4])flutes(g.n,g.n.c(u))
    for(const [f,c] of [[g.n,u=>g.n.c(u)],[main.s,u=>main.s.c(u)]])for(const u of mid)loose(STONE,PLAIN,()=>{block(f,c(u)-.75,c(u)+.75,6.05,6.95,.07);block(f,c(u)-.85,c(u)+.85,7.05,7.25,.18);for(let i=0;i<5;i++){const [x,y,z]=spot(f,c(u)-.5+i*.25,.1,6.5+(i%2?.12:-.1));k.cone(x,z,.13,.05,y-.12,y+.16,6)}})
    // Portico: four free columns under their own piece of the entablature.
    const p=t.sides(-5.4,S,5.4,S+1.7);k.solid(box(-5.4,S-.1,5.4,S+1.7),10.45,E,{top:['#aeb6ba',CLOTH]});for(const f of [p.s,p.w,p.e])t.cornice(f,E,'bold')
    k.using({ink:STONE,kind:PLAIN},()=>{for(const u of [-4.4,-1.45,1.45,4.4]){k.solid(box(u-.62,S+.4,u+.62,S+1.65),1.3,2.5);const [x,z]=P(u,S+1);k.cone(x,z,.62,.5,2.5,2.8,18);k.cone(x,z,.48,.4,2.8,9.75,20);loose(STONE,PLAIN,()=>{for(let i=0;i<16;i++){const a=i/16*6.2832;k.beam([x+Math.sin(a)*.47,2.9,z-Math.cos(a)*.47],[x+Math.sin(a)*.4,9.7,z-Math.cos(a)*.4],.07,.07)}});k.cone(x,z,.42,.6,9.75,10.2,12);k.solid(box(u-.62,S+.4,u+.62,S+1.62),10.2,10.46);loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const f=F(u-.7,S+1.55,u+.7,S+1.55);t.arch(f,.7+s*.5,10,10,.1,.12,.12,8,0,360)}})}})
    // The balustrade hides a low roof of zinc.
    const rail=(f,a,b)=>{loose(GREY,PLAIN,()=>{const n=Math.round((b-a)/3.4),e=(b-a)/n;for(let i=0;i<=n;i++){const u=a+i*e;block(f,Math.max(a,u-.55),Math.min(b,u+.55),E,E+1.15,.05,-.45)}});t.balustrade(f,a,b,E,{h:1.05,out:-.2,step:.33,every:3.4,ink:GREY})}
    for(const f of [main.w,main.e,main.n])rail(f,.2,f.long-.2);rail(main.s,.2,7.3);rail(main.s,main.s.long-7.3,main.s.long-.2);rail(p.s,.1,p.s.long-.1)
    t.hip([P(A-.9,N+.9),P(A-.9,S-.9),P(-A+.9,S-.9),P(-A+.9,N+.9)].reverse(),P(-6.8,.1),P(6.8,.1),E+.1,14.1,{over:0,ink:'#b9c3c9',kind:PLAIN,ridge:'#a7b1b7'});for(const [u,v,l] of [[8.5,-.2,1.5],[9.4,5.3,1.7],[-3.6,6.5,.9],[.6,.4,1]])t.flue(u,v,l,.7,E,14.6,{ink:'#d8cfba',kind:ASHLAR})
  })
  k.using(story(['Steps','Freitreppen'],['Wide steps lead from the court to the columns. On the garden side two short flights meet on a small landing.','Eine breite Treppe führt vom Hof zu den Säulen. Zum Garten treffen sich zwei kurze Läufe auf einem kleinen Podest.']),()=>{
    k.using({ink:GREY,kind:ASHLAR},()=>{k.solid(box(-5.6,S,5.6,S+2),-.6,1.3);for(let i=0;i<8;i++)k.solid(box(-5-i*.06,S+2,5+i*.06,S+2+(i+1)*.36),-.5,1.3-i*.16);for(const s of [-1,1])k.solid(box(s<0?-6.2:5,S+1.6,s<0?-5:6.2,S+3.4),-.5,1.05)
      k.solid(box(-5.4,N-2,5.4,N-.4),-.6,1.3);k.solid(box(-1.6,N-3.3,1.6,N-1.9),-.6,1.4,{openings:[[P(0,N-3.3),-.45,'round',.75,1.6,.3,'door']]});for(const s of [-1,1])for(let i=0;i<7;i++)k.solid(box(s<0?-1.6-(i+1)*.36:1.6+i*.36,N-3.3,s<0?-1.6-i*.36:1.6+(i+1)*.36,N-1.9),-.6,1.3-(i+1)*.18)})
  })
  k.using(story(['Flower gardens','Blumengärten'],['Beds with clipped edges lie on both sides of the house. The gardens in the French manner were laid out again for the town.','Beete mit geschnittenen Rändern liegen zu beiden Seiten des Hauses. Die Gärten im französischen Stil wurden für die Stadt neu angelegt.']),()=>{
    const fan=(u,v,a,b,r,R)=>{const p=(d,q)=>[u+Math.cos(d/57.3)*q,v+Math.sin(d/57.3)*q];return [p(a,r),p((a+b)/2,r),p(b,r),p(b,R),...(b-a>60?[]:[]),p(a,R)]}
    for(const s of [-1,1])for(const v of [-10.6,9.6]){const u=s*33;t.lawn(area4(u-9.3,v-9.6,u+9.3,v+9.6),.06,'#ece5d6')
      const circle=Array.from({length:14},(_,i)=>[u+Math.cos(i/14*6.2832)*2.6,v+Math.sin(i/14*6.2832)*2.6]);t.lawn(circle,.13,'#8b7f63');t.hedge(circle,.02,{h:.4,w:.35});t.topiary(u,v,.1,2.4,.8)
      if(s<0)for(let q=0;q<4;q++){const bed=[[q*90-33,4.4],[q*90,4],[q*90+33,4.4],[q*90+41,10.6],[q*90-41,10.6]].map(([d,r])=>[Math.max(u-8.6,Math.min(u+8.6,u+Math.cos(d/57.3)*r)),Math.max(v-8.8,Math.min(v+8.8,v+Math.sin(d/57.3)*r))]);t.lawn(bed,.13,q%2?'#8d7d6a':'#7c8a5c');t.hedge(bed,.02,{h:.45,w:.45});const m=bed.reduce((a,c)=>[a[0]+c[0]/5,a[1]+c[1]/5],[0,0]);t.topiary(...m,.1,1.2,.5)}
      else for(const a of [-1,1])for(const b of [-1,1]){const bed=[[1,4],[4,1],[8.4,1],[8.4,8.6],[1,8.6]].map(([x,y])=>[u+a*x,v+b*y]);t.lawn(bed,.13,a*b>0?'#8d7d6a':'#7c8a5c');t.hedge(bed,.02,{h:.45,w:.45});t.topiary(u+a*5,v+b*5.2,.1,1.4,.55)}
    }
    for(const s of [-1,1])for(let i=0;i<6;i++)t.topiary(s*9,26+i*6.5,0,4.2,1.5)
    loose('#9aa9b0',PLAIN,()=>{for(const s of [-1,1])k.solid(box(s*8.4-.6,11.2,s*8.4+.6,12.4),0,1.1)});for(const s of [-1,1])for(const [y,r] of [[1.1,.5],[1.8,.75],[2.5,.6],[3.1,.4]])t.topiary(s*8.4,11.8,y,.7,r)
  })
}

export const castle=surveyed({
  id:'pignerolle',name:['Château de Pignerolle','Schloss Pignerolle'],place:['Saint-Barthélemy-d’Anjou, France','Saint-Barthélemy-d’Anjou, Frankreich'],spot:[-0.4737,47.4699],zero:42.4,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>clearOf([...BARE,ring(area4(-24,-26,24,64)),ring(area4(-44,-22,-22,21)),ring(area4(22,-22,44,21))])(x,z),
  look:{loose:true,wall:['#e4dac6',6],trim:'#d9cfba',windows:{wide:1,high:1.6,every:4.5,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the house and its heights. The two long fronts are drawn by hand after photographs taken straight before them, window by window. The short sides follow a picture from the corner. The reliefs are simplified, the flower beds follow the aerial picture, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Hauses und seine Höhen. Die beiden langen Fronten sind von Hand nach Fotografien gezeichnet, die gerade von vorn aufgenommen sind, Fenster für Fenster. Die Schmalseiten folgen einem Bild von der Ecke her. Die Reliefs sind vereinfacht, die Beete folgen dem Luftbild, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The restored house in its public park.','Das restaurierte Haus in seinem öffentlichen Park.']]],
  mini:{view:[[1,5,6],bear(205),30,75],foot:-2},home:[[1,5,7],bear(208),13,56],cover:[[1,5,7],bear(208),13,50],
  sights:[[['Court front','Hoffront'],[1,6,6],bear(180),5,40],[['Garden front','Gartenfront'],[1,6,6],bear(0),6,40],[['Columns','Säulen'],[-3,6,8],bear(215),8,22],[['Flower gardens','Blumengärten'],[4,2,8],bear(110),30,95],[['From above','Von oben'],[1,2,6],bear(200),45,110]],
  story:[['Marcel Avril de Pignerolle, equerry to the king and director of the riding academy of Angers, had the house built in 1776. The architect Michel Bardoul de la Bigottière took the Petit Trianon at Versailles as his model.','Marcel Avril de Pignerolle, Stallmeister des Königs und Leiter der Reitakademie von Angers, ließ das Haus 1776 bauen. Der Architekt Michel Bardoul de la Bigottière nahm das Petit Trianon in Versailles zum Vorbild.'],
    ['In September 1939 Pignerolle received the Polish leadership after the German attack on Poland; the exiled government had its seat in and near Angers until June 1940. In 1943 the German navy took the house for a communications centre and had eleven bunkers built in the park.','Im September 1939 nahm Pignerolle nach dem deutschen Überfall auf Polen die polnische Führung auf; die Exilregierung hatte bis Juni 1940 ihren Sitz in und bei Angers. 1943 beschlagnahmte die deutsche Marine das Haus für eine Nachrichtenzentrale und ließ elf Bunker im Park bauen.'],
    ['The towns around Angers bought the estate in 1971 and restored it. Its park of about 80 hectares is open to everyone.','Der Gemeindeverband von Angers kaufte das Gut 1971 und ließ es restaurieren. Der Park von rund 80 Hektar steht allen offen.']],
  sources:[['frenchchateau.net: Château de Pignerolle','https://frenchchateau.net/chateaux-of-pays-de-la-loire/chateau-de-pignerolle.html'],['Destination Angers: Parc de Pignerolle','https://www.destination-angers.com/en/offers/parc-de-pignerolle-saint-barthelemy-danjou-en-2172196/']]
})
