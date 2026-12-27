// The hull and the rooms of the Mauretania in metres, measured on the general arrangement of Swan Hunter & Wigham Richardson of 1907 (archive.org,
// yn735wga1907): profile and eight decks. x counts from the stern, heights from the keel. The plan has no cross-sections: down to the lower deck
// the breadths are measured, further down the form is assumed and checked against her weight.
import {part,line,area,box,many,ring,span} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {steelDraw} from '../steel/draw.js'
import {BOOT,DIM,GLASS,PALE,bar,railing} from '../steel/parts.js'
import {across,cowl,cowlAbove,davits,details,domeAbove,furnish} from '../steel/liner.js'
import {plan} from './rooms.js'

const L=240.8,base=10.35,F=x=>1-x/L,both=f=>[1,-1].map(f)
const sheer=[[0,2.6],[.05,2],[.086,1.75],[.17,.9],[.228,.4],[.315,.05],[.35,0],[.7,0],[1,.6]]
/** Heights of the decks. The five in the hull follow its sheer, those above are level. */
const shelter=x=>18.8+lineAt(sheer,F(x)),upper=x=>shelter(x)-2.9,main=x=>shelter(x)-5.5,lower=x=>shelter(x)-8.1,orlop=x=>shelter(x)-10.6,P=21.6,B=24.7,R=27.8
const stern=[[0,19.4],[3,17.3],[6.6,15.4],[6.7,12.5],[6.75,10.2],[6.8,6.9],[7.3,3.3],[9.7,3.4],[12.5,5.2],[17,5.2],[21,4.6],[24,3.2],[27,0]],stem=[[223.5,0],[228.3,1.2],[235.2,3],[238,4],[239.7,5.4],[240.2,6.8],[240.8,25.2]]
// Half breadths 8.3 m above the keel and on the lower, main, upper and shelter deck, and how full the hull is below
const wide=[[10,2,2.3,3.6,6.6,7.7,1.2],[15,2.6,3.6,5.4,7.7,8.4,1.2],[20,3.3,4.9,6.6,8.3,8.9,1.2],[24,4.4,5.8,7.3,8.7,9.3,1.2],[30,5.6,7,8.4,9.3,9.9,1.3],[36,7,8.1,9.3,9.9,10.5,1.5],[42,8.1,9.1,10.1,10.4,11,1.8],[48,9,10,10.7,10.8,11.4,2.1],[60,10.7,11.6,11.6,11.5,11.9,2.8],[78,12.4,12.7,12.4,12.2,12.3,4],[100,13.4,13.4,13.1,12.7,12.6,5.5],
  [124,13.4,13.4,13.3,12.8,12.7,5.5],[149,12.9,13.2,13,12.6,12.6,4.5],[161,11.9,12.4,12.3,12,12.1,3.7],[174,10.6,11.3,11.2,11,11.3,3],[190,8.6,9.2,9.3,9.5,10,2.4],[200,7.2,7.8,7.9,8.1,9.6,2.1],[211,5.6,6,6.2,6.3,8.3,1.9],[220,4.4,4.6,4.7,4.7,6.6,1.7],[228,3.2,3.2,3.2,3.3,4.7,1.6],[236,1.1,1.2,1.3,1.4,2.3,1.5]]
const low=[...stern,...stem],cuts=[[0,[[19,0],[19.4,3.4]]],[3.5,[[17,.3],[18,4.4],[19.4,5.9]]],[6.9,[[7,.2],[10.3,.5],[13,1.4],[15.6,5],[19.3,6.9]]],...wide.map(([x,w,a,b,c,d,p])=>{
  const foot=Math.max(0,lineAt(low,x)),top=x>200?shelter(x)+2.9:shelter(x)
  return [x,[...[0,.01,.03,.06,...span(1,7,1).map(i=>i/8)].map(t=>[foot+(8.3-foot)*t,Math.max(.12,w*(1-(1-t)**p)**(1/p))]),[8.3,w],[lower(x),a],[main(x),b],[upper(x),c],[top,d]]]}),[L,[[6.8,.05],[25,.4]]]]
const lines=cuts.map(([x,list])=>[F(x),list.at(-1)[1],lineAt(list,base)]).reverse()

