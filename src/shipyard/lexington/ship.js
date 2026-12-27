// The Lexington as she was in July 1941, in metres, measured on her Booklet of General Plans of 1936 with its changes up to then (archive.org, cv2bogp1941v2, 1:192):
// eight decks, flight deck, the platforms of island and funnel. Her plans hold no cross-sections, so the form of the hull is that of her sister (saratoga/hull.js).
// n is the frame, four feet apart, counted from the forward perpendicular. All above the main deck is traced in profile.js.
import {area,box,line,many,part,ring,sheet,span,words} from '../../resolution/pen.js'
import {n as round} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'
import {electricDrive,fill,interior,propellers} from '../saratoga/interior.js'
import {L,N,at,base,deckEdge,sister} from '../saratoga/hull.js'
import {steelDraw} from '../steel/draw.js'
import {gunSide,screw} from '../steel/fit.js'
import {BOOT,DIM,GUN,PALE,bar,lamp,man,ruler} from '../steel/parts.js'
import {planeAbove,planeSide} from '../yorktown/planes.js'
import {profile} from './profile.js'
import {rooms} from './rooms.js'

const both=f=>[1,-1].map(f),ISLAND=-12.5,FUNNEL=-11.5,TOP=46.5
/** The edges of the flight deck, port and starboard. Forward it narrows to the bow. */
const port=at([[214,11.5],[209.4,11.5],[208.2,13],[163.6,13.2],[160.1,16.1],[133,16.2],[58.7,16],[53.4,14],[39.4,12.7],[31.3,14.4],[18.7,12.8],[11.8,11.4],[10.6,12.3],[3.7,12.1],[-1.9,11.1],[-8.1,9.3]]),starboard=at([[214,11.6],[209.7,11.6],[208,12.9],[163.6,12.9],[160.1,15.7],[135.8,15.9],[54,15.9],[45.6,12.8],[33.6,11.3],[24.1,13.4],[18.5,12.5],[11.8,11.3],[10.6,12.2],[4.5,12.1],[-1.9,11],[-8.1,9.1]])
const other=list=>list.map(([x,y])=>[x,-y]).reverse(),flight=[...port,...other(starboard)]
/** Half a round platform beside the hull, from frame to frame and out to y. */
const bulge=(a,b,y,y2)=>[0,1,2,3,4,5,6].map(i=>[(a+b)/2+(a-b)/2*Math.cos(i*Math.PI/6),y+(y2-y)*Math.sin(i*Math.PI/6)])
const aft=[[213.7,11.4],[210,11.4],[208.6,13],[205,13],[205,15.3],...bulge(204.6,201.6,15.3,16.3),[198,15.3],[197.1,14.3],[197.1,12.4],[190,13.5],[183,14.5],[177.4,15],...bulge(177.3,173.6,15.1,16.5),...bulge(171.4,167.8,15.4,16.8),...bulge(165.4,161.8,15.7,17),[160,15.8],[148,16.05]],bow=[[9.8,14.7],[8,7.7],[3,6.2],[0,5.1],[-4,3.3],[-7.7,.1]],stand=[[20,10.1],[18.6,10.3],[18.6,14.7],...bulge(13.6,10.4,14.7,15.6)]
/** The main deck with the platforms of the guns, port and starboard. */
const gallery=[...at([...aft,[109,16.13],[90,16.1],[76,15.7],[65,15.1],[55,14.4],...bulge(54.8,50.5,14.4,17.4),...bulge(48.7,44.5,13.8,17),...bulge(42.5,38.2,13.2,16.3),[37,12.7],[30,11.7],...stand,...bow]),
  ...other(at([...aft,[109,16.13],[90,16.1],[76,15.7],[65,15.1],[55,14.3],...bulge(48,43.9,13.6,16.4),...bulge(42,37.8,13.1,16),...bulge(36.1,31.9,12.4,15.2),[30,11.7],...stand,...bow]))]
