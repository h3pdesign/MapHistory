import {cup,eyes,horn,leaf,orb,topAt,walk} from './creature.js'
import {SphereGeometry as Knob} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {beast,features,crest,ear,part,scaled,limb,slender,sole,tone,trunk,wave} from './beasts.js'

const {sin,cos,max,min,abs,PI}=Math
const claw=(bone,x,y,z,l,colour='#2a2420')=>[bone,horn([[x,y,z,l*.28],[x+l*.6,y-l*.05,z,l*.2],[x+l,max(.004,y-l*.4),z,l*.03]],7,7),{colour,rough:.4}]
const teeth=(bone,rows,colour='#efe6cf')=>rows.map(([x,y,z,l,down=1])=>[bone,horn([[x,y,z,abs(l)*.2],[x-.1*l,y-down*l*.6,z,abs(l)*.14],[x-.25*l,y-down*l,z,abs(l)*.02]],6,5),{colour,rough:.25,both:true}])

/** Big cats, wolves with stripes and bears. */
export function smilodon(){
  return beast({colour:'#b98d5c',belly:'#e9dcc0',fine:145,body:[[-.34,.93,.54,.15],[-.15,.96,.53,.165],[.08,1,.47,.185],[.3,1.06,.43,.195],[.48,1.06,.47,.17]],neck:[[.52,.8,0,.235,.75],[.72,.9,0,.195,.8],[.86,.98,0,.17,.88]],
    head:[[.94,1.02,0,.15,.95],[1.06,1.01,0,.125,.95],[1.2,.945,0,.09,1.02],[1.255,.935,0,.076,1.02]],jaw:[[1.01,.92,0,.105,.85],[1.14,.85,0,.058],[1.2,.83,0,.048]],
    fore:[[.6,.74,.15],[.42,.5,.16],[.48,.19,.16],[.53,.065,.16,.068]],hind:[[-.36,.72,.11],[-.22,.48,.14],[-.46,.22,.14],[-.37,.058,.14,.058]],
    foreLeg:[[.84,.33,.74,.12,.11],[.66,.32,.755,.14,.11],[.5,.36,.66,.155,.09],[.38,.385,.62,.16,.075],[.26,.41,.6,.16,.066],[.17,.425,.6,.16,.064],[.11,.44,.6,.16,.066]],
    hindLeg:[[.74,-.545,-.16,.09,.12],[.6,-.54,-.13,.115,.115],[.47,-.5,-.15,.135,.095],[.36,-.47,-.23,.14,.07],[.27,-.49,-.33,.14,.055],[.2,-.51,-.385,.14,.048],[.13,-.475,-.365,.14,.046],[.085,-.455,-.355,.14,.052]],tail:[[-.52,.85,0,.055],[-.62,.74,0,.045],[-.69,.66,0,.028]],
    eye:[1.128,1.045,.077,.0145,'#c79a2f',{pupil:'round',face:[.8,.08,.6]}],face:{lips:.45,nose:0,cheek:1.2,brow:.8},claws:[4,.045],whisk:[.17,'#f4efe2'],coat:{size:.018,paint(x,y,z,q){q.lerp(tone('#7d5632'),part(.35,.8,wave(x,y,z,24))*.5*part(.35,.6,y))}},
    extras:[ear([.92,1.13,.095],.09,.1,.35,'#a97f50',{round:2.4,inner:'#d8bd97'}),['head',orb(1.322,.97,0,.022,.8,.8,1.4),{colour:'#4a2f28'}],['head',horn([[1.24,.91,.047,.02],[1.26,.8,.049,.017],[1.23,.67,.049,.004]],9,14),{colour:'#f1e8d0',rough:.22,both:true}]],
    stride:{far:.4,quick:.8,lift:.015},actName:['Open the jaws','Maul aufreißen'],act(pose,go,t){pose('jaw',{z:-1.5*go});pose('head',{z:.35*go+sin(t*.9)*.03})}})
}
export function cat({tiger=false}={}){
  const c=tiger?'#c9732c':'#c39a63',white='#efe6d2'
  // Measured on Muybridge's walking lioness and tiger.
  return scaled(beast({colour:c,belly:white,fine:160,muscle:.95,face:{lips:.4,nose:0,cheek:1.2,brow:.8},body:[[-.36,.965,.565,.13],[-.2,.985,.575,.145],[.02,.97,.5,.165],[.25,.94,.455,.17],[.45,.93,.42,.15],[.57,.92,.5,.125]],neck:[[.57,.725,0,.185,.72],[.73,.775,0,.162,.8],[.86,.815,0,.142,.92]],
    head:[[.9,.85,0,.15,.95],[1,.845,0,.128,.95],[1.13,.785,0,.092,.98],[1.185,.765,0,.083,1.03]],jaw:[[.95,.735,0,.11,.88],[1.09,.685,0,.072,.95],[1.15,.678,0,.06]],
    fore:[[.62,.68,.11],[.47,.47,.125],[.52,.17,.125],[.56,.054,.125,.056]],hind:[[-.36,.74,.09],[-.24,.48,.12],[-.47,.24,.125],[-.375,.05,.125,.052]],
    foreLeg:[[.76,.4,.72,.1,.085],[.62,.39,.735,.115,.085],[.48,.41,.66,.125,.07],[.36,.435,.615,.125,.056],[.24,.455,.595,.125,.049],[.16,.465,.59,.125,.048],[.1,.475,.6,.125,.05]],
    hindLeg:[[.78,-.565,-.2,.07,.1],[.64,-.56,-.16,.095,.1],[.5,-.52,-.16,.115,.085],[.39,-.485,-.245,.125,.065],[.3,-.5,-.34,.125,.049],[.23,-.52,-.405,.125,.043],[.14,-.485,-.385,.125,.039],[.08,-.465,-.37,.125,.045]],
    tail:[[-.53,.87,0,.05],[-.64,.66,0,.037],[-.74,.42,0,.033],[-.9,.27,0,.03],[-1.1,.3,0,.02]],
    eye:[1.078,.878,.074,.0145,'#c2912f',{pupil:'round',face:[.85,.08,.5]}],claws:[4,.03],whisk:[.17,'#f4efe2'],
    extras:[ear([.885,.955,.095],.095,.105,.4,tiger?'#1c1410':'#a87f4e',{round:2.8,inner:'#e2cfae'}),['head',orb(1.26,.808,0,.024,.75,.75,1.4),{colour:'#7a4338',rough:.45}],...tiger?[]:[['tailLow',crest([[-1.04,.29,0,.02],[-1.13,.32,0,.045],[-1.21,.35,0,.008]],.9),{colour:'#3a271a',coat:{kind:'shaggy',size:.012}}]]],
    coat:{size:.014,paint(x,y,z,q,up){
      const face=x>1.04&&(y<.715&&abs(z)<.09||x>1.15&&y<.735);if(face)q.lerp(tone(white),.85)
      if(tiger&&abs(x-1.085)<.035&&y>.895&&y<.93&&abs(z)>.04)q.lerp(tone(white),.8)
      if(!tiger)return
      const head=x>.88,ring=x<-.585,k=ring?sin((x*.55-y*.75)*46):head?sin((y*1.2+abs(z)*1.6-x*.3)*62+sin(x*30)*.8):sin(x*37+sin(y*11+z*4)*1.3+sin(x*7)*1.1)*(.75+.5*wave(x,y,z,9)),leg=y<.46&&!ring
      const l=leg?sin(y*52+sin(x*14)*1.4)*(.7+.4*wave(x,y,z,12)):k
      q.lerp(tone('#17100c'),part(leg?.62:head?.5:.32,leg?.8:head?.75:.62,l)*(face?0:head&&x>1.1?.15:.95)*(leg?part(.06,.14,y)*.85:1)*(up<-.55?.35:1))
    }},stride:{far:.42,quick:.8,lift:.012},calm:{neck:.07,tail:.25},actName:['Yawn','Gähnen'],act(pose,go,t){pose('jaw',{z:-.95*go});pose('head',{z:.35*go+sin(t*.9)*.03})}}),tiger?1.08:1)
}
export function thylacine(){
  return beast({colour:'#b9925f',belly:'#e0caa0',fine:150,body:[[-.33,.545,.345,.075],[-.17,.562,.345,.085],[.03,.56,.31,.1],[.2,.568,.28,.1],[.29,.558,.31,.083]],...slender(.25,-.32,1,.93),neck:[[.29,.455,0,.105,.76],[.39,.535,0,.085,.82],[.46,.595,0,.075,.95]],
    head:[[.5,.625,0,.078,.95],[.58,.615,0,.06],[.69,.585,0,.039],[.745,.578,0,.031]],jaw:[[.53,.585,0,.052],[.65,.553,0,.024],[.71,.548,0,.018]],
    // The tail is thick at its root, like that of a kangaroo.
    tail:[[-.38,.47,0,.078],[-.58,.395,0,.048],[-.77,.32,0,.028],[-.94,.27,0,.013]],face:{lips:.6,nose:0,mouth:1.5},eye:[.585,.643,.044,.0095],claws:[4,.013],whisk:[.06,'#3a2c1c'],
    extras:[ear([.48,.68,.047],.078,.066,.28,'#a57e4e',{round:2,inner:'#c9a583'}),['head',orb(.774,.59,0,.0135),{colour:'#120d0a',rough:.3}]],
    coat:{size:.012,paint(x,y,z,q){if(x<.1&&x>-.52)q.lerp(tone('#2c1c10'),part(.35,.75,sin(x*66+sin(y*14)))*part(.1,-.2,x)*part(.41+x*.05,.52,y)*.95)}},
    stride:{far:.45,quick:1.2,lift:.01},calm:{neck:.08,tail:.06},actName:['Open the jaws','Maul aufreißen'],act(pose,go,t){pose('jaw',{z:-1.3*go});pose('head',{z:.3*go})}})
}
export function bear({colour='#5b3d24',size=1,hump=.1,panda=false,polar=false}={}){
  // The polar bear has a long neck and a high rump, the panda a round head on a short neck.
  const c=panda?'#efe9dc':polar?'#ece3cc':colour,X=polar?.2:panda?-.02:.05,Y=polar?-.1:-.14
  return scaled(beast({colour:c,fine:145,muscle:.6,body:[[-.55,polar?1.16:1.07,.52,.28],[-.2,polar?1.17:1.11,.49,.32],[.15,1.12,.47,.34],[.43,1.15+hump*.8,.49,.3],[.6,1.1,.55,.24]],
    neck:[[.62,.84,0,.27,.8],[.8+X*.5,.89,0,.225,.85],[.97+X,1.0+Y,0,.19,.92]],head:[[1.04+X,1.07+Y,0,panda?.215:polar?.175:.19,1.04],[1.17+X,1.03+Y,0,panda?.18:.145,1.02],[1.31+X,.965+Y,0,.096,.95],[1.41+X,.95+Y,0,.08,.95]],jaw:[[1.12+X,.95+Y,0,.13,.92],[1.28+X,.885+Y,0,.068],[1.37+X,.875+Y,0,.056]],face:{lips:.45,nose:0,cheek:panda?1.5:1.1,brow:.8},
    fore:[[.66,.82,.19],[.46,.55,.22],[.5,.16,.22],[.57,.075,.22,.08]],hind:[[-.55,.8,.16],[-.38,.5,.2],[-.64,.14,.2],[-.48,.068,.2,.072]],
    foreLeg:[[.95,.32,.84,.16,.17],[.75,.32,.86,.19,.165],[.55,.35,.75,.21,.14],[.4,.38,.68,.22,.12],[.26,.4,.655,.22,.105],[.16,.405,.65,.22,.1],[.11,.43,.64,.22,.098]],
    hindLeg:[[.82,-.85,-.26,.13,.2],[.66,-.84,-.22,.165,.185],[.5,-.8,-.23,.19,.16],[.36,-.77,-.33,.2,.13],[.24,-.76,-.44,.2,.105],[.14,-.74,-.5,.2,.088],[.088,-.72,-.56,.2,.08]],tail:[[-.83,.93,0,.07],[-.89,.87,0,.05],[-.91,.84,0,.035]],
    eye:[1.262+X,1.083+Y,.074,.0155,'#2a160b',{face:[.75,.15,.65],lid:panda?'#060505':'#17110d'}],claws:[5,panda?.045:.07,panda?'#0c0a09':polar?'#3a3632':'#3b2d20'],
    extras:[ear([.99+X,(polar?1.18:1.2)+Y,.125],polar?.085:.115,polar?.1:.13,.45,panda?'#15110f':c,{round:2.8,inner:panda?'#0f0c0a':polar?'#b9ab90':'#6b5240'}),['head',orb(1.482+X,.985+Y,0,.034,.6,.75,1.2),{colour:'#110d0b',rough:.3}]],
    coat:{kind:'fur',size:.03,deep:1.3,paint(x,y,z,q){if(panda){if(y<.57&&x<.9||x>.32&&x<.72)q.lerp(tone('#15110f'),.96);const u=x-1.235-X,v=y-1.05-Y;if(Math.hypot((u*.75+v*.66)/.075,(v*.75-u*.66)/.048)<1&&abs(z)>.045)q.lerp(tone('#15110f'),.95)}else if(!polar)q.lerp(tone('#2c1c10'),part(.6,.2,y)*.7)}},
    stride:{far:.34,quick:.7,lift:.015},calm:{neck:.08},actName:['Growl','Brummen'],act(pose,go,t){pose('jaw',{z:-.6*go});pose('head',{z:.25*go})}}),size)
}
export function elk(){
  // The shovel of an antler with its tines, bent like a bowl.
  const palm=()=>{
    const at=(u,v,r)=>{const b=(u-.5)**2*.22+v*v*.12;return [1.02-u*.34+v*.1-b*.5,2.6+u*.22+v*.95+b*.35,.56+u*.92-v*.12,r]}
    const sheet=leaf([[-.06,-.05],[.25,-.2],[.62,-.18],[.95,.04],[1.08,.34],[.9,.5],[.6,.42],[.3,.28],[.06,.1],[-.06,-.05]],[0,0,0],[1,0,0],[0,1,0],.045),p=sheet.attributes.position
    for(let i=0;i<p.count;i++){const [x,y,z]=at(p.getX(i),p.getY(i),0);p.setXYZ(i,x+p.getZ(i),y,z)}
    sheet.computeVertexNormals()
    const plain=sheet.toNonIndexed();plain.deleteAttribute('uv')
    const tines=[[.12,.14,.1,.5],[.36,.28,.34,.72],[.6,.38,.62,.92],[.82,.44,.92,1.02],[1,.36,1.24,.86],[1.02,.12,1.34,.46],[.8,-.1,1.12,-.12]].map(([u,v,a,b])=>{const g=horn([at(u*.86+.04,v*.7,.036),at(u,v,.034),at((u+a)/2+.01,(v+b)/2-.03,.024),at(a,b,.004)],10,16).toNonIndexed();return g})
    return mergeGeometries([plain,...tines])
  }
  // Legs and trunk after Muybridge's wapiti, with the high shoulders of the giant deer.
  return beast({colour:'#8a5f3c',belly:'#cbb18a',fine:175,body:[[-.6,1.86,1.2,.25],[-.25,1.87,1.1,.29],[.15,1.94,1,.32],[.47,2.1,.97,.27],[.64,2.02,1.12,.21]],
    neck:[[.7,1.66,0,.33,.6],[.96,1.91,0,.24,.64],[1.14,2.13,0,.172,.78]],head:[[1.18,2.26,0,.14,.85],[1.36,2.16,0,.113,.8],[1.58,2.02,0,.072,.85],[1.66,1.98,0,.062,.95]],jaw:[[1.25,2.11,0,.105,.7],[1.5,1.95,0,.048],[1.6,1.92,0,.036]],
    fore:[[.78,1.5,.15],[.56,1.1,.18],[.62,.6,.18],[.655,.085,.18,.046]],hind:[[-.6,1.45,.14],[-.4,1.08,.18],[-.84,.66,.17],[-.79,.085,.17,.046]],
    foreLeg:[[1.6,.36,.92,.13,.14],[1.35,.38,.92,.16,.13],[1.12,.43,.78,.18,.1],[.9,.5,.72,.18,.07],[.66,.555,.695,.18,.052],[.58,.56,.69,.18,.05],[.45,.585,.665,.18,.035],[.26,.585,.66,.18,.033],[.19,.575,.675,.18,.042],[.13,.6,.685,.18,.037]],
    hindLeg:[[1.6,-.92,-.3,.11,.19],[1.3,-.91,-.25,.15,.17],[1.08,-.85,-.29,.17,.12],[.88,-.83,-.5,.18,.08],[.74,-.9,-.68,.175,.055],[.65,-.925,-.73,.17,.05],[.5,-.87,-.76,.17,.038],[.28,-.865,-.765,.17,.035],[.19,-.87,-.75,.17,.043],[.13,-.84,-.745,.17,.038]],
    tail:[[-.9,1.7,0,.05],[-.96,1.6,0,.045],[-.97,1.52,0,.02]],hoof:'#2a221c',face:{lips:.25,nose:0},eye:[1.35,2.225,.083,.018],
    extras:[ear([1.1,2.35,.1],.2,.1,1.3,'#7b5233',{round:1.3,open:[.8,.3,.3]}),['head',orb(1.7,2.0,0,.036,.7,.8,1.2),{colour:'#1a1310',rough:.35}],
      // Antlers that span more than three metres.
      ['head',horn([[1.17,2.37,.06,.045],[1.12,2.47,.3,.045],[1.02,2.6,.6,.06]],10,12),{colour:'#b9a079',rough:.7,both:true}],
      ['head',palm(),{colour:'#b9a079',rough:.7,both:true}],['head',horn([[1.14,2.44,.24,.03],[1.32,2.44,.33,.024],[1.46,2.56,.38,.005]],10,14),{colour:'#c4ad88',rough:.65,both:true}]],
    coat:{size:.018,deep:.7,paint(x,y,z,q){q.lerp(tone('#d9c7a5'),part(.5,.75,x)*part(1.6,2,y)*part(1.12,.9,x)*.6);q.lerp(tone('#4a3220'),part(1,.5,y)*.7)}},stride:{far:.36,quick:.75,lift:.03},calm:{neck:.05}})
}
export function aurochs(){
  // Measured on Muybridge's walking ox, with the higher shoulders of a wild bull.
  return beast({colour:'#2b1c13',belly:'#4a3120',fine:155,body:[[-.9,1.74,.97,.3],[-.5,1.72,.87,.38],[0,1.71,.74,.44],[.42,1.79,.67,.4],[.66,1.8,.78,.3]],
    neck:[[.78,1.3,0,.42,.6],[1.05,1.38,0,.33,.62],[1.3,1.42,0,.245,.78]],head:[[1.4,1.48,0,.19,.92],[1.54,1.34,0,.158,.84],[1.73,1.12,0,.108,.92],[1.79,1.06,0,.094,1.05]],jaw:[[1.45,1.26,0,.14,.68],[1.64,1.06,0,.072],[1.71,1,0,.06]],
    fore:[[.85,1.15,.2],[.6,.78,.22],[.68,.42,.21],[.71,.09,.21,.068]],hind:[[-.85,1.25,.17],[-.6,.88,.22],[-1.05,.5,.2],[-.98,.09,.2,.066]],
    foreLeg:[[1.35,.4,1.05,.18,.2],[1.1,.42,1.07,.21,.18],[.85,.48,.93,.22,.14],[.65,.54,.82,.22,.1],[.46,.58,.77,.215,.077],[.4,.585,.765,.215,.074],[.3,.615,.725,.21,.052],[.2,.61,.735,.21,.058],[.14,.64,.75,.21,.052]],
    hindLeg:[[1.35,-1.28,-.55,.16,.25],[1.08,-1.26,-.45,.2,.22],[.86,-1.2,-.48,.22,.16],[.68,-1.12,-.66,.22,.1],[.55,-1.16,-.9,.21,.07],[.47,-1.17,-.94,.2,.062],[.35,-1.1,-.97,.2,.048],[.2,-1.1,-.95,.2,.058],[.14,-1.06,-.92,.2,.05]],
    tail:[[-1.24,1.58,0,.05],[-1.34,1.15,0,.03],[-1.34,.62,0,.06]],hoof:'#1b1512',face:{lips:.25,nose:1.3},eye:[1.53,1.43,.135,.02],
    extras:[ear([1.29,1.5,.17],.22,.13,2.4,'#2b1c13',{round:1.5,open:[.8,-.2,0]}),['head',horn([[1.4,1.6,.12,.065],[1.39,1.7,.36,.062],[1.52,1.78,.56,.05],[1.78,1.86,.52,.03],[1.88,2.02,.4,.006]],12,30),{colour:'#d9ccb0',rough:.35,both:true}]],
    coat:{size:.02,deep:.8,paint(x,y,z,q,up){q.lerp(tone('#a08262'),part(1.62,1.72,x)*.85);if(up>.9&&abs(z)<.05)q.lerp(tone('#8a6440'),.8)}},stride:{far:.33,quick:.75,lift:.02}})
}
export function sloth(){
  return beast({colour:'#7d5738',fine:130,body:[[-1.2,2.15,.78,.72],[-.7,2.36,.72,.85],[0,2.3,.82,.82],[.6,2.2,.97,.62],[.95,2.17,1.15,.45]],muscle:0,neck:[[1,1.82,0,.42],[1.3,1.95,0,.3],[1.48,2,0,.25]],head:[[1.52,2.02,0,.24],[1.75,1.96,0,.19],[2,1.86,0,.14,1.05]],jaw:[[1.6,1.84,0,.17],[1.9,1.74,0,.09]],
    fore:[[1.1,1.6,.4],[.8,1.05,.5],[.98,.45,.48],[1.06,.17,.46,.14]],hind:[[-1.15,1.3,.4],[-.85,.75,.5],[-1.15,.25,.48],[-.82,.18,.48,.16]],
    foreLeg:[[1.75,.5,1.4,.34,.3],[1.35,.5,1.4,.44,.27],[1,.58,1.2,.5,.21],[.7,.72,1.15,.49,.18],[.4,.82,1.16,.48,.16],[.21,.88,1.2,.47,.15]],
    hindLeg:[[1.5,-1.95,-.4,.35,.5],[1.1,-1.9,-.35,.45,.43],[.75,-1.75,-.5,.5,.33],[.45,-1.6,-.8,.49,.25],[.26,-1.5,-1.02,.48,.21]],tail:[[-1.8,1.25,0,.38],[-2.4,.7,0,.27],[-2.85,.32,0,.15],[-3.1,.2,0,.07]],eye:[1.78,2.05,.15,.028],claws:[3,.22],
    extras:[ear([1.46,2.12,.2],.12,.1,.3,'#6b4a30'),['head',orb(2.12,1.9,0,.05,.7,.8,1.3),{colour:'#2a1d16'}]],coat:{kind:'shaggy',size:.05},stride:{far:.22,quick:.45,lift:.02}})
}
export function platypus(){
  return beast({face:{mouth:0,nose:0,cheek:.6},colour:'#4a3222',belly:'#b08f63',fine:130,spine:[[-.12,.046,0,.032,1.5],[-.04,.05,0,.039,1.5],[.05,.048,0,.037,1.45],[.1,.046,0,.031,1.4]],neck:[[.1,.046,0,.03,1.4],[.125,.044,0,.0275,1.35],[.14,.043,0,.026,1.25]],head:[[.145,.043,0,.026,1.2],[.167,.039,0,.018,1.45]],jaw:[[.15,.035,0,.018,1.3],[.167,.032,0,.012,1.7]],
    fore:[[.08,.045,.035,.019],[.085,.03,.055,.014],[.095,.014,.062,.01],[.108,.007,.066,.0085,1.3]],hind:[[-.1,.045,.035,.021],[-.105,.03,.055,.013],[-.12,.013,.062,.009],[-.108,.007,.066,.008,1.2]],tail:[[-.155,.045,0,.022,1.4],[-.21,.036,0,.016,2.1],[-.265,.03,0,.011,2.4]],eye:[.155,.0605,.02,.0032],claws:[4,.007],
    extras:[['head',leaf([[0,-.024],[.02,-.027],[.045,-.031],[.06,-.02],[.063,0],[.06,.02],[.045,.031],[.02,.027],[0,.024]],[.158,.0375,0],[1,-.09,0],[0,0,1],.007),{colour:'#3b3f45',rough:.45}],['jaw',leaf([[0,-.02],[.04,-.024],[.052,0],[.04,.024],[0,.02]],[.16,.032,0],[1,-.075,0],[0,0,1],.004),{colour:'#5a5450',rough:.5}],['head',orb(.206,.0385,.006,.0022),{colour:'#111',both:true}]],
    coat:{size:.004},stride:{far:.35,quick:1.2,lift:.002},calm:{neck:.08,tail:.15}})
}
export function komodo(){
  return beast({colour:'#5f584a',belly:'#9a8c6c',fine:170,spine:[[-.42,.3,0,.12,1.1],[-.1,.3,0,.16,1.15],[.25,.3,0,.15,1.1],[.5,.34,0,.11,1.05]],neck:[[.52,.35,0,.11],[.7,.42,0,.09],[.82,.45,0,.083]],head:[[.86,.46,0,.08,.95],[.98,.45,0,.06,.95],[1.1,.43,0,.04,1.05]],jaw:[[.88,.42,0,.06],[1,.4,0,.035,1.2],[1.09,.395,0,.024,1.3]],
    fore:[[.42,.3,.11,.07],[.36,.22,.24,.05],[.42,.08,.28,.036],[.48,.03,.29,.033,1.2]],hind:[[-.4,.29,.1,.085],[-.32,.24,.25,.06],[-.46,.1,.3,.038],[-.4,.03,.31,.034,1.2]],tail:[[-.55,.3,0,.1],[-.95,.2,0,.066],[-1.35,.1,0,.04],[-1.72,.05,0,.014]],eye:[.965,.485,.045,.0105],claws:[5,.03,'#191512'],
    bones:{tongue:['head',1.05,.415,0]},extras:[['tongue',leaf([[0,-.008],[.09,-.01],[.17,-.03],[.12,0],[.17,.03],[.09,.01],[0,.008]],[1.02,.413,0],[1,-.03,0],[0,0,1],.003,false),{colour:'#d8b64a'}]],
    coat:{kind:'scale',size:.012},stride:{far:.42,quick:.8,lift:.008},calm:{neck:.1,tail:.12},actName:['Taste the air','Züngeln'],act(pose,go,t){pose.slide?.('tongue',max(0,sin(t*3))*.12*(go*.6+.4)-.13)}})
}
export function tortoise(){
  const plan=beast({muscle:.35,colour:'#5d5648',fine:130,spine:[[-.38,.42,0,.18,1.2],[0,.42,0,.2,1.3],[.3,.44,0,.16,1.2],[.36,.46,0,.14,1.1]],neck:[[.38,.46,0,.1],[.6,.68,0,.062],[.74,.94,0,.055]],head:[[.76,.98,0,.062,.95],[.83,.97,0,.052,.95],[.9,.95,0,.036]],jaw:[[.78,.945,0,.045],[.87,.925,0,.025]],
    fore:[[.32,.42,.24,.1],[.36,.28,.31,.085],[.35,.13,.31,.072],[.38,.055,.31,.075]],hind:[[-.36,.4,.23,.11],[-.32,.26,.3,.09],[-.38,.12,.3,.078],[-.35,.055,.3,.078]],tail:[[-.52,.36,0,.045],[-.6,.28,0,.03],[-.62,.2,0,.014]],eye:[.845,.99,.043,.0105],claws:[4,.04,'#191512'],
    coat:{kind:'hide',size:.018},stride:{far:.22,quick:.4,lift:.006},calm:{neck:.09,tail:.1},actName:['Pull in the neck','Hals einziehen'],act(pose,go,t){pose('neck',{z:-1.0*go+sin(t*.6)*.05});pose('neckTop',{z:1.2*go});pose('head',{z:-.2*go})}})
  // The saddle-shaped shell of the tortoises of Pinta.
  plan.chains.push(['body',.07,'#3d372c',[-.44,.5,0,.26,1.4],[-.12,.6,0,.31,1.32],[.18,.68,0,.24,1.3],[.42,.78,0,.12,1.9]],['body',.05,'#8a7a55',[-.35,.33,0,.12,2.2],[.25,.33,0,.12,2.2]])
  const old=plan.coat.paint;plan.coat.paint=(x,y,z,q,up)=>{old(x,y,z,q,up);if(y>.45&&x<.55&&x>-.75&&(x<.4||y>.62)){const u=x*5.2+sin(z*3)*.1,v=z*4.6,a=abs(u-Math.round(u)),b=abs(v-Math.round(v));q.lerp(tone('#1f1b15'),part(.42,.5,max(a,b)));q.lerp(tone('#6a5e45'),part(.3,0,max(a,b))*.5)}}
  return plan
}
/** Great dinosaurs on four feet. */
export function triceratops(){
  return beast({colour:'#7a6a4c',belly:'#b7a27a',fine:160,body:[[-1.3,2.75,1.2,.7],[-.6,2.9,1.05,.92],[.2,2.78,.98,.98],[.9,2.55,1,.8],[1.3,2.4,1.1,.6]],neck:[[1.4,1.76,0,.62],[1.9,1.8,0,.52],[2.25,1.8,0,.46]],head:[[2.4,1.78,0,.5,.85],[2.9,1.6,0,.36,.75],[3.4,1.3,0,.24,.6],[3.62,1.12,0,.15,.5]],jaw:[[2.7,1.35,0,.26,.8],[3.2,1.02,0,.15,.7],[3.45,.98,0,.09,.6]],
    fore:[[1.45,1.5,.5],[1.05,1,.64],[1.15,.42,.6],[1.28,.2,.6,.18]],hind:[[-1.4,1.9,.45],[-1.1,1.2,.54],[-1.4,.5,.52],[-1.25,.2,.52,.18]],
    foreLeg:[[1.75,.75,1.75,.42,.3],[1.3,.78,1.6,.56,.27],[.98,.85,1.42,.63,.22],[.68,.93,1.36,.62,.185],[.42,.96,1.35,.6,.175],[.25,.98,1.4,.6,.18]],
    hindLeg:[[1.95,-2.1,-.55,.36,.42],[1.5,-2,-.5,.46,.37],[1.1,-1.8,-.7,.52,.28],[.75,-1.68,-1.05,.53,.2],[.5,-1.62,-1.12,.52,.175],[.27,-1.58,-1.1,.52,.185]],tail:[[-2,1.95,0,.52],[-2.7,1.62,0,.34],[-3.4,1.34,0,.18],[-4,1.2,0,.05]],eye:[2.85,1.85,.27,.05,'#b5822a'],claws:[4,.14,'#3a3126'],
    extras:[['head',leaf([[-.9,0],[-1.02,.45],[-.78,.92],[-.36,1.18],[0,1.24],[.36,1.18],[.78,.92],[1.02,.45],[.9,0],[.45,-.2],[-.45,-.2],[-.9,0]],[2.42,1.98,0],[0,0,1],[-.85,.6,0],.1),{colour:'#8a6440',coat:{kind:'scale',size:.06}}],
      ...[-3,-2,-1,0,1,2,3].map(i=>{const a=i*.38;return ['head',horn([[2.42-.85*1.12*cos(a),1.98+.62*1.16*cos(a),sin(a)*1.02,.1],[2.42-.85*1.3*cos(a),1.98+.6*1.33*cos(a),sin(a)*1.14,.012]],8,4),{colour:'#c9b48a'}]}),
      ['head',horn([[2.72,2.05,.22,.13],[2.98,2.42,.3,.1],[3.38,2.72,.35,.06],[3.72,2.78,.34,.01]],14,24),{colour:'#d9c7a0',rough:.4,both:true}],['head',horn([[3.36,1.5,0,.12],[3.46,1.7,0,.07],[3.52,1.84,0,.01]]),{colour:'#d9c7a0',rough:.4}],['head',horn([[3.55,1.22,0,.13],[3.74,1.02,0,.08],[3.76,.84,0,.015]],12,12).scale(1,1,.6),{colour:'#4a3f2e'}]],
    coat:{kind:'scale',size:.05,paint(x,y,z,q){q.lerp(tone('#4f4630'),part(.2,.7,wave(x,y,z,3))*.6*part(1,1.8,y))}},stride:{far:.27,quick:.5,lift:.05},calm:{neck:.05,tail:.12},actName:['Lower the horns','Hörner senken'],act(pose,go,t){pose('neck',{z:-.25*go});pose('head',{z:-.4*go,y:sin(t*2.2)*.12*go})}})
}
export function stegosaurus(){
  const body=[[-1.1,3,1.35,.55],[-.6,3.15,1.2,.68],[0,2.95,1.1,.74],[.6,2.5,1.05,.66],[1.05,2.1,1.05,.5]],spine=trunk(body),neck=[[1.2,1.6,0,.44],[1.7,1.46,0,.28],[2.1,1.4,0,.19]],tail=[[-1.65,2.45,0,.45,.75],[-2.5,2.2,0,.3],[-3.3,2.05,0,.19],[-4.1,2,0,.07]]
  const plates=Array.from({length:17},(_,i)=>{
    const x=2-i*.35,s=.24+.74*Math.exp(-(((x+.75)/1.35)**2)),y=topAt(x,spine,neck,tail),slope=(topAt(x+.15,spine,neck,tail)-topAt(x-.15,spine,neck,tail))/.3,bone=x>1.7?'neck':x<-2.7?'tailLow':x<-1.95?'tail':x>.5?'chest':'body'
    return [bone,leaf([[-s*.36,0],[-s*.52,s*.45],[-s*.12,s*.95],[0,s*1.08],[s*.2,s*.85],[s*.5,s*.4],[s*.32,0],[-s*.36,0]],[x,y-s*.12-.02,i%2?.1:-.1],[1,max(-1,min(1,slope||0)),0],[0,1,i%2?.2:-.2],.045),{colour:'#a5583a',coat:{kind:'scale',size:.04}}]
  })
  return beast({colour:'#6b7048',belly:'#b0a878',fine:170,body,neck,head:[[2.2,1.39,0,.15,.85],[2.42,1.32,0,.11,.8],[2.64,1.24,0,.068,.85]],jaw:[[2.28,1.28,0,.1],[2.55,1.18,0,.052]],
    fore:[[1.2,1.4,.42],[.95,.95,.5],[1,.4,.48],[1.08,.16,.48,.13]],hind:[[-1.1,2.05,.36],[-.85,1.25,.44],[-1.05,.45,.44],[-.92,.18,.44,.15]],
    foreLeg:[[1.6,.7,1.45,.35,.22],[1.25,.72,1.38,.45,.2],[.95,.78,1.2,.5,.16],[.65,.84,1.15,.49,.135],[.38,.87,1.13,.48,.125],[.2,.88,1.17,.48,.13]],
    hindLeg:[[2.1,-1.75,-.4,.3,.36],[1.7,-1.65,-.38,.38,.32],[1.3,-1.45,-.5,.43,.25],[.95,-1.32,-.68,.45,.19],[.6,-1.25,-.8,.45,.155],[.38,-1.22,-.82,.44,.145],[.22,-1.17,-.78,.44,.15]],tail,eye:[2.38,1.39,.085,.022],claws:[3,.09,'#2f291f'],
    extras:[...plates,...[[-3.7,.55],[-4.02,.5]].map(([x,l])=>['tailLow',horn([[x,2.05,.06,.055],[x-.18,2.17,.06+l*.55,.045],[x-.36,2.3,.06+l,.006]]),{colour:'#d3c39c',rough:.4,both:true}])],
    coat:{kind:'scale',size:.045,paint(x,y,z,q){q.lerp(tone('#3f4a2c'),part(.15,.7,wave(x,y,z,3.4))*.6)}},stride:{far:.25,quick:.5,lift:.04},calm:{neck:.06,tail:.12},actName:['Swing the tail','Schwanz schlagen'],act(pose,go,t){if(go){pose('tail',{y:sin(t*3.4)*.5*go});pose('tailLow',{y:sin(t*3.4-.7)*.7*go})}}})
}
export function ankylosaurus(){
  const c='#6f6248',spine=[[-1.9,1.5,0,.62,1.35],[-.9,1.5,0,.76,1.5],[.3,1.42,0,.74,1.45],[1.2,1.32,0,.52,1.25]],plate='#8d7c5a',look={colour:plate,rough:.8,coat:{kind:'scale',size:.05},both:true},knob=(bone,x,y,z,r,look2=look)=>[bone,new Knob(1,14,7,0,PI*2,0,PI/2).scale(r*1.15,r*.6,r).rotateX(Math.atan2(z,.75)).rotateZ(.12).translate(x,y,z),look2]
  const out=[]
  // Rows of plates over the back, the greatest in the middle, spikes along the flanks.
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){const x=1.15-i*.38+(j%2)*.2,k=min(1,(x+2.6)/1.2,(1.9-x)/1),n=max(1,spine.findIndex(p=>p[0]>=x)<0?3:spine.findIndex(p=>p[0]>=x)),u=max(0,(x-spine[n-1][0])/(spine[n][0]-spine[n-1][0])),[,cy,,r,w]=spine[n-1].map((v,c)=>v+(spine[n][c]-v)*min(1,u)),a=.16+j*.36,y=cy+r*cos(a)*.97,z=r*w*sin(a)*.98;out.push(knob(x>.2?'chest':'body',x,y,z,(.17-j*.012)*(.7+.3*k)))}
  for(let i=0;i<8;i++){const x=1.2-i*.46;out.push([x>.2?'chest':'body',horn([[x,1.3,.86-abs(x+.4)*.13,.13],[x-.06,1.26,1.05-abs(x+.4)*.13,.09],[x-.16,1.25,1.26-abs(x+.4)*.14,.01]],10,8).scale(1,1,1),{...look,both:true}])}
  for(let i=0;i<5;i++)out.push(knob(i<2?'tail':'tailLow',-2.6-i*.36,1.62-i*.12,.15-i*.018,.12-i*.012))
  return beast({colour:c,belly:'#a8956d',fine:170,muscle:.8,face:{lips:.3,brow:1.3},spine,neck:[[1.45,1.25,0,.42,1.1],[1.8,1.15,0,.33,1.1],[2,1.1,0,.3,1.15]],head:[[2.1,1.1,0,.29,1.25],[2.35,1.04,0,.25,1.25],[2.62,.92,0,.18,1.2],[2.72,.88,0,.15,1.15]],jaw:[[2.2,.86,0,.2,1.15],[2.5,.76,0,.12,1.2],[2.65,.74,0,.09,1.2]],
    fore:[[1.15,1.1,.5],[.95,.7,.62],[1.02,.32,.58],[1.1,.17,.58,.155]],hind:[[-1.6,1.25,.52],[-1.4,.8,.6],[-1.65,.36,.58],[-1.52,.17,.58,.155]],
    foreLeg:[[1.2,.7,1.4,.48,.25],[.9,.72,1.3,.58,.22],[.62,.8,1.22,.6,.175],[.38,.84,1.18,.58,.155],[.2,.86,1.21,.58,.16]],
    hindLeg:[[1.35,-2.1,-.95,.48,.32],[1,-2.05,-.95,.56,.28],[.7,-1.95,-1.2,.6,.21],[.42,-1.85,-1.42,.59,.165],[.21,-1.8,-1.4,.58,.17]],tail:[[-2.5,1.4,0,.42,1.1],[-3.3,1.15,0,.26],[-4.1,.95,0,.16],[-4.85,.85,0,.13]],eye:[2.42,1.16,.27,.034,'#a06a24'],claws:[4,.11,'#332c22'],
    parts:[['tailLow',.05,plate,[-4.95,.85,.17,.22,1.1],[-5.3,.84,.16,.2,1.1]],['head',.04,plate,[2.12,1.28,.26,.1],[1.96,1.36,.4,.05]],['head',.04,plate,[2.18,.95,.33,.09],[2.06,.86,.46,.04]]],
    extras:out,coat:{kind:'scale',size:.055,paint(x,y,z,q){q.lerp(tone('#463c2a'),part(.1,.7,wave(x,y,z,3.2))*.5*part(.8,1.5,y))}},stride:{far:.24,quick:.55,lift:.03},calm:{neck:.05,tail:.12},actName:['Swing the club','Keule schwingen'],act(pose,go,t){if(go){pose('tail',{y:sin(t*3.6)*.5*go});pose('tailLow',{y:sin(t*3.6-.7)*.65*go})}}})
}
export function diplodocus(){
  return beast({colour:'#7d7660',belly:'#b9ae8e',fine:230,body:[[-1.9,4.45,2.8,.72],[-.9,4.62,2.38,1],[.4,4.42,2.22,1.05],[1.5,4.18,2.42,.85],[2,4.12,2.65,.65]],neck:[[2.4,3.5,0,.62],[4.2,4.1,0,.42],[6.4,4.75,0,.32],[8.4,5.35,0,.24]],head:[[8.55,5.4,0,.24],[8.9,5.28,0,.19],[9.2,5.12,0,.14,1.1]],jaw:[[8.7,5.2,0,.15],[9.12,5.02,0,.09]],
    fore:[[2.1,3,.6],[1.6,2.05,.72],[1.75,.95,.7],[1.8,.28,.7,.23]],hind:[[-1.8,3.4,.55],[-1.5,2.2,.68],[-1.85,.9,.66],[-1.72,.3,.66,.26]],
    foreLeg:[[3.1,1.2,2.5,.5,.35],[2.5,1.25,2.3,.65,.32],[2,1.35,2.1,.72,.27],[1.4,1.48,2.05,.71,.225],[.9,1.53,2,.7,.2],[.5,1.53,2,.7,.2],[.3,1.5,2.04,.7,.23]],
    hindLeg:[[3.45,-2.75,-.95,.42,.55],[2.7,-2.6,-.95,.58,.46],[2.1,-2.4,-1.15,.66,.36],[1.5,-2.25,-1.45,.67,.27],[1,-2.15,-1.55,.66,.23],[.55,-2.12,-1.55,.66,.23],[.33,-2.07,-1.45,.66,.26]],tail:[[-2.9,3.75,0,.62],[-5.5,3.4,0,.36],[-8.5,2.7,0,.17],[-11.5,2.2,0,.075],[-14.2,2.1,0,.03]],eye:[8.86,5.4,.17,.035],claws:[3,.16,'#3a3428'],
    // Spines of horn along the back, found with skin in Wyoming.
    extras:Array.from({length:30},(_,i)=>{const x=-6.2+i*.33,y=topAt(x,[[-1.9,3.62,0,.83],[-.9,3.5,0,1.12],[.4,3.32,0,1.1],[1.5,3.3,0,.88],[4.2,4.1,0,.42]],[[-2.9,3.75,0,.62],[-5.5,3.4,0,.36],[-8.5,2.7,0,.17]]),s=.2;return [x<-4?'tailLow':x<-2.8?'tail':x>1?'chest':'body',leaf([[-s*.35,0],[-s*.1,s],[s*.35,0],[-s*.35,0]],[x,y-.06,0],[1,0,0],[0,1,0],.03),{colour:'#5a5340'}]}),
    coat:{kind:'scale',size:.09,paint(x,y,z,q){q.lerp(tone('#565240'),part(.1,.8,wave(x,y,z,1.4))*.5)}},stride:{far:.22,quick:.35,lift:.05},calm:{neck:.035,tail:.09},actName:['Crack the tail','Schwanz peitschen'],act(pose,go,t){if(go){pose('tail',{y:sin(t*2.6)*.28*go});pose('tailLow',{y:sin(t*2.6-1)*.5*go})}}})
}
/** Dinosaurs on two legs. */
function biped({body,spine=body&&trunk(body),neck,head,jaw,arm,leg,cuts,tail,colour,belly,eye,extras=[],coat,fine=165,toes,arms=.2,quick=.7,far=.42,act,actName,claw:cl,parts=[],face={}}){
  const look=features(head,jaw,eye,colour,{mouth:0,brow:1.3,...face}),[H,K,A]=leg,hr=H[3],kr=K[3],ar=A[3],z=(p,u)=>p[2]+p[3]*(p[4]||1)*u,s0=spine[0],s1=spine[1]
  // Thigh, calf and its tendon, the muscle from the tail to the leg, ribs and the sides of the neck.
  const flesh=[['leg',hr*.16,colour,[H[0]+hr*.45,H[1]+hr*.25,z(H,.4),hr*.5,.7],[K[0]+kr*.4,K[1]+kr*.6,z(K,.25),kr*.7,.85]],['leg',hr*.16,colour,[H[0]-hr*.5,H[1]+hr*.2,z(H,.35),hr*.52,.7],[(H[0]+K[0])/2-hr*.35,(H[1]+K[1])/2,z(H,.42),hr*.46,.7],[K[0]-kr*.6,K[1]+kr*.1,z(K,.2),kr*.6,.85]],
    ['legLow',kr*.2,colour,[K[0]-kr*.45,K[1]-kr*.15,z(K,.15),kr*.72,.85],[K[0]*.5+A[0]*.5-kr*.15,(K[1]+A[1])/2,K[2],kr*.5,.9],[A[0]-ar*.35,A[1]+ar*.9,A[2],ar*.62]],['legLow',kr*.18,colour,[K[0]+kr*.35,K[1]-kr*.3,z(K,.1),kr*.5,.8],[A[0]+ar*.5,A[1]+ar*1.1,A[2],ar*.55]],['legHock',ar*.4,colour,[A[0]-ar*.3,A[1],A[2],ar*1.08]],
    ['tail',hr*.35,colour,[H[0]-hr*.7,H[1]+hr*.15,H[2]*.75,hr*.5,.7],[tail[1][0]*.55+tail[0][0]*.45,tail[0][1]-tail[0][3]*.35,tail[0][3]*.4,tail[0][3]*.35,.8]],['neckTop',neck[1][3]*.25,colour,[head[0][0]-head[0][3]*.3,head[0][1]-head[0][3]*.1,head[0][3]*.55,head[0][3]*.4],[neck[1][0],neck[1][1],neck[1][3]*.55*(neck[1][4]||1),neck[1][3]*.45],[neck[0][0]+neck[0][3]*.2,neck[0][1]-neck[0][3]*.2,neck[0][3]*.6*(neck[0][4]||1),neck[0][3]*.4]]]
  // With a measured outline of the leg its own muscles are left out.
  if(cuts)flesh.splice(0,5)
  const at=(l,i)=>l[i].slice(0,3),long=cuts?limb(['leg','legLow','legHock'],leg,cuts):[['leg','legLow','legHock'],.4*leg[0][3],...leg]
  if(cuts)flesh.push(['legHock',leg[3][3]*.7,colour,long.at(-1),leg[3]])
  const foot=leg.at(-1),feet=[-1,0,1].map(i=>['legFoot',toes*.18,colour,[foot[0],foot[1],foot[2],foot[3]],[foot[0]+toes*(i?.62:.85),foot[3]*.45,foot[2]+i*toes*.42,foot[3]*.45]])
  return {fine,bones:{body:['',...spine[0].slice(0,2),0],chest:['body',...spine[1].slice(0,2),0],neck:['chest',...neck[0].slice(0,2),0],neckTop:['neck',...neck[1].slice(0,2),0],head:['neckTop',...head[0].slice(0,2),0],jaw:['head',...jaw[0].slice(0,2),0],tail:['body',...tail[0].slice(0,2),0],tailLow:['tail',...tail[1].slice(0,2),0],tailEnd:['tailLow',...tail[2].slice(0,2),0],
      arm:['chest',...at(arm,0)],armLow:['arm',...at(arm,1)],leg:['body',...at(leg,0)],legLow:['leg',...at(leg,1)],legHock:['legLow',...at(leg,2)],legFoot:['legHock',...at(leg,3)]},
    chains:[[['body','chest'],.3*spine[0][3],colour,...spine],[['neck','neckTop'],.6*neck[0][3],colour,...neck],['head',.3*head[0][3],colour,...head],['jaw',.3*jaw[0][3],colour,...jaw],[['tail','tailLow','tailEnd'],.6*tail[0][3],colour,...tail],[['arm','armLow'],.6*arm[0][3],colour,...arm],[long[0],long[1],colour,...long.slice(2)],...feet,...flesh,...look.parts,...parts],cuts:look.cuts,
    extras:[...eyes('head',...eye),...[-1,0,1].map(i=>claw('legFoot',foot[0]+toes*(i?.62:.85)+foot[3]*.25,foot[3]*.5,foot[2]+i*toes*.42,cl||toes*.3)),...extras],coat:{...coat,paint(x,y,z,q,up){if(belly)q.lerp(tone(belly),part(.1,-.75,up)*.85);coat.paint?.(x,y,z,q,up)}},actName,pace:H[1]*far*quick*4.6,runs:1.35,
    move(pose,t,on,go=0){
      const p=t*quick*2*PI
      for(const [s,o] of [['L',0],['R',PI]]){const a=p+o,lift=max(0,cos(a));pose('leg'+s,{z:on*(far*sin(a)+lift*.12)});pose('legLow'+s,{z:-on*far*1.1*lift});pose('legHock'+s,{z:on*far*.9*lift});pose('legFoot'+s,{z:-on*(far*sin(a))*.6});pose('arm'+s,{z:arms*(sin(t*1.1)*.3+on*sin(a)*.5)})}
      pose.lift(on*foot[3]*.35*(abs(sin(p))-.5));pose('neck',{z:sin(t*.8)*.05-on*.05*sin(2*p),y:sin(t*.45)*.12});pose('neckTop',{z:0,y:0});pose('head',{z:sin(t*.6)*.06,y:sin(t*.45-.3)*.15});pose('jaw',{z:-.04-.04*sin(t*.8)})
      pose('tail',{y:sin(t*.9)*.08+on*sin(p)*.08,z:sin(t*.7)*.03});pose('tailLow',{y:sin(t*.9-.7)*.13});pose('tailEnd',{y:sin(t*.9-1.4)*.18});act?.(pose,go,t,on)
    }}
}
export function tyrannosaurus(){
  const row=(n,x0,x1,y0,y1,z0,z1,l,down)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return [x0+(x1-x0)*u,y0+(y1-y0)*u,z0+(z1-z0)*u,l*(.75+.4*sin(u*PI)+(i%2)*.12),down]})
  return biped({colour:'#6a5a40',belly:'#b39d74',fine:190,body:[[-.6,4.05,2.5,.6],[.1,4.1,2.25,.76],[.9,4.12,2.25,.78],[1.6,4.22,2.6,.62]],neck:[[1.9,3.6,0,.68,.8],[2.5,4.12,0,.55,.82],[2.9,4.42,0,.5,.9]],
    head:[[3.1,4.52,0,.53,.95],[3.6,4.47,0,.44,.78],[4.2,4.31,0,.33,.7],[4.62,4.17,0,.255,.78]],jaw:[[3.2,4.03,0,.35,.9],[3.8,3.83,0,.21,.92],[4.45,3.77,0,.135,1.05]],
    arm:[[1.95,2.95,.45,.17],[1.8,2.58,.52,.1],[2.08,2.42,.52,.075],[2.24,2.33,.52,.06]],leg:[[-.3,3.1,.5,.68],[.3,1.95,.62,.4],[-.5,1,.6,.2],[-.12,.2,.58,.16]],
    cuts:[[3.2,-1.15,.75,.38,.45],[2.7,-1.05,.85,.5,.42],[2.2,-.75,.82,.58,.34],[1.8,-.6,.6,.61,.26],[1.4,-.65,.2,.6,.19],[1.05,-.72,-.22,.59,.15],[.8,-.6,-.22,.58,.135],[.45,-.38,-.06,.58,.13]],
    tail:[[-1.25,3.42,0,.74,.75],[-2.9,3.4,0,.5,.7],[-4.7,3.42,0,.28,.7],[-6.6,3.55,0,.08]],
    toes:.62,eye:[3.62,4.7,.3,.05,'#d08a1f',{pupil:'slit',face:[.7,.1,.75]}],parts:[['head',.05,'#4a3c28',[3.4,4.9,.27,.08],[3.6,4.86,.29,.085],[3.8,4.75,.26,.065]],['head',.05,'#6a5a40',[3.8,4.68,.13,.09],[4.25,4.54,.1,.08],[4.6,4.38,.09,.06]],['head',.06,'#6a5a40',[3.2,4.28,.4,.18],[3.5,4.12,.34,.12]]],face:{brow:0},quick:.55,far:.36,
    extras:[...teeth('head',row(13,3.6,4.74,4.07,3.96,.31,.14,.17,1)),...teeth('jaw',row(11,3.65,4.5,4.0,3.88,.2,.11,.13,-1)),claw('armLow',2.26,2.35,.47,.12),claw('armLow',2.26,2.33,.58,.12),['jaw',orb(3.85,3.98,0,.12,3,.35,.9),{colour:'#a5564e',rough:.4}]],
    coat:{kind:'scale',size:.06,paint(x,y,z,q){q.lerp(tone('#3a2f20'),part(-.1,.6,sin(x*3.4+sin(y*2.4)*1.2))*.55*part(2.6,3.6,y))}},
    actName:['Roar','Brüllen'],act(pose,go,t){pose('jaw',{z:-.72*go-.04});pose('head',{z:.32*go+sin(t*18)*.012*go});pose('neck',{z:.12*go,y:sin(t*.45)*.1})}})
}
export function velociraptor(){
  const c='#7a5a3c',quill=(bone,at,l,h,along,up,colour)=>[bone,leaf([[0,-h*.25],[l*.4,-h*.5],[l*.88,-h*.32],[l,0],[l*.88,h*.32],[l*.4,h*.5],[0,h*.25],[0,-h*.25]],at,along,up,h*.09),{colour,both:true,coat:{kind:'feather',size:.006}}]
  return biped({colour:c,belly:'#d9c4a0',fine:170,spine:[[-.06,.5,0,.088,.85],[.08,.5,0,.095,.88],[.2,.54,0,.075,.82]],neck:[[.23,.57,0,.058],[.3,.66,0,.04],[.335,.73,0,.036]],head:[[.35,.765,0,.041,.85],[.4,.76,0,.031,.8],[.46,.745,0,.02,.75],[.505,.737,0,.0155,.8]],jaw:[[.365,.73,0,.026,.8],[.44,.715,0,.013],[.49,.712,0,.009]],
    arm:[[.22,.5,.055,.027],[.16,.43,.085,.017],[.25,.4,.095,.012],[.29,.385,.095,.009]],leg:[[-.05,.47,.055,.08,.65],[.03,.32,.07,.042,.8],[-.09,.17,.065,.018],[-.045,.025,.065,.016]],tail:[[-.15,.515,0,.066,.8],[-.36,.525,0,.034],[-.64,.545,0,.018],[-.98,.57,0,.007]],
    toes:.085,eye:[.392,.777,.024,.0085,'#d59a2a',{pupil:'round',face:[.5,.1,.8]}],quick:1.1,far:.5,arms:.35,face:{mouth:.7,lips:.6,brow:.9},
    extras:[...Array.from({length:9},(_,i)=>quill('armLow',[.17+i*.0125,.427-i*.0045,.1],.13-abs(i-5)*.007,.024,[-1,-.42-i*.05,.12],[-.4,1,0],i%2?'#5b3f2a':'#6d4d34')),...[0,1,2].map(i=>claw('armLow',.285,.385-i*.004,.085+i*.01,.026)),
      ...Array.from({length:12},(_,i)=>quill('tailEnd',[-.68-i*.026,.548+i*.0025,.006],.12,.026,[-1,.03,.55-i*.03],[0,1,.1],i%3?'#5b3f2a':'#e0d0b0')).flatMap(([b,g,l])=>[[b,g.rotateX(0),l]]),
      // The sickle claw, held off the ground.
      ['legFoot',horn([[-.02,.045,.047,.011],[.012,.072,.045,.0105],[.044,.07,.045,.0075],[.058,.04,.045,.001]],9,12),{colour:'#1d1814',rough:.35}],
      ...Array.from({length:5},(_,i)=>['head',leaf([[0,-.006],[.05,-.008],[.075,0],[.05,.008],[0,.006],[0,-.006]],[.36-i*.012,.803-i*.004,0],[-1,.75-i*.16,0],[0,0,1],.002),{colour:'#9c3f28',coat:{kind:'feather',size:.005}}])],
    coat:{kind:'feather',size:.0075,deep:.8,paint(x,y,z,q){q.lerp(tone('#3d2a1c'),part(.1,.7,sin(x*46+sin(y*22)*1.2))*.5*part(.44,.52,y)*part(.34,.2,x));q.lerp(tone('#a58a68'),.7*part(.41,.47,x)*part(.7,.72,y));if(y<.15)q.lerp(tone('#8a7a52'),part(.17,.13,y))}},
    actName:['Strike with the claw','Mit der Kralle zuschlagen'],act(pose,go,t){pose('jaw',{z:-.45*go-.03});if(go){pose('legR',{z:.9*go});pose('legLowR',{z:-.5*go});pose('legFootR',{z:.5*go*(1+sin(t*9)*.4)});for(const s of ['L','R'])pose('arm'+s,{z:.4*go+sin(t*9)*.15*go})}}})
}
export function iguanodon(){
  return biped({colour:'#66714a',belly:'#b9b084',body:[[-.45,3.05,1.65,.5],[.15,3.1,1.5,.66],[.8,3,1.5,.68],[1.4,2.92,1.7,.5]],neck:[[1.6,2.4,0,.47,.75],[2.15,2.76,0,.32,.75],[2.5,3.02,0,.26,.8]],head:[[2.62,3.08,0,.28,.8],[3,3,0,.23,.72],[3.4,2.8,0,.17,.75],[3.6,2.68,0,.145,.95]],face:{mouth:.45,lips:.3},jaw:[[2.78,2.82,0,.2],[3.3,2.6,0,.12],[3.52,2.52,0,.105]],
    arm:[[1.5,2.05,.36,.25],[1.32,1.4,.46,.15],[1.46,.74,.45,.1],[1.56,.4,.45,.1]],leg:[[-.3,2.3,.4,.5],[.1,1.45,.48,.29],[-.42,.72,.46,.14],[-.12,.17,.46,.14]],
    cuts:[[2.3,-.95,.5,.3,.36],[1.95,-.85,.55,.4,.33],[1.6,-.62,.5,.46,.26],[1.3,-.52,.36,.48,.2],[1,-.56,.1,.47,.145],[.76,-.6,-.2,.46,.115],[.58,-.52,-.22,.46,.105],[.34,-.36,-.1,.46,.1]],
    tail:[[-.95,2.6,0,.55,.8],[-2.2,2.5,0,.36,.7],[-3.7,2.42,0,.2,.6],[-5,2.42,0,.05]],toes:.42,eye:[3,3.12,.155,.035],arms:.5,
    // The thumb spike, which the first finders took for a horn on the nose.
    extras:[['armLow',horn([[1.54,.46,.38,.05],[1.6,.62,.3,.035],[1.63,.78,.26,.005]]),{colour:'#2f2a1f'}],...[-.06,0,.06].map(o=>claw('armLow',1.62,.36,.45+o*1.6,.13))],coat:{kind:'scale',size:.05,paint(x,y,z,q){q.lerp(tone('#3d4a2c'),part(.1,.7,wave(x,y,z,3.6))*.6)}},
    actName:['Show the thumbs','Daumen zeigen'],act(pose,go){for(const s of ['L','R'])if(go){pose('arm'+s,{z:.9*go});pose('armLow'+s,{z:.5*go})}}})
}
/** Birds on their feet. wing: outline of the folded wing [along,down]. */
function bird({body,neck,head,beak,leg,tail,colour,belly,eye,wing,toes,coat={},extras=[],wingColour,legColour='#c98a3a',fine=130,quick=1.4,parts=[],waddle=.1,act,actName,flap=.5,web}){
  const foot=leg.at(-1),w=wing.chain,end=w?.at(-1)
  // The long feathers of the folded wing, one over the other.
  const quills=w&&!wing.plain?Array.from({length:6},(_,j)=>{const i=j+3,t=.1+i*.085,f=t*(w.length-1),k=min(w.length-2,Math.floor(f)),p=w[k].map((v,c)=>(v??1)+((w[k+1][c]??1)-(v??1))*(f-k)),d=p[3]*(.75-i*.17),at=[p[0],p[1]+d,p[2]+p[3]*p[4]*(1.12-.35*(d/p[3])**2)+p[3]*.1],to=[end[0]-(p[0]-end[0])*.02,end[1]+d*.25,end[2]+end[3]*.7],go=[0,1,2].map(c=>to[c]-at[c]),l=Math.hypot(...go)*(1.02-i*.012),h=w[1][3]*.3;return ['wing',leaf([[0,-h*.35],[l*.3,-h*.8],[l*.85,-h*.6],[l,0],[l*.85,h*.45],[l*.3,h*.6],[0,h*.35],[0,-h*.35]],at,go,[0,1,-.35],h*.16),{colour:wing.quill||wingColour||colour,coat:{kind:'feather',size:(coat.size||.01)*.7},both:true}]}):[]
  coat={open:[[eye[0],eye[1],eye[2],eye[3]*1.7]],...coat,low:leg[1][1]*1.1,bare:[...coat.bare||[],legColour]}
  return {fine,bones:{body:['',...body[body.length>>1].slice(0,2),0],neck:['body',...neck[0].slice(0,2),0],neckTop:['neck',...neck[1].slice(0,2),0],head:['neckTop',...head[0].slice(0,2),0],jaw:['head',...beak.low[0].slice(0,2),0],tail:['body',...tail.at.slice(0,2),0],wing:['body',...wing.at],leg:['body',...leg[0].slice(0,3)],legLow:['leg',...leg[1].slice(0,3)],legFoot:['legLow',...foot.slice(0,3)]},
    chains:[['body',.5*body[1][3],colour,...body],[neck.slice(1).map((_,i,l)=>i<l.length/2?'neck':'neckTop'),.8*neck[1][3],colour,...neck],['head',.5*head[0][3],colour,...head],[['leg','legLow'],leg[1][3]*.9,colour,...leg],...wing.chain?[['wing',wing.chain[1][3]*.12,wingColour||colour,...wing.chain]]:[],...parts],
    extras:[...eyes('head',...eye),['head',horn(beak.top,12,16),{colour:beak.colour,rough:.4}],['jaw',horn(beak.low,10,10),{colour:beak.under||beak.colour,rough:.4}],
      ...[[-.5,1],[0,1.2],[.5,1]].map(([a,l])=>['legFoot',horn([[foot[0],foot[1],foot[2],foot[3]*1.1],[foot[0]+toes*l*.5*cos(a),foot[3]*1.1,foot[2]+toes*l*.5*sin(a),foot[3]*.95],[foot[0]+toes*l*cos(a),foot[3]*.45,foot[2]+toes*l*sin(a),foot[3]*.3]],8,9),{colour:legColour,rough:.6}]),['legFoot',horn([[foot[0],foot[1],foot[2],foot[3]],[foot[0]-toes*.5,foot[3]*.4,foot[2],foot[3]*.3]],8,5),{colour:legColour,rough:.6}],
      ...quills,...web?[['legFoot',leaf([[0,-.02],[toes*.8,-toes*.46],[toes*.95,-toes*.2],[toes*1.12,0],[toes*.95,toes*.2],[toes*.8,toes*.46],[0,.02],[0,-.02]],[foot[0],foot[3]*.45,foot[2]],[1,0,0],[0,0,1],foot[3]*.5),{colour:legColour,rough:.6}]]:[],...tail.shape?[['tail',leaf(tail.shape,tail.at,[-1,tail.up||-.2,0],[0,0,1],tail.thick||.008),{colour:tail.colour||colour,coat:{kind:'feather',size:coat.size||.01}}]]:[],...extras],
    coat:{kind:'feather',size:.01,...coat,paint(x,y,z,q,up){if(belly)q.lerp(tone(belly),part(.1,-.6,up)*.9);if(legColour)q.lerp(tone(legColour),part(leg[1][1],leg[1][1]*.8,y));coat.paint?.(x,y,z,q,up)}},actName:actName||['Flap the wings','Flügel schlagen'],pace:leg[0][1]*quick*2.3,runs:1.3,
    move(pose,t,on,go=0){
      const p=t*quick*2*PI
      for(const [s,o] of [['L',0],['R',PI]]){const a=p+o,l=max(0,cos(a));pose('leg'+s,{z:on*.5*sin(a)});pose('legLow'+s,{z:-on*.7*l});pose('legFoot'+s,{z:on*(.7*l-.5*sin(a))})}
      pose.tip(0,on*waddle*sin(p));pose.lift(0);const nod=on?sin(2*p)*.12*on:0
      pose('neck',{z:sin(t*.8)*.06+nod,y:sin(t*.6)*.18});pose('neckTop',{z:sin(t*.8+1)*.05-nod,y:0});pose('head',{z:sin(t*.8+2)*.06,y:sin(t*.6-.5)*.3});pose('jaw',{z:0});pose('tail',{z:sin(t*1.1)*.05});pose('wing',{x:-go*flap*(1+sin(t*22)*.8),y:0});act?.(pose,go,t,on)
    }}
}
export function dodo(){
  return bird({colour:'#7b7671',belly:'#aaa49b',body:[[-.22,.43,0,.11,1.02],[-.07,.385,0,.178,1.02],[.08,.385,0,.175,1],[.16,.45,0,.12]],neck:[[.17,.5,0,.085],[.21,.62,0,.055],[.23,.7,0,.052]],head:[[.24,.75,0,.066,.88],[.29,.75,0,.055,.85],[.33,.73,0,.036,.85]],
    beak:{top:[[.32,.735,0,.034],[.4,.725,0,.026],[.47,.72,0,.028],[.515,.69,0,.018],[.52,.655,0,.004]],low:[[.31,.7,0,.02],[.42,.692,0,.017],[.49,.68,0,.006]],colour:'#8d8a6a',under:'#a19c74'},
    leg:[[-.02,.27,.085,.075],[.01,.16,.09,.022],[-.01,.022,.09,.019]],toes:.1,eye:[.29,.775,.044,.0085,'#d9b13c',{pupil:'round'}],tail:{at:[-.3,.5,0],shape:null},wing:{at:[.07,.47,.15],chain:[[.07,.46,.15,.03,.6],[0,.43,.168,.055,.35],[-.08,.38,.165,.03,.4]]},wingColour:'#5e5a56',legColour:'#c79a3c',
    // Bare face, and curly plumes for a tail.
    extras:[...[-1,0,1,.5,-.5].map(i=>['tail',crest([[-.27,.5,i*.03,.02],[-.34,.57,i*.05,.034],[-.4,.55,i*.07,.03],[-.4,.49,i*.075,.008]],.7),{colour:'#d8d3c8',coat:{kind:'feather',size:.008}}])],
    coat:{size:.008,paint(x,y,z,q){q.lerp(tone('#b7a58c'),part(.27,.3,x)*part(.66,.7,y))}},waddle:.13})
}
export function greatAuk(){
  return bird({colour:'#1c1b1d',body:[[-.03,.2,0,.09],[.0,.32,0,.115],[.02,.45,0,.1],[.03,.54,0,.075]],neck:[[.035,.57,0,.063],[.045,.64,0,.05],[.055,.68,0,.047]],head:[[.065,.715,0,.045,.85],[.1,.715,0,.034,.8]],beak:{top:[[.105,.715,0,.029],[.16,.71,0,.027],[.2,.695,0,.018],[.215,.675,0,.003]],low:[[.1,.69,0,.018],[.16,.685,0,.017],[.2,.675,0,.004]],colour:'#17171a'},
    leg:[[-.01,.14,.055,.035],[0,.06,.06,.017],[-.005,.014,.06,.013]],toes:.075,legColour:'#26262a',web:true,eye:[.093,.733,.026,.006],tail:{at:[-.09,.14,0],shape:[[0,-.04],[.07,-.02],[.07,.02],[0,.04],[0,-.04]],up:-.5},wing:{at:[.02,.52,.09],plain:true,chain:[[.02,.52,.088,.028,.6],[.01,.45,.115,.033,.35],[-.005,.36,.128,.026,.3],[-.02,.3,.125,.01,.4]]},
    coat:{size:.006,deep:.8,long:.015,most:.5,paint(x,y,z,q){if(y<.545&&x>.02+ (y>.4?.02:0)&&abs(z)<.1)q.lerp(tone('#f3efe6'),part(.0,.03,x-.03));if(Math.hypot(x-.115,y-.735)<.019&&abs(z)>.008)q.lerp(tone('#f6f2ea'),1)}},waddle:.16})
}
export function penguin(){
  const p=bird({colour:'#23262b',body:[[-.05,.25,0,.15],[-.01,.48,0,.185],[.03,.72,0,.15],[.05,.86,0,.105]],neck:[[.05,.9,0,.09],[.06,.98,0,.068],[.065,1.02,0,.063]],head:[[.075,1.06,0,.063,.9],[.115,1.055,0,.044,.85]],beak:{top:[[.13,1.06,0,.02],[.18,1.055,0,.014],[.225,1.035,0,.003]],low:[[.13,1.045,0,.014],[.18,1.036,0,.009],[.215,1.025,0,.002]],colour:'#1b1c20',under:'#c97a5a'},
    leg:[[-.02,.14,.08,.06],[-.01,.07,.085,.035],[-.005,.025,.085,.026]],toes:.11,legColour:'#26262a',web:true,eye:[.112,1.08,.036,.0075],tail:{at:[-.14,.17,0],shape:[[0,-.07],[.09,-.03],[.105,0],[.09,.03],[0,.07],[0,-.07]],up:-.9},wing:{at:[.03,.8,.13],plain:true,chain:[[.03,.82,.13,.04,.6],[.02,.72,.178,.052,.32],[0,.58,.205,.045,.28],[-.02,.46,.205,.018,.4]]},
    coat:{size:.008,deep:.7,long:.015,most:.5,paint(x,y,z,q){if(y<.89&&x>.02&&abs(z)<.125)q.lerp(tone('#f4f1ea'),part(.02,.06,x));if(y>.8&&y<1.01&&abs(z)>.03&&x>.02)q.lerp(tone('#e8a02c'),part(1.01,.95,y)*part(.78,.88,y)*part(.02,.06,x))}},waddle:.17})
  return p
}
export function moa(){
  return bird({colour:'#6a4c33',belly:'#8a6a48',fine:170,body:[[-.6,1.36,0,.2],[-.4,1.42,0,.34],[-.05,1.42,0,.44],[.28,1.46,0,.36],[.45,1.52,0,.25]],neck:[[.5,1.55,0,.19],[.78,1.75,0,.1],[.9,2.15,0,.075],[.98,2.6,0,.062],[1.05,2.88,0,.058]],head:[[1.1,2.95,0,.075,.95],[1.19,2.93,0,.052,1.05]],beak:{top:[[1.2,2.935,0,.045],[1.3,2.905,0,.034],[1.37,2.86,0,.006]],low:[[1.19,2.9,0,.03],[1.29,2.875,0,.02],[1.34,2.85,0,.004]],colour:'#5a4a38'},
    leg:[[-.05,1.2,.2,.22],[.08,.82,.22,.1],[-.03,.4,.22,.05],[-.02,.07,.22,.055]],toes:.27,legColour:'#6a5a44',eye:[1.18,2.98,.05,.013],tail:{at:[-.75,1.5,0],shape:null},
    // Moas had no wings at all.
    wing:{at:[.1,1.45,.1]},coat:{kind:'shaggy',size:.03,paint(x,y,z,q){if(x>.95&&y>2.75)q.lerp(tone('#8a7a66'),.6)}},quick:.8,waddle:.03,actName:['Stretch down','Hals senken'],act(pose,go,t){pose('neck',{z:-1.5*go+sin(t*.8)*.05,y:sin(t*.6)*.12});pose('neckTop',{z:-.5*go});pose('head',{z:.6*go})}})
}
export function goose(){
  return bird({colour:'#f2eee4',body:[[-.33,.395,0,.026,1.7],[-.24,.375,0,.075,1.1],[-.08,.345,0,.135],[.09,.35,0,.132],[.17,.39,0,.095]],neck:[[.185,.43,0,.07],[.245,.54,0,.044],[.24,.64,0,.035],[.25,.7,0,.034]],head:[[.255,.72,0,.04,.85],[.29,.72,0,.032,.85]],beak:{top:[[.3,.722,0,.026],[.34,.712,0,.02],[.375,.7,0,.012]],low:[[.3,.702,0,.017],[.35,.694,0,.012],[.37,.692,0,.006]],colour:'#e58a2e'},
    leg:[[-.02,.25,.06,.062],[.0,.15,.065,.015],[-.01,.014,.065,.012]],toes:.085,legColour:'#e58a2e',web:true,eye:[.29,.738,.026,.006],tail:{at:[-.29,.37,0],shape:[[0,-.05],[.09,-.045],[.11,0],[.09,.045],[0,.05],[0,-.05]],up:.25},wing:{at:[.14,.42,.1],chain:[[.13,.41,.095,.045,.6],[.03,.4,.125,.075,.35],[-.1,.4,.118,.06,.35],[-.22,.41,.07,.035,.4],[-.3,.415,.03,.012,.6]]},coat:{size:.0075,deep:.7},
    actName:['Raise the alarm','Alarm schlagen'],act(pose,go,t){pose('neck',{z:-.35*go,y:sin(t*.6)*.2});pose('jaw',{z:-.5*go*max(0,sin(t*13))})}})
}
export function pigeon({wild=false}={}){
  return scaled(bird({colour:wild?'#76828f':'#75808d',belly:wild?'#b98d76':'#9aa3ac',body:[[-.17,.111,0,.0085,2],[-.11,.12,0,.028,1.05],[-.03,.125,0,.052],[.045,.135,0,.05],[.075,.155,0,.036]],neck:[[.074,.163,0,.036],[.092,.193,0,.026],[.097,.21,0,.021]],head:[[.102,.222,0,.0225,.9],[.116,.222,0,.0165,.85]],beak:{top:[[.124,.222,0,.008],[.139,.2185,0,.005],[.146,.213,0,.001]],low:[[.124,.216,0,.006],[.139,.2135,0,.003],[.143,.212,0,.001]],colour:wild?'#1d1b1b':'#3a3634'},
    leg:[[-.002,.085,.02,.022],[.008,.047,.022,.0055],[0,.006,.024,.005]],toes:.034,legColour:'#c4473c',eye:[.1165,.2285,.0142,.0036,wild?'#d8432a':'#e07a2a',{pupil:'round'}],tail:{at:[-.12,.12,0],shape:wild?[[0,-.018],[.1,-.022],[.2,-.004],[.2,.004],[.1,.022],[0,.018],[0,-.018]]:[[0,-.02],[.09,-.032],[.1,0],[.09,.032],[0,.02],[0,-.02]],up:-.14,thick:.004,colour:wild?'#68747f':'#66707c'},
    wing:{at:[.06,.152,.036],chain:[[.055,.148,.036,.022,.6],[.01,.143,.049,.032,.32],[-.05,.137,.046,.026,.32],[-.11,.13,.027,.014,.4],[-.155,.125,.012,.005,.7]]},wingColour:wild?'#66717d':'#8b949e',
    coat:{size:.0034,deep:.7,paint(x,y,z,q){if(!wild&&x>.055&&y>.15&&y<.205){q.lerp(tone('#4f7a68'),part(.045,.07,x)*.8*part(.145,.16,y)*part(.21,.2,y));q.lerp(tone('#6d5580'),part(-.2,.6,sin(z*90+y*120))*.55*part(.05,.07,x)*part(.145,.16,y)*part(.21,.2,y))};if(!wild)q.lerp(tone('#33373d'),max(part(.004,.0015,abs(x+.075)),part(.004,.0015,abs(x+.045)))*part(.03,.036,abs(z))*part(.115,.12,y)*.9);if(wild)q.lerp(tone('#2b2b2e'),part(.75,.9,wave(x,y,z,170))*part(.03,.036,abs(z))*part(.0,-.03,x));if(wild&&y>.1&&x>.0&&x<.12&&y<.2)q.lerp(tone('#b27a60'),part(-.01,.05,x)*.85)}},quick:2,waddle:.05}),1)
}
/** Flyers. The wings hang on two bones for each side. */
function flyer({body,neck,head,extras,coat,colour,arm,quick,wide,act,actName,fine=130,height,belly,parts=[],legs=[]}){
  return {fine,air:true,bones:{body:['',...body[body.length>>1].slice(0,2),0],neck:['body',...neck[0].slice(0,2),0],head:['neck',...head[0].slice(0,2),0],jaw:['head',head[0][0],head[0][1]-head[0][3]*.5,0],tail:['body',...body[0].slice(0,2),0],wing:['body',...arm[0].slice(0,3)],wingOut:['wing',...arm[1].slice(0,3)]},
    chains:[['body',body[1][3]*.6,colour,...body],['neck',neck[0][3]*.7,colour,...neck],['head',head[0][3]*.5,colour,...head],[['wing','wingOut'],arm[0][3]*.7,colour,...arm],...parts,...legs],extras,coat:{...coat,paint(x,y,z,q,up){if(belly)q.lerp(tone(belly),part(.1,-.6,up)*.9);coat.paint?.(x,y,z,q,up)}},actName:actName||['Glide','Gleiten'],
    move(pose,t,on,go=0){
      const p=t*quick*2*PI,beat=(on*.85+.15)*(1-go),a=sin(p)
      pose('wing',{x:-(a*wide*beat+.1),y:0});pose('wingOut',{x:-(sin(p-.9)*wide*.75*beat-.06)});pose.lift(height+(-a*body[1][3]*.35*beat));pose.tip(.06*sin(t*.5),go*.35*sin(t*.8));pose('neck',{z:sin(t*.7)*.06,y:sin(t*.4)*.15});pose('head',{z:-.05+sin(t*.6)*.05});pose('tail',{z:sin(p-.6)*.08});act?.(pose,go,t)
    }}
}
export function pteranodon(){
  const skin=[[0,.0],[.0,1.0],[-.1,1.62],[-.35,1.45],[-.75,.7],[-1.1,.02],[-.5,-.02],[0,0]]
  return flyer({colour:'#8a7358',belly:'#e0d3b8',fine:140,height:0,quick:.55,wide:.5,body:[[-.5,0,0,.09],[-.15,0,0,.17],[.2,.02,0,.17]],neck:[[.3,.05,0,.1],[.55,.16,0,.07],[.72,.24,0,.07]],head:[[.8,.28,0,.09,.7],[1,.26,0,.07,.6]],arm:[[.18,.06,.14,.07],[.02,.12,.95,.045],[.2,.12,1.55,.035]],legs:[['tail',.05,'#8a7358',[-.5,-.02,.07,.05],[-.75,-.05,.14,.03],[-1.05,-.05,.17,.018]]],
    extras:[...eyes('head',.9,.31,.055,.018,'#a5641a'),['head',horn([[.95,.27,0,.06],[1.35,.18,0,.032],[1.85,.06,0,.004]],12,20).scale(1,1,.6),{colour:'#c9a35c',rough:.45}],['jaw',horn([[.88,.2,0,.045],[1.3,.1,0,.022],[1.72,.01,0,.003]],12,16).scale(1,1,.6),{colour:'#b8904c',rough:.45}],['head',horn([[.85,.33,0,.07],[.5,.56,0,.055],[.05,.82,0,.01]],12,20).scale(1,1,.35),{colour:'#c2502f',rough:.5}],
      ['wing',leaf([[.02,.0],[-.16,.8],[-.75,.8],[-.98,.12],[-.7,-.05],[0,-.02],[.02,0]],[.18,.07,.14],[1,0,0],[0,.06,1],.012),{colour:'#a98a68',rough:.6}],['wingOut',leaf([[.0,0],[.2,.6],[.02,1.3],[-.45,2.35],[-.62,1.6],[-.68,.75],[-.76,0],[0,0]],[.02,.115,.94],[1,0,0],[0,0,1],.01),{colour:'#a98a68',rough:.6}],['wingOut',horn([[.2,.12,1.5,.035],[.05,.12,2.3,.022],[-.42,.115,3.28,.005]],8,20),{colour:'#8a7358'}]],coat:{kind:'fur',size:.02,deep:.5}})
}
export function quetzalcoatlus(){
  const c='#a08b70',skin='#c9b08a'
  return flyer({colour:c,belly:'#ece2cc',fine:170,height:0,quick:.32,wide:.38,body:[[-.75,0,0,.13],[-.2,0,0,.27],[.35,.03,0,.27]],neck:[[.5,.08,0,.17],[1.3,.3,0,.12],[2.1,.5,0,.11],[2.6,.58,0,.115]],head:[[2.72,.6,0,.15,.7],[3.05,.57,0,.12,.6],[3.35,.5,0,.085,.55]],arm:[[.32,.08,.22,.12],[.05,.17,1.5,.085],[.4,.17,2.55,.065]],
    legs:[['tail',.08,c,[-.75,-.03,.12,.1],[-1.2,-.08,.26,.06],[-1.85,-.08,.32,.035],[-2.1,-.1,.34,.03]]],
    extras:[...eyes('head',2.98,.64,.075,.026,'#b97a22',{pupil:'round'}),['head',horn([[3.1,.57,0,.105],[3.9,.4,0,.06],[4.95,.16,0,.006]],14,24).scale(1,1,.55),{colour:'#d8c08a',rough:.45}],['jaw',horn([[2.95,.48,0,.075],[3.8,.29,0,.04],[4.75,.09,0,.005]],14,20).scale(1,1,.55),{colour:'#c7ab74',rough:.45}],['head',leaf([[0,0],[-.1,.26],[-.42,.36],[-.62,.22],[-.3,.02],[0,0]],[3.12,.66,0],[1,-.1,0],[0,1,0],.05),{colour:'#b9482c',rough:.6}],
      ['wing',leaf([[.02,0],[-.2,1.3],[-.95,1.35],[-1.75,.3],[-1.2,-.02],[-.5,-.05],[.02,0]],[.32,.09,.22],[1,0,0],[0,.06,1],.02),{colour:skin,rough:.6}],['wingOut',leaf([[0,0],[.36,1.02],[.12,2.1],[-.6,3.9],[-.95,2.6],[-1.1,1.2],[-1.2,0],[0,0]],[.05,.165,1.49],[1,0,0],[0,0,1],.016),{colour:skin,rough:.6}],['wingOut',horn([[.4,.17,2.5,.065],[.16,.17,3.7,.042],[-.55,.165,5.45,.008]],10,24),{colour:c}],...[0,1,2].map(i=>claw('wingOut',.44,.15,2.5+i*.07,.11))],coat:{kind:'fur',size:.03,deep:.8,paint(x,y,z,q){if(x>.6&&x<2.6)q.lerp(tone('#6f5a44'),part(.1,.8,sin(x*11))*.35)}}})
}
export function archaeopteryx(){
  const quill=(n,l0,l1,z0,z1,x0)=>Array.from({length:n},(_,i)=>{const u=i/(n-1),l=l0+(l1-l0)*u;return [z0+(z1-z0)*u,l,x0]})
  return flyer({colour:'#2b2a30',belly:'#4a4650',fine:130,height:0,quick:1.9,wide:.75,body:[[-.09,0,0,.022],[-.02,0,0,.035],[.05,.01,0,.034]],neck:[[.07,.02,0,.022],[.105,.045,0,.0155],[.12,.062,0,.0145]],head:[[.13,.07,0,.018,.85],[.15,.068,0,.0125,.8],[.172,.06,0,.007,.8]],arm:[[.045,.012,.03,.012],[.02,.018,.085,.008],[.055,.018,.14,.006]],
    legs:[['body',.012,'#2b2a30',[-.05,-.02,.02,.017],[-.09,-.045,.03,.009],[-.13,-.055,.03,.006],[-.155,-.065,.032,.004]]],
    extras:[...eyes('head',.147,.074,.0095,.0038),...quill(8,.085,.1,.035,.09,.02).map(([z,l,x])=>['wing',leaf([[0,-.009],[l*.6,-.011],[l,0],[l*.6,.011],[0,.009],[0,-.009]],[x+.012,.016,z],[-1,0,.12],[0,0,1],.0018),{colour:'#24232a',coat:{kind:'feather',size:.006}}]),...quill(11,.1,.14,.09,.155,.025).map(([z,l,x],i)=>['wingOut',leaf([[0,-.008],[l*.6,-.01],[l,0],[l*.6,.01],[0,.008],[0,-.008]],[x+i*.003,.017,z],[-1,0,.12+i*.085],[.12+i*.085,0,1],.0018),{colour:'#18171c',coat:{kind:'feather',size:.006}}]),
      ['tail',horn([[-.09,0,0,.012],[-.2,0,0,.005],[-.29,0,0,.001]],8,10),{colour:'#2b2a30'}],...Array.from({length:11},(_,i)=>['tail',leaf([[0,-.006],[.05,-.008],[.085,0],[.05,.008],[0,.006],[0,-.006]],[-.1-i*.018,.001,.004],[-1,0,.55],[0,0,1],.0016),{colour:i%3?'#202026':'#4a4854',both:true,coat:{kind:'feather',size:.006}}]),...[0,1,2].map(i=>claw('wingOut',.06,.016,.145-i*.006,.014))],coat:{kind:'feather',size:.007}})
}
/** Swimmers. sway: from side to side as fish do, or up and down as whales do. */
function swimmer({body,colour,belly,extras,coat,eye,up=false,quick=.35,wide=.16,fine=150,parts=[],jaw,fins={},act,actName,height,neck,cuts=[]}){
  const n=body.length,names=['body','rear','tail','fluke'],at=[0,.3,.55,.8].map(u=>body[Math.round((n-1)*u)])
  const bones={body:['',at[0][0],at[0][1],0],...neck?{neck:['body',...neck[0].slice(0,2),0],neckTop:['neck',...neck[neck.length>>1].slice(0,2),0]}:{},head:[neck?'neckTop':'body',...(neck?neck.at(-1):body[1]).slice(0,2),0],jaw:['head',...(jaw?jaw[0]:body[0]).slice(0,2),0],rear:['body',...at[1].slice(0,2),0],tail:['rear',...at[2].slice(0,2),0],fluke:['tail',...at[3].slice(0,2),0],...fins}
  const bone=i=>{const u=(i+.5)/(n-1);return names[u<.3?0:u<.55?1:u<.8?2:3]}
  return {fine,sea:true,parts:9,cuts,bones,chains:[[body.slice(1).map((_,i)=>bone(i)),body[n>>1][3]*.5,colour,...body],...neck?[[neck.slice(1).map((_,i,l)=>i<l.length/2?'neck':'neckTop'),.1,colour,...neck]]:[],...jaw?[['jaw',jaw[0][3]*.25,colour,...jaw]]:[],...parts],extras:[...eye?eyes(neck?'head':'body',...eye):[],...extras],coat:{kind:'wet',...coat,paint(x,y,z,q,u){if(belly)q.lerp(tone(belly),part(.0,-.55,u)*.95);coat?.paint?.(x,y,z,q,u)}},actName,
    move(pose,t,on,go=0){
      const k=.35+on*.65,p=t*quick*2*PI,b=(name,a)=>pose(name,up?{z:a}:{y:a})
      b('rear',sin(p)*wide*.6*k);b('tail',sin(p-.9)*wide*k);b('fluke',sin(p-1.8)*wide*1.7*k);pose.lift(height+sin(t*.6)*body[n>>1][3]*.12);pose.tip(sin(t*.4)*.04,0,up?0:-sin(p)*wide*.2*k)
      pose('fin',{x:-sin(t*.9)*.18,z:sin(t*.7)*.12});pose('finRear',{x:-sin(t*.9-1)*.18});if(neck){pose('neck',{z:sin(t*.6)*.08,y:sin(t*.45)*.18});pose('neckTop',{z:sin(t*.6-.6)*.1,y:sin(t*.45-.7)*.2});pose('head',{y:sin(t*.45-1.2)*.15})}act?.(pose,go,t)
    }}
}
const fluke=(x,y,s,colour,bone='fluke')=>[bone,leaf([[0,0],[.12*s,.28*s],[-.12*s,.72*s],[-.42*s,1.02*s],[-.38*s,.62*s],[-.34*s,.25*s],[-.24*s,0],[-.34*s,-.25*s],[-.38*s,-.62*s],[-.42*s,-1.02*s],[-.12*s,-.72*s],[.12*s,-.28*s],[0,0]],[x,y,0],[1,0,0],[0,0,1],.05*s),{colour,coat:{kind:'wet',size:.1}}]
export function blueWhale(){
  return swimmer({colour:'#4f6d86',belly:'#7f97a8',fine:210,up:true,quick:.16,wide:.13,height:0,body:[[11.6,.1,0,.55,1.7],[9.2,.2,0,1.25,1.35],[6,.1,0,1.75,1.08],[2.5,0,0,1.95,1],[-1.5,.1,0,1.8,.95],[-5.5,.4,0,1.2,.88],[-9,.62,0,.62,.75],[-11.6,.68,0,.33,.7]],
    jaw:[[8,-.75,0,1.35,1.2],[10,-.5,0,.95,1.5],[11.9,-.15,0,.42,2]],eye:[8.35,-.05,1.66,.09],fins:{fin:['body',5.6,-.9,1.4]},
    extras:[['fin',leaf([[.3,0],[.1,1],[-.5,2.1],[-1.3,3],[-1.35,2.4],[-1,1.2],[-.7,0],[.3,0]],[5.6,-1,1.45],[1,0,0],[-.0,-.35,1],.16),{colour:'#4f6d86',coat:{kind:'wet',size:.1}}],fluke(-11.4,.7,3.5,'#4f6d86'),['tail',leaf([[0,0],[-.3,.38],[-.62,.42],[-.7,0],[0,0]],[-7,1.42,0],[1,-.08,0],[0,1,0],.08),{colour:'#4f6d86'}]],
    coat:{size:.2,paint(x,y,z,q,u){q.lerp(tone('#a9bcc8'),part(.3,.85,wave(x,y,z,2.6))*.45);if(x>1&&x<11.6&&u<.12&&y<-.15)q.lerp(tone('#2f4555'),part(.2,.9,sin(Math.atan2(z,-y+.2)*34))*.65)}},
    actName:['Open the mouth','Maul öffnen'],act(pose,go){pose('jaw',{z:-.42*go})}})
}
export function spermWhale({white=true}={}){
  const c=white?'#d5d3c9':'#4a4a4f'
  return swimmer({colour:c,fine:190,up:true,quick:.2,wide:.14,height:0,body:[[7.9,.3,0,1.15,.8],[6.5,.3,0,1.4,.82],[4,.2,0,1.5,.88],[1,0,0,1.55,.95],[-2,.05,0,1.3,.9],[-4.8,.25,0,.85,.85],[-7,.4,0,.45,.75],[-8.3,.45,0,.26,.7]],
    jaw:[[3.7,-1.05,0,.3,1.2],[5.5,-1.18,0,.17],[7.5,-1.16,0,.15]],eye:[3.65,-.55,1.2,.06],cuts:[['body',.06,'#8a7f78',[3.6,-.86,.75,.05],[5.5,-1,.36,.06],[7.6,-.98,.2,.05],[7.9,-.95,0,.05]],['body',.04,'#3a3632',[8.6,1.1,.2,.09],[8.75,1.05,.05,.07]]],fins:{fin:['body',2.6,-1,1.15]},
    extras:[['fin',leaf([[.45,0],[.4,.8],[0,1.35],[-.55,1.4],[-.6,.7],[-.45,0],[.45,0]],[2.6,-1,1.1],[1,0,0],[0,-.5,1],.12),{colour:c,coat:{kind:'wet',size:.1}}],fluke(-8.1,.45,2.2,c),['tail',leaf([[.5,0],[.0,.42],[-.6,.2],[-1.1,.24],[-1.6,.05],[-2,-.1],[.5,0]],[-3.6,1.2,0],[1,.14,0],[0,1,0],.12),{colour:c,coat:{kind:'wet',size:.1}}],
      ...teeth('jaw',Array.from({length:11},(_,i)=>[5.1+i*.22,-1.03,.1,.13,-1])),
      // Old harpoons in his back.
      ...white?[[1.6,.35,.2],[.4,-.3,.35],[2.6,.1,-.15]].map(([x,z,l])=>['body',horn([[x,1.35,z,.03],[x-.35,1.95,z*1.3+l*.4,.025],[x-.6,2.3,z*1.6+l,.02]],7,6),{colour:'#4a3a2c'}]):[]],
    coat:{size:.14,deep:3,paint(x,y,z,q){if(white){q.lerp(tone('#8d8a82'),part(.35,.8,wave(x,y,z,1.7))*.45);q.lerp(tone('#6b6862'),part(.9,.98,sin(x*2.3+y*3.7+sin(y*2.1+x*.7)*2.4+sin(z*3)*2)*part(-.1,.4,wave(x,y,z,.9)))*.55)}}},actName:['Open the jaw','Maul öffnen'],act(pose,go){pose('jaw',{z:-.6*go})}})
}
export function orca(){
  const c='#15171a',w='#eef0ee'
  return swimmer({colour:c,fine:190,up:true,quick:.3,wide:.14,height:0,body:[[3.75,.0,0,.3,1],[3.3,.05,0,.56,.98],[2.3,.05,0,.86,.95],[.8,.05,0,1.0,.95],[-.8,.08,0,.86,.9],[-2.3,.12,0,.5,.8],[-3.4,.14,0,.23,.7],[-3.8,.14,0,.17,.8]],jaw:[[2.75,-.34,0,.42,1.05],[3.4,-.28,0,.25,1.15],[3.75,-.2,0,.17,1.2]],eye:[3.02,.02,.6,.032],fins:{fin:['body',1.9,-.45,.7]},
    cuts:[['jaw',.02,'#3a2a28',[2.75,-.16,.66,.018],[3.2,-.2,.52,.022],[3.7,-.13,.3,.022],[4.02,-.1,0,.022]]],
    extras:[['fin',leaf([[.38,0],[.42,.7],[.1,1.35],[-.38,1.42],[-.6,.8],[-.42,0],[.38,0]],[1.9,-.5,.68],[1,0,0],[0,-.45,1],.09),{colour:c,coat:{kind:'wet',size:.1}}],['body',leaf([[.52,0],[.16,.9],[-.12,1.75],[-.24,1.7],[-.3,.8],[-.5,0],[.52,0]],[.35,.95,0],[1,-.02,0],[0,1,0],.09),{colour:c,coat:{kind:'wet',size:.1}}],fluke(-3.75,.14,1.25,c),
      ...teeth('jaw',Array.from({length:8},(_,i)=>[3.72-i*.1,-.15-i*.006,.16+i*.045,.075,-1]))],
    coat:{size:.09,paint(x,y,z,q){
      // The white of the chin, the belly with its two arms, and the patch behind the eye. A grey saddle lies behind the fin.
      const side=abs(z),low=y<-.42+.2*part(2.4,3.6,x)+(x>-1.9&&x<-.4?.62*part(.75,.0,abs(x+1.15+(y+.4)*.9)):0)
      if(low&&x>-2.6&&(side<.5||x<-.3))q.lerp(tone(w),.97)
      if(x>2.35-(y+.2)*.6&&y<-.2+.03*(x-2.7))q.lerp(tone(w),.97)
      if(Math.hypot((x-2.62-(y-.28)*.5)/.36,(y-.27)/.13)<1&&side>.35)q.lerp(tone(w),.97)
      if(y>.62&&x<-.2&&x>-1.25)q.lerp(tone('#8d9296'),part(.62,.76,y)*part(-1.25,-1,x)*part(-.2,-.4,x)*.75)
    }},actName:['Open the mouth','Maul öffnen'],act(pose,go){pose('jaw',{z:-.42*go})}})
}
export function megalodon(){
  const c='#5f6a72'
  return swimmer({colour:c,belly:'#e3e2da',fine:180,quick:.3,wide:.15,height:0,body:[[7.4,.25,0,.35,1.1],[6.2,.2,0,.95,1],[4,.1,0,1.45,.95],[1.2,.05,0,1.6,.92],[-2,.15,0,1.2,.85],[-4.8,.25,0,.62,.85],[-6.6,.3,0,.3,1]],
    jaw:[[4.9,-.6,0,.72,1.1],[5.9,-.55,0,.45,1.35],[6.4,-.45,0,.28,1.6]],eye:[6.05,.45,.79,.07],cuts:[['body',.05,'#5a2f2c',[5.1,-.6,1.02,.05],[5.7,-.52,.86,.09],[6.3,-.5,.52,.1],[6.68,-.5,0,.1]],['body',.03,'#2c3338',[7.35,.12,.17,.035]]],fins:{fin:['body',3,-.7,1.1]},
    extras:[['fin',leaf([[.7,0],[.2,1.2],[-.9,2.6],[-1.2,2.7],[-1,1.5],[-.7,0],[.7,0]],[2.8,-.75,1.1],[1,0,0],[0,-.35,1],.12),{colour:c,coat:{kind:'wet',size:.1}}],['body',leaf([[.9,0],[.1,1],[-.7,1.75],[-.75,1],[-.7,0],[.9,0]],[1,1.45,0],[1,-.06,0],[0,1,0],.1),{colour:c,coat:{kind:'wet',size:.1}}],['fluke',leaf([[.3,-.1],[-.4,1],[-1.3,2.3],[-1.25,1.2],[-.95,.2],[-1.05,-.9],[-1.2,-1.7],[-.4,-.75],[.3,-.1]],[-6.5,.35,0],[1,0,0],[0,1,0],.1),{colour:c,coat:{kind:'wet',size:.1}}],
      ...[0,1,2,3,4].map(i=>['body',leaf([[-.025,-.5],[.035,-.3],[.04,.2],[-.015,.45],[-.05,0],[-.025,-.5]],[4.2-i*.2,.0,1.375+i*.012],[1,0,-.05],[0,1,0],.02),{colour:'#2c3338',both:true}]),
      ...teeth('body',Array.from({length:9},(_,i)=>[6.62-i*.11,-.45-i*.004,.09+i*.088,.13,1])),...teeth('jaw',Array.from({length:8},(_,i)=>[6.55-i*.12,-.6-i*.002,.1+i*.09,.1,-1]))],coat:{size:.08},
    actName:['Bite','Zubeißen'],act(pose,go,t){pose('jaw',{z:-.55*go*(.6+.4*sin(t*3))-.06})}})
}
export function ichthyosaur(){
  const c='#4d5a5e'
  return swimmer({colour:c,belly:'#cfcab6',fine:160,quick:.6,wide:.16,height:0,body:[[1.22,.05,0,.07,.9],[1,.07,0,.16,.9],[.6,.05,0,.27,.85],[.1,.02,0,.3,.82],[-.45,.02,0,.2,.8],[-.95,.0,0,.1,.8],[-1.3,-.06,0,.05]],jaw:[[1.05,-.02,0,.07,.9],[1.4,-.03,0,.03],[1.86,-.02,0,.012]],eye:[1.09,.12,.118,.036,'#c49a3a',{pupil:'round'}],fins:{fin:['body',.6,-.15,.18],finRear:['tail',-.42,-.1,.1]},
    extras:[['body',horn([[1.15,.06,0,.07],[1.5,.015,0,.03],[1.95,.0,0,.006]],12,16),{colour:c,rough:.4}],['fin',leaf([[.13,0],[.08,.25],[-.12,.52],[-.2,.42],[-.12,0],[.13,0]],[.58,-.16,.18],[1,0,0],[0,-.5,1],.03),{colour:c,coat:{kind:'wet',size:.1}}],['finRear',leaf([[.07,0],[.02,.16],[-.1,.26],[-.12,.16],[-.06,0],[.07,0]],[-.42,-.12,.09],[1,0,0],[0,-.6,1],.02),{colour:c,coat:{kind:'wet',size:.1}}],['body',leaf([[.2,0],[.02,.22],[-.18,.34],[-.17,.12],[-.2,0],[.2,0]],[.12,.27,0],[1,-.02,0],[0,1,0],.03),{colour:c,coat:{kind:'wet',size:.1}}],['fluke',leaf([[.12,-.02],[-.05,.18],[-.26,.46],[-.24,.2],[-.16,.0],[-.22,-.22],[-.28,-.46],[-.06,-.2],[.12,-.02]],[-1.25,-.05,0],[1,0,0],[0,1,0],.022),{colour:c,coat:{kind:'wet',size:.1}}],...teeth('jaw',Array.from({length:14},(_,i)=>[1.3+i*.04,.006,.018,.028,-1]))],coat:{size:.03},actName:['Snap','Schnappen'],act(pose,go,t){pose('jaw',{z:-.3*go*(.5+.5*sin(t*5))})}})
}
export function plesiosaur(){
  const c='#5a6a5e'
  return swimmer({colour:c,belly:'#d3cfb8',fine:180,quick:.35,wide:.07,height:0,body:[[1.05,0,0,.23,1.15],[.55,-.02,0,.345,1.35],[-.1,-.02,0,.36,1.38],[-.65,0,0,.24,1.2],[-1.1,.02,0,.13],[-1.6,.03,0,.05]],neck:[[1.1,.02,0,.2],[1.5,.12,0,.12],[1.95,.25,0,.09],[2.35,.35,0,.075],[2.6,.38,0,.07]],parts:[['head',.03,c,[2.66,.39,0,.075,.95],[2.8,.38,0,.052],[2.92,.37,0,.034,1.2]]],jaw:[[2.68,.345,0,.045],[2.88,.335,0,.02,1.4]],
    eye:[2.78,.415,.042,.0135],fins:{fin:['body',.75,-.15,.38],finRear:['rear',-.5,-.12,.3]},extras:[['fin',leaf([[.2,0],[.17,.4],[-.05,.95],[-.24,1.18],[-.24,.8],[-.13,0],[.2,0]],[.75,-.18,.35],[1,0,0],[0,-.25,1],.05),{colour:c,coat:{kind:'wet',size:.1}}],['finRear',leaf([[.17,0],[.13,.35],[-.08,.85],[-.24,1.02],[-.22,.7],[-.12,0],[.17,0]],[-.5,-.14,.28],[1,0,0],[0,-.3,1],.05),{colour:c,coat:{kind:'wet',size:.1}}],...teeth('jaw',Array.from({length:7},(_,i)=>[2.78+i*.02,.355,.025,.024,-1]))],coat:{size:.05},
    act(pose,go,t){const p=t*2;pose('fin',{x:-sin(p)*.45,z:cos(p)*.25});pose('finRear',{x:-sin(p-1.4)*.45,z:cos(p-1.4)*.25})}})
}
export function coelacanth(){
  const c='#3f587c',fin=(bone,at,s,down,colour=c)=>[bone,leaf([[.05*s,0],[.07*s,.13*s],[.02*s,.3*s],[-.09*s,.32*s],[-.12*s,.14*s],[-.05*s,0],[.05*s,0]],at,[1,0,0],down,.014*s),{colour,coat:{kind:'scale',size:.02}}]
  return swimmer({colour:c,fine:150,quick:.4,wide:.08,height:0,body:[[.72,.0,0,.1,.8],[.55,.02,0,.17,.7],[.25,.02,0,.215,.62],[-.1,.0,0,.2,.6],[-.42,.0,0,.15,.55],[-.7,.0,0,.1,.45],[-.86,.0,0,.045,.5]],jaw:[[.52,-.08,0,.09,.8],[.7,-.075,0,.05,1]],eye:[.67,.06,.083,.022,'#b9cf9a',{pupil:'round'}],fins:{fin:['body',.38,-.08,.12],finRear:['rear',-.02,-.18,.05]},
    parts:[['fin',.03,c,[.38,-.08,.11,.04],[.33,-.16,.2,.03]],['finRear',.03,c,[-.02,-.17,.04,.04],[-.08,-.27,.08,.03]],['tail',.03,c,[-.4,.13,0,.04,.6],[-.47,.24,0,.03,.5]],['tail',.03,c,[-.4,-.13,0,.04,.6],[-.47,-.24,0,.03,.5]]],
    extras:[fin('fin',[.33,-.15,.18],.85,[-.35,-.6,.7]),fin('finRear',[-.08,-.26,.07],.75,[-.3,-.9,.3]),fin('tail',[-.47,.22,0],.8,[-.4,1,0]),fin('tail',[-.47,-.22,0],.8,[-.4,-1,0]),['body',leaf([[.13,0],[.06,.17],[-.04,.22],[-.1,.12],[-.1,0],[.13,0]],[.22,.21,0],[1,-.05,0],[0,1,0],.012),{colour:c,coat:{kind:'wet',size:.1}}],
      ['fluke',leaf([[.2,-.1],[.1,-.2],[-.05,-.22],[-.16,-.1],[-.17,-.04],[-.27,-.045],[-.28,.045],[-.17,.04],[-.16,.1],[-.05,.22],[.1,.2],[.2,.1],[.2,-.1]],[-.78,0,0],[1,0,0],[0,1,0],.014),{colour:c,coat:{kind:'scale',size:.02}}]],
    coat:{kind:'scale',size:.022,deep:.8,rough:.45,paint(x,y,z,q){q.lerp(tone('#dfe6ea'),part(.55,.72,wave(x,y,z,34))*.85)}}})
}
export function seaCow(){
  const c='#4b3d31'
  return swimmer({colour:c,fine:150,up:true,quick:.2,wide:.12,height:0,body:[[3.3,-.02,0,.27,1.05],[2.95,.05,0,.38,1],[2.45,.08,0,.56,.98],[1.5,.03,0,1.03,.97],[.2,-.03,0,1.27,1],[-1.2,.05,0,1.05,.95],[-2.5,.15,0,.55,.95],[-3.4,.2,0,.28,1]],jaw:[[2.98,-.2,0,.24],[3.36,-.27,0,.2,1.15]],eye:[3.05,.2,.325,.035],fins:{fin:['body',1.75,-.6,.7]},
    extras:[['fin',horn([[1.75,-.6,.68,.24],[1.95,-1.05,.95,.19],[1.75,-1.45,1.05,.17]],12,14),{colour:c,coat:{kind:'hide',size:.05}}],fluke(-3.3,.2,1.25,c),['body',orb(3.53,.08,.12,.035,.6,1,1),{colour:'#1a130e',both:true}]],coat:{kind:'hide',size:.06,deep:1.5,rough:.5}})
}
/** Apes, sitting. */
export function chimp({colour='#1d1816',skin='#c79a7c',size=1,suit=false,great=false}={}){
  const c=colour,body=suit?'#c9ccd0':c,w=great?1.22:1,sh=great?.185:.155,up=great?.42:.387,fingers=(bone,at,to,r,wide)=>[0,1,2,3].map(i=>{const u=(i-1.5)/1.5*wide,l=1-.12*(i-1.4)**2*.5;return [bone,r*.5,skin,[at[0],at[1],at[2]+u*.85,r*1.05],[at[0]+(to[0]-at[0])*.6*l,at[1]+(to[1]-at[1])*.25,at[2]+u,r],[at[0]+(to[0]-at[0])*l,to[1],at[2]+u*1.05,r*.85]]})
  return scaled({fine:150,bones:{body:['',-.05,.3,0],chest:['body',-.02,.5,0],head:['chest',.03,.72,0],jaw:['head',.05,.735,0],arm:['chest',0,.6,sh],armLow:['arm',.012,up,.225],hand:['armLow',.23,up,.17],leg:['body',.0,.14,.1],legLow:['leg',.25,.27,.16]},
    chains:[[['body','body','chest'],.08,body,[-.035,.125,0,.12,1.18],[.005,.29,0,.138*w**.5,1.16],[0,.48,0,.135*w**.5,1.2*w**.5],[-.015,.59,0,.1,1.35*w]],
      ['chest',.05,c,[-.01,.62,0,.08*w],[.03,.72,0,.072*w]],['chest',.05,body,[-.03,.67,.04,.05*w],[-.02,.61,sh*.8,.05*w]],['chest',.022,body,[.085,.55,.02,.045*w,1.1],[.07,.53,.08*w,.05*w],[.03,.55,.13*w,.04*w]],
      // Skull, the ridge over the eyes, cheeks, nose, the muzzle and the lips.
      ['head',.035,c,[.015,.815,0,.088,.93],[.055,.803,0,.082,.93],...great?[]:[]],...great?[['head',.04,c,[-.03,.87,0,.045,.6],[.03,.895,0,.04,.6]]]:[],
      ['head',.012,skin,[.118,.845,0,.018],[.112,.849,.03,.019],[.088,.838,.064,.016]],['head',.018,skin,[.105,.79,.043,.024],[.075,.775,.062,.022]],
      ['head',.025,skin,[.095,.768,0,.052,1.02],[.135,.752,0,.043,1.12],[.15,.745,0,.036,1.2]],['head',.01,skin,[.138,.81,0,.012],[.157,.787,0,great?.016:.011,great?1.6:1.3]],...great?[['head',.008,skin,[.153,.782,.017,.0135]]]:[],
      ['jaw',.022,skin,[.06,.73,0,.052],[.115,.712,0,.037,1.15],[.145,.714,0,.027,1.35]],
      [['arm','armLow'],.03,body,[0,.6,sh,.062*w],[.01,up,.23,.043*w],[.215,up,.18,.03*w]],['arm',.02,body,[-.01,.62,sh+.005,.052*w],[.015,.52,sh+.045,.05*w]],['arm',.015,body,[.045,.52,sh+.02,.036*w],[.035,up+.038,.22,.035*w]],['arm',.015,body,[-.03,.5,sh+.03,.037*w],[-.02,up+.018,.232,.034*w]],
      ['armLow',.018,suit?body:c,[.03,up+.003,.236,.043*w],[.11,up+.002,.216,.042*w],[.19,up,.19,.03*w]],
      ['hand',.015,skin,[.225,up+.001,.175,.026*w,1.15],[.265,up-.001,.17,.024*w,1.35]],...fingers('hand',[.28,up-.001,.17],[.352,up-.057],.0115*w,.034*w),['hand',.006,skin,[.24,up-.009,.142,.012*w],[.28,up-.025,.125,.0115*w],[.305,up-.04,.128,.009*w]],
      [['leg','legLow'],.045,body,[0,.12,.1,.09*w**.5],[.24,.272,.16,.052*w],[.27,.075,.145,.031*w]],['leg',.02,body,[.03,.17,.12,.075],[.2,.275,.165,.045]],['legLow',.018,body,[.245,.235,.16,.045*w],[.235,.16,.155,.044*w],[.262,.09,.146,.028*w]],
      ['legLow',.015,skin,[.245,.032,.145,.031],[.31,.045,.146,.033,1.05],[.375,.027,.152,.026,1.5]],...fingers('legLow',[.385,.028,.158],[.465,.013],.0125,.03),['legLow',.006,skin,[.33,.03,.118,.016],[.375,.022,.098,.0145],[.41,.016,.093,.012]]],
    cuts:[['head',.012,'#0d0a09',[.128,.822,.033,.0125]],['jaw',.004,'#160d0b',[.19,.7355,0,.0042],[.18,.7345,.022,.0042],[.15,.7335,.047,.004],[.112,.737,.06,.0032]],['head',.004,'#0d0a09',[.172,.779,great?.016:.009,great?.0068:.0045],[.158,.786,great?.018:.01,.004]],...great&&!suit?[['chest',.02,body,[.14,.59,0,.018],[.155,.46,0,.012]]]:[]],
    extras:[...eyes('head',.1165,.821,.0325,.0092,'#4a2a14',{pupil:'round',face:[1,0,.22],lid:great?'#141214':'#8f6a55'}),...cup([.022,.785,.083],.066,.05,[-.12,1,.28],[.75,0,.7],2.8,1).map((g,i)=>['head',g,{colour:i&&!great?'#a97c62':skin,rough:.7,both:true}]),
      ...suit?[['chest',orb(.06,.52,0,.125,.7,.75,1.12),{colour:'#dfe2e4',rough:.6}],['chest',orb(.143,.5,0,.018,.5,.5,2.6),{colour:'#c0392b'}]]:[]],
    coat:{kind:'fur',size:.013,long:.036,deep:suit?.4:1.5,bare:suit?[skin,body]:[skin],open:[[.1165,.821,.0325,.016],...suit?[[.05,.2,.1,.57]]:[]],paint(x,y,z,q){if(great&&x>.07&&y>.4&&y<.62&&abs(z)<.12)q.lerp(tone(skin),.7*part(.07,.12,x))}},actName:great?['Make a sign','Gebärde zeigen']:['Pull the lever','Hebel ziehen'],
    // The skin is made with the hands above the knees, so that they do not melt together. The arms sink onto them here.
    move(pose,t,on,go=0){pose('chest',{z:sin(t*1.2)*.02});pose('head',{y:sin(t*.6)*.4,z:sin(t*.8)*.08});pose('jaw',{z:-max(0,sin(t*.9))*.12});for(const [s,o] of [['L',0],['R',2]]){pose('arm'+s,{z:(great?-.22:-.13)*(s==='R'?1-go:1)+sin(t*.9+o)*.05+on*.35*max(0,sin(t*3+o))+go*(s==='R'?.5+.3*sin(t*5):0)});pose('armLow'+s,{z:sin(t*.9+o)*.1+on*.3*max(0,sin(t*3+o+.5))});pose('hand'+s,{z:0})}}},size)
}
export function gorilla(){return chimp({colour:'#1b1b1f',skin:'#2c2a2c',size:1.55,great:true})}
