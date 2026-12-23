import proj4 from 'proj4'
import {dimensions} from './geo.js'
import {category} from './symbols.js'

// Study period of the dissertation, in historical years without a year zero.
export const PERIOD=[-4000,-1701]
export const SLICES=Array.from({length:23},(_,i)=>[PERIOD[0]+i*100,PERIOD[0]+i*100+99])

export const groups=['Burial','Settlement','Ritual','Stray finds','Other or unspecified']
// How a dating interval was obtained, from the strongest to the weakest basis.
export const bases=['Radiocarbon','Other dating evidence','Typological frame']
// From this positional error a point only stands for a district, not for a place.
export const coarse=5000

const astronomical=y=>y<0?y+1:y
const years=([a,b])=>astronomical(b)-astronomical(a)+1

// Aoristic weight: the share of a dating interval that falls inside a slice,
// assuming that every year of the interval is equally likely.
export function aoristic(interval,slice) {
  const shared=[Math.max(interval[0],slice[0]),Math.min(interval[1],slice[1])]
  return shared[0]>shared[1]?0:years(shared)/years(interval)
}

export function relevant([a,b],maxSpan) {
  return a<=b&&b-a<=maxSpan&&aoristic([a,b],PERIOD)>=.5
}

export function basisOf(text) {
  if(!text)return null
  if(/\b14C\b|\bC-?14\b|radiocarbon|radiokarbon/i.test(text))return bases[0]
  return /typolog/i.test(text)?bases[2]:bases[1]
}

export function group(category,type='') {
  category=category.replaceAll('_',' ')
  if(/begravelse|graves?\b|burial|megalitgrav|grab\b|gräber|cemetery|barrow|tumulus|mound|bestattung|friedhof|dolmen|dysse|megalith(?!ic structure)|cairn|tomb|gånggrift|\bcist\b|hällkista/i.test(category+' '+type))return groups[0]
  if(/bosættelse|settlement|siedlung|house|haus|midden/i.test(category))return groups[1]
  if(/stray find|find spot/i.test(category))return groups[3]
  if(/tro og tradition|ritual|votiv|hoard|deposit|sanctuary|henge|stone circle|cursus|kult|enclosure/i.test(category))return groups[2]
  return groups[4]
}

export function number(value) {
  if(value==null||String(value).trim()==='')return null
  const n=Number(value)
  return Number.isFinite(n)?n:null
}
function interval(a,b) {
  a=number(a);b=number(b)
  if(a==null||b==null)return null
  // Registers sometimes use a year 0. Treat it as 1 CE at the start and 1 BCE at the end.
  return [a||1,b||-1]
}

// RFC 4180 fields, including quoted commas, quotes and line breaks.
export function parseCSV(text) {
  const rows=[]
  let row=[],field='',quoted=false
  text=text.replace(/^\uFEFF/,'')
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(quoted){
      if(c==='"'&&text[i+1]==='"'){field+='"';i++}
      else if(c==='"')quoted=false
      else field+=c
    }else if(c==='"')quoted=true
    else if(c===','){row.push(field);field=''}
    else if(c==='\n'||c==='\r'){
      if(c==='\r'&&text[i+1]==='\n')i++
      row.push(field);field=''
      if(row.some(Boolean))rows.push(row)
      row=[]
    }else field+=c
  }
  row.push(field)
  if(row.some(Boolean))rows.push(row)
  const [head=[],...body]=rows
  return body.map(r=>Object.fromEntries(head.map((k,i)=>[k.trim(),(r[i]??'').trim()])))
}

