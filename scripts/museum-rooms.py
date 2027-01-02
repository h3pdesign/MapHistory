"""Small pictures for the rooms of the museum building (src/museumBuilding.js), from the pictures of src/museums.js.
python3 scripts/museum-rooms.py, after a picture of a museum changed or a museum was added. Needs Pillow."""
import json, pathlib, subprocess
from PIL import Image
root=pathlib.Path(__file__).resolve().parent.parent
out=root/'public/start/rooms'
out.mkdir(exist_ok=True)
code="import {museums} from './src/museums.js';console.log(JSON.stringify(museums.map(m=>[m.id,m.image])))"
for id,image in json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root)):
    picture=Image.open(root/'public'/image).convert('RGB')
    picture.resize((400,round(picture.height*400/picture.width)),Image.LANCZOS).save(out/(id+'.webp'),quality=74,method=6)
# What stands on the floor of the deep rooms.
for name,source in (('rider','army/models/cuirassier'),('gun','army/models/gb-9'),('tank','army/models/mark1'),('car','start/models/car-bugatti35')):
    picture=Image.open(root/'public'/(source+'.webp')).convert('RGBA')
    picture=picture.crop(picture.getbbox())
    picture.thumbnail((300,300),Image.LANCZOS)
    picture.save(out/('thing-'+name+'.webp'),quality=78,method=6)
