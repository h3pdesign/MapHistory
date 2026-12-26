// Ships of the hunt for the Bismarck, May 1941, for the ships register. Fields as in steelClasses.js. Lengths, beams and the
// order of turrets, funnels and masts follow published dimensions; the superstructures are simplified and all paint is plain grey.
import * as bis from './shipyard/bismarck/yard.js'
import {deckHalf,waterHalf} from './shipyard/bismarck/plan.js'
const at=(base,more)=>({...base,...more})
const pairs=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
const home={grey:[.15,.17,.18],hull:[.125,.145,.155],deck:[.27,.2,.125],flight:[.17,.19,.2]},light={grey:[.22,.245,.255],hull:[.2,.225,.235],deck:[.27,.2,.125]},baltic={grey:[.23,.25,.26],hull:[.15,.165,.175],deck:[.3,.22,.14]}

// The Bismarck follows the general plans of her yard, see src/shipyard/bismarck/yard.js. There heights count from the keel and frames from the stern.
const yard=x=>(247.75-x)/251.05,above=z=>z-9.33,rise=[2.9,1.3],plain=x=>rise[0]*Math.max(0,1-yard(x)/.35)**2+rise[1]*Math.max(0,(yard(x)-.7)/.3)**2,look=s=>s>0?0:180
// Hull: half breadths at the deck and at the water, from the plan. Forward the outline is given where the raking stem has moved it.
const hullLines=Array.from({length:41},(_,i)=>{const f=i/40,x=247.75-251.05*f,d=deckHalf(x),w=waterHalf(x-6.2*Math.max(0,1-f/.06)+(f>.94?(f-.94)/.06*9.8:0));return [f,Math.max(.12,d),Math.max(.1,w)]})
const sides=(list,z,make)=>list.flatMap(([x,y,...rest])=>(y?[y,-y]:[0]).map(q=>make(x,q,z,...rest))),slab=(z,edge)=>[above(z)-.2,.2,edge.map(([x,h])=>[yard(x),h]),'slab'],bulwark=(z,edge)=>[above(z),1.05,edge.map(([x,h])=>[yard(x),h]),'open']
const windows={admiralBridge:'glass',foretop:'glass'},lampTubs=bis.lamps.filter(([,y])=>y)
// The boats and the hook of the cranes stand as on the upper view of the Tirpitz (archive.org yn128bogp1939). On the plans of the Bismarck the boats are missing.
const boatsAt=[[100.7,6.9,23.3,11],[105.7,1.9,23.1,7.4],[131,9.5,23.3,11.5],[129.5,6.9,23.3,7.6],[141.5,14.2,18,8.7]]
const crane=(x,y)=>[[[yard(115.2),12.2,above(16.3)],[yard(117.7),12.2,above(21)],.22],[[yard(118.1),12.2,above(16.3)],[yard(117.7),12.2,above(21)],.22],[[yard(116.3),12.2,above(17.8)],[yard(x),y,above(29.4)],.42,.24],[[yard(117.7),12.2,above(21)],[yard(x),y,above(29.6)],.06],[[yard(x),y,above(29.4)],[yard(x),y,above(25)],.05]]
const bismarck41={L:251.05,B:36,german:1,paint:{...baltic,roof:[.17,.18,.185]},lines:hullLines,deck:[[0,5.9]],rise,clipper:6.2,
  guns:[...bis.main.map(([,x,z,s])=>[yard(x),0,above(z)-plain(x),look(s),'k38b']),...[[bis.second,'k15b'],[bis.heavy,'k10'],[bis.medium,'k37'],[bis.light,'k20s']].flatMap(([list,type])=>list.flatMap(({x,y,z,s=x>110?1:-1})=>[y,-y].map(q=>[yard(x),q,above(z)-plain(x),look(s),type])))],
  funnels:[[yard(121.2),9.7,5.5,23.6]],masts:[[yard(136.2),42,'p',0],[yard(102),47.2,'t',0]],
  forms:[...bis.houses.map(([part,z,z2,edge])=>[above(z)-(z<16?.6:0),z2-z+(z<16?.6:0),edge.map(([x,h])=>[yard(x),h]),windows[part]]),[above(17.85),5.05,[[yard(126),2.6],[yard(133.7),2.6]]],[above(22.9),1.6,[[yard(126),2.6],[yard(131.4),2.6]]],[above(24.5),2.7,[[yard(126),2.6],[yard(128.4),2.6]]],
    ...bis.roofs.flatMap(([part,z,edge])=>[slab(z,edge),...(part==='foretop'?[]:[bulwark(z,edge)])]),...bis.lamps.filter(([,y])=>!y).map(([x,,z])=>slab(z-1,[[x-1.5,1.3],[x+1.5,1.3]]))],
  balls:bis.directors.flatMap(([x,y,,z])=>(y?[y,-y]:[0]).map(q=>[yard(x),q,above(z),2.1])),finders:bis.finders.map(([x,z,z2,arm,r])=>[yard(x),above(z),z2-z,arm,0,r]),lamps:bis.lamps.flatMap(([x,y,z])=>(y?[y,-y]:[0]).map(q=>[yard(x),q,above(z)])),
  drums:[[yard(121.2),0,23.4,25.2,5.15,3,'dark'],[yard(121),0,18.4,19.4,5.5,3.7,'open'],...bis.directors.map(([x,y,z,ball])=>[yard(x),y,above(z),above(ball)-1.6,1.15,1.15]),...lampTubs.map(([x,y,z])=>[yard(x),y,above(z)-1,above(z)+.1,1.7,1.7,'open']),[yard(116.4),12.2,above(15.3),above(16.3),1.5,1.5],[yard(112.4),0,above(15.3),above(17.95),1.4,1.4]],
  struts:[...crane(100.8,12.2),...lampTubs.map(([x,y,z])=>[[yard(x),2.2,above(z)-3.4],[yard(x),y+1,above(z)-1],.12]),[[yard(136.2),0,above(44)],[yard(136.2),6.5,above(44)],.12,.07],[[yard(102),0,above(44)],[yard(102),5.5,above(44)],.12,.07]],
  craft:boatsAt.flatMap(([x,y,z,l])=>[[yard(x),y,above(z),l],[yard(x),-y,above(z),l]]),catapult:[yard(112.4),above(17.95)],plane:['ar196',yard(112.4),above(19.2),90]}
