import {openCity,cityFile} from '../src/cityView.js'
import {setTable} from './castleTable/table.js'

// Sets a piece of a city in 3D on a table for the museum of cities, on the same frame as the castles. Only scripts/city-pictures.mjs uses this.
const rad=Math.PI/180
/** The piece of the city: [longitude, latitude, half its width in metres, bearing from which it is seen]. A city, or an age of it, may name its own as `table`, otherwise it is the middle of the city, seen as in its second sight. */
export const pieceOf=city=>city.table||[...city.heart,480,(city.sights[1]?.[4]??20)+180]
/** Builds the city of a year in host and gives a function that draws it on its table, wide by high pixels large, and the canvas it draws on. */
export async function cityTable(host,id,year,wide,high){
  const whole=await cityFile(id),city=(whole.ages||[whole]).findLast(a=>a.span[0]<=year),[lon,lat,half,from]=pieceOf(city)
  // The piece is looked at from straight above and near enough for all houses to come with their windows and edges.
  const over=[[['Table','Tisch'],lon,lat,half*1.55,0,,.02]]
  let view
  await new Promise(ready=>{view=openCity({host,id,city:{...city,sights:over},year,from:null,setYear(){},turned(){},ready})})
  // The nearest squares of houses come first, one group with each picture.
  await new Promise(done=>setTimeout(done,2500))
  const {scene,camera,renderer,place,ground,water,solid,dome,aside,woods,aim,shade}=view.parts(),[x,z]=place(lon,lat)
  scene.onBeforeRender=()=>woods.update(camera,high)
  const stage={castle:{table:[x,z,half,from]},parts:()=>({scene,camera,renderer,ground,solid,dome,water}),paint:()=>renderer.render(scene,camera),
    setSun([bearing,height]){const a=bearing*rad,h=height*rad;aim.set(Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h));shade(true)}}
  renderer.localClippingEnabled=true
  const draw=setTable(stage,wide,high)
  for(const thing of aside)thing.visible=false
  // Wood and brass come from the museum of castles, whose light is brighter and has no second sun.
  const stand=new Set
  scene.traverse(m=>{if(m.material?.isMeshStandardMaterial)stand.add(m.material)})
  for(const m of stand){m.color.multiplyScalar(1.7);m.metalness=.1;m.roughness=1}
  return {canvas:renderer.domElement,draw,dispose:()=>view.remove()}
}
