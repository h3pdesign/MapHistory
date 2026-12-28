import {surveyed} from './survey.js'
import {town} from './schwerinTown.js'
import {brickwork} from './brickgothic.js'
import {IRON,PLAIN,within} from './kit.js'

// The Schelf church of St Nicholas, a baroque cross of brick on the place of a Gothic one. Drawn along its own axis: u to the east, w to
// the south, metres from the middle of the cross; y 0 is the ground 46.1 m above the sea.
const turn=7.8,A=Math.cos(turn/57.29578),B=Math.sin(turn/57.29578),D=(u,w)=>[(u+1.65)*A-(w+.4)*B,(u+1.65)*B+(w+.4)*A]
const STONE='#d9c79c',PALE='#dcd6c6',GREEN='#9cc7b6',SLATES='#66615c'

export function church(k,{fine=true}={}){
  const b=brickwork(k,{D,turn,fine,brick:'#a9705c',deep:'#965c4b',copper:GREEN}),{c,P,side,sides,wall,ledge,roof,prism,clock,block,loose,strip}=b
  const item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** A tall window under a flat arch with a frame of yellow stone and iron bars. */
  const light=(f,u,y,w,h,kind='segment',back='pane')=>{if(fine)loose(STONE,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.17)-.17,u+s*(w/2+.17)+.17,y-.1,y+h-w*.15,.07);strip(f,kind==='segment'?[[u-w/2-.34,y+h-w*.12],[u-w*.22,y+h+.18],[u,y+h+.26],[u+w*.22,y+h+.18],[u+w/2+.34,y+h-w*.12]]:Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return [u-Math.cos(t)*(w/2+.17),y+h-w/2+Math.sin(t)*(w/2+.17)]}),.36,.09);block(f,u-w/2-.4,u+w/2+.4,y-.35,y-.05,.16)})
    if(fine&&back==='pane')loose('#c9ccc7',()=>{for(const v of [-w/6,w/6])strip(f,[[u+v,y],[u+v,y+h-.3]],.06,-.32);for(let q=y+.9;q<y+h-.4;q+=.9)strip(f,[[u-w/2,q],[u+w/2,q]],.05,-.31)});return [f.at(u),y,kind,w,h,.4,back]}
  /** Bands of brick at the end of a wall, between a stone foot and the beam of the cornice. */
  const rustic=(f,a,e,y0,y1)=>{b.paint(c.brick,()=>block(f,a,e,y0,y1,.12));if(fine)loose(c.deep,()=>{for(let y=y0+.9;y<y1-.3;y+=1.05)block(f,a-.02,e+.02,y,y+.14,.17)})}
  const cornice=(f,y,o=0)=>loose(STONE,()=>{block(f,-.1,f.long+.1,y-1.7,y-1.35,.2+o);block(f,-.25,f.long+.25,y-.45,y-.2,.45+o);block(f,-.4,f.long+.4,y-.2,y,.7+o);if(fine)for(let u=.3;u<f.long;u+=1.1)block(f,u,u+.35,y-.95,y-.45,.4+o)})
  item(['Schelf church','Schelfkirche'],['St Nicholas was built from 1708 to 1713 by Jacob Reutz and Leonhard Christoph Sturm. It is baroque, but it stands on the place of a Gothic hall church of about 1300, whose walls were found in excavations. The storm of 8 December 1703 had thrown down its spire.','St. Nikolai entstand von 1708 bis 1713 unter Jacob Reutz und Leonhard Christoph Sturm. Die Kirche ist barock, steht aber an der Stelle einer gotischen Hallenkirche aus der Zeit um 1300, deren Mauern Grabungen fanden. Der Sturm vom 8. Dezember 1703 hatte ihren Turmhelm herabgestürzt.'],()=>{
    const n=5.7,cut=2.1,L=13.6,arms=[[1,0,14.3],[0,1,L],[0,-1,13.7]],top=[0,0,21.2]
    for(const [x,y,l] of arms){
      // Each arm in its own axes: a along it, c to its right as seen from its end.
      const q=(a,d)=>[a*x-d*y,a*y+d*x],ring=[[n,n],[l-cut,n],[l,n-cut],[l,cut-n],[l-cut,-n],[n,-n]].map(p=>q(...p)),eave=14
      for(let i=1;i<ring.length;i++){let f=side(ring[i],ring[i-1]);const mid=D(...ring[i]),z=D(0,0);if((mid[0]-z[0])*f.n[0]+(mid[1]-z[1])*f.n[1]<0)f=side(ring[i-1],ring[i])
        const end=i===3,m=f.long/2,door=end&&y===1;wall(f,-3,eave,[...f.long>2.2?[light(f,m,door?6.6:4.4,i%2&&!end?2.1:end?2.4:1.6,door?5:7.2)]:[],...door?[light(f,m,.1,2.2,3.7,'round','door')]:[]]);ledge(f,1.9,{ink:STONE,h:.3,out:.25});b.paint(c.brick,()=>block(f,0,f.long,-3,1.9,.18));cornice(f,eave)
        if(f.long>4)for(const s of [[.05,1.05],[f.long-1.05,f.long-.05]])rustic(f,...s,2.2,12.3);else rustic(f,.02,.5,2.2,12.3),rustic(f,f.long-.5,f.long-.02,2.2,12.3)
        if(door&&fine)loose(PALE,()=>{for(const s of [-1,1])block(f,m+s*1.45-.25,m+s*1.45+.25,0,3.5,.35);strip(f,Array.from({length:9},(_,j)=>[m-2+j*.5,4.1+Math.sin(j/8*Math.PI)*.75]),.5,.42);k.cone(...f.at(m,.35),.6,.35,5.1,6.2,8);for(const s of [-1,1])k.cone(...f.at(m+s*1.15,.4),.42,.2,4.7,5.5,6)})
        const o=p=>[p[0]*1.05,p[1]*1.05,eave],r=[...q(l-6.2,0),20.9];roof(i===1?[o(ring[0]),o(ring[1]),r,top]:i===5?[o(ring[5]),o(ring[4]),r,top]:[o(ring[i-1]),o(ring[i]),r],{ink:GREEN,kind:PLAIN})
      }
    }
    for(const s of [1,-1]){const f=s>0?side([-10.4,5.7],[-5.7,5.7]):side([-5.7,-5.7],[-10.4,-5.7]);wall(f,-3,14,[light(f,f.long/2,4.4,1.8,7.2)]);cornice(f,14);ledge(f,1.9,{ink:STONE,h:.3,out:.25});roof([[-10.6,s*6.1,14],[-5.5,s*6.1,14],[0,0,21.2],[-10.6,0,21.2]],{ink:GREEN,kind:PLAIN});roof([[-5.7,s*6,14],[-5.8,s*5.8,14],[0,0,21.2]],{ink:GREEN,kind:PLAIN})
      const e=s>0?side([-10.4,4],[-10.4,5.7]):side([-10.4,-5.7],[-10.4,-4]);wall(e,-3,14.6)}
  })
  item(['Tower','Turm'],['The square tower stands before the west arm. Above a dome of copper a small lantern carries the spire.','Der quadratische Turm steht vor dem Westarm. Über einer kupfernen Haube trägt eine kleine Laterne die Spitze.'],()=>{
    const X=-14.5,H=4.25;sides([[X-H,H],[X+H,H],[X+H,-H],[X-H,-H]]).forEach((f,i)=>{
      const m=H,e=i===1;wall(f,-3,32,[...e?[]:i===3?[light(f,m,.1,2.4,4.4,'round','door'),light(f,m,6.6,2,5)]:[light(f,m,4,2,7.4)],...e?[]:[light(f,m,16.2,2,5.4,'round','dark')],light(f,m,24.2,1.7,3.6,'round','dark')]);ledge(f,1.9,{ink:STONE,h:.3,out:.25});cornice(f,14);cornice(f,23.2,-.1);cornice(f,32.2)
      for(const [y0,y1] of [[2.2,12.3],[14,21.5],[23.2,30.5]])for(const s of [[.02,1.1],[2*H-1.1,2*H-.02]])rustic(f,...s,y0,y1);clock(f,m,29.4,.95,.1,{ink:'#e3dcc8',gold:'#4a3f33'})
      if(fine&&!e)loose('#4b443c',()=>{for(let y=16.6;y<20.6;y+=.55)k.quad(P(f,m-.95,y,-.12),P(f,m+.95,y,-.12),P(f,m+.95,y+.35,-.36),P(f,m-.95,y+.35,-.36))})
    })
    prism(X,0,[[5,32.1],[4.5,32.6],[4.4,33.6],[4.1,34.9],[3.3,36.1],[2.2,36.9],[1.7,37.1]],{ink:GREEN,kind:PLAIN,roof:true});prism(X,0,[[1.6,37],[1.5,38.6],[2,38.8],[2,39.1],[1.6,39.3],[1.25,40.6],[.04,50.4]],{ink:SLATES,kind:PLAIN,roof:true})
    const [x,z]=D(X,0);loose('#c9a24a',()=>{k.cone(x,z,.06,.32,50.2,50.6,7);k.cone(x,z,.32,.05,50.6,51,7);k.beam([x,50.4,z],[x,52.4,z],.08);k.beam([x-.5,51.9,z],[x+.5,51.9,z],.06,.3)},IRON);
  })
}
const RING=[[-20,-6],[-20,6],[-6,7],[-6,15],[7,15],[16,7],[16,-7],[7,-15],[-6,-15],[-6,-7]].map(p=>D(...p)),mine=b=>b.foot.some(r=>within(RING,...[0,1].map(i=>r.reduce((s,p)=>s+p[i],0)/r.length)))
export const castle=surveyed({
  id:'schwerinschelf',region:'schwerindom',office:'mv',survey:190,spot:[11.41771,53.63242],zero:46.1,name:['Schelf church, Schwerin','Schelfkirche Schwerin'],place:['Schwerin, Germany','Schwerin, Deutschland'],
  stages:[[2026,['Today','Heute'],['The baroque church of 1713 on the site of a Gothic one, in the middle of the Schelfstadt.','Die barocke Kirche von 1713 an der Stelle einer gotischen, mitten in der Schelfstadt.']]],
  home:[[-2,21,0],205,20,135],mini:{view:[[-2,14,0],205,20,110],foot:-3},table:[0,0,50,215],
  sights:[[['Tower','Turm'],[-15,24,0],275,10,85],[['Four short arms','Vier kurze Arme'],[2,10,0],150,34,75],[['Schelfstadt','Schelfstadt'],[10,6,0],40,32,230]],
  story:[
    ['A church has stood on the Schelfe since the early 13th century. Digs showed that a Gothic hall church followed about 1300 to 1320. In the storm of 8 December 1703 its spire fell.','Auf der Schelfe steht seit dem frühen 13. Jahrhundert eine Kirche. Grabungen zeigten, dass um 1300 bis 1320 eine gotische Hallenkirche folgte. Im Sturm vom 8. Dezember 1703 stürzte ihr Turmhelm herab.'],
    ['The new church was begun in 1708 by Jacob Reutz and completed in 1713 by Leonhard Christoph Sturm: a cross with short arms of even length and a tower at the west.','Die neue Kirche begann 1708 Jacob Reutz, 1713 vollendete sie Leonhard Christoph Sturm: ein Kreuz mit kurzen, gleich langen Armen und einem Turm im Westen.']],
  about:['The church is drawn by hand: outline and most heights follow the official 3D survey and the surface model, windows, portals and stone corners follow photographs by scale. The height of the spire is estimated. Nothing is shown of the Gothic church before it. The houses around have their measured walls and roofs, but windows and timbers by rule. The inside is not shown.','Die Kirche ist von Hand gezeichnet: Grundriss und die meisten Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell, Fenster, Portale und Eckquader maßstäblich Fotografien. Die Höhe der Turmspitze ist geschätzt. Von der gotischen Kirche davor ist nichts gezeigt. Die Häuser ringsum haben ihre gemessenen Mauern und Dächer, Fenster und Fachwerk aber nach Regeln. Das Innere wird nicht gezeigt.'],
  sources:[['Church in Mecklenburg-Vorpommern: Schelfkirche','https://www.kirche-mv.de/schwerin-st-nikolai-schelfgemeinde/schelfkirche'],['Landtag Mecklenburg-Vorpommern: World Heritage walk','https://www.landtag-mv.de/fileadmin/Publikationen/Publikationen_Archiv/Welterberundgang.pdf']],
  look:{wall:['#e2d8c4',6],without:[[-900,-900],[-900,900],[900,900],[900,-900]]},
  more(k,ground,p,data){church(k);town(k,data,{timbered:()=>.25,skip:mine})}
})