export function toCSV(rows) {
  const cell=v=>{
    v=v==null?'':String(v)
    // Keep spreadsheet programs from evaluating text as a formula.
    if(/^[=+@\t]|^-(?![\d.])/.test(v))v="'"+v
    return /[",\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v
  }
  const fields=Object.keys(rows[0]||{})
  return [fields,...rows.map(r=>fields.map(f=>r[f]))].map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n'
}

const projections={
  27700:'+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +towgs84=446.448,-125.157,542.06,0.15,0.247,0.842,-20.489 +units=m',
  3006:'+proj=utm +zone=33 +ellps=GRS80 +units=m',
  3857:'EPSG:3857'
}
export function lonLat(x,y,epsg) {
  if([4326,4258].includes(epsg))return [x,y]
  const zone=epsg%100,series=Math.floor(epsg/100)
  const definition=projections[epsg]||([326,327,258].includes(series)&&zone>=1&&zone<=60&&
    `+proj=utm +zone=${zone} ${series===327?'+south':''} +datum=WGS84 +units=m`)
  if(!definition)throw Error('Unsupported coordinate system in sites.csv: EPSG '+epsg)
  return proj4(definition).inverse([x,y])
}

const inside=([w,s,e,n],[x,y])=>x>=w&&x<=e&&y>=s&&y<=n
function place(site,[w,s,e,n]) {
  site.u=(site.x-w)/(e-w)
  site.v=(n-site.y)/(n-s)
  return site
}
const geographicModel=dem=>({
  crs:'WGS 84 (EPSG:4326)',geographic:true,slices:SLICES,networks:{},paths:{},water:[],results:null,
  bounds:dem.bounds,width:dem.width,depth:dem.depth,grid:dem.values?dem:null
})

// The Danish national register is already part of the public MapHistory data.
export function fromRegister(records,region,dem,terrainCredit) {
  const own=records.filter(r=>r.source==='SLKS'&&inside(dem.bounds,[r.lon,r.lat]))
  const sites=own.map(r=>place({
    id:r.key,label:r.name||[r.items[0]?.[1]||r.status,r.ref].filter(Boolean).join(' · '),x:r.lon,y:r.lat,
    accuracy:null,url:r.url,ref:r.ref,named:!!r.name,notes:[],dates:[],source:'SLKS',
    finds:r.items.map(([cat,type,a,b])=>({group:group(category([cat,type])==='Megalith'?'burial':cat),
      type,name:cat+' · '+type,interval:interval(a,b)}))
  },dem.bounds))
  return {...geographicModel(dem),kind:'register',name:region.name,coastal:true,sites,unlocated:0,outside:0,
    terrainSource:'Copernicus DEM GLO-30 (surface model, 30 m)',
    sources:[{title:'Fund og Fortidsminder, Slots- og Kulturstyrelsen',rights:'CC0',date:own[0]?.date,url:'https://kulturarv.slks.dk/data'},
      ...(terrainCredit?[{title:'Copernicus DEM GLO-30',rights:terrainCredit}]:[])]}
}

// The context says what was found. The type of the site only fills in where it does not.
function groupOf(context,site) {
  const own=group(context)
  return own===groups[4]?group(site):own
}
const describe=(...parts)=>[...new Set(parts)].filter(p=>p&&!['unspecified','monument','stray_find','find_spot'].includes(p)).map(p=>p.replaceAll('_',' ')).join(' · ')

// ArchaeoScape catalogue folder: the CSV tables accepted by catalog.py.
export function fromCatalogue(tables,dem,name,terrainCredit) {
  for(const [table,fields] of Object.entries({sites:['site_id','x','y','epsg','location_status'],sources:['source_id','citation','rights','access_class']})){
    if(!tables[table]?.length)throw Error(`Select ${table}.csv from the ArchaeoScape catalogue.`)
    const missing=fields.filter(f=>!(f in tables[table][0]))
    if(missing.length)throw Error(`${table}.csv: missing column ${missing.join(', ')}`)
  }
  if(tables.sources.some(s=>s.access_class==='synthetic'))throw Error('This catalogue contains synthetic data. The research view shows real records only.')
  const sources=new Map(tables.sources.map(s=>[s.source_id,s]))
  const contexts=Map.groupBy(tables.contexts||[],c=>c.site_id)
  const siteOf=new Map((tables.contexts||[]).map(c=>[c.context_id,c.site_id]))
  const restricted=r=>/restricted|confidential/.test(sources.get(r.source_id)?.access_class||'')
  const dates=Map.groupBy(tables.c14||[],d=>siteOf.get(d.context_id))
  const objects=Map.groupBy((tables.artifacts||[]).filter(a=>!restricted(a)),a=>a.context_id)
  let unlocated=0
  const located=tables.sites.flatMap(r=>{
    const x=number(r.x),y=number(r.y),epsg=number(r.epsg)
    if(!['known','approximate'].includes(r.location_status)||x==null||y==null||!epsg){unlocated++;return []}
    const [lon,lat]=lonLat(x,y,epsg)
    if(![lon,lat].every(Number.isFinite))throw Error('sites.csv: check the coordinates of '+r.site_id)
    const own=contexts.get(r.site_id)||[]
    const finds=own.map(c=>({group:groupOf(c.context_type||'',r.site_type||''),
      name:describe(c.context_type,r.site_type,c.phase_event,...(objects.get(c.context_id)||[]).map(a=>a.artifact_type)),interval:interval(c.valid_from,c.valid_to),
      basis:basisOf(c.dating_basis),basisText:c.dating_basis,locator:c.source_locator,restricted:restricted(c)||restricted(r)}))
    // The span of a site can be derived from any of its contexts, so it inherits their restriction.
    if(!finds.some(f=>f.interval))finds.push({group:group(r.site_type||''),name:describe(r.site_type),interval:interval(r.valid_from,r.valid_to),
      basis:null,restricted:restricted(r)||own.some(restricted)})
    const source=sources.get(r.source_id)
    return [{id:r.site_id,label:r.label||r.site_id,x:lon,y:lat,accuracy:number(r.accuracy_m),finds,
      source:source?.citation||r.source_id,url:/^https:/.test(r.source_record_id||'')?r.source_record_id:source?.url,
      notes:[r.location_status==='approximate'&&'Approximate location',r.preservation,r.survey_status].filter(Boolean),
      dates:(dates.get(r.site_id)||[]).map(d=>({lab:d.lab_code,bp:d.age_bp,sigma:d.sigma_bp,note:[d.material,d.source_locator].filter(Boolean).join(' · '),restricted:restricted(d)||restricted(r)}))}]
  })
  if(!located.length)throw Error('No sites with coordinates in this catalogue.')
  let frame=dem
  if(!frame){
    const xs=located.map(s=>s.x),ys=located.map(s=>s.y)
    const min=[Math.min(...xs),Math.min(...ys)],max=[Math.max(...xs),Math.max(...ys)]
    const pad=Math.max(max[0]-min[0],max[1]-min[1],.02)*.08
    const bounds=[min[0]-pad*1.6,min[1]-pad,max[0]+pad*1.6,max[1]+pad]
    frame={bounds,...dimensions(bounds)}
  }
  const sites=located.filter(s=>inside(frame.bounds,[s.x,s.y])).map(s=>place(s,frame.bounds))
  if(!sites.length)throw Error('All sites are outside the terrain model.')
  const ids=new Set(sites.map(s=>s.id)),networks={}
  for(const r of tables.relationships||[]){
    const valid=interval(r.valid_from,r.valid_to)
    if(!ids.has(r.source_site_id)||!ids.has(r.target_site_id)||!valid)continue
    const net=networks[r.layer]??={edges:[]}
    net.edges.push({s:r.source_site_id,t:r.target_site_id,evidence:r.evidence_class,
      p:SLICES.map(slice=>+(aoristic(valid,slice)>0))})
  }
  const copernicus=/copernicus|GLO-30/i.test(dem?.source||'')
  // A surface model stores open sea as exactly zero.
  const sea=dem?.values?dem.values.reduce((n,v)=>n+(v===0),0)/dem.values.length:0
  return {...geographicModel(frame),kind:'catalogue',name,sites,networks,unlocated,outside:located.length-sites.length,
    coastal:sea>.01,undated:sites.filter(s=>!s.finds.some(f=>f.interval)).length,
    terrainSource:dem?copernicus?'Copernicus DEM GLO-30 (surface model)':dem.source||'Imported GeoTIFF':null,
    sources:[...tables.sources.map(s=>({title:s.citation,rights:s.rights,date:s.retrieved_date||s.source_date,url:s.url,restricted:restricted(s)})),
      ...(copernicus?[{title:'Copernicus DEM GLO-30',rights:terrainCredit}]:[])]}
}

// A finished ArchaeoScape atlas embeds its complete results as JSON.
export function readAtlas(text) {
  const start=text.match(/<script id="atlas-data" type="application\/json">/)
  if(!start)throw Error('This HTML file is not an ArchaeoScape atlas.')
  const from=start.index+start[0].length
  return JSON.parse(text.slice(from,text.indexOf('</script>',from)))
}
export function fromAtlas(data) {
  if(!data?.meta||!data.terrain||!Array.isArray(data.sites))throw Error('This HTML file is not an ArchaeoScape atlas.')
  if([data.meta.data_status,data.terrain.data_status].some(s=>/synthetic/i.test(s||'')))throw Error('This atlas contains synthetic data. The research view shows real records only.')
  const {bounds,grid}=data.terrain
  const [w,s,e,n]=bounds
  if(!bounds.every(Number.isFinite)||e<=w||n<=s||grid.z.length!==grid.w*grid.h)throw Error('This atlas has no usable terrain.')
  const width=e-w,depth=n-s
  // Grid cells hold the first raster column of each step, so sample at those centres.
  const nx=grid.w*2,ny=grid.h*2,[dx,dy]=data.terrain.grid_m
  const values=new Float32Array(nx*ny)
  let min=Infinity,max=-Infinity
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const c=Math.min(grid.w-1,Math.max(0,(((i+.5)/nx)*width-dx/2)/grid.step_m))
    const r=Math.min(grid.h-1,Math.max(0,(((j+.5)/ny)*depth-dy/2)/grid.step_m))
    const a=Math.floor(c),b=Math.floor(r),a1=Math.min(a+1,grid.w-1),b1=Math.min(b+1,grid.h-1)
    const z=(k,l)=>grid.z[l*grid.w+k]??NaN
    const h=(z(a,b)*(a+1-c)+z(a1,b)*(c-a))*(b+1-r)+(z(a,b1)*(a+1-c)+z(a1,b1)*(c-a))*(r-b)
    values[j*nx+i]=h
    if(Number.isFinite(h)){min=Math.min(min,h);max=Math.max(max,h)}
  }
  if(!Number.isFinite(min))throw Error('This atlas has no usable terrain.')
  const image=uri=>/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(uri||'')?uri:null
  const usable=data.sites.filter(r=>Number.isFinite(r.x)&&Number.isFinite(r.y))
  const within=usable.filter(r=>inside(bounds,[r.x,r.y]))
  const ids=new Set(within.map(r=>r.id))
  const networks=Object.fromEntries(Object.entries(data.networks||{}).map(([k,v])=>[k,{centrality:v.centrality,
    edges:v.edges.filter(x=>ids.has(x.s)&&ids.has(x.t))}]))
  return {
    kind:'atlas',name:data.meta.label,crs:data.terrain.crs,geographic:false,bounds,width,depth,
    grid:{values,nx,ny,min,max,bounds,width,depth},shade:image(data.terrain.hillshade),
    water:(data.terrain.water||[]).map(x=>({level:x.level,png:image(x.png)})).filter(x=>x.png),
    slices:data.slices||[],networks,paths:data.paths||{},unlocated:data.sites.length-usable.length,outside:usable.length-within.length,
    sites:within.map(r=>place({id:r.id,label:r.label,x:r.x,y:r.y,accuracy:null,p:r.p,basis:r.basis,source:'ArchaeoScape',
      finds:[{group:groups[4],name:'',interval:interval(r.valid_from,r.valid_to)}],notes:[],
      dates:(r.dates||[]).map(d=>({lab:d.lab,bp:d.bp,sigma:d.sigma,note:d.hpd95}))},bounds)),
    results:{evidence:data.evidence||[],inequality:data.inequality||[]},caveats:data.meta.caveats||[],
    terrainSource:'ArchaeoScape '+data.meta.version,
    sources:(data.provenance||[]).map(x=>({title:x.file,rights:'SHA-256 '+x.sha256}))
  }
}

