// What the French and Italian classes share. Fields of a class: see ../steelShip.js.
import {storeys,round,withTower} from '../steelTowers.js'
export const at=(base,more)=>({...base,...more})
/** Places on a plate of the Naval Annual 1915, read in units of the plate: bow, stern, then any place, given back as a share of the length from the bow. */
export const plate=(bow,stern)=>x=>Math.round((bow-x)/(bow-stern)*1000)/1000
export const mid=(list,type)=>list.map(([f,h,d=f<.5?0:180,t=type])=>[f,0,h,d,t])
export const wings=(list,type)=>list.flatMap(([f,z,h,d=f<.5?0:180,t=type])=>[[f,z,h,d,t],[f,-z,h,d,t]])
export const sides=(list,z,h,type)=>list.flatMap(f=>[[f,z,h,90,type],[f,-z,h,-90,type]])
/** Bridge towers of storeys, or round ones with platforms. */
export const tower=(c,f,foot,top,n,l,w,more)=>withTower(c,storeys(c.L,{at:f,foot,top,n,l,w,...more}))
export const turret=(c,f,foot,top,r,decks,house,arms)=>withTower(c,round(c.L,{at:f,foot,top,r,decks,house,arms}))
/** Round platforms with a parapet on a mast or the bridge: [place, height, radius]. */
export const tops=list=>list.map(([f,y,r])=>[f,0,y,y+1.05,r,r,'open'])
/** Half breadths [place, at the deck, at the water] of a hull whose sides lean inwards, as French yards built them until about 1908. k: how much narrower the deck is amidships. */
export const tumble=(B,k)=>Array.from({length:33},(_,i)=>{
  const f=i/32,aft=power=>Math.sqrt(Math.max(0,1-Math.max(0,(f-.68)/.32)**power)),bow=power=>f<.38?1-(1-f/.38)**power:1
  return [Math.round(f*1e4)/1e4,...[B/2*(1-k)*bow(2.1)*aft(2.8),B/2*bow(1.8)*aft(2.3)].map(v=>Math.round(v*100)/100)]
})
/** The same for a slim hull with a broad flat stern. stern: its share of the beam at the deck. */
export const broad=(B,stern)=>Array.from({length:33},(_,i)=>{
  const f=i/32,k=Math.max(0,(f-.6)/.4),bow=power=>f<.44?1-(1-f/.44)**power:1
  return [Math.round(f*1e4)/1e4,...[B/2*bow(2)*(1-(1-stern)*k**2.2),B/2*bow(1.7)*(1-(1-stern*.8)*k**2)].map(v=>Math.round(v*100)/100)]
})
/** A catapult for aircraft that lies lengthwise, as a house. */
export const rail=(L,f,y,long=19)=>[f-long/2/L,f+long/2/L,1.5,y,.9]
/** A casing under every funnel. src/steelShip.js draws none for classes with a bridge tower or tops of their own. */
export const footed=c=>!c.drums||c.flight?c:{...c,houses:[...c.houses,...c.funnels.map(([f,l,w])=>[f-(l/2+1.3)/c.L,f+(l/2+1.3)/c.L,w+2.4,c.deck.findLast(([from])=>from<=f)[1],3.6])]}
