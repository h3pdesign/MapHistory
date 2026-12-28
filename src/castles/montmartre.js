import {ASHLAR,at,frame,GLASS,IRON,outline,PAVING,PLAIN,WATER,within} from './kit.js'
import {face,mason} from './facade.js'

// The south slope of Montmartre below Sacré-Cœur: the garden with its stairs and basin, the stairs of the rue Foyatier and the funicular.
// Places are metres east and south of the dome of the church, heights metres above the square before it, 123.5 m above the sea.
// Measured on the aerial picture and the laser survey of the IGN. The garden was planned in 1880, opened in 1927 and finished in 1932.
export const LANDING=[[-2,104.5],[31,104.5],[31,111],[21,113.6],[10,114.6],[-2,113]],BASIN=[[-3.5,113],[10,114.6],[21,113.6],[32,111],[33,132],[-8,132],[-9,113]]
const OPENED=1927,TODAY=1e4,ZERO=123.5

/** What stands in the garden. ground(x, z): its height there; small: fewer steps, for the view over a whole city. */
export function garden(k,ground,{small=false,years}={}){
  const m=mason(k,{stone:'#d3cdbd',trim:'#e2ddcf'}),{loose,block}=m,land=(x,z)=>ground(x,z)+(small?.5:.4)
  const S=(ring,y0,y1)=>k.using({ink:'#d9d3c4',kind:ASHLAR,loose:true},()=>k.solid(ring,y0,y1,{top:['#cbc5b6',PAVING]}))
  const flight=(list,wide,rail=true)=>{for(let i=1;i<list.length;i++){const [x0,z0,y0]=list[i-1],[x1,z1,y1]=list[i],l=Math.hypot(x1-x0,z1-z0),u=[(z1-z0)/l,-(x1-x0)/l]
    k.using({ink:'#c9c4b8',kind:PLAIN,loose:true},()=>k.stairs([x0,z0,y0],[x1,z1,y1],wide,{tread:Math.max(small?.8:.42,l/Math.max(3,Math.abs(y1-y0)/.32))}))
    if(rail)loose('#d9d3c4',PLAIN,()=>{for(const s of [-1,1]){const o=s*(wide/2+.3);k.beam([x0+u[0]*o,y0-.1,z0+u[1]*o],[x1+u[0]*o,y1-.1,z1+u[1]*o],.55,1.4)}})}}
  const along=(a,b,n=4)=>{const list=Array.from({length:n+1},(_,i)=>{const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return [x,z,land(x,z)]});return list[0][2]<list[n][2]?list.reverse():list}
  flight([[8.6,63.4,-.7],[8.9,71,-3.6],[8.9,73,-3.7],[9.6,81,-7.8]],16.6)
  flight([[10.6,92.6,-8.2],[10.9,97.5,-10.3],[10.9,99,-10.4],[11.2,104.6,-12.9]],17.4)
  for(const [a,b] of [[[6.7,132.8],[10.3,157.5]],[[10.6,164],[14.2,189]],[[26.4,130.8],[29.6,156]],[[30.4,162],[33.4,186]],[[-3.5,139],[4.5,132.4]],[[-11,150],[6.5,159.5]],[[-9,176],[7,162]],[[33,128.5],[48,137]],[[34,155],[43,149]],[[37,161],[51,170.5]],[[-7,181],[11,191]],[[37,187],[48,180.5]]])flight(along(a,b),3.6,false)
  // The terrace above the basin, with a balustrade and niches in its wall.
  const line=[[-9,111.8],[-3,113],[4,114.4],[12,114.7],[20,113.8],[27,112.2],[33,110.4]];S([[-2,103.5],[31,103.5],[33,106],...[...line].reverse(),[-9,107]],-21.8,-12.9)
  for(let i=1;i<line.length;i++){const f=face(line[i-1],line[i]);if(small)loose('#e2ddcf',PLAIN,()=>block(f,0,f.long,-12.9,-11.85,.05,-.3));else m.balustrade(f,0,f.long,-12.9,{h:1.05,out:-.25,every:7,step:.55});loose('#e2ddcf',PLAIN,()=>{block(f,0,f.long,-13.4,-12.9,.3);if(i>1&&i<6)m.arch(f,f.long/2,-20.6,-16.6,1.7,.5,.3,12)});if(i>1&&i<6)loose('#57564f',PLAIN,()=>k.polygon(outline('round',3.4,5.7).map(([a,y])=>{const [x,z]=f.at(f.long/2+a,.03);return [x,-20.6+y,z]})))}
  const pool=[[-3,114],[10,115.6],[21,114.6],[31,111.8],[32,117],[22,120.6],[10,122],[-2.5,120.4]];S(pool,-22,-20.75);k.using({ink:'#6d8a72',kind:WATER,loose:true},()=>k.lid(pool.map(([x,z])=>[14+(x-14)*.96,117+(z-117)*.86]),-20.7))
  // The bastion at the foot, between its two curved ramps.
  const bow=[[4,227],[1.3,221],[3.7,212],[11,209],[19,210],[27.5,214],[35,211],[40,207],[47.5,205],[55,210],[58,219],[56,227.5],[52,231]],[top,foot]=[-40.2,-46.5]
  S([[1,204],[6,199],[44,196],[52,203],...bow.slice(2,10).reverse()],foot,top)
  for(const [list,wall,edge] of [[[[2,203],[-2.6,211],[-4.4,221],[-1.5,230],[5,236]],bow.slice(0,3),-42],[[[51,202],[59,209],[62,219],[60,229],[54,235]],bow.slice(9),-42.6]]){
    const low=[top,-41.2,-42.5,-44,-45.4].map((y,i)=>i?Math.max(y,ground(...list[i])+.25):y)
    for(let i=1;i<list.length;i++){const f=face(list[i-1],list[i]),y=[low[i-1],low[i]],p=(u,o,h)=>{const [x,z]=f.at(u*f.long,o);return [x,h,z]};k.using({ink:'#cbc5b6',kind:PAVING,loose:true},()=>k.lid([p(0,-3.4),p(0,3.4),p(1.04,3.4),p(1.04,-3.4)].map(q=>[q[0],q[2]]),(x,z)=>{const [a,b]=f.at(0,0),[c,d]=f.at(f.long,0),t=((x-a)*(c-a)+(z-b)*(d-b))/f.long**2;return y[0]+(y[1]-y[0])*t}))
      loose('#d9d3c4',PLAIN,()=>{for(const s of [-3.4,3.4])k.beam(p(0,s,y[0]-1.2),p(1,s,y[1]-1.2),.5,4.2)})}
    for(let i=1;i<wall.length;i++)S([wall[i-1],wall[i],...[wall[i],wall[i-1]].map(([x,z])=>[x+(x<30?-1:1),z-.4])],foot,edge)
  }
  for(let i=3;i<10;i++){const f=face(bow[i-1],bow[i]);if(small)loose('#e2ddcf',PLAIN,()=>block(f,0,f.long,top,top+1.05,.05,-.3));else m.balustrade(f,0,f.long,top,{h:1.05,out:-.25,every:6,step:.55})}
  foyatier(k,ground,{small,flight,years})
}

