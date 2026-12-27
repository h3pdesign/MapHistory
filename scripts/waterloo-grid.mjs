// Heights of Waterloo on the grid of its plan, as the other battles have them, for the table model of the museum of battles:
// node scripts/waterloo-grid.mjs writes public/battles/waterloo.dem from public/waterloo.tif. The fit is that of src/battleTerrain.js.
import {readFile,writeFile} from 'node:fs/promises'
import {readDEM} from '../src/geo.js'

const file=await readFile(new URL('../public/waterloo.tif',import.meta.url)),{values,nx,ny,bounds:[west,south,east,north]}=await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
const NX=200,NY=117,out=Buffer.alloc(NX*NY*2),near=(v,most)=>Math.max(0,Math.min(most,v))
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
  const x=i/(NX-1)*1200,y=j/(NY-1)*702,lon=.000103592739*x+.000000601309162*y+4.35482766,lat=-.000000912686819*x-.0000642089824*y+50.6941549
  const u=near((lon-west)/(east-west)*(nx-1),nx-1),v=near((north-lat)/(north-south)*(ny-1),ny-1),a=Math.min(nx-2,u|0),b=Math.min(ny-2,v|0),p=u-a,q=v-b,at=(m,n)=>values[n*nx+m]
  out.writeInt16LE(Math.round(10*((at(a,b)*(1-p)+at(a+1,b)*p)*(1-q)+(at(a,b+1)*(1-p)+at(a+1,b+1)*p)*q)),(j*NX+i)*2)
}
await writeFile(new URL('../public/battles/waterloo.dem',import.meta.url),out)
