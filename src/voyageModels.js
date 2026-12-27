import * as T from 'three'
import {vessels} from './ships.js'
import {edges} from './shipArt.js'
import {modelKit,mix,smooth,tint,PAINT,SIDE,DECK,WINDOWS,CLOTH,WOOD,METAL,REED} from './modelKit.js'
import {victoryModel} from './victoryModel.js'
import {range,hemp} from './shipParts.js'
import {partsOf,person,wales,clinker,bulwark,breaks,ports,stern,beak,shrouds,mast as mastOf,sailRopes,edgeRopes,deckWork,steeringOar,oars as oarsAlong} from './sailModels.js'

// Models of the ships of the expeditions for the ships register. They are built from what the drawings in src/ships.js
// say (hull, bands, ports, masts, sails, funnels, flags), so a new vessel there gets its model by itself. `sizes` holds
// length and beam of the hull in metres; without a line here a vessel gets the usual size of its form.
export const sizes={
  egyptian:[22,5.4],trader:[19,6.2],corbita:[27,8],liburnian:[30,5],phoenician:[26,4.4],trireme:[36,4.6],sewn:[22,6.4],dhow:[23,6.6],embassy:[30,8.5],redseal:[36,8.6],bezaisen:[22,7],junk:[32,8.6],treasure:[70,17],longship:[27,4.9],knarr:[16,4.8],rusboat:[18,3.4],
  round:[26,8.4],caravel:[21,6.4],roundcaravel:[23,7],santamaria:[21,7],nina:[18,5.6],carrack:[27,8.6],nau:[35,11],saogabriel:[26,8.4],matthew:[20,6.1],victoria:[21,6.9],dauphine:[24.5,7],englishcarrack:[27,7.8],galleon:[36,10.4],goldenhind:[24,6.4],bautista:[35,11],gabriel:[14,4],
  halvemaen:[21.3,5.3],vasa:[47.7,11.7],dutchship:[28,7],indiaman:[45,10.5],englishship:[27,7],koch:[19,6],strug:[18,4.6],frederik:[36,11],lineship:[43.9,12.2],packet:[24.4,6.7],endeavour:[32.3,8.9],resolution:[33.7,10.8],frenchship:[41,8.9],etoile:[34,8.8],corvette:[38,9.7],spanishship:[33.3,8.8],bounty:[27.7,7.4],
  investigator:[30.6,8.7],discoverer:[30.2,8.6],ship:[36,9.5],oldship:[32,8.8],russianship:[37,9.6],rurik:[24,6.7],brig:[23,6.9],hecla:[32,8.8],victory:[26,6.2],beagle:[27.5,7.5],vincennes:[38.7,10.6],erebus:[32,8.8],erebus1845:[32,8.8],investigator1850:[36,8.6],whaler:[33,8.5],novara:[51,14.3],tegetthoff:[38.3,7.3],
  challenger:[61,12.3],alert:[48.8,9.8],vega:[43.4,8.4],jeannette:[43.3,7.6],proteus:[57,9],fram:[39,11],framdrift:[39,11],belgica:[35.9,7.6],southerncross:[44.5,9.3],zarya:[43,8.4],discovery:[52.4,10.3],gauss:[46,11],antarctic:[42,8.6],argentine:[46.4,7.6],scotia:[42.7,8.8],francais:[32,7.5],pourquoipas:[40,9.2],
  nimrod:[41.6,8.2],kainan:[30.5,7.8],deutschland:[48.5,9],karluk:[39.3,7],endurance:[43.9,7.6],aurora:[50.3,9.3],maud:[36.5,12.3],gjoa:[21.3,6.1],spray:[11.2,4.3],stroch:[31.8,7.6],schooner:[24,6.4],gypsymoth:[16.5,3.2],suhaili:[9.8,3.4],mazurek:[9.5,2.7],brendan:[11,2.4],
  steamer:[75,10],sailsteamer:[60,8.6],paddler:[45,6.6],nilesteamer:[35,6],dahabeah:[25,4.6],liner:[141,17],icebreaker:[49.7,11],bowring:[64.8,11.2],polarstern:[117.9,25],nautilus:[97.5,8.5],trieste:[18.1,3.5],kontiki:[13.7,5.5],ra:[12,5],tigris:[18,6],hokulea:[19,5.3],heretique:[4.6,1.9],
  birch:[7.5,1.3],dugout:[9,1.1],rowboat:[7,1.9],whaleboat:[8.7,1.9],launch:[7,2.1],caird:[6.9,2.1],powell:[4.9,1.3],brigantine:[16,4.4],ladyalice:[12.2,1.8],titanic:[269,28.2],carpathia:[165,19.7]
}
const PX=10.24,TOP=56 // the side of a hull is painted on a sheet of 2048 by 1024, in the units of the drawings
const rope=[.05,.037,.025],dark=[.018,.018,.02],pine=tint('#9a6a3c'),oak=tint('#6b452a'),deckWood=tint('#c2a071'),brass=tint('#c79a3a'),iron=[.045,.047,.05]
const byBuild={ // how high the drawn hull stands for its length, how full bow and stern are, width of the stern, how much the sides fall in
  bark:{vh:.5,entry:.3,full:2.3,transom:.62,home:.1},bluff:{vh:.5,entry:.2,full:2.6,transom:.66,home:.1},caravel:{vh:.52,entry:.42,full:2,transom:.6,home:.08},carrack:{vh:.55,entry:.36,full:2.1,transom:.62,home:.2},
  galleon:{vh:.5,entry:.38,full:2,transom:.52,home:.24},round:{vh:.55,entry:.42,full:2,transom:0,home:.02},liner:{vh:.3,entry:.42,full:1.8,transom:0,home:0},small:{vh:.55,entry:.5,full:1.8,transom:.55,home:0},boat:{vh:.72,entry:.5,full:1.9,transom:.35,home:0},
  junk:{vh:.5,entry:.3,full:2.4,transom:.8,home:-.05},dhow:{vh:.5,entry:.5,full:1.9,transom:.5,home:0},steamer:{vh:.4,entry:.34,full:1.8,transom:0,home:0}
}
const sheetOf=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})

/** The painted side of a hull: planks or plates, bands and ports, as in the drawing. */
function sidePaint(spec,{plates,paint}){
  const canvas=sheetOf(2048,1024),c=canvas.getContext('2d'),{edge,colour,bands=[],ports,sheer}=spec,first=edge[0],last=edge.at(-1)
  c.scale(PX,PX);c.translate(0,-TOP)
  c.fillStyle=colour;c.fillRect(0,TOP,200,100)
  const [a,b,d]=sheer||[first[1],Math.max(...edge.map(p=>p[1])),last[1]]
  const strake=(down,width,style)=>{c.beginPath();c.moveTo(first[0]-20,a+down);c.quadraticCurveTo((first[0]+last[0])/2,2*b-(a+d)/2+down,last[0]+20,d+down);c.strokeStyle=style;c.lineWidth=width;c.stroke()}
  let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const step=plates?5:2.3
  // Every plank has its own shade.
  if(!plates)for(let down=-34;down<80;down+=step)strake(down+step/2,step,random()<.5?`rgba(0,0,0,${random()*.13})`:`rgba(255,235,200,${random()*.1})`)
  for(const [down,width,style] of bands)strake(down+width/2,width,style)
  for(let down=-34;down<80;down+=step)strake(down,plates?.12:.17,plates?'#0000004d':'#00000066')
  c.fillStyle=plates?'#0000004d':'#00000066'
  for(let row=0,down=-34;down<80;down+=step,row++)for(let x=first[0]-10+(row*37%23);x<last[0]+10;x+=plates?14:21){
    const u=(x-first[0]+20)/(last[0]-first[0]+40),y=(1-u)**2*a+2*u*(1-u)*(2*b-(a+d)/2)+u*u*d+down;c.fillRect(x,y,.16,step)
  }
  for(const {down,n,colour:style='#120d0a',size=5,from=.16,to=.84} of ports?[ports].flat():[]){
    for(let i=0;i<n;i++){
      const u=from+(to-from)*i/(n-1),x=first[0]-20+(last[0]-first[0]+40)*u,y=(1-u)**2*a+2*u*(1-u)*(2*b-(a+d)/2)+u*u*d+down,s=size*.62
      c.fillStyle='#00000073';c.fillRect(x-s/2-.4,y-s/2-.4,s+.8,s+.8);c.fillStyle=style;c.fillRect(x-s/2,y-s/2,s,s)
      c.fillStyle='#0009';c.fillRect(x-s/2,y-s/2-.5,s,.3)
    }
  }
  paint?.(c)
  return canvas
}
/** Sailcloth in four fields: plain, with the emblem, the ensign and the flag at the masthead. */
function clothPaint({mark,flag,top}){
  const canvas=sheetOf(1024,1024),c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,1024,1024)
  for(const x of [0,512]){
    c.save();c.beginPath();c.rect(x,0,512,512);c.clip();c.translate(x,0)
    if(x&&mark){c.save();c.scale(5.12,5.12);mark(c,[0,0,94,100]);c.restore()}
    c.fillStyle='#00000024';for(let i=1;i<16;i++)c.fillRect(i*32,0,1.6,512)
    c.fillStyle='#0000002e';for(const y of [0,120,212,500])c.fillRect(0,y,512,y&&y<500?2.4:12)
    c.strokeStyle='#5b472f99';c.lineWidth=2;for(const y of [120,212])for(let i=0;i<32;i++){c.beginPath();c.moveTo(i*16+8,y);c.lineTo(i*16+8,y+17);c.stroke()}
    c.restore()
  }
  for(const [k,own] of [[0,flag],[1,top]])if(own){
    const [colours,{cross,upright}={}]=own,n=colours.length
    colours.forEach((colour,i)=>{c.fillStyle=colour;upright?c.fillRect(k*512+i*512/n,512,512/n+1,512):c.fillRect(k*512,512+i*512/n,512,512/n+1)})
    if(cross){if(cross==='#28407c'){c.fillStyle='#fff';c.fillRect(k*512+125,512,135,512);c.fillRect(k*512,512+180,512,152)}c.fillStyle=cross;c.fillRect(k*512+150,512,85,512);c.fillRect(k*512,512+205,512,102)}
  }
  return canvas
}
const PLAIN=(u,v)=>[.01+.48*u,.99-.48*v],MARKED=(u,v)=>[.51+.48*u,.99-.48*v],ENSIGN=(u,v)=>[.006+.488*u,.494-.488*v],PENNANT=(u,v)=>[.506+.488*u,.494-.488*v]

/** The body of a ship from its drawn upper edge. Gives back the places on it that masts, houses and lines need. */
function hullOf(kit,spec,[L,B],{vh,entry,full,transom,home,draught=.09,open=false,steel=false,inside='#a97c4c',rail,floor}){
  // The drawn edge runs from stern to bow. Overhanging ends count only as far as the edge goes forward.
  const edge=[];for(const p of spec.edge)if(!edge.length||p[0]>edge.at(-1)[0])edge.push(p)
  const [x0,x1]=[edge[0][0],edge.at(-1)[0]],k=L/(x1-x0),v=k*vh,feet=spec.feet||[34,160],{curve}=spec
  const line=x=>{
    if(x<=x0)return edge[0][1];if(x>=x1)return edge.at(-1)[1]
    const i=edge.findIndex(p=>p[0]>=x),[a,b]=edge[i-1],[c,d]=edge[i],u=(x-a)/(c-a)
    return curve?mix(b,d,u*u*(3-2*u)):mix(b,d,u)
  }
  const at=px=>(px-(x0+x1)/2)*k,px=x=>x/k+(x0+x1)/2,H=py=>(150-py)*v,top=s=>H(line(mix(x0,x1,s))),deep=-Math.max(L*draught*.5,.25)
  const h0=top(0),h1=top(1),low=Math.min(...edge.map(p=>H(p[1])))
  const sternFoot=(Math.min(feet[0],x0+34)-x0)*k*.55,bowFoot=(x1-Math.max(feet[1],x1-34))*k*.8
  const ends=y=>[-L/2+sternFoot*(1-Math.min(1,Math.max(-.3,y/h0))**.8||0)*(y<0?1.1:1),L/2-bowFoot*(1-Math.sign(y)*Math.min(1,Math.abs(y/h1))**.85)]
  function half(s,y){
    const wet=smooth(low*.5,deep,y),e=entry*(1+.25*wet),fore=s>1-e?Math.sqrt(Math.max(0,1-((s-1+e)/e)**mix(full,1.7,wet))):1
    const q=transom?.34:.42,r=Math.max(0,(q-s)/q),aft=transom?1-(1-mix(transom,.06,smooth(low*.45,deep*.6,y)))*r**2:Math.sqrt(Math.max(0,1-r**mix(2.4,1.7,wet)))
    const fall=1-home*smooth(low*.55,Math.max(h0,low*1.6),y)
    return Math.max(.012*B,B/2*fore*aft*fall*(y<0?1-.25*(y/deep)**2:1))
  }
  const place=(s,y,side,over=0)=>{const [a,b]=ends(y);return [mix(a,b,s),y,side*(half(s,y)+over)]}
  // Where a place along the ship lies on the drawn line: bow and stern lean, so the top edge is taken.
  const s=x=>Math.max(0,Math.min(1,x/L+.5))
  const stations=[];for(let i=0;i<=72;i++)stations.push(i/72)
  for(const [x] of edge.slice(1,-1))stations.push((x-x0)/(x1-x0)-.0006,(x-x0)/(x1-x0)+.0006)
  stations.sort((a,b)=>a-b)
  const high=Math.max(...stations.map(top)),rows=[deep,deep*.5,0];for(let i=1;i<=15;i++)rows.push(high*i/15)
  const paint=(q,y)=>[mix(x0,x1,q)*PX/2048,1-((150-y/v)-TOP)*PX/1024]
  for(const side of [1,-1])kit.using({kind:SIDE,colour:tint(inside)},()=>{
    const first=[],n=stations.length
    for(const row of rows)for(const q of stations){
      const y=Math.min(row,top(q)),e=.006,a=place(Math.max(0,q-e),y,side),b=place(Math.min(1,q+e),y,side),c=place(q,y-.15,side),d=place(q,y+.15,side)
      const p=b.map((w,i)=>w-a[i]),r=d.map((w,i)=>w-c[i]),m=[p[1]*r[2]-p[2]*r[1],p[2]*r[0]-p[0]*r[2],p[0]*r[1]-p[1]*r[0]].map(w=>w*side),l=Math.hypot(...m)||1
      first.push(kit.vertex(place(q,y,side),m.map(w=>w/l),paint(q,y)))
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){
      if(rows[j]>=Math.min(top(stations[i]),top(stations[i+1])))continue
      const a=first[j*n+i],b=first[(j+1)*n+i];kit.index.push(a,b,a+1,a+1,b,b+1)
    }
  })
  // The flat stern
  if(transom){
    const ys=rows.filter(y=>y<h0).concat(h0)
    kit.using({kind:SIDE,colour:tint(inside)},()=>{for(let i=0;i<ys.length-1;i++){const [a,b]=[ys[i],ys[i+1]],q=.035;kit.face([place(0,a,1),place(0,b,1),place(0,b,-1),place(0,a,-1)],[paint(q,a),paint(q,b),paint(q,b),paint(q,a)],[-1,0,0])}})
  }
  // The deck lies below the edge, so that a bulwark stands round it.
  const wall=steel?Math.min(1,L*.012):open?0:Math.min(1.05,L*.034),deckAt=x=>top(s(x))-wall
  const steps=[]
  if(!open){
    for(let i=0;i<stations.length-1;i++){
      const a=stations[i],b=stations[i+1],y=top(a)-wall,z=top(b)-wall,p=place(a,y,1,-.03),q=place(b,z,1,-.03)
      if(b-a<.002){
        const [lo,hi]=[Math.min(y,z),Math.max(y,z)],w=half(a,hi)
        if(hi-lo>.25)kit.using({kind:PAINT,colour:tint(spec.castle||'#8a5f38')},()=>{const x=p[0];kit.face([[x,lo,w],[x,hi+wall*.0,w],[x,hi,-w],[x,lo,-w]],null,[y>z?1:-1,0,0])
          steps.push({x,lo,hi,w,dir:y>z?1:-1})})
        continue
      }
      kit.using({kind:DECK,colour:steel?tint('#b99a70'):deckWood},()=>kit.face([p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]]],null,[0,1,0]))
    }
  }else kit.using({kind:DECK,colour:tint(floor||'#9a7347')},()=>{ // boards in an open boat
    const y=Math.max(.06,low*.32);for(let i=2;i<stations.length-3;i++){const p=place(stations[i],y,1,-.05),q=place(stations[i+1],y,1,-.05);kit.face([p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]]],null,[0,1,0])}
  })
  // Rail along the edge, stem and keel
  const run=(side,lift=0,over=0)=>stations.filter(q=>q>.001&&q<.999).map(q=>{const p=place(q,top(q),side,over);p[1]+=lift;return p})
  const hull={k,v,at,px,H,s,top,deckAt,half,place,ends,low,h0,h1,wall,run,X0:-L/2,X1:L/2,L,B,breaks:steps}
  if(!steel&&!open){bulwark(kit,hull,stations,rail||spec.railColour||'#4a3020');wales(kit,hull,spec);if(steps.length)breaks(kit,hull,rail||'#a9824a')}
  else kit.using({kind:PAINT,colour:tint(rail||spec.railColour||(steel?'#d9d4c4':'#4a3020'))},()=>{for(const side of [1,-1])kit.bar(run(side),Math.min(.13,L*.0045),6)})
  if(!steel&&!open){
    const stem=[];for(let i=0;i<=10;i++){const y=mix(-.1,h1+.25,i/10);stem.push([ends(Math.min(y,h1))[1]+.05,y,0])}
    kit.using({kind:WOOD,colour:oak},()=>kit.bar(stem,Math.min(.2,L*.008),6))
  }
  return hull
}
// Sails. The wind comes from over the port quarter, so the cloth swells ahead and to starboard.
const WIND=[.93,0,.36]
function squareSail(kit,x,y1,y0,w1,w2,{colour,map=PLAIN,belly=.22,yard=.12,z=0,turn=.26}){
  const along=[-Math.sin(turn),0,Math.cos(turn)],ahead=[Math.cos(turn),0,Math.sin(turn)],h=y1-y0,off=.35
  const spot=(u,v)=>{const w=mix(w1,w2,v)*(u-.5),deep=belly*h*Math.sin(Math.PI*Math.min(1,.12+v*.8))*(1-(2*u-1)**2*.55);return [x+along[0]*w+ahead[0]*(deep+off),mix(y1,y0,v)+(v>.6?(v-.6)/.4:0)*h*.09*(1-(2*u-1)**2),z+along[2]*w+ahead[2]*(deep+off)]}
  kit.using({kind:CLOTH,colour},()=>kit.sheet(16,14,spot,map))
  const half=w1/2+yard*3,tip=s=>[x+along[0]*half*s+ahead[0]*off,y1+yard,z+along[2]*half*s+ahead[2]*off],mid=tip(0)
  sailRopes(kit,spot,{tip,yard,wide:w1})
  kit.using({kind:WOOD,colour:pine},()=>{kit.spar(mid,tip(1),yard,yard*.5);kit.spar(mid,tip(-1),yard,yard*.5)})
  return {tips:[tip(1),tip(-1)],feet:[spot(1,1),spot(0,1)]}
}
/** A sail between corners: top and bottom at the mast or stay, then top and bottom of the free edge. */
function plainSail(kit,[a,b,c,d],{colour,map=PLAIN,belly=.09}){
  const size=Math.hypot(...c.map((v,i)=>v-b[i]),1),point=(u,v)=>[0,1,2].map(i=>mix(mix(a[i],b[i],v),mix(c[i],d[i],v),u)+WIND[i]*[.35,0,1][i]*size*belly*Math.sin(Math.PI*u)*Math.sin(Math.PI*(.08+.84*v)))
  kit.using({kind:CLOTH,colour},()=>kit.sheet(12,12,point,map));edgeRopes(kit,point,size)
}
function flagAt(kit,[x,y,z],size,map,pole){
  kit.using({kind:CLOTH,colour:[1,1,1]},()=>kit.sheet(16,6,(u,v)=>[x-.99*u*size*1.5,y-v*size-u*u*size*.16,z-.12*u*size*1.5+Math.sin(u*7.5)*size*.13*u],map))
  if(pole)kit.using({kind:WOOD,colour:pine},()=>kit.spar([x,y-pole,z],[x,y+.12*size,z],Math.max(.025,size*.035)))
}
function funnel(kit,x,y0,y1,l,w,{colour='#d9b45a',top='#22201f',band,rake=0}){
  const h=y1-y0,lean=-rake*h,part=(a,b,style,more=0)=>kit.using({kind:PAINT,colour:tint(style)},()=>kit.tube(x+lean*a,0,l/2+more,w/2+more,y0+h*a,y0+h*b,{lid:false,lean:lean*(b-a),n:28}))
  part(0,.8,colour);part(.8,1,top,.02);if(band)part(.5,.66,band,.03)
  kit.using({kind:PAINT,colour:iron},()=>{for(const a of [.3,.62,.97])kit.tube(x+lean*a,0,l/2+.05,w/2+.05,y0+h*a,y0+h*a+Math.max(.06,h*.012),{lid:false,lean:0,n:28});kit.spar([x+lean*.02-l/2-.08,y0,0],[x+lean-l/2-.08,y1+h*.06,0],Math.max(.04,l*.045))})
  kit.using({kind:PAINT,colour:[.006,.006,.006]},()=>kit.face(kit.ring(x+lean*.9,0,l/2-.05,w/2-.05,24).map(([u,v])=>[u,y0+h*.9,v]),null,[0,1,0]))
  for(const s of [1,-1])for(const t of [1,-1])kit.line([x+lean*.85+s*l*.4,y0+h*.85,t*w*.4],[x+s*(l*.5+h*.28),y0-.2,t*(w*.5+h*.22)],rope)
}
function shipsBoat(kit,x,y,z,l,w,colour='#e9e2d0',cover){
  const at=(u,v)=>{const s=u*2-1,wide=w/2*Math.sqrt(Math.max(0,1-Math.abs(s)**2.6)),a=(v-.5)*Math.PI;return [x+s*l/2,y+w*.42*(1-Math.cos(a))*(1)+w*.12*s*s,z+wide*Math.sin(a)]}
  kit.using({kind:PAINT,colour:tint(colour)},()=>kit.sheet(12,8,at))
  kit.using({kind:PAINT,colour:tint(cover||'#8a6a45')},()=>{const o=[];for(let i=0;i<=12;i++){const p=at(i/12,1);o.push([p[0],p[1]-.04,p[2]])}for(let i=12;i>=0;i--){const p=at(i/12,0);o.push([p[0],p[1]-.04,p[2]])}kit.face(o,null,[0,1,0])})
}

