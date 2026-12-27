// The colours of the guns in the ships register, one scale from slate over blue, green, gold and orange to red:
// for a ship under sail by her number of guns, for a steel ship by her heaviest gun, and for every single gun by its shot or calibre.
export const bands={
  sail:[[100,['100 or more','100 und mehr']],[80,['80 to 99','80 bis 99']],[60,['60 to 79','60 bis 79']],[40,['40 to 59','40 bis 59']],[20,['20 to 39','20 bis 39']],[1,['under 20','unter 20']]],
  steel:[[35,['35 cm or more','35 cm und mehr']],[28,['28 to 34 cm','28 bis 34 cm']],[20,['20 to 27 cm','20 bis 27 cm']],[14,['14 to 19 cm','14 bis 19 cm']],[7.5,['7.5 to 13 cm','7,5 bis 13 cm']],[0,['under 7.5 cm','unter 7,5 cm']]],
  shot:[[30,['30 pounds or more','30 Pfund und mehr']],[24,['24 pounds','24 Pfund']],[18,['18 pounds','18 Pfund']],[12,['12 pounds','12 Pfund']],[8,['8 or 9 pounds','8 oder 9 Pfund']],[0,['6 pounds or less','6 Pfund und weniger']]]
}
/** 6 for the heaviest band to 1 for the lightest. */
export const levelOf=(scale,value)=>6-bands[scale].findIndex(([from])=>value>=from)
/** Reads one entry of the armament, see data/ship-guns.txt: how many, scale and band. Nothing for torpedo tubes, aircraft and rams. */
export function gunBand(text){
  const [,n,size,unit,place]=/^(\d+|\?)x([\d./]+)(in|cm|mm|pdr|livre|libra)(?: (.+))?$/.exec(text)||[]
  if(!n||place==='tt')return
  const most=Math.max(...size.split('/').map(Number)),steel=['in','cm','mm'].includes(unit),value=most*(unit==='in'?2.54:unit==='mm'?.1:1)
  return {n:+n||0,scale:steel?'steel':'shot',level:levelOf(steel?'steel':'shot',value),value}
}
/** The badge of a ship: scale, band, value to sort by, and words. weapons is the list of her armament, count her number of guns in battle. */
export function gunBadge(count,weapons){
  const guns=(weapons||[]).map(text=>({...gunBand(text),text})).filter(g=>g.scale),shot=guns.filter(g=>g.scale==='shot')
  const all=count||(shot.length===guns.length&&shot.every(g=>g.n)?shot.reduce((sum,g)=>sum+g.n,0):0)
  if(all)return {scale:'sail',level:levelOf('sail',all),value:all,words:[`${all} ${all===1?'gun':'guns'}`,`${all} ${all===1?'Kanone':'Kanonen'}`]}
  const top=guns.filter(g=>g.scale==='steel').sort((a,b)=>b.value-a.value)[0]
  if(!top)return
  const cm=Math.round(top.value*10)/10
  return {scale:'steel',level:top.level,value:cm,words:[`${top.n} × ${cm} cm`,`${top.n} × ${String(cm).replace('.',',')} cm`]}
}
const countWords=[['one','einem'],['two','zwei'],['three','drei'],['four','vier'],['five','fünf'],['six','sechs'],['seven','sieben'],['eight','acht'],['nine','neun'],['ten','zehn'],['eleven','elf'],['twelve','zwölf']],turretWords=[,['single','Einzel'],['twin','Doppel'],['triple','Drillings'],['quadruple','Vierlings']]
const places={c:['in casemates in the ship’s side','in Kasematten an der Seite'],s:['on single mounts','auf Einzellafetten'],aa:['against aircraft','gegen Flugzeuge'],lower:['on the lower gun deck','im unteren Batteriedeck'],spar:['on the fourth gun deck','im vierten Batteriedeck'],middle:['on the middle gun deck','im mittleren Batteriedeck'],upper:['on the upper gun deck','im oberen Batteriedeck'],main:['on the gun deck','im Batteriedeck'],ends:['on quarterdeck and forecastle','auf Achterdeck und Back']}
/** One line of the armament, such as "8x38cm 4t2", as [number, what, where]. The format is explained in data/ship-guns.txt. */
export function gunWords(text,t,number){
  const planes=/^(~?)(\d+) (planes|mines)$/.exec(text)
  if(planes)return [(planes[1]?t('about ','etwa '):'')+planes[2],planes[3]==='mines'?t('mines','Minen'):t('aircraft','Flugzeuge'),'']
  if(text==='ram')return ['1',t('ram','Rammsporn'),t('under water at the bow','unter Wasser am Bug')]
  const [,n,size,unit,place='']=/^(\d+|\?)x([\d./]+)(in|cm|mm|pdr|livre|libra)(?: (.+))?$/.exec(text),cm=number(Math.round(size*(unit==='in'?25.4:unit==='cm'?10:1))/10)
  const what=place==='tt'?t('torpedo tube','Torpedorohr'):t('gun','Geschütz')
  const shot=(size,de)=>size.split('/').map((n,i,all)=>n+(i<all.length-1?'-':(de?'-Pfünder':'-pounder'))).join(', ').replace(/, (?=[^,]*$)/,de?' und ':' and ')
  const calibre=unit==='libra'?t(shot(size)+', Spanish weight',shot(size,1)+', spanisches Gewicht'):size.includes('/')?t(shot(size),shot(size,1)):unit==='pdr'?t(`${size}-pounder`,`${size}-Pfünder`):unit==='livre'?t(`${size}-pounder, French weight`,`${size}-Pfünder, französisches Gewicht`):unit==='in'?t(`${size}-inch ${what} (${cm} cm)`,`${what} ${cm} cm (${number(+size)} Zoll)`):t(`${unit==='mm'?size+' mm':cm+' cm'} ${what}`,`${what} ${unit==='mm'?size+' mm':cm+' cm'}`)
  const turrets=/^\d+t\d/.test(place)&&place.split('+').map(p=>{const [a,b]=p.split('t');return t(`${countWords[a-1][0]} ${turretWords[b][0]} turret${a>1?'s':''}`,`${countWords[a-1][1]} ${turretWords[b][1]}${a>1?'türmen':'turm'}`)}).join(t(' and ',' und '))
  return [n==='?'?'':n,calibre+(n==='?'?t(', number not known',', Zahl nicht bekannt'):''),turrets?t('in ','in ')+turrets:places[place]?t(...places[place]):'']
}