/** Outlines from half breadths by frame, or port and starboard apart, abreast counted from their own middle. */
const own=(l,r=l)=>[...l,...r.map(([n,y])=>[n,-y]).reverse()].map(([n,y])=>[N(n),y]),moveTo=(list,y0)=>list.map(([x,y])=>[x,y+y0])
const casing=own([[115.7,.1],[113.7,2.6],[98.2,2.6],[93,2.3],[92.1,.1]]),lower=own([[126.1,2.8],[116.8,3],[98,2.8],[93,2.3],[88.5,1.9],[88.1,2.2],[86.5,2.3],[85,1.6],[84.6,.1]]),tower=own([[81.5,.1],[79.6,1.4],[77,2.2],[72.6,2.4],[70.9,2.5],[61.2,2.8]]),pilots=own([[78.8,2.2],[70.9,2.2],[69.9,.7]]),bridge=own([[82.2,4.15],[79.4,4.15],[79.4,3.35],[73.9,3.35],[73.4,4.46],[71.8,4.46],[69,1]],[[82.2,4.24],[71.6,4.24],[69,1]]),flagTop=own([[80.7,3.3],[73.5,2.9],[71.4,2.2],[69.5,.2]]),lowerTop=own([[78.9,.2],[76.4,2.6],[74.4,2.6],[72.7,1]]),upperTop=own([[78.8,1.7],[78.7,5.2],[77.4,6.55],[76.2,5.3],[74.7,2.3]]),lights=own([[116.3,.1],[115.4,3.2],[111.6,6.1],[97.4,5.9],[96.4,4.6],[94.5,4.6],[93.5,5.6],[92.4,4.5],[91.2,.2]]),aftTop=own([[121.2,2.6],[119.9,3.3],[116.9,3.1],[115.2,2.2]]),aftLower=own([[122.2,1],[120.9,2.6],[118.9,2.6],[116.2,2]]),second=own([[93,3.9],[91.4,2.6],[90.6,.1]])

/* ---- the island and the funnel, deck by deck, abreast counted from their own middle ---- */
const pipes=[[116,111.1],[109.1,104.6],[103.2,98.8],[96.5,92.1]],smoke=pipes.map(([a,b],i)=>['uptake',a,b,-1.4,1.4,`Smoke pipe ${4-i}`])
const atFunnel=[['guns',126,121.1,-2.6,2.6,'8-inch ammunition, foundation of twin mount 3'],['radio',121,117.1,-2.6,2.6,'Main radio transmitter'],...smoke,['crew',91,88.1,-1.8,1.8,'Winch crews’ shelter'],['stores',88,85.2,-1.6,1.6,'Deck gear']]
const atIsland=[['crew',81.2,77.1,-1.2,1.2,'Crew’s shelter'],['sanitary',77,74.4,-2.1,2.1,'Toilet'],['pilots',74.3,67.1,-2.3,2.3,'Aviators’ ready room'],['guns',67,61.5,-2.6,2.6,'8-inch ammunition, foundation of twin mount 2']]
const weather=[['command',81.2,79.6,-.9,.9,'Meteorological instruments'],['command',79.5,77.1,-1.6,1.6,'Meteorological office'],['captain',77,74.9,-.4,2.1,'Navigator’s emergency cabin'],['passage',77,74.9,-2.1,-.5,'Passage'],['radio',74.8,72.7,-.4,2.2,'Radio room 4'],['sanitary',74.8,72.7,-2.1,-.9,'Toilet'],['command',72.6,70.5,-2.3,2.3,'Aviation intelligence office']]
const signals=[['generator',81.3,80.5,-.6,.6,'Batteries'],['radio',80.4,77.1,-1.4,1.4,'Main radio'],['radio',77,74.8,-.5,2.1,'Main radio'],['passage',77,74.8,-2.1,-.6,'Passage'],['radio',74.7,72.7,-2.1,2.1,'Main communication station'],['conning',72.6,69.9,-2.4,2.4,'Conning tower']]
const navigating=[['command',78.7,77.1,-2,2,'Chart house'],['captain',77,74.9,-.4,2.1,'Captain’s emergency cabin'],['passage',77,74.9,-2.1,-.5,'Passage'],['bridge',74.8,70.2,-2.1,2.1,'Pilot house']],flag=[['radio',80.2,77.3,-1.4,1.4,'Flag radio room'],['admiral',77.1,73.7,-1.4,1.4,'Flag plot']]

