import {BufferGeometry,Color,Float32BufferAttribute,Matrix4,Shape,Vector2,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cup,eyes,horn,leaf,orb,walk} from './creature.js'

const {sin,max,min,abs,PI}=Math
const tones=new Map
export const tone=hex=>{if(!tones.has(hex))tones.set(hex,new Color(hex));return tones.get(hex)}
export const part=(a,b,v)=>max(0,min(1,(v-a)/(b-a)))
export const wave=(x,y,z,f)=>sin(x*f+sin(y*f*.7+1)*1.3)*sin(y*f*1.1+sin(z*f*.9)*1.2+2)*sin(z*f*1.2+x*f*.4+.5)
const mean=list=>list.reduce((a,p)=>a+p[3]*Math.min(1,p[4]||1),0)/list.length
/** Hair that stands along points [x,y,z,radius], thin across. */
export const crest=(points,thin=.4)=>horn(points,12,20).scale(1,1,thin)
/** Locks of hair that fall from a line along points [x,y,z], all to one side and a little to the back. */
export const locks=(points,count,long,{side=.09,back=.05,r=.022,root=.02}={})=>mergeGeometries(Array.from({length:count},(_,i)=>{
  const f=i/(count-1)*(points.length-1),k=min(points.length-2,Math.floor(f)),[x,y,z=0]=points[k].map((v,c)=>v+(points[k+1][c]-v)*(f-k)),h=sin(i*7.3)*.5+.5,l=long*(.75+h*.35)*(1-.35*abs(i/(count-1)-.5)),b=back*(.6+h*.8)
  return horn([[x+.01,y-root,z-r,r*.9],[x,y+r*.6,z+side*.3,r*1.25],[x-b*.4,y-l*.35,z+side*.95,r*1.15],[x-b*.8,y-l*.75,z+side*1.05+h*.01,r*.8],[x-b+sin(i*3.1)*.012,y-l,z+side*1.0+h*.015,r*.12]],8,12)
}))
/** An outer ear at a point: length, width, how far it leans out. inner: the colour inside, open: where it opens to. */
export const ear=(at,long,wide,lean=.35,colour='#888',{open=[.8,-.1,.62],round=1.5,inner='#7d5f52',back=.12}={})=>{const [outside,inside]=cup(at,long,wide,[-back,1,lean],open,round);return [['head',outside,{colour,rough:.9,both:true,pelt:true}],['head',inside,{colour:inner,rough:.9,both:true}]]}

