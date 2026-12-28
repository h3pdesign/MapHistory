import {lids} from './town.js'
import {GROUND} from './berlinTown.js'
import {ASHLAR,frame,PAVING,PLAIN,WATER,within} from './kit.js'

// The garden before the west front of the Reichstag, in metres east and south of the building.
// Königsplatz: Straube's plan of about 1910 and an aerial picture of 1928. The bare years: aerial pictures of 1953 and 1989. Today: the city's picture of 2025,
// with the lawn whole where a building site lay in that year.
const C=[-272,-7],EAST=[[-127.5,-27,-1],[-130,20.7,1]],MONUMENT=[-129,-2.5]
const OLD=[-1e4,1937],WAR=[1938,1954],WALL=[1955,1998],NOW=[1999,1e4]
const arc=(x,z,r,a,b,n=14,q=r)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+Math.sin(t)*r,z-Math.cos(t)*q]})
const rect=(a,b,c,d)=>[[a,d],[b,d],[b,c],[a,c]]
/** The lawns of today. */
export const LAWNS=[rect(-350,-134,-81,70)]

export function frontGarden(k,p,{item,figure}){
  const lid=lids(k),{roll}=k,leaves=['#4d6635','#5c7340','#435b2f','#677c46']
  const on=(span,ink,kind,draw)=>k.using({span,ink,kind,loose:true},draw),flat=(span,ink,kind,y,list)=>on(span,ink,kind,()=>{for(const r of list)lid(Array.isArray(r[0][0])?r:[r],GROUND+y)})
  const plant=(span,list)=>k.using({span},()=>{for(const [x,z,h,kind='crown'] of list)p.tree(x,z,{y:GROUND-.05,h:h*(.9+roll()*.25),kind,ink:leaves[Math.floor(roll()*4)]})})
  const hedge=(span,list,h=1.1,w=1.5,ink='#3d5a2c')=>on(span,ink,PLAIN,()=>{for(const [[x,z],[u,v]] of list)k.beam([x,GROUND+h/2,z],[u,GROUND+h/2,v],w,h)})
  const LAWN='#5f7c3b',SAND='#b9a884',polar=(a,r)=>[C[0]+Math.sin(a*Math.PI/180)*r,C[1]-Math.cos(a*Math.PI/180)*r]

  // ---- Königsplatz: a wheel of eight paths around the Victory Column, two long lawns, two wide ones and four groves between them
  const wheel=[]
  for(const s of [-1,1])wheel.push([[C[0]-15.5,C[1]+s*38],[C[0]+15.5,C[1]+s*38],[C[0]+15.5,C[1]+s*85.5],[C[0]-15.5,C[1]+s*85.5]])
  const wide=[],groves=[]
  for(const o of [0,180]){
    wide.push([...arc(...C,87,60.5+o,119.5+o),...arc(...C,36,115+o,65+o,8)])
    for(const [a,b] of [[14.5,54.5],[125.5,165.5]]){const i=a<90?[34,50]:[130,146];groves.push([...arc(...C,87,a+o,b+o,10),...arc(...C,38,i[1]+o,i[0]+o,4)])}
  }
  flat(OLD,SAND,PLAIN,.17,[arc(...C,92.5,0,354,59)])
  flat(OLD,LAWN,PLAIN,.24,[...wheel,...wide]);flat(OLD,'#55703a',PLAIN,.24,groves)
  // Shrubs along the slanting paths, trees on the groves: thin in 1894, a thicket in the picture of 1928.
  const rows=[];for(const a of [60.5,119.5,240.5,299.5]){const s=a===60.5||a===240.5?1:-1;for(let r=44;r<82;r+=5)rows.push([...polar(a+s*(150/r+1.5),r),2.4])}
  plant(OLD,rows)
  const wood=[];for(const o of [0,180])for(const [a,b] of [[16,52],[128,164]])for(const [r,n] of [[82,6],[73,4],[63,3]])for(let i=0;i<n;i++)wood.push([...polar(a+o+(b-a)*(i+.5)/n,r),1])
  plant([-1e4,1932],wood.map(([x,z])=>[x,z,7]));plant([1933,1937],wood.map(([x,z])=>[x,z,12]))
  on(OLD,'#8f8a80',ASHLAR,()=>{for(let i=0;i<24;i++){const [x,z]=polar(i*15,24);k.box(frame(x,z,i*15),.5,.5,GROUND,GROUND+1.1,{under:false})}})
  on(OLD,'#4a4742',PLAIN,()=>{for(let i=0;i<24;i++){const [a,b]=[polar(i*15,24),polar(i*15+15,24)],m=[(a[0]+b[0])/2,GROUND+.6,(a[1]+b[1])/2];k.beam([a[0],GROUND+.95,a[1]],m,.09,.09);k.beam(m,[b[0],GROUND+.95,b[1]],.09,.09)}})

  // ---- before the ramp: two round lawns, from 1901 with a pool each and the memorial of Bismarck between them
  const POOLS=[1901,1937]
  for(const [x,z,s] of EAST){
    const half=(r,q=r,n=16)=>arc(x,z,r,s<0?-90:270,s<0?90:90,n,q)
    flat(OLD,LAWN,PLAIN,.24,[half(29.5,33)])
    flat(POOLS,'#b6ab97',PLAIN,.3,[half(18.2)]);flat(POOLS,'#4b6a72',WATER,.42,[half(17.2)])
    on(POOLS,'#a99f8c',ASHLAR,()=>{const r=half(17.7);r.forEach((a,i)=>{const b=r[(i+1)%r.length];k.beam([a[0],GROUND+.35,a[1]],[b[0],GROUND+.35,b[1]],.9,.6)})
      k.box(frame(x,z,0),7,2.6,GROUND,GROUND+1.5,{under:false})})
    on(POOLS,'#dfe8ea',PLAIN,()=>{for(const a of [-7,0,7])k.cone(x+a,z+s*8,.22,.05,GROUND+.4,GROUND+(a?3:5),5)})
    k.using({span:POOLS},()=>figure(x,GROUND+1.5,z,2.6,{ink:'#5d6a5a',turn:s<0?0:180,n:6}))
    const ring=[];for(let i=0;i<9;i++){const t=(s<0?-88+i*17:92+i*17)*Math.PI/180;ring.push([x+Math.sin(t)*37,z-Math.cos(t)*41]);if(i%2&&i<7)ring.push([x+Math.sin(t)*42,z-Math.cos(t)*50])}
    plant([-1e4,1932],ring.map(([a,b])=>[a,b,6.5]));plant([1933,1937],ring.map(([a,b])=>[a,b,11.5]))
  }
  item(['Bismarck Memorial','Bismarck-Nationaldenkmal'],['Reinhold Begas made it, unveiled in 1901. In 1938 it was moved to the Großer Stern together with the Victory Column. Its figures are simplified here.','Reinhold Begas schuf es, enthüllt wurde es 1901. 1938 kam es mit der Siegessäule an den Großen Stern. Seine Figuren sind hier vereinfacht.'],()=>{
    const [x,z]=MONUMENT,f=frame(x,z,0),g=GROUND
    k.using({span:POOLS,ink:'#8d6a5c',kind:ASHLAR,loose:true},()=>{k.box(f,10,24,g,g+.5,{under:false});k.box(f,8.4,20,g+.5,g+1,{under:false});k.box(f,4.6,4.6,g+1,g+7.6,{under:false});for(const [a,b] of [[4,0],[-4,0],[0,7],[0,-7]])k.box(frame(x+a*.85,z+b,0),2.2,2.2,g+1,g+2.6,{under:false})})
    k.using({span:POOLS},()=>{
      figure(x,g+7.6,z,6.5,{ink:'#4d5a4c',turn:270,n:9})
      for(const [a,b] of [[3.4,0],[-3.4,0],[0,7],[0,-7]])figure(x+a,g+2.6,z+b,2.8,{ink:'#4d5a4c',turn:a?a<0?270:90:b<0?0:180,n:6})
    })
  })

  // ---- 1945: the outline of the wheel, worn, with what was left of the southern pool
  flat(WAR,'#7d7a55',PLAIN,.17,[arc(...C,88,0,354,48)]);flat(WAR,'#756d52',PLAIN,.17,EAST.map(([x,z,s])=>arc(x,z,29.5,s<0?-90:90,s<0?90:270,14,33)))
  flat(WAR,'#978b76',PLAIN,.22,[arc(EAST[1][0],EAST[1][1],17,90,270)])

  // ---- beside the Wall: one lawn inside gravel, a car park before the building
  flat(WALL,'#b4ab98',PLAIN,.17,[rect(-368,-79,-77.5,-70),rect(-368,-79,62,70),rect(-368,-352,-70,62),rect(-157,-79,-70,62)]);flat(WALL,LAWN,PLAIN,.15,[rect(-352,-157,-70,62)])
  on(WALL,'#71814c',PLAIN,()=>{for(let z=-66;z<60;z+=8.2)lid([rect(z>-46&&z<28?-150:-155,-82,z,z+1.6)],GROUND+.21)})
  plant(WALL,[[-347,-74,7],[-352,-58,8],[-330,-66,9],[-326,-70,8],[-343,-41,6],[-312,-76,8],[-284,-73,8],[-279,-68,8],[-268,-72,9],[-280,-60,6],[-347,20,7],[-346,31,9],[-325,43,8],[-317,42,9],[-333,48,8],[-308,49,8],[-279,41,7],[-252,37,9],[-300,55,9],[-272,58,8],[-240,65,8],[-216,66,8],[-196,65,9]])

  // ---- today: the great lawn between two bands of clipped hedges, trees along the south, the paved court before the ramp
  // The lawn is drawn over the painted ground, which ends in the middle of it.
  flat(NOW,LAWN,PLAIN,.14,LAWNS)
  const bands=[];for(let x=-347;x<-116;x+=8.4)if(Math.abs(x+280)>3)for(const [a,b] of [[-73.5,-68.5],[-67,-56.5],[41.5,51.5],[53.5,61]])if(x<-137||a<-60||a>40)bands.push([[x,a],[x,b]])
  hedge(NOW,bands,1.1,2.6)
  flat(NOW,'#b3a88f',PAVING,.16,[rect(-281,-279.6,-81,70)])
  on(NOW,'#a29c8f',PAVING,()=>{for(const x of [-129,-122,-115,-108,-101])lid([rect(x,x+.9,-80,72)],GROUND+.17)})
  const S=[[235,770],[260,800],[230,850],[240,712],[325,935],[270,960],[375,800],[450,740],[475,790],[410,860],[380,880],[440,930],[495,975],[510,935],[580,940],[545,800],[640,900],[700,930],[570,975],[855,825],[870,940],[925,850],[930,905],[960,940],[1010,920],[980,800],[1020,830],[1040,940],[1080,1010],[1125,980],[1410,1000],[1475,1015],[1635,1005]]
  plant(NOW,S.map(([a,b],i)=>[a/4-400,b/4-170,8+i*5%4]))
  // Four rows along Paul-Löbe-Allee, with gaps where the streets cross.
  const street=[];for(let x=-350;x<-8;x+=12.1)for(const [z,s] of [[-117.5,0],[-107,4],[-98.5,0],[-89.5,4]])if(!(x>-286&&x<-270)&&!(x>-187&&x<-175))street.push([x+s,z,7])
  plant(NOW,street)
  k.using({span:NOW},()=>{for(let i=0;i<9;i++){const t=i*2.4,r=Math.sqrt(i/9)*8;p.tree(-224+Math.cos(t)*r*.8,20.5+Math.sin(t)*r*1.2,{y:GROUND-.05,h:4,kind:'crown',ink:leaves[i%4]})}})
}
