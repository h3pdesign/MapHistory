import {ShapeUtils,Vector2} from 'three'
import text from './towns/reichstag.js'
import {lids,mask} from './town.js'
import {ASHLAR,at,FACADE,frame,grow,PAVING,PLAIN,RUBBLE,SLATE,TILES,WATER,within} from './kit.js'

// Berlin around the Reichstag. The houses, streets and parks of the Empire come from Straube's plan of about 1910, those of today are measured,
// see scripts/berlin_town.py. The heights of the houses that are gone, the damage of 1945 and the single trees are made up.
// The street lies level at GROUND, the river at RIVER, in metres over the zero of the castle.
export const GROUND=1
const RIVER=-3.1,CLEARED=1938,RUIN=1945,AGAIN=1955,NEW=1992,EVER=1e4

let read_
/** The file of towns/: numbers as bytes, seven bits each. Read once, when the castle is opened. */
function read(){
  if(read_)return read_
  const raw=atob(text),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),U=.2;let i=0
  const next=()=>{let v=0,by=1,b;do{b=bytes[i++];v+=(b&127)*by;by*=128}while(b>127);return v%2?-(v+1)/2:v/2}
  const times=f=>Array.from({length:next()},f),ring=(x=0,z=0)=>times(()=>{x+=next();z+=next();return [x*U,z*U]}),areas=()=>times(()=>times(()=>ring()))
  const houses=()=>{let x=0,z=0;return times(()=>{const high=next()*U,lean=next()*U,flag=next(),n=next();x+=next();z+=next();return {high,lean,flag,rings:Array.from({length:n},()=>ring(x,z))}})}
  return read_={old:houses(),now:houses(),river:areas(),land:areas(),landNow:areas(),parks:areas(),pools:areas(),green:areas(),ponds:areas(),roads:areas(),bridges:areas(),bridgesNow:areas()}
}
let wet
const river=()=>wet||=mask(read().river,4)
/** Flat ground with the bed of the river in it. The quays are drawn, so the ground may fall behind them already. */
export function land(x,z){
  const r=river();for(const [a,b] of [[0,0],[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]])if(r.inside(x+a,z+b))return RIVER-3
  return GROUND
}

// The Wall in front of the west, from the map of the Land Berlin.
const WALL=[[35,679],[62,459],[79,330],[72,312],[56,303],[37,286],[37,244],[47,226],[63,216],[71,200],[70,171],[63,156],[55,118],[48.5,88],[48.5,-60],[51,-91],[72,-88],[110,-66],[160,-44],[200,-35],[266,-31]]
const BANK=[[265,-37],[261,-95],[195,-97],[169,-102],[115,-125],[71,-164],[55,-189],[44,-253],[35,-319],[20,-363],[3,-393],[-15,-415],[-53,-453],[-107,-493],[-165,-519],[-173,-561],[-173,-640]]

