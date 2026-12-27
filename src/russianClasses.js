// Russian and Soviet warships that fought in none of the 3D battles, for the ships register. Fields as in steelClasses.js and pacificClasses.js.
// Lengths, beams, guns and the order of turrets, funnels and masts follow published sources (data/ships.txt); houses and heights are set by hand.
import {trim,steel2} from './steelClasses2.js'
const at=(base,more)=>({...base,...more})
const both=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,f<.5?0:180,type],[f,-z,h,f<.5?0:180,type]])
const row=(from,step,n,...more)=>Array.from({length:n},(_,i)=>[from+step*i,...more])
/** A lattice mast: thin tubes that wind up both ways from a wide ring to a narrow one, with rings between. Fields of a class. */
function cage(L,f,y0,y1,r0=2.7,r1=1.25){
  const struts=[],n=10,steps=5,ring=(k,turn,i)=>{const r=r0+(r1-r0)*(1-(1-k)**1.6),a=(i+turn)/n*2*Math.PI;return [f-Math.cos(a)*r/L,Math.sin(a)*r,y0+(y1-y0)*k]}
  for(const way of [1,-1])for(let i=0;i<n;i++)for(let s=0;s<steps;s++){const a=ring(s/steps,way*s*.9,i),b=ring((s+1)/steps,way*(s+1)*.9,i);if(a[1]+b[1]>-.01)struts.push([a,b,.09])}
  return struts
}

// Before 1917: olive in the war with Japan, grey from 1908 on
const olive={grey:[.125,.13,.1],hull:[.1,.105,.08],deck:[.27,.2,.125]},black={grey:[.2,.21,.2],hull:[.03,.031,.033],funnel:[.5,.3,.055],deck:[.33,.25,.16]},grey={grey:[.155,.172,.178],hull:[.13,.147,.152],deck:[.3,.23,.145]}
const tsesarevich=at(steel2.borodino,{L:118.5,paint:olive,masts:[[.33,42,'h',24],[.685,42,'h',23]],battery:[[.1,.14,2,5.2,'q3'],[.36,.64,5,5,'q3'],[.38,.62,4,12.4,'q3']]})
const retvizan={L:117.9,B:22,paint:olive,ram:1,deck:[[0,8.2]],guns:[[.2,0,9.4,0,'g30'],[.8,0,9.4,180,'g30']],funnels:[.405,.495,.585].map(f=>[f,3.8,3.6,24]),masts:[[.31,41,'h',22],[.69,41,'h',22]],houses:[[.275,.725,10,8.2,2.8],[.285,.345,9,11,2.6]],bridge:[.302,13.6,1],
  battery:[[.37,.63,4,4.7,'c6'],[.345,.655,2,8.4,'c6'],[.42,.58,3,8.4,'q3'],[.12,.88,2,5.6,'q3'],[.38,.62,4,11.2,'q3']],boats:[.38,.62,12.8]}
const andrei={L:140.2,B:24.4,paint:grey,ram:1,deck:[[0,8.6]],guns:[[.18,0,9.8,0,'g30'],[.82,0,9.8,180,'g30'],...both([.31,.69],8.6,9.4,'r8')],funnels:[[.415,5.4,4.4,24],[.575,5.4,4.4,24]],masts:[[.325,46,'n',0],[.675,46,'n',0]],struts:[...cage(140.2,.325,11,35),...cage(140.2,.675,11,35)],
  drums:[[.325,0,35,36.3,2.1,2.1],[.675,0,35,36.3,2.1,2.1],[.325,0,36,46,.18,.18],[.675,0,36,46,.18,.18]],houses:[[.26,.74,10,8.6,2.8],[.27,.31,9,11.4,2.6]],bridge:[.285,14,1],battery:[[.39,.61,3,9,'k21'],[.36,.64,6,5,'q4']],boats:[.45,.55,12.4],cranes:[[.495,1],[.495,-1]]}
const gangut={L:181.2,B:26.9,paint:grey,deck:[[0,7.4]],guns:[[.17,0,8.6,0,'r30'],[.395,0,8.6,180,'r30'],[.595,0,8.6,180,'r30'],[.83,0,8.6,180,'r30']],funnels:[[.312,6.2,4.8,24],[.492,6.8,5,24]],masts:[[.268,45,'p',25],[.7,45,'p',25]],
  houses:[[.225,.345,9,7.4,2.6],[.45,.535,9,7.4,2.6],[.665,.76,9,7.4,2.6],[.232,.262,7.6,10,2.6],[.725,.755,7,10,2.4]],bridge:[.248,12.6,1],battery:[[.13,.87,8,4.4,'q4']],boats:[.47,.52,10.6],cranes:[[.54,1],[.54,-1]]}
