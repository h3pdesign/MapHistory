import {ShapeUtils,Vector2} from 'three'
import {area,ASHLAR,at,cutWall,frame,GLASS,IRON,LEAVES,outline,PLAIN,PLASTER,rect,SLATE,TILES,within} from './kit.js'
import {props} from './props.js'

// Castles from an official survey: measured walls and roofs, stored behind the heights of the land by scripts/castle_survey.py.
// The survey has no windows, cornices, dormers or chimneys. They are added here by rule, from the style of the castle's own file.
export const CLOSE=201,NEAR=2.5
const HEAD=97*97+65*65
/** For a whole town: heights of its ground at the end of the file, OUTER x OUTER, every SPREAD metres. */
export const OUTER=91,SPREAD=16
/** The buildings of a .dem: [{points: [[x, y, z]], faces: [[kind, rings of points]], base, top, foot: [ring]}]. unit: parts of a metre, see scripts/castle_oldtown.py. */
export function survey(buffer,unit=100){
  const all=new Int16Array(buffer),out=[]
  let i=HEAD+CLOSE*CLOSE
  if(all.length<=i)return out
  const next=()=>all[i++],times=(n,f)=>Array.from({length:n},f)
  // A negative number marks a whole town, whose points come in steps of 2 cm.
  const many=next(),fine=many<0?50:unit
  times(Math.abs(many),()=>{
    const [np,nf]=[next(),next()],points=times(np,()=>{const x=next()/fine,z=next()/fine,y=next()/fine;return [x,y,z]})
    const faces=times(nf,()=>{const kind=next();return [kind,times(next(),()=>times(next(),()=>points[next()]))]})
    const base=Math.min(...points.map(p=>p[1])),foot=faces.filter(f=>f[0]===2).map(f=>f[1][0].map(p=>[p[0],p[2]]))
    // The foot goes deeper, so that no gap opens on a slope.
    for(const p of points)if(p[1]<base+.06)p[1]=base-3
    out.push({points,faces,base,top:Math.max(...points.map(p=>p[1])),foot})
  })
  const ring=()=>times(next(),()=>[next()/10,next()/10])
  for(const b of out){const c=next();b.above=c?[c>>10&31,c>>5&31,c&31].map(v=>v*8+4):null}
  out.around={areas:times(next(),()=>[next(),times(next(),ring)]),lines:times(next(),()=>[next()/10,ring()]),trees:times(next(),()=>[next()/10,next()/10,next()/10])}
  // Ways and yards: a bit for each square of half a metre.
  const paved=out.around.paved=new Uint8Array(PAVED*PAVED)
  for(let row=0;row<PAVED;row++){let at=row*PAVED;for(let n=next(),k=0;k<n;k++){const l=next();if(k%2)paved.fill(1,at,at+l);at+=l}}
  return out
}
/** What lies around, painted from above on SIDE x SIDE metres: red for ways and yards, green for water, blue for woods. */
export const SIDE=(CLOSE-1)*NEAR,PAVED=1000
/** Lays gravel inside a ring, before the ground is painted: where the aerial picture showed parked cars or shadows. keep: where not. */
export function pave(data,ring,keep){
  const paved=data.around?.paved,xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),e=SIDE/PAVED*.7
  if(paved)for(let z=Math.min(...zs);z<Math.max(...zs);z+=e)for(let x=Math.min(...xs);x<Math.max(...xs);x+=e)if(within(ring,x,z)&&!keep?.(x,z))paved[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]=1
}
export const onPaving=(paved,x,z)=>paved[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]
/** The squares of the ways as 0 to 255 with soft edges, else a way that runs askew has teeth like a saw. */
function soften(paved){
  let from=Uint8Array.from(paved,on=>on?255:0),to=new Uint8Array(from.length)
  for(const step of [1,PAVED,1,PAVED]){for(let i=step;i<from.length-step;i++)to[i]=(from[i-step]+2*from[i]+from[i+step]+2)>>2;[from,to]=[to,from]}
  return from
}
export function plan({areas,lines,trees,paved},size){
  const canvas=document.createElement('canvas'),ways=document.createElement('canvas'),g=canvas.getContext('2d'),s=size/SIDE;canvas.width=canvas.height=size;ways.width=ways.height=PAVED
  const w=ways.getContext('2d'),picture=w.createImageData(PAVED,PAVED);soften(paved).forEach((v,i)=>{if(v){picture.data[i*4]=255;picture.data[i*4+3]=v}});w.putImageData(picture,0,0)
  g.fillRect(0,0,size,size);g.globalCompositeOperation='lighter';g.drawImage(ways,0,0,size,size);g.setTransform(s,0,0,s,size/2,size/2);g.lineCap=g.lineJoin='round'
  const path=points=>points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z))
  g.fillStyle=g.strokeStyle='#0f0';g.beginPath();for(const [k,rings] of areas)if(k===1)for(const r of rings){path(r);g.closePath()}
  g.fill('evenodd');for(const [width,points] of lines){g.lineWidth=width;g.beginPath();path(points);g.stroke()}
  g.fillStyle='#00f';for(const [x,z,h] of trees){g.beginPath();g.arc(x,z,h*.32,0,7);g.fill()}
  return canvas
}
const newell=r=>{let x=0,y=0,z=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])});const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l,l/2]}

