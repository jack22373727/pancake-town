# ep18 soundtrack
# Episode audio: SFX (episode-specific, below) + voice clips + background song.
# Run from repo root:  EP=ep02 python3 episodes/ep01/audio.py   (after engine/render.mjs wrote work/EP/events.json)
import numpy as np, json, wave, os
EP=os.environ['EP']; W=f'work/{EP}'; V=f'episodes/{EP}/voice'
ev=json.load(open(f'{W}/events.json'))
SR=44100; DUR=float(ev['dur']); N=int(SR*DUR)
rng=np.random.default_rng(3)
mus=np.zeros(N); sfx=np.zeros(N); vo=np.zeros(N)
def env(n,a=0.005,d=0.2):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def add(buf,t,x,g=1.0):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x))
    if i<N: buf[i:j]+=g*x[:j-i]
def osc(f,dur,kind='sq',d=0.2,a=0.004,vib=0):
    n=int(dur*SR); t=np.arange(n)/SR
    fr=f*(1+vib*np.sin(2*np.pi*5.5*t)); ph=2*np.pi*np.cumsum(fr)/SR
    w={'sq':np.sign(np.sin(ph))*0.6+0.4*np.sin(ph),'tri':2/np.pi*np.arcsin(np.sin(ph)),'sine':np.sin(ph),'saw':2*((ph/(2*np.pi))%1)-1}[kind]
    return w*env(n,a,d)
mid=lambda m:440*2**((m-69)/12)
def kick(): n=int(0.18*SR); return np.sin(2*np.pi*np.cumsum(np.linspace(160,42,n))/SR)*env(n,0.001,0.07)
def snare(): n=int(0.15*SR); return rng.standard_normal(n)*env(n,0.001,0.045)+0.4*osc(190,0.15,'tri',0.04)
def hat(): n=int(0.05*SR); return np.diff(np.concatenate([[0],rng.standard_normal(n)]))*env(n,0.001,0.012)
BPM=132; beat=60/BPM
prog=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
mel=[76,79,81,79,76,74,72,74, 76,74,72,69,72,74,76,79, 81,79,76,74,72,74,76,72, 74,76,79,81,79,76,74,72]
def bouncy(t0,t1,gain=1.0,fast=False):
    k=0; bar=0; t=t0
    while t<t1-1e-6:
        ch=prog[bar%4]
        for b in range(4):
            tb=t+b*beat
            if tb>=t1: return
            add(mus,tb,osc(mid(ch[0]-24),beat*0.9,'tri',0.25),0.5*gain)
            add(mus,tb+beat/2,osc(mid(ch[0]-12),beat*0.45,'tri',0.12),0.25*gain)
            add(mus,tb,kick(),0.75*gain) if b%2==0 or fast else None
            if b%2==1: add(mus,tb,snare(),0.22*gain)
            add(mus,tb+beat/2,hat(),0.12*gain); add(mus,tb,hat(),0.07*gain)
            for nn in ch: add(mus,tb+beat/2,osc(mid(nn),beat*0.4,'sq',0.07),0.04*gain)
            for h in range(2):
                m=mel[k%len(mel)]; k+=1
                add(mus,tb+h*beat/2,osc(mid(m),beat*0.48,'sq',0.13),0.085*gain)
        t+=4*beat; bar+=1
def pad(t0,dur,notes,g=0.12,vib=0.006):
    for m in notes:
        for det in (1.0,1.004):
            x=osc(mid(m)*det,dur,'saw',dur*3,0.4,vib); x=np.convolve(x,np.ones(30)/30,'same')
            fade=np.minimum(1,(len(x)-np.arange(len(x)))/(0.3*SR)); add(mus,t0,x*fade,g/len(notes))
# --- score (from ep13, same levels): creepy SFX; the song carries the day part and ducks low at night ---
def whoosh(dur,k0=40,k1=4):
    n=int(dur*SR); x=rng.standard_normal(n); c=np.cumsum(x); k=np.linspace(k0,k1,n).astype(int)
    idx=np.arange(n); y=(c-c[np.maximum(0,idx-k)])/k
    return y*np.sin(np.pi*idx/n)
def chime():
    x=np.zeros(int(0.7*SR))
    for i,m in enumerate([84,88,91,96]):
        y=osc(mid(m),0.5,'sine',0.25); j=int(i*0.05*SR); x[j:j+len(y)]+=y[:len(x)-j]
    return x
