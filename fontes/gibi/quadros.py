import cv2,numpy as np
from comic import comic
F=lambda v,i:f'/tmp/f/{v}-{i:02d}.jpg'
G=lambda v,i:f'/tmp/g/{v}-{i:02d}.jpg'
def q(n,src,c=(0,0,1,1),claro=1.0,w=1100,**k):
    a=cv2.imread(src);h,l=a.shape[:2];a=a[int(c[1]*h):int(c[3]*h),int(c[0]*l):int(c[2]*l)]
    if claro!=1: a=(255*(a/255.)**(1/claro)).astype(np.uint8)
    o=comic(a,w,**k);cv2.imwrite(f'/home/claude/gibi/a/{n}.jpg',o,[1,92]);print(n,o.shape)
V='/home/claude/veiga/img/'
q('mao',V+'edicao-2/capa.jpg',(0,.08,1,.80),1.15)
q('sozinho',V+'revista-capa.jpg',(0,.18,1,.86),1.25)
a=cv2.imread(G('parceria',5));a=cv2.resize(a,(a.shape[1]*9//16*1,a.shape[0])) if 0 else a
cv2.imwrite('/tmp/g/rua.jpg',cv2.resize(a,(720,1280)));q('rua','/tmp/g/rua.jpg',(0,.18,1,.92),1.1)
q('panico',G('gancho',5),(0,.33,1,.86),1.75)
q('robos',G('regente',24),(0,.33,.82,.68),1.25)
q('robos2',G('regente',32),(0,.33,1,.69),1.25)
q('fios',G('regente',38),(0,.30,1,.70),1.1)
q('boleto',F('real-condominimo',8),(0,.12,1,.60),1.1);q('oculto',F('client-prospect',13),(.1,.02,.95,.55),1.3);q('taxa',F('doom',5),(.1,.18,.92,.60),1.35)
q('lixo',F('lixo-na-hora',16),(0,.08,.75,.66),1.4);q('chegou',F('search-to-sold',36),(0,0,1,.80),1.2);q('aponta',F('client-prospect',32),(0,.05,1,.95),1.3)
q('feliz',F('lixo-na-hora',28),(.25,.38,1,1),1.35)
