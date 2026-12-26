import numpy as np,json,sys,lda_dados as d
dia=[d.ids.index(int(i)) for i in json.load(open('dia.json'))]; print('dia',len(dia))
def go(arq,fora=None):
    z=np.load(arq); P={k:z[k] for k in z.files}; F=lambda f:np.fromfile(f,'f4').reshape(-1,2400)/P['esc']; A=lambda x:(lambda v:v/np.linalg.norm(v,axis=1,keepdims=True))(np.maximum(0,x@P['a']+P['a0'])@P['b']+P['b0']); C=P['c'].T/np.linalg.norm(P['c'],axis=0)[:,None]; Q=A(F('mi.z')); J=A(F('ja.z')); m=np.isin(d.qm,fora) if fora else np.ones(800,bool); s=Q@C.T
    pr=np.array(d.v20)[s[m][:,d.v20].argmax(1)]; print(arq,'20:',round((pr==d.cm[m]).mean(),3))
    for nome,cols in (('dia',sorted(set(dia)|set(d.v20)|set(d.cr))),('todos',list(range(d.nc)))):
        sc=s[m][:,cols]; al=sc[np.arange(m.sum()),[cols.index(c) for c in d.cm[m]]]; r=(sc>al[:,None]).sum(1); zz=J@C[cols].T; rr=[]
        for k in range(len(d.cr)): b=zz[d.dj==k].max(0); rr.append(int((b>b[cols.index(d.cr[k])]).sum()))
        rr=np.array(rr); print(' ',nome,len(cols),'gravações t1/3/6',[round((r<k).mean(),2) for k in(1,3,6)],'videos',[round((rr<k).mean(),2) for k in(1,3,6)]); 
        if nome=='dia': print({n:int(x) for n,x in zip(d.ry,rr)})
if __name__=='__main__': go(sys.argv[1],sys.argv[2].split(',') if len(sys.argv)>2 else None)
