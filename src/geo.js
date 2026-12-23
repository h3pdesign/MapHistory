import { fromArrayBuffer, writeArrayBuffer } from 'geotiff'
import proj4 from 'proj4'

export function dimensions([west, south, east, north]) {
  const width = (east - west) * 111320 * Math.cos((south + north) * Math.PI / 360)
  const depth = (north - south) * 111132
  if (!(west >= -180 && east <= 180 && south >= -90 && north <= 90 &&
        width > 0 && depth > 0 && east > west && north > south)) {
    throw Error('Enter valid west, south, east and north bounds in decimal degrees.')
  }
  return { width, depth }
}

export function geographic([w, s, e, n], u, v) {
  return [w + u * (e - w), n - v * (n - s)]
}

function projection(code) {
  if ([4326, 4258].includes(code)) return null
  if (code === 3857) return proj4('EPSG:3857')
  const zone = code % 100
  const series = Math.floor(code / 100)
  if ([326, 327, 258].includes(series) && zone >= 1 && zone <= 60) {
    return proj4(`+proj=utm +zone=${zone} ${series === 327 ? '+south' : ''} +datum=WGS84 +units=m`)
  }
  throw Error('Unsupported or missing CRS. Reproject to EPSG:4326 in QGIS first.')
}

// Read in pixel-edge coordinates. A Point tiepoint refers to a cell centre.
export async function readDEM(buffer) {
  const tiff = await fromArrayBuffer(buffer)
  const image = await tiff.getImage()
  const cols = image.getWidth(), rows = image.getHeight()
  if (cols < 2 || rows < 2 || cols * rows > 32_000_000 || image.getSamplesPerPixel() !== 1) {
    throw Error('Use a single elevation band, at least 2 × 2 and up to 32 million cells.')
  }
  const keys = image.getGeoKeys() || {}
  const crs = projection(keys.ProjectedCSTypeGeoKey ?? keys.GeographicTypeGeoKey)
  const fd = image.getFileDirectory()
  const tie = fd.getValue('ModelTiepoint')
  const matrix = fd.getValue('ModelTransformation')
  if (matrix && (matrix[1] || matrix[4] || matrix[0] <= 0 || matrix[5] >= 0)) {
    throw Error('Warp rotated grids to north-up in QGIS before importing.')
  }
  const [dx, dy] = image.getResolution()
  if (!(dx > 0 && dy < 0)) throw Error('A north-up raster is required.')
  const [ox, oy] = image.getOrigin()
  const offset = keys.GTRasterTypeGeoKey === 2 ? 0.5 : 0
  const x = ox - ((tie?.[0] || 0) + offset) * dx
  const y = oy - ((tie?.[1] || 0) + offset) * dy
  const corners = [[x,y], [x+cols*dx,y], [x,y+rows*dy], [x+cols*dx,y+rows*dy]]
    .map(p => crs ? crs.inverse(p) : p)
  const xs = corners.map(p => p[0]), ys = corners.map(p => p[1])
  const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  const size = dimensions(bounds)
  const scale = Math.min(1, 1200 / Math.max(cols, rows))
  const nx = Math.max(2, Math.round(cols*scale)), ny = Math.max(2, Math.round(rows*scale))
  const [raw] = await image.readRasters({ width: nx, height: ny, samples: [0] })
  const nodata = image.getGDALNoData()
  const values = new Float32Array(nx * ny)
  let min = Infinity, max = -Infinity
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      let col = i, row = j
      if (crs) {
        const [px, py] = crs.forward(geographic(bounds, (i+.5)/nx, (j+.5)/ny))
        col = Math.floor((px-x) / (cols*dx) * nx)
        row = Math.floor((py-y) / (rows*dy) * ny)
      }
      const z = col < 0 || col >= nx || row < 0 || row >= ny ? NaN : raw[row*nx+col]
      const valid = Number.isFinite(z) && z !== nodata
      values[j*nx+i] = valid ? z : NaN
      if (valid) { min = Math.min(min, z); max = Math.max(max, z) }
    }
  }
  if (!Number.isFinite(min) || max-min > 30000) throw Error('Check the DEM elevations, units and NoData metadata.')
  const source = (await image.getGDALMetadata())?.source
  return { nx, ny, values, min, max, bounds, ...size, ...(source && { source: String(source) }) }
}

// Detailed grids from scripts/research_terrain.py: quarter metres and the share of water in sixteenths.
export async function readDetail(buffer) {
  const image = await (await fromArrayBuffer(buffer)).getImage()
  const [values, wet] = await image.readRasters()
  return { values, nx: image.getWidth(), ny: image.getHeight(), unit: .25, water: Uint8Array.from(wet, v => Math.min(255, v*16)) }
}

export function geoTIFF(values, width, height, [w,s,e,n], credit = '') {
  return writeArrayBuffer(values, {
    width, height, GeographicTypeGeoKey: 4326, GTModelTypeGeoKey: 2, GTRasterTypeGeoKey: 1,
    ModelTiepoint: [0,0,0,w,n,0], ModelPixelScale: [(e-w)/width,(n-s)/height,0],
    ...(values instanceof Float32Array ? { GDAL_NODATA: 'nan' } : {}),
    ...(credit && { ImageDescription: credit.replaceAll('©', '(c)') })
  })
}

export function distance([lon,lat],[x,y]) {
  const r = Math.PI / 180
  const a = Math.sin((y-lat)*r/2)**2 + Math.cos(lat*r)*Math.cos(y*r)*Math.sin((x-lon)*r/2)**2
  return 12742000 * Math.asin(Math.min(1,Math.sqrt(a)))
}
