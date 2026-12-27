// Ships of the register that belong to no journey and no battle: finds in graves and harbours, named ships of the ancient
// world and later replicas. data/ships.txt has their texts under `= find:<name>`. size is length and beam in metres.
// kind longship: pairs of oars, step between them in metres, shields on each side, tall for the height of the side,
// head of the stem (dragon, spiral), carved stems. kind ancient: a class of src/oaredShip.js and what differs from it.
const long=(size,look)=>({size,look:{kind:'longship',...look}}),old=(size,look)=>({size,look:{kind:'ancient',...look}})
const plain={shields:0,pairs:0}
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
  olympias:old([36.8,5.5],{of:'trireme',colours:'greek',mast:14.5,men:{n:0}})
}
