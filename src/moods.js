// The mood of a period: title lettering, a colour and an ornament, see moods.css. An element with data-mood shows it.
// Menus and running text stay the same in all of them.
import './paper/fonts.css'
import './moods.css'

// Themes whose mood does not follow from their place and years.
const own={E:'egypt',L:'islam',K:'eastasia',B:'byzantium',k:'medieval','é':'medieval',V:'norse','ð':'norse','þ':'norse',H:'greece','ģ':'greece',q:'greece',P:'greece',R:'rome','ŕ':'rome',m:'stone',u:'mesopotamia',
  'ā':'pacific','ţ':'pacific','ħ':'pacific',l:'americas',b:'empire',W:'baroque',c:'baroque','ó':'renaissance','ž':'belle','ă':'belle','ŏ':'space','ř':'space'}
// What a theme wears while it shows more years than one period has.
const home={6:'norse',g:'medieval',d:'medieval',f:'medieval','è':'renaissance','ã':'medieval','ú':'medieval','ê':'byzantium',p:'baroque','î':'baroque',r:'baroque',J:'india',j:'eastasia',o:'eastasia',w:'eastasia',C:'eastasia',y:'india',4:'islam',S:'mesopotamia',F:'africa'}
const long=1200

/** The mood of a year at a place in degrees. Without a place it is that of Europe. '' where no mood fits. */
export function moodAt(year,lon=10,lat=48){
  const inside=(west,south,east,north)=>lon>=west&&lon<=east&&lat>=south&&lat<=north
  if(year>=1960)return 'space'
  if(year>=1914)return 'modern'
  if(inside(-180,-60,-30,80)&&year<1500)return year>=-1500&&lat<50?'americas':year<-1500?'stone':''
  if(inside(112,-45,155,-10.5)&&year<1788)return ''
  if((lon>146&&lat<30||lon<-140&&lat<30)&&year<1850)return 'pacific'
  if(inside(97,18,146,54))return year<-2500?'stone':'eastasia'
  if(inside(66,5,97,35)||inside(97,-11,141,18))return year<-2600?'stone':year<1800?'india':'empire'
  if(inside(-20,-36,52,17)&&year<1880)return year<-1000?'stone':'africa'
  if(year<-3100)return 'stone'
  if(inside(24.5,17,36,31.7)&&year<-30)return 'egypt'
  if(inside(36,29,50,40)&&year<-330)return 'mesopotamia'
  if(year>=640&&year<1880&&(inside(34,12,66,36)||inside(44,36,66,44)||inside(-17,17,36,34)||year>=1453&&inside(26,34,45,42)))return 'islam'
  if(year>=395&&year<1453&&inside(19,34,42,43))return 'byzantium'
  if(year<-800)return 'bronze'
  if(year<-100)return inside(6,40.5,16,46)&&year>=-510?'rome':lat<46?'greece':'bronze'
  if(year<500)return lat<55?'rome':'bronze'
  if(lat>54.5&&year>=700&&year<1100)return 'norse'
  // Italy leads the Renaissance.
  if(year<(inside(6,36,19,46.5)?1400:1480))return 'medieval'
  if(year<1600)return 'renaissance'
  if(year<1789)return 'baroque'
  return year<1860?'empire':'belle'
}
/** The mood of a theme of History of the World in these years. `place` is longitude and latitude, if the theme has one. */
export function moodOf(theme,[first,last],place=[]){
  if(own[theme])return own[theme]
  if(last-first>long)return home[theme]||''
  return moodAt((first+last)/2,place[0],place[1])
}
/** Gives an element its mood, or takes it away. */
export function wear(el,mood){
  if((el.dataset.mood||'')===mood)return
  if(mood)el.dataset.mood=mood
  else delete el.dataset.mood
}
