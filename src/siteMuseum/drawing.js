import {stands} from '../plans.js'
import {soften} from '../planEdges.js'

// Draws a ground plan of src/plans.js as an excavation sheet, the text of an SVG: for the walls of the museum of sites, where
// scripts/site-plans.mjs turns it into small pictures, and live on the page of a site, in any year.
export const fills={g:'#e8d8b3',i:'#efe3c4',j:'#dcc391',a:'#efe0b6',A:'#cfd6a4',o:'#b3c48d',h:'#8fb9ba',k:'#d3bf92',d:'#a9a272',x:'#a98d62',b:'#a3705f',m:'#5f9a9c',s:'#8a6a9c',f:'#7c6a5a',n:'#8f7049',t:'#b5503a',p:'#d9a63f',F:'#f1e6cb',V:'#f8f0dc',P:'#4a2a1e',R:'#c4a878',T:'#8a4634',c:'#4a3527',u:'#73777b',l:'#3f6a94'}
export const lines={r:'#fffaf0',h:'#6fa3a6',q:'#3f8288',w:'#7a2a1c',k:'#b59d6b',d:'#8b8455',L:'#5b4332',R:'#7d6248'}
export const built='xbmsnftpTul'
const order='giohjkdaArqRxbmsnftpculwFVLPT',indoors='FVLP'
const paper='#f5edda',ink='#33211a'
const flat=(numbers,unit)=>{let x=0,y=0;return numbers.map((v,i)=>(i%2?y+=v:x+=v)/unit)}

/** The parts of a plan in metres from its middle, east and south, the lower ones first. at is the middle of a part, all that is known of some.
 *  The remains of houses without a name, ruins, come as parts of the kind R. Walls, shores and grounds are rounded as on the map. */
