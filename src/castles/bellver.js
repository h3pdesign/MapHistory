import {arc,ASHLAR,DARK,grow,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {props} from './props.js'
import {southern} from './southern.js'

// Bellver, the round castle above Palma. Outlines of the ring, its towers, the keep, the moat and the terrace from
// OpenStreetMap (ODbL), heights and windows after photographs from the north-west, east, south and north. Level 0 is the terrace.
const TERRACE=[[-22.3,-48.1],[-30.9,-41.5],[-34.1,-35.4],[-35,-29.9],[-34.5,-26],[-38.7,-19.4],[-42.9,-19.2],[-46.9,-17.8],[-50.9,-15.6],[-50.5,-14.2],[-53.3,-11.6],[-56.2,-7.6],[-57.5,-2.9],[-58.2,0.9],[-56.9,5.5],[-54.8,8.7],[-52.6,11.2],[-47,15.1],[-39.3,16.4],[-37.4,21],[-31.7,28.9],[-25.3,33.4],[-22.9,38],[-17.4,41.5],[-12.9,41.6],[-11.8,45.4],[-7.9,50.7],[2.3,53.4],[10,51.7],[15.3,46.5],[16.6,41.2],[19.6,36.9],[27.2,32.7],[35.4,23.8],[43.6,4.5],[44.4,-0.8],[43.4,-7.2],[41.5,-12.2],[35.9,-17.2],[33.6,-23.3],[31.3,-26.8],[28.2,-30.1],[24.7,-32.1],[19.8,-36],[18.3,-42.8],[18.4,-46],[16.8,-50.4],[15.2,-53.2],[12.7,-55.9],[9.3,-57.1],[4,-63.8],[-2.5,-66.9],[-8.5,-66.2],[-13.5,-61.5],[-15.4,-56.6],[-19,-53.3]]
const MOAT=[[-5.5,36.6],[-10.1,30.3],[-13.7,27.9],[-18.7,25.6],[-22.8,21.9],[-26,18],[-28.4,12.7],[-28.4,8.6],[-30.2,8],[-33.1,6.5],[-35.2,4.2],[-36.5,-1.6],[-35.2,-5.4],[-32.2,-8.3],[-30.5,-9.1],[-29.7,-12.3],[-26.7,-18.9],[-23.4,-23.1],[-19.7,-26.5],[-15.3,-28.8],[-10.5,-30.4],[-11.9,-35.2],[-12.2,-37.6],[-11.5,-42.1],[-8.7,-47.1],[-5.2,-49.2],[-0.4,-49.9],[5,-49.8],[9.4,-46.7],[11.5,-41.7],[12.3,-38],[11.8,-33.6],[10.3,-30.5],[13.3,-28.5],[17,-26.9],[26.1,-19.9],[28.7,-14.8],[30,-10.9],[31.8,-10.1],[34.2,-8.4],[35.5,-6.7],[36.2,-4],[36.4,-1.3],[35.7,2],[33.5,5.2],[29.8,7.2],[28.9,11.7],[24.5,19],[21.3,22.7],[17.3,26],[11.7,29.3],[9.9,33.6],[6.5,36.3],[2.6,37.7],[-1.3,37.8]]
const [CX,CZ]=[-.2,-3.4],R=25,GALLERY=17.3,COURT=13.6,TOP=13.2
const away=(ring,x,z)=>{let best=1e9;ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%ring.length],ex=c-a,ez=d-b,t=Math.max(0,Math.min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez)));best=Math.min(best,Math.hypot(a+ex*t-x,b+ez*t-z))});return best}
const INNER=grow(TERRACE,-2.5)
export function land(x,z,natural){
  if(within(INNER,x,z))return -8.6
  const d=away(TERRACE,x,z),k=Math.min(1,d/70),near=-6.6-Math.max(0,d-9)*.12-(z>0?.8:0);return near+(Math.min(natural-3,2)-near)*k*k*(3-2*k)
}

