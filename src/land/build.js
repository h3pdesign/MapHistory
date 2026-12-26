import {unitForms} from './unitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks,buildTank} from './tanks.js'
import {cannons,buildCannon} from './cannons.js'
import {guns,buildGun} from './guns.js'
import {greatGuns,buildGreatGun} from './greatGuns.js'

export const forms={...unitForms,...tanks,...cannons,...guns,...greatGuns}
/** The model of a unit, tank or cannon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(tanks,id)?buildTank(id):Object.hasOwn(cannons,id)?buildCannon(id):Object.hasOwn(guns,id)?buildGun(id):Object.hasOwn(greatGuns,id)?buildGreatGun(id):buildUnit(unitForms[id])
