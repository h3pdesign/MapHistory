import {islandMap,alive} from './islandMap.js'
import {language} from './i18n.js'
import {links,openLink} from './links.js'
import {course} from './vectorMap.js'

// The search for the longitude: zero meridians, observatories, clocks and their makers, time signals and ships in distress.
// scripts/longitude.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  Z:['#a8322a','Zero meridians','Nullmeridiane','M-4.7 0A4.7 4.7 0 1 1 4.7 0A4.7 4.7 0 1 1-4.7 0ZM-3.5 0A3.5 3.5 0 1 0 3.5 0A3.5 3.5 0 1 0-3.5 0ZM-.6-3.6H.6V3.6H-.6Z'],
  O:['#3f4f9a','Observatories and the sky','Sternwarten und Himmel','M-4.8 .2L2.8-4.4 4.7-1.3-3.4 2.6ZM-.6 2.3L.8 1.6 3.4 5H1.8L.2 3-1.4 5H-3Z'],
  K:['#7a5600','Clocks and their makers','Uhren und ihre Erbauer','M-4.4 .6A4.4 4.4 0 1 1 4.4 .6A4.4 4.4 0 1 1-4.4 .6ZM-3.2 .6A3.2 3.2 0 1 0 3.2 .6A3.2 3.2 0 1 0-3.2 .6ZM-.5-2H.5V.3L2.1 1.4 1.5 2.3-.5 .9ZM-1-5H1V-4.1H-1Z'],
  T:['#1f6a4c','Time signals','Zeitsignale','M-2.5-2.3A2.5 2.5 0 1 1 2.5-2.3A2.5 2.5 0 1 1-2.5-2.3ZM-.5 .7H.5V3.8H3V5H-3V3.8H-.5Z'],
  W:['#2b2f3a','Ships in distress','Schiffe in Not','M-4.8 .6L3.6-3 4.6-.4Q3.6 3 .4 3.4ZM-2.2-1.6L-3-4 -1.4-4.6-.4-2.4ZM-5 4H5V5H-5Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [-150,1491,'The same eclipse','Dieselbe Finsternis',42,37,4],
  [1492,1655,'Prizes and hopes','Preise und Hoffnungen',-30,38,1.8],
  [1656,1713,'Jupiter and the pendulum','Jupiter und das Pendel',-18,18,1.6],
  [1714,1760,'The great prize','Der große Preis',-4,48,9],
  [1761,1775,'Clock against Moon','Uhr gegen Mond',-32,32,2],
  [1776,1843,'A chronometer for every ship','Ein Chronometer für jedes Schiff',20,10,1.2],
  [1844,1883,'By telegraph','Mit dem Telegrafen',-32,46,2.6],
  [1884,2026,'One line for the world','Eine Linie für die Welt',0,40,1.8]
]
const places=[
  [['Greenwich and Paris','Greenwich und Paris'],1.2,50.2,60],[['Atlantic','Atlantik'],-32,24,1.8],[['Scilly','Scilly-Inseln'],-6.3,49.95,220],[['Caribbean','Karibik'],-68,17,8],
  [['Baltic','Ostsee'],19,57.5,12],[['South Pacific','Südpazifik'],-120,-25,2]
]
// Pages of the site at the end of a place.
export const pages={
  watch:['Harrison’s watch H4 in 3D','Harrisons Uhr H4 in 3D',"#history?inventions=1761%20Harrison's%20marine%20chronometer%20tested"],
  sextant:['Sextant in 3D','Sextant in 3D','#history?inventions=1757%20Marine%20sextant'],
  lineship:['HMS Centurion','HMS Centurion','#ships?ship=lineship'],endeavour:['Endeavour','Endeavour','#ships?ship=endeavour'],
  resolution:['Resolution','Resolution','#ships?ship=resolution'],bounty:['Bounty','Bounty','#ships?ship=bounty'],
  sirius:['HMS Sirius','HMS Sirius','#ships?ship=sirius'],'great-eastern':['Great Eastern, which laid the cable','Great Eastern, die das Kabel legte','#ships?ship=great-eastern'],
  galileo:['Galileo sees the moons of Jupiter','Galilei sieht die Jupitermonde','#history?area=ľ&event=1610%20Galileo%E2%80%99s%20Starry%20Messenger'],
  huygens:['Huygens’ pendulum clock','Huygens’ Pendeluhr','#history?area=ľ&event=1656%20Huygens%27%20pendulum%20clock'],
  cassini:['Cassini’s tables of the moons','Cassinis Tafeln der Monde','#history?area=ľ&event=1668%20Cassini%E2%80%99s%20tables%20of%20Jupiter%E2%80%99s%20moons'],
  halley:['Halley sails to the ice','Halley fährt bis ans Eis','#history?area=ľ&event=1700%20Halley%20sails%20to%20the%20ice%20to%20measure%20the%20compass']
}
// How far off a method was, in kilometres, with the event that tells of it. Seconds and degrees are turned into kilometres
// at the latitude of the place. Sources: those of the events.
export const misses=[
  [997,'Lunar eclipse','Mondfinsternis',120,'997 Two scholars time one eclipse in Kath and Baghdad','A'],
  [1664,'Dead reckoning','Gissung',390,'1664 Holmes trusts the clocks of Huygens','B'],
  [1668,'Pendulum clock','Pendeluhr',100,'1668 A Huygens clock sails to Crete through gales and battle','G'],
  [1687,'Pendulum clocks','Pendeluhren',19,'1687 Huygens’ clocks return from the Cape','G'],
  [1761,'Distance of the Moon','Monddistanz',107,'1761 Maskelyne tests lunar distances on the way to St Helena','A'],
  [1762,'H4 to Jamaica','H4 nach Jamaika',2.2,'1762 Harrison’s watch is five seconds slow in Jamaica','G'],
  [1764,'H4 to Barbados','H4 nach Barbados',18,'1764 Clock and Moon compete at Barbados','G']
]
// The zero that ships used, as shares of the tonnage, from the protocols of the conference of 1884.
export const zeros=[['Greenwich','Greenwich',72],['Paris','Paris',8],['Naples','Neapel',4],['Cadiz','Cádiz',3],['Christiania','Christiania',3],['Ferro','Ferro',3],['Pulkovo','Pulkowo',1.5],['Stockholm','Stockholm',1],['Lisbon','Lissabon',1],['Copenhagen','Kopenhagen',.5],['Rio de Janeiro','Rio de Janeiro',.5],['Others','Andere',2.5]]
// What a clock that is wrong by some seconds a day misses after six weeks: seconds in all, kilometres at the equator, where the
// Earth turns 463 metres in a second, and the prize of 1714 in pounds, for 30, 40 and 60 minutes of arc.
export const missed=rate=>{
  const seconds=rate*42,arc=seconds/4
  return {seconds,km:seconds*.4638,prize:arc<=30?20000:arc<=40?15000:arc<=60?10000:0}
}
// The zero meridians in use run from pole to pole, that of Greenwich stronger.
const lines=({sites,kinds})=>sites.filter(s=>kinds[s[0]][0]==='Z').map(s=>({site:s,
  pieces:Array.from({length:16},(_,i)=>course(Array.from({length:11},(_,j)=>[s[5],-80+i*10+j])))}))
