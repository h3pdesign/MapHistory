#!/usr/bin/env python3
"""Build the vector map of ancient China in public/china. Needs shapely, NumPy, Pillow, SciPy, scikit-image and pyarrow.

Usage: python3 scripts/china.py OVERTURE_FOLDER TILES
  OVERTURE_FOLDER  water, infrastructure, land_use and land as .parquet for 73-128° E and 18-43.5° N from
                   Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL), without water below 0.02° and other
                   features that have no historic tag. Files b_*.parquet hold buildings around main sites.
                   data/china-sites.txt has further sites from Wikidata.
  TILES            Terrain Tiles as ZOOM/X-Y.png, see scripts/earth.py. Missing ones are downloaded.
"""
import json,math,re,sys
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
import shapely
from scipy import ndimage as nd
from shapely.geometry import LineString,Polygon,box
from shapely.ops import linemerge,unary_union
from skimage.graph import MCP_Geometric

overture,tiles=map(Path,sys.argv[1:3])
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
sys.argv=['earth',str(tiles.parent)]
import earth

# Name | Chinese name and commandery or remark | longitude,latitude | kind | rank from 0 (always shown) to 3
# Kinds as in src/siteMap.js. The seats follow the geographical chapter of the Hanshu for 2 CE.
sites='''Chang'an|長安 · capital|108.872,34.318|c|0
Luoyang|雒陽 · Henan|112.62,34.73|c|0
Huai|懷 · Henei|113.25,35.10|c|2
Anyi|安邑 · Hedong|111.17,35.13|c|2
Hongnong|弘農 · old Hangu Pass|110.92,34.64|c|1
Yangdi|陽翟 · Yingchuan|113.47,34.16|c|2
Pingyu|平輿 · Runan|114.63,32.96|c|2
Suiyang|睢陽 · Liang|115.61,34.38|c|2
Xiang|相 · Pei|116.80,33.96|c|2
Chen|陳 · Huaiyang|114.88,33.73|c|2
Lu|魯 · home of Confucius|117.00,35.60|c|1
Ye|鄴 · Wei|114.42,36.28|c|2
Julu|鉅鹿|115.03,37.10|c|2
Guangping|廣平|114.93,36.85|c|2
Yuanshi|元氏 · Changshan|114.52,37.76|c|2
Zhending|真定|114.58,38.10|c|2
Lunu|盧奴 · Zhongshan|114.99,38.52|c|2
Xindu|信都|115.58,37.55|c|2
Lecheng|樂成 · Hejian|116.10,38.18|c|2
Qingyang|清陽 · Qinghe|115.70,37.05|c|2
Handan|邯鄲 · Zhao|114.47,36.60|c|1
Fuyang|浮陽 · Bohai|117.00,38.22|c|2
Pingyuan|平原|116.43,37.15|c|2
Chenliu|陳留|114.53,34.67|c|2
Puyang|濮陽 · Dong|115.02,35.62|c|2
Dingtao|定陶|115.57,35.07|c|2
Ju|莒 · Chengyang|118.84,35.58|c|2
Wuyan|無鹽 · Dongping|116.47,35.94|c|2
Fenggao|奉高 · Taishan|117.32,36.15|c|2
Changyi|昌邑 · Shanyang|116.20,35.10|c|2
Dongpingling|東平陵 · Jinan|117.30,36.73|c|2
Qiansheng|千乘|118.00,37.10|c|3
Linzi|臨淄 · Qi|118.35,36.87|c|0
Yingling|營陵 · Beihai|119.00,36.52|c|3
Ju|劇 · Zichuan|118.75,36.72|c|3
Gaomi|高密|119.55,36.20|c|2
Jimo|即墨 · Jiaodong|119.95,36.88|c|2
Ye|掖 · Donglai|119.94,37.18|c|2
Dongwu|東武 · Langya|119.40,36.00|c|2
Tan|郯 · Donghai|118.35,34.62|c|2
Pengcheng|彭城 · Chu|117.19,34.27|c|1
Xu|徐 · Linhuai|118.35,33.35|c|3
Guangling|廣陵|119.42,32.42|c|1
Ling|凌 · Sishui|118.60,33.78|c|3
Wan|宛 · Nanyang|112.54,33.00|c|1
Jiangling|江陵 · Nan|112.19,30.35|c|0
Xiling|西陵 · Jiangxia|114.87,30.84|c|2
Lingling|零陵|110.98,25.85|c|2
Chen|郴 · Guiyang|113.01,25.79|c|2
Suo|索 · Wuling|111.90,29.05|c|2
Linxiang|臨湘 · Changsha|112.98,28.20|c|1
Shouchun|壽春 · Jiujiang|116.79,32.55|c|1
Wanling|宛陵 · Danyang|118.75,30.94|c|2
Shu|舒 · Lujiang|117.20,31.27|c|2
Lu|六 · Lu'an|116.50,31.78|c|3
Wu|吳 · Kuaiji|120.62,31.31|c|0
Shanyin|山陰|120.58,30.00|c|2
Nanchang|南昌 · Yuzhang|115.93,28.67|c|1
Xicheng|西城 · Hanzhong|109.02,32.70|c|2
Nanzheng|南鄭|107.03,33.07|c|1
Jiangzhou|江州 · Ba|106.56,29.57|c|1
Zitong|梓潼 · Guanghan|105.16,31.64|c|2
Luo|雒|104.28,30.98|c|3
Chengdu|成都 · Shu|104.06,30.66|c|0
Qiongdu|邛都 · Yuexi|102.26,27.89|c|2
Wudu|武都|105.25,33.95|c|2
Bodao|僰道 · Qianwei|104.62,28.77|c|2
Qielan|且蘭 · Zangke|107.52,26.70|c|2
Dianchi|滇池 · Yizhou|102.62,24.68|c|1
Didao|狄道 · Longxi|103.86,35.38|c|2
Yunwu|允吾 · Jincheng|103.00,36.10|c|2
Pingxiang|平襄 · Tianshui|105.24,35.21|c|2
Gaoping|高平 · Anding|106.28,36.01|c|2
Lufu|祿福 · Jiuquan|98.51,39.74|c|1
Lude|觻得 · Zhangye|100.32,39.06|c|1
Dunhuang|敦煌|94.63,40.14|c|0
Guzang|姑臧 · Wuwei|102.64,37.93|c|1
Zhangzi|長子 · Shangdang|112.88,36.12|c|2
Jinyang|晉陽 · Taiyuan|112.47,37.73|c|1
Pingyang|平陽|111.50,36.08|c|3
Shanwu|善無 · Yanmen|112.45,40.00|c|2
Dai|代|114.63,39.91|c|2
Yunzhong|雲中|111.334,40.527|c|1
Chengle|成樂 · Dingxiang|111.83,40.45|c|2
Jiuyuan|九原 · Wuyuan|109.65,40.58|c|1
Fushi|膚施 · Shang|109.72,38.10|c|2
Pingding|平定 · Xihe|110.60,39.60|c|3
Shuofang|朔方|108.65,40.50|c|1
Maling|馬領 · Beidi|107.63,36.27|c|2
Zhuo|涿|115.97,39.49|c|2
Juyang|沮陽 · Shanggu|115.55,40.35|c|2
Ji|薊 · Guangyang|116.38,39.89|c|0
Yuyang|漁陽|116.68,40.38|c|2
Pinggang|平剛 · Youbeiping|118.95,41.40|c|2
Yangle|陽樂 · Liaoxi|121.20,41.40|c|2
Xiangping|襄平 · Liaodong|123.17,41.27|c|1
Gaogouli|高句驪 · Xuantu|125.00,41.73|c|2
Chaoxian|朝鮮 · Lelang|125.71,39.02|c|1
Panyu|番禺 · Nanhai|113.27,23.13|h|0
Guangxin|廣信 · Cangwu|111.28,23.48|c|1
Bushan|布山 · Yulin|109.60,23.10|c|2
Hepu|合浦|109.20,21.66|h|1
Xuwen|徐聞|110.13,20.25|h|2
Leilou|羸𨻻 · Jiaozhi|106.03,21.06|c|1
Xupu|胥浦 · Jiuzhen|105.76,19.86|c|2
Xijuan|西捲 · Rinan|107.10,16.82|c|2
Yuni|扜泥 · Shanshan|88.17,39.02|o|1
Loulan|樓蘭|89.914,40.515|o|1
Qiemo|且末|85.53,38.14|o|2
Jingjue|精絕 · Niya|82.72,37.98|o|2
Yutian|于闐 · Khotan|79.87,37.10|o|1
Shache|莎車 · Yarkand|77.24,38.42|o|1
Shule|疏勒 · Kashgar|75.99,39.47|o|0
Guizi|龜茲 · Kucha|82.95,41.72|o|1
Yanqi|焉耆 · Karashahr|86.57,42.06|o|2
Wulei|烏壘 · Protector General|84.25,41.78|f|1
Jiaohe|交河 · Jushi|89.062,42.953|o|1
Gumo|姑墨 · Aksu|80.26,41.17|o|2
Yiwu|伊吾 · Hami|93.51,42.82|o|2
Hangu Pass|函谷關|112.17,34.72|f|2
Wu Pass|武關|110.62,33.60|f|2
Dasan Pass|散關|106.98,34.24|f|2
Yumen Pass|玉門關 · Jade Gate|93.864,40.354|f|1
Yang Pass|陽關|94.06,39.93|f|2
Juyan|居延 · frontier forts|101.10,41.85|f|1
Jianshui Jinguan|肩水金關|99.93,40.59|f|3
Xuanquanzhi|懸泉置 · post station|95.33,40.265|f|2
Juyong Pass|居庸關|116.07,40.29|f|2
Jingxing Pass|井陘|114.07,38.03|f|3
Lingqu Canal|靈渠|110.70,25.61|h|2
Dujiangyan|都江堰 · irrigation|103.62,31.00|h|1
Zhengguo Canal|鄭國渠|108.80,34.66|h|3
Terracotta Army|兵馬俑|109.273,34.385|n|3
Mausoleum of the First Emperor|驪山|109.254,34.381|n|1
Xianyang|咸陽 · Qin capital|108.82,34.41|c|2
Epang Palace|阿房宮|108.81,34.263|b|3
Maoling|茂陵 · Emperor Wu|108.569,34.338|n|2
Yangling|陽陵 · Emperor Jing|108.941,34.444|n|3
Changling|長陵 · Emperor Gaozu|108.876,34.435|n|3
Baling|霸陵 · Emperor Wen|109.111,34.238|n|3
Duling|杜陵 · Emperor Xuan|109.02,34.18|n|3
Ganquan Palace|甘泉宮 · Yunyang|108.55,34.97|b|2
Jieshi Palace|碣石宮|119.898,39.999|b|3
Mancheng|滿城 · tombs of Liu Sheng|115.30,38.95|n|2
Mangdang|芒碭 · tombs of Liang|116.51,33.94|n|3
Mawangdui|馬王堆|113.02,28.21|n|2
Haihun|海昏侯 · tomb of Liu He|115.935,29.031|n|2
Shizhaishan|石寨山 · kings of Dian|102.65,24.72|n|3
Mount Tai|泰山|117.10,36.26|t|1
Langyatai|琅邪臺|119.90,35.65|t|3
Guxing|古滎 · ironworks|113.60,34.87|q|3
Tonglushan|銅綠山 · copper|114.93,30.08|q|2
Linqiong|臨邛 · iron and salt|103.46,30.41|q|2
Erlitou|二里頭 · c. 1750 BCE|112.69,34.697|c|2
Zhengzhou|鄭州商城 · Shang|113.681,34.751|c|2
Yinxu|殷墟 · last Shang capital|114.315,36.125|c|1
Panlongcheng|盤龍城 · Shang|114.265,30.697|c|3
Zhouyuan|周原 · home of the Zhou|107.87,34.49|c|2
Fenghao|豐鎬 · Western Zhou|108.73,34.22|c|2
Sanxingdui|三星堆|104.20,30.995|c|1
Jinsha|金沙|104.01,30.684|c|3
Taosi|陶寺 · c. 2300 BCE|111.50,35.88|c|2
Shimao|石峁 · c. 2300 BCE|110.315,38.563|c|2
Liangzhu|良渚 · c. 3300 BCE|119.99,30.40|c|1
Hemudu|河姆渡 · c. 5000 BCE|121.349,29.964|c|2
Niuheliang|牛河梁 · c. 3500 BCE|119.515,41.322|t|2
Banpo|半坡 · c. 4700 BCE|109.05,34.273|c|3
Yangshao|仰韶|111.77,34.81|c|3
Jiahu|賈湖 · c. 7000 BCE|113.67,33.62|c|2
Shijiahe|石家河 · c. 2500 BCE|113.078,30.765|c|3
Chengtoushan|城頭山 · c. 4000 BCE|111.655,29.688|c|3
Ying|郢 · capital of Chu|112.18,30.42|c|2
Lower Yan Capital|燕下都|115.50,39.33|c|3
Xintian|新田 · capital of Jin|111.31,35.62|c|3
Yong|雍 · early Qin capital|107.39,34.51|c|2
Tomb of Marquis Yi of Zeng|曾侯乙|113.33,31.70|n|2
Liye|里耶 · Qin archive|109.295,28.789|c|2
Shuihudi|睡虎地 · Qin laws|113.74,31.02|n|3
Mount Hua|華山|110.08,34.48|t|2
Mount Song|嵩山|113.03,34.51|t|2
Mount Heng|恆山 · north|113.73,39.67|t|3
Mount Heng|衡山 · south|112.69,27.25|t|3
Mogao|莫高窟 · from 366 CE|94.81,40.04|t|2
Yanshi|偃師 · early Shang|112.77,34.72|c|3
Xinzheng|鄭韓故城 · Zheng and Han|113.73,34.40|c|3
Daliang|大梁 · capital of Wei|114.33,34.79|c|3
Lingshou|靈壽 · capital of Zhongshan|114.27,38.32|c|3
Forbidden City|紫禁城 · from 1420 CE|116.3908,39.9158|b|3
Temple of Heaven|天壇 · from 1420 CE|116.4066,39.8822|t|3
Chengcun|城村 · Minyue|118.03,27.55|c|2'''
regions='''Han Empire|漢|112.3,31.9|0
Xiongnu|匈奴|107.5,43.2|0
Western Regions|西域|82.5,40.1|0
Qiang|羌|98.5,35.2|0
Hexi Corridor|河西|100.2,38.3|1
Guanzhong|關中|108.3,34.62|2
Ordos||108.6,39.2|1
Central Plain|中原|114.6,34.95|1
Sichuan Basin|蜀|105.2,30.4|1
Former course of the Yellow River|古黃河|116.0,37.0|2
Taklamakan Desert||82.5,38.9|1
Lop Nur|鹽澤|90.6,40.2|2
Wusun|烏孫|80.5,43.6|0
Xianbei|鮮卑|120.5,46.3|0
Yellow Sea||123.3,35.3|0
East Sea|東海|124.2,29.6|0
South Sea|漲海|114.5,20.2|0
Bohai Sea|勃海|119.7,38.65|1
Wuhuan|烏桓|118.6,43.1|1
Buyeo|夫餘|125.6,44.6|1
Goguryeo|高句麗|126.6,41.4|1
Minyue|閩越|118.2,26.4|1
Dian|滇|101.9,25.2|1
Yelang|夜郎|105.6,26.4|1
Tibetan Plateau||89.5,32.5|0
Gobi|大漠|104.5,42.6|1
Tian Shan|天山|84.8,42.9|1
Kunlun|崑崙|82.5,36.1|1
Pamir|蔥嶺|74.6,38.1|1
Qilian Mountains|祁連|98.8,38.6|2
Yin Mountains|陰山|109.8,41.05|2
Qinling|秦嶺|107.6,33.75|1
Taihang Mountains|太行|113.55,37.0|1
Helan Mountains|賀蘭|105.85,38.9|2
Nanling|五嶺|112.4,25.05|2
Wuyi Mountains|武夷|117.3,27.3|2
Yellow River|河|110.5,37.2|1
Yangtze|江|109.9,31.05|1
Yangtze|江|117.0,30.55|2
Huai River|淮|117.6,32.95|1
Han River|漢水|110.9,32.65|1
Wei River|渭|107.3,34.33|1
Xiang River|湘|112.75,27.6|2
West River|鬱水|110.6,23.45|2
Liao River|遼水|122.4,42.0|2
Tarim River|北河|85.2,41.1|2
Ruo Shui|弱水|100.5,41.0|2
Dongting Lake|雲夢|112.8,29.2|2
Lake Tai|震澤|120.1,31.2|2
Lake Dian|滇池|102.75,24.95|2
Qinghai Lake|西海|100.2,36.9|1
Jizhou|冀州|115.6,37.75|2
Youzhou|幽州|117.9,40.75|2
Bingzhou|并州|112.0,38.7|2
Yanzhou|兗州|115.9,35.75|2
Qingzhou|青州|118.9,36.35|2
Xuzhou|徐州|118.3,34.15|2
Yuzhou|豫州|114.3,33.35|2
Jingzhou|荊州|111.6,29.9|2
Yangzhou|揚州|118.1,30.0|2
Yizhou|益州|104.3,29.5|2
Liangzhou|涼州|104.2,36.6|2
Jiaozhi|交趾刺史部|107.6,22.3|1
Later wall of the Ming||109.0,38.05|1
Later wall of the Jin||118.5,45.8|2
Weiyang Palace|未央宮|108.857,34.306|3
Changle Palace|長樂宮|108.885,34.307|3'''
# Main roads of the Qin and Han empires as chains of known stations. Between them the course is calculated.
roads='''Chang'an;110.35,34.58;Hongnong;Hangu Pass;Luoyang;113.4,34.85;Chenliu;Dingtao;116.47,35.94;Dongpingling;Linzi;Jimo
Chang'an;110.4,34.85;Anyi;Pingyang;Jinyang;Dai;Juyang;Ji
Luoyang;Huai;Ye|鄴;Handan;Yuanshi;Zhending;Lunu;Zhuo;Ji;Yuyang;Pinggang;Yangle;Xiangping;Chaoxian
Chang'an;Wu Pass;Wan;112.14,32.01;Jiangling;Linxiang;Chen|郴;Panyu
Linxiang;Lingling;Lingqu Canal;Guangxin;Bushan;Hepu;Leilou;Xupu;Xijuan
Chang'an;Yong;Dasan Pass;106.93,33.55;Nanzheng;105.55,32.25;Zitong;Luo;Chengdu;Bodao;104.4,26.9;Dianchi
Chengdu;Linqiong;102.75,29.35;Qiongdu;Dianchi
Yong;105.72,34.58;Pingxiang;Didao;Yunwu;Guzang;Lude;Lufu;Xuanquanzhi;Dunhuang;Yumen Pass;Loulan;Yanqi;Wulei;Guizi;Gumo;Shule
Dunhuang;Yang Pass;Yuni;Qiemo;Jingjue;Yutian;Shache;Shule
Chang'an;Maling;Gaoping;Guzang
Shuofang;Jiuyuan;Yunzhong;Shanwu;Dai
Chenliu;Suiyang;Pengcheng;118.9,33.5;Guangling;Wu;Shanyin
Chenliu;Chen|陳;Shouchun;Shu;116.0,29.72;Nanchang;115.0,25.85;114.0,25.0;Panyu
Pengcheng;Lu|魯;Fenggao;Dongpingling
Lufu;Jianshui Jinguan;Juyan
Luoyang;Yangdi;Pingyu;Shouchun
Handan;Guangping;Xindu;Lecheng;Fuyang
Puyang;Qingyang;Pingyuan;Fuyang;Zhuo
Chenliu;Puyang;Ye|鄴
Linzi;Ju|劇;Gaomi;Dongwu;Ju|莒;Tan;Pengcheng
Linzi;Ye|掖
Suiyang;Xiang;Xu;Ling;Guangling
Wan;Pingyu
Jiangling;Suo;Linxiang
Jiangling;Xiling;Lu|六;Shouchun
Nanzheng;Xicheng;112.14,32.01
Wu;Wanling;Lu|六
Chang'an;Fushi;Pingding;Yunzhong
Huai;Zhangzi;Jinyang
Chengdu;Jiangzhou;Jiangling
Jiangzhou;Qielan;Dianchi
Changyi;Dingtao
Anyi;Luoyang
Gumo;Yutian'''
# The Straight Road of 212 BCE followed the ridge of the Ziwuling.
straight='Ganquan Palace;108.62,35.55;108.62,36.05;109.0,37.0;109.4,38.6;109.9,39.6;Jiuyuan'
# Lower Yellow River before the flood of 11 CE, by the counties that the Hanshu names. Approximate.
old_river=[(113.5,34.93),(114.15,35.3),(114.55,35.66),(115.02,35.78),(115.2,36.2),(115.45,36.55),(115.95,36.9),(116.28,37.45),(116.5,37.85),(116.85,38.12),(117.35,38.45),(117.62,38.6)]

