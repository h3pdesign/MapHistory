import {inValley} from './valley.js'
import town from './towns/godesburg.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,CLOTH,GLASS,grow,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Godesburg above Bad Godesberg. No open survey was at hand: outlines come from the map, the keep has the 32 metres of the city's records, all else is read off photographs from the town, the Rhine and the air.
const STONE='#9a8772',DARKER='#6f6355',PALE='#b8a68c',GREY='#8f8c86',COURT=41.5,KEEP=[16.6,-4.7]
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:DARKER,roof:'#4b4f55',metal:'#3e4247'}),{loose}=m,R=roofer(k,m,{ink:'#4b4f55',edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:PALE,shade:'#4a4138',lead:'#777468',ground})
  const slit=(a,b)=>({n:1,w:a,h:b,gap:.1,kind:'slit',over:false,sill:false,deep:0,frame:[DARKER,.07],bars:null}),glass=(f,u0,u1,y0,y1,step=1.6)=>{loose('#8fa3ab',GLASS,()=>S.lump(f,u0,u1,y0,y1,.02,-.1));loose('#4a4e52',PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/step));for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;S.lump(f,u-.05,u+.05,y0,y1,.07,-.12)}S.lump(f,u0,u1,y1-.1,y1,.07,-.12)})}
  const rail=(path,y)=>loose('#4a4e52',PLAIN,()=>{for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=Math.max(1,Math.round(f.long/1.5));for(const t of [.35,.7,1.05])k.beam(P(path[i-1],y+t),P(path[i],y+t),.045);for(let j=0;j<=n;j++)k.beam(P(f.at(f.long*j/n),y),P(f.at(f.long*j/n),y+1.05),.06)}})
  const bush=(x,z,r,h,ink)=>loose(ink,LEAVES,()=>{const y=ground(x,z)-.3;k.cone(x,z,r*.8,r,y,y+h*.45,8);k.cone(x,z,r,r*.3,y+h*.45,y+h,8)})

  k.using(story(['Keep','Bergfried'],['The round keep was built around 1244 with five floors and raised to 32 metres between 1340 and 1350. The ring of black corbels shows where the older tower ended. It outlived the blast of 1583 and can be climbed in summer.','Der runde Bergfried entstand um 1244 mit fünf Geschossen und wurde zwischen 1340 und 1350 auf 32 Meter erhöht. Der Kranz schwarzer Kragsteine zeigt, wo der ältere Turm endete. Er überstand die Sprengung von 1583 und kann im Sommer bestiegen werden.']),()=>{
    const [x,z]=KEEP,y=COURT,top=y+32,at=(b,r)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r],r=h=>h<19?5.45-h*.021:4.82
    k.using({ink:'#6a6057'},()=>k.cone(x,z,5.85,5.6,y-6,y+1.7,32));loose('#4f4a45',PLAIN,()=>k.cone(x,z,5.62,5.5,y+1.6,y+1.9,32));k.cone(x,z,r(0),r(18.9),y,y+19.1,32);k.cone(x,z,4.82,4.78,y+19,top,32)
    // The old walk of the guards: long black stones stand out of the wall.
    loose('#8a7c6a',PLAIN,()=>k.cone(x,z,5.25,5.2,y+18.9,y+19.15,32));loose('#3f3b38',PLAIN,()=>{for(let i=0;i<30;i++){const b=i*12+4,a=at(b,4.8),o=at(b,i%7===3?5.4:5.95);k.beam(P(a,y+19.35),P(o,y+19.35),.28,.3);if(i%3===0){const c=at(b,5.45);k.beam(P(a,y+18.75),P(c,y+18.8),.24,.26)}}})
    // Small arches run under the breastwork.
    const ring=arc(x,z,4.8,0,360,32).reverse();for(let i=0;i<32;i++){const f=face(ring[i],ring[(i+1)%32]);S.row(f,0,f.long,top-.75,{every:.95,out:.14,ink:'#8a7865'})}loose('#55504a',PLAIN,()=>k.band(arc(x,z,4.8,0,360,32),0,1e3,-.1,.2,top-.12,top+.08));loose('#7a7469',PLAIN,()=>k.lid(arc(x,z,4.6,0,360,32),top-.8))
    loose('#3f3b38',PLAIN,()=>{for(let i=0;i<16;i++)if(i%5)k.beam(P(at(i*22.5+8,4.7),top-2.4),P(at(i*22.5+8,5.3),top-2.4),.2,.2)})
    const g=b=>{const o=at(b,5.02),d=[Math.cos(b/57.2958),Math.sin(b/57.2958)],f=face([o[0]-d[0],o[1]-d[1]],[o[0]+d[0],o[1]+d[1]]),e=f.at(1,1);return Math.hypot(e[0]-x,e[1]-z)>5.02?f:face(f.at(2),f.at(0))}
    for(const [b,h,w,t,o] of [[75,28,.55,.85,-.2],[20,28,.55,.85,-.2],[200,28.2,.55,.85,-.2],[255,28,.55,.85,-.2],[75,24,.6,.95,-.2],[25,23.6,.6,.95,-.2],[205,23.8,.75,1,-.2],[262,23.4,.6,.9,-.2],[80,20.4,.35,1.2,-.2],[30,20.6,.35,1.2,-.2],[215,20.2,.35,1.3,-.2],[270,20.4,.35,1.3,-.2],[70,15,.35,1.3,.12],[215,14.6,.35,1.3,.12],[260,13.2,.4,1.4,.12],[70,11.4,.4,1.3,.2],[250,9.6,.4,1.3,.22],[180,7.6,.4,1.3,.25],[75,6.6,.35,1.1,.28]])m.dress(g(b).part(0,2,o+.02),[[y+h,[1],slit(w,t)]])
    // The door lies high above the court, a second one was broken through below.
    m.dress(g(265).part(0,2,.28),[[y+6.2,[1],{...slit(.95,1.9),kind:'round',frame:[PALE,.16]}]]);S.door(g(120).part(0,2,.62),1,y,.65,2.3,{ink:'#4b3427',edge:PALE})
    loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.08,.05,top-.8,top+6.6,6));const q=(u,v)=>[x+.06+u,top+6.4-v,z+u*.35];for(const [ink,a,b] of [['#c0382f',0,1.1],['#e8b93a',1.1,2.2]])loose(ink,CLOTH,()=>{const s=[q(0,b),q(3.2,b+.25),q(3.2,a+.25),q(0,a)];k.polygon(s);k.polygon([...s].reverse())})
    p.person(...at(150,3.9),150,{y:top-.78,coat:'#8a5a4a'});p.person(...at(110,3.9),110,{y:top-.78,coat:'#4f6a86'})
  })
  const YARD=turned([[-9,10.4],[-5.4,12.3],[0,14.1],[3.5,13.1],[16.3,14.1],[26.5,15],[29.7,-2.5],[29.6,-12.4],[6.2,-17.9],[1.6,-10.9],[-3.7,1],[-8.3,1.1],[-11,5]])
  k.using(story(['Court and southern wall','Hof und südliche Mauer'],['Troops of Bavaria dug a tunnel under the walls in December 1583 and blew up the castle with 1,500 pounds of powder. What you see of the inner castle are the pieces that stayed upright.','Bayerische Truppen trieben im Dezember 1583 einen Stollen unter die Mauern und sprengten die Burg mit 1.500 Pfund Pulver. Von der inneren Burg stehen nur noch die Stücke, die dabei aufrecht blieben.']),()=>{
    S.yard(YARD,28,COURT,'#b9ab95');const y=COURT;S.ruin([[-10.8,5.4,y+1.4],[-9,10.4,y+4.4],[-7.6,11.4,y+5.4]],{thick:1.3,rough:.5,sunk:3});S.ruin([[-7.6,11.4,y+5.4],[-5,12.5,y+5.8],[-2.2,13.6,y+5],[0,14.3,y+4]],{thick:1.5,rough:.7,sunk:3,holes:[[0,1.5,y+.2,1.4,2.4,true]]});S.ruin([[0,14.3,y+1],[3.5,13.1,y+1.1],[10,13.8,y+1]],{thick:1,rough:.2,sunk:4});S.ruin([[10,13.8,y+1.2],[13,14,y+3.8],[16.3,14.3,y+6.6],[18.4,14.6,y+6.9],[20.6,14.8,y+4.2],[23,15,y+2.6],[26.5,15.4,y+2.2]],{thick:1.3,rough:.7,sunk:4,holes:[[2,1.2,y+3.4,.8,1.2]]})
    for(const [x,z] of [[4,4],[7,8.4],[1,8.8],[20,7.6]]){loose('#7a5a42',WOOD,()=>{const q=(a,b,h)=>k.solid(turned([[x-a,z+b-.18],[x+a,z+b-.18],[x+a,z+b+.18],[x-a,z+b+.18]]),y+h,y+h+.07);q(.9,0,.72);q(.9,.18,.72);q(.9,-.75,.42);q(.9,.75,.42)})}
    for(const [x,z] of [[10.4,.6],[9.8,-6.4],[17,3.4]])loose('#b0623f',PLAIN,()=>k.cone(x,z,.34,.45,y,y+.7,9));for(const [x,z] of [[10.4,.6],[9.8,-6.4],[17,3.4]])loose('#4a6a30',LEAVES,()=>{k.cone(x,z,.4,.6,y+.7,y+1.2,8);k.cone(x,z,.6,.2,y+1.2,y+1.6,8)})
    p.person(5.4,5.4,100,{y,coat:'#5b6b50'});p.person(12.4,9.4,200,{y,coat:'#7d4a4a'})
  })
  k.using(story(['Hall and stair tower','Palas und Treppenturm'],['The northern outer wall of the hall and a tall piece of its stair tower still stand. Gottfried Böhm set a restaurant of bare concrete, glass and slate between the old walls from 1959 to 1961.','Die nördliche Außenwand des Palas und ein hohes Stück seines Treppenturms stehen noch. Gottfried Böhm setzte 1959 bis 1961 ein Restaurant aus Sichtbeton, Glas und Schiefer zwischen die alten Mauern.']),()=>{
    const y=COURT,A=[8.9,-30.1],B=[22,-28.9],C=[26.4,-27.8],D=[35.3,-25.4],E=[38.3,-22],F=[51.9,-21.1],G=[51.2,-12.4],H=[29.6,-12.4],I=[6.2,-17.9]
    // The long stone wall in the north with its broken head, windows of the restaurant below.
    S.ruin([[...D,y+6.2],[...C,y+5.6],[...B,y+6]],{thick:1.3,rough:.7,sunk:4,holes:[[0,3,y+1.6,1.3,1.7],[0,6.4,y+1.6,1.3,1.7]]});S.ruin([[...B,y+6],[15,-29.5,y+5.2],[...A,y+6.4]],{thick:1.3,rough:.7,sunk:4,holes:[[0,2.4,y+1.6,1.3,1.7],[0,5,y+1.6,1.3,1.7],[1,2.6,y+1.4,1.5,2]]});S.ruin([[...A,y+6.2],[7.6,-24,y+5],[...I,y+4.4]],{thick:1.2,rough:.7,sunk:4});S.ruin([[...I,y+4.8],[14,-16.1,y+4.2],[21,-14.4,y+5],[...H,y+5.2]],{thick:1,rough:.6,sunk:1,holes:[[0,4,y+.9,2,2.2],[1,3.6,y+.9,2,2.2],[2,4,y,2.4,2.8]]})
    // Slate roof falling from the court wall towards the north.
    const q=(u,v)=>[6.2+23.4*u+(2.7+3*u)*v,-17.9+5.5*u-(12.2-.8*u)*v];k.using({ink:'#4b4f55',kind:SLATE},()=>R.up([P(q(.02,.05),y+4.7),P(q(1,.05),y+4.9),P(q(1,.93),y+3.7),P(q(.02,.93),y+3.6)]))
    // The stair tower, the tallest piece, and lower teeth beside it.
    S.ruin([[...E,y+4.2],[40,-22.2,y+9.4],[42.6,-22,y+10.2],[44.2,-21.8,y+9]],{thick:1.5,rough:.6,sunk:5,holes:[[1,1.3,y+5.6,.9,1.4]]});S.ruin([[44.2,-21.8,y+8.4],[44.8,-18.6,y+6.6],[45.2,-17.4,y+4]],{thick:1.3,rough:.7,sunk:5});S.ruin([[44.2,-21.8,y+4],[46.4,-21.6,y+3.2],[48,-21.4,y+5],[50.2,-21.2,y+5.8],[...F,y+3.4]],{thick:1.3,rough:.8,sunk:5});S.ruin([[...F,y+3.6],[51.6,-17,y+5.2],[...G,y+3]],{thick:1.3,rough:.8,sunk:5});S.ruin([[...E,y+4],[...D,y+5.4]],{thick:1.3,rough:.6,sunk:4})
    const f=turned([H,G,[51.4,-15.6],[45,-17.4],[36.4,-21],[30,-20]]);k.using({ink:GREY,kind:PLASTER},()=>k.solid(f,y-6,y+3.1));loose('#6e6a64',PLAIN,()=>k.solid(grow(f,.25),y+3.1,y+3.45))
  })
  k.using(story(['Terrace','Terrasse'],['A thin concrete slab reaches out over the slope. From here one looks across the Rhine to the Drachenfels and the Siebengebirge.','Eine dünne Betonplatte ragt über den Hang hinaus. Von hier schaut man über den Rhein zum Drachenfels und zum Siebengebirge.']),()=>{
    const y=COURT,q=turned([[29.7,-2.5],[29.6,-12.4],[51.2,-12.4],[46,.7],[34.5,15],[26.5,15.4]]),low=turned([[29.7,-3],[30,-12],[47,-11.4],[42.6,-1],[33,11.4],[27.6,13]]);k.using({ink:GREY,kind:PLASTER},()=>k.solid(low,28,y-.4));k.using({ink:'#a29e96',kind:PLASTER},()=>k.solid(q,y+2.7,y+3.25));loose('#93705f',PAVING,()=>k.lid(q,y+3.29))
    for(const [a,b] of [[[47,-11.4],[42.6,-1]],[[42.6,-1],[33,11.4]],[[29.7,-3],[27.6,13]]]){const e=face(a,b),f=(e.at(1,1)[0]-37)**2+(e.at(1,1)[1])**2>(e.at(1,-1)[0]-37)**2+(e.at(1,-1)[1])**2?e:face(b,a);glass(f,.2,f.long-.2,y-.4,y+2.7)}loose(GREY,PLAIN,()=>{for(const [x,z] of [[48.6,-8],[44.4,.4],[39.4,7],[34.6,13]])k.cone(x,z,.22,.22,y-9,y+2.7,10)})
    rail([[51,-12.2],[45.9,.6],[34.4,14.8],[26.8,15.2]],y+3.25);loose('#c6c2b8',PLAIN,()=>k.cone(34.6,5.2,1.9,1.7,y+3.25,y+3.7,18));loose('#8fa3ab',GLASS,()=>k.lid(arc(34.6,5.2,1.65,0,360,18),y+3.72))
    for(const [x,z] of [[33,-7],[37,-4.6],[41,-7.4],[40.6,-1.6],[31.8,.4],[31,10]]){loose('#7a4a34',WOOD,()=>{k.solid(turned([[x-.5,z-.4],[x+.5,z-.4],[x+.5,z+.4],[x-.5,z+.4]]),y+4,y+4.06);for(const o of [-.9,.9])k.solid(turned([[x+o-.22,z-.22],[x+o+.22,z-.22],[x+o+.22,z+.22],[x+o-.22,z+.22]]),y+3.7,y+3.76)})}p.person(43,-3.2,110,{y:y+3.3,coat:'#4f6a86'});p.person(44,-4,110,{y:y+3.3,coat:'#8a5a4a'})
  })
  k.using(story(['Western house','Westliches Haus'],['Rooms of the 1960s hide behind the old western wall. Their slate roof is folded like the bellows of an accordion.','Hinter der alten westlichen Mauer verbergen sich Räume der 1960er Jahre. Ihr Schieferdach ist gefaltet wie ein Akkordeon.']),()=>{
    const y=COURT,W=[[-8.3,1.1],[-10.6,-3.2],[-11.1,-5.8],[-11.2,-9.1],[-9.2,-12],[-7.5,-17],[-2.2,-25]],O=[[-3.7,1],[-.6,-5],[.6,-8.6],[1.6,-10.9],[3.6,-13],[4.6,-15.4],[1.9,-21.6]],q=turned([...W,...[...O].reverse()]);k.using({ink:GREY,kind:PLASTER},()=>k.solid(q,28,y+2.8))
    S.ruin([[W[0][0]-.3,W[0][1],y+3.4],[...W[1],y+4.2],[...W[3],y+3.8],[...W[4],y+3.4]],{thick:1,rough:.5,sunk:3,ink:STONE,holes:[[1,2.6,y+.6,1,1.5],[0,2,y+.6,1,1.5]]});S.ruin([[...W[4],y+3.4],[...W[5],y+3.2],[...W[6],y+4.2]],{thick:1,rough:.5,sunk:3,holes:[[0,2.6,y+.6,1,1.5],[1,3,y+.6,1,1.5],[1,6,y+.6,1,1.5]]})
    k.using({ink:'#4b4f55',kind:SLATE},()=>{const n=8,at=(l,t)=>{const s=t*(l.length-1),i=Math.min(l.length-2,Math.floor(s)),a=l[i],b=l[i+1],g=s-i;return [a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g]};for(let i=0;i<n;i++){const a=i/n,b=(i+.5)/n,c=(i+1)/n;R.up([P(at(W,a),y+2.8),P(at(O,a),y+2.8),P(at(O,b),y+4.1),P(at(W,b),y+4.1)]);R.up([P(at(W,b),y+4.1),P(at(O,b),y+4.1),P(at(O,c),y+2.8),P(at(W,c),y+2.8)]);for(const l of [W,O])for(const r of [1,0]){const t=[P(at(l,a),y+2.78),P(at(l,c),y+2.78),P(at(l,b),y+4.05)];k.polygon(r?t:t.reverse())}}})
    for(let i=0;i<3;i++){const a=O[i],b=O[i+1],f=face(a,b),o=f.at(f.long/2,1);const g=Math.hypot(o[0]-16,o[1]+4)<Math.hypot(f.at(f.long/2,-1)[0]-16,f.at(f.long/2,-1)[1]+4)?f:face(b,a);glass(g,.15,g.long-.15,y,y+2.5,1.2)}
  })
  k.using(story(['Lift tower','Aufzugsturm'],['A lift in a plain concrete tube has made the castle free of steps since 2003. A footbridge leads from it through an old opening into the court.','Ein Aufzug in einer schlichten Betonröhre macht die Burg seit 2003 ohne Stufen zugänglich. Ein Steg führt von dort durch eine alte Öffnung in den Hof.']),()=>{
    const y=COURT,[x,z]=[-11.3,15.6];k.using({ink:'#a7a49d',kind:PLASTER},()=>{k.cone(x,z,1.75,1.75,24,y+4.6,20)});loose('#8a8781',PLAIN,()=>{k.lid(arc(x,z,1.75,0,360,20),y+4.62);for(let i=0;i<5;i++)k.cone(x,z,1.77,1.77,y-9+i*3,y-8.95+i*3,20)});const f=face([-10,14.6],[-6.9,12.4]);loose('#55504a',PLAIN,()=>S.lump(f,-.4,f.long+.3,y-.25,y+.02,.65,-.65));for(const o of [.62,-.62])rail([f.at(-.2,o),f.at(f.long,o)],y)
  })
  k.using(story(['Lower ring wall','Untere Ringmauer'],['The wall of the lower ward runs down to the chapel of Saint Michael. It was added between 1340 and 1350.','Die Mauer der Vorburg läuft zur Michaelskapelle hinab. Sie kam zwischen 1340 und 1350 hinzu.']),()=>{
    const w=[[-15,-38],[-21,-24],[-21.5,-12],[-19.3,-2.3],[-17.7,1.5],[-14.5,8],[-12,18],[-4,22.6],[8,23.6],[20,23.4],[32,22],[42,14],[52,2],[57,-12],[56,-24],[44,-32],[30,-37],[12,-39],[0,-37]];for(const [a,b,h] of [[0,7,1.5],[7,13,1.2],[14,19,1.8]])S.ruin(w.slice(a,b).map(([x,z],i)=>[x,z,ground(x,z)+h+(i%2)*.5]),{thick:.9,rough:.5,sunk:4})
  })
  const inks=['#5f7a3c','#4f6d34','#6d8443','#58743a'];for(let i=0;i<130;i++){const a=i*2.4,d=33+(i*7.7)%22,x=16+Math.sin(a)*d*1.12,z=-7+Math.cos(a)*d*.86;if(x<-17&&z>-42&&z<20)continue;if(i%3)p.tree(x,z,{kind:'crown',h:6+(i*1.7)%4.4,ink:inks[i%4]});else bush(x,z,1.6+(i%4)*.3,2.2+(i%5)*.4,inks[i%4])}
  for(const [x,z,h,ink] of [[8.6,5.6,8,'#a08a3f'],[22.6,2.4,8.5,'#5f7a3c']])loose(ink,LEAVES,()=>{const y=COURT;k.cone(x,z,1.4,2.7,y+3,y+5,9);k.cone(x,z,2.7,2.2,y+5,y+h-1.6,9);k.cone(x,z,2.2,.3,y+h-1.6,y+h,9)});loose('#5d4c3c',WOOD,()=>{for(const [x,z] of [[8.6,5.6],[22.6,2.4]])k.cone(x,z,.28,.2,COURT,COURT+3.6,7)})
  for(const [x,z] of [[-26,-24],[-29,-18],[-31,-6]])p.tree(x,z,{kind:'crown',h:6,ink:'#6d8443'})
}
const mix=(a,b,t)=>a+(b-a)*t
export const castle=inValley(town,{},{
  id:'godesburg',name:['Godesburg','Godesburg'],place:['Bonn, Germany','Bonn, Deutschland'],spot:[7.1505,50.6851],zero:80,office:'ie',park:60,reach:120,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  // The satellite has smoothed the cone: its top is set to the height of the court, the wards around it a few metres lower.
  level:[[turned([[-8,8],[0,12.5],[16,12.6],[25,13.4],[28,8],[44,-6],[49,-14],[49,-19],[36,-22.5],[22,-27],[10,-28],[-2,-22],[-7,-14],[-9,-6]]),COURT-1.2],[arc(17,-7,46,0,360,40),(x,z,n)=>{const d=Math.hypot((x-17)/1.12,(z+7)/.9),t=Math.max(0,Math.min(1,(d-32)/9)),s=t*t*(3-2*t);return mix(Math.max(n,36.4-Math.max(0,d-24)*.12),n,s)}]],
  clear:(x,z)=>Math.hypot((x-17)/1.12,(z+7)/.9)<54||x>-46&&x<0&&z>-50&&z<24,mini:{view:[[18,56,-6],150,12,135],foot:36.5},
  soil:{uGrass:'#667a3e',uDry:'#8a7d58',uSoil:'#87735c',uRock:'#75695c',uTree:'#4a6033',uPath:'#a89d88',uWater:'#4f6558'},
  look:{wall:[STONE,RUBBLE]},more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p)),
  about:['The outlines come from the map of today. The keep is 32 metres high, as recorded, and its ring of corbels and all other heights are read off photographs from the town, the Rhine and the air, to about one metre. No open survey of the castle was at hand: the height of the hilltop and the lower walls are estimated.','Die Umrisse stammen aus der heutigen Karte. Der Bergfried ist wie überliefert 32 Meter hoch, sein Kranz aus Kragsteinen und alle übrigen Höhen sind von Fotografien aus der Stadt, vom Rhein und aus der Luft abgelesen, auf etwa einen Meter. Eine offene Vermessung der Burg war nicht verfügbar: Die Höhe der Bergkuppe und die unteren Mauern sind geschätzt.'],
  stages:[[2025,['Today','Heute'],['The keep, broken walls and a restaurant of the 1960s.','Der Bergfried, Mauerreste und ein Restaurant der 1960er Jahre.']]],
  home:[[18,52,-4],152,7,112],
  sights:[[['Keep from the court','Bergfried vom Hof'],[15,56,-4],222,-14,34],[['Restaurant and stair tower','Restaurant und Treppenturm'],[36,46,-14],62,14,58],[['Terrace','Terrasse'],[36,45,2],140,14,46],[['Lift tower and western wall','Aufzug und Westmauer'],[-6,43,8],228,-2,40],[['From above','Von oben'],[18,44,-6],250,52,115]],
  story:[
    ['Romans kept a lookout on this old volcano in the third and fourth centuries. On 15 October 1210 archbishop Dietrich of Hengebach laid the first stone of a castle for Cologne.','Römer unterhielten im 3. und 4. Jahrhundert einen Ausguck auf dem alten Vulkan. Am 15. Oktober 1210 legte Erzbischof Dietrich von Hengebach den Grundstein für eine Burg der Kölner Kirche.'],
    ['In the Cologne War the archbishop had turned Protestant and lost his office. The troops of his successor blew the castle up in 1583.','Im Kölner Krieg war der Erzbischof protestantisch geworden und hatte sein Amt verloren. Die Truppen seines Nachfolgers sprengten die Burg 1583.'],
    ['Emperor William II gave the ruin to the town of Godesberg in 1891. The keep was restored from 2012 to 2014.','Kaiser Wilhelm II. schenkte die Ruine 1891 der Gemeinde Godesberg. Der Bergfried wurde 2012 bis 2014 instand gesetzt.']],
  sources:[['KuLaDig: Godesburg','https://www.kuladig.de/Objektansicht/Drucken/KLD-310624'],['Burgenwelt: Godesburg','https://www.burgenwelt.org/deutschland/godesburg/Burgenwelt-Godesburg-Deutschland.pdf']]
})