export function metric({items,ruins=[],unit=1e6,straight=false,view:[lon,lat]}){
  const kx=111195*Math.cos(lat*Math.PI/180),metres=list=>list.map(r=>r.map((v,i)=>i%2?(lat-v)*111195:(v-lon)*kx)),flats=(list,by)=>list.map(r=>flat(r,by))
  const rows=items.map(row=>({row,kind:row[0],rank:row[1],certainty:row[4],name:[row[5]],areas:flats(row[10],unit),lines:flats(row[11],unit)}))
  soften(rows,straight)
  const remains=ruins.flatMap(([years,rings,walls])=>[...rings.map(r=>[r,[]]),[[],walls]].map(([rings,walls])=>({row:['R',9,...years,0,'','',lon,lat,0],kind:'R',rank:9,areas:flats(rings,1e6),lines:flats(walls,1e6)})))
  return [...rows,...remains].map(({row,kind,rank,areas,lines})=>({row,kind,rank,at:[(row[7]-lon)*kx,(lat-row[8])*111195],areas:metres(areas),lines:metres(lines)})).filter(p=>order.includes(p.kind)).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))
}
/** What the sheet shows: the box around buildings and walls, at least as far as the usual view of the plan needs. [west, north, east, south] in metres. */
export function extent(parts,zoom){
  const far=9e6/zoom,box=[Infinity,Infinity,-Infinity,-Infinity],few=parts.filter(p=>built.includes(p.kind)||p.kind==='w').length<4
  for(const {kind,rank,areas,lines} of parts)if(built.includes(kind)||'wc'.includes(kind)||few&&('aoj'.includes(kind)||kind==='g'&&rank!==8))for(const points of [...areas,...lines])for(let i=0;i<points.length;i+=2){
    const x=Math.max(-far*1.4,Math.min(far*1.4,points[i])),y=Math.max(-far,Math.min(far,points[i+1]))
    box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)
  }
  return Number.isFinite(box[0])?box:[-far,-far,far,far]
}
/** The square around [longitude, latitude, metres], for a plan with this view. */
export const around=([lon,lat,far],[lon0,lat0])=>{const x=(lon-lon0)*111195*Math.cos(lat0*Math.PI/180),y=(lat0-lat)*111195;return [x-far,y-far*.7,x+far,y+far*.7]}
/** How the box lies on a sheet of this size: pixels per metre, the metres in its middle, and the height of that middle. */
export const scaled=(box,W,H)=>({metre:Math.min(W*.88/(box[2]-box[0]||1),(H-44)*.94/(box[3]-box[1]||1),14),mx:(box[0]+box[2])/2,my:(box[1]+box[3])/2,cy:(H-26)/2})
/** The sheet. parts from metric(), year: what stood then. W and H are its size. live marks the named parts with their number, and over is drawn on top. */
export function sheet(parts,{box,year,W=560,H=420,live=false,over=''}){
  const {metre,mx,my,cy}=scaled(box,W,H)
  const path=(points,close)=>{
    let d='',last,w=Infinity,e=-Infinity,n=Infinity,s=-Infinity
    for(let i=0;i<points.length;i+=2){
      const x=(points[i]-mx)*metre+W/2,y=(points[i+1]-my)*metre+cy
      w=Math.min(w,x);e=Math.max(e,x);n=Math.min(n,y);s=Math.max(s,y)
    }
    if(e<0||w>W||s<0||n>H)return ''
    for(let i=0;i<points.length;i+=2){
      const now=+((points[i]-mx)*metre+W/2).toFixed(1)+' '+ +((points[i+1]-my)*metre+cy).toFixed(1)
      if(now!==last)d+=(d?'L':'M')+now
      last=now
    }
    return d.includes('L')?d+(close?'Z':''):close&&d?d+'h.8v.8z':''
  }
  let body=''
  parts.forEach(({row,kind,rank,at,areas,lines:ways},i)=>{
    // Columns and seats need room.
    if(!stands(row,year)||(kind==='P'||kind==='F')&&metre<.35||kind==='L'&&metre<1.1||kind==='R'&&metre<.25)return
    // A place without an outline is a dot, a quarter without one only its name.
    if(!areas.length&&!ways.length){
      const x=(at[0]-mx)*metre+W/2,y=(at[1]-my)*metre+cy
      if(row[5]&&!'ja'.includes(kind)&&x>0&&x<W&&y>0&&y<H-26)body+=`<g${live?` data-part="${i}"`:''}><path fill="${fills[kind]||fills.x}" stroke="${ink}" stroke-width=".7" d="M${(x-3.5).toFixed(1)} ${y.toFixed(1)}a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0"/></g>`
      return
    }
    const area=kind==='w'?'':areas.map(p=>path(p,true)).join(''),way=lines[kind]?ways.map(p=>path(p)).join('')+(kind==='w'?areas.map(p=>path(p,true)).join(''):''):''
    if(!area&&!way)return
    const dash=row[4]===2?' stroke-dasharray="3 2"':'',part=live&&row[5]&&!'ghi'.includes(kind)&&!indoors.includes(kind)?` data-part="${i}"`:''
    let svg=''
    if(area)svg+=`<path fill="${fills[kind]||fills.x}" fill-rule="evenodd"${kind==='j'?' fill-opacity=".45"':kind==='R'?' fill-opacity=".7"':''}${built.includes(kind)?` stroke="${ink}" stroke-width=".7"${dash}`:kind==='g'?' stroke="#b89a63" stroke-width=".8"':''} d="${area}"/>`
    if(way){
      const wide=kind==='r'?Math.max(1,Math.min(10,[14,8,5,4][rank]*metre||0)):kind==='h'?Math.max(1.6,Math.min(9,12*metre)):kind==='w'?Math.max(1.3,Math.min(5,3.5*metre)):kind==='L'||kind==='R'?Math.max(.4,Math.min(1.2,.35*metre)):Math.max(1.2,Math.min(8,6*metre))
      if(kind==='r')svg+=`<path fill="none" stroke="#c9b386" stroke-width="${(wide+1).toFixed(1)}" d="${way}"/>`
      svg+=`<path fill="none" stroke="${lines[kind]}" stroke-width="${wide.toFixed(1)}"${kind==='q'?' stroke-dasharray="7 3"':kind==='L'?' stroke-opacity=".45"':dash} d="${way}"/>`
    }
    body+=part?`<g${part}>${svg}</g>`:svg
  })
  const long=[5000,2000,1000,500,200,100,50,20,10].find(m=>m*metre<W/3.4)||5,bar=long*metre,foot=H-13
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" stroke-linejoin="round" stroke-linecap="round"><path fill="${paper}" d="M0 0H${W}V${H}H0Z"/>${body}${over}`+
    `<path fill="${paper}" d="M0 ${H-28}H${W}V${H}H0Z"/><path stroke="${ink}" stroke-width=".8" d="M0 ${H-28}H${W}"/><path fill="${ink}" d="M14 ${foot-3}h${(bar/2).toFixed(1)}v5h-${(bar/2).toFixed(1)}z"/><path fill="none" stroke="${ink}" d="M14 ${foot-3}h${bar.toFixed(1)}v5h-${bar.toFixed(1)}z"/>`+
    `<text x="${(22+bar).toFixed(0)}" y="${foot+3}" font-family="Georgia,serif" font-size="13" fill="${ink}">${long>=1000?long/1000+' km':long+' m'}</text><path fill="none" stroke="${ink}" stroke-width="1.3" d="M${W-18} ${H-6}v-16m-4 5l4-5 4 5"/><text x="${W-30}" y="${foot+3}" text-anchor="end" font-family="Georgia,serif" font-size="13" fill="${ink}">N</text></svg>`
}