/**
 * Draws the buildings of a survey. style: wall and roof [ink, kind], trim ink, windows {kind, wide, high, every, story, from,
 * frame}, chimneys and dormers true, eaves: how far the cornices stand out, a number or (x, y, z) => number, 0 for none, battle: breastwork on flat roofs. parts: [[x, z, style of the building there, with name and
 * text, windows: null for none]]; skip: true leaves it out, span: years. loose: neighbours only, left out of the small picture
 * on the map. without: a ring, buildings that begin in it are left out. openings: (k, ground, data) => real windows and doors in
 * the measured walls, in the form that solid() of kit.js takes and rows() of facade.js gives. inks: colours for the walls of
 * a town, one for each house that has none of its own in parts. vivid: how much stronger the red of measured roofs is, 1 as usual.
 */
export function measured(k,ground,data,{parts=[],without,openings,inks,...style}){
  const cut=openings?.(k,ground,data)||[]
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),covered=(b,x,y,z)=>data.some(o=>o!==b&&!o.skip&&y<o.top-.5&&y>o.base-1&&inside(o,x,z))
  const styled=new Map()
  for(const [x,z,own] of parts){const b=data.find(b=>inside(b,x,z));if(b)styled.set(b,{...styled.get(b),...own})}
  for(const [b,own] of styled)b.skip=own.skip
  if(without)for(const b of data)if(b.foot.some(r=>within(without,...r[0])))b.skip=true
  for(const b of data){
    const s={...style,...styled.get(b),windows:(styled.get(b)||{windows:style.windows}).windows===null?null:{...style.windows,...styled.get(b)?.windows}}
    if(b.skip)continue
    if(s.town&&!styled.has(b))s.wall=[s.town[Math.abs(Math.round(b.points[0][0]*7+b.points[0][2]*3))%s.town.length],s.wall[1]]
    if(inks&&!styled.get(b)?.wall)s.wall=[inks[Math.round(Math.abs(b.points[0][0]*7+b.points[0][2]*13))%inks.length],style.wall[1]]
    // A long and narrow outline is a wall around a court, not a house.
    const edge=b.foot.reduce((n,r)=>n+r.reduce((m,p,i)=>m+Math.hypot(p[0]-r.at(i-1)[0],p[1]-r.at(i-1)[1]),0),0),size=b.foot.reduce((n,r)=>n+Math.abs(area(r)),0)
    if(size/edge<1.25&&edge>30)s.windows=s.battle=null
    const item=s.name&&{name:s.name,text:s.text},hold={...item?{item}:{},...s.span?{span:s.span}:{},...s.loose?{loose:true}:{}}
    k.using(hold,()=>body(k,ground,b,s,covered,cut))
  }
}
/** The roof: that of the style, else tiles or slate with the colour seen from above, darker and clearer than in the hazy picture. */
export function roofOf(b,own,vivid=1){
  if(own)return {ink:own[0],kind:own[1]??TILES}
  const [r,g,v]=b.above||[150,95,75],warm=r-v>18&&r>g*1.08,mean=(r+g+v)/3,ink=[r,g,v].map(c=>Math.round(Math.max(30,Math.min(200,warm?mean*.42+42+(c-mean)*.72*vivid:mean*.42+42+(c-mean)*.4))))
  return {ink:'#'+ink.map(c=>c.toString(16).padStart(2,'0')).join(''),kind:warm?TILES:SLATE}
}
function body(k,ground,b,s,covered,cut){
  const {roll}=k,wall={ink:s.wall[0],kind:s.wall[1]??ASHLAR},roofs=roofOf(b,s.roof,s.vivid),key=p=>p[0].toFixed(2)+','+p[2].toFixed(2)
  const size=b.foot.reduce((n,r)=>n+Math.abs(area(r)),0),round=new Map(),faces=b.faces.map(([kind,rings])=>({kind,rings,n:newell(rings[0])}))
  const walls=faces.filter(f=>f.kind===1||f.kind===3),tops=faces.filter(f=>f.kind===0)
  // Round towers are measured as many narrow faces; their edges share a normal, so that they look round.
  for(const f of walls)for(const p of f.rings[0]){const id=key(p);if(!round.has(id))round.set(id,[]);round.get(id).push(f.n)}
  const smooth=(f,p)=>{let x=0,z=0;for(const n of round.get(key(p))||[])if(n[0]*f.n[0]+n[2]*f.n[2]>.8){x+=n[0];z+=n[2]}const l=Math.hypot(x,z);return l>.1?[x/l,0,z/l]:f.n}
  const peak=new Map()
  for(const f of tops)for(const p of f.rings[0]){const id=key(p)+p[1].toFixed(2);if(!peak.has(id))peak.set(id,{p,all:[]});peak.get(id).all.push(f.n)}
  /** One face, cut into triangles in its own plane. uv: metres on it. */
  const face=(f,uv,normal)=>{
    const flat=f.rings.map(r=>r.map(p=>new Vector2(...uv(p)))),all=f.rings.flat()
    for(const t of ShapeUtils.triangulateShape(flat[0],flat.slice(1))){
      let [p,q,r]=t.map(i=>all[i]);const [a,b,c]=[uv(p),uv(q),uv(r)]
      if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[q,r]=[r,q]
      k.tri(p,q,r,[p,q,r].map(uv),normal&&[p,q,r].map(normal))
    }
  }
  // bands(x, y, z) of a style lays colours above each other on a wall: [[up to this height, ink, kind]], the last one without end.
  const layers=f=>{
    const own=f.rings.length<2&&s.bands?.(...mid(f));if(!own)return [[f,inkOf(f,wall,s.paint)]]
    const clip=(r,at,side)=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length],a=(p[1]-at)*side,b=(q[1]-at)*side,t=a/(a-b);return [...a>=0?[p]:[],...a*b<0?[p.map((v,j)=>v+(q[j]-v)*t)]:[]]})
    return own.flatMap(([to,ink,kind],i)=>{let r=f.rings[0];if(i)r=clip(r,own[i-1][0],1);if(i<own.length-1)r=clip(r,to,-1);return r.length>2?[[{...f,rings:[r]},{ink,kind:kind??wall.kind}]]:[]})
  }
  const open=(f,list,[ux,uz],d)=>cutWall(k,f.rings[0].map(p=>[p[0]*ux+p[2]*uz,p[1]]),list.map(([[x,z],...o])=>[x*ux+z*uz,...o]),(u,v)=>[u*ux+f.n[0]*d,v,u*uz+f.n[2]*d],[-f.n[0],-f.n[2]])
  const along=n=>{const l=Math.hypot(n[0],n[2])||1;return [n[2]/l,-n[0]/l]}
  // paint(x, y, z) and paintRoof of a style give other colours to a part of a building: the middle of each face decides. False leaves out a piece of the roof.
  const mid=f=>{const r=f.rings[0];return [0,1,2].map(i=>(Math.min(...r.map(p=>p[i]))+Math.max(...r.map(p=>p[i])))/2)},inkOf=(f,usual,paint)=>{const own=paint?.(...mid(f));return own?{ink:own[0],kind:own[1]??usual.kind}:usual}
  k.using(wall,()=>{
    for(const whole of walls)for(const [f,look] of layers(whole)){
      const [ux,uz]=along(f.n),uv=p=>[p[0]*ux+p[2]*uz,p[1]],d=f.n[0]*f.rings[0][0][0]+f.n[2]*f.rings[0][0][2],r=f.rings[0].map(uv)
      const mine=cut.length&&f.rings.length<2?cut.filter(([[x,z],y,,w,h])=>Math.abs(x*f.n[0]+z*f.n[2]-d)<.2&&[[-w/2,.02],[w/2,.02],[w/2,h],[-w/2,h]].every(([a,e])=>within(r,x*ux+z*uz+a,y+e))):[]
      k.using(look,()=>{if(mine.length)open(f,mine,[ux,uz],d);else face(f,uv,p=>smooth(f,p))})
    }
    for(const f of faces)if(f.kind===2)face(f,p=>f.n[1]<0?[p[0],p[2]]:[p[0],-p[2]])
  })
  for(const f of tops){
    if(s.paintRoof?.(...mid(f))===false)continue
    const [ux,uz]=along(f.n),lean=Math.hypot(f.n[0],f.n[2]),flat=lean<.12
    // On a leaning face u runs level and v up the slope.
    k.using(flat&&s.flat?{ink:s.flat[0],kind:s.flat[1]}:inkOf(f,roofs,s.paintRoof),()=>face(f,flat?p=>[p[0],-p[2]]:p=>[p[0]*ux+p[2]*uz,p[1]/lean]))
  }
  const trim=s.trim||s.wall[0],extra=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  /* Cornices under the edges of the roof, and breastworks around flat ones */
  for(const f of tops){
    const lean=Math.hypot(f.n[0],f.n[2]),r=f.rings[0]
    if(s.battle&&lean<.12&&f.n[3]>7){const ring=r.map(p=>[p[0],p[2]]),y=Math.max(...r.map(p=>p[1]));k.using(wall,()=>{k.parapet(ring,y-.05,{thick:.42,breast:.75,high:.85,merlon:1.25,gap:.7,loops:false,out:.12,...s.battle});if(s.corbels)k.corbels(ring,y-.2,{out:.3,every:.9,high:.55,wide:.26})})}
    else if(lean<.985&&size>9&&s.eaves!==0)extra(trim,PLAIN,()=>{
      r.forEach((a,i)=>{
        const c=r[(i+1)%r.length],l=Math.hypot(c[0]-a[0],c[2]-a[2]);if(Math.abs(a[1]-c[1])>.06||l<.7)return
        // Only an edge above a wall, not a ridge.
        const n=walls.find(w=>w.rings[0].some(p=>Math.abs(p[1]-a[1])<.03&&Math.hypot(p[0]-a[0],p[2]-a[2])<.03)&&w.rings[0].some(p=>Math.abs(p[1]-c[1])<.03&&Math.hypot(p[0]-c[0],p[2]-c[2])<.03))?.n
        if(!n)return
        const wide=typeof s.eaves==='function'?s.eaves((a[0]+c[0])/2,a[1],(a[2]+c[2])/2):s.eaves||.32,o=wide/2;if(!wide)return
        const q=[n[0]*o,n[2]*o];k.beam([a[0]+q[0],a[1]-.1,a[2]+q[1]],[c[0]+q[0],c[1]-.1,c[2]+q[1]],o*2,.3)
      })
    })
  }
  /* Points of roofs */
  for(const {p,all} of peak.values())if(all.length>3&&![...peak.values()].some(o=>o.p!==p&&o.p[1]>p[1]-.02&&Math.hypot(o.p[0]-p[0],o.p[2]-p[2])<4.5)&&all.every(n=>n[1]>.05&&n[1]<.93)&&s.finial!==0){const h=Math.min(2.6,.8+size*.02);extra('#4c4a45',IRON,()=>{k.beam([p[0],p[1]-.3,p[2]],[p[0],p[1]+h,p[2]],.09);k.cone(p[0],p[2],.04,.17,p[1]+h*.35,p[1]+h*.5,7);k.cone(p[0],p[2],.17,.04,p[1]+h*.5,p[1]+h*.65,7)})}
  /* Chimneys on the ridges */
  if(s.chimneys!==false)for(const f of tops){
    const lean=Math.hypot(f.n[0],f.n[2]);if(lean<.45||f.n[3]<45)continue
    const r=f.rings[0],high=Math.max(...r.map(p=>p[1])),ridge=r.map((a,i)=>[a,r[(i+1)%r.length]]).find(([a,c])=>high-a[1]<.05&&high-c[1]<.05);if(!ridge)continue
    const [a,c]=ridge,l=Math.hypot(a[0]-c[0],a[2]-c[2]);if(l<7||f.n[0]+f.n[2]*.01<0)continue
    const turn=Math.atan2(c[0]-a[0],-(c[2]-a[2]))*57.2958,many=Math.max(1,Math.round(l/14))
    for(let i=0;i<many;i++){const t=(i+.5+(roll()-.5)*.3)/many,w=frame(a[0]+(c[0]-a[0])*t-f.n[0]*.6,a[2]+(c[2]-a[2])*t-f.n[2]*.6,turn);extra(s.chimney||trim,PLASTER,()=>{k.solid(rect(w,1.3,.8),high-1.6,high+1.3);k.solid(rect(w,1.5,1),high+1.25,high+1.45)})}
  }
  /* Dormers in rows on steep roofs */
  if(s.dormers)for(const f of tops){
    const lean=Math.hypot(f.n[0],f.n[2]),[ux,uz]=along(f.n);if(lean<.5||lean>.93||f.n[3]<32)continue
    const uv=p=>[p[0]*ux+p[2]*uz,p[1]],r=f.rings[0].map(uv),low=Math.min(...r.map(p=>p[1])),high=Math.max(...r.map(p=>p[1])),from=Math.min(...r.map(p=>p[0])),to=Math.max(...r.map(p=>p[0]))
    const d=f.n[0]*f.rings[0][0][0]+f.n[1]*f.rings[0][0][1]+f.n[2]*f.rings[0][0][2],{every=5,w=1.3,h=1.5,rows=1}=s.dormers===true?{}:s.dormers,m=[f.n[0]/lean,f.n[2]/lean]
    for(let j=0;j<rows;j++){
      const y=low+(high-low)*(.16+j*.3),many=Math.floor((to-from-1.5)/every)
      for(let i=0;i<many;i++){
        const u=from+(to-from)*(i+.5)/many;if(high-y<h+1.4||![[-w,-.3],[w,-.3],[w,h+.9],[-w,h+.9]].every(([a,b])=>within(r,u+a,y+b)))continue
        // Where the roof lies at the height y: its distance along the slope direction.
        const out=(d-f.n[1]*y)/lean,x=u*ux+m[0]*out,z=u*uz+m[1]*out,deep=(h+.9)*f.n[1]/lean+.3,g=frame(x-m[0]*(deep/2-.05),z-m[1]*(deep/2-.05),Math.atan2(m[0],-m[1])*57.2958)
        extra(s.dormers.ink||s.wall[0],PLASTER,()=>k.solid(rect(g,deep,w),y-.4,y+h,{under:false}));extra(roofs.ink,roofs.kind,()=>k.roof(g,deep+.1,w,y+h,w*.62,{over:.14,gable:{ink:s.dormers.ink||s.wall[0],kind:PLASTER}}))
        const c=at(g,deep/2+.03,0);pane(k,[c[0],y+.35,c[1]],m,w*.55,h-.5,'rect')
      }
    }
  }
  /* Windows, floor by floor */
  if(s.windows)for(const f of walls){
    const o=s.windows,[ux,uz]=along(f.n),uv=p=>[p[0]*ux+p[2]*uz,p[1]],r=f.rings[0].map(uv),from=Math.min(...r.map(p=>p[0])),to=Math.max(...r.map(p=>p[0])),wide=to-from,high=Math.max(...r.map(p=>p[1])),d=f.n[0]*f.rings[0][0][0]+f.n[2]*f.rings[0][0][2]
    if(high-b.base<3||wide<.9)continue
    const place=(u,out=0)=>[u*ux+f.n[0]*(d+out),u*uz+f.n[2]*(d+out)],narrow=wide<2.7,bearing=(Math.atan2(f.n[0],-f.n[2])*57.2958+360)%360,story=o.story||4,every=o.every||3.4
    // On a round tower only some sides have a small window, floor by floor another one.
    const [mx,mz]=place((from+to)/2,.7),soil=Math.max(ground(...place(from+.3,.4)),ground(...place(to-.3,.4)),b.base)
    let row=0
    for(let y=Math.max(b.base,Math.min(soil,b.base+30))+(o.from??1.5);y<high-1;y+=story,row++){
      if(y<soil+.6)continue
      const w=narrow?Math.min(.62,wide*.42):o.wide||1.1,h=narrow?1.5:o.high||1.8,many=narrow?1:Math.max(1,Math.floor((wide-.8)/every))
      if(narrow&&Math.abs(((bearing-row*35)%90+90)%90-45)>180/16/2+4)continue
      for(let i=0;i<many;i++){
        const u=from+wide*(i+.5)/many;if(![[-w/2-.3,-.3],[w/2+.3,-.3],[w/2+.3,h+.4],[-w/2-.3,h+.4]].every(([a,b])=>within(r,u+a,y+b)))continue
        const [x,z]=place(u,.35);if(covered(b,x,y+h/2,z))continue
        const pair=!narrow&&o.pair&&row>=(o.pairFrom??1)
        for(const q of pair?[-w*.62,w*.62]:[0]){const c=place(u+q,.02);pane(k,[c[0],y,c[1]],[f.n[0],f.n[2]],pair?w*.95:w,row===0&&o.first?o.first:h,narrow?'rect':o.kind||'rect',s.frame||trim,o.sill)}
      }
    }
    void mx,mz
  }
}
/** A window on a wall: glass in a frame that stands out a little. */
function pane(k,[x,y,z],n,w,h,kind,ink='#d8d2c2',sill=true){
  const l=Math.hypot(n[0],n[1]),m=[n[0]/l,n[1]/l],u=[m[1],-m[0]],p=(a,b,o)=>[x+u[0]*a+m[0]*o,y+b,z+u[1]*a+m[1]*o],r=outline(kind,w,h),t=.13,big=outline(kind,w+t*2,h+t).map(([a,b])=>[a,b])
  k.using({loose:true,ink:'#465058',kind:GLASS},()=>{for(let i=1;i<r.length-1;i++)k.tri(p(...r[0],.015),p(...r[i],.015),p(...r[i+1],.015),[r[0],r[i],r[i+1]])})
  k.using({loose:true,ink,kind:PLAIN},()=>{
    const o=.1
    for(let i=1;i<r.length;i++){const j=(i+1)%r.length;k.quad(p(...big[i],o),p(...big[j],o),p(...r[j],o),p(...r[i],o));k.quad(p(...big[j],o),p(...big[i],o),p(...big[i],0),p(...big[j],0));k.quad(p(...r[i],o),p(...r[j],o),p(...r[j],0),p(...r[i],0))}
    if(sill){const a=w/2+.24;k.quad(p(-a,-.16,.2),p(a,-.16,.2),p(a,0,.2),p(-a,0,.2));k.quad(p(-a,0,.2),p(a,0,.2),p(a,0,0),p(-a,0,0));k.quad(p(-a,-.16,0),p(a,-.16,0),p(a,-.16,.2),p(-a,-.16,.2))}
  })
}

