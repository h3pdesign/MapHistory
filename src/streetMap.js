// A map of OpenStreetMap, drawn by Leaflet, for the page "History near you" on the website. Loaded only when the person asks for it, because the
// servers of OpenStreetMap then learn their internet address and the area. The apps send no address of a website, which those servers ask for.
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {language} from './i18n.js'

// https://operations.osmfoundation.org/policies/tiles/
const source='https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const spot=([lon,lat])=>[lat,lon]

/** el, and show(middle, kilometres, places, colour, card): colour(place) is a CSS colour, card(place) the element of its popup. */
export function createStreetMap(){
  const el=document.createElement('div')
  el.className='nearStreet'
  const map=L.map(el,{preferCanvas:true,scrollWheelZoom:false,zoomControl:false}),shown=L.layerGroup()
  L.tileLayer(source,{maxZoom:19,referrerPolicy:'strict-origin-when-cross-origin',attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map)
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>')
  // The wheel scrolls the page until the map is in use.
  map.on('focus',()=>map.scrollWheelZoom.enable()).on('blur',()=>map.scrollWheelZoom.disable())
  let zoom,at=''
  return {el,show(middle,kilometres,places,colour,card){
    const de=language==='de',key=middle+' '+kilometres,paint=getComputedStyle(el)
    zoom?.remove()
    zoom=L.control.zoom({position:'bottomleft',zoomInTitle:de?'Vergrößern':'Zoom in',zoomOutTitle:de?'Verkleinern':'Zoom out'}).addTo(map)
    map.invalidateSize({animate:false})
    const circle=L.circle(spot(middle),{radius:kilometres*1000,color:paint.color,weight:1.5,opacity:.5,fill:false,interactive:false})
    if(key!==at){
      at=key
      map.fitBounds(L.latLng(spot(middle)).toBounds(kilometres*2000),{animate:false})
    }
    shown.clearLayers().addTo(map).addLayer(circle)
    // The nearest lie on top.
    for(const p of places.toReversed())shown.addLayer(L.circleMarker(spot(p.at),{radius:p.three?8:6,color:'#fff',weight:1.5,fillColor:colour(p),fillOpacity:1}).bindPopup(()=>card(p),{maxWidth:260,minWidth:180}))
    shown.addLayer(L.circleMarker(spot(middle),{radius:7,color:'#fff',weight:3,fillColor:'#111',fillOpacity:1,interactive:false}))
  }}
}