/* ---- from the lists to the sections ---- */
const place=(list,z,z2,y0=0)=>list.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),z,z2,fill[id]||'room',y+y0,y2+y0,name]),tall=['boiler','turbine','motor'],rest=k=>rooms[k].filter(r=>!tall.includes(r[0])&&!/^(Forward lift|After lift)( well)?$/.test(r[5]))
const HALL=[173,75],hall='After lift',wells=[[N(121.9),N(114.4),-5.5,5.5,hall],[N(74.8),N(67.3),-9.2,9.4,'Forward lift']]
const holds=[...place(rooms.p16.filter(r=>tall.includes(r[0])),1,9.65),...place(rest('p16'),1,3.85),...place(rest('p15'),3.95,7.15),...place(rest('p14'),7.27,9.65),...place(rest('p12'),9.75,11.77),...place(rest('p11'),11.87,14.7),...place(rest('p10'),14.81,17.25),...place(rest('p09').filter(r=>r[0]!=='hangar'),17.35,19.7),['hangar',N(200),N(177),17.35,19.7,'room',-3.7,3.7,'After end of the hangar'],
  ...[[HALL[0],155.1,-10.6,10.9],[155,133.1,-10.2,11.2],[133,121.95,-9.5,11.2],[114.3,75,-9.4,11.1]].map(([a,b,y,y2])=>['hangar',N(a),N(b),13.4,19.7,'planes',y,y2,'Hangar']),...wells.map(([a,b,y,y2,name])=>['elevator',a,b,name===hall?13.4:9.8,19.8,'room',y,y2,name])]
const F=n=>1-N(n)/L,steps=[...new Set([...port,...starboard].map(p=>p[0]))].sort((a,b)=>a-b),reach=(x,s)=>s>0?lineAt(port,x):-lineAt(starboard,x)
// The flight deck is laid in short pieces, so that every cross-section has its true breadth.
const pieces=steps.slice(0,-1).flatMap((x,i)=>{const e=steps[i+1],k=Math.max(1,Math.ceil((e-x)/6)),q=(e-x)/k;return e-x<.1?[]:span(0,k-1,1).map(j=>{const m=x+(j+.5)*q;return ['flight',x+j*q,x+(j+1)*q,22.35,22.6,'wood',reach(m,-1),reach(m,1)]})})
const topHolds=[...place(rest('p08'),19.93,22.3),...wells.map(([a,b,y,y2,name])=>['elevator',a,b,19.93,22.3,'room',y,y2,name]),...pieces,...place([['funnel',113.7,92.6,-2.6,2.6,'Funnel']],25.7,TOP,FUNNEL),...place(atFunnel.filter(r=>r[0]!=='uptake'),22.6,25.6,FUNNEL),...place(smoke,22.6,TOP,FUNNEL),
  ...place(atIsland,22.6,25.6,ISLAND),...place(weather,25.7,28.6,ISLAND),...place(signals,28.7,31.3,ISLAND),...place(navigating,31.4,34.1,ISLAND),...place(flag,34.2,36.6,ISLAND),...place([['controls',76.5,74.3,-2,2,'8-inch gun control']],39.5,41.7,ISLAND),...place([['controls',77.6,74.9,-2,2,'5-inch gun control']],44.8,47,ISLAND),...place([['controls',120.5,117.5,-2.2,2.2,'8-inch gun control aft']],32.9,35,FUNNEL),...place([['controls',119.8,116.4,-2.4,2.4,'5-inch gun control aft']],38,40.1,FUNNEL),...place([['masts',77.9,77.4,-.3,.3,'']],25.7,61,ISLAND)]

