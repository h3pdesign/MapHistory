import {unitForms} from './unitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks,buildTank} from './tanks.js'
import {cannons,buildCannon} from './cannons.js'
import {guns,buildGun} from './guns.js'

export const forms={...unitForms,...tanks,...cannons,...guns}
/** The model of a unit, tank or cannon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(tanks,id)?buildTank(id):Object.hasOwn(cannons,id)?buildCannon(id):Object.hasOwn(guns,id)?buildGun(id):buildUnit(unitForms[id])
