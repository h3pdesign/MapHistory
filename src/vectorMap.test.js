import test from 'node:test'
import assert from 'node:assert/strict'
import {geoOrthographic,geoNaturalEarth1,geoNaturalEarth1Raw,geoProjection} from 'd3-geo'
import {begin,centreFor,course,pointAt,screenPoint,slim} from './vectorMap.js'

test('Points of the drawn maps match the projections of the atlas',()=>{
  const tilt=.6
  const views=[
    [geoOrthographic().scale(900).translate([500,300]).rotate([-15,-41]),{globe:true,lon:15,lat:41}],
    [geoNaturalEarth1().scale(700).translate([500,300]).rotate([-22,0]).center([0,38]),{globe:false,lon:22,lat:38}],
    [geoProjection((x,y)=>{const p=geoNaturalEarth1Raw(x,y);return [p[0],p[1]*Math.cos(tilt)]}).scale(700).translate([500,300]).rotate([-22,0]).center([0,38]),{globe:false,lon:22,lat:38,tilt}],
    [geoNaturalEarth1().scale(700).translate([500,300]).rotate([-175,0]).center([0,38]),{globe:false,lon:175,lat:38}]
  ]
  views.push([geoNaturalEarth1().scale(700).translate([500,300]).rotate([165,0]).center([0,38]),{globe:false,lon:-165,lat:38}])
  for(const turned of [0,35,-120])for(const [projection,view] of views)for(const place of [[12.48,41.89],[-2.99,53.4],[36.3,33.5],[32.9,24.1]]){
    const [x,y]=projection.angle(-turned)(place),at=screenPoint(place,{projection,turned,...view})
    assert.ok(Math.hypot(at[0]-x,at[1]-y)<.02,`${place}: ${at} instead of ${x},${y}`)
  }
})
test('A place stays under the fingers while the map is pinched',()=>{
  for(const globe of [true,false])for(const [lon,lat] of [[15,41],[-175,-24],[178,40]])for(const tilt of globe?[0]:[0,.6])for(const turned of [0,50,170]){
    const before={globe,lon,lat,tilt,turned,scale:400},held=pointAt(before,90,-70)
    const same=centreFor(before,held,90,-70)
    assert.ok(Math.hypot(same[0]-lon,same[1]-lat)<1e-6,`${same} instead of ${lon},${lat}`)
    const scale=1500,[east,north]=centreFor({...before,scale},held,40,110)
    const raw=(x,y)=>{const p=geoNaturalEarth1Raw(x,y);return [p[0],p[1]*Math.cos(tilt)]}
    const projection=globe?geoOrthographic().rotate([-east,-north]):geoProjection(raw).rotate([-east,0]).center([0,north])
    const [x,y]=projection.angle(-turned).scale(scale).translate([0,0])(held)
    assert.ok(Math.hypot(x-40,y-110)<.05,`${globe} ${lon},${lat}: ${x},${y}`)
  }
  // Off the globe and beyond the edge of the flat map the numbers stay usable.
  for(const globe of [true,false])for(const y of [-900,900]){
    const view={globe,lon:0,lat:20,scale:100}
    for(const v of [...pointAt(view,900,y),...centreFor(view,[10,60],900,y)])assert.ok(Number.isFinite(v))
  }
})
test('Shapes on both sides of the date line are drawn beside each other',()=>{
  const projection=geoNaturalEarth1().scale(700).translate([500,300]).rotate([175,0]).center([0,60]),drawn=[]
  const {seen,line}=begin({moveTo:(x,y)=>drawn.push([x,y]),lineTo:(x,y)=>drawn.push([x,y])},{projection,globe:false,lon:-175,lat:60,w:1000,h:600})
  for(const pairs of [[[170,60],[175,62]],[[-170,60],[-165,62]]]){
    const shape=course(pairs)
    drawn.length=0
    assert.ok(seen(shape))
    line(shape)
    pairs.forEach((pair,i)=>{
      const [x,y]=projection(pair)
      assert.ok(Math.hypot(drawn[i][0]-x,drawn[i][1]-y)<.05,`${pair}: ${drawn[i]} instead of ${x},${y}`)
    })
  }
})
test('An outline around the view still encloses all of it',()=>{
  const projection=geoNaturalEarth1().scale(20000).translate([500,300]).rotate([-31,0]).center([0,30]),corners=[[28,33],[34,33],[34,27],[28,27]],pairs=[]
  corners.forEach(([x,y],i)=>{
    const [a,b]=corners[(i+1)%4]
    for(let s=0;s<30;s++)pairs.push([x+(a-x)*s/30,y+(b-y)*s/30])
  })
  for(const shift of [0,7,23,52,95])for(const solid of ['ring','line']){
    const drawn=[],add=(x,y)=>drawn.push([x,y])
    const tools=begin({moveTo:add,lineTo:add,closePath(){}},{projection,globe:false,lon:31,lat:30,w:1000,h:600})
    const turned=[...pairs.slice(shift),...pairs.slice(0,shift+1)]
    tools[solid](course(turned),true)
    assert.ok(drawn.length<40)
    for(const [x,y] of [[0,0],[1000,0],[1000,600],[0,600]]){
      let inside=false
      drawn.forEach(([a,b],i)=>{const [c,d]=drawn.at(i-1);if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside})
      assert.ok(inside,`${solid} from ${shift}: corner ${x},${y} is cut off`)
    }
  }
})
test('Routes are hairlines on the whole globe and grow steadily while zooming in',()=>{
  const wide=size=>3*slim(size,3),sizes=[2,4,8,20,60,128,1000]
  assert.ok(wide(4)<.9)
  assert.ok(sizes.every((size,i)=>!i||wide(size)>=wide(sizes[i-1])))
  assert.equal(wide(1000),3)
  // Fine lines stay visible.
  assert.equal(1.2*slim(3,1.2),.5)
  assert.equal(slim(3,.4),1)
})