/* ---- guns, as they stand on the platforms: the model counts from bow and waterline ---- */
const gun=(type,n,y,z,dir)=>[F(n),y,z-base,dir,type],row=(type,list,z)=>list.map(([n,y,dir])=>gun(type,n,y,z,dir)),off=y=>y>0?90:-90,pairs=(l,y)=>l.flatMap(n=>both(s=>[n,s*y,s*90]))
const guns=[gun('eight',132.1,-11.7,22.6,180),gun('eight',123,-11.7,25.8,180),gun('eight',64.7,-12.6,25.8,0),gun('eight',56,-11.9,22.6,0),...row('five',[...pairs([175.5,169.5,163.6],13.7),[52.6,14.3,90],[46.7,13.8,90],[40.7,13,90],[46.1,-13,-90],[40.1,-13.1,-90],[34,-12.5,-90]],19.9),...row('three',[...pairs([203.2],14.2),...pairs([12],13.4)],19.9),gun('three',86.5,FUNNEL,25.8,180),
  ...row('mg',[...pairs([200.3,198.4],14),...pairs([17.3,15.7],13.5)],19.9),...row('mg',span(97.4,107.4,2).flatMap(n=>both(s=>[n,FUNNEL+s*4.6,s*90])),42.05)]
const model={L,B:32.26,deck:[[0,19.83-base]],sheer:[[0,0],[1,0]],lines:deckEdge.map(([x,y])=>[1-x/L,y,y]).reverse(),guns}
const eight=[[[0,[[1.95,2.1],[-2.4,2.1]]],[.9,[[1.95,2.2],[-5.9,2]]],[2.15,[[1.95,2.2],[-5.9,2]]],[3.72,[[.7,2],[-5.9,1.8]]]],null,.9]

/** A gun on its pedestal: base, foot, cradle. */
const barrelOn=k=>[[[0,[[.8,.8],[-.8,.8]]],[.14,[[.8,.8],[-.8,.8]]],[.15,[[.5,.45],[-.5,.45]]],[.85*(1+k)/2,[[.3,.3],[-.3,.3]]],[.9*(1+k)/2,[[.75*k,.6*k],[-1.5*k,.6*k]]],[1.65*(1+k)/2,[[.75*k,.6*k],[-1.5*k,.6*k]]]]]

export const ship={...sister,model,profile:(kit,o)=>o.banks===undefined?profile(kit):[],name:'USS Lexington',water:8.88,base,height:67,tall:64,at:N(107),gunTypes:{eight:[7.86,4.4,3.72,2,5.1,.16],five:[2.4,1.9,2.3,1,1.5,.1],three:[1.8,1.4,2,1,1.9,.06],mg:[.8,.5,1.6,1,1.2,.03]},ids:{eight:'battery',five:'second',three:'second',mg:'light'},turrets:{eight,five:barrelOn(1),three:barrelOn(.75)},
  colours:{hull:'#8f9ca6',house:'#a9b4bc',deck:'#8a6a50'},bottom:'#8b4a3f',...interior('dauntless','devastator'),abreast:1,namesOnLong:true,holds,topHolds,
  // In the side view the platforms, boats and gangways lie before the hull, so all is drawn on top of it.
  onSide:kit=>[propellers(ship.screws),...profile(kit)],aerials:false,rails:[],ports:{rows:[],r:.2},anchor:[],man:-2.6,capstans:[],hatches:[]}
const wood={flight:'#9a7a5c'}
ship.fills={...sister.fills,wood:wood.flight}

/* ---- the plan of the flight deck ---- */
const wires=[194.7,187.5,181.6,175.1,168.7,162.2,155.8,149.2,143.6],forward=[52.1,45.8,39.4,32.7,26.3,19.7,12.9,6.8],across=x=>[[x,reach(x,-1)],[x,reach(x,1)]],free=x=>x>N(135)&&x<N(54)?[[x,-8.9],[x,reach(x,1)]]:across(x)
const wide=box(N(121.9),-5.5,N(114.4),5.5,'#b39a7c',{w:1}),tee=[[80.8,3.2],[74.8,3.2],[74.8,9.4],[67.3,9.4],[67.3,-9.2],[74.8,-9.2],[74.8,-3.1],[80.8,-3.1]].map(([n,y])=>[N(n),y])
const deckPlan=()=>[part('flight',area(flight,wood.flight,{w:.9}),many(span(.6,L-1,.9).map(free),{w:.14,c:'#6a5340'}),line(port,{w:1.6,c:DIM}),line(starboard.map(([x,y])=>[x,-y]),{w:1.6,c:DIM})),
  part('elevator',wide,area(tee,'#b39a7c',{w:1}),line([[N(74.8),3.2],[N(74.8),-3.1]],{w:.6}),box(N(67),-8.3,N(64),-6.9,'#b39a7c',{w:.6})),
  part('wires',many([...wires,...forward].map(n=>across(N(n))),{w:.7,c:'#f0ece2'}),[...wires,...forward].flatMap(n=>both(s=>ring(N(n),reach(N(n),s)-s*.4,.42,{f:PALE,w:.35})))),
  part('barriers',[142.5,137.3,132.8,126.8].map(n=>[[N(n),n>135?-12:-6.5],[N(n),15.6]]).flatMap(l=>[line(l,{w:1.7,c:BOOT}),line(l,{w:.7,c:'#e6cfa3'})])),
  part('palisades',box(N(57),-8.6,N(54.6),13.6,'#6c7a82',{w:.5}),many(span(-8,13,.9).map(y=>[[N(57),y],[N(54.6),y]]),{w:.35})),
  part('masts',ring(N(36.4),0,.5,{f:DIM,w:.4}))]
