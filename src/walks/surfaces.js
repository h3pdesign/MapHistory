// The surfaces of the rooms that one walks through: pictures painted here, with their relief, and the light that light.js has worked out.
import * as T from 'three'
import {patterns} from './murals.js'

const W=512
function luck(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
/** Noise that repeats at the edges, 0 to 1. */
function noise(seed,nx,ny,octaves=4){
  const out=new Float32Array(W*W),across=new Float64Array(W),left=new Int32Array(W),right=new Int32Array(W);let sum=0
  for(let o=0;o<octaves;o++){
    const a=nx<<o,b=ny<<o,k=.5**o,r=luck(seed+o*97),g=Float32Array.from({length:a*b},r);sum+=k
    for(let x=0;x<W;x++){const u=x/W*a,i=Math.floor(u),e=u-i;across[x]=e*e*(3-2*e);left[x]=i%a;right[x]=(i+1)%a}
    for(let y=0;y<W;y++){const v=y/W*b,j=Math.floor(v),f=v-j,s=f*f*(3-2*f),j0=j%b*a,j1=(j+1)%b*a
      for(let x=0;x<W;x++){const t=across[x],i0=left[x],i1=right[x];out[y*W+x]+=k*((g[j0+i0]*(1-t)+g[j0+i1]*t)*(1-s)+(g[j1+i0]*(1-t)+g[j1+i1]*t)*s)}}
  }
  return out.map(v=>v/sum)
}
const mix=(a,b,t)=>a+(b-a)*t,rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16))
/** paint(x,y) from 0 to 1 gives [colour, height 0 to 1, roughness 0 to 1]. */
function field(paint){
  const colour=new Uint8ClampedArray(W*W*4),height=new Float32Array(W*W),rough=new Uint8ClampedArray(W*W*4)
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=y*W+x,o=i*4,[c,h=0,r=.6]=paint(x/W,y/W,i);colour[o]=c[0];colour[o+1]=c[1];colour[o+2]=c[2];height[i]=h;rough[o+1]=r*255;colour[o+3]=rough[o+3]=255}
  return {colour,height,rough}
}
function relief(height,strong){
  const out=new Uint8ClampedArray(W*W*4)
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const o=(y*W+x)*4,dx=(height[y*W+(x+W-1)%W]-height[y*W+(x+1)%W])*strong,dy=(height[(y+W-1)%W*W+x]-height[(y+1)%W*W+x])*strong,l=Math.sqrt(dx*dx+dy*dy+1)
    out[o]=(dx/l*.5+.5)*255;out[o+1]=(dy/l*.5+.5)*255;out[o+2]=(1/l*.5+.5)*255;out[o+3]=255
  }
  return out
}
// Lines of a pattern: how near x is to a line of a grid with n lines, 1 on the line.
const edge=(x,n,w)=>{const f=x*n-Math.floor(x*n),d=Math.min(f,1-f)/n;return d<w?1-d/w:0}

