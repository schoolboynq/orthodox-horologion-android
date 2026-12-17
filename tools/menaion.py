"""Build the Horologion's fixed-cycle collection from the pinned AGES libraries."""
import json, re, calendar, zipfile, html, sys, urllib.request
from pathlib import Path

db = {}
repos = json.loads(Path(__file__).with_name("ages.json").read_text())
cache = Path(sys.argv[1]) if len(sys.argv)>1 else Path("build/ages")
cache.mkdir(parents=True,exist_ok=True)
for name,sha in repos.items():
    path=cache/(name+'.zip')
    if not path.exists():
        urllib.request.urlretrieve(f"https://codeload.github.com/AGES-Initiatives/{name}/zip/{sha}",path)
    with zipfile.ZipFile(path) as z:
        assert z.comment.decode()==sha, path
        for name in z.namelist():
            if not name.endswith('.ares'):
                continue
            resource = Path(name).stem
            rows = db[resource] = {}
            for line in z.read(name).decode('utf-8-sig').splitlines():
                m = re.match(r'^([\w.]+)\s*=\s*(.*)',line)
                if not m: continue
                key,value = m.groups()
                rows[key] = value.split(' //')[0].strip()

def resolve(resource,key,depth=0):
    if depth>12: return None
    s = db.get(resource,{}).get(key,'')
    if s.startswith('"'):
        s = html.unescape(s[1:s.rfind('"')]).strip()
        if s and s not in ('…','...','-','*') and '[missing]' not in s:
            return [s,resource.split('_')[-1]]
    elif s:
        ref = re.match(r'([\w.]+_en_\w+_\w+)\.(.+)',s)
        if ref: return resolve(*ref.groups(),depth+1)
        if s in db.get(resource,{}):return resolve(resource,s,depth+1)

def mode(resource, key,depth=0):
    if depth>10:return None
    s=db.get(resource,{}).get(key,'')
    m=re.search(r'misc.Mode(\d)',s)
    if m:return int(m[1])
    ref=re.match(r'([\w.]+_en_\w+_\w+)\.(.+)',s)
    if ref:return mode(*ref.groups(),depth+1)

def get(day):
    libs=[day+'_en_'+lang for lang in ('US_public','US_dedes','US_goadedes','US_oca','US_andronache','UK_lash','US_barrett','US_duvall')]
    def lookup(k):
        for lib in libs:
            value=resolve(lib,k)
            if value: return value
    title=lookup('meDA.commemoration.full') or lookup('meDA.commemoration.first')
    items=[]
    for k in dict.fromkeys(k for lib in libs[:3] for k in db.get(lib,{})):
        if not k.startswith('me') or not k.endswith('.text'):continue
        v=lookup(k)
        if not v:continue
        tone=next((n for lib in libs[:3] if (n:=mode(lib,k[:-4]+'mode'))),None)
        items.append([k[:-5],tone,*v])
    return [title,items]

days={f'{m}-{d}':get(f'me.m{m:02}.d{d:02}') for m in range(1,13) for d in range(1,calendar.monthrange(2024,m)[1]+1)}

# Explicit fixed-date common hymns for private reading. Never infer a saint's
# rank from a word in a title. Keep these distinct from date-specific texts.
days['4-11'][0]=['Memory of the Holy Hieromartyr Antipas, Bishop of Pergamum','editor']
def dismissal(rows):
    return [r for r in rows if r[0].startswith('meVE.Apolytikion')]
def common(form, entries):
    res='he.ga_en_US_dedes'
    prefix='heGA.'+form+'.'
    def part(key):
        return resolve(res,prefix+key)[0]
    for entry in entries.split():
        day,_,name=entry.partition(':')
        rows=days[day][1]
        assert not dismissal(rows) and not any(r[0]=='meVE.Common' for r in rows),day
        if name:
            insert=name.replace('_',' ')
            if form=='KanonaPisteos':insert='O Father and Hierarch St. '+insert
            insert+='.' if form=='KaiTroponMetochos' else ','
            text=' '.join([part('text1'),insert,part('text2')])
        else:
            text=part('text')
        rows.insert(0,['meVE.Common',mode(res,prefix+'mode'),text,'dedes'])

