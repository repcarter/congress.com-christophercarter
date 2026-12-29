# Builds index.html from page.html, images/ and the forms in v1/page.html. Needs Pillow and numpy.
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import base64,io,math,re
from PIL import Image
import numpy as np
U='images/'
def uri(im,fmt='WEBP',**k):
    b=io.BytesIO();im.save(b,fmt,**({'quality':84}|k));return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
def o(n):return Image.open(U+n+'.png')
def w(im,W):return im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
def matte(im):
    a=np.asarray(im.convert('RGB')).astype(float);bg=np.median(a[:12].reshape(-1,3),0)
    al=np.clip((np.abs(a-bg).max(2)-22)/110,0,1)[...,None]
    rgb=np.where(al>0,(a-bg*(1-al))/np.maximum(al,.01),0).clip(0,255)
    return Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA')
logo=w(matte(o('logo')).crop((532,227,990,822)),229)
L=np.asarray(logo).astype(float);t=np.clip((L[...,0]-6)/(208-6),0,1)[...,None]
light=Image.fromarray(np.dstack([np.array([248,242,232])*(1-t)+np.array([208,30,42])*t,L[...,3:]]).astype('uint8'),'RGBA')
def icon(n,S,pad,r):
    im=Image.new('RGBA',(S*4,S*4),(0,0,0,0));from PIL import ImageDraw
    if r is not None:ImageDraw.Draw(im).rounded_rectangle((0,0,S*4-1,S*4-1),r*4,fill=(248,242,232,255))
    big=matte(o('logo')).crop((532,227,990,822));H=round(S*4*(1-2*pad));W=round(H*big.width/big.height)
    big=big.resize((W,H),Image.LANCZOS);im.alpha_composite(big,((S*4-W)//2,(S*4-H)//2))
    im=im.resize((S,S),Image.LANCZOS);(im if r is None else im.convert('RGB')).save(n,optimize=True)
icon('favicon.png',96,0,None);icon('apple-touch-icon.png',180,.15,0)
V=dict(LOGOL=uri(light,'PNG',optimize=True),LOGO=uri(logo,'PNG',optimize=True),
 GFX=uri(o('gfx').crop((387,139,1252,919)),quality=88),
 M4A=uri(w(matte(o('medicare-for-all')).crop((66,50,1480,955)),1100)),
 CAP=uri(w(o('house-democrats').convert('RGB').crop((64,380,1482,1640)),1000)),
 PORT=uri(w(o('portrait').convert('RGB'),1000)),
 ARCH=uri(w(o('arch').convert('RGB'),1800)),
 CARD=uri(w(o('singercare-card').convert('RGB'),1200)),
 WIN=uri(w(o('projected-winner').convert('RGB'),1200)),
 CFC=uri(w(o('carter-for-congress').convert('RGB'),900)),
 WORD=uri(w(o('wordmark').convert('RGB').crop((102,280,1152,980)),900)))
import random
random.seed(5)
def row(base,lo,hi,c,win=None):
    x=-10;t=''
    while x<1000:
        ww=random.randint(60,115);y=base-random.randint(lo,hi)
        t+=f'<path d="M{x} {y}h{ww}V1000H{x}z" fill="{c}"/>'
        if win:t+=''.join(f'<path d="M{a} {b}h9v14h-9z" fill="{win}"/>' for b in range(y+22,900,34) for a in range(x+12,x+ww-14,22) if random.random()<.5)
        x+=ww+random.choice([0,6,12])
    return t
esb='<path d="M90 1000V520h22V440h20V250h22V205h18V170l12-22 4-88h4l4 88 12 22v35h18v45h22v190h20v80h22V1000z" fill="#b01520"/>'
V['RAYS']='<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+row(900,280,560,'#bd1824')+esb+row(960,120,330,'#8f0f19','#f8f2e8')+'</svg>'
old=open('v1/page.html').read()
for _x in ('<div class="item"><h3>Intern</h3><p>Supports the team while learning how the office works.</p></div>','<option>Intern</option>'):
    assert _x in old
    old=old.replace(_x,'')
def disc(s,p,hint):
    f=re.compile(r'<label for="%s-user">.*?</label>'%p,re.S);assert len(f.findall(s))==1
    return f.sub(lambda m:m[0]+f'<label for="{p}-disc">Discord username<input id="{p}-disc" name="Discord username" required maxlength="80" autocomplete="off"></label>',s)
NONE='Write None if you don’t have one.'
def sec(n):
    s=old[old.index(f'<section data-p="{n}"'):];s=s[:s.index('</section>')+10]
    s=s.replace('Congressman-elect','Congressman').replace('class="band title"','class="title pad"').replace('class="band mist"','class="band pad" style="background:#efe5d3"').replace('class="band"','class="band pad"').replace('class="in two"','class="in two top"')
    return s
ap=sec('apply').replace('<div class="grid">','<div class="cov">')
ap=disc(ap,'a','So the office can reach you about your application. '+NONE)
x='Never include your real name, age, address, school or contact details.';assert x in ap
ap=ap.replace(x,'Apart from the usernames the form asks for, never include your real name, age, address, school or contact details.')
do=sec('door').replace('<div class="plate">','<div class="plate"><img src="@@LOGO@@" alt="" width="458" height="595">')
do=disc(do,'d','For the office only. It is not shown on the note. '+NONE)
c=disc(sec('contact'),'f','So the office can reply. '+NONE);V['CFORM']=re.search(r'<form.*?</form>',c,re.S)[0]
js=open('forms.js').read()
V['FORMJS']=js;V['HOT']=old[old.index('<script type="module">const h=self'):old.rindex('</body>')]
h=open('page.html').read().replace('@@APPLY@@',ap).replace('@@DOOR@@',do)
h=h.replace('@@CFORM@@',V['CFORM'])
VIA='<p style="font-size:16px">This goes to Christopher’s office through Formspree, an outside form service.</p>'
B='<div><button class="btn">'
for _a,_b in (('Complete the form, copy it and send it to Christopher in the roleplay community.','Complete the form and press Send application.'),
    (B+'Prepare application',VIA+B+'Send application'),(B+'Prepare note',VIA+B+'Send note'),(B+'Prepare message',VIA+B+'Send message')):
    assert h.count(_a)==1,_a
    h=h.replace(_a,_b)
for k,v in V.items():h=h.replace(f'@@{k}@@',v)
assert '@@' not in h, re.findall('@@.{20}',h)
open('index.html','w').write(h);print(len(h),{k:len(v) for k,v in V.items()})
