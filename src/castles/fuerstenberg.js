import {surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,CLOTH,DARK,grow,LEAVES,PLAIN,PLASTER,rect,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'
import {chance} from './ruin.js'

// The ruin of Fürstenberg above Rheindiebach. The survey knows only the plain keep: all is drawn by hand on the measured heights, after photographs from every side and from the air.
const STONE='#90877a',PALE='#a49785',PINK='#d9b9a0',TRIM='#c4a58c'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z],KEEP=[.1,-.5]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:'#4d535b',metal:'#3e4247'}),{block,loose}=m,R=roofer(k,m,{ink:'#4d535b',edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:TRIM,shade:'#4c443b',lead:'#777468',ground})
  const hole=(a=.5,b=.9,more)=>({n:1,w:a,h:b,gap:.1,kind:'round',over:false,sill:false,deep:0,frame:[PALE,.14],bars:null,...more}),dress=(f,list)=>m.dress(f.part(0,f.long,.05),list)
  /** Patches of old plaster with torn edges on a surface at(u, v) of nu by nv pieces; much(u, v) from 0 to 1 is their share. */
  const plaster=(at,nu,nv,much,seed=0)=>k.using({ink:PINK,kind:PLASTER},()=>{
    const blob=(i,j)=>.5+.27*chance(Math.floor(i/3),Math.floor(j/3),seed)+.23*chance(i,j,seed+1),q=(i,j)=>at((i+.38*chance(i,j,seed+2)*(i%nu?1:0))/nu,(j+.38*chance(i,j,seed+3)*(j%nv?1:0))/nv)
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)if(blob(i,j)<much((i+.5)/nu,(j+.5)/nv))k.polygon([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)])
  })
  const ivy=(x,z,r,y0,y1,ink='#5f7a3c')=>loose(ink,LEAVES,()=>{k.cone(x,z,r*.8,r,y0,y0+(y1-y0)*.45,8);k.cone(x,z,r,r*.25,y0+(y1-y0)*.45,y1,8)})

  k.using(story(['Keep','Bergfried'],['The round keep of 1219 tapers towards the top and is about 26 metres high. Much of its old plaster still clings to the slate stones. The door lay high above the court.','Der runde Bergfried von 1219 verjüngt sich nach oben und ist etwa 26 Meter hoch. An den Schiefersteinen haftet noch viel alter Putz. Die Tür lag hoch über dem Hof.']),()=>{
    const [x,z]=KEEP,r=y=>5.2-(y-54)*.024,ring=y=>arc(x,z,r(y),0,360,28);k.cone(x,z,r(51),r(78.4),51,78.4,28);R.crest(ring(78.4),78.35,{breast:.75,high:1,merlon:1.35,gap:.75,thick:.75,ink:null});loose('#77705f',PLAIN,()=>k.lid(grow(ring(78),-.1),78.45))
    plaster((u,v)=>{const a=-u*Math.PI*2,y=56+v*20.6,q=(r(y)+.035)/Math.cos(Math.PI/28);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]},56,34,(u,v)=>v<.05?.25:v>.93?.12:v>.8?.38:.62-.2*Math.abs(v-.4))
    const f=(b,y)=>{const a=b/57.2958,q=r(y),d=[Math.sin(a),-Math.cos(a)],c=[x+d[0]*q,z+d[1]*q];return face([c[0]+d[1],c[1]-d[0]],[c[0]-d[1],c[1]+d[0]])},g=(b,y)=>{const e=f(b,y),a=b/57.2958;return e.n[0]*Math.sin(a)-e.n[1]*Math.cos(a)>0?e:face(e.at(2),e.at(0))}
    dress(g(72,68.4),[[68.4,[1],hole(.8,1.9)]]);k.using({ink:PALE},()=>{for(const o of [.2,1.8])S.lump(g(72,67.6),o-.15,o+.15,67.5,67.9,.7,-.3)});for(const [b,y] of [[205,71],[330,63.5],[165,63],[265,73.2]])dress(g(b,y),[[y,[1],hole(.22,.9,{kind:'slit',frame:[STONE,.04]})]])
    for(const [a,b] of [[-1.6,1.4],[1.8,-1.6]]){loose('#d9d9d6',PLAIN,()=>k.cone(x+a,z+b,.06,.04,78.4,85.4,6));loose(a<0?'#4f7ec0':'#e8e4d6',CLOTH,()=>{const q=(u,v)=>[x+a+u,85.3-v,z+b+u*.35],s=[q(.04,0),q(1.3,.1),q(1.25,1),q(.04,.9)];k.polygon(s);k.polygon([...s].reverse())})}
    k.solid(rect({x:x+2.1,z:z-1.6,ux:1,uz:0,turn:0},1.6,2),78.3,80.3)
  })
  k.using(story(['Shield wall','Schildmauer'],['A wall up to three metres thick covers the castle against the hill. It rises towards its broken southern end.','Eine bis zu drei Meter dicke Mauer deckt die Burg gegen den Berg. Zu ihrem abgebrochenen südlichen Ende hin steigt sie an.']),()=>{
    S.ruin([[-9,-18.2,60.6],[-13,-18,62],[-14.9,-13,66]],{thick:1.7,rough:.4});S.ruin([[-14.9,-13,66.2],[-15.5,-5,66.2],[-15.4,0,67]],{thick:1.9,rough:.4});S.ruin([[-15.4,0,65.4],[-13.4,5,65.4],[-11.5,9,65.4],[-8.9,13.6,65.2]],{thick:3,rough:.3});S.ruin([[-15.3,0,67.4],[-13.3,5,69.4],[-12,8,72]],{thick:1.5,rough:.5,foot:65});S.ruin([[-12,8,71.4],[-11.6,8.8,69]],{thick:1.9,rough:.6,foot:65});S.ruin([[-11.5,9,67.6],[-9.8,12,66.8],[-8.9,13.6,65.2]],{thick:1.6,rough:.6,foot:64.6})
    S.ruin([[-8.9,13.6,62.5],[-8.4,14.6,59.4],[-4.2,22,57.4]],{thick:2.3,rough:.6});const L=face([-15.4,0],[-11.5,9]),I=face([-9.2,8],[-12.4,.8]);const a=face([-15.4,0],[-13.4,5]),b=face([-13.4,5],[-11.5,9]);plaster((u,v)=>{const d=u*(a.long+b.long);return P(d<a.long?a.at(d,.05):b.at(d-a.long,.05),54+v*11.2)},24,13,(u,v)=>u<.15||u>.88||v>.85?.32:.64,5);dress(L,[[60.2,[5.4],hole(.5,.8)]]);dress(I,[[58.6,[2],hole(1.1,1.4)],[62.4,[4.6],hole(.6,1.1)]])
    // Corbels and the brick arch of a lost chamber at the broken end.
    k.using({ink:PALE},()=>{for(const [o,y] of [[13.2,62],[13.9,59.8]]){const e=face([-8.9,13.6],[-6.2,12.2]);S.lump(e,.3,2.4,y,y+.5,.5,-.4)}});ivy(-12.8,-10.4,1.4,53,57);ivy(-11.4,-14.6,1.3,53,56.4)
    S.ruin([[-3.4,-12.4,61],[-3.1,-8.6,62],[-2.7,-5.4,61.4]],{thick:.9,rough:1.1,holes:[[0,2,55.4,1,1.8,true]]});S.ruin([[-9.4,-17.6,56],[-4.4,-16.6,55.4],[.4,-15.4,54.6],[5.6,-13,53.6]],{thick:.9,rough:.4})
  })
  k.using(story(['Half-round tower','Halbrunder Turm'],['This tower stands out from the shield wall towards the slope. Its upper floor juts out over a row of small arches.','Dieser Turm springt aus der Schildmauer gegen den Hang vor. Sein Obergeschoss kragt über einem Bogenfries aus.']),()=>{
    const c=[-16.9,-3.4],a=arc(...c,3.4,172,368,12).reverse(),b=arc(...c,3.72,172,368,12).reverse(),top=[66.6,68,69.4,70.2,69.6,69,69.4,70,69.3,68.4,69,68.4,67];k.using({ink:STONE},()=>k.solid(turned([...arc(...c,3.4,172,368,12),[-15,-.4],[-14.4,-6]]),49,65.1));loose('#857a6a',PLAIN,()=>k.lid(turned([...arc(...c,3.4,172,368,12),[-14.8,-.2],[-14.4,-6]]),66))
    S.ruin(b.map((q,i)=>[...q,top[i]]),{thick:.85,rough:.5,foot:65,sunk:0,holes:[[3,.95,66.3,.9,1.6,true],[7,.95,66.3,.9,1.6,true]]});for(let i=1;i<a.length;i++){const f=face(a[i-1],a[i]);S.row(f,0,f.long,65.1,{every:.98,out:.34})}
    dress(front(arc(...c,3.4,0,360,20),215),[[59.4,[.5],hole(.35,.7)]]);dress(front(arc(...c,3.4,0,360,20),285),[[57,[.5],hole(.35,.7)]]);const w=arc(...c,1.8,172,368,8).reverse();ivy(w[4][0],w[4][1],1.3,66,69.6,'#8a8a48')
  })
  k.using(story(['Hall','Palas'],['The dwelling of the lords stood here above the Rhine. Two narrow teeth of its walls have stayed upright since 1689.','Hier stand der Wohnbau der Burgherren über dem Rhein. Zwei schmale Zähne seiner Mauern stehen seit 1689 aufrecht.']),()=>{
    S.ruin([[14.2,4.7,60],[14.9,4.2,61.8],[16.2,3.3,60.8],[16.7,2.9,56.4]],{thick:1.5,rough:.6});S.ruin([[16.7,2.9,56],[18.8,1.7,55.4],[20.6,.7,56.2]],{thick:1.4,rough:.5,holes:[[1,1,52.2,1.2,1.3,true]]});S.ruin([[20.6,.7,57.4],[21.4,.2,61.6],[22.9,-.7,62.2],[22.8,-3.2,62],[22.2,-4.3,60.6]],{thick:1.45,rough:.4})
    S.ruin([[22.2,-4.3,57],[21.4,-5.8,55.6],[20,-8.2,52.6],[17.4,-12.2,52.2],[15.6,-13.2,51.6]],{thick:1.2,rough:.5});S.ruin([[15.6,-13.2,51.8],[11.4,-11.6,53.2],[7.4,-9.7,54.8]],{thick:1.1,rough:.4});S.ruin([[7.4,-9.7,54.8],[9,-6.4,54.9],[10.8,-3.2,54.4]],{thick:1,rough:.4})
    S.ruin([[16.1,8.4,56.2],[17.9,7.8,57.6],[16.6,4.8,57.2]],{thick:2,rough:.5});for(const [x,z,r,h] of [[12.4,-6,2,3.4],[16.4,-6.4,2.2,3],[13.6,-1.4,1.7,2.8],[18.8,-3,1.5,2.6]])ivy(x,z,r,ground(x,z)-.5,ground(x,z)+h,'#66803f');ivy(23.2,-2.4,1.3,45,50);ivy(18,8.4,1.2,46,50)
  })
  k.using(story(['Cellar walls','Kellermauern'],['Low walls below the keep mark the cellars and houses of the lower court.','Niedrige Mauern unter dem Bergfried zeigen Keller und Häuser des unteren Hofs.']),()=>{
    S.ruin([[-6.4,13,53.4],[-1.4,10.4,53.3],[.6,14.2,53.4],[4,12.6,53.3],[10,10.4,53.5],[11.8,14.6,53.2]],{thick:1,rough:.25});for(const [x,z,r] of [[3,15,1.2],[7.6,13.4,1.4],[11.4,15.6,1]])ivy(x,z,r,ground(x,z)-.4,ground(x,z)+2.6,'#6b8440')
  })
  k.using(story(['Ring wall','Ringmauer'],['The outer wall towards the Rhine and the valley is propped by stout buttresses. Stumps of merlons still stand along its walk, and pink plaster covers its middle.','Die äußere Mauer zu Rhein und Tal wird von kräftigen Pfeilern gestützt. Auf ihrem Wehrgang stehen noch Stümpfe von Zinnen, und in der Mitte haftet rosa Putz.']),()=>{
    const T=[[4.6,30.6],[11,26.6],[20.4,19.6],[29,11.6],[35.6,4.9]],f=face(T[2],T[3]),g=face(T[3],T[4]),h=face(T[1],T[2]);S.ruin(T.map(([x,z],i)=>[x,z,[46.2,47.6,48.6,48.8,49][i]]),{thick:1.1,rough:.3,holes:[[2,8.6,42.2,1,1.7,true]]});R.crest(turned([[20.4,19.6],[29,11.6],[35.6,4.9],[34.8,4.1],[28.2,10.8],[19.7,18.8]]),48.5,{breast:0,high:.62,merlon:.5,gap:1.1,thick:.5,ink:null})
    plaster((u,v)=>{const d=u*(f.long+g.long),q=d<f.long?f.at(d,.05):g.at(d-f.long,.05);return P(q,44+v*4.2)},34,8,(u,v)=>v>.8?.3:v<.25?.35:.9,9);plaster((u,v)=>P(h.at(u*h.long,.05),43+v*4),16,7,()=>.18,14)
    S.ruin([[35.6,4.9,49],[34,.8,48.8],[32.8,-2.2,48.4]],{thick:1.1,rough:.3});S.ruin([[32.6,-2.8,48.2],[31,-6.6,49.2],[28.6,-11.6,49.6]],{thick:1.1,rough:.35});S.ruin([[28.6,-11.6,49.8],[23.6,-11.8,50.2],[18.4,-11.7,50.6]],{thick:1,rough:.3})
    const prop=(w,u,wide,top,out)=>{const a=w.at(u-wide/2,-.1),b=w.at(u+wide/2,-.1),c=w.at(u-wide/2,out),d=w.at(u+wide/2,out),y=ground(...w.at(u,out))-1.6;k.using({ink:PALE,kind:RUBBLE},()=>{const e=w.at(u-wide/2,.45),i=w.at(u+wide/2,.45),t=top-.5;k.polygon([P(c,y),P(d,y),P(i,t),P(e,t)]);k.polygon([P(e,t),P(i,t),P(b,top),P(a,top)]);k.polygon([P(a,y),P(c,y),P(e,t),P(a,top)]);k.polygon([P(d,y),P(b,y),P(b,top),P(i,t)])})}
    prop(h,10.6,2.1,48.8,2.3);prop(h,1.6,2,47.6,2);prop(face(T[0],T[1]),1.2,3.2,46.8,2.2)
    // The low wall of the outer ward with its earth.
    R.rampart([[11.6,31.6,40.6],[16.4,28,41.9],[24.4,21.8,41.9],[31.6,13.4,41.4],[34.2,11.6,40]],ground,{ink:PALE,thick:.6,sunk:1.4})
    for(const [x,z,r,y] of [[33.4,9.6,1.4,40],[36.6,2,1.6,38],[34.8,-1.6,1.4,40],[27,16.4,1,41]])ivy(x,z,r,y,y+3.6,'#6b8440')
  })
  k.using(story(['Gate and bridge','Tor und Brücke'],['The way in led over a ditch in the west. Today a light footbridge rests on the tall old piers.','Der Zugang führte im Westen über einen Graben. Heute liegt ein leichter Steg auf den hohen alten Pfeilern.']),()=>{
    const a=[-23,43.4],b=[-7,27],f=face(a,b),h=u=>50.3-1.9*u/f.long,Y=u=>ground(...f.at(u));k.using({ink:PALE},()=>{for(const [u,w] of [[8,1.4],[13.6,1.5]]){S.lump(f,u-w/2,u+w/2,Y(u)-2,h(u)-.3,.9,-.9)}S.ruin([[-10.6,26.2,51.4],[-8.8,24.6,51.6]],{thick:1.3,rough:.4,foot:44});S.ruin([[-6,30.6,51.4],[-4,28.4,51.2]],{thick:1.5,rough:.5,foot:42})})
    loose('#8f8a80',WOOD,()=>{k.polygon([P(f.at(0,.75),h(0)),P(f.at(f.long,.75),h(f.long)),P(f.at(f.long,-.75),h(f.long)),P(f.at(0,-.75),h(0))]);for(const o of [-.75,.75])k.beam(P(f.at(0,o),h(0)-.2),P(f.at(f.long,o),h(f.long)-.2),.16,.34)});loose('#a7abac',PLAIN,()=>{for(const o of [-.78,.78]){for(const y of [.35,.7,1.05])k.beam(P(f.at(0,o),h(0)+y),P(f.at(f.long,o),h(f.long)+y),.05);for(let u=0;u<=f.long;u+=1.9)k.beam(P(f.at(u,o),h(u)),P(f.at(u,o),h(u)+1.05),.07)}})
    S.ruin([[-4.4,30.8,48.6],[-1.2,35.2,47.2]],{thick:1,rough:.5,holes:[[0,2.7,45.8,1,1.6,true]]});S.ruin([[-.4,33,46.8],[2.6,31.4,47.8]],{thick:1.2,rough:.5});S.ruin([[0,38.4,41.6],[5.2,46,38.4]],{thick:.7,rough:.4});S.ruin([[4.8,33.8,46],[8,37.6,42]],{thick:.8,rough:.5})
    ivy(-2,33.4,1.3,45,49.4);ivy(2.2,33.4,1.2,44,48,'#7b9444')
  })
  k.using(story(['Upper Zwinger','Oberer Zwinger'],['Outworks filled the ground before the shield wall. A small guard room with a doorway leans against it.','Vorwerke füllten das Gelände vor der Schildmauer. Eine kleine Wachstube mit Türöffnung lehnt an ihr.']),()=>{
    S.ruin([[-17.6,12.8,57.2],[-15.8,11.6,57.6],[-10.6,8.4,57.6]],{thick:.9,rough:.4,holes:[[1,3,52.4,1.2,2.4,false]]});S.ruin([[-24.4,6,57],[-17.6,12.8,56.8],[-8.6,24.2,51.6]],{thick:.9,rough:.5});S.ruin([[-13.6,-10.4,58.4],[-22.4,-17.6,58.4],[-31.8,-25.2,58.6],[-40.4,-14.4,64.4]],{thick:.9,rough:.6})
    for(const [x,z,h] of [[-21,1.6,4.6],[-23.4,-8,5],[-18.4,8.6,3.4],[-20,-14,5.4],[-12.4,15.6,3.4],[-15,19.4,5],[-20,27,6],[-16.6,30,7],[-13.4,35,4.6],[-26,18,5.4],[-30,8,5]])p.tree(x,z,{kind:'crown',h,ink:h>4.8?'#5f7639':'#6f8743'})
  })
  k.using(story(['Hut and terrace','Hütte und Terrasse'],['A small open hut on the old eastern outwork serves walkers and summer feasts.','Eine kleine offene Hütte auf dem alten östlichen Vorwerk dient Wanderern und Sommerfesten.']),()=>{
    const q=turned([[40.4,3],[45.4,1.7],[43.9,-4.1],[38.9,-2.8]]),y=ground(42.4,-.6);R.rampart([[38,-7.4,y+.3],[46,-5.6,y+.3],[50,1,y+.2],[49,6.4,y+.2],[45.6,12,y]],ground,{ink:PALE,thick:.6,sunk:3});loose('#7c4a35',WOOD,()=>{for(const c of q)k.solid(rect({x:c[0],z:c[1],ux:1,uz:0,turn:0},.18,.18),y-.4,y+2.7);const f=front(q,285);S.lump(f,.1,f.long-.1,y-.3,y+2.5,-.05,-.2)});k.using({ink:'#5d4a40',kind:SLATE},()=>k.solid(grow(q,.4),y+2.65,y+2.85));for(const [x,z] of [[47.6,8.6],[49.4,3.6],[47.4,-3.2]])loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.06,.04,y-1,y+7,6))
    S.crag([[29.4,-16.4],[33.6,-10.6],[38.6,-5.4],[38.2,3],[36.4,9],[33.4,3],[30.6,-5],[27.4,-11]],[[29,-13.4],[31.4,-9.6],[34,-4.4],[36.4,2.2],[36,5.6],[34.4,3],[31.4,-4],[28.4,-10.6]],30,41,['#7d766b','#8a8276','#6e675d'])
  })
  k.using(story(['Vineyards','Weinberge'],['The vines of Fürstenberg grow up to the walls. The slate slope catches the sun.','Die Reben des Fürstenbergs wachsen bis an die Mauern. Der Schieferhang fängt die Sonne ein.']),()=>{
    const row=(a,b,ink)=>loose(ink,LEAVES,()=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/6),at=i=>{const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;return [x,ground(x,z)+.85,z]};for(let i=0;i<n;i++){const s=at(i),e=at(i+1);k.beam(s,[s[0]+(e[0]-s[0])*.95,s[1]+(e[1]-s[1])*.95,s[2]+(e[2]-s[2])*.95],.5,1.25)}}),inks=['#6f8a3d','#7a9341','#658038']
    for(let i=0;i<34;i++){const t=i*2.1,x=19+t*.72,z=46-t*.7;row([x,z],[x+38,z+46],inks[i%3])}for(let i=0;i<22;i++){const x=-50-i*2.3,z=30-i*1.2;row([x,z],[x+31,z+60],inks[i%3])}
    loose('#b9ab92',PLAIN,()=>{const way=[[2.3,53.5],[12.6,45.2],[18.6,40],[29.8,26.8],[44.9,7.7],[53.7,1.2]];for(let i=1;i<way.length;i++){const f=face(way[i-1],way[i]),n=Math.ceil(f.long/4);for(let j=0;j<n;j++){const q=(u,o)=>{const c=f.at(u,o);return P(c,ground(...c)+.12)},u0=f.long*j/n,u1=f.long*(j+1)/n;R.up([q(u0,1),q(u1,1),q(u1,-1),q(u0,-1)])}}})
    p.person(20,37,120,{coat:'#8a5a4a'});p.person(18.6,38.4,120,{coat:'#4f6a86'});p.person(-1,4.4,30,{coat:'#5b6b50'})
  })
}
const RIVER=[[1306,-33],[1046,-115],[1038,-106],[1000,-103],[975,-119],[928,-128],[825,-222],[613,-341],[198,-710],[-84,-997],[-227,-1094],[-310,-1162],[-342,-1175],[-520,-1400],[-1046,-1400],[-1047,-1388],[-989,-1297],[-955,-1260],[-957,-1237],[-863,-1061],[-711,-890],[-229,-442],[-121,-359],[-3,-288],[121,-199],[174,-188],[217,-145],[219,-126],[282,-41],[505,110],[838,306],[1021,385],[1050,418],[1263,566],[1345,642],[1400,717],[1400,9]]
export const castle=surveyed({
  id:'fuerstenberg',name:['Fürstenberg Castle','Burg Fürstenberg'],place:['Rheindiebach, Germany','Rheindiebach, Deutschland'],spot:[7.78732,50.04179],zero:100,survey:90,office:'rp',park:80,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:TRIM,roof:['#4d535b',SLATE],chimneys:false,finial:0},
  clear:(x,z)=>within(RIVER,x,z)||x>-26&&x<40&&z>-19&&z<36||x>34&&x<54&&z>-12&&z<16||x>-8&&z>-6&&z<130&&x>-20+z*.1&&x<130||x<-34&&x>-110&&z>0&&z<100,woods:[420,.16],mini:{view:[[8,60,4],140,14,120],foot:44},
  soil:{uGrass:'#6b7a40',uDry:'#93805c',uSoil:'#8f7458',uRock:'#7d7468',uTree:'#4c6033',uPath:'#b3a68e',uWater:'#4f6558'},
  more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>{draw(k,ground,p);k.using({ink:'#546a62',kind:WATER,loose:true},()=>k.lid(RIVER,-30.6))}),
  about:['Heights of walls and ground come from the official survey of today and from its aerial picture. Keep, shield wall, tower, hall and ring wall are drawn by hand after photographs from every side and from the air, to about half a metre. The patches of plaster are placed freely, and the outworks in the north-west lie under trees and are less certain.','Die Höhen von Mauern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Bergfried, Schildmauer, Turm, Palas und Ringmauer sind von Hand nach Fotografien von allen Seiten und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Putzflecken sind frei gesetzt, und die Vorwerke im Nordwesten liegen unter Bäumen und sind weniger sicher.'],
  stages:[[2025,['Today','Heute'],['A ruin since 1689, open to walkers.','Seit 1689 Ruine, für Wanderer offen.']]],
  home:[[6,60,4],150,11,105],
  sights:[[['From the Rhine','Vom Rhein'],[10,58,2],95,5,110],[['Over the vineyards','Über den Weinbergen'],[8,58,6],150,3,90],[['Shield wall and tower','Schildmauer und Turm'],[-12,62,0],262,8,46],[['Teeth of the hall','Zähne des Palas'],[17,54,0],100,2,40],[['From above','Von oben'],[4,54,4],205,38,100]],
  story:[
    ['Archbishop Engelbert of Cologne built the castle in 1219 to guard his lands around Bacharach and to take toll. Later the counts palatine of the Rhine held it.','Erzbischof Engelbert von Köln baute die Burg 1219, um seinen Besitz um Bacharach zu sichern und Zoll zu erheben. Später besaßen sie die Pfalzgrafen bei Rhein.'],
    ['Spanish troops took it in 1620 and Swedes in 1632. French soldiers destroyed it in 1689, and it was never rebuilt.','Spanische Truppen nahmen sie 1620 ein, Schweden 1632. Französische Soldaten zerstörten sie 1689, und sie wurde nie wieder aufgebaut.']],
  sources:[['Alle Burgen: Fürstenberg','https://www.alleburgen.de/bd.php?id=25530']]
})