def pack(points,unit):
    out,last=[],(0,0)
    for x,y in points:
        p=(round(x*unit),round(y*unit))
        if out and p==last:continue
        out+=[p[0]-last[0],p[1]-last[1]];last=p
    return out
def polygons(shape):
    return [shape] if shape.geom_type=='Polygon' else [p for g in getattr(shape,'geoms',[]) for p in polygons(g)]
def lines(shape):
    return [shape] if shape.geom_type=='LineString' else [l for g in getattr(shape,'geoms',[]) for l in lines(g)]
def rings(shape,tolerance,unit,least=0):
    return [r for r in (pack(r.coords,unit) for p in polygons(shape.simplify(tolerance)) if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>least*4]]) if len(r)>6]
def strokes(found,tolerance,unit,least=0):
    return [r for r in (pack(l.simplify(tolerance).coords,unit) for l in found if l.length>least) if len(r)>2]
def features(name):
    for row in pq.read_table(overture/f'{name}.parquet').to_pylist():
        names=row['names'] or {}
        yield dict(shape=shapely.make_valid(shapely.from_wkb(row['geometry'])),name=names.get('primary') or '',en=dict(names.get('common') or {}).get('en') or '',
            tags=dict(row.get('source_tags') or []),type=row['class'],osm=any(s['dataset']=='OpenStreetMap' for s in row['sources']))

