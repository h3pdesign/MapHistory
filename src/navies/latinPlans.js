// What stands on the decks of the destroyers and torpedo boats of ./latinBoats.js, for src/smallCraft.js.
import {plans} from '../smallCraftPlans.js'
import {latinBoats} from './latinBoats.js'

for(const [name,[,plan]] of Object.entries(latinBoats))plans[name]=plan

// Motor torpedo boats of ./latinCraft.js. Fields: see src/smallCraftPlans.js.
const {mas15,mtb102}=plans,grey=[.17,.18,.18]
plans.mas526={...mas15,water:.3,deep:.9,rake:1.1,entry:.55,stern:.86,knuckle:[.4,.97],deckColour:grey,rail:[.03,.2,6],houses:[[0,2.15,[[.26,.4],[.275,.95],[.31,1.2],[.45,1.25],[.46,1]],{rail:0,ports:false,glass:[1.72,.24,.55]}],[2.1,2.95,[[.33,.3],[.335,.8],[.4,.9],[.41,.7]],{rail:0,glass:[2.42,.36,.42]}],[0,1.75,[.58,.82,1.1],{rail:0,ports:false}]],
  slabs:[[1.65,[[.465,.9],[.47,1.25],[.56,1.25],[.565,1]],{wall:.8,rail:0}]],tubes:[[.5,1.95,1.62,2,5.3,.24,{fish:1}]],masts:[[.5,0,5.2,.3,{r:.045,yards:[[4.2,.8]],hoist:2.6,shrouds:[-.9,.8]}]],boxes:[[.63,.4,1.75,.8,.5,.25],[.76,-.3,1.75,.7,.5,.25]],cowls:[[.57,.8,1.75,.5,.1],[.84,.6,0,.5,.1]],hatches:[[.12,0,.5,.5]],drums:[[.9,1.5,0,1.85,.2],[.935,1.5,0,1.85,.2],[.97,1.5,0,1.85,.2]],exhausts:[[.985,.4]],
  men:[[.485,.35,1.65,0,'hands',1],[.5,-.5,1.65,-20,'glasses'],[.84,.2,0,175,'hands']],twins:[[.71,0,1.95,180]],buoys:[[.45,1.3,1.9]],wires:[[[.505,5],[.985,0],0],[[.5,5],[.02,0],0]]}
plans.ms11={...mtb102,water:.4,deep:1.3,rake:2.2,deckColour:grey,rail:[.03,.95,18],houses:[[0,3.1,[[.25,.4],[.262,1],[.29,1.3],[.42,1.4],[.43,1.1]],{rail:0,ports:false,glass:[2.6,.28,.6]}],[3.05,4,[[.29,.35],[.297,.85],[.35,1],[.36,.8]],{round:3,rail:0,glass:[3.4,.42,.42]}],[0,2.5,[.5,.76,1.15],{rail:0,ports:false}]],
  slabs:[[3.1,[[.365,1.05],[.369,1.35],[.425,1.35],[.43,1.1]],{wall:1,rail:0}]],tubs:[[.8,0,2,2.8,.75]],tubes:[[.31,1.6,2.2,2,6.6,.29]],masts:[[.44,0,7.6,.4,{r:.055,yards:[[6,1]],hoist:3,shrouds:[-1.2,.9]}]],directors:[[.38,0,3.1,'compass']],boxes:[[.55,.4,2.5,.9,.6,.3],[.66,.4,2.5,.9,.6,.3],[.72,-.3,2.5,.8,.5,.3]],cowls:[[.48,.8,0,.8,.12],[.785,.7,0,.6,.12]],
  hatches:[[.12,0,.55,.55],[.88,.6,.55,.55]],drums:[[.91,1.35,0,2.1,.2],[.93,1.35,0,2.1,.2],[.95,1.35,0,2.1,.2],[.97,1.35,0,2.1,.2]],men:[[.375,.35,3.1,0,'hands',1],[.39,-.7,3.1,-20,'glasses'],[.17,.6,0,20,'glasses']],twins:[[.8,0,2.85,180]],light:[[.15,0,0,0,'20'],[.63,0,2.5,180,'20']],buoys:[[.42,1.45,2.6]],wires:[[[.445,7.4],[.985,0],0],[[.44,7.4],[.02,0],0]]}
