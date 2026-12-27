import {edges,sailing} from './shipArt.js'
import {rigs} from './ships.js'

// Ships of the register that belong to no journey and no battle: finds in graves and harbours, named ships of the ancient
// world and later replicas. data/ships.txt has their texts under `= find:<name>`. size is length and beam in metres.
// kind longship: pairs of oars, step between them in metres, shields on each side, tall for the height of the side,
// head of the stem (dragon, spiral), carved stems. kind ancient: a class of src/oaredShip.js and what differs from it.
// The ships under sail use the hulls and rigs of src/ships.js; form is what differs from the measures of byBuild.
const long=(size,look)=>({size,look:{kind:'longship',...look}}),old=(size,look)=>({size,look:{kind:'ancient',...look}})
const plain={shields:0,pairs:0}
const {flags,carrack,galleon,full,twoMasts}=rigs,under=(size,ship,form)=>({size,look:ship.look,form})
const coaster=(colour,bands,mast)=>sailing({build:'round',hull:{colour,bands},sprit:null,masts:[{x:100,square:1,belly:13,pole:12,...mast}]})
// Square-rigged ships of the 19th and 20th centuries: masts from stern to bow, the last of a bark carries a gaff sail.
const clipper=(colour,bands,xs,{bark,n=5,wide=40,top=0,tint='#efe6cf',wood,hull={},...rest}={})=>sailing({build:'bark',hull:{edge:[[22,111],[62,117],[118,119],[176,108]],curve:true,colour,bands,...hull},sprit:[202,92],jibs:4,colour:tint,...rest,
  masts:xs.map((x,i)=>i===0&&bark?{x,top:top+20,wide:wide*.72,gaff:true,topsail:true,wood}:{x,top:top+(i===0?12:i===xs.length-1?7:0),wide:wide*(i===0?.86:i===xs.length-1?.96:1),gaff:i===0,square:n,clear:i===0?20:9,wood})})
