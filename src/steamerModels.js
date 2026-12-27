import {tint,DECK} from './modelKit.js'

// Steamers of the journeys that linerModel builds, each from the words explained in docs/ships.md, "Ocean liners".
// Their lengths and beams stand in `sizes` of voyageModels.js.
export const words=text=>Object.fromEntries(text.trim().split(/\s+/).map(w=>w.split(/=(.*)/).slice(0,2)))
/** What only the research ship Polarstern has: orange cranes, the frame over the stern, the deck for helicopters. */
function research({kit,parts,L,B,px,deck,roof,painted}){
  painted('#e3b04b',()=>{
    for(const [p,way,reach] of [[29,-1,15],[83,1,12]]){const x=px(p),y=roof(x),z=p<50?B*.32:0;kit.tube(x,z,1.15,1.15,y,y+7,{n:12});kit.box(x-way*.6,y+7,z,3.4,2.2,2.6,{cut:.4});kit.spar([x+way,y+8.4,z],[x+way*reach,y+12.6,z*.4],.62,.36,6);kit.spar([x+way*.8,y+7.2,z+.5],[x+way*reach*.45,y+9.8,z*.7+.4],.18,.18,6)}
    const y=deck(px(1));for(const s of [1,-1]){kit.spar([px(2.2),y,s*B*.26],[px(-.8),y+9.4,s*B*.22],.62,.5,8);kit.spar([px(4.6),y,s*B*.3],[px(-.2),y+7.4,s*B*.23],.24,.2,6)}kit.spar([px(-.8),y+9.4,-B*.22],[px(-.8),y+9.4,B*.22],.55,.55,8)
  })
  const x=px(15),y=deck(x)+3.2,w=B*.46;painted('#d9d2bf',()=>{for(const a of [-7,0,7])for(const s of [1,-1])kit.spar([x+a,y-3.2,s*w*.8],[x+a,y,s*w*.8],.16,.16,6)});painted('#3f5a45',()=>kit.box(x,y,0,19,.3,w*2,{cut:3}))
  painted('#f4f1e8',()=>{kit.bar(Array.from({length:33},(_,i)=>[x+6*Math.cos(i/16*Math.PI),y+.34,6*Math.sin(i/16*Math.PI)]),.14,4);for(const e of [-1.4,1.4])kit.box(x+e,y+.31,0,.5,.05,4.4);kit.box(x,y+.31,0,2.6,.05,.5)})
  painted('#f4f1e8',()=>{kit.box(px(26.5),deck(px(26.5)),0,12,6.6,B*.62,{cut:.3,lidKind:DECK,lidColour:tint('#5d6f62')});kit.ball(px(57),roof(px(57))+3.6,0,1.7,1.7,1.7,14);kit.tube(px(57),0,.8,.8,roof(px(57)),roof(px(57))+2.4,{n:10})})
  for(const z of [-1,1])parts.crane(px(88),deck(px(88)),z*B*.2,6,-1)
}
export const steamers={
  // The Titanic after the special number of The Shipbuilder (1911): forecastle 39 m, poop 32 m, bridge deck 168 m, mast heads 62.5 m over the water.
  titanic:{form:words('year=1912 name=Titanic port=Liverpool free=10.05 rise=2.75 sheer=1.7 fore=85.5 poop=12 ends=#f4f1e8 line=#d8ad4a livery=whitestar funnels=69:22:7.5,57.8:22:7.5,46.6:22:7.5,35.4:22:7.5 oval=.776 masts=15.5p:62.5,83.5p:62.5 tiers=17-79.3:1:1,17-79.3:1:.995,24-78.4:1:.98,27-73.5:1:.55:2 kinds=p,h,m,h bridge=76 boats=4:3:60:75,4:3:26:42 cranes=80.8,20,13.6,10.5 derricks=0')},
  carpathia:{form:words('year=1903 name=Carpathia port=Liverpool free=8.8 fore=88 poop=11 funnels=51:20:4.4 livery=cunard masts=13p:43,27p:45,73p:45,87p:43 tiers=29-70:1:.98,33-65:1:.93,42-60:1:.66 kinds=h,o,h boats=6:2 cowls=6')},
  liner:{form:words('year=1889 free=7 funnels=64:13:4,50:13:4,36:13:4 livery=buff masts=14p:38,28p:41,84p:41 tiers=20-78:1:.86,30-72:1:.62 boats=7:1 cowls=8')},
  steamer:{form:words('year=1878 free=4 funnels=49:9.5:2.2 livery=buffblack masts=20f:24,79f:25 tiers=35-63:1:.8,44-60:1:.58 boats=2:1 cowls=2 line=#ece3ca')},
  sailsteamer:{form:words('year=1860 bow=clipper free=3.2 sheer=1.1 funnels=47:8.5:1.6 masts=20f:23,36q:26,74q:25 tiers=6-20:1:.6,43-55:1:.42 boats=1:2 bridge=none ribbon=#ece3ca:.72')},
  paddler:{form:words('year=1850 bow=clipper free=2.3 sheer=.8 funnels=45:7.6:1.25 masts=20f:17,76f:18 wheels=54:3.1 tiers=8-26:1:.62,38-60:1:.42 boats=1:1 bridge=none ribbon=#ece3ca:.7')},
  nilesteamer:{form:words('year=1870 hull=#efe9da foot=#7a2c22 free=1.25 sheer=.35 funnels=63:6.4:.85 masts=92p:9 wheels=52:2.2 box=#efe9da tiers=9-86:1:.98,14-74:1:.92 kinds=h,o bridge=70 flag=egypt ports=0 derricks=0')},
  icebreaker:{form:words('year=1909 name=Таймыр free=3.9 bow=raked funnels=46:9.6:2.3 livery=buff masts=20p:21,79p:23 tiers=30-66:1:.74,50-64:1:.6 kinds=h,h boats=2:1 cowls=2 flag=andrew')},
  bowring:{form:words('year=1952 name=Benjamin_Bowring free=4.5 bow=raked stern=cruiser hull=#b3382a foot=#2a2320 fore=84 funnels=27:6:3 livery=white masts=64p:22 tiers=8-46:1:.97,16-45:1:.86,26-44:1:.7 kinds=h,h,h boats=1:2')},
  polarstern:{form:words('year=1982 name=Polarstern free=7.2 bow=raked stern=cruiser hull=#23408e foot=#b3382a fore=80 funnels=41:11.5:5 rake=.04 oval=.62 livery=yellow masts=62p:44 tiers=33-79:2:.97,37-77:1:.86,50-76:2:.7 kinds=ph,h,hh boats=2:2:38:50 davits=gravity boat=#d2622c derricks=0 flag=federal'),extra:research}
}