def knock():
    n=int(0.25*SR); t=np.arange(n)/SR
    body=np.sin(2*np.pi*np.cumsum(np.linspace(260,140,n))/SR)*np.exp(-t*28)
    click=np.convolve(rng.standard_normal(n),np.ones(3)/3,'same')*np.exp(-t*120)
    glass=sum(np.sin(2*np.pi*f*t)*np.exp(-t*18) for f in (2100,3170,4400))*0.25
    return body*1.2+click*0.8+glass
def sting():
    n=int(1.6*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for f in (55,58.3,82.4,116.5,164.8): x+=np.sin(2*np.pi*f*t+np.sin(2*np.pi*0.3*t))
    hit=np.convolve(rng.standard_normal(n),np.ones(40)/40,'same')*np.exp(-t*6)*3
    return (x/5*np.exp(-t*1.6)+hit)*np.minimum(1,t/0.01)
def heart():
    n=int(0.45*SR); t=np.arange(n)/SR; b=np.sin(2*np.pi*np.cumsum(np.linspace(70,40,n))/SR)*np.exp(-t*18)
    y=np.zeros(n); y+=b; j=int(0.2*SR); y[j:]+=0.7*b[:n-j]; return y
def creak(dur=0.7):
    n=int(dur*SR); t=np.arange(n)/SR; f=np.interp(t,[0,dur*0.5,dur],[320,410,300])*(1+0.08*np.sign(np.sin(2*np.pi*31*t)))
    return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3*np.sin(np.pi*t/dur)
def shh():
    n=int(0.9*SR); x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(6)/6,'same'); return x*np.sin(np.pi*np.arange(n)/n)**2*0.8
def step():
    n=int(0.12*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(120,60,n))/SR)*np.exp(-t*40)+np.convolve(rng.standard_normal(n),np.ones(10)/10,'same')*np.exp(-t*60)
def drone(dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for f,a in ((41.2,1),(61.7,0.6),(87.3,0.35),(43.65,0.5)): x+=a*np.sin(2*np.pi*f*t+0.8*np.sin(2*np.pi*0.17*t))
    x+=np.convolve(rng.standard_normal(n),np.ones(200)/200,'same')*6
    return x*np.minimum(1,t/1.0)*np.minimum(1,(dur-t)/0.6)
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='sting': add(sfx,t,sting(),0.35)
    elif ty=='blip': add(sfx,t,chime(),0.08)
    elif ty=='drone': add(sfx,t,drone(e['d']),0.13)
    elif ty=='heart':
        for i in range(e.get('n',3)): add(sfx,t+i*0.62,heart(),0.7)
    elif ty=='creak_old': add(sfx,t,creak(),0.2); add(sfx,t,kick(),0.4)
    elif ty=='shh': add(sfx,t+0.1,shh(),0.25)
    elif ty=='steps_old':
        k=0.0
        while k<e['d']: add(sfx,t+k,step(),0.5); k+=0.19
    elif ty=='dooropen': add(sfx,t,creak(0.5),0.15); add(sfx,t,kick(),0.5)
    elif ty=='slam': add(sfx,t,kick(),1.3); add(sfx,t,splat(True) if 'splat' in dir() else knock(),0.5); add(sfx,t,whoosh(0.3,30,3),0.4)
    elif ty=='knock_old': add(sfx,t,knock(),1.0)
    elif ty=='card': add(sfx,t,chime(),0.1)
def buzz():
    n=int(0.32*SR); t=np.arange(n)/SR; return np.sign(np.sin(2*np.pi*155*t))*0.5*(np.sin(2*np.pi*t/0.32*np.pi)>0)*np.minimum(1,t/0.01)*np.minimum(1,(0.32-t)/0.02)
def rattle(dur):
    x=np.zeros(int(dur*SR)); k=0.0
    while k<dur-0.1:
        y=knock()[:int(0.1*SR)]; i=int(k*SR); x[i:i+len(y)]+=y[:len(x)-i]*0.6; k+=0.085
    return x
def breath():
    n=int(0.8*SR); x=rng.standard_normal(n); x=np.convolve(x,np.ones(12)/12,'same'); return x*np.sin(np.pi*np.arange(n)/n)**2*1.2
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='buzz_old': add(sfx,t,buzz(),0.25)
    elif ty=='rattle': add(sfx,t,rattle(e['d']),0.5)
    elif ty=='whisper': add(sfx,t+0.05,shh(),0.12)
    elif ty=='breath': add(sfx,t,breath(),0.15)
def ding():                      # seatbelt chime
    n=int(0.7*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*1046*t)+0.5*np.sin(2*np.pi*2093*t)*np.exp(-t*6)+0.25*np.sin(2*np.pi*3140*t)*np.exp(-t*12))*np.exp(-t*5.5)*np.minimum(1,t/0.002)
