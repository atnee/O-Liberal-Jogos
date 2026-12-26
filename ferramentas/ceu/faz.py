import sys,subprocess,numpy as np,cv2
from cor import cor
from cenas import C
W,H,seam,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
t=[]
for n,(a,k,c0,c1) in C.items():
    if len(sys.argv)>5 and n not in sys.argv[5:]:continue
    subprocess.run(['./nuvem',str(W),str(H),*map(str,a),'130','33',f'{n}.raw'],check=True)
    r=cor(f'{n}.raw',W,H,seam=seam,**k);np.save(f'{n}.npy',r.astype('f4'))
    g=np.linspace(0,1,H)[:,None,None];s=np.array(c0)/255*(1-g)+np.array(c1)/255*g;t.append(s*(1-r[...,3:])+r[...,:3]*r[...,3:])
cv2.imwrite(out,(np.vstack(t)[...,::-1]*255).astype('u1'))
