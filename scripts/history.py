"""Rebuild History of the World. Use --vision PATH to refresh dated source links."""
import argparse
import json
import re
import sqlite3
import tempfile
from itertools import accumulate
from math import cos, radians
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parents[1]
out = root / 'public/history'
out.mkdir(exist_ok=True)
INDEX,NOTES = 2048,64
# Egypt, Greece, Rome, Mediterranean, Europe, Mesopotamia, China, Maya, Aztecs, Inca, medieval Europe, Vikings,
# Napoleonic wars, American War of Independence, First and Second World War,
# Alexander, Caliphates, Mongols, Byzantium, Phoenicians, India, Africa, migration period,
# Thirty Years' War, Great Northern War, Ottomans, Persia, American Civil War, Renaissance,
# Seven Years' War, French Revolution (0), Denmark (6), Louis XIV (8). 9 marks inventions. Small letters: r Russian Empire, g Britain and Scotland, p Prussia,
# a Arctic, s Antarctica, i Spanish, Portuguese and Dutch expansion, e British expansion overseas,
# c Pirates of the Caribbean, d Germany and the Holy Roman Empire, h Hundred Years' War, f French history, b South American independence,
# k crusades and crusader states, m megalithic sites, n naval battles, z ancient shipwrecks, u Hittite Empire, v Minoan world, q Seleucid Empire, y Khmer Empire and Thailand,
# o Korea, j Japan, t shoguns, w Great Wall of China, ñ crash of 1929 and Great Depression,
# ä history of the USA, ö Canada, l Native peoples of North America, ç Cold War.
# ü Peloponnesian War.
# é Knights Templar, å modern Middle East,
# ø modern China, ê establishing of Christianity, ó Leonardo da Vinci and his time, ô European colonies worldwide,
# ú Christian orders, î Habsburg Empire, ë history of the Netherlands,
# û Hanseatic League, ß Peasants' War, á British civil wars, õ Wars of the Roses,
# ò Normans in southern Italy and Sicily, í Reformation, à Malta, ù Normandy, è Republic of Venice, ï Gothic cathedrals, ì history of Switzerland, ã castles and palaces,
# æ history of Australia, â Vietnam War with Laos and Cambodia,
# ŕ Gothic War in Italy with Felix Dahn's novel Ein Kampf um Rom,
# ý National Socialism and Communism,
# ŵ Goethe, Schiller and their circle, ą Enlightenment,
# œ culture and art, ŝ German inventors and industrialists, ŷ world's fairs,
# ŧ steam engine, đ diesel engine, ř rockets, ĝ wars between Denmark and Sweden, ā Easter Island, ĥ St Helena,
# ħ Hawaii, ţ Tahiti and the Society Islands, ð Norse Iceland and Greenland, ď Danish and Brandenburg colonies, ē East India Company,
# ŏ Moon missions and early space flight, ģ Greek and Roman historians, ś science and discoveries, ń technology of the civilisations.
# ŭ U-boats in both World Wars, ł famous ocean liners, ĉ bombing of Germany, ž Zeppelins and airships, ă early aviation.
# ť world trade.
# ľ finding the longitude.
# ű archaeological sites of all ages.
# þ Norse sagas. Þ is no region but marks what only a saga tells.
AREAS = 'EGRMUSCYZIDVNW12PLKBHJFOTQ345X70689rgpasiecdhfbkmnzuvqyojtwñäöüélåçøêóôúîëûßáõòíàùèïìãæâýŵœŝŷŧđřāĥħţðďĝēŕþÞŏŭąģĉłžśńăťľű'
snapshot = root / 'data/history-vision.json'
parser = argparse.ArgumentParser()
parser.add_argument('--vision',type=Path)
path = parser.parse_args().vision
vision = sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True) if path else None
links = {} if vision else json.loads(snapshot.read_text())

def write(file,data):
    file.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')

def source(key,year):
    if key.startswith('@'):
        if vision:
            rows=vision.execute("""SELECT id,start_label,source_url FROM timeline_records
                WHERE id LIKE 'chronology:%' AND instr(title,?)=1""",(key[1:],)).fetchall()
            assert len(rows)==1,(key,rows)
            links[key]=rows[0]
        ident,label,url=links[key]
        # History Vision numeric values use astronomical years. Use the historical labels.
        assert label.removeprefix('c. ')==f"{abs(year)} {'BCE' if year<0 else 'CE'}",(key,label)
        return ident,url,'History Vision'
    if key.startswith('https://'):
        return None,key,''
    if key.startswith('!'):
        return None,'https://www.worldhistory.org/timeline/'+key[1:]+'/',''
    return None,'https://en.wikipedia.org/wiki/'+key,''

def regions(x,y,year,key):
    """Overlapping regions for records in chronology.txt and the expedition archive."""
    italy=6.6<=x<=18.6 and 36.6<=y<=45.6
    islands=key in 'Rhodes Samos Chios Mytilene Thasos'.split()
    asia=26<x<45 and y<40.95 and not islands
    africa=y<34.7 or y<37.7 and -1.5<x<11.5 or y<36.1 and x<0
    tests=dict(
        E=24.7<=x<=34.3 and 18<=y<=31.65,
        G=-3500<=year<=-30 and (19<=x<=30.5 and 34.7<=y<=41.8 or -800<=year<=-200 and key in 'Himera Selinus Heraclea Thurii Paestum Cyrene Antioch Cunaxa Aornus SalamisCyprus Eurymedon Perga Gaza Ipsus Raphia Babylon'.split()
            or year>=-332 and key in ('Alexandria','Pelusium','PelusiumCoast','NileDelta')),
        R=-800<=year<=600 and italy or -264<=year<=480 and 36<y<56 and x<6.6 or -146<=year<=480 and 24<=y<=56 and x<45
            or -264<=year<=-146 and key in 'Carthage GreatPlains Tunis Epidamnus Cynoscephalae Magnesia Apamea CallinicusLarissa Epirus Thermopylae'.split(),
        S=38<=x<=49.5 and 29<=y<=37.9 and year<=1300,
        M=-6<=x<=36.6 and 18<=y<=45.6 and not (x>27.5 and y>41.2 or x<2.5 and y>43.2),
        U=-25<=x<=(70 if y>50 else 45) and y<=82 and not africa and not asia,
        # China with the Tarim Basin and Tibet, without the lands south of the Himalaya, Korea and Japan.
        C=73.5<=x<=135 and 18<=y<=50 and (x>97.5 or y>(35.5 if x<80 else 28.5)) and not (x>124.5 and y<40+.35*(x-124.5) or x>130.5 and y<42 or x<109 and y<21.5),
        Y=-94.2<=x<=-85.5 and 13<=y<=22,
        Z=-105<=x<=-93.9 and 14<=y<=23.5 and not (x>-94.2 and y<17.5),
        I=-82<=x<=-62 and -36<=y<=2.5,
        P=-560<=year<=-30 and (26<=x<=80 and 22<=y<=43 or -500<=year<=-478 and x>=22 and 37<=y<=41.5
            or -360<=year<=-336 and key in 'Pella Aigai Chaeronea'.split() or -335<=year<=-30 and 20<=x<26 and 21<=y<=42),
        a=y>=66,
        s=y<=-60 or y<=-53 and -50<=x<=-20,
        # Denmark within its medieval borders, with Schleswig and Scania.
        **{'6':8<=x<=16 and 54.45<=y<=57.8 and not (x>11.3 and y>57.35 or x>12.9 and y>56.5)},
        D=500<=year<=1500 and -25<=x<=60 and 34.5<=y<=72 and not africa and not asia)
    return ''.join(k for k,inside in tests.items() if inside)

def lines(pattern):
    """All records of the main file and of the regional files beside it, such as chronology-china.txt."""
    return [line for file in sorted((root/'data').glob(pattern)) for line in file.read_text().splitlines()]

places,told={},{}
for line in lines('history-places*.txt'):
    key,x,y,name=line.split(' ',3)
    assert key not in places and -180<=float(x)<=180 and -90<=float(y)<=90
    places[key]=(float(x),float(y),name.split('~')[0],name.split('~')[-1])
