import {inValley} from './valley.js'
import town from './towns/koenigstein.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {roofer} from './roofs.js'
import {arc,ASHLAR,DARK,EARTH,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// The houses are measured; their windows are set by hand after photographs. The table mountain with its walls is drawn here:
// its edge after the terrain model (1 m), the height of the walk on the wall and of the foot of the rock at each corner.
// Heights are metres over 300. The ring runs as on a map against the clock: west 0, south 24, east 80, north 100 to 137, moat 139 to 151.
const WALL=[
  [-248.6,-21.4,51.6,12.3],[-203.9,34.6,51.6,22.4],[-189.8,49.6,51.6,20.5],[-190.6,57.1,51.6,15.8],[-172.4,67.1,51.6,22],[-166.8,64.1,51.6,31],[-158.3,63.7,51.6,34],[-133,85.8,51.6,31.5],[-129.7,105.3,51.6,25.7],[-106.4,119.7,52.2,19.4],[-107.5,129.6,52.2,14.1],[-95.6,141.5,52.2,13],[-92.9,142.4,52.2,14.9],[-84.2,138.3,52.2,24.7],
  [-81,140.4,52.2,31.3],[-71.4,151.1,52.6,32.4],[-73.1,154.2,52.6,33.4],[-71.8,163.5,52.6,33.1],[-74.5,167.3,52.6,23.9],[-74,171.1,52.6,15.5],[-67.2,173,52.6,23.1],[-56.4,181.1,52.6,30.4],[-55.9,184,52.6,27],[-52.2,183.2,52.6,20.5],[-47.3,188.6,52.6,12],[-39.2,185,52.6,15.4],[-35.5,186.2,52.6,16.3],[-31.1,179.5,52.6,18.4],
  [-23.4,184.5,52.6,14.9],[-15.7,175.1,52.6,17.9],[-16.2,171.4,54.5,23.4],[-4,161.1,54.7,29.2],[-2.3,157.1,55,30.5],[8.1,162.1,55.2,25.5],[11.4,160.6,55.5,23.4],[15.7,162.1,56.4,19],[21.3,160.6,56.9,17.1],[27.5,164.6,57.2,15.8],[38,152.1,57.2,19.1],[38.8,147.5,57.4,24],[44.2,144.1,57.4,23.8],[56.8,151.7,57.4,20.6],
  [64,142.4,57.4,23.5],[80.4,151.6,57.2,18.6],[91.2,138.1,57.2,20.6],[105.5,145.6,57.3,18.8],[110.4,146.1,57.2,18.1],[116.7,136.6,57.2,20.6],[127.6,141.1,57.2,18.9],[133.6,139.5,57.3,19.4],[134.6,138.1,57.4,21.6],[132.6,134.5,57.8,25.4],[133.9,132.3,57.9,25.5],[140.6,131.5,57.9,23.7],[149.1,123.2,58,26.3],[157.4,123.2,57.9,24.1],
  [170.3,130.1,57.9,22.4],[174.2,123.1,57.9,24.9],[183.6,126.5,57.9,21.2],[188.5,118.6,57.9,23.2],[202.2,125.6,58.3,22.1],[206.3,124.8,59,23.7],[204.1,120.1,59.1,29.7],[206.3,119.1,59.4,25.5],[221.9,129.5,59.6,18.6],[225.9,130.1,59.6,18.6],[227.7,124.4,59.7,20.1],[235.6,113.2,59.6,24.6],[241.9,116.1,59.5,21.7],[245.7,109.7,59.1,23.1],
  [251.8,112.6,58.6,21.6],[256.1,107.7,58.6,23.2],[264.3,108,58.6,23.3],[265.7,103,57.8,25.5],[268.8,100.1,57.9,28.5],[272.6,101.3,57.9,26.5],[276.6,105.4,58.7,23],[281.9,97.1,58.9,23.4],[280.9,94.3,58.9,25.1],[275.6,90.3,59.7,29.6],[278.9,83.7,59.9,23.6],[278.1,81.9,59.9,21.6],[265.1,70.5,59.9,20.2],[259,72.4,59.9,21],
  [253.3,70.2,59.9,26.2],[235.1,46.9,59.6,24.9],[221.3,35.6,59.1,27.3],[220.1,33,59,29.2],[221.2,29.6,59,25.1],[227.6,20.9,58.9,21.6],[225.6,13,58.9,21.5],[222.6,9.4,58.8,21.6],[210,0.9,58.8,21.8],[206.9,2.4,58.9,21.9],[204.3,6.6,58.9,22.9],[195.5,1.8,58.9,22.6],[177.8,-13.4,58.9,23.4],[179.1,-20.3,58.6,22.7],
  [177.6,-22,57.7,21.5],[158,-30.7,56.8,20.2],[108.4,-61.8,56.4,25.9],[84.4,-81.8,56.4,28.6],[86.1,-89,56.3,24.1],[77.1,-98,55.6,23.3],[71.8,-92.6,55.6,27.1],[63.6,-99.5,55.4,26.1],[60,-100.6,55.7,25.4],[52.7,-87.1,55.8,31.2],[44.4,-92.1,55.7,35.8],[41.1,-89.6,55.7,36.7],[34.6,-91.2,55.7,35],[20.1,-103,55.6,32.9],
  [14.3,-102.6,55.6,33.5],[8.3,-105.8,55.6,34.4],[1.1,-114.7,55.6,30.8],[3.8,-120.5,55.3,25.9],[-5.6,-125.3,55,26.4],[-18.9,-136.5,55,26.2],[-25.9,-134.5,55,27.6],[-30.8,-127.1,55,32.5],[-44.4,-130.7,54.9,31.8],[-57.7,-138.4,54.8,27],[-55.8,-146.9,54.6,21.7],[-66.1,-150.7,54.1,21.5],[-74.7,-158.6,52.9,26.5],[-78.1,-157.6,52.7,21.9],
  [-83.1,-159,52.7,19.5],[-90.8,-150.1,52.3,25.4],[-98.6,-152.8,51.2,26.9],[-105.9,-161,50,20.6],[-126,-174.1,43,16.6],[-128.5,-174.6,43,16.6],[-131.4,-171.3,43,20.8],[-135.3,-170.1,43,26.8],[-141,-171.7,43,30.4],[-146.7,-175.9,43,24.5],[-147.5,-181.5,43,16.5],[-152.6,-183.6,43,16.1],[-154.1,-180.1,43,20.8],[-149,-134.9,43,25],
  [-146.9,-132.9,43,24.1],[-116.3,-129.6,46.5,26.6],[-113.1,-113.5,46.5,28.6],[-108.6,-107.8,50.6,28.6],[-108.6,-99.6,50.6,28.8],[-104.3,-96.6,50.6,32.4],[-104.7,-93.9,50.6,36],[-108.2,-89.1,50.6,32.5],[-113.4,-91.1,50.6,28.8],[-120.6,-87.2,50.6,28.6],[-130.8,-85.1,50.6,29.1],[-133.5,-88.5,51.4,27.6],[-161.5,-102.5,51.4,25.8],[-165.5,-101.7,51.4,25.5],
  [-175.5,-111.2,51.4,24.6],[-188.1,-105,51.4,25.5],[-192.2,-108.7,51.4,23.6],[-212.8,-98.1,51.4,23.6],[-218.2,-101.4,51.4,18.6],[-222.2,-97.4,51.4,17.6],[-231.3,-101.9,51.4,15.9],[-235.9,-93.4,51.4,18.6],[-227.5,-88.6,51.4,26.1],[-227.1,-85.1,51.4,17.2],[-223.1,-81.3,51.4,19.6],[-230.1,-66,51.4,25.2],[-228.6,-61.6,51.4,20.9]
]
/** The broad walk on the casemates in the west, as measured. */
const WALK=[[-249,-19],[-203.8,34.6],[-189.2,50.2],[-190,56.5],[-179.4,66.1],[-159.4,64],[-132.5,87.9],[-129.5,105.8],[-105.3,121.1],[-105.4,129.2],[-96.8,140.2],[-88.8,135.4],[-71,151.6],[-68.8,159.9],[-74.5,167.4],[-52.7,183.8],[-49,189.9],[-40.4,186.5],[-36.2,188.1],[-31.2,179.1],[-23.6,184.8],[-15.5,174.8],[-19.1,172.4],[-32.6,171.5],[-42.2,178.8],[-46.3,178.6],[-59.4,163.5],[-63.2,147.9],[-84.7,127.7],[-82.1,124.4],[-96.7,110.3],[-100.6,114.1],[-122.6,99.9],[-123.2,85.9],[-157.8,57.5],[-171.4,54.3],[-183,45.3],[-200,24],[-238.7,-22.7],[-213.6,-84.7],[-206.2,-90.8],[-182.6,-99.1],[-172,-97.3],[-165.1,-100.8],[-175.4,-111.2],[-188.4,-104.7],[-191.9,-108.8],[-213.6,-97.4],[-218.2,-101.6],[-221.8,-97.1],[-231.2,-102.1],[-236.1,-92.2],[-222.1,-83.4]]
const RING=WALL.map(p=>[p[0],p[1]]),EDGES=WALL.map((a,i)=>{const b=WALL[(i+1)%WALL.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,l,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]}})
/** The nearest place on the edge: [metres to it, height of the walk, height of the foot]. */
const edge=(x,z)=>{let best=[1e9,0,0];for(const {a,b,l,d} of EDGES){const t=Math.max(0,Math.min(l,(x-a[0])*d[0]+(z-a[1])*d[1])),r=Math.hypot(x-a[0]-d[0]*t,z-a[1]-d[1]*t);if(r<best[0])best=[r,a[2]+(b[2]-a[2])*t/l,a[3]+(b[3]-a[3])*t/l]}return best}
const STONE='#b3a48b',COPE='#8d8474',ROCK=['#9c907b','#958a76','#a2967f','#8f8471','#988c78'],SLATES='#50565d',CREAM='#e4d9c0',GREY='#a89c86',COPPER='#6f8f86'
// Arches that carry the wall over clefts in the north-east: [edge, place, width, foot, height].
const ARCHES=[[84,4,3,48,8.6],[84,10.8,6.6,47,10.6]]
/** The scissor-shaped work in the moat; the survey takes its roof for the ground. */
const SHEARS=[[-122,-129.4],[-142.5,-130.8],[-141.6,-116.3],[-137.2,-114],[-143.5,-107.2],[-147.6,-109.8],[-161.6,-103.9],[-153.2,-99.5],[-154.6,-96.7],[-140.5,-92]]
const AROUND=grow(SHEARS,3)
const hash=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)},wave=(s,l)=>{const i=Math.floor(s/l),t=s/l-i,e=t*t*(3-2*t);return hash(i)*(1-e)+hash(i+1)*e}