const X=list=>list.map(([x,w])=>[F(x),w]),hull=(a,b,cut=0)=>span(a,b,6).concat(b).map(x=>[F(x),lineAt(wide.map(q=>[q[0],q[5]]),x)-cut])
const slab=(z,edge,h=.16)=>[z-base,h,X(edge),'slab','decks'],house=(z,z2,edge,id='house')=>[z-base,z2-z,X(edge),undefined,id],glass=(x,x2,w,z=R,h=1)=>[z-base,h,X([[x,w*.7],[x+1,w],[x2-1,w],[x2,w*.7]]),'glass','dome']
const boats=[71.7,83.1,94.9,106.2,146.1,157.7,168.9,180.6],cowls=[[42.5,B+4.4,3.4,3],[63.6,R,4.9,6.7],[70.5,R,4.8,6.7],[72.9,R,4.8,6.7],[86.4,R,6.8,5.5],[88.6,R,5,6.7],[100.2,R,5,6.7],[111.6,R,5.2,6.7],[123.7,R,5.2,6.7],[136.8,R,5.2,6.7],[149.7,R,4.4,6.7],[161,R,4.4,6.7],[173.4,R,4.4,6.7],[184.6,R+3.3,2.5,3.5]]
const model={L,B:26.8,lines,deck:[[0,11.35],[.169,8.45]],sheer,guns:[],
  forms:[slab(P-.1,[[16.3,8.4],[24,9.2],[42,10.9],[58.5,11.8]]),slab(P-.1,[[60.8,11.8],[100,12.7],[150,12.6],[174,11.4],[190,10.2],[200,9.4]]),slab(B-.1,[[18.7,9.8],[20.5,10],[40,11.5],[53,12.1],[58.8,12.1]]),slab(B-.1,[[60.8,12.6],[75,13.1],[100,13.4],[140,13.3],[165,12.6],[186,11.3],[193,10.2],[197,7.5],[200,3.5],[200.8,.5]]),slab(28,[[181.4,4.4],[185,7.1],[188.4,8.2],[191.6,8.2],[191.8,12.2],[193.3,12.2],[193.6,8],[195.8,5.4],[197.3,.8]]),slab(27.4,[[18.7,9.8],[20.6,9.9]]),
    house(18.6,P-.2,[[23.8,7.6],[36,8],[47,8.3],[60.9,8]]),house(18.6,P-.2,[[64.9,6.6],[86,7.6],[88.8,10],[131,10],[134,7.7],[160.3,7.7]]),[18.6-base,P-18.8,hull(160.3,200.8,.02),undefined,'house'],
    house(P,B-.2,[[20.1,4.4],[23,6.3],[47,6.6],[54.6,6.6]]),house(P,B-.2,[[62.3,7.6],[91,8.1],[118,8.1],[121,7.6],[150,8.2],[154.2,8.2]]),[P-base,B-P-.2,hull(154.2,200.2,.02),undefined,'house'],
    house(B,B+4.4,[[34.8,5.6],[36.2,6.5],[46,6.5],[47.4,5.6]]),house(B,R,[[62.3,7.5],[130,7.5],[137.6,8],[144.4,8],[144.6,7.5],[180,7.1],[192,6.6],[195.2,4.6],[196.4,1.5]]),house(28.16,31.2,[[181.4,4.4],[191.6,4.4]],'bridge'),[28.16-base,2.9,X([[191.6,4.4],[194.6,4],[195.6,2.4]]),'glass','bridge'],house(27.56,29.4,[[19.4,.9],[20.6,.9]],'bridge'),
    glass(38,44,2.2,B+4.4,.7),glass(63.5,67.8,2.6),glass(76.6,90.5,3.6,R,1.4),glass(105.5,113.5,3.4,R,1.3),glass(130.5,136.5,2.6,R,1.5),glass(139,143,2.8,R,1.3),house(R,R+1.7,[[128.6,1.5],[130.2,1.5]],'marconi')],
  funnels:[98.2,122.7,149.7,175.6].map(x=>[F(x),7.2,5.2,47-base,,-3.1]),
  struts:[[[F(60.1),0,20.3-base],[F(53),0,66.4-base],.36,.2],[[F(211),0,22-base],[F(203.8),0,64.2-base],.36,.2],[[F(57.6),0,26-base],[F(48.5),0,31.5-base],.12],[[F(61.2),0,26.5-base],[F(70),0,30-base],.12]],
  craft:boats.flatMap(x=>both(s=>[F(x),s*12.6,B+.75-base,9.3]))}

