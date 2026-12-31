import {inValley} from './valley.js'
import town from './towns/kyffhausen.js'
import {carpenter,F,spot} from './timber.js'
import {props} from './props.js'
import {chance,ruins} from './ruin.js'
import {stand} from './leipzigfigures.js'
import {arms,emperor,history,rider,trophy,warrior} from './kyffhausenFigures.js'
import {apartFrom,ASHLAR,DARK,frame,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,ROCK,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand: outlines after the land register of Thuringia and its aerial picture, heights measured in five photographs from the
// air whose cameras were worked out from that plan. x runs along the axis of the monument to the east, z to the south, both from the
// middle of its tower. Level 0 is the south side of the ring terrace, 440 m above the sea.
const ZERO=440,REDS=['#a5786a','#98695b','#b08374','#8f6052','#a98374'],STONE='#a07365',MORTAR='#7d5a4d',TRIM='#a98071',COPE='#8d7365',DECK='#a58c7d',GRAVEL='#c6a18d',OLD='#a87a68',ROCKS='#a3705f',COPPER='#5c776e',SLATES='#565b63',LAWN='#7a8a48',TILE='#b3583c',ROAD='#8f8c89'
const CODE='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',read=text=>Array.from({length:text.length/2},(_,i)=>CODE.indexOf(text[i*2])*62+CODE.indexOf(text[i*2+1]))
// The hill, every 15 m from 330 m west and north, in decimetres over 250 m, laid through the height lines of the topographic map.
const HILL=read('DkDYDMD8CvChCSCBBsBVB8B6BDBIBMBNBMBJApAH9l9I8w8h8Y8S8N8I8C847t7g7S7D6z6l6a6R6L6H6E6D6D6D6DEHE6DtDhDUDJD7CvCgCPC9C2C1C2C1BzBtBgBFAhA79a9C8y8u8s8q8n8i8Z8N887r7Z7H716n6e6X6T6R6Q6Q6Q6REqEfETEHE6DyDrDkDbDPDDD3CvCqClCeCSCABiB9AW9u9R9J9M9P9Q9O9K9B8x8f8K7x7b7H716q6k6g6f6f6f6f6fFSFIF6EuEjEeEeEfEcEUEIE4DsDhDXDND8CmCJBjB5AN9h9pA1A7A8A8A49v9f9J8s8Q7x7Y7F736x6v6v6w6w6w6wG8FzFoFaFNFJFTFfFgFcFOF7EoEYENEBDuDWD2CTBtBJAqAsB1B2B0B1AzAoAUA39W8w8M7p7T7H7C7D7F7G7H7F7EGsGlGbGMG4FwGJGcGhGfGRG8FjFNFDF6EoENDrDLCtCYCOCMCKCDC1C7C6BsBTAvAH9Z8p877i7W7T7X7d7f7e7b7XHgHdHXHMH7H1HLHcHiHeHRH6GdG6G6G6FlFHEhECDtDpDwE0DpDcDVDXDRD7CaBvB8AI9R8d857o7n7x888B867y7rIXIbIbIYIUIUIeInIqIjIUI9HiHJH8GxGdGCFSEwEkEuFMFhFFEzEzF8EwESDoD0C6B9AD9J8Z85878X8p8p8c8N8AJPJbJkJpJtJwK2K6K5JvJeJIIuIXIEHuHTGqG2FWFPFiGFGZGOG6GJGVGHFmF3E7D7C5B4A69C8N8W9O9o9b998i8QKHKaKtL8LHLMLPLSLPLDKtKWK8JkJMIxISHlGsGDFxGRH1HPHVHTHXHYHKGsG9FBE8D4C1B3AA9W9iAgBAAN9a8w8ZL5LWLzMPMdMfMiMmMmMXMALlLMKwKWK5JcJ1IBHNH1HTI0ISIhIlIkIdILHpH5GAF8E2D0C5BLAuB0BXBfAh9h8u8ZLmMKMvNaNrNnNoNyO9NmNOMzMYM7LgLEKnKNJYItIcInJCJdJzK0JwJkJOInI0H5G5ExDwD5CQC2BuBrBWAg9Z8c8UMKMvNZOCOYOdOjOtOxOnOVO9NjNIMqMMLsLMKmKHK4K9KQKnL6LCL8KsKSJlItHvGsFmEmDzDOCyCdCHBhAp9j8X8kMkNLNxOWOyPGPUPfPjPfPWPHOwOXO3NVMyMQLvLZLPLRLeLxMEMPMNM2LSKgJlImHgGXFXEmEGDrDPCrCBBMAU9o9jN2NcODOmPJPmQ6QLQUQUQUQOQCPsPOOpOCNXN8MpMhMjMtNBNRNiNlNHMULZKdJfIYHLGFFTF8EoEHDbCrC8BUB2AuNCNmONOzPdQCQcQxRCRLRRRURRRFQrQMPiOzOdOFO9O8OGOdOtPCPBObNYMRLSKYJQICGzG6G4FzFDEPDeD0CVCCC5NINqOQP4PmQSR1RVRsS8SJSRSXSUSGRwRRQtQUQDQ2PxQ4QNQfQqQmQDOnNLMFLFKDJAIAHSHBGpG5FDERDrDUDJDFNINoOMOzPkQYRIRvSRSmT1TDTLTPTQTOT3SdSISARvRmRpS3SLSQSTSIQyOmN6M2L5KDJSIsIRHvH4G1FAEfEREPESNGNjOCOjPZQYRRSDSrTETWTlTwU4UAUDU9TsTjTUTLTGTGTMTVTeTnTpSyQeOKMyM3LJKhKCJmJIIJGtFmFTFMFTFgNBNdO4OVPOQORIS6SoTLTmU5UIUSUaUfUfUdUgUUURUMUJUGUJURUZUZUCSMPpNzN6MPLrLQL1KbJbI5GwGaGNGWGdN6NYO0OXPFQ4QtRhSSTATnUBUPUaUjUqUuUxUzUxUuUqUlUhUhUmUrUoUNT7R8PNOANTMxMXM6LXKdJVIZI2HmHgHYN0NSNwOSP3PgQMR8RuShTYTzUDUQUbUjUpUvUzUzUwUrUlUhUhUkUmUjUPTkRwQOPFOUNwNYN8MYLjKqK4JVJBIvIbMrNKNoOJOoPGPmQVRCS0SlTKTfTyUDUKUSUbUgUiUeUYUQULUKULUNULU6TLS5QwPzPHOmOROANaMpM5LTKyKaKDJlMfN8NdO9OaOxPOPyQaRDRoSKSjTCTXTYTiTyU5U9U6TwTnTgTdTeThTiTbSyRvR9QQPoPNP6OzOYNqNDMnMPLzLWKyMPMsNNNtOIObOzPRPvQOQmR7RRRpS9SGSSSqSyTFTDT1SrSjSfShSlSoSlSORjR8QZQ6PiPQPqPgOxODO5NjNFMhMDM5MWMyNQNoO9OUOrPFPYPmPsPvQ8QTQeQjQsRFReRnRnRgRVRTRXRdRjRjRYREQrQVQAPoPOQaQaQ9PqPNOlO6NVN6LiM6MVMtNGNaNuOEOYOmOrOlOVOZP0P9P2OmPWQ1QEQEQ3Q3Q8QGQOQXQfQgQbQRQHQ7Q3QIQpQoQdQSQ0PAOLNkNGLHLdLzMKMfMyNHNZNqO4O3NvNlNnO0O5NzO2OROmOtOmOYOgOpOyP8PMPbPnPtPvPuPvQ1QJQfQeQSQHPsP3OCNaN1KoL8LRLkM2MKMbMrN6NGNJNHNENHNNNRNTNZNmNvNvNlNhNhNiNoNuOEOdOwPAPKPPPUPdPrQBQ6PoPZPCOYNoN9MXKKKcKsL8LOLfLvM9MMMVMcMgMjMpMvN1N5NANGNINFN8N2MzMxMvMsNKNnOAOSOhOoOsOvP0P5P0OjORO8NeN0MOLpJpK4KJKXKlL0LDLQLcLnLxM6MFMPMZMgMlMoMqMpMkMcMVMPMMMMMSMkN8NVNqO4O6O5O2NyNsNlNWNEMuMSLuLKKiJIJWJjJwK8KJKVKhKtL5LILWLlM0MDMNMSMTMTMQMJM9LzLsLqLsM0MEMWMqNBNONHNAN2MtMiMVMFLyLcLBKeK7JVIlIxJ9JJJTJcJlJwK8KMKcKuLDLXLsM5M6M5M4M2LsLdLQLILHLMLVLfLqM4MHMNMHM7LyLmLXLEKxKhKLJuJPIsIIIDIOIYIgInIuJ0J8JKJaJtKEKbKzLPLjLdLYLXLZLLL1KlKcKaKhKvKzL4LALGLHLCL2KrKeKNK4JmJTJ5IdI8HdH7HfHoHxI4I8IAICIHITIlJ6JUJtKIKfKtKuKqKnKiKWKEJxJmJjJqK3K8K9KBKCKBK5JwJkJWJHIzIgIKHuHPGsGSG0H5HEHMHRHSHPHLHMHYHtIHIgJ5JTJoK0K1JxJtJmJaJKJ3InIgIlJ3J6J7J8J7J5IzIqIeIQIBHvHdHGGqGKFmFOEyGUGdGkGqGoGfGUGLGdH0HQHqIFIbItJ4J2IyIuInIdIOI5HkHSHSHjHuI0I2I2HzHtHkHYHLH8GvGdGIFrFOEuETE2FrFyG6GFGBFvFiFdFoG9GYGyHNHhHuI0I0HvHtHpHhHUH9GjGIGCGWGkGtGxGyGvGqGiGXGHG9FzFjFOEyEWE3DbDAFCFHFMFQFKF7EwEuF2FJFfG4GVGnGuGxGwGtGsGrGnGeGIFsFVFPFXFiFqFuFvFtFpFkFbFSFKFAEuEYE8DgDDClCJEVEWEWEUENEDE5E4EBEPEjF7FXFoFtFvFuFsFtFtFrFmFRF2EkEdEgEmErEuEuEtErEoEkEfEaEREADmDKCrCOBwBVDoDlDgDZDQDHDBDADHDTDkE5EQEgEpEtEuEuEvEvEtEmEWECDvDrDsDuDwDxDwDwDvDvDuDtDrDlDUD1CVC1BZB8AiD7D0CrCgCVCKCECECLCVCkD2DMDcDnDtDwDyDzDzDxDqDeDQDDD9D7D6D5D4D1D0D1D2D3D4D6D8CoCCBeBAAjAL9xCTCJC6BsBcBOBGBJBQBaBkC3CNCeCqCxD0D3D5D6D5D0CsCiCZCTCQCNCJCEC9C6C9CBCCCDCCCABoBDAhAG9u9a9FBrBfBQB8ApAUAKASAdAnAwBEBXBnByC5C9CACECHCHCEC9C2BvBqBlBgBbBVBOBKBMBNBMBJBCAzAaA49e9M968r8bBJB5ApAXAC9p9d9oA0ABAMAaAqB3BEBKBOBOBUBYBZBXBUBPBJBEB9B4AyAsAlAhAfAdAZASAF9v9S8t8c8V8M8C80')
const hill=(x,z)=>{const a=Math.max(0,Math.min(43.99,(x+330)/15)),b=Math.max(0,Math.min(43.99,(z+330)/15)),i=Math.floor(a),j=Math.floor(b),h=(p,q)=>HILL[(j+q)*45+i+p],s=a-i,t=b-j;return ((h(0,0)*(1-s)+h(1,0)*s)*(1-t)+(h(0,1)*(1-s)+h(1,1)*s)*t)/10+250-ZERO}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
// Read off the aerial picture: the ring terrace with the way around the upper castle, that castle, the terraces of the monument.
const A=list=>list.map(([x,y])=>[x*.22667-192.9,y*.22667-117.2])
const RING=A([[1093,290],[1100,322],[1165,340],[1215,375],[1250,420],[1270,470],[1278,530],[1268,590],[1240,645],[1195,690],[1140,718],[1070,733],[1000,728],[930,705],[860,680],[800,660],[740,641],[690,632],[600,630],[500,630],[440,614],[340,574],[260,528],[180,463],[108,393],[72,340],[60,305],[76,270],[130,257],[230,275],[330,312],[400,340],[450,362],[520,372],[620,372],[720,360],[790,372],[880,372],[905,322],[975,281]])
const UPPER=A([[735,590],[690,604],[620,606],[560,603],[500,599],[425,586],[300,520],[230,457],[160,402],[112,345],[95,310],[130,293],[230,315],[340,350],[420,378],[440,395],[620,412],[700,432],[745,447]])
const LEVELS=[[480,480,9.8],[600,500,9.9],[740,520,9.7],[740,590,9.7],[210,370,15.2],[290,395,13.8],[108,340,7],[170,425,7],[300,505,7.4],[430,560,8.4],[360,390,11.5],[560,585,9.4],[130,300,9]].map(([x,y,h])=>[...A([[x,y]])[0],h])
const upper=(x,z)=>{let s=0,t=0;for(const [a,b,h] of LEVELS){const w=1/(Math.hypot(x-a,z-b)+1)**3;s+=w*h;t+=w}return s/t}
const SOUTH=[[-27,12],[-27.3,16.2],[-25.2,19.6],[-22.7,21.1],[-18.2,21.4],[-17.9,23.7],[-14.4,24.6],[-11.1,27.1],[-6.1,28.6],[.6,28.9],[6.4,27.9],[10.6,25.6],[13.9,23.7],[46,23.7]],NORTH=SOUTH.map(([x,z])=>[x,-z])
const HOTEL=A([[120,828],[480,846],[690,915],[705,1000],[700,1090],[560,1105],[340,1045],[250,955],[130,885]]),PARK=A([[-40,858],[60,890],[170,980],[260,1040],[360,1085],[500,1112],[620,1112],[740,1075],[850,1030],[870,985],[990,980],[1005,1080],[990,1200],[870,1220],[740,1150],[620,1165],[480,1190],[340,1185],[240,1120],[130,1010],[60,940],[-40,905]])
const LOWER=[[207.5,38.3],[239.8,41.7],[283,46.9],[289.9,48.5],[286.5,79.2],[279.7,83.4],[266,88.5],[252.5,93.6],[238.9,96.2],[224.5,97.9],[213,94.5],[205.8,87.7],[202.4,80],[202.4,61.3]]
const rise=z=>Math.max(0,Math.min(2,(24-z)*.03)),beside=(line,x,z)=>apartFrom(line,x,z,true)
// Cliffs of the old quarry above the inn: [x, z, top, foot], the hill on the left.
const CLIFFS=[A([[370,690],[430,705],[480,690],[520,668],[590,690],[650,705],[710,715],[760,745],[800,790],[830,815]]).map((p,i)=>[...p,[-17,-13,-12,-9,-10,-13,-15,-18,-22,-26][i],[-22,-25,-27,-22,-23,-26,-29,-33,-37,-39][i]]),A([[820,810],[900,820],[940,850],[1000,880],[1040,905],[1080,915],[1130,890],[1180,880]]).map((p,i)=>[...p,[-27,-26,-28,-31,-33,-32,-28,-26][i],[-39,-42,-44,-45,-46,-44,-38,-31][i]])]
const land=(x,z,natural)=>{
  const far=soft(Math.hypot(x,z),285,345);let y=hill(x,z)*(1-far)+(natural-4)*far
  if(within(RING,x,z)&&beside(RING,x,z)>(z<-30&&x<-60?.4:3.4)){
    if(within(UPPER,x,z))return upper(x,z)
    if(x>-27.6&&x<46&&Math.abs(z)<(x<14?27:23))return .5
    // The wooded bank between the castle court and the way on its north side.
    if(x>-98&&x<-26&&z<-14&&z>-48){const d=beside(UPPER,x,z);return mix(9.4,rise(z),soft(d,.5,15))}
    return rise(z)
  }
  if(z<-38&&x>-75&&x<14)return Math.min(y,1.4)
  const d=beside(RING,x,z);y=Math.min(y,z<-30&&x<-60?rise(z)-.3-d*.12:-1.2-d*.16)
  for(const rim of CLIFFS)for(let i=1;i<rim.length;i++){const [a,b]=[rim[i-1],rim[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,s=((x-a[0])*dx+(z-a[1])*dz)/l,o=-(x-a[0])*dz+(z-a[1])*dx;if(s>=-.02&&s<=1.02&&o>-9&&o<16)y=o>0?Math.min(y,mix(mix(a[3],b[3],s)+.4,y,soft(o,7,16))):mix(mix(a[2],b[2],s),y,soft(-o,.5,9))}
  for(const [pad,h] of [[HOTEL,-50],[PARK,-51]]){const e=within(pad,x,z)?0:beside(pad,x,z);if(e<9){const t=pad===PARK?h+3*soft(-x,120,200):h;y=mix(t,y,soft(e,.5,9))}}
  return y
}

function build(k,ground){
  const p=props(k,ground),m=carpenter(k,{stone:STONE,trim:TRIM,roof:SLATES,dark:'#3b2f2a',bar:'#3a3634'}),{loose,block,arch,pane}=m,{wall:broken,line,crag}=ruins(k,ground)
  const u=(ink,kind,draw,more)=>k.using({ink,kind,...more},draw),item=(name,text)=>({item:{name,text}})
  // ---- Rough blocks. A surface is S(u, y, o): u to the right, o before it.
  const flat=f=>(a,y,o=0)=>spot(f,a,o,y),num=v=>typeof v==='function'?v:()=>v
  /** Rusticated ashlar between u = a and b, both may change with the height. gaps: y => [u0, u1] or nothing. */
  function rough(S,a,b,y0,y1,{gaps=[],high=.68,wide=1.35,out=.17,seed=0,inks=REDS}={}){
    const A=num(a),B=num(b),n=Math.max(1,Math.round((y1-y0)/high)),h=(y1-y0)/n,lists=inks.map(()=>[])
    for(let i=0;i<n;i++){
      const lo=y0+i*h,hi=lo+h,mid=(lo+hi)/2,cuts=gaps.map(g=>g(mid,h)).filter(Boolean).sort((s,t)=>s[0]-t[0]);let s=A(mid)
      for(const [e,next] of [...cuts,[B(mid),B(mid)]]){for(let q=s,j=0;q<e-.12;j++){let r=q+wide*(.72+.36*(chance(i+seed,j,3)+1));if(e-r<wide*.35)r=e;lists[Math.floor((chance(q,lo+seed,1)+1)*2.499)].push([q+.02,r-.02,lo+.02,hi-.02,out*(1+.5*chance(q,lo,7+seed))]);q=r}s=Math.max(s,next)}
    }
    inks.forEach((ink,i)=>loose(ink,PLAIN,()=>{for(const [c,d,e,g,o] of lists[i]){const w=Math.min(.09,(d-c)*.2),q=[[c,e],[d,e],[d,g],[c,g]].map(([s,y])=>S(s,y,.005)),r=[[c+w,e+w],[d-w,e+w],[d-w,g-w],[c+w,g-w]].map(([s,y])=>S(s,y,o));k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}}))
  }
  const under=(c,r,s)=>y=>y<s?[c-r,c+r]:y<s+r?[c-Math.sqrt(r*r-(y-s)**2),c+Math.sqrt(r*r-(y-s)**2)]:null
  /** The points of a round arch and its legs from the left foot over the top to the right one. */
  const bow=([c,r,s,low],n=14)=>[[c-r,low],...Array.from({length:n+1},(_,i)=>[c-r*Math.cos(Math.PI*i/n),s+r*Math.sin(Math.PI*i/n)]),[c+r,low]]
  /** A wall with arches [middle, radius, springing, sill] cut out of it. */
  function pierced(S,a,b,y0,y1,arches,ink=MORTAR,kind=ASHLAR){u(ink,kind,()=>{let at=a;const q=(c,d,e,g)=>d>c&&g>e&&k.quad(S(c,e),S(d,e),S(d,g),S(c,g));for(const v of arches){const [c,r,,low]=v,l=bow(v);q(at,c-r,y0,y1);q(c-r,c+r,y0,low);for(let i=1;i<l.length-2;i++)k.quad(S(...l[i]),S(...l[i+1]),S(l[i+1][0],y1),S(l[i][0],y1));at=c+r}q(at,b,y0,y1)})}
  /** The inside of an arch, from the surface S to another one behind it. */
  const tunnel=(S,T,v,ink=STONE,kind=ASHLAR)=>u(ink,kind,()=>{const l=bow(v);for(let i=0;i<l.length-1;i++)k.quad(S(...l[i]),T(...l[i]),T(...l[i+1]),S(...l[i+1]))})
  /** Wedge-shaped stones around an arch. */
  const fan=(S,[c,r,s],R,n=13,o=.24)=>REDS.forEach((ink,j)=>loose(ink,PLAIN,()=>{for(let i=0;i<n;i++)if((i*7)%5===j){const a=Math.PI*(i+.03)/n,b=Math.PI*(i+.97)/n,far=R+(i%2?.12:-.1),q=(t,d,h)=>S(c-Math.cos(t)*d,s+Math.sin(t)*d,h),e=(b-a)*.08;const base=[q(a,r,0),q(b,r,0),q(b,far,0),q(a,far,0)].reverse(),top=[q(a+e,r+.04,o),q(b-e,r+.04,o),q(b-e,far-.08,o),q(a+e,far-.08,o)].reverse();k.quad(...top);for(let g=0;g<4;g++){const h=(g+1)%4;k.quad(base[g],base[h],top[h],top[g])}}}))
  const slab=(ring,y0,y1,ink=COPE,kind=PLAIN,o)=>u(ink,kind,()=>k.solid(ring,y0,y1,o)),box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
  /** A breastwork along a line with its coping and stones that stand up from it. inside: on which side the terrace lies, 1 or -1 of the face. */
  function rampart(list,y,{thick=.8,foot=.6,every=7.5,knob=.75}={}){
    let far=0;for(let i=1;i<list.length;i++){const f=F(list[i-1],list[i]);u(STONE,ASHLAR,()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-thick),f.at(0,-thick)],y-foot-.9,y));loose(COPE,PLAIN,()=>{block(f,-.05,f.long+.05,y,y+.2,.12,-thick-.12);block(f,-.02,f.long+.02,y+.2,y+.32,-.06,-thick+.06)})
      for(let s=every-far%every;s<f.long-.2;s+=every)loose(COPE,PLAIN,()=>{const o=-thick/2;k.sweep([[.62,0],[.62,knob*.55],[.3,knob]].map(([r,h])=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>spot(f,s+a,o+b,y+.1+h))))});far+=f.long}
  }
  /** Steps from u = a at the height y0 down along a face to b at y1, between o0 and o1 before it. */
  const flight=(P,a,b,y0,y1,o0,o1,low)=>{const n=Math.max(2,Math.round(Math.abs(y1-y0)/.17));u('#a08476',PLAIN,()=>{for(let i=0;i<n;i++){const s=mix(a,b,i/n),t=mix(a,b,(i+1)/n),y=mix(y0,y1,(i+1)/n);k.solid([P(s,o0),P(t,o0),P(t,o1),P(s,o1)],Math.min(low,y-.4),y,{under:false})}})}

  // ---- The terraces.
  u(DECK,PAVING,()=>{
    k.lid([...SOUTH.slice(0,-1),[46,23.7],[46,16.7],[42.1,16.7],[42.1,13.3],[-15,13.3],[-27,12]],9.72);k.lid([...NORTH.slice(0,-1),[46,-23.7],[46,-16.7],[42.1,-16.7],[42.1,-13.3],[-15,-13.3],[-27,-12]].reverse(),9.72);k.lid([[-27,12],[-15,13.3],[-15,-13.3],[-27,-12]],9.72)
    k.lid([[42.1,16.7],[51.8,16.7],[53.4,15.1],[53.4,-15.1],[51.8,-16.7],[42.1,-16.7]],9.72)
  },item(['Terrace','Terrasse'],['The terraces around the tower rest on vaults. Bruno Schmitz let the wall grow out of the rock, so that rough stone and quarried cliff hardly differ.','Die Terrassen um den Turm ruhen auf Gewölben. Bruno Schmitz ließ die Mauern aus dem Fels wachsen, sodass roher Stein und gebrochener Fels kaum zu unterscheiden sind.']))
  for(const s of [1,-1]){
    const line=(s>0?SOUTH:NORTH).slice(1),face=(a,b)=>s>0?F(a,b):F(b,a),base=(x,z)=>ground(x,z+s*2)-1.6
    // The rounded bastion, below it living rock.
    for(let i=1;i<line.length-1;i++){const f=face(line[i-1],line[i]),S=flat(f),y=Math.min(base(...f.at(0)),base(...f.at(f.long)));u(MORTAR,ASHLAR,()=>k.quad(S(0,y),S(f.long,y),S(f.long,10.2),S(0,10.2)));const rock=i>4&&i<11?5.6:i>2?3:1;rough(S,0,f.long,rock,9.9,{seed:i*3+s})
      if(i>2)u(ROCKS,ROCK,()=>{const n=Math.max(1,Math.round(f.long/1.3)),R=(a,j)=>S(f.long*a/n,mix(y,rock+.7*chance(f.at(f.long*a/n)[0],s,2)+.4,j/5),(a===0||a===n?.32:.32+.3*chance(a+i*9,j,5))+(1-j/5)*.5);for(let a=0;a<n;a++)for(let j=0;j<5;j++)k.quad(R(a,j),R(a+1,j),R(a+1,j+1),R(a,j+1));for(let a=0;a<n;a++)k.quad(R(a,5),R(a+1,5),S(f.long*(a+1)/n,R(a+1,5)[1],0),S(f.long*a/n,R(a,5)[1],0))})}
    // The long wall with its three arches, their floors behind a balustrade.
    const f=face([13.9,s*23.7],[60.6,s*23.7]),S=flat(f),at=x=>s>0?x-13.9:60.6-x,arches=[19.6,27.9,36.3].map(x=>[at(x),2.75,4.3,1.6]).sort((a,b)=>a[0]-b[0]),e=[at(13.9),at(46)].sort((a,b)=>a-b),T=(a,y)=>S(a,y,-6.5),low=-.8
    pierced(S,e[0],e[1],low,10.2,arches);for(const v of arches){tunnel(S,T,v);fan(S,v,4,13);u('#6e564b',DARK,()=>{const l=bow(v);for(let i=0;i<l.length-1;i++)k.polygon([T(...l[i+1]),T(...l[i]),T(v[0],v[3])])});u('#8d7060',PAVING,()=>k.quad(S(v[0]-2.75,1.6),S(v[0]+2.75,1.6),T(v[0]+2.75,1.6),T(v[0]-2.75,1.6)));loose(COPE,PLAIN,()=>{block(f,v[0]-2.7,v[0]+2.7,2.5,2.72,-.5,-.85);for(let q=-2.2;q<2.4;q+=1.1)block(f,v[0]+q-.12,v[0]+q+.12,1.6,2.5,-.58,-.78)})}
    rough(S,e[0],e[1],low+.4,9.9,{gaps:arches.map(([c,r,y])=>y1=>{const R=4.05;return y1<y?[c-r,c+r]:y1<y+R?[c-Math.sqrt(R*R-(y1-y)**2),c+Math.sqrt(R*R-(y1-y)**2)]:null}),seed:40+s})
    rampart(s>0?[...line.slice(0,-1),[46,23.7]]:[...line.slice(0,-1),[46,-23.7]].reverse(),10.35)
    // The great stairs, in two flights beside the hall, and the walls that hold them.
    const P=(x,o)=>[x,s*o];flight(P,46,55,9.72,4.75,16.7,22.9,1);slab(box(55,57.4,...[s*16.7,s*22.9].sort((a,b)=>a-b)),1,4.75,'#a08476');flight(P,57.4,62.4,4.75,1.95,16.7,22.9,.4)
    const out=[at(46),at(62)].sort((a,b)=>a-b);u(MORTAR,ASHLAR,()=>{const side=o=>x=>[x,o];for(const o of [23.7,22.9]){const q=[[46,-1],[62,-1],[62,5.9],[54,5.9],[46,10.35]].map(([x,y])=>[x,y,s*o]);k.polygon((o>23?s>0:s<0)?q.reverse():q)}k.solid(box(61.9,62.6,...[s*22.9,s*23.7].sort((a,b)=>a-b)),-1,5.9)})
    rough(S,...out,low+.4,5.7,{seed:60+s});loose(COPE,PLAIN,()=>{k.beam([46,10.45,s*23.3],[54,6.05,s*23.3],1.05,.42);for(const [o,y,r] of [[23.3,5.9,.6]])k.sweep([54,62.7].map(x=>[[x,y,s*(o-r)],[x,y+.35,s*(o-r)],[x,y+.75,s*o],[x,y+.35,s*(o+r)],[x,y,s*(o+r)]]))})
    // The block between stairs and hall.
    slab(box(53.4,60.6,...[s*14.7,s*16.7].sort((a,b)=>a-b)),1,5.4,MORTAR,ASHLAR);for(const [a,b] of [[[53.4,14.7],[60.6,14.7]],[[60.6,14.7],[60.6,16.7]],[[60.6,16.7],[53.4,16.7]]]){const g=s>0?F([b[0],b[1]],[a[0],a[1]]):F([a[0],-a[1]],[b[0],-b[1]]);rough(flat(g),0,g.long,1.9,5.4,{seed:a[0]+s})}loose(COPE,PLAIN,()=>k.sweep([53.4,60.9].map(x=>[[x,5.4,s*14.5],[x,5.75,s*14.5],[x,6.2,s*15.7],[x,5.75,s*16.9],[x,5.4,s*16.9]])))
  }
  u(DECK,PAVING,()=>k.lid([[53.3,15],[60.5,14.9],[62.4,24],...Array.from({length:19},(_,i)=>{const a=(35.1-i*3.9)/57.2958;return [28.3+41.7*Math.cos(a),41.7*Math.sin(a)]}),[62.4,-24],[60.5,-14.9],[53.3,-15]],1.95))
  // Steps in an arc around the place before the hall; to the north the ground rises to its level.
  u('#a08476',PLAIN,()=>{for(let i=0;i<11;i++){const R=41.7+i*.36,y=1.95-i*.17,ring=(r,h)=>Array.from({length:21},(_,j)=>{const a=(35.1-j*3.51)/57.2958;return [28.3+r*Math.cos(a),h,r*Math.sin(a)]}),q=ring(R,y),w=ring(R+.36,y-.17),e=ring(R+.36,y);if(i<10)for(let j=0;j<20;j++){k.quad(w[j],w[j+1],e[j+1],e[j]);k.quad(q[j],e[j],e[j+1],q[j+1]) }else for(let j=0;j<20;j++)k.quad(w[j],w[j+1],e[j+1],e[j])}})

  // ---- The hall of three arches in the east, open to the court.
  const hall=F([53.4,16.7],[53.4,-16.7]),H=flat(hall),B=(a,y)=>H(a,y,-11.3),three=[7,16.7,26.4].map(c=>[c,3.75,4.9,1.95])
  u(MORTAR,ASHLAR,()=>{},item(['Hall of arches','Bogenhalle'],['Three wide arches on squat columns open to the court where Barbarossa sits. Whoever climbs the stairs beside them reaches the emperor on horseback.','Drei weite Bögen auf gedrungenen Säulen öffnen sich zum Hof, in dem Barbarossa sitzt. Wer die Treppen daneben hinaufsteigt, gelangt zum Kaiser auf dem Pferd.']))
  pierced(H,1.6,31.8,1,10.2,three);const inner=F([42.1,-13.3],[42.1,13.3]),I=flat(inner);pierced(I,0,26.6,1,10.2,three.map(([c,...r])=>[c-3.4,...r]).filter(([c])=>c>3.7&&c<23));for(const v of three){tunnel(H,B,v);fan(H,v,5.5,15,.26);fan((a,y,o)=>I(30-a,y,o),[v[0],v[1],v[2]],4.9,13,-.001)}
  for(const s of [1,-1]){const r=arcs(s);for(let i=1;i<r.length;i++){const f=s>0?F(r[i-1],r[i]):F(r[i],r[i-1]);u(MORTAR,ASHLAR,()=>{const S=flat(f);k.quad(S(0,1),S(f.long,1),S(f.long,10.2),S(0,10.2))});rough(flat(f),0,f.long,2,9.9,{seed:80+i*s,wide:f.long>3?1.35:3})}}
  function arcs(s){return [[46,s*16.7],[51.8,s*16.7],[52.7,s*16.35],[53.2,s*15.8],[53.4,s*15.1]]}
  rough(H,1.6,31.8,2,9.7,{gaps:three.map(([c,r,y])=>v=>{const R=5.55;return v<y?[c-r-(v<4.9?1.25:0),c+r+(v<4.9?1.25:0)]:v<y+R?[c-Math.sqrt(R*R-(v-y)**2),c+Math.sqrt(R*R-(v-y)**2)]:null}),seed:90})
  slab(box(41.9,54.6,-14.8,14.8),.2,1.99,DECK,PAVING);
  // Squat columns with carved capitals before the piers.
  for(const c of [2.15,11.85,21.55,31.25]){const [x,z]=hall.at(c,-1);u(TRIM,PLAIN,()=>{k.cone(x,z,1.42,1.3,1.95,2.3,20);k.cone(x,z,1.12,1.12,2.3,3.35,20,{over:false});k.cone(x,z,1.16,1.5,3.35,4.35,20);k.solid([hall.at(c-1.45,.45),hall.at(c+1.45,.45),hall.at(c+1.45,-2.4),hall.at(c-1.45,-2.4)],4.35,4.9)});loose(REDS[2],PLAIN,()=>{for(let i=0;i<14;i++){const a=i*Math.PI/7;k.cone(x+Math.cos(a)*1.36,z+Math.sin(a)*1.36,.2,.12,3.62,4.2,6);k.cone(x+Math.cos(a+.22)*1.26,z+Math.sin(a+.22)*1.26,.13,.13,3.45,3.6,6)}})}
  rampart([[46,16.9],[51.6,16.9],[53.3,15.2],[53.3,-15.2],[51.6,-16.9],[46,-16.9]].map(([x,z])=>[x+.15,z]),10.35,{every:99})
  loose(COPE,PLAIN,()=>{for(const z of [16.4,-16.4])k.beam([52.4,9.7,z],[54.6,9.4,z*1.12],.4,.45);for(const c of [11.85,21.55]){const [x,z]=hall.at(c);k.beam([x-.3,9.35,z],[x+.75,9.3,z],.38,.4)}})

  // ---- The court with the rock.
  const COURT=[[16,-13.3],[42.1,-13.3],[42.1,13.3],[16,13.3]]
  u(ROCKS,ROCK,()=>{
    const n=20,h=(x,z)=>{const t=(x-15.2)/26.9,e=Math.max(0,(Math.abs(z)-6)/7.3);return mix(4.6+(Math.abs(z)<3.6?-.3:e*3.2),2,soft(t,.06,.62-.15*Math.cos(z*.4)))+(t>.02&&t<.98?1.1*chance(Math.round(x*1.5),Math.round(z*1.5),2)*(1-soft(t,.55,.8)*.85)*Math.min(1,.25+e+t*2):0)}
    const q=(i,j)=>{const x=15.2+26.9*i/n,z=-13.3+26.6*j/n;return [x,h(x,z),z]};for(let i=0;i<n;i++)for(let j=0;j<n;j++){const [a,b,c,d]=[q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j)];k.tri(a,b,c,[a,b,c].map(v=>[v[0],v[2]]));k.tri(a,c,d,[a,c,d].map(v=>[v[0],v[2]]))}
    for(const [x,z,r,y] of [[18,9,2.2,8.4],[18.5,-9.5,2.4,8.8],[22,10.8,2,7.2],[22.5,-11,2.2,7.4],[27,11.6,1.6,5],[25.5,-11.8,1.7,5.6],[20.5,6.4,1.4,6],[20.6,-6.6,1.5,6.2]])crag(x,z,r,r*.8,x*40,2,y,{lean:.35,n:9,rows:5,tip:.3})
  },item(['Court','Felsenhof'],['The court was left as the workers quarried it. The rock seems to have burst open to give the sleeping emperor back.','Der Hof blieb, wie ihn die Steinbrecher hinterließen. Der Fels scheint aufgebrochen, um den schlafenden Kaiser freizugeben.']))
  for(const s of [1,-1]){
    const f=s>0?F([42.1,13.3],[14.7,13.3]):F([14.7,-13.3],[42.1,-13.3]),S=flat(f),at=x=>s>0?42.1-x:x-14.7,v=[24.4,34.2].map(x=>[at(x),2.6,5.6,3.4]).sort((a,b)=>a[0]-b[0]),T=(a,y)=>S(a,y,-4)
    pierced(S,0,f.long,1,10.2,v);for(const a of v){tunnel(S,T,a);fan(S,a,3.7,11,.2);u('#5e4a41',DARK,()=>{const l=bow(a);for(let i=0;i<l.length-1;i++)k.polygon([T(...l[i+1]),T(...l[i]),T(a[0],a[3])])});u('#8d7060',PAVING,()=>k.quad(S(a[0]-2.6,3.4),S(a[0]+2.6,3.4),T(a[0]+2.6,3.4),T(a[0]-2.6,3.4)))}
    rough(S,0,f.long,2.4,9.9,{gaps:v.map(([c,r,y])=>h=>h<3.4?null:h<y?[c-r,c+r]:h<y+3.75?[c-Math.sqrt(3.75**2-(h-y)**2),c+Math.sqrt(3.75**2-(h-y)**2)]:null),seed:110+s})
    // Piers that end as stones on the coping.
    for(const x of [19.2,29.3,39])loose(TRIM,PLAIN,()=>{block(f,at(x)-.7,at(x)+.7,2,10.3,.55);block(f,at(x)-.8,at(x)+.8,10.3,10.8,.65,-.9);k.sweep([[.8,10.8],[.8,11.3],[.35,11.9]].map(([r,y])=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>spot(f,at(x)+a,-.1+b,y))))})
    loose(COPE,PLAIN,()=>block(f,0,f.long,10.2,10.55,.15,-.95));u(STONE,ASHLAR,()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-.8),f.at(0,-.8)],9.6,10.2))
  }
  loose(COPE,PLAIN,()=>block(inner,0,26.6,10.2,10.55,.15,-.95));u(STONE,ASHLAR,()=>k.solid(box(42.1,42.9,-13.3,13.3),9.6,10.2))

  // ---- The base below the tower, with stairs on both sides.
  const Q=[-14.8,14.7,-15.2,15.2],QY=15.3
  u(DECK,PAVING,()=>k.lid(box(...Q),QY))
  const sides=[F([Q[1],Q[3]],[Q[1],Q[2]]),F([Q[1],Q[2]],[Q[0],Q[2]]),F([Q[0],Q[2]],[Q[0],Q[3]]),F([Q[0],Q[3]],[Q[1],Q[3]])]
  const NICHE=[15.2,3.05,9.8,4.7]
  sides.forEach((f,i)=>{const S=flat(f),y0=i?9:1.5;if(i)u(MORTAR,ASHLAR,()=>k.quad(S(0,y0),S(f.long,y0),S(f.long,16),S(0,16)));else pierced(S,0,f.long,y0,16,[[15.2,3.75,9.8,4.7]]);rough(S,0,f.long,i?9.9:2.4,15.3,{seed:130+i,gaps:i?[]:[()=>[9.9,20.5]]})
    loose(TRIM,PLAIN,()=>{block(f,-.2,f.long+.2,15.35,15.6,.22);block(f,-.32,f.long+.32,15.6,15.95,.34,-.7);for(let q=.3;q<f.long-.1;q+=.62)block(f,q,q+.3,15.12,15.35,.2)})
    u(STONE,ASHLAR,()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-.75),f.at(0,-.75)],15.2,16));loose(COPE,PLAIN,()=>block(f,0,f.long,15.95,16.3,.1,-.85))
    // The raised corners.
    for(const a of [0,f.long-3.4])loose(COPE,PLAIN,()=>k.sweep([[0,16.3],[0,17],[.25,17.45]].map(([w,y])=>[[a+w,.12-w],[a+3.4-w,.12-w],[a+3.4-w,-.95+w],[a+w,-.95+w]].map(([q,o])=>spot(f,q,o,y)))))
  })
  // The gate in which Barbarossa sits: a wall that stands out, three steps of arches, carved leaves.
  const east=sides[0],E=flat(east),Eo=o=>(a,y,q=0)=>E(a,y,q+o)
  const seat=item(['Emperor Barbarossa','Kaiser Barbarossa'],['Legend says that Frederick Barbarossa sleeps inside the Kyffhäuser until the Empire is united. Nikolaus Geiger carved him awakening, 6.5 metres high.','Der Sage nach schläft Friedrich Barbarossa im Kyffhäuser, bis das Reich geeint ist. Nikolaus Geiger schuf ihn im Augenblick des Erwachens, 6,5 Meter hoch.'])
  k.using(seat,()=>{
    const [c]=NICHE,sp=9.8,ends=[[9.95,0],[20.45,0]];pierced(Eo(.55),9.95,20.45,3.2,15.9,[[c,4.5,sp,4.7]],MORTAR);u(MORTAR,ASHLAR,()=>{for(const [a,s] of [[9.95,1],[20.45,-1]])k.quad(...(s>0?[E(a,3.2,0),E(a,3.2,.55),E(a,15.9,.55),E(a,15.9,0)]:[E(a,3.2,.55),E(a,3.2,0),E(a,15.9,0),E(a,15.9,.55)]))})
    rough(Eo(.55),9.95,20.45,3.4,15.3,{seed:150,out:.12,high:.6,gaps:[under(c,4.55,sp)]})
    for(const [r,o0,o1] of [[4.5,.55,.2],[3.75,.2,-.35],[3.05,-.35,-2.4]])tunnel(Eo(o0),Eo(o1),[c,r,sp,4.7],TRIM,PLAIN)
    for(const [r,R,o] of [[3.75,4.5,.2],[3.05,3.75,-.35]])u(TRIM,PLAIN,()=>{const a=bow([c,r,sp,4.7]),b=bow([c,R,sp,4.7]),S=Eo(o);for(let i=0;i<a.length-1;i++)k.quad(S(...b[i+1]),S(...b[i]),S(...a[i]),S(...a[i+1]))})
    u('#8b6254',ASHLAR,()=>{const l=bow([c,3.05,sp,4.7]),S=Eo(-2.4);for(let i=0;i<l.length-1;i++)k.polygon([S(...l[i+1]),S(...l[i]),S(c,4.7)])})
    loose(REDS[2],PLAIN,()=>{
      // A frieze of leaves on the outer ring, a zigzag on the next, stones on the inner one.
      arch(east.part(0,east.long,.55),c,sp,sp,4.5,.22,.16,24);for(let i=0;i<34;i++){const a=Math.PI*(i+.5)/34,q=(r,t,o)=>E(c-Math.cos(t)*r,sp+Math.sin(t)*r,o);k.beam(q(3.9+(i%2)*.18,a-.035,.27),q(4.3-(i%2)*.18,a+.04,.27),.13,.12);if(i%2)k.beam(q(3.15,a-.04,-.28),q(3.6,a,-.28),.1,.1),k.beam(q(3.6,a,-.28),q(3.15,a+.045,-.28),.1,.1)}
      for(let i=0;i<13;i++){const a=Math.PI*(i+.5)/13,t=.07,q=(r,s,o)=>E(c-Math.cos(a+s)*r,sp+Math.sin(a+s)*r,o);k.sweep([-.5,-1].map(o=>[q(3.05,-t,o),q(3.05,t,o),q(2.68,t,o),q(2.68,-t,o)]))}
      // The cushion-shaped halo with three round lobes behind his head.
      const back=east.part(0,east.long,-2.4);for(const [a,y,r] of [[c,11,1],[c-1.05,10.1,.85],[c+1.05,10.1,.85]])arch(back,a,y,y,r,.2,.16,12)
      // Imposts and small columns.
      for(const s of [-1,1]){block(east,c+s*4.55-1.6,c+s*4.55+1.6,sp-.55,sp,.85,-.2);for(const [d,o] of [[4.15,.45],[3.42,-.05]]){const [x,z]=east.at(c+s*d,o);k.column(x,z,.3,5.7,sp-.55,{n:10})}}
    })
    // The band at the height of the imposts runs over the whole wall.
    loose(TRIM,PLAIN,()=>{for(const [a,b] of [[0,10],[20.4,30.4]])block(east,a,b,sp-.5,sp,.3)})
    slab([east.at(c-4.4,3),east.at(c+4.4,3),east.at(c+4.4,-2.4),east.at(c-4.4,-2.4)],3.4,4.7,ROCKS,ASHLAR);for(let i=0;i<4;i++)slab([east.at(c-4.8-i*.35,3.6+i*.75),east.at(c+4.8+i*.35,3.6+i*.75),east.at(c+4.8+i*.35,2),east.at(c-4.8-i*.35,2)],2.4-i*.3,4.3-i*.5,ROCKS,ASHLAR)
    loose('#a87e6d',PLAIN,()=>{const [x,z]=east.at(c,-.3);stand(k,emperor,[x,4.75,z],[1,0],{size:3.72})})
    // Figures that sleep in the rock beside the steps.
    for(const s of [-1,1])loose('#9b7060',PLAIN,()=>{const [x,z]=east.at(c+s*6.2,4);stand(k,trophy,[x,2.9,z],[1,0],{size:1.7,mirror:s<0})})
  })
  // Stairs up to the base, on a block with three small windows.
  for(const s of [1,-1]){
    const f=s>0?sides[3]:sides[1],a=x=>s>0?x-Q[0]:Q[1]-x,P=(x,o)=>[x,s*(15.2+o)],b=(x0,x1,o0,o1)=>box(x0,x1,...[s*(15.2+o0),s*(15.2+o1)].sort((q,r)=>q-r)),S=flat(f)
    flight(P,-3.9,-14.4,15.3,9.72,.2,4.6,9.4);flight(P,3.3,14.2,15.3,9.72,.2,4.6,9.4);slab(b(-3.9,3.3,0,5.4),9.4,15.3,MORTAR,ASHLAR);const T=(q,y,o=0)=>S(q,y,o+5.4),q=[a(-3.9),a(3.3)].sort((c,d)=>c-d),mid=(q[0]+q[1])/2
    rough(T,...q,9.9,15.2,{seed:170+s,gaps:[y=>y>11.6&&y<13.4?[mid-1.5,mid+1.5]:null]});for(const o of [-.95,0,.95])loose('#241d1a',DARK,()=>k.quad(T(mid+o-.27,11.85,.03),T(mid+o+.27,11.85,.03),T(mid+o+.27,13.1,.03),T(mid+o-.27,13.1,.03)));loose(TRIM,PLAIN,()=>{const g=f.part(0,f.long,5.4);for(const o of [-1.4,-.47,.47,1.4])block(g,mid+o-.16,mid+o+.16,11.7,13.25,.16);block(g,mid-1.6,mid+1.6,13.2,13.5,.2);block(g,mid-1.6,mid+1.6,11.5,11.75,.24);block(g,q[0]-.1,q[1]+.1,15.3,15.6,.2,-.9);block(g,q[0]+.2,q[1]-.2,15.6,16.2,.05,-.75);for(const e of q)block(g,e-.55,e+.55,15.6,16.75,.2,-1)})
    // The cheek walls fall with the steps and end in heavy stones.
    for(const [x0,x1] of [[-3.9,-14.6],[3.3,14.4]]){u(MORTAR,ASHLAR,()=>{for(const [o,w] of [[5.4,s],[4.6,-s]]){const l=[[x0,9.4],[x1,9.4],[x1,10.6],[x0,16]].map(([x,y])=>[x,y,s*(15.2+o)]),ccw=(x1>x0)===(w>0);k.polygon(ccw?l:l.reverse())}});loose(COPE,PLAIN,()=>{k.beam([x0,16,s*20.2],[x1,10.7,s*20.2],1.05,.34);k.solid(b(Math.min(x1,x1+(x1>0?-1.3:1.3)),Math.max(x1,x1+(x1>0?-1.3:1.3)),4.4,5.6),9.4,11.6)});rough(T,Math.min(a(x0),a(x1)),Math.max(a(x0),a(x1)),9.9,15.6,{seed:180+x0+s,gaps:[y=>{const t=(16-y)/5.4,e=a(mix(x0,x1,Math.max(0,Math.min(1,t))-.03)),far=a(x1);return e<far?[e,far]:[far,e]}]})}
  }

  // ---- The tower. Half its width at a height; q: side, 0 east, 1 north, 2 west, 3 south.
  const CZ=0,half=y=>y<24.9?7.55:y<40.4?mix(7.55,6.05,(y-24.9)/15.5):mix(5.8,5.65,Math.min(1,(y-41)/8)),N=[[1,0],[0,-1],[-1,0],[0,1]]
  const on=(q,h=half)=>(a,y,o=0)=>{const [x,z]=N[q],d=(typeof h==='number'?h:h(y))+o;return [x*d+z*a,y,z*d-x*a+CZ]}
  const at=(q,a,o,y)=>on(q,0)(a,y,o),ring=(r,c=0)=>c?[[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c],[-r,-r+c]]:box(-r,r,-r,r),steps=(list,ink=TRIM)=>u(ink,PLAIN,()=>k.sweep(list.map(([r,y])=>ring(r).map(([x,z])=>[x,y,z]))))
  k.using(item(['Tower','Turm'],['The tower ends in the shape of the imperial crown. On each side a relief shows the imperial eagle with crown and garlands.','Der Turm endet in Form der Kaiserkrone. An jeder Seite zeigt ein Relief den Reichsadler mit Krone und Girlanden.']),()=>{
    u(MORTAR,ASHLAR,()=>{k.solid(ring(9.7),15,20,{under:false});k.solid(ring(8.9),19.9,23.1,{under:false});k.solid(ring(8.25),23,24.9,{under:false})});steps([[9.85,19.75],[9.85,20.1],[9,20.25]]);steps([[9,22.9],[9,23.15],[8.3,23.35]]);steps([[8.3,24.7],[7.7,24.95]])
    for(let q=0;q<4;q++){
      const S=on(q),low=on(q,9.7),W=3.4
      rough(low,-9.7,9.7,15.3,19.7,{seed:200+q,gaps:q?[under(0,1.55,16.9)]:[()=>[-3.1,3.1]]});rough(on(q,8.9),-8.9,8.9,20.25,22.9,{seed:210+q,gaps:[()=>q?[-3.8,3.8]:[-5.6,5.6]]});rough(on(q,8.25),-8.25,8.25,23.4,24.7,{seed:220+q,gaps:[()=>q?[-3.8,3.8]:[-3,3]]})
      if(q){// A half-round window low down, above it a balcony that looks like a gravestone.
        loose('#2a2320',DARK,()=>{const l=bow([0,1.35,16.9,16.6]);for(let i=0;i<l.length-1;i++)k.polygon([low(...l[i+1],.03),low(...l[i],.03),low(0,16.6,.03)])});fan(low,[0,1.4,16.9],2.2,9,.24)
        u(MORTAR,ASHLAR,()=>k.solid([[-3.7,8],[3.7,8],[3.7,10],[-3.7,10]].map(([a,o])=>{const [x,,z]=at(q,a,o,0);return [x,z]}),20,25.3));const g=on(q,10);rough(g,-3.7,3.7,20.3,25.1,{seed:230+q,out:.1,gaps:[()=>[-2.5,2.5]]});loose('#b88d7d',PLAIN,()=>k.quad(g(-2.2,20.9,.03),g(2.2,20.9,.03),g(2.2,24.4,.03),g(-2.2,24.4,.03)))
        const b=F([g(-3.7,0)[0],g(-3.7,0)[2]],[g(3.7,0)[0],g(3.7,0)[2]]);loose(TRIM,PLAIN,()=>{for(const [c,d,e,h] of [[1.1,1.45,20.6,24.7],[5.95,6.3,20.6,24.7],[1.1,6.3,20.5,20.85],[1.1,6.3,24.45,24.8]])block(b,c,d,e,h,.16);block(b,-.3,7.7,25.3,25.7,.4,-2);block(b,-.15,7.55,25.1,25.3,.22,-2);for(const c of [.55,6.85])k.sweep([[.62,25.7],[.62,26.6],[.05,27.2]].map(([r,y])=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,e])=>spot(b,c+a,-.7+e,y))));block(b,1.2,6.2,25.7,26.25,-.25,-.6)})
      }
      // The shaft: a pier on each side of a field that lies back.
      const back=(a,y,o=0)=>S(a,y,o-.75),top=40.2;u(MORTAR,ASHLAR,()=>{for(const s of [-1,1]){const l=[[W,24.9],[half(24.9),24.9],[half(top),top],[W,top]].map(([a,y])=>S(s*a,y));k.quad(...(s>0?l:l.reverse()));const j=[S(s*W,24.9),S(s*W,top),back(s*W,top),back(s*W,24.9)];k.quad(...(s<0?[j[0],j[3],j[2],j[1]]:j))}k.quad(S(W,top),S(-W,top),back(-W,top),back(W,top))})
      for(const s of [-1,1])rough(S,s>0?W:y=>-half(y),s>0?half:-W,25,40.1,{seed:240+q*3+s,out:.22,wide:1.5})
      if(q){u('#a77e70',ASHLAR,()=>k.quad(back(-W,24.9),back(W,24.9),back(W,top),back(-W,top)));rough(back,-W,W,25.2,40,{seed:260+q,out:.05,gaps:[29.6,33.8,38].map(y=>h=>h>y-.3&&h<y+1.6?[-.6,.6]:null).concat(y=>y<27.6?[-1.15,1.15]:null)});for(const y of [29.6,33.8,38]){loose('#241d1a',DARK,()=>k.quad(back(-.32,y,.04),back(.32,y,.04),back(.32,y+1.45,.04),back(-.32,y+1.45,.04)));loose(TRIM,PLAIN,()=>k.sweep([-.6,.6].map(a=>[[y+1.45,0],[y+1.45,.2],[y+1.75,.2],[y+1.75,0]].map(([h,o])=>back(a,h,o)))))}loose('#241d1a',DARK,()=>k.quad(back(-.75,24.95,.05),back(.75,24.95,.05),back(.75,27.4,.05),back(-.75,27.4,.05)))}
      else{// The niche behind the rider.
        const v=[0,2.5,34.2,26.6],R=3.3,deep=(a,y)=>{const o=2.6*Math.sqrt(Math.max(0,1-(a/2.52)**2));return on(0,5.2)(a,y,-o+.2)};pierced(back,-W,W,24.9,top,[v],'#a77e70');fan(back,v,3.35,15,.14)
        // Rays of stone from the arch to the string course.
        loose(TRIM,PLAIN,()=>{for(let i=0;i<=8;i++){const a=(10+i*20)/57.2958,far=Math.min(3.3/Math.max(.01,Math.abs(Math.cos(a))),5.7/Math.max(.01,Math.sin(a)));if(far>3.7)k.sweep([[3.45,.05],[far,.1]].map(([r,w])=>[[-w*2.2,0],[-w*2.2,.2],[w*2.2,.2],[w*2.2,0]].map(([e,o])=>back(-Math.cos(a)*r+Math.sin(a)*e,34.2+Math.sin(a)*r+Math.cos(a)*e,o))))}for(const s of [-1,1])k.sweep([2.5,3.4].map(a=>[[33.7,0],[33.7,.25],[34.2,.25],[34.2,0]].map(([y,o])=>back(s*a,y,o))))})
        u('#8f6a5d',ASHLAR,()=>{const n=12;for(let i=0;i<n;i++){const a=-2.5+5*i/n,b=a+5/n,ya=34.2,q0=back(a,26.6),h=t=>34.2+Math.sqrt(Math.max(0,6.25-t*t));k.quad(deep(a,26.6),deep(b,26.6),deep(b,ya),deep(a,ya));const C=(t,e)=>{const r=Math.sqrt(Math.max(0,6.25-t*t)),w=Math.sin(e)*r,d=Math.cos(e)*r*1.04;return on(0,5.2)(t,34.2+w,-d+.2)};for(let j=0;j<5;j++){const e=j*Math.PI/10,g=e+Math.PI/10;k.quad(C(a,e),C(b,e),C(b,g),C(a,g))}}
          k.quad(back(-2.5,26.62),back(2.5,26.62),on(0,2)(2.5,26.62),on(0,2)(-2.5,26.62));const l=bow(v);for(let i=0;i<l.length-1;i++)k.quad(back(...l[i]),on(0,5.45)(...l[i]),on(0,5.45)(...l[i+1]),back(...l[i+1]))})
      }
      // Above the string course: letters, the arms between two piers, a row of small arches.
      const up=(a,y,o=0)=>on(q,5.75)(a,y,o);u(MORTAR,ASHLAR,()=>{for(const s of [-1,1])k.quad(up(s>0?W:-5.75,41),up(s>0?5.75:-W,41),up(s>0?5.75:-W,48.4),up(s>0?W:-5.75,48.4));k.quad(up(-W,46.4),up(W,46.4),up(W,48.4),up(-W,48.4));for(const s of [-1,1]){const j=[up(s*W,41),up(s*W,46.4),up(s*W,46.4,-.5),up(s*W,41,-.5)];k.quad(...(s<0?[j[0],j[3],j[2],j[1]]:j))}k.quad(up(W,46.4),up(-W,46.4),up(-W,46.4,-.5),up(W,46.4,-.5))});u('#a77e70',PLAIN,()=>k.quad(up(-W,41,-.5),up(W,41,-.5),up(W,46.4,-.5),up(-W,46.4,-.5)))
      for(const s of [-1,1])rough(up,s>0?W:-5.75,s>0?5.75:-W,41.1,46.5,{seed:270+q*3+s,out:.18})
      loose('#ad8475',PLAIN,()=>{const [x,,z]=up(0,0,-.5);stand(k,arms,[x,41.2,z],N[q],{size:1.08,deep:1.1})})
      loose(TRIM,PLAIN,()=>{const g=F([up(-5.75,0)[0],up(-5.75,0)[2]],[up(5.75,0)[0],up(5.75,0)[2]]);block(g,-.1,11.6,46.55,46.85,.2);for(let i=0;i<5;i++){const c=5.75+(i-2)*1.7;arch(g,c,46.95,47.55,.5,.24,.34,7);if(i<4)block(g,c+.72,c+.98,46.95,48.2,.34)}for(const c of [.5,11])block(g,c-.6,c+.6,46.95,48.2,.34);block(g,-.35,11.85,48.2,48.5,.42);for(let c=.2;c<11.4;c+=.68)block(g,c,c+.36,48.5,48.85,.52);block(g,-.6,12.1,48.85,49.25,.66)})
      loose('#3a2c27',DARK,()=>{for(let i=0;i<5;i++){const c=(i-2)*1.7;k.quad(up(c-.45,46.95,.03),up(c+.45,46.95,.03),up(c+.45,47.75,.03),up(c-.45,47.75,.03))}})
    }
    steps([[6.1,40],[6.5,40.25],[6.5,40.75],[5.8,41.05]]);u(MORTAR,ASHLAR,()=>k.lid(ring(6.4),49.75))
    // Its parapet, higher at the corners, with gargoyles.
    steps([[6.4,49.2],[6.15,49.45]]);for(let q=0;q<4;q++){const g=F(...[-6.1,6.1].map(a=>{const [x,,z]=on(q,6.1)(a,0);return [x,z]}));loose(REDS[0],ASHLAR,()=>{block(g,0,12.2,49.2,50.7,0,-.7);for(const [a,b] of [[0,3.1],[9.1,12.2]])block(g,a,b,50.7,51.4,0,-.7)});loose(COPE,PLAIN,()=>{block(g,3.1,9.1,50.7,50.9,.1,-.8);for(const [a,b] of [[-.1,3.2],[9,12.3]])block(g,a,b,51.4,51.65,.1,-.8)});rough(flat(g),0,12.2,49.4,50.6,{seed:290+q,out:.1})}
    for(const [x,z] of [[1,1],[1,-1],[-1,-1],[-1,1]])loose('#8d6455',PLAIN,()=>{const s=(d,y,w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[x*(6.1+d)+z*a*.7,y+b,z*(6.1+d)-x*a*.7]);k.sweep([s(0,49.4,.42,.4),s(.7,49.5,.38,.42),s(1.15,49.7,.3,.3),s(1.6,49.75,.22,.16)]);k.sweep([s(.8,49.95,.4,.12),s(1.05,50.2,.24,.1)])})
    // The round upper part and the crown.
    const turn=(list,n=32,ink=TRIM)=>u(ink,PLAIN,()=>list.slice(1).forEach(([r,y],i)=>k.cone(0,CZ,list[i][0],r,list[i][1],y,n,{under:false,over:i===list.length-2}))),P=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r+CZ],round=(r0,y0,r1,y1)=>(a,y,o=0)=>{const r=mix(r0,r1,(y-y0)/(y1-y0));return P(-a/r0,r+o,y)}
    u(MORTAR,ASHLAR,()=>k.cone(0,CZ,4.55,4.25,49.7,55.4,32));rough(round(4.55,49.7,4.25,55.4),-Math.PI*4.55,Math.PI*4.55,49.9,55.2,{seed:300,wide:1.1,gaps:[0,1,2,3].map(i=>y=>y>51.6&&y<53?[-10.8+i*7.15,-10+i*7.15]:null)});loose('#241d1a',DARK,()=>{const S=round(4.55,49.7,4.25,55.4);for(let i=0;i<4;i++){const c=-10.4+i*7.15;k.quad(S(c-.35,51.7,.05),S(c+.35,51.7,.05),S(c+.35,52.9,.05),S(c-.35,52.9,.05))}})
    turn([[4.3,55.2],[4.75,55.6],[4.75,55.95],[4.5,56.05],[4.5,57],[4.9,57.25],[4.9,57.6],[4.1,57.75]])
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,b=i*Math.PI/4,rib=[[4.45,57.6,.6],[4.55,58.6,.56],[4.35,59.8,.5],[3.85,61,.44],[3.1,62,.36],[2.2,62.7,.3]]
      u(REDS[0],PLAIN,()=>k.sweep(rib.map(([r,y,w])=>[[-w,.25],[w,.25],[w,-.5],[-w,-.5]].map(([s,o])=>{const q=P(a,r+o,y);return [q[0]+Math.cos(a)*s,q[1],q[2]+Math.sin(a)*s]}))))
      loose(TRIM,PLAIN,()=>{for(const [r,y,w] of rib.slice(0,-1)){const [x,,z]=P(a,r+.32,0);k.cone(x,z,.26*w/.5,.1,y+.15,y+.6,6);k.cone(x,z,.1,.26*w/.5,y-.1,y+.15,6)}
        // Shields between gems on the band, and a gable with a round opening in each field.
        const [x,,z]=P(b,4.62,0),g=frame(x,z,b*57.2958+90);k.plate(g,[[-1.05,57.5],[1.05,57.5],[1.05,58.4],[.55,59.2],[0,59.7],[-.55,59.2],[-1.05,58.4]],[[[-.5,57.95],[-.5,58.5],[-.3,58.9],[0,59.05],[.3,58.9],[.5,58.5],[.5,57.95]].reverse()],.35);for(let j=-1;j<2;j++){const [s,,t]=P(b+j*.26,4.62,0);k.cone(s,t,.3,.16,56.2,56.85,8)}})
      loose(REDS[3],PLAIN,()=>{const c=[[3.7,59.9],[3.1,61],[2.4,61.9]],w=[1.05,.8,.5];for(let j=0;j<2;j++){const q=(s,e,o)=>{const v=P(b,c[e][0]+o,c[e][1]);return [v[0]+Math.cos(b)*s*w[e],v[1],v[2]+Math.sin(b)*s*w[e]]};k.quad(q(-1,j,0).map(v=>v),q(1,j,0),q(1,j+1,0),q(-1,j+1,0));k.quad(q(1,j,-.2),q(-1,j,-.2),q(-1,j+1,-.2),q(1,j+1,-.2))}})
    }
    u('#4b3a33',PLAIN,()=>k.cone(0,CZ,2.1,2.1,57.6,61.8,16));turn([[2.5,62.3],[2.6,62.6],[2.2,62.8]],24)
    for(let i=0;i<8;i++){const a=i*Math.PI/4,[x,,z]=P(a,1.7,0);u(TRIM,PLAIN,()=>k.column(x,z,.2,62.8,64.3,{n:8}));const [s,,t]=P(a+.39,1.9,0);loose(REDS[2],PLAIN,()=>k.cone(s,t,.26,.05,64.6,65.15,6))}
    turn([[1.95,64.25],[2.1,64.45],[2.1,64.65],[1.75,64.75],[1.6,65.1],[1.05,65.6],[.45,65.85],[.4,66],[.55,66.15],[.5,66.4],[.2,66.6]],20);loose(TRIM,PLAIN,()=>{k.box(frame(0,CZ),.16,.2,66.55,67.4);k.box(frame(0,CZ),.16,.66,66.88,67.08)})
    // Snakes and giants at the corners of its foot.
    for(const [x,z] of [[1,1],[1,-1],[-1,-1],[-1,1]])loose('#a47a6b',PLAIN,()=>stand(k,trophy,[x*8.35,20.25,z*8.35],[x*.7071,z*.7071],{size:2.35}))
  })
  // ---- The emperor on horseback.
  k.using(item(['Emperor William I','Kaiser Wilhelm I.'],['Emil Hundrieser made the rider in sheet copper, 2 to 3 millimetres thick. Beside the horse sit History with her pen and a Germanic warrior.','Emil Hundrieser schuf den Reiter aus Kupferblech von 2 bis 3 Millimetern. Neben dem Pferd sitzen die Geschichte mit dem Griffel und ein germanischer Krieger.']),()=>{
    const cx=9.3;u(TRIM,PLAIN,()=>{for(const [r0,y0,r1,y1] of [[3.35,15.2,3.35,16.3],[3.35,16.3,2.95,16.8],[2.75,16.8,2.75,23],[2.75,23,3.2,23.7],[3.35,23.7,3.35,24.1],[3.05,24.1,3.05,26],[3.15,26,2.9,26.55]])k.cone(cx,CZ,r0,r1,y0,y1,32)})
    rough((a,y,o=0)=>{const t=Math.PI/2-a/2.75;return [cx+Math.sin(t)*(2.75+o),y,CZ-Math.cos(t)*(2.75+o)]},-4.6,4.6,16.9,22.6,{seed:320,out:.1,gaps:[()=>[-1.35,1.35]]})
    loose(TRIM,PLAIN,()=>{const f=F([cx+2.78,1.3],[cx+2.78,-1.3]);block(f,0,2.6,17.4,17.8,.25,-.8);block(f,0,2.6,21.9,22.4,.3,-.8);for(const c of [0,2.3])block(f,c,c+.3,17.8,21.9,.16,-.8);for(let i=0;i<30;i++){const a=(i/29-.5)*3.1+Math.PI/2;k.cone(cx+Math.sin(a)*3.05,CZ-Math.cos(a)*3.05,.12,.12,23.3,23.68,5)}
      // WILHELM I in raised letters.
      const at=(a,y)=>spot(f,1.3+a*.62,.02,20+y),L=[[-1.75,'W'],[-1.3,'I'],[-1.1,'L'],[-.72,'H'],[-.27,'E'],[.08,'L'],[.5,'M'],[1.25,'I']],G={W:[0,.6,.09,0,.19,.4,.29,0,.38,.6],I:[.05,0,.05,.6],L:[0,.6,0,0,.25,0],H:[0,0,0,.6,0,.3,.3,.3,.3,.6,.3,0],E:[.24,.6,0,.6,0,.3,.2,.3,0,.3,0,0,.24,0],M:[0,0,.05,.6,.2,.15,.35,.6,.4,0]};for(const [x,c] of L)for(let i=2;i<G[c].length;i+=2)k.beam(at(x+G[c][i-2],G[c][i-1]),at(x+G[c][i],G[c][i+1]),.07,.07)})
    for(const s of [-1,1]){const b=box(8,11.1,...[s*2.6,s*5.5].sort((q,r)=>q-r));slab(b,15.2,23,MORTAR,ASHLAR);const f=F([11.1,Math.max(s*2.6,s*5.5)],[11.1,Math.min(s*2.6,s*5.5)]);rough(flat(f),0,f.long,15.5,22.8,{seed:330+s});const g=s>0?F([8.3,5.5],[11.1,5.5]):F([11.1,-5.5],[8.3,-5.5]);rough(flat(g),0,g.long,20,22.8,{seed:340+s});slab(grow(b,.2),23,23.5);slab(grow(b,.05),23.5,23.8);slab(box(8,9.3,...[s*2.9,s*4.9].sort((q,r)=>q-r)),23.8,25.1,MORTAR,PLAIN)
      loose(COPPER,PLAIN,()=>stand(k,s<0?warrior:history,[9.35,23.82,s*3.9],[.8,s*.6],{size:3,mirror:s>0}))}
    loose(COPPER,PLAIN,()=>stand(k,rider,[8.55,26.5,CZ],[1,0],{size:3.75}))
  })
  // ---- The ring terrace: its wall with a breastwork, and the way round the upper castle.
  const road=(ring,ink,h=.06)=>u(ink,PAVING,()=>k.lid(ring,(x,z)=>ground(x,z)+h),{loose:true}),RIM=RING.slice(0,16)
  for(let i=1;i<RING.length-5;i++){
    const f=F(RING[i],RING[i-1]),S=flat(f),n=Math.max(1,Math.round(f.long/6)),deep=i<16
    for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,[c,d]=[a,b].map(s=>{const [x,z]=f.at(s,-.6);return rise(z)}),l=[a,b].map(s=>{const [x,z]=f.at(s,2);return ground(x,z)-1.5}),g=(c+d)/2;u(MORTAR,ASHLAR,()=>{k.quad(S(a,l[0]),S(b,l[1]),S(b,d+.75),S(a,c+.75));k.quad(S(b,d-.6,-.6),S(a,c-.6,-.6),S(a,c+.75,-.6),S(b,d+.75,-.6))});loose(COPE,PLAIN,()=>{k.beam(S(a,c+.85,-.3),S(b,d+.85,-.3),.8,.24);const [x,,z]=S(a,0,-.3),t=frame(x,z,f.turn);k.box(t,.75,.9,c-.4,c+1.35);k.cone(x,z,.5,.12,c+1.35,c+1.7,4)})
      rough(S,a,b,Math.max(Math.min(...l)+.6,g-8.5),g+.6,{high:.75,wide:1.6,seed:400+i*5+j,out:.13})}
  }
  const crown=grow(RING,-6.4);for(const way of [0,1])u(way?GRAVEL:LAWN,PAVING,()=>RING.forEach((a,i)=>{const j=(i+1)%RING.length;if(a[1]<-30&&a[0]<14&&a[0]>-110||(a[0]<-20&&a[1]>-60?1:0)!==way)return;const q=[a,RING[j],crown[j],crown[i]].map(([x,z])=>[x,rise(z)+.05,z]);k.polygon(q.reverse())}),{loose:true})
  loose('#7f5647',WOOD,()=>{for(const [x,z] of [[72,-8],[74,18],[61,-32],[30,45]]){const f=frame(x,z,x*3);k.box(f,1.8,.45,rise(z)+.4,rise(z)+.5);for(const s of [-.7,.7])k.box(frame(...[x+Math.sin(f.turn/57.3)*s,z-Math.cos(f.turn/57.3)*s],f.turn),.12,.4,rise(z),rise(z)+.4)}})

  // ---- The upper castle.
  const wallOf=(list,thick,o={})=>u(OLD,RUBBLE,()=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]];line(a,b,thick,[a,b],{rag:.3,step:1.2,...o})}}),old=(list,tops,thick=1.1,o)=>wallOf(A(list).map((q,i)=>[...q,Array.isArray(tops)?tops[i]:ground(...q)+tops]),thick,o)
  k.using(item(['Upper castle','Oberburg'],['The upper castle lies along the ridge. With the middle and the lower castle Kyffhausen measured about 600 metres from end to end, the largest castle in Germany. Its well is 176 metres deep.','Die Oberburg liegt längs auf dem Bergrücken. Mit Mittel- und Unterburg maß Kyffhausen rund 600 Meter von einem Ende zum anderen, die größte Burg Deutschlands. Ihr Brunnen ist 176 Meter tief.']),()=>{
    old([[690,604],[620,606],[560,603],[500,599],[425,586],[360,556],[300,520],[230,457],[160,402],[112,345],[95,310],[130,293],[230,315],[340,350],[420,378],[440,395]],[10.4,10.4,10.3,9.9,9.3,8.9,8.6,8.2,8.1,8.2,9,10.4,13,13.2,12.4,11.6],1.5,{foot:-1.6})
    // The round corner beside the gate.
    old([[690,604],[712,602],[722,592],[724,578]],[10.6,10.8,11,11.4],1.3,{foot:-1})
    for(const [list,h] of [[[[150,300],[160,340],[205,400]],1.6],[[[160,340],[190,345]],1.4],[[[205,415],[262,452],[300,505]],1.1],[[[262,452],[292,432],[345,430]],1],[[[300,505],[330,455],[360,470],[335,520]],1.5],[[[345,430],[362,365],[400,372]],1.6],[[[250,330],[262,372],[240,400]],1.2],[[[262,372],[300,385]],.9],[[[355,460],[420,468],[418,500]],.9],[[[350,370],[352,425]],1.7]])old(list,h,.9)
    // The way up to the tower between low walls, and the court.
    path([[745,520],[680,515],[600,500],[520,482],[450,476],[390,468],[340,445],[295,430],[255,412],[222,385]],5.4,'#c3a08c');path([[520,482],[430,500],[380,510]],9,'#bfa08d')
    // The well under its ring of stones.
    const [wx,wz]=A([[318,412]])[0],wy=ground(wx,wz);u(OLD,RUBBLE,()=>k.cone(wx,wz,1.9,1.9,wy-.5,wy+1,18,{over:false}));u('#241d1a',DARK,()=>k.cone(wx,wz,1.45,1.45,wy+.9,wy+1.02,18));loose(COPE,PLAIN,()=>{for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(frame(wx+Math.sin(a)*1.7,wz-Math.cos(a)*1.7,i*30+90),.92,.55,wy+.95,wy+1.2)}})
  })
  function path(list,w,ink,h=.1,own=A){const q=own(list);loose(ink,PAVING,()=>{for(let i=1;i<q.length;i++){const f=F(q[i-1],q[i]),n=Math.max(1,Math.ceil(f.long/4)),g=(s,o)=>{const [x,z]=f.at(s,o);return [x,ground(x,z)+h,z]};for(let j=0;j<n;j++){const a=f.long*j/n-.2,b=f.long*(j+1)/n+.2;for(const [s,t] of [[w/2,0],[0,-w/2]])k.quad(g(a,s),g(b,s),g(b,t),g(a,t))}}})}
  // Barbarossa's tower: four storeys, the entrance high above the ground, one corner broken away.
  k.using(item(['Barbarossa Tower','Barbarossaturm'],['The keep of the upper castle, about 11 metres square. It still stands 17 metres high and once had about 30. The old entrance lies at 10.5 metres.','Der Bergfried der Oberburg misst rund 11 Meter im Quadrat. Er ist noch 17 Meter hoch, einst waren es etwa 30. Der alte Eingang liegt in 10,5 Metern Höhe.']),()=>{
    const T=[[-152.4,-32.5],[-143,-27],[-137.6,-36.4],[-147,-41.8]],top=32,tf=[0,1,2,3].map(i=>F(T[i],T[(i+1)%4])),broke=(i,s)=>i===0?31.6-2.2*soft(s,0,3)+(s>7?2:0):i===3?31.8+(s<6?-1.4:0):top
    tf.forEach((f,i)=>{const S=flat(f),y0=8;u('#7f5a4c',ASHLAR,()=>k.quad(S(0,y0),S(f.long,y0),S(f.long,top-1.5),S(0,top-1.5)));for(let s=0;s<f.long;s+=1.36){const e=Math.min(f.long,s+1.36),b=Math.min(top,broke(i,s+.6)+.4*chance(s,i));u('#7f5a4c',ASHLAR,()=>k.quad(S(s,top-1.6),S(e,top-1.6),S(e,b),S(s,b)))}
      const free=i===1?[y=>y>20.2&&y<22.3?[7,8.1]:y>25.3&&y<28.4?[1.4,3.4]:null]:i===3?[y=>y>27.2&&y<29.2?[3.9,5.3]:null,y=>y>26&&y<top?[8,f.long]:null]:i===0?[y=>y>27&&y<top?[1,5.5]:null]:[]
      rough(S,0,f.long,y0+4,top-2.1,{seed:500+i,high:.5,wide:.95,out:.16,gaps:free});loose(TRIM,PLAIN,()=>{if(i===1){block(f,7.05,7.95,20,20.25,.1);block(f,7.05,7.95,22.1,22.4,.1)}});loose('#241d1a',DARK,()=>{if(i===1){k.quad(S(7.2,20.25,.03),S(7.8,20.25,.03),S(7.8,22.1,.03),S(7.2,22.1,.03));k.quad(S(1.6,25.6,.03),S(3.1,25.6,.03),S(3.1,28.2,.03),S(1.6,28.2,.03))}})
      if(i===3){loose('#8f8172',PLASTER,()=>{for(const [a,b,c,d] of [[3.2,6,24.5,31],[8,f.long,24,31.5]])k.quad(S(a,c,.06),S(b,c,.06),S(b,d,.06),S(a,d,.06))});pane(f,4.6,27.5,.42,1.4,{kind:'round',n:2,gap:.16,bars:[1,2],frame:.1})}
      if(i===0)loose('#9a8c7c',PLASTER,()=>k.quad(S(1,27,.06),S(5.4,26,.06),S(5.2,30,.06),S(1,30.6,.06)))})
    u('#8f7b6d',PAVING,()=>k.lid(T,30.4));const c=[-145,-34.4],inner=T.map(([x,z])=>[mix(x,c[0],.16)+.9,mix(z,c[1],.16)-.7]);inner.forEach((q,i)=>{const r=inner[(i+1)%4],e=[q,r].map(([x,z])=>[mix(x,c[0]+.9,.12),mix(z,c[1]-.7,.12)]),f=F(q,r),g=F(...e),S=(a,y,o=0)=>{const t=(y-30.3)/7,b=a/f.long,P=f.at(a,o),R=g.at(b*g.long,o);return [mix(P[0],R[0],t),y,mix(P[1],R[1],t)]};u('#8a5f50',ASHLAR,()=>k.quad(S(0,30.3),S(f.long,30.3),S(f.long,37.3),S(0,37.3)));rough(S,0,f.long,30.5,37.2,{seed:510+i,high:.48,wide:.9,out:.12})})
    const cap=inner.map(([x,z])=>[mix(x,c[0]+.9,.1),mix(z,c[1]-.7,.1)]);slab(cap,37.2,37.55,'#a99a8c');loose('#6f7376',IRON,()=>cap.forEach((q,i)=>{const r=cap[(i+1)%4];k.beam([q[0],38.6,q[1]],[r[0],38.6,r[1]],.05,.05);k.beam([q[0],38.05,q[1]],[r[0],38.05,r[1]],.04,.04);for(let j=0;j<4;j++)k.box(frame(mix(q[0],r[0],j/4),mix(q[1],r[1],j/4)),.05,.05,37.5,38.65)}))
    // The covered balcony before the old entrance, and the slanting buttress.
    const f=tf[1],g=tf[0];loose('#8a2f2c',WOOD,()=>{block(f,-.6,3.8,25.15,25.4,1.7);for(const [a,b,o] of [[-.6,3.8,1.7],[-.6,-.5,1.7],[3.7,3.8,1.7]])block(f,a,b,25.4,26.4,o,o-.1);for(const a of [-.4,1.6,3.6])k.beam(spot(f,a,1.6,25.2),spot(f,a,.1,23.6),.16,.16);for(const a of [-.5,3.7])k.beam(spot(f,a,1.6,25.4),spot(f,a,1.6,27.9),.12,.12)
      const n=16;for(let i=0;i<n;i++){const s=g.long-i*.52,y=25.2-i*.62;block(g,s-.52,s,y-.12,y,1.7,.4)}for(const o of [.4,1.7])k.beam(spot(g,g.long,o,26.2),spot(g,g.long-n*.52,o,16.2),.08,.1);for(const s of [0,4,8])k.beam(spot(g,g.long-s,1.6,ground(...g.at(g.long-s,1.6))-.5),spot(g,g.long-s,1.6,25-s*1.19),.16,.16)})
    loose('#a9adae',IRON,()=>k.quad(spot(f,-.9,2,27.7),spot(f,4.1,2,27.7),spot(f,4.1,0,28.8),spot(f,-.9,0,28.8)))
    u('#8a6252',ASHLAR,()=>{const h=tf[2];k.sweep([[.2,28,.2],[0,20,2.4],[0,9,6.4]].map(([,y,o])=>[[h.long-2.6,-.4],[h.long+.1,-.4],[h.long+.1,o],[h.long-2.6,o]].map(([a,e])=>spot(h,a,e,y))))})
  })
  // The Erfurt gate and the steps from the way up to the court.
  k.using(item(['Erfurt Gate','Erfurter Tor'],['The last gate of the medieval castle still stands beside the monument.','Das letzte Tor der mittelalterlichen Burg steht noch neben dem Denkmal.']),()=>{
    const f=F([-34,18.6],[-27.6,15.6]),S=flat(f),B2=(a,y)=>S(a,y,-2.4),v=[3.5,1.65,10.4,8];u(OLD,RUBBLE,()=>{const tops=[13.7,13.3,13.8,13,13.3,14.6,16.2,16.6,14];for(const [P,s] of [[S,1],[(a,y)=>S(a,y,-2.4),-1]]){const l=bow(v),q=(c,d,e,g,h)=>{const w=[P(c,e),P(d,e),P(d,h),P(c,g)];k.quad(...(s>0?w:w.reverse()))},t=a=>{const i=Math.min(7.99,a/f.long*8),j=Math.floor(i);return mix(tops[j],tops[j+1],i-j)};q(0,v[0]-1.65,1,t(0),t(1.85));for(let i=1;i<l.length-2;i++){const w=[P(...l[i]),P(...l[i+1]),P(l[i+1][0],t(l[i+1][0])),P(l[i][0],t(l[i][0]))];k.quad(...(s>0?w:w.reverse()))}q(5.15,f.long,1,t(5.15),t(f.long))}
      for(let i=0;i<8;i++){const a=f.long*i/8,b=f.long*(i+1)/8;k.quad(S(a,tops[i]),S(b,tops[i+1]),B2(b,tops[i+1]),B2(a,tops[i]))}k.quad(B2(0,1),S(0,1),S(0,13.7),B2(0,13.7));k.quad(S(f.long,1),B2(f.long,1),B2(f.long,14),S(f.long,14))});tunnel(S,B2,v,OLD,RUBBLE);fan(S,v,2.4,13,.1)
    const n=36;u('#b27c69',PLAIN,()=>{for(let i=0;i<n;i++){const t=i/n,o=9.6*(1-t),y=mix(.4,8.2,(i+1)/n),w=mix(3.6,1.7,t),q=9.6/n+.02;k.solid([f.at(v[0]-w,o),f.at(v[0]+w,o),f.at(v[0]+w,o-q),f.at(v[0]-w,o-q)],y-2,y,{under:false})}});slab([f.at(1.8,.1),f.at(5.2,.1),f.at(5.2,-2.4),f.at(1.8,-2.4)],6,8.2,'#b27c69');for(let i=0;i<9;i++)slab([f.at(1.8,-2.4-i*.35),f.at(5.2,-2.4-i*.35),f.at(5.2,-6),f.at(1.8,-6)],7,8.35+i*.17,'#b27c69')
    loose('#4a4d50',IRON,()=>{for(const a of [-.2,.2]){k.beam(spot(f,v[0]+a,9.4,1.6),spot(f,v[0]+a,.1,9.2),.06,.06);for(const t of [0,.33,.66,1])k.beam(spot(f,v[0]+a,9.4*(1-t),.4+7.8*t),spot(f,v[0]+a,9.4*(1-t),1.6+7.6*t),.06,.06)}})
  })

  // ---- Houses. A house on a rectangle with its middle at x, z: hipped or saddle roof, windows on its fronts.
  function house(x,z,l,w,turn,y,high,rise,{ink='#a37c6c',kind=RUBBLE,roof=SLATES,tiles=SLATE,hip=w/2,wins=[],gable,over=.45}={}){
    const g=frame(x,z,turn),c=[[-l/2,w/2],[l/2,w/2],[l/2,-w/2],[-l/2,-w/2]].map(([a,b])=>{const s=Math.sin(turn/57.2958),t=-Math.cos(turn/57.2958);return [x+a*s-b*t,z+a*t+b*s]}),fs=c.map((q,i)=>F(q,c[(i+1)%4])),low=Math.min(y,...c.map(q=>ground(...q)))-1
    const ops=wins.flatMap(([i,us,h,ww,hh,o])=>us.flatMap(s=>pane(fs[i],s<0?fs[i].long+s:s,y+h,ww,hh,{frame:.12,...o})));u(ink,kind,()=>k.solid(c,low,y+high,{openings:ops,under:false}));u(roof,tiles,()=>k.roof(g,l,w,y+high,rise,{hip,over,gable:hip?undefined:{ink:gable||ink,kind:gable?WOOD:kind}}),{loose:'roof'});return fs
  }
  const LIGHT={bars:[2,2],ink:'#e6dfd2'}
  house(-55.3,11.2,14.6,5.4,93,9.7,2.9,1.5,{ink:'#4b4240',kind:WOOD,hip:2.7,wins:[[0,[1.4,2.9,6.2,7.7,11,12.5],1,.7,1,LIGHT],[2,[2,5,8,11],1,.8,1.1,LIGHT],[0,[4.5],.1,1,2,{back:'door',bars:null}]]})
  house(-44.8,12.9,6.6,6.4,102,9.7,3.1,3,{ink:'#a2796a',wins:[[0,[1.4,3.2,5],.9,.75,1.2,LIGHT],[1,[2,4.4],.9,.8,1.2,LIGHT],[3,[3.2],0,1.1,2.1,{back:'door',bars:null}]]})
  house(-38.5,7.1,13.4,7.6,103,9.7,3,3.2,{ink:'#a2796a',wins:[[0,[1.6,4,-1.6],.9,.9,1.2,LIGHT],[2,[2,4.5,8.5,11],.9,.9,1.2,LIGHT],[2,[6.5],0,1.2,2.2,{back:'door',bars:null}],[1,[2,5.4],.9,.9,1.2,LIGHT]]})
  k.using(item(['Kyffhäuser Museum','Kyffhäusermuseum'],['Finds from the castle and the story of the monument.','Funde aus der Burg und die Geschichte des Denkmals.']),()=>{house(-59.2,-19.4,12.6,7.6,99,9.6,3.4,2.6,{ink:'#8d6656',hip:3.4,wins:[[0,[1.8,3.9,8.7,10.8],1,1.1,1.5,LIGHT],[0,[6.3],0,1.5,2.4,{back:'door',bars:null,kind:'round'}],[1,[2,5.6],1,1.1,1.5,LIGHT]]});house(-59.2,-19.4,7,3.6,99,14.2,.9,1.2,{ink:'#7e8f96',kind:GLASS,roof:'#93a5ac',tiles:GLASS,hip:1.6})})
  const glass=(x,z,l,w,turn,y,high)=>{const fs=house(x,z,l,w,turn,y,high,.01,{ink:'#5d6b70',kind:GLASS,roof:'#7a8a58',tiles:PLAIN,hip:0,over:.6});loose('#33373a',IRON,()=>fs.forEach(f=>{block(f,-.6,f.long+.6,y+high-.25,y+high+.12,.62,-.1);const n=Math.round(f.long/2);for(let i=0;i<=n;i++)block(f,f.long*i/n-.06,f.long*i/n+.06,y,y+high,.05)}))}
  glass(-72.3,-21.6,13.6,8.6,99,9.6,3.1);glass(-84.6,-17.6,10.2,5.8,103,9.6,2.9);house(-84.6,-17.6,10.4,6,103,12.5,.1,1.9,{ink:'#33373a',kind:PLAIN,roof:'#8f989c',tiles:SLATE,hip:3})
  house(-106.4,-31.6,8.8,6.4,104,ground(-106,-31),2.6,2.4,{ink:'#8a3a34',kind:WOOD,roof:TILE,tiles:TILES,hip:0,gable:'#8a3a34',wins:[[0,[2,4.4,6.8],.9,1,1.2,LIGHT]]})
  glass(1.8,-36.2,5.8,4.7,92,rise(-36),3);house(-122,20,6,3.4,102,ground(-122,20),2.4,.3,{ink:'#b4b6b0',kind:PLASTER,roof:'#c3c7c6',hip:0})
  // Tables under parasols beside the café.
  for(const [a,b] of [[-78,-10.6],[-74.5,-10],[-71,-9.8],[-67.5,-9.6]]){const y=ground(a,b);loose('#e9e4d8',PLAIN,()=>k.cone(a,b,1.5,.05,y+2.3,y+3,8));loose('#6b4a35',WOOD,()=>{k.cone(a,b,.04,.04,y,y+2.9,5);k.cone(a,b,.55,.55,y+.72,y+.78,8)})}

  // ---- The inn below the quarry.
  k.using(item(['Burghof','Burghof'],['The inn below the monument stands on the floor of the quarry that gave the red sandstone.','Die Gastwirtschaft Burghof unter dem Denkmal steht auf dem Grund des Bruchs, der den roten Sandstein lieferte.']),()=>{
    const y=-50,CREAM='#dcc3a0',R={roof:'#b5583a',tiles:TILES},many=(a,b,n)=>Array.from({length:n},(_,i)=>mix(a,b,i/(n-1)))
    house(-114.8,80.6,23.6,10.6,92,y,6.4,5,{ink:CREAM,kind:PLASTER,hip:0,gable:'#4d352b',...R,wins:[[0,many(1.6,22,9),3.8,1.2,1.3,LIGHT],[0,many(2,21.6,7),.7,1.3,1.6,LIGHT],[2,many(1.6,22,9),3.8,1.2,1.3,LIGHT]]});loose('#5a3b2d',WOOD,()=>{const f=F([-126.4,86.3],[-103,87.1]);block(f,0,23.4,y+3.2,y+3.45,1.3);block(f,0,23.4,y+3.45,y+4.3,1.3,1.2);for(let i=0;i<8;i++)block(f,i*3.3,i*3.3+.16,y,y+6.4,1.3,1.14)})
    for(let i=0;i<5;i++){const x=-122.5+i*4;loose(CREAM,PLASTER,()=>k.solid(box(x-.9,x+.9,81.6,85),y+6.8,y+8.9));loose('#b5583a',TILES,()=>k.quad([x-1.2,y+8.7,85.3],[x+1.2,y+8.7,85.3],[x+1.2,y+10.4,81.2],[x-1.2,y+10.4,81.2]));loose('#363e45',GLASS,()=>k.quad([x-.65,y+7.6,85.02],[x+.65,y+7.6,85.02],[x+.65,y+8.5,85.02],[x-.65,y+8.5,85.02]))}
    house(-96,85.8,20,13.6,2,y,6.6,6.4,{ink:CREAM,kind:PLASTER,hip:0,...R,wins:[[1,[1.8,4,6.8,9.6,11.8],3.6,1.4,2.1,LIGHT],[0,many(2,18,5),3.8,1.1,1.3,LIGHT],[1,[3,6.8,10.6],.4,1.6,1.7,{kind:'round',...LIGHT}],[2,many(2,18,6),3.8,1.1,1.3,LIGHT]]})
    house(-72,95.6,31,9.6,92,y,5.6,5,{ink:'#6f4a36',kind:WOOD,hip:0,...R,wins:[[0,many(2,29,10),1.2,1.4,1.7,LIGHT],[2,many(2,29,8),1.2,1.2,1.4,LIGHT]]});loose('#2f4a86',GLASS,()=>{for(const x of [-79,-72.5,-66]){const f=(a,t)=>[x+a,y+5.6+5*(1-t)+.35,95.6+4.8*t];k.quad(f(-1.6,.85),f(1.6,.85),f(1.6,.35),f(-1.6,.35))}})
    house(-48.4,107,27.5,11,2,y,5.6,6,{ink:CREAM,kind:PLASTER,hip:0,...R,gable:'#4d352b',wins:[[1,[2,4.4,6.6,9],2.6,1.2,1.5,LIGHT],[0,many(2,25,8),1.4,1.3,1.6,LIGHT],[2,many(2,25,8),1.4,1.3,1.6,LIGHT]]});house(-41,117,5.4,6,92,y,5,3.4,{ink:CREAM,kind:PLASTER,hip:0,...R,wins:[[1,[3],1.4,1.4,1.6,LIGHT]]})
    house(-71,114,33,17.6,92,y,3.9,.02,{ink:'#b89c80',kind:PLASTER,roof:'#7d7a78',tiles:PLAIN,hip:0,over:.3,wins:[[0,many(2,31,11),.6,2.2,2.6,{bars:[2,1]}],[3,many(2.5,15,5),.6,2.2,2.6,{bars:[2,1]}]]})
    house(-150,80.6,19,11,120,y+2,4.6,5,{ink:'#9c7565',hip:5,wins:[[0,many(2,17,5),1.2,1.1,1.4,LIGHT],[2,many(2,17,5),1.2,1.1,1.4,LIGHT]]});house(-134.4,87.4,18,8,2,y,4.6,4,{ink:'#9c7565',hip:3.6,wins:[[0,many(2,16,5),1.2,1.1,1.4,LIGHT],[2,many(2,16,5),1.2,1.1,1.4,LIGHT]]});house(-163,110.4,6,4.6,45,ground(-163,110),2.6,1.6,{ink:'#8a7a68',kind:WOOD})
    for(const a of [-106,-102.4,-98.8])for(const b of [101.5,107])loose('#f1ede4',PLAIN,()=>{k.cone(a,b,1.7,.05,ground(a,b)+2.4,ground(a,b)+3.1,8);k.cone(a,b,.05,.05,ground(a,b),ground(a,b)+2.8,5)})
  })
  const spread=(ring,ink)=>{const c=ring.reduce((s,q)=>[s[0]+q[0]/ring.length,s[1]+q[1]/ring.length],[0,0]);return u(ink,PAVING,()=>k.lid(ring,(x,z)=>ground(x,z)+.1),{loose:true})}
  spread(PARK,ROAD);path([[-60,873],[0,882],[80,935],[175,1005]],9,ROAD,.16);path([[660,978],[780,980],[855,1018]],3.4,'#b7a08e',.14)
  const car=(x,z,turn,ink)=>{const y=ground(x,z)+.12,f=frame(x,z,turn);loose(ink,PLAIN,()=>{k.box(f,4.2,1.72,y+.28,y+.86);k.box(f,2,1.44,y+1.36,y+1.44)});loose('#2b3238',PLAIN,()=>k.box(f,2.45,1.52,y+.86,y+1.36));loose('#1f2022',PLAIN,()=>{for(const s of [-1.3,1.3]){const [a,b]=[x+Math.sin(turn/57.2958)*s,z-Math.cos(turn/57.2958)*s];k.box(frame(a,b,turn),.62,1.78,y,y+.6)}})}
  for(const [x,y,t,ink] of [[345,1112,28,'#23262b'],[372,1118,28,'#e6e8e8'],[398,1126,28,'#31435c'],[440,1138,30,'#7e8386'],[255,1122,130,'#23262b'],[165,1025,125,'#8e2b2a'],[900,1020,85,'#b9bdc0'],[935,1024,88,'#31435c'],[985,308,40,'#e9ebea'],[1240,532,95,'#e4e6e2'],[350,343,112,'#dfe1e0']])car(...A([[x,y]])[0],t,ink)

  // ---- The cliffs of the quarry.
  u(ROCKS,ROCK,()=>{for(const [r,rim] of CLIFFS.entries()){
    const cols=[];let far=0;for(let i=1;i<rim.length;i++){const [a,b]=[rim[i-1],rim[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.7);for(let j=i>1?1:0;j<=n;j++)cols.push([0,1,2,3].map(e=>mix(a[e],b[e],j/n)).concat(far+l*j/n));far+=l}
    const m=16,q=cols.map((c,i)=>{const a=cols[Math.max(0,i-1)],b=cols[Math.min(cols.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,end=Math.min(1,Math.min(i,cols.length-1-i)/4),high=c[2]-c[3];return Array.from({length:m+1},(_,j)=>{const t=j/m,bed=Math.floor(j/2),o=(-1.6+3.6*t+1.5*chance(Math.floor(i/2.6),bed,r)+.7*chance(i,j,r+3)+(j%4===3?.5:0))*(.3+.7*end)+(j===m?2.4:0);return [c[0]+nx*o,c[2]+.7+chance(i,0,5)*.5-(high+3)*t,c[1]+nz*o]})})
    for(let i=1;i<q.length;i++)for(let j=0;j<m;j++){const [a,b,c,d]=[q[i-1][j+1],q[i][j+1],q[i][j],q[i-1][j]];k.tri(a,b,c,[a,b,c].map(v=>[v[0]+v[2],v[1]]));k.tri(a,c,d,[a,c,d].map(v=>[v[0]+v[2],v[1]]))}
    for(let i=2;i<cols.length-2;i+=3){const c=cols[i],a=cols[i-1],b=cols[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=5+4*Math.abs(chance(i,r,1)),x=c[0]-(b[1]-a[1])/l*o,z=c[1]+(b[0]-a[0])/l*o,s=.9+Math.abs(chance(i,r,4))*1.6;crag(x,z,s,s*.8,i*50,ground(x,z)-.8,ground(x,z)+s*.9,{n:7,rows:3,tip:.45})}
  }},{loose:true,...item(['Quarry','Steinbruch'],['The red sandstone of the monument was broken right here, on the south side of the hill.','Der rote Sandstein des Denkmals wurde gleich hier gebrochen, an der Südseite des Berges.'])})

  // ---- The lower castle.
  k.using(item(['Lower castle','Unterburg'],['The best preserved part of the medieval castle: a ring wall, the stump of a round keep 11 metres across and the chapel, rebuilt in late Gothic style in 1433.','Der am besten erhaltene Teil der mittelalterlichen Burg: Ringmauer, der Stumpf eines runden Bergfrieds von 11 Metern Durchmesser und die Kapelle, 1433 spätgotisch erneuert.']),()=>{
    const G=ground,top=(list,h)=>list.map(([x,z,y])=>[x,z,y??G(x,z)+h]),low={sink:5}
    wallOf(top([[207.5,38.3,-17.8],[214,39.1,-18],[221,40,-18.6],[228.6,41,-19.2]],0),1.6,low);wallOf(top([[250,44.2,-21.6],[262,45.4,-22.4],[274,46,-22],[283,46.9,-21.6],[289.9,48.5,-21.2],[288.6,60,-22.8],[287.4,72,-24],[286.5,79.2,-25.4]],0),1.6,low)
    wallOf(top([[286.5,79.2,-26.4],[279.7,83.4,-27],[266,88.5,-28],[252.5,93.6,-27.4],[243.6,95.3,-26.6],[238.9,96.2,-26],[224.5,97.9,-25.2],[213,94.5,-24.6],[205.8,87.7,-24.2],[202.4,80,-23.8],[202.4,70,-23.6]],0),1.7,{...low,rag:.6});wallOf(top([[202.4,61.3],[204.6,50],[207.5,38.3]],2.2),1.5,low);wallOf(top([[240.6,74.9],[242.4,85],[244,95]],2.6),1.5,low)
    for(const [l,h] of [[[[226,76],[232,77],[233,86],[226,85]],.9],[[[215,82],[222,83],[221,91]],.8],[[[232,81],[241,82]],.8],[[[222,70],[231,71]],.7],[[[250,78],[262,80]],.5],[[[272,60],[279,61],[278,68]],.6]])wallOf(top(l,h),.8)
    // The round keep, cut down to a third of its height, and the ring of a second tower.
    const kx=221.4,kz=57,ky=G(kx,kz);u(OLD,ASHLAR,()=>broken(ringAt(kx,kz,5.5,30),ky+4.6,{inner:[ringAt(kx,kz,2.1,16)],rag:.2,foot:ky-3}));rough((a,y,o=0)=>{const t=-a/5.5;return [kx+Math.sin(t)*(5.5+o),y,kz-Math.cos(t)*(5.5+o)]},-17.2,17.2,ky-.4,ky+4.2,{seed:600,high:.5,wide:.95,out:.07});slab(ringAt(kx,kz,2.3,16),ky,ky+3.2,'#6d7a44')
    u(OLD,RUBBLE,()=>broken(ringAt(263.3,57.4,4.8,22),G(263,57)+1,{inner:[ringAt(263.3,57.4,3.4,16)],rag:.3}))
    // The chapel: a tower-like west part, a room, a tall arch to the choir and a round apse.
    const w=(a,b,t,h,o={})=>line(a,b,t,h,{rag:.35,step:.9,foot:-29.5,...o})
    u(OLD,RUBBLE,()=>{
      w([228.8,41.4],[227.4,51.4],1.2,-22.6);w([227.4,51.4],[239.4,53.1],1.2,-22,{windows:[[231.6,52,-27,2.1,2.9,'round'],[236.4,52.7,-26,1,1.8,'round']]});w([228.8,41.4],[240.4,42.8],1.4,-19.4,{windows:[[235,42.2,-24.6,1.1,2,'round']]})
      w([240.4,42.4],[239.2,59.6],1.5,[[240.4,42.8,-14.6],[240,46,-14.8],[239.8,49.5,-17.6],[239.6,53,-19],[239.2,59.6,-23.6]],{windows:[[240.1,46.4,-18.6,.9,1.9,'round'],[239.4,57,-28,1.5,2.4,'round']]})
      w([240,51.4],[248.6,52.4],1.2,-18.8,{windows:[[243,51.8,-22.6,.55,1.5,'round'],[245.4,52,-22.6,.6,1.6,'round'],[244.3,51.9,-27.8,1.6,2.5,'rect'],[242.2,51.7,-20.6,.45,.7,'rect']]});w([240.6,43.6],[249.2,44.8],1.3,-18.2,{windows:[[245,44.2,-24.4,1.7,3.6,'pointed']]})
      w([249.2,44.4],[248.4,52.6],1.4,-19,{windows:[[248.8,48.5,-26.6,3.2,6.3,'round']]});w([249.2,45.4],[253.2,46],1.1,-19.4,{windows:[[251.3,45.7,-24.2,.9,2.2,'round']]});w([248.6,51.4],[252.6,51.8],1.1,-24.6)
      broken([[252.6,51.8],[254.5,51.4],[255.6,50.4],[256,48.9],[255.6,47.5],[254.6,46.4],[253.1,46],[252.9,47.1],[253.9,47.5],[254.6,48.2],[254.8,49],[254.4,49.9],[253.7,50.5],[252.5,50.7]],-24.2,{foot:-29.5,rag:.4,step:.7})
      // Buttresses and what fell from the walls.
      k.solid(box(248.2,249.8,52,53.4),-29.5,-19.8);k.solid(box(239.4,240.8,59,60.6),-29.5,-24)
    });loose(OLD,ROCK,()=>{for(let i=0;i<46;i++){const x=246+chance(i,1)*7,z=39.6+chance(i,2)*2.2,s=.35+Math.abs(chance(i,3))*.4;crag(x,z,s,s*.7,i*37,G(x,z)-.2,G(x,z)+s,{n:5,rows:2,tip:.6})}})
    w([188,48.3],[182.4,51],1,G(186,50)+3.2,{foot:-32});w([182.4,51],[186,60.4],1,G(186,56)+2.4,{foot:-34});w([186,60.4],[194,56.8],1,G(190,58)+1.8,{foot:-34})
    path([[196,66],[203,68],[216,68],[236,66],[256,68]],2.2,'#b0977f',.1,l=>l)
    function ringAt(x,z,r,n){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [x+Math.sin(a)*r,z-Math.cos(a)*r]}).reverse()}
  })
  // Scraps of the middle castle between the two.
  u(OLD,RUBBLE,()=>{for(const [a,b,h] of [[[116,14],[130,18],2.4],[[130,18],[134,30],1.6],[[112,28],[124,33],2],[[146,24],[150,34],1.4]])line(a,b,1.2,[[...a,ground(...a)+h],[...b,ground(...b)+h*.6]],{rag:.5})},item(['Middle castle','Mittelburg'],['Little is left of the middle castle.','Von der Mittelburg ist wenig geblieben.']))

  // ---- Ways, people, trees.
  path([[906,336],[800,325],[700,315],[620,296],[556,282],[470,238],[400,206],[330,160],[240,120],[150,78],[60,40],[0,8],[-120,-20]],5,'#c4ae98',.12)
  const WAYS=A([[906,336],[800,325],[700,315],[620,296],[556,282],[470,238],[400,206],[330,160],[240,120],[150,78],[60,40],[0,8],[-120,-20]]),DOWN=[[78,22],[92,34],[116,40],[140,44],[166,46],[180,56],[196,66]];path(DOWN,2.4,'#a08a70',.1,l=>l)
  for(const [x,z] of [[66,2],[67.4,1.2],[58,-6],[72,14],[73,-20],[40,40],[38.6,40.6],[-60,-4],[-74,-6],[-88,-6],[-100,-4],[20,36],[64,34]])p.person(x,z,undefined,{y:Math.max(ground(x,z),x>53&&x<69&&Math.abs(z)<16?1.95:-99)+.06});for(const [x,z] of [[48,6],[49,-8],[30,18],[31,17.4],[8,-20.6],[-21,4]])p.person(x,z,undefined,{y:9.74})
  const INKS=['#4f6b35','#5d7a3c','#46602f','#6a7f42'],set=(x,y,h,kind='round',i=0)=>{const [a,b]=A([[x,y]])[0];p.tree(a,b,{h,kind,ink:INKS[i%4]})}
  ;[[605,478,11],[575,470,9],[660,455,10],[690,470,9],[500,405,8],[460,410,8],[345,440,7],[498,528,8],[300,380,5,'bush'],[160,330,5,'bush'],[135,310,6,'bush'],[250,440,5,'bush'],[320,475,6,'bush'],[395,520,6,'bush'],[640,470,10],[720,470,9],[440,400,9],[545,395,7]].forEach((q,i)=>set(q[0],q[1],q[2],q[3],i))
  const taken=new Map,open=[RING,HOTEL,PARK].map(r=>r),bare=(x,z)=>open.some(r=>within(r,x,z)),cell=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6),rims=CLIFFS.map(r=>r.map(([x,z])=>[x,z]))
  for(let i=0;i<9000;i++){
    const x=-250+k.roll()*600,z=-190+k.roll()*400;if(!mine(x,z))continue
    const bank=within(RING,x,z),d=bank?0:beside(RING,x,z);if(bank&&!(x>-94&&x<-30&&z<-28&&z>-47&&!within(UPPER,x,z)&&beside(UPPER,x,z)>2&&beside(RING,x,z)>7))continue
    if(!bank&&(d<3||bare(x,z)||beside(HOTEL,x,z)<3||beside(PARK,x,z)<3||apartFrom(WAYS,x,z)<5||apartFrom(DOWN,x,z)<2.6))continue
    if(within(LOWER,x,z)||beside(LOWER,x,z)<3)continue
    const c=Math.min(...rims.map(r=>apartFrom(r,x,z)));if(c<4)continue
    const scrub=c<17&&z>30||d<8&&z>10,n=cell(x,z),near=[-1,0,1].flatMap(a=>[-1,0,1].flatMap(b=>taken.get(n+a*4096+b)||[]));if(near.some(([a,b,s])=>Math.hypot(a-x,b-z)<(scrub||s?2.7:5.7)))continue
    if(scrub&&k.roll()<.35)continue
    if(!taken.has(n))taken.set(n,[]);taken.get(n).push([x,z,scrub]);p.tree(x,z,{kind:scrub?'bush':d>14||z>-20?'crown':'round',h:scrub?1.8+k.roll()*2.6:z<-20&&d<22&&x>-40?7+k.roll()*3:11+k.roll()*7,ink:INKS[Math.floor(k.roll()*4)]})
  }
  // Old trees inside the lower castle and beside the inn.
  ;[[214,48,14],[212,72,15],[229,64,12],[231,72,13],[246,66,11],[268,75,14],[277,56,14],[279,64,13],[209,60,12],[221,90,11]].forEach(([x,z,h],i)=>p.tree(x,z,{h,ink:INKS[i%4]}));[[330,1000,9],[362,990,8],[510,1080,7],[560,1075,8],[740,1020,9],[720,990,8],[310,1080,4,'bush'],[430,1085,4,'bush'],[820,1160,9],[760,1140,9]].forEach((q,i)=>set(q[0],q[1],q[2],q[3],i))
}
/** What the castle draws of its hill itself: the ridge, the quarry and the inn. */
const mine=(x,z)=>x>-250&&x<345&&z>-185&&z<205&&((x-45)/300)**2+((z-10)/200)**2<1
export const castle=inValley(town,{river:-400,roofs:[['#b0604a',TILES],['#a4553d',TILES],['#94503c',TILES],['#5b5d61',SLATE]],walls:['#e6ddc9','#dcc9a4','#e9e2d4','#d6b48f','#c9b7a3']},{
  id:'kyffhausen',name:['Kyffhausen Castle and Monument','Reichsburg Kyffhausen mit Kyffhäuserdenkmal'],place:['Kyffhäuserland, Germany','Kyffhäuserland, Thüringen'],spot:[11.10861,51.41333],zero:ZERO,dem:'kyffhausen',usual:2025,seed:1896,reach:345,near:62,clear:mine,
  soil:{uGrass:'#66803f',uDry:'#8b8f52',uSoil:'#9a7560',uRock:'#a3705f',uTree:'#44592c'},sun:[140,40],air:['#8bb3d2','#dfe6e6'],haze:.00013,fade:[800,1250],fields:0,farthest:950,land,build,themes:[],cuts:[],
  stages:[[2025,['Today','Heute'],['The ruins of the imperial castle and the monument of 1896 between them.','Die Ruinen der Reichsburg und zwischen ihnen das Denkmal von 1896.']]],
  home:[[8,24,0],145,17,175],cover:[[4,28,0],140,13,130],mini:{view:[[10,24,0],145,34,260],foot:4},table:[0,0,90,128],
  sights:[[['Barbarossa and the emperor','Barbarossa und der Kaiser'],[14,17,0],90,9,40],[['The rider','Das Reiterstandbild'],[10,31,0],62,8,26],[['Stairs and hall','Treppen und Bogenhalle'],[46,8,0],112,9,62],[['Barbarossa in his hall','Barbarossa im Fels'],[13.6,8.4,0],84,2,17],[['The crown','Die Krone'],[0,54,0],130,14,42],[['Barbarossa Tower','Barbarossaturm'],[-144,25,-33],150,14,62],[['Upper castle and monument','Oberburg und Denkmal'],[-60,18,-4],265,16,175],[['Lower castle','Unterburg'],[240,-23,60],150,26,95],[['Quarry and inn','Steinbruch und Burghof'],[-60,-20,60],190,20,210],[['The whole ridge','Der ganze Bergrücken'],[20,0,10],160,30,460]],
  story:[['Kyffhausen was the largest castle of the German kings, about 600 metres long with its upper, middle and lower castle. It is named in 1118, when Count Palatine Frederick of Sommerschenburg took and destroyed it after a siege of three years. It was soon rebuilt, and its well was sunk 176 metres into the rock. After 1407 it fell into ruin.','Kyffhausen war die größte Burg der deutschen Könige, mit Ober-, Mittel- und Unterburg rund 600 Meter lang. Genannt wird sie 1118, als Pfalzgraf Friedrich von Sommerschenburg sie nach dreijähriger Belagerung eroberte und zerstörte. Bald darauf wurde sie wieder aufgebaut, ihr Brunnen 176 Meter tief in den Fels getrieben. Nach 1407 verfiel sie.'],
    ['Legend moved the emperor Frederick Barbarossa into the hill. There he sleeps at a stone table until the Empire is united again. After 1871 veterans took William I, the white-bearded emperor, for the one who had woken Barbarossa.','Die Sage versetzte Kaiser Friedrich Barbarossa in den Berg. Dort schläft er an einem steinernen Tisch, bis das Reich wieder geeint ist. Nach 1871 sahen die Kriegervereine in Wilhelm I., dem Kaiser mit dem weißen Bart, den, der Barbarossa erlöst hatte.'],
    ['German veterans’ associations paid for the monument. Bruno Schmitz built it from 1890 to 1896 in the middle of the old castle, where much had to make way for it. It is 81 metres high from the foot of its terraces to the crown. Barbarossa is the work of Nikolaus Geiger, the rider that of Emil Hundrieser.','Die deutschen Kriegervereine bezahlten das Denkmal. Bruno Schmitz baute es von 1890 bis 1896 mitten in die alte Burg, von der dafür viel weichen musste. Vom Fuß der Terrassen bis zur Krone misst es 81 Meter. Barbarossa schuf Nikolaus Geiger, den Reiter Emil Hundrieser.']],
  sources:[['alleburgen.de: Reichsburg Kyffhausen (German)','https://www.alleburgen.de/bd.php?id=7344'],['Panel at the monument, photographed in 2022 (German)','https://commons.wikimedia.org/wiki/File:2022-03-10-Hinweistafel-beim-Kyffh%C3%A4userdenkmal.jpg'],['Outlines, aerial picture and height lines: © GDI-Th, CC BY 4.0','https://www.geoportal-th.de/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines come from the land register of Thuringia and its aerial picture, the hill from the height lines of its map. There is no open height survey here, so heights were measured in five photographs from the air against that plan, to about half a metre on the monument and two metres on the lower castle. The figures and the reliefs are simplified, the arms of the German states around the eagle are left out. Low walls of the upper castle were placed by eye. The north side of the terraces is drawn like the south side. The wood stands as close as on the aerial picture, but its trees are not the real ones. The chamber inside the tower is not shown.','Die Umrisse stammen aus dem Liegenschaftskataster Thüringens und dessen Luftbild, der Berg aus den Höhenlinien der Karte. Eine offene Höhenvermessung gibt es hier nicht. Die Höhen wurden deshalb in fünf Luftaufnahmen an diesem Grundriss gemessen, am Denkmal auf etwa einen halben Meter, an der Unterburg auf zwei Meter genau. Figuren und Reliefs sind vereinfacht, die Wappen der deutschen Staaten um den Adler fehlen. Niedrige Mauern der Oberburg sind nach Augenmaß gesetzt. Die Nordseite der Terrassen ist wie die Südseite gezeichnet. Der Wald steht so dicht wie auf dem Luftbild, seine Bäume sind aber nicht die wirklichen. Der Raum im Turm ist nicht dargestellt.']
})
