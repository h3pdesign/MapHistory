import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readdir,readFile} from 'node:fs/promises'
import {ages,ageOf,addDays,compose,dayAt,keyOf,numberOfDay,numberOfWeek,readDay,reportOf,tally,weekOf} from './paper/edition.js'
import {createPDF,readFont} from './paper/pdf.js'
import {feedOf,feeds} from '../scripts/feed.mjs'

const read=async name=>JSON.parse(await readFile(new URL('../'+name,import.meta.url)))
const {pages}=await read('public/history/manifest.json')
const known=new Map((await Promise.all(pages.map((_,i)=>read(`public/history/index-${i}.json`)))).flat().map(row=>[row[0]+' '+row[9],row[3]]))
const {people}=await read('public/genealogy/genealogy.json')
const months=await Promise.all(Array.from({length:12},(_,i)=>read(`public/paper/${i+1}.json`)))
const pictures=await read('public/paper/pictures.json')
const css=await readFile(new URL('./paper/paper.css',import.meta.url),'utf8')
// Shown when the events have changed since.
const renew=': run python3 scripts/today.py, then node scripts/paper.mjs'
const report=(year,more={})=>({...reportOf([year,'Event of '+year,'','','','p',0,'','',0,0,5],dayAt(2026,1,1)),...more})

