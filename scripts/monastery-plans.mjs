// Draws the ground plans of the monasteries as small pictures for the overview of the Christian orders, each in the year that
// its plan usually shows: node scripts/monastery-plans.mjs, after a change of a plan of the region monasteries.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {cities} from '../src/plans.js'

const root=new URL('../public/',import.meta.url),out=new URL('orders/plans/',root),W=320,H=240
const fills={g:'#e6d5af',o:'#a9bd83',a:'#eadcb8',A:'#cfd6a4',r:'#fffaf0',h:'#7fb0b3',x:'#a08259',b:'#a08259',m:'#a08259',s:'#a08259',f:'#77675a',T:'#8a4634',n:'#8a7050',t:'#b04a33',k:'#ddd0ad',d:'#8f9a6d'}
const order='gkdohaArxbmsnftTw',built='xbmsnftT'
const flat=(numbers,unit)=>{let x=0,y=0;return numbers.map((v,i)=>(i%2?y+=v:x+=v)/unit)}
await mkdir(out,{recursive:true})
let sum=0
for(const {id,usual,view:home,also} of cities.filter(c=>c.region==='monasteries')){
  // Where several houses lie far apart, the picture shows the first.
  const view=['meteora','subiaco'].includes(id)?also[0].slice(2):home
  const {items,unit=1e6}=JSON.parse(await readFile(new URL('plans/'+id+'.json',root),'utf8'))
  const [lon0,lat0]=view,kx=111195*Math.cos(lat0*Math.PI/180),stands=items.filter(([,,from,to])=>(from??-Infinity)<=usual&&(to??Infinity)>=usual)
    .map(([kind,rank,,,certainty,en,,,,,areas,lines])=>{
      const metres=list=>list.map(r=>flat(r,unit).map((v,i)=>i%2?(lat0-v)*111195:(v-lon0)*kx))
      return {kind,rank,certainty,named:Boolean(en),areas:metres(areas),lines:metres(lines)}
    }).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))
  // The picture holds the named buildings. Far ones, such as a mill of the abbey, may lie outside.
  const box=[Infinity,Infinity,-Infinity,-Infinity]
  for(const {kind,named,areas} of stands)if(built.includes(kind)&&named)for(const points of areas)for(let i=0;i<points.length;i+=2){
    const [x,y]=[points[i],points[i+1]],far=8.451e6/view[2]
    if(Math.abs(x)>far*1.33||Math.abs(y)>far)continue
    box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)
  }
  if(!Number.isFinite(box[0]))throw Error('No buildings in '+id)
  const metre=Math.min(W*.84/(box[2]-box[0]),H*.84/(box[3]-box[1]),2.6),mx=(box[0]+box[2])/2,my=(box[1]+box[3])/2
  const at=(points,close)=>{
    let d='',last
    const put=points=>{for(let i=0;i<points.length;i+=2){
      const now=((points[i]-mx)*metre+W/2).toFixed(1)*1+' '+((points[i+1]-my)*metre+H/2).toFixed(1)*1
      if(now!==last)d+=(d?'L':'M')+now
      last=now
    }}
    const inside=points.some((v,i)=>i%2===0&&Math.abs((v-mx)*metre)<W&&Math.abs((points[i+1]-my)*metre)<H)||close&&points.length>8
    if(inside)put(points)
    return d&&d.includes('L')?d+(close?'Z':''):''
  }
  const parts=stands.filter(({kind})=>order.includes(kind)).map(item=>{
    const area=item.areas.map(p=>at(p,true)).join(''),line=item.lines.map(p=>at(p)).join(''),{kind,rank}=item
    let svg=''
    if(area&&kind!=='w')svg+=`<path fill="${fills[kind]}" fill-rule="evenodd"${built.includes(kind)?` stroke="#3d2a20" stroke-width="${kind==='t'?.9:.6}"${item.certainty===2?' stroke-dasharray="3 2"':''}`:''} d="${area}"/>`
    if(line&&'rhw'.includes(kind)){
      const wide=kind==='r'?Math.max(1.4,[9,6,4,3][rank]*metre):kind==='h'?2.4:Math.max(1.3,1.6*metre)
      if(kind==='r')svg+=`<path fill="none" stroke="#c5ae84" stroke-width="${(wide+1).toFixed(1)}" d="${line}"/>`
      svg+=`<path fill="none" stroke="${kind==='w'?'#7a2a1c':fills[kind]}" stroke-width="${wide.toFixed(1)}" d="${line}"/>`
    }
    return [kind,svg]
  })
  const under=parts.filter(([kind])=>!built.includes(kind)&&kind!=='w').map(p=>p[1]).join(''),above=parts.filter(([kind])=>built.includes(kind)||kind==='w').map(p=>p[1]).join('')
  // A round length for the scale, at most a third of the width.
  const long=[500,200,100,50,20].find(m=>m*metre<W/3)||10
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" stroke-linejoin="round" stroke-linecap="round"><path fill="#f4ecd8" d="M0 0H${W}V${H}H0Z"/>${under}${above}`+
    `<path fill="none" stroke="#33211a" stroke-width="1.4" stroke-linecap="butt" d="M12 ${H-14}v4h${(long*metre).toFixed(1)}v-4"/><text x="${(16+long*metre).toFixed(0)}" y="${H-9}" font-family="Georgia,serif" font-size="11" fill="#33211a" stroke="#f4ecd8" stroke-width="3" paint-order="stroke">${long} m</text></svg>\n`
  sum+=svg.length
  await writeFile(new URL(id+'.svg',out),svg)
}
console.log(Math.round(sum/1024),'KB')