// The surveying offices of the German states, by `office` of a castle as in scripts/castle_survey.py, with the credit they ask for.
const OFFICES={
  by:['Bayerische Vermessungsverwaltung, CC BY 4.0','https://geodaten.bayern.de/opengeodata/'],
  bw:['LGL Baden-Württemberg, www.lgl-bw.de, dl-de/by-2-0, changed','https://opengeodata.lgl-bw.de/'],
  rp:['GeoBasis-DE / LVermGeoRP, dl-de/by-2-0, changed','https://lvermgeo.rlp.de/'],
  bb:['GeoBasis-DE/LGB, dl-de/by-2-0, changed','https://geobasis-bb.de/'],
  be:['Geoportal Berlin, dl-de/zero-2-0','https://gdi.berlin.de/'],
  sn:['GeoSN, dl-de/by-2-0, changed','https://www.landesvermessung.sachsen.de/'],
  he:['Hessische Verwaltung für Bodenmanagement und Geoinformation (HVBG), free of charge and licence, changed','https://gds.hessen.de/'],
  // Along the border to Hesse: Hesse's survey, beyond it scripts/castle_shade.py.
  thhe:['Relief and aerial picture © GDI-Th, CC BY 4.0, changed; terrain Hessische Verwaltung für Bodenmanagement und Geoinformation (HVBG); Copernicus DEM GLO-30, provided under Copernicus by the European Union and ESA','https://www.geoportal-th.de/'],
  mv:['GeoBasis-DE/M-V 2026, CC BY 4.0, changed','https://www.laiv-mv.de/'],
  ni:['LGLN 2026, CC BY 4.0, changed','https://www.lgln.niedersachsen.de/startseite/vertrieb_support/downloads/produktinformationen/produktinformationen-und-informationsubersichten-163811.html'],
  // Read by scripts/liebenstein_land.py.
  th:['GDI-Th, CC BY 4.0, changed','https://www.geoportal-th.de/'],
  // Read by scripts/castle_france.py.
  fr:['IGN, LiDAR HD, BD TOPO and BD ORTHO, Licence Ouverte 2.0','https://geoservices.ign.fr/'],
  // Land only: the castles themselves are drawn by hand after swissBUILDINGS3D and the Czech surface model.
  at:['BEV, Federal Office of Metrology and Surveying, CC BY 4.0, changed','https://data.bev.gv.at/'],
  bz:['Autonomous Province of Bolzano/Bozen, South Tyrol, laser survey, CC0','https://geonetwork1.civis.bz.it/geonetwork/srv/api/records/p_bz:Elevation:DigitalElevationModel-0.5m'],
  ch:['Federal Office of Topography swisstopo','https://www.swisstopo.admin.ch/en/free-geodata-ogd'],
  cz:['ČÚZK, State Administration of Land Surveying and Cadastre, CC BY 4.0, changed','https://geoportal.cuzk.gov.cz/'],
  no:['Kartverket, hoydedata.no, open laser survey, changed','https://hoydedata.no/LaserInnsyn2/'],
  // Read by scripts/castle_lidar.py: ground and town from a laser scan, the castle itself drawn by hand.
  sco:['Scottish Public Sector LiDAR, Crown copyright Scottish Government, SEPA and others, Open Government Licence v3.0','https://remotesensingdata.gov.scot/'],
  wal:['Welsh Government LiDAR 2020-2023, Crown copyright, Open Government Licence v3.0','https://datamap.gov.wales/maps/lidar-viewer/'],
  eng:['Environment Agency, LIDAR Composite, Crown copyright, Open Government Licence v3.0','https://environment.data.gov.uk/survey'],
  us:['U.S. Geological Survey, 3D Elevation Program, laser scan of 2018, public domain, from NOAA Digital Coast','https://coast.noaa.gov/digitalcoast/'],
  // No open scan: heights near the castle are estimates in its `scan` line, the land further out comes from a satellite survey.
  ie:['Copernicus DEM GLO-30, DLR e.V. and Airbus Defence and Space, provided under Copernicus by the European Union and ESA','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']
}

