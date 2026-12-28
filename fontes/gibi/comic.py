import cv2,numpy as np
def comic(im,w=1100,tinta=1.0,ret=.16):
    im=cv2.resize(im,(w,int(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_CUBIC)
    s=cv2.edgePreservingFilter(im,flags=1,sigma_s=26,sigma_r=.32)
    h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV).astype(np.float32); h[...,1]=np.clip(h[...,1]*1.35,0,255); v=h[...,2]/255; v=np.clip((v-.03)*1.18,0,1)**.82
    n=7; q=np.floor(v*n)/n; f=v*n-np.floor(v*n); q=q+np.clip((f-.42)/.16,0,1)/n; h[...,2]=np.clip(q,0,1)*255
    o=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(np.float32); a=cv2.GaussianBlur(g,(0,0),1.5);b=cv2.GaussianBlur(g,(0,0),3.4); d=a-.985*b; e=np.clip((d+2.2)/4.5,0,1); e=cv2.GaussianBlur(e,(0,0),.8)[...,None]
    yy,xx=np.mgrid[0:o.shape[0],0:o.shape[1]].astype(np.float32); p=8.; u=(xx+yy)/p*np.pi/1.414;t=(xx-yy)/p*np.pi/1.414; dots=(np.cos(u)*np.cos(t)); lum=q; mask=np.clip((dots-(lum*2.1-.75))*3,0,1)[...,None]
    o=o*(1-mask*ret)*(1-tinta*(1-e)); return np.clip(o,0,255).astype(np.uint8)