/** The stairs of the rue Foyatier, opened in 1867, 222 steps in nine flights, and beside them the funicular of 1900, rebuilt in 1991. */
function foyatier(k,ground,{small,flight,years=[-1e4,TODAY]}){
  const during=(from,to,draw)=>{const a=Math.max(from,years[0]),b=Math.min(to,years[1]);if(a<=b)k.using({span:[a,b],loose:true},draw)}
  const lift=small?.5:.2,place=t=>[-46+7*t,107+107*t],top=ground(...place(0))+lift,n=9,nodes=[]
  for(let i=0;i<n;i++)for(const t of [i/n,(i+.84)/n]){const [x,z]=place(t);nodes.push([x,z,ground(x,z)+lift])}
  nodes[0][2]=top;for(let i=1;i<nodes.length;i++)nodes[i][2]=i%2?Math.min(nodes[i][2],nodes[i-1][2]-1):nodes[i-1][2]
  for(let i=1;i<nodes.length;i+=2)flight([nodes[i-1],nodes[i]],6.6)
  k.using({ink:'#b9b4a8',kind:PAVING,loose:true},()=>{for(let i=2;i<nodes.length;i+=2){const [x0,z0,y]=nodes[i-1],[x1,z1]=nodes[i];k.solid([[x0-3.4,z0],[x1-3.4,z1],[x1+3.4,z1],[x0+3.4,z0]],y-1.5,y)}})
  k.using({ink:'#3c4a44',kind:IRON,loose:true},()=>{
    for(let i=1;i<nodes.length;i+=2){const [a,b]=[nodes[i-1],nodes[i]];k.beam([a[0],a[2]+1,a[1]],[b[0],b[2]+1,b[1]],.08,.1);const [x,z,y]=a;k.box(frame(x,z),.16,.16,y,y+3.6);k.box(frame(x,z),.45,.45,y+3.6,y+4.3)}
  })
  // Track, two cars and two stations. The stations before 1991 are estimated.
  const a=[-34.6,119],b=[-27.2,211],y0=ground(...a)+.5,y1=ground(...b)+.8,l=b[1]-a[1],turn=Math.atan2(b[0]-a[0],-l)*180/Math.PI,on=t=>[a[0]+(b[0]-a[0])*t,y0+(y1-y0)*t,a[1]+l*t]
  const shift=(p,s,h)=>[p[0]+s,p[1]+h,p[2]]
  during(1900,TODAY,()=>{
    k.using({ink:'#a5a196',kind:PLAIN},()=>k.beam(shift(on(-.02),0,-.9),shift(on(1.02),0,-.9),7.6,1.8))
    k.using({ink:'#55585a',kind:IRON},()=>{for(const s of [-2.6,-1,1,2.6])k.beam(shift(on(0),s,.1),shift(on(1),s,.1),.14,.2)})
    for(const [t,s] of [[.24,-1.8],[.76,1.8]]){const p=shift(on(t),s,.3),f=frame(p[0],p[2],turn);k.using({ink:'#dfe3e2',kind:PLAIN},()=>{k.box(f,6,2.5,p[1]-.9,p[1]+.8);k.box(f,6.1,2.6,p[1]+2.7,p[1]+3)});k.using({ink:'#4a5d66',kind:GLASS},()=>k.box(f,5.8,2.4,p[1]+.8,p[1]+2.7))}
  })
  for(const [x,z,w,d,y] of [[-34.8,111.5,11,14.5,y0-.2],[-27,218.5,11,17,y1-.4]]){
    during(1900,1990,()=>{k.using({ink:'#cdbb98',kind:ASHLAR},()=>k.box(frame(x,z),w-2,d-4,y-3,y+3.6));k.using({ink:'#6b7078',kind:PLAIN},()=>k.roof(frame(x,z),d-4,w-2,y+3.6,2.2,{hip:2}))})
    during(1991,TODAY,()=>{
      k.using({ink:'#8d8a82',kind:PAVING},()=>k.box(frame(x,z),w,d,y-3,y));k.using({ink:'#8fb0b8',kind:GLASS},()=>k.box(frame(x,z),w-.5,d-.5,y+3.2,y+4.6))
      k.using({ink:'#c3c8c8',kind:IRON},()=>{for(const s of [-1,1])for(let i=0;i<4;i++){const q=[x+s*(w/2-.4),z-d/2+.4+i*(d-.8)/3];k.box(frame(...q),.25,.25,y,y+3.2)}k.box(frame(x,z),w,d,y+3,y+3.2)})
    })
  }
}