const wood=(seed,light,dark,{boards=0,long=1,seam=.0025,grain=1,gloss=.42}={})=>()=>{
  const fine=noise(seed,64,4,3),slow=noise(seed+5,8,2,3),r=luck(seed+9),tone=Array.from({length:64},()=>r()),shift=Array.from({length:64},()=>r()),a=rgb(light),b=rgb(dark)
  return field((x,y,i)=>{
    const n=boards||1,k=Math.floor(x*n),s=(y+shift[k])%1,piece=k*3+Math.floor(s*long),ring=Math.sin((slow[i]*9+x*n*2+tone[piece%64]*9)*3.1)*.5+.5
    const g=Math.min(1,Math.max(0,fine[i]*.9*grain+ring*.28-.22)),t=Math.min(1,g+(boards?(tone[piece%64]-.5)*.35:0)),line=boards?Math.max(edge(x,n,seam),long>1||shift[k]?edge(s,long,seam*.8):0):0
    return [[0,1,2].map(c=>mix(a[c],b[c],Math.max(0,t))*(1-line*.72)),.7-fine[i]*.16*grain-line*.7,gloss+fine[i]*.16+line*.3]
  })
}
const painted=(colour,{dirt=.1,gloss=.5,bump=.1,seed=3}={})=>()=>{const n=noise(seed,6,6,5),f=noise(seed+4,80,80,2),c=rgb(colour);return field((x,y,i)=>[c.map(v=>v*(1-dirt*n[i]*1.2-dirt*.25*f[i])),f[i]*bump+n[i]*bump*1.5,gloss+n[i]*.14])}
const plain=(colour,rough,{metal=0,grain=.06,seed=7,nx=40,ny=40}={})=>()=>{const f=noise(seed,nx,ny,3),c=rgb(colour);return field((x,y,i)=>[c.map(v=>v*(1-grain+grain*2*f[i])),f[i]*.2,rough+f[i]*.12])}
const cloth=(colour,weave=.25,threads=96)=>()=>{const f=noise(11,10,10,4),c=rgb(colour);return field((x,y,i)=>{const a=Math.sin(x*threads*6.283),b=Math.sin(y*threads*6.283),h=(a*b)*.5+.5;return [c.map(v=>v*(1-weave*.5+weave*h*.5-f[i]*.14)),h*.35+f[i]*.5,.93]})}

/** A pattern drawn on a canvas. Light colours stand a little higher. */
const drawn=(draw,rough=.55)=>()=>{const e=Object.assign(document.createElement('canvas'),{width:W,height:W}),c=e.getContext('2d');draw(c,W);const d=c.getImageData(0,0,W,W).data,f=noise(171,60,60,2);return field((x,y,i)=>{const q=.9+.14*f[i],o=i*4;return [[d[o]*q,d[o+1]*q,d[o+2]*q],(d[o]+d[o+1])/900+f[i]*.1,rough+f[i]*.1]})}

