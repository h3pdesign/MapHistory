const view=typeof window==='undefined'?null:window
/** The bridge to the Apple app around the page, or undefined on the website. */
export const app=view?.webkit?.messageHandlers?.mapHistory
/** The same bridge in the Mac app only, whose toolbar replaces the tabs and which keeps no address. */
export const macApp=view?.mapHistoryTouch?undefined:app
/** The same bridge in the iPhone, iPad and Vision Pro app, which keeps the tabs and addresses of the website. */
export const touchApp=view?.mapHistoryTouch?app:undefined
if(touchApp){
  document.documentElement.classList.add('touchApp')
  // Pinching zooms the maps, not the page around them, and a text field does not enlarge the page.
  document.querySelector('meta[name=viewport]').content+=', maximum-scale=1'
}
