import re,json,sys
start={}
try: exec(open('starts.py').read())
except FileNotFoundError: pass
_H=re.compile(r"^(?:(?:The )?(?:CHAPTER|Chapter|CHAP\.?|Chap\.|BOOK|Book|PART|Part|LECTURE|Lecture|LETTER|Letter|SECTION|Section|DISCOURSE|Discourse|A Discourse)\s+(?:the\s+)?(?:[IVXLCivxlc]+|\d+|One|Two|Three|Four|Five|First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH)\b.{0,70}|(?:THE )?(?:FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH|ELEVENTH|TWELFTH) (?:BOOK|PART|ESSAY|LECTURE|DISCOURSE|SECTION)\b.{0,50}|(?:PREFACE|INTRODUCTION|CONCLUSION|APPENDIX|EPILOGUE|PROLOGUE|FOREWORD|INTRODUCTORY|DEDICATION|Preface|Introduction|Conclusion|Appendix|The Forethought|The Afterthought|Foreword)\b.{0,40}|[IVXLC]{1,7}\.?|[IVXLC]{1,7}\.(?:[ —-]+[A-Z“].{0,70}))$")
class HM:
    @staticmethod
    def match(s): return bool(_H.match(s)) and not s.endswith((',',';','-')) and not re.search(r'[a-z]\. [A-Z]| (is|was|are|then|were|have|must)\b',s)
def small(s): return len(s)<76 and s.upper()==s and re.search('[A-Z]{3}',s)
SW=set('a an and the of in on to for by with at from or as its is'.split())
def tcase(x):
    x=re.sub(r'\.(?=[A-Z]{2})','. ',x.replace('.—','. ').replace('—',' — ')); x=re.sub(r'^\d+(?=[A-Z])','',x)
    if re.search('[a-zA-Z]{4,}[.,]? ?\\d{1,3}$',x) and not re.search(r'(?i)(chap|book|part|section|letter|chapter)\.? \d+$',x): x=re.sub(r'[.,]? ?\d{1,3}$','',x)
    if sum(c.isupper() for c in x)<=.6*sum(c.isalpha() for c in x): return x
    o=[]
    for k,w in enumerate(x.split()):
        c=w.strip('.,;:—()')
        if re.fullmatch(r'[IVXLC]+',c) and c not in('CIVIL','MIX','DID','CIVIC'): o.append(w)
        elif w.lower() in SW and k and not o[-1].endswith(('.',':')): o.append(w.lower())
        else: o.append(re.sub(r"[A-Za-zÀ-ÿ]+",lambda m:m[0].capitalize(),re.sub(r"[’']([A-Z]+)",lambda m:'’'+m[1].lower(),w),count=1) if '-' not in w else '-'.join(p.capitalize() for p in w.split('-')))
    return ' '.join(o)
def blocks(t,nar=False):
    t=t.replace('\r','').replace('\xa0',' ').replace('\ufeff','')
    t=re.sub(r'\[(?:Illustration|Pg|Page|Footnote|Plate|Fig)[^\]]{0,400}\]','',t,flags=re.I)
    t=re.sub(r'\[\d+\]|\[[ivxlc]+\]|\{\d+\}|\[Pg \d+\]','',t); t=re.sub(r'\b_([^_\n]+)_\b',r'\1',t)
    t=re.sub(r'\s?[\[(]p\. ?[\divxlc]+[\])]','',t); t=re.sub(r'(?m)^\s*\d{1,3}(?=[A-Z“"][a-z])','',t)
    L=[];gap=0
    for l in t.split('\n'):
        s=re.sub(r'\s+',' ',l).strip()
        if not s: gap+=1; continue
        if re.fullmatch(r'\d{1,4}|[ivxlc]{2,6}|see caption|\*[ *]*|[-_—=]{3,}',s): 
            gap+=0; continue
        L.append((gap,s)); gap=0
    c={}
    for a,b in zip(L,L[1:]):
        if len(a[1])>(30 if nar else 48) and len(a[1])<130 and re.match('[a-z]',b[1]) : c[b[0]]=c.get(b[0],0)+1
    g=max(c,key=c.get) if c and sum(c.values())>60 else None
    out=[]
    for gp,s in L:
        p=out[-1] if out else None
        join=False
        if p is not None and g is not None:
            hs=len(p)<70 and (p.upper()==p and re.search('[A-Z]{3}',p) or HM.match(p))
            if gp==g and not hs and not(HM.match(s) and s.upper()==s) and last>(22 if nar else 36): join=True
        # sentence plainly continues
        if p is not None and not join and re.match(r'[a-z]',s) and not re.search(r'[.!?:”"]$',p) and len(p)>40: join=True
        if join:
            out[-1]= p[:-1]+s if p.endswith('-') and re.match('[a-z]',s) and not p.endswith('--') else p+' '+s
        else: out.append(s)
        last=len(s)
    return out
