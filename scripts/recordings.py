"""Cuts the real sounds of public/sounds out of free recordings and writes their list, src/recordings.js.

    python3 -I scripts/recordings.py FOLDER [name ...]

FOLDER keeps the originals, named as in `sources`; one that is missing is loaded first. Needs numpy, scipy and ffmpeg.
Each result is mono at 32 kHz. A single sound begins at its first blow, a loop goes on for a moment after its end, so that src/recorded.js can join it.
See docs/sounds.md for where the originals come from and what was done to them.
"""
import json,os,subprocess,sys,urllib.parse,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter,iirnotch,resample_poly,sosfilt,sosfiltfilt,tf2sos

rate=32000
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
usc='USC Optical Sound Effects Library'
# key: who recorded it, licence, page, file
sources={
 'GUNS16':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/ARTILLERY/GUNArtl_squad%20firing%2037mm%20anti%20tank%20guns_CS_USC.flac'),
 'R12-37':(usc,'CC0','https://archive.org/details/Red_Library_Guns_Artillery',
  'https://archive.org/download/Red_Library_Guns_Artillery/R12-37-75mm%20Gun%20Firing.flac'),
 'R12-35':(usc,'CC0','https://archive.org/details/Red_Library_Guns_Artillery',
  'https://archive.org/download/Red_Library_Guns_Artillery/R12-35-105mm%20Howitzer%20in%20Battle.flac'),
 'R12-38':(usc,'CC0','https://archive.org/details/Red_Library_Guns_Artillery',
  'https://archive.org/download/Red_Library_Guns_Artillery/R12-38-Large%20Artillery%20Gun.flac'),
 'R12-36':(usc,'CC0','https://archive.org/details/Red_Library_Guns_Artillery',
  'https://archive.org/download/Red_Library_Guns_Artillery/R12-36-155mm%20Howitzer%20Fires.flac'),
 'GUNS25':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/CANNON/GUNCano_6%20inch%20navel%20cannon%20fired%20up%20close_CS_USC.flac'),
 'GUNS26':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/CANNON/GUNCano_8%20inch%20navel%20cannon%20fired%20with%20shell%20whines_CS_USC.flac'),
 'cannon':('National Park Service','public domain','https://www.nps.gov/subjects/sound/sounds-cannon.htm',
  'https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-cannon.mp3'),
 'GUNS32':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/CANNON/GUNCano_Cannon%20shot_CS_USC.flac'),
 'GUNS28':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/CANNON/GUNCano_Big%20cannon%20with%20reverb_CS_USC.flac'),
 'GUNS31':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/CANNON/GUNCano_Cannon%20fire%3B%20shells%20fall%20nearby_CS_USC.flac'),
 'musket':('National Park Service','public domain','https://www.nps.gov/subjects/sound/sounds-musket.htm',
  'https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-MusketFireMIMA.mp3'),
 'GUNS01':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/ANTIQUE/GUNAntq_Flintlock%20fire_CS_USC.flac'),
 'GUNS06':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/ANTIQUE/GUNAntq_Musket%20shots_CS_USC.flac'),
 'GUNS61':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/RIFLE/GUNRif_Rifle%20shots%20with%20reverb%20and%20noise_CS_USC.flac'),
 'GUNS62':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/RIFLE/GUNRif_Rifle%20shots%20with%20reverb_CS_USC.flac'),
 'GUNS65':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/RIFLE/GUNRif_Very%20sharp%20small%20rifle%20fire_CS_USC.flac'),
 'GUNS60':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/RIFLE/GUNRif_Rifle%20shots%20with%20good%20reverb_CS_USC.flac'),
 'GUNS49':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/PISTOL/GUNPis_Exterior%20pistol%20shots%3B%20medium%20distance_CS_USC.flac'),
 'GUNS51':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/PISTOL/GUNPis_big%20revolver%20shots_CS_USC.flac'),
 'GUNS40':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/MECHANISM/GUNMech_Pistol%20revolvers%20spins%20and%20fires%20without_CS_USC.flac'),
 'GUNS35':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/MECHANISM/GUNMech_Cock%20and%20fire%20empty%20rifle%3B%20many%20takes_CS_USC.flac'),
 'GUNS37':(usc,'CC0','https://archive.org/details/SSE_Library_GUNS',
  'https://archive.org/download/SSE_Library_GUNS/MECHANISM/GUNMech_Cocking%20bolt%20action%20rifle%3B%20indoors_CS_USC.flac'),
 'R30-06':(usc,'CC0','https://archive.org/details/Red_Library_Explosions',
  'https://archive.org/download/Red_Library_Explosions/R30-06-Big%20Crisp%20Explosions.flac'),
 'R09-47':(usc,'CC0','https://archive.org/details/Red_Library_Explosions',
  'https://archive.org/download/Red_Library_Explosions/R09-47-Booming%20Blast.flac'),
 'EXPL12':(usc,'CC0','https://archive.org/details/SSE_Library_EXPLOSIONS',
  'https://archive.org/download/SSE_Library_EXPLOSIONS/REAL/EXPLReal_Heavy%20sharp%20explosion%20with%20reverb_CS_USC.flac'),
 'EXPL01':(usc,'CC0','https://archive.org/details/SSE_Library_EXPLOSIONS',
  'https://archive.org/download/SSE_Library_EXPLOSIONS/DESIGNED/EXPLDsgn_Bomb%20whine%20and%20explosion_CHS_USC.flac'),
 'R30-12':(usc,'CC0','https://archive.org/details/Red_Library_Explosions',
  'https://archive.org/download/Red_Library_Explosions/R30-12-Large%20Gun%20Shells%20Fly%20By%20and%20Explode.flac'),
 'R23-36':(usc,'CC0','https://archive.org/details/Red_Library_Water_2',
  'https://archive.org/download/Red_Library_Water_2/R23-36-Water%20Against%20Wooden%20Boat.flac'),
 'R29-23':(usc,'CC0','https://archive.org/details/Red_Library_Water_2',
  'https://archive.org/download/Red_Library_Water_2/R29-23-Rhythmic%20Movement%20of%20Water.flac'),
 'R26-32':(usc,'CC0','https://archive.org/details/Red_Library_Weapons_Swords',
  'https://archive.org/download/Red_Library_Weapons_Swords/R26-32-Single%20Sword%20Hits.flac'),
 'R19-45':(usc,'CC0','https://archive.org/details/Red_Library_Weapons_Swords',
  'https://archive.org/download/Red_Library_Weapons_Swords/R19-45-Sword%20or%20Metal%20Objects%20hit%20Wood.flac'),
 'VEHI08':(usc,'CC0','https://archive.org/details/SSE_Library_VEHICLES',
  'https://archive.org/download/SSE_Library_VEHICLES/WAGON/VEHWagn_Large%20wood%20rattles%3B%20wagon%20hitting%20big%20bumps_CS_USC.flac'),
 'EXPL05':(usc,'CC0','https://archive.org/details/SSE_Library_EXPLOSIONS',
  'https://archive.org/download/SSE_Library_EXPLOSIONS/REAL/EXPLReal_Dull%20explosion_CS_USC.flac'),
 'MACH01':(usc,'CC0','https://archive.org/details/SSE_Library_MACHINES',
  'https://archive.org/download/SSE_Library_MACHINES/AMUSEMENT/MACHAmus_Roller%20coaster%3B%20ratchet%20up%20hill%3B%20rush%20down_CS_USC.flac'),
 'bow':('stephan, PDSounds','public domain','https://commons.wikimedia.org/wiki/File:Deep_twang_of_loose_bow_string.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/c/cd/Deep_twang_of_loose_bow_string.ogg'),
 'gravel2':('Gravity Sound','CC BY 4.0','https://commons.wikimedia.org/wiki/File:Step_in_Gravel_(Gravity_Sound).mp3',
  'https://upload.wikimedia.org/wikipedia/commons/f/ff/Step_in_Gravel_%28Gravity_Sound%29.mp3'),
 'gravel3':('Gravity Sound','CC BY 4.0','https://commons.wikimedia.org/wiki/File:Land_in_Gravel_(Gravity_Sound).mp3',
  'https://upload.wikimedia.org/wikipedia/commons/4/4f/Land_in_Gravel_%28Gravity_Sound%29.mp3'),
 'gravel':('Gravity Sound','CC BY 4.0','https://commons.wikimedia.org/wiki/File:Footstep_on_Gravel_(Gravity_Sound).mp3',
  'https://upload.wikimedia.org/wikipedia/commons/f/f7/Footstep_on_Gravel_%28Gravity_Sound%29.mp3'),
 'steam':('David Lawrence (aradlaw), PDSounds','public domain','https://commons.wikimedia.org/wiki/File:Steam_engine.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/6/6c/Steam_engine.ogg'),
 'p8whistle':('Konrad Gutkowski and Julian Blaschke, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_SteamWhistle.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/5/51/WWS_SteamWhistle.ogg'),
 'albatros':('Tvabutzku1234','CC0','https://commons.wikimedia.org/wiki/File:Cruise_ship_Albatros_ship_horn.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/0/07/Cruise_ship_Albatros_ship_horn.ogg'),
 'rexhalf':('Torsten Nilsson, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_Halfspeed.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/c/ce/WWS_Halfspeed.ogg'),
 'bell':('Monika Widzicka, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_ShipSodekshipsbell.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/c/cb/WWS_ShipSodekshipsbell.ogg'),
 'R23-38':(usc,'CC0','https://archive.org/details/Red_Library_Water_2',
  'https://archive.org/download/Red_Library_Water_2/R23-38-Oar%20Splash.flac'),
 'R23-42':(usc,'CC0','https://archive.org/details/Red_Library_Water_2',
  'https://archive.org/download/Red_Library_Water_2/R23-42-Rowing%20or%20Rapids.flac'),
 'G04-14':(usc,'CC0','https://archive.org/details/GOLD_TAPE_04_Aircraft-WWII_Fighters',
  'https://archive.org/download/GOLD_TAPE_04_Aircraft-WWII_Fighters/G04-14-TBF%20Avenger%20Engine%20Drone.flac'),
 'G04-11':(usc,'CC0','https://archive.org/details/GOLD_TAPE_04_Aircraft-WWII_Fighters',
  'https://archive.org/download/GOLD_TAPE_04_Aircraft-WWII_Fighters/G04-11-WWII%20Fighters%20Engine%20Idle.flac'),
 'R03-04':(usc,'CC0','https://archive.org/details/Red_Library_Aircraft_Misc',
  'https://archive.org/download/Red_Library_Aircraft_Misc/R03-04-Airplane%20Engine%20Steady.flac'),
 'G01-09':(usc,'CC0','https://archive.org/details/GOLD_TAPE_01_02_Aircraft-Biplanes',
  'https://archive.org/download/GOLD_TAPE_01_02_Aircraft-Biplanes/G01-09-Fokker%20Biplane%20Idles%20and%20Revs.flac'),
 'G15-25':(usc,'CC0','https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers',
  'https://archive.org/download/GOLD_TAPE_15_Tanks_Bulldozers/G15-25-M-4%20Tank%20Slow%20Drive%20By.flac'),
 'G15-18':(usc,'CC0','https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers',
  'https://archive.org/download/GOLD_TAPE_15_Tanks_Bulldozers/G15-18-Bulldozer%20Driving.flac'),
 'VEHI03':(usc,'CC0','https://archive.org/details/SSE_Library_VEHICLES',
  'https://archive.org/download/SSE_Library_VEHICLES/CONSTRUCTION/VEHCnst_Bulldozer_CS_USC.flac'),
 'G15-24':(usc,'CC0','https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers',
  'https://archive.org/download/GOLD_TAPE_15_Tanks_Bulldozers/G15-24-M-4%20Squeaky%20Pass%20By.flac'),
 'G22-22':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-22-Large%20Boat%20with%20Motor.flac'),
 'G22-03':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-03-Medium-Sized%20Motor%20Boat.flac'),
 'G22-06':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-06-Engine%20Chugging%20at%20Medium%20Speed.flac'),
 'tahti':('Teemu Ahola, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_MSThti.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/c/c1/WWS_MSThti.ogg'),
 'seffle':('Torsten Nilsson, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_Seffleboatengine.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/1/1d/WWS_Seffleboatengine.ogg'),
 'nixe':('Konrad Gutkowski, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_Steamengineandsignalbell.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/3/3a/WWS_Steamengineandsignalbell.ogg'),
 'G22-14':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-14-Low-Pitched%20Motor.flac'),
 'trainhalt':('stephan, PDSounds','public domain','https://commons.wikimedia.org/wiki/File:Droning_train_motor_on_halt.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/6/65/Droning_train_motor_on_halt.ogg'),
 'R03-54':(usc,'CC0','https://archive.org/details/Red_Library_Cars_2',
  'https://archive.org/download/Red_Library_Cars_2/R03-54-Old%20Auto%20Motor%20Constant%20High%20Speed.flac'),
 'G15-12':(usc,'CC0','https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers',
  'https://archive.org/download/GOLD_TAPE_15_Tanks_Bulldozers/G15-12-Old%20Jeep%20Idling.flac'),
 'motorcycle':('National Park Service','public domain','https://www.nps.gov/subjects/sound/sounds-motorcycle.htm',
  'https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-MotorcycleMORA.mp3'),
 'R03-02':(usc,'CC0','https://archive.org/details/Red_Library_Aircraft_Misc',
  'https://archive.org/download/Red_Library_Aircraft_Misc/R03-02-Helicopter%20Flying%20in%20Place.flac'),
 'G22-02':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-02-Paddlewheel%20Boat.flac'),
 'G22-24':(usc,'CC0','https://archive.org/details/GOLD_TAPE_22_Boats',
  'https://archive.org/download/GOLD_TAPE_22_Boats/G22-24-Steam%20Boat%20or%20Barge.flac'),
 'MACH03':(usc,'CC0','https://archive.org/details/SSE_Library_MACHINES',
  'https://archive.org/download/SSE_Library_MACHINES/INDUSTRIAL/MACHInd_Generator%20building_CS_USC.flac'),
 'BOAT01':(usc,'CC0','https://archive.org/details/SSE_Library_BOATS',
  'https://archive.org/download/SSE_Library_BOATS/BOW%20WASH/BOATWash_Excursion%20boat%20with%20water%20surges%20on%20bow%3B_CS_USC.flac'),
 'R25-03':(usc,'CC0','https://archive.org/details/Red_Library_Water_2',
  'https://archive.org/download/Red_Library_Water_2/R25-03-Four%20Big%20Ocean%20Waves.flac'),
 'G56-26':(usc,'CC0','https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind',
  'https://archive.org/download/GOLD_TAPE_55_56_Weather-Wind/G56-26-Steady%20Blowing%20Wind.flac'),
 'R28-03':(usc,'CC0','https://archive.org/details/Red_Library_Creaks',
  'https://archive.org/download/Red_Library_Creaks/R28-03-Large%20Wood%20Ship%20Creaking.flac'),
 'R17-26':(usc,'CC0','https://archive.org/details/Red_Library_Foley_Props_1',
  'https://archive.org/download/Red_Library_Foley_Props_1/R17-26-Canvas%20Bag.flac'),
 'R14-34':(usc,'CC0','https://archive.org/details/Red_Library_Animals_Horses_3',
  'https://archive.org/download/Red_Library_Animals_Horses_3/R14-34-Horses%20Gallop%20Steady.flac'),
 'p8':('Konrad Gutkowski and Julian Blaschke, Work With Sounds','CC BY 4.0','https://commons.wikimedia.org/wiki/File:WWS_PrussianpassengersteamlocomotiveP-8.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/b/be/WWS_PrussianpassengersteamlocomotiveP-8.ogg'),
 'R20-26':(usc,'CC0','https://archive.org/details/Red_Library_Carts',
  'https://archive.org/download/Red_Library_Carts/R20-26-Metal%20Freight%20Cart.flac'),
 'drum':('United States Navy Band','public domain','https://commons.wikimedia.org/wiki/File:Drum_-_Cadence_A.ogg',
  'https://upload.wikimedia.org/wikipedia/commons/e/e1/Drum_-_Cadence_A.ogg'),
 'G10-02':(usc,'CC0','https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets',
  'https://archive.org/download/GOLD_TAPE_08_09_10_11_Aircraft-Jets/G10-02-Constant%20Jet%20Noise.mp3'),
 'G08-26':(usc,'CC0','https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets',
  'https://archive.org/download/GOLD_TAPE_08_09_10_11_Aircraft-Jets/G08-26-Jet%20Idles.mp3'),
 'G08-27':(usc,'CC0','https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets',
  'https://archive.org/download/GOLD_TAPE_08_09_10_11_Aircraft-Jets/G08-27-Jet%20Idle%20or%20Taxi.mp3'),
 'ROCK1':(usc,'CC0','https://archive.org/details/SSE_Library_AIRCRAFT',
  'https://archive.org/download/SSE_Library_AIRCRAFT/ROCKET/AERORckt_Atlas%20missile%20launch_CS_USC.mp3'),
 'ROCK3':(usc,'CC0','https://archive.org/details/SSE_Library_AIRCRAFT',
  'https://archive.org/download/SSE_Library_AIRCRAFT/ROCKET/AERORckt_Small%20rocket%20launch_CS_USC.mp3'),
 'TORP1':(usc,'CC0','https://archive.org/details/SSE_Library_BOATS',
  'https://archive.org/download/SSE_Library_BOATS/SUBMARINE/BOATSub_Torpedo%20traveling%20underwater%3B%20popping%20prop_CS_USC.mp3'),
 'G45-13':(usc,'CC0','https://archive.org/details/GOLD_TAPE_45_Submarine_Effects',
  'https://archive.org/download/GOLD_TAPE_45_Submarine_Effects/G45-13-Submarine%20Torpedo%20Fire.mp3'),
 'G45-20':(usc,'CC0','https://archive.org/details/GOLD_TAPE_45_Submarine_Effects',
  'https://archive.org/download/GOLD_TAPE_45_Submarine_Effects/G45-20-Submarine%20Motor%20Underwater.mp3'),
 'G48-16':(usc,'CC0','https://archive.org/details/GOLD_TAPE_47_48_49_Trains',
  'https://archive.org/download/GOLD_TAPE_47_48_49_Trains/G48-16-Riding%20Trolley.mp3'),
 'G40-05':(usc,'CC0','https://archive.org/details/GOLD_TAPE_40_Motors',
  'https://archive.org/download/GOLD_TAPE_40_Motors/G40-05-Electric%20Motor%20with%20Hiss.mp3'),
 'R20-39':(usc,'CC0','https://archive.org/details/Red_Library_Bells_Horns_Whistles',
  'https://archive.org/download/Red_Library_Bells_Horns_Whistles/R20-39-Diesel%20Train%20Whistles.mp3'),
 'G48-04':(usc,'CC0','https://archive.org/details/GOLD_TAPE_47_48_49_Trains',
  'https://archive.org/download/GOLD_TAPE_47_48_49_Trains/G48-04-Diesel%20Train%20Whistle.mp3'),
 'R19-38':(usc,'CC0','https://archive.org/details/Red_Library_Aircraft_Misc',
  'https://archive.org/download/Red_Library_Aircraft_Misc/R19-38-Rocket%20Fly%20By.flac'),
 'R19-41':(usc,'CC0','https://archive.org/details/Red_Library_Aircraft_Misc',
  'https://archive.org/download/Red_Library_Aircraft_Misc/R19-41-Rocket%20Fly%20By.flac'),
}

