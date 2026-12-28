import {ShapeUtils,Vector2} from 'three'
import {roofOf} from './survey.js'
import {area,outline,FACADE,GLASS,PLAIN,PLASTER,SLATE,TILES,within} from './kit.js'

// The houses of a whole old town from an official survey (survey.js): every roof and outline as measured. Windows of the storeys are painted
// (FACADE), those of the gables and all half-timbering are drawn. A front that touches the next house gets no windows.
const TONES={white:'#ebe6da',cream:'#e6d9bb',ochre:'#d9b779',grey:'#c9c8c2',rose:'#d8b09c',green:'#c3cbb0',blue:'#b9c6cf',brick:'#a4614c',red:'#a4614c',stone:'#c3ae8a',yellow:'#e3cb8d'}
const BEAMS=['#4a3a2f','#3b302a','#5a4132','#574a40'],PLASTERS=['#ebe6da','#e6d9bb','#dccfae','#e0dace','#d9c39a','#dbc3b0','#cfd0c6'],ROOFS=['#a2543c','#994e39','#ab5d43','#8d4a38','#b06749','#86503f']
const NONE={},chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
const newell=r=>{let x=0,y=0,z=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])});const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l,l/2]}
const clip=(r,at,side,e=1)=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length],a=(p[e]-at)*side,b=(q[e]-at)*side,t=a/(a-b);return [...a>=0?[p]:[],...a*b<0?[p.map((v,j)=>j===e?at:v+(q[j]-v)*t)]:[]]})

/**
 * data: the buildings of a survey; skip: a test for those left out. styles: [[x, z, {wall: a name of TONES or a colour, timber: true, false or a
 * colour, floors, roof, slate, open: [x, z] the direction of a front that is drawn elsewhere (walls under 1.4 m go with it, unless `whole`),
 * front: draws a wall itself and gives true if it did (fill: the wall as [u, v] rings, beside(u): how high the next house reaches),
 * top: no part of the roof higher than this; blank: [x, z] the direction of a front that is drawn elsewhere before a plain wall,
 * kind: walls of that stone without windows, cap: the height above which nothing of it is drawn, for the top of a tower by hand, gothic: {w, h, y} the pointed window in each of them}]] for houses known from photographs, by a place inside. timbered(x, z): the share of half-timbering among the others.
 * style(b): the same as in styles, by the building itself. roofs(b): {ink, kind} of a roof as seen from above, for those without an own one.
 * plain(x, z): where houses without a style get only painted windows and their measured roof, for a large town. tiles, walls: colours to choose from instead of these here.
 * above: how strongly the roofs take the colour of the aerial picture, 1 as in survey.js; lean: metres from the middle beyond which small houses go without eaves, chimneys and windows in gables.
 */
