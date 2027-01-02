import {drum,place,upright} from '../../inventions/tools.js'
import {bone,ebony,gold,silver,walnut,wing} from './parts.js'

const turnedLeg=(k,x,z,h,look,r=.045)=>upright(k,[[0,0],[0,r*.5],[.03,r*.8],[.06,r*.5],[h*.55,r*.72],[h*.8,r],[h*.86,r*.7],[h*.9,r*1.15],[h,r*1.15],[h,0]],look,[x,0,z],20)
// A Flemish harpsichord: quills pluck the strings. Painted outside, printed paper and a motto within
export const harpsichord={felt:'#6b5433',look:[32,26,1.5],
  draw(k,m){
    const green=['#2f4a3e','enamel'],cream=['#e5d8b6','shade'],y=.78
    const c=wing(k,m,{from:29,to:84,w:.0262,long:.17,L:1.95,y,high:.22,looks:{body:green,inside:walnut,white:['#eee6d2','enamel'],black:ebony,lid:green,board:['#b0783a','wood'],string:['#d9b25a','metal']},slope:44,tail:.24})
    // Gilded lines on the case, a rose, flowers strewn on the soundboard
    for(let i=0;i<c.line.length-1;i++){const [a,b]=[c.line[i],c.line[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>.001)for(const h of [.035,.185])k.box([(a[0]+b[0])/2,y+h,(a[1]+b[1])/2],[d+.02,.008,.064],gold,[0,-Math.atan2(b[1]-a[1],b[0]-a[0]),0])}
    for(const [x,z,q] of [[-.2,-.62,0],[.05,-.5,1],[-.3,-1.05,2],[.2,-.6,0],[-.14,-.95,1],[-.33,-1.45,0]])for(let i=0;i<6;i++){const a=i*Math.PI/3;k.ball([x+Math.cos(a)*.018,y+.136,z+Math.sin(a)*.018],[.011,.002,.011],[['#a5392f','enamel'],['#3b5b99','enamel'],['#d89c34','enamel']][q],{n:8})}
    k.ring([-.12,y+.137,-.72],.06,.006,gold,[Math.PI/2,0,0],32);for(let i=0;i<4;i++){const a=i*Math.PI/4;k.bar([-.12-Math.cos(a)*.06,y+.138,-.72-Math.sin(a)*.06],[-.12+Math.cos(a)*.06,y+.138,-.72+Math.sin(a)*.06],.003,gold,.003,6)}
    k.box([0,y+.128,-.006],[c.W-.12,.06,.006],cream);k.box([0,y+.205,-.16],[c.W-.1,.02,.045],walnut)
    // The frame below
    const feet=[[c.l+.06,.1],[c.r-.06,.1],[c.l+.06,-.95],[c.r-.12,-.72],[c.l+.1,-1.85]];for(const [x,z] of feet)turnedLeg(k,x,z,y,['#3a2a1e','wood'],.05)
    for(const [a,b] of [[0,1],[0,2],[1,3],[2,3],[2,4]])k.bar([feet[a][0],.12,feet[a][1]],[feet[b][0],.12,feet[b][1]],.022,['#3a2a1e','wood'],.022,10)
  }}

// A Viennese fortepiano like the one Mozart owned: light, of walnut, without any iron, its lower keys black
export const fortepiano={felt:'#3f5560',look:[34,26,1.5],
  draw(k,m){
    const y=.66,wood=['#7a4520','lacquer'],c=wing(k,m,{from:29,to:89,w:.0258,long:.16,L:1.8,y,high:.2,looks:{body:wood,inside:walnut,white:ebony,black:bone,board:['#a8702f','wood']},slope:42,tail:.26})
    for(const [x,z] of [[c.l+.07,.08],[c.r-.07,.08],[c.l+.07,-1.0],[c.r-.16,-.75],[c.l+.14,-1.68]])k.loft([[0,.016],[.05,.02],[.06,.03],[y,.042]].map(([h,w])=>[[x-w,h,z-w],[x+w,h,z-w],[x+w,h,z+w],[x-w,h,z+w]]),wood)
    k.box([0,y+.13,-.004],[.2,.045,.006],['#efe6d0','enamel']);k.ring([0,y+.13,.0],.03,.003,gold,[],24)
    // The knee lever that lifts the dampers
    k.box([.0,y-.03,.02],[.4,.02,.06],wood);k.box([0,y+.168,-.18],[c.W-.12,.014,.03],walnut)
  }}

// A concert grand: a frame of cast iron holds the pull of some twenty tons, and the bass strings cross above the others
export const grand={felt:'#5b2f33',look:[36,24,1.45],
  draw(k,m){
    const y=.6,black=['#0e0e10','lacquer'],frame=['#c9993f','bright'],c=wing(k,m,{from:21,to:108,w:.0236,long:.15,L:2.05,y,high:.28,looks:{body:black,inside:black,white:['#f6f2e8','enamel'],black:ebony,board:['#a86f2c','wood'],string:['#d9dadb','chrome']},slope:38,tail:.34,bass:20,frame,side:.06,thick:.02})
    for(const x of [-.34,-.1,.16,.4])k.box([x-.04,y+.235,-.75+x*.35],[.022,.03,1.1-x*.9],frame,[0,.09,0])
    const edge=c.line.slice(1,-1).map(([x,z])=>[x*.94,z*.965]);for(let i=0;i<edge.length-1;i++){const [a,b]=[edge[i],edge[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>.001&&a[1]<-.2)k.box([(a[0]+b[0])/2,y+.19,(a[1]+b[1])/2],[d+.02,.02,.05],frame,[0,-Math.atan2(b[1]-a[1],b[0]-a[0]),0])}
    k.at([0,y+.3,-.05],[-.25,0,0],()=>k.box([0,.1,0],[.66,.2,.012],black));k.box([0,y+.14,-.003],[.16,.014,.004],gold)
    for(const [x,z] of [[c.l+.12,-.02],[c.r-.12,-.02],[c.l+.24,-1.6]]){k.loft([[.07,.03],[.3,.04],[y,.062]].map(([h,w])=>[[x-w,h,z-w],[x+w,h,z-w],[x+w,h,z+w],[x-w,h,z+w]]),black);k.turned(drum(-.012,.012,.034),gold,{centre:[x,.034,z],n:20})}
    k.box([0,.34,.02],[.14,.5,.03],black);k.box([0,.09,.02],[.26,.05,.08],black);for(const x of [-.07,0,.07])k.pad([x,.075,.1],[.03,.012,.11],gold,[],.005)
    // A stool
    k.at([0,0,.62],[],()=>{k.pad([0,.37,0],[.52,.09,.3],black,[],.03);k.pad([0,.42,0],[.5,.05,.28],['#5a1f22','leather'],[],.025);for(const s of [-1,1])for(const q of [-1,1])k.box([s*.22,.17,q*.11],[.035,.34,.035],black)})
  }}

// Franklin's armonica: bowls of glass one inside the other on a spindle that a treadle turns. Wet fingers rub their rims.
const bowlAt=i=>{const x=[0];for(let j=1;j<=i;j++)x.push(x[j-1]+.049-.0009*j);return -.66+x[i]},bowlR=i=>.235-.0044*i
// Franklin painted the rims, so that the eye finds the notes: seven colours, and white for the semitones
const rims={0:'#c8372f',2:'#de7a2c',4:'#e2c03a',5:'#3d9150',7:'#2f63b4',9:'#3b2f86',11:'#8a3f9a'}
export const armonica={felt:'#39515c',look:[12,26,1.05],glow:.1,
  light:(note,m)=>{const i=m.notes.indexOf(note);return i<0?[]:[[bowlAt(i),.8+bowlR(i)*.8,bowlR(i)*.62]]},
  draw(k,m){
    const wood=['#6b3a20','lacquer'],y=.8
    k.box([0,.56,0],[1.66,.03,.56],wood);for(const s of [-1,1]){k.box([0,.68,s*.27],[1.66,.26,.025],wood);k.box([s*.82,.72,0],[.025,.34,.56],wood)}
    k.at([0,.82,-.275],[-.5,0,0],()=>k.box([0,.17,0],[1.66,.34,.02],wood))
    for(const s of [-1,1])for(const z of [-.2,.2])turnedLeg(k,s*.72,z,.55,wood,.042);for(const z of [-.2,.2])k.bar([-.72,.12,z],[.72,.12,z],.018,wood,.018,10)
    k.bar([-.86,y,0],[1,y,0],.014,silver,.012,12)
    m.notes.forEach((n,i)=>{const r=bowlR(i),x=bowlAt(i);m.key(n,{pivot:[x,y,0]},()=>{k.turned([[.0,r],[.012,r*.995],[.05,r*.86],[.085,r*.5],[.1,.03],[.104,.014],[.1,.014],[.08,r*.47],[.046,r*.83],[.008,r*.97]],['#a9dbe6','pane'],{n:40});k.ring([.002,0,0],r*.985,.0042,[rims[n%12]||'#f2f2ee','enamel'],[0,Math.PI/2,0],44)})})
    m.runs(t=>place(.95,y,0,[t*6,0,0]),()=>{k.turned([[-.02,.14],[-.02,.17],[.02,.17],[.02,.14]],walnut,{n:40});for(let i=0;i<6;i++)k.at([0,0,0],[i*Math.PI/3,0,0],()=>k.bar([0,0,0],[0,.15,0],.01,walnut,.01,8));k.bar([.03,0,0],[.03,.07,0],.008,silver,.008,8);k.ball([.03,.07,0],.014,gold)})
    m.runs(t=>place(.97,.1+.035*(1+Math.cos(t*6)),0),()=>{k.bar([.01,0,0],[.01,.68,0],.004,['#8c7a58','cloth'],.004,6)})
    k.pad([.55,.1,.1],[1,.022,.24],wood,[0,0,.05],.01)
    k.pad([-.2,.02,0],[.01,.01,.01],wood,[],.002)
  }}