# name: what, how it is cut, source and seconds, and what the program has to know about it:
#   mm calibre, hz pitch or firings a second, rpm turns a minute.
# takes: from each first blow on, so many seconds. loop: one steady stretch, and how long the loop is to be.
# more: punch (how much harder the first moment is), tail (seconds in which it dies away), low/high (cut below/above so many hertz),
#   bright (decibels added above 2.5 kHz, which old film lost), hum (takes away that of the mains), crack (a little of the musket's sharp first moment),
#   slow (begins softly), even (levels out slow changes of a loop)
gun=dict(punch=3.2,bright=4,crack=.6)
arm=dict(punch=2.8,bright=3)
plan={
 'gun37':dict(what='37 mm anti-tank gun',mm=37,takes=[('GUNS16',3.3,2.3),('GUNS16',8.95,2.6)],tail=.55,**gun),
 'gun75':dict(what='75 mm gun',mm=75,takes=[('R12-37',6.1,2.7),('R12-37',9.55,2.7),('R12-37',13.6,2.6)],tail=.75,**gun),
 'gun105':dict(what='105 mm howitzer',mm=105,takes=[('R12-35',6.6,1.9),('R12-35',19.7,1.9),('R12-38',5.4,3)],tail=.8,**gun),
 'gun155':dict(what='155 mm howitzer and 6-inch gun',mm=155,takes=[('R12-36',13.5,3),('GUNS25',.2,3.6),('R12-36',17.27,3)],tail=1,**gun),
 'gun203':dict(what='8-inch naval gun',mm=203,takes=[('GUNS26',.3,5),('GUNS26',12.8,4.6)],tail=1.5,**gun),
 'cannon':dict(what='Muzzle-loading cannon',takes=[('cannon',.05,2.4),('GUNS32',0,2.8),('GUNS28',.1,3),('GUNS31',.1,1.55)],tail=.8,**gun),
 'musket':dict(what='Musket and flintlocks',takes=[('musket',3.22,1.7),('GUNS01',.09,1.3),('GUNS06',0,1.7)],tail=.32,**arm),
 'rifle':dict(what='Rifle',takes=[('GUNS61',7.3,1.7),('GUNS61',10.9,1.7),('GUNS61',20.6,1.7),('GUNS62',0,1.7)],tail=.4,**arm),
 'mg':dict(what='Rifle, close',takes=[('GUNS65',0,.8),('GUNS65',2.05,.8),('GUNS60',4.2,.8),('GUNS60',8.6,.8)],tail=.13,**arm),
 'pistol':dict(what='Pistol',takes=[('GUNS49',0,1),('GUNS49',2.7,1),('GUNS49',5.55,1),('GUNS51',4.05,1)],tail=.2,**arm),
 'lock':dict(what='Hammer of a gun',takes=[('GUNS40',11.3,.12),('GUNS40',14.1,.12),('GUNS35',1.5,.12)],bright=3),
 'bolt':dict(what='Bolt of a rifle',takes=[('GUNS37',.15,.8),('GUNS35',2.3,.42),('GUNS35',3.25,.42)],bright=3),
 'explosion':dict(what='Explosions',takes=[('R30-06',3,3.8),('R30-06',9.6,3.8),('R30-06',24.6,3.6),('R09-47',6.6,3.6),('EXPL12',0,3)],tail=1.3,punch=2.6,bright=3,crack=.4),
 'bomb-fall':dict(what='Falling bomb',takes=[('EXPL01',3.2,4.45)],slow=1,bright=3),
 'shell-by':dict(what='Shells that fly by',takes=[('R30-12',1.7,1.85),('R30-12',6,1.65),('R30-12',10.5,1.6),('R30-12',14.8,1.55)],slow=1),
 'splash':dict(what='Water',takes=[('R23-36',4.45,1.4),('R23-36',.5,1.1),('R29-23',63.9,1.1),('R29-23',72,.95)],slow=1),
 'sword':dict(what='Swords',takes=[('R26-32',.8,1),('R26-32',3.3,1),('R26-32',6.1,1),('R26-32',15.1,1),('R26-32',19.7,1),('R26-32',22.3,1)]),
 'arrow-hit':dict(what='Blows on wood',takes=[('R19-45',5.6,.5),('R19-45',8,.5),('R19-45',14.2,.5),('R19-45',20,.5)],tail=.12),
 'catapult':dict(what='Heavy blows of a wooden wagon',takes=[('VEHI08',30.9,1.3),('VEHI08',34.5,1.3),('VEHI08',38.3,1.3),('VEHI08',41.3,.9)],tail=.6,bright=3),
 'thud':dict(what='Dull blow',takes=[('EXPL05',0,1.3)],tail=.35),
 'ratchet':dict(what='Ratchet',takes=[('MACH01',7.17,.16),('MACH01',7.38,.16),('MACH01',7.58,.16),('MACH01',6.97,.16)],low=150,bright=3),
 'bow':dict(what='String of a bow',takes=[('bow',.35,.9),('bow',4.05,.7),('bow',6.45,.9)],tail=.3),
 'step':dict(what='Footsteps on gravel',takes=[('gravel2',0,.5),('gravel3',.1,.42),('gravel',.08,.36)],low=60,slow=1),
 'chuff':dict(what='Narrow-gauge steam locomotive uphill',takes=[('steam',t,.29) for t in (12.49,13.08,13.66,14.2,14.76,15.36,15.89,16.45)],slow=1,low=45,tail=.16),
 'whistle':dict(what='Whistle of the locomotive P 8 38 2267',hz=815,takes=[('p8whistle',5.25,1.75),('p8whistle',.95,3.4)],slow=1),
 'ship-horn':dict(what='Horn of the ship Albatros',hz=116,takes=[('albatros',5.4,4.2)],slow=1,low=40),
 'drum':dict(what='Deep drum, from a drum cadence',takes=[('drum',14.86,.6),('drum',49.83,.6),('drum',84.8,.6)],high=520,low=40),
 'snare':dict(what='Military drums',takes=[('drum',5.08,.46),('drum',10.55,.46),('drum',40.05,.46),('drum',75.02,.46)],low=60,tail=.14),
 'rocket-by':dict(what='Rockets that fly by',takes=[('R19-38',.8,4.4),('R19-41',.05,3.6),('ROCK3',0,1.6)],slow=1,bright=3),
 'torpedo-fire':dict(what='Torpedo leaving its tube',takes=[('G45-13',1.5,2.3),('G45-13',6.13,1.65)],slow=1,low=40),
 'air-horn':dict(what='Horn of a diesel locomotive',hz=277,takes=[('R20-39',27.74,1.5),('R20-39',37.62,3.4),('R20-39',71.7,1.9)],slow=1,low=120,bright=3),
 'horn':dict(what='Single horn of a diesel train',hz=170,takes=[('G48-04',4.93,2.2),('G48-04',7.95,2),('G48-04',10.5,2.4)],slow=1,low=90),
 'bell':dict(what='Bell of the steamship Sołdek',hz=732,takes=[('bell',1.1,1.6),('bell',4.38,1.4)]),
 'oar':dict(what='Oars',takes=[('R23-38',.3,.75),('R23-38',1.6,.75),('R23-42',7.1,.75),('R23-42',9.7,.85)],slow=1),

 'radial':dict(what='Avenger torpedo bomber, 14 cylinders',hz=166,loop=('G04-14',2.4,12.2,6),bright=7,low=40),
 'radial-idle':dict(what='Fighters of the Second World War, idling',hz=78,loop=('G04-11',3.1,9.4,4.5),bright=6,low=35),
 'inline':dict(what='Piston aircraft at full speed',hz=151,loop=('R03-04',4.5,23.8,7),bright=4,low=40),
 'inline-idle':dict(what='Fokker biplane, idling',hz=75,loop=('G01-09',14,31,6),bright=2,low=40),
 'tank-petrol':dict(what='M4 tank',hz=125,loop=('G15-25',25,46,7),bright=5,low=35,hum=1),
 'tank-diesel':dict(what='Bulldozer at work',hz=117,loop=('G15-18',14,38,7),bright=4,low=35,hum=1),
 'tank-idle':dict(what='Bulldozer, idling',hz=44,loop=('VEHI03',11,36,5),bright=5,low=30,hum=1),
 'tracks':dict(what='M4 tank passing by, squeaking',loop=('G15-24',38,62,9),bright=5,low=260),
 'ship-engine':dict(what='Large motor vessel',hz=47,loop=('G22-22',4,43,7),bright=8,low=30),
 'boat':dict(what='Motor boat',hz=107,loop=('G22-03',4,30,7),bright=5,low=35),
 'boat-idle':dict(what='Boat engine at medium speed',hz=19,loop=('G22-06',5,46,5),bright=6,low=30),
 'launch':dict(what='Motorboat Tähti of 1922',hz=31.9,loop=('tahti',31.5,47.5,7),bright=3,low=30),
 'hot-bulb':dict(what='Hot bulb engine of a boat',hz=7.1,loop=('seffle',200,235,7),bright=5,low=30),
 'loco':dict(what='Low-pitched marine engine',hz=87,loop=('G22-14',16,45,7),bright=4,low=35),
 'loco-idle':dict(what='Diesel train at a halt',hz=33,loop=('trainhalt',.1,2.95,2.3),low=30),
 'car':dict(what='Old car at speed',hz=94,loop=('R03-54',5,34,6),bright=2,low=35),
 'car-idle':dict(what='Old jeep, idling',hz=27.7,loop=('G15-12',5,60,6),bright=6,low=35,hum=1),
 'twin':dict(what='Motorcycle',hz=43,loop=('motorcycle',.9,3.8,1.9),bright=4,low=35),
 'jet':dict(what='Jet engines',loop=('G10-02',9,70,8),bright=8,low=35),
 'jet-idle':dict(what='Jet, idling',loop=('G08-26',4,62,7),bright=3,low=35),
 'gas-turbine':dict(what='Small jet, taxiing',loop=('G08-27',6,23,6),low=60),
 'rocket':dict(what='Launch of an Atlas rocket',loop=('ROCK1',11,52,9),bright=6,low=28),
 'electric':dict(what='Ride on an electric tram',loop=('G48-16',32,68,8),bright=4,low=45,hum=1),
 'electric-idle':dict(what='Electric motor',loop=('G40-05',14,60,6),low=60,hum=1),
 'torpedo':dict(what='Torpedo under water',loop=('TORP1',.05,6.65,5),low=60),
 'sub-motor':dict(what='Motor of a submarine, heard under water',loop=('G45-20',1.5,34.5,6),low=45),
 'rotor':dict(what='Helicopter',hz=11.6,loop=('R03-02',5,34,6),bright=3,low=30),
 'paddle':dict(what='Paddle-wheel boat',rpm=29,loop=('G22-02',4,70,9),bright=4,low=35),
 'steamship':dict(what='Steam barge',rpm=125,loop=('G22-24',4.5,18,7),bright=5,low=35),
 'steam-engine':dict(what='Engine room of the steam tug Rex of 1902, half speed',rpm=91,loop=('rexhalf',1,48,9),bright=5,low=35),
 'steam-engine-fast':dict(what='Engine of the steamship Nixe, three cylinders',rpm=160,loop=('nixe',4,29,8),bright=3,low=35),
 'turbine':dict(what='Generator building',rpm=300,loop=('MACH03',.5,21,7),low=35,hum=1),
 'wake':dict(what='Water at the bow of a boat',loop=('BOAT01',.5,27,13),bright=3,low=60),
 'sea':dict(what='Ocean waves',loop=('R25-03',15,43,20),bright=3,low=50,even=0),
 'wind':dict(what='Wind',loop=('G56-26',9,62,16),low=70,even=0),
 'timber':dict(what='Large wooden ship',loop=('R28-03',2,71,15),bright=5,low=60,even=0),
 'canvas':dict(what='Canvas',loop=('R17-26',28,41,10),low=60,high=9000,even=0),
 'gallop':dict(what='Galloping horses',loop=('R14-34',10,37,9),bright=4,low=45),
 'simmer':dict(what='Prussian locomotive P 8 38 2267 at a halt',loop=('p8',3,13,6.5),low=45),
 'rails':dict(what='Freight cart on rails',loop=('R20-26',14,22,6),bright=5,low=35),
}

