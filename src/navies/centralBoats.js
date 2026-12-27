// Destroyers and torpedo boats of ./central.js. One short list gives both the class and what stands on its decks: central.js enrols the class, ./centralPlans.js adds the deck plan for the model on its stand.
// Lengths, beams, guns, tubes and funnels follow published sources (data/navies/central-classes.txt); houses, heights and small things are set by hand after photographs.
import {trim} from '../steelClasses2.js'

// A house with a rounded front: from, to, half breadth
const nose=(a,b,w,end=w)=>[[a,w*.3],[a+.003,w*.66],[a+.008,w*.92],[a+.013,w],[b-.004,w],[b,end]],round=v=>Math.round(v*100)/100
/** deck: height at the bow, at the break or midships, behind it, at the stern. step: place of the break, none for a flush deck. bridge [from, to, half breadth, storeys]. funnels [place, length, breadth, top].
 *  banks [place, off the middle, bearing, tubes]. guns [place, floor or 0 for the deck, bearing, type]. masts [place, top]. boats [place, off the middle]. houses [top above the deck, from, to, half breadth].
 *  more: fields of the class, plan: fields of the deck plan. late: a ship built after 1918, with range-finders, light guns and capped funnels. */
export function flotilla({L,B,deck:[bow,fore,aft,stern],step,bridge:[a,b,w,storeys=2],funnels,banks=[],guns,masts,boats=[],houses=[],late,paint,plan,more}){
  const flat=step||0,sheer=step?[[0,bow],[step*.42,round((bow+fore*2)/3)],[step,fore]]:[[0,bow],[.12,round((bow+fore*2)/3)],[.3,fore],[.62,aft],[1,stern]],back=step?[[step,aft],[.62,round(aft-.1)],[1,stern]]:[]
  const c=trim({small:1,L,B,paint,deck:step?[[0,fore],[step,aft]]:[[0,fore]],guns:[],funnels,masts:masts.map(([f,y])=>[f,y,'p',0]),houses:[[a,b,w*2,fore,2.3],...houses.map(([h,p,q,v])=>[p,q,v*2,aft,h])],bridge:[(a+b)/2-.004,fore+2.3,1],boats:boats.length?[Math.min(...boats.map(p=>p[0]))-.02,Math.max(...boats.map(p=>p[0]))+.02,aft+.9]:undefined,tubes:banks.map(p=>p[0])},sheer,back,guns,more)
  const y=round(fore+2.35),high=late?2.25:1.9,top=round(y+(storeys-1)*high),room=aft+(late?1.9:1),last=masts[1],lift=k=>funnels[k]?.[3]
  const under=funnels.map(([f,l,v])=>[f-(l/2+1.6)/L,f+(l/2+1.6)/L,v/2+.55]).reduce((list,h)=>{const p=list.at(-1);if(p&&h[0]-p[1]<1.4/L)p[1]=h[1];else list.push(h);return list},[])
  const decks={rake:late?1.6:.5,back:late?-1.2:1,entry:.45,stern:.5,deckColour:late?undefined:[.1,.105,.106],...step&&late&&{breaker:[.085,.1]},scuttles:[[.04,(step||.3)-.02,2.4,.62,.13],[.05,(step||.3)-.02,2.4,.34,.13],[.68,.94,2.7,.55,.13]],
    houses:[[0,y,nose(a,b,w),{round:3}],...Array.from({length:storeys-1},(_,i)=>[round(y+i*high),round(y+(i+1)*high),nose(a+.006*(i+1),b-.012*(i+1),w*(.78-.1*i),w*.5),i===storeys-2?{round:3,glass:[round(y+i*high+1),.44,.42]}:{}]),...under.map(h=>[0,room,h]),...houses.map(([h,p,q,v])=>[0,round(aft+h),[p,q,v]])],
    slabs:[[y+.05,[[a-.004,w*.7],[a+.002,w*1.45],[b-.012,w*1.45],[b-.002,w*.9]],{wall:1.05,...!late&&{cloth:1},posts:[[b-.018,w*1.25]],foot:round(step&&b>step?aft:fore)}],...late?[[round(top+.05),nose(a+.004*storeys,b-.01*storeys,w*.72,w*.5),{wall:.95,round:3}]]:[]],
    funnels:funnels.map(([f,l,v,h,lean=.3])=>[f,l,v,room,h,lean,late?'cap':'plain',late?.15:0]),banks:banks.map(([f,z,turn,n,floor=0])=>[f,z,floor,turn,n,late?7.4:L<65?5.4:6.2]),
    masts:[[masts[0][0],0,masts[0][1],.8,{r:late?.15:.12,yards:[[round(masts[0][1]*.68),late?3:2.4]],...late&&{tops:[[round(masts[0][1]*.62),.75]]},hoist:round(top),shrouds:[-3,1.4]}],...last?[[last[0],0,last[1],.4,{r:.1,yards:[[round(last[1]*.78),1.5]],shrouds:[-2,1.2]}]]:[]],
    boats:boats.map(([f,z,l=6])=>[f,z,aft+.95,l,'whaler']),lamps:[[b-.01,0,late?top+1:y+1,.45]],directors:[[(a+b)/2,late?.9:.4,late?round(top+.05):y+.05,'compass'],...late?[[(a+b)/2+.004,0,round(top+.05),'finder']]:[]],
    cowls:funnels.flatMap(([f,l,v])=>[[f-(l/2+1)/L,v*.42,room,1.3,.26],[f+(l/2+1)/L,v*.42,room,1.3,.26]]),boxes:[[b+.02,w*.7,0,1.2,.6,.8],[.93,.8,0,1,.6,.6],...banks.map(([f,z])=>[f+.045,Math.min(B*.3,z||1.9),0,1.1,.6,.7])],
    men:[[a+.008,w*.7,y+.05,20,'glasses'],[b-.02,w*1.1,y+.05,80],[a+.02,0,top,0,'glasses'],[.9,.7,0,160]],
    wires:last?[[[masts[0][0]+.005,masts[0][1]-1.4],[last[0],last[1]-.6],.8],[[masts[0][0],masts[0][1]-1.4],[.02,0],0]]:[[[masts[0][0]+.005,masts[0][1]-1.4],[.985,0],.4],[[masts[0][0],masts[0][1]-1.4],[.02,0],0]],...plan}
  return [c,decks]
}
const german={grey:[.165,.175,.178],hull:[.15,.16,.163]},black={grey:[.05,.052,.055],hull:[.028,.03,.032]},austrian={grey:[.12,.135,.115],hull:[.105,.12,.1]},turk={grey:[.15,.155,.15],hull:[.12,.125,.12]}
const both=(list,type)=>list.map(p=>[p[0],p[1]||0,p[2],type]),even=(from,to,n,l,w,h)=>Array.from({length:n},(_,i)=>[from+(to-from)*i/(n-1),l,w,h])