# Rivers: the water surface where OpenStreetMap has it along a main river, the line of Natural Earth elsewhere.
frame=box(97,20,123.5,42.5)
main=[LineString(l) for rank,found in json.load(open(root/'public/earth/rivers.json')) if rank<=9 for l in found if len(l)>1]
main=[l for l in (l.intersection(frame) for l in main) if not l.is_empty]
corridor=unary_union([l for l in main]).buffer(.045)
table=pq.read_table(overture/'water.parquet',filters=[('class','in',['river'])],columns=['geometry'])
shapes=shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False))
shapes=shapes[np.isin(shapely.get_type_id(shapes),(3,6))&(shapely.area(shapes)>4e-5)]
shapely.prepare(corridor)
shapes=shapely.make_valid(shapely.simplify(shapes[shapely.intersects(corridor,shapely.point_on_surface(shapes))],.0003))
river=shapely.intersection(shapely.union_all(shapes).buffer(6e-5),frame)
river=unary_union([p for p in polygons(river) if p.area>4e-4])
gaps=unary_union(main).difference(river.buffer(.03))
streams=[l for l in lines(linemerge(lines(gaps))) if l.length>.05]
streams.append(LineString(old_river))
print('river',shapely.count_coordinates(river),len(streams),'lines')

# Roads: the easiest way on foot between stations.
W,S,E,N,STEP=73.,15.5,127.,43.4,.0125
height=earth.elevation(W,N,STEP,round((E-W)/STEP),round((N-S)/STEP),7)
rows=N-(np.arange(height.shape[0])+.5)*STEP
dy,dx=np.gradient(nd.gaussian_filter(height,.7),STEP*111195)
slope=np.hypot(dx/np.cos(np.radians(rows))[:,None],dy)
cost=1+(slope/.045)**1.6+np.clip((height-2600)/1500,0,4)
cost[height<=0]=60
places=[]
for row in sites.splitlines():
    name,other,at,kind,rank=row.split('|');x,y=map(float,at.split(','))
    places.append([int(rank),x,y,name,other,kind])
