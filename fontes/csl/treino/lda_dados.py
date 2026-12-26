import numpy as np,json
ids=json.load(open('ids.json')); av=json.load(open('av.json')); nm=[av['nomes'][i] for i in ids]; pos={n:k for k,l in enumerate(nm) for n in l}; nc=len(ids)
mi=json.load(open('mi.json')); ym=np.array(mi['y']); qm=np.array(mi['quem']); cm=np.array([pos[{'America':'AMÉRICA'}.get(p,p.upper())] for p in ym]); dj=np.fromfile('ja.d',int); ry=json.load(open('re.json'))['y']; T={'ajudar':'AJUDAR','cumprimento':'CUMPRIMENTAR','desculpa':'DESCULPA','nao':'NÃO','nome':'NOME','obrigado':'OBRIGADO','oi':'OI','por_favor':'POR_FAVOR','sim':'SIM'}; cr=np.array([pos[T[n.rsplit('_',1)[0]]] for n in ry]); v20=sorted(set(cm))
def mede(P,Q,J,V=(300,1213)):
    s=Q@P.T; pr=np.array(v20)[s[:,v20].argmax(1)]; print('20:',round((pr==cm).mean(),3),{mi['y'][list(cm).index(c)]:round(float((pr[cm==c]==c).mean()),2) for c in v20})
    for v in V:
        cols=sorted(set(range(min(v,1200)))|set(v20)|set(cr)); sc=s[:,cols]; al=sc[np.arange(len(cm)),[cols.index(c) for c in cm]]; r=(sc>al[:,None]).sum(1); z=J@P[cols].T; rr=[]
        for k in range(len(cr)): b=z[dj==k].max(0); rr.append(int((b>b[cols.index(cr[k])]).sum()))
        rr=np.array(rr); print('V',len(cols),'gravações t1/3/10',[round((r<k).mean(),2) for k in(1,3,10)],'videos',[round((rr<k).mean(),2) for k in(1,3,10)])
    print({n:int(x) for n,x in zip(ry,rr)})
