// French, Spanish and Danish. Every text of the site is written in English and German where it is used. The build lets
// the English one pass through src/i18n.js, which looks it up in src/languages/*.txt: English|French|Spanish|Danish.
// A text that is not there yet stays English, so new texts need nothing but the usual two languages. See docs/languages.md.
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {parseAst} from 'vite'

export const others=['fr','es','da']
const folder=new URL('../src/languages/',import.meta.url)
export const files=()=>readdirSync(folder).filter(file=>file.endsWith('.txt')).sort()
/** The texts of one file: [English, French, Spanish, Danish]. # begins a remark, \\n stands for a new line. */
export const rows=file=>readFileSync(new URL(file,folder),'utf8').split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>line.split('|').map(text=>text.replaceAll('\\n','\n')))
/** The long texts of one page or museum wait in pages/ until it opens: pages/lessons.txt for src/lessons.js and src/lessons/. */
export const areas=()=>existsSync(new URL('pages/',folder))?readdirSync(new URL('pages/',folder),{recursive:true}).filter(file=>file.endsWith('.txt')).map(file=>file.slice(0,-4).replaceAll('\\','/')).sort():[]
/** All texts of the given files: English → [French, Spanish, Danish]. A template such as `${n} castles` has the key "{} castles". */
export const texts=(list=files())=>Object.fromEntries(list.flatMap(file=>rows(file).map(([en,...list])=>[en,list])))

/** The key of a template literal: its fixed parts with {} for each value. */
export const keyOf=parts=>parts.join('{}')

const nodesOf=node=>Object.entries(node).flatMap(([key,value])=>key==='parent'?[]:Array.isArray(value)?value:[value]).filter(value=>typeof value?.type==='string')
const named=(node,...names)=>node?.type==='Identifier'&&names.includes(node.name)
const plain=node=>{while(node?.type==='ParenthesizedExpression')node=node.expression;return node}
const isText=(node,...list)=>node?.type==='Literal'&&list.includes(node.value)

/**
 * The code with every choice between English and German led through say(), and templates known to the texts through phrase().
 * known: keys of templates to lead through, or null for all that hold letters, when texts are being collected.
 */
export function translatable(code,known){
  if(!/\b(language|lang|german)\b/.test(code)&&!code.includes('`'))return null
  const program=parseAst(code),edits=[],parents=new Map(),scopes=[],cached=new Set()
  const add=(at,text,order=0)=>edits.push({at,text,order,n:edits.length})
  const scopeOf=node=>{while(node&&!/Function|Program/.test(node.type))node=parents.get(node);return node}
  const inScope=node=>scopes.some(s=>s.name===node.name&&s.scope.start<=node.start&&node.end<=s.scope.end)
  /** Whether an expression says that the language is German, as true or as the place 1 in [English, German]. */
  const german=node=>{
    node=plain(node)
    if(!node)return false
    if(node.type==='Identifier')return node.name==='german'||inScope(node)
    if(node.type==='BinaryExpression'&&/^===?$/.test(node.operator)&&isText(node.right,'de')){
      const left=plain(node.left)
      return named(left,'language','lang')||left.type==='CallExpression'&&!left.arguments.length&&named(left.callee,'language','lang')
    }
    if(node.type==='CallExpression')return named(node.callee,'Number')&&german(node.arguments[0])||!node.arguments.length&&named(node.callee,'german')
    if(node.type==='ConditionalExpression')return german(node.test)&&[node.consequent,node.alternate].every(n=>n.type==='Literal'&&typeof n.value==='number')
    return false
  }
  const all=[]
  const visit=(node,parent)=>{parents.set(node,parent);all.push(node);for(const child of nodesOf(node))visit(child,node)}
  visit(program,null)
  for(const node of all){
    if(node.type==='VariableDeclarator'&&node.id.type==='Identifier'&&node.init&&german(node.init))scopes.push({name:node.id.name,scope:scopeOf(node)})
    // A store with a place for each language, such as lands[language]??=…, keeps its own places.
    if(node.type==='AssignmentExpression'&&node.left.type==='MemberExpression'&&node.left.computed&&named(node.left.property,'language')&&node.left.object.type==='Identifier')cached.add(node.left.object.name)
  }
  const wrap=(node,name,more='')=>{add(node.start,name+'(',0);add(node.end,more+')',1)}
  const written=(node,parent)=>parent&&(
    parent.type==='AssignmentExpression'&&parent.left===node||parent.type==='UpdateExpression'||
    parent.type==='UnaryExpression'&&parent.operator==='delete'||parent.type==='CallExpression'&&parent.callee===node||
    parent.type==='TaggedTemplateExpression'&&parent.tag===node||/Pattern|RestElement/.test(parent.type)||
    /^For(In|Of)Statement$/.test(parent.type)&&parent.left===node)
  for(const node of all){
    let parent=parents.get(node)
    if(node.type==='TemplateLiteral'&&parent.type!=='TaggedTemplateExpression'&&node.expressions.length){
      const key=keyOf(node.quasis.map(q=>q.value.cooked))
      if(known?known.has(key):/\p{L}{2}/u.test(key.replace(/<[^>]*>?/g,'')))add(node.start,'$phrase',2)
    }else if(node.type==='ConditionalExpression'&&german(node.test)&&!german(node)){
      const [yes,no]=[node.consequent,node.alternate]
      if(isText(yes,'de','de-DE')&&isText(no,'en','en-GB','en-US')){
        // The language of numbers and dates. Elsewhere these are keys.
        if(parent.type==='ArrayExpression')parent=parents.get(parent)
        if(parent.type==='CallExpression'&&/^toLocale/.test(parent.callee.property?.name)||parent.type==='NewExpression'&&parent.callee.object?.name==='Intl'||
          parent.type==='ArrowFunctionExpression'&&isText(no,'en-GB'))wrap(node,'$place')
      }else wrap(node,'$say',yes.type==='Identifier'||isText(yes,yes.value)&&typeof yes.value==='string'&&yes.value.length<30?','+code.slice(yes.start,yes.end):'')
    }else if(node.type==='CallExpression'&&node.arguments.length===2&&isText(node.arguments[0],'en')&&isText(node.arguments[1],'de')){
      // t('en','de') is how some pages ask for the language of numbers.
      wrap(node,'$place')
    }else if(node.type==='LogicalExpression'&&node.operator!=='&&'){
      const left=plain(node.left)
      if(left.type==='LogicalExpression'&&left.operator==='&&'&&german(left.left))wrap(node,'$say')
    }else if(node.type==='MemberExpression'&&node.computed){
      const byName=named(node.property,'language')&&!cached.has(node.object.name)
      if(!byName&&!german(node.property))continue
      // a?.[i] is wrapped as a whole. In the middle of such a chain it has to stay as it is.
      const whole=parent.type==='ChainExpression'?parent:node
      if(written(whole,parents.get(whole)))continue
      let up=parent,below=node
      while(up&&(up.type==='MemberExpression'&&up.object===below||up.type==='CallExpression'&&up.callee===below)){below=up;up=parents.get(up)}
      if(byName)wrap(node.property,'$column')
      if(whole!==node||up?.type!=='ChainExpression')wrap(whole,'$say')
    }
  }
  if(!edits.length)return null
  // At the same place a bracket closes before the next one opens, and the outer one opens first.
  edits.sort((a,b)=>a.at-b.at||(a.order===1?0:1)-(b.order===1?0:1)||a.n-b.n)
  let out='',at=0
  for(const edit of edits){out+=code.slice(at,edit.at)+edit.text;at=edit.at}
  return out+code.slice(at)+"\n;import {say as $say,phrase as $phrase,placeOf as $place,column as $column} from '/src/i18n.js'\n"
}

