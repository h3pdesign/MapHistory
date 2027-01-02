import {make,of,t} from '../../biology/parts.js'

// China and Japan side by side: the periods of both countries on one scale of time, each leading to its hall, and between them what crossed the sea.
// The scale is not even: where much is known, a century gets more room. at() gives the height of a year in pixels.
const KNOTS=[[-3300,0],[-1600,64],[-900,128],[-221,206],[-206,234],[250,330],[538,408],[618,434],[710,466],[794,500],[907,560],[960,580],[1185,690],[1279,742],[1368,800],[1573,912],[1603,942],[1644,972],[1868,1104],[1912,1142],[1949,1192],[2026,1262]]
const at=year=>{const i=Math.max(1,KNOTS.findIndex(([y])=>y>=year)),[a,p]=KNOTS[i-1],[b,q]=KNOTS[i];return p+(Math.max(a,year)-a)/(b-a)*(q-p)}
const bce=(from,to)=>[`${from}–${to} BCE`,`${from}–${to} v. Chr.`]
// from, to, hall, name, dates.
const CHINA=[
  [-3300,-1600,'bronze',['Jade cities, first kings','Jadestädte, erste Könige'],bce('3300','1600')],[-1600,-1046,'bronze',['Shang','Shang'],bce('1600','1046')],[-1046,-221,'bronze',['Zhou','Zhou'],bce('1046','256')],
  [-221,-206,'qin',['Qin','Qin'],bce('221','206')],[-206,220,'han',['Han','Han'],['206 BCE–220','206 v. Chr.–220']],[220,589,'buddha',['Divided land','Geteiltes Land'],'220–589'],[589,618,'buddha',['Sui','Sui'],'581–618'],[618,907,'tang',['Tang','Tang'],'618–907'],
  [960,1279,'song',['Song','Song'],'960–1279'],[1279,1368,'mongol',['Yuan, the Mongols','Yuan, die Mongolen'],'1271–1368'],[1368,1644,'ming',['Ming','Ming'],'1368–1644'],[1644,1912,'qing',['Qing','Qing'],'1644–1912'],[1912,1949,'chinanow',['Republic','Republik'],'1912–1949'],[1949,2026,'chinanow',['People’s Republic','Volksrepublik'],['since 1949','seit 1949']]]
const JAPAN=[
  [-3300,-900,'jomon',['Jōmon','Jōmon'],['until about 900 BCE','bis etwa 900 v. Chr.']],[-900,250,'jomon',['Yayoi','Yayoi'],['900 BCE–250','900 v. Chr.–250']],[250,538,'jomon',['Kofun','Kofun'],'250–538'],[538,710,'heian',['Asuka','Asuka'],'538–710'],[710,794,'heian',['Nara','Nara'],'710–794'],[794,1185,'heian',['Heian','Heian'],'794–1185'],
  [1185,1333,'samurai',['Kamakura','Kamakura'],'1185–1333'],[1336,1573,'tea',['Muromachi','Muromachi'],'1336–1573'],[1573,1603,'unity',['Unifiers','Reichseiniger'],'1573–1603'],[1603,1868,'edo',['Edo','Edo'],'1603–1868'],[1868,1912,'meiji',['Meiji','Meiji'],'1868–1912'],[1912,2026,'japannow',['Taishō to Reiwa','Taishō bis Reiwa'],['since 1912','seit 1912']]]
// year, which way (1 to Japan, -1 to China, 0 both), what, event on the map.
const CROSSED=[
  [-850,1,['Rice, by way of Korea','Reis, auf dem Weg über Korea'],'-300 Yoshinogari and the age of rice'],
  [57,1,['A gold seal for a king','Ein Goldsiegel für einen König'],'57 A gold seal for the king of Na'],
  [500,1,['Buddha and writing, through Korea','Buddha und Schrift, durch Korea'],'552 A Buddha statue from Baekje'],
  [710,1,['Laws, and the plan of a capital','Gesetze und der Plan einer Hauptstadt'],'710 Nara becomes the capital'],
  [894,0,['The embassies end','Die Gesandtschaften enden'],'894 No more embassies to Tang'],
  [1100,1,['Zen and powdered tea','Zen und Pulvertee'],'1191 Eisai brings Zen and tea'],
  [1281,1,['Two Mongol fleets','Zwei Flotten der Mongolen'],'1281 A typhoon destroys the second fleet'],
  [1401,-1,['Swords and copper for coins','Schwerter und Kupfer gegen Münzen'],'1401 Yoshimitsu writes to the Ming'],
  [1560,-1,['Japan’s silver','Japans Silber'],'1526 Silver at Iwami'],
  [1625,1,['The art of porcelain, from Korea','Die Kunst des Porzellans, aus Korea'],'1616 Porcelain from Arita'],
  [1800,1,['Silk and books, through Nagasaki','Seide und Bücher, über Nagasaki'],'1635 Japanese may no longer go abroad'],
  [1895,-1,['War, and later students','Krieg und später Studenten'],'1895 Treaty of Shimonoseki'],
  [1940,-1,['Invasion, millions of dead','Überfall, Millionen Tote'],'1937 Marco Polo Bridge incident']]
const link=(name,href,...inside)=>Object.assign(make('a',name,...inside),{href})
function side(name,title,rows){
  const list=make('ol','',rows.map(([from,to,hall,words,dates])=>{
    const el=make('li','',link('','#chinajapan?hall='+hall,make('strong','',of(words)),make('span','',typeof dates==='string'?dates:of(dates)))),high=at(to)-at(from)
    el.style.cssText=`top:${at(from).toFixed(0)}px;height:${(high-3).toFixed(0)}px`
    el.classList.toggle('sdThin',high<46)
    return el
  }))
  return make('section','sdSide '+name,make('h3','',title),list)
}
export function sides(){
  const sea=make('section','sdSea',make('h3','',t('Across the sea','Über das Meer')),make('ol','',CROSSED.map(([year,way,words,event])=>{
    const from=way>0?t('From China to Japan: ','Von China nach Japan: '):way<0?t('From Japan to China: ','Von Japan nach China: '):''
    const a=link(way>0?'sdOver':way<0?'sdBack':'','#history?event='+encodeURIComponent(event),of(words)),el=make('li','',a)
    a.setAttribute('aria-label',from+of(words))
    el.style.top=at(year).toFixed(0)+'px'
    return el
  })))
  return make('div','sides',side('sdChina','China',CHINA),sea,side('sdJapan',t('Japan','Japan'),JAPAN))
}