# castle:ID is the place of a castle of data/castles.txt. scripts/castles.py must have run.
castles={row[-1]:(*row[2:4],*row[4:6]) for row in json.loads((root/'public/castles/map.json').read_text())}
places.update({'castle:'+key:place for key,place in castles.items()})
events=[]
for line in (root/'data/history.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    head,en,de,note,detail,ref=line.split('|')
    when,groups,kind,key=head.split()
    year=int(when.strip('~'))
    assert year and kind.lower() in 'bpnicdl' and set(groups)<=set(AREAS)
    assert all([en,de,note,detail,ref])
    if key not in 'Mainz Runnymede Vienna Berlin Paris Waterloo Wall Kalkriese Lisbon Alesia Gaugamela Babylon Toledo Turin Guernica Sarajevo Srebrenica Kosovo Sevastopol Yalta LisbonCarmo'.split() and places[key][1]<45.5 and 'M' not in groups:
        groups+='M'
    if key in 'Academy Actium Adrianople Aegates Aigai Alesia Andros Antikythera Arpinum Athens Attica Brindisi Cannae Capua Chaeronea Circus Colosseum Constantinople Corinth Delos Dimini Forum Kalkriese Knossos Kos Leuctra Marathon Messina Milan Milvian Mycenae Nola Olympia Pantheon Pella Pharsalus Philippi Piraeus Plataea Pompeii Pompey Pydna Ravenna Rome Rubicon Salamis Sesklo Sophia Sparta Stagira Syracuse Thera Thermopylae Thessaloniki Trasimene Trebia Vesuvius Wall Malta Gozo'.split():
        groups+='U'
    if 500<=year<=1500 and 'U' in groups:groups+='D'
    if 'P' in regions(*places[key][:2],year,key):groups+='P'
    ident,url,credit=source(ref,year)
    events.append((year,int(when.startswith('~')),groups,kind.lower(),1+kind.isupper(),*places[key],en,de,note,detail,url,credit,None,ident))
for line in lines('chronology*.txt'):
    if not line or line.startswith('#'):continue
    head,*text,credit,url=line.split('|')
    when,kind,key,*extra=head.split()
    year=int(when.strip('~'))
    trip=next((e[1:] for e in extra if e[0]=='>'),None)
    extra=[e for e in extra if e[0]!='>']
    groups=set(regions(*places[key][:2],year,key)).union(*extra)
    assert groups<=set(AREAS) and year and kind[0].lower() in 'bpnicdl' and len(text)==4 and all([*text,credit]) and url.startswith('https://')
    level=2 if kind.endswith('!') else int(kind.isupper())
    if 'Þ' in groups:told[year,text[0]]=''.join(k for k in AREAS if any(k in e for e in extra))
    events.append((year,int(when.startswith('~')),''.join(k for k in AREAS if k in groups),kind[0].lower(),level,*places[key],*text,url,credit,trip,None))
# Each expedition starts at its first stop and keeps its route ID for the globe.
trips=set()
BRITISH='cabot willoughby frobisher drake hudson endeavour tupaia resolution discovery bounty bounty-launch bounty-pitcairn mackenzie park bungaree darwin franklin mcclure livingstone rae wallace burke kingsley jenkinson fitch coryat dampier anson vancouver stanhope lander burton-mecca burton-speke speke stuart baker challenger stanley blunt marsden bell johnson hearne mackenzie-1789 thompson franklin-1819 clapperton sturt eyre livingstone-last cameron kinthup stein mallory chichester davis cavendish raleigh wallis laing fraser mcclintock stanley-1871 giles doughty younghusband'.split()
ARCTIC='pytheas viking-ottar viking-erik vinland frobisher barentsz hudson dezhnev bering franklin rae greenland gjoa willoughby baffin parry ross-boothia mcclure payer nares vega jeannette greely fram sverdrup toll vilkitsky maud st-roch norge nautilus hearne mackenzie-1789 franklin-1819 transglobe cortereal davis munk bering-1728 chelyuskin mcclintock stefansson'.split()
ANTARCTIC='resolution mawson bellingshausen weddell biscoe durville wilkes ross-antarctic belgica borchgrevink scott-discovery drygalski nordenskjold scotia charcot charcot-2 nimrod shirase filchner ross-sea challenger transglobe'.split()
AFRICAN='battuta bruce park livingstone caillie lander barth burton-speke speke baker tinne rohlfs nachtigal stanley brazza serpapinto teleki musa pombeiros clapperton livingstone-last schweinfurth cameron leo paez laing stanley-1871 meyer marchand'.split()
RUSSIAN='nikitin dezhnev bering russland bellingshausen toll vilkitsky hedin-1899 jenkinson olearius poyarkov milescu benyovszky krusenstern kotzebue przhevalsky marsden mannerheim yermak kodayu moskvitin atlasov bering-1728 chelyuskin kozlov'.split()
AIRSHIPS='zeppelin norge italia l59-africa lz126-atlantic graf-america graf-orient graf-brazil graf-arctic hindenburg'.split()
FLIGHTS='alcock lindbergh southerncross johnson beinhorn earhart n25 wilkins-arctic wilkins-antarctic byrd ellsworth rosssmith worldflight'.split()
SILKROAD='changchun carpini rubruck polo sauma polo-return battuta-steppe odoric schiltberger clavijo jenkinson battuta-china songyun hyecho marignolli'.split()
# Roman expeditions also belong to the peoples they reached.
ROMAN={'roman-petronius':'F','roman-nile':'F','roman-balbus':'F','roman-agisymba':'F','roman-taprobane':'J','roman-muziris':'J','roman-seres':'C','roman-china':'C','roman-cattigara':'y'}
with sqlite3.connect((root/'public/expeditions/expeditions.sqlite').as_uri()+'?mode=ro',uri=True) as archive:
    for key,year,dates,people,en,de,url,x,y,place,ort,note,detail in archive.execute("""
        SELECT id,start_year,dates,people,title_en,title_de,expeditions.source,longitude,latitude,name_en,name_de,description_en,description_de
        FROM expeditions JOIN stops ON expedition_id=id AND sequence=1"""):
        trips.add(key)
        groups=regions(x,y,year,'')+'V'*(key.startswith('viking-') or key in ('vinland','fadlan'))+'H'*(key in ('hanno','necho','colaeus','pytheas'))+'Z'*(key=='cortes')+'Y'*(key=='cortes-honduras')+'I'*(key.startswith('pizarro'))+'1'*(key=='shackleton')+'F'*(key in AFRICAN)\
            +'e'*(key in BRITISH)\
            +'b'*(key=='humboldt')\
            +'a'*(key in ARCTIC)+'s'*(key in ANTARCTIC)\
            +'r'*(key in RUSSIAN)+'K'*(key in SILKROAD or key.startswith('hedin-'))\
            +'C'*(key in ('hedin-1893','hedin-1899','hedin-1905','odoric','gois','grueber','milescu','garnier','przhevalsky','mannerheim','maillart','yijing','ennin','battuta-china','xavier','stein','pekingparis','croisiere'))+'4J'*(key=='hedin-1905')\
            +'J'*(key in ('fitch','coryat','dellavalle','andrade','ganying','yijing','battuta-china','xavier'))+'ö'*(key in ('champlain','vancouver','hearne','mackenzie-1789','thompson','franklin-1819'))+'î'*(key=='novara')+'ž'*(key in AIRSHIPS)+'ă'*(key in FLIGHTS)+'1'*(key=='l59-africa')+'R'*key.startswith('roman-')+ROMAN.get(key,'')
        events.append((year,int(dates.startswith('c.')),groups,'x',1,x,y,place,ort,people+' · '+en,people+' · '+de,note,detail,url,'',key,None))
# The Napoleonic map covers Europe and the campaign in Egypt and Syria.
for i,r in enumerate(events):
    if 1792<=r[0]<=1815 and -25<=r[5]<=45 and 22<=r[6]<=72 and 'N' not in r[2]:
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'N'),*r[3:])
# The French Revolution covers Europe and the campaign in Egypt, which the Napoleonic map shares.
for i,r in enumerate(events):
    if 1789<=r[0]<=1799 and '0' not in r[2] and ('U' in r[2] or 'N' in r[2]):
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'0'),*r[3:])
# The Renaissance covers Europe with its journeys overseas. Regional files can add events with 5.
for i,r in enumerate(events):
    if 1350<=r[0]<=1600 and 'U' in r[2] and '5' not in r[2]:
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'5'),*r[3:])
# The Hundred Years' War takes in all of France, Britain and the Low Countries. Its file adds events elsewhere.
for i,r in enumerate(events):
    if 1337<=r[0]<=1453 and 'h' not in r[2] and (-5.2<=r[5]<=8.3 and 42.3<=r[6]<=51.6 or -11<=r[5]<=2 and 49.8<=r[6]<=59):
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'h'),*r[3:])
# Byzantium, the Ottoman Empire, Denmark and Prussia: their lands, and events elsewhere that name them.
def concerns(r,*words):return any(w in t for t in r[9:13] for w in words)
# Persia: Iran itself in every age, the lands of its empires in their time, and events elsewhere that name them.
PERSIAN='Persian','Parthia','Sasanian','Sassanid','Safavid','Qajar','Seljuk','Ilkhan','Tamerlane','Timur '
def iranian(x,y):
    # The south-west ends at the Zagros and Khuzistan, without the cities on the Tigris.
    return 44<=x<=63.5 and 25.2<=y<=39.8 and y>(38.5-(x-44)*2.1 if x<48 else 30.4 if x<49 else 27.5 if x<51 else 25.2) and not (x>61.5 and y>37)
SELEUCID='Seleuc','Antiochus','Antioch','Demetrius I','Laodice','Maccab','Hasmon','Achaeus','Molon','Tigranes'
# Prussia: the lands of the Teutonic Order, Brandenburg and Prussia in the borders of the year, see scripts/prussia.py.
PRUSSIAN='Prussia','Preuß','Brandenburg','Hohenzollern','Teutonic','Deutscher Orden','Deutschen Orden'
def realm(folder):
    """Tells whether a place lay in the lands of a map whose borders follow the timeline. Tints 0 to 4 are those of the country itself."""
    stages=[]
    for name,first,last,*_ in json.loads((root/f'public/{folder}/map.json').read_text())['stages']:
        data=json.loads((root/f'public/{folder}/{name}.json').read_text())
        rings=[]
        for state,_,shapes in data['shapes']:
            if data['states'][state][4]<5:rings+=[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for r in shapes]
        stages.append((first,last,rings))
    def inside(year,x,y):
        rings=next((s[2] for s in stages if s[0]<=year<=s[1]),[])
        return sum((b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a for r in rings for (a,b),(c,d) in zip(r,r[1:]+r[:1]))%2==1
    return inside
prussian=realm('prussia')
for i,r in enumerate(events):
    add=''
    if -720<=r[0]<=1925 and r[3]!='x' and (iranian(r[5],r[6]) or 19<=r[5]<=95 and (concerns(r,*PERSIAN,*(['Persia'] if r[0]>-330 else [])) or 'P' in r[2] and 'z' not in r[2] and r[0]<=-330 and r[5]>=26)):add+='4'
    if -321<=r[0]<=-63 and r[3]!='x' and (concerns(r,*SELEUCID) or -312<=r[0]<=-150 and 'P' in r[2] and 'z' not in r[2] and (r[5]>=35.5 and r[6]>=33 or r[5]>=43)):add+='q'
    if 330<=r[0]<=1453 and (19<=r[5]<=45 and 34.5<=r[6]<=45.5 or concerns(r,'Byzant','Constantinople')):add+='B'
    if 1299<=r[0]<=1700 and (19<=r[5]<=48 and (34.5 if r[0]<1516 else 29)<=r[6]<=45.5 or concerns(r,'Ottoman','Turkish','Suleiman')):add+='3'
    # Danish history elsewhere, such as in Norway, Estonia or England.
    if r[0]>=500 and concerns(r,'Danish','Denmark','Danes','Cnut','Christian IV','Jutland','Greenland'):add+='6'
    if 1226<=r[0]<=1947 and r[3]!='x' and (concerns(r,*PRUSSIAN) or prussian(r[0],r[5],r[6])):add+='p'
    if set(add)-set(r[2]):events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+add),*r[3:])
# Germany: today's country in every age, the Empire north of the Alps and the later German states in the borders of the
# year, see scripts/germany.py, and events elsewhere that name the Empire.
german=json.loads((root/'public/germany/map.json').read_text())
shapes=[[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for r in area] for area in german['areas']]
# Stages with a file of their own count their areas from 0 and keep them as rings of numbered lines, ~n backwards.
def ring(lines,numbers):
    points=[]
    for n in numbers:
        line=list(zip(accumulate(lines[max(n,~n)][2::2]),accumulate(lines[max(n,~n)][3::2])))
        points+=(line if n>=0 else line[::-1])[1 if points else 0:]
    return [(x/1000,y/1000) for x,y in points]
for first,_ in german['sheets']:
    drawn,start=json.loads((root/f'public/germany/{first}.json').read_text()),len(shapes)
    shapes+=[[ring(drawn['lines'],r) for r in area] for area in drawn['areas']]
    for r in german['rows']:
        if r[0]==first:r[3]=[u+start for u in r[3]]
german_frames=[(min(p[0] for r in a for p in r),min(p[1] for r in a for p in r),max(p[0] for r in a for p in r),max(p[1] for r in a for p in r)) if a else (0,0,0,0) for a in shapes]
def within(unit,x,y):
    w,s,e,n=german_frames[unit]
    return w<=x<=e and s<=y<=n and sum((b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a for r in shapes[unit] for (a,b),(c,d) in zip(r,r[1:]+r[:1]))%2==1
def in_germany(year,x,y):
    if not (2<x<23 and 46.4<y<56):return False
    # Until 1814 also the German lands beyond the Empire that belonged to the one of 1871, such as Silesia and East Prussia.
    rows=[r for r in german['rows'] if r[0]==1990 or r[0]==1871 and 1260<=year<=1814 or r[0]<=year<=r[1] and r[2] not in 'PFLx']
    return any(within(u,x,y) for r in rows for u in r[3])
for i,r in enumerate(events):
    if 'd' not in r[2] and (in_germany(r[0],r[5],r[6]) or 962<=r[0]<=1806 and r[3]!='x' and concerns(r,'Holy Roman','Heilige Römische Reich','Heiligen Römischen','Frederick Barbarossa','Emperor Frederick','Hohenstaufen','Charles V ','Maximilian I ','Westphalia')):
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'d'),*r[3:])
# Britain and Ireland, without the coast of France. Regional files can add events elsewhere with g.
for i,r in enumerate(events):
    if -11<=r[5]<=2 and 49.8<=r[6]<=61.5 and not (r[6]<50.3 and r[5]>-.5 or r[5]>1.55 and r[6]<51.1) and 'g' not in r[2]:
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'g'),*r[3:])
# The Wars of the Roses take in England, Wales and Ireland. Their file adds events elsewhere.
for i,r in enumerate(events):
    if 1455<=r[0]<=1487 and -11<=r[5]<=2 and 49.8<=r[6]<=55.84 and r[3]!='x' and 'õ' not in r[2]:
        events[i]=(*r[:2],r[2]+'õ',*r[3:])
# The civil wars in England, Scotland and Ireland: everything there from 1637 to 1660 but the naval battles with the Dutch, births and inventions.
for i,r in enumerate(events):
    if 'g' in r[2] and 'á' not in r[2] and 1637<=r[0]<=1660 and r[3] not in 'xid' and not set('n9')&set(r[2]):
        events[i]=(*r[:2],r[2]+'á',*r[3:])
# The Gothic War: older events of 526 to 562 that name its people. Its own file adds the rest.
gothic=re.compile(r"\bGoths?\b|\bGothic\b|Ostrogoth|Theoderic|Amalasuntha|Witigis|Totila|Narses|Belisarius (?:takes|enters|captures)|Vivarium")
for i,r in enumerate(events):
    if 526<=r[0]<=562 and 'ŕ' not in r[2] and r[3]!='x' and 6<=r[5]<=20 and 36<=r[6]<=47 and (gothic.search(r[9]+' '+r[11]) or r[7] in ('Milan','Pavia','Casilinum · Capua')):
        events[i]=(*r[:2],r[2]+'ŕ',*r[3:])
