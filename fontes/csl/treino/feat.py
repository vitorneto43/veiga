# de T x 119 x 2 (y para baixo, proporção certa) para 16 passos x 126 números
import numpy as np,warnings; warnings.filterwarnings('ignore')
K=16; OS2=np.array([[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20]]); PT=[4,8,12,16,20]
def feat(L,K=K):
    L=np.asarray(L,'f8').reshape(-1,119,2); T=len(L); boca=np.nanmean(L[:,:40],1); ol=np.nanmean(L[:,86:118],1); c=(boca+ol)/2; s=np.hypot(*(ol-boca).T); s=np.nanmedian(s); s=s if s>1e-4 else .06; c0=np.nanmedian(c,0); c0=np.where(np.isfinite(c0),c0,.5); c=np.where(np.isfinite(c),c,c0)
    t=np.linspace(0,T-1,K); j=np.minimum(t.astype(int),max(T-2,0)); w=(t-j)[:,None,None]; o=[]
    for b in (40,61):
        H=L[:,b:b+21]; ok=np.isfinite(H[:,0,0]); 
        if not ok.any(): o.append(np.zeros((K,63))); continue
        i=np.arange(T); g=np.where(ok)[0]; near=g[np.abs(i[:,None]-g[None]).argmin(1)]; falta=np.abs(near-i)>5; H=H[near]; 
        # buraco curto: interpola
        a=np.maximum.accumulate(np.where(ok,i,-1)); d=np.minimum.accumulate(np.where(ok,i,T+9)[::-1])[::-1]; m=(~ok)&(a>=0)&(d<T)&(d-a<=10); 
        if m.any(): q=((i-a)/np.maximum(1,d-a))[:,None,None]; H=np.where(m[:,None,None],L[np.clip(a,0,T-1),b:b+21]*(1-q)+L[np.clip(d,0,T-1),b:b+21]*q,H); falta&=~m
        e=(H-c[:,None])/s; B=H[:,OS2[:,1]]-H[:,OS2[:,0]]; tam=np.linalg.norm(H-H[:,:1],axis=-1).max(1)[:,None,None]+1e-6; B=B/(np.linalg.norm(B,axis=-1,keepdims=True)+.12*tam); pts=(H[:,PT]-H[:,:1])/tam
        x=np.concatenate([B.reshape(T,-1),pts.reshape(T,-1),e[:,PT].reshape(T,-1)*.25,((e[:,0]+e[:,9])/2)*.25,np.ones((T,1))],1); x[falta]=0
        o.append((x[j]*(1-w[:,0])+x[np.minimum(j+1,T-1)]*w[:,0]))
    return np.concatenate(o,1).astype('f4').ravel()
