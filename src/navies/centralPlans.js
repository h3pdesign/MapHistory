// What stands on the decks of the destroyers and torpedo boats of ./centralBoats.js, for src/smallCraft.js.
import {plans} from '../smallCraftPlans.js'
import {boats} from './centralBoats.js'

for(const [name,[,plan]] of Object.entries(boats))plans[name]=plan