const boatAbove=(a,b,y,w)=>{const x=(N(a)+N(b))/2,l=N(b)-N(a);return part('boats',area([[x-l/2,y-w*.42],[x+l*.15,y-w/2],[x+l*.4,y-w*.3],[x+l/2,y],[x+l*.4,y+w*.3],[x+l*.15,y+w/2],[x-l/2,y+w*.42]],'#e6cfa3',{w:.5}),many(span(x-l*.38,x+l*.25,1.6).map(q=>[[q,y-w*.36],[q,y+w*.36]]),{w:.3}))}
ship.flat=()=>[part('gallery',area(gallery,'#b4bfc6',{w:.6})),deckPlan()]
const parked=[['buffalo',N(207),5.8,6],['buffalo',N(207),-5.8,-6],['dauntless',N(196),6.6,6],['dauntless',N(196),-6.6,-6],['dauntless',N(184.5),6.6,6],['dauntless',N(184.5),-6.6,-6],['devastator',N(173),8,6,true],['devastator',N(173),-8,-6,true],['devastator',N(172),0,0,true],['devastator',N(158),.2,0],['buffalo',N(24),0,0]]
ship.over=()=>{
  const q=(id,list,y,f='#a9b4bc',o={w:.6})=>part(id,area(moveTo(list,y),f,o)),c=(id,n,y,r,f=PALE)=>part(id,ring(N(n),y,r,{f,w:.5}))
  return [parked.map(([k,x,w,t,folded])=>part('plane',planeAbove(k,x,w,t,folded))),boatAbove(91.6,81.5,-18.2,3.4),[[114.8,105],[103.5,94.1],[92.7,82.8]].map(([a,b])=>boatAbove(a,b,FUNNEL-4.5,2.9)),[[81.1,74.4],[73.1,66.4]].map(([a,b])=>boatAbove(a,b,ISLAND-5.2,2.3)),
    q('platforms',lights,FUNNEL,PALE,{w:.45}),q('controls',aftLower,FUNNEL),q('controls',aftTop,FUNNEL,PALE),q('conning2',second,FUNNEL,PALE,{w:.45}),q('funnel',casing,FUNNEL,'#8f9aa2',{w:.8}),part('funnel',pipes.map(([a,b])=>[box(N(a)+.4,FUNNEL-1.5,N(b)-.4,FUNNEL+1.5,BOOT,{w:.5}),many([.25,.5,.75].map(k=>[[N(a)+(N(b)-N(a))*k,FUNNEL-1.5],[N(a)+(N(b)-N(a))*k,FUNNEL+1.5]]),{w:.4,c:PALE})])),
    ...both(s=>span(97.4,107.4,2).map(n=>part('light',ring(N(n),FUNNEL+s*4.6,.45,{f:PALE,w:.35}),line([[N(n),FUNNEL+s*4.6],[N(n),FUNNEL+s*6]],{w:.7,c:GUN})))),...both(s=>[111.5,93.4].map(n=>c('searchlights',n,FUNNEL+s*4.5,.7,'#f8f4dc'))),...both(s=>part('directors',box(N(120.1),FUNNEL+s*1.65-.9,N(119.7),FUNNEL+s*1.65+.9,DIM,{w:.4}))),
    q('bridge',bridge,ISLAND,PALE,{w:.45}),q('bridge',pilots,ISLAND),q('platforms',flagTop,ISLAND,PALE,{w:.45}),q('controls',lowerTop,ISLAND),q('controls',upperTop,ISLAND,PALE),...both(s=>[part('directors',ring(N(76),ISLAND+s*1.5,.8,{f:PALE,w:.5}),box(N(77.6),ISLAND+s*4.9-1,N(77.2),ISLAND+s*4.9+1,DIM,{w:.4})),c('searchlights',79.9,ISLAND+s*2.3,.6,'#f8f4dc')]),
    part('masts',ring(N(77.6),ISLAND,.4,{f:DIM,w:.4}),line([[N(77.6),ISLAND-6],[N(77.6),ISLAND+6]],{w:.8,c:DIM})),part('cranes',ring(N(48.4),-12.7,.8,{f:PALE,w:.6}),bar([N(48.4),-12.7],[N(48.4)-13,-12.4],.6,DIM))]
}

