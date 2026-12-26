import json,unicodedata as U
av=json.load(open('av.json')); sa=lambda t:''.join(c for c in U.normalize('NFD',t.lower()) if not U.combining(c)); fr={w.strip():i for i,w in reversed(list(enumerate(open('/home/claude/veiga/fontes/autonomia/tela/palavras.txt',encoding='utf8'))))}
r=[]
for i,l in enumerate(av['nomes']):
    b=[(fr[n.lower()],n) for n in l if n.lower() in fr and len(n)>1]
    if b: r.append((min(b)[0],min(b)[1],i))
r.sort(); json.dump(r,open('vocab.json','w'),ensure_ascii=False)
if __name__=='__main__': print(len(r)); print(' '.join(x[1] for x in r[:700]))
