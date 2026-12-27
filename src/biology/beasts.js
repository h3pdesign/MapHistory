import {Color} from 'three'
import {eyes,horn,leaf,orb,walk} from './creature.js'

const {sin,max,min,abs}=Math
const tones=new Map
export const tone=hex=>{if(!tones.has(hex))tones.set(hex,new Color(hex));return tones.get(hex)}
export const part=(a,b,v)=>max(0,min(1,(v-a)/(b-a)))
export const wave=(x,y,z,f)=>sin(x*f+sin(y*f*.7+1)*1.3)*sin(y*f*1.1+sin(z*f*.9)*1.2+2)*sin(z*f*1.2+x*f*.4+.5)
const mean=list=>list.reduce((a,p)=>a+p[3]*Math.min(1,p[4]||1),0)/list.length
/** Hair that stands along points [x,y,z,radius], thin across. */
export const crest=(points,thin=.4)=>horn(points,12,20).scale(1,1,thin)
/** An outer ear at a point: long, wide, opened to the side and front. */
export const ear=(at,long,wide,lean=.35,colour='#888',turn=.4)=>['head',leaf([[0,-long*.05],[wide*.5,long*.4],[wide*.12,long],[-wide*.35,long*.55],[0,-long*.05]],at,[1,0,-turn],[-.12,1,lean],Math.min(long,wide)*.12),{colour,rough:.85,both:true}]

/**
 * A four-legged animal from the side. Points are [x,y,z,radius,width]. spine runs from the rump to the chest, neck up, head to the muzzle,
 * fore and hind from the shoulder or hip over two joints to the toes. foot is the look of hoofs, or claws:[count,length,colour].
 */
export function beast({spine,neck,head,jaw,fore,hind,tail,colour='#777',belly,parts=[],extras=[],hoof,claws,coat={},stride={},eye,calm={},act,actName,fine,bones={}}){
  const at=(list,i)=>list[Math.min(i,list.length-1)].slice(0,3),mid=list=>at(list,list.length>>1),k=(list,m=.8)=>mean(list)*m,c=colour
  const toe=fore.at(-1),heel=hind.at(-1),legs=(name,n)=>Array.from({length:n-1},(_,i)=>i===0?name:i===1?name+'Low':name+'Foot')
  const nail=(bone,p)=>claws?Array.from({length:claws[0]},(_,i)=>{const u=(i/(claws[0]-1||1)-.5)*1.5*p[3]*(p[4]||1),l=claws[1];return [bone,horn([[p[0]+p[3]*.55,p[1]+p[3]*.05,p[2]+u,l*.3],[p[0]+p[3]*.55+l*.75,p[1]-p[3]*.1,p[2]+u,l*.2],[p[0]+p[3]*.55+l*1.1,max(.004,p[1]-p[3]*.75),p[2]+u,l*.04]],7,7),{colour:claws[2]||'#2a2420',rough:.4}]})
    :hoof?[[bone,horn([[p[0],p[1]+p[3]*.6,p[2],p[3]*1.02],[p[0]+p[3]*.55,0,p[2],p[3]*1.4]],14,4),{colour:hoof,rough:.5}]]:[]
  return {fine,
    bones:{body:['',...mid(spine).slice(0,2),0],chest:['body',...at(spine,spine.length-2).slice(0,2),0],neck:['chest',...neck[0].slice(0,2),0],neckTop:['neck',...mid(neck).slice(0,2),0],head:['neckTop',...head[0].slice(0,2),0],jaw:['head',...jaw[0].slice(0,2),0],
      tail:['body',...tail[0].slice(0,2),0],tailLow:['tail',...mid(tail).slice(0,2),0],
      fore:['chest',...at(fore,0)],foreLow:['fore',...at(fore,1)],foreFoot:['foreLow',...at(fore,2)],hind:['body',...at(hind,0)],hindLow:['hind',...at(hind,1)],hindFoot:['hindLow',...at(hind,2)],...bones},
    chains:[
      [spine.slice(1).map((_,i,l)=>i<l.length-1?'body':'chest'),k(spine,.6),c,...spine],
      [neck.slice(1).map((_,i,l)=>i<l.length/2?'neck':'neckTop'),k(neck),c,...neck],['head',k(head,.7),c,...head],['jaw',k(jaw,.7),c,...jaw],
      [tail.slice(1).map((_,i,l)=>i<l.length/2?'tail':'tailLow'),k(tail),c,...tail],
      [legs('fore',fore.length),k(fore,.7),c,...fore],[legs('hind',hind.length),k(hind,.7),c,...hind],...parts],
    extras:[...eye?eyes('head',...eye):[],...nail('foreFoot',toe),...nail('hindFoot',heel),...extras],
    coat:{...coat,paint(x,y,z,q,up){if(belly)q.lerp(tone(belly),part(.1,-.75,up)*.85);coat.paint?.(x,y,z,q,up)}},
    actName,
    move(pose,t,on,go=0){
      walk(pose,t,on,stride)
      const n=calm.neck??.05,w=calm.tail??.14
      pose('neck',{z:sin(t*.7)*n*.6+on*sin(t*(stride.quick||1)*12.57)*.02,y:sin(t*.43)*n*1.5});pose('neckTop',{z:sin(t*.6+.5)*n*.5,y:sin(t*.43-.4)*n*1.5});pose('head',{z:sin(t*.9+1)*n*.8,y:sin(t*.5)*n});pose('jaw',{z:0})
      pose('tail',{y:sin(t*1.3)*w,z:sin(t*.8)*w*.3});pose('tailLow',{y:sin(t*1.3-.8)*w*1.4});act?.(pose,go,t,on)
    }}
}

