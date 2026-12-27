/**
 * The rooms of the San Francisco, read from sheets 5 to 12 of her plans. A line holds the rooms of one kind, each as frame aft and forward,
 * metres from the middle at starboard and at port (negative is starboard), name as on the plan. = stands for one room on each side.
 */
const text={
  fire:`control: 51.6 47.6 -1.9 1.9 Forward fire control station`,
  lookout:`bridge: 52.8 51.2 .4 1.9 Navigator’s emergency cabin
service: 52.8 52 -1.9 .3 Emergency toilet
control: 51.9 48 -1.9 1.9 Battle lookout station`,
  nav:`captain: 54.4 52.7 .8 2.7 Captain’s emergency cabin
service: 52.6 51.9 .8 2.7 Emergency toilet
control: 54.4 51.9 -2.8 .7 Radar room
bridge: 51.8 48.9 -2.8 2.7 Chart room; 48.8 46 -2.4 2.4 Pilot house`,
  signal:`magazine: 54.5 52.9 .1 1.7 20 mm ready service; 54.5 52 -2.7 0 40 mm ready service
admiral: 52 48.9 -2.7 2.6 Flag plot; 48.8 47 -1.6 1.5 Admiral’s emergency cabin; 46.9 46 -1 1 Admiral’s emergency toilet`,
  director:`control: 112.8 109.9 -2.1 2 After fire control station; 109.8 106.7 -1.9 1.9 Secondary conning station`,
  stowage:`stores: 56.7 54.2 -3.7 3.4 Stowage space; 51.9 49.1 .1 2.4 Special stores; 51.9 49.1 -2.6 0 Special stores; 49 45.5 -3.3 3.1 Stowage space
radio: 54.1 52 -3.7 3.4 Radio supply stowage`,
  comm:`offices: 56.5 55.1 -2.9 2.5 Captain’s office
blower: 55 53.7 1.4 2.5 Air trunk, fire room 1; 55 53.7 -2.9 -1.6 Air trunk, fire room 1
radio: 51.8 50.1 2 3.4 Main communication station; 51.8 48.9 -.3 1.8 Coding room; 51.8 48.9 -3.7 -.4 Main communication station; 50 48.9 2 3.4 Radio central; 48.8 45.5 -3 2.8 Radio central`,
  roof:`control: 112.4 110.1 -2.2 2 Battle lookout station; 109 106.5 -2.4 2.3 Auxiliary combat information centre
passage: 110 109 -2.2 2 Passage`,
  transmitter:`radio: 109.9 106 -3.6 3.6 Radio transmitter room
passage: 112.4 110 -2.8 2.8 Passage`,
  middle:`passage: 112.4 110.1 -2.9 2.7 Passage
service: 110 106 -5.2 5.2 Crew’s toilets and washroom
magazine: =105.6 102.1 5.5 7 40 mm ready service
crane: 102 100.1 7.2 8.5 Crane foundation
galley: 100 96.1 6.6 8.5 Potato stowage
stores: 100 96.1 -8.6 -6 Aviation storeroom; =87.4 84.6 6.3 8.6 Aviation storeroom
hangar: 105.4 96.1 -5.4 5.4 Hangar, upper part
blower: 96 94.6 5.9 7.2 After engine room exhaust; 96 94.6 -7.2 -5.9 After engine room air supply; 87.2 84.8 5.4 6.2 Forward engine room exhaust; 87.2 84.8 -6.3 -5.5 Forward engine room air supply`,
  upper:`shops: 82.4 81.9 -1.4 1 Electrical workshop
stores: 82.4 81.9 -2.8 -1.5 Electrical locker; 36.1 35.1 1.5 3.5 Boatswain’s locker; 36.1 35.1 -2.6 -1.7 Gun gear; 36.2 35.1 -3.8 -2.7 Deck gear locker
blower: =80.4 79.3 1.4 2.9 Air trunk, fire room 4; =68.9 67.8 1.4 2.8 Air trunk, fire room 3; =66.6 65.5 1.4 2.8 Air trunk, fire room 2; =54.9 53.8 1.4 2.8 Air trunk, fire room 1; =54 53.1 3.6 4.8 Air trunk, evaporator room; 35 33 -2.4 2.4 Blower space
generator: 80.4 79.3 -1.4 1.3 Generator room
uptake: 77.1 71.3 -2.7 2.5 Funnel, after; 63 57.3 -2.7 2.5 Funnel, forward
crew: 67.7 66.7 .1 2.8 Band room; 68.9 65.5 .1 1.3 Band room
passage: 68.9 65.5 -1.4 0 Passage; 53 48.6 .5 2.5 Passage; 53 48.6 -2.9 -1.9 Passage; 48.5 46.6 1.6 2.6 Passage
galley: 56.5 55.3 -2.8 2.8 Officers’ galley; 55.2 53.9 -1.4 1.3 Officers’ galley
officers: 54 50.9 4.8 5.8 First lieutenant’s stateroom; 53 50.9 2.6 4.7 First lieutenant’s stateroom; 53 48.6 -6.1 -3 Executive officer’s cabin; 50.6 49 -1.8 .4 Wardroom officers’ toilet
admiral: 50.8 48.6 2.6 5.8 Chief of staff’s stateroom; 48.5 42.1 2.7 5.7 Admiral’s cabin; 42 38.1 3.2 5.7 Admiral’s stateroom; 38 36.2 3.1 5 Admiral’s bath
mess: 48.5 46.5 -2.4 1.5 Captain’s and admiral’s pantry
captain: 48.5 42.1 -6 -2.8 Captain’s cabin; 42 38.1 -5.9 -3.2 Captain’s stateroom; 38 36.3 -5.3 -3.2 Captain’s bath
control: 46.4 42.1 -2.7 2.6 Combat information centre; 42 40.3 -2.7 2.6 Combat information centre`,
  main:`passage: 112.4 110.1 -2.8 2.8 Passage; =82 81.2 1.7 4 Stairs; 82 81.2 -.5 .4 Dumbwaiter; 76 63.1 -4.8 -2.9 Passage; 72 63.1 2.8 3.9 Passage; =63 53 2.4 3.8 Passage; 53 50.8 -2.6 3.4 Passage; 42 34 -3.5 3.4 Passage; 34 28.7 -1.2 1.7 Passage; 15 12 -.5 1.8 Passage
shops: 110 106 .8 5.2 Carpenter’s shop; 100 96.1 6.8 8.7 Motor boat engine repair space; 100 96.1 -8.7 -6.2 Aviation workshop; 87.5 84.7 7 8.5 Aviation workshop; 70.7 67.1 -2.7 2.6 Blacksmith’s, copper and welding shop; 68 64.6 -8.7 -4.9 Electrical workshop
service: 110 106 -5.2 .7 Crew’s washroom; 81.1 80.5 2.3 4 Wash-deck gear; 73.4 72.1 7.2 8.7 Ship’s service stores; 66.6 64.5 -1.4 1.3 Post office; 16.9 15.1 -1.6 1 Officers’ showers
hangar: 105.9 96.1 -5.9 5.9 Hangar
stores: 104.4 101.1 6.3 8.4 Stores; 101.9 101 -8.6 -7.3 Lobby; 80.4 79.7 4.8 6 Gear locker; 79.6 78.9 4.8 6 Inflammables locker; 81.1 80.5 -4.2 -2.3 Boatswain’s locker; 80.4 79 -6 -5 Inflammables locker; 75.1 73.5 7.2 8.7 Stores; 76 71.1 -8.7 -7.1 Lumber rack; 64.5 63.1 -8.7 -6.9 Electrical stores; 27 26 4.4 4.9 Locker; 25.9 25 4.4 4.8 Cleaning gear locker; 21.5 16.7 2.5 4.1 Wardroom stores; 16.6 15.1 2 3.7 Captain’s stores; 15 12.1 1.9 3.3 Wardroom trunk store; 15 12.1 -2.9 -.6 Canvas and awnings; 12 9.1 -2.3 2.4 Stores; 9 4.1 -1.8 .9 Bulk stores; 8 4.1 1 1.9 Special stores; 4 1 -1 1 Paint mixing room
crane: =101 100.1 7.3 8.7 Crane foundation
blower: 96 94.6 6 7.9 After engine room exhaust; 96 94.6 -7.2 -6 After engine room air supply; 87.3 84.9 5.3 6.9 Forward engine room exhaust; 87.3 84.9 -6.4 -5.4 Forward engine room air supply; =80.4 79.3 1.4 2.7 Air trunk, fire room 4; =68.9 67.7 1.4 2.8 Air trunk, fire room 3; =66.6 65.5 1.4 2.8 Air trunk, fire room 2; =54.9 53.8 1.4 2.8 Air trunk, fire room 1; =53 51.6 3.7 4.8 Air trunk, evaporator room
offices: 87.5 84.7 -8.5 -6.5 Quarterdeck office; 71 68.1 -8.7 -4.9 Executive officer’s office
galley: 82 77.1 -6.1 6 Crew’s galley; 76 73.1 2.4 4.7 Potato peeling room; 76 72.1 -4.7 -2.4 Butcher’s shop; 72 68.1 4.9 8.7 Provision issue room; 68 66.4 4.2 8.7 Bread room; 66.3 63.1 4 8.7 Bakery; 67.6 66.7 1.5 2.7 Bake stores
uptake: 77.1 71.2 -2.3 2.3 Funnel uptake, after; 63 57.1 -2.3 2.2 Funnel uptake, forward
switches: 64.5 63.1 -6.8 -4.7 Battery charging room
admiral: 63 59.3 3.9 8.6 Flag office
officers: 59.1 57.1 3.8 8.5 Wardroom stateroom 124; 57 55.1 4.2 8.4 Chief engineer’s stateroom; 55 53.1 4 8.4 Gunnery officer’s stateroom; 63 55.1 -8.6 -4 Aviators’ quarters; 55 53.1 -8.5 -4 Stateroom 121; 55.5 53 -1.4 1.3 Wardroom officers’ washroom; 53 50.6 4.9 8.2 Wardroom stateroom 118; 50.5 48.6 3.5 8.1 Wardroom stateroom 116; 53 50.6 -8.3 -5 Wardroom stateroom 119; 50.5 48.6 -8.2 -3.7 Wardroom stateroom 117; 42 40.4 3.5 7.2 Wardroom stateroom 114; 40.3 38.1 4.2 7.1 Wardroom stateroom 112; 38 35.8 4.1 6.8 Wardroom stateroom 110; 35.7 34.1 3.3 6.4 Wardroom stateroom 108; 42 40.4 -7.2 -3.6 Wardroom stateroom 115; 40.3 38.1 -7 -4.2 Wardroom stateroom 113; 38 35.8 -6.7 -4 Wardroom stateroom 111; 35.7 34.1 -6.3 -3.2 Wardroom stateroom 109; 34 32.1 1.8 6.2 Wardroom stateroom 106; 32 30.1 1.8 5.8 Wardroom stateroom 104; 30 27.2 1.7 5.3 Wardroom stateroom 102; 34 32.1 -6.2 -1.8 Wardroom stateroom 107; 32 30.2 -5.9 -1.8 Wardroom stateroom 105; 30 28 -5.6 -1.3 Wardroom stateroom 103; 26 22.7 -5.1 -2.9 Wardroom stateroom 101; 22.6 16 -4.4 -1.8 Wardroom officers’ toilets
mess: 50.7 48.1 -2.5 2.6 Wardroom pantry; 48.5 42.1 -3.5 8 Wardroom mess; 48.5 42.1 -8 -3.6 Wardroom lounge
magazine: 24.9 21.6 3.3 4.7 Pyrotechnics locker
windlass: 22.6 17 -1.7 2.2 Windlass machinery room`,
  second:`service: 146 141 -4 4 Chief petty officers’ washroom; 103 101 4.9 8.9 Ship’s store; 96 92 5.2 9 Tailor shop; 103 100.5 -1.5 3.3 Soda fountain; 103 100.5 -3.4 -1.6 Ship’s service store; 103 101.1 -8.8 -6.1 Barber shop; 100 97.2 -8.9 -6.1 Barber shop; 75 67.5 4.8 9 Laundry; 70 69.2 -1.8 1.6 Washroom; 69.1 67.1 -1.1 1.1 Showers; 65.3 64.2 .1 3.4 Laundry sorting room; 67 64.2 -1.1 0 Mess attendants’ washroom; 56 53.1 -1.2 1.2 Crew’s W.C.
crew: 141 135.5 -5.6 5.6 Chief petty officers’ quarters; 128 119.1 -8 8 Crew’s space; 119 110.1 -8.5 8.5 Crew’s space; 110 103.1 -8.8 8.8 Crew’s space; 53 48.6 -8.2 8.2 Marines’ quarters
magazine: =135.4 134 2.5 6 Clipping room
stores: 135.4 134 -2.4 2.4 Lobby; 131 129.6 -6.7 -2.5 Chief petty officers’ stores; 100.9 100 6.2 9 Lamp room; 100 96.1 6.4 9 Clothing stores; 101 100.1 -8.9 -7.3 Ship’s carpenter’s locker; 96 93.4 -9 -7.3 Engineer’s store; 81 79.6 -8.9 -6.6 Engineer’s tool issue room; 48.5 46.1 3.3 8 Armoury; 46 43.1 3.3 5.9 Ordnance stores; 45 43.1 6 7.6 Powder testing room; 26 23.1 -4.4 -2.9 Warrant officers’ storeroom; 28 26.1 3.3 4.6 Cleaning gear locker; 12 8.1 -2 2 Special stores; 8 4.1 -1.5 1.4 Paravane spare parts
mess: 134 131.1 -6.4 6.4 Chief petty officers’ mess; 131 128 0 6.8 Chief petty officers’ mess; 129.5 128 -7 -2.5 Chief petty officers’ pantry; 100.4 92.1 -5.2 5.1 Crew’s mess; 92 81.1 -5 5 Crew’s mess; =92 87.1 5.1 9 Crew’s mess; =85 81.1 5.1 9 Crew’s mess; 36 34.1 2.5 5.9 Warrant officers’ pantry; 34 28.8 0 5.6 Warrant officers’ mess
passage: 131 128 -2.4 -.1 Passage; =81 67.1 3.5 4.7 Passage; =67 53.1 3.6 4.8 Passage; 48.5 40.1 -2.5 3.2 Passage; 40 36.1 -2.5 -.2 Passage; 36 34 -2.5 2.4 Passage; 34 28.5 -1.6 -.1 Passage; 23 12.1 -.6 .6 Passage
blower: 96 94.2 -7.2 -5.3 Air trunk, after engine room; =87 85.2 5.5 7.4 Air trunk, forward engine room; 81 79.1 -.1 3.5 Air trunk, fire room 4; 80.6 79 -3.3 -1.2 Air trunk, fire room 4; =69.1 67.6 1.2 3.2 Air trunk, fire room 3; =67 65.4 1.2 3.2 Air trunk, fire room 2; =55 53.5 1.3 3.1 Air trunk, fire room 1
cold: 87.8 86.2 7.6 9 Ice cream plant
shops: 87 85.1 -9 -7.5 Cobbler’s shop; 81 78.2 -1.1 -.2 Boilermakers’ workshop; 79.5 67.1 -9 -4.8 General workshop; 67 65 -8.9 -5 Midship repair station; 26 23.1 3.1 4.3 Forward repair station
galley: 81 75.1 4.8 9 Scullery
uptake: =78 74.7 1.2 3.2 Uptake, fire room 4; 78 74.4 -1.1 1.1 Drying room; =73.7 70.3 1.2 3.2 Uptake, fire room 3; 73.7 70.1 -1.1 1.1 Drying room; =64 60.7 1.2 3.2 Uptake, fire room 2; 64 60.4 -1.1 1.1 Drying room; =59.7 56.4 1.2 3.2 Uptake, fire room 1; 59.7 56.1 -1.1 1.1 Drying room
offices: 67 65.1 5.6 8.9 Receiving room; 65 58.2 4.8 8.9 Supply office; 64.9 61.6 -8.9 -4.9 Engineers’ office; 61.5 58.1 -8.8 -4.9 First lieutenant’s and damage control office; 58 56.1 -8.6 -4.9 Navigator’s and educational office; 56 55.1 -8.5 -4.9 Chaplain’s office; 55 53.1 -8.4 -6.5 First sergeant of Marines’ office; 58.1 53.1 4.9 8.6 Gunnery and aviation office
sick: 43 42 3.3 7 Treatment room; 41.9 40.1 3.3 6.9 Dental office; 48.5 45.1 -8 -2.6 Sick bay; 45 43.2 -7.5 -2.6 Sick bay; 43.1 41.1 -7.4 -4.8 Sick bay bath; 43.1 40.1 -4.7 -2.6 Sick bay; 41 40.1 -7 -4.8 Bacteriological laboratory; 40 36.1 2.5 6.8 Doctor’s office and dispensary; 40 38.6 -.1 2.4 Medical stores; 40 36.1 -6.8 -2.6 Operating room; 36 35.1 -6.4 -2.6 Sterilising room
officers: 35 30.1 -6.2 -1.7 Wardroom stateroom; 30 26.1 -5 -1.7 Warrant officers’ stateroom 209; 23 20.6 .8 3.9 Warrant officers’ stateroom 206; 23 20.6 -4 -.7 Warrant officers’ stateroom 207; 20.5 17 .7 3.4 Warrant officers’ stateroom 204; 16.9 12.1 1 2.8 Warrant officers’ stateroom 202; 20.5 18.1 -3.6 -.7 Warrant officers’ stateroom 205; 18 14.9 -3.2 -.7 Warrant officers’ stateroom 203; 14.8 12.1 -2.6 -.7 Warrant officers’ stateroom 201
void: 4 .5 -.7 .7 Void`,
  machine:`fireRoom: 81 74.1 -7.4 7.4 Fire room 4; 74 67.1 -7.4 7.4 Fire room 3; 67 60.1 -7.1 7.1 Fire room 2; 60 53.1 -6.4 6.4 Fire room 1
boiler: 78.2 74.7 .2 5 Boiler 8; 78.2 74.7 -5.1 -.3 Boiler 7; 73.6 69.9 .2 5 Boiler 6; 73.6 69.9 -5.1 -.3 Boiler 5; 64.2 60.5 .2 5 Boiler 4; 64.2 60.5 -5.1 -.3 Boiler 3; 59.4 55.8 .2 5 Boiler 2; 59.4 55.8 -5.1 -.3 Boiler 1
turbine: 102.9 92.1 0 7 After engine room, port; 102.9 92.1 -7 0 After engine room, starboard; 91.9 81.1 0 7.4 Forward engine room, port; 91.9 81.1 -7.4 0 Forward engine room, starboard`,
  first:`stores: 144 141 -3.4 3.4 Special stores; 141 134.1 .5 4.9 Canvas and awnings; 141 134.1 -5 .4 Provisions, cased; 134 128.8 -6.5 6.5 Special stores; 128 122 5.6 7.4 Stores; 128 124.1 -7.4 -6 Mess kits; 124 122 -7.6 -6.6 Stores; 110 105.6 6.5 8.4 Stores; 110 105.6 5.4 6.4 Stores; 49.3 48 5.7 8 Lobby; 49 48 -8 -5.8 Lobby; =28 26.1 2.4 4.7 Ship’s store stores; =26 24.1 2.4 4.3 Ship’s store stores; 28 26.6 -2.4 2.3 Vestibule; 26.5 24.1 0 2.3 Special stores; 26.5 24.1 -2.4 -.1 Issue room; 20 17.1 -3.1 3.1 Special stores; 17 13.2 0 2.7 Provisions, bagged; 12 8.1 -1.7 1.7 Special stores
passage: 128.7 127.6 -.8 .6 Trunk to steering gear; 123 121.8 -2.6 -1.4 Trunk D-309; 104.3 103.1 -.8 .7 Trunk D-301; 51 49.6 -.7 .7 Trunk A-311
crew: 128 116.1 -5.9 5.5 Crew’s space; 121.9 116.1 5.6 7.4 Crew’s space; 121.9 116.1 -7.6 -6 Crew’s space; =116 110.1 5 7.8 Crew’s space; 110 103.1 -8.6 -3 Crew’s space; 48 40.1 -7.6 7.6 Crew’s space; =40 36.1 2.5 6.6 Crew’s space; 40 36.1 -2.4 1.5 Crew’s space; 36 28.1 -5.8 5.8 Crew’s space
cold: 116 111.6 1.3 4.8 Meat room; 111.5 110 0 4.8 Meat room; 116 111.6 -2.9 1.2 Fruit and vegetable room; 116 111.6 -4.8 -3 Butter and egg room; 111.5 110 -4.8 -.1 Cold room vestibule; 110 104.4 -2.9 3.1 Ice machine room
generator: 110 105.6 3.2 5.3 Emergency diesel generator room; 40 37.9 1.6 2.4 Emergency generator; 17 13.2 -2.7 -.1 Emergency diesel generator room
pumps: 105.5 103.1 3.2 8.6 Auxiliary distiller room; 53 48.1 -5.7 5.6 Evaporator room; 44 42 5.4 7.3 Pump room
oil: =103 99.1 7.6 8.8 Fuel oil; =99 96.1 7.7 8.9 Fuel oil; =96 92.1 7.7 9 Fuel oil; =92 88.1 7.8 9 Fuel oil; =88 85.1 7.8 9.1 Fuel oil; =85 81.1 7.8 9.1 Fuel oil; =81 74.1 7.8 9.1 Emergency fuel oil; =74 70.1 7.8 9.1 Emergency fuel oil; =70 67.1 7.8 9.1 Emergency fuel oil; =67 64.1 7.8 9 Emergency fuel oil; =64 60.1 7.7 9 Emergency fuel oil; =60 56.1 7.5 8.9 Emergency fuel oil; =56 54.1 7.4 8.7 Fuel oil
void: =54 53.1 7.3 8.5 Cofferdam; =22 20.1 2.4 3.5 Void; 8 4.1 -1.2 1.2 Void
blower: =81 78.8 5.7 7.7 Air lock; =69.3 67 5.7 7.7 Air lock; =67 64.8 5.7 7.7 Air lock; =55.5 53 5.6 7.3 Air lock
prison: 53 51 7.2 8.4 Cell; 53 51 5.7 7.1 Cell; 50.9 49.4 5.7 8.2 Prison
radio: 53 49.1 -8.4 -5.8 Emergency radio room
magazine: 24 22.1 .1 3.8 20 mm ammunition; 24 22.1 -3.8 0 Small arms and ammunition
chain: 22 20.1 .3 2.3 Chain locker; 22 20.1 -2.3 -.3 Chain locker
gas: 13.1 12 -2 2 Gasoline control station
water: 4 .5 -.6 .6 Peak tank`,
  platform:`stores: 143.5 141 -1.8 1.8 Special stores; =134 128.1 2.9 6.5 Special stores; 128 123.1 1.8 6.2 Special stores; 128 123.1 -6.2 -2.6 Special stores; =53 48.1 6.2 8.4 Marines’ stores; =48 44.1 6 7.8 Special stores; =44 40.1 5.4 7.2 Special stores; =40 34.1 4.4 6.6 Special stores; =34 28.1 3.7 5.4 Special stores; =28 22.1 3 4.3 Special stores; 12 10.1 -1.7 1.7 Special stores
void: 141 137.5 -2.4 2.4 Void; =137 134.1 2.9 5 Void; =54 53.1 7.3 8.6 Cofferdam; =22 20.1 2.5 3.4 Void
steering: 137.4 128.5 -2.7 2.7 Steering gear room
magazine: 128.4 124 .1 1.7 Catapult charges; 128.4 123.1 -1.7 0 40 mm magazine; 123.9 123.1 .1 1.7 40 mm handling room; 123 121.1 -1.2 2.2 40 mm magazine; 121 117.1 -2.8 2.8 8-inch powder handling room; 117 111.1 .1 1.9 8-inch powder magazine; 117 111.1 -1.9 -.1 8-inch powder magazine; 111 106.1 -1.8 1.8 5-inch anti-aircraft magazine; 106 104.1 -1.7 1.8 5-inch handling room; 47.5 46.1 2.3 3.6 Bombs and mine charges; 47.5 45.1 -1.9 2.2 5-inch handling room; 45 40.1 .1 5.2 5-inch anti-aircraft magazine; 45 40.1 -5 0 5-inch anti-aircraft magazine; =40 36.1 1.9 4.2 8-inch powder magazine; 40 36.1 -1.7 1.9 8-inch powder handling room; 36 32.1 .1 3.8 40 mm magazine; 36 32.1 -3.7 0 8-inch powder magazine; 32 28.1 -3 3.1 8-inch powder magazine; 28 27.1 1.9 2.9 Bomb fuses; 28 24.1 -2.7 1.8 8-inch powder handling room; 24 22.1 -2.4 2.4 8-inch powder magazine
passage: 123 121.1 -2.5 -1.3 Trunk D-407; 104 103.1 -1.7 1.8 Trunk D-401
oil: =123 119.1 3.4 7.1 Fuel oil; =119 115.1 3.9 7.7 Fuel oil; =115 110.1 4 8.3 Fuel oil; =110 106.1 4 8.7 Fuel oil; =106 103.1 4 8.9 Fuel oil; =103 99.1 7.4 8.8 Fuel oil; =99 96.1 7.8 9 Fuel oil; =96 92.1 7.9 9.2 Fuel oil; =92 88.1 7.9 9.2 Fuel oil; =88 85.1 7.9 9.2 Fuel oil; =85 81.1 7.9 9.2 Fuel oil; =81 78.1 7.9 9.2 Emergency fuel oil; =78 74.1 7.9 9.2 Emergency fuel oil; =74 70.1 7.9 9.2 Emergency fuel oil; =70 67.1 7.9 9.2 Emergency fuel oil; =67 64.1 7.8 9.1 Emergency fuel oil; =64 60.1 7.7 9.1 Emergency fuel oil; =60 56.1 7.5 9 Emergency fuel oil; =56 54.1 7.4 8.8 Emergency fuel oil
switches: 119.6 117.2 -.5 .6 Electrical compartment; 47.5 45.1 3.7 5.7 Battery room; 46 45.1 2.3 3.6 Electrical compartment; 27 26.1 1.9 2.8 Electrical compartment
shafts: 104 103.1 1.9 3.4 Shaft alley, port; 104 103.1 -3.3 -1.8 Shaft alley, starboard
blower: =81 80.1 5.7 7.8 Air lock; =67.9 67 5.7 7.8 Air lock; =67 66.1 5.7 7.8 Air lock; =54 53 5.1 7.2 Air lock
control: 53 47.6 2.3 5.8 Interior communication room; 53 47.6 -1.6 2.2 Central station; 53 47.6 -5.7 -1.7 Plotting room; 47.5 45.1 -5.4 -2 Anti-aircraft switchboard room
chain: 22 20.5 -2.2 2.4 Chain locker
pumps: 20 17.6 -2.6 2.7 Pump room
gas: 17.4 12.7 .1 1.9 Petrol tank, aircraft; 17.4 12.7 -1.9 -.1 Petrol tank, boats
water: 10 8.1 -1.3 1.3 Fresh water; 8 4.1 -1.1 1.1 Fresh water; 4 .5 -.6 .6 Peak tank`,
  hold:`void: 134 128.1 -3 3 Void; 128 123.1 -2.6 2.6 Void; =54 53.1 6.3 7.6 Cofferdam; 53 52.6 -6.8 6.8 Cofferdam; 46 45.1 1.6 5.4 Sea chest trunk; 40 39.1 -3.8 -.7 Sea chest trunk; =30.5 28.1 3.1 4.2 Void; =28 20.1 2.9 3.6 Void
oil: =123 119.1 1.7 3.6 Fuel oil; 123 119.1 -1.6 1.6 Fuel oil; =119 115.1 1.7 4.6 Fuel oil; 119 115.1 -1.6 1.6 Fuel oil; =115 110.1 3.4 5.9 Fuel oil; =110 106.1 3.3 6.6 Fuel oil; =106 103.1 3.3 7.2 Fuel oil; 115 111.1 -1.7 1.7 Fuel oil; =103 99.1 6.2 7.6 Fuel oil; =99 96.1 6.7 7.9 Fuel oil; =96 92.1 7 8.2 Fuel oil; =92 88.1 7.2 8.4 Fuel oil; =88 85.1 7.4 8.6 Fuel oil; =85 81.1 7.5 8.6 Fuel oil; =81 78.1 7.5 8.6 Emergency fuel oil; =78 74.1 7.5 8.6 Emergency fuel oil; =74 70.1 7.5 8.6 Emergency fuel oil; =70 67.1 7.4 8.5 Emergency fuel oil; =67 64.1 7.3 8.4 Emergency fuel oil; =64 60.1 7.1 8.2 Emergency fuel oil; =60 56.1 6.7 7.9 Emergency fuel oil; =56 54.1 6.4 7.7 Emergency fuel oil; =52.5 48.1 3.1 6.7 Fuel oil; 52.5 48.1 .1 3 Fuel oil; 52.5 48.1 -3 -.1 Fuel oil; =48 44.1 2.8 6.3 Fuel oil; 48 44.1 .1 2.7 Fuel oil; 48 44.1 -2.7 -.1 Fuel oil; 44 40.1 .1 5.7 Fuel oil; 44 40.1 -5.7 -.1 Fuel oil; 40 34.1 .1 5.2 Fuel oil; 40 34.1 -5.2 -.1 Fuel oil; =34 30.6 1.6 4.6 Fuel oil
shafts: =115 103.1 1.8 3.2 Shaft alley
switches: 111 107.6 -1.7 1.7 Battery room
gyro: 107.5 103.1 -1.7 1.7 Gyrocompass room
blower: =81 80 5.7 7.4 Air lock; =67.9 67 5.7 7.3 Air lock; =67 66.1 5.7 7.2 Air lock; =53.9 53 5.2 6.2 Air lock
magazine: 34 30.6 -1.5 1.5 40 mm magazine; 30.5 28.1 .9 3 40 mm magazine; 30.5 28.1 -1.2 .8 40 mm magazine; 30.5 28.1 -3.1 -1.3 40 mm magazine; 28 26.1 1.4 2.9 40 mm magazine; 26 24.1 1.4 2.8 40 mm magazine; 28 24.1 -.3 1.3 Bomb magazine; 28 26.1 -2.9 -1.3 Powder magazine; 27 24.1 -1.2 -.4 Bomb magazine; 24 22.1 -2.7 2.7 20 mm ammunition; 22 20.1 -2.5 2.5 20 mm ammunition
pumps: 20 17.6 -2.5 2.5 Pump room
gas: 17.4 12.7 .1 2 Petrol tank, aircraft; 17.4 12.7 -2 -.1 Petrol tank, boats
control: 12 10.1 -1.7 1.7 Supersonic sound room
water: 10 8.1 -1.5 1.5 Fresh water; 8 4.1 -1.2 1.2 Fresh water; 4 .6 -.7 .7 Peak tank`,
  bottom:`void: 128 123.1 -1.4 1.4 Void; 101 99.1 0 1.7 Sea chest; 101 99.1 -1.7 0 Sea chest; =101 99.1 3.5 5.1 Sea chest; =96 93.1 1.8 3.5 Sea chest; =90 88.1 1.8 3.5 Sea chest; =90 88.1 5.2 6.7 Sea chest; =85 82.1 3.6 5.1 Sea chest; 81 80.1 -6.7 6.7 Cofferdam; =80 74.1 5.2 6.7 Cofferdam; =74 67.1 5.2 6.7 Cofferdam; =67 60.1 5.1 6.6 Cofferdam; =60 53.1 5 6.1 Cofferdam; 53 52.1 -5.3 5.3 Cofferdam; 30.5 28.1 -2.7 2.7 Void; 28 20.1 -2.3 2.3 Void
oil: 123 119.1 -1.7 1.7 Fuel oil; 119 115.1 -1.7 1.7 Fuel oil; 115 110.1 -3.3 3.3 Fuel oil; 110 106.1 -3.4 3.4 Fuel oil; 106 104.1 -3.4 3.4 Diesel oil; 104 103.1 0 3.4 Fuel oil; 104 103.1 -3.4 -.1 Diesel oil; =110 103.1 3.5 4.8 Fuel oil; 103 101.1 0 6.4 Fuel oil; 103 101.1 -6.4 0 Fuel oil; =101 99.1 1.8 3.4 Fuel oil; =101 97.1 5.2 6.5 Fuel oil; 99 97.1 0 5.1 Fuel oil; 99 97.1 -5.1 0 Fuel oil; 97 96.1 0 6.6 Fuel oil; 97 96.1 -6.6 0 Fuel oil; 96 93.1 0 1.7 Fuel oil; 96 93.1 -1.7 0 Fuel oil; =96 90.1 3.6 6.7 Fuel oil; 93 90.1 0 .7 Fuel oil; 93 90.1 -.7 0 Fuel oil; 90 88.1 0 1.7 Fuel oil; 90 88.1 -1.7 0 Fuel oil; =90 88.1 3.6 5.1 Fuel oil; 88 86.1 0 3.5 Fuel oil; 88 86.1 -3.5 0 Fuel oil; =88 85.1 3.6 6.7 Fuel oil; 86 81.1 0 3.5 Fuel oil; 86 81.1 -3.5 0 Fuel oil; =85 81.1 5.2 6.7 Fuel oil; 52 48.1 0 4.9 Fuel oil; 52 48.1 -4.9 0 Fuel oil; 48 44.1 0 4.5 Fuel oil; 48 44.1 -4.5 0 Fuel oil; 44 40.1 0 4 Fuel oil; 44 40.1 -4 0 Fuel oil; 40 34.1 0 3.6 Fuel oil; 40 34.1 -3.6 0 Fuel oil; 34 30.6 0 2.9 Fuel oil; 34 30.6 -2.9 0 Fuel oil
water: 93 92 .8 3.5 Sump tank; 80 74.1 0 5.1 Reserve feed water; 80 74.1 -5.1 0 Reserve feed water; 74 67.1 0 5.1 Reserve feed water; 74 67.1 -5.1 0 Reserve feed water; 67 60.1 0 5 Reserve feed water; 67 60.1 -5 0 Reserve feed water; 60 53.1 0 4.9 Reserve feed water; 60 53.1 -4.9 0 Reserve feed water`
}
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,list])=>[deck,list.split('\n').flatMap(l=>{const [id,rest]=l.split(': ');return rest.split('; ').flatMap(r=>{const both=r[0]==='=',[a,b,y,y2,...name]=r.slice(both).split(' '),n=name.join(' ');return [[id,+a,+b,+y,+y2,n],...both?[[id,+a,+b,-y2,-y,n]]:[]]})})]))