export function town(k,p){
  const d=read(),lid=lids(k),chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
  const loose=(from,to,ink,kind,draw)=>k.using({span:[from,to],ink,kind,loose:true},draw)
  // ---- river, ground, parks and streets
  loose(-EVER,EVER,'#4d6266',WATER,()=>{for(const a of d.river)lid(a,RIVER)})
  loose(-EVER,EVER,'#a0978a',RUBBLE,()=>{for(const rings of d.river)for(const r of rings)r.forEach((a,i)=>{const b=r[(i+1)%r.length];if(Math.min(Math.hypot(...a),Math.hypot(...b))<880)k.quad([b[0],RIVER-1,b[1]],[a[0],RIVER-1,a[1]],[a[0],GROUND+.1,a[1]],[b[0],GROUND+.1,b[1]])})})
  const flat=(from,to,ink,kind,list,y)=>loose(from,to,ink,kind,()=>{for(const a of list)lid(a,GROUND+y)})
  flat(-EVER,RUIN-1,'#a39a88',PLAIN,d.land,.1);flat(RUIN,AGAIN-1,'#8f8676',PLAIN,d.land,.1);flat(AGAIN,EVER,'#9a968b',PLAIN,d.landNow,.1)
  flat(-EVER,RUIN-1,'#62783f',PLAIN,d.parks,.16);flat(RUIN,AGAIN-1,'#7a7652',PLAIN,d.parks,.16);flat(-EVER,AGAIN-1,'#4d6266',WATER,d.pools,.2)
  flat(AGAIN,EVER,'#637a42',PLAIN,d.green,.16);flat(AGAIN,EVER,'#4d6266',WATER,d.ponds,.2);flat(AGAIN,EVER,'#77746f',PAVING,d.roads,.18)
  const bridge=(from,to,list)=>loose(from,to,'#a89c88',ASHLAR,()=>{for(const a of list)k.solid(a[0],GROUND-1.1,GROUND+.45)})
  bridge(-EVER,NEW-1,d.bridges);bridge(NEW,EVER,d.bridgesNow)

  // ---- houses
  const WALLS=['#d6c8a8','#c9b592','#ddd3bd','#bfa585','#cdbd9f','#d3c3a6','#b9aa92'],ROOFS=[['#5c5a5c',SLATE],['#7d5145',TILES],['#66605c',SLATE],['#87594a',TILES],['#54565a',SLATE]],MODERN=['#dcdad4','#cfccc4','#c4beb2','#d8d3c8','#b8b4ac']
  const pick=(list,n)=>list[Math.floor(chance(n)*list.length)],up=([x,z],y)=>[x,y,z]
  function house({high,lean,rings},n,from,to,walls,roof,foot=GROUND-.3){
    const top=GROUND+high,rise=lean*1.02,eaves=top-rise,floors=Math.max(1,Math.round((eaves-GROUND-.6)/3.7)),low=foot<GROUND?-.15:1
    loose(from,to,walls,FACADE,()=>{for(const r of rings)r.forEach((a,i)=>{
      const b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),bays=l<2.4?0:Math.max(1,Math.round(l/2.9))
      k.quad(up(a,foot),up(b,foot),up(b,eaves),up(a,eaves),[[0,low],[bays,low],[bays,floors],[0,floors]])
    })})
    loose(from,to,...roof,()=>{
      if(!lean)return lid(rings,eaves)
      const inner=rings.map(r=>grow(r,-lean))
      rings.forEach((r,j)=>r.forEach((a,i)=>{const m=(i+1)%r.length,b=r[m];k.quad(up(a,eaves),up(b,eaves),up(inner[j][m],top),up(inner[j][i],top))}))
      lid(inner,top)
    })
  }
  // Burned out: broken walls without a roof, open to both sides.
  const ruin=({high,rings},n)=>loose(RUIN,AGAIN-1,pick(['#9c8c76','#8a7866','#a6967f','#7f6e60'],n),RUBBLE,()=>{for(const r of rings){
    const tops=r.map((_,i)=>GROUND+high*(.3+chance(n*7+i)*.6))
    r.forEach((a,i)=>{const m=(i+1)%r.length,b=r[m],q=[up(a,GROUND-.3),up(b,GROUND-.3),up(b,tops[m]),up(a,tops[i])];k.quad(...q);k.quad(...q.reverse())})
  }})
  d.old.forEach((h,n)=>{
    // Three of five houses burn out; the others stand on.
    const burnt=!h.flag&&chance(n+.3)<.62
    house(h,n,-EVER,h.flag?CLEARED-1:burnt?RUIN-1:AGAIN-1,pick(WALLS,n),pick(ROOFS,n+.5));if(burnt)ruin(h,n)
  })
  // flag: 1 for a house that stood beside the Wall already, 2 for one that spans the river.
  d.now.forEach((h,n)=>{
    const was=h.flag===1,over=h.flag===2
    house(h,n+900,was?AGAIN:NEW,EVER,over?MODERN[0]:pick(was?WALLS:MODERN,n),was||h.lean?pick(ROOFS,n+.5):pick([['#8d8d89',PLAIN],['#7b7c7c',PLAIN],['#9c9a92',PLAIN]],n),over?GROUND+5:undefined)
    if(over)loose(NEW,EVER,'#8d8d89',PLAIN,()=>{for(const t of [...h.rings])k.polygon([...t].reverse().map(q=>up(q,GROUND+5)))})
  })

  // ---- trees in the parks: thick until the war, felled for firewood after it, planted again from 1949 on
  const inside=(areas,x,z)=>areas.some(([r,...holes])=>within(r,x,z)&&!holes.some(h=>within(h,x,z)))
  const leaves=['#4d6635','#5c7340','#435b2f','#677c46']
  function wood(areas,from,to,step,free,share=1){k.using({span:[from,to]},()=>{let n=0;for(let x=-620;x<620;x+=step)for(let z=-420;z<620;z+=step){
    const a=x+(chance(x*3.1+z)-.5)*step*.8,b=z+(chance(z*5.3+x)-.5)*step*.8;n++
    if(Math.hypot(a,b)>640||chance(n+.7)>share||free(a,b)||!inside(areas,a,b))continue
    p.tree(a,b,{y:GROUND-.1,h:11+chance(n)*8,kind:'crown',ink:pick(leaves,n+.4)})
  }})}
  // Königsplatz has trees of its own, see reichstagGarden.js.
  const square=(x,z)=>Math.hypot(x+272,z+7)<100||x>-172&&z>-74&&z<72
  wood(d.parks,-EVER,RUIN-1,14,(x,z)=>square(x,z)||x>75);wood(d.parks,RUIN,AGAIN-1,27,(x,z)=>square(x,z)||x>75,.4)
  return {loose,wood,inside,green:d.green,houses:d.now}
}