export function build(k,ground){
  const {person,tree,banner}=props(k,ground),{pine}=southern(k,ground),{roll}=k,u=k.using
  const WALL='#d8c6a6',WARM='#d2bc97',PALE='#e2d5bc',m=mason(k,{stone:PALE,trim:PALE,roof:'#b5795a',metal:'#4a4640'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),stone=draw=>u({ink:WALL,kind:ASHLAR},draw)
  const on=(bearing,r)=>{const a=bearing/57.29578;return [CX+Math.sin(a)*r,CZ-Math.cos(a)*r]},wall=(b,w=2)=>side(CX,CZ,R-.04,b,w)
  /** Round-headed window with a sill, seen as a dark opening. */
  const window=(f,v,y,w=.7,h=1.5)=>{loose('#2c2824',DARK,()=>k.polygon([[-w/2,y],[w/2,y],...Array.from({length:7},(_,i)=>[Math.cos(i/6*Math.PI)*w/2,y+h-w/2+Math.sin(i/6*Math.PI)*w/2])].map(([a,b])=>{const [x,z]=f.at(v+a,.05);return [x,b,z]})));loose(PALE,PLAIN,()=>{arch(f,v,y,y+h-w/2,w/2,.2,.09,7);block(f,v-w/2-.25,v+w/2+.25,y-.2,y,.16)})}
  const twin=(b,y)=>{const f=wall(b,2.4);for(const s of [-1,1])window(f,1.2+s*.48,y,.72,2.3);loose(PALE,PLAIN,()=>{const [x,z]=f.at(1.2,.05);k.column(x,z,.1,y,y+1.9,{n:8});block(f,-.05,.25,y+1.4,y+2.9,.1);block(f,2.15,2.45,y+1.4,y+2.9,.1);block(f,-.05,2.45,y+2.75,y+2.95,.14)})}
  const slit=(f,v,y,h=1.3)=>loose('#2c2824',DARK,()=>block(f,v-.06,v+.06,y,y+h,.04))

  named(['Terrace','Terrasse'],['The broad terrace around the moat was laid out later for cannon.','Die breite Terrasse um den Graben wurde später für Geschütze angelegt.'],()=>{
    u({ink:WARM,kind:RUBBLE},()=>k.solid(TERRACE,-13,0,{holes:[MOAT],out:.9,top:['#cfc0a3',PAVING]}));loose(WARM,RUBBLE,()=>{k.band(TERRACE,0,k.lengthOf(TERRACE),-.75,0,-.05,.85,{top:[PALE,PLAIN]});k.band(MOAT,0,k.lengthOf(MOAT),0,.5,-.05,.75,{top:[PALE,PLAIN]})})
    loose('#bcae8c',PAVING,()=>k.lid(MOAT,-5.2))
    // Gate house in the north-east and the steps in the south.
    const g=[[16.2,-46.2],[16.6,-40.8],[20,-41],[19.6,-46.4]],G=face([19.98,-41.2],[19.62,-46.2]),H=face([16.25,-46],[16.58,-41]);stone(()=>k.solid(g,-8,5,{openings:[[G.at(2.5),.05,'round',1.7,2.7,1,'door'],[H.at(2.5),.05,'round',1.7,2.7,1,'dark']]}));k.using({ink:WALL,kind:ASHLAR},()=>k.parapet(g,5,{thick:.4,breast:.35,high:.7,merlon:.8,gap:.6,loops:false}))
    loose(WALL,RUBBLE,()=>{for(let i=0;i<20;i++){const x=20+i*1.25;k.solid([[x,-41.4+i*-.1],[x+1.35,-41.5+i*-.1],[x+1.35,-45.4],[x,-45.4]],ground(x,-43)-2.5,Math.max(ground(x,-43)+.05,-.05-i*.36))}})
    const S=face([-9.9,46.6],[-5.6,51.4]);loose(WALL,RUBBLE,()=>block(S,1.4,4.8,-7.4,1.9,.35,-.5));loose('#7a5a3c',WOOD,()=>block(S,2.2,4,-3.4,-.4,.42));loose(PALE,PLAIN,()=>{block(S,1.9,2.2,-3.4,-.1,.5);block(S,4,4.3,-3.4,-.1,.5);block(S,1.9,4.3,-.4,0,.5)});loose('#cbbd9f',RUBBLE,()=>{for(let i=0;i<14;i++)block(S,1.5,4.7,-10,-3.42-i*.24,.5+(i+1)*.42,.4+i*.42)})
  })
  named(['Moat','Graben'],['It follows the ring and its towers in curves and also runs around the keep.','Er folgt dem Ring und seinen Türmen in Bögen und umfließt auch den Bergfried.'],()=>u({ink:WARM,kind:RUBBLE},()=>{k.solid(arc(CX,CZ,R,0,360,72),-5.4,.2,{out:2.6});k.solid(arc(-1,-40.5,5.75,0,360,36),-5.4,.2,{out:1.4})}))

  named(['Round castle','Runde Burg'],['A ring of rooms around a round court, the only castle of this shape in Spain. The kings lived on the upper floor, stores and servants were below.','Ein Ring von Räumen um einen runden Hof, die einzige Burg dieser Form in Spanien. Oben wohnten die Könige, unten lagen Vorräte und Dienerschaft.'],()=>{
    const ring=arc(CX,CZ,R,0,360,96),mid=arc(CX,CZ,GALLERY,0,360,84),inner=arc(CX,CZ,COURT,0,360,84);stone(()=>k.solid(ring,.1,TOP-1,{holes:[mid]}));u({ink:'#cdb994',kind:PAVING},()=>k.solid(grow(ring,-.7),TOP-1.05,TOP-.6,{holes:[inner]}));loose(WALL,ASHLAR,()=>{k.band(ring,0,k.lengthOf(ring),-.75,0,TOP-1.02,TOP+.7,{top:[PALE,PLAIN]});k.band(inner,0,k.lengthOf(inner),-.05,.35,TOP-.62,TOP-.05,{top:[PALE,PLAIN]})})
    // Windows: pairs above, single ones below, between towers and turrets.
    for(const b of [22,67,72+38,157,203,247,293,338-24])twin(b,7.2);for(const b of [14,30,60,75,118,150,164,197,210,240,255,286,302]){window(wall(b,1.4),.7,1.9,.75,1.6)}for(const b of [35,55,125,142,218,232,306,334])slit(wall(b,1),.5,8.4)
    loose(WALL,ASHLAR,()=>{for(const b of [328]){const f=wall(b,3.4);for(let i=0;i<5;i++)for(let j=0;j<3;j++)block(f,i*.72+.1,i*.72+.42,10.2+j*.5,10.72+j*.5,.3*(j+1));block(f,0,3.4,11.7,13.6,.95)}})
    const D=wall(328,2.4);loose('#4c3726',WOOD,()=>k.polygon([[.4,0],[2,0],[2,1.8],[1.75,2.6],[1.2,3.2],[.65,2.6],[.4,1.8]].map(([v,y])=>{const [x,z]=D.at(v,.08);return [x,y,z]})));loose(PALE,PLAIN,()=>arch(D,1.2,0,1.8,.8,.35,.14,8,true))
    loose('#8a6f50',WOOD,()=>{k.beam([-16.1,0,-28.8],[-12.9,0,-23.6],2,.2)});loose('#3a3733',IRON,()=>{for(const s of [-1,1])k.beam([-16.1+s*.85,1,-28.8-s*.5],[-12.9+s*.85,1,-23.6-s*.5],.05)})
  })
  named(['Towers of the ring','Türme des Rings'],['Three round towers and, with the keep, four in all look to the four points of the compass. Slender turrets on stems sit between them.','Drei Rundtürme und mit dem Bergfried vier im Ganzen blicken in die vier Himmelsrichtungen. Dazwischen sitzen schlanke Türmchen auf Säulen.'],()=>{
    for(const [x,z,r,b] of [[-26,-2.6,3.7,270],[1.2,24.2,3.8,180],[26.2,-4.9,3.9,92]]){const c=arc(x,z,r,0,360,32);stone(()=>{k.solid(c,.1,19.2);k.solid(c,-5.4,.15,{out:1.7})});loose(WALL,ASHLAR,()=>k.band(c,0,k.lengthOf(c),-.5,0,19.15,19.9,{top:[PALE,PLAIN]}));loose('#cdb994',PAVING,()=>k.lid(c,19.25))
      for(const [d,y] of [[-38,11.6],[34,11.6],[-38,3.4],[34,3.4]])window(side(x,z,r-.03,b+d,1.2),.6,y,.62,1.5);for(const [d,y] of [[-6,9.4],[8,6],[-14,2]])slit(side(x,z,r-.03,b+d,1),.5,y)}
    for(const b of [45,135,225,315]){const [x,z]=on(b,R+.2);stone(()=>{k.solid(arc(x,z,.95,0,360,16),-5,5.2);k.cone(x,z,.95,2,5.15,10.6,20);k.solid(arc(x,z,2,0,360,22),10.55,14.4)});loose(PALE,PLAIN,()=>k.band(arc(x,z,.95,0,360,16),0,5.95,-.05,.14,5.05,5.3));loose(WALL,ASHLAR,()=>{k.band(arc(x,z,2,0,360,22),0,12.5,-.4,0,14.35,15,{top:[PALE,PLAIN]})});slit(side(x,z,1.98,b,1),.5,12.2,1)}
  })
  named(['Court','Hof'],['Round arches carry the lower gallery, slender eight-sided columns with crossing pointed arches the upper one. A cistern under the court gathers the rain from the sloping roof.','Rundbögen tragen die untere Galerie, schlanke achteckige Säulen mit sich kreuzenden Spitzbögen die obere. Eine Zisterne unter dem Hof sammelt den Regen vom geneigten Dach.'],()=>{
    const n=21,p=(b,r,y)=>{const [x,z]=on(b,r);return [x,y,z]};loose('#d3c4a6',PAVING,()=>k.lid(arc(CX,CZ,GALLERY,0,360,60),.12));u({ink:PALE,kind:PAVING},()=>k.solid(arc(CX,CZ,GALLERY+.1,0,360,84),5.4,5.9,{holes:[arc(CX,CZ,COURT,0,360,84)]}))
    u({ink:'#cbb68f',kind:ASHLAR},()=>k.band(arc(CX,CZ,GALLERY,0,360,84),0,6.283*GALLERY,-.12,-.02,.1,TOP-1))
    for(let i=0;i<n;i++){const b=i*360/n,e=360/n,f=face(on(b+e,COURT+.3),on(b,COURT+.3)),L=f.long,r=L/2-.36
      const hole=[[-r,0],[r,0],...Array.from({length:11},(_,j)=>[Math.cos(j/10*Math.PI)*r,3.1+Math.sin(j/10*Math.PI)*r])];loose(PALE,PLAIN,()=>{k.plate(f.frame(L/2,0),[[-L/2,.1],[-r,.1],[-r,3.1],...hole.slice(2).reverse().slice(1,-1),[r,3.1],[r,.1],[L/2,.1],[L/2,5.45],[-L/2,5.45]],[],.6);for(const v of [.05,L-.35])block(f,v,v+.3,2.85,3.1,.4,-.4)})
      loose(PALE,PLAIN,()=>{for(let j=0;j<2;j++){const q=b+j*e/2,[x,z]=on(q,COURT+.25);k.column(x,z,.13,6.7,8.9,{n:8});k.cone(x,z,.14,.27,8.7,9,8)
        // Each arch spans two bays, so that the ribs of neighbours cross.
        for(const s of [-1,1]){let g=null;for(let t=0;t<=6;t++){const a=t/6,w=s*e/2*(1-Math.cos(a*Math.PI/2)),y=9+2.3*Math.sin(a*Math.PI/2),c=p(q+w,COURT+.25,y);if(g)k.beam(g,c,.2,.24);g=c}}}
        const h=face(on(b+e,COURT+.25),on(b,COURT+.25));block(h,0,h.long,5.9,6.7,.18,-.18);block(h,0,h.long,11.3,TOP-1,.2,-.2)})
      if(i%3===0)loose('#4c3726',WOOD,()=>{const d=side(CX,CZ,GALLERY-.14,b+4,1.4),q=face(d.at(1.4),d.at(0));for(const y of [.12,5.9])block(q,.1,1.3,y,y+2.5,.03)})}
    loose(PALE,ASHLAR,()=>{k.cone(CX,CZ,1.15,1.1,.1,1,8);k.cone(CX,CZ,1.5,1.5,.1,.3,8);const f=side(CX,CZ,0,0,2.2);block(f,0,.24,1,3.2,.12,-.12);block(f,1.96,2.2,1,3.2,.12,-.12);block(f,-.1,2.3,3.2,3.45,.18,-.18)});loose('#3a3733',IRON,()=>k.cone(CX,CZ,.16,.16,2.7,3,8))
  })
  named(['Keep','Bergfried'],['It stands alone and is reached only over a bridge from the roof. In its foot lies a dark prison called the Olla. The writer and statesman Jovellanos was held at Bellver from 1802 to 1808.','Er steht für sich und ist nur über eine Brücke vom Dach aus zu erreichen. In seinem Fuß liegt ein finsteres Gefängnis, die Olla. Der Schriftsteller und Staatsmann Jovellanos war von 1802 bis 1808 auf Bellver gefangen.'],()=>{
    const x=-1,z=-40.5,r=5.75,c=arc(x,z,r,0,360,44);stone(()=>{k.solid(c,.1,28.4);k.solid(arc(x,z,r+.85,0,360,44),28.35,29.5,{top:['#cdb994',PAVING]})})
    loose(PALE,PLAIN,()=>{for(let i=0;i<34;i++){const f=side(x,z,r-.05,i*360/34,.62);for(let j=0;j<4;j++)block(f,.12,.5,26.4+j*.5,26.92+j*.5,.22*(j+1));arch(side(x,z,r+.7,(i+.5)*360/34,1.2),.6,27.9,27.9,.42,.16,.16,5)}});loose(WALL,ASHLAR,()=>k.band(arc(x,z,r+.85,0,360,44),0,6.283*(r+.85),-.45,0,29.45,30.1,{top:[PALE,PLAIN]}))
    stone(()=>{k.solid(arc(x-1.6,z-.6,1.7,0,360,16),29.4,32.2);k.cone(x-1.6,z-.6,1.5,.15,32.15,36,8);k.solid(arc(x+2.6,z+2,1.35,0,360,14),29.4,31.6)});loose('#6b6b6b',IRON,()=>{for(const [a,b,h] of [[-4,2,6],[3.6,-2.6,6.5],[.4,3.8,5]])k.beam([x+a,29.5,z+b],[x+a,29.5+h,z+b],.07)})
    for(const [b,y] of [[285,23],[240,23],[70,23],[285,16.4],[322,16.4],[20,16.4],[110,16.4],[262,9.6],[350,9.6],[60,9.6]])window(side(x,z,r-.03,b,1.2),.6,y,.72,1.6);for(const [b,y] of [[300,21.4],[255,12.6],[305,8],[270,4],[330,2.4],[0,19],[0,13],[40,6]])slit(side(x,z,r-.03,b,1),.5,y)
    // The bridge with its pointed arch, level with the roof.
    const B=face([-1.1,-35.4],[-.4,-27.9]),L=B.long,o=[];for(let i=0;i<=8;i++){const t=i/8;o.push([-2.9+2.9*(1-Math.cos(t*Math.PI/2)),6.4+4.3*Math.sin(t*Math.PI/2)])}const all=[...o,...o.slice(0,-1).reverse().map(([a,y])=>[-a,y])]
    stone(()=>k.plate(B.frame(L/2,0),[[-L/2,-.2],[-2.9,-.2],...all,[2.9,-.2],[L/2,-.2],[L/2,13.3],[-L/2,13.3]],[],1.9));loose(PALE,PLAIN,()=>{for(let i=1;i<all.length;i++)for(const s of [-1,1]){const q=([a,y])=>{const [X,Z]=B.at(L/2+a,s*1);return [X,y,Z]};k.beam(q(all[i-1]),q(all[i]),.24,.16)}});loose(WALL,ASHLAR,()=>{for(const s of [-.95,.75])block(B,0,L,13.25,14.1,s+.2,s)})
    const d=side(x,z,r-.02,178,1.3);loose('#2c2824',DARK,()=>block(d,.15,1.15,13.3,15.4,.05));banner(1.6,-42.5,29.5,{h:6.5,wide:2,high:1.3,ink:'#d8a23c',mark:'band',markInk:'#b8323a'})
  })

  // Rock, paths and the pine wood.
  loose('#b8ab90',PAVING,()=>{const y=(x,z)=>ground(x,z)+.04;for(const [w,p] of [[4.5,[[50.7,49.1],[46.1,77],[45,92],[45.4,107.5]]],[4,[[50.7,49.1],[38.3,65.5],[15,73.1],[3.9,79.7],[1.9,88.3],[3.5,104.4],[17.7,116.4]]],[3.6,[[29.5,-43.4],[27.2,-52.6],[16.7,-65.1],[0,-74],[-12.4,-91],[-26,-115.5],[-64.8,-133.5]]]])for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],f=face(a,b),n=Math.ceil(f.long/5);for(let j=0;j<n;j++){const q=[f.at(f.long*j/n,w/2),f.at(f.long*(j+1)/n,w/2),f.at(f.long*(j+1)/n,-w/2),f.at(f.long*j/n,-w/2)];k.polygon(q.map(([x,z])=>[x,y(x,z)+.06,z]));k.polygon(q.map(([x,z])=>[x,y(x,z)+.06,z]).reverse())}}})
  let n=0;for(let i=0;i<4200&&n<900;i++){const a=roll()*6.283,d=50+roll()**1.35*250,x=Math.sin(a)*d-4,z=-Math.cos(a)*d-4,e=away(TERRACE,x,z);if(within(TERRACE,x,z)||e<7||Math.abs(x-30)<26&&z>60&&z<128||x>18&&x<52&&z<-38&&z>-52||x>2&&x<54&&z>40&&z<84)continue;n++;if(e<40&&n%3)pine(x,z,7+roll()*4);else tree(x,z,{h:7+roll()*6,kind:'round',ink:['#4b6138','#57693c','#41562f','#647443'][i%4]})}
  for(const [x,z] of [[-40,-24],[-27,-54],[42,22],[38,-22],[-22,45]])tree(x,z,{h:1.2+roll(),kind:'bush',ink:'#74834c'})
  for(let i=0;i<16;i++){const a=roll()*6.283,q=[CX+Math.sin(a)*42,CZ-Math.cos(a)*42];if(within(INNER,...q)&&!within(MOAT,...q))person(...q,roll()*360,{y:.05,coat:['#3f5a78','#a44b3c','#d9d4c7','#54603f'][i%4]})}
  for(const [x,z] of [[4,2],[-7,-8],[6,-9]])person(x,z,roll()*360,{y:.14,coat:'#7a3b34'})
}