def fix(s):
    s=re.sub(r'\s*--+\s*','—',s); s=re.sub(r"(^|[\s(\[—“])'",r'\1‘',s); s=s.replace("'",'’')
    s=re.sub(r'(^|[\s(\[—‘])"',r'\1“',s); s=s.replace('"','”'); s=re.sub(r'\.\s?\.\s?\.',"…",s)
    return re.sub(r' +([,;.!?])',r'\1',s)
books=[]
bad=re.compile(r'(?i)copyright|transcri|encoding|typographical|printed|etext|gutenberg|character set')
for l in open('pick.txt'):
    pid,title,last_,author,year,cat=l.strip().split('|'); pid=int(pid)
    B=blocks(open(f'data/g/{pid}.txt').read(),pid in narrow)
    st=start.get(pid)
    if st:
        pat,n=st[0],st[1]
        h=[i for i,b in enumerate(B) if re.match(pat,b)]
        if len(h)<n: print('!!',pid,title,pat,len(h)); i0=0
        else: i0=h[n-1]
    else:
        i0=next(i for i,b in enumerate(B) if len(b)>250 and not bad.search(b) and b.count('—')<6)
        k=i0
        while k>0 and i0-k<4 and len(B[k-1])<76 and (HM.match(B[k-1]) or small(B[k-1])): k-=1
        i0=k
    while i0 and re.match('[a-z]',B[i0]): B[i0-1]+=' '+B.pop(i0); i0-=1
    n=len(B); end=n
    for i in range(i0+int((n-i0)*.6),n):
        if re.match(r"(?i)^(INDEX|INDEX\..{0,30}|FOOTNOTES?:?|TRANSCRIBER.S NOTES?.*|NOTES|ENDNOTES|GENERAL INDEX|End of (the )?Project.*|ADVERTISEMENTS?|Footnotes to.*)\.?$",B[i]): end=i;break
    seq=[('#',st[2])] if st and len(st)>2 else []
    for b in B[i0:end]:
        if re.match(r'(?i)^(by|see page image|contents|contents\.?|illustrations?|(fig|plate)[s.]* ?[ivxl\d]+.{0,60}|footnotes?:?|original|enlarge|page|\(?see p.{0,30}|butterfly|image unav.*|.?\d+.?)$',b) or not re.search('[A-Za-z]',b): continue
        if pid==14264 and re.fullmatch('[IVXLC]+',b): continue
        if len(b)<76 and (HM.match(b) or b.rstrip('.') in extra.get(pid,())): seq.append(('#',tcase(fix(b.rstrip('.')))))
        elif small(b): seq.append(('##',tcase(fix(b.rstrip('.')))))
        else: seq.append(('',fix(b)))
    # runs of headings: a long run is a table of contents
    out=[];i=0
    while i<len(seq):
        if not seq[i][0]: out.append(seq[i][1]); i+=1; continue
        j=i
        while j<len(seq) and seq[j][0]: j+=1
        run=seq[i:j]
        if len(run)>4: run=run[-2:]
        maj=[k for k,(h,_) in enumerate(run) if h=='#']
        if maj:
            run=run[maj[0]:]; t=run[0][1]
            for _,x in run[1:3]: t+=('. ' if not t.endswith(('.',':','?')) else ' ')+x
            out.append('# '+t)
        else: out.append('## '+'. '.join(x for _,x in run[:2]))
        i=j
    if sum(b.startswith('# ') for b in out)<3: out=['# '+b[3:] if b.startswith('## ') else b for b in out]
    if pid in promote: out=['# '+b[3:] if b.startswith('## ') else b for b in out]
    txt='\n'.join(out)
    books.append(dict(id='g%d'%pid,pid=pid,title=title,last=last_,author=author,year=int(year),cat=cat,n=len(txt),text=txt))
json.dump(books,open('site/src/books.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(books),sum(b['n'] for b in books))
    for b in books:
        r=b['text'].split('\n'); h=[x[2:32] for x in r if x.startswith('# ')]
        av=sum(map(len,r))/len(r)
        print(f"{b['pid']} {b['title']} n={b['n']} avg={av:.0f} h={len(h)} {h[:5]}\n    "+' ¦ '.join(x[:46] for x in r[:9]))
