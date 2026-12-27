import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {cropped,lanes,overlaps,room,twins} from './campaignMap.js'
import {smooth} from './curve.js'
test('smooth routes pass through every place without large detours',()=>{
  const places=[2.35,48.86,8.4,49,10,48.4,16.4,48.2,16.76,49.13],line=smooth(places)
  const has=(line,x,y)=>line.some((v,i)=>i%2===0&&v===x&&line[i+1]===y)
  for(let i=0;i<10;i+=2)assert.ok(has(line,places[i],places[i+1]))
  assert.ok(line.every((v,i)=>i%2?v>47&&v<50:v>2&&v<17.5))
  assert.ok(overlaps([1808,1814],[1812,1812])&&!overlaps([-49,-45],[1,10]))
})
test('routes bend at every corner, also where they turn back',()=>{
  for(const places of [[0,0,5,0,5,5],[0,0,5,0,0,.2],[0,0,5,0,0,0],[0,50,8,50,8.1,50,16,45],[0,0,5,0,5,0,9,3]]){
    const line=smooth(places)
    for(let i=2;i<line.length-2;i+=2){
      const wide=Math.cos(line[i+1]*Math.PI/180),[ax,ay,bx,by]=[line[i]-line[i-2],line[i+1]-line[i-1],line[i+2]-line[i],line[i+3]-line[i+1]]
      const turn=Math.abs(Math.atan2(wide*(ax*by-ay*bx),ax*bx*wide*wide+ay*by))*180/Math.PI
      assert.ok(turn<30,places+' turns '+turn)
    }
  }
  assert.deepEqual(smooth([1,2,3,4]),[1,2,3,4])
  // A smaller bend stays closer to the straight line.
  const far=bend=>Math.max(...smooth([0,0,5,0,5,5],bend).filter((_,i)=>i%2===0))
  assert.ok(far(.12)<far(.2)&&far(.2)<5.5)
})
test('routes on the same road get lanes of their own',()=>{
  const road=[1,1,2,2,3,3]
  assert.deepEqual(lanes([road,[3,3,2,2],[8,8,9,9],[0,0,1,1,2,2]]),[0,1,0,1])
})
test('a voyage in two campaigns is drawn once',()=>{
  const voyage=(years=[1716,1716])=>({side:'D',kind:'s',years,names:['a','b'],dates:['c','d'],points:[1,1,2,2]})
  const war=[voyage()],life=[voyage([1719,1719]),voyage()],shared=[voyage()]
  twins([{shared:true,routes:shared},{routes:war},{routes:life}])
  assert.deepEqual([...shared,...war,...life].map(r=>Boolean(r.twin)),[false,false,false,true])
})
test('main routes show from afar and crowded ones wait for a closer view',()=>{
  const route=(kind,...points)=>({kind,points}),line=[10,50,11,50,12,50,13,50,14,50]
  const main=route('a',...line,15,50),second=route('a',...line),back=route('r',...line,15,50,16,50),front=route('f',...line)
  const other=route('a',...line),far=route('a',-60,10,-61,10)
  const need=room([[back,second,main,front],[other,far]])
  assert.equal(need.get(main),0)
  assert.equal(need.get(other),0)
  assert.equal(need.get(front),0)
  assert.equal(need.get(far),0)
  assert.ok(need.get(second)>0&&need.get(back)>need.get(second))
})
test('campaigns have dated bilingual routes',async()=>{
  const folder=new URL('../public/campaigns/',import.meta.url)
  for(const file of await readdir(folder)){
    const {sides,campaigns}=JSON.parse(await readFile(new URL(file,folder)))
    assert.ok(campaigns.length,file)
    for(const {years,view,name,routes} of campaigns){
      assert.ok(years[0]<=years[1]&&view.length===3&&name.every(Boolean)&&routes.length,file+' '+name[0])
      for(const [side,kind,span,...rest] of routes){
        const points=rest.pop()
        assert.ok(sides[side]&&'arsljdf'.includes(kind)&&overlaps(span,years)&&rest.length===4&&rest.every(Boolean),name[0])
        assert.ok(points.length>=4&&points.length%2===0,name[0])
      }
    }
  }
})

test('long sea routes were led around land',async()=>{
  const {campaigns}=JSON.parse(await readFile(new URL('../public/campaigns/russia.json',import.meta.url)))
  const route=campaigns.flatMap(c=>c.routes).find(r=>r[1]==='s'&&r[3]==='Krusenstern around the world')
  // 19 stops, and the points between them that lead around Europe, South America and Japan.
  assert.ok(route.at(-1).length/2>40)
})
test('without routes a map keeps only its front lines and their taps',async()=>{
  const {campaignMap}=await import('./campaignMap.js'),{geoNaturalEarth1}=await import('d3-geo'),fetched=globalThis.fetch
  const line=[0,0,10000,5000]
  globalThis.fetch=async()=>({ok:true,json:async()=>({sides:[['#a00','Side','Seite']],campaigns:[{id:'c',name:['C','C'],years:[1914,1914],
    routes:[[0,'a',[1914,1914],'Advance','Vormarsch','1914','1914',line],[0,'f',[1914,1914],'Front','Front','1914','1914',line]]}]})})
  try{
    const map=campaignMap(()=>{},'any'),ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>({width:20}),set:(o,k,v)=>{o[k]=v;return true}})
    await map.load()
    const drawn=noRoutes=>{
      const view={projection:geoNaturalEarth1().scale(400).translate([400,300]),globe:false,lon:5,lat:2,w:800,h:600,alpha:1,years:[1914,1914],noRoutes,marks:[]}
      map.base(ctx,view);map.places(ctx,view,[])
      return [...new Set(view.marks.map(m=>m.about.names[0]))]
    }
    assert.deepEqual(drawn(false),['Advance','Front'])
    assert.deepEqual(drawn(true),['Front'])
    assert.deepEqual(drawn(false),['Advance','Front'])
  }finally{globalThis.fetch=fetched}
})

test('of a route only the part near the map is drawn, with its dashes in place',()=>{
  const trace=[[-900,50],[-500,50],[50,50],[80,50],[700,50],[900,50]]
  assert.deepEqual(cropped(trace,100,100),[[[-500,50],[50,50],[80,50],[700,50]],400])
  assert.deepEqual(cropped([[-900,50],[-500,50]],100,100)[0],[])
  assert.deepEqual(cropped([[-900,50],[900,50]],100,100),[[[-900,50],[900,50]],0])
})