// Apply the dating rule and return sites with one weight per time slice.
export function selectSites(model,{maxSpan=2500,visible=new Set(groups),basis=new Set(bases),vague=true,restricted=false}={}) {
  const sites=[]
  for(const s of model.sites){
    if(s.p?.length){
      if(visible.has(s.finds[0].group))sites.push({...s,group:s.finds[0].group,weights:s.p,used:s.finds})
      continue
    }
    if(!vague&&s.accuracy>=coarse)continue
    const dated=s.finds.filter(f=>f.interval&&relevant(f.interval,maxSpan)&&visible.has(f.group)&&
      (!f.basis||basis.has(f.basis))&&(restricted||!f.restricted))
    if(!dated.length)continue
    // Several finds can share a site. The best-dated one sets its weight.
    const weights=model.slices.map(slice=>Math.max(...dated.map(f=>aoristic(f.interval,slice))))
    // In a slice the symbol shows the basis of the record that sets the weight.
    const sliceBasis=model.slices.map((slice,i)=>dated.find(f=>aoristic(f.interval,slice)===weights[i])?.basis)
    // Unnamed register entries take their label from a record that is actually shown.
    const label=model.kind==='register'&&!s.named?[dated[0].type,s.ref].filter(Boolean).join(' · '):s.label
    sites.push({...s,label,group:groups.find(g=>dated.some(f=>f.group===g)),weights,used:dated,
      basis:bases.find(b=>dated.some(f=>f.basis===b)),sliceBasis,restricted:dated.some(f=>f.restricted),
      dates:s.dates.filter(d=>restricted||!d.restricted)})
  }
  return sites
}

// Expected number of finds (or of active sites in an atlas) in each slice.
export function temporalSum(model,sites,counts=()=>true) {
  return model.slices.map((slice,i)=>sites.reduce((sum,s)=>sum+
    (s.p?.length?s.weights[i]||0:s.used.reduce((n,f)=>n+(counts(f)?aoristic(f.interval,slice):0),0)),0))
}

// Weights are grouped into three classes that remain legible as tints.
export const classes={dates:[.05,.15],atlas:[.25,.75]}
export function weightClass(model,p) {
  const [low,high]=model.kind==='atlas'?classes.atlas:classes.dates
  return p>=high?2:p>=low?1:0
}

export function niceStep(span,count) {
  const raw=span/count,k=10**Math.floor(Math.log10(raw))
  return [1,2,5,10].find(n=>n*k>=raw)*k
}