def original(folder,key):
  for end in ('flac','mp3','ogg'):
    path=os.path.join(folder,f'{key}.{end}')
    if os.path.exists(path):return path
  url=sources[key][3];path=os.path.join(folder,key+os.path.splitext(url)[1])
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})) as answer:data=answer.read()
  with open(path,'wb') as f:f.write(data)
  return path
def load(folder,key):
  raw=subprocess.run(['ffmpeg','-v','error','-i',original(folder,key),'-ac','1','-ar',str(rate),'-f','f32le','-'],capture_output=True,check=True).stdout
  return np.frombuffer(raw,np.float32).astype(float)
def tune(x,low=30,high=0,bright=0,hum=0,**_):
  x=sosfilt(butter(2,low,'high',fs=rate,output='sos'),x)
  if hum:
    for hz in (60,120,180):x=sosfiltfilt(tf2sos(*iirnotch(hz,30,rate)),x)
  if bright:x=x+(10**(bright/20)-1)*sosfilt(butter(1,2500,'high',fs=rate,output='sos'),x)
  return sosfilt(butter(4,high,fs=rate,output='sos'),x) if high else x
def power(x,w):
  """The mean square of each stretch of w samples."""
  c=np.concatenate([[0],np.cumsum(x*x)]);return np.maximum(1e-12,(c[w:]-c[:-w])/w)
