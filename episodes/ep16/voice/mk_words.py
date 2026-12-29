# line-broken transcript (Scribe word starts; "=" is the line's end) -> words_raw.txt + lines.json
import json
T='''There's .08 two .38 of .58 her .7 =.88
Both 1.16 on 1.4 my 1.54 porch 1.74 =2.1
Both 2.42 crying 2.78 =3.28
In 3.5 this 3.6 town 3.8 =4.06
sometimes 4.34 a 4.74 person 4.84 comes 5.12 home 5.34 twice 5.6 =6.02
One's 6.34 real 6.64 =6.94
One's 7.28 not 7.62 =7.94
And 8.16 you 8.28 can 8.34 only 8.5 let 8.72 one 9 in 9.22 =9.44
Pick 9.68 wrong 9.88 =10.24
and 10.5 the 10.62 real 10.74 one's 11.02 gone 11.32 forever 11.66 =12.1
My 12.34 sister 12.5 Lila 12.8 looks 13.12 at 13.3 me 13.42 and 13.8 says 13.96 =14.18
Jace 14.46 please 15.18 =15.72
it's 15.96 me 16.2 =16.6
The 16.76 other 16.9 Lila 17.1 says 17.42 =17.66
no 17.96 =18.3
it's 18.62 me 18.94 =19.4
Same 19.6 hair 19.88 =20.14
Same 20.5 sweater 20.8 =21.1
Same 21.48 voice 21.86 =22.3
The 22.52 clock 22.64 says 22.94 eleven 23.16 fifty-nine 23.5 =24.14
At 24.4 midnight 24.56 =24.94
the 25.18 door 25.34 opens 25.68 by 26.04 itself 26.22 =26.78
Left 27.08 or 27.64 right 27.88 =28.16
Follow 28.42 and 29.02 pick 29.24 one 29.54 =29.78
Now 30.16 =30.58
So 30.9 I 31.06 ask 31.16 something 31.36 only 31.7 Lila 32 would 32.28 know 32.46 =32.66
What 32.9 do 33.08 I 33.26 do 33.36 every 33.56 night 33.78 =34.1
The 34.2 right 34.3 one 34.5 cries 34.66 =35.06
I 35.3 don't 35.42 know 35.56 =35.9
The 36 left 36.08 one 36.3 says 36.46 =36.72
you 36.96 check 37.16 your 37.34 closet 37.46 =37.86
Twice 38.1 =38.52
And 38.8 you 38.9 sleep 39.04 with 39.22 the 39.34 light 39.46 on 39.7 =40.02
That's 40.16 her 40.48 =40.8
I 41.06 pull 41.18 her 41.3 in 41.48 =41.66
I 41.94 slam 42.12 the 42.46 door 42.58 =42.88
Midnight 43.18 =43.6
Outside 43.92 =44.44
the 44.66 other 44.76 one 44.92 stops 45.08 crying 45.4 =45.8
She 45.98 says 46.14 =46.42
Jace 46.72 =47.2
I 47.5 never 47.56 knew 47.76 that 47.98 =48.3
My 48.42 stomach 48.62 drops 48.98 =49.44
Then 49.66 who's 49.8 been 50 watching 50.2 me 50.54 sleep 50.76 =51.14
Behind 51.36 me 51.7 Lila 52.08 giggles 52.4 =52.8
Headlights 53.04 =53.56
Mom's 53.86 home 54.18 =54.46
She 54.68 sees 54.84 Lila 55.06 outside 55.36 =55.92
Then 56.16 she 56.32 sees 56.46 Lila 56.7 in 57 the 57.08 window 57.2 =57.56
waving 57.84 =58.24
And 58.5 Mom 58.64 whispers 58.88 =59.34'''
W=[];L=[]
for n,l in enumerate(T.split('\n')):
    b,e=l.split(' ='); p=b.split(); ws=[[p[i],float(p[i+1])] for i in range(0,len(p),2)]
    L.append({'id':f'l{n+1:02d}','words':[len(W),len(W)+len(ws)-1]})
    for i,w in enumerate(ws): W.append(f"{w[0]} {w[1]} {ws[i+1][1]-0.02 if i+1<len(ws) else float(e):.3f}")
print(len(W),len(L)); open('words_raw.txt','w').write('|'.join(W)); json.dump(L,open('lines.json','w'))
