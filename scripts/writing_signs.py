#!/usr/bin/env python3
"""The signs of the writing table in the museum of writing (src/writing).

python3 scripts/writing_signs.py FOLDER     needs fonttools and uharfbuzz

Takes outlines from free fonts (SIL Open Font License 1.1), which it keeps in FOLDER, and writes public/writing/signs.json:
  {script:{sign:[advance,x0,y0,x1,y1,path]}}   in thousandths of the size of the letter, from the foot line upwards negative.
A sign of cuneiform is named by its sound, so that src/writing/scripts.js can ask for it. Ogham, Hangul, Braille, Greek and Latin need
no font or come as strokes from src/writing/strokes.js and src/stones/letters.js.
"""
import json,os,re,subprocess,sys,unicodedata
import uharfbuzz as hb
from fontTools.misc.transform import Transform
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTO='https://raw.githubusercontent.com/notofonts/notofonts.github.io/main/fonts/NotoSans%s/hinted/ttf/NotoSans%s-Regular.ttf'
GOOGLE='https://raw.githubusercontent.com/google/fonts/main/ofl/'
FONTS={**{k:NOTO%(k,k) for k in('Cuneiform','EgyptianHieroglyphs','LinearB','Phoenician','Runic','Brahmi','Glagolitic','OldItalic')},
  'Reem':GOOGLE+'reemkufi/ReemKufi%5Bwght%5D.ttf','Yuji':GOOGLE+'yujisyuku/YujiSyuku-Regular.ttf','Manufacturing':GOOGLE+'manufacturingconsent/ManufacturingConsent-Regular.ttf'}

# Old Babylonian values, sound=name in Unicode. One sign can have several sounds.
CUNEIFORM='''a=A e=E i=I u=U2 ba=BA be=BAD bi=BI bu=BU pa=PA pe=PI pi=PI pu=BU da=DA de=DI di=DI du=DU ta=TA te=TE ti=TI tu=TU ga=GA ge=GI gi=GI gu=GU ka=KA ke=KI ki=KI ku=KU
ḫa=HA ḫe=HI ḫi=HI ḫu=HU za=ZA ze=ZI zi=ZI zu=ZU sa=SA se=SI si=SI su=SU ša=SHA še=SHE ši=IGI šu=SHU ma=MA me=ME mi=MI mu=MU na=NA ne=NE ni=NI nu=NU la=LA le=LI li=LI lu=LU ra=RA re=RI ri=RI ru=RU
wa=PI we=PI wi=PI wu=PI ia=I+A ab=AB eb=IB ib=IB ub=UB ad=AD ed=A2 id=A2 ud=UD ag=AK eg=IG ig=IG ug=PIRIG+TIMES+UD aḫ=HI+TIMES+NUN eḫ=HI+TIMES+NUN iḫ=HI+TIMES+NUN uḫ=HI+TIMES+NUN
al=AL el=EL il=IL ul=U+GUD am=GUD+TIMES+KUR em=IM im=IM um=UM an=AN en=EN in=IN un=UN ar=IGI+RI er=IR ir=IR ur=UR as=PIRIG+TIMES+ZA es=GISH is=GISH us=SHE+HU aš=ASH eš=U+U+U iš=ISH uš=USH'''
HIERO={'A':'G1','i':'M17','y':'M17A','w':'G43','o':'V4','b':'D58','p':'Q3','f':'I9','m':'G17','n':'N35','r':'D21','l':'E23','h':'O4','H':'V28','x':'AA1','s':'S29','z':'O34','S':'N37','q':'N29','k':'V31','g':'W11','t':'X1','T':'V13','d':'D46','D':'I10',
  'ox':'F1','house':'O1','door':'O31','man':'A28','eye':'D4','head':'D1','water':'N35','snake':'I10','hand':'D46','arm':'D36','palm':'D46A','crook':'S39','mark':'Z9','lotus':'M8','mouth':'D21','stick':'T14','hook':'V31','plant':'M4'}
BRAHMI=dict(zip('k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h'.split(),range(0x11013,0x11013+33)))
VOWELS={'a':'','i':'\U0001103A','u':'\U0001103C','e':'\U00011042','o':'\U00011044'}
ALONE={'a':0x11005,'i':0x11007,'u':0x11009,'e':0x1100F,'o':0x11011}
ARABIC='بتثجحخسشغفقكلمنهي'
ENDS='ادذرزو'