def loudest(x):return np.sqrt(power(x,min(len(x),rate//20)).max())
def single(x,seconds,punch=1,tail=0,slow=0,crack=None,**_):
  n=int(seconds*rate)
  if slow:x=x[:n].copy();first=0
  else:
    part=np.abs(x[:n]);first=np.argmax(part>part.max()*.3);x=x[max(0,first-128):][:n].copy()
  t=np.arange(len(x))/rate
  x*=1+(punch-1)*np.exp(-t/.018)
  if tail:x*=np.where(t<.06,1,np.exp(-(t-.06)/tail/2))
  if crack is not None:k=min(len(crack),len(x));x[:k]+=crack[:k]*np.abs(x).max()
  a=int((.03 if slow else .002)*rate);x[:a]*=np.linspace(0,1,a)
  b=int(len(x)*.3);x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
  return x*min(.3/loudest(x),.93/np.abs(x).max())
def loop(x,seconds,even=1,**_):
  """Looks for a stretch of about this length that is alike at both ends and steady between them."""
  if even:
    w=int(1.5*rate);x=x/np.sqrt(power(np.pad(x,w//2,'reflect'),w)[:len(x)])
  lead,rest,fade=int(.08*rate),int(.45*rate),int(.3*rate);best=(-9,)
  for share in np.linspace(0,1,14):
    for wish in np.linspace(seconds*.85,seconds,4):
      size=int(wish*rate);room=len(x)-size-lead-rest-int(.25*rate)
      if room<0:continue
      s=lead+int(room*share);a=x[s:s+fade];span=x[s+size:s+size+fade+int(.25*rate)]
      dot=np.fft.irfft(np.fft.rfft(span,1<<15)*np.conj(np.fft.rfft(a,1<<15)))[:len(span)-fade]
      like=dot/np.sqrt(power(span,fade)[:len(dot)]*fade*(a@a));k=int(like.argmax())
      body=x[s:s+size+k];parts=np.sqrt([(p*p).mean() for p in np.array_split(body,12)]);crest=np.abs(body).max()/np.sqrt((body*body).mean())
      score=like[k]-1.2*parts.std()/parts.mean()-.02*crest
      if score>best[0]:best=(score,s,size+k,like[k])
  _,s,size,like=best;y=x[s-int(.06*rate):s+size+int(.42*rate)].copy()
  return y*min(.2/np.sqrt((y*y).mean()),.93/np.abs(y).max()),size/rate,like
def make(folder,name):
  p=plan[name];keys=[p['loop'][0]] if 'loop' in p else list(dict.fromkeys(k for k,*_ in p['takes']));sound={k:load(folder,k) for k in keys};note=''
  if 'loop' in p:
    key,a,b,seconds=p['loop'];y,length,like=loop(tune(sound[key],**p)[int(a*rate):int(b*rate)],seconds,p.get('even',1));info={'loop':round(length,4)};note=f'{like:.2f}'
  else:
    crack=None
    if p.get('crack'):
      m=load(folder,'musket')[int(3.15*rate):int(3.6*rate)];m=sosfilt(butter(2,3000,'high',fs=rate,output='sos'),m);q=np.abs(m);m=m[max(0,np.argmax(q>q.max()*.2)-60):][:int(.12*rate)]
      crack=p['crack']*m/np.abs(m).max()*np.exp(-np.arange(len(m))/rate/.02)
    y=[np.zeros(int(.06*rate))];takes=[]
    for key,a,seconds in p['takes']:
      x=single(tune(sound[key],**p)[int(a*rate):int((a+seconds+.4)*rate)],seconds,**{**p,'crack':crack});at=sum(map(len,y))/rate;takes.append([round(at,3),round(at+len(x)/rate,3)]);y+=[x,np.zeros(int(.12*rate))]
    y=np.concatenate(y);info={'takes':takes}
  out=os.path.join(root,'public/sounds',name+'.mp3')
  subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k',out],input=y.astype(np.float32).tobytes(),check=True)
  info|={k:p[k] for k in ('mm','hz','rpm') if k in p}
  info|={'what':p['what'],'from':[{'by':by,'licence':licence,'url':page} for by,licence,page in dict.fromkeys(sources[k][:3] for k in keys)]}
  print(f'{name:12} {len(y)/rate:5.1f} s {os.path.getsize(out)//1024:4} KB',info.get('loop',''),note)
  return info
if __name__=='__main__':
  folder,*names=sys.argv[1:];target=os.path.join(root,'src/recordings.js');kept={}
  with open(target) as f:kept=json.loads(f.read().split('export const recordings=')[1])
  chosen=names or list(plan)
  with ThreadPoolExecutor(4) as pool:kept|=dict(zip(chosen,pool.map(lambda n:make(folder,n),chosen)))
  with open(target,'w') as f:
    f.write('// Written by scripts/recordings.py. The real sounds in public/sounds, where they come from, and where each single sound or loop lies in its file (seconds).\nexport const recordings={\n'+',\n'.join(f' {json.dumps(n)}:{json.dumps(kept[n],ensure_ascii=False,separators=(",",":"))}' for n in plan if n in kept)+'\n}\n')