function more(k,ground,p,data){
  const m=carpenter(k,{stone:STONE,trim:GREY,roof:SLATES,dark:'#3b3430',bar:'#4a4640'}),{loose,block}=m,u=(o,draw)=>k.using(o,draw),P=([x,z],y)=>[x,y,z],R=roofer(k,m,{ink:SLATES,edge:'#5b5f63',metal:'#8f8a7c'}),{tip}=R
  data.around.trees=data.around.trees.filter(([x,z])=>edge(x,z)[0]>7&&!within(WALK,x,z)||!within(RING,x,z)&&edge(x,z)[0]>5).filter(([x,z])=>Math.hypot(x-78,z+76)>17&&!(z<-42&&z>-80&&Math.abs(x-80)<9))
  const item=(name,text,draw)=>u({item:{name,text}},draw)
  item(['Table mountain and walls','Tafelberg und Mauern'],['The rock falls away on all sides. A wall some 1,800 metres long follows its edge.','Der Fels fällt nach allen Seiten steil ab. Eine rund 1800 Meter lange Mauer folgt seiner Kante.'],rock)
  function rock(){
    // How much of the height is bare rock, by corner.
    const bare=i=>i<8?.4:i<29?.58:i<100?.78:i<138?.74:i<141?0:i<151?.5:i<157?.36:.42
    EDGES.forEach(({a,b},i)=>{
      const f=F(a,b),l=f.long,low=Math.min(a[3],b[3])-3;u({ink:STONE,kind:ASHLAR},()=>{front(k,f,[[0,low],[l,low],[l,b[2]+1],[0,a[2]+1]],ARCHES.filter(q=>q[0]===i).map(([,u,w,y,h])=>[f.at(u),y,'round',w,h,3,'dark']));front(k,F(f.at(l,-.7),f.at(0,-.7)),[[0,b[2]-.6],[l,a[2]-.6],[l,a[2]+1],[0,b[2]+1]],[])})
      loose(COPE,PLAIN,()=>{k.beam(spot(f,0,.06,a[2]-.3),spot(f,l,.06,b[2]-.3),.4,.34);const n=Math.max(1,Math.round(l/2.9));for(let j=0;j<n;j++){const p=j/n*l+.12,q=(j+1)/n*l-.12,y=v=>a[2]+(b[2]-a[2])*v/l+1.12;k.beam(spot(f,p,-.35,y(p)),spot(f,q,-.35,y(q)),1.05,.3)}})
    })
    // The rock: pillars between deep clefts, with ledges, standing out before the wall; their tops lie at different heights.
    const line=[];let s=0;EDGES.forEach(({a,b,l,d},i)=>{const n=Math.max(1,Math.round(l/1.9)),q=EDGES.at(i-1).d;for(let j=0;j<n;j++){const t=j/n;let [x,z]=j?d:[d[0]+q[0],d[1]+q[1]];const r=Math.hypot(x,z)||1;line.push({at:[a[0]+d[0]*l*t,a[1]+d[1]*l*t],n:[-z/r,x/r],h:a[2]+(b[2]-a[2])*t,f:a[3]+(b[3]-a[3])*t,s:s+l*t,part:bare(i),arch:ARCHES.some(([e,u,w])=>e===i&&Math.abs(l*t-u)<w/2+.4)})}s+=l})
    const rows=8,shape=line.map(q=>{
      if(!q.part)return null
      const turn=q.s*.21+2.2*Math.sin(q.s*.047),pillar=Math.floor(turn/Math.PI),cleft=Math.min(1,Math.abs(Math.sin(turn))*2.2),high=q.h-q.f,top=q.arch?q.h-12.5:Math.min(q.h-1.4,q.f+high*Math.max(.12,q.part+(hash(pillar)-.5)*.5)+(hash(q.s*1.3)-.5)*1.6-(1-cleft)*3),low=q.f-3
      const out=v=>.15+cleft*(.7+1.5*v)+(hash(q.s*3.1+Math.floor(v*rows)*7.3)-.5)*.5*cleft+(wave(v*high*.45+pillar*5,1.3)-.4)*1.1*Math.max(.3,cleft)
      return {cleft,pillar,at:Array.from({length:rows+1},(_,r)=>{const v=r/rows,o=Math.max(.05,out(v)),y=top+(low-top)*v+(r&&r<rows?(hash(q.s+r*11)-.5)*.7:0);return [q.at[0]+q.n[0]*o,y,q.at[1]+q.n[1]*o]}),back:[q.at[0]-q.n[0]*.2,top+.35,q.at[1]-q.n[1]*.2]}
    })
    shape.forEach((a,i)=>{
      const b=shape[(i+1)%shape.length];if(!a||!b)return
      const dark=Math.min(a.cleft,b.cleft)<.45;for(let r=0;r<rows;r++){const [p,q,v,w]=[a.at[r+1],b.at[r+1],b.at[r],a.at[r]],tone=hash(Math.floor((p[1]+v[1])/6)*3.7+a.pillar*.9)*.75+hash(i*1.7+r*3.3)*.25;u({ink:dark?(r%3?'#6f6758':'#776e5e'):ROCK[Math.floor(tone*5)],kind:EARTH,loose:true},()=>{if((i+r)%2){k.polygon([p,q,v]);k.polygon([p,v,w])}else{k.polygon([p,q,w]);k.polygon([q,v,w])}})}
      u({ink:'#7f7d5f',kind:PLASTER,loose:true},()=>k.quad(a.at[0],b.at[0],b.back,a.back))
    })
    // The walk behind the parapet.
    u({ink:'#a59a86',kind:PAVING},()=>{
      k.lid(WALK,51.45)
      const inner=EDGES.map(({a,d},i)=>{const q=EDGES.at(i-1).d,x=d[0]+q[0],z=d[1]+q[1],r=Math.hypot(x,z)||1,w=6.4/Math.max(.55,r/2);return [a[0]+z/r*w,a[1]-x/r*w]})
      EDGES.forEach(({a,b},i)=>{if(i<29||i>150)return;const j=(i+1)%EDGES.length,[p,q,v,w]=[P(a,a[2]),P(b,b[2]),P(inner[j],b[2]),P(inner[i],a[2])];k.polygon([p,q,v]);k.polygon([p,v,w])})
    })
    // Under the ground of the plateau: the small picture on the map leaves out the land and would show a hollow ring.
    u({ink:'#667a3d',kind:PLAIN},()=>k.lid([[-180,-76],[-198,-62],[-205,-30],[-180,5],[-144,30],[-125,48],[-60,88],[-20,110],[0,140],[130,122],[250,92],[205,12],[100,-52],[25,-95],[-45,-118],[-88,-86],[-125,-66]],49,[[[-81,-62],[-81,-36],[-64,-36],[-64,-62]]]))
    u({ink:STONE,kind:ASHLAR},()=>{for(let i=21;i<43;i++){const a=WALK[i+1],b=WALK[i];front(k,F(a,b),[[0,40],[F(a,b).long,40],[F(a,b).long,51.45],[0,51.45]],[])}})
  }  const roofed=(name,text,draw)=>u({item:{name,text}},draw)
  /* Sentry boxes of stone on the corners of the wall */
  for(const i of [28,47,65,85,103,137]){
    const [x,z,h]=WALL[i];u({ink:STONE,kind:ASHLAR},()=>{k.cone(x,z,.25,1.25,h-2.6,h-.5,8);k.solid(arc(x,z,1.25,22,382,8),h-.5,h+2.9)});u({ink:COPE,kind:PLAIN},()=>{k.cone(x,z,1.5,1.5,h+2.85,h+3.05,8);k.cone(x,z,1.45,.62,h+3.05,h+3.9,8);k.cone(x,z,.62,.12,h+3.9,h+5.2,8)});tip(x,h+5.1,z,.8)
    loose('#2e2c29',DARK,()=>{for(let j=0;j<4;j++)block(F(...[[x,z]].flatMap(()=>{const a=j*Math.PI/2+.39,c=[x+Math.cos(a)*1.17,z+Math.sin(a)*1.17],d=[Math.sin(a)*.2,-Math.cos(a)*.2];return [[c[0]+d[0],c[1]+d[1]],[c[0]-d[0],c[1]-d[1]]]})),0,.4,h+1.3,h+2,.03)})
  }
  roofed(['Seigerturm','Seigerturm'],['Small tower with a dome of sheet metal and an open lantern on the wall beside the gate.','Kleiner Turm mit Blechhaube und offener Laterne auf der Mauer neben dem Tor.'],()=>{
    const [x,z]=[-223.4,-92.5];u({ink:'#94886f',kind:ASHLAR},()=>k.solid(arc(x,z,2.2,0,360,16),50,57.2));u({ink:COPE,kind:PLAIN},()=>k.cone(x,z,2.5,2.5,57.1,57.5,16));m.cupola(x,z,[[2.55,57.5],[2.4,58.4],[1.9,59.4],[1.1,60],[.95,60.2]],{ink:'#6d7479',n:16,turn:0})
    u({ink:'#c9c4b6',kind:PLAIN},()=>{for(let j=0;j<8;j++)k.cone(x+Math.cos(j*.785)*.75,z+Math.sin(j*.785)*.75,.1,.1,60.1,62,5)});m.cupola(x,z,[[1.05,62],[.95,62.3],[.4,63],[.12,65]],{ink:'#6d7479',n:8});tip(x,65,z,1.4)
  })
  roofed(['Hungerturm','Hungerturm'],['Round tower that stands in front of the rock.','Runder Turm, der vor dem Felsen steht.'],()=>{const [x,z]=[-72.9,-159.3];u({ink:STONE,kind:ASHLAR},()=>{k.solid(arc(x,z,3.6,0,360,20),17,53);k.solid(arc(x,z,2.6,0,360,16),53,55.6)});u({ink:'#8f8878',kind:PLAIN},()=>k.cone(x,z,3.75,3.75,52.8,53.1,20));m.cupola(x,z,[[2.9,55.6],[1.5,57.6],[.2,60.2]],{ink:SLATES,n:12});tip(x,60.1,z,1)})
  /* Georgenburg: the portal at the end of the bridge over the moat */
  item(['Main gate','Haupttor'],['A bridge leads over the moat to the gate under the Georgenburg; behind it a dark ramp climbs to the plateau.','Eine Brücke führt über den Graben zum Tor unter der Georgenburg; dahinter steigt eine dunkle Rampe zum Plateau an.'],()=>{
    const f=F([-112.1,-94.4],[-115.7,-88.5]),c=f.long/2
    u({ink:'#b0a48c',kind:ASHLAR},()=>{for(const s of [-1,1]){block(f,c+s*2.4-.45,c+s*2.4+.45,33,42,.5,-.2);block(f,c+s*2.4-.6,c+s*2.4+.6,41.6,42.2,.62,-.2)}block(f,c-3.1,c+3.1,42.2,43,.7,-.2);k.plate(f.frame(c,.2),[[-2.8,43],[2.8,43],[1.7,44.6],[.9,45],[0,46.6],[-.9,45],[-1.7,44.6]],[],.5)})
    for(const s of [-1,1])m.vase(...spot(f,c+s*2.4,.35,43),1.6)
    loose('#d8c27a',PLAIN,()=>k.plate(f.frame(c,.52),[[-.7,43.3],[.7,43.3],[.7,44.5],[0,45.3],[-.7,44.5]],[],.12))
    const a=f.at(c,.1),b=[-132.6,-106.4],g=F(b,a),l=g.long;u({ink:'#8f8672',kind:WOOD},()=>k.beam([b[0],28.6,b[1]],[a[0],36.1,a[1]],3.4,.4));u({ink:'#7d6b55',kind:WOOD},()=>{for(let i=1;i<6;i++)for(const o of [-1.4,1.4]){const [x,z]=g.at(l*i/6,o);k.solid(rect(g.frame(l*i/6,o),.3,.3),25,28.4+7.5*i/6);k.solid(rect(g.frame(l*i/6,o),.12,.12),28.4+7.5*i/6,29.7+7.5*i/6)}for(const o of [-1.45,1.45])k.beam(spot(g,0,o,29.7),spot(g,l,o,37.2),.14,.12)})
  })
  // The scissor-shaped work in the moat with the second gate; its foot is measured.
  item(['Grabenschere with the Medusa Gate','Grabenschere mit Medusentor'],['Gate work of 1729 to 1736 in the moat, named after its shape like scissors. A head of Medusa on the keystone was to frighten enemies; above it are the arms of Saxony and Poland.','Torwerk von 1729 bis 1736 im Graben, benannt nach seiner Form wie eine Schere. Ein Medusenhaupt am Schlussstein sollte Feinde abschrecken; darüber steht das sächsisch-polnische Wappen.'],()=>{
    const ring=SHEARS,gate=F([-137.2,-114],[-143.5,-107.2]),c=gate.long/2,back=F([-140.5,-92],[-122,-129.4])
    u({ink:STONE,kind:ASHLAR},()=>k.solid(ring,22,34.4,{openings:[[gate.at(c),26,'round',3,4.4,1.4,'door'],[back.at(back.long*.385),28.5,'round',2.8,3.6,1.4,'dark']]}));u({ink:'#978d79',kind:PAVING},()=>k.lid(ring,34.42))
    loose(COPE,PLAIN,()=>ring.forEach((a,i)=>{const h=F(a,ring[(i+1)%ring.length]);block(h,0,h.long,34.1,34.7,.25,-.6)}))
    u({ink:'#a99d85',kind:ASHLAR},()=>{for(const s of [-1,1])block(gate,c+s*2.3-.45,c+s*2.3+.45,25,32.4,.45,-.2);block(gate,c-3,c+3,32.4,33,.6,-.2);k.plate(gate.frame(c,.2),[[-2.2,34.6],[2.2,34.6],[1.3,36.2],[0,37.2],[-1.3,36.2]],[],.6)})
    loose('#c9b26e',PLAIN,()=>{k.plate(gate.frame(c,.56),[[-.75,34.9],[.75,34.9],[.75,36],[0,36.7],[-.75,36]],[],.14);k.plate(gate.frame(c,.1),arc(0,31.2,.5,0,360,10),[],.35)});for(const s of [-1,1])m.vase(...spot(gate,c+s*2.7,.1,34.6),1.5)
  })
  /* Well House: pediments, chimneys */
  u({item:WELL},()=>{
    for(const [f,y] of [[F([-71.4,-6.6],[-74.3,-17.6]),65.9]]){
      const q=(a,o,v)=>spot(f,a,o,v),l=f.long;u({ink:'#eae8e1',kind:PLASTER},()=>k.polygon([q(.1,.25,y),q(l-.1,.25,y),q(l/2,.25,y+2.9)]));u({ink:SLATES,kind:SLATE},()=>{R.up([q(-.3,.5,y),q(l/2,.5,y+3.2),q(l/2,-5,y+3.2),q(-.3,-.6,y)]);R.up([q(l+.3,.5,y),q(l+.3,-.6,y),q(l/2,-5,y+3.2),q(l/2,.5,y+3.2)])})
      loose('#d6d2c6',PLAIN,()=>{k.beam(q(-.2,.4,y+.05),q(l+.2,.4,y+.05),.4,.35);k.beam(q(-.2,.4,y+.1),q(l/2,.4,y+3.1),.35,.3);k.beam(q(l+.2,.4,y+.1),q(l/2,.4,y+3.1),.35,.3)})
      loose('#b9b3a4',PLAIN,()=>{for(const [a,v,r] of [[0,1.1,.62],[-1,.7,.45],[1,.7,.45],[-1.9,.5,.35],[1.9,.5,.35],[0,1.9,.3]])k.plate(f.frame(l/2+a,.32),arc(0,y+v,r,0,360,10),[],.2);k.beam(q(l/2-1.9,.35,y+.4),q(l/2+1.2,.35,y+1.6),.12,.12);k.beam(q(l/2+1.9,.35,y+.4),q(l/2-1.2,.35,y+1.6),.12,.12)})
    }
    for(const [x,z] of [[-81.2,-18.5],[-75.8,-2]])m.chimney(x,z,15,69,72.4,{l:1.4,w:1})
    for(const f of [F([-74.6,-17.6],[-76.9,-26.2]),F([-69.2,2.1],[-71.7,-6.5]),F([-71.4,-6.6],[-74.3,-17.6]),F([-80.3,5.1],[-69.2,2.1]),F([-82.6,-3.6],[-80.3,5.1])])for(const a of [.5,f.long-.5])loose('#f4f2ec',PLAIN,()=>block(f,a-.42,a+.42,54.8,65.5,.1))
  })
  /* Magdalenenburg: clocks, dormers, finials */
  u({item:MAGDALENA},()=>{
    const all=[F([-53.3,13.9],[-49.8,13.2]),F([-54.1,10],[-53.3,13.9]),F([-50.6,9.3],[-54.1,10])];for(const f of all){loose('#efece2',PLAIN,()=>k.plate(f.frame(f.long/2,.06),arc(0,71.4,.95,0,360,20),[],.08));loose('#26282b',PLAIN,()=>{k.beam(spot(f,f.long/2,.13,71.4),spot(f,f.long/2,.13,72.1),.08,.04);k.beam(spot(f,f.long/2,.13,71.4),spot(f,f.long/2+.45,.13,71.6),.08,.04)})}
    tip(-52.1,75.1,11.6,2);tip(-31.7,76,-1.6,2.2)
    m.sheds(F([-33.5,.5],[-55.1,4.7]),67.8,74.2,7.2,[[4,69],[9,70.4],[14,69]],{ink:SLATES,w:1.5});m.sheds(F([-7.9,-4.6],[-29,-.4]),67.8,74.2,7.2,[[5,69],[10,70.4],[16,69]],{ink:SLATES,w:1.5});m.sheds(F([-52.4,18.8],[-5.1,9.5]),67.8,74.2,7.2,[[8,69],[15,70.4],[22,69],[29,70.4],[36,69]],{ink:SLATES,w:1.5})
  })
  /* Garrison church: courses of the tower, its finial */
  u({item:CHURCH},()=>{const ring=[[22.1,5.8],[20.8,.9],[16.2,2.1],[17.3,7.1]];for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]])loose('#8b8067',PLAIN,()=>{for(const y of [68,76.6,82.8])block(F(ring[a],ring[b]),-.15,F(ring[a],ring[b]).long+.15,y,y+.35,.16)});tip(19.1,89.5,4,2.4)})
  /* Old barracks: dormers and stairs */
  u({item:BARRACKS},()=>{
    const row=(a,b,low,back,step,ys)=>{const f=F(a,b),n=Math.floor((f.long-5)/step);m.sheds(f,low,67.7,back,ys.flatMap((y,j)=>Array.from({length:n},(_,i)=>[2.5+(i+(j%2?1:.5))*step,y])),{ink:SLATES,w:1.15,h:.7})}
    row([-91.9,35.5],[-126.2,24.5],62,6,3.6,[63,64.8]);row([-22.6,57.6],[-91.9,35.5],62,6,3.6,[63,64.8]);row([-106.7,44.7],[-26.6,70.3],60.3,7.2,3.8,[61.7,63.8])
    const f=F([-128,30.2],[-21.4,63.8]);for(let i=0;i<11;i++){const [x,z]=f.at(6+i*9.6,0);m.chimney(x,z,17,67,68.9,{l:.9,w:.7,flues:1})}
  })
  /* New arsenal: pediments over its windows, dormers */
  u({item:ARSENAL},()=>{
    for(const [a,b,n] of NEW){const f=F(a,b);for(let i=0;i<n;i++){const c=(i+.5)*f.long/n;loose('#d9c49b',PLAIN,()=>{block(f,c-1.05,c+1.05,57.35,57.6,.2);k.plate(f.frame(c,.1),[[-1.1,57.6],[1.1,57.6],[0,58.4]],[],.2)})}}
    const each=(a,b,ys,s)=>{const f=F(a,b);m.sheds(f,65,74,8.4,ys.flatMap((y,j)=>Array.from({length:Math.floor((f.long-8)/s)},(_,i)=>[4+(i+(j%2?1:.5))*s,y])),{ink:SLATES,w:1.5,h:.85})};each([-102.2,-81.2],[-64.7,-59],[66.6,69,71],5);each([-56.1,-73.7],[-93.6,-95.8],[66.6,69,71],5)
  })
  /* Old arsenal: corner stones */
  u({item:OLD},()=>{for(const [a,b] of [[[-96.7,110.3],[-85.6,121]],[[-76.8,89.7],[-96.7,110.3]],[[-65.7,100.4],[-76.8,89.7]],[[-79.6,114.8],[-65.7,100.4]],[[-82.1,124.4],[-76.5,118.6]]]){const f=F(a,b);for(const c of [.07,f.long-.07])m.quoins(f,c,50.4,59,{ink:'#dcaa78',w:1,h:.62,out:.06})}
    const n=F([-76.8,89.7],[-96.7,110.3]);m.sheds(n,59.2,71.5,7.7,[5,11,17,23].flatMap((a,i)=>[[a,62+i%2*2.5],[a+2,67-i%2]]),{ink:SLATES,w:.8,h:.5})})
  /* Treasury: gable towards the court with door, hatch and round window; lightning rods */
  u({item:TREASURY},()=>{const f=F([-103.3,5.9],[-100.9,-2]),c=f.long/2;loose('#c9b58c',PLAIN,()=>{block(f,c-1.05,c+1.05,54,57,.08);block(f,c-.8,c+.8,57.6,60.2,.08);k.plate(f.frame(c,.06),arc(0,61.4,.62,0,360,16),[],.1)});loose('#3c4146',IRON,()=>{block(f,c-.75,c+.75,54.05,56.7,.12);block(f,c-.55,c+.55,57.8,59.9,.12)});loose('#363e45',GLASS,()=>k.plate(f.frame(c,.1),arc(0,61.4,.4,0,360,16),[],.08));for(const [x,z] of [f.at(c),f.at(c,-15.7)])tip(x,63.2,z,3.4)})
  /* Officers' mess: the glass gable with brown louvres */
  u({item:MESS},()=>{const f=F([-127,89.9],[-118.7,94.4]),c=f.long/2,h=a=>58.7-Math.abs(a)*.98,pane=(ink,kind,a,b,y,o)=>loose(ink,kind,()=>k.plate(f.frame(c,o),[[a,y],[b,y],[b,h(b)],...a<0&&b>0?[[0,h(0)]]:[],[a,h(a)]],[],.06));pane('#4d5a62',GLASS,-4.1,4.1,54.35,.03);for(const [a,b] of [[-3,-1.9],[-.55,.55],[1.9,3]])pane('#7a5a41',WOOD,a,b,54.3,.09);for(const a of [-2.1,2.1])loose('#7a5a41',WOOD,()=>block(f,c+a-.35,c+a+.35,51,54.4,.12))})
  friedrichsburg()
  function friedrichsburg(){u({item:PAVILION},()=>{
    const [x,z]=[77.9,-88.7],YELLOW='#e6bd5c',PALE='#efe9d8'
    tip(x,71.4,z,2.4);m.chimney(82.4,-92.2,40,63,69.6,{l:.9,w:.7,flues:1})
    for(const [a,b] of OCT){const f=F(a,b);loose(PALE,PLAIN,()=>{for(const c of [.22,f.long-.22])block(f,c-.22,c+.22,56,63.9,.07);block(f,0,f.long,59.1,59.4,.12);block(f,0,f.long,63.6,64,.16)})}
    const eight=OCT.map(([a])=>a),size=t=>eight.map(([a,b])=>[x+(a-x)*t,z+(b-z)*t]),tiers=[[1.1,64.1],[1.04,64.6],[.74,68.1],[.79,68.2],[.79,68.45],[.4,70.1],[.03,71.6]]
    u({ink:COPPER,kind:PLAIN},()=>tiers.slice(1).forEach(([t,y],i)=>{const [a,b]=[size(tiers[i][0]),size(t)];a.forEach((p,j)=>{const q=a[(j+1)%8],v=b[(j+1)%8],w=b[j];k.polygon([P(p,tiers[i][1]),P(q,tiers[i][1]),P(v,y),P(w,y)])})}))
    // The stairs: a landing over the arch, two flights, and vases on the posts.
    const f=F([73.4,-81.2],[82.8,-81.4]),c=f.long/2,wall=(r,y0,y1)=>u({ink:YELLOW,kind:PLASTER},()=>k.solid(r.map(([a,o])=>f.at(a,o)),y0,y1,{under:false}))
    u({ink:YELLOW,kind:PLASTER},()=>{const g=F(f.at(c-2.6,1.2),f.at(c+2.6,1.2));front(k,g,[[0,55],[g.long,55],[g.long,59.1],[0,59.1]],[[g.at(g.long/2),55.9,'round',1.9,2.7,1.2,'door']])});loose('#a39a86',PLAIN,()=>m.arch(f.part(0,f.long,1.2),c,55.9,57.65,.98,.4,.14,10))
    u({ink:'#a9a08c',kind:PAVING},()=>k.solid([[c-2.7,-2.4],[c+2.7,-2.4],[c+2.7,1.3],[c-2.7,1.3]].map(([a,o])=>f.at(a,o)),58.95,59.25))
    for(const s of [-1,1]){
      const n=16,run=.38,g=a=>c+s*a;for(let i=0;i<n;i++){const a=2.6+i*run,y=59.1-(i+1)*3.1/(n+1);const r=[[g(a),-1.6],[g(a+run),-1.6],[g(a+run),1.2],[g(a),1.2]];wall(s>0?r:r.reverse(),55,y);u({ink:'#a9a08c',kind:PAVING},()=>k.quad(...(s>0?[r[3],r[2],r[1],r[0]]:[r[0],r[1],r[2],r[3]]).map(([q,o])=>spot(f,q,o,y+.02))))}
      const end=2.6+n*run;loose('#9d9581',PLAIN,()=>{for(const o of [1.1,-1.5]){const [u0,y0,u1,y1]=s>0?[g(2.7),59.2,g(end),56.1]:[g(end),56.1,g(2.7),59.2];rail(k,f,u0,y0,u1,y1,o,{step:.42})}});loose('#9d9581',PLAIN,()=>rail(k,f,s>0?c:c-2.6,59.2,s>0?c+2.6:c,59.2,1.1,{step:.42}))
      for(const [a,y] of [[2.6,59.2],[end,56.1],[2.6+n*run/2,57.7]]){const [p,,q]=spot(f,g(a),1.1,0);loose('#9d9581',PLAIN,()=>k.solid(rect(f.frame(g(a),1.1),.42,.42),y-.3,y+1.05));m.vase(p,y+1.05,q,1)}
    }
  })}
}

