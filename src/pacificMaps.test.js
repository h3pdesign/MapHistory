import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups as hawaii} from './hawaiiMap.js'
import {groups as tahiti} from './tahitiMap.js'
const read=async id=>JSON.parse(await readFile(new URL(`../public/${id}/map.json`,import.meta.url)))
for(const [id,groups,[w,s,e,n],least] of [['hawaii',hawaii,[-160.6,18.8,-154.7,22.35],350],['tahiti',tahiti,[-152.4,-18,-149,-16.1],100]]){
  const map=await read(id)
  test(`every site of ${id} has a kind, a level, a source and a place on the islands`,()=>{
    assert.ok(map.sites.length>=least)
    for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
    for(const [kind,level,first,last,dates,lon,lat,names,texts,source] of map.sites){
      assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
      assert.ok(lon>w&&lon<e&&lat>s&&lat<n,names[0])
      assert.ok(texts?texts.length===2&&texts.every(t=>t&&!t.includes('|')):true,names[0])
      assert.ok(typeof source==='string'?/^Q\d+$/.test(source):source.length&&source.every(url=>url.startsWith('https://')||url.startsWith('http://')),names[0])
      for(const [sort,year,until] of dates)assert.ok('udo'.includes(sort)&&(sort==='d'?until===9:until>=year),names[0])
    }
    assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
  })
  test(`coast, reefs, lava and fishponds of ${id} lie in its area`,()=>{
    for(const ring of [...map.coast,...map.reefs,...map.ponds||[],...(map.lava||[]).flatMap(([,rings])=>rings)]){
      let x=0,y=0
      for(let i=0;i<ring.length;i+=2){
        x+=ring[i];y+=ring[i+1]
        assert.ok(x/1e5>w-.1&&x/1e5<e+.1&&y/1e5>s-.1&&y/1e5<n+.1)
      }
    }
  })
}

test('sea routes and voyages stay off the islands of Hawaii and Tahiti',async()=>{
  const {readdir}=await import('node:fs/promises'),{SEA,smooth}=await import('./curve.js')
  const read=async name=>JSON.parse(await readFile(new URL('../public/'+name,import.meta.url)))
  const islands=[]
  for(const id of ['hawaii','tahiti'])for(const ring of (await read(id+'/map.json')).coast){
    let x=0,y=0
    const points=[]
    for(let i=0;i<ring.length;i+=2)points.push([(x+=ring[i])/1e5,(y+=ring[i+1])/1e5])
    const lon=points.map(p=>p[0]),lat=points.map(p=>p[1])
    islands.push({points,box:[Math.min(...lon),Math.min(...lat),Math.max(...lon),Math.max(...lat)]})
  }
  const ashore=(x,y)=>islands.some(({points,box})=>{
    if(x<box[0]||y<box[1]||x>box[2]||y>box[3])return false
    let within=false
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j]
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)within=!within
    }
    return within
  })
  // Kilometres on land, away from the places where a voyage lands.
  const check=(name,line,stops=[])=>{
    let dry=0
    for(let i=2;i<line.length;i+=2){
      const wide=((line[i]-line[i-2]+540)%360+360)%360-180,high=line[i+1]-line[i-1],x=((line[i-2]+540)%360+360)%360-180,y=line[i-1]
      if(Math.max(x,x+wide)<-161||Math.min(x,x+wide)>-148.5||Math.max(y,y+high)<-18.2||Math.min(y,y+high)>22.5)continue
      const steps=Math.ceil(Math.hypot(wide,high)/.004)
      for(let k=0;k<steps;k++){
        const lon=x+wide*k/steps,lat=y+high*k/steps
        if(ashore(lon,lat)&&!stops.some(([a,b])=>Math.hypot(a-lon,b-lat)<.05))dry+=Math.hypot(wide*Math.cos(y*Math.PI/180),high)/steps*111
      }
    }
    assert.ok(dry<1,`${name}: ${dry.toFixed(1)} km on land`)
  }
  for(const file of await readdir(new URL('../public/campaigns/',import.meta.url))){
    const {unit=1000,campaigns=[]}=await read('campaigns/'+file)
    for(const campaign of campaigns)for(const route of campaign.routes||[])if(route[1]==='s'){
      let x=0,y=0
      const line=route.at(-1).map((v,i)=>i%2?(y+=v)/(campaign.unit||unit):(x+=v)/(campaign.unit||unit))
      check(`${file} ${route[3]}`,smooth(line,SEA))
    }
  }
  for(const file of (await readdir(new URL('../public/expeditions/',import.meta.url))).filter(f=>/^routes-\d/.test(f)))
    for(const [id,{path,modes,stops}] of Object.entries(await read('expeditions/'+file)))
      if(modes.every(m=>m.mode!=='air'&&m.mode!=='land'))for(const part of path)check(id,part.flat(),stops)
})
