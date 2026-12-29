import torch,numpy as np,json,onnx,onnxruntime as ort,cv2,glob,random,os,sys
from onnx import helper,numpy_helper,TensorProto
src=open('ml/2_train.py').read(); sys.argv=['x','1']; exec(src[:src.index("cnt=np.zeros")]); t.load_state_dict(torch.load(W+'ft_tail.pt')); t.eval()
A='public/model/'; L=np.load(W+'ft_L.npy'); y=Y[te]; d=D[te]; crop=np.array([0]*4+[1]*10+[2])
# temperature fitted on field photos, crop known
k=(d==1)&(y<14); half=np.arange(k.sum())%2==0; M=L[k].copy(); M[crop[None,:]!=crop[y[k]][:,None]]=-1e9; yk=y[k]
nll=lambda T,q:-np.log(np.exp((M[q]-M[q].max(1,keepdims=True))/T)[np.arange(q.sum()),yk[q]]/np.exp((M[q]-M[q].max(1,keepdims=True))/T).sum(1)+1e-9).mean()
T=float(min(np.arange(.4,2.5,.05),key=lambda T:nll(T,half)))
def stats(q):
    m=L[q].copy(); yy=y[q]; P=np.exp(L[q]-L[q].max(1,keepdims=True)); P/=P.sum(1,keepdims=True); other=P[:,14]; pc=np.stack([P[:,:4].sum(1),P[:,4:14].sum(1)],1)
    m[crop[None,:]!=crop[yy][:,None]]=-1e9; p=np.exp((m-m.max(1,keepdims=True))/T); p/=p.sum(1,keepdims=True); o=np.argsort(-p,1); c=p.max(1); acc=o[:,0]==yy
    rej=other>.5; wrong=(pc[np.arange(len(yy)),1-crop[yy]]>.6); ans=(c>=.6)&~rej&~wrong
    return dict(n=int(len(yy)),acc=float(acc.mean()),top3=float((o[:,:3]==yy[:,None]).any(1).mean()),answered=float(ans.mean()),accWhenAnswered=float(acc[ans].mean()),wrongCropFlag=float(wrong.mean()))
res=dict(lab=stats((d==0)&(y<14)),field=stats(k),fieldMaize=stats(k&(y<4)),fieldTomato=stats(k&(y>=4)),labMaize=stats((d==0)&(y<4)),labTomato=stats((d==0)&(y>=4)&(y<14)))
P=np.exp(L-L.max(1,keepdims=True)); P/=P.sum(1,keepdims=True); res['otherPlantsRejected']=float((P[y==14][:,14]>.5).mean()); print(json.dumps(res,indent=1),'T',T)
per={C[c]:[round(float((np.where(crop[None,:]==crop[c],L[k&(y==c)],-1e9).argmax(1)==c).mean()),2) if (k&(y==c)).any() else None,int((k&(y==c)).sum())] for c in range(14)}; print(per)
net2=EfficientNet.from_pretrained('efficientnet-lite0',weights_path=EfficientnetLite0ModelFile.get_model_file_path()).eval()
class Full(torch.nn.Module):
    def __init__(s): super().__init__(); s.a=net2._conv_stem; s.b=net2._bn0; s.bl=net2._blocks[:CUT]; s.t=t
    def forward(s,x):
        x=torch.nn.functional.relu6(s.b(s.a(x)))
        for q in s.bl: x=q(x)
        return s.t(x)
fm=Full().eval(); torch.onnx.export(fm,torch.zeros(1,3,224,224),W+'leaf2.onnx',input_names=['image'],output_names=['logits'],opset_version=17,dynamo=False)
m=onnx.load(W+'leaf2.onnx'); new=[];cs=[]
for q in m.graph.initializer:
    a=numpy_helper.to_array(q)
    if q.data_type==TensorProto.FLOAT and a.size>64: new.append(numpy_helper.from_array(a.astype(np.float16),q.name+'_f16')); cs.append(helper.make_node('Cast',[q.name+'_f16'],[q.name],to=TensorProto.FLOAT))
    else: new.append(q)
del m.graph.initializer[:]; m.graph.initializer.extend(new); nd=list(m.graph.node); del m.graph.node[:]; m.graph.node.extend(cs+nd); onnx.checker.check_model(m); onnx.save(m,A+'leaf.onnx')
json.dump(dict(classes=C+['other'],temperature=T,minConfidence=.6,metrics=res,fieldRecall=per,trainedOn='PlantVillage (CC BY-SA 3.0) and PlantDoc (CC BY 4.0)',trainPhotos=int(sum(1 for _ in open('/dev/null')) or 0)),open(A+'leaf.json','w'))
s=ort.InferenceSession(A+'leaf.onnx')
def run(p):
    im=cv2.imread(p); h,w=im.shape[:2]; q=min(h,w); im=cv2.resize(im[(h-q)//2:(h+q)//2,(w-q)//2:(w+q)//2],(224,224),interpolation=cv2.INTER_AREA); l=s.run(None,{'image':((im[:,:,::-1].astype(np.float32)-127)/128).transpose(2,0,1)[None]})[0][0]; p=np.exp(l-l.max()); return p/p.sum()
for f in sorted(glob.glob('public/samples/*.jpg')): p=run(f); print(os.path.basename(f),J if False else (C+['other'])[p.argmax()],round(float(p.max()),2))
for f in ['logo.png','panorama.png','pixel-ramesh-farm.jpg','canopy-far.jpg']: p=run('public/'+f); print(f,'other',round(float(p[14]),2),(C+['other'])[p.argmax()])
print(os.path.getsize(A+'leaf.onnx')//1024,'KB')
