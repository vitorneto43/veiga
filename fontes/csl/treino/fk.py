import json,struct,zlib,numpy as np,sys
R='/tmp/lb/Gabrielfr5491_SignBridge/models/avatar-signs/'; S=json.load(open(R+'signs.json')); B=open(R+'signs.bin','rb').read(); Q=S['quant']; OS=S['bones']
d=open('/tmp/lb/th/avatars/brunette-t.glb','rb').read(); n=struct.unpack('<I',d[12:16])[0]; N=json.loads(d[20:20+n])['nodes']; pai={c:i for i,x in enumerate(N) for c in x.get('children',[])}; nome={x.get('name'):i for i,x in enumerate(N)}
def le(o,t):
    b=zlib.decompress(B[o:o+t]); q,fps,s,e,no=struct.unpack('<HBHHB',b[:8]); p=8; par=b[p:p+no]; p+=no; 
    k=[1 if x else q for x in par]; tot=sum(k)*4
    lo=np.frombuffer(b,np.uint8,tot,p).astype(int); hi=np.frombuffer(b,np.uint8,tot,p+tot).astype(int); p+=2*tot; z=lo|hi<<8; v=np.where(z&1,-(z+1)//2,z//2); o=0; r=np.zeros((q,no,4))
    for j,f in enumerate(k):
        for c in range(4):
            a=v[o:o+f].copy(); o+=f
            if f>1: a=np.concatenate([a[:1],a[0]+np.cumsum(np.cumsum(a[1:]))])
            r[:,j,c]=a
    r/=Q; r/=np.linalg.norm(r,axis=-1,keepdims=True)+1e-9; return r,fps,s/1000,e/1000
def rot(q,v): t=2*np.cross(q[...,:3],v); return v+q[...,3:]*t+np.cross(q[...,:3],t)
def mul(a,b): return np.concatenate([a[...,3:]*b[...,:3]+b[...,3:]*a[...,:3]+np.cross(a[...,:3],b[...,:3]),a[...,3:]*b[...,3:]-(a[...,:3]*b[...,:3]).sum(-1,keepdims=True)],-1)
BN={x:i for i,x in enumerate(OS)}
def cadeia(q):
    T=len(q); G={}
    def g(i):
        if i in G: return G[i]
        x=N[i]; t=np.array(x.get('translation',(0,0,0)),float); r=np.array(x.get('rotation',(0,0,0,1)),float); r=np.broadcast_to(r,(T,4)); k=x.get('name')
        if k in BN: r=q[:,BN[k]]
        if i in pai: a,b=g(pai[i]); G[i]=(a+rot(b,np.broadcast_to(t,(T,3))),mul(b,r))
        else: G[i]=(np.broadcast_to(t,(T,3)),r)
        return G[i]
    return g
MOLDE=np.array(json.load(open('/tmp/lb/w/molde.json')))  # 77 pontos, y para baixo
D=['Thumb','Index','Middle','Ring','Pinky']
def pontos(r):
    g=cadeia(r); J=lambda n:g(nome[n]); T=len(r); M={}
    for s in ('Left','Right'):
        p=[J(s+'Hand')[0]]
        for f in D:
            for k in (1,2,3): p.append(J(f'{s}Hand{f}{k}')[0])
            e=f'{s}Hand{f}4'; p.append(J(e)[0] if e in nome else p[-1]*1.85-p[-2]*.85)
        M[s]=np.stack(p,1)
    hp,hr=J('Head'); rest,rr=cadeia(np.array([[N[nome[b]].get('rotation',(0,0,0,1)) for b in OS]],float))(nome['Head']); inv=rr[0]*np.array([-1,-1,-1,1])
    F=lambda P:hp+rot(hr,np.broadcast_to(rot(inv,np.array(P)-rest[0]),(T,3)))
    # nariz, olhos e boca do avatar em repouso
    f=np.stack([F(P) for P in ((0,1.614,.156),(.047,1.655,.105),(-.047,1.655,.105),(.026,1.575,.13),(-.026,1.575,.13))],1)
    om=np.stack([J('LeftArm')[0],J('RightArm')[0]],1); pu=1
    return M['Left'],M['Right'],f,om
