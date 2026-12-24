import {language} from './i18n.js'
import {realmsMap} from './realmsMap.js'
import {campaignMap} from './campaignMap.js'

// The Peloponnesian War: the two alliances with the routes of the armies, see realmsMap.js, and the siege of
// Syracuse step by step. Each step is a campaign of data/campaigns/syracuse.txt with its text here:
//   [id, dates in English and German, text in English and German, chapters of Thucydides]
export const steps=[
  ['landing','winter 415/14 BCE','Winter 415/14 v. Chr.',
    'A false message lures the Syracusans to Catana. Meanwhile the Athenian fleet sails by night into the Great Harbour and lands near the Olympieum. In the battle that follows about 260 Syracusans and 50 Athenians and allies fall. Without cavalry Nicias cannot use the victory and sails back to Catana.',
    'Eine falsche Botschaft lockt die Syrakusaner nach Katane. Unterdessen fährt Athens Flotte nachts in den Großen Hafen und landet beim Olympieion. In der Schlacht fallen etwa 260 Syrakusaner und 50 Athener und Verbündete. Ohne Reiterei kann Nikias den Sieg nicht nutzen und fährt nach Katane zurück.','6.64–6.71'],
  ['winter','winter 415/14 BCE','Winter 415/14 v. Chr.',
    'Syracuse builds a wall that takes in Temenites, so that the city is harder to shut in. Forts at Megara and the Olympieum and stakes along the shore follow. The Syracusans burn the empty Athenian camp at Catana and send to Corinth and Sparta for help.',
    'Syrakus baut eine Mauer, die auch Temenites einschließt, damit die Stadt schwerer einzukreisen ist. Dazu kommen Forts in Megara und am Olympieion und Pfähle am Ufer. Die Syrakusaner verbrennen das leere Lager der Athener bei Katane und bitten Korinth und Sparta um Hilfe.','6.75, 6.88'],
  ['epipolae','spring 414 BCE','Frühjahr 414 v. Chr.',
    'The Athenians land unseen at Leon and run up to the plateau of Epipolae by way of the Euryelus. Diomilus and 600 picked Syracusans come too late from the meadow by the Anapus. He and about 300 of them fall. The Athenians build a fort at Labdalum.',
    'Die Athener landen unbemerkt bei Leon und laufen über den Euryelos auf die Hochfläche Epipolai. Diomilos kommt mit 600 Auserwählten von der Wiese am Anapos zu spät. Er und etwa 300 von ihnen fallen. Die Athener bauen ein Fort bei Labdalon.','6.96–6.97'],
  ['circle','spring 414 BCE','Frühjahr 414 v. Chr.',
    'At Syke the Athenians build a round fort, the Circle, as the centre of a wall from sea to sea. The Syracusans run a counter-wall across its line. At midday, when the guard is careless, 300 picked Athenians storm the stockade and pull the counter-wall down.',
    'Bei Syke bauen die Athener ein Rundfort als Mitte einer Mauer von Meer zu Meer. Die Syrakusaner ziehen eine Gegenmauer quer davor. Mittags, als die Wache nachlässig ist, stürmen 300 auserwählte Athener die Palisade und reißen die Gegenmauer ab.','6.98–6.100'],
  ['marsh','summer 414 BCE','Sommer 414 v. Chr.',
    'A second stockade and ditch cross the marsh. At dawn the Athenians lay doors and planks over the mud and take it, but Lamachus falls. Nicias, who is ill, saves the Circle by setting fire to timber and engines. The same day the fleet sails into the Great Harbour.',
    'Eine zweite Palisade mit Graben führt durch den Sumpf. Bei Tagesanbruch legen die Athener Türen und Bretter über den Schlamm und nehmen sie, doch Lamachos fällt. Der kranke Nikias rettet das Rundfort, indem er Holz und Maschinen anzünden lässt. Am selben Tag läuft die Flotte in den Großen Hafen ein.','6.101–6.103'],
  ['gylippus','summer 414 BCE','Sommer 414 v. Chr.',
    'The double wall to the harbour is almost finished, in the north stones lie ready. Then the Spartan Gylippus comes over the Euryelus from Himera. He takes Labdalum and leads a cross wall past the Athenian works. Syracuse can no longer be shut in. Nicias fortifies Plemmyrium and asks Athens for a second army or his recall.',
    'Die Doppelmauer zum Hafen ist fast fertig, im Norden liegen die Steine bereit. Da kommt der Spartaner Gylippos von Himera über den Euryelos. Er nimmt Labdalon und führt eine Quermauer an den Werken der Athener vorbei. Syrakus ist nicht mehr einzuschließen. Nikias befestigt Plemmyrion und bittet Athen um ein zweites Heer oder seine Ablösung.','7.1–7.15'],
  ['plemmyrium','spring and summer 413 BCE','Frühjahr und Sommer 413 v. Chr.',
    'While 80 Syracusan ships fight at the harbour mouth, Gylippus storms the three forts on Plemmyrium by land. The Athenians win at sea but lose their stores. Later the Syracusans shorten and strengthen their prows and win a sea battle in the narrow harbour.',
    'Während 80 Schiffe der Syrakusaner an der Hafeneinfahrt kämpfen, stürmt Gylippos zu Lande die drei Forts auf Plemmyrion. Die Athener siegen zur See, verlieren aber ihre Vorräte. Später kürzen und verstärken die Syrakusaner ihre Schiffsschnäbel und gewinnen eine Seeschlacht im engen Hafen.','7.22–7.24, 7.36–7.41'],
  ['night','summer 413 BCE','Sommer 413 v. Chr.',
    'Demosthenes and Eurymedon arrive with about 73 ships and nearly 5,000 hoplites. By moonlight Demosthenes climbs the Euryelus to take the cross wall. The first posts fall, then the Boeotians stand firm. In the dark Athenians fight Athenians, and many leap from the cliffs.',
    'Demosthenes und Eurymedon kommen mit etwa 73 Schiffen und fast 5000 Hopliten. Bei Mondlicht steigt Demosthenes über den Euryelos, um die Quermauer zu nehmen. Die ersten Posten fallen, dann halten die Böotier stand. Im Dunkeln kämpfen Athener gegen Athener, viele springen von den Klippen.','7.42–7.45'],
  ['harbour','27 August to September 413 BCE','27. August bis September 413 v. Chr.',
    'The army is ready to leave when the moon is eclipsed. The seers ask for a delay of thrice nine days, and Nicias agrees. The Syracusans win at sea, Eurymedon is killed, and they close the harbour mouth with ships at anchor. About 110 Athenian ships try to break through and fail.',
    'Das Heer ist zur Abfahrt bereit, als sich der Mond verfinstert. Die Seher verlangen dreimal neun Tage Aufschub, und Nikias stimmt zu. Die Syrakusaner siegen zur See, Eurymedon fällt, und sie sperren die Hafeneinfahrt mit verankerten Schiffen. Etwa 110 Schiffe Athens versuchen durchzubrechen und scheitern.','7.50–7.71'],
  ['retreat','September 413 BCE','September 413 v. Chr.',
    'About 40,000 people leave on foot, Thucydides says. The way into the hills is blocked at the Acraean cliff, so they turn to the coast by night. Demosthenes is surrounded and surrenders with 6,000 men. Nicias gives up at the river Assinarus. Both generals are put to death. At least 7,000 prisoners go to the quarries.',
    'Etwa 40.000 Menschen brechen zu Fuß auf, so Thukydides. Der Weg in die Berge ist an der Akraiischen Klippe gesperrt, darum wenden sie sich nachts zur Küste. Demosthenes wird umstellt und ergibt sich mit 6000 Mann. Nikias gibt am Fluss Assinaros auf. Beide Feldherren werden getötet. Mindestens 7000 Gefangene kommen in die Steinbrüche.','7.75–7.87']
]
// The plan of the city shows all of these at once. A step draws its own.
const drawn=['Athenian siege walls','Circle fort of the Athenians']