test('every day of the year has reports, and all of them exist',()=>{
  months.forEach((month,i)=>{
    assert.equal(Object.keys(month).length,new Date(2024,i+1,0).getDate(),'month '+(i+1))
    for(const [day,rows] of Object.entries(month)){
      assert.ok(rows.length,`${day}.${i+1}.`)
      for(const row of rows){
        const r=reportOf(row,dayAt(2026,i+1,+day))
        if(r.person)assert.ok(people[r.person],r.key+renew)
        else assert.equal(known.get(r.key),r.topic,r.key+renew)
        for(const both of [r.title,r.place,r.text])assert.ok(both[0]&&both[1],r.key)
        assert.ok(ageOf(r.year),r.key)
      }
    }
  })
})
test('every picture belongs to a report, and its file exists',async()=>{
  const reports=new Set(months.flatMap(month=>Object.values(month).flat().map(([year,title])=>year+' '+title)))
  for(const [key,[file]] of Object.entries(pictures)){
    assert.ok(reports.has(key),key+renew)
    await access(new URL('../public/'+file,import.meta.url))
  }
})
test('the ages follow each other without a gap',()=>{
  for(let i=1;i<ages.length;i++)assert.equal(ages[i].span[0],ages[i-1].span[1]+1)
})
test('the age with most reports decides, then their weight, then the later age',()=>{
  assert.equal(tally([1805,1812,1944].map(y=>report(y))).most.id,'empire')
  assert.equal(tally([report(1805,{weight:9}),report(1944)]).most.id,'empire')
  assert.equal(tally([report(1805),report(1944)]).most.id,'wars')
})
test('weeks run from Monday to Sunday and count by ISO 8601',()=>{
  assert.deepEqual(weekOf(dayAt(2027,1,3)).map(keyOf).filter((_,i)=>i%6===0),['2026-12-28','2027-01-03'])
  assert.deepEqual([dayAt(2026,12,31),dayAt(2027,1,3),dayAt(2027,1,4),dayAt(2024,12,30)].map(numberOfWeek),[53,53,1,1])
  assert.equal(numberOfDay(dayAt(2024,12,31)),366)
  assert.equal(keyOf(addDays(dayAt(2026,3,28),2)),'2026-03-30')
})
test('an address with a day that does not exist is not read',()=>{
  assert.equal(keyOf(readDay('2028-02-29')),'2028-02-29')
  for(const key of ['2026-02-29','2026-13-01','today','',undefined])assert.equal(readDay(key),null)
})
test('there is no year 0',()=>assert.equal(report(-44).since,2069))
test('an edition holds every report once',()=>{
  for(let month=0;month<12;month++){
    const day=n=>months[month][n].map(row=>reportOf(row,dayAt(2026,month+1,n)))
    for(const days of [[day(1)],[1,2,3,4,5,6,7].map(day)]){
      const {all,lead,side,notices,days:more}=compose(days,pictures),printed=[lead,...side,...notices,...more.flat()]
      assert.equal(printed.length,all.length)
      assert.equal(new Set(printed).size,all.length)
    }
  }
})
test('ink and headings can be read in every look, by day and at night',()=>{
  const light=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
  const ratio=(a,b)=>{const [x,y]=[light(a),light(b)].sort((a,b)=>b-a);return (x+.05)/(y+.05)}
  const long=hex=>hex.length===4?'#'+[...hex.slice(1)].map(c=>c+c).join(''):hex
  const colours=(block,name)=>block.match(new RegExp(`--${name}:light-dark\\((#\\w+),(#\\w+)\\)`))?.slice(1).map(long)
  const usual=colours(css.slice(css.indexOf('/* The looks.')),'red')
  for(const {id} of ages){
    const block=css.match(new RegExp(`\\.npSheet\\[data-age=${id}\\]\\{[^}]*\\}`))[0],paper=colours(block,'paper')
    for(const name of ['ink','red'])(colours(block,name)??usual).forEach((colour,i)=>assert.ok(ratio(colour,paper[i])>=4.5,`${id} ${name} ${i?'at night':'by day'}`))
  }
})
test('the feeds hold the last two weeks, newest first, with full addresses',()=>{
  const now=new Date(Date.UTC(2027,0,2,0,7)),media={site:'https://media.example/',here:[]}
  for(const {language} of feeds){
    const feed=feedOf(language,now,media),days=[...feed.matchAll(/<guid isPermaLink="true">[^<]+day=([\d-]+)<\/guid><pubDate>([^<]+)</g)].map(([,day,date])=>[day,date])
    assert.equal(days.length,14)
    assert.deepEqual([days[0],days[13][0]],[['2027-01-02','Sat, 02 Jan 2027 00:00:00 GMT'],'2026-12-20'])
    for(const [,body] of feed.matchAll(/<description>([^<]*)<\/description><\/item>/g))for(const [,address] of body.matchAll(/(?:href|src)=&quot;(.*?)&quot;/g))assert.match(address,/^https?:\/\//)
    assert.doesNotMatch(feed,/undefined|NaN|&(?!amp;|lt;|gt;|quot;)/)
  }
  assert.match(feedOf('de',now),/<title>2\. Januar: /)
})
test('the typefaces of the PDF have every letter of the reports',async()=>{
  const folder=new URL('./paper/pdf/',import.meta.url),files=(await readdir(folder)).filter(f=>f.endsWith('.ttf')),signs=new Set(months.flatMap(month=>Object.values(month).flat()).flatMap(row=>[1,2,3,4,7,8].flatMap(i=>[...(row[i]??'')+(row[i]??'').toUpperCase()])))
  assert.ok(files.length>20)
  for(const file of files){
    const bytes=await readFile(new URL(file,folder)),font=readFont(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
    assert.deepEqual([...signs].filter(s=>!font.letters.has(s.codePointAt(0))),[],file)
    // Apple rejects an app with a font that lacks its family, style, full or PostScript name.
    const tables=Array.from({length:bytes.readUInt16BE(4)},(_,i)=>12+i*16),at=bytes.readUInt32BE(tables.find(t=>bytes.toString('latin1',t,t+4)==='name')+8)
    const names=new Set(Array.from({length:bytes.readUInt16BE(at+2)},(_,i)=>bytes.readUInt16BE(at+6+i*12+6)))
    assert.deepEqual([1,2,4,6].filter(id=>!names.has(id)),[],file)
  }
})
test('a PDF holds its text, its links and only the letters it needs',async()=>{
  const bytes=await readFile(new URL('./paper/pdf/tinos-400-normal.ttf',import.meta.url)),font=readFont(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
  const pdf=createPDF({title:'Zeitung für Łódź',language:'de',scale:.5})
  pdf.page(1000,1400);pdf.word('Łódź',font,20,10,30,40,[0,0,0],{space:true});pdf.link(10,10,40,20,'https://orbiseum.com/#history?event=1%20(a)')
  pdf.page(1000,1400);pdf.rect(0,0,10,10,[1,0,0])
  const made=await pdf.bytes(),text=Buffer.from(made).toString('latin1'),start=+/startxref\n(\d+)/.exec(text)[1]
  assert.match(text,/^%PDF-1\.7/);assert.match(text,/\/Count 2/);assert.match(text,/MediaBox\[0 0 500 700\]/);assert.match(text,/event=1%20\\\(a\\\)/)
  assert.equal(text.slice(start,start+4),'xref')
  for(const [i,[,at]] of [...text.slice(start).matchAll(/(\d{10}) 00000 n/g)].entries())assert.equal(text.slice(+at,+at+8).startsWith(`${i+1} 0 obj`),true)
  assert.ok(made.length<12000)
})