stations=places[:]
for row in (root/'data/china-sites.txt').read_text().splitlines()[1:]:
    head,name,other=row.split('|');x,y,kind,rank=head.split()
    places.append([int(rank),float(x),float(y),name,other,kind])
places.sort(key=lambda p:p[0])
def station(key):
    if key[0].isdigit():return tuple(map(float,key.split(',')))
    name,_,sign=key.partition('|')
    found=[p for p in stations if p[3]==name and p[4].startswith(sign)]
    assert len(found)==1,(key,found)
    return found[0][1:3]
def walk(a,b):
    margin=1.2
    c0,c1=[int((v-W)/STEP) for v in (min(a[0],b[0])-margin,max(a[0],b[0])+margin)]
    r0,r1=[int((N-v)/STEP) for v in (max(a[1],b[1])+margin,min(a[1],b[1])-margin)]
    c0,r0=max(c0,0),max(r0,0)
    cell=lambda p:(int((N-p[1])/STEP)-r0,int((p[0]-W)/STEP)-c0)
    window=cost[r0:r1,c0:c1]
    way=MCP_Geometric(window,sampling=(1,math.cos(math.radians((a[1]+b[1])/2))))
    way.find_costs([cell(a)],[cell(b)])
    path=[(W+(c+c0+.5)*STEP,N-(r+r0+.5)*STEP) for r,c in way.traceback(cell(b))]
    path=[a,*path[1:-1],b]
    # Two passes of smoothing remove the steps of the grid.
    for _ in range(4):path=[a,*[tuple((p+2*q+r)/4 for p,q,r in zip(*t)) for t in zip(path,path[1:],path[2:])],b]
    return LineString(path)