// The Tirpitz has the same measures on her own plans of 1939. Her crane booms rest inwards at the mainmast.
export const tirpitzCranes=crane(101.8,4.5).concat(bismarck41.struts.slice(5))
const eugen41={L:207.7,B:21.7,german:1,paint:baltic,deck:[[0,9],[.83,7]],guns:[[.18,0,10,0,'k20'],[.245,0,12.8,0,'k20'],[.745,0,12.2,180,'k20'],[.808,0,9.4,180,'k20'],...pairs([.4,.49,.61],8.4,11.8,'k10')],
  funnels:[[.485,6.6,5.4,26]],masts:[[.4,42,'p',0],[.565,40,'p',0]],houses:[[.3,.7,14,9,2.8],[.31,.41,10.6,11.8,2.8],[.325,.4,8.4,14.6,5.6],[.345,.385,6.4,20.2,6],[.34,.39,8.2,26.2,2.2],[.59,.68,8.6,11.8,3],[.61,.65,6,14.8,4]],boats:[.42,.56,13.4],cranes:[[.52,1],[.52,-1]]}
const hood41={L:262.3,B:31.8,paint:home,deck:[[0,9.6],[.68,6.6]],guns:[[.2,0,10.6,0,'b15'],[.268,0,13.8,0,'b15'],[.735,0,10.8,180,'b15'],[.808,0,7.8,180,'b15'],...pairs([.42,.55,.64],10.4,13,'b4t')],
  funnels:[[.455,8.6,6,30],[.53,8.6,6,30]],masts:[[.375,54,'t',36],[.6,48,'t',0]],houses:[[.31,.67,17,9.6,3.2],[.33,.42,13,12.8,3.2],[.335,.37,11,16,4.6],[.34,.366,9,20.6,3.4],[.58,.665,11,12.8,3.2],[.61,.65,7,16,3.4]],bridge:[.352,24,1],boats:[.47,.59,13.4],nets:0}
const kgv41={L:227.1,B:31.4,paint:home,deck:[[0,8.8]],guns:[[.215,0,9.8,0,'b14q'],[.283,0,13,0,'b15'],[.78,0,9.8,180,'b14q'],...pairs([.4,.445],11.6,12.4,'b52'),...pairs([.6,.645],11.6,12.4,'b52')],
  funnels:[[.47,7.6,5.8,29],[.57,7.6,5.8,29]],masts:[[.395,47,'t',0],[.625,46,'t',0]],houses:[[.33,.71,19,8.8,3.4],[.34,.41,14,12.2,4],[.345,.395,12,16.2,6],[.35,.388,9.4,22.2,5],[.59,.69,12,12.2,3.4],[.61,.67,8,15.6,3]],boats:[.5,.55,13],cranes:[[.53,1],[.53,-1]]}
const rodney41={L:216.4,B:32.3,paint:home,deck:[[0,9.4]],guns:[[.24,0,10.4,0,'b16t'],[.318,0,13.8,0,'b16t'],[.396,0,10.6,0,'b16t'],...pairs([.665,.71,.755],12.6,11.4,'b62')],
  funnels:[[.625,7.2,5.8,30]],masts:[[.5,40,'p',0],[.7,50,'t',30]],houses:[[.44,.8,19,9.4,3],[.455,.54,15,12.4,4],[.465,.53,12.6,16.4,9],[.47,.522,10.4,25.4,5],[.475,.515,8,30.4,3],[.64,.76,12,12.4,3.4]],boats:[.55,.61,13.4]}
