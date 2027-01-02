// The museum building in 3D, drawn by scripts/museum-building.mjs: paint(view) gives the picture of one view of src/museumBuilding.js.
// Every pass has a single light, either the sun or some part of the sky, and the picture is the mean of all of them. That gives soft shadows, darker corners
// and smooth edges. Exhibits are pictures without a ground that stand upright: seen with this camera they are not distorted.
import * as THREE from 'three'
import {measures,roomsOf,wingBox,SIDE,AXIS,ROW,WALL,T} from '/src/museumBuilding.js'
import {wings} from '/src/museumWings.js'
import {rooms} from './rooms.js'

const {PI,sin,cos,hypot,min,max,floor}=Math
let seed=1
const luck=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)}
const pick=list=>list[floor(luck(list.length))]
const mix=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k)
const css=c=>new THREE.Color(c).getStyle()

// Surfaces, drawn on small canvases
function surface(w,h,draw,{repeat=true}={}){
  const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=canvas.getContext('2d');draw(c,w,h)
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8
  if(repeat)map.wrapS=map.wrapT=THREE.RepeatWrapping
  return map
}
const grain=(c,w,h,n,dark,size=1.5)=>{for(let i=0;i<n;i++){c.fillStyle=luck()<.5?`rgba(0,0,0,${luck(dark)})`:`rgba(255,255,255,${luck(dark)})`;c.fillRect(luck(w),luck(h),luck(.5,size),luck(.5,size))}}
const veins=(c,w,h,n,ink)=>{for(let i=0;i<n;i++){c.strokeStyle=ink;c.globalAlpha=luck(.1,.45);c.lineWidth=luck(.5,2);c.beginPath();let x=luck(w),y=luck(h);c.moveTo(x,y);for(let k=0;k<7;k++)c.lineTo(x+=luck(-w*.12,w*.14),y+=luck(-h*.05,h*.14));c.stroke()}c.globalAlpha=1}
const floors={
  // Herringbone of oak
  parquet:()=>surface(512,512,(c,w,h)=>{const a=32,b=128;c.fillStyle='#8d6238';c.fillRect(0,0,w,h)
    for(let k=-6;k<12;k++)for(let i=-6;i<22;i++){const x=i*a+k*b*1,y=i*a-k*b;for(const turn of [0,1]){c.fillStyle=css(mix('#7d5029','#c0905a',luck()));const [px,py,pw,ph]=turn?[x,y,a,b]:[x-b+a-a,y,b,a];c.fillRect(px+1,py+1,pw-1.5,ph-1.5);c.globalAlpha=.16;c.fillStyle='#3c2310';for(let g=0;g<4;g++)turn?c.fillRect(px+luck(pw),py,1,ph):c.fillRect(px,py+luck(ph),pw,1);c.globalAlpha=1}}}),
  marble:()=>surface(512,512,(c,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#e9e1d2':'#b9a58b';c.fillRect(i*128,j*128,127,127)}veins(c,w,h,46,'#8a7a66');c.fillStyle='#7a6650';for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.save();c.translate(i*128,j*128);c.rotate(PI/4);c.fillRect(-13,-13,26,26);c.restore()}}),
  tile:()=>surface(512,512,(c,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?css(mix('#dfe5e2','#cfd8d4',luck())):css(mix('#8fa6a6','#7b9595',luck()));c.fillRect(i*64,j*64,63,63)}grain(c,w,h,1500,.06)}),
  stone:()=>surface(512,512,(c,w,h)=>{c.fillStyle='#857a69';c.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=-1;i<5;i++){c.fillStyle=css(mix('#a89b86','#c9bea8',luck()));c.fillRect(i*128+(j%2)*64+1.5,j*85.4+1.5,125,82.4)}grain(c,w,h,6000,.1,3)}),
  concrete:()=>surface(512,512,(c,w,h)=>{c.fillStyle='#8d8b86';c.fillRect(0,0,w,h);grain(c,w,h,9000,.09,4);c.strokeStyle='#55534f';c.strokeRect(0,0,w,h);c.strokeRect(0,0,w/2,h)}),
  sand:()=>surface(512,512,(c,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=css(mix('#d9bd86','#c7a66c',luck()));c.fillRect(i*128+1,j*128+1,126,126)}grain(c,w,h,7000,.08,3)}),
  dark:()=>surface(512,512,(c,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){c.fillStyle=css(mix('#4b3a2e','#66503e',luck()));c.fillRect(i*64+1,(j*256+(i%3)*80)%512,62,255);c.fillRect(i*64+1,(j*256+(i%3)*80)%512-512,62,255)}grain(c,w,h,2500,.1)}),
  mosaic:()=>surface(512,512,(c,w,h)=>{const s=8,ink=(x,y)=>{const a=x%32,b=y%32,e=min(a,b,31-a,31-b),r=hypot(a-15.5,b-15.5);return e<1?'#3b3a3c':e<3?'#e8ddc4':e===3?'#9c4331':r<5?'#9c4331':r<7?'#e8ddc4':r<9?'#3e5a66':Math.abs(a-15.5)+Math.abs(b-15.5)<15?'#d7b56c':'#e6dac0'};for(let x=0;x<64;x++)for(let y=0;y<64;y++){c.fillStyle=css(mix(ink(x,y),'#806a50',luck(.25)));c.fillRect(x*s,y*s,s-1,s-1)}}),
  // Eight-pointed stars
  star:()=>surface(512,512,(c,w,h)=>{c.fillStyle='#e9e0cb';c.fillRect(0,0,w,h);for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){c.save();c.translate(i*128,j*128);c.fillStyle='#1f6d7a';c.fillRect(-36,-36,72,72);c.rotate(PI/4);c.fillRect(-36,-36,72,72);c.fillStyle='#e0b85c';c.fillRect(-17,-17,34,34);c.restore();c.fillStyle='#a8462f';c.fillRect(i*128+52,j*128+52,24,24)}})
}
const plaster=surface(256,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);grain(c,w,h,5000,.05,3)})
// Silk on the walls: a pattern in the tone of the wall
const silk=surface(256,256,(c,w,h)=>{c.fillStyle='#eee';c.fillRect(0,0,w,h);for(const [x,y] of [[64,64],[192,192]])for(const s of [1,.62]){c.fillStyle=s===1?'#fff':'#e2e2e2';c.beginPath();for(let a=0;a<=48;a++){const t=a/48*2*PI,r=s*(38+12*cos(4*t));c.lineTo(x+r*cos(t)*.8,y+r*sin(t)*1.2)}c.fill()}grain(c,w,h,2500,.04)})
const limestone=surface(512,256,(c,w,h)=>{c.fillStyle='#cbbfa6';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){c.fillStyle=css(mix('#ece3cf','#ddd1b8',luck()));c.fillRect(i*128+(j%2)*64+1,j*64+1,126,62)}grain(c,w,h,5000,.05,2)})
const marblePale=surface(256,256,(c,w,h)=>{c.fillStyle='#f4efe4';c.fillRect(0,0,w,h);veins(c,w,h,16,'#a99f8f')})
const lawn=surface(512,512,(c,w,h)=>{c.fillStyle='#3f6b3a';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?'#ffffff0c':'#0000000c';c.fillRect(i*64,0,64,h)}for(let i=0;i<26000;i++){c.strokeStyle=css(mix('#2b5230','#6d9a4e',luck()));c.globalAlpha=.5;c.beginPath();const x=luck(w),y=luck(h);c.moveTo(x,y);c.lineTo(x+luck(-2,2),y-luck(2,5));c.stroke()}c.globalAlpha=1})
const gravel=surface(256,256,(c,w,h)=>{c.fillStyle='#bfb08f';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=css(mix('#94866a','#e6dabd',luck()));c.fillRect(luck(w),luck(h),2,2)}})
const leaves=surface(256,256,(c,w,h)=>{c.fillStyle='#24421f';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=css(mix('#2f5627','#86ab55',luck()**1.6));c.beginPath();c.ellipse(luck(w),luck(h),luck(2,5),luck(1,2.6),luck(PI),0,7);c.fill()}})
const slates=surface(512,512,(c,w,h)=>{c.fillStyle='#8a8a8a';c.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<16;i++){const v=luck(222,255)|0;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(i*32+(j%2)*16+1,j*32+3,30,29)}})

const M=(color,more={})=>new THREE.MeshLambertMaterial({color,...more})
const stone=M('#f3ecdc',{map:marblePale}),cap=M('#fbf6ea'),coping=M('#fffaf0',{map:limestone}),trim=M('#efe6d2'),brass=M('#c9a04a'),gilt=M('#d8ab4e'),wood=M('#6a4327'),darkWood=M('#3d281a'),black=M('#26231f'),red=M('#98332c'),green=M('#ffffff',{map:leaves})
const plain=new Map(),paintOf=color=>{const key=new THREE.Color(color).getHexString();if(!plain.has(key))plain.set(key,M(color));return plain.get(key)}
const glow=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1})