export function oldTown(k,data,{styles=[],timbered=()=>.5,skip=()=>false,style=()=>null,roofs=()=>null,plain=()=>false,tiles=ROOFS,walls=PLASTERS,above=0,lean=1e4}={}){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw),CELL=12,cells=new Map,key=(x,z)=>Math.floor(x/CELL)*4096+Math.floor(z/CELL)
  const all=data.filter(b=>!skip(b)).map((b,n)=>{
    const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[2]),tops=b.faces.filter(f=>f[0]===0).map(([,rings])=>({rings,n:newell(rings[0])})).filter(f=>Math.abs(f.n[1])>.02)
    const h={b,n,tops,box:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)],size:b.foot.reduce((s,r)=>s+Math.abs(area(r)),0),own:style(b)||NONE}
    // The eaves: the lowest corner of the roof that holds a good part of it.
    h.eaves=Math.min(...tops.flatMap(f=>f.rings[0].map(p=>p[1])));h.flat=b.top-h.eaves<1.2
    for(let x=Math.floor(h.box[0]/CELL);x<=Math.floor(h.box[1]/CELL);x++)for(let z=Math.floor(h.box[2]/CELL);z<=Math.floor(h.box[3]/CELL);z++){const c=x*4096+z;cells.has(c)?cells.get(c).push(h):cells.set(c,[h])}
    return h
  })
  const near=(x,z)=>(cells.get(key(x,z))||[]).filter(h=>x>h.box[0]&&x<h.box[1]&&z>h.box[2]&&z<h.box[3]&&h.b.foot.some(r=>within(r,x,z)))
  for(const [x,z,own] of styles)for(const h of near(x,z)){
    h.own=own
    if(own.top<h.b.top){const low=p=>[p[0],Math.min(p[1],own.top),p[2]],faces=h.b.faces.map(([kind,rings])=>[kind,rings.map(r=>r.map(low))]);h.b={...h.b,faces,top:own.top};h.tops=faces.filter(f=>f[0]===0).map(([,rings])=>({rings,n:newell(rings[0])})).filter(f=>Math.abs(f.n[1])>.02);h.eaves=Math.min(h.eaves,own.top)}
  }
  /** How high the next house reaches at a place, else nothing. */
  const cover=(self,x,z)=>{let y=-1e4;for(const h of near(x,z))if(h!==self)for(const f of h.tops)if(within(f.rings[0].map(p=>[p[0],p[2]]),x,z)){const p=f.rings[0][0];y=Math.max(y,p[1]-(f.n[0]*(x-p[0])+f.n[2]*(z-p[2]))/f.n[1])}return y}
  for(const h of all)house(h)
  function house(self){
    const {b,n,tops,size,own,eaves,flat}=self,poor=size<70&&Math.hypot((self.box[0]+self.box[1])/2,(self.box[2]+self.box[3])/2)>lean||size<30&&lean<1e4
    const pick=(list,i)=>list[Math.floor(chance(n*3+i)*list.length)],[mx,mz]=b.foot[0]?.[0]||[0,0],big=size>420,shed=eaves-b.base<3.4
    const bare=self.own===NONE&&plain(mx,mz),timber=!bare&&(own.timber??(!flat&&!big&&chance(n*7+1)<timbered(mx,mz))),beam=typeof timber==='string'?timber:pick(BEAMS,2),wall=TONES[own.wall]||own.wall||(flat&&big?pick(['#cfccc4','#bdb9b0','#d8d4c9'],1):timber?pick(walls.slice(0,4),1):pick(walls,1))
    const floors=own.floors||Math.max(1,Math.round((eaves-b.base)/2.95)),story=(eaves-b.base)/floors
    for(const [kind,rings] of b.faces){
      if(kind!==1&&kind!==3||own.cap!==undefined&&Math.min(...rings[0].map(p=>p[1]))>=own.cap)continue
      const m=newell(rings[0]),l=Math.hypot(m[0],m[2]);if(l<.5)continue
      const [nx,nz]=[m[0]/l,m[2]/l],ux=nz,uz=-nx,uv=rings[0].map(p=>[p[0]*ux+p[2]*uz,p[1]]),us=uv.map(p=>p[0]),a=Math.min(...us),e=Math.max(...us),long=e-a,d=nx*rings[0][0][0]+nz*rings[0][0][2]
      if(long<.25||own.open&&(nx*own.open[0]+nz*own.open[1]>.85||long<1.4&&!own.whole))continue
      const P=(u,v,o=0)=>[u*ux+nx*(d+o),v,u*uz+nz*(d+o)],topAt=u=>{let y=-1e4;uv.forEach((p,i)=>{const q=uv[(i+1)%uv.length];if((p[0]-u)*(q[0]-u)<=0&&Math.abs(p[0]-q[0])>1e-4)y=Math.max(y,p[1]+(q[1]-p[1])*(u-p[0])/(q[0]-p[0]))});return y}
      const fill=(ring,map)=>{const v=ring.map(q=>new Vector2(...q));for(const t of ShapeUtils.triangulateShape(v,[])){let [p,q,r]=t.map(i=>ring[i]);if((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0)[q,r]=[r,q];k.tri(P(...p),P(...q),P(...r),[p,q,r].map(map))}},beside=u=>{const [x,,z]=P(u,0,.45);return cover(self,x,z)}
      if(own.front?.({P,uv,a,e,topAt,base:b.base,eaves,n:[nx,nz],mid:P((a+e)/2,0),fill,beside}))continue
      const seen=[.12,.5,.88].map(t=>{const u=a+long*t,[x,,z]=P(u,0,.45);return [topAt(u),cover(self,x,z),u]}).map(([y,c])=>c<y-.4?c:null)
      if(seen.every(c=>c===null))continue
      const hidden=seen.some(c=>c===null||c>b.base+2.2)
      if(own.kind!==undefined||hidden||shed||long<1.6||own.blank&&nx*own.blank[0]+nz*own.blank[1]>.85){
        loose(wall,own.kind??PLASTER,()=>fill(uv,q=>q))
        // A pointed window in the middle of each wall of a church, with bars and a frame of stone.
        if(own.gothic&&!hidden&&long>3.2){const {w=2,h=5.5,y=3}=own.gothic,n=long<13?1:Math.round(long/6.5),W=Math.min(w*(long>9&&n<2?1.5:1),long*.42),low=b.base+y
          for(let i=0;i<n;i++){const c=a+long*(i+.5)/n,H=Math.min(h*(W>w?1.25:1),topAt(c)-low-1.1);if(H<2)continue
            const o=outline('pointed',W,H),O=outline('pointed',W+.5,H+.3),q=([x,v],d)=>P(c+x,low+v,d)
            loose('#39434a',GLASS,()=>k.polygon(o.map(r=>q(r,.03))))
            loose('#b3a68e',PLAIN,()=>{for(let j=1;j<o.length;j++){const e=(j+1)%o.length;k.quad(q(o[j],.12),q(O[j],.12),q(O[e],.12),q(o[e],.12));k.quad(q(O[j],.12),q(O[j],0),q(O[e],0),q(O[e],.12))}
              const bar=(x0,x1,v0,v1)=>k.quad(q([x0,v0],.07),q([x1,v0],.07),q([x1,v1],.07),q([x0,v1],.07)),m=W>2.4?3:2;for(let j=1;j<m;j++)bar(-W/2+W*j/m-.06,-W/2+W*j/m+.06,0,H-W*(m===2?.25:.55));bar(-W/2,W/2,H-W*.95,H-W*.95+.1);for(let v=1;v<H-W;v+=1)bar(-W/2,W/2,v,v+.04);bar(-W/2-.3,W/2+.3,-.22,0)})}}
        continue}
      const top=Math.min(eaves,...[topAt(a+.02),topAt(e-.02)].map(y=>y<b.base?1e4:y)),bays=Math.max(1,Math.round(long/(timber?2.35:2.7))),low=clip(uv,top,-1),high=clip(uv,top,1),wide=long/bays,rows=Math.max(1,Math.round((top-b.base)/story))
      loose(wall,FACADE,()=>low.length>2&&fill(low,([u,v])=>[(u-a)/wide,(v-b.base)/(top-b.base)*rows]))
      const crest=Math.max(...uv.map(q=>q[1])),gable=high.length>2&&crest>top+.4;if(gable)loose(wall,PLASTER,()=>fill(high,q=>q))
      const plate=(u0,u1,v0,v1,o)=>k.quad(P(u0,v0,o),P(u1,v0,o),P(u1,v1,o),P(u0,v1,o)),box=(u0,u1,v0,v1,o)=>{plate(u0,u1,v0,v1,o);k.quad(P(u0,v1,o),P(u1,v1,o),P(u1,v1),P(u0,v1));k.quad(P(u0,v0),P(u1,v0),P(u1,v0,o),P(u0,v0,o))}
      const span=v=>{let u0=e,u1=a;for(let i=0;i<=24;i++){const u=a+long*i/24;if(topAt(u)>v+.12){u0=Math.min(u0,u);u1=Math.max(u1,u)}}return [u0,u1]}
      // Windows of the gable, storey by storey, where they fit under the slopes.
      const panes=[]
      if(gable&&!bare&&!poor)for(let v=top+.75;v+1.2<crest;v+=story){const [u0,u1]=span(v+1.35),room=u1-u0-.7,many=Math.min(bays,Math.floor(room/1.9)+(room>1.1?1:0));for(let i=0;i<many;i++)panes.push([(u0+u1)/2+(i-(many-1)/2)*Math.min(wide,2.1),v])}
      if(panes.length){loose('#e9e6dc',PLAIN,()=>{for(const [u,v] of panes)plate(u-.5,u+.5,v-.08,v+1.18,.04)});loose('#3a444c',GLASS,()=>{for(const [u,v] of panes)for(const s of [-1,1])plate(u+(s<0?-.4:.04),u+(s<0?-.04:.4),v+.02,v+1.08,.06)})}
      if(!timber)continue
      // Half-timbering above the ground floor: posts beside the windows, sills, rails, struts at the corners.
      const from=b.base+(rows>1?(top-b.base)/rows:.5),w=.1,each=(top-b.base)/rows
      loose(beam,PLAIN,()=>{
        for(let i=0;i<=bays*2;i++){const u=i===0?a+w:i===bays*2?e-w:a+wide*i/2+(i%2?0:0),t=topAt(Math.min(e-.03,Math.max(a+.03,u)));if(i%2)continue;if(t-from>.4)plate(u-w,u+w,from,t-.05,.035)}
        for(let i=0;i<bays;i++)for(const s of [-1,1]){const u=a+wide*(i+.5)+s*wide*.3;if(top-from>1)plate(u-.07,u+.07,from,top,.03)}
        for(let r=rows>1?1:0;r<rows;r++){const v=b.base+each*r;if(r)box(a,e,v-.13,v+.16,.12);plate(a,e,v+each*.17,v+each*.17+.13,.045);plate(a,e,v+each*.83,v+each*.83+.12,.045)
          for(const s of [0,1]){const p=s?e-w*2:a+w*2,q=s?p-wide*.2:p+wide*.2,lo=v+.15,hi=v+each*.82,g=s?-1:1;if(wide>1.5)s?k.quad(P(p-.12,lo,.03),P(p,lo,.03),P(q,hi,.03),P(q-.12,hi,.03)):k.quad(P(p,lo,.03),P(p+.12,lo,.03),P(q+.12,hi,.03),P(q,hi,.03));void g}}
        if(gable){box(a,e,top-.12,top+.16,.12);for(let v=top+story;v<crest-.6;v+=story){const [u0,u1]=span(v);if(u1-u0>.8)box(u0,u1,v-.1,v+.12,.09)}
          for(let v=top;v<crest-1;v+=story){const [u0,u1]=span(v+.62);if(u1-u0>1)plate(u0,u1,v+.55,v+.67,.04)}
          uv.forEach((p,i)=>{const q=uv[(i+1)%uv.length];if(Math.abs(p[0]-q[0])>.6&&Math.abs(p[1]-q[1])>.6){const [s,t]=p[0]<q[0]?[p,q]:[q,p];k.quad(P(s[0],s[1]-.3,.06),P(t[0],t[1]-.3,.06),P(t[0],t[1],.06),P(s[0],s[1],.06))}})}
      })
    }
    // The roof, a little beyond the walls at its eaves.
    const given=!own.roof&&roofs(b),seen=given||above&&b.above&&roofOf(b,null,above),ink=own.roof||seen?.ink||(flat?pick(['#6d6c69','#77756f','#5f6164'],4):pick(tiles,4))
    const kind=given?given.kind:seen&&!own.roof&&own.slate===undefined?seen.kind:own.slate||flat?own.slate===undefined||own.slate===true?SLATE:own.slate:TILES
    loose(ink,kind,()=>{for(const {rings,n:m} of tops){
      const lean=Math.hypot(m[0],m[2]),level=lean<.12,ux=level?1:m[2]/lean,uz=level?0:-m[0]/lean,map=level?p=>[p[0],-p[2]]:p=>[p[0]*ux+p[2]*uz,p[1]/lean],r=rings[0];if(own.cap!==undefined&&Math.min(...r.map(p=>p[1]))>=own.cap)continue;const flat_=rings.map(q=>q.map(p=>new Vector2(...map(p)))),pts=rings.flat()
      for(const t of ShapeUtils.triangulateShape(flat_[0],flat_.slice(1))){let [p,q,s]=t.map(i=>pts[i]);const [c,f,g]=[p,q,s].map(map);if((f[0]-c[0])*(g[1]-c[1])-(g[0]-c[0])*(f[1]-c[1])<0)[q,s]=[s,q];k.tri(p,q,s,[p,q,s].map(map))}
      if(level||lean>.95||bare||poor)continue
      const base=Math.min(...r.map(p=>p[1])),o=.32,ox=m[0]/lean*o,oz=m[2]/lean*o,drop=o*lean/m[1]
      r.forEach((p,i)=>{const q=r[(i+1)%r.length];if(p[1]>base+.3||q[1]>base+.3||Math.hypot(p[0]-q[0],p[2]-q[2])<1)return;const [x,z]=[(p[0]+q[0])/2+ox*2,(p[2]+q[2])/2+oz*2];if(cover(null,x,z)>base-1.5)return
        const out=p=>[p[0]+ox,p[1]-drop,p[2]+oz],along=(q[0]-p[0])*ux+(q[2]-p[2])*uz>0,[s,t]=along?[p,q]:[q,p];k.quad(out(s),out(t),t,s,[out(s),out(t),t,s].map(map));const g=v=>[v[0],v[1]-.18,v[2]];k.quad(g(out(s)),g(out(t)),out(t),out(s))})
    }})
    // A chimney on the ridge of most houses.
    if(!bare&&own.kind===undefined&&!flat&&!shed&&size>45&&chance(n+.3)<.8){let best;for(const {rings:[r]} of tops)r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(p[0]-q[0],p[2]-q[2]);if(b.top-p[1]<.1&&b.top-q[1]<.1&&(!best||l>best[2]))best=[p,q,l]})
      if(best&&best[2]>3){const t=.25+chance(n+.7)*.5,x=best[0][0]+(best[1][0]-best[0][0])*t,z=best[0][2]+(best[1][2]-best[0][2])*t;loose(pick(['#8f4c3b','#7d4537','#b9b0a2'],5),PLASTER,()=>k.solid([[x-.35,z-.35],[x-.35,z+.35],[x+.35,z+.35],[x+.35,z-.35]],b.top-.8,b.top+1.1,{under:false}))}}
  }
}
