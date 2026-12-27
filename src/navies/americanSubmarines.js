// Submarines of the US Navy from the Plunger of 1903 to the Tench class of 1944, drawn by src/submarineModel.js. The order of the numbers is that of src/famousCraft.js, where the first Holland stands.
// Balao, Sargo and H classes were measured on the general plans of the yards (Balao 1945, Seawolf 1944, H-3), the others follow published sizes and photographs, see navyPlans in src/shipRegister.js.
import {classOf} from '../steelShip.js'
import {sub,body,oval} from '../famousCraft.js'

const navy=[.052,.056,.06],peace=[.115,.122,.126],black=[.028,.03,.032],planks=[.1,.088,.07]
// A gun platform and a bridge: [metres behind the front, half breadth], rounded in front, narrower behind
const long=(l,w)=>[[0,.05],[.15,w*.45],[.6,w*.8],[1.6,w],[l*.4,w],[l*.75,w*.92],[l-.8,w*.72],[l-.15,w*.4],[l,.05]]
const wires=(p,h,bow,stern,from=.985,to=.03)=>[[[p,h,0],[from,bow,0]],[[p,h,0],[to,stern,0]]]

/**
 * A fleet boat of 1924 to 1945. The lower part of the tower carries a gun platform before and behind the bridge.
 * deck: from bow to stern of that part, half breadth, height of its floor; bridge: front, end, half breadth, height; head: height of the periscope supports.
 */
function fleet({L=95,B=8.3,deep=4.6,k=1,deck:[f,a,w,floor],bridge:[p,q,bw,top],head=9.5,guns=[],aa=[],nests=true,sj=true,more={}}){
  const b=B/2,x=v=>(p-v)*L,l=(p-q)*L,m=(p+q)/2,at=p-l*.42/L
  return sub({L,B,deep,top:head+5.4,paint:navy,below:black,form:2.4,wood:planks,hull:body(b,1.1,-deep,{fore:.36,aft:.42,full:2,bow:[2.4*k,-2],stern:[.2,-1.2]}),deckHigh:2.45*k,
    casing:[[.005,.2,1.3*k],[.03,b*.2,1.6*k],[.08,b*.34,2*k],[.15,b*.45,2.2*k],[.24,b*.55,2.35*k],[.43,b*.63,2.4*k],[.6,b*.62,2.5*k],[.73,b*.52,3*k],[.85,b*.33,3.4*k],[.93,b*.2,3.7*k],[.98,.4,3.9*k],[.998,.05,3.85*k]],
    slots:[[.07,.96,.62,.4,.22,.16],[.12,.9,.62,.4,.45,.16],[.3,.7,.62,.4,.66,.14]],
    sails:[{at:p,low:long(l,bw),h:top-floor,y:floor,open:1.05},{at:f,low:long((f-a)*L,w),h:floor-2.4*k,rail:1}],
    poles:[[x(at),0,top,head+4,.17,'shears'],[x(at)+1.8,0,top,head+3.4,.17,'shears'],[x(at)+3.2,0,top-1,head+3.3,.07,'radar'],...sj?[[x(at)-.75,.35,top,head+.6,.07,'sj']]:[],[l*.9,-bw*.7,top-.4,top+4.5,.04,'whip'],[l*.9,bw*.7,top-.4,top+4.5,.04,'whip']],
    nests:nests?[[at,0,top+1.4,1.15],[at-1.8/L,0,top+1.4,1.1]]:[],guns:guns.map(([g,reach,back,y])=>[g,reach,back,y??(g<.6?2.42:g<.73?2.6+(g-.63)*4:3)*k]),aa,staff:[.03,3.6*k],
    men:[[p-.8/L,bw*.5,top-1.05,.2,'glasses',1],[p-1.9/L,-bw*.55,top-1.05,-.9,'glasses'],[at,.6,top+1.42,1.4,'glasses'],[at-1.8/L,-.6,top+1.42,-1.7,'glasses'],[a+.022,.4,floor,2.8,'glasses']],
    railings:[[f+.012,.86],[.1,a-.012]],wires:[...wires(m,head+.6,3.95*k,1.7*k),[[m,head+.2,.4],[.93,3.8*k,.4]]],lids:[[.79,0,2.2,.9],[.22,0,2.2,.9],[.72,.6,.8,.7],[.4,0,.9,.8],[.3,0,.9,.8],[.33,.7,.7,.6]],
    fins:[[.0,.02,-deep*.78,-.6,.08]],planes:[[.06,-deep*.44,.5,L*.038,2.4],[.865,2.35*k,b*.4,b*.52,2.7]],screws:[[.045,-deep*.52,b*.36,1.2,4]],...more})
}
const twenty=(p,y,back,z=0)=>[p,y,back?Math.PI:0,1,z],forty=(p,y,back)=>[p,y,back?Math.PI:0,40]