// The slope itself for Paris in 3D, whose own ground has a point only every 24 m: heights every 4 m, 35 to the east from x -56 and 55 to
// the south from z 32, two characters each to the base of 36, decimetres above -52 m.
const WEST=-56,NORTH=32,STEP=4,NX=35,NZ=55,EAST=WEST+(NX-1)*STEP,SOUTH=NORTH+(NZ-1)*STEP
const HEIGHTS='fkfmfnfofeerepeqeqexetexeyeoenepevfbezeyexejejeieieieieiehe8d5cmbpbnbmfgfhfhfefbeqeoeoeoeweyeyf8fhfefefhfaezeyexekejeieieie4dld5cqccbybobobnfcfcfcf8f3erenenemerezezezf8f6f5f4f0exexepehehehehefe0dgd0crc6brbpbpbpf8f8f7f5ezepemelelelesezeyeyeyexewevejehegeeefefefecdzdbctcrc2brbqbpblf4f4f4f2exeqelelekekejejeielejeiegefeeededeeeeedede7dpd8cscfbybrbrbqb9ezezf0exeteoekekejeiegegefeeedededececedededecebece1did6cpc7btbsbqbqbfeveveveueqemejekejeiehegefeeedececebebebebeaeae9e8dwdfcycibzbsbrbqbqbeeqerereremelejejeiehegeeedeceaeae9e9e8e8e8e8e9e6dzdmd7crccbvbsbrbqbqbkeoeoepenekejejeiegefeeedecebeae9e7e6e4e4e3e1dzdtdmdbcwcic4bubtbrbrbwbrenenemekekejehehegefece9e6e1dudsdqdodndpdmdkdhdfd8cycmc9bybubtbtbvbmb3emenemekeheheiece7dzdudqdmdjdcdbdad9d9d7d4d3d1czcuclcbc0bwbvbtbvbvb7aselelekeiefebe8e1dsdjddd8d4d2d0czcxcwcucpcmckcjcicec7c1bxbwbvbvbsafad9renemekeee5e0dwdmddd4cxcqcmcjchchcfcecccac8c7c6c6c3c0bybybwbwbtai9x9391e7e7e5e1dvdpdhd8czcocicfcdcbcac9c9c9c8c8c7c6c5c4c2c0bzbxbybtbrak9z9n8qdxdsdrdrdidcd3cuclcgcecdcccbcacac9c9c8c8c7c6c5c4c2c1c0bzbubnbnae9v9n93dmdkdidcd5cxcpckchcfcfcdcbcbcac9c9c9c9c9c8c7c6c4c2c1bzbqbkbmbga69r9k8od5d0czctcpcmcjcichcgcececbc6c1bybwbvbububtbwbxbwbvbtbmbgblbhb79y9o8w85crcpcocmclckcjcichchcdc5bzbpblblbkbkbjbjb5blbmbmblbjbgbbb8b4at9f918c85cqcocnclckckckcjchc6bwbobmbkawb5b4b3b2b1axavavavauanauavb0b1as948k8c7tcqcocncmclcjchcec5bhavauauauauavawawawawavau8s8o8va1a2a7amamad8n8j847ccrclcichchcdc9c3blavaf9g8p8vatauavavavau8q8i8n8n94a29x9l9x9h938m887o73c7c3bzc0c0bybubqbbaia4958n8m8l8i8j8k8i8i8i8i8l8m8m9f9g94938t8p8o7z7j71bqbmbkblbnbnbmbgb2ac9u9c8n8m8i8i8i8i8i8i8j8l8k8k8k8n8y8o8p8n8l857m6z6ibgbgbebfbebbb9b4aqa59h948m8l8k8k8l8l8k8k8j8j8j8i8i8k8l8l8k8g847m736i60b0ayaxaxayawavaraga09g8x8k8j8j8j8i8j8i8i8i8h8g8d8a888a8a857v7h716j625lakakakajalaiahada29q9c8z8o8i8h8h8h8h8g8f8d8a8a86807u7t7t7n7b6x6h615g51a7afafada9a4a39y9l988w8j88878b8a878583817z7w7w7u7t7n7h7h766s6e5z5i514ma0a09x9v9v9q9p9n968r8c7y7v7z807x7t7q7p7o7m7j7j7h7g7e7a7a6r6c5y5k524m479h9k9i9h9i9c9b988u8d7o7k7n7p7m7k7f7e7d7c7b7b7975737273706d5y5i534l453r959a9d9b988y8x8w8h837k7f7g7d7b79797672706y6y6v6r6q6r6u6e5z5j514k453q3e918q8s8r8p8k8j8i857x7j7a76716x6v6v6t6p6m6k6k6i6e6e6i6f5x5i514k463s3d2r8w8g8c8b8b8685857u7p7h786z6r6l6h6h6e6b696867666666665t5f514m483s3e2q2m8i8f8b898a7s7r7q7g7d796z6s6m6d686665656565656463605u5n5g4w4b3u3e2r2j2d7p828482827f7d7c746y6s6m6f6963636261615y5x5v5t5s5s5n5g5a4x443j2x2h2a1v767i7l7i7i716z6x6q6k6d645x5r5s5w5t5o5m5k5j5i5f5e5d5c5953513x3c2g2c1r1b6r727574756n6k6j6b655w5n5e5g5k5k5g5b585756555251504y4y4x503w302c241f0u6c6o6u6s6r6a66645v5q5k5b5658585553514z4w4u4t4u4r4o4m4n4s4l3o2f2b1u1a0s5z686b69695w5r5q5q5e5b5752504v4s4r4q4p4l4i4g4g4e4a4b4g4g44392b281p170r5q5w61605z5k5d5c534p4r4z4z4u4m4h4e4d4b484644434140454a433f2y29251m150p5i5k5l5i5h564z4y4p4e454e4o4q4i4b45403y3x3w3w3w3w3w3z3u3l352p27221l150p5c5a524z4y4u4l4k4e453z3v45484847413w3w3v3v3v3v3u3t3k37332w2g25201k130n54524t4r4q4i4746433h34393j3o3n3n3p3s3q3o3m3k3j3h3g312z2q2n2c231z1k110n534s4c4846443s3s3s3j313131373436383b3c3b3b3b3b3b3b3a372u2i27221s1c0v0l3s3d3r3t3s3s3f3e3e3q352x2x2y3337383b3b3b3b3b3b3b3b3a37322y2a221u1e0x0l382v2r2x3p3n313130382x2v2t2x30343039383a3b3b3a39262323282w2n231x1i0w0k382z2r2p35342n2n2m2u2u2q2p2x2x2f211y1y223b3b3b241v1v1v202j2p231y1e0u0k3d332t2n2m2n2k2h2h2s2q2m2o2r2s201v1x1x1w1z1z1y1v1u1v1v1v242l23201b0r0j3h352t2l2k2l2m2l2m2q2p2i2o2n2m1y1v1y1z1u1u1u1u1t1t1u1u1u1z2g211y180q0i3h352t2k2j2j2m2l2m2n2j2f2j2j2h1v1u1y1y1t1s1s1s1s1s1s1s1u272b1z1w140n0h3h352t2i2h2h2l2l2l2m2k2c2g2g2c201t1t1u1r1r1r1r1r1r1r1s1z25231z1r110l0h3d332t2h2g2g2j2i2i2i2i2a2b2c2825201u1r1q1q1q1p1p1q1q1u1z201w1w1h100l0g372x2o2g2e2e2f2a2e2f2g27242826211x1u1p1o1o1o1o1o1o1p1r1u1t1s1i1a0x0j0g312u2s2f2c2c2d2d2c2c2d2522201x1x1u1p1n1m1l1l1l1m1m1n1p1p1o1d180y0u0i0g2y32322g2b2a2b2b2a29222225211x1w1s1q1n1k1g1f1f1d1d1e1c16110v0r0l0j0f0g2y2z2y2m2a29292827261x21211x1r1o1l1i1f1c1a181614110y0v0s0p0m0j0i0g0f0f'
// Places that are level, or lie below a wall, so that the slope does not reach through it.
const FLAT=[[[[-10,106],[34,106],[40,113],[40,125],[33,131],[-8,132]],-21.5],[[[1,188],[43,186],[52,200],[48,204],[0,206]],-40.5],[[[1,204],[52,202],[60,214],[58,232],[46,240],[8,240],[-2,228],[-3,212]],-46]]
const CHURCH=[-36,-66,36,40]
/** Height of the slope: grid of the garden, or of the bare hill before it. rim(x, z): the wide ground that it runs into at its edge. */
function slope(laid,rim){
  let h=Array.from({length:NX*NZ},(_,i)=>parseInt(HEIGHTS.slice(i*2,i*2+2),36)/10-52)
  const node=(i,j)=>h[Math.max(0,Math.min(NZ-1,j))*NX+Math.max(0,Math.min(NX-1,i))]
  if(laid)h=h.map((v,n)=>{const x=WEST+n%NX*STEP,z=NORTH+Math.floor(n/NX)*STEP;return FLAT.find(([ring])=>within(ring,x,z))?.[1]??v})
  // Without the terraces the hill falls evenly.
  else for(let r=0;r<6;r++)h=h.map((v,n)=>{const i=n%NX,j=Math.floor(n/NX);return j<8||i<8?v:(v*2+node(i-1,j)+node(i+1,j)+node(i,j-1)+node(i,j+1))/6})
  h=h.map((v,n)=>{const x=WEST+n%NX*STEP,z=NORTH+Math.floor(n/NX)*STEP,e=Math.min(1,Math.min(x-WEST,EAST-x,SOUTH-z)/16),s=e*e*(3-2*e),out=rim?rim(x,z):v;return e<1?v*s+(out+(e?0:-.4))*(1-s):v})
  const height=(x,z)=>{const p=Math.max(0,Math.min(NX-1.001,(x-WEST)/STEP)),q=Math.max(0,Math.min(NZ-1.001,(z-NORTH)/STEP)),i=Math.floor(p),j=Math.floor(q),a=p-i,b=q-j,[o,e,s,d]=[node(i,j),node(i+1,j),node(i,j+1),node(i+1,j+1)];return a+b<1?o+(e-o)*a+(s-o)*b:d+(s-d)*(1-a)+(e-d)*(1-b)}
  return {height,node}
}
let bare,laid
const slopeOf=year=>year<OPENED?bare:laid
/** Shapes the ground of the city around the church, see `form` in src/cityView.js. */
export function shapeHill({heights,nx,ny,dx,dz,x1,z1,place,year,ground},spot){
  const [ox,oz]=place(...spot),rim=(x,z)=>ground(x+ox,z+oz)-ZERO
  bare??=slope(false,rim);laid??=slope(true,rim)
  const {height}=slopeOf(year),held=(x,z)=>x>WEST&&x<EAST&&z>NORTH&&z<SOUTH,[w,n,e,s]=CHURCH
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=i*dx-x1-ox,z=j*dz-z1-oz
    if(held(x,z)){
      // The coarse ground hides below the fine one.
      let low=Infinity;for(let a=-24;a<=24;a+=8)for(let b=-24;b<=24;b+=8)if(held(x+a,z+b))low=Math.min(low,height(x+a,z+b))
      heights[j*nx+i]=Math.min(heights[j*nx+i],ZERO+low-1.5)
    }else if(x>w&&x<e&&z>n&&z<s)heights[j*nx+i]=ZERO-.6
  }
  return (x,z)=>held(x-ox,z-oz)?ZERO+height(x-ox,z-oz):undefined
}
/** The slope of the city with all that stands on it, y 0 at the square. After shapeHill its edge meets the ground of the city. */
export function montmartre(k){
  for(const [{height,node},span] of [[bare||slope(false),[-1e4,OPENED-1]],[laid||slope(true),[OPENED,TODAY]]])k.using({span,loose:true},()=>{
    // Below the garden on the east side runs a street.
    for(const street of [false,true])k.using({ink:street?'#c0b8a5':'#74864f',kind:PLAIN},()=>{for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){
      if((node(i,j)<-47.5&&i>24)!==street)continue
      const p=(a,b)=>[WEST+(i+a)*STEP,node(i+a,j+b),NORTH+(j+b)*STEP],n=(a,b)=>{const x=node(i+a-1,j+b)-node(i+a+1,j+b),z=node(i+a,j+b-1)-node(i+a,j+b+1),l=Math.hypot(x,z,2*STEP);return [x/l,2*STEP/l,z/l]}
      for(const q of [[[0,0],[0,1],[1,0]],[[1,0],[0,1],[1,1]]])k.tri(...q.map(c=>p(...c)),q,q.map(c=>n(...c)))
    }})
    const way=(points,wide,ink)=>k.using({ink,kind:PAVING},()=>{
      const list=points.flatMap((q,i)=>{const o=points[i-1];if(!o)return [q];const n=Math.ceil(Math.hypot(q[0]-o[0],q[1]-o[1])/3);return Array.from({length:n},(_,e)=>[o[0]+(q[0]-o[0])*(e+1)/n,o[1]+(q[1]-o[1])*(e+1)/n])})
      const side=list.map((q,i)=>{const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-1,0,1].map(s=>[q[0]+(b[1]-a[1])/l*wide/2*s,q[1]-(b[0]-a[0])/l*wide/2*s])})
      for(let i=1;i<side.length;i++)for(const s of [0,1])k.lid([side[i-1][s],side[i-1][s+1],side[i][s+1],side[i][s]],(x,z)=>height(x,z)+.3)
    })
    way([[-56,97],[-40,96.5],[-20,91],[0,86],[20,84],[40,84],[51,79],[58,69],[65,59],[78,42]],11,'#a19d95')
    if(span[1]<TODAY)foyatier(k,height,{small:true,years:span,flight:(list,wide)=>k.using({ink:'#c9c4b8',kind:PLAIN},()=>{for(let i=1;i<list.length;i++)k.stairs(list[i-1],list[i],wide,{tread:.8})})})
    else{
      way([[-2,162],[9,160.5],[29,159],[40,157]],5,'#c2bbaa')
      k.using({ink:'#c2bbaa',kind:PAVING},()=>{k.lid(FLAT[0][0],-21.3);k.lid(FLAT[1][0],-40.15);k.lid(FLAT[2][0],-45.8)})
      garden(k,height,{small:true,years:span})
    }
  })
}