/* ---- rooms ---- */
const spread=list=>list.flatMap(([id,a,b,y,y2,name,k=1,m=1,two])=>span(0,k*m-1,1).flatMap(i=>{const l=(b-a)/k,w=(y2-y)/m,u=a+i%k*l,v=y+Math.floor(i/k)*w,q=[id,u,u+l,v,v+w,name];return two?[q,[id,u,u+l,-v-w,-v,name]]:[q]}))
const all=Object.fromEntries(Object.entries(plan).map(([k,list])=>[k,spread(list)]))
const boilers=[[90.7,97.3,3],[102.6,109,3],[115,121.5,3],[126.1,132.8,3],[140.5,147.1,3],[151.5,158.1,3],[164.3,170.9,3],[175.7,182.3,2],[186.6,189.7,2]].map(([a,b,k])=>['boiler',a,b,-k*2.95,k*2.95,k,b-a<5?'Single-ended':'Double-ended'])
const fill={cabins:'cabin',cabins2:'cabin',cabins3:'bunk',suites:'cabin',regal:'cabin',captain:'cabin',officers:'cabin',engineers:'cabin',sick:'cabin',crew:'bunk',firemen:'bunk',lounge:'lounge',lounge2:'lounge',lounge3:'lounge',cafe:'lounge',nursery:'dining',dining:'dining',dining2:'dining',dining3:'dining',mess:'dining',galley:'galley',hall:'stair',hall2:'stair',hall3:'stair',hatch:'uptake',uptake:'uptake',mails:'mail',specie:'stowage',baggage:'stowage',cargoHatch:'open',cargo:'stowage',cold:'stowage',coal:'coal',ash:'coal',turbine:'lp',auxiliary:'generator',condenser:'pumps',steering:'steering',chain:'chain',windlass:'winch',fans:'winch',engines:'uptake',stores:'shelves',shops:'shelves',bridge:'plot',stokehold:'coalFire',well:'open'}
const hold=(floor,top)=>([id,a,b,y,y2,name])=>[id,a,b,floor((a+b)/2),top((a+b)/2)-.08,fill[id]||'plain',y,y2,/^\d*$/.test(name)?'':name]
const deep=q=>q[1]<24?8:q[1]<41?orlop(q[1]):q[1]>190?orlop(q[1]):1.45
const holds=[...all.orlop.map(q=>hold(()=>q[0]==='chain'?1.45:deep(q),x=>q[0]==='chain'?orlop(x):lower(x))(q)),...boilers.map(([id,a,b,y,y2])=>[id,a,b,1.45,7.6,'scotch',y,y2,'']),
  ['tunnel',24.4,41.7,1.45,8.2,'plain',-9,9,'Shaft tunnels'],['coal',190.6,200.7,1.45,8.9,'coal',-9,9,'Cross bunker'],['cargo',201,211.2,1.45,9.2,'stowage',-9,9,'Cargo'],['ballast',215.3,228,1.45,9.4,'water',-9,9,'Trimming tank'],['ballast',228.4,238,1.3,9.8,'water',-9,9,'Water ballast'],
  ...all.lower.map(hold(lower,main)),...all.main.map(hold(main,upper)),...all.upper.map(hold(upper,shelter)),...all.shelter.filter(q=>q[1]>=200.5).map(hold(shelter,x=>shelter(x)+2.8))]
const officers=spread([['officers',181.6,184.4,2.2,4.3,'Two third officers'],['officers',181.6,184.4,0,2.2,'Second officer'],['officers',181.6,184.4,-2.2,0,'Second officer'],['officers',181.6,184.4,-4.3,-2.2,'Two fourth officers'],['officers',184.4,187.8,1.9,4.3,'Chief officer'],['officers',184.4,187.8,-1.9,1.9,'Officers’ smoke room'],['officers',184.4,187.8,-4.3,-1.9,'First officer'],['bridge',188.7,191.6,1.4,4.3,'Chart room'],['galley',188.7,191.6,.2,1.4,'Pantry'],['service',188.7,191.6,-4.3,-2.6,'Bath'],['bridge',191.7,195,-2.2,2.2,'Wheelhouse']])
const topHolds=[...all.shelter.filter(q=>q[1]<200.5&&q[2]>23).map(hold(shelter,()=>P-.02)),...all.prom.map(hold(()=>P,()=>B-.02)),...all.boat.map(q=>hold(()=>B,()=>q[1]<60?B+4.4:R)(q)),...officers.map(hold(()=>28.16,()=>31.2))]

