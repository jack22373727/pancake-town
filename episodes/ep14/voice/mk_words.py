# line-broken transcript (Scribe word starts; "=" is the line's end) -> words_raw.txt + lines.json
import json
T='''The .12 balloon .22 just .56 blinked .82 =1.24
In 1.52 this 1.62 town 1.78 =2.02
if 2.22 a 2.32 red 2.4 balloon 2.58 ties 2.9 itself 3.12 to 3.4 your 3.48 wrist 3.6 =3.82
you're 4.06 gone 4.36 by 4.72 sunrise 4.92 =5.42
You 5.7 can't 5.8 lose 6.06 it 6.28 =6.36
you 6.54 can't 6.66 outrun 6.82 it 7.16 =7.24
and 7.44 nobody 7.68 ever 8.14 comes 8.36 back 8.62 =8.88
Last 9.18 week 9.46 it 9.72 took 9.84 my 10 brother 10.16 Leo 10.48 =10.8
Tonight 11.04 it 11.58 picked 11.7 my 11.92 best 12.14 friend 12.42 Ivy 12.86 =13.14
She 13.4 says 13.56 =13.74
Dax 14 I 14.72 don't 14.78 wanna 14.98 go 15.26 =15.6
So 15.88 I 16.02 grab 16.1 the 16.36 scissors 16.46 =16.82
Snip 17.26 =17.54
The 17.7 string 17.88 grows 18.18 back 18.5 =18.76
I 19.02 cut 19.14 it 19.28 again 19.38 =19.74
It 20.02 grows 20.18 back 20.5 faster 20.84 =21.28
and 21.56 the 21.66 balloon 21.74 turns 22.2 around 22.48 =23.06
and 23.1 stares 23.44 at 23.86 me 24.1 =24.38
Then 24.7 footsteps 25.16 =25.66
on 25.96 the 26.16 roof 26.32 =26.6
Follow 26.78 and 27.36 never 27.64 take 27.94 a 28.1 free 28.2 balloon 28.4 =28.8
A 29.08 long 29.24 white 29.66 hand 29.96 slides 30.38 down 30.88 the 31.08 window 31.18 =31.54
It's 31.84 him 32.1 =32.38
the 32.7 balloon 32.82 man 33.28 =33.58
ten 33.86 feet 34.18 tall 34.48 =34.84
big 35.24 painted 35.64 smile 36.1 =36.48
and 36.76 his 36.86 head 37.04 is 37.24 a 37.34 balloon 37.4 too 37.84 =38.14
The 38.38 window 38.52 flies 38.92 open 39.32 =39.58
He 39.82 grabs 40 Ivy's 40.46 string 40.84 =41.14
and 41.38 he 41.5 pulls 41.76 =42.28
She 42.58 slides 42.84 across 43.26 the 43.58 floor 43.72 =44.08
I 44.36 grab 44.48 her 44.74 legs 44.9 =45.24
I 45.52 can't 45.64 hold 45.86 on 46.14 =46.34
so 46.58 I 46.72 do 46.8 the 46.92 one 47.14 thing 47.38 nobody's 47.72 ever 48.2 tried 48.44 =48.84
I 49.16 grab 49.32 a 49.66 pin 49.84 =50.18
The 50.36 balloon 50.48 shakes 50.98 its 51.26 head 51.44 =51.72
No 52.12 =52.42
No 52.82 =53.14
No 53.56 =53.94
And 54.3 I 54.48 pop 54.72 it 55 =55.14
Ivy 55.58 drops 55.78 =56.12
The 56.4 balloon 56.5 man 56.76 stops 56.98 =57.3
and 57.52 he 57.6 starts 57.7 laughing 58.08 =58.5
because 58.74 that 59.02 balloon 59.18 didn't 59.52 go 59.72 pop 59.92 =60.18
It 60.48 said 60.64 my 60.88 name 61.18 =61.5
in 61.76 my 61.88 brother's 62.1 voice 62.5 =62.84
I 63.16 look 63.22 up 63.38 at 63.48 all 63.58 his 63.7 other 63.82 balloons 63.98 =64.38
They've 64.62 all 64.8 got 64.92 faces 65.16 =65.6
The 65.88 mailman 66 =66.5
my 66.74 teacher 66.96 =67.3
the 67.54 girl 67.66 next 67.88 door 68.12 =68.4
They 68.72 were 68.84 never 69.1 picking 69.38 us 69.7 =69.86
They 70.16 were 70.32 warning 70.64 us 71.08 =71.32
Now 71.66 he's 71.86 one 72.06 balloon 72.22 short 72.56 =72.84
and 73.1 he 73.2 points 73.34 at 73.6 me 73.82 =74.06
My 74.3 feet 74.48 leave 74.72 the 74.92 floor 75.06 =75.38
My 75.6 hands 75.78 turn 76.08 red 76.36 =76.64
I 76.94 try 77.06 to 77.24 scream 77.42 =77.84
Nothing 78.26 =78.64
Next 78.88 thing 79.08 I 79.28 know 79.36 =79.54
I'm 79.8 tied 80 to 80.28 Ivy's 80.5 wrist 80.84 =81.22
All 81.5 I 81.66 can 81.74 do 81.9 is 82.04 blink 82.24 =82.58
And 82.84 Ivy 83.06 whispers 83.3 =83.74'''
W=[];L=[]
for n,l in enumerate(T.split('\n')):
    b,e=l.split(' ='); p=b.split(); ws=[[p[i],float(p[i+1])] for i in range(0,len(p),2)]
    L.append({'id':f'l{n+1:02d}','words':[len(W),len(W)+len(ws)-1]})
    for i,w in enumerate(ws): W.append(f"{w[0]} {w[1]} {ws[i+1][1]-0.02 if i+1<len(ws) else float(e):.3f}")
print(len(W),len(L)); open('words_raw.txt','w').write('|'.join(W)); json.dump(L,open('lines.json','w'))