# British expansion overseas: the American War of Independence, events outside Europe that name Britain, and later ones on colonial rule and its end.
british=re.compile(r"\bBritish\b(?! Museum)|\bBritain|\bEngland\b|\bEnglish\b|East India Company|Scottish colony|\bRoyal Navy")
colonial=re.compile(r"British (?:rule|colon|Empire|India|mandate|occup|forces|troops|protect|control)|Commonwealth|Windrush")
for i,r in enumerate(events):
    overseas=not(-25<=r[5]<=45 and r[6]>=35.5)
    if 'e' not in r[2] and r[3]!='x' and '9' not in r[2] and (1497<=r[0]<=1913 and ('W' in r[2] or overseas and british.search(r[9]+' '+r[11]))
        or 1914<=r[0]<=2000 and not set('12')&set(r[2]) and colonial.search(r[9]+' '+r[11])):events[i]=(*r[:2],r[2]+'e',*r[3:])
# France under Louis XIV with the neighbours that he fought. Regional files can add events with 8.
for i,r in enumerate(events):
    if 1643<=r[0]<=1715 and '8' not in r[2] and (-5<=r[5]<=7 and 42.3<=r[6]<=51.2 and not (r[5]<1.6 and r[6]>50) or concerns(r,'Louis XIV','Turenne','Condé','France','French')):
        events[i]=(*r[:2],''.join(k for k in AREAS if k in r[2]+'8'),*r[3:])
# Russian history in all themes: Muscovy and the empire within the borders that they then had, and events
# anywhere, also of Kievan Rus and the Soviet Union, that name Russia or its cities.
russian=re.compile(r"\bRussia|\bRus\b|Muscov|Moscow|\btsar|Soviet|\bS(?:ain)?t\.? Petersburg|Petrograd|Leningrad|Novgorod|Siberia|Potemkin|Suvorov|Kutuzov|Red Army",re.I)
# Battles of the war of 1813 and 1814 in which Russian corps fought.
allied=re.compile('Lützen|Bautzen|Dresden|Katzbach|Kulm|Leipzig|Brienne|La Rothière|Craonne|Laon')
for i,r in enumerate(events):
    year,x,y=r[0],r[5],r[6]
    inside=1480<=year<=1917 and (31<=x<=180 and 54.5<=y<=78 or 1654<=year and 34<=x<=60 and 49<=y<=54.5
        or 1783<=year and 31<=x<=40 and 44.3<=y<=49 or 1721<=year and 22<=x<=31 and 56.5<=y<=60)
    if 'r' not in r[2] and (inside or 800<=year<=1991 and russian.search(r[9]+' '+r[11])
        or 1813<=year<=1814 and allied.search(r[9])):events[i]=(*r[:2],r[2]+'r',*r[3:])
# Spanish, Portuguese and Dutch expansion: the journeys of its map, and events overseas that name these powers.
overseas=re.compile(r"Portug|Spani|Spain|Dutch|Castil|Conquistador|\bNew Spain|East India Company founded|Iberian Union|Valladolid debate")
sailed={key for key,_ in json.loads((root/'public/expansion/map.json').read_text())['journeys']}
for i,r in enumerate(events):
    year,x,y=r[0],r[5],r[6]
    if 'i' in r[2] or not 1415<=year<=1800:continue
    away=(x<-12 or x>45 or y<36 and (x<-4.8 or y<30)) and (year>=1492 or x>-30)
    if r[15] in sailed or away and overseas.search(r[9]+' '+r[11]) or r[9] in ('Dutch East India Company founded','Iberian Union','Valladolid debate','Peace of Utrecht','Portugal restores its independence','Peace of Paris'):
        events[i]=(*r[:2],r[2]+'i',*r[3:])
# French history in all themes: the land of today's France, and events anywhere that name it, its rulers or explorers.
gaul=[(-5.4,48.8),(-1.9,50),(1.3,50.9),(2.5,51.15),(4.2,50.1),(5.9,49.6),(8.3,49),(7.55,47.55),(6.9,47.3),(5.9,46.3),(6.8,46.45),(7.1,45.4),(6.6,45.05),(7.1,44.2),(7.55,43.75),(6.3,42.9),(3.25,43.1),(3.2,42.4),(1.9,42.35),(0,42.65),(-1.9,43.35),(-1.5,45.5),(-2.6,47),(-5.1,47.8)]
def inside(x,y,ring):
    return sum((y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1 for (x1,y1),(x2,y2) in zip(ring,ring[1:]+ring[:1]))%2
french=re.compile(r"\bFrance|\bFrench|\bFrank(?:s|ish)\b|\bGauls?\b|\bGallic|\bNapoleon|\bBonaparte|\bCharlemagne|\bParisian|^Treaties of Rome")
explorers={'pytheas','rubruck','verrazzano','cartier','cartier-2','baret','laperouse','davidneel'}
# Named only in passing, or the Franks of Franconia and Frankfurt.
passing={'Colline Metallifere','Roskilde','Passau','Oxford','Pergolesi','Stresemann','Anne Frank','Elytis','Shackleton','bicycle patent','Chrome yellow','Hall\'s aluminium','Frances Phipps','Cathedral of Christ the Saviour'}
for i,r in enumerate(events):
    if 'f' in r[2]:continue
    if inside(r[5],r[6],gaul) or 8.5<=r[5]<=9.6 and 41.35<=r[6]<=43.05 or r[15] in explorers or french.search(r[9]+' '+r[11]) and not any(w in t for t in (r[7],r[9]) for w in passing):
        events[i]=(*r[:2],r[2]+'f',*r[3:])
# The crusades: the Levant and Cyprus from 1095 to the end of Hospitaller Rhodes, and events anywhere that name crusaders, their orders or main opponents.
crusading=re.compile(r"\b(?:C|c)rusad|Templar|Hospitaller|Saladin|Teutonic Order is|Knights settle|Jacques de Molay|\bRhodes falls|Siege of Rhodes")
for i,r in enumerate(events):
    if 'k' not in r[2] and r[3]!='x' and '9' not in r[2] and 1095<=r[0]<=1530 and (32<=r[5]<=39.5 and 29.2<=r[6]<=38 and r[0]<=1522 or crusading.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'k',*r[3:])
# The Templars: events that name them, and the battles and councils in which they took part.
templar=re.compile(r"\bTemplar|\bTemple Church|Jacques de Molay")
beside={(1187,'Battle of Hattin'),(1187,'Saladin takes Jerusalem'),(1177,'Saladin is defeated at Montgisard'),(1191,'Crusaders retake Acre'),(1212,'Battle of Las Navas de Tolosa'),
        (1244,'The army of the kingdom is destroyed'),(1250,'Louis IX is captured in Egypt'),(1291,'The fall of Acre'),(1291,'The last castles are abandoned')}
for i,r in enumerate(events):
    if 'é' not in r[2] and r[3]!='x' and '9' not in r[2] and ((r[0],r[9]) in beside or 1110<=r[0]<=1330 and templar.search(r[9]+' '+r[11])):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'é',*r[3:])
assert not beside,beside
# The Hanseatic League: events that name it, its offices, leading towns, pirates and rivals.
hanseatic=re.compile(r"\bHanse(?:atic)?\b|\bHansa\b|Steelyard|Peterhof in Novgorod|Störtebeker|Victual Brothers|Lübeck|\bVisby\b|Merchant Adventurers|[Hh]erring fair")
beside={(1161,'Artlenburg Privilege'),(1227,'Battle of Bornhöved'),(1360,'Valdemar IV regains Scania'),(1397,'The Kalmar Union'),(1478,'Moscow conquers Novgorod')}
passing={'A field hospital starts the Teutonic Order'}
for i,r in enumerate(events):
    if 'û' not in r[2] and r[3]!='x' and not set('9z')&set(r[2]) and r[9] not in passing and ((r[0],r[9]) in beside or 1143<=r[0]<=1669 and hanseatic.search(r[9]+' '+r[11])):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'û',*r[3:])
assert not beside,beside
# The Republic of Venice: events of its years that name it, and a few in its lands or wars that do not.
venetian=re.compile(r"\bVenice|\bVenetian")
beside={(1370,'Petrarch retires to Arquà'),(1443,'Donatello goes to Padua'),(1482,"Euclid's Elements in print"),(1495,'Aldine Press'),(1499,'Hypnerotomachia Poliphili'),(1501,"Petrucci's printed Odhecaton"),
        (1508,'Giorgione and Titian paint the German warehouse'),(1510,'Giorgione dies of the plague'),(1538,'Barbarossa wins at Preveza'),(1560,'Villa Barbaro at Maser'),(1564,'Tintoretto begins the Scuola di San Rocco'),
        (1567,'Palladio’s Villa Rotonda'),(1570,"Palladio's Four Books of Architecture"),(1571,'Famagusta surrenders and Cyprus becomes Ottoman'),(1571,'Battle of Lepanto'),(1573,'Veronese before the Inquisition'),
        (1585,'Teatro Olimpico opens in Vicenza'),(1588,'Tintoretto’s Paradise'),(1657,'Fourth battle of the Dardanelles'),(1699,'Treaty of Karlowitz'),(1718,'Peace of Passarowitz'),(1725,"Vivaldi's Four Seasons published")}
passing={'Barbarossa is beaten at Legnano','The Grand Master moves to Marienburg','Pius II dies waiting for his crusade','Vitruvian Man','Siege of Radstadt, the last fight','El Greco settles in Toledo','Mansfeld dies on the way to Venice'}
for i,r in enumerate(events):
    if 'è' not in r[2] and r[3]!='x' and 'z' not in r[2] and r[9] not in passing and ((r[0],r[9]) in beside or '9' not in r[2] and 697<=r[0]<=1797 and venetian.search(r[9]+' '+r[11])):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'è',*r[3:])