export function peloponnesianMap(draw){
  const war=realmsMap(draw,'peloponnesian'),siege=campaignMap(draw,'syracuse',0)
  // During the siege the routes of the whole war would hide it.
  const calm=view=>siege.chosen()?{...view,noRoutes:true}:view
  function base(ctx,view){
    siege.settle(view.years)
    const step=siege.chosen()
    war.base(ctx,calm(view))
    if(!step)return
    view.without=drawn
    siege.base(ctx,{...view,roads:null})
  }
  function places(ctx,view,boxes=[]){
    siege.places(ctx,view,boxes)
    // The plan of a city has its own names.
    if(!view.city)war.places(ctx,calm(view),boxes)
  }
  function controls(host,api){
    const german=Number(language==='de'),make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
    const list=siege.campaigns(),heading=make('div',german?'Belagerung von Syrakus':'Siege of Syracuse'),row=make('div'),story=make('div')
    heading.className='atlasHeading';row.className='campaigns';story.className='siegeStep'
    const at=()=>list.indexOf(siege.chosen())
    function go(n){
      const campaign=list[n]
      siege.pick(null)
      const span=api.setYears(...campaign.years)
      api.showRoutes()
      siege.pick({campaign,span})
      api.camera(...campaign.view)
      draw()
    }
    const buttons=list.map((campaign,n)=>{
      const b=make('button',String(n+1))
      b.title=campaign.name[german]
      b.setAttribute('aria-label',`${n+1}. ${campaign.name[german]}`)
      b.onclick=()=>go(n)
      return b
    })
    row.append(...buttons)
    siege.follow(()=>{
      const n=at()
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
      story.replaceChildren()
      if(n<0){story.append(make('p',german?'Zehn Schritte von der Landung bis zur Kapitulation, 415 bis 413 v. Chr.':'Ten steps from the landing to the surrender, 415 to 413 BCE.'));return}
      const [,when,wann,en,de,chapters]=steps[n],next=make('button',n+1<list.length?(german?'Weiter: ':'Next: ')+list[n+1].name[german]:german?'Zurück zum ganzen Krieg':'Back to the whole war')
      next.className='siegeNext'
      next.onclick=()=>{
        if(n+1<list.length)return go(n+1)
        siege.pick(null);api.setYears();api.home();draw()
      }
      story.append(make('strong',`${n+1}. ${list[n].name[german]}`),make('small',[when,wann][german]),make('p',[en,de][german]),make('small',(german?'Thukydides ':'Thucydides ')+chapters+(german?' · Lage der Mauern und Wege ungefähr':' · walls and ways placed roughly')),next)
    })
    siege.pick(siege.chosen()?{campaign:siege.chosen(),span:api.years()}:null)
    host.append(heading,row,story)
    war.controls(host,api)
  }
  // ownNames: over the plan of a city, places keeps the names of the siege.
  return {load:()=>Promise.all([war.load(),siege.load()]),base,places,controls,ownNames:true,controlsFirst:true}
}
