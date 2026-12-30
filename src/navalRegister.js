// Match the names used by the link from a battle to the ships register.
export const bare=name=>name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae').replaceAll('ł','l').replace(/[ʻ’']/g,'').replace(/^(hms|uss|sms|css) /,'').replace(/ \((wreck|wrack)\)$/,'')

/** Only the batteries of ships that fought in the atlas. Keep the ship biographies out of the battle view. */
export function navalRegister(index,{ships,arms,classes}){
  const battles={},weapons={}
  for(const s of index){
    const d=ships[s.id],arm=d?.arms??classes?.[d?.as]?.arms
    if(s.t||!d?.battles||!arms[arm]?.w)continue
    for(const [id] of d.battles){
      const names=battles[id]??={}
      names[bare(s.n[0])]??=arm
      weapons[arm]=arms[arm].w
    }
  }
  return {battles,weapons}
}
