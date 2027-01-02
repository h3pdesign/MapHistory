// Keeps the apps small. The parts of src/parts.js lie in the release "app-parts" of this repository, each as one file under a
// name with the hash of its content, and the apps read single files out of it or fetch all of it (Pro/PartStore.swift).
//   node scripts/app-parts.mjs pack DIST OUT   writes the parts of a build, for the workflow "Publish app parts"
//   node scripts/app-parts.mjs take DIST       takes the published parts out of an app's copy of the build, in Xcode
// A part that is not published with the very content of public/ stays in the app. Parts are never changed or deleted, because
// released versions of the apps go on asking for theirs.
import {createHash} from 'node:crypto'
import {mkdir,open,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parts,partOf} from '../src/parts.js'

export const release='https://github.com/h3pdesign/Orbiseum/releases/download/app-parts/'
const sha=(...data)=>data.reduce((hash,next)=>hash.update(next),createHash('sha256')).digest('hex')

async function sorted(folder){
  const found=Object.fromEntries(parts.map(({id})=>[id,[]]))
  for(const entry of (await readdir(folder,{recursive:true})).sort()){
    const file=entry.replaceAll('\\','/'),id=partOf(file)
    if(id)found[id].push(file)
  }
  return found
}
// The name comes from public/, not from the build: gzip packs differently on a Mac and on GitHub. Git may also give texts
// Windows line ends on a Mac.
export async function hashes(folder){
  const names={}
  for(const [id,files] of Object.entries(await sorted(folder))){
    const hash=createHash('sha256')
    for(const file of files){
      const bytes=await readFile(join(folder,file))
      hash.update(file+'\n'+sha(file.endsWith('.json')?bytes.toString('latin1').replaceAll('\r\n','\n'):bytes)+'\n')
    }
    names[id]=hash.digest('hex').slice(0,16)
  }
  return names
}
export async function pack(folder,out,source='public'){
  const names=await hashes(source)
  await mkdir(out,{recursive:true})
  for(const [id,files] of Object.entries(await sorted(folder))){
    if(!files.length)continue
    const name=`${id}-${names[id]}`,rows=[],part=await open(join(out,name+'.part'),'w')
    let size=0
    for(const file of files){
      const bytes=await readFile(join(folder,file))
      if(!bytes.length)continue
      await part.write(bytes)
      rows.push([file,bytes.length,sha(bytes).slice(0,32)])
      size+=bytes.length
    }
    await part.close()
    await writeFile(join(out,name+'.json'),JSON.stringify({id,name,size,files:rows}))
    console.log(name,(size/1e6).toFixed(1)+' MB',rows.length,'files')
  }
}
async function published(name){
  const answer=await fetch(release+name+'.json',{signal:AbortSignal.timeout(30000)})
  if(!answer.ok)throw Error('status '+answer.status)
  return answer.json()
}
/** Returns the ids of the parts that stay in the app. */
export async function take(folder,source='public',index=published){
  const names=await hashes(source),taken=[],stay=[]
  for(const {id} of parts){
    const name=`${id}-${names[id]}`
    try{
      const part=await index(name)
      if(part.name!==name)throw Error('not '+name)
      taken.push(part)
    }catch(error){
      stay.push(id)
      console.warn(`warning: The part "${id}" stays in the app, ${name} is not published (${error.message}). Run the workflow "Publish app parts" for this commit to make the app smaller.`)
    }
  }
  // The list first, so that no file is missing from both.
  await writeFile(join(folder,'parts.json'),JSON.stringify({release,parts:taken}))
  for(const {files} of taken)for(const [file] of files)await rm(join(folder,file),{force:true})
  const size=taken.reduce((sum,part)=>sum+part.size,0)
  console.log(`${taken.length} parts with ${(size/1e6).toFixed(0)} MB are downloaded when wanted`)
  return stay
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,action,folder,out]=process.argv
  if(!folder||!existsSync(folder))throw Error('Missing folder')
  if(action==='pack'&&out)await pack(folder,out)
  else if(action==='take')await take(folder)
  else throw Error('pack DIST OUT or take DIST')
}