/** The column on Königsplatz until 1938, now at the Großer Stern. */
export function victoryColumn(k,{item,figure},x,z){
  const g=GROUND+.1,f=frame(x,z,0)
  item(['Victory Column','Siegessäule'],['It stood before the Reichstag from 1873 to 1938. Then it was moved to the Großer Stern and got a fourth drum. Heights and ornament are simplified here.','Sie stand von 1873 bis 1938 vor dem Reichstag. Dann kam sie an den Großen Stern und erhielt eine vierte Trommel. Höhen und Schmuck sind hier vereinfacht.'],()=>k.using({span:[-EVER,CLEARED-1],loose:true},()=>{
    k.using({ink:'#8c5f50',kind:ASHLAR},()=>{for(const [w,a,b] of [[26,0,.7],[23,.7,1.4],[18.8,1.4,7.6]])k.box(f,w,w,g+a,g+b,{under:false})})
    k.using({ink:'#7a5146',kind:PLAIN},()=>{k.box(f,19.6,19.6,g+7.6,g+8.2);k.cone(x,z,4.4,4.4,g+8.2,g+15,24);for(let i=0;i<16;i++){const a=i/16*6.2832;k.cone(x+Math.cos(a)*7.2,z+Math.sin(a)*7.2,.55,.48,g+8.2,g+13.6,8)}k.cone(x,z,8.2,8.2,g+13.6,g+15,28)})
    k.using({ink:'#c8b48c',kind:PLAIN},()=>{for(const [r,a,b] of [[3.6,15,25.4],[3.3,26,36],[3,36.6,46]]){k.cone(x,z,r,r*.95,g+a,g+b,20);k.cone(x,z,r+.35,r+.35,g+b,g+b+.6,20)}k.cone(x,z,3,4.2,g+46.6,g+48.4,20);k.cone(x,z,4.2,4.2,g+48.4,g+49.4,20);k.cone(x,z,1.7,1.3,g+49.4,g+52.4,12)})
    // Captured guns stand in the flutes of the drums.
    k.using({ink:'#c99a3b',kind:PLAIN},()=>{for(const [r,a] of [[3.6,16.5],[3.3,27.3],[3,37.8]])for(let i=0;i<20;i++){const t=i/20*6.2832;k.beam([x+Math.cos(t)*(r+.05),g+a,z+Math.sin(t)*(r+.05)],[x+Math.cos(t)*(r-.02),g+a+5.5,z+Math.sin(t)*(r-.02)],.34,.34)}})
    figure(x,g+52.4,z,7,{ink:'#d9a93a',turn:180,arm:true,n:9})
    k.using({ink:'#d9a93a',kind:PLAIN},()=>{for(const s of [-1,1]){const q=[[x+s*.4,g+57.4,z+.3],[x+s*3.4,g+60.4,z+.9],[x+s*2.2,g+55.6,z+.7]];k.polygon(q);k.polygon([...q].reverse())}})
  }))
}

