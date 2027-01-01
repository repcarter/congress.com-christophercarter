// Page fades: normal, older browsers, reduced motion, fast clicking, back button, phone menu.
const {chromium}=require('playwright');const U='file://'+require('path').resolve(__dirname,'../index.html');
const shown=p=>p.evaluate(()=>[...document.querySelectorAll('[data-p]:not([hidden])')].map(s=>s.dataset.p).join());
const ok=(n,c,x='')=>console.log(c?'ok':'BAD',n,x);
(async()=>{const b=await chromium.launch();
const run=async(name,opt,old)=>{const c=await b.newContext({viewport:{width:1360,height:860},...opt}),p=await c.newPage();
  p.on('pageerror',e=>console.log('ERR',name,e.message));
  if(old)await p.addInitScript(()=>{delete Document.prototype.startViewTransition});
  await p.goto(U);await p.waitForTimeout(400);
  const go=h=>p.evaluate(async h=>{location.hash=h;let n=0,names=new Set;const t=performance.now();
    while(performance.now()-t<1000){await new Promise(requestAnimationFrame);const a=document.getAnimations();n=Math.max(n,a.length);a.forEach(x=>x.animationName&&names.add(x.animationName))}
    return{n,names:[...names].join(),left:document.getAnimations().length,y:scrollY,f:document.activeElement.tagName}},h);
  let r=await go('#about');const anim=opt.reducedMotion?r.n===0:old?r.n===1:/page-in/.test(r.names)&&/page-out/.test(r.names);
  ok(name+' fade',anim&&r.left===0,JSON.stringify(r));ok(name+' page',await shown(p)==='about');
  await p.evaluate(()=>scrollTo(0,9999));r=await go('#singercare');ok(name+' starts at top, title focused',r.y===0&&r.f==='H1');
  await go('#issues-housing');r=await go('#issues-voting');ok(name+' issue to issue',await shown(p)==='detail'&&(opt.reducedMotion||r.n>0));
  await p.evaluate(async()=>{for(const h of['about','news','issues','services','contact']){location.hash=h;await new Promise(r=>setTimeout(r,45))}});
  await p.waitForTimeout(1000);ok(name+' fast clicking',await shown(p)==='contact');
  await p.goBack();await p.waitForTimeout(1000);ok(name+' back button',await shown(p)==='services',await shown(p));
  await c.close()};
const phone=async()=>{const p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',e=>console.log('ERR phone',e.message));await p.goto(U);
  p.setDefaultTimeout(5000);const links=await p.$$eval('#nav a',a=>a.map(x=>x.getAttribute('href')));
  for(const l of links){await p.evaluate(()=>location.hash='home');await p.waitForTimeout(900);await p.click('#menu');if(l===links[0])await p.screenshot({path:__dirname+'/out/menu-home.png'});
    await p.click(`#nav a[href="${l}"]`);await p.waitForTimeout(900);ok('phone menu '+l,await shown(p)===l.slice(1)&&!await p.isVisible('#nav'))}};
const pics=async()=>{const p=await b.newPage({viewport:{width:1360,height:860}});await p.goto(U);await p.waitForTimeout(400);
  await p.evaluate(()=>{location.hash='about'});await p.waitForFunction(()=>document.getAnimations().length>2);
  for(const t of[60,130,240]){await p.evaluate(t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t}),t);await p.screenshot({path:`${__dirname}/out/fade-${t}.png`})}};
(await Promise.allSettled([run('normal',{}),run('older browser',{},true),run('reduced motion',{reducedMotion:'reduce'}),phone(),pics()])).forEach(r=>r.reason&&console.log('BAD',r.reason.message.split('\n')[0]));
await b.close()})()