assert not beside,beside
# Normandy and the Norman conquest: events of other themes about its raids, dukes and wars. Its file holds the rest.
beside={(841,'Asgeir burns Rouen'),(843,'Nantes is sacked'),(845,'Ragnar’s fleet takes Paris'),(853,'Tours is burned'),(885,'The great siege of Paris'),(888,'Odo of Paris is chosen king'),(911,'Rollo receives Normandy'),
        (987,'Hugh Capet is elected king'),(1002,'St Brice’s Day massacre'),(1013,'Svein Forkbeard takes England'),(1016,'Cnut wins the English crown'),(1066,'Battle of Fulford'),(1066,'Battle of Stamford Bridge'),
        (1066,'Battle of Hastings'),(1071,'William I ends resistance at Ely'),(1077,'Bayeux Cathedral is consecrated'),(1086,'Domesday Book survey'),(1093,'Malcolm III of Scotland is killed at Alnwick'),(1095,'Durham Cathedral rises'),
        (1095,'The First Crusade is proclaimed'),(1138,'Battle of the Standard'),(1152,'Eleanor marries Henry Plantagenet'),(1170,'Murder of Thomas Becket'),(1174,'William the Lion is captured at Alnwick'),
        (1194,'Philip II loses his archives at Fréteval'),(1204,'Château Gaillard falls and Normandy becomes French')}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside:
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ù',*r[3:])
assert not beside,beside
# The Normans in southern Italy and Sicily: their events in the files of other themes. Its own file adds the rest.
beside={(1038,'Harald and the Varangians in Sicily'),(1071,'Bari falls to the Normans'),(1081,'Normans defeat Alexios at Dyrrhachion'),(1081,'Battle of Durazzo at sea'),(1082,'Venice wins trading privileges'),(1108,'Treaty of Devol'),
        (1154,"Al-Idrisi's world map"),(1190,'Two kings winter at Messina'),(1225,'Frederick II marries the heiress of Jerusalem'),(1229,'Frederick II drives the Templars from Sicily')}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside:
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ò',*r[3:])
assert not beside,beside
# Gothic cathedrals: their events in the files of other themes. Its own file adds the rest.
beside={(1140,'Gothic choir of Saint-Denis'),(1145,'Chartres Cathedral begun'),(1163,'Notre-Dame begins to rise'),(1170,'Roskilde Cathedral begun'),(1170,'Murder of Thomas Becket'),(1248,'Cologne Cathedral begun'),
        (1308,'A Gothic cathedral in Famagusta'),(1392,'Ulrich of Ensingen builds Ulm Minster'),(1420,'Work begins on the dome of Florence'),(1436,'Brunelleschi’s dome consecrated'),(1666,'Great Fire of London'),
        (1674,'A storm destroys the nave of Utrecht Cathedral'),(1793,'Festival of Reason in Notre-Dame'),(1880,'Cologne Cathedral is finished'),(2024,'Notre-Dame de Paris reopens after the 2019 fire')}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside:
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ï',*r[3:])
assert not beside,beside
# Castles and palaces: their events in the files of other themes. Its own file adds the rest.
beside={(1020,'Habsburg Castle'),(1062,'The archbishop abducts the king'),(1268,'Koldinghus guards the border'),(1808,'Koldinghus burns'),(1142,'The Hospitallers receive the Krak'),(1160,'Absalon’s castle at Copenhagen'),(1197,'Richard builds Château Gaillard'),(1202,'An earthquake damages the Krak'),(1204,'Château Gaillard falls and Normandy becomes French'),
        (1217,'The Templars build Château Pèlerin'),(1271,'The Krak surrenders to Baybars'),(1283,'Edward I builds castles in north Wales'),(1291,'The last castles are abandoned'),(1309,'The Grand Master moves to Marienburg'),
        (1448,'Berlin rises against the elector’s palace'),(1462,'Siege of the northern castles'),(1464,'Cannon break Bamburgh Castle'),(1498,'A garden painted in the castle'),(1517,'A new palace for Romorantin'),(1521,'Luther hides at the Wartburg'),
        (1540,'Château of Chambord'),(1585,'Kronborg is completed'),(1624,'Louis XIII builds a hunting lodge at Versailles'),(1625,'Frederiksborg Castle is completed'),(1631,'Swedes storm the castle of Würzburg'),(1651,'Oranienburg Palace'),
        (1668,'The Grand Canal of Versailles is begun'),(1682,'Court moves to Versailles'),(1698,'Schlüter rebuilds the Berlin Palace'),(1700,'Charlottenburg Palace'),(1710,'The chapel of Versailles'),(1745,'Sanssouci built in Potsdam'),(1763,'New Palace in Potsdam'),
        (1766,'Eszterháza Palace and Haydn'),(1770,'A royal wedding opens the opera of Versailles'),(1817,'Wartburg Festival'),(1837,'Versailles becomes a museum of French history'),(1917,'Cecilienhof, the last Hohenzollern palace'),(1950,'The GDR blows up the Berlin Palace')}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside:
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ã',*r[3:])
assert not beside,beside
# data/castle-ties*.txt names further events of other files that happened at a castle: its id, year and English title.
tied={}
for line in lines('castle-ties*.txt'):
    if not line or line[0]=='#':continue
    key,year,name=line.split(' ',2)
    tied.setdefault((int(year),name),[]).append(key)
unused=set(tied)
for i,r in enumerate(events):
    if (r[0],r[9]) in tied:
        unused.discard((r[0],r[9]))
        if 'ã' not in r[2] and any(key in castles for key in tied[r[0],r[9]]):events[i]=(*r[:2],r[2]+'ã',*r[3:])
assert not unused,unused
# The establishing of Christianity: events up to the schism of 1054 that name the faith, its people, places and councils, but not Buddhist ones, and a few that do not name it.
christian=re.compile(r"\bChrist|[Cc]hurch|\b[Bb]ishop|Archbishop|\b[Pp]opes?\b|\b[Pp]apal|[Mm]issionar|\bmonks?\b|[Mm]onast|\b[Aa]bb(?:ey|ot|ess)|[Bb]apti|\b[Cc]athedral|\b[Gg]ospel|\bBible|Jesus|\b[Pp]atriarch|\bicons?\b|\b[Ss]aints?\b|\bSt\.? [A-Z]")
beside={(203,'Perpetua and Felicity are executed'),(312,'Battle of the Milvian Bridge'),(313,'Agreement at Milan'),(363,'Work begins to rebuild the Jewish Temple'),(391,'Serapeum of Alexandria is destroyed'),
        (393,'Ancient Olympic Games come to an end'),(614,'The Persians take Jerusalem'),(630,'The True Cross returns to Jerusalem'),(655,'Penda dies at the Winwæd'),(829,'Ansgar preaches at Birka'),
        (863,'Cyril and Methodius in Moravia'),(863,'Cyril and Methodius go to Moravia'),(1000,'Otto III at the grave of Adalbert')}
passing={'Storm saves a Roman army','Emperor Avitus is deposed','Great Mosque of Damascus','Tower of the ribat of Sousse','Asgeir burns Rouen','The Great Army winters at Repton','St Brice’s Day massacre','Cahokia, city of mounds'}
for i,r in enumerate(events):
    if 'ê' not in r[2] and r[3]!='x' and not set('9z')&set(r[2]) and r[9] not in passing and ((r[0],r[9]) in beside
            or -6<=r[0]<=1054 and (r[5]<75 or 'Christian' in r[11]) and christian.search(r[9]+' '+r[11])):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ê',*r[3:])
assert not beside,beside
# The Christian orders: events anywhere that name monks, nuns, friars, abbeys or an order, but not Buddhist ones, and a few that do not name them.
cloister=re.compile(r"\b[Mm]onks?\b|[Mm]onast|\b[Nn]uns?\b|\b[Aa]bb(?:ey|ot|ess)|\b[Ff]riars?\b|\b[Cc]onvent\b|\b[Hh]ermits?\b|\bJesuit|Franciscan|Dominican\b(?! Rep)|Benedictine|Cistercian|Carthusian|Carmelite|Augustinian|Capuchin|Ursuline|Bridgettine|Hospitaller|Teutonic|Order of Christ|\b[Mm]issions\b|Francis of Assisi|Francis Xavier|Aquinas")
named=re.compile(r"Jesuit|Franciscan|Dominican|Catholic|\b[Ff]riar") # needed east of the Indus, where most monks are Buddhist
beside={(1119,'The Templars are founded'),(1129,'The Templars receive a rule'),(1307,'The Templars are arrested'),(1312,'The Council of Vienne ends the Templars'),(1314,'Jacques de Molay is burned')}
passing={'Battle of Chester','Pepin becomes king of the Franks','Tower of the ribat of Sousse','Asgeir burns Rouen','Prague becomes a bishopric','Cahokia, city of mounds','Peter the Hermit leaves Cologne','Valdemar wins on Grathe Heath','Battle of Sandwich',
         'The Medici are driven out of Florence','Salvador becomes capital of Brazil','Formula of Concord','Henry IV becomes a Catholic','Battle of Elchingen','San Martín’s first battle in America','Allies take Monastir','Students take the Stone of Scone','First flight of the Space Shuttle'}
for i,r in enumerate(events):
    if 'ú' not in r[2] and r[3]!='x' and not set('9z')&set(r[2]) and r[9] not in passing and ((r[0],r[9]) in beside
            or r[0]>=250 and cloister.search(r[9]+' '+r[11]) and (r[5]<70 or named.search(r[9]+' '+r[11]))):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'ú',*r[3:])
assert not beside,beside
# The Reformation: events that name its people, churches, texts and wars, and a few that do not name them. Its file adds the rest.
reforming=re.compile(r"Reformation|\bLuther|Zwingli|Calvin|Protestant|Huguenot|Anabaptist|\bReformed\b|Presbyterian|Puritan|Melanchthon|Hussite|\bHus\b|Jesuits?\b|Council of Trent|Schmalkald|Inquisition|heretic|heresy|Prayer Book|Act of Supremacy|monasteries|iconocla|Counter-Reformation|\bBible|indulgence")
beside={(1498,'Savonarola executed in Florence'),(1511,"Erasmus' Praise of Folly printed"),(1516,'Erasmus publishes the Greek New Testament'),(1522,'Adrian of Utrecht becomes pope'),(1525,'The Twelve Articles of the peasants'),
        (1528,'The Capuchins go their own way'),(1535,'Angela Merici founds the Ursulines'),(1545,'Massacre of the Waldensians'),(1547,'Battle of Mühlberg'),(1549,"Kett's Rebellion in Norwich"),
        (1555,'Charles V abdicates in Brussels'),(1556,'Archbishop Cranmer is burned at Oxford'),(1562,'Teresa of Ávila founds her first convent'),(1567,'Alba’s Council of Blood'),(1568,'Dutch Revolt against Spain'),(1569,'Rising of the northern earls'),
        (1573,'Warsaw Confederation'),(1578,'The Alteration of Amsterdam'),(1579,'Union of Utrecht'),(1579,'Union of Arras'),(1587,'Execution of Mary, Queen of Scots'),(1588,'The duke of Guise is murdered at Blois'),(1605,'Gunpowder Plot')}
passing={'The Imitation of Christ','The Urbino Bible is completed','Spanish Inquisition established','University of Copenhagen','Joseph founds a monastery at Volokolamsk','Grunewald hunting lodge','Heilbronn opens its gates','The Werra band',
         'Jürgen Wullenwever becomes mayor','Tintoretto begins the Scuola di San Rocco','First dated book printed in Moscow','Battle on the Zuiderzee','Veronese before the Inquisition','Veronica Franco publishes her poems','Statute against witchcraft'}
for i,r in enumerate(events):
    if 'í' not in r[2] and r[3]!='x' and not set('9z')&set(r[2]) and (r[0],r[9]) not in passing and r[9] not in passing and ((r[0],r[9]) in beside
            or 1378<=r[0]<=1618 and -25<=r[5]<=46 and 35<=r[6]<=71 and reforming.search(r[9]+' '+r[11])):
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'í',*r[3:])
assert not beside,beside
# The Minoan world: the Aegean of the Bronze Age, and events elsewhere that name its peoples. Its file adds the rediscovery.
minoan=re.compile(r"\bMinoan|\bMycenaean|\bAhhiyawa|\bAegean|\bCret(?:e|an)|\bKeftiu")
for i,r in enumerate(events):
    if 'v' not in r[2] and r[3]!='x' and -3500<=r[0]<=-1050 and (19<=r[5]<=30.5 and 34.7<=r[6]<=41.8 or minoan.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'v',*r[3:])
# Malta: every event on or beside the islands, and those elsewhere whose title names them.
for i,r in enumerate(events):
    if 'à' not in r[2] and r[3]!='x' and '9' not in r[2] and (14.1<=r[5]<=14.65 and 35.7<=r[6]<=36.12 or re.search(r"\bMalta\b|Operation Pedestal",r[9])):
        events[i]=(*r[:2],r[2]+'à',*r[3:])
# Easter Island in the same way.
for i,r in enumerate(events):
    if 'ā' not in r[2] and r[3]!='x' and '9' not in r[2] and (-109.6<=r[5]<=-109.1 and -27.3<=r[6]<=-27 or re.search(r"\b(?:Easter Island|Rapa Nui)\b",r[9])):
        events[i]=(*r[:2],r[2]+'ā',*r[3:])
# St Helena: every event on the island and beside it, and those elsewhere whose title names it.
for i,r in enumerate(events):
    if 'ĥ' not in r[2] and r[3]!='x' and '9' not in r[2] and (-5.9<=r[5]<=-5.5 and -16.1<=r[6]<=-15.8 or 'St Helena' in r[9]):
        events[i]=(*r[:2],r[2]+'ĥ',*r[3:])
# Hawaii and Tahiti with the Society Islands in the same way.
for i,r in enumerate(events):
    if r[3]!='x' and '9' not in r[2]:
        add=''.join(mark for mark,here in (('ħ',-160.7<=r[5]<=-154.6 and 18.8<=r[6]<=22.4 or re.search(r"\b(?:Hawai|Pearl Harbor)",r[9])),('ţ',-152.5<=r[5]<=-149 and -18<=r[6]<=-16 or 'Tahiti' in r[9])) if here and mark not in r[2])
        if add:events[i]=(*r[:2],r[2]+add,*r[3:])
