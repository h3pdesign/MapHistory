import {poster} from '../navalPlaneData.js'

/** The recognition poster of the U.S. Navy from which each model of this folder is measured, null where no free drawing was found. */
export const modelDrawings={lancaster:poster('Avro Lancaster','043'),halifax:poster('Handley Page Halifax','041'),stirling:poster('Short Stirling','040'),wellington:poster('Vickers Wellington','042'),mosquito:poster('De Havilland Mosquito','049'),
  b17:null,b24:poster('Consolidated Liberator','029'),p47:poster('Republic Thunderbolt','005'),p38:poster('Lockheed Lightning','001'),p51:poster('North American Mustang','002'),
  bf109:poster('Messerschmitt Me 109F','079'),fw190:poster('Focke-Wulf Fw 190','080'),bf110:poster('Messerschmitt Me 110','078'),me262:null,ju88:poster('Junkers Ju 88','086'),he111:poster('Heinkel He 111K','084'),
  dc3:poster('Douglas Skytrain','019'),ju52:poster('Junkers Ju 52','082'),fw200:poster('Focke-Wulf Fw 200 Kurier','088'),hp42:null,rapide:null,electra:null,b247:null,d338:null,s42:null,m130:null,empire:null,b314:null}
/** Their posters show an earlier or a military version of the type. */
export const otherModel=['halifax','mosquito','b24','p38','p51','bf109','bf110','ju88','dc3','fw200']
