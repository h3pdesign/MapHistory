import {bell,garment,limbCreases,mix} from './garment.js'
import {headgear} from './headgear.js'
import {horse} from './horse.js'
import {foot,hand,head} from './bodyParts.js'
import {dice,landKit} from './kit.js'
import {shield} from './shields.js'
import {arrow,weapon} from './weapons.js'
import {archery} from './archery.js'

// Soldiers as painted figures on a base, in groups of one to six. The dress of each unit stands in src/land/unitForms.js.
// A figure looks towards +x, its right hand is at +z. It is 1.75 m tall.
const skin=['#c99473','skin'],steel=['#aeb4b8','metal'],bronze=['#b98a43','metal'],brass=['#d0a545','metal'],gun=['#3c4145','metal'],walnut=['#5a3822','wood'],ash=['#9a7447','wood'],black=['#1b1b1d','leather'],hide=['#6d4526','leather'],white=['#e9e5da','cloth']
const cloth=c=>Array.isArray(c)?c:[c,'cloth'],leather={brown:hide,black,tan:['#9a6b3e','leather']},TAU=Math.PI*2,step=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}

/** Poses: places of the hands [right, left] and elbows, and the legs. */
const poses={
  stand:{legs:[[[0,.92,.074],[.03,.5,.11],[0,.08,.12]],[[0,.92,-.074],[.05,.5,-.1],[.03,.08,-.12]]]},
  step:{legs:[[[0,.91,.074],[.02,.5,.1],[-.2,.1,.11]],[[0,.91,-.074],[.2,.53,-.1],[.24,.08,-.11]]]},
  charge:{lean:.16,legs:[[[.12,.86,.09],[.03,.46,.13],[-.34,.12,.14]],[[.13,.86,-.09],[.32,.55,-.12],[.38,.08,-.13]]]},
  kneel:{low:.4,legs:[[[0,.5,.075],[.08,.1,.13],[-.36,.07,.14]],[[0,.52,-.085],[.38,.5,-.12],[.36,.08,-.13]]]},
  // For the people of src/everyday: on a stool or bench, and on the ground with folded legs
  sit:{low:.44,legs:[[[0,.48,.085],[.4,.5,.1],[.4,.08,.11]],[[0,.48,-.085],[.42,.5,-.1],[.45,.08,-.11]]]},
  ground:{low:.74,legs:[[[0,.17,.085],[.38,.12,.11],[-.05,.07,.1]],[[0,.17,-.085],[.38,.12,-.11],[-.05,.07,-.1]]]},
  ride:{legs:[[[0,.92,.14],[.27,.68,.3],[.12,.28,.33]],[[0,.92,-.14],[.27,.68,-.3],[.12,.28,-.33]]]}
}

/** Where the hands hold the arms: [elbow, hand] of the right and left arm, then two places that give the line of the weapon. */
const holds={
      shoulder:{r:[[-.03,1.2,.27],[.02,.95,.24]],l:[[-.02,1.17,-.27],[.17,.98,-.17]],w:[[.17,.98,-.17],[.05,1.45,-.155]]},
      port:{r:[[-.06,1.17,.27],[.19,1.05,.12]],l:[[.1,1.18,-.27],[.24,1.33,-.13]],w:[[.19,1.05,.12],[.24,1.33,-.13]]},
      aim:{r:[[.03,1.27,.31],[.2,1.43,.13]],l:[[.24,1.27,-.13],[.5,1.44,.05]],w:[[.2,1.43,.13],[.5,1.455,.1]]},
      thrust:{r:[[-.14,1.18,.29],[.05,1.08,.2]],l:[[.1,1.17,-.25],[.36,1.17,-.02]],w:[[.05,1.08,.2],[.36,1.17,.03]]},
      upright:{r:[[.05,1.2,.28],[.24,1.27,.24]],l:[[-.02,1.17,-.26],[.12,1.02,-.24]],w:[[.24,1.27,.24],[.235,1.6,.24]]},
      overhead:{r:[[-.07,1.6,.35],[.05,1.83,.26]],l:[[.02,1.17,-.26],[.2,1.14,-.2]],w:[[.05,1.83,.26],[.4,1.74,.24]]},
      throw:{r:[[-.2,1.48,.36],[-.17,1.74,.32]],l:[[.1,1.25,-.28],[.28,1.18,-.24]],w:[[-.17,1.74,.32],[.2,1.86,.28]]},
      low:{r:[[-.15,1.18,.27],[.05,1.0,.27]],l:[[.03,1.17,-.26],[.2,1.12,-.2]],w:[[.05,1.0,.27],[.4,1.04,.25]]},
      pike:{r:[[-.17,1.2,.26],[-.02,1.04,.17]],l:[[.08,1.14,-.25],[.36,1.1,-.06]],w:[[-.02,1.04,.17],[.36,1.09,.1]]},
      twohand:{r:[[-.03,1.5,.33],[.0,1.8,.19]],l:[[.19,1.4,-.2],[.2,1.61,.03]],w:[[.21,1.6,.04],[.0,1.81,.18]]},
      couch:{r:[[-.15,1.22,.3],[.09,1.14,.28]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.09,1.14,.28],[.6,1.13,.25]]},
      raise:{r:[[.03,1.55,.34],[.0,1.84,.28]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.0,1.84,.28],[.13,2.12,.27]]},
      carry:{r:[[-.06,1.17,.28],[.18,1.11,.25]],l:[[.03,1.18,-.25],[.24,1.09,-.1]],w:[[.18,1.11,.25],[.2,1.4,.24]]},
      // Without arms: at ease, hands on the back, and with glasses at the eyes
      rest:{r:[[-.05,1.165,.262],[.05,.925,.235]],l:[[-.05,1.165,-.262],[.05,.925,-.235]],w:[[.05,.925,.235],[.05,.7,.235]]},
      back:{r:[[-.17,1.2,.25],[-.2,1.02,.03]],l:[[-.17,1.2,-.25],[-.215,1.0,-.03]],w:[[-.2,1.02,.03],[-.2,1.02,-.1]]},
      // Both hands at work in front of the body, or the right one held out
      work:{r:[[.04,1.14,.26],[.3,1.05,.1]],l:[[.04,1.14,-.26],[.3,1.05,-.1]],w:[[.3,1.05,.1],[.5,1.02,.1]]},
      give:{r:[[.08,1.16,.26],[.36,1.17,.17]],l:[[-.03,1.165,-.262],[.1,.95,-.22]],w:[[.36,1.17,.17],[.6,1.17,.17]]},
      glasses:{r:[[.13,1.36,.27],[.2,1.6,.075]],l:[[.13,1.36,-.27],[.2,1.6,-.075]],w:[[.2,1.6,.075],[.32,1.6,.075]]},
      draw:{r:[[-.24,1.42,.24],[.03,1.43,.09]],l:[[.32,1.41,-.17],[.58,1.42,-.05]],w:[[.58,1.42,-.05],[.03,1.43,.02]]}
}

