// Flags of the smaller navies for `banner` in src/craftFittings.js. u runs from the hoist, v from the top, both from 0 to 1.
const round=(u,v,r,n=16)=>Array.from({length:n},(_,i)=>[u+r*.625*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n)])
const flags={
  brazil({patch,shape,white}){patch([.01,.2,.06],0,1,0,1);shape([.65,.5,.02],[[.08,.5],[.5,.1],[.92,.5],[.5,.9]],.012);shape([.02,.04,.24],round(.5,.5,.25),.02);shape(white,[[.36,.42],[.5,.42],[.64,.53],[.64,.58],[.5,.48],[.36,.48]],.028)},
  chile({patch,star,red,white}){patch(white,0,1,0,.5);patch(red,0,1,.5,1);patch([.02,.08,.32],0,.34,0,.5,.012);star(.17,.26,.14,white,.02)},
  china({patch,shape,red,white}){patch(red,0,1,0,1);patch([.01,.02,.24],0,.5,0,.5,.012);for(let k=0;k<12;k++){const a=k*Math.PI/6;shape(white,[[.25+.13*Math.cos(a),.25+.21*Math.sin(a)],[.25+.08*Math.cos(a+.24),.25+.13*Math.sin(a+.24)],[.25+.08*Math.cos(a-.24),.25+.13*Math.sin(a-.24)]],.018)}shape(white,round(.25,.25,.1),.024)},
  siam({patch,shape,red,white}){[red,white,[.02,.03,.18],[.02,.03,.18],white,red].forEach((tone,i)=>patch(tone,0,1,i/6,(i+1)/6));shape(red,round(.5,.5,.4,24),.012);shape(white,[[.36,.44],[.41,.36],[.58,.37],[.63,.44],[.63,.66],[.58,.66],[.57,.55],[.44,.55],[.43,.66],[.38,.66]],.02);shape(white,[[.36,.42],[.38,.52],[.35,.64],[.33,.62],[.34,.52]],.02)},
  spain1931({patch,shape,red,gold}){patch(red,0,1,0,1/3);patch([.65,.5,.02],0,1,1/3,2/3);patch([.1,.03,.16],0,1,2/3,1);shape(red,[[.45,.36],[.55,.36],[.55,.56],[.5,.64],[.45,.56]],.012);shape(gold,[[.46,.36],[.54,.36],[.53,.29],[.47,.29]],.012)},
  spain1938({patch,shape,red,black}){patch(red,0,1,0,.25);patch([.65,.45,.02],0,1,.25,.75);patch(red,0,1,.75,1);shape(black,[[.38,.42],[.34,.3],[.42,.32],[.46,.28],[.5,.32],[.58,.3],[.54,.42],[.52,.62],[.46,.72],[.4,.62]],.012);shape(red,[[.42,.42],[.5,.42],[.5,.56],[.46,.63],[.42,.56]],.02)},
  romania({patch,shape,red,gold}){patch([.01,.05,.3],0,1/3,0,1);patch([.65,.48,.02],1/3,2/3,0,1);patch(red,2/3,1,0,1);shape(red,[[.43,.4],[.57,.4],[.57,.58],[.5,.68],[.43,.58]],.012);shape(gold,[[.44,.4],[.56,.4],[.58,.29],[.42,.29]],.012)},
  yugoslavia({patch,shape,red,white,gold}){patch([.02,.06,.3],0,1,0,1/3);patch(white,0,1,1/3,2/3);patch(red,0,1,2/3,1);shape(red,[[.29,.36],[.45,.36],[.45,.58],[.37,.7],[.29,.58]],.012);shape(white,[[.33,.4],[.41,.4],[.41,.54],[.37,.62],[.33,.54]],.02);shape(gold,[[.31,.34],[.43,.34],[.45,.22],[.29,.22]],.012)},
  portugal({patch,shape,red,white,gold}){patch([.01,.17,.04],0,.4,0,1);patch(red,.4,1,0,1);shape(gold,round(.4,.5,.24),.012);shape(red,[[.34,.38],[.46,.38],[.46,.56],[.4,.66],[.34,.56]],.02);shape(white,[[.365,.42],[.435,.42],[.435,.54],[.4,.6],[.365,.54]],.028)},
  peru({patch,shape,red,white,gold}){patch(red,0,1/3,0,1);patch(white,1/3,2/3,0,1);patch(red,2/3,1,0,1);shape([.01,.2,.06],round(.5,.52,.24),.012);shape(gold,[[.45,.38],[.55,.38],[.55,.58],[.5,.66],[.45,.58]],.02)},
  latvia({patch,white}){patch([.16,.012,.02],0,1,0,.4);patch(white,0,1,.4,.6);patch([.16,.012,.02],0,1,.6,1)},
  bulgaria({patch,shape,red,white,gold}){patch(white,0,1,0,.72);patch([.01,.2,.07],0,1,.72,.86);patch(red,0,1,.86,1);patch(red,0,.42,0,.6,.012);shape(gold,[[.14,.2],[.2,.1],[.26,.16],[.25,.3],[.3,.44],[.24,.52],[.2,.42],[.14,.5],[.12,.44],[.17,.34]],.02)},
}
/** Paints one of them, or says that it is not here. */
export const centralFlag=(name,brush)=>!!flags[name]&&(flags[name](brush),true)