ways=[]
for chain in roads.splitlines()+[straight]:
    stops=[station(k) for k in chain.split(';')]
    ways+=[walk(a,b) for a,b in zip(stops,stops[1:])]
print('roads',len(ways),'sections',round(sum(l.length for l in ways)*100),'km')

# Remains of the walls of the Qin and Han.
marks,labels,walls,ramparts,later=[],[],[],[],[]
rows=[{**r,'from':n} for n in('infra','landuse','land') for r in features(n)]
for r in rows:
    name=r['name']+' '+r['en']
    if r['type']=='city_wall' and (re.search(r'(Han|Qin) dynasty Great Wall|Qin Great Wall|秦长城|汉长城|阳关长城|Yangguan',name) or r['name'] in('长城','Great Wall of China') and r['shape'].centroid.x<98.2 and r['shape'].centroid.x<96):
        s=r['shape'];ramparts+=lines(s) if lines(s) else [LineString(p.exterior.coords) for p in polygons(s)]
    # The walls of the Jin (12th century) and the Ming are drawn in another colour.
    elif r['type']=='city_wall' and re.search('长城|Great Wall|城墙体',name):later+=lines(r['shape'])
old=re.compile(r'秦咸阳城|阿房宫|未央宫|金沙遗址博|薄太后|窦皇后陵|里耶|城头山|兔子山|屈家岭|石家河|盘龙城|海昏侯|秦始皇|禹会村|良渚|河姆渡|郑州商都|汉函谷关|大河村|殷墟|石峧|云中郡|牛河梁|楼兰|交河|甲渠|汉庄城|冠宁|姜女石|汉文帝|汉墓|玉门关|阳关|炭河里|江村大墓|兵马俑|故城|城址|古墓|墓群|考古遗址|大明宫|大慈恩寺|台藏塔|太和城|固城|祭伯|九原岗|李范村')
modern=re.compile('烈士|学|厂|惨案|管理|清城墙|铜官窑|御窑|元中都|卫城|八塔台')
better={'秦咸阳城遗址保护区':'Xianyang','阿房宫考古遗址公园':'Epang Palace','西汉薄太后陵':'Tomb of Empress Dowager Bo','窦皇后陵':'Tomb of Empress Dou',
'汉文帝霸陵（江村大墓）':'Tomb of Emperor Wen','秦始皇帝陵':'Tomb of the First Emperor','秦始皇帝陵博物院丽山园':'','秦始皇兵马俑博物馆':'Terracotta Army',
'大明宫国家遗址公园':'Daming Palace · Tang','唐大慈恩寺遗址公园':"Daci'en Temple · Tang",'统万城国家考古遗址公园':'Tongwancheng','高昌故城 قوچۇ قەدىمىي شەھىرى':'Gaochang','阿斯塔那古墓群':'Astana Cemetery','洋海墓群':'Yanghai Cemetery',
'殷墟宫殿宗庙遗址':'Yinxu · palaces and temples','良渚国家考古遗址公园':'Liangzhu','盘龙城国家考古遗址公园':'Panlongcheng','石峁国家考古遗址公园':'Shimao','金沙遗址博物馆':'Jinsha',
'郑州商都国家考古遗址公园':'Zhengzhou · Shang city','大河村国家考古遗址公园':'Dahecun','牛河梁国家考古遗址公园':'Niuheliang','城头山国家考古遗址公园':'Chengtoushan','石家河国家考古遗址公园':'Shijiahe','屈家岭国家考古遗址公园':'Qujialing','河姆渡遗址':'Hemudu','汉函谷关遗址':'Han Hangu Pass','南昌汉代海昏侯国国家考古遗址公园':'Tomb of the Marquis of Haihun','里耶古城遗址':'Liye','云中郡故城遗址':'Yunzhong','交河故城':'Jiaohe','楼兰故城遗址':'Loulan'}
def label(name,shape,kind):
    if not name:return
    at,area=shape.representative_point(),shape.area*1.03e10
    labels.append([0 if area>9000 else 1 if area>1500 else 2,round(at.x,6),round(at.y,6),name,kind,round((shape.bounds[2]-shape.bounds[0])*.45,6)])
