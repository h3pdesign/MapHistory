// Sloops, corvettes and minelayers of ./latin.js: France and Italy. Drawn like the destroyers of ./latinBoats.js, with their deck plans.
// Lengths, beams, guns and engines follow published sources (data/navies/latin-classes.txt); houses, funnels and small things are set by hand after descriptions and photographs, not after plans.
import {modern,old,rails} from './latinBoats.js'

const pale={grey:[.2,.228,.25],hull:[.18,.206,.23]},white={grey:[.6,.6,.57],hull:[.66,.66,.63]},blue={grey:[.155,.18,.205],hull:[.13,.155,.18]},light={grey:[.25,.268,.272],hull:[.225,.243,.248]}
/** A forecastle that runs past the funnel: what stands before the step goes up by one deck */
const long=o=>{
  const {step,deck:[,fore,aft],houses=[]}=o,d=fore-aft,up=(f,y)=>f<step?Math.round((y+d)*100)/100:y
  const [c,plan]=modern({...o,houses:houses.map(([h,a,...rest])=>[h+(a<step?d:0),a,...rest])})
  return [{...c,...c.boats&&{boats:[c.boats[0],c.boats[1],up(c.boats[0],c.boats[2])]}},{...plan,funnels:plan.funnels.map(([f,l,w,y,...rest])=>[f,l,w,up(f,y),...rest]),boats:plan.boats.map(([f,z,y,...rest])=>[f,z,up(f,y),...rest]),cowls:plan.cowls.map(([f,z,y,...rest])=>[f,z,up(f,y),...rest]),
    houses:plan.houses.map(h=>Array.isArray(h[2][0])||h[0]||h[1]!==Math.round((aft+1.9)*100)/100&&h[1]!==aft+1.9?h:[0,up(h[2][0],h[1]),...h.slice(2)])}]
}

export const latinEscorts={
  // France: the colonial sloops, the fast sloops for minesweeping, and the escorts of 1917
  bougainville31:long({L:103.7,B:12.7,deck:[8,6.9,4.5,4.4],step:.7,bridge:[.25,.345,3.9,3],funnels:[[.45,5,3.4,16.5,.3]],guns:[[.13,0,'f13s'],[.765,2.4,'f13s'],[.875,0,'f13s']],light:[[.225,2.6,0,45,'37'],[.6,3.6,0,90,'37']],masts:[[.36,29],[.67,21]],boats:[[.42,5,7.6],[.52,5,7.6]],houses:[[2.4,.37,.42,3],[2.4,.49,.64,3.2]],paint:white,plan:rails(.8,.985,4)}),
  elan38:long({L:78.3,B:8.7,deck:[5.4,4.6,2.7,2.6],step:.52,bridge:[.255,.345,2.7],funnels:[[.45,3,2.2,9.4,.3]],guns:[[.8,0,'ft10s']],light:[[.14,0,0,0,'204'],[.5,2.6,0,90,'20'],[.69,0,1.9,180,'20']],masts:[[.355,19],[.63,12]],boats:[[.42,3.2,5.6]],houses:[[1.9,.56,.72,2]],paint:pale,plan:{racks:[[.955,1.5,4]],throwers:[[.88,3.2]]}}),
  amiens19:modern({L:74.9,B:8.71,deck:[6,5.2,3.2,3.1],step:.33,bridge:[.235,.315,2.5],funnels:[[.44,3.8,2.7,12.5,.2]],guns:[[.13,0,'f13s'],[.86,0,'f13s']],light:[[.7,0,2.1,180,'20']],masts:[[.33,24],[.69,18]],boats:[[.52,3.1,6.2],[.38,3.2,5.4]],houses:[[2.1,.54,.74,2]],paint:pale,plan:{racks:[[.955,1.4,4]],throwers:[[.8,3.4]]}}),
  marne17:modern({L:78,B:8.9,deck:[5.8,5,2.9,2.7],step:.27,bridge:[.185,.262,2.4],funnels:[[.36,3,2.1,10.6,.3],[.49,3,2.1,10.6,.3]],guns:old([[.12],[.295,0],[.7,0],[.88,0]],'ft10s').map(([f,up,,t])=>[f,up,t]),masts:[[.275,23],[.64,17]],boats:[[.425,3,6]],houses:[[1.9,.58,.655,1.7]],paint:blue,plan:{racks:[[.955,1.4,4]]}}),
  // Italy: the corvettes of 1942, the fast sloop Diana, the colonial sloop Eritrea and the minelayers
  gabbiano42:long({L:64.4,B:8.71,deck:[5.4,4.5,2.6,2.4],step:.56,bridge:[.29,.385,2.5],funnels:[[.485,2.8,2.1,8.6,.4]],banks:[[.27,3.2,6,1],[.27,-3.2,-6,1]],guns:[[.15,0,'it10s']],light:[[.235,0,1.6,0,'202'],[.53,2.6,0,90,'20'],[.68,0,1.9,180,'202']],masts:[[.4,17]],boats:[[.45,3.2,5]],houses:[[1.6,.215,.25,1.2],[1.9,.6,.71,1.9]],paint:light,plan:{racks:[[.95,1.7,4.6]],throwers:[[.76,3.5],[.81,3.4],[.86,3.3]]}}),
  diana40:long({L:113.9,B:11.7,deck:[7.4,6.2,3.8,3.5],step:.6,bridge:[.255,.345,3.3],funnels:[[.43,5.6,3.4,14.5,.8]],guns:[[.14,0,'i12d']],light:[[.5,3.8,0,90,'202'],[.7,0,2.2,180,'202']],masts:[[.36,24],[.64,16]],boats:[[.39,4.4,7]],houses:[[2.2,.63,.74,2.6]],paint:light,plan:{racks:[[.965,1.6,4]]}}),
  eritrea36:long({L:96.9,B:13.3,deck:[8.2,7,4.6,4.5],step:.72,bridge:[.26,.355,4,3],funnels:[[.46,5.4,3.6,17,.3]],guns:[[.14,0,'i12d'],[.84,0,'i12d']],light:[[.385,3.9,0,90,'37'],[.6,4,0,90,'20']],masts:[[.37,30],[.68,22]],boats:[[.43,5.2,7.6],[.53,5.2,7.6]],houses:[[2.4,.38,.42,3.2],[2.4,.5,.68,3.4]],paint:white,plan:rails(.88,.985,4)}),
  ostia25:modern({L:62.2,B:8.69,deck:[5.4,4.6,2.6,2.5],step:.34,bridge:[.255,.33,2.4,2],funnels:[[.445,2.6,2.2,11.6,0]],guns:[[.14,0,'it10s'],[.72,2.2,'it10s']],light:[[.6,0,2.1,90,'20']],masts:[[.345,20],[.65,16]],boats:[[.52,3.1,5.6]],houses:[[2.1,.5,.66,1.9]],paint:light,plan:rails(.52,.985,3)}),
  fasana25:modern({L:66.3,B:9.75,deck:[3.2,2.6,1.9,1.9],step:.2,bridge:[.215,.31,2.9,1],funnels:[[.39,1.8,1.5,7.4,0]],guns:[[.12,0,'q3']],masts:[[.325,13]],boats:[[.35,3.4,4.6]],houses:[[1.8,.32,.45,2.2]],paint:light,plan:rails(.4,.99,3.7)})
}