/** Name: [class, deck plan] */
export const boats={
  // Germany. The older boats have a rounded turtle deck before the bridge and a tube in the gap behind it.
  s90:flotilla({L:63,B:7,deck:[3.4,3.6,1.9,1.8],step:.2,bridge:[.215,.272,1.5,1],funnels:[[.35,2.4,1.8,7.4],[.52,2.4,1.8,7.4]],banks:[[.292,0,8,1],[.605,0,0,1],[.72,0,176,1]],guns:both([[.2,0,0],[.66,0,180],[.87,0,180]],'q3'),masts:[[.285,14],[.68,13]],boats:[[.42,2.3,5]],houses:[[1.2,.44,.475,1.2]],paint:black,more:{german:1}}),
  s138:flotilla({L:70.7,B:7.8,deck:[4.2,4,2.1,1.9],step:.2,bridge:[.212,.27,1.6,1],funnels:[[.345,2.6,1.9,8.4],[.53,2.6,1.9,8.4]],banks:[[.29,0,8,1],[.62,0,0,1],[.745,0,176,1]],guns:both([[.17,0,0],[.44,3.6,0],[.68,0,180],[.875,0,180]],'q3'),masts:[[.285,17],[.7,15]],boats:[[.42,2.6]],houses:[[1.4,.425,.47,1.3],[1.3,.655,.7,1.1]],paint:black,more:{german:1}}),
  b97:flotilla({L:98,B:9.35,deck:[5.8,5,2.7,2.5],step:.225,bridge:[.158,.218,2.1],funnels:[[.292,3,2.1,11],[.4,3,2.1,11],[.508,3,2.1,11]],banks:[[.245,3,0,1],[.592,0,4,2],[.74,0,176,2]],guns:both([[.115,0,0],[.35,4.9,0],[.68,4.9,180],[.88,0,180]],'q4'),masts:[[.24,24],[.72,18]],boats:[[.45,3.1,6.6]],houses:[[2.1,.33,.365,1.5],[2.1,.655,.705,1.6]],paint:german,more:{german:1}}),
  g101:flotilla({L:95.3,B:9.47,deck:[5.6,4.9,2.6,2.4],step:.225,bridge:[.158,.22,2.1],funnels:[[.32,3.4,2.3,10.8],[.49,3.4,2.3,10.8]],banks:[[.27,0,4,2],[.6,0,176,2]],guns:both([[.115,0,0],[.4,4.8,0],[.72,4.9,180],[.88,0,180]],'q3'),masts:[[.24,23],[.76,17]],boats:[[.44,3.2,6.6]],houses:[[2.1,.385,.42,1.6],[2.2,.69,.745,1.6]],paint:german,more:{german:1}}),
  s113:flotilla({L:106,B:10.2,deck:[7,6.3,3.6,3.3],step:.27,bridge:[.185,.255,2.7,3],funnels:[[.345,4.4,2.6,12.6],[.49,4.4,2.6,12.6]],banks:[[.42,0,4,2],[.62,0,176,2]],guns:both([[.135,0,0],[.545,6.2,180],[.75,6.2,180],[.88,0,180]],'z15'),masts:[[.28,28],[.69,20]],boats:[[.385,3.6,6.6]],houses:[[2.4,.525,.575,2],[2.5,.715,.79,2.2]],paint:german,more:{german:1,clipper:1.5}}),
  v105:flotilla({L:62.6,B:6.2,deck:[4,3.6,2,1.8],step:.24,bridge:[.17,.232,1.6,1],funnels:[[.36,2.2,1.6,8],[.5,2.2,1.6,8]],banks:[[.6,0,0,1],[.74,0,180,1]],guns:both([[.13,0,0],[.87,0,180]],'q3'),masts:[[.25,17],[.7,12]],boats:[[.43,2.1,5]],houses:[[1.3,.655,.7,1.1]],paint:german,more:{german:1}}),
  a1:flotilla({L:41.6,B:4.6,deck:[2.6,2,1.5,1.4],step:.23,bridge:[.255,.325,1.05,1],funnels:[[.45,2,1.4,6.2]],banks:[[.62,0,0,1],[.78,0,180,1]],guns:both([[.17,0,0]],'q3'),masts:[[.35,11]],boats:[[.55,1.5,3.8]],houses:[[1.2,.52,.57,.9]],paint:german,more:{german:1}}),
  a26:flotilla({L:50,B:5.32,deck:[3.2,2.7,1.7,1.6],step:.25,bridge:[.262,.335,1.35,1],funnels:[[.465,2.4,1.6,7.4]],banks:[[.74,0,180,1]],guns:both([[.17,0,0],[.86,0,180]],'q3'),masts:[[.36,14]],boats:[[.55,1.8,4.4]],houses:[[1.3,.585,.65,1.1]],paint:german,more:{german:1}}),
  a56:flotilla({L:60,B:6.42,deck:[3.8,3.3,2,1.8],step:.25,bridge:[.255,.325,1.6],funnels:[[.45,2.8,1.9,8.4]],banks:[[.7,0,180,1]],guns:both([[.17,0,0],[.86,0,180]],'q3'),masts:[[.35,17]],boats:[[.55,2.2,5]],houses:[[1.4,.58,.645,1.3]],paint:german,more:{german:1}}),
  // Austria-Hungary: boats after Yarrow with four funnels, and the seagoing torpedo boats of 250 tons
  huszar:flotilla({L:68.4,B:6.25,deck:[3.6,3.4,1.9,1.8],step:.19,bridge:[.172,.22,1.5,1],funnels:[[.3,1.9,1.5,7.6],[.375,1.9,1.5,7.6],[.45,1.9,1.5,7.6],[.525,1.9,1.5,7.6]],banks:[[.61,0,0,1],[.75,0,176,1]],guns:both([[.2,4.9,0],[.68,0,180],[.88,0,180]],'q3'),masts:[[.24,16],[.7,14]],boats:[[.41,2.2,5]],paint:austrian}),
  tatra:flotilla({L:84,B:7.8,deck:[5.2,4.6,2.5,2.2],step:.24,bridge:[.17,.228,1.9],funnels:[[.29,2.3,1.8,9.6],[.365,2.3,1.8,9.6],[.44,2.3,1.8,9.6],[.515,2.3,1.8,9.6]],banks:[[.6,0,4,2],[.74,0,176,2]],guns:[[.12,0,0,'q4'],[.88,0,180,'q4'],[.665,4.4,180,'q3']],masts:[[.25,23],[.7,17]],boats:[[.4,2.7]],houses:[[1.9,.645,.69,1.4]],paint:austrian}),
  tb82f:flotilla({L:58.5,B:5.8,deck:[3.5,3.2,1.8,1.7],step:.24,bridge:[.17,.232,1.5,1],funnels:[[.38,2.2,1.7,7.8],[.52,2.2,1.7,7.8]],banks:[[.62,0,4,2],[.75,0,176,2]],guns:both([[.13,0,0],[.87,0,180]],'q3'),masts:[[.26,16],[.69,13]],boats:[[.45,2,4.6]],paint:austrian}),
  // The Ottoman Empire: boats bought in Germany and France
  muavenet:flotilla({L:74.2,B:7.9,deck:[4.5,4.2,2.2,2],step:.21,bridge:[.218,.275,1.7,1],funnels:[[.345,2.8,2,8.8],[.53,2.8,2,8.8]],banks:[[.292,0,8,1],[.63,0,0,1],[.75,0,176,1]],guns:both([[.17,0,0],[.44,3.6,90],[.69,0,180],[.88,0,180]],'q3'),masts:[[.285,18],[.7,16]],boats:[[.42,2.6]],houses:[[1.4,.425,.47,1.3]],paint:turk,more:{german:1}}),
  samsun:flotilla({L:58.2,B:6.3,deck:[2.8,2.5,1.9,1.8],bridge:[.19,.24,1.3,1],funnels:[[.34,2.6,1.7,6.8],[.52,2.6,1.7,6.8]],banks:[[.62,0,4,1],[.79,0,176,1]],guns:both([[.165,3.9,0],[.44,3.2,0],[.68,0,180],[.89,0,180]],'q3'),masts:[[.27,13],[.7,11]],boats:[[.42,2.1,4.6]],paint:turk}),
  sultanhisar:flotilla({L:40.2,B:4.4,deck:[2.2,1.8,1.5,1.4],bridge:[.255,.31,1,1],funnels:[[.42,1.8,1.3,5.4],[.51,1.8,1.3,5.4]],banks:[[.7,0,176,2]],guns:both([[.36,0,0],[.6,0,180]],'q3'),masts:[[.34,10]],boats:[[.57,1.5,3.6]],paint:turk})
}
