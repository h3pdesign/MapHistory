import * as T from 'three'
import {fetch} from '../files.js'
import {along} from '../battles/path.js'
import {airAt,sceneOf} from '../battles/scenes.js'
import {onBridge} from '../battles/ranks.js'
import {bridgeParts,bridgeWide} from '../battleWorks.js'
import {apart,clamp,dice,frame,many,rad,smooth} from './table.js'
import {cloth,clothForm,eagled,flagFor} from '../battles/flags.js'
import {boat,cannon,craft,eagleTop,flame,foot,house,painted,parachute,pole,rider,tank,tree,unitFigures,wool} from './tin.js'

// A land battle on a table, twelve units wide: the measured heights, woods, villages and water of the 3D battle as a painted landscape,
// and the formations of src/battles as tin figures where they stood in each phase.
const W=12
const seasons={spring:['#8aa851','#a9b566','#9a7a55','#54682f'],summer:['#8ea04c','#d0b45e','#a08355','#4c6130'],autumn:['#98944f','#bd9a52','#7f6347','#70602f'],winter:['#8e8a5a','#a79460','#75604c','#5b5339'],desert:['#d3b985','#dfc798','#c3a472','#8c9450']}
const leaves={spring:['#6f9340','#5d8238'],summer:['#4d6f2c','#5d7c33'],autumn:['#a8702a','#8a7a30','#b88a34'],winter:['#75604a','#665343'],desert:['#5f7a3a','#6d8544']}

async function heights(id,{nx,ny}){
  const r=await fetch(`./battles/${id}.dem`)
  if(!r.ok)throw Error('Missing heights of '+id)
  const view=new DataView(await r.arrayBuffer()),z=new Float32Array(nx*ny)
  for(let i=0;i<z.length;i++)z[i]=view.getInt16(2*i,true)/10
  // The Lion's Mound was heaped up ten years after Waterloo: its place takes the height around it.
  if(id==='waterloo'){const at=(i,j)=>j*nx+i,X=80,Y=39,R=4,rim=[];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(Math.max(Math.abs(i),Math.abs(j))===R)rim.push(z[at(X+i,Y+j)]);const mean=rim.reduce((a,b)=>a+b)/rim.length;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j);if(d<R)z[at(X+i,Y+j)]=mean+(z[at(X+i,Y+j)]-mean)*smooth((d-2)/2)}}
  // Small steps of the measurement would be raised with the hills, so they are smoothed.
  const step=(from,to,go,n)=>{for(let i=0;i<from.length;i++){const k=go===1?i%nx:i/nx|0;to[i]=from[i]*.5+(from[k?i-go:i]+from[k<n-1?i+go:i])*.25}return to}
  const spare=new Float32Array(z.length);for(let k=0;k<2;k++){step(z,spare,1,nx);step(spare,z,nx,ny)}
  return z
}
async function picture(src){const image=new Image();image.src=src;await image.decode();return image}
function pixels(image){
  const c=Object.assign(document.createElement('canvas'),{width:image.naturalWidth,height:image.naturalHeight}),g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,0);return g.getImageData(0,0,c.width,c.height)
}