const balao43=fleet({deck:[.674,.53,1.5,4.4],bridge:[.634,.588,1.25,5.75],guns:[[.475,4.45,1]],aa:[forty(.654,4.42),twenty(.549,4.42,1)]})
// As built the bridge was longer and higher; by 1943 its plating had been cut away in front and behind
const gato42=fleet({deck:[.668,.528,1.5,4.3],bridge:[.632,.578,1.25,5.7],head:9.2,guns:[[.7,3.6,0]],aa:[twenty(.651,4.32),twenty(.545,4.32,1)]})
const tench44=fleet({deck:[.676,.53,1.5,4.4],bridge:[.636,.59,1.25,5.75],guns:[[.705,4.45,0],[.475,4.45,1]],aa:[forty(.655,4.42),forty(.548,4.42,1)]})
const tambor40=fleet({L:93.6,deck:[.666,.522,1.45,4.2],bridge:[.63,.574,1.2,5.6],head:9.3,guns:[[.476,3.6,1]],aa:[twenty(.649,4.22),twenty(.54,4.22,1)]})
const sargo39=fleet({L:94.6,B:8.2,deck:[.663,.52,1.5,4.2],bridge:[.628,.57,1.25,5.6],head:9.3,guns:[[.694,3.6,0]],aa:[twenty(.647,4.22),twenty(.537,4.22,1)]})
const porpoise35=fleet({L:91.5,B:7.6,k:.97,deck:[.66,.515,1.4,4.1],bridge:[.628,.565,1.2,5.6],head:9,guns:[[.47,3.6,1]],aa:[twenty(.645,4.12),twenty(.533,4.12,1)]})
const mackerel41=fleet({L:74.1,B:6.6,deep:4,k:.9,deck:[.665,.51,1.25,3.8],bridge:[.632,.566,1.1,5.1],head:8.4,guns:[[.7,3.3,0]],aa:[twenty(.531,3.82,1)],sj:false})
const cachalot33=fleet({L:82.9,B:7.5,deep:4.3,k:.95,deck:[.652,.515,1.35,3.9],bridge:[.63,.56,1.2,5.3],head:8.6,guns:[[.47,3.4,1]],aa:[twenty(.534,3.92,1)]})
const dolphin32=fleet({L:97.3,B:8.5,deep:4,deck:[.655,.51,1.45,4.1],bridge:[.632,.562,1.25,5.6],head:9,guns:[[.7,3.6,0]],aa:[twenty(.533,4.12,1)],sj:false})
// The big cruisers of the twenties, with two guns of 15 cm on deck; the Argonaut could lay mines through two tubes in the stern
const cruiser=o=>fleet({deep:5.2,k:1.1,head:10,aa:[twenty(.65,4.62,0,.9),twenty(.65,4.62,0,-.9),twenty(.528,4.62,1,.9),twenty(.528,4.62,1,-.9)],deck:[.662,.512,1.7,4.6],bridge:[.632,.568,1.35,6.1],...o})
const narwhal28=cruiser({L:113,B:10.1,guns:[[.71,6.4,0],[.455,6.4,1]]})
const argonaut27=cruiser({L:116,B:10.4,guns:[[.71,6.4,0],[.455,6.4,1]],more:{stern2:[1.1,.62,.55]}})
const barracuda24=fleet({L:104,B:8.4,deck:[.65,.525,1.5,4.2],bridge:[.628,.565,1.25,5.6],head:9,guns:[[.7,3.4,0]],sj:false})

