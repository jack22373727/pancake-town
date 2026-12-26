# line-broken transcript (Scribe start times; ends are filled in) -> words_raw.txt + lines.json
import json
T='''You .12 didn't .18 come .4 in .54 alone .64 =1.02
In 1.26 this 1.36 town 1.54 =1.78
every 1.94 front 2.24 door 2.46 has 2.7 lights 2.94 above 3.2 it 3.42 =3.52
One 3.82 light 4 for 4.24 every 4.44 person 4.72 inside 4.98 =5.44
Mom 5.7 =6.02
dad 6.26 =6.56
baby 6.82 =7.1
three 7.36 lights 7.6 =7.94
Nobody 8.22 home 8.52 =8.76
no 9.12 lights 9.3 =9.64
And 9.9 the 10 lights 10.12 are 10.4 never 10.64 wrong 10.9 =11.3
I'm 11.64 Nora 11.8 =12.1
I 12.4 just 12.5 closed 12.66 at 12.9 the 12.98 movie 13.08 theater 13.28 =13.54
It's 13.76 midnight 13.96 =14.32
and 14.56 my 14.66 backpack 14.84 feels 15.32 so 15.74 heavy 16.14 =16.5
Mom's 16.72 on 16.96 the 17.04 night 17.12 shift 17.32 =17.58
so 17.76 our 17.86 house 17.98 is 18.2 empty 18.36 =18.66
Zero 18.98 lights 19.32 =19.64
Good 19.96 =20.2
I 20.52 walk 20.62 in 20.88 =21.04
I 21.36 lock 21.46 the 21.68 door 21.78 =22.04
then 22.34 my 22.48 doorbell 22.64 camera 23.06 buzzes 23.4 =23.8
I 24.04 check 24.12 the 24.26 picture 24.36 =24.62
It's 24.86 my 25 front 25.14 door 25.36 =25.62
two 25.86 lights 26.08 =26.38
I 26.68 text 26.76 mom 27 =27.24
are 27.46 you 27.62 home 27.72 =27.92
She 28.2 says 28.34 =28.54
no 28.78 honey 29.02 I'm 29.32 at 29.42 work 29.54 =29.78
Follow 30.02 and 30.44 go 30.56 count 30.74 your 31 lights 31.22 =31.54
I 31.82 drop 31.9 my 32.1 backpack 32.24 =32.66
I 32.9 grab 32.98 a 33.16 flashlight 33.24 =33.72
Kitchen 33.94 nobody 34.48 =34.82
Closet 35.04 nobody 35.7 =36.06
Under 36.3 the 36.5 bed 36.6 nobody 37.22 =37.64
I 37.86 check 37.94 the 38.1 camera 38.22 again 38.52 =38.82
Still 39.18 two 39.62 =39.9
The 40.12 floor 40.26 creaks 40.62 =41.06
right 41.42 behind 41.62 me 41.96 =42.1
I 42.34 spin 42.5 around 42.68 =43.04
Nothing's 43.3 there 43.66 =43.9
It 44.16 creaks 44.32 again 44.6 =44.92
behind 45.18 me 45.54 again 45.76 =46.24
so 46.56 I 46.74 run 46.94 =47.26
I'm 47.54 out 47.64 the 47.78 door 47.88 =48.14
I'm 48.38 in 48.48 the 48.56 street 48.66 =48.92
I 49.16 look 49.24 back 49.4 to 49.56 see 49.68 its 49.78 light 49.96 =50.16
but 50.3 there's 50.4 no 50.62 light 50.82 =51.06
Zero 51.38 =51.72
It 51.92 was 52 never 52.14 in 52.36 my 52.46 house 52.62 =52.9
It 53.16 came 53.3 home 53.52 with 53.74 me 54 =54.2
and 54.42 my 54.52 backpack's 54.68 still 55.14 on 55.3 the 55.38 kitchen 55.46 floor 55.76 =56.06
So 56.32 why 56.48 do 56.62 my 56.72 shoulders 56.88 still 57.3 feel 57.56 heavy 57.84 =58.18
I 58.44 bang 58.58 on 58.82 Mrs. 58.92 Bell's 59.16 door 59.46 =59.74
She 59.98 lives 60.12 alone 60.32 =60.7
One 61.06 light 61.3 =61.58
She 61.84 pulls 61.98 me 62.18 inside 62.3 =62.72
then 62.96 she 63.1 looks 63.24 up 63.5 =63.62
One 63.84 =64.1
two 64.36 =64.64
three 64.96 =65.28
She 65.52 stares 65.68 right 66.02 over 66.2 my 66.34 shoulder 66.5 =66.82
and 67.06 she 67.16 whispers 67.3 =67.7'''
W=[];L=[]
for n,l in enumerate(T.split('\n')):
    b,e=l.split(' ='); p=b.split(); ws=[[p[i],float(p[i+1])] for i in range(0,len(p),2)]
    L.append({'id':f'l{n+1:02d}','words':[len(W),len(W)+len(ws)-1]})
    for i,w in enumerate(ws): W.append(f"{w[0]} {w[1]} {ws[i+1][1]-0.02 if i+1<len(ws) else float(e):.3f}")
print(len(W),len(L)); open('words_raw.txt','w').write('|'.join(W)); json.dump(L,open('lines.json','w'))
