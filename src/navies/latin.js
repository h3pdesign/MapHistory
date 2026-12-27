// Classes of warships that fought in none of the 3D battles: France and Italy. Fields as in ../steelClasses.js and ../capitalClasses.js, see ../sovietClasses.js for an example.
// Only the stand and the build of the register load this file.
import {enrol} from '../steelShip.js'
import {french,frenchGuns} from './frenchClasses.js'
import {italian,italianGuns} from './italianClasses.js'
import {cruiserGuns as moreFrench,frenchCruisers} from './frenchCruisers.js'
import {cruiserGuns as moreItalian,italianCruisers} from './italianCruisers.js'
import {footed} from './latinParts.js'

enrol(Object.fromEntries(Object.entries({...french,...italian,...frenchCruisers,...italianCruisers}).map(([name,c])=>[name,footed(c)])),{...frenchGuns,...italianGuns,...moreFrench,...moreItalian},['oldCourbet','provence','lorraine','strasbourg','jeanbart','bearn','teste','cesare','duilio','miraglia',
  'duquesne','suffren27','colbert','algerie','duguay','jeanne30','bertin','galisson','pluton','trento','bolzano','zara','giussano','cadorna','montecuccoli','aosta','abruzzi','regolo'])