def click():                     # buckle: two hard ticks
    n=int(0.16*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); k=lambda d,f,q:np.where(t>=d,(x*0.6+np.sin(2*np.pi*f*t))*np.exp(-np.maximum(0,t-d)*q),0)
    return k(0,1900,170)+1.3*k(0.045,900,90)
def zipp(dur):                   # belt pulling out of the reel
    n=int(dur*SR); x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(5)/5,'same'); t=np.arange(n)/SR; return x*(0.55+0.45*np.sign(np.sin(2*np.pi*62*t)))*np.sin(np.pi*t/dur)
def engine(dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.sin(2*np.pi*58*t+0.6*np.sin(2*np.pi*0.4*t))+0.5*np.sin(2*np.pi*116*t)+np.convolve(rng.standard_normal(n),np.ones(60)/60,'same')*4; return x*np.minimum(1,(dur-t)/0.4)
def brake():
    n=int(0.5*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*np.cumsum(np.linspace(1500,1150,n))/SR)*0.3+np.convolve(rng.standard_normal(n),np.ones(8)/8,'same'))*np.sin(np.pi*t/0.5)
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='ding': add(sfx,t,ding(),0.3)
    elif ty=='click': add(sfx,t,click(),0.6); add(sfx,t,kick(),0.4)
    elif ty=='zip': add(sfx,t,zipp(e['d']),0.14)
    elif ty=='engine': add(sfx,t,engine(e['d']),0.035)
    elif ty=='thunk': add(sfx,t,click(),0.4); add(sfx,t,kick(),0.9)
    elif ty=='brake': add(sfx,t,brake(),0.14)
# --- ep12: winter night ---
def boom():
    n=int(1.2*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(90,30,n))/SR)*np.exp(-t*3)*1.2+np.convolve(rng.standard_normal(n),np.ones(60)/60,'same')*np.exp(-t*8)*2
def wind(dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.convolve(rng.standard_normal(n),np.ones(70)/70,'same')*8; return x*(0.6+0.4*np.sin(2*np.pi*0.13*t)*np.sin(2*np.pi*0.31*t+1))
def crunch():                    # boot on fresh snow
    n=int(0.2*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(5)/5,'same'); return x*(rng.random(n)>0.55)*np.sin(np.pi*t/0.2)**0.7
def bells():
    x=np.zeros(int(1.6*SR))
    for i,m in enumerate([79,84,88,84,91]):
        n=int(0.9*SR); t=np.arange(n)/SR; y=(np.sin(2*np.pi*mid(m)*t)+0.5*np.sin(2*np.pi*mid(m)*2.76*t)*np.exp(-t*9))*np.exp(-t*4.5); j=int(i*0.14*SR); x[j:j+n]+=y[:len(x)-j]
    return x
def siren(dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=620+190*np.sin(2*np.pi*0.7*t); x=np.sin(2*np.pi*np.cumsum(f)/SR); return x*np.sin(np.pi*t/dur)
def glass():
    n=int(0.3*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(210,120,n))/SR)*np.exp(-t*24)*1.2+sum(np.sin(2*np.pi*f*t)*np.exp(-t*22) for f in (1650,2480,3900))*0.22+np.convolve(rng.standard_normal(n),np.ones(4)/4,'same')*np.exp(-t*90)
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='boom': add(sfx,t,boom(),0.45)
    elif ty=='wind': add(sfx,t,wind(e['d']),0.045)
    elif ty=='crunch':
        k=0.0
        while k<e['d']: add(sfx,t+k,crunch(),0.3); k+=0.36
    elif ty=='bells': add(sfx,t,bells(),0.13)
    elif ty=='siren': add(sfx,t,siren(e['d']),0.05)
    elif ty in('glass','glass2'):
        for i in range(e['n']): add(sfx,t+i*0.21,glass(),0.55 if ty=='glass' else 0.3)
# --- ep13: doors, lights, footsteps ---
def bulb():                      # light switching on: click + warm two-note ping
    n=int(0.7*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*880*t)+0.6*np.sin(2*np.pi*1320*t))*np.exp(-t*7)*0.5+np.convolve(rng.standard_normal(n),np.ones(3)/3,'same')*np.exp(-t*160)
