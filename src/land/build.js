import {unitForms} from './unitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks as firstTanks,buildTank} from './tanks.js'
import {moreTanks} from './moreTanks.js'
import {newTanks} from './newTanks.js'
import {cannons,buildCannon} from './cannons.js'
import {guns,buildGun} from './guns.js'
import {greatGuns,buildGreatGun} from './greatGuns.js'
import {engines} from './engines.js'
import {oldGuns} from './oldGuns.js'
import {heavyGuns} from './heavyGuns.js'

const tanks={...firstTanks,...moreTanks,...newTanks}
const own={...greatGuns,...engines,...oldGuns,...heavyGuns}
export const forms={...unitForms,...tanks,...cannons,...guns,...own}
/** The model of a unit, tank or cannon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(tanks,id)?buildTank(id,tanks[id]):Object.hasOwn(cannons,id)?buildCannon(id):Object.hasOwn(guns,id)?buildGun(id):Object.hasOwn(own,id)?buildGreatGun(own[id]):buildUnit(unitForms[id])
