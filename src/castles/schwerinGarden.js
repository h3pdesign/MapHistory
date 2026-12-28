import {brickwork} from './brickgothic.js'
import {IRON,PLAIN,PLASTER,SLATE} from './kit.js'

// The Alter Garten before Schwerin Castle: State Theatre and State Museum. Outlines and heights after the survey of
// Mecklenburg-Vorpommern, fronts by scale from photographs, sides and backs in the same manner. Places are metres from the castle.
export const axes=(x,z,turn)=>{const a=Math.cos(turn/57.29578),b=Math.sin(turn/57.29578);return (u,v)=>[x+u*a-v*b,z+u*b+v*a]}

/** What both houses share: walls in floors with cornices, windows in rows, roofs with a flat top, columns. */
export function classic(k,D,turn,{wall:WALL,trim:TRIM,roof:ROOF}){
  const b=brickwork(k,{D,turn}),{P,at,sides,block,loose,prism}=b
  const cornice=(f,y,out=.6,h=.7)=>loose(TRIM,()=>{block(f,-out*.4,f.long+out*.4,y-h,y-h*.45,out*.55);block(f,-out*.8,f.long+out*.8,y-h*.45,y,out)})
  const pane=(f,u,y,w,h,kind='round',back='pane')=>{loose(TRIM,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.18)-.18,u+s*(w/2+.18)+.18,y,y+h-(kind==='round'?w/2:0),.1);block(f,u-w/2-.4,u+w/2+.4,y-.3,y,.2);if(kind==='rect')block(f,u-w/2-.4,u+w/2+.4,y+h+.05,y+h+.35,.24)});return [f.at(u),y,kind,w,h,.4,back]}
  /** A house over [u0, u1, v0, v1]: rows of windows [sill, height, width, kind], own(f, i): openings of one face instead. */
  const house=([u0,u1,v0,v1],y1,rows,{step=3.6,bands=[],own,y0=-2,hide=[]}={})=>sides([[u0,v1],[u1,v1],[u1,v0],[u0,v0]]).forEach((f,i)=>{
    if(hide.includes(i))return
    const n=Math.max(1,Math.round((f.long-1.6)/step)),ops=own?.(f,i)||rows.flatMap(([y,h,w,kind])=>Array.from({length:n},(_,j)=>pane(f,.8+(f.long-1.6)*(j+.5)/n,y,w,h,kind)))
    b.wall(f,y0,y1,ops,{ink:WALL,kind:PLASTER});cornice(f,y1);for(const y of bands)cornice(f,y,.3,.45);loose(TRIM,()=>{block(f,0,f.long,-2,.9,.16);for(const u of [.45,f.long-.45])block(f,u-.45,u+.45,.9,y1-.7,.14)})
  })
  /** A roof on four slopes up to a flat top. */
  const roof=([u0,u1,v0,v1],y0,y1,inset,{flat=ROOF}={})=>{const o=.3,a=[[u0-o,v1+o],[u1+o,v1+o],[u1+o,v0-o],[u0-o,v0-o]],m=Math.min(inset,(u1-u0)/2-.01,(v1-v0)/2-.01),t=[[u0+m,v1-m],[u1-m,v1-m],[u1-m,v0+m],[u0+m,v0+m]]
    for(let i=0;i<4;i++){const j=(i+1)%4;b.roof([[...a[i],y0],[...a[j],y0],[...t[j],y1],[...t[i],y1]],{ink:ROOF,kind:SLATE})}b.roof(t.map(q=>[...q,y1]),{ink:flat,kind:PLAIN})}
  const column=(u,v,r,y0,y1)=>{const [x,z]=D(u,v);loose(TRIM,()=>{k.cone(x,z,r*1.4,r*1.3,y0,y0+.4,10);k.cone(x,z,r,r*.86,y0+.4,y1-.6,12);k.cone(x,z,r*.9,r*1.4,y1-.6,y1-.25,10);const f=sides([[u-r*1.5,v+r*1.5],[u+r*1.5,v+r*1.5],[u+r*1.5,v-r*1.5],[u-r*1.5,v-r*1.5]]);for(const q of f)block(q,0,q.long,y1-.25,y1,0,-.1)})}
  /** A tower on a corner with a dome. */
  const domed=(u,v,r,y0,y1,top)=>{for(const f of sides([[u-r,v+r],[u+r,v+r],[u+r,v-r],[u-r,v-r]])){b.wall(f,y0,y1,[pane(f,r,y1-4.6,1.1,2.4)],{ink:WALL,kind:PLASTER});cornice(f,y1,.45,.6)}
    const h=top-y1;prism(u,v,[[r*1.02,y1],[r*.98,y1+h*.25],[r*.8,y1+h*.5],[r*.45,y1+h*.68],[r*.22,y1+h*.74],[r*.2,y1+h*.86],[.04,top]],{ink:ROOF,kind:PLAIN,roof:true,n:12})}
  /** Columns under a beam and a gable on the face f, from a to e, `out` before it. */
  const temple=(f,a,e,n,y0,y1,top,out,r)=>{
    const q=(u,o)=>f.at(u,o);for(let i=0;i<n;i++){const [x,z]=q(a+r*1.6+(e-a-r*3.2)*i/(n-1),out-r*1.5);loose(TRIM,()=>{k.cone(x,z,r*1.35,r*1.2,y0,y0+.4,10);k.cone(x,z,r,r*.85,y0+.4,y1-.7,12);k.cone(x,z,r*.9,r*1.45,y1-.7,y1,8)})}
    loose(TRIM,()=>{block(f,a,e,y1,y1+1.9,out,-.1);block(f,a-.4,e+.4,y1+1.9,y1+2.3,out+.4,-.1)});const m=(a+e)/2,y=y1+2.3
    loose(WALL,()=>k.polygon([P(f,a,y,out-.3),P(f,e,y,out-.3),P(f,m,top-.3,out-.3)]));loose(TRIM,()=>{for(const [p,s] of [[a-.4,m],[m,e+.4]])k.beam(P(f,p,p===m?top:y+.1,out),P(f,s,s===m?top:y+.1,out),.9,.4);for(let i=-3;i<=3;i++){const [x,z]=q(m+i*(e-a)*.11,out-.1),h=(top-y)*(1-Math.abs(i)/4.6)*.62;k.cone(x,z,.4,.2,y,y+h*.75,6);k.cone(x,z,.2,.16,y+h*.7,y+h,6)}})
    loose(ROOF,()=>{for(const [p,s] of [[a-.4,m],[m,e+.4]]){const A=P(f,p,p===m?top+.2:y+.2,out+.3),B=P(f,s,s===m?top+.2:y+.2,out+.3),C=P(f,s,s===m?top+.2:y+.2,-3),E=P(f,p,p===m?top+.2:y+.2,-3);k.quad(A,B,C,E)}},SLATE)
  }
  return {...b,at,cornice,pane,house,roof,column,domed,temple}
}