/** Everything that is built: x to the right, y to the back, z up, as in the plan. */
function builder(scene){
  const add=(mesh,x,y,z,{cast=true,take=true}={})=>{mesh.position.set(x,z,-y);mesh.castShadow=cast;mesh.receiveShadow=take;scene.add(mesh);return mesh}
  const B={add,
    /** A block from x0 to x1, y0 to y1, z0 to z1. grid: size of the pattern, so that it does not stretch. */
    block(x0,x1,y0,y1,z0,z1,material,{grid=0,cast=true,take=true}={}){
      const w=x1-x0,h=z1-z0,d=y1-y0;if(w<=0||h<=0||d<=0)return
      const g=new THREE.BoxGeometry(w,h,d)
      if(grid){const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<uv.count;i++){const X=p.getX(i)+(x0+x1)/2,Y=p.getY(i)+(z0+z1)/2,Z=p.getZ(i)-(y0+y1)/2;if(Math.abs(n.getY(i))>.5)uv.setXY(i,X/grid,-Z/grid);else if(Math.abs(n.getX(i))>.5)uv.setXY(i,Z/grid,Y/grid);else uv.setXY(i,X/grid,Y/grid)}}
      return add(new THREE.Mesh(g,material),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,{cast,take})
    },
    drum(x,y,z0,z1,r0,r1,material,n=20,o){return add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,z1-z0,n),material),x,y,(z0+z1)/2,o)},
    /** Turned on a lathe: [radius, height] from below. */
    turned(x,y,z,rows,material,n=24,o){return add(new THREE.Mesh(new THREE.LatheGeometry(rows.map(([r,h])=>new THREE.Vector2(r,h)),n),material),x,y,z,o)},
    ball(x,y,z,r,material,o){return add(new THREE.Mesh(new THREE.SphereGeometry(r,20,14),material),x,y,z,o)},
    /** An upright picture, its middle at x and its lower edge at z. */
    card(x,y,z,w,h,material,{cast=false,order=0}={}){const mesh=add(new THREE.Mesh(new THREE.PlaneGeometry(w,h),material),x,y,z+h/2,{cast,take:false});mesh.renderOrder=order;return mesh},
    flat(x,y,z,w,d,material,order=0){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);mesh.rotation.x=-PI/2;add(mesh,x,y,z,{cast:false});mesh.renderOrder=order;return mesh},
    /** A fluted column with base and capital. */
    column(x,y,z,high,r,material=stone){
      const d=r*2.9;B.block(x-d/2,x+d/2,y-d/2,y+d/2,z,z+r*.5,material);B.turned(x,y,z+r*.5,[[r*1.35,0],[r*1.35,r*.3],[r*1.05,r*.5]],material)
      const shape=new THREE.Shape();for(let i=0;i<=80;i++){const a=i/80*2*PI,q=r*(1-.07*(.5-.5*cos(a*16)));shape[i?'lineTo':'moveTo'](q*cos(a),q*sin(a))}
      const g=new THREE.ExtrudeGeometry(shape,{depth:high-r*2.4,bevelEnabled:false,curveSegments:1});g.rotateX(-PI/2);add(new THREE.Mesh(g,material),x,y,z+r)
      B.turned(x,y,z+high-r*1.5,[[r*.98,0],[r*1.1,r*.3],[r*1.5,r*.8],[r*1.55,r*.9]],material);B.block(x-d*.58,x+d*.58,y-d*.58,y+d*.58,z+high-r*.6,z+high,material)
    },
    /** A wall along x or y with openings [from, to, height], arched at the top. */
    wall(along,at,half,a0,a1,z1,material,doors=[],{grid=1,o}={}){
      const part=(p,q,z0,z)=>along==='x'?B.block(p,q,at-half,at+half,z0,z,material,{grid,...o}):B.block(at-half,at+half,p,q,z0,z,material,{grid,...o})
      let from=a0
      for(const [p,q,h] of doors){
        part(from,p,0,z1);from=q
        const r=(q-p)/2,n=12;for(let i=0;i<n;i++){const u0=p+2*r*i/n,u1=p+2*r*(i+1)/n,m=(u0+u1)/2-p-r;part(u0,u1,h-r+Math.sqrt(max(0,r*r-m*m)),z1)}
        // The stone frame of the opening
        const e=.035,out=half+.02
        for(const s of [p-e,q])along==='x'?B.block(s,s+e,at-out,at+out,0,h-r,trim):B.block(at-out,at+out,s,s+e,0,h-r,trim)
      }
      part(from,a1,0,z1)
    },
    person(x,y,turn,size=.4){
      const g=new THREE.Group(),coat=paintOf(pick(['#4a6390','#a8403c','#55805f','#dcb878','#a9adb5','#efe8da','#75608a','#d07a48','#3c4048','#8fb0c8'])),legs=paintOf(pick(['#23262e','#3b3a40','#4f5b73','#5d4a3a'])),skin=paintOf(pick(['#e8bd9a','#c98f67','#8d5b3c','#f0cbaa','#6b4630'])),hair=paintOf(pick(['#2b1d14','#5b3a20','#a8804a','#1a1715','#8f8b86']))
      const part=(geometry,material,px,py,pz,s)=>{const m=new THREE.Mesh(geometry,material);m.position.set(px,pz,py);if(s)m.scale.set(...s);m.castShadow=m.receiveShadow=true;g.add(m);return m}
      const skirt=luck()<.35
      for(const s of [-1,1]){part(new THREE.CylinderGeometry(.045,.035,.46,8),legs,s*.06,s*.03,.25);part(new THREE.BoxGeometry(.07,.05,.15),black,s*.06,s*.03+.03,.025);const arm=part(new THREE.CylinderGeometry(.034,.028,.38,8),coat,s*.165,.02,.95);arm.rotation.z=s*.12;part(new THREE.SphereGeometry(.033,8,6),skin,s*.19,.03,.75)}
      part(new THREE.LatheGeometry([[skirt?.2:.125,skirt?.42:.5],[.12,.68],[.115,.85],[.15,1.06],[.12,1.16],[.05,1.19]].map(([r,h])=>new THREE.Vector2(r,h)),14),coat,0,0,0,[1.1,1,.72])
      part(new THREE.CylinderGeometry(.04,.045,.1,8),skin,0,0,1.21);part(new THREE.SphereGeometry(.088,14,10),skin,0,.01,1.33,[.92,1.16,1]);part(new THREE.SphereGeometry(.096,14,10),hair,0,-.018,1.355,[.95,1.1,.95])
      if(luck()<.3)part(new THREE.BoxGeometry(.13,.18,.07),paintOf(pick(['#8a4b2a','#2e4a66','#3a3a3a'])),0,-.14,.92)
      g.scale.setScalar(size/1.45);g.rotation.y=turn;g.position.set(x,0,-y);scene.add(g)
    },
    /** A tree of many single leaves. */
    tree(x,y,high,kind='round'){
      const r=kind==='tall'?high*.17:high*.33,crown=kind==='tall'?high*.52:high*.62
      B.drum(x,y,0,high*.6,high*.035,high*.022,wood,8)
      const count=kind==='tall'?900:1300,mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.062,.045),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),count),m=new THREE.Object3D(),tone=pick(['#4d7a3c','#5c8a44','#3f6c3f','#6b9248'])
      const clumps=Array.from({length:kind==='tall'?1:9},()=>{const a=luck(2*PI),b=luck(-1,1);return [r*.55*cos(a)*Math.sqrt(1-b*b),r*.55*b*.9,r*.55*sin(a)*Math.sqrt(1-b*b),r*luck(.5,.72)]})
      for(let i=0;i<count;i++){
        const a=luck(2*PI),b=luck(-1,1),s=Math.sqrt(1-b*b),n=[cos(a)*s,b,sin(a)*s];let p
        if(kind==='tall'){const taper=.35+.65*Math.sqrt(1-((b+1)/2)**2);p=[n[0]/max(.3,s)*r*taper*luck(.75,1),b*high*.42,n[2]/max(.3,s)*r*taper*luck(.75,1)]}
        else{const q=pick(clumps),k=q[3]*luck(.75,1);p=[q[0]+n[0]*k,q[1]+n[1]*k*.85,q[2]+n[2]*k]}
        m.position.set(x+p[0],crown+p[1],-y+p[2]);m.lookAt(m.position.x+n[0]+luck(-.7,.7),m.position.y+n[1]+.5,m.position.z+n[2]+luck(-.7,.7));m.scale.setScalar(luck(.7,1.5));m.updateMatrix();mesh.setMatrixAt(i,m.matrix)
        mesh.setColorAt(i,mix(tone,b>0?'#a9c264':'#1f3d22',luck(.45)))
      }
      mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
      B.ball(x,y,crown,r*.62,M('#2b4b28'),{take:true}).scale.y=kind==='tall'?2.2:.9
    },
    hedge(x0,x1,y0,y1,h=.17){B.block(x0,x1,y0,y1,0,h,green,{grid:.55})},
    lamp(x,y,high=.62){B.turned(x,y,0,[[.05,0],[.05,.04],[.02,.07],[.014,high*.8],[.03,high*.82],[.03,high*.86]],black,10);B.ball(x,y,high*.95,.05,glow('#ffe9b0'),{cast:false});halo(x,y-.06,high*.95,.3,'#ffd98a',.5)}
  }
  const round=surface(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'#fff');g.addColorStop(.35,'#777');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,w)},{repeat:false})
  const shade=surface(128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'#000000b0');g.addColorStop(.55,'#00000070');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,w)},{repeat:false})
  const beam=surface(128,128,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,0,2,w/2,0,h);g.addColorStop(0,'#fff');g.addColorStop(.4,'#8a8a8a');g.addColorStop(1,'#000');c.save();c.translate(w/2,0);c.scale(.47,1);c.translate(-w/2,0);c.fillStyle=g;c.fillRect(-w,0,w*3,h);c.restore()},{repeat:false})
  const light=(map,color,k)=>new THREE.MeshBasicMaterial({map,color:new THREE.Color(color).multiplyScalar(k),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})
  const halo=(x,y,z,size,color,k)=>B.card(x,y,z-size/2,size,size,light(round,color,k),{order:9})
  Object.assign(B,{halo,
    pool:(x,y,w,d,color='#ffd9a0',k=.3)=>B.flat(x,y,.012,w,d,light(round,color,k),2),
    beam:(x,y,z,w,h,color='#ffdfae',k=.55)=>B.card(x,y,z,w,h,light(beam,color,k),{order:1}),
    shadow:(x,y,z,w,d)=>B.flat(x,y,z+.006,w,d,new THREE.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),3)})
  return B
}

