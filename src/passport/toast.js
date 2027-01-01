import {language} from '../i18n.js'
import {links,openLink} from '../links.js'
import {news} from './data.js'
import {seal} from './seal.js'

const t=(en,de)=>language==='de'?de:en
let box,leaves
/** Shows the badges that were just earned, for some seconds, above the page that is open. */
export function tellBadges(){
  // The passport itself marks what is new.
  if(document.querySelector('#passport[open]'))return
  const fresh=news()
  if(!fresh.length)return
  box??=Object.assign(document.createElement('div'),{className:'badgeTold',popover:'manual'})
  // Only what is inside the modal dialog on top can be used.
  const host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body
  if(box.parentElement!==host)host.append(box)
  const words=document.createElement('p'),open=Object.assign(document.createElement('button'),{type:'button',textContent:t('My passport','Mein Pass'),onclick:()=>{box.hidePopover();openLink(links.passport)}})
  words.setAttribute('role','status')
  box.replaceChildren(seal(fresh[0]),words,open)
  box.showPopover()
  const first=fresh[0].name[language==='de'?1:0],more=fresh.length-1
  words.append(Object.assign(document.createElement('small'),{textContent:more?t('New badges','Neue Abzeichen'):t('New badge','Neues Abzeichen')}),Object.assign(document.createElement('strong'),{textContent:more?t(`${first} and ${more} more`,`${first} und ${more} ${more===1?'weiteres':'weitere'}`):first}))
  clearTimeout(leaves)
  const leave=()=>{if(box.matches(':hover,:focus-within'))leaves=setTimeout(leave,1500);else if(box.matches(':popover-open'))box.hidePopover()}
  leaves=setTimeout(leave,7000)
}
