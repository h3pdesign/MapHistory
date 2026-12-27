import {arc,ASHLAR,DARK,IRON,PAVING,PLAIN,PLASTER,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {props} from './props.js'
import {southern} from './southern.js'

// Castel del Monte. The middle, the direction (portal at 95.7 degrees) and the widths come from data/plans/casteldelmonte.txt; thickness of
// the walls, rooms and doors from the plan in Cummings 1901. Heights and every opening are read from photographs of all fronts,
// scaled by the 10.2 m of wall between two towers. Level 0 is the threshold of the portal and the floor of the courtyard.
const EAST=95.7,WALL=20.05,YARD=8.75,TOWER=23.65,DRUM=3.95,TOP=17.9,HIGH=21.3,BELT=9.15,FOOT=-2.5
const across=(r)=>2*r*Math.tan(Math.PI/8),soft=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const ring8=(x,z,apothem)=>arc(x,z,apothem/Math.cos(Math.PI/8),EAST+22.5,EAST+382.5,8)
export function land(x,z,natural){
  const d=Math.hypot(x,z),a=Math.atan2(x,-z)*57.3-EAST,east=Math.cos(a/57.3)
  // Bare rock comes up to the walls except before the portal.
  const near=FOOT-.2+(1-soft(east,.1,.75))*(.75+Math.sin(x*.5)*Math.cos(z*.42)*.35)*(1-soft(d,23,27.5))-Math.max(0,d-37)*.12
  return near+(natural-near)*soft(d,55,150)
}

export function build(k,ground){
  const {person,tree,rock,loose}=props(k,ground),{pine}=southern(k,ground),{roll}=k,u=k.using
  const STONE='#e3d4b2',PALE='#e6dac0',PINK='#dcc4ae',DEEP='#b99c86',m=mason(k,{stone:STONE,trim:PALE,metal:'#4a4640'}),{block,ledge,arch}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),pale=draw=>loose({ink:PALE,kind:PLAIN},draw),pink=draw=>loose({ink:PINK,kind:PLASTER},draw)
  const walls=Array.from({length:8},(_,i)=>side(0,0,WALL,EAST+i*45,across(WALL)))
  // The courtyard as somebody sees it who stands in it. 0 east, then to the south.
  const yard=Array.from({length:8},(_,i)=>{const f=side(0,0,YARD,EAST+i*45,across(YARD));return face(f.at(f.long),f.at(0))})
  const spot=(f,v,y,o=0)=>{const [x,z]=f.at(v,o);return [x,y,z]}
  /** The outline of a pointed arch between v-w/2 and v+w/2 from the foot y. */
  const tip=(w,y,spring,n=6)=>{const e=[[-w/2,y],[w/2,y]];for(let i=0;i<=n;i++){const t=i/n*Math.PI/3;e.push([-w/2+w*Math.cos(t),spring+w*Math.sin(t)])}return [...e,...e.slice(2,-1).reverse().map(([a,b])=>[-a,b])]}
  const pipe=(f,points,w,o,h=w)=>{for(let i=0;i<points.length-1;i++)k.beam(spot(f,...points[i],o),spot(f,...points[i+1],o),h,w)}
  const pointed=(f,v,w,spring,n=7)=>{const e=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI/3;e.push([v-w/2+w*Math.cos(t),spring+w*Math.sin(t)])}return [...e,...e.slice(0,-1).reverse().map(([a,b])=>[2*v-a,b])]}
  const disc=(x,y,r,n=9)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r])
  /** A window of the upper floor with tracery: lobed lights under a rosette of six rings. */
  const traced=(f,v,y,n=2)=>{
    const w=n===3?2.3:1.62,spring=y+(n===3?1.55:1.3),high=spring+w*.866-y
    loose({ink:PALE,kind:PLAIN},()=>{
      const l=w/n,lobe=q=>[[q+l*.44,y+1.02],...Array.from({length:4},(_,i)=>[q+Math.cos(-.3+i*.45)*l*.2+l*.2,y+1.12+Math.sin(-.3+i*.45)*l*.2]),...Array.from({length:7},(_,i)=>[q+Math.cos(.5+i*.357)*l*.24,y+1.02+l*.42+Math.sin(.5+i*.357)*l*.24]),...Array.from({length:4},(_,i)=>[q+Math.cos(2.09+i*.45)*l*.2-l*.2,y+1.12+Math.sin(2.09+i*.45)*l*.2]),[q-l*.44,y+1.02]]
      const edge=[[-w/2-.05,y+1.02],...Array.from({length:n},(_,i)=>lobe(-w/2+l*(i+.5)).reverse()).flat(),[w/2+.05,y+1.02],...tip(w+.1,y+1.02,spring).slice(2)],r=n===3?.4:.33,c=spring+w*(n===3?.36:.38),holes=[disc(0,c,r*.33,8),...Array.from({length:6},(_,i)=>disc(Math.cos(i*1.0472+.52)*r*.98,c+Math.sin(i*1.0472+.52)*r*.98,r*.36,8))]
      k.plate(f.frame(v,-.28),edge,holes,.16)
    })
    loose({ink:'#4a443c',kind:IRON},()=>{for(let i=1;i<n;i++)block(f,v-w/2+w*i/n-.05,v-w/2+w*i/n+.05,y,y+1.1,-.2,-.3);for(let i=0;i<n;i++){const l=w/n,a=v-w/2+l*i;for(const s of [.33,.67])block(f,a+l*s-.012,a+l*s+.012,y,y+1.05,-.3,-.33);for(const s of [.35,.7])block(f,a,a+l,y+s-.012,y+s+.012,-.3,-.33)}})
    pink(()=>{for(const [e,o,t] of [[w+.26,.03,.2],[w+.62,.09,.16]])pipe(f,pointed(f,v,e,spring-.02),t,o,.2);for(const s of [-1,1])for(const e of [w/2+.13,w/2+.32]){const [x,z]=f.at(v+s*e,.02);k.cone(x,z,.09,.09,y+.12,spring-.22,8);k.cone(x,z,.08,.14,spring-.22,spring-.02,8);k.cone(x,z,.13,.09,y,y+.13,8)}ledge(f,v-w/2-.62,v+w/2+.62,y-.24,.22,.16);for(let i=0;i<9;i++)block(f,v-w/2-.6+(w+1.2)*i/8.6,v-w/2-.48+(w+1.2)*i/8.6,y-.4,y-.24,.14)})
    pale(()=>{const a=v-w/2-.62,b=v+w/2+.62,t=y+high+.5;block(f,a,b,t,t+.12,.09);block(f,a,a+.12,y,t,.07);block(f,b-.12,b,y,t,.07)})
    return [f.at(v),y,'pointed',w,high,.55,'pane']
  }
  /** The narrow windows of the ground floor in a deep splay of coral-red breccia. */
  const splay=(f,v,y)=>{pink(()=>{arch(f,v,y,y+1.95,.55,.42,.015,10)});loose({ink:'#4a342a',kind:IRON},()=>{for(const s of [-.14,.14])block(f,v+s-.015,v+s+.015,y+.45,y+2.05,-.7,-.74);for(let i=1;i<5;i++)block(f,v-.33,v+.33,y+.3+i*.36,y+.33+i*.36,-.7,-.74)});loose({ink:STONE,kind:ASHLAR},()=>{const e=[[-.55,y],[.55,y],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*.55,y+1.95+Math.sin(i/8*Math.PI)*.55])],h=[[-.33,y+.4],[.33,y+.4],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*.33,y+1.85+Math.sin(i/8*Math.PI)*.33])];for(let i=0;i<e.length;i++){const j=(i+1)%e.length;k.quad(spot(f,v+e[i][0],e[i][1],0),spot(f,v+e[j][0],e[j][1],0),spot(f,v+h[j][0],h[j][1],-.72),spot(f,v+h[i][0],h[i][1],-.72))}});return [f.at(v),y,'round',1.12,2.52,.95,'dark']}
  const mid=across(WALL)/2,half=across(YARD)/2

  u({ink:STONE},()=>{
    /* ---- The eight walls around the court ---- */
    const outer=walls.flatMap((f,i)=>i===0?[[f.at(mid),0,'pointed',2.9,5.45,1.05,'stone'],traced(f,mid,11.1),...[-4.42,4.42].map(s=>[f.at(mid+s),BELT+.35,'round',1.2,7,.5,'stone'])]:[...i===4?[]:[splay(f,mid,3.5)],traced(f,mid,10.5,i===6?3:2)])
    const DOORS=[2,5,7],HIGHS=[0,3,5],EYES=[0,3,4],SLITS=[1,6]
    const inner=yard.flatMap((f,i)=>[
      ...DOORS.includes(i)?[[f.at(half),.05,i===7?'round':'pointed',i===7?1.75:1.8,i===7?3.6:3.75,1.5,'dark']]:[],...EYES.includes(i)?[[f.at(half),4.9,'round',1.5,1.5,.8,'stone']]:[],...SLITS.includes(i)?[-.85,.85].map(s=>[f.at(half+s),4.3,'round',.45,1.7,.8,'dark']):[],
      ...HIGHS.includes(i)?[[f.at(half),9.45,'rect',1.2,2.35,1,'dark'],[f.at(half),14.25,'round',.5,1.35,.8,'dark']]:[-1.05,1.05].map(s=>[f.at(half+s),13.9,'round',.48,1.45,.8,'dark'])])
    named(['Octagon','Achteck'],['Eight rooms on each of two floors, all of the same shape, around an octagonal court. In January 1240 Frederick II ordered lime, stone and “everything necessary” for it.','Acht gleiche Räume auf jedem der beiden Geschosse um einen achteckigen Hof. Im Januar 1240 befahl Friedrich II., Kalk, Steine und „alles Notwendige“ dafür zu beschaffen.'],()=>{
      k.solid(ring8(0,0,WALL),-6,TOP,{holes:[ring8(0,0,YARD).reverse()],openings:outer.filter(Boolean),yard:inner.filter(o=>o[1]!==4.9),top:['#d3c9b3',PAVING]})
      // The belt that divides the floors, and the low rims of the roof.
      walls.forEach((f,i)=>pale(()=>{const e=i?[[3,mid*2-3]]:[[3,mid-3.7],[mid+3.7,mid*2-3]];for(const [a,b] of e){block(f,a,b,BELT-.1,BELT+.14,.16);block(f,a,b,BELT-.2,BELT-.1,.08)}block(f,3,mid*2-3,TOP-.16,TOP+.02,.05)}))
      pale(()=>{const r=ring8(0,0,YARD);k.band(r,0,k.lengthOf(r),.05,.55,TOP-.05,TOP+.42);const q=ring8(0,0,WALL-1);k.band(q,0,k.lengthOf(q),-.12,.12,TOP,TOP+.12)})
    })
    /* Rooms, seen where the castle is cut open */
    for(let i=0;i<8;i++){
      const o=side(0,0,17.45,EAST+i*45,across(17.45)-1.1),n=side(0,0,11.2,EAST+i*45,across(11.2)-1.1),box=[o.at(0),o.at(o.long),n.at(n.long),n.at(0)]
      u({ink:i%2?'#dccdab':'#e2d6bb',kind:ASHLAR},()=>{for(const [a,b] of [[.02,7.6],[9,16.4]])k.solid(box,a,b,{inside:true})})
      loose({ink:PINK,kind:PLAIN,part:'core'},()=>{for(const [a,b,r] of [[0,4.6,.34],[9,13.2,.2]])for(const f of [o,n])for(const s of [-1,1]){const [x,z]=f.at(f.long/2+s*3.05,f===o?-.35:.35);if(f===n&&f.long<6.8)continue;k.column(x,z,r,a,b)}})
      loose({ink:PALE,kind:PLAIN,part:'core'},()=>{for(const [y,t] of [[4.6,7.5],[13.2,16.3]])for(const s of [-1,1])for(const g of [1,-1]){const a=o.at(o.long/2+s*3,-.3),b=n.at(n.long/2+s*g*2.9,.3),e=8,p=j=>{const c=j/e,h=Math.sin(c*Math.PI);return [a[0]+(b[0]-a[0])*c,y+(t-y)*h**.8,a[1]+(b[1]-a[1])*c]};for(let j=0;j<e;j++)k.beam(p(j),p(j+1),.28,.3)}})
    }

    /* ---- The towers ---- */
    for(let i=0;i<8;i++){
      const b=EAST+22.5+i*45,a=b*Math.PI/180,x=Math.sin(a)*TOWER,z=-Math.cos(a)*TOWER,stair=[1,3,6].includes(i),r=ring8(x,z,DRUM),out=[-22.5,22.5,67.5,-67.5]
      const f=q=>side(x,z,DRUM,b+q,across(DRUM)),slit=(q,s,y,h=1.35)=>[f(q).at(f(q).long/2+s),y,'slit',.11,h,.8]
      named(stair?['Tower with a winding stair','Turm mit Wendeltreppe']:['Tower','Turm'],stair?['Three of the eight towers hold winding stairs of 44 steps that turn to the left, unlike in most castles.','Drei der acht Türme enthalten Wendeltreppen mit 44 Stufen, die sich anders als in den meisten Burgen nach links drehen.']:['Eight octagonal towers stand at the corners. Some hold washrooms with running water, fed from cisterns under the roofs.','Acht achteckige Türme stehen an den Ecken. Einige enthalten Waschräume mit fließendem Wasser aus Zisternen unter den Dächern.'],()=>{
        k.solid(r,-6,HIGH,{top:['#cfc5af',PAVING],openings:[slit(out[0],.2,12.2),slit(out[1],-.3,2.6),slit(out[1],.35,18.2),slit(out[0],-.5,4.4,1.1),slit(out[2],.1,6.2),slit(out[3],0,15.3),slit(out[2],-.2,16.6,1.1)]})
        k.solid(ring8(x,z,DRUM+.24),-6,.12,{out:.12})
        for(const [o0,y0,y1,o1] of [[.26,.1,.3,.34],[.14,.3,.46,.2]])pale(()=>k.band(r,0,k.lengthOf(r),-.05,Math.max(o0,o1),y0,y1))
        pale(()=>{k.band(r,0,k.lengthOf(r),-.05,.09,BELT-.2,BELT-.08);k.band(r,0,k.lengthOf(r),-.05,.18,BELT-.08,BELT+.14);k.band(r,0,k.lengthOf(r),-.6,.06,HIGH-.14,HIGH+.05)})
        u({ink:'#e6dcc4',kind:ASHLAR},()=>k.solid(arc(x,z,1.55,0,360,16),.02,stair?17.6:8,{inside:true}))
        if(stair)loose({ink:PALE,kind:PLAIN,part:'core'},()=>{k.cone(x,z,.16,.16,0,17.4,8);for(let j=0;j<72;j++){const t=-j*.32,q=t-.36;k.solid([[x,z],[x+Math.sin(t)*1.55,z-Math.cos(t)*1.55],[x+Math.sin(q)*1.55,z-Math.cos(q)*1.55]],j*.235,j*.235+.24)}})
        // The way out to the roof and the open shaft in each tower's platform.
        const g=side(x,z,0.01,b+180,.9);loose({ink:'#2a221b',kind:DARK},()=>{if(i!==4)k.lid(arc(x,z,1.3,0,360,16),HIGH+.03);k.lid([g.at(.05,0),g.at(.85,0),g.at(.85,DRUM),g.at(.05,DRUM)],HIGH+.035)})
        pale(()=>{if(i!==4){const c=arc(x,z,1.3,b+212,b+508,18);k.band(c,0,k.lengthOf(c,false),0,.22,HIGH,HIGH+.16,{closed:false})}})
      })
    }

    /* ---- The portal ---- */
    named(['Portal','Portal'],['Ancient temple and Gothic gate in one: fluted pilasters and a pediment frame a pointed arch. It is cut from coral-red breccia. A portcullis ran behind it, worked from the room above.','Antiker Tempel und gotisches Tor in einem: Kannelierte Pilaster und ein Giebel rahmen einen Spitzbogen. Es ist aus korallenroter Brekzie gehauen. Dahinter lief ein Fallgitter, das aus dem Raum darüber bedient wurde.'],()=>{
      const f=walls[0],c=mid,P=draw=>loose({ink:PINK,kind:PLASTER},draw),p=(v,y,o)=>spot(f,c+v,y,o)
      P(()=>{
        // The field of breccia around the arch, cut out like the wall behind it.
        k.plate(f.frame(c,.06),[[-3.25,0],[3.25,0],[3.25,6.35],[-3.25,6.35]],[tip(2.9,.02,2.95)],.16)
        for(const s of [-1,1]){
          const a=c+s*3.02;block(f,a-.33,a+.33,0,.5,.42);block(f,a-.36,a+.36,.5,.62,.46);block(f,a-.27,a+.27,.62,5.5,.26);for(let i=0;i<4;i++)block(f,a-.25+i*.145,a-.18+i*.145,.75,5.35,.34)
          block(f,a-.3,a+.3,5.5,5.62,.36);block(f,a-.3,a+.3,5.62,6.2,.46,-.05,.28);for(const q of [-.24,0,.24])block(f,a+q-.08,a+q+.08,5.68,5.98,.5,-.05,.36);block(f,a-.38,a+.38,6.2,6.35,.52)
          // Jambs of the arch: two shafts, leaves, and the stumps where two lions sat.
          for(const [q,o,r] of [[1.62,.2,.11],[1.36,-.12,.1],[1.2,-.4,.1]]){const [x,z]=f.at(c+s*q,o);k.cone(x,z,.16,r,.1,.35,9);k.cone(x,z,r,r,.35,2.9,9);k.cone(x,z,r,.2,2.9,3.2,9)}
          block(f,c+s*1.62-.26,c+s*1.62+.26,3.2,3.36,.38,-.2);block(f,c+s*1.68-.2,c+s*1.68+.2,3.36,3.85,.34,-.05,.4)
        }
        for(const [w,o,t] of [[3.05,.16,.2],[2.7,-.1,.18],[2.42,-.38,.18]])pipe(f,pointed(f,c,w,3.36-(3.05-w)*.1),t,o,.22)
        // Entablature that breaks forward over the pilasters.
        const run=(y,h,o,e=0)=>{block(f,c-2.6,c+2.6,y,y+h,o);for(const s of [-1,1])block(f,c+s*3.02-.42-e,c+s*3.02+.42+e,y,y+h,o+.26)}
        run(6.35,.2,.16);run(6.55,.2,.22);run(6.95,.14,.46,.1);run(7.09,.16,.56,.16);run(6.75,.08,.24)
        for(let i=0;i<13;i++)block(f,c-2.4+i*.4-.09,c-2.4+i*.4+.09,6.78,6.96,.42);for(const s of [-1,1])for(const q of [-.3,0,.3])block(f,c+s*3.02+q-.08,c+s*3.02+q+.08,6.78,6.96,.66)
        // Raking cornice with its brackets, and the flat ends.
        const A=[2.55,8.28],B=[0,10.35];for(const s of [-1,1]){
          for(const [d,t,o,h] of [[0,.2,.5,.9],[-.24,.16,.3,.6],[-.52,.16,.14,.3],[-.72,.1,.2,.4]])k.beam(p(s*A[0],A[1]+d,o/2),p(s*B[0],B[1]+d,o/2),h,t)
          for(let i=1;i<9;i++){const q=i/9.3,v=s*A[0]*(1-q),y=A[1]+(B[1]-A[1])*q;block(f,c+v-.09,c+v+.09,y-.42,y-.14,.4)}
          const a=c+s*3.02;block(f,a-.42,a+.42,7.25,7.75,.34);block(f,a-.5,a+.5,7.75,7.9,.46);for(const q of [-.32,0,.32])block(f,a+q-.08,a+q+.08,7.9,8.1,.62);block(f,a-.56,a+.56,8.1,8.25,.7);block(f,a-.62,a+.62,8.25,8.4,.8)
          block(f,a+s*.42-.1,a+s*.42+.1,8.4,10.6,.3)
        }
        block(f,c-3.95,c+3.95,10.6,10.75,.42);block(f,c-3.85,c+3.85,10.48,10.6,.3)
      })
      loose({ink:STONE,kind:ASHLAR},()=>{block(f,c-3.4,c+3.4,8.4,10.5,.12);k.polygon([p(-2.6,7.25,.1),p(2.6,7.25,.1),p(0,9.75,.1)])});pale(()=>{for(const s of [-1,1])block(f,c+s*3.16-.08,c+s*3.16+.08,8.45,10.35,.2);block(f,c-3.2,c+3.2,10.22,10.38,.2)})
      // The inner door of rust-brown wood under its low lintel.
      loose({ink:DEEP,kind:PLASTER},()=>{const g=f.part(c-1.45,c+1.45,-1);k.plate(g.frame(1.45,0),tip(2.88,.02,2.95),[[[-1.05,.05],[1.05,.05],[1.05,2.95],[.86,3.15],[-.86,3.15],[-1.05,2.95]]],.12);block(g,.25,2.65,3.1,3.3,.16)})
      loose({ink:'#5a3626',kind:WOOD},()=>block(f,c-1.05,c+1.05,.02,3.12,-1.02,-1.04));loose({ink:'#2d1d16',kind:IRON},()=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++)block(f,c-.95+i*.27-.025,c-.95+i*.27+.025,.35+j*.36,.4+j*.36,-.99,-1.03);block(f,c-.45,c+.45,.03,2,-.985,-1.03)})
    })
    /* ---- Terrace and stairs ---- */
    named(['Stairs','Freitreppe'],['Two flights lead up to the portal. They were renewed in the restorations since 1879.','Zwei Treppenläufe führen zum Portal. Sie wurden bei den Restaurierungen seit 1879 erneuert.'],()=>{
      const f=walls[0],c=mid,T=[f.at(c-5.1,-.2),f.at(c+5.1,-.2),f.at(c+2.75,2.9),f.at(c-2.75,2.9)];k.solid(T,-6,-.04,{top:['#d8cdb6',PAVING]})
      for(const s of [-1,1]){
        const a=f.at(c+s*3.7,1.75),b=f.at(c+s*6.25,5.35);k.stairs([...b,FOOT],[...a,-.05],1.9,{solidTo:-6,tread:.33})
        const run=(q,w)=>{const g=face(f.at(c+s*2.75+s*q,2.9),f.at(c+s*5.3+s*q,6.5));return g}
        const g=run(0);k.sweep([[0,-.05],[g.long,FOOT]].map(([v,y])=>[-.17,.17].flatMap(o=>[spot(g,v,o<0?y+.1:-6,o),spot(g,v,o<0?-6:y+.1,o)]).map((q,j,l)=>l[[0,1,2,3][j]])))
        loose({ink:'#3f4644',kind:IRON},()=>{const n=5,q=(v,h)=>{const t=v/n;return spot(g,t*g.long,-.05+(FOOT+.05)*t+h,0)};for(let i=0;i<=n;i++)k.beam(q(i,.1),q(i,1.1),.06);for(const h of [.22,1.1])k.beam(q(0,h),q(n,h),.05);for(let i=0;i<n;i++){k.beam(q(i,.22),q(i+1,1.1),.03);k.beam(q(i,1.1),q(i+1,.22),.03);k.beam(q(i+.5,.22),q(i+.5,1.1),.03);k.beam(q(i,.66),q(i+1,.66),.03)}})
      }
      loose({ink:'#3f4644',kind:IRON},()=>{const q=(v,h)=>spot(f,c-2.7+v*.9,-.04+h,2.8),n=6;for(let i=0;i<=n;i++)k.beam(q(i,0),q(i,1.1),.06);for(const h of [.14,1.1])k.beam(q(0,h),q(n,h),.05);for(let i=0;i<n;i++){k.beam(q(i,.14),q(i+1,1.1),.03);k.beam(q(i,1.1),q(i+1,.14),.03);k.beam(q(i+.5,.14),q(i+.5,1.1),.03);k.beam(q(i,.62),q(i+1,.62),.03)}})
    })

    /* ---- The court ---- */
    named(['Courtyard','Innenhof'],['Eight walls and an octagon of sky. An octagonal marble basin is said to have stood in the middle. Upper doors open into the air: a wooden gallery may once have run past them.','Acht Wände und ein Achteck Himmel. In der Mitte soll ein achteckiges Marmorbecken gestanden haben. Obere Türen öffnen sich ins Leere: Vielleicht lief hier einst eine hölzerne Galerie entlang.'],()=>{
      k.solid(ring8(0,0,YARD+.1),-6,0,{top:['#cdb489',PAVING]});loose({ink:'#4b4a46',kind:IRON},()=>k.lid(arc(.4,.3,.35,0,360,14),.03))
      yard.forEach((f,i)=>{
        // Blind arches over pilasters in the corners.
        pale(()=>{for(const [a,b] of [[0,.42],[f.long-.42,f.long]]){block(f,a,b,8.9,13.2,.16);block(f,a,b,8.7,8.9,.26);block(f,a?a-.5:a,a?b:b+.5,13.2,13.45,.28)}pipe(f,pointed(f,half,f.long-1.05,13.4-1.05,9).filter(([,y])=>y>13.3),.26,.04,.2);block(f,0,f.long,8.55,8.7,.1)})
        if(EYES.includes(i))pink(()=>{const n=18;loose({ink:'#2a221b',kind:DARK},()=>k.polygon(disc(half,5.65,.5,n).map(([v,y])=>spot(f,v,y,.012))));loose({ink:'#c9b893',kind:ASHLAR},()=>{for(let j=0;j<n;j++){const a=j/n*6.2832,b=(j+1)/n*6.2832,p=(t,r,o)=>spot(f,half+Math.cos(t)*r,5.65+Math.sin(t)*r,o);k.quad(p(a,.5,.02),p(a,.86,.05),p(b,.86,.05),p(b,.5,.02))}})})
        if(HIGHS.includes(i))named(['Upper door','Obere Tür'],['A tall window or door of breccia and marble between slim columns.','Ein hohes Fenster oder eine Tür aus Brekzie und Marmor zwischen schlanken Säulen.'],()=>{
          pale(()=>{block(f,half-1.5,half+1.5,13.62,13.78,.2);for(const s of [-1,1])block(f,half+s*1.42-.08,half+s*1.42+.08,9.4,13.62,.12);block(f,half-1.5,half+1.5,9.25,9.42,.2)})
          pink(()=>{arch(f,half,12.1,12.1,.82,.24,.14,12);arch(f,half,12.35,12.35,.22,.12,.1,10,0,360);block(f,half-1.1,half+1.1,11.8,12.05,.16);for(const s of [-1,1]){const [x,z]=f.at(half+s*.92,.1);k.column(x,z,.13,9.42,11.9,{n:10});block(f,half+s*.7-.09,half+s*.7+.09,9.42,11.82,.05)}})
          loose({ink:'#3d3a36',kind:IRON},()=>{for(let j=0;j<8;j++)block(f,half-.55+j*.157-.012,half-.55+j*.157+.012,9.45,10.45,-.05,-.08);block(f,half-.6,half+.6,10.42,10.47,-.04,-.09)})})
        if(i===2||i===5)named(['Portal in the court','Portal im Hof'],['Breccia again, with a pointed arch in several steps.','Wieder Brekzie, mit einem mehrfach gestuften Spitzbogen.'],()=>pink(()=>{
          const s0=2.15;for(const [w,o,t] of [[2,.06,.2],[2.36,.14,.2],[2.8,.2,.18]]){pipe(f,pointed(f,half,w,s0),t,o,.24);for(const s of [-1,1]){const [x,z]=f.at(half+s*w/2,o);k.cone(x,z,.17,.1,0,.28,9);k.cone(x,z,.1,.1,.28,s0-.2,9);k.cone(x,z,.1,.17,s0-.2,s0,9)}}
          if(i===2){for(const s of [-1,1]){block(f,half+s*1.95-.45,half+s*1.95+.45,0,3.5,.08);block(f,half+s*2.36-.09,half+s*2.36+.09,0,3.7,.2)}k.beam(spot(f,half-2.4,3.72,.1),spot(f,half,5.75,.1),.24,.22);k.beam(spot(f,half+2.4,3.72,.1),spot(f,half,5.75,.1),.24,.22);const e=pointed(f,half,2.85,s0);k.polygon([...e.slice(0,8).map(([v,y])=>spot(f,v,y,.03)),spot(f,half,5.7,.03),spot(f,half+2.4,3.7,.03)].reverse());k.polygon([...e.slice(7).reverse().map(([v,y])=>spot(f,v,y,.03)),spot(f,half,5.7,.03),spot(f,half-2.4,3.7,.03)])}
        }))
        if(i===7)pale(()=>arch(f,half,.05,2.8,.92,.26,.05,12))
      })
    })
  })

  /* ---- Around the castle ---- */
  const round=(r0,r1,y,ink,cut)=>{const a=arc(0,0,r1,0,360,72),b=arc(0,0,r0,0,360,72);loose({ink,kind:PAVING},()=>k.solid(a,y-3.5,y,{holes:[b],under:false}))}
  round(27.8,31,FOOT+.06,'#dccfb3');round(34.6,38.2,FOOT-.02,'#d6cab0')
  {const f=walls[0],c=mid,e=[[-11.5,8.2],[-9,2.6],[9,2.6],[11.5,8.2],[12,10.5],[-12,10.5]].map(([v,o])=>f.at(c+v,o));loose({ink:'#d9ccb0',kind:PAVING},()=>k.solid(e,-6,FOOT+.09,{under:false}))}
  for(let i=0;i<150;i++){const a=(EAST+75+roll()*210)/57.3,d=25.4+roll()*1.9,x=Math.sin(a)*d,z=-Math.cos(a)*d;rock(x,z,.35+roll()*.9,['#cfc3a8','#bdb196','#c6bba2'][i%3])}
  for(let i=0;i<60;i++){const a=roll()*6.28,d=39+roll()*22,x=Math.sin(a)*d,z=-Math.cos(a)*d;roll()<.4?rock(x,z,.4+roll()*.8,'#b9ae95'):tree(x,z,{kind:'bush',h:.8+roll()*1.2,ink:['#7b7f4b','#6b7446','#8d8a52'][i%3]})}
  for(let i=0;i<34;i++){const a=i/34*6.28+roll()*.2;if(Math.abs((a*57.3-EAST+540)%360-180)<26)continue;const d=42+roll()*7;pine(Math.sin(a)*d,-Math.cos(a)*d,8+roll()*4)}
  // The wood on the slopes: many plain crowns, the nearer ones pines.
  for(let i=0;i<1700;i++){const a=roll()*6.2832,d=72+roll()**.8*330,x=Math.sin(a)*d,z=-Math.cos(a)*d,south=Math.cos(a-(EAST+80)/57.3)>.35;if(south&&d<135)continue;d<105&&i%3===0?pine(x,z,8+roll()*4):tree(x,z,{h:6.5+roll()*4,kind:'crown',ink:['#46583a','#51643f','#3f5135','#5a6b44'][i%4]})}
  for(const [q,d,t] of [[-6,33,20],[-4,33.5,200],[4,30,280],[10,36,100],[-14,29.5,60],[60,29.5,150],[62,29.6,330],[200,29,80]])person(Math.sin((EAST+q)/57.3)*d,-Math.cos((EAST+q)/57.3)*d,t,{y:FOOT+.08,coat:['#3f5a78','#a44b3c','#d9d4c7','#54603f'][Math.floor(roll()*4)]})
}