seen=[]
for r in rows:
    if not old.search(r['name']) or modern.search(r['name']) or r['shape'].geom_type=='Point' or r['type']=='city_wall' and '长城' in r['name']:continue
    s,kind=r['shape'],'n' if re.search('陵|墓',r['name']) else 'x'
    if polygons(s) and any(shapely.hausdorff_distance(s,o)<2e-4 for o in seen):continue
    if polygons(s):
        # Site areas are outlines, since the ground plans lie inside them.
        seen.append(s)
        walls+=[LineString(p.exterior.coords) for p in polygons(s)]
        label(better.get(r['name'],''),s,kind)
    else:walls+=lines(s)
# The palace walls of Weiyang are planted as hedges today.
for r in rows:
    if r['type']=='hedge' and r['tags'].get('historic')=='citywalls':walls+=lines(r['shape'])
pits={'秦兵马俑一号坑':'Pit 1','秦兵马俑二号坑':'Pit 2','秦兵马俑三号坑':'Pit 3','K0006陪葬坑（文官俑坑）':'Pit of the Officials','石铠甲坑':'Pit of the Stone Armour','K9901陪葬坑（百戏俑坑）':'Pit of the Acrobats',
'卫青墓':'Tomb of Wei Qing','平陵':'Pingling · Emperor Zhao','孝昭皇后陵':'Tomb of Empress Shangguan','汉成帝延陵':'Yanling · Emperor Cheng'}
def square(shape):
    return shape.minimum_rotated_rectangle
