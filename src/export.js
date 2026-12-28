import { zipSync, strToU8 } from 'fflate'
import { geoTIFF, distance } from './geo.js'
import { app } from './app.js'

export const demCredit='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.'
export const mapCredit='Århus 1873, scan by Sten Porse, cropped and georeferenced. CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/ https://commons.wikimedia.org/wiki/File:Århus_1873.JPG'
const surveyCredit='Klimadatastyrelsen, cropped and georeferenced. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ https://commons.wikimedia.org/wiki/File:'
const aarhusCredits={
  aarhus1922:'O. Jørgensen, Aarhus Vandværk 1872–1922, 1922. Waterworks on 1875 survey, cropped and georeferenced. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ https://aarhuswiki.dk/wiki/Fil:Generalstabens_Kaart_over_Danmark_Aarhus_og_Omegn_1875_1922_wiki.jpg',
  city1915:'Aarhus nye Turistforening, Kort over Aarhus By og Skove, 1915. Cropped and georeferenced. https://aarhuswiki.dk/wiki/Fil:Aarhus_bykort_1915.jpg',
  city1670:'P.H. Resen, Atlas Danicus, 1670. Public domain. Approximate illustration. https://commons.wikimedia.org/wiki/File:Aarhus,_1670.jpg',
  city1796:'Aarhus 1796, reproduced in Aarhus Byens udvikling og historie (1905). Public domain. https://commons.wikimedia.org/wiki/File:Aarhus,_1796.jpg',
  city1858:'Aarhus 1858, A. Hecht, Trap, '+surveyCredit+'%C3%85rhus_Bygrunde_(1858-1870).jpg'
}
const xml = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const doc = body => '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>'+body+'</Document></kml>'

// The sheets of the landscapes built by scripts/regional_maps.py, by region.
const loc='Library of Congress, Geography and Map Division. Georeferenced. '
const usgs='US Geological Survey, public domain. Cropped and reprojected.'
const baedeker=name=>'Karl Baedeker, '+name+'. Public domain. Internet Archive. Georeferenced.'
const landscapeCredits={
  giza:'Survey of Egypt, 1:50,000, War Office 1927. '+loc+'https://www.loc.gov/item/2008624907/',
  cairo:'Survey of Egypt, 1:50,000, War Office 1928. '+loc+'https://www.loc.gov/item/2008624907/',
  'cairo/1920':'Survey of Egypt, General map of Cairo, 1920. '+loc+'https://www.loc.gov/item/2009580102/',
  aswan:'Survey of Egypt, 1:100,000, Aswan 1940. '+loc+'https://www.loc.gov/item/2009580316/',
  alexandria:baedeker('Egypt and the Sudan, 1908'),thebes:baedeker('Egypt and the Sudan, 1908'),athens:baedeker('Greece, 1909'),vesuvius:baedeker('Southern Italy and Sicily, 1912'),
  caura:'Alexander von Humboldt, Carte du Rio Caura, 1813. Public domain. Biblioteka Jagiellonska, Krakow. Georeferenced.',
  mexico:'Map of the Valley of Mexico, plates to Humboldt, Political Essay on the Kingdom of New Spain, London 1811. Public domain. Internet Archive. Georeferenced.',
  quito:'J. B. Menten, 1875, in Whymper, Travels amongst the Great Andes of the Equator, 1892. Public domain. Internet Archive. Georeferenced.',
  troy:'Graves and Spratt, 1840, Emile Burnouf, 1879, in Schliemann, Ilios, 1880. Public domain. Internet Archive. Georeferenced.',
  berlin:'Geoportal Berlin. Datenlizenz Deutschland Zero 2.0.',
  leipzig:'Landesamt fuer Geobasisinformation Sachsen (GeoSN). Datenlizenz Deutschland Namensnennung 2.0 https://www.govdata.de/dl-de/by-2-0',
  'francisco/1859':'US Coast Survey, Entrance to San Francisco Bay, 1859. '+loc+'https://www.loc.gov/item/2006635241/',
  'newyork/1775':'John Montresor, Plan de New-York, Le Rouge, Paris 1777. '+loc+'https://www.loc.gov/item/gm71000988/',
  'saintmichel/cassini':'Cassini, Carte générale de la France. Archives nationales / IGN. Reprojected.',
  'paris/cassini':'Cassini, Carte générale de la France. Archives nationales / IGN. Reprojected.',
  canyon:usgs,helens:usgs,francisco:usgs,newyork:usgs,
  montblanc:'IGN, Licence Ouverte 2.0. Reprojected.',saintmichel:'IGN, Licence Ouverte 2.0. Reprojected.',paris:'IGN, Licence Ouverte 2.0. Reprojected.'
}

