// Packs the 3D cities of the website for Apple TV: for each of their periods the ground, the monuments, the places of the
// houses and trees, and the outlines that are painted on the ground. The shaders of the walls become Metal code.
import {cityPlaces} from './tv-stories.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {deflateRawSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
import {startCities} from '../src/startCities.js'
import {cityOf} from '../src/links.js'

const src=fileURLToPath(new URL('../src/',import.meta.url))
// The cities of the website's start page, in its order.
export const inThree=startCities.map(([link])=>cityOf(link))

// The website builds a city in one long function. It stops here before anything goes to the graphics card.
const turns=[
  ['new T.WebGLRenderer(','new T.NoRenderer('],
  ['dragMoves(controls)\n',''],
  ['trackpad(canvas,','void ('],
  ['  const woods=cityTrees(renderer,light,phone);world.add(woods.group)\n',''],
  ['world.add(new T.Mesh(geometry(water),plaster))','city.wet=water'],
  ['new OrbitControls(','new T.NoControls('],
  ['    const swap=(object,made)=>{',`    return city.pack({mesh,list,squares,land,now,town_,style,lift,streams,green,place,wide:wide_,item:i=>items.indexOf(i),clear:[...paved(),...clear()],heart})\n    const swap=(object,made)=>{`],
  ["import * as T from 'three'","import * as Three from 'three'\nconst T={...Three,NoRenderer:globalThis.CityRenderer,NoControls:globalThis.CityControls}"]
]
async function bundle(){
  const made=await build({
    configFile:false,logLevel:'error',root:src,publicDir:false,
    plugins:[{name:'inner',enforce:'pre',transform(code,id){
      if(id.endsWith('.css'))return ''
      if(id.split('/').at(-1)!=='cityView.js')return null
      for(const [a,b] of turns){
        if(code.split(a).length!==2)throw Error('src/cityView.js has changed, see scripts/tv-cities.mjs: '+a)
        code=code.replace(a,()=>b)
      }
      return code+"\nexport {scene,material,ground_,Mesh,unpack,readTown,fieldsOf,wide_ as wideOf}".replace(',wide_ as wideOf','')
    }}],
    build:{write:false,target:'esnext',minify:false,cssCodeSplit:false,lib:{entry:src+'cityView.js',formats:['es']},rollupOptions:{output:{codeSplitting:false}}}
  })
  return made[0].output.find(o=>o.type==='chunk').code
}

// The app draws every house on its own, so the blocks of src/greekHouses.js are given to it house by house.
function single(h){
  const na=Math.max(1,Math.round(h.l/11.2)),nb=h.w<17?1:2
  return Array.from({length:na*nb},(_,n)=>{const a=((n%na+.5)/na-.5)*h.l,b=((Math.floor(n/na)+.5)/nb-.5)*h.w;return {...h,x:h.x+a*h.ux-b*h.uz,z:h.z+a*h.uz+b*h.ux,l:h.l/na,w:h.w/nb,tint:(h.tint+n*.37)%1,shape:(h.shape+n*.61)%1}})
}

