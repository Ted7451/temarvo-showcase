"use strict";
(async () => {
 const data=window.TEMARVO_DEMOS||{},I=window.TEMARVO_I18N;
 function replacePicker(el,lang,href){if(!el)return;const d=document.createElement('details');d.className='lang-picker';const summary=document.createElement('summary');summary.setAttribute('aria-label',lang==='tr'?'Dil':I.text('Language',lang));summary.textContent=lang.toUpperCase()+' ▾';const opt=document.createElement('div');opt.className='lang-options';for(const [l,label] of Object.entries(I.languages)){const a=document.createElement('a');a.href=href(l);a.hreflang=l;a.lang=l;a.dir=I.direction(l);a.textContent=label;if(l===lang)a.setAttribute('aria-current','page');opt.append(a);}d.append(summary,opt);el.replaceWith(d);}
 const params=new URLSearchParams(location.search),requested=params.get("demo");
 const key=Object.hasOwn(data,requested)?requested:"business", lang=I.language(params.get("lang")||document.documentElement.lang),tr=lang==="tr",local=(a,b)=>tr?a:I.text(b,lang);
 const demo=data[key];if(!demo)return;const earlyFrame=document.querySelector("#demo-frame");if(earlyFrame)earlyFrame.src="demos/"+key+".html?lang="+lang+(window.TEMARVO_REGION?.queryCurrency(lang)||"");await I.load(lang,"assets/").catch(()=>{});document.documentElement.dir=I.direction(lang);
 const FX=window.TEMARVO_MONEY,price=d=>FX.format(d.premium?2990:1990,lang);
 const plan=d=>d.premium?local("Premium","Premium"):local("Standart","Standard");
 const catalog=I.file(lang,"home");
 const sales=I.file(lang,"product");
 const makeViewer=k=>"viewer.html?demo="+encodeURIComponent(k)+"&lang="+lang+(window.TEMARVO_REGION?.queryCurrency(lang)||"");
 const makeOffer=k=>I.productFile(lang,k);
 const frame=document.querySelector("#demo-frame");
 const select=document.querySelector("#theme-select");
 if(select){
   select.replaceChildren();
   for(const [k,d] of Object.entries(data)){
     const opt=document.createElement("option");opt.value=k;opt.textContent=d.name+" · "+price(d);select.append(opt);
   }
   select.value=key;
 }
 if(frame){
   document.documentElement.lang=lang;document.title="TEMARVO "+demo.name+" | "+local("Canlı demo","Live demo");document.querySelector(".skip").textContent=local("Önizlemeye geç","Skip to preview");document.querySelector(".viewer-device").setAttribute("aria-label",local("Önizleme boyutu","Preview size"));
   const t=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
   t("back-gallery",local("← Temalar","← Themes"));t("demo-title","TEMARVO "+demo.name);
   t("current-plan",plan(demo));FX.bind(document.getElementById("current-price"),demo.premium?2990:1990,lang);t("demo-direct",local("Tam ekran ↗","Full page ↗"));
   t("demo-buy",local("Tema detayları ve sepet","Theme details & cart"));
   t("viewer-note",local("Etkileşimli statik demo · Gerçek WooCommerce siparişi veya ödeme işlemi yoktur.","Interactive static demo · No real WooCommerce checkout or payment."));
   t("theme-select-label",local("Tema","Theme"));t("device-desktop",local("Masaüstü","Desktop"));t("device-tablet",local("Tablet","Tablet"));t("device-mobile",local("Mobil","Mobile"));
   replacePicker(document.querySelector("#viewer-lang"),lang,l=>"viewer.html?demo="+encodeURIComponent(key)+"&lang="+l);
   frame.title="TEMARVO "+demo.name+(local(" tasarım önizlemesi"," design preview"));
   document.querySelector("#demo-direct").href=frame.getAttribute("src");
   document.querySelector("#demo-buy").href=makeOffer(key);
   document.querySelector("#back-gallery").href=catalog+"#catalog";
   select?.addEventListener("change",()=>{if(Object.hasOwn(data,select.value))location.href=makeViewer(select.value);});
   const controls=document.querySelectorAll("[data-width]");controls.forEach(b=>b.addEventListener("click",()=>{
     const width=b.dataset.width;if(!["100%","768px","390px","320px"].includes(width))return;
     frame.style.width=width;controls.forEach(c=>c.setAttribute("aria-pressed",String(c===b)));
   }));
   window.TEMARVO_REGION?.installMenu();FX.init(lang,()=>{if(select)for(const opt of select.options){const d=data[opt.value];if(d)opt.textContent=d.name+" · "+price(d);}});
   return;
 }
 if(document.querySelector("#selected-theme")){
   const render=k=>{
      const d=data[k];if(!d)return;
      document.querySelector("#selected-theme").textContent="TEMARVO "+d.name;
      document.querySelector("#selected-price").textContent=price(d);
      document.querySelector("#selected-plan").textContent=plan(d);
      document.querySelector("#selected-image").src="assets/images/demo-"+k+".webp";document.querySelector("#selected-image").alt="TEMARVO "+d.name;
      document.querySelector("#selected-view").href=makeViewer(k);
      const msg=tr?"TEMARVO "+d.name+" teması için satın alma koşulları ve IBAN havale/EFT bilgisi rica ediyorum. Katalog fiyatı: "+price(d)+".":"I would like purchase terms and bank transfer information for TEMARVO "+d.name+". Listed price: "+price(d)+".";
      document.querySelector("#request-text").value=msg;
   };
   render(key);select?.addEventListener("change",()=>render(select.value));
   const copy=document.querySelector("#copy-request");
   copy?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.querySelector("#request-text").value);document.querySelector("#copy-note").textContent=local("Metin kopyalandı. Henüz bir sipariş veya ödeme oluşturulmadı.","Text copied. No order or payment was created.");}catch{document.querySelector("#request-text").focus();document.querySelector("#request-text").select();document.querySelector("#copy-note").textContent=local("Metni seçip kopyalayabilirsiniz.","Select and copy the text.");}}); 
 }
})();
