// A map of OpenStreetMap, drawn by Leaflet, for the page "History near you" on the website. Loaded only when the person asks for it, because the
// servers of OpenStreetMap then learn their internet address and the area. The apps send no address of a website, which those servers ask for.
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {language} from './i18n.js'

// https://operations.osmfoundation.org/policies/tiles/
const source='https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const spot=([lon,lat])=>[lat,lon]

/** el, trip() for a route of src/routes/page.js, and show(middle, kilometres, places, colour, card): colour(place) is a CSS colour, card(place) the element of its popup. */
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
  },
  // The stops of each day with their numbers, joined by straight lines. ends: where the route starts and ends, if not at a stop.
  trip(days,ends,colours,card){
    if(!zoom)zoom=L.control.zoom({position:'bottomleft',zoomInTitle:language==='de'?'Vergrößern':'Zoom in',zoomOutTitle:language==='de'?'Verkleinern':'Zoom out'}).addTo(map)
    map.invalidateSize({animate:false})
    const all=[...days.flat(),...ends],key=all.map(p=>p.at).join()
    if(key!==at){
      at=key
      map.fitBounds(all.map(p=>spot(p.at)),{animate:false,padding:[30,30],maxZoom:14})
    }
    shown.clearLayers().addTo(map)
    let number=0,last=ends.length>1?ends[0]:null
    for(const [d,day] of days.entries())for(const p of day){
      if(last)shown.addLayer(L.polyline([spot(last.at),spot(p.at)],{color:colours[d],weight:3,dashArray:'7 6',interactive:false}))
      last=p
      const pin=document.createElement('div')
      pin.className='roPin'
      pin.style.cssText='width:28px;height:28px;background:'+colours[d]
      pin.textContent=++number
      shown.addLayer(L.marker(spot(p.at),{icon:L.divIcon({html:pin,className:'',iconSize:[28,28]}),title:p.name[language==='de'?1:0],alt:p.name[language==='de'?1:0]}).bindPopup(()=>card(p),{maxWidth:260,minWidth:180}))
    }
    if(ends.length>1)shown.addLayer(L.polyline([spot(last.at),spot(ends[1].at)],{color:colours[days.length-1],weight:3,dashArray:'7 6',interactive:false}))
    for(const p of ends)shown.addLayer(L.circleMarker(spot(p.at),{radius:7,color:'#fff',weight:3,fillColor:'#111',fillOpacity:1,interactive:false}))
  }}
}