// Pictures of the exhibits
const cache=new Map()
async function picture(url){
  if(!cache.has(url))cache.set(url,(async()=>{
    const img=new Image();img.src=url;await img.decode()
    let canvas=Object.assign(document.createElement('canvas'),{width:img.naturalWidth,height:img.naturalHeight});const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0)
    const {width:W,height:H}=canvas,image=c.getImageData(0,0,W,H),{data}=image;let x0=W,x1=0,y0=H,y1=0
    for(let i=3,q=0;i<data.length;i+=4,q++){if(data[i]<120&&data[i-1]+data[i-2]+data[i-3]<120)data[i]=0;if(data[i]>130){const x=q%W,y=q/W|0;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}}
    c.putImageData(image,0,0)
    const w=x1-x0+1,h=y1-y0+1,k=min(1,520/max(w,h)),cut=Object.assign(document.createElement('canvas'),{width:max(1,w*k|0),height:max(1,h*k|0)}),d=cut.getContext('2d');d.imageSmoothingQuality='high';d.drawImage(canvas,x0,y0,w,h,0,0,cut.width,cut.height)
    const map=new THREE.CanvasTexture(cut);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.premultiplyAlpha=true
    return {map,ratio:w/h}
  })())
  return cache.get(url)
}

/** Furniture that is built rather than taken from a picture: [width for a height of 1, how to build it]. */
const made={
  '@bench':[3.6,(B,x,y,h)=>{const w=h*1.8;B.block(x-w,x+w,y-.13,y+.13,h*.62,h*.95,M('#6d2b2b'));B.block(x-w*.98,x+w*.98,y-.11,y+.11,h*.5,h*.62,darkWood);for(const s of [-.85,.85])B.block(x+s*w-.02,x+s*w+.02,y-.1,y+.1,0,h*.5,brass)}],
  '@globe':[.75,(B,x,y,h)=>{const r=h*.34,z=h*.64;B.turned(x,y,0,[[h*.24,0],[h*.24,h*.04],[h*.05,h*.1],[h*.035,h*.26],[h*.05,h*.48]],wood);round(B,x,y,z,r,M('#f0d8a4',{map:world()}));const ring=B.add(new THREE.Mesh(new THREE.TorusGeometry(r*1.08,h*.016,8,48),brass),x,y,z);ring.rotation.z=.4}],
  '@desk':[1.9,(B,x,y,h)=>{const w=h*.9,z=h*.62;B.block(x-w,x+w,y-.17,y+.17,z-.03,z,wood);for(const s of [-1,1])B.block(x+s*w*.72-w*.22,x+s*w*.72+w*.22,y-.15,y+.15,0,z-.03,darkWood);B.block(x-.12,x+.04,y-.09,y+.05,z,z+.006,paintOf('#f4ead0'));B.block(x+.06,x+.18,y-.06,y+.07,z,z+.03,paintOf('#7c2a22'));B.turned(x-w*.7,y+.06,z,[[.03,0],[.012,.02],[.01,.13]],brass,10);B.turned(x-w*.7,y+.06,z+.13,[[.06,0],[.03,.07]],paintOf('#2f6a4a'),14);B.block(x+w*.45,x+w*.45+.1,y-.02,y+.08,z,z+.07,paintOf('#284a6a'));B.pool(x-w*.5,y,.5,.4,'#ffe2a0',.3)}],
  '@books':[.72,(B,x,y,h)=>{const w=h*.35,d=.1;B.block(x-w,x+w,y+d-.02,y+d,0,h,darkWood);for(const s of [-w,w-.02])B.block(x+s,x+s+.02,y-d,y+d,0,h,wood);const n=Math.round(h/.17);for(let i=0;i<=n;i++){const z=i*(h-.02)/n;B.block(x-w,x+w,y-d,y+d,z,z+.02,wood);if(i===n)break;for(let q=x-w+.025;q<x+w-.04;){const t=luck(.014,.032);if(luck()<.94)B.block(q,q+t-.002,y-d*.7,y+d*.8,z+.02,z+.02+luck(.09,.135),paintOf(pick(['#6e2a20','#23462f','#24405e','#7d5a2c','#4b1f35','#c9b78c','#2c2320','#8c4a22','#3f5a63'])),{cast:false});q+=t}}B.block(x-w-.02,x+w+.02,y-d-.02,y+d,h,h+.03,wood)}],
  '@maptable':[2.2,(B,x,y,h,z0,sheet)=>{const w=h*1.05,z=h*.66;B.block(x-w,x+w,y-.24,y+.24,z-.05,z,wood);for(const a of [-1,1])for(const b of [-1,1])B.block(x+a*w*.9-.02,x+a*w*.9+.02,y+b*.2-.02,y+b*.2+.02,0,z-.05,darkWood);B.flat(x,y,z+.004,w*1.9,.43,new THREE.MeshBasicMaterial({map:sheet||atlas(),color:'#eee'}),1)}],
  '@prism':[1.2,(B,x,y,h,z=0)=>{const g=new THREE.CylinderGeometry(h*.5,h*.5,h*1.4,3);g.rotateZ(PI/2);B.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#dff3ff',transparent:true,opacity:.8})),x,y,z+h*.35);['#ff4a3a','#ffb03a','#fff06a','#5fe07a','#4aa8ff','#8a5cff'].forEach((c,i)=>{const m=B.card(x+h*1.5,y-.02,z+h*.55-i*h*.13,h*2,h*.12,glow(c,.85),{order:4});m.rotation.z=-.12-i*.05})}],
  '@moon':[1,(B,x,y,h,z=0)=>round(B,x,y,z+h/2,h/2,M('#fff',{map:moon()}))],
  // A Greek temple and a stepped pyramid as models on a table
  '@temple':[2.3,(B,x,y,h)=>{const w=h*1.05,d=.34,z=h*.34;B.block(x-w,x+w,y-d,y+d,0,z*.9,darkWood);B.block(x-w*1.03,x+w*1.03,y-d*1.05,y+d*1.05,z*.9,z,wood);for(let i=0;i<3;i++)B.block(x-w*(.92-i*.05),x+w*(.92-i*.05),y-d*(.86-i*.07),y+d*(.86-i*.07),z+i*.02,z+i*.02+.02,stone);const top=z+.06,ch=h*.34;for(let i=0;i<8;i++)for(const s of [-1,1])B.drum(x-w*.72+i*w*1.44/7,y+s*d*.6,top,top+ch,.022,.018,stone,10);for(const s of [-1,1])for(const k of [-.2,.2])B.drum(x+s*w*.72,y+k*d,top,top+ch,.022,.018,stone,10);B.block(x-w*.5,x+w*.5,y-d*.3,y+d*.3,top,top+ch,trim);B.block(x-w*.78,x+w*.78,y-d*.7,y+d*.7,top+ch,top+ch+.05,stone);const g=new THREE.CylinderGeometry(d*.82,d*.82,w*1.6,3);g.rotateZ(PI/2);g.rotateX(PI/2);const r=B.add(new THREE.Mesh(g,paintOf('#b9694a')),x,y,top+ch+.05+.06);r.scale.y=.32;r.rotation.x=0}],
  '@pyramid':[2,(B,x,y,h)=>{const w=h*.95,d=.34,z=h*.3;B.block(x-w,x+w,y-d,y+d,0,z*.9,darkWood);B.block(x-w*1.03,x+w*1.03,y-d*1.05,y+d*1.05,z*.9,z,paintOf('#7a8d4a'));for(let i=0;i<8;i++){const k=1-i*.1;B.block(x-w*.72*k,x+w*.72*k,y-d*.9*k,y+d*.9*k,z+i*h*.065,z+(i+1)*h*.065,M('#cdbb94',{map:limestone}),{grid:.3})}const t=z+8*h*.065;B.block(x-.1,x+.1,y-.05,y+.05,t,t+.11,trim);B.block(x-.03,x+.03,y-.06,y-.05,t,t+.08,black)}]
}
// A ball that looks round in this camera, which draws real ones too long.
const round=(B,x,y,z,r,material)=>{const g=new THREE.Group(),ball=new THREE.Mesh(new THREE.SphereGeometry(r,32,20),material);ball.rotation.set(.3,luck(6),.2);ball.castShadow=ball.receiveShadow=true;g.add(ball);g.scale.set(1,.6,.7);B.add(g,x,y,z)}
let worldMap,atlasMap,moonMap
const world=()=>worldMap,atlas=()=>atlasMap,moon=()=>moonMap||=surface(256,128,(c,w,h)=>{c.fillStyle='#c9c6bd';c.fillRect(0,0,w,h);for(let i=0;i<220;i++){const x=luck(w),y=luck(h),r=luck(1,9);c.fillStyle=luck()<.5?'#00000022':'#ffffff22';c.beginPath();c.arc(x,y,r,0,7);c.fill()}})

/** The rooms of a wing without their roof. */
async function openWing(B,wing,m,find){
  const x0=wing.side<0?-SIDE:AXIS,x1=wing.side<0?-AXIS:SIDE,y0=wing.row*m.RANGE,inner=wing.side<0?x1:x0,outer=wing.side<0?x0:x1
  const list=roomsOf(wing,m)
  for(const [id,a,b,near,deep] of list){
    const r=rooms[id],back=near+deep,W=b-a,wall=new THREE.Color(r.wall)
    const size={parquet:.9,marble:1.5,tile:1,stone:1.5,concrete:1.6,sand:1.5,dark:.9,mosaic:1.2,star:1.1}[r.floor]
    B.block(a,b,near,back,-.1,0,M('#fff',{map:floors[r.floor].map||=floors[r.floor]()}),{grid:size,cast:false})
    // The wall at the back: panels below, silk above, mouldings between
    const face=back-T,cloth=M(wall,{map:r.stars||r.arches||r.floor==='stone'||r.floor==='concrete'?plaster:silk}),low=M(wall.clone().lerp(new THREE.Color('#1d1712'),.42))
    B.block(a,b,face,back+T,0,WALL,cloth,{grid:.5})
    B.block(a,b,face-.02,face,0,.34,low);B.block(a,b,face-.045,face,0,.06,trim);B.block(a,b,face-.04,face,.33,.365,trim);B.block(a,b,face-.03,face,WALL-.13,WALL-.1,gilt);B.block(a,b,face-.07,face,WALL-.07,WALL,cap)
    const panels=Math.round(W/.36);for(let i=0;i<panels;i++){const p=a+(i+.16)*W/panels,q=a+(i+.84)*W/panels;B.block(p,q,face-.03,face-.02,.1,.29,M(wall.clone().lerp(new THREE.Color('#1d1712'),.25)),{cast:false})}
    if(r.stars)for(let i=0;i<150;i++)B.card(luck(a+.1,b-.1),face-.004,luck(.4,1.36),.012,.012,glow(pick(['#fff','#cfe0ff','#ffe6b8']),luck(.5,1)))
    if(r.arches)for(let i=0;i<4;i++){const c=a+(i+.5)*W/4;B.column(c-W/8,face-.06,0,1.3,.035);if(i===0||i===3)B.card(c,face-.008,.46,.3,.82,new THREE.MeshBasicMaterial({map:window2()}))}
    if(r.banners)for(const [k,ink,mark] of [[.1,'#9c2f2a','#e9c25a'],[.9,'#2b4a7c','#e8e2d2']]){const c=a+k*W;B.block(c-.12,c+.12,face-.05,face-.03,.55,1.3,paintOf(ink));B.card(c,face-.056,.82,.13,.2,glow(mark));B.block(c-.15,c+.15,face-.06,face-.03,1.3,1.33,gilt)}
    // Pictures, each under a lamp of its own
    const hung=[...(r.paint||[]).map(f=>[f,'paint']),...(r.photo||[]).map(f=>[f,'photo']),...(r.scrolls||[]).map(f=>[f,'scroll'])]
    const shown=[];for(const [f,kind] of hung){const {map,ratio}=await picture(find(f));shown.push({map,ratio,kind})}
    const free=W-.3,tall=min(.66,(free-shown.length*.16)/shown.reduce((s,p)=>s+p.ratio,0)),used=shown.reduce((s,p)=>s+p.ratio*tall,0),gap=(free-used)/(shown.length||1);let x=a+.15
    for(const {map,ratio,kind} of shown){
      const w=ratio*tall,c=x+gap/2+w/2,z=.9-tall/2;x+=gap+w
      B.beam(c,face-.004,.3,max(w*1.7,.6),1.02)
      if(kind!=='scroll'){const e=kind==='paint'?.045:.02;B.block(c-w/2-e,c+w/2+e,face-.05,face,z-e,z+tall+e,kind==='paint'?gilt:black);if(kind==='paint')B.block(c-w/2-.012,c+w/2+.012,face-.056,face-.05,z-.012,z+tall+.012,darkWood);else B.block(c-w/2-.008,c+w/2+.008,face-.053,face-.05,z-.008,z+tall+.008,cap)}
      B.card(c,face-.058,z,w,tall,new THREE.MeshBasicMaterial({map,transparent:true,color:'#f2ece2'}),{order:2})
      B.block(c-.08,c+.08,face-.13,face-.11,z+tall+.1,z+tall+.12,brass);B.block(c-.006,c+.006,face-.12,face,z+tall+.1,z+tall+.11,brass)
      B.block(c+w/2+.05,c+w/2+.1,face-.01,face,.56,.6,cap)
    }
    if(!shown.length)for(const k of [.25,.75])B.beam(a+k*W,face-.004,.3,.9,1.1)
    // The exhibits
    const rows=r.rows?r.rows.map((list,i)=>[list,back-.42-i*(deep-.9)/(r.rows.length-.35)]):[[r.back,back-.3],[r.front,back-1.02],[r.near||[],back-1.78]]
    for(const [list,y] of rows){
      const ready=[];for(const [file,h,stand] of list){const own=made[file];ready.push({file,h,stand:!stand&&/tables\/|^cities|^everyday/.test(file)?'t':stand,own,sheet:r.sheet&&(await picture(find(r.sheet))).map,...(own?{ratio:own[0]}:await picture(find(file)))})}
      const widths=ready.map(e=>max(e.ratio*e.h,e.stand==='c'?.24:0)),sum=widths.reduce((s,w)=>s+w,0),k=min(r.rows?1.5:1.22,(W-.34)/(sum+.07*ready.length)),gap=(W-.24-sum*k)/(ready.length||1);let x=a+.12
      ready.forEach((e,i)=>{const w=widths[i]*k,c=x+gap/2+w/2;x+=gap+w;exhibit(B,e,c,y+(i%2?-.1:.03),w,e.h*k)})
    }
    for(const [i,[file,h]] of (r.hang||[]).entries()){
      const own=made[file],n=r.hang.length,y=back-(r.rows?r.out:.62),z=r.rows?1.3:1.18
      if(own){own[1](B,a+W*(i+.5)/n,y,h,z);continue}
      const {map,ratio}=await picture(find(file)),w=min(ratio*h,W*(n>1?.94/n:.8)),q=w/ratio,c=n>1||r.rows?a+W*(i+.5)/n:b-.14-w/2
      B.card(c,y,z,w,q,sprite(map),{cast:true,order:5}).customDepthMaterial=cutShadow(map)
      for(const s of [-.3,.3])B.block(c+s*w-.002,c+s*w+.002,y-.002,y+.002,z+q*.7,z+q+.8,black,{cast:false})
    }
    // Light on the floor, a rope before the large pieces, and visitors
    const deepest=near>y0?near+1.35:near
    B.pool(a+W*.5,back-.9,W*1.1,1.9,'#ffcf8f',.38);if(r.rows)for(const k of [.25,.75])B.pool(a+W*k,near+1.6,W*.8,2.4,'#ffcf8f',.3)
    if(near===y0){
      const many=max(1,Math.round(W*(r.rows?1.6:1.1)));for(let i=0;i<many;i++){const px=a+.25+luck(W-.5),py=r.rows?near+pick([.45,1.75,3.1])+luck(.2):near+luck(.2,.5);B.person(px,py,luck(-.6,.6)+(luck()<.7?PI:luck(6)));if(luck()<.4)B.person(px+.17,py+luck(-.05,.08),PI+luck(-.5,.5),luck()<.4?.27:.38)}
    }else if(luck()<.8)B.person(luck(a+.3,b-.3),deepest+luck(.0,.12),PI+luck(-.5,.5))
    if(id==='islam')for(let i=0;i<4;i++){const c=a+W*(i+.5)/4,y=back-.9;B.block(c-.002,c+.002,y-.002,y+.002,1.25,2.2,black,{cast:false});B.turned(c,y,1.05,[[.02,0],[.06,.05],[.05,.1],[.07,.19]],glow('#ffe6a8'),14,{cast:false});B.halo(c,y-.05,1.15,.34,'#ffcc70',.45)}
  }
  // The walls between the rooms with their doors, and those around the wing. They end low at the front, where one looks in.
  const rowsAt=[...new Set(list.map(r=>r[3]))]
  for(const y of rowsAt){
    const row=list.filter(r=>r[3]===y),deep=row[0][4],door=r=>deep>3?[[y+1.3,y+1.85,1.05],[y+3.2,y+3.75,1.05]]:[[y+.95,y+1.5,1.05]]
    row.forEach(([id,a],i)=>{if(!i)return
      const one=M(rooms[row[i-1][0]].wall,{map:silk}),two=M(rooms[id].wall,{map:silk})
      B.wall('y',a-T/2,T/2,y+T,y+deep-T,WALL-.02,one,door());B.wall('y',a+T/2,T/2,y+T,y+deep-T,WALL-.02,two,door())
      B.block(a-T-.02,a+T+.02,y+T,y+deep,WALL-.03,WALL+.03,coping,{grid:.8});B.block(a-T-.02,a+T+.02,y-T,y+T+.03,0,WALL+.03,M('#fff',{map:limestone}),{grid:.9})
      B.block(a-T-.05,a+T+.05,y-T-.03,y+T+.05,WALL-.04,WALL+.05,cap)})
    for(const [x,first] of [[outer,false],[inner,true]]){
      const id=(wing.side<0)===first?row.at(-1)[0]:row[0][0],s=x===x0?1:-1
      B.wall('y',x+s*T/2,T/2,y+T,y+deep-T,WALL-.02,M(rooms[id].wall,{map:silk}),first?door():[])
      B.wall('y',x-s*T/2,T/2,y,y+deep,WALL-.02,M('#fff',{map:limestone}),first?door():[],{grid:.9})
      B.block(x-T-.03,x+T+.03,y-T,y+deep+T,WALL-.03,WALL+.03,coping,{grid:.8})
    }
    B.block(x0-T-.03,x1+T+.03,y+deep-T-.03,y+deep+T+.03,WALL-.03,WALL+.035,coping,{grid:.8})
  }
  // The low wall in front carries the name of the wing on a field in its tone.
  const S=m.SIGN,face=y0-T;B.block(x0-T,x1+T,y0-T,y0+T,0,S,M(wing.tone),{grid:0})
  B.block(x0-T-.03,x1+T+.03,face-.05,y0+T+.02,S-.01,S+.06,coping,{grid:.8});B.block(x0-T-.03,x1+T+.03,face-.06,face,0,.07,M('#fff',{map:limestone}),{grid:.9})
  for(const [p,q,u,v] of [[x0+.05,x1-.05,.11,.128],[x0+.05,x1-.05,S-.07,S-.052],[x0+.05,x0+.068,.11,S-.052],[x1-.068,x1-.05,.11,S-.052]])B.block(p,q,face-.012,face,u,v,gilt)
  for(const x of [x0,x1])B.block(x-T-.05,x+T+.05,face-.05,y0+T+.05,0,S+.12,M('#fff',{map:limestone}),{grid:.9}),B.turned(x,y0,S+.12,[[.07,0],[.03,.03],[.1,.09],[.11,.13],[.08,.15]],cap,16),B.ball(x,y0,S+.3,.09,green)
}
let glass
/** A window of coloured glass with a round arch. */
const window2=()=>glass||=surface(128,256,(c,w,h)=>{c.beginPath();c.moveTo(6,h);c.lineTo(6,64);c.arc(w/2,64,w/2-6,PI,0);c.lineTo(w-6,h);c.closePath();c.fillStyle='#2b2520';c.fillRect(0,0,w,h);c.clip();for(let i=0;i<8;i++)for(let j=0;j<16;j++){c.fillStyle=i%7===0||j===15||j===8?pick(['#3b6fb0','#c9453a','#e9b84a','#4d9a6a']):pick(['#f8ecc4','#f3dfa4','#fff6da']);c.fillRect(i*16+1,j*16+1,14,14)}c.strokeStyle='#2b2520';c.lineWidth=5;c.strokeRect(w/2-.5,0,1,h);for(const y of [64,128,192])c.strokeRect(0,y,w,1)},{repeat:false})
const sprite=map=>new THREE.MeshBasicMaterial({map,transparent:true,premultipliedAlpha:true,alphaTest:.05,side:THREE.DoubleSide,color:'#f6f1e8'})
const cutShadow=map=>new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.5})
const glassy=new THREE.MeshBasicMaterial({color:'#dff1ff',transparent:true,opacity:.05,depthWrite:false}),shine=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.16,depthWrite:false})
function exhibit(B,{map,own,stand,sheet},x,y,w,h){
  let z=0
  if(stand==='p'){const s=min(.3,max(.17,w*.62)),t=.24;z=t;B.block(x-s/2-.02,x+s/2+.02,y-s*.4-.02,y+s*.4+.02,0,.04,stone);B.block(x-s/2,x+s/2,y-s*.4,y+s*.4,.04,t-.03,stone);B.block(x-s/2-.02,x+s/2+.02,y-s*.4-.02,y+s*.4+.02,t-.03,t,cap);B.block(x-.04,x+.04,y-s*.4-.006,y-s*.4,t*.45,t*.6,brass)}
  if(stand==='f'){const s=w*1.04;z=.07;B.block(x-s/2-.03,x+s/2+.03,y-.2,y+.2,0,.035,trim);B.block(x-s/2,x+s/2,y-.17,y+.17,.035,z,stone);B.block(x-.05,x+.05,y-.215,y-.2,.005,.03,brass)}
  if(stand==='c'){const s=w+.1,d=.13,t=.27,top=t+h+.035;z=t+.012
    B.block(x-s/2,x+s/2,y-d,y+d,0,t-.02,darkWood);B.block(x-s/2-.015,x+s/2+.015,y-d-.015,y+d+.015,t-.02,t,brass);B.block(x-s/2+.01,x+s/2-.01,y-d+.01,y+d-.01,t,t+.01,M('#7d2f36'),{cast:false})
    for(const a of [-1,1])for(const b of [-1,1])B.block(x+a*(s/2-.005)-.005,x+a*(s/2-.005)+.005,y+b*(d-.005)-.005,y+b*(d-.005)+.005,t,top,brass,{cast:false})
    B.block(x-s/2,x+s/2,y-d,y+d,top,top+.014,brass,{cast:false}).material=glassy;for(const b of [-d,d-.008])B.block(x-s/2,x+s/2,y+b,y+b+.008,top,top+.012,brass,{cast:false});for(const a of [-s/2,s/2-.008])B.block(x+a,x+a+.008,y-d,y+d,top,top+.012,brass,{cast:false})
    B.card(x,y-d-.001,t,s,top-t,glassy,{order:6});const g=B.card(x-s*.18,y-d-.002,t+.01,s*.1,(top-t)*.92,shine,{order:7});g.rotation.z=-.1
    B.halo(x,y-.02,t+h*.55,max(w,h)*1.6,'#ffe6bb',.1)}
  // Models that are tables of their own get a cupboard to stand on.
  if(stand==='t'){z=.17;B.block(x-w*.46,x+w*.46,y,y+.4,0,z,wood);B.block(x-w*.47,x+w*.47,y-.012,y+.4,0,.03,darkWood);for(const k of [-.44,-.15,.15,.44])B.block(x+k*w-.008,x+k*w+.008,y-.01,y,.03,z,darkWood)}
  if(own){own[1](B,x,y,h,z,sheet);return}
  // What is seen a little from above stands with its lowest edge near the front of its step.
  if(stand==='f')y-=.13;if(stand==='p')y-=.05
  const deep=min(.5,w*.5);if(stand!=='t')B.shadow(x,y+deep*.34,z,w*1.1,deep)
  const mesh=B.card(x,y,z,w,h,sprite(map),{cast:true,order:4});mesh.customDepthMaterial=cutShadow(map)
}

