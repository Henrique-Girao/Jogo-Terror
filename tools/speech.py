"""Render dialogue locally with Piper Faber and mix it down to compact mono clips."""
from pathlib import Path
import sys, subprocess, json
import numpy as np
import scipy.signal as sig
from scipy.io.wavfile import write
sys.path.insert(0,'.cache/speech')
from piper_tts import PiperVoice, SynthesisConfig
np.random.seed(1989)
voice=PiperVoice.load('.cache/pt_BR-faber-medium.onnx')
lines=json.loads(Path('.cache/lines.json').read_text())
output=Path('public/sound')
output.mkdir(exist_ok=True)
sr=22050
def filter(x,ft,kind='lowpass'):
 return sig.sosfilt(sig.butter(3,ft,fs=sr,btype=kind,output='sos'),x)
def reverb(x,time=.68):
 t=np.arange(int(sr*time))/sr
 ir=np.random.randn(len(t))*np.exp(-8*t/time)
 ir[:int(.014*sr)]=0
 ir/=np.sqrt(np.sum(ir**2))
 return sig.fftconvolve(x,ir)
def lay(a,b,v=1,delay=0):
 i=int(sr*delay)
 m=max(len(a),len(b)+i)
 return np.pad(a,(0,m-len(a)))+v*np.pad(b,(i,m-i-len(b)))
def slow(x,m):return sig.resample(x,round(len(x)*m))
def normalize(x):
 rms=np.sqrt(np.mean(x*x))
 return np.tanh(x*.18/max(.001,rms))*.87
def wobble(x,strength):
 a=np.arange(len(x))
 t=a/sr
 return np.interp(a+strength*(np.sin(t*4)*8+np.sin(t*15)*3+np.sin(t*133)*.43),a,x)
def audio(key,who,line):
 ghost=who=='A visita'
 phone=who=='Telefone'
 radio=who.startswith(('WASH','WBRK'))
 rate=(1.09 if ghost else .966 if radio else 1.047)
 if key=='final':rate=1.177
 replace={'Henry':'Énri','Laurel Lane':'Lórel Lêin','Laurel Court':'Lórel Córt','Laurel Road':'Lórel Rôud','Ferry Street':'Féri Strít','Evan':'Évan','Ashford':'Éshford','Blue Heron':'Blu Héron','Ward':'Uórd'}
 for k,v in replace.items():line=line.replace(k,v)
 if key=='final':line='Eu nunca me engano.'
 spoken=voice.synthesize(line,syn_config=SynthesisConfig(length_scale=rate,noise_scale=.435,noise_w_scale=.26,sentence_silence=.13))
 waves=[c.audio_float_array for c in spoken]
 x=filter(np.concatenate(waves),65,'highpass')
 indices=np.where(abs(x)>.004)[0]
 if len(indices):x=x[max(indices[0]-1644,0):indices[-1]+3308]
 if ghost:
  x=slow(x,1.09)
  x=lay(x,filter(slow(x,1.053),1523),.226,.044)
  # A faint pre-echo, like a magnetic print-through on the neighbouring turn.
  reverse=reverb(x[::-1],.4)[::-1]
  x=lay(np.pad(x,(int(.4*sr),0)),reverse,.14)
  x=lay(x,reverb(x,1.28),.285,.028)
  x=filter(x,6546)
 elif phone:
  x=slow(x,.955 if key!='empty' else 1.14)
  x=filter(np.tanh(x*2.07),[334,3229],'bandpass')
  x=filter(wobble(x,.45)+.003*np.random.randn(len(x)),3986)
  x=lay(x,x,.12,.092)
 elif key.startswith('machine'):
  # Evan's voice matches side B. The mechanical prompt and the caller
  # come from different generations of the recording.
  speed={'machine1':1.01,'machine2':.877,'machine3':1.13,'machine4':1.13}[key]
  x=filter(np.tanh(slow(x,speed)*1.97),[362,3260],'bandpass')
  x=wobble(x,.65 if key=='machine2' else 1.54)
  x=lay(x,reverb(x,.44),.24)
  x+=np.random.randn(len(x))*.004
 elif radio:
  if who.startswith('WBRK'):
   x=filter(np.tanh(slow(x,.955)*2.4),[255,4540],'bandpass')
   x=lay(x,reverb(x,.47),.19,.031)
  else:
   x=filter(np.tanh(slow(x,1.028)*1.91),[168,5520],'bandpass')
  x+=np.random.randn(len(x))*.0018
 else:
  x=slow(x,1.073 if key=='side1' else .963 if key=='side2' else 1.01)
  x=filter(np.tanh(x*1.8),[213,4038],'bandpass')
  x=wobble(x,2.08)
  x=lay(x,reverb(x,.77),.36)
  x+=np.random.randn(len(x))*.006
 x=normalize(x)
 x[:87]*=np.linspace(0,1,87)
 x[-387:]*=np.linspace(1,0,387)
 write('.cache/'+key+'.wav',sr,(x*31661).astype(np.int16))
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i','.cache/'+key+'.wav','-codec:a','libmp3lame','-q:a','3',str(output/(key+'.mp3'))],check=True)
 print(key,'%.2fs'%(len(x)/sr),flush=True)
for key,v in lines.items():
 if len(sys.argv)==1 or key in sys.argv[1:]:audio(key,*v)
