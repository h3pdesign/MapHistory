import {carriers} from './carrier.js'
import {britishOdd} from './britishOdd.js'
import {britishWar} from './britishWar.js'
import {builds} from './builds.js'
import {germanGiants} from './germanGiants.js'
import {germanWar} from './germanWar.js'
import {jets} from './jets.js'
import {sovietBombers} from './sovietBombers.js'
import {sovietFighters} from './sovietFighters.js'
import {sovietGiants} from './sovietGiants.js'
import {sovietJets} from './sovietJets.js'
import {sovietLarge} from './sovietLarge.js'
import {wonders} from './wonders.js'

/** British, German and Soviet aircraft since 1930 that stand only in the register, in the shape of the other forms of src/planes. */
export const moreForms={...britishWar,...britishOdd,...germanWar,...germanGiants,...jets,...builds,...sovietFighters,...sovietBombers,...sovietGiants,...sovietJets,...sovietLarge,...wonders,...carriers}
