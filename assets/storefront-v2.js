"use strict";
(()=>{
 const data=window.TEMARVO_DEMOS||{}, cats=window.TEMARVO_CATEGORIES||{}, offerings=window.TEMARVO_OFFERINGS||{}, config=window.TEMARVO_STORE_CONFIG||{}, core=window.TEMARVO_STORE_CORE;
 if(!core||!Object.keys(data).length)return;
 const I=window.TEMARVO_I18N,lang=I.language(document.documentElement.lang),tr=lang==="tr",t=(a,b)=>tr?a:I.text(b,lang);
 const $=id=>document.getElementById(id),page=document.body.dataset.page;
 const home=I.file(lang,"home"),cartUrl=I.file(lang,"cart"),prodUrl=k=>I.productFile(lang,k),previewUrl=k=>"viewer.html?demo="+encodeURIComponent(k)+"&lang="+lang+(window.TEMARVO_REGION?.queryCurrency(lang)||"");
 const catLabel=d=>cats[d.category]?.[lang]||d.category,description=d=>(d["description"+lang[0].toUpperCase()+lang.slice(1)]||d.descriptionEn),tier=d=>d.premium?t("Premium","Premium"):t("Standart","Standard");
 const FX=window.TEMARVO_MONEY,fmt=n=>FX.format(n,lang),price=d=>fmt(core.price(d)),esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const storageKey="temarvo-selection-v2";
 let cart=[];
 try{cart=core.sanitize(data,JSON.parse(localStorage.getItem(storageKey)||"[]"));}catch{}
 let toastTimer;
 const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{}};
 function refreshButtons(){
   document.querySelectorAll("[data-cart-count]").forEach(x=>x.textContent=String(cart.length));
   document.querySelectorAll("[data-add]").forEach(b=>{
      const selected=cart.includes(b.dataset.add);b.classList.toggle("is-added",selected);
      b.textContent=selected?t("✓ Sepette","✓ In cart"):t("+ Sepete ekle","+ Add to cart");
      b.setAttribute("aria-pressed",String(selected));
   });
 }
 function showToast(msg){
   const toast=$("toast");if(!toast)return;
   $("toast-message").textContent=msg;toast.hidden=false;
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},4500);
 }
 function select(key,show=true){
   if(!core.valid(data,key))return false;
   const added=!cart.includes(key);if(added){cart=core.sanitize(data,[...cart,key]);save();}
   refreshButtons();if(show)showToast("TEMARVO "+data[key].name+" "+(added?t("sepetinize eklendi.","added to your cart."):t("zaten sepetinizde.","is already in your cart.")));
   return added;
 }
 function remove(key){cart=cart.filter(k=>k!==key);save();refreshButtons();renderCart();}
 document.addEventListener("click",event=>{
   const b=event.target.closest("[data-add]");if(b){event.preventDefault();select(b.dataset.add);if(page==="cart")renderCart();}
   const r=event.target.closest("[data-remove]");if(r){event.preventDefault();remove(r.dataset.remove);}
 });
 $("toast-close")?.addEventListener("click",()=>{$("toast").hidden=true;clearTimeout(toastTimer);});
 const navButton=document.querySelector(".nav-toggle"),nav=$("main-nav");
 navButton?.addEventListener("click",()=>{const open=navButton.getAttribute("aria-expanded")!=="true";navButton.setAttribute("aria-expanded",String(open));nav?.classList.toggle("open",open);});
 nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{navButton?.setAttribute("aria-expanded","false");nav.classList.remove("open");}));
 const account=core.accountLink(config);if(account)document.querySelectorAll("[data-account]").forEach(a=>{a.href=account;});
 else document.querySelectorAll("[data-account]").forEach(a=>{a.textContent=t("Hesabım (yakında)","Account (coming soon)");a.title=t("Müşteri paneli resmî satış altyapısı açıldığında etkinleşecek.","Customer account will be available when official sales are enabled.");});
 function dynamicCard(key,d){
   return '<article class="theme-card" data-key="'+key+'"><div class="card-media"><a href="'+esc(prodUrl(key))+'"><img src="assets/images/demo-'+key+'.webp" alt="'+esc(d.name)+'" loading="lazy" decoding="async" width="506" height="335"></a><span class="badge '+(d.premium?"badge-premium":"")+'">'+tier(d)+'</span><a class="card-preview" href="'+esc(previewUrl(key))+'">'+t("Canlı demo ↗","Live demo ↗")+'</a></div><div class="card-body"><div class="card-category">'+esc(catLabel(d))+'</div><h3><a href="'+esc(prodUrl(key))+'">TEMARVO '+esc(d.name)+'</a></h3><p class="card-desc">'+esc(description(d))+'</p><div class="card-price-line"><div><span class="card-price" data-tvm-try="'+core.price(d)+'">'+price(d)+'</span><span class="card-price-caption">'+t("Tema katalog fiyatı","Listed theme price")+'</span></div><button class="card-add" type="button" data-add="'+key+'">'+t("+ Sepete ekle","+ Add to cart")+'</button></div><div class="card-bottom-links"><a href="'+esc(prodUrl(key))+'">'+t("Ürün detayları →","Product details →")+'</a><a href="'+esc(previewUrl(key))+'">'+t("Demoyu aç","Open demo")+'</a></div></div></article>';
 }
 const params=new URLSearchParams(location.search);
 if(page==="catalog"){
   const search=$("catalog-search"),heroSearch=$("hero-search"),sort=$("sort"),grid=$("catalog-grid");
   const cards=new Map([...grid.querySelectorAll(".theme-card")].map(el=>[el.dataset.key,el]));
   let category=Object.hasOwn(cats,params.get("category"))?params.get("category"):"all";
   let themeTier=["standard","premium"].includes(params.get("tier"))?params.get("tier"):"all";
   let limit=12,rows=[];
   search.value=params.get("q")?.slice(0,100)||"";heroSearch.value=search.value;
   document.querySelectorAll("[name=tier]").forEach(r=>r.checked=r.value===themeTier);
   const syncLanguages=()=>{document.querySelectorAll("[data-lang-target]").forEach(a=>{const p=new URLSearchParams;if(category!=="all")p.set("category",category);if(themeTier!=="all")p.set("tier",themeTier);if(search.value.trim())p.set("q",search.value.trim());if(sort.value!=="featured")p.set("sort",sort.value);a.href=I.file(a.dataset.langTarget,"home")+(p.size?"?"+p:"")+(location.hash||"");});};
   if(["featured","name","price-asc","price-desc","premium"].includes(params.get("sort")))sort.value=params.get("sort");
   const updateUrl=()=>{try{const url=new URL(location.href);if(category==="all")url.searchParams.delete("category");else url.searchParams.set("category",category);if(themeTier==="all")url.searchParams.delete("tier");else url.searchParams.set("tier",themeTier);history.replaceState(null,"",url);}catch{}};
   function apply(reset=true){
     if(reset)limit=12;syncLanguages();
     rows=core.filter(data,{query:search.value,category,tier:themeTier,sort:sort.value,labels:cats});
     const show=new Set(rows.slice(0,limit).map(([k])=>k));
     for(const [k,el] of cards)el.hidden=!show.has(k);
     for(const [k] of rows)grid.append(cards.get(k));
     $("result-count").textContent=I.count(rows.length,lang)+(rows.length>limit?" · "+limit+" "+t("gösteriliyor","shown"):"");
     $("empty-results").hidden=rows.length!==0;
     $("load-more").hidden=rows.length<=limit;
     $("load-more").textContent=t("Daha fazla tema göster","Show more themes")+" ("+Math.min(12,Math.max(0,rows.length-limit))+")";
     document.querySelectorAll("[data-cat]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cat===category)));
   }
   document.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>{
      const key=b.dataset.cat;if(key!=="all"&&!Object.hasOwn(cats,key))return;
      category=key;apply();updateUrl();
      if(b.classList.contains("quick-cat")||b.closest(".hero-hints"))$("catalog").scrollIntoView({block:"start"});
   }));
   document.querySelectorAll("[name=tier]").forEach(r=>r.addEventListener("change",()=>{themeTier=r.value;apply();updateUrl();}));
   search.addEventListener("input",()=>{heroSearch.value=search.value;apply();});
   $("hero-form").addEventListener("submit",e=>{e.preventDefault();search.value=heroSearch.value;category="all";themeTier="all";document.querySelector("[name=tier][value=all]").checked=true;apply();updateUrl();$("catalog").scrollIntoView({block:"start"});search.focus({preventScroll:true});});
   sort.addEventListener("change",()=>apply());
   $("load-more").addEventListener("click",()=>{limit+=12;apply(false);});
   function reset(){category="all";themeTier="all";search.value="";heroSearch.value="";sort.value="featured";document.querySelector("[name=tier][value=all]").checked=true;apply();updateUrl();}
   $("reset-filters").addEventListener("click",reset);$("empty-reset").addEventListener("click",reset);
   const sidebar=$("filter-sidebar"),filterToggle=sidebar.querySelector(".filter-toggle");
   filterToggle.addEventListener("click",()=>{const open=filterToggle.getAttribute("aria-expanded")!=="true";filterToggle.setAttribute("aria-expanded",String(open));sidebar.classList.toggle("open",open);});
   document.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();search.scrollIntoView({block:"center"});search.focus();}});
   document.querySelectorAll('a[href^="viewer.html?demo="]').forEach(a=>{const u=new URL(a.href);const c=window.TEMARVO_REGION?.queryCurrency(lang);if(c)u.search+=c;a.href=u.href;});
   apply();
 }
 if(page==="product"){
   const requested=document.body.dataset.theme||params.get("demo"),key=core.valid(data,requested)?requested:"business",d=data[key];
   if(!document.body.dataset.theme)document.title="TEMARVO "+d.name+" | "+t("WordPress Tema Detayı","WordPress Theme Details");
   ["crumb-theme","product-title"].forEach(id=>$(id).textContent="TEMARVO "+d.name);
   $("product-description").textContent=description(d);$("product-summary").textContent=description(d);
   FX.bind($("product-price"),core.price(d),lang);$("product-tier").textContent=tier(d)+" · "+catLabel(d);$("product-tier").classList.toggle("premium",d.premium);
   $("product-image").src="assets/images/demo-"+key+(d.premium?"-hero":"")+".webp";$("product-image").addEventListener("error",()=>{$("product-image").src="assets/images/demo-"+key+".webp"},{once:true});$("product-image").alt="TEMARVO "+d.name+" "+t("örnek sektör görseli","illustrative industry image");
   ["product-preview","product-live"].forEach(id=>$(id).href=previewUrl(key));$("product-add").dataset.add=key;
   $("buy-now").addEventListener("click",()=>{select(key,false);location.href=cartUrl;});
   document.querySelectorAll("[data-lang-target]").forEach(a=>a.href=I.productFile(a.dataset.langTarget,key));
   const titles=offerings[key]?.[lang]||[],featureDescriptions=tr?["Sektöre göre hazırlanmış örnek içerik alanı.","Düzenlenebilir sayfa düzeni ve görsel sunum.","İhtiyaca göre uyarlanabilen başlangıç bölümü."]:["Example content section for this industry.","Editable page layout and visual presentation.","Starter section you can adapt to your needs."].map(v=>I.text(v,lang));
   if(!document.body.dataset.theme){const canonical=document.querySelector("link[rel=canonical]");if(canonical)canonical.href=new URL(I.productFile(lang,key),location.href).href;}
   $("product-features").innerHTML=[...titles.map((title,i)=>[title,featureDescriptions[i%3]]),[t("Mobil önizleme","Responsive preview"),t("Masaüstü, tablet ve mobil genişlik seçenekleri.","Desktop, tablet and mobile widths.")]].map(([a,b])=>'<article class="feature-box"><strong>'+esc(a)+'</strong><span>'+esc(b)+'</span></article>').join("");
   const related=Object.entries(data).filter(([k,x])=>k!==key&&x.category===d.category);
   if(related.length<3)for(const item of Object.entries(data))if(item[0]!==key&&!related.some(([k])=>k===item[0])&&related.length<3)related.push(item);
   $("related-grid").innerHTML=related.slice(0,3).map(([k,x])=>dynamicCard(k,x)).join("");
 }
 function summaryText(){
   const list=cart.map(k=>"TEMARVO "+data[k].name+" — "+price(data[k])).join("\n");
   return t("TEMARVO tema seçim özeti","TEMARVO theme selection summary")+"\n"+list+"\n"+t("Katalog toplamı: ","Listed total: ")+fmt(core.total(data,cart))+"\n"+t("Ödeme: yalnızca havale/EFT. Bu metin bir sipariş veya ödeme belgesi değildir.","Payment: bank transfer only. This text is not an order or payment document.");
 }
 function renderCart(){
   if(page!=="cart")return;
   $("cart-list").innerHTML=cart.map(k=>{
      const d=data[k];return '<article class="cart-item"><a href="'+esc(prodUrl(k))+'"><img src="assets/images/demo-'+k+'.webp" alt="'+esc(d.name)+'" width="124" height="84"></a><div><h3><a href="'+esc(prodUrl(k))+'">TEMARVO '+esc(d.name)+'</a></h3><p class="muted">'+esc(catLabel(d))+" · "+tier(d)+'</p><div class="cart-item-actions"><a href="'+esc(previewUrl(k))+'">'+t("Canlı demo","Live demo")+'</a><button class="remove-btn" type="button" data-remove="'+k+'">'+t("Kaldır","Remove")+'</button></div></div><span class="cart-item-price" data-tvm-try="'+core.price(d)+'">'+price(d)+'</span></article>';
   }).join("");
   $("cart-empty").hidden=cart.length!==0;$("summary-count").textContent=String(cart.length);
   FX.bind($("cart-subtotal"),core.total(data,cart),lang);FX.bind($("cart-total"),core.total(data,cart),lang);
   const checkout=core.checkoutLink(config,cart,data);$("checkout-link").hidden=!checkout;$("checkout-disabled").hidden=!!checkout;
   if(checkout){$("checkout-link").href=checkout;$("checkout-notice").innerHTML="<strong>"+t("Resmî sipariş ekranı","Official checkout")+"</strong>"+t("Sunucuda ürünler ve fiyatlar doğrulanacaktır. Yalnızca resmî ekrandaki banka bilgilerini kullanın.","Products and prices will be verified by the server. Use only the bank details shown at official checkout.");}
   $("copy-cart").disabled=cart.length===0;$("copy-area").hidden=cart.length===0;$("cart-text").value=summaryText();
 }
 if(page==="cart"){
   renderCart();
   $("copy-cart").addEventListener("click",async()=>{if(!cart.length)return;try{await navigator.clipboard.writeText(summaryText());$("cart-status").textContent=t("Seçim özeti kopyalandı. Sipariş veya ödeme oluşturulmadı.","Selection summary copied. No order or payment was created.");}catch{$("copy-area").open=true;$("cart-text").focus();$("cart-text").select();$("cart-status").textContent=t("Özet metni seçildi; kopyalayabilirsiniz.","The summary text is selected for copying.");}});
 }
 window.addEventListener("storage",event=>{if(event.key===storageKey){try{cart=core.sanitize(data,JSON.parse(event.newValue||"[]"));}catch{cart=[];}refreshButtons();renderCart();}});
 refreshButtons();FX.init(lang,renderCart);
})();
