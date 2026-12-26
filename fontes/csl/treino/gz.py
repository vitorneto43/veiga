import sys,json,numpy as np
from multiprocessing import Pool
from aug import *; from feat import feat
def ft(x): return feat(x).astype('f2')
def var2(a): # variações das gravações de pessoas reais
    x,s=a; rg=np.random.default_rng(s); T=len(x); v=np.exp(rg.uniform(-.35,.35)); n=int(np.clip(T*v*1.4,12,90)); t=np.clip(np.linspace(rg.uniform(-1,3),T-1-rg.uniform(-1,3),n),0,T-1.001); j=t.astype(int); w=(t-j)[:,None,None]; z=x[j]*(1-w)+x[j+1]*w; z=np.where(np.isnan(z),np.where(w<.5,x[j],x[j+1]),z); A=np.eye(2)+rg.normal(0,.05,(2,2)); z=(z-.5)@A.T+.5
    for b in (40,61): c=z[:,b:b+1].copy(); z[:,b:b+21]=(z[:,b:b+21]-c)*rg.uniform(.88,1.14)+c+rg.normal(0,.006,2)
    return (z+rg.normal(0,.0012,z.shape)).astype('f4')
if __name__=='__main__':
    md,nv,sai=sys.argv[1],int(sys.argv[2]),sys.argv[3]
    with Pool(2) as p:
        F=[];Em=[]
        if md=='av':
            ids=json.load(open('ids.json'))
            for c in range(0,len(ids),100):
                cl=[x for l in p.map(faz,[(i,nv,7) for i in ids[c:c+100]],chunksize=8) for x in l]; Em.append(assina(cl,'tz').astype('f2')); F.append(np.stack(p.map(ft,cl,chunksize=64)))
        elif md=='mi':
            X=np.fromfile('mi.f32','f4').reshape(800,30,119,2); cl=p.map(var2,[(X[i],i*1000+k) for i in range(800) for k in range(nv)],chunksize=64); Em.append(assina(cl,'tz').astype('f2')); F.append(np.stack(p.map(ft,cl,chunksize=64)))
    np.concatenate([np.concatenate(F),np.concatenate(Em)],1).tofile(sai)
