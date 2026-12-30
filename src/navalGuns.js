import {battery} from './shipCannon.js'
import {gunBand} from './shipGuns.js'
import {steelGuns,isSteel} from './steelShip.js'
import {isOared} from './oaredShip.js'
import {bare} from './navalRegister.js'
export {navalRegister} from './navalRegister.js'

/** The radius of a drawn barrel can exaggerate its size. Prefer the listed main battery and nearby documented secondary calibres, in metres. */
export function navalCalibres(weapons=[],largest){
  const sizes=weapons.map(gunBand).filter(g=>g?.scale==='steel').map(g=>g.value/100).sort((a,b)=>b-a)
  return cal=>{
    if(cal===largest&&sizes.length)return sizes[0]
    const near=sizes.reduce((a,b)=>Math.abs(cal-a)<Math.abs(cal-b)?a:b,Infinity)
    return Math.abs(near-cal)<cal*.25?near:cal
  }
}

// Some early ironclads still list a shot weight instead of a bore.
export const byWeight=weapons=>weapons?.some(w=>gunBand(w)?.scale==='shot')&&!weapons.some(w=>gunBand(w)?.scale==='steel')

/** gun takes a position in the battery, from 0 on the lowest deck to 1 at the top. */
export function fleetBatteries({id,units,records,sea},year,register){
  const names=register?.battles[id]
  return sea.ships.map(({kind},i)=>{
    const name=units[i][2],weapons=names&&register.weapons[names[bare(name)]]
    if(isSteel(kind)&&!byWeight(weapons)){
      const guns=steelGuns(kind),largest=Math.max(0,...guns.map(g=>g.cal)),bore=navalCalibres(weapons,largest)
      // The battle model also marks torpedo tubes. Match actual gun mounts by their positions.
      return {cal:bore(largest),at:point=>{
        const gun=guns.find(g=>g.x===point.x&&g.z===point.z)
        return gun?bore(gun.cal):0
      }}
    }
    const number=records?.[name]?.[2],count=!sea.men&&typeof number==='number'&&number>0?number:Number(kind)||undefined
    const gun=battery({weapons,count,year,oared:isOared(kind)})
    return {gun,cal:.053*Math.cbrt(gun(0).pounds)}
  })
}