/**
 * A castle from the survey. look: the style for measured(); woods: [number of trees, share of firs]; more: draws what the survey
 * leaves out, with (k, ground, props, buildings); level: the ground inside a ring, [[ring, height]], the height also a function of (x, z, natural); office: the state, if not Bavaria.
 */
export function surveyed({look,woods=[250,.3],more,level,park=60,...castle}){
  const land=(x,z,natural)=>{for(const [ring,y] of level||[])if(within(ring,x,z))return typeof y==='function'?y(x,z,natural):y;return natural}
  return {
    usual:castle.stages.at(-1)[0],seed:5,reach:120,dem:castle.id,farthest:1200,haze:.0001,air:['#7fa8d2','#dbe4e8'],sun:[215,42],
    soil:{uGrass:'#586f3b',uDry:'#78854c',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230'},land,themes:[['A',['Germany','Deutschland']]],
    mini:{view:[[0,4,0],150,26,250],foot:-6},cover:castle.home,cuts:[],
    about:['Walls, roofs and the ground come from the official 3D survey of today. Trees and garden paths follow aerial pictures. Windows, dormers and chimneys are added by rule and do not match the real ones one by one; the colours of the walls are chosen after photographs. The survey does not show the inside.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Bäume und Gartenwege folgen Luftbildern. Fenster, Gauben und Kamine sind nach Regeln ergänzt und stimmen nicht einzeln mit den echten überein, die Farben der Mauern sind nach Fotografien gewählt. Das Innere zeigt die Vermessung nicht.'],
    ...castle,
    sources:[...castle.sources,OFFICES[castle.office||'by'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
    build(k,ground,data=[]){
      const p=props(k,ground),{roll}=k
      measured(k,ground,data,look)
      more?.(k,ground,p,data)
      const steep=(x,z)=>Math.hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))/4,built=data.filter(b=>!b.skip).flatMap(b=>b.foot.map(r=>[r,Math.min(...r.map(p=>p[0]))-5,Math.min(...r.map(p=>p[1]))-5,Math.max(...r.map(p=>p[0]))+5,Math.max(...r.map(p=>p[1]))+5]))
      const {areas,trees}=data.around||{areas:[],trees:[]},leaves=['#4d6635','#5c7340','#435b2f','#677c46'],firs=['#2f4a2c','#385434','#2b4328'],houses=(x,z)=>built.some(([,w,n,e,s])=>x>w&&x<e&&z>n&&z<s)
      const grow=(x,z,h,wild)=>roll()<woods[1]?p.tree(x,z,{kind:wild?'spruce':'fir',h,ink:firs[Math.floor(roll()*3)]}):p.tree(x,z,{kind:wild?'crown':'round',h,ink:leaves[Math.floor(roll()*4)]})
      // Trees stand where the survey saw them, the near ones finer.
      const water=areas.filter(a=>a[0]===1).map(a=>a[1]),wet=(x,z)=>water.some(r=>within(r[0],x,z)&&!r.slice(1).some(q=>within(q,x,z)))
      for(const [x,z,h] of trees)if(!castle.clear?.(x,z)&&!wet(x,z))grow(x,z,h,trees.length>400&&Math.hypot(x,z)>park*1.3)
      // The town further away: outlines with a height, from scripts/castle_lidar.py. look.flat: flat roofs, look.town: colours of the walls, there and near the castle.
      const [ink,made]=look?.wall||[]
      for(const [kind,[r]] of areas)if(kind>9){const h=kind-10,y=Math.min(...r.map(q=>ground(...q))),four=r.length===4&&!look.flat;k.using({ink:look.town?look.town[Math.floor(roll()*look.town.length)]:ink,kind:made,loose:true},()=>k.solid(r,y-1,y+h*(four?.7:.95),{top:look.flat||[look.roof?.[0]||'#5f656b',SLATE],under:false}));if(four){const [a,b]=[0,1].map(i=>Math.hypot(r[i+1][0]-r[i][0],r[i+1][1]-r[i][1])),i=a>b?0:1,f=frame((r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2,Math.atan2(r[i+1][0]-r[i][0],r[i][1]-r[i+1][1])*57.2958);k.using({ink:look.roof?.[0]||'#5f656b',kind:SLATE,loose:true},()=>k.roof(f,Math.max(a,b),Math.min(a,b),y+h*.7,h*.3,{hip:Math.min(a,b)*.4,over:.2}))}}
      for(const [kind,[r]] of areas)if(kind===3){const y=ground(...r[0]);k.using({ink:['#7d5a62','#8a7a4a','#5f7040'][Math.floor(roll()*3)],kind:LEAVES,loose:true},()=>k.solid(r,y-.4,y+.35,{under:false}))}
      for(let i=0,left=woods[0];i<woods[0]*6&&left>0;i++){
        const a=roll()*6.2832,d=(trees.length?250:park)+roll()**.8*430,x=Math.cos(a)*d,z=Math.sin(a)*d
        if(trees.length&&Math.max(Math.abs(x),Math.abs(z))<246||castle.clear?.(x,z)||castle.sea&&ground(x,z)<castle.sea.y+.3||houses(x,z)||steep(x,z)>1.1)continue
        left--;grow(x,z,9+roll()*12,true)
      }
    }
  }
}
