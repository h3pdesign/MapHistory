// Where two surfaces of different looks lie in one plane, the graphics card takes now one and now the other, and they flicker as the
// view moves. layered() lifts the one drawn later a little above the one drawn first, for src/cityView.js.

/** How far apart the surfaces lie then, in metres. Seen from kilometres away, 2 centimetres are not enough: the card rounds the corners to
 *  1/256 of a pixel, which is more than a centimetre there. */
export const LIFT=.06
// Surfaces closer than this count as one plane, in metres; smaller shared areas are left alone, in square metres.
const NEAR=.01,SKIP=.25
// The area that two triangles share, seen along the axis that is left out. Each is given as the place of its first corner in the list.
function shared(at,i,j,u,v){
  let poly=[[at[i+u],at[i+v]],[at[i+3+u],at[i+3+v]],[at[i+6+u],at[i+6+v]]]
  const turn=Math.sign((at[j+3+u]-at[j+u])*(at[j+6+v]-at[j+v])-(at[j+3+v]-at[j+v])*(at[j+6+u]-at[j+u]))
  for(let k=0;k<3&&poly.length;k++){
    const a=j+k*3,b=j+(k+1)%3*3,ax=at[a+u],ay=at[a+v],dx=(at[b+u]-ax)*turn,dy=(at[b+v]-ay)*turn,next=[]
    for(let n=0;n<poly.length;n++){
      const p=poly[n],q=poly[(n+1)%poly.length],s=dx*(p[1]-ay)-dy*(p[0]-ax),t=dx*(q[1]-ay)-dy*(q[0]-ax)
      if(s>=0)next.push(p)
      if(s>=0!==t>=0)next.push([p[0]+(q[0]-p[0])*s/(s-t),p[1]+(q[1]-p[1])*s/(s-t)])
    }
    poly=next
  }
  let sum=0
  for(let n=0;n<poly.length;n++){const p=poly[n],q=poly[(n+1)%poly.length];sum+=p[0]*q[1]-q[0]*p[1]}
  return Math.abs(sum)/2
}

/** Parts the surfaces of a Mesh of src/cityModel.js that share a plane. both: they are seen from both sides. Returns how many were lifted. */
export function layered(mesh,both){
  const {at,colour,pattern,normal:light}=mesh,n=mesh.count/3|0,normal=new Float32Array(n*3),face=new Int32Array(n),planes=new Map()
  for(let i=0;i<n;i++){
    const o=i*9,a=at[o+3]-at[o],b=at[o+4]-at[o+1],c=at[o+5]-at[o+2],d=at[o+6]-at[o],e=at[o+7]-at[o+1],f=at[o+8]-at[o+2]
    let x=b*f-c*e,y=c*d-a*f,z=a*e-b*d
    const l=Math.hypot(x,y,z),same=i&&at[o]===at[o-9]&&at[o+1]===at[o-8]&&at[o+2]===at[o-7]
    x/=l;y/=l;z/=l;normal[i*3]=x;normal[i*3+1]=y;normal[i*3+2]=z
    // The two halves of a rectangle stay together.
    face[i]=same&&x*normal[i*3-3]+y*normal[i*3-2]+z*normal[i*3-1]>.9999?face[i-1]:i
    if(!(l>SKIP*2))continue
    const s=both&&(y<-.001||Math.abs(y)<=.001&&(x<-.001||Math.abs(x)<=.001&&z<0))?-1:1,far=(x*at[o]+y*at[o+1]+z*at[o+2])*s
    // A number for each plane: its direction in steps of a hundredth, its distance in steps of 5 centimetres.
    const key=((Math.round(x*s*100+.37)+101)*203+Math.round(y*s*100+.37)+101)*406+(z*s>0?203:0)+Math.round(far*20+.37)*16744000
    const list=planes.get(key);if(list)list.push(i);else planes.set(key,[i])
  }
  // Surfaces look alike with the same colour, pattern and light. Those that face opposite ways are lit differently.
  const alike=(i,j)=>colour[i*12]===colour[j*12]&&colour[i*12+1]===colour[j*12+1]&&pattern[i*9+2]===pattern[j*9+2]&&Math.abs(light[i*12]-light[j*12])+Math.abs(light[i*12+1]-light[j*12+1])+Math.abs(light[i*12+2]-light[j*12+2])<8
  const pairs=[]
  for(const list of planes.values()){
    if(list.length<2)continue
    const k=list[0]
    if(list.every(i=>alike(i,k)))continue
    const nx=Math.abs(normal[k*3]),ny=Math.abs(normal[k*3+1]),nz=Math.abs(normal[k*3+2]),[u,v,w]=ny>.6?[0,2,1]:nx>nz?[2,1,0]:[0,1,2],steep=Math.abs(normal[k*3+w])
    const low=(i,c)=>Math.min(at[i*9+c],at[i*9+3+c],at[i*9+6+c]),high=(i,c)=>Math.max(at[i*9+c],at[i*9+3+c],at[i*9+6+c])
    const row=list.map(i=>[i,low(i,u),high(i,u),low(i,v),high(i,v)]).sort((a,b)=>a[1]-b[1])
    for(let p=0;p<row.length;p++)for(let q=p+1;q<row.length&&row[q][1]<row[p][2]-.05;q++){
      const [i,,,a0,a1]=row[p],[j,,,b0,b1]=row[q]
      if(b0>a1-.05||a0>b1-.05||face[i]===face[j]||alike(i,j))continue
      const x=normal[i*3],y=normal[i*3+1],z=normal[i*3+2],turn=x*normal[j*3]+y*normal[j*3+1]+z*normal[j*3+2]
      if(Math.abs(turn)<.9999||Math.abs(x*(at[j*9]-at[i*9])+y*(at[j*9+1]-at[i*9+1])+z*(at[j*9+2]-at[i*9+2]))>NEAR)continue
      if(shared(at,i*9,j*9,u,v)/steep>SKIP)pairs.push([Math.max(i,j),Math.min(i,j),turn>0])
    }
  }
  if(!pairs.length)return 0
  const rank=new Uint8Array(n);let lifted=0
  for(const [i,j,same] of pairs.sort((a,b)=>face[a[0]]-face[b[0]]||a[1]-b[1])){const a=face[i],b=face[j],up=same?rank[b]+1:rank[b]?0:1;if(up>rank[a])rank[a]=Math.min(8,up)}
  for(let i=0;i<n;i++){
    const r=rank[face[i]]*LIFT;if(!r)continue
    lifted++;for(let c=0;c<9;c++)at[i*9+c]+=normal[i*3+c%3]*r
  }
  return lifted
}
/** The same for several meshes that are drawn at once, all seen from both sides. */
export function together(meshes){
  const count=meshes.reduce((sum,m)=>sum+m.count,0),whole={count}
  for(const [name,Kind,width] of [['at',Float32Array,3],['colour',Uint8Array,4],['normal',Int8Array,4],['pattern',Float32Array,3]]){
    whole[name]=new Kind(count*width);let from=0
    for(const m of meshes){whole[name].set(m[name].subarray(0,m.count*width),from);from+=m.count*width}
  }
  const lifted=layered(whole,true);let from=0
  if(lifted)for(const m of meshes){m.at.set(whole.at.subarray(from,from+m.count*3));from+=m.count*3}
  return lifted
}
