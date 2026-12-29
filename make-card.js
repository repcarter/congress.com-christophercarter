// Makes card.png, the picture shown when the site is linked on Discord. Run build.py first.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const uri=f=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,f)).toString('base64');
const sky=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').match(/<svg viewBox="0 0 1000 1000".*?<\/svg>/s)[0];
const html=`<!DOCTYPE html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@800&family=Barlow:wght@600&display=block" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#f8f2e8;color:#062259;font:600 30px/1.3 Barlow;overflow:hidden;position:relative}
.r{position:absolute;right:0;top:0;width:500px;height:630px;background:#d01e2a;overflow:hidden}.r svg{position:absolute;inset:0;width:100%;height:100%}
.g{position:absolute;left:0;bottom:0;width:500px;height:560px;overflow:hidden}.g img{position:absolute;width:1040px;left:-263px;top:-87px}
.l{position:absolute;left:64px;top:0;height:630px;width:600px;display:flex;flex-direction:column;justify-content:center}
.c{height:118px;width:118px;margin-left:-14px}b{font:800 34px/1 'Barlow Condensed';text-transform:uppercase;color:#a8131e;margin-top:26px}
h1{font:800 104px/.9 'Barlow Condensed';text-transform:uppercase;margin:10px 0 22px}p{font-size:34px}</style>
<div class="r">${sky}<div class="g"><img src="${uri('images/gfx.png')}"></div></div>
<div class="l"><img class="c" src="${uri('favicon.png')}"><b>Congressman, New York’s 12th</b><h1>Christopher Carter</h1><p>Putting People over Politics</p></div>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,'card.png')});await b.close()})()