const sharp={entry:.52,full:1.75,transom:.5,home:.04,beak:0}
export const finds={
  nydam:long([23.5,3.5],{pairs:15,step:1.1,tall:.32,sail:null,colour:'#8a6034'}),
  oseberg:long([21.5,5],{pairs:15,step:.96,tall:.4,head:'spiral',carved:true,colour:'#5f4026'}),
  gokstad:long([23,5],{pairs:16,step:.98,tall:.44,shields:32,paints:['#d9ae3c','#23211f'],colour:'#6d4827'}),
  ladby:long([21.5,2.9],{pairs:16,step:.94,tall:.27,shields:16,head:'dragon',curls:true,wide:.72,colour:'#7a5230'}),
  hedeby1:long([30.9,2.7],{pairs:30,step:.85,tall:.2,wide:.62,colour:'#805731',stripes:'#8f3a2a'}),
  roskilde6:long([36,3.7],{pairs:39,step:.79,tall:.2,wide:.68,shields:39,colour:'#75502c',stripes:'#a8332a'}),
  skuldelev1:long([16,4.8],{...plain,tall:.52,wide:.92,cargo:true,colour:'#a07645'}),
  skuldelev2:long([29.3,3.8],{pairs:30,step:.75,tall:.25,wide:.72,shields:30,colour:'#6f4a29',stripes:'#c08a2c'}),
  skuldelev3:long([14,3.3],{...plain,pairs:3,step:4,tall:.5,wide:.86,cargo:true,colour:'#80582f',carved:true}),
  skuldelev5:long([17.3,2.5],{pairs:13,step:.93,tall:.29,wide:.74,shields:13,colour:'#8a6236'}),
  skuldelev6:long([11.2,2.2],{pairs:7,step:.95,tall:.42,wide:.7,colour:'#a07a48'}),
  hedeby3:long([22,6.2],{...plain,tall:.46,wide:.96,cargo:true,colour:'#74502d'}),
  samaina:old([27.4,2.8],{of:'liburnian',L:25,B:2.8,out:1.95,wide:1.35,boar:true,shields:undefined,colours:'ionian',mast:11,mastAt:.05,levels:[{n:12,from:-.3,to:.27,y:.75,z:1.45,long:3.7,inside:.27},{n:13,from:-.32,to:.29,y:1.65,z:1.95,long:4,inside:.27}],men:{n:10}}),
  salaminia:old([36.8,5.5],{of:'trireme',colours:'ionian',mast:14}),
  paralos:old([36.8,5.5],{of:'trireme',colours:'greek',mast:14}),
  marsala:old([30,4.8],{of:'liburnian',L:27.5,B:4,wide:1.9,out:2.35,colours:'punic',levels:[{n:17,from:-.3,to:.28,y:1.55,z:2.35,long:4.6,inside:.27}],mast:12,mastAt:.05}),
  praeneste:old([38,6],{of:'quinquereme',L:35.5,B:4.9,out:3.1,wide:2.7,ram:1.2,crocodile:true,colours:'antony',towers:[[.3,3,3.2]],levels:[{n:24,from:-.32,to:.3,y:1.6,z:3.1,long:5.4,inside:.27},{n:24,from:-.33,to:.29,y:2.4,z:3.1,long:5.9,inside:.27}],mast:undefined,men:{n:30,shield:'long'}}),
  trajanscolumn:old([31,4.6],{of:'liburnian',colours:'roman',cabin:true,mast:12,mastAt:.08}),
  athenonix:old([36,5.3],{of:'trireme',colours:'roman',shields:'long',open:0,mast:13.5,men:{n:30,shield:'long'}}),
  olympias:old([36.8,5.5],{of:'trireme',colours:'greek',mast:14.5,men:{n:0}}),
  khufu:{size:[43.4,5.9],look:{kind:'barge'}},
  uluburun:under([15,5],coaster('#8a5a30',[[3,4,'#5f3a1e']],{top:34,wide:84,pole:8}),{transom:0,sideRudder:true,ancient:true}),
  kyrenia:under([14,4.2],coaster('#8f6033',[[3,4,'#3a2a1e'],[9,2,'#c79a4a']],{x:112,top:26,wide:80,pole:10}),{transom:0,sideRudder:true,ancient:true}),
  mora:long([34,5],{pairs:30,step:.8,tall:.3,wide:.78,shields:30,head:'dragon',carved:true,colour:'#7a5230',stripes:'#b3382a',paints:['#b3382a','#e0b545','#2f5f8f']}),
  bremencog:under([23.3,7.6],sailing({build:'round',hull:{edge:[[20,92],[52,95],[53,109],[112,115],[174,98]],colour:'#8a6236',bands:[[3,3,'#4a3420']]},sprit:null,colour:'#e2d3ae',masts:[{x:104,top:10,wide:78,square:1,belly:13,pole:16,nest:9}],top:flags.poland}),{transom:0,entry:.36,full:2.4,vh:.66}),
  gracedieu:under([55,15.2],carrack({sign:flags.england,colour:'#6b4526',bands:[[4,3,'#b3382a'],[14,3,'#e0d2a8']],tall:-6,top:false})),
  gribshunden:under([35,12],carrack({sign:flags.denmark,colour:'#5f4027',bands:[[4,3,'#b3382a'],[13,3,'#e0b545']],tall:4})),
  greatharry:under([57.9,15.2],sailing({build:'carrack',hull:{colour:'#7b5530',bands:[[4,4,'#2f7a4a'],[10,4,'#f0ead8'],[24,3,'#2a1a10']],ports:[{down:22,n:9,size:3.6},{down:29,n:10,size:4}]},jibs:0,sprit:[198,70],flag:flags.england,top:flags.england,
    masts:[{x:30,top:46,wide:26,lateen:true},{x:56,top:26,wide:36,lateen:true},{x:98,top:-4,wide:58,square:3,nest:36,pole:12},{x:148,top:16,wide:42,square:2,nest:30,pole:10}]})),
  adler:under([62,14.5],sailing({build:'galleon',hull:{colour:'#7a4d2a',bands:[[2,5,'#b3322c'],[9,4,'#f0ead8'],[15,3,'#b3322c']],ports:[{down:18,n:11,size:3.8},{down:26,n:12,size:4}]},jibs:0,sprit:[200,82],flag:flags.poland,top:flags.poland,
    masts:[{x:30,top:42,wide:28,lateen:true},{x:54,top:26,wide:36,lateen:true},{x:96,top:0,wide:56,square:3,nest:42},{x:144,top:14,wide:44,square:2,nest:34}]})),
  duyfken:under([19.9,6],galleon({hull:edges.dutch,sign:flags.dutch,colour:'#8f6233',bands:[[2,5,'#2f5f8f'],[8,3,'#e8bf45']],ports:3})),
  mayflower:under([32.3,7.6],galleon({hull:edges.english,sign:flags.england,colour:'#8a5c30',bands:[[2,4,'#3f7a4a'],[8,3,'#d9c08a'],[13,3,'#7a2f22']],ports:4,tint:'#e4d6b2'})),
  batavia:under([45.3,10.5],galleon({hull:{...edges.indiaman,ports:[{down:12,n:8,size:3.6},{down:20,n:11,size:4}]},sign:flags.dutch,colour:'#82552b',bands:[[2,6,'#2f7a5a'],[9,3,'#e8c45a'],[14,3,'#b3322c'],[26,4,'#22180f']]})),
  gotheborg:under([40.9,11],full({hull:edges.twodecker,sign:flags.sweden,colour:'#a8733a',bands:[[2,5,'#2a4a7a'],[8,3,'#e0b545'],[24,4,'#23211f']],ports:{down:18,n:10,size:4.2},n:3,clear:16,tint:'#e9dfc2'}),{beak:1}),
  america1851:under([31,7],twoMasts({schooner:true,colour:'#1d1f22',bands:[[1,2,'#d6b04a']],sign:flags.usa}),{...sharp,entry:.6}),
  flyingcloud:under([68.6,12.4],clipper('#1b1c1f',[[1,2,'#e6ddc6']],[44,90,136],{flag:flags.usa,wide:46}),{...sharp,vh:.44,up:.98}),
  cuttysark:under([64.8,11],clipper('#1a1a1c',[[2,1.6,'#d9b04a'],[27,14,'#b5803c']],[44,90,136],{flag:flags.red,wide:46,wood:'#d9b26a'}),{...sharp,vh:.42,up:.82}),
  preussen:under([122,16.2],clipper('#1d1f22',[[5,4,'#efe9d8'],[28,14,'#8f2f26']],[36,66,96,126,154],{n:6,wide:31,top:22,wood:'#c99a52'}),{...sharp,entry:.34,vh:.38,up:.74}),
  peking:under([96,14.4],clipper('#1d1f22',[[5,4,'#efe9d8'],[28,14,'#8f2f26']],[38,74,110,146],{bark:true,n:6,wide:36,top:12,wood:'#c99a52'}),{...sharp,entry:.34,vh:.38,up:.8}),
  gorchfock:under([73.6,12],clipper('#f3f1ea',[[28,14,'#8f2f26']],[46,92,138],{bark:true,n:5,wide:42,top:4,wood:'#d6a552'}),{...sharp,entry:.4,vh:.38,up:.64}),
  bluenose:under([43.6,8.2],twoMasts({schooner:true,colour:'#191b1e',bands:[[1.5,1.6,'#e8c04a'],[21,16,'#8f2f26']],sign:flags.red}),{...sharp,entry:.55})
}
