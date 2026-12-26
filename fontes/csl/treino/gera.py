from fk import *
from multiprocessing import Pool
FACE=[(0,1.614,.156)]
def proj(P,cam=(0,1.40,1.9)):
    c=np.array(cam); z=c[2]-P[...,2]; return np.stack([.5+(P[...,0]-c[0])/z*1.5,.5-(P[...,1]-c[1])/z*1.5],-1)
B5=np.array([[-0.0066,0.00082],[0.05849,-0.0509],[-0.06492,-0.04145],[0.05329,0.04541],[-0.04027,0.04612]])
def quadros(k,mg=.2,cam=(0,1.40,1.9)):
    r,fps,a,b=le(*k); L,R,f,o=pontos(r); T=len(r); p2=lambda x:proj(x,cam); L,R,f,o=map(p2,(L,R,f,o))
    out=np.full((T,119,2),np.nan); m=f.mean(1,keepdims=True); q=f-m; n=(B5**2).sum(); u=(q*B5).sum((1,2))/n; v=(B5[:,0]*q[...,1]-B5[:,1]*q[...,0]).sum(1)/n
    x=u[:,None]*MOLDE[:,0]-v[:,None]*MOLDE[:,1]+m[:,:,0]; y=v[:,None]*MOLDE[:,0]+u[:,None]*MOLDE[:,1]+m[:,:,1]; F=np.stack([x,y],-1); out[:,:40]=F[:,:40]; out[:,82:]=F[:,40:]
    omb=np.hypot(*(o[:,0]-o[:,1]).T); alt=0
    for s,(M,l) in enumerate(((L,0),(R,1))):
        base=o[:,l,1]+omb*1.45; ok=np.minimum(M[:,0,1],M[:,12,1])<base+.1*omb; out[ok,40+21*s:61+21*s]=M[ok]
    i0,i1=max(0,(a-mg)*fps),min(T-1,(b+mg)*fps); t=np.arange(i0,i1+1e-6,fps/30); j=np.minimum(t.astype(int),T-2); w=(t-j)[:,None,None]; A,Bb=out[j],out[j+1]; z=A*(1-w)+Bb*w; return np.where(np.isnan(z),np.where(w<.5,A,Bb),z).astype('f4')
def um(k):
    try: return quadros(k)
    except Exception as e: return None
if __name__=='__main__':
    uni={}; 
    for n,k in S['signs'].items(): uni.setdefault(tuple(k),[]).append(n)
    K=list(uni); 
    with Pool(2) as p: r=p.map(um,K,chunksize=100)
    ok=[i for i,x in enumerate(r) if x is not None and len(x)>5 and np.isfinite(x[:,40:82]).any()]
    np.concatenate([r[i] for i in ok]).astype('f4').tofile('av.f32'); json.dump(dict(n=[len(r[i]) for i in ok],nomes=[uni[K[i]] for i in ok]),open('av.json','w')); print(len(K),len(ok),sum(len(r[i]) for i in ok)/30/len(ok))
