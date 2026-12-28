// Requests of visitors for new exhibits. Each is an issue on GitHub, opened with .github/ISSUE_TEMPLATE/request.yml. docs/requests.md tells how they are sorted.
export const repository='h3pdesign/Orbiseum'
export const issuePage=`https://github.com/${repository}/issues`
/** What can be asked for: id, the word that begins the title of the issue, German name, an example, and the museum it usually belongs to. */
export const kinds=[
  {id:'vehicle',name:['Vehicle','Fahrzeug'],example:['Bugatti Type 35','Bugatti Type 35'],museum:'ships'},
  {id:'ship',name:['Ship','Schiff'],example:['Cutty Sark','Cutty Sark'],museum:'ships'},
  {id:'aircraft',name:['Aircraft','Flugzeug'],example:['Dornier Do X','Dornier Do X'],museum:'ships'},
  {id:'city',name:['City or town','Stadt oder Ort'],example:['Bruges around 1500','Brügge um 1500'],museum:'cities'},
  {id:'castle',name:['Castle or palace','Burg oder Schloss'],example:['Bran Castle','Schloss Bran'],museum:'castles'},
  {id:'site',name:['Historic site','Historische Stätte'],example:['Göbekli Tepe','Göbekli Tepe'],museum:'sites'},
  {id:'object',name:['Object or invention','Gegenstand oder Erfindung'],example:['Antikythera mechanism','Mechanismus von Antikythera'],museum:'inventions'},
  {id:'art',name:['Work of art','Kunstwerk'],example:['Bayeux Tapestry','Teppich von Bayeux'],museum:'art'},
  {id:'person',name:['Person','Person'],example:['Ada Lovelace','Ada Lovelace']},
  {id:'battle',name:['Battle or event','Schlacht oder Ereignis'],example:['Battle of Hastings','Schlacht bei Hastings'],museum:'battlefields'},
  {id:'other',name:['Something else','Etwas anderes'],example:['Your idea','Ihre Idee']}
]
/** The way of a request. label: set on the issue when it gets there. The last step is an issue closed as completed. */
export const steps=[
  {id:'asked',name:['Requested','Gewünscht'],text:['Read and listed here. Others can join.','Gelesen und hier gelistet. Andere können sich anschließen.']},
  {id:'planned',label:'planned',name:['Planned','Geplant'],text:['Chosen for one of the next months.','Für einen der nächsten Monate ausgewählt.']},
  {id:'building',label:'building',name:['In the works','In Arbeit'],text:['Sources are checked and the exhibit is drawn, with the help of Claude.','Quellen werden geprüft und das Exponat gezeichnet, mit Hilfe von Claude.']},
  {id:'done',name:['On the site','Auf der Seite'],text:['Finished and open to visit.','Fertig und zu besichtigen.']}
]
/** The fields of the form with the most characters each may hold, so that the address stays short enough for GitHub. The names are the ids in request.yml. */
export const limits={name:100,place:120,years:60,why:1200,sources:600}

/** The address that opens the filled form on GitHub. The visitor reads it there and sends it. */
export function issueLink({kind,name,...rest}){
  const word=(kinds.find(k=>k.id===kind)||kinds.at(-1)).name[0],asked=new URLSearchParams({template:'request.yml',title:`${word}: ${name.trim()}`,kind:word,name:name.trim()})
  for(const [id,text] of Object.entries(rest))if(text?.trim())asked.set(id,text.trim())
  return issuePage+'/new?'+asked
}
const labelsOf=issue=>issue.labels.map(l=>l.name||l)
/**
 * What the page shows of the issues with the label "request". Only those with the label "listed" have been read and may appear with their names.
 * count: the people who wrote the request, also in duplicates that carry the label "same-as-NUMBER", and each thumbs-up.
 */
export function readRequests(issues){
  const all=issues.filter(i=>!i.pull_request),open=i=>i.state==='open',merged=new Map
  for(const issue of all)for(const label of labelsOf(issue)){
    const main=/^same-as-(\d+)$/.exec(label)?.[1]
    if(main)merged.set(+main,[...merged.get(+main)||[],issue])
  }
  const twin=i=>labelsOf(i).some(l=>/^same-as-\d+$/.test(l))
  const listed=all.filter(i=>labelsOf(i).includes('listed')&&!twin(i)&&(open(i)||i.state_reason==='completed')).map(issue=>{
    const same=[issue,...merged.get(issue.number)||[]],[,word,name]=/^([^:]+):\s*(.+)$/.exec(issue.title)||[]
    const kind=kinds.find(k=>k.name[0]===word)
    return {number:issue.number,kind:(kind||kinds.at(-1)).id,name:kind?name:issue.title,created:issue.created_at,status:open(issue)?(steps.findLast(s=>labelsOf(issue).includes(s.label))||steps[0]).id:'done',link:`${issuePage}/${issue.number}`,
      count:new Set(same.map(i=>i.user?.login||i.number)).size+same.reduce((sum,i)=>sum+(i.reactions?.['+1']||0),0)}
  })
  return {listed,waiting:all.filter(i=>open(i)&&!twin(i)&&!labelsOf(i).includes('listed')).length}
}
/** Reads all requests from GitHub, a hundred at a time. ask: fetch of files.js. */
export async function loadRequests(ask){
  const issues=[]
  for(let page=1;page<=10;page++){
    const answer=await ask(`https://api.github.com/repos/${repository}/issues?labels=request&state=all&per_page=100&page=${page}`)
    if(!answer.ok)throw Error('GitHub '+answer.status)
    const part=await answer.json()
    issues.push(...part)
    if(part.length<100)break
  }
  return readRequests(issues)
}
