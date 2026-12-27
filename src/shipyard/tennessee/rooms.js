/**
 * The rooms of the Tennessee, read from sheets 4 to 12 of her plans. A line holds the rooms of one kind, each as frame aft and forward,
 * metres from the middle at starboard and at port (negative is starboard), name as on the plan. = stands for one room on each side.
 */
const text={
  fire:`tops: 68.6 65.8 -1.7 1.7 Main battery fire control station`,
  station:`captain: 71.4 68.9 -.9 1.9 Captain’s sea cabin; 70.6 69.6 -1.9 -1 Captain’s toilet; 69.5 68.9 -2 -1 Captain’s shower
passage: 68.8 67.5 -2 2 Passage
conning: 67.4 65 -1.9 1.9 Conning station`,
  airSupport:`uptake: 79.2 74 -2.4 2.4 Uptake
radio: 73.9 72.3 -1.4 1.4 V.H.F. radio room
flagBridge: 72 69.1 -2.3 2.3 Air support control centre
lift: 69 66.9 .5 2.4 Stairs
service: 66.8 66 .5 2.4 Toilet
tops: 68.5 66 -2.4 .4 Forward surface lookout`,
  afterLookout:`tops: 87 84.3 -1.8 1.8 After surface lookout`,
  flag:`uptake: 79.3 74.1 -2.4 2.4 Uptake
radio: 74 72.1 -2.4 2.4 Flag radio room
flagBridge: 72 69.1 -2.4 2.4 Flag plot; 69 67.1 -2.4 -.1 Flag plot
tops: 69 66 .1 2.4 Forward surface lookout
passage: 67 66 -1.1 -.1 Light lock`,
  defence:`uptake: 79.2 74.1 -2.4 2.4 Uptake
admiral: 74 72.3 -1.1 2.4 Admiral’s sea cabin; 74 72.3 -2.4 -1.2 Admiral’s toilet; 72.2 71.5 -2.4 -1.1 Admiral’s shower
passage: 72.2 71.5 -1 2.4 Passage; 70 69.1 1.5 2.4 Light lock; 69 66 .1 2.4 Passage
bridge: 71.4 69.1 -2.4 1.4 Chart house
officers: 69 66 -2.4 -.1 Officer’s sea cabin 0501
radio: 65.9 64.8 -1.1 1.1 Radio direction finder station`,
  afterDefence:`lift: 88.2 87 -.9 .9 Booby hatch
radio: 86.9 83.9 .1 2.2 After radar control room; 86.9 83.9 -2.2 -.1 After radar plotting room`,
  quad:`uptake: 79.3 74.1 -2.4 2.4 Uptake
officers: 74 72.5 -2.4 2.4 Navigator’s stateroom 0407; 72.4 69.1 -2.4 .1 Officer’s stateroom 0405; 65.9 63.4 -2.4 -.1 Officer’s stateroom 0401
service: 71.6 69.8 1.1 2.4 Officers’ washroom and toilet; 69.7 69.1 .7 2.4 Shower
passage: 71.6 69.8 .2 1 Passage; 69 66 .1 2.4 Passage; 61.9 61 -2.4 -1.2 Unassigned; 61.9 60.1 .1 1.4 Passage
radio: 69 66 -2.4 -.1 Radar transmitter room; 61.9 61 -1.1 -.1 40 mm radar control
lift: 65.9 62 .5 2.4 Stairs
magazine: 63.2 62 -2.4 -.1 20 mm ready service; 60 56.8 .1 2.3 40 mm ready service; 60 56.8 -2.3 -.1 40 mm ready service
stores: 61.9 61 1.5 2.4 Locker`,
  after:`magazine: 93 87.1 .1 2.1 40 mm ready service; 87 84 .1 2.1 40 mm ready service
passage: 93 89.1 -2.1 -.1 Passage
radio: 89 84 -2.1 -.1 Radio transmitter room`,
  signal:`uptake: 79.3 74.1 -2.4 2.4 Uptake
control: 74 71.3 -2.4 2.4 Aerology office
magazine: 71.2 69.1 -1.2 .6 Pyrotechnics
service: 69.9 69.1 .7 2.4 Urinals; 62 60.1 1.3 2.3 Officers’ toilet
passage: 71.2 69.1 -2.4 -1.3 Passage; 62 60.1 .4 1.2 Passage; 56.7 55.9 -2.4 2.4 Passage
flagBridge: 69 66.1 -2.4 2.4 Signal shelter
lift: 66 62.1 .5 3.6 Stairs
officers: 66 63.9 -3.6 .4 Officer’s stateroom 0307; 63.8 62.1 -3.6 .4 Officer’s stateroom 0305; 62 60.1 -3.6 .3 Officer’s stateroom 0303; 60 56.8 1.2 3.4 Officer’s stateroom 0302; 60 57.9 -3.5 1.1 Officer’s stateroom 0301
radio: 62 60.7 2.4 3.6 Heavy machine gun radar; 57.8 56.8 -1.5 0 40 mm radar control
conning: 55.3 52.9 -1.4 1.4 Conning tower
blower: =64 62 3.7 6.1 Vent`,
  super:`shops: 98 94.1 -2.4 2.4 Optical repair shop; 90 87.1 -2.4 2.4 Secondary gun repair shop; 87 84 -.7 2.4 Machine gun repair shop; 87 84 -2.4 -.8 Interior communication repair shop; 70.9 69.1 -2.4 2.4 Radar workshop
radio: 94 93.1 -1.2 2.4 40 mm radar control; =75 71.9 4.4 7.1 Heavy machine gun radar; 62 60.1 1.4 3.6 Fighter director and 40 mm director radar
magazine: 93 90.1 .1 2.4 20 mm ready service; 93 90.1 -2.4 -.1 20 mm ready service; =81 79.1 7 11.5 40 mm ready service; =65 63.1 7.3 11.5 40 mm ready service; =63 61.5 7.3 11.5 40 mm ready service; 56.8 54 -3.3 3.3 20 mm ready service
uptake: 81 74.1 -2.4 2.4 Uptake
blower: =81 79 2.5 3.9 Vent; =75 73.6 7.2 8.1 Vent; 74 71 -2.4 .2 Fan room; =70.4 68.4 6.1 7 Vent; =64 62 3.7 6.1 Vent; 53.9 53 -1.6 1.6 Vent; 60 59.4 3.6 4.4 Vent
sick: 74 71 .3 2.4 Battle dressing station
officers: 69 67.1 -1.3 2.4 Officer’s stateroom 0204; 66 64 -3.6 .4 Officer’s stateroom 0207; 63.9 62.1 -3.6 .4 Officer’s stateroom 0205; 62 60.1 -3.6 .4 Officer’s stateroom 0203; 60 56.9 .7 3.4 Officer’s stateroom 0202; 60 56.9 -3.4 -1 Officer’s stateroom 0201
passage: 67 66 -2.4 2.4 Passage
lift: 66 62 .5 3.6 Stairs
stores: =65 64 3.7 6.1 Repair party
service: 59 56.9 -.9 .6 Officers’ washroom and toilet`,
  upper:`shops: 98 93.1 -2.4 2.4 Blacksmith’s shop, foundry and coppersmith’s shop; 93 88.1 -.1 2.4 Auxiliary repair shop; 93 90.4 -2.4 -.2 Auxiliary repair shop; 75 73.3 3.9 6.8 Photographic dark room
lift: 90.3 88.1 -2.4 -.2 Stairs; 58.7 57 -1.1 1 Hatch with stairs
laundry: 87 84.4 -2.4 2.4 Fan room and marines’ press shop; 87 84.3 2.5 6.8 Press and tailor shop
uptake: 84 78.9 -2.4 2.4 Uptake enclosure; 83 79.3 -1.4 1.4 Uptake; 76.4 74.2 -2.4 2.4 Uptake enclosure; 76.1 74.3 -1.4 1.4 Uptake
blower: 78.8 76.5 -2.4 2.4 Vent; =81 79 2.5 3.9 Vent; =70 68 6 6.8 Vent; 64 62 3.5 4.6 Vent; 64 62 -5.2 -3.6 Vent; 54 53 -1.6 1.6 Vent; 52 50.9 9.5 10.7 Plenum chamber; 51.4 50.8 -10.8 -9.6 Vent
service: 74.1 72.1 -2.4 2.4 Trash burner space; 75 73.2 14.1 17 Garbage grinder
galley: 84.2 79.1 4 6.8 Officers’ galley; 84.2 81.1 2.5 3.9 Officers’ galley; 85 82.9 -6.9 -2.5 Butcher shop; 82.8 79.1 -6.9 -4 Bakery; 79 75.1 -6.9 -2.5 Bakery; 75 72.1 -6.9 -2.5 Bread room; 72 66.1 -6.9 6.8 Crew’s galley; 66 64.1 3.5 5.8 Potato peeling room
crew: =87 79.1 7 11 Crew’s berthing; 79 67 -12.8 -7 Crew’s berthing; 74.9 71.1 -17 -13 Crew’s berthing
passage: 87 85.1 -6.9 -2.5 Passage
mess: 79 75.1 2.5 6.8 Crew’s space; 79 67 7 12.8 Crew’s messing; 66 62.1 -3.5 3.4 Crew’s messing; 62 56.9 -3.4 3.4 Crew’s messing; 66 56.1 7 10.8 Crew’s messing; 66 56.1 -10.8 -6.2 Crew’s messing; =56 50.5 3.5 10.8 Crew’s messing
handing: =79 75.1 13 17 5-inch handling room; =71 67.1 13 17 5-inch handling room
stores: 73.1 71.2 14.8 17 Motion picture locker; 64 62 4.7 5.8 Locker; 64 60.1 5.9 6.8 Ship’s store; 61.9 60.1 3.5 5.8 Ship’s store; 64 62 -6 -5.3 Locker
offices: 62 60 -3.4 -1.2 Supply office; 56.8 54.1 -3.3 3.3 General stores issue room`,
  main:`stores: 101 98 -2.4 2.4 Boxed vegetable stowage; 96.4 93.1 -2.4 2.4 Vegetable locker; 91 90.5 -6.4 -5.5 Deck gear; 91 90.5 -8.2 -6.5 Film stowage; 78 76.5 -2.4 2.4 Medical stores; 73.1 69.4 -7 -2.6 Ship’s store; 64 62.1 4.8 5.9 Locker; 63.5 62.4 -5.9 -5.3 Locker; 59 55.2 -15.8 -14 Condenser and store room; 44.4 43 8.5 10 Fire and rescue locker; 9 5.1 -3.4 3.4 Boatswain’s stores; 5 .1 -2 2 Sand locker
magazine: 97.9 96.5 -2.4 2.4 20 mm ready service
shops: 93 90.6 -2.4 2.4 Sail locker, repair party 1A, battle dressing station; 89.9 88.5 0 2.4 Bunting repair; 82 79.2 3.9 6.8 Aviation workshop; 50.9 44.5 8.5 12.9 Electric power workshop; 42.7 37.3 -4.6 4.3 Shipfitter’s shop
radio: 90.5 88.3 -2.4 -.1 Fighter direction radar room
control: =101.9 100.7 8.4 10.1 40 mm control room; 87 85.6 -5.1 -2.6 Battery room
blower: 92 91 5.3 8 Vent; 92 91.1 -8.2 -5.5 Vent; 86.9 86.5 8.8 10.2 Vent; 82 80 2.5 3.8 Vent; 86.9 86.4 -6.8 -5.2 Vent; =75.1 73.1 7 7.6 Vent; =70 68.1 6.1 6.9 Vent; 64 62.1 3.6 4.7 Vent; 64 62.1 -5.2 -3.6 Vent; 54 53 -1.7 1.6 Vent
handing: =87 83 13 17.2 5-inch handling room; =63 59.1 12.6 16.9 5-inch handling room
crew: =82.9 79.2 13.9 17.2 Crew’s berthing; 85.5 79.2 -6.8 -2.6 Crew’s berthing; 86.9 79.2 -12.9 -8.8 Crew’s berthing; 86.4 79.2 7 12.8 Crew’s berthing; 79 71.2 7.5 13.9 Crew’s berthing; 79 71.2 14.1 17.2 Crew’s berthing; 72.5 66.1 -2.4 2.4 Crew’s berthing; 71 66.1 2.5 6 Crew’s berthing; 79 67.1 -14 -8 Marines’ berthing; 79 67.1 -17.2 -14.2 Marines’ berthing; =64 63.1 14 17 Hammock berthing; 50.9 43.1 5.2 8.3 Crew’s berthing; 50.9 43.1 -13 -5.3 Crew’s berthing; =42.9 30.1 5.4 10.4 Crew’s berthing; 30 21.1 .1 8.2 Crew’s berthing; 30 21.1 -8.4 -.1 Crew’s berthing
laundry: 86.9 82.2 2.5 6.8 Barber shop; 53 51 -4.4 .7 Cobbler shop
offices: 87 85.6 -8.1 -6.9 Deck office; 78 73.2 -7 -2.6 Small stores issue room; 67 64.1 -17.1 -14.2 First sergeant of marines; 59 56.1 13.9 15.6 Chief master-at-arms’ office; 59 56.5 -13.9 -12.3 Ship’s store office; 56.7 54 -3.3 3.3 General stores issue room
uptake: 86 82.4 -1.4 1.4 Uptake; 75.9 73.4 .1 1.7 Uptake; 75.9 73.4 -1.7 -.1 Uptake
lift: 80 79.2 -1 .9 Stairs; 58.9 57.1 -1.2 1.1 Hatch with stairs; 20.9 20.1 .6 2.4 Hatch
galley: 78 71.1 2.5 6.8 Scullery; 71 67.1 10.1 17.2 Provision issue room; 66 64 3.6 5.9 Chief petty officers’ scullery; 66 64 -5.9 -3.6 Chief petty officers’ pantry and stowage
service: 69.3 66.1 -7 -2.6 Crew’s toilets; 67 64.1 14 17.1 Post office; 21 18 2.6 7.3 Crew’s washroom; 17.9 16.1 1.1 6.6 Crew’s showers; 21 18.2 -5.8 -.4 Chief petty officers’ washroom, toilets and showers; 21 18.2 -7.3 -5.9 Showers; 18.1 16.1 -6.6 -.4 Crew’s washroom; 15.9 9.1 1.2 5.2 Crew’s toilets; 15.9 12.1 -5.7 -1.2 Crew’s toilets; 12 9.1 -4.7 1 Crew’s washroom
mess: 62 60 3.6 5.9 Coffee room; 66 62.1 -3.5 3.5 Chief petty officers’ mess room; 62 60 -3.5 3.5 Chief petty officers’ mess room; =66 57.2 6.1 12.5 Crew’s messing; 57 51.1 4.6 13.4 Crew’s messing; 57 51.1 -9.9 -4.7 Crew’s messing; 57 51.1 -13.6 -10.1 Soda fountain
cold: 62 60 -5.9 -3.6 Chief petty officers’ refrigerator
passage: 19.9 16.1 -.3 1 Passage; 16 12.4 -1.1 1.1 Passage`,
  second:`steering: 150 147.1 -1 1 Training machinery room
handing: 147 145.1 -2.4 2.4 Clipping room
admiral: 145 142.1 .1 3.8 Flag stateroom 648; 145 142.1 -3.8 -1.5 Flag stateroom 649; 142 139.8 .8 5.2 Chief of staff’s conference room; 139.7 136.8 3.4 5.3 Chief of staff’s stateroom 644; 138 136.8 5.4 6.6 Chief of staff’s bath; 139.7 136.8 .8 3.2 Flag stateroom 642; 142 139.6 -3.8 -1.5 Flag stateroom 647; 142 140 -5 -3.9 Admiral’s bath; 139.9 137.1 -6 -3.3 Admiral’s stateroom 645; 137 131.1 -8.2 -2 Admiral’s cabin; 133.7 131.1 -1.9 .4 Admiral’s pantry; 77 71.1 -14.2 -10.2 Flag office
passage: 145 142.1 -1.4 0 Passage; 142 133.8 -1.3 .7 Passage; 128 122.1 3.9 5.1 Passage; 128.7 125.1 -5 1.9 Passage; =120 114.1 9 9.9 Passage; =122 116.1 5.2 6.2 Passage; =112 101.1 8.9 9.9 Passage; 90.9 87.1 5.4 10.1 Passage; 101 92.1 -10.1 -9 Passage; 82 77.1 -3.1 3.1 Passage
officers: 139.5 137.1 -3.2 -1.5 Stateroom 651; 136.7 133.9 4.8 7.6 Supply officer’s stateroom 640; 136 133.8 1.6 4.7 Chaplain’s stateroom 638; 133.8 131.1 5.5 8.7 Engineer officer’s stateroom 636; 133 131.1 2.2 5.4 Gunnery officer’s stateroom 634; 131 128.1 2 5.1 First lieutenant’s stateroom 632; 126.5 124 .8 3.8 Officer’s stateroom 628; 124 122.1 6 9.7 Officer’s stateroom 626; 123.9 122.1 .8 3.8 Officer’s stateroom 624; 131 128.8 -3 0 Officer’s stateroom 643; 125 122.1 -3.8 -.9 Officer’s stateroom 639; 122 120.1 8.9 11.7 Officer’s stateroom 622; 122 118.3 6.3 8.8 Officer’s stateroom 620; 119.9 117.1 10 12.2 Officer’s stateroom 618; 117 114.1 10.3 12.7 Officer’s stateroom 616; 114 112.1 9.6 12.9 Officer’s stateroom 614; 122 120.1 -11.7 -8.8 Officer’s stateroom 637; 122 118.3 -8.8 -6.3 Officer’s stateroom 635; 119.9 117.1 -12.2 -10 Officer’s stateroom 633; 117 114.1 -12.7 -10.3 Officer’s stateroom 631; 114 112.1 -12.9 -9.6 Officer’s stateroom 629; 112 103.1 10 13.4 Junior officers’ bunk room; 108.3 105.7 5.1 8.7 Officer’s stateroom 608; 105.6 103.9 6.2 8.7 Officer’s stateroom 606; 108.3 105.7 -8.6 -5.1 Officer’s stateroom 621; 105.6 103.1 -8.8 -6.2 Officer’s stateroom 617; 112 109.9 -13.4 -9.7 Warrant officer’s stateroom 627; 109.8 107.7 -13.6 -9.8 Warrant officer’s stateroom 625; 107.6 105.7 -13.7 -10 Warrant officer’s stateroom 623; 105.6 103.1 -13.8 -11.1 Warrant officer’s stateroom 619; 101 91.1 10.3 14 Junior officers’ bunk room; 91 89.1 10.3 14.1 Officer’s stateroom 604; 89 87.1 11.2 14.1 Officer’s stateroom 602; 101 99.1 -14 -10.3 Warrant officer’s stateroom 613; 99 96.9 -14 -11.3 Warrant officer’s stateroom 611; 96.8 95 -14.1 -10.3 Warrant officer’s stateroom 609; 94.9 93.2 -14.1 -10.3 Warrant officer’s stateroom 607; 93.1 91.1 -14.1 -11.4 Warrant officer’s stateroom 605; 91 89.1 -14.1 -11.3 Warrant officer’s stateroom 603; 89 87.1 -14.2 -10.2 Warrant officer’s stateroom 601; 43 40.1 -12.4 -8.3 Chief master-at-arms’ stateroom
captain: 131 126.6 5.2 9.9 Executive officer’s cabin; 126.5 124.1 5.9 10.8 Executive officer’s stateroom 630; 124 122.1 9.8 11.3 Executive officer’s bath; 131 128.1 -5.4 -3.1 Captain’s pantry; 131 129.3 -7.5 -5.5 Captain’s bath; 131 128.1 -9.8 -7.6 Captain’s stateroom 641; 128 122.1 -10.8 -6 Captain’s cabin
lift: 125.2 124 -.8 .8 Stairs; 104.1 103.1 4.4 6 Stairs; 104.1 103.1 -6.1 -4.9 Stairs; 90.7 89.1 -5.2 -1.6 Stairs; 78 77.1 -1.7 -.2 Stairs; =69 67.8 3.4 5.2 Stairs; 59 57.3 -1.1 1.1 Hatch with stairs; =53 51.8 4 4.8 Stairs; 22 21.1 -2.1 -1 Trunk; 20.9 19.9 .5 2.6 Trunk; 14 12 -.3 2.1 Trunk; 9 8.1 -1.1 -.2 Trunk
service: 116 112.1 4.6 8 Officers’ washroom and toilets; 116 112.1 -8 -4.6 Junior officers’ washroom and toilets; 111.9 111 -2.4 1.3 Showers; 112 108.4 1.4 5.8 Junior officers’ washroom and toilets; 112 108.4 -5.8 -2.5 Warrant officers’ washroom and toilets; 71 66.1 0 3.2 Crew’s toilets; 70.9 69.1 -3.3 -.1 Mess attendants’ washroom and toilets; 69 66.1 -3.4 -.1 Crew’s toilets; 66 62.1 -3.6 3.5 Crew’s washroom; 62 60.1 -3.6 3.5 Crew’s showers
magazine: =103 101.1 10.3 13.9 40 mm ready service
radio: 105.6 104.2 5.1 6.1 40 mm director radar; 104.3 103.1 -11.2 -10.2 Mark 9 radar
mess: 101 98 -4.7 5.8 Wardroom; 101 94 -4.7 10.1 Wardroom; 94 92.1 5.4 10.1 Wardroom; 101 94.6 -8.9 -4.8 Warrant officers’ mess; =87 66.1 3.3 10 Crew’s space; =66 51.1 3.7 9.9 Crew’s space; =66 63.1 10.1 14.1 Crew’s space; =63 59.1 10.1 14.1 Crew’s space; =59 51.1 10 13.8 Crew’s space; 60 56.8 -3.4 3.4 Crew’s space; 55 53.1 -3 3 Crew’s library; =51 43.1 8.9 13 Crew’s space; =51 43.1 5.2 8.7 Crew’s space; 43 40.1 8.3 12.4 Crew’s space; =43 40.1 5 8 Crew’s space; 40 32.1 5 7.2 Crew’s space; 40 30.1 -7 -5.5 Crew’s space
blower: 92 91 5.4 8 Vent; 92 91.1 -8 -5.4 Vent; =82.8 80.9 3.2 5.1 Vent; =74.8 73 7.1 8.2 Vent; =70 68 6.1 6.9 Vent; 64 62.1 4.3 5.4 Vent; 64 62 -6 -4.3 Vent; 64 62 -6.9 -6.1 Vent; 56.7 56 1.3 3.2 Vent; 54 53.1 -1.6 1.6 Vent
galley: 93 90 -5.2 4.2 Wardroom pantry; 94.5 92.1 -8.9 -5.3 Warrant officers’ pantry
stores: 89 88.4 3.2 4.2 Motion picture locker; 88.3 87.1 3.2 4.2 Wardroom linen locker; 92 91.1 -8.9 -8.1 Linen locker; 35.7 35 9.7 11.3 Locker; 32.3 30.1 -5.2 -4.5 Linen locker; 22.9 21.1 -.9 2.6 Chief petty officers’ cloak room; 9 5.1 -2 2 Boatswain’s stores
laundry: 89 87.1 -6.2 -3.3 Officers’ barber shop
uptake: =87.6 84.4 .7 2.6 Uptake; =83.8 83 .8 3 Uptake; 88.8 88 .8 2.2 Uptake; 89 82.1 -3.1 3.1 Uptake enclosure; =76.9 76.1 .8 3 Uptake; =75.5 72.2 .7 2.6 Uptake; =71.8 71.1 .8 3 Uptake; 77 71 -3.1 3.1 Uptake enclosure
offices: 87 83.1 10.2 14.1 First lieutenant’s office; 83 79.1 10.2 14.1 Financial office; 79 73.1 10.2 14.1 Supply office; 73 71.1 10.2 14.1 Damage control office; 71 66.1 10.2 14.1 Captain’s office; 87 83.1 -14.2 -10.2 Engineer’s office; 82.9 77.1 -14.2 -10.2 Executive office; 71 66.1 -14.2 -10.2 Gunnery and aviation office; 55.9 55.1 .1 3.2 Chaplain’s office
shops: 56.7 55.1 -3.3 0 Oil and water test laboratory; 32 30.1 1.8 5 Dark room
sick: 40 35.1 7.5 11.4 Dental office; 35 32.1 6.9 10.7 Isolation ward; 33.4 32.1 8.3 10.8 Isolation ward bath; 32 30.1 6.5 10.1 Sick bay bath; 40 38.9 2.9 4.7 Treatment room; 40 37.1 -6.1 -2.7 Doctor’s office; 40 37.7 -11.9 -7.9 Dispensary; 37.6 35 -11.4 -7.6 Surgeon’s examining room; 35 33.8 -10.9 -7.2 Sterilizing and scrubbing room; 33.7 30.1 -10.3 -6.8 Operating room; 30 26.1 -9 9 Sick bay
crew: 26 21.1 2.7 7.5 Chief petty officers’ quarters; 26 21.1 -7.5 -1 Chief petty officers’ quarters; 26 23.7 -1 2.6 Chief petty officers’ quarters; 21 14.1 -4.7 4.7 Chief petty officers’ quarters; 14 9.1 -3.4 3.4 Chief petty officers’ quarters
chain: =23.6 22.1 2 4 Chain pipe
void: 5 .1 -.7 .7 Cofferdam; =131 125.1 10 10.9 Void; =125 120.1 11.7 12.7 Void; =120 115.1 12.5 14 Void; =115 110.1 13.3 15.2 Void; =110 105.1 13.7 14.7 Void; 105 100.1 -15.3 -13.9 Void; =100 95.1 14 15.6 Void; =95 90.1 14.1 15.9 Void; =90 85.1 14.2 16 Void; =85 80.1 14.2 16 Void; =80 75.1 14.2 16 Void; =75 70.1 14.2 16 Void; =70 65.1 14.2 15.9 Void; =65 60.1 14.1 15.7 Void; 60 55.1 14 15.4 Void; =55 50.1 13.7 15 Void; =50 45.1 13.3 14.3 Void; =45 40.1 12.8 13.4 Void; =40 35.1 12 13 Void; =35 30.1 10.7 11.7 Void; =30 21.1 9.2 9.9 Void
oil: =110 105.1 14.8 16 Fuel oil; =105 100.1 15.4 16.6 Fuel oil; =100 95.1 15.8 17 Fuel oil; =95 90.1 16 17.2 Fuel oil; =90 85.1 16.1 17.3 Fuel oil; =85 80.1 16.1 17.3 Fuel oil; =80 75.1 16.1 17.3 Fuel oil; =75 70.1 16.1 17.3 Fuel oil; =70 65.1 16 17.2 Fuel oil; =65 60.1 15.9 17 Fuel oil; =60 55.1 15.6 16.6 Fuel oil; =55 50.1 15.1 16.1 Fuel oil; =50 45.1 14.5 15.3 Fuel oil; =45 40.1 13.7 14.4 Fuel oil; 105 100.1 13.9 15.3 Fuel oil overflow tank; 60 55.1 -15.4 -14 Fuel oil overflow tank`,
  third:`steering: 150 146.8 -1.1 1.1 Aircraft hoisting gear room
stores: =146 145.3 1.8 2.6 Locker; 127 125.1 5.2 10.2 Battle dressing stores; 125 122.4 -.6 3.5 Diving gear; =125 115.1 7.7 11.2 Provisions; 115 103.1 8.7 13.3 Provisions; 115 111.1 -13 -8 Landing force gear locker; 111 107.7 -13.4 -8.8 Construction and repair stores; 107.6 103.1 -13.7 -9.4 Provisions; 100 93.1 10 14.2 Aviation stores; 100 94.1 -14.2 -10 Gas masks and chemical warfare gear; 90 82.6 10.8 14.4 Stores; 76 71 10.5 14.4 Engineer’s stores; 70.9 69 10.7 14.4 Engineer’s stores; 68.9 65.1 10.7 14.4 Stores; =68 62 5.4 6.9 Engineer’s stores; 65 57.5 10.6 14.2 Stores; 50 48 10.5 13.4 Navigator’s stores; 53 48.1 -13.6 -10.5 Battle dressing stores; 43 38.1 6.1 12.2 Electrical stores; 38 30.1 6.1 10.5 Stores; 48 41.1 -12.8 -7.4 Provisions; 41 33 -11.6 -6.1 Provisions; 33 30.1 -9.9 -6.1 Provisions; 21 18.1 -6.2 6.2 Lumber and plates; 18 14.1 .1 4.7 Radar spare parts; 18 14.1 -4.7 -.1 Radar spare parts; 14 9.1 -3 3 Stores; 9 5.1 -1.7 1.7 Boatswain’s stores
lift: 145.2 143.5 -1.3 1.3 Stairs; 125 122.4 -1.7 -.7 Trunk with stairs; =120.2 118.4 5 6.8 Trunk; 115 113.8 3.8 5.7 Trunk; 114.9 113.9 -5.6 -3.5 Trunk; =104.8 103.1 4.7 6.6 Trunk; 103 101.1 4.3 7.9 Trunk with stairs; 102 101.1 -8 -5.2 Trunk with stairs; 94 93.1 3.5 5.6 Trunk; 98 94.1 -3.4 -2.4 Trunk; 94 93 -5.6 -3.5 Trunk; =91 89 4.2 5.3 Trunk; 90 89 .6 2.8 Trunk; =82 81 5 7 Trunk; =79 77.1 4.1 5.3 Trunk; 79 77.1 .6 2.7 Trunk; =71 69 3.3 5.1 Trunk; 71 69 -3.3 -1.9 Trunk; =62 60 4.2 6.9 Trunk with stairs; =57 55 5.5 6.9 Trunk; 55 53 1.7 3.2 Trunk; =48 46.1 4.9 7.2 Trunk; 40.6 39 -1.9 .8 Trunk; =32 30.1 3 5.9 Trunk; 21 19.5 .3 2.8 Trunk; 14 12 -.4 2.1 Trunk; 9 8 -2.1 -.4 Trunk
passage: 143.4 142.1 -1 1 Passage; 142 137 -.8 .8 Passage; 134 131 -3.3 2.1 Passage; 131 129.1 -4.2 4.2 Passage; 103 101.1 -4 4.2 Passage; 98 89.1 -3.4 -1.2 Passage; 71 69 1.8 3.2 Unassigned; =46 30.1 4.9 6 Passage; 24 22 -1.8 1.8 Unassigned
officers: 145.1 142.1 1.8 3.6 Officer’s stateroom 518; 145.1 142.1 -3.6 -1.8 Officer’s stateroom 519; 142 140.1 1.6 4.9 Officer’s stateroom 516; 140 138.1 1.6 5.7 Officer’s stateroom 514; 142 140.1 -4.9 -1.6 Officer’s stateroom 517; 140 138.1 -5.7 -1.6 Officer’s stateroom 515; 138 136.1 1.6 6.5 Officer’s stateroom 512; 136 134 2.2 7.3 Officer’s stateroom 510; 138 136.1 -6.5 -1.6 Officer’s stateroom 513; 136 134 -7.3 -2.2 Officer’s stateroom 509; 135.7 134 -2 .9 Officer’s stateroom 511; 133.9 131.5 2.2 8.1 Officer’s stateroom 508; 133.9 131.5 -8.1 -3.4 Officer’s stateroom 507; 131.4 129.5 4.3 8.8 Officer’s stateroom 506; 131.4 129.5 -8.8 -4.3 Officer’s stateroom 505; 129.3 127 3.4 9.7 Officer’s stateroom 502; 129.3 127 -9.7 -4.3 Officer’s stateroom 501; 129 127 .1 3.3 Officer’s stateroom 504; 129 127 -3.1 0 Officer’s stateroom 503
windlass: 127 125.1 -1.7 3.5 Capstan machinery room; 30 24.1 -8.6 8.6 Windlass machinery room and carpenter’s shop
sick: 127 122.1 -5.6 -1.8 Battle dressing station, after; 83 77.1 0 3 Battle dressing station, amidships; 57 53 -3.3 3.3 Battle dressing station, forward
mess: 127 122.1 3.6 5.6 Crew’s space; =122 115.1 5 7.5 Crew’s space; =115 103.1 5.1 8.3 Crew’s space; =57 48.1 3.4 10.3 Crew’s space
blower: 112.5 109 -4.4 5 Air compressor room, after; =92 91 6.2 8 Vent; =83 81.1 5 8 Vent; =83 81.1 3.1 4.9 Vent; =80 71 6 7 Vent; =70 68.1 5.7 6.9 Vent; =71 65 .6 1.8 Vent; 64 62 4.2 5.3 Vent; 64 62 -5.8 -4.3 Vent; 43 39.3 -4.5 4.5 Air compressor room, forward
handing: =107.8 105.2 6.7 8.2 5-inch hoists; =103 93.1 8.1 9.8 Ammunition passage; =93 81.1 8.1 9.9 Ammunition passage; =81 68.1 8 10.4 Ammunition passage; =68 53.1 7.1 10.4 Ammunition passage; =48 47.4 7.3 8.8 5-inch hoists
oil: 103 100.1 10 14 Fuel oil transfer room; 61 57.6 -14.1 -10.7 Fuel oil transfer room; =110 105.1 14.8 16 Fuel oil; =105 100.1 15.4 16.6 Fuel oil; =100 95.1 15.8 17 Fuel oil; =95 90.1 16 17.2 Fuel oil; =90 85.1 16.2 17.3 Fuel oil; =85 80.1 16.2 17.3 Fuel oil; =80 75.1 16.2 17.3 Fuel oil; =75 70.1 16.2 17.3 Fuel oil; =70 65.1 16.1 17.2 Fuel oil; =65 60.1 15.9 17 Fuel oil; =60 55.1 15.6 16.7 Fuel oil; =55 50.1 15.1 16.1 Fuel oil; =50 45.1 14.5 15.3 Fuel oil; =45 40.1 13.7 14.3 Fuel oil
magazine: 103 100.1 -14 -10 5-inch projectile room; 93 90 10 14.3 5-inch projectile room; =57.4 53.1 10.5 14 5-inch projectile room
laundry: 101 96.1 3.6 7.9 Laundry; 101 94.1 -7.9 -3.6 Laundry
offices: 96 93.1 3.6 7.9 Receiving room
radio: 98 91.1 -1.1 3.5 Radio transmitting room; 83 78.6 -3.3 -.4 Radio III; 53 50.1 10.5 13.7 Radio and radar spare parts
shops: 90.9 83.1 6 8 Power repair shop; 82.5 76 10.5 14.4 Ordnance tool room; 69 57.1 -4.1 4.1 General workshop; 60 57 4.2 6.9 Machine shop, tool issue room; 60 57 -6.9 -4.3 Engineer’s tool issue room; 69 61.1 -14.3 -10.8 Construction and repair tool room
switches: 93 83.1 -8 -6 Laundry distribution room
uptake: =89 83.1 .6 6 Uptake enclosure; =88.6 86.5 3.2 5.4 Uptake; =85.5 83.5 3.2 5.4 Uptake; =77 71.1 .6 6 Uptake enclosure; =76.5 74.5 3.2 5.4 Uptake; =73.6 71.5 3.2 5.4 Uptake
cold: 94 89 -13.2 -10.1 Meat room; 87.9 83.1 -13.2 -10.8 Butter and egg room; 81.9 76.2 -13.2 -10.6 Vegetable room; 74.9 69.1 -13.2 -11 Meat room
void: 94 69.1 -14.3 -13.4 Void; 5 .3 -.6 .6 Cofferdam; =131 125.1 9.7 10.4 Void; =125 120.1 11.5 12.6 Void; =120 115.1 12.4 14.2 Void; =115 110.1 13.2 15.2 Void; =110 105.1 13.8 14.7 Void; =105 100.1 14 15.3 Void; =100 95.1 14.2 15.7 Void; =95 90.1 14.4 16 Void; =90 70.1 14.4 16.1 Void; =70 60.1 14.4 15.9 Void; =60 50.1 13.9 15.2 Void; =50 40.1 12.9 13.9 Void; =40 30.1 11.2 12.2 Void; =30 18.1 7.9 8.6 Void
prison: 48 46 11.4 13.2 Detention room; 48 46 9.4 11.3 Cells; 46 44.7 6.1 12.3 Prison; 44.6 43 6.1 11.8 Cells
chain: =24 22 1.9 5.5 Chain locker`,
  first:`steering: 147 135.1 -3 3 Steering gear room; 131 127 -2.8 2.8 Auxiliary hand and electric steering gear; 127 124 -5 5 Steering gear hydraulic motors
stores: 135 131 -3 3 Stores; =131 127 2.9 4.1 Stores; 103 102 -9.1 -5 Engineer’s stores; 68 64.5 4.2 9.2 Engineer’s stores; 64.3 60.1 4.2 9.2 Engineer’s stores; 24 21.1 .1 1.8 Oxygen stowage; 24 21.1 -1.8 -.1 Acetylene stowage; 21 18.1 .1 6 Stores; 21 18.1 -6 -.1 Stores; 18 14.1 .1 4.8 Oil room; 18 14.1 -4.8 -.1 Oil room; 14 9.1 -3 3 Stores; 9 5.1 -1.6 1.6 Boatswain’s stores
lift: 125 124.2 -.6 .4 Stairs; =120 119 4.1 6.5 Trunk; =115 114 3.5 5.3 Trunk; =104 103 3.5 6.7 Trunk; 105 103 6.8 8.9 Trunk; 102 101 -7.3 -5 Trunk with stairs; 97.5 95.1 -4.1 -2.5 Trunk with stairs; =92 91 4.2 6.9 Trunk; =81 79 4.2 6.9 Trunk; =69 68.1 4.2 6.9 Trunk; 61 60.1 -9.2 -7.1 Stairs; 56.1 55 3.8 6.8 Trunk; 56 53.9 2.3 3.7 Trunk; 56 55.1 -7 -5.4 Trunk; =48 47 3.1 6.7 Trunk; =32 31.1 3.2 5.9 Trunk; =31 30 3.7 5.2 Trunk; 21 19.5 -.6 2.9 Trunk; 14 12 -.3 2.2 Trunk; 9 8 -2 -.3 Trunk
shellRoom: 124 120 3.5 6 14-inch projectile room
generator: 124 121.1 -3.4 3.4 Emergency diesel generator room; 103 99.1 5 9.1 Turbo-generator room, 750 kW; 99 97.6 4.8 7 Turbo-generator room, 750 kW
magazine: 124 120 -6 -3.5 14-inch powder magazine; =119 115.1 4.3 7.2 14-inch powder magazine; =115 109.1 5.4 8.1 14-inch powder magazine; 114 109.1 .1 3.4 14-inch powder magazine; 114 109.1 -3.4 -.1 14-inch powder magazine; 109 105 3.5 8.7 40 mm magazine; 109 104 -8.8 -3.6 14-inch powder magazine; =47 43.1 3.2 9 14-inch powder magazine; =43 37.1 3.2 8.2 14-inch powder magazine; 43 40.9 -1.7 1.7 14-inch powder magazine; 39.2 37.1 -1.7 1.7 14-inch powder magazine; =37 32.1 3.2 7 14-inch powder magazine
handing: 121 114.1 -3 3 14-inch handling room; 109 104.1 -3.4 3.4 14-inch handling room; =48 47.6 7.4 8.9 5-inch hoists; 48 43.1 -3.1 3.1 14-inch handling room; 37 31.1 -3.1 3.1 14-inch handling room
passage: 104 103 -3.4 3.4 Handling room passage; =91 90 4.2 6.3 Passage; =82 81.1 4.2 6.3 Passage; =79 78 4.2 6.3 Passage; =70 69.1 4.2 6.2 Passage; =43 37.1 1.8 3.1 Passage; 40.8 39.3 -1.7 1.7 Passage
motor: 103 97.6 -4.6 4.6 Centre motor room, upper part; 97.5 92.1 4.2 9.3 Port motor room, upper part; 97.5 92.1 -9.3 -4.2 Starboard motor room, upper part
control: 101 97.6 -9.2 -4.8 Gyrocompass room; 60 55.1 -9 -4 Interior communication room; 55 48.1 -8.6 -3.5 Central station
switches: 97.5 95.1 .7 4.1 Switchboard room, 750 kW panels; 95 92.1 -4.1 4.1 Distribution room, after
shops: 97.5 95.1 -2.4 .6 Engineer’s workshop
blower: =92 89.6 7 9.3 Blower room; =82.4 80.1 7 9.3 Blower room; =79.9 77.6 7 9.3 Blower room; =70.4 68.1 7 9.3 Blower room; 60 56.6 6.9 9 Air conditioning plant and fire control workshop; 60 56.2 4 6.8 Air conditioning plant and fire control workshop; 26.9 25.1 2.1 4.4 Air conditioning plant
boiler: =89.5 86.1 4.2 9.3 Fire room, upper part; =86 82.6 4.2 9.3 Fire room, upper part; =77.4 74.1 4.2 9.3 Fire room, upper part; =74 70.6 4.2 9.3 Fire room, upper part
engine: 92 76.1 -4.1 4.1 After machinery space, upper part; 75 60.1 -4.1 4.1 Forward machinery space, upper part
void: 76 75 -4.1 4.1 Cofferdam; 25 24 -4 3.9 Cofferdam
pumps: 68 60.1 -9.3 -4.2 Ice machine room
radio: 56.5 52 7.7 8.9 Coding room; 55 51 3.4 7.5 Main communication station; 51 48.1 3.2 8.4 Main radio station; 31 27 2.1 5.4 Radio stores
plot: 60 55.1 -3.9 3.9 Main battery plotting room; 55 48.1 -3.3 3.3 Secondary plotting room; 31 25.1 -5 2 Combat information centre
chain: =24 21.1 1.9 5.4 Chain locker
water: 5 .4 -.6 .6 Peak tank`,
  platform:`water: 144.3 135.1 -3 3 Peak tank; 5 .2 -.9 .9 Peak tank
stores: 135 131.1 -2.7 2.7 Stores; 127 124.1 2.4 5 Diving gear locker; 127 124.1 -5 -2.6 Captain’s stores; =124 120.1 2.5 5.9 Stores; 124 120.1 -2.4 2.4 Stores; 115 113.1 5.5 7.6 Provisions; 115 112.1 .1 2.2 Signal stores; 109 104.1 .1 3.4 Officers’ stores; 43 37.1 3.3 8 14-inch firing mechanisms; 43 37.1 -8 -3.3 5-inch breech mechanisms; 43 40.6 1.2 3.1 5-inch sights and spare gear; 37 31.1 3.3 6.8 Stores; 37 31.1 .1 3.1 Stores; 37 31.1 -3.1 -.1 Marines’ stores; 37 31.1 -6.8 -3.3 Marines’ stores; =30 25.1 3.3 5 Stores; 31 25.1 .1 3.1 Construction and repair stores; 24 15.1 2.9 5 Stores; 24 21.6 .1 2.8 Machine gun spare parts; 24 21.6 -1.7 0 Sea bag stowage; 19 15.1 -4 -2.9 Awning stowage; 20 15.1 -2.8 2.8 Electrical stores; 15 9.1 -3.4 3.4 Stores; 9 5.1 .1 2 Boatswain’s storeroom
pumps: 131 127.1 -3.8 3.8 Air compressor and diesel fire pump room; 68 60.1 4.3 9.2 Evaporator room; 31 25.1 -3.1 -.1 Stores and emergency fire pump
magazine: 127 125.3 -.2 2.3 Bomb fuzes; 119 115.1 3.6 7 20 mm magazine; 115 113.1 -7.6 -5.4 Bomb magazine; 115 112.1 -3.4 -.1 Small arms magazine; =113 109.1 3.6 8.1 5-inch powder magazine; 60 55.1 -9 -4.1 5-inch powder magazine; =51 48.1 3.4 8.4 5-inch powder magazine; 55 52 .1 3.5 40 mm magazine; 51.9 48.1 .1 3.2 5-inch powder magazine; 55 51.1 -3.5 -.1 40 mm magazine; 51 48.1 -3.2 -.1 5-inch powder magazine; =46 43.1 3.3 8.9 5-inch powder magazine; 48 43.1 -3.1 3.1 40 mm magazine; 43 40.6 -3.1 1.1 20 mm magazine; 39.1 37.1 -3.1 3.1 Catapult charges
lift: 125.2 124.1 0 2.3 Trunk with stairs; =120 119 2.3 6.4 Trunk; 119 115.1 -7 -3.6 Trunk room; =115 114 3.6 5.4 Trunk; =104 103 3.5 6 Trunk; 57 55.1 3.9 6.9 Trunk; 56.1 55 -7 -5.8 Trunk; 46 45 -.6 .6 Wiring trunk; =40.5 39 3.3 5.6 Trunk; =32 31 3.3 5.7 Trunk; =31 30 3.3 5.3 Trunk; 14 12 -.2 2.3 Trunk
passage: 127 124.1 -2.5 -.3 Passage; 115 112.1 2.3 3.4 Passage; 104 103 -3.4 3.4 Passage; 40.5 39.2 -3.1 3.1 Passage; 21.5 20 -.9 2.8 Passage
handing: 120 115.1 -3.4 3.4 14-inch handling room; =109 104 3.6 8.7 5-inch handling room and projectile stowage; =55 51.1 3.6 8.7 5-inch handling room and projectile stowage; =48 46.1 3.3 9.1 5-inch handling room and projectile stowage
plot: 112 109.1 -3.4 3.4 Auxiliary main battery plotting room
admiral: 109 104.1 -3.4 -.1 Admiral’s stores
shaft: 103 97.5 5 9.1 Thrust block, condenser and pump room; 103 97.5 -9.1 -5.1 Thrust block room
switches: 97.4 92.1 -4 4 Main control room; 60 57.1 4.1 7.2 Searchlight rheostat room; 60 55.1 -3.8 3.8 Distribution room, forward
generator: 68 60.1 -9.2 -4.3 Turbo-generator room, 750 kW, degaussing generators; 57 55.1 7 9 Motor-generator room
blower: =92 91.4 5.9 9.4 Air lock; =80.8 79.4 5.8 9.4 Air lock; =68.6 68.1 5.8 9.4 Air lock; 24 19 -5.2 -2.9 Air compressor room, forward
radio: 60 57.1 7.3 9.1 Radio motor-generator room
void: 25 24 -4.1 4.2 Cofferdam; 76 75 -4.1 4.1 Cofferdam
oil: =24 15.1 5.4 5.7 Diesel oil
gas: 9 6 -2 0 Gasoline pump room
motor: 103 97.5 -5 4.9 Centre motor room; 97.4 92.1 4.1 9.5 Port motor room; 97.4 92.1 -9.5 -4.1 Starboard motor room
boiler: 92 86.1 4.2 9.5 Fire room 8; 92 86.1 -9.5 -4.2 Fire room 7; 86 80.1 4.2 9.5 Fire room 6; 86 80.1 -9.5 -4.2 Fire room 5; 80 74.1 4.2 9.5 Fire room 4; 80 74.1 -9.5 -4.2 Fire room 3; 74 68.1 4.2 9.5 Fire room 2; 74 68.1 -9.5 -4.2 Fire room 1
engine: 92 76.1 -4.1 4.1 After machinery space; 75 60.1 -4.1 4.1 Forward machinery space`,
  hold:`water: 144 135.1 -3 3 Peak tank; =35 31.1 3.3 6.4 Fresh water; 35 31.1 -3 3.2 Fresh water; 26.4 25 -3 3.2 Drainage tank; 5 .4 -.9 .9 Peak tank
void: 135 131.1 -2.5 2.5 Void; 131 127.1 -3.7 3.7 Void; 76 75 -4.2 4.1 Cofferdam; 25 24 -4 4 Cofferdam; =24 20 5.8 6.4 Void; =20 15.1 4.4 5 Void; =15 9.1 2.6 3.1 Void
lift: =135 134.2 1.4 2.6 Trunk; =131 130.2 2.4 3.7 Trunk; 46 45 -.5 .6 Wiring trunk; 48 46 -6.8 -3.2 Trunk with stairs; 40.5 39 -6.2 -3.2 Trunk with stairs; =31 29.7 3.3 5.4 Trunk
passage: =127 124.1 1.8 5.1 Passage; =124 120.1 3.9 6 Passage; =120 115.1 3.7 6.8 Passage; 104 103 -3.5 3.5 Passage; 56 55 -6.8 -3.9 Passage
pumps: 127 124.1 -1.7 1.7 Passage and pump room; 68 60.1 4.2 9.6 Evaporator room; 68 60.1 -9.6 -4.3 Condenser and pump room; 39 37.1 -3 -.1 Fire and drainage pump room; 31 26.5 -3 3.2 Drainage, flushing and fresh water pump room
shaft: 124 120.1 .1 3.6 Shaft passage; 124 120.1 -3.6 -.1 Shaft passage; =123 120.1 6.3 8.7 Shaft alley; 120 115.1 .1 3.5 Shaft passage; 120 115.1 -3.5 -.1 Shaft passage; =120 115.1 7.1 8.8 Shaft alley; =115 109.1 6.8 9.1 Shaft alley; 115 109.1 .1 3.5 Shaft passage, fire and drainage pump room; 115 109.1 -3.5 -.1 Shaft passage, fire and drainage pump room; =109 103.1 6.8 8.7 Shaft alley; 109 104.1 .1 3.5 Shaft passage, fire and drainage pump room; 109 104.1 -3.5 -.1 Shaft passage, fire and drainage pump room; 103 97.5 5 9.2 Thrust block, condenser and pump room; 103 97.5 -9.2 -5.1 Thrust block room
stores: =115 109.1 3.7 6.6 Provisions; =109 103.1 3.7 6.6 Provisions; 60 55.1 4 9.2 Stores; 60 55.1 -3.8 3.8 Stores; 60 56.1 -9.2 -4.1 Stores; 55 48.1 -3.2 3.3 Stores; 55 48.1 -8.5 -3.7 Stores; 48 43.1 3.4 9 Electrical stores; 48 43.1 -3 3.2 Sea bag stores; 46 43.1 -9 -3.2 Stores; 43 37.1 3.4 7.9 Stores; 43 39.1 -3 -.1 Stores; 43 37.1 -7.8 -3.2 Ordnance stores; 37 35.1 3.4 7.3 Stores; 37 35.1 -3 3.2 Marines’ stores; 37 35.1 -7.2 -3.2 Marines’ stores; 29.6 25.1 3.4 4.8 Stores; 29.6 25.1 -4.7 -3.2 Decontamination locker; 24 21 .1 3 Stores; 20 15.1 -3.2 3.2 Stores; 15 9.1 -1.8 1.8 Stores
motor: 103 97.5 -4.7 4.7 Centre motor room; 97.4 92.1 4.2 9.6 Port motor room; 97.4 92.1 -9.6 -4.3 Starboard motor room
oil: 97.4 92.1 -4.2 4.1 Lubricating oil relay pumps; 24 20 -2.8 -.1 Diesel oil handling room
boiler: 92 86.1 4.2 9.7 Fire room 8; 92 86.1 -9.7 -4.3 Fire room 7; 86 80.1 4.2 9.7 Fire room 6; 86 80.1 -9.7 -4.3 Fire room 5; 80 74.1 4.2 9.7 Fire room 4; 80 74.1 -9.7 -4.3 Fire room 3; 74 68 4.2 9.7 Fire room 2; 74 68 -9.7 -4.3 Fire room 1
engine: 92 76.1 -4.2 4.1 After machinery space; 75 60.1 -4.2 4.1 Forward machinery space
magazine: 55 48.1 3.7 8.6 40 mm magazine; 21.1 20 -4.9 -3.8 Cartridge locker
handing: 53 50.9 7 8.8 40 mm handling room
generator: 43 37.1 .1 3.2 Diesel generator room
gas: 24 21.2 -5.5 -3.7 Diesel oil for motor boats; 9 5 -1.8 1.8 Gasoline stowage`,
  bottom:`void: 138 135 -1.2 1.2 Void; 135 131 -3.4 3.4 Void; 131 127 -5.4 5.4 Void; 127 124 .1 5.3 Void; 127 124 -5.3 -.1 Void; 124 120 .1 5.9 Void; 124 120 -5.9 -.1 Void; 120 115 .1 7 Void; 120 115 -7 -.1 Void; 115 109 .1 9.2 Void; 115 109 -9.2 -.1 Void; 93 92 -5.8 5.8 Cofferdam; =92 86 4.3 9.4 Void; =86 80 4.3 9.4 Void; =80 74 4.3 9.4 Void; =74 68 4.3 9.4 Void; =68 60 4.3 9.3 Void; 92 84 -4.2 4.2 Void; 90 88 .6 2 Void around sea chest; 91 89 -2 -.6 Void around sea chest; 84 76 -4.2 4.2 Void; 83 81 2 4.2 Void around sea chest; 78.5 76 -2.1 0 Void around sea chest; 76 75 -4.2 4.2 Cofferdam; 75 68 -4.2 4.2 Void; 75 73 2 4.2 Void around sea chest; 68 60 -4.2 4.2 Void; 66 62 0 2 Void around sea chest; 63 62 -2.1 0 Void around sea chest; 60 59 -5.9 5.9 Cofferdam; 48 43 -9.1 9.1 Void; 37 31 -6.9 6.9 Void; 24 20 -6.7 6.7 Void; 20 15 -5.2 5.2 Void; 15 9 -3.5 3.5 Void
water: 109 103 -8.7 8.7 Fresh water; 103 97 -9.2 9.2 Reserve feed water; 97 93 -9.3 9.3 Reserve feed water; 82 80 -4.2 -2.1 Sump tank; 59 55 -9.1 9.1 Reserve feed water; 55 48 -8.7 8.7 Reserve feed water; 43 37 -8.2 8.2 Fresh water; 31 24 -5 5 Fresh water
lift: 48 47 -1.6 0 Log trunk`
}
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,list])=>[deck,list.split('\n').flatMap(l=>{const [id,rest]=l.split(': ');return rest.split('; ').flatMap(r=>{const both=r[0]==='=',[a,b,y,y2,...name]=r.slice(both).split(' '),n=name.join(' ');return [[id,+a,+b,+y,+y2,n],...both?[[id,+a,+b,-y2,-y,n]]:[]]})})]))
