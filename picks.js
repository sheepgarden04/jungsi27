// 원서 조합 담기 + 익명 집계 (Supabase RPC, 라이브러리 없이 fetch)
window.PICK=(()=>{
 const LS='jungsi27picks',OPT='jungsi27optout',SID='jungsi27sid';
 const st=(()=>{try{localStorage.removeItem(LS);return JSON.parse(sessionStorage.getItem(LS))||{}}catch(e){return{}}})();
 const optOut=()=>{try{return localStorage.getItem(OPT)==='1'}catch(e){return false}};
 const sid=(()=>{try{let s=localStorage.getItem(SID);if(!s){s=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,24);localStorage.setItem(SID,s)}return s}catch(e){return null}})();
 const on=()=>!!(window.SB&&SB.url&&SB.anon&&sid&&!optOut());
 const rpc=(fn,body)=>fetch(SB.url.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.anon},body:JSON.stringify(body)});
 const idOf=u=>u.u+'|'+u.n;let band=null,stats={},lastBand=null,tmr=null;
 const save=()=>{try{sessionStorage.setItem(LS,JSON.stringify(st))}catch(e){};render();
   if(!on()||!band)return;clearTimeout(tmr);tmr=setTimeout(()=>{const choices=[];for(const g of['가','나','다'])for(const r of['1','2'])if(st[g+r])choices.push({g,r,id:st[g+r]});
     rpc('save_pick',{p_sess:sid,p_band:band,p_choices:choices,p_ver:'1'}).catch(()=>{})},800)};
 function bandOf(In){const{k,m,t1,t2}=In;if([k.p,m.p,t1.p,t2.p].some(v=>v==null))return null;
   const SC=['물리학Ⅰ','화학Ⅰ','생명과학Ⅰ','지구과학Ⅰ','물리학Ⅱ','화학Ⅱ','생명과학Ⅱ','지구과학Ⅱ'];const sci=(SC.includes(t1.sub)?1:0)+(SC.includes(t2.sub)?1:0);const a=Math.round((k.p+m.p+(t1.p+t2.p)/2)/3);
   return (m.sel==='확통'?'tong':'calc')+'-'+(sci===2?'sc':sci===1?'mix':'sa')+'-'+String(Math.max(10,Math.min(100,a)))}
 async function loadStats(){if(!on()||!band||band===lastBand)return;lastBand=band;stats={};
   try{const r=await rpc('band_stats',{p_band:band});if(r.ok){for(const x of await r.json())stats[x.g+x.r+'|'+x.id]=x;render()}}catch(e){}}
 function btn(u){const id=idOf(u),g=u.g27;if(!g)return '';const s1=st[g+'1']===id,s2=st[g+'2']===id;
   const c=(stats[g+'1|'+id]?.cnt||0)+(stats[g+'2|'+id]?.cnt||0);
   return `<div class="pick" data-id="${encodeURIComponent(id)}" data-g="${g}"><button type="button" data-r="1" aria-pressed="${s1}">${g}군 1지망${s1?' ✓':''}</button><button type="button" data-r="2" aria-pressed="${s2}">${g}군 2지망${s2?' ✓':''}</button>${c?`<span class="pc">같은 점수대 ${c}명이 담음</span>`:''}</div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('.pick button');if(!b)return;const p=b.closest('.pick'),id=decodeURIComponent(p.dataset.id),k=p.dataset.g+b.dataset.r;
   st[k]=st[k]===id?undefined:id;const o=p.dataset.g+(b.dataset.r==='1'?'2':'1');if(st[o]===id)st[o]=undefined;save();
   for(const q of document.querySelectorAll('.pick')){const qid=decodeURIComponent(q.dataset.id),g=q.dataset.g;for(const bb of q.querySelectorAll('button')){const on=st[g+bb.dataset.r]===qid;bb.setAttribute('aria-pressed',on);bb.textContent=g+'군 '+bb.dataset.r+'지망'+(on?' ✓':'')}}});
 function render(){const el=document.getElementById('mypicks');if(!el)return;const nm=id=>id?id.replace('|',' '):'<span class="mut">비어 있음</span>';
   el.innerHTML=`<h2>내 원서 조합</h2><div class="pg">${['가','나','다'].map(g=>`<div><b>${g}군</b><p>1지망 ${nm(st[g+'1'])}</p><p>2지망 ${nm(st[g+'2'])}</p></div>`).join('')}</div>
   <p class="note">${window.SB&&SB.url?(optOut()?'익명 집계에 참여하지 않는 중.':'담은 조합은 점수대(국·수·탐 백분위 평균, 1점 단위)와 함께 익명 집계에 쓰인다. 이름·연락처는 받지 않는다.'):'집계 서버 미연결(이 브라우저에만 저장).'}
   ${window.SB&&SB.url?`<label><input type="checkbox" id="optout" ${optOut()?'checked':''}> 집계에 참여하지 않기</label>`:''}</p>`;
   const o=document.getElementById('optout');if(o)o.onchange=()=>{try{localStorage.setItem(OPT,o.checked?'1':'0')}catch(e){};if(o.checked&&sid&&SB.url)rpc('delete_pick',{p_sess:sid}).catch(()=>{});else save();render()}}
 function update(In){const b=bandOf(In);if(b!==band){band=b;if(Object.keys(st).some(k=>st[k]))save();loadStats()}render()}
 return{btn,update}})();
