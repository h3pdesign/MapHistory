"""Write the smaller ancient wrecks of the European catalogue: python3 -I scripts/wrecks.py FOLDER, then scripts/history.py.

FOLDER holds the unpacked zip "Ship wrecks" of EMODnet Human Activities, version of 9 April 2025 (CC BY 4.0):
https://emodnet.ec.europa.eu/geonetwork/emodnet/api/records/e965088b-a265-4517-84df-c49b156af8a7
Only wrecks from the Oxford Roman Economy Project that are dated before 700 CE are taken. Those with a text of
their own in data/chronology-wrecks.txt are left out.
"""
import re
import struct
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
name = 'EMODnet_HA_Heritage_Shipwrecks_20250409'
page = 'https://emodnet.ec.europa.eu/geonetwork/emodnet/api/records/e965088b-a265-4517-84df-c49b156af8a7'
OWN = {'8679','7857','210','12','8803','139','8567','8609','8610','8986','8905','8657','8670','8903','7631'}
# What the descriptions of single wrecks add to the short list of finds.
TILES,TANKS,IRON = ('roof tiles','Dachziegel'),('large clay tanks','große Tontanks'),('iron ingots','Eisenbarren')
EXTRA = {
    **dict.fromkeys('8227 7900 8878 8794 8797 7582 7349 7387 9025 9003 8680 8779'.split(),[TILES]),
    **dict.fromkeys('8874 7342 7348 8641 8681 8749'.split(),[TANKS]),
    **dict.fromkeys('9044 9047 9048 8684 8632 8766 8765 8787'.split(),[IRON]),
    '8262':[('bronze statues','Bronzestatuen')],'13':[('a statue','eine Statue')],
    '190':[('pottery','Keramik'),('glass','Glas'),('ingots','Barren')],'140':[('glass','Glas'),('two marble statues','zwei Marmorstatuen')],
    '7508':[('tin and iron ingots','Zinn- und Eisenbarren')],'7386':[('lead ingots','Bleibarren')],'8035':[('lead ingots','Bleibarren')],
    '7791':[('pottery','Keramik'),('iron bars','Eisenstangen')],'9050':[('bronzes','Bronzen')],'8785':[('bronze objects','Bronzegegenstände')],
    '9028':[('statues','Statuen'),('unfinished building parts','unfertige Bauteile')],'8768':[('tableware from Gaul','Geschirr aus Gallien')],
    '8742':[('two statues','zwei Statuen')],'8754':[('21,000 Roman coins in one amphora','21.000 römische Münzen in einer Amphore')],
    '8737':[('16 column drums','16 Säulentrommeln')],'8983':[('black Campanian pottery','schwarze Keramik aus Kampanien')]}
LOOTED = set('8224 7895 7944 7927 8262 8385 8501 8916 8918 8824 1 4 8799 8809 7324 7326 7342 7346 7345 7809 8543 8722 8761'.split())
DOUBT = re.compile(r'probable (?:late roman )?(?:ship)?wreck|a probable|possible (?:ship)?wreck|may signal|maybe a shipwreck|presumed|uncertain whether|possibly belonging',re.I)
COUNTRY = dict(France=('Coast of France','Küste Frankreichs'),Italy=('Coast of Italy','Küste Italiens'),Croatia=('Coast of Croatia','Küste Kroatiens'),
    Greece=('Coast of Greece','Küste Griechenlands'),Turkey=('Coast of Türkiye','Küste der Türkei'),Spain=('Coast of Spain','Küste Spaniens'),
    Montenegro=('Coast of Montenegro','Küste Montenegros'),Israel=('Coast of Israel','Küste Israels'))
