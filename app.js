'use strict';
(() => {
const $ = id => document.getElementById(id);
const qs = (s, e=document) => e.querySelector(s);
const qsa = (s, e=document) => [...e.querySelectorAll(s)];
const esc = v => String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const fmt = v=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'Preço não informado';
const num = v=>typeof v==='number'&&Number.isFinite(v)?v:null;
// Promoções próprias da Capillare Lab; os dados originais da pesquisa não são sobrescritos.
const storePromotions=new Map([['KT004916',{saleCents:85000,pixDiscount:5}]]);
function applyStorePromotion(p){
  if(p.disponibilidade!=='Disponível na listagem'||num(p.preco_original)===null||p.preco_original<=0)return p;
  const baseCents=Math.round(p.preco_original*100), promo=storePromotions.get(String(p.sku));
  if(promo){
    const saleCents=promo.saleCents;
    if(saleCents<0||saleCents>=baseCents)return p;
    const discount=Math.round((baseCents-saleCents)*100/baseCents);
    const pixCents=Math.round(saleCents*(100-promo.pixDiscount)/100);
    return {...p,preco_atual_cartao:saleCents/100,preco_pix:pixCents/100,desconto_percentual:discount,promocao_loja:true};
  }
  // Campanha: descontos existentes de 1% a 19% ganham 5 pontos percentuais.
  const oldDiscount=num(p.desconto_percentual),oldPrice=num(p.preco_atual_cartao);
  if(oldDiscount===null||oldDiscount<=0||oldDiscount>=20||oldPrice===null||oldPrice<=0)return p;
  const discount=oldDiscount+5, saleCents=Math.round(baseCents*(100-discount)/100);
  const oldCents=Math.round(oldPrice*100);
  if(saleCents>=oldCents||saleCents<=0)return p;
  const oldPix=num(p.preco_pix);
  const pixCents=oldPix!==null?Math.round(saleCents*Math.round(oldPix*100)/oldCents):null;
  return {...p,preco_atual_cartao:saleCents/100,preco_pix:pixCents===null?null:pixCents/100,desconto_percentual:discount,promocao_loja:true};
}


const available = p=>p.disponibilidade==='Disponível na listagem';
const price = p=>num(p.preco_atual_cartao)??num(p.preco_original);
const canAdd = p=>available(p)&&price(p)!==null;
const hasDiscount = p=>available(p)&&price(p)!==null&&(num(p.desconto_percentual)>0||(num(p.preco_original)!==null&&num(p.preco_original)>price(p)));
// Kits próprios: preços aprovados pelo usuário, compostos apenas pelos SKUs indicados.
const storeBundleSpecs = [
  [
    "CAP-WELLA-OIL-TRIO",
    "Oil Reflections",
    "48195",
    "48196",
    "48197",
    250.9
  ],
  [
    "CAP-WELLA-FUSION-TRIO",
    "Fusion",
    "52094",
    "52099",
    "52097",
    250.9
  ],
  [
    "CAP-WELLA-NUTRI-TRIO",
    "Invigo Nutri-Enrich",
    "57399",
    "57400",
    "57353",
    190.9
  ],
  [
    "CAP-WELLA-COLOR-TRIO",
    "Invigo Color Brilliance",
    "57396",
    "57397",
    "57398",
    200.9
  ],
  [
    "CAP-WELLA-REPAIR-TRIO",
    "Ultimate Repair",
    "20058286",
    "20058288",
    "20060449",
    380.9
  ],
  [
    "CAP-WELLA-LUXE-TRIO",
    "Ultimate Luxe Oil",
    "20064674",
    "20064581",
    "20064579",
    360.9
  ],
  [
    "CAP-KERASTASE-GLOSS-TRIO",
    "Gloss Absolu",
    "20073511",
    "20073512",
    "20079227",
    685.9
  ],
  [
    "CAP-KERASTASE-PREMIERE-TRIO",
    "Première",
    "20064365",
    "20064366",
    "20064367",
    715.9
  ],
  [
    "CAP-KERASTASE-GENESIS-TRIO",
    "Genesis",
    "77478",
    "77479",
    "77480",
    730.9
  ],
  [
    "CAP-KERASTASE-NUTRITIVE-TRIO",
    "Nutritive",
    "20058382",
    "20058383",
    "20058384",
    587.9
  ],
  [
    "CAP-KERASTASE-CHROMA-TRIO",
    "Chroma Absolu",
    "20048347",
    "20048352",
    "20048351",
    678.9
  ],
  [
    "CAP-KERASTASE-BLOND-TRIO",
    "Blond Absolu",
    "67180",
    "67183",
    "67184",
    687.9
  ]
];
// Notas dos três produtos avulsos (shampoo, condicionador e máscara), em décimos.
 // Pesquisa de catálogo de 30/12/2026, complementada na Beleza na Web em 01/01/2027.
 // Não são avaliações do kit nem representam avaliações feitas na Capillare Lab.
const storeBundleRatings = new Map([
  ['CAP-WELLA-OIL-TRIO',[48,49,48]],
  ['CAP-WELLA-FUSION-TRIO',[48,49,49]],
  ['CAP-WELLA-NUTRI-TRIO',[48,48,48]],
  ['CAP-WELLA-COLOR-TRIO',[48,48,48]],
  ['CAP-WELLA-REPAIR-TRIO',[47,33,46]],
  ['CAP-WELLA-LUXE-TRIO',[48,47,48]],
  ['CAP-KERASTASE-GLOSS-TRIO',[50,50,48]],
  ['CAP-KERASTASE-PREMIERE-TRIO',[50,50,49]],
  ['CAP-KERASTASE-GENESIS-TRIO',[49,48,49]],
  ['CAP-KERASTASE-NUTRITIVE-TRIO',[49,49,48]],
  ['CAP-KERASTASE-CHROMA-TRIO',[47,40,46]],
  ['CAP-KERASTASE-BLOND-TRIO',[48,49,47]]
]);
function makeStoreBundles(items){
  const itemBySku=new Map(items.map(p=>[String(p.sku),p]));
  return storeBundleSpecs.flatMap(([sku,line,shampoo,conditioner,mask,sale])=>{
    const componentProducts=[shampoo,conditioner,mask].map(s=>itemBySku.get(s));
    if(!componentProducts.every(p=>p&&canAdd(p)))return [];
    const brand=componentProducts[0].marca;
    if(!componentProducts.every(p=>p.marca===brand))return [];
    const referenceCents=componentProducts.reduce((sum,p)=>sum+Math.round(price(p)*100),0);
    const saleCents=Math.round(sale*100);
    if(saleCents<=0||referenceCents<=saleCents)return [];
    const componentRatings=storeBundleRatings.get(sku);
    const ratingSum=componentRatings?.reduce((sum,n)=>sum+n,0);
    const average=ratingSum===undefined?null:ratingSum/30;
    return [{
      id:sku,sku,marca:brand,categoria:'Kit',
      produto:'Kit '+brand+' '+line+' - Shampoo, Condicionador e Máscara (3 Produtos)',
      descricao:'Rotina de três produtos da linha '+line+'. Contém: '+componentProducts.map(p=>p.produto).join('; ')+'.',
      preco_original:referenceCents/100,preco_atual_cartao:saleCents/100,preco_pix:null,
      desconto_percentual:Math.round((referenceCents-saleCents)*100/referenceCents),
      nota:average,nota_media_itens:componentRatings||null,avaliacoes:null,disponibilidade:'Disponível na listagem',coleta:'31/12/2026',
      promocao_loja:true,kit_proprio:true,component_skus:[shampoo,conditioner,mask],componentProducts
    }];
  });
}

const asianBrands = new Set(['&honey','Elizavecca','Fino Premium Touch','Kerasys','Mise en Scène','N.P.P.E.','Stephen Knoll','Tsubaki']);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons = {
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.8 8.4c0 4.6-8.8 9.7-8.8 9.7s-8.8-5.1-8.8-9.7a4.6 4.6 0 0 1 8.8-2 4.6 4.6 0 0 1 8.8 2Z" stroke-linejoin="round"/></svg>',
  bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="4.8" y="7.8" width="14.4" height="13.2" rx="2.2"/><path d="M8.3 9V6a3.7 3.7 0 1 1 7.4 0v3" stroke-linecap="round"/><path d="M12 11v6m-3-3h6" stroke-linecap="round"/></svg>',
  bottle:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M17 11h14v6a7 7 0 0 1 7 7v17H10V24a7 7 0 0 1 7-7z"/><path d="M17 4h14v7H17zM28 4V2h10M15 28h18M15 33h18"/></svg>'
};
const placeholder = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 280"><rect width="300" height="280" rx="12" fill="#f6f4ef"/><g fill="none" stroke="#a2afa1" stroke-width="2"><rect x="126" y="87" width="48" height="104" rx="9"/><path d="M137 87V69h26v18M137 69v-9h38M133 132h34M133 142h34"/></g><text x="150" y="224" text-anchor="middle" font-size="12" font-family="Arial" fill="#697467">Imagem indisponível</text></svg>');
function readStored(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback;}catch{return fallback}}
function writeStored(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch{}}
let products=[], byId=new Map(), brands=new Map(), categories=new Map(), filtered=[], searchIndex=new Map(), mode='all', visible=30, drawerMode='bag', currentDetail=null;
let favorites=new Set(Array.isArray(readStored('studio-capilar-favorites-v1',[]))?readStored('studio-capilar-favorites-v1',[]):[]);
let rawBag=readStored('studio-capilar-bag-v1',{}), bag=(rawBag&&typeof rawBag==='object'&&!Array.isArray(rawBag))?rawBag:{};
let toastTimeout=null;
const state={query:'',brand:'',category:'',status:'all',sort:'relevance'};
function remotePhoto(p){try{let u=new URL(p.foto_url);if(u.protocol==='https:'&&u.hostname==='cdn.gbmedia.com.br')return u.href}catch{}return ''}
function safePhoto(p){if(typeof p.foto_local==='string'&&p.foto_local.startsWith('data:image/webp;base64,'))return p.foto_local;if(typeof p.foto_local==='string'&&/^assets\/produtos\/[A-Za-z0-9_-]+\.webp$/.test(p.foto_local))return p.foto_local;return remotePhoto(p)||placeholder}
function safeLink(p){try{let u=new URL(p.produto_url);if(u.protocol==='https:'&&u.hostname==='www.belezanaweb.com.br')return u.href}catch{}return null}
const highQualityLocal=new Set(["KT005594", "KT000252", "78557", "KT005050", "20073512", "KT003874", "MP357747", "KIT007594", "20080453", "MP496614", "88183", "48202", "KIT011202"]);
function highResPhoto(p){
  const url=remotePhoto(p);
  if(!url)return '';
  return url.replace(/\/images\/[^/]+\/dpr_2\.0\//,'/images/f_webp,fl_progressive,q_auto:best,w_800,h_800/');
}
function img(p,{className='',loading='lazy',quality='thumb'}={}){
  if(p.kit_proprio&&p.componentProducts?.length===3)return '<span class="kit-packshots '+(p.marca==='Kérastase'?'kit-packshots--kerastase ':'')+esc(className)+'" role="group" aria-label="'+esc(p.produto)+'">'+p.componentProducts.map(x=>img(x,{loading,quality})).join('')+'</span>';
  const local=safePhoto(p),remote=remotePhoto(p),hd=quality==='thumb'?'':highResPhoto(p);
  const hq=quality!=='thumb'&&highQualityLocal.has(String(p.sku))?'campaigns/products/'+p.sku+'.webp':'';
  const src=hq||(quality==='detail'&&hd?hd:local);
  const responsive=quality==='card'&&!hq&&hd&&hd!==local&&local!==placeholder;
  const fallback=src!==local?local:(remote!==src?remote:'');
  return '<img class="'+esc(className)+'" data-product-image="1" '+(responsive?'srcset="'+esc(local)+' 1x, '+esc(hd)+' 2x" data-local-photo="'+esc(local)+'" ':'')+(fallback?'data-fallback="'+esc(fallback)+'" ':'')+'src="'+esc(src)+'" alt="'+esc(p.produto)+'" loading="'+loading+'" decoding="async" referrerpolicy="no-referrer">';
}
document.addEventListener('error',e=>{
  const el=e.target;if(!(el instanceof HTMLImageElement)||!el.dataset.productImage||el.dataset.failed)return;
  if(el.hasAttribute('srcset')){el.removeAttribute('srcset');const local=el.dataset.localPhoto;delete el.dataset.localPhoto;if(local){el.src=local;return}}
  const fallback=el.dataset.fallback;if(fallback){delete el.dataset.fallback;el.src=fallback;return}
  el.dataset.failed='1';el.src=placeholder;el.closest('.product-photo')?.classList.add('missing')
},true);
function label(p){
  if(p.nota==null)return '<span class="rating muted">Sem avaliação registrada</span>';
  const isBundle=Array.isArray(p.nota_media_itens);
  // Uma casa decimal, sem arredondar a média do kit para cima (4,98 → 4,9).
  const displayed=isBundle?Math.floor(p.nota_media_itens.reduce((a,b)=>a+b,0)/3)/10:Number(p.nota);
  const score=displayed.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const title=isBundle?'Média das avaliações dos três produtos avulsos na Beleza na Web: '+score+' de 5':'Nota '+score+' de 5'+(num(p.avaliacoes)!==null?', '+p.avaliacoes+' avaliações':'');
  const stars=Math.round(Math.max(0,Math.min(5,displayed)));
  return '<span class="rating" aria-label="'+esc(title)+'"'+(isBundle?' title="'+esc(title)+'"':'')+'><span class="rating-stars" aria-hidden="true">'+('★'.repeat(stars)+'☆'.repeat(5-stars))+'</span><b>'+esc(score)+'</b>'+(isBundle?'<small>média dos 3</small>':num(p.avaliacoes)!==null?'<small>('+p.avaliacoes.toLocaleString('pt-BR')+')</small>':'')+'</span>';
}
function priceMarkup(p){if(!available(p))return '<div class="price-area"><span class="stock-warning">Indisponível</span>'+(num(p.preco_referencia_indisponivel)!==null?'<span class="price-note">Ref. '+fmt(p.preco_referencia_indisponivel)+'</span>':'')+'</div>';const val=price(p),old=num(p.preco_original),pix=num(p.preco_pix);return '<div class="price-area'+(hasDiscount(p)?' is-on-sale':'')+'"><span class="old-price'+(p.kit_proprio?' bundle-reference':'')+'">'+(old!==null&&val!==null&&old>val?(p.kit_proprio?'Avulsos: ':'')+fmt(old):'&nbsp;')+'</span><div class="current-price">'+(val===null?'Sob consulta':fmt(val))+'</div>'+(pix!==null&&pix!==val?'<span class="pix-price'+(val!==null&&pix<val?' pix-saving':'')+'">'+fmt(pix)+' no Pix</span>':p.kit_proprio?'':'<span class="price-note">'+(p.promocao_loja?'Oferta da loja':'Preço na pesquisa')+'</span>')+'</div>'}
function card(p){const fav=favorites.has(p.id), discount=available(p)&&num(p.desconto_percentual)!==null&&p.desconto_percentual>0;return '<article class="product-card" data-product-card="'+esc(p.id)+'"><div class="product-meta-top">'+(discount?'<span class="discount-badge">−'+esc(p.desconto_percentual)+'%</span>':!available(p)?'<span class="unavailable-badge">Indisponível</span>':'')+'<button class="favorite-toggle '+(fav?'active':'')+'" data-favorite="'+esc(p.id)+'" aria-pressed="'+fav+'" aria-label="'+(fav?'Remover dos favoritos':'Adicionar aos favoritos')+'">'+icons.heart+'</button></div><button class="product-photo" data-details="'+esc(p.id)+'" aria-label="Ver detalhes de '+esc(p.produto)+'">'+img(p,{quality:'card'})+'</button><div class="product-content"><span class="product-brand">'+esc(p.marca)+'</span><button class="product-name" data-details="'+esc(p.id)+'" title="'+esc(p.produto)+'">'+esc(p.produto)+'</button>'+label(p)+'<div class="card-bottom">'+priceMarkup(p)+'<button class="add-bag" data-add="'+esc(p.id)+'" aria-label="Adicionar '+esc(p.produto)+' à sacola" '+(canAdd(p)?'':'disabled')+'>'+icons.bag+'</button></div></div></article>'}
function notify(msg){const el=$('toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.hidden=true,2700)}
function saveState(){writeStored('studio-capilar-favorites-v1',[...favorites]);writeStored('studio-capilar-bag-v1',bag);refreshCounts()}
function refreshCounts(){const qty=Object.values(bag).reduce((n,q)=>n+Number(q||0),0);$('bag-count').textContent=qty;$('bag-count').hidden=qty===0;$('bag-button').setAttribute('aria-label',qty?'Sacola, '+qty+(qty===1?' item':' itens'):'Sacola');$('favorites-count').textContent=favorites.size;$('favorites-count').hidden=favorites.size===0;$('favorites-button').setAttribute('aria-label',favorites.size?'Favoritos, '+favorites.size+(favorites.size===1?' produto':' produtos'):'Favoritos');qsa('[data-favorite]').forEach(btn=>{const active=favorites.has(btn.dataset.favorite);btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));btn.setAttribute('aria-label',active?'Remover dos favoritos':'Adicionar aos favoritos')})}
function toggleFavorite(id){if(!byId.has(id))return;if(favorites.has(id)){favorites.delete(id);notify('Produto removido dos favoritos.')}else{favorites.add(id);notify('Produto salvo nos favoritos.')}saveState();if($('drawer').open&&drawerMode==='favorites')renderDrawer()}
function addBag(id){const p=byId.get(id);if(!p||!canAdd(p)){notify('Este produto não está disponível para a sacola de demonstração.');return}bag[id]=Math.min(99,Number(bag[id]||0)+1);saveState();notify('Produto adicionado à sacola.');if($('drawer').open)renderDrawer()}
function openDialog(dialog){if(!dialog.open)dialog.showModal()}
function closeDialog(dialog){if(dialog.open)dialog.close()}
function openDetail(id){const p=byId.get(id);if(!p)return;currentDetail=id;const l=safeLink(p);$('product-detail').innerHTML='<div class="detail-layout"><div class="detail-photo">'+img(p,{loading:'eager',quality:'detail'})+'</div><div class="detail-text"><span class="product-brand">'+esc(p.marca)+' · '+esc(p.categoria)+'</span><h2>'+esc(p.produto)+'</h2>'+label(p)+priceMarkup(p)+'<p class="detail-description">'+esc(p.descricao||'Descrição não encontrada.')+'</p><div class="detail-actions"><button class="primary-button" data-add="'+esc(id)+'" '+(canAdd(p)?'':'disabled')+'>'+(canAdd(p)?'Adicionar à sacola':'Indisponível')+'</button><button class="favorite-toggle" data-favorite="'+esc(id)+'" aria-pressed="'+favorites.has(id)+'" aria-label="Favoritar">'+icons.heart+'</button></div><p class="detail-source">SKU: '+esc(p.sku)+' · '+(p.kit_proprio?'Kit montado pela Capillare Lab. Preço de referência: soma dos três produtos avulsos. ':'')+(p.promocao_loja&&!p.kit_proprio?'Preço promocional de teste da Capillare Lab. ':'')+'Dados de '+esc(p.coleta||'30/12/2026')+'. '+(l?'<a href="'+esc(l)+'" target="_blank" rel="noopener noreferrer">Consultar fonte original ↗</a>':'')+'</p></div></div>';if($('drawer').open)closeDialog($('drawer'));openDialog($('product-dialog'));refreshCounts()}
function renderDrawer(){const isBag=drawerMode==='bag', ids=isBag?Object.keys(bag):[...favorites], valid=ids.filter(id=>byId.has(id));$('drawer-title').textContent=isBag?'Minha sacola':'Meus favoritos';let total=0;$('drawer-body').innerHTML=valid.length?valid.map(id=>{const p=byId.get(id),q=Number(bag[id]||1);if(isBag)total+=(price(p)||0)*q;return '<div class="drawer-item">'+img(p)+'<div><button class="product-name" style="min-height:0" data-details="'+esc(id)+'">'+esc(p.produto)+'</button><p>'+esc(p.marca)+' · '+(price(p)!==null?fmt(price(p)):'Preço não informado')+'</p>'+(isBag?'<div class="qty-control"><button data-qty="'+esc(id)+'" data-delta="-1" aria-label="Diminuir quantidade">−</button><span>'+q+'</span><button data-qty="'+esc(id)+'" data-delta="1" aria-label="Aumentar quantidade">+</button></div>':'<button class="text-button" data-add="'+esc(id)+'" '+(canAdd(p)?'':'disabled')+'>Adicionar à sacola</button>')+'</div><button class="remove-item" data-remove="'+esc(id)+'" aria-label="Remover produto">×</button></div>'}).join(''):'<div class="empty-state" style="margin:20px"><h3>'+(isBag?'Sua sacola está vazia':'Nenhum favorito ainda')+'</h3><p>Explore os produtos da loja.</p></div>';$('drawer-footer').innerHTML=isBag&&valid.length?'<div class="drawer-footer"><div class="drawer-total"><span>Subtotal estimado</span><span>'+fmt(total)+'</span></div><p>Esta é uma sacola de demonstração. Pagamentos e frete ainda não estão habilitados.</p><button class="primary-button" disabled>Checkout em desenvolvimento</button></div>':''}
function openDrawer(type){drawerMode=type;renderDrawer();if($('product-dialog').open)closeDialog($('product-dialog'));openDialog($('drawer'))}
function findMatches(q,p){return !q||q.split(/\s+/).every(w=>searchIndex.get(p.id).includes(w))}
function byReview(a,b){const sa=(num(a.avaliacoes)||0)*((num(a.nota)||0)/5),sb=(num(b.avaliacoes)||0)*((num(b.nota)||0)/5);return sb-sa}
function byDiscount(a,b){return (num(b.desconto_percentual)||0)-(num(a.desconto_percentual)||0)}
function sortProducts(items,order){const comparePrice=(a,b,desc)=>{let x=available(a)?price(a):null,y=available(b)?price(b):null;return x===null?(y===null?0:1):y===null?-1:desc?y-x:x-y};if(order==='low')items.sort((a,b)=>comparePrice(a,b,false));else if(order==='high')items.sort((a,b)=>comparePrice(a,b,true));else if(order==='discount')items.sort((a,b)=>byDiscount(a,b));else if(order==='review')items.sort(byReview);else if(order==='az')items.sort((a,b)=>a.produto.localeCompare(b.produto,'pt-BR'));else items.sort((a,b)=>Number(available(b))-Number(available(a))||Number(!!b.kit_proprio)-Number(!!a.kit_proprio)||byReview(a,b)||a.produto.localeCompare(b.produto,'pt-BR'));return items}
function categoryMatches(p,category){return !category||(category==='Óleo'?['Óleo','Sérum'].includes(p.categoria):p.categoria===category)}
function computeFiltered(){const q=norm(state.query.trim());filtered=products.filter(p=>(!state.brand||p.marca===state.brand)&&categoryMatches(p,state.category)&&(state.status==='all'||(state.status==='available'?available(p):!available(p)))&&(mode!=='asian'||asianBrands.has(p.marca))&&(mode!=='offers'||available(p)&&num(p.desconto_percentual)!==null&&p.desconto_percentual>0)&&findMatches(q,p));sortProducts(filtered,state.sort);visible=30}
function renderCatalog({recompute=true}={}){if(recompute)computeFiltered();const shown=filtered.slice(0,visible);$('catalog-grid').innerHTML=shown.map(card).join('');$('catalog-grid').setAttribute('aria-busy','false');$('catalog-count').textContent=filtered.length.toLocaleString('pt-BR')+' produto'+(filtered.length===1?'':'s')+' · '+shown.length.toLocaleString('pt-BR')+' exibidos';$('catalog-empty').hidden=shown.length>0;$('load-more').hidden=shown.length>=filtered.length;const label=state.brand&&state.category?state.brand+' · '+(state.category==='Óleo'?'Óleos & séruns':state.category):mode==='asian'?(state.brand||'Beleza asiática'):mode==='offers'?'Ofertas':state.brand||state.category||'Todos os produtos';$('catalog-title').textContent=state.query?'Resultados para “'+state.query+'”':label;$('catalog-subtitle').textContent=mode==='offers'?'Descontos conforme a pesquisa de catálogo.':mode==='asian'?'Seleção de marcas japonesas e coreanas.':'Explore produtos, marcas e rotinas capilares.';$('active-filter').hidden=mode==='all';$('active-filter-label').textContent=mode==='asian'?'Marcas asiáticas':'Produtos com desconto';refreshCounts()}
function syncFields(){const q=state.query;$('catalog-search').value=q;$('search-input').value=q;$('filter-brand').value=state.brand;$('filter-category').value=state.category;$('filter-status').value=state.status;$('filter-sort').value=state.sort}
function showCatalog(next={}){mode=next.mode||'all';Object.assign(state,{query:'',brand:'',category:'',status:'all',sort:'relevance'},next.state||{});if(mode==='offers'&&!next.state?.sort)state.sort='discount';syncFields();renderCatalog();hideSuggestions();closeBrandPanel();const target=$('catalogo');target.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});target.focus({preventScroll:true})}
function renderRail(id,items){const rail=$(id);rail.innerHTML=items.map(card).join('');const frame=rail.closest('.rail-frame'),prev=qs('.rail-prev',frame),next=qs('.rail-next',frame),progress=qs('.rail-progress span',frame.closest('.showcase'));const sync=()=>{let max=Math.max(0,rail.scrollWidth-rail.clientWidth);prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft>=max-2;const portion=max?rail.clientWidth/rail.scrollWidth:1,span=85*portion;progress.style.width=span+'px';progress.style.transform='translateX('+((85-span)*(max?rail.scrollLeft/max:0))+'px)'};prev.onclick=()=>rail.scrollBy({left:-rail.clientWidth,behavior:reduced?'instant':'smooth'});next.onclick=()=>rail.scrollBy({left:rail.clientWidth,behavior:reduced?'instant':'smooth'});rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);requestAnimationFrame(sync)}
function selectUnique(list,n){const seen=new Set();let out=[];for(const x of list){if(x&&available(x)&&!seen.has(x.id)){seen.add(x.id);out.push(x);if(out.length>=n)break}}return out}
function skuList(skus){const m=new Map(products.map(x=>[x.sku,x]));return skus.map(s=>m.get(String(s))).filter(Boolean)}
function makeShowcases(){const active=products.filter(available);const byPop=[...active].sort(byReview);const featured=selectUnique([...skuList(['48198','20073512','Z59426','20042897','KT005762']),...byPop],20);const wella=selectUnique([...active.filter(x=>x.kit_proprio&&x.marca==='Wella Professionals'),...skuList(['48198','48202','52096','48199','62464','59761','KT002042','52259']),...byPop.filter(x=>x.marca==='Wella Professionals')],20);const kerastase=selectUnique([...active.filter(x=>x.kit_proprio&&x.marca==='Kérastase'),...skuList(['KT004916']),...byPop.filter(x=>x.marca==='Kérastase')],20);const asia=selectUnique([...skuList(['20056434']),...byPop.filter(x=>asianBrands.has(x.marca))],20);const offers=selectUnique([...skuList(['KT002047','KT004916','KT005669','Z94757','KT003860']).filter(x=>num(x.desconto_percentual)>0),...active.filter(x=>num(x.desconto_percentual)>0).sort(byDiscount)],20);renderRail('featured-rail',featured);renderRail('wella-rail',wella);renderRail('kerastase-rail',kerastase);renderRail('asian-rail',asia);renderRail('deals-rail',offers)}
function fillFilters(){const sortedBrands=[...brands.keys()].sort((a,b)=>a.localeCompare(b,'pt-BR'));for(const [select,values,counts] of [[$('filter-brand'),sortedBrands,brands],[$('filter-category'),[...categories.keys()].sort((a,b)=>a.localeCompare(b,'pt-BR')),categories]])for(const val of values){let opt=document.createElement('option');opt.value=val;opt.textContent=val+' ('+counts.get(val).toLocaleString('pt-BR')+')';select.append(opt)}}
// Menu de marcas dinâmico; só exibe marcas com produtos disponíveis na pesquisa.
const brandPanel=$('brand-panel'), nav=$('navigation'), navTriggers=qsa('#navigation [data-nav-menu]');
let activeMenu=null, menuTimer=null;
function menuKey(trigger){return trigger.dataset.category||trigger.dataset.action}
function brandsForMenu(key){
  const counts=new Map();
  for(const p of products){
    if(!available(p))continue;
    if(key==='asian'&&!asianBrands.has(p.marca))continue;
    if(key!=='asian'&&key!=='brands'&&!categoryMatches(p,key))continue;
    counts.set(p.marca,(counts.get(p.marca)||0)+1);
  }
  return [...counts].sort(([a],[b])=>a.localeCompare(b,'pt-BR'));
}
function closeBrandPanel({restore=false}={}){
  clearTimeout(menuTimer);
  const last=activeMenu;
  brandPanel.hidden=true;
  activeMenu=null;
  navTriggers.forEach(b=>b.setAttribute('aria-expanded','false'));
  if(restore&&last)last.focus({preventScroll:true});
}
function openBrandPanel(trigger){
  clearTimeout(menuTimer);
  if(activeMenu===trigger&&!brandPanel.hidden)return;
  activeMenu=trigger;
  navTriggers.forEach(b=>b.setAttribute('aria-expanded',String(b===trigger)));
  const key=menuKey(trigger), label=key==='brands'?'Todas as marcas':trigger.textContent.trim();
  $('brand-panel-title').textContent=label;
  const items=brandsForMenu(key);
  $('brand-panel-list').innerHTML=items.length?items.map(([brand])=>'<button type="button" data-menu-brand="'+esc(brand)+'">'+esc(brand)+'</button>').join(''):'<p class="brand-panel-empty">'+(products.length?'Nenhuma marca disponível nesta categoria.':'Carregando marcas…')+'</p>';
  placeBrandPanel(trigger,items.length);
  brandPanel.hidden=false;
}
function placeBrandPanel(trigger,count){
  const cols=Math.max(1,Math.min(3,Math.ceil(count/9))), rows=Math.max(1,Math.ceil(count/cols));
  const header=$('header').getBoundingClientRect(), r=trigger.getBoundingClientRect();
  const width=Math.min(header.width-32,Math.max(310,cols*210+40));
  const x=Math.max(16,Math.min(r.left-header.left,header.width-width-16));
  brandPanel.style.setProperty('--menu-cols',String(cols));
  brandPanel.style.setProperty('--menu-rows',String(rows));
  brandPanel.style.setProperty('--menu-width',width+'px');
  brandPanel.style.setProperty('--menu-left',x+'px');
}
window.addEventListener('resize',()=>{if(activeMenu)placeBrandPanel(activeMenu,brandPanel.querySelectorAll('[data-menu-brand]').length)});
function schedulePanelClose(){clearTimeout(menuTimer);menuTimer=setTimeout(()=>{if(!brandPanel.contains(document.activeElement))closeBrandPanel()},200)}
function goToMenuProducts(brand=''){
  if(!activeMenu)return;
  const key=menuKey(activeMenu);
  showCatalog({mode:key==='asian'?'asian':'all',state:{brand,category:key==='asian'||key==='brands'?'':key,status:'available'}});
}
function chooseNavMenu(trigger,event){
  const keyboard=event.detail===0, fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(!keyboard&&fine&&menuKey(trigger)!=='brands'){
    openBrandPanel(trigger);goToMenuProducts();return;
  }
  if(!keyboard&&!fine&&activeMenu===trigger&&!brandPanel.hidden){closeBrandPanel();return}
  openBrandPanel(trigger);
  if(keyboard){qs('[data-menu-all]',brandPanel)?.focus()}
}
for(const trigger of navTriggers){
  trigger.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')openBrandPanel(trigger)});
  trigger.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();openBrandPanel(trigger);qs('[data-menu-all]',brandPanel)?.focus()}});
}
$('header').addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')schedulePanelClose()});
$('header').addEventListener('focusout',event=>{if(event.relatedTarget&&!$('header').contains(event.relatedTarget))closeBrandPanel()});
brandPanel.addEventListener('pointerenter',()=>clearTimeout(menuTimer));
qs('.header-main').addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')schedulePanelClose()});
qs('#navigation .offer-chip').addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')closeBrandPanel()});