/** A sheet of single colours: enough to mark where houses may stand. */
class Plot {
  constructor(){this.w=this.h=1;this.style={};this.path=[]}
  set width(w){this.w=w;this.data=null} get width(){return this.w}
  set height(h){this.h=h;this.data=null} get height(){return this.h}
  getContext(){return this}
  setTransform(){} clearRect(){} setAttribute(){} addEventListener(){} prepend(){}
  beginPath(){this.path=[]} closePath(){const p=this.path.at(-1);if(p)p.closed=true}
  moveTo(x,y){this.path.push([[x,y]])} lineTo(x,y){this.path.at(-1).push([x,y])}
  arc(x,y,r){this.path.push(Array.from({length:48},(_,i)=>[x+r*Math.cos(i/48*Math.PI*2),y+r*Math.sin(i/48*Math.PI*2)]))}
  get ink(){return /^#(fff|ffffff)$/.test(this.fillStyle)?255:0}
  row(y,x0,x1,v){const a=Math.max(0,Math.ceil(x0-.5)),b=Math.min(this.w-1,Math.floor(x1-.5));if(a<=b)this.data.fill(v,y*this.w+a,y*this.w+b+1)}
  fillRect(x,y,w,h){this.data??=new Uint8Array(this.w*this.h);for(let j=Math.max(0,y);j<Math.min(this.h,y+h);j++)this.row(j,x,x+w,this.ink)}
  fill(){
    this.data??=new Uint8Array(this.w*this.h)
    const v=this.ink,edges=this.path.flatMap(r=>r.map((a,i)=>[a,r[(i+1)%r.length]]))
    const top=Math.max(0,Math.floor(Math.min(...edges.map(e=>e[0][1])))),low=Math.min(this.h-1,Math.ceil(Math.max(...edges.map(e=>e[0][1]))))
    for(let y=top;y<=low;y++){
      const cuts=[],m=y+.5
      for(const [[ax,ay],[bx,by]] of edges)if(ay>m!==by>m)cuts.push([ax+(bx-ax)*(m-ay)/(by-ay),by>ay?1:-1])
      cuts.sort((a,b)=>a[0]-b[0])
      let sum=0
      cuts.forEach(([x,s],i)=>{sum+=s;if(sum&&i+1<cuts.length)this.row(y,x,cuts[i+1][0],v)})
    }
  }
  stroke(){
    this.data??=new Uint8Array(this.w*this.h)
    const v=/^#(fff|ffffff)$/.test(this.strokeStyle)?255:0,r=this.lineWidth/2
    for(const ring of this.path)for(let i=0;i+(ring.closed?0:1)<ring.length;i++){
      const [ax,ay]=ring[i],[bx,by]=ring[(i+1)%ring.length],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1e-9
      for(let y=Math.max(0,Math.floor(Math.min(ay,by)-r));y<=Math.min(this.h-1,Math.ceil(Math.max(ay,by)+r));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx)-r));x<=Math.min(this.w-1,Math.ceil(Math.max(ax,bx)+r));x++){
        const u=x+.5-ax,w=y+.5-ay,t=Math.max(0,Math.min(1,(u*dx+w*dy)/l))
        if((u-t*dx)**2+(w-t*dy)**2<=r*r)this.data[y*this.w+x]=v
      }
    }
  }
  getImageData(){const data=new Uint8Array(this.w*this.h*4);for(let i=0;i<this.data.length;i++)data[i*4]=this.data[i];return {data}}
}

