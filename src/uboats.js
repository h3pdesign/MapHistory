// The submarines of the German navy, 1935 to 1945. Hull, casing, tower and guns of the type VII C are measured on the general plan of U 570, as
// redrawn by the David Taylor Model Basin in 1942 (uboatarchive.net). The type XXI follows photographs of U 3008 taken by the US Navy in 1946.
// The type IX is measured on the boat's plans in the sketch book of the type IX C/40, the type X B on the plans of the Germaniawerft of 1941 (both
// uboatarchive.net). The other types carry these hulls to their own length, beam and draught. Their guns follow the recognition silhouettes of the
// US Navy, 1944, those of the type XIV British reports on U 459 and U 464. p counts along the boat from the stern (0) to the bow (1), heights from the water, half breadths in metres.
// src/uboatModel.js draws them.
const mix=(a,b,k)=>a+(b-a)*k
/** The value of a curve of [place, value] at a place. */
export const along=(list,p)=>{const i=Math.max(1,list.findIndex(q=>q[0]>=p)),[a,u]=list[i-1],[b,v]=list[i];return mix(u,v,Math.max(0,Math.min(1,(p-a)/(b-a))))}
const seven={
  top:[[0,.3],[.055,.66],[.12,.86],[.18,1.02],[.26,1.08],[.6,1.12],[.72,1.2],[.8,1.4],[.9,1.6],[.985,1.68],[1,1.35]],
  deck:[[0,.02],[.015,.35],[.045,.7],[.12,1],[.24,1.08],[.36,1.25],[.43,1.42],[.48,1.7],[.55,1.85],[.61,1.85],[.66,1.35],[.72,1],[.82,.75],[.9,.6],[.96,.35],[1,.03]],
  hull:[[0,.05],[.045,.95],[.1,1.35],[.258,2.05],[.3,2.5],[.36,2.85],[.43,3.05],[.5,3.1],[.6,3.07],[.67,2.8],[.75,2.05],[.8,1.75],[.9,1.2],[.955,.7],[1,.05]],
  tanks:[[0,0],[.25,0],[.31,1],[.69,1],[.76,0],[1,0]],
  foot:[[0,-.85],[.05,-1],[.13,-2.3],[.2,-3.4],[.3,-4.2],[.35,-4.74],[.75,-4.7],[.85,-4.2],[.93,-2.9],[.965,-1.4],[.985,0],[1,.9]]
}
// Type I A: an outer hull all round, with a broad flat deck that narrows before the tower
const first={...seven,
  top:[[0,.35],[.06,.75],[.15,1.1],[.3,1.35],[.65,1.42],[.8,1.65],[.92,2],[.985,2.15],[1,1.8]],
  deck:[[0,.02],[.015,.45],[.05,.95],[.12,1.4],[.24,1.85],[.36,2.1],[.6,2.15],[.68,1.75],[.76,1.25],[.85,.9],[.93,.6],[.97,.35],[1,.03]],
  hull:[[0,.05],[.045,1.1],[.12,1.9],[.22,2.6],[.32,3.02],[.42,3.1],[.62,3.1],[.72,2.8],[.82,2.1],[.9,1.4],[.955,.8],[1,.05]],
  tanks:[[0,0],[.08,0],[.2,1],[.76,1],[.9,0],[1,0]]}
