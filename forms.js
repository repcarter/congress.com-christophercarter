const SEND="https://formspree.io/f/xrpkjrdy";
$$("form").forEach(f=>{
  const kind=f.closest("[data-p]").dataset.p,what={apply:"application",door:"note",contact:"message"}[kind],btn=f.querySelector("button"),label=btn.textContent;
  const trap=document.createElement("div");trap.hidden=true;trap.innerHTML='<input name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">';f.append(trap);
  const o=document.createElement("div");o.className="out";o.tabIndex=-1;o.hidden=true;
  o.innerHTML='<h3></h3><p></p><div class="copy"><pre></pre><button class="btn" type="button">Copy</button> <span role="status"></span></div>';
  f.after(o);const pre=o.querySelector("pre"),said=o.querySelector("span"),copy=o.querySelector(".copy");
  const show=(t,p,c)=>{o.querySelector("h3").textContent=t;o.querySelector("p").textContent=p;copy.hidden=!c;said.textContent="";o.hidden=false;o.focus()};
  f.addEventListener("input",()=>o.hidden=true);
  f.onsubmit=async e=>{e.preventDefault();if(btn.disabled)return;
    const L=[...f.elements].filter(x=>x.name&&x.name!=="_gotcha"&&(x.type==="checkbox"?x.checked:x.value.trim()));
    const val=x=>x.tagName==="SELECT"?x.selectedOptions[0].text:x.value.trim();
    pre.textContent=(f.dataset.head?f.dataset.head+"\n":"")+"To: "+f.dataset.to+"\n"+L.map(x=>x.tagName==="TEXTAREA"?`\n${x.name}:\n${val(x)}\n`:`${x.name}: ${val(x)}`).join("\n");
    const pick=n=>val(f.elements[n]);
    const d={_subject:kind==="apply"?"Staff application: "+pick("Position"):kind==="door"?"Office door note":"Contact message: "+pick("Topic"),_gotcha:f.elements._gotcha.value};
    L.forEach(x=>d[x.name]=d[x.name]?d[x.name]+" "+val(x):val(x));
    btn.disabled=true;btn.textContent="Sending…";o.hidden=true;
    let ok=false;const stop=new AbortController,timer=setTimeout(()=>stop.abort(),20000);
    try{ok=(await fetch(SEND,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d),signal:stop.signal})).ok}catch{}
    clearTimeout(timer);btn.disabled=false;btn.textContent=label;
    if(ok){f.reset();if(kind==="door")note();show("Sent",`Thank you. Your ${what} was sent to Christopher’s office.`,false)}
    else show("We couldn’t confirm it was sent",`Your ${what} is still in the form, so you can try again in a few minutes. You can also copy it and send it to Christopher in the roleplay community.`,true)};
  o.querySelector("button").onclick=async()=>{let ok=false;
    try{await navigator.clipboard.writeText(pre.textContent);ok=true}
    catch{const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand("copy")}catch{}}
    said.textContent=ok?"Copied":"Text selected. Copy it from your device menu."};
});
const note=()=>{$("#n-msg").textContent=$("#d-msg").value||"Your note will appear here.";$("#n-name").textContent=$("#d-name").value?"From "+$("#d-name").value:""};
$("#d-msg").addEventListener("input",note);$("#d-name").addEventListener("input",note);note();
