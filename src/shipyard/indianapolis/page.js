import {steelPage} from '../steel/page.js'
import * as drawing from './ship.js'
import * as texts from './texts.js'

export const createSpecial=steelPage(drawing.ship,drawing,texts)
