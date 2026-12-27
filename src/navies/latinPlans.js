// What stands on the decks of the destroyers and torpedo boats of ./latinBoats.js, for src/smallCraft.js.
import {plans} from '../smallCraftPlans.js'
import {latinBoats} from './latinBoats.js'

for(const [name,[,plan]] of Object.entries(latinBoats))plans[name]=plan
