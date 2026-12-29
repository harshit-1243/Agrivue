import numpy as np,torch,json,time,sys; from sklearn.metrics import confusion_matrix
from efficientnet_lite_pytorch import EfficientNet; from efficientnet_lite0_pytorch_model import EfficientnetLite0ModelFile
_l=torch.load; torch.load=lambda *a,**k:_l(*a,**{**k,'weights_only':False}); torch.set_num_threads(2); torch.manual_seed(0)
W='work/'; F=np.load(W+'ft_F.npy',mmap_mode='r'); m=np.load(W+'ft_m.npz'); Y,D,S=m['Y'],m['D'],m['S']; C=json.load(open(W+'leaf.json'))['classes']
net=EfficientNet.from_pretrained('efficientnet-lite0',weights_path=EfficientnetLite0ModelFile.get_model_file_path()); CUT=11
class Tail(torch.nn.Module):
    def __init__(s): super().__init__(); s.blocks=net._blocks[CUT:]; s.conv=net._conv_head; s.bn=net._bn1; s.fc=torch.nn.Linear(1280,15); s.drop=torch.nn.Dropout(.35)
    def forward(s,x,emb=False):
        for b in s.blocks: x=b(x)
        x=torch.nn.functional.relu6(s.bn(s.conv(x))).mean((2,3)); return (s.fc(s.drop(x)),x) if emb else s.fc(s.drop(x))
t=Tail(); tr=np.where(~S)[0]; te=np.where(S)[0]
cnt=np.zeros(15); np.add.at(cnt,Y[tr],np.where(D[tr]==1,2.0,1.0)); w=(1/cnt[Y[tr]])**.6*np.where(D[tr]==1,2.0,1.0); w/=w.sum()
opt=torch.optim.AdamW([{'params':[p for n,p in t.named_parameters() if not n.startswith('fc')],'lr':4e-4},{'params':t.fc.parameters(),'lr':2e-3}],weight_decay=.03); EP=int(sys.argv[1]); N=9000; steps=EP*N//64
sch=torch.optim.lr_scheduler.OneCycleLR(opt,max_lr=[4e-4,2e-3],total_steps=steps+2,pct_start=.15); rng=np.random.default_rng(0)
def ev():
    t.eval(); L=[]
    with torch.no_grad():
        for i in range(0,len(te),128): L.append(t(torch.from_numpy(np.asarray(F[te[i:i+128]],np.float32))).numpy())
    return np.concatenate(L)
def rep(L):
    y=Y[te]; d=D[te]; r={}
    for nm,q in (('lab',d==0),('field',d==1)):
        k=q&(y<14); M=L[k].copy(); yk=y[k]; crop=np.array([0]*4+[1]*10+[2]); M[crop[None,:]!=crop[yk][:,None]]=-1e9; p=np.exp(M-M.max(1,keepdims=True)); p/=p.sum(1,keepdims=True); o=np.argsort(-p,1); c=p.max(1)
        r[nm]=dict(n=int(k.sum()),top1=round(float((o[:,0]==yk).mean()),3),top3=round(float((o[:,:3]==yk[:,None]).any(1).mean()),3),**{f'cov/acc@{h}':(round(float((c>=h).mean()),2),round(float((o[:,0]==yk)[c>=h].mean()),3)) for h in(.5,.6,.7,.8,.9)})
        P=np.exp(L-L.max(1,keepdims=True)); P/=P.sum(1,keepdims=True); r[nm]['otherRejected']=round(float((P[q&(y==14)][:,14]>.5).mean()),3); r[nm]['leafWronglyRejected']=round(float((P[k][:,14]>.5).mean()),3)
    return r
t0=time.time()
for ep in range(EP):
    t.train(); idx=rng.choice(tr,N,p=w); ls=0
    for i in range(0,N-63,64):
        b=np.sort(idx[i:i+64]); x=torch.from_numpy(np.asarray(F[b],np.float32)); y=torch.from_numpy(Y[b]).long(); lam=rng.beta(.3,.3); pm=torch.randperm(64); z=t(lam*x+(1-lam)*x[pm]); ce=torch.nn.functional.cross_entropy; loss=lam*ce(z,y,label_smoothing=.05)+(1-lam)*ce(z,y[pm],label_smoothing=.05); opt.zero_grad(); loss.backward(); opt.step(); sch.step(); ls+=loss.item()
    print(ep,round(ls/(N//64),3),round(time.time()-t0),json.dumps(rep(ev())) if ep%2 or ep==EP-1 else '',flush=True)
L=ev(); np.save(W+'ft_L.npy',L); torch.save(t.state_dict(),W+'ft_tail.pt')
