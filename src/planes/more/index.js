import {britishOdd} from './britishOdd.js'
import {britishWar} from './britishWar.js'
import {builds} from './builds.js'
import {germanGiants} from './germanGiants.js'
import {germanWar} from './germanWar.js'
import {jets} from './jets.js'
import {wonders} from './wonders.js'

/** British and German aircraft of the years 1930 to 1945 that stand only in the register, in the shape of the other forms of src/planes. */
export const moreForms={...britishWar,...britishOdd,...germanWar,...germanGiants,...jets,...builds,...wonders}