class Short(BasePen):
    """A path in whole numbers, each point counted from the last one, which packs better."""
    def __init__(self,glyphs):super().__init__(glyphs);self.out=[];self.at=(0,0)
    def add(self,kind,*points):
        x,y=self.at;said=''
        for px,py in points:
            a,b=round(px)-x,round(py)-y;said+=('' if not said or a<0 else ' ')+str(a)+('' if b<0 else ' ')+str(b)
        self.at=(round(points[-1][0]),round(points[-1][1]));self.out.append(kind+said)
    def _moveTo(self,p):self.add('m',p);self.start=self.at
    def _lineTo(self,p):
        if (round(p[0]),round(p[1]))!=self.at:self.add('l',p)
    def _curveToOne(self,a,b,c):self.add('c',a,b,c)
    def _qCurveToOne(self,a,b):self.add('q',a,b)
    def _closePath(self):self.out.append('z');self.at=self.start
    def getCommands(self):return ''.join(self.out)

def main(folder):
    os.makedirs(folder,exist_ok=True)
    made={}
    def font(name):
        path=os.path.join(folder,name+'.ttf')
        if not os.path.exists(path):subprocess.run(['curl','-fsSL','-o',path,FONTS[name]],check=True)
        if name=='Reem':
            one=os.path.join(folder,'Reem-500.ttf')
            if not os.path.exists(one):instantiateVariableFont(TTFont(path),{'wght':500}).save(one)
            path=one
        face=hb.Face(hb.Blob.from_file_path(path))
        return TTFont(path),hb.Font(face)
    def draw(own,text,script=None,pick=None):
        ttf,shaper=own;buffer=hb.Buffer();buffer.add_str(text);buffer.guess_segment_properties()
        hb.shape(shaper,buffer);glyphs=ttf.getGlyphSet();k=1000/ttf['head'].unitsPerEm
        pen=Short(glyphs);bounds=BoundsPen(glyphs);x=0
        for info,pos in zip(buffer.glyph_infos,buffer.glyph_positions):
            name=ttf.getGlyphName(info.codepoint)
            if name=='.notdef':raise SystemExit('no glyph for '+text)
            at=Transform(k,0,0,-k,(x+pos.x_offset)*k,-pos.y_offset*k)
            glyphs[name].draw(TransformPen(pen,at));glyphs[name].draw(TransformPen(bounds,at));x+=pos.x_advance
        box=bounds.bounds or (0,0,0,0)
        return [round(x*k),*map(round,box),pen.getCommands()]
    def put(script,sign,entry):made.setdefault(script,{})[sign]=entry

    own=font('Cuneiform')
    for pair in CUNEIFORM.split():
        sound,name=pair.split('=');put('cuneiform',sound,draw(own,unicodedata.lookup('CUNEIFORM SIGN '+name.replace('+',' '))))
    own=font('EgyptianHieroglyphs')
    for sign,code in HIERO.items():
        letters,digits,more=re.fullmatch(r'([A-Z]+)(\d+)([A-Z]?)',code).groups()
        put('hieroglyphs',sign,draw(own,unicodedata.lookup(f'EGYPTIAN HIEROGLYPH {letters}{int(digits):03d}{more}')))
    own=font('LinearB')
    for c in range(0x10000,0x1005E):
        name=unicodedata.name(chr(c),'')
        if 'SYLLABLE' in name:put('linearb',name.split()[-1].lower(),draw(own,chr(c)))
    for script,name,first,last in(('phoenician','Phoenician',0x10900,0x10915),('italic','OldItalic',0x10300,0x1031A),('glagolitic','Glagolitic',0x2C00,0x2C2E),('runes','Runic',0x16A0,0x16EA)):
        own=font(name)
        for c in range(first,last+1):
            if c in own[0].getBestCmap():put(script,chr(c),draw(own,chr(c)))
    own=font('Brahmi')
    for sound,c in BRAHMI.items():
        for v,sign in VOWELS.items():put('brahmi',sound+v,draw(own,chr(c)+sign))
    for v,c in ALONE.items():put('brahmi',v,draw(own,chr(c)))
    dot=draw(own,chr(0x11013)+chr(0x11001));put('brahmi','kaṃ',dot)
    own=font('Reem');join='\u200d'
    for c in ARABIC:
        for form,text in(('0',c),('i',c+join),('m',join+c+join),('f',join+c)):put('kufic',c+form,draw(own,text))
    for c in [*ENDS,'لا']:
        for form,text in(('0',c),('f',join+c)):put('kufic',c+form,draw(own,text))
    own=font('Yuji')
    for c in range(0x30A1,0x30FD):put('katakana',chr(c),draw(own,chr(c)))
    own=font('Manufacturing')
    for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzſßäöüÄÖÜ':
        if ord(c) in own[0].getBestCmap():put('textura',c,draw(own,c))
    target=os.path.join(ROOT,'public/writing');os.makedirs(target,exist_ok=True)
    with open(target+'/signs.json','w',encoding='utf-8') as f:json.dump(made,f,ensure_ascii=False,separators=(',',':'))
    print({k:len(v) for k,v in made.items()},os.path.getsize(target+'/signs.json')//1024,'KB')

if __name__=='__main__':main(sys.argv[1])
