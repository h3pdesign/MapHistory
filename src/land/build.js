import {unitForms} from './unitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks as firstTanks,buildTank} from './tanks.js'
import {moreTanks} from './moreTanks.js'
import {newTanks} from './newTanks.js'
import {earlyTanks} from './earlyTanks.js'
import {earlyTanks2} from './earlyTanks2.js'
import {cannons} from './cannons.js'
import {fineCannon} from './fineCannons.js'
import {guns} from './guns.js'
import {fineGun} from './fineGuns.js'
import {greatGuns,buildGreatGun} from './greatGuns.js'
import {engines} from './engines.js'
import {oldGuns} from './oldGuns.js'
import {heavyGuns} from './heavyGuns.js'

const tanks={...firstTanks,...moreTanks,...newTanks,...earlyTanks,...earlyTanks2}
const own={...greatGuns,...engines,...oldGuns,...heavyGuns}
export const forms={...unitForms,...tanks,...cannons,...guns,...own}
/** The model of a unit, tank or cannon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(tanks,id)?buildTank(id,tanks[id]):Object.hasOwn(cannons,id)?fineCannon(id):Object.hasOwn(guns,id)?fineGun(id):Object.hasOwn(own,id)?buildGreatGun(own[id]):buildUnit(unitForms[id])
