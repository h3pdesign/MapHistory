import {ASHLAR,CLOTH,DARK,PAVING,PLAIN,WOOD,arc,frame,rect} from './kit.js'
import {face,mason,side} from './facade.js'
import {chance} from './ruin.js'
import {land} from './pharosCity.js'

// What came after the lighthouse: the tower broken by the earthquake of 1303, the heap of stones that was left after 1375, and the fort that
// Sultan Qaitbay built beside it from 1477 on. Lines of the fort from a satellite picture, heights published or estimated.
const STONE='#d8cdb3',PALE='#e2d8bf',square=h=>[[-h,h],[h,h],[h,-h],[-h,-h]]

/** The broken tower: walls and core in upright pieces, each with a height of its own. top(x, z): how high the walls stand there. */
export function broken(k,top,{stones=200,far=30,seed=1,floors=true}={}){
  const u=k.using,{roll}=k
  // Courses run through from piece to piece: u and v follow from the place, for stones twice as large as usual.
  const from=new Map([...k.sheets.values()].map(s=>[s,s.n]))
  u({ink:STONE,kind:ASHLAR},()=>{
    for(const [half,low,thick,n,cut] of [[13.3,2.032,2.6,17,0],[8.7,0,1.2,9,5]])for(let q=0;q<4;q++)for(let i=0;i<n;i++){
      const at=(t,h,y)=>{const a=-h+2*h*t,[x,z]=[[a,h],[h,-a],[-a,-h],[-h,a]][q];return [x,y,z]},m=at((i+.5)/n,half,0),y=Math.max(6,top(m[0],m[2])-cut+2.2*chance(i,q,seed)+1.4*chance(i*3,q+7,seed)),e=1-Math.min(1,(y-5)/62),out=(low&&2)*e
      const row=(h,w,v)=>[at(i/n,h,v),at((i+1)/n,h,v),at((i+1)/n,h-w,v),at(i/n,h-w,v)];k.sweep([row(half+low,thick+low*.5,4),row(half+out,thick+out*.5,y)])
    }
  })
  for(const s of k.sheets.values())for(let i=from.get(s)||0;i<s.n;i++){const [x,y,z]=s.at.subarray(i*3,i*3+3),[a,b,c]=s.normal.subarray(i*4,i*4+3).map(Math.abs);s.uv[i*2]=(a>c?z:x)/2;s.uv[i*2+1]=(b>90?z:y)/2}
  if(floors)u({ink:PALE,kind:PAVING},()=>{for(let l=0;l<8;l++)for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const y=11+7*l;if(top(a*5,b*5)-6>y)k.solid(rect(frame(a*3.8,b*3.8),7.2,7.2),y-.8,y)}})
  // Blocks that fell, thick at the foot and thinner further out.
  k.using({ink:'#cfc3a6',kind:PLAIN,loose:true},()=>{for(let i=0;i<stones;i++){
    const a=roll()*6.283,r=(i%3?16:4)+far*roll()**1.7,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.7+roll()*1.7,y=Math.abs(x)<23&&Math.abs(z)<23?5:Math.max(-.6,land(x,z,0,1400)),up=y+Math.max(0,1-Math.abs(r-17)/12)*5*roll()
    const f=frame(x,z,roll()*180),l=s*1.3,w=s*.7,h=s*.6,tip=(roll()-.5)*.9,c=[[-l,-w],[l,-w],[l,w],[-l,w]].map(([p,q])=>[f.x+p*f.ux-q*f.uz,p*tip,f.z+p*f.uz+q*f.ux]),low=c.map(([x,d,z])=>[x,up+d-.5,z]),high=c.map(([x,d,z])=>[x,up+d+h,z]);k.sweep([low,high])}})
}

