import {paris3d as early} from './paris3d.js'
import {parisLater3d as late} from './parisLater3d.js'

// Paris in 3D has two ages with a town of their own: 1610 to 1789, and 1889 to today. The years between have no view.
export const paris3d={...early,span:[early.span[0],late.span[1]],periods:[...early.periods,...late.periods],ages:[early,late]}
