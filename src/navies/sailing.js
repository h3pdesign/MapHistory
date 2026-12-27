import {edges,marks} from '../shipArt.js'

// Famous sailing ships without a journey or battle in the atlas, for src/shipFinds.js, which hands over its builders.
// Texts: data/navies/sailing-ships.txt, there too the warships (`= war:`), which use the hulls of src/sailHulls.js.
export const tallShips=({flags,sharp,under,clipper,carrack,galleon,full,twoMasts,sailing})=>{
  const steel={...sharp,entry:.34,vh:.38,up:.8},tea={...sharp,vh:.42,up:.86},school={...sharp,entry:.4,vh:.38,up:.66},red=[28,14,'#8f2f26'],line=[5,4,'#efe9d8'],spar='#c99a52',white='#f3f1ea'
  const bark4=(colour,bands,flag,more)=>clipper(colour,[...bands,red],[38,74,110,146],{bark:true,n:6,wide:36,top:12,wood:spar,flag,...more})
  const bark3=(colour,flag,more)=>clipper(colour,[red],[46,92,138],{bark:true,n:5,wide:42,top:4,wood:'#d6a552',flag,...more})
  const gaff=(x,top,wide)=>({x,top,wide,gaff:true,topsail:true,wood:spar}),pilot=flags.england,ports=(down,n,size=4)=>({down,n,size})
  const polar=(colour,bands,sign,...stack)=>full({build:'bluff',colour,bands,sign,mizzen:0,funnels:stack.length?[{x:66,colour:'#22201f',h:stack[0],w:10}]:undefined})
  return {
    // Before 1700
    petervondanzig:under([51,12],carrack({sign:flags.poland,colour:'#6f4a2a',bands:[[4,3,'#2a1a10'],[14,3,'#2a1a10']],tall:2})),
    pinta:under([17,5],sailing({build:'caravel',hull:{colour:'#76482a',bands:[[4,3,'#1f140c'],[12,2.5,'#1f140c']]},top:flags.castile,jibs:0,sprit:[196,84],masts:[{x:36,top:54,wide:34,lateen:true},{x:86,top:12,wide:62,square:1,pole:18},{x:144,top:32,wide:46,square:1}]})),
    jesuslubeck:under([38.5,11.4],sailing({build:'carrack',hull:{colour:'#6f4828',bands:[[4,4,'#b3382a'],[10,4,'#e0b545'],[24,3,'#2a1a10']],ports:[ports(25,6)]},jibs:0,sprit:[198,70],flag:flags.england,top:flags.england,
      masts:[{x:26,top:52,wide:24,lateen:true},{x:48,top:36,wide:34,lateen:true},{x:94,top:4,wide:62,square:2,nest:36,belly:10},{x:146,top:24,wide:44,square:2,nest:38}]})),
    botafogo:under([44,13],sailing({build:'galleon',hull:{colour:'#6b4224',bands:[[2,4,'#c8a23c'],[9,3,'#8f2a20'],[16,3,'#2a1a10']],ports:[ports(17,10,3.6),ports(25,11,4)]},mark:marks.christ,jibs:0,sprit:[202,84],flag:flags.portugal,top:flags.portugal,
      masts:[{x:28,top:44,wide:28,lateen:true,mark:null},{x:50,top:28,wide:34,lateen:true,mark:null},{x:94,top:2,wide:58,square:2,nest:40},{x:143,top:16,wide:46,square:2,nest:36}]})),
    maryrose:under([38.5,11.4],sailing({build:'carrack',hull:{colour:'#7a5230',bands:[[3,4,'#2f7a4a'],[9,4,'#f0ead8'],[23,3,'#2a1a10']],ports:[ports(25,7)]},jibs:0,sprit:[198,70],flag:flags.england,top:flags.england,
      masts:[{x:30,top:46,wide:26,lateen:true},{x:56,top:28,wide:36,lateen:true},{x:98,top:0,wide:58,square:2,nest:30,pole:12},{x:148,top:20,wide:42,square:2,nest:28,pole:10}]})),
    greatmichael:under([73.2,14.5],sailing({build:'carrack',hull:{colour:'#6b4526',bands:[[4,4,'#2b5ba8'],[10,4,'#f0ead8'],[24,3,'#2a1a10']],ports:[ports(24,12)]},jibs:0,sprit:[198,70],flag:[['#2b5ba8','#2b5ba8','#2b5ba8'],{saltire:'#fff'}],top:[['#2b5ba8','#2b5ba8','#2b5ba8'],{saltire:'#fff'}],
      masts:[{x:30,top:46,wide:26,lateen:true},{x:56,top:26,wide:36,lateen:true},{x:98,top:-4,wide:58,square:2,nest:32,pole:12},{x:148,top:16,wide:42,square:2,nest:28,pole:10}]})),
    mars1564:under([45,14],sailing({build:'galleon',hull:{colour:'#6f4626',bands:[[2,5,'#2a4a7a'],[9,3,'#e0b545'],[15,3,'#2a4a7a']],ports:[ports(17,10,3.8),ports(26,11)]},jibs:0,sprit:[200,82],flag:flags.sweden,top:flags.sweden,
      masts:[{x:30,top:42,wide:28,lateen:true},{x:54,top:26,wide:36,lateen:true},{x:96,top:0,wide:56,square:3,nest:42},{x:144,top:14,wide:44,square:2,nest:34}]})),
    madrededeus:under([50,14],carrack({mark:marks.christ,sign:flags.portugal,colour:'#6d4122',bands:[[4,3,'#2a1a10'],[13,3,'#c8a23c'],[24,3,'#2a1a10']],tall:-2})),
    susanconstant:under([29.3,7.6],galleon({hull:edges.english,sign:pilot,colour:'#8a5c30',bands:[[2,4,'#b3382a'],[8,3,'#d9c08a'],[13,3,'#2f5f8f']],ports:4,tint:'#e4d6b2'})),
    manilagalleon:under([36.8,11.8],galleon({sign:flags.burgundy,colour:'#6d4222',bands:[[2,5,'#c8a23c'],[9,3,'#8f2a20'],[24,3,'#2a1a10']],ports:7})),
    // The round body and the narrow deck of the fluyt; the toll in the Sound was once measured on deck.
    fluyt:under([30.7,7.2],galleon({hull:edges.dutch,sign:flags.dutch,colour:'#9a6c38',bands:[[2,4,'#2f6a45'],[8,3,'#e0b545'],[25,3,'#2a1a10']],ports:0,tint:'#e6dabb'}),{entry:.18,full:3,transom:.24,home:.44}),
    heemskerck:under([30,6.8],galleon({hull:edges.dutch,sign:flags.dutch,colour:'#94632f',bands:[[2,4,'#2f6a45'],[8,3,'#e0b545'],[25,3,'#2a1a10']],ports:5,tint:'#e6dabb'}),{entry:.34}),
    // 1700 to 1850
    adventuregalley:under([38,9],full({colour:'#80552c',bands:[[1,4,'#23211f'],[8,2,'#e0b545'],[24,3,'#22180f']],ports:ports(13,12),sign:flags.navy,n:2,mizzen:1,tint:'#e6dabb'})),
    queenannesrevenge:under([31,8],full({hull:edges.twodecker,colour:'#7d5229',bands:[[2,4,'#23211f'],[24,3,'#22180f']],ports:ports(18,10,4.2),n:2,mizzen:1,sign:[['#1b1b1b','#1b1b1b']],tint:'#e2d5b2'})),
    whydah:under([33.5,8],full({colour:'#8a5c30',bands:[[1,4,'#23211f'],[23,3,'#22180f']],ports:ports(13,9),sign:[['#1b1b1b','#1b1b1b']],n:2,mizzen:1,tint:'#e6dabb'})),
    amsterdam1748:under([42.5,11],full({hull:edges.twodecker,sign:flags.dutch,colour:'#a8733a',bands:[[2,5,'#2f6a45'],[8,3,'#e0b545'],[24,4,'#23211f']],ports:[ports(11,9,3.6),ports(19,11,4.2)],n:3,clear:16,tint:'#e9dfc2'}),{beak:1}),
    fredensborg:under([30,8],full({colour:'#94632f',bands:[[1,5,'#23211f'],[8,2,'#e0b545'],[23,3,'#22180f']],ports:ports(13,6),sign:flags.denmark,n:3,clear:20})),
    boussole:under([42,8.8],full({colour:'#8f5f30',bands:[[1,5,'#23408e'],[7,3,'#e0b545'],[20,4,'#22180f']],ports:ports(13,6,4.2),sign:flags.france})),
    astrolabe1811:under([31,8.7],full({build:'bluff',colour:'#1f2022',bands:[[5,7,'#efe9d8'],[24,14,'#8a5a34']],ports:ports(8.5,7,4.4),sign:flags.tricolore,n:3,clear:20})),
    terror1813:under([31,8.2],polar('#1e1d1c',[[6,6,'#e6c25a']],flags.navy,22)),
    amistad:under([37,7],twoMasts({schooner:true,colour:'#1f2022',bands:[[1,2,'#d6c08a'],[20,14,'#5f7a5a']],sign:[['#c8202f','#f2c230','#c8202f']]}),{...sharp,entry:.5}),
    charleswmorgan:under([32.6,8.4],full({build:'bluff',colour:'#1f2022',bands:[[5,7,'#efe9d8'],[24,14,'#6e4a34']],ports:ports(8.5,9,4.4),hull:{painted:true},mizzen:0,sign:flags.usa})),
    // Clippers and the age of iron and steel
    lightning1854:under([68.9,13.4],clipper('#1b1c1f',[[1,2,'#e6ddc6'],[27,14,'#b5803c']],[44,90,136],{flag:flags.red,n:5,wide:48}),{...tea,up:.92}),
    greatrepublic:under([102.1,16.2],clipper('#1b1c1f',[[1,2,'#e6ddc6']],[38,74,110,146],{bark:true,n:5,wide:38,top:8,flag:flags.usa}),tea),
    maryceleste:under([31.4,7.8],sailing({build:'bark',hull:{colour:'#23211f',bands:[[2,2,'#e9dfc4']]},flag:flags.usa,jibs:3,masts:[{x:72,top:20,wide:52,gaff:true,topsail:true},{x:128,top:12,wide:48,square:4}]})),
    ariel1865:under([60.2,10.3],clipper('#1d2621',[[2,1.6,'#d9b04a'],[27,14,'#b5803c']],[44,90,136],{flag:flags.red,wide:46,wood:'#d9b26a'}),tea),
    taeping:under([56,9.5],clipper('#1b1d20',[[2,1.6,'#d9b04a'],[27,14,'#b5803c']],[44,90,136],{flag:flags.red,wide:46,wood:'#d9b26a'}),tea),
    thermopylae:under([64.6,11],clipper('#1d4231',[[2,1.6,'#d9b04a'],[27,14,'#b5803c']],[44,90,136],{flag:flags.red,wide:46,wood:'#f1eee4'}),tea),
    dunedin1874:under([73.5,11],clipper('#22252a',[[4,6,'#efe9d8'],red],[44,90,136],{flag:flags.red,n:5,wide:44,wood:spar,hull:{ports:ports(7,13,4.2),painted:true}}),{...sharp,vh:.4,up:.72}),
    terranova:under([57,9.6],polar('#1f2226',[[3,3,'#ece3ca']],flags.navy,30)),
    rickmerrickmers:under([79,12.2],clipper('#28593f',[[4,3,'#efe9d8'],red],[46,92,138],{bark:true,n:5,wide:42,top:2,wood:spar,flag:flags.germany}),{...school,vh:.4}),
    thomaswlawson:under([122.8,15.2],sailing({build:'bark',hull:{edge:[[22,111],[62,117],[118,119],[176,108]],curve:true,colour:'#22252a',bands:[[3,2,'#efe9d8'],red]},sprit:[198,96],jibs:4,flag:flags.usa,masts:[36,54,72,90,108,126,144].map(x=>gaff(x,34,18))}),{...steel,up:.9}),
    herzogincecilie:under([95.7,14],bark4(white,[],flags.germany),steel),
    potosi1895:under([111.6,15.1],clipper('#1d1f22',[line,red],[34,64,94,124,153],{bark:true,n:6,wide:31,top:22,wood:spar,flag:flags.germany}),{...steel,up:.74}),
    pommern1903:under([94.7,13.2],bark4('#1d1f22',[line],[['#fff','#fff','#fff'],{cross:'#1f4f95'}],{n:5}),steel),
    niobe1913:under([46.1,9.2],sailing({build:'bark',hull:{colour:white,bands:[red]},flag:flags.germany,jibs:3,sprit:[200,92],masts:[gaff(44,24,38),{x:88,top:6,wide:48,gaff:true,square:2,clear:50,wood:spar},{x:138,top:10,wide:46,square:4,wood:spar}]}),school),
    pamir:under([94.5,14],bark4('#1d1f22',[line],flags.germany),steel),
    passat:under([96,14.4],bark4('#1d1f22',[line],flags.germany),steel),
    france2:under([127,17],clipper('#8b949a',[[6,6,'#efe9d8'],red],[34,64,94,124,153],{bark:true,n:5,wide:31,top:26,wood:spar,flag:flags.tricolore,hull:{ports:ports(8,22,3.6),painted:true}}),{...steel,up:.74}),
    statsraadlehmkuhl:under([84,12.6],bark3(white,flags.norway),school),
    padua:under([95,14],bark4('#22252a',[[6,7,'#efe9d8']],flags.trade,{hull:{ports:ports(8.5,16,3.6),painted:true}}),steel),
    elcano:under([94,13],sailing({build:'bark',hull:{edge:[[22,111],[62,117],[118,119],[176,108]],curve:true,colour:white,bands:[[4,2,'#d9b04a'],red]},sprit:[202,92],jibs:4,colour:'#efe6cf',flag:[['#c8202f','#f2c230','#c8202f']],
      masts:[gaff(38,18,30),gaff(74,12,34),gaff(110,12,34),{x:147,top:14,wide:36,gaff:true,square:4,clear:30,wood:spar}]}),school),
    vespucci:under([82,15.5],full({build:'bark',hull:{...edges.twodecker,painted:true},colour:'#17181a',bands:[[5,5,'#f3f1ea'],[14,5,'#f3f1ea'],[31,14,'#8f2f26']],ports:[ports(7.5,16,3.4),ports(16.5,17,3.4)],sign:[['#1f8a4c','#fff','#c8202f'],{upright:true}],n:5,mizzen:5,clear:18,tall:-6,mast:'#d6a552',tint:'#e9dfc2',funnels:[{x:110,colour:'#e0b86a',h:30,w:10}]}),{entry:.28,full:2.3,beak:1}),
    danmark1933:under([59.8,10],clipper(white,[red],[46,92,138],{n:5,wide:42,top:4,wood:'#d6a552',flag:flags.denmark}),school),
    eagle1936:under([81,11.9],bark3(white,flags.usa),school),
    sagres:under([81,12],bark3(white,[['#1f7a4a','#c8202f'],{upright:true}],{mark:marks.christ}),school),
    gorchfock1958:under([81,12],bark3(white,flags.federal),school)
  }
}
