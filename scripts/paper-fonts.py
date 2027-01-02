"""Make the typefaces that the newspaper embeds in a PDF: python3 scripts/paper-fonts.py <folder>

A PDF takes no WOFF2, so each face of src/paper/fonts.css becomes a small TrueType file in src/paper/pdf, with the letters of
its latin and latin-ext files and, where it has none, those of Tinos. <folder> holds the packages @fontsource/inter and
@fontsource/tinos, unpacked as inter and tinos (npm pack). Needs fonttools and brotli. All faces are under the SIL Open Font
License (public/paper/OFL.txt). Changed files may not keep a reserved name, so inside all are called "Gazette" and a number.
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.fontBuilder import FontBuilder

root=Path(__file__).resolve().parent.parent
packages=Path(sys.argv[1])
own=root/'src/paper/fonts'
faces=['cinzel-700-normal','eb-garamond-400-normal','eb-garamond-400-italic','eb-garamond-600-normal','im-fell-english-400-normal','im-fell-english-400-italic',
    'league-gothic-400-normal','libre-baskerville-400-normal','libre-baskerville-400-italic','libre-baskerville-700-normal','libre-bodoni-700-normal','libre-bodoni-400-italic',
    'old-standard-tt-400-normal','old-standard-tt-400-italic','old-standard-tt-700-normal','playfair-display-900-normal','unifrakturmaguntia-400-normal',
    'inter-700-normal','inter-800-normal','tinos-400-normal','tinos-400-italic','tinos-700-normal']
# Latin with all its accents, also those of Vietnamese and of transcriptions, and the signs of the texts.
letters=[*range(0x20,0x7f),*range(0xa0,0x180),*range(0x1a0,0x1b1),*range(0x218,0x21c),0x2bb,0x2bc,*range(0x1ea0,0x1efa),*range(0x2010,0x2027),0x2032,0x2033,0x2039,0x203a,0x20ac,0x2212]

def files(face):
    name,weight,style=face.rsplit('-',2)
    for part in ('latin','latin-ext','vietnamese'):
        for file in (own/f'{name}-{part}-{weight}-{style}.woff2',packages/name/'files'/f'{name}-{part}-{weight}-{style}.woff2'):
            if file.exists():
                yield TTFont(file)
                break

for number,face in enumerate(faces,1):
    first,*more=files(face)
    weight,style=face.rsplit('-',2)[1:]
    spare=f"tinos-{'700' if int(weight)>=600 else '400'}-{'italic' if style=='italic' and int(weight)<600 else 'normal'}"
    sources=[first,*more,*files(spare)]
    size=first['head'].unitsPerEm
    glyphs,widths,cmap={'.notdef':TTGlyphPen(None).glyph()},{'.notdef':(size//2,0)},{}
    for code in letters:
        font=next((f for f in sources if code in f.getBestCmap()),None)
        if not font:continue
        # Outlines are drawn anew, without composites, hints and features.
        scale=size/font['head'].unitsPerEm
        source,drawn,pen=font.getBestCmap()[code],DecomposingRecordingPen(font.getGlyphSet()),TTGlyphPen(None)
        font.getGlyphSet()[source].draw(drawn)
        cubic='glyf' not in font
        drawn.replay(TransformPen(Cu2QuPen(pen,size/1000,reverse_direction=True) if cubic else pen,(scale,0,0,scale,0,0)))
        name=f'u{code:04x}'
        glyphs[name]=pen.glyph()
        widths[name]=(round(font['hmtx'][source][0]*scale),0)
        cmap[code]=name
    build=FontBuilder(size,isTTF=True)
    build.setupGlyphOrder(list(glyphs))
    build.setupCharacterMap(cmap)
    build.setupGlyf(glyphs)
    build.setupHorizontalMetrics({name:(w,getattr(glyphs[name],'xMin',0) or 0) for name,(w,_) in widths.items()})
    build.setupHorizontalHeader(ascent=first['hhea'].ascent,descent=first['hhea'].descent)
    # Apple rejects an app with a font that lacks its full or PostScript name (TN3214).
    title=f'Gazette {number:02}'
    build.setupNameTable({'familyName':title,'styleName':'Regular','uniqueFontIdentifier':f'Orbiseum {title}','fullName':title,'version':'Version 1.000','psName':f'Gazette{number:02}-Regular','licenseDescription':'SIL Open Font License 1.1, see https://orbiseum.com/paper/OFL.txt'})
    build.setupOS2(sTypoAscender=first['hhea'].ascent,sTypoDescender=first['hhea'].descent,sTypoLineGap=0,usWinAscent=max(0,first['hhea'].ascent),usWinDescent=max(0,-first['hhea'].descent))
    build.setupPost(keepGlyphNames=False)
    target=root/f'src/paper/pdf/{face}.ttf'
    build.save(target)
    print(face,len(cmap),target.stat().st_size)
