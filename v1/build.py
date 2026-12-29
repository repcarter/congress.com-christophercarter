# Builds the first version of the site. Needs Pillow.
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import glob,base64,io,random
from PIL import Image
U='../images/'
def uri(im,fmt,**k):
    b=io.BytesIO();im.save(b,fmt,**k);return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
g=uri(Image.open(U+'gfx.png').crop((387,139,1252,919)),'WEBP',quality=88)
p=uri(Image.open(U+'portrait.png').convert('RGB').resize((900,1028),Image.LANCZOS),'JPEG',quality=86)
random.seed(12)
W=1600
def row(base,lo,hi,w0,w1,c,shade,win=None):
    x=-10;o=''
    while x<W:
        w=random.randint(w0,w1);h=random.randint(lo,hi);y=base-h
        o+=f'<path d="M{x} {y}h{w}v{h+300}h-{w}z" fill="{c}"/><path d="M{x+w*2//3} {y}h{w-w*2//3}v{h+300}h-{w-w*2//3}z" fill="{shade}"/>'
        if random.random()<.45:o+=f'<path d="M{x+w//4} {y-16}h{w//2}v17h-{w//2}z" fill="{c}"/>'
        if win:
            for wy in range(y+16,base+10,20):
                for wx in range(x+9,x+w*2//3-7,15):
                    if random.random()<.55:o+=f'<path d="M{wx} {wy}h6v9h-6z" fill="{win}"/>'
        x+=w+random.choice([0,0,4,10])
    return o
def esb(x,c,s):
    pts=[(-70,640),(-70,420),(-54,420),(-54,350),(-42,350),(-42,190),(-30,190),(-30,165),(-16,165),(-16,140),(-8,118),(-3,112),(-2,50),(2,50),(3,112),(8,118),(16,140),(16,165),(30,165),(30,190),(42,190),(42,350),(54,350),(54,420),(70,420),(70,640)]
    f=lambda P:' '.join(f'{x+a},{b}' for a,b in P)
    r=[(q,b) for q,b in pts if q>0]
    lines=''.join(f'<path d="M{x+d} 200v440" stroke="{s}" stroke-width="3"/>' for d in(-30,-18,-6))
    return f'<polygon points="{f(pts)}" fill="{c}"/>{lines}<polygon points="{f([(12,165)]+[q for q in r if q[0]>=16 and q[1]>=165]+[(12,640)])}" fill="{s}"/>'
def chry(x,c,s):
    o=f'<path d="M{x-46} 640V300h10V230h72v70h10V640z" fill="{c}"/><path d="M{x+14} 640V230h22v70h10V640z" fill="{s}"/><path d="M{x-36} 232C{x-34} 180 {x-8} 160 {x} 70C{x+8} 160 {x+34} 180 {x+36} 232z" fill="#dfe4f3"/><path d="M{x+4} 110C{x+10} 165 {x+34} 180 {x+36} 232h-24z" fill="{s}"/>'
    for i,r in enumerate((28,20,13)):o+=f'<path d="M{x-r} {230-i*17}a{r} {r*1.1:.0f} 0 0 1 {2*r} 0" fill="none" stroke="#7d88b3" stroke-width="3"/>'
    return o
trees=''
for col,y,r in(('#6f8f7c',612,30),('#47664f',640,36)):
    x=-20
    while x<W+30:
        q=r+random.randint(-9,10);trees+=f'<circle cx="{x}" cy="{y}" r="{q}" fill="{col}"/>';x+=random.randint(26,44)
    trees+=f'<path d="M0 {y}h1600v100H0z" fill="{col}"/>'
sky=('<svg viewBox="0 0 1600 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#8f9cc9"/><stop offset="1" stop-color="#f0e4e4"/></linearGradient></defs><path d="M0 0h1600v660H0z" fill="url(#sk)"/>'
+row(600,130,300,50,95,'#b9c1dc','#adb6d4')+esb(870,'#98a3c8','#8792ba')+chry(1470,'#a0aacd','#8792ba')
+row(610,60,190,60,120,'#7c87b0','#6d78a2','#e9dcd9')+trees+'</svg>')
h=open('page.html').read().replace('@@SKY@@',sky).replace('@@GFX@@',g).replace('@@PORT@@',p)
assert '@@' not in h
open('index.html','w').write(h);print(len(h))