def buzzph():
    n=int(0.75*SR); t=np.arange(n)/SR; return np.sign(np.sin(2*np.pi*150*t))*((t%0.38)<0.26)*0.5
def lock():
    y=np.zeros(int(0.4*SR))
    for d in (0,0.11):
        n=int(0.09*SR); t=np.arange(n)/SR; j=int(d*SR); y[j:j+n]+=np.convolve(rng.standard_normal(n),np.ones(4)/4,'same')*np.exp(-t*70)+np.sin(2*np.pi*240*t)*np.exp(-t*50)
    return y
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='bulb': add(sfx,t,bulb(),0.32); add(sfx,t,kick(),0.35)
    elif ty=='off': add(sfx,t,lock(),0.4)
    elif ty=='buzz': add(sfx,t,buzzph(),0.16)
    elif ty=='lock': add(sfx,t,lock(),0.5)
    elif ty=='thud': add(sfx,t,kick(),1.0); add(sfx,t,step(),0.8)
    elif ty=='creakdoor': add(sfx,t,creak(0.8),0.16)
    elif ty=='creak': add(sfx,t+0.05,creak(0.9),0.28)
    elif ty=='knock':
        for i in range(e['n']): add(sfx,t+i*0.21,knock(),0.45)
    elif ty in('steps','run'):
        k=0.0; dt=0.46 if ty=='steps' else 0.21
        while k<e['d']: add(sfx,t+k,step(),0.4); k+=dt
# --- ep14: balloons ---
def squeak(f0=900):              # fingers on rubber
    n=int(0.13*SR); t=np.arange(n)/SR; f=f0*(1+0.5*np.sin(np.pi*t/0.13))+60*np.sign(np.sin(2*np.pi*70*t)); x=np.sin(2*np.pi*np.cumsum(f)/SR); return (x+0.4*np.sign(x))*np.sin(np.pi*t/0.13)**1.5
def balpop():
    n=int(0.5*SR); t=np.arange(n)/SR; return rng.standard_normal(n)*np.exp(-t*60)*2.2+np.sin(2*np.pi*np.cumsum(np.linspace(300,60,n))/SR)*np.exp(-t*22)*1.4+np.convolve(rng.standard_normal(n),np.ones(25)/25,'same')*np.exp(-t*7)
def stretch(dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=np.linspace(240,620,n)*(1+0.05*np.sign(np.sin(2*np.pi*27*t))); return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.35*np.sin(np.pi*t/dur)
def ha(f0):                      # hollow rubbery laugh syllable
    n=int(0.15*SR); t=np.arange(n)/SR; f=np.linspace(f0*1.25,f0*0.8,n); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+0.6*np.sin(2*ph)+0.45*np.sin(3.02*ph)+0.3*np.sin(5*ph))*np.sin(np.pi*t/0.15)**0.8
def bigstep():
    n=int(0.5*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(95,38,n))/SR)*np.exp(-t*9)*1.5+np.convolve(rng.standard_normal(n),np.ones(14)/14,'same')*np.exp(-t*30)*1.5
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='squeak':
        for i in range(e['n']): add(sfx,t+i*0.16,squeak(780+170*((i*5)%4)),0.13)
    elif ty=='snip': add(sfx,t,click(),0.75)
    elif ty=='pop': add(sfx,t,balpop(),1.0)
    elif ty=='stretch': add(sfx,t,stretch(e['d']),0.14)
    elif ty=='laugh':
        for i in range(e['n']): add(sfx,t+i*0.17,ha(185-9*i),0.2)
    elif ty=='bigstep': add(sfx,t,bigstep(),0.75)
    elif ty=='glassdrag':
        k=0.0
        while k<e['d']: add(sfx,t+k,squeak(1500-300*k),0.07); k+=0.12
    elif ty=='drag': add(sfx,t,wind(e['d'])*np.sin(np.pi*np.arange(int(e['d']*SR))/int(e['d']*SR)),0.25)
