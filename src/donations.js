import {Coffee,HandHeart,Heart,Wallet} from 'lucide'
import {app} from './app.js'

// Donations are for the website only. Apple allows no outside payments in the apps, which have their own tip.
export const donations=app?[]:[
  ['Buy Me a Coffee',Coffee,'https://buymeacoffee.com/h3pdesign'],
  ['PayPal',Wallet,'https://paypal.me/h3pdesign'],
  ['GitHub Sponsors',Heart,'https://github.com/sponsors/h3pdesign'],
  ['Patreon',HandHeart,'https://www.patreon.com/h3p']
]
