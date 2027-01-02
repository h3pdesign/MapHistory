// What three halls have of their own: the writing table, the way of a letter and the scriptorium of src/writing. Each loads when the museum opens, so that lists which read the halls
// (the search, the Apple TV) do not load it.
export const room=(file,name)=>()=>{
  const el=document.createElement('div')
  files[file]().then(all=>el.append(all[name]())).catch(error=>console.warn('A part of the museum of writing is missing.',error))
  return el
}
const files={table:()=>import('../../writing/table.js'),way:()=>import('../../writing/way.js'),room:()=>import('../../writing/room.js')}