for file in sorted(overture.glob('b_*.parquet')):
    for r in features(file.stem):
        if r['name'] not in pits or not r['osm']:continue
        kind='x' if 'Pit' in pits[r['name']] else 'p'
        marks.append([kind,square(r['shape']) if kind=='p' else r['shape']]);label(pits[r['name']],r['shape'],kind)
# Whole ground plans: the Forbidden City, the Temple of Heaven and the temple of Confucius in Qufu.
halls={'太和殿':'Hall of Supreme Harmony','中和殿':'Hall of Central Harmony','保和殿':'Hall of Preserving Harmony','乾清宫':'Palace of Heavenly Purity','坤宁宫':'Palace of Earthly Tranquility','养心殿':'Hall of Mental Cultivation','午门':'Meridian Gate','神武门':'Gate of Divine Might','东华门':'East Glorious Gate','西华门':'West Glorious Gate','太和门':'Gate of Supreme Harmony',
'祈年殿':'Hall of Prayer for Good Harvests','皇穹宇':'Imperial Vault of Heaven','圜丘':'Circular Mound Altar','大成殿':'Hall of Great Perfection','奎文阁':'Kuiwen Pavilion','大成门':'Gate of Great Perfection'}
for file,area,every in (('b_gugong',box(116.3857,39.9110,116.3962,39.9212),True),('b_gugong',box(116.398,39.873,116.415,39.8885),False),('b_qufu',box(116.9832,35.592,116.9858,35.5985),True)):
    for r in features(file):
        if not area.covers(r['shape']) or not (every or re.search('[殿门宇丘]$',r['name'])):continue
        if r['shape'].area*1e10<60:continue
        marks.append(['t' if area.bounds[1]<39.9 else 'b',r['shape']])
        if r['name'] in halls:label(halls[r['name']],r['shape'],'b')
