"""Create a mipmapped foliage texture source from branching, stippled crowns.

uv run scripts/trees.py public
"""
# /// script
# dependencies = ["opencv-python-headless", "numpy", "pillow"]
# ///
import cv2
import numpy as np
from PIL import Image
import random, math, sys
from pathlib import Path

r = random.Random(34)
unit = 512
atlas = np.zeros((unit,unit*4,4),np.uint8)
for idx in range(4):
    img=np.zeros((unit,unit,4),np.uint8)
    leaves=[]
    twigs=[]
    def branch(x,y,angle,length,width,z,depth):
        a=angle+r.uniform(-.25,.25)
        u=x+math.sin(a)*length
        v=y-math.cos(a)*length
        twigs.append((x,y,u,v,width))
        if depth>0:
            for side in [-1,1]:
                branch(u,v,a*.6+side*r.uniform(.1,.85),length*r.uniform(.54,.74),width*.57,z+r.uniform(-20,20),depth-1)
        else:
            leaves.append((u,v,z))
    for i in range(9):
        branch(256,511,0,r.uniform(122,146),10,r.uniform(-80,80),5)
    if idx!=3:
        # Keep the outermost leaves and twigs inside their atlas cell. The
        # rounded silhouette stays intact as the viewing angle changes.
        farthest=max(abs(x-256) for x,y,z in leaves)
        scale_x=min(1.15,[180,149,181][idx]/farthest)
        scale_y=437/(511-min(y for x,y,z in leaves))
        def project(x,y):
            return (round(256+(x-256)*scale_x),round(511+(y-511)*scale_y))
        for x,y,u,v,width in twigs:
            cv2.line(img,project(x,y),project(u,v),(98,80,64,255),max(1,round(width)))
        leaves=[(*project(x,y),z) for x,y,z in leaves]
    else:
        # Detached leaf cluster for additional depth around close trees.
        leaves=[(256+math.sin(i)*r.uniform(1,142),256+math.cos(i)*r.uniform(1,146),r.uniform(-50,50)) for i in range(120)]
    for x,y,z in sorted(leaves,key=lambda f:f[2]):
        w=r.uniform(31,59) if idx!=3 else r.uniform(50,82)
        gain=.47+.55*(1-y/512)+.14*(z/80)+.08*r.random()
        for j in range(330):
            a=r.random()*math.tau
            k=w*math.sqrt(r.random())
            dx=math.cos(a)*k;dy=math.sin(a)*k
            lum=int(max(25,min(247, (140-58*dy/w-38*dx/w-29*k/w)*gain*r.uniform(.6,1.5))))
            cv2.ellipse(img,(int(x+dx),int(y+dy)),(r.randint(2,6),r.randint(2,4)),a*57,0,360,(lum,lum,lum,255),-1)
    # Force a narrow transparent border to avoid bleeding on the atlas.
    img[:4]=img[-4:]=img[:,:4]=img[:,-4:]=0
    atlas[:,idx*unit:(idx+1)*unit]=img
Image.fromarray(atlas).save(Path(sys.argv[1])/'trees.webp',quality=91)