const mariya=at(gangut,{L:167.8,B:27.3,deck:[[0,8.8],[.25,6.8]],guns:[[.17,0,10,0,'r30'],[.395,0,8.2,180,'r30'],[.595,0,8.2,180,'r30'],[.83,0,8.2,180,'r30']],battery:[[.1,.19,3,5,'q4'],[.28,.76,7,4,'q4']],houses:gangut.houses.map(([a,b,w,y,h])=>[a,b,w,a<.25&&y<8?8.8:y,h])})
const rurik09={L:161.2,B:22.9,paint:grey,ram:1,deck:[[0,9],[.79,6.6]],guns:[[.18,0,10.2,0,'r25'],[.82,0,8,180,'r25'],...both([.325,.665],8.2,9.8,'r8')],funnels:[.4,.49,.58].map(f=>[f,5,4,25]),masts:[[.292,46,'p',27],[.7,46,'p',25]],
  houses:[[.25,.73,10,9,2.8],[.26,.31,9,11.8,2.8]],bridge:[.272,14.6,1],battery:[[.4,.6,4,9.4,'q4'],[.28,.72,6,5,'q4']],boats:[.42,.58,12.8],cranes:[[.535,1],[.535,-1]]}
const bayan={L:137,B:17.5,paint:olive,ram:1,deck:[[0,7.8]],guns:[[.18,0,8.8,0,'r8s'],[.82,0,8.8,180,'r8s']],funnels:row(.355,.085,4,3.8,3.2,23),masts:[[.275,40,'p',22],[.72,40,'p',22]],houses:[[.25,.75,8,7.8,2.6],[.26,.31,7.4,10.4,2.6]],bridge:[.278,13,1],
  battery:[[.33,.67,4,4.4,'c6'],[.32,.68,6,8,'q3'],[.42,.58,4,4.6,'q3']],boats:[.38,.62,11.4]}
const askold={L:132.1,B:15.6,paint:olive,deck:[[0,7.6],[.22,5.4],[.8,7.4]],guns:[],single:[[.1,7.8,0,'s6'],[.905,7.6,180,'s6']],funnels:row(.315,.08,5,2.5,2.5,24),masts:[[.245,41,'p',21],[.735,41,'p',21]],houses:[[.17,.25,6.6,7.6,2.5],[.28,.68,5.6,5.4,2.4]],bridge:[.215,10.2,1],
  battery:[[.27,.72,5,5.8,'s6'],[.31,.67,5,5.8,'q3']],boats:[.33,.65,9.2]}
const novik01=at(steel2.izumrud,{L:110.5,B:12.2,paint:olive,masts:[[.262,34,'p',0]],battery:[[.33,.68,2,4.2,'q4'],[.4,.6,3,4.2,'q3']]})
const steregushchy03=at(steel2.ruDestroyer,{L:57.9,B:5.6,paint:olive})
const novik13=trim({L:102.4,B:9.5,paint:grey,deck:[[0,5.6],[.24,3.1]],guns:[],funnels:row(.285,.07,4,2.4,2,11),masts:[[.235,25,'p',0],[.74,16,'p',0]],houses:[[.17,.225,4.4,5.6,2.4]],bridge:[.2,8,1],tubes:[.57,.64,.71],boats:[.36,.46,4],small:1},[[0,5.9],[.1,5.4],[.24,5]],[[.24,2.7],[.6,2.5],[1,2.6]],[[.115,0,0,'q4'],[.79,3.9,180,'q4'],[.85,0,180,'q4'],[.93,0,180,'q4']])
// The sailing cruiser of 1895 and the turret ship of 1877 are drawn by the forms of warshipModels.js; here only what the lists need
const rurik95={L:132.6,B:20.4,paint:black,ram:1,deck:[[0,8.4]],guns:[],single:[],funnels:[[.4,4,3.6,22],[.5,4,3.6,22]],masts:[[.25,40,'p',20],[.6,42,'p',20],[.82,36,'p',0]],houses:[],battery:[[.25,.75,8,4.6,'c6']],boats:[.36,.62,9.6]}
const petr77={L:100.6,B:19.2,paint:black,deck:[[0,2.6]],guns:[[.31,0,3,0,'g30'],[.69,0,3,180,'g30']],funnels:[[.45,3.6,3.6,15]],masts:[[.55,26,'p',16]],houses:[[.4,.6,8,2.6,4.6]],boats:[.42,.58,7.4]}
const rossiya={L:147.8,B:20.9,paint:olive,ram:1,deck:[[0,9.4],[.82,7.2]],guns:[],single:[],funnels:row(.3,.105,4,4,3.6,25),masts:[[.215,43,'p',23],[.56,43,'p',23],[.79,40,'p',21]],houses:[[.2,.72,8,9.4,2.6],[.225,.27,7.4,12,2.6]],bridge:[.24,14.4,1],
  battery:[[.225,.76,2,8,'k21'],[.29,.69,7,5,'c6'],[.3,.7,6,9.6,'q3']],boats:[.32,.68,12.6]}
const gromoboi=at(rossiya,{L:146.6,battery:[[.2,.77,2,7.4,'k21'],[.255,.7,7,5,'c6'],[.3,.68,1,8.4,'c6'],[.3,.7,8,9.6,'q3']]})

export const russian={tsesarevich,retvizan,andrei,gangut,mariya,rurik09,bayan,askold,novik01,steregushchy03,novik13,rurik95,petr77,rossiya,gromoboi}
// Gun houses, see gunTypes in steelClasses.js
export const russianGuns={r30:[11.4,10.4,2.9,3,11.4,.42,140],r25:[9,7.6,2.7,2,9,.34,140],r8:[7,6,2.5,2,7,.26,130],r8s:[5.4,4.8,2.4,1,6.6,.26,130]}