/** Muscles, joints and tendons on the legs of a beast, from the same points as the legs. m: how much they show. */
function muscles(fore,hind,spine,c,m){
  const list=[],put=(bone,k,...points)=>list.push([bone,k,c,...points]),[s,e,w]=fore,[h,n,o]=hind,sr=s[3],er=e[3],wr=w[3],hr=h[3],nr=n[3],or=o[3],sw=s[4]||1,hw=h[4]||1
  const out=(p,r,a)=>p[2]+r*a,back=spine.at(-2),top=back[1]+back[3]
  // Shoulder blade, point of the shoulder, the long head behind the arm, the arm, the forearm, the wrist.
  put('chest',sr*.45,[s[0]-sr*.5,s[1]+(top-s[1])*.45,out(s,sr,sw*.3),sr*.3*m,.5],[s[0]+sr*.05,s[1]+sr*.3,out(s,sr,sw*.62),sr*.42*m,.6],[s[0]+sr*.5,s[1]-sr*.25,out(s,sr,sw*.5),sr*.44*m,.75])
  put('fore',sr*.2,[s[0]-sr*.95,s[1]+sr*.05,out(s,sr,sw*.3),sr*.52*m,.62],[(s[0]+e[0])/2-sr*.62,(s[1]+e[1])/2+er*.3,out(e,er,.18),sr*.44*m,.62],[e[0]-er*.75,e[1]+er*.25,out(e,er,.1),er*.52*m,.8])
  put('fore',sr*.2,[s[0]+sr*.35,s[1]-sr*.35,out(s,sr,sw*.45),sr*.42*m,.75],[e[0]+er*.4,e[1]+er*.2,out(e,er,.28),er*.62*m,.8])
  put('foreLow',er*.18,[e[0]+er*.3,e[1]-er*.15,out(e,er,.4),er*.62*m,.8],[e[0]*.6+w[0]*.4+er*.3,e[1]*.6+w[1]*.4,(e[2]+w[2])/2+er*.22,er*.5*m,.9],[w[0]+wr*.2,w[1]+wr*1.2,w[2]+wr*.1,wr*.66*m])
  {const b=.92+.13*m;put('foreFoot',wr*.6,[w[0]+wr*.2*m,w[1]+wr*.45,w[2],wr*b,1.04],[w[0]+wr*.16*m,w[1]-wr*.6,w[2],wr*(b-.05),1.04])}
  // Hip bone, the two great muscles of the thigh, the calf and its tendon to the heel.
  put('body',hr*.35,[h[0]+hr*.75,h[1]+hr*.62,out(h,hr,hw*.55),hr*.3*m,.8],[h[0]+hr*.05,h[1]+hr*.55,out(h,hr,hw*.42),hr*.46*m,.75],[h[0]-hr*.7,h[1]+hr*.35,out(h,hr,hw*.25),hr*.4*m,.8])
  put('hind',hr*.16,[h[0]-hr*.35,h[1]+hr*.25,out(h,hr,hw*.42),hr*.56*m,.7],[h[0]*.55+n[0]*.45-hr*.38,h[1]*.5+n[1]*.5,out(h,hr,hw*.52),hr*.5*m,.62],[n[0]-nr*.55,n[1]-nr*.1,out(n,nr,.3),nr*.6*m,.8])
  put('hind',hr*.18,[h[0]+hr*.55,h[1]-hr*.05,out(h,hr,hw*.4),hr*.5*m,.7],[n[0]+nr*.35,n[1]+nr*.45,out(n,nr,.3),nr*.7*m,.8])
  put('hindLow',nr*.18,[n[0]+nr*.1,n[1]-nr*.3,out(n,nr,.3),nr*.66*m,.8],[n[0]*.55+o[0]*.45,n[1]*.55+o[1]*.45,(n[2]+o[2])/2+nr*.12,nr*.42*m],[o[0]+or*.2,o[1]+or*1.3,o[2],or*.75])
  put('hindLow',nr*.12,[n[0]-nr*.6,n[1]-nr*.25,n[2],nr*.55*m,.85],[n[0]*.45+o[0]*.55-nr*.35,n[1]*.45+o[1]*.55+nr*.1,(n[2]+o[2])/2,Math.max(or*.5,nr*.26)*m],[o[0]-or*.75,o[1]+or*.95,o[2],or*.55])
  put('hindFoot',or*.45,[o[0]-or*.62,o[1]+or*.8,o[2],or*.62],[o[0],o[1]-or*.2,o[2],or*1.04,1.05])
  for(const [bone,leg] of [['foreFoot',fore],['hindFoot',hind]])if(leg.length>4){const p=leg[3],r=p[3];put(bone,r*.5,[p[0]-r*.35,p[1],p[2],r*1.12,1.05])}
  return list
}
/** A trunk from its outline seen from the side: [x, upper edge, lower edge, half its width] from the rump to the chest. */
export const trunk=(body,cap=1)=>body.map(([x,top,low,half,egg=.12])=>[x,(top+low)/2,0,(top-low)/2,half*2/(top-low),'x',egg,cap])
/** A neck that rises steeply, as [height, rear edge, front edge, half its width] from below. */
export const column=rows=>rows.map(([y,a,b,half,egg=0])=>[(a+b)/2,y,0,(b-a)/2,half*2/(b-a),'y',egg,.35])
/** How far a head made by trunk() reaches to the side at x and y. */
export const onFace=(head,x,y)=>{
  const i=max(1,min(head.length-1,head.findIndex(p=>p[0]>x)<0?head.length-1:head.findIndex(p=>p[0]>x))),a=head[i-1],b=head[i],t=max(0,min(1,(x-a[0])/(b[0]-a[0]))),[,m,,r,w,,egg]=a.map((v,k)=>k===5?v:v+(b[k]-v)*t),X=max(-.95,min(.95,(y-m)/r))
  return r*w*(1-egg*X)*Math.sqrt(1-X*X)
}
/** A leg from its outline seen from the side: [height, rear edge, front edge, z, half its width] from the trunk to the hoof. joints: where it bends, as [x,y,z]. */
export const limb=(names,joints,cuts)=>{
  const points=cuts.map(([y,a,b,z,half,egg=0])=>[(a+b)/2,y,z,(b-a)/2,half*2/(b-a),'y',egg,.35])
  return [cuts.slice(1).map((c,i)=>{const y=(c[0]+cuts[i][0])/2;return names[y>joints[1][1]?0:y>joints[2][1]?1:2]}),mean(points)*.5,...points]
}
// The last slice of a leg as a ball that stands on the ground.
const ball=([x,y,z,r,w])=>[x,Math.min(r*.8,y),z,Math.min(r*.8,y),min(1.3,r*w/Math.min(r*.8,y))]
/** A flat foot: a ring of balls that stand on the ground around x, z. */
export const sole=(bone,c,x,z,long,wide,r)=>[bone,r*.8,c,...Array.from({length:9},(_,i)=>[x+Math.cos(i*PI/4)*(long-r),r,z+sin(i*PI/4)*(wide-r),r])]
/** Shoulder blade, arm, thigh and the hollows between them on a measured trunk and legs. m: how much they show. */
function relief({fore,hind,foreLeg,hindLeg,c,m}){
  const at=(cuts,y,u,out=.62)=>{let i=1;while(i<cuts.length-1&&cuts[i][0]>y)i++;const p=cuts[i-1],q=cuts[i],t=max(0,min(1,(p[0]-y)/(p[0]-q[0]))),[,a,b,z,half]=p.map((v,k)=>v+(q[k]-v)*t);return {x:a+(b-a)*u,z:z+half*out,wide:b-a}}
  const strand=(bone,cuts,list)=>{const points=list.map(([y,u,r,out])=>{const {x,z,wide}=at(cuts,y,u,out);return [x,y,z,wide*r*m,.7]});return [bone,points[1][3]*.45,c,...points]}
  const [s,e]=fore.map(p=>p[1]),[h,n,o]=hind.map(p=>p[1]),a=foreLeg[0][0],b=hindLeg[0][0]
  return [
    strand('chest',foreLeg,[[a,.42,.13],[(a+s)/2,.6,.16],[s-(s-e)*.35,.8,.18]]),
    strand('fore',foreLeg,[[s,.24,.18],[(s+e)/2,.34,.22],[e+(s-e)*.12,.36,.2]]),
    strand('fore',foreLeg,[[e+(s-e)*.3,.72,.17],[e-(s-e)*.35,.7,.22],[e-(s-e)*.9,.62,.2]]),
    strand('body',hindLeg,[[b,.7,.12],[(b+h)/2,.52,.16],[h-(h-n)*.25,.34,.18]]),
    strand('hind',hindLeg,[[h-(h-n)*.1,.26,.18],[(h+n)/2,.24,.2],[n-(n-o)*.12,.3,.2]]),
    strand('hind',hindLeg,[[h,.74,.17],[(h+n)/2,.74,.19],[n+(h-n)*.1,.74,.18]])]
}
/** Brow, cheek, mouth and nostrils on a head. */
export function features(head,jaw,eye,c,{cheek=1,brow=1,mouth=1,nose=1,dark='#1c1310',lips=.42}={}){
  const parts=[],cuts=[],extras=[],[a]=jaw,z=jaw.at(-1),n=head.at(-1),h=head[0],w=p=>p[3]*(p[4]||1)
  // On a sliced head the brow and the lower lid follow the face.
  if(eye&&brow){const [x,y,q,r]=eye,ridge=(...list)=>['head',r*.9,c,...list.map(([u,v,back,size])=>{const s=r*size*brow;return [x+r*u,y+r*v,head[0][5]?onFace(head,x+r*u,y+r*v)-s*.55:q-r*back,s]})]
    parts.push(ridge([-2,1.15,.75,.85],[.2,1.5,.45,.8],[2,.7,1.1,.6]),ridge([-1.2,-1.7,.5,.7],[1.3,-1.6,.7,.6]));cuts.push(['head',r*1.1,c,[x,y,q+r*.55,r*1.05]])}
  if(cheek)parts.push(['head',a[3]*.35,c,[a[0]-a[3]*.1,(a[1]+h[1])/2+a[3]*.3,Math.max(w(a),w(h))*.55,a[3]*.5*cheek,.8],[a[0]+a[3]*.75,a[1]+a[3]*.1,w(a)*.6,a[3]*.42*cheek,.8]])
  let split,shut=0
  if(mouth){
    const f=t=>jaw[0].map((v,i)=>((v??1)*(1-t)+(z[i]??1)*t)),b=f(1-lips-.12),line=p=>p[1]+p[3]*.8,r=z[3]*.2*mouth
    cuts.push(['jaw',r*.5,dark,[b[0],line(b),w(b)*1.12,r*.7],[(b[0]+z[0])/2,(line(b)+line(z))/2,(w(b)+w(z))*.56,r],[z[0]+z[3]*.3,line(z),w(z)*.95,r],[Math.max(n[0]+n[3]*.75,z[0]+z[3]*.95),line(z)+r*.4,0,r]])
    // The slit goes right through and past the nose; its upper side belongs to the head, so that the jaws part when the mouth opens.
    const mid=(b[0]+z[0])/2,high=(line(b)+line(z))/2,q=r*.65,far=Math.max(n[0]+n[3]*1.3,z[0]+z[3]*1.3)
    for(const [bone,o] of [['head',.45*r],['jaw',-.45*r]])cuts.push([bone,r*.25,dark,[b[0],line(b)+o,0,q,w(b)*1.15/q],[mid,high+o,0,q,(w(b)+w(z))*.62/q],[z[0]+z[3]*.3,line(z)+o,0,q,w(z)*1.4/q],[far,line(z)+r*.4+o,0,q,w(z)*1.4/q]])
    split=[[b[0],line(b)],[mid,high],[z[0]+z[3]*.3,line(z)],[far,line(z)+r*.4]];shut=1.6*r/(far-a[0])
    const tip=min(n[0]+n[3]*.5,z[0]+z[3]*.7),half=(tip-b[0])/2,size=min(w(b),w(z)),tongue=orb(0,0,0,size,half/size,r*1.7/size,.85);tongue.rotateZ(Math.atan2(line(z)-line(b),z[0]-b[0])).translate((b[0]+tip)/2,high-r*.7,0);extras.push(['jaw',tongue,{colour:'#4a2220',rough:.55}])
  }
  if(nose)cuts.push(['head',n[3]*.16,dark,[n[0]+n[3]*.72,n[1]+n[3]*.3,n[3]*(n[4]||1)*.5,n[3]*.17*nose],[n[0]+n[3]*.35,n[1]+n[3]*.4,n[3]*(n[4]||1)*.95,n[3]*.12*nose]])
  return {parts,cuts,extras,mouth:split,shut}
}

/**
 * A four-legged animal from the side. Points are [x,y,z,radius,width]. spine runs from the rump to the chest, neck up, head to the muzzle,
 * fore and hind from the shoulder or hip over two joints to the toes. Where a side view was measured, body takes the place of spine, see trunk, and
 * foreLeg and hindLeg give the outline of a leg, see limb, whose joints and foot stay in fore and hind. muscle: how much the muscles show, 0 for none. face: see features. foot is the look of hoofs, or claws:[count,length,colour].
 */
