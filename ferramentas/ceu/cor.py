import numpy as np,cv2,sys
def cor(arq,W,H,sol,amb,base,neb,dist,out=None,ex=1.,seam=0):
    o=np.fromfile(arq,np.float32).reshape(H,W,4);L,A,D,a=[o[...,i] for i in range(4)]
    c=L[...,None]*np.array(sol)+A[...,None]*np.array(amb)+(1-A[...,None])*np.array(base)
    f=1-np.exp(-(D/dist)**1.3)[...,None];c=c*(1-f)+np.array(neb)*f;a=a*(1-.62*f[...,0])
    c=np.clip(1-np.exp(-c*ex),0,1)**(1/2.2) if ex else c
    r=np.dstack([c,np.clip(a,0,1)])
    if seam:
        w=np.linspace(0,1,seam)[None,:,None];pm=r.copy();pm[...,:3]*=pm[...,3:]
        m=pm[:,-seam:]*(1-w)+pm[:,:seam]*w;pm=np.concatenate([m,pm[:,seam:-seam]],1);r=pm;r[...,:3]=pm[...,:3]/np.maximum(pm[...,3:],1e-4)
    return np.clip(r,0,1)
