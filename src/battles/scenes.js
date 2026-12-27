// Light, weather and dress of the land battles in 3D. The sun stands where it stood at the hour of each phase.
// weather: [phase, cloud, haze, mist in the valleys, rain, snowfall], each from 0 to 1, haze up to 3.
// shore is the width of a beach south of the sea, in units of the plan.
// photo: public/battles/<id>-ground.webp holds the real fields. works: the high-water line with its obstacles, and the bunkers, or a bridge from bank to bank.
// men: size of the figures where the field is so small that the usual ones would fill it. table: the part of the plan on the table of the museum.
// fires: [from, to, x, y, size] in phases and units of the plan. wind is the bearing from which it blows.
const words=[[/night to|24:00/i,24],[/^dawn/i,5],[/^morning/i,9],[/^afternoon/i,15],[/evening/i,19.5],[/night/i,23]]
/** Hour of the day in the time of a phase, such as '16 Oct 08:00', 'Night' or '18 May'. */
export function hourOf(text){
  const clock=/(\d{1,2}):(\d{2})/.exec(text)
  if(clock)return +clock[1]+clock[2]/60
  return words.find(([word])=>word.test(text))?.[1]??12
}
const months=['January','February','March','April','May','June','July','August','September','October','November','December'],rad=Math.PI/180
/** Height and bearing of the sun in degrees. hour is local sun time. */
export function sunAt(lat,day,hour){
  const tilt=-23.44*Math.cos(2*Math.PI*(day+10)/365)*rad,l=lat*rad,h=(hour-12)*15*rad
  const height=Math.asin(Math.sin(l)*Math.sin(tilt)+Math.cos(l)*Math.cos(tilt)*Math.cos(h))
  const bearing=Math.atan2(-Math.cos(tilt)*Math.sin(h),Math.sin(tilt)*Math.cos(l)-Math.cos(tilt)*Math.sin(l)*Math.cos(h))
  return [height/rad,(bearing/rad+360)%360]
}
/** Rows for the light of the scene: [phase, height and bearing of the sun, cloud, swell, haze]. */
export function skyOf({phases,start=0},{at,date},{weather,ahead=0}){
  const text=date[0],month=months.findIndex(m=>text.includes(m)),day=30.4*Math.max(0,month)+(+/\d+/.exec(text)?.[0]||15)
  let last
  return phases.map(([time],i)=>{
    const t=i+start,[height,bearing]=sunAt(at[1],day,hourOf(time)-ahead)
    last=last===undefined?bearing:last+((bearing-last)%360+540)%360-180
    const [cloud,haze]=airAt(weather,t)
    return [t,height,last,cloud,0,haze]
  })
}
/** Weather at a phase: [cloud, haze, mist, rain, snowfall]. */
export function airAt(rows,t){
  let i=rows.findIndex(r=>r[0]>t)
  const full=r=>[1,2,3,4,5].map(k=>r[k]||0)
  if(i<0)return full(rows.at(-1))
  if(i===0)return full(rows[0])
  const a=rows[i-1],b=rows[i],k=(t-a[0])/(b[0]-a[0]),u=full(a),v=full(b)
  return u.map((x,j)=>x+(v[j]-x)*k)
}