export function beast({body,spine=body&&trunk(body,.35),foreLeg,hindLeg,neck,head,jaw,fore,hind,tail,colour='#777',belly,parts=[],extras=[],hoof,claws,coat={},stride={},eye,calm={},act,actName,fine,bones={},cuts=[],muscle=1,face={},whisk}){
  if(eye&&head[0][5])eye=[eye[0],eye[1],onFace(head,eye[0],eye[1])-eye[3]*.35,...eye.slice(3)]
  const at=(list,i)=>list[Math.min(i,list.length-1)].slice(0,3),mid=list=>at(list,list.length>>1),k=(list,m=.8)=>mean(list)*m,c=colour
  const toe=fore.at(-1),heel=hind.at(-1),legs=(name,n)=>Array.from({length:n-1},(_,i)=>i===0?name:i===1?name+'Low':name+'Foot')
  const toes=(bone,p)=>claws&&claws[0]>2?Array.from({length:claws[0]},(_,i)=>{const r=p[3]*(p[4]||1),u=(i/(claws[0]-1)-.5)*1.45*r,b=min(.36*p[3]*(p[4]||1),1.5*r/claws[0]*.68),l=p[3]*(1.05-abs(i/(claws[0]-1)-.5)*.5);return [bone,b*.35,c,[p[0]+p[3]*.1,max(b,p[1]+p[3]*.15),p[2]+u*.8,b*.95],[p[0]+l*.75,max(b,p[1]+p[3]*.12),p[2]+u,b*1.05],[p[0]+l*1.2,b*.9,p[2]+u*1.05,b*.85]]}):[]
  const nail=(bone,p)=>claws?Array.from({length:claws[0]},(_,i)=>{const far=claws[0]>2,v=i/(claws[0]-1||1)-.5,u=v*1.5*p[3]*(p[4]||1),l=claws[1],x=p[0]+p[3]*(far?1.2*(1.05-abs(v)*.5)+.12:.55),y=far?min(.36*p[3],p[1])*1.15:p[1]+p[3]*.05;return [bone,horn([[x,y,p[2]+u,l*.24],[x+l*.55,y+l*.02,p[2]+u,l*.17],[x+l,max(.003,y-l*.45),p[2]+u,l*.03]],8,8),{colour:claws[2]||'#2a2420',rough:.35}]})
    :hoof?[[bone,horn([[p[0]+p[3]*.02,p[1]+p[3]*.12,p[2],p[3]*1.02],[p[0]+p[3]*.4,p[1]*.35,p[2],p[3]*1.2],[p[0]+p[3]*.5,0,p[2],p[3]*1.28]],18,6),{colour:hoof,rough:.5}]]:[]
  const built=!muscle?[]:foreLeg?relief({fore,hind,foreLeg,hindLeg,c,m:muscle}):muscles(fore,hind,spine,c,muscle),look=face?features(head,jaw,eye,c,face):{parts:[],cuts:[],extras:[]}
  extras=extras.flatMap(e=>Array.isArray(e[0])?e:[e]).map(([b,g,l])=>l?.pelt?[b,g,{...l,coat:{...coat,paint:undefined,size:(coat.size||.012)*.7}}]:[b,g,l])
  return {fine,mouth:look.mouth,
    bones:{body:['',...mid(spine).slice(0,2),0],chest:['body',...at(spine,spine.length-2).slice(0,2),0],neck:['chest',...neck[0].slice(0,2),0],neckTop:['neck',...mid(neck).slice(0,2),0],head:['neckTop',...head[0].slice(0,2),0],jaw:['head',...jaw[0].slice(0,2),0],
      tail:['body',...tail[0].slice(0,2),0],tailLow:['tail',...mid(tail).slice(0,2),0],
      fore:['chest',...at(fore,0)],foreLow:['fore',...at(fore,1)],foreFoot:['foreLow',...at(fore,2)],hind:['body',...at(hind,0)],hindLow:['hind',...at(hind,1)],hindFoot:['hindLow',...at(hind,2)],...bones},
    chains:[
      [spine.slice(1).map((_,i,l)=>i<l.length-1?'body':'chest'),k(spine,.6),c,...spine],
      [neck.slice(1).map((_,i,l)=>i<l.length/2?'neck':'neckTop'),k(neck),c,...neck],['head',k(head,.7),c,...head],['jaw',k(jaw,.7),c,...jaw],
      [tail.slice(1).map((_,i,l)=>i<l.length/2?'tail':'tailLow'),k(tail),c,...tail],
      ...[['fore',fore,foreLeg],['hind',hind,hindLeg]].flatMap(([name,list,cuts])=>{
        if(!cuts)return [[legs(name,list.length),k(list,.7),c,...list]]
        const [bones,soft,...points]=limb([name,name+'Low',name+'Foot'],list,cuts);return [[bones,soft,c,...points],[name+'Foot',list.at(-1)[3]*.7,c,ball(points.at(-1)),list.at(-1)]]
      }),...built,...toes('foreFoot',toe),...toes('hindFoot',heel),...look.parts,...parts],
    cuts:[...look.cuts,...cuts],
    extras:[...eye?eyes('head',...eye):[],...nail('foreFoot',toe),...nail('hindFoot',heel),...whisk?[whiskers(head,...whisk)]:[],...look.extras,...extras],
    coat:{open:[...eye?[[eye[0],eye[1],eye[2]+eye[3]*.4,eye[3]*2.3+(coat.kind==='shaggy'?coat.size*.7:0)]]:[],...lines(look.cuts.filter(c=>c[2]!==colour&&!c[3][4]))],...coat,paint(x,y,z,q,up){if(belly)q.lerp(tone(belly),part(.1,-.75,up)*.85);coat.paint?.(x,y,z,q,up)}},
    actName,pace:fore[0][1]*(stride.far??.36)*(stride.quick||1)*4.6,runs:(stride.quick??1)>.65?2:1.5,
    move(turn,t,on,go=0){
      // At rest the jaw closes the slit of the mouth.
      const pose=Object.assign((n,v)=>turn(n,n==='jaw'?{...v,z:(v.z||0)+(look.shut||0)}:v),turn)
      walk(turn,t,on,stride)
      const n=calm.neck??.05,w=calm.tail??.14
      pose('neck',{z:sin(t*.7)*n*.6+on*sin(t*(stride.quick||1)*12.57)*.02,y:sin(t*.43)*n*1.5});pose('neckTop',{z:sin(t*.6+.5)*n*.5,y:sin(t*.43-.4)*n*1.5});pose('head',{z:sin(t*.9+1)*n*.8,y:sin(t*.5)*n});pose('jaw',{z:0})
      pose('tail',{y:sin(t*1.3)*w,z:sin(t*.8)*w*.3});pose('tailLow',{y:sin(t*1.3-.8)*w*1.4});act?.(pose,go,t,on)
    }}
}