/** The patterns of the walls, windows, arches and tiles as Metal code, and with them the light and the ground of a city. */
async function wallShader(M,file){
  const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <color_fragment>'}
  M.material({}).onBeforeCompile(shader)
  const code=shader.fragmentShader.replace(/varying [^;]+;/g,'').replace(/\n *(GLOW|WASH)\(.*\);$/gm,'').replace('#include <color_fragment>','\nvoid paint()'),[helpers,pattern]=code.split('void paint()')
  const metal=s=>s.replace(/\bvec([234])\b/g,'float$1').replace(/\bmod\(/g,'fmod(').replace(/\bsmoothstep\(/g,'ramp(').replace(/\batan\(/g,'atan2(').replace(/\bdiscard;/g,'{discard_fragment();return;}')
    .replace('float3 site=vSite;','').replace(/float2 lean=[^;]+;/,'').replace(/int kind=[^;]+;/,'').replace(/float tall=[^;]+;/,'').replace(/vPattern\.xy/g,'at')
  const left=/vPattern|#include|texture2D|gl_/.exec(metal(pattern))
  if(left||!/int kind=/.test(pattern)||!/float tall=/.test(pattern))throw Error('Shader code not known to the TV app: '+left?.[0])
  const base=await readFile(new URL('../TV/City.metal.in',import.meta.url),'utf8'),fields={vertexShader:'',fragmentShader:'#include <map_fragment>',uniforms:{}}
  M.fieldsOf(fields)
  const land=metal(fields.fragmentShader.replace('varying vec2 vGround;','').replace('diffuseColor.rgb=fields(vGround,0.);',''))
  if(/vGround|#include|texture2D|gl_/.test(land))throw Error('Shader code of the fields not known to the TV app')
  const made=base.replace('/* FIELDS */',()=>land.trim()).replace('/* HELPERS */',()=>metal(helpers).trim()).replace('/* PATTERN */',()=>metal(pattern).trim())
  if(made!==await readFile(file,'utf8').catch(()=>''))await writeFile(file,made)
}

/** One point of a wall takes 28 bytes: place, direction, colour, pattern. */
function weave(m,from,to){
  const out=Buffer.alloc((to-from)*28)
  for(let i=from,o=0;i<to;i++,o+=28){
    for(let k=0;k<3;k++)out.writeFloatLE(m.at[i*3+k],o+k*4)
    for(let k=0;k<3;k++)out.writeInt8(m.normal[i*4+k],o+12+k)
    for(let k=0;k<3;k++)out[o+16+k]=m.colour[i*4+k]
    // The kind of the pattern lies between 0 and 44 with a fraction, so 12 bits behind the point are enough.
    out[o+15]=Math.floor(m.pattern[i*3+2]+.001);out[o+19]=Math.round((m.pattern[i*3+2]+.001-out[o+15])*250)
    out.writeFloatLE(m.pattern[i*3],o+20);out.writeFloatLE(m.pattern[i*3+1],o+24)
  }
  return out
}

/** Returns what the museum of cities needs of each city, see scripts/tv-sites.mjs. */
export async function packCities(out,shaders){
  const told=[]
  if(out)await mkdir(out+'/cities',{recursive:true})
  const kept=Object.fromEntries(['document','innerWidth','innerHeight','CityRenderer','CityControls','ResizeObserver','fetch','devicePixelRatio','localStorage','matchMedia'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
  const set=(k,v)=>Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true})
  set('document',{createElement:()=>new Plot(),documentElement:{},addEventListener(){}});set('innerWidth',2000);set('innerHeight',1200);set('devicePixelRatio',1);set('localStorage',{getItem:()=>null,setItem(){}});set('matchMedia',()=>({matches:true}))
  set('CityRenderer',class{domElement=new Plot();shadowMap={};capabilities={getMaxAnisotropy:()=>1};setClearColor(){}setPixelRatio(){}setSize(){}})
  set('CityControls',class{target={x:0,y:0,z:0,copy(v){Object.assign(this,{x:v.x,y:v.y,z:v.z});return this},clone(){return {...this}}};update(){}addEventListener(){}})
  set('ResizeObserver',class{observe(){}})
  set('fetch',async name=>new Response(await readFile(new URL('../public/'+name,import.meta.url))))
  try{
    const M=await import('data:text/javascript;base64,'+Buffer.from(await bundle()).toString('base64'))
    // Columns belong to their monument too.
    M.Mesh.prototype.part=function(item,draw){
      const from=this.count,thin=this.posts.count
      draw()
      if(this.count>from||this.posts.count>thin)this.parts.push([from,this.count,thin,this.posts.count,item])
    }
    for(const id of out?inThree:[]){
      const city=await M.cityFile(id),plan=JSON.parse(await readFile(new URL(`../public/plans/${id}.json`,import.meta.url)))
      await city.load?.();const file=await readFile(new URL('../public/'+city.ground.file,import.meta.url)),town=city.town&&await M.readTown(id,city)
      const moved=city.moved||[],items=M.unpack(town?town.join(plan.items.filter(i=>!moved.includes(`${i[5]}|${i[2]}`))):plan.items,plan.unit),own={...city,pack:g=>{got=g}}
      // Steps of a place in one metre. A wide city needs larger ones, its houses lie on quarters of a metre.
      const grid=town?4:7,light=city.labels==='light'
      const last=city.periods.at(-1)[0],points=(m,a=0,b=m.count)=>weave(m,a,b)
      // The site starts with the last period and goes back in time, so that nothing counts as new here.
      let year=last,got
      const world=M.scene({city:own,items,town,buffer:file.buffer.slice(file.byteOffset,file.byteOffset+file.length),host:new Plot(),names:new Plot(),year:()=>year,show(){},from:null,turned(){}})
      const {ground}=city,known=new Map(),solid=[],used=new Map(),periods=[],sources=[]
      let length=0
      const near=n=>Math.round(n*10)/10,flat=ring=>ring.flatMap(([x,z])=>[near(x),near(z)])
      const pack=(name,data)=>writeFile(out+'/cities/'+id+name,deflateRawSync(data))
      const words=list=>Buffer.from(Int16Array.from(list,v=>Math.max(-32768,Math.min(32767,Math.round(v)))).buffer)
      for(const [n,[y,name]] of [...city.periods.entries()].reverse()){
        year=y;world.build()
        const {mesh,now,land,list,squares,town_,style,clear,streams,lift}=got,solids=new Map(mesh.parts.map(p=>[p[4],p]))
        const rows=now.map(item=>{
          const i=got.item(item),part=solids.get(item),{kind,height,source}=item.model
          if(!used.has(i))used.set(i,{name:item.name,kind:item.kind,rank:item.rank,...(item.bridge?{bridge:true}:{}),...(item.kind==='h'&&item.name[0]===(city.waterName?.[0]??city.water??'Tiber')?{main:true}:{}),spot:item.spot.map(near),...(Number.isFinite(item.row[2])?{from:item.row[2]}:{}),parts:item.parts.map(p=>[p.ring,...p.holes].map(flat)),ways:item.ways.map(flat),...(item.about?{dates:item.about.dates,text:item.about.text}:{})})
          let block=-1
          if(part){
            const [a,b,c,d]=part,data=Buffer.concat([points(mesh,a,b),points(mesh.posts,c,d)]),key=createHash('md5').update(data).digest('hex')
            if(!known.has(key)){known.set(key,known.size);solid.push({data,row:[length/28,b-a,d-c]});length+=data.length}
            block=known.get(key)
          }
          const lines='rwq'.includes(item.kind),district=item.kind==='j'
          const named=item.name[0]&&item.kind!=='g'&&kind!=='gone'&&!(item.kind==='q'&&kind!=='arcade'&&!streams[item.name[0]])&&(item.top||district||lines||kind!=='none'||light&&(item.kind==='h'&&item.name===city.waterName||item.kind==='o'&&item.rank<3))
          if(source&&!sources.some(s=>s[1]===source[1]))sources.push(source)
          // Which item, its solid, the height of its name or nothing, what is painted under it, how tall it is and who says so.
          return {item:i,solid:block,...(named?{top:near(item.top??land.at(...item.spot))}:{}),paved:item.kind==='a'&&item.rank!==9||['temple','baths','bathsDome','court'].includes(kind),...(height?{height}:{}),...(source?{source:sources.findIndex(s=>s[1]===source[1])}:{})}
        })
        await pack(`-${n}.heights`,words(Array.from(land.heights,v=>v*20)))
        await pack(`-${n}.houses`,words((style==='greek'?list.flatMap(single):list).flatMap(h=>[h.x*grid,h.z*grid,h.ux*32000,h.uz*32000,h.l*100,h.w*100,h.h*100,h.tint*32000,h.shape*32000])))
        await pack(`-${n}.trees`,words([...squares.values()].flatMap(q=>q.trees.flatMap(([x,z,,h,k])=>[x*grid,z*grid,h*100,k*32000]))))
        periods.unshift({year:y,name,style:style==='huts'?0:style==='greek'?1:style==='northern'?3:2,rows,town:town_?flat(town_):[],clear:clear.map(([,,ink,ring])=>({ink,ring:flat(ring)}))})
      }
      const {land,wide,lift}=got
      if(land.far){
        const {position,normal,color}=wide.geometry.attributes,index=wide.geometry.index.array,m=new M.Mesh()
        m.grow(index.length);m.count=index.length
        index.forEach((v,i)=>{for(let k=0;k<3;k++){m.at[i*3+k]=position.array[v*3+k];m.normal[i*4+k]=Math.round(normal.array[v*3+k]*127);m.colour[i*4+k]=Math.round(color.array[v*3+k]*255)}})
        await pack('.country',points(m))
      }
      if(own.wet)await pack('.river',points(own.wet))
      await pack('.solid',Buffer.concat(solid.map(s=>s.data)))
      const order=[...used.keys()],place=new Map(order.map((i,n)=>[i,n]))
      for(const p of periods)for(const r of p.rows)r.item=place.get(r.item)
      const text=html=>[...html.matchAll(/<(h2|p)>(.*?)<\/\1>/gs)].map(m=>m[2].replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim())
      const say=pair=>pair.map(text)
      await writeFile(out+'/cities/'+id+'.json',JSON.stringify({
        id,name:city.name,usual:city.usual,about:say(city.about),credit:city.sources.map(s=>s[0]),sources,streams:city.streams||{},green:got.green,middle:got.heart.map(near),fog:city.fog||[5500,19000],haze:city.haze||'#d5dfe2',grid,...(town?{town:true}:{}),...(city.fields?{fields:true}:{}),...(light?{light}:{}),river:lift,
        ground:{nx:ground.nx,ny:ground.ny,x:land.x1,z:land.z1,far:!!land.far},
        sights:city.sights.map(([name,lon,lat,far,turn,first,tilt])=>({name,at:got.place(lon,lat).map(near),far,turn,...(Number.isFinite(first)?{[city.dated?'when':'first']:first}:{}),...(tilt===undefined?{}:{tilt})})),
        // Where a guided story stands, by the longitude and latitude of its step.
        places:Object.fromEntries((await cityPlaces(id)).map(at=>[at,got.place(...at.split(',').map(Number)).map(near)])),
        solids:solid.map(s=>s.row),items:order.map(i=>used.get(i)),periods
      }))
      told.push({id,ages:city.ages||[city],periods:city.periods,sights:city.sights.map(([name,,,,,first])=>({name,...(Number.isFinite(first)?{[city.dated?'when':'first']:first}:{})}))})
      console.log(`City in 3D: ${id}, ${periods.length} periods, ${known.size} monuments`)
    }
    if(out)await writeFile(out+'/cities.json',JSON.stringify(startCities.map(([,,years,name,text],i)=>({id:inThree[i],name,text,years}))))
    if(shaders)await wallShader(M,shaders)
    return told
  }finally{for(const [k,d] of Object.entries(kept))d?Object.defineProperty(globalThis,k,d):delete globalThis[k]}
}
if(process.argv[1]===fileURLToPath(import.meta.url))await packCities(process.argv[2]==='-'?null:process.argv[2],process.argv[3])
