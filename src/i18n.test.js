import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultLanguage} from './i18n.js'

test('the first language follows the place, and a German, French, Spanish or Danish browser keeps its own',()=>{
  for(const [locale,zone,expected] of [
    ['de-DE','Europe/Berlin','de'],['en-US','Europe/Berlin','de'],['en-GB','Europe/Vienna','de'],
    ['en-US','Europe/Zurich','de'],['fr-CH','Europe/Zurich','fr'],['it-CH','Europe/Zurich','en'],
    ['en-GB','Europe/London','en'],['da-DK','Europe/Copenhagen','da'],['fr-FR','Europe/Paris','fr'],
    ['es-MX','America/Mexico_City','es'],['da','Europe/Berlin','da'],['sv-SE','Europe/Stockholm','en'],['nl-NL','Europe/Amsterdam','en'],
    ['de-AT','America/New_York','de'],['en-US',undefined,'en'],[undefined,undefined,'en']
  ])assert.equal(defaultLanguage(locale,zone),expected,`${locale} in ${zone}`)
})
