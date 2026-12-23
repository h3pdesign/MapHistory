import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {readDEM} from './geo.js'
import {aoristic,SLICES,PERIOD,relevant,group,parseCSV,toCSV,lonLat,fromRegister,fromCatalogue,readAtlas,fromAtlas,selectSites,temporalSum,basisOf,bases} from './researchData.js'

const asset=name=>readFile(new URL('../public/'+name,import.meta.url))
const near=(a,b,d=1e-9)=>assert.ok(Math.abs(a-b)<=d,a+' ≠ '+b)

test('Aoristic weights cover an interval exactly once',()=>{
  assert.deepEqual(SLICES[0],[-4000,-3901])
  assert.equal(SLICES.at(-1)[1],PERIOD[1])
  near(SLICES.reduce((n,s)=>n+aoristic([-3950,-2801],s),0),1)
  near(aoristic([-2,2],[-2,-1]),.5) // no year zero
  assert.equal(aoristic([-1700,-501],PERIOD),0)
  assert.ok(relevant([-3950,-1701],2500))
  assert.ok(!relevant([-250000,1066],2500))
  assert.ok(!relevant([-1700,-1101],2500))
})
test('CSV keeps quoted text and neutralises formulas',()=>{
  assert.deepEqual(parseCSV('\uFEFFa,b\r\n"x, ""y""","1\n2"\r\n\r\n'),[{a:'x, "y"',b:'1\n2'}])
  assert.equal(toCSV([{a:'=1+1',b:-5,c:'x,y'}]),'a,b,c\r\n\'=1+1,-5,"x,y"\r\n')
})
test('National grids convert to WGS 84',()=>{
  // Ordnance Survey worked example; Stockholm in SWEREF99 TM.
  const [x,y]=lonLat(651409.903,313177.270,27700)
  near(x,1.716,.001);near(y,52.658,.001)
  const [a,b]=lonLat(674032,6580822,3006)
  near(a,18.06,.02);near(b,59.33,.02)
  assert.throws(()=>lonLat(1,1,2154),/EPSG 2154/)
})
test('The Danish register yields real, dated sites',async()=>{
  const records=JSON.parse(await asset('sites.json'))
  const file=await asset('aarhus.tif')
  const dem=await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
  const model=fromRegister(records,{name:'Aarhus'},dem)
  const sites=selectSites(model)
  assert.equal(sites.length,323)
  assert.equal(sites.reduce((n,s)=>n+s.used.length,0),414)
  assert.ok(sites.every(s=>s.u>=0&&s.u<=1&&s.v>=0&&s.v<=1&&s.weights.length===SLICES.length))
  assert.ok(selectSites(model,{maxSpan:500}).length<sites.length)
  assert.ok(temporalSum(model,sites).every(n=>n>0))
  assert.equal(group('Begravelse','Rundhøj'),'Burial')
})
const catalogue=()=>({
  sources:[{source_id:'S',citation:'Register',rights:'CC0',access_class:'open',retrieved_date:'2026-12-20'}],
  sites:[
    {site_id:'A',label:'A',site_type:'passage_grave',source_id:'S',x:'10.1',y:'56.1',epsg:'4326',accuracy_m:'50',location_status:'known',valid_from:'-3300',valid_to:'-2801'},
    {site_id:'B',label:'B',site_type:'settlement',source_id:'S',x:'10.2',y:'56.2',epsg:'4326',accuracy_m:'',location_status:'approximate',valid_from:'',valid_to:''},
    {site_id:'C',label:'C',site_type:'grave',source_id:'S',x:'',y:'',epsg:'',accuracy_m:'',location_status:'withheld',valid_from:'',valid_to:''}],
  contexts:[{context_id:'B1',site_id:'B',context_type:'settlement',phase_event:'pit',valid_from:'-3000',valid_to:'-2901'}],
  relationships:[{source_site_id:'A',target_site_id:'B',layer:'exchange',evidence_class:'direct_material',valid_from:'-3000',valid_to:'-2901'}]
})
test('A catalogue maps located sites and counts the rest',()=>{
  const model=fromCatalogue(catalogue(),null,'Test')
  assert.equal(model.sites.length,2)
  assert.equal(model.unlocated,1)
  assert.equal(model.grid,null)
  assert.deepEqual(selectSites(model).map(s=>s.group),['Burial','Settlement'])
  assert.equal(model.networks.exchange.edges[0].p.reduce((a,b)=>a+b),1)
})
test('Dating basis, restricted sources and vague locations stay distinguishable',()=>{
  assert.equal(basisOf('14C, 95,4 %, IntCal20'),'Radiocarbon')
  assert.equal(basisOf('typologischer Rahmen (nicht gemessen)'),'Typological frame')
  assert.equal(basisOf('Keramikstil'),'Other dating evidence')
  assert.equal(basisOf(''),null)
  assert.equal(group('monument passage_grave'),'Burial')
  assert.equal(group('monument stone_circle'),'Ritual')
  assert.equal(group('monument megalithic_structure'),'Other or unspecified')
  assert.equal(group('stray_find'),'Stray finds')
  assert.equal(group('stone_cist'),'Burial')
  const tables=catalogue()
  tables.sources.push({source_id:'R',citation:'Paper',rights:'',access_class:'restricted_research'})
  tables.contexts=[
    {context_id:'A1',site_id:'A',context_type:'monument',phase_event:'',valid_from:'-3700',valid_to:'-2800',dating_basis:'typologischer Rahmen',source_id:'S'},
    {context_id:'A2',site_id:'A',context_type:'grave',phase_event:'',valid_from:'-2500',valid_to:'-2000',dating_basis:'14C',source_id:'R'},
    {context_id:'B1',site_id:'B',context_type:'grave',phase_event:'',valid_from:'',valid_to:'',dating_basis:'',source_id:'R'}]
  tables.c14=[{context_id:'A2',lab_code:'X',age_bp:'3900',sigma_bp:'30',source_id:'R'}]
  Object.assign(tables.sites[1],{valid_from:'-2500',valid_to:'-2000',accuracy_m:'25000'})
  const model=fromCatalogue(tables,null,'Test')
  const [open,...none]=selectSites(model)
  assert.equal(none.length,0) // the span of B comes from a restricted context
  assert.deepEqual([open.basis,open.used.length,open.dates.length],['Typological frame',1,0])
  const all=selectSites(model,{restricted:true})
  assert.deepEqual(all.map(s=>[s.basis,s.restricted,s.dates.length]),[['Radiocarbon',true,1],[undefined,true,0]])
  // A radiocarbon date does not vouch for slices that rest on the assumed range.
  assert.deepEqual([-3300,-2300].map(y=>all[0].sliceBasis[SLICES.findIndex(x=>x[0]===y)]),['Typological frame','Radiocarbon'])
  assert.equal(selectSites(model,{restricted:true,vague:false}).length,1)
  assert.equal(selectSites(model,{basis:new Set([bases[0]])}).length,0)
  near(temporalSum(model,all,f=>f.basis===bases[2]).reduce((a,b)=>a+b),1)
})
test('Synthetic data are refused',()=>{
  const tables=catalogue()
  tables.sources[0].access_class='synthetic'
  assert.throws(()=>fromCatalogue(tables,null,''),/synthetic/)
  const terrain={bounds:[0,0,200,200],crs:'EPSG:25832',grid_m:[100,100],grid:{w:2,h:2,step_m:100,z:[0,10,0,10]}}
  const atlas={meta:{label:'A',data_status:'RESEARCH_LOCAL',version:'1.1.0'},terrain,slices:[[-3000,-2901]],sites:[{id:'a',label:'a',x:50,y:50,p:[.4],valid_from:'-3000',valid_to:'-2901'},{id:'b',label:'b',x:null,y:null}]}
  const html=data=>'<script id="atlas-data" type="application/json">'+JSON.stringify(data)+'</script>'
  const model=fromAtlas(readAtlas(html(atlas)))
  assert.equal(model.unlocated,1)
  assert.deepEqual([model.grid.min,model.grid.max],[0,10])
  near(model.sites[0].v,.75)
  assert.deepEqual(temporalSum(model,selectSites(model)),[.4])
  atlas.meta.data_status='SYNTHETIC_TEST_ONLY'
  assert.throws(()=>fromAtlas(readAtlas(html(atlas))),/synthetic/)
})
test('Bundled study regions are open, dated and inside their terrain',async()=>{
  for(const id of ['ALT','SJA','WES','ORK','FAL','WDE','RUG']){
    const tables=JSON.parse(await asset(`research/${id}.json`))
    assert.ok(tables.sources.every(s=>s.access_class==='open'&&s.rights),id)
    const file=await asset(`research/${id}.tif`)
    const model=fromCatalogue(tables,await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)),id,'credit')
    assert.equal(model.outside+model.unlocated,0,id)
    assert.ok(model.sources.some(s=>s.rights==='credit'),id)
    const sites=selectSites(model)
    assert.ok(sites.length>40&&sites.every(s=>s.basis&&!s.restricted),id)
  }
  const database=await asset('research/regions.gpkg')
  assert.equal(database.toString('latin1',68,72),'GPKG')
})
