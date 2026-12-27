import {say} from './bench.js'
import {instrument} from '../observatory/parts.js'

// The instruments of the great astronomers, each from src/observatory.
export const armillary=b=>instrument(b,import('../observatory/armillary.js'),say('Armillary sphere','Armillarsphäre'),say('The rings of the sky','Die Ringe des Himmels'))
export const quadrant=b=>instrument(b,import('../observatory/quadrant.js'),say('Tycho’s mural quadrant','Tychos Mauerquadrant'),say('Uraniborg, 1582','Uraniborg, 1582'))
export const reflector=b=>instrument(b,import('../observatory/reflector.js'),say('Newton’s telescope','Newtons Fernrohr'),say('With a mirror of metal, 1668','Mit einem Spiegel aus Metall, 1668'))
export const fortyfoot=b=>instrument(b,import('../observatory/fortyfoot.js'),say('Herschel’s great telescope','Herschels großes Fernrohr'),say('Slough, 1789 · 12 metres long','Slough, 1789 · 12 Meter lang'))
export const sextant=b=>instrument(b,import('../observatory/fakhri.js'),say('Ulugh Beg’s sextant','Ulugh Begs Sextant'),say('Samarkand, about 1428 · radius 40 metres','Samarkand, um 1428 · Radius 40 Meter'))
