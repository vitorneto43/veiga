import numpy as np,json,sys
z=np.load(sys.argv[1]); d=json.load(open('dia.json')); ids=json.load(open('ids.json')); import lda_dados as D
C=z['c'].T/np.linalg.norm(z['c'],axis=0)[:,None]; mi={int(c) for c in D.v20}
nome={ids.index(int(i)):w for i,w in d.items()}; cols=sorted(nome); resto=[k for k in range(len(ids)) if k not in nome]
PT={'POR_FAVOR':'por favor','BOM_DIA':'bom dia','BOA_NOITE':'boa noite','DE_NADA':'de nada','BRASIL':'Brasil','AMÉRICA':'América','DEUS':'Deus','JESUS':'Jesus','LIBRAS':'Libras','LICENÇA':'com licença'}
pt=[PT.get(nome[k],nome[k].lower()) for k in cols]; falta=[k for k in mi if k not in nome]; assert not falta,falta
def q8(a): e=np.abs(a).max(0)/127+1e-9; return np.round(a/e).astype('i1'),e.astype('f4')
A=(z['a']/z['esc'][:,None]).astype('f4'); lin=np.abs(A).max(1)/127+1e-12; A8=np.round(A/lin[:,None]).astype('i1'); B8,be=q8(z['b']); T=np.concatenate([C[cols],C[resto]]); T8=np.round(T*127*2).clip(-127,127).astype('i1')
h=json.dumps(dict(D=2400,H=768,Z=256,sinais=pt,real=[int(k in mi) for k in cols],outros=len(resto)),ensure_ascii=False).encode(); h+=b' '*((-len(h)-4)%4)
b=np.uint32(len(h)).tobytes()+h+lin.astype('f4').tobytes()+z['a0'].astype('f4').tobytes()+be.tobytes()+z['b0'].astype('f4').tobytes()+A8.tobytes()+B8.tobytes()+T8.tobytes(); open(sys.argv[2],'wb').write(b); print(len(b),len(cols),sum(k in mi for k in cols),len(resto))