/* Encolhe o cabeçalho sem perder a busca, favoritos e sacola.
   Limites separados evitam oscilações ao alterar a altura do menu. */
const stickyHeader=$('header');
let compactHeader=false,headerScrollFrame=0;
function updateCompactHeader(){
  headerScrollFrame=0;
  const y=Math.max(0,window.scrollY);
  const next=compactHeader ? y>64 : y>170;
  if(next===compactHeader)return;
  compactHeader=next;
  if(next){closeBrandPanel();if(nav.contains(document.activeElement))document.activeElement.blur()}
  stickyHeader.classList.toggle('is-compact',next);
  nav.inert=next;
  if(next)nav.setAttribute('aria-hidden','true');else nav.removeAttribute('aria-hidden');
}
function requestCompactHeader(){if(!headerScrollFrame)headerScrollFrame=requestAnimationFrame(updateCompactHeader)}
window.addEventListener('scroll',requestCompactHeader,{passive:true});
window.addEventListener('pageshow',requestCompactHeader);
updateCompactHeader();

let suggestionDelay;const sugg=$('search-suggestions');function hideSuggestions(){sugg.hidden=true;clearTimeout(suggestionDelay)}
function renderSuggestions(){const input=$('search-input'),query=norm(input.value.trim());if(query.length<2){hideSuggestions();return}const matches=products.filter(p=>findMatches(query,p)).sort((a,b)=>Number(available(b))-Number(available(a))||byReview(a,b)).slice(0,5);sugg.innerHTML=matches.map(p=>'<button class="suggestion" type="button" data-details="'+esc(p.id)+'">'+img(p,{className:'suggestion-image'})+'<span><strong>'+esc(p.produto)+'</strong><small>'+esc(p.marca)+'</small></span></button>').join('')+'<button class="suggestion-all" type="button" id="show-search-results">Ver resultados para “'+esc(input.value.trim())+'”</button>';sugg.hidden=false}
$('search-input').addEventListener('input',()=>{clearTimeout(suggestionDelay);suggestionDelay=setTimeout(renderSuggestions,120)});$('search-input').addEventListener('focus',()=>{if($('search-input').value.length>=2)renderSuggestions()});$('header-search').addEventListener('submit',e=>{e.preventDefault();showCatalog({state:{query:$('search-input').value.trim()}})});document.addEventListener('click',e=>{if(!e.target.closest('.searchbox'))hideSuggestions();if(!e.target.closest('.site-header')&&!e.target.closest('[data-action="brands"]'))closeBrandPanel()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideSuggestions();if(!brandPanel.hidden)closeBrandPanel({restore:true})}});
for(const [id,key] of [['catalog-search','query'],['filter-brand','brand'],['filter-category','category'],['filter-status','status'],['filter-sort','sort']]){$(id).addEventListener(id==='catalog-search'?'input':'change',()=>{state[key]=$(id).value;if(key==='query')$('search-input').value=state.query;renderCatalog()})}
$('clear-filters').onclick=()=>showCatalog();$('remove-mode').onclick=()=>{mode='all';renderCatalog()};$('load-more').onclick=()=>{visible+=30;renderCatalog({recompute:false})};$('brand-panel-close').onclick=()=>closeBrandPanel({restore:true});
$('favorites-button').onclick=()=>openDrawer('favorites');$('footer-favorites').onclick=()=>openDrawer('favorites');$('bag-button').onclick=()=>openDrawer('bag');$('close-product').onclick=()=>closeDialog($('product-dialog'));$('close-drawer').onclick=()=>closeDialog($('drawer'));for(const dialog of [$('product-dialog'),$('drawer')])dialog.addEventListener('click',e=>{if(e.target===dialog&&dialog===$('product-dialog'))closeDialog(dialog)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.matches('#navigation [data-nav-menu]')){chooseNavMenu(b,e);return}if(b.hasAttribute('data-menu-all')){goToMenuProducts();return}if(b.hasAttribute('data-menu-brand')){goToMenuProducts(b.dataset.menuBrand);return}if(b.id==='show-search-results'){showCatalog({state:{query:$('search-input').value.trim()}});return}if(b.dataset.details){hideSuggestions();openDetail(b.dataset.details);return}if(b.dataset.favorite){toggleFavorite(b.dataset.favorite);return}if(b.dataset.add){addBag(b.dataset.add);return}if(b.dataset.qty){const id=b.dataset.qty,next=(Number(bag[id])||0)+Number(b.dataset.delta);if(next<=0)delete bag[id];else bag[id]=Math.min(99,next);saveState();renderDrawer();return}if(b.dataset.remove){if(drawerMode==='bag')delete bag[b.dataset.remove];else favorites.delete(b.dataset.remove);saveState();renderDrawer();return}if(b.dataset.brand){showCatalog({state:{brand:b.dataset.brand}});return}if(b.dataset.category){showCatalog({state:{category:b.dataset.category}});return}if(b.dataset.action==='offers')showCatalog({mode:'offers'});else if(b.dataset.action==='asian')showCatalog({mode:'asian'});else if(b.dataset.action==='all')showCatalog();else if(b.dataset.action==='brands'){window.scrollTo({top:0,behavior:'instant'});updateCompactHeader();openBrandPanel(navTriggers.find(t=>menuKey(t)==='brands'));qs('[data-menu-all]',brandPanel)?.focus({preventScroll:true})}});
// Auto-rotating creative and announcement. Pause while interacting and respect reduced motion.
// Palette preview: local to this browser, without changing product data or other visitors' settings.
const themePicker=$('theme-picker'),themeOptions=qsa('[data-theme-choice]');
function applyTheme(key){if(!themeOptions.some(b=>b.dataset.themeChoice===key))key='flamingo';document.documentElement.dataset.theme=key;themeOptions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===key)));try{localStorage.setItem('capillare-theme-v1',key)}catch{};const themeColor=qs('meta[name="theme-color"]');if(themeColor)themeColor.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());}
let storedTheme='flamingo';try{storedTheme=localStorage.getItem('capillare-theme-v1')||storedTheme}catch{}
themeOptions.forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.themeChoice)));
document.addEventListener('click',e=>{if(themePicker.open&&!themePicker.contains(e.target))themePicker.open=false});
themePicker.addEventListener('keydown',e=>{if(e.key==='Escape'){themePicker.open=false;themePicker.querySelector('summary').focus()}});
applyTheme(storedTheme);
const slides=qsa('.hero-slide'),dots=qsa('[data-dot]'),hero=qs('.hero');
let current=0,userPaused=reduced,interacting=false,timer,sliding=false,queuedSlide=null,slideTimer;
const wrapSlide=i=>(i%slides.length+slides.length)%slides.length;
function preloadSlide(i){slides[wrapSlide(i)]?.querySelectorAll('img').forEach(im=>{if(im.loading==='lazy')im.loading='eager'})}
function setActiveSlide(index){
  slides.forEach((slide,k)=>{const active=k===index;slide.classList.toggle('active',active);slide.setAttribute('aria-hidden',String(!active));slide.inert=!active});
  dots.forEach((dot,k)=>dot.setAttribute('aria-pressed',String(k===index)));
}
function finishSlide(){
  clearTimeout(slideTimer);
  slides.forEach(slide=>{slide.classList.remove('is-leaving','is-preparing');slide.style.removeProperty('--hero-start');slide.style.removeProperty('--hero-exit')});
  sliding=false;
  const queued=queuedSlide;queuedSlide=null;
  if(queued&&wrapSlide(queued.i)!==current)setSlide(queued.i,queued.direction);
}
function setSlide(i,direction){
  const next=wrapSlide(i),dir=direction||(i<current?-1:1);
  if(next===current){setActiveSlide(current);preloadSlide(current+1);preloadSlide(current-1);return}
  if(sliding){queuedSlide={i,direction:dir};return}
  if(reduced){current=next;setActiveSlide(current);preloadSlide(current+1);preloadSlide(current-1);return}
  const outgoing=slides[current],incoming=slides[next];sliding=true;preloadSlide(next);
  incoming.style.setProperty('--hero-start',dir===1?'100%':'-100%');
  outgoing.style.setProperty('--hero-exit',dir===1?'-100%':'100%');
  incoming.classList.add('is-preparing');
  void incoming.offsetWidth;
  outgoing.classList.add('is-leaving');
  current=next;setActiveSlide(current);incoming.classList.remove('is-preparing');
  slideTimer=setTimeout(finishSlide,760);
  preloadSlide(current+1);preloadSlide(current-1);
}
function startHero(){clearInterval(timer);if(!userPaused&&!interacting&&!document.hidden)timer=setInterval(()=>setSlide(current+1,1),5500)}
function manualSlide(i,direction){setSlide(i,direction);startHero()}
$('hero-prev').onclick=()=>manualSlide(current-1,-1);
$('hero-next').onclick=()=>manualSlide(current+1,1);
dots.forEach(dot=>dot.onclick=()=>manualSlide(Number(dot.dataset.dot)));
$('hero-pause').onclick=()=>{userPaused=!userPaused;$('hero-pause').textContent=userPaused?'▶':'Ⅱ';$('hero-pause').setAttribute('aria-label',userPaused?'Retomar campanhas':'Pausar campanhas');startHero()};
if(userPaused){$('hero-pause').textContent='▶';$('hero-pause').setAttribute('aria-label','Retomar campanhas')}
hero.addEventListener('mouseenter',()=>{interacting=true;startHero()});
hero.addEventListener('mouseleave',()=>{interacting=false;startHero()});
hero.addEventListener('focusin',()=>{interacting=true;startHero()});
hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget)){interacting=false;startHero()}});
let touchStart=null,suppressHeroClick=false;
hero.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY}},{passive:true});
hero.addEventListener('touchend',e=>{if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy)){suppressHeroClick=true;manualSlide(current+(dx<0?1:-1),dx<0?1:-1);setTimeout(()=>suppressHeroClick=false,400)}},{passive:true});
hero.addEventListener('click',e=>{if(suppressHeroClick){e.preventDefault();e.stopImmediatePropagation();suppressHeroClick=false}},true);
document.addEventListener('visibilitychange',startHero);
setSlide(0);startHero();
const messages=['AS OFERTAS MAIS QUENTES DA TEMPORADA','Descubra os cuidados capilares que fazem a diferença.','Wella Professionals: conheça a seleção de salão.','K-beauty & J-beauty: descubra sua próxima rotina.'];let messageIndex=0;function message(i){messageIndex=(i+messages.length)%messages.length;$('announcement-text').textContent=messages[messageIndex];$('announcement-text').dataset.headline=String(messageIndex===0)};$('announcement-prev').onclick=()=>message(messageIndex-1);$('announcement-next').onclick=()=>message(messageIndex+1);if(!reduced)setInterval(()=>{if(!document.hidden)message(messageIndex+1)},4800);
async function boot(){try{let data=window.__CATALOG_DATA__;if(!data){const response=await fetch('data/produtos.json');if(!response.ok)throw Error('Não foi possível carregar os dados.');data=await response.json()}if(!Array.isArray(data)||data.length===0)throw Error('O catálogo está vazio.');products=data.map(p=>applyStorePromotion({...p,id:String(p.id)}));products.push(...makeStoreBundles(products));byId=new Map(products.map(p=>[p.id,p]));for(const p of products){brands.set(p.marca,(brands.get(p.marca)||0)+1);categories.set(p.categoria,(categories.get(p.categoria)||0)+1);searchIndex.set(p.id,norm([p.produto,p.marca,p.sku,p.categoria,p.descricao].join(' ')))}favorites=new Set([...favorites].filter(id=>byId.has(id)));bag=Object.fromEntries(Object.entries(bag).filter(([id,n])=>byId.has(id)&&canAdd(byId.get(id))&&Number.isFinite(Number(n))&&Number(n)>0).map(([id,n])=>[id,Math.min(99,Math.floor(Number(n)))]));fillFilters();if(activeMenu){const trigger=activeMenu;activeMenu=null;openBrandPanel(trigger)}makeShowcases();syncFields();renderCatalog();saveState();document.documentElement.dataset.catalogReady='true'}catch(error){console.error(error);$('catalog-count').textContent='Não foi possível carregar o catálogo.';$('catalog-grid').setAttribute('aria-busy','false');$('catalog-grid').innerHTML='<div class="empty-state" style="grid-column:1/-1">O catálogo não pôde ser aberto. Inicie o servidor local com npm run dev.</div>'}}
boot();
})();