/** Sailing ships of every kind, from the words of `sailing` in shipArt.js. */
function sailing(kit,look,id,size){
  const {build='bark',hull:own={},masts,jibs=2,sprit=[194,96],colour:canvas='#e6d8b4',mark,funnels=[],flag,top}=look,spec={colour:'#8a5a30',...edges[build],...own},form={...byBuild[build],...own.body,...forms[id]}
  const hull=hullOf(kit,spec,size,{...form,open:form.open,rail:look.rail||undefined}),{L,B,k,at,deckAt,v}=hull,deckPx=x=>150-(hull.top(hull.s(at(x))))/v
  const up=k*(form.up||1.12),Y=(x,py)=>hull.top(hull.s(at(x)))+(deckPx(x)-py)*up,thick=L*.0062+.05,shade=tint(canvas),lead=masts.at(-1),bow=hull.place(1,hull.h1,0)
  const wide=w=>Math.min(w*k*1.42,B*(form.yards||2.5))
  // Bowsprit with jib-boom
  let tip=null
  if(sprit){
    const from=[hull.X1-L*.07,hull.top(.95)-.2,0];tip=[at(sprit[0])+L*.04,Math.max(bow[1]+L*.02,hull.top(1)+(deckPx(168)-sprit[1])*k*.62),0]
    const mid=from.map((a,i)=>mix(a,tip[i],.6));kit.using({kind:WOOD,colour:pine},()=>{kit.spar(from,mid,thick*1.15,thick*.95);kit.spar(from.map((a,i)=>mix(a,tip[i],.5)+(i===1?thick:0)),[tip[0],tip[1]+thick,0],thick*.6,thick*.32)})
    kit.line(mid,[hull.ends(.3)[1],.35,0],rope);kit.line(tip,mid.map((a,i)=>a-[0,L*.035,0][i]),rope);kit.line(mid.map((a,i)=>a-[0,L*.035,0][i]),[bow[0]-.2,bow[1]*.6,0],rope)
    // The low sail of older ships under the bowsprit
    if(build==='carrack'||build==='galleon'){const x=mix(from[0],tip[0],.72),y=mix(from[1],tip[1],.72);squareSail(kit,x-.3,y-L*.012,y-L*.09,B*.95,B*.95,{colour:shade,belly:.2,yard:thick*.5})}
  }
  // Masts, sails and rigging
  const old=/round|caravel|carrack|galleon/.test(build)&&id!=='lineship',{cord}=partsOf(kit)
  const heads=masts.map(m=>[at(m.x)-(m.rake||0)*k,Y(m.x,m.top),0])
  masts.forEach((m,i)=>{
    const x=at(m.x),y0=deckAt(x)-.2,[hx,y1]=heads[i],h=y1-y0,wood=m.wood?tint(m.wood):pine,r=thick*(m.square>1?1.15:1)*(i===masts.length-1||masts.length<3?1:i?1.1:.85)
    const mast=y=>mix(x,hx,(y-y0)/h),colour=m.colour?tint(m.colour):shade,sign=m.mark===undefined?mark:m.mark,map=sign?MARKED:PLAIN,w=(m.wide||46)*k
    const tall=m.square>1||m.square&&m.gaff,split=y0+h*(tall?.56:1)
    mastOf(kit,{at:mast,y0,y1,split:tall&&split,r,colour:wood,B,hoops:L>20&&!m.bermuda,round:old,wide:old?.12:.15})
    if(m.nest){const y=Y(m.x,m.top+m.nest);if(!tall)partsOf(kit).top(mast(y),y,Math.max(.8,k*4.4),{round:true,colour:'#6d4a2a',r})}
    const topside=tall?split:y0+h*(m.gaff||m.bermuda?.82:.9)
    shrouds(kit,hull,x-.4,topside,{n:L<16?3:tall?Math.round(4+L*.05):4,spread:L<16?.7:Math.min(1,L*.028),plain:L<16||!!form.yacht||m.lateen||build==='round',lean:mast(topside)-x+.35})
    if(tall)for(const side of [1,-1]){for(const d of [-.4,0,.4])kit.line([mast(split)+d*B*.2,split+.05,side*B*.13],[mast(y0+h*.8)+r*1.5,y0+h*.8,side*.05],rope);const p=hull.place(hull.s(x-L*.06),hull.top(hull.s(x-L*.06)),side,.05);kit.line(p,[mast(y0+h*.82),y0+h*.82,0],rope);kit.line([p[0]-.5,p[1],p[2]],[hx,y1-.3,0],rope)}
    // Stays run down to the next mast ahead or to the bowsprit.
    const next=masts[i+1],foot=next?[at(next.x)-.3,deckAt(at(next.x))+1.2,0]:tip||[bow[0],bow[1],0]
    cord([mast(topside),topside,0],next||!tip?foot:foot.map((a,j)=>mix(bow[j],a,.45)),Math.min(.045,.012+L*.0009))
    if(tall)kit.line([hx,y0+h*.84,0],next?[at(next.x),y0+h*.52,0]:foot,rope)
    if(m.gaff){
      const swing=(px,py,q)=>[mast(py)-px*Math.cos(q),py,px*Math.sin(q)],boom=Math.max(y0+1.5,Y(m.x,deckPx(m.x)-9)),peak=Y(m.x,m.top+(m.square?32:6)),throat=Y(m.x,m.top+(m.square?48:20)),out=w*1.02,q=.26
      plainSail(kit,[swing(.25,throat,q),swing(.25,boom+.2,q),swing(out*.66,peak,q),swing(out,boom+.35,q)],{colour,map})
      kit.using({kind:WOOD,colour:pine},()=>{kit.spar(swing(0,boom,q),swing(out*1.05,boom+.15,q),r*.6,r*.4);kit.spar(swing(0,throat,q),swing(out*.7,peak+.1,q),r*.5,r*.3)})
      kit.line(swing(out*.66,peak,q),[hx,m.square?split:y1,0],rope);kit.line(swing(out,boom,q),[x-out*.9,deckAt(x-out*.8)+.3,0],rope)
      if(m.topsail)plainSail(kit,[[hx-.15,y1-h*.02,0],swing(.2,throat+.2,q),[hx-.35,y1-h*.03,0],swing(out*.62,peak+.15,q)],{colour,belly:.05})
    }
    if(m.bermuda){
      const boom=Math.max(y0+1.1,Y(m.x,deckPx(m.x)-7)),q=.24,end=w*1.05
      plainSail(kit,[[mast(y1)-.1,y1-.15,0],[mast(boom)-.1,boom+.1,0],[mast(y1)-.25,y1-.2,0],[x-end*Math.cos(q),boom+.15,end*Math.sin(q)]],{colour,map,belly:.07})
      kit.using({kind:m.wood==='#c4cacf'?METAL:WOOD,colour:wood},()=>kit.spar([x,boom,0],[x-end*1.02*Math.cos(q),boom,end*1.02*Math.sin(q)],r*.6))
    }
    if(m.lateen){
      const w2=w*1.1,front=[x+w2*.5,Math.max(deckAt(x)+.6,hull.top(hull.s(x+w2*.5))+.3),.55],peak=[x-w2*.42,y1+h*.02,-.1],q=.2
      plainSail(kit,[peak,front,[peak[0]-.2,peak[1]-.3,peak[2]],[x-w2*.47,Math.max(deckAt(x-w2*.4)+1.2,hull.top(hull.s(x-w2*.4))+.6),w2*.42*q]],{colour,map,belly:.12})
      kit.using({kind:WOOD,colour:pine},()=>kit.bar([0,.25,.5,.75,1].map(u=>[mix(front[0]+.4,peak[0]-.3,u),mix(front[1]-.35,peak[1]+.35,u)+Math.sin(u*Math.PI)*h*.015,mix(front[2],peak[2],u)]),u=>r*.62*(1-.55*Math.abs(2*u-1)),7))
    }
    if(m.square){
      const by=masts[i-1]||build==='round'?i-1:i+1,brace=(y,s)=>heads[by]?[at(masts[by].x)+(by<i?.2:-.2),Math.max(y0+h*.22,Math.min(heads[by][1]*.93,y-h*.1)),s*.1]:hull.place(.05,hull.top(.05),s)
      const n=m.square,low=deckAt(x)+(m.clear||9)*up*.62+1.1,high=Y(m.x,m.top+(m.pole??9)),sum=n*(n+1)/2+n*1.1;let y=high
      for(let j=0;j<n;j++){
        const tallness=(high-low)*(j+2.1)/sum,f=q=>wide((m.wide||46)*(n===1?1:.52+.48*Math.min(1,q/Math.max(1,n-1)))),main=j===n-1
        const {tips,feet}=squareSail(kit,mast(y)+(tall?r*1.6:r),y,y-tallness+Math.min(.45,tallness*.05),f(j),f(j+1)*(n===1?1.04:1),{colour,map:sign&&(main||m.all)?MARKED:PLAIN,belly:(m.belly||8)*.024,yard:thick*(.42+.3*(j+1)/n)})
        for(const [s,p] of [[1,tips[0]],[-1,tips[1]]]){kit.line(p,[mast(y)+r,Math.min(y1,y+tallness*.35),0],rope);kit.line(p,brace(y,s),rope)}
        if(main)for(const [s,p] of [[1,feet[0]],[-1,feet[1]]]){const q=hull.place(hull.s(x-L*.1),hull.top(hull.s(x-L*.1)),s);kit.line(p,q,rope);const g=hull.place(Math.min(.97,hull.s(x+L*.12)),hull.top(Math.min(.97,hull.s(x+L*.12))),s);kit.line(p,g,rope)}
        y-=tallness
      }
    }
  })
  // Headsails
  if(sprit&&tip)for(let i=0;i<jibs;i++){
    const [hx,hy]=heads.at(-1),base=deckAt(at(lead.x)),reach=tip[0]-hx,head=[hx+reach*.06*(i+1),mix(base,hy,.86-i*.17),0],tack=[tip[0]-reach*.2*i-.2,tip[1]+.15-i*L*.004,0],a=u=>head.map((q,j)=>mix(q,tack[j],u))
    plainSail(kit,[a(.04),a(.97),head,[hx+reach*(.36-i*.1),Math.max(hull.h1,base)+L*.035,reach*.1]],{colour:lead.jib?tint(lead.jib):shade,belly:.06});kit.line(head,tack,rope)
  }
  for(const f of funnels){const x=at(f.x);funnel(kit,x,deckAt(x),deckAt(x)+(f.h||26)*k*.82,f.w*k*.95,f.w*k*.95,f)}
  fittings(kit,hull,{build,masts:masts.map(m=>at(m.x)),funnels:funnels.map(f=>at(f.x)),id,castle:build==='carrack'||build==='galleon'||build==='caravel',head:!!sprit,forms:form,spec})
  // Flags
  if(flag)flagAt(kit,[hull.X0-.1,hull.h0+L*.115,0],L*.062,ENSIGN,L*.125)
  if(top){const i=masts.reduce((a,m,j)=>m.top<masts[a].top?j:a,0);flagAt(kit,[heads[i][0],heads[i][1]+L*.05,0],L*.045,PENNANT,L*.055)}
  return {hull,height:Math.max(...heads.map(q=>q[1])),fore:tip?tip[0]:hull.X1}
}
/** The boat of ox hides: seams of the hides, frames, thwarts, shelters of leather, steering oar and crew. */
function leatherBoat(kit,hull,masts){
  const {L,B,top,place,half,s,low}=hull,{paint,chest,coil}=partsOf(kit),y=low*.36
  paint('#3a2414',()=>{for(const side of [1,-1]){for(let i=1;i<12;i++)kit.bar(range(6,j=>place(i/12,mix(-.05,top(i/12)-.05,j/5),side,.012)),.014,4);for(const k of [.35,.7])kit.bar(range(25,i=>{const q=mix(.03,.97,i/24);return place(q,top(q)*k,side,.012)}),.014,4)}})
  kit.using({kind:WOOD,colour:tint('#b98a52')},()=>{for(let i=0;i<17;i++){const q=mix(.08,.92,i/16);for(const side of [1,-1])kit.bar([.3,.6,.97].map(k=>place(q,top(q)*k,side,-.04)),.022,4)}for(const q of [-.3,-.02,.16,.36]){const x=q*L,h=top(s(x))*.66;kit.box(x,h,0,.24,.05,half(s(x),h)*1.88)}for(const x of masts)kit.box(x,low*.62,0,.3,.07,half(s(x),low*.62)*1.88)})
  kit.using({kind:CLOTH,colour:tint('#8a5f38')},()=>{for(const [a,b] of [[-.22,-.08],[.04,.2]])kit.sheet(6,10,(u,v)=>{const t=v*Math.PI;return [mix(a,b,u)*L,top(.5)*.8+Math.sin(t)*.55,Math.cos(t)*half(.5,low)*.86]},PLAIN)})
  for(const [i,q] of [-.36,-.04,.1,.22].entries())person(kit,q*L,y,(i%2?.25:-.2),['#d8902c','#2f5f8f','#8a3a2a','#d8902c'][i],{sit:i>0,near:true,hold:!i,dir:1,hat:i%2?'cap':undefined})
  steeringOar(kit,hull,-L*.4,1);chest(.27*L,y,.1*B,.6,.4,.35);coil(-.28*L,y,0,.18)
}
/** What stands on the deck of a ship with masts, and what adorns its ends. */
function fittings(kit,hull,{build,masts,funnels,castle,head,id,forms:form,spec}){
  if(form.open)return leatherBoat(kit,hull,masts)
  const {L}=hull,rich=!!spec.ports
  deckWork(kit,hull,{build,masts,funnels,castle,id,form,spec,head})
  stern(kit,hull,{castle,form,rich,id})
  if(spec.ports)ports(kit,hull,spec)
  if(head&&L>20&&form.beak!==0&&build!=='carrack')beak(kit,hull,{long:L*(build==='galleon'?.085:.045),figure:/vasa|dutchship|indiaman|halvemaen/.test(id)?'lion':!funnels.length&&'bust',colour:form.figure||'#d6a03a',timber:build==='galleon'?oak:tint('#33261c')})
}
// What a vessel has beyond its drawing.
const forms={
  koch:{open:false,transom:0},gabriel:{transom:.5},brendan:{open:true,transom:0,vh:.7,yards:1.9},gypsymoth:{yacht:true,transom:.2,entry:.6,full:1.7,vh:.42,beak:0},suhaili:{transom:0},mazurek:{transom:.45,entry:.6,full:1.7,vh:.42},gjoa:{transom:.3},bezaisen:{transom:.7,vh:.6},trader:{transom:0,sideRudder:true},corbita:{transom:0,sideRudder:true},round:{transom:0,sideRudder:true},spray:{transom:.7},
  fram:{transom:0,entry:.34,beak:0,gallery:0},framdrift:{transom:0,entry:.34,beak:0,gallery:0},maud:{transom:0,entry:.36,beak:0,gallery:0},stroch:{transom:.2,beak:0},gauss:{transom:0,beak:0},endeavour:{beak:0,entry:.17,gallery:0},bounty:{figure:'#4f7fb0'},goldenhind:{figure:'#d9b45a'},halvemaen:{figure:'#c8302a'}
}