function theatre(k){
  const turn=1.2,D=axes(-90,-301.6,turn),t=classic(k,D,turn,{wall:'#dfb48e',trim:'#e9cba8',roof:'#5c666c'}),{P,pane,house,roof,domed,temple,block,loose,side}=t
  k.using({item:{name:['State Theatre','Staatstheater'],text:['Georg Daniel built the theatre from 1883 to 1886 after the old one had burnt down. A few years later he drew the tower of the cathedral, which stands behind it in this view.','Georg Daniel baute das Theater von 1883 bis 1886, nachdem das alte abgebrannt war. Wenige Jahre später entwarf er den Turm des Doms, der von hier aus dahinter steht.']}},()=>{
    const low=[[2,3,1.4,'rect'],[8,4.6,1.7,'round']]
    house([-23.6,-16,1,46],14.6,low,{bands:[6.3]});house([15,23,1,46],14.6,low,{bands:[6.3]});for(const r of [[-23.6,-16,1,46],[15,23,1,46]])roof(r,14.6,17,2.4)
    house([-25.6,-16,14,27.4],18.6,[...low,[14.4,2.4,1.3,'round']],{bands:[6.3,13.6]});house([15,24.4,14,27.4],18.6,[...low,[14.4,2.4,1.3,'round']],{bands:[6.3,13.6]});roof([-25.6,-16,14,27.4],18.6,20,3);roof([15,24.4,14,27.4],18.6,20,3)
    house([-17,15,18,44],20,[]);roof([-17,15,18,44],20,25.4,6.5)
    house([-17,14.4,-1.6,19.4],29.6,[[24,2.6,1.4,'round']],{bands:[22.6]});roof([-17,14.4,-1.6,19.4],29.6,34,7);for(const u of [-14.6,12])for(const v of [.8,17])domed(u,v,2.3,29.6,33.2,39.4)
    for(const u of [-23,21.4])for(const v of [-2.4,43.2])domed(u,v,3,-2,19.4,28)
    house([-13,11,-11,-1.6],14.4,low,{bands:[6.3],hide:[0]});roof([-13,11,-11,-1.6],14.4,18,4)
    // The house of the foyer with its tall roof, and the front to the square.
    house([-18,14.6,43.6,62],19.6,[...low,[14.6,2.6,1.3,'round']],{bands:[6.3,13.6]});roof([-18,14.6,43.6,62],19.6,26.4,3.4);roof([-13,9.6,48,58],26.4,29,2)
    const f=side([-11.6,65],[8.2,65]),m=f.long/2;house([-11.6,8.2,60,65],6.4,[],{own:(q,i)=>i===0?[-4.4,0,4.4].map(v=>pane(q,m+v,.2,2.6,4.8,'round','dark')):i===2?[]:[pane(q,2.5,1,1.6,3.6)]});loose('#e9cba8',()=>{for(let u=.4;u<f.long;u+=.5)block(f,u,u+.2,6.4,7.2,.1,-.12);block(f,0,f.long,7.2,7.45,.2,-.25)})
    const g=side([-11.6,62.1],[8.2,62.1]);temple(g,1.2,g.long-1.2,6,6.4,16,24,2.6,.55);const [x,z]=g.at(m,1.6);loose('#c9a24a',()=>{k.cone(x,z,1.1,.7,24,24.8,7);k.cone(x,z,.45,.25,24.8,27,7);for(const s of [-1,1])k.beam([...g.at(m+s*.3,1.6)].toSpliced(1,0,26.2),[...g.at(m+s*1.1,1.6)].toSpliced(1,0,27),.2)})
  })
}