const hair={kind:'shaggy',size:.02}
export function horse({colour='#5a3420',mane='#1a120d',legs='#20150f',blaze,star,upright}={}){
  // Outline measured on Muybridge's photographs of a walking horse, Animals in Motion, 1902.
  return beast({fine:150,colour,face:{lips:.2,mouth:.8,nose:1.5,cheek:1.1,brow:.8},
    body:[[-.762,1.31,.942,.1],[-.717,1.36,.873,.165],[-.615,1.388,.878,.22],[-.449,1.41,.922,.25],[-.324,1.385,.922,.262],[-.13,1.338,.873,.285],[.036,1.31,.823,.298],[.202,1.321,.784,.302],[.341,1.393,.751,.29],[.438,1.449,.723,.262],[.548,1.438,.712,.225],[.673,1.371,.756,.19],[.734,1.246,.823,.15]],
    neck:trunk([[.457,1.46,.823,.17,.4],[.576,1.521,.939,.135,.38],[.687,1.609,1.039,.108,.35],[.789,1.687,1.183,.09,.3],[.881,1.728,1.321,.08,.25],[.956,1.759,1.449,.078,.2]],.6),
    head:trunk([[.969,1.795,1.51,.074],[1.019,1.798,1.449,.09,.12],[1.083,1.773,1.421,.1,.2],[1.138,1.726,1.404,.1,.25],[1.188,1.662,1.391,.084,.3],[1.235,1.587,1.374,.066,.25],[1.28,1.504,1.355,.055,.15],[1.319,1.432,1.33,.052,.05],[1.346,1.382,1.31,.044]],.5),jaw:trunk([[1.011,1.598,1.415,.074,-.1],[1.089,1.537,1.377,.078,-.1],[1.161,1.476,1.357,.055,-.1],[1.227,1.399,1.327,.04,-.1],[1.277,1.352,1.283,.04],[1.316,1.327,1.274,.032]],.5),
    fore:[[.62,1.1,.15],[.42,.86,.16],[.47,.46,.165],[.5,.075,.165,.044]],hind:[[-.5,1.15,.13],[-.36,.92,.15],[-.69,.53,.165],[-.655,.075,.165,.046]],
    foreLeg:[[1.2,.36,.76,.12,.11],[1.02,.33,.73,.145,.115],[.86,.345,.6,.16,.095],[.7,.385,.55,.165,.072],[.56,.41,.525,.165,.055],[.46,.41,.53,.165,.056],[.38,.428,.505,.165,.037],[.26,.432,.502,.165,.034],[.17,.42,.515,.165,.044],[.11,.45,.525,.165,.039]],
    hindLeg:[[1.22,-.8,-.3,.1,.16],[1.02,-.79,-.25,.13,.15],[.86,-.745,-.28,.15,.115],[.72,-.7,-.42,.16,.083],[.6,-.73,-.55,.165,.056],[.52,-.775,-.605,.165,.052],[.42,-.75,-.645,.165,.041],[.28,-.738,-.655,.165,.036],[.17,-.74,-.635,.165,.046],[.11,-.71,-.62,.165,.04]],
    parts:[['chest',.05,colour,[.69,1.17,.085,.08],[.66,1.02,.09,.075]]],
    tail:[[-.75,1.31,0,.05],[-.82,1.25,0,.04],[-.86,1.17,0,.03]],hoof:'#2a221c',eye:[1.172,1.612,.081,.019,'#1a0f08',{lash:1}],
    extras:[ear([.985,1.785,.045],.155,.07,.2,colour,{round:1.15,open:[.9,0,.5]}),
      ...upright?[['neckTop',crest([[.72,1.66,0,.05],[.86,1.76,0,.06],[.99,1.83,0,.045]],.4),{colour:mane,coat:hair}],['neck',crest([[.42,1.45,0,.03],[.54,1.53,0,.065],[.66,1.63,0,.075],[.8,1.74,0,.06]],.4),{colour:mane,coat:hair}]]:[['neckTop',locks([[.79,1.7],[.9,1.74],[.985,1.785]],8,.25,{side:.085,r:.022}),{colour:mane,coat:hair}],['neck',locks([[.42,1.45],[.56,1.515],[.67,1.612],[.81,1.71]],22,.28,{side:.1,r:.025}),{colour:mane,coat:hair}],['head',locks([[1,1.79,-.02],[1.05,1.77,.02]],4,.17,{side:.02,back:-.1,r:.018}),{colour:mane,coat:hair}]],
      ['tail',crest([[-.73,1.33,0,.03],[-.86,1.27,0,.055],[-.93,1.02,0,.08]],.8),{colour:mane,coat:hair}],['tailLow',mergeGeometries([0,1,2,3,4,5,6].map(i=>{const u=(i-3)/3;return horn([[-.9+abs(u)*.02,1.13,u*.045,.05],[-.96+abs(u)*.03,.84,u*.07,.045],[-.97+u*.02,.58+abs(u)*.05,u*.065,.032],[-.93+u*.03,.36+abs(u)*.1,u*.05,.004]],8,16)})),{colour:mane,coat:hair}]],
    coat:{size:.012,deep:.5,paint(x,y,z,q,up){
      if(legs)q.lerp(tone(legs),part(.74,.45,y)*.92)
      if(x>1.2&&y<1.5)q.lerp(tone('#2a1b14'),part(1.24,1.34,x)*.6)
      if(blaze&&x>1.08&&abs(z)<.03&&up>-.1&&y>1.37)q.lerp(tone('#efe9de'),.92)
      if(star&&Math.hypot(z,y-1.64)<.042&&x>1.12)q.lerp(tone('#efe9de'),.95)
    }},stride:{far:.4,quick:.8,lift:.03}})
}
export function quagga(){
  const plan=horse({colour:'#8a6040',mane:'#5a4030',legs:'',upright:true}),old=plan.coat.paint
  plan.coat.paint=(x,y,z,q,up)=>{
    old(x,y,z,q,up)
    const front=part(-.15,.5,x),stripe=part(-.1,.35,sin((x*1.0+(y>1.3?(y-1.3)*-.75:0))*42+sin(y*9)*.6+z*2))
    if(x>.98)q.lerp(tone('#ead9bd'),part(-.05,.3,sin((x-y)*62+abs(z)*30))*.7*part(1.45,1.32,x))
    else q.lerp(tone('#ead9bd'),stripe*front*.75)
    q.lerp(tone('#efe6d6'),part(.86,.7,y)*.95);q.lerp(tone('#efe6d6'),part(-.2,-.8,up)*.9)
  }
  return plan
}
/** The ear of an elephant: a sheet with folds, thick at its root. */
function flap(outline,at,along,up,thick,fold){
  const shape=new Shape;shape.moveTo(...outline[0]);shape.splineThru(outline.slice(1).map(p=>new Vector2(...p)))
  const edge=shape.getPoints(9),rings=9,pos=[],index=[],n=edge.length,root=[0,-.05]
  for(const side of [1,-1])for(let i=0;i<=rings;i++)for(const {x,y} of edge){const t=i/rings,u=root[0]+(x-root[0])*t,v=root[1]+(y-root[1])*t,far=min(1,Math.hypot(u,v)/.9);pos.push(u,v,fold*(sin(u*9+v*5)*.5*far+far*far*.9*sin(v*3.2+1.2))+far*far*fold*.8+side*thick*(1-t**4*.85)*.5)}
  for(const [o,s] of [[0,0],[(rings+1)*n,1]])for(let i=0;i<rings;i++)for(let j=0;j<n-1;j++){const a=o+i*n+j,b=a+1,c=a+n,d=c+1;s?index.push(a,b,c,b,d,c):index.push(a,c,b,b,c,d)}
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(index)
  const a=new Vector3(...along).normalize(),z=new Vector3().crossVectors(a,new Vector3(...up)).normalize(),y=new Vector3().crossVectors(z,a)
  g.applyMatrix4(new Matrix4().makeBasis(a,y,z).setPosition(...at));g.computeVertexNormals();return g
}
export function elephant({colour='#8b857c',african=false,wool=false,white=false,tusks=.7}={}){
  const c=white?'#d3c3b4':colour,skin={kind:wool?'shaggy':'hide',size:wool?.07:.024,deep:wool?1.2:.9}
  // Asian: an even arch over the back, traced from Muybridge's elephant. African: a hollow back, highest at the shoulder. Mammoth: a hump and a slope to the rump.
  const body=african?[[-1.5,2.15,1.62,.22],[-1.35,2.5,1.4,.42],[-1.05,2.75,1.28,.62],[-.65,2.82,1.2,.76],[-.2,2.74,1.15,.83],[.2,2.72,1.15,.82],[.55,2.86,1.2,.72],[.8,2.93,1.3,.6],[1,2.88,1.45,.5]]
    :wool?[[-1.35,1.85,1.35,.25],[-1.2,2.05,1.18,.42],[-.85,2.3,1.06,.58],[-.45,2.55,1.02,.7],[0,2.82,1.04,.77],[.35,3.05,1.1,.74],[.6,3.12,1.2,.66],[.85,3.05,1.35,.55],[1,2.95,1.5,.48]]
    :[[-1.502,2.078,1.536,.2],[-1.421,2.232,1.296,.36],[-1.277,2.424,1.104,.54],[-1.109,2.558,.974,.66],[-.869,2.664,.912,.76],[-.581,2.722,.878,.82],[-.245,2.75,.85,.84],[.043,2.741,.85,.82],[.331,2.693,.898,.77],[.571,2.659,.984,.7],[.811,2.674,1.104,.6],[.979,2.702,1.224,.5]]
  const lift=rows=>trunk(rows.map(([x,top,low,...more])=>[x,top+h,low+h,...more]),.5)
  const h=african?.12:wool?.38:0
  const hose=[[1.76,2.0+h,0,.27,.82],[1.93,1.66+h,0,.205,.92],[2.02,1.25+h*.8,0,.155],[2.05,.82+h*.5,0,.12],[2.06,.42+h*.2,0,.092],[2.14,.2+h*.2,0,.07]]
  // Legs like pillars: hardly narrower at the wrist, broad on a round pad.
  return beast({fine:wool?130:150,colour:c,body,muscle:wool?0:.55,face:{mouth:0,nose:0,cheek:.8,brow:.8},
    neck:lift([[.667,2.669,1.08,.6],[.859,2.688,1.296,.52],[1.027,2.731,1.584,.45]]),
    head:lift([[.946,2.702,1.872,.36],[1.075,2.798,1.752,.42],[1.219,2.866,1.69,.44,.1],[1.378,2.914,1.68,.42,.12],[1.522,2.875,1.704,.385,.12],[1.651,2.75,1.718,.34,.1],[1.762,2.578,1.728,.3],[1.858,2.352,1.752,.24]]),jaw:[[1.36,1.92+h,0,.27,.72],[1.66,1.68+h,0,.13,.9],[1.8,1.6+h,0,.055]],
    fore:[[.95,1.85,.34],[.66,1.32,.36],[.72,.66,.36],[.73,.2,.36,.19]],hind:[[-.92,1.8,.3],[-.66,1.12,.34],[-.92,.56,.34],[-.88,.2,.34,.18]],
    foreLeg:[[2.15,.38,1.12,.24,.26],[1.75,.4,1.12,.3,.27],[1.35,.45,1.02,.35,.23],[1,.5,.95,.36,.195],[.66,.52,.93,.36,.18],[.4,.53,.93,.36,.18],[.25,.53,.93,.36,.19]],
    hindLeg:[wool?[1.75,-1.36,-.42,.2,.32]:[2.05,-1.5,-.42,.2,.34],[1.65,-1.46,-.36,.27,.33],[1.25,-1.32,-.45,.32,.27],[.95,-1.2,-.58,.34,.215],[.62,-1.16,-.7,.34,.175],[.4,-1.09,-.7,.34,.165],[.25,-1.07,-.69,.34,.175]],
    tail:wool?[[-1.36,1.78,0,.15],[-1.54,1.62,0,.09],[-1.62,1.36,0,.05],[-1.64,1.1,0,.045],[-1.64,.92,0,.015]]:[[-1.44,african?2.25:2,0,.13],[-1.58,1.8,0,.065],[-1.63,1.25,0,.033],[-1.62,.95,0,.045],[-1.61,.8,0,.012]],
    bones:{trunk:['head',...hose[1].slice(0,2),0],trunkMid:['trunk',...hose[2].slice(0,2),0],trunkLow:['trunkMid',...hose[4].slice(0,2),0]},
    // Two domes on the forehead of the Asian elephant, one high dome on that of the mammoth.
    parts:[sole('foreFoot',c,.75,.36,.25,.235,.1),sole('hindFoot',c,-.86,.34,.235,.21,.1),[['head','trunk','trunk','trunkMid','trunkLow'],.22,c,...hose],...!african?[['head',.12,c,[1.38,2.7+h,wool?.06:.15,.2],[1.5,2.6+h,wool?.06:.16,.2]]]:[],...tusks?[['head',.07,c,...wool?[[1.52,2.52,.15,.17],[1.68,2.18,.2,.155],[1.78,1.98,.24,.13]]:african?[[1.5,2.18,.15,.15],[1.67,1.9,.195,.135],[1.77,1.76,.215,.115]]:[[1.5,2.06,.14,.13],[1.66,1.78,.175,.11],[1.74,1.66,.185,.092]]]]:[],...wool?[['head',.05,c,[1.32,2.8,.42,.1,.6],[1.19,2.64,.56,.15,.4],[1.14,2.4,.6,.11,.4]],['body',.3,c,[-.6,1.3,.2,.36],[.4,1.35,.2,.4]]]:[]],
    extras:[...eyes('head',1.62,2.26+h,wool?.352:.325,wool?.042:.036,'#3a2312',{pupil:'round',lash:1.2}),
      ...[0,1,2].flatMap(i=>[['foreFoot',orb(.985-.035*(i-1)**2-.02*i,.08,.27+i*.09,.055,.4,1,.9),{colour:'#b3a78f',rough:.6}],['hindFoot',orb(-.64-.035*(i-1)**2-.02*i,.075,.255+i*.085,.05,.4,1,.9),{colour:'#b3a78f',rough:.6}]]),
      ...wool?[]:[['head',flap(african?[[0,.2],[-.35,.55],[-.95,.45],[-1.1,-.15],[-.72,-.75],[-.3,-.85],[0,-.35],[0,.2]]:[[0,.25],[-.3,.42],[-.72,.26],[-.72,-.25],[-.42,-.8],[-.1,-.42],[0,.25]],[1.38,2.3+h,.39],[1,0,african?-.5:-.55],[0,1,-.02],.03,african?.09:.06),{colour:c,both:true,coat:skin}]],
      ...tusks?[['head',horn(wool?[[1.52,2.52,.15,.09],[1.72,2.12,.21,.1],[1.97,1.66,.33,.1],[2.32,1.21,.55,.095],[2.77,1.16,.62,.08],[3.02,1.46,.4,.055],[2.97,1.81,.12,.02]]:african?[[1.5,2.18,.15,.08],[1.69,1.86,.2,.09],[1.97,1.5,.25,.085],[2.37,1.33,.28,.065],[2.72,1.48,.26,.02]]:[[1.5,2.06,.14,.065],[1.68,1.74,.18,.07],[1.94,1.44,.21,.065],[1.94+tusks*.6,1.3,.23,.045],[1.94+tusks,1.38,.22,.015]],14,40),{colour:'#efe4c8',rough:.35,both:true}]]:[]],
    coat:{...skin,...wool?{open:[[1.62,2.64,.37,.085],...[0,1,2].flatMap(i=>[[.955-.035*(i-1)**2-.02*i,.09,.27+i*.09,.085],[-.675-.035*(i-1)**2-.02*i,.085,.255+i*.085,.08]])],
      // Long hair hangs from belly, flanks, throat and tail.
      grow:(x,y,z,bone)=>/^tail/.test(bone)?.35+.75*part(1.75,1.25,y):/^(body|chest|neck)/.test(bone)?.75+1.35*part(2.05,1.35,y):/^(fore|hind)$/.test(bone)?1.5:1}:{},paint(x,y,z,q){if(!african&&!wool)q.lerp(tone('#c99a86'),part(.5,1.5,wave(x,y,z,9)*.5+part(1.45,2.1,x)*1.1)*.4)
      if(wool)q.lerp(tone('#2c1a10'),part(1.5,.8,y)*.6)}},
    stride:{far:.3,quick:.5,lift:.03},calm:{neck:.035,tail:.25},actName:['Raise the trunk','Rüssel heben'],
    act(pose,go,t,on){const s=sin(t*1.1)*.1;pose('trunk',{z:s*.6+go*.9,y:sin(t*.6)*.1});pose('trunkMid',{z:s+go*1.35});pose('trunkLow',{z:s*1.4+go*1});pose('head',{z:go*.22});pose('jaw',{z:-go*.25})}})
}
export function rhino({wool=false}={}){
  const c=wool?'#6b4a30':'#857b73',skin={kind:wool?'shaggy':'hide',size:wool?.045:.03,deep:1}
  return beast({fine:150,colour:c,face:{lips:.15,cheek:.8},muscle:wool?0:.5,body:wool?[[-1.15,1.45,.98,.26],[-1.02,1.6,.86,.38],[-.75,1.68,.78,.48],[-.4,1.7,.72,.55],[0,1.76,.68,.58],[.3,1.9,.7,.55],[.55,2.02,.74,.47],[.75,1.95,.8,.4],[.92,1.78,.88,.34]]:[[-1.15,1.5,.95,.25],[-1.02,1.62,.82,.38],[-.75,1.7,.7,.5],[-.4,1.7,.63,.56],[0,1.63,.59,.6],[.3,1.68,.62,.57],[.55,1.76,.68,.5],[.75,1.72,.74,.43],[.92,1.6,.82,.36]],
    neck:trunk([[.75,1.7,.78,.4,.2],[.95,1.6,.76,.33,.15],[1.15,1.51,.77,.28,.1],[1.3,1.47,.78,.25,.1]],.6),
    head:trunk([[1.26,1.46,.9,.2],[1.36,1.47,.86,.225],[1.48,1.37,.82,.215,.15],[1.62,1.2,.78,.185,.2],[1.76,1.06,.72,.15,.1],[1.88,1,.68,.13],[1.98,.93,.67,.11],[2.05,.86,.69,.085]],.5),jaw:trunk([[1.35,1.1,.68,.19],[1.55,1,.62,.165],[1.75,.84,.59,.12],[1.9,.71,.59,.085],[1.98,.69,.6,.07]],.5),
    fore:[[.85,1.1,.25],[.55,.75,.3],[.62,.36,.29],[.65,.18,.29,.12]],hind:[[-.85,1.15,.24],[-.6,.78,.3],[-.95,.42,.28],[-.88,.18,.28,.115]],
    foreLeg:[[1.2,.28,1.02,.24,.26],[.9,.34,.96,.29,.22],[.68,.4,.84,.3,.17],[.5,.44,.8,.3,.145],[.36,.46,.8,.29,.14],[.22,.49,.79,.29,.135]],
    hindLeg:[[1.2,-1.34,-.42,.22,.3],[.92,-1.32,-.38,.28,.25],[.7,-1.24,-.48,.3,.18],[.52,-1.17,-.72,.29,.14],[.4,-1.15,-.8,.28,.125],[.24,-1.05,-.77,.28,.125]],
    tail:[[-1.3,1.42,0,.06],[-1.39,1.15,0,.04],[-1.4,.85,0,.03]],eye:[1.67,1.03,wool?.178:.165,wool?.027:.022],
    // The armour is parted by deep folds: before the shoulder, behind it and before the hip.
    parts:[sole('foreFoot',c,.66,.29,.18,.17,.075),sole('hindFoot',c,-.88,.28,.17,.16,.075),...wool?[['chest',.2,c,[.42,1.84,0,.2,.8],[.62,1.8,0,.2,.8]]]:[['chest',.05,c,[.92,.9,.2,.13],[1.12,.84,.1,.14],[1.3,.86,0,.12]]]],
    cuts:wool?[]:[[.86,1.62,.88],[.24,1.66,.74],[-.5,1.68,.8]].map(([x,top,low],i)=>[i<2?'chest':'body',.05,'#5a514a',[x,top,.18,.02],[x-.03,top-.2,i?.5:.4,.028],[x-.02,(top+low)/2,i?.615:.47,.03],[x+(i===2?.16:.02),low,i?.56:.44,.025]]),
    extras:[ear([1.3,1.43,.15],.24,.14,.4,c),['head',horn(wool?[[1.86,1,0,.13],[2,1.3,0,.085],[2.02,1.68,0,.05],[1.92,2.02,0,.01]]:[[1.88,.95,0,.115],[1.95,1.12,0,.075],[1.96,1.3,0,.035],[1.93,1.4,0,.008]]),{colour:'#4a413a',rough:.6}],...wool?[['head',horn([[1.55,1.22,0,.1],[1.6,1.42,0,.05],[1.58,1.58,0,.01]]),{colour:'#4a413a',rough:.6}]]:[],
      ...[-1,0,1].flatMap(i=>[['foreFoot',orb(.82-abs(i)*.03,.05,.29+i*.085,.05,.8,1,1),{colour:'#4d453e'}],['hindFoot',orb(-.72-abs(i)*.03,.05,.28+i*.085,.05,.8,1,1),{colour:'#4d453e'}]])],
    coat:{...skin,paint(x,y,z,q){if(!wool)q.lerp(tone('#b08a7a'),part(.3,.8,wave(x,y,z,8))*.3)}},stride:{far:.3,quick:.7,lift:.02},calm:{neck:.05,tail:.3}})
}
/** Whiskers on both sides of the muzzle: the head, their length and colour. */
const whiskers=(head,long,colour)=>{const [x,y,,r,w=1]=head.at(-1);return ['head',mergeGeometries(Array.from({length:14},(_,i)=>{const s=i%2?1:-1,row=(i>>1)%3-1,k=i%7/7,at=[x-r*(.1+k*.7),y-r*(.1+row*.28),s*r*w*(.86-.1*abs(row))],l=long*(.7+k*.4);return horn([[...at,long*.008],[at[0]-l*.12,at[1]+l*(.04-row*.09),at[2]+s*l*.5,long*.006],[at[0]-l*.45,at[1]-l*(.1+row*.2),at[2]+s*l*.92,long*.0015]],4,7)})),{colour,rough:.4}]}
/** Points along the lines of a mouth and the nostrils that hair leaves free. */
const lines=cuts=>cuts.flatMap(([,,,...points])=>points.slice(1).flatMap((b,i)=>{const a=points[i];return Array.from({length:9},(_,k)=>[0,1,2,3].map(c=>(a[c]+(b[c]-a[c])*k/8)*(c===3?1.7:1)))}))