export const castle={
  id:'bellver',name:['Bellver Castle','Burg Bellver'],place:['Mallorca, Spain','Mallorca, Spanien'],spot:[2.6193,39.5638],zero:112,dem:'bellver',usual:2026,seed:53,reach:100,
  soil:{uGrass:'#80855a',uDry:'#ab9d73',uSoil:'#a68b65',uRock:'#c2ae88',uTree:'#4b6138'},sun:[225,44],air:['#6fa8e0','#e2e8ec'],haze:.00013,
  stages:[[2026,['Today','Heute'],['The castle with its terrace, now the museum of the history of Palma.','Die Burg mit ihrer Terrasse, heute Museum der Geschichte von Palma.']]],
  home:[[0,4,-9],298,17,118],cover:[[-1,6,-12],292,15,96],mini:{view:[[0,2,-6],300,34,125],foot:-9},
  sights:[
    [['Keep and bridge','Bergfried und Brücke'],[-4,12,-31],283,2,50],[['Entrance','Eingang'],[-13,5,-26],318,4,28],[['Court','Hof'],[-3,5,-7],160,14,17],[['Round court from above','Runder Hof von oben'],[0,0,-8],200,58,86],[['Towers','Türme'],[14,8,10],128,3,58],[['Above the wood','Über dem Wald'],[0,2,-8],210,10,130]
  ],
  cuts:[],
  story:[['King James II of Mallorca had the castle built from about 1300 as a residence and a fortress. The architect was Ponç Descoll, and in about ten years most of it stood.','König Jakob II. von Mallorca ließ die Burg ab etwa 1300 als Residenz und Festung bauen. Architekt war Ponç Descoll, und nach gut zehn Jahren stand das meiste.'],['Kings seldom stayed here. In 1343 the castle fell to Peter IV of Aragon, in 1521 to rebels. From 1717 it was a prison. The town of Palma received it in 1931.','Könige wohnten selten hier. 1343 fiel die Burg an Peter IV. von Aragon, 1521 an Aufständische. Seit 1717 war sie Gefängnis. 1931 erhielt sie die Stadt Palma.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Outlines of ring, towers, moat and terrace come from the map. Heights and windows were measured in photographs from four sides and can be off by about a metre. The rooms are left out, and the number of arches in the court follows descriptions.','Die Umrisse von Ring, Türmen, Graben und Terrasse stammen aus der Karte. Höhen und Fenster sind in Fotografien von vier Seiten gemessen und können um etwa einen Meter abweichen. Die Räume fehlen, und die Zahl der Bögen im Hof folgt Beschreibungen.'],
  sources:[['Gran Enciclopèdia Catalana','https://www.enciclopedia.cat/gran-enciclopedia-catalana/castell-de-bellver'],['Illes Balears','https://www.illesbalears.travel/en/mallorca/castle-bellver'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
