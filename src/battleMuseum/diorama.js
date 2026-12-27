import {loadBattle} from '../battles/index.js'
import {moments} from './halls.js'
import {height} from './table.js'

/**
 * The table of a battle as a model for src/artStage.js, on land or at sea. text(data) gives [title, line] for its brass plate, phase the one it opens with.
 * phase(i) of the model sets up another, first is the one that is shown, hidden the number of ships that found no room.
 */
export async function diorama(id,{text,phase}={}){
  const data=await loadBattle(id),how={text:text?.(data),first:phase??moments[id]??height(data)}
  return data.sea?(await import('./sea.js')).seaTable(data,how):(await import('./land.js')).landTable(data,how)
}
