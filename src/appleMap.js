// Apple Maps of the iPhone, iPad and Vision Pro app, for the page "History near you". The website and the Mac app have none (iOS/NearMap.swift).
import {touchApp} from './app.js'
import {openLink} from './links.js'

let last=0,waiting
/** The picture of a square around a place as an address, or '' without a connection. The half side is in kilometres. */
export const mapPicture=touchApp&&((at,kilometres,dark)=>new Promise(done=>{
  waiting?.('')
  waiting=done
  const id=++last
  window.mapPicture=(answer,picture)=>{
    if(answer!==last)return
    waiting?.(picture)
    waiting=null
  }
  touchApp.postMessage({mapPicture:JSON.stringify({id,lon:at[0],lat:at[1],kilometres,dark})})
}))
/** The large map to move and tap. */
export const openMap=touchApp&&(map=>{
  window.mapPlace=openLink
  touchApp.postMessage({nearMap:JSON.stringify(map)})
})
