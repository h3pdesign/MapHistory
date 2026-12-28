#!/usr/bin/env python3
"""Frees the pictures of the museum of science from their ground, for the halls of src/scienceHalls.js.

python3 scripts/science_cut.py CUTS [NAME ...]     needs Pillow with AVIF, NumPy, SciPy and OpenCV

CUTS holds NAME.png, what @imgly/background-removal-node (model medium) leaves of public/science/large/NAME.avif, or of
public/science/NAME.webp where there is no large picture. The package is not one of the repository; install it elsewhere.

data/science-show.txt says how a picture is shown: NAME|kind|how. Kinds:
  c  a thing, a person or an animal, without its ground (the default)
  f  a painting, in a gilt frame
  s  a print, page or map, in a dark frame with a light mount
  g  something bright before the dark, such as a galaxy: the dark becomes transparent
  m  another picture of the site instead, whose path stands under "how"
How a thing is cut, corners in hundredths of the width and height:
  only x,y x,y ...   exactly this outline
  also x,y x,y ...   this outline and what the cut found, for dark clothes before a dark ground
  grab x,y x,y ...   what stands out inside this outline
  round x y w h      an ellipse by its middle and half its width and height
  flood [n]          everything but the plain ground that reaches the edge; n is how much that may vary
  keep               the cut as it is, with its half transparent parts, for glass and fine wires
  edge               for g: keeps the light up to the edge of the picture instead of fading it
Behind these, or alone:
  away x,y x,y ...   takes this outline out again
  key r,g,b n        takes out what differs less than n from this colour
  from PATH ...      another picture of the site as the source, before one of the above

Writes public/science/cut/NAME.webp, at most 420 pixels high, public/science/cut/large/NAME.avif where the source is
larger, and public/science/show.json: {name: [kind, width, height, path for m, 1 with a large one]} for the pictures that
are not whole.
"""
import json,sys
from pathlib import Path
import cv2,numpy as np
from PIL import Image
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
folder = root/'public'/'science'
cuts = Path(sys.argv[1])
show = {}
for line in (root/'data'/'science-show.txt').read_text().splitlines():
    if line and line[0]!='#':
        name,kind,*how = line.split('|')
        assert name not in show and kind in 'cfsgm',line
        show[name] = [kind,how[0].split() if how else []]

def outline(points,shape):
    high,wide = shape[:2]
    mask = np.zeros((high*2,wide*2),np.uint8)
    corners = np.array([[float(v)*size/50 for v,size in zip(point.split(','),(wide,high))] for point in points])
    cv2.fillPoly(mask,[corners.round().astype(np.int32)],255)
    return cv2.GaussianBlur(cv2.resize(mask,(wide,high),interpolation=cv2.INTER_AREA),(0,0),1)

def solid(alpha,holes=.012):
    """Makes a half transparent body whole, closes small holes and drops what lies loose around it."""
    alpha = np.clip((alpha.astype(np.float32)/255-.12)/.3,0,1)
    body = alpha>.5
    parts,count = ndimage.label(body)
    if count:
        sizes = ndimage.sum(body,parts,range(1,count+1))
        near = ndimage.binary_dilation(np.isin(parts,1+np.flatnonzero(sizes>=sizes.max()*.02)),iterations=3)
        alpha *= near
    gaps,count = ndimage.label(alpha<.5)
    if count:
        sizes = ndimage.sum(alpha<.5,gaps,range(1,count+1))
        edge = set(np.unique(np.concatenate([gaps[0],gaps[-1],gaps[:,0],gaps[:,-1]])))
        shut = [i+1 for i,size in enumerate(sizes) if size<alpha.size*holes and i+1 not in edge]
        alpha[np.isin(gaps,shut)] = 1
    return (alpha*255).astype(np.uint8)

