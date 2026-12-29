(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.TEMARVO_STORE_CORE=api;
})(typeof window!=='undefined'?window:this,function(){
  'use strict';
  const price=d=>d.premium?2990:1990;
  const fmt=(n,lang='tr')=>new Intl.NumberFormat(({tr:'tr-TR',en:'en-US',de:'de-DE',ru:'ru-RU',es:'es-ES',it:'it-IT',fr:'fr-FR',ar:'ar-EG',fa:'fa-IR',zh:'zh-CN',ja:'ja-JP',hi:'hi-IN'}[lang]||'en-US'),{maximumFractionDigits:0,useGrouping:"always"}).format(n)+' TL';
  const normalize=s=>String(s??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ً-ٰٟـ‌‍]/g,'').trim();
  const valid=(data,key)=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(data,key);
  const sanitize=(data,items)=>Array.isArray(items)?[...new Set(items.filter(k=>valid(data,k)))]:[];
  const total=(data,items)=>sanitize(data,items).reduce((n,k)=>n+price(data[k]),0);
  function filter(data,{query='',category='all',tier='all',sort='featured',labels={}}={}){
    const words=normalize(query).split(/\s+/).filter(Boolean);
    const rows=Object.entries(data).filter(([k,d])=>
      (category==='all'||d.category===category)&&
      (tier==='all'||(tier==='premium'?d.premium:!d.premium))&&
      words.every(w=>normalize([k,d.name,d.descriptionTr,d.descriptionEn,d.descriptionDe,d.descriptionRu,d.descriptionEs,d.descriptionIt,d.descriptionFr,d.descriptionAr,d.descriptionFa,d.descriptionZh,d.descriptionJa,d.descriptionHi,d.searchLocalized,d.category,labels[d.category]?.tr,labels[d.category]?.en,labels[d.category]?.de,labels[d.category]?.ru,labels[d.category]?.es,labels[d.category]?.it,labels[d.category]?.fr,labels[d.category]?.ar,labels[d.category]?.fa,labels[d.category]?.zh,labels[d.category]?.ja,labels[d.category]?.hi,labels[d.category]?.terms].join(' ')).includes(w))
    );
    if(sort==='name')rows.sort((a,b)=>a[1].name.localeCompare(b[1].name,'tr'));
    if(sort==='price-asc')rows.sort((a,b)=>price(a[1])-price(b[1]));
    if(sort==='price-desc')rows.sort((a,b)=>price(b[1])-price(a[1]));
    if(sort==='premium')rows.sort((a,b)=>Number(b[1].premium)-Number(a[1].premium));
    return rows;
  }
  function checkoutLink(config,items,data){
    if(!config?.checkoutEnabled||!config?.checkoutUrl)return '';
    try{
      const url=new URL(config.checkoutUrl);
      if(url.protocol!=='https:'||url.username||url.password||url.hash||!url.hostname.includes('.')||url.hostname.endsWith('.test')||url.hostname.endsWith('.local')||url.hostname==='localhost')return '';
      const keys=sanitize(data,items);if(!keys.length)return '';
      // WooCommerce review endpoint: transfer only selection IDs, never amounts or payment data.
      url.searchParams.set('tvm_checkout','1');
      url.searchParams.set('themes',keys.join(','));
      return url.href;
    }catch{return '';}
  }
  function accountLink(config){
    if(!config?.checkoutEnabled||!config.accountUrl)return '';
    try{const u=new URL(config.accountUrl),checkout=new URL(config.checkoutUrl);return u.protocol==='https:'&&u.origin===checkout.origin&&u.hostname.includes('.')&&!u.hostname.endsWith('.test')&&!u.hostname.endsWith('.local')&&!u.username&&!u.password&&!u.hash?u.href:'';}catch{return '';}
  }
  return {price,fmt,normalize,valid,sanitize,total,filter,checkoutLink,accountLink};
});