/** name: [paint, metres that the picture covers, relief, more for the material]. All are drawn only when a place uses them. */
const kinds={
  paint:[painted('#ffffff',{dirt:.07,gloss:.42}),1.2,.6],
  steel:[painted('#ffffff',{dirt:.2,gloss:.4,bump:.16,seed:12}),1.6,.4],
  worn:[()=>{const n=noise(21,7,7,5),f=noise(25,60,60,2),s=noise(27,30,3,4);return field((x,y,i)=>{const q=Math.max(0,n[i]*1.25+s[i]*.35-.92)*3,t=Math.min(1,q);return [[mix(255,118,t)*(1-.2*n[i]),mix(255,82,t)*(1-.2*n[i]),mix(255,58,t)*(1-.2*n[i])],(1-t*.5)*.5+f[i]*.2,.5+t*.35]})},1.5,1.4],
  // Steel bars polished by hands and boots, bare iron, brass, copper, silver.
  iron:[plain('#8b8e90',.34,{grain:.2,nx:30,ny:60}),.4,.5,{metalness:.85}],dark:[plain('#f4f4f4',.5,{grain:.12}),.5,.5,{metalness:.1}],brass:[plain('#d3a24a',.24,{grain:.12}),.4,.3,{metalness:1}],copper:[plain('#b56a42',.3,{grain:.18}),.4,.4,{metalness:1}],silver:[plain('#dcdcd8',.2,{grain:.06}),.4,.2,{metalness:1}],gold:[plain('#e2b455',.3,{grain:.1,nx:60,ny:60}),.5,.5,{metalness:1}],
  tread:[()=>{const n=noise(31,8,8,4),f=noise(33,70,70,2);return field((x,y,i)=>{const u=x*16,v=y*16,k=(Math.floor(u)+Math.floor(v))%2,a=(u%1)-.5,b=(v%1)-.5,p=k?a+b:a-b,q=k?a-b:a+b,h=Math.max(0,1-Math.hypot(p*1.05,q*4.4)*1.55)>.18?1:0,c=92+h*46-n[i]*42+f[i]*12;return [[c,c*.99,c*.96],h*.8+f[i]*.1,.5-h*.14+n[i]*.2]})},.62,2.2,{metalness:.5}],
  oak:[wood(41,'#a67a4c','#5e3d22',{grain:1.15,gloss:.34}),.9,.9],oakfloor:[wood(43,'#a87543','#6a4222',{boards:8,long:2,gloss:.38}),1.1,1.3],mahogany:[wood(45,'#86401f','#3c170a',{gloss:.24}),.9,.5],walnut:[wood(47,'#7a5232','#3a2413',{gloss:.32}),.9,.6],pine:[wood(49,'#d6b27c','#a67c48',{gloss:.6}),.9,.7],
  deck:[()=>{const n=noise(51,60,4,3),s=noise(55,6,6,4),r=luck(57),tone=Array.from({length:40},()=>r()),off=Array.from({length:40},()=>r());return field((x,y,i)=>{const k=Math.floor(x*8),q=(y+off[k])%1,seam=edge(x,8,.0042),butt=edge(q,1,.002),t=n[i]*.5+tone[k]*.35+s[i]*.25,l=Math.max(seam,butt);return [[mix(205,140,t),mix(176,113,t),mix(132,80,t)].map(v=>l>.12?v*.16:v),.6-n[i]*.14-(l>.12?.25:0),.72-s[i]*.1]})},1.02,1.3],
  parquet:[()=>{const a=noise(61,64,5,3),b=noise(63,5,64,3),r=luck(65),tone=Array.from({length:256},()=>r());return field((x,y,i)=>{const n=4,cx=Math.floor(x*n),cy=Math.floor(y*n),u=x*n-cx,v=y*n-cy,h=(cx+cy)%2,s=Math.floor((h?u:v)*5),g=h?a[i]:b[i],t=g*.55+tone[(cx*7+cy*29+s*3)%256]*.5,l=Math.max(edge(h?u:v,5,.012),edge(u,1,.01),edge(v,1,.01));return [[mix(176,96,t),mix(118,56,t),mix(66,26,t)].map(c=>c*(1-l*.6)),.6-g*.1-l*.5,.28+g*.14]})},1.6,.8],
  lino:[painted('#ffffff',{dirt:.12,gloss:.3,bump:.05}),1.2,.3],
  carpet:[()=>{const f=noise(71,120,120,2),n=noise(73,6,6,3);return field((x,y,i)=>[[255,255,255].map(v=>v*(.72+f[i]*.34-n[i]*.1)),f[i],.97])},.5,1.6],
  cloth:[cloth('#ffffff'),.35,1.4],linen:[cloth('#f4f2ea',.12,140),.5,.8],leather:[()=>{const f=noise(81,46,46,3),n=noise(83,5,5,4);return field((x,y,i)=>[[255,255,255].map(v=>v*(.78+f[i]*.2-n[i]*.18)),f[i]*.6+n[i]*.4,.42+n[i]*.2])},.45,1.5],
  check:[()=>{const f=noise(91,90,90,2);return field((x,y,i)=>{const a=Math.floor(x*16)%2,b=Math.floor(y*16)%2,t=(a+b)/2;return [[mix(232,58,t),mix(234,88,t),mix(236,138,t)].map(v=>v*(.9+f[i]*.14)),f[i]*.6,.95]})},.4,1],
  marble:[()=>{const n=noise(101,4,4,6),m=noise(103,3,5,6);return field((x,y,i)=>{const v=Math.abs(Math.sin((x*2+y+n[i]*3.2)*6.283)),l=Math.max(0,1-v*7)*.55*m[i]+m[i]*.12;return [[246*(1-l),243*(1-l*.97),236*(1-l*.92)],.5,.16+m[i]*.1]})},2.2,.1],
  plaster:[painted('#ffffff',{dirt:.08,gloss:.84,bump:.25,seed:111}),2,.8],stone:[()=>{const n=noise(121,8,8,5),f=noise(123,90,90,2);return field((x,y,i)=>{const row=Math.floor(y*4),u=(x+(row%2)*.25)%1,l=Math.max(edge(y,4,.006),edge(u,2,.005)),v=.78+n[i]*.22+f[i]*.1;return [[255*v,255*v,255*v].map(c=>c*(1-l*.45)),n[i]*.5+f[i]*.2-l*.6,.86]})},1.7,1.5],
  brick:[()=>{const n=noise(131,10,10,4),r=luck(133),tone=Array.from({length:64},()=>r());return field((x,y,i)=>{const row=Math.floor(y*12),u=(x*4+(row%2)*.5)%4,k=Math.floor(u),l=Math.max(edge(y,12,.006),edge(u/4,4,.0055)),t=tone[(row*5+k)%64]*.35+n[i]*.5;return [l>.05?[150,142,130]:[mix(176,92,t),mix(92,42,t),mix(66,30,t)],l>.05?.1:.6+n[i]*.3,.9]})},1,1.8],
  mudbrick:[()=>{const n=noise(131,10,10,4),r=luck(133),tone=Array.from({length:64},()=>r());return field((x,y,i)=>{const row=Math.floor(y*12),u=(x*4+(row%2)*.5)%4,k=Math.floor(u),l=Math.max(edge(y,12,.006),edge(u/4,4,.0055)),t=tone[(row*5+k)%64]*.35+n[i]*.5;return [l>.05?[112,100,82]:[mix(222,164,t),mix(188,128,t),mix(138,86,t)],l>.05?.1:.6+n[i]*.3,.9]})},1,1.8],
  tiles:[()=>{const n=noise(141,6,6,4);return field((x,y,i)=>{const l=Math.max(edge(x,8,.005),edge(y,8,.005));return [[255,255,255].map(v=>v*(l>.1?.62:1-n[i]*.06)),l>.1?0:.6,l>.1?.9:.16]})},1.2,1],
  coal:[()=>{const n=noise(151,22,22,4);return field((x,y,i)=>{const h=Math.abs(n[i]-.5)*2,v=16+h*46;return [[v,v,v*1.06],h,.32+n[i]*.5]})},1.1,4],
  rope:[()=>field((x,y)=>{const h=Math.sin((x*6+y*10)*6.283)*.5+.5;return [[170*(.6+h*.4),142*(.6+h*.4),98*(.6+h*.4)],h,.95]}),.1,2],
  leaves:[()=>{const n=noise(161,18,18,4);return field((x,y,i)=>[[40+n[i]*60,70+n[i]*86,30+n[i]*30],n[i],.8])},.6,3],
  // Painted walls of the nineteenth century, and gold mosaic.
  scrollred:[drawn(patterns.scrolls('#7c2a22','#c9a24e','#2c1a14','#4a6a8c')),.9,.4],scrollblue:[drawn(patterns.scrolls('#27466e','#d3ad58','#151f30','#b04a38')),.9,.4],scrollgreen:[drawn(patterns.scrolls('#3c5a42','#d0b064','#182418','#a8443a')),.9,.4],scrollgold:[drawn(patterns.scrolls('#c39a48','#8a5a24','#5a3412','#8c3226'),.42),1.1,.5,{metalness:.35}],
  lozenge:[drawn(patterns.lozenges('#b98f48','#2f5378','#8a3328','#ead08a')),.8,.4],starry:[drawn(patterns.stars('#2b5a92','#f2cf74'),.7),2.4,.1],goldmosaic:[drawn(patterns.tesserae('#d8a443','#7a5420'),.34),.55,.8,{metalness:.55}],mosaic:[drawn(patterns.tesserae('#ffffff','#9a9488'),.4),.5,.5],
  triumph:[drawn(patterns.triumph,.8),2,1.5],lions:[drawn(patterns.lions,.4),1.5,.8,{metalness:.5}],inlay:[drawn(patterns.inlay,.22),1.5,.1],scrollpale:[drawn(patterns.scrolls('#aebfca','#eef1ea','#5a7284','#a8584a')),.9,.5],roses:[drawn(patterns.scrolls('#cdb98c','#8c3a30','#6c6a3a','#c98f4c'),.95),1.15,.5],
  coffers:[drawn(patterns.coffers('#dccba8','#f4e8cc','#8d7a5a','#d8a848'),.7),5.3,.9],
  limestone:[()=>{const n=noise(181,7,5,5),h=noise(183,50,26,3);return field((x,y,i)=>{const pit=Math.max(0,h[i]-.7)*2,l=.93+.16*(n[i]-.5)-pit*.35;return [[255*l,252*l,244*l],.6-pit,.8]})},1.6,1.1],
  basalt:[()=>{const n=noise(191,9,9,5),f=noise(193,80,80,2);return field((x,y,i)=>{const l=.8+.3*(n[i]-.4)+.12*(f[i]-.5);return [[255*l,255*l,255*l],n[i]*.6+f[i]*.3,.5+.3*n[i]]})},1.1,1.6],
  pebbles:[()=>{const r=luck(197),n=26,p=Array.from({length:n*n},()=>[r(),r(),r()]),f=noise(199,60,60,2);return field((x,y,i)=>{const u=x*n,v=y*n,a=Math.floor(u),b=Math.floor(v);let d=9,t=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const q=p[((b+j+n)%n)*n+(a+k+n)%n],e=Math.hypot(u-a-k-.2-q[0]*.6,(v-b-j-.2-q[1]*.6)*1.15);if(e<d){d=e;t=q[2]}}const h=Math.max(0,1-d*1.5),l=(.3+.5*h+.28*t)*(.85+.3*f[i]);return [[255*l,250*l,238*l],h,.8]})},1,2.4],
  // Clay with chopped straw, as on the walls of a tea room; a mat of woven rushes; thin shingles gone grey.
  straw:[()=>{const n=noise(251,5,5,5),g=noise(253,80,80,2),r=luck(255),line=new Float32Array(W*W);for(let i=0;i<620;i++){const l=12+r()*46,a=r()*6.283,x=r()*W,y=r()*W,b=(r()-.5)*.02,h=.25+r()*.6;for(let t=0;t<l;t+=.5){const q=a+b*t,u=Math.round(x+Math.cos(q)*t+W)%W,v=Math.round(y+Math.sin(q)*t+W)%W;line[v*W+u]=h;line[v*W+(u+1)%W]=Math.max(line[v*W+(u+1)%W],h*.25)}}return field((x,y,i)=>{const s=line[i],l=.8+.3*(n[i]-.5)+.16*(g[i]-.5);return [[mix(255*l,255,s*.65),mix(248*l,232,s*.65),mix(236*l,178,s*.65)],.5*n[i]+.3*g[i]+.13*s,.95]})},.7,1.4],
  tatami:[()=>{const n=noise(261,4,60,3),f=noise(263,90,8,2);return field((x,y,i)=>{const row=y*88,k=Math.floor(row),e=Math.sin((row-k)*3.1416),warp=Math.sin((x*22+(k%2)*.5)*6.283)*.5+.5,h=e*(.55+.45*warp),l=.66+.26*h+.2*(n[i]-.5)+.12*(f[i]-.5);return [[255*l,252*l,226*l],h,.8]})},.5,1.5],
  shingle:[()=>{const n=noise(271,50,3,4),s=noise(273,5,5,4);return field((x,y,i)=>{const l=.72+.4*(n[i]-.5)+.34*(s[i]-.5);return [[255*l,250*l,242*l],n[i],.92]})},.5,1.6],
  // Rammed earth: thin layers, grit, holes where stones fell out.
  earth:[()=>{const n=noise(241,6,6,5),g=noise(243,90,90,2),b=noise(245,3,14,2),w=noise(247,7,5,4);return field((x,y,i)=>{const q=(y+.05*(b[i]-.5)+.02*n[i])*14,layer=Math.max(0,1-Math.abs(q-Math.round(q))*5)*Math.max(0,Math.min(1,(g[i]+n[i]-.8)*3)),crack=Math.max(0,1-Math.abs(w[i]-.5)*110)*(n[i]>.55?1:0),pit=Math.max(0,g[i]-.7)*2.6,l=.84+.32*(n[i]-.5)+.16*(g[i]-.5)-.1*layer-.24*crack-.3*pit;return [[255*l,251*l,244*l],.7*n[i]+.35*g[i]-.22*layer-.5*crack-.5*pit,.96]})},1.3,2.4],
  // Fired clay that lay in the earth: marks of the scraper, grit, fine cracks and dust.
  fired:[()=>{const n=noise(231,7,7,5),g=noise(233,110,110,2),s=noise(235,6,26,3),w=noise(237,9,9,4);return field((x,y,i)=>{const crack=Math.max(0,1-Math.abs(w[i]-.5)*150)*(n[i]>.58?1:0),pit=Math.max(0,g[i]-.76)*2.4,l=.86+.3*(n[i]-.5)+.06*(s[i]-.5)+.12*(g[i]-.5)-.22*crack-.3*pit;return [[255*l,253*l,249*l],.5*n[i]+.1*s[i]+.2*g[i]-.35*crack-.5*pit,.9]})},.5,1],
  terra:[painted('#ffffff',{dirt:.22,gloss:.75,bump:.2,seed:195}),.8,.6],
  // Marble of Byzantium: slabs cut in two and opened like a book, green stone in broken pieces, the veined floor. And limestone with painted joints.
  revet:[()=>{const n=noise(201,3,2,5),m=noise(203,11,5,5),f=noise(205,50,18,3);return field((x,y,i)=>{const a=i%W,j=a<W/2?i:i-a+W-1-a,u=Math.min(x,1-x)*2,v=Math.sin((u*1.2+Math.abs(y-.5)*3.2+n[j]*2.6)*6.283)*.5+.5,l=.05+.22*v**3*(.4+m[j])+.3*Math.max(0,m[j]-.5)+.06*f[j],s=Math.max(edge(x,2,.003),edge(y,1,.003));return [[252*(1-l),251*(1-l*.94),246*(1-l*.84)].map(c=>c*(1-s*.5)),.5-s*.3,.15+m[j]*.1]})},3.4,.15],
  breccia:[()=>{const n=noise(207,7,7,5),m=noise(209,20,20,3);return field((x,y,i)=>{const q=Math.max(0,Math.min(1,(m[i]*.6+n[i]*.5-.6)*6)),d=Math.max(0,Math.min(1,(.47-n[i])*5)),l=1+.55*q-.42*d+.25*(m[i]-.5);return [[150*l,154*l,149*l],.5,.14+m[i]*.1]})},1.5,.1],
  flow:[()=>{const n=noise(213,3,2,5),m=noise(215,6,40,4);return field((x,y,i)=>{const v=Math.sin((y*5+n[i]*2.6)*6.283)*.5+.5,l=.1+.34*v*v*m[i]+.12*m[i],s=Math.max(edge(y,2,.0022),edge(x+(y>.5?.5:0),1,.0022));return [[236*(1-l),238*(1-l*.95),238*(1-l*.88)].map(c=>c*(1-s*.5)),.5-s*.4,.13+l*.25]})},3.4,.25],
  caissons:[drawn((c,W)=>{c.fillStyle='#f3ead4';c.fillRect(0,0,W,W);const n=2,s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*s,y=(j+.5)*s;for(const [q,ink] of [[.86,'#d8a84c'],[.8,'#fff8e6'],[.7,'#c9b88e'],[.62,'#e0b45a'],[.57,'#b39f74']]){c.fillStyle=ink;c.fillRect(x-s*q/2,y-s*q/2,s*q,s*q)}for(const [l,w,ink,o] of [[.25,.1,'#8a6424',0],[.23,.075,'#eec66c',0],[.15,.06,'#fff0c0',.5]]){c.fillStyle=ink;for(let p=0;p<8;p++){const a=(p+o)*Math.PI/4;c.beginPath();c.ellipse(x+Math.cos(a)*s*l*.55,y+Math.sin(a)*s*l*.55,s*l*.5,s*w*.6,a,0,7);c.fill()}}c.fillStyle='#d8a84c';c.beginPath();c.arc(x,y,s*.05,0,7);c.fill()}},.5),3.4,1],
  // White marble worked smooth, with clouds in place of veins: statues and the walls of Saint Peter's.
  statuary:[()=>{const n=noise(225,3,4,5),f=noise(227,60,60,2);return field((x,y,i)=>{const l=.13*Math.max(0,n[i]-.35)+.025*f[i];return [[250*(1-l),248*(1-l),243*(1-l*1.1)],.5,.34+.12*n[i]]})},2.6,0],
  ashlar:[()=>{const n=noise(221,7,7,5),f=noise(223,70,70,2);return field((x,y,i)=>{const row=Math.floor(y*8),u=x+(row%2)*.25+.07*Math.sin(row*2.4),j=Math.max(edge(y,8,.0042),edge(u,2,.0036)),l=.86+.22*n[i]+.07*f[i],t=Math.min(1,j*2.4);return [[mix(214*l,250,t),mix(186*l,244,t),mix(134*l,226,t)],.5+t*.12+f[i]*.1,.85]})},2.9,.5],
  skin:[plain('#ffffff',.62,{grain:.05}),.3,.3]
}
const pictures=new Map()
function texture(data,space){const t=new T.DataTexture(data,W,W);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(space)t.colorSpace=space;t.needsUpdate=true;return t}
const LAMPS=6
/** What all rooms share: the lamps nearest to the viewer, whose shine lies on varnish and metal. */
export const shine={uLampAt:{value:Array.from({length:LAMPS},()=>new T.Vector3())},uLampInk:{value:Array.from({length:LAMPS},()=>new T.Color(0,0,0))}}
export function lit(material){
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,shine)
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 lit;varying vec3 vLit;varying vec3 vPlace;').replace('#include <project_vertex>','#include <project_vertex>\nvLit=lit;vPlace=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vLit;varying vec3 vPlace;uniform vec3 uLampAt[${LAMPS}];uniform vec3 uLampInk[${LAMPS}];`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float bright=dot(vLit,vec3(.3,.55,.15));
        reflectedLight.indirectDiffuse=vLit*material.diffuseContribution;
        reflectedLight.indirectSpecular*=min(1.6,bright*1.25);
        // The relief takes its light mostly from the lamps near by, and they mirror themselves.
        {vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz),V=normalize(cameraPosition-vPlace),G=normalize((vec4(nonPerturbedNormal,0.)*viewMatrix).xyz);
          float a=max(.03,material.roughness*material.roughness),more=0.,base=0.;
          for(int i=0;i<${LAMPS};i++){vec3 L=uLampAt[i]-vPlace;float d2=dot(L,L);L*=inversesqrt(d2);float e=dot(uLampInk[i],vec3(.33))/(d2+.3);
            base+=e*max(0.,dot(G,L));more+=e*max(0.,dot(N,L));
            vec3 H=normalize(L+V);float nh=max(0.,dot(N,H)),q=nh*nh*(a*a-1.)+1.,D=a*a/(3.14159*q*q);
            float vis=min(1.,bright*2.2)*step(0.,dot(G,L));
            reflectedLight.directSpecular+=material.specularColorBlended*uLampInk[i]/(d2+.35)*min(D,14.)*.25*max(0.,dot(N,L))*vis;}
          reflectedLight.indirectDiffuse*=clamp(1.+(more-base)/(base+.12),.45,1.7);}`)
  }
  material.customProgramCacheKey=()=>'lit'
  return material
}
/** The time of all flames, in seconds. */
export const burning={uTime:{value:0}}
/** Flames of kit.js: each turns towards the viewer, rises and flickers in its own time. Small ones stand nearly still, as those of candles do. */
const flames=()=>new T.ShaderMaterial({uniforms:burning,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`#include <common>
    #include <logdepthbuf_pars_vertex>
    varying vec2 at;varying vec3 ink;varying float seed,tall;
    void main(){
      vec4 foot=modelMatrix*vec4(position,1.);vec3 to=cameraPosition-foot.xyz;vec2 flat_=normalize(to.xz+vec2(1e-5,0.));
      // Seen from above, a flame leans back, so that it does not shrink to a line.
      vec3 up=normalize(vec3(0.,1.,0.)-.6*max(0.,normalize(to).y)*vec3(flat_.x,0.,flat_.y));
      at=vec2(sign(uv.x),uv.y>0.?1.:0.);ink=color;tall=abs(uv.x)*4.8;seed=fract(sin(dot(position,vec3(12.99,78.23,37.72)))*437.5)*40.;
      vec4 mvPosition=viewMatrix*vec4(foot.xyz+vec3(flat_.y,0.,-flat_.x)*uv.x*1.5+up*uv.y*1.12,1.);gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`#include <common>
    #include <logdepthbuf_pars_fragment>
    uniform float uTime;varying vec2 at;varying vec3 ink;varying float seed,tall;
    float luck(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(luck(i),luck(i+vec2(1.,0.)),f.x),mix(luck(i+vec2(0.,1.)),luck(i+1.),f.x),f.y);}
    void main(){
      #include <logdepthbuf_fragment>
      // wild: 0 for a candle, 1 for a fire of a metre and more
      float y=at.y*1.12,wild=smoothstep(.1,.5,tall),t=uTime*mix(1.1,1.7,wild)+seed;if(y>1.1)discard;
      float lick=cloud(vec2(at.x*1.2+seed,y*mix(1.2,2.4,wild)-t*1.6))-.5,fine=cloud(vec2(at.x*3.+seed,y*5.-t*2.9))-.5;
      float x=at.x*1.5+lick*y*mix(.5,2.1,wild)+fine*y*mix(.08,.8,wild),high=1.+.16*(cloud(vec2(t*1.3,seed))-.5)*(1.+2.*wild);y/=high;
      float w=1.05*pow(clamp(y+.03,0.,1.),.42)*pow(clamp(1.-y,0.,1.),.85)*1.35,d=1.-abs(x)/max(w,.001),a=smoothstep(0.,mix(.55,.8,wild),d);
      a*=1.-wild*smoothstep(.25,1.,y)*smoothstep(-.1,.35,fine+lick*.5);
      float heat=smoothstep(.15,.95,d)*(1.-.45*y);
      vec3 c=ink*mix(1.,.4,wild)*mix(vec3(.72,mix(.24,.13,wild),.05),vec3(1.,1.,mix(1.15,.8,wild)),heat*heat);
      gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb*=a;gl_FragColor.a*=mix(.8,.97,wild);
    }`})
