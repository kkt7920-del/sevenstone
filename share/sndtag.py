# 소리 판별: python3 sndtag.py 파일들… → 무엇으로 들리는지 상위 5개
import sys,glob,subprocess,numpy as np,sherpa_onnx
D=glob.glob('/tmp/tag/sherpa*/')[0]; M=glob.glob(D+'model.int8.onnx')+glob.glob(D+'model.onnx')
T=sherpa_onnx.AudioTagging(sherpa_onnx.AudioTaggingConfig(model=sherpa_onnx.AudioTaggingModelConfig(zipformer=sherpa_onnx.OfflineZipformerAudioTaggingModelConfig(model=M[0]),num_threads=4),labels=glob.glob(D+'class_labels*.csv')[0],top_k=6))
def tag(x,k=6):   # x: 16k mono float
    if len(x)<16000*1.5: x=np.concatenate([x,np.zeros(int(16000*1.5)-len(x),np.float32)])
    s=T.create_stream(); s.accept_waveform(16000,x.astype(np.float32)); return [(e.name,round(e.prob,2)) for e in T.compute(s)][:k]
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-t','12','-f','f32le','-'],capture_output=True).stdout,np.float32)
if __name__=='__main__':
    for p in sys.argv[1:]: print(p.split('/')[-1],' · '.join(f'{a} {b}' for a,b in tag(rd(p))))