/** The Brandenburg Gate with its two side houses, after the measured outline. */
export function brandenburgGate(k,{item,figure}){
  const g=GROUND+.1,f=frame(96.1,261.3,-5),q=(a,b)=>at(f,a,b),STONE='#cdb98f',DULL='#a99a80'
  item(['Brandenburg Gate','Brandenburger Tor'],['Carl Gotthard Langhans built it from 1788 to 1791. From 1961 to 1989 it stood in the closed strip behind the Wall. Outline and heights are measured, reliefs and the four-horse chariot are simplified.','Carl Gotthard Langhans baute es von 1788 bis 1791. Von 1961 bis 1989 stand es im gesperrten Streifen hinter der Mauer. Umriss und Höhen sind vermessen, Reliefs und Quadriga vereinfacht.'],()=>{
    for(const [from,to,ink] of [[-EVER,RUIN-1,STONE],[RUIN,AGAIN-1,DULL],[AGAIN,EVER,STONE]])k.using({span:[from,to],loose:true},()=>{
      k.using({ink,kind:ASHLAR},()=>{
        // Six piers with a column before and behind each; the middle way is the widest.
        for(const a of [-15.2,-9.6,-3.4,3.4,9.6,15.2]){k.box(frame(...q(a,0),f.turn),1.3,7,g,g+14.2,{under:false});for(const s of [-1,1]){const [x,z]=q(a,s*4.4);k.cone(x,z,.88,.74,g+.3,g+13.4,14,{under:false});k.cone(x,z,.76,1.08,g+13.4,g+13.9,14);k.box(frame(x,z,f.turn),2.1,2.1,g+13.9,g+14.2);k.cone(x,z,1.05,1.05,g,g+.3,14)}}
        k.box(f,33.2,11,g+14.2,g+16.2);k.box(f,34.4,12.2,g+16.2,g+16.8);k.box(f,32.6,10.2,g+16.8,g+17.4);k.box(f,20,8.6,g+17.4,g+20.2);k.box(f,20.6,9.2,g+20.2,g+20.6)
      })
      k.using({ink,kind:PLAIN},()=>{for(let i=0;i<24;i++)for(const s of [-1,1])k.box(frame(...q(-16+i*32/23,s*5.55),f.turn),.7,.14,g+15.1,g+16.1)})
      // The side houses with their open halls to the city.
      for(const s of [-1,1]){
        const m=frame(...q(s*23.6,8),f.turn)
        k.using({ink,kind:PLAIN},()=>{k.box(m,13,26.4,g,g+.5,{under:false});k.box(m,13.4,27,g+7.6,g+8.7)
          for(const o of [-1,1])for(let i=0;i<9;i++){const [x,z]=at(m,o*5.8,-12.4+i*3.1);k.cone(x,z,.46,.4,g+.5,g+7.6,9,{under:false})}
          for(const e of [-1,1])for(const a of [-1.9,1.9]){const [x,z]=at(m,a,e*12.4);k.cone(x,z,.46,.4,g+.5,g+7.6,9,{under:false})}})
        k.using({ink,kind:FACADE},()=>{const h=[[-4.2,-10.4],[4.2,-10.4],[4.2,10.4],[-4.2,10.4]].map(o=>at(m,...o)),r=grow(h,0);r.forEach((a,i)=>{const b=r[(i+1)%4],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3);k.quad(up(a,g),up(b,g),up(b,g+7.6),up(a,g+7.6),[[0,0],[n,0],[n,2],[0,2]])})})
        k.using({ink:'#6b5f52',kind:SLATE},()=>k.roof(frame(m.x,m.z,f.turn+90),27,13.4,g+8.7,3,{over:.2,gable:{ink,kind:PLAIN}}))
      }
    })
    // The chariot looks to the city. Of the old one only a horse's head was left after the war; it came back in 1958.
    for(const span of [[-EVER,RUIN-1],[AGAIN,EVER]])k.using({span},()=>{
      k.using({ink:'#4e6a5c',kind:PLAIN,loose:true},()=>{for(let i=0;i<4;i++){const a=-2.4+i*1.6,e=t=>q(a,t),y=g+20.6;const [x0,z0]=e(3.4),[x1,z1]=e(.9),[x2,z2]=e(4.3)
        k.beam([x1,y+2.1,z1],[x0,y+2.3,z0],.85,1.05);k.beam([x0,y+2.5,z0],[x2,y+4.1,z2],.42,.8);k.beam([x2,y+4.1,z2],[...e(5.1)].flatMap((v,j)=>j?[y+3.6,v]:[v]),.34,.45)
        for(const [t,s] of [[3.2,-1],[3.4,1],[1,-1],[1.2,1]]){const [x,z]=q(a+s*.24,t);k.beam([x,y,z],[x,y+2,z],.2,.24)}}
        const [x,z]=q(0,-1.3);k.box(frame(x,z,f.turn),2.2,1.8,g+21.3,g+22.7);for(const s of [-1,1]){const [u,v]=q(s*1.3,-1.3);k.cone(u,v,.7,.7,g+20.6,g+21.5,10)}k.beam([...q(.9,-1.2)].flatMap((v,j)=>j?[g+22,v]:[v]),[...q(.9,-1.2)].flatMap((v,j)=>j?[g+27.5,v]:[v]),.13,.13)})
      figure(...(([x,z])=>[x,g+22,z])(q(0,-1.2)),3.9,{ink:'#4e6a5c',turn:f.turn+180,arm:true,n:8})
    })
  })
}

