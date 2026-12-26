# variações de cada sinal do avatar -> assinaturas da rede. uso: aug.py arquivo_ids.json n_var saida.f4 semente
import sys,json,subprocess,os,numpy as np
from multiprocessing import Pool
from fk import *
from gera import B5
uni={}
for n,k in S['signs'].items(): uni.setdefault(tuple(k),[]).append(n)
NK={n:k for k,l in uni.items() for n in l}; av=json.load(open('av.json'))
def rotm(y,p,r):
    cy,sy,cp,sp,cr,sr=np.cos(y),np.sin(y),np.cos(p),np.sin(p),np.cos(r),np.sin(r); return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])
def suave(rg,T,s,n=1): # deriva lenta
    k=rg.normal(0,s,(4,n)); t=np.linspace(0,3,T); j=np.minimum(t.astype(int),2); w=(t-j)[:,None]; w=w*w*(3-2*w); return k[j]*(1-w)+k[j+1]*w
def gente(L,R,f,o): # proporções de pessoa: rosto menor, um pouco mais alto, ombros mais largos
    c=f.mean(1,keepdims=True); c=c-[0,.0004,0]; n=c+[0,.0165,0]; e=(f-c)*np.array([[.75,.79,.85],[.67,.79,.85],[.67,.79,.85],[.78,.79,.85],[.78,.79,.85]])
    def mv(M): h=M[:,[0,9]].mean(1,keepdims=True); w=np.clip((h[...,1:2]-1.46)/.1,0,1); w=w*w*(3-2*w); d=(h-c)*[.79,.79,.88]+n-h; return M+d*w
    return mv(L),mv(R),n+e,(o-[0,1.454,0])*[1.19,1,1]+[0,1.454,0]
def var(base,rg,limpo=False):
    r,L,R,f,o,fps,a,b=base; T=len(L); L,R,f,o=gente(L,R,f,o)
    if limpo: vel=1; mi=mf=.15; mov=0
    else: vel=np.exp(rg.uniform(-.45,.4)); mi,mf=rg.uniform(-.05,.35,2)
    i0=np.clip((a-mi)*fps,0,T-6); i1=np.clip((b+mf)*fps,i0+5,T-1); n=int(np.clip((i1-i0)/fps*30/vel,9,110)); t=np.linspace(i0,i1,n)
    if not limpo: t=np.clip(t+suave(rg,n,.8)[:,0],0,T-1.001)
    t=np.minimum(t,T-1.001); j=t.astype(int); w=(t-j)[:,None,None]; g=lambda X:X[j]*(1-w)+X[j+1]*w; L,R,f,o=map(g,(L,R,f,o)); pe=np.array([0,1.45,0])
    if not limpo:
        e=rg.uniform(.85,1.2); el=rg.uniform(.9,1.2)
        for M in (L,R):
            c=M[:,:1].copy(); s=e; M-=c; M*=s; ax=rg.normal(0,.14,3); M[:]=M@rotm(*ax).T
            ds=np.ones((21,1)); 
            for q in range(5): ds[1+4*q:5+4*q]*=np.exp(rg.normal(0,.05))
            M*=ds; c=c+rg.normal(0,.022,3)+suave(rg,n,.012,3)[:,None]; c[...,0]*=el; c[...,2]*=rg.uniform(.7,1.2); M+=c
        f=(f-f.mean(1,keepdims=True))*rg.uniform(.9,1.12)+f.mean(1,keepdims=True)+rg.normal(0,.018,3)+suave(rg,n,.006,3)[:,None]; o=(o-pe)*[rg.uniform(.9,1.12),1,1]+pe
        G=rotm(rg.normal(0,.22),rg.normal(0,.13),rg.normal(0,.05)); L,R,f,o=[(X-pe)@G.T+pe for X in (L,R,f,o)]
        cam=np.array([rg.normal(0,.12),1.35+rg.normal(0,.2),rg.uniform(1.2,3.2)])
    else: cam=np.array([0,1.35,2.0])
    def pr(X): z=np.maximum(.15,cam[2]-X[...,2]); return np.stack([.5+(X[...,0]-cam[0])/z*1.5,.5-(X[...,1]-cam[1])/z*1.5],-1)
    L,R,f,o=map(pr,(L,R,f,o)); out=np.full((n,119,2),np.nan); m=f.mean(1,keepdims=True); q=f-m; nn=(B5**2).sum(); u=(q*B5).sum((1,2))/nn; v=(B5[:,0]*q[...,1]-B5[:,1]*q[...,0]).sum(1)/nn
    F=np.stack([u[:,None]*MOLDE[:,0]-v[:,None]*MOLDE[:,1]+m[:,:,0],v[:,None]*MOLDE[:,0]+u[:,None]*MOLDE[:,1]+m[:,:,1]],-1); out[:,:40]=F[:,:40]; out[:,82:]=F[:,40:]
    omb=np.hypot(*(o[:,0]-o[:,1]).T); tm=np.hypot(*(R[:,9]-R[:,0]).T).mean()
    for s,(M,l) in enumerate(((L,0),(R,1))):
        base=o[:,l,1]+omb*(1.45+(0 if limpo else rg.uniform(-.25,.5))); ok=np.minimum(M[:,0,1],M[:,12,1])<base
        if not limpo:
            M=M+suave(rg,n,.06*tm,42).reshape(n,21,2)+rg.normal(0,.025*tm,M.shape)
            if rg.random()<.25: k=rg.integers(0,n); ok[k:k+rg.integers(2,9)]=False
        out[ok,40+21*s:61+21*s]=M[ok]
    if not limpo and rg.random()<.3 : # poucas imagens por segundo
        p=rg.choice([2,3]); idx=np.arange(n)/p; k=idx.astype(int)*p; k2=np.minimum(k+p,(n-1)//p*p); w=((np.arange(n)-k)/p)[:,None,None]; A,B_=out[k],out[k2]; z=A*(1-w)+B_*w; out=np.where(np.isnan(z),np.where(w<.5,A,B_),z)
    return out.astype('f4')
def faz(a):
    i,nv,sem=a; r,fps,s,e=le(*NK[av['nomes'][i][0]]); L,R,f,o=pontos(r); base=(None,np.array(L),np.array(R),f,o,fps,s,e); rg=np.random.default_rng(sem*100003+i); return [var((None,L.copy(),R.copy(),f,o,fps,s,e),rg) for _ in range(nv)] if nv>0 else [var(base,rg,True)]
def assina(cl,tag):
    np.concatenate(cl).tofile(tag+'.f32'); np.array([len(x) for x in cl],'i4').tofile(tag+'.n'); subprocess.run(['./rede','p.f32','o.i32',tag+'.f32',tag+'.n',tag+'.r'],check=True); r=np.fromfile(tag+'.r','f4').reshape(-1,634)[:,250:].copy(); [os.remove(tag+x) for x in('.f32','.n','.r')]; return r
if __name__=='__main__':
    ids=json.load(open(sys.argv[1])); nv=int(sys.argv[2]); sem=int(sys.argv[4]); res=[]
    with Pool(2) as p:
        for c in range(0,len(ids),150):
            cl=[x for l in p.map(faz,[(i,nv,sem) for i in ids[c:c+150]],chunksize=8) for x in l]; res.append(assina(cl,f'tmp{sem}'))
            if c%600==0: print(c,flush=True)
    np.concatenate(res).astype('f4').tofile(sys.argv[3])
