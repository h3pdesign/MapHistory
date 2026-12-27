// What stands on the decks of the destroyers and escorts of ./japaneseBoats.js, for src/smallCraft.js.
import {plans} from '../smallCraftPlans.js'
import {boats} from './japaneseBoats.js'

for(const [name,[,plan]] of Object.entries(boats))plans[name]=typeof plan==='function'?plan(plans):plan
