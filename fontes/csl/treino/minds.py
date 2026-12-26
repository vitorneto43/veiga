import numpy as np,json,re
z=np.load('/tmp/lb/MariaCoelhoM_libras/landmarks_minds_libras_trimmed_interpolated.npz'); H=z['X_hands'].astype(float); F=z['X_face_norm'].astype(float); T=z['X_traj'].astype(float); ix=list(map(int,z['face_landmark_indices']))
LIP=[0,61,185,40,39,37,267,269,270,409,291,146,91,181,84,17,314,405,321,375,78,191,80,81,82,13,312,311,310,415,95,88,178,87,14,317,402,318,324,308]; NOSE=[1,2,98,327]; RE=[33,7,163,144,145,153,154,155,133,246,161,160,159,158,157,173]; LE=[263,249,390,373,374,380,381,382,362,466,388,387,386,385,384,398]
A=16/9; out=np.full((800,30,119,2),np.nan)
for i in range(800):
    for s in (0,1):
        x=np.median(T[i,:,s,0][T[i,:,s].any(-1)]) if T[i,:,s].any() else 0
        for t in range(30):
            h=H[i,t,s]
            if not h.any() or not T[i,t,s].any(): continue
            p=h*[A,1,A]; e=.29/max(1e-6,np.linalg.norm(p[9]-p[0])); q=T[i,t,s]+p[:,:2]*min(e,1.2); b=40 if s==0 else 61
            out[i,t,b:b+21]=q
    f=F[i]; ok=f.any((-1,-2)); f=f*.30+[0,-.68,0]
    for a,l in ((0,LIP),(86,RE),(102,LE),(118,[17])):
        for j,k in enumerate(l): out[i,ok,a+j]=f[ok,ix.index(k),:2]
    n=(f[:,ix.index(13),:2]*.62+(f[:,ix.index(133),:2]+f[:,ix.index(362),:2])/2*.38); out[i,ok,82:86]=n[ok,None]
print('x por slot',[np.median(T[:,:,s,0][T[:,:,s].any(-1)]) for s in (0,1)])
# para coordenadas de imagem
out=.5+out*.19; out[...,1]-=.0
y=[re.sub('Maca','Maçã',str(v)) for v in z['y']]; q=[re.search(r'Sinalizador(\d+)',p).group(1) for p in z['paths']]
out.reshape(800,30,238).astype('f4').tofile('mi.f32'); json.dump(dict(n=[30]*800,y=y,quem=q),open('mi.json','w'))