const hair={kind:'shaggy',size:.02}
export function horse({colour='#5a3420',mane='#1a120d',legs='#20150f',blaze,star}={}){
  return beast({fine:150,colour,
    spine:[[-.68,1.29,0,.27,.95],[-.3,1.24,0,.3,1],[.1,1.2,0,.31,1],[.42,1.23,0,.33,.84],[.6,1.27,0,.27,.72]],
    neck:[[.55,1.36,0,.27,.62],[.76,1.6,0,.2,.52],[.96,1.85,0,.14,.55],[1.1,2.02,0,.11,.65]],
    head:[[1.1,2.01,0,.118,.72],[1.23,1.9,0,.11,.72],[1.4,1.71,0,.07,.75],[1.52,1.57,0,.062,.85]],jaw:[[1.15,1.9,0,.105,.55],[1.36,1.68,0,.05,.7],[1.47,1.55,0,.036,.9]],
    fore:[[.5,1.15,.17,.13,.6],[.48,.88,.18,.085],[.53,.5,.17,.052],[.52,.18,.17,.034],[.56,.09,.17,.042]],hind:[[-.6,1.16,.16,.22,.7],[-.42,.92,.19,.13,.8],[-.79,.55,.17,.056],[-.74,.18,.17,.037],[-.7,.09,.17,.044]],
    parts:[['body',.12,colour,[-.72,1.3,.11,.19],[-.52,1.02,.16,.16]],['hindLow',.06,colour,[-.5,.86,.19,.12,.8],[-.7,.66,.175,.066]]],
    tail:[[-.9,1.42,0,.05],[-.97,1.36,0,.04],[-1,1.28,0,.03]],hoof:'#2a221c',eye:[1.225,1.945,.07,.024],
    extras:[ear([1.07,2.09,.055],.15,.075,.25,colour),['head',orb(1.54,1.6,.034,.013,1,1.4,.7),{colour:'#120c09',both:true}],
      ['neckTop',crest([[.9,1.97,0,.05],[1.02,2.1,0,.055],[1.12,2.15,0,.05],[1.22,2.06,0,.03]],.55),{colour:mane,coat:hair}],['neck',crest([[.5,1.62,0,.03],[.64,1.72,0,.075],[.8,1.86,0,.085],[.96,2.03,0,.07]],.5),{colour:mane,coat:hair}],
      ['tail',crest([[-.86,1.46,0,.03],[-1,1.38,0,.06],[-1.05,1.1,0,.085]],.8),{colour:mane,coat:hair}],['tailLow',crest([[-1.03,1.2,0,.085],[-1.07,.9,0,.09],[-1.04,.65,0,.065],[-1,.46,0,.015]],.8),{colour:mane,coat:hair}]],
    coat:{size:.012,deep:.5,paint(x,y,z,q){
      if(legs)q.lerp(tone(legs),part(.74,.45,y)*.92)
      if(x>1.38&&y<1.76)q.lerp(tone('#2a1b14'),part(1.38,1.5,x)*.6)
      if(blaze&&x>1.1&&abs(z)<.032&&x*.95+y>3.07&&y>1.52)q.lerp(tone('#efe9de'),.92)
      if(star&&Math.hypot(z,y-1.95)<.045&&x>1.16)q.lerp(tone('#efe9de'),.95)
    }},stride:{far:.4,quick:.8,lift:.03}})
}
export function quagga(){
  const plan=horse({colour:'#8a6040',mane:'#5a4030',legs:''}),old=plan.coat.paint
  plan.coat.paint=(x,y,z,q,up)=>{
    old(x,y,z,q,up)
    const front=part(-.15,.5,x),stripe=part(-.1,.35,sin((x*1.0+(y>1.4?(y-1.4)*-.75:0))*38+sin(y*9)*.6+z*2))
    if(x>1.08)q.lerp(tone('#ead9bd'),part(-.05,.3,sin((x-y)*62+abs(z)*30))*.7*part(1.62,1.45,x))
    else q.lerp(tone('#ead9bd'),stripe*front*.75)
    q.lerp(tone('#efe6d6'),part(.86,.7,y)*.95);q.lerp(tone('#efe6d6'),part(-.2,-.8,up)*.9)
  }
  return plan
}
export function elephant({colour='#8b857c',african=false,wool=false,white=false,tusks=.7}={}){
  const c=white?'#d3c3b4':colour,skin={kind:wool?'shaggy':'hide',size:wool?.07:.024,deep:wool?1.2:.9}
  const spine=african?[[-1.15,2.2,0,.62,.95],[-.5,2.05,0,.78,1],[.2,2.05,0,.8,1],[.85,2.3,0,.72,.85]]:wool?[[-1.05,1.75,0,.55,1],[-.45,1.95,0,.74,1],[.25,2.2,0,.8,.95],[.8,2.45,0,.72,.8]]:[[-1.05,1.95,0,.58,1],[-.45,2.02,0,.76,1.02],[.2,2,0,.76,1],[.8,2.08,0,.66,.88]]
  const h=african?.12:wool?.38:0,trunkTop=[1.95,2.05+h]
  const trunk=[[1.78,2.12+h,0,.27,.8],[2,1.82+h,0,.2,.9],[2.12,1.4+h*.8,0,.15],[2.14,.95+h*.5,0,.115],[2.13,.55,0,.09],[2.22,.3,0,.075]]
  return beast({fine:wool?130:150,colour:c,spine,
    neck:[[.95,2.2+h,0,.6,.75],[1.25,2.38+h,0,.5,.75],[1.4,2.45+h,0,.45,.8]],
    head:[[1.42,2.62+h,0,wool?.44:.42,.85],[1.6,2.35+h,0,.38,.8],[1.76,2.1+h,0,.27,.85]],jaw:[[1.42,2.15+h,0,.28,.7],[1.72,1.86+h,0,.13,.9],[1.86,1.76+h,0,.05]],
    fore:[[.82,1.95,.32,.34,.65],[.76,1.35,.36,.24],[.82,.72,.35,.18],[.8,.16,.35,.2]],hind:[[-1,1.9,.3,.42,.7],[-.82,1.15,.34,.27],[-1.08,.6,.33,.17],[-1.02,.16,.33,.19]],
    tail:[[-1.62,2.1,0,.09],[-1.76,1.75,0,.05],[-1.78,1.2,0,.03],[-1.76,.95,0,.03]],
    bones:{trunk:['head',...trunk[1].slice(0,2),0],trunkMid:['trunk',...trunk[2].slice(0,2),0],trunkLow:['trunkMid',...trunk[4].slice(0,2),0]},
    parts:[[['head','trunk','trunk','trunkMid','trunkLow'],.22,c,...trunk],...!african?[['head',.12,c,[1.45,2.9+h,.13,.18],[1.5,2.75+h,.13,.2]]]:[],...wool?[['chest',.3,c,[.7,2.95,0,.35,.8],[.95,2.75,0,.4,.8]],['body',.3,c,[-.6,1.35,.2,.4],[.5,1.4,.2,.42]]]:[]],
    extras:[...eyes('head',1.72,2.36+h,.295,.036),
      ...[0,1,2].flatMap(i=>[['foreFoot',orb(.95-.03*i*i,.05,.26+i*.09,.055,.7,1,1),{colour:'#c9bda6'}],['hindFoot',orb(.13+.03*0-1.0+.0,.05,.25+i*.08,.05,.7,1,1),{colour:'#c9bda6'}]]),
      ['head',leaf(african?[[0,.2],[-.35,.55],[-.95,.45],[-1.1,-.15],[-.72,-.75],[-.3,-.85],[0,-.35],[0,.2]]:wool?[[0,.12],[-.2,.22],[-.36,.05],[-.3,-.22],[-.08,-.2],[0,.12]]:[[0,.25],[-.3,.42],[-.72,.26],[-.72,-.25],[-.42,-.8],[-.1,-.42],[0,.25]],[1.44,2.4+h,.36],[1,0,african?-.55:-.45],[0,1,.12],.035),{colour:c,both:true,coat:skin}],
      ...tusks?[['head',horn(wool?[[1.75,2.28,.17,.1],[2.05,1.8,.3,.1],[2.4,1.35,.55,.095],[2.85,1.3,.62,.08],[3.1,1.6,.4,.055],[3.05,1.95,.12,.02]]:african?[[1.75,1.98,.18,.09],[2.05,1.62,.24,.085],[2.45,1.45,.28,.065],[2.8,1.6,.26,.02]]:[[1.75,1.86,.17,.07],[2.02,1.56,.21,.065],[2.02+tusks*.6,1.42,.23,.045],[2.02+tusks,1.5,.22,.015]],14,40),{colour:'#efe4c8',rough:.35}]]:[]],
    coat:{...skin,paint(x,y,z,q){if(!african&&!wool)q.lerp(tone('#c99a86'),part(.5,1.5,wave(x,y,z,9)*.5+part(1.55,2.2,x)*1.1)*.4)
      if(wool)q.lerp(tone('#2c1a10'),part(1.5,.8,y)*.6)}},
    stride:{far:.3,quick:.5,lift:.03},calm:{neck:.035,tail:.25},actName:['Raise the trunk','Rüssel heben'],
    act(pose,go,t,on){const s=sin(t*1.1)*.1;pose('trunk',{z:s*.6+go*.9,y:sin(t*.6)*.1});pose('trunkMid',{z:s+go*1.35});pose('trunkLow',{z:s*1.4+go*1});pose('head',{z:go*.22});pose('jaw',{z:-go*.25})}})
}
export function rhino({wool=false}={}){
  const c=wool?'#6b4a30':'#857b73',skin={kind:wool?'shaggy':'hide',size:wool?.045:.03,deep:1}
  return beast({fine:145,colour:c,spine:[[-1,1.28,0,.46,1],[-.5,1.18,0,.6,1],[.1,1.18,0,.62,1],[.6,wool?1.38:1.3,0,.55,.88]],
    neck:[[.75,1.28,0,.48,.8],[1.05,1.2,0,.38,.8],[1.25,1.16,0,.33,.8]],head:[[1.28,1.18,0,.31,.75],[1.55,1.02,0,.24,.72],[1.82,.86,0,.17,.85],[1.94,.8,0,.13,.9]],jaw:[[1.4,.95,0,.2,.7],[1.72,.72,0,.11,.8],[1.88,.68,0,.075,.9]],
    fore:[[.62,1.1,.28,.27,.7],[.52,.72,.3,.18],[.6,.36,.29,.115],[.6,.1,.29,.13]],hind:[[-.92,1.15,.26,.36,.7],[-.75,.75,.3,.2],[-.98,.38,.28,.11],[-.92,.1,.28,.13]],
    tail:[[-1.42,1.35,0,.06],[-1.52,1.1,0,.04],[-1.52,.8,0,.03]],eye:[1.6,1.1,.165,.022],
    // The folds of the armour.
    parts:wool?[['chest',.2,c,[.55,1.75,0,.25,.8],[.75,1.65,0,.25,.8]]]:[['chest',.03,c,[.86,.95,.33,.12,.5],[.72,1.55,.24,.12,.6]],['chest',.03,c,[.3,.8,.46,.1,.5],[.28,1.5,.38,.11,.5]],['body',.03,c,[-.6,.85,.48,.1,.5],[-.62,1.5,.37,.11,.5]],['body',.03,c,[-.72,.82,.42,.09],[-1.12,.85,.32,.09]],['chest',.03,c,[.42,.82,.42,.08],[.75,.86,.36,.08]]],
    extras:[ear([1.28,1.42,.17],.24,.14,.4,c),['head',horn(wool?[[1.86,1,0,.13],[2,1.3,0,.085],[2.02,1.68,0,.05],[1.92,2.02,0,.01]]:[[1.88,.95,0,.115],[1.95,1.12,0,.075],[1.96,1.3,0,.035],[1.93,1.4,0,.008]]),{colour:'#4a413a',rough:.6}],...wool?[['head',horn([[1.55,1.22,0,.1],[1.6,1.42,0,.05],[1.58,1.58,0,.01]]),{colour:'#4a413a',rough:.6}]]:[],
      ...[-1,0,1].flatMap(i=>[['foreFoot',orb(.71-abs(i)*.03,.05,.29+i*.085,.05,.8,1,1),{colour:'#4d453e'}],['hindFoot',orb(-.81-abs(i)*.03,.05,.28+i*.085,.05,.8,1,1),{colour:'#4d453e'}]])],
    coat:{...skin,paint(x,y,z,q){if(!wool)q.lerp(tone('#b08a7a'),part(.3,.8,wave(x,y,z,8))*.3)}},stride:{far:.3,quick:.7,lift:.02},calm:{neck:.05,tail:.3}})
}
/** Dogs and their like. size: height at the shoulder in metres. */
export function dog({colour='#8a6a45',belly='#e8dcc4',size=.6,thick=1,long=1,muzzle=1,ears='up',curl=false,fur=.014,mask,saddle,socks,paint,shag=0}={}){
  const g=size/.6,r=thick,L=long,plan=beast({colour,belly,fine:135,
    spine:[[-.27*L,.5,0,.095*r],[-.1*L,.475,0,.095*r],[.1*L,.45,0,.122*r],[.25*L,.465,0,.125*r,.86]],
    neck:[[.27*L,.52,0,.1*r,.9],[.36*L,.62,0,.078*r],[.41*L,.68,0,.07*r]],head:[[.43*L-.01,.715,0,.079,.98],[.43*L+.05,.71,0,.064,1.02],[.43*L+.085,.678,0,.045,.95],[.43*L+.09+.07*muzzle,.667,0,.036],[.43*L+.1+.1*muzzle,.663,0,.031]],jaw:[[.43*L+.03,.665,0,.05],[.43*L+.08+.06*muzzle,.635,0,.022],[.43*L+.09+.08*muzzle,.632,0,.017]],
    fore:[[.23*L,.46,.07*r,.062*r,.8],[.2*L,.34,.075*r,.04*r],[.23*L,.13,.07*r,.024*r],[.25*L,.03,.07*r,.03*r]],hind:[[-.27*L,.47,.06*r,.085*r,.7],[-.2*L,.32,.075*r,.05*r],[-.33*L,.17,.07*r,.022*r],[-.28*L,.03,.07*r,.029*r]],
    tail:curl?[[-.34*L,.56,0,.034],[-.4*L,.66,0,.042],[-.33*L,.735,0,.045],[-.24*L,.7,.0,.038],[-.24*L,.64,.0,.02]]:[[-.34*L,.54,0,.03*r],[-.46*L,.46,0,.032*r+shag*.01],[-.56*L,.36,0,.03*r+shag*.012],[-.62*L,.31,0,.012]],
    eye:[.43*L+.088,.73,.036,.0115],claws:[4,.012,'#221c18'],
    parts:shag?[['body',.05,colour,[-.2*L,.38,.05,.07],[.15*L,.33,.05,.08]]]:[],
    extras:[['head',orb(.43*L+.128+.1*muzzle,.678,0,.0135,.9,.8,1.1),{colour:'#0d0a09',rough:.25}],
      ears==='up'?ear([.43*L-.02,.765,.045],.085,.062,.25,colour,.5):['head',leaf([[0,0],[.035,-.03],[.03,-.1],[0,-.13],[-.035,-.09],[-.03,-.02],[0,0]].map(([a,b])=>[a*(r>1.2?1.2:1),b]),[.43*L-.012,.768,.062],[1,0,-.15],[0,1,-.22],.012),{colour:mask||colour,rough:.9,both:true}]],
    coat:{kind:shag>1?'shaggy':'fur',size:fur,paint(x,y,z,q,up){
      if(saddle)q.lerp(tone(saddle),part(.43,.52,y+sin(x*17)*.02)*part(.45*L+.03,.33*L,x))
      if(mask)q.lerp(tone(mask),part(.36*L,.4*L,x)*part(.012,.03,abs(z))*part(.68,.7,y))
      if(socks)q.lerp(tone(socks),part(.2,.12,y));paint?.(x,y,z,q,up)
    }},stride:{far:.5,quick:1.5,lift:.012,trot:true},calm:{neck:.09,tail:.35},actName:['Bark','Bellen'],
    act(pose,go,t){if(go)pose('jaw',{z:-.45*go*max(0,sin(t*14))});if(curl){pose('tail',{y:sin(t*7)*.12});pose('tailLow',{})}}})
  return scaled(plan,g)
}
/** The same plan in another size. */
export function scaled(plan,g){
  if(abs(g-1)<.01)return plan
  const f=v=>v*g,p=plan.coat.paint
  return {...plan,bones:Object.fromEntries(Object.entries(plan.bones).map(([n,[u,...at]])=>[n,[u,...at.map(f)]])),chains:plan.chains.map(([b,k,c,...points])=>[b,k*g,c,...points.map(([x,y,z,r,w=1])=>[x*g,y*g,z*g,r*g,w])]),
    extras:plan.extras.map(([b,geo,look])=>[b,geo.scale(g,g,g),look.coat?{...look,coat:{...look.coat,size:look.coat.size*g}}:look]),coat:{...plan.coat,size:plan.coat.size*g,paint:p&&((x,y,z,q,up)=>p(x/g,y/g,z/g,q,up))}}
}
export function sheep(){
  return beast({colour:'#e9e0cd',fine:130,spine:[[-.42,.62,0,.21,1],[-.15,.6,0,.235,1.05],[.18,.6,0,.235,1.03],[.36,.64,0,.2,.95]],neck:[[.42,.7,0,.16],[.52,.82,0,.125],[.57,.9,0,.105]],
    head:[[.59,.95,0,.088,.85],[.68,.92,0,.074,.85],[.78,.85,0,.05,.9],[.82,.825,0,.044,.95]],jaw:[[.63,.88,0,.06,.8],[.76,.81,0,.032],[.8,.795,0,.026]],
    fore:[[.32,.55,.12,.085,.8],[.3,.42,.12,.05],[.33,.22,.12,.029],[.34,.06,.12,.032]],hind:[[-.42,.56,.12,.12,.8],[-.36,.4,.13,.06],[-.46,.24,.12,.029],[-.43,.06,.12,.032]],
    tail:[[-.6,.68,0,.05],[-.66,.55,0,.05],[-.66,.4,0,.03]],hoof:'#2b241e',eye:[.7,.955,.062,.014],
    extras:[['head',leaf([[0,0],[.03,.04],[.025,.12],[0,.16],[-.028,.1],[-.02,.03],[0,0]],[.58,.96,.075],[1,-.2,.1],[0,-.12,1],.012),{colour:'#efe6d6',both:true,rough:.9}],['head',orb(.862,.838,0,.016,.6,.7,1.3),{colour:'#c99b8d',rough:.5}]],
    coat:{kind:'wool',size:.02,deep:1.6,paint(x,y,z,q){if(x>.62||y<.36)q.lerp(tone('#f3ece0'),.9)}},stride:{far:.35,quick:1.1,lift:.01},calm:{neck:.08,tail:.2},actName:['Bleat','Blöken'],act(pose,go,t){pose('jaw',{z:-.3*go*(.6+.4*sin(t*20))});pose('head',{z:.15*go+sin(t*.9)*.04})}})
}
export function cat({colour='#5a5048',white='#efe9df'}={}){
  return beast({colour,fine:140,spine:[[-.17,.235,0,.058],[-.05,.225,0,.058],[.08,.215,0,.06],[.15,.225,0,.055]],neck:[[.17,.24,0,.05],[.21,.275,0,.042],[.235,.295,0,.038]],
    head:[[.24,.305,0,.047,1.05],[.262,.303,0,.041,1.08],[.29,.289,0,.0185,1.3]],jaw:[[.25,.285,0,.03],[.281,.274,0,.013,1.3]],
    fore:[[.145,.215,.036,.032,.8],[.13,.15,.038,.021],[.145,.06,.036,.0135],[.158,.015,.036,.0165]],hind:[[-.165,.22,.034,.047,.7],[-.125,.14,.04,.026],[-.2,.08,.037,.0125],[-.165,.015,.037,.0165]],
    tail:[[-.225,.255,0,.017],[-.31,.225,0,.0155],[-.39,.24,0,.0145],[-.45,.31,0,.013],[-.455,.35,0,.008]],eye:[.2895,.3135,.0205,.0098,'#9aa53a'],
    extras:[ear([.238,.343,.029],.044,.04,.25,colour,.9),['head',orb(.3105,.297,0,.0046,.7,.7,1.2),{colour:'#d79a8e'}],['head',orb(.2975,.3145,.0225,.004,.6,1.6,1),{colour:'#0a0a08',rough:.1,both:true}]],
    coat:{size:.007,paint(x,y,z,q,up){q.lerp(tone('#2a2420'),part(.1,.6,sin(x*78+sin(y*40)*.8))*.45*part(.12,.2,y));q.lerp(tone(white),part(-.1,-.6,up)*.9);q.lerp(tone(white),part(.07,.045,y)*.95);if(x>.268&&y<.313&&abs(z)<.004+(.313-y)*.6)q.lerp(tone(white),.92)}},
    stride:{far:.45,quick:1.3,lift:.004},calm:{neck:.09,tail:.4}})
}
export function giraffe(){
  const c='#e2c79a',plan=beast({colour:c,fine:190,spine:[[-.62,2.35,0,.42,.85],[-.2,2.4,0,.47,.88],[.25,2.55,0,.5,.82],[.6,2.72,0,.42,.7]],
    neck:[[.72,2.85,0,.34,.62],[1.05,3.45,0,.21,.7],[1.35,4.1,0,.165,.75],[1.55,4.65,0,.135,.85]],head:[[1.58,4.78,0,.15,.85],[1.78,4.68,0,.125,.8],[2.02,4.48,0,.08,.8],[2.12,4.4,0,.068,.9]],jaw:[[1.68,4.6,0,.11,.7],[1.95,4.4,0,.05],[2.06,4.33,0,.038]],
    fore:[[.6,2.45,.22,.2,.65],[.52,1.85,.23,.125],[.58,1.05,.21,.075],[.57,.26,.21,.05],[.62,.12,.21,.065]],hind:[[-.62,2.2,.2,.28,.65],[-.42,1.72,.23,.15],[-.78,1.02,.21,.068],[-.7,.26,.21,.05],[-.65,.12,.21,.065]],
    tail:[[-1,2.5,0,.05],[-1.12,2.05,0,.03],[-1.13,1.6,0,.022]],hoof:'#3a2f26',eye:[1.76,4.76,.1,.03],
    extras:[ear([1.52,4.88,.12],.2,.1,1.1,c),['head',horn([[1.6,4.9,.06,.035],[1.56,5.05,.07,.028],[1.55,5.1,.07,.036]],12,8),{colour:'#3a2618',rough:.9,both:true}],['neck',crest([[.55,3.2,0,.05],[.86,3.62,0,.08],[1.18,4.25,0,.075]],.35),{colour:'#7b4a24',coat:hair}],['neckTop',crest([[1.16,4.2,0,.075],[1.34,4.62,0,.07],[1.46,4.88,0,.04]],.35),{colour:'#7b4a24',coat:hair}],['tailLow',crest([[-1.13,1.85,0,.03],[-1.15,1.5,0,.07],[-1.12,1.15,0,.01]],.8),{colour:'#1a120d',coat:hair}]],
    coat:{size:.022,deep:.4,paint(x,y,z,q){
      // Patches: the cell of the nearest of scattered points, with pale lines between them.
      if(y<1.15||x>1.62)return
      const f=y>3?5.2:3.7,u=x*f+.3,v=y*f,w=z*f*.9;let a=9,b=9
      const i=Math.floor(u),j=Math.floor(v),m=Math.floor(w)
      for(let p=-1;p<2;p++)for(let o=-1;o<2;o++)for(let n=-1;n<2;n++){const h=(s)=>{const e=sin((i+p)*127.1+(j+o)*311.7+(m+n)*74.7+s)*43758.5;return e-Math.floor(e)},d=(i+p+h(1)-u)**2+(j+o+h(2)-v)**2+(m+n+h(3)-w)**2;if(d<a){b=a;a=d}else if(d<b)b=d}
      q.lerp(tone('#93562a'),part(.05,.13,Math.sqrt(b)-Math.sqrt(a))*part(1.15,1.6,y)*.95)
    }},stride:{far:.3,quick:.55,lift:.04},calm:{neck:.05,tail:.25}})
  return plan
}
