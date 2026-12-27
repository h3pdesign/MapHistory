import {islandMap} from './islandMap.js'
import {language} from './i18n.js'
import {links,openLink} from './links.js'

// World trade: ports and markets, canals and straits, places where goods came from, memorials of the slave trade and ships
// found with their cargo. scripts/trade.py builds the data. A drawing lies within 5 units around the middle.
export const groups={
  P:['#1f5f6b','Ports and markets','Häfen und Märkte','M-.8-1.9A1.9 1.9 0 1 1 .8-1.9V2.9Q2.8 2.5 3.4 .9L2.3 1.2 4.2-.9 5 1.7 4.3 1.3Q3.2 4.6 0 4.9Q-3.2 4.6-4.3 1.3L-5 1.7-4.2-.9-2.3 1.2-3.4 .9Q-2.8 2.5-.8 2.9ZM0-4.2A.7 .7 0 1 0 .1-2.8A.7 .7 0 0 0 0-4.2Z'],
  C:['#2a5caa','Canals and straits','Kanäle und Meerengen','M-4.8-4.4H-1.6Q-.2-1.4-1.6 0T-1.6 4.4H-4.8ZM4.8-4.4H1.6Q3-1.4 1.6 0T1.6 4.4H4.8Z'],
  G:['#8a5a00','Where goods came from','Woher Waren kamen','M-3.4-1.4Q-4.8 1-4.4 3.2Q-4 4.8 0 4.8T4.4 3.2Q4.8 1 3.4-1.4Q2.2-2.8 1.4-3.2H-1.4Q-2.2-2.8-3.4-1.4ZM-1.8-4.8H1.8L1.2-3.8H-1.2Z'],
  M:['#2b2230','Memory of the slave trade','Erinnerung an den Sklavenhandel','M-3.6 4.8V-1.2A3.6 3.6 0 0 1 3.6-1.2V4.8H1.9V-1.2A1.9 1.9 0 0 0-1.9-1.2V4.8Z'],
  W:['#a8322a','Ships found with their cargo','Mit Ladung gefundene Schiffe','M-4.8 .6L3.6-3 4.6-.4Q3.6 3 .4 3.4ZM-2.2-1.6L-3-4 -1.4-4.6-.4-2.4ZM-5 4H5V5H-5Z']
}
// Periods to choose: years, names, and view as longitude, latitude and zoom.
export const periods=[
  [-3000,-601,'First sea trade','Erster Seehandel',45,30,4],
  [-600,600,'Incense, silk and pepper','Weihrauch, Seide und Pfeffer',60,28,2.4],
  [601,1491,'Dhows, junks and cogs','Dauen, Dschunken und Koggen',62,28,2],
  [1492,1650,'The oceans are joined','Die Ozeane werden verbunden',-30,15,1.2],
  [1651,1807,'Companies, sugar and slavery','Kompanien, Zucker und Sklaverei',-25,15,1.6],
  [1808,1868,'Clippers and cotton','Klipper und Baumwolle',20,12,1.2],
  [1869,1945,'Steam and canals','Dampf und Kanäle',40,22,1.3],
  [1946,1989,'Tankers and the first containers','Tanker und die ersten Container',20,25,1.2],
  [1990,2026,'The world in a box','Die Welt im Container',85,18,1.1]
]
const places=[
  [['Indian Ocean','Indischer Ozean'],72,8,2.4],[['Atlantic','Atlantik'],-32,14,1.8],[['Silk Roads','Seidenstraßen'],74,38,2.8],[['Mediterranean','Mittelmeer'],18,37,7],[['North Sea and Baltic','Nord- und Ostsee'],12,55.5,12],
  [['Caribbean and Panama','Karibik und Panama'],-75,16,5],[['Gulf of Guinea','Golf von Guinea'],2,4,6],[['Red Sea and Gulf','Rotes Meer und Golf'],46,21,6],[['Malacca and China','Malakka und China'],112,14,3.6],[['Pacific','Pazifik'],190,22,1.2]
]
// What one ship carries, in tonnes and in standard containers of 20 feet: year, names, amount, and a ship of the register or an
// event. Sources: Pulak 2008, University of Southampton, Deutsches Historisches Museum, The National Archives, S&P Global, The
// Geography of Transport Systems, PortEconomics and Marine Insight, with links in docs/historical-maps.md.
export const cargo=[
  ['t',[-1320,'Uluburun','Uluburun',20,'uluburun'],[-68,'Wreck of Giens','Wrack von Giens',400,'-68 Wreck of La Madrague de Giens'],[100,'Average Roman ship','Römisches Schiff, Mittel',75,'corbita'],
    [1350,'Cog of Elbing','Kogge von Elbing',200,'bremencog'],[1639,'Fluyt Zeehaen','Fleute Zeehaen',600,'1595 The fluyt, a ship made for freight'],[1866,'Ariel, tea alone','Ariel, nur der Tee',558,'1866 The great tea race'],
    [2020,'Sea Maranhao','Sea Maranhao',400000,'2020 400,000 tonnes of ore in one ship']],
  ['TEU',[1956,'Ideal X','Ideal X',58,'ideal-x'],[1966,'Fairland','Fairland',226,'1966 The first containers reach Rotterdam'],[1972,'Largest of 1972','Größtes von 1972',2400],[2006,'Emma Mærsk','Emma Mærsk',12500,'emma-maersk'],[2023,'MSC Irina','MSC Irina',24346,'msc-irina']]
]
const map=islandMap({file:'trade/map',groups,periods,places,wide:60,mended:false,alone:true,routes:'trade',note:count=>[
  `${count} places. Colours of routes tell what was carried. Courses at sea join the ports by the usual winds and are approximate, except where a card names a ship.`,
  `${count} Orte. Die Farben der Wege zeigen, was befördert wurde. Die Kurse auf See verbinden die Häfen nach den üblichen Winden und sind ungefähr, außer wo eine Karte ein Schiff nennt.`]})
export const tradeMap=draw=>{
  const own=map(draw)
  return {...own,
    controls(host,api){
      const german=Number(language==='de'),make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text})
      const more=make('div','campaigns'),list=make('ol','ribandList cargoList')
      more.append(Object.assign(make('button','',['Merchant ships as models','Handelsschiffe als Modelle'][german]),{type:'button',onclick:()=>openLink('#ships?type=cargo')}))
      host.append(more)
      own.controls(host,api)
      for(const [unit,...rows] of cargo){
        const most=Math.log(rows.at(-1)[3])
        for(const [year,en,de,amount,to] of rows){
          const row=make('li',''),b=make(to?'button':'div','')
          if(to)Object.assign(b,{type:'button',onclick:()=>openLink(/ /.test(to)?`${links.history}?event=${encodeURIComponent(to)}`:'#ships?ship='+to)})
          b.dataset.side=unit==='t'?'G':'F'
          b.style.setProperty('--part',(Math.log(amount)/most*100).toFixed(1)+'%')
          b.append(make('span','',year<0?-year+(german?' v.':' BCE'):year),make('strong','',german?de:en),make('small','',amount.toLocaleString(german?'de':'en')+' '+unit),make('i',''))
          row.append(b);list.append(row)
        }
      }
      host.append(make('div','atlasHeading',['What one ship carries','Was ein Schiff trägt'][german]),list,
        make('small','stoneNote',['Tonnes, then standard containers (TEU). The bars grow by powers of ten, otherwise the early ships could not be seen.','Tonnen, danach Standardcontainer (TEU). Die Balken wachsen in Zehnerpotenzen, sonst wären die frühen Schiffe nicht zu sehen.'][german]))
    }
  }
}
