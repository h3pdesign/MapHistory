// The daily edition of the museum newspaper as RSS, in English and German: newspaper.xml and zeitung.xml beside the page.
// vite.config.js writes both when the website is built, and .github/workflows/pages.yml builds it anew each night, so that the new day is in them.
import {readFileSync} from 'node:fs'
import {addDays,compose,dayAt,keyOf,paperName,reportOf} from '../src/paper/edition.js'
import {addressOf} from '../src/startToday.js'
import {locate} from '../src/files.js'

const site='https://orbiseum.com/'
/** One feed for each language: its file and its place in [English, German]. */
export const feeds=[{file:'newspaper.xml',language:'en'},{file:'zeitung.xml',language:'de'}]
// Enough for a reader that was away for two weeks, or a night without a build.
const length=14
const read=name=>JSON.parse(readFileSync(new URL(`../public/paper/${name}.json`,import.meta.url)))
const escape=text=>String(text).replace(/[&<>"]/g,sign=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[sign]))

/** now: the moment of the build; its day by world time is the newest edition. media: the second website for pictures, see src/files.js. */
export function feedOf(language,now=new Date(),media=null){
  const german=language==='de'?1:0,t=(...both)=>both[german],{file}=feeds.find(f=>f.language===language)
  const pictures=read('pictures'),months=new Map(),month=n=>{if(!months.has(n))months.set(n,read(n));return months.get(n)}
  const year=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<1000?t(' CE',' n. Chr.'):'')
  const place=r=>[t(...r.place),year(r.year)+(r.julian?t(' (Julian)',' (julianisch)'):'')].filter(Boolean).join(', ')
  const link=(address,text)=>`<a href="${escape(new URL(address,site))}">${escape(text)}</a>`
  const globe=r=>link(addressOf([r.year,r.title[0],,,,,,r.person]),t(...r.title))
  const today=dayAt(now.getUTCFullYear(),now.getUTCMonth()+1,now.getUTCDate())
  const items=Array.from({length},(_,i)=>{
    const day=addDays(today,-i),{lead,all}=compose([month(day.getMonth()+1)[day.getDate()].map(row=>reportOf(row,day))],pictures)
    const address=site+'#newspaper?day='+keyOf(day),date=day.toLocaleDateString(t('en-GB','de'),{day:'numeric',month:'long'}),found=pictures[lead.key]
    let picture=''
    if(found){
      const [name,w,h,en,de,by,licence]=found,credit=[by,licence==='Public domain'?t('public domain','gemeinfrei'):licence].filter(Boolean).join(', ')
      picture=`<p><img src="${escape(new URL(locate('./'+name,media),site))}" width="${w}" height="${h}" alt="${escape(t(en,de))}"><br><small>${escape(t(en,de)+'.'+(credit?t(' Picture: ',' Bild: ')+credit:''))}</small></p>`
    }
    const source=lead.source||lead.address&&new URL(lead.address).hostname.replace(/^www\./,'')
    const rest=all.filter(r=>r!==lead),body=picture+`<p><strong>${escape(place(lead))}.</strong> ${escape(t(...lead.text))} ${link(addressOf([lead.year,lead.title[0],,,,,,lead.person]),t('Show on the globe','Auf dem Globus zeigen'))}</p>`
      +(source?`<p><small>${t('Source','Quelle')}: ${lead.address?link(lead.address,source):escape(source)}</small></p>`:'')
      +(rest.length?`<p>${t('More reports of the day','Weitere Meldungen des Tages')}:</p><ul>${rest.map(r=>`<li>${globe(r)}, ${escape(place(r))}</li>`).join('')}</ul>`:'')
      +`<p>${link(address,t('Read the whole edition','Die ganze Ausgabe lesen'))}</p>`
    return `<item><title>${escape(`${date}: ${t(...lead.title)}, ${year(lead.year)}`)}</title><link>${address}</link><guid isPermaLink="true">${address}</guid><pubDate>${new Date(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())).toUTCString()}</pubDate><description>${escape(body)}</description></item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${t(...paperName)}</title><link>${site}#newspaper</link><atom:link href="${site}${file}" rel="self" type="application/rss+xml"/>
<description>${t('What happened on this day in history: the daily edition of the museum newspaper of Orbiseum.','Was an diesem Tag in der Geschichte geschah: die Tagesausgabe der Museumszeitung von Orbiseum.')}</description>
<language>${language}</language><lastBuildDate>${now.toUTCString()}</lastBuildDate><ttl>360</ttl><image><url>${site}icons/icon-192.png</url><title>${t(...paperName)}</title><link>${site}#newspaper</link></image>
${items.join('\n')}
</channel></rss>
`
}
