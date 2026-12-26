import {unitForms} from './unitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks,buildTank} from './tanks.js'
import {cannons,buildCannon} from './cannons.js'

export const forms={...unitForms,...tanks,...cannons}
/** The model of a unit, tank or cannon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(tanks,id)?buildTank(id):Object.hasOwn(cannons,id)?buildCannon(id):buildUnit(unitForms[id])