// Type IX: the side runs without a step from the edge of the deck to the outer hull
const nine={flush:1,tanks:first.tanks,
  top:[[0,.5],[.063,.86],[.12,1.05],[.2,1.15],[.3,1.2],[.6,1.22],[.68,1.28],[.79,1.5],[.88,1.75],[.985,2],[.997,1.7],[1,1.4]],
  deck:[[0,.02],[.015,.3],[.06,.9],[.105,1.28],[.17,1.6],[.242,1.87],[.372,2.2],[.496,2.34],[.64,2.22],[.757,1.98],[.861,1.52],[.93,.95],[.97,.48],[1,.04]],
  hull:[[0,.05],[.036,.65],[.063,1.02],[.105,1.5],[.197,2.1],[.242,2.3],[.3,2.6],[.372,2.85],[.474,3.05],[.53,3.05],[.6,2.75],[.682,2.3],[.757,2],[.861,1.4],[.93,.93],[.97,.5],[1,.04]],
  foot:[[0,-.45],[.045,-.65],[.07,-1.5],[.09,-3.1],[.22,-3.2],[.255,-3.8],[.28,-4.74],[.755,-4.74],[.793,-3.5],[.93,-3.2],[.95,-2.6],[.965,-1.9],[.983,-.2],[1,1.2]]
}
// Type X B: longer body, broadest behind the tower
const ten={...nine,
  top:[[0,.8],[.01,.9],[.1,1.28],[.25,1.48],[.5,1.6],[.85,1.72],[.985,1.9],[.997,1.6],[1,1.3]],
  hull:[[0,.05],[.043,.88],[.093,1.42],[.139,1.79],[.23,2.4],[.287,2.67],[.339,2.87],[.42,3.05],[.498,3.1],[.578,3.05],[.631,2.9],[.689,2.6],[.746,2.17],[.798,1.79],[.855,1.33],[.893,.98],[.93,.63],[.963,.3],[1,.04]]
}
const sleek={round:1,
  top:[[0,-.3],[.04,.25],[.12,.75],[.25,1.25],[.4,1.5],[.7,1.55],[.9,1.8],[.985,1.95],[1,1.5]],
  deck:[[0,.02],[.05,.25],[.2,.7],[.35,1.1],[.6,1.15],[.8,.85],[.93,.5],[.985,.25],[1,.03]],
  hull:[[0,.1],[.05,.75],[.15,1.7],[.28,2.6],[.4,3.1],[.65,3.1],[.78,2.75],[.88,2],[.95,1.15],[.985,.5],[1,.05]],
  tanks:[[0,1],[1,1]],foot:[[0,-1.6],[.1,-2.6],[.2,-3.9],[.3,-4.6],[.36,-4.74],[.8,-4.74],[.9,-4.2],[.96,-3],[.99,-1.4],[1,0]]}

