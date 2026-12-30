# Scribe words (scribe.json) + the script's line breaks -> words_raw.txt + lines.json
import json
W=json.load(open('scribe.json'))
L='''My cake says I die tonight|And he's already here|In this town|your birthday candles light themselves|One for every birthday you have left|My twin sister Skye got 80|I got one|This one|And when it burns out|the Wax Man takes you|He's at the window|smiling|Skye can't stop crying|But there is a way out|Steal a candle from someone else's cake|You live|They lose a year|She has 80|She'd never know|Would you take one|Follow and decide fast|He's in the house|Drip drip|Wax on the stairs|My flame's shrinking|I reach for Skye's cake|my hands shaking|But I can't|She's my sister|A cold hand grabs my cake|Then he stops|He lets go|Am I safe|No|He wipes the frosting off my name|There's another name under it|Skye|This was never my cake|I look at her hands|Frosting|She swapped them|She says|I'm sorry|I was scared|One spark left|The Wax Man leans in|He asks|Whose cake is it|Skye looks at me|I look at Skye|and I say'''.split('|')
i=0;out=[]
for n,l in enumerate(L):
    ws=l.split()
    for w,g in zip(ws,W[i:]): assert g[0].strip('.,?!"')==w,(w,g)
    out.append({'id':f'l{n+1:02d}','words':[i,i+len(ws)-1]}); i+=len(ws)
assert i==len(W)
open('words_raw.txt','w').write('|'.join(f'{a.strip(chr(34))} {b} {c}' for a,b,c in W)); json.dump(out,open('lines.json','w')); print(len(W),len(out))