/* ---- decks on the sheet, from the island down to the hold ---- */
const strip=rows=>rows.map(([id,a,b,y,y2,name])=>[id,N(a),N(b),y,y2,name]),whole=(name,id,z,outline,list,wide)=>({name,id,z,outline,edge:[[Math.min(...outline.map(p=>p[0])),1],[Math.max(...outline.map(p=>p[0])),1]],wide,rooms:strip(list)}),inHull=(name,z,key,more={})=>({name,hull:true,z,rooms:strip(rooms[key]),...more})
const inHall=z=>()=>[part('hangar',area([[173,10.6],[155,11],[79,11.1],[75,10],[75,-9.4],[133,-9.6],[155,-10.8],[173,-9.9]].map(([n,y])=>[N(n),y]),'#e9e4d2',{w:.6,o:.6}),words((N(173)+N(121.9))/2,0,z,{s:22})),part('elevator',box(N(121.9),-5.5,N(114.4),5.5,'#cfc7ad',{w:.6}))]
const twin=(n,s,y=0)=>()=>part('battery',area([[1.95,2.1],[-5.9,2],[-5.9,-2],[1.95,-2.1]].map(([a,b])=>[N(n)+s*a,y+b]),PALE,{w:.5}),both(k=>line([[N(n)+s*1.95,y+k*.9],[N(n)+s*8.4,y+k*.9]],{w:1.4,c:GUN})))
ship.levels=[
  [{...whole('Flag plot','flagplot',34.2,flagTop,flag,4.6),bare:true,dx:-62},{...whole('Navigating bridge','bridge',31.4,bridge,navigating,4.6),bare:true,dx:-32},{...whole('Communication platform','island',28.7,own([[81.4,.05],[79.4,1.5],[77,2.3],[70.9,2.5],[69.5,1]]),signals,4.6),bare:true,dx:-2},{...whole('Meteorological platform','island',25.7,tower,weather,4.6),bare:true,dx:28,more:twin(64.7,1)}],
  [{...whole('Machine-gun and searchlight platform','platforms',42,lights,[],6.6),bare:true,dx:-22,more:()=>[part('funnel',area(casing,'#8f9aa2',{w:.6})),both(s=>[span(97.4,107.4,2).map(n=>part('light',ring(N(n),s*4.6,.45,{f:PALE,w:.35}),line([[N(n),s*4.6],[N(n),s*6]],{w:.7,c:GUN}))),[111.5,93.4].map(n=>part('searchlights',ring(N(n),s*4.5,.7,{f:'#f8f4dc',w:.4})))])]},{...whole('Smoke pipes and top of the deckhouse','deckhouse',25.7,lower,smoke,4.6),bare:true,dx:32,more:()=>[twin(123,-1)(),part('second',ring(N(86.5),0,1.2,{f:PALE,w:.4}))]}],
  [{...whole('Flight deck','flight',22.6,flight,[...atFunnel.map(r=>[...r.slice(0,3),r[3]+FUNNEL,r[4]+FUNNEL,r[5]]),...atIsland.map(r=>[...r.slice(0,3),r[3]+ISLAND,r[4]+ISLAND,r[5]])],16.5),more:()=>[part('elevator',box(N(121.9),-5.5,N(114.4),5.5,'#cfc7ad',{w:.7}),area(tee,'#cfc7ad',{w:.7}),words(N(118.1),0,'After lift',{s:14}),words(N(71),0,'Forward lift',{s:14})),twin(132.1,-1,-11.7)(),twin(56,1,-11.9)()]}],
  [{...whole('Main deck','upperDeck',19.83,gallery,rooms.p08,17.6)}],[inHull('Upper half deck',17.35,'p09',{to:N(-5.6),more:inHall('Hangar, upper part')})],[inHull('Middle half deck',14.81,'p10',{to:N(-2.2),more:inHall('Hangar')})],[inHull('Second deck and hangar deck',11.87,'p11',{to:N(-.4),more:inHall('Hangar deck')})],[inHull('Third deck',9.75,'p12',{to:N(.1)})],[inHull('First platform',7.27,'p14',{from:N(207),to:N(1)})],[inHull('Second platform',3.95,'p15',{from:N(204),to:N(.1)})],[inHull('Hold',1,'p16',{from:N(200),to:N(.1)})]]