const renown41={L:242,B:31.3,paint:home,deck:[[0,9.8],[.74,7]],guns:[[.185,0,10.8,0,'b15'],[.253,0,14,0,'b15'],[.8,0,8.2,180,'b15'],...pairs([.33,.375,.42],11.4,12.6,'b45'),...pairs([.63,.675],11.4,12.6,'b45')],
  funnels:[[.45,7.4,5.8,29],[.535,7.4,5.8,29]],masts:[[.37,46,'t',0],[.63,46,'t',0]],houses:[[.29,.73,17,9.8,3.2],[.3,.38,13,13,4],[.305,.365,11.4,17,6],[.31,.355,9,23,4.4],[.6,.7,12,13,3.4]],boats:[.47,.56,13.6],cranes:[[.55,1],[.55,-1]]}
const county={L:192.9,B:20.4,paint:light,deck:[[0,10.2]],guns:[[.165,0,11,0,'e8'],[.232,0,13.6,0,'e8'],[.765,0,13.4,180,'e8'],[.83,0,10.8,180,'e8'],...pairs([.43,.5],8.4,11.6,'b4t')],
  funnels:[[.4,4.4,4,27],[.468,5.6,4,27],[.538,4.4,4,27]],masts:[[.345,44,'p',0],[.63,43,'p',0]],houses:[[.28,.7,9,10.2,2.8],[.285,.345,10,13,3],[.29,.34,9,16,3],[.295,.33,7.4,19,3],[.6,.7,7,13,3]],bridge:[.312,22,1],boats:[.42,.56,13.4],cranes:[[.57,1]],tubes:[.72]}
const suffolk41=at(county,{L:192,deck:[[0,10.2],[.82,7.6]],houses:[...county.houses.slice(0,4),[.58,.68,13,13,6.4]],guns:[[.165,0,11,0,'e8'],[.232,0,13.6,0,'e8'],[.765,0,12.8,180,'e8'],[.845,0,8.4,180,'e8'],...pairs([.43,.5],8.4,11.6,'b4t')]})
const norfolk41=at(county,{L:193,B:20.1}),dorsetshire41=norfolk41
const victorious41={L:229.6,B:29.2,paint:home,deck:[[0,9.6]],island:12.6,flight:{from:.01,to:.995,high:18.2,wide:29,us:1,hangar:[.1,.94],lifts:[.2,.83]},
  guns:[...pairs([.17,.2],14.4,16.4,'b45'),...pairs([.8,.83],14.4,16.4,'b45')],houses:[[.4,.6,4.8,18.2,3],[.41,.47,6.4,21.2,3],[.415,.462,6.6,24.2,2.8],[.48,.56,5,21.2,7]],bridge:[.437,27,1],funnels:[[.515,9,4.6,33]],masts:[[.47,47,'t',34]]}
const ark41=at(victorious41,{L:243.8,B:28.9,island:12.2,flight:{from:.0,to:1.0,high:19.4,wide:29,us:1,hangar:[.09,.93],lifts:[.24,.5,.76]},guns:[...pairs([.22,.26],15,15.4,'b45'),...pairs([.72,.76],15,15.4,'b45')],
  houses:[[.43,.6,4.6,19.4,3],[.435,.48,6,22.4,3],[.44,.475,6.2,25.4,2.8],[.5,.56,4.8,22.4,6]],bridge:[.457,28.2,1],funnels:[[.53,7.4,4.4,34]],masts:[[.485,48,'t',36]]})
const cossack41={small:1,L:115.1,B:11.1,paint:light,deck:[[0,7],[.3,4.6]],guns:[[.13,0,7.4,0,'b47'],[.195,0,9.8,0,'b47'],[.755,0,7.4,180,'b47'],[.84,0,5,180,'b47']],
  funnels:[[.41,3.8,2.6,16.5],[.51,3,2.4,15]],masts:[[.335,30,'t',0],[.6,22,'p',0]],houses:[[.18,.33,6.4,7,2.4],[.25,.315,6,9.4,2.6],[.36,.56,4.6,4.6,2.2],[.6,.79,5.6,4.6,2.4]],bridge:[.28,12,1],boats:[.37,.44,7.2],tubes:[.57]}

export const atlantic={bismarck41,eugen41,hood41,kgv41,rodney41,renown41,suffolk41,norfolk41,dorsetshire41,victorious41,ark41,cossack41}
export const atlanticGuns={k38b:[14,8.4,3.4,2,12.8,.33,145],k15b:[6.6,4.6,2.4,2,4.6,.17,85],k38:[13,10.6,3.6,2,13,.46,145],k15t:[7,6.4,2.8,2,6.4,.2,130],k10:[3.4,3.6,2.4,2,5,.13,85],k20:[9.4,7.6,3,2,9.4,.28,145],b14q:[13.6,12.4,3.6,4,11.4,.4,140],b16t:[13.6,12.4,3.8,3,14,.48,140],
  b52:[6.4,5.6,2.8,2,5,.16,110],b45:[4.8,4.8,2.6,2,4,.14,110],b4t:[3,3.6,2.4,2,4,.12,110],b62:[6.6,5.4,2.8,2,5.8,.18,120],b47:[3.6,3.6,2.4,2,4.4,.13,140]}
