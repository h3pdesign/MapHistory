// Gives the castles of a landscape in 3D to the city in 3D in which they lie: node scripts/kassel-park.mjs kassel vienna prague
//
// Draws them as src/castles does, keeps the largest triangles and writes public/plans/<city>-park.dem for src/kasselPark.js:
// the length of a JSON text (4 bytes) and the text, filled up with spaces to a multiple of 4; then for each of its parts the corners, whole
// numbers of 5 centimetres from the spot of the castle, the triangles as numbers of their corners, and for each triangle the number of its colour.
import {readFileSync,writeFileSync} from 'node:fs'
import {castle as prague} from '../src/castles/praguecastle.js'
import {within} from '../src/castles/kit.js'
import {members} from '../src/castles/region.js'
import {castle as schoenbrunn} from '../src/castles/schoenbrunn.js'
import {raise} from '../src/castles/raise.js'

// Saint Vitus in Prague stood without its nave and western towers until the building of 1873 to 1929. In metres from the crossing, u to the choir
// and v to the south, as in src/castles/vitus.js. Only the choir and the great south tower are older; the year in between is ESTIMATED.
const nave=([x,y,z])=>{const X=x+66.4,Z=z+19.9,u=X*.9345-Z*.356,v=X*.356+Z*.9345;return y>54&&u<-7&&u>-92&&Math.abs(v)<27&&!(u>-29&&v>4.5)}
// Prague Castle on its hill. The houses of the town below, which the museum shows around it, are those of the city here.
const hill=[[-262,60],[-215,150],[-150,118],[-70,116],[-15,62],[20,52],[90,6],[214,-66],[262,-90],[280,-120],[262,-150],[256,-180],[240,-190],[120,-146],[30,-108],[-15,-90],[-65,-84],[-90,-84],[-104,-62],[-150,-48],[-188,-38],[-262,-24]]
// City: its castles, how many triangles of each stay, and the first year of a place in a castle that is younger than its drawing says, or Infinity to leave it out
const CITIES={kassel:{castles:members.bergpark,most:{herkules:30000,wilhelmshoehe:24000,bergpark:24000}},vienna:{castles:[schoenbrunn],most:{schoenbrunn:30000}},prague:{castles:[prague],most:{praguecastle:45000},since:(item,at)=>!item&&!within(hill,at[0],at[2])?Infinity:(item?.name[0]==='Cathedral of Saint Vitus'||at[1]>80)&&nave(at)?1905:item?.name[0]==='Obelisk'?1928:0}}
const root=new URL('../',import.meta.url),dem=name=>{const b=readFileSync(new URL(`public/castles/${name}.dem`,root));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
for(const city of process.argv.slice(2)){
  const {castles,most,since}=CITIES[city],items=[],parts=[],bodies=[],colours=[]
  for(const castle of castles){
    const {sheets}=raise(castle,dem(castle.id),{forest:true}),all=[]
    for(const s of sheets){
      if(s.part!=='solid'&&s.part!=='water')continue
      const owner=new Array(s.n/3)
      for(const [a,b,item] of [...s.marks].sort((p,q)=>q[1]-q[0]-p[1]+p[0]))for(let i=a;i<b;i++)owner[i]=item
      for(let i=0;i<s.n;i+=3){
        const p=[0,1,2].map(j=>[0,1,2].map(c=>Math.round(s.at[(i+j)*3+c]*20))),[a,b,c]=p,u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k])
        const size=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/800;if(!size)continue
        // Gravel lies on the land of the city, which paints it.
        if(city==='vienna'&&u[1]===0&&w[1]===0&&p[0][1]<60&&['25,24,21'].includes([0,1,2].map(c=>s.colour[i*4+c]>>3).join()))continue
        // Thin parts such as railings and columns count more than their size.
        const from=since?.(owner[i/3],[0,1,2].map(k=>(a[k]+b[k]+c[k])/60))||0;if(from===Infinity)continue
        all.push({size,p,item:owner[i/3],span:from>s.span[0]?[from,s.span[1]]:s.span,ink:[0,1,2].map(c=>s.colour[i*4+c]>>3)})
      }
    }
    all.sort((a,b)=>b.size-a.size);const kept=all.slice(0,most[castle.id])
    console.log(castle.id,all.length,'triangles, kept',kept.length,'down to',kept.at(-1).size.toFixed(3),'m²')
    const groups=new Map();for(const t of kept){const key=(t.item?.name[0]||'')+t.span;groups.has(key)||groups.set(key,[]);groups.get(key).push(t)}
    for(const list of groups.values()){
      const corners=[],number=new Map(),index=[],ink=[]
      for(const t of list){for(const c of t.p){const k=c.join();if(!number.has(k)){number.set(k,corners.length/3);corners.push(...c)}index.push(number.get(k))}const key=t.ink.join();let n=colours.indexOf(key);if(n<0)n=colours.push(key)-1;ink.push(n)}
      if(corners.length/3>65535||colours.length>255||corners.some(v=>Math.abs(v)>32767))throw Error(`${castle.id}: ${corners.length/3} corners, ${colours.length} colours`)
      const {item,span}=list[0];let n=item?items.findIndex(i=>i.name[0]===item.name[0]):-1;if(item&&n<0)n=items.push({name:item.name,text:item.text})-1
      parts.push([castle.id,n,...span,corners.length/3,list.length]);bodies.push(Buffer.from(Int16Array.from(corners).buffer),Buffer.from(Uint16Array.from(index).buffer),Buffer.from(Uint8Array.from(ink)))
      const used=corners.length*2+index.length*2+ink.length;if(used%2)bodies.push(Buffer.alloc(1))
    }
  }
  const spots=Object.fromEntries(castles.map(c=>[c.id,[...c.spot,c.zero]]))
  let text=JSON.stringify({spots,items,colours:colours.map(c=>c.split(',').map(Number)),parts});while(Buffer.byteLength(text)%4)text+=' '
  const head=Buffer.alloc(4);head.writeUInt32LE(Buffer.byteLength(text));const out=Buffer.concat([head,Buffer.from(text),...bodies])
  writeFileSync(new URL(`public/plans/${city}-park.dem`,root),out);console.log(parts.length,'parts,',colours.length,'colours,',out.length,'bytes')
}