# Norse Iceland and Greenland: Iceland until the Reformation and its republic, Greenland until Hans Egede looks for the
# Norse, and Vinland.
norse=re.compile(r"Vinland|America|Naddodd|Ingólfr|Iceland|Althing|Greenland|Norse|Hvalsey|cairns in the far north|Western Settlement|Thule people|Hans Egede")
for i,r in enumerate(events):
    if 'ð' not in r[2] and r[3]!='x' and '9' not in r[2] and norse.search(r[9]) and (-25<=r[5]<=-13 and 63<=r[6]<=67 and (790<=r[0]<=1600 or r[0]==1944)
            or -74<=r[5]<=-42 and 59<=r[6]<=79 and 980<=r[0]<=1721 or -56<=r[5]<=-55 and 51<=r[6]<=52 and 990<=r[0]<=1030):
        events[i]=(*r[:2],r[2]+'ð',*r[3:])
# The Danish and Brandenburg colonies: everything on St Thomas, St John and St Croix since 1650, and events elsewhere whose title names them.
colony=re.compile(r"Groß Friedrichsburg|Tranquebar|Serampore|Danish fort on the Gold Coast|Hans Egede|Denmark (?:decides to end its slave trade|settles Saint Thomas|sells the Virgin Islands)|Danish West Indies|Greenland is no longer a colony|Home rule in Greenland")
for i,r in enumerate(events):
    if 'ď' not in r[2] and r[3]!='x' and '9' not in r[2] and r[0]>=1616 and (-65.1<=r[5]<=-64.5 and 17.6<=r[6]<=18.4 or colony.search(r[9])):
        events[i]=(*r[:2],r[2]+'ď',*r[3:])
# The East India Company: its own events are in chronology-eastindia.txt. These of other regions belong to its story too.
company=re.compile(r"""^(?:English East India Company chartered|Dutch East India Company founded|Denmark founds an East India Company|French East India Company|First French factory in India
    |Batavia is founded|Dutch trading post at Hirado|English beat the Portuguese at Swally|Sir Thomas Roe at Jahangir|Danish trading post at (?:Tranquebar|Serampore)|Persia takes Hormuz
    |(?:The )?Dutch wipe out the English post on Amboyna|Battle off Hormuz|Fort St\.? George at Madras|.*St Helena|Bombay comes to Charles II|Shivaji sacks Surat|The French settle at Pondicherry
    |Battle of Khanderi|English settle at Calcutta|Henry Every robs|Kidd takes the Quedagh Merchant|Thanjavur besieges Tranquebar|The Danish Asiatic Company|The French take Madras
    |La Bourdonnais fights|Siraj ud-Daula takes Calcutta|Clive retakes Calcutta|Capture of Chandernagore|Battle of Plassey|Pocock and d.Aché|Lally takes Fort St David|Naval battle off Negapatam
    |Battle of Condore|Battle of the Hooghly|Siege of Madras fails|Storming of Masulipatam|Dutch defeat at Bedara|Battle of Wandiwash|Fall of Pondicherry|Warren Hastings becomes governor-general
    |Boston Tea Party|Battle of (?:Sadras|Providien|Negapatam|Trincomalee|Cuddalore)|Penang becomes a British port|Ceylon passes to Britain|End of the Dutch East India Company
    |British missionaries find refuge in Danish Serampore|Battle of Pulo Aura|Maratha power is broken|Raffles founds British Singapore|(?:First|Second) war against Burma|The Burney treaty
    |China seizes the opium at Canton|First battle of Chuenpi|Britain takes Aden|Treaty of Nanking|Denmark sells its towns in India|Battle of (?:Sobraon|Gujrat)
    |Depot for indentured workers on Mauritius|Indian Rebellion begins at Meerut|Killings at Cawnpore|Siege of the Lucknow residency|The Crown takes over India)""".replace('\n    ',''))
for i,r in enumerate(events):
    if 'ē' not in r[2] and r[3]!='x' and '9' not in r[2] and 1600<=r[0]<=1874 and company.search(r[9]) and not (r[0]>1834 and 'St Helena' in r[9]):
        events[i]=(*r[:2],r[2]+'ē',*r[3:])
# The Hittites: Anatolia and northern Syria until the end of the Neo-Hittite kingdoms, and events of that time anywhere that name them.
hittite=re.compile(r"Hittit|\bHatt[iu]|Mitanni|Kadesh|Anatolia|Sea Peoples")
for i,r in enumerate(events):
    if 'u' not in r[2] and r[3]!='x' and '9' not in r[2] and -2600<=r[0]<=-680 and (26<=r[5]<=39.5 and 34.4<=r[6]<=42.3 or hittite.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'u',*r[3:])
# The Peloponnesian War: everything in the Aegean and the Greek mainland in its years, and Sicily and southern Italy with its two expeditions.
for i,r in enumerate(events):
    if 'ü' not in r[2] and r[3]!='x' and not set('z9')&set(r[2]) and -435<=r[0]<=-403 and (19<=r[5]<=30.5 and 34.7<=r[6]<=41.8 or r[0]<=-412 and 12<=r[5]<=18.6 and 36.6<=r[6]<=41):
        events[i]=(*r[:2],r[2]+'ü',*r[3:])
# Japan in every age with Okinawa and Hokkaido, and events elsewhere that name it. The shoguns share those of 1180 to 1869.
japan=re.compile(r"\bJapan|\bshogun|\bTokugawa|\bHideyoshi")
passing={(845,'The Tang court closes Buddhist monasteries'),(1557,'Portuguese settle at Macau'),(1869,'Great Northern Telegraph Company'),(1948,'Burma becomes independent')} # name Japan only in passing
def in_japan(x,y):return 122.5<=x<=131.5 and 24<=y<30.5 or 128.4<=x<=142 and 30.5<=y<34.75 or 131<=x<=142.5 and 34.75<=y<41.6 or 139.3<=x<=146.2 and 41.6<=y<=45.6
for i,r in enumerate(events):
    if r[3]!='x' and '9' not in r[2] and (r[0],r[9]) not in passing and (in_japan(r[5],r[6]) or japan.search(r[9]+' '+r[11])):
        add=set('jt' if 1180<=r[0]<=1869 else 'j')-set(r[2])
        if add:events[i]=(*r[:2],r[2]+''.join(sorted(add)),*r[3:])
# The Khmer Empire and Thailand: their lands in the borders of the year, see scripts/siam.py, and events elsewhere that name them.
siamese=re.compile(r"\bSiam(?:ese)?\b(?! cat| twin)|\bThai(?:land)?\b|\bKhmer|\bCambodia|\bAngkor")
held=realm('siam')
for i,r in enumerate(events):
    if 'y' not in r[2] and r[3]!='x' and '9' not in r[2] and (siamese.search(r[9]+' '+r[11]) or r[0]>=50 and held(r[0],r[5],r[6])):
        events[i]=(*r[:2],r[2]+'y',*r[3:])
# China from the Opium War on, with Taiwan, Tibet and Xinjiang, and later events elsewhere that name it.
chinese=re.compile(r"\bChin(?:a|ese)\b|\bTaiwan|\bTibet|\bHong Kong|\bMacau|\bManchu(?:ria|kuo)|\bBeijing|\bPeking\b|\bShanghai")
passing={(1846,'Andrew Kim Taegon, the first Korean priest'),(1869,'Great Northern Telegraph Company'),(1890,'Kitasato finds the cure for tetanus'),(1952,'Sven Hedin dies'),(1988,'Summer Olympics in Seoul')}
for i,r in enumerate(events):
    if (r[0],r[9]) not in passing and 'ø' not in r[2] and r[0]>=1839 and r[3]!='x' and '9' not in r[2] and ('C' in r[2] or 119<=r[5]<=122.2 and 21.8<=r[6]<=26.5 or chinese.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ø',*r[3:])
# The modern Middle East: from Libya's border to Iran since the end of the First World War. Its file adds events elsewhere, such as in Entebbe or Geneva.
for i,r in enumerate(events):
    year,x,y=r[0],r[5],r[6]
    near=24.7<=x<=63.5 and 12<=y<=42 and not (x<36.5 and y<21.8 or x<42.5 and y<16 or x<28.3 and 34.7<y<39.8 or x<26 and y>39 or x>61.5 and y>36.8 or x>44.8 and y>39.8 or x>41.5 and y>41.2 or 46<x<48.5 and y>39.3)
    if 'å' not in r[2] and r[3]!='x' and year>=1918 and near and not set('9mz')&set(r[2]) and not (year<=1918 and '1' in r[2] or 1939<=year<=1945 and '2' in r[2]):
        events[i]=(*r[:2],r[2]+'å',*r[3:])
# Canada: today's country in every age with its shores, see scripts/canada.py, events elsewhere that name it, and the journeys to its coasts and rivers.
canadian=re.compile(r"\bCanad(?:a|ian)|\bQu[eé]bec|\bNewfoundland|\bNova Scotia|\bAcadia|\bNew France\b|Hudson[’']s Bay Company|\bKlondike|\bHalifax, Nova|\bVinland")
to_canada={'vinland','cabot','cartier','cartier-2','frobisher','hudson','baffin','parry','ross-boothia','franklin','rae','mcclure','mackenzie','discovery','gjoa','sverdrup','st-roch'}
canada=json.loads((root/'public/canada/map.json').read_text())
def ring_of(numbers):
    points=[]
    for n in numbers:
        line=canada['arcs'][n if n>=0 else ~n]
        line=[(x/1000,y/1000) for x,y in zip(accumulate(line[::2]),accumulate(line[1::2]))]
        points+=(line if n>=0 else line[::-1])[bool(points):]
    return points
# Provinces and territories have the tints 0 and 4. The neighbours keep their own shores.
home,abroad=[],[]
for state,_,rings,_,last in canada['shapes']:
    if last==canada['shapes'][-1][4]:(home if canada['states'][state][4] in (0,4) else abroad).extend(map(ring_of,rings))
def beside(x,y,ring):
    return any((x-a-(t:=max(0,min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2 or 1))))*(c-a))**2+(y-b-t*(d-b))**2<.04 for (a,b),(c,d) in zip(ring,ring[1:]))
def in_canada(x,y):
    if not (-142<x<-50 and 41<y<84):return False
    return sum(inside(x,y,r) for r in home)%2==1 or not any(inside(x,y,r) for r in abroad) and any(beside(x,y,r) for r in home)
for i,r in enumerate(events):
    if 'ö' not in r[2] and (r[15] in to_canada or r[3]!='x' and (in_canada(r[5],r[6]) or canadian.search(r[9]+' '+r[11]))):
        events[i]=(*r[:2],r[2]+'ö',*r[3:])
# The United States: events of all themes within today's borders, see scripts/usa.py, and events elsewhere that name the country or its forces.
american=re.compile(r"\bUnited States|\bAmericans?\b(?! Museum)|\bUSS?\b|\bU\.S\.")
# Named only in passing.
aside=re.compile('Necker|Constitution of Cádiz|Gournia|Edward VIII|Marshal Sarit|wartime bomb|Wartime bombs')
union=json.loads((root/'public/usa/map.json').read_text())
rings=[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for u in {u for r in union['rows'] if r[1]>=2026 for u in r[3]} for r in union['areas'][u]]
frames=[(min(p[0] for p in r),min(p[1] for p in r),max(p[0] for p in r),max(p[1] for p in r)) for r in rings]
def in_states(x,y):
    # Harbours and capes may lie just outside the simplified coast.
    return any(sum(w<=a<=e and s<=b<=n and inside(a,b,r) for r,(w,s,e,n) in zip(rings,frames))%2 for a,b in ((x,y),(x-.05,y),(x+.05,y),(x,y-.05),(x,y+.05)))
for i,r in enumerate(events):
    if 'ä' not in r[2] and r[3]!='x' and '9' not in r[2] and (in_states(r[5],r[6]) or 1776<=r[0] and american.search(r[9]+' '+r[11]) and not aside.search(r[9])):
        events[i]=(*r[:2],r[2]+'ä',*r[3:])