/** Hulls that the other painters draw freely. */
const drawn={
  galley:{edge:[[10,96],[30,116],[46,119],[162,119],[176,112],[180,100]],curve:true,feet:[26,176],sheer:[112,120,114]},
  longship:{edge:[[12,84],[26,110],[52,125],[100,130],[148,125],[172,108],[189,80]],curve:true,feet:[34,166],sheer:[100,132,100]},
  egyptian:{edge:[[4,86],[24,112],[100,124],[172,110],[194,88]],curve:true,feet:[42,162],sheer:[100,124,100],colour:'#c98f4c',bands:[[1,2.4,'#7a4d25']]},
  junk:{edge:[[8,80],[40,88],[41,102],[66,107],[67,118],[134,120],[178,98],[190,100]],sheer:[94,122,104],bow:[186,136],feet:[36,162],bands:[[2,4,'#d6a03a'],[10,3,'#a32c22']]},
  dhow:{edge:[[14,92],[46,100],[48,114],[108,122],[162,112],[196,90]],feet:[36,150],sheer:[100,124,100]},
  boat:{edge:[[22,118],[60,129],[140,129],[182,113]],curve:true,feet:[42,160]},
  canoe:{edge:[[14,112],[34,128],[60,132],[140,132],[166,128],[186,112]],curve:true,feet:[30,170],sheer:[120,134,120]},
  dug:{edge:[[14,122],[40,131],[160,131],[186,122]],curve:true,feet:[30,170]}
}
function mastWithSquare(kit,hull,x,top,wide,{colour,map,belly=.16,bottom,r}){
  const y0=Math.max(.1,hull.deckAt(x)-.4),{block,cord}=partsOf(kit);kit.using({kind:WOOD,colour:pine},()=>kit.spar([x,y0,0],[x,top,0],r,r*.6,12));block([x+r,top-r*2,0],.13)
  const {feet}=squareSail(kit,x+r,top-r*4,bottom,wide,wide*1.04,{colour,map,belly,yard:r*.6});const edge=(q,s)=>hull.place(hull.s(q),hull.top(hull.s(q)),s)
  for(const [s,p] of [[1,feet[0]],[-1,feet[1]]]){kit.line(p,edge(x-hull.L*.24,s),rope);for(const d of [-.05,0,.05]){const e=edge(x+(d-.03)*hull.L,s),m=[0,1,2].map(i=>mix(e[i],[x,top-r*3,0][i],.12));cord(m,[x,top-r*3,0],.02);block(m,.09);for(const q of [-.04,.04])kit.line([e[0]+q,e[1],e[2]],m,hemp)}}
  cord([x,top-r*2,0],[hull.X1-.2,hull.h1,0],.022);cord([x,top-r*2,0],[hull.X0+.2,hull.h0,0],.022)
}
/** Four oars laid out for entering a harbour. */
const wood4=(kit,hull)=>kit.using({kind:WOOD,colour:pine},()=>{for(let i=0;i<4;i++)kit.spar([-hull.L*.26,hull.top(.5)*.8,hull.B*(.12+i*.03)],[hull.L*.2,hull.top(.5)*.82,hull.B*(.1+i*.03)],.035,.03,5)})
function longship(kit,{beast,shields,wide=1,colour='#7a4c28',sail='#f3e7cd',mark},id,size){
  const hull=hullOf(kit,{...drawn.longship,colour},size,{vh:.38,entry:.5,full:1.75,transom:0,home:0,open:true,draught:.06,floor:'#a27b4c'}),{L,B,k}=hull
  mastWithSquare(kit,hull,hull.at(100),L*(shields?.46:.62),94*k*wide*.82,{colour:tint(sail),map:mark?MARKED:PLAIN,bottom:hull.top(.5)+L*.085,r:L*.0055+.05})
  const floor=hull.top(.5)*.32,parts=partsOf(kit),{paint}=parts,inside=(q,k)=>hull.place(q,mix(floor*.7,hull.top(q)-.04,k),1,-.05)
  clinker(kit,hull,L>20?7:6,tint(colour,.62))
  // Keel and stems, frames, benches, and the block that holds the mast
  kit.using({kind:WOOD,colour:tint(colour,.8)},()=>{for(const e of [0,1])kit.bar(range(13,i=>{const y=mix(-.12,(e?hull.h1:hull.h0)+.05,i/12);return [hull.ends(Math.min(y,e?hull.h1:hull.h0))[e]+(e?.04:-.04),y,0]}),.06+L*.0022,6)})
  kit.using({kind:WOOD,colour:tint('#8d6236')},()=>{
    for(let i=0;i<(L>20?25:17);i++){const q=mix(.1,.9,i/(L>20?24:16));for(const s of [1,-1])kit.bar([0,.35,.7,1].map(k=>{const p=inside(q,k);return [p[0],p[1],s*p[2]]}),.035,4)}
    for(let i=0;i<(shields?15:7);i++){const x=mix(-L*.3,L*.3,i/(shields?14:6)),y=hull.top(hull.s(x))*.62,w=hull.half(hull.s(x),y);if(Math.abs(x)<.4)continue;kit.box(x,y,0,.24,.05,w*1.98)}
    const x=hull.at(100);kit.prism([[x-L*.07,-.12],[x,-.3],[x+L*.07,-.12],[x+L*.07,.12],[x,.3],[x-L*.07,.12]],[[x-L*.06,-.08],[x,-.22],[x+L*.06,-.08],[x+L*.06,.08],[x,.22],[x-L*.06,.08]],floor,hull.top(.5)*.75)
  })
  const n=shields?16:0,paints=['#b3382a','#e0b545','#26262a'];for(const side of [1,-1])for(let i=0;i<n;i++){
    const x=mix(-L*.29,L*.31,i/(n-1)),p=hull.place(hull.s(x),hull.top(hull.s(x)),side,.1),r=L*.0165,y=p[1]-r*.25,z=o=>p[2]+side*o,ring=(q,o)=>range(19,j=>[x+Math.cos(j/9*Math.PI)*q,y+Math.sin(j/9*Math.PI)*q,z(o)])
    paint(paints[i%3],()=>kit.spar([x,y,z(0)],[x,y,z(.05)],r,r,18));paint(paints[(i+1)%3],()=>{if(i%2)for(const a of [0,Math.PI])kit.face([[x,y,z(.055)],...range(6,j=>[x+Math.cos(a+j/5*Math.PI/2)*r*.92,y+Math.sin(a+j/5*Math.PI/2)*r*.92,z(.055)])],null,[0,0,side])})
    paint('#a9814a',()=>kit.bar(ring(r*.98,.05),.022,4));kit.using({kind:METAL,colour:tint('#b9b4a6')},()=>{kit.ball(x,y,z(.07),r*.27,r*.27,r*.2,8);for(let j=0;j<8;j++)kit.ball(x+Math.cos(j*.785)*r*.8,y+Math.sin(j*.785)*r*.8,z(.056),.018,.018,.015,4)})
  }
  const coats=['#7a3b2a','#2e4a66','#8a8053','#5a3f2a','#6a6a4a'],hats=['helmet',null,'cap',null]
  if(shields)oarsAlong(kit,hull,-L*.27,L*.29,14,{long:L*.17,y:hull.top(.5)*.8,colour:'#d2aa70',seat:hull.top(.5)*.36,men:(i,side)=>({coat:coats[(i*3+(side>0?1:0))%5],hat:hats[(i+(side>0?2:0))%4],legs:'#5b4a3a'})})
  kit.using({kind:WOOD,colour:tint(beast?'#a3702f':colour)},()=>{
    const bow=[hull.X1-.15,hull.h1-.1],r=L*.007
    if(beast){
      kit.bar([[bow[0],bow[1]-.5,0],[bow[0]+L*.012,bow[1]+L*.018,0],[bow[0]-L*.004,bow[1]+L*.042,0],[bow[0]+L*.006,bow[1]+L*.062,0],[bow[0]+L*.034,bow[1]+L*.058,0]],u=>r*(1.35-.5*Math.sin(u*Math.PI)+u*.35),8)
      kit.spar([bow[0]+L*.012,bow[1]+L*.05,0],[bow[0]+L*.03,bow[1]+L*.043,0],r*.6,r*.35);for(const s of [1,-1]){kit.spar([bow[0]+L*.004,bow[1]+L*.064,s*r*.6],[bow[0]-L*.012,bow[1]+L*.082,s*r],r*.4,.02);kit.using({kind:PAINT,colour:tint('#f1e6c6')},()=>kit.ball(bow[0]+L*.016,bow[1]+L*.067,s*r*.85,r*.3,r*.3,r*.3,6))}
      kit.bar(Array.from({length:12},(_,i)=>{const a=i/11*5.2,q=L*.026*(1-i*.055);return [hull.X0-L*.01+q*(Math.cos(a+3.6)+.9),hull.h0+L*.012+q*(Math.sin(a+3.6)+.45),0]}),u=>r*(1.15-u*.7),7)
    }else for(const [x,y] of [[hull.X1-.1,hull.h1],[hull.X0+.1,hull.h0]])kit.spar([x,y-.6,0],[x*1.01,y+L*.02,0],r*1.3,r*.8)
  })
  steeringOar(kit,hull,-L*.4,1);person(kit,-L*.385,hull.top(.12)*.55,.15,'#2e4a66',{hold:true,dir:1,skirt:true})
  if(beast)kit.using({kind:METAL,colour:tint('#d9b45a')},()=>{const x=hull.X0+L*.02,y=hull.h0+L*.035;kit.face([[x,y,0],[x+L*.03,y+L*.004,0],[x+L*.022,y+L*.02,0],[x,y+L*.022,0]],null,[0,0,1]);for(let i=0;i<4;i++)kit.line([x+L*(.006+i*.006),y+L*.002,0],[x+L*(.004+i*.006),y-L*.012,0],[.5,.35,.1])})
  for(let i=0;i<(shields?3:5);i++)person(kit,mix(shields?L*.33:-L*.24,L*.38,i/(shields?2:4)),hull.top(.86)*(shields?.5:.36),(i%2?1:-1)*B*.1,coats[i%4],{hat:hats[i%4],skirt:true,arm:i===1})
  for(const [q,z] of [[-.3,.12],[.02,-.14],[.24,.14]])parts.barrel(q*L,floor+.02,z*B,.24);for(const q of [-.2,.13])parts.coil(q*L,floor+.05,.1,.2)
  if(!shields){kit.using({kind:PAINT,colour:tint('#a08457')},()=>{for(const [x,z,l] of [[1.2,.5,1.4],[2.4,-.4,1.1],[-2,.3,1.5]])kit.box(x*L/16,hull.top(.5)*.35,z*B/5,l,.7,.9,{cut:.12})});for(const [x,z] of [[1.4,-.7],[2.9,.5],[-1.6,-.6],[-2.8,-.3]])parts.chest(x*L/16,floor,z*B/5,1,.6,.5);wood4(kit,hull)}
  return {hull,height:L*(shields?.46:.62),wide:shields?B+L*.34:0}
}
function galley(kit,{colour='#6d3f20',stripe='#b3382a',eye,horse,sail='#f6edd6',mark,banks=2,top},id,size){
  const hull=hullOf(kit,{...drawn.galley,colour,bands:[[2,3.2,stripe]]},size,{vh:.34,entry:.36,full:1.8,transom:0,home:0,draught:.05}),{L,B}=hull,x=hull.at(104),y=hull.deckAt(0)
  mastWithSquare(kit,hull,x,L*.43,78*hull.k*.72,{colour:tint(sail),map:mark?MARKED:PLAIN,bottom:y+L*.09,r:L*.005+.05})
  // Outrigger and oars in banks
  for(const side of [1,-1])kit.using({kind:WOOD,colour:tint(colour)},()=>{for(let i=0;i<13;i++){const q=mix(-L*.33,L*.3,i/12),w=hull.half(hull.s(q),y);kit.spar([q,y*.7,side*w],[q,y+.25,side*(w+B*.13)],.05)}kit.bar([-.34,-.2,0,.2,.32].map(q=>[q*L,y+.28,side*(hull.half(q+.5,y)+B*.13)]),.09,6)})
  const n=banks>2?24:14;for(let b=0;b<banks;b++)oarsAlong(kit,hull,-L*.32+b*.35,L*.29+b*.35,n,{long:B*(.95-b*.1),y:y*(1-.24*b),colour:b?'#c79c62':'#e2bd82',seat:y-.05,men:b?undefined:i=>({coat:['#d9cfb2','#c9b78a','#b98a62'][i%3],legs:'#c58f68'})})
  outfit(kit,hull,{colour,stripe,y,banks,id})
  kit.using({kind:WOOD,colour:tint(colour,1.2)},()=>{
    kit.bar([[hull.X0+.4,hull.h0-.5,0],[hull.X0-L*.012,hull.h0+L*.03,0],[hull.X0+L*.005,hull.h0+L*.065,0],[hull.X0+L*.045,hull.h0+L*.075,0]],u=>L*.0075*(1.2-.5*u),8)
    if(horse){const a=hull.X1-.1,b=hull.h1;kit.using({colour:tint('#a3702f')},()=>{kit.bar([[a,b-.5,0],[a+L*.012,b+L*.03,0],[a+L*.008,b+L*.058,0]],u=>L*.0125*(1.2-.45*u),8);kit.bar([[a+L*.004,b+L*.062,0],[a+L*.042,b+L*.044,0]],u=>L*.011*(1-.4*u),8);for(const s of [1,-1])kit.spar([a,b+L*.066,s*.1],[a-L*.004,b+L*.085,s*.14],.08,.01)})}
    else kit.bar([[hull.X1-.4,hull.h1-.4,0],[hull.X1+L*.008,hull.h1+L*.03,0],[hull.X1-L*.012,hull.h1+L*.045,0]],u=>L*.008*(1.1-.4*u),8)
  })
  // The ram at the waterline
  if(!horse||banks>2)kit.using({kind:METAL,colour:tint('#b0793a')},()=>{const a=hull.ends(.3)[1];for(const h of [.1,.35,.6])kit.spar([a-1.6,h,0],[a+L*.045,h*.6+.12,0],.2,.09)})
  if(eye)for(const s of [1,-1]){const p=hull.place(.925,hull.top(.92)*.55,s,.04),r=L*.012;kit.using({kind:PAINT,colour:tint('#f4efe2')},()=>kit.ball(...p,r*1.5,r*.8,.05));kit.using({kind:PAINT,colour:dark},()=>kit.ball(p[0],p[1],p[2]+s*.03,r*.55,r*.55,.05))}
  for(let i=0;i<(banks>2?14:9);i++)person(kit,mix(-L*.3,L*.36,i/(banks>2?13:8)),y+.03,(i%2?1:-1)*B*.07,['#8a2f22','#d9cfb2','#4a5a3a'][i%3],{hat:id==='phoenician'?'cap':'helmet',legs:'#c58f68',skirt:true,dir:1,arm:i%5===0})
  partsOf(kit).paint('#e0b545',()=>{for(let i=0;i<=4;i++)kit.bar(range(9,j=>{const a=(j/8-.5)*Math.PI;return [hull.X0+L*(.05+.0225*i),hull.deckAt(hull.X0+L*.1)+.42+1.3*Math.cos(a),B*.335*Math.sin(a)]}),.035,5)})
  kit.using({kind:PAINT,colour:tint('#a3242b')},()=>kit.sheet(8,10,(u,v)=>{const a=(v-.5)*Math.PI;return [hull.X0+L*(.05+.09*u),hull.deckAt(hull.X0+L*.1)+.4+1.3*Math.cos(a),B*.33*Math.sin(a)]}))
  if(top)flagAt(kit,[x,L*.46,0],1,PENNANT,.8)
  return {hull,height:L*.44,wide:B*2.7}
}
/** Deck, shields, steering oars and carved ends of a war galley. */
function outfit(kit,hull,{colour,stripe,y,banks,id}){
  const {L,B}=hull,{paint,leaves,anchor,coil}=partsOf(kit),war=id!=='phoenician'
  // Gangway in the middle, benches at the sides, beams across
  kit.using({kind:DECK,colour:deckWood},()=>kit.box(0,y,0,L*.66,.05,B*.3));kit.using({kind:WOOD,colour:tint(colour,1.3)},()=>{const n=banks>2?24:14;for(let i=0;i<n;i++){const x=mix(-L*.32,L*.29,i/(n-1))+.52,w=hull.half(hull.s(x),y);for(const s of [1,-1])kit.box(x,y+.18,s*w*.55,.2,.05,w*.55)}})
  // The outer rail with its posts, and shields hung along it
  for(const side of [1,-1]){
    const z=x=>side*(hull.half(hull.s(x),y)+B*.13),at=k=>mix(-.34,.32,k)*L
    paint(stripe,()=>{for(let i=0;i<16;i++){const a=at(i/16),b=at((i+1)/16);kit.face([[a,y+.2,z(a)],[b,y+.2,z(b)],[b,y+.52,z(b)],[a,y+.52,z(a)]],null,[0,0,side])}});paint(tint(colour,1.4),()=>{for(const h of [.2,.54])kit.bar(range(15,i=>[at(i/14),y+h,z(at(i/14))]),.05,5)})
    if(war)for(let i=0;i<13;i++){const x=at((i+.5)/13),r=.42,o=z(x)+side*.03;paint(['#a32c22','#d9b765','#2f4f6f'][i%3],()=>kit.sheet(12,3,(u,v)=>[x+Math.cos(u*2*Math.PI)*r*v,y+.5+Math.sin(u*2*Math.PI)*r*v,o+side*.12*(1-v*v)]));kit.using({kind:METAL,colour:tint('#b98a3a')},()=>{kit.bar(range(13,j=>[x+Math.cos(j/6*Math.PI)*r,y+.5+Math.sin(j/6*Math.PI)*r,o]),.025,4);kit.ball(x,y+.5,o+side*.12,.08,.08,.05,6)})}
    steeringOar(kit,hull,-L*.4,side,{long:1.1});person(kit,-L*.4,hull.deckAt(-L*.4),side*B*.18,'#d9cfb2',{hold:true,dir:1,legs:'#c58f68',skirt:true})
  }
  // The fan at the stern
  const x=hull.X0+L*.02,h=hull.h0+L*.055;paint('#d6a03a',()=>{for(let i=0;i<5;i++)kit.bar(range(8,j=>{const k=j/7;return [x+L*(.004+i*.006)*(1+k)+Math.sin(k*2.2)*L*.012,h+k*L*(.05-.006*i),(i-2)*.05*k]}),k=>.05*(1.2-.6*k),5)})
  for(const side of [1,-1])leaves(k=>hull.place(mix(.02,.12,k),hull.top(mix(.02,.12,k))-.35,side,.04),5,.16)
  for(const s of [1,-1])anchor([L*.42,hull.deckAt(L*.42)+.1,s*.3],[L*.36,hull.deckAt(L*.36)+.12,s*.35],{side:s,flat:[0,0,1]});coil(L*.33,y+.05,0,.25)
}
function egyptian(kit,look,id,size){
  const hull=hullOf(kit,drawn.egyptian,size,{vh:.4,entry:.5,full:1.8,transom:0,home:0,draught:.05}),{L,B}=hull,y=hull.deckAt(0)
  mastWithSquare(kit,hull,hull.at(96),L*.5,L*.68,{colour:tint('#f4ead0'),map:PLAIN,bottom:y+L*.17,r:.16,belly:.14})
  kit.using({kind:WOOD,colour:tint('#7a4d25')},()=>{kit.spar([hull.at(96)+.5,y+L*.165,-L*.34],[hull.at(96)+.2,y+L*.165,L*.34],.1);for(const x of [-.36,-.14,.18,.38])kit.spar([x*L,hull.deckAt(x*L),0],[x*L,y+1.9,0],.08)
    kit.bar([[hull.X0+.4,hull.h0-.2,0],[hull.X0-.3,hull.h0+1,0],[hull.X0+.1,hull.h0+2,0],[hull.X0+1.2,hull.h0+2.2,0]],u=>.24-.05*u,8)})
  kit.using({kind:PAINT,colour:tint('#3f8f6b')},()=>kit.spar([hull.X0+1.1,hull.h0+2.2,0],[hull.X0+2,hull.h0+2.05,0],.16,.52,12));kit.using({kind:PAINT,colour:tint('#d8463a')},()=>kit.spar([hull.X0+1.98,hull.h0+2.05,0],[hull.X0+2.05,hull.h0+2.04,0],.5,.5,12))
  kit.using({kind:PAINT,colour:tint('#c9a978')},()=>kit.bar([-.42,-.36,-.14,.18,.38,.45].map((x,i)=>[x*L,i===0||i===5?hull.deckAt(x*L)+.2:y+1.95,0]),.1,7)) // the cable against sagging
  for(const [x,colour,top] of [[-.37,'#d8463a','#e9c04f'],[.37,'#2f6f9f','#e9c04f']])kit.using({kind:PAINT,colour:tint(colour)},()=>{const h=hull.deckAt(x*L);kit.box(x*L,h,0,L*.085,1.25,B*.34);kit.using({colour:tint(top)},()=>kit.box(x*L,h+1.25,0,L*.092,.14,B*.38))})
  oarsAlong(kit,hull,-L*.26,L*.28,15,{long:B*.62,y:y+.3,colour:'#e0bb7c',seat:y+.02,men:i=>({coat:'#f1ece0',legs:'#9a6238',face:'#9a6238'})})
  hullOfPapyrus(kit,hull,y)
  return {hull,height:L*.5,wide:B*2.3}
}
/** Painted eye and bands, beam ends, cabins, cable, steering oars and the men on deck of the ship to Punt. */
function hullOfPapyrus(kit,hull,y){
  const {L,B}=hull,{paint,leaves,chest,coil,cord}=partsOf(kit),brown='#9a6238'
  for(const side of [1,-1]){
    // Beams come through the side; a rope runs round under the edge
    kit.using({kind:WOOD,colour:tint('#8a5a2c')},()=>{for(let i=0;i<22;i++){const q=mix(.12,.88,i/21),p=hull.place(q,hull.top(q)-.42,side,-.05);kit.box(p[0],p[1],p[2]+side*.06,.17,.17,.22)}});paint('#d8b98a',()=>{for(const d of [.12,.2])kit.bar(range(29,i=>{const q=mix(.05,.95,i/28);return hull.place(q,hull.top(q)-d,side,.03)}),.035,5);for(let i=0;i<44;i++){const q=mix(.08,.92,i/43);kit.spar(hull.place(q,hull.top(q)-.1,side,.05),hull.place(q+.006,hull.top(q)-.24,side,.05),.018,.018,4)}})
    for(const q of [.94]){const p=hull.place(q,hull.top(q)-.55,side,.05);paint('#f4efe2',()=>kit.ball(...p,.38,.17,.04,10));paint(dark,()=>{kit.ball(p[0],p[1],p[2]+side*.03,.13,.14,.03,8);kit.bar([[p[0]-.42,p[1]+.05,p[2]+side*.03],[p[0],p[1]+.22,p[2]+side*.03],[p[0]+.42,p[1]+.02,p[2]+side*.03]],.03,4);kit.bar([[p[0]-.05,p[1]-.16,p[2]+side*.03],[p[0]-.15,p[1]-.4,p[2]+side*.03]],.03,4)})}
    steeringOar(kit,hull,-L*.39,side,{long:1.25,colour:'#c98f4c'});person(kit,-L*.38,hull.deckAt(-L*.38),side*B*.25,'#f1ece0',{hold:true,dir:1,legs:brown,face:brown,skirt:true})
    // Rail of the walk between the rowers
    paint('#c98f4c',()=>{for(let i=0;i<=10;i++){const x=mix(-L*.29,L*.29,i/10);kit.spar([x,y,side*B*.09],[x,y+.55,side*B*.09],.03,.03,5)}kit.bar([[-L*.29,y+.55,side*B*.09],[L*.29,y+.55,side*B*.09]],.035,5)})
  }
  for(const [x,colour] of [[-.37,'#e9c04f'],[.37,'#e9c04f']]){const h=hull.deckAt(x*L);paint(colour,()=>{for(const s of [1,-1])for(let i=0;i<=4;i++)kit.spar([x*L+(i/4-.5)*L*.085,h,s*B*.172],[x*L+(i/4-.5)*L*.085,h+1.25,s*B*.172],.045,.045,5);for(let i=0;i<9;i++)for(const s of [1,-1])kit.ball(x*L+(i/8-.5)*L*.088,h+1.46,s*B*.18,.07,.12,.05,6)});paint('#2f6f9f',()=>{for(const s of [1,-1])for(const k of [.3,.8])kit.bar([[x*L-L*.043,h+k,s*B*.173],[x*L+L*.043,h+k,s*B*.173]],.03,4)})}
  // The great cable turns round itself and is held on crutches
  paint('#d8b98a',()=>{for(let i=0;i<60;i++){const x=mix(-.36,.38,i/59)*L,a=i*1.1;kit.ball(x,y+1.95+Math.sin(a)*.09,Math.cos(a)*.09,.09,.045,.045,5)}})
  for(const s of [1,-1])for(const [d,h] of [[.32,.92],[.22,.94],[.12,.96]])cord([hull.at(96)+.35,y+L*.17,s*d*L],[hull.at(96),L*.5*h,0],.012)
  for(const [q,z] of [[-.17,0],[.07,.02],[.3,0]])person(kit,q*L,y+.02,z*B,'#f1ece0',{legs:brown,face:brown,skirt:true,arm:q>.2,dir:1});for(const [q,z] of [[-.24,0],[.22,0]])chest(q*L,y+.02,z,.9,.5,.45,'#b98a4a');coil(.12*L,y+.02,0,.25)
  paint('#3f7d3f',()=>{for(const q of [-.08,.14])for(let i=0;i<7;i++){const a=i/7*2*Math.PI;kit.bar([[q*L,y+.4,0],[q*L+Math.cos(a)*.25,y+1.1,Math.sin(a)*.25],[q*L+Math.cos(a)*.55,y+1.05,Math.sin(a)*.55]],k=>.05*(1-.7*k),4)}});paint('#a5602f',()=>{for(const q of [-.08,.14])kit.tube(q*L,0,.24,.24,y,y+.45,{n:10,taper:1.2})}) // incense trees in their baskets
}
/** A sail of mats or cloth between battens. */
function battened(kit,x,y1,y0,front,back,colour,r){
  const n=7,q=.24,at=(u,v)=>{const f=front*(.8+.2*v),b=back*(.6+.4*Math.sin(Math.min(1,v*1.25)*Math.PI/2)),w=mix(f,-b,u);return [x+w*Math.cos(q),mix(mix(y1-(y1-y0)*.08,y1,u),y0,v),-w*Math.sin(q)+Math.sin(Math.PI*u)*(front+back)*.045+Math.abs(Math.sin(v*n*Math.PI))*.12*Math.sin(Math.PI*u)]}
  kit.using({kind:CLOTH,colour},()=>kit.sheet(12,35,at,PLAIN));kit.using({kind:WOOD,colour:tint('#5a3218')},()=>{for(let i=0;i<=n;i++)kit.bar([0,.5,1].map(u=>{const p=at(u,i/n);p[2]+=.05;return p}),r*(i===0||i===n?.55:.36),5)})
  // Sheets from every batten come together in two blocks; parrels hold the battens to the mast
  const {block,cord,paint}=partsOf(kit),low=[x-back*1.05,y0-.3,back*.3],mid=[x-back*1.02,mix(y0,y1,.3),back*.34];for(let i=1;i<=n;i++)kit.line(at(1,i/n),i>n/2?low:mid,rope);block(low,.12);block(mid,.12);cord(mid,low,.018)
  for(let i=0;i<=n;i++){const u=front/(front+back)*.9,p=at(u,i/n);paint(hemp,()=>kit.bar(range(7,j=>{const a=j/3*Math.PI;return [x-r*2+Math.cos(a)*r*1.7,p[1],Math.sin(a)*r*1.7]}),.02,3))}
  paint(hemp,()=>{for(const u of [0,1])kit.bar(range(22,i=>at(u,i/21)),.022,4)});for(const u of [.2,.4,.6,.8])for(let i=0;i<n;i++)kit.line(at(u,i/n),at(u,(i+1)/n),hemp)
}
/** Deck, houses, stern and bow of a junk. */
function junkDeck(kit,hull,{houses,masts,big,eye}){
  const {L,B,deckAt,half,top,s}=hull,{paint,railing,windlass,barrel,coil,chest,anchor,boat,hatch,leaves,windows,lantern}=partsOf(kit),red='#a33c26',gilt='#d6a03a',free=x=>masts.every(m=>Math.abs(m-x)>L*.035)
  for(const q of big?[.3,.2,.12,.04,-.04,-.14]:[.24,.05,-.08]){const x=q*L;if(free(x))hatch(x,deckAt(x),0,L*(big?.03:.055),B*.3)}
  for(const [q,l,w,h] of houses){ // posts, rolled roofs with a ridge, a rail round the walk
    const x=q*L,y=deckAt(x),o=l*L/2+.4,z=w*B/2+.5;paint(red,()=>{for(const e of [1,-1])for(let i=0;i<=4;i++)kit.tube(x+(i/4-.5)*l*L,e*(w*B/2+.03),.07,.07,y,y+h,{n:8})})
    paint('#5a6a4a',()=>{for(const e of [1,-1])for(let i=0;i<=Math.round(o*4.4);i++){const a=mix(-1,1,i/Math.round(o*4.4));kit.spar([x+a*o,y+h+.02,e*z],[x+a*(o-.4),y+h+.93,0],.05,.045,5)}});paint(gilt,()=>{kit.bar([[x-o+.3,y+h+1.12,0],[x-o+.55,y+h+.98,0],[x+o-.55,y+h+.98,0],[x+o-.3,y+h+1.12,0]],.08,6);for(const e of [1,-1])kit.bar([[x-o-.1,y+h+.1,e*z],[x-o+.2,y+h,e*z],[x+o-.2,y+h,e*z],[x+o+.1,y+h+.1,e*z]],.05,5)})
    paint('#4a1f14',()=>kit.box(x+l*L/2+.02,y,0,.06,h*.85,.8))
  }
  // Stern: carved board, windows, gallery and lantern
  const y=hull.h0*.62,W=(q,h,o)=>[hull.ends(h)[0]-o-.03,h,mix(-1,1,q)*half(0,h)];if(eye||big){windows(W,.1,.9,y,y+Math.min(1.1,hull.h0*.16),big?7:4,[-1,0,0],{wall:red,frame:gilt,pillars:tint(gilt),panes:[4,3]});paint(red,()=>kit.sheet(10,1,(u,v)=>{const p=W(u,hull.h0-.05,0);return [p[0]-.02,p[1]+v*B*.09*(1.3-Math.cos((u*2-1)*Math.PI/2)),p[2]]}));leaves(k=>W(mix(.1,.9,k),hull.h0*.88,.05),Math.round(B*.7),.2,tint(gilt))}
  for(const e of [1,-1]){const a=[hull.X0+.3,hull.h0,e*half(.02,hull.h0)*.94],x=hull.X0+L*.15,b=[x,top(s(x)),e*half(s(x),top(s(x)))*.95];railing(a,b,{h:.8,colour:red,baluster:true,n:Math.round(L*.35)})}
  lantern(hull.X0-.1,hull.h0+1.2,0,.28,[hull.X0+.3,hull.h0+.2,0])
  const w=L*.4;windlass(w,deckAt(w),Math.min(3,B*.36));if(!big)boat(-L*.0+(free(-L*.16)?-L*.16:-L*.2),deckAt(-L*.16)+.05,B*.2,L*.13,B*.13,{colour:'#8a5a30',seats:3})
  for(const [q,z] of [[.12,.3],[.15,.3],[.18,.3],[-.1,-.3],[-.13,-.3]])barrel(q*L,deckAt(q*L),z*B,.32);for(const [q,z] of [[.02,-.33],[.28,.2]])chest(q*L,deckAt(q*L),z*B,1.1,.6,.5,'#8f2a20');for(const x of masts)coil(x+.7,deckAt(x+.7),.5,.24)
  for(const e of [1,-1])anchor([L*.46,deckAt(L*.46)+.35,e*B*.2],[L*.46-L*.03-1.3,deckAt(L*.42)+.25,e*B*.24],{side:e,flat:[0,0,1]})
  // Holes in the rudder and the ropes that lift it
  const r=hull.ends(.4)[0];paint(dark,()=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(const e of [1,-1])kit.spar([r-L*(.012+.011*j),.35+i*.45,e*.1],[r-L*(.012+.011*j),.35+i*.45,e*.13],.07,undefined,4)})
  if(big)for(const e of [1,-1])for(let i=0;i<14;i++){const x=mix(-.25,.42,i/13)*L,p=hull.place(s(x),top(s(x))-.1,e,.08);paint(i%2?gilt:red,()=>kit.spar(p,[p[0],p[1],p[2]+e*.07],.5,.5,16))}
}
function junk(kit,{masts=[[52,42,44],[104,14,64],[150,38,46]],colour='#7c4526',tint:cloth='#b5653a',eye=true,flag=[['#d9352b','#f0c23b']]},id,size){
  const hull=hullOf(kit,{...drawn.junk,colour,castle:'#8a4a24'},size,{...byBuild.junk,rail:'#d6a03a'}),{L,B,k}=hull,big=L>50,{paint}=partsOf(kit)
  let height=0
  for(const [px,top,wide] of masts){const x=hull.at(px),y=hull.deckAt(x),y1=y+(118-top)*k*.92,r=L*.006+.06;height=Math.max(height,y1);kit.using({kind:WOOD,colour:tint('#7b5230')},()=>kit.spar([x,y-.3,0],[x,y1+.6,0],r*1.2,r*.7,14));paint(iron,()=>{for(let q=y+1.4;q<y1;q+=1.7)kit.tube(x,0,r*1.22,r*1.22,q,q+.1,{n:12,lid:false})});paint('#d6a03a',()=>kit.ball(x,y1+.68,0,r*.9,r*.8,r*.9,8));battened(kit,x+r*2,y1,y+L*.045,wide*k*.32,wide*k*.72,tint(cloth),r);shrouds(kit,hull,x-.3,y1*.92,{n:3,spread:L*.02})}
  const houses=big?[[-.41,.13,.62,2.6],[-.3,.08,.5,2.2]]:[[-.42,.12,.6,1.9]]
  for(const [q,l,w,h] of houses){const x=q*L,y=hull.deckAt(x);kit.using({kind:WINDOWS,colour:tint('#a33c26')},()=>kit.box(x,y,0,l*L,h,w*B));kit.using({kind:PAINT,colour:tint('#5f4a35')},()=>{const o=l*L/2+.4,z=w*B/2+.5;for(const s of [1,-1])kit.face([[x-o,y+h,s*z],[x+o,y+h,s*z],[x+o-.4,y+h+.9,0],[x-o+.4,y+h+.9,0]],null,[0,1,s])
    for(const e of [1,-1])kit.face([[x+e*o,y+h,z],[x+e*o,y+h,-z],[x+e*(o-.4),y+h+.9,0]],null,[e,0,0])})}
  junkDeck(kit,hull,{houses,masts:masts.map(m=>hull.at(m[0])),big,eye})
  if(eye)for(const s of [1,-1]){const p=hull.place(.93,hull.top(.93)*.72,s,.05),r=L*.011+.05;kit.using({kind:PAINT,colour:tint('#f7f3e8')},()=>kit.ball(...p,r,r,.07));kit.using({kind:PAINT,colour:dark},()=>kit.ball(p[0]+.05,p[1],p[2]+s*.05,r*.5,r*.5,.06))}
  kit.using({kind:PAINT,colour:tint('#a32c22')},()=>{const p=hull.place(1,hull.h1*.8,0);kit.box(p[0],p[1],0,.3,hull.h1*.28,B*.16)})
  kit.using({kind:WOOD,colour:oak},()=>{const x=hull.ends(.4)[0];kit.prism([[x-L*.045,-.12],[x,-.12],[x,.12],[x-L*.045,.12]],[[x-L*.03,-.1],[x-L*.0,-.1],[x-L*.0,.1],[x-L*.03,.1]],-.4,hull.h0*.55)})
  if(flag){const m=masts.reduce((a,b)=>b[1]<a[1]?b:a);flagAt(kit,[hull.at(m[0]),height+L*.06,0],L*.04,PENNANT,L*.055)}
  for(let i=0,n=big?26:10;i<n;i++){const x=mix(-L*.22,L*.4,i/(n-1));person(kit,x,hull.deckAt(x),(i%2?1:-1)*B*(.16+.06*(i%3)),['#2e4a66','#d9cfb2','#7a3b2a','#3f4f3a'][i%4],{hat:i%4?'#d9bf86':null,arm:i%5===2,skirt:i%3===0})}
  return {hull,height}
}
function dhow(kit,{masts=[[112,14,128],[56,40,72]],colour='#7b4d2a',tint:cloth='#f1e4c6',band='#e8dcc0'},id,size){
  const hull=hullOf(kit,{...drawn.dhow,colour,bands:[[3,3.5,band]],castle:'#7b4d2a'},size,byBuild.dhow),{L,B,k}=hull;let height=0
  for(const [px,top,wide] of masts){
    const x=hull.at(px),y=hull.deckAt(x),y1=y+(120-top)*k*.86,r=L*.006+.07,w=wide*k*.98,front=[x+w*.46,Math.max(y+.5,hull.top(hull.s(x+w*.44))+.4),.7],peak=[x-w*.36,y1+(y1-y)*.12,-.3];height=Math.max(height,peak[1])
    kit.using({kind:WOOD,colour:pine},()=>{kit.spar([x-.3,y-.3,0],[x+L*.025,y1*.93,0],r*1.2,r*.7,10);kit.bar([0,.25,.5,.75,1].map(u=>[mix(front[0]+.7,peak[0]-.5,u),mix(front[1]-.4,peak[1]+.4,u)+Math.sin(u*Math.PI)*L*.012,mix(front[2],peak[2],u)]),u=>r*.8*(1-.6*Math.abs(2*u-1)),7)})
    plainSail(kit,[peak,front,[peak[0]-.2,peak[1]-.4,peak[2]],[x-w*.44,Math.max(y+1.4,hull.top(hull.s(x-w*.42))+.5),w*.14]],{colour:tint(cloth),belly:.13})
    shrouds(kit,hull,x,y1*.9,{n:3,spread:L*.03,plain:true});const {block,cord,paint}=partsOf(kit),hung=[x+L*.02,y1*.9,0],yardAt=[mix(front[0]+.7,peak[0]-.5,.52),mix(front[1]-.4,peak[1]+.4,.52)+.1,.2];cord(hung,yardAt,.03);block(yardAt,.16);cord(hung,[x-L*.07,y+.2,.4],.022);block([x-L*.066,y+.9,.36],.13)
    paint(hemp,()=>{for(let i=0;i<16;i++){const u=(i+.5)/16,p=[mix(front[0]+.7,peak[0]-.5,u),mix(front[1]-.4,peak[1]+.4,u)+Math.sin(u*Math.PI)*L*.012,mix(front[2],peak[2],u)],q=[mix(front[0]+.7,peak[0]-.5,u+.006),mix(front[1]-.4,peak[1]+.4,u+.006)+Math.sin(u*Math.PI)*L*.012,mix(front[2],peak[2],u)];kit.spar(p,q,r*.9*(1-.6*Math.abs(2*u-1)),undefined,7)}})
    kit.line([x-w*.44,Math.max(y+1.4,hull.top(hull.s(x-w*.42))+.5),w*.14],hull.place(Math.max(.03,hull.s(x-w*.5)),hull.top(Math.max(.03,hull.s(x-w*.5))),1),rope)
  }
  dhowDeck(kit,hull,{id,masts:masts.map(m=>hull.at(m[0])),cabin:id==='dahabeah'})
  // Awning and stores
  if(id==='dahabeah')kit.using({kind:WINDOWS,colour:tint('#efe9da')},()=>{kit.box(-L*.26,hull.deckAt(-L*.26)-.2,0,L*.36,2.1,B*.62,{lidKind:DECK,lidColour:deckWood});for(const s of [1,-1])for(let i=0;i<7;i++)kit.using({kind:WOOD,colour:pine},()=>kit.spar([-L*.44+i*L*.06,hull.deckAt(-L*.26)+1.9,s*B*.3],[-L*.44+i*L*.06,hull.deckAt(-L*.26)+3.6,s*B*.3],.04));kit.using({kind:CLOTH,colour:tint('#f6efdc')},()=>kit.sheet(6,4,(u,v)=>[-L*.44+u*L*.36,hull.deckAt(-L*.26)+3.6+.25*Math.sin(v*Math.PI),(v-.5)*B*.64],PLAIN))})
  else kit.using({kind:PAINT,colour:tint('#a08457')},()=>{for(const [x,z,l] of [[.03,.12,.05],[.08,-.14,.06],[-.07,.1,.05],[.2,0,.05]])kit.box(x*L,hull.deckAt(x*L),z*B,l*L,.8,B*.2,{cut:.15})})
  for(let i=0;i<7;i++)person(kit,mix(-L*.42,L*.3,i/6),hull.deckAt(mix(-L*.42,L*.3,i/6))+(id==='dahabeah'&&i<4?1.9:0),(i%2?1:-1)*B*.16,['#efe9da','#c9b78a','#8a5a30'][i%3],{hat:'turban',skirt:true,legs:'#8a5a38',face:'#9a6a42',arm:i===3})
  if(id==='dahabeah')oarsAlong(kit,hull,L*.05,L*.33,6,{long:B*.7,y:hull.top(.6)})
  return {hull,height}
}
/** Carved stern, stitches, stores and gear of a dhow. */
function dhowDeck(kit,hull,{id,masts,cabin}){
  const {L,B,deckAt,top,place,half,s}=hull,{paint,leaves,barrel,coil,chest,windlass,hatch,anchor,boat,windows}=partsOf(kit),gilt='#d9b45a'
  if(id==='sewn')paint('#e0c79a',()=>{for(const side of [1,-1])for(let j=1;j<7;j++)for(let i=0;i<54;i++){const q=mix(.05,.95,i/53),y=top(q)*j/7;kit.spar(place(q,y-.07,side,.015),place(q+.0045,y+.07,side,.015),.014,.014,3)}})
  const w=(q,h,o)=>[hull.ends(h)[0]-o-.03,h,mix(-1,1,q)*half(0,h)],y=hull.h0*.6;if(!cabin&&hull.h0>1.8){windows(w,.14,.86,y,y+hull.h0*.2,3,[-1,0,0],{wall:'#6a3f20',frame:gilt,pillars:tint(gilt),panes:[2,3],arched:true});leaves(k=>w(mix(.12,.88,k),hull.h0*.9,.05),6,.13,tint(gilt))}
  // The long stem with its stripes
  const tip=[hull.X1+L*.02,hull.h1+L*.03,0];kit.using({kind:WOOD,colour:tint('#5a371d')},()=>kit.bar([[hull.ends(hull.h1*.6)[1],hull.h1*.6,0],[hull.X1,hull.h1,0],tip],.13,6));paint(gilt,()=>{kit.ball(...tip,.17,.17,.17,8);for(const d of [.35,.6])kit.ball(mix(hull.X1,tip[0],d),mix(hull.h1,tip[1],d),0,.16,.05,.16,8)})
  const r=hull.ends(hull.h0*.3)[0],t=.06;if(!cabin||L>10)kit.using({kind:WOOD,colour:oak},()=>{for(const e of [1,-1])kit.face([[hull.ends(-.3)[0],-.4,e*t],[hull.ends(-.3)[0]-L*.045,-.4,e*t],[r-L*.03,hull.h0*.4,e*t],[hull.ends(hull.h0*.62)[0]-L*.012,hull.h0*.66,e*t],[hull.ends(hull.h0*.62)[0],hull.h0*.66,e*t]],null,[0,0,e]);kit.face([[hull.ends(-.3)[0]-L*.045,-.4,-t],[hull.ends(-.3)[0]-L*.045,-.4,t],[r-L*.03,hull.h0*.4,t],[r-L*.03,hull.h0*.4,-t]],null,[-1,0,0])})
  if(cabin)return
  windlass(L*.36,deckAt(L*.36),B*.28);hatch(-L*.02,deckAt(-L*.02),0,1.6,1.4);boat(L*.02,deckAt(L*.02)+.02,-B*.24,L*.15,B*.14,{colour:'#8a5a30',seats:3});coil(L*.3,deckAt(L*.3),.5);coil(-L*.2,deckAt(-L*.2),-.6)
  for(const [q,z] of [[.14,.26],[.17,.27],[.2,.26],[-.14,.28]])kit.using({kind:PAINT,colour:tint('#b3683c')},()=>{const h=deckAt(q*L);kit.bar([0,.25,.5,.7,.85].map(d=>[q*L,h+d,z*B]),k=>[.12,.26,.27,.13,.16][Math.round(k*4)],10)})
  for(const z of [.25,-.25])chest(-.38*L,deckAt(-.38*L),z*B,.9,.5,.45);for(const e of [1,-1])anchor([L*.44,deckAt(L*.44)+.2,e*.35],[L*.38,deckAt(L*.38)+.15,e*.4],{side:e,flat:[0,0,1]})
  person(kit,-L*.45,deckAt(-L*.45),.3,'#efe9da',{hat:'turban',hold:true,dir:-1,skirt:true})
}
function boat(kit,{sail:cloth,colour='#e9e2d0',band='#2f5f8f',crew=5,mast=2,rowers=true,mark,deck},id,size){
  const covered=!!deck||id==='frederik'||id==='brigantine',hull=hullOf(kit,{...drawn.boat,colour,bands:band?[[1,4.5,band]]:[]},size,{...byBuild.boat,vh:id==='frederik'?.34:id==='strug'||id==='brigantine'?.55:.72,open:!covered,draught:.07,entry:id==='frederik'?.3:.5}),{L,B,k}=hull;let height=hull.h1+1
  if(cloth)for(const [px,top] of id==='frederik'?[[56,60],[104,34],[146,56]]:mast===2?[[72,52],[122,38]]:[[104,30]]){
    const x=hull.at(px),y1=(150-top)*k*.86,r=L*.006+.025,w=36*k,y=Math.max(.1,hull.low*.4);height=Math.max(height,y1)
    kit.using({kind:WOOD,colour:pine},()=>kit.spar([x,y,0],[x,y1,0],r,r*.6));const q=.25,s=(u,h)=>[x-.06-u*Math.cos(q),h,u*Math.sin(q)]
    plainSail(kit,[s(0,y1*.86),s(0,hull.top(.5)+L*.05),s(w*.85,y1*1.02),s(w,hull.top(.5)+L*.06)],{colour:tint(cloth),map:mark?MARKED:PLAIN})
    kit.using({kind:WOOD,colour:pine},()=>kit.spar(s(-.05,y1*.85),s(w*.9,y1*1.04),r*.55));for(const side of [1,-1])for(const d of [-.03,.04]){const p=hull.place(hull.s(x+d*L),hull.top(hull.s(x)),side);kit.line([x,y1*.9,0],p,rope)}
  }
  if(cloth){const x=hull.at(mast===2?122:104),a=[x+.06,height*.78,0],b=[hull.X1-.1,hull.h1+.1,0];plainSail(kit,[a,b,a,[x+k*14,hull.top(.6)+L*.05,k*5]],{colour:tint(cloth),belly:.07});kit.line(a,b,rope)}
  boatGear(kit,hull,{covered,colour,rowers,cloth,deck,crew,id})
  if(!covered)kit.using({kind:WOOD,colour:tint('#a87b4a')},()=>{const n=Math.max(4,crew);for(let i=0;i<n;i++){const x=mix(-L*.34,L*.3,i/(n-1)),h=hull.top(hull.s(x))*.66;kit.box(x,h,0,Math.min(.28,L*.035),.045,hull.half(hull.s(x),h)*1.88)}
    for(let i=0;i<15;i++){const x=mix(-L*.42,L*.4,i/14);for(const s of [1,-1]){const at=h=>hull.place(hull.s(x),h,s,-.03);kit.spar(at(hull.low*.3),at(hull.top(hull.s(x))-.03),.02,.02,4)}}})
  if(deck)kit.using({kind:CLOTH,colour:tint(deck)},()=>kit.sheet(14,6,(u,v)=>{const x=mix(-L*.18,L*.46,u),h=hull.top(hull.s(x)),w=hull.half(hull.s(x),h);return [x,h+.12*Math.sin(v*Math.PI)*B*.4+.02,(v-.5)*2*w]},PLAIN))
  if(id==='powell')kit.using({kind:PAINT,colour:tint('#8a5a30')},()=>{kit.box(-.1,hull.low*.9,0,.4,.5,.45);kit.box(-.27,hull.low*.9+.5,0,.06,.45,.45)})
  if(id==='frederik')kit.using({kind:WINDOWS,colour:tint('#c9a56a')},()=>{kit.box(-L*.34,hull.deckAt(-L*.34),0,L*.2,2.4,B*.6,{lidKind:DECK,lidColour:deckWood})})
  const coats=['#7a3b2a','#2e4a66','#6a6a4a','#3a3a3f']
  for(let i=0;i<crew;i++){const x=mix(-L*(deck?.34:.36),L*(deck&&crew<3?-.24:.28),i/Math.max(1,crew-1));person(kit,x,covered?hull.deckAt(x)-(deck?.45:0):hull.top(hull.s(x))*.55,rowers?(i%2?1:-1)*B*.14:0,coats[i%4],{sit:!covered||!!deck,hat:i?['cap',undefined,'#4a3826'][i%3]:'#3b2f22',hold:rowers,dir:rowers&&i?-1:1,near:!covered})}
  if(rowers)oarsAlong(kit,hull,-L*.3,L*.25,Math.max(3,crew),{long:B*1.15,y:hull.top(.5),colour:'#d9b27b'})
  kit.using({kind:WOOD,colour:oak},()=>{const x=hull.ends(.1)[0];if(rowers)kit.spar([hull.X0+.4,hull.h0+.12,0],[hull.X0-L*.14,-.05,.1],.035);else kit.prism([[x-L*.045,-.03],[x,-.03],[x,.03],[x-L*.045,.03]],[[hull.X0-L*.035,-.03],[hull.X0,-.03],[hull.X0,.03],[hull.X0-L*.035,.03]],-.25,hull.h0+.08)})
  return {hull,height}
}
/** Planks, gunwale, rowlocks and gear of an open boat. */
function boatGear(kit,hull,{covered,colour,rowers,cloth,deck,crew,id}){
  const {L,B,top,place,half,s}=hull,{paint,barrel,coil,chest,windlass,hatch}=partsOf(kit),big=L>12
  clinker(kit,hull,big?6:5,tint(colour,.55),big?.02:.009)
  paint(tint(colour,.5),()=>{for(const side of [1,-1])for(const over of [.02,-.05])kit.bar(range(25,i=>{const q=mix(.01,.99,i/24);return hull.place(q,top(q)+.012,side,over)}),L*.0022+.008,4);for(const e of [0,1])kit.bar(range(9,i=>{const h=e?hull.h1:hull.h0,y=mix(-.1,h+.06,i/8);return [hull.ends(Math.min(y,h))[e]+(e?.02:-.02),y,0]}),L*.002+.02,6)})
  if(covered){
    if(deck)return
    for(const q of [.12,-.1])hatch(q*L,hull.deckAt(q*L),0,L*.05,B*.25);windlass(L*.36,hull.deckAt(L*.36),B*.28,.16);for(const [q,z] of [[.22,.25],[.25,.25],[-.2,-.25]])barrel(q*L,hull.deckAt(q*L),z*B,.26);coil(L*.3,hull.deckAt(L*.3),-.4);if(id==='frederik')for(const side of [1,-1])for(const q of [-.1,.05,.2,.3])partsOf(kit).swivel(place(s(q*L),top(s(q*L)),side,-.05),side);return
  }
  const low=hull.low*.34,at=q=>hull.top(q+.5)*.5
  // Bottom boards, knees at the thwarts, rowlocks, a cask, a baler and a rope
  kit.using({kind:WOOD,colour:tint('#b8925c')},()=>{for(let i=-2;i<3;i++)kit.box(-L*.02,low+.01,i*B*.085,L*.6,.018,B*.07);const n=Math.max(4,crew);for(let i=0;i<n;i++){const x=mix(-L*.34,L*.3,i/(n-1)),h=top(s(x))*.66;kit.spar([x,low,0],[x,h,0],.025,.025,5);for(const e of [1,-1])kit.bar([place(s(x),h+.04,e,-.12),place(s(x),h+.06,e,-.04),place(s(x),top(s(x))-.02,e,-.02)],.018,4)}})
  if(rowers)paint(iron,()=>{const n=Math.max(3,crew);for(let i=0;i<n;i++)for(const e of [1,-1]){const x=mix(-L*.3,L*.25,i/(n-1)),p=place(s(x),top(s(x)),e,-.01);for(const d of [-.045,.045])kit.spar([p[0]+.05+d,p[1],p[2]],[p[0]+.05+d*1.3,p[1]+.1,p[2]],.009,.009,4)}})
  barrel(L*.36,low+.02,0,Math.min(.17,B*.09),true);coil(L*.3,low+.03,B*.08,Math.min(.17,B*.09));if(!cloth)return;chest(-L*.2,low+.02,B*.12,.55,.32,.26);kit.using({kind:WOOD,colour:pine},()=>{for(const z of [-.2,.2])kit.spar([-L*.3,at(-.3)+.12,z*B],[L*.22,at(.2)+.14,z*B],.022,.018,5)})
}
function canoe(kit,{colour='#c98d4e',crew=['#b3382a','#2f5f8f','#e0b545','#3f7a4a'],seams=true,dug},id,size){
  const spec={...drawn[dug?'dug':'canoe'],colour},hull=hullOf(kit,spec,size,{vh:.72,entry:.5,full:1.9,transom:0,home:dug?0:.12,open:true,draught:.05,inside:dug?'#5f3c20':'#b98a52',rail:dug?'#5a371d':'#e0c08a',floor:dug?'#5f3c20':'#c79a5e'},{}),{L,B}=hull
  if(!dug)kit.using({kind:WOOD,colour:tint('#d9b27b')},()=>{for(const q of [-.36,-.18,0,.18,.36]){const y=hull.top(q+.5)-.02;kit.box(q*L,y-.03,0,.07,.04,hull.half(q+.5,y)*1.98)}for(let i=0;i<22;i++)for(const s of [1,-1]){const q=mix(.07,.93,i/21);kit.spar(hull.place(q,hull.low*.3,s,-.02),hull.place(q,hull.top(q)-.02,s,-.02),.018,.018,4)}})
  crew.forEach((coat,i)=>{const x=mix(-L*.33,L*.33,i/Math.max(1,crew.length-1)),s=i%2?1:-1,y=hull.low*.35;person(kit,x,y-.1,0,coat,{sit:true,hat:dug?'#d9bf86':undefined,hold:true,near:true,dir:1,face:'#a8703f',legs:'#8a6a42'});kit.using({kind:WOOD,colour:tint('#8a5a30')},()=>{const a=[x+.25,y+1,s*.05],b=[x+.05,.05,s*(B*.5+.32)];kit.spar(a,b,.022);kit.spar(b,[b[0]-.02,-.25,b[2]+s*.07],.022,.08,6)})})
  const {paint,coil}=partsOf(kit);if(!dug){ // the lashing of the rim, and seams sealed with resin
    paint('#e9d2a0',()=>{for(const side of [1,-1])for(let i=0;i<40;i++){const q=mix(.04,.96,i/39),p=hull.place(q,hull.top(q)+.005,side,0);kit.spar([p[0]-.018,p[1],p[2]],[p[0]+.018,p[1],p[2]],.032,.032,6)}});paint('#2e1a0f',()=>{for(const side of [1,-1])for(const q of [.12,.3,.5,.7,.88])kit.bar(range(6,i=>hull.place(q,mix(-.03,hull.top(q)-.03,i/5),side,.008)),.011,3)})
    kit.using({kind:WOOD,colour:tint('#d9b27b')},()=>{for(let i=0;i<9;i++){const z=(i/8-.5)*hull.B*.55;kit.bar(range(9,j=>[mix(-.36,.36,j/8)*L,hull.low*.3+.008,z*Math.sin(mix(.18,.82,j/8)*Math.PI)]),.01,3)}})
  }else paint('#4a2d18',()=>{for(const side of [1,-1])for(const d of [.07,.12])kit.bar(range(21,i=>{const q=mix(.05,.95,i/20);return hull.place(q,hull.top(q)-d,side,.006)}),.01,3)});coil(L*.38,hull.low*.36,0,.12)
  kit.using({kind:PAINT,colour:tint('#8f7a55')},()=>{for(const q of [-.24,.02,.22])kit.box(q*L,hull.low*.3,B*.1,.5,.4,B*.42,{cut:.08})})
  return {hull,height:hull.h1+.8}
}
function reedBundle(kit,at,r,ties,colour='#d8ab52'){
  kit.using({kind:REED,colour:tint(colour)},()=>kit.bar(Array.from({length:33},(_,i)=>at(i/32)),u=>r*(.3+.7*Math.sin(Math.PI*Math.min(1,Math.max(0,.09+.82*u)))**.55),14))
  kit.using({kind:PAINT,colour:tint('#7a5316')},()=>{for(let i=1;i<ties;i++){const u=i/ties,p=at(u),q=at(u+.004);kit.spar(p,q,r*(.33+.7*Math.sin(Math.PI*Math.min(1,.09+.82*u))**.55),undefined,14)}})
}
function reed(kit,{mark,colour,ends=82,masts=1,cabins=1},id,[L,B]){
  const rise=L*(ends<80?.24:.2),shape=u=>.16*L*0+rise*Math.abs(2*u-1)**4.2
  for(const [z,r,y] of [[-.25,.24,.02],[.25,.24,.02],[0,.12,.17]])reedBundle(kit,u=>[(u-.5)*L*1.02,y*B+shape(u),z*B*(1-.86*Math.abs(2*u-1)**3)],r*B,L>15?22:15)
  const deck=B*.27
  kit.using({kind:REED,colour:tint('#d9b871')},()=>{for(let i=0;i<cabins;i++){const x=cabins===2?(i?.13:-.2)*L:-.18*L,l=cabins===2?L*.2:L*.3;kit.sheet(8,12,(u,v)=>{const a=(v-.5)*Math.PI;return [x+(u-.5)*l,deck+B*.36*Math.cos(a)**.7,B*.3*Math.sin(a)]});for(const s of [1,-1])kit.face(Array.from({length:13},(_,j)=>{const a=(j/12-.5)*Math.PI;return [x+s*l/2,deck+B*.36*Math.max(0,Math.cos(a))**.7,B*.3*Math.sin(a)]}),null,[s,0,0]);kit.using({kind:PAINT,colour:tint('#4a3014')},()=>kit.box(x+l*.505,deck,0,.04,B*.24,B*.16))}})
  const x=cabins===2?0:.07*L,top=L*.72,r=.075+L*.002;kit.using({kind:WOOD,colour:pine},()=>{for(const s of [1,-1])kit.spar([x,deck-.2,s*B*.36],[x+.1,top,s*.12],r,r*.7);for(let i=1;i<7;i++){const h=mix(deck,top,i/8);kit.spar([x,h,-B*.36*(1-i/8)],[x,h,B*.36*(1-i/8)],.03,.03,5)}})
  squareSail(kit,x+.25,top*.96,deck+L*.17,(masts===2?.62:.48)*L*1.05,(masts===2?.48:.4)*L,{colour:colour?tint(colour):tint(id==='ra'?'#ecdcb4':'#f0e3c4'),map:mark?MARKED:PLAIN,belly:.16,yard:.07})
  for(const [a,b] of [[-.42,-1],[-.42,1],[.44,1],[.44,-1]])kit.line([x+.1,top-.1,0],[a*L,deck+shape(a+.5)*.8,b*B*.2],rope)
  kit.using({kind:WOOD,colour:pine},()=>{for(const s of [1,-1]){kit.spar([-L*.38,deck+1.5,s*B*.22],[-L*.46,-.35,s*B*.34],.06);kit.box(-L*.462,-.3,s*B*.34,.4,.8,.06)}kit.box(-L*.39,deck+.6,0,.2,.12,B*.6)})
  ;['#2f5f8f','#c8302a','#e0b545','#6a6a4a','#8a5a30'].forEach((coat,i)=>person(kit,[-.4,-.02,.2,.27,.32][i]*L,deck+.02,[0,.24,-.12,.14,-.05][i]*B,coat))
  kit.using({kind:PAINT,colour:tint('#a27b4c')},()=>{for(const [a,b] of [[.16,.2],[.24,-.2],[.36,.02]])kit.box(a*L,deck,b*B,.6,.4,.5)})
  const {paint,coil,cord}=partsOf(kit);for(const [a,b] of [[.13,-.2],[.31,.14],[.3,-.08]]){paint('#b3683c',()=>kit.bar([0,.2,.4,.55,.68].map(d=>[a*L,deck+d,b*B]),k=>[.1,.2,.21,.1,.12][Math.round(k*4)],10));coil(a*L-.6,deck,b*B,.17)}
  // Ropes that bind the bundles to each other, and the rail of the steering bridge
  paint('#8a6220',()=>{for(let i=0;i<13;i++){const u=mix(.14,.86,i/12),x=(u-.5)*L*1.02,y0=shape(u)+B*.24;for(const s of [1,-1])kit.bar([[x,y0+B*.02,0],[x,y0+B*.02,s*B*.14],[x,y0-B*.03,s*B*.36],[x,y0-B*.14,s*B*.47]],.028,4)}});kit.using({kind:WOOD,colour:pine},()=>{for(const s of [1,-1]){kit.bar([[-L*.44,deck+1.55,s*B*.3],[-L*.34,deck+1.55,s*B*.3]],.035,5);for(const x of [-.44,-.34])kit.spar([x*L,deck-.1,s*B*.3],[x*L,deck+1.55,s*B*.3],.04,.035,5)}kit.spar([-L*.44,deck+1.55,-B*.3],[-L*.44,deck+1.55,B*.3],.035,.035,5)});for(const s of [1,-1])cord([x+.1,top-.1,0],[-.3*L,deck+shape(.2)*.8,s*B*.36],.018)
  return {L,B,height:top,plain:true}
}
function raft(kit,look,id,[L,B]){
  const r=B/9.4/2*1.02,colours=['#c99f5e','#b98c4c','#d0a767'];for(let i=0;i<9;i++){const z=(i-4)*2*r*1.02,long=L*(1-.045*Math.abs(i-4));kit.using({kind:WOOD,colour:tint(colours[i%3])},()=>{kit.spar([-long/2+.35,r*.35,z],[long/2-.7,r*.35,z],r,r,12);kit.spar([long/2-.7,r*.35,z],[long/2,r*.5,z],r,r*.45,12)})}
  const y=r*1.35;kit.using({kind:WOOD,colour:tint('#a87b45')},()=>{for(let i=0;i<9;i++)kit.spar([mix(-L*.43,L*.36,i/8),y,-B*.52],[mix(-L*.43,L*.36,i/8),y,B*.52],.12,.12,7)})
  kit.using({kind:REED,colour:tint('#d6b873')},()=>{kit.box(-L*.13,y+.1,0,L*.62,.06,B*.72)})
  // Hut of bamboo with a roof of banana leaves
  const hx=-L*.12,hz=B*.1,hl=4.2,hw=2.5,h0=y+.16;kit.using({kind:REED,colour:tint('#c9a35c')},()=>kit.box(hx,h0,hz,hl,1.15,hw,{lid:false}));kit.using({kind:REED,colour:tint('#7e8f45')},()=>{for(const s of [1,-1])kit.face([[hx-hl/2-.35,h0+1.05,hz+s*(hw/2+.35)],[hx+hl/2+.35,h0+1.05,hz+s*(hw/2+.35)],[hx+hl/2+.35,h0+1.75,hz],[hx-hl/2-.35,h0+1.75,hz]],null,[0,1,s])})
  kit.using({kind:REED,colour:tint('#c9a35c')},()=>{for(const s of [1,-1])kit.face([[hx+s*hl/2,h0+1.1,hz-hw/2],[hx+s*hl/2,h0+1.1,hz+hw/2],[hx+s*hl/2,h0+1.72,hz]],null,[s,0,0])});kit.using({kind:PAINT,colour:[.03,.02,.012]},()=>kit.box(hx-.3,h0,hz+hw/2,1.1,1,.03))
  const {paint,coil,chest,cord}=partsOf(kit)
  paint('#8f7444',()=>{for(let i=0;i<9;i++){const x=mix(-L*.43,L*.36,i/8);for(let j=0;j<9;j++){const z=(j-4)*2*r*1.02;if(Math.abs(x)>L*(.49-.0225*Math.abs(j-4)))continue;for(const d of [-.07,.07])kit.bar(range(9,q=>{const a=q/4*Math.PI;return [x+d+Math.sin(a)*.05,r*.35+Math.cos(a)*r*1.05+(Math.cos(a)>0?.09:0),z+Math.sin(a)*r*1.05]}),.022,3)}}})
  kit.using({kind:REED,colour:tint('#b8944e')},()=>{for(let i=0;i<34;i++){const x=mix(-.43,.17,i/33)*L;kit.spar([x,y+.17,-B*.35],[x,y+.17,B*.35],.035,.035,5)}});paint('#8a6a34',()=>{for(const s of [1,-1])for(let i=0;i<9;i++)kit.spar([hx+(i/8-.5)*hl,h0,hz+s*(hw/2+.02)],[hx+(i/8-.5)*hl,h0+1.15,hz+s*(hw/2+.02)],.035,.035,5)});kit.using({kind:REED,colour:tint('#6f8340')},()=>{for(const s of [1,-1])for(let i=0;i<15;i++)kit.bar([[hx+(i/14-.5)*(hl+.7),h0+1,hz+s*(hw/2+.42)],[hx+(i/14-.5)*(hl+.7),h0+1.42,hz+s*(hw/4+.2)],[hx+(i/14-.5)*(hl+.7),h0+1.8,hz]],.07,4)})
  for(const [a,b] of [[.24,.05],[.3,.22],[-.4,.3]])coil(a*L,y+.12,b*B,.24);chest(L*.27,y+.12,-B*.05,.8,.5,.4,'#6b6f5a');chest(-L*.33,y+.12,B*.2,.7,.45,.4)
  const mx=L*.11,top=8.8;kit.using({kind:WOOD,colour:tint('#8a5c36')},()=>{for(const s of [1,-1])kit.spar([mx,y,s*B*.3],[mx,top,s*-.12],.1,.075);for(let i=1;i<9;i++){const h=mix(y,top,i/10);kit.spar([mx,h,-B*.3*(1-i/10)],[mx,h,B*.3*(1-i/10)],.03,.03,5)};kit.tube(mx,0,.35,.35,top-.35,top-.25,{n:10})})
  squareSail(kit,mx+.2,top-.8,h0+1.75,5.5,5.5,{colour:tint('#efe0bd'),map:MARKED,belly:.14,yard:.075});flagAt(kit,[mx,top+1.1,0],.7,PENNANT,1.2)
  kit.using({kind:WOOD,colour:pine},()=>{kit.spar([-L*.36,y+1,.1],[-L*.62,-.1,.3],.08);kit.box(-L*.63,-.25,.3,.7,.35,.12);kit.box(-L*.45,y+.1,0,.4,.7,B*.5);for(const z of [-.7,.7,1.5])kit.box(L*.25,-.3,z,.5,y+.8,.05)})
  for(const [a,b] of [[-.46,1],[-.46,-1],[.42,1],[.42,-1]])cord([mx,top-.3,0],[a*L,y,b*B*.42],.018)
  ;['#3d6ea0','#efe9da','#7a3b2a','#6a6a4a','#c79a5a','#2e4a66'].forEach((coat,i)=>person(kit,[-.41,-.05,.2,.3,.34,.02][i]*L,y+.12,[.0,-.36,.2,-.2,.1,-.3][i]*B,coat,{sit:i%3===2,near:true}))
  kit.using({kind:PAINT,colour:tint('#a27b4c')},()=>{for(const [a,b] of [[.16,.32],[.2,-.34],[-.3,-.34],[-.18,-.33]])kit.box(a*L,y+.12,b*B,.8,.45,.55)});kit.using({kind:PAINT,colour:tint('#3f7d3f')},()=>kit.ball(L*.37,y+.4,0,.3,.4,.3))
  return {L,B,height:top+1,plain:true}
}
function doubleCanoe(kit,look,id,[L,B]){
  for(const side of [1,-1]){
    const at=(u,v)=>{const s=2*u-1,a=(v-.5)*Math.PI*1.06,w=B*.115*Math.sqrt(Math.max(.002,1-Math.abs(s)**2.8)),sheer=.95+1.05*Math.abs(s)**3.4;return [s*L*.5,sheer-(sheer+.55)*Math.cos(a)*(1-.35*Math.abs(s)**6),side*B*.37+w*Math.sign(a)*Math.abs(Math.sin(a))**.7]}
    kit.using({kind:WOOD,colour:tint('#8a4f27')},()=>kit.sheet(40,16,at));kit.using({kind:PAINT,colour:tint('#e9d6a4')},()=>{for(const v of [0,1])kit.bar(Array.from({length:21},(_,i)=>at(i/20,v)),.05,6)})
    kit.using({kind:PAINT,colour:tint('#c98a4a')},()=>{const p=[];for(let i=0;i<=20;i++){const a=at(.06+.88*i/20,1);p.push([a[0],a[1]-.06,a[2]])}for(let i=20;i>=0;i--){const a=at(.06+.88*i/20,0);p.push([a[0],a[1]-.06,a[2]])}for(let i=0;i<20;i++)kit.face([p[i],p[i+1],p[40-i],p[41-i]],null,[0,1,0])})
    kit.using({kind:WOOD,colour:tint('#6f3f1d')},()=>{for(const e of [1,-1])kit.bar([[e*L*.485,1.75,side*B*.37],[e*L*.515,2.5,side*B*.37],[e*L*.5,3,side*B*.37]],u=>.12-.05*u,7)})
  }
  const y=1.25;kit.using({kind:WOOD,colour:tint('#a87b45')},()=>{for(let i=0;i<8;i++)kit.spar([mix(-L*.31,L*.25,i/7),y,-B*.5],[mix(-L*.31,L*.25,i/7),y,B*.5],.08)});kit.using({kind:DECK,colour:tint('#c39a5e')},()=>kit.box(-L*.03,y+.07,0,L*.6,.08,B*.52))
  kit.using({kind:CLOTH,colour:tint('#e0cfa0')},()=>{for(const s of [1,-1])kit.sheet(6,4,(u,v)=>[-L*.28+u*L*.5,y+.2+v*.75,s*(B*.47-v*.95)],PLAIN)})
  const {paint,coil,cord,chest}=partsOf(kit);paint('#e6d3a0',()=>{for(let i=0;i<8;i++)for(const s of [1,-1])for(const d of [-.08,0,.08]){const x=mix(-L*.31,L*.25,i/7)+d;kit.bar([[x,y+.09,s*B*.29],[x+.03,y-.25,s*B*.27],[x,y-.3,s*B*.37],[x-.03,y-.25,s*B*.47],[x,y+.09,s*B*.45]],.022,4)}})
  kit.using({kind:WOOD,colour:tint('#a87b45')},()=>{for(const s of [1,-1]){for(let i=0;i<9;i++)kit.spar([mix(-.31,.25,i/8)*L,y+.1,s*B*.26],[mix(-.31,.25,i/8)*L,y+.85,s*B*.26],.03,.03,5);kit.bar([[-.31*L,y+.85,s*B*.26],[.25*L,y+.85,s*B*.26]],.035,5)}});for(let i=0;i<9;i++)kit.line([mix(-.33,.27,i/8)*L,y+.12,-B*.26],[mix(-.33,.27,i/8)*L,y+.12,B*.26],hemp);coil(-.05*L,y+.15,.5,.22);coil(.2*L,y+.15,-.4,.22);chest(.03*L,y+.15,-.5,.8,.45,.4)
  let height=0;for(const [q,h] of [[-.16,8.2],[.13,9.6]]){
    const x=q*L;height=Math.max(height,h);kit.using({kind:WOOD,colour:pine},()=>kit.spar([x,y,0],[x,h,0],.1,.06));const foot=[x+1.1,y+.55,.25]
    // Claw sails: two curved spars that meet at the foot
    const luff=u=>[x+1.1-u*1.7+Math.sin(u*Math.PI)*1.1,mix(y+.55,h+1.3,u),.25-.35*u],leech=u=>[x+1.1-u*4.1-Math.sin(u*Math.PI)*1.1,mix(y+.55,h*.93,u**1.25),.25+u*1.5]
    kit.using({kind:CLOTH,colour:tint('#b5492d')},()=>kit.sheet(14,16,(u,v)=>{const a=luff(1-v),b=leech(1-v),s=Math.sin(u*Math.PI);return [mix(a[0],b[0],u),mix(a[1],b[1],u)-s*(1-v)**3*1.5,mix(a[2],b[2],u)+s*.5*Math.sin(Math.PI*(1-v)*.9+.1)]},PLAIN));kit.using({kind:WOOD,colour:pine},()=>{kit.bar(Array.from({length:12},(_,i)=>luff(i/11)),.055,6);kit.bar(Array.from({length:12},(_,i)=>leech(i/11)),.05,6)})
    for(const [a,b] of [[-.3,1],[-.3,-1],[.3,1],[.3,-1]])cord([x,h*.94,0],[a*L+x*.3,1.1,b*B*.4],.015)
  }
  kit.using({kind:WOOD,colour:pine},()=>{kit.spar([-L*.32,y+1.3,0],[-L*.46,-.2,0],.06,.1)});['#d8b23c','#b3382a','#2f5f8f','#efe9da','#3f7a4a','#7a3b2a'].forEach((coat,i)=>person(kit,mix(-L*.3,L*.24,i/5),y+.15,(i%2?1:-1)*B*.12,coat))
  return {L,B,height:height+1.3,plain:true}
}
function dinghy(kit,look,id,[L,B]){
  const r=.21,path=[];for(let i=0;i<=28;i++){const a=mix(-1.75,1.75,i/28),c=Math.cos(a),s=Math.sin(a);path.push([mix(-L*.12,L*.46,Math.max(0,c)**.75)*(c>0?1:0)+(c<=0?-L*.12+c*L*.3/.18*.18*1:0),r*.75+.28*Math.max(0,c)**3,s*B*.4*(1-.25*Math.max(0,c)**2)])}
  const port=[[-L*.5,.16,-B*.4],[-L*.3,.16,-B*.4],...path.filter(p=>p[0]>-L*.2),[-L*.3,.16,B*.4],[-L*.5,.16,B*.4]];kit.using({kind:PAINT,colour:tint('#8f9aa3')},()=>{kit.bar(port,u=>r*(u<.05||u>.95?.55:1),14)});kit.using({kind:PAINT,colour:tint('#e9edf0')},()=>{for(let i=3;i<port.length-3;i+=5){const [a,b]=[port[i],port[i+1]];kit.spar(a,a.map((v,j)=>mix(v,b[j],.12)),r*1.02,undefined,14)}})
  kit.using({kind:DECK,colour:tint('#b08a55')},()=>kit.box(-L*.08,.06,0,L*.72,.05,B*.6));kit.using({kind:WOOD,colour:tint('#8a5c36')},()=>kit.box(-L*.43,.08,0,.05,.42,B*.62))
  const x=L*.12,top=2.9;kit.using({kind:METAL,colour:tint('#c7ccd0')},()=>kit.spar([x,.1,0],[x,top,0],.035));plainSail(kit,[[x-.03,top*.82,0],[x-.03,.55,0],[x-1.25,top*1.05,.25],[x-1.6,.62,.4]],{colour:tint('#f6edd6')});kit.using({kind:WOOD,colour:pine},()=>kit.spar([x,top*.8,0],[x-1.32,top*1.07,.26],.02));kit.line([x,top*.9,0],[L*.44,.45,0],rope);for(const s of [1,-1])kit.line([x,top*.9,0],[-.2,.3,s*B*.4],rope)
  person(kit,-L*.28,.02,0,'#d06a2a',{sit:true,near:true,dir:1,hold:true,hat:'#efe9da'});kit.using({kind:CLOTH,colour:tint('#d8cdb2')},()=>kit.sheet(6,6,(u,v)=>[L*(.2+.22*u),.36+.22*Math.sin(v*Math.PI)+.12*u,(v-.5)*B*.62*(1-.35*u)],PLAIN))
  return {L,B,height:top,plain:true}
}
function submarine(kit,look,id,[L,B]){
  // Most of the hull lies under water; only its back and the sail show.
  const hull=u=>{const s=2*u-1;return B/2*(s>0?Math.sqrt(Math.max(0,1-Math.max(0,(s-.72)/.28)**2.2)):Math.sqrt(Math.max(0,1-Math.max(0,(-s-.35)/.65)**1.9)))},drop=-B*.18
  kit.using({kind:PAINT,colour:tint('#2f363c')},()=>kit.sheet(60,22,(u,v)=>{const r=hull(u),a=v*2*Math.PI;return [(u-.5)*L,drop+r*Math.cos(a),r*Math.sin(a)]}));kit.using({kind:PAINT,colour:tint('#444d54')},()=>kit.sheet(40,4,(u,v)=>{const q=.12+u*.8,w=B*.23*Math.min(1,hull(q)/B*2.4);return [(q-.5)*L,drop+Math.sqrt(Math.max(.01,hull(q)**2-((v-.5)*2*w)**2))+.55*Math.sin(Math.PI*Math.min(1,u*8+.05))**.2*Math.min(1,(1-u)*9),(v-.5)*2*w]}))
  const y=B/2+drop+.3,sail=[[-.02,.0],[-.035,1],[-.1,1.05],[-.155,0]];const x=L*.12,oval=(l,w,cx)=>Array.from({length:20},(_,i)=>{const a=i/20*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return [cx+l/2*Math.sign(c)*Math.abs(c)**.8,w/2*s]})
  kit.using({kind:PAINT,colour:tint('#333b41')},()=>kit.prism(oval(9.6,2.6,x),oval(8.4,2.1,x-.3),y-.6,y+5.2));kit.using({kind:PAINT,colour:tint('#59646b')},()=>{kit.box(x+2.6,y+5.2,0,1.6,.5,1.4,{cut:.3});for(const s of [1,-1])kit.box(-L*.0+x+L*.0+30*0,y+2.6,s*0,.01,.01,.01)})
  kit.using({kind:METAL,colour:tint('#8a959c')},()=>{kit.spar([x+.6,y+5,0],[x+.6,y+10.5,0],.16);kit.spar([x-.6,y+5,0],[x-.6,y+9.2,0],.22);kit.spar([x-1.8,y+5,.3],[x-1.8,y+7.6,.3],.12);kit.box(x-1.8,y+7.6,.3,.3,.9,2.2);kit.spar([x-3,y+5,0],[x-3,y+8.4,0],.09)})
  const digits={5:['111','100','111','001','111'],7:['111','001','010','010','010'],1:['010','110','010','010','111']};kit.using({kind:PAINT,colour:tint('#f4f4ee')},()=>{for(const s of [1,-1])[...'571'].forEach((d,i)=>digits[d].forEach((row,r)=>[...row].forEach((q,c)=>{if(q==='1')kit.box(x-s*((i-1)*1.5+(c-1)*.36)*-1,y+3.6-r*.36,s*1.2,.36,.36,.14)})))})
  kit.using({kind:PAINT,colour:tint('#2f363c')},()=>{kit.box(-L*.465,-.8,0,3.4,4.2,.3);for(const s of [1,-1])kit.box(L*.35,.4,s*2.6,1.6,.2,2.6)});for(const s of [1,-1])kit.line([x+3.4,y+5.2,0],[L*.46,y-1.6,0],rope);kit.line([x-4,y+5.2,0],[-L*.44,2.4,0],rope)
  for(let i=0;i<4;i++)person(kit,x+1.6-i*.5,y+5.2,(i%2?1:-1)*.4,'#22304a',{hat:'#f4f4ee'});return {L,B,height:y+10,plain:true}
}
function bathyscaphe(kit,look,id,[L,B]){
  const y=3.6,r=B/2,shape=u=>{const s=2*u-1;return r*Math.min(1,Math.sqrt(Math.max(0,1-Math.max(0,(Math.abs(s)-.76)/.24)**2.4)))}
  kit.using({kind:PAINT,colour:tint('#f1f1ec')},()=>kit.sheet(48,24,(u,v)=>{const a=v*2*Math.PI,q=shape(u);return [(u-.5)*L,y+q*Math.cos(a),q*Math.sin(a)]}))
  kit.using({kind:PAINT,colour:tint('#e2692c')},()=>{for(const q of [.12,.88])kit.sheet(4,24,(u,v)=>{const a=v*2*Math.PI,w=q-.02+.04*u,p=shape(w)+.015;return [(w-.5)*L,y+p*Math.cos(a),p*Math.sin(a)]})})
  // The sphere for two below the float
  kit.using({kind:METAL,colour:tint('#5d666c')},()=>{kit.ball(.6,y-r-1.02,0,1.08,1.08,1.08,24);kit.spar([1.5,y-r-1.1,0],[1.85,y-r-1.15,0],.3,.22,14);for(const [a,b] of [[-.4,.7],[-.4,-.7],[1.6,.7],[1.6,-.7]])kit.spar([a,y-r-.6,b],[a,y-r+.7,b],.08)})
  kit.using({kind:PAINT,colour:tint('#c9ccc8')},()=>{for(const q of [-.24,.27])kit.tube(q*L,0,.75,.75,y-r-1.1,y-r+.4,{taper:1.3});kit.box(-.4,y+r-.15,0,L*.52,.18,1.4);kit.box(.7,y+r,0,2,1.5,1.1,{cut:.25})})
  kit.using({kind:METAL,colour:tint('#8c959a')},()=>{for(const s of [1,-1]){kit.bar([[-L*.27,y+r+.9,s*.7],[L*.22,y+r+.9,s*.7]],.025);for(let i=0;i<9;i++)kit.spar([mix(-L*.27,L*.22,i/8),y+r,s*.7],[mix(-L*.27,L*.22,i/8),y+r+.9,s*.7],.02,.02,5)};for(const q of [-.3,.3]){kit.spar([q*L-.4,y+r+.35,0],[q*L+.4,y+r+.35,0],.2);kit.spar([q*L,y+r-.1,0],[q*L,y+r+.3,0],.06)}})
  kit.using({kind:PAINT,colour:tint('#e2692c')},()=>kit.box(-L*.45,y+.9,0,1.6,2,.12));flagAt(kit,[.6,y+r+3.3,0],.8,PENNANT,1.7);person(kit,-1.6,y+r+.05,0,'#2e4a66');person(kit,2.6,y+r+.05,.2,'#c8a13a')
  // Lifted out of the water on its cradle, as the sphere would not show
  kit.using({kind:WOOD,colour:oak},()=>{for(const q of [-.3,.32]){for(const s of [1,-1])kit.spar([q*L,.05,s*1.5],[q*L,y-r*.72,s*1.15],.12);kit.box(q*L,.05,0,.3,.22,3.4)}})
  return {L,B,height:y+r+3,plain:true,dry:true}
}
/** Steamers and motor ships, from the words of `steamer` in shipArt.js. */
function steamer(kit,{colour='#1f2226',foot='#8c2f25',stripe,edge=[[14,112],[60,117],[130,117],[184,106]],decks=[[52,102,92,15]],funnels=[{x:98}],masts=[44,152],wheel,sails,flag,hullBands=[]},id,size){
  const [L,B]=size,k0=L/(edge.at(-1)[0]-edge[0][0]),board=liners[id]?.board??1.3+L*.034,vh=board/(33*k0),spec={edge,curve:true,colour,feet:[24,174],bands:[...stripe?[[1,1.6,stripe]]:[],...hullBands]}
  const hull=hullOf(kit,spec,size,{...byBuild.steamer,vh,steel:true,home:0,...L<50?{entry:.45}:{}}),{at,deckAt,k}=hull,unit=board/33,more=liners[id]||{}
  // Red paint at the waterline
  kit.using({kind:PAINT,colour:tint(foot)},()=>{for(const side of [1,-1])kit.sheet(60,1,(u,v)=>hull.place(.002+u*.996,mix(-.3,board*.09,v),side,.03))})
  if(L>90)portholes(kit,hull,board,L)
  // Houses stand on each other in the order of the drawing.
  const tiers=[...decks].sort((a,b)=>b[1]-a[1]),tops=[]
  tiers.forEach(([x,y,w,h,style='#f4f1e8'],i)=>{
    const a=at(x),b=at(x+w),low=[a,b,(a+b)/2].map(q=>deckAt(q)),under=tops.findLast(t=>t.a<=(a+b)/2&&t.b>=(a+b)/2),y0=under?under.y:Math.min(...low),storeys=Math.max(1,Math.round(h*unit*1.25/2.6)),up=(under?0:Math.max(...low)-y0)+storeys*2.55*(L<50?.85:1),wide=B*Math.max(.38,(more.wide||.84)-i*(more.step??.13))
    // A house follows the side of the hull where that is narrower.
    const shape=(more,out=0)=>{const x=u=>mix(a-more,b+more,u),z=u=>Math.min((wide+out)/2-(u<.001||u>.999?wide*.1:0),hull.half(hull.s(x(u)),deckAt(x(u)))*.97),us=[0,.02,...Array.from({length:9},(_,i)=>(i+1)/10),.98,1];return [...us.map(u=>[x(u),z(u)]),...us.toReversed().map(u=>[x(u),-z(u)])]}
    const walls=shape(0),floor=shape(.35,Math.min(1.6,B*.09))
    for(let s=0;s<storeys;s++){kit.using({kind:WINDOWS,colour:tint(style)},()=>kit.prism(walls,walls,y0+up*s/storeys,y0+up*(s+1)/storeys));kit.using({kind:PAINT,colour:tint('#efe9da')},()=>kit.prism(floor,floor,y0+up*(s+1)/storeys-.1,y0+up*(s+1)/storeys+.04,{lidKind:DECK,lidColour:deckWood}))}
    const y1=y0+up+.04;tops.push({a,b,y:y1,wide});rails(kit,a,b,y1,wide+Math.min(1.4,B*.08),hull)
  })
  const roof=x=>tops.findLast(t=>t.a<=x&&t.b>=x)?.y??deckAt(x),last=tops.at(-1)
  let height=0
  for(const f of funnels){const x=at(f.x),y0=roof(x)-.2,w=(f.w||11)*k*(more.stack||.62),y1=y0+(f.h||42)*unit*(more.tall||1.2)*(L<60?1.15:1);height=Math.max(height,y1);funnel(kit,x,y0,y1,w,w*(more.oval||.85),{colour:'#d9b45a',...f,rake:f.rake?.12:.05})
    for(const s of [1,-1])for(const d of [-1,1]){const q=x+d*(w*.5+L*.012),r=Math.min(.55,L*.004+.12);kit.using({kind:PAINT,colour:tint('#e9e2d0')},()=>{const y=roof(q)-.1;kit.tube(q,s*B*.2,r*.6,r*.6,y,y+r*3.4,{n:10,lid:false});kit.ball(q+r*.35,y+r*3.7,s*B*.2,r,r*.9,r*.9,10)});kit.using({kind:PAINT,colour:tint('#a5331f')},()=>kit.spar([q+r*1.1,roof(q)-.1+r*3.75,s*B*.2],[q+r*1.32,roof(q)-.1+r*3.78,s*B*.2],r*.7,r*.7,10))}}
  // The bridge at the fore end of the houses
  if(last&&!wheel){const x=(more.bridge??last.b-L*.02),y=roof(x-.5),w=Math.min(B*.5,last.wide);kit.using({kind:WINDOWS,colour:tint('#f4f1e8')},()=>kit.box(x-L*.012,y,0,L*.035+1.4,2.4,w,{cut:.5}));kit.using({kind:PAINT,colour:tint('#f4f1e8')},()=>{kit.box(x-L*.012,y+2.4,0,L*.04+1.8,.14,w+.5);kit.box(x-L*.008,y,0,2.2,1,B*.99,{lid:false});kit.box(x-L*.008,y-.1,0,2.4,.12,B*1.0)})}
  // Masts with derricks and lines
  const heads=masts.map((px,i)=>{const x=at(px),y=roof(x)-.2,h=more.mast||(150-40)*unit*1.25*(L<60?1.3:1),r=L*.0016+.1;height=Math.max(height,h);kit.using({kind:PAINT,colour:tint('#b98a4a')},()=>{kit.spar([x,y,0],[x-h*.035,h,0],r,r*.4,10);if(!sails)for(const d of L>60?[1,-1]:[])for(const s of [1,-1])kit.spar([x+d*.4,y+1.2,s*.5],[x+d*L*.05,y+h*.16,s*B*.17],r*.45,r*.3)})
    for(const s of [1,-1])for(const d of [0,.6,1.2]){const q=x-d*L*.012-L*.008;kit.line([x-h*.03,h*.86,0],[q,deckAt(q)+.8,s*hull.half(hull.s(q),deckAt(q))*.96],rope)}
    if(sails){const w=L*.12,q=.25,y2=y+2;plainSail(kit,[[x-.2,h*.62,0],[x-.2,y2,0],[x-w*.7,h*.74,w*.17],[x-w,y2,w*.24]],{colour:tint('#f6edd6')})}
    return [x-h*.033,h*.97,0]})
  if(heads.length>1){const a=heads[0],b=heads.at(-1);for(const z of L>100?[-1,-.35,.35,1]:[0])kit.line([a[0],a[1],z],[b[0],b[1],z],rope)}
  if(heads.length){kit.line(heads.at(-1),[hull.X1-.3,hull.h1,0],rope);kit.line(heads[0],[hull.X0+.3,hull.h0,0],rope)}
  // Boats in their davits along the uppermost long house
  const long=more.boatsOn!==undefined?tops[more.boatsOn]:tops.filter(t=>t.b-t.a>L*.2).at(-1)
  if(long&&L>40){const [n,l]=more.boats||[Math.max(1,Math.round((long.b-long.a)/14)),Math.min(9,L*.09)],gap=more.gap;for(const s of [1,-1])for(let i=0;i<n;i++){let u=(i+.5)/n;if(gap)u=i<n/2?.02+.36*(i+.5)/(n/2)*.9:.62+.36*(i-n/2+.5)/(n/2);const x=mix(long.b,long.a,u),z=s*(long.wide/2+Math.min(.6,B*.03));shipsBoat(kit,x,long.y+.75,z,l,l*.3,'#f4f1e8','#cfc6b2');kit.using({kind:PAINT,colour:tint('#e9e2d0')},()=>{for(const d of [-.33,.33])kit.bar([[x+d*l,long.y,z-s*l*.08],[x+d*l,long.y+l*.3,z-s*l*.02],[x+d*l,long.y+l*.38,z+s*l*.1]],.07+L*.0003,5)})}}
  // Hatches, winches, capstans, anchors
  for(const q of [.37,.3,.24,-.27,-.33,-.4]){const x=q*L;if(tops.some(t=>x>t.a-L*.02&&x<t.b+L*.02)||L<40)continue;const y=deckAt(x);kit.using({kind:PAINT,colour:tint('#8a7a5e')},()=>kit.box(x,y,0,L*.032,.7,B*.3));kit.using({kind:METAL,colour:iron},()=>{for(const s of [1,-1])kit.spar([x-L*.026,y+.5,s*B*.1-.5],[x-L*.026,y+.5,s*B*.1+.5],.35)})}
  kit.using({kind:METAL,colour:iron},()=>{for(const s of [1,-1]){const p=hull.place(.965,hull.h1*.66,s,.08),r=.25+L*.0012;kit.box(p[0],p[1]-r*3,p[2],r,r*3,r*.7);kit.box(p[0],p[1]-r*3.4,p[2],r*3,r*.7,r*.7);kit.tube(L*.45,s*B*.07,.3+L*.001,.3+L*.001,deckAt(L*.45),deckAt(L*.45)+.6+L*.002,{n:10})}})
  if(L>60)rails(kit,-L*.47,L*.47,null,0,hull)
  if(wheel)for(const s of [1,-1]){
    const x=at(wheel),r=Math.min(L*.085,3.9),z0=hull.half(hull.s(x),1),z=z0+B*.17,arc=Array.from({length:19},(_,i)=>[x+r*1.12*Math.cos(i/18*Math.PI),.5+r*1.08*Math.sin(i/18*Math.PI)])
    kit.using({kind:PAINT,colour:tint('#efe9da')},()=>{for(const e of [-1,1])kit.face(arc.map(([u,v])=>[u,v,s*(z+e*B*.15)]),null,[0,0,e*s]);for(let i=0;i<18;i++)kit.face([[...arc[i],s*(z-B*.15)],[...arc[i+1],s*(z-B*.15)],[...arc[i+1],s*(z+B*.15)],[...arc[i],s*(z+B*.15)]],null,[Math.cos((i+.5)/18*Math.PI),Math.sin((i+.5)/18*Math.PI),0])})
    kit.using({kind:PAINT,colour:tint('#a43a2c')},()=>{for(let i=1;i<9;i++){const a=i/9*Math.PI;kit.spar([x+r*.3*Math.cos(a),.6+r*.3*Math.sin(a),s*(z+B*.155)],[x+r*.98*Math.cos(a),.6+r*.95*Math.sin(a),s*(z+B*.155)],.08,.16,5)}kit.bar(arc.map(([u,v])=>[u,v,s*(z+B*.15)]),.09,6);kit.box(x,.35,s*z,r*2.6,.2,B*.34)})
    kit.using({kind:PAINT,colour:tint('#7a2c22')},()=>{for(let i=0;i<5;i++)kit.box(x+(i-2)*r*.42,-.1,s*z,.12,.5,B*.26)})
  }
  more.extra?.(kit,hull,{roof,tops,at})
  if(flag)flagAt(kit,[hull.X0-.1,hull.h0+L*.03+2,0],L*.018+.9,ENSIGN,L*.03+1.6)
  return {hull,height}
}
function rails(kit,a,b,y,wide,hull){
  const grey=[.62,.6,.55],n=Math.max(2,Math.round((b-a)/2.4)),at=(i,s)=>{const x=mix(a,b,i/n),h=hull.top(hull.s(x)),z=hull.half(hull.s(x),h)-.1;return y===null?[x,h,s*z]:[x,y,s*Math.min(wide/2-.1,z)]}
  for(const s of [1,-1])for(let i=0;i<n;i++){const p=at(i,s),q=at(i+1,s);for(const h of [.4,.72,1.05])kit.line([p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],grey);kit.line(p,[p[0],p[1]+1.05,p[2]],grey)}
}
function portholes(kit,hull,board,L){
  const rows=Math.max(1,Math.min(3,Math.floor(board/3.1)));kit.using({kind:METAL,colour:[.03,.04,.05]},()=>{for(const side of [1,-1])for(let r=0;r<rows;r++)for(let x=-L*.44;x<L*.42;x+=2.9){const y=board*(.42+.2*r)+(hull.top(hull.s(x))-board)*.7,p=hull.place(hull.s(x),y,side,.01);kit.spar(p,[p[0],p[1],p[2]+side*.05],.21,.21,8)}})
}
const deutz=(kit,colour,draw)=>kit.using({kind:PAINT,colour:tint(colour)},draw)
const liners={
  // Four storeys of white superstructure, boats in two groups on each side, the last funnel only for ventilation
  titanic:{board:10.6,wide:.97,step:.05,stack:.4,oval:.78,tall:1.42,mast:58,boats:[8,9.1],boatsOn:1,gap:true},
  carpathia:{board:8.8,wide:.94,stack:.5,tall:1.5,mast:44},liner:{board:7.2,wide:.92,step:.06,stack:.42,tall:1.35,mast:41},
  nilesteamer:{board:1.5,wide:1.02,step:.06,tall:2.2,mast:11},paddler:{board:2.6,tall:1.7,mast:22},sailsteamer:{tall:1.6,mast:27},steamer:{mast:27,tall:1.5},
  icebreaker:{tall:1.35},bowring:{tall:1.4,mast:24},
  polarstern:{board:8.2,wide:.9,stack:.5,tall:1.05,mast:45,step:.1,extra:(kit,hull,{at})=>{
    deutz(kit,'#e3b04b',()=>{for(const [px,d] of [[30,-1],[156,1]]){const x=at(px),y=hull.deckAt(x);kit.spar([x,y,5],[x,y+11,5],1.1,.8,12);kit.spar([x,y+10.5,5],[x+d*13,y+16,2],.55,.35)}for(const s of [1,-1])kit.spar([hull.X0+2,hull.deckAt(hull.X0+2),s*6],[hull.X0-2.5,hull.h0+9,s*6],.7);kit.spar([hull.X0-2.5,hull.h0+9,-6],[hull.X0-2.5,hull.h0+9,6],.6)})
    // Helicopter deck aft
    const x=-hull.L*.33,y=hull.deckAt(x)+.6;deutz(kit,'#4d6b52',()=>kit.box(x,y,0,20,.3,20,{cut:4}));kit.using({kind:PAINT,colour:tint('#f4f1e8')},()=>{kit.bar(Array.from({length:33},(_,i)=>[x+6*Math.cos(i/16*Math.PI),y+.36,6*Math.sin(i/16*Math.PI)]),.16,5);kit.box(x-1.5,y+.31,0,.6,.06,5);kit.box(x+1.5,y+.31,0,.6,.06,5);kit.box(x,y+.31,0,3,.06,.6)})
  }}
}
const builders={sailing,longship,galley,egyptian,junk,dhow,boat,canoe,reed,steamer,raft,doubleCanoe,dinghy,submarine,bathyscaphe}
const without={egyptian:'egyptian',kontiki:'raft',hokulea:'doubleCanoe',heretique:'dinghy',nautilus:'submarine',trieste:'bathyscaphe'}
const usual={sailing:[30,8],longship:[20,4.5],galley:[30,4.6],junk:[30,8],dhow:[22,6],boat:[8,2],canoe:[7,1.2],reed:[12,5],steamer:[70,10]}
const plates=new Set(['steamer'])
const norway=[['#c8202f','#c8202f','#c8202f'],{cross:'#28407c'}],stars=[['#b22234','#fff','#b22234','#fff','#b22234'],{}]
// Single ships that are built from plans of their own, not from a drawing in ships.js.
const fine={victory1805:victoryModel}
export const hasModel=name=>!!(vessels[name]&&(without[name]||builders[vessels[name][2].look?.kind]))
/** The model of a vessel: a mesh and its lines, the painted side and the cloth, and its measures in metres. */
export function voyageModel(name){
  if(fine[name])return fine[name]()
  const look=vessels[name][2].look||{},kind=without[name]||look.kind,size=sizes[name]||usual[kind],kit=modelKit()
  const {hull,...made}=builders[kind](kit,look,name,size)
  if(name==='framdrift')windmill(kit,hull);if(name==='victory')paddles(kit,hull);if(name==='stroch')wheelhouse(kit,hull)
  const own=look.hull?{...edges[look.build||'bark'],...look.hull}:null,colour=own?.colour||look.colour||drawn[kind]?.colour||'#8a5a30'
  const defaults={galley:{bands:[[2,3.2,look.stripe||'#b3382a']],colour:look.colour||'#6d3f20'},junk:{colour:look.colour||'#7c4526'},dhow:{bands:[[3,3.5,look.band||'#e8dcc0']],colour:look.colour||'#7b4d2a'},boat:{bands:look.band===null?[]:[[1,4.5,look.band||'#2f5f8f']],colour:look.colour||'#e9e2d0'},longship:{colour:look.colour||'#7a4c28'},canoe:{colour:look.colour||'#c98d4e'}}
  const spec=kind==='sailing'?{colour:'#8a5a30',edge:edges[look.build||'bark'].edge,...own}:kind==='steamer'?{edge:look.edge||[[14,112],[60,117],[130,117],[184,106]],colour:look.colour||'#1f2226',bands:[...look.stripe?[[1,1.6,look.stripe]]:[],...look.hullBands||[]]}:{edge:[[0,110],[200,110]],...drawn[kind==='canoe'&&look.dug?'dug':kind],...defaults[kind]||{colour}}
  const side=sidePaint(spec,{plates:plates.has(kind),paint:kind==='canoe'&&!look.dug?c=>{c.fillStyle='#4a2d18cc';for(const x of [30,48,74,100,126,152,170])c.fillRect(x,100,.9,60);for(let i=0;i<60;i++){c.fillStyle='#5a351a55';c.fillRect(20+i*37%160,118+i*13%36,2.6,.3)}}:null})
  const flags={kontiki:norway,trieste:stars}[name]
  const cloth=clothPaint({mark:look.mark||look.masts?.find?.(m=>m.mark)?.mark||(kind==='raft'&&raftFace),flag:look.flag,top:look.top||flags||kind==='junk'&&(look.flag===undefined?[['#d9352b','#f0c23b']]:look.flag)})
  const mesh=kit.made(),{guns=[],recoils=[],recoil}=kit.parts||{};if(recoils.length)recoil(mesh.mesh)
  return {...mesh,guns:guns.length?guns:undefined,side,cloth,length:size[0],beam:size[1],...made}
}
const raftFace=(c,box)=>{const s=88,x=47,y=50,ink='#9c2f1f';c.strokeStyle=c.fillStyle=ink;c.beginPath();c.ellipse(x,y,s*.27,s*.36,0,0,7);c.lineWidth=s*.05;c.stroke();for(const d of [-.11,.11]){c.beginPath();c.arc(x+d*s,y-s*.09,s*.07,0,7);c.fill()}c.fillRect(x-s*.03,y-s*.06,s*.06,s*.17);c.fillRect(x-s*.13,y+s*.15,s*.26,s*.07);for(let i=-2;i<3;i++){c.lineWidth=s*.035;c.beginPath();c.moveTo(x+i*s*.07,y-s*.36);c.lineTo(x+i*s*.1,y-s*.48);c.stroke()}}
// The windmill that gave the Fram light while she drifted
function windmill(kit,hull){const x=-hull.L*.22,y=hull.deckAt(x);kit.using({kind:WOOD,colour:tint('#e9e4d6')},()=>{for(const [a,b] of [[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]])kit.spar([x+a,y,b],[x+a*.3,y+6,b*.3],.08);kit.spar([x-.6,y+6.2,0],[x+1,y+6.2,0],.16)});for(let i=0;i<4;i++){const a=.5+i*Math.PI/2,at=(r,w)=>[x+1.05,y+6.2+r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a)];kit.using({kind:CLOTH,colour:tint('#f4efe2')},()=>kit.face([at(.4,-.35),at(3,-.45),at(3,.45),at(.4,.35)],[[.01,.99],[.4,.99],[.4,.8],[.01,.8]]));kit.using({kind:WOOD,colour:pine},()=>kit.spar(at(0,0),at(3,0),.06))}}
function paddles(kit,hull){const x=0,r=2;for(const s of [1,-1]){const z=hull.half(.5,1)+.7,arc=Array.from({length:15},(_,i)=>[x+r*1.15*Math.cos(i/14*Math.PI),.4+r*1.1*Math.sin(i/14*Math.PI)]);kit.using({kind:PAINT,colour:tint('#4a3a2a')},()=>{for(const e of [-1,1])kit.face(arc.map(([u,v])=>[u,v,s*(z+e*.65)]),null,[0,0,e*s]);for(let i=0;i<14;i++)kit.face([[...arc[i],s*(z-.65)],[...arc[i+1],s*(z-.65)],[...arc[i+1],s*(z+.65)],[...arc[i],s*(z+.65)]],null,[0,1,0])})}}
function wheelhouse(kit,hull){const x=-hull.L*.3,y=hull.deckAt(x);kit.using({kind:WINDOWS,colour:tint('#f4f1e8')},()=>{kit.box(x,y,0,hull.L*.16,2.3,hull.B*.55);kit.box(x+1,y+2.3,0,2.8,2,2.6)})}
