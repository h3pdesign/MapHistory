// People of ancient Rome for the walks, drawn with the kit of kit.js: they look along x, their feet stand at y 0. fine gives large ones more corners.
const {sin,cos,PI,exp,hypot,round}=Math
const line=(list,v)=>{let i=1;while(i<list.length-1&&list[i][0]<v)i++;const [a,...p]=list[i-1],[b,...q]=list[i],t=Math.max(0,Math.min(1,(v-a)/(b-a))),e=t*t*(3-2*t);return p.map((n,j)=>n+(q[j]-n)*e)}
const bump=(a,b,w,h)=>exp(-((a/w)**2)-((b/h)**2))

export function head(k,y,{skin,hair,beard=false,veil,fine=1,x=0,bald=false,eyes='#20140f',child=0}){
  const H=typeof hair==='string'?k.hex(hair):hair,S=k.hex(skin),from=(u,v)=>{const q=u*2-1,e=v*2-1;return [PI*(.42*q+.58*q**3),PI/2*(.72*e+.28*e**3)]}
  const locks=(a,e)=>bald?0:Math.min(1,Math.max(0,(e+Math.min(1.25,Math.abs(a))*.95-1)*7))*(e>-.75+.25*(Math.abs(a)<1.9)?1:0)
  const f=(u,v)=>{const [a,e]=from(u,v),c=cos(e)
    let r=1+.25*bump(a,e+.1,.17,.3)+.05*bump(Math.abs(a)-.36,e-.36,.26,.12)-.085*(1-.72*child)*bump(Math.abs(a)-.37,e-.13,.17,.13)+child*(.07*bump(Math.abs(a)-.5,e+.3,.3,.24)+.028*bump(Math.abs(a)-.37,e-.1,.1,.06)+.06*bump(a,e-.62,.7,.3))+.05*bump(a,e+.46,.28,.08)+.09*bump(a,e+.86,.34,.2)+.03*bump(Math.abs(a)-.6,e+.2,.3,.25)+.09*bump(Math.abs(a)-1.5,e,.14,.24)
    const l=locks(a,e);r+=l*(.1+.035*sin(a*13+e*9)+.03*sin(e*21+a*5));if(beard&&e<-.3&&Math.abs(a)<1.5&&!(Math.abs(a)<.3&&e>-.52))r+=.06+.02*sin(a*23+e*17)
    const jaw=e<0?1-.16*Math.min(1,-e*1.1):1
    return [x+.094*r*c*cos(a),y+.122*r*sin(e),-.078*r*jaw*c*sin(a)]}
  k.use('skin',skin,()=>{
    k.sheet(round(28*fine),round(22*fine),f,{tint:(u,v)=>{const [a,e]=from(u,v),l=locks(a,e);if(l>.4||beard&&e<-.32&&Math.abs(a)<1.5&&!(Math.abs(a)<.3&&e>-.5))return H;const eye=bump(Math.abs(a)-.37,e-.12,.13,.07)+.6*bump(Math.abs(a)-.38,e-.33,.24,.05),lip=bump(a,e+.47,.26,.08);return S.map((c,i)=>c*(1-.7*eye)*(1-lip*[.08,.38,.34][i]))}})
    if(eyes)for(const q of [-.37,.37])k.use('skin',eyes,()=>k.ball(x+.0775,y+.016,-.03*Math.sign(q),.0115,6,.0065))
    k.pipe([[x-.02,y-.19,0],[x-.005,y-.07,0]],.052,8,{caps:false})})
  if(veil)k.use('cloth',veil,()=>k.sheet(18,12,(u,v)=>{const a=.85+u*(2*PI-1.7),e=PI/2-v*2.5,w=v>.62?(v-.62)*.2:0,r=1.14+.04*sin(u*40)*v;return [x-.012+(.1+w*.4)*r*cos(a)*(e>0?cos(e):1),y+.015+.128*r*Math.max(-1.9,e>0?sin(e):e*1.1),-(.088+w)*r*sin(a)*(e>0?cos(e):1)]},{both:true}))
}
/** The head of the colossus of Constantine, after the one in the Capitoline Museums: wide eyes that look up, a hooked nose, a heavy chin, a fringe of locks. */
export function constantine(k,y){
  const from=(u,v)=>{const q=u*2-1,e=v*2-1;return [PI*(.36*q+.64*q**3),PI/2*(.8*e+.2*e**3)]},abs=Math.abs,max=Math.max,min=Math.min
  const line_=a=>.66-.1*min(1,abs(a)/.6)+.02*cos(a*14),hair=(a,e)=>min(1,max(0,(e-(abs(a)<.95?line_(a):.56-(abs(a)-.95)*2.6))*14))*(e>-.8?1:0)
  const eye=(a,e)=>{const x=(abs(a)-.39)/.2,y=(e-.09)/.115;return Math.sqrt(x*x+y*y)}
  const f=(u,v)=>{const [a,e]=from(u,v),s=abs(a),c=cos(e);let r=1
    r+=.055*bump(s-.37,e-.35+.5*(s-.37)**2,.3,.055)-.1*bump(s-.39,e-.11,.23,.15)
    const q=eye(a,e);if(q<1)r+=.075*Math.sqrt(1-q*q);r+=.03*exp(-(((q-1.08)/.17)**2))
    const iris=hypot((s-.39)/.085,(e-.125)/.062);r-=.012*exp(-(((iris-1)/.25)**2))+.02*exp(-((iris/.45)**2))
    const t=(.34-e)/.56,w=.075+.075*max(0,t);if(t>0&&t<1.12)r+=(.07+.2*min(1,t)**.8+.035*bump(t-.42,0,.2,1))*exp(-((a/w)**4))*min(1,(1.12-t)*9)
    r+=.06*bump(s-.14,e+.19,.06,.05)
    r+=.05*bump(a,e+.4,.22,.045)+.055*bump(a,e+.515,.19,.05)-.035*bump(a,e+.457,.26,.018)-.03*bump(a,e+.64,.3,.05)
    r+=.14*bump(a,e+.86,.34,.17)-.02*bump(a,e+.86,.045,.1)+.05*bump(s-.72,e+.05,.26,.25)+.03*bump(s-.95,e+.6,.35,.3)-.025*bump(s-.3,e+.3,.06,.2)
    const l=hair(a,e);r+=l*(.1+.035*sin(a*15+e*5+1.4*sin(e*9))+.025*sin(e*26+a*6))
    if(s>1.3&&s<1.85)r+=.1*bump(hypot((s-1.56)/.2,(e+.02)/.34)-.9,0,.3,1)-.03*bump(s-1.56,e+.02,.1,.18)
    const jaw=e<0?1-.07*min(1,-e):1;return [.1*r*c*cos(a),y+.126*r*sin(e),-.083*r*jaw*c*sin(a)]}
  k.sheet(120,96,f,{tint:(u,v)=>{const [a,e]=from(u,v),q=hypot((abs(a)-.39)/.085,(e-.125)/.062),d=1-.45*exp(-((q/.5)**2))-.16*exp(-(((eye(a,e)-1)/.14)**2))-.2*bump(a,e+.457,.26,.02)-.14*hair(a,e)*(.5+.5*sin(a*15+e*5+1.4*sin(e*9)+PI));return k.ink.map(c=>c*d)}})
  k.pipe([[-.02,y-.2,0],[-.005,y-.07,0]],.064,16,{caps:false})
}
/** dress: toga, tunic or stola. ink: colour of the cloth, edge: of its border, under: of the tunic below. sit: on a seat .46 m high. arm: 'speak' lifts the right hand, 'torch' holds it high. child: with the large head of one. */
export function roman(k,{dress='toga',ink='#e9e4d6',edge='#6a2545',under='#efe9db',skin='#b98362',hair='#2a1d16',beard,bald,veil,sit=false,arm,seed=1,fine=1,tall=1,eyes,child=false,face}={}){
  k.at({size:tall},()=>{
  const E=k.hex(edge),I=k.hex(ink),n=round(26*fine),lift=sit?-.42:0,long=dress!=='tunic',hip=sit?.5:long?.05:.5
  const shape=y=>(long?0:.022*bump(y-.78,0,.16,1)-.022*bump(y-1,0,.05,1))+line([[.03,.235],[.45,.205],[.92,.196],[1.1,.178],[1.28,.2],[1.385,.17],[1.43,.085],[1.47,.055]],y)[0]
  const body=(y,a,grow=1)=>{const fold=(sit?.006:.016*Math.max(.15,1.1-y)+.004)*sin(a*9+seed+2.2*sin(y*2.6+seed)),r=shape(y)*grow+fold;return [.7*r*cos(a),y+lift,-r*sin(a)]}
  const bottom=sit?.84:hip
  k.use('cloth',dress==='tunic'?ink:under,()=>k.sheet(n,round(14*fine),(u,v)=>body(bottom+(1.47-bottom)*v,u*2*PI),{tint:dress==='tunic'?(u,v)=>v<.05?E:I:undefined}))
  // Legs: bare below a tunic, covered by the long folds of those who sit.
  for(const s of [-1,1]){
    if(sit){k.use('cloth',long?ink:under,()=>{k.pipe([[0,.53,s*.1],[.24,.54,s*.115],[.43,.52,s*.12],[.47,.42,s*.12],[.44,.2,s*.12],[.44,.1,s*.12]],t=>.1-.018*t+.006*sin(t*31),round(10*fine))})}
    else if(!long)k.use('skin',skin,()=>k.pipe([[0,.56,s*.085],[.012,.3,s*.085],[0,.07,s*.085]],t=>.062-.022*t,8))
    k.use('leather','#5d3a22',()=>k.soft((sit?.44:0)-.07,(sit?.44:0)+.17,0,.065,s*(sit?.12:.085)-.045,s*(sit?.12:.085)+.045,.03))
  }
  if(sit&&long)k.use('cloth',ink,()=>k.sheet(round(14*fine),round(10*fine),(u,v)=>{const s=(u-.5)*.36,sag=.035*cos((u-.5)*PI);return v<.5?[.02+.9*v,.62-.02*v*2-sag,-s]:[.475+.05*sin(u*17),.6-sag-(v-.5)*1.02,-s*(1+.3*(v-.5))]},{both:true}))
  if(dress!=='tunic'){
    // The great cloth: around the body, over the left shoulder, with its curve of folds before the chest and a coloured border.
    k.use('cloth',ink,()=>{
      const y0=sit?.86:.24,rim=a=>1.13+.27*sin(a)+.03*cos(a)
      k.sheet(n,round(18*fine),(u,v)=>{const a=u*2*PI,y=y0+(rim(a)-y0)*v,p=body(y,a,1.1),w=1+.035*sin(v*9+a*4+seed)*(1-v*.5);return [p[0]*w,p[1],p[2]*w]},{both:true,tint:(u,v)=>v<(sit?.02:.05)&&dress==='toga'?E:I})
      for(const [q,r,drop] of [[0,.036,0],[.035,.028,.07],[.06,.024,.14],[.07,.02,.2]])k.pipe(Array.from({length:21},(_,i)=>{const a=(i/20*1.02-.42+(drop?.15:0))*PI*(drop?.72:1.05),y=rim(a)-drop*(1+.6*cos(a)),p=body(Math.min(1.4,y),a,1.13+q);return p}),r,6)
      // The end that hangs over the left shoulder, before and behind.
      for(const s of [1,-1])k.sheet(8,round(12*fine),(u,v)=>{const y=1.44-v*(sit?.55:.95),w=(u-.5)*(.13+.05*v),p=body(Math.max(.3,Math.min(1.38,y)),s>0?1.05:2.1,1.16+.02*sin(u*12));return [p[0]+s*.012*sin(u*14+v*3),y+lift,p[2]+s*-w*.9+.02]},{both:true})
    })
  }else k.use('leather','#5b3a24',()=>k.pipe(Array.from({length:19},(_,i)=>body(.99,i/18*2*PI,1.03)),.013,5,{caps:false}))
  // Arms: the left one holds the folds, the right one hangs, speaks or rests on the knee.
  const limb=(list,cloth)=>{const p=list.map(([x,y,z])=>[x,y+lift,z]);k.use('cloth',cloth,()=>{const q=t=>p[1].map((v,i)=>p[0][i]+(v-p[0][i])*t),top=q(-.12);top[2]*=.72;k.pipe([top,q(.06),q(.25),q(.5),q(.82)],t=>t<.1?.03:.056+.012*t,10,{caps:false})});k.use('skin',skin,()=>{k.pipe(p,t=>.043-.017*t,8);const [a,b]=p.slice(-2),l=hypot(...b.map((v,i)=>v-a[i])),d=b.map((v,i)=>(v-a[i])/l);k.pipe([b,b.map((v,i)=>v+d[i]*.05),b.map((v,i)=>v+d[i]*.15-(i===1?.015:0))],t=>.034-.016*t*t,7)})}
  limb(dress==='tunic'?[[0,1.34,-.2],[.02,1.08,-.27],[.1,.86,-.25]]:[[0,1.34,-.19],[.03,1.1,-.25],[.25,1.1,-.16]],under)
  limb(arm==='torch'?[[0,1.34,.2],[.05,1.56,.27],[.08,1.86,.25]]:arm==='speak'?[[0,1.34,.2],[.16,1.16,.3],[.36,1.34,.3]]:sit?[[0,1.34,.2],[.06,1.1,.27],[.28,1.02,.17]]:[[0,1.34,.2],[-.01,1.07,.25],[.1,.84,.22]],dress==='tunic'?ink:under)
  k.at(child?{y:-.62,size:1.42}:{},()=>face?face(1.6+lift):head(k,1.6+lift,{skin,hair,beard,bald,veil,fine,eyes}))
  })
}
/** A statue: a person of one stone or metal. */
export const carved=(k,ink,surface,more)=>{const real=k.use;k.use=(s,i,d)=>{const draw=typeof i==='function'?i:d;return draw?real(surface,ink,draw):real(surface,ink)};const inks=k.hex;k.hex=()=>inks(ink);roman(k,{eyes:null,...more});k.use=real;k.hex=inks}
/** A winged child of bronze, one unit high, that lifts a torch in its right hand. */
export function putto(k,ink,surface='brass'){
  const real=k.use;k.use=(s,i,d)=>{const draw=typeof i==='function'?i:d;return draw?real(surface,ink,draw):real(surface,ink)};const inks=k.hex;k.hex=()=>inks(ink)
  const sum=(list,v)=>line(list,v)[0]
  k.use('',()=>{
    // Round belly and chest, the weight on one leg
    k.sheet(22,16,(u,v)=>{const a=u*2*PI,y=.36+.42*v,x=.012*sin(v*PI),w=sum([[0,.088],[.14,.118],[.4,.112],[.62,.1],[.8,.112],[.93,.07],[1,.046]],v),d=sum([[0,.08],[.14,.108],[.42,.112],[.62,.088],[.8,.086],[.93,.06],[1,.044]],v)+.016*bump(v-.34,0,.2,1)*Math.max(0,cos(a));return [x+d*cos(a)-.014*bump(a>PI?a-2*PI:a,(v-.36)*12,.14,.9),y,-w*sin(a)]})
    for(const s of [-1,1]){const f=s<0?.06:0;k.pipe([[0,.43,s*.055],[.02+f*.5,.32,s*.068],[.012+f,.21,s*.07],[-.004+f*.6,.12,s*.07],[f*.2,.035,s*.072]],t=>sum([[0,.072],[.25,.07],[.52,.046],[.68,.05],[.9,.03],[1,.03]],t),12);k.soft(f*.2-.04,f*.2+.085,0,.045,s*.072-.032,s*.072+.032,.022,4)}
    k.pipe([[0,.715,.1],[.035,.79,.17],[.045,.87,.175],[.045,.96,.165]],t=>sum([[0,.048],[.4,.042],[.55,.034],[.75,.036],[1,.022]],t),10);k.ball(.045,.985,.165,.03,8)
    k.pipe([[0,.715,-.1],[.01,.64,-.175],[.08,.575,-.185],[.155,.56,-.15]],t=>sum([[0,.048],[.4,.042],[.55,.034],[.75,.036],[1,.022]],t),10);k.ball(.175,.557,-.14,.027,8)
    // A cloth that blows around the hips
    k.sheet(26,5,(u,v)=>{const a=(u*1.75-.3)*PI,r=.122+.018*sin(a*7+v*3)+.02*v;return [r*cos(a)*.98,.47-.1*v+.035*sin(a+.5)-.03*u*v,-r*1.04*sin(a)]},{both:true});k.sheet(5,8,(u,v)=>[-.1-.05*v+.02*sin(v*6+u*5),.45-.3*v,-.1-.09*u-.05*v+.02*sin(u*9)],{both:true})
    // Wings of three rows of feathers
    for(const s of [-1,1])for(let r=0;r<3;r++)for(let f=0;f<7-r;f++){const t=f/(6-r),a=.5+1.25*t,l=(.3-.085*r)*(.62+.5*sin((1-t)*2.2));k.sheet(2,4,(u,v)=>{const w=(u-.5)*.06*(1-.55*v**3),q=l*v;return [-.085-.018*r*-1-.07*v-.004*f,.69+.035*(1-t)+q*cos(a)+w*sin(a),s*(.035+.018*(1-t)+q*sin(a)-w*cos(a))]},{both:true})}
    k.at({y:-.68,size:.965},()=>head(k,1.6,{skin:ink,hair:ink,fine:1.3,eyes:null,child:1}))
    // The torch
    k.pipe([[.045,.9,.165],[.045,1.08,.165],[.045,1.13,.165],[.045,1.15,.165]],t=>sum([[0,.013],[.7,.02],[.85,.04],[1,.045]],t),10)
  });k.use=real;k.hex=inks
  return [.045,1.2,.165]
}
const skins=['#c08d6c','#a97350','#8a5a3c','#cf9f7f','#6b452f'],hairs=['#241812','#3b2718','#57391f','#7d7468','#a9a297']
/** One of the crowd, different for each number. */
export function passerBy(k,next,more={}){
  const q=next(),pick=l=>l[next()*l.length|0],base={fine:.8,skin:pick(skins),hair:pick(hairs),beard:next()<.35,seed:next()*9,tall:.94+next()*.1}
  roman(k,{...base,...q<.3?{dress:'toga',ink:pick(['#ece7da','#e2dac8','#d9cfb9']),edge:next()<.4?'#6a2545':'#ddd3bf',beard:next()<.5}:q<.55?{dress:'stola',ink:pick(['#9d4d3c','#4f6d84','#a98a4a','#6d7f56','#8b6283']),under:pick(['#e7dcc4','#d8b9a0']),beard:false,veil:next()<.6?pick(['#c9a886','#d8cdb8','#7b8d96']):undefined}:{dress:'tunic',ink:pick(['#8c6a46','#a4563c','#55718a','#b99b62','#7c7f5c','#cfc2a5']),edge:pick(['#5c2a22','#3b4a5a','#8a6a3a'])},...more})
}