/** Legs of animals that walk on their toes, as in dogs: the fore leg stands at a, the hind one at b. r: how thick, k: how long against 0.6 m at the shoulder. */
export function slender(a,b,r=1,k=1){
  const w=Math.sqrt(r),on=(x,list)=>list.map(([y,p,q,z,half])=>[y*k,x+p*w,x+q*w,z*r,half*r])
  return {fore:[[a+.06,.45*k,.055*r],[a-.03,.31*k,.065*r],[a-.003,.12*k,.068*r],[a+.02,.028,.068*r,.028*r]],hind:[[b,.46*k,.045*r],[b+.07,.31*k,.065*r],[b-.09,.155*k,.07*r],[b-.03,.028,.07*r,.027*r]],
    foreLeg:on(a,[[.48,-.085,.085,.05,.043],[.4,-.085,.092,.058,.044],[.32,-.07,.06,.065,.036],[.24,-.045,.037,.068,.027],[.16,-.033,.025,.068,.022],[.11,-.03,.026,.068,.021],[.065,-.022,.024,.068,.021]]),
    hindLeg:on(b,[[.5,-.1,.09,.035,.055],[.41,-.1,.105,.05,.055],[.33,-.085,.1,.062,.045],[.26,-.08,.045,.068,.034],[.2,-.105,-.02,.07,.024],[.155,-.118,-.06,.07,.02],[.1,-.097,-.054,.07,.018],[.06,-.082,-.04,.07,.02]])}
}
/** Dogs and their like. low: length of the legs. size: height at the shoulder in metres. */
export function dog({colour='#8a6a45',belly='#e8dcc4',size=.6,thick=1,long=1,muzzle=1,ears='up',curl=false,fur=.014,mask,saddle,socks,paint,shag=0,low=1}={}){
  const g=size/.6,r=thick,L=long,H=.37*L+.015,d=.36*(1-low),plan=beast({colour,belly,fine:135,face:{lips:.5,nose:0,brow:.7,cheek:.8},
    body:[[-.27,.545,.43,.045],[-.22,.575,.395,.068],[-.13,.59,.38,.078],[-.02,.588,.355,.088],[.08,.588,.322,.1],[.16,.6,.305,.104],[.23,.603,.315,.095],[.29,.58,.35,.07]].map(([x,a,b,w])=>[x*L,a-d,b-d,w*r]),...slender(.2*L,-.215*L,r,low),muscle:shag>1?0:shag?.7:1,
    neck:trunk([[.17*L,.61-d,.34-d,.098*r,.15],[.24*L,.655-d,.39-d,.092*r,.15],[.31*L,.72-d,.46-d,.08*r,.1],[H-.02,.777-d,.54-d,.07*r]],.6),
    head:trunk([[H-.035,.768-d,.655-d,.052],[H,.798-d,.645-d,.07],[H+.035,.797-d,.638-d,.071,.1],[H+.062,.777-d,.634-d,.06,.15],[H+.083,.742-d,.63-d,.046,.1],[H+.095+.035*muzzle,.722-d,.628-d,.039],[H+.1+.07*muzzle,.714-d,.629-d,.036],[H+.112+.085*muzzle,.707-d,.634-d,.031],[H+.12+.09*muzzle,.698-d,.643-d,.023]],.5),
    jaw:trunk([[H,.69-d,.612-d,.054],[H+.05,.672-d,.602-d,.05],[H+.08+.035*muzzle,.655-d,.602-d,.036],[H+.095+.065*muzzle,.648-d,.605-d,.03],[H+.107+.08*muzzle,.643-d,.611-d,.023]],.5),
    tail:curl?[[-.29*L,.55-d,0,.036],[-.36*L,.64-d,0,.042],[-.31*L,.72-d,0,.045],[-.21*L,.7-d,0,.038],[-.18*L,.64-d,0,.02]]:[[-.27*L,.515-d,0,.034*r],[-.37*L,.44-d,0,.032*r+shag*.01],[-.445*L,.34-d*.8,0,.03*r+shag*.012],[-.48*L,.26-d*.6,0,.012]],
    eye:[H+.07,.735-d,.038,.0098],claws:[4,.012,'#221c18'],whisk:[.05,'#d8d0c4'],
    parts:shag?[['body',.05,colour,[-.2*L,.42-d,.03,.07],[.15*L,.36-d,.03,.09]]]:[],
    extras:[['head',orb(H+.119+.092*muzzle,.694-d,0,.015,.9,.8,1.1),{colour:'#0d0a09',rough:.25}],
      ears==='up'?ear([H,.775-d,.04],.088,.066,.28,colour,{round:1.25,inner:'#a88474'}):['head',leaf([[0,0],[.035,-.03],[.03,-.1],[0,-.13],[-.035,-.09],[-.03,-.02],[0,0]].map(([a,b])=>[a*(r>1.2?1.2:1),b]),[H+.004,.775-d,.056],[1,0,-.15],[0,1,-.22],.012),{colour:mask||colour,rough:.9,both:true}]],
    coat:{kind:shag>1?'shaggy':'fur',size:fur,paint(x,y,z,q,up){
      if(saddle)q.lerp(tone(saddle),part(.43,.52,y+sin(x*17)*.02)*part(H+.05,H-.07,x))
      if(mask)q.lerp(tone(mask),part(H-.06,H-.02,x)*part(.012,.03,abs(z))*part(.68,.7,y+d))
      if(socks)q.lerp(tone(socks),part(.2*low,.12*low,y));paint?.(x,y,z,q,up)
    }},stride:{far:.5,quick:1.5,lift:.012,trot:true},calm:{neck:.09,tail:.35},actName:['Bark','Bellen'],
    act(pose,go,t){if(go)pose('jaw',{z:-.45*go*max(0,sin(t*14))});if(curl){pose('tail',{y:sin(t*7)*.12});pose('tailLow',{})}}})
  return scaled(plan,g)
}
/** The same plan in another size. */
export function scaled(plan,g){
  if(abs(g-1)<.01)return plan
  const f=v=>v*g,p=plan.coat.paint,grow=([b,k,c,...points])=>[b,k*g,c,...points.map(([x,y,z,r,w=1,...form])=>[x*g,y*g,z*g,r*g,w,...form])]
  return {...plan,mouth:plan.mouth?.map(p=>p.map(f)),pace:plan.pace&&plan.pace*g,bones:Object.fromEntries(Object.entries(plan.bones).map(([n,[u,...at]])=>[n,[u,...at.map(f)]])),chains:plan.chains.map(grow),cuts:plan.cuts?.map(grow),
    extras:plan.extras.map(([b,geo,look])=>[b,geo.scale(g,g,g),look.coat?{...look,coat:{...look.coat,size:look.coat.size*g}}:look.lid?{...look,lid:look.lid.map((v,i)=>i<3?v*g:v)}:look]),coat:{...plan.coat,size:plan.coat.size*g,long:plan.coat.long&&plan.coat.long*g,low:plan.coat.low&&plan.coat.low*g,open:plan.coat.open?.map(o=>o.map(f)),grow:plan.coat.grow&&((x,y,z,b)=>plan.coat.grow(x/g,y/g,z/g,b)),paint:p&&((x,y,z,q,up)=>p(x/g,y/g,z/g,q,up))}}
}
export function sheep(){
  return beast({colour:'#e9e0cd',fine:130,muscle:.85,face:{lips:.25,cheek:.7},body:[[-.44,.73,.46,.13],[-.36,.79,.41,.18],[-.2,.82,.37,.215],[0,.825,.345,.23],[.18,.825,.345,.225],[.3,.82,.37,.19],[.4,.79,.43,.14]],neck:trunk([[.32,.82,.45,.15],[.41,.86,.55,.12],[.49,.93,.66,.095]],.6),
    head:trunk([[.47,.96,.79,.06],[.53,.99,.79,.075,.1],[.6,.975,.775,.076,.15],[.67,.925,.765,.06,.2],[.74,.865,.755,.045,.1],[.785,.83,.75,.038]],.5),jaw:trunk([[.53,.85,.765,.055],[.62,.82,.745,.05],[.71,.785,.735,.034],[.765,.765,.735,.026]],.5),
    fore:[[.4,.52,.1],[.27,.4,.12],[.3,.21,.115],[.32,.05,.115,.03]],hind:[[-.3,.52,.1],[-.2,.38,.12],[-.42,.24,.115],[-.385,.05,.115,.03]],
    foreLeg:[[.5,.18,.44,.1,.09],[.4,.2,.39,.115,.07],[.32,.235,.345,.115,.045],[.24,.255,.34,.115,.034],[.2,.262,.338,.115,.032],[.15,.275,.322,.115,.022],[.09,.272,.33,.115,.026]],
    hindLeg:[[.54,-.5,-.12,.09,.13],[.42,-.48,-.12,.11,.1],[.33,-.45,-.22,.115,.06],[.27,-.46,-.33,.115,.036],[.23,-.465,-.365,.115,.031],[.16,-.435,-.385,.115,.022],[.09,-.43,-.37,.115,.026]],
    tail:[[-.48,.68,0,.05],[-.54,.55,0,.05],[-.54,.4,0,.03]],hoof:'#2b241e',eye:[.625,.905,.062,.0115,'#8a6a2c',{pupil:'bar'}],
    extras:[['head',leaf([[0,0],[.03,.04],[.025,.12],[0,.16],[-.028,.1],[-.02,.03],[0,0]],[.525,.945,.062],[.75,-.65,-.1],[-.15,-.32,1],.012),{colour:'#efe6d6',both:true,rough:.9}],['head',orb(.804,.81,0,.016,.6,.7,1.3),{colour:'#c99b8d',rough:.5}]],
    coat:{kind:'wool',size:.02,deep:1.6,paint(x,y,z,q){if(x>.56||y<.32)q.lerp(tone('#f3ece0'),.9)}},stride:{far:.35,quick:1.1,lift:.01},calm:{neck:.08,tail:.2},actName:['Bleat','Blöken'],act(pose,go,t){pose('jaw',{z:-.3*go*(.6+.4*sin(t*20))});pose('head',{z:.15*go+sin(t*.9)*.04})}})
}
export function cat({colour='#5a5048',white='#efe9df'}={}){
  // Measured on Muybridge's walking cat.
  return beast({colour,fine:150,face:{lips:.35,nose:0,cheek:.8,brow:.5,mouth:.8},body:[[-.209,.244,.17,.024],[-.192,.258,.153,.036],[-.16,.264,.14,.044],[-.117,.262,.134,.047],[-.078,.257,.126,.05],[-.018,.248,.114,.053],[.032,.243,.117,.055],[.075,.241,.121,.054],[.11,.248,.126,.05],[.146,.25,.137,.043],[.174,.245,.163,.034]],
    neck:trunk([[.16,.248,.163,.035,.2],[.188,.252,.191,.03,.15],[.213,.259,.197,.029,.1],[.232,.265,.195,.029]],.6),
    head:trunk([[.225,.269,.201,.026],[.238,.278,.197,.033,.05],[.253,.28,.197,.036,.08],[.266,.275,.198,.034,.1],[.277,.262,.2,.026,.15],[.286,.238,.2,.017,.1],[.293,.218,.2,.013]],.5),jaw:trunk([[.239,.232,.192,.028,-.1],[.256,.224,.188,.028,-.1],[.272,.214,.185,.02,-.1],[.285,.205,.186,.013]],.5),
    fore:[[.167,.199,.03],[.131,.135,.033],[.153,.046,.034],[.174,.011,.034,.013]],hind:[[-.16,.209,.022],[-.11,.14,.033],[-.192,.073,.034],[-.165,.011,.034,.013]],
    foreLeg:[[.231,.121,.182,.018,.018],[.206,.113,.185,.024,.024],[.18,.113,.182,.029,.025],[.153,.119,.176,.032,.022],[.128,.127,.17,.034,.018],[.102,.133,.167,.034,.015],[.075,.137,.165,.034,.013],[.05,.14,.165,.034,.012],[.028,.141,.167,.034,.013],[.011,.141,.177,.034,.015]],
    hindLeg:[[.234,-.202,-.121,.016,.022],[.209,-.217,-.097,.022,.029],[.181,-.224,-.09,.028,.031],[.153,-.224,-.094,.032,.028],[.128,-.217,-.109,.034,.022],[.104,-.209,-.131,.034,.017],[.083,-.209,-.155,.034,.013],[.066,-.208,-.173,.034,.011],[.046,-.201,-.173,.034,.011],[.026,-.198,-.171,.034,.011],[.011,-.198,-.158,.034,.013]],
    tail:[[-.19,.235,0,.018],[-.27,.232,0,.0155],[-.345,.255,0,.0145],[-.4,.315,0,.0135],[-.41,.365,0,.009]],eye:[.2765,.2505,.0205,.0078,'#9aa53a',{pupil:'slit',face:[.85,.08,.5]}],
    extras:[ear([.243,.272,.021],.047,.042,.32,colour,{round:1.15,inner:'#c79a8c'}),['head',orb(.2985,.2125,0,.0045,.7,.7,1.2),{colour:'#d79a8e'}]],
    coat:{size:.007,paint(x,y,z,q,up){q.lerp(tone('#2a2420'),part(.1,.6,sin(x*78+sin(y*40)*.8))*.45*part(.08,.16,y));q.lerp(tone(white),part(-.1,-.6,up)*.9);q.lerp(tone(white),part(.055,.035,y)*.95);if(x>.262&&y<.24&&abs(z)<.004+(.24-y)*.6)q.lerp(tone(white),.92)}},
    stride:{far:.45,quick:1.3,lift:.004},calm:{neck:.09,tail:.4}})
}
export function giraffe(){
  const c='#e2c79a',plan=beast({colour:c,fine:195,face:{lips:.25,cheek:.7},body:[[-.74,2.4,1.95,.16],[-.62,2.52,1.82,.24],[-.4,2.62,1.74,.3],[-.1,2.75,1.68,.36],[.15,2.9,1.63,.38],[.35,3.05,1.66,.35],[.5,3.07,1.72,.3],[.65,2.95,1.82,.24],[.76,2.78,1.98,.18]],
    neck:column([[2.45,.2,.9,.24],[2.8,.3,.86,.2],[3.1,.48,.9,.165],[3.5,.7,1.02,.14],[3.9,.9,1.15,.12],[4.3,1.1,1.3,.11],[4.6,1.24,1.44,.11]]),
    head:trunk([[1.28,4.82,4.5,.1],[1.38,4.9,4.5,.12],[1.5,4.87,4.47,.125,.15],[1.62,4.78,4.42,.11,.25],[1.75,4.65,4.36,.08,.2],[1.88,4.52,4.3,.062],[1.99,4.43,4.27,.058],[2.06,4.39,4.28,.05]],.5),jaw:trunk([[1.42,4.6,4.38,.08],[1.58,4.52,4.33,.07],[1.76,4.4,4.25,.045],[1.92,4.32,4.21,.04],[2,4.29,4.22,.034]],.5),
    fore:[[.72,2.4,.17],[.48,1.78,.2],[.54,1,.19],[.56,.12,.19,.065]],hind:[[-.55,2.1,.16],[-.36,1.65,.2],[-.76,1.05,.19],[-.73,.12,.19,.063]],
    foreLeg:[[2.5,.18,.88,.15,.16],[2.15,.22,.85,.18,.14],[1.8,.29,.7,.2,.105],[1.45,.37,.63,.195,.075],[1.1,.435,.645,.19,.062],[1,.44,.645,.19,.06],[.82,.475,.605,.19,.043],[.36,.485,.6,.19,.04],[.24,.47,.61,.19,.052],[.17,.5,.62,.19,.046]],
    hindLeg:[[2.15,-.91,-.2,.13,.22],[1.85,-.9,-.17,.17,.19],[1.6,-.85,-.24,.19,.13],[1.35,-.82,-.46,.195,.085],[1.14,-.87,-.62,.19,.062],[1.03,-.88,-.65,.19,.057],[.84,-.82,-.685,.19,.044],[.36,-.81,-.69,.19,.04],[.24,-.82,-.68,.19,.05],[.17,-.79,-.665,.19,.045]],
    tail:[[-.88,2.32,0,.05],[-.97,1.95,0,.03],[-.98,1.55,0,.022]],hoof:'#3a2f26',eye:[1.6,4.69,.106,.03,'#1a0f08',{lash:1.3}],
    extras:[ear([1.38,4.83,.12],.2,.1,1.1,c,{round:1.3,open:[.6,.5,.4]}),['head',horn([[1.46,4.85,.06,.035],[1.42,5,.07,.028],[1.41,5.05,.07,.036]],12,8),{colour:'#3a2618',rough:.9,both:true}],['neck',crest([[.42,3.12,0,.05],[.66,3.42,0,.08],[.97,4.05,0,.075]],.35),{colour:'#7b4a24',coat:hair}],['neckTop',crest([[.95,4,0,.075],[1.2,4.6,0,.07],[1.32,4.85,0,.04]],.35),{colour:'#7b4a24',coat:hair}],['tailLow',crest([[-.98,1.75,0,.03],[-1,1.42,0,.07],[-.97,1.08,0,.01]],.8),{colour:'#1a120d',coat:hair}]],
    coat:{size:.022,deep:.4,paint(x,y,z,q){
      // Patches: the cell of the nearest of scattered points, with pale lines between them.
      if(y<1.05||x>1.48)return
      const f=y>3?5.2:3.7,u=x*f+.3,v=y*f,w=z*f*.9;let a=9,b=9
      const i=Math.floor(u),j=Math.floor(v),m=Math.floor(w)
      for(let p=-1;p<2;p++)for(let o=-1;o<2;o++)for(let n=-1;n<2;n++){const h=(s)=>{const e=sin((i+p)*127.1+(j+o)*311.7+(m+n)*74.7+s)*43758.5;return e-Math.floor(e)},d=(i+p+h(1)-u)**2+(j+o+h(2)-v)**2+(m+n+h(3)-w)**2;if(d<a){b=a;a=d}else if(d<b)b=d}
      q.lerp(tone('#93562a'),part(.05,.13,Math.sqrt(b)-Math.sqrt(a))*part(1.05,1.5,y)*.95)
    }},stride:{far:.3,quick:.55,lift:.04},calm:{neck:.05,tail:.25}})
  return plan
}