/* ---- the last sheet: aircraft, guns, the electric drive, propeller and rudder, each at its own scale ---- */
ship.details=({ship:s})=>{
  const big=(k,x,y,...inner)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${k})">${inner.flat(9).join('')}</g>`
  return sheet([0,30,2500,1760],s.name,[
    ['buffalo','dauntless','devastator'].map((k,i)=>[big(5,520+i*800,300,[line([[-11.5,0],[3,0]],{w:.2}),part('plane',planeSide(k,0,0,1,.18)),man(2.2,0),i?'':ruler(-8,-.5,5,1,.12,1.6)]),big(3.6,420+i*800,720,[part('plane',planeAbove(k,0,0,90,false,.2))])]),
    big(6.5,440,1240,[part('battery',gunSide(0,0,1,s.gunTypes.eight,s.turrets.eight)),man(4.6,0),ruler(-2.4,-.4,5,1,.16,2)]),
    big(9,1300,1240,[part('second',box(-1.15,0,1.15,.18,DIM,{w:.2}),area([[-.75,.18],[.75,.18],[.42,1.15],[-.42,1.15]],PALE,{w:.2}),area([[-1.35,1.05],[.35,1.15],[.75,1.45],[.75,1.85],[-1.35,1.75]],'#a9b4bc',{w:.22}),bar([.7,1.62],[3.1,1.9],.22,GUN,{w:.2}),bar([-1.1,2.02],[1.1,2.18],.17,PALE,{w:.15}),ring(-.45,1.3,.42,{f:PALE,w:.2}),ring(-.45,1.3,.28,{f:'#c9a24b',w:.15}),box(-1.9,1.2,-1.35,1.65,GUN,{w:.2})),man(-2.4,0),ruler(-1.4,-.35,3,1,.12,1.6)]),
    big(12,1800,1240,[part('light',area([[-.55,0],[.55,0],[.16,.95],[-.16,.95]],DIM,{w:.15}),box(-.75,1.05,.2,1.3,PALE,{w:.15}),bar([.2,1.18],[1.35,1.36],.16,GUN,{w:.14}),bar([-.6,1.02],[-.85,.75],.07,GUN,{w:.1}),box(-.35,1.3,.05,1.5,'#c9a24b',{w:.12})),man(-1.4,0)]),
    big(2.4,2190,1240,[part('rudder',area(s.rudders[0].side.map(([a,b])=>[a-10,b]),DIM,{w:.3}),line([[.6,7],[.6,9]],{w:4,c:BOOT})),part('propeller',screw(9.6,2.4,2.25,3)),man(-8,0)]),
    `<g transform="translate(120 1600)">${big(1.18,0,0,electricDrive(rooms.p16,s.screws))}</g>`])
}
export const {draw,hull,kit}=steelDraw(ship)
