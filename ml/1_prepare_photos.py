import os,glob,random,json,numpy as np,cv2,torch,time,re
from efficientnet_lite_pytorch import EfficientNet; from efficientnet_lite0_pytorch_model import EfficientnetLite0ModelFile
_l=torch.load; torch.load=lambda *a,**k:_l(*a,**{**k,'weights_only':False}); torch.set_num_threads(2); random.seed(1); np.random.seed(1)
W='work/'; C=json.load(open(W+'leaf.json'))['classes']; T=set(json.load(open(W+'test_groups.json'))); PV=W+'pv/raw/color/'; PD=W+'pd/'
MAP={'Corn Gray leaf spot':0,'Corn rust leaf':1,'Corn leaf blight':2,'Tomato leaf bacterial spot':4,'Tomato Early blight leaf':5,'Tomato leaf late blight':6,'Tomato mold leaf':7,'Tomato Septoria leaf spot':8,'Tomato two spotted spider mites leaf':9,'Tomato leaf yellow virus':11,'Tomato leaf mosaic virus':12,'Tomato leaf':13}
OTHER=14
def gid(c,f): b=os.path.basename(f).split('___')[-1]; b=re.sub(r'\s*(copy|\(\d+\)).*','',b); return c+'|'+re.sub(r'\.\w+$','',b).strip()
def ls(d): return sorted(glob.glob(glob.escape(d)+'/*'))
def ph(im): g=cv2.cvtColor(cv2.resize(im,(32,32),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32); d=cv2.dct(g)[:8,:8].flatten()[1:]; return d>np.median(d)
items=[] # file,label,domain(0 lab,1 field),split
for k,c in enumerate(C):
    fs=ls(PV+c); random.shuffle(fs); te=[f for f in fs if gid(c,f) in T]; tr=[f for f in fs if gid(c,f) not in T]
    items+=[(f,k,0,'test') for f in te[:80]]+[(f,k,0,'train') for f in tr[:260]]
for d in os.listdir(PV):
    if d in C: continue
    fs=ls(PV+d); random.shuffle(fs); items+=[(f,OTHER,0,'test') for f in fs[:15]]+[(f,OTHER,0,'train') for f in fs[15:75]]
field=[]
for sp in('train','test'):
    for d in sorted(os.listdir(PD+sp)):
        fs=ls(PD+sp+'/'+d); random.shuffle(fs); lab=MAP.get(d,OTHER); fs=fs if lab!=OTHER else fs[:45 if sp=='train' else 6]
        field+=[(f,lab,sp) for f in fs]
hs=[];keep=[]
for f,l,sp in field:
    im=cv2.imread(f)
    if im is None: continue
    hs.append(ph(im)); keep.append([f,l,sp])
H=np.array(hs); g=np.arange(len(H))
for i in range(len(H)):
    d=(H[i]!=H[:i]).sum(1); j=np.where(d<=6)[0]
    if len(j): g[i]=g[j[0]]
print('field images',len(H),'groups',len(set(g)))
# hold out 25% of duplicate-groups, plus every group touching the official test split
te=set(g[i] for i,k in enumerate(keep) if k[2]=='test'); rest=[x for x in sorted(set(g)) if x not in te]; random.shuffle(rest); te|=set(rest[:int(.22*len(rest))])
items+=[(k[0],k[1],1,'test' if g[i] in te else 'train') for i,k in enumerate(keep)]
print({(d,s):sum(1 for x in items if x[2]==d and x[3]==s) for d in(0,1) for s in('train','test')})
net=EfficientNet.from_pretrained('efficientnet-lite0',weights_path=EfficientnetLite0ModelFile.get_model_file_path()).eval(); CUT=11
def stem(x):
    x=net._swish(net._bn0(net._conv_stem(x))) if hasattr(net,'_swish') else torch.nn.functional.relu6(net._bn0(net._conv_stem(x)))
    for i,b in enumerate(net._blocks[:CUT]): x=b(x)
    return x
def sq(im): h,w=im.shape[:2]; k=min(h,w); return im[(h-k)//2:(h+k)//2,(w-k)//2:(w+k)//2]
def aug(im):
    h,w=im.shape[:2]; k=int(min(h,w)*random.uniform(.55,1)); y=random.randint(0,h-k); x=random.randint(0,w-k); im=cv2.resize(im[y:y+k,x:x+k],(224,224),interpolation=cv2.INTER_AREA)
    if random.random()<.7: im=cv2.warpAffine(im,cv2.getRotationMatrix2D((112,112),random.uniform(-40,40),random.uniform(1,1.3)),(224,224),borderMode=cv2.BORDER_REFLECT)
    if random.random()<.5: im=im[:,::-1]
    im=im.astype(np.float32)*random.uniform(.6,1.4)*np.random.uniform(.88,1.12,3)+random.uniform(-20,20); im=np.clip(im,0,255).astype(np.uint8)
    if random.random()<.3: im=cv2.GaussianBlur(im,(0,0),random.uniform(.5,1.6))
    return im
prep=lambda im:((im[:,:,::-1].astype(np.float32)-127)/128).transpose(2,0,1)
F,Y,D,S=[],[],[],[]; buf=[]; t=time.time()
def fl():
    global buf
    if buf:
        with torch.no_grad(): F.append(stem(torch.from_numpy(np.stack(buf))).numpy().astype(np.float16))
    buf=[]
for n,(f,l,d,s) in enumerate(items):
    im=cv2.imread(f)
    if im is None: continue
    v=[cv2.resize(sq(im),(224,224),interpolation=cv2.INTER_AREA)]
    if s=='train': v+=[aug(im) for _ in range(9 if d and l!=OTHER else 2 if d else 1)]
    for x in v:
        buf.append(prep(x)); Y.append(l);D.append(d);S.append(s=='test')
        if len(buf)==32: fl()
    if n%800==0: print(n,len(items),round(time.time()-t),flush=True)
fl(); np.save(W+'ft_F.npy',np.concatenate(F)); np.savez(W+'ft_m.npz',Y=Y,D=D,S=S); print('done',len(Y),F[0].shape)
