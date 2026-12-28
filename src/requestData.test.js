import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {issueLink,kinds,limits,loadRequests,readRequests} from './requestData.js'
import {museums} from './museums.js'

const issue=(number,title,labels,more={})=>({number,title,labels:['request',...labels].map(name=>({name})),state:'open',created_at:'2027-01-01T00:00:00Z',user:{login:'u'+number},reactions:{'+1':0},...more})

test('the form on GitHub has a field for each one of the page',()=>{
  const ids=[...readFileSync(new URL('../.github/ISSUE_TEMPLATE/request.yml',import.meta.url),'utf8').matchAll(/^ {4}id: (\w+)$/gm)].map(m=>m[1])
  assert.deepEqual(ids.sort(),['kind','museum',...Object.keys(limits)].sort())
  for(const {museum} of kinds)assert.ok(!museum||museums.some(m=>m.id===museum),museum)
})
test('a request opens the form filled in, without empty fields',()=>{
  const link=new URL(issueLink({kind:'vehicle',name:' Käfer & Co ',place:'',why:'a\nb'}))
  assert.equal(link.pathname,'/h3pdesign/Orbiseum/issues/new')
  assert.deepEqual(Object.fromEntries(link.searchParams),{template:'request.yml',title:'Vehicle: Käfer & Co',kind:'Vehicle',name:'Käfer & Co',why:'a\nb'})
})
test('only read requests are named, and every person counts',()=>{
  const {listed,waiting}=readRequests([
    issue(1,'Vehicle: Bugatti: Type 35',['listed'],{reactions:{'+1':3}}),
    issue(2,'Ship: rude words',[]),
    issue(3,'Vehicle: Bugatti 35',['same-as-1'],{state:'closed',state_reason:'duplicate',reactions:{'+1':1}}),
    issue(4,'Vehicle: Bugatti again',['same-as-1'],{user:{login:'u1'}}),
    issue(5,'City or town: Bruges',['listed'],{state:'closed',state_reason:'completed'}),
    issue(6,'Person: nobody',['listed'],{state:'closed',state_reason:'not_planned'}),
    issue(7,'A title of its own',['listed','planned','building']),
    issue(9,'Ship: Cutty Sark',['listed','planned']),
    issue(8,'Ship: a change',['listed'],{pull_request:{}})
  ])
  assert.deepEqual(listed.map(r=>[r.number,r.kind,r.name,r.count,r.status]),[[1,'vehicle','Bugatti: Type 35',6,'asked'],[5,'city','Bruges',1,'done'],[7,'other','A title of its own',1,'building'],[9,'ship','Cutty Sark',1,'planned']])
  assert.equal(waiting,1)
})
test('further pages are read, and an error is told',async()=>{
  const asked=[],full=Array.from({length:100},(_,i)=>issue(i+1,'Ship: '+i,['listed']))
  const {listed}=await loadRequests(async url=>{asked.push(url);return {ok:true,json:async()=>asked.length===1?full:[issue(101,'Ship: last',['listed'])]}})
  assert.equal(listed.length,101)
  assert.equal(asked.length,2)
  await assert.rejects(loadRequests(async()=>({ok:false,status:403})),/403/)
})