export function features(d, pins, measure) {
  const [w,s,e,n]=d.bounds
  const feature=(name,type,coordinates,properties={})=>({type:'Feature',properties:{name,...properties},geometry:{type,coordinates}})
  const list=[feature(d.name,'Polygon',[[[w,s],[e,s],[e,n],[w,n],[w,s]]])]
  for(const p of pins) list.push(feature(p.name,'Point',p.coord,{elevation_m:p.z}))
  if(measure.length===2){
    const pts=measure.map(p=>p.coord)
    list.push(feature('Measurement','LineString',pts,{distance_m:distance(...pts)}))
  }
  return {type:'FeatureCollection',features:list}
}

export function asKML(collection) {
  return doc(collection.features.map(({geometry:{type,coordinates},properties})=>{
    const coords=type==='Polygon'?coordinates[0]:type==='Point'?[coordinates]:coordinates
    const points='<coordinates>'+coords.map(c=>c.join(',')).join(' ')+'</coordinates>'
    const body=type==='Polygon'?'<outerBoundaryIs><LinearRing>'+points+'</LinearRing></outerBoundaryIs>':points
    return '<Placemark><name>'+xml(properties.name)+'</name><'+type+'>'+body+'</'+type+'></Placemark>'
  }).join(''))
}

export function download(data,name,type) {
  const blob=new Blob([data],{type})
  if(app){
    const reader=new FileReader()
    reader.onload=()=>app.postMessage({name,data:reader.result.split(',')[1]})
    reader.readAsDataURL(blob)
    return
  }
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}

export async function save(format,d,map,view) {
  const prefix=d.name.replace(/[^\p{L}\p{N}-]+/gu,'-')
  const collection=features(d,view.pins,view.measure)
  if(format==='geojson') return download(JSON.stringify(collection),prefix+'.geojson','application/geo+json')
  if(format==='kml') return download(asKML(collection),prefix+'.kml','application/vnd.google-earth.kml+xml')
  if(format==='dem') return download(geoTIFF(d.values,d.nx,d.ny,d.bounds,d.id||d.coastal?demCredit:''),prefix+'-dem.tif','image/tiff')
  const canvas=map.canvas
  const credit=map.id==='town'?mapCredit:aarhusCredits[map.id]||landscapeCredits[map.id]||landscapeCredits[map.id?.split('/')[0]]||({aarhus62:'US Army Map Service, Arhus 1962',bryrup58:'US Army Map Service, Viborg and Esbjerg 1958',rugen29:'Special Charte der Insel Ruegen, Friedrich von Hagenow, 1829',rugen90:'Grosse Karte der Insel Ruegen, Gustav Mueller, 1890s-1900s'})[map.id]||(map.id?'Frems Amtskort over Danmark, c. 1900. Public domain.':'')
  if(format==='raster'){
    const {width,height}=canvas
    const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data
    const rgb=new Uint8Array(width*height*3)
    for(let i=0,j=0;i<pixels.length;i+=4){
      const alpha=pixels[i+3]/255
      for(let c=0;c<3;c++) rgb[j++]=Math.round(pixels[i+c]*alpha+255*(1-alpha))
    }
    return download(geoTIFF(rgb,width,height,d.bounds,credit),prefix+'-map.tif','image/tiff')
  }
  const [west,south,east,north]=d.bounds
  const kml=doc(`<GroundOverlay><name>${xml(map.name)}</name><description>${xml(credit)}</description>
    <Icon><href>map.png</href></Icon><LatLonBox><north>${north}</north><south>${south}</south><east>${east}</east><west>${west}</west></LatLonBox></GroundOverlay>`)
  const png=await new Promise(resolve=>canvas.toBlob(resolve))
  download(zipSync({'doc.kml':strToU8(kml),'map.png':new Uint8Array(await png.arrayBuffer())},{level:0}),prefix+'.kmz','application/vnd.google-earth.kmz')
}