# Earth mounds of the emperors: name, approximate centre from Wikidata, width and height of the base in metres.
# The centre moves to the highest point of the terrain nearby.
mounds=[('Tomb of the First Emperor',109.2540,34.3814,350,345),('Maoling · Emperor Wu',108.5696,34.3383,231,234),('Changling · Emperor Gaozu',108.8765,34.4348,165,145),('Tomb of Empress Lü',108.8812,34.4339,155,135),
    ('Anling · Emperor Hui',108.8415,34.4230,170,140),('Yangling · Emperor Jing',108.9407,34.4438,168,168),('Weiling · Emperor Yuan',108.7392,34.3903,168,168),('Duling · Emperor Xuan',109.0227,34.1810,175,175)]
for name,x,y,wide,tall in mounds:
    step=1/7200
    near=earth.elevation(x-60*step,y+60*step,step,120,120,12)
    rise=nd.gaussian_filter(near,2)-nd.gaussian_filter(near,14)
    rise=rise[48:72,48:72]
    r,c=np.unravel_index(rise.argmax(),rise.shape)
    to=(x+(c-11.5)*step,y-(r-11.5)*step)
    away=math.hypot((to[0]-x)*92000,(to[1]-y)*111195)
    print(f'  {name}: mound {rise.max():.0f} m above its surroundings, {away:.0f} m from the given point')
    x,y=to
    a,b=wide/2/111195/math.cos(math.radians(y)),tall/2/111195
    shape=box(x-a,y-b,x+a,y+b)
    marks.append(['p',shape]);label(name,shape,'p')
names=set();labels=[l for l in sorted(labels) if not(l[3] in names or names.add(l[3]))]
print(len(marks),'ground plans',len(walls),'outlines',len(ramparts),'wall sections',round(sum(l.length for l in ramparts)*100),'km',len(labels),'names',len(places),'places')

areas=sorted([int(rank),*map(float,at.split(',')),name,other] for name,other,at,rank in (row.split('|') for row in regions.splitlines()))
out=root/'public/china';out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/f'{name}.json').write_text(text);print(name,len(text)//1024,'KB')
# For the overview, short remains of the wall that follow each other become one line.
def chain(sections):
    long=[]
    for p in polygons(unary_union(sections).buffer(.02)):
        points=np.concatenate([shapely.get_coordinates(l) for l in sections if p.intersects(l)])
        points=points[np.argsort(points[:,0])]
        bins=np.unique(np.floor(points[:,0]/.03),return_index=True)[1]
        line=[tuple(g.mean(0)) for g in np.split(points,bins[1:])]
        if len(line)>1:long.append(LineString(line))
    return long
save('map',{'river':rings(river,.004,2000,4e-4),'canals':strokes(streams,.008,2000,.3),'roads':strokes(ways,.012,2000),'ramparts':strokes(chain(ramparts),.004,2000),'causeways':strokes(later,.004,2000,.02),'places':places,'regions':areas,'steps':[4,8,18,40,85]})
save('detail',{'river':rings(river,.0005,20000,1e-5),'canals':strokes(streams,.001,20000),'roads':strokes(ways,.002,20000),'ramparts':strokes(ramparts,.0001,20000),'causeways':strokes(later,.0003,20000),
    'marks':[[k,rings(s,1e-6,1e6)] for k,s in marks],'walls':[pack(l.simplify(5e-6).coords,1e6) for l in walls],'labels':labels})
