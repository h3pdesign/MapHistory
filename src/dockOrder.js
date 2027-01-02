// The order of the controls of a 3D place, apart from src/stageDock.js so that it can be tested without a page.
/** The order of the bar. */
export const order=['view','relief','light','sea','year','compare','places','walk','cut','names','craft','hand','route','clouds','fire','info','sound','photo','full']
// On a narrow picture these go behind the button "More", the first ones first.
const yielding=['home','away','closer','sound','info','clouds','hand','craft','cut','route','names','fire','sea','walk','places','compare','year','relief','view','light','full','photo']

/** Which of the controls stand in a bar with room for so many, and which behind "More". */
export function share(ids,room){
  if(ids.length<=room)return [ids,[]]
  const behind=new Set(yielding.filter(id=>ids.includes(id)).slice(0,ids.length-Math.max(1,room-1)))
  return [ids.filter(id=>!behind.has(id)),ids.filter(id=>behind.has(id))]
}