def grab(picture,points):
    inside = outline(points,picture.shape)>127
    mask = np.where(inside,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8)
    deep = ndimage.binary_erosion(inside,iterations=max(3,min(picture.shape[:2])//9))
    mask[deep] = cv2.GC_FGD if deep.any() else mask[deep]
    cv2.grabCut(picture,mask,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    found = np.isin(mask,(cv2.GC_FGD,cv2.GC_PR_FGD)).astype(np.uint8)*255
    return cv2.GaussianBlur(cv2.medianBlur(found,5),(0,0),.8)

def flood(picture,vary):
    high,wide = picture.shape[:2]
    soft = cv2.GaussianBlur(picture,(0,0),1.2)
    mask = np.zeros((high+2,wide+2),np.uint8)
    ground = np.median(np.concatenate([soft[0],soft[-1],soft[:,0],soft[:,-1]]),axis=0)
    seeds = [(x,y) for x in range(0,wide,8) for y in (0,high-1)]+[(x,y) for y in range(0,high,8) for x in (0,wide-1)]
    for x,y in seeds:
        if not mask[y+1,x+1] and np.abs(soft[y,x]-ground).max()<vary*2.5:
            cv2.floodFill(soft,mask,(x,y),0,(vary,)*3,(vary,)*3,4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|255<<8)
    kept = 255-mask[1:-1,1:-1]
    return cv2.GaussianBlur(cv2.erode(kept,np.ones((3,3),np.uint8)),(0,0),.7)

def cut(name,picture,kind,how):
    # Splits "also ... away ..." into its steps.
    steps = []
    for word in how:
        if word[0].isalpha():steps.append([word])
        else:steps[-1].append(word)
    first = steps.pop(0) if steps and steps[0][0] not in ('away','key') else []
    alpha = np.asarray(found(name,picture,kind,first)).astype(np.float32)
    for way,*rest in steps:
        if way=='away':alpha = alpha*(1-outline(rest,picture.shape)/255.)
        else:
            far = np.abs(picture.astype(np.float32)-[float(v) for v in rest[0].split(',')]).max(2)
            alpha = alpha*np.clip((far-float(rest[1]))/12,0,1)
    return alpha

def found(name,picture,kind,how):
    way,rest = (how[0],how[1:]) if how else ('',[])
    if kind=='g':
        light = np.clip((picture.max(2).astype(np.float32)-26)/80,0,1)*255
        if way=='edge':return light
        # Fades towards the border, so that no rectangle shows.
        high,wide = light.shape
        fade = lambda size:np.clip(np.minimum(np.arange(size),np.arange(size)[::-1])/size/.14,0,1)
        light = light*fade(high)[:,None]*fade(wide)[None]
        return light*(outline(rest,picture.shape)/255.) if way=='only' else light
    if way=='only':return outline(rest,picture.shape)
    if way=='grab':return solid(grab(picture,rest))
    if way=='flood':return solid(flood(picture,int(rest[0]) if rest else 14),.002)
    if way=='round':
        x,y,w,h = map(float,rest)
        yy,xx = np.mgrid[:picture.shape[0],:picture.shape[1]]
        far = np.hypot((xx/picture.shape[1]*100-x)/w,(yy/picture.shape[0]*100-y)/h)
        return np.clip((1-far)*w/100*picture.shape[1],0,1)*255
    alpha = np.asarray(Image.open(cuts/(name+'.png')).convert('RGBA'))[:,:,3]
    if way=='keep':return alpha
    alpha = solid(alpha)
    return np.maximum(alpha,outline(rest,picture.shape)) if way=='also' else alpha

def source(name,how):
    if how[:1]==['from']:return Image.open(root/'public'/how[1]).convert('RGB'),how[2:]
    large = folder/'large'/(name+'.avif')
    return Image.open(large if large.exists() else folder/(name+'.webp')).convert('RGB'),how

def one(name):
    kind,how = show.get(name,['c',[]])
    if kind=='m':
        path = root/'public'/how[0]
        if path.suffix=='.svg':return [kind,4,3,how[0]]
        picture = Image.open(path);return [kind,*picture.size,how[0]]
    picture,how = source(name,how)
    if kind in 'fs' and not how:return [kind,*picture.size]
    if kind in 'fs':
        # Only the part inside the first and the second corner.
        (left,top),(right,low) = [[float(v)/100 for v in point.split(',')] for point in how]
        picture = picture.crop((round(left*picture.width),round(top*picture.height),round(right*picture.width),round(low*picture.height)))
        whole = picture
    else:
        pixels = np.asarray(picture)
        alpha = np.asarray(cut(name,pixels,kind,how)).astype(np.uint8)
        whole = Image.fromarray(np.dstack([pixels,alpha]))
        whole = whole.crop(Image.fromarray((alpha>24).astype(np.uint8)*255).getbbox())
    card = whole.copy()
    card.thumbnail((620,420),1)
    (folder/'cut'/'large').mkdir(parents=True,exist_ok=True)
    card.save(folder/'cut'/(name+'.webp'),quality=62,alpha_quality=80,method=6)
    large = folder/'cut'/'large'/(name+'.avif')
    large.unlink(missing_ok=True)
    sharper = whole.width>card.width*1.2
    if sharper:whole.save(large,quality=50)
    return [kind,*card.size,0,*[1]*sharper]

if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    cv2.setNumThreads(1)
    names = [file.stem for file in sorted(folder.glob('*.webp'))]
    # An entry with only a drawing may have a model on the site, so its name need not be that of a picture.
    models = [name for name,(kind,how) in show.items() if (kind=='m' or how[:1]==['from']) and name not in names]
    assert not [name for name in show if name not in names and name not in models],'science-show.txt'
    file = folder/'show.json'
    shown = json.loads(file.read_text()) if sys.argv[2:] else {}
    wanted = sys.argv[2:] or [*names,*models]
    with ProcessPoolExecutor(4) as pool:shown.update(zip(wanted,pool.map(one,wanted,chunksize=4)))
    file.write_text(json.dumps(dict(sorted(shown.items())),separators=(',',':'),ensure_ascii=False)+'\n')
    for old in [*folder.glob('cut/*.webp'),*folder.glob('cut/large/*')]:
        if len(shown.get(old.stem,[]))<4 or shown[old.stem][0]=='m':old.unlink()
    print(len(shown),'pictures')