/** The boats with letters, 1903 to 1925. tower: place, length, half breadth, height; chariot: the open bridge of tubes and canvas over it. */
function lettered({L,B,deep,rise=.7,high=1.7,round,tower:[p,l,w,h],chariot,open,peri=3.6,guns=[],posts,paint=peace,bow=1.25,more={}}){
  const b=B/2,y=high+h,up=chariot?y+.1:y
  return sub({L,B,deep,top:up+peri+1.2,paint,below:black,bare:L<50,form:2.2,hull:body(b,rise,-deep,{fore:.42,aft:.46,full:1.9,bow:[high*.9,-deep*.4],stern:[.1,-deep*.35]}),deckHigh:high,wood:round?undefined:planks,round,
    casing:[[.03,.1,high*.42],[.08,b*.22,high*.68],[.2,b*.36,high*.9],[.4,b*.42,high],[.65,b*.42,high*1.03],[.82,b*.32,high*1.1],[.93,b*.2,high*bow],[.985,.22,high*bow*1.04],[.998,.04,high*bow]],
    slots:[[.1,.95,.7,.42,.35,.14],...high>1.6?[[.12,.93,.7,.42,.68,.13]]:[]],sails:[{at:p,low:oval(l,w),h,...open?{open:.95}:{}}],...chariot?{screen:[p+.15/L,y+.1,1.05,l*1.05,w*1.05]}:{},
    poles:[[l*.4,0,up,up+peri,.09,'peri'],[l*.62,0,up,up+peri*.86,.08,'peri']],guns:guns.map(([g,reach,back])=>[g,reach,back,high*(g>.7?1.06:1.02)+.02]),staff:[.05,high+2.2],
    men:[[p-.9/L,w*.45,chariot?up:y-(open?.95:0),.2,'glasses',1],[p-1.9/L,-w*.5,chariot?up:y-(open?.95:0),-.7,'glasses'],[.8,.3,high*1.09,.6]],railings:[[p+.02,.94],[.12,p-l/L-.015]],
    ...posts?{tallMasts:posts,wires:[[[posts[0][0],posts[0][1],0],[.985,high*bow,0]],[[posts[0][0],posts[0][1]-.1,0],[posts[1][0],posts[1][1]-.1,0]],[[posts[1][0],posts[1][1],0],[.04,high*.6,0]]]}:{wires:wires(p-l*.45/L,up+peri*.55,high*bow+.1,high*.5)},
    lids:[[.8,0,.8,.7],[.3,0,.8,.7]],fins:[[.0,.03,-deep*.82,-.2,.06]],planes:[[.05,-deep*.42,.25,B*.36,1.5],[.92,-deep*.25,.2,B*.32,1.4]],screws:[[.045,-deep*.48,b*.34,deep*.21,3]],...more})
}
// The first seven, larger sisters of the Holland: one screw, a tube in the bow, no deck to speak of
const plunger03=at(classOf('holland1900'),{L:19.5,B:3.6,deep:3.1,extra:'plain',below:black,top:4.6,paint:peace,hull:body(1.8,.55,-3.1,{fore:.42,aft:.6,full:2,lean:1.9,bow:[-.4,-1.6],stern:[-.8,-1.4]}),casing:[[.16,.05,.2],[.2,.4,.72],[.5,.5,.9],[.82,.46,.85],[.92,.06,.3]],deckHigh:.9,
  sails:[{at:.585,low:oval(1.1,.52),h:.9,y:.85}],poles:[[.75,0,1.7,4.3,.07,'peri'],[-.7,0,.9,2.4,.05,'snort']],staff:[.14,2.6],men:[[.5,0,.91,0,'stand',1],[.45,.1,.91,2.8]],railings:[[.24,.5],[.62,.8]],fins:[[.0,.06,-2.4,.45,.03]],planes:[[.05,-1.2,.1,1.3,1.1]],screws:[[-.02,-1.2,0,.85,3]]})