ORIGIN = {'Baetica':('southern Spain','Südspanien'),'Aegean':('the Aegean','der Ägäis'),'North Africa':('North Africa','Nordafrika'),'Spain':('Spain','Spanien'),
    'Luna':('Luna in Italy','Luna in Italien'),'Marseilles':('Marseille','Marseille'),'Rhodes':('Rhodes','Rhodos'),'Campania':('Campania','Kampanien'),
    'Tarraconensis':('north-eastern Spain','Nordostspanien'),'Lusitania':('Lusitania','Lusitanien'),'Neapolis (Nabeul) North Africa':('Neapolis in Tunisia','Neapolis in Tunesien'),
    'Northern Italy':('northern Italy','Norditalien'),'Italy':('Italy','Italien'),'Barcino, Spain':('Barcelona','Barcelona'),'Eastern Mediterranean':('the eastern Mediterranean','dem östlichen Mittelmeer'),
    'Africa':('Africa','Afrika'),'Elba':('Elba','Elba'),'Cos':('Kos','Kos'),'Egypt':('Egypt','Ägypten'),'Greece':('Greece','Griechenland'),'Euboea':('Euboea','Euböa'),
    'Etruria':('Etruria','Etrurien'),'Narbonne, France':('Narbonne','Narbonne'),'Cartagena, Spain':('Cartagena','Cartagena'),'Near East':('the Near East','dem Nahen Osten'),
    'Lusitania- Baetica':('Lusitania and southern Spain','Lusitanien und Südspanien'),'Baetica - Narbonne':('southern Spain and Narbonne','Südspanien und Narbonne'),
    'Baetica - Tarraconensis - Gaul':('Spain and Gaul','Spanien und Gallien'),'Aegean via southern Italy':('the Aegean by way of southern Italy','der Ägäis über Süditalien'),
    'Llobregat, Spain':('the Llobregat in Spain','dem Gebiet des Llobregat in Spanien')}
FINDS = {'Amphorae':('amphorae','Amphoren'),'Columns':('columns','Säulen'),'Blocks':('stone blocks','Steinblöcke'),'Sarcophagi':('sarcophagi','Sarkophage'),'Marble':('marble','Marmor')}
# Middle year and names of the periods, for wrecks without a century.
PERIOD = {'Classical':(-400,'Classical period','klassische Zeit'),'Hellenistic':(-200,'Hellenistic period','hellenistische Zeit'),'Hellenistic/Roman':(-50,'Hellenistic or Roman','hellenistisch oder römisch'),
    'Late Republican':(-80,'late Roman Republic','späte römische Republik'),'Late Republican/Early Imperial':(1,'late Roman Republic or early Empire','späte römische Republik oder frühe Kaiserzeit'),
    'Roman Republic':(-150,'Roman Republic','römische Republik'),'Roman Republic/Imperial':(1,'Roman Republic or Empire','römische Republik oder Kaiserzeit'),
    'Roman Imperial':(150,'Roman Empire','römische Kaiserzeit'),'Roman':(100,'Roman times','römische Zeit')}
PART = {'first half':(0,.5,'first half of the ','erste Hälfte '),'second half':(.5,1,'second half of the ','zweite Hälfte '),'first quarter':(0,.25,'first quarter of the ','erstes Viertel '),
    'second quarter':(.25,.5,'second quarter of the ','zweites Viertel '),'third quarter':(.5,.75,'third quarter of the ','drittes Viertel '),'early':(0,.3,'early ','frühes '),
    'late':(.7,1,'late ','spätes '),'mid':(.35,.65,'mid-','Mitte '),'':(0,1,'','')}

def dated(text,period):
    """Middle year and the wording in both languages of a date such as 'late C1st BC- mid 2nd AD'."""
    if text=='n/a' or text.startswith('Roman'):
        return PERIOD.get(period if text=='n/a' else 'Roman')
    if text=='AD 200-250':
        return 225,'200 to 250 CE','200 bis 250 n. Chr.'
    s=re.sub(r'[?()]','',text.lower())
    for a,b in (('1st half','first half'),('2nd half','second half'),('first part','first half'),('early-mid','early'),('mid-end','late'),('mid-late','late'),('middle','mid'),('beginning','early'),('beg ','early '),('end ','late ')):
        s=s.replace(a,b)
    s=re.sub(r'bc ?- ?ad','bc - 1st ad',s)
    found=[(p,int(n),era) for p,n,era in re.findall(r'(?:(first half|second half|first quarter|second quarter|third quarter|early|late|mid)\s+)?(?:of\s+)?(?:the\s+)?c?\s*(\d+)(?:st|nd|rd|th)\s*(bc|ad)?',s)]
    last=found[-1][2] or ('bc' if period=='Archaic' else 'ad')
    spans,en,de=[],[],[]
    for i,(p,n,era) in enumerate(found):
        era=era or last
        a,b,e,d=PART[p]
        start=-100*n if era=='bc' else 100*(n-1)
        spans+=[start+100*a,start+100*b]
        end=i==len(found)-1
        shown=end or era!=last
        th={1:'st',2:'nd',3:'rd'}.get(n,'th')
        en.append(f"{e}{n}{th}"+(f" century {'BCE' if era=='bc' else 'CE'}" if shown else ''))
        de.append(f"{d}{n}."+(f" Jahrhundert {'v.' if era=='bc' else 'n.'} Chr." if shown else ''))
    year=round((min(spans)+max(spans))/2)
    return year or 1,' to '.join(en),' bis '.join(de)