const bare='#b98863',buff='#cdbf9f',grey='#7d7f80',dull='#5b5a4c'
// What an army wears, as far as small figures show it. The coat has the colour of the army on the map.
const wear={
  shako:{foot:'shako',arms:'musket',legs:'#ddd7c7',trim:'#b8352c',epaulettes:true},british:{trim:'#e8e0c8',epaulettes:true,foot:'shako',arms:'musket',legs:'#8d8f90'},prussian:{trim:'#b8352c',foot:'shako',arms:'musket',legs:'#6f7275'},
  guard:{epaulettes:true,trim:'#b8352c',foot:'bearskin',arms:'musket',legs:'#ddd7c7'},bicorne:{foot:'bicorne',arms:'musket',legs:'#ddd7c7'},crest:{foot:'crest',arms:'musket',legs:'#ddd7c7'},
  mamluk:{foot:'turban',arms:'musket',legs:'#d8cdb4',belts:null,pack:null},
  union:{foot:'kepi',arms:'musket',legs:'#8fa3b8',belts:'#2b2622',pack:'#33302c'},rebel:{foot:'slouch',arms:'musket',legs:'#9a917c',belts:null,pack:'#b3a88e'},
  french70:{foot:'kepi',arms:'musket',legs:'#a8382e',pack:'#8a6a45'},german70:{foot:'pickel',arms:'musket',legs:'#3a3c42',pack:'#8a6a45'},
  thirty:{foot:'broad',arms:'musket',legs:buff,belts:'#7a5c3a',pack:null,pikes:true,horse:'broad'},
  // Before gunpowder. The shields have the colour of the army, or the coat where there are none. bow is what differs for the archers.
  hoplite:{foot:'corinthian',arms:'spear',shield:'round',tunic:'#ddd3bb',trim:'#b08d4a',legs:bare,boot:'#b08d4a',belts:null,pack:null,flags:false},
  persian:{foot:'tiara',arms:'spear',shield:'oval',tunic:'#b58a55',arm:'#8d5a3c',trim:'#7a3f2e',legs:'#7b5a3c',boot:'#5a3f2a',belts:null,pack:null,flags:false,bow:{tunic:'#a8714a'}},
  roman:{foot:'galea',arms:'sword',shield:'oval',tunic:'#a7a69f',trim:'#8d8c86',legs:bare,boot:'#6d4a30',belts:null,pack:null,flags:false},
  punic:{foot:'galea',arms:'sword',shield:'oval',tunic:'#ded5bf',trim:'#b8a88a',legs:bare,boot:'#6d4a30',belts:null,pack:null,flags:false},
  saxon:{foot:'nasal',arms:'spear',shield:'kite',tunic:'#85898a',trim:'#6d7172',legs:'#7b6a4c',boot:'#5a3f2a',belts:null,pack:null},
  norman:{foot:'nasal',arms:'spear',shield:'kite',tunic:'#8b8f90',trim:'#6d7172',legs:'#6f5f48',boot:'#5a3f2a',belts:null,pack:null,lance:true,bow:{foot:'hood',tunic:'#8a7350',arm:'#8a7350'}},
  knight:{foot:'bascinet',arms:'sword',arm:'#9ba0a3',trim:'#d9c27a',legs:'#92979a',boot:'#7d8285',belts:null,pack:null,lance:true,bard:true,bow:{foot:'hood',arm:'#cfc7b2',legs:'#6b5a48',boot:'#4a3626'}},
  gi:{coat:['#5f6a3c','#566138','#6a7244'],trim:'#6b6a48',foot:'helmet',arms:'short',legs:'#77765a',belts:null,pack:'#7f7b5a',skirt:false},german44:{coat:['#4d5a58','#46525a','#55605a'],trim:'#2f3834',foot:'stahlhelm',arms:'short',legs:grey,belts:null,pack:dull,skirt:false}
}
const dressed=(...names)=>names.map(n=>wear[n])
const plain=[[0,.35,.5,0]]
const american={trees:['leaf'],houses:'wood',dress:dressed('union','rebel')}
// Weather as reported where docs/battles.md names it, otherwise the usual weather of the season.
export const scenes={
  marathon:{old:true,season:'summer',trees:['leaf'],houses:'mud',wind:40,weather:[[0,.1,.9],[1,.12,1.3,.4],[3,.08,.9],[7,.1,1]],dress:dressed('hoplite','persian')},
  cannae:{old:true,season:'desert',trees:['leaf'],houses:'mud',wind:150,weather:[[0,.05,1.1,.3],[2,.05,1.2],[5,.08,1.9],[8,.1,1.6]],dress:dressed('punic','roman')},
  hastings:{old:true,season:'autumn',houses:'wood',wind:230,weather:[[0,.5,1.1,.4],[2,.45,.8],[7,.5,1.2,.4]],dress:dressed('saxon','norman')},
  agincourt:{old:true,season:'autumn',trees:['leaf','bare'],houses:'plaster',wind:230,weather:[[0,.85,1.5,.6],[2,.8,1.1,.2],[7,.85,1.3,.3]],dress:dressed('knight','knight')},
  lutzen:{season:'autumn',houses:'plaster',wind:240,weather:[[0,.9,2.4,1],[1,.8,2,.8],[3,.5,1.5,.4],[5,.8,2.4,.8],[8,.85,2.4,.8],[11,.9,1.6,.5]],fires:[[1,11,235,640,1.6],[1,11,262,700,1.8],[1.3,11,225,735,1.3],[2,9,300,665]],dress:dressed('thirty','thirty')},
  nordlingen:{season:'summer',trees:['leaf','needle'],weather:[[0,.4,.7],[3,.3,1,.35],[6,.3,.7]],dress:dressed('thirty','thirty')},
  lodi:{season:'spring',houses:'stone',men:.72,table:[320,366,830,730],works:{bridge:[476,582,517,531]},wind:220,weather:[[0,.3,.7],[3,.25,.6],[6,.3,.9],[9,.35,1.1],[11,.4,1]],dress:dressed('bicorne','crest')},
  rivoli:{season:'winter',trees:['bare','needle'],houses:'stone',snow:.75,wind:20,weather:[[0,.4,.8,.3],[3,.35,.7,.3],[6,.3,.5]],dress:dressed('bicorne','crest')},
  pyramids:{season:'desert',trees:['palm'],houses:'mud',wind:350,weather:[[0,.02,.8],[3,.02,1.2],[7,.04,1.5],[11,.03,1]],fires:[[7.5,10.5,838,350,1.4],[8,10.6,846,395,1.6],[8.3,10.6,832,300,1.2]],dress:dressed('bicorne','mamluk')},
  marengo:{season:'summer',weather:[[0,.3,.7,.4],[2,.2,.7],[8,.3,1],[10,.35,.9]],dress:dressed('bicorne','crest')},
  austerlitz:{season:'winter',trees:['bare'],ice:1,wind:120,weather:[[0,.35,1.6,1],[2,.4,1.8,1],[3,.3,1.1,.75],[4,.25,.6,.35],[6,.3,.4,.1],[9,.6,.7,.1],[10,.75,1,.2]],dress:dressed('shako','shako')},
  jena:{season:'autumn',trees:['leaf','needle'],weather:[[0,.5,1.4,.9],[1,.7,2.6,1],[2,.6,2,.85],[3,.35,1,.35],[4,.25,.6,.1],[10,.4,.8,.2]],fires:[[4,10,740,396,1.3],[4.5,10,748,404]],dress:dressed('shako','bicorne')},
  eylau:{season:'winter',trees:['bare','needle'],houses:'wood',snow:1,ice:1,wind:20,weather:[[0,.6,.9,.1],[2,.9,1.4,.1,0,.35],[3,.95,1.9,.1,0,.8],[4,1,2.6,.1,0,1],[5,.9,1.4,.1,0,.4],[6,.7,1,0,0,.1],[8,.8,1.2,0,0,.2],[10,.7,1]],fires:[[5.5,10,865,668,1.2],[6,10,945,560]],dress:dressed('shako','shako','bicorne')},
  friedland:{season:'summer',weather:[[0,.2,.7],[1,.15,1,.4],[3,.15,.7],[9,.2,1.1],[11,.2,.8]],fires:[[8.6,11,825,470,1.5],[8.8,11,850,488,1.4],[9,11,862,460,1.2],[9,10.5,885,492]],dress:dressed('shako','shako')},
  aspern:{season:'spring',weather:[[0,.3,.6],[3,.3,.9],[5,.5,2,.9],[6,.4,1.2,.3],[7,.3,.8],[11,.4,.9]],fires:[[2,10,500,402,1.4],[2.5,10,488,408],[7,10,720,440]],dress:dressed('shako','crest')},
  wagram:{season:'summer',weather:[[0,.4,1,.3],[2,.2,.9],[5,.2,1.2],[8,.35,1]],fires:[[0,8,530,608,1.2],[0,8,505,322],[2,8,345,375],[5,8,738,280,1.2]],dress:dressed('shako','crest')},
  salamanca:{season:'summer',houses:'stone',weather:[[0,.3,.6],[2,.12,.7],[6,.15,1],[9,.2,.9]],dress:dressed('british','shako')},
  borodino:{season:'summer',trees:['leaf','needle'],houses:'wood',weather:[[0,.4,2.2,1],[1,.3,1.6,.7],[3,.25,.9,.1],[7,.5,1],[9,.8,1.2],[10,.8,1]],fires:[[1,9,552,474,1.4],[1.5,8,545,470],[5,10,463,685]],dress:dressed('shako','shako')},
  vitoria:{season:'summer',houses:'stone',weather:[[0,.9,1.8,.6,.3],[1,.7,1.2,.3],[2,.3,.6],[11,.35,.7]],dress:dressed('shako','british')},
  dresden:{season:'summer',houses:'plaster',wind:300,weather:[[0,.7,1.1],[4,.8,1.2],[5,.97,1.7,.3,.7],[6,1,2.2,.5,1],[10,1,2,.4,.9],[11,.8,1.2]],dress:dressed('shako','shako')},
  leipzig:{season:'autumn',wind:250,weather:[[0,.9,2.3,.95],[1,.8,1.6,.5],[2,.55,.9,.1],[5,.7,1],[6,1,1.8,.2,.8],[6.9,.6,1.8,.7],[8,.25,.7],[9,.3,.8],[10,.3,1,.3],[11,.25,.7]],fires:[[1,5,890,385,1.2],[1,5,860,470],[3,6,402,400,1.2],[7.3,10,770,395,1.3],[7.5,10,555,295]],dress:dressed('shako','shako')},
  ligny:{season:'summer',houses:'brick',wind:240,weather:[[0,.4,.9],[5,.6,1.3],[7,.9,1.5],[8,1,1.8,.1,1],[9,.8,1.2,.1,.2],[11,.7,1.1,.4]],fires:[[2,10,565,405,1.5],[2.2,10,585,398,1.2],[3,10,552,408],[4,8,355,505]],dress:dressed('shako','prussian')},
  waterloo:{season:'summer',houses:'brick',wind:240,weather:[[-2,1,1.7,.7,.3],[0,.9,1.2,.35],[3,.75,.9,.1],[9,.6,.9],[13,.35,.9],[15,.4,.9]],fires:[[6.5,13,392,360,1.3],[11,15,705,520,1.3],[11.5,15,718,535]],dress:dressed('british','shako','prussian')},
  bullrun:{...american,season:'summer',weather:[[0,.2,1.1,.3],[3,.15,.9],[11,.25,1]]},
  shiloh:{...american,season:'spring',weather:[[0,.3,1.2,.6],[2,.2,.7],[8,.7,.9],[8.5,1,1.4,.2,.9],[9,.8,1.3,.3,.15],[11,.6,.9]]},
  antietam:{...american,season:'summer',houses:'stone',weather:[[0,.7,2,.9],[2,.4,1.2,.35],[4,.25,.7],[11,.3,.8]],fires:[[1.5,6,668,354]]},
  fredericksburg:{...american,season:'winter',trees:['bare','needle'],houses:'brick',weather:[[0,.8,2.6,1],[2,.5,1.4,.3],[3,.8,2.6,1],[4,.4,1.2,.35],[5,.25,.8],[10,.4,.9],[11,.4,.9,.2]],fires:[[1,2.6,480,290,1.3],[1,2.6,505,340,1.2],[1.1,2.4,465,250]]},
  chancellorsville:{...american,season:'spring',weather:[[0,.4,.7],[3,.2,.8,.3],[8,.25,1.1,.2],[10,.5,1],[11,.9,1.1]],fires:[[9,10.6,490,288,1.3],[9,11,420,320,1.2],[9.2,11,440,345]]},
  vicksburg:{...american,season:'summer',weather:[[0,.2,.8],[6,.3,1],[10,.25,.9]]},
  gettysburg:{...american,season:'summer',houses:'brick',weather:[[0,.75,.9,.2],[3,.7,.9],[5,.5,.8],[8,.4,.8],[10,.45,.9],[11,.55,1.2],[11.7,.95,1.3,.1,.8],[12,1,1.5,.2,1]],fires:[[10,11.4,600,690]]},
  chickamauga:{...american,season:'summer',weather:[[0,.3,.7],[1,.25,1,.3],[5,.3,1.1,.2],[6,.35,1.9,.7],[7,.25,1.2,.2],[11,.3,1.1,.2]]},
  chattanooga:{...american,season:'autumn',trees:['bare','needle'],weather:[[0,.5,1.1,.5],[1,.4,.7],[2,.8,1.6,.7,.2],[3,.95,2.2,1,.2],[4,1,2.6,1,.25],[5,.9,2,.8,.1],[6,.2,.8,.3],[7,.15,.6],[11,.3,.9]]},
  wilderness:{...american,season:'spring',weather:[[0,.2,.7],[1,.2,1,.2],[4,.25,1.5],[6,.25,1.5,.2],[9,.3,1.9],[11,.4,1.3]],fires:[[3.4,6,330,470,1.2],[3.6,7,360,520],[4.2,7,430,760],[8,10.5,560,790,1.4],[8.3,10.5,600,760,1.1],[8.6,10.5,520,800]]},
  petersburg:{...american,season:'summer',houses:'brick',weather:[[0,.2,.8],[3,.25,.9],[4,.2,1.1,.3],[6,.6,.9],[7,.5,1.2,.4],[9,.5,1.4,.5],[11,.35,1]],fires:[[3.9,5,868,280,1.5],[10.4,11,650,120,1.3],[10.4,11,560,140,1.2]]},
  gravelotte:{season:'summer',houses:'stone',weather:[[0,.2,.9,.2],[2,.2,.7],[9,.25,1],[11,.3,1,.3]],fires:[[7,10.5,616,246,1.6],[7.5,10.5,625,238,1.3],[2.5,8,658,742],[5,10,748,722]],dress:dressed('german70','french70')},
  sedan:{season:'summer',houses:'stone',weather:[[0,.7,2.6,1],[1,.5,1.9,.8],[2,.3,1.1,.3],[3,.2,.7],[10,.3,1],[11,.4,.8]],fires:[[1,10,742,756,1.7],[1.5,10,755,745,1.3],[2,10,732,768,1.2],[8,10,585,540,1.1]],dress:dressed('german70','french70')},
  dday:{season:'summer',shore:5,houses:'stone',ahead:2,wind:300,weather:[[0,.7,1],[3,.9,1.5],[6,.75,1.1],[8,.6,.8],[12,.6,.9]],fires:[[4,10,975,527,1.3]],dress:dressed('gi','gi','german44')},
  omaha:{season:'summer',shore:38,photo:true,works:{line:[[230,95],[280,141],[360,198],[440,241],[520,284],[600,322],[680,358],[760,392],[840,425],[920,451],[1000,475],[1080,494]],bunkers:[[288,160],[446,266],[520,308],[692,392],[850,452],[999,502]]},houses:'stone',ahead:2,wind:300,weather:[[0,.9,1.8,.2],[1,.88,1.6,.1],[5,.75,1.1],[8,.6,.8],[11,.6,.9]],fires:[[1,6,560,350,1.2],[1.2,5,480,300],[2,7,745,430]],dress:dressed('gi','german44')}
}
export const sceneOf=id=>({season:'summer',trees:['leaf'],houses:'plaster',wind:250,weather:plain,fires:[],dress:dressed('shako','shako','shako'),...scenes[id]})
