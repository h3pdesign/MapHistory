import {pave,surveyed} from './survey.js'
import {cathedral,D} from './schwerinDomChurch.js'
import {within} from './kit.js'
import {HALL,market} from './schwerinMarkt.js'
import {town} from './schwerinTown.js'

// The bodies of the survey that are drawn by hand: the cathedral and its cloister.
const CHURCH=[[-54,-24],[-54,22],[60,22],[60,-15],[27.4,-15],[27.4,-44.6],[-33.4,-47],[-35.5,-24]].map(p=>D(...p))
// Houses that the two other churches of the region draw with their own ground.
const THEIRS=[[209,-307],[-422,-215]]
// Whether the middle of one of the body's outlines passes a test.
const some=(b,test)=>b.foot.some(r=>test(...[0,1].map(i=>r.reduce((s,p)=>s+p[i],0)/r.length)))
// The market with its surroundings, paved without lawns and trees.
const SQUARES=[[[14,48],[49,61],[59,65],[49,98],[44,108],[10,100],[2,72],[6,52]]]
export const castle=surveyed({
  id:'schwerindom',region:'schwerindom',office:'mv',survey:300,spot:[11.41456,53.62966],zero:45.9,name:['Schwerin Cathedral','Schweriner Dom'],place:['Schwerin, Germany','Schwerin, Deutschland'],
  stages:[[1850,['Before the tall tower','Vor dem hohen Turm'],['','']],[2026,['Today','Heute'],['','']]],
  home:[[-4,30,8],215,16,230],mini:{view:[[-4,30,8],205,24,260],foot:-3},table:[0,0,100,215],sights:[],story:[],sources:[],
  clear:(x,z)=>SQUARES.some(r=>within(r,x,z)),
  look:{wall:['#e2d8c4',6],without:[[-900,-900],[-900,900],[900,900],[900,-900]]},
  more(k,ground,p,data){for(const r of SQUARES)pave(data,r);cathedral(k);market(k,ground);town(k,data,{timbered:()=>.18,skip:b=>some(b,(x,z)=>HALL.some(([u,v])=>Math.hypot(x-u,z-v)<3)||within(CHURCH,x,z)||THEIRS.some(([u,v])=>Math.hypot(x-u,z-v)<190))})}
})
