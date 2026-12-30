import {unitForms as firstUnits} from './unitForms.js'
import {battleUnitForms} from './battleUnitForms.js'
import {buildUnit} from './soldiers.js'
import {tanks as firstTanks,buildTank} from './tanks.js'
import {moreTanks} from './moreTanks.js'
import {newTanks} from './newTanks.js'
import {earlyTanks} from './earlyTanks.js'
import {earlyTanks2} from './earlyTanks2.js'
import {sdkfz} from './sdkfz.js'
import {warTanks} from './warTanks.js'
import {sovietTanks} from './sovietTanks.js'
import {americanTanks} from './americanTanks.js'
import {britishTanks} from './britishTanks.js'
import {europeanTanks} from './europeanTanks.js'
import {japaneseTanks} from './japaneseTanks.js'
import {wonderTanks} from './wonderTanks.js'
import {wonderGuns} from './wonderForms.js'
import {cannons} from './cannons.js'
import {fineCannon} from './fineCannons.js'
import {guns} from './guns.js'
import {fineGun} from './fineGuns.js'
import {greatGuns,buildGreatGun} from './greatGuns.js'
import {engines} from './engines.js'
import {trebuchets} from './trebuchets.js'
import {oldGuns} from './oldGuns.js'
import {heavyGuns} from './heavyGuns.js'
import {buildOrdnance,ordnanceForms} from './ordnanceForms.js'

export const unitForms={...firstUnits,...battleUnitForms}
const tanks={...firstTanks,...moreTanks,...newTanks,...earlyTanks,...earlyTanks2,...sdkfz,...warTanks,...sovietTanks,...americanTanks,...britishTanks,...europeanTanks,...japaneseTanks,...wonderTanks}
const own={...greatGuns,...engines,...trebuchets,...oldGuns,...heavyGuns,...wonderGuns}
export const forms={...unitForms,...tanks,...cannons,...guns,...own,...ordnanceForms}
/** The model of a unit, tank, cannon or weapon of src/land/data.js, for src/planeStage.js. */
export const buildLand=id=>Object.hasOwn(ordnanceForms,id)?buildOrdnance(id):Object.hasOwn(tanks,id)?buildTank(id,tanks[id]):Object.hasOwn(cannons,id)?fineCannon(id):Object.hasOwn(guns,id)?fineGun(id):Object.hasOwn(own,id)?buildGreatGun(own[id]):buildUnit(unitForms[id])
