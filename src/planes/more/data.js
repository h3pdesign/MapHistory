import {rows as carriers} from './carrierData.js'
import {rows as britishOdd} from './britishOddData.js'
import {rows as britishWar} from './britishWarData.js'
import {rows as builds} from './buildsData.js'
import {rows as germanGiants} from './germanGiantsData.js'
import {rows as germanWar} from './germanWarData.js'
import {rows as jets} from './jetsData.js'
import {rows as sovietBombers} from './sovietBombersData.js'
import {rows as sovietFighters} from './sovietFightersData.js'
import {rows as sovietGiants} from './sovietGiantsData.js'
import {rows as sovietJets} from './sovietJetsData.js'
import {rows as sovietLarge} from './sovietLargeData.js'
import {rows as wonders} from './wondersData.js'

/**
 * Facts of the aircraft whose models are in src/planes/more, in the shape of src/planeData.js: every figure comes from one of the pages in links, others are left out.
 * c: country. kind: one of the register, special for odd types and experimental builds. poster: number of the recognition poster of the U.S. Navy on
 * archive.org from which the model is measured, other: it shows another version. motor: a line of `planes` in src/motors.js.
 * a: marks of the themes it belongs to, the Second World War if left out.
 */
export const morePlanes=[...britishWar,...britishOdd,...germanWar,...germanGiants,...jets,...builds,...sovietFighters,...sovietBombers,...sovietGiants,...sovietJets,...sovietLarge,...wonders,...carriers]
