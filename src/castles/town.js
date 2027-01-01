import {ShapeUtils,Vector2} from 'three'
import {FACADE,grow,PAVING,PLAIN,RUBBLE,SLATE,TILES,within} from './kit.js'

// The town around a castle: real quays, parks, streets and outlines of houses from a file that scripts/castle_town.py writes to towns/.
// The houses have one roof each and windows painted by the shader (FACADE), so that thousands of them stay light. A castle that uses
// this has a `fade` as well, see view.js, so that the town melts into the haze before its data ends.
const read=text=>{
  const raw=atob(text),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),all=new Int16Array(bytes.buffer);let i=0
  const next=()=>all[i++],times=f=>Array.from({length:next()},f)
  const ring=()=>{let x=0,z=0;return times(()=>{x+=next();z+=next();return [x/10,z/10]})},rings=()=>times(ring)
  return {
    land:times(rings),green:times(rings),
    streets:times(()=>[next()/10,ring()]),trees:times(()=>[next()/10,next()/10]),
    houses:times(()=>({high:next()/10,lean:next()/10,rings:rings()})),
    // Only in files written with --valley, see valley.js.
    ...i<all.length&&{rivers:times(rings),woods:times(rings),vines:times(rings)}
  }
}
const CELL=8,HALF=1440,WIDE=HALF*2/CELL

/** Which squares of a map of 2880 m lie inside the areas: gives inside(x, z). */
export function mask(areas,cell){
  // Even-odd over all rings, row by row.
  const wide=HALF*2/cell,cells=new Uint8Array(wide*wide),edges=areas.flat().flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]]))
  for(let j=0;j<wide;j++){
    const z=(j+.5)*cell-HALF,cross=edges.filter(([a,b])=>a[1]>z!==b[1]>z).map(([a,b])=>(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]).sort((a,b)=>a-b)
    for(let i=0;i<cross.length-1;i+=2)cells.fill(1,j*wide+Math.max(0,Math.ceil((cross[i]+HALF)/cell-.5)),j*wide+Math.max(0,Math.min(wide,Math.ceil((cross[i+1]+HALF)/cell-.5))))
  }
  const at=v=>Math.floor((v+HALF)/cell)
  return {cells,inside:(x,z)=>Math.abs(x)<HALF&&Math.abs(z)<HALF&&cells[at(z)*wide+at(x)]===1}
}

/** text: the export of a file of towns/. Gives the data and `dry(x, z)`: whether a place and all around it is land. */
export function townOf(text){
  const data=read(text)
  let map
  data.dry=(x,z)=>{
    map||=mask(data.land,CELL).cells
    const i=Math.floor((x+HALF)/CELL),j=Math.floor((z+HALF)/CELL)
    for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(!map[Math.max(0,Math.min(WIDE-1,j+b))*WIDE+Math.max(0,Math.min(WIDE-1,i+a))])return false
    return true
  }
  return data
}

/** Fills a ring with holes at the height h. */
export const lids=k=>([ring,...holes],h)=>{
  const v=r=>r.map(p=>new Vector2(...p)),all=[ring,...holes].flat()
  for(const f of ShapeUtils.triangulateShape(v(ring),holes.map(v))){const p=f.map(i=>[all[i][0],h,all[i][1]]),up=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2])>0,[a,b,c]=up?p:[p[0],p[2],p[1]];k.tri(a,b,c,[a,b,c].map(q=>[q[0],q[2]]))}
}

/**
 * Draws a town. y: the height of its ground (ground: null leaves its paving out), or on hills a function of x and z, then streets and houses follow the ground and the
 * castle's own `land` draws quays and shores; sea: that of the water; chimneys: false leaves them out; clear(x, z): where the castle's own file draws everything; open: a ring where the land of
 * the castle itself shows, for a park that is not flat; walls
 * and roofs: colours [ink] of fronts, [ink, kind] of roofs for narrow houses (tiles) and wide ones (flat); tree: that of props.js.
 */
