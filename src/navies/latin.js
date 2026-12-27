// Classes of warships that fought in none of the 3D battles: France and Italy. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Only the stand and the build of the register load this file.
import {enrol} from '../steelShip.js'
import {french,frenchGuns} from './frenchClasses.js'
import {italian,italianGuns} from './italianClasses.js'

enrol({...french,...italian},{...frenchGuns,...italianGuns},['oldCourbet','provence','lorraine','strasbourg','jeanbart','bearn','teste','cesare','duilio','miraglia'])