const deckAt=(id,f,from,to)=>[id,span(from,to-.1,8).concat(to).map(x=>[x,f(x)])]
const bulk=[24.3,41.8,52.5,59.4,68.6,87.3,99.7,111.9,124.3,136.5,148.8,160.9,174.2,190.5,200.9,211.4,215.1,228.2]
const zones=[[24.3,'Steering gear','Rudermaschine'],[41.8,'Shaft tunnels','Wellentunnel'],[52.5,'Auxiliary machinery','Hilfsmaschinen'],[59.4,'Condensers','Kondensatoren'],[87.3,'Engine rooms','Maschinenräume'],[111.9,'Boiler room 4','Kesselraum 4'],[136.5,'Boiler room 3','Kesselraum 3'],[160.9,'Boiler room 2','Kesselraum 2'],[190.5,'Boiler room 1','Kesselraum 1'],[200.9,'Cross bunker','Querbunker'],[211.4,'Cargo hold','Laderaum'],[215.1,'Chain locker','Kettenkasten'],[228.2,'Trimming tank','Trimmtank'],[241,'Bow','Bug']]
const area1=x=>zones.find(q=>x<q[0])||zones.at(-1),PAINT='#efe9da'
const funnelStays=[98.2,122.7,149.7,175.6].map(x=>[[[x+1.6,42.5],[x+10,R]],[[x+1,42.5],[x+7.6,R]],[[x-5.9,41.5],[x-7.6,R]],[[x-5.7,41.5],[x-5,R]]]).flat()
const level=(name,z,list,id='decks',from=1,to=L-1)=>[{name,id,hull:1,z:typeof z==='function'?span(0,L,8).concat(L).map(x=>[x,z(x)-.02]):z,height:typeof z==='function'?z(120)-.02:z,wide:13.5,from,to,rooms:list}]
export const ship={model,name:'Mauretania',water:base,base,height:67,at:103,gunTypes:{},ids:{},stern,stem,cuts,camber:.35,
  colours:{hull:'#33302e',house:PAINT,deck:'#d8bb88',funnel:'#c9472a',roof:'#d9d3c3',slab:'#d8bb88'},bottom:'#8c2f25',asPlanned:true,tank:[27,222,1.45],holds,topHolds,furnish,across,namesOnLong:true,
  fills:{cabin:'#efe6cd',bunk:'#eee9dc',dining:'#ecd9bd',lounge:'#e6d3c4',galley:'#dfe3e4',stair:'#f3e6c8',uptake:'#e9d6cc',mail:'#dbe2cf',stowage:'#e3d3ad',shelves:'#ead9b5',water:'#cfe0e6',open:'#fbf7ec',lp:'#d5dfe4',scotch:'#f0e2da',coalFire:'#f0e2da',pumps:'#d5dfe4',winch:'#e6e3da',plain:'#eef0ee',steering:'#e6e3da'},
  platforms:[deckAt('decks',lower,7,238),deckAt('decks',main,7,239),deckAt('decks',upper,6,239.5),deckAt('decks',orlop,190.6,237),deckAt('upperDeck',shelter,200.8,239.8)],
  bulkheads:bulk.map(x=>[x,x>50&&x<200?main(x):upper(x)]),sections:zones.slice(0,-1).map((q,i)=>[i?zones[i-1][0]:6,q[0],['Steering','Tunnels','Auxiliary','Cond.','Engine rooms','Boiler room 4','Boiler room 3','Boiler room 2','Boiler room 1','Bunker','Cargo','','Trimming tank'][i]]),
  place:x=>area1(x)[1],where:x=>area1(x).slice(1),
  shafts:[[[10.7,4.6],[66,4.9]],[[34.4,4.7],[62,6.3]]],screws:[{x:10.7,y:2.9,z:4.6,r:2.6,blades:3,shaft:14,rise:.1},{x:34.4,y:7.3,z:4.7,r:2.6,blades:3,shaft:9,rise:.5}],rudders:[{x:2.2,x2:9.6,y:0,z:.7,z2:9.8,side:[[6.6,10],[4.5,10],[2.9,8],[2.2,5],[3,2.5],[4.8,1],[9.5,.7],[9.7,3.3],[7.4,3.3],[6.9,6.9]]}],keels:[75,165,1.6],
  zones:[],aerials:[[[54.2,60],[199.7,58.6]],[[54.2,61.2],[199.7,59.8]],[[53.6,61],[94,R]],[[56.5,47],[84,R]],[[204.3,61],[238.5,25]],[[206.4,47],[237,25]],[[205.6,53],[213.5,22]],[[205.6,53],[217,22.3]],[[54.8,55],[47.8,B]],[[54.8,55],[50.5,B]]],
  rails:[[0,16],[201.5,L]],ports:{r:.19,fill:'#e9e1cc',rows:[[4,199,1.4,1.95],[8,199,4,1.95],[12,86,6.6,2.1],[137,199,6.6,2.1],[202,234,1.4,1.95],[202,236,4.3,1.95],[202,232,6.9,1.95],[202,228,9.5,1.95]]},anchor:[[231,19]],man:208,capstans:[[8,2.6],[12,2.6],[222,2.2,232],[229,1.6]],hatches:[[205.5,0,5,4],[213,0,3.6,3.4],[219.5,0,3,2.6],[50,5,3,2],[50,-5,3,2]],
  funnelMarks:[[.86,1.01,BOOT],[.14,.17,BOOT],[.35,.38,BOOT],[.52,.55,BOOT],[.7,.73,BOOT]],plainFunnel:true,davits:true,
  extra:()=>[part('cowls',cowls.map(([x,z,h])=>cowl(x,z,h))),part('masts',many(funnelStays,{w:.25}),area([[207.3,43.2],[209.6,43.2],[209.3,40.6],[207.7,40.6]],PAINT,{w:.5})),
    part('promenades',[[16.5,58.4,shelter(40),P-.1],[61,160,18.8,P-.1],[19,58.6,P+.05,B-.1],[61,154,P+.05,B-.1]].map(([a,b,z,z2])=>[many(span(a,b,3.4).map(x=>[[x,z],[x,z2]]),{w:.8,c:PAINT}),many(span(a,b,3.4).map(x=>[[x+.05,z],[x+.05,z2]]),{w:.25,c:DIM}),many([[[a,z+1.05],[b,z+1.05]],[[a,z+.55],[b,z+.55]]],{w:.3,c:DIM})])),
    part('rails',railing(19,58.6,B+.05),railing(61,66.5,B+.05),railing(186,200,B+.05),railing(63,180,R)),part('bridge',[19,20.4].map(x=>line([[x,B],[x,27.4]],{w:.6,c:DIM})),railing(18.8,20.6,27.56),box(191.9,28.1,193.3,29.4,PAINT,{w:.5}),railing(185,191.6,28.1)),...boats.map(x=>davits(x,B))],
  onSide:()=>[part('doors',[[43,main],[52.5,main],[61,main],[79.5,main],[89.5,main],[131.5,main],[136,main],[178,main]].map(([x,f])=>box(x-.8,f(x)+.15,x+.8,f(x)+2.1,'#45413e',{w:.5,c:PAINT}))),part('ash',[107,131,157.7,186.4].map(x=>box(x-.7,main(x)+.3,x+.7,main(x)+1.9,'#45413e',{w:.5,c:'#b9ada0'}))),
    part('coal',[90.8,96.8,102.8,109,115.3,121,126.8,131.7,137.6,143.5,150,157.1,161.7,166.5,174.8,180.6,187.4,193.7,200].map(x=>box(x-.4,lower(x)+.6,x+.4,lower(x)+1.35,'#45413e',{w:.4,c:'#b9ada0'}))),
    part('propeller',area([[35.2,5.35],[47,5.9],[47,4.6],[35.2,4.1]],'#7a2c24',{w:.4}),area([[34.9,5.2],[33.6,4.9],[33.6,4.6],[34.9,4.2]],'#c9a24b',{w:.3}),area([[34,5.1],[33.8,7.3],[34.7,7.2],[35,5.1]],'#c9a24b',{w:.4}),area([[34,4.3],[34.5,2.1],[35.3,2.4],[35,4.3]],'#c9a24b',{w:.4}))],
  over:()=>[domeAbove(64,67.4,2.4),domeAbove(76.8,90.4,3.4),domeAbove(105.8,113.2,3.2),domeAbove(139.2,142.8,2.6),cowls.flatMap(([x,,,y])=>both(s=>cowlAbove(x,s*y))),part('masts',ring(56,0,.45,{f:DIM,w:.5}),ring(207,0,.45,{f:DIM,w:.5}),area([[207.2,-1],[208.6,-.8],[209.2,0],[208.6,.8],[207.2,1]],PALE,{w:.4}))],
  details:details({boiler:[6.7,5.45],blades:[3,4],r:2.6,funnel:[7.2,5.2],rudder:[[6.6,10],[4.5,10],[2.9,8],[2.2,5],[3,2.5],[4.8,1],[9.5,.7],[9.7,3.3],[7.4,3.3],[6.9,6.9]]}),
  tones:{cabins:'#f1e3bf',cabins2:'#dfe6cf',cabins3:'#d9dfe6',suites:'#ecd2a4',regal:'#e2bd86',lounge:'#e3c3b2',lounge2:'#cfd9b8',lounge3:'#c6d0db',cafe:'#e3c3b2',dining:'#e9b99c',dining2:'#c3d1a6',dining3:'#b4c2d2',hall:'#f3d9b0',hall2:'#d5dfbf',hall3:'#cbd4de',hatch:'#e9d6cc',uptake:'#e9d6cc',stokehold:'#f0e2da',boiler:'#d8a08a',turbine:'#a9bcc6',engines:'#c9d6dc',auxiliary:'#c9d6dc',condenser:'#b9ccd4',coal:'#8d8680',ash:'#8d8680',cold:'#d7e6ea',galley:'#dfe3e4',service:'#e4e8e8',mails:'#c5d6bd',well:'#fbf7ec',crew:'#eee9dc',firemen:'#e6dccd',ballast:'#cfe0e6',specie:'#e6cf7a',nursery:'#f2c9c0'},
  levels:[
    [{name:'Officers’ house on the navigating bridge',id:'bridge',z:28.2,edge:[[181.4,4.4],[185,4.5],[185.1,7.1],[188.4,8.2],[191.6,8.2],[191.8,12.2],[193.3,12.2],[193.6,8],[195.8,5.4],[197.3,.8]],rooms:officers}],
    [{name:'Boat deck',id:'decks',z:B,edge:[[18.7,9.8],[20.5,10],[53,12.1],[58.8,12.1],[59,11.5],[60.8,12.6],[75,13.1],[100,13.4],[140,13.3],[165,12.6],[186,11.3],[193,10.2],[197,7.5],[200,3.5],[200.8,.5]],rooms:all.boat}],
    [{name:'Promenade deck',id:'decks',z:P,edge:[[16.3,8.4],[24,9.2],[42,10.9],[58.5,11.8],[60.8,11.8],[100,12.7],[150,12.6],[174,11.4],[190,10.2],[200,9.6],[211,8.3],[220,6.6],[228,4.7],[236,2.3],[240.6,.4]],rooms:all.prom}],
    level('Shelter deck',shelter,all.shelter),level('Upper deck',upper,all.upper,'decks',6),level('Main deck',main,all.main,'decks',7,239),level('Lower deck',lower,all.lower,'decks',7,239),
    level('Orlop deck and hold',8.3,[...all.orlop.map(q=>q[0]==='stokehold'?[...q.slice(0,5),'']:q),['tunnel',24.4,41.7,-9,-4.6,'Shaft tunnel'],['tunnel',24.4,41.7,4.6,9,'Shaft tunnel'],...boilers.flatMap(([id,a,b,y,y2,k,name])=>span(0,k-1,1).map(i=>[id,a,b,y+i*5.9+.2,y+i*5.9+5.7,name])),['ballast',228.4,237,-9,9,'Water ballast']],'decks',7,239)]}
export const {draw,hull:measured,kit}=steelDraw(ship)
export {measured as hull}