const sources=fileURLToPath(new URL('../src/',import.meta.url)).replaceAll('\\','/')
const inside=path=>path.replaceAll('\\','/').split('?')[0].slice(sources.length)
/** The module itself and all that it imports at once, as paths below src. */
export function reached(module,read,seen=new Set()){
  if(seen.has(module))return seen
  seen.add(module)
  for(const [,path] of (read(module)||'').matchAll(/(?:\bfrom|\bimport)\s*['"](\.{1,2}\/[^'"]+\.js)['"]/g))reached(new URL(path,'file:///'+module).pathname.slice(1),read,seen)
  return seen
}
/** The code with every import() of a page that has long texts waiting for them too. areasOf: module → its areas. */
export function waiting(code,module,areasOf){
  let out='',at=0
  for(const found of code.matchAll(/\bimport\(\s*(['"])(\.{1,2}\/[^'"]+\.js)\1\s*\)/g)){
    const own=areasOf(new URL(found[2],'file:///'+module).pathname.slice(1))
    if(!own.length)continue
    out+=code.slice(at,found.index)+`$with(${JSON.stringify(own)},${found[0]})`
    at=found.index+found[0].length
  }
  return at?out+code.slice(at)+"\n;import {withPages as $with} from '/src/i18n.js'\n":null
}

export function languages({collect=!!process.env.COLLECT_TEXTS}={}){
  let pages,known,found
  const read=()=>{
    pages=areas()
    known=new Set(Object.keys(texts([...files(),...pages.map(area=>`pages/${area}.txt`)])).filter(key=>key.includes('{')))
    found=new Map()
  }
  const readModule=module=>{try{return readFileSync(sources+module,'utf8')}catch{return ''}}
  const areasOf=module=>{
    if(!found.has(module)){
      const all=[...reached(module,readModule)]
      found.set(module,pages.filter(area=>all.some(path=>path===area+'.js'||path.startsWith(area+'/'))))
    }
    return found.get(module)
  }
  return {
    name:'languages',
    buildStart:read,
    resolveId:id=>id==='virtual:texts'||id.startsWith('virtual:texts-')?'\0'+id:undefined,
    load(id){
      if(!pages)read()
      if(id==='\0virtual:texts')return 'export default {'+others.map(tongue=>`${tongue}:()=>import('virtual:texts-${tongue}')`)+'}'
      const [,tongue,area]=id.match(/^\0virtual:texts-(\w\w)\/?(.*)$/)||[],at=others.indexOf(tongue)
      if(at<0)return
      const own=Object.fromEntries(Object.entries(texts(area?[`pages/${area}.txt`]:files())).map(([en,list])=>[en,list[at]]).filter(([en,text])=>text&&text!==en))
      // The texts of all pages bring the list of the single ones along, so that only visitors of this language load it.
      return 'export default JSON.parse('+JSON.stringify(JSON.stringify(own))+')'+(area?'':'\nexport const areas={'+pages.map(area=>`${JSON.stringify(area)}:()=>import('virtual:texts-${tongue}/${area}')`)+'}')
    },
    transform(code,id){
      if(!/\/src\/[^?]+\.js$/.test(id)||/\/src\/(tv\/|i18n\.js)|\.test\.js$/.test(id))return
      if(!pages)read()
      const own=translatable(code,collect?null:known),out=waiting(own??code,inside(id),areasOf)??own
      return out&&{code:out,map:null}
    }
  }
}