/** The Wall of 1961, its strip and its towers, on the line that the city has mapped. */
export function berlinWall(k,item){
  item(['Berlin Wall','Berliner Mauer'],['From 1961 to 1989 the Wall ran a few steps behind the east front. The Reichstag stood in the west, the street behind it in the east. Its line comes from the map of the city of Berlin, its two watchtowers are placed by example.','Von 1961 bis 1989 verlief die Mauer wenige Schritte hinter der Ostfront. Der Reichstag stand im Westen, die Straße dahinter im Osten. Die Linie stammt von der Karte der Stadt Berlin, die beiden Wachttürme sind beispielhaft gesetzt.'],()=>k.using({span:[1961,1989],loose:true},()=>{
    for(const line of [WALL,BANK])for(let i=0;i<line.length-1;i++){
      const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958,close=Math.min(Math.hypot(...a),Math.hypot(...b))<95,n=close?Math.max(1,Math.round(l/1.2)):Math.ceil(l/14)
      k.using({ink:'#c4c2bb',kind:PLAIN},()=>{for(let j=0;j<n;j++){const t=(j+.5)/n;k.box(frame(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,turn),l/n-(close?.03:0),.16,GROUND-.3,GROUND+3.4,{under:false})}k.beam([a[0],GROUND+3.5,a[1]],[b[0],GROUND+3.5,b[1]],.42,.42)})
    }
    for(const [x,z] of [[84,110],[92,-140]]){k.using({ink:'#b9b6ad',kind:PLAIN},()=>{k.box(frame(x,z,0),2.2,2.2,GROUND,GROUND+7);k.box(frame(x,z,0),3.6,3.6,GROUND+9.2,GROUND+9.6)});k.using({ink:'#4a5358',kind:PLAIN},()=>k.box(frame(x,z,0),3.3,3.3,GROUND+7,GROUND+9.2))}
  }))
}

/** The memorial of the Red Army, opened in November 1945 where the avenue of the kings had crossed the park. */
export function sovietMemorial(k,{item,figure}){
  const g=GROUND+.1,x=-295,z=212
  item(['Soviet War Memorial','Sowjetisches Ehrenmal'],['Opened on 11 November 1945 in the British sector, in the middle of the felled Tiergarten. Drawn in simple forms on the measured outline.','Eröffnet am 11. November 1945 im britischen Sektor, mitten im abgeholzten Tiergarten. In einfachen Formen auf dem vermessenen Umriss gezeichnet.'],()=>k.using({span:[RUIN+1,EVER],loose:true},()=>{
    k.using({ink:'#b8b2a4',kind:PAVING},()=>k.box(frame(x,220,90),84,86,g-.2,g+.35));k.using({ink:'#c3bcae',kind:ASHLAR},()=>{
      k.box(frame(x,z,90),44,12,g,g+2.2)
      for(const s of [-1,1])for(let i=0;i<4;i++){const u=x+s*(5.6+i*3.4),w=z+i*i*.38;k.box(frame(u,w,90),1.5,1.6,g+2.2,g+8.2);if(i<3)k.beam([u-s*.8,g+8.9,w],[u+s*4.2,g+8.9,z+(i+1)**2*.38],2,1.5)}
      k.box(frame(x,z,90),4.6,3.6,g+2.2,g+11.2);k.box(frame(x,z,90),5.2,4.2,g+11.2,g+11.8)
      for(const s of [-1,1])k.box(frame(x+s*31,264,90),4,9,g,g+1.6)
    })
    figure(x,g+11.8,z,7.6,{ink:'#4b4f48',turn:180,n:9})
    k.using({ink:'#55604c',kind:PLAIN},()=>{for(const s of [-1,1]){k.box(frame(x+s*31,264,0),6.2,3,g+1.6,g+3.2);k.box(frame(x+s*31,263.4,0),3,2.2,g+3.2,g+4.3);k.beam([x+s*31,g+3.8,264.5],[x+s*31,g+4.6,270],.22,.22)}})
  }))
}
function up([x,z],y){return [x,y,z]}