function ground(ctx,{years,together},zero,{seen,line,hidden}){
  if(hidden.has('Z'))return
  ctx.save()
  ctx.strokeStyle=groups.Z[0]
  const full=ctx.globalAlpha
  for(const {site,pieces} of zero){
    if(!alive(site,years,together)||years&&site[3]<years[0])continue
    const main=site[3]>2026
    ctx.globalAlpha=full*(main?.95:site[1]<1?.75:.45)
    ctx.lineWidth=main?2:1.2
    ctx.setLineDash(main?[]:[7,5])
    ctx.beginPath()
    for(const piece of pieces)if(seen(piece))line(piece,main)
    ctx.stroke()
  }
  ctx.restore()
}
const map=islandMap({file:'longitude/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'longitude',prepare:lines,ground,
  pages:id=>{const [en,de,to]=pages[id];return [language==='de'?de:en,to]},note:count=>[
    `${count} places. Red lines are the zero meridians in use in the chosen years. Voyages are approximate between the ports that the sources name.`,
    `${count} Orte. Rote Linien sind die Nullmeridiane, die in den gewählten Jahren galten. Fahrten sind zwischen den Häfen, die die Quellen nennen, ungefähr.`]})
export const longitudeMap=draw=>{
  const own=map(draw)
  return {...own,
    controls(host,api){
      const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
      const amount=(n,digits=0)=>n.toLocaleString(german?'de':'en',{maximumFractionDigits:digits})
      const more=make('div','campaigns')
      for(const id of ['watch','sextant'])more.append(Object.assign(make('button','',pages[id][german]),{type:'button',onclick:()=>openLink(pages[id][2])}))
      host.append(more)
      own.controls(host,api)
      // A slider for the error of a clock.
      const label=make('div','clockError'),slider=Object.assign(make('input',''),{type:'range',min:0,max:12,step:.1,value:2.8}),said=make('output','')
      const tell=()=>{
        const rate=+slider.value,{seconds,km,prize}=missed(rate),time=`${Math.floor(Math.round(seconds)/60)}:${String(Math.round(seconds)%60).padStart(2,'0')}`
        said.textContent=german?`${amount(rate,1)} Sekunden am Tag sind nach sechs Wochen ${time} Minuten und am Äquator ${amount(km)} km. ${prize?`Preis: ${amount(prize)} Pfund.`:'Kein Preis.'}`
          :`${amount(rate,1)} seconds a day make ${time} minutes after six weeks, and ${amount(km)} km at the equator. ${prize?`Prize: £${amount(prize)}.`:'No prize.'}`
      }
      slider.oninput=tell;tell()
      slider.setAttribute('aria-label',['Error of the clock in seconds a day','Fehler der Uhr in Sekunden am Tag'][german])
      label.append(make('span','',['Your clock is wrong by','Ihre Uhr geht falsch um'][german]),slider,said)
      const row=(list,side,part,first,name,last,to)=>{
        const li=make('li',''),b=make(to?'button':'div','')
        if(to)Object.assign(b,{type:'button',onclick:()=>openLink(`${links.history}?area=ľ&event=${encodeURIComponent(to)}`)})
        b.dataset.side=side
        b.style.setProperty('--part',part.toFixed(1)+'%')
        b.append(make('span','',first),make('strong','',name),make('small','',last),make('i',''))
        li.append(b);list.append(li)
      }
      const off=make('ol','ribandList cargoList missList'),used=make('ol','ribandList cargoList zeroList')
      for(const [year,en,de,km,to,side] of misses)row(off,side,Math.log(km)/Math.log(390)*100,year,german?de:en,amount(km,1)+' km',to)
      for(const [en,de,share] of zeros)row(used,en==='Greenwich'?'B':'F',share/.72,'',german?de:en,amount(share,1)+' %')
      host.append(make('div','atlasHeading',['A clock and the prize of 1714','Eine Uhr und der Preis von 1714'][german]),label,
        make('div','atlasHeading',['How far off','Wie weit daneben'][german]),off,
        make('small','stoneNote',['Each value comes from one voyage or observation. The bars grow by powers of ten.','Jeder Wert stammt von einer Fahrt oder Beobachtung. Die Balken wachsen in Zehnerpotenzen.'][german]),
        make('div','atlasHeading',['Which zero ships used in 1884','Welche Null Schiffe 1884 nutzten'][german]),used,
        make('small','stoneNote',['Share of the tonnage, as read out at the conference in Washington.','Anteil an der Tonnage, wie auf der Konferenz in Washington vorgelesen.'][german]))
    }
  }
}
