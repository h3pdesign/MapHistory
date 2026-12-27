import {landKit} from './kit.js'
import {fineGun} from './fineGuns.js'

// Steel guns from the end of the 19th century on, drawn from their measures in metres: cal is the calibre, barrel the whole tube, wheel the height of the wheels, high the place of the barrel above the ground.
// axles is the distance of a pair of axles from the middle. back is the part of the barrel behind the trunnions, recoil where its cylinders lie, shield [width, height, lower edge, slope], trail its length, mount its kind, brake the kind of muzzle brake.
const dark=['#26282a','iron'],steel=['#7b8085','metal'],rubber=['#23231f','rubber']
export const guns={
  'de-c36':{cal:.15,barrel:7.2,high:2.2,back:.3,paint:['#7d8078'],tilt:.12,mount:'pedestal',recoil:'below',thick:1.5},
  'cz-lefh14':{cal:.1,barrel:2.4,wheel:1.3,high:1.05,back:.32,paint:['#8a8f7a','#6c7358'],tilt:.3,mount:'box',trail:2.6,recoil:'below',shield:[1.45,1.05,.45,.1],tyre:'wood',track:1.53},
  'fr-75':{cal:.075,barrel:2.587,wheel:1.33,high:1.0,back:.3,paint:['#8798a3'],tilt:.1,mount:'box',trail:2.3,recoil:'below',shield:[1.4,.95,.5,.12],tyre:'wood',track:1.51},
  'de-fk96':{cal:.077,barrel:2.08,wheel:1.36,high:1.0,back:.3,paint:['#6f7a70'],tilt:.1,mount:'box',trail:2.25,recoil:'below',shield:[1.45,.95,.5,.12],tyre:'wood',track:1.53},
  'gb-18':{cal:.0838,barrel:2.463,wheel:1.42,high:1.05,back:.3,paint:['#6d7050'],tilt:.1,mount:'pole',trail:2.3,recoil:'above',shield:[1.5,.95,.5,.18],tyre:'wood',track:1.6},
  'ru-76':{cal:.0762,barrel:2.286,wheel:1.33,high:1.0,back:.28,paint:['#5f6b4a'],tilt:.1,mount:'box',trail:2.4,recoil:'below',shield:[1.4,.9,.55,.1],tyre:'wood',track:1.52},
  'fr-155':{cal:.155,barrel:5.915,wheel:1.3,high:1.55,back:.24,paint:['#7f8a6a','#7a5f42'],tilt:.32,mount:'split',trail:4.2,recoil:'below',tyre:'twin',track:2},
  'de-lefh18':{cal:.105,barrel:2.941,wheel:1.3,high:1.1,back:.28,paint:['#6b7075'],tilt:.35,mount:'split',trail:2.9,recoil:'both',shield:[1.8,1.05,.45,.2],tyre:'steel',track:1.68},
  'de-pak40':{cal:.075,barrel:3.2,wheel:1,high:.85,back:.26,paint:['#b39a66','#6e6a43','#7a4e33'],tilt:.02,mount:'split',trail:2.6,recoil:'below',shield:[1.7,.72,.4,.24],tyre:'steel',track:1.65,brake:'double'},
  'gb-25':{cal:.0876,barrel:2.47,wheel:1.25,high:1.05,back:.3,paint:['#6a6b4a'],tilt:.3,mount:'box',trail:2.5,recoil:'below',shield:[1.65,.85,.5,.2],tyre:'rubber',track:1.75,brake:'double',disc:true},
  'us-105':{cal:.105,barrel:2.58,wheel:1.1,high:1.05,back:.3,paint:['#5d6242'],tilt:.35,mount:'split',trail:3,recoil:'both',shield:[1.75,.95,.4,.16],tyre:'rubber',track:1.8},
  'ru-zis3':{cal:.0762,barrel:3.246,wheel:.95,high:.95,back:.28,paint:['#5c6a44'],tilt:.12,mount:'split',trail:2.5,recoil:'both',shield:[1.45,.85,.35,.16],tyre:'rubber',track:1.45,brake:'double'},
  'jp-92':{cal:.07,barrel:.72,wheel:.7,high:.6,back:.35,paint:['#77704a'],tilt:.35,mount:'split',trail:1.35,recoil:'below',shield:[.9,.55,.25,.12],tyre:'steel',track:.8},
  // More guns of the First World War
  'de-lefh16':{cal:.105,barrel:2.31,wheel:1.36,high:1.05,back:.32,paint:['#6f7a70','#7a6238'],tilt:.3,mount:'box',trail:2.4,recoil:'below',shield:[1.45,.95,.5,.12],tyre:'wood',track:1.53},
  'de-sfh13':{cal:.1497,barrel:2.09,wheel:1.3,high:1.15,back:.36,paint:['#6f7a70'],tilt:.4,mount:'box',trail:2.6,recoil:'below',shield:[1.45,.95,.55,.12],tyre:'wood',track:1.53},
  'de-k17':{cal:.105,barrel:4.725,wheel:1.5,high:1.35,back:.28,paint:['#6f7a70','#5b4a33'],tilt:.25,mount:'box',trail:3.3,recoil:'below',shield:[1.6,1.05,.65,.12],tyre:'wood',track:1.53},
  'de-morser10':{cal:.211,barrel:2.53,wheel:1.6,high:1.45,back:.36,paint:['#6f7a70'],tilt:.7,mount:'box',trail:3.1,recoil:'above',tyre:'wood',track:1.65},
  'gb-60':{cal:.127,barrel:4.268,wheel:1.52,high:1.35,back:.3,paint:['#6d7050'],tilt:.22,mount:'box',trail:3.3,recoil:'above',tyre:'wood',track:1.6},
  'gb-45how':{cal:.1143,barrel:1.778,wheel:1.42,high:1.05,back:.36,paint:['#6d7050'],tilt:.4,mount:'box',trail:2.4,recoil:'below',shield:[1.5,.9,.55,.12],tyre:'wood',track:1.58},
  'gb-6inhow':{cal:.1524,barrel:2.22,wheel:1.52,high:1.2,back:.34,paint:['#6d7050'],tilt:.5,mount:'box',trail:2.9,recoil:'below',tyre:'wood',track:1.6},
  'gb-37mountain':{cal:.094,barrel:1.18,wheel:.92,high:.78,back:.36,paint:['#6d7050'],tilt:.4,mount:'split',trail:1.8,recoil:'below',shield:[1.2,.75,.3,.12],tyre:'wood',track:1.05},
  'fr-155c':{cal:.155,barrel:2.176,wheel:1.35,high:1.15,back:.36,paint:['#7f8a6a','#7a5f42'],tilt:.4,mount:'box',trail:2.8,recoil:'below',shield:[1.45,.95,.5,.12],tyre:'wood',track:1.6},
  'it-65':{cal:.065,barrel:1.105,wheel:.9,high:.76,back:.34,paint:['#7c8166'],tilt:.15,mount:'box',trail:1.9,recoil:'below',shield:[1.05,.7,.3,.1],tyre:'wood',track:.95},
  'at-10cm':{cal:.1,barrel:1.93,wheel:1.3,high:1.05,back:.34,paint:['#8a8f7a'],tilt:.35,mount:'box',trail:2.5,recoil:'below',shield:[1.45,1,.45,.1],tyre:'wood',track:1.53},
  'at-15cm':{cal:.1491,barrel:2.087,wheel:1.3,high:1.15,back:.36,paint:['#8a8f7a'],tilt:.45,mount:'box',trail:2.8,recoil:'below',shield:[1.5,1,.5,.1],tyre:'wood',track:1.53},
  'ru-122':{cal:.1219,barrel:1.56,wheel:1.33,high:1.05,back:.38,paint:['#5f6b4a'],tilt:.4,mount:'box',trail:2.5,recoil:'below',shield:[1.45,.9,.5,.1],tyre:'wood',track:1.53},
  'ru-152':{cal:.1524,barrel:1.83,wheel:1.4,high:1.15,back:.38,paint:['#5f6b4a'],tilt:.42,mount:'box',trail:2.7,recoil:'below',shield:[1.45,.9,.55,.1],tyre:'wood',track:1.53},
  // More guns of the Second World War
  'de-pak36':{cal:.037,barrel:1.665,wheel:.95,high:.72,back:.26,paint:['#6b7075'],tilt:.02,mount:'split',trail:1.9,recoil:'below',shield:[1.5,.62,.32,.3],tyre:'rubber',track:1.2,thick:1.3},
  'de-sfh18':{cal:.149,barrel:4.44,wheel:1.35,high:1.35,back:.3,paint:['#6b7075'],tilt:.35,mount:'split',trail:3.7,recoil:'both',tyre:'steel',track:1.9},
  'de-k18':{cal:.1725,barrel:8.529,wheel:1.6,high:1.75,back:.27,paint:['#b39a66','#6e6a43'],tilt:.35,mount:'box',trail:4.8,recoil:'both',tyre:'steel',track:2.2},
  'gb-6pdr':{cal:.057,barrel:2.565,wheel:.95,high:.78,back:.27,paint:['#6a6b4a'],tilt:.02,mount:'split',trail:2.3,recoil:'below',shield:[1.65,.62,.35,.26],tyre:'rubber',track:1.45},
  'gb-17pdr':{cal:.0762,barrel:4.19,wheel:1.05,high:.95,back:.28,paint:['#6a6b4a'],tilt:.02,mount:'split',trail:3.1,recoil:'below',shield:[1.9,.8,.42,.3],tyre:'rubber',track:1.75,brake:'double'},
  'us-37':{cal:.037,barrel:2.095,wheel:.88,high:.7,back:.26,paint:['#5d6242'],tilt:.02,mount:'split',trail:2,recoil:'below',shield:[1.35,.55,.35,.24],tyre:'rubber',track:1.3,thick:1.2},
  'us-pack75':{cal:.075,barrel:1.195,wheel:.76,high:.72,back:.34,paint:['#5d6242'],tilt:.35,mount:'box',trail:2,recoil:'both',tyre:'rubber',track:1},
  'us-longtom':{cal:.155,barrel:7.366,wheel:1.05,high:1.9,back:.26,paint:['#5d6242'],tilt:.35,mount:'split',trail:5,recoil:'both',tyre:'twin',axles:.6,track:1.9},
  'us-8in':{cal:.2032,barrel:5.234,wheel:1.05,high:1.9,back:.3,paint:['#5d6242'],tilt:.5,mount:'split',trail:5,recoil:'both',tyre:'twin',axles:.6,track:1.9},
  'ru-45':{cal:.045,barrel:2.07,wheel:.95,high:.74,back:.26,paint:['#5c6a44'],tilt:.02,mount:'split',trail:2,recoil:'below',shield:[1.45,.72,.28,.2],tyre:'rubber',track:1.3,thick:1.1},
  'ru-ml20':{cal:.1524,barrel:4.24,wheel:1.25,high:1.4,back:.3,paint:['#5c6a44'],tilt:.35,mount:'split',trail:3.7,recoil:'both',shield:[1.8,1.05,.6,.16],tyre:'twin',track:1.75,brake:'double'},
  'it-47':{cal:.047,barrel:1.504,wheel:.62,high:.55,back:.32,paint:['#8a8456'],tilt:.04,mount:'split',trail:1.6,recoil:'below',tyre:'rubber',track:.95},
  // Guns after 1945
  'ru-m46':{cal:.13,barrel:7.6,wheel:1.25,high:1.4,back:.25,paint:['#59663f'],tilt:.25,mount:'split',trail:4.6,recoil:'both',shield:[1.9,.8,.75,.3],tyre:'twin',track:1.9,brake:'double'},
  'us-m198':{cal:.155,barrel:6.096,wheel:1.2,high:1.55,back:.27,paint:['#57634a','#6a5a3d'],tilt:.4,mount:'split',trail:4.6,recoil:'both',tyre:'rubber',track:2.2,brake:'double'},
  'de-fh70':{cal:.155,barrel:6.022,wheel:1.3,high:1.5,back:.27,paint:['#57634a'],tilt:.35,mount:'split',trail:4.9,recoil:'both',tyre:'rubber',track:2.1,brake:'double'},
  'gb-light':{cal:.105,barrel:3.885,wheel:.9,high:1.05,back:.28,paint:['#5a6347'],tilt:.35,mount:'box',trail:3.1,recoil:'both',tyre:'rubber',track:1.45,brake:'double',disc:true},
  'us-m777':{cal:.155,barrel:6.1,wheel:1,high:1.05,back:.25,paint:['#7c7657'],tilt:.35,mount:'split',trail:3.2,recoil:'both',tyre:'rubber',track:2.2,brake:'double'}
}
/** The fine gun for the register comes from fineGuns.js; what follows here is the light one that stands on the battlefields. */
export function buildGun(id,fine=1){
  if(fine===1)return fineGun(id,guns[id])
  const g=guns[id],k=landKit(fine),{at,add,loft,box,bar,tube,ball,turned,ring,made}=k,P=[g.paint[0],'paint'],R=(g.wheel||0)/2,half=(g.track||1.5)/2,H=g.high,cal=g.cal,L=g.barrel
  const wheel=(x,z,r,tyre,s)=>at([x,r,z],[0,0,0],()=>{
    if(tyre==='wood'){
      ring([0,0,0],r-.035,.036,P,[],56);ring([0,0,0],r-.007,.016,dark,[],56)
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2;bar([Math.cos(a)*.08,Math.sin(a)*.08,-s*.02],[Math.cos(a)*(r-.05),Math.sin(a)*(r-.05),0],.022,P,.019,10)}
      at([0,0,0],[0,-s*Math.PI/2,0],()=>turned([[-.12,0],[-.12,.07],[-.04,.1],[.06,.1],[.14,.055],[.14,0]],P))
    }else{
      const w=(tyre==='rubber'?.17:.09)*Math.min(1,r/.5)
      at([0,0,0],[0,Math.PI/2,0],()=>{
        turned([[-w/2,r*.68],[-w/2,r*.93],[-w*.36,r],[w*.36,r],[w/2,r*.93],[w/2,r*.68]],rubber,{n:44})
        turned([[-w*.36,0],[-w*.36,r*.2],[-w*.12,r*.3],[-w*.12,r*.52],[-w*.45,r*.62],[-w*.45,r*.7],[w*.45,r*.7],[w*.45,r*.62],[w*.12,r*.52],[w*.12,r*.3],[w*.36,r*.2],[w*.36,0]],P,{n:36})
      })
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ball([Math.cos(a)*r*.25,Math.sin(a)*r*.25,s*w*.36],.014,dark,{n:6})}
    }
  })
  // Barrel with breech ring, jacket, recoil cylinders and cradle
  const b=-L*g.back,m=L*(1-g.back),wall=cal*(g.thick||1)
  function tubeAndCradle(){
    at([0,H,0],[0,0,g.tilt],()=>{
      const r=cal/2
      k.slides(Math.min(cal*8,L*.2),()=>{
        k.muzzle([g.brake?m+cal*(g.brake==='double'?2.8:1.9):m,0,0],cal)
        turned([[b+cal*2.4,r+wall*.62],[b+L*.42,r+wall*.58],[b+L*.43,r+wall*.42],[m-cal*.6,r+wall*.24],...g.brake?[]:[[m-cal*.55,r+wall*.32],[m,r+wall*.3]],[m,r],[m-cal*2,r*.97]],P,{n:36})
        turned([[m-cal*2,0],[m-cal*1.96,r*.98]],['#14130f','iron'])
        box([b+cal*1.2,0,0],[cal*2.6,cal*2.7,cal*2.7],P);box([b+cal*.9,cal*.1,0],[cal*1.3,cal*1.7,cal*2.9],steel);bar([b+cal*.9,cal*.6,cal*1.5],[b+cal*.4,cal*1.9,cal*1.7],cal*.12,dark)
        if(g.brake){
          const at0=m-cal*.2,l=cal*(g.brake==='double'?3:2.1)
          turned([[at0,r],[at0,r+wall*.4],[at0+l*.18,r+wall*.75],[at0+l*.36,r+wall*.75],[at0+l*.37,r+wall*.35],[at0+l*.62,r+wall*.35],[at0+l*.63,r+wall*.75],[at0+l*.92,r+wall*.75],[at0+l,r+wall*.5],[at0+l,r]],P,{n:28})
          for(const s of [-1,1])box([at0+l*.5,0,s*(r+wall*.3)],[l*.24,cal*.9,wall*.4],['#14130f','iron'])
        }
      })
      const c=cal*.62,front=b+L*.62,low=-(r+wall*.62+c)
      if(g.recoil!=='above'){box([(b+cal*2.6+front)/2,low,0],[front-b-cal*2.6,c*1.7,cal*1.9],P);turned([[front,c*.8],[front+cal*.5,c*.8],[front+cal*.6,0]],dark,{centre:[0,low,0]})}
      if(g.recoil==='above'||g.recoil==='both')turned([[b+cal*2.8,0],[b+cal*2.8,c*.85],[front-cal,c*.85],[front-cal*.8,0]],P,{centre:[0,r+wall*.62+c*.85,0]})
      bar([0,low*.4,-cal*2-.08],[0,low*.4,cal*2+.08],cal*.5,dark,cal*.5,18)
    })
  }
  tubeAndCradle()
  const side=cal*1.6+.05
  if(g.mount==='pedestal'){
    // The gun of a coastal battery turns on a pivot in a bed of concrete, behind a shield that is open to the rear.
    const S=['#8b8b84','paint']
    turned([[0,1.05],[.12,1.05],[.16,.8],[H*.52,.55],[H*.56,.75],[H*.62,.75],[H*.62,0]],P,{turn:[0,0,Math.PI/2],n:40})
    for(const s of [-1,1])loft([-.05,.05].map(z=>[[-.75,H*.6],[.75,H*.6],[.35,H+.18],[-.3,H+.18]].map(([x,y])=>[x,y,s*(side+.12)+z])),P)
    const w=1.35,panel=(a,z0,z1)=>loft([0,.05].map(d=>a.map(([x,y],i)=>[x-d,y,i%2?z1:z0])),P)
    for(const s of [-1,1]){
      loft([0,.05].map(d=>[[1.5-d,.75,s*.34],[1.35-d,.75,s*w],[1.05-d,3,s*w*.92],[1.2-d,3.05,s*.34]]),P)
      loft([0,.05].map(d=>[[1.35,.75,s*(w-d)],[-1.1,.9,s*(w-d)],[-1.1,2.85,s*(w*.92-d)],[1.05,3,s*(w*.92-d)]]),P)
    }
    loft([0,.05].map(d=>[[1.2,3.05-d,-.34],[1.05,3-d,-w*.92],[-1.1,2.85-d,-w*.92],[-1.1,2.85-d,w*.92],[1.05,3-d,w*.92],[1.2,3.05-d,.34]]),P)
    loft([0,.05].map(d=>[[1.5-d,.75,-.34],[1.5-d,.75,.34],[1.42-d,1.6,.34],[1.42-d,1.6,-.34]]),P)
    turned([[-.32,0],[-.32,2.5],[-.02,2.5],[0,2.45],[0,0]],S,{turn:[0,0,Math.PI/2],n:56})
    bar([-.6,H-.1,side+.2],[-.6,H-.1,side+.42],.2,dark,.2,20)
    return made(1)
  }
  const T=g.trail
  // One axle, or two at the same distance before and behind
  for(const x of g.axles?[-g.axles,g.axles]:[0]){bar([x,R,-half-.12],[x,R,half+.12],.05,dark);for(const s of [-1,1]){wheel(x,s*half,R,g.tyre==='twin'?'rubber':g.tyre,s);if(g.tyre==='twin')wheel(x,s*(half+.2),R,'rubber',s)}}
  if(g.axles)box([0,R,0],[g.axles*2+.3,.22,half*1.5],P)
  // Cheeks that carry the barrel, on the axle
  for(const s of [-1,1])loft([-.022,.022].map(z=>[[-.35,R-.05],[.25,R-.05],[.16,H-cal*.2],[-.14,H-cal*.2]].map(([x,y])=>[x,y,s*side+z])),P)
  box([-.05,R,0],[.5,.16,side*2+.1],P)
  if(g.mount==='pole'){
    // A single tube as trail, below the barrel
    bar([-.05,R-.02,0],[-T,.14,0],.085,P,.07,18);box([-.2,R,0],[.5,.22,.34],P);loft([-.02,.02].map(d=>[[-T+.1,.2,-.18],[-T+.1,.2,.18],[-T-.1+d,-.02,.22],[-T-.1+d,-.02,-.22]]),P);ring([-T-.12,.2,0],.07,.02,dark,[Math.PI/2,0,0]);bar([-T+.3,.24,0],[-T-.45,.6,0],.024,dark)
  }else if(g.mount==='box'){
    for(const s of [-1,1])loft([-.02,.02].map(z=>[[.2,R+.1],[-.5,R+.1],[-T,.26],[-T-.15,.1],[-T+.1,.06],[-.5,R-.16],[.2,R-.1]].map(([x,y])=>[x,y,s*(side-.02-Math.max(0,-x-.5)*.03)+z])),P)
    for(const x of [-T*.55,-T*.8])box([x,R+.1-(R-.1)*(-x-.5)/(T-.5)-.07,0],[.1,.12,side*1.9],P)
    loft([-1,1].map(s=>[[-T+.05,.22,s*side*.95],[-T-.2,.24,s*side*.95],[-T-.12,-.02,s*side*.95],[-T-.02,-.02,s*side*.95]]),P)
    ring([-T-.25,.26,0],.07,.02,dark,[Math.PI/2,0,0]);bar([-T+.35,.3,0],[-T-.5,.62,0],.024,dark)
  }else for(const s of [-1,1]){
    // Split trails, spread as for firing
    const z=side*.6,e=side*.6+T*.32
    loft([[[-.1,R+.1],[-.1,R-.12]],[[-T,.24],[-T,.06]]].map(([[x,y],[,q]],i)=>{const m=s*(i?e:z),w=i?.045:.075;return [[x,y,m-w],[x,y,m+w],[x,q,m+w],[x,q,m-w]]}),P)
    loft([-.02,.02].map(d=>[[-T+.1,.3,s*e-.16],[-T+.1,.3,s*e+.16],[-T-.12+d,-.02,s*e+.2],[-T-.12+d,-.02,s*e-.2]]),P);ring([-T-.06,.3,s*e],.05,.016,dark,[Math.PI/2,0,0]);if(T>2)bar([-T+.5,.34,s*(e-.12)],[-T-.35,.42,s*e],.02,dark)
  }
  if(g.shield){
    const [w,h,y,slope]=g.shield,x=.24,gap=cal*1.5+.06,plate=(z0,z1,a,c)=>loft([0,.012].map(d=>[[x-d,a,z0],[x-d,a,z1],[x-d-slope*(c-a)/h,c,z1],[x-d-slope*(c-a)/h,c,z0]]),P)
    for(const s of [-1,1]){plate(s*gap,s*w/2,y,y+h);bar([x-.02,y+h*.5,s*w*.36],[-.35,R+.05,s*side],.016,dark)}
    plate(-gap,gap,y,H-cal*1.9-.06>y?H-cal*1.9-.06:y+.05);if(H+cal*1.6+.12<y+h)plate(-gap,gap,H+cal*1.6+.12+Math.max(0,g.tilt-.05)*.5,y+h)
    for(let i=0;i<6;i++)for(const s of [-1,1])ball([x+.008-slope*i/6,y+.06+h*i/6.4,s*(w/2-.035)],.011,dark,{n:6})
  }
  // The round platform on which the 25-pounder is turned
  if(g.disc){turned([[0,.92],[.05,.92],[.05,.8],[.03,.8],[0,0]],P,{turn:[0,0,Math.PI/2],n:56,centre:[-.25,0,0]});for(let i=0;i<4;i++)box([-.25,.04,0],[1.7,.04,.09],P,[0,i*Math.PI/4,0])}
  // Laying wheels and the sight at the left
  for(const [x,y] of [[-.28,H-.12],[-.42,H-.3]])ring([x,y,-side-.1],.09,.012,dark,[],24)
  {const q=Math.min(1,H);bar([-.1,H+.05,-side-.03],[-.1,H+.34*q*q,-side-.03],.018*q,dark);box([-.1,H+.38*q*q,-side-.03],[.09*q,.09*q,.06*q],dark)}
  return made(1.4)
}