/** One figure. o: dress and arms, see src/land/unitForms.js. */
export function figure(k,o,pose=o.pose||'stand',seed=1){
  const {at,ball,box,tube,bar,loft,ring,turned}=k,P=poses[pose],roll=dice(seed*7919),low=P.low||0,lean=P.lean||0,flesh=o.skin?[o.skin,'skin']:skin
  const breeches=cloth(o.legs||'#e9e5da'),boots=o.boots||black,bare=o.legs==='bare',riding=pose==='ride',strapLook=c=>leather[c]||cloth(c)
  // Thin plates need no round edges.
  const pad=(centre,size,look,turn,r)=>Math.min(...size)<.012?box(centre,size,look,turn):k.pad(centre,size,look,turn,r)
  P.legs.forEach((leg,side)=>{
    const mail=boots[1]==='mail'||boots[1]==='scale'||!!o.harness,look=bare?flesh:breeches,[h,n,f]=leg,out=side?-1:1,shin=q=>mix(n,f,q),kneeling=pose==='kneel'&&side===0,seat=riding?[h[0]-.03,h[1]-.01,h[2]*.4]:[h[0]-.01,h[1]+.085,h[2]*.55],behind=Math.PI/2
    const creased=(bend,much,many)=>o.harness?undefined:limbCreases(seed*2+side,bend,behind,much,many),calf=(u,w)=>.009*bell(u,.62,.09)*Math.max(0,Math.sin(w))+.004*bell(u,.45,.03)*Math.max(0,-Math.sin(w))**3-.003*bell(u,.5,.03)*Math.max(0,-Math.sin(w))
    if(bare&&!o.greaves&&!o.gaiters&&!(o.high&&!riding))tube([h,mix(h,n,.55),n,shin(.3),shin(.62),f],[[.094,.1],[.076,.084],[.055,.058],[.05,.056],[.041,.044],[.032,.036]],flesh,{n:18,steps:5,relief:calf})
    else if(o.hose){
      // Close hose of wool, one for each leg
      tube([seat,h,mix(h,n,.5),n,shin(.35),shin(.7),f],[[.06,.06],[.096,.102],[.078,.084],[.06,.064],[.057,.064],[.046,.05],[.043,.048]],look,{n:18,steps:7,relief:creased(.42,.0025,10)})
    }else if(!o.gaiters&&!o.high&&!o.greaves&&!o.puttees&&!o.stockings){
      // Trousers that fall on the shoe
      tube([seat,h,mix(h,n,.5),n,shin(.45),shin(.85),shin(1.02)],[[.06,.06],[.1,.106],[.087,.094],[.073,.08],[.069,.076],[.064,.072],[.066,.076]],look,{n:18,steps:7,relief:creased(.42,.007,15)})
      if(!mail)tube([h,n,shin(1)].map((p,i)=>[p[0],p[1],p[2]+out*[.1,.0745,.0655][i]]),[.0016,.0016,.0016],look,{n:4,steps:4})
    }else{
      if(bare)tube([h,mix(h,n,.55),n],[[.094,.1],[.077,.084],[.057,.06]],look,{n:18,steps:7}),ball(n,[.057,.06,.057],look,{n:14})
      else if(o.baggy)tube([seat,h,mix(h,n,.5),n,shin(.12),shin(.26)],[[.06,.06],[.118,.122],[.136,.138],[.13,.132],[.11,.114],[.052,.058]],look,{n:22,steps:7,relief:creased(.62,.012,16)})
      else if(o.wide)tube([seat,h,mix(h,n,.5),n,shin(.09),shin(.2)],[[.06,.06],[.104,.11],[.106,.112],[.084,.092],[.077,.085],[.05,.056]],look,{n:18,steps:7,relief:creased(.62,.008,14)})
      else tube([seat,h,mix(h,n,.55),n,shin(.1)],[[.06,.06],[.098,.104],[.084,.09],[.064,.069],[.058,.063]],look,{n:18,steps:6,relief:creased(.75,.0055,11)})
      if(o.greaves){
        // Bronze that follows the muscles of the leg, with a rolled edge and the knee in relief
        const q=(u,w)=>{const front=Math.max(0,-Math.sin(w)),side=Math.abs(Math.cos(w));return .004*front**14+.006*bell(u,.42,.11)*side**4+.007*bell(u,.1,.06)*front**2-.003*bell(u,.2,.02)*front+.002*bell(u,.02,.015)}
        tube([mix(n,h,.1),shin(.06),shin(.32),shin(.65),shin(.95)],[[.064,.07],[.062,.066],[.058,.064],[.047,.051],[.041,.046]],o.greaves,{n:22,steps:6,relief:q});tube([mix(n,h,.115),mix(n,h,.09)],[[.066,.072],[.067,.073]],o.greaves,{n:20,steps:1})
      }else if(o.puttees){tube([shin(.02),shin(.35),shin(.7),f],[[.06,.066],[.057,.068],[.045,.052],[.041,.046]],cloth(o.puttees),{n:18,steps:18,relief:(u,w)=>.0045*(((u*9.5+w/TAU*out)%1+1)%1)});tube([shin(-.02),shin(.05)],[[.064,.07],[.065,.071]],cloth(o.puttees),{n:16,steps:1})}
      else if(o.gaiters){
        const top=o.leggings?.12:-.12,edge=top<0?mix(n,h,-top):shin(top),low=o.leggings?[.06,.063]:[.077,.083]
        tube([edge,shin(Math.max(.05,top+.05)),shin(.35),shin(.72),f],[low,o.leggings?[.059,.063]:[.07,.075],[.058,.067],[.046,.052],[.05,.056]],cloth(o.gaiters),{n:18,steps:5,relief:creased(.8,.0028,7)})
        if(!o.leggings){tube([shin(.1),shin(.135)],[[.074,.0795],[.073,.0785]],black,{n:16,steps:1});const b=shin(.118);box([b[0]+.01,b[1],b[2]+out*.069],[.022,.02,.004],brass)}
        for(let i=0;i<(o.leggings?7:11);i++){const t=o.leggings?.2+i*.105:-.05+i*.092,q=t<0?mix(n,h,-t):shin(t),w=t<.35?.0675-(t>0?t*.018:0):.0615-(t-.35)*.04;ball([q[0]+.004,q[1],q[2]+out*w],o.leggings?.0042:.0058,brass,{n:6})}
        tube([[f[0]+.028,f[1]+.02,f[2]],[f[0]+.07,f[1]-.024,f[2]],[f[0]+.105,f[1]-.05,f[2]]],[[.04,.02],[.04,.014],[.032,.004]],cloth(o.gaiters),{n:9,steps:3})
      }else{
        const boots=o.stockings?cloth(o.stockings):o.boots||black,cavalry=riding&&!mail,topAt=mix(n,h,cavalry?.2:.1)
        tube([cavalry?mix(n,h,.12):shin(.03),n,shin(.35),shin(.72),f].slice(cavalry?0:1),[[.084,.092],[.074,.08],[.064,.073],[.052,.057],[.05,.055]].slice(cavalry?0:1),boots,{n:18,steps:7,relief:mail?undefined:creased(.86,.0055,8)});if(cavalry)tube([mix(n,h,.05),topAt],[[.079,.087],[.09,.099]],boots,{n:18,steps:2});else if(!mail)tube([shin(-.02),shin(.03)],[[.076,.082],[.075,.081]],boots,{n:16,steps:1})
      }
    }
    if(o.harness){ball(n,[.074,.07,.07],steel,{n:16});tube([mix(n,h,.16),mix(n,h,.1)],[[.09,.096],[.086,.092]],steel,{n:16,steps:1});at([n[0]+.01,n[1],n[2]+.062*out],[0,0,0],()=>turned([[0,.05],[.004,.055],[.014,.02],[.02,0]],steel,{turn:[0,-Math.PI/2*out,0],n:18}))}
    if(o.tails)for(let i=0;i<11;i++){const a=i/11*TAU,q=shin(.08);tube([[q[0]+.05*Math.cos(a),q[1],q[2]+.055*Math.sin(a)],[q[0]+.08*Math.cos(a),q[1]-.1,q[2]+.085*Math.sin(a)],[q[0]+.075*Math.cos(a),q[1]-.24,q[2]+.08*Math.sin(a)]],[.014,.019,.003],[o.tails,'fur'],{n:6,steps:3})}
    const back=side===0&&(pose==='charge'||pose==='step'),turn=kneeling?-1.05:back?-.2:0,place=kneeling?[f[0]-.02,.17,f[2]]:[f[0],riding?f[1]:Math.max(back?.135:.116,f[1]),f[2]]
    if(kneeling&&!bare)tube([shin(.8),place],[[.05,.05],[.045,.045]],o.high?boots:o.gaiters?cloth(o.gaiters):o.puttees?cloth(o.puttees):look,{n:12,steps:2})
    at(place,[0,0,0],()=>foot(k,o.barefoot?'bare':o.sandals?'sandal':o.high?'plain':o.boots&&!mail?'boot':mail?'plain':'shoe',boots,flesh,turn,out,!o.greaves))
    if(riding&&!o.noSaddle&&o.high!==false&&!o.horseArmour){ring([f[0]+.06,f[1]-.03,f[2]],.075,.006,steel,[0,Math.PI/2,0],20);box([f[0]+.06,f[1]-.104,f[2]],[.05,.008,.1],steel);tube([[f[0]+.06,f[1]+.045,f[2]],[n[0]-.02,n[1]-.02,n[2]+.055*out],[.06,.9,.2*out]],[[.012,.003],[.013,.003],[.013,.003]],hide,{n:5,across:[1,0,0]});if(o.spurs!==false&&o.high){bar([f[0]-.07,f[1]-.05,f[2]],[f[0]-.12,f[1]-.045,f[2]],.004,steel,.003,6);ring([f[0]-.125,f[1]-.045,f[2]],.009,.0025,steel,[],8)}}
    if(o.stripe)tube([h,mix(h,n,.5),n].map((p,i)=>[p[0],p[1],p[2]+out*[.099,.086,.068][i]]),Array(3).fill([.004,.013]),cloth(o.stripe),{n:5,steps:3})
  })
  // The seat of the breeches joins the legs.
  const [hipR,hipL]=P.legs.map(l=>l[0]),hip=mix(hipR,hipL,.5)
  if(!bare)tube([[hip[0]-lean*.05,hip[1]+.12,0],[hip[0],hip[1]+.02,0],[hip[0],hip[1]-.08,0],[hip[0],hip[1]-.12,0]],[[.125,.075],[.155,.104],[.13,.096],[.07,.05]],breeches,{n:22,steps:3})
  at([0,-low,0],[0,0,-lean],()=>{
    const c=Math.cos(lean),s=Math.sin(lean),legs=P.legs.map(l=>l.map(([x,y,z])=>[x*c-(y+low)*s,x*s+(y+low)*c,z]))
    const armour=o.armour,plate=armour&&(o.muscle||o.bands||armour[1]==='cloth'),mail=armour&&!plate,coat=mail?armour:cloth(o.coat),hem=riding?Math.max(.84,o.skirt??.86):Math.max(pose==='kneel'&&o.modern?.76:0,o.skirt??.72),cut=o.cut,tunic=!o.modern&&!o.buttons&&!o.collar
    const g=garment(k,{more:mail?.008:o.modern?.007:o.cuirass?-.004:.002,skirt:hem,flare:o.flare??.05,legs,room:(bare?.008:o.wide?.026:.016)+.01,pleats:o.tartan?26:o.pleats?16:tunic?13:9,deep:o.tartan?.006:tunic?.011:.007,much:mail?.002:o.modern?.0055:.0038,belted:!!(o.belt||o.sash)&&!o.cuirass,seed})
    const {on,strap,patch,button,stand,seam}=g,buttonLook=o.buttons==='white'?steel:brass,sided=draw=>{for(const s of [-1,1])draw(s)}
    const muscles=(h,q)=>{const a=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));return Math.cos(q)>0?.014*bell(h,1.315,.045)*bell(a,.46,.34)-.005*bell(h,1.258,.011)*bell(a,.46,.36)+[1.21,1.145,1.08].reduce((v,y)=>v+.0065*bell(h,y,.024)*bell(a,.2,.13),0)-.004*bell(a,0,.045)*bell(h,1.18,.14)+.004*bell(a,.75,.2)*bell(h,1.08,.05):.008*bell(h,1.33,.07)*bell(a,2.6,.35)-.006*bell(a,Math.PI,.08)*bell(h,1.25,.15)}
    // The coat
    const from=cut?.975:hem,skirtLook=o.tartan?['#24354a','tartan']:o.skirtColour?cloth(o.skirtColour):coat
    if(o.tartan||o.skirtColour){g.body(coat,.955,1.525);g.body(skirtLook,hem,.985,{d:.004,n:72})}else g.body(coat,from,mail?1.475:tunic?1.495:1.525,{n:from<.9?50:42})
    if(o.waistcoat&&cut){
      const w=cloth(o.waistcoat),open=o.lapels?[[1.17,-.05,.05],[1.08,-.36,.36],[1,-.72,.72]]:[[1.42,-.03,.03],[1.25,-.09,.09],[1.1,-.3,.3],[1,-.62,.62]]
      patch([...open,cut==='open'?[.86,-.7,.7]:[.95,-.8,.8]],w,{d:0,thick:.0035,n:8});for(let i=0;i<(cut==='open'?6:3);i++)button(1.13-i*.045,.03,.0062,buttonLook,.007);seam([[1.15,0],[1.0,0],[cut==='open'?.88:.96,0]],w,.0013,.007)
      if(cut==='open')sided(s=>patch([[.965,.3*s,.62*s],[.945,.32*s,.64*s],[.935,.34*s,.6*s]],w,{d:.007,thick:.003,n:3}))
    }
    if(cut==='open'){
      // Long skirts, hooked back so that their lining shows
      patch([[.99,.5,TAU-.5],[.93,.68,TAU-.68],[(hem+.93)/2,.86,TAU-.86],[hem,.98,TAU-.98]],coat,{d:.006,thick:.005,n:46,steps:3})
      sided(s=>{if(o.turnback){patch([[.93,.67*s,.75*s],[(hem+.93)/2,.85*s,1.14*s],[hem+.004,.97*s,1.62*s]],cloth(o.turnback),{d:.012,thick:.003,n:5,steps:3});patch([[.9,3.05*s,2.96*s],[(hem+.9)/2,3.05*s,2.55*s],[hem+.004,3.05*s,1.78*s]],cloth(o.turnback),{d:.012,thick:.003,n:5,steps:3});button(hem+.022,1.7*s,.009,buttonLook,.014)}
        // Pocket flap with its buttons
        patch([[.905,1.12*s,1.62*s],[.875,1.1*s,1.64*s],[.862,1.2*s,1.54*s]],coat,{d:.012,thick:.004,n:5});for(const a of [1.18,1.37,1.56])button(.872,a*s,.0068,buttonLook,.017)})
    }else if(cut==='tails')sided(s=>{
      patch([[.995,1.25*s,3.1*s],[.93,1.5*s,3.1*s],[(hem+.93)/2,1.85*s,3.08*s],[hem,2.05*s,3.06*s]],coat,{d:.006,thick:.005,n:9,steps:3})
      if(o.turnback){patch([[.92,1.52*s,1.6*s],[(hem+.92)/2,1.86*s,2.2*s],[hem+.004,2.06*s,2.5*s]],cloth(o.turnback),{d:.012,thick:.003,n:3,steps:3});patch([[.92,3.05*s,2.97*s],[(hem+.92)/2,3.04*s,2.8*s],[hem+.004,3.03*s,2.58*s]],cloth(o.turnback),{d:.012,thick:.003,n:3,steps:3});button(hem+.02,2.54*s,.0085,buttonLook,.014)}
      for(const h of [.985,.93,.87])button(h,2.8*s,.0078,buttonLook,.011)
    })
    if(o.tartan&&!riding){stand(.8,0,()=>{tube([[.01,.055,0],[.024,0,0],[.02,-.07,0]],[[.055,.012],[.062,.02],[.03,.01]],['#5a4636','fur'],{n:12,steps:5,relief:(u,w)=>.003*Math.sin(w*11+u*9)});pad([.012,.062,0],[.018,.028,.1],steel,[],.005);for(const z of [-.028,0,.028])tube([[.03,.01,z],[.04,-.035,z],[.038,-.08,z]],[.0035,.005,.009],white,{n:6,steps:3})},.004);strap([[.95,0],[.945,1.5],[.94,3.1],[.945,4.7],[.95,TAU]],.014,hide,{d:.01})}
    // Armour of antiquity
    if(plate&&!o.bands){
      g.body(armour,.965,1.5,{d:.009,fold:false,relief:o.muscle?muscles:undefined,n:o.muscle?60:40,step:o.muscle?.014:.03})
      if(o.muscle){strap([[.972,0],[.972,1.57],[.972,3.14],[.972,4.71],[.972,TAU]],.02,armour,{d:.011,thick:.005});sided(s=>{stand(1.2,1.57*s,()=>{pad([0,0,0],[.006,.035,.05],bronze,[],.002);bar([.004,-.018,0],[.004,.018,0],.005,bronze,.005,6)},.013);strap([[1.36,.62*s],[1.44,.85*s],[1.478,1.5*s],[1.43,2.3*s]],.055,armour,{d:.016});button(1.375,.64*s,.012,bronze,.022)})}
      else{
        // Linen corselet: borders, shoulder pieces tied on the chest
        const red=['#8a2c26','cloth'],line=(h,w,look,d=.012)=>strap([0,1.57,3.14,4.71,TAU].map(a=>[h,a]),w,look,{d,thick:.0025,steps:8});line(.98,.018,red);line(1.095,.03,red);line(1.095,.011,['#d9b04a','cloth'],.015);line(1.005,.007,['#d9b04a','cloth'])
        sided(s=>{strap([[1.31,.42*s],[1.38,.58*s],[1.45,.95*s],[1.475,1.57*s],[1.42,2.4*s]],.074,armour,{d:.013,thick:.007});strap([[1.318,.43*s],[1.38,.58*s],[1.45,.95*s]],.05,red,{d:.0195,thick:.0015});strap([[1.322,.435*s],[1.38,.58*s],[1.45,.95*s]],.038,armour,{d:.0205,thick:.0018});tube([on(1.32,.42*s,.022),on(1.27,.2*s,.02),on(1.235,.06*s,.014)],[.0028,.0028,.0028],red,{n:5});button(1.325,.43*s,.011,bronze,.021)})
        button(1.235,0,.011,bronze,.01)
      }
    }
    if(o.pteruges){const gap=plate?.014:.006;for(let j=0;j<2;j++)for(let i=0;i<18;i++){const a=(i+j/2)/18*TAU,w=.145,b=j?.82:.845;patch([[.975,a-w,a+w],[b+.004,a-w,a+w],[b-.004,a-w*.6,a+w*.6]],o.pteruges,{d:gap-j*.006,thick:.005,n:2,steps:1,fold:false});if(!j)patch([[b+.022,a-w,a+w],[b+.01,a-w,a+w]],o.muscle?['#d9b04a','cloth']:['#8a2c26','cloth'],{d:gap+.0045,thick:.0012,n:1,steps:1,fold:false})}}
    if(o.bands){
      // Lorica segmentata: hoops laced in front, breast and shoulder plates with hinges
      for(let i=0;i<7;i++){const h=1.0+i*.05;g.body(steel,h,h+.058,{fold:false,relief:q=>.017-.007*Math.max(0,q-h)/.058,n:40,step:.029});for(const s of [-1,1]){stand(h+.022,.13*s,()=>{pad([0,0,0],[.004,.016,.02],brass,[],.002);ring([.003,0,-.004*s],.004,.0014,brass,[0,Math.PI/2,0],8)},.019);button(h+.03,.6*s,.004,brass,.016)}seam([[h+.022,-.12],[h+.022,.12]],hide,.0022,.024)}
      sided(s=>{patch([[1.44,.12*s,.95*s],[1.38,.1*s,.8*s],[1.335,.1*s,.76*s]],steel,{d:.02,thick:.004,n:5,fold:false});for(const [h,a] of [[1.425,.2],[1.425,.7],[1.35,.18],[1.35,.62]])button(h,a*s,.0048,brass,.024);patch([[1.45,2.2*s,3.05*s],[1.35,2.3*s,3.05*s]],steel,{d:.02,thick:.004,n:5,fold:false});stand(1.385,0,()=>pad([0,0,0],[.005,.012,.045],brass,[],.002),.024)})
    }
    if(o.shoulders)sided(s=>{for(let i=0;i<4;i++)tube([[.108-.004*i,1.43-i*.03,(.082+i*.035)*s],[.066,1.478-i*.027,(.098+i*.037)*s],[0,1.499-i*.026,(.105+i*.037)*s],[-.066,1.478-i*.027,(.098+i*.037)*s],[-.108+.004*i,1.43-i*.03,(.082+i*.035)*s]],Array(5).fill([.0035,.027]),o.shoulders,{n:8,steps:4,across:[0,.6,-.8*s]});for(const x of [-.06,0,.06]){pad([x,1.489-Math.abs(x)*.28,.121*s],[.016,.004,.034],brass,[.75*s,0,-x*5],.002);for(let i=1;i<4;i++)ball([x,1.5-i*.027-Math.abs(x)*.28,(.107+i*.037)*s],.0045,brass,{n:6})}})
    if(mail&&!o.horseArmour){sided(s=>{strap([[1.33,.42*s],[1.4,.62*s],[1.46,1.05*s],[1.475,1.57*s],[1.43,2.3*s]],.092,armour,{d:.007,thick:.007});seam([[1.325,.72*s],[1.4,.98*s],[1.44,1.2*s]],hide,.004,.012)});tube([on(1.36,-.36,.017),on(1.35,-.12,.022),on(1.365,0,.02),on(1.35,.12,.022),on(1.36,.36,.017)],[.004,.0055,.0045,.0055,.004],brass,{n:6,steps:3});sided(s=>button(1.36,.38*s,.011,brass,.015))}
    if(o.phalerae){for(const h of [1.32,1.22,1.12])strap([-.95,-.4,0,.4,.95].map(a=>[h,a]),.018,hide,{d:.009});sided(s=>strap([[1.46,1.1*s],[1.36,.55*s],[1.2,.46*s],[1.06,.5*s]],.018,hide,{d:.01}));for(const h of [1.32,1.22,1.12])for(const a of [-.46,0,.46])stand(h,a,()=>{turned([[0,.027],[.004,.027],[.006,.021],[.004,.018],[.009,.01],[.011,0]],a?['#c9ccd0','metal']:['#d9b04a','metal'],{n:16})},.013);sided(s=>ring(on(1.415,.5*s,.018),.026,.0055,['#d9b04a','metal'],[0,Math.PI/2-.5*s,0],18))}
    if(o.pectoral){sided(s=>{strap([[1.38,.5*s],[1.45,.95*s],[1.475,1.57*s],[1.4,2.5*s],[1.3,2.95*s]],.026,hide)});strap([[1.24,.6],[1.23,1.57],[1.24,3.14],[1.23,4.71],[1.24,TAU-.6]],.026,hide);patch([[1.4,-.56,.56],[1.3,-.6,.6],[1.2,-.62,.62]],bronze,{d:.008,thick:.004,n:6,fold:false});for(const q of [.052,.036])ring(on(1.3,0,.0125),q,.0032,bronze,[0,Math.PI/2,0],24);stand(1.3,0,()=>turned([[0,.016],[.009,.01],[.011,0]],bronze,{n:12}),.011);for(const h of [1.382,1.218])for(const s of [-1,1])button(h,.5*s,.007,bronze,.012)}
    if(o.cuirass){
      const shape=(h,q)=>{const t=(h-1)/.42,a=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));return .014+.02*Math.sin(Math.max(0,t)*2.3)+(Math.cos(q)>0?.012*bell(a,0,.14)*bell(h,1.17,.16):-.006*bell(a,Math.PI,.1))};g.body(steel,.99,1.43,{fold:false,relief:shape,n:52,step:.02});const at2=(h,a)=>shape(h,a)+.0015;for(const h of [1.004,1.415])for(let i=0;i<26;i++){const a=i/26*TAU;button(h,a,.0062,o.harness?steel:brass,at2(h,a))}
      if(!o.harness)patch([[.998,0,TAU*.999],[.975,0,TAU*.999]],cloth('#a02a26'),{d:.016,thick:.006,n:40,fold:false});sided(s=>{strap([[1.36,.6*s],[1.43,.85*s],[1.478,1.5*s],[1.43,2.35*s]],.036,o.harness?hide:brass,{d:.036,thick:.005});for(let i=0;i<7;i++)button(1.37+i*.0155,(.62+i*.1)*s,o.harness?.003:.0068,brass,.042);button(1.36,.6*s,.014,brass,.04)});strap([0,1.57,3.14,4.71,TAU].map(a=>[1.055,a]),.022,hide,{d:.034,steps:8});stand(1.055,.04,()=>ring([0,0,0],.012,.0028,brass,[0,Math.PI/2,0],12),.047)
    }
    // Seams, lapels, buttons, lace and pockets of a coat
    const sewn=!armour&&!o.cuirass&&!tunic
    if(sewn&&!o.lapels&&!(o.waistcoat&&cut)){seam([[1.5,.09],[1.4,.085],[1.2,.08],[1.0,.08],...from<.9?[[from+.02,.08]]:[]],coat,.0022,.001);const n=o.modern?o.many||5:9;for(let i=0;i<n;i++)button(1.45-i*(o.modern?(.42/(n-1)):.054),.0,o.modern?.0078:.0075,o.buttons?buttonLook:['#4f4232','rubber'],.002);if(o.double)for(let i=0;i<7;i++)sided(s=>button(1.43-i*.062,(.36-i*.015)*s,.0078,buttonLook,.002))}
    if(o.lapels)sided(s=>{const c=cloth(o.lapels);patch([[1.455,.1*s,.95*s],[1.425,.06*s,.66*s],[1.36,.05*s,.56*s],[1.2,.05*s,.46*s],[1.05,o.modern||cut==='open'||!o.waistcoat?.06*s:.24*s,(o.waistcoat?.44:.4)*s],[1.02,(o.waistcoat?.34:.07)*s,(o.waistcoat?.4:.34)*s]],c,{d:.006,thick:.004,n:5,steps:3});for(let i=0;i<7;i++)button(i?1.41-i*.055:1.43,(i?.49-i*.018:.72)*s,.0074,buttonLook,.0115);if(cut==='open')for(let i=0;i<3;i++)button(1.012-i*.024,(.42+i*.05)*s,.007,buttonLook,.003)})
    if(o.braid){for(let i=0;i<12;i++){const h=1.43-i*.034,w=.72-i*.028,z=(1-Math.abs(6-i)/14);for(const d of [0,.009])seam([-1,-.5,0,.5,1].map(s=>[h-d-.006*(1-Math.abs(s)),w*s]),cloth(o.braid),.0026,.004);for(const s of [-1,0,1])button(h-.005,w*s,.0072,o.braidButtons==='white'?steel:brass,.006);sided(s=>ring(on(h-.005,(w+.06)*s,.004),.007,.0022,cloth(o.braid),[0,Math.PI/2-w*s,0],8))}sided(s=>seam([[1.45,.95*s],[1.3,.88*s],[1.1,.72*s],[1.0,.62*s]],cloth(o.braid),.0026,.004))}
    if(o.modern&&!o.cuirass){
      const pocket=(h,a,w,high,look=coat)=>{const t=w/2/g.radius(h,a);patch([[h+high/2,a-t,a+t],[h-high/2+.006,a-t,a+t],[h-high/2,a-t*.86,a+t*.86]],look,{d:.002,thick:.005,n:3});if(o.bellows)seam([[h+high/2,a],[h-high/2,a]],look,.0045,.004);patch([[h+high/2+.004,a-t*1.04,a+t*1.04],[h+high/2-.02,a-t*1.04,a+t*1.04],[h+high/2-.034,a-t*.3,a+t*.3]],look,{d:.007,thick:.0035,n:4});button(h+high/2-.023,a,.0055,buttonLook,.0105)}
      if(!o.parachute&&o.pockets!=='none'){if(o.pockets!=='low')sided(s=>pocket(1.285,.62*s,.105,.115));if(hem<.84&&!riding&&o.pockets!=='high')sided(s=>pocket((hem+.95)/2-.012,.95*s,.13,Math.min(.15,.93-hem)));if(o.pockets==='slant')sided(s=>pocket(1.285,.62*s,.13,.14))}
      sided(s=>{strap([[1.508,1.57*s],[1.485,1.57*s],[1.452,1.57*s],[1.43,1.57*s]],.045,o.strapColour?cloth(o.strapColour):coat,{d:.006,steps:2});button(1.5,1.57*s,.0062,buttonLook,.011)})
      if(hem<.84)seam([[1.0,Math.PI],[hem+.01,Math.PI]],coat,.002,.001)
    }
    // Belts and what hangs from them
    const belts=[].concat(o.belts||[]),over=(s,look,w=.05,d=.008)=>strap([[.97,-1.5*s],[1.03,-1.05*s],[1.15,-.4*s],[1.3,.33*s],[1.42,.9*s],[1.476,1.5*s],[1.41,2.25*s],[1.28,2.85*s],[1.14,3.55*s],[1.02,4.25*s],[.97,4.7*s]],w,look,{d,thick:.0045,steps:4})
    belts.forEach((b,i)=>over(i?-1:1,strapLook(b),o.beltWide||.052,.009+i*.005));if(belts.length&&!o.modern){if(o.beltPlate!==false&&belts.length>1)stand(1.24,.03,()=>{pad([0,0,0],[.005,.056,.042],o.beltPlate||brass,[],.004);ring([.003,0,0],.012,.0018,o.beltPlate||brass,[0,Math.PI/2,0],12)},.02);else{stand(1.3,.33,()=>{ring([0,0,0],.02,.003,brass,[0,Math.PI/2,0],12)},.014)}}
    if(o.roll&&!o.pack){tube([[.0,1.5,-.115],[.13,1.36,-.05],[.165,1.2,.055],[.09,1.02,.185],[-.06,.99,.19],[-.15,1.15,.09],[-.16,1.36,-.03],[-.06,1.5,-.11]],[.04,.045,.047,.045,.045,.047,.045,.04],cloth(o.roll),{n:14,steps:6,relief:(u,w)=>.0035*Math.sin(w*3+u*50)+.002*Math.sin(u*110)});ring([.03,1.0,.198],.049,.005,hide,[0,1.57,0],16);ring([.0,.996,.2],.049,.005,hide,[0,1.45,0],16)}
    const around=[0,1.05,2.1,3.14,4.18,5.23,TAU]
    if(o.belt){
      const look=strapLook(o.belt==='brown'&&tunic?'brown':o.belt),roman=o.scabbard==='right'||o.studs,d=plate?(o.bands?.02:.014):mail?.004:.003;strap(around.map(a=>[1.008,a]),o.beltHigh||(roman?.036:.045),look,{d,steps:7})
      if(roman){for(let i=0;i<22;i++){const a=i/22*TAU+.14;stand(1.008,a,()=>{pad([0,0,0],[.003,.03,.03],brass,[],.002);ball([.002,0,0],[.003,.006,.006],brass,{n:7})},d+.005)}
        if(o.apron)for(let i=-1.5;i<2;i++){const a=i*.17;patch([[.99,a-.05,a+.05],[.8,a-.045,a+.045]],hide,{d:.016,thick:.003,n:1,steps:3,fold:false});for(let j=0;j<6;j++)button(.96-j*.028,a,.0058,brass,.02);stand(.79,a,()=>tube([[0,.012,0],[.002,-.004,0],[0,-.022,0]],[[.002,.003],[.008,.002],[.001,.001]],brass,{n:6,steps:2}),.018)}}
      stand(1.008,0,()=>{if(o.buckle==='round'){turned([[0,.026],[.005,.026],[.006,.021],[.004,.018],[.006,.01],[.007,0]],brass,{n:18})}else if(o.buckle==='frame'){for(const y of [-.022,.022])bar([.002,y,-.026],[.002,y,.026],.0032,brass,.0032,6);for(const z of [-.026,0,.026])bar([.002,-.022,z],[.002,.022,z],.003,brass,.003,6)}else{pad([0,0,0],[.006,.046,.058],o.buckleLook||brass,[],.004);ring([.0035,0,0],.0145,.0022,o.buckleLook||brass,[0,Math.PI/2,0],16);ball([.003,0,0],[.0025,.007,.007],o.buckleLook||brass,{n:7})}},d+.006)
    }
    if(o.sash){g.body(cloth(o.sash),.962,1.055,{d:.007,fold:false,relief:(h,a)=>.0028*Math.sin(h*230+Math.sin(a*2)*2),n:36,step:.008});if(!riding)tube([on(.99,-1.25,.02),on(.88,-1.3,.02),on(.72,-1.35,.03)],[[.022,.01],[.02,.009],[.028,.012]],cloth(o.sash),{n:9,steps:4,relief:(u,w)=>.002*Math.sin(w*5)});if(o.barrels)for(const h of [.975,1.008,1.04])for(let i=0;i<9;i++)stand(h,-1.3+i*.32,()=>ball([0,0,0],[.006,.012,.012],cloth(o.barrels),{n:7}),.012)}
    if(o.pouches){
      const kind=o.pouches===true?'three':o.pouches,web=cloth(o.belt&&o.belt[0]==='#'?o.belt:'#8c8358'),look=kind==='web'||kind==='us'?web:strapLook(o.pouchLook||(o.belt==='black'?'black':'brown'))
      const pouch=(a,w,high,deep,h=1.0,flap=.45)=>stand(h,a,()=>{pad([deep/2-.004,-high*.06,0],[deep,high,w],look,[],.006);pad([deep/2+.001,high*(.5-flap/2)-high*.04,0],[deep+.003,high*flap,w+.004],look,[],.005);if(kind==='us'||kind==='web')ball([deep+.002,high*.1,0],.0038,brass,{n:6});else{pad([deep+.0015,-high*.12,0],[.003,high*.5,.013],look,[],.001);ball([deep+.003,-high*.27,0],.0036,brass,{n:6})}},.006)
      sided(s=>{
        if(kind==='three')for(let i=0;i<3;i++)pouch((.36+i*.33)*s,.052,.078,.036)
        if(kind==='two'){pouch(.7*s,.095,.082,.045,.995)}
        if(kind==='us')for(let i=0;i<5;i++)pouch((.27+i*.3)*s,.044,.082,.024,1.002,.35)
        // The British webbing: five small pouches a side in 1908, a large one from 1937
        if(kind==='web'){for(let i=0;i<3;i++)pouch((.42+i*.32)*s,.05,.07,.034,.99);for(let i=0;i<2;i++)pouch((.58+i*.32)*s,.05,.07,.032,1.062)}
        if(kind==='basic')stand(1.055,.6*s,()=>{pad([.03,-.03,0],[.07,.2,.12],look,[],.012);pad([.034,.045,0],[.072,.07,.124],look,[],.01);ball([.071,.02,0],.0045,brass,{n:6})},.006)
      });if(kind==='two'&&o.rearPouch!==false)pouch(Math.PI,.12,.07,.04)
    }
    if(o.cartridge)stand(.9,1.75,()=>{pad([.034,0,0],[.062,.12,.165],black,[],.01);pad([.05,.006,0],[.038,.128,.172],black,[],.008);o.badgeBox==='grenade'?(ball([.071,-.002,0],[.004,.016,.016],brass,{n:12}),tube([[.071,.012,0],[.073,.028,.006],[.071,.044,-.003]],[.007,.008,.001],brass,{n:6,steps:2})):ball([.07,.002,0],[.004,.026,.022],brass,{n:16});tube([[.055,-.06,0],[.072,-.072,0]],[[.008,.002],[.008,.002]],black,{n:5,steps:1})},.012)
    if(o.pack){
      const look=o.pack==='fur'?['#7c6044','fur']:o.pack==='cow'?['#5b3c28','fur']:cloth(o.pack),belt=o.packStrap?strapLook(o.packStrap):hide,H=o.packHigh||.3,W=o.packWide||.31,y=1.4-H/2,x=-.215
      pad([x,y,0],[.125,H,W],look,[],.024);pad([x-.06,y+H*.13,0],[.02,H*.74,W+.006],look,[],.009);for(const z of [-W*.3,W*.3]){pad([x-.072,y,z],[.004,H*.86,.02],belt,[],.001);ring([x-.0755,y-H*.22,z],.013,.0025,brass,[0,Math.PI/2,0],10)}
      if(o.roll){if(o.rollRound){tube([[x+.0,y-H*.42,-W/2-.035],[x,y+H*.3,-W/2-.035],[x,y+H/2+.035,-W/2+.03],[x,y+H/2+.04,0],[x,y+H/2+.035,W/2-.03],[x,y+H*.3,W/2+.035],[x,y-H*.42,W/2+.035]],Array(7).fill(.036),cloth(o.roll),{n:11,steps:4,relief:(u,w)=>.002*Math.sin(u*90)});for(const [yy,z] of [[y,-W/2-.035],[y,W/2+.035]])ring([x,yy,z],.038,.004,belt,[Math.PI/2,0,0],14);for(const z of [-.08,.08])ring([x,y+H/2+.04,z],.038,.004,belt,[],14)}
        else{turned([[-.2,0],[-.2,.046],[-.19,.056],[.19,.056],[.2,.046],[.2,0]],cloth(o.roll),{centre:[x,y+H/2+.06,0],turn:[0,Math.PI/2,0],n:20});sided(s=>{for(const q of [.016,.031])ring([x,y+H/2+.06,.2005*s],q,.003,cloth(o.roll),[],14)});for(const z of [-.115,0,.115])ring([x,y+H/2+.06,z],.0575,.0045,belt,[],18)}}
      if(o.tin){pad([x-.092,y-.02,0],[.055,.115,.155],[o.tin===true?'#4c4f45':o.tin,'iron'],[],.02);pad([x-.093,y+.022,0],[.057,.035,.158],[o.tin===true?'#4c4f45':o.tin,'iron'],[],.015);pad([x-.122,y-.01,0],[.003,.14,.016],belt,[],.001)}
      if(o.spade==='pack'){bar([x-.09,y-.17,.1],[x-.09,y+.1,.1],.013,ash,.013,8);pad([x-.09,y+.06,.1],[.008,.16,.13],['#50524b','iron'],[],.004)}
      sided(s=>{strap([[1.44,2.2*s],[1.476,1.5*s],[1.425,.92*s],[1.32,.66*s],[1.2,.72*s],[1.12,1.05*s],[1.08,1.6*s],[1.09,2.2*s]],.032,belt,{d:.007,steps:4});stand(1.3,.665*s,()=>ring([0,0,0],.016,.0028,brass,[0,Math.PI/2,0],10),.014)})
    }
    if(o.parachute){const web=cloth('#9a9068');pad([-.2,1.22,0],[.13,.4,.31],web,[],.04);pad([-.268,1.22,0],[.01,.34,.25],web,[],.004);stand(1.03,0,()=>{pad([.05,0,0],[.09,.17,.3],web,[],.028);pad([.097,.01,0],[.004,.05,.12],['#b5523a','cloth'],[],.002);ring([.1,.02,.115],.022,.0035,steel,[0,Math.PI/2,0],14)},.012);sided(s=>{strap([[1.42,2.5*s],[1.476,1.5*s],[1.4,.72*s],[1.25,.62*s],[1.1,.62*s]],.042,web,{d:.008,steps:4});stand(1.3,.63*s,()=>ring([0,0,0],.018,.004,steel,[0,Math.PI/2,0],12),.016)});strap([[1.27,-.62],[1.27,0],[1.27,.62]],.04,web,{d:.013})}
    if(o.bread){const look=cloth(o.bread);stand(.9,-2.0,()=>{pad([.03,0,0],[.055,.18,.2],look,[],.018);pad([.04,.036,0],[.045,.115,.206],look,[],.012);for(const z of [-.06,.06]){pad([.064,.0,z],[.003,.12,.016],strapLook('brown'),[],.001);ball([.066,-.045,z],.005,brass,{n:6})}},.008);if(!o.modern||o.breadStrap)over(1,look,.03,.007)}
    if(o.bottle)stand(.92,2.05,()=>{const c=cloth(o.bottle);ball([.036,0,0],[.036,.085,.064],c,{n:18});bar([.036,.075,0],[.036,.104,0],.0125,black,.0135,10);ring([.036,0,0],.074,.0035,hide,[0,Math.PI/2,0],20);if(o.cup)pad([.04,.05,0],[.06,.05,.09],['#4a4c46','iron'],[],.02);pad([.07,.02,0],[.003,.1,.02],hide,[],.001)},.008)
    if(o.spade===true)stand(.86,-2.5,()=>{pad([.016,0,0],[.014,.19,.15],['#4a4a44','iron'],[],.008);pad([.018,.02,0],[.018,.11,.156],hide,[],.006);bar([.018,-.08,0],[.018,-.32,0],.0135,ash,.0135,8);ball([.018,-.325,0],.017,ash,{n:8})},.01)
    if(o.mask)at(on(.95,Math.PI-.55,.05),[0,Math.PI/2+.45,.2],()=>{const m=[o.maskLook||'#59604f','paint'];turned([[-.15,0],[-.15,.045],[-.145,.05],[.1,.05],[.1,.054],[.145,.054],[.152,.047],[.152,0]],m,{n:20});for(let i=0;i<7;i++)ring([-.12+i*.03,0,0],.05,.0022,m,[0,Math.PI/2,0],16);box([.105,0,.054],[.05,.014,.005],steel);ring([-.05,0,0],.052,.004,cloth('#6d6a4a'),[0,Math.PI/2,0],16)})
    if(o.satchel)stand(1.23,.05,()=>{pad([.045,0,0],[.08,.2,.24],cloth(o.satchel),[],.02);pad([.05,.05,0],[.084,.11,.246],cloth(o.satchel),[],.016);for(const z of [-.07,.07])ball([.093,.0,z],.0045,brass,{n:6})},.01),strap([[1.33,.75],[1.42,1.1],[1.476,1.6],[1.45,2.4]],.025,cloth(o.satchel),{d:.012})
    if(o.scabbard){const right=o.scabbard==='right',s=right?1:-1,l=o.scabbardLong||.6,a=on(.985,1.5*s,.035),b=[a[0]-l*.42,a[1]-l*.88,a[2]*1.12+.02*s],look=o.scabbardLook||black,d=Math.hypot(...b.map((v,i)=>v-a[i])),wide=right?.031:o.scabbardWide||.02,trimmed=o.scabbardTrim||brass,oval=(x,w,t)=>Array.from({length:14},(_,i)=>{const q=i/14*TAU;return [x,w*Math.cos(q),t*Math.sin(q)]}),bow=x=>o.curved?-.055*Math.sin(Math.min(1,x/d)*Math.PI*.9):0
      k.frame(a,b.map((v,i)=>v-a[i]),[1,0,0],()=>{const shape=x=>oval(x,wide*(1-.28*x/d)*(x>d*.93?1-(x-d*.93)/(d*.07)*.75:1),.011).map(([p,q,r])=>[p,q+bow(x),r]);loft([0,.2,.4,.6,.8,.93,1].map(t=>shape(t*d)),look,{smooth:true});for(const x of right?[.015,.11,d*.84]:[.012,d*.33,d*.88])loft([x,x+.028].map(x=>oval(x,wide*(1.09-.28*x/d),.0135).map(([p,q,r])=>[p,q+bow(x),r])),trimmed);if(right)ball([d+.006,0,0],[.01,.014,.012],trimmed,{n:8})
        if(!o.drawn)at([0,0,0],[0,Math.PI,0],()=>{if(right||o.hilt==='gladius'){ball([.02,0,0],[.018,.032,.022],['#6b4a2b','wood'],{n:12});for(let i=0;i<4;i++)ball([.045+i*.018,0,0],[.0105,.0135,.0125],['#d9ceb2','leather'],{n:9});ball([.134,0,0],[.023,.026,.024],['#6b4a2b','wood'],{n:12})}else if(o.hilt==='cross'){box([.006,0,0],[.012,.17,.014],steel);bar([.01,0,0],[.11,0,0],.0125,hide,.0115,9);turned([[.108,0],[.112,.022],[.128,.024],[.136,0]],steel,{n:14})}else{box([.006,0,0],[.01,.07,.02],trimmed);bar([.01,0,0],[.105,0,0],.0122,black,.0118,9);ball([.114,0,0],[.014,.016,.015],trimmed,{n:9});tube([[.112,0,0],[.09,.042,0],[.03,.044,0],[.008,.03,0]],[.0035,.004,.004,.0035],trimmed,{n:5,steps:3})}})})
      if(right||o.cloak||armour&&!o.modern)over(-s,hide,.018,mail?.02:.028)
      if(o.dagger)k.frame(on(.985,-1.2*s,.035),[-.2,-1,-.08*s],[1,0,0],()=>{loft([[0,.03],[.1,.027],[.17,.03],[.25,.004]].map(([x,w])=>oval(x,w,.007)),steel);for(const x of [.02,.12])loft([x,x+.012].map(x=>oval(x,.033,.009)),brass);bar([0,0,0],[-.09,0,0],.0095,steel,.0095,8);ball([-.045,0,0],[.01,.015,.008],steel,{n:8});pad([-.095,0,0],[.012,.04,.012],steel,[],.005)})}
    if(o.cloak){
      // The cloak hangs from the shoulders and is held by a brooch on the right one.
      const look=cloth(o.cloak),many=26,wave=(u,q)=>u*(.018*Math.sin(q*11+seed)+.008*Math.sin(q*23+seed*2)),wind=pose==='charge'||o.pace==='gallop'?.35:pose==='step'?.12:.04,rows=[[1.5,.075,1.9],[1.46,.125,1.65],[1.36,.17,1.45],[1.15,.2,1.35],[.95,.225,1.3],[.62,.26,1.25]]
      loft(Array.from({length:many},(_,j)=>{const q=j/(many-1)*2-1,p=(i,d)=>{const [h,r,w]=rows[i],u=i/(rows.length-1),a=Math.PI+q*w*(1-u*.12),R=r+wave(u,q)+d;return [R*Math.cos(a)*(i<2?1:.92)-wind*u*u*.8-.012,h+(riding&&i>2?(i-2)*.02:0)+wind*u*u*.35,R*Math.sin(a)*1.12]};return [...rows.map((_,i)=>p(i,.003)),...rows.map((_,i)=>p(rows.length-1-i,-.003))]}),look,{smooth:true})
      tube([[-.07,1.5,-.1],[.045,1.485,-.115],[.1,1.45,-.04],[.095,1.455,.05],[.03,1.495,.11],[-.07,1.5,.1]],[[.02,.03],[.028,.02],[.032,.02],[.03,.02],[.03,.024],[.02,.03]],look,{n:12,steps:5,relief:(u,w)=>.005*Math.sin(w*4+u*12)});turned([[0,.02],[.004,.02],[.005,.013],[.009,.008],[.01,0]],bronze,{centre:[.075,1.478,.095],turn:[0,-.75,.5],n:14})
    }
    // Lacquered plates laced with silk: rows around the body, shoulder guards and a skirt in four parts
    if(o.lames){const look=o.lames,lace=['#e9e5da','cloth'];for(let i=0;i<7;i++)g.body(look,1.0+i*.055,1.06+i*.055,{fold:false,relief:q=>.02-.007*(q-1-i*.055)/.06,n:40,step:.03})
      sided(s=>{for(let i=0;i<5;i++){at([0,1.43-i*.06,(.215+i*.016)*s],[-.22*s,0,0],()=>{pad([0,0,0],[.27,.056,.012],look,[],.004);box([0,-.02,.0075*s],[.26,.006,.002],lace)})}strap([[1.36,.5*s],[1.44,.8*s],[1.478,1.5*s],[1.43,2.3*s]],.05,look,{d:.018})})
      for(const a of [0,1.57,3.14,4.71])for(let i=0;i<4;i++){const h=.975-i*.062;patch([[h,a-.62,a+.62],[h-.058,a-.66,a+.66]],look,{d:.03+i*.012,thick:.006,n:7,fold:false});patch([[h-.04,a-.6,a+.6],[h-.047,a-.6,a+.6]],lace,{d:.0375+i*.012,thick:.0015,n:7,fold:false})}
      strap([[1.0,0],[1.0,1.57],[1.0,3.14],[1.0,4.71],[1.0,TAU]],.03,cloth(o.sash||'#e9e5da'),{d:.028,steps:7})}
    // Quilted cotton, sewn in lozenges
    if(o.quilted)for(let i=0;i<22;i++)for(const s of [-1,1])seam([[1.44,i/22*TAU],[(1.44+hem)/2,i/22*TAU+s*.57],[hem+.03,i/22*TAU+s*1.14]],coat,.0026,.002)
    // Woven stripes and discs on a late Roman tunic
    if(o.woven){const c=cloth(o.woven);sided(s=>{for(const f of [0,Math.PI])strap([[1.46,f+.5*s],[1.3,f+.3*s],[1.1,f+.28*s]],.016,c,{d:.003,thick:.001});for(const f of [.42,Math.PI-.42]){const p=hem+.1;stand(p,f*s,()=>{turned([[0,.045],[.0025,.045],[.0025,0]],c,{n:20});ring([.003,0,0],.03,.003,coat,[0,Math.PI/2,0],18)},.004)}})}
    // The stiff front of an Egyptian kilt; a cross sewn on the breast; loops with cartridges; a rig for magazines; a flak jacket
    if(o.apronCloth)patch([[.985,-.3,.3],[hem+.08,-.26,.26],[hem-.03,-.06,.06]],cloth(o.apronCloth),{d:.018,thick:.006,n:6,steps:3})
    if(o.chestCross){const c=cloth(o.chestCross);patch([[1.4,-.1,.1],[1.12,-.1,.1]],c,{d:o.cuirass?.05:.012,thick:.002,n:2,fold:false});patch([[1.3,-.36,.36],[1.245,-.36,.36]],c,{d:o.cuirass?.05:.0125,thick:.002,n:6,fold:false})}
    if(o.cartridges)for(const s of o.cartridges===2?[-1,1]:[1]){over(s,hide,.05,.008);for(const [a,b] of [[[1.15,-.4*s],[1.3,.33*s]],[[1.3,.33*s],[1.42,.9*s]]])for(let i=0;i<9;i++){const t=(i+.5)/9,h=a[0]+(b[0]-a[0])*t,q=a[1]+(b[1]-a[1])*t,p=on(h,q,.018);bar([p[0]-.002,p[1]-.022,p[2]-.012*s],[p[0]+.002,p[1]+.026,p[2]+.014*s],.0052,brass,.0045,6)}}
    if(o.flak){const c=cloth(o.flak);g.body(c,1.0,1.47,{d:.024,fold:false,relief:(h,a)=>.002*Math.sin(h*42),n:44,step:.03});seam([[1.46,.0],[1.2,.0],[1.0,.0]],c,.004,.027);sided(s=>{patch([[1.25,.32*s,.85*s],[1.1,.32*s,.85*s]],c,{d:.03,thick:.008,n:4,fold:false});strap([[1.36,.6*s],[1.44,.9*s],[1.478,1.5*s],[1.43,2.3*s]],.085,c,{d:.02,thick:.012})})}
    if(o.belted){over(-1,cloth('#4a4632'),.03,.034);for(let i=0;i<26;i++){const t=i/25,h=1.42-.36*t,q=-.9+1.7*t,p=on(h,q,.046);bar([p[0]-.004,p[1]-.016,p[2]-.024],[p[0]+.004,p[1]+.016,p[2]+.024],.0055,brass,.003,6)}}
    if(o.rig){const c=cloth(o.rig);strap([-1.3,-.6,0,.6,1.3].map(a=>[1.2,a]),.15,c,{d:.012,thick:.006});for(let i=-1.5;i<2;i++)stand(1.2,i*.36,()=>{pad([.024,0,0],[.036,.17,.062],c,[],.01);pad([.028,.05,0],[.036,.07,.066],c,[],.008);bar([.047,.025,-.008],[.047,.025,.008],.004,['#7a5a36','wood'],.004,6)},.014);sided(s=>strap([[1.28,.95*s],[1.4,1.05*s],[1.478,1.5*s],[1.4,2.4*s],[1.22,2.95*s]],.026,c,{d:.012}))}
    // Two frames of eagle feathers rise behind a Polish hussar.
    if(o.badgeCross){const c=cloth(o.badgeCross);patch([[1.37,-.5,-.36],[1.25,-.5,-.36]],c,{d:.02,thick:.002,n:2,fold:false});patch([[1.325,-.68,-.18],[1.3,-.68,-.18]],c,{d:.021,thick:.002,n:5,fold:false})}
    if(o.pinions)sided(s=>{const rod=Array.from({length:9},(_,i)=>{const t=i/8;return [-.2-.16*Math.sin(t*2.2)+.3*t*t,1.0+1.12*t,(.1+.03*t)*s]});tube(rod,Array(9).fill([.014,.011]),['#a02a26','paint'],{n:7,steps:2});for(let i=0;i<26;i++){const t=.16+i/25*.84,j=Math.min(7,Math.floor(t*8)),p=mix(rod[j],rod[j+1],t*8-j),a=.35+t*1.15;tube([p,[p[0]-.11*Math.cos(a-.6),p[1]+.11*Math.sin(a-.6),p[2]+.008*s],[p[0]-.2*Math.cos(a-.5),p[1]+.2*Math.sin(a-.5)-.01,p[2]+.016*s]],[[.003,.002],[.017,.002],[.006,.001]],[i%2?'#e9e5da':'#cfc8b8','fur'],{n:5,steps:3,across:[0,1,0]})}})
    if(o.rest)tube([[.86,.02,.13],[.84,.8,.115],[.835,1.37,.1]],[.011,.0125,.012],ash,{n:8,steps:3}),tube([[.835,1.455,.055],[.835,1.38,.075],[.835,1.365,.1],[.835,1.38,.125],[.835,1.455,.145]],[.005,.006,.007,.006,.005],steel,{n:6,steps:3})
    if(o.bandolier){over(1,hide,.03,.009);for(let i=0;i<9;i++){const a=-.9+i*.28,h=1.36-i*.032,p=on(h,a,.022);bar(p,[p[0],p[1]-.075,p[2]],.011,['#7a5a36','wood'],.0115,9);ball(p,[.009,.009,.009],['#4b2d1c','wood'],{n:7})}}
    if(o.pelisse){const c=cloth(o.pelisse),fur=[o.furTrim||'#e9e5da','fur'],shag=(u,w)=>.003*Math.sin(u*60+w*4);tube([[.0,1.48,-.16],[-.05,1.3,-.29],[-.07,1.02,-.3]],[[.05,.1],[.06,.11],[.05,.1]],c,{n:18,steps:6,relief:(u,w)=>.004*Math.sin(u*20+w*3)});tube([[-.06,1.42,-.3],[-.1,1.2,-.37],[-.13,.95,-.35]],[[.05,.045],[.05,.045],[.045,.042]],c,{n:12,steps:5,relief:(u,w)=>.004*Math.sin(u*30+w*2)});tube([[.08,1.46,-.12],[.05,1.3,-.33],[.03,1.0,-.33]],[.022,.022,.022],fur,{n:9,steps:6,relief:shag});tube([[.05,.98,-.36],[-.06,.965,-.39],[-.17,.99,-.33]],[.022,.022,.022],fur,{n:9,steps:4,relief:shag});for(let i=0;i<8;i++)tube([[.045,1.39-i*.048,-.3-.03*bell(i,3,3)],[.0,1.38-i*.048,-.377],[-.05,1.385-i*.048,-.4]],[.0035,.0042,.0035],cloth(o.braid||'#e9e5da'),{n:5,steps:3});tube([[.06,1.47,-.13],[.12,1.42,-.02],[.09,1.44,.07],[.0,1.49,.12]],Array(4).fill(.0045),cloth(o.braid||'#e9e5da'),{n:5,steps:4})}
    // Collar, neckcloth and shoulders
    const around2=(rows,look,gap,n=22)=>loft(Array.from({length:n+1},(_,i)=>{const a=gap+(TAU-gap*2)*i/n,p=([h,x,z,tip=0],d)=>[(x+d)*Math.cos(a)-.004,h-tip*Math.max(0,Math.cos(a))**6,(z+d)*Math.sin(a)];return [...rows.map(r=>p(r,.0)),...rows.map(r=>p(r,-.004)).reverse()]}),look,{smooth:true})
    if(o.collar&&!o.modern)around2([[1.488,.073,.083],[1.51,.066,.072],[1.545,.0655,.068]],cloth(o.collar),.12)
    else if(o.modern){const c=cloth(o.collar||coat);around2([[1.488,.074,.084],[1.51,.066,.072],[1.538,.064,.066]],c,.16);if(o.stand!==true){around2([[1.539,.064,.066],[1.527,.071,.075],[1.497,.083,.094,.024]],c,.22);if(o.patch)sided(s=>pad([.0705,1.496,.036*s],[.004,.024,.04],cloth(o.patch),[0,-.42*s,.32],.002))}else if(o.patch)sided(s=>pad([.0615,1.522,.03*s],[.004,.024,.034],cloth(o.patch),[0,-.45*s,.02],.002));if(o.tie){tube([[.066,1.515,0],[.09,1.47,0],[.115,1.4,0]],[[.011,.006],[.014,.004],[.016,.004]],cloth(o.tie),{n:6})}}
    if(o.stock){around2([[1.488,.06,.064],[1.515,.061,.064],[1.548,.0585,.061]],cloth(o.stock),.02);if(!o.collar)around2([[1.49,.072,.08],[1.5,.075,.083],[1.512,.07,.077],[1.502,.066,.072]],cloth(o.coat),.2);if(o.frill!==false&&!o.high2)tube([[.062,1.505,0],[.09,1.47,0],[.108,1.42,0]],[[.018,.006],[.026,.008],[.014,.004]],white,{n:10,steps:4,relief:(u,w)=>.0035*Math.sin(w*6+u*9)})}
    if(o.scarf)tube([[-.07,1.5,-.03],[-.02,1.51,-.09],[.065,1.485,-.05],[.09,1.465,.0],[.065,1.485,.05],[-.02,1.51,.09],[-.07,1.5,.03]],Array(7).fill([.02,.016]),cloth(o.scarf),{n:9,steps:4,relief:(u,w)=>.004*Math.sin(w*4+u*30)})
    if(o.epaulettes)sided(s=>{const c=cloth(o.epaulettes);strap([[1.507,1.57*s],[1.485,1.57*s],[1.448,1.57*s]],.05,c,{d:.007,steps:2});ball([0,1.466,.188*s],[.062,.016,.046],c,{n:16});tube([[.055,1.475,.17*s],[.045,1.476,.215*s],[0,1.476,.235*s],[-.045,1.476,.215*s],[-.055,1.475,.17*s]],Array(5).fill(.009),c,{n:7,steps:3});for(let i=0;i<19;i++){const a=-.2+i/18*(Math.PI+.4),x=.06*Math.cos(a),z=(.188+.048*Math.sin(a))*s;bar([x,1.468,z],[x*1.05,1.405,z+.01*s],.0048,c,.0056,5)}})
    if(o.wings)sided(s=>{const c=cloth(o.wings);tube([[.06,1.44,.16*s],[.045,1.462,.2*s],[0,1.47,.225*s],[-.045,1.462,.2*s],[-.06,1.44,.16*s]],[[.004,.02],[.005,.026],[.005,.03],[.005,.026],[.004,.02]],c,{n:7,steps:3})})
    // Arms: the hands go where the weapon needs them.
    const hold=o.free?{...holds[o.hold],l:[[-.01,1.16,-.27],[.07,.93,-.235]]}:holds[o.hold||'shoulder'],[start,end]=hold.w
    // What the weapon does in a fight. Who marches with it upright does nothing.
    const busy=!['carry','upright','shoulder'].includes(o.hold||'shoulder'),act=['sword','sabre','straight','kukri','staff','axe','katana','khopesh','longsword','falx','macuahuitl','falcata','sagaris'].includes(o.arms)||o.hold==='twohand'?'swing':o.arms==='eagle'||busy&&['spear','sarissa','lance','pike','iklwa','longpike','kopia','halberd','poleaxe','uhlan','uhlanaustrian','rammer'].includes(o.arms)?'thrust':busy&&['javelin','dart','pilum','stickgrenade','sling'].includes(o.arms)?'cast':null
    const bowed=['bow','longbow','horsebow','yumi'].includes(o.arms),arm=(side,[e,h],[start,end]=hold.w,free=false)=>{
      const line=end.map((v,i)=>v-start[i]),reach=Math.hypot(...line)
      const top=[0,1.43,.09*side],s=[0,1.395,.168*side],bareArm=o.sleeves==='bare',look=bareArm?flesh:cloth(o.sleeves||o.coat),inner=Math.PI/2,creased=limbCreases(seed*3+side+5,.56,inner,o.modern?.0085:.007,15),short=o.half?limbCreases(seed+side,.6,inner,.005,9):null,rounded=(u,w)=>.005*bell(u,.42,.08)*Math.abs(Math.cos(w))+.004*bell(u,.2,.08)
      if(bareArm||o.half)tube([top,s,mix(s,e,.55),e,mix(e,h,.3),mix(e,h,.93)],[[.036,.045],[.056,.06],[.05,.053],[.04,.042],[.043,.044],[.026,.022]],flesh,{n:16,steps:5,relief:rounded})
      if(o.pteruges)k.frame(s,e.map((v,i)=>v-s[i]),[1,0,0],()=>{for(let i=0;i<11;i++){const a=i/11*TAU,q=o.half?.082:.069;at([.05,q*Math.cos(a),q*Math.sin(a)],[a,0,0],()=>{box([0,0,0],[.13,.006,.034],o.pteruges);box([.052,.0035,0],[.012,.002,.034],o.muscle?['#d9b04a','cloth']:['#8a2c26','cloth'])})}})
      if(tunic&&bareArm&&!o.pteruges)tube([top,s,mix(s,e,.2),mix(s,e,.185)],[[.04,.049],[.063,.067],[.066,.07],[.056,.059]],cloth(o.coat),{n:18,steps:4})
      if(o.half)tube([top,s,mix(s,e,.55),mix(s,e,.8),mix(s,e,.78)],[[.042,.05],[.064,.067],[.068,.071],[.074,.078],[.06,.063]],look,{n:18,steps:5,relief:(u,w)=>short(u,w)+.004*u*Math.sin(w*5+seed)})
      if(!bareArm&&!o.half){
        tube([top,s,mix(s,e,.5),e,mix(e,h,.45),mix(e,h,.89)],[[.04,.048],[.06,.065],[.058,.062],[.05,.053],[.045,.048],[.0385,.041]],look,{n:18,steps:8,relief:o.harness?undefined:(u,w)=>creased(u,w)*Math.min(1,u*5)})
        if(o.cuffs){const wide=cut==='open'?1.12:1,c0=mix(e,h,cut==='open'?.52:.66),c1=mix(e,h,.915);tube([c0,mix(c0,c1,.08),c1,mix(e,h,.905)],[[.05,.052],[.053*wide,.056*wide],[.0505*wide,.053*wide],[.037,.039]],cloth(o.cuffs),{n:18,steps:2});if(!riding||o.buttons)for(let i=0;i<3;i++){const q=mix(e,h,cut==='open'?.62+i*.1:.72+i*.075);ball([q[0],q[1],q[2]+(.0535*wide-(cut==='open'?0:.001))*side],[.007,.007,.0035],buttonLook,{n:7})}}
        else if(!mail)tube([mix(e,h,.83),mix(e,h,.905)],[.0425,.0415],look,{n:16,steps:1})
      }
      if(o.harness){ball(e,[.056,.056,.05],steel,{n:14});at([e[0],e[1],e[2]+.05*side],[0,0,0],()=>turned([[0,.045],[.004,.05],[.012,.02],[.016,0]],steel,{turn:[0,-Math.PI/2*side,0],n:18}));const g=mix(e,h,.72);tube([g,mix(e,h,.93)],[[.054,.056],[.038,.04]],steel,{n:16,steps:2})}
      if(o.slashes){const c=cloth(o.slashes);for(const [p,q,r] of [[s,e,.078],[e,h,.062]]){const at1=mix(p,q,.15),at3=mix(p,q,p===s?.92:.7);tube([at1,mix(p,q,.5),at3],[[r*.8,r*.8],[r,r],[r*.72,r*.72]],look,{n:20,steps:5,relief:(u,w)=>.004*Math.cos(w*8)});k.frame(at1,q.map((v,i)=>v-p[i]),[0,1,0],()=>{const l=Math.hypot(...at3.map((v,i)=>v-at1[i]));for(let i=0;i<8;i++){const a=i/8*TAU+.39,P=(x,d)=>[x*l,d*Math.cos(a),d*Math.sin(a)];tube([P(.12,r*.84),P(.5,r*1.03),P(.88,r*.78)],[.003,.009,.003],c,{n:6,steps:4})}})}}
      if(o.tails){const m=mix(s,e,.8);for(let i=0;i<9;i++){const a=i/9*TAU;tube([[m[0]+.045*Math.cos(a),m[1],m[2]+.045*Math.sin(a)],[m[0]+.075*Math.cos(a),m[1]-.07,m[2]+.075*Math.sin(a)],[m[0]+.07*Math.cos(a),m[1]-.17,m[2]+.07*Math.sin(a)]],[.012,.016,.003],[o.tails,'fur'],{n:6,steps:3})}}
      const along=h.reduce((v,q,i)=>v+(q-start[i])*line[i],0)/reach,off=Math.hypot(...h.map((q,i)=>q-start[i]-line[i]/reach*along)),armed=free||o.arms&&off<.075&&along>-.1,holding=bowed||o.arms==='sling'&&side>0?[0,1,0]:armed?line:side<0&&o.shield?[0,1,0]:side<0&&riding?[0,.2,1]:null
      hand(k,armed&&!bowed&&!free?start.map((v,i)=>v+line[i]/reach*along):h,e,side,o.gloves?cloth(o.gloves):flesh,holding,['spear','lance','pike','sarissa','pilum','sword','sabre','straight','kukri','iklwa','axe','katana','longpike','kopia','staff','eagle','khopesh','longsword','falx','halberd','poleaxe','macuahuitl','falcata','sagaris','uhlan','uhlanaustrian','rammer'].includes(o.arms)?.014:o.arms==='javelin'||o.arms==='dart'?.01:.019)
    }
    // Archers and crossbowmen shoot, take a new arrow and draw again
    const archer=o.hold==='draw'&&bowed?'bow':o.hold==='aim'&&o.arms==='crossbow'?'crossbow':null
    if(archer){
      const poses=archery[archer].poses(hold,o),[{arrow:[nock,way]}]=poses
      k.acts(i=>{const p=poses[i];arm(1,p.r,p.w,p.free);arm(-1,p.l,p.w);weapon(k,o.arms,...p.w,null,null,p.pull)},archer,poses)
      arrow(k,nock,way,archer==='bow'?Math.hypot(...nock.map((v,i)=>hold.w[0][i]+(i?0:.1)-v)):0)
    }
    const both=o.hold==='twohand',fight=()=>{arm(1,hold.r);if(both)arm(-1,hold.l);if(o.arms)weapon(k,o.arms,start,end,o.sling&&strapLook(o.sling),act)}
    if(!both&&!archer)arm(-1,hold.l)
    if(archer){}else if(act==='swing'||act==='cast')k.swings([0,1.395,.168],hold.r[1][1]>1.4?-1.25:o.arms==='staff'?-.5:.9,act==='cast',fight);else fight()
    if(o.spare)for(let i=0;i<o.spare;i++)bar([hold.l[1][0]-.03,hold.l[1][1]-.5,hold.l[1][2]+.05+i*.02],[hold.l[1][0]+.05+i*.03,hold.l[1][1]+.75,hold.l[1][2]+.03+i*.03],.008,ash,.008,6)
    // Full plate: knees and elbows with their wings, shoulders and hoops below the waist
    if(o.harness){sided(s=>{for(let i=0;i<4;i++)tube([[.075-i*.004,1.455-i*.036,(.13+i*.024)*s],[0,1.478-i*.036,(.17+i*.024)*s],[-.085+i*.004,1.455-i*.036,(.13+i*.024)*s]],[[.012,.028],[.02,.03],[.012,.028]],steel,{n:10,steps:4,across:[0,.7,-.7*s]})})
      for(let i=0;i<5;i++){const h=.985-i*.045;patch([[h,0,TAU*.999],[h-.052,0,TAU*.999]],steel,{d:.018+i*.007,thick:.004,n:40,fold:false})}}
    if(o.pavise)shield(k,'gerrhon',{shieldColour:o.pavise,mark:o.pavise},[.62,.62,-.12],[0,0,-.06])
    if(o.shield)shield(k,o.shield,o,[hold.l[1][0]+(o.shield==='round'?.06:-.03),hold.l[1][1]+(o.shieldUp??.02),hold.l[1][2]],[0,o.shieldTurn??.35,0])
    if(o.slungShield)at([-.2,1.2,0],[0,Math.PI,0],()=>shield(k,o.slungShield,o,[0,0,0],[0,0,0]))
    if(o.quiver){tube([[-.17,1.0,-.1],[-.175,1.25,-.01],[-.17,1.5,.08]],[[.042,.036],[.052,.044],[.054,.046]],hide,{n:16,steps:3});for(const t of [.05,.5,.95])ring([-.17,1.0+.5*t,-.1+.18*t],.054,.004,bronze,[Math.PI/2+.36,0,0],18);over(1,hide,.022,.008);for(let i=0;i<7;i++){const x=-.17+(roll()-.5)*.06,z=.08+(roll()-.5)*.06;bar([x,1.45,z],[x,1.6,z+.05],.0035,ash,.0035,5);for(let j=0;j<3;j++)k.frame([x,1.55,z+.035],[0,1,.36],[Math.cos(j*2.1),0,Math.sin(j*2.1)],()=>box([.02,.009,0],[.055,.014,.0012],white))}}
    // Bolts in a case of leather at the belt
    if(o.bolts){tube([[-.045,.84,.215],[-.05,.95,.225],[-.05,1.03,.23]],[[.045,.024],[.05,.027],[.055,.03]],hide,{n:14,steps:3});for(let i=0;i<6;i++)bar([-.085+i*.014,.95,.23],[-.088+i*.015,1.085,.234+(i%2)*.008],.005,ash,.005,6)}
    if(o.grenades)sided(s=>{for(let i=0;i<2;i++){const a=(.55+i*.4)*s,p=on(1.0,a,.028);bar([p[0],.84,p[2]],[p[0],1.03,p[2]],.0105,ash,.0095,8);turned([[0,0],[0,.02],[.008,.033],[.1,.033],[.105,.028],[.105,0]],gun,{centre:[p[0],1.03,p[2]],turn:[0,0,Math.PI/2],n:14})}})
    if(o.bombs)sided(s=>{for(let i=0;i<o.bombs;i++){const a=(1.15+i*.24)*s;stand(.985,a,()=>{ball([.02,0,0],[.021,.028,.021],[o.bombLook||'#4b5138','iron'],{n:10});for(const y of [-.012,0,.012])ring([.02,y,0],.0205,.0016,[o.bombLook||'#4b5138','iron'],[Math.PI/2,0,0],12);bar([.02,.026,0],[.02,.04,0],.006,steel,.006,6)},.01)}})
    // Head
    at([.012,1.62,0],[0,(roll()-.5)*.3,lean*.8],()=>{head(k,o,seed+(o.coat||'').length+(o.head||'').length,flesh);headgear(k,o.head,o)})
  })
}

/** Builds a unit of src/land/unitForms.js. fine: below 1 for figures of fewer points without the weave of cloth. */
export function buildUnit(form,fine){
  const k=landKit(fine),scale=5
  form.figures.forEach(([x,z,change={},turn=0],i)=>{
    const o={...form.dress,...change}
    k.at([x,o.up||0,z],[0,turn,0],()=>{
      if(form.mounted&&!o.onFoot){horse(k,o,i+1);k.at([0,.62+(o.pace==='gallop'?.03:0),0],[],()=>figure(k,o,'ride',i+1))}
      else figure(k,o,o.pose,i+1)
    })
  })
  const made=k.made(scale)
  // Muskets on the shoulder do not go off.
  made.muzzles=made.muzzles.filter(m=>!m.cal||Math.abs(m.way[1])<.35)
  return made
}
