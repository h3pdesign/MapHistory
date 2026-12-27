// What stands on the decks of the destroyers and torpedo boats of ./centralBoats.js and ./britishBoats.js, for src/smallCraft.js.
import {plans} from '../smallCraftPlans.js'
import {boats} from './centralBoats.js'
import {boats as british} from './britishBoats.js'

for(const [name,[,plan]] of Object.entries({...boats,...british}))plans[name]=plan
// The J, K and N classes are sisters of the Piorun, the L and M classes had closed mounts
plans.javelin39={...plans.piorun40,deckColour:[.13,.14,.145],banner:undefined}
plans.laforey41={...plans.javelin39,guns:{b47:'j5'}}
