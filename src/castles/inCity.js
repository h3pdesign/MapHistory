import * as CITY from '../cityModel.js'
import {castleKit,ASHLAR,BRICK,RUBBLE,SLATE,TILES} from './kit.js'

// A building from the gallery of castles in a city in 3D, such as src/paris3d.js. draw(kit) draws it with its lightest parts, y 0 on the
// ground. In the city's list of models it needs `at`, longitude and latitude of its own point 0, 0. Its shape is then drawn like all others:
//   shapes:{notredame:inCity(k=>cathedral(k,{fine:false}))}, models:{'Notre-Dame':['notredame',69,source,{at:[2.34991,48.85297]}]}
// keep(sheet) can leave out sheets of small parts.
const stone=[CITY.ASHLAR+.045,1.6,.72],roof=[CITY.SHINGLES+.1,1,1],plain=[CITY.PLAIN,1,1],patterns={[ASHLAR]:stone,[RUBBLE]:stone,[BRICK]:stone,[SLATE]:roof,[TILES]:roof}
// Courses and slates follow the shader of the city. Colours of the kit are roots of the light, those of the city the light itself.
export function inCity(draw,keep=()=>true){
  let sheets
  return (m,parts,h,y,{centre:[x,z],year})=>{
    if(!sheets){const kit=castleKit();draw(kit);sheets=[...kit.sheets.values()].filter(s=>s.n&&!['room','core'].includes(s.part)&&keep(s))}
    for(const {span:[from,to],n,at,normal,uv,colour} of sheets){
      if(year<from||year>to)continue
      if(m.count+n>m.room)m.grow(Math.ceil((m.count+n)*1.2))
      for(let i=0;i<n;i++){
        const j=m.count++,[kind,wide,high]=patterns[colour[i*4+3]]||plain
        m.at[j*3]=at[i*3]+x;m.at[j*3+1]=at[i*3+1]+y;m.at[j*3+2]=at[i*3+2]+z
        for(let c=0;c<3;c++){m.normal[j*4+c]=normal[i*4+c];m.colour[j*4+c]=Math.round(colour[i*4+c]**2/255)}
        m.pattern[j*3]=uv[i*2]/wide;m.pattern[j*3+1]=uv[i*2+1]/high;m.pattern[j*3+2]=kind
      }
    }
  }
}
