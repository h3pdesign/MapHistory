import * as T from 'three'

// The flags of the land battles, on the tables of the museum and in 3D, drawn after the ones that were carried there and simplified: patterns, not the flag of each regiment.
// What is known and what is not: docs/battles.md, "Flags of the land battles".
const red='#b3202a',blue='#1d2f6b',white='#ece7da',gold='#d3a32c',black='#17171a',green='#2c6a41'
const W=240,H=180
function pen(c){
  const box=(colour,x,y,w,h)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)},all=colour=>box(colour,0,0,W,H)
  const shape=(colour,points)=>{c.fillStyle=colour;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
  const disc=(colour,x,y,r)=>{c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,7);c.fill()},ring=(colour,x,y,r,w)=>{c.strokeStyle=colour;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
  const line=(colour,w,...p)=>{c.strokeStyle=colour;c.lineWidth=w;c.lineJoin='round';c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
  const star=(colour,x,y,r,n=5)=>{c.fillStyle=colour;c.beginPath();for(let q=0;q<n*2;q++){const a=q*Math.PI/n-Math.PI/2,s=q%2?r*(n===5?.4:.55):r;c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}c.fill()}
  const words=(colour,x,y,size,...rows)=>{c.fillStyle=colour;c.font=`bold ${size}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';rows.forEach((row,i)=>c.fillText(row,x,y+(i-(rows.length-1)/2)*size*1.25,W*.62))}
  const wreath=(colour,x,y,r)=>{for(let i=0;i<22;i++){const a=-Math.PI/2+.35+i*(Math.PI*2-.7)/21;c.fillStyle=colour;c.beginPath();c.ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.19,r*.09,a+Math.PI/2+(i<11?-.5:.5),0,7);c.fill()}}
  const crown=(colour,x,y,s)=>{shape(colour,[[-1,.5],[-1.1,-.4],[-.5,.05],[0,-.7],[.5,.05],[1.1,-.4],[1,.5]].map(([a,b])=>[x+a*s,y+b*s]))}
  // Half of an eagle, mirrored
  const half=[[0,-20],[8,-13],[7,-4],[17,-15],[37,-22],[48,-8],[40,-4],[44,5],[34,5],[35,14],[25,11],[23,19],[12,13],[17,27],[8,24],[5,36],[0,41]]
  const eagle=(colour,x,y,s,two=false)=>{shape(colour,[...half,...half.map(([a,b])=>[-a,b]).reverse()].map(([a,b])=>[x+a*s,y+b*s]));for(const k of two?[-1,1]:[1])shape(colour,(two?[[0,-12],[3,-28],[10,-35],[18,-30],[24,-26],[14,-24],[11,-12]]:[[-6,-14],[-5,-30],[3,-36],[11,-32],[16,-27],[7,-25],[7,-14]]).map(([a,b])=>[x+a*s*k,y+b*s]))}
  const lily=(colour,x,y,s)=>{c.fillStyle=colour;for(const [dx,a,rx] of [[0,0,.26],[-.42,-.55,.19],[.42,.55,.19]]){c.beginPath();c.ellipse(x+dx*s,y-(dx?.12:.3)*s,rx*s,(dx?.5:.68)*s,a,0,7);c.fill()}box(colour,x-.55*s,y+.22*s,1.1*s,.18*s);shape(colour,[[x-.16*s,y+.3*s],[x+.16*s,y+.3*s],[x+.3*s,y+.95*s],[x-.3*s,y+.95*s]])}
  const lion=(colour,x,y,s)=>shape(colour,[[-20,-5],[-11,-9],[8,-9],[13,-15],[22,-13],[24,-6],[17,-3],[25,3],[23,6],[12,2],[13,10],[8,10],[5,1],[-8,1],[-10,10],[-15,10],[-14,-1],[-24,-9],[-22,-13]].map(([a,b])=>[x+a*s,y+b*s]))
  const burgundy=()=>{for(const [a,b] of [[1,1],[-1,1]]){const at=k=>[W/2+a*(k-.5)*W*.88,H/2+b*(k-.5)*H*.88];line(red,13,...at(0),...at(1));for(let k=1;k<9;k++){const [x,y]=at(k/9),s=k%2?1:-1;line(red,8,x,y,x-a*15*s,y+15*s)}}}
  const jack=(x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();box(blue,x,y,w,h);for(const p of [[x,y,x+w,y+h],[x+w,y,x,y+h]]){line(white,h*.2,...p);line(red,h*.07,...p)}box(white,x+w/2-h*.17,y,h*.34,h);box(white,x,y+h*.33,w,h*.34);box(red,x+w/2-h*.1,y,h*.2,h);box(red,x,y+h*.4,w,h*.2);c.restore()}
  return {c,box,all,shape,disc,ring,line,star,words,wreath,crown,eagle,lily,lion,burgundy,jack}
}
// The saltire of the Confederate battle flags. six: stars with six points
const southern=(p,count,edge,six)=>{
  p.all(edge);p.c.save();p.c.beginPath();p.c.rect(9,9,W-18,H-18);p.c.clip();p.all(red)
  for(const [w,colour] of [[40,white],[29,blue]])for(const q of [[0,0,W,H],[W,0,0,H]])p.line(colour,w,...q)
  for(const [a,b] of [[1,1],[-1,1]])for(const k of [-.39,-.265,-.14,.14,.265,.39])p.star(white,W/2+a*k*W,H/2+b*k*H,9.5,six?6:5)
  if(count>12)p.star(white,W/2,H/2,9.5);p.c.restore()
}
const union=stars=>p=>{
  p.all(white);for(let k=0;k<13;k+=2)p.box(red,0,k*H/13,W,H/13+.5);const w=W*.44,h=H*7/13;p.box(blue,0,0,w,h)
  const rows=stars===48?Array(6).fill(8):stars===35?Array(5).fill(7):[7,7,6,7,7];rows.forEach((n,j)=>{for(let k=0;k<n;k++)p.star(white,w*(k+.5+(rows[0]-n)/2)/rows[0],h*(j+.5)/rows.length,stars===48?6:7.5)})
}
const swedish=(field,ink)=>p=>{p.all(field);p.crown(ink,W/2,48,22);p.words(ink,W/2,108,54,'GARS')}
const tricolour=(edge,...rows)=>p=>{p.box(blue,0,0,W/3,H);p.box(white,W/3,0,W/3+1,H);p.box(red,W*2/3,0,W/3+1,H);p.c.strokeStyle=gold;p.c.lineWidth=edge;p.c.strokeRect(edge/2,edge/2,W-edge,H-edge);p.words(gold,W/2,H/2,19,...rows)}
// Russian and Prussian colours: a cross that widens to the edges, and an orange disc with the eagle in a wreath
const crossed=(field,cross,double,cipher)=>p=>{
  p.all(field);for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]])p.shape(cross,[[-10,0],[-30,100],[30,100],[10,0]].map(([u,v])=>[W/2+(u*b-v*a)*(a?1.25:1),H/2+(u*a+v*b)]))
  for(const x of [26,W-26])for(const y of [24,H-24]){p.wreath(gold,x,y,14);p.disc(cipher,x,y,6)}
  p.disc('#d98a2b',W/2,H/2,40);p.eagle(black,W/2,H/2-3,.68,double);p.wreath(gold,W/2,H/2,44);p.crown(gold,W/2,H/2-52,10)
}
const french=p=>{p.box(blue,0,0,W/2,H/2);p.box(red,W/2,0,W/2,H/2);p.box(red,0,H/2,W/2,H/2);p.box(blue,W/2,H/2,W/2,H/2);p.shape(white,[[W/2,0],[W,H/2],[W/2,H],[0,H/2]]);for(const x of [24,W-24])for(const y of [22,H-22])p.wreath(gold,x,y,13);p.words(gold,W/2,H/2,17,'L’EMPEREUR','DES FRANÇAIS','AU REGIMENT')}
const cloths={
  wyvern:p=>{p.all('#8e2320');p.shape(gold,[[36,112],[56,72],[44,48],[62,36],[84,44],[92,62],[120,30],[158,22],[146,44],[166,52],[142,66],[126,86],[150,104],[182,96],[198,74],[184,68],[214,50],[214,82],[196,116],[158,128],[112,120],[104,148],[88,150],[94,116],[74,98],[66,120],[56,140],[44,136]]);p.disc('#8e2320',62,48,4)},
  gonfanon:p=>{p.all('#2f5c93');p.box(white,12,12,W-12,H-24);p.box(gold,W/2-14,24,28,H-48);p.box(gold,54,H/2-13,W-108,26);for(const y of [54,H-54])p.box('#2f5c93',W-40,y-4,40,8)},
  // Quarterly France and England, as Henry V bore them
  royal:p=>{for(const [i,j] of [[0,0],[1,1]]){const x=i*W/2,y=j*H/2;p.box(blue,x,y,W/2,H/2);for(const [a,b] of [[.28,.3],[.72,.3],[.5,.72]])p.lily(gold,x+a*W/2,y+b*H/2,17)}for(const [i,j] of [[1,0],[0,1]]){const x=i*W/2,y=j*H/2;p.box(red,x,y,W/2,H/2);for(const b of [.2,.5,.8])p.lion(gold,x+W/4,y+b*H/2,1.5)}},
  george:p=>{p.all(white);p.box(red,W/2-17,0,34,H);p.box(red,0,H/2-17,W,34)},
  oriflamme:p=>{p.all('#c03a1e');for(const [x,y] of [[60,50],[110,120],[160,60],[60,130],[200,130]])p.star(gold,x,y,16,8);for(const y of [H/3,H*2/3])p.shape('#7a2414',[[W,y-9],[W,y+9],[W-70,y]])},
  lilies:p=>{p.all(blue);for(const [x,y] of [[70,55],[170,55],[120,130]])p.lily(gold,x,y,36)},
  swedeBlue:swedish('#24508f',gold),swedeYellow:swedish('#d9ab35','#2b2a26'),swedeGreen:swedish('#2f6b45',gold),swedeWhite:swedish(white,'#8f6f1f'),
  imperial:p=>{p.all('#d9ad3c');p.eagle(black,W/2,H/2,1.75,true);p.disc(red,W/2,H/2+4,15);p.box(white,W/2-15,H/2,30,8);p.crown(gold,W/2,14,13)},
  burgundy:p=>{p.all(white);p.burgundy()},
  bavaria:p=>{p.all(white);for(let i=-1;i<8;i++)for(let j=0;j<4;j++){const x=i*44+j*22,y=j*60;p.shape('#4a86bd',[[x-11,y-30],[x+22,y],[x+11,y+30],[x-22,y]])}},
  // The second battalion of each demi-brigade carried this one, the others had patterns of their own.
  republic:p=>{p.all(blue);p.box(white,11,11,W-22,H-22);p.box(red,22,22,W-44,H-44);p.box(white,33,33,W-66,H-66);p.box(blue,0,0,27,64);p.box(white,27,0,27,64);p.box(red,54,0,27,64);for(const x of [-7,0,7])p.line('#8a6a35',5,W/2+x,62,W/2+x,138);p.box(red,W/2-13,92,26,5);p.box(red,W/2-13,112,26,5);p.shape(red,[[W/2-9,60],[W/2+10,60],[W/2+14,42],[W/2,46]]);p.wreath(green,W/2,100,48)},
  empire1804:french,empire1812:tricolour(15,'L’EMPEREUR','NAPOLEON','AU REGIMENT'),empire1815:tricolour(5,'L’EMPEREUR','NAPOLEON','AU REGIMENT'),empire1854:tricolour(8,'L’EMPEREUR','NAPOLEON III','AU REGIMENT'),
  mamluk:p=>{p.all('#9d2a22');p.box(green,0,0,W,24);p.box(green,0,H-24,W,24);p.disc(gold,W/2,H/2,36);p.disc('#9d2a22',W/2+14,H/2,29);p.star(gold,W/2+26,H/2,15)},
  austria:p=>{
    const tones=[red,white,black,gold];p.all('#e0b23c');for(const [side,n] of [[0,16],[1,16],[2,12],[3,12]])for(let i=0;i<n;i++){const s=(side<2?W:H)/n,x=i*s;p.shape(tones[i%4],[[x,0],[x+s,0],[x+s/2,20]].map(([a,b])=>side===0?[a,b]:side===1?[a,H-b]:side===2?[b,a]:[W-b,a]))}
    p.eagle(black,W/2,H/2,1.5,true);p.disc(red,W/2,H/2+3,14);p.box(white,W/2-14,H/2-1,28,8);p.crown(gold,W/2,31,12)},
  russia:crossed(green,white,true,'#8a6b22'),russiaRed:crossed('#a3352c',white,true,'#8a6b22'),prussia:crossed(white,black,false,black),
  britain:p=>{p.jack(0,0,W,H);p.disc('#a3202a',W/2,H/2,15);p.wreath(green,W/2,H/2,25)},
  nassau:p=>{p.all('#dcb84a');p.shape('#24508f',[[90,46],[150,46],[150,100],[120,138],[90,100]]);p.lion(gold,120,86,1.1);p.crown(gold,120,34,14)},
  spain:p=>{p.all(white);p.burgundy()},
  portugal:p=>{for(const [a,colour] of [[0,'#24508f'],[1,'#d9ab35'],[2,'#24508f'],[3,'#d9ab35']]){const k=[[0,0],[W,0],[W,H],[0,H]];p.shape(colour,[[W/2,H/2],k[a],k[(a+1)%4]])}for(const q of [[0,0,W,H],[W,0,0,H]])p.line(white,14,...q);p.shape(red,[[92,54],[148,54],[148,104],[120,134],[92,104]]);p.box(white,106,66,28,38);for(const [x,y] of [[120,72],[112,84],[120,84],[128,84],[120,96]])p.box(blue,x-3,y-4,6,8);p.crown(gold,120,42,15)},
  poland:p=>{p.all('#a8233a');p.eagle(white,W/2,H/2,1.7);p.crown(gold,W/2+4,16,11)},
  westphalia:p=>{p.all('#2a559c');p.shape(white,[[W/2,0],[W,H/2],[W/2,H],[0,H/2]]);p.wreath(gold,W/2,H/2,40);p.words('#7c6120',W/2,H/2,19,'WESTPH.')},
  usa34:union(34),usa35:union(35),usa48:union(48),
  starsBars:p=>{p.all(red);p.box(white,0,H/3,W,H/3);p.box(blue,0,0,W*.42,H*2/3);for(let k=0;k<11;k++){const a=k*Math.PI*2/11-Math.PI/2;p.star(white,W*.21+Math.cos(a)*37,H/3+Math.sin(a)*37,9.5)}},
  virginia:p=>southern(p,13,white),bragg:p=>southern(p,12,'#d99a9a',true),
  hardee:p=>{p.all(white);p.box('#294a86',13,13,W-26,H-26);p.disc(white,W/2,H/2,38)},
  polk:p=>{p.all('#294a86');p.box(white,W/2-21,0,42,H);p.box(white,0,H/2-21,W,42);p.box(red,W/2-15,0,30,H);p.box(red,0,H/2-15,W,30);for(let k=0;k<7;k++)p.star(white,18+k*34,H/2,8);for(const y of [22,54,H-54,H-22])p.star(white,W/2,y,8)},
  vandorn:p=>{p.all('#dcb84a');p.box(red,12,12,W-24,H-24);p.disc(white,52,48,20);p.disc(red,60,44,17);for(let k=0;k<13;k++){const row=k<3?0:k<8?1:2;p.star(white,row===0?112+k*40:row===1?40+(k-3)*40:40+(k-8)*40,[48,96,140][row],9.5)}},
  // What tanks, guns and lorries bore, for the troops of 1944 carried no colours.
  balken:p=>{p.all('#565d58');p.box(white,W/2-25,26,50,H-52);p.box(white,W/2-64,H/2-25,128,50);p.box(black,W/2-15,26,30,H-52);p.box(black,W/2-64,H/2-15,128,30)}
}
// The flags of each side, the last one for all whom no name fits. null: no flags.
const north34=['usa34'],north35=['usa35'],lee=['virginia'],corps=['prussia'],empire=['empire1804'],tricolor=['empire1812']
const allies=[[/Prussia|Kleist|Yorck|Bernadotte/,'prussia'],[/Russia|Wittgenstein|Eugen|Gorchakov|Langeron|Bennigsen/,'russia'],'austria'],islanders=[[/Spa(in|n)/,'spain'],[/Portuguese|Pack’s|Silveira/,'portugal'],[/Longa|Morillo/,'spain'],'britain']
const carried={
  marathon:[[null],[null]],cannae:[[null],['signum']],hastings:[['wyvern'],['gonfanon']],agincourt:[[[/King|Henry|main|centre/i,'royal'],'george'],[[/van|first/i,'oriflamme'],'lilies']],
  lutzen:[[[/Yellow/,'swedeYellow'],[/Green|Bernhard/,'swedeGreen'],[/White|Thurn|Wilhelm/,'swedeWhite'],'swedeBlue'],[[/Croats|cuirassiers|Waldstein|Colloredo|Baden/,'imperial'],'burgundy']],
  nordlingen:[[[/Weimar|Bernhard|Taupadel/,'swedeGreen'],[/Württemberg|Pfuhl/,'swedeYellow'],[/Thurn|Rosen/,'swedeWhite'],'swedeBlue'],[[/Bavarian|Werth/,'bavaria'],[/Imperial|Croats|Piccolomini|Siege|Salm|Leslie/,'imperial'],'burgundy']],
  lodi:[['republic'],['austria']],rivoli:[['republic'],['austria']],pyramids:[['republic'],['mamluk']],marengo:[['republic'],['austria']],
  austerlitz:[empire,[[/Kienmayer|Kolowrat|Liechtenstein/,'austria'],'russia']],jena:[empire,corps],eylau:[empire,['russia'],corps],friedland:[empire,['russia']],aspern:[empire,['austria']],wagram:[empire,['austria']],
  salamanca:[islanders,empire],vitoria:[[[/Spanish/,'spain'],'empire1804'],islanders],borodino:[[[/Poles|Poniatowski/,'poland'],[/Westphal/,'westphalia'],'empire1812'],[[/Guard|Tuchkov|Raevsky/,'russiaRed'],'russia']],
  dresden:[tricolor,allies],leipzig:[[[/Poniatowski/,'poland'],'empire1812'],allies],ligny:[['empire1815'],corps],waterloo:[[[/Nassau/,'nassau'],'britain'],['empire1815'],corps],
  bullrun:[north34,['starsBars']],shiloh:[north34,[[/Cleburne|Wood|Hindman/,'hardee'],[/Clark|Cheatham/,'polk'],[/Ruggles|Gladden|Chalmers|Jackson/,'bragg'],'starsBars']],
  antietam:[north34,lee],fredericksburg:[north34,lee],chancellorsville:[north34,lee],gettysburg:[north34,lee],vicksburg:[north34,[[/Bowen|Hébert|Moore|Baldwin|Shoup/,'vandorn'],'starsBars']],
  chickamauga:[north35,[[/Cleburne|Breckinridge|Stewart|Liddell/,'hardee'],[/Cheatham|Hindman/,'polk'],[/Hood|Longstreet|Kershaw|McLaws/,'virginia'],'starsBars']],
  chattanooga:[north35,[[/Cleburne|Bate|Stewart|Walker/,'hardee'],[/Cheatham/,'polk'],[/Hindman/,'bragg'],'starsBars']],wilderness:[north35,lee],petersburg:[north35,lee],
  gravelotte:[corps,['empire1854']],sedan:[corps,['empire1854']],dday:[['usa48'],['britain'],['balken']],omaha:[['usa48'],['balken']]
}
/** The flag of a unit by its army and name: a key of cloths, signum for the standards of Rome, or null. */
export function flagFor(id,[army,,name]){
  const list=carried[id]?.[army]||[null],hit=list.find(row=>Array.isArray(row)&&row[0].test(name))
  return hit?hit[1]:list.at(-1)
}
/** Flags with an eagle on the staff */
export const eagled=key=>/^empire/.test(key)
export function cloth(key){
  const canvas=Object.assign(document.createElement('canvas'),{width:W,height:H});cloths[key](pen(canvas.getContext('2d')))
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
/** All flags of keys on one picture, for the 3D view: cells from the top left, in their order. */
export function flagSheet(keys){
  const across=Math.min(4,keys.length),down=Math.ceil(keys.length/across),canvas=Object.assign(document.createElement('canvas'),{width:across*W,height:down*H}),c=canvas.getContext('2d')
  keys.forEach((key,i)=>{c.save();c.translate(i%across*W,Math.floor(i/across)*H);c.beginPath();c.rect(0,0,W,H);c.clip();cloths[key](pen(c));c.restore()})
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return {map,across,down}
}
export const known=key=>key===null||key==='signum'||key in cloths
/** The form of a cloth that hangs from the top of a staff at 0,0 and streams along +x, one high. */
export function clothForm(){
  const g=new T.PlaneGeometry(1.32,1,12,3).translate(.66,-.5,0),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*5.2+p.getY(i)*.7)*.1*Math.min(1,x*1.5));p.setY(i,p.getY(i)-x*x*.07)}
  g.computeVertexNormals();return g
}
