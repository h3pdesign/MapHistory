// Schritt 3: Abbildungen und ERGEBNISSE.md aus fragen.json und ergebnisse.json erzeugen. Aufruf: node forschungsfragen/bericht.js
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {chart,fill,pValue} from '../src/questionCharts.js'

const at=name=>new URL(name,import.meta.url)
const read=name=>JSON.parse(readFileSync(at(name),'utf8'))
const texte=read('fragen.json'),e=read('ergebnisse/ergebnisse.json')
const verdikt={gestuetzt:'Befund stützt die Erwartung',offen:'nicht nachgewiesen',gegen:'spricht gegen die Erwartung'}
mkdirSync(at('ergebnisse/abbildungen/'),{recursive:true})
const t=s=>fill(s.de,e)
const out=['# Ergebnisse','','Erzeugt mit `bericht.js`. Änderungen am Text gehören in `fragen.json`.','',`**${texte.leitfrage.de}**`,'',texte.einleitung.de,'','## Antwort auf die Leitfrage','',texte.fazit.de.join('\n\n'),'','| | Frage | Ergebnis | p | p, gemeinsam korrigiert |','|---|---|---|---|---|']
for(const q of texte.fragen)out.push(`| ${q.id} | ${q.titel.de} | ${q.id==='F6'?'regionale Pfade gestützt':verdikt[q.ergebnis]} | ${pValue(e[q.id].p).slice(2).replace("=\u00a0","")} | ${pValue(e[q.id].p_gemeinsam).slice(2).replace("=\u00a0","")} |`)
for(const q of texte.fragen){
  writeFileSync(at(`ergebnisse/abbildungen/${q.id}.svg`),chart(q.id,e)+'\n')
  out.push('',`## ${q.id}: ${q.titel.de}`,'',`Bezug zum Manuskript: ${q.bezug}`,'',`**Erwartung bei Hierarchie:** ${t(q.erwartung)}`,'',`**Gegenerklärung:** ${t(q.gegen)}`,'',`**Befund:** ${t(q.befund)}`,'',`![${q.id}](ergebnisse/abbildungen/${q.id}.svg)`,'',`*${t(q.abbildung)}*`,'',`**Bedeutung:** ${t(q.bedeutung)}`,'',`**Grenzen:** ${t(q.grenzen)}`,'','Gegenproben: '+Object.entries(e[q.id].varianten).map(([k,v])=>`${k}: ${pValue(v.p)}`).join('; ')+'.')
}
out.push('','## Mit den vorhandenen Daten noch nicht prüfbar','',...texte.luecken.map(l=>`- **${l.de[0]}:** ${l.de[1]}`),'','## Quellen','',...texte.quellen.map(([name,url])=>`- [${name}](${url})`),'')
writeFileSync(at('ERGEBNISSE.md'),out.join('\n'))
