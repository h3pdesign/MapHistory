import {fetch} from './files.js'

// The Hercules, Wilhelmshöhe Palace and the buildings of their park, for Kassel in 3D. They are the drawings of the castle museum
// (src/castles/bergpark.js, herkules.js, wilhelmshoehe.js), taken over by scripts/kassel-park.mjs, which describes the file. Schönbrunn comes
// into Vienna in 3D and Prague Castle into Prague in 3D in the same way.
let park
/** Reads the file once. Resolves without the park if it is missing, as the town stands without it. */
export const readPark=(city='kassel')=>fetch(`./plans/${city}-park.dem`).then(r=>{if(!r.ok)throw Error(city+'-park.dem');return r.arrayBuffer()}).then(unpackPark).catch(e=>console.error(e))
/** Keeps the park for bergpark() and returns it. */
export function unpackPark(buffer){
  const long=new DataView(buffer).getUint32(0,true),{spots,items,colours,parts}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,long)))
  let from=4+long
  const read=(Kind,n)=>{const a=new Kind(buffer.slice(from,from+n*Kind.BYTES_PER_ELEMENT));from+=a.byteLength;return a}
  // The museum keeps the root of the light, the city the light itself.
  const ink=colours.map(c=>c.map(v=>(v*8+4)**2/255))
  return park={spots,parts:parts.map(([castle,item,first,last,corners,count])=>{
    const p={castle,item:items[item],first,last,at:read(Int16Array,corners*3),index:read(Uint16Array,count*3),ink:Array.from(read(Uint8Array,count),i=>ink[i])};from+=from%2
    return p
  })}
}
/** o.castle: the drawing, its spot is o.centre; lift: metres that it is raised, so that its lawns lie on the land; only: names of the parts of it that belong to this building, not: those that do not. */
export function bergpark(m,_,h,y,{year,castle,lift=0,only,not=[],centre:[x,z]}){
  if(!park)return
  const zero=park.spots[castle][2]+lift
  for(const p of park.parts){
    const name=p.item?.name[0]
    if(p.castle!==castle||year<p.first||year>p.last||only&&!only.includes(name)||not.includes(name))continue
    const draw=()=>{
      const corner=i=>[p.at[i*3]/20+x,p.at[i*3+1]/20+zero,p.at[i*3+2]/20+z]
      for(let t=0;t<p.ink.length;t++){
        const from=m.count,c=p.ink[t]
        m.tri(corner(p.index[t*3]),corner(p.index[t*3+1]),corner(p.index[t*3+2]),'plaster')
        for(let i=from;i<m.count;i++)for(let k=0;k<3;k++)m.colour[i*4+k]=c[k]
      }
    }
    // A tap on a temple or fountain tells of that one.
    if(p.item)m.part({name:p.item.name,about:{dates:['',''],text:p.item.text},model:{height:0},more:{castle}},draw);else draw()
  }
}
