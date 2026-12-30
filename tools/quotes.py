import json,re
Q={20239:'commodity|durability, convenience',35898:'when we build, let us think',30325:'innocence of the eye|sight is a more important thing',3773:'nothing in your houses',3053:'useful work',31596:'beauty, while at the same time',25290:'Alpha and Omega',47967:'the architectural basis|useful and beautiful',39749:'beauty has a commercial|knowledge is power|Ornament',40367:'Rooms may be decorated',26054:'hue, value|musical',50572:'acts of light|deeds of light',26672:'sound methods',14264:'dither|Rhythm',20590:'letter',2398:'hard, gem-?like|gemlike flame',25326:'Giotto',46915:'painting is|shadow',2176:'genius',54154:'imaginative life',24650:'Art happens|Nature is|Nature contains',59799:'Beauty is everywhere|is beautiful',51459:'line of grace|waving',769:'Teaism is a cult',19164:'art of any country|great nation',46330:'beauty of art',2680:'Begin the morning|Remember how long|thoughts',1600:'Love is|Eros',1656:'unexamined',1974:'Tragedy, then',45109:'not by things|disturbed not|Men are disturbed',216:'trodden',24055:'learn',59:'Good sense is',3800:'free man thinks',1998:'rope stretched',4363:'monsters',51356:'aesthetic phenomenon|æsthetic phenomenon',205:'live deliberately',29433:'transparent eye',34901:'only one person|one less one|one person were of the contrary',26842:'Beauty is pleasure|pleasure objectified',9662:'Be a philosopher|wise man',14328:'nothing is miserable|Fortune',4352:'mechanical encrusted|anesthesia|anaesthesia',1232:'feared than loved|loved than feared',2130:'gold',50922:'Perpetual peace|perpetual peace',44024:'know the enemy|knows the enemy|knowing the enemy|deception|deceit',7524:'solitude',35461:'race between|space and time|Homo',408:'problem of the twentieth',1091:'history of what man|Biography of [Gg]reat',2131:'gift of the river'}
b=json.load(open('site/src/books.json'))
for x in b:
    t=[p for p in x['text'].split('\n') if not p.startswith('#')]; best=''
    for alt in Q[x['pid']].split('|'):
        for p in t:
            if not re.search(alt,p): continue
            for s in re.split(r'(?<=[.!?”])\s+(?=[A-Z“‘])',p):
                if re.search(alt,s) and 45<len(s)<230 and re.match(r'[“‘A-Z0-9]',s) and s[-1] in '.!?”’': best=s;break
            if best: break
        if best: break
    if x['pid'] in (47967,26054,14264,20590,25326,46915,2176,46330,24055,2130,14328): best=''
    x['line']=best; print(x['pid'],x['title'],'|',best)
json.dump(b,open('site/src/books.json','w'),ensure_ascii=False)