# --- ep15: zipper, humming ---
def zipfx(dur):                  # metal teeth: fast rising ticks + buzz
    n=int(dur*SR); t=np.arange(n)/SR; f=np.linspace(55,150,n); ph=np.cumsum(f)/SR; x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(4)/4,'same'); tick=np.exp(-(ph%1)*7); car=np.sin(2*np.pi*np.cumsum(np.linspace(1500,3400,n))/SR)
    return (x*0.9+car*0.45)*tick*np.minimum(1,t/0.02)*np.minimum(1,(dur-t)/0.05)
def hum(dur):                    # mom humming: soft closed-mouth lullaby
    x=np.zeros(int(dur*SR)); notes=[69,72,76,74,72,69,71,67]; L=0.36
    for i in range(int(dur/L)):
        n=int(L*1.12*SR); t=np.arange(n)/SR; f=mid(notes[i%8])*(1+0.008*np.sin(2*np.pi*5.5*t)); ph=2*np.pi*np.cumsum(f)/SR; y=(np.sin(ph)+0.35*np.sin(2*ph)+0.12*np.sin(3*ph))*np.sin(np.pi*np.clip(t/(L*1.12),0,1))**0.5; j=int(i*L*SR); x[j:j+n]+=y[:len(x)-j]
    return x
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='zipfx': add(sfx,t,zipfx(e['d']),0.32)
    elif ty=='hum': add(sfx,t,hum(e['d']),0.13)
    elif ty=='whoosh': add(sfx,t,whoosh(e['d'],60,6),0.6)
# --- ep16: clock ticks, giggle ---
def tick16():
    n=int(0.06*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*2100*t)+0.6*np.sin(2*np.pi*3300*t))*np.exp(-t*110)
def gig(f0):                     # small breathy "hee"
    n=int(0.1*SR); t=np.arange(n)/SR; f=np.linspace(f0*1.18,f0*0.9,n); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+0.35*np.sin(2*ph)+0.15*np.sin(3*ph)+0.12*rng.standard_normal(n))*np.sin(np.pi*t/0.1)
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='tick': add(sfx,t,tick16(),0.4)
    elif ty=='giggle':
        for i in range(e['n']): add(sfx,t+i*0.125,gig(620-28*i+40*(i%2)),0.17)
# --- ep17: candles lighting, a flame going out, wax drips and squish ---
def ignite():
    n=int(0.28*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); x=np.convolve(x,np.ones(7)/7,'same'); return x*np.minimum(1,t/0.03)*np.exp(-t*14)*2.0+np.sin(2*np.pi*(1500+900*t)*t)*np.exp(-t*30)*0.25
def snuff():
    n=int(0.6*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); x=x-np.convolve(x,np.ones(5)/5,'same'); return x*np.minimum(1,t/0.02)*np.exp(-t*7)
def drip17():
    n=int(0.35*SR); t=np.arange(n)/SR; f=420+900*np.exp(-t*38)+500*t; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*16)+0.5*np.sin(2*np.pi*110*t)*np.exp(-t*22)
def squish():
    n=int(0.3*SR); t=np.arange(n)/SR; x=np.convolve(rng.standard_normal(n),np.ones(18)/18,'same')*3; return x*(0.6+0.4*np.sign(np.sin(2*np.pi*(34+60*t)*t)))*np.sin(np.pi*t/0.3)**0.7
for e in ev['events']:
    t=e['t']; ty=e['type']
    if ty=='ignite': add(sfx,t,ignite(),0.3)
    elif ty=='snuff': add(sfx,t,snuff(),0.22)
    elif ty=='drip': add(sfx,t,drip17(),0.6)
    elif ty=='squish': add(sfx,t,squish(),0.35)
