import numpy as np,json,sys,time
ids=json.load(open('ids.json')); nc=len(ids); D=2400; X=np.fromfile('zav.f2','f2').reshape(-1,D); y=np.repeat(np.arange(nc),len(X)//nc); fora=sys.argv[3].split(',') if len(sys.argv)>3 else None
if fora:
    import lda_dados as dd; Z=np.fromfile('zmi.f2','f2').reshape(800,-1,D); ok=~np.isin(dd.qm,fora); rp=2; Zz=np.repeat(Z[ok].reshape(-1,D),rp,0); X=np.concatenate([X,Zz]); y=np.concatenate([y,np.repeat(np.repeat(dd.cm[ok],Z.shape[1]),rp)])
rg=np.random.default_rng(0); n=len(X); print(n)
esc=np.sqrt((X[::37].astype('f4')**2).mean(0))+.05; H=[D,768,256]; EP=int(sys.argv[1]); BS=512
he=lambda a,b:(rg.normal(0,1,(a,b))*np.sqrt(2/a)).astype('f4')
P=dict(a=he(D,768),a0=np.zeros(768,'f4'),b=he(768,256),b0=np.zeros(256,'f4'),c=(rg.normal(0,1,(256,nc))/16).astype('f4')); M={k:np.zeros_like(v) for k,v in P.items()}; V={k:np.zeros_like(v) for k,v in P.items()}; it=0; S=16.; tot=EP*(n//BS)
def ass(x,P=P): h=np.maximum(0,x@P['a']+P['a0']); z=h@P['b']+P['b0']; return z/np.linalg.norm(z,axis=1,keepdims=True)
if __name__=='__main__':
  t0=time.time()
  for ep in range(EP):
    q=rg.permutation(n); ls=ac=0
    for k in range(n//BS):
        j=np.sort(q[k*BS:k*BS+BS]); x=(X[j]/esc).astype('f4'); 
        # apaga passos e uma das mãos às vezes, e põe ruído
        m=rg.random((BS,D))>.15; x*=m; x+=rg.normal(0,.08,x.shape).astype('f4')
        h0=x@P['a']+P['a0']; g=h0>0; d=(rg.random(h0.shape)>.4)/.6; h=(h0*g*d).astype('f4'); z=h@P['b']+P['b0']; nz=np.linalg.norm(z,axis=1,keepdims=True); u=z/nz; W=P['c']; nw=np.linalg.norm(W,axis=0,keepdims=True); w=W/nw; co=u@w; l=S*co; l[np.arange(BS),y[j]]-=S*.15; l-=l.max(1,keepdims=True); p=np.exp(l); p/=p.sum(1,keepdims=True); ls-=np.log(p[np.arange(BS),y[j]]+1e-9).mean(); ac+=(p.argmax(1)==y[j]).mean()
        e=p; e[np.arange(BS),y[j]]-=1; e*=S/BS; gu=e@w.T; gw=u.T@e; gw=(gw-w*(w*gw).sum(0))/nw; gz=(gu-u*(u*gu).sum(1,keepdims=True))/nz; gh=(gz@P['b'].T)*g*d; G=dict(a=x.T@gh.astype('f4'),a0=gh.sum(0),b=h.T@gz,b0=gz.sum(0),c=gw); it+=1; lr=2e-3*min(1,it/200)*(.5+.5*np.cos(np.pi*it/tot))+1e-6
        for r in P: M[r]=.9*M[r]+.1*G[r]; V[r]=.99*V[r]+.01*G[r]**2; P[r]-=(lr*(M[r]/(1-.9**it)/(np.sqrt(V[r]/(1-.99**it))+1e-8)+ (1e-2*P[r] if r in'ab' else 0))).astype('f4')
    if ep%5==4 or ep==EP-1:
        k=n//BS; print(ep,round(ls/k,3),round(ac/k,3),round(time.time()-t0),flush=True); np.savez(sys.argv[2],esc=esc,**P)
