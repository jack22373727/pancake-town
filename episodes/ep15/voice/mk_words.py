# line-broken transcript (Scribe word starts; "=" is the line's end) -> words_raw.txt + lines.json
import json
T='''My .16 mom .32 has .58 a .74 zipper .9 =1.22
on 1.52 the 1.64 back 1.78 of 2 her 2.08 neck 2.26 =2.54
In 2.84 this 2.96 town 3.14 =3.4
some 3.7 people 3.9 aren't 4.26 people 4.54 =4.84
they're 5.06 costumes 5.28 =5.92
and 6.2 if 6.3 you 6.38 ever 6.52 find 6.74 the 6.96 zipper 7.08 =7.34
you 7.64 do 7.84 not 8.16 pull 8.56 it 8.76 =8.9
She's 9.14 making 9.32 dinner 9.6 =9.86
She's 10.12 humming 10.32 =10.62
I 10.92 look 11 closer 11.2 =11.58
and 11.88 the 12 zipper 12.22 moves 12.74 =13.3
So 13.6 I 13.74 text 13.86 my 14.08 dad 14.26 =14.56
Mom 14.88 has 15.36 a 15.56 zipper 15.74 =16.1
He 16.36 texts 16.5 back 16.82 =17.04
stay 17.3 calm 17.64 =17.94
I'm 18.2 coming 18.4 home 18.68 =18.98
The 19.2 front 19.32 door 19.56 opens 19.82 =20.22
Dad 20.58 hugs 20.9 me 21.18 =21.32
He 21.56 says 21.7 =21.94
you're 22.24 safe 22.52 now 22.84 Wren 23.08 =23.34
Then 23.66 he 23.82 bends 23.98 down 24.28 to 24.52 tie 24.68 his 24.9 shoe 25.12 =25.4
Zipper 25.78 =26.14
I 26.6 run 26.7 upstairs 26.86 =27.38
I 27.64 lock 27.74 my 27.96 door 28.12 =28.4
Follow 28.64 and 29.12 go 29.24 check 29.42 your 29.64 mom's 29.76 neck 30.08 =30.32
Knock 30.48 knock 30.74 =31.02
Wren 31.22 honey 31.62 open 32 up 32.26 =32.4
The 32.56 lock 32.7 turns 33 by 33.34 itself 33.48 =34
Mom 34.28 walks 34.58 in 34.94 =35.1
smiling 35.5 =36
She 36.26 turns 36.44 around 36.7 and 37.04 says 37.2 =37.44
go 37.7 ahead 37.88 =38.2
pull 38.5 it 38.7 =38.86
My 39.16 hand's 39.36 shaking 39.72 =40.14
One 40.5 inch 40.7 =40.96
two 41.34 =41.64
and 41.94 inside 42.18 =42.76
there's 43.08 another 43.3 face 43.86 =44.26
It 44.58 says 44.72 =44.96
sweetie 45.24 =45.66
who 45.94 do 46.08 you 46.18 think 46.32 zipped 46.64 you 47.02 up 47.26 =47.42
I 47.64 reach 47.74 behind 47.98 my 48.3 neck 48.5 =48.78
It's 49.06 cold 49.32 =49.8
It's 50 metal 50.34 =50.66
That 50.94 was 51.12 twenty 51.36 years 51.72 ago 52 =52.3
Now 52.6 I'm 52.88 making 53.04 dinner 53.38 =53.64
I'm 53.9 humming 54.1 =54.42
and 54.68 my 54.8 daughter's 55 staring 55.46 at 55.78 my 55.9 neck 56.12 =56.38
and 56.64 she's 56.78 thinking 57 =57.34'''
W=[];L=[]
for n,l in enumerate(T.split('\n')):
    b,e=l.split(' ='); p=b.split(); ws=[[p[i],float(p[i+1])] for i in range(0,len(p),2)]
    L.append({'id':f'l{n+1:02d}','words':[len(W),len(W)+len(ws)-1]})
    for i,w in enumerate(ws): W.append(f"{w[0]} {w[1]} {ws[i+1][1]-0.02 if i+1<len(ws) else float(e):.3f}")
print(len(W),len(L)); open('words_raw.txt','w').write('|'.join(W)); json.dump(L,open('lines.json','w'))
