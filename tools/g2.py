import json,re,pyarrow.parquet as pq,collections,os
from huggingface_hub import HfFileSystem
from concurrent.futures import ThreadPoolExecutor
fs=HfFileSystem(); want={int(l.split('|')[0]) for l in open('pick.txt')}
loc=collections.defaultdict(list)
for f,g,i,m in json.load(open('data/gmeta.json')):
    t=json.loads(m)['text_id']
    if t in want: loc[(f,g)].append((i,t))
os.makedirs('data/g',exist_ok=True)
def job(k):
    f,g=k
    with fs.open(f,'rb',block_size=2**23) as h:
        c=pq.ParquetFile(h).read_row_group(g,columns=['TEXT'])['TEXT']
        for i,t in loc[k]: open(f'data/g/{t}.txt','w').write(c[i].as_py())
with ThreadPoolExecutor(6) as ex: list(ex.map(job,loc))
print(len(os.listdir('data/g')),want-{int(x[:-4]) for x in os.listdir('data/g')})
