"""Casa Errada. Original household sounds, room tones and music.
Render with Python, NumPy, SciPy and an ffmpeg build with libmp3lame.
All scores are in seconds. No sample pack or network is used.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal

rate = 32000
out = Path('public/audio')
out.mkdir(exist_ok=True)
rng = np.random.default_rng(19961012)
R = rng.uniform
pi = np.pi
sin = np.sin

def normal(n):
    return rng.normal(0, 1, n)
def t(sec):
    return np.arange(round(sec*rate))/rate
def norm(x):
    return x / (np.mean(x**2)**.5 + 1e-9)
def band(x, a, b):
    return norm(signal.sosfilt(signal.butter(2, [a,b], fs=rate, btype='bandpass',output='sos'),x))
def air(s, lo, hi):
    return band(normal(round(s*rate)),lo,hi)
def wave(f,u):
    if isinstance(f,np.ndarray):
        return sin(np.cumsum(f)*(pi*2/rate))
    return sin(pi*2*f*u)
def envelope(u, at=.003, dur=.19):
    return (1-np.exp(-u/at))*np.exp(-u/dur)
def between(u,a,b,attack=.03):
    return np.clip((u-a)/attack,0,1)*np.clip((b-u)/attack,0,1)
def fundamental(f, dur, at=.002, decay=.24):
    u=t(dur)
    return wave(f,u)*envelope(u,at,decay)
def place(y,x,time=0,vol=1):
    i=round(rate*time)
    n=min(len(y)-i,len(x))
    if n>0:y[i:i+n]+=x[:n]*vol
def save(key,x,loop=False,quality=72):
    x=np.nan_to_num(x)
    if loop:
        n=int(rate*.49)
        a=np.linspace(0,1,n)
        x[:n]=x[:n]*np.sqrt(a)+x[-n:]*np.sqrt(1-a)
        x=x[:-n]
    else:
        n=min(int(rate*.02),len(x)//3)
        x[-n:] *= np.linspace(1,0,n)
    x=norm(x)
    scale=min(.17,1.38/np.max(abs(x)))
    pcm=(np.tanh(x*scale)*.9).astype('<f4')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-b:a',str(quality)+'k','-map_metadata','-1','-codec:a','libmp3lame',str(out/(key+'.mp3'))],input=pcm.tobytes(),check=True)

def knock(f=165,dur=.38,soft=.13):
    u=t(dur)
    x=air(dur,f*.56,f*3.8)*envelope(u,.0004,.021)
    for j in range(19):
        k=R(.74,5.71)
        d=R(.019,.049)/k**.45
        x+=wave(f*k,u)*(.295/k**.56)*envelope(u,.00039,d)
    x+=air(dur,1088,4235)*(.071+soft)*envelope(u,.00029,.007)
    x+=air(dur,42,f*1.12)*.23*envelope(u,.001,.041)
    return x+air(dur,min(6188,f*3),9160)*soft*envelope(u,.00039,.007)

def wooden(s):
    u=t(s)
    shape=np.maximum(0,.61+.21*sin(16*u)+.34*sin(8*u+.2)+.07*air(s,1.5,21))
    speed=(56+91*sin(u*4.67)**2+18*sin(u*29))*R(.58,1.53)
    # Stick/slip excites a different mixture of the hinge and the board at every pulse
    exc=np.zeros_like(u)
    i=0
    while i<len(exc):
        exc[i]=R(.31,1.32)
        i+=int(rate*R(.79,1.23)/speed[i])
    x=0
    for h in [139,257,382,735,854,1314,3173]:
        x+=norm(signal.lfilter(*signal.iirpeak(h,R(5,22),fs=rate),exc))*(156/h)**.53
    x+=air(s,138,1635)*.45
    return x*between(u,0,s,min(s/3,.11))*shape

def impact(key,layers,dur=.6):
    x=t(dur)*0
    for time,f,v in layers:place(x,knock(f,soft=.35),time,v)
    save(key,x)

for i in range(4):
    u=t(.62)
    x=air(.62,135,990)*envelope(u,.006,.064)*.19
    place(x,knock(R(89,147),.45,.105),.019,R(.49,.72))
    place(x,knock(R(171,201),.33,.25),R(.088,.122),.28)
    place(x,wooden(.27),.121,.036)
    x+=air(.62,1246,5290)*between(u,.04,.25,.094)*.021
    save('wood'+str(i),x)
    x=air(.62,71,466)*envelope(u,.009,.069)
    x+=air(.62,408,2456)*between(u,.057,.31,.12)*.077
    place(x,knock(R(74,112),.52,.06),.01,.25)
    save('soft'+str(i),x)
    x=knock(R(104,128),.62,.18)
    x+=air(.62,404,5611)*between(u,.084,.26,.085)*.039
    place(x,knock(R(240,315),.31,.37),.11,.21)
    save('hard'+str(i),x)

impact('snap',[(0,438,.86),(.018,602,1),(.067,511,.61)],.31)
impact('switch',[(0,531,.73),(.027,370,.81),(.056,542,.22)],.32)
impact('click',[(0,479,.79),(.015,671,.81)],.21)
impact('tick',[(0,742,1),(.026,544,.63)],.19)
impact('latch',[(0,311,.5),(.08,687,.2),(.177,297,1),(.194,117,.44)],.51)
impact('stool',[(0,123,.7),(.087,152,.52),(.41,99,.81),(.54,142,.47)],.95)
impact('answer',[(0,136,1),(.048,173,.4),(.107,624,.43),(.135,361,.37)],.46)
impact('hang',[(0,204,.73),(.022,368,1),(.047,603,.35),(.072,198,.63)],.39)
impact('drop',[(0,163,.7),(.073,238,.46),(.164,356,.21)],.38)
x=t(1.55)*0
for tm,f,v in [(0,126,.81),(.363,132,1),(.796,119,.91)]:
    place(x,knock(f,.57,.14),tm,v)
save('knock',x)
x=t(1.91)*0
for i in range(4):place(x,knock(92+i*4,.5),.426*i,[.4,.54,.68,.5][i])
save('steps',x)
x=t(1.35)*0
place(x,knock(231),0,.31)
place(x,wooden(.806),.117,.14)
place(x,knock(99),.914,.38)
save('creak',x)
save('floor',wooden(1.12))
u=t(.74)
x=(air(.74,64,187)*.66+air(.74,419,834)*.14)*between(u,.06,.49,.15)
place(x,knock(127),0,.4)
place(x,knock(169),.43,.68)
save('open',x)

# Paper bends and stiff fabric
for key,dur,frequency,n in [('letter',.7,1350,8),('page',.48,1185,5),('rustle',.74,964,17),('zip',.31,618,16)]:
    u=t(dur)
    x=(.093*air(dur,120,frequency)+.069*air(dur,frequency,6159))*between(u,0,dur,.12)
    for j in range(n):
        f=R(frequency*.6,frequency*2)
        x+=air(dur,f,f*1.46)*envelope(np.maximum(u-R(0,dur*.66),0),R(.0007,.012),R(.007,.074))*R(.038,.41)
    place(x,knock(frequency*.196,.17),dur*.68,.16)
    save(key,x)

def drop(f):
    u=t(.076)
    return wave(f*(1+.67*u),u)*envelope(u,.00026,R(.0015,.004))+.43*air(.076,f*.97,f*1.45)*envelope(u,.00029,.008)
for key,dur,count,volume in [('water',1.82,507,.54),('pour',1.45,213,.29),('wash',2.94,430,.38)]:
    u=t(dur)
    x=air(dur,98,780)*.42+air(dur,920,6560)*volume*1.36
    x*=1+air(dur,2,48)*.087
    for i in range(count):place(x,drop(R(376,4727)),R(0,dur),R(.1,.68))
    if key=='wash':x+=wave(116,u)*.68+air(dur,57,141)*.57
    save(key,x*between(u,0,dur,.28))

# Ceramic, radiator and bell modes
def ceramic(f=532,dur=.82):
    x=0
    for ratio,v in [(1,1),(2.55,.51),(4.08,.24),(6.47,.092),(7.83,.059)]:
        x+=fundamental(f*ratio,dur,.001,.19/ratio**.51)*v
    place(x,knock(365),0,.29)
    if f<780:
        x*=.15
        for i in range(11):
            g=R(590,9261)
            x+=fundamental(g,dur,.00019,R(.026,.147))*.19*(1226/g)**.49
        place(x,knock(179),.002,.39)
        place(x,knock(658),.068,.17)
        x+=air(dur,715,5500)*envelope(t(dur),.012,.08)*.11
    return x
x=0*t(1.44)
for s,f,a in [(0,702,.44),(.096,586,.55),(.431,741,.47),(.532,573,.66)]:place(x,ceramic(f),s,a)
save('tray',x)
x=t(2.01)*0
for s,f in [(0,251),(.36,247),(.8,249)]:place(x,ceramic(f,1.2),s,.68)
save('pipe',x)
save('dryer',ceramic(911,1.22))
save('chime',ceramic(622,1.28))

# Telephone alternating bells and return tones
x=t(1.96)*0
for j in range(23):
    place(x,ceramic(787 if j%2==0 else 992,.37),j*.061,.47)
save('ring',x)
for key,a,b,on,off,n in [('busy',480,620,.31,.28,3),('dial',440,480,.71,.21,1),('beep',892,892,.09,.06,1)]:
    u=t(on+off);tone=(wave(a,u)+wave(b,u))*between(u,0,on,.014)
    save(key,np.tile(tone,n))
u=t(.42)
save('static',air(.42,480,9761)*envelope(u,.015,.1))
u=t(.67)
save('hum',(.91*wave(120,u)+air(.67,166,492)*.33)*between(u,0,.66,.13))

# House and weather. Crossfades make each seam independent of decoder padding.
for name,dur in [('wind',8.49),('coast',10.49),('rain',12.49),('machine',5.49),('fridge',4.49),('snow',3.49),('night',9.49)]:
    u=t(dur)
    if name=='wind':
        x=air(dur,83,312)+.37*air(dur,336,442)+.31*air(dur,686,1483)
        x*=.62+.14*sin(1.64*u)+.13*sin(2.25*u+1)+.13*air(dur,.15,.81)
    elif name=='coast':
        x=air(dur,88,284)+.41*air(dur,571,1537)+.18*air(dur,3200,7283)
        for start in [.7,1.1,5.7,6.02,6.28,6.91]:
            v=t(.23);f=R(1680,2585)
            place(x,wave(f+320*sin(v*23.1),v)*between(v,.03,.157,.051),start,R(.15,.69))
    elif name=='night':
        x=air(dur,122,315)+.48*air(dur,675,1584)
        x+=wave(2498+18*sin(u*42),u)*.143*np.maximum(0,sin(82*u))*(sin(u*3)+1)
    elif name=='rain':
        x=air(dur,294,1361)*.77+air(dur,1414,5879)*.94+air(dur,87,312)*.81
        for i in range(1786):
            v=t(.092)
            f=R(762,3772)
            place(x,air(.092,f,f*1.86)*envelope(v,.00065,R(.007,.021)),R(0,dur),R(.19,2.77))
    elif name=='machine':
        x=(air(dur,118,453)+.43*air(dur,642,1951))*(.55+.44*sin(u*7.51))
        x+=wave(68+5*sin(u*7.51),u)*.61
    elif name=='fridge':
        x=air(dur,87,191)+wave(60.05,u)+.63*wave(119.92,u)+.44*wave(240,u)
    else:x=air(dur,37,7448)
    save(name,x,True)

u=t(5.68)
x=(air(5.68,33,79)+.37*air(5.68,65,184)+.24*air(5.68,229,612)*envelope(u,.048,.51))
x*=envelope(u,.053,2.4)*(.83+.23*sin(u*9)+.17*sin(u*13)+.13*air(5.68,2,12))
save('thunder',x)
u=t(2.04)
x=(air(2.04,114,617)+.43*air(2.04,884,1222)+.25*air(2.04,1942,5465))*between(u,.09,1.91,.55)
save('breathe',x*(.75+.13*air(2.04,3,12)))
u=t(1.31)
x=(air(1.31,65,130)+wave(71-20*u,u)*1.6)*envelope(u,.013,.113)
place(x,x.copy(),.231,.58)
save('beat',x)
for name,f,dur in [('blackout',86,1.68),('impact',67,.73),('flash',137,1.61),('appear',82,3.5)]:
    u=t(dur)
    x=(wave(f*np.exp(-1.27*u)+26,u)+.48*air(dur,38,f*4))*envelope(u,.007,dur*.29)
    if name=='impact':place(x,knock(78,.44,.37),0,1.41)
    if name=='flash':place(x,air(dur,386,8731)*envelope(u,.003,.037),0,.77)
    if name=='appear':x+=wave(203.1-24.7*u,u)*.24*envelope(u,.54,.87)
    if name=='blackout':
        place(x,knock(187),0,.61)
        x+=.19*wave(593-u*348,u)*envelope(u,.023,.173)
    save(name,x)

# Original musical textures. The four notes return slowed and reversed in the investigation.
def string(f,dur,aleatoric=False):
    u=t(dur)
    x=0
    for k in range(1,7):
        delta=R(-.003,.003) if aleatoric else R(-.0009,.0008)
        x+=wave(f*k*(1+delta+.0026*sin(u*20+.7)),u)/k**1.63
        x+=.14*air(dur,f*k*.989,f*k*1.01)/k
    return x*(.89+.07*sin(u*3.14)+.09*sin(u*6.51))*between(u,0,dur,min(1.9,dur*.32))
def note(f,dur):
    u=t(dur)
    x=sum((wave(f*j*(1+.00023*j*j),u)+.65*wave(f*j*(.998+.00012*j*j),u))/j**1.76*envelope(u,.004,1.76/j**.53) for j in range(1,8))
    return x*between(u,0,dur,.025)
u=t(29.49);x=.076*air(29.49,88,340)
for s,f,n in [(0,73.41,10),(5.4,110,10),(11,58.27,10),(15,87.31,9),(21,65.41,8)]:
    place(x,string(f,n),s,.28)
for s,f in [(1.48,440),(3.7,349.23),(4.96,329.63),(8.5,220),(12.86,293.66),(13.6,349.23),(16.93,329.63),(21.12,164.81),(23.3,220)]:
    place(x,note(f,6),s,.57 if f>190 else .36)
save('theme',x,True,96)
for name,notes in [('dread',[43.65,65.41,87.02,182.48]),('near',[55,56.21,110.6,147.1,438.76])]:
    x=t(17.49)*0
    for j,f in enumerate(notes):
        place(x,string(f,17.38,True),.08,.47/(1+.26*j))
    save(name,x,True,72)
x=t(3.17)*0
place(x,note(220,3),0);place(x,note(207.65,2.87),.13,.77)
save('reverse',x[::-1])
save('vanish',x[::-1]+air(3.17,156,583)*.27*between(t(3.17),.25,3.07,.91))
save('safe',note(293.66,3.86))

