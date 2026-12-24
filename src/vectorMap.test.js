import test from 'node:test'
import assert from 'node:assert/strict'
import {geoOrthographic,geoNaturalEarth1,geoNaturalEarth1Raw,geoProjection} from 'd3-geo'
import {screenPoint} from './vectorMap.js'

test('Points of the drawn maps match the projections of the atlas',()=>{
  const tilt=.6
  const views=[
    [geoOrthographic().scale(900).translate([500,300]).rotate([-15,-41]),{globe:true,lon:15,lat:41}],
    [geoNaturalEarth1().scale(700).translate([500,300]).rotate([-22,0]).center([0,38]),{globe:false,lon:22,lat:38}],
    [geoProjection((x,y)=>{const p=geoNaturalEarth1Raw(x,y);return [p[0],p[1]*Math.cos(tilt)]}).scale(700).translate([500,300]).rotate([-22,0]).center([0,38]),{globe:false,lon:22,lat:38,tilt}],
    [geoNaturalEarth1().scale(700).translate([500,300]).rotate([-175,0]).center([0,38]),{globe:false,lon:175,lat:38}]
  ]
  for(const [projection,view] of views)for(const place of [[12.48,41.89],[-2.99,53.4],[36.3,33.5],[32.9,24.1]]){
    const [x,y]=projection(place),at=screenPoint(place,{projection,...view})
    assert.ok(Math.hypot(at[0]-x,at[1]-y)<.02,`${place}: ${at} instead of ${x},${y}`)
  }
})
