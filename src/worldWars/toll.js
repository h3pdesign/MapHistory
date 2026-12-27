import {language} from '../i18n.js'
import {make,of,t} from '../biology/parts.js'
import {sources,toll} from '../worldWarsData.js'

// The dead of both wars: a point for each million, then countries and groups of victims with the lowest and the highest of the estimates used, in thousands.
const ww1=['https://encyclopedia.1914-1918-online.net/article/war-losses/',['A. Prost, War Losses, 1914-1918-online','A. Prost, War Losses, 1914-1918-online']],ww2=[sources[1][1],sources[1][0]],victims=[sources[2][1],sources[2][0]]
export const tables=[
  {war:1,name:['Soldiers, First World War','Soldaten, Erster Weltkrieg'],source:ww1,note:['The lowest and highest of four counts by historians. No office anywhere registered the civilian dead. The Ottoman Empire lost most of all: two million and more, with the murdered Armenians.','Die niedrigste und höchste von vier Zählungen durch Historiker. Die zivilen Toten hat nirgends eine Behörde erfasst. Die meisten hatte das Osmanische Reich: zwei Millionen und mehr, mit den ermordeten Armeniern.'],rows:[
    [['German Empire','Deutsches Reich'],2037,2037],[['Russian Empire','Russisches Reich'],1800,1998],[['France and colonies','Frankreich und Kolonien'],1398,1405],[['Austria-Hungary','Österreich-Ungarn'],1100,1514],[['British Empire','Britisches Reich'],913,959],[['Ottoman Empire','Osmanisches Reich'],325,804],[['Italy','Italien'],460,600],[['Serbia and Montenegro','Serbien und Montenegro'],250,278],[['Romania','Rumänien'],250,251],[['United States','Vereinigte Staaten'],88,117]]},
  {war:2,name:['All dead, Second World War','Alle Toten, Zweiter Weltkrieg'],source:ww2,note:['Soldiers and civilians, with the murdered Jews of each country. Russia today counts 26.6 million dead of the Soviet Union.','Soldaten und Zivilisten, mit den ermordeten Juden jedes Landes. Russland zählt heute 26,6 Millionen Tote der Sowjetunion.'],rows:[
    [['Soviet Union','Sowjetunion'],24000,26600],[['China','China'],20000,20000],[['Germany','Deutschland'],6600,8800],[['Poland','Polen'],5600,5600],[['Dutch East Indies','Niederländisch-Indien'],3000,4000],[['Japan','Japan'],2600,3100],[['India','Indien'],1500,2500],[['French Indochina','Französisch-Indochina'],1000,1500],[['Yugoslavia','Jugoslawien'],1000,1000],[['Philippines','Philippinen'],500,1000],[['France','Frankreich'],568,568],[['Greece','Griechenland'],300,800],[['Italy','Italien'],457,457],[['United Kingdom','Vereinigtes Königreich'],451,451],[['United States','Vereinigte Staaten'],419,419]]},
  {war:2,name:['Murdered by the Nazis and their helpers','Von den Nationalsozialisten und ihren Helfern ermordet'],source:victims,note:['They are part of the numbers beside. Jehovah’s Witnesses, homosexual men, political opponents and people called “asocial” were also persecuted and killed.','Sie sind in den Zahlen daneben enthalten. Verfolgt und getötet wurden auch Zeugen Jehovas, homosexuelle Männer, politische Gegner und als „asozial“ Bezeichnete.'],rows:[
    [['Jews','Juden'],6000,6000],[['Soviet prisoners of war','Sowjetische Kriegsgefangene'],3300,3300],[['Poles who were not Jews','Nichtjüdische Polen'],1800,1800],[['Serbs, by the Ustasha','Serben, durch die Ustascha'],310,310],[['Sinti and Roma','Sinti und Roma'],250,500],[['Patients and disabled people','Kranke und Menschen mit Behinderungen'],250,300]]}
]
const words=n=>n<1000?(n*1000).toLocaleString(language==='de'?'de':'en-GB'):(n/1000).toLocaleString(language==='de'?'de':'en-GB',{maximumFractionDigits:1})
export const range=(a,b)=>{const big=a>=1000&&b>=1000,one=v=>big?words(v):(v*1000).toLocaleString(language==='de'?'de':'en-GB');return (words(a)===words(b)?one(a):one(a)+'–'+one(b))+(big?t(' million',' Mio.'):'')}
export function tollBox(){
  const war=['ww1','ww2'],dots=toll.map(({soldiers,civilians},i)=>{
    const group=(count,name,...what)=>{
      const points=make('div','tollDots '+name,...Array.from({length:count},()=>make('i')));points.setAttribute('aria-hidden','true')
      return make('div','',points,make('p','',make('strong','',t(`${count} million`,`${count} Millionen`)),' '+t(...what)))
    }
    return make('div','war'+(i+1),make('h3','',i?t('Second World War','Zweiter Weltkrieg'):t('First World War','Erster Weltkrieg')),group(soldiers,'soldiers','soldiers','Soldaten'),group(civilians,'civilians','civilians','Zivilisten'))
  })
  const lists=tables.map(({war,name,rows,source,note})=>{
    const most=Math.max(...rows.map(r=>r[2]))
    return make('div','tollTable war'+war,make('h3','',of(name)),make('ul','',...rows.map(([who,low,high])=>{
      const bar=make('i');bar.style.setProperty('--low',low/most*100+'%');bar.style.setProperty('--high',high/most*100+'%')
      return make('li','',make('span','',of(who)),make('b','',range(low,high)),bar)
    })),make('p','',of(note)),make('p','tollSource',Object.assign(make('a','',of(source[1])),{href:source[0],target:'_blank',rel:'noopener'})))
  })
  return make('div','warToll',make('div','tollWars',...dots),make('div','tollTables',...lists))
}
