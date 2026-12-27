import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {name,subtitle} from './name.js'

test('every place shows the same name and subtitle',()=>{
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
  const page=read('index.html'),title=`${name} · ${subtitle[0]}`
  assert.ok(page.includes(`<title>${title}</title>`))
  assert.ok(page.includes(`<meta property="og:title" content="${title}">`))
  assert.ok(read('README.md').includes(`# ${name}\n\n**${subtitle[0]}**`))
  assert.ok(read('TV/Collections.swift').includes(`tr("${subtitle[0]}","${subtitle[1]}")`))
  const app=JSON.parse(read('public/site.webmanifest'))
  assert.deepEqual([app.name,app.short_name],[name,name])
})