# The Great Depression: events of 1929 to 1939 anywhere that name the slump, its unemployed or the end of the gold standard.
slump=re.compile(r"\b(?:economic|world|great) (?:crisis|depression)|\bthe depression|\bunemploy|gold standard|Jarrow March|Kanslergade|The Popular Front",re.I)
for i,r in enumerate(events):
    if 'ñ' not in r[2] and r[3]!='b' and 1929<=r[0]<=1939 and slump.search(r[9]+' '+r[11]):
        events[i]=(*r[:2],r[2]+'ñ',*r[3:])
# The Native peoples of North America: events between Mexico and Greenland that name them. Its file adds their own history.
native=re.compile(r"\bNative (?:American|people|nation|all|village|land)|\bIndians?\b(?! (?:motorcycle|Ocean|Removal))|\bInuit|Iroquois|Haudenosaunee|Mohawk|Cherokee|Pueblo|Lakota|\bSioux(?! City)|Shawnee|Lenape|Powhatan|Tlingit|Cree\b|\bPontiac|Wampanoag|Dorset people|Thule people|Skræling|Pocahontas|Abenaki|First Nation|Mi’kmaq|Beothuk|Saqqaq people|Alaska sold|Native fighters|Norse woodcutters|Hernando de Soto|O’odham|coastal peoples")
for i,r in enumerate(events):
    if 'l' not in r[2] and '9' not in r[2] and -170<=r[5]<=-50 and (r[6]>=29.5 or r[6]>=25 and r[5]>-84) and native.search(r[9]+' '+r[11]):
        events[i]=(*r[:2],r[2]+'l',*r[3:])