/** The hall from the entrance to the back with its round room, and the garden. */
async function hall(B,m,find,open){
  const {DEEP,middle}=m
  B.block(-AXIS,AXIS,0,DEEP,-.1,.002,M('#fff',{map:floors.marble.map||=floors.marble()}),{grid:1.35,cast:false})
  B.block(-.36,.36,.1,DEEP-.5,.002,.012,red);for(const s of [-.36,.33])B.block(s,s+.03,.1,DEEP-.5,.012,.016,gilt)
  // The star in the floor of the round room, and a ring of columns that carried the dome
  const star=surface(512,512,(c,w)=>{c.translate(w/2,w/2);const ring=(r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(0,0,r,0,7);c.fill()};ring(255,'#7d2b28');ring(243,'#d8b25c');ring(236,'#f1e8d6');for(const [n,r,ink] of [[16,222,'#b9a07a'],[8,222,'#2f5568']])for(let i=0;i<n;i++)for(const s of [0,1]){c.save();c.rotate(i*2*PI/n);c.fillStyle=s?ink:css(mix(ink,'#fff',.45));c.beginPath();c.moveTo(0,0);c.lineTo((s?1:-1)*(n===8?44:26),-90);c.lineTo(0,-r);c.fill();c.restore()}ring(70,'#d8b25c');ring(64,'#7d2b28');ring(50,'#f1e8d6')},{repeat:false})
  const disc=B.add(new THREE.Mesh(new THREE.CircleGeometry(1.26,64),new THREE.MeshLambertMaterial({map:star})),0,middle,.02,{cast:false});disc.rotation.x=-PI/2
  for(let i=0;i<12;i++){const a=(i+.5)*PI/6;if(sin(a)>-.8)B.column(1.16*cos(a),middle+1.16*sin(a),0,1.34,.062)}
  for(const [r,z0,z1,mat] of [[1.24,1.34,1.44,stone],[1.29,1.44,1.5,cap]]){const shape=new THREE.Shape();shape.absarc(0,0,r,-.3,PI+.3,false);shape.absarc(0,0,1.07,PI+.3,-.3,true);const g=new THREE.ExtrudeGeometry(shape,{depth:z1-z0,bevelEnabled:false,curveSegments:48});g.rotateX(-PI/2);B.add(new THREE.Mesh(g,mat),0,middle,z0)}
  B.pool(0,middle,3.2,3.2,'#ffe3b0',.4)
  const put=async(file,h,x,y,stand='p')=>{const p=await picture(find(file));exhibit(B,{...p,stand},x,y,p.ratio*h,h)}
  B.turned(0,middle,0,[[.34,0],[.34,.08],[.27,.1],[.27,.34],[.32,.38]],stone,32);B.drum(0,middle,.38,.39,.32,.32,cap,32)
  {const p=await picture(find('art/cut/ancient-winged-victory-of-samothrace')),h=1.05;B.card(0,middle,.38,p.ratio*h,h,sprite(p.map),{cast:true,order:4}).customDepthMaterial=cutShadow(p.map)}
  // Statues, benches and laurels along the walls
  const along=['ancient-kritios-boy','lysippos-apoxyomenos-the-scraper','polykleitos-doryphoros-the-spear-bearer','ancient-peplos-kore','praxiteles-hermes-and-the-infant-dionysus','lysippos-farnese-hercules','thorvaldsen-jason-with-the-golden-fleece','donatello-david']
  let k=0;const courts=[0,1].map(i=>i*m.RANGE+2*ROW+m.COURT/2)
  for(const y of [1.05,2.45,3.95,...courts,m.RANGE+.6,2*m.RANGE+.9,2*m.RANGE+2.5,2*m.RANGE+4.1])for(const s of [-1,1]){
    if(Math.abs(y-middle)<1.5)continue
    const x=s*(AXIS-.3);if(k%3===2)B.turned(x,y,0,[[.1,0],[.13,.2],[.14,.22]],M('#a9532f'),18),B.ball(x,y,.42,.19,green),B.drum(x,y,.2,.3,.015,.015,wood,6);else await put('art/cut/'+along[k%along.length],.78,x,y);k++}
  for(const y of courts)B.pool(0,y,2.6,1.6,'#ffe3b0',.25)
  // The back wall with a window over the whole height
  B.wall('x',DEEP,T,-AXIS,AXIS,WALL+.3,M('#e4d8bf',{map:plaster}));B.block(-AXIS-.1,AXIS+.1,DEEP-T-.06,DEEP+T+.04,WALL+.28,WALL+.36,cap);B.card(0,DEEP-T-.01,.25,1.1,1.35,new THREE.MeshBasicMaterial({map:window2()}));B.halo(0,DEEP-.3,.9,1.8,'#ffe0a0',.2)
  for(const s of [-.7,.7])B.column(s,DEEP-.14,0,1.5,.05)
  for(const i of [0,1]){// Walls beside the courts
    const a=i*m.RANGE+2*ROW,b=a+m.COURT;for(const s of [-1,1]){B.wall('y',s*AXIS,T,a+T,b-T,WALL-.02,M('#fff',{map:limestone}),[[a+m.COURT/2-.32,a+m.COURT/2+.32,1.15]],{grid:.9});B.block(s*AXIS-T-.03,s*AXIS+T+.03,a,b,WALL-.03,WALL+.03,coping,{grid:.8})}}
  for(let i=0;i<20;i++){const y=luck(.4,DEEP-.6),x=luck(-.8,.8);if(hypot(x,y-middle)<.75)continue;B.person(x,y,luck(2*PI));if(luck()<.4)B.person(x+.18,y+.06,luck(2*PI),.38)}
  gate(B,1.12,.07)
}
/** Steps, columns and gable of the entrance. */
function gate(B,high,r,half=1.75,fine=true){
  for(let i=0;i<5;i++)B.block(-half-.25-(4-i)*.09,half+.25+(4-i)*.09,-.78-(4-i)*.11,.06,i*.035-.01,(i+1)*.035,cap)
  const z=.175,y=-.55;for(let i=0;i<6;i++)B.column(-half+.1+i*(2*half-.2)/5,y,z,high,r)
  for(const s of [-1,1])B.column(s*(half-.1),-.12,z,high,r)
  const t=z+high;B.block(-half-.08,half+.08,y-.14,.05,t,t+.1,stone);B.block(-half-.1,half+.1,y-.16,.05,t+.1,t+.2,M('#e7dcc4'));B.block(-half-.17,half+.17,y-.23,.05,t+.2,t+.25,cap)
  for(let i=0;i<22;i++)B.block(-half-.02+i*(2*half)/21.5,-half+.03+i*(2*half)/21.5,y-.175,y-.16,t+.115,t+.185,stone,{cast:false})
  const rise=.62,wide=half+.17,tri=(w,h)=>new THREE.Shape([new THREE.Vector2(-w,0),new THREE.Vector2(w,0),new THREE.Vector2(0,h)])
  const body=(w,h,d,mat,at,up)=>{const g=new THREE.ExtrudeGeometry(tri(w,h),{depth:d,bevelEnabled:false});B.add(new THREE.Mesh(g,mat),0,at+d,t+.25+up)}
  body(wide-.12,rise-.05,.58,M('#d9ccb0'),y-.1,0)
  // The edges of the gable, its figures and the roof behind it
  const edge=hypot(wide,rise),turn=Math.atan2(rise,wide);for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(edge,.06,.84),cap);m.rotation.z=-s*turn;B.add(m,s*wide/2,y+.2,t+.25+rise/2+.02)}
  for(let i=-4;i<=4;i++){const h=(rise-.16)*(1-Math.abs(i)/5.4)*.92,x=i*wide*.16;B.turned(x,y-.13,t+.27,[[h*.17,0],[h*.12,h*.3],[h*.16,h*.62],[h*.05,h*.74]],cap,10);B.ball(x,y-.13,t+.27+h*.85,h*.12,cap)}
  for(const [x,up] of [[-wide,.05],[wide,.05],[0,rise]]){B.turned(x,y-.1,t+.25+up,[[.06,0],[.03,.05],[.07,.12],[.02,.2],[0,.26]],gilt,12)}
}
function garden(B,m,open){
  const {DEEP,front,RANGE,COURT}=m,w=SIDE+m.beside+2.5,far=DEEP+16
  B.block(-w-4,w+4,-front-3,far,-.14,-.02,M('#fff',{map:lawn}),{grid:2.6,cast:false})
  const path=(x0,x1,y0,y1)=>{B.block(x0,x1,y0,y1,-.02,-.008,M('#fff',{map:gravel}),{grid:1.2,cast:false})}
  path(-.95,.95,-front-3,-.3);path(-SIDE-.1,SIDE+.1,-.95,-.55);for(const s of [-1,1])path(s>0?SIDE+.35:-SIDE-.75,s>0?SIDE+.75:-SIDE-.35,-1,DEEP+.6)
  for(const i of [0,1])for(const s of [-1,1]){const a=i*RANGE+2*ROW,b=a+COURT,c=(a+b)/2;path(s<0?-SIDE-.4:AXIS,s<0?-AXIS:SIDE+.4,c-.17,c+.17)
    for(let k=0;k<5;k++){const x=s*(AXIS+1+k*1.68);B.hedge(x-.55,x+.55,c+.3,c+.4,.14);if(open){B.hedge(x-.55,x+.55,c-.42,c-.32,.14);B.turned(x+.84,c-.36,0,[[.07,0],[.1,.14],[.11,.16]],M('#a9532f'),14);B.ball(x+.84,c-.36,.27,.12,green)}for(let q=0;q<26;q++)B.ball(x+luck(-.5,.5),c+luck(.44,.55),luck(.03,.07),.024,paintOf(pick(['#e6574a','#f2c14b','#f4efe6','#c65a9a','#e98a3f'])),{cast:false})}}
  // Lawns with clipped edges, flowers, fountains, lamps and trees in front of the house
  for(const s of [-1,1]){
    const x0=s*1.25,x1=s*(SIDE+.1),a=min(x0,x1),b=max(x0,x1),y0=-front+.35,y1=-1.15
    B.hedge(a,b,y1-.08,y1,.13);B.hedge(a,b,y0,y0+.08,.13);B.hedge(a,a+.08,y0,y1,.13);B.hedge(b-.08,b,y0,y1,.13)
    const c=s*5.2,cy=(y0+y1)/2;path(c-1.05,c+1.05,cy-.5,cy+.5)
    B.turned(c,cy,-.01,[[.62,0],[.62,.13],[.56,.15],[.55,.07],[0,.07]],stone,40);B.drum(c,cy,.06,.1,.55,.55,M('#3d7f96'),40);B.turned(c,cy,.06,[[.1,0],[.05,.1],[.05,.24],[.24,.32],[.24,.35],[0,.33]],stone,28);B.turned(c,cy,.39,[[.04,0],[.03,.12],[.12,.17],[0,.17]],stone,20)
    for(let i=0;i<300;i++){const t=luck(2*PI),q=luck(),r=.05+.4*q;B.ball(c+r*cos(t),cy+r*sin(t)*.9,max(.1,.72-.95*q*q+.1*q),.007,glow('#eaf8ff',.75),{cast:false})}
    for(const k of [-1,1])for(let i=0;i<70;i++)B.ball(c+k*luck(1.25,2.6),cy+luck(-.22,.22),luck(.03,.09),.026,paintOf(pick(k*s>0?['#e6574a','#f2c14b','#f4efe6']:['#c65a9a','#f4efe6','#8a6ac0'])),{cast:false})
    for(const x of [1.12,3.4,7,9.6])B.lamp(s*x,-1.06)
    for(const x of [2.15,8.5])B.tree(s*x,cy+.05,1.15)
    for(const x of [1.75])B.tree(s*(x+1.35),cy-.1,1,'tall')
    for(let i=0;i<5;i++)B.person(s*luck(1.3,9),luck(-.9,-.6),luck(6))
  }
  for(let i=0;i<9;i++)B.person(luck(-.75,.75),luck(-front+.1,-1.25),luck()<.6?PI+luck(-.3,.3):luck(-.3,.3))
  for(const s of [-1,1])for(let i=0;i<12;i++)B.tree(s*(SIDE+1.35+luck(.5)),.6+i*(DEEP+1)/11,luck(1.1,1.6),i%3===1?'tall':'round')
  for(let i=0;i<21;i++)B.tree(-SIDE-2+i*(2*SIDE+4)/20,DEEP+1.05+luck(.5),luck(1.15,1.7),i%4===1?'tall':'round')
}
/** A wing under its roof, with windows that are lit. */
function closedWing(B,wing,m){
  const x0=wing.side<0?-SIDE:AXIS,x1=wing.side<0?-AXIS:SIDE,y0=wing.row*m.RANGE,y1=y0+2*ROW,z=1.75,mid=y0+ROW,top=3.1,wall=M('#fff',{map:limestone})
  B.block(x0,x1,y0,y1,0,z,wall,{grid:.9});B.block(x0-.05,x1+.05,y0-.05,y1,0,.3,M('#d8ccb2',{map:limestone}),{grid:.9})
  const n=9,warm=surface(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffd98c');g.addColorStop(1,'#fff3cf');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#5a4630';for(const x of [0,20,41,60])c.fillRect(x,0,4,h);for(const y of [0,40,82,124])c.fillRect(0,y,w,4)},{repeat:false}),pane=new THREE.MeshBasicMaterial({map:warm})
  for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n,w=.2;B.card(x,y0-.012,.48,w*2,.72,pane);B.card(x,y0-.011,1.02,w*2,.18,pane);B.block(x-w-.05,x-w,y0-.05,y0,.45,1.22,cap);B.block(x+w,x+w+.05,y0-.05,y0,.45,1.22,cap);B.block(x-w-.09,x+w+.09,y0-.08,y0,.41,.46,cap)
    const g=new THREE.CylinderGeometry(w+.1,w+.1,.07,24,1,false,-PI/2,PI);g.rotateX(PI/2);B.block(x-w-.1,x+w+.1,y0-.08,y0,1.22,1.28,cap);const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w-.1,0),new THREE.Vector2(w+.1,0),new THREE.Vector2(0,.14)]),{depth:.07,bevelEnabled:false}),cap);B.add(gable,x,y0,1.28)
    B.halo(x,y0-.1,.85,.9,'#ffc46a',.2)
    if(i)B.block(x-(x1-x0)/n/2-.045,x-(x1-x0)/n/2+.045,y0-.05,y0,.3,z-.14,cap)}
  for(const x of [x0+.07,x1-.07])B.block(x-.1,x+.1,y0-.06,y0,.3,z-.14,cap)
  B.block(x0-.08,x1+.08,y0-.08,y1+.05,z-.14,z-.06,cap);B.block(x0-.17,x1+.17,y0-.17,y1+.1,z-.06,z+.02,cap)
  // Balustrade
  B.block(x0-.1,x1+.1,y0-.12,y0-.02,z+.16,z+.2,cap);for(let i=0;i<=54;i++){const x=x0-.05+i*(x1-x0+.1)/54;B.turned(x,y0-.07,z+.02,[[.02,0],[.03,.05],[.014,.1],[.022,.14]],cap,8,{cast:false})}for(let i=0;i<=6;i++){const x=x0+i*(x1-x0)/6;B.block(x-.06,x+.06,y0-.14,y0,z+.02,z+.24,cap)}
  // The roof in the tone of the wing, and its long skylight
  const a=x0-.05,b=x1+.05,c=y0+.05,d=y1,in0=x0+1.5,in1=x1-1.5,tone=M(wing.tone,{map:slates,side:THREE.DoubleSide}),side=(pts,uv)=>{const g=new THREE.BufferGeometry(),p=[];for(const i of pts.length===4?[0,1,2,0,2,3]:[0,1,2])p.push(...pts[i]);g.setAttribute('position',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?p[i+1]:i%3===2?-p[i-1]:v),3));const q=[];for(let i=0;i<p.length;i+=3)q.push(uv(p[i],p[i+1],p[i+2])[0]/1.3,uv(p[i],p[i+1],p[i+2])[1]/1.3);g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.computeVertexNormals();B.add(new THREE.Mesh(g,tone),0,0,0)}
  const z0=z+.03;side([[a,c,z0],[b,c,z0],[in1,mid,top],[in0,mid,top]],(x,y,z)=>[x,hypot(y-c,z-z0)]);side([[b,d,z0],[a,d,z0],[in0,mid,top],[in1,mid,top]],(x,y,z)=>[x,hypot(y-d,z-z0)]);side([[a,d,z0],[a,c,z0],[in0,mid,top]],(x,y,z)=>[y,hypot(x-a,z-z0)]);side([[b,c,z0],[b,d,z0],[in1,mid,top]],(x,y,z)=>[y,hypot(x-b,z-z0)])
  const seam=M(wing.tone).clone();seam.color.lerp(new THREE.Color('#fff'),.25);const bar=(p,q,w,mat)=>{const A=new THREE.Vector3(p[0],p[2],-p[1]),Z=new THREE.Vector3(q[0],q[2],-q[1]),t=new THREE.Mesh(new THREE.CylinderGeometry(w,w,A.distanceTo(Z),6),mat);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),Z.clone().sub(A).normalize());t.position.copy(A).lerp(Z,.5);t.castShadow=t.receiveShadow=true;B.add(t,t.position.x,-t.position.z,t.position.y)}
  for(const [p,q] of [[[a,c,z0],[in0,mid,top]],[[b,c,z0],[in1,mid,top]]])bar(p,q,.05,cap)
  for(let i=1;i<24;i++){const x=a+i*(b-a)/24,k=min(1,(x-a)/1.55,(b-x)/1.55);bar([x,c,z0],[x,c+(mid-c)*k,z0+(top-z0)*k],.014,seam)}
  for(let i=0;i<5;i++){const x=x0+(i+1)*(x1-x0)/6,h=.34,y=y0+.42,base=z0+.15;B.block(x-.2,x+.2,y,y+.9,base-.1,base+h,wall,{grid:.9});B.card(x,y-.01,base+.02,.24,h-.04,pane);B.halo(x,y-.05,base+h/2,.6,'#ffc46a',.2);const g=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.27,0),new THREE.Vector2(.27,0),new THREE.Vector2(0,.19)]),{depth:1,bevelEnabled:false}),cap);B.add(g,x,y+.93,base+h)}
  const L0=in0+.1,L1=in1-.1;B.block(L0,L1,mid-.75,mid+.5,2.55,3.05,cap);const g=surface(512,64,(c,w,h)=>{for(let i=0;i<24;i++){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,css(mix('#b9cdd0','#ffe7b0',luck(.3,.8))));g.addColorStop(1,css(mix('#ffcf7a','#fff0c8',luck())));c.fillStyle=g;c.fillRect(i*w/24,0,w/24+1,h)}c.fillStyle='#8a7350';for(let i=0;i<=24;i++)c.fillRect(i*w/24-1,0,3,h);c.fillRect(0,h/2,w,2)},{repeat:false}),lit=new THREE.MeshBasicMaterial({map:g});B.card((L0+L1)/2,mid-.76,2.68,L1-L0-.1,.33,lit);const roof=new THREE.Mesh(new THREE.PlaneGeometry(L1-L0,.9),lit);roof.rotation.x=-PI/2+.62;B.add(roof,(L0+L1)/2,mid-.42,3.28,{cast:true});B.halo((L0+L1)/2,mid-.9,3,L1-L0,'#ffd27a',.14)
  for(const x of [in0-.1,in1+.1])B.block(x-.1,x+.1,mid+.3,mid+.5,2.5,3.5,wall,{grid:.9}),B.block(x-.13,x+.13,mid+.27,mid+.53,3.5,3.56,cap)
}
function closedHall(B,m){
  const {DEEP,middle}=m,wall=M('#fff',{map:limestone})
  B.block(-AXIS,AXIS,0,DEEP,0,1.95,wall,{grid:.9});B.block(-AXIS-.1,AXIS+.1,-.05,DEEP,1.95,2.03,cap)
  const g=surface(64,512,(c,w,h)=>{for(let i=0;i<40;i++)for(let k=0;k<3;k++){c.fillStyle=css(mix('#f6cf86','#fff3cf',luck()));c.fillRect(k*21,i*h/40,22,h/40+1)}c.fillStyle='#8f7a58';for(let i=0;i<=40;i++)c.fillRect(0,i*h/40-1,w,3);for(const x of [0,20,41,61])c.fillRect(x,0,3,h)},{repeat:false}),lit=new THREE.MeshBasicMaterial({map:g})
  for(const s of [-1,1]){const r=new THREE.Mesh(new THREE.PlaneGeometry(1.15,DEEP-1.2),lit);r.rotation.set(-PI/2,0,0);r.rotation.y=s*.45;B.add(r,s*.5,DEEP/2+.3,2.3)}
  // Drum and dome with ribs, lantern and gilded ball
  B.drum(0,middle,1.9,2.25,1.75,1.7,cap,48);B.drum(0,middle,2.25,3,1.42,1.42,wall,48);const warm=glow('#ffdf9a')
  for(let i=0;i<20;i++){const a=i*PI/10;B.column(1.56*cos(a),middle+1.56*sin(a),2.25,.74,.05);const b=a+PI/20;const w=B.block(-.09,.09,-.02,.02,2.38,2.86,warm,{cast:false});w.position.set(1.43*cos(b),2.62,-(middle+1.43*sin(b)));w.rotation.y=b+PI/2}
  B.drum(0,middle,2.99,3.1,1.68,1.68,cap,48);B.drum(0,middle,3.1,3.2,1.5,1.5,cap,48)
  const dome=[],copper=M('#6fa79d');for(let i=0;i<=24;i++){const a=i/24*PI/2;dome.push([1.42*cos(a)+.0001,3.2+1.3*sin(a)])}B.turned(0,middle,0,dome,copper,64)
  for(let i=0;i<20;i++){const a=i*PI/10,curve=new THREE.CatmullRomCurve3(dome.slice(0,23).map(([r,h])=>new THREE.Vector3(r*1.005*cos(a),h+.005,-r*1.005*sin(a))));const t=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.028,6),M('#8cc0b4'));B.add(t,0,middle,0)}
  B.drum(0,middle,4.45,4.55,.34,.34,cap,24);for(let i=0;i<8;i++)B.drum(.22*cos(i*PI/4),middle+.22*sin(i*PI/4),4.55,4.85,.025,.025,cap,8);B.drum(0,middle,4.55,4.85,.15,.15,warm,16);B.turned(0,middle,4.85,[[.3,0],[.3,.04],[.2,.14],[.04,.24],[.02,.34]],copper,24);B.ball(0,middle,5.25,.08,gilt)
  gate(B,1.5,.1,1.75)
  B.block(-1.35,1.35,-.04,0,.17,1.6,M('#ead9b6'));for(const x of [-.9,0,.9])B.card(x,-.05,.17,.42,1,glow('#ffe2a2')),B.halo(x,-.2,.8,1.3,'#ffcf80',.3)
}

