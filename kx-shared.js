// KINETIX shared catalogue UI: product cards, RFQ basket, tilt and fly-to-basket.
(()=>{
const P=window.KX_P,FAM=window.KX_FAM,byId=Object.fromEntries(P.map(p=>[p.id,p])),famName=Object.fromEntries(FAM.map(f=>[f[0],f[1]]));
const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(pointer:fine)').matches;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// ---- family icons (line drawings used until the product photo exists)
const ICO={dw:'<path d="M14 26h36v20H14zM14 26l8-8h36v20l-8 8M50 26l8-8"/>',fn:'<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="4"/><path d="M32 28c0-10 8-14 14-10-4 2-8 6-10 10M36 32c10 0 14 8 10 14-2-4-6-8-10-10M32 36c0 10-8 14-14 10 4-2 8-6 10-10M28 32c-10 0-14-8-10-14 2 4 6 8 10 10"/>',ao:'<rect x="10" y="10" width="44" height="44"/><rect x="18" y="18" width="28" height="28"/><rect x="26" y="26" width="12" height="12"/>',dl:'<rect x="10" y="12" width="44" height="40"/><path d="M14 20h36M14 32h36M14 44h36"/>',in:'<path d="M10 22h44v20H10z"/><path d="M14 26c4 4 4 8 0 12M22 26c4 4 4 8 0 12M30 26c4 4 4 8 0 12M38 26c4 4 4 8 0 12M46 26c4 4 4 8 0 12"/>',eq:'<rect x="8" y="16" width="48" height="32"/><circle cx="22" cy="32" r="8"/><path d="M36 26h14M36 32h14M36 38h14"/>',hs:'<path d="M12 30l20-14 20 14v22H12z"/><path d="M24 52V40h16v12"/>'};
const tile=p=>`<div class="pt"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${ICO[p.f]}</svg><img src="img/p/${p.id}.jpg" alt="${esc(p.n)}" loading="lazy" onload="this.parentElement.classList.add('has')" onerror="this.remove()"></div>`;
window.KX_card=(p,extra='')=>`<article class="pc ${extra}" data-id="${p.id}"><a class="pv" href="products.html#p=${p.id}" data-open="${p.id}">${tile(p)}<span class="pf">${esc(famName[p.f])}</span></a><div class="pb"><span class="pcode">${p.code}</span><h3><a href="products.html#p=${p.id}" data-open="${p.id}">${esc(p.n)}</a></h3><dl>${p.q.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div><div class="pa"><a href="products.html#p=${p.id}" data-open="${p.id}" class="pl">View specs <i>→</i></a><button type="button" class="padd" data-add="${p.id}" aria-label="Add ${esc(p.n)} to the RFQ list">Add to RFQ</button></div></article>`;
// ---- RFQ basket (localStorage)
const KEY='kx_rfq';let rfq=[];try{rfq=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){rfq=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(rfq))}catch(e){}};
function badge(){const n=rfq.reduce((a,b)=>a+b.q,0);document.querySelectorAll('.rq b').forEach(b=>{b.textContent=n;b.classList.toggle('on',n>0)})}
function add(id,from){const it=rfq.find(x=>x.id===id);if(it)it.q++;else rfq.push({id,q:1});save();badge();toast(`${byId[id].n} added to your RFQ list`);if(from){fly(from);const t=from.closest('.pc,.pdh')?.querySelector('.pt');if(t){t.classList.remove('bn');void t.offsetWidth;t.classList.add('bn');setTimeout(()=>t.classList.remove('bn'),750)}}document.querySelectorAll(`[data-add="${id}"]`).forEach(b=>{b.classList.add('ok');b.textContent='Added';setTimeout(()=>{b.classList.remove('ok');b.textContent='Add to RFQ'},1400)})}
function setQ(id,q){const it=rfq.find(x=>x.id===id);if(!it)return;it.q=Math.max(0,q);if(!it.q)rfq=rfq.filter(x=>x.id!==id);save();badge();drawRfq()}
window.KX_rfq={add,setQ,items:()=>rfq};
// ---- toast
let tt;function toast(m){let t=$('#kxt');if(!t){t=document.createElement('div');t.id='kxt';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
// ---- fly to basket
function fly(el){if(RM)return;const img=el.closest('.pc,.pdh')?.querySelector('.pt img, .pt svg'),tgt=$('.rq');if(!img||!tgt)return;const a=img.getBoundingClientRect(),b=tgt.getBoundingClientRect(),c=img.cloneNode(true);c.className='';Object.assign(c.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',zIndex:999,pointerEvents:'none',transition:'transform .8s cubic-bezier(.2,.8,.2,1),opacity .8s',objectFit:'contain'});document.body.appendChild(c);requestAnimationFrame(()=>{const sx=40/a.width,dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);c.style.transform=`translate(${dx}px,${dy}px) scale(${sx})`;c.style.opacity='.2'});setTimeout(()=>{c.remove();tgt.classList.add('pop');setTimeout(()=>tgt.classList.remove('pop'),400)},820)}
// ---- tilt
function tiltInit(root){if(!FINE||RM)return;root.querySelectorAll('.pt').forEach(t=>{if(t.dataset.tilt)return;t.dataset.tilt=1;const im=()=>t.querySelector('img,svg');t.addEventListener('mousemove',e=>{const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,el=im();if(el)el.style.transform=`translateY(-6px) rotateX(${(-y*14).toFixed(1)}deg) rotateY(${(x*16).toFixed(1)}deg) scale(1.06)`});t.addEventListener('mouseleave',()=>{const el=im();if(el)el.style.transform=''})})}
// ---- RFQ drawer
const D=`<div class="rqd" id="rqd" aria-hidden="true"><div class="rqx" id="rqx"></div><aside class="rqp" role="dialog" aria-label="RFQ list"><div class="rqh"><span class="lab"><i>RFQ</i>Request for quotation</span><button type="button" class="rqc" id="rqc" aria-label="Close">×</button></div><div class="rql" id="rql"></div><form class="rqf" id="rqf" novalidate><div class="two"><label>Name<input id="r_name" autocomplete="name" required></label><label>Company<input id="r_co" autocomplete="organization"></label></div><div class="two"><label>Phone<input id="r_ph" type="tel" inputmode="tel" autocomplete="tel" required></label><label>Project / location<input id="r_pr"></label></div><label>Notes, quantities or drawings reference<textarea id="r_msg" placeholder="Sizes, quantities, consultant spec, site and timing"></textarea></label><div class="rqb"><button class="btn" type="submit" data-via="wa">Send RFQ on WhatsApp</button><button class="btn g" type="submit" data-via="mail">Send by email</button></div><p class="rqn">Your list opens in WhatsApp or your mail app with every item and quantity filled in. Our estimation team replies with a priced technical offer.</p></form></aside></div>`;
function drawRfq(){const l=$('#rql');if(!l)return;if(!rfq.length){l.innerHTML='<p class="rqe">Your RFQ list is empty. Add products from the catalogue, then send the whole list in one request.</p>';return}l.innerHTML=rfq.map(it=>{const p=byId[it.id];return `<div class="rqi" data-id="${it.id}"><div class="rqt">${tile(p)}</div><div><b>${esc(p.n)}</b><span>${p.code} · ${esc(famName[p.f])}</span></div><div class="rqq"><button type="button" data-q="-1" aria-label="Less">−</button><em>${it.q}</em><button type="button" data-q="1" aria-label="More">+</button></div><button type="button" class="rqr" data-rm aria-label="Remove">×</button></div>`}).join('')}
function openRfq(){if(!$('#rqd'))mount();drawRfq();$('#rqd').classList.add('on');$('#rqd').setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function closeRfq(){$('#rqd').classList.remove('on');$('#rqd').setAttribute('aria-hidden','true');document.body.style.overflow=''}
window.KX_openRfq=openRfq;
function rfqText(f){const L=['RFQ from the KINETIX website','',...rfq.map((it,i)=>`${i+1}. ${byId[it.id].n} (${byId[it.id].code}) × ${it.q}`),'','Name: '+f.r_name.value.trim(),f.r_co.value.trim()&&'Company: '+f.r_co.value.trim(),'Phone: '+f.r_ph.value.trim(),f.r_pr.value.trim()&&'Project: '+f.r_pr.value.trim(),f.r_msg.value.trim()&&'Notes: '+f.r_msg.value.trim()].filter(x=>x!==''&&x!==false&&x!==undefined);return L.join('\n')}
// ---- init
let mounted=false;function mount(){if(mounted)return;mounted=true;document.body.insertAdjacentHTML('beforeend',D);badge()}
document.addEventListener('DOMContentLoaded',()=>{
 mount();
 document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');if(a){e.preventDefault();add(a.dataset.add,a);return}
  if(e.target.closest('.rq')){e.preventDefault();openRfq();return}
  if(e.target.closest('#rqc,#rqx')){closeRfq();return}
  const q=e.target.closest('[data-q]');if(q){const id=q.closest('.rqi').dataset.id,it=rfq.find(x=>x.id===id);setQ(id,it.q+(+q.dataset.q));return}
  const rm=e.target.closest('[data-rm]');if(rm){setQ(rm.closest('.rqi').dataset.id,0)}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeRfq()});
 let via='wa';document.querySelectorAll('#rqf [data-via]').forEach(b=>b.addEventListener('click',()=>via=b.dataset.via));
 $('#rqf').addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(!rfq.length){toast('Add at least one product first');return}let bad=false;['r_name','r_ph'].forEach(id=>{const ok=!!f[id].value.trim();f[id].parentElement.classList.toggle('bad',!ok);if(!ok&&!bad){bad=true;f[id].focus()}});if(bad)return;const txt=rfqText(f);const url=via==='mail'?'mailto:info@yourdomain.com?subject='+encodeURIComponent('RFQ from the KINETIX website')+'&body='+encodeURIComponent(txt):'https://wa.me/201000000000?text='+encodeURIComponent(txt);window.open(url,via==='mail'?'_self':'_blank')});
 tiltInit(document);
});
window.KX_tilt=tiltInit;window.KX_famName=famName;window.KX_byId=byId;window.KX_esc=esc;window.KX_tile=tile;
})();
