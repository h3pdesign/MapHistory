import {landKit} from './kit.js'

// Guns on wheels with a wooden carriage. profile is the outline of the barrel where it is not that of the 18th century. calibre, barrel (its length) and wheel are in metres. The carriage is drawn after the common form of its army.
const iron=['#2b2b2c','iron'],tan=['#8a5f36','wood']
export const cannons={
  'fr-12':{calibre:.121,barrel:2.11,wheel:1.46,wood:'#5d6b45',track:1.52},
  'fr-8':{calibre:.1,barrel:1.84,wheel:1.46,wood:'#5d6b45',track:1.52},
  'fr-6':{calibre:.096,barrel:1.66,wheel:1.46,wood:'#5d6b45',track:1.52,plain:true},
  'fr-4':{calibre:.084,barrel:1.46,wheel:1.35,wood:'#5d6b45',track:1.5},
  'fr-howitzer':{calibre:.166,barrel:.76,wheel:1.46,wood:'#5d6b45',track:1.52,howitzer:true},
  'gb-9':{calibre:.107,barrel:1.83,wheel:1.52,wood:'#6b7078',track:1.55,block:true},
  'gb-6':{calibre:.093,barrel:1.52,wheel:1.52,wood:'#6b7078',track:1.55,block:true},
  'gb-howitzer':{calibre:.14,barrel:.84,wheel:1.52,wood:'#6b7078',track:1.55,howitzer:true,block:true},
  'at-6':{calibre:.095,barrel:1.45,wheel:1.3,wood:'#c29a3c',track:1.45,seat:true},
  'at-12':{calibre:.119,barrel:1.8,wheel:1.35,wood:'#c29a3c',track:1.48},
  'pr-6':{calibre:.094,barrel:1.62,wheel:1.4,wood:'#5f7f9a',track:1.48},
  'sx-6':{calibre:.094,barrel:1.6,wheel:1.4,wood:'#8b8f8c',track:1.42},
  'ru-12':{calibre:.1204,barrel:1.98,wheel:1.4,wood:'#4f6b46',track:1.5},
  'ru-6':{calibre:.0956,barrel:1.63,wheel:1.35,wood:'#4f6b46',track:1.48},
  'ru-unicorn':{calibre:.155,barrel:1.63,wheel:1.4,wood:'#4f6b46',track:1.5,unicorn:true},
  'half-cartaun':{calibre:.148,barrel:2.85,wheel:1.6,wood:'#7a5a3a',track:1.7},
  'us-napoleon':{calibre:.117,barrel:1.68,wheel:1.45,wood:'#6b7048',track:1.52,block:true,profile:'smooth'},
  'us-ordnance':{calibre:.076,barrel:1.75,wheel:1.45,wood:'#6b7048',track:1.52,block:true,profile:'ordnance'},
  'us-parrott-10':{calibre:.0737,barrel:1.88,wheel:1.45,wood:'#6b7048',track:1.52,block:true,profile:'parrott'},
  'us-parrott-20':{calibre:.0932,barrel:2.13,wheel:1.52,wood:'#6b7048',track:1.55,block:true,profile:'parrott'},
  'fr-lahitte':{calibre:.0865,barrel:1.6,wheel:1.4,wood:'#5d6b45',track:1.45,block:true,profile:'smooth'},
  'pr-c64':{calibre:.0785,barrel:1.94,wheel:1.4,wood:'#5a7088',track:1.45,profile:'krupp'},
  'se-3':{calibre:.066,barrel:1.22,wheel:1.2,wood:'#7a5a3a',track:1.3,plain:true},
  'pr-12-heavy':{calibre:.118,barrel:2.72,wheel:1.45,wood:'#5f7f9a',track:1.52},
  'pr-3':{calibre:.0745,barrel:1.29,wheel:1.25,wood:'#5f7f9a',track:1.42},
  'gb-armstrong':{calibre:.0762,barrel:2.13,wheel:1.52,wood:'#6b7078',track:1.55,block:true,profile:'armstrong'},
  'en-culverin':{calibre:.132,barrel:3.33,wheel:1.5,wood:'#7a5a3a',track:1.6},
  'en-saker':{calibre:.0927,barrel:2.11,wheel:1.35,wood:'#7a5a3a',track:1.45},
  'en-falcon':{calibre:.0635,barrel:1.83,wheel:1.25,wood:'#7a5a3a',track:1.35,plain:true},
  'en-pocket-pistol':{calibre:.121,barrel:7.32,wheel:1.75,wood:'#6f5339',track:1.75},
  'cn-verbiest':{calibre:.125,barrel:3.15,wheel:1.4,wood:'#7c3b2c',track:1.5},
  'se-leather':{calibre:.066,barrel:1.8,wheel:1.1,wood:'#7a5a3a',track:1.2,plain:true,metal:['#4b3226','leather']},
  'ru-shuvalov':{calibre:.13,barrel:1.27,wheel:1.35,wood:'#7f2f27',track:1.48,howitzer:true,oval:[.178,.076]},
  'fr-24':{calibre:.153,barrel:3.23,wheel:1.6,wood:'#5d6b45',track:1.6},
  'us-whitworth':{calibre:.07,barrel:2.64,wheel:1.45,wood:'#6b7048',track:1.52,block:true,profile:'whitworth'},
  'us-gatling':{calibre:.13,barrel:1.25,wheel:1.45,wood:'#6b7048',track:1.45,block:true,profile:'gatling'},
  'de-c73':{calibre:.088,barrel:2.1,wheel:1.4,wood:'#5a7088',track:1.53,profile:'krupp'},
  'fr-bange':{calibre:.155,barrel:4.2,wheel:1.6,wood:'#66705a',track:1.6,profile:'bange'},
  'fr-long-tom':{calibre:.155,barrel:4.2,wheel:1.7,wood:'#7f8a7a',track:1.7,profile:'bange'},
  'gb-screw':{calibre:.0635,barrel:1.68,wheel:.95,wood:'#5a5f58',track:.95,profile:'screw'},
  'fr-mitrailleuse':{calibre:.155,barrel:1.5,wheel:1.4,wood:'#5d6b45',track:1.45,block:true,profile:'mitrailleuse'}
}
/** fine: see landKit. A rough model has no tools and no shot beside it. */
export function buildCannon(id,fine=1){
  const c=cannons[id],k=landKit(fine),{bar,box,turned,ring,at,loft,tube,ball}=k,W=[[c.wood,...c.wood==='#c29a3c'?['#b88f33']:[]],'paint'],bronze={ordnance:['#33363a','iron'],parrott:['#2b2b2d','iron'],krupp:['#6d737a','metal'],armstrong:['#3a3d40','iron'],whitworth:['#33363a','iron'],bange:['#4a4e4f','iron'],screw:['#3a3d40','iron'],gatling:['#a97b3c','metal']}[c.profile]||c.metal||['#b0803a','metal'],R=c.wheel/2,cal=c.calibre,L=c.barrel,half=c.track/2
  const axle=[0,R,0],trunnion=R+.24,tilt=c.howitzer?.2:.045
  // Wheels with twelve or fourteen spokes, dished a little outwards
  for(const s of [-1,1])k.wheels([0,R,s*half],R,()=>at([0,R,s*half],[0,0,0],()=>{
    const n=c.wheel>1.5?14:12
    ring([0,0,0],R-.035,.034,W,[],56);ring([0,0,0],R-.008,.013,iron,[],56);for(const z of [-.022,.022])ring([0,0,z],R-.008,.011,iron,[],56)
    for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;bar([Math.cos(a)*.09,Math.sin(a)*.09,-s*.03],[Math.cos(a)*(R-.05),Math.sin(a)*(R-.05),0],.024,W,.02,10);const b=i/n*Math.PI*2;ball([Math.cos(b)*(R-.035),Math.sin(b)*(R-.035),s*.036],.012,iron,{n:6})}
    at([0,0,0],[0,-s*Math.PI/2,0],()=>{turned([[-.17,.055],[-.15,.085],[-.05,.11],[.05,.11],[.15,.085],[.18,.06],[.18,0]],W);for(const x of [-.15,-.06,.06,.15])turned([[x-.012,.09],[x-.012,x*x>.01?.092:.114],[x+.012,x*x>.01?.092:.114],[x+.012,.09]],iron)})
  }))
  bar([0,R,-half-.2],[0,R,half+.2],.035,iron);box([0,R,0],[.13,.14,half*2-.32],W)
  // Carriage: two cheeks, or the single block trail of the British
  const trail=c.block?-2.25:-2.35-L*.12,gap=cal*1.35+.05,end=.13
  if(c.block){
    for(const s of [-1,1])loft([-.035,.035].map(z=>[[.34,R+.02],[.3,trunnion+.03],[-.12,trunnion+.05],[-.62,R+.02],[-.62,R-.16],[.1,R-.08]].map(([x,y])=>[x,y,s*gap+z])),W)
    loft([[-.45,R-.2,.19,.11],[-1.3,.42,.15,.1],[trail,end-.05,.1,.07]].flatMap(([x,y,h,w])=>[[[x,y,-w],[x,y+h,-w],[x,y+h,w],[x,y,w]]]),W);loft([[.2,R-.12,.16,.12],[-.45,R-.2,.19,.11]].map(([x,y,h,w])=>[[x,y,-w],[x,y+h,-w],[x,y+h,w],[x,y,w]]),W)
  }else{
    for(const s of [-1,1])loft([[0,-.045],[0,.045]].map(([,z])=>[[.42,R+.02],[.4,trunnion+.0],[.1,trunnion+.03],[-.15,trunnion+.03],[-.75,R+.0],[trail,end+.1],[trail-.12,end-.02],[trail-.02,end-.09],[-.8,R-.2],[.1,R-.07]].map(([x,y])=>[x,y,s*(gap+(x<-.7?.02+(-.7-x)*.02:0))+z])),W)
    for(const [x,y] of [[.3,R+.08],[-.75,R-.12],[-1.5,R-.36],[trail+.12,end]])box([x,y,0],[.12,.13,gap*2],W);if(!c.plain&&!c.howitzer||c.seat)box([-1.12,R-.08,0],[.55,c.seat?.24:.2,gap*2-.1],c.seat?['#4a3320','leather']:W,[0,0,.33])
  }
  for(const s of [-1,1]){loft([-.052,.052].map(z=>[[.18,trunnion+.03],[.12,trunnion+.085],[-.02,trunnion+.09],[-.12,trunnion+.055],[-.12,trunnion+.03]].map(([x,y])=>[x,y,s*gap+z])),iron);for(const x of c.block?[-.45]:[-.45,-.95,-1.5]){const y=c.block?R-.13:R-.05-(-x-.45)*.36;ball([x,y,s*(gap+.05+(x<-.7?.02:0))],.028,iron,{n:8})}for(const x of [-.55,.3])bar([x,trunnion-.12,s*(gap-.06)],[x,trunnion-.12,s*(gap+.07)],.018,iron)}
  bar([-.72*L*.55,R+.02,0],[-.72*L*.55,trunnion-cal*.8,0],.022,iron);for(const s of [-1,1])bar([-.72*L*.55,R+.14,s*.1],[-.72*L*.55,R+.14,0],.014,iron)
  // The end of the trail with its ring and handspike
  ring([trail-.12,end+.06,0],.07,.014,iron,[0,0,Math.PI/2]);bar([trail+.28,end+.1,0],[trail-.72,end+.45,0],.026,tan,.02,10);box([trail,end+.02,0],[.2,.05,c.block?.2:gap*2+.12],iron)
  // Barrel, from the knob at the breech to the swelling of the muzzle
  const wall=cal*(c.howitzer?.78:.92),q=c.howitzer||c.unicorn?.42:.43,modern=c.profile
  at([0,trunnion+.01,0],[0,0,tilt],()=>{
    const b=-L*q,m=L*(1-q),r=x=>cal/2+x,many=['mitrailleuse','gatling'].includes(modern)
    k.muzzle([m,0,0],many?.013:cal,many?'burst':'gun')
    // Smooth barrels of the 19th century: Napoleon and La Hitte, the slim Ordnance rifle, the Parrott with its band, Krupp's breech-loader
    if(modern){
      const outline={
        smooth:[[0,1],[.3,.97],[.36,.9],[.92,.62],[.95,.63],[.985,.74],[1,.7]],
        ordnance:[[0,1.12],[.2,1.18],[.4,1.02],[.7,.72],[1,.58]],
        parrott:[[0,1.32],[.004,1.38],[.17,1.38],[.175,1.08],[.4,1],[.93,.68],[.95,.68],[.98,.78],[1,.74]],
        armstrong:[[0,.9],[.05,.9],[.052,1.2],[.2,1.2],[.205,1.02],[.42,.95],[.425,.72],[1,.45]],
        mitrailleuse:[[0,.35],[.3,.35],[.31,.42],[.36,.42],[.37,.32],[.9,.2],[.91,.28],[1,.28]],
        whitworth:[[0,1.5],[.05,1.5],[.052,1.15],[.36,1.1],[.7,.8],[1,.55]],
        bange:[[0,1],[.12,1],[.122,1.12],[.24,1.12],[.245,.98],[.42,.92],[.425,.78],[.98,.42],[.985,.55],[1,.55]],
        screw:[[0,1.2],[.03,1.35],[.36,1.25],[.365,1.55],[.43,1.55],[.435,1],[1,.62]],
        gatling:[[0,.42],[.34,.42],[.35,.5],[.38,.5]],
        krupp:[[0,1.06],[.24,1.06],[.245,.98],[.44,.95],[.445,.82],[1,.55]]
      }[modern].map(([x,s])=>[b+L*x,cal/2+wall*s*(modern==='ordnance'?1.05:1)]),knob=['krupp','armstrong','mitrailleuse','whitworth','bange','gatling'].includes(modern)?[[b,0]]:[[b-cal*1.35,0],[b-cal*1.2,cal*.3],[b-cal*.95,cal*.36],[b-cal*.7,cal*.26],[b-cal*.5,cal*.26],[b-cal*.3,cal*.6],[b-cal*.08,outline[0][1]*.9]]
      if(modern==='mitrailleuse'){
        // 25 barrels in five rows inside a bronze casing, a block with a plate of cartridges behind, and the crank
        turned([...knob,...outline,[m,0]],bronze,{n:44});for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)turned([[m,0],[m,.0095],[m+.004,.0095],[m+.004,0]],['#17130f','iron'],{centre:[0,i*.027,j*.027],n:10})
        for(const s of [-1,1])box([b-.1,0,s*.115],[.62,.2,.035],bronze);box([b-.3,0,0],[.2,.2,.2],['#54585c','iron']);box([b-.09,.02,0],[.03,.2,.17],['#b08d45','metal']);bar([b-.38,0,0],[b-.62,0,0],.02,['#54585c','iron']);bar([b-.6,-.13,0],[b-.6,.13,0],.014,['#54585c','iron']);bar([b-.6,.13,0],[b-.7,.13,0],.018,tan)
      }else if(modern==='gatling'){
        // Six barrels turn between two plates, driven by the crank at the side; the cartridges fall from a hopper
        turned([...knob,...outline,[b+L*.38,0]],bronze,{n:36})
        for(let i=0;i<6;i++){const a=i*Math.PI/3,y=Math.cos(a)*.042,z=Math.sin(a)*.042;bar([b+L*.3,y,z],[m,y,z],.015,['#54585c','iron'],.0125,14);turned([[m,0],[m,.0075],[m+.003,.0075],[m+.003,0]],['#17130f','iron'],{centre:[0,y,z],n:10})}
        for(const x of [.62,.95])turned([[b+L*x,0],[b+L*x,.066],[b+L*x+.02,.066],[b+L*x+.02,0]],bronze,{n:28});bar([b+L*.3,0,0],[m+.02,0,0],.012,['#54585c','iron'])
        box([b+L*.24,.15,.03],[.1,.16,.045],bronze);box([b+L*.24,.27,.03],[.085,.2,.03],['#8d8a80','metal']);bar([b+.12,0,.1],[b+.12,0,.24],.016,['#54585c','iron']);bar([b+.12,0,.23],[b+.12,-.16,.23],.013,['#54585c','iron']);bar([b+.12,-.16,.23],[b+.12,-.16,.33],.017,tan)
      }else turned([...knob,...outline,[m,cal/2],[m-cal*1.6,cal*.49]],bronze,{n:44});if(!['mitrailleuse','gatling'].includes(modern))turned([[m-cal*1.6,0],[m-cal*1.55,cal*.495]],['#17130f','iron'])
      // Armstrong: a hollow screw behind presses a block that is lifted out at the top
      if(modern==='armstrong'){bar([b,0,0],[b-.13,0,0],cal*.75,bronze,cal*.75,24);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;bar([b-.1,0,0],[b-.1,Math.cos(a)*.2,Math.sin(a)*.2],.013,bronze)}box([b+.13,cal*1.2,0],[.09,.12,.085],['#54585c','iron']);ring([b+.13,cal*1.2+.09,0],.035,.009,['#54585c','iron'])}
      // The breech opens to the side: a screwed cap (Whitworth), a block with a cut screw (de Bange)
      if(modern==='whitworth'){turned([[b-.07,0],[b-.07,cal*1.5],[b,cal*1.6]],['#54585c','iron'],{n:28});for(const s of [-1,1])bar([b-.035,0,s*cal*1.4],[b-.035,0,s*cal*2.8],.013,['#54585c','iron']);box([b+.03,0,cal*1.85],[.14,.09,.05],bronze)}
      if(modern==='bange'){turned([[b-.05,0],[b-.05,cal*.85],[b,cal*.95]],['#7b8085','metal'],{n:32});bar([b-.07,cal*.1,0],[b-.09,cal*1.05,cal*.35],.018,['#7b8085','metal']);box([b+.02,0,cal*1.45],[.1,.22,.09],bronze);for(const x of [.05])tube([[x-.16,r(wall)*.85,0],[x-.13,r(wall)*.85+.12,0],[x+.13,r(wall)*.85+.12,0],[x+.16,r(wall)*.85,0]],[.02,.02,.02,.02],bronze,{n:8})}
      bar([0,0,-gap-.07],[0,0,gap+.07],cal*.44,bronze,cal*.44,20)
      // The wedge that closes the breech slides in from the side.
      if(modern==='krupp'){box([b+cal*1.6,0,0],[cal*1.5,cal*2.3,cal*3.3],bronze);bar([b+cal*1.6,0,cal*1.6],[b+cal*1.6,0,cal*2.3],cal*.5,['#54585c','iron'],cal*.5,16);bar([b+cal*1.6,-cal*.6,cal*2.3],[b+cal*1.6,cal*.6,cal*2.3],cal*.12,['#54585c','iron'])}
      return
    }
    const rows=[[b-cal*1.35,0],[b-cal*1.3,cal*.2],[b-cal*1.0,cal*.33],[b-cal*.7,cal*.3],[b-cal*.5,cal*.16],[b-cal*.35,cal*.2],[b-cal*.2,cal*.7],[b-.01,r(wall)*.98],[b,r(wall)*1.08],[b+cal*.28,r(wall)*1.08],[b+cal*.34,r(wall)*.99]]
    if(c.unicorn)rows.push([b+L*.3,r(wall)*.86],[b+L*.3,r(wall)*.93],[b+L*.33,r(wall)*.93],[b+L*.34,r(wall)*.76],[b+L*.7,r(wall)*.7],[b+L*.7,r(wall)*.76],[b+L*.72,r(wall)*.76],[b+L*.73,r(wall)*.67])
    else rows.push([b+L*.28,r(wall)*.92],[b+L*.28,r(wall)*.98],[b+L*.3,r(wall)*.98],[b+L*.31,r(wall)*.86],[-cal,r(wall)*.83],[b+L*.56,r(wall)*.78],[b+L*.56,r(wall)*.84],[b+L*.58,r(wall)*.84],[b+L*.59,r(wall)*.74])
    rows.push([m-cal*1.5,r(wall)*(c.howitzer?.8:.62)],[m-cal*1.42,r(wall)*.7],[m-cal*1.3,r(wall)*.62],[m-cal*.35,r(wall)*(c.howitzer?.88:.8)],[m-cal*.12,r(wall)*(c.howitzer?.9:.82)],[m,r(wall)*.68],[m,cal/2],[m-cal*1.6,cal*.49])
    if(c.oval)rows.splice(-2,2,[m,0]);turned(rows,bronze,{n:44});if(!c.oval)turned([[m-cal*1.6,0],[m-cal*1.55,cal*.495]],['#17130f','iron'])
    // The mouth of the secret howitzer is wider than high and spreads its small shot
    if(c.oval)ball([m+.001,0,0],[.006,c.oval[1]/2,c.oval[0]/2],['#17130f','iron'],{n:24})
    bar([0,0,-gap-.07],[0,0,gap+.07],cal*.44,bronze,cal*.44,20)
    if(!c.howitzer||c.seat)for(const s of [-1,1])tube([[cal*.9,r(wall)*.74,s*cal*.42],[cal*.7,r(wall)*.74+cal*.62,s*cal*.55],[-cal*.6,r(wall)*.76+cal*.62,s*cal*.55],[-cal*.9,r(wall)*.76,s*cal*.42]],[.018,.018,.018,.018],bronze,{n:8,across:[0,0,1]})
    turned([[0,.016],[.025,.016],[.025,0]],bronze,{centre:[b+cal*.9,r(wall)*.96,0],turn:[0,0,Math.PI/2],n:12})
  })
  if(fine<1)return k.made(1)
  // Rammer and sponge at the side, a bucket under the axle and a few shot on the ground
  const side=gap+.12;bar([-1.75,R-.42,side],[.35,R+.1,side],.017,tan,.017,10);bar([.35,R+.1,side],[.52,R+.142,side],cal*.42,['#c9bfa5','fur'],cal*.42,14);bar([-1.75,R-.42,side],[-1.88,R-.452,side],cal*.4,tan,cal*.4,14)
  bar([.16,R-.34,.0],[.16,R-.12,.0],.1,['#5b4128','wood'],.115,16);tube([[.16,R-.12,-.1],[.16,R+.0,0],[.16,R-.12,.1]],[.007,.007,.007],iron,{n:6})
  if(modern==='mitrailleuse')k.stays(()=>{
    // Two spare plates with their 25 cartridges
    for(const x of [.2,.55]){box([x,.03,half+.62],[.2,.06,.2],bronze);for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)bar([x+i*.034,.06,half+.62+j*.034],[x+i*.034,.12,half+.62+j*.034],.009,['#8d8a80','metal'],.005,8)}
  })
  if(['mitrailleuse','gatling'].includes(modern))return k.made(1.6)
  if(['ordnance','parrott','krupp','armstrong','whitworth','bange','screw'].includes(modern)||id==='fr-lahitte'){
    // Long shells for rifled barrels
    k.stays(()=>{for(const i of [0,1,2,3])turned([[0,0],[0,cal*.48],[cal*1.35,cal*.48],[cal*1.9,cal*.34],[cal*2.25,cal*.08],[cal*2.27,0]],iron,{centre:[.3+i*cal*1.4,0,half+.62],turn:[0,0,Math.PI/2]})})
    return k.made(1.6)
  }
  const pile=cal/2,px=.35,pz=half+.62;k.stays(()=>{for(const [i,j,l] of [[0,0,0],[1,0,0],[2,0,0],[.5,.87,0],[1.5,.87,0],[1,1.73,0],[.5,.29,1],[1.5,.29,1],[1,1.15,1],[1,.58,2]])ball([px+i*cal,pile+l*cal*.816,pz+j*cal],pile,iron,{n:18})})
  return k.made(1.6)
}
