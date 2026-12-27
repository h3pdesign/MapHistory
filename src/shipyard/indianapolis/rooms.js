/**
 * The rooms of the Indianapolis, read from sheets 2 to 4 of her plans of January 1945. A line holds the rooms of one kind, each as frame aft, frame forward,
 * metres from the middle at starboard and at port (negative is starboard), name as on the plan.
 */
const text={
  fire:`control: 54.3 50.8 -2.1 2.1 Forward fire control station`,
  nav:`captain: 53.8 52.1 0.6 2.6 Captain’s emergency cabin; 53.8 52.1 -2.6 -0.6 Navigator’s emergency cabin
bridge: 52.1 50.9 -2.6 2.6 Chart house; 50.9 49.9 -2.6 1.1 Chart house; 48.5 45.1 -2 2 Open bridge
service: 50.9 49.9 1.2 2.6 W.C.`,
  signal:`control: 55.2 52.8 0.1 2.4 Combat information centre; 55.2 52.8 -2.4 0 Plotting room
officers: 52.8 51.1 0.3 2.4 Emergency cabin
bridge: 52.8 49.7 -2.4 0.2 Flag chart room; 51 49.8 1.3 2.4 Light lock; 48.9 46.8 -2 2 Pilot house
flags: 57.3 56.6 0.4 4 Flag rack; 57.3 56.6 -4 -0.4 Flag rack`,
  radio:`generator: 94 92 -2.4 2.4 Generator room
radio: 92 88.1 -3 3 Radio transmitter room
uptake: 88.7 84.4 -1.7 1.7 Smoke stack`,
  aft:`control: 102.2 99.1 -1.7 1.7 After fire control station`,
  comm:`generator: 94 92 -1.8 1.8 Radar generator room
radio: 92 89.2 -3 3 Radar room; 58.3 55.1 -5.6 -3.6 Radar room; 53 50.5 -3.6 1.8 Communication office; 52.9 50.5 1.9 3.6 Battery and coding room; 50.4 48.7 -3.6 3.6 Radio central; 48.7 47 -1.9 1.9 Radio central
uptake: 88.3 84.3 -1.7 1.7 Smoke stack; 62.5 58.4 -1.6 1.6 Smoke stack
crane: 82.8 80.9 -1.1 1.1 Aeroplane crane
magazine: 57 54.8 -2.4 2.4 40 mm clipping room; 56.6 55.1 3.6 4.9 20 mm clipping room
stores: 56.6 55.1 5 6.4 Deck gear locker
blower: 54 52.9 1.1 2.3 Ventilation trunk`,
  upper:`radio: 118.6 114.6 0 3 After radar room; 118.6 114.6 -3 -0.1 Radar work shop; 114.5 112.9 -2.4 2.2 Mark 28 radar control room; 91 89.5 0 2.3 Emergency radio station; 65.7 63.3 -0.4 2.4 Emergency radio room
shops: 112.8 111.2 -2.4 2.2 Ordnance workshop
magazine: 111.1 107.1 -1.6 1.6 20 mm clipping room; 95.9 93.7 6 8.4 40 mm clipping room; 95.9 93.7 -8.4 -6 40 mm clipping room
stores: 114.5 107.1 2.4 3.3 Oil hose stowage; 114.5 107.1 -3.4 -2.5 Oil hose stowage; 91 90.1 7 9 Radio store room; 91 89.5 -2.3 -0.1 Damage control locker; 51.1 50.3 -7.2 -3.4 Dirty linen locker; 37.4 36 0.1 2 Boatswain’s locker; 37.4 36 -2 0 Paravane gear locker
control: 107 104.3 -1.5 1.6 Auxiliary combat information centre; 102.1 100.2 0.1 1.6 Fire control power room; 102.1 100.2 -1.6 0 Fire control power room
blower: 103.9 102.2 -1.6 1.6 Ventilation trunks; 65 63.4 -2.3 -0.5 Fire room air intake; 57 55.3 -2.3 0.8 Fire room air intake; 35.9 33.9 -1.5 1.5 Blower room
handing: 98.4 97 3.6 4.2 5-inch hoist; 98.4 97 -4.3 -3.6 5-inch hoist; 92.1 91.6 3.8 5 5-inch hoist; 92.1 91.2 -5.4 -3.9 5-inch hoist; 44.3 43.1 -1.1 1.1 Handling room of turret 2
service: 96.8 95.6 1.5 4.2 Incinerator; 57 55.3 0.9 2.3 Shower; 55.2 54 0.1 2.3 Shower and W.C.; 55.2 54 -2.3 0 Officers’ W.C.
galley: 95.5 91.9 -1.5 1.4 Galley skylight; 52.7 48.3 0.1 2.3 Admiral’s pantry; 52.7 48.3 -2.3 0 Captain’s pantry
hangar: 91 90.1 3.7 6.9 Work bench of the airmen; 91 90.1 -6.9 -3.8 Work bench of the airmen; 89 80 2.4 9 Upper part of the hangar; 89 80 -9 -2.4 Upper part of the hangar
uptake: 89.4 83 -2.3 2.3 Uptakes 3 and 4; 63.3 57 -2.3 2.3 Uptakes 1 and 2
crane: 82.7 78.1 -2.3 2.3 Crane machinery
catapult: 70.4 67.8 5.7 8.7 Catapult foundation; 70.4 67.8 -8.9 -5.8 Catapult foundation
admiral: 65 62.9 3.4 7.2 Chief of staff’s stateroom; 62.9 61.8 3.4 5.2 Chief of staff’s bathroom; 62.9 61.8 5.3 7.2 Chief of staff’s cabin; 61.8 59 3.4 7.2 Chief of staff’s cabin; 58.9 57.2 3.4 7.2 Assistant chief of staff’s stateroom; 54.9 53.2 3.4 7.2 Force gunnery officer’s stateroom I; 53.1 51.2 3.4 7.2 Flag secretary’s stateroom H; 50.3 48.1 3.4 7.1 Flag lieutenant’s stateroom J; 48 43.1 0.3 7 Admiral’s cabin; 43 41.5 1.6 7 Admiral’s stateroom; 41.5 38.5 2.6 5.4 Admiral’s stateroom; 38.4 36.6 2 4 Admiral’s bath; 50.2 48.1 -4.9 -3.4 Force material officer’s stateroom P; 50.2 48.1 -7.1 -5 Force material officer’s stateroom P
officers: 57.1 55 3.4 7.2 Staff officer’s stateroom G; 65 63 -7.2 -3.4 Executive officer’s cabin; 62.9 60.7 -4.9 -3.4 Executive officer’s bathroom; 62.9 60.7 -7.2 -5 Executive officer’s stateroom; 60.6 58.5 -7.2 -3.4 Gunnery officer’s stateroom A; 58.4 56.8 -7.2 -3.4 Navigating officer’s stateroom B; 56.7 55 -7.2 -3.4 Supply officer’s stateroom D; 54.9 53.2 -7.2 -3.4 First lieutenant’s stateroom C; 53.1 51.2 -7.2 -3.4 Engineer officer’s stateroom E
captain: 48 43.1 -7 0.2 Captain’s cabin; 43 41.5 -7 -1.6 Captain’s stateroom; 41.5 38.5 -5.4 -2.6 Captain’s stateroom; 38.4 36.6 -4 -2 Captain’s bath`,
  main:`service: 118.6 117.4 -1.5 1.6 Showers; 117.4 114.2 -3.2 3.2 Crew’s wash room; 114 108.7 -3.3 3.2 Crew’s W.C.; 30 28.1 3.1 5.7 Wardroom W.C. and wash room; 30 28.1 -3.7 -2 Wash room; 13.9 10 1.1 2.6 Officers’ W.C.; 13.9 10 -2.7 -1.2 Officers’ showers
blower: 114 113.2 2.5 3.2 Ventilation trunk; 108.7 107.8 1.6 3 Evaporator room supply; 106.9 106 -4 -2.4 Evaporator room exhaust; 104 103 1.7 2.9 Engine room exhaust; 104 103 -2.3 -1.1 Engine room exhaust; 102.9 102 -2.3 2.9 Blower room; 92.9 92.1 3.7 4.8 Engine room supply; 92.9 92.1 -4.7 -3.6 Engine room exhaust; 91 89.3 -2.3 2.3 Fire room air intake 4; 81.9 78 -2.3 2.3 Fire room air intake 3; 77.9 77 -1.3 1.3 Engine room exhaust; 70.4 67.8 5.7 7.1 Engine room air supply; 70.4 67.8 -6.9 -5.6 Engine room air supply; 65 63.4 -2.3 2.3 Fire room air intake 2; 36 34.1 -1.7 2.1 Ventilation system
stores: 108.4 106.1 0.5 3 Boatswain’s locker; 106.4 102.2 3.1 4.1 Sheet metal stowage; 92.1 91.1 8.4 9.2 Gear locker; 91 90 8.4 9.2 Foamite locker; 89 87.1 8.4 9.2 Gear lockers; 91 90 -9.2 -8.4 Gear locker; 89 83.4 2.4 3.6 Side ladder stowage; 89 83.4 -3.3 -2.4 Side ladder stowage; 70.4 67.8 7.2 8.8 Fire and rescue outfit locker; 28 27.1 4 5.6 Ship’s service store room; 1.9 -1 -0.6 0.6 Paint mixing room
galley: 108.4 104 -2.3 0.4 Vegetable locker; 106 104 0.5 3 Vegetable locker; 108 107.1 6.8 8.9 Garbage grinder; 106.4 104.8 6.2 9.1 Butcher shop; 95 94.3 -9.1 -6 Shelves of the issuing room; 94.2 92 -8.4 -6.5 Commissary issuing room; 100 96.9 -3.5 3.6 Bakery; 96.9 94.6 -3.5 3.6 Officers’ galley; 94.5 91.1 -3.5 3.6 Crew’s galley; 52.9 50.1 2.5 8.7 Wardroom pantry
shops: 105.9 104 -4 -2.4 General tool room; 104.7 101.1 6.1 9.1 Repair shop; 101 99.2 6.1 9.1 Oil king’s locker; 99.1 96.5 6.1 9.1 Metalsmith shop; 96.4 93.8 6.1 9.2 Carpenter shop; 93.7 92.2 7.2 9.2 Carpenter shop; 106.9 99.8 -9.1 -6 Shipfitter’s workshop; 99.7 98.9 -9.1 -6 Battery charging room; 98.8 95.1 -9.1 -6 Electrical repair shop
magazine: 89.9 89.1 8.4 9.2 Gun cotton locker; 89.9 89.1 -9.2 -8.4 Gun cotton locker; 27 25.7 3.6 5.5 Pyrotechnics
handing: 98 97 3.7 4.4 5-inch hoist; 98 97 -4.3 -3.6 5-inch hoist; 92 91.5 3.8 5.2 5-inch hoist; 92 91.5 -5.1 -3.7 5-inch hoist; 31.7 30 -0.3 1.3 Powder handling room; 25 23.2 -0.9 0.4 Powder handling room
uptake: 89.2 82 -2.3 2.3 Boiler casing 3 and 4; 63.3 54.1 -2.3 2.3 Boiler casing 1 and 2
hangar: 89 80.1 3.7 8.3 Port hangar; 89 80.1 -8.3 -3.4 Starboard hangar
offices: 70.4 67.8 -8.8 -7 Deck office; 65 63 4.2 9 Executive officer’s office; 62.9 61.1 4.2 9 First lieutenant’s office; 61 59.2 4.2 9 Gunnery office; 59.1 57.1 4.2 8.9 Captain’s office; 65 61.1 -9 -4.6 Supply office; 61 59.2 -9 -3.5 Disbursing office; 59.1 57.3 -6.5 -3.4 Annexe to the executive office; 59.1 57.3 -8.9 -6.6 General office; 57.2 50.1 -8.8 -3.4 General office
officers: 57 55 4.2 8.9 Staff officer’s stateroom W; 54.9 53 4.2 8.8 Staff officer’s stateroom X; 44 41.8 3.9 7.7 Staff officer’s stateroom Y; 41.7 40.2 3.9 7.5 Staff officer’s stateroom Z; 40 38 3.9 7.2 Staff officer’s stateroom AA; 37.9 36.1 3.6 6.9 Staff officer’s stateroom BB; 36 34.1 2.2 6.6 Staff officers’ stateroom CC; 34 32.4 2.2 6.4 Staff officers’ stateroom DD; 32.3 30.1 2.8 6.2 Staff officer’s stateroom EE; 44 41.8 -7.7 -3.9 Senior assistant engineer’s stateroom K; 41.7 40.2 -7.5 -3.9 Stateroom L; 40 38 -7.2 -3.9 Stateroom M; 37.9 36.1 -6.9 -3.6 Stateroom N; 36 34.1 -6.6 -1.8 Stateroom O; 34 32.4 -6.4 -2 Stateroom P; 32.3 30.1 -6 -0.4 Stateroom R; 30 28.1 -5.6 -3.8 Stateroom; 28 25.5 -5.4 -3 Stateroom; 25.4 19.7 -4.9 -1 Stateroom; 25.6 23.1 2.4 4.8 Staff officer’s stateroom FF; 23 20.1 1.2 4.4 Stateroom GG; 20 17 1.2 4 Stateroom HH; 16.9 14.1 1 3.6 Stateroom II; 19.6 17 -4 -1.1 Stateroom U; 16.9 14.1 -3.5 -0.6 Stateroom V
passage: 65 53.1 2.4 4.1 Passage; 65 53.1 -3.3 -2.4 Passage; 44 42.6 -3.8 3.8 Passage; 37.4 36.1 -3.5 3.5 Passage; 34 31.8 -1.9 2.1 Passage; 22.7 14.1 0.3 1.1 Passage; 13 11 -0.6 0.7 Hatch trunk
mess: 50 44.1 -7.9 8 Wardroom
windlass: 9.9 2 -1.4 1.4 Windlass room`,
  second:`service: 147.4 145.9 -1.3 1.3 Chief petty officers’ showers; 145.8 142.8 -2.5 2.5 Chief petty officers’ wash room and W.C.; 89 85.3 5.3 9.5 Firemen’s wash room; 85.2 84.4 5 9.5 Mess attendants’ wash room; 84.3 78.5 5 9.5 Petty officers’ wash room; 74 72.1 -9.4 -4.9 Library; 75.4 73.9 0.1 3.3 Ship’s store; 78 75.1 4.9 9.4 Barber shop; 75 66.2 6.9 9.4 Ship’s service store and soda fountain; 72 69 -9.3 -6.4 Post office; 69 66.4 -9.3 -6.4 Post office; 57.3 54.2 5.2 9 Photographic laboratory; 51.9 49.1 6.9 8.4 Tailor shop; 38 36 -7 -2.9 Warrant officers’ wash room and W.C.
magazine: 142.7 140.8 1.8 3.9 40 mm clipping room; 142.7 140.8 -4 -1.7 40 mm clipping room
passage: 142.7 140.8 -1.6 1.7 Passage; 92 78.2 3.9 4.9 Passage; 89.4 78.1 -4.6 -3.7 Passage; 35.9 33.1 -2.4 0 Passage; 33 30.1 -2.4 0.4 Passage; 22.2 15.8 0.1 1.1 Passage
crew: 140.7 135.9 -4.9 4.9 Chief petty officers’ quarters; 131.8 129 -0.9 6.9 Crew’s space; 128.9 125.1 3 7.4 Crew’s space; 124.9 114 1.4 8.4 Crew’s space; 124.9 114 -8.4 -0.5 Crew’s space; 73.8 66.1 -4.8 4.7 Crew’s space; 63.1 57.4 3.8 9.1 Crew’s space; 66 54.1 -9.1 -3.7 Marines’ quarters; 51.9 47.1 -2.9 6.1 Crew’s space; 47 42.1 -3.2 3.2 Crew’s space
mess: 135 131.9 -6 6 Chief petty officers’ mess room; 131.8 129 -6.8 -1 Chief petty officers’ mess; 113.9 107 -8.5 8.7 Crew’s mess; 106.9 104.1 2.5 9.1 Crew’s mess; 106.9 104.1 -9.1 -2.4 Crew’s mess; 101 95.1 1.7 9.2 Crew’s mess; 101 95.1 -9.2 -1.7 Crew’s mess; 99.4 95.1 -1.6 1.6 Service and steam tables; 95 92.1 -9.4 -6 Crew’s mess; 35.9 33.1 0.1 6.4 Warrant officers’ mess; 33 30.1 3.3 6 Warrant officers’ mess
stores: 128.9 128 -7 -4.6 Chief petty officers’ provisions; 114.9 114 -1.1 1 Damage control locker; 113.9 111.9 7.9 8.8 Diving gear; 104 103.3 7 9.2 Medical locker; 104 102 -9.3 -8.5 Table stowage; 94.4 92.8 6.8 9.3 Table stowage rack; 92 90.1 6.9 9.5 Ordnance stores; 90 89.1 6.4 9.5 Radio parts; 77.2 75 -9.4 -4.9 Armoury; 74.9 74.1 -7.6 -4.9 Rifle locker; 66 63.2 5 9.3 Small stores issuing room; 54.1 53 5.2 8.8 Optical stores; 52.9 52.1 5.2 8.8 Optical stores; 49 47.2 6.2 8.2 Tool locker; 39 38.1 4.8 7 Medical stores; 42 40.7 -2.8 0.6 Linen locker; 38 36 -2.8 0 Cleaning gear locker; 30 29.4 -5.6 -3.4 Linen locker; 29.3 28 -5.4 -4 Navigator’s stores; 13.2 10.1 -2.2 2.2 General store; 10 8.3 -1.6 1.7 General store; 8.2 4.4 -1.1 1.1 Special stores
galley: 127.9 125.1 -7.4 -4.6 Chief petty officers’ pantry; 106.9 104.1 -2.3 2.4 Mess gear disposal station; 104 101 -1 1.1 Scullery; 95 92.1 -3.5 3.8 Mess gear and issue room; 38 36 2.8 6.6 Warrant officers’ pantry
handing: 129.1 127.4 -0.4 1.3 Powder handling room; 122.6 120.8 -0.4 1.3 Powder handling room; 92 91.3 3.9 5.9 5-inch powder hoists; 92 91.3 -5.7 -3.6 5-inch powder hoists
radio: 113.9 112.4 -4.9 -3.7 Radar equipment locker
blower: 113.9 112.9 -3.6 -1.5 Ventilation unit; 104 101.6 2.7 4 Ventilation unit; 104 101.1 1.2 2.6 Engine room exhaust trunk; 104 101.1 -2.4 -1.1 Engine room exhaust trunk; 95 94.1 -5.8 -3.6 Ventilation unit; 94 92.1 -5.8 -3.6 Engine room supply trunk; 93.8 92.9 3.9 5.8 Ventilation unit; 92.8 92.1 3.9 5.4 Engine room supply; 92 89.6 0.1 3.7 Air intake 4; 92 89.6 -3.5 0 Air intake 4; 80.9 78.1 0.1 3.7 Air intake 3; 80.9 78.1 -3.6 0 Air intake 3; 78 75.4 -2.4 -0.1 Engine room exhaust; 78 75.5 0 2.4 Engine room exhaust; 70.4 69.1 5.5 6.8 Engine room supply; 69 66.2 4.8 6.8 Ventilation unit; 70.4 69.1 -6.3 -4.9 Engine room supply; 66 63.5 0.1 3.7 Air intake 2; 66 63.5 -3.6 0 Air intake 2; 54.8 52.1 0.1 3.7 Air intake 1; 54.8 52.1 -3.6 0 Air intake 1
uptake: 89.5 85.1 0.1 3.7 Drying room 4; 89.5 85.1 -3.5 0 Drying room 4; 85 81 0.1 3.7 Drying room 3; 85 81 -3.6 0 Drying room 3; 63.4 59.1 0.1 3.7 Drying room 2; 63.4 59.1 -3.6 0 Drying room 2; 59 54.9 0.1 3.7 Drying room 1; 59 54.9 -3.6 0 Drying room 1
shops: 92 78.2 -9.5 -4.7 General workshop; 81 78.1 -7.6 -4.8 Desk and tool room
offices: 78 77.3 -9.5 -4.9 Mimeograph room; 78 75.4 -3.6 -2.5 Master at arms; 27.9 25.7 -5.2 -3.4 Confidential publications; 22.2 19.3 -3.9 -0.7 Staff office
officers: 54 52.1 -8.8 -6 Sergeant’s office of the marines; 33 30.8 0.5 3.2 Stateroom; 35.9 33.1 -6.6 -3 Stateroom JJ; 33 30.1 -6 -2.5 Stateroom KK; 30 25.7 3.1 5.3 Warrant officers’ stateroom 2; 25.6 22.3 1.4 4.6 Radio electrician’s stateroom 4; 22.2 19.3 1.2 3.8 Boatswain’s and gunner’s stateroom 6; 19.2 16.3 1.2 3.2 Warrant officers’ stateroom 8; 15.7 13.3 0.1 2.6 Warrant officers’ stateroom 10; 25.4 22.3 -4.6 -0.7 Chief warrant officer’s stateroom 1; 19.2 16.3 -3.2 -0.7 Warrant officers’ stateroom 5; 16.2 13.3 -2.7 -0.1 Warrant officers’ stateroom 7
sick: 51.9 50 -8.4 -5.6 Sick bay wash room and W.C.; 50.1 49.1 -5.5 -3.2 Isolation ward; 49 42.1 -8.2 -3.3 Sick bay; 47.1 42.1 3.3 8 Sick bay office and operating room; 42 39.1 2.8 7.2 Dental office; 42 38.1 -7.3 -2.9 Operating room; 40.6 38.9 -2.8 0.6 Sterilizing room
generator: 42 40.4 1.5 2.7 Radar generator room
void: 4.2 0.4 -0.4 0.4 Void`,
  first:`stores: 148 146.3 -1 1 General stores; 36 33 3.3 6.3 Provisions in bulk; 32.9 31.1 2 5.9 Provisions in bulk; 36 33.8 -6.3 1.9 Small stores and clothing issuing room; 33.7 31.1 -5.9 -1.4 Provisions and spare parts; 30 25.6 2.9 5.2 Main issue room annexe; 30 25.6 -2.8 2.8 Main issue room; 30 25.6 -5.2 -2.9 Main issue room annexe; 25.5 23.1 2.1 4.4 Main issue room annexe; 25.5 23.1 -4.6 -0.7 Main issue room annexe; 23 21.1 1 3.9 Peacoat locker; 21 18.1 1.3 3.5 Stores; 23 21.1 -1 0.9 Stores; 21 19 -1 1.2 Stores; 23 18.1 -3.8 -1.1 Stores; 18 16.1 0.8 3 Stores; 16 12.1 0.1 2.6 Ship’s store stores; 16.7 12.1 -2.9 0 Ship’s store stores; 11.9 8.1 0.9 1.9 Special stores; 11.9 8.1 -1.9 -1 Special stores; 8 4.1 -1.1 1.1 Special stores
prison: 146.3 145.4 0.4 2.2 Cell; 146.3 145.4 -2.2 -0.4 Cell
crew: 145.3 139.4 -4.6 4.6 Crew’s space; 139.2 132.4 -5.9 5.9 Crew’s space; 132.2 127 -6.7 6.8 Crew’s space; 126.9 121 -7.7 -3 Crew’s space; 114.1 104.1 -8.8 8.9 Crew’s space; 51.9 42.1 -8.3 8.3 Crew’s space; 42 36.1 2.8 7.1 Crew’s space; 42 36.1 -2.8 2.7 Crew’s space; 42 36.1 -7.1 -2.9 Crew’s space
service: 126.6 122.2 4.8 7.3 Laundry issuing room; 122.1 118 3.9 7.9 Laundry; 117.9 114.4 3.6 8.3 Laundry
cold: 120 118.1 -3.7 3.7 Butter and egg room; 118 114.3 2.2 3.6 Fruit room; 118 114.3 -3.7 2.1 Meat room; 121 114.3 -8.1 -3.8 Ice machine room
blower: 104 101.9 8.1 9.4 Shaft bearing space; 104 101.9 -9.4 -8.1 Shaft bearing space; 92 89 5.2 7.2 Air lock; 92 89 -7.2 -5.2 Air lock; 81 78 5 7.2 Air lock; 81 78 -7.2 -5 Air lock; 66 63 5 7.2 Air lock; 66 63 -7.2 -5 Air lock; 55 52.1 5 7 Air lock; 55 52.1 -7 -5 Air lock
oil: 101.8 100 8.2 9.5 Fuel oil; 101.8 100 -9.5 -8.2 Fuel oil; 99.9 96 8.2 9.5 Fuel oil; 99.9 96 -9.5 -8.2 Fuel oil; 95.9 92 7.4 9.6 Fuel oil; 95.9 92 -9.6 -7.4 Fuel oil; 91.9 88.1 7.3 9.6 Emergency fuel oil; 91.9 88.1 -9.6 -7.3 Emergency fuel oil; 88 85.1 7.3 9.6 Emergency fuel oil; 88 85.1 -9.6 -7.3 Emergency fuel oil; 85 82 7.3 9.6 Emergency fuel oil; 85 82 -9.6 -7.3 Emergency fuel oil; 81.9 78 7.4 9.6 Emergency fuel oil; 81.9 78 -9.6 -7.4 Emergency fuel oil; 77.9 74 7.7 9.6 Fuel oil; 77.9 74 -9.6 -7.7 Fuel oil; 73.9 70 8.2 9.6 Fuel oil; 73.9 70 -9.6 -8.2 Fuel oil; 69.9 66 7.9 9.5 Fuel oil; 69.9 66 -9.5 -7.9 Fuel oil; 65.9 59 7.5 9.3 Emergency fuel oil; 65.9 59 -9.3 -7.5 Emergency fuel oil; 58.9 52 7.1 8.9 Emergency fuel oil; 58.9 52 -8.9 -7.1 Emergency fuel oil
turbine: 103.9 92.1 0 7.3 Engine room C-2, port; 103.9 92.1 -7.3 0 Engine room C-2, starboard; 77.9 66.1 0 7.6 Engine room C-1, port; 77.9 66.1 -7.6 0 Engine room C-1, starboard
boiler: 90 85.7 0.2 5.3 Boiler 8; 90 85.7 -5.3 -0.2 Boiler 7; 84.5 80.3 0.2 5.3 Boiler 6; 84.5 80.3 -5.3 -0.2 Boiler 5; 64 59.7 0.2 5.3 Boiler 4; 64 59.7 -5.3 -0.2 Boiler 3; 58.5 54.3 0.2 5.3 Boiler 2; 58.5 54.3 -5.3 -0.2 Boiler 1
generator: 36 33 2 3.2 Emergency generator
passage: 31 30.1 1.2 5.5 Passage; 33 30.1 -1.3 1.1 Passage; 25.5 24 0.4 2 Passage; 17.9 16.8 -1 0.7 Passage; 11.9 10.5 -0.9 0.8 Hatch trunk
void: 4 0.4 -0.4 0.4 Void`,
  platform:`water: 146.4 142.1 -3.6 3.6 Peak tank; 4 0.4 -0.5 0.5 Peak tank
steering: 142 133.8 -2.3 2.5 Steering gear room; 133.6 129.4 -2.1 2.2 Steering motor room
stores: 136 132.1 2.6 5.7 Provisions; 136 132.1 -5.8 -2.4 Provisions; 132 129.2 2.4 6.7 Chief petty officers’ stores; 132 129.2 -6.7 -2.3 Provisions; 129 123.1 3.6 7.4 Provisions; 129 123.1 -7.4 -3.5 Provisions; 123 118.1 3.6 8 Provisions; 51.9 47.2 6.6 8.2 Marines’ stores; 47.1 42.1 5.7 7.6 Marine stores; 51.9 45.6 -8.2 -6 Stores in bulk; 45.5 42.1 -7.4 -5.7 Stores in bulk; 42 36.1 5 7 Special stores; 38.9 36.1 -6.7 -4.6 Special stores; 36 30.1 3.8 6 Special stores; 36 30.1 -6 -3.9 Spare parts; 30 23.1 3.1 5 Special stores; 30 23.1 -5 -2.9 Special stores; 23 21.9 1.1 3.8 Warrant officers’ stores; 21.8 20.1 1.1 3.7 Stores; 20 18.1 1.1 3.3 Medical stores; 19 18.1 -0.9 1 Special stores; 19.9 18.1 -3.4 -1 Captain’s stores; 18 13.1 0.1 2.8 Provisions in bulk; 18 13.1 -2.9 0 Paravane parts; 12 8.1 0.8 2 Sound gear stores; 12 8.1 -2 0.7 Special stores
handing: 129.3 127.2 -2.3 2.6 8-inch powder handling room; 113 111.5 -3.5 3.5 Ammunition handling room; 44.3 42.1 -5.1 3.2 Ammunition handling room; 38 36.1 -3 2.6 8-inch powder handling room; 31.8 30.1 -3.2 3.4 8-inch powder handling room; 25.6 23.1 -2.3 2.1 8-inch powder handling room
magazine: 127.1 123.1 0 3.4 8-inch powder magazine; 127.1 123.1 -3.4 -0.1 40 mm magazine; 123 120.1 0.1 3.5 8-inch powder magazine; 123 120.1 -3.5 0 8-inch powder magazine; 120 113.1 0.1 3.5 5-inch ammunition; 120 113.1 -3.5 0 5-inch ammunition; 46.5 44.4 -1 5.6 5-inch ammunition; 46 44.4 -5.5 -1.1 Small-arms ammunition; 44.3 42.1 3.3 5.4 5-inch ammunition; 42 38.1 -1.6 4.8 8-inch powder magazine; 42 38.1 -4.8 -1.7 40 mm ammunition; 38 36.1 2.7 4.5 20 mm ammunition; 38 36.1 -4.4 -3.1 20 mm ammunition; 35.9 31.9 -3.6 3.6 8-inch powder magazine; 30 25.7 -2.7 3 8-inch powder magazine
generator: 123 118.1 -8.1 -3.7 Diesel generator room; 51.9 48.2 2.4 6.5 Gyro motor generator and pitometer log; 23 20 -3.8 0.1 Diesel generator room
oil: 118 114.2 4.3 8.5 Fuel oil; 118 114.2 -8.5 -4.3 Fuel oil; 114.1 109.2 4.3 9 Fuel oil; 114.1 109.2 -9 -4.3 Fuel oil; 109.1 106.1 3.6 9.3 Fuel oil; 109.1 106.1 -9.3 -3.6 Fuel oil; 106 104.1 3.6 9.4 Fuel oil; 106 104.1 -9.4 -3.6 Fuel oil
void: 118 111.2 3.6 4.2 Cofferdam; 118 111.2 -4.2 -3.6 Cofferdam
switches: 48.1 46.6 2.4 6 Battery and compressor room; 51.9 46.6 -2.4 2.3 Interior communication and central station
control: 51.9 46 -5.8 -2.5 Plotting room
pumps: 42 39 -7.1 -4.9 Diesel fire pump room
passage: 19.9 19.1 -0.9 1 Passage
gas: 13 12.1 -2.2 0.8 Gas trunk
chain: 8 4.1 -1.2 1.2 Chain locker`,
  hold:`void: 136 132.2 -1.6 1.6 Void; 132.1 129.2 -2.6 2.6 Void; 129 123.2 0.1 3.4 Void; 129 123.2 -3.4 0 Void; 123 115 2.6 3.7 Void; 123 115 -3.7 -2.6 Void; 13.4 12.1 -2.3 2.4 Void at the petrol tanks
stores: 129 123.2 3.5 4.8 Provisions; 129 123.2 -4.9 -3.5 Provisions; 123 118.1 3.8 6.2 Provisions; 36 30.1 3.9 5.7 Special stores; 36 30.1 -5.8 -4.1 Special stores; 30 25.6 -4.6 4.6 Special stores; 12 8.1 -1.9 1.9 Inflammable stores
switches: 123 120.1 -2.5 2.5 Batteries and fire pump; 120 118.1 -2.4 2.4 After switchboard room
generator: 123 118.1 -6.2 -3.8 Diesel generator room
gyro: 118 114.1 -2.2 2.3 After gyro compass room
magazine: 114 112.1 -1.8 1.8 40 mm magazine; 39 36.1 -0.6 4.3 40 mm magazine; 39 37.1 -4.4 -0.7 40 mm magazine; 36 32.1 1.6 3.8 Catapult charges; 36 34.2 -0.8 1.5 40 mm ammunition; 34.1 32.1 -0.8 1.5 Small-arms ammunition; 36 32.1 -4 -0.9 40 mm ammunition; 32 30.1 -3.4 1.5 Bombs
pumps: 112 104.1 -3.3 3.4 Evaporator room; 25.5 23.1 -4.1 4 Pump room
oil: 118 114.2 4.2 7 Fuel oil; 118 114.2 -7 -4.2 Fuel oil; 114.1 109.2 3.6 8 Fuel oil; 114.1 109.2 -8 -3.6 Fuel oil; 109.1 106.1 3.6 8.6 Fuel oil; 109.1 106.1 -8.6 -3.6 Fuel oil; 106 104.1 3.6 8.9 Fuel oil; 106 104.1 -8.9 -3.6 Fuel oil; 103.9 100 8.2 9 Fuel oil; 103.9 100 -9 -8.2 Fuel oil; 99.9 96 8.3 9.3 Fuel oil; 99.9 96 -9.3 -8.3 Fuel oil; 95.9 92 7.5 9.4 Fuel oil; 95.9 92 -9.4 -7.5 Fuel oil; 91.9 88.1 7.2 9.5 Emergency fuel oil; 91.9 88.1 -9.5 -7.2 Emergency fuel oil; 88 85.1 7.2 9.5 Emergency fuel oil; 88 85.1 -9.5 -7.2 Emergency fuel oil; 85 82 7.2 9.5 Emergency fuel oil; 85 82 -9.5 -7.2 Emergency fuel oil; 81.9 78 7.4 9.5 Emergency fuel oil; 81.9 78 -9.5 -7.4 Emergency fuel oil; 77.9 74 7.9 9.4 Fuel oil; 77.9 74 -9.4 -7.9 Fuel oil; 73.9 70 8.2 9.3 Fuel oil; 73.9 70 -9.3 -8.2 Fuel oil; 69.9 66 7.9 9.2 Fuel oil; 69.9 66 -9.2 -7.9 Fuel oil; 65.9 59 7.4 9 Emergency fuel oil; 65.9 59 -9 -7.4 Emergency fuel oil; 58.9 52 7 8.4 Emergency fuel oil; 58.9 52 -8.4 -7 Emergency fuel oil; 52 47.1 5.9 7.9 Fuel oil; 52 47.1 -8 -6 Fuel oil; 47 42.1 5.2 7.1 Fuel oil; 47 42.1 -7.2 -5.3 Fuel oil; 42 36.1 4.4 6.4 Fuel oil; 42 36.1 -6.5 -4.5 Fuel oil; 51.4 47.1 0 5.8 Fuel oil; 51.4 47.1 -5.9 -0.1 Fuel oil; 47 42.1 0 5.1 Fuel oil; 47 42.1 -5.2 -0.1 Fuel oil; 42 39.1 0 4.6 Fuel oil; 42 39.1 -4.7 -0.1 Fuel oil
handing: 37 36.1 -4 -0.7 Handling room; 32 30.1 1.6 3.4 Ammunition handling room
water: 23 18.1 0.1 2.8 Fresh water; 23 18.1 -2.8 0 Fresh water; 23 18.1 2.9 3.8 Fresh water; 23 18.1 -3.8 -2.9 Fresh water; 4 0.4 -0.5 0.5 Peak tank
gas: 18 13.5 0.2 2.7 Petrol tank; 18 13.5 -2.7 -0.2 Petrol tank
chain: 8 4.1 -1.2 1.2 Chain locker`
}
/** [kind, frame aft, frame forward, starboard, port, name] */
export const rooms=Object.fromEntries(Object.entries(text).map(([deck,lines])=>[deck,lines.split('\n').flatMap(l=>{const [id,...rest]=l.split(': ');return rest.join(': ').split('; ').map(r=>{const [a,b,y,y2,...name]=r.split(' ');return [id,+a,+b,+y,+y2,name.join(' ')]})})]))