function museum(k){
  const turn=-30,D=axes(-11.9,-218.1,turn),t=classic(k,D,turn,{wall:'#dcc9a2',trim:'#e8dab8',roof:'#7b8286'}),{pane,house,roof,temple,block,loose,side,wall}=t
  k.using({item:{name:['State Museum','Staatliches Museum'],text:['The gallery of the grand dukes, opened in 1882. A broad flight of stairs leads up to its temple front. Inside hang above all Dutch and Flemish paintings of the 17th century.','Die Galerie der Großherzöge, 1882 eröffnet. Eine breite Freitreppe führt zu ihrer Tempelfront hinauf. Innen hängen vor allem holländische und flämische Gemälde des 17. Jahrhunderts.']}},()=>{
    const rows=[[1.4,2.8,1.5,'rect'],[6.4,4,1.7,'round']]
    house([-14.4,6.6,-35,-11],12.6,rows,{bands:[5.2],step:4.2});roof([-14.4,6.6,-35,-11],12.6,17.4,6);house([-14.4,6.6,6,30],12.6,rows,{bands:[5.2],step:4.2});roof([-14.4,6.6,6,30],12.6,17.4,6)
    loose('#c3d0d3',()=>{for(const [a,b] of [[-28,-14],[10,24]])k.polygon([[-7.6,b],[-.4,b],[-.4,a],[-7.6,a]].map(([u,v])=>t.at([u,v,17.55])))})
    house([-16.4,7.4,-11.4,6.4],17.6,[[1.4,2.8,1.5,'rect'],[13.4,2.4,1.4,'round']],{bands:[5.2],own:(f,i)=>i===3?[-4.6,0,4.6].map(v=>pane(f,f.long/2+v,5.4,2.1,6.2,'round',v?'pane':'door')):undefined});roof([-16.4,7.4,-11.4,6.4],17.6,21,5)
    house([6.6,32,-36,-22],14.2,rows,{bands:[5.2]});roof([6.6,32,-36,-22],14.2,18.6,5);house([6.6,24,19.6,29.4],9.6,rows.slice(0,1));roof([6.6,24,19.6,29.4],9.6,12,3);house([23.4,30,15,35],8.6,rows.slice(0,1));roof([23.4,30,15,35],8.6,9.4,2)
    t.prism(7.4,-2.4,[[7.6,-2],[7.6,11.6],[8,11.8],[8,12.2]],{n:16,ink:'#dcc9a2',kind:PLASTER});t.prism(7.4,-2.4,[[8,12.2],[.05,15.6]],{n:16,ink:'#7b8286',kind:PLAIN,roof:true})
    // The stairs and the temple front above them.
    const f=side([-16.4,-10.6],[-16.4,5.6]);const [A,B]=[[-20.4,-10.6],[-20.4,5.6]];for(const [p,q] of [[A,B],[B,[-16.4,5.6]],[[-16.4,-10.6],A]]){const g=side(p,q);wall(g,-2,5.2,[],{ink:'#dcc9a2',kind:PLASTER});t.cornice(g,5.2,.3,.45)}loose('#d8d0be',()=>k.polygon([[-20.4,5.6],[-16.4,5.6],[-16.4,-10.6],[-20.4,-10.6]].map(q=>t.at([...q,5.2]))))
    temple(f,0,f.long,6,5.2,13.6,21,4,.6)
    loose('#e4ddcc',()=>{const n=26;for(let i=0;i<n;i++){const u=-32.6+i*12.2/n,y=.1+i*5.1/n,q=side([u,-7.4],[u,2.4]);block(q,0,q.long,-1.5,y+.2,0,-12.4/n-.05)}for(const v of [[-9,-7.4],[2.4,4]]){const q=side([-33,v[0]],[-33,v[1]]);block(q,0,q.long,-1.5,2,0,-6);block(q,0,q.long,-1.5,4.6,-6,-12.6)}})
    for(const v of [-8.2,3.2]){const [x,z]=D(-30.5,v);loose('#4d5a52',()=>{k.cone(x,z,.7,.5,2,2.6,8);k.cone(x,z,.4,.28,2.6,4.6,8);k.cone(x,z,.24,.05,4.6,5.2,7)},IRON)}
  })
}
export const castle={id:'schwerin',name:['Alter Garten','Alter Garten'],spot:[11.41858,53.62449],zero:40,seed:11,usual:2026,garden:true,land:(x,z,natural)=>natural,build(k){theatre(k);museum(k)},
  marks:[[['State Theatre','Staatstheater'],[-91,44,-265]],[['State Museum','Staatliches Museum'],[-14,26,-220]]]}
