// Destroyers and escorts of the United States: hulls, guns and funnels. What stands on their decks is in ./americanPlans.js, loaded with the model on its stand.
// Mahan and Bagley class are measured on the Navy's booklets of general plans of the Dunlap (dd384bogp1937) and the Henley (dd391bogp1942), both on archive.org.
// The others follow published sizes, the related classes of src/pacificClasses.js and photographs.
import {classOf} from '../steelShip.js'
import {trim} from '../steelClasses2.js'
import '../famousCraft.js'
import {flotilla} from './centralBoats.js'
import {navy,sea} from './americanKit.js'

const at=(base,more)=>({...base,...more}),guns=list=>list.map(([f,y,dir,type='u5h'])=>[f,y,dir,type])
// Half breadths of the hull at the deck and at the water, from the deck plan of the Dunlap
const lines=[[0,.06,.04],[.03,.8,.35],[.067,1.6,.85],[.139,2.95,1.9],[.212,3.9,3],[.284,4.55,3.95],[.357,4.95,4.65],[.466,5.25,5.2],[.618,5.3,5.2],[.72,5.15,4.8],[.79,4.9,4.3],[.9,4.3,3.3],[.966,3.4,2.3],[.99,2.3,1.5],[1,1.2,.7]]
const sims=classOf('sims'),porter=classOf('porter'),butler=classOf('butler')
const mahan36=trim(sims,[[0,6.8],[.1,5.95],[.2,5.66],[.37,5.35]],[[.38,2.85],[.6,2.75],[1,3.1]],guns([[.167,0,0],[.223,7.95,0],[.665,5.1,0,'u5'],[.782,5.15,180,'u5'],[.859,0,180,'u5']]),
  {L:104,B:10.7,paint:navy,deck:[[0,5.7],[.402,2.8]],lines,funnels:[[.413,2.6,2.2,14.2],[.532,2.8,2.2,13.4]],masts:[[.37,28,'p',0]],bridge:[.33,13.1,2],tubes:[.471,.58],houses:[[.204,.372,5.8,5.3,2.6],[.306,.363,5.2,7.9,2.7],[.606,.83,4.2,2.8,2.4]]})
const bagley37=trim(mahan36,[[0,6.7],[.1,6],[.2,5.65],[.4,5.4]],[[.4,2.9],[.6,2.85],[1,3.1]],guns([[.178,0,0],[.23,8,0],[.79,5.9,180,'u5'],[.858,0,180,'u5']]),
  {funnels:[[.471,4.5,2.6,15.2]],masts:[[.392,26,'p',0]],tubes:[.57,.671],houses:[[.209,.4,5.8,5.4,2.5],[.309,.382,5.2,7.9,2.8],[.7,.83,4.2,2.8,2.3]]})
const farragut34=trim(mahan36,[[0,6.6],[.1,5.9],[.2,5.5],[.33,5.2]],[[.34,2.8],[.6,2.7],[1,2.9]],guns([[.15,0,0],[.215,7.6,0],[.52,5,0,'u5'],[.785,5,180,'u5'],[.865,0,180,'u5']]),
  {B:10.4,deck:[[0,5.4],[.345,2.8]],funnels:[[.4,2.7,2.1,14.2],[.475,2.7,2.1,13.7]],tubes:[.58,.67]})
const somers38=trim(porter,[[0,7],[.1,6.2],[.2,5.6],[.33,5.1]],[[.3,2.9],[.6,2.7],[1,2.8]],guns([[.125,0,0,'u52'],[.195,7.9,0,'u52'],[.775,5.4,180,'u52'],[.855,0,180,'u52']]),{paint:navy,funnels:[[.43,4.8,2.8,15.4]],masts:[[.34,28,'p',0]],tubes:[.5,.59,.68]})
const gleaves41=trim(sims,[[0,6.7],[.1,5.9],[.2,5.3],[.3,4.9]],[[.3,2.75],[.6,2.6],[1,2.7]],guns([[.135,0,0],[.205,7.3,0],[.765,5.2,180],[.85,0,180]]),{L:106.1,B:11,paint:navy,deck:[[0,6.6],[.385,4.2]],funnels:[[.4,3.2,2.3,14.6],[.535,3.2,2.3,13.8]],tubes:[.47,.61]})
const escort=(L,funnel,more)=>at(butler,{L,B:L<90?10.7:11.2,paint:navy,single:[[.12,5.6,0,'q3'],[.185,7.2,0,'q3'],[.865,5.2,180,'q3']],funnels:[funnel],...more})
const queenstown=[.13,.15,.17],plain={grey:queenstown,hull:[.11,.13,.15]},four=(places,l,w,h)=>places.map(f=>[f,l,w,h])
/** Name: class */
export const destroyers={mahan36,bagley37,farragut34,somers38,gleaves41,
  clemson41:at(classOf('ward18'),{paint:sea}),
  buckley43:escort(93.3,[.45,3.8,2.4,14]),edsall43:escort(93.3,[.45,2.6,2,13.4]),evarts43:escort(88.2,[.45,2.8,2,13.4],{tubes:[]})}
/** Name: [class, deck plan], the destroyers of the First World War with four funnels and a raised forecastle */
export const oldDestroyers={
  bainbridge02:flotilla({L:76.3,B:7.2,deck:[4.2,3.9,2,1.8],step:.2,bridge:[.165,.225,1.6,1],funnels:four([.31,.375,.52,.585],2,1.6,8.6),banks:[[.68,0,0,1],[.79,0,176,1]],guns:[[.18,6.2,0,'q3'],[.88,0,180,'q3'],[.36,2.3,90,'f2'],[.63,2.3,90,'f2']],masts:[[.255,18],[.74,15]],boats:[[.45,2.6,5.4]],houses:[[1.6,.43,.47,1.3]],paint:plain}),
  paulding10:flotilla({L:89.6,B:8.1,deck:[5.2,4.7,2.4,2.1],step:.24,bridge:[.17,.232,1.9],funnels:four([.315,.378,.452,.515],2.2,1.8,10),banks:[[.6,2.4,0,2],[.735,0,176,2]],guns:[[.13,0,0,'q3'],[.275,2.5,60,'q3'],[.665,4.4,180,'q3'],[.885,0,180,'q3']],masts:[[.255,24],[.72,18]],boats:[[.42,2.9,6.2]],houses:[[2,.64,.7,1.6]],paint:plain}),
  cassin13:flotilla({L:96.1,B:9.4,deck:[6,5.3,2.8,2.4],step:.25,bridge:[.178,.24,2.2],funnels:four([.325,.387,.449,.511],2.4,1.9,11.6),banks:[[.565,3.1,0,3],[.705,3,176,3]],guns:[[.135,0,0,'q4'],[.29,2.9,60,'q4'],[.88,0,180,'q4']],masts:[[.262,27],[.75,20]],boats:[[.42,3.4,7]],houses:[[2.2,.615,.665,1.8],[2.1,.77,.83,1.8]],paint:plain})
}
