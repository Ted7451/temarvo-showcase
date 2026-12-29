"use strict";
(() => {
 const data=window.TEMARVO_DEMOS||{};
 const params=new URLSearchParams(location.search),requested=params.get("demo");
 const key=Object.hasOwn(data,requested)?requested:"business", tr=params.has("lang")?params.get("lang")!=="en":document.documentElement.lang!=="en";
 const demo=data[key];if(!demo)return;
 const price=d=>d.premium?"2.990 TL":"1.990 TL";
 const plan=d=>d.premium?"Premium":tr?"Standart":"Standard";
 const catalog=tr?"index-tr.html":"index.html";
 const sales=tr?"product.html":"product-en.html";
 const makeViewer=k=>"viewer.html?demo="+encodeURIComponent(k)+"&lang="+(tr?"tr":"en");
 const makeOffer=k=>sales+"?demo="+encodeURIComponent(k)+"&lang="+(tr?"tr":"en");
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
   document.documentElement.lang=tr?"tr":"en";
   const t=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
   t("back-gallery",tr?"← Temalar":"← Themes");t("demo-title","TEMARVO "+demo.name);
   t("current-plan",plan(demo));t("current-price",price(demo));t("demo-direct",tr?"Tam ekran ↗":"Full page ↗");
   t("demo-buy",tr?"Tema detayları ve sepet":"Theme details & cart");
   t("viewer-note",tr?"Etkileşimli statik demo · Gerçek WooCommerce siparişi veya ödeme işlemi yoktur.":"Interactive static demo · No real WooCommerce checkout or payment.");
   t("theme-select-label",tr?"Tema":"Theme");t("device-desktop",tr?"Masaüstü":"Desktop");t("device-tablet",tr?"Tablet":"Tablet");t("device-mobile",tr?"Mobil":"Mobile");
   const langLink=document.querySelector("#viewer-lang");if(langLink){langLink.textContent=tr?"EN":"TR";langLink.href="viewer.html?demo="+key+"&lang="+(tr?"en":"tr");}
   frame.src="demos/"+key+".html?lang="+(tr?"tr":"en");frame.title="TEMARVO "+demo.name+(tr?" tasarım önizlemesi":" design preview");
   document.querySelector("#demo-direct").href=frame.getAttribute("src");
   document.querySelector("#demo-buy").href=makeOffer(key);
   document.querySelector("#back-gallery").href=catalog+"#catalog";
   select?.addEventListener("change",()=>{if(Object.hasOwn(data,select.value))location.href=makeViewer(select.value);});
   const controls=document.querySelectorAll("[data-width]");controls.forEach(b=>b.addEventListener("click",()=>{
     const width=b.dataset.width;if(!["100%","768px","390px","320px"].includes(width))return;
     frame.style.width=width;controls.forEach(c=>c.setAttribute("aria-pressed",String(c===b)));
   }));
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
   copy?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.querySelector("#request-text").value);document.querySelector("#copy-note").textContent=tr?"Metin kopyalandı. Henüz bir sipariş veya ödeme oluşturulmadı.":"Text copied. No order or payment was created.";}catch{document.querySelector("#request-text").focus();document.querySelector("#request-text").select();document.querySelector("#copy-note").textContent=tr?"Metni seçip kopyalayabilirsiniz.":"Select and copy the text.";}}); 
 }
})();