common('TouProfitouSou','5-1:Jeremiah 8-20:Samuel 10-17:Hosea 10-19:Joel 11-19:Obadiah 12-1:Nahum 12-2:Habakkuk 12-3:Zephaniah 12-16:Haggai')
common('ApostoleAgie','2-15:Onesimus 2-19:Archippus 4-30:James 5-10:Simon 5-26:Carpus 6-19:Jude 7-14:Aquila 8-9:Matthias 8-21:Thaddeus 10-1:Ananias 10-6:Thomas 10-9:James 10-11:Philip 10-18:and_Evangelist_Luke 11-14:Philip 11-16:and_Evangelist_Matthew')
common('ApostoloiAgioi','4-8 4-14 6-11 7-28 7-30 8-25 10-31 11-10')
common('EnSoiMiterAkrivos','1-24:Xenia 4-1:Mary 4-24:Elizabeth 7-19:Macrina 9-11:Theodora 9-25:Euphrosyne 10-8:Pelagia')
common('IAmnasSou','1-12 3-1 3-27 5-4 5-5 5-13 5-29 6-13 6-23 7-24 10-5 10-29')
common('KanonaPisteos','2-12:Meletios 2-18:Leo 2-20:Leo 2-25:Tarasius 2-26:Porphyrios 3-8:Theophylact 3-11:Sophronius 3-13:Nikephoros 3-18:Cyril 3-21:James 4-6:Eutychios 4-12:Basil 4-13:Martin 5-23:Michael 6-2:Nikephoros 6-4:Metrophanes 6-9:Cyril 6-16:Tychon 7-4:Andrew 8-8:Emelian 9-18:Eumenius 10-4:Hierotheos 10-22:Abercius 12-6:Nicholas 12-7:Ambrose')
common('KaiTroponMetochos','1-29:Ignatius 2-11:Blaise 2-23:Polycarp 3-22:Basil 3-31:Hypatios 4-11:Antipas 4-17:Symeon 4-19:Pafnoutios 4-21:Januarius 4-26:Basileus 5-19:Patrick 5-27:Helladius 5-28:Eutychius 6-5:Dorotheus 6-7:Theodotus 6-22:Eusebius 7-9:Pancratius 7-16:Athenogenes 7-23:Phocas 8-17:Myron 8-24:Eutyches 9-4:Babylas 9-22:Phocas 9-30:Gregory 10-2:Cyprian 10-3:Dionysius 10-15:Lucian 10-30:Zenobius')
common('OTheosTonPateronImon','7-21 11-23 11-24')
common('EnSoiPaterAkrivos','1-19:Makarios 1-28:Ephrem 2-14:Auxentius 2-21:Timothy 2-27:Procopius 2-28:Basil 2-29:Cassian 3-4:Gerasimos 3-12:Theophanis 3-14:Benedict 3-23:Nikon 3-28:Hilary 3-30:John 4-2:Titus 4-3:Nikitas 4-4:George 4-18:John 4-20:Theodore 4-22:Theodore 5-16:Theodore 5-30:Isaakios 6-6:Hilarion 6-12:Onoufrios 6-26:David 7-6:Sisoi 8-13:Maximus 8-27:Pimen 8-28:Moses 9-28:Chariton 9-29:Kyriakos 10-21:Hilarion 11-4:Joannicius 12-5:Savas 12-8:Patapius')
common('OiMartyresSouKyrie','1-14 2-16 2-22 3-3 3-6 3-7 3-10 3-15 3-19 3-20 3-29 4-5 4-10 4-16 4-28 5-18 6-10 6-17 7-10 7-12 8-18 8-19 9-10 9-19 9-27 10-7 10-10 10-12 10-13 10-14 10-24 10-25 10-28 11-3 11-5 11-11 11-18 11-29 12-10 12-13 12-14 12-18')
common('OMartysSouKyrie','2-9 3-2 3-5 3-16 4-7 4-9 4-15 5-14 5-20 5-22 5-31 6-1 6-3 6-18 6-21 7-3 7-8 7-18 7-29 8-10 8-11 8-22 9-15 10-16 11-27 12-19')
for d,source in {'1-14':'1-6','2-9':'2-2','8-13':'8-6','8-23':'8-15','9-12':'9-8','9-21':'9-14','12-31':'12-25','3-26':'11-8','6-28':'1-31'}.items():
    target=days[d][1]
    for kind in ['meVE.Apolytikion','meMA.Kontakion']:
        if any(r[0].startswith(kind) for r in target):continue
        target.extend([kind+'Shared',*r[1:]] for r in days[source][1] if r[0].startswith(kind))
common('TaisTonDakryonSou','1-11:Theodosius')
common('YpomonisStylos','5-24:Symeon 12-11:Daniel')

def clean(rows):
    seen=set()
    for key,tone,text,author in rows:
        if '.MM.' in key or '.acrostic' in key or '[missing]' in text or len(text)<6:continue
        if re.search(r'\d[ab]$',key) and any(x[0]==key[:-1] for x in rows):continue
        if text in ("For media only.","the Teachers") or (text.startswith("with the ") and len(text)<38):continue
        if text in seen:continue
        seen.add(text)
        yield [key,tone,text,author]

def emit():
    for d,(title,items) in days.items():
        items[:]=list(clean(items))
        assert title and items and (dismissal(items) or any(r[0]=='meVE.Common' for r in items)),d
    for m in range(1,13):
        month={k:v for k,v in days.items() if k.startswith(str(m)+'-')}
        data='// AGES Initiatives • CC BY-NC-SA 4.0 • See MENAION.md\nObject.assign(MENAION, {\n'
        data+=',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in month.items())+'\n});\n'
        for path in ['pwa','app/src/main/assets']:
            Path(path,'menaion').mkdir(exist_ok=True)
            Path(path,'menaion',f'{m:02}.js').write_text(data,encoding='utf8')
    print(len(days),'dates,',sum(len(rows) for title,rows in days.values()),'distinct daily entries')
if __name__=='__main__':emit()