export function drawTown(k,data,{y=0,sea=y-2,clear=()=>false,open,chimneys=true,ground='#a8a297',street='#77736e',lawn='#64803f',quay='#8f887c',tree,trees=600,
  walls=['#d9cfb8','#c7a98a','#e2ddd0','#b98268','#cbbd9c','#d8c08e','#cfc6b6'],roofs=[['#a4583f',TILES],['#4a4a4f',SLATE],['#94523d',TILES]],flat=[['#4c4d52',SLATE],['#63666a',SLATE],['#5b5653',SLATE]]}={}){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
  const lid=lids(k)
  // Ponds inside the open ring are the castle's own.
  const land=open?data.land.map(([ring,...holes])=>[ring,...holes.filter(h=>!h.some(p=>within(open,...p))),...within(ring,...open[0])?[open]:[]]):data.land
  const hills=typeof y==='function',known=new Map
  // Many corners are asked for more than once.
  const at=hills?(x,z)=>{const key=Math.round(x*10)*1e5+Math.round(z*10);let h=known.get(key);if(h===undefined)known.set(key,h=y(x,z));return h}:()=>y
  if(hills&&ground)loose(ground,PLAIN,()=>{
    // Paved ground between the houses, in squares that lie on the slope.
    const size=9,cells=new Set,mark=(x,z)=>{const i=Math.floor(x/size),j=Math.floor(z/size);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)cells.add(`${i+a},${j+b}`)}
    for(const {rings:[r]} of data.houses)if(r.length>4||Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])>9)for(const p of r)if(!clear(...p))mark(...p)
    const parks=data.green.map(([r])=>[r,Math.min(...r.map(p=>p[0])),Math.max(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[1]))])
    for(const c of cells){
      const [i,j]=c.split(',').map(Number),p=(a,b)=>[(i+a)*size,at((i+a)*size,(j+b)*size)+.08,(j+b)*size],m=[(i+.5)*size,(j+.5)*size]
      if(clear(...m)||!data.dry(...m)||parks.some(([r,w,e,n,s])=>m[0]>w&&m[0]<e&&m[1]>n&&m[1]<s&&within(r,...m)))continue
      k.quad(p(0,1),p(1,1),p(1,0),p(0,0),[[0,1],[1,1],[1,0],[0,0]].map(([a,b])=>[(i+a)*size,(j+b)*size]))
    }
  })
  else if(!hills)loose(ground,PLAIN,()=>{for(const a of land)lid(a,y-.02)})
  // Walls of stone where land meets water, not at the rim of the data.
  const rim=Math.max(...data.land.flat(2).map(p=>Math.hypot(...p)))*.985
  if(!hills)loose(quay,RUBBLE,()=>{for(const r of land.flat())if(r!==open)r.forEach((a,i)=>{const b=r[(i+1)%r.length];if(Math.hypot(...a)<rim||Math.hypot(...b)<rim)k.quad([a[0],sea-1.5,a[1]],[b[0],sea-1.5,b[1]],[b[0],y-.02,b[1]],[a[0],y-.02,a[1]])})})
  if(!hills)loose(lawn,PLAIN,()=>{for(const a of data.green)if(!clear(...a[0][0])&&!(open&&a[0].some(p=>within(open,...p))))lid(a,y+.01)})
  loose(street,PAVING,()=>{for(const [w,line] of data.streets)for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5||clear((a[0]+b[0])/2,(a[1]+b[1])/2))continue
    const u=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],e=.35,p=(q,s,t)=>{const x=q[0]+u[0]*s*e-u[1]*t,z=q[1]+u[1]*s*e+u[0]*t;return [x,at(x,z)+(hills?.3:.004),z]}
    for(let j=0,n=hills?Math.ceil(l/10):1,on=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];j<n;j++){const f=on(j/n),g=on((j+1)/n),s=j?0:-1,t=j<n-1?0:1;k.quad(p(f,s,1),p(g,t,1),p(g,t,-1),p(f,s,-1))}
  }})
  data.houses.forEach(({high,lean,rings},n)=>{
    const [x,z]=rings[0][0];if(clear(x,z))return
    const foot=rings[0].map(p=>at(...p)),y=hills?Math.min(...foot):foot[0];if(hills&&y<sea+.3)return
    const gable=lean>=100,half=gable?lean-100:0,rise=gable?Math.min(5.5,half*.95):lean*1.05,eaves=y+high-rise+(hills?(Math.max(...foot)-y)*.5:0),far=Math.hypot(x,z),pick=(list,i)=>list[Math.floor(chance(n*3+i)*list.length)]
    const floors=Math.max(1,Math.round((eaves-y-.7)/3.35)),[roof,made]=pick(gable||rings[0].length<7&&chance(n+.5)<.5?roofs:flat,1)
    loose(pick(walls,0),FACADE,()=>{for(const r of rings)r.forEach((a,i)=>{
      const b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),bays=l<2.4?0:Math.max(1,Math.round(l/2.9)),t=[[0,-.2],[bays,-.2],[bays,floors],[0,floors]]
      k.quad([a[0],y-.7,a[1]],[b[0],y-.7,b[1]],[b[0],eaves,b[1]],[a[0],eaves,a[1]],t)
      if(gable&&l<half*2.3&&(i%2===1)===(Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])>Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1]))){const m=[(a[0]+b[0])/2,eaves+rise,(a[1]+b[1])/2];k.tri([a[0],eaves,a[1]],[b[0],eaves,b[1]],m,[[0,floors],[0,floors],[0,floors]])}
    })})
    loose(roof,made,()=>{
      const up=([p,q],h)=>[p,h,q]
      if(gable){
        const r=rings[0],long=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])>Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1])?r:[r[1],r[2],r[3],r[0]],[a,b,c,d]=long,mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],e=mid(b,c),g=mid(d,a),over=.35
        const out=(p,q)=>[p[0]+(p[0]-q[0])/half*over,p[1]+(p[1]-q[1])/half*over],low=eaves-over*rise/half
        k.quad(up(out(a,g),low),up(out(b,e),low),up(e,eaves+rise),up(g,eaves+rise));k.quad(up(out(c,e),low),up(out(d,g),low),up(g,eaves+rise),up(e,eaves+rise))
      }else if(lean){
        const inner=rings.map(r=>grow(r,-lean))
        rings.forEach((r,j)=>r.forEach((a,i)=>{const m=(i+1)%r.length,b=r[m];k.quad(up(a,eaves),up(b,eaves),up(inner[j][m],eaves+rise),up(inner[j][i],eaves+rise))}))
        lid(inner,eaves+rise)
      }else lid(rings,eaves)
    })
    if(chimneys&&far<420&&chance(n+.2)<.7){const r=rings[0],a=r[0],b=r[1],c=r[2],w=chance(n+.9)*.5+.25,q=[a[0]+(b[0]-a[0])*w+(c[0]-b[0])*.5,a[1]+(b[1]-a[1])*w+(c[1]-b[1])*.5];if(gable)loose('#8f5a48',PLAIN,()=>{const s=.55,h=eaves+rise;k.solid([[q[0]-s,q[1]+s],[q[0]+s,q[1]+s],[q[0]+s,q[1]-s],[q[0]-s,q[1]-s]],h-1,h+1.3,{under:false})})}
  })
  if(tree)for(const [x,z] of data.trees.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b)).slice(0,trees))if(!clear(x,z))tree(x,z,{y:at(x,z)-.1,h:7+chance(x)*6,kind:Math.hypot(x,z)<200?'round':'crown'})
}