export function fort(k,ground,{person,ship}){
  const u=k.using,{roll}=k,m=mason(k,{stone:PALE,trim:'#eadfc6',roof:'#8d7a5e'}),{block,arch,loose}=m,Y=3
  const named=(name,text,draw)=>u({item:{name,text}},draw),wall=draw=>u({ink:PALE,kind:ASHLAR},draw),crest={thick:.7,breast:.5,high:1,merlon:.95,gap:.6,loops:false}
  // ------------------------------------------------------------------ Walls by the sea
  const RING=[[-8,149],[89,141],[97,115],[95,64],[69,12],[29,12],[-30,60]],inner=[[2,140],[82,133],[88,113],[86,68],[63,20.5],[33,20.5],[-20,63]]
  named(['Walls by the sea','Mauern am Meer'],['The outer wall follows the edge of the rock. Its walk held soldiers and guns against the Ottoman fleet that the sultan feared. Line after a satellite picture, height about eight metres.','Die äußere Mauer folgt dem Rand des Felsens. Auf ihrem Gang standen Soldaten und Geschütze gegen die osmanische Flotte, die der Sultan fürchtete. Verlauf nach einem Satellitenbild, Höhe rund acht Meter.'],()=>{
    const gate=[[42,145],Y+.3,'pointed',3,4.4,1.6,'door'],guns=[];for(let i=0;i<RING.length;i++){const p=RING[i],q=RING[(i+1)%RING.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(i)for(let s=7;s<l-5;s+=8)guns.push([[p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l],Y+2.6,'slit',.5,1.6,1])}
    wall(()=>{k.solid(RING,-2,Y+8,{out:.7,holes:[inner],top:['#d9ccaf',PAVING],openings:[gate,...guns]});k.parapet(RING,Y+8,crest)})
    for(const [x,z,r] of [[30,16,6],[-28,74,4],[-24,102,4],[-17,125,4.4],[-7,146,6],[20,146.6,4.2],[62,143.4,4.2],[88,140,5]])wall(()=>{const t=arc(x,z,r,0,360,20);k.solid(t,-2,Y+9.4,{out:.4,top:['#d9ccaf',PAVING],openings:[0,90,180,270].map(b=>[b,Y+4,'slit',.4,1.6,1])});k.parapet(t,Y+9.4,crest)})
  })
  // ------------------------------------------------------------------ The keep
  const [KX,KZ]=[44.3,51.6],h=15,K=square(h).map(([x,z])=>[KX+x,KZ+z]),TOP=Y+17
  named(['Keep of Sultan Qaitbay','Hauptturm des Sultans Qaitbay'],['Three storeys, 30 metres on each side and 17 metres high, with round towers on the corners and a mosque inside. Tradition says that it stands on the foundations of the lighthouse. The French excavators look for those some dozens of metres further north-west, on an islet that sank into the sea.','Drei Geschosse, 30 Meter auf jeder Seite und 17 Meter hoch, mit runden Türmen an den Ecken und einer Moschee im Inneren. Nach der Überlieferung steht er auf den Fundamenten des Leuchtturms. Die französischen Ausgräber suchen diese einige Dutzend Meter weiter nordwestlich, auf einer Insel, die im Meer versank.'],()=>{
    const open=[],F=[[K[0],K[1]],[K[1],K[2]],[K[2],K[3]],[K[3],K[0]]].map(([a,b])=>face(a,b))
    F.forEach((f,i)=>{for(const [y,n,w,t] of [[Y+3.2,4,.6,1.6],[Y+8,5,1.1,2.1],[Y+12.6,5,1.1,2.1]])for(let j=0;j<n;j++){const s=5.2+(f.long-10.4)*j/(n-1);if(i===0&&Math.abs(s-15)<3.4)continue;open.push([f.at(s),y,y<Y+4?'slit':'pointed',w,t,1,'dark'])}})
    open.push([F[0].at(15),Y+.4,'pointed',2.6,4.6,1.6,'door'])
    wall(()=>{k.solid(K,Y-3,TOP,{top:['#d9ccaf',PAVING],openings:open});k.parapet(K,TOP,{...crest,high:1.3})})
    for(const [x,z] of K)wall(()=>{const t=arc(x,z,3.5,0,360,24);k.solid(t,Y-3,TOP+4.2,{out:.25,top:['#d9ccaf',PAVING],openings:[Y+5,Y+11,TOP+1].flatMap(y=>[0,90,180,270].map(b=>[b+20,y,'slit',.35,1.5,1]))});k.corbels(t,TOP+3.3,{out:.7,high:.8,wide:.3,every:.9});const c=arc(x,z,4.2,0,360,24);k.solid(c,TOP+4.1,TOP+4.5,{top:['#d9ccaf',PAVING]});k.parapet(c,TOP+4.5,{...crest,thick:.5,merlon:.8})})
    // Portal of red granite from the old ruin, a balcony with openings for pouring above it, and a band of stone around the tower.
    const f=F[0];loose('#a8705f',PLAIN,()=>{for(const s of [-1,1])block(f,15+s*2-.4,15+s*2+.4,Y,Y+5.6,.35);block(f,12.6,17.4,Y+5.6,Y+6.4,.4)})
    loose(PALE,ASHLAR,()=>{block(f,12.8,17.2,Y+9.4,Y+13,1.5);for(let i=0;i<4;i++)block(f,13+i*1.28,13.4+i*1.28,Y+8.2,Y+9.4,1.4,-.1,.1)});loose('#2a221b',DARK,()=>{for(let i=0;i<3;i++)block(f,13.6+i*1.2,14.1+i*1.2,Y+10.6,Y+12,1.53,1.4)})
    loose('#cbbb98',PLAIN,()=>{for(const f of F)for(const y of [Y+7.1,Y+11.7,TOP-.4])block(f,0,f.long,y,y+.28,.14)})
  })
  named(['Minaret','Minarett'],['The mosque in the keep had a slender minaret on the roof. British shells brought it down in July 1882. Its form is estimated.','Die Moschee im Hauptturm hatte ein schlankes Minarett auf dem Dach. Britische Granaten zerstörten es im Juli 1882. Seine Form ist geschätzt.'],()=>{
    const x=KX+5,z=KZ+7,y=TOP;wall(()=>{k.solid(rect(frame(x,z),4,4),y-.2,y+4);k.solid(arc(x,z,1.7,22.5,382.5,8),y+4,y+10);k.solid(arc(x,z,2.3,22.5,382.5,8),y+10,y+10.5);k.solid(arc(x,z,1.15,0,360,12),y+10.5,y+14);k.solid(arc(x,z,1.6,0,360,12),y+14,y+14.4)})
    loose(PALE,PLAIN,()=>{k.cone(x,z,.7,.95,y+14.4,y+15.4,12);k.cone(x,z,.95,.2,y+15.4,y+17,12);k.cone(x,z,.06,.03,y+17,y+18.4,5);for(const [r,h] of [[2.2,10.5],[1.5,14.4]])for(let i=0;i<8;i++){const a=(i+.5)/8*6.283,b=(i+1.5)/8*6.283;k.beam([x+Math.sin(a)*r,y+h+.7,z-Math.cos(a)*r],[x+Math.sin(b)*r,y+h+.7,z-Math.cos(b)*r],.12)}})
    const d=[KX-5,KZ-4];loose(PALE,PLAIN,()=>{k.cone(...d,3.4,3.4,y,y+1.4,20);for(let i=0;i<6;i++){const a=i/6*1.45,b=(i+1)/6*1.45;k.cone(...d,3.2*Math.cos(a),3.2*Math.cos(b),y+1.4+3.4*Math.sin(a),y+1.4+3.4*Math.sin(b),20,{under:false,over:false})}})
  })
  loose('#c9b894',PAVING,()=>k.solid([[2,140],[82,133],[88,113],[86,68],[63,20.5],[33,20.5],[-20,63]].reverse(),1,Y+.12))
  named(['Rooms for soldiers','Räume der Soldaten'],['A row of vaulted rooms along the western wall. Number and size are estimated.','Eine Reihe gewölbter Räume an der Westmauer. Anzahl und Größe sind geschätzt.'],()=>{const a=[-14.5,72],b=[2,130],row=[a,b,[b[0]+7,b[1]-2],[a[0]+7,a[1]-2]],f=face(row[2],row[3]);wall(()=>{k.solid(row,Y-1,Y+4.6,{top:['#d9ccaf',PAVING],openings:Array.from({length:9},(_,i)=>[f.at(4+i*6.4),Y+.2,'pointed',1.8,2.9,1.2,'door'])})})})
  // Blocks of the lighthouse in the sea, some still above the waves, and the old pier made of them.
  named(['Stones of the lighthouse','Steine des Leuchtturms'],['Thousands of blocks still lie under water before the fort, some of 70 to 80 tonnes. Since 1994 French and Egyptian divers have recorded about 5,000 of them.','Tausende Blöcke liegen noch vor dem Fort unter Wasser, einige 70 bis 80 Tonnen schwer. Seit 1994 haben französische und ägyptische Taucher rund 5000 davon erfasst.'],()=>u({ink:'#a89c84',kind:PLAIN,loose:true},()=>{for(let i=0;i<170;i++){const a=roll()*6.283,r=6+46*Math.sqrt(roll()),x=Math.cos(a)*r+4,z=Math.sin(a)*r-6,g=ground(x,z);if(g>2)continue;const s=1+roll()*1.6,y=Math.max(g,-1.9+roll()*1.7);k.solid(rect(frame(x,z,roll()*180),s*1.8,s),y-1.2,y+s*.5)}}))
  for(const [x,z] of [[40,120],[46,116],[34,104],[60,122],[20,128],[43,152],[48,156],[70,110]])person(x,z,roll()*360,{y:z<148?Y+.12:Math.max(1,ground(x,z)),coat:['#e8e0cf','#7d3f2f','#3f5a6a','#c9b28a'][Math.floor(roll()*4)]})
  loose('#c23b2c',CLOTH,()=>{const [x,z]=K[2];k.cone(x,z,.12,.07,TOP+4.5,TOP+12,6);const q=[[x,TOP+11.8,z],[x+4.2,TOP+11.3,z+1],[x+4.1,TOP+9.4,z+1],[x,TOP+9.7,z]];k.quad(...q);k.quad(...q.reverse())})
}