# The Cold War in all themes: events anywhere of 1945 to 1991 that name the blocs, their leaders, weapons or wars.
cold=re.compile(r"\bSoviet|\bNATO\b|\bWarsaw Pact|[Cc]ommunis|\bCIA\b|\bCold War|\bBerlin Wall|\bWest Berlin|\bVietnam|\bViet Minh|\bNorth Korea|\bKhrushchev|\bGorbachev|\bKhmer Rouge|\bEast German|\b[Nn]uclear (?:war|weapon|bomb|missile|test)|[Aa]tomic bomb|[Hh]ydrogen bomb|\bMarshall Plan|\bUN troops|\bInchon|\bSolidarity\b")
colder={'Coup against Mosaddegh in Iran','American troops land in Lebanon','Revolution ends the monarchy in Iraq','Six-Day War','Egypt crosses the Suez Canal in the October War','Nasser nationalises the Suez Canal','Islamic Revolution in Iran','The DEW Line across the Arctic','Canadians hold Kapyong in Korea','Canada wins the Summit Series','The Yalta Conference','Liberation and the 38th parallel','Jeju uprising','Republic of Korea','The Pusan Perimeter','Landing at Incheon','Chosin Reservoir','Evacuation of Hungnam','Armistice at Panmunjom','Mao proclaims the People’s Republic of China','Two German states founded','The inner German border is sealed','Nationalisation of the Suez Canal Company','British and French land in the Suez crisis','Kennedy in Berlin','Willy Brandt in Erfurt','Brandt kneels in Warsaw','The Carnation Revolution','Helsinki Final Act','Protest against new missiles','The Chernobyl disaster','The Baltic Way','Seventy thousand march in Leipzig','The army crushes the protests on Tiananmen Square','First free elections in the GDR','German reunification','Truman Doctrine','Cuban Missile Crisis','Bay of Pigs invasion','Senator McCarthy is censured','Explorer 1, the first US satellite','First American in space','Apollo 11 lands on the Moon','US combat troops land in Vietnam','Shots at Kent State University','Fall of Saigon','INF Treaty','Trinity, the first atomic bomb'}
passing={'The Soviet station Mirny','Vostok station','Egyptian missiles sink the Eilat','First surface ship at the North Pole','French agents sink the Rainbow Warrior','Battle of the Paracel Islands','Battle of Johnson South Reef','The prison S-21','Summer Olympics in Seoul'} # name the blocs only in passing
for i,r in enumerate(events):
    if r[9] in passing or not 1945<=r[0]<=1991:continue
    if 'ç' not in r[2] and (r[9] in colder or r[3]!='x' and '9' not in r[2] and '2' not in r[2] and cold.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ç',*r[3:])
# The Vietnam War in all themes: events of 1945 to 1975 in Vietnam, Laos and Cambodia, and events elsewhere that name the war or its peace.
indochina=re.compile(r"\bVietnam|\bIndochina\b|\bViet Minh|\bKhmer Rouge|\bHo Chi Minh|\bwar in Cambodia|\bHanoi\b|\bSaigon\b")
passing={'The World Court awards Preah Vihear to Cambodia'} # in the area, but not of the war
for i,r in enumerate(events):
    near=99.5<=r[5]<=110 and 8<=r[6]<=23.5 and not (r[5]<105 and 14.4<r[6]<17.3 or r[5]<102.3 and r[6]<14.4)
    if 'â' not in r[2] and 1945<=r[0]<=1975 and r[9] not in passing and r[3]!='x' and '9' not in r[2] and (near or indochina.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'â',*r[3:])
# National Socialism and Communism in all themes: events of 1917 to 1991 that name the two, their leaders, their police or their camps.
ideologies=re.compile(r"\bNazis?\b|\bNSDAP\b|\bNational Socialis|\bHitler\b|\bGestapo\b|\bThe SS\b|\bSS men\b|\bHimmler\b|\b[Cc]ommunis[tm]|\bBolshevi|\bLenin\b|\bStalin\b|\bMao\b|\bGulag\b|\bHolocaust\b|\b[Cc]oncentration camp|\bAuschwitz\b|\bTreblinka\b|\b[Gg]hetto|\bMussolini\b|\b[Ff]ascis[tm]|\bFranco\b|\bKhmer Rouge\b|\bPol Pot\b|\bStasi\b|\bSolidarity\b|\bBerlin Wall\b")
of_both={'Nuremberg Laws','German–Soviet Pact','Germany invades the Soviet Union','Soviet Union invades eastern Poland','The Soviet Union occupies the Baltic states','Murder of the Sinti and Roma','Graves found at Katyn','Mass shooting of Jews around Lublin',
    'Jews must wear the star','Majdanek is liberated','Mauthausen is liberated','Liberation of Bergen-Belsen','Rescue of the Danish Jews','Students burn books','Germany occupies Prague','Massacre at Babyn Yar','Democratic People’s Republic of Korea',
    'North Vietnam admits errors in the land reform','Laos becomes a people’s republic','The Cuban Revolution wins','The Prague Spring is crushed','End of the Munich Soviet Republic','Soviet power closes the monasteries','Soviet troops shoot strikers',
    'Shipyard workers are shot in Poland','Gorbachev becomes Soviet leader','The red flag comes down','The army crushes the protests on Tiananmen Square','Bishop Galen speaks against murder','Uprising of 17 June in East Germany','Solzhenitsyn is expelled',
    'Charter 77','Andrei Sakharov is banished','The Baltic Way','The Great Famine','The Great Leap Forward and the first commune','Uprising in Lhasa and flight of the Dalai Lama','Birth of Sophie Scholl','Picasso\'s Guernica'}
passing={'Simone Veil’s law on abortion','The Colonial Exhibition','Sven Hedin dies','Battle of the Barents Sea','Battle of Britain','Battle of Cape Spartel in the Spanish Civil War','Romansh becomes a national language','Allied landing on Sicily',
    'British boats raid Kronstadt','The Mayaguez and the battle of Koh Tang','German troops land in Georgia','SEATO is founded','Americans leave Phnom Penh','The Tet Offensive'} # name them only in passing
assert of_both|passing<={r[9] for r in events}
for i,r in enumerate(events):
    if 'ý' not in r[2] and 1917<=r[0]<=1991 and r[9] not in passing and r[3]!='x' and '9' not in r[2] and (r[9] in of_both or ideologies.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ý',*r[3:])
# Goethe, Schiller and their circle in all themes: events of 1749 to 1832 that name one of them.
circle=re.compile(r"\bGoethe|\bSchiller\b|\bHerder\b|\bWieland\b|\bLessing\b|\bMoses Mendelssohn|\bImmanuel Kant|\bKant’s|\bLichtenberg\b|\bKlopstock|\bAnna Amalia|\bGeorg Forster|\bHumboldt\b|\bHegel\b|\bFichte\b|\bSchelling\b|\bSchlegel|\bSchleiermacher|\bNovalis|\bTieck\b|\bHölderlin|\bKleist\b|\bBrentano|\bvon Arnim|\bGrimms?\b|\bSchopenhauer|\bHeinrich Heine|\bWolzogen|\bSavigny|\bMadame de Staël")
for i,r in enumerate(events):
    if 'ŵ' not in r[2] and 1749<=r[0]<=1832 and r[3]!='x' and '9' not in r[2] and circle.search(r[9]+' '+r[11]):
        events[i]=(*r[:2],r[2]+'ŵ',*r[3:])
# The Enlightenment in all themes: events of 1687 to 1804 that name one of its people or subjects.
reason=re.compile(r"\bEnlightenment\b|\benlightened\b|\bIsaac Newton|\bNewton[’']s\b|\bJohn Locke|\bLocke[’']s\b|\bLeibniz\b|\bThomasius\b|\bChristian Wolff|\bGottsched\b|\bLessing\b|\bMendelssohn[’']s\b|\bMoses Mendelssohn|\bImmanuel Kant|\bKant[’']s\b|\bWinckelmann|\bMontesquieu|\bVoltaire|\bDiderot|\bd’Alembert|\bRousseau|\bEncyclopédie|\bBuffon\b|\bCondorcet|\bLavoisier|\bTurgot|\bOlympe de Gouges|\bMaupertuis|\bDavid Hume|\bAdam Smith|\bGibbon\b|\bPriestley|\bWollstonecraft|\bEquiano|\bHerschel\b|\bEuler\b|\bHaller\b|\bLinnaeus|\bLomonosov|\bRadishchev|\bHolberg\b|\bStruensee|\bBeccaria|\bVico[’']s\b|\bPombal\b|\bBenjamin Franklin|\bFranklin[’']s\b|\bThomas Paine|\bPhillis Wheatley|\bPestalozzi")
reason_too={'Declaration of Independence','Joseph II grants toleration','Declaration of the Rights of Man and of the Citizen','The Constitution','Catherine’s Legislative Commission','The pope dissolves the Jesuits','University of Göttingen opens','University of Halle','British Museum opens',
    'Lisbon earthquake','Danish peasants become free','John Peter Zenger is acquitted','Anna Göldi is executed as a witch','Denmark decides to end its slave trade',
    'Radishchev’s Journey','Olympe de Gouges and Madame Roland are executed','Catherine the Great takes power','Goethe and Moritz in Rome'}
assert reason_too<={r[9] for r in events},reason_too-{r[9] for r in events}
for i,r in enumerate(events):
    if 'ą' not in r[2] and 1687<=r[0]<=1804 and r[3]!='x' and '9' not in r[2] and (r[9] in reason_too or reason.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ą',*r[3:])
# European colonies in all themes: the expansion of Spain, Portugal, the Netherlands and Britain overseas, without the campaigns of the American War
# of Independence, and events anywhere from 1415 that name colonies, their conquest or their end.
settled=re.compile(r"\b[Cc]olon(?:y|ies|ial\w*|is\w+)\b|\b[Pp]rotectorate\b|\bNew France\b|\bNew Sweden\b|\bRussian America\b|\bSaint-Domingue\b|\bDanish West Indies\b|\bTranquebar\b|\bGerman (?:East|South West) Africa\b|\bIndochina\b")
overseas_too={'French gunboats force the Chao Phraya','Fall of Tsingtao','A Danish fort on the Gold Coast','La Salle claims Louisiana','Groß Friedrichsburg, a Brandenburg fort in Africa','The Code noir','Louisiana Purchase','Brazil declares independence','Battle of Ayacucho','Bolivia is founded',
    'French invasion of Algeria','Parliament ends slavery in the empire','France takes Puebla in Mexico','Alaska sold to the United States','Suez Canal opens','Germany seizes Jiaozhou Bay','Battle of Manila Bay','Peace of Paris ends Spain’s empire',
    'Philippine-American War','The Boxer Protocol','War against the Herero and Nama','Allies complete the conquest of Cameroon','Sykes-Picot Agreement carves up Ottoman lands','Lettow-Vorbeck surrenders','Mandates for the Arab lands at San Remo','Great revolt against French rule in Syria',
    'British landing on Madagascar','Bloodshed at Sétif and Guelma','Indonesia proclaims independence','Cambodia becomes independent','The Algerian War begins','Vietnam is divided at Geneva','Nasser nationalises the Suez Canal','The Congo becomes independent','Police kill Algerian demonstrators',
    'Patrice Lumumba is murdered','The Évian Accords','The Carnation Revolution','Angola: independence and civil war','Mozambique becomes independent','Home rule in Greenland','Namibia becomes independent','Self-government in Greenland'}
# Name colonies only in passing, or happen in one of them for other reasons.
passing={'The Ottomans take Caffa','English Restoration','The Great Awakening','Hessian soldiers sold for America','Loyalists land at Saint John','Russians take Samarkand','Korea becomes a Japanese protectorate','Siam becomes Thailand','Germany occupies Prague','Mongkut becomes King Rama IV','Siege of Petropavlovsk','Persians take Herat',
    'Britain and Persia make peace','Suzhou surrenders and its leaders are killed','The British shell Kagoshima','Four powers against Chōshū','Fenian raid and the Battle of Ridgeway','First railway in Japan','Battle of Pacocha','Iran stops smoking','King Gojong hides in the Russian legation','Hedin comes back with a map of the Transhimalaya',
    'Halifax buries the dead of the Titanic','Sinking of the Titanic','The Carpathia brings the survivors to New York','Wreck of the Titanic found','Miners shot at Estevan','Australia cuts wages by a tenth','South Africa leaves gold','Premier Jack Lang dismissed','Queen Street riot','Drought and relief on the Prairies',
    'The “aerodrome of democracy”','The Farhud, attack on the Jews of Baghdad','HMS Conqueror sinks the General Belgrano','An Exocet missile hits HMS Sheffield','War reaches South Georgia'}
assert overseas_too|passing<={r[9] for r in events}
for i,r in enumerate(events):
    if r[9] in passing:continue
    if 'ô' not in r[2] and r[3]!='x' and '9' not in r[2] and 1415<=r[0]<=2026 and (r[9] in overseas_too or 'i' in r[2] or 'e' in r[2] and 'W' not in r[2] and not(-25<=r[5]<=45 and r[6]>=35.5) or settled.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ô',*r[3:])
# Leonardo da Vinci and his time: Italy from 1452 to 1519, the artists, scholars and wars around him, and the events that name him.
def in_italy(x,y):return 6.6<=x<=13.9 and 36.5<=y<=46.6 or 13.9<x<=18.6 and 36.5<=y<=42.4 or 8<=x<=10 and 38.8<=y<=43.1
for i,r in enumerate(events):
    if 'ó' not in r[2] and 1452<=r[0]<=1519 and ('Leonardo da Vinci' in r[9]+' '+r[11] or r[3]!='x' and '9' not in r[2] and in_italy(r[5],r[6])):
        events[i]=(*r[:2],r[2]+'ó',*r[3:])
# The Habsburgs: the lands of both lines in the borders of the year, see scripts/habsburg.py, and events elsewhere that name them.
austrian=re.compile(r"\bHabsburg|\bAustria|\bAustro-|\bMaria Theresa|\bMetternich|\bFranz Joseph|\bPrince Eugene")
spanish=re.compile(r"\bCharles V\b(?! of (?:France|Lorraine))|\bPhilip II\b(?! of (?:France|Macedon))|\bMaximilian I\b|\bDuke of Alba")
held=realm('habsburg')
# Fought or signed by the Habsburgs, or for their crowns, although neither place nor text says so.
theirs={'Battle of La Bicocca','Battle of Mohács','Buda comes under Ottoman rule','Siege of Szigetvár','Battle of Lepanto','Peace of Westphalia','Louis conquers the Franche-Comté','Condé overruns the Franche-Comté',
    'Peace of Nijmegen','Buda is retaken from the Ottomans','Eugene of Savoy wins at Zenta','Matthias Corvinus elected King of Hungary','Battle of Kesselsdorf','Battle of the Trebbia','Battle of the Piave'}
assert theirs<={r[9] for r in events}
for i,r in enumerate(events):
    text=r[9]+' '+r[11]
    if 'î' not in r[2] and r[3]!='x' and '9' not in r[2] and 1020<=r[0]<=1922 and (r[9] in theirs or r[0]<=1918 and held(r[0],r[5],r[6]) or r[0]>=1273 and austrian.search(text) or 1477<=r[0]<=1600 and spanish.search(text)):
        events[i]=(*r[:2],r[2]+'î',*r[3:])
# The theme or themes to which each invention from 1700 on belongs by its place and year, for the buttons on its card.
def kingdom(folder):
    data=json.loads((root/f'public/{folder}/map.json').read_text())
    lands=[[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for r in area] for area in data['areas']]
    return lambda year,x,y:any(r[0]<=year<=r[1] and any(sum(inside(x,y,ring) for ring in lands[unit])%2 for unit in r[3]) for r in data['rows'])
danes,koreans=map(kingdom,('denmark','korea'))
germans=lambda year,x,y:any(r[0]<=year<=r[1] and any(within(u,x,y) for u in r[3]) for r in german['rows'])
for i,r in enumerate(events):
    year,_,marks,kind,_,x,y=r[:7]
    if '9' not in marks or kind=='x' or year<1700:continue
    states,chinese=in_states(x,y),100<=x<=122 and 20<=y<=41
    themes=dict(ä=states,ö=in_canada(x,y),X=states and 1861<=year<=1865,d=germans(year,x,y),j=in_japan(x,y),o=koreans(year,x,y),
        r=year<=1917 and 27<=x<=60 and 46<=y<=61,g=-5.6<=x<=1.8 and 50<=y<=60.9 or year<=1921 and -10.6<=x<=1.8 and 51.3<=y<=60.9,
        N=1800<=year<=1815 and -10<=x<=27 and 36<=y<=60,ø=chinese and year>=1839,î=year<=1918 and held(year,x,y))|{'6':danes(year,x,y),'0':1789<=year<=1799 and 'f' in marks,'1':1914<=year<=1918,'2':1939<=year<=1945}
    events[i]=(*r[:2],marks+''.join(k for k,here in themes.items() if here and k not in marks),*r[3:])
# The Netherlands: events of all themes within today's borders, in Belgium and Luxembourg from 1384 to 1830, and elsewhere if they name the Dutch.
# Those of the inventions and of the expeditions stay outside.
dutch=re.compile(r"\bDutch\b(?! Harbor| Harbour)|\bNetherlands|\bHolland\b|\bBatavian|\bVOC\b|\bUnited Provinces\b(?! of)")
low=json.loads((root/'public/netherlands/map.json').read_text())
# Named only in passing.
by_the_way={'Wessel spies out Marstrand','Roberts terrorises Martinique','The Haudenosaunee scatter the Wendat','Germany and Britain divide New Guinea','French settlers come to Mauritius'}
def lands(year):
    units={u for first,last,status,own,*_ in low['rows'] if first<=year<=last and status in 'ku' for u in own}
    return [[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for u in units for r in low['areas'][u]]
today,united=lands(2026),lands(1829)
def in_low(x,y,rings):
    # Harbours and islands may lie just outside the simplified coast.
    return 2<x<7.5 and 49.3<y<53.8 and any(sum(inside(a,b,r) for r in rings)%2 for a,b in ((x,y),(x-.04,y),(x,y-.04),(x,y+.04)))
for i,r in enumerate(events):
    if 'ë' not in r[2] and r[3]!='x' and '9' not in r[2] and (in_low(r[5],r[6],today) or 1384<=r[0]<=1830 and in_low(r[5],r[6],united) or r[9] not in by_the_way and dutch.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ë',*r[3:])
# Switzerland: events of all themes within today's borders and in allied or subject lands of the year, and elsewhere if they name the Swiss.
swiss=re.compile(r'\bSwiss\b|\bSwitzerland\b|\bHelveti')
alps=json.loads((root/'public/switzerland/map.json').read_text())
fields=[[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for r in area] for area in alps['areas']]
def in_swiss(year,x,y):
    if not(5.9<x<10.6 and 45.7<y<47.9):return False
    units={u for first,last,status,own,*_ in alps['rows'] if last==9999 or first<=year<=last and status in 'otu' for u in own}
    # Towns on a lake may lie just outside the simplified shore.
    return any(sum(inside(a,b,r) for r in fields[u])%2 for u in units for a,b in ((x,y),(x-.004,y),(x+.004,y),(x,y-.004),(x,y+.004)))
for i,r in enumerate(events):
    if 'ì' not in r[2] and r[3]!='x' and '9' not in r[2] and (in_swiss(r[0],r[5],r[6]) or swiss.search(r[9]+' '+r[11])):
        events[i]=(*r[:2],r[2]+'ì',*r[3:])
# Australia: events of all themes within today's borders and close to the coast, and elsewhere if they name the country or its forces.
australian=re.compile(r'\bAustralia\b|\bAustralians?\b|\bAnzacs?\b|\bTasmania\b')
continent=json.loads((root/'public/australia/map.json').read_text())
shores=[[(x/1000,y/1000) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))] for u in {u for r in continent['rows'] if r[1]==9999 and r[2] in 'st' for u in r[3]} for r in continent['areas'][u]]
# Expeditions that charted its coast or crossed it.
to_australia={'quiros','hartog','tasman','vlamingh','endeavour','bungaree','burke'}
def in_australia(x,y):
    # Harbours and islands may lie just outside the simplified coast.
    return 112<x<154 and -44<y<-9.8 and any(sum(inside(a,b,r) for r in shores)%2 for a,b in ((x,y),(x-.06,y),(x+.06,y),(x,y-.06),(x,y+.06)))
for i,r in enumerate(events):
    if 'æ' not in r[2] and (r[15] in to_australia or r[9]=='Battle of the Coral Sea' or r[3]!='x' and '9' not in r[2] and (in_australia(r[5],r[6]) or australian.search(r[9]+' '+r[11]))):
        events[i]=(*r[:2],r[2]+'æ',*r[3:])
# German inventors: the events data/inventors.txt names with each person, and their births. World's fairs: those of data/fairs.txt.
inventors=[line[2:].split('|') for line in (root/'data/inventors.txt').read_text().splitlines() if line.startswith('p ')]
fairs=[line.split('|') for line in (root/'data/fairs.txt').read_text().splitlines() if line and line[0]!='#']
born={'Birth of '+line.split('|')[2] for line in (root/'data/art/inventors.txt').read_text().splitlines() if line.startswith('@')}
for letter,beside in (('ŝ',{(int(e[:4]),e[5:]) for p in inventors for e in p[2].split('; ')}),('ŷ',{(int(f[0]),f[1]) for f in fairs})):
    for i,r in enumerate(events):
        if (r[0],r[9]) in beside or letter=='ŝ' and r[9] in born:
            beside.discard((r[0],r[9]))
            if letter not in r[2]:events[i]=(*r[:2],r[2]+letter,*r[3:])
    assert not beside,beside
# The map of the inventors also shows the other inventions made in the German lands of its years.
for i,r in enumerate(events):
    if '9' in r[2] and 'd' in r[2] and 'ŝ' not in r[2] and 1800<=r[0]<=1945:
        events[i]=(*r[:2],r[2]+'ŝ',*r[3:])
# Greek and Roman historians: the events behind the passages of scripts/historians.py, those of their lives, and their journeys.
historians=json.loads((root/'public/historians/map.json').read_text())
beside={(r[0],r[1]) for r in historians['passages']}|{(r[0],r[4]) for r in historians['meetings']}
travellers={p[0] for p in historians['people'] if p[11].get('journey')}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside or r[15] in travellers:
        beside.discard((r[0],r[9]))
        if 'ģ' not in r[2]:events[i]=(*r[:2],r[2]+'ģ',*r[3:])
assert not beside,beside
# Specials on the steam engine, the diesel engine and rockets: the events data/specials.txt names.
for part in (root/'data/specials.txt').read_text().split('\n= ')[1:]:
    letter=part.split('|')[1]
    beside={(int(m[1]),m[2]) for m in re.finditer(r'^(?:\+ )?(\d+)\|([^|\n]+)',part,re.M)}
    for i,r in enumerate(events):
        if (r[0],r[9]) in beside:
            beside.discard((r[0],r[9]))
            if letter not in r[2]:events[i]=(*r[:2],r[2]+letter,*r[3:])
    assert not beside,beside
# Science: every discovery and invention that data/science.txt names.
beside={(int(l.split('|')[0]),l.split('|')[1]) for l in (root/'data/science.txt').read_text().splitlines() if l and l[0]!='#'}
for i,r in enumerate(events):
    if (r[0],r[9]) in beside:
        beside.discard((r[0],r[9]))
        if 'ś' not in r[2]:events[i]=(*r[:2],r[2]+'ś',*r[3:])
assert not beside,beside
# Technology of the civilisations: the events that the dates of data/civilisations.txt name, by year and beginning of the title.
beside={line.split('|')[7].replace('’',"'") for line in (root/'data/civilisations.txt').read_text().splitlines() if line and line[0]!='#' and line.count('|')==7 and line.split('|')[7]}
for i,r in enumerate(events):
    for start in [b for b in beside if f'{r[0]} {r[9]}'.replace('’',"'").startswith(b)]:
        beside.discard(start)
        if 'ń' not in events[i][2]:events[i]=(*r[:2],r[2]+'ń',*r[3:])
assert not beside,beside
# Culture and art: works and pieces of music from scripts/art.py, and events of other themes that data/art names. New ones
# carry this mark alone, because every other theme shows them only with the switch for art and music.
art=json.loads((root/'public/art/art.json').read_text())
shared={line for line in (root/'data/art/events.txt').read_text().splitlines() if line and line[0]!='#'}|{w['e'] for w in art['works']+art['pieces'] if 'e' in w}
for i,r in enumerate(events):
    if f'{r[0]} {r[9]}' in shared:
        events[i]=(*r[:2],r[2]+'œ',*r[3:])
        shared.remove(f'{r[0]} {r[9]}')
assert not shared,shared
for w in art['works']+art['pieces']:
    if 'e' in w:continue
    by,museum=art['people'][w['by']],art['museums'].get(w.get('m'),{})
    names=w['n'] if w['by'].startswith('anon-') else [f'{a}: {b}' for a,b in zip(by['n'],w['n'])]
    page=next(u for u in (w.get('url'),w.get('g'),museum.get('url'),by.get('g'),'https://artsandculture.google.com/search?q='+quote(by['n'][0])) if u and u.startswith('https:'))
    events.append((w['y'],w.get('ca',0),'œ','c',1+w.get('top',0),*places[w['place']],*names,*w['t'],page,'',None,None))
# The Norse sagas: what they tell shows only in the themes that their file names, never in those of its place. Real events
# behind the stories, and the way of the sagas to us, stand beside them.
beside={(375,'Ermanaric, king of the Greuthungi, dies'),(413,'Burgundians settle around Worms'),(436,'Burgundian kingdom is destroyed'),(453,'Attila dies on his wedding night'),(845,'Ragnar’s fleet takes Paris'),(860,'Hastein plunders Luni'),
        (867,'The Great Army holds York'),(872,'Battle of Hafrsfjord'),(930,'The Althing is established'),(937,'Battle of Brunanburh'),(954,'End of the Viking kingdom of York'),(961,'Håkon the Good falls at Fitjar'),(985,'Norse settlers reach Greenland'),
        (986,'Battle of Hjørungavåg'),(987,'Death of Harald Bluetooth'),(1000,'Battle of Svolder'),(1000,'Iceland becomes Christian'),(1014,'Battle of Clontarf'),(1021,'Norse woodcutters in Newfoundland'),(1030,'Olaf Haraldsson falls at Stiklestad'),
        (1038,'Harald and the Varangians in Sicily'),(1066,'Battle of Stamford Bridge'),(1150,'Norsemen carve runes in Maeshowe'),(1200,'Nibelungenlied written down'),(1241,'Snorri Sturluson is murdered'),(1876,'First Bayreuth Festival')}
voyages={'vinland','viking-bjarni','viking-erik','viking-karlsefni','viking-harald','viking-hardrada'}
for i,r in enumerate(events):
    if (r[0],r[9]) in told:events[i]=(*r[:2],told[r[0],r[9]],*r[3:])
    elif (r[0],r[9]) in beside or r[15] in voyages:
        beside.discard((r[0],r[9]));events[i]=(*r[:2],r[2]+'þ',*r[3:])
assert not beside,beside
events.sort(key=lambda r:r[0])
assert {r[15] for r in events if r[15]}<=trips
assert len({(r[0],r[9]) for r in events})==len(events)
# Every invention has a drawing: a page of its patent, data/invention-patents.txt, or one of data/drawings, chosen in
# data/invention-drawings*.txt. The first line of a title wins. Related events come from data/invention-links*.txt.
number={(r[0],r[9]):i for i,r in enumerate(events)}
def lines_of(pattern):
    for file in sorted((root/'data').glob(pattern)):
        for line in file.read_text().splitlines():
            if line and line[0]!='#':
                year,name,*rest=line.split('|')
                yield number[int(year),name],rest
extra={i:[0,[]] for i,r in enumerate(events) if '9' in r[2]}
for i,(patent,year,*_) in lines_of('invention-patents.txt'):extra[i][0]=[int(patent),int(year)]
for i,(name,) in lines_of('invention-drawings*.txt'):extra[i][0]=extra[i][0] or name
assert all(drawing for drawing,_ in extra.values()),[events[i][:1]+events[i][9:10] for i,(drawing,_) in extra.items() if not drawing]
for i,(year,name,en,de) in (*lines_of('invention-links*.txt'),*lines_of('saga-links.txt')):
    other=number[int(year),name]
    for a,b in ((i,other),(other,i)):
        ties=extra.setdefault(a,[0,[]])[1]
        assert all(b!=tie[0] for tie in ties),(name,events[i][9])
        ties.append([b,en,de])
pictures=root/'public/inventions'
pictures.mkdir(exist_ok=True)
for stale in pictures.glob('*.svg'):stale.unlink()
style='<style>*{fill:none;stroke:#24413a;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.f{fill:#e4ece8}.s{fill:#24413a}.t,.d{stroke-width:1}.d{stroke-dasharray:4 4}</style>'
# A drawing whose inventions all show a patent instead stays in data/drawings only.
for name in sorted({drawing for drawing,_ in extra.values() if type(drawing) is str}):
    file=root/'data/drawings'/(name+'.svg')
    (pictures/file.name).write_text(file.read_text().replace('viewBox="0 0 240 150">','viewBox="0 0 240 150">'+style,1))
# The same pictures for the Apple TV app, which cannot show SVG. scripts/drawings.mjs makes the WebP files.
def picture(drawing):
    if type(drawing) is str:return drawing+'.webp','Orbiseum'
    return f'us{drawing[0]}.webp',f'US patent {drawing[0]:,} ({drawing[1]})'
write(pictures/'list.json',[[events[i][0],events[i][9],*picture(drawing)] for i,(drawing,_) in extra.items() if drawing])
# What a page needs to browse all inventions: the subjects of data/invention-subjects.txt, periods, and for each invention
# its year, title, picture, subject and the names in its text, so that a search finds the inventor.
subjects,of,elsewhere={},{},{}
for line in (root/'data/invention-subjects.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    a,b,c,*rest=line.split('|')
    if rest:
        subjects[a]=[a,b,c]
        of|=dict.fromkeys(rest[0].split(),a)
    else:elsewhere[number[int(a),b]]=c
drawn={}
for i,(name,) in lines_of('invention-drawings*.txt'):drawn.setdefault(i,name)
def browsed(i,drawing):
    title,text=events[i][9],events[i][11]
    names=dict.fromkeys(w for w in re.findall(r"[^\W\d_][\w’'-]+",text) if w[0].isupper() and w not in title)
    return [events[i][0],title,picture(drawing)[0],elsewhere.get(i) or of[drawn[i]],' '.join(names)]
write(pictures/'browse.json',dict(subjects=list(subjects.values()),
    periods=[[None,1499,'Before 1500','Vor 1500'],*([a,b,f'{a}–{b}',f'{a}–{b}'] for a,b in ((1500,1699),(1700,1799),(1800,1849),(1850,1899),(1900,1949))),[1950,None,'Since 1950','Seit 1950']],
    inventions=[browsed(i,drawing) for i,(drawing,_) in sorted(extra.items()) if drawing]))
if vision:
    write(snapshot,links)
    vision.close()
with tempfile.TemporaryDirectory() as tmp:
    file=Path(tmp)/'events.sqlite'
    db=sqlite3.connect(file)
    db.executescript("""
      CREATE TABLE events(id INTEGER PRIMARY KEY,year INTEGER NOT NULL CHECK(year<>0),approximate INTEGER,
        groups_text TEXT,category TEXT,highlight INTEGER,longitude REAL,latitude REAL,place_en TEXT,place_de TEXT,
        title_en TEXT,title_de TEXT,description_en TEXT,description_de TEXT,
        source_url TEXT,source TEXT,route_id TEXT,vision_id TEXT,importance INTEGER);
      CREATE INDEX chronology ON events(year,category);
      CREATE INDEX categories ON events(category,year);
      CREATE VIRTUAL TABLE spatial USING rtree(id,west,east,south,north,first_year,last_year);
      CREATE VIRTUAL TABLE search USING fts5(title_en,title_de,place_en,place_de,description_en,description_de,content='events',content_rowid='id');
    """)
    db.executemany("INSERT INTO events VALUES(NULL"+",?"*18+")",[(*r[:4],int(r[4]==2),*r[5:],r[4]) for r in events])
    db.execute("INSERT INTO spatial SELECT id,longitude,longitude,latitude,latitude,year,year FROM events")
    db.execute("INSERT INTO search(search) VALUES('rebuild')")
    db.commit()
    assert db.execute('pragma integrity_check').fetchone()==('ok',)
    db.close()
    (out/file.name).write_bytes(file.read_bytes())
# The viewer keeps the whole index in memory and loads descriptions in small pages.
for stale in [*out.glob('index-*.json'),*out.glob('notes-*.json')]:stale.unlink()
def trimmed(more):
    return () if not more else more if more[1] else more[:1]
pages=[]
for i in range(0,len(events),INDEX):
    batch=events[i:i+INDEX]
    write(out/f'index-{i//INDEX}.json',[r[:11] for r in batch])
    pages.append([batch[0][0],batch[-1][0]])
for i in range(0,len(events),NOTES):
    write(out/f'notes-{i//NOTES}.json',[[*r[11:16],*trimmed(extra.get(n))] for n,r in enumerate(events[i:i+NOTES],i)])
# The events of each castle, for its page in 3D and for the way from an event to the castle: those named above, those with the place castle:ID,
# and those of the castles theme within 400 metres. A line for each castle, so that branches which add different ones merge without a conflict.
there={}
for r in events:
    here=tied.get((r[0],r[9]),[])
    if not here and 'ã' in r[2]:
        far,key=min((((c[0]-r[5])*cos(radians(r[6])))**2+(c[1]-r[6])**2,c[2:]!=r[7:9],key) for key,c in castles.items())[::2]
        here=[key]*(far**.5*111<.4)
    for key in here:there.setdefault(key,[]).append([r[0],r[1],r[9],r[10]])
(root/'public/castles/events.json').write_text('{\n'+',\n'.join(json.dumps(key)+':'+json.dumps(there[key],ensure_ascii=False,separators=(',',':')) for key in sorted(there))+'\n}\n')
write(out/'manifest.json',dict(count=len(events),size=INDEX,notes=NOTES,pages=pages))
print(len(events),'events,',len(links),'History Vision records,',len(places),'places')