def rows(folder):
    dbf=(folder/(name+'.dbf')).read_bytes()
    count,head,size=struct.unpack('<IHH',dbf[4:12])
    fields,at=[],32
    while dbf[at]!=13:
        fields.append((dbf[at:at+11].split(b'\0')[0].decode(),dbf[at+16]))
        at+=32
    shp=(folder/(name+'.shp')).read_bytes()
    for i in range(count):
        record,at=dbf[head+i*size:head+(i+1)*size],1
        row={}
        for key,width in fields:
            row[key]=record[at:at+width].decode('utf8','replace').strip()
            at+=width
        # Every point takes 28 bytes: number, length, type and the two coordinates.
        row['lon'],row['lat']=struct.unpack('<2d',shp[100+28*i+12:100+28*i+28])
        yield row

def join(items,word):
    return items[0] if len(items)==1 else ', '.join(items[:-1])+f' {word} '+items[-1]

places,events=[],[]
for r in rows(Path(sys.argv[1])):
    ident=r['SOURCE_ID'].split('.')[0]
    if 'Oxford' not in r['SOURCE_INF'] or ident in OWN or r['COUNTRY'] not in COUNTRY:
        continue
    if re.search('Medieval|Middle|Norman|Arab|Islamic',r['PERIOD']):
        continue
    when=dated(r['DATING'],r['PERIOD'])
    if not when or when[0]>700:
        continue
    title=re.sub(r'\s+',' ',{'?avlena':'Čavlena','Cap Benat B/ Cap Benat 2':'Cap Bénat B','Torre Flavia C ?':'Torre Flavia C'}.get(r['NAME'],r['NAME']))
    finds=[FINDS[x] for x in r['ARTEFACTS'].split(', ') if x in FINDS and ident!='8737']
    if FINDS['Marble'] in finds and len(finds)>1:
        # Marble names the material of the columns, blocks or sarcophagi beside it.
        finds.remove(FINDS['Marble'])
        finds=[{'columns':('marble columns','Marmorsäulen'),'stone blocks':('marble blocks','Marmorblöcke'),'sarcophagi':('marble sarcophagi','Marmorsarkophage')}.get(f[0],f) for f in finds]
    finds+=EXTRA.get(ident,[])
    en,de=[f'Date: {when[1]}.'],[f'Zeit: {when[2].rstrip(".")}.']
    # The depths of Olmeto, 155 and 20 metres, contradict each other.
    depth=[] if ident=='8759' else sorted({round(float(r[k])) for k in ('LEAST_DEPT','MAX_DEPTH')}-{0})
    if depth:
        en.append(f"Depth: {' to '.join(map(str,depth))} metre{'s' if depth!=[1] else ''}.")
        de.append(f"Tiefe: {' bis '.join(map(str,depth))} Meter.")
    if finds:
        place=ORIGIN.get(r['PLACE_ORIG'].replace('?','').strip())
        en.append(f"Found: {join([f[0] for f in finds],'and')}{', probably from '+place[0] if place else ''}.")
        de.append(f"Gefunden: {join([f[1] for f in finds],'und')}{', wohl aus '+place[1] if place else ''}.")
    if ident in LOOTED:
        en.append('The site was looted.')
        de.append('Die Stelle wurde geplündert.')
    if DOUBT.search(r['OBJ_DESC']):
        en.append('It is not certain that a ship sank here.')
        de.append('Es ist nicht sicher, dass hier ein Schiff sank.')
    a,b=COUNTRY[r['COUNTRY']]
    places.append(f"Ox{ident} {r['lon']:.4f} {r['lat']:.4f} {a} (approximate)~{b} (ungefähr)")
    greek=' H' if re.match('Greek|Archaic|Classical|Etruscan|Phoenician',r['PERIOD']) and r['COUNTRY']!='Greece' else ''
    events.append((when[0],f"~{when[0]} c Ox{ident} z{greek}|Wreck {title}|Wrack {title}|{' '.join(en)}|{' '.join(de)}|Oxford Roman Economy Project in EMODnet Human Activities, CC BY 4.0|{page}"))
note='# Written by scripts/wrecks.py from EMODnet Human Activities, Ship wrecks (Oxford Roman Economy Project), CC BY 4.0. Do not edit by hand.\n'
(root/'data/history-places-wrecks-catalogue.txt').write_text('\n'.join(places)+'\n')
(root/'data/chronology-wrecks-catalogue.txt').write_text(note+'\n'.join(e for _,e in sorted(events))+'\n')
print(len(events),'wrecks')