/** data as loadBattle gives it. text: [title, line] for the plate, none for the pictures of the halls. */
export async function landTable(data,{text,first}){
  const {id,plan,phases,units,clashes,barrages,colours,start=0,joins,sectors}=data,look=sceneOf(id),H=plan.height,end=phases.length-1+start
  // Waterloo has heights of its own fit elsewhere, scripts/waterloo-grid.mjs lays them on the plan.
  const grid=data.grid||{nx:200,ny:117,width:8700}
  const [z,cover]=await Promise.all([heights(id,grid),picture(`./battles/${id}-land.webp`).then(pixels)])
  // The more formations, the smaller the figures, so that lines and gaps can be seen.
  const F=clamp(3/Math.sqrt(units.length),.5,.78),MAN=.33*F
  const last=u=>u[5]??13,at=(u,t)=>t>last(u)?null:along(u[3],Math.max(start,t))
  // The part of the plan where the troops stand in any phase
  // Single troops that come from far away or flee do not widen it.
  // look.table names the part itself where one spot decided everything.
  let [x0,y0,x1,y1]=look.table||[]
  if(!look.table){
    const xs=[],ys=[],sort=list=>list.sort((a,b)=>a-b)
    for(const u of units)for(let t=start;t<=end;t+=.5){const p=at(u,t);if(p&&(clashes.some(([from,to])=>t>=from-.5&&t<=to))){xs.push(p[0]);ys.push(p[1])}}
    sort(xs);sort(ys);x0=xs[xs.length*.04|0];x1=xs[xs.length*.96|0];y0=ys[ys.length*.04|0];y1=ys[ys.length*.96|0]
    for(const [,,x,y] of clashes){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const pad=Math.max(45,(x1-x0)*.07);x0=clamp(x0-pad,0,1200);x1=clamp(x1+pad,0,1200);y0=clamp(y0-pad,0,H);y1=clamp(y1+pad,0,H)
    const widen=(a,b,want,most)=>{const m=(a+b)/2,h=Math.min(want,most)/2,from=clamp(m-h,0,most-h*2);return [from,from+h*2]}
    if((x1-x0)/(y1-y0)<1.35)[x0,x1]=widen(x0,x1,(y1-y0)*1.35,1200)
    if((x1-x0)/(y1-y0)<1.35)[y0,y1]=widen(y0,y1,(x1-x0)/1.35,H)
    if((x1-x0)/(y1-y0)>1.75)[y0,y1]=widen(y0,y1,(x1-x0)/1.75,H)
  }
  const k=W/(x1-x0),D=(y1-y0)*k,group=new T.Group(),made=[],keep=o=>(made.push(o),o)
  const raw=(x,y)=>{const u=clamp(x/1200)*(grid.nx-1),v=clamp(y/H)*(grid.ny-1),a=Math.min(grid.nx-2,u|0),b=Math.min(grid.ny-2,v|0),p=u-a,q=v-b,n=grid.nx;return (z[b*n+a]*(1-p)+z[b*n+a+1]*p)*(1-q)+(z[(b+1)*n+a]*(1-p)+z[(b+1)*n+a+1]*p)*q}
  const covered=(x,y,c)=>cover.data[(clamp(Math.floor(y/H*cover.height),0,cover.height-1)*cover.width+clamp(Math.floor(x/1200*cover.width),0,cover.width-1))*4+c]
  // The same without steps, for the edges of water and woods
  const eased=(x,y,c)=>{const u=clamp(x/1200*cover.width-.5,0,cover.width-1.001),v=clamp(y/H*cover.height-.5,0,cover.height-1.001),a=u|0,b=v|0,p=u-a,q=v-b,i=(b*cover.width+a)*4+c,d=cover.data,n=cover.width*4;return (d[i]*(1-p)+d[i+4]*p)*(1-q)+(d[i+n]*(1-p)+d[i+n+4]*p)*q}
  let low=1e9,high=-1e9
  for(let j=0;j<=60;j++)for(let i=0;i<=80;i++){const v=raw(x0+(x1-x0)*i/80,y0+(y1-y0)*j/60);low=Math.min(low,v);high=Math.max(high,v)}
  // Heights are raised so that the ground shows on a table, more where the land is flat.
  const metres=(x1-x0)/1200*grid.width,true1=W/metres,up=Math.min(1.35/Math.max(8,high-low),true1*9)
  const plan2=(X,Z)=>[x0+(X/W+.5)*(x1-x0),y0+(Z/D+.5)*(y1-y0)],to=([x,y])=>[((x-x0)/(x1-x0)-.5)*W,((y-y0)/(y1-y0)-.5)*D]
  const ground=(X,Z)=>(raw(...plan2(X,Z))-low)*up

  // The ground with its paint
  const NX=170,NZ=Math.round(NX*D/W),g=keep(new T.PlaneGeometry(W,D,NX,NZ).rotateX(-Math.PI/2)),pos=g.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,ground(pos.getX(i),pos.getZ(i)))
  g.computeVertexNormals()
  const paint=keep(landscape());let sheet=null
  const earth=keep(new T.MeshStandardMaterial({map:paint,roughness:.97})),land=new T.Mesh(g,earth);land.receiveShadow=land.castShadow=true;group.add(land)
  function landscape(){
    const w=1024,h=Math.round(w*D/W),c=Object.assign(document.createElement('canvas'),{width:w,height:h}),ctx=c.getContext('2d'),out=ctx.createImageData(w,h),d=out.data,r=dice(id.length*997+17)
    const col=seasons[look.season].map(s=>new T.Color(s).convertLinearToSRGB().toArray().map(v=>v*255)).map((c,i,all)=>i<3?c.map((v,n)=>v*.5+(all[0][n]*.6+all[1][n]*.4)*.5):c),snow=look.snow||0,water=look.ice?[168,187,196]:[66,104,120]
    // Fields as patches around loose points, each with a colour and a way it was ploughed
    const S=46,cw=Math.ceil(w/S)+2,ch=Math.ceil(h/S)+2,seeds=Array.from({length:cw*ch},(_,i)=>{const v=r();return [(i%cw-1+r())*S,((i/cw|0)-1+r())*S,v<.55?0:v<.8?1:2,r()*Math.PI,.93+r()*.14]})
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const wx=x+7*Math.sin(y*.043+x*.011),wy=y+7*Math.sin(x*.037),cx=wx/S+1|0,cy=wy/S+1|0;let best=1e9,next=1e9,own,other
      for(let j=Math.max(0,cy-1);j<=Math.min(ch-1,cy+1);j++)for(let i=Math.max(0,cx-1);i<=Math.min(cw-1,cx+1);i++){const s=seeds[j*cw+i],q=(s[0]-wx)**2+(s[1]-wy)**2;if(q<best){next=best;other=own;best=q;own=s}else if(q<next){next=q;other=s}}
      const [px,py]=[x0+(x1-x0)*x/w,y0+(y1-y0)*y/h],wood=eased(px,py,0)/255,wet=eased(px,py,2)/255,hedge=(own[2]||other?.[2])&&own[4]+other[4]>2&&Math.sqrt(next)-Math.sqrt(best)<1.5
      const line=own[2]?.95+.1*(Math.sin((x*Math.cos(own[3])+y*Math.sin(own[3]))*1.5)>0):1,speck=(.86+r()*.28)*own[4]*line,base=hedge&&look.season!=='desert'?col[3]:col[own[2]],white=snow*(.72+.4*r())
      const o=(y*w+x)*4
      for(let n=0;n<3;n++){
        let v=base[n]*speck;v+=(col[3][n]*(.7+r()*.3)-v)*smooth((wood-.3)*3)*.85
        v+=((n===2?246:240)-v)*clamp(white*(1-wood*.45));v*=1-.34*smooth((wet-.14)*7);v+=(water[n]*(wet>.8?.93:1)-v)*smooth((wet-.32)*5.5)
        d[o+n]=v
      }
      d[o+3]=255
    }
    ctx.putImageData(out,0,0)
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
  }
  // Cut sides like earth
  const deepDown=.42,wall=[],shade=[],earthy=[new T.Color('#6b4f34'),new T.Color('#3e2c1e')]
  const side=(n,point)=>{for(let i=0;i<n;i++){const [a,b]=[point(i/n),point((i+1)/n)],ha=ground(...a),hb=ground(...b);wall.push(a[0],ha,a[1],a[0],-deepDown,a[1],b[0],hb,b[1],b[0],hb,b[1],a[0],-deepDown,a[1],b[0],-deepDown,b[1]);for(const c of [0,1,0,0,1,1])shade.push(...earthy[c].toArray())}}
  side(NX,q=>[(q-.5)*W,D/2]);side(NX,q=>[(.5-q)*W,-D/2]);side(NZ,q=>[W/2,(.5-q)*D]);side(NZ,q=>[-W/2,(q-.5)*D])
  const cut=keep(new T.BufferGeometry());cut.setAttribute('position',new T.Float32BufferAttribute(wall,3));cut.setAttribute('color',new T.Float32BufferAttribute(shade,3));cut.computeVertexNormals()
  group.add(new T.Mesh(cut,keep(new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))))
  const stand=keep(frame(group,W,D,deepDown,text))

  const matt=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.85})),tin=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12})),cotton=keep(new T.MeshStandardMaterial({color:'#f2efe8',roughness:1})),fire=keep(new T.MeshStandardMaterial({vertexColors:true,emissive:'#ff6a10',emissiveIntensity:.8,roughness:1}))
  // Trees and houses that the troops make room for
  const trees=[],homes=[]
  {
    const r=dice(4711),kinds=look.trees,tones=leaves[look.season]
    const step=.17;for(let z1=-D/2+.1;z1<D/2-.08;z1+=step)for(let x=-W/2+.1;x<W/2-.08;x+=step){
      const X=x+r()*step*.9,Z=z1+r()*step*.9,p=plan2(X,Z),v=r(),wood=covered(...p,0)
      if(covered(...p,2)>90)continue
      if(wood>120?v<.85:v<(kinds[0]==='palm'?.004:.012)){const kind=kinds[r()*kinds.length|0],tone=kind==='needle'?['#2f4a30','#38543a'][r()*2|0]:tones[r()*tones.length|0];trees.push({x:X,z:Z,kind,size:(wood>120?.21:.2)*(.75+r()*.5)*(kind==='needle'?1.25:1),turn:r()*6.3,tone:look.snow>.4&&r()<look.snow*.6?'#e6e8e6':tone})}
    }
    for(let z1=-D/2+.2;z1<D/2-.15;z1+=.27)for(let x=-W/2+.2;x<W/2-.15;x+=.27){
      const X=x+r()*.08,Z=z1+r()*.08,p=plan2(X,Z)
      if(covered(...p,1)>105&&covered(...p,2)<90)homes.push({x:X,z:Z,size:.15+r()*.05,turn:(r()*4|0)*Math.PI/2+r()*.5})
    }
  }
  // Churches stand where the plan has one: a point of pure green in the picture of the land.
  if(look.houses!=='mud'&&!look.old)for(let i=0;i<cover.data.length;i+=4)if(cover.data[i+1]===255&&!cover.data[i]&&!cover.data[i+2]){const [x,z]=to([(i/4%cover.width+.5)/cover.width*1200,((i/4/cover.width|0)+.5)/cover.height*H]);if(Math.abs(x)<W/2-.15&&Math.abs(z)<D/2-.15){for(let k=homes.length;k--;)if(Math.hypot(homes[k].x-x,homes[k].z-z)<.2)homes.splice(k,1);homes.push({x,z,size:.17,turn:.2,church:true});for(const [dx,dz,turn] of [[.2,.13,1.2],[-.19,.16,.1],[.08,-.2,.3]]){const X=x+dx,Z=z+dz;if(Math.abs(X)<W/2-.12&&Math.abs(Z)<D/2-.12&&covered(...plan2(X,Z),2)<90&&homes.every(o=>o.church||Math.hypot(o.x-X,o.z-Z)>.17))homes.push({x:X,z:Z,size:.14,turn})}}}
  if(look.works?.bridge){
    const [a,b,c,d]=look.works.bridge,[x,z]=to([(a+c)/2,(b+d)/2]),long=Math.hypot(c-a,d-b)+4
    many(group,keep(painted(bridgeParts(long,Math.max(bridgeWide,.42*F/k)))),matt,[[x,ground(x,z),z,-Math.atan2(d-b,c-a),k]])
  }
  // The figures: for each kind of figure and army one form
  const shapes=new Map(),dressOf=a=>look.dress[a]||look.dress[0]
  function shape(kind,a){
    const key=kind+a
    if(shapes.has(key))return shapes.get(key)
    const d=dressOf(a),how={...d,coat:d.tunic||d.coat?.[0]||colours[a],foot:d.foot,trim:d.tunic?colours[a]:d.trim},bows={...how,...d.bow,coat:(d.bow||d).tunic},modern=data.id==='dday'||data.id==='omaha'
    const form=kind==='horse'||kind==='guide'?rider(how,colours[a],['#5a3b26','#43301f','#7a6450'][a%3],kind==='guide'&&'flag'):kind==='gun'?cannon(colours[a]):kind==='tank'?tank(colours[a],modern&&a===colours.length-1?'#6a6a58':'#5c6338'):kind==='ship'?craft():kind==='boat'?boat(colours[a]):kind==='chute'?parachute():kind==='bow'?foot(bows,colours[a],'bow'):kind==='signum'||kind==='flag'?foot({...how,shield:null},colours[a],kind):kind==='crew'?foot(how,colours[a],'crew'):foot(how,colours[a],kind==='pike'?'pike':d.arms)
    shapes.set(key,keep(form));return form
  }
  const files={Infantry:[5,3],Archers:[6,2],Airborne:[5,2],Cavalry:[3,2],Artillery:[2,1],Armour:[3,1],Ships:[1,1]}
  const flags=new Map(),banner=key=>{if(!flags.has(key))flags.set(key,keep(new T.MeshStandardMaterial({map:keep(cloth(key)),roughness:.9,side:T.DoubleSide})));return flags.get(key)},sheetForm=keep(clothForm())
  let set=null
  function fill(i){
    set?.removeFromParent();set?.traverse(o=>o.isInstancedMesh&&o.dispose())
    set=new T.Group();group.add(set)
    const t=clamp(i+start+.5,start,end),rows=new Map(),put=(kind,a,row)=>{const key=kind+a;if(!rows.has(key))rows.set(key,[kind,a,[]]);rows.get(key)[2].push(row)}
    const here=units.map(u=>{const p=at(u,t);if(!p)return null;const [x,zz]=to(p);if(Math.abs(x)>W/2+.35||Math.abs(zz)>D/2+.35)return null;return {u,p,x:clamp(x,-W/2,W/2),z:clamp(zz,-D/2,D/2),r:u[1]==='Ships'?.5:.45*F}}),all=here.filter(Boolean)
    // Which way they look: to the fight, on their way, or to the nearest enemy
    for(const o of all){
      const {u,p}=o,next=at(u,Math.min(last(u),t+.02))||p,dx=next[0]-p[0],dy=next[1]-p[1],fight=clashes.find(([a,b,,,name])=>t>=a&&t<b&&t>=(joins[u[2]]??0)&&sectors[name]?.includes(u[2]))
      const shot=(u[1]==='Artillery'||u[1]==='Archers')&&barrages.filter(b=>b[2]===u).sort((a,b)=>Math.abs(a[0]-t)-Math.abs(b[0]-t))[0]
      let goal=shot?shot[3]:fight&&Math.hypot(fight[2]-p[0],fight[3]-p[1])>12?[fight[2],fight[3]]:Math.hypot(dx,dy)>.04?[p[0]+dx,p[1]+dy]:null
      if(!Array.isArray(goal)||goal.length!==2||typeof goal[0]!=='number'){let near=1e9;for(const q of all)if(q.u[0]!==u[0]){const f=Math.hypot(q.p[0]-p[0],q.p[1]-p[1]);if(f<near){near=f;goal=q.p}}}
      o.turn=goal&&typeof goal[0]==='number'?-Math.atan2(goal[1]-p[1],goal[0]-p[0]):0
    }
    for(const o of all)if(onBridge(look.works?.bridge,o.p)&&o.u[1]==='Infantry')o.fixed=[o.x,o.z]
    apart(all,[W-.3,D-.3])
    for(const o of all)if(o.fixed)[o.x,o.z]=o.fixed
    // All flags stream with the same wind, so that they can be read from the front.
    const r=dice(97+i),flown=new Map(),tops=[],hoist=(key,[X,Y,V],turn,size,high)=>{const c=Math.cos(turn),s=Math.sin(turn),x=X+(pole.x*c+pole.z*s)*size,z=V+(-pole.x*s+pole.z*c)*size,y=Y+(high-.03)*size;if(!flown.has(key))flown.set(key,[]);flown.get(key).push([x,y,z,.16+(r()-.5)*.3,size*.95]);if(eagled(key))tops.push([x,Y+high*size,z,.16,size*1.15])}
    for(const o of all){
      const {u:[a,type],x,z:Z,turn}=o,c=Math.cos(turn),s=Math.sin(turn),place=(f,w)=>{const X=clamp(x+f*c+w*s,-W/2+.06,W/2-.06),V=clamp(Z-f*s+w*c,-D/2+.06,D/2-.06);return [X,ground(X,V),V]},[n,m]=o.fixed?[3,5]:files[type]||files.Infantry,d=dressOf(a)
      const horse=type==='Cavalry',key=flagFor(id,o.u),gap=F*(type==='Armour'?.42:horse?.2:type==='Artillery'?.4:.15),rank=F*(horse?.47:.19)
      if(type==='Ships'){const p=place(0,0);p[1]=Math.max(p[1],0);put('ship',0,[...p,turn+.35,.3]);continue}
      // Those still on the water sit in their boats.
      if(type!=='Artillery'&&covered(...plan2(x,Z),2)>128&&look.works?.line){for(const w of [-.28,0,.28]){const p=place((w?-.12:.1),w);p[1]=Math.max(p[1],0)+.01;put('boat',a,[...p,turn,.27])}continue}
      for(let j=0;j<m;j++)for(let f=0;f<n;f++){
        const flag=key&&(type==='Infantry'||type==='Airborne'||horse)&&j===(horse?0:1)&&f===n>>1,kind=horse?(flag&&key!=='signum'?'guide':'horse'):type==='Artillery'?'gun':type==='Armour'?'tank':type==='Archers'?'bow':flag?key==='signum'?key:'flag':d.pikes&&j&&f%2?'pike':'man'
        const p=place(((m-1)/2-j)*rank+(r()-.5)*.02*F,(f-(n-1)/2)*gap+(r()-.5)*.018*F)
        const facing=turn+(r()-.5)*.12,size=MAN*(kind==='tank'?.36:.96+r()*.08);put(kind,a,[...p,facing,size])
        if(kind==='flag'||kind==='guide')hoist(key,p,facing,size,pole[kind==='flag'?'foot':'horse'])
      }
      if(type==='Artillery')for(const [f,w] of [[-.24,-.1],[-.27,.1],[-.22,.3]])put('crew',a,[...place(f*F,w*F),turn,MAN])
      if(type==='Armour'&&key){const p=place(-.32*F,.02);put('flag',a,[...p,turn,MAN]);hoist(key,p,turn,MAN,pole.foot)}
      if(type==='Airborne'&&t<start+3)for(const w of [-.25,.05,.3]){const p=place(-.15+r()*.3,w);p[1]+=.25+r()*.35;put('chute',a,[...p,0,MAN])}
    }
    for(const [kind,a,list] of rows.values())many(set,shape(kind,a),tin,list)
    for(const [key,list] of flown)many(set,sheetForm,banner(key),list)
    if(tops.length){if(!shapes.has('eagle'))shapes.set('eagle',keep(eagleTop()));many(set,shapes.get('eagle'),tin,tops)}
    const free=(x,zz,room)=>all.every(o=>Math.hypot(o.x-x,o.z-zz)>o.r+room)
    for(const kind of new Set(trees.map(o=>o.kind)))many(set,shapes.get(kind)||(shapes.set(kind,keep(tree(kind))),shapes.get(kind)),matt,trees.filter(o=>o.kind===kind&&free(o.x,o.z,.05)).map(o=>[o.x,ground(o.x,o.z)-.01,o.z,o.turn,o.size,o.tone]))
    if(!shapes.has('house')){shapes.set('house',keep(house(look.houses)));shapes.set('church',keep(house(look.houses,true)));shapes.set('wool',keep(wool()));shapes.set('flame',keep(flame()))}
    for(const kind of ['house','church'])many(set,shapes.get(kind),matt,homes.filter(o=>!!o.church===(kind==='church')&&free(o.x,o.z,-.1)).map(o=>[o.x,ground(o.x,o.z)-.015,o.z,o.turn,o.size,look.snow>.4?'#f4f4f2':undefined]))
    // Smoke of the guns, of the fighting and of burning places
    const puffs=[],flames=[],cloud=(x,zz,size,n,tone)=>{for(let q=0;q<n;q++){const X=clamp(x+(r()-.5)*size*1.5,-W/2+.15,W/2-.15),V=clamp(zz+(r()-.5)*size*1.1,-D/2+.15,D/2-.15),b=size*(.75+r()*.6);puffs.push([X,ground(X,V)+b*.3+q*size*.12,V,r()*6,[b,b*.72,b],tone])}}
    for(const [from,till,unit,target] of barrages)if(t>=from&&t<till&&unit[1]!=='Archers'){const o=all.find(o=>o.u===unit);if(o&&unit[1]!=='Ships'){cloud(o.x+Math.cos(o.turn)*.42,o.z-Math.sin(o.turn)*.55,.27,3);const [x,zz]=to(target);if(Math.abs(x)<W/2&&Math.abs(zz)<D/2)cloud(x,zz,.16,2)}}
    for(const [from,till,x,y] of look.old?[]:clashes)if(t>=from&&t<till){const [X,Z]=to([x,y]);if(Math.abs(X)<W/2&&Math.abs(Z)<D/2)cloud(X,Z,.22,3)}
    for(const [from,till,x,y,size=1] of look.fires)if(t>=from&&t<till){const [X,Z]=to([x,y]);if(Math.abs(X)<W/2-.1&&Math.abs(Z)<D/2-.1){flames.push([X,ground(X,Z),Z,0,.22*size]);for(let q=0;q<4;q++)puffs.push([X+q*.09,ground(X,Z)+.25+q*.19,Z-q*.03,q,(.13+q*.05)*size,['#4b4744','#6a6562','#8b8683','#a5a19d'][q]])}}
    many(set,shapes.get('wool'),cotton,puffs);many(set,shapes.get('flame'),fire,flames,false)
  }
  fill(first)
  const box=new T.Box3(new T.Vector3(-W/2-stand.lip*2,stand.foot,-D/2-stand.lip*2),new T.Vector3(W/2+stand.lip*2,Math.max(.45,(high-low)*up*.5),D/2+stand.lip*2))
  group.position.y=-stand.foot;box.translate(new T.Vector3(0,-stand.foot,0))
  // The table and the close-up share geometry, materials and one WebGL context.
  const scene=new T.Group(),display=new T.Group()
  scene.add(group,display)
  function unit(index){
    display.clear()
    group.visible=index<0
    if(group.visible){this.room=undefined;return}
    const u=units[index],a=u[0],key=flagFor(id,u)
    const add=(geometry,material,x,y=0,z=0)=>{
      const mesh=new T.Mesh(geometry,material)
      mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true
      display.add(mesh)
    }
    let edge=0
    for(const kind of unitFigures(u,dressOf(a),key)){
      const g=shape(kind,a)
      if(!g.boundingBox)g.computeBoundingBox()
      const x=kind==='chute'?0:edge-g.boundingBox.min.x
      add(g,tin,x)
      if(kind==='flag'||kind==='guide'){
        const high=pole[kind==='guide'?'horse':'foot']
        add(sheetForm,banner(key),x+pole.x,high-.03,pole.z)
        if(eagled(key)){
          if(!shapes.has('eagle'))shapes.set('eagle',keep(eagleTop()))
          add(shapes.get('eagle'),tin,x+pole.x,high,pole.z)
        }
      }
      edge=x+g.boundingBox.max.x+.12
    }
    const bounds=new T.Box3().setFromObject(display),centre=bounds.getCenter(new T.Vector3()),radius=bounds.getBoundingSphere(new T.Sphere()).radius
    this.room={home:{at:centre.toArray(),eye:centre.clone().addScaledVector(new T.Vector3(2,1.3,5),radius).toArray(),wide:radius*2.15}}
  }
  return {group:scene,unit,box,look:[22,37,1],first,phase:fill,raised:Math.round(up/true1),hidden:0,
    /** Lays the old plan over the ground, or takes it off. */
    async sheet(on){
      if(on&&!sheet){
        const image=await picture(plan.image),c=Object.assign(document.createElement('canvas'),{width:2048,height:Math.round(2048*D/W)}),kx=image.naturalWidth/1200,ky=image.naturalHeight/H
        c.getContext('2d').drawImage(image,x0*kx,y0*ky,(x1-x0)*kx,(y1-y0)*ky,0,0,c.width,c.height)
        sheet=keep(new T.CanvasTexture(c));sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8
      }
      earth.map=on?sheet:paint
    },
    dispose(){set?.traverse(o=>o.isInstancedMesh&&o.dispose());for(const x of made)x.dispose()}}
}