# --- ep18: party crowd ---
def cheer(dur):                  # many "woo" voices + claps + a party horn
    n=int(dur*SR); x=np.zeros(n)
    for i in range(16):
        L=0.5+0.6*rng.random(); k=int(L*SR); t=np.arange(k)/SR; f=rng.uniform(260,620)*(1+0.35*np.sin(np.pi*t/L))+6*np.sin(2*np.pi*6*t); ph=2*np.pi*np.cumsum(f)/SR
        y=(np.sin(ph)+0.5*np.sin(2*ph)+0.25*np.sin(3*ph)+0.25*rng.standard_normal(k))*np.sin(np.pi*t/L); 
        for rep in range(max(1,int(dur/1.1))):
            j=int((rep*1.1+0.6*rng.random())*SR)
            if j<n: x[j:j+k]+=y[:n-j]*rng.uniform(0.4,1)
    for i in range(int(dur*26)):
        j=int(rng.random()*n); k=int(0.03*SR); y=rng.standard_normal(k)*np.exp(-np.arange(k)/SR*130); x[j:j+k]+=1.6*y[:n-j]
    t=np.arange(int(0.55*SR))/SR; h=np.sign(np.sin(2*np.pi*np.cumsum(np.interp(t,[0,0.12,0.55],[330,470,455]))/SR))*np.minimum(1,t/0.03)*np.minimum(1,(0.55-t)/0.05); m=min(n,len(h)); x[:m]+=1.3*h[:m]
    tt=np.arange(n)/SR; return x*np.minimum(1,tt/0.1)*np.minimum(1,(dur-tt)/0.12)
for e in ev['events']:
    if e['type']=='cheer': add(sfx,e['t'],cheer(e['d']),0.055)
for t0 in ev['shots'][1:]: add(sfx,t0,whoosh(0.16,20,3),0.1)
# --- voice ---
def readwav(p):
    w=wave.open(p); sr=w.getframerate(); ch=w.getnchannels(); d=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0
    if ch==2: d=d.reshape(-1,2).mean(1)
    return np.interp(np.arange(0,len(d)*SR/sr)/SR*sr, np.arange(len(d)), d)
LEAD=json.load(open(f'{V}/lead.json'))
VO=[(v['id'],v['t']) for v in ev['vo']]
duck=np.ones(N)
for id_,t0 in VO:
    x=readwav(f'{V}/{id_}.wav'); x=x/np.abs(x).max(); t0=t0-LEAD.get(id_,0); add(vo,t0,x,0.95)
    duck[int((t0-0.1)*SR):int((t0+len(x)/SR+0.15)*SR)]=0.35
duck=np.convolve(duck,np.ones(2205)/2205,'same')
song=readwav('music/song_raw.wav')[:int(23.3*SR)]  # skip the louder last section
L=len(song); XF=int(2.0*SR); trk=song.copy()
while len(trk)<N:   # loop the song with a 1.5s crossfade
    r=np.linspace(0,1,XF); tail=trk[-XF:]*(1-r)+song[:XF]*r
    trk=np.concatenate([trk[:-XF],tail,song[XF:]])
F=np.fft.rfft(trk[:N]); fq=np.fft.rfftfreq(N,1/SR); F*=1/np.sqrt(1+(fq/4000)**4); trk=np.fft.irfft(F,N); trk/=np.sqrt((trk**2).mean())+1e-9
vrms=np.sqrt((vo[vo!=0]**2).mean())
sduck=np.ones(N)
for idx in np.where(np.abs(vo)>0)[0][::441]: pass
act=np.convolve((np.abs(vo)>0.003).astype(float),np.ones(int(0.25*SR)),'same')>0
sduck=np.where(act,0.45,1.0); sduck=np.convolve(sduck,np.ones(4410)/4410,'same')
songfade=np.ones(N); a2,b2=int((DUR-0.25)*SR),int(DUR*SR); songfade[a2:b2]=np.linspace(1,0,b2-a2); songfade[b2:]=0
SONG_G=float(__import__('os').environ.get('SONG_G','0.95'))
VOS=sorted(v['t'] for v in ev['vo']); D0,D1=VOS[1],VOS[5]
nightg=np.full(N,0.85)  # owner 2026-12-21: creepy music louder
for e in ev['events']:
    if e['type']=='pop': i=int(e['t']*SR); nightg[i:i+int(0.8*SR)]=0.15; nightg=np.convolve(nightg,np.ones(1764)/1764,'same')  # music drops out at the pop
mix=trk*vrms*SONG_G*sduck*songfade*nightg+sfx*np.clip(duck+0.3,0,1)+vo
fade=np.ones(N); fade[-int(0.25*SR):]=np.linspace(1,0,int(0.25*SR)); mix*=fade
mix=np.tanh(mix*1.15)*0.92
w=wave.open(f'{W}/soundtrack.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
