// Where the walks through the wonders of the world lie in the models of src/castles. box: the part one walks in, x0 x1 z0 z1. halls: rooms that are taken from
// the model and lit anew, at: middle and direction as in frame() of src/castles/kit.js, u along it and v across it, in metres.
export const plots={
  olympia:{castle:'olympiazeus',box:[-60,110,-110,70],halls:{naos:{at:[0,0,83],u:[-18.4,17.7],v:[-7.2,7.2],y:[2.62,17]}}},
  pharos:{castle:'pharos',box:[-60,60,-40,140],light:'evening'},
  giza:{castle:'giza',box:[30,520,-560,150]},
  colossus:{castle:'colossus',box:[-80,60,-60,90]},
  ephesus:{castle:'artemision',box:[-125,70,-60,60],halls:{cella:{at:[0,0,284],u:[-28,-16],v:[-6,6],y:[2.75,17]}}},
  halicarnassus:{castle:'mausoleum',box:[-90,60,-60,70]},
  babylon:{castle:'babylongardens',box:[-100,40,-90,80]}
}
