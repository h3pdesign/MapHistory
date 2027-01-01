// Asks the phone or browser where the person is. The answer stays in the page: nothing is stored or sent.
import {app,touchApp} from './app.js'

/** The Mac app has no permission for it, there a place is typed instead. */
export const canLocate=!!touchApp||!app&&typeof navigator!=='undefined'&&'geolocation' in navigator
let waiting
const failed=reason=>Object.assign(Error(reason),{reason})
/** [longitude, latitude]. Fails with reason 'denied' or 'missing'. */
export function whereabouts(){
  // The app asks with the iPhone's own question (iOS/Location/Locator.swift), because its pages have no web address that the browser could ask for.
  if(touchApp)return new Promise((done,fail)=>{
    waiting?.fail(failed('missing'))
    waiting={done,fail}
    window.mapLocation=(lon,lat,reason)=>{
      const asked=waiting
      waiting=null
      if(reason)asked?.fail(failed(reason))
      else asked?.done([lon,lat])
    }
    touchApp.postMessage({location:'ask'})
  })
  return new Promise((done,fail)=>navigator.geolocation.getCurrentPosition(
    ({coords})=>done([coords.longitude,coords.latitude]),
    error=>fail(failed(error.code===1?'denied':'missing')),{timeout:20000,maximumAge:60000}))
}
/** Opens the page of the app in the settings of the iPhone, where the permission can be given later. */
export const openSettings=touchApp&&(()=>touchApp.postMessage({location:'settings'}))