/** The material of a surface. fast leaves out the relief, for small devices. bare takes the light of the scene, not that of light.js. */
export function surface(name,{fast=false,bare=false}={}){
  const key=name+fast+bare;if(pictures.has(key))return pictures.get(key)
  let material
  if(name==='glow')material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:true})
  // Light that one sees in the dust of a large room.
  else if(name==='ray')material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  else if(name==='flame')material=flames()
  else if(name==='glass'||name==='clear')material=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:name==='glass'?.34:.13,roughness:.06,metalness:0,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.4})
  else{
    const [paint,size,strong,more={}]=kinds[name]||kinds.paint,f=paint(),map=texture(f.colour,T.SRGBColorSpace),roughnessMap=texture(f.rough)
    const maps=[map,roughnessMap];for(const t of maps)t.repeat.setScalar(1/size)
    material=new T.MeshStandardMaterial({map,roughnessMap,roughness:1,vertexColors:true,...more})
    if(!fast&&strong){material.normalMap=texture(relief(f.height,strong*3));material.normalMap.repeat.setScalar(1/size);material.normalScale.set(1,1)}
  }
  if(!['glow','ray','flame'].includes(name)&&!bare)lit(material)
  material.name=name;pictures.set(key,material);return material
}
export function dropSurfaces(){for(const m of pictures.values()){m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()}pictures.clear()}