export const castle={
  id:'casteldelmonte',name:['Castel del Monte','Castel del Monte'],place:['Italy','Italien'],spot:[16.270928,41.084753],zero:535.5,dem:'casteldelmonte',usual:2026,seed:41,reach:70,
  soil:{uGrass:'#7a7c4c',uDry:'#a89b6d',uSoil:'#9c8462',uRock:'#c2b69b',uTree:'#3f5135'},sun:[150,44],air:['#7eaedb','#dde6ea'],haze:.00013,cutStone:['#d9c49a','#7b5a36','1.1'],
  stages:[[2026,['Today','Heute'],['The restored castle without its lost marble, without battlements and without any ditch. Whether it ever had them is disputed.','Die restaurierte Burg ohne ihren verlorenen Marmor, ohne Zinnen und ohne Graben. Ob es sie je gab, ist umstritten.']]],
  home:[[0,7,0],126,20,92],cover:[[0,7,0],122,17,84],mini:{view:[[0,8,0],118,24,120],foot:-2.4},
  sights:[
    [['Portal','Portal'],[20,6,2],96,6,32],[['From the air','Aus der Luft'],[0,4,0],100,52,96],[['Courtyard','Innenhof'],[-1.5,9,0],110,58,44],[['Court from its floor','Hof von unten'],[-5,9,-1],96,-24,13],[['North side','Nordseite'],[-2,8,-16],10,8,58],[['A window','Ein Fenster'],[14.5,11,14.3],140.7,-6,13]
  ],
  cuts:[[['Halls and court','Säle und Hof'],[.0993,.9951],0,[[0,7,0],186,14,82]],[['Portal and gate room','Portal und Torraum'],[.0993,.9951],1.2,[[14,6,2],186,8,34]]],
  story:[['Emperor Frederick II, king of Sicily and Jerusalem, had the castle built on a lonely hill in Apulia. The number eight rules it: court, castle, towers and rooms. It has no kitchen, no stables and no well to speak of, so its purpose has been argued over ever since: hunting lodge, sign of power, or both.','Kaiser Friedrich II., König von Sizilien und Jerusalem, ließ die Burg auf einem einsamen Hügel in Apulien bauen. Die Zahl Acht bestimmt sie: Hof, Burg, Türme und Räume. Küche und Ställe fehlen, und so streitet man bis heute über ihren Zweck: Jagdschloss, Zeichen der Macht oder beides.'],['After the Hohenstaufen it was a prison: Manfred’s sons were held here for decades. Later shepherds used it, and marble and columns were carried away. The Italian state bought the ruin in 1876. Since 1996 it has been a World Heritage Site.','Nach den Staufern war sie Gefängnis: Manfreds Söhne wurden hier jahrzehntelang festgehalten. Später nutzten Hirten sie, Marmor und Säulen wurden verschleppt. 1876 kaufte der italienische Staat die Ruine. Seit 1996 ist sie Welterbe.']],
  themes:[['d',['Holy Roman Empire','Heiliges Römisches Reich']]],
  about:['Plan and widths follow the mapped outline and a printed plan of the rooms. Portal, windows, courtyard and heights were drawn after photographs of all sides, so heights can be off by about half a metre. The rooms are simplified, their vaults only suggested.','Grundriss und Breiten folgen dem vermessenen Umriss und einem gedruckten Plan der Räume. Portal, Fenster, Hof und Höhen sind nach Fotografien aller Seiten gezeichnet, Höhen können also um etwa einen halben Meter abweichen. Die Räume sind vereinfacht, ihre Gewölbe nur angedeutet.'],
  sources:[['Italian Ministry of Culture','https://cultura.gov.it/luogo/storia-e-struttura-di-castel-del-monte'],['Finestre sull’Arte','https://www.finestresullarte.info/en/works-and-artists/castel-del-monte-frederick-ii-s-imposing-octagonal-castrum-history-works-significance'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
