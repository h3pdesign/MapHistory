// Reports of errors by visitors. Each is an issue on GitHub, opened with .github/ISSUE_TEMPLATE/error.yml. docs/error-reports.md tells how they are checked.
import {issuePage} from './requestData.js'

/** What can be wrong: id, the word that begins the title of the issue, German name, and an example of what to write. */
export const faults=[
  {id:'fact',name:['Fact','Angabe'],example:['The date, name or number that is wrong','Welches Datum, welcher Name oder welche Zahl falsch ist']},
  {id:'map',name:['Map','Karte'],example:['The border, place or route, and the year shown on the map','Welche Grenze, welcher Ort oder Weg, und das Jahr auf der Karte']},
  {id:'picture',name:['Picture or model','Bild oder Modell'],example:['What the picture or model shows wrongly','Was das Bild oder Modell falsch zeigt']},
  {id:'text',name:['Text or translation','Text oder Übersetzung'],example:['The words that are wrong','Welche Wörter falsch sind']},
  {id:'technical',name:['Does not work','Funktioniert nicht'],example:['What you did and what happened then','Was Sie getan haben und was dann geschah']},
  {id:'other',name:['Something else','Etwas anderes'],example:['What you noticed','Was Ihnen aufgefallen ist']}
]
/** The fields with the most characters each may hold, so that the address stays short enough for GitHub. The names are the ids in error.yml. */
export const limits={subject:120,wrong:1000,right:600,sources:500}

/** Where the visitor was: title of the tab, address on the website, and the detail page that was open, such as ship:bismarck-1940. */
export const placeText=({title='',hash='',detail=''})=>[title.slice(0,120),'https://orbiseum.com/'+hash.slice(0,200),detail.slice(0,100)].filter(Boolean).join(' · ')

/** The address that opens the filled form on GitHub. The visitor reads it there and sends it. */
export function reportLink({kind,subject,...rest}){
  const word=(faults.find(f=>f.id===kind)||faults.at(-1)).name[0],asked=new URLSearchParams({template:'error.yml',title:`${word}: ${subject.trim()}`,kind:word,subject:subject.trim()})
  for(const [id,text] of Object.entries(rest))if(text?.trim())asked.set(id,text.trim())
  return issuePage+'/new?'+asked
}
/** All reports on GitHub, open and closed. */
export const reportsPage=issuePage+'?q=label%3Aerror'