function at(base,more){const {points,decks,...c}=base;return sub({...c,...more})}
const viper07=lettered({L:25.1,B:3.8,deep:3.2,rise:.55,high:1.1,round:1,tower:[.56,1.5,.55,1.1],peri:3,more:{screws:[[-.01,-1.3,0,.8,3]]}})
const octopus08=lettered({L:32.1,B:4.19,deep:3,rise:.6,high:1.25,round:1,tower:[.56,1.8,.6,1.2],peri:3.2,more:{men:[[.48,.2,1.26,0,'stand',1],[.7,0,1.3,.5]]}})
const narwhal09=lettered({L:41.1,B:4.2,deep:3.6,high:1.4,round:1,tower:[.56,2,.62,1.3],chariot:1,peri:3})
const e12=lettered({L:41.2,B:4.4,deep:3.6,high:1.45,round:1,tower:[.565,2.2,.65,1.3],chariot:1,peri:3.2})
const f12=lettered({L:43.5,B:4.7,deep:3.7,high:1.5,round:1,tower:[.56,2.3,.68,1.4],chariot:1,peri:3.2,posts:[[.8,5.2],[.25,5]]})
// Boats after the ideas of Simon Lake: a flat deck that is a hull of its own, wheels for the sea bed, planes amidships
const g12=lettered({L:49.1,B:4,deep:3.8,rise:1.1,high:1.9,tower:[.57,3,.75,1.6],chariot:1,peri:3.4,posts:[[.86,6],[.2,5.6]],more:{wings:[[.42,.45,1.7,2.6,1.6],[.68,.45,1.5,2.4,1.6]]}})
const h13=lettered({L:45.8,B:4.8,deep:3.8,high:1.6,tower:[.6,3.6,.72,1.5],chariot:1,peri:3.4,posts:[[.915,5.4],[.24,5.4]]})
const kboat14=lettered({L:46.9,B:5.1,deep:4,high:1.65,tower:[.59,3.6,.75,1.5],chariot:1,peri:3.4,posts:[[.89,5.8],[.22,5.6]]})
const l15=lettered({L:51,B:5.3,deep:4.1,high:1.75,tower:[.59,3.8,.8,1.6],chariot:1,peri:3.6,guns:[[.7,2.3,0]],posts:[[.9,6],[.2,5.8]],paint:navy})
const m18=lettered({L:59.9,B:5.8,deep:3.4,rise:1.1,high:2.1,tower:[.58,4,.85,1.8],chariot:1,guns:[[.69,2.3,0]],posts:[[.9,6.4],[.2,6]],paint:navy})
const n17=lettered({L:44.9,B:4.8,deep:3.8,high:1.7,tower:[.59,3.4,.75,1.7],open:1,peri:3.6,posts:[[.9,5.6],[.2,5.4]],paint:navy})
const o18=lettered({L:52.5,B:5.5,deep:4.4,high:1.85,tower:[.59,4.4,.85,2.2],open:1,guns:[[.69,3.1,0]],posts:[[.91,6],[.18,5.6]],paint:navy})
const r18=lettered({L:56.8,B:5.5,deep:4.4,high:1.9,tower:[.59,4.8,.88,2.3],open:1,guns:[[.69,3.1,0]],posts:[[.91,6.2],[.18,5.8]],paint:navy})
// The S class: three designs of one size, a gun of 10 cm, later radar as well
const s=o=>lettered({L:66.9,B:6.3,deep:4.9,rise:1,high:2.15,tower:[.6,6.2,.98,2.6],open:1,peri:4.2,guns:[[.69,4,0]],paint:navy,bow:1.35,...o})
const s18=s({}),s3=s({L:70.4,B:6.7,high:2.2,tower:[.585,6.4,1,2.6],guns:[[.67,4,0]],bow:1.2}),s42=s({L:68.7}),s48=s({L:73.2,B:6.6,high:2.3,tower:[.59,6.4,1,2.6],bow:1.45})

export const boatsBelow={plunger03,viper07,octopus08,narwhal09,e12,f12,g12,h13,kboat14,l15,m18,n17,o18,r18,s18,s3,s42,s48,barracuda24,argonaut27,narwhal28,dolphin32,cachalot33,porpoise35,sargo39,tambor40,mackerel41,gato42,balao43,tench44}
