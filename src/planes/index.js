import {airliners} from './airliners.js'
import {american} from './american.js'
import {british} from './british.js'
import {flyingBoats} from './flyingBoats.js'
import {germanFighters} from './germanFighters.js'
import {germanBombers,germanLiners} from './germanLarge.js'

// Aircraft from 1930 on in fine detail, in metres and in the shape of src/navalPlaneForms.js, with the parts of src/navalPlaneParts.js.
// docs/ships.md names the drawing from which each is measured.
export const warPlanes={...british,...american,...germanFighters,...germanBombers}
export const liners={...airliners,...germanLiners,...flyingBoats}