const text=(name,own,en,de)=>({name:[name,own],text:[en,de]})
const WELL=text('Well House','Brunnenhaus','Miners from the Ore Mountains sank the well from 1563 to 1569, 152.5 metres deep. Jean de Bodt built this house over it from 1735 to 1737, with a vault of sandstone up to 4.5 metres thick against bombs.','Bergleute aus dem Erzgebirge teuften den Brunnen von 1563 bis 1569 ab, 152,5 Meter tief. Jean de Bodt baute darüber 1735 bis 1737 dieses Haus, mit einem bis zu 4,5 Meter dicken Sandsteingewölbe gegen Bomben.')
const MAGDALENA=text('Magdalenenburg','Magdalenenburg','Built in 1621 and 1622 as a palace for the court over the cellars of a brewery, a store for provisions since 1819. From 1725 to 1819 its cellar held the giant cask of Augustus the Strong with 238,600 litres.','1621 und 1622 als Schloss für den Hof über den Kellern eines Brauhauses gebaut, seit 1819 Proviantmagazin. Von 1725 bis 1819 lag im Keller das Riesenfass Augusts des Starken mit 238.600 Litern.')
const CHURCH=text('Garrison church','Garnisonskirche','The oldest building on the rock: a chapel of the Bohemian castle of the 13th century, rebuilt in 1516 and consecrated again in 1676.','Das älteste Bauwerk auf dem Felsen: eine Kapelle der böhmischen Burg des 13. Jahrhunderts, 1516 umgebaut und 1676 neu geweiht.')
const BARRACKS=text('Old Barracks','Alte Kaserne','Built in 1589 and 1590, 112 metres long, with 64 equal vaulted rooms on one floor. Two rooms were for the family of one soldier. In 1715 and 1716 one half was raised by a storey.','1589 und 1590 gebaut, 112 Meter lang, mit 64 gleich großen gewölbten Räumen auf einem Geschoss. Je zwei gehörten der Familie eines Soldaten. 1715 und 1716 wurde eine Hälfte um ein Geschoss erhöht.')
const ARSENAL=text('New Arsenal','Neues Zeughaus','Built in 1631 as a hall for feasts over the dark ramp, an arsenal since 1816. Through trapdoors in its floor the defenders could reach the ramp below, the only way into the fortress.','1631 als Festsaal über der dunklen Auffahrt gebaut, seit 1816 Zeughaus. Durch Falltüren im Boden erreichten die Verteidiger die Auffahrt darunter, den einzigen Weg in die Festung.')
const OLD=text('Old Arsenal','Altes Zeughaus','Built in 1594 for weapons and gear of all kinds except gunpowder. After 1871 cells for state prisoners were put in.','1594 für Waffen und Kriegsgerät aller Art außer Pulver gebaut. Nach 1871 wurden Zellen für Staatsgefangene eingebaut.')
const TREASURY=text('Treasury','Schatzhaus','Built in 1854 and 1855 for the money of the Saxon treasury, with walls up to 1.8 metres thick.','1854 und 1855 für die Gelder des sächsischen Finanzministeriums gebaut, mit bis zu 1,8 Meter dicken Wänden.')
const PAVILION=text('Friedrichsburg','Friedrichsburg','Pavilion of 1589 on the edge of the rock, first called Christiansburg, with guns below and a room for feasts above. From 1729 to 1731 it got its Baroque form with the double stairs and a table that rose from the kitchen into the hall.','Pavillon von 1589 am Rand des Felsens, zuerst Christiansburg genannt, unten mit Geschützen, oben mit einem Festraum. Von 1729 bis 1731 erhielt er seine barocke Gestalt mit der doppelten Treppe und einem Tisch, der aus der Küche in den Saal emporfuhr.')
const GEORGE=text('Georgenburg','Georgenburg','Successor of the medieval castle in which Emperor Charles IV stayed in 1359. Rebuilt in 1619 for Elector John George I, later a prison of the state.','Nachfolgerin der mittelalterlichen Burg, in der sich 1359 Kaiser Karl IV. aufhielt. 1619 für Kurfürst Johann Georg I. umgebaut, später Staatsgefängnis.')
const TOR=text('Gatehouse','Torhaus','Built from 1589 over the entrance of the fortress.','Ab 1589 über dem Eingang der Festung gebaut.'),FLANK=text('Streichwehr','Streichwehr','Wing built from 1589 on between gatehouse and Georgenburg. Guns in its cellars covered the entrance.','Ab 1589 gebauter Flügel zwischen Torhaus und Georgenburg. Geschütze in den Kellern deckten den Eingang.')
const SICK=text('Former hospital','Ehemaliges Lazarett','House with two gabled wings among trees.','Haus mit zwei Giebelflügeln unter Bäumen.'),GATE=text('Outer gate','Äußeres Tor','The first barrier on the way up, roofed with slabs of stone.','Die erste Sperre auf dem Weg nach oben, mit Steinplatten gedeckt.')
const MESS=text('Officers’ mess','Offizierskasino','The officers moved here in 1895. The extension with the glass gable is of our time; today it is a restaurant.','1895 zogen die Offiziere hierher. Der Anbau mit dem Glasgiebel ist aus unserer Zeit; heute ist es eine Gaststätte.'),STABLE=text('Commandant’s stable','Kommandantenpferdestall','Built in 1828 for six horses.','1828 für sechs Pferde gebaut.')
const GUARD=text('Main guard','Hauptwache','Guard house of 1888 with three cells for soldiers.','Wachgebäude von 1888 mit drei Zellen für Soldaten.'),HUT=text('Crew hut','Mannschaftsbaracke','Hut of dark boards.','Baracke aus dunklen Brettern.')
/** Walls of the New Arsenal with its tall windows [from, to, how many], and the corners of the Friedrichsburg. */
const NEW=[[[-102.2,-81.2],[-82.7,-69.6],4],[[-82.7,-69.6],[-77.4,-66.5],1],[[-70.8,-62.6],[-64.7,-59],1],[[-64.7,-59],[-56.1,-73.7],3],[[-56.1,-73.7],[-93.6,-95.8],7]]
const OCT=[[[76,-83.2],[80.4,-83.4]],[[80.5,-83.4],[83.4,-86.6]],[[83.4,-86.8],[83.3,-91]],[[83,-91.2],[79.9,-94]],[[79.8,-94],[75.5,-93.8]],[[75.5,-93.8],[72.6,-90.6]],[[72.6,-90.6],[72.7,-86.2]],[[72.7,-86.2],[74.8,-84.2]]]
const hall=q=>own(q,['#e8dfca',PLASTER],{bands:()=>[[43.8,'#9f947e',RUBBLE],[999,'#e8dfca',PLASTER]]}),S=[SLATES,SLATE],WHITE=['#e9e7e0',PLASTER],own=(item,wall,more)=>({...item,wall,roof:S,windows:null,...more}),low=['#dfd3b8',PLASTER],slabs={wall:['#a99c83',ASHLAR],roof:['#958b78',ASHLAR],windows:null,eaves:0}
const HOUSES=[
  ...[[-102,-100,TOR],[-128,-78,TOR],[-91.7,-99.7,TOR],[-106,-77,TOR],[-108,-125,FLANK],[-105,-114,FLANK],[-98,-119,FLANK],[-118,-145,GEORGE],[-128,-148,GEORGE],[-122,-161,GEORGE]].map(([x,z,q])=>[x,z,hall(q)]),
  [-79,-78,own(ARSENAL,['#e9d9b4',PLASTER])],[-80,105,own(OLD,WHITE)],[-81,120,own(OLD,WHITE)],[-78,117,own(OLD,WHITE)],
  ...[[-20,5],[-6,2],[-31.5,-1.6],[-52,11.6]].map(([x,z])=>[x,z,own(MAGDALENA,['#c8745a',PLASTER],{trim:'#d98a6c'})]),
  ...[[10,0],[21,-3],[6.3,4.5],[3.4,-3.2],[4.9,1]].map(([x,z])=>[x,z,own(CHURCH,['#dcd9cf',PLASTER])]),[19,4,own(CHURCH,['#a08f70',ASHLAR])],
  [-76,46,own(BARRACKS,['#dfb873',PLASTER],{bands:(x,y,z)=>x*.31-z<-72?[[56.7,'#ab9870',RUBBLE],[99,'#dfb873',PLASTER]]:null})],
  [-78,-10,own(WELL,WHITE)],[-84,-9,own(WELL,WHITE)],[-80,-26,own(WELL,['#b5a88e',ASHLAR])],[-84.3,-9,own(WELL,['#b5a88e',ASHLAR])],
  ...[[-3,-66],[-11,-55.3],[4,-77]].map(([x,z])=>[x,z,own(SICK,['#e4cd96',PLASTER],{trim:'#b98a5a'})]),
  [-109,0,own(TREASURY,['#b8a47c',ASHLAR],{trim:'#cdb98e'})],[78,-88.7,{...PAVILION,wall:['#e6bd5c',PLASTER],windows:null,eaves:0,paintRoof:()=>false}],
  [-117,80,own(MESS,['#d9d6cc',PLASTER],{trim:'#3f4448'})],[-108,66,{wall:WHITE,windows:null,roof:['#8a8c8c',PLAIN],eaves:0}],[-123,54,{wall:WHITE,roof:['#a35d48',TILES],windows:null}],
  [-104,-42,own(STABLE,['#ddd8cb',PLASTER])],[-37,107,own({},['#e3d5b3',PLASTER])],[-132,-6,{...HUT,wall:['#4a3a30',WOOD],roof:['#5a5550',SLATE],windows:null,trim:'#8d6b49'}],[-151,-12,own({},low)],[-113,-22,own(GUARD,low)],
  ...[[-20,146],[-27,141],[-29,155],[-14,136]].map(([x,z])=>[x,z,own({},WHITE,{roof:['#6a5a52',SLATE]})]),[-197,24,{wall:['#c9b48a',PLASTER],roof:[COPPER,PLAIN],windows:null}],...[[67,-50],[69.4,-54]].map(([x,z])=>[x,z,{wall:['#cbb68c',PLASTER],roof:[COPPER,PLAIN],windows:null}]),[-113.6,65.2,{wall:WHITE,windows:null,roof:['#8a8c8c',PLAIN],eaves:0}],[-118.3,-35.4,own({},low)],[-27.9,159.6,{...slabs}],
  ...[[-164,-112],[-165,-128],[-159,-122],[-165,-138],[-154.5,-139],[-165,-108]].map(([x,z])=>[x,z,{...GATE,...slabs}])
]
/** Windows cut into the measured walls, after photographs: [from, to, [[sill, how many or places along the wall, width, height, options]]]. */
function windows(k,ground,data){
  data.forEach(b=>{if(b.base<25&&b.top>50&&b.top<52||b.foot.some(r=>within(r,41,8)||within(r,-72.9,-159.3)||within(r,-128,-120)||b.base>66&&within(r,77.9,-88.7)))b.skip=true})
  const m=carpenter(k,{trim:'#b3a07c',dark:'#3b3430'}),all=[],set=(a,b,rows)=>{const f=F(a,b);for(const [y,at,w,h,o] of rows)for(const t of Array.isArray(at)?at:Array.from({length:at},(_,i)=>(i+.5)/at))all.push(...m.pane(f,t*f.long,y,w,h,{frame:.13,bars:[2,3],...o}))}
  const arch={kind:'round',frame:0,bars:[2,4]},hole={back:'dark',bars:null,deep:.5},door={kind:'round',back:'door',frame:0},s=[1,1.45]
  u(GEORGE,()=>{
    set([-127,-169.6],[-134.9,-159.3],[[47,[.62],.7,1],[52,[.3,.72],...s],[57.3,[.2,.5,.8],...s],[62.3,[.2,.5,.8],...s]]);set([-114.8,-167.5],[-122.6,-170.8],[[52,2,...s],[57.3,2,...s],[62.3,2,...s]]);set([-120.5,-151.3],[-110.3,-164.4],[[52.4,4,...s],[57.3,4,...s],[62,4,...s]])
    set([-129.3,-154.8],[-133.9,-142.3],[[46.6,[.7],.7,1],[51.6,[.25,.72],...s],[56,[.2,.45,.55,.85],.9,1.3],[60,[.2,.5,.8],...s]]);set([-133.9,-142.3],[-127.8,-139.5],[[47.4,[.5],.5,1,hole],[51.8,[.5],...s],[56.2,[.5],...s],[60.2,[.5],...s]]);set([-133.9,-142.3],[-127.8,-139.5],[[64.8,[.38,.62],.7,1]])
    set([-124.5,-142.4],[-113.8,-136],[[51.4,[.12,.32,.52,.72],...s],[56,5,...s],[59.8,5,...s]]);set([-124.5,-142.4],[-113.8,-136],[[46.8,[.88],1.7,2.8,door]])
    set([-113.2,-132],[-110.4,-115.6],[[48.3,4,.8,1],[52.6,5,...s],[57.6,5,...s]]);set([-103.6,-120.5],[-106.2,-136],[[48.6,4,...s],[53.4,5,...s],[58,5,...s]])
    for(const [a,b,n] of [[[-108,-110.5],[-107,-102.9],3],[[-107.1,-102.7],[-109.8,-98.2],2],[[-112.1,-94.4],[-115.7,-88.5],2],[[-115.8,-88.3],[-122.3,-85.9],3],[[-122.3,-85.9],[-127.2,-84.2],2]])set(a,b,[[47.2,n,.8,1],[51.6,n,...s],[55.4,n,...s],[59.2,n,...s]])
    set([-112.1,-94.4],[-115.7,-88.5],[[36.3,[.5],2.8,4,door]]);set([-132.3,-82.4],[-130.1,-75.5],[[51.6,2,...s],[55.6,2,...s]]);set([-127.6,-84],[-132.3,-82.4],[[51.6,2,...s],[55.6,2,...s]])
    for(const [a,b,n] of [[[-122.7,-70],[-115,-72.8],3],[[-114.4,-73],[-107.9,-75.4],3],[[-91.9,-102.3],[-92.8,-109.2],2],[[-92.8,-109.2],[-93.7,-117],3]])set(a,b,[[52,n,1.1,1.8,arch],[56,n,...s],[59.2,n,...s]])
  })
  for(const [a,b,n] of NEW)set(a,b,[[53.8,n,1.5,3.4,{bars:[4,7],ink:'#cfb98d'}]])
  // Magdalenenburg: three rows of low grated windows, arched ones above.
  const store=(a,b,n)=>set(a,b,[[57,n,1.5,.95,{ink:'#d8b08e',bars:[5,2]}],[59.7,n,1.5,.95,{ink:'#d8b08e',bars:[5,2]}],[62.2,n,1.5,.95,{ink:'#d8b08e',bars:[5,2]}],[64.4,n,1.4,1.9,arch]])
  store([-33.5,.5],[-55.1,4.7],4);store([-7.9,-4.6],[-29,-.4],4);store([-52.4,18.8],[-5.1,9.5],9);store([-55.1,4.7],[-52.4,18.8],[.13,.87])
  set([-31.1,-4.8],[-33.4,-4.3],[[57,[.5],1.2,2.3,door],[61.4,[.5],.8,1.4],[65.4,[.5],.8,1.4],[69.6,[.5],.8,1.6]]);set([-29,-3.5],[-30.9,-4.8],[[63.4,[.5],.7,1.3],[69.6,[.5],.7,1.6]]);set([-33.6,-4.1],[-34.7,-2.4],[[63.4,[.5],.7,1.3],[69.6,[.5],.7,1.6]])
  for(const [a,b] of [[[-54.1,10],[-53.3,13.9]]])set(a,b,[[57.2,[.5],1.3,2.4,door],[61.4,[.5],.9,1.2],[64.8,[.5],.9,1.2],[68.2,[.5],1,1.3,arch]])
  set([-2,3.7],[-3,-1.1],[[59,[.5],.9,1.2],[63,[.5],.9,1.2],[67.5,[.5],.9,1.2]])
  // Church
  const lancet=[60,[.3,.72],1.4,4,{kind:'round',frame:0,bars:[4,8]}];set([16.5,-6.9],[5.5,-3.9],[lancet]);set([7.7,4.7],[16.2,2.6],[[60,[.3],1.4,4,lancet[4]]]);set([24.5,-.1],[22.6,-7.1],[[60,[.5],1.4,4,lancet[4]]]);set([20.7,-7.2],[17.4,-6.3],[[60,[.5],1.4,4,lancet[4]]]);set([4.3,-4.7],[4.9,-1.9],[[64,[.5],.6,1.2,hole]]);set([5.1,-5],[3,-4.5],[[58,[.5],1.1,2.3,door]])
  for(const [a,b] of [[[22.1,5.8],[20.8,.9]],[[17.3,7.1],[22.1,5.8]],[[16.2,2.6],[17.3,7.1]],[[21.2,.5],[15.7,1.8]]])set(a,b,[[77.6,[.33,.67],1,4,{kind:'round',...hole}],[64,[.5],.4,1.2,hole],[72,[.5],.4,1.2,hole]])
  // Old Barracks
  const small={ink:'#eee6d2',bars:[2,3]};set([-91.9,35.5],[-126.2,24.5],[[59.2,17,1,1.6,small]]);set([-22.6,57.6],[-91.9,35.5],[[59.2,34,1,1.6,small]]);set([-106.7,44.7],[-26.6,70.3],[[57.6,40,1,1.55,small],[53.6,[.03,.1,.17,.24,.31,.38,.45,.52],1.1,1.8,arch]]);set([-130.3,37.1],[-106.7,44.7],[[57.6,11,1,1.55,small],[52.6,4,1.2,2.1,door]])
  set([-128,30.2],[-130.3,37.1],[[57.6,[.25,.42,.8],1,1.5,small],[61.4,[.5],1,1.4,small]]);set([-126.2,24.5],[-128,30.2],[[57.6,[.35,.75],1,1.5,small],[61.4,[.72],1.2,1.2,arch]]);set([-22.5,67.6],[-21.4,63.8],[[57.8,2,1,1.9,small],[61.6,[.6],1,1.5,small]])
  // Old Arsenal
  const orange={ink:'#d9a878',bars:[2,2]},o=[.9,1.15];set([-76.8,89.7],[-96.7,110.3],[[52.4,[.12,.45,.8],...o,orange],[56.4,[.06,.13,.3,.38,.55,.62,.8,.92],...o,orange]]);set([-79.6,114.8],[-65.7,100.4],[[52.4,[.3,.75],...o,orange],[56.4,[.1,.25,.45,.6,.75,.92],...o,orange]])
  for(const [a,b,gate] of [[[-65.7,100.4],[-76.8,89.7],1],[[-96.7,110.3],[-85.6,121],0]]){set(a,b,[[56.4,[.14,.3,.46,.62,.86],...o,orange],[52.6,[gate?.72:.5],...o,orange]]);set(a,b,[[60.4,[.24,.4,.6,.76],...o,orange],[63.8,[.4,.6],...o,orange],[67.2,[.5],.45,.45,hole]]);if(gate)set(a,b,[[50.9,[.3],2.3,3.2,door]])}
  set([-82.1,124.4],[-76.5,118.6],[[56.4,[.3,.7],...o,orange]]);set([-82.1,124.4],[-76.5,118.6],[[60.4,[.5],...o,orange]])
  // Well House
  const w={ink:'#d3cebf',bars:[3,4]},house=(a,b,n,d)=>set(a,b,[[56,Array.from({length:n},(_,i)=>(i+.5)/n).filter((_,i)=>i!==d),1.4,2.3,{...arch,bars:[3,4]}],[60,n,1.4,1.9,w],[63.2,n,1.4,1.7,w],...d===undefined?[]:[[55.4,[(d+.5)/n],1.5,2.9,door]]])
  house([-74.6,-17.6],[-76.9,-26.2],3,0);house([-71.4,-6.6],[-74.3,-17.6],3,1);house([-69.2,2.1],[-71.7,-6.5],3,2);house([-80.3,5.1],[-69.2,2.1],3,0);house([-82.6,-3.6],[-80.3,5.1],3);set([-85.7,-14.6],[-82.7,-3.6],[[60,3,1.4,1.9,w],[63.2,3,1.4,1.7,w]]);set([-87.9,-23.3],[-86.5,-18.1],[[60,2,1.4,1.9,w],[63.2,2,1.4,1.7,w]]);set([-81.7,-24.9],[-87.9,-23.3],[[60,2,1.4,1.9,w],[63.2,2,1.4,1.7,w]])
  // Hospital
  const h={ink:'#c98e63',bars:[2,3]},floors=n=>[[57.7,n,1.1,1.9,h],[61.3,n,1.1,1.7,h]];set([-.8,-59],[6.7,-70.4],floors(5));set([-5.6,-74.2],[-13.5,-62.1],floors(5));for(const [a,b,n] of [[[-7.5,-48],[-2.9,-55.1],2],[[-18.3,-55.1],[-7.5,-48],4],[[-13.7,-62.2],[-18.3,-55.1],2],[[.8,-84.3],[-3.8,-77.3],2],[[11.6,-77.3],[.8,-84.3],4],[[7,-70.2],[11.6,-77.3],2]]){set(a,b,[...floors(n),[64.8,n,1,1.5,h]]);if(n<3)set(a,b,[[68.5,[.5],1,1.4,h]])}
  // Friedrichsburg
  OCT.forEach(([a,b],i)=>set(a,b,i?[[60.2,2,1.15,2.2,{ink:'#efe9d8',bars:[3,5]}]]:[[59.4,[.5],1.4,3,{ink:'#efe9d8',bars:[3,6]}]]))
  // The smaller houses
  set([-92.6,-35.5],[-106.9,-51.6],[[54.4,5,1,1.6,arch]]);set([-114.8,-44.7],[-100.5,-28.6],[[54.4,5,1,1.6,arch]])
  set([-48.8,92.3],[-34.2,125.9],[[55.8,10,1.1,1.5]]);set([-25.9,122.3],[-33.1,105.2],[[56,5,1.1,1.5]]);set([-33.1,105.2],[-40.6,88.7],[[56,5,1.1,1.5]]);set([-14.9,149],[-10,143.1],[[56,2,1.1,1.6],[60.4,2,1.1,1.6]]);set([-22.2,157.7],[-17.2,151.8],[[56,2,1.1,1.6],[60.4,2,1.1,1.6]]);set([-10.2,142.4],[-20.4,134],[[61.2,[.3,.6],1.1,1.5]]);set([-20.8,133.8],[-25.3,139.2],[[56,2,1.1,1.6],[60.4,2,1.1,1.6]]);set([-36.1,152.7],[-25.9,161.2],[[55.8,5,1.5,2.6,{bars:[3,3]}]])
  set([-137.3,50.3],[-113.2,64.5],[[51.8,8,1,1.4]]);set([-110.4,59.5],[-134.4,45.3],[[52,7,1,1.4]])
  // The glass gable of the former officers' mess
  const glass={frame:0,bars:null,back:'glass',deep:.2};set([-127,89.9],[-118.7,94.4],[[51,4,1.7,3,glass]]);set([-118.7,94.4],[-106.4,71.8],[[51.4,[.1,.2,.3,.4,.5,.6],2.1,2.5,glass],[51.6,[.78,.92],1,1.5]]);set([-114.6,67.3],[-127,89.9],[[51.4,8,1.6,2.5,glass]])
  set([-110.4,59.5],[-101.5,64.4],[[52,3,2,2,glass],[56,3,2,1.6,glass]]);set([-101.5,64.4],[-105.7,72.1],[[52,2,2,2,glass],[56,2,2,1.6,glass]])
  for(const [a,b,n] of [[[-140,-15.3],[-120.7,-7.7],5],[[-125.5,4.5],[-144.6,-3],5],[[-144.6,-3],[-161.9,-9.8],4],[[-157.1,-22],[-140,-15.3],4]])set(b,a,[[54,n,1,1.5]])
  set([-198.7,28.9],[-191.6,23.3],[[55.4,3,1.2,2,arch]])
  return all
  function u({name,text},draw){k.using({item:{name,text}},draw)}
}
export const castle=inValley(town,{river:-183.8},{
  id:'koenigstein',name:['Königstein Fortress','Festung Königstein'],place:['Germany','Deutschland'],spot:[14.05827,50.91918],zero:300,survey:200,reach:360,office:'sn',clear:(x,z)=>x>200&&(within(RING,x,z)||edge(x,z)[0]<9),
  level:[[[[-300,-250],[-300,250],[300,250],[300,-250]],(x,z,y)=>{if(within(AROUND,x,z))y=Math.min(y,26);const [d,,foot]=edge(x,z);if(d>9)return y;if(within(RING,x,z))return d<3.6?foot:y;return Math.min(y,foot+d*.9)}]],
  look:{wall:[CREAM,PLASTER],roof:[SLATES,SLATE],trim:'#cdbd9d',windows:null,chimneys:false,parts:HOUSES,openings:windows},
  more,home:[[-40,40,0],235,16,560],mini:{view:[[0,45,0],235,20,560],foot:12},table:[10,0,300,215],
  about:['Outlines, walls and roofs of the houses come from the official 3D survey of Saxony, the edge of the rock and the heights of the wall from its terrain model. The faces of the rock, the wall with its sentry boxes, the gates and the stairs are drawn by hand, and so are the windows, after photographs. The clefts of the rock follow the character of the sandstone and are not measured one by one. Windows on hidden sides and of the smaller houses are estimated. The inside, the casemates and the well are not shown, nor is the lift at the foot of the wall.','Umrisse, Wände und Dächer der Häuser stammen aus der amtlichen 3D-Vermessung Sachsens, die Kante des Felsens und die Höhen der Mauer aus ihrem Geländemodell. Die Felswände, die Mauer mit ihren Wachttürmchen, die Tore und Treppen sind von Hand gezeichnet, ebenso die Fenster, nach Fotografien. Die Klüfte des Felsens folgen dem Charakter des Sandsteins und sind nicht einzeln vermessen. Fenster auf verdeckten Seiten und an kleineren Häusern sind geschätzt. Das Innere, die Kasematten und der Brunnen sind nicht gezeigt, ebenso wenig der Aufzug am Fuß der Mauer.'],
  stages:[[2025,['Today','Heute'],['The fortress as an open-air museum: buildings of four centuries behind a wall of some 1,800 metres on the edge of the table mountain.','Die Festung als Freilichtmuseum: Bauten aus vier Jahrhunderten hinter einer rund 1800 Meter langen Mauer auf der Kante des Tafelbergs.']]],
  sights:[[['Above the Elbe','Über der Elbe'],[0,20,0],200,24,900],[['Gates and moat','Tore und Graben'],[-135,36,-112],290,24,85],[['Georgenburg and bastion','Georgenburg und Bastion'],[-125,50,-140],240,10,130],[['Barracks and Magdalenenburg','Kaserne und Magdalenenburg'],[-50,56,25],215,24,170],[['Well House','Brunnenhaus'],[-76,60,-12],70,10,60],[['Garrison church','Garnisonskirche'],[8,66,0],335,8,75],[['Friedrichsburg','Friedrichsburg'],[78,61,-87],172,8,34],[['Rock faces in the south','Felswände im Süden'],[70,38,150],150,5,130],[['Old Arsenal','Altes Zeughaus'],[-80,56,105],190,7,90]],
  story:[['Königstein is a table mountain of sandstone, 240 metres above the Elbe, with sheer walls up to 40 metres high. A Bohemian burgrave is mentioned in 1233; in 1241 King Wenceslas I sealed a charter on the borders here, “on the stone of the king”. Around 1408 the castle came to the Wettins, and in 1459 it became part of Saxony for good.','Der Königstein ist ein Tafelberg aus Sandstein, 240 Meter über der Elbe, mit bis zu 40 Meter hohen senkrechten Wänden. 1233 wird ein böhmischer Burggraf genannt; 1241 siegelte König Wenzel I. hier eine Grenzurkunde „auf dem Stein des Königs“. Um 1408 kam die Burg an die Wettiner, und 1459 fiel sie endgültig an Sachsen.'],
    ['Elector August had the well sunk from 1563. In 1589 Elector Christian I ordered the rock to be made a fortress; walls, gatehouse, barracks and arsenal stood by 1594. Later electors added buildings for feasts, and Augustus the Strong had the largest wine cask of Europe built in 1725. Under his son the fortress reached its full extent about 1737.','Kurfürst August ließ ab 1563 den Brunnen abteufen. 1589 befahl Kurfürst Christian I. den Ausbau zur Festung; Mauern, Torhaus, Kaserne und Zeughaus standen bis 1594. Spätere Kurfürsten fügten Bauten für Feste hinzu, und August der Starke ließ 1725 das größte Weinfass Europas bauen. Unter seinem Sohn erreichte die Festung um 1737 ihre volle Ausdehnung.'],
    ['The fortress was held to be impregnable, and it was the prison of the Saxon state from 1588 to 1922. Johann Friedrich Böttger, later an inventor of European porcelain, sat here, and so did Mikhail Bakunin in 1849 and August Bebel in 1874. In March 1848 the chimney sweep Sebastian Abratzky climbed up through a cleft without any tools; he got three days of arrest.','Die Festung galt als uneinnehmbar und war von 1588 bis 1922 Staatsgefängnis Sachsens. Hier saßen Johann Friedrich Böttger, der spätere Miterfinder des europäischen Porzellans, 1849 Michail Bakunin und 1874 August Bebel. Im März 1848 kletterte der Schornsteinfeger Sebastian Abratzky ohne Hilfsmittel durch eine Felsspalte hinauf; er bekam drei Tage Arrest.'],
    ['In both world wars captured officers were held on the rock. The French general Henri Giraud fled from here to Switzerland in 1942. After the war the Red Army used the fortress as a hospital, and from 1949 it was a home for juvenile offenders. Since 1955 it has been a museum.','In beiden Weltkriegen wurden gefangene Offiziere auf dem Felsen festgehalten. Der französische General Henri Giraud floh 1942 von hier in die Schweiz. Nach dem Krieg nutzte die Rote Armee die Festung als Lazarett, ab 1949 war sie Jugendwerkhof. Seit 1955 ist sie Museum.']],
  sources:[['Königstein Fortress: history','https://www.festung-koenigstein.de/en/history.html'],['Königstein Fortress: Well House','https://www.festung-koenigstein.de/de/festungsplan-station/brunnenhaus.html'],['Königstein Fortress: Friedrichsburg','https://www.festung-koenigstein.de/de/festungsplan-station/friedrichsburg.html'],['Königstein Fortress: Abratzky’s Chimney','https://www.festung-koenigstein.de/en/tour-location/abratzkys-chimney.html'],['Burgenwelt: Königstein','https://www.burgenwelt.org/deutschland/koenigst/burgenwelt-koenigst-deutschland.pdf'],['Free State of Saxony: restoration of the west buildings','https://www.sib.sachsen.de/download/2015_NL_Dresden_I_Festung_Koenigstein.pdf']]
})
