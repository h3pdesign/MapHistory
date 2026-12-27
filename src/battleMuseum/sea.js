import * as T from 'three'
import {fleetOf} from '../fleet.js'
import {seaLight} from '../seaLight.js'
import {formOf,lookOf,pointsOf,shipYard} from '../shipModel.js'
import {armsOf,isOared} from '../oaredShip.js'
import {isSteel,steelPoints,steelYard} from '../steelShip.js'
import {flagLocker,flagOf,streaming} from '../seaView.js'
import {apart,clamp,dice,frame,many,rad,smooth} from './table.js'
import {flame,fort,wool} from './tin.js'

// A battle at sea on a table: the ships of the 3D battle on a slab of water, where the fight was thickest in each phase. They stand
// closer together than they did, or they would be too small to see, so only the ships next to that place fit.
const most=24
export async function seaTable(data,{text,first}){
  const {plan,phases,units,clashes,barrages,start=0,sea}=data,{ships,metres,ensigns=['white','french','spanish'],nations=[0,1,2],banners={}}=sea,H=plan.height,end=phases.length-1+start,fleet=fleetOf(data)
  const parts=ships.map(s=>s.kind==='fort'?{...pointsOf('fort'),length:42,beam:42,keel:1}:isSteel(s.kind)?steelPoints(s.kind):pointsOf(formOf(s))),long=[...parts.map(p=>p.length)].sort((a,b)=>b-a)[Math.min(3,parts.length-1)]
  // The table is measured in metres of the ships.
  const shown=Math.min(most,ships.length),iron=ships.some(s=>isSteel(s.kind)),W=long*clamp(Math.sqrt(shown)*(iron?1.9:2.6),iron?4:4.4,12.5),D=W/1.5,deepDown=Math.max(long*.12,...parts.map(p=>(p.keel||p.beam*.35)*1.05)),group=new T.Group(),made=[],keep=o=>(made.push(o),o)
  const light=keep(seaLight({wind:252,swell:250,sky:[[0,44,197,.18,.28,0]]})),u=light.uniforms;light.at(0);u.uHaze.value=0;u.uShadowOn.value=0
  const yard=keep(shipYard(group,light,ships.length)),steel=iron?keep(steelYard(group,light,ships.length,yard.view,yard.shadowView)):null,flags=keep(flagLocker(group,light,ships.length*3))
  // The shaders of the ships want the camera before anything is drawn.
  const both=new T.Matrix4(),eye=new T.Mesh(keep(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3))),keep(new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})))
  eye.frustumCulled=false;eye.renderOrder=-10
  eye.onBeforeRender=(_,__,camera)=>{yard.view.value.copy(both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));u.uEye.value.copy(camera.position)}
  group.add(eye)

  // The water
  const ripples=keep(rippled()),water=keep(new T.MeshPhysicalMaterial({color:'#1a4857',roughness:.2,normalMap:ripples,normalScale:new T.Vector2(.55,.55),clearcoat:.25,clearcoatRoughness:.3,specularIntensity:.45})),r0=dice(7)
  const NX=120,NZ=78,top=keep(new T.PlaneGeometry(W,D,NX,NZ).rotateX(-Math.PI/2)),pos=top.attributes.position,swell=long*.006,wave=(x,z)=>swell*(Math.sin(x/long*7+z/long*3)+.6*Math.sin(x/long*-4+z/long*9+1)+.4*Math.sin(x/long*15+2))*smooth(Math.min(W/2-Math.abs(x),D/2-Math.abs(z))/(long*.25))
  for(let i=0;i<pos.count;i++)pos.setY(i,wave(pos.getX(i),pos.getZ(i)))
  top.computeVertexNormals();const uv=top.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*W/long*.7,uv.getY(i)*D/long*.7)
  const surface=new T.Mesh(top,water);surface.receiveShadow=true;group.add(surface)
  const block=keep(new T.BoxGeometry(W,deepDown,D).translate(0,-deepDown/2-.01,0)),tones=new Float32Array(block.attributes.position.count*3),a=new T.Color('#3f8c97'),b=new T.Color('#082430')
  for(let i=0;i<tones.length/3;i++)(block.attributes.position.getY(i)>-deepDown/2?a:b).toArray(tones,i*3)
  block.setAttribute('color',new T.BufferAttribute(tones,3));block.setIndex([...block.index.array].filter((_,i,all)=>block.attributes.normal.getY(all[i-i%3])<.5))
  group.add(new T.Mesh(block,keep(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.18,clearcoat:1,clearcoatRoughness:.05}))))
  const stand=keep(frame(group,W,D,deepDown,text))
  const cotton=keep(new T.MeshStandardMaterial({color:'#f2efe8',roughness:1})),fire=keep(new T.MeshStandardMaterial({vertexColors:true,emissive:'#ff6a10',emissiveIntensity:.8,roughness:1})),puffForm=keep(wool()),flameForm=keep(flame())
  const wakeMap=keep(wakes()),wakeForm=keep(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)),wake=keep(new T.MeshStandardMaterial({map:wakeMap,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}))
  // Ships are drawn by shaders of their own, so boxes that nobody sees throw their shadows on the water.
  const unseen=keep(new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})),brick=keep(new T.BoxGeometry(1,1,1)),wallForm=keep(fort()),stone=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.95})),shore=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:1}))

  const hill=(()=>{
    if(!sea.ground)return null
    const {nx,ny,box:[x0,y0,x1,y1],top:peak,data:letters}=sea.ground,one=(i,j)=>{const v=letters.charCodeAt(clamp(j,0,ny-1)*nx+clamp(i,0,nx-1))-48,n=v<44?v:v-1;return n?(n/60)**2*peak+2:-5}
    return (x,y)=>{const p=(x-x0)/(x1-x0)*(nx-1),q=(y-y0)/(y1-y0)*(ny-1),i=Math.floor(p),j=Math.floor(q),f=p-i,g=q-j;return (one(i,j)*(1-f)+one(i+1,j)*f)*(1-g)+(one(i,j+1)*(1-f)+one(i+1,j+1)*f)*g}
  })()
  let set=null,extra=[]
  function clear(){set?.removeFromParent();set?.traverse(o=>o.isInstancedMesh&&o.dispose());for(const x of extra)x.dispose();extra=[]}
  const table={hidden:0}
  function fill(i){
    clear();set=new T.Group();group.add(set)
    const t=clamp(i+start+.5,start,end),seen=fleet.at(t).map((p,n)=>p&&!(ships[n].sinking&&t>=ships[n].sinking[1])&&!(ships[n].blast&&t>=ships[n].blast)?{...p,n}:null).filter(Boolean),r=dice(31+i)
    // Where the fight is: the nearest place of fighting, or the middle of all that fire, or of the fleets
    const going=clashes.filter(([from,to])=>t>=from&&t<to),firing=barrages.filter(([from,to])=>t>=from&&t<to),code=new Map(units.map((unit,n)=>[unit,n])),mean=list=>[list.reduce((s,p)=>s+p.x,0)/list.length,list.reduce((s,p)=>s+p.y,0)/list.length]
    const close=([x,y])=>[...seen].sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))
    let middle=mean(seen.length?seen:[{x:600,y:H/2}])
    if(going.length){let bestSpan=1e9;for(const [,,x,y] of going){const near=close([x,y]).slice(0,Math.min(8,seen.length)),span=Math.hypot(near.at(-1).x-x,near.at(-1).y-y);if(span<bestSpan&&new Set(near.map(p=>ships[p.n].army)).size>1){bestSpan=span;middle=[x,y]}}}
    else if(firing.length){const at=firing.flatMap(b=>[b[2],b[3]]).map(unit=>seen.find(p=>p.n===code.get(unit))).filter(Boolean);if(at.length)middle=mean(close(mean(at)).slice(0,6))}
    let chosen=close(middle).slice(0,most)
    // A few that are far away would leave the rest crowded in a corner.
    if(chosen.length>8){const far=p=>Math.hypot(p.x-middle[0],p.y-middle[1]),usual=far(chosen[chosen.length*.6|0]);chosen=chosen.filter(p=>far(p)<usual*2+1)}
    // Both sides belong on the table, also where they lie far apart.
    for(const army of new Set(ships.map(s=>s.army)))if(!chosen.some(p=>ships[p.n].army===army)&&army<2){const other=close(middle).filter(p=>ships[p.n].army===army).slice(0,3);if(other.length)chosen.splice(-other.length,other.length,...other)}
    table.hidden=seen.length-chosen.length
    const xs=chosen.map(p=>p.x),ys=chosen.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2||600,cy=(y0+y1)/2||H/2,edge=long*.72
    // One unit of the plan in metres of the table, never more than the true distance.
    const S=Math.min(metres*1.0,(W-edge*2)/Math.max(1,x1-x0),(D-edge*2)/Math.max(1,y1-y0)),squeeze=S/metres,open=!hill&&!sea.land&&chosen.length>1
    // On the open sea two lines may lie further apart than they did, as far as the table has room.
    const [Sx,Sz]=[[W,x1-x0],[D,y1-y0]].map(([room,span])=>open?Math.max(S,Math.min(metres,S*1.8,(room-edge*2)/Math.max(1,span))):S)
    const list=chosen.map(p=>{const q=parts[p.n];return {...p,ship:ships[p.n],part:q,x:(p.x-cx)*Sx,z:(p.y-cy)*Sz,r:Math.min(long*.75,q.length*.42+q.beam*.5)}})
    const tied=new Set((sea.grapples||[]).filter(([from,to])=>t>=from&&t<to).flatMap(([,,a,b])=>[a,b]))
    for(const o of list)if(tied.has(o.ship.code)&&squeeze>.75)o.r=o.part.beam*.62
    apart(list,[W,D])
    if(open){
      // On the open sea the ships may use the whole table.
      const ends=k=>{const all=list.map(o=>o[k]);return [Math.min(...all),Math.max(...all)]},[ax,bx]=ends('x'),[az,bz]=ends('z'),wider=clamp(Math.min((W-edge*2)/(bx-ax||1),(D-edge*1.8)/(bz-az||1)),1,squeeze<.75?3:1)
      for(const o of list){o.x=(o.x-(ax+bx)/2)*wider;o.z=(o.z-(az+bz)/2)*wider}
    }
    yard.begin();steel?.begin();flags.begin()
    const water0=[],casts=[],puffs=[],flames=[],forts=[],yaw=new T.Quaternion(),tilt=new T.Quaternion(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
    const cloud=(x,z,y,size,n,tone)=>{for(let q=0;q<n;q++){const b=size*(.75+r()*.6);puffs.push([clamp(x+(r()-.5)*size*1.3,-W/2+b,W/2-b),y+b*.3+q*size*.12,clamp(z+(r()-.5)*size*1.3,-D/2+b,D/2-b),r()*6,[b,b*.72,b],tone])}}
    for(const o of list){
      const {ship,part:p,h,n}=o,sinks=ship.sinking?smooth((t-ship.sinking[0])/(ship.sinking[1]-ship.sinking[0])):0,s=Math.sin(h*rad),c=Math.cos(h*rad),y=wave(o.x,o.z)-sinks*p.deck*.8
      if(ship.kind==='fort'){const w=Math.min(p.length,long*.55);forts.push([o.x,0,o.z,(90-h)*rad,[w,w,w]]);continue}
      yaw.setFromAxisAngle(up,(90-h)*rad);tilt.setFromEuler(new T.Euler(((n*7)%5-2)*.012+sinks*.3,0,sinks*.12,'YZX'));const q=yaw.clone().multiply(tilt),local=([a,b,z=0])=>{v.set(a,b,z).applyQuaternion(q);return [v.x+o.x,v.y+y,v.z+o.z]}
      const harm=clamp(barrages.filter(b=>b[3]===units[n]).reduce((sum,[from,to])=>sum+Math.max(0,Math.min(t,to)-from),0)*.11),struck=ship.struck!==undefined&&t>=ship.struck,oars=isOared(ship.kind),metal=isSteel(ship.kind)
      const wind=sea.winds?.findLast(([at])=>at<=t)?.[1]??sea.wind,from=((wind-h)%360+540)%360-180,brace=clamp((180-Math.abs(from))*.5,0,40)*clamp(from/14,-1,1),full=clamp(Math.cos((from+180+brace)*rad)*1.25,-.25,1)
      const gone=m=>{if(ship.hulk)return ship.wreck?2:3;if(ship.bare&&m[1]==='t')return 2;const at=ship.masts[m];return at===undefined||t<at?0:Math.min(1,(t-at)/.09)+clamp((t-at-.5)/.3)}
      const speed=sea.anchored?smooth(fleet.speed(n,t)/90):1,foe=firing.find(b=>b[2]===units[n]),target=foe&&seen.find(e=>e.n===code.get(foe[3])),way=target&&list.find(e=>e.n===target.n)
      const to=way?Math.atan2(way.x-o.x,-(way.z-o.z))/rad:target?Math.atan2(target.x-chosen.find(e=>e.n===n).x,-(target.y-chosen.find(e=>e.n===n).y))/rad:null,aim=to===null?0:(((to-h)%360+540)%360-180)*rad
      const cell=flagOf[banners[ship.code]??ensigns[ship.army]],aft=c=>streaming(c,-s*.8-.35,c===undefined?0:Math.cos(h*rad)*.8+.12)
      if(metal){
        steel.add(ship.kind,2,{x:o.x,y,z:o.z,q,aim,trained:to===null?0:1,damage:Math.min(1,harm*1.6)})
        if(cell!==undefined&&!struck)flags.add(local(p.ensign),p.flag*1.7,aft(cell),n)
      }else{
        const nation=nations[ship.army]??0,trim=[brace*rad,full,lookOf[ship.look],harm],fall=['b','f','m','z'].map(gone),tops=['ft','mt','zt'].map(gone)
        if(oars){const sails=p.oars?0:struck?.35:.25+.75*speed;yard.add(ship.kind,2,{x:o.x,y,z:o.z,q,nation,trim,fall,top:[...tops,sails],set:p.sails?[sails*.55,sails,0,p.oars?.55:0]:[sails,0,n*1.7,p.oars?.55:0]})}
        else{const g=p.funnels?0:speed;yard.add(formOf(ship),2,{x:o.x,y,z:o.z,q,nation,trim,fall,top:[...tops,.6*g],set:[.06*g,(struck?.7:1)*g,.45*g,0]})}
        if(cell!==undefined&&!struck){
          if(oars){const big=p.sails?p.length*.12:4;flags.add(local(p.tower||p.ensign),big,aft(cell),n);if(!gone('m'))flags.add(local([p.masts[1][0],p.masts[1][1]+.4]),big*.9,aft(cell),n+1)}
          else{flags.add(local(gone(p.masts.length>2?'z':'m')?p.staff:p.ensign),p.length*.17,aft(cell),n);if(!gone('m')&&!gone('mt')&&!p.funnels)flags.add(local([p.masts[1][0],p.masts[1][1]+.3]),p.length*.1,aft(cell),n+2)}
        }
      }
      casts.push([o.x,y+p.deck*.5,o.z,(90-h)*rad,[p.length*.9,p.deck,p.beam*.85]]);if(!p.oars&&!metal&&speed>.2)casts.push([o.x,y+p.height*.45,o.z,(90-h-brace)*rad,[p.beam*.3,p.height*.6,p.beam*1.3]])
      let l=p.length*(metal?2.1:1.55);const stern=[o.x-s*p.length*.5,o.z+c*p.length*.5],room=Math.min(s?(s>0?stern[0]+W/2:W/2-stern[0])/Math.abs(s):1e9,c?(c>0?D/2-stern[1]:stern[1]+D/2)/Math.abs(c):1e9);l=Math.min(l,p.length+Math.max(0,room-long*.04));const wide=p.beam*(p.oars?4.2:3.1);water0.push([o.x-s*(l-p.length)*.42,swell*2+.02*long*.1,o.z+c*(l-p.length)*.42,(90-h)*rad,[l,1,wide*(1+.3*speed)]])
      if(foe&&!(oars&&['arrows','ram','shot'].includes(armsOf(ship.kind)))){
        // Smoke on the side from which she fires
        const turnTo=to??h+90,a=turnTo*rad,out=metal?p.length*.32:p.beam*1.1+long*.05,size=metal?long*.05:long*.12
        for(const k of metal?[.25,-.25]:[.24,0,-.24])cloud(o.x+Math.sin(a)*out+s*k*p.length,o.z-Math.cos(a)*out-c*k*p.length,metal?p.deck:p.deck*.4,size*(metal?1:.85),2)
      }
      const burn=ship.fire&&t>=(Array.isArray(ship.fire)?ship.fire[0]:ship.fire)
      if(burn){const at=local([0,p.deck,0]);flames.push([...at,0,long*.11]);for(let k=0;k<5;k++)puffs.push([at[0]+k*long*.04,at[1]+long*(.12+k*.09),at[2]-k*long*.02,k,long*(.06+k*.02),['#45413e','#5e5956','#7b7672','#989390','#aaa6a2'][k]])}
      // Ships under steam have their smoke, too.
      if(p.funnels&&!burn){const f=p.funnels[0],at=local([f[0],f[1],0]);for(let k=0;k<3;k++)puffs.push([clamp(at[0]-s*long*.07*(k+.6),-W/2,W/2),at[1]+long*(.015+k*.02),clamp(at[2]+c*long*.07*(k+.6),-D/2,D/2),k,long*(.022+k*.012),['#5b5653','#7a7571','#9a9591'][k]])}
    }
    yard.end();steel?.end();flags.end()
    many(set,brick,unseen,casts);many(set,wakeForm,wake,water0,false).castShadow=false;many(set,puffForm,cotton,puffs);many(set,flameForm,fire,flames,false);many(set,wallForm,stone,forts)
    coast(cx,cy,S,list)
  }
  // The coast, as far as the table reaches
  function coast(cx,cy,S,list){
    const back=(x,z)=>[cx+x/S,cy+z/S],shrink=Math.min(1,S/metres*2.2),lands=(sea.land||[]).map(l=>l.at),inside=(x,y,p)=>{let into=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])into=!into;return into}
    if(!hill&&!lands.length)return
    const NX=140,NZ=90,g=new T.PlaneGeometry(W,D,NX,NZ).rotateX(-Math.PI/2),p=g.attributes.position,colours=new Float32Array(p.count*3),grass=new T.Color('#7f8f4e'),sand=new T.Color('#cbb588'),rock=new T.Color('#8f8468'),c=new T.Color(),r=dice(3);let any=false
    for(let i=0;i<p.count;i++){
      const at=back(p.getX(i),p.getZ(i)),raised=hill?hill(...at):-5,y0=Math.max(raised>0?Math.min(long*.75,raised*shrink):raised,lands.some(l=>inside(...at,l))?long*.035:-5);let near=1,y=y0
      // Ships are larger than the land around them, so the shore gives way to them.
      if(y>0)for(const o of list)if(o.ship.kind!=='fort')near=Math.min(near,smooth((Math.hypot(p.getX(i)-o.x,p.getZ(i)-o.z)-o.part.length*.5)/(long*.5)))
      if(y>0){y=near<.04?-5:y*near;if(y>0)any=true}
      p.setY(i,y>0?y+swell*2:-deepDown*.5);c.copy(y<long*.02?sand:grass).lerp(rock,clamp(y/long*1.4-.15+(r()-.5)*.3)).multiplyScalar(.9+r()*.2).toArray(colours,i*3)
    }
    if(!any)return g.dispose()
    g.setAttribute('color',new T.BufferAttribute(colours,3));g.computeVertexNormals();extra.push(g)
    const mesh=new T.Mesh(g,shore);mesh.castShadow=mesh.receiveShadow=true;set.add(mesh)
    // Its cut sides, where the table ends in the land
    const wall=[];const side=(n,index)=>{for(let i=0;i<n;i++){const a=index(i),b=index(i+1),ya=p.getY(a),yb=p.getY(b);if(ya<=0&&yb<=0)continue;const [ax,az,bx,bz]=[p.getX(a),p.getZ(a),p.getX(b),p.getZ(b)],A=Math.max(0,ya),B=Math.max(0,yb);wall.push(ax,A,az,ax,-.01,az,bx,B,bz,bx,B,bz,ax,-.01,az,bx,-.01,bz)}},row=NX+1
    side(NX,i=>i);side(NX,i=>NZ*row+i);side(NZ,i=>i*row);side(NZ,i=>i*row+NX)
    if(wall.length){const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(wall,3));w.computeVertexNormals();const m=new T.MeshStandardMaterial({color:'#6f5b41',roughness:1,side:T.DoubleSide});extra.push(w,m);set.add(new T.Mesh(w,m))}
  }
  fill(first)
  const tall=Math.max(...parts.map(p=>p.height||p.masts?.[0]?.[1]||p.length*.2)),box=new T.Box3(new T.Vector3(-W/2-stand.lip*2,stand.foot,-D/2-stand.lip*2),new T.Vector3(W/2+stand.lip*2,tall*.45,D/2+stand.lip*2))
  // The ships stand in the world as their shaders put them, so the box goes below the ground, not the group above it.
  return Object.assign(table,{group,box,look:[22,31,1],first,phase:fill,floor:stand.foot,dispose(){clear();for(const x of made)x.dispose()}})
}
function rippled(){
  const n=256,r=dice(77),waves=Array.from({length:26},()=>{const f=2+(r()*13|0),a=r()*Math.PI*2;return [Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),r()*6.3,1/f]}),data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let dx=0,dy=0;for(const [a,b,c,w] of waves){const k=Math.cos((a*x+b*y)/n*Math.PI*2+c)*w;dx+=k*a;dy+=k*b}const l=Math.hypot(dx*.05,dy*.05,1);data.set([128-dx*.05/l*127,128-dy*.05/l*127,128+127/l,255].map(v=>clamp(v,0,255)),(y*n+x)*4)}
  const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
}
function wakes(){
  const c=Object.assign(document.createElement('canvas'),{width:256,height:64}),g=c.getContext('2d'),r=dice(9)
  // The bow points to the right.
  for(let i=0;i<900;i++){const q=r(),x=246-q*238,side=r()>.5?1:-1,w=(4+q*21)*(.72+r()*.3),y=32+side*w;g.fillStyle=`rgba(236,246,246,${.34*(1-q)*(.3+r())})`;g.beginPath();g.ellipse(x,y,2+r()*6,1+r()*1.8,0,0,7);g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
