# Gera frases.json (o que o programa usa) e conta as frases diferentes, uma por uma.
import json, re, sys, itertools, unicodedata
from modelos import *
BAD = [re.compile(r) for r in RUIM]
ruim = lambda f: any(r.search(f) for r in BAD)
def partes(m):
    fim = m[-1]; m = m[:-1]; r = []
    for p in re.split(r'(<\w+>)', m):
        if not p: continue
        r.append(p if p[0] == '<' else p)
    return r, fim
def junta(ps): return re.sub(r'\s+', ' ', ''.join(ps)).strip()
def frase(ps, fim):
    s = re.sub(r'(?<!,) por favor$', ', por favor', junta(ps).replace(' ,', ',').replace(',,', ',')); return s[0].upper() + s[1:] + fim
if __name__ == '__main__':
    usadas = set(re.findall(r'<(\w+)>', ' '.join(m for _, m in MODELOS))); falta = usadas - set(LISTAS); assert not falta, falta
    for k, l in LISTAS.items(): assert len(l) == len(set(l)), (k, [x for x in l if l.count(x) > 1][:5])
    json.dump(dict(l={k: LISTAS[k] for k in sorted(usadas)}, m=MODELOS, p=list(dict.fromkeys(PRONTAS)), r=RUIM), open('../tela/frases.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if 'conta' in sys.argv:
        import hashlib; vistas = set(PRONTAS); n = len(vistas)
        for w, m in MODELOS:
            ps, fim = partes(m); a = len(vistas)
            for c in itertools.product(*[LISTAS[p[1:-1]] if p[0] == '<' else [p] for p in ps]): 
                f = frase(c, fim)
                if not ruim(f[:-1]): vistas.add(f)
            print(f'{len(vistas) - a:>8}  {m}')
        print('TOTAL', len(vistas)); json.dump(len(vistas), open('../tela/total.json', 'w'))
        import random; random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 1); v = list(vistas); print('\n'.join(random.sample(v, 60)))
