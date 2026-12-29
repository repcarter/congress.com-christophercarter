// Checks all three forms against a stand-in for Formspree, so nothing reaches the real inbox.
const {chromium}=require('playwright');
const U='file://'+require('path').resolve(__dirname,'../index.html');
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
async function run(b,st){
  const p=await b.newPage({viewport:{width:1000,height:900}}),got=[];
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.route('https://formspree.io/**',r=>{
    if(r.request().method()=='POST')got.push(r.request().postDataJSON());
    return st?r.fulfill({status:st,contentType:'application/json',headers:cors,body:'{}'}):r.abort()});
  await p.goto(U);
  for(const [f,i] of [['apply','a'],['door','d'],['contact','f']]){
    await p.evaluate(f=>location.hash=f,f);await p.waitForTimeout(100);
    const s=`[data-p=${f}] `;
    for(const e of await p.$$(s+'select[required]'))await e.selectOption({index:1});
    for(const e of await p.$$(s+'input:not([type=checkbox]):not([name=_gotcha]),'+s+'textarea'))await e.fill('Test');
    for(const e of await p.$$(s+'input[type=checkbox]'))await e.check();
    const n=got.length;
    await p.fill(`#${i}-disc`,'');await p.click(s+'form button');await p.waitForTimeout(80);
    const blocked=got.length==n;
    await p.fill(`#${i}-disc`,'carterfan12');await p.click(s+'form button');
    await p.waitForSelector(s+'.out:not([hidden])');
    const d=got[got.length-1],sent=st==200;
    const ok=blocked&&got.length==n+1&&d['Discord username']=='carterfan12'
      &&await p.inputValue(`#${i}-name`)==(sent?'':'Test')&&await p.isHidden(s+'pre')==sent&&await p.isEnabled(s+'form button');
    console.log(ok?'ok':'BAD',st||'offline',f,'|',d._subject,'|',await p.textContent(s+'.out h3'));
    if(f=='apply'&&sent)console.log(JSON.stringify(d));
    await (await p.$(s+'form')).screenshot({path:__dirname+`/out/send-${f}-${st}.png`});
    await (await p.$(s+'.out')).screenshot({path:__dirname+`/out/after-${f}-${st}.png`});
  }
}
(async()=>{const b=await chromium.launch();await Promise.all([200,429,0].map(st=>run(b,st)));await b.close()})()