const boat=(L,B,deep,high,front,more)=>{
  const c={draw:'uboat',small:1,L,B,deep,high,front,form:seven,broad:1,slots:[[.08,.93,.62,.34,.55]],deck:[[0,high]],mounts:[],...more},x=(front-.5)*L,tall=c.form.round?c.tower[2]:1.5+1.85*(c.tall||1),top=high+tall,back=c.garden?c.garden.at(-1)[0]+c.garden.at(-1)[1]*1.25:3.4*(c.wide||1)
  // The hull has its own half breadths of the deck, the name `deck` belongs to the ships
  c.points={height:top+2,deck:high,keel:deep,small:true,german:true,low:true,masts:[[x-1,top+1.6],[x-2,top+1],[x-2,top+1]],flag:1,ensign:c.form.round?[-.445*L,2.65]:[x-back,top+1.45-(c.garden?.at(-1)[3]||0)],staff:[-.445*L,high+1.6],jack:[[x,top],[x,top]],funnels:[]}
  // The deck guns for steelGuns: 10.5 cm, 8.8 cm and 3.7 cm, told by their length
  c.decks=(c.guns||[]).map(([p,reach,back])=>({x:(p-.5)*L,z:0,dir:back?Math.PI:0,reach:2.5,cal:reach>4.5?.105:reach>3?.088:.037,light:false,mouths:[[reach,along(c.form.top,p)*high/along(c.form.top,.55)+1.14,0]]}))
  return c
}
const garden=(r=1.25,at=5.2)=>[[at,r,r,0,'c20']],flak=(k=1)=>[[6.3*k,2.1*k,1.75*k,0,'twins'],[9.7*k,1.6*k,1.5*k,.75,'c37']],steps=[[5.1,1.8,1.85,0,'twins'],[8.5,1.6,1.6,.85,'c37']]
const small={slots:[[.12,.9,.55,.3,.55]]},ocean={form:nine,wide:1.1,tall:1.1,slots:[[.07,.95,.95,.7,.6],[.8,.94,.95,.6,.28]]}
export const boats={
  uia:boat(72.4,6.2,4.3,1.3,.56,{...ocean,form:first,tall:1,wide:1.05,garden:garden(1.35,5.6),guns:[[.655,4.6]],saw:1}),
  uii:boat(40.9,4.1,3.8,1,.545,{...small,broad:.85,wide:.86}),uiib:boat(42.7,4.1,3.9,1,.545,{...small,broad:.85,wide:.86}),uiic:boat(43.9,4.1,3.8,1,.545,{...small,broad:.85,wide:.86}),uiid:boat(44,4.9,3.9,1,.545,{...small,broad:.85,wide:.86}),
  uviia:boat(64.5,5.9,4.4,1.1,.565,{garden:garden(),guns:[[.62,3.9]],saw:1}),uviib:boat(66.5,6.2,4.7,1.1,.565,{garden:garden(),guns:[[.615,3.9]],saw:1}),uviic:boat(67.1,6.2,4.7,1.1,.565,{garden:garden(),guns:[[.615,3.9]],saw:1}),
  uviic41:boat(67.1,6.2,4.7,1.1,.565,{garden:flak(),snorkel:1}),uviid:boat(76.9,6.4,5,1.15,.6,{garden:garden(),guns:[[.645,3.9]],shafts:[[.36,.48,5,0]],slots:[[.08,.93,.62,.34,.55]]}),uviif:boat(77.6,7.3,4.9,1.15,.59,{garden:flak()}),
  uix:boat(76.6,6.5,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]],saw:1}),uixb:boat(76.5,6.8,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]],saw:1}),
  uixc:boat(76.8,6.8,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]]}),uixc40:boat(76.8,6.9,4.7,1.25,.535,{...ocean,garden:steps,solid:1,snorkel:1}),
  uixd:boat(87.6,7.5,5.4,1.35,.53,{...ocean,garden:steps,solid:1,guns:[[.595,4.9]]}),uxb:boat(89.8,9.2,4.7,1.6,.567,{...ocean,form:ten,broad:1.25,wide:1.15,garden:garden(1.6,6.2),guns:[[.627,4.9],[.403,2.6,-1]],casing:[.704,.837,.95,.4],shafts:[[.749,.827,6,0],[.352,.389,3,.75],[.418,.4535,3,.75],[.54,.577,3,.75],[.602,.644,3,.75]]}),
  uxiv:boat(67.1,9.4,6.5,1.25,.535,{...ocean,broad:1.08,garden:garden(1.6,5.6),guns:[[.615,2.6],[.39,2.6,-1]]}),
  uxvii:boat(39,4.5,4.3,.8,.6,{form:sleek,broad:.55,one:1,tower:[5,1.4,2],slots:[[.35,.7,1.6,.9,.9,.12]]}),uxviib:boat(41.5,4.5,4.3,.8,.6,{form:sleek,broad:.55,one:1,tower:[5,1.4,2],slots:[[.35,.7,1.6,.9,.9,.12]]}),
  uxxi:boat(76.7,6.6,6.2,1.52,.555,{form:sleek,step:1,fins:3.3,planes:.75,tower:[13,2.8,3.9],slots:[[.3,.62,2.1,1.7,1.35,.14],[.72,.75,4,2,1.3,.18],[.755,.8,9,3.4,.7,.34],[.21,.24,.5,.3,1.5,.14]]}),uxxiii:boat(34.7,3,3.7,.8,.58,{form:sleek,broad:.6,one:1,tower:[4.8,1.3,2.2],slots:[[.35,.65,1.5,.9,1,.12]]})
}