/** The picture of a view, width pixels wide, as an address. find: the address of a picture by its name in rooms.js. */
export async function paint(name,{width,passes=96,find,only,wing}){
  seed=7
  const m=measures(name),open=name==='wide'||name==='tall',[bx,by,bw,bh]=wing?wingBox(wings.find(w=>w.id===wing),m):[0,0,m.width,m.height],height=Math.round(width*bh/bw),scene=new THREE.Scene(),B=builder(scene)
  const load=async url=>{const t=await new THREE.TextureLoader().loadAsync(url);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
  worldMap||=await load(find('@world'));atlasMap||=await load(find('@atlas'))
  garden(B,m,open)
  if(open)await hall(B,m,find);else closedHall(B,m)
  for(const wing of wings)open?(!only||only.includes(wing.id))&&await openWing(B,wing,m,find):closedWing(B,wing,m)

  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});renderer.setSize(width,height,false);renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap
  const camera=new THREE.PerspectiveCamera();camera.position.set(0,m.high,m.far);camera.updateMatrixWorld()
  const near=20,unit=2*m.right/m.width,lens=(dx,dy)=>{const p=unit*bw/width,x=bx*unit-m.right+dx*p,y=m.top-by*unit+dy*p;camera.projectionMatrix.makePerspective(x*near,(x+bw*unit)*near,y*near,(y-bh*unit)*near,near,260);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
  const light=new THREE.DirectionalLight();light.castShadow=true;light.shadow.mapSize.set(4096,4096);light.shadow.bias=-.0006;light.shadow.normalBias=.012;Object.assign(light.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});scene.add(light,light.target);light.target.position.set(0,0,-m.DEEP/2)
  const type=THREE.FloatType,one=new THREE.WebGLRenderTarget(width,height,{type:THREE.HalfFloatType}),sum=new THREE.WebGLRenderTarget(width,height,{type,depthBuffer:false})
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.Scene(),eye=new THREE.OrthographicCamera(-1,1,1,-1,0,1);flat.add(quad);quad.frustumCulled=false
  const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const gather=new THREE.ShaderMaterial({uniforms:{t:{value:one.texture}},vertexShader,fragmentShader:`varying vec2 v;uniform sampler2D t;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(min(c.rgb,vec3(4.)),clamp(c.a,0.,1.));}`,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,depthTest:false,depthWrite:false})
  const fade=wing?[1e-6,1e-6]:open?[.05,.035]:[.13,.1]
  const show=new THREE.ShaderMaterial({uniforms:{t:{value:sum.texture},n:{value:passes},f:{value:new THREE.Vector2(...fade)}},vertexShader,transparent:true,blending:THREE.NoBlending,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform float n;uniform vec2 f;
    void main(){vec3 c=texture2D(t,v).rgb/n;c*=1.04;c=c/(1.+max(c-.72,0.)*.9);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.08);c=pow(max(c,0.),vec3(.4545));
    vec2 e=smoothstep(vec2(0.),f,min(v,1.-v));float a=e.x*e.y;gl_FragColor=vec4(c*a,a);}`})
  const radical=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r}
  renderer.autoClear=true;renderer.setRenderTarget(sum);renderer.clear()
  const gl=renderer.getContext()
  for(let i=0;i<passes;i++){
    lens(radical(i+1,2)-.5,radical(i+1,3)-.5)
    let d,sun=i%3===0
    if(sun){const a=radical(i,5),b=radical(i,7);d=new THREE.Vector3(-.66+(a-.5)*.16,open?1:.72,.74+(b-.5)*.16)}
    else{const a=radical(i,5)*2*PI,u=radical(i,7)*.94+.03,r=Math.sqrt(u);d=new THREE.Vector3(r*cos(a),Math.sqrt(1-u),r*sin(a))}
    // Evening: a warm low sun, a sky that is a little blue
    light.color.set(sun?'#ffdcae':'#dfe6ff');light.intensity=sun?3*(open?1.6:1.95):1.5*(open?2.35:2.1)
    light.position.copy(d.normalize().multiplyScalar(45)).add(light.target.position)
    renderer.setRenderTarget(one);renderer.render(scene,camera)
    quad.material=gather;renderer.autoClear=false;renderer.setRenderTarget(sum);renderer.render(flat,eye);renderer.autoClear=true
    if(i%4===3){gl.finish();await new Promise(done=>setTimeout(done))}
  }
  quad.material=show;renderer.setRenderTarget(null);renderer.render(flat,eye)
  const url=renderer.domElement.toDataURL('image/png');renderer.dispose();renderer.forceContextLoss()
  return url
}
